-- pgTAP isolated test: NEVER run against the shared PRE/PRO database.
begin;
select plan(16);

insert into public.communities(id,slug,name)
values ('ab100000-0000-4000-8000-000000000001',
  'reviewed-open-test-community','Reviewed open offline test');

-- Historical case is still OPEN, but was intentionally not put on the old queue.
insert into public.incidents(
  id,community_id,type,description,observed_plate,photo_url,state,created_at
) values (
  'ab200000-0000-4000-8000-000000000001',
  'ab100000-0000-4000-8000-000000000001',
  'QR no presentado','Synthetic historic case','TEST100',
  'storage:ab100000-0000-4000-8000-000000000001/pending/synthetic.jpg',
  'Abierta','2026-12-01T09:00:00Z'
);

select is((select count(*)::int from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000001'),0,
  'historical open incident not queued by trigger');
select is((select count(*)::int from private.parking_prepare_reviewed_open(
  'ab100000-0000-4000-8000-000000000001',
  array['ab200000-0000-4000-8000-000000000001'::uuid])),1,
  'manually selected one current-open incident only');
select is((select origin from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000001'),
  'reviewed_open','distinct historical origin');
select is((select release_state from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000001'),
  'held','the prepared message is HELD');
select is((select event_snapshot->>'review_source'
  from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000001'),
  'current_open_reconciliation','current-state source is not an immutable event');
select is((select count(*)::int from public.parking_notification_dispatch d
  join public.incidents i on i.id=d.entity_id and i.community_id=d.community_id
  where d.entity_id='ab200000-0000-4000-8000-000000000001'
    and d.event_at=i.created_at),1,'original case registration date preserved');
select throws_ok($$select * from private.parking_prepare_reviewed_open(
  'ab100000-0000-4000-8000-000000000001',
  array['ab200000-0000-4000-8000-000000000001'::uuid])$$,
  'Reviewed open incidents changed or invalid: selected 1, eligible 0',
  'preparation cannot duplicate same incident');
select is(private.parking_approve_reviewed_open(
  'ab100000-0000-4000-8000-000000000001',
  array[(select id from public.parking_notification_dispatch
    where entity_id='ab200000-0000-4000-8000-000000000001')]),1,
  'approval requires exact dispatched ID');
select is((select release_state from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000001'),
  'approved','approved record still not sent');
select is((select count(*)::int from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000001' and
    (state='sent' or provider_message_id is not null)),0,
  'SQL prepare/approve never sends to provider');
select ok(not has_function_privilege('authenticated',
  'private.parking_approve_reviewed_open(uuid,uuid[])','EXECUTE'),
  'authenticated browser cannot approve reviewed-open');

-- Separate Dec 7-8 held approval by explicit dispatch IDs (never by total count).
insert into public.incidents(
  id,community_id,type,description,observed_plate,photo_url,state,created_at
) values (
  'ab200000-0000-4000-8000-000000000002',
  'ab100000-0000-4000-8000-000000000001',
  'QR no presentado','Synthetic Dec 7 recovery','TEST200',
  'storage:ab100000-0000-4000-8000-000000000001/pending/recovery.jpg',
  'Abierta','2026-12-07T10:00:00Z'
);
select is(private.parking_prepare_recovery(
  'ab100000-0000-4000-8000-000000000001'),1,
  'legacy Dec7 recovery preparation requires separate manual action');
select is((select release_state from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000002'),
  'held','original Dec7 recovery stays held');
select is(private.parking_approve_recovery_ids(
  'ab100000-0000-4000-8000-000000000001',
  array[(select id from public.parking_notification_dispatch
    where entity_id='ab200000-0000-4000-8000-000000000002')]),1,
  'only exact recovery dispatch ID is approved');
select is((select release_state from public.parking_notification_dispatch
  where entity_id='ab200000-0000-4000-8000-000000000002'),
  'approved','selected recovery approval still does not send');
select ok(not has_function_privilege('authenticated',
  'private.parking_approve_recovery_ids(uuid,uuid[])','EXECUTE'),
  'authenticated browser cannot approve recovery');

select * from finish();
rollback;
