// Load the F09 SQL prototype inside the *local Supabase* PostgreSQL from CI.
// Never accepts an address, token or project reference as input.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const prototypePath = new URL('../../docs/features/F09_F09_1_ISOLATED_BACKEND_PROTOTYPE.sql', import.meta.url);
const src = fs.readFileSync(prototypePath, 'utf8');
if (!/^BEGIN;\s*$/m.test(src) || !/^ROLLBACK;\s*$/m.test(src) || /^COMMIT;\s*$/mi.test(src)) {
  throw new Error('F09 prototype must have BEGIN and ROLLBACK, never COMMIT');
}
const checks = String.raw`
-- Ensure installing the prototype has not redefined existing incident RPCs.
DO $guard$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.incident_dwelling_references'::regclass) THEN
   RAISE EXCEPTION 'F09 state table absent';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.incident_dwelling_reference_events'::regclass) THEN
   RAISE EXCEPTION 'F09 event table absent';
 END IF;
 IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.incident_dwelling_references'::regclass) THEN
   RAISE EXCEPTION 'F09 state RLS missing';
 END IF;
 IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.incident_dwelling_reference_events'::regclass) THEN
   RAISE EXCEPTION 'F09 audit RLS missing';
 END IF;
 IF has_table_privilege('authenticated','public.incident_dwelling_references','SELECT')
   OR has_table_privilege('anon','public.incident_dwelling_references','SELECT') THEN
   RAISE EXCEPTION 'F09 state table exposed directly';
 END IF;
 IF has_table_privilege('authenticated','public.incident_dwelling_reference_events','SELECT')
   OR has_table_privilege('anon','public.incident_dwelling_reference_events','SELECT') THEN
   RAISE EXCEPTION 'F09 history exposed directly';
 END IF;
 IF has_function_privilege('anon','public.save_parking_incident_candidates_f09(uuid,jsonb,jsonb)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.save_parking_incident_candidates_f09(uuid,jsonb,jsonb)','EXECUTE') THEN
   RAISE EXCEPTION 'F09 candidate RPC grants invalid';
 END IF;
 IF has_function_privilege('anon','public.parking_root_incident_dwelling_reference(uuid,uuid,uuid,text,boolean,bigint)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.parking_root_incident_dwelling_reference(uuid,uuid,uuid,text,boolean,bigint)','EXECUTE') THEN
   RAISE EXCEPTION 'F09 ROOT RPC grants invalid';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_trigger
   WHERE tgrelid='public.incident_dwelling_reference_events'::regclass
   AND tgname='f09_events_no_update_or_delete' AND NOT tgisinternal) THEN
   RAISE EXCEPTION 'F09 append-only guard absent';
 END IF;
 IF EXISTS (SELECT 1 FROM pg_policies
   WHERE schemaname='public' AND tablename IN ('incident_dwelling_references','incident_dwelling_reference_events')) THEN
   RAISE EXCEPTION 'Unexpected F09 direct RLS policies';
 END IF;
 IF EXISTS (
   SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   JOIN _f09_prior_functions old ON old.schema_name=n.nspname AND old.function_name=p.proname
   WHERE old.definition<>pg_get_functiondef(p.oid)
 ) THEN
   RAISE EXCEPTION 'Existing incident RPC definitions were changed';
 END IF;
 RAISE NOTICE 'F09 isolated schema/grants/RPC preservation checks passed';
END;
$guard$;
`;
const prefix=String.raw`BEGIN;
CREATE TEMP TABLE _f09_prior_functions ON COMMIT DROP AS
SELECT n.nspname::text AS schema_name,p.proname::text AS function_name,
       pg_get_functiondef(p.oid) AS definition
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE (n.nspname='public' AND p.proname IN ('save_parking_incident_candidates','parking_root_incident_maintenance'))
   OR (n.nspname='private' AND p.proname='insert_parking_incident_candidate');
`;
const body=src.replace(/^BEGIN;\s*$/m, '').replace(/^ROLLBACK;\s*$/m,'');
const behavior=fs.readFileSync(new URL('./isolated-functional.sql',import.meta.url),'utf8');
const sql=prefix+body+'\n'+checks+'\n'+behavior+'\nROLLBACK;\n';
const result=spawnSync('psql',[
  '-X','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p','54322','-U','postgres','-d','postgres'
],{input:sql,encoding:'utf8',env:{...process.env,PGPASSWORD:'postgres'},timeout:120_000,maxBuffer:4_000_000});
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) throw result.error;
if (result.status!==0) throw new Error('F09 isolated SQL prototype failed; no shared DB was accessed');
console.log('PASS: F09 isolated PostgreSQL SQL prototype; transaction rolled back');
