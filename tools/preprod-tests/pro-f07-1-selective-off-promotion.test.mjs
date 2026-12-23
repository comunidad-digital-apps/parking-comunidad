import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const settings=read('assets/js/supabase/settings.js');
const advanced=read('assets/js/admin/advanced.js');
const incidents=read('assets/js/admin/incidents.js');
const i18n=read('assets/js/i18n.js');
const bundle=read('assets/js/app.bundle.js');
test('F07.1 PRO settings preserve OFF defaults and 1-90 day validation',()=>{
 for(const key of [
   'IncidenciaPlazoPropuestaActiva','IncidenciaAutoRegularizacionQRActiva',
   'IncidenciaAutoRegularizacionVehiculoActiva','IncidenciaPlazoPropuestaDias'
 ]){
  assert.ok(settings.includes("'"+key+"'"),'settings key: '+key);
  assert.ok(advanced.includes('name="'+key+'"'),'UI control: '+key);
 }
 assert.match(settings,/value < 1 \|\| value > 90/);
 assert.ok(advanced.includes("s.IncidenciaAutoRegularizacionQRActiva||'false'"));
 assert.ok(advanced.includes("s.IncidenciaAutoRegularizacionVehiculoActiva||'false'"));
 assert.ok(advanced.includes('s.IncidenciaPlazoPropuestaDias||7'));
});
test('F07.1 PRO QR proposal is display-only, time-bound, admin-only and protected',()=>{
 for(const text of [incidents,bundle]){
  assert.ok(text.includes("const deadlineProposal=hasUiRole('ADMIN')"));
  const adminStart=text.indexOf("async function incidents(openId='')");
  const adminEnd=text.indexOf("\nfunction incidentTypeFromStatus(",adminStart);
  assert.ok(adminStart>=0&&adminEnd>adminStart);
  assert.ok(!text.slice(adminStart,adminEnd).includes('const deadlineProposal=!ownerMode'));
  assert.ok(text.includes("const ownerMode=options?.owner===true"));
  assert.ok(text.includes('const deadlineProposal=!ownerMode'),
    'Shared PRE owner view may use ownerMode only because it is defined in that scope');
  assert.ok(text.includes("r.Tipo==='QR no disponible'"));
  assert.ok(text.includes('IncidenciaPlazoPropuestaActiva'));
  assert.ok(text.includes('${deadlineNote}${regularizationNote}'));
  for(const id of ['2014a6da-6004-4356-ae14-49387033ef93',
    '82e98a03-9a8f-4a96-bb6f-b3233b769272',
    'e4a07773-41f3-4c97-98bf-685db20057cf'])
    assert.ok(text.includes(id),'protected F11.4 ID');
 }
 assert.doesNotMatch(incidents,/if\(deadlineProposal\).*closeIncident\(/);
});
test('F07.1 localization and critical PRO F11 selectors remain intact',()=>{
 for(const text of [i18n,bundle])
  for(const key of ['qrAutoRegularizationLabel','vehicleAutoRegularizationLabel',
    'deadlineConfigDays','qrWindowTitle'])
    assert.ok(text.includes(key),'missing localization '+key);
 for(const text of [incidents,bundle]){
  assert.ok(text.includes('<select name="Situation" id="root-maint-situation"></select>'));
  assert.ok(text.includes('<select name="Cause" id="root-maint-cause"></select>'));
  assert.ok(text.includes('function incidentRootCorrectionOptionsClient('));
 }
});
