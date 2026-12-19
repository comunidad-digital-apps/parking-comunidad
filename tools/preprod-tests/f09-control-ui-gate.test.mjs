import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const ui=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const api=fs.readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
test('F09 UI and backend remain deliberately disabled',()=>{
 assert.match(ui,/const F09_CONTROL_UI_ENABLED = false/);
 assert.match(api,/const F09_BACKEND_ENABLED = false/);
 assert.match(api,/if \(f09 && !F09_BACKEND_ENABLED\) throw/);
});
test('Control restricts F09 to unregistered plates and clears stale selection',()=>{
 assert.match(ui,/typeSel\.value==='Matrícula no registrada'/);
 assert.match(ui,/if\(!available\)\{select\.value='';reason\.value='';\}/);
 assert.match(ui,/data\.Tipo!=='Matrícula no registrada'/);
 assert.match(ui,/data\.F09Reference=/);
});
test('Existing incident save RPC stays default when F09 is not requested',()=>{
 assert.match(api,/f09 \? 'save_parking_incident_candidates_f09' : 'save_parking_incident_candidates'/);
 assert.match(api,/candidates\.length !== 1/);
});
