-- Additive, isolated correction-notice lane. NOT applied on PRE/PRO by merge.
-- No triggers, backfill, Cron, secrets or provider side effects.
-- Original immutable incident.created payload is never modified.
alter table public.parking_notification_dispatch
  drop constraint if exists parking_notification_dispatch_event_type_check;
alter table public.parking_notification_dispatch
  add constraint parking_notification_dispatch_event_type_check
  check (event_type in (
    'incident.created','incident.closed','incident.corrected',
    'request.created','request.resolved','weekly.report'
  ));
alter table public.parking_notification_dispatch
  drop constraint if exists parking_dispatch_origin_check;
alter table public.parking_notification_dispatch
  add constraint parking_dispatch_origin_check
  check (origin in ('live','recovery','reviewed_open','reviewed_correction'));
alter table public.parking_notification_dispatch
  add constraint parking_dispatch_correction_guard
  check (
    (origin <> 'reviewed_correction' or
      (event_type='incident.corrected' and release_state in ('held','approved')))
    and (event_type <> 'incident.corrected' or origin='reviewed_correction')
  );

-- One corrected notification per incident, prepared by exact, reviewed IDs only.
-- The old opening is RETIRED atomically, not rewritten, and its snapshot survives.
create or replace function private.parking_prepare_corrected_incidents(
  target_community uuid, selected_incidents uuid[]
) returns table(dispatch_id uuid,incident_id uuid)
language plpgsql security definer set search_path=''
as $$
declare expected integer; eligible integer; created integer; retired integer;
begin
  expected:=cardinality(selected_incidents);
  if expected is null or expected<1 or expected>50 or
     exists(select 1 from unnest(selected_incidents) u(id) where u.id is null) or
     (select count(distinct id) from unnest(selected_incidents) u(id))<>expected
    then raise exception 'Correction incident UUID allowlist invalid';
  end if;
  select count(*) into eligible
  from public.incidents i
  join public.parking_notification_dispatch original
    on original.community_id=i.community_id and original.entity_id=i.id
   and original.event_type='incident.created' and original.origin='live'
  where i.community_id=target_community and i.id=any(selected_incidents)
    and i.state='Abierta' and i.merged_into_incident_id is null
    and i.created_at>='2026-12-08T19:27:09.000Z'::timestamptz
    and i.created_at=original.event_at
    and i.responsible_at_event_user_id is not distinct from original.owner_user_id
    and original.state='pending' and original.release_state='approved'
    and original.attempts=0 and original.provider_message_id is null
    and original.sent_at is null
    and original.event_snapshot is not null
    and i.type is not null and length(trim(i.type))>0
    and (i.observed_plate is not null or i.infraction_plate is not null)
    and i.photo_url like 'storage:%'
    and (original.type_label is distinct from i.type
      or original.event_snapshot->>'observed_plate' is distinct from i.observed_plate
      or original.event_snapshot->>'infraction_plate' is distinct from i.infraction_plate)
    and not exists(
      select 1 from public.parking_notification_dispatch corrected
      where corrected.community_id=i.community_id and corrected.entity_id=i.id
        and corrected.event_type='incident.corrected'
    )
    and not exists(
      select 1 from public.parking_notification_outbox o
      where o.community_id=i.community_id and o.entity_id=i.id
        and o.event_type='incident.created' and o.state='sent'
    );
  if eligible<>expected then
    raise exception 'Correction incidents changed or invalid: selected %, eligible %',
      expected,eligible;
  end if;
  return query
    insert into public.parking_notification_dispatch(
      community_id,event_type,entity_id,owner_user_id,event_at,type_label,
      state_label,event_snapshot,origin,release_state
    )
    select i.community_id,'incident.corrected',i.id,
      original.owner_user_id,i.created_at,i.type,'Abierta',
      jsonb_build_object(
        'observed_plate',i.observed_plate,
        'infraction_plate',i.infraction_plate,
        'description',i.description,
        'review_source','current_open_correction',
        'supersedes_dispatch_id',original.id,
        'reviewed_at',now()
      ),
      'reviewed_correction','held'
    from public.incidents i
    join public.parking_notification_dispatch original
      on original.community_id=i.community_id and original.entity_id=i.id
      and original.event_type='incident.created' and original.origin='live'
    where i.community_id=target_community and i.id=any(selected_incidents)
      and i.state='Abierta' and i.merged_into_incident_id is null
      and original.state='pending' and original.attempts=0
    on conflict(community_id,event_type,entity_id) do nothing
    returning id,entity_id;
  get diagnostics created=row_count;
  if created<>expected then
    raise exception 'Correction preparation changed concurrently: selected %, created %',
      expected,created;
  end if;
  update public.parking_notification_dispatch original
     set state='obsolete',locked_until=null,
         last_error='SUPERSEDED_BY_REVIEWED_CORRECTION'
    from public.incidents i
   where original.community_id=target_community and i.community_id=target_community
     and original.entity_id=i.id and i.id=any(selected_incidents)
     and original.origin='live' and original.event_type='incident.created'
     and original.state='pending' and original.release_state='approved'
     and original.attempts=0 and original.provider_message_id is null
     and original.sent_at is null;
  get diagnostics retired=row_count;
  if retired<>expected then
    raise exception 'Correction original dispatch changed concurrently: selected %, retired %',
      expected,retired;
  end if;
end;
$$;
revoke all on function private.parking_prepare_corrected_incidents(uuid,uuid[])
  from public,anon,authenticated;
grant execute on function private.parking_prepare_corrected_incidents(uuid,uuid[]) to service_role;
comment on function private.parking_prepare_corrected_incidents(uuid,uuid[]) is
  'Exact-ID, atomic original retirement plus HELD correction, no email; immutable opening snapshot preserved.';

-- Independent approval by exact correction dispatch IDs. No provider activity.
create or replace function private.parking_approve_corrected_incidents(
  target_community uuid,reviewed_dispatch_ids uuid[]
) returns integer language plpgsql security definer set search_path=''
as $$
declare expected integer; eligible integer; approved integer;
begin
  expected:=cardinality(reviewed_dispatch_ids);
  if expected is null or expected<1 or expected>50 or
     exists(select 1 from unnest(reviewed_dispatch_ids) u(id) where u.id is null) or
     (select count(distinct id) from unnest(reviewed_dispatch_ids) u(id))<>expected
    then raise exception 'Correction dispatch UUID allowlist invalid';
  end if;
  select count(*) into eligible
  from public.parking_notification_dispatch d
  join public.incidents i on i.community_id=d.community_id and i.id=d.entity_id
  join public.parking_notification_dispatch original
    on original.id=(d.event_snapshot->>'supersedes_dispatch_id')::uuid
   and original.community_id=d.community_id and original.entity_id=d.entity_id
   and original.event_type='incident.created' and original.origin='live'
  where d.community_id=target_community and d.id=any(reviewed_dispatch_ids)
    and d.origin='reviewed_correction' and d.event_type='incident.corrected'
    and d.release_state='held' and d.state='pending' and d.attempts=0
    and d.event_snapshot->>'review_source'='current_open_correction'
    and i.state='Abierta' and i.merged_into_incident_id is null
    and d.event_at=i.created_at and original.event_at=i.created_at
    and i.created_at>='2026-12-08T19:27:09.000Z'::timestamptz
    and d.type_label is not distinct from i.type
    and d.owner_user_id is not distinct from i.responsible_at_event_user_id
    and original.owner_user_id is not distinct from d.owner_user_id
    and d.event_snapshot->>'observed_plate' is not distinct from i.observed_plate
    and d.event_snapshot->>'infraction_plate' is not distinct from i.infraction_plate
    and (original.type_label is distinct from i.type
      or original.event_snapshot->>'observed_plate' is distinct from i.observed_plate
      or original.event_snapshot->>'infraction_plate' is distinct from i.infraction_plate)
    and original.state='obsolete'
    and original.last_error='SUPERSEDED_BY_REVIEWED_CORRECTION'
    and original.sent_at is null and original.provider_message_id is null
    and i.photo_url like 'storage:%'
    and not exists(
      select 1 from public.parking_notification_outbox o
      where o.community_id=d.community_id and o.entity_id=d.entity_id
        and o.event_type='incident.created' and o.state='sent'
    );
  if eligible<>expected then
    raise exception 'Correction dispatches changed or invalid: selected %, eligible %',
      expected,eligible;
  end if;
  update public.parking_notification_dispatch d
     set release_state='approved'
   where d.community_id=target_community and d.id=any(reviewed_dispatch_ids)
     and d.origin='reviewed_correction' and d.event_type='incident.corrected'
     and d.release_state='held' and d.state='pending' and d.attempts=0;
  get diagnostics approved=row_count;
  if approved<>expected then
    raise exception 'Correction approval changed concurrently: selected %, approved %',
      expected,approved;
  end if;
  return approved;
end;
$$;
revoke all on function private.parking_approve_corrected_incidents(uuid,uuid[])
  from public,anon,authenticated;
grant execute on function private.parking_approve_corrected_incidents(uuid,uuid[]) to service_role;
comment on function private.parking_approve_corrected_incidents(uuid,uuid[]) is
  'Exact-ID approval of held correction; sending still requires dedicated origin, allowlist and global gates.';
