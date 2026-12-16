import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync('supabase/migrations/20261211143000_vehicle_qr_permanent_slot_exchange.sql','utf8');
const owner=fs.readFileSync('assets/js/owner/owner.js','utf8');
const admin=fs.readFileSync('assets/js/admin/management.js','utf8');
const guard=fs.readFileSync('supabase/migrations/20261211121500_temporary_plate_registered_any_state.sql','utf8');
test('unassigned preserves QR in trigger and slot RPC',()=>{
 assert.match(sql,/drop trigger if exists vehicles_normalize_state_fields/);
 assert.match(sql,/new.state = 'Desasignado'/);
 assert.match(sql,/slot = null\s+where id = v_occupied\.id/);
 assert.match(sql,/slot = null\s+where id = p_vehicle_id/);
 assert.match(sql,/slot = p_slot\s+where id = v_target\.id/);
});
test('suspended/baja revoke token; replace never transfers QR',()=>{
 assert.match(sql,/new.state in \('Suspendido', 'Baja'\)/);
 assert.match(sql,/new.qr_state := 'Revocado'/);
 assert.match(sql,/Nunca transferir la identidad QR/);
 assert.doesNotMatch(sql,/nullif\(v_old\.qr_token/);
});
test('owner/admin show QR in reserve but not authorization',()=>{
 assert.match(owner,/\['Activo','Desasignado'\]\.includes\(v\.Estado\)/);
 assert.match(admin,/\['Activo','Desasignado'\]\.includes\(v\.Estado\)/);
 assert.match(owner,/solo autoriza estacionar si está Activo con plaza asignada/);
});
test('temporales reject any registered habitual plate even if Baja',()=>{
 assert.match(guard,/independientemente de su estado/);
 assert.match(guard,/v\.normalized_habitual_plate\s*=\s*new\.normalized_temporary_plate/);
});
