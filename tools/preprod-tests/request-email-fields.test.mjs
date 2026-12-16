// Read-only request identity fixtures. No remote network, DB or Resend credentials.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const result=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/request-email-fields.ts',import.meta.url).pathname],
  write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {resolveRequestEmailFields}=await import('data:text/javascript;base64,'+
  Buffer.from(result).toString('base64'));
const uuid=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const cid=uuid(4),uid=uuid(5),reqid=uuid(6),dwid=uuid(7);
const source={id:reqid,community_id:cid,dwelling_id:dwid,origin_plate:'1234ABC',
  responsible_at_request_user_id:uid,requested_at:'2026-12-09T12:30:00Z',
  created_at:'2026-12-09T12:30:00Z'};
const dwelling={id:dwid,community_id:cid,display_name:'Bloque 3 - 2 A',
  block:'3',floor:'2',apartment:'A'};
const dispatch={community_id:cid,entity_id:reqid,owner_user_id:uid,
  event_type:'request.created',event_at:'2026-12-09T12:30:00Z'};
function fixture(req={},home=dwelling){
  const events=[],tables={requests:[{...source,...req}],
    dwellings:home?[home]:[]};
  class Query{
    constructor(table){this.table=table;this.pred=[];}
    select(){return this;}
    eq(field,value){this.pred.push(x=>x[field]===value);return this;}
    async maybeSingle(){
      events.push(this.table);
      const found=tables[this.table].filter(x=>this.pred.every(p=>p(x)));
      return {data:found[0]??null,error:null};
    }
  }
  return {service:{from:table=>new Query(table)},events};
}
const members=[{user_id:uid,community_id:cid,email:'owner@example.invalid',
  profile_state:'Activo',membership_state:'Activo',roles:['PROPIETARIO']}];
test('request creation: plate and dwelling mandatory, no current vehicle lookup',async()=>{
  const f=fixture();
  const result=await resolveRequestEmailFields(f.service,dispatch,members,'owner@example.invalid');
  assert.equal(result.plate,'1234ABC');
  assert.equal(result.dwelling,'Bloque 3, 2 A');
  assert.equal(result.dwellingVerified,true);
  assert.equal(result.createdAt,'2026-12-09T12:30:00Z');
  assert.deepEqual(f.events,['requests','dwellings']);
});
test('resolution retains original request plate and original registration timestamp',async()=>{
  const f=fixture();
  const row={...dispatch,event_type:'request.resolved',event_at:'2026-12-10T09:00:00Z'};
  const result=await resolveRequestEmailFields(f.service,row,members,'admin@example.invalid');
  assert.equal(result.plate,'1234ABC');
  assert.equal(result.dwelling,'Bloque 3, 2 A');
  assert.equal(result.createdAt,'2026-12-09T12:30:00Z');
});
test('request with missing plate or dwelling blocks sending, no placeholder permitted',async()=>{
  for(const input of [{origin_plate:null},{origin_plate:' '},{origin_plate:'<script>'}]){
    const f=fixture(input);
    await assert.rejects(resolveRequestEmailFields(f.service,dispatch,members,'owner@example.invalid'),
      /REQUEST_EMAIL_HISTORIC_PLATE_MISSING/);
    assert.deepEqual(f.events,['requests']);
  }
  const f=fixture({dwelling_id:null});
  await assert.rejects(resolveRequestEmailFields(f.service,dispatch,members,'owner@example.invalid'),
    /REQUEST_EMAIL_HISTORIC_DWELLING_MISSING/);
  const x=fixture({},null);
  await assert.rejects(resolveRequestEmailFields(x.service,dispatch,members,'owner@example.invalid'),
    /REQUEST_EMAIL_HISTORIC_DWELLING_MISSING/);
});
test('cannot borrow another community dwelling; original ID must match',async()=>{
  const foreign=fixture({},{...dwelling,community_id:uuid(8)});
  await assert.rejects(resolveRequestEmailFields(foreign.service,dispatch,members,'owner@example.invalid'),
    /REQUEST_EMAIL_HISTORIC_DWELLING_MISSING/);
});
test('closed request created after resolved event is rejected',async()=>{
  const f=fixture({requested_at:'2026-12-11T00:00:00Z'});
  const row={...dispatch,event_type:'request.resolved',event_at:'2026-12-10T00:00:00Z'};
  await assert.rejects(resolveRequestEmailFields(f.service,row,members,'owner@example.invalid'),
    /precedes creation/);
});
