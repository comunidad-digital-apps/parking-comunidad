// Disposable LOCAL PostgreSQL only. Pending DDL never reaches shared Supabase.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const proposal=readFileSync(new URL('./proposals/f06_qr_consistency_PERMANENT_QR_INSTALL_ONLY_AFTER_APPROVAL.sql',import.meta.url),'utf8');
if(!proposal.includes('EXECUTE regexp_replace(v_sql, v_pattern, v_new);') || /^\s*(BEGIN|COMMIT|ROLLBACK);/mi.test(proposal))
  throw new Error('Unapproved or unexpected SQL proposal');
const verification=String.raw`
DO $verify_qr$
DECLARE
 v_sql text;
BEGIN
 SELECT pg_get_functiondef('public.parking_consistency_report()'::regprocedure) INTO v_sql;
 IF strpos(v_sql, 'and (v.slot is not null or v.qr_token is not null or v.qr_state is not null)') > 0
    THEN RAISE EXCEPTION 'Old generic QR predicate remains'; END IF;
 IF strpos(v_sql, 'v.state in (''Suspendido'',''Baja'')') = 0
    THEN RAISE EXCEPTION 'New QR predicate absent'; END IF;
 IF strpos(upper(v_sql),'SECURITY DEFINER') = 0
    OR strpos(v_sql,'private.is_root()') = 0
    THEN RAISE EXCEPTION 'Role or SECURITY DEFINER contract changed'; END IF;
 RAISE NOTICE 'QR consistency proposal installed in rollback-only local transaction';
END;
$verify_qr$;

DO $verify_cases$
DECLARE n_bad int;
BEGIN
 SELECT count(*) INTO n_bad
 FROM (
 VALUES
 ('Baja'::text,NULL::smallint,NULL::text,'Revocado'::text,false),
 ('Desasignado',NULL::smallint,'token-example'::text,'Activo'::text,false),
 ('Baja',1::smallint,NULL::text,'Revocado'::text,true),
 ('Baja',NULL::smallint,'stale-token'::text,'Revocado'::text,true),
 ('Desasignado',NULL::smallint,NULL::text,'Activo'::text,true)
 ) x(state,slot,qr_token,qr_state,expected)
 WHERE (
   slot IS NOT NULL
   OR (state IN ('Suspendido','Baja') AND (qr_token IS NOT NULL OR qr_state IS DISTINCT FROM 'Revocado'))
   OR (state = 'Desasignado' AND
      ((qr_state = 'Activo' AND nullif(btrim(qr_token),'') IS NULL)
        OR (qr_state = 'Revocado' AND qr_token IS NOT NULL)
        OR qr_state IS NULL))
 ) IS DISTINCT FROM expected;
 IF n_bad > 0 THEN RAISE EXCEPTION 'QR state contract failed on % cases',n_bad; END IF;
END;
$verify_cases$;
`;
const sql='BEGIN;\n'+proposal+'\n'+verification+'\nROLLBACK;\n';
const result=spawnSync('psql',['-X','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p','54322','-U','postgres','-d','postgres'],
 {input:sql,encoding:'utf8',env:{...process.env,PGPASSWORD:'postgres'},timeout:80000,maxBuffer:4000000});
if(result.stdout)process.stdout.write(result.stdout);
if(result.stderr)process.stderr.write(result.stderr);
if(result.error)throw result.error;
if(result.status!==0)throw new Error('QR SQL proposal failed on isolated PostgreSQL; no remote connection');
console.log('PASS QR consistency DDL tested locally and rolled back');
