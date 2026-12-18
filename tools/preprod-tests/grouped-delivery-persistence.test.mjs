// Offline regression: provider acceptance MUST persist even with SQL NOT NULL
// on next_attempt_at. Real Supabase, Resend, cron and network are never called.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const sql=readFileSync(new URL('../../supabase/migrations/20261208215000_grouped_notification_dispatch.sql',import.meta.url),'utf8');
assert.match(sql,/next_attempt_at\s+timestamptz\s+not\s+null/);
const src=new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url);
const bundle=buildSync({entryPoints:[src.pathname],write:false,bundle:true,
  format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {processGroupedDispatch}=await import('data:text/javascript;base64,'+
  Buffer.from(bundle).toString('base64'));
const uuid=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const cid=uuid(90),iid=uuid(91),did=uuid(92),aid=uuid(93);
const when='2026-12-10T12:00:00.000Z',photoPath=cid+'/pending/test-photo.jpg';
const bytes=Uint8Array.from([255,216,255,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
function fixture({denySent=false,historical=false}={}){
  const eventWhen=historical?'2026-12-02T12:00:00.000Z':when;
  const dispatch={id:did,entity_id:iid,community_id:cid,
    origin:historical?'reviewed_open':'live',event_type:'incident.created',release_state:'approved',
    state:'pending',attempts:0,created_at:historical?'2026-12-11T12:00:01.000Z':'2026-12-10T12:00:01.000Z',
    event_at:eventWhen,type_label:'QR no presentado',state_label:'Abierta',
    owner_user_id:null,event_snapshot:{observed_plate:'1234ABC',infraction_plate:'1234ABC',
      ...(historical?{review_source:'current_open_reconciliation'}:{})},
    next_attempt_at:eventWhen,locked_until:null,provider_message_id:null,sent_at:null};
  const incident={id:iid,community_id:cid,state:'Abierta',created_at:eventWhen,
    type:'QR no presentado',observed_plate:'1234ABC',infraction_plate:'1234ABC',
    responsible_at_event_user_id:null,merged_into_incident_id:null,
    dwelling_id:null,vehicle_id:null,dwelling_attributed_late:false,
    dwelling_attributed_at:null,photo_url:'storage:'+photoPath};
  const data={
    parking_notification_dispatch:[dispatch],incidents:[incident],
    community_members:[{user_id:aid,community_id:cid,state:'Activo',roles:['ADMIN']}],
    profiles:[{user_id:aid,email:'admin@example.invalid',state:'Activo'}],
    file_objects:[{community_id:cid,incident_id:iid,followup_id:null,
      bucket_id:'parking-private',object_path:photoPath,created_at:eventWhen,sha256:null}],
    parking_notification_outbox:[],vehicles:[]
  };
  const writes=[],errors=[],sent=[];
  class Query{
    constructor(table){this.table=table;this.pred=[];this.patch=null;this.n=500;}
    select(){return this;}
    eq(k,v){this.pred.push(x=>x[k]===v);return this;}
    is(k,v){this.pred.push(x=>x[k]===v);return this;}
    in(k,v){this.pred.push(x=>v.includes(x[k]));return this;}
    gte(k,v){this.pred.push(x=>String(x[k]??'')>=v);return this;}
    lt(k,v){this.pred.push(x=>String(x[k]??'')<v);return this;}
    contains(k,v){this.pred.push(x=>Object.entries(v).every(([key,val])=>x[k]?.[key]===val));return this;}
    order(){return this;}
    limit(n){this.n=n;return this;}
    update(patch){this.patch=patch;return this;}
    async perform(single){
      const rows=(data[this.table]||[]).filter(x=>this.pred.every(p=>p(x))).slice(0,this.n);
      if(this.patch){
        writes.push({...this.patch});
        if(this.table==='parking_notification_dispatch'&&
           Object.hasOwn(this.patch,'next_attempt_at')&&this.patch.next_attempt_at===null){
          const error={code:'23502',message:'null value in column next_attempt_at violates not-null constraint'};
          errors.push(error);
          return {data:null,error};
        }
        if(denySent&&this.patch.state==='sent'){
          const error={code:'PGRST999',message:'synthetic post-provider write rejected'};
          errors.push(error);
          return {data:null,error};
        }
        for(const row of rows)Object.assign(row,this.patch);
      }
      return {data:single?(rows[0]?structuredClone(rows[0]):null):structuredClone(rows),error:null};
    }
    then(ok,bad){return this.perform(false).then(ok,bad);}
    maybeSingle(){return this.perform(true);}
  }
  const service={
    from(name){assert.ok(Object.hasOwn(data,name),'unexpected table '+name);return new Query(name);},
    storage:{from(name){
      assert.equal(name,'parking-private');
      return {async download(path){
        assert.equal(path,photoPath);
        const copy=bytes.slice();
        return {data:{arrayBuffer:async()=>copy.buffer},error:null};
      }};
    }}
  };
  const opts={disabled:false,enabled:true,dryRun:false,
    cutoff:'2026-12-08T19:27:09.000Z',newEventsEnabled:false,
    newEventsCutoff:'2026-12-11T11:53:35.246Z',
    approvedDispatchIds:historical?null:did,designatedAdminEmail:'admin@example.invalid',
    reviewedOpenIncidentOrigin:historical?'reviewed_open':'live',
    reviewedOpenIncidentOnly:true,
    reviewedOpenAutoDrain:historical,
    reviewedOpenAutoCommunityId:historical?cid:null,
    requireQuotaForAutomatic:historical,
    weeklyAutoEnabled:false,
    resend:{apiKey:'FAKE-NO-NETWORK',from:'notificaciones@parking.example.invalid'}};
  const providerId='resend-accepted:00000000-0000-4000-8000-000000000001';
  const deps={send:async(mail)=>{sent.push(mail);return providerId;}};
  return {service,opts,deps,dispatch,writes,errors,sent,providerId};
}
test('after accepting a real-looking email, sent write respects NOT NULL without retries',async()=>{
  const f=fixture();
  const result=await processGroupedDispatch(f.service,
    'https://comunidad-digital-apps.github.io/parking-comunidad/',f.opts,f.deps);
  assert.deepEqual(result,{mode:'GROUPED',sent:1,failed:0,blocked:0});
  assert.equal(f.sent.length,1);
  assert.equal(f.dispatch.state,'sent');
  assert.equal(f.dispatch.provider_message_id,f.providerId);
  assert.equal(f.dispatch.attempts,1);
  assert.equal(f.dispatch.next_attempt_at,'2099-12-31T00:00:00.000Z');
  assert.equal(f.errors.length,0);
  assert.ok(f.writes.some(p=>p.state==='sent'));
  assert.ok(!f.writes.some(p=>p.state==='sent'&&p.next_attempt_at===null));
});
test('post-provider SQL error retains a no-retry hold and structured error message',async()=>{
  const f=fixture({denySent:true});
  const result=await processGroupedDispatch(f.service,
    'https://comunidad-digital-apps.github.io/parking-comunidad/',f.opts,f.deps);
  assert.deepEqual(result,{mode:'GROUPED',sent:0,failed:1,blocked:0});
  assert.equal(f.sent.length,1);
  assert.equal(f.dispatch.state,'failed');
  assert.equal(f.dispatch.attempts,1);
  assert.equal(f.dispatch.next_attempt_at,'2099-12-31T00:00:00.000Z');
  assert.match(f.dispatch.last_error,/MANUAL_RECONCILIATION_REQUIRED: GROUPED_SENT_PERSIST_FAILED: PGRST999: synthetic post-provider write rejected/);
  assert.doesNotMatch(f.dispatch.last_error,/\[object Object\]/);
});

test('historical auto-drain requires quota and exact community scope',async()=>{
  const f=fixture({historical:true});
  assert.deepEqual(await processGroupedDispatch(f.service,
    'https://comunidad-digital-apps.github.io/parking-comunidad/',f.opts,f.deps),
    {mode:'RESEND_QUOTA_GUARD_NOT_CONFIGURED',sent:0,failed:0,blocked:0});
  assert.equal(f.sent.length,0);
  f.opts.quotaBudget={reserve:async()=>({allowed:true,reason:'OK',retryAt:when})};
  f.opts.reviewedOpenAutoCommunityId=null;
  assert.equal((await processGroupedDispatch(f.service,
    'https://comunidad-digital-apps.github.io/parking-comunidad/',f.opts,f.deps)).mode,
    'REVIEWED_AUTO_DRAIN_NOT_CONFIGURED');
  assert.equal(f.sent.length,0);
});
test('historical auto-drain remains pending when recipient quota is full',async()=>{
  const f=fixture({historical:true});
  f.opts.quotaBudget={reserve:async(count,priority)=>{
    assert.equal(count,1);
    assert.equal(priority,'historical');
    return {allowed:false,reason:'RESEND_DAILY_QUOTA',
      retryAt:'2026-12-12T00:00:00.000Z'};
  }};
  const result=await processGroupedDispatch(f.service,
    'https://comunidad-digital-apps.github.io/parking-comunidad/',f.opts,f.deps);
  assert.deepEqual(result,{mode:'GROUPED',sent:0,failed:0,blocked:0,quotaDeferred:1});
  assert.equal(f.sent.length,0);
  assert.equal(f.dispatch.state,'pending');
  assert.equal(f.dispatch.attempts,0);
  assert.equal(f.dispatch.next_attempt_at,'2026-12-12T00:00:00.000Z');
  assert.equal(f.dispatch.provider_message_id,null);
});
test('approved reviewed-open auto-drain sends exactly once without an allowlist',async()=>{
  const f=fixture({historical:true});
  f.opts.quotaBudget={reserve:async(count,priority)=>{
    assert.equal(count,1);
    assert.equal(priority,'historical');
    return {allowed:true,reason:'QUOTA_OK',retryAt:when};
  }};
  const first=await processGroupedDispatch(f.service,
    'https://comunidad-digital-apps.github.io/parking-comunidad/',f.opts,f.deps);
  assert.deepEqual(first,{mode:'GROUPED',sent:1,failed:0,blocked:0});
  assert.equal(f.dispatch.state,'sent');
  assert.equal(f.dispatch.provider_message_id,f.providerId);
  assert.equal(f.sent.length,1);
  const second=await processGroupedDispatch(f.service,
    'https://comunidad-digital-apps.github.io/parking-comunidad/',f.opts,f.deps);
  assert.deepEqual(second,{mode:'GROUPED',sent:0,failed:0,blocked:0});
  assert.equal(f.sent.length,1);
});
