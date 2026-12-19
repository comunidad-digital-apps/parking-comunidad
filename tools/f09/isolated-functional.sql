-- F09: transactional, synthetic PostgreSQL behavior tests. Executed ONLY on localhost.
-- This file is appended BETWEEN the prototype DDL and the runner's ROLLBACK.
INSERT INTO auth.users (
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) VALUES
 ('fc010001-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f09-control@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('fc010001-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f09-root@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('fc010001-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f09-owner@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('fc010001-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f09-admin@example.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');

UPDATE public.profiles SET name='F09 Control',state='Activo',is_root=false
 WHERE user_id='fc010001-0000-4000-8000-000000000001';
-- Provision synthetic ROOT through the same privileged backend-role guard used by the app.
-- Only for this local transaction, before switching to authenticated test identities.
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
UPDATE public.profiles SET name='F09 Root',state='Activo',is_root=true
 WHERE user_id='fc010001-0000-4000-8000-000000000002';
SELECT set_config('request.jwt.claims', '{"role":"authenticated"}', true);
UPDATE public.profiles SET name='F09 Owner',state='Activo',is_root=false
 WHERE user_id='fc010001-0000-4000-8000-000000000003';
UPDATE public.profiles SET name='F09 Admin',state='Activo',is_root=false
 WHERE user_id='fc010001-0000-4000-8000-000000000004';

INSERT INTO public.communities(id,slug,name) VALUES
 ('fc010000-0000-4000-8000-000000000001','f09-local-a','F09 Local A'),
 ('fc010000-0000-4000-8000-000000000002','f09-local-b','F09 Local B');
INSERT INTO public.community_members(community_id,user_id,roles) VALUES
 ('fc010000-0000-4000-8000-000000000001','fc010001-0000-4000-8000-000000000001',ARRAY['CONTROL']),
 ('fc010000-0000-4000-8000-000000000001','fc010001-0000-4000-8000-000000000003',ARRAY['PROPIETARIO']),
 ('fc010000-0000-4000-8000-000000000001','fc010001-0000-4000-8000-000000000004',ARRAY['ADMIN']);

INSERT INTO public.dwellings(id,community_id,legacy_id,display_name,responsible_user_id) VALUES
 ('fc010002-0000-4000-8000-000000000001','fc010000-0000-4000-8000-000000000001','F09DW-A','F09 A','fc010001-0000-4000-8000-000000000003'),
 ('fc010002-0000-4000-8000-000000000002','fc010000-0000-4000-8000-000000000001','F09DW-B','F09 B',NULL),
 ('fc010002-0000-4000-8000-000000000003','fc010000-0000-4000-8000-000000000002','F09DW-OTHER','F09 Other',NULL);

DO $f09_test$
DECLARE
 v_a constant uuid := 'fc010000-0000-4000-8000-000000000001';
 v_dw_a constant uuid := 'fc010002-0000-4000-8000-000000000001';
 v_dw_b constant uuid := 'fc010002-0000-4000-8000-000000000002';
 v_dw_other constant uuid := 'fc010002-0000-4000-8000-000000000003';
 v_incident uuid;
 v_result jsonb;
 v_plan jsonb;
 v_candidates jsonb := jsonb_build_array(jsonb_build_object(
   'type','Matrícula no registrada',
   'observed_plate','F09TEST001','infraction_plate','F09TEST001',
   'photo_url','f09-test/photo.jpg','situation','Matrícula no registrada',
   'description','F09 transaction isolation test'
 ));
 v_rejected boolean;
 v_count int;
BEGIN
 -- Pretend to be a signed-in CONTROL user; real auth.uid() and role helpers run unchanged.
 PERFORM set_config('request.jwt.claims',jsonb_build_object(
   'sub','fc010001-0000-4000-8000-000000000001',
   'role','authenticated','iat',floor(extract(epoch from now()))::bigint
 )::text,true);
 IF NOT private.has_community_role(v_a,ARRAY['CONTROL']::text[]) THEN
   RAISE EXCEPTION 'F09 fixture CONTROL membership/session was not recognized';
 END IF;
 v_result := public.save_parking_incident_candidates_f09(v_a,v_candidates,
   jsonb_build_object('dwelling_id',v_dw_a,'reason','Identificada por CONTROL'));
 IF v_result->>'mode'<>'CREATED' OR v_result->>'f09ReferenceSaved'<>'true' THEN
   RAISE EXCEPTION 'CONTROL positive F09 create failed: %',v_result;
 END IF;
 v_incident := (v_result->'created'->0->>'id')::uuid;
 IF NOT EXISTS (SELECT 1 FROM public.incident_dwelling_references
   WHERE incident_id=v_incident AND dwelling_id=v_dw_a AND revision=1) THEN
   RAISE EXCEPTION 'Newly created incident lacks reference';
 END IF;
 IF (SELECT dwelling_id FROM public.incidents WHERE id=v_incident) IS NOT NULL THEN
   RAISE EXCEPTION 'F09 illegally attributed historical dwelling_id';
 END IF;

 -- Existing/reused incident must never receive a new F09 reference nor mutate the old one.
 v_result := public.save_parking_incident_candidates_f09(v_a,v_candidates,
   jsonb_build_object('dwelling_id',v_dw_b,'reason','Intento repetido hoy'));
 IF v_result->>'f09ReferenceSaved'='true' THEN
   RAISE EXCEPTION 'F09 reference added to reused incident: %',v_result;
 END IF;
 IF (SELECT dwelling_id FROM public.incident_dwelling_references WHERE incident_id=v_incident)<>v_dw_a THEN
   RAISE EXCEPTION 'Repeated candidate changed the original F09 reference';
 END IF;

 -- Reject foreign-community dwellings and non-eligible types.
 v_rejected:=false;
 BEGIN
   PERFORM public.save_parking_incident_candidates_f09(v_a,
     jsonb_build_array(jsonb_build_object('type','QR no presentado',
       'observed_plate','F09TEST002','photo_url','f09-test/photo.jpg')),
     jsonb_build_object('dwelling_id',v_dw_a,'reason','No debe aplicarse'));
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'Non-F09 type accepted housing reference'; END IF;
 v_rejected:=false;
 BEGIN
   PERFORM public.save_parking_incident_candidates_f09(v_a,v_candidates,
     jsonb_build_object('dwelling_id',v_dw_other,'reason','Comunidad equivocada'));
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'Foreign community housing reference accepted'; END IF;

 -- CONTROL may not alter existing references through ROOT RPC.
 v_rejected:=false;
 BEGIN
   PERFORM public.parking_root_incident_dwelling_reference(
     v_a,v_incident,v_dw_b,'CONTROL no autorizado',false,NULL);
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'CONTROL executed ROOT reference operation'; END IF;

 -- ADMIN is staff but cannot preview or apply the ROOT-only relation correction.
 PERFORM set_config('request.jwt.claims',jsonb_build_object(
   'sub','fc010001-0000-4000-8000-000000000004','role','authenticated',
   'iat',floor(extract(epoch from now()))::bigint
 )::text,true);
 IF NOT private.has_community_role(v_a,ARRAY['ADMIN']::text[]) THEN
   RAISE EXCEPTION 'ADMIN fixture role missing';
 END IF;
 v_rejected:=false;
 BEGIN
   PERFORM public.parking_root_incident_dwelling_reference(
     v_a,v_incident,v_dw_b,'ADMIN preview forbidden',false,NULL);
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'ADMIN ROOT preview wrongly authorized'; END IF;
 v_rejected:=false;
 BEGIN
   PERFORM public.parking_root_incident_dwelling_reference(
     v_a,v_incident,v_dw_b,'ADMIN apply forbidden',true,1);
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'ADMIN ROOT apply wrongly authorized'; END IF;
 IF (SELECT count(*) FROM public.incident_dwelling_reference_events WHERE incident_id=v_incident)<>1 THEN
   RAISE EXCEPTION 'ADMIN denial unexpectedly mutated F09 event history';
 END IF;

 -- PROPIETARIO cannot invoke either protected action.
 PERFORM set_config('request.jwt.claims',jsonb_build_object(
   'sub','fc010001-0000-4000-8000-000000000003','role','authenticated',
   'iat',floor(extract(epoch from now()))::bigint
 )::text,true);
 v_rejected:=false;
 BEGIN
   PERFORM public.save_parking_incident_candidates_f09(v_a,v_candidates,NULL);
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'OWNER created incident via F09'; END IF;
 v_rejected:=false;
 BEGIN
   PERFORM public.parking_root_incident_dwelling_reference(
     v_a,v_incident,v_dw_b,'OWNER no autorizado',false,NULL);
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'OWNER executed ROOT operation'; END IF;

 -- ROOT preview / optimistic locking / REPLACE / WITHDRAW.
 PERFORM set_config('request.jwt.claims',jsonb_build_object(
   'sub','fc010001-0000-4000-8000-000000000002','role','authenticated',
   'iat',floor(extract(epoch from now()))::bigint
 )::text,true);
 IF NOT private.is_root() THEN RAISE EXCEPTION 'F09 ROOT fixture not recognized'; END IF;
 v_plan := public.parking_root_incident_dwelling_reference(
   v_a,v_incident,v_dw_b,'Verificación ROOT cambio',false,NULL);
 IF v_plan->>'operation'<>'REPLACE' OR v_plan->>'expectedRevision'<>'1' THEN
   RAISE EXCEPTION 'ROOT preview of REPLACE incorrect: %',v_plan;
 END IF;
 v_rejected:=false;
 BEGIN
   PERFORM public.parking_root_incident_dwelling_reference(
     v_a,v_incident,v_dw_b,'Versión obsoleta bloqueada',true,0);
 EXCEPTION WHEN OTHERS THEN v_rejected:=true;
 END;
 IF NOT v_rejected THEN RAISE EXCEPTION 'ROOT stale revision was accepted'; END IF;
 v_result := public.parking_root_incident_dwelling_reference(
   v_a,v_incident,v_dw_b,'Verificación ROOT cambio',true,1);
 IF v_result->>'applied'<>'true' OR v_result->>'revision'<>'2' THEN
   RAISE EXCEPTION 'ROOT REPLACE was not audited: %',v_result;
 END IF;
 v_plan := public.parking_root_incident_dwelling_reference(
   v_a,v_incident,NULL,'Retirada motivada por ROOT',false,NULL);
 IF v_plan->>'operation'<>'WITHDRAW' OR v_plan->>'expectedRevision'<>'2' THEN
   RAISE EXCEPTION 'ROOT WITHDRAW preview incorrect: %',v_plan;
 END IF;
 v_result := public.parking_root_incident_dwelling_reference(
   v_a,v_incident,NULL,'Retirada motivada por ROOT',true,2);
 IF v_result->>'revision'<>'3' THEN RAISE EXCEPTION 'ROOT WITHDRAW failed'; END IF;
 SELECT count(*) INTO v_count FROM public.incident_dwelling_reference_events WHERE incident_id=v_incident;
 IF v_count<>3 THEN RAISE EXCEPTION 'Expected 3 immutable F09 events, got %',v_count; END IF;
 IF EXISTS(SELECT 1 FROM public.incident_dwelling_references WHERE incident_id=v_incident
  AND (dwelling_id IS NOT NULL OR status<>'withdrawn' OR revision<>3)) THEN
   RAISE EXCEPTION 'ROOT withdrawal retained an active link';
 END IF;
 IF (SELECT dwelling_id FROM public.incidents WHERE id=v_incident) IS NOT NULL THEN
   RAISE EXCEPTION 'ROOT F09 changed incident actual dwelling ownership';
 END IF;
 RAISE NOTICE 'PASS: F09 CONTROL create / reused protection / community boundary / ROOT preview-apply / stale / audit / withdrawal';
END;
$f09_test$;
-- Restore a live informational link to the owner's own dwelling, to verify RLS
-- while the link is ACTIVE (all operations are rolled back by the test runner).
SELECT set_config('request.jwt.claims',jsonb_build_object(
 'sub','fc010001-0000-4000-8000-000000000002',
 'role','authenticated','iat',floor(extract(epoch from now()))::bigint
)::text,true);
DO $f09_active_owner_guard$
DECLARE
 v_incident uuid;
 v_preview jsonb;
 v_result jsonb;
BEGIN
 SELECT id INTO STRICT v_incident FROM public.incidents
 WHERE observed_plate='F09TEST001'
 AND community_id='fc010000-0000-4000-8000-000000000001';
 v_preview := public.parking_root_incident_dwelling_reference(
  'fc010000-0000-4000-8000-000000000001',v_incident,
  'fc010002-0000-4000-8000-000000000001',
  'Comprobar aislamiento RLS activo',false,NULL);
 IF v_preview->>'operation'<>'ADD' OR v_preview->>'expectedRevision'<>'3' THEN
  RAISE EXCEPTION 'F09 ROOT re-add preview failed: %',v_preview;
 END IF;
 v_result := public.parking_root_incident_dwelling_reference(
  'fc010000-0000-4000-8000-000000000001',v_incident,
  'fc010002-0000-4000-8000-000000000001',
  'Comprobar aislamiento RLS activo',true,3);
 IF v_result->>'applied'<>'true' OR v_result->>'revision'<>'4' THEN
  RAISE EXCEPTION 'F09 ROOT re-add apply failed: %',v_result;
 END IF;
 IF NOT EXISTS (SELECT 1 FROM public.incident_dwelling_references
  WHERE incident_id=v_incident
   AND dwelling_id='fc010002-0000-4000-8000-000000000001'
   AND status='suggested' AND revision=4) THEN
  RAISE EXCEPTION 'F09 expected active informational link before owner RLS check';
 END IF;
 IF (SELECT dwelling_id FROM public.incidents WHERE id=v_incident) IS NOT NULL THEN
  RAISE EXCEPTION 'F09 re-add changed historical incident ownership';
 END IF;
END;
$f09_active_owner_guard$;

-- The following checks use an actual PostgreSQL authenticated role and owner JWT.
-- The owner of the ACTIVELY F09-related dwelling must see zero incident rows.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims',jsonb_build_object(
  'sub','fc010001-0000-4000-8000-000000000003',
  'role','authenticated','iat',floor(extract(epoch from now()))::bigint
)::text,true);
DO $f09_owner_rls$
DECLARE
 v_visible int;
BEGIN
 SELECT count(*) INTO v_visible FROM public.incidents
 WHERE community_id='fc010000-0000-4000-8000-000000000001'
   AND observed_plate='F09TEST001';
 IF v_visible<>0 THEN RAISE EXCEPTION 'F09 owner RLS leaked unrelated incident'; END IF;
 IF has_table_privilege('authenticated','public.incident_dwelling_references','SELECT')
   OR has_table_privilege('authenticated','public.incident_dwelling_reference_events','SELECT') THEN
   RAISE EXCEPTION 'F09 association/history direct SELECT exposed to authenticated';
 END IF;
 RAISE NOTICE 'PASS: owner cannot read F09 incident by informative dwelling reference and cannot SELECT F09 tables';
END;
$f09_owner_rls$;
RESET ROLE;
