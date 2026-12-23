import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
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

test('F11.2: Control open incidents excludes retracted synthetic followups',()=>{
  const marker='const followupsByIncident = new Map();';
  const first=api.indexOf(marker);
  const second=api.indexOf(marker,first+marker.length);
  assert.ok(first>=0&&second>first,'expected two distinct followup mappings');
  const end=api.indexOf('return activeRows.map(',second);
  assert.ok(end>second,'expected Control open incident mapping boundary');
  const text=api.slice(second,end);
  assert.match(text,/if \(row\.root_merge_retracted_at\) return;/);
  assert.ok(text.indexOf('if (row.root_merge_retracted_at) return;')<text.indexOf('followupsByIncident.get(key).push('));
  assert.doesNotMatch(text,/update\(|delete\(|insert\(/);
});
test('PROPIETARIO: search uses explicit allowed fields, not Object.values',()=>{
  const owner=read('assets/js/owner/owner.js');
  const start=owner.indexOf('function ownerIncidentSearchText(');
  const end=owner.indexOf('async function ownerIncidents()',start);
  assert.ok(start>=0&&end>start,'expected standalone owner search helper');
  assert.ok(!owner.includes('[...Object.values(r),house(r)]'),'broad owner search remains');
  assert.ok(owner.includes('ownerIncidentSearchText(r,house(r)).includes(q)'));
  assert.ok(bundle.includes('function ownerIncidentSearchText('));
  assert.ok(bundle.includes('ownerIncidentSearchText(r,house(r)).includes(q)'));
  const search=vm.runInNewContext(owner.slice(start,end)+'; ownerIncidentSearchText');
  const row={
    ID_Incidencia:'inc-own-id',MatriculaObservada:'1234ABC',Tipo:'QR no presentado',
    Descripcion:'Sin distintivo visible',AccionCierre:'Aviso al propietario',
    NombreUsuario:'CONTROL-SECRET',UsuarioCierre:'ADMIN-SECRET',
    UltimaBusquedaMatricula:'SCAN-SECRET',
    Seguimientos:[{Observacion:'Nueva foto',NombreUsuario:'FOLLOWUP-SECRET'}]
  };
  const visible=search(row,'Bloque 2, 1A');
  for(const allowed of ['1234abc','bloque 2','qr no presentado','sin distintivo','aviso al propietario','nueva foto','inc-own-id']){
    assert.ok(visible.includes(allowed),'missing permitted field: '+allowed);
  }
  for(const hidden of ['control-secret','admin-secret','scan-secret','followup-secret']){
    assert.ok(!visible.includes(hidden),'internal metadata leaked into search: '+hidden);
  }
});
