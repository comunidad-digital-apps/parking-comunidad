-- F06.2: true PostgreSQL regression for owner authored candidate capture.
-- All fixtures are isolated and reverted by ROLLBACK.
begin;
select plan(12);

insert into auth.users (
 id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
 raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
 confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('f0620000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f062-owner@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
 ('f0620000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f062-admin@example.invalid','',now(),'{}','{}',now(),now(),'','','','');

insert into public.communities(id,slug,name)
 values ('f0620000-0000-4000-8000-000000000003','f062-candidates','F06.2 owner candidates');

insert into public.community_members(community_id,user_id,roles,state) values
 ('f0620000-0000-4000-8000-000000000003','f0620000-0000-4000-8000-000000000001',array['PROPIETARIO'],'Activo'),
 ('f0620000-0000-4000-8000-000000000003','f0620000-0000-4000-8000-000000000002',array['ADMIN'],'Activo');

insert into public.dwellings(id,community_id,display_name,responsible_user_id)
 values ('f0620000-0000-4000-8000-000000000004',
 'f0620000-0000-4000-8000-000000000003','F062-1A',
 'f0620000-0000-4000-8000-000000000001');

insert into public.incidents(
 id,community_id,dwelling_id,type,observed_plate,infraction_plate,occurred_at
) values
 ('f0620000-0000-4000-8000-000000000005',
 'f0620000-0000-4000-8000-000000000003',
 'f0620000-0000-4000-8000-000000000004',
 'Matrícula no registrada','F062OWN','F062OWN',now()-interval '2 days'),
 ('f0620000-0000-4000-8000-000000000006',
 'f0620000-0000-4000-8000-000000000003',
 null,'Matrícula no registrada','F062NONE','F062NONE',now()-interval '2 days'),
 ('f0620000-0000-4000-8000-000000000007',
 'f0620000-0000-4000-8000-000000000003',
 'f0620000-0000-4000-8000-000000000004',
 'Matrícula no registrada','F062ADM','F062ADM',now()-interval '2 days'),
 ('f0620000-0000-4000-8000-000000000008',
 'f0620000-0000-4000-8000-000000000003',
 'f0620000-0000-4000-8000-000000000004',
 'Matrícula no registrada','F062PRE','F062PRE',now()+interval '1 day');

select has_table('private','parking_owner_regularization_candidates','candidate ledger exists');

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0620000-0000-4000-8000-000000000002","role":"authenticated","iat":2000000000}',true);
-- Surface the genuine SQLSTATE/message in CI rather than hiding the cause
-- behind a pgTAP lives_ok failure. No production data is involved.
do $f062_diag$
begin
  perform public.save_parking_vehicle('{"ID_Vivienda":"f0620000-0000-4000-8000-000000000004","MatriculaHabitual":"F062ADM","Tipo":"Moto"}'::jsonb);
exception when others then
  raise exception 'F06.2 ADMIN save: SQLSTATE %, error %', SQLSTATE, SQLERRM;
end;
$f062_diag$;
select pass('ADMIN can create a vehicle without OWNER candidacy');
reset role;
select is((select count(*) from private.parking_owner_regularization_candidates
 where event_kind like 'OWNER_%'),0::bigint,
 'ADMIN save does not forge owner candidacy');
select is((select event_kind from private.parking_owner_regularization_candidates
 where incident_id='f0620000-0000-4000-8000-000000000007'),
 'ADMIN_VEHICLE_CREATED'::text,'ADMIN registration captured separately as F07 evidence');
select is((select state from public.incidents
 where id='f0620000-0000-4000-8000-000000000007'),
 'Abierta'::text,'ADMIN candidate cannot close with F07 automation OFF');

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0620000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.save_parking_vehicle('{"ID_Vivienda":"f0620000-0000-4000-8000-000000000004","MatriculaHabitual":"F062OWN","Tipo":"Moto"}'::jsonb)$$,
 'OWNER can create matching active vehicle'
);
reset role;

select is((select count(*) from private.parking_owner_regularization_candidates
 where event_kind like 'OWNER_%'),1::bigint,
 'exactly one owner-authored candidate');
select is((select actor_user_id from private.parking_owner_regularization_candidates
 where incident_id='f0620000-0000-4000-8000-000000000005'),
 'f0620000-0000-4000-8000-000000000001'::uuid,'owner actor is recorded');
select is((select event_kind from private.parking_owner_regularization_candidates
 where incident_id='f0620000-0000-4000-8000-000000000005'),
 'OWNER_VEHICLE_CREATED'::text,'candidate captures vehicle creation');
select is((select state from public.incidents
 where id='f0620000-0000-4000-8000-000000000005'),
 'Abierta'::text,'candidate does not close incident');
select is((select count(*) from private.parking_owner_regularization_candidates
 where incident_id in ('f0620000-0000-4000-8000-000000000006'::uuid,
                       'f0620000-0000-4000-8000-000000000008'::uuid)),
 0::bigint,'no candidate for missing dwelling or future incident');
select is((select count(*) from public.parking_notification_dispatch
 where entity_id='f0620000-0000-4000-8000-000000000005'
 and event_type='incident.closed'),0::bigint,'no close event generated');

select * from finish();
rollback;
