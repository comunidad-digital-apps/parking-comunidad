import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const advanced=readFileSync('assets/js/admin/advanced.js','utf8');
const bundled=readFileSync('assets/js/app.bundle.js','utf8');
const api=readFileSync('assets/js/supabase/incidents.js','utf8');
test('PRE renders verified proposals in Revisión de datos, not in Incidencias',()=>{
 for(const s of [advanced,bundled]){
  assert.ok(s.includes('function parkingVerifiedRegularizationProposals(rows=[])'));
  assert.ok(s.includes('id="review-regularization"'));
  assert.ok(s.includes("if(!hasUiRole('ADMIN'))throw"));
  assert.ok(s.includes("await call('listIncidentsPayload')"));
  assert.ok(s.includes("go('incidents')"));
  assert.ok(s.includes("r.RegularizacionEstadoConsulta==='VERIFICADO'"));
  assert.ok(!s.includes('id="incident-regularization-review"'));
 }
});
test('PRE eligibility is fail-closed when RPC not available',()=>{
 assert.ok(api.includes("sb.rpc('incident_can_regularize'"));
 assert.ok(api.includes("item.RegularizacionEstadoConsulta = 'VERIFICADO'"));
 assert.ok(api.includes("item.RegularizacionEstadoConsulta='NO_DISPONIBLE'"));
 assert.ok(api.includes('item.RegularizacionDisponible=false'));
});
test('Review panel never calls close, mail or mutation directly',()=>{
 const s=advanced.slice(advanced.indexOf('async function consistencyReviewView()'),advanced.indexOf('function openConsistencyItem('));
 assert.ok(!s.includes("call('closeIncident'"));
 assert.ok(!s.includes("call('prepareOfficialPdf'"));
 assert.ok(!s.includes('sb.rpc('));
});

test('F06.2 review strings use ES/EN translation keys in source and PRE bundle',()=>{
 const i18n=readFileSync('assets/js/i18n.js','utf8');
 assert.equal((i18n.match(/f062Review:\{/g)||[]).length,2);
 assert.equal((bundled.match(/f062Review:\{/g)||[]).length,2);
 assert.ok(bundled.includes(i18n.trimEnd()),'derived frontend bundle contains updated i18n');
 for(const key of ['title','description','count','partialFailure','unavailable','disabled','openCase','noCases']){
  assert.ok(i18n.includes(key+':'), 'translation key must be declared: '+key);
  for(const source of [advanced,bundled])assert.ok(source.includes('f062Review.'+key));
 }
 for(const source of [advanced,bundled]){
  assert.ok(!source.includes('>Propuestas de regularización</h2>'));
  assert.ok(!source.includes("proposals.length+' propuesta(s)"));
 }
});
