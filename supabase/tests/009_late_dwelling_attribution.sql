begin;
select plan(16);

-- All fixtures are isolated and reverted by rollback.
insert into auth.users (
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) values (
  '81000000-0000-4000-8000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated','authenticated','late-dwelling-owner@example.invalid','',now(),
  '{}','{}',now(),now(),'','','',''
);
insert into public.communities(id,slug,name) values
 ('82000000-0000-4000-8000-000000000001','late-dwelling-qa','Late Dwelling QA'),
 ('82000000-0000-4000-8000-000000000002','late-dwelling-qa-other','Late Dwelling QA Other');
insert into public.community_members(community_id,user_id,roles,state) values
 ('82000000-0000-4000-8000-000000000001',
  '81000000-0000-4000-8000-000000000001',array['PROPIETARIO'],'Activo'),
 ('82000000-0000-4000-8000-000000000002',
  '81000000-0000-4000-8000-000000000001',array['PROPIETARIO'],'Activo');
insert into public.dwellings(id,community_id,display_name,responsible_user_id) values
 ('83000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001',
  'Bloque 3, 1A','81000000-0000-4000-8000-000000000001'),
 ('83000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000002',
  'Bloque 5, 2B','81000000-0000-4000-8000-000000000001');

select has_column('public','incidents','dwelling_attributed_late',
 'Incident stores late dwelling attribution marker');
select has_column('public','incidents','dwelling_attributed_at',
 'Incident stores timestamp of late dwelling attribution');
select has_column('public','incidents','dwelling_attributed_vehicle_id',
 'Incident stores vehicle match provenance');
select has_trigger('public','incidents','incidents_00_late_dwelling',
 'Incident insertion checks existing vehicle plate');
select has_trigger('public','vehicles','vehicles_attribute_late_incidents',
 'Vehicle registration reconciles earlier unregistered plate incidents');

insert into public.incidents(id,community_id,type,observed_plate,infraction_plate)
values
 ('84000000-0000-4000-8000-000000000001',
  '82000000-0000-4000-8000-000000000001','Matrícula no registrada',
  '0033 HGC','0033HGC'),
 ('84000000-0000-4000-8000-000000000002',
  '82000000-0000-4000-8000-000000000002','Matrícula no registrada',
  '0033HGC','0033HGC');

select is((select dwelling_id from public.incidents
 where id='84000000-0000-4000-8000-000000000001'),null::uuid,
 'Before registration incident remains without dwelling');

insert into public.vehicles(id,community_id,dwelling_id,habitual_plate) values
 ('85000000-0000-4000-8000-000000000001',
  '82000000-0000-4000-8000-000000000001',
  '83000000-0000-4000-8000-000000000001','0033-HGC');

select is((select dwelling_id from public.incidents
 where id='84000000-0000-4000-8000-000000000001'),
 '83000000-0000-4000-8000-000000000001'::uuid,
 'Incident is actually attributed to the matched dwelling');
select is((select responsible_at_event_user_id from public.incidents
 where id='84000000-0000-4000-8000-000000000001'),null::uuid,
 'Late attribution must never impute current property owner');
select ok((select dwelling_attributed_late and dwelling_attributed_at is not null
 from public.incidents where id='84000000-0000-4000-8000-000000000001'),
 'Late attribution is recorded and timestamped');
select is((select dwelling_attributed_vehicle_id from public.incidents
 where id='84000000-0000-4000-8000-000000000001'),
 '85000000-0000-4000-8000-000000000001'::uuid,
 'Matched vehicle is recorded as provenance');
select is((select dwelling_id from public.incidents
 where id='84000000-0000-4000-8000-000000000002'),null::uuid,
 'A vehicle from a different community must not match');
select is((select incidents_last_365_days::integer
 from public.parking_incident_dwelling_stats
 where dwelling_id='83000000-0000-4000-8000-000000000001'),1,
 'Reconciled incident is counted in existing dwelling stats');

insert into public.incidents(id,community_id,type,observed_plate,infraction_plate)
values
 ('84000000-0000-4000-8000-000000000003',
  '82000000-0000-4000-8000-000000000001',
  'Matrícula no registrada','0033HGC','0033HGC'),
 ('84000000-0000-4000-8000-000000000004',
  '82000000-0000-4000-8000-000000000001',
  'QR no presentado','0033HGC','0033HGC');

select is((select dwelling_id from public.incidents
 where id='84000000-0000-4000-8000-000000000003'),
 '83000000-0000-4000-8000-000000000001'::uuid,
 'An incident inserted after registration is assigned to the dwelling');
select is((select responsible_at_event_user_id from public.incidents
 where id='84000000-0000-4000-8000-000000000003'),null::uuid,
 'Even when registered first, past-owner attribution remains unknown');
select is((select dwelling_id from public.incidents
 where id='84000000-0000-4000-8000-000000000004'),null::uuid,
 'Unrelated incident type is never auto-attributed');

update public.vehicles set habitual_plate='0033HGC-NEW'
where id='85000000-0000-4000-8000-000000000001';
select is((select dwelling_id from public.incidents
 where id='84000000-0000-4000-8000-000000000001'),
 '83000000-0000-4000-8000-000000000001'::uuid,
 'Attribution is stable after later vehicle plate change');

select * from finish();
rollback;
