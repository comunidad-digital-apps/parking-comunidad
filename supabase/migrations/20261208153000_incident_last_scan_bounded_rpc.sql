-- Restrict last-scan lookups to the incident IDs already visible to the caller.
-- Avoid an unbounded full incident scan and the OR in a correlated plate query.
-- Existing zero-argument RPC remains unchanged until PRE validates this replacement.
create or replace function public.incident_last_scan_times_for_ids(p_incident_ids uuid[])
returns table (incident_id uuid, last_scanned_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select i.id,
    greatest(q.scanned_at,pv.scanned_at,pp.scanned_at) as last_scanned_at
  from public.incidents i
  left join lateral (
    select qc.occurred_at as scanned_at
    from public.qr_controls qc
    where qc.community_id = i.community_id
      and i.vehicle_id is not null
      and qc.vehicle_id = i.vehicle_id
      and qc.occurred_at >= i.occurred_at - interval '1 hour'
      and qc.occurred_at <= coalesce(i.closed_at,now())
    order by qc.occurred_at desc
    limit 1
  ) q on true
  left join lateral (
    select pc.occurred_at as scanned_at
    from public.plate_controls pc
    where pc.community_id = i.community_id
      and i.vehicle_id is not null
      and pc.vehicle_id = i.vehicle_id
      and pc.occurred_at >= i.occurred_at - interval '1 hour'
      and pc.occurred_at <= coalesce(i.closed_at,now())
    order by pc.occurred_at desc
    limit 1
  ) pv on true
  left join lateral (
    select pc.occurred_at as scanned_at
    from public.plate_controls pc
    where pc.community_id = i.community_id
      and nullif(public.normalize_plate(i.observed_plate),'') is not null
      and pc.normalized_searched_plate = public.normalize_plate(i.observed_plate)
      and pc.occurred_at >= i.occurred_at - interval '1 hour'
      and pc.occurred_at <= coalesce(i.closed_at,now())
    order by pc.occurred_at desc
    limit 1
  ) pp on true
  where cardinality(p_incident_ids) between 1 and 100
    and i.id = any(p_incident_ids)
    and (private.is_root()
         or private.has_community_role(i.community_id,array['ADMIN','CONTROL']::text[]));
$$;

revoke all on function public.incident_last_scan_times_for_ids(uuid[]) from public, anon;
grant execute on function public.incident_last_scan_times_for_ids(uuid[]) to authenticated;
