// Standalone reviewed-correction lane: offline selection and email contract.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
async function load(path){
  const file=new URL('../../supabase/functions/parking-notifications/'+path,import.meta.url);
  const output=buildSync({entryPoints:[file.pathname],write:false,bundle:true,
    format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
  return import('data:text/javascript;base64,'+Buffer.from(output).toString('base64'));
}
const {processGroupedDispatch}=await load('grouped-dispatch-worker.ts');
const {makeGroupedEmail}=await load('grouped-mail.ts');
const {validateResendInput}=await load('resend-mail.ts');
const id=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const cid=id(90),cutoff='2026-12-11T11:53:35.246Z',base='2026-12-08T19:27:09.000Z';
const corrected=(n,change={})=>({
  id:id(n),entity_id:id(n+100),community_id:cid,
  event_type:'incident.corrected',origin:'reviewed_correction',
  release_state:'approved',state:'pending',attempts:0,
  created_at:'2026-12-11T15:00:00.000Z',
  event_at:'2026-12-10T12:00:00.000Z',
  event_snapshot:{review_source:'current_open_correction'},
  ...change
});
function fixture(rows,settings={}){
  const reads=[],writes=[];
  class Query{
    constructor(){this.filters=[];}
    select(){return this;}
    eq(k,v){reads.push(['eq',k,v]);this.filters.push(r=>r[k]===v);return this;}
    in(k,v){this.filters.push(r=>v.includes(r[k]));return this;}
    gte(k,v){this.filters.push(r=>String(r[k])>=v);return this;}
    lt(k,v){this.filters.push(r=>String(r[k])<v);return this;}
    contains(k,v){this.filters.push(r=>Object.entries(v).every(([key,val])=>r[k]?.[key]===val));return this;}
    order(){return this;}
    limit(n){this.limitN=n;return this;}
    update(values){writes.push(values);return this;}
    then(fn){return Promise.resolve(fn({data:rows.filter(r=>this.filters.every(f=>f(r)))
      .slice(0,this.limitN||100),error:null}));}
  }
  let sent=0;
  const service={from(name){assert.equal(name,'parking_notification_dispatch');return new Query();}};
  const options={disabled:false,enabled:true,dryRun:true,cutoff:base,
    approvedDispatchIds:id(1),newEventsEnabled:false,newEventsCutoff:cutoff,
    reviewedOpenIncidentOnly:true,reviewedOpenIncidentOrigin:'reviewed_correction',
    resend:{apiKey:'',from:''},...settings};
  return {service,options,reads,writes,get sent(){return sent;},
    deps:{send:async()=>{sent++;throw Error('Network forbidden')}}};
}
test('only approved exact-ID corrected notice passes dry-run selection',async()=>{
  const f=fixture([
    corrected(1),
    corrected(2),
    corrected(1,{event_type:'incident.created'}),
    corrected(1,{origin:'live'}),
    corrected(1,{release_state:'held'}),
    corrected(1,{state:'obsolete'}),
    corrected(1,{event_snapshot:{}}),
    corrected(1,{event_at:'2026-12-07T10:00:00.000Z'})
  ]);
  assert.deepEqual(await processGroupedDispatch(f.service,'unused',f.options,f.deps),
    {mode:'DRY_RUN_REVIEWED_BACKLOG',sent:0,failed:0,blocked:1});
  assert.equal(f.writes.length,0);assert.equal(f.sent,0);
  assert.ok(f.reads.some(q=>q[0]==='eq'&&q[1]==='event_type'&&q[2]==='incident.corrected'));
  assert.ok(f.reads.some(q=>q[0]==='eq'&&q[1]==='origin'&&q[2]==='reviewed_correction'));
});
test('correction never enters unreviewed automatic mode',async()=>{
  const f=fixture([corrected(1)],{reviewedOpenIncidentOnly:false,
    reviewedOpenIncidentOrigin:null,newEventsEnabled:true,approvedDispatchIds:null});
  const result=await processGroupedDispatch(f.service,'unused',f.options,f.deps);
  assert.equal(result.blocked,0);assert.equal(f.sent,0);
});
test('independent origin, ID list and kill switch all fail closed',async()=>{
  for(const settings of [
    {approvedDispatchIds:null},
    {newEventsEnabled:true},
    {reviewedOpenIncidentOrigin:null},
    {reviewedOpenIncidentOnly:false},
    {disabled:true},
    {newEventsCutoff:null},
  ]){
    const f=fixture([corrected(1)],settings);
    const result=await processGroupedDispatch(f.service,'unused',f.options,f.deps);
    assert.ok(result.mode!=='GROUPED');assert.equal(f.reads.length,0);
    assert.equal(f.writes.length,0);assert.equal(f.sent,0);
  }
});
test('correction email uses accurate current plate, owner To/admin CC and explicit subject',()=>{
  const members=[
    {user_id:id(1),community_id:cid,email:'owner@example.net',
      membership_state:'Activo',profile_state:'Activo',roles:['PROPIETARIO']},
    {user_id:id(2),community_id:cid,email:'admin@example.net',
      membership_state:'Activo',profile_state:'Activo',roles:['ADMIN']}
  ];
  const row={...corrected(1),owner_user_id:id(1),
    type_label:'Estacionamiento o ubicación indebida',state_label:'Abierta'};
  const mail=makeGroupedEmail(row,members,
    'https://comunidad-digital-apps.github.io/parking-comunidad/index.html',{
      plate:'HM269WD',observedPlate:'HM269WD',dwelling:'No identificada',
      createdAt:row.event_at,dwellingVerified:false,dwellingSource:'unknown'
    },'admin@example.net');
  assert.equal(mail.recipient,'owner@example.net');
  assert.deepEqual(mail.cc,['admin@example.net']);
  assert.equal(mail.template,undefined);
  assert.equal(mail.event.plate,'HM269WD');
  assert.equal(mail.event.dwelling,'No identificada');
  mail.attachments=[{filename:'Incidencia_Estacionamiento.jpg',
    content:Buffer.from([255,216,255,1,2,3,4,5,6,7,8,9]).toString('base64'),
    content_id:'incident-photo',content_type:'image/jpeg'}];
  const body=validateResendInput(mail,{apiKey:'re_abcdefghijklm',from:'notificaciones@parking-comunidad.cloudns.ph',appUrl:'https://comunidad-digital-apps.github.io/parking-comunidad/'});
  assert.match(body.subject,/datos corregidos/i);
  assert.match(body.html,/HM269WD/);
  assert.match(body.html,/cid:incident-photo/);
  assert.throws(()=>validateResendInput({...mail,template:{id:'incident-notification',
    variables:{}}},{apiKey:'re_abcdefghijklm',from:'notificaciones@parking-comunidad.cloudns.ph',appUrl:'https://comunidad-digital-apps.github.io/parking-comunidad/'}),
    /dedicated rendered/);
});
