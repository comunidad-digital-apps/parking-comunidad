import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=file=>fs.readFileSync(new URL('../../'+file,import.meta.url),'utf8');
const admin=read('assets/js/admin/incidents.js');
const api=read('assets/js/supabase/incidents.js');
const router=read('assets/js/supabase/router.js');
const owner=read('assets/js/owner/owner.js');
const css=read('assets/css/app.css');
const html=read('index.html');

test('PRO F09: unavailable QR supports not presented and illegible without rewriting historical category',()=>{
  assert.match(admin,/'QR no disponible':\['QR no presentado','QR ilegible'\]/);
  assert.match(admin,/out\.push\('QR no disponible','QR no corresponde con matrícula'/);
  assert.match(admin,/if\(v\.ID_Vehiculo&&v\.QR_Estado==='Activo'\)out\.push\('QR no disponible'\)/);
  assert.match(api,/'QR no presentado',\s*'QR no disponible'/);
  assert.match(api,/type: 'QR no disponible'/);
  assert.match(api,/type === 'QR no disponible' && !row\.situation/);
  assert.match(api,/\['QR no presentado', 'QR no disponible', 'QR no corresponde con matrícula'\]/);
});
test('PRO F11: ADMIN and ROOT can assign dwelling to any unassigned incident; CONTROL and OWNER cannot',()=>{
  const expr=admin.match(/const canAssignDwelling=r=>([^;]+);/)?.[1];
  assert.ok(expr);
  const can=vm.runInNewContext('(r,state,hasUiRole)=>('+expr+')');
  for(const type of ['QR no disponible','Matrícula no registrada','Otro']){
    const incident={Tipo:type,ID_Vivienda:null,Estado:'Cerrada'};
    assert.equal(can(incident,{user:{IsRoot:true}},()=>false),true);
    assert.equal(can(incident,{user:{IsRoot:false}},v=>v==='ADMIN'),true);
    assert.equal(can(incident,{user:{IsRoot:false}},()=>false),false);
    assert.equal(can({...incident,ID_Vivienda:'home'},{user:{IsRoot:true}},()=>false),false);
  }
  assert.match(api,/parking_assign_unregistered_incident_dwelling/);
  assert.match(api,/ViviendaAtribuidaManualmente: !!row\.dwelling_attributed_manually/);
  assert.match(router,/case 'assignUnregisteredIncidentDwelling'/);
  assert.match(router,/boot\?\.user\?\.CanConfigure !== true/);
  assert.match(admin,/if\(state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)openRootMaintenance\(r\)/);
  assert.match(admin,/const canAssignDwelling=r=>\(state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)&&!r\.ID_Vivienda;/);
  assert.doesNotMatch(admin,/const canAssignDwelling=r=>[^;]+r\.Tipo==='Matrícula no registrada'/);
});
test('PRO: housing title clean and dossier contains own plate, bold type, and situation',()=>{
  const formatter=admin.match(/const incidentHouse=r=>(\{[\s\S]*?\n    \});\n    let groupByHousing/)?.[1];
  assert.ok(formatter);
  const house=vm.runInNewContext('(r)=>'+formatter,{
    housingMap:{home:{display:'Bloque 7, 1 B'}},
    recordHousingLabel:(_r,h)=>h?.display||'Sin vivienda identificada'
  });
  assert.equal(house({ID_Vivienda:'home',ViviendaAtribuidaManualmente:true}),'Bloque 7, 1 B');
  assert.match(admin,/Vivienda atribuida manualmente con posterioridad/);
  const renderer=admin.match(/const dossierIncidentItem=\(r,closed\)=>(\{[^\n]*\});\n    const showDossier/)?.[1];
  assert.ok(renderer);
  const item=vm.runInNewContext('((r,closed)=>'+renderer+')',{
    relationCount:()=>0,lastActivity:()=>'',incidentPlate:r=>r.MatriculaInfraccion,
    shortDateTime:()=> '22/12/2026 10:00',esc:v=>String(v??'')
  });
  const a=item({ID_Incidencia:'a',Tipo:'Estacionamiento o ubicación indebida',Situacion:'Bloquea acceso / vías',MatriculaInfraccion:'7008MSC'},false);
  const b=item({ID_Incidencia:'b',Tipo:'QR no disponible',Situacion:'QR ilegible',MatriculaInfraccion:'84MSTL'},true);
  assert.match(a,/<b>7008MSC<\/b><strong class="incident-dossier-item-type">Estacionamiento o ubicación indebida<\/strong>/);
  assert.match(b,/<b>84MSTL<\/b><strong class="incident-dossier-item-type">QR no disponible<\/strong><span>QR ilegible<\/span>/);
  assert.match(css,/\.incident-dossier-item-title\{[^}]*flex-direction:column/);
  assert.match(css,/\.incident-dossier-item-type\{[^}]*font-size:1rem/);
});
test('PRO: historical owner detail, F11.2 guard and ADMIN/ROOT maintenance are preserved',()=>{
  assert.match(owner,/function ownerIncidentReadonlyHtml\(/);
  assert.match(owner,/function ownerIncidentReadonlyEvidence\(/);
  assert.match(admin,/const openRootMaintenance=\(r\)=>\{\s*if\(!\(state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)\)return/);
  assert.match(admin,/Vinculación lógica/);
  assert.match(admin,/plan\.mergeMode==='linked_dossier'/);
  assert.match(api,/if \(row\.root_merge_retracted_at\) return;/);
  assert.ok(html.includes('pro-f09-f11-dossiers-20261222-v1'));
});
