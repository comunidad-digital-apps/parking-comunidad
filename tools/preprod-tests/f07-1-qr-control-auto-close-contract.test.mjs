import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const sql=read('supabase/migrations/20261223170000_f07_1_qr_control_auto_regularization_guarded.sql');
test('requires authenticated CONTROL, matching QR vehicle, within window',()=>{
 for(const token of ["v_kind='QR'","v_status='AUTORIZADO'","qc.scanned_code=v_value","qc.result='AUTORIZADO'","'CONTROL'=any(cm.roles)","i.vehicle_id=v_vehicle.id","i.type='QR no disponible'","i.created_at < v_scan_time","i.closed_at is null","i.merged_into_incident_id is null","v_matches=1",'INCIDENT_QR_AUTO_REGULARIZED'])assert.ok(sql.includes(token),token);
 assert.match(sql,/v_scan_time <= i.created_at \+ make_interval\(days=>v_days\)/);
 assert.match(sql,/private\.parking_f11_4_historical_close_archive/);
 assert.match(sql,/event_snapshot->'official_document'/);
});
test('OFF until explicitly configured, reuse existing scanner RPC',()=>{
 assert.match(sql,/v_switch='true'/);
 assert.match(sql,/pg_get_functiondef\('public\.resolve_parking_control\(text,text\)'::regprocedure\)/);
 assert.doesNotMatch(sql,/create or replace function/i);
 assert.match(read('assets/js/supabase/settings.js'),/IncidenciaAutoRegularizacionQRActiva/);
});

test('F07.1 UUID selection uses supported PostgreSQL aggregate, without modifying original historical migrations',()=>{
  const patch=read('supabase/migrations/20261223180000_f07_1_qr_unique_uuid_selection.sql');
  assert.match(patch,/count\(\*\),\(array_agg\(i\.id\)\)\[1\]/);
  assert.match(patch,/F07_1_QR_VALID_CONTROL_AUTO_CLOSE/);
  assert.match(patch,/pg_get_functiondef/);
});

test('F07.1 audited closure records have UUID entity_id (not text)',()=>{
  const migration=read('supabase/migrations/20261223181000_f07_1_audit_uuid_type_fix.sql');
  assert.match(migration,/public\.audit_log\.entity_id is UUID/);
  assert.match(migration,/v_closed::text/);
  assert.match(migration,/closed_id::text/);
  assert.match(migration,/execute replace\(def,original_expr,corrected_expr\)/);
});

test('F07.1 audit UUID migration uses PostgreSQL string literals rather than identifiers',()=>{
  const migration=read('supabase/migrations/20261223181000_f07_1_audit_uuid_type_fix.sql');
  assert.equal((migration.match(/\$pattern\$/g)||[]).length,8);
  assert.doesNotMatch(migration,/(?:original_expr|corrected_expr)\s+text\s*:=\s*"/);
});
