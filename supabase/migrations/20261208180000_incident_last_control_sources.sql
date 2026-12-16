-- Additive read-only source-aware RPC. Leave the existing RPC untouched.
-- QR scans and manual plate lookups are distinct controls.
create or replace function public.incident_last_control_times_for_ids(p_incident_ids uuid[])
returns table (
  incident_id uuid,
  last_qr_at timestamptz,
  last_plate_lookup_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  with selected_incidents as materialized (
    select
      i.id,
      i.community_id,
      i.vehicle_id,
      public.normalize_plate(i.observed_plate) as normalized_observed_plate,
      i.occurred_at - interval '1 hour' as window_start,
      coalesce(i.closed_at, now()) as window_end
    from public.incidents i
    where cardinality(p_incident_ids) between 1 and 100
      and i.id = any(p_incident_ids)
      and (private.is_root()
           or private.has_community_role(i.community_id, array['ADMIN','CONTROL']::text[]))
  ),
  visible_qr_controls as materialized (
    select qc.community_id, qc.vehicle_id, qc.occurred_at
    from public.qr_controls qc
    where qc.community_id in (select distinct community_id from selected_incidents)
      and qc.vehicle_id is not null
  ),
  visible_plate_controls as materialized (
    select pc.community_id, pc.vehicle_id, pc.normalized_searched_plate, pc.occurred_at
    from public.plate_controls pc
    where pc.community_id in (select distinct community_id from selected_incidents)
  ),
  qr_latest as (
    select i.id as incident_id, max(qc.occurred_at) as last_qr_at
    from selected_incidents i
    join visible_qr_controls qc
      on qc.community_id = i.community_id
     and i.vehicle_id is not null
     and qc.vehicle_id = i.vehicle_id
     and qc.occurred_at between i.window_start and i.window_end
    group by i.id
  ),
  plate_matches as (
    select i.id as incident_id, pc.occurred_at
    from selected_incidents i
    join visible_plate_controls pc
      on pc.community_id = i.community_id
     and i.vehicle_id is not null
     and pc.vehicle_id = i.vehicle_id
     and pc.occurred_at between i.window_start and i.window_end

    union all

    select i.id as incident_id, pc.occurred_at
    from selected_incidents i
    join visible_plate_controls pc
      on pc.community_id = i.community_id
     and nullif(i.normalized_observed_plate, '') is not null
     and pc.normalized_searched_plate = i.normalized_observed_plate
     and pc.occurred_at between i.window_start and i.window_end
  ),
  plate_latest as (
    select incident_id, max(occurred_at) as last_plate_lookup_at
    from plate_matches
    group by incident_id
  )
  select i.id as incident_id, q.last_qr_at, p.last_plate_lookup_at
  from selected_incidents i
  left join qr_latest q on q.incident_id = i.id
  left join plate_latest p on p.incident_id = i.id;
$$;

revoke all on function public.incident_last_control_times_for_ids(uuid[]) from public, anon;
grant execute on function public.incident_last_control_times_for_ids(uuid[]) to authenticated;
