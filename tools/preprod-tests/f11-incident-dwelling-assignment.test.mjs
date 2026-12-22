import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const migration=fs.readFileSync(new URL('../../supabase/migrations/20261222120000_f11_assign_unregistered_incident_dwelling.sql',import.meta.url),'utf8');
const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const api=fs.readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
const router=fs.readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8');

test('F11 only assigns an unassigned unregistered incident in the same community',()=>{
  assert.match(migration,/private\.is_root\(\) or private\.has_community_role\(p_community_id,array\['ADMIN'\]::text\[\]\)/);
  assert.match(migration,/v_incident\.type <> 'Matrícula no registrada' or v_incident\.dwelling_id is not null/);
  assert.match(migration,/v_incident\.merged_into_incident_id is not null/);
  assert.doesNotMatch(migration,/v_incident\.vehicle_id is not null/);
  assert.match(migration,/where id=p_incident_id and community_id=p_community_id for update/);
  assert.match(migration,/where id=p_incident_id and community_id=p_community_id and dwelling_id is null/);
  assert.match(migration,/where id=p_dwelling_id and community_id=p_community_id/);
  assert.match(migration,/update public\.incidents set dwelling_id=p_dwelling_id, dwelling_attributed_manually=true/);
  assert.doesNotMatch(migration,/insert into public\.vehicles|update public\.vehicles/i);
  assert.match(migration,/INCIDENT_DWELLING_ASSIGNMENT/);
  assert.match(migration,/new\.dwelling_attributed_late or new\.dwelling_attributed_manually/);
});

test('F11 allows ADMIN and ROOT through UI and client dispatch layers',()=>{
  assert.match(admin,/state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)&&r\.Tipo==='Matrícula no registrada'&&!r\.ID_Vivienda/);
  assert.match(admin,/call\('assignUnregisteredIncidentDwelling'/);
  assert.match(api,/boot\?\.user\?\.CanConfigure !== true/);
  assert.match(api,/parking_assign_unregistered_incident_dwelling/);
  assert.match(router,/case 'assignUnregisteredIncidentDwelling'/);
  assert.match(router,/boot\?\.user\?\.CanConfigure !== true/);
});

test('manual attribution deducts once from dwelling score without changing owner score',()=>{
  const engine=fs.readFileSync(new URL('../../assets/js/compliance.js',import.meta.url),'utf8');
  const context={state:{cache:{}},Date,Math,Number,String,Object,Map,Set};
  const score=vm.runInNewContext(engine+'\nparkingScore',context);
  const now=Date.UTC(2026,11,22);
  const row={ID_Incidencia:'f11',ID_Vivienda:'home',ID_PropietarioAlHecho:'',
    FechaHora:new Date(now-86400000).toISOString(),Estado:'Abierta',Prioridad:'Normal',
    PrioridadInicial:'Normal',Intentos:1,Tipo:'Matrícula no registrada'};
  assert.equal(score([row],{now}).score,97);
  assert.equal(score([row,row],{now}).score,97);
  assert.equal(score([row].filter(item=>item.ID_PropietarioAlHecho==='owner'),{now}).score,100);
});
