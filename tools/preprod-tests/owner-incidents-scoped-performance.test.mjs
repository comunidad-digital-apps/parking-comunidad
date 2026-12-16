// T05.2 PRE: owner incident reads must not load other households' incidents,
 // follow-ups or evidence; ADMIN's unscoped list remains unchanged.
 // Offline VM: NO network, remote database, photos, emails or writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const incidentSource = fs.readFileSync(
  new URL('../../assets/js/supabase/incidents.js', import.meta.url), 'utf8'
);
const ownerSource = fs.readFileSync(
  new URL('../../assets/js/supabase/owner.js', import.meta.url), 'utf8'
);
assert.match(ownerSource, /listIncidents\(\{\s*dwellingIds:\s*housingIds,\s*vehicleIds:\s*\[\.\.\.vehicleIds\]/);
assert.match(incidentSource, /async function listIncidents\(scope = null\)/);

const context = {window:{}, PARKING_LAST_SCAN_RPC_ENABLED:false, console};
vm.runInNewContext(incidentSource, context);
const makeIncident = (id, dwelling_id, vehicle_id, occurred_at, extras={}) => ({
  id, dwelling_id, vehicle_id, occurred_at, type:'QR no presentado',
  state:'Abierta', photo_url:`storage:${id}.jpg`,
  observed_plate:'', infraction_plate:'', ...extras
});
const db = {
  incidents:[
    makeIncident('inc-home','home-a',null,'2026-12-10T10:00:00Z'),
    makeIncident('inc-vehicle',null,'vehicle-a','2026-12-09T10:00:00Z'),
    makeIncident('inc-other','home-b','vehicle-b','2026-12-08T10:00:00Z'),
    makeIncident('inc-absorbed','home-a',null,'2026-12-07T10:00:00Z',{merged_into_incident_id:'inc-home'})
  ],
  incident_followups:[
    {id:'follow-home',incident_id:'inc-home',occurred_at:'2026-12-11T09:00:00Z',photo_url:'storage:follow-home.jpg',observation:''},
    {id:'follow-vehicle',incident_id:'inc-vehicle',occurred_at:'2026-12-11T10:00:00Z',photo_url:'storage:follow-vehicle.jpg',observation:'OK'},
    {id:'follow-other',incident_id:'inc-other',occurred_at:'2026-12-11T11:00:00Z',photo_url:'storage:follow-other.jpg',observation:'NO'}
  ],
  file_objects:[
    {incident_id:'inc-home',followup_id:null,object_path:'extra-home.jpg',created_at:'2026-12-11'},
    {incident_id:null,followup_id:'follow-home',object_path:'extra-follow-home.jpg',created_at:'2026-12-11'},
    {incident_id:'inc-vehicle',followup_id:null,object_path:'extra-vehicle.jpg',created_at:'2026-12-11'},
    {incident_id:null,followup_id:'follow-vehicle',object_path:'extra-follow-vehicle.jpg',created_at:'2026-12-11'},
    {incident_id:'inc-other',followup_id:null,object_path:'extra-other.jpg',created_at:'2026-12-11'},
    {incident_id:null,followup_id:'follow-other',object_path:'extra-follow-other.jpg',created_at:'2026-12-11'},
    {incident_id:'inc-absorbed',followup_id:null,object_path:'extra-absorbed.jpg',created_at:'2026-12-11'}
  ]
};

const housing=[
  {ID_Vivienda:'home-a',Bloque:'1',Planta:'1',Apartamento:'A'},
  {ID_Vivienda:'home-b',Bloque:'2',Planta:'2',Apartamento:'B'}
];
const vehicles=[
  {ID_Vehiculo:'vehicle-a',ID_Vivienda:'home-a',MatriculaHabitual:'1111AAA',Tipo:'Particular',Estado:'Activo'},
  {ID_Vehiculo:'vehicle-b',ID_Vivienda:'home-b',MatriculaHabitual:'2222BBB',Tipo:'Particular',Estado:'Activo'}
];

function harness(){
  const calls=[],signed=[];
  let refsCalls=0;
  const sb={from(table){
    assert.ok(Object.hasOwn(db,table), 'Unexpected query table: '+table);
    let columns='*', predicate=()=>true;
    const filters=[],sort=[];
    const query={
      select(v){columns=v;return this;},
      in(key,values){
        const ids=[...values]; filters.push({operator:'in',key,ids});
        const prev=predicate;predicate=row=>prev(row)&&ids.includes(row[key]);
        return this;
      },
      or(value){
        const conditions=[...value.matchAll(/([a-z_]+)\.in\.\(([^)]*)\)/g)]
          .map(([,key,text])=>({key,ids:text.split(',').filter(Boolean)}));
        assert.equal(conditions.length,2,'Only two explicit scoped OR conditions');
        filters.push({operator:'or',conditions});
        const prev=predicate;
        predicate=row=>prev(row)&&conditions.some(c=>c.ids.includes(row[c.key]));
        return this;
      },
      order(key,options){sort.push({key,descending:options?.ascending===false});return this;},
      then(onOk,onFail){
        calls.push({table,columns,filters});
        const promise=Promise.resolve().then(()=>{
          let rows=db[table].filter(predicate);
          for(const {key,descending} of [...sort].reverse()) {
            rows=rows.slice().sort((a,b)=>String(a[key]||'').localeCompare(String(b[key]||''))*(descending?-1:1));
          }
          if(columns!=='*')rows=rows.map(row=>Object.fromEntries(columns.split(',').map(col=>[col,row[col]])));
          return {data:rows,error:null};
        });
        return promise.then(onOk,onFail);
      }
    };
    return query;
  }};
  const refs={
    housing,vehicles,
    profiles:new Map(),
    housingById:new Map(housing.map(h=>[h.ID_Vivienda,h])),
    vehicleById:new Map(vehicles.map(v=>[v.ID_Vehiculo,v]))
  };
  const api=context.window.ParkingSupabaseIncidents({
    sb,
    unwrap:result=>{if(result.error)throw result.error;return result.data;},
    invalidate:()=>{},
    asDate:value=>String(value||'').slice(0,10),
    normalizePlate:value=>String(value||'').toUpperCase().replace(/[^A-Z0-9]/g,''),
    joinedReferenceData:async()=>{refsCalls++;return refs;},
    evidenceUrl:async()=>null,
    evidenceUrls:async paths=>{
      signed.push(...paths);
      return new Map(paths.map(path=>[path,'signed:'+path]));
    },
    registerEvidence:async()=>{throw new Error('No writes in tests');},
    appBootstrap:async()=>({user:{ID_Usuario:'owner-a'}})
  });
  return {api,calls,signed,getRefsCalls:()=>refsCalls};
}

test('owner scope: only matching dwelling/vehicle incidents, follow-ups and evidence',async()=>{
  const h=harness();
  const result=await h.api.listIncidents({dwellingIds:['home-a'],vehicleIds:['vehicle-a']});
  assert.deepEqual(Array.from(result,x=>x.ID_Incidencia),['inc-home','inc-vehicle']);
  assert.deepEqual(Array.from(result[0].Seguimientos,x=>x.ID_Seguimiento),['follow-home']);
  assert.deepEqual(Array.from(result[1].Seguimientos,x=>x.ID_Seguimiento),['follow-vehicle']);
  assert.equal(result[0].Seguimientos[0].Observacion,'','Empty follow-up comment preserved');
  assert.ok(result[0].Fotos.includes('signed:storage:extra-home.jpg'));
  assert.ok(result[0].Seguimientos[0].Fotos.includes('signed:storage:extra-follow-home.jpg'));
  assert.ok(result[1].Fotos.includes('signed:storage:extra-vehicle.jpg'));
  assert.ok(result[1].Seguimientos[0].Fotos.includes('signed:storage:extra-follow-vehicle.jpg'));
  assert.equal(h.calls.filter(c=>c.table==='incidents').length,1);
  assert.equal(h.calls.filter(c=>c.table==='incident_followups').length,1);
  assert.equal(h.calls.filter(c=>c.table==='file_objects').length,1);
  assert.ok(h.calls.every(c=>c.filters.length>0),'Owner must never issue an unbounded table read');
  assert.ok(h.calls.find(c=>c.table==='incidents').filters.some(f=>f.operator==='or'));
  assert.deepEqual(Array.from(h.signed,x=>x).filter(x=>x.includes('other')||x.includes('absorbed')),[]);
});

test('dwelling-only, vehicle-only scopes keep incident attribution without broadening',async()=>{
  const byDwelling=harness(),byVehicle=harness();
  const a=await byDwelling.api.listIncidents({dwellingIds:['home-a'],vehicleIds:[]});
  const b=await byVehicle.api.listIncidents({dwellingIds:[],vehicleIds:['vehicle-a']});
  assert.deepEqual(Array.from(a,x=>x.ID_Incidencia),['inc-home']);
  assert.deepEqual(Array.from(b,x=>x.ID_Incidencia),['inc-vehicle']);
  assert.equal(byDwelling.calls[0].filters[0].key,'dwelling_id');
  assert.equal(byVehicle.calls[0].filters[0].key,'vehicle_id');
});

test('empty scope fails closed; no reads, no signed photo URLs',async()=>{
  const h=harness();
  const result=await h.api.listIncidents({dwellingIds:[],vehicleIds:[]});
  assert.equal(result.length,0);
  assert.equal(h.calls.length,0);
  assert.equal(h.signed.length,0);
  assert.equal(h.getRefsCalls(),0);
});

test('no active incidents for scope skips follow-up/file lookup and signed photos',async()=>{
  const h=harness();
  const result=await h.api.listIncidents({dwellingIds:['absent'],vehicleIds:[]});
  assert.equal(result.length,0);
  assert.deepEqual(h.calls.map(x=>x.table),['incidents']);
  assert.equal(h.signed.length,0);
});

test('unscoped ADMIN/ROOT list preserves original behavior and ordering',async()=>{
  const h=harness();
  const result=await h.api.listIncidents();
  assert.deepEqual(Array.from(result,x=>x.ID_Incidencia),
    ['inc-home','inc-vehicle','inc-other']);
  assert.ok(result[2].Seguimientos[0].Foto.includes('follow-other'));
  assert.ok(h.signed.some(x=>x.includes('extra-other')));
  for(const name of ['incidents','incident_followups','file_objects']){
    assert.equal(h.calls.find(c=>c.table===name)?.filters.length,0,
      name+' should keep original unscoped contract');
  }
});
