-- F06.2: record owner-authored vehicle registration as a candidate only.
-- No state, closure, compliance, dispatch or official PDF is changed.
-- Shared PRE/PRO database: DO NOT APPLY without separate approval.
begin;

create table if not exists private.parking_owner_regularization_candidates (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null unique references public.incidents(id) on delete restrict,
  community_id uuid not null references public.communities(id) on delete restrict,
  dwelling_id uuid not null references public.dwellings(id) on delete restrict,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  actor_user_id uuid not null references public.profiles(user_id) on delete restrict,
  plate text not null,
  event_kind text not null check (event_kind in ('OWNER_VEHICLE_CREATED','OWNER_PLATE_CHANGED','OWNER_VEHICLE_ACTIVATED')),
  recorded_at timestamptz not null default clock_timestamp()
);
create index if not exists parking_owner_regularization_candidates_vehicle_idx
  on private.parking_owner_regularization_candidates(vehicle_id,recorded_at);
alter table private.parking_owner_regularization_candidates enable row level security;
revoke all on private.parking_owner_regularization_candidates from public,anon,authenticated;
grant select on private.parking_owner_regularization_candidates to service_role;

create or replace function private.parking_capture_owner_vehicle_regularization()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select auth.uid());
  v_kind text;
begin
  -- A system job, imported record, ADMIN, or ROOT is not an owner action.
  if v_actor is null or private.has_community_role(new.community_id,array['ADMIN']::text[])
     or not private.owns_dwelling(new.dwelling_id) then return new; end if;
  if new.state <> 'Activo' or public.normalize_plate(new.habitual_plate) is null then
    return new;
  end if;
  if tg_op='INSERT' then
    v_kind:='OWNER_VEHICLE_CREATED';
  elsif new.habitual_plate is distinct from old.habitual_plate then
    v_kind:='OWNER_PLATE_CHANGED';
  elsif new.state is distinct from old.state and old.state <> 'Activo' then
    v_kind:='OWNER_VEHICLE_ACTIVATED';
  else
    return new;
  end if;

  -- Strict match: same community, same already-associated dwelling, same
  -- infraction plate, unique active vehicle in the community. The owner
  -- operation must occur strictly after the incident observation.
  insert into private.parking_owner_regularization_candidates(
    incident_id,community_id,dwelling_id,vehicle_id,actor_user_id,plate,event_kind)
  select i.id,i.community_id,new.dwelling_id,new.id,v_actor,
         public.normalize_plate(new.habitual_plate),v_kind
    from public.incidents i
   where i.community_id=new.community_id
     and i.dwelling_id=new.dwelling_id
     and i.type='Matrícula no registrada'
     and i.state='Abierta'
     and i.closed_at is null
     and i.merged_into_incident_id is null
     and i.occurred_at < clock_timestamp()
     and public.normalize_plate(coalesce(i.infraction_plate,i.observed_plate))
         = public.normalize_plate(new.habitual_plate)
     and (select count(*) from public.vehicles v
          where v.community_id=new.community_id and v.state='Activo'
            and v.normalized_habitual_plate=public.normalize_plate(new.habitual_plate))=1
  on conflict (incident_id) do nothing;
  return new;
end;
$$;
revoke all on function private.parking_capture_owner_vehicle_regularization()
 from public,anon,authenticated;
drop trigger if exists zz_parking_owner_vehicle_regularization on public.vehicles;
create trigger zz_parking_owner_vehicle_regularization
after insert or update of habitual_plate,state on public.vehicles
for each row execute function private.parking_capture_owner_vehicle_regularization();

commit;
