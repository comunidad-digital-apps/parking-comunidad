// F06-QR-02: only disposable LOCAL Supabase PostgreSQL; both DDL patches
// execute in one BEGIN/ROLLBACK transaction. No remote project access.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const existing=readFileSync(new URL('./proposals/f06_qr_consistency_PERMANENT_QR_INSTALL_ONLY_AFTER_APPROVAL.sql',import.meta.url),'utf8');
const candidate=readFileSync(new URL('./proposals/f06_qr02_null_qr_suspended_INSTALL_ONLY_AFTER_APPROVAL.sql',import.meta.url),'utf8');
for(const script of [existing,candidate]){
 if(/^\s*(BEGIN|COMMIT|ROLLBACK);/mi.test(script) || !script.includes('EXECUTE regexp_replace(v_sql, v_pattern, v_new)'))
  throw new Error('Unexpected SQL proposal');
}
const checks=String.raw`
DO $verify_qr02$
DECLARE
 v_sql text;
 v_old integer;
BEGIN
 SELECT pg_get_functiondef('public.parking_consistency_report()'::regprocedure)
   INTO v_sql;
 SELECT count(*) INTO v_old FROM regexp_matches(
   v_sql,
   'v[.]qr_state[[:space:]]+is[[:space:]]+distinct[[:space:]]+from[[:space:]]*''Revocado''',
   'g');
 IF v_old <> 0 THEN RAISE EXCEPTION 'Old NULL-as-error predicate remains'; END IF;
 IF strpos(v_sql, 'v.qr_state = ''Activo''') = 0 THEN
   RAISE EXCEPTION 'New QR Activo predicate absent';
 END IF;
 IF strpos(upper(v_sql),'SECURITY DEFINER') = 0
    OR strpos(v_sql,'private.is_root()') = 0
    OR strpos(v_sql,'array[''ADMIN'']::text[]') = 0
    OR strpos(v_sql,'NO_ACTIVO_CON_ACCESO') = 0 THEN
    RAISE EXCEPTION 'RBAC or report contract changed';
 END IF;
END;
$verify_qr02$;

DO $case_matrix$
DECLARE n_failed integer;
BEGIN
 SELECT count(*) INTO n_failed FROM (
 VALUES
 ('Suspendido'::text, 'Particular'::text, NULL::smallint, NULL::text, NULL::text, false),
 ('Suspendido', 'Moto', NULL::smallint, NULL::text, NULL::text, false),
 ('Baja', 'Particular', NULL::smallint, NULL::text, 'Revocado'::text, false),
 ('Baja', 'Particular', NULL::smallint, NULL::text, NULL::text, false),
 ('Suspendido', 'Particular', 1::smallint, NULL::text, NULL::text, true),
 ('Suspendido', 'Particular', NULL::smallint, 'token-stale'::text, 'Revocado'::text, true),
 ('Suspendido', 'Particular', NULL::smallint, NULL::text, 'Activo'::text, true),
 ('Desasignado', 'Particular', NULL::smallint, 'token-id'::text, 'Activo'::text, false),
 ('Desasignado', 'Particular', NULL::smallint, NULL::text, NULL::text, true)
 ) s(state,type,slot,qr_token,qr_state,expected)
 WHERE COALESCE((
   slot IS NOT NULL
   OR (state IN ('Suspendido','Baja') AND
      (qr_token IS NOT NULL OR qr_state = 'Activo'))
   OR (state = 'Desasignado' AND
      ((qr_state = 'Activo' AND nullif(btrim(qr_token),'') IS NULL)
        OR (qr_state = 'Revocado' AND qr_token IS NOT NULL)
        OR qr_state IS NULL))
 ), false) IS DISTINCT FROM expected;
 IF n_failed > 0 THEN
   RAISE EXCEPTION 'F06-QR-02 matrix failed for % row(s)',n_failed;
 END IF;
END;
$case_matrix$;
`;
const sql='BEGIN;\n'+existing+'\n'+candidate+'\n'+checks+'\nROLLBACK;\n';
const result=spawnSync('psql',[
 '-X','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p','54322',
 '-U','postgres','-d','postgres'
],{
 input:sql,encoding:'utf8',env:{...process.env,PGPASSWORD:'postgres'},
 maxBuffer:4_000_000,timeout:80_000
});
if(result.stdout) process.stdout.write(result.stdout);
if(result.stderr) process.stderr.write(result.stderr);
if(result.error) throw result.error;
if(result.status!==0) throw new Error('F06-QR-02 failed in local isolated PostgreSQL; no remote SQL executed');
console.log('PASS F06-QR-02 in isolated PostgreSQL with ROLLBACK');
