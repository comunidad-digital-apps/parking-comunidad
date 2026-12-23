-- Consolidated grouped operational notifications. Adds event producers and an
-- explicitly held, reviewable historic recovery. It NEVER sends mail.
-- Safe to apply only after code review; no automatic historical backfill.
--
-- Existing public.parking_notification_outbox records remain audit-only and
-- must NEVER be processed by the scheduler (grouped worker only).
alter table public.parking_notification_dispatch
  add column if not exists origin text not null default 'live';
alter table public.parking_notification_dispatch
  add column if not exists release_state text not null default 'approved';
alter table public.parking_notification_dispatch
  add constraint parking_dispatch_origin_check
    check (origin in ('live','recovery'));
alter table public.parking_notification_dispatch
  add constraint parking_dispatch_release_check
    check (release_state in ('held','approved'));
alter table public.parking_notification_dispatch
  add constraint parking_dispatch_recovery_guard
    check (origin <> 'recovery' or event_type='incident.created');
create index parking_dispatch_eligible_v2_idx
  on public.parking_notification_dispatch(state,release_state,next_attempt_at)
  where state in ('pending','failed','sending');

-- Snapshot timestamp is the business event timestamp, not the queue timestamp.
-- The historic incident owner comes only from the frozen provenance column.
create or replace function private.parking_emit_grouped_incident()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  event_name text;
  event_time timestamptz;
  snap jsonb;
begin
  if tg_op='INSERT' then
    event_name:='incident.created';
    event_time:=new.created_at;
  elsif old.state is distinct from new.state and new.state='Cerrada' then
    event_name:='incident.closed';
    event_time:=coalesce(new.closed_at,now());
  else
    return null;
  end if;
  -- Existing historic imports must never become unreviewed live emails.
  if event_time < '2026-12-08T19:27:09.000Z'::timestamptz then return null; end if;
  snap:=jsonb_build_object(
    'observed_plate',new.observed_plate,
    'infraction_plate',new.infraction_plate,
    'description',new.description,
    'close_action',case when event_name='incident.closed' then new.close_action else null end
  );
  insert into public.parking_notification_dispatch(
    community_id,event_type,entity_id,owner_user_id,event_at,type_label,
    state_label,event_snapshot,origin,release_state
  ) values (
    new.community_id,event_name,new.id,new.responsible_at_event_user_id,
    event_time,new.type,new.state,snap,'live','approved'
  ) on conflict(community_id,event_type,entity_id) do nothing;
  return null;
end;
$$;
revoke all on function private.parking_emit_grouped_incident() from public,anon,authenticated;
drop trigger if exists parking_grouped_incident_events on public.incidents;
create trigger parking_grouped_incident_events
after insert or update of state on public.incidents
for each row execute function private.parking_emit_grouped_incident();

create or replace function private.parking_emit_grouped_request()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare event_name text; event_time timestamptz;
begin
  if tg_op='INSERT' then
    event_name:='request.created';
    event_time:=new.created_at;
  elsif old.state is distinct from new.state and new.state in ('Aprobada','Rechazada') then
    event_name:='request.resolved';
    event_time:=coalesce(new.resolved_at,now());
  else
    return null;
  end if;
  if event_time < '2026-12-08T19:27:09.000Z'::timestamptz then return null; end if;
  insert into public.parking_notification_dispatch(
    community_id,event_type,entity_id,owner_user_id,event_at,
    type_label,state_label,origin,release_state
  ) values (
    new.community_id,event_name,new.id,new.responsible_at_request_user_id,
    event_time,new.type,new.state,'live','approved'
  ) on conflict(community_id,event_type,entity_id) do nothing;
  return null;
end;
$$;
revoke all on function private.parking_emit_grouped_request() from public,anon,authenticated;
drop trigger if exists parking_grouped_request_events on public.requests;
create trigger parking_grouped_request_events
after insert or update of state on public.requests
for each row execute function private.parking_emit_grouped_request();

-- A ready workbook is immutable in Storage. One grouped message to the
-- administrator audience; its URL is never public.
create or replace function private.parking_emit_grouped_weekly()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.state<>'ready' or new.attachment_path is null then return null; end if;
  if tg_op='UPDATE' then
    if old.state='ready' then return null; end if;
  end if;
  if new.generated_at < '2026-12-08T19:27:09.000Z'::timestamptz then return null; end if;
  insert into public.parking_notification_dispatch(
    community_id,event_type,entity_id,owner_user_id,event_at,type_label,
    state_label,period_start,period_end,attachment_path,origin,release_state
  ) values (
    new.community_id,'weekly.report',new.id,null,new.generated_at,
    'Informe semanal','Listo',new.period_start,new.period_end,new.attachment_path,
    'live','approved'
  ) on conflict(community_id,event_type,entity_id) do nothing;
  return null;
end;
$$;
revoke all on function private.parking_emit_grouped_weekly() from public,anon,authenticated;
drop trigger if exists parking_grouped_weekly_events on public.parking_weekly_reports;
create trigger parking_grouped_weekly_events
after insert or update of state on public.parking_weekly_reports
for each row execute function private.parking_emit_grouped_weekly();

-- Recovery is NEVER prepared by migration and NEVER approved implicitly.
-- Fixed Madrid window: 2026-12-07 00:00 CET -> 2026-12-08 19:27:09 UTC.
-- Only originals still OPEN and with no earlier successfully sent legacy mail.
create or replace function private.parking_recovery_candidates(target_community uuid)
returns table(incident_id uuid,created_at timestamptz,owner_user_id uuid)
language sql stable security definer set search_path=''
as $$
  select i.id,i.created_at,i.responsible_at_event_user_id
    from public.incidents i
   where i.community_id=target_community
     and i.created_at >= '2026-12-06T23:00:00.000Z'::timestamptz
     and i.created_at <  '2026-12-08T19:27:09.000Z'::timestamptz
     and i.state='Abierta'
     and not exists (
       select 1 from public.parking_notification_outbox o
        where o.community_id=i.community_id and o.entity_id=i.id
          and o.event_type='incident.created' and o.state='sent'
     )
   order by i.created_at,i.id
$$;
revoke all on function private.parking_recovery_candidates(uuid) from public,anon,authenticated;
grant execute on function private.parking_recovery_candidates(uuid) to service_role;

-- Explicit preparation: records are HELD, never considered by the worker.
create or replace function private.parking_prepare_recovery(target_community uuid)
returns integer language plpgsql security definer set search_path=''
as $$
declare prepared integer;
begin
  if not exists (select 1 from public.communities where id=target_community) then
    raise exception 'Unknown community';
  end if;
  with inserted as (
    insert into public.parking_notification_dispatch (
      community_id,event_type,entity_id,owner_user_id,event_at,type_label,
      state_label,event_snapshot,origin,release_state
    )
    select i.community_id,'incident.created',i.id,i.responsible_at_event_user_id,
      i.created_at,i.type,'Abierta',
      jsonb_build_object('observed_plate',i.observed_plate,
        'infraction_plate',i.infraction_plate,'description',i.description),
      'recovery','held'
      from public.incidents i
      join private.parking_recovery_candidates(target_community) c on c.incident_id=i.id
    on conflict (community_id,event_type,entity_id) do nothing
    returning id
  )
  select count(*) into prepared from inserted;
  return prepared;
end;
$$;
revoke all on function private.parking_prepare_recovery(uuid) from public,anon,authenticated;
grant execute on function private.parking_prepare_recovery(uuid) to service_role;

-- Admin explicitly approves EXACTLY the currently eligible held records.
-- Re-running does not approve more or dispatch anything. The worker independently
-- rechecks that a recovered incident is still open immediately before sending.
create or replace function private.parking_approve_recovery(
  target_community uuid, expected_count integer
) returns integer language plpgsql security definer set search_path=''
as $$
declare eligible_count integer; approved_count integer;
begin
  if expected_count < 1 or expected_count > 100 then raise exception 'Review count invalid'; end if;
  select count(*) into eligible_count
    from public.parking_notification_dispatch d
    join private.parking_recovery_candidates(target_community) c
      on c.incident_id=d.entity_id
   where d.community_id=target_community
     and d.origin='recovery' and d.event_type='incident.created'
     and d.release_state='held' and d.state='pending';
  if eligible_count<>expected_count then
    raise exception 'Recovery changed since review: expected %, current %',expected_count,eligible_count;
  end if;
  with approved as (
    update public.parking_notification_dispatch d
       set release_state='approved'
      from private.parking_recovery_candidates(target_community) c
     where d.entity_id=c.incident_id
       and d.community_id=target_community
       and d.origin='recovery'
       and d.event_type='incident.created'
       and d.release_state='held' and d.state='pending'
     returning d.id
  ) select count(*) into approved_count from approved;
  if approved_count<>expected_count then raise exception 'Recovery approval count mismatch'; end if;
  return approved_count;
end;
$$;
revoke all on function private.parking_approve_recovery(uuid,integer) from public,anon,authenticated;
grant execute on function private.parking_approve_recovery(uuid,integer) to service_role;

comment on function private.parking_prepare_recovery(uuid) is
  'Manual preparation only. Records held; no email, no cron, no merge-time execution.';
comment on function private.parking_approve_recovery(uuid,integer) is
  'Manual two-person review gate by exact expected count. No email; worker still gated.';
