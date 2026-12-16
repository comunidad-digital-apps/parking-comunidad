-- Isolated pgtap acceptance: four notification events, recipients, privacy and deduplication.
-- Test fixtures exist only in the local database transaction; never run on shared Supabase.
begin;
select plan(18);

insert into auth.users (
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('71000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','accept-owner-a@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('71000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','accept-owner-b@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('71000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','accept-admin-1@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('71000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','accept-admin-2@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('71000000-0000-4000-8000-000000000005','00000000-0000-0000-0000-000000000000','authenticated','authenticated','accept-inactive@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('71000000-0000-4000-8000-000000000006','00000000-0000-0000-0000-000000000000','authenticated','authenticated','accept-foreign-admin@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');

insert into public.communities (id,slug,name) values
 ('72000000-0000-4000-8000-000000000001','accept-notif-a','Acceptance Notif A'),
 ('72000000-0000-4000-8000-000000000002','accept-notif-b','Acceptance Notif B');

insert into public.community_members (community_id,user_id,roles,state) values
 ('72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001',array['PROPIETARIO'],'Activo'),
 ('72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000002',array['PROPIETARIO'],'Activo'),
 ('72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000003',array['ADMIN'],'Activo'),
 ('72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000004',array['ADMIN'],'Activo'),
 ('72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000005',array['ADMIN'],'Inactivo'),
 ('72000000-0000-4000-8000-000000000002','71000000-0000-4000-8000-000000000006',array['ADMIN'],'Activo');

insert into public.dwellings(id,community_id,display_name,responsible_user_id) values
 ('73000000-0000-4000-8000-000000000001','72000000-0000-4000-8000-000000000001','Accept Dwelling','71000000-0000-4000-8000-000000000001');

insert into public.incidents(id,community_id,dwelling_id,type,description)
values ('74000000-0000-4000-8000-000000000001','72000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001','Otro','Acceptance incident');

-- Acceptance for grouped dispatch (one event row; ADMIN audience resolved by worker).
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='74000000-0000-4000-8000-000000000001' and event_type='incident.created'),1,'incident.created queued once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='74000000-0000-4000-8000-000000000001' and event_type='incident.created'),'71000000-0000-4000-8000-000000000001'::uuid,'created stores original owner');
select is((select count(*)::int from public.parking_notification_outbox where entity_id='74000000-0000-4000-8000-000000000001'),0,'no legacy incident fanout');
select is((select count(*)::int from public.community_members where community_id='72000000-0000-4000-8000-000000000001' and state='Activo' and 'ADMIN'=any(roles)),2,'two active admins available for grouped delivery');
select is((select count(*)::int from public.community_members where community_id='72000000-0000-4000-8000-000000000002' and state='Activo' and 'ADMIN'=any(roles)),1,'foreign admin remains isolated');
update public.dwellings set responsible_user_id='71000000-0000-4000-8000-000000000002' where id='73000000-0000-4000-8000-000000000001';
update public.incidents set state='Cerrada',closed_at=now(),close_action='Sin actuación' where id='74000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='74000000-0000-4000-8000-000000000001' and event_type='incident.closed'),1,'incident.closed queued once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='74000000-0000-4000-8000-000000000001' and event_type='incident.closed'),'71000000-0000-4000-8000-000000000001'::uuid,'closure retains original owner');
select ok((select not public from storage.buckets where id='parking-private-reports'),'attachment bucket private');
update public.incidents set description='Updated after closure' where id='74000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='74000000-0000-4000-8000-000000000001' and event_type='incident.closed'),1,'no duplicate closure');
insert into public.requests(id,community_id,dwelling_id,type,reason) values ('75000000-0000-4000-8000-000000000001','72000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001','RENOVACION_QR','Acceptance request');
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='75000000-0000-4000-8000-000000000001' and event_type='request.created'),1,'request.created queued once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='75000000-0000-4000-8000-000000000001' and event_type='request.created'),'71000000-0000-4000-8000-000000000002'::uuid,'request owner frozen');
update public.dwellings set responsible_user_id='71000000-0000-4000-8000-000000000001' where id='73000000-0000-4000-8000-000000000001';
update public.requests set state='Aprobada',resolved_at=now() where id='75000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='75000000-0000-4000-8000-000000000001' and event_type='request.resolved'),1,'request.resolved queued once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='75000000-0000-4000-8000-000000000001' and event_type='request.resolved'),'71000000-0000-4000-8000-000000000002'::uuid,'resolution keeps original request owner');
update public.requests set reason='Later adjustment' where id='75000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='75000000-0000-4000-8000-000000000001' and event_type='request.resolved'),1,'no duplicate resolution');
select is((select count(*)::int from public.parking_notification_outbox where entity_id in ('74000000-0000-4000-8000-000000000001'::uuid,'75000000-0000-4000-8000-000000000001'::uuid)),0,'legacy outbox remains unchanged');
select ok(not has_table_privilege('authenticated','public.parking_notification_dispatch','SELECT'),'grouped queue private');
select ok(not has_table_privilege('anon','public.parking_notification_dispatch','SELECT'),'grouped queue anonymous denied');
select is((select count(*)::int from public.parking_notification_dispatch where entity_id in ('74000000-0000-4000-8000-000000000001'::uuid,'75000000-0000-4000-8000-000000000001'::uuid) and (sent_at is not null or attempts<>0)),0,'no mail sent');
select * from finish();
rollback;
