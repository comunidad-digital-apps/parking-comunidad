// Current-owner portfolio index: score from associated dwellings (including late
// registered plates); never overwrite historical responsibility. No remote calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const housing=fs.readFileSync(new URL('../../assets/js/admin/advanced.js',import.meta.url),'utf8');
const references=fs.readFileSync(new URL('../../assets/js/supabase/reference-data.js',import.meta.url),'utf8');
const migration=fs.readFileSync(new URL('../../supabase/migrations/20261203235000_unregistered_plate_dwelling_attribution.sql',import.meta.url),'utf8');
const engine=fs.readFileSync(new URL('../../assets/js/compliance.js',import.meta.url),'utf8');
const ctx={state:{cache:{}},Date,Math,Number,String,Object,Map,Set};
vm.createContext(ctx);
vm.runInContext(engine+'\nthis.scope=parkingOwnerScoreScope;this.score=parkingScore;',ctx);
const home=(id,owner)=>({ID_Vivienda:id,ResponsableUserId:owner});
const row=(id,h,original='',attempts=1)=>({
  ID_Incidencia:id,ID_Vivienda:h,ID_PropietarioAlHecho:original,
  FechaHora:'2026-12-09T10:00:00Z',Estado:'Abierta',
  Tipo:'Matrícula no registrada',Prioridad:'Normal',PrioridadInicial:'Normal',
  Intentos:attempts
});
const now=Date.parse('2026-12-09T18:00:00Z');
const score=cases=>ctx.score(cases,{now});
test('single dwelling equals owner even when vehicle was registered later',()=>{
  const dwellings=[home('h1','owner-1')];
  const records=[row('a','h1','owner-1'),{
    ...row('late','h1','',5),ViviendaAtribuidaPosteriormente:true
  }];
  const scope=ctx.scope(records[0],records,dwellings,'owner-1');
  assert.equal(scope.ownerId,'owner-1');
  assert.equal(scope.ownerDwellingCount,1);
  assert.equal(scope.aligned,true);
  assert.equal(scope.hasUnknownHistory,true,'historical owner remains unknown');
  assert.equal(scope.owned.length,2,'include late-linked incidents in current portfolio');
  assert.equal(score(scope.home).score,score(scope.owned).score);
  assert.equal(records[1].ID_PropietarioAlHecho,'','do not falsify original responsibility');
});
test('two dwellings combine their incident deductions exactly once',()=>{
  const dwellings=[home('h1','owner-1'),home('h2','owner-1')];
  const records=[row('a','h1','owner-1',2),row('late','h2','',4)];
  const scope=ctx.scope(records[0],records,dwellings,'owner-1');
  assert.equal(scope.ownerDwellingCount,2);
  assert.equal(scope.aligned,false);
  assert.equal(scope.owned.length,2);
  const a=score(records.filter(r=>r.ID_Vivienda==='h1'));
  const b=score(records.filter(r=>r.ID_Vivienda==='h2'));
  assert.equal(score(scope.owned).raw,a.raw+b.raw,
    'portfolio pools unique incidents, not an unexplained arithmetic mean');
  assert.equal(score(scope.owned).score,Math.max(0,100-a.raw-b.raw));
});
test('portfolio follows current dwellings without rewriting historical owner',()=>{
  const historical=row('original','h1','old-owner');
  const late=row('late','h1','');
  const houses=[home('h1','new-owner'),home('h2','new-owner')];
  const scope=ctx.scope(late,[historical,late,row('other','h2','')],houses,'old-owner');
  assert.equal(scope.ownerId,'new-owner');
  assert.equal(scope.owned.length,3);
  assert.equal(historical.ID_PropietarioAlHecho,'old-owner');
});
test('unlinked or ambiguous plate never implies a dwelling or owner score',()=>{
  const scope=ctx.scope(row('unknown','',''),[row('unknown','','')],[home('h1','owner-1')],'owner-1');
  assert.equal(scope.ownerId,'');
  assert.equal(scope.owned.length,0);
  assert.equal(scope.aligned,false);
});
test('UI dossier, housing detail and late-plate migration use portfolio linkage',()=>{
  assert.match(admin,/const currentIncidentOwner=r=>housingMap\[r\.ID_Vivienda\]\?\.ResponsableUserId/);
  assert.match(admin,/groupByOwner\?\(currentIncidentOwner\(r\)/);
  assert.match(admin,/Índice del propietario:/);
  assert.match(housing,/ownerScope\.ownerDwellingCount/);
  assert.match(references,/ownerIncidents: housing && housing.ResponsableUserId/);
  assert.match(references,/h\.ID_Vivienda === incident\.ID_Vivienda/);
  assert.match(migration,/vehicles_attribute_late_incidents/);
  assert.match(migration,/after insert or update of habitual_plate, dwelling_id/);
  assert.match(migration,/plate_match_count <> 1 then return new/);
  assert.match(migration,/i\.dwelling_id is null/);
  assert.match(migration,/new\.responsible_at_event_user_id := old\.responsible_at_event_user_id/);
});
