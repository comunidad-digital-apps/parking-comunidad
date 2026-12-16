-- PR: optimize the existing, PRE-only last-scan RPC.
-- PostgREST calls this function as the authenticated user: keep SECURITY INVOKER
-- and all underlying SELECT RLS policies (including session revocation).
-- Materialize visible controls once per invocation rather than executing RLS
-- repeatedly inside 3 correlated LATERAL lookups for each incident.
create or replace function public.incident_last_scan_times_for_ids(p_incident_ids uuid[])
returns table (incident_id uuid, last_scanned_at timestamptz)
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
  matched_scans as (
    select i.id as incident_id, qc.occurred_at as scanned_at
    from selected_incidents i
    join visible_qr_controls qc
      on qc.community_id = i.community_id
     and i.vehicle_id is not null
     and qc.vehicle_id = i.vehicle_id
     and qc.occurred_at between i.window_start and i.window_end

    union all

    select i.id as incident_id, pc.occurred_at as scanned_at
    from selected_incidents i
    join visible_plate_controls pc
      on pc.community_id = i.community_id
     and i.vehicle_id is not null
     and pc.vehicle_id = i.vehicle_id
     and pc.occurred_at between i.window_start and i.window_end

    union all

    select i.id as incident_id, pc.occurred_at as scanned_at
    from selected_incidents i
    join visible_plate_controls pc
      on pc.community_id = i.community_id
     and nullif(i.normalized_observed_plate, '') is not null
     and pc.normalized_searched_plate = i.normalized_observed_plate
     and pc.occurred_at between i.window_start and i.window_end
  )
  select i.id as incident_id, max(m.scanned_at) as last_scanned_at
  from selected_incidents i
  left join matched_scans m on m.incident_id = i.id
  group by i.id;
$$;

revoke all on function public.incident_last_scan_times_for_ids(uuid[]) from public, anon;
grant execute on function public.incident_last_scan_times_for_ids(uuid[]) to authenticated;
