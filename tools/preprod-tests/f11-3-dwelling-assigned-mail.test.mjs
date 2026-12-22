import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');

function read(path){
 return fs.readFileSync(new URL('../../'+path,import.meta.url),'utf8');
}
async function fromTS(path){
 const entry=new URL('../../'+path,import.meta.url);
 const content=buildSync({entryPoints:[entry.pathname],write:false,bundle:true,
  format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
 return import('data:text/javascript;base64,'+Buffer.from(content).toString('base64'));
}
const cid='a1100000-0000-4000-8000-000000000001';
const iid='a1100000-0000-4000-8000-000000000002';
const did='a1100000-0000-4000-8000-000000000003';
const ownerId='a1100000-0000-4000-8000-000000000004';
const adminId='a1100000-0000-4000-8000-000000000005';
const dispatchId='a1100000-0000-4000-8000-000000000006';
const incidentAt='2026-12-11T09:00:00.000Z';
const assignedAt='2026-12-22T13:00:00.000Z';
const url='https://comunidad-digital-apps.github.io/parking-comunidad/';
const members=[
 {user_id:ownerId,community_id:cid,email:'propietario@example.invalid',
  profile_state:'Activo',membership_state:'Activo',roles:['PROPIETARIO']},
 {user_id:adminId,community_id:cid,email:'admin@example.invalid',
  profile_state:'Activo',membership_state:'Activo',roles:['ADMIN']}
];
const snapshot={
 original_created_at:incidentAt,infraction_plate:'7008MSC',observed_plate:'7008MSC',
 dwelling_id:did,dwelling_label:'Bloque 7, 1 B',assigned_owner_user_id:ownerId,
 original_photo_url:'storage:'+cid+'/pending/primary.jpg',
 historical_owner_unchanged:true
};
const assignment={
 id:dispatchId,community_id:cid,entity_id:iid,event_type:'incident.dwelling_assigned',
 owner_user_id:ownerId,event_at:assignedAt,type_label:'Matrícula no registrada',
 state_label:'Cerrada',period_start:null,period_end:null,attachment_path:null,
 event_snapshot:snapshot
};
const fields={plate:'7008MSC',observedPlate:'7008MSC',dwelling:'Bloque 7, 1 B',
 createdAt:incidentAt,dwellingVerified:false,dwellingSource:'current'};

test('F11.3 uses EXACT same Resend creation template, original time and new To+CC',async()=>{
 const {makeGroupedEmail}=await fromTS('supabase/functions/parking-notifications/grouped-mail.ts');
 const created=makeGroupedEmail({...assignment,event_type:'incident.created',event_at:incidentAt},
   members,url,fields,'admin@example.invalid');
 const assigned=makeGroupedEmail(assignment,members,url,fields,'admin@example.invalid');
 assert.equal(assigned.template.id,created.template.id);
 assert.deepEqual(assigned.template.variables,created.template.variables);
 assert.equal(assigned.template.variables.INCIDENT_TYPE,'Matrícula no registrada');
 assert.equal(assigned.template.variables.PLATE,'7008MSC');
 assert.equal(assigned.template.variables.DWELLING,'Bloque 7, 1 B');
 assert.equal(assigned.recipient,'propietario@example.invalid');
 assert.deepEqual(assigned.cc,['admin@example.invalid']);
 assert.equal(assigned.outboxId,dispatchId);
 assert.equal(assigned.event.reference,iid);
});

test('same email owner and administrator receives just one delivery',async()=>{
 const {makeGroupedEmail}=await fromTS('supabase/functions/parking-notifications/grouped-mail.ts');
 const same=members.map(member=>({...member,email:'one@example.invalid'}));
 const result=makeGroupedEmail(assignment,same,url,fields,'one@example.invalid');
 assert.equal(result.recipient,'one@example.invalid');
 assert.deepEqual(result.cc,[]);
});

test('F11.3 dispatch consistency denies later changed plates, dwelling and historical facts',async()=>{
 const {incidentDispatchConsistency}=await fromTS('supabase/functions/parking-notifications/incident-dispatch-consistency.ts');
 const incident={
   id:iid,community_id:cid,type:'Matrícula no registrada',
   infraction_plate:'7008MSC',observed_plate:'7008MSC',
   merged_into_incident_id:null,dwelling_id:did,dwelling_attributed_manually:true,
   created_at:incidentAt,photo_url:snapshot.original_photo_url,state:'Cerrada'
 };
 assert.equal(incidentDispatchConsistency(assignment,incident).consistent,true);
 for(const replacement of [
   {dwelling_id:'a1100000-0000-4000-8000-000000000010'},
   {dwelling_attributed_manually:false},
   {infraction_plate:'0000AAA'},
   {created_at:'2026-12-12T10:00:00.000Z'},
   {photo_url:'storage:'+cid+'/pending/changed.jpg'},
   {merged_into_incident_id:'a1100000-0000-4000-8000-000000000008'}
 ]){
   assert.equal(incidentDispatchConsistency(assignment,{...incident,...replacement}).consistent,
     false,'must reject changed attribution identity '+JSON.stringify(replacement));
 }
});

test('F11.3 original JPEG is attached using the incident date, not later assignment date',async()=>{
 const {incidentPhoto}=await fromTS('supabase/functions/parking-notifications/grouped-dispatch-worker.ts');
 const bytes=new Uint8Array(80);
 bytes[0]=0xff;bytes[1]=0xd8;bytes[2]=0xff;bytes[79]=0xd9;
 const path=cid+'/pending/primary.jpg';
 const qb={select(){return this;},eq(){return this;},is(){return this;},
   limit(){return {data:[{object_path:path,created_at:'2026-12-11T09:01:00.000Z',
       sha256:null}],error:null};}};
 const fake={from(name){assert.equal(name,'file_objects');return qb;},
   storage:{from(bucket){assert.equal(bucket,'parking-private');return {
     async download(object){assert.equal(object,path);return {
       error:null,data:new Blob([bytes],{type:'image/jpeg'})
     };}
   };}}};
 const attached=await incidentPhoto(fake,assignment,{photo_url:snapshot.original_photo_url});
 assert.equal(attached.length,1);
 assert.equal(attached[0].content_id,'incident-photo');
 assert.equal(attached[0].content_type,'image/jpeg');
 assert.match(attached[0].filename,/^Incidencia_/);
});

test('F11.3 trigger never sends and Edge mail lane remains independently OFF by default',()=>{
 const sql=read('supabase/migrations/20261222231500_f11_3_incident_dwelling_assigned_notification.sql');
 const worker=read('supabase/functions/parking-notifications/grouped-dispatch-worker.ts');
 const edge=read('supabase/functions/parking-notifications/index.ts');
 const resend=read('supabase/functions/parking-notifications/resend-mail.ts');
 assert.match(sql,/after update of dwelling_id on public\.incidents/);
 assert.match(sql,/new\.dwelling_attributed_manually is true/);
 assert.match(sql,/on conflict\(community_id,event_type,entity_id\) do nothing/);
 assert.match(sql,/'incident\.dwelling_assigned'/);
 assert.match(sql,/case when v_valid_owner then 'approved' else 'held'/);
 assert.doesNotMatch(sql,/net\.http_post|pg_net|supabase_functions\.http_request|resend\.com/i);
 assert.match(worker,/settings\.dwellingAssignedEmailEnabled!==true/);
 assert.match(worker,/settings\.dwellingAssignedEmailEnabled===true/);
 assert.match(worker,/assignmentOwnerStillEligible/);
 assert.match(edge,/PARKING_INCIDENT_DWELLING_ASSIGNED_EMAIL_ENABLED/);
 assert.match(resend,/'incident\.dwelling_assigned':\['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL'\]/);
 assert.match(resend,/'incident\.dwelling_assigned':'Nueva incidencia registrada'/);
});

test('22 December Madrid exceptional replay uses audited exact IDs; defaults to fail closed',()=>{
 const preview=read('tools/f11_3/preview_assigned_2026_12_22_READONLY.sql');
 const script=read('tools/f11_3/queue_assigned_2026_12_22_EXACT_IDS_APPROVAL.sql');
 for(const code of [preview,script]){
   assert.match(code,/2026-12-21 23:00:00\+00/);
   assert.match(code,/2026-12-22 23:00:00\+00/);
   assert.match(code,/INCIDENT_DWELLING_ASSIGNMENT/);
   assert.match(code,/incident\.dwelling_assigned/);
 }
 assert.match(preview,/YA_ENVIADO_NO_REPETIR/);
 assert.match(preview,/LISTO_PARA_PREPARAR_CON_APROBACION/);
 assert.match(script,/v_ids uuid\[\] := array\[\]::uuid\[\]/);
 assert.match(script,/v_expected integer := -1/);
 assert.match(script,/v_expected<1/);
 assert.match(script,/on conflict\(community_id,event_type,entity_id\) do nothing/i);
 assert.match(script,/state_label,event_snapshot,origin,release_state,last_error/);
 assert.match(script,/INCIDENT_DWELLING_NOTICE_REPLAY_QUEUED/);
 assert.doesNotMatch(script,/net\.http_post|pg_net|resend\.com|curl |set_config\([^,]*DRY_RUN/i);
 assert.doesNotMatch(script,/update\s+public\.incidents\s+set|delete\s+from\s+public\.parking_notification_dispatch/i);
});

// Regression: isolate only future F11.3 events, never replay or other mail types.
test('F11.3 independent future-only automatic lane is fail-closed',async()=>{
 const {processGroupedDispatch}=await fromTS('supabase/functions/parking-notifications/grouped-dispatch-worker.ts');
 const newer='2026-12-23T12:00:00.000Z';
 const cutoff='2026-12-23T00:00:00.000Z';
 const rows=[
  {id:dispatchId,origin:'live',event_type:'incident.dwelling_assigned',state:'pending',release_state:'approved',created_at:'2026-12-22T19:34:29.274Z',event_at:assignedAt},
  {id:'a1100000-0000-4000-8000-000000000020',origin:'live',event_type:'incident.closed',state:'pending',release_state:'approved',created_at:newer,event_at:newer},
  {id:'a1100000-0000-4000-8000-000000000021',origin:'live',event_type:'incident.dwelling_assigned',state:'pending',release_state:'approved',created_at:newer,event_at:newer},
  {id:'a1100000-0000-4000-8000-000000000022',origin:'live',event_type:'incident.dwelling_assigned',state:'pending',release_state:'approved',created_at:newer,event_at:assignedAt}
 ];
 class Query{
  constructor(xs){this.xs=xs;}
  eq(k,v){this.xs=this.xs.filter(x=>x[k]===v);return this;}
  in(k,v){this.xs=this.xs.filter(x=>v.includes(x[k]));return this;}
  gte(k,v){this.xs=this.xs.filter(x=>x[k]>=v);return this;}
  order(){return this;}
  limit(n){return {data:this.xs.slice(0,n),error:null};}
 }
 const service={from(name){assert.equal(name,'parking_notification_dispatch');return {select(){return new Query(rows);}};}};
 const base={disabled:false,enabled:true,dryRun:true,cutoff:'2026-12-08T19:27:09.000Z',
  resend:{apiKey:'',from:'',appUrl:url},dwellingAssignedEmailEnabled:true,
  dwellingAutoOnly:true,newEventsEnabled:false,newEventsCutoff:cutoff,
  approvedDispatchIds:dispatchId};
 assert.deepEqual(await processGroupedDispatch(service,url,base),
  {mode:'DRY_RUN_NEW_EVENTS',sent:0,failed:0,blocked:1});
 for(const overrides of [{dwellingAssignedEmailEnabled:false},{newEventsEnabled:true}]){
  assert.equal((await processGroupedDispatch(service,url,{...base,...overrides})).mode,
    'F11_3_AUTO_ISOLATION_NOT_CONFIGURED');
 }
 assert.equal((await processGroupedDispatch(service,url,{...base,newEventsCutoff:null})).mode,
  'NEW_EVENTS_CUTOFF_NOT_CONFIGURED');
 assert.equal((await processGroupedDispatch(service,url,{...base,dryRun:false,requireQuotaForAutomatic:true})).mode,
  'RESEND_QUOTA_GUARD_NOT_CONFIGURED');
});

test('F11.3 dedicated scheduler defaults OFF and only selects assignment events',()=>{
 const edge=read('supabase/functions/parking-notifications/index.ts');
 const worker=read('supabase/functions/parking-notifications/grouped-dispatch-worker.ts');
 assert.match(edge,/PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_ENABLED/);
 assert.match(edge,/PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_NOT_BEFORE/);
 assert.match(edge,/dwellingAutoOnly:true/);
 assert.match(worker,/dwellingOnly\?\['incident\.dwelling_assigned'\]/);
 assert.match(worker,/\.gte\('created_at',liveCutoff\)\.gte\('event_at',liveCutoff\)/);
});
