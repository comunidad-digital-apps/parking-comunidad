-- Local pgTAP only. Do not execute against shared PRE/PRO.
-- No data writes or test incidents; the no-anchor checks prove which
-- validation fires while avoiding photo uploads and historical changes.
begin;
select plan(11);

select has_function('public','save_parking_incident_followup',
  array['uuid','jsonb','text','text'],
  'follow-up signature is intact');

select ok(
  position('La observación del seguimiento es obligatoria.' in
    pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))=0,
  'observation required guard removed');

select ok(
  position('La fotografía del seguimiento es obligatoria.' in
    pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))>0,
  'photograph required guard remains');

select ok(
  position('La incidencia ya no está abierta o fue absorbida por otro expediente.' in
    pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))>0,
  'absorbed-incident protection remains');

select ok(
  (select prosecdef from pg_proc where oid=
    'public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure),
  'SECURITY DEFINER intact');

select ok(has_function_privilege('authenticated',
  'public.save_parking_incident_followup(uuid,jsonb,text,text)', 'EXECUTE'),
  'authenticated EXECUTE permission intact');

select ok(not has_function_privilege('anon',
  'public.save_parking_incident_followup(uuid,jsonb,text,text)', 'EXECUTE'),
  'anon still cannot execute');

-- pg_proc.proconfig serializes an empty search_path as search_path=""
-- (rather than the literal search_path=). Inspect the effective assigned
-- value, not one particular serialized spelling; reject nonempty paths.
select ok(
  (select exists(
    select 1 from unnest(p.proconfig) as cfg(kv)
    where split_part(kv, '=', 1) = 'search_path'
      and btrim(split_part(kv, '=', 2), ' "') = ''
  )
    from pg_proc p
    where p.oid='public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure),
  'restricted search_path remains installed');

-- Blank observation with a nonempty photo must progress beyond comment/photo
-- validation and fail on the nonexistent anchor. No database rows are written.
select throws_ok(
  $$ select public.save_parking_incident_followup(
    '00000000-0000-4000-8000-000000000000'::uuid,
    '[]'::jsonb,'',
    'storage:offline/no-write-photo.jpg') $$,
  'Incidencia no encontrada.',
  'blank observation with photo passes validation before anchor check');

-- Regardless of the anchor, no photo must fail immediately.
select throws_ok(
  $$ select public.save_parking_incident_followup(
    '00000000-0000-4000-8000-000000000000'::uuid,
    '[]'::jsonb,'',
    '') $$,
  'La fotografía del seguimiento es obligatoria.',
  'photo stays mandatory even with optional text');

select ok(
  position('pg_advisory_xact_lock' in
    pg_get_functiondef('public.save_parking_incident_followup(uuid,jsonb,text,text)'::regprocedure))>0,
  'transaction lock still protects concurrent follow-ups');

select * from finish();
rollback;
