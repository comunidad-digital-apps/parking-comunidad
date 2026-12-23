import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const advanced=readFileSync('assets/js/admin/advanced.js','utf8');
const admin=readFileSync('assets/js/admin/incidents.js','utf8');
const api=readFileSync('assets/js/supabase/incidents.js','utf8');
const bundle=readFileSync('assets/js/app.bundle.js','utf8');
function sourceFunction(text,name){
 const begin=text.indexOf('function '+name+'('),end=text.indexOf('\n}',begin);
 assert.ok(begin>=0&&end>begin,name);
 return new Function(text.slice(begin,end+2)+';return '+name+';')();
}
const eligible=sourceFunction(advanced,'parkingVerifiedRegularizationProposals');
const row=(p={})=>({ID_Incidencia:'valid',Tipo:'Matrícula no registrada',Estado:'Abierta',
 FechaCierre:null,MergedIntoIncidentId:null,RegularizacionDisponible:true,
 RegularizacionEstadoConsulta:'VERIFICADO',...p});
test('only backend-confirmed nonabsorbed open matrícula incidents qualify',()=>{
 assert.deepEqual(eligible([row()]).map(r=>r.ID_Incidencia),['valid']);
 for(const patch of [{RegularizacionDisponible:false},{RegularizacionDisponible:'true'},
  {RegularizacionEstadoConsulta:'NO_DISPONIBLE'},{RegularizacionEstadoConsulta:undefined},
  {Estado:'Cerrada'},{Tipo:'QR no disponible'},{Tipo:'QR no presentado'},
  {FechaCierre:'2026-12-23'},{MergedIntoIncidentId:'some-id'}])
  assert.deepEqual(eligible([row(patch)]),[],JSON.stringify(patch));
});
test('review inbox belongs to Administración → Revisión de datos, not Incidencias',()=>{
 assert.ok(advanced.includes('async function consistencyReviewView()'));
 assert.ok(advanced.includes('id="review-regularization"'));
 assert.ok(advanced.includes("if(!hasUiRole('ADMIN'))throw"));
 assert.ok(advanced.includes('IncidenciaPlazoPropuestaActiva'));
 assert.ok(advanced.includes("await call('listIncidentsPayload')"));
 assert.ok(advanced.includes('state.cache.incidentFocus=row.ID_Incidencia'));
 assert.ok(advanced.includes("go('incidents')"));
 assert.ok(!admin.includes('id="incident-regularization-review"'));
 const inbox=advanced.slice(advanced.indexOf('async function consistencyReviewView()'),
 advanced.indexOf('function openConsistencyItem('));
 assert.ok(!inbox.includes("call('closeIncident'"));
 assert.ok(!inbox.includes("call('prepareOfficialPdf'"));
 assert.ok(!inbox.includes('sb.rpc('));
});
test('backend eligibility fails closed when RPC unavailable',()=>{
 assert.ok(api.includes("sb.rpc('incident_can_regularize'"));
 assert.ok(api.includes("item.RegularizacionEstadoConsulta = 'VERIFICADO'"));
 assert.ok(api.includes("item.RegularizacionEstadoConsulta='NO_DISPONIBLE'"));
 assert.ok(api.includes("item.RegularizacionDisponible=false"));
});
test('PRO bundle updated and no OWNER screen exposure',()=>{
 assert.ok(bundle.includes('id="review-regularization"'));
 assert.ok(bundle.includes('function parkingVerifiedRegularizationProposals(rows=[])'));
 assert.ok(!bundle.includes('id="incident-regularization-review"'));
 const owner=admin.slice(admin.indexOf('async function ownerSharedIncidents('));
 assert.ok(!owner.includes('review-regularization'));
});
