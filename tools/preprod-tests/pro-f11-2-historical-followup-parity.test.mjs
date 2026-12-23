import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const api=read('assets/js/supabase/incidents.js');
const admin=read('assets/js/admin/incidents.js');
const bundle=read('assets/js/app.bundle.js');
test('F11.2: synthetic retracted followups excluded from active timelines',()=>{
  const text=api.match(/const followupsByIncident = new Map\(\);\s+followupRows\.forEach\(\(row\) => \{([\s\S]*?)\n    \}\);/)?.[1];
  assert.ok(text,'expected listIncidents followup mapping loop');
  assert.match(text,/if \(row\.root_merge_retracted_at\) return;/);
  assert.ok(text.indexOf('if (row.root_merge_retracted_at) return;')<text.indexOf('followupsByIncident.get(key).push('));
  assert.match(api,/\.from\('incident_followups'\)[\s\S]*?\.select\('\*'\)/);
  assert.doesNotMatch(text,/update\(|delete\(|insert\(/);
});
test('F11.2: owner scoping and PDF workflow kept',()=>{
  assert.match(api,/if \(scoped && !dwellingIds.length && !vehicleIds.length\) return \[\];/);
  assert.match(admin,/await call\('prepareOfficialPdf',\{id:r\.ID_Incidencia\}\)/);
});
for (const [name,source] of [['admin',admin],['bundle',bundle]]) {
  test('F11.2 '+name+': mixed-state link is explained only when preview confirms it',()=>{
    assert.match(source,/Abierta \+ Cerrada se vinculan en un único expediente/);
    assert.match(source,/plan\.mergeMode==='linked_dossier'/);
    assert.match(source,/Cada incidencia conserva su propio cierre y seguimiento/);
    assert.match(source,/if\(plan\?\.readOnly!==true\|\|!/);
    assert.match(source,/if\(prompt\(c\.prompt\)!=='APLICAR'\)return/);
    assert.match(source,/\+assignmentHtml\(r\)/);
  });
}
