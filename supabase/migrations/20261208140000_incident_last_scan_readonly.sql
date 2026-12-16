-- Real controls only: never substitute last follow-up, case modification or creation.
-- SECURITY INVOKER preserves existing RLS on incidents and both control tables.
create or replace function public.incident_last_scan_times()
returns table (incident_id uuid, last_scanned_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select i.id, greatest(q.scanned_at,p.scanned_at) as last_scanned_at
  from public.incidents i
  left join lateral (
    select max(qc.occurred_at) as scanned_at
    from public.qr_controls qc
    where qc.community_id = i.community_id
      and i.vehicle_id is not null
      and qc.vehicle_id = i.vehicle_id
      and qc.occurred_at >= i.occurred_at - interval '1 hour'
      and qc.occurred_at <= coalesce(i.closed_at,now())
  ) q on true
  left join lateral (
    select max(pc.occurred_at) as scanned_at
    from public.plate_controls pc
    where pc.community_id = i.community_id
      and (
        (i.vehicle_id is not null and pc.vehicle_id = i.vehicle_id)
        or (
          nullif(public.normalize_plate(i.observed_plate),'') is not null
          and pc.normalized_searched_plate = public.normalize_plate(i.observed_plate)
        )
      )
      and pc.occurred_at >= i.occurred_at - interval '1 hour'
      and pc.occurred_at <= coalesce(i.closed_at,now())
  ) p on true
  where private.is_root()
     or private.has_community_role(i.community_id,array['ADMIN','CONTROL']::text[]);
$$;

revoke all on function public.incident_last_scan_times() from public, anon;
grant execute on function public.incident_last_scan_times() to authenticated;
