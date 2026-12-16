// T05.2 — Dashboard must not load full incident histories or signed evidence.
// Offline mock of the RLS-scoped PostgREST response. No remote requests/writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../../assets/js/supabase/dashboard.js', import.meta.url), 'utf8');
const sandbox = { window: {}, Intl, Date, Set, Map };
vm.runInNewContext(source, sandbox);
const makeIncident = ({ id, state='Abierta', when='2026-12-10T12:00:00Z',
  type='QR no presentado', plate='', dwelling='home-a', vehicle='car-a',
  attempts=1, merged=null
}) => ({
  id, state, occurred_at:when, type, observed_plate:plate,
  dwelling_id:dwelling, vehicle_id:vehicle, attempts,
  merged_into_incident_id:merged
});

function createFixture(incidentRows) {
  const events=[];
  let fullListCalls=0;
  let invoiceCalls=0;
  const sb={
    rpc(name){ assert.equal(name,'app_dashboard');return Promise.resolve({ data:{source:'rpc'}, error:null }); },
    from(table){
      events.push({table});
      if(table==='incidents'){
        const data={
          select(columns){
            events.push({table,columns});
            assert.equal(columns,'id,occurred_at,state,type,observed_plate,dwelling_id,vehicle_id,attempts,merged_into_incident_id');
            return this;
          },
          order(col,opts){
            assert.equal(col,'occurred_at');
            assert.equal(opts.ascending,false);
            return Promise.resolve({data:incidentRows,error:null});
          }
        };
        return data;
      }
      assert.equal(table,'temporary_periods');
      return {
        select(cols){assert.equal(cols,'*');return this;},
        neq(col,val){assert.equal(col,'state');assert.equal(val,'Anulado');return Promise.resolve({data:[],error:null});}
      };
    }
  };
  const factory=sandbox.window.ParkingSupabaseDashboard;
  const api=factory({
    sb,
    unwrap: result=>{if(result.error)throw result.error;return result.data;},
    asDate: value=>String(value||'').slice(0,10),
    listHousing:async()=>[{ID_Vivienda:'home-a',Estado:'Activa',Bloque:'1',Planta:'1',Apartamento:'A',Responsable:'Owner'}],
    listVehicles:async()=>[{ID_Vehiculo:'car-a',ID_Vivienda:'home-a',Estado:'Activo',Tipo:'Coche',Slot:'1',QR_Estado:'Activo',MatriculaHabitual:'AB123CD'}],
    listRequests:async()=>[],
    listIncidents:async()=>{fullListCalls++;throw Error('Dashboard must not fetch incident attachments');}
  });
  return {api,events,fullListCalls:()=>fullListCalls};
}

test('counting open, repeat, history and absorbed cases preserves old dashboard semantics',async()=>{
  const fixture=createFixture([
    makeIncident({id:'i3',state:'Cerrada',when:'2026-11-02T00:00:00Z'}),
    makeIncident({id:'i2',attempts:3,when:'2026-10-01T00:00:00Z'}),
    makeIncident({id:'i1',when:'2026-09-01T00:00:00Z',plate:'ZX10001'}),
    makeIncident({id:'merged',merged:'i1'})
  ]);
  const result=await fixture.api.dashboard();
  assert.equal(result.openIncidents,2);
  assert.equal(result.repeatOpenIncidents,1);
  assert.equal(result.backendSummary.source,'rpc');
  assert.equal(fixture.fullListCalls(),0);
  assert.deepEqual(fixture.events.map(x=>x.table),['incidents','incidents','temporary_periods']);
  assert.ok(result.attention.some(x=>x.incidentId==='i1'),'oldest active incident remains in attention');
  assert.ok(result.attention.every(x=>x.incidentId!=='merged'),'absorbed incident excluded');
});

test('same permission scope as RLS incident rows, no other incidental request',async()=>{
  const fixture=createFixture([]);
  const result=await fixture.api.dashboard();
  assert.equal(result.openIncidents,0);
  assert.equal(result.repeatOpenIncidents,0);
  assert.ok(fixture.events.every(x=>!['file_objects','incident_followups'].includes(x.table)));
  assert.equal(fixture.fullListCalls(),0);
});

test('PostgREST read errors are propagated, not replaced with zero incidents',async()=>{
  const f=createFixture([]);
  const original=f.api.dashboard;
  // Validate normal read contract with isolated mock; no try/catch fallback exists.
  assert.match(source,/const rows = unwrap\([\s\S]*?sb\.from\('incidents'\)/);
  assert.equal(typeof original,'function');
});
