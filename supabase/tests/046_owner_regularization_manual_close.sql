-- F06.2 full regression: owner habitual / temporary and server-side manual close.
-- Isolated PostgreSQL only. No emails, remote SQL or persistent fixtures.
begin;
select plan(10);

insert into auth.users(
 id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
 raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
 confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('f0630000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f063-owner@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
 ('f0630000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f063-admin@example.invalid','',now(),'{}','{}',now(),now(),'','','','');

insert into public.communities(id,slug,name)
 values('f0630000-0000-4000-8000-000000000003','f063-regularization','F06.2 full tests');
insert into public.community_members(community_id,user_id,roles,state) values
 ('f0630000-0000-4000-8000-000000000003','f0630000-0000-4000-8000-000000000001',array['PROPIETARIO'],'Activo'),
 ('f0630000-0000-4000-8000-000000000003','f0630000-0000-4000-8000-000000000002',array['ADMIN'],'Activo');
insert into public.dwellings(id,community_id,display_name,responsible_user_id)
 values('f0630000-0000-4000-8000-000000000004',
 'f0630000-0000-4000-8000-000000000003','F063-1A',
 'f0630000-0000-4000-8000-000000000001');
insert into public.incidents(id,community_id,dwelling_id,type,observed_plate,infraction_plate,occurred_at) values
 ('f0630000-0000-4000-8000-000000000005','f0630000-0000-4000-8000-000000000003',
 'f0630000-0000-4000-8000-000000000004','Matrícula no registrada',
 'F063TMP','F063TMP',now()-interval '2 days'),
 ('f0630000-0000-4000-8000-000000000006','f0630000-0000-4000-8000-000000000003',
 'f0630000-0000-4000-8000-000000000004','Matrícula no registrada',
 'F063NONE','F063NONE',now()-interval '2 days');

select is((select count(*) from private.parking_owner_regularization_candidates),0::bigint,
 'initially no candidates');

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0630000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.save_parking_vehicle('{"ID_Vivienda":"f0630000-0000-4000-8000-000000000004","MatriculaHabitual":"F063CAR","Tipo":"Moto"}'::jsonb)$$,
 'OWNER creates active vehicle'
);
reset role;

select is((select count(*) from private.parking_owner_regularization_candidates),0::bigint,
 'non-matching habitual plate is not proof');
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0630000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$insert into public.temporary_periods(
 community_id,vehicle_id,temporary_plate,starts_at,ends_at,state,created_by
 ) select community_id,id,'F063TMP',current_date-1,current_date+3,'Activo',
 'f0630000-0000-4000-8000-000000000001'::uuid
 from public.vehicles where habitual_plate='F063CAR'$$,
 'OWNER registers active temporary plate'
);
reset role;
select is((select count(*) from private.parking_owner_regularization_candidates
 where incident_id='f0630000-0000-4000-8000-000000000005'),1::bigint,
 'temporary plate candidate created once');
select is((select event_kind from private.parking_owner_regularization_candidates
 where incident_id='f0630000-0000-4000-8000-000000000005'),
 'OWNER_TEMPORARY_PLATE_REGISTERED'::text,'temporary actor event classified');
select is((select state from public.incidents where id='f0630000-0000-4000-8000-000000000005'),
 'Abierta'::text,'candidate never auto-closes');

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0630000-0000-4000-8000-000000000002","role":"authenticated","iat":2000000000}',true);
select is((select can_regularize from public.incident_can_regularize(
 array['f0630000-0000-4000-8000-000000000005'::uuid])),
 true,'ADMIN RPC confirms owner candidate');
select is((select can_regularize from public.incident_can_regularize(
 array['f0630000-0000-4000-8000-000000000006'::uuid])),
 false,'unrelated incident remains ineligible');
select is((public.close_parking_incident(
 'f0630000-0000-4000-8000-000000000005','Regularización',
 'Alta temporal por propietario')->>'state'),
 'Cerrada'::text,'ADMIN can manually close eligible candidate');
reset role;

select * from finish();
rollback;
