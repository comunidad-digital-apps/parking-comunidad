-- F07.1: vehicle registrations. Database is shared PRE/PRO: DO NOT APPLY REMOTELY.
-- OFF by default. Existing OWNER F06.2 evidence preserved; no retroactive closure.
begin;
alter table private.parking_owner_regularization_candidates
  drop constraint if exists parking_owner_regularization_candidates_event_kind_check;
alter table private.parking_owner_regularization_candidates
  add constraint parking_owner_regularization_candidates_event_kind_check
  check (event_kind in ('OWNER_VEHICLE_CREATED','OWNER_PLATE_CHANGED',
    'OWNER_VEHICLE_ACTIVATED','OWNER_TEMPORARY_PLATE_REGISTERED',
    'ADMIN_VEHICLE_CREATED'));

-- Unlike assigning a dwelling in Corregir, a new vehicle INSERT is evidence.
create or replace function private.parking_f07_capture_admin_vehicle_created()
returns trigger language plpgsql security definer set search_path='' as $fn$
declare v_actor uuid:=(select auth.uid()); v_plate text;
begin
  if tg_op<>'INSERT' or v_actor is null or new.state<>'Activo'
    or not (private.is_root()
      or private.has_community_role(new.community_id,array['ADMIN']::text[]))
  then return new; end if;
  v_plate:=public.normalize_plate(new.habitual_plate);
  if nullif(v_plate,'') is null then return new; end if;
  if (select count(*) from public.vehicles v where v.community_id=new.community_id
       and v.state='Activo' and v.normalized_habitual_plate=v_plate)<>1 then return new; end if;
  insert into private.parking_owner_regularization_candidates
    (incident_id,community_id,dwelling_id,vehicle_id,actor_user_id,plate,event_kind)
  select i.id,i.community_id,new.dwelling_id,new.id,v_actor,v_plate,'ADMIN_VEHICLE_CREATED'
    from public.incidents i
   where i.community_id=new.community_id and i.dwelling_id=new.dwelling_id
     and i.type='Matrícula no registrada' and i.state='Abierta'
     and i.closed_at is null and i.merged_into_incident_id is null
     and i.created_at<clock_timestamp()
     and public.normalize_plate(coalesce(i.infraction_plate,i.observed_plate))=v_plate
   on conflict(incident_id) do nothing;
  return new;
end;
$fn$;
revoke all on function private.parking_f07_capture_admin_vehicle_created()
  from public,anon,authenticated;
drop trigger if exists zz_parking_f07_capture_admin_vehicle_created on public.vehicles;
create trigger zz_parking_f07_capture_admin_vehicle_created
after insert on public.vehicles for each row
execute function private.parking_f07_capture_admin_vehicle_created();

-- Automatic closing is an opt-in reaction to the already-audited F06.2
-- OWNER candidate or newly recorded ADMIN/ROOT registration candidate.
create or replace function private.parking_f07_auto_close_registration()
returns trigger language plpgsql security definer set search_path='' as $fn$
declare
  i public.incidents%rowtype;
  v public.vehicles%rowtype;
  enabled text;
  days_text text;
  days_limit integer;
  matches integer;
  closed_id uuid;
begin
  if new.event_kind not in ('OWNER_VEHICLE_CREATED','OWNER_PLATE_CHANGED',
     'OWNER_VEHICLE_ACTIVATED','OWNER_TEMPORARY_PLATE_REGISTERED',
     'ADMIN_VEHICLE_CREATED')
     or (select auth.uid()) is distinct from new.actor_user_id then return new; end if;
  select s.value #>> '{}' into enabled from public.community_settings s
   where s.community_id=new.community_id and s.key='IncidenciaAutoRegularizacionVehiculoActiva';
  if enabled is distinct from 'true' then return new; end if;
  select s.value #>> '{}' into days_text from public.community_settings s
   where s.community_id=new.community_id and s.key='IncidenciaPlazoPropuestaDias';
  days_text:=coalesce(days_text,'7');
  if days_text !~ '^[1-9][0-9]?$' then return new; end if;
  days_limit:=days_text::integer;
  if days_limit not between 1 and 90 then return new; end if;
  select * into i from public.incidents where id=new.incident_id
    and community_id=new.community_id for update;
  if not found or i.type<>'Matrícula no registrada' or i.state<>'Abierta'
     or i.closed_at is not null or i.merged_into_incident_id is not null
     or i.dwelling_id is distinct from new.dwelling_id
     or i.created_at>=new.recorded_at
     or new.recorded_at>i.created_at+make_interval(days=>days_limit)
     or i.id in (
       '2014a6da-6004-4356-ae14-49387033ef93'::uuid,
       '82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,
       'e4a07773-41f3-4c97-98bf-685db20057cf'::uuid
     ) then return new; end if;
  if exists(select 1 from private.parking_f11_4_historical_close_archive a
             where a.incident_id=i.id)
     or exists(select 1 from public.parking_notification_dispatch d
             where d.entity_id=i.id and d.community_id=i.community_id
               and d.event_type='incident.closed')
     or not exists(select 1 from public.parking_notification_dispatch d
             where d.entity_id=i.id and d.community_id=i.community_id
               and d.event_type='incident.created'
               and d.event_snapshot->'official_document'->>'schema'='parking-official-document-v1')
     then return new; end if;
  select * into v from public.vehicles where id=new.vehicle_id
    and community_id=new.community_id for share;
  if not found or v.state<>'Activo'
    or v.dwelling_id is distinct from new.dwelling_id
    or public.normalize_plate(coalesce(i.infraction_plate,i.observed_plate))
       is distinct from new.plate then return new; end if;
  select count(distinct vehicle_id) into matches from (
    select vx.id as vehicle_id from public.vehicles vx
     where vx.community_id=new.community_id and vx.state='Activo'
       and vx.normalized_habitual_plate=new.plate
    union all
    select t.vehicle_id from public.temporary_periods t
      join public.vehicles vx on vx.id=t.vehicle_id and vx.community_id=t.community_id
     where t.community_id=new.community_id and t.state='Activo'
       and vx.state='Activo' and t.normalized_temporary_plate=new.plate
       and t.starts_at<=(now() at time zone 'Europe/Madrid')::date
       and t.ends_at>=(now() at time zone 'Europe/Madrid')::date
  ) vehicles;
  if matches<>1 then return new; end if;
  if new.event_kind='ADMIN_VEHICLE_CREATED' then
    if not (private.is_root()
       or private.has_community_role(new.community_id,array['ADMIN']::text[]))
       or v.normalized_habitual_plate is distinct from new.plate
       or v.created_at>new.recorded_at then return new; end if;
  elsif not private.parking_owner_regularization_valid(i.id) then
    return new;
  end if;
  select count(*) into matches from public.incidents o
    where o.community_id=i.community_id and o.dwelling_id=i.dwelling_id
      and o.type='Matrícula no registrada' and o.state='Abierta'
      and o.closed_at is null and o.merged_into_incident_id is null
      and public.normalize_plate(coalesce(o.infraction_plate,o.observed_plate))=new.plate
      and o.created_at<new.recorded_at
      and new.recorded_at<=o.created_at+make_interval(days=>days_limit);
  if matches<>1 then return new; end if;
  begin
    update public.incidents x set state='Cerrada',
      closed_at=clock_timestamp(),closed_by=new.actor_user_id,
      close_action='Regularización',
      close_comment='Cierre automático por alta de vehículo: '||new.event_kind||
                    ', vehículo '||new.vehicle_id::text||
                    ', evidencia '||new.id::text||', plazo '||days_limit||' días.'
      where x.id=i.id and x.state='Abierta' and x.closed_at is null
        and x.merged_into_incident_id is null
      returning x.id into closed_id;
    if closed_id is not null then
      insert into public.audit_log
        (community_id,user_id,action,entity,entity_id,observations,metadata)
      values(new.community_id,new.actor_user_id,'INCIDENT_VEHICLE_AUTO_REGULARIZED',
        'INCIDENT',closed_id::text,'F07.1: alta acreditada dentro de plazo',
        jsonb_build_object('registrationEvidenceId',new.id,'eventKind',new.event_kind,
          'vehicleId',new.vehicle_id,'recordedAt',new.recorded_at,'windowDays',days_limit));
    end if;
  exception when others then
    -- Do not roll back an otherwise successful vehicle registration.
    raise warning 'F07.1 vehicle automatic closing skipped: %, SQLSTATE %',
      SQLERRM,SQLSTATE;
  end;
  return new;
end;
$fn$;
revoke all on function private.parking_f07_auto_close_registration()
  from public,anon,authenticated;
drop trigger if exists zz_parking_f07_auto_close_registration
  on private.parking_owner_regularization_candidates;
create trigger zz_parking_f07_auto_close_registration
after insert on private.parking_owner_regularization_candidates
for each row execute function private.parking_f07_auto_close_registration();
commit;
