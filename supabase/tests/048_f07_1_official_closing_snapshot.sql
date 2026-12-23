-- F07.1/DOC-01 SQL-only official snapshot test. No PDF bytes, emails or remote changes.
begin;
select plan(14);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,email_change,email_change_token_new,recovery_token) values
('f0720000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f072-control@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
('f0720000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f072-owner@example.invalid','',now(),'{}','{}',now(),now(),'','','','');
insert into public.communities(id,slug,name) values
('f0720000-0000-4000-8000-000000000003','f072-document','F07.1 document test');
insert into public.community_members(community_id,user_id,roles,state) values
('f0720000-0000-4000-8000-000000000003','f0720000-0000-4000-8000-000000000001',array['CONTROL'],'Activo'),
('f0720000-0000-4000-8000-000000000003','f0720000-0000-4000-8000-000000000002',array['PROPIETARIO'],'Activo');
insert into public.dwellings(id,community_id,display_name,responsible_user_id) values
('f0720000-0000-4000-8000-000000000004','f0720000-0000-4000-8000-000000000003','F072-A',
'f0720000-0000-4000-8000-000000000002');
insert into public.vehicles(id,community_id,dwelling_id,habitual_plate,type,state,slot,qr_token,qr_state) values
('f0720000-0000-4000-8000-000000000005','f0720000-0000-4000-8000-000000000003',
'f0720000-0000-4000-8000-000000000004','F072QR','Particular','Activo',1,'f072-qr-token','Activo');

-- Simulate genuinely earlier creation while preserving the 20-minute official
-- opening cutover window. This modification exists ONLY in the rollback test.
update private.parking_official_document_cutover
 set enabled_since=now()-interval '2 minutes' where singleton=true;
insert into public.incidents(id,community_id,dwelling_id,vehicle_id,type,observed_plate,infraction_plate,description,photo_url,occurred_at,created_at) values
('f0720000-0000-4000-8000-000000000006','f0720000-0000-4000-8000-000000000003',
'f0720000-0000-4000-8000-000000000004','f0720000-0000-4000-8000-000000000005',
'QR no disponible','F072QR','F072QR','QR evidence',
'storage:f0720000-0000-4000-8000-000000000003/pending/f072-qr.jpg', now()-interval '1 minute', now()-interval '1 minute'),
('f0720000-0000-4000-8000-000000000007','f0720000-0000-4000-8000-000000000003',
'f0720000-0000-4000-8000-000000000004',null,
'Matrícula no registrada','F072OWN','F072OWN','Owner evidence',
'storage:f0720000-0000-4000-8000-000000000003/pending/f072-owner.jpg', now()-interval '1 minute', now()-interval '1 minute');

-- The actual file_objects INSERT trigger seals opening; hashes are synthetic.
insert into public.file_objects(community_id,incident_id,bucket_id,object_path,sha256,metadata) values
('f0720000-0000-4000-8000-000000000003','f0720000-0000-4000-8000-000000000006',
'parking-private','f0720000-0000-4000-8000-000000000003/pending/f072-qr.jpg',
repeat('a',64),'{"expected_count":1}'::jsonb),
('f0720000-0000-4000-8000-000000000003','f0720000-0000-4000-8000-000000000007',
'parking-private','f0720000-0000-4000-8000-000000000003/pending/f072-owner.jpg',
repeat('b',64),'{"expected_count":1}'::jsonb);

select is((select d.event_snapshot->'official_document'->>'schema' from public.parking_notification_dispatch d
 where d.entity_id='f0720000-0000-4000-8000-000000000006' and d.event_type='incident.created'),
 'parking-official-document-v1','QR opening officially sealed');
select is((select d.event_snapshot->'official_document'->>'schema' from public.parking_notification_dispatch d
 where d.entity_id='f0720000-0000-4000-8000-000000000007' and d.event_type='incident.created'),
 'parking-official-document-v1','OWNER opening officially sealed');
select is((select d.event_snapshot->'official_document'->'case'->'Fotos'->0->>'sha256'
 from public.parking_notification_dispatch d where d.entity_id='f0720000-0000-4000-8000-000000000006'
 and d.event_type='incident.created'),repeat('a',64),'QR opening contains SHA manifest');

insert into public.community_settings(community_id,key,value) values
('f0720000-0000-4000-8000-000000000003','IncidenciaAutoRegularizacionQRActiva','"true"'::jsonb),
('f0720000-0000-4000-8000-000000000003','IncidenciaAutoRegularizacionVehiculoActiva','"true"'::jsonb),
('f0720000-0000-4000-8000-000000000003','IncidenciaPlazoPropuestaDias','7'::jsonb);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"f0720000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select lives_ok($$select public.resolve_parking_control('QR','f072-qr-token')$$,'CONTROL real QR scan');
reset role;

select is((select state from public.incidents where id='f0720000-0000-4000-8000-000000000006'),
 'Cerrada','QR automatic close');
select is((select d.event_snapshot->'official_document'->>'event_type'
 from public.parking_notification_dispatch d where d.entity_id='f0720000-0000-4000-8000-000000000006'
 and d.event_type='incident.closed'),'incident.closed','QR official closing snapshot');
select is((select d.event_snapshot->'official_document'->'case'->>'AccionCierre'
 from public.parking_notification_dispatch d where d.entity_id='f0720000-0000-4000-8000-000000000006'
 and d.event_type='incident.closed'),'Regularización','QR official close action');
select is((select d.event_snapshot->'official_document'->'case'->'Fotos'->0->>'sha256'
 from public.parking_notification_dispatch d where d.entity_id='f0720000-0000-4000-8000-000000000006'
 and d.event_type='incident.closed'),repeat('a',64),'QR closure reuses opening SHA');

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"f0720000-0000-4000-8000-000000000002","role":"authenticated","iat":2000000000}',true);
select lives_ok($$select public.save_parking_vehicle(
 '{"ID_Vivienda":"f0720000-0000-4000-8000-000000000004","MatriculaHabitual":"F072OWN","Tipo":"Moto"}'::jsonb)$$,
 'OWNER creates active vehicle');
reset role;
select is((select state from public.incidents where id='f0720000-0000-4000-8000-000000000007'),
 'Cerrada','OWNER automatic close');
select is((select d.event_snapshot->'official_document'->>'event_type'
 from public.parking_notification_dispatch d where d.entity_id='f0720000-0000-4000-8000-000000000007'
 and d.event_type='incident.closed'),'incident.closed','OWNER official closing snapshot');
select is((select d.event_snapshot->'official_document'->'case'->>'AccionCierre'
 from public.parking_notification_dispatch d where d.entity_id='f0720000-0000-4000-8000-000000000007'
 and d.event_type='incident.closed'),'Regularización','OWNER official close action');

create temp table f072_frozen as select entity_id,event_snapshot->'official_document' as snapshot
 from public.parking_notification_dispatch where event_type='incident.closed'
 and entity_id in ('f0720000-0000-4000-8000-000000000006'::uuid,
                   'f0720000-0000-4000-8000-000000000007'::uuid);
update public.incidents set description='Changed after closing' where id in (
'f0720000-0000-4000-8000-000000000006'::uuid,
'f0720000-0000-4000-8000-000000000007'::uuid);
select is((select count(*)::int from f072_frozen old
 join public.parking_notification_dispatch d on d.entity_id=old.entity_id
 where d.event_type='incident.closed' and d.event_snapshot->'official_document'=old.snapshot),
 2,'official closure snapshots unchanged after unrelated edits');
select is((select count(*)::int from public.parking_notification_dispatch
 where event_type='incident.closed'
 and entity_id in ('f0720000-0000-4000-8000-000000000006'::uuid,
                   'f0720000-0000-4000-8000-000000000007'::uuid)
 and state='pending' and attachment_path is null),2,'PDF rendering still pending, not simulated');
select * from finish();
rollback;
