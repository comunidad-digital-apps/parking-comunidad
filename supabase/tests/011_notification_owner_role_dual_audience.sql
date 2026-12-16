-- Isolated pgTAP verification of OWNER role filtering and ADMIN priority.
-- Never run this test in the shared PRE/PRO Supabase database.
begin;
select plan(13);

insert into auth.users (
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('81000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','dual-admin@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('81000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','admin-only@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('81000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','control-no-owner@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('81000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','owner-only@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('81000000-0000-4000-8000-000000000005','00000000-0000-0000-0000-000000000000','authenticated','authenticated','foreign-owner@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');

insert into public.communities(id,slug,name) values
 ('82000000-0000-4000-8000-000000000001','recipient-roles-a','Recipient Roles A'),
 ('82000000-0000-4000-8000-000000000002','recipient-roles-b','Recipient Roles B');

insert into public.community_members(community_id,user_id,roles,state) values
 ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000001',array['ADMIN','PROPIETARIO'],'Activo'),
 ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000002',array['ADMIN'],'Activo'),
 ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003',array['CONTROL'],'Activo'),
 ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000004',array['PROPIETARIO'],'Activo'),
 ('82000000-0000-4000-8000-000000000002','81000000-0000-4000-8000-000000000005',array['PROPIETARIO'],'Activo');

insert into public.dwellings(id,community_id,display_name,responsible_user_id) values
 ('83000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','Dual','81000000-0000-4000-8000-000000000001'),
 ('83000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000001','Revoked','81000000-0000-4000-8000-000000000003'),
 ('83000000-0000-4000-8000-000000000003','82000000-0000-4000-8000-000000000001','Owner only','81000000-0000-4000-8000-000000000004');

insert into public.incidents(id,community_id,dwelling_id,type,description) values
 ('84000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000001','Otro','Dual role'),
 ('84000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000002','Otro','Control no owner'),
 ('84000000-0000-4000-8000-000000000003','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000003','Otro','Owner only');

-- Grouped dispatcher preserves owner identity, not per-recipient legacy fanout.
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='84000000-0000-4000-8000-000000000001' and event_type='incident.created'),1,'dual-role incident created once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='84000000-0000-4000-8000-000000000001' and event_type='incident.created'),'81000000-0000-4000-8000-000000000001'::uuid,'dual-role owner recorded once');
update public.incidents set state='Cerrada',closed_at=now(),close_action='Sin actuación' where id in ('84000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000002','84000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='84000000-0000-4000-8000-000000000001' and event_type='incident.closed'),1,'dual role closure once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='84000000-0000-4000-8000-000000000001' and event_type='incident.closed'),'81000000-0000-4000-8000-000000000001'::uuid,'dual owner frozen');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='84000000-0000-4000-8000-000000000002' and event_type='incident.closed'),'81000000-0000-4000-8000-000000000003'::uuid,'control responsible preserved, worker chooses fallback');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='84000000-0000-4000-8000-000000000003' and event_type='incident.closed'),'81000000-0000-4000-8000-000000000004'::uuid,'owner-only responsible preserved');
select is((select count(*)::int from public.community_members where community_id='82000000-0000-4000-8000-000000000001' and state='Activo' and 'ADMIN'=any(roles)),2,'two unique active admins');
insert into public.requests(id,community_id,dwelling_id,type,reason) values
 ('85000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000001','RENOVACION_QR','Dual request'),
 ('85000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000002','RENOVACION_QR','Control request');
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='85000000-0000-4000-8000-000000000001' and event_type='request.created'),1,'dual request created once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='85000000-0000-4000-8000-000000000001' and event_type='request.created'),'81000000-0000-4000-8000-000000000001'::uuid,'dual responsible frozen');
update public.requests set state='Aprobada',resolved_at=now() where id in ('85000000-0000-4000-8000-000000000001','85000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.parking_notification_dispatch where entity_id='85000000-0000-4000-8000-000000000001' and event_type='request.resolved'),1,'dual resolution once');
select is((select owner_user_id from public.parking_notification_dispatch where entity_id='85000000-0000-4000-8000-000000000002' and event_type='request.resolved'),'81000000-0000-4000-8000-000000000003'::uuid,'control responsible preserved');
select is((select count(*)::int from public.parking_notification_outbox where entity_id in ('84000000-0000-4000-8000-000000000001'::uuid,'85000000-0000-4000-8000-000000000001'::uuid)),0,'no duplicate legacy fanout');
select ok(not has_table_privilege('authenticated','public.parking_notification_dispatch','SELECT'),'browser role denied grouped queue');
select * from finish();
rollback;
