-- Grouped operational integration pgTAP; isolated local database only.
begin;
select plan(21);
insert into auth.users (
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('91000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','group-owner-a@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('91000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','group-owner-b@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('91000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','group-admin-a@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('91000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','group-admin-b@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('91000000-0000-4000-8000-000000000005','00000000-0000-0000-0000-000000000000','authenticated','authenticated','group-admin-c@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');
insert into public.communities(id,slug,name) values
 ('92000000-0000-4000-8000-000000000001','grouped-events-test','Grouped Events Test');
insert into public.community_members(community_id,user_id,roles,state) values
 ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000001',array['PROPIETARIO'],'Activo'),
 ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000002',array['PROPIETARIO'],'Activo'),
 ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000003',array['ADMIN'],'Activo'),
 ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000004',array['ADMIN'],'Activo'),
 ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000005',array['ADMIN'],'Activo');
insert into public.dwellings(id,community_id,display_name,responsible_user_id) values
 ('93000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001',
  'Grouped dwelling','91000000-0000-4000-8000-000000000001');

-- New incident: one dispatch independent of audience size.
insert into public.incidents(id,community_id,dwelling_id,type,description,created_at)
values ('94000000-0000-4000-8000-000000000001',
 '92000000-0000-4000-8000-000000000001',
 '93000000-0000-4000-8000-000000000001','QR no presentado',
 'Snapshot at creation','2026-12-08T20:01:00Z');
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000001'
   and event_type='incident.created'),1,'one grouped incident.created');
select is((select owner_user_id from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000001'
   and event_type='incident.created'),
 '91000000-0000-4000-8000-000000000001'::uuid,'owner snapshot original');
select is((select event_snapshot->>'description' from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000001'
   and event_type='incident.created'),'Snapshot at creation','immutable opening description');
update public.dwellings set responsible_user_id='91000000-0000-4000-8000-000000000002'
 where id='93000000-0000-4000-8000-000000000001';
update public.incidents set state='Cerrada',closed_at='2026-12-08T20:03:00Z',
 close_action='Aviso',description='Changed after creation'
 where id='94000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000001'
   and event_type='incident.closed'),1,'one grouped incident.closed');
select is((select owner_user_id from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000001'
   and event_type='incident.closed'),
 '91000000-0000-4000-8000-000000000001'::uuid,
 'closed notice preserves historically responsible owner');
select is((select event_snapshot->>'description' from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000001'
   and event_type='incident.created'),'Snapshot at creation','frozen opening PDF snapshot');

insert into public.requests(id,community_id,dwelling_id,type,reason,created_at)
values ('95000000-0000-4000-8000-000000000001',
 '92000000-0000-4000-8000-000000000001',
 '93000000-0000-4000-8000-000000000001','RENOVACION_QR',
 'Test request','2026-12-08T20:05:00Z');
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='95000000-0000-4000-8000-000000000001'
   and event_type='request.created'),1,'one grouped request.created');
select is((select owner_user_id from public.parking_notification_dispatch
 where entity_id='95000000-0000-4000-8000-000000000001'
   and event_type='request.created'),
 '91000000-0000-4000-8000-000000000002'::uuid,
 'request owner snapshotted at creation');
update public.requests set state='Aprobada',resolved_at='2026-12-08T20:06:00Z'
 where id='95000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='95000000-0000-4000-8000-000000000001'
   and event_type='request.resolved'),1,'one grouped request.resolved');

insert into public.parking_weekly_reports(id,community_id,period_start,period_end,
 generated_at,state)
values ('96000000-0000-4000-8000-000000000001',
 '92000000-0000-4000-8000-000000000001',
 '2026-12-07','2026-12-14','2026-12-08T20:08:00Z','preparing');
update public.parking_weekly_reports set state='ready',attachment_path=
 '92000000-0000-4000-8000-000000000001/2026-12-07/Informe_Incidencias_2026-12-07.xlsx'
 where id='96000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='96000000-0000-4000-8000-000000000001'
   and event_type='weekly.report'),1,'weekly report is one grouped delivery');
update public.parking_weekly_reports set state='ready'
 where id='96000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='96000000-0000-4000-8000-000000000001'
   and event_type='weekly.report'),1,'weekly duplicate rejected');

-- Historical insert never auto-queues. Manual preparation is held and idempotent.
insert into public.incidents(id,community_id,dwelling_id,type,description,created_at)
values ('94000000-0000-4000-8000-000000000002',
 '92000000-0000-4000-8000-000000000001',
 '93000000-0000-4000-8000-000000000001','Otro','Historic recovery',
 '2026-12-07T10:00:00Z');
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000002'),0,
 'historical case is not auto-queued');
select is((select count(*)::int from private.parking_recovery_candidates(
 '92000000-0000-4000-8000-000000000001')),1,'recovery bounds exact');
select is(private.parking_prepare_recovery('92000000-0000-4000-8000-000000000001'),1,
 'manual prepare adds one held entry');
select is((select release_state from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000002'
   and origin='recovery'),'held','recovery remains held until approval');
select is(private.parking_prepare_recovery('92000000-0000-4000-8000-000000000001'),0,
 'manual preparation idempotent');
select is(private.parking_approve_recovery(
 '92000000-0000-4000-8000-000000000001',1),1,
 'exact manual approval can only release reviewed count');
select is((select release_state from public.parking_notification_dispatch
 where entity_id='94000000-0000-4000-8000-000000000002'
   and origin='recovery'),'approved','approved status recorded');

select ok(not has_table_privilege('authenticated',
 'public.parking_notification_dispatch','SELECT'),'private grouped queue');
select ok(not has_function_privilege('authenticated',
 'private.parking_approve_recovery(uuid,integer)','EXECUTE'),'browser user cannot approve');
select is((select count(*)::int from public.parking_notification_dispatch
 where state='sent' or sent_at is not null),0,'never actually sends in pgTAP');
select * from finish();
rollback;
