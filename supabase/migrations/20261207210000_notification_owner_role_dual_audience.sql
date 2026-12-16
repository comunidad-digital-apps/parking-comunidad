-- Restrict OWNER notifications to an active PROPIETARIO membership.
-- Dual ADMIN + PROPIETARIO identities get one ADMIN notification per event/address.
-- Preserve the existing unique key and historical outbox records unchanged.
-- No emails are sent by this migration.
create or replace function private.parking_queue_notification(
  target_community uuid, target_event text, target_entity uuid,
  target_owner uuid default null
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- Priority 1: ADMIN. Insert first, retaining the existing snapshot semantics.
  insert into public.parking_notification_outbox
    (community_id,event_type,entity_id,recipient_user_id,recipient_email,recipient_kind)
  select target_community,target_event,target_entity,p.user_id,lower(trim(p.email)),'ADMIN'
    from public.community_members cm
    join public.profiles p on p.user_id=cm.user_id
   where cm.community_id=target_community and cm.state='Activo'
     and 'ADMIN'=any(cm.roles)
     and p.state='Activo' and p.email~* '^[^ @]+@[^ @]+[.][^ @]+$'
  on conflict (community_id,event_type,entity_id,recipient_email) do nothing;

  if target_owner is not null and target_event in ('incident.closed','request.resolved') then
    -- Priority 2: OWNER only for current PROPIETARIO role and active membership.
    -- If the same address already received an ADMIN row, the unique key makes
    -- OWNER a no-op. Do not send an additional owner-audience notification.
    insert into public.parking_notification_outbox
      (community_id,event_type,entity_id,recipient_user_id,recipient_email,recipient_kind)
    select target_community,target_event,target_entity,p.user_id,lower(trim(p.email)),'OWNER'
      from public.profiles p
     where p.user_id=target_owner and p.state='Activo'
       and p.email~* '^[^ @]+@[^ @]+[.][^ @]+$'
       and exists (
         select 1 from public.community_members cm
          where cm.community_id=target_community and cm.user_id=p.user_id
            and cm.state='Activo' and 'PROPIETARIO'=any(cm.roles)
       )
    on conflict (community_id,event_type,entity_id,recipient_email) do nothing;
  end if;
end;
$$;

revoke all on function private.parking_queue_notification(uuid,text,uuid,uuid)
  from public, anon, authenticated;
grant execute on function private.parking_queue_notification(uuid,text,uuid,uuid)
  to service_role;
comment on function private.parking_queue_notification(uuid,text,uuid,uuid) is
  'Queues active ADMIN first; only active PROPIETARIO may receive OWNER. Same email + event receives one ADMIN notification. Does not send email.';
