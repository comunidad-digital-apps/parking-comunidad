import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../../docs/features/F09_F09_1_ISOLATED_BACKEND_PROTOTYPE.sql',import.meta.url),'utf8');

test('isolated F09 SQL cannot persist on execution as submitted',()=>{
 assert.match(sql,/^BEGIN;/m);
 assert.match(sql,/^ROLLBACK;\s*$/m);
 assert.doesNotMatch(sql,/^COMMIT;/m);
});
test('existing incident and ROOT functions are not redefined',()=>{
 assert.doesNotMatch(sql,/CREATE OR REPLACE FUNCTION public\.save_parking_incident_candidates\s*\(/i);
 assert.doesNotMatch(sql,/CREATE OR REPLACE FUNCTION public\.parking_root_incident_maintenance\s*\(/i);
 assert.match(sql,/CREATE OR REPLACE FUNCTION public\.save_parking_incident_candidates_f09\s*\(/i);
 assert.match(sql,/CREATE OR REPLACE FUNCTION public\.parking_root_incident_dwelling_reference\s*\(/i);
});
test('server verifies roles, type, community and source incident',()=>{
 assert.match(sql,/private\.has_community_role/);
 assert.match(sql,/private\.is_root/);
 assert.match(sql,/Matrícula no registrada/);
 assert.match(sql,/v_created\.dwelling_id IS NOT NULL/);
 assert.match(sql,/v_created\.vehicle_id IS NOT NULL/);
 assert.match(sql,/d\.community_id=p_community_id/);
 assert.match(sql,/v_result->>'mode' <> 'CREATED'/);
 assert.match(sql,/jsonb_array_length\(p_candidates\)<>1/);
});
test('state is opaque to owners and change ledger append-only',()=>{
 for (const table of ['incident_dwelling_references','incident_dwelling_reference_events']) {
  assert.match(sql,new RegExp('ALTER TABLE public\\.'+table+' ENABLE ROW LEVEL SECURITY'));
  assert.match(sql,new RegExp('REVOKE ALL ON TABLE public\\.'+table+' FROM PUBLIC, anon, authenticated'));
 }
 assert.match(sql,/BEFORE UPDATE OR DELETE ON public\.incident_dwelling_reference_events/);
 assert.match(sql,/p_expected_revision<>v_revision/);
 assert.match(sql,/FOR UPDATE/);
 assert.doesNotMatch(sql,/FORCE ROW LEVEL SECURITY/);
});
