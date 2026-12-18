// Email contract regression: offline, synthetic files and recipients only.
// Official PDF renderer and immutable-document preparation have separate tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const compiled=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url).pathname],
  write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {processGroupedDispatch}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const UUID=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const cid=UUID(11),eid=UUID(12),did=UUID(10),owner=UUID(1);
const path=cid+'/pending/initial-photo.jpg';
const bytes=new Uint8Array([255,216,255,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]);
const opened='2026-12-09T12:00:00.000Z';
const row={id:did,entity_id:eid,community_id:cid,owner_user_id:owner,
  event_type:'incident.created',event_at:opened,created_at:'2026-12-09T12:00:02.000Z',
  type_label:'QR no presentado',state_label:'Abierta',
  event_snapshot:{observed_plate:'1234ABC',description:'Fixture only'},
  period_start:null,period_end:null,attachment_path:null,
  origin:'live',release_state:'approved',state:'pending',attempts:0,
  next_attempt_at:null,locked_until:null};
const settings={disabled:false,enabled:true,dryRun:false,
  cutoff:'2026-12-08T19:27:09.000Z',
  approvedDispatchIds:did,
  designatedAdminEmail:'a-admin@example.invalid',
  resend:{apiKey:'re_offline_fake_key_123456789',from:'notificaciones@parking-comunidad.cloudns.ph'}};
const app='https://comunidad-digital-apps.github.io/parking-comunidad/index.html';
function fixture(input={},options={}){
  const dispatch={...row,...input},photos=new Map([[path,bytes]]),
    reads=[],uploads=[],sends=[],updates=[];
  const file={object_path:path,bucket_id:'parking-private',community_id:cid,
    incident_id:eid,followup_id:null,sha256:null,
    created_at:'2026-12-09T12:00:00.500Z'};
  const incident={id:eid,community_id:cid,state:'Abierta',
    created_at:opened,photo_url:'storage:'+path,
    type:dispatch.type_label,
    observed_plate:dispatch.event_snapshot?.observed_plate??null,
    infraction_plate:dispatch.event_snapshot?.infraction_plate??null,
    merged_into_incident_id:null,...options.incident};
  const memberships=[
    {user_id:owner,community_id:cid,state:'Activo',roles:['PROPIETARIO']},
    {user_id:UUID(2),community_id:cid,state:'Activo',roles:['ADMIN']},
    {user_id:UUID(3),community_id:cid,state:'Activo',roles:['ADMIN']}
  ];
  const profiles=[
    {user_id:owner,email:'owner@example.invalid',state:'Activo'},
    {user_id:UUID(2),email:'a-admin@example.invalid',state:'Activo'},
    {user_id:UUID(3),email:'b-admin@example.invalid',state:'Activo'}
  ];
  const fileRows=options.fileRows===undefined?[file]:options.fileRows;
  class Query{
    constructor(table){this.table=table;this.pred=[];this.patch=null;this.n=Infinity;}
    select(columns='*'){if(this.table==='requests'&&columns.includes('photo_url'))throw new Error('request has no photo_url');return this;}
    in(k,v){this.pred.push(x=>v.includes(x[k]));return this;}
    eq(k,v){this.pred.push(x=>x[k]===v);return this;}
    gte(k,v){this.pred.push(x=>String(x[k])>=String(v));return this;}
    is(k,v){this.pred.push(x=>x[k]===v);return this;}
    order(){return this;}
    limit(n){this.n=n;return this;}
    update(x){this.patch=x;return this;}
    async maybeSingle(){const r=await this.run();return {data:r.data?.[0]||null,error:r.error};}
    then(ok,bad){return this.run().then(ok,bad);}
    async run(){
      reads.push(this.table);
      const table={
        parking_notification_dispatch:[dispatch],incidents:[incident],
        community_members:memberships,profiles,file_objects:fileRows,
        // Registration lookup is explicitly queried by the incident email
        // resolver. No vehicle in this fixture means the historical value
        // stays "No identificada" and the worker continues normally.
        vehicles:options.vehicles??[],
        parking_notification_outbox:options.legacySent?[{id:'legacy',community_id:cid,entity_id:eid,event_type:'incident.created',state:'sent'}]:[],
        requests:[{id:eid,community_id:cid,state:'Abierta',created_at:opened,
          requested_at:opened,dwelling_id:UUID(20),origin_plate:'1234ABC',
          responsible_at_request_user_id:owner}],
        dwellings:[{id:UUID(20),community_id:cid,display_name:'Bloque 3 - 2 A',
          block:'3',floor:'2',apartment:'A'}]
      };
      if(!Object.prototype.hasOwnProperty.call(table,this.table))throw new Error('Unmocked '+this.table);
      const rows=table[this.table].filter(x=>this.pred.every(p=>p(x))).slice(0,this.n);
      if(this.patch)for(const x of rows){Object.assign(x,this.patch);updates.push(this.patch);}
      return {data:rows.map(x=>structuredClone(x)),error:null};
    }
  }
  const store=new Map(photos);
  if(options.canonical){
    store.set(cid+'/incidents/'+eid+'/informe-oficial.pdf',
      new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n'));
  }
  const service={
    from:t=>new Query(t),
    storage:{from:bucket=>({
      download:async name=>{
        reads.push('storage:'+bucket+':'+name);
        const value=store.get(name);
        return value?{data:{arrayBuffer:async()=>value.slice().buffer},error:null}
          :{data:null,error:{message:'not found'}};
      },
      upload:async(name,contents)=>{uploads.push(name);store.set(name,contents.slice());return {error:null};}
    })}
  };
  const injected={send:async(mail)=>{sends.push(mail);
    if(options.providerTimeout)throw new Error('provider response uncertain');
    return 'resend-accepted:synthetic';}};
  return {service,dispatch,incident,file,store,reads,uploads,updates,sends,
    run:(override={})=>processGroupedDispatch(service,app,{...settings,...override},injected)};
}
test('three independent send gates prevent reads and provider calls',async()=>{
  for(const override of [{disabled:true},{enabled:false},{cutoff:null},{dryRun:false,approvedDispatchIds:null},
      {approvedDispatchIds:'invalid'},{approvedDispatchIds:did+','+did}]){
    const f=fixture();
    const res=await f.run(override);
    assert.equal(res.sent,0);
    assert.equal(f.sends.length,0);
    assert.equal(f.reads.length,0);
  }
});
test('dry run is truly read only',async()=>{
  const f=fixture();
  const result=await f.run({dryRun:true});
  assert.equal(result.mode,'DRY_RUN');
  assert.equal(f.dispatch.state,'pending');
  assert.equal(f.updates.length,0);
  assert.equal(f.sends.length,0);
  assert.equal(f.uploads.length,0);
});
test('one live creation sends primary private photo inline, no PDF, once',async()=>{
  const f=fixture();
  const result=await f.run();
  assert.equal(result.sent,1);
  assert.equal(f.dispatch.state,'sent');
  assert.equal(f.sends.length,1);
  const mail=f.sends[0];
  assert.equal(mail.recipient,'owner@example.invalid');
  assert.deepEqual(mail.cc,['a-admin@example.invalid']);
  assert.equal(mail.template.id,'incident-notification');
  assert.equal(mail.attachments.length,1);
  assert.equal(mail.attachments[0].content_id,'incident-photo');
  assert.equal(mail.attachments[0].content_type,'image/jpeg');
  assert.equal(mail.attachments[0].filename,'Incidencia_QR_no_presentado.jpg');
  assert.deepEqual(Buffer.from(mail.attachments[0].content,'base64'),Buffer.from(bytes));
  assert.equal(f.uploads.length,0,'email must not upload/rewrite private photo');
  assert.equal((await f.run()).sent,0,'sent dispatch is idempotent');
  assert.equal(f.sends.length,1);
});
test('allowlist only processes exact IDs; no unreviewed closures or recovery',async()=>{
  const f=fixture();
  assert.equal((await f.run({approvedDispatchIds:UUID(999)})).sent,0);
  assert.equal(f.dispatch.state,'pending');
  const held=fixture({origin:'recovery',release_state:'held'});
  assert.equal((await held.run()).sent,0);
  assert.equal(held.dispatch.state,'pending');
});
test('missing, displaced, unsupported, or ambiguous original photos fail closed',async()=>{
  for(const options of [
    {incident:{photo_url:''}},
    {incident:{photo_url:'storage:'+cid+'/other/photo.jpg'}},
    {fileRows:[]},
    {fileRows:[{object_path:path,created_at:'2026-12-10T12:00:00Z'}]},
    {fileRows:[{object_path:path,created_at:'2026-12-09T12:00:00.500Z',sha256:'bad'}]}
  ]){
    const f=fixture({},options);
    const outcome=await f.run();
    assert.equal(outcome.sent,0);
    assert.equal(outcome.failed,1);
    assert.equal(f.sends.length,0);
  }
  const f=fixture();
  f.store.set(path,new TextEncoder().encode('RIFF image/webp content'));
  assert.equal((await f.run()).sent,0,'unsupported WebP must not be sent as JPEG');
});
test('already closed or previously emailed creations are marked obsolete',async()=>{
  for(const options of [{incident:{state:'Cerrada'}},{legacySent:true}]){
    const f=fixture({},options);
    const outcome=await f.run();
    assert.equal(outcome.sent,0);
    assert.equal(f.dispatch.state,'obsolete');
    assert.equal(f.sends.length,0);
  }
});
test('closure emails include both links and no PDF attachment',async()=>{
  const f=fixture({event_type:'incident.closed',state_label:'Cerrada'},{canonical:true,incident:{state:'Cerrada'}});
  const result=await f.run();
  assert.equal(result.sent,1);
  assert.equal(f.sends.length,1);
  assert.equal(f.sends[0].attachments.length,0);
  assert.equal(f.sends[0].template.variables.PDF_URL,
    f.sends[0].template.variables.CASE_URL+'&viewPdf=1');
  assert.equal(f.uploads.length,0);
});
test('closure mail uses existing protected PDF link without worker-side PDF lookup',async()=>{
  const f=fixture({event_type:'incident.closed',state_label:'Cerrada'},
    {incident:{state:'Cerrada'}});
  const result=await f.run();
  assert.equal(result.sent,1);
  assert.equal(result.failed,0);
  assert.equal(f.sends.length,1);
  assert.equal(f.sends[0].attachments.length,0);
  assert.equal(f.sends[0].template.variables.PDF_URL,
    f.sends[0].template.variables.CASE_URL+'&viewPdf=1');
  assert.equal(f.store.has(cid+'/incidents/'+eid+'/informe-oficial.pdf'),false);
  assert.equal(f.reads.some(x=>x.includes('informe-oficial.pdf')),false);
  assert.equal(f.uploads.length,0);
});
test('closure with existing official PDF also sends link only and never rewrites it',async()=>{
  const f=fixture({event_type:'incident.closed',state_label:'Cerrada'},
    {canonical:true,incident:{state:'Cerrada'}});
  const result=await f.run();
  assert.equal(result.sent,1);
  assert.equal(f.sends[0].attachments.length,0);
  assert.equal(f.uploads.length,0);
  assert.equal(f.reads.some(x=>x.includes('informe-oficial.pdf')),false);
});
test('requests use existing links; weekly still sends stored XLSX',async()=>{
  for(const event_type of ['request.created','request.resolved']){
    const f=fixture({event_type,type_label:'RENOVACION_QR',
      state_label:event_type==='request.created'?'Abierta':'Aprobada'});
    assert.equal((await f.run()).sent,1);
    assert.equal(f.sends[0].attachments.length,0);
    assert.match(f.sends[0].template.variables.CASE_URL,/openRequest=/);
    assert.equal(f.sends[0].template.variables.PLATE,'1234ABC');
    assert.equal(f.sends[0].template.variables.DWELLING,
      'Bloque 3, 2 A');
  }
  const weekly=fixture({event_type:'weekly.report',owner_user_id:null,
    type_label:'Informe semanal',period_start:'2026-12-07',
    period_end:'2026-12-14',attachment_path:cid+'/2026-12-07/Informe_Incidencias_2026-12-07.xlsx'});
  const book=weekly.dispatch.attachment_path;
  weekly.store.set(book,new Uint8Array([0x50,0x4b,0x03,0x04,1,2,3,4,5,6,7]));
  assert.equal((await weekly.run()).sent,1);
  assert.equal(weekly.sends[0].attachments[0].filename,'Informe_semanal.xlsx');
  assert.equal(weekly.sends[0].recipient,'a-admin@example.invalid');
});
test('ambiguous provider response is held for reconciliation, never repeated automatically',async()=>{
  const f=fixture({}, {providerTimeout:true});
  const result=await f.run();
  assert.equal(result.failed,1);
  assert.equal(f.dispatch.state,'failed');
  assert.equal(f.dispatch.next_attempt_at,'2099-12-31T00:00:00.000Z');
  assert.match(f.dispatch.last_error,/MANUAL_RECONCILIATION_REQUIRED/);
});
test('official report uses one canonical renderer and a separate protected download',()=>{
  const renderer=fs.readFileSync(new URL('../../assets/js/admin/incident-pdf-renderer.js',import.meta.url),'utf8');
  const server=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/official-event-pdf-server.ts',import.meta.url),'utf8');
  const worker=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url),'utf8');
  const edge=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
  assert.match(renderer,/async function renderOfficialIncidentPdf/);
  assert.match(server,/incident-pdf-renderer\.js/);
  assert.match(worker,/INCIDENT_PRIMARY_PHOTO_NOT_REGISTERED/);
  assert.match(edge,/authenticatedOfficialPdfReader\(req,incident\)/);
  assert.match(edge,/prepareGroupedOfficialPdfs\(service,\{enabled:true,limit:1,incidentId:incident.id\}\)/);
});

test('a later ROOT/type correction makes the old notification obsolete without Resend',async()=>{
  for(const changed of [
    {type:'Estacionamiento o ubicación indebida'},
    {observed_plate:'HM269WD'},
    {merged_into_incident_id:UUID(42)}
  ]){
    const f=fixture({}, {incident:changed});
    const result=await f.run();
    assert.equal(result.sent,0);
    assert.equal(result.blocked,1);
    assert.equal(f.dispatch.state,'obsolete');
    assert.match(f.dispatch.last_error,/STALE_INCIDENT_EVENT/);
    assert.equal(f.sends.length,0);
    assert.equal(f.uploads.length,0);
  }
});
