// Reviewed historical opening release: fully offline fail-closed selection tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const file=new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url);
const bundle=buildSync({entryPoints:[file.pathname],write:false,bundle:true,format:'esm',
  platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {processGroupedDispatch}=await import('data:text/javascript;base64,'+
  Buffer.from(bundle).toString('base64'));
const baseline='2026-12-08T19:27:09.000Z';
const cutoff='2026-12-11T11:53:35.246Z';
const live='2026-12-10T12:00:00.000Z';
const old='2026-12-07T08:00:00.000Z';
const id=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const row=(n,changes={})=>({
  id:id(n),community_id:id(90),entity_id:id(n+100),
  event_type:'incident.created',origin:'live',release_state:'approved',
  state:'pending',attempts:0,created_at:live,event_at:live,
  next_attempt_at:null,locked_until:null,...changes
});
function fixture(rows,settings={}){
  const entries=structuredClone(rows),queries=[],mutations=[];
  class Query{
    constructor(){this.pred=[];this.limitN=1000;}
    select(){return this;}
    eq(k,v){queries.push(['eq',k,v]);this.pred.push(x=>x[k]===v);return this;}
    in(k,v){queries.push(['in',k,[...v]]);this.pred.push(x=>v.includes(x[k]));return this;}
    gte(k,v){queries.push(['gte',k,v]);this.pred.push(x=>String(x[k]??'')>=v);return this;}
    lt(k,v){queries.push(['lt',k,v]);this.pred.push(x=>String(x[k]??'')<v);return this;}
    contains(k,v){queries.push(['contains',k,v]);this.pred.push(x=>x[k]&&Object.entries(v).every(([p,w])=>x[k][p]===w));return this;}
    order(){return this;}
    limit(n){this.limitN=n;return this;}
    update(patch){mutations.push(patch);return this;}
    then(fn){return Promise.resolve(fn({data:entries.filter(x=>this.pred.every(p=>p(x))).slice(0,this.limitN),error:null}));}
  }
  const opts={disabled:false,enabled:true,dryRun:true,cutoff:baseline,
    approvedDispatchIds:rows.map(r=>r.id).join(','),
    newEventsEnabled:false,newEventsCutoff:cutoff,
    reviewedOpenIncidentOrigin:'live',reviewedOpenIncidentOnly:true,weeklyAutoEnabled:true,
    resend:{apiKey:'',from:''},...settings};
  let sends=0;
  const service={from(name){assert.equal(name,'parking_notification_dispatch');return new Query();}};
  return {service,opts,queries,mutations,get sends(){return sends;},
    deps:{send:async()=>{sends++;throw Error('Network forbidden');}}};
}
async function run(f){
  return processGroupedDispatch(f.service,'https://parking.example.invalid/',f.opts,f.deps);
}
test('reviewed lane fails closed without exact IDs or independent valid cutoff',async()=>{
  for(const settings of [
    {approvedDispatchIds:null},
    {newEventsEnabled:true},
    {newEventsCutoff:null},
    {newEventsCutoff:baseline},
    {reviewedOpenIncidentOrigin:'invalid'},
    {reviewedOpenIncidentOrigin:null},
    {reviewedOpenIncidentOrigin:''},
    {reviewedOpenIncidentOnly:false}
  ]){
    const f=fixture([row(1)],settings);
    const out=await run(f);
    assert.ok(out.mode.startsWith('REVIEWED_BACKLOG'));
    assert.equal(f.queries.length,0);assert.equal(f.sends,0);
  }
});
test('reviewed LIVE lane isolates only open-creation records before future cutover',async()=>{
  const selected=row(1);
  const f=fixture([
    selected,
    row(2,{event_type:'incident.closed'}),
    row(3,{event_type:'request.created'}),
    row(4,{origin:'recovery'}),
    row(5,{release_state:'held'}),
    row(6,{state:'sent'}),
    row(7,{state:'failed'}),
    row(8,{created_at:cutoff,event_at:cutoff}),
    row(9,{event_at:old}),
    row(10,{created_at:old}),
    row(11,{event_type:'weekly.report'})
  ]);
  const out=await run(f);
  assert.deepEqual(out,{mode:'DRY_RUN_REVIEWED_BACKLOG',sent:0,failed:0,blocked:1});
  assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
  assert.ok(f.queries.some(q=>q[0]==='lt'&&q[1]==='created_at'&&q[2]===cutoff));
  assert.ok(f.queries.some(q=>q[0]==='eq'&&q[1]==='event_type'&&q[2]==='incident.created'));
});
test('held recovery remains excluded: only explicitly approved historical opening enters',async()=>{
  const f=fixture([
    row(1,{origin:'recovery',release_state:'approved',event_at:old}),
    row(2,{origin:'recovery',release_state:'held',event_at:old}),
    row(3,{origin:'recovery',event_at:live}),
    row(4,{origin:'live',event_at:old}),
    row(5,{origin:'recovery',event_at:'2026-12-06T22:59:59.999Z'}),
    row(6,{origin:'recovery',created_at:cutoff,event_at:old}),
    row(7,{origin:'recovery',state:'obsolete',event_at:old}),
  ],{reviewedOpenIncidentOrigin:'recovery'});
  const out=await run(f);
  assert.deepEqual(out,{mode:'DRY_RUN_REVIEWED_BACKLOG',sent:0,failed:0,blocked:1});
  assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
});
test('no reviewed candidates cannot send even with dryRun=false',async()=>{
  const f=fixture([row(1,{release_state:'held'}),row(2,{state:'sent'})],{dryRun:false});
  const out=await run(f);
  assert.deepEqual(out,{mode:'GROUPED',sent:0,failed:0,blocked:0});
  assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
});

const beforeRecovery='2026-12-02T09:00:00.000Z';
const preparedAfterFutureCutoff='2026-12-11T15:00:00.000Z';
const frozen={review_source:'current_open_reconciliation'};
test('reviewed_open is exact-ID, marker-only and pre-Dec7 despite a later queue timestamp',async()=>{
  const valid=row(1,{origin:'reviewed_open',event_at:beforeRecovery,
    created_at:preparedAfterFutureCutoff,event_snapshot:frozen});
  const f=fixture([
    valid,
    row(2,{origin:'reviewed_open',release_state:'held',event_at:beforeRecovery,
      created_at:preparedAfterFutureCutoff,event_snapshot:frozen}),
    row(3,{origin:'reviewed_open',event_at:beforeRecovery,
      created_at:preparedAfterFutureCutoff,event_snapshot:{}}),
    row(4,{origin:'reviewed_open',event_at:old,
      created_at:preparedAfterFutureCutoff,event_snapshot:frozen}),
    row(5,{origin:'reviewed_open',event_at:beforeRecovery,
      created_at:old,event_snapshot:frozen}),
    row(6,{origin:'live',event_at:beforeRecovery,
      created_at:preparedAfterFutureCutoff,event_snapshot:frozen}),
    row(7,{origin:'reviewed_open',event_type:'request.created',event_at:beforeRecovery,
      created_at:preparedAfterFutureCutoff,event_snapshot:frozen})
  ],{reviewedOpenIncidentOrigin:'reviewed_open'});
  const out=await run(f);
  assert.deepEqual(out,{mode:'DRY_RUN_REVIEWED_BACKLOG',sent:0,failed:0,blocked:1});
  assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
  assert.ok(f.queries.some(q=>q[0]==='contains'&&q[1]==='event_snapshot'&&
    q[2].review_source==='current_open_reconciliation'));
  assert.ok(f.queries.some(q=>q[0]==='lt'&&q[1]==='event_at'&&
    q[2]==='2026-12-06T23:00:00.000Z'));
  assert.equal(f.queries.some(q=>q[0]==='lt'&&q[1]==='created_at'),false);
});
test('reviewed_open without approved provenance never reaches send, even live mode',async()=>{
  const f=fixture([
    row(1,{origin:'reviewed_open',created_at:preparedAfterFutureCutoff,
      event_at:beforeRecovery,event_snapshot:{}}),
    row(2,{origin:'reviewed_open',release_state:'held',
      created_at:preparedAfterFutureCutoff,event_at:beforeRecovery,event_snapshot:frozen})
  ],{reviewedOpenIncidentOrigin:'reviewed_open',dryRun:false});
  assert.deepEqual(await run(f),{mode:'GROUPED',sent:0,failed:0,blocked:0});
  assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
});
