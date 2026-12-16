// T05.1: verify identical owner result with only one vehicles SELECT.
// Isolated VM / fake PostgREST; NO remote Supabase requests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../../assets/js/supabase/owner.js', import.meta.url), 'utf8');
assert.doesNotMatch(source,/\.from\('vehicles'\)[\s\S]*?\.select\('id'\)/,'No secondary vehicles ID request');
assert.match(source,/const periodsPromise = vehicleRowsPromise\.then/);
assert.match(source,/Promise\.all\(\[\s*vehicleRowsPromise,\s*periodsPromise,\s*requestRowsPromise/);

const isolated = {window:{}};
vm.runInNewContext(source, isolated);
const makeRow = (id, dwelling_id, habitual_plate) => ({id, dwelling_id, habitual_plate});
const store = {
  dwellings:[
    {id:'h1',responsible_user_id:'owner-a'},
    {id:'h2',responsible_user_id:'owner-a'},
    {id:'h3',responsible_user_id:'owner-b'}
  ],
  vehicles:[
    makeRow('v1','h1','1111AAA'),makeRow('v2','h2','2222BBB'),
    makeRow('v3','h3','3333CCC')
  ],
  temporary_periods:[
    {id:'t1',vehicle_id:'v1',starts_at:'2026-12-01'},
    {id:'t2',vehicle_id:'v2',starts_at:'2026-12-02'},
    {id:'t3',vehicle_id:'v3',starts_at:'2026-12-03'}
  ],
  requests:[
    {id:'r1',dwelling_id:'h1',requested_at:'2026-12-12'},
    {id:'r2',dwelling_id:'h3',requested_at:'2026-12-10'}
  ]
};

function harness({user='owner-a',vehicles=store.vehicles,incidents=[]}={}){
  const events=[];
  const data={...store,vehicles};
  const sb={from(table){
    assert.ok(Object.hasOwn(data,table),'Unexpected table: '+table);
    const filters=[],orders=[];
    let columns='*';
    const query={
      select(v){columns=v;return this},
      eq(k,v){filters.push(['eq',k,v]);return this},
      in(k,v){filters.push(['in',k,[...v]]);return this},
      order(k){orders.push(k);return this},
      then(onOk,onFail){
        events.push({phase:'start',table,columns,filters:filters.map(x=>[...x])});
        return new Promise(resolve=>setTimeout(()=>{
          let rows=data[table].filter(row=>filters.every(([type,key,value])=>
            type==='eq'?row[key]===value:value.includes(row[key])));
          for(const k of orders.slice().reverse())rows=rows.slice().sort((a,b)=>String(a[k]||'').localeCompare(String(b[k]||'')));
          if(columns!=='*')rows=rows.map(row=>Object.fromEntries(columns.split(',').map(col=>[col,row[col]])));
          events.push({phase:'done',table});
          resolve({data:rows,error:null});
        },table==='vehicles'?12:0)).then(onOk,onFail);
      }
    };
    return query;
  }};
  const listIncidentsCalls={count:0,scope:null};
  const api=isolated.window.ParkingSupabaseOwner({
    sb,unwrap:result=>{if(result.error)throw result.error;return result.data},
    appBootstrap:async()=>({user:{IsRoot:false,ID_Usuario:user}}),
    profilesById:async()=>new Map([['owner-a',{name:'A'}],['owner-b',{name:'B'}]]),
    mapHousing:(row)=>({ID_Vivienda:row.id,ResponsableUserId:row.responsible_user_id}),
    mapVehicle:(row,periods)=>({ID_Vehiculo:row.id,ID_Vivienda:row.dwelling_id,
      Periodos:periods.filter(p=>p.vehicle_id===row.id).map(p=>p.id)}),
    mapRequest:(row)=>({ID_Solicitud:row.id,ID_Vivienda:row.dwelling_id}),
    listIncidents:async(scope)=>{listIncidentsCalls.count++;listIncidentsCalls.scope=scope;return incidents}
  });
  return {api,events,listIncidentsCalls};
}

test('two dwellings: periods and requests mapped, only one vehicles read, no cross-owner records', async()=>{
  const h=harness({incidents:[
    {ID_Incidencia:'inc1',ID_Vivienda:'h1',ID_Vehiculo:''},
    {ID_Incidencia:'inc2',ID_Vivienda:'',ID_Vehiculo:'v2'},
    {ID_Incidencia:'other',ID_Vivienda:'h3',ID_Vehiculo:'v3'}
  ]});
  const result=await h.api.ownerBundle();
  assert.deepEqual(Array.from(result.housing,x=>x.ID_Vivienda),['h1','h2']);
  assert.deepEqual(Array.from(result.vehicles,x=>x.ID_Vehiculo),['v1','v2']);
  assert.deepEqual(Array.from(result.vehicles,x=>[x.ID_Vehiculo,Array.from(x.Periodos)]),
    [['v1',['t1']],['v2',['t2']]]);
  assert.deepEqual(Array.from(result.requests,x=>x.ID_Solicitud),['r1']);
  assert.deepEqual(Array.from(result.incidents,x=>x.ID_Incidencia),['inc1','inc2']);
  assert.equal(h.listIncidentsCalls.count,1);
  assert.deepEqual(Array.from(h.listIncidentsCalls.scope.dwellingIds),['h1','h2']);
  assert.deepEqual(Array.from(h.listIncidentsCalls.scope.vehicleIds),['v1','v2']);
  const vehicleReads=h.events.filter(x=>x.phase==='start'&&x.table==='vehicles');
  assert.equal(vehicleReads.length,1,'one vehicle query instead of two');
  assert.equal(vehicleReads[0].columns,'*');
  assert.deepEqual(Array.from(h.events.find(x=>x.phase==='start'&&x.table==='temporary_periods')
    .filters.find(x=>x[1]==='vehicle_id')[2]),['v1','v2']);
  const requestStart=h.events.findIndex(x=>x.phase==='start'&&x.table==='requests');
  const vehiclesDone=h.events.findIndex(x=>x.phase==='done'&&x.table==='vehicles');
  assert.ok(requestStart<vehiclesDone,'requests must start before vehicle request finishes');
});

test('owner with dwellings but zero vehicles skips empty period query, keeps requests',async()=>{
  const h=harness({vehicles:[],incidents:[{ID_Incidencia:'inc1',ID_Vivienda:'h1'}]});
  const result=await h.api.ownerBundle();
  assert.equal(result.vehicles.length,0);
  assert.deepEqual(Array.from(result.requests,x=>x.ID_Solicitud),['r1']);
  assert.deepEqual(Array.from(result.incidents,x=>x.ID_Incidencia),['inc1']);
  assert.equal(h.events.filter(x=>x.table==='vehicles'&&x.phase==='start').length,1);
  assert.equal(h.events.filter(x=>x.table==='temporary_periods').length,0);
});

test('user without dwellings avoids vehicle, period, request and incident reads',async()=>{
  const h=harness({user:'no-dwellings'});
  const result=await h.api.ownerBundle();
  assert.equal(result.housing.length,0);
  assert.equal(result.vehicles.length,0);
  assert.equal(result.requests.length,0);
  assert.equal(result.incidents.length,0);
  assert.equal(h.events.filter(x=>['vehicles','temporary_periods','requests'].includes(x.table)).length,0);
  assert.equal(h.listIncidentsCalls.count,0);
});

// Privacy boundary: the owner gets the incident and history, but not the
// identities of the staff who created, followed up or closed the case.
test('owner payload removes worker identities and administrative actions while keeping history and PDFs',async()=>{
  const incident={
    ID_Incidencia:'inc-own',ID_Vivienda:'h1',ID_Vehiculo:'v1',
    Usuario:'control@example.invalid',NombreUsuario:'Control Staff',
    UsuarioCierre:'admin@example.invalid',NombreUsuarioCierre:'Admin Staff',
    UltimoQR:'2026-12-15T13:00:00Z',UltimaBusquedaMatricula:'2026-12-15T13:05:00Z',
    UltimoControlError:false,
    ID_PropietarioAlHecho:'past-owner-id',NombrePropietarioAlHecho:'Historic Owner',
    MergedBy:'internal-root-id',
    AccionesDisponibles:['Revocar QR','Suspender vehículo'],
    Estado:'Cerrada',FechaCierre:'2026-12-15T10:00:00Z',
    ComentarioCierre:'Datos corregidos',Foto:'https://example.invalid/photo.jpg',
    Fotos:['https://example.invalid/photo.jpg'],
    Seguimientos:[{
      ID_Seguimiento:'follow-own',Observacion:'',FechaHora:'2026-12-15T09:00:00Z',
      Usuario:'guard@example.invalid',NombreUsuario:'Guard Staff',
      Foto:'https://example.invalid/followup.jpg',
      Fotos:['https://example.invalid/followup.jpg']
    }]
  };
  const h=harness({incidents:[incident]});
  const result=await h.api.ownerBundle();
  assert.equal(result.incidents.length,1);
  const own=result.incidents[0];
  const forbidden=['Usuario','NombreUsuario','UsuarioCierre','NombreUsuarioCierre',
    'NombrePropietarioAlHecho','MergedBy','AccionesDisponibles',
    'UltimoQR','UltimaBusquedaMatricula','UltimoControlError'];
  for(const key of forbidden)assert.equal(Object.hasOwn(own,key),false,
    'Owner response must not include '+key);
  for(const key of ['Usuario','NombreUsuario'])assert.equal(
    Object.hasOwn(own.Seguimientos[0],key),false,'No follow-up author '+key);
  assert.equal(own.ID_Incidencia,'inc-own');
  assert.equal(own.ID_PropietarioAlHecho,'past-owner-id','Keep historical attribution for scoring');
  assert.equal(own.Estado,'Cerrada');
  assert.equal(own.ComentarioCierre,'Datos corregidos');
  assert.equal(own.Fotos[0],'https://example.invalid/photo.jpg');
  assert.equal(own.Seguimientos[0].FechaHora,'2026-12-15T09:00:00Z');
  assert.equal(own.Seguimientos[0].Fotos[0],'https://example.invalid/followup.jpg');
  // The fake ADMIN source was not mutated: its administrative view stays intact.
  assert.equal(incident.NombreUsuario,'Control Staff');
  assert.equal(incident.Seguimientos[0].NombreUsuario,'Guard Staff');
});
