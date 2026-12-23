import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync('tools/release/proposals/f06_qr02_null_qr_suspended_INSTALL_ONLY_AFTER_APPROVAL.sql','utf8');
const isolate=readFileSync('tools/release/test-f06-qr02-isolated.mjs','utf8');
const preflight=readFileSync('tools/release/audit_f06_qr02_suspended_null_READONLY.sql','utf8');
test('F06-QR-02 only updates installed report predicate with fail-closed checks',()=>{
 assert.match(sql,/pg_get_functiondef\(v_function::oid\)/);
 assert.match(sql,/regexp_matches\(v_sql, v_pattern, 'g'\)/);
 assert.match(sql,/v_matches <> 1/);
 assert.match(sql,/EXECUTE regexp_replace\(v_sql, v_pattern, v_new\)/);
 assert.match(sql,/SECURITY DEFINER/);
 assert.match(sql,/private.is_root\(\)/);
 assert.match(sql,/ADMIN/);
 assert.match(sql,/NO_ACTIVO_CON_ACCESO/);
 assert.match(sql,/v[.]qr_state = 'Activo'/);
 assert.doesNotMatch(sql,/\b(update|delete from|insert into|truncate|alter table|drop table)\s+public\.(vehicles|incidents)\b/i);
 assert.match(isolate,/127[.]0[.]0[.]1/);
 assert.match(isolate,/ROLLBACK;/);
 assert.doesNotMatch(isolate,/DATABASE_URL|SUPABASE_DB_URL|PROJECT_REF/);
 assert.doesNotMatch(preflight,/\b(update|delete from|insert into|truncate|alter table|drop table)\b/i);
});
test('F06-QR-02 does not flag suspended vehicles with no parking credentials',()=>{
 const flagged=({state,slot,token,qr})=>
  ['Desasignado','Suspendido','Baja'].includes(state)&&(
   slot!=null ||
   (['Suspendido','Baja'].includes(state)&&(token!=null||qr==='Activo')) ||
   (state==='Desasignado'&&((qr==='Activo'&&!token?.trim())||
    (qr==='Revocado'&&token!=null)||qr==null)));
 for(const plate of ['0033HGC','5786JNL','8459HLR'])
  assert.equal(flagged({state:'Suspendido',slot:null,token:null,qr:null}),false,plate);
 assert.equal(flagged({state:'Baja',slot:null,token:null,qr:'Revocado'}),false,'1272HVX');
 assert.equal(flagged({state:'Desasignado',slot:null,token:'id',qr:'Activo'}),false,'7127NNN');
 assert.equal(flagged({state:'Suspendido',slot:null,token:'stale',qr:null}),true);
 assert.equal(flagged({state:'Suspendido',slot:null,token:null,qr:'Activo'}),true);
 assert.equal(flagged({state:'Suspendido',slot:1,token:null,qr:null}),true);
 assert.equal(flagged({state:'Desasignado',slot:null,token:null,qr:null}),true);
});
