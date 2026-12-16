begin;

select plan(13);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values
  ('91000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated','authenticated','scan-admin@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
  ('91000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated','authenticated','scan-owner@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
  ('91000000-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated','authenticated','scan-control@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
  ('91000000-0000-4000-8000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated','authenticated','scan-root@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');

update public.profiles set name='Scan Admin',state='Activo' where user_id='91000000-0000-4000-8000-000000000001';
update public.profiles set name='Scan Owner',state='Activo' where user_id='91000000-0000-4000-8000-000000000002';
update public.profiles set name='Scan Control',state='Activo' where user_id='91000000-0000-4000-8000-000000000003';
-- ROOT is protected by private.protect_root_identity(). Fixture setup must
-- simulate backend provisioning only inside this rollback-only isolated test.
select set_config('request.jwt.claims','{"role":"service_role"}',true);
update public.profiles set name='Scan Root',state='Activo',is_root=true where user_id='91000000-0000-4000-8000-000000000004';
select set_config('request.jwt.claims','{}',true);

insert into public.communities (id,slug,name) values
  ('92000000-0000-4000-8000-000000000001','scan-rls-comm-a','Scan RLS A'),
  ('92000000-0000-4000-8000-000000000002','scan-rls-comm-b','Scan RLS B');

insert into public.community_members (community_id,user_id,roles,state) values
  ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000001',array['ADMIN'],'Activo'),
  ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000002',array['PROPIETARIO'],'Activo'),
  ('92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000003',array['CONTROL'],'Activo');

insert into public.dwellings (id,community_id,legacy_id,display_name,responsible_user_id) values
  ('93000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001','scan-dw-a','Scan Dw A','91000000-0000-4000-8000-000000000002'),
  ('93000000-0000-4000-8000-000000000002','92000000-0000-4000-8000-000000000002','scan-dw-b','Scan Dw B',null);

insert into public.vehicles (id,community_id,dwelling_id,legacy_id,habitual_plate) values
  ('94000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001','93000000-0000-4000-8000-000000000001','scan-veh-a','SCAN001'),
  ('94000000-0000-4000-8000-000000000002','92000000-0000-4000-8000-000000000002','93000000-0000-4000-8000-000000000002','scan-veh-b','SCAN002');

insert into public.incidents (id,community_id,vehicle_id,dwelling_id,occurred_at,observed_plate,type,description,state,closed_at) values
  ('95000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001','94000000-0000-4000-8000-000000000001','93000000-0000-4000-8000-000000000001',now()-interval '3 hours','SCAN-001','QR no presentado','scan test A','Abierta',null),
  ('95000000-0000-4000-8000-000000000002','92000000-0000-4000-8000-000000000001',null,'93000000-0000-4000-8000-000000000001',now()-interval '3 hours','SCAN-003','Matrícula no registrada','scan closed','Cerrada',now()-interval '2 hours'),
  ('95000000-0000-4000-8000-000000000003','92000000-0000-4000-8000-000000000002','94000000-0000-4000-8000-000000000002','93000000-0000-4000-8000-000000000002',now()-interval '3 hours','SCAN001','QR no presentado','foreign scan','Abierta',null),
  ('95000000-0000-4000-8000-000000000004','92000000-0000-4000-8000-000000000001',null,null,now()-interval '3 hours','NEVERFOUND','Matrícula no registrada','no scan','Abierta',null);

insert into public.qr_controls (community_id,vehicle_id,occurred_at,scanned_code) values
  ('92000000-0000-4000-8000-000000000001','94000000-0000-4000-8000-000000000001',now()-interval '30 minutes','scan-token-a'),
  ('92000000-0000-4000-8000-000000000001','94000000-0000-4000-8000-000000000001',now()-interval '5 hours','scan-old-a');

insert into public.plate_controls (community_id,vehicle_id,occurred_at,searched_plate) values
  ('92000000-0000-4000-8000-000000000001',null,now()-interval '40 minutes','SCAN001'),
  ('92000000-0000-4000-8000-000000000001',null,now()-interval '2 hours 30 minutes','SCAN 003'),
  ('92000000-0000-4000-8000-000000000001',null,now()-interval '1 hour','SCAN003'),
  ('92000000-0000-4000-8000-000000000002',null,now()-interval '10 minutes','SCAN001');

-- PostgreSQL's role invoker must not execute it as anonymous user.
select ok(
  not has_function_privilege('anon', 'public.incident_last_control_times_for_ids(uuid[])', 'EXECUTE'),
  'anonymous callers cannot execute last-scan RPC'
);
select ok(
  has_function_privilege('authenticated', 'public.incident_last_control_times_for_ids(uuid[])', 'EXECUTE'),
  'authenticated callers can execute last-scan RPC'
);
select ok(
  not (select prosecdef from pg_proc where oid = 'public.incident_last_control_times_for_ids(uuid[])'::regprocedure),
  'the RPC is SECURITY INVOKER, never bypasses control-table RLS'
);

set local role authenticated;
select set_config('request.jwt.claims',json_build_object(
  'sub','91000000-0000-4000-8000-000000000001',
  'role','authenticated','iat',extract(epoch from now())::bigint
)::text,true);

select results_eq(
  $$select incident_id,last_qr_at,last_plate_lookup_at from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000001'::uuid]
  )$$,
  $$values ('95000000-0000-4000-8000-000000000001'::uuid,now()-interval '30 minutes',now()-interval '40 minutes')$$,
  'ADMIN sees independent QR and plate timestamps'
);
select results_eq(
  $$select incident_id,last_qr_at,last_plate_lookup_at from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000002'::uuid]
  )$$,
  $$values ('95000000-0000-4000-8000-000000000002'::uuid,null::timestamptz,now()-interval '2 hours 30 minutes')$$,
  'closed incident excludes controls after closed_at'
);
select results_eq(
  $$select incident_id,last_qr_at,last_plate_lookup_at from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000004'::uuid]
  )$$,
  $$values ('95000000-0000-4000-8000-000000000004'::uuid,null::timestamptz,null::timestamptz)$$,
  'no control results in separate NULL values'
);
select results_eq(
  $$select count(*)::bigint from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000003'::uuid]
  )$$,
  $$values (0::bigint)$$,
  'ADMIN cannot request foreign-community incident by UUID'
);
select results_eq(
  $$select count(*)::bigint from public.incident_last_control_times_for_ids(
    array_fill('95000000-0000-4000-8000-000000000001'::uuid,array[101])
  )$$,
  $$values (0::bigint)$$,
  'RPC rejects requests with more than 100 incident IDs'
);

select set_config('request.jwt.claims',json_build_object(
  'sub','91000000-0000-4000-8000-000000000003',
  'role','authenticated','iat',extract(epoch from now())::bigint
)::text,true);
select results_eq(
  $$select count(*)::bigint from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000001'::uuid]
  )$$,
  $$values (1::bigint)$$,
  'CONTROL can read same-community incident scan'
);

select set_config('request.jwt.claims',json_build_object(
  'sub','91000000-0000-4000-8000-000000000002',
  'role','authenticated','iat',extract(epoch from now())::bigint
)::text,true);
select results_eq(
  $$select count(*)::bigint from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000001'::uuid]
  )$$,
  $$values (0::bigint)$$,
  'PROPIETARIO cannot call staff-only RPC even for owned dwelling'
);

select set_config('request.jwt.claims',json_build_object(
  'sub','91000000-0000-4000-8000-000000000004',
  'role','authenticated','iat',extract(epoch from now())::bigint
)::text,true);
select results_eq(
  $$select count(*)::bigint from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000001'::uuid,'95000000-0000-4000-8000-000000000003'::uuid]
  )$$,
  $$values (2::bigint)$$,
  'active ROOT may request scans from both communities'
);

select set_config('request.jwt.claims',json_build_object(
  'sub','91000000-0000-4000-8000-000000000001',
  'role','authenticated','iat',extract(epoch from now())::bigint
)::text,true);
select results_eq(
  $$select count(*)::bigint from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000001'::uuid,'95000000-0000-4000-8000-000000000001'::uuid]
  )$$,
  $$values (1::bigint)$$,
  'duplicate IDs do not duplicate results'
);

-- Session revocation remains effective after materialization optimization.
reset role;
update public.profiles set auth_invalid_before = now()+interval '1 hour'
where user_id='91000000-0000-4000-8000-000000000001';
set local role authenticated;
select results_eq(
  $$select count(*)::bigint from public.incident_last_control_times_for_ids(
    array['95000000-0000-4000-8000-000000000001'::uuid]
  )$$,
  $$values (0::bigint)$$,
  'revoked session cannot read previously authorized controls'
);

select * from finish();
rollback;
