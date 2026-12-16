-- Offline pgTAP only. Do not execute against shared PRE/PRO.
begin;
select plan(16);
insert into public.communities(id,slug,name)
values ('ab300000-0000-4000-8000-000000000001',
  'reviewed-correction-test-community','Corrections offline');
insert into public.incidents(
  id,community_id,type,description,observed_plate,infraction_plate,
  photo_url,state,created_at
) values
 ('ab400000-0000-4000-8000-000000000001',
  'ab300000-0000-4000-8000-000000000001',
  'Matrícula no registrada','Original plate mistaken','NH269WD','NH269WD',
  'storage:ab300000-0000-4000-8000-000000000001/pending/photo-a.jpg',
  'Abierta','2026-12-09T19:14:05Z'),
 ('ab400000-0000-4000-8000-000000000002',
  'ab300000-0000-4000-8000-000000000001',
  'QR no presentado','Original type mistaken','9153LZW','9153LZW',
  'storage:ab300000-0000-4000-8000-000000000001/pending/photo-b.jpg',
  'Abierta','2026-12-11T00:32:49Z');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and event_type='incident.created'),2,'two original live openings exist');
update public.incidents set observed_plate='HM269WD',infraction_plate='HM269WD'
  where id='ab400000-0000-4000-8000-000000000001';
update public.incidents set type='Estacionamiento o ubicación indebida'
  where id='ab400000-0000-4000-8000-000000000002';
select is((select count(*)::int from private.parking_prepare_corrected_incidents(
 'ab300000-0000-4000-8000-000000000001',
 array['ab400000-0000-4000-8000-000000000001'::uuid,
       'ab400000-0000-4000-8000-000000000002'::uuid])),2,
 'exact two corrected cases prepared without sending');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and event_type='incident.created' and state='obsolete'
    and last_error='SUPERSEDED_BY_REVIEWED_CORRECTION'),2,
 'original opening envelopes retired');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and event_type='incident.created'
    and (event_snapshot->>'observed_plate'='NH269WD' or type_label='QR no presentado')),2,
 'old snapshots preserve historical mistaken values');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and event_type='incident.corrected' and origin='reviewed_correction'
    and release_state='held' and state='pending'),2,
 'new correction envelopes are held by default');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and event_type='incident.corrected'
    and event_snapshot->>'review_source'='current_open_correction'),2,
 'corrected snapshot explicitly labels current review');
select is((select count(*)::int from public.parking_notification_dispatch d
  join public.parking_notification_dispatch original
    on original.id=(d.event_snapshot->>'supersedes_dispatch_id')::uuid
  where d.community_id='ab300000-0000-4000-8000-000000000001'
    and d.event_type='incident.corrected' and original.event_type='incident.created'
    and original.entity_id=d.entity_id),2,
 'original provenance remains addressable by exact dispatch ID');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and (state='sent' or provider_message_id is not null or sent_at is not null)),0,
 'preparing corrections never sends');
select throws_ok($$ select * from private.parking_prepare_corrected_incidents(
 'ab300000-0000-4000-8000-000000000001',
 array['ab400000-0000-4000-8000-000000000001'::uuid,
       'ab400000-0000-4000-8000-000000000002'::uuid]) $$,
 'Correction incidents changed or invalid: selected 2, eligible 0',
 'already prepared cases cannot be duplicated');
update public.incidents set type='QR no presentado'
 where id='ab400000-0000-4000-8000-000000000002';
select throws_ok($$ select private.parking_approve_corrected_incidents(
 'ab300000-0000-4000-8000-000000000001',
 array(select id from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
  and event_type='incident.corrected')) $$,
 'Correction dispatches changed or invalid: selected 2, eligible 1',
 'editing the live incident again invalidates correction approval');
update public.incidents set type='Estacionamiento o ubicación indebida'
 where id='ab400000-0000-4000-8000-000000000002';
select is(private.parking_approve_corrected_incidents(
 'ab300000-0000-4000-8000-000000000001',
 array(select id from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
  and event_type='incident.corrected')),2,
 'approval accepts only explicit corrected dispatch IDs');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and event_type='incident.corrected' and release_state='approved'
    and state='pending'),2,
 'approved correction remains pending and does not send');
select is((select count(*)::int from public.parking_notification_dispatch
  where community_id='ab300000-0000-4000-8000-000000000001'
    and (state='sent' or provider_message_id is not null)),0,
 'SQL correction lane never sends any email');
select ok(not has_function_privilege('authenticated',
  'private.parking_prepare_corrected_incidents(uuid,uuid[])','EXECUTE'),
 'browser cannot prepare corrections');
select ok(not has_function_privilege('authenticated',
  'private.parking_approve_corrected_incidents(uuid,uuid[])','EXECUTE'),
 'browser cannot approve corrections');
select is((select count(*)::int from pg_constraint
 where conrelid='public.parking_notification_dispatch'::regclass
   and conname='parking_dispatch_correction_guard'),1,
 'correction origin constraint installed');
select * from finish();
rollback;
