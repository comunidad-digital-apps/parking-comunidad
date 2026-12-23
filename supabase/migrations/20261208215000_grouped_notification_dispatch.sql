-- Grouped operational email dispatch: one durable row per (community,event,entity).
-- This phase is additive and deliberately does NOT install triggers or send mail.
-- The old per-user outbox is preserved, still quarantined by its own cutoff.
-- Do not apply remotely until the compatible gated worker is reviewed/deployed.
create table public.parking_notification_dispatch (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  event_type text not null check (event_type in (
    'incident.created','incident.closed','request.created','request.resolved','weekly.report'
  )),
  entity_id uuid not null,
  owner_user_id uuid references public.profiles(user_id) on delete set null,
  event_at timestamptz not null,
  type_label text,
  state_label text,
  period_start date,
  period_end date,
  attachment_path text,
  state text not null default 'pending'
    check (state in ('pending','sending','sent','failed','obsolete')),
  attempts integer not null default 0 check (attempts >= 0),
  next_attempt_at timestamptz not null default now(),
  locked_until timestamptz,
  last_error text,
  provider_message_id text,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  unique (community_id,event_type,entity_id),
  check (event_type <> 'weekly.report' or
    (period_start is not null and period_end=period_start+7 and attachment_path is not null))
);
create index parking_dispatch_work_idx
  on public.parking_notification_dispatch(state,next_attempt_at)
  where state in ('pending','failed');

alter table public.parking_notification_dispatch enable row level security;
revoke all on public.parking_notification_dispatch from public,anon,authenticated;
grant all on public.parking_notification_dispatch to service_role;
comment on table public.parking_notification_dispatch is
  'One event per dispatch. No email delivery from triggers. Historical per-recipient outbox remains intact.';

-- Service-role-only write entry point. Future trigger migration will call it
-- with historical owner, event timestamp and limited event metadata.
create or replace function private.parking_queue_grouped_notification(
  target_community uuid,
  target_event text,
  target_entity uuid,
  target_owner uuid,
  target_event_at timestamptz,
  target_type text,
  target_state text,
  target_period_start date default null,
  target_period_end date default null,
  target_attachment text default null
) returns void language plpgsql security definer set search_path = ''
as $$
begin
  if target_event not in (
    'incident.created','incident.closed','request.created','request.resolved','weekly.report'
  ) or target_event_at is null then
    raise exception 'Invalid grouped notification event';
  end if;
  insert into public.parking_notification_dispatch (
    community_id,event_type,entity_id,owner_user_id,event_at,type_label,
    state_label,period_start,period_end,attachment_path
  ) values (
    target_community,target_event,target_entity,target_owner,target_event_at,
    target_type,target_state,target_period_start,target_period_end,target_attachment
  ) on conflict (community_id,event_type,entity_id) do nothing;
end;
$$;
revoke all on function private.parking_queue_grouped_notification(
  uuid,text,uuid,uuid,timestamptz,text,text,date,date,text
) from public,anon,authenticated;
grant execute on function private.parking_queue_grouped_notification(
  uuid,text,uuid,uuid,timestamptz,text,text,date,date,text
) to service_role;
