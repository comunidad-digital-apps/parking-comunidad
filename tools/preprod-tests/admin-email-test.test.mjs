// ADMIN manual email lane: fixture only. Never uses remote data or provider.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const result=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/admin-mail-test.ts',import.meta.url).pathname],
  write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {listAdminMailCandidates,previewAdminMailTest,previewSyntheticRequestEmail,
  previewSyntheticIncidentEmail,sendAdminMailTest,authorizeAdminMailTestAccess}=await import(
  'data:text/javascript;base64,'+Buffer.from(result).toString('base64')
);
const uuid=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const cid=uuid(11),eid=uuid(12),did=uuid(10),owner=uuid(1),admin=uuid(2),other=uuid(3);
const eventAt='2026-12-09T12:00:00.000Z',photoPath=cid+'/pending/initial-photo.jpg';
const currentHome='Bloque 3, 2 A';
const bytes=new Uint8Array([255,216,255,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]);
const row={id:did,entity_id:eid,community_id:cid,owner_user_id:owner,
  event_type:'incident.created',event_at:eventAt,created_at:'2026-12-09T12:00:02.000Z',
  type_label:'QR no presentado',state_label:'Abierta',origin:'live',
  release_state:'approved',state:'pending',attempts:0,period_start:null,period_end:null,attachment_path:null,
  event_snapshot:{observed_plate:'1234ABC',infraction_plate:'1234ABC'}};
const member=[
  {user_id:owner,community_id:cid,state:'Activo',roles:['PROPIETARIO']},
  {user_id:admin,community_id:cid,state:'Activo',roles:['ADMIN']},
  {user_id:other,community_id:cid,state:'Activo',roles:['ADMIN']}
];
const profiles=[
  {user_id:owner,email:'owner@example.invalid',state:'Activo'},
  {user_id:admin,email:'admin@example.invalid',state:'Activo'},
  {user_id:other,email:'another-admin@example.invalid',state:'Activo'}
];
const originalFile={object_path:photoPath,created_at:'2026-12-09T12:00:00.500Z',sha256:null,
  bucket_id:'parking-private',community_id:cid,incident_id:eid,followup_id:null};
const app='https://comunidad-digital-apps.github.io/parking-comunidad/index.html';
const safeEnv={
  PARKING_TEST_MAIL_ENABLED:'true',OPERATIONAL_EMAILS_DISABLED:'true',
  PARKING_EMAIL_DRY_RUN:'true',PARKING_GROUPED_EMAIL_ENABLED:'false',
  PARKING_GROUPED_ADMIN_EMAIL:'admin@example.invalid',
  PARKING_TEST_MAIL_LINKS_VERIFIED:'true',PARKING_TEST_MAIL_ALLOWED_ROOT_ID:admin,
  PARKING_TEST_MAIL_ALLOWED_EMAIL:'admin@example.invalid',
  PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS:did
};
const mailConfig={apiKey:'re_synthetic_not_real_key',from:'notificaciones@parking-comunidad.cloudns.ph'};
function fixture({dispatch={},incident={},request={},vehicles=[],additionalDispatches=[],files,completePdf=false,photoBytes=bytes}={}){
  const tables={
    parking_notification_dispatch:[{...row,...dispatch},...additionalDispatches],
    incidents:[{id:eid,community_id:cid,state:'Abierta',photo_url:'storage:'+photoPath,
      created_at:eventAt,dwelling_id:uuid(20),dwelling_attributed_late:false,
      dwelling_attributed_at:null,responsible_at_event_user_id:null,
      type:dispatch.type_label??row.type_label,
      observed_plate:(dispatch.event_snapshot??row.event_snapshot)?.observed_plate??'1234ABC',
      infraction_plate:(dispatch.event_snapshot??row.event_snapshot)?.infraction_plate??'1234ABC',
      merged_into_incident_id:null,...incident}],
    requests:[{id:eid,community_id:cid,state:'Pendiente',created_at:eventAt,requested_at:eventAt,
      resolved_at:null,dwelling_id:uuid(20),responsible_at_request_user_id:owner,
      origin_plate:'1234ABC',...request}],
    dwellings:[{id:uuid(20),community_id:cid,display_name:'Bloque 3, 2A',
      block:'3',floor:'2',apartment:'A',responsible_user_id:owner,
      created_at:'2026-10-28T08:00:00Z'}],
    community_members:member,profiles,vehicles,
    file_objects:files??[originalFile]
  };
  const assets=new Map([[photoPath,photoBytes]]);
  if(completePdf)assets.set(cid+'/incidents/'+eid+'/informe-oficial.pdf',
    new TextEncoder().encode('%PDF-1.7\n'+('test-pdf-fixture'.repeat(8))+'\n%%EOF\n'));
  const mutations=[],reads=[],sends=[];
  class Query{
    constructor(name){this.name=name;this.pred=[];this.n=Infinity;}
    select(){return this;}
    eq(key,value){this.pred.push(x=>x[key]===value);return this;}
    neq(key,value){this.pred.push(x=>x[key]!==value);return this;}
    in(key,values){this.pred.push(x=>values.includes(x[key]));return this;}
    is(key,value){this.pred.push(x=>x[key]===value);return this;}
    order(){return this;}
    limit(n){this.n=n;return this;}
    async run(){
      reads.push(this.name);
      const data=tables[this.name].filter(x=>this.pred.every(p=>p(x))).slice(0,this.n);
      return {data:structuredClone(data),error:null};
    }
    then(resolve,reject){return this.run().then(resolve,reject);}
    async maybeSingle(){const r=await this.run();return {data:r.data[0]??null,error:r.error};}
  }
  const service={
    from:name=>{if(!tables[name])throw Error('Unexpected query '+name);return new Query(name);},
    storage:{from:bucket=>({
      download:async name=>{
        reads.push('storage:'+bucket+':'+name);
        const data=assets.get(name);
        return data?{error:null,data:{arrayBuffer:async()=>data.slice().buffer}}
          :{error:{message:'not found'},data:null};
      },
      upload:async(name,value,opts)=>{
        if(bucket!=='parking-private-reports'||opts.upsert!==false)
          throw Error('Wrong one-shot lock storage');
        if(assets.has(name))return {error:{message:'Asset already exists'}};
        assets.set(name,value);mutations.push(name);return {error:null};
      }
    })}
  };
  const common={communityId:cid,dispatchId:did,adminEmail:'admin@example.invalid',
    designatedAdminEmail:'admin@example.invalid',isRoot:true,appUrl:app};
  const send=(mail,_config)=>{sends.push(mail);return Promise.resolve('resend-synthetic-accepted')};
  return {service,tables,assets,mutations,reads,sends,common,send};
}
test('ROOT can list, preview and request one-shot send without ADMIN membership',()=>{
  const root={is_root:true,state:'Activo'};
  const noMember=null;
  assert.deepEqual(authorizeAdminMailTestAccess(root,noMember,'list'),
    {isRoot:true,activeAdmin:false});
  assert.deepEqual(authorizeAdminMailTestAccess(root,noMember,'preview'),
    {isRoot:true,activeAdmin:false});
  assert.equal(authorizeAdminMailTestAccess(root,noMember,'send').isRoot,true);
  const inactive={state:'Inactivo',roles:['ADMIN']};
  assert.equal(authorizeAdminMailTestAccess(root,inactive,'preview').activeAdmin,false);
  assert.equal(authorizeAdminMailTestAccess(root,inactive,'send').isRoot,true);
  assert.throws(()=>authorizeAdminMailTestAccess({...root,state:'Inactivo'},noMember,'preview'),
    /Active profile/);
});

test('ADMIN is denied all mail test operations, even when active',()=>{
  const user={is_root:false,state:'Activo'};
  const activeAdmin={state:'Activo',roles:['ADMIN']};
  for(const action of ['list','preview','preview-synthetic','send'])
    assert.throws(()=>authorizeAdminMailTestAccess(user,activeAdmin,action),/ROOT required/);
  assert.equal(authorizeAdminMailTestAccess({is_root:true,state:'Activo'},activeAdmin,'send').isRoot,true);
  for(const member of [null,{state:'Activo',roles:['PROPIETARIO']},
    {state:'Inactivo',roles:['ADMIN']},{state:'Activo',roles:[]}]) {
    for(const action of ['list','preview','send']){
      assert.throws(()=>authorizeAdminMailTestAccess(user,member,action),
        /ROOT required/);
    }
  }
  assert.throws(()=>authorizeAdminMailTestAccess(user,activeAdmin,'sendall'),/Invalid ADMIN/);
});

test('candidate list and preview are read-only and preserve real To/CC',async()=>{
  const f=fixture();
  const candidates=await listAdminMailCandidates(f.service,cid);
  assert.equal(candidates.length,1);
  assert.equal(candidates[0].dispatchId,did);
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.readOnly,true);
  assert.equal(p.contractVersion,'mail-release-e1-v1');
  assert.equal(p.edgeCapabilities.compactDwelling,true);
  assert.equal(p.edgeCapabilities.requestPreview,true);
  assert.equal(p.testTo,'admin@example.invalid');
  assert.deepEqual(p.testCc,[]);
  assert.equal(p.originalTo,'owner@example.invalid');
  assert.deepEqual(p.originalCc,['admin@example.invalid']);
  assert.equal(p.template.id,'incident-notification');
  assert.equal(p.template.variables.INCIDENT_TYPE,'QR no presentado');
  assert.equal(p.plate,'1234ABC');
  assert.equal(p.dwellingLabel,currentHome);
  assert.equal(p.dwellingVerified,false);
  assert.equal(p.dwellingSource,'current');
  assert.equal(p.currentDwellingLabel,'Bloque 3, 2 A');
  assert.equal(p.currentDwellingSource,'incident-link');
  assert.equal(p.template.variables.PLATE,'1234ABC');
  assert.equal(p.template.variables.DWELLING,currentHome);
  assert.equal(p.photoFilename,'Incidencia_QR_no_presentado.jpg');
  assert.match(p.photoDataUrl,/^data:image\/jpeg;base64,/);
  assert.equal(p.eligible,true);
  assert.equal(p.fingerprint.length,64);
  assert.equal(f.mutations.length,0);
  assert.equal(f.sends.length,0);
  assert.equal(f.tables.parking_notification_dispatch[0].state,'pending');
});
test('closed case with registered plate shows current housing without claiming past ownership',async()=>{
  const f=fixture({
    incident:{state:'Cerrada',dwelling_id:null,vehicle_id:null},
    dispatch:{event_type:'incident.closed',event_at:'2026-12-09T14:00:00.000Z',
      state_label:'Cerrada',type_label:'Matrícula no registrada'},
    vehicles:[{id:uuid(71),community_id:cid,normalized_habitual_plate:'1234ABC',
      dwelling_id:uuid(20)}]
  });
  const preview=await previewAdminMailTest(f.service,f.common);
  assert.equal(preview.currentState,'Cerrada');
  assert.equal(preview.currentDwellingSource,'unique-current-plate');
  assert.equal(preview.currentDwellingLabel,'Bloque 3, 2 A');
  assert.equal(preview.dwellingLabel,currentHome);
  assert.equal(preview.dwellingSource,'current');
  assert.equal(preview.dwellingVerified,false);
  assert.equal(preview.template.variables.DWELLING,currentHome,
    'label is explicitly current, not historically verified');
  assert.equal(preview.eligible,false,'without the verified PDF, closure send is blocked');
  assert.equal(f.mutations.length,0);
  assert.equal(f.sends.length,0);
});
test('ambiguous registered plates do not select an arbitrary dwelling',async()=>{
  const f=fixture({
    incident:{dwelling_id:null,vehicle_id:null},
    vehicles:[{id:uuid(71),community_id:cid,normalized_habitual_plate:'1234ABC',
        dwelling_id:uuid(20)},
      {id:uuid(72),community_id:cid,normalized_habitual_plate:'1234ABC',
        dwelling_id:uuid(20)}]
  });
  const preview=await previewAdminMailTest(f.service,f.common);
  assert.equal(preview.currentDwellingLabel,null);
  assert.equal(preview.currentDwellingSource,'none');
});
test('other-community plate matches do not expose housing',async()=>{
  const f=fixture({
    incident:{dwelling_id:null,vehicle_id:null},
    vehicles:[{id:uuid(71),community_id:uuid(92),normalized_habitual_plate:'1234ABC',
      dwelling_id:uuid(20)}]
  });
  const preview=await previewAdminMailTest(f.service,f.common);
  assert.equal(preview.currentDwellingLabel,null);
});
test('current label is never disclosed to an unrelated original OWNER',async()=>{
  const f=fixture({incident:{dwelling_id:null,vehicle_id:null},
    vehicles:[{id:uuid(71),community_id:cid,normalized_habitual_plate:'1234ABC',dwelling_id:uuid(20)}]});
  f.tables.dwellings[0].responsible_user_id=other;
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.currentDwellingLabel,'Bloque 3, 2 A',
    'ADMIN can review the current association');
  assert.equal(p.dwellingLabel,'No identificada','the original owner does not receive someone else’s home');
  assert.equal(p.dwellingSource,'unknown');
  assert.equal(p.template.variables.DWELLING,'No identificada');
  assert.equal(f.sends.length,0);
});
test('with no historical OWNER, the original ADMIN recipient can see a current-only housing label',async()=>{
  const f=fixture({dispatch:{owner_user_id:null},
    incident:{dwelling_id:null,vehicle_id:null},
    vehicles:[{id:uuid(71),community_id:cid,normalized_habitual_plate:'1234ABC',dwelling_id:uuid(20)}]});
  const p=await previewAdminMailTest(f.service,f.common);
  assert.ok(p.originalTo.endsWith('@example.invalid'));
  assert.equal(p.dwellingLabel,currentHome);
  assert.equal(p.dwellingSource,'current');
  assert.equal(p.dwellingVerified,false);
  assert.equal(f.mutations.length,0);
});
test('forged seal prevents present-day fallback in operational template',async()=>{
  const f=fixture({dispatch:{event_snapshot:{...row.event_snapshot,
    official_document:{schema:'parking-official-document-v1',community_id:uuid(98)}}}});
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.dwellingLabel,'No identificada');
  assert.equal(p.template.variables.DWELLING,'No identificada');
});
test('sealed original dwelling survives later ownership and incidence changes',async()=>{
  const frozen={schema:'parking-official-document-v1',
    community_id:cid,entity_id:eid,event_type:'incident.created',event_at:eventAt,
    housing_label:'Bloque 3, 2 A',
    case:{ID_Vivienda:uuid(20),Bloque:'3',Planta:'2',Apartamento:'A'}};
  const sealed={...row.event_snapshot,official_document:frozen};
  const f=fixture({dispatch:{event_snapshot:sealed}});
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.dwellingLabel,'Bloque 3, 2 A');
  assert.equal(p.dwellingVerified,true);
  assert.equal(p.dwellingSource,'sealed');
  assert.equal(p.template.variables.DWELLING,p.dwellingLabel);
  assert.equal(p.currentDwellingLabel,p.dwellingLabel,
    'the preview may read a current dwelling even when the sealed email never did');
  assert.equal(p.currentDwellingSource,'incident-link');
  assert.equal(f.mutations.length,0);
  const old=fixture({incident:{responsible_at_event_user_id:owner}});
  const previous=await previewAdminMailTest(old.service,old.common);
  assert.equal(previous.dwellingLabel,'Bloque 3, 2 A');
  assert.equal(previous.dwellingVerified,false,
    'corroborated legacy dwelling is NOT a certified historical seal');
  assert.equal(previous.dwellingSource,'corroborated');
  assert.equal(previous.template.variables.DWELLING,previous.dwellingLabel);
  assert.ok(old.reads.includes('dwellings'));
  assert.equal(old.sends.length,0);
  assert.equal(old.mutations.length,0);
  const late=fixture({incident:{dwelling_id:uuid(20),dwelling_attributed_late:true}});
  const t=await previewAdminMailTest(late.service,late.common);
  assert.equal(t.dwellingLabel,currentHome);
  assert.equal(t.dwellingSource,'current');
  const changedOwner=fixture({dispatch:{event_snapshot:sealed}});
  changedOwner.tables.dwellings[0].responsible_user_id=admin;
  changedOwner.tables.incidents[0].dwelling_id=uuid(99);
  const x=await previewAdminMailTest(changedOwner.service,changedOwner.common);
  assert.equal(x.dwellingLabel,'Bloque 3, 2 A');
  assert.equal(x.currentDwellingLabel,null,
    'sealed history must not be overwritten when the current incident link no longer resolves');
  const forged=fixture({dispatch:{event_snapshot:{...row.event_snapshot,
    official_document:{...frozen,community_id:uuid(99)}}}});
  const y=await previewAdminMailTest(forged.service,forged.common);
  assert.equal(y.dwellingLabel,'No identificada');
  const absent=fixture({dispatch:{owner_user_id:null,event_snapshot:sealed}});
  const z=await previewAdminMailTest(absent.service,absent.common);
  assert.equal(z.dwellingLabel,'No identificada');
});
test('corroborated original dwelling rejects late attribution and current-owner mismatches',async()=>{
  for(const incident of [
    {responsible_at_event_user_id:admin},
    {responsible_at_event_user_id:owner,dwelling_attributed_late:true},
    {responsible_at_event_user_id:owner,dwelling_attributed_at:eventAt},
    {responsible_at_event_user_id:null},
    {responsible_at_event_user_id:owner,dwelling_id:null}
  ]){
    const f=fixture({incident});
    const p=await previewAdminMailTest(f.service,f.common);
    const contradictory=incident.responsible_at_event_user_id===admin;
    const unlinked=incident.dwelling_id===null;
    assert.equal(p.dwellingLabel,contradictory||unlinked?'No identificada':currentHome);
    assert.equal(p.dwellingSource,contradictory||unlinked?'unknown':'current');
    assert.equal(f.sends.length,0);
  }
  const changedOwner=fixture({incident:{responsible_at_event_user_id:owner}});
  changedOwner.tables.dwellings[0].responsible_user_id=admin;
  const p=await previewAdminMailTest(changedOwner.service,changedOwner.common);
  assert.equal(p.dwellingLabel,'No identificada');
  const lateHouse=fixture({incident:{responsible_at_event_user_id:owner}});
  lateHouse.tables.dwellings[0].created_at='2026-12-10T09:00:00Z';
  const after=await previewAdminMailTest(lateHouse.service,lateHouse.common);
  assert.equal(after.dwellingLabel,currentHome);
  assert.equal(after.dwellingVerified,false);
  const crossCommunity=fixture({incident:{responsible_at_event_user_id:owner}});
  crossCommunity.tables.dwellings[0].community_id=uuid(99);
  const x=await previewAdminMailTest(crossCommunity.service,crossCommunity.common);
  assert.equal(x.dwellingLabel,'No identificada');
  const forged=fixture({incident:{responsible_at_event_user_id:owner},
    dispatch:{event_snapshot:{...row.event_snapshot,official_document:{
      schema:'parking-official-document-v1',community_id:uuid(99)}}}});
  const z=await previewAdminMailTest(forged.service,forged.common);
  assert.equal(z.dwellingLabel,'No identificada',
    'present but malformed seal prevents legacy fallback');
});
test('closure legacy dwelling requires consistent original opening dispatch',async()=>{
  const opening={...row,id:uuid(33),event_type:'incident.created'};
  const dispatch={event_type:'incident.closed',
    event_at:'2026-12-09T14:00:00Z',state_label:'Cerrada'};
  const f=fixture({dispatch,incident:{state:'Cerrada',
    responsible_at_event_user_id:owner},additionalDispatches:[opening]});
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.dwellingLabel,'Bloque 3, 2 A');
  assert.equal(p.dwellingSource,'corroborated');
  assert.equal(p.dwellingVerified,false);
  const mismatch=fixture({dispatch,incident:{state:'Cerrada',
    responsible_at_event_user_id:owner},additionalDispatches:[
      {...opening,owner_user_id:admin}]});
  const x=await previewAdminMailTest(mismatch.service,mismatch.common);
  assert.equal(x.dwellingLabel,'No identificada');
  const missing=fixture({dispatch,incident:{state:'Cerrada',
    responsible_at_event_user_id:owner}});
  const y=await previewAdminMailTest(missing.service,missing.common);
  assert.equal(y.dwellingLabel,currentHome);
  assert.equal(y.dwellingVerified,false);
});
test('plate snapshot is never replaced by a current vehicle lookup',async()=>{
  const f=fixture({dispatch:{event_snapshot:{observed_plate:'7910XYZ',
    infraction_plate:'7532MNP'}}});
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.plate,'7532MNP');
  assert.equal(p.observedPlate,'7910XYZ');
  assert.equal(p.template.variables.PLATE,'7532MNP');
  const absent=fixture({dispatch:{event_snapshot:{}}});
  const x=await previewAdminMailTest(absent.service,absent.common);
  assert.equal(x.plate,'No consta');
  assert.ok(!absent.reads.includes('vehicles'));
});

test('all independent gates fail closed before writes or provider calls',async()=>{
  for(const key of ['PARKING_TEST_MAIL_ENABLED','OPERATIONAL_EMAILS_DISABLED',
    'PARKING_EMAIL_DRY_RUN','PARKING_TEST_MAIL_LINKS_VERIFIED',
    'PARKING_TEST_MAIL_ALLOWED_ROOT_ID','PARKING_TEST_MAIL_ALLOWED_EMAIL',
    'PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS']){
    const f=fixture();
    const p=await previewAdminMailTest(f.service,f.common);
    const env={...safeEnv,[key]:'invalid'};
    const args={...f.common,adminId:admin,env,resend:mailConfig,
      reviewedFingerprint:p.fingerprint,confirmedRecipient:'admin@example.invalid',
      confirmation:'ENVIAR PRUEBA'};
    await assert.rejects(sendAdminMailTest(f.service,args,{send:f.send}));
    assert.equal(f.mutations.length,0,key);
    assert.equal(f.sends.length,0,key);
  }
  const f=fixture();const p=await previewAdminMailTest(f.service,f.common);
  await assert.rejects(sendAdminMailTest(f.service,{...f.common,adminId:admin,
    env:{...safeEnv,PARKING_GROUPED_EMAIL_ENABLED:'true'},resend:mailConfig,
    reviewedFingerprint:p.fingerprint,confirmedRecipient:'admin@example.invalid',
    confirmation:'ENVIAR PRUEBA'},{send:f.send}));
  assert.equal(f.sends.length,0);
});
test('browser cannot redirect, forge approval or change a reviewed photo',async()=>{
  for(const modification of [
    {confirmedRecipient:'owner@example.invalid'},
    {confirmation:'yes'},
    {reviewedFingerprint:'f'.repeat(64)}
  ]){
    const f=fixture(),p=await previewAdminMailTest(f.service,f.common);
    await assert.rejects(sendAdminMailTest(f.service,{...f.common,adminId:admin,
      env:safeEnv,resend:mailConfig,reviewedFingerprint:p.fingerprint,
      confirmedRecipient:'admin@example.invalid',confirmation:'ENVIAR PRUEBA',
      ...modification},{send:f.send}));
    assert.equal(f.sends.length,0);
    assert.equal(f.mutations.length,0);
  }
  const f=fixture(),p=await previewAdminMailTest(f.service,f.common);
  f.assets.set(photoPath,new Uint8Array([255,216,255,23,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]));
  await assert.rejects(sendAdminMailTest(f.service,{...f.common,adminId:admin,env:safeEnv,
    resend:mailConfig,reviewedFingerprint:p.fingerprint,
    confirmedRecipient:'admin@example.invalid',confirmation:'ENVIAR PRUEBA'},{send:f.send}),/changed/);
  assert.equal(f.sends.length,0);
  assert.equal(f.mutations.length,0);
});
test('one-shot test only sends to ADMIN and never updates real dispatch or CC',async()=>{
  const f=fixture(),p=await previewAdminMailTest(f.service,f.common);
  const args={...f.common,adminId:admin,env:safeEnv,resend:mailConfig,
    reviewedFingerprint:p.fingerprint,confirmedRecipient:'admin@example.invalid',
    confirmation:'ENVIAR PRUEBA'};
  const result=await sendAdminMailTest(f.service,args,{send:f.send});
  assert.equal(result.delivery,'accepted_not_confirmed_delivered');
  assert.equal(result.mailSentToOwner,false);
  assert.equal(result.queueUntouched,true);
  assert.equal(f.mutations.length,1);
  assert.match(f.mutations[0],/mail-tests\/one-shot/);
  assert.equal(f.sends.length,1);
  assert.equal(f.sends[0].recipient,'admin@example.invalid');
  assert.deepEqual(f.sends[0].cc,[]);
  assert.notEqual(f.sends[0].outboxId,did,'provider idempotency must not collide with real event');
  assert.equal(f.sends[0].attachments[0].content_id,'incident-photo');
  assert.equal(f.tables.parking_notification_dispatch[0].state,'pending');
  await assert.rejects(sendAdminMailTest(f.service,args,{send:f.send}),/already reserved/);
  assert.equal(f.sends.length,1);
});
test('uncertain provider response remains reserved, no automatic retry',async()=>{
  const f=fixture(),p=await previewAdminMailTest(f.service,f.common);
  const args={...f.common,adminId:admin,env:safeEnv,resend:mailConfig,
    reviewedFingerprint:p.fingerprint,confirmedRecipient:'admin@example.invalid',
    confirmation:'ENVIAR PRUEBA'};
  await assert.rejects(sendAdminMailTest(f.service,args,{send:async()=>{throw Error('timeout unknown');}}));
  assert.equal(f.mutations.length,1);
  await assert.rejects(sendAdminMailTest(f.service,args,{send:f.send}),/already reserved/);
  assert.equal(f.sends.length,0);
});
test('obsolete dispatches are excluded from list and preview',async()=>{
  const f=fixture({dispatch:{state:'obsolete'}});
  const candidates=await listAdminMailCandidates(f.service,cid);
  assert.equal(candidates.length,0);
  await assert.rejects(previewAdminMailTest(f.service,f.common),/Dispatch not found or ineligible/);
  assert.equal(f.mutations.length,0);
  assert.equal(f.sends.length,0);
});

test('recovery/held and cross-community events are denied',async()=>{
  for(const override of [{origin:'recovery'},{release_state:'held'},{community_id:uuid(99)}]){
    const f=fixture({dispatch:override});
    await assert.rejects(previewAdminMailTest(f.service,f.common));
    assert.equal(f.mutations.length,0);
  }
});
test('closure requires final official PDF; never reconstruct from mutable incident',async()=>{
  const dispatch={event_type:'incident.closed',state_label:'Cerrada'};
  const missing=fixture({dispatch,incident:{state:'Cerrada'}});
  const p0=await previewAdminMailTest(missing.service,missing.common);
  assert.equal(p0.closedPdfReady,false);
  assert.equal(p0.eligible,false);
  const ready=fixture({dispatch,incident:{state:'Cerrada',
    created_at:'2026-12-07T08:30:00Z'},completePdf:true});
  const p=await previewAdminMailTest(ready.service,ready.common);
  assert.equal(p.closedPdfReady,true);
  assert.equal(p.template.variables.CREATED_AT,'07/12/2026, 09:30');
  assert.equal(p.template.variables.CLOSED_AT,'09/12/2026, 13:00');
  assert.equal(p.template.variables.DWELLING,currentHome);
  assert.equal(p.dwellingSource,'current');
  assert.equal(p.dwellingVerified,false);
  assert.equal(p.eligible,true);
  assert.equal(p.photoDataUrl,null);
  assert.equal(p.template.variables.PDF_URL,p.template.variables.CASE_URL+'&viewPdf=1');
  assert.equal(ready.mutations.length,0);
});
test('frontend ADMIN and edge routes are present, operational flags untouched',()=>{
  const read=path=>fs.readFileSync(new URL('../../'+path,import.meta.url),'utf8');
  const edge=read('supabase/functions/parking-notifications/index.ts');
  const route=read('assets/js/supabase/router.js');
  const view=read('assets/js/admin/mail-test.js');
  const advanced=read('assets/js/admin/advanced.js');
  assert.match(edge,/if\(action==='admin-email-test'\)/);
  assert.match(edge,/authenticatedAdmin\(req,communityId\)/);
  assert.match(edge,/authorizeAdminMailTestAccess\(profile,memberResult.data,command\)/);
  assert.match(edge,/memberResult\.data/);
  assert.match(edge,/\.maybeSingle\(\)/);
  assert.match(edge,/const permitted=isRoot&&!!testRecipient&&/);
  assert.match(route,/case 'adminMailTest'/);
  assert.match(view,/Previsualizar sin enviar/);
  assert.match(view,/reviewedFingerprint/);
  assert.match(advanced,/data-config-tab="mail-test"/);
  assert.match(edge,/enabled:Deno\.env\.get\('PARKING_GROUPED_EMAIL_ENABLED'\)==='true'/);
});


test('E1 request preview is read-only and never eligible for SEND',async()=>{
  const f=fixture({dispatch:{event_type:'request.created',type_label:'Reemplazo de vehículo',
    state_label:'Pendiente',event_snapshot:{}}});
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.previewOnly,true);
  assert.equal(p.eligible,false);
  assert.equal(p.template.id,'parking-request-notice');
  assert.equal(p.template.variables.PLATE,'1234ABC');
  assert.equal(p.template.variables.DWELLING,'Bloque 3, 2 A');
  assert.equal(f.mutations.length,0);
  assert.equal(f.sends.length,0);
});

test('E1 resolved request preview exposes result and timestamps without SEND',async()=>{
  const f=fixture({dispatch:{event_type:'request.resolved',
    event_at:'2026-12-10T09:00:00.000Z',type_label:'Reemplazo de vehículo',
    state_label:'Aprobada',event_snapshot:{}},
    request:{state:'Aprobada',requested_at:eventAt,resolved_at:'2026-12-10T09:00:00.000Z'}});
  const p=await previewAdminMailTest(f.service,f.common);
  assert.equal(p.previewOnly,true);
  assert.equal(p.eligible,false);
  assert.equal(p.template.id,'solicitud-resuelta');
  assert.equal(p.template.variables.PLATE,'1234ABC');
  assert.equal(p.template.variables.DWELLING,'Bloque 3, 2 A');
  assert.equal(p.template.variables.RESULT,'Aprobada');
  assert.equal(p.template.variables.CREATED_AT,'09/12/2026, 13:00');
  assert.equal(p.template.variables.RESOLVED_AT,'10/12/2026, 10:00');
  assert.equal(f.mutations.length,0);
  assert.equal(f.sends.length,0);
});

test('synthetic request previews reuse grouped templates without any database or Resend call',()=>{
  const expected=[
    {scenario:'created',event:'request.created',alias:'parking-request-notice',
      status:'Pendiente',keys:['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL']},
    {scenario:'approved',event:'request.resolved',alias:'solicitud-resuelta',
      status:'Aprobada',keys:['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','RESOLVED_AT','RESULT','CASE_URL']},
    {scenario:'rejected',event:'request.resolved',alias:'solicitud-resuelta',
      status:'Rechazada',keys:['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','RESOLVED_AT','RESULT','CASE_URL']}
  ];
  for(const item of expected){
    const p=previewSyntheticRequestEmail(item.scenario,app);
    assert.equal(p.synthetic,true);
    assert.equal(p.readOnly,true);
    assert.equal(p.previewOnly,true);
    assert.equal(p.sendEnabled,false);
    assert.equal(p.eligible,false);
    assert.equal(p.fingerprint,null);
    assert.equal(p.dispatchId,'synthetic:'+item.scenario);
    assert.equal(p.contractVersion,'mail-release-e1-v1');
    assert.equal(p.eventType,item.event);
    assert.equal(p.template.id,item.alias);
    assert.deepEqual(Object.keys(p.template.variables).sort(),item.keys.sort());
    assert.equal(p.template.variables.PLATE,'1234ABC');
    assert.equal(p.template.variables.DWELLING,'Bloque 3, 2 A');
    assert.equal(p.template.variables.CREATED_AT,'09/12/2026, 13:30');
    assert.equal(p.originalTo,'owner@example.invalid');
    assert.deepEqual(p.originalCc,['admin@example.invalid']);
    assert.equal(p.testTo,null);
    assert.match(p.template.variables.CASE_URL,/^https:\/\/comunidad-digital-apps\.github\.io\/parking-comunidad\/index\.html\?openRequest=/);
    if(item.scenario!=='created'){
      assert.equal(p.template.variables.RESOLVED_AT,'10/12/2026, 10:00');
      assert.equal(p.template.variables.RESULT,item.status);
    }
    assert.equal(p.currentState,item.status);
  }
  assert.throws(()=>previewSyntheticRequestEmail('send',app),/Unsupported synthetic/);
  assert.throws(()=>previewSyntheticRequestEmail('created','https://example.invalid/'),/production app/i);
});
test('synthetic preview is authorized as read-only and never grants SEND',()=>{
  const root={is_root:true,state:'Activo'};
  const adminUser={is_root:false,state:'Activo'};
  const member={state:'Activo',roles:['ADMIN']};
  assert.equal(authorizeAdminMailTestAccess(root,null,'preview-synthetic').isRoot,true);
  assert.throws(()=>authorizeAdminMailTestAccess(adminUser,member,'preview-synthetic'),/ROOT required/);
  assert.throws(()=>authorizeAdminMailTestAccess(adminUser,null,'preview-synthetic'),/ROOT required/);
  assert.equal(authorizeAdminMailTestAccess(root,null,'send').isRoot,true);
});

test('synthetic incident previews cover opening and closure templates without real attachments',()=>{
  for(const [scenario,event,alias] of [
    ['incident-created','incident.created','incident-notification'],
    ['incident-closed','incident.closed','incidencia-cerrada']
  ]){
    const p=previewSyntheticIncidentEmail(scenario,app);
    assert.equal(p.readOnly,true);
    assert.equal(p.synthetic,true);
    assert.equal(p.dispatchId,'synthetic:'+scenario);
    assert.equal(p.eventType,event);
    assert.equal(p.template.id,alias);
    assert.equal(p.template.variables.PLATE,'1234ABC');
    assert.equal(p.template.variables.DWELLING,'Bloque 3, 2 A');
    assert.equal(p.template.variables.CREATED_AT,'09/12/2026, 13:30');
    assert.equal(p.previewOnly,true);
    assert.equal(p.sendEnabled,false);
    assert.equal(p.eligible,false);
    assert.equal(p.fingerprint,null);
    assert.equal(p.photoDataUrl,null);
    assert.equal(p.closedPdfReady,false);
    assert.equal(p.originalTo,'owner@example.invalid');
    assert.deepEqual(p.originalCc,['admin@example.invalid']);
    assert.equal(p.testTo,null);
    assert.match(p.template.variables.CASE_URL,/openIncident=/);
    if(event==='incident.closed'){
      assert.equal(p.template.variables.CLOSED_AT,'10/12/2026, 10:00');
      assert.match(p.template.variables.PDF_URL,/viewPdf=1/);
    }else{
      assert.equal(p.template.variables.CLOSED_AT,undefined);
      assert.equal(p.template.variables.PDF_URL,undefined);
    }
  }
  assert.throws(()=>previewSyntheticIncidentEmail('send',app),/Unsupported synthetic/);
  assert.throws(()=>previewSyntheticIncidentEmail('incident-created','https://example.invalid'),/production app/i);
});

test('updated incident is excluded from send candidates, but original dispatch remains audit pending',async()=>{
  const f=fixture({incident:{type:'Estacionamiento o ubicación indebida'}});
  const candidates=await listAdminMailCandidates(f.service,cid);
  assert.equal(candidates.length,0);
  assert.equal(f.tables.parking_notification_dispatch[0].state,'pending');
  assert.equal(f.mutations.length,0);
  const preview=await previewAdminMailTest(f.service,f.common);
  assert.equal(preview.eligible,false);
  assert.equal(preview.staleReason,'INCIDENT_TYPE_CHANGED');
  assert.equal(preview.readOnly,true);
  assert.deepEqual(f.sends,[]);
  await assert.rejects(sendAdminMailTest(f.service,{
    ...f.common,adminId:admin,env:safeEnv,resend:mailConfig,
    reviewedFingerprint:preview.fingerprint,confirmedRecipient:'admin@example.invalid',
    confirmation:'ENVIAR PRUEBA'
  },{send:f.send}),/no longer eligible/);
  assert.equal(f.mutations.length,0);
  assert.deepEqual(f.sends,[]);
});
test('corrected plate and merged incidents cannot be manually emailed even with unchanged type',async()=>{
  for(const incident of [
    {observed_plate:'HM269WD',infraction_plate:'HM269WD'},
    {merged_into_incident_id:uuid(99)}
  ]){
    const f=fixture({incident});
    assert.equal((await listAdminMailCandidates(f.service,cid)).length,0);
    const p=await previewAdminMailTest(f.service,f.common);
    assert.equal(p.eligible,false);
    assert.ok(p.staleReason);
    assert.equal(f.mutations.length,0);
  }
});

test('ROOT one-shot can only send to an independently configured exact recipient',async()=>{
  const f=fixture();
  const external='reviewer@example.test';
  const review={...f.common,adminEmail:external};
  const p=await previewAdminMailTest(f.service,review);
  assert.equal(p.testTo,external);
  const args={...review,adminId:admin,env:{...safeEnv,PARKING_TEST_MAIL_ALLOWED_EMAIL:external},
    resend:mailConfig,reviewedFingerprint:p.fingerprint,
    confirmedRecipient:external,confirmation:'ENVIAR PRUEBA'};
  const sent=await sendAdminMailTest(f.service,args,{send:f.send});
  assert.equal(sent.testTo,external);
  assert.equal(f.sends.length,1);
  assert.equal(f.sends[0].recipient,external);
  assert.deepEqual(f.sends[0].cc,[]);
  assert.equal(f.tables.parking_notification_dispatch[0].state,'pending');
  assert.equal(f.mutations.length,1);
  await assert.rejects(sendAdminMailTest(f.service,args,{send:f.send}),/already reserved/);
  assert.equal(f.sends.length,1);
});

test('direct mail send requires ROOT even when allowlist, fingerprint and flags match',async()=>{
  const f=fixture();
  const p=await previewAdminMailTest(f.service,f.common);
  await assert.rejects(sendAdminMailTest(f.service,{
    ...f.common,isRoot:false,adminId:admin,env:safeEnv,
    resend:mailConfig,reviewedFingerprint:p.fingerprint,
    confirmedRecipient:f.common.adminEmail,confirmation:'ENVIAR PRUEBA'
  },{send:f.send}),/ROOT required/);
  assert.equal(f.mutations.length,0);
  assert.equal(f.sends.length,0);
});

test('mail review tab is ROOT-only; technical system retains its own guard',()=>{
  const read=path=>fs.readFileSync(new URL('../../'+path,import.meta.url),'utf8');
  const advanced=read('assets/js/admin/advanced.js');
  const router=read('assets/js/supabase/router.js');
  const edge=read('supabase/functions/parking-notifications/index.ts');
  assert.match(advanced,/const mailTestAccess=state\.user\?\.IsRoot===true&&systemAccess/);
  assert.match(advanced,/\$\{mailTestAccess\?'<button type="button" class="config-tab" data-config-tab="mail-test"/);
  assert.match(advanced,/async function renderMailTest\(\)\{\s*if\(!mailTestAccess\)/);
  assert.match(advanced,/async function renderSystem\(\)\{\s*if\(!systemAccess\)/);
  assert.match(router,/if\(boot\.user\.IsRoot!==true\)/);
  assert.match(edge,/if\(reviewerProfile\.is_root!==true/);
  assert.match(edge,/const permitted=isRoot&&!!testRecipient&&/);
  assert.doesNotMatch(edge,/const permitted=activeAdmin&&/);
});
