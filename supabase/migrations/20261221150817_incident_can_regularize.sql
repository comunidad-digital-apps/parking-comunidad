-- F06.2: no infer OWNER regularization from current vehicle state, a manually
-- attributed dwelling, or a later CONTROL QR scan.
-- Intentionally returns false until an owner-authored, time-stamped registration
-- or amendment event has been recorded and checked by the backend.
-- The RPC is advisory only; close_parking_incident also fails closed.
create or replace function public.incident_can_regularize(p_incident_ids uuid[])
returns table (
  incident_id uuid,
  can_regularize boolean,
  reason text
)
language sql
stable
security definer
set search_path = ''
as $$
  select i.id,
         false,
         'Pendiente de verificar una regularización efectuada por el propietario'::text
    from public.incidents i
   where i.id = any(p_incident_ids)
     and private.has_community_role(i.community_id, array['ADMIN']::text[])
$$;

revoke all on function public.incident_can_regularize(uuid[]) from public, anon;
grant execute on function public.incident_can_regularize(uuid[]) to authenticated;
