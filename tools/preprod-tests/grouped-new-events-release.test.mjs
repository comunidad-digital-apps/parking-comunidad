// Offline tests for future-only grouped notification release; NO remote I/O.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const result=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url).pathname],
 write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {processGroupedDispatch}=await import('data:text/javascript;base64,'+Buffer.from(result).toString('base64'));
const baseline='2026-12-08T19:27:09.000Z';
const cutoff='2026-12-12T00:00:00.000Z';
const before='2026-12-11T23:59:59.999Z';
const after='2026-12-12T00:00:00.001Z';
const id=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const row=(n,changes={})=>({
 id:id(n),community_id:id(90),entity_id:id(n+100),
 event_type:'request.created',origin:'live',release_state:'approved',
 state:'pending',attempts:0,created_at:after,event_at:after,
 next_attempt_at:null,locked_until:null,...changes
});
function fixture(rows,overrides={}){
 const data=rows.map(x=>structuredClone(x)),queries=[],mutations=[];
 class Query{
   constructor(table){this.table=table;this.pred=[];this.patch=null;this.n=1000;}
   select(){return this;}
   eq(k,v){queries.push(['eq',k,v]);this.pred.push(x=>x[k]===v);return this;}
   in(k,v){queries.push(['in',k,[...v]]);this.pred.push(x=>v.includes(x[k]));return this;}
   gte(k,v){queries.push(['gte',k,v]);this.pred.push(x=>String(x[k]||'')>=v);return this;}
   order(){return this;}
   limit(n){this.n=n;return this;}
   update(p){this.patch=p;return this;}
   async evaluate(){
     const found=data.filter(x=>this.pred.every(p=>p(x))).slice(0,this.n);
     if(this.patch){for(const x of found){Object.assign(x,this.patch);mutations.push({...this.patch});}}
     return {data:structuredClone(found),error:null};
   }
   then(resolve,reject){return this.evaluate().then(resolve,reject);}
   async maybeSingle(){const r=await this.evaluate();return {data:r.data[0]??null,error:null};}
 }
 const settings={disabled:false,enabled:true,dryRun:true,cutoff:baseline,
   approvedDispatchIds:null,newEventsEnabled:true,newEventsCutoff:cutoff,
   weeklyAutoEnabled:false,resend:{apiKey:'',from:''},...overrides};
 const service={from(name){assert.equal(name,'parking_notification_dispatch','No other table should be touched in these guards');return new Query(name);}};
 let sendCount=0;
 const send=async()=>{sendCount++;throw Error('Network send is forbidden in offline tests');};
 return {settings,data,queries,mutations,send,service,get sends(){return sendCount;}};
}
test('automatic selection defaults OFF; no reviewed allowlist means no reads',async()=>{
 const f=fixture([row(1)],{newEventsEnabled:false});
 const result=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
 assert.equal(result.mode,'GROUPED_BATCH_NOT_CONFIGURED');
 assert.deepEqual(f.queries,[]);assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
});
test('kill switch, grouped disabled and historical cutoff each fail closed without reads',async()=>{
 for(const [changes,mode] of [
   [{disabled:true},'MANUAL_ONLY'],
   [{enabled:false},'GROUPED_NOT_ENABLED'],
   [{cutoff:null},'HISTORICAL_ISOLATION_NOT_CONFIGURED']
 ]){
   const f=fixture([row(1)],changes);
   const out=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
   assert.equal(out.mode,mode);assert.equal(f.queries.length,0);
 }
});
test('missing, malformed and non-forward automatic cutoff never query database',async()=>{
 for(const invalid of [null,'','2026-12-12T00:00:00Z',baseline,'2026-12-08T19:27:08.999Z','garbage']){
   const f=fixture([row(1)],{newEventsCutoff:invalid});
   const out=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
   assert.equal(out.mode,'NEW_EVENTS_CUTOFF_NOT_CONFIGURED');
   assert.deepEqual(f.queries,[]);assert.equal(f.sends,0);
 }
});
test('dry-run only selects genuinely new approved live pending events; never writes',async()=>{
 const f=fixture([
   row(1),row(2,{created_at:before}),row(3,{event_at:before}),
   row(4,{origin:'recovery'}),row(5,{release_state:'held'}),
   row(6,{state:'failed'}),row(7,{state:'sending'}),
   row(8,{event_type:'weekly.report'}),row(9,{event_type:'unsupported'}),
   row(10,{event_type:'incident.created'}),row(11,{event_type:'incident.closed'}),
   row(12,{event_type:'request.resolved'})
 ]);
 const result=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
 assert.deepEqual(result,{mode:'DRY_RUN_NEW_EVENTS',sent:0,failed:0,blocked:4});
 assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
 assert.ok(f.queries.some(q=>q[0]==='gte'&&q[1]==='event_at'&&q[2]===cutoff));
 assert.ok(f.queries.some(q=>q[0]==='gte'&&q[1]==='created_at'&&q[2]===cutoff));
 assert.ok(f.queries.some(q=>q[0]==='eq'&&q[1]==='origin'&&q[2]==='live'));
});
test('weekly reports require another explicit opt-in and both timestamps after cutoff',async()=>{
 const f=fixture([row(1,{event_type:'weekly.report'}),row(2,{event_type:'weekly.report',event_at:before})],
   {weeklyAutoEnabled:true});
 const result=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
 assert.equal(result.mode,'DRY_RUN_NEW_EVENTS');
 assert.equal(result.blocked,1);
 assert.equal(f.mutations.length,0);
});
test('manual reviewed-ID lane remains available without the automatic flag',async()=>{
 const selected=row(1);
 const f=fixture([selected,row(2)],{newEventsEnabled:false,approvedDispatchIds:selected.id});
 const result=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
 assert.equal(result.mode,'DRY_RUN');assert.equal(result.blocked,1);
 assert.ok(f.queries.some(q=>q[0]==='in'&&q[1]==='id'&&q[2].length===1));
});
test('automatic release is NOT widened by a manual allowlist containing an older dispatch',async()=>{
 const f=fixture([row(1,{created_at:before}),row(2)],{approvedDispatchIds:id(1)});
 const result=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
 assert.equal(result.blocked,1);
 assert.equal(f.queries.some(q=>q[1]==='id'),false);
});
test('dry-run false cannot claim an older event or historical recovery',async()=>{
 const f=fixture([row(1,{event_at:before}),row(2,{origin:'recovery'})],{dryRun:false});
 const result=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
 assert.equal(result.mode,'GROUPED');assert.equal(result.sent,0);
 assert.equal(result.failed,0);assert.equal(result.blocked,0);
 assert.equal(f.sends,0);assert.equal(f.mutations.length,0);
});
