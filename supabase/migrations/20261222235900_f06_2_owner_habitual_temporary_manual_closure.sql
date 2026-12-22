-- F06.2: owner-authored habitual / temporary plate regularization.
-- Candidate is audited evidence, not a close or a historical attribution.
-- Shared PRE/PRO Supabase: no remote execution without explicit approval.
begin;

alter table private.parking_owner_regularization_candidates
  drop constraint if exists parking_owner_regularization_candidates_event_kind_check;
alter table private.parking_owner_regularization_candidates
  add constraint parking_owner_regularization_candidates_event_kind_check
  check (event_kind in (
    'OWNER_VEHICLE_CREATED','OWNER_PLATE_CHANGED','OWNER_VEHICLE_ACTIVATED',
    'OWNER_TEMPORARY_PLATE_REGISTERED'
  ));

create or replace function private.parking_capture_owner_temporary_regularization()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select auth.uid());
  v_vehicle public.vehicles%rowtype;
  v_today date := (now() at time zone 'Europe/Madrid')::date;
begin
  if v_actor is null or new.state <> 'Activo' then return new; end if;
  -- Edits to observations / dates alone are not new owner registrations.
  if tg_op = 'UPDATE' and old.temporary_plate is not distinct from new.temporary_plate
     and old.state = 'Activo' then return new; end if;
  if new.starts_at > v_today or new.ends_at < v_today then return new; end if;
  select * into v_vehicle from public.vehicles
   where id=new.vehicle_id and community_id=new.community_id;
  if not found or v_vehicle.state <> 'Activo'
     or private.has_community_role(v_vehicle.community_id,array['ADMIN']::text[])
     or not private.owns_vehicle(v_vehicle.id) then return new; end if;

  insert into private.parking_owner_regularization_candidates
    (incident_id,community_id,dwelling_id,vehicle_id,actor_user_id,plate,event_kind)
  select i.id,i.community_id,v_vehicle.dwelling_id,v_vehicle.id,v_actor,
         public.normalize_plate(new.temporary_plate),'OWNER_TEMPORARY_PLATE_REGISTERED'
    from public.incidents i
   where i.community_id=v_vehicle.community_id
     and i.dwelling_id=v_vehicle.dwelling_id
     and i.type='Matrícula no registrada'
     and i.state='Abierta' and i.closed_at is null
     and i.merged_into_incident_id is null
     and i.occurred_at < clock_timestamp()
     and public.normalize_plate(coalesce(i.infraction_plate,i.observed_plate))
         = public.normalize_plate(new.temporary_plate)
     -- Match exactly one currently active vehicle (habitual OR temporary).
     and (
       select count(distinct vehicle_id) from (
         select v.id as vehicle_id from public.vehicles v
          where v.community_id=i.community_id and v.state='Activo'
            and v.normalized_habitual_plate=public.normalize_plate(new.temporary_plate)
         union all
         select p.vehicle_id from public.temporary_periods p
          join public.vehicles v on v.id=p.vehicle_id and v.community_id=p.community_id
          where p.community_id=i.community_id and p.state='Activo'
            and v.state='Activo'
            and p.starts_at<=v_today and p.ends_at>=v_today
            and p.normalized_temporary_plate=public.normalize_plate(new.temporary_plate)
       ) candidates
     )=1
  on conflict (incident_id) do nothing;
  return new;
end;
$$;
revoke all on function private.parking_capture_owner_temporary_regularization()
  from public,anon,authenticated;

drop trigger if exists zz_parking_owner_temporary_regularization on public.temporary_periods;
create trigger zz_parking_owner_temporary_regularization
after insert or update of temporary_plate,state on public.temporary_periods
for each row execute function private.parking_capture_owner_temporary_regularization();

-- Authoritative eligibility: the historical incident is not rewritten.
create or replace function private.parking_owner_regularization_valid(p_incident_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
      from private.parking_owner_regularization_candidates c
      join public.incidents i on i.id=c.incident_id
      join public.vehicles v on v.id=c.vehicle_id and v.community_id=i.community_id
      join public.dwellings d on d.id=c.dwelling_id and d.community_id=i.community_id
     where i.id=p_incident_id and i.type='Matrícula no registrada'
       and i.state='Abierta' and i.closed_at is null
       and i.merged_into_incident_id is null
       and i.dwelling_id=c.dwelling_id
       and v.dwelling_id=c.dwelling_id and v.state='Activo'
       and d.state='Activo' and d.responsible_user_id=c.actor_user_id
       and c.recorded_at > i.occurred_at
       and public.normalize_plate(coalesce(i.infraction_plate,i.observed_plate))=c.plate
       and (
         (c.event_kind <> 'OWNER_TEMPORARY_PLATE_REGISTERED'
           and v.normalized_habitual_plate=c.plate
           and (
             select count(distinct vehicle_id) from (
               select vx.id as vehicle_id from public.vehicles vx
                where vx.community_id=i.community_id and vx.state='Activo'
                  and vx.normalized_habitual_plate=c.plate
               union all
               select p.vehicle_id from public.temporary_periods p
                join public.vehicles vx on vx.id=p.vehicle_id
                where p.community_id=i.community_id and p.state='Activo'
                  and vx.state='Activo'
                  and p.normalized_temporary_plate=c.plate
                  and p.starts_at<=(now() at time zone 'Europe/Madrid')::date
                  and p.ends_at>=(now() at time zone 'Europe/Madrid')::date
             ) matches
           )=1)
         or
         (c.event_kind = 'OWNER_TEMPORARY_PLATE_REGISTERED'
           and exists (
             select 1 from public.temporary_periods p
              where p.vehicle_id=v.id and p.community_id=i.community_id
                and p.state='Activo' and p.normalized_temporary_plate=c.plate
                and p.starts_at <= (now() at time zone 'Europe/Madrid')::date
                and p.ends_at >= (now() at time zone 'Europe/Madrid')::date
           )
           and (
             select count(distinct vehicle_id) from (
               select vx.id as vehicle_id from public.vehicles vx
                where vx.community_id=i.community_id and vx.state='Activo'
                  and vx.normalized_habitual_plate=c.plate
               union all
               select p.vehicle_id from public.temporary_periods p
                join public.vehicles vx on vx.id=p.vehicle_id
                where p.community_id=i.community_id and p.state='Activo'
                  and vx.state='Activo'
                  and p.normalized_temporary_plate=c.plate
                  and p.starts_at<=(now() at time zone 'Europe/Madrid')::date
                  and p.ends_at>=(now() at time zone 'Europe/Madrid')::date
             ) matches
           )=1)
       )
  );
$$;
revoke all on function private.parking_owner_regularization_valid(uuid)
  from public,anon,authenticated;

create or replace function public.incident_can_regularize(p_incident_ids uuid[])
returns table(incident_id uuid,can_regularize boolean,reason text)
language sql stable security definer set search_path = '' as $$
  select i.id,
    private.parking_owner_regularization_valid(i.id),
    case when private.parking_owner_regularization_valid(i.id)
      then 'Regularización acreditada por el propietario; cierre manual disponible'
      else 'Sin regularización vigente acreditada por el propietario' end
   from public.incidents i
   where i.id=any(p_incident_ids)
     and private.has_community_role(i.community_id,array['ADMIN']::text[])
$$;
revoke all on function public.incident_can_regularize(uuid[]) from public,anon;
grant execute on function public.incident_can_regularize(uuid[]) to authenticated;

-- Patch only the single action gate on the already-deployed close function.
-- Do not restore an older F10 implementation or overwrite F11 fixes.
do $reconcile$
declare
  v_definition text;
  v_deny text := $deny$  if p_action='Regularización' then
    raise exception 'Regularización no disponible: pendiente verificar actuación del propietario.';
  end if;$deny$;
  v_check text := $check$
  if p_action='Regularización' then
    if not private.parking_owner_regularization_valid(v_incident.id) then
      raise exception 'Regularización no acreditada por el propietario.';
    end if;
    v_allowed:=array_append(v_allowed,'Regularización');
  end if;
$check$;
  v_anchor text := '  if not (p_action=any(v_allowed)) then';
  v_start integer;
  v_end integer;
  v_tail text;
begin
  select pg_get_functiondef('public.close_parking_incident(uuid,text,text)'::regprocedure)
    into v_definition;
  if position('segundo cierre bloqueado hasta F11.4' in v_definition)=0
     or position('La incidencia fue absorbida por otro expediente.' in v_definition)=0
     or position(v_anchor in v_definition)=0 then
    raise exception 'F06.2: close function differs from reviewed baseline';
  end if;
  if position('Regularización no acreditada por el propietario.' in v_definition)>0 then
    return;
  end if;
  -- Present in GitHub #225 but absent in the previously inspected remote.
  if position(v_deny in v_definition)>0 then
    v_definition:=replace(v_definition,v_deny,'');
  end if;
  -- Remove F10's old heuristic regularization branch: it still refers to
  -- vehicles.temporary_plate (column removed in 20261028011300) and also
  -- treats an active vehicle as proof of owner action. The verified-candidate
  -- gate below replaces it completely.
  v_start:=position('  elsif v_incident.type=''Matrícula no registrada'' then' in v_definition);
  if v_start>0 then
    v_tail:=substring(v_definition from v_start);
    v_end:=position('    -- Dar de baja y Renovar QR NO permitidos desde cierre' in v_tail);
    if v_end>0 then
      v_definition:=left(v_definition,v_start-1)
        ||'  elsif v_incident.type=''Matrícula no registrada'' then'
        ||chr(10)
        ||substring(v_tail from v_end);
    end if;
  end if;
  -- F10 function uses SET search_path = ''. Qualify only the legacy,
  -- unqualified plate calls; do not produce public.public.normalize_plate.
  v_definition:=replace(v_definition,
    '(normalize_plate(v.habitual_plate)',
    '(public.normalize_plate(v.habitual_plate)');
  v_definition:=replace(v_definition,
    'or normalize_plate(v.temporary_plate)',
    'or public.normalize_plate(v.temporary_plate)');
  execute replace(v_definition,v_anchor,v_check||v_anchor);
end;
$reconcile$;

commit;
