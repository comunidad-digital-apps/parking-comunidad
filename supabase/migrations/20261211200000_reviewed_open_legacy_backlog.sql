-- VERSIONED ONLY. DO NOT APPLY TO SHARED PRE/PRO WITHOUT SEPARATE APPROVAL.
-- This migration DOES NOT send mail, change Cron/secrets, or backfill any row.
-- Manually reviewed pre-Dec-7 OPEN incidents have no historical grouped dispatch.
-- New origin is isolated from live/new-events and prior recovery handling.
alter table public.parking_notification_dispatch
  drop constraint if exists parking_dispatch_origin_check;
alter table public.parking_notification_dispatch
  add constraint parking_dispatch_origin_check
    check (origin in ('live','recovery','reviewed_open'));
alter table public.parking_notification_dispatch
  add constraint parking_dispatch_reviewed_open_guard
    check (origin <> 'reviewed_open' or
      (event_type='incident.created' and release_state in ('held','approved')));

-- This is NOT a reconstruction of immutable Dec 1-6 original event state:
-- its explicit source marker means "current OPEN record inspected at review".
-- Preparation is manually selected by an exact UUID list and remains HELD.
create or replace function private.parking_prepare_reviewed_open(
  target_community uuid,selected_incidents uuid[]
) returns table(dispatch_id uuid,incident_id uuid)
language plpgsql security definer set search_path=''
as $$
declare expected integer; eligible integer; created integer;
begin
  expected:=cardinality(selected_incidents);
  if expected is null or expected<1 or expected>50 or
     exists(select 1 from unnest(selected_incidents) u(id) where u.id is null) or
     (select count(distinct id) from unnest(selected_incidents) u(id))<>expected
    then raise exception 'Reviewed open incident UUID allowlist invalid';
  end if;
  select count(*) into eligible
  from public.incidents i
  where i.community_id=target_community
    and i.id=any(selected_incidents)
    and i.state='Abierta'
    and i.merged_into_incident_id is null
    and i.created_at<'2026-12-06T23:00:00.000Z'::timestamptz
    and i.type is not null and length(trim(i.type))>0
    and (i.observed_plate is not null or i.infraction_plate is not null)
    and i.photo_url like 'storage:%'
    and not exists(
      select 1 from public.parking_notification_dispatch d
      where d.community_id=i.community_id and d.entity_id=i.id
        and d.event_type='incident.created'
    )
    and not exists(
      select 1 from public.parking_notification_outbox o
      where o.community_id=i.community_id and o.entity_id=i.id
        and o.event_type='incident.created' and o.state='sent'
    );
  if eligible<>expected then
    raise exception 'Reviewed open incidents changed or invalid: selected %, eligible %',
      expected,eligible;
  end if;
  return query
    insert into public.parking_notification_dispatch(
      community_id,event_type,entity_id,owner_user_id,event_at,type_label,
      state_label,event_snapshot,origin,release_state
    )
    select i.community_id,'incident.created',i.id,
      i.responsible_at_event_user_id,i.created_at,i.type,'Abierta',
      jsonb_build_object(
        'observed_plate',i.observed_plate,
        'infraction_plate',i.infraction_plate,
        'description',i.description,
        'review_source','current_open_reconciliation',
        'reviewed_at',now()
      ),
      'reviewed_open','held'
    from public.incidents i
    where i.community_id=target_community and i.id=any(selected_incidents)
      and i.state='Abierta' and i.merged_into_incident_id is null
    on conflict(community_id,event_type,entity_id) do nothing
    returning id,entity_id;
  get diagnostics created=row_count;
  if created<>expected then
    raise exception 'Reviewed open prepare changed concurrently: expected %, created %',
      expected,created;
  end if;
end;
$$;
revoke all on function private.parking_prepare_reviewed_open(uuid,uuid[])
  from public,anon,authenticated;
grant execute on function private.parking_prepare_reviewed_open(uuid,uuid[]) to service_role;
comment on function private.parking_prepare_reviewed_open(uuid,uuid[]) is
  'Exact-ID, no-date-minimum pre-Dec7 OPEN review. HELD only. No sending; source explicitly CURRENT, not original immutable event.';

-- Approve only dispatch IDs reviewed one by one. Still no send: worker also
-- requires exact dispatch allowlist, origin, global gates and a non-dry run.
create or replace function private.parking_approve_reviewed_open(
  target_community uuid,reviewed_dispatch_ids uuid[]
) returns integer language plpgsql security definer set search_path=''
as $$
declare expected integer; eligible integer; approved integer;
begin
  expected:=cardinality(reviewed_dispatch_ids);
  if expected is null or expected<1 or expected>50 or
     exists(select 1 from unnest(reviewed_dispatch_ids) u(id) where u.id is null) or
     (select count(distinct id) from unnest(reviewed_dispatch_ids) u(id))<>expected
    then raise exception 'Reviewed dispatch UUID allowlist invalid';
  end if;
  select count(*) into eligible
    from public.parking_notification_dispatch d
    join public.incidents i on i.community_id=d.community_id and i.id=d.entity_id
   where d.community_id=target_community
     and d.id=any(reviewed_dispatch_ids)
     and d.event_type='incident.created'
     and d.origin='reviewed_open' and d.release_state='held'
     and d.state='pending' and d.attempts=0
     and i.state='Abierta' and i.merged_into_incident_id is null
     and i.created_at=d.event_at
     and i.created_at<'2026-12-06T23:00:00.000Z'::timestamptz
     and d.event_snapshot->>'review_source'='current_open_reconciliation'
     and d.type_label is not distinct from i.type
     and d.owner_user_id is not distinct from i.responsible_at_event_user_id
     and (d.event_snapshot->>'observed_plate') is not distinct from i.observed_plate
     and (d.event_snapshot->>'infraction_plate') is not distinct from i.infraction_plate
     and i.photo_url like 'storage:%'
     and not exists(
       select 1 from public.parking_notification_outbox o
       where o.community_id=d.community_id and o.entity_id=d.entity_id
         and o.event_type='incident.created' and o.state='sent'
     );
  if eligible<>expected then
    raise exception 'Reviewed open dispatches changed or invalid: selected %, eligible %',
      expected,eligible;
  end if;
  update public.parking_notification_dispatch d
     set release_state='approved'
   where d.community_id=target_community and d.id=any(reviewed_dispatch_ids)
     and d.origin='reviewed_open' and d.release_state='held'
     and d.state='pending' and d.attempts=0;
  get diagnostics approved=row_count;
  if approved<>expected then
    raise exception 'Reviewed open approval changed concurrently: expected %, approved %',
      expected,approved;
  end if;
  return approved;
end;
$$;
revoke all on function private.parking_approve_reviewed_open(uuid,uuid[])
  from public,anon,authenticated;
grant execute on function private.parking_approve_reviewed_open(uuid,uuid[]) to service_role;
comment on function private.parking_approve_reviewed_open(uuid,uuid[]) is
  'Explicit exact-ID administrative release of HELD reviewed-open. Not an email send; still gated.';

-- Separate safer approval of Dec 7-8 recovery: exact IDs, not the legacy
-- approve-by-count function. No mail is sent by this operation.
create or replace function private.parking_approve_recovery_ids(
  target_community uuid,reviewed_dispatch_ids uuid[]
) returns integer language plpgsql security definer set search_path=''
as $$
declare expected integer; eligible integer; approved integer;
begin
  expected:=cardinality(reviewed_dispatch_ids);
  if expected is null or expected<1 or expected>50 or
     exists(select 1 from unnest(reviewed_dispatch_ids) u(id) where u.id is null) or
     (select count(distinct id) from unnest(reviewed_dispatch_ids) u(id))<>expected
    then raise exception 'Recovery dispatch UUID allowlist invalid';
  end if;
  select count(*) into eligible
  from public.parking_notification_dispatch d
  join public.incidents i on i.community_id=d.community_id and i.id=d.entity_id
  join private.parking_recovery_candidates(target_community) c on c.incident_id=i.id
  where d.community_id=target_community and d.id=any(reviewed_dispatch_ids)
    and d.origin='recovery' and d.event_type='incident.created'
    and d.release_state='held' and d.state='pending' and d.attempts=0
    and d.event_at=i.created_at
    and i.merged_into_incident_id is null
    and d.type_label is not distinct from i.type
    and d.owner_user_id is not distinct from i.responsible_at_event_user_id
    and (d.event_snapshot->>'observed_plate') is not distinct from i.observed_plate
    and (d.event_snapshot->>'infraction_plate') is not distinct from i.infraction_plate
    and i.photo_url like 'storage:%';
  if eligible<>expected then
    raise exception 'Reviewed recovery IDs changed or invalid: selected %, eligible %',
      expected,eligible;
  end if;
  update public.parking_notification_dispatch d
     set release_state='approved'
   where d.community_id=target_community and d.id=any(reviewed_dispatch_ids)
     and d.origin='recovery' and d.event_type='incident.created'
     and d.release_state='held' and d.state='pending' and d.attempts=0;
  get diagnostics approved=row_count;
  if approved<>expected then
    raise exception 'Recovery approval changed concurrently: selected %, updated %',
      expected,approved;
  end if;
  return approved;
end;
$$;
revoke all on function private.parking_approve_recovery_ids(uuid,uuid[])
  from public,anon,authenticated;
grant execute on function private.parking_approve_recovery_ids(uuid,uuid[]) to service_role;
comment on function private.parking_approve_recovery_ids(uuid,uuid[]) is
  'Exact-ID only approval of original recovery HELD, still no sending.';
