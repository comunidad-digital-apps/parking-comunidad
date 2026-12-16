// Offline integration: a claimed dispatch must be retired on an edited
// incident BEFORE any attachments, recipient resolution or Resend call.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const result=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url).pathname],
 write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {processGroupedDispatch}=await import('data:text/javascript;base64,'+Buffer.from(result).toString('base64'));
const uuid=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const cid=uuid(11),eid=uuid(12),did=uuid(13);
const row=()=>({id:did,entity_id:eid,community_id:cid,origin:'live',
  event_type:'incident.created',type_label:'QR no presentado',
  event_snapshot:{observed_plate:'9153LZW',infraction_plate:'9153LZW'},
  release_state:'approved',state:'pending',attempts:0,
  created_at:'2026-12-11T00:35:00.000Z',event_at:'2026-12-11T00:32:00.000Z',
  next_attempt_at:null,locked_until:null});
const live=()=>({id:eid,community_id:cid,state:'Abierta',
  type:'QR no presentado',observed_plate:'9153LZW',
  infraction_plate:'9153LZW',merged_into_incident_id:null,
  created_at:'2026-12-11T00:32:00.000Z',photo_url:'storage:fixture'});
function fixture(override){
  const tables={parking_notification_dispatch:[row()],incidents:[{...live(),...override}]};
  const touched=[],otherReads=[];
  class Query{
    constructor(name){this.name=name;this.pred=[];this.limitNum=1000;this.changes=null;}
    select(_fields){return this;}
    in(field,values){this.pred.push(x=>values.includes(x[field]));return this;}
    eq(field,value){this.pred.push(x=>x[field]===value);return this;}
    gte(field,value){this.pred.push(x=>x[field]>=value);return this;}
    order(){return this;}
    limit(value){this.limitNum=value;return this;}
    update(values){this.changes=values;return this;}
    async evaluate(){
      otherReads.push(this.name);
      const data=(tables[this.name]||[]).filter(x=>this.pred.every(p=>p(x))).slice(0,this.limitNum);
      if(this.changes){for(const item of data)Object.assign(item,this.changes);
        touched.push({...this.changes});}
      return {data:structuredClone(data),error:null};
    }
    then(resolve,reject){return this.evaluate().then(resolve,reject);}
    async maybeSingle(){const r=await this.evaluate();return {data:r.data[0]??null,error:r.error};}
  }
  const service={
    from(name){assert.ok(Object.hasOwn(tables,name),'Unexpected query '+name);
      return new Query(name);},
    storage:{from(){throw new Error('Storage accessed before rejecting stale incident');}}
  };
  let sendCount=0;
  const settings={disabled:false,enabled:true,dryRun:false,
    cutoff:'2026-12-11T00:00:00.000Z',approvedDispatchIds:did,
    resend:{apiKey:'not-used',from:'not-used'}};
  const send=async()=>{sendCount++;throw Error('Sender must not run')};
  return {service,tables,touched,otherReads,settings,send,
    get sendCount(){return sendCount;}};
}
for(const [title,override,reason] of [
  ['edited type',{type:'Estacionamiento o ubicación indebida'},'INCIDENT_TYPE_CHANGED'],
  ['corrected plate',{observed_plate:'HM269WD'},'INCIDENT_OBSERVED_PLATE_CHANGED'],
  ['absorbed ROOT case',{merged_into_incident_id:uuid(20)},'INCIDENT_MERGED']
]){
  test(title+' is retired without Resend or storage access',async()=>{
    const f=fixture(override);
    const out=await processGroupedDispatch(f.service,'https://parking.example.invalid',f.settings,{send:f.send});
    assert.equal(out.sent,0);
    assert.equal(out.failed,0);
    assert.equal(out.blocked,1);
    assert.equal(f.tables.parking_notification_dispatch[0].state,'obsolete');
    assert.match(f.tables.parking_notification_dispatch[0].last_error,new RegExp(reason));
    assert.equal(f.sendCount,0);
    assert.deepEqual(f.otherReads,['parking_notification_dispatch','parking_notification_dispatch','incidents','parking_notification_dispatch']);
    assert.equal(f.touched.length,2);
  });
}
