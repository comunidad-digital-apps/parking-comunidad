begin;
select plan(15);

-- Fixtures: community, vehicles, requests, actors
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token)
values
  -- ROOT (is_root = true, no community_members row)
  ('81000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','root@test.invalid','',now(),'{}','{}',now(),now(),'','','',''),
  -- ADMIN with membership
  ('81000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','admin@test.invalid','',now(),'{}','{}',now(),now(),'','','',''),
  -- Normal owner without ADMIN role (PROPIETARIO only)
  ('81000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','owner@test.invalid','',now(),'{}','{}',now(),now(),'','','',''),
  -- User with no membership in the community
  ('81000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','outsider@test.invalid','',now(),'{}','{}',now(),now(),'','','','');

-- ROOT fixture must be provisioned as service_role (same restriction as production).
-- These test-only JWT settings are transaction-local and restored immediately.
select set_config('request.jwt.claim.role', 'service_role', true);
select set_config('request.jwt.claims', '{"role":"service_role"}', true);

-- auth.users already creates these profiles via on_auth_user_created.
-- Promote only the synthetic ROOT profile under the test-only service_role context.
update public.profiles
   set is_root = true,
       name = 'ROOT',
       state = 'Activo'
 where user_id = '81000000-0000-4000-8000-000000000001';

-- Restore the default JWT context before role-authorization scenarios.
select set_config('request.jwt.claim.role', '', true);
select set_config('request.jwt.claims', '{}', true);

insert into public.communities (id, slug, name)
values ('82000000-0000-4000-8000-000000000001','actor-test','Actor Test Community');

insert into public.community_members (community_id, user_id, roles, state)
values
  ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000002',array['ADMIN'],'Activo'),
  ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003',array['PROPIETARIO'],'Activo');

insert into public.dwellings (id, community_id, display_name, responsible_user_id)
values ('83000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','Test Dwelling','81000000-0000-4000-8000-000000000003'),
       ('83000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000001','Test Dwelling 2','81000000-0000-4000-8000-000000000003'),
       ('83000000-0000-4000-8000-000000000003','82000000-0000-4000-8000-000000000001','Test Dwelling 3','81000000-0000-4000-8000-000000000003'),
       ('83000000-0000-4000-8000-000000000004','82000000-0000-4000-8000-000000000001','Test Dwelling 4','81000000-0000-4000-8000-000000000003');

insert into public.vehicles (id, community_id, dwelling_id, habitual_plate, make, model, type, state, slot, qr_state)
values
  -- Suspended car -> REACTIVACION_VEHICULO
  ('84000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000001','TEST001','Toyota','Corolla','Particular','Suspendido',1,'Revocado'),
  -- Active car with revoked QR -> RENOVACION_QR
  ('84000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000001','TEST002','Honda','Civic','Particular','Activo',2,'Revocado'),
  -- Active car for PERMANENCIA_PROLONGADA (slot 1 in new dwelling, avoids unique constraint)
  ('84000000-0000-4000-8000-000000000003','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000002','TEST003','Ford','Focus','Particular','Activo',1,'Activo'),
  -- Second active car for replacement scenario (slot 2 in new dwelling, avoids unique constraint)
  ('84000000-0000-4000-8000-000000000004','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000003','TEST004','Mazda','3','Particular','Activo',2,'Activo');

insert into public.requests (id, community_id, requested_by, dwelling_id, vehicle_id, type, state, reason, start_date, end_date)
values
  -- REACTIVACION_VEHICULO (by owner, resolved by ADMIN/ROOT)
  ('85000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000001','REACTIVACION_VEHICULO','Abierta','Activar coche suspendido',null,null),
  -- RENOVACION_QR (by owner, resolved by ADMIN/ROOT)
  ('85000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000002','RENOVACION_QR','Abierta','Renovar QR revocado',null,null),
  -- PERMANENCIA_PROLONGADA (dwelling 2 with slot 1)
  ('85000000-0000-4000-8000-000000000003','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000002','84000000-0000-4000-8000-000000000003','PERMANENCIA_PROLONGADA','Abierta','Permanencia larga',current_date+1,current_date+5),
  -- RENOVACION_QR for replacement test (will be auto-rejected) - dwelling 3 with slot 2
  ('85000000-0000-4000-8000-000000000004','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000003','84000000-0000-4000-8000-000000000004','RENOVACION_QR','Abierta','QR pending replacement',null,null);

-- Helper: run as specific user
\set ROOT_UID '81000000-0000-4000-8000-000000000001'
\set ADMIN_UID '81000000-0000-4000-8000-000000000002'
\set OWNER_UID '81000000-0000-4000-8000-000000000003'
\set OUTSIDER_UID '81000000-0000-4000-8000-000000000004'
\set COMMUNITY '82000000-0000-4000-8000-000000000001'

-- 1) ROOT approves REACTIVACION_VEHICULO -> resolved_by = NULL (no membership)
select set_config('request.jwt.claim.sub', :'ROOT_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ROOT_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.resolve_parking_request('85000000-0000-4000-8000-000000000001', 'Aprobada', 'ROOT aprueba activación');
  if v->>'resolved_by' is not null then raise exception 'ROOT: resolved_by must be NULL'; end if;
  if v->>'state' <> 'Aprobada' then raise exception 'ROOT: state must be Aprobada'; end if;
  raise notice 'ROOT approval OK: %', v;
end $$;
reset role;

-- Verify vehicle reactivated
select is(
  (select state from public.vehicles where id = '84000000-0000-4000-8000-000000000001'),
  'Desasignado',
  'Vehicle reactivated to Desasignado after REACTIVACION_VEHICULO approval'
);
select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000001'),
  null,
  'ROOT approval leaves resolved_by NULL (FK satisfied via NULL)'
);

-- 2) ADMIN approves RENOVACION_QR -> resolved_by = ADMIN uid (has membership)
select set_config('request.jwt.claim.sub', :'ADMIN_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ADMIN_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.resolve_parking_request('85000000-0000-4000-8000-000000000002', 'Aprobada', 'ADMIN aprueba renovación');
  if v->>'resolved_by' <> '81000000-0000-4000-8000-000000000002' then raise exception 'ADMIN: resolved_by must be ADMIN uid'; end if;
  if v->>'state' <> 'Aprobada' then raise exception 'ADMIN: state must be Aprobada'; end if;
  raise notice 'ADMIN approval OK: %', v;
end $$;
reset role;

-- Verify QR renewed
select is(
  (select qr_state from public.vehicles where id = '84000000-0000-4000-8000-000000000002'),
  'Activo',
  'Vehicle QR renewed to Activo after RENOVACION_QR approval'
);
select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000002'),
  '81000000-0000-4000-8000-000000000002',
  'ADMIN approval sets resolved_by to ADMIN uid'
);

-- 3) ADMIN approves PERMANENCIA_PROLONGADA -> resolved_by = ADMIN uid
select set_config('request.jwt.claim.sub', :'ADMIN_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ADMIN_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.resolve_parking_request('85000000-0000-4000-8000-000000000003', 'Aprobada', 'ADMIN aprueba permanencia');
  if v->>'resolved_by' <> '81000000-0000-4000-8000-000000000002' then raise exception 'ADMIN: resolved_by must be ADMIN uid'; end if;
  if v->>'state' <> 'Aprobada' then raise exception 'ADMIN: state must be Aprobada'; end if;
  raise notice 'ADMIN approval PERMANENCIA OK: %', v;
end $$;
reset role;

select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000003'),
  '81000000-0000-4000-8000-000000000002',
  'ADMIN approval PERMANENCIA sets resolved_by to ADMIN uid'
);

-- 4) ROOT rejects REACTIVACION_VEHICULO (different request) -> resolved_by = NULL
-- Use a fresh request (idempotency handled later)
insert into public.requests (id, community_id, requested_by, dwelling_id, vehicle_id, type, state, reason)
values ('85000000-0000-4000-8000-000000000005','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000001','REACTIVACION_VEHICULO','Abierta','Otra activación');

select set_config('request.jwt.claim.sub', :'ROOT_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ROOT_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.resolve_parking_request('85000000-0000-4000-8000-000000000005', 'Rechazada', 'ROOT rechaza');
  if v->>'resolved_by' is not null then raise exception 'ROOT reject: resolved_by must be NULL'; end if;
  if v->>'state' <> 'Rechazada' then raise exception 'ROOT reject: state must be Rechazada'; end if;
  raise notice 'ROOT rejection OK: %', v;
end $$;
reset role;

select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000005'),
  null,
  'ROOT rejection leaves resolved_by NULL'
);

-- 5) User without membership (OUTSIDER) cannot resolve -> raises exception
select set_config('request.jwt.claim.sub', :'OUTSIDER_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'OUTSIDER_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
select throws_ok(
  'select public.resolve_parking_request(''85000000-0000-4000-8000-000000000003'', ''Aprobada'', ''Outsider intenta'')',
  'No tienes permisos.',
  'OUTSIDER sin membresía no puede resolver solicitudes'
);
reset role;

-- 6) Owner (PROPIETARIO only) cannot resolve -> raises exception
select set_config('request.jwt.claim.sub', :'OWNER_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'OWNER_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
select throws_ok(
  'select public.resolve_parking_request(''85000000-0000-4000-8000-000000000003'', ''Aprobada'', ''Owner intenta'')',
  'No tienes permisos.',
  'PROPIETARIO sin rol ADMIN no puede resolver solicitudes'
);
reset role;

-- 7) Idempotency: double approval of same request fails
select set_config('request.jwt.claim.sub', :'ADMIN_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ADMIN_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
select throws_ok(
  'select public.resolve_parking_request(''85000000-0000-4000-8000-000000000001'', ''Aprobada'', ''Segunda vez'')',
  'La solicitud ya fue resuelta por otro usuario o proceso.',
  'La resolución repetida es rechazada de forma idempotente'
);
reset role;

-- 8) renew_parking_qr (ADMIN) -> sets resolved_by on linked open request
-- Use a separate fixture: vehicle 002 was already renewed in test 2,
-- so it cannot be renewed a second time without violating business rules.
-- Dwelling 2 has only slot 1 occupied (TEST003), so slot 2 is available.
insert into public.vehicles (id, community_id, dwelling_id, habitual_plate, make, model, type, state, slot, qr_state)
values ('84000000-0000-4000-8000-000000000007','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000002','TEST007','Seat','Ibiza','Particular','Activo',2,'Revocado');
insert into public.requests (id, community_id, requested_by, dwelling_id, vehicle_id, type, state, reason)
values ('85000000-0000-4000-8000-000000000008','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000002','84000000-0000-4000-8000-000000000007','RENOVACION_QR','Abierta','ADMIN direct QR renewal');

select set_config('request.jwt.claim.sub', :'ADMIN_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ADMIN_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.renew_parking_qr('84000000-0000-4000-8000-000000000007');
  raise notice 'renew_parking_qr OK: %', v;
end $$;
reset role;

select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000008'),
  '81000000-0000-4000-8000-000000000002',
  'renew_parking_qr by ADMIN sets resolved_by to ADMIN uid'
);

-- 9) renew_parking_qr (ROOT) -> sets resolved_by NULL
-- Need a fresh vehicle + request for ROOT renew test
insert into public.vehicles (id, community_id, dwelling_id, habitual_plate, make, model, type, state, slot, qr_state)
values ('84000000-0000-4000-8000-000000000005','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000001','TEST005','Nissan','Qashqai','Particular','Activo',1,'Revocado');
insert into public.requests (id, community_id, requested_by, dwelling_id, vehicle_id, type, state, reason)
values ('85000000-0000-4000-8000-000000000006','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000005','RENOVACION_QR','Abierta','ROOT QR renew test');

select set_config('request.jwt.claim.sub', :'ROOT_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ROOT_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.renew_parking_qr('84000000-0000-4000-8000-000000000005');
  raise notice 'ROOT renew OK: %', v;
end $$;
reset role;

select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000006'),
  null,
  'renew_parking_qr by ROOT sets resolved_by NULL'
);

-- 10) replace_parking_vehicle (ADMIN) -> auto-rejects linked RENOVACION_QR/REACTIVACION_VEHICULO with resolved_by = ADMIN
select set_config('request.jwt.claim.sub', :'ADMIN_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ADMIN_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.replace_parking_vehicle('84000000-0000-4000-8000-000000000004','TEST004-NEW','Particular','Mazda','3','Reemplazo');
  raise notice 'replace OK: %', v;
end $$;
reset role;

select is(
  (select state from public.requests where id = '85000000-0000-4000-8000-000000000004'),
  'Rechazada',
  'replace_parking_vehicle auto-rejects open RENOVACION_QR'
);
select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000004'),
  '81000000-0000-4000-8000-000000000002',
  'replace_parking_vehicle by ADMIN sets resolved_by to ADMIN uid'
);

-- 11) replace_parking_vehicle (ROOT) -> auto-rejects with resolved_by = NULL
insert into public.vehicles (id, community_id, dwelling_id, habitual_plate, make, model, type, state, slot, qr_state)
values ('84000000-0000-4000-8000-000000000006','82000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000004','TEST006','Opel','Corsa','Particular','Activo',2,'Activo');
insert into public.requests (id, community_id, requested_by, dwelling_id, vehicle_id, type, state, reason)
values ('85000000-0000-4000-8000-000000000007','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000003','83000000-0000-4000-8000-000000000004','84000000-0000-4000-8000-000000000006','RENOVACION_QR','Abierta','ROOT replace test');

select set_config('request.jwt.claim.sub', :'ROOT_UID', true);
select set_config('request.jwt.claims', jsonb_build_object('sub', :'ROOT_UID', 'role', 'authenticated', 'iat', extract(epoch from now())::bigint)::text, true);
set local role authenticated;
do $$
declare v jsonb;
begin
  v := public.replace_parking_vehicle('84000000-0000-4000-8000-000000000006','TEST006-NEW','Particular','Opel','Corsa','Reemplazo ROOT');
  raise notice 'ROOT replace OK: %', v;
end $$;
reset role;

select is(
  (select state from public.requests where id = '85000000-0000-4000-8000-000000000007'),
  'Rechazada',
  'replace_parking_vehicle by ROOT auto-rejects open request'
);
select is(
  (select resolved_by from public.requests where id = '85000000-0000-4000-8000-000000000007'),
  null,
  'replace_parking_vehicle by ROOT sets resolved_by NULL'
);

select * from finish();
rollback;
