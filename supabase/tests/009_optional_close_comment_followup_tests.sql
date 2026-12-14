-- pgTAP: optional close comment, optional followup observation, mandatory photo.
-- Run ONLY against a disposable local Supabase test database.
-- Never run this fixture against the shared PRE/PRO project.
begin;
select plan(16);

select ok((select prosecdef from pg_proc where oid='public.close_parking_incident(uuid,text,text)'::regprocedure),
  'Closing RPC remains SECURITY DEFINER');
select ok((select prosecdef from pg_proc where oid='public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure),
  'Followup RPC remains SECURITY DEFINER');
select ok(has_function_privilege('authenticated','public.close_parking_incident(uuid,text,text)','EXECUTE'),
  'Authenticated may call close RPC');
select ok(has_function_privilege('authenticated','public.save_parking_incident_followup(uuid,jsonb,text,text)','EXECUTE'),
  'Authenticated may call followup RPC');
select ok(not has_function_privilege('anon','public.close_parking_incident(uuid,text,text)','EXECUTE'),
  'Anon cannot close');
select ok(not has_function_privilege('anon','public.save_parking_incident_followup(uuid,jsonb,text,text)','EXECUTE'),
  'Anon cannot follow up');

select ok(position('if btrim(coalesce(p_comment' in
  pg_get_functiondef('public.close_parking_incident(uuid,text,text)'::regprocedure))=0,
  'Comment mandatory guard is absent');
select ok(position('if btrim(coalesce(p_observation' in
  pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))=0,
  'Observation mandatory guard is absent');
select ok(position('if btrim(coalesce(p_photo_url' in
  pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))>0,
  'Photo mandatory guard is retained');
select ok(position('v_incident.merged_into_incident_id is not null' in
  pg_get_functiondef('public.close_parking_incident(uuid,text,text)'::regprocedure))>0,
  'Close blocks merged incidents');
select ok(position('v_existing.merged_into_incident_id is not null' in
  pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))>0,
  'Followup blocks merged incidents');

-- Fake users and rows exist ONLY inside this transaction.
insert into auth.users(
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('81000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
  'authenticated','authenticated','optional-comment-admin@example.invalid','',now(),'{}','{}',
  now(),now(),'','','','');

insert into public.communities(id,slug,name)
values ('82000000-0000-4000-8000-000000000001','optional-comment-test','Optional comment test');
insert into public.community_members(community_id,user_id,roles,state)
values ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000001',
  array['ADMIN'],'Activo');
insert into public.dwellings(id,community_id,display_name)
values ('83000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','Test A');

insert into public.incidents(id,community_id,dwelling_id,type,description,state)
values
 ('84000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001',
  '83000000-0000-4000-8000-000000000001','Otro','Close without comment','Abierta'),
 ('84000000-0000-4000-8000-000000000002','82000000-0000-4000-8000-000000000001',
  '83000000-0000-4000-8000-000000000001','Otro','Close with comment','Abierta');

select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims',
 jsonb_build_object('sub','81000000-0000-4000-8000-000000000001',
                    'role','authenticated','iat',extract(epoch from now())::bigint)::text,true);
set local role authenticated;

select is(public.close_parking_incident('84000000-0000-4000-8000-000000000001'::uuid,
  'Sin actuación','')->>'state','Cerrada','Empty comment closure succeeds');
select is((select close_comment from public.incidents
  where id='84000000-0000-4000-8000-000000000001'),'',
  'Empty closing comment is stored');
select is(public.close_parking_incident('84000000-0000-4000-8000-000000000002'::uuid,
  'Sin actuación','Comentario informado')->>'state','Cerrada',
  'Closing with comment still succeeds');
select is((select close_comment from public.incidents
  where id='84000000-0000-4000-8000-000000000002'),'Comentario informado',
  'Closing comment retains its content');

select throws_ok(
  $$select public.save_parking_incident_followup(
    '84000000-0000-4000-8000-000000000001'::uuid, '[]'::jsonb, '', '')$$,
  'P0001','La fotografía del seguimiento es obligatoria.',
  'Followup rejects an empty photo, even if observation is optional'
);

reset role;
select * from finish();
rollback;
