import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const admin=readFileSync('assets/js/admin/incidents.js','utf8');
const api=readFileSync('assets/js/supabase/incidents.js','utf8');
const bundle=readFileSync('assets/js/app.bundle.js','utf8');
function sourceFunction(text,name) {
 const begin=text.indexOf('function '+name+'('),end=text.indexOf('\n}',begin);
 assert.ok(begin>=0 && end>begin,name);
 return new Function(text.slice(begin,end+2)+';return '+name+';')();
}
const eligible=sourceFunction(admin,'parkingVerifiedRegularizationProposals');
const row=(patch={})=>({ID_Incidencia:'valid',Tipo:'Matrícula no registrada',
 Estado:'Abierta',FechaCierre:null,MergedIntoIncidentId:null,
 RegularizacionDisponible:true,...patch});
test('F06.2 requires verified RPC eligibility and open, nonabsorbed unregistered incident',()=>{
 assert.deepEqual(eligible([row()]).map(x=>x.ID_Incidencia),['valid']);
 for(const patch of [{RegularizacionDisponible:false},{RegularizacionDisponible:undefined},
  {RegularizacionDisponible:'true'},{Estado:'Cerrada'},{Tipo:'QR no disponible'},
  {Tipo:'QR no presentado'},{FechaCierre:'2026-12-23'},{MergedIntoIncidentId:'merged'}]){
  assert.deepEqual(eligible([row(patch)]),[],JSON.stringify(patch));
 }
});
test('inbox is ADMIN-only, opt-in and review-only, never an automatic close trigger',()=>{
 const old=admin.slice(admin.indexOf("async function incidents(openId='')"),admin.indexOf('\nfunction incidentTypeFromStatus'));
 assert.ok(old.includes("${hasUiRole('ADMIN')?'<section class=\"card\" id=\"incident-regularization-review\""));
 assert.ok(old.includes("if(!hasUiRole('ADMIN'))return;"));
 assert.ok(old.includes("IncidenciaPlazoPropuestaActiva"));
 assert.ok(old.includes("parkingVerifiedRegularizationProposals(rows)"));
 assert.ok(old.includes("if(row&&parkingVerifiedRegularizationProposals([row]).length===1)detail(row)"));
 const inbox=old.slice(old.indexOf('const renderRegularizationReview='),old.indexOf('const renderSummary='));
 assert.ok(!inbox.includes("call('closeIncident'"));
 assert.ok(!inbox.includes("call('prepareOfficialPdf'"));
 assert.ok(!inbox.includes('sb.rpc('));
});
test('unavailable eligibility must fail closed, never suggest from plate-only frontend guess',()=>{
 assert.ok(api.includes("sb.rpc('incident_can_regularize'"));
 assert.ok(api.includes("item.RegularizacionEstadoConsulta = 'VERIFICADO'"));
 assert.ok(api.includes("item.RegularizacionEstadoConsulta='NO_DISPONIBLE'"));
 assert.ok(api.includes("item.RegularizacionDisponible=false"));
 assert.ok(!api.includes('row.RegularizacionDisponible = !!row.MatriculaRegularizada'));
});
test('PRO bundle includes admin-only review; owner shared view is not modified',()=>{
 assert.ok(bundle.includes('function parkingVerifiedRegularizationProposals(rows=[])'));
 assert.ok(bundle.includes('const renderRegularizationReview=()=>'));
 assert.ok(bundle.includes('const render=()=>{renderRegularizationReview();const list=filtered();'));
 const owner=admin.slice(admin.indexOf('async function ownerSharedIncidents('));
 assert.ok(!owner.includes('incident-regularization-review'));
 assert.ok(!owner.includes('const renderRegularizationReview='));
});
