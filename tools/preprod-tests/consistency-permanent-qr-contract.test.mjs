import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const migration=readFileSync('tools/release/proposals/f06_qr_consistency_PERMANENT_QR_INSTALL_ONLY_AFTER_APPROVAL.sql','utf8');
const readonly=readFileSync('tools/release/audit_consistency_permanent_qr_READONLY.sql','utf8');

test('F06-QR-01 modifies only the installed consistency RPC under strict guards',()=>{
  assert.match(migration,/pg_get_functiondef\(v_function::oid\)/);
  assert.match(migration,/EXECUTE regexp_replace\(v_sql, v_pattern, v_new\)/);
  assert.match(migration,/v_matches <> 1/);
  assert.match(migration,/Missing parking_consistency_report/);
  assert.match(migration,/predicate differs: refuse automatic replacement/);
  assert.match(migration,/SECURITY DEFINER contract differs/);
  assert.match(migration,/ADMIN\/ROOT authorization contract differs/);
  assert.match(migration,/NO_ACTIVO_CON_ACCESO/);
  assert.match(readFileSync('tools/release/test-consistency-qr-isolated.mjs','utf8'),/ROLLBACK;/);
  assert.doesNotMatch(migration,/\b(update|delete from|insert into|truncate|drop table|alter table)\s+public\.(vehicles|incidents)\b/i);
  assert.doesNotMatch(readonly,/\b(update|delete from|insert into|truncate|drop|alter)\b/i);
});

test('F06-QR-01 distinguishes revoked QR from authorized QR',()=>{
  const flags=({state,slot,token,qr})=>{
    if(!['Desasignado','Suspendido','Baja'].includes(state))return false;
    return slot!=null ||
      (['Suspendido','Baja'].includes(state)&&(token!=null||qr!=='Revocado')) ||
      (state==='Desasignado'&&((qr==='Activo'&&!token?.trim())||
       (qr==='Revocado'&&token!=null)||qr==null));
  };
  assert.equal(flags({state:'Baja',slot:null,token:null,qr:'Revocado'}),false,'1272HVX');
  assert.equal(flags({state:'Desasignado',slot:null,token:'token',qr:'Activo'}),false,'7127NNN');
  assert.equal(flags({state:'Baja',slot:1,token:null,qr:'Revocado'}),true);
  assert.equal(flags({state:'Baja',slot:null,token:'stale',qr:'Revocado'}),true);
  assert.equal(flags({state:'Suspendido',slot:null,token:null,qr:'Activo'}),true);
  assert.equal(flags({state:'Desasignado',slot:2,token:'token',qr:'Activo'}),true);
  assert.equal(flags({state:'Desasignado',slot:null,token:null,qr:'Activo'}),true);
  assert.equal(flags({state:'Desasignado',slot:null,token:null,qr:'Revocado'}),false);
  assert.equal(flags({state:'Desasignado',slot:null,token:null,qr:null}),true);
});
