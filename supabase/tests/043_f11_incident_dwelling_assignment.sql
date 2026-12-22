begin;
select plan(32);

insert into auth.users (
 id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
 raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
 confirmation_token,email_change,email_change_token_new,recovery_token
) values (
 'f1100000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f11-root@example.invalid','',now(),
 '{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');
insert into auth.users (
 id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
 raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
 confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('f1100000-0000-4000-8000-000000000008','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f11-admin@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
 ('f1100000-0000-4000-8000-000000000009','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f11-control@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
 ('f1100000-0000-4000-8000-000000000010','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f11-owner@example.invalid','',now(),'{}','{}',now(),now(),'','','','');
insert into public.communities(id,slug,name) values
 ('f1100000-0000-4000-8000-000000000002','f11-test','F11 Test'),
 ('f1100000-0000-4000-8000-000000000003','f11-other','F11 Other');
insert into public.community_members(community_id,user_id,roles,state) values
 ('f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000008',array['ADMIN'],'Activo'),
 ('f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000009',array['CONTROL'],'Activo'),
 ('f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000010',array['PROPIETARIO'],'Activo');
select set_config('request.jwt.claim.role','service_role',true);
select set_config('request.jwt.claims','{"role":"service_role"}',true);
update public.profiles set is_root=true,state='Activo'
 where user_id='f1100000-0000-4000-8000-000000000001';
select set_config('request.jwt.claim.role','',true);
select set_config('request.jwt.claims','{}',true);
insert into public.dwellings(id,community_id,display_name,responsible_user_id) values
 ('f1100000-0000-4000-8000-000000000004','f1100000-0000-4000-8000-000000000002','1A','f1100000-0000-4000-8000-000000000010'),
 ('f1100000-0000-4000-8000-000000000005','f1100000-0000-4000-8000-000000000003','2A',null);
insert into public.incidents(id,community_id,type,observed_plate,infraction_plate) values
 ('f1100000-0000-4000-8000-000000000006','f1100000-0000-4000-8000-000000000002','Matrícula no registrada','F110AAA','F110AAA'),
 ('f1100000-0000-4000-8000-000000000007','f1100000-0000-4000-8000-000000000002','Acceso no autorizado','F110BBB','F110BBB'),
 ('f1100000-0000-4000-8000-000000000011','f1100000-0000-4000-8000-000000000002','Matrícula no registrada','F110CCC','F110CCC'),
 ('f1100000-0000-4000-8000-000000000012','f1100000-0000-4000-8000-000000000002','Matrícula no registrada','F110DDD','F110DDD');
insert into public.incidents(id,community_id,type,observed_plate,infraction_plate,state,closed_at,close_action) values
 ('f1100000-0000-4000-8000-000000000013','f1100000-0000-4000-8000-000000000002','Otro','F110EEE','F110EEE','Cerrada',now(),'Sin actuación');
update public.incidents set merged_into_incident_id='f1100000-0000-4000-8000-000000000006'
 where id='f1100000-0000-4000-8000-000000000011';

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f1100000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select ok((public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000012',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')->>'applied')::boolean,'ROOT allowed');
select set_config('request.jwt.claims',
 '{"sub":"f1100000-0000-4000-8000-000000000010","role":"authenticated","iat":2000000000}',true);
select throws_ok($$select public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000006',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')$$,
 'ADMIN or ROOT required','PROPIETARIO denied');
select set_config('request.jwt.claims',
 '{"sub":"f1100000-0000-4000-8000-000000000009","role":"authenticated","iat":2000000000}',true);
select throws_ok($$select public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000006',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')$$,
 'ADMIN or ROOT required','CONTROL denied');
select set_config('request.jwt.claims',
 '{"sub":"f1100000-0000-4000-8000-000000000008","role":"authenticated","iat":2000000000}',true);
select has_function('public','parking_assign_unregistered_incident_dwelling',
 array['uuid','uuid','uuid','text'],'F11 RPC exists');
select throws_ok($$select public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000006',
 'f1100000-0000-4000-8000-000000000005','Motivo válido')$$,
 'Vivienda no encontrada en la comunidad.','cross-community dwelling rejected');
select ok((public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000007',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')->>'applied')::boolean,
 'ADMIN may assign an unassigned Acceso no autorizado incident');
select is((select dwelling_id from public.incidents where id='f1100000-0000-4000-8000-000000000007'),
 'f1100000-0000-4000-8000-000000000004'::uuid,'other incident type assigned');
select ok((public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000013',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')->>'applied')::boolean,
 'ADMIN may attribute a closed incident of another type');
select is((select state from public.incidents where id='f1100000-0000-4000-8000-000000000013'),
 'Cerrada'::text,'historical incident retains closed state');
select is((select compliance_deduction from public.incidents where id='f1100000-0000-4000-8000-000000000013'),
 0::smallint,'closed incident retains frozen compliance deduction');
select throws_ok($$select public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000011',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')$$,
 'Solo se puede asignar una incidencia sin vivienda que no esté absorbida.','absorbed incident rejected');
select ok((public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000006',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')->>'applied')::boolean,
 'ADMIN non-root allowed');
select is((select dwelling_id from public.incidents where id='f1100000-0000-4000-8000-000000000006'),
 'f1100000-0000-4000-8000-000000000004'::uuid,'dwelling assigned');
select ok((select dwelling_attributed_manually from public.incidents
 where id='f1100000-0000-4000-8000-000000000006'),
 'manual attribution is marked');
select is((select vehicle_id from public.incidents where id='f1100000-0000-4000-8000-000000000006'),
 null::uuid,'vehicle link remains unchanged');
select is((select count(*) from public.vehicles where community_id='f1100000-0000-4000-8000-000000000002'),
 0::bigint,'no vehicle created');
select is((select total_incidents from public.parking_incident_dwelling_stats
 where community_id='f1100000-0000-4000-8000-000000000002'
 and dwelling_id='f1100000-0000-4000-8000-000000000004'),
 4::bigint,'each assigned incident counted once for dwelling');
select is((select responsible_at_event_user_id from public.incidents where id='f1100000-0000-4000-8000-000000000006'),
 null::uuid,'historical responsibility remains unknown');
select is((select count(*) from public.audit_log where entity_id='f1100000-0000-4000-8000-000000000006' and action='INCIDENT_DWELLING_ASSIGNMENT'),
 1::bigint,'assignment audited once');
select throws_ok($$select public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002','f1100000-0000-4000-8000-000000000006',
 'f1100000-0000-4000-8000-000000000004','Motivo válido')$$,
 'Solo se puede asignar una incidencia sin vivienda que no esté absorbida.','second assignment rejected');

-- F11.3: one *additional* grouped notification when a dwelling is assigned.
-- None of these rows are sent by the SQL trigger.
select is((select count(*)::int from public.parking_notification_dispatch d
 where d.community_id='f1100000-0000-4000-8000-000000000002'
 and d.event_type='incident.dwelling_assigned'
 and d.entity_id in (
  'f1100000-0000-4000-8000-000000000006',
  'f1100000-0000-4000-8000-000000000007',
  'f1100000-0000-4000-8000-000000000012',
  'f1100000-0000-4000-8000-000000000013'
 )),4,'one F11.3 dispatch per manual attribution, open or closed');
select is((select owner_user_id from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000013'),
 'f1100000-0000-4000-8000-000000000010'::uuid,
 'closed incident new notice targets current associated owner');
select is((select release_state from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000006'),
 'approved','active owner notice approved for separately gated Edge worker');
select is((select state from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000006'),
 'pending','new notice remains unsent until Edge release');
select is((select event_snapshot->>'dwelling_id' from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000006'),
 'f1100000-0000-4000-8000-000000000004',
 'new event freezes assigned dwelling independently of historic owner');
select is((select (event_snapshot->>'original_created_at')::timestamptz from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000006'),
 (select created_at from public.incidents where id='f1100000-0000-4000-8000-000000000006'),
 'original incident timestamp is frozen for the reused creation template');
select is((select event_snapshot->>'dwelling_label' from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000006'),
 '1A','assigned dwelling is frozen for email, not retroactively added to creation');
select is((select event_snapshot->>'historical_owner_unchanged' from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000006'),
 'true','new recipient does not redefine historical event owner');
select is((select count(*)::int from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000006'),1,
 'second assignment refusal never duplicates notification');


-- No identified active owner: record assignment, but hold the new notice.
-- In particular, never send an ownerless F11.3 email only to ADMIN.
insert into public.dwellings(id,community_id,display_name,responsible_user_id)
values('f1100000-0000-4000-8000-000000000015',
 'f1100000-0000-4000-8000-000000000002','1B',null);
insert into public.incidents(id,community_id,type,observed_plate,infraction_plate)
values('f1100000-0000-4000-8000-000000000014',
 'f1100000-0000-4000-8000-000000000002',
 'Matrícula no registrada','F110FNN','F110FNN');
select ok((public.parking_assign_unregistered_incident_dwelling(
 'f1100000-0000-4000-8000-000000000002',
 'f1100000-0000-4000-8000-000000000014',
 'f1100000-0000-4000-8000-000000000015',
 'Atribución sin propietario identificado')->>'applied')::boolean,
 'assignment still succeeds when dwelling has no owner');
select is((select owner_user_id from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000014'),
 null::uuid,'ownerless attribution does not invent a recipient');
select is((select release_state from public.parking_notification_dispatch
 where event_type='incident.dwelling_assigned'
 and entity_id='f1100000-0000-4000-8000-000000000014'),
 'held','ownerless attribution stays held, not admin-only emailed');

select * from finish();
rollback;
