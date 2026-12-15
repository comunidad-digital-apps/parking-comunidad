-- Isolated local pgTAP, transactional fixtures only. NEVER run on shared PRE/PRO.
-- Regression: the 10/12 ROOT maintenance migration made a follow-up comment
-- mandatory again. The 15/12 guarded migration removes only that guard.
begin;
select plan(14);

select has_function('public','save_parking_incident_followup',
  array['uuid','jsonb','text','text'],
  'follow-up RPC still has its public signature');

select ok(
  position('La observación del seguimiento es obligatoria.' in
    pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))=0,
  'observation is optional in the installed RPC definition');

select ok(
  position('La fotografía del seguimiento es obligatoria.' in
    pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))>0,
  'photo remains required');

select ok(
  position('La incidencia ya no está abierta o fue absorbida por otro expediente.' in
    pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))>0,
  'absorbed-case guard remains present');

select ok(
  (select prosecdef from pg_proc where oid=
    'public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure),
  'RPC remains SECURITY DEFINER');

select ok(has_function_privilege('authenticated',
  'public.save_parking_incident_followup(uuid,jsonb,text,text)', 'EXECUTE'),
  'authenticated role retains EXECUTE');

select ok(not has_function_privilege('anon',
  'public.save_parking_incident_followup(uuid,jsonb,text,text)', 'EXECUTE'),
  'anonymous role cannot execute');

insert into auth.users(
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) values (
  'e5100000-0000-4000-8000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated','authenticated','followup-admin@test.invalid','',now(),
  '{}','{}',now(),now(),'','','',''
);

insert into public.communities(id,slug,name)
values (
  'e5200000-0000-4000-8000-000000000001',
  'followup-optional-test','Follow-up optional test'
);

insert into public.community_members(community_id,user_id,roles,state) values (
  'e5200000-0000-4000-8000-000000000001',
  'e5100000-0000-4000-8000-000000000001',
  array['ADMIN'],'Activo'
);

insert into public.incidents(
  id,community_id,occurred_at,created_by,observed_plate,infraction_plate,
  type,description,photo_url,state,attempts,priority
) values (
  'e5300000-0000-4000-8000-000000000001',
  'e5200000-0000-4000-8000-000000000001',
  now()-interval '2 days',
  'e5100000-0000-4000-8000-000000000001',
  'UNIT001','UNIT001','QR no presentado',
  'Original incident with required photo',
  'storage:e5200000-0000-4000-8000-000000000001/original1.jpg',
  'Abierta',2,'Normal'
), (
  'e5300000-0000-4000-8000-000000000002',
  'e5200000-0000-4000-8000-000000000001',
  now()-interval '3 days',
  'e5100000-0000-4000-8000-000000000001',
  'UNIT002','UNIT002','QR no presentado',
  'Independent incident for nonempty comment test',
  'storage:e5200000-0000-4000-8000-000000000001/original2.jpg',
  'Abierta',1,'Normal'
);

-- All calls are LOCAL only, with an authenticated ADMIN fixture.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"e5100000-0000-4000-8000-000000000001","role":"authenticated"}',true);

select lives_ok(
  $$ select public.save_parking_incident_followup(
    'e5300000-0000-4000-8000-000000000001',
    '[]'::jsonb,'',
    'storage:e5200000-0000-4000-8000-000000000001/blank-comment-photo.jpg'
  ) $$,
  'blank observation with photo is accepted');

select throws_ok(
  $$ select public.save_parking_incident_followup(
    'e5300000-0000-4000-8000-000000000002',
    '[]'::jsonb,'No matter',''
  ) $$,
  'La fotografía del seguimiento es obligatoria.',
  'missing photo remains rejected');

select lives_ok(
  $$ select public.save_parking_incident_followup(
    'e5300000-0000-4000-8000-000000000002',
    '[]'::jsonb,'Seguimiento con texto',
    'storage:e5200000-0000-4000-8000-000000000001/noted-photo.jpg'
  ) $$,
  'nonempty observation with photo also works');

reset role;

select is(
  (select observation from public.incident_followups
    where incident_id='e5300000-0000-4000-8000-000000000001'),
  '',
  'blank observation stored unchanged');

select is(
  (select photo_url from public.incident_followups
    where incident_id='e5300000-0000-4000-8000-000000000001'),
  'storage:e5200000-0000-4000-8000-000000000001/blank-comment-photo.jpg',
  'required photo reference stored');

select is(
  (select attempts from public.incidents
    where id='e5300000-0000-4000-8000-000000000001'),
  3,
  'follow-up still increments attempt count');

select is(
  (select observation from public.incident_followups
    where incident_id='e5300000-0000-4000-8000-000000000002'),
  'Seguimiento con texto',
  'nonempty observation remains stored');

select * from finish();
rollback;
