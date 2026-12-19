// F09/F09.1 phase-0 safety contract; no Supabase/database access or writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const admin=read('assets/js/admin/incidents.js');
const adapter=read('assets/js/supabase/incidents.js');
const sql=read('supabase/migrations/20261210204000_root_incident_maintenance.sql');
const design=read('docs/features/F09_F09_1_DWELLING_ASSOCIATION_CONTRACT.md');

test('existing incident dwelling ownership and QR-related dwelling have distinct meanings',()=>{
 assert.match(adapter,/dwelling_id:\s*vehicle\?\.dwelling_id\s*\|\|\s*payload\.ID_Vivienda/);
 assert.match(adapter,/related_dwelling_id:\s*null/);
 assert.match(adapter,/mismatch\.related_dwelling_id\s*=\s*qrVehicle\.dwelling_id/);
 assert.match(adapter,/unknown\.related_dwelling_id\s*=\s*qrVehicle\.dwelling_id/);
 assert.match(design,/incident_dwelling_references/);
 assert.match(design,/PROPIETARIO/);
});
test('ROOT maintenance refuses silent dwelling_id patch (no frontend-only privilege)',()=>{
 const allow=sql.match(/from jsonb_object_keys\(v_patch\)[\s\S]*?where k\.key not in \(([\s\S]*?)\)/);
 assert.ok(allow,'must have SQL allowlist');
 assert.doesNotMatch(allow[1],/'dwelling_id'|'related_dwelling_id'/);
 assert.match(adapter,/ROOT requerido/);
 assert.match(admin,/rootIncidentMaintenancePreview/);
});
test('creation remains unchanged while F09 backend contract is pending',()=>{
 assert.match(admin,/Object\.assign\(data,\{ID_Vivienda:v\.ID_Vivienda\|\|'',ID_Vehiculo:v\.ID_Vehiculo\|\|''\}\)/);
 assert.match(adapter, /f09 \? 'save_parking_incident_candidates_f09' : 'save_parking_incident_candidates'/);
 assert.match(adapter, /const F09_BACKEND_ENABLED = false/);
 assert.doesNotMatch(admin,/name="F09RelatedDwelling"/);
});
