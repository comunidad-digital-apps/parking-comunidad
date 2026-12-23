-- PR #47: late registration attributes the INCIDENT to the DWELLING, not to
-- the currently recorded property owner. Existing v1 score uses dwelling_id.
-- This migration backfills eligible historical incidents once when deployed.
-- PRE and PRO share Supabase: do not deploy without explicit DB approval.
begin;

alter table public.incidents
  add column if not exists dwelling_attributed_late boolean not null default false,
  add column if not exists dwelling_attributed_at timestamptz,
  add column if not exists dwelling_attributed_vehicle_id uuid
    references public.vehicles(id) on delete set null;

comment on column public.incidents.dwelling_attributed_late is
  'True when initially unassigned unregistered-plate incident is later matched to a dwelling. Never proves the owner at the event.';
comment on column public.incidents.dwelling_attributed_vehicle_id is
  'Unique vehicle plate match used for dwelling attribution; no historical owner inference.';

create index if not exists incidents_late_dwelling_idx
  on public.incidents(community_id, dwelling_id, occurred_at desc)
  where dwelling_attributed_late;

-- Do not infer the current owner from a late plate-to-dwelling assignment.
-- Preserve the existing snapshot on ALL updates, except deliberate non-late
-- correction of the incident dwelling where the original behavior applies.
create or replace function private.capture_incident_responsible()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.dwelling_attributed_late then
    if tg_op = 'INSERT' then
      new.responsible_at_event_user_id := null;
    else
      new.responsible_at_event_user_id := old.responsible_at_event_user_id;
    end if;
  elsif tg_op = 'INSERT'
      or new.dwelling_id is distinct from old.dwelling_id then
    new.responsible_at_event_user_id := (
      select d.responsible_user_id from public.dwellings d
       where d.id = new.dwelling_id and d.community_id = new.community_id
    );
  else
    new.responsible_at_event_user_id := old.responsible_at_event_user_id;
  end if;
  return new;
end;
$$;
revoke all on function private.capture_incident_responsible() from public, anon, authenticated;

-- When an incident is recorded after the vehicle already exists, capture
-- its unique dwelling immediately. Trigger name sorts ahead of the historical
-- responsibility trigger, so that owner attribution is explicitly suppressed.
create or replace function private.capture_late_incident_dwelling()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  matched_count integer;
  matched_dwelling uuid;
  matched_vehicle uuid;
  normalized_plate text;
begin
  if new.dwelling_id is not null or new.type <> 'Matrícula no registrada' then
    return new;
  end if;
  normalized_plate := public.normalize_plate(
    coalesce(nullif(btrim(new.infraction_plate),''),new.observed_plate,'')
  );
  if coalesce(normalized_plate,'') = '' then return new; end if;
  select count(*)::integer,max(v.dwelling_id::text)::uuid,max(v.id::text)::uuid
    into matched_count,matched_dwelling,matched_vehicle
    from public.vehicles v
   where v.community_id = new.community_id
     and v.normalized_habitual_plate = normalized_plate;
  if matched_count = 1 then
    new.dwelling_id := matched_dwelling;
    new.dwelling_attributed_late := true;
    new.dwelling_attributed_at := now();
    new.dwelling_attributed_vehicle_id := matched_vehicle;
    new.responsible_at_event_user_id := null;
  end if;
  return new;
end;
$$;
revoke all on function private.capture_late_incident_dwelling() from public, anon, authenticated;
drop trigger if exists incidents_00_late_dwelling on public.incidents;
create trigger incidents_00_late_dwelling
  before insert or update of infraction_plate, observed_plate, type
  on public.incidents for each row
  execute function private.capture_late_incident_dwelling();

-- When a previously unregistered vehicle is registered, assign any previously
-- unmatched same-community incidents. Never reassign an already linked dwelling.
create or replace function private.attribute_late_incidents_on_vehicle()
returns trigger language plpgsql security definer set search_path = '' as $$
declare plate_match_count integer;
begin
  if coalesce(new.normalized_habitual_plate,'') = '' then return new; end if;
  select count(*)::integer into plate_match_count
    from public.vehicles v
   where v.community_id = new.community_id
     and v.normalized_habitual_plate = new.normalized_habitual_plate;
  if plate_match_count <> 1 then return new; end if;
  update public.incidents i
     set dwelling_id = new.dwelling_id,
         dwelling_attributed_late = true,
         dwelling_attributed_at = now(),
         dwelling_attributed_vehicle_id = new.id
   where i.community_id = new.community_id
     and i.type = 'Matrícula no registrada'
     and i.dwelling_id is null
     and public.normalize_plate(
       coalesce(nullif(btrim(i.infraction_plate),''),i.observed_plate,'')
     ) = new.normalized_habitual_plate;
  return new;
end;
$$;
revoke all on function private.attribute_late_incidents_on_vehicle() from public, anon, authenticated;
drop trigger if exists vehicles_attribute_late_incidents on public.vehicles;
create trigger vehicles_attribute_late_incidents
  after insert or update of habitual_plate, dwelling_id on public.vehicles
  for each row execute function private.attribute_late_incidents_on_vehicle();

-- One-time controlled reconciliation, including existing 0033HGC if its
-- same-community normalized plate has exactly one vehicle record.
with unique_vehicles as (
  select community_id,normalized_habitual_plate,
         max(id::text)::uuid as vehicle_id,
         max(dwelling_id::text)::uuid as dwelling_id
    from public.vehicles
   where coalesce(normalized_habitual_plate,'') <> ''
   group by community_id,normalized_habitual_plate
  having count(*) = 1
)
update public.incidents i
   set dwelling_id = v.dwelling_id,
       dwelling_attributed_late = true,
       dwelling_attributed_at = now(),
       dwelling_attributed_vehicle_id = v.vehicle_id
  from unique_vehicles v
 where i.community_id = v.community_id
   and i.type = 'Matrícula no registrada'
   and i.dwelling_id is null
   and public.normalize_plate(
     coalesce(nullif(btrim(i.infraction_plate),''),i.observed_plate,'')
   ) = v.normalized_habitual_plate;

commit;
