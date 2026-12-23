import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const incid=read('assets/js/admin/incidents.js');
const owner=read('assets/js/owner/owner.js');
const bundle=read('assets/js/app.bundle.js');
test('PRO F07.1 proposal never references unbound ownerMode in ADMIN/CONTROL incident view',()=>{
 for(const src of [incid,bundle]){
  assert.ok(src.includes("const deadlineProposal=hasUiRole('ADMIN')&&String(proposalSettings.IncidenciaPlazoPropuestaActiva)==='true'"));
  const adminStart=src.indexOf("async function incidents(openId='')");
  const adminEnd=src.indexOf("\nfunction incidentTypeFromStatus(",adminStart);
  assert.ok(adminStart>=0&&adminEnd>adminStart,'ADMIN view must be separately defined');
  const admin=src.slice(adminStart,adminEnd);
  assert.ok(!admin.includes('const deadlineProposal=!ownerMode'),
    'Original ADMIN/CONTROL entrypoint must not use ownerMode');
  assert.ok(src.includes("async function ownerSharedIncidents(openId='',options={owner:true})"),
    'PRE owner view must be isolated from ADMIN');
  assert.ok(src.includes("const ownerMode=options?.owner===true"),
    'Owner-only view must define the variable it uses');
  assert.ok(src.includes("r.Estado==='Abierta'&&r.Tipo==='QR no disponible'"));
  for(const id of ['2014a6da-6004-4356-ae14-49387033ef93',
    'e4a07773-41f3-4c97-98bf-685db20057cf',
    '82e98a03-9a8f-4a96-bb6f-b3233b769272'])
     assert.ok(src.includes(id),'F11.4 historical exclusion '+id);
 }
});
test('PRO owner incident detail has no orphan async identifier causing runtime ReferenceError',()=>{
 for(const src of [owner,bundle]){
  assert.ok(!/\basync\s*\/\/[^\n]*\n\s*function\s+ownerIncidentReadonlyEvidence/.test(src));
  assert.ok(src.includes('function ownerIncidentReadonlyEvidence(row,label){'));
  assert.ok(src.includes('function ownerIncidentRelatedRows(row,authorizedRows){'));
  assert.ok(src.includes("const row=incs.find(item=>item.ID_Incidencia===detailButton.dataset.incidentId)"));
 }
});
test('PRO existing F11 maintenance select controls and owner privacy remain intact',()=>{
 for(const src of [incid,bundle]){
  assert.ok(src.includes('id="root-maint-situation"'));
  assert.ok(src.includes('id="root-maint-cause"'));
 }
 assert.ok(owner.includes('ownerIncidentReadonlyHtml(row,'));
 assert.ok(owner.includes('ownerIncidentSearchText(r,'));
});
