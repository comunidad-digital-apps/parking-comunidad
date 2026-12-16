// Real processOutbox logic against in-memory fakes ONLY.
// The kill switch can be turned off in this VM to exercise otherwise unreachable
// branches, but no real Supabase, Storage, Resend or network client is imported.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const {transformSync}=createRequire(import.meta.url)('esbuild');
const source=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const range=(start,end)=>{
  const first=source.indexOf(start),last=source.indexOf(end,first);
  assert.ok(first>=0&&last>first,'Could not isolate '+start);
  return source.slice(first,last);
};
const helpers=range('function weeklyBase(', 'function validateCompletedWeek(')+
  range('async function outboxBody(', 'async function authenticatedAdmin(');
const community='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const otherCommunity='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const original='2026-12-07T08:00:00.000Z';
const cutoff='2026-12-10T12:00:00.000Z';
const fresh='2026-12-10T12:00:01.000Z';
const pdfPath=id=>community+'/incidents/'+id+'/informe-oficial.pdf';
const goodPdf=new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n');
function row(id,event,kind='ADMIN',options={}){
  return {id,event_type:event,entity_id:id,community_id:community,
    recipient_user_id:kind==='OWNER'?'owner-1':'admin-1',
    recipient_email:kind==='OWNER'?'owner@example.invalid':'admin@example.invalid',
    recipient_kind:kind,attachment_path:event==='incident.closed'?pdfPath(id):null,
    state:'pending',attempts:0,created_at:fresh,next_attempt_at:null,locked_until:null,...options};
}
function fixture(rows,opts={}){
  const values=rows.map(x=>structuredClone(x));
  const uploads=new Map();
  for(const entry of values){
    if(entry.event_type==='incident.closed'&&entry.attachment_path)
      uploads.set(entry.attachment_path,goodPdf);
  }
  const incidents=new Map(),requests=new Map();
  for(const entry of values){
    if(entry.event_type.startsWith('incident.'))
      incidents.set(entry.entity_id,{id:entry.entity_id,community_id:entry.community_id,
        type:'QR no presentado',state:entry.event_type.endsWith('created')?'Abierta':'Cerrada',
        observed_plate:'PRIVATE-PLATE',close_comment:'PRIVATE-COMMENT'});
    else if(entry.event_type.startsWith('request.'))
      requests.set(entry.entity_id,{id:entry.entity_id,community_id:entry.community_id,
        type:'RENOVACION_QR',state:entry.event_type.endsWith('created')?'Abierta':'Aprobada',
        description:'PRIVATE-REQUEST'});
  }
  const sent=[],reads=[],updates=[];
  const profile={
    'admin-1':{state:'Activo',email:'admin@example.invalid'},
    'owner-1':{state:'Activo',email:'owner@example.invalid'}};
  const memberships={
    'admin-1':{state:'Activo',roles:['ADMIN']},
    'owner-1':{state:'Activo',roles:['PROPIETARIO']}};
  const env={PARKING_OUTBOX_SEND_NOT_BEFORE:cutoff,PARKING_EMAIL_DRY_RUN:'true',
    PARKING_EMAIL_TRANSPORT:'resend-with-mailapp-fallback',RESEND_API_KEY:'FAKE-NO-NETWORK',
    RESEND_FROM_EMAIL:'notificaciones@parking-comunidad.cloudns.ph',
    PARKING_MAILAPP_WEBAPP_URL:'https://script.google.com/macros/s/test/exec',
    PARKING_MAILAPP_BRIDGE_SECRET:'fake-fake-fake-fake-fake-fake-fake-fake',
    ...opts.env};
  class Query{
    constructor(table){this.table=table;this.filters=[];this.mode='select';this.patch=null;this.count=Infinity;}
    select(){return this;}
    update(patch){this.mode='update';this.patch=patch;return this;}
    eq(k,v){this.filters.push(x=>x[k]===v);return this;}
    gte(k,v){this.filters.push(x=>String(x[k])>=String(v));return this;}
    in(k,vals){this.filters.push(x=>vals.includes(x[k]));return this;}
    order(){return this;}
    limit(n){this.count=n;return this;}
    single(){return Promise.resolve(this.perform(true));}
    maybeSingle(){return Promise.resolve(this.perform(true));}
    then(ok,bad){return Promise.resolve(this.perform(false)).then(ok,bad);}
    perform(single){
      reads.push(this.table+':'+this.mode);
      let result;
      if(this.table==='parking_notification_outbox')result=values;
      else if(this.table==='incidents')result=[...incidents.values()];
      else if(this.table==='requests')result=[...requests.values()];
      else if(this.table==='profiles')result=Object.entries(profile).map(([user_id,p])=>({user_id,...p}));
      else if(this.table==='community_members')result=Object.entries(memberships).map(([user_id,p])=>({user_id,community_id:community,...p}));
      else throw new Error('Unmocked table '+this.table);
      const filtered=result.filter(x=>this.filters.every(f=>f(x))).slice(0,this.count);
      if(this.mode==='update'){
        for(const target of filtered){Object.assign(target,this.patch);updates.push({id:target.id,patch:{...this.patch}});}
        return {data:single?(filtered[0]?{id:filtered[0].id}:null):null,error:null};
      }
      return {data:single?(filtered[0]?structuredClone(filtered[0]):null):structuredClone(filtered),error:null};
    }
  }
  const service={
    from:table=>new Query(table),
    storage:{from:()=>({download:async path=>{
      reads.push('storage:'+path);
      if(!uploads.has(path))return {data:null,error:new Error('Missing attachment')};
      const bytes=uploads.get(path);
      return {data:{arrayBuffer:async()=>bytes.slice().buffer},error:null};
    }})}
  };
  const ctx={
    Date,Number,String,Uint8Array,TextDecoder,console,encodeURIComponent,
    Deno:{env:{get:key=>env[key]}},
    service,bucket:'parking-private-reports',GMAIL_CLIENT_ID:'FAKE',
    GMAIL_CLIENT_SECRET:'FAKE',GMAIL_REFRESH_TOKEN:'FAKE',
    OPERATIONAL_EMAILS_DISABLED:opts.kill??false,
    assertData:(r,label)=>{if(r.error||!r.data)throw r.error||new Error('Missing '+label);return r.data;},
    encode64:bytes=>Buffer.from(bytes).toString('base64'),
    sendWithPrimaryFailover:async(input)=>{
      const {recipient:to,event,attachments,outboxId:key}=input;
      sent.push({to,event,attachments,key});
      if(opts.sendError)throw new Error('Fake post-send provider error');
      return 'fake-provider-'+key;
    },
  };
  vm.runInNewContext(transformSync(helpers+
    '\nglobalThis.runOutbox=processOutbox;',{loader:'ts',format:'iife',target:'es2022'}).code,
    ctx,{timeout:1000});
  return {run:ctx.runOutbox,rows:values,sent,reads,updates,uploads,incidents,requests,profile,memberships,env};
}
test('real production kill switch exits without querying, changing or sending',async()=>{
  const h=fixture([row('case-1','incident.created')],{kill:true});
  assert.equal((await h.run('https://parking.example.invalid/')).mode,'MANUAL_ONLY');
  assert.equal(h.reads.length,0);assert.equal(h.updates.length,0);assert.equal(h.sent.length,0);
});
test('missing activation timestamp blocks all rows before database access',async()=>{
  const h=fixture([row('case-2','incident.created')],{env:{PARKING_OUTBOX_SEND_NOT_BEFORE:''}});
  assert.equal((await h.run('https://parking.example.invalid/')).mode,'HISTORICAL_ISOLATION_NOT_CONFIGURED');
  assert.equal(h.reads.length,0);
});
test('historic pending, failed and sending remain untouched; new item alone eligible',async()=>{
  const rows=['pending','failed','sending'].map((state,i)=>row('old-'+i,'incident.created','ADMIN',{id:'old-'+i,state,created_at:original}));
  rows.push(row('new-case','incident.created'));
  const h=fixture(rows,{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  const result=await h.run('https://parking.example.invalid/');
  assert.equal(result.sent,1);
  assert.equal(h.sent.length,1);assert.equal(h.sent[0].key,'new-case');
  for(const entry of h.rows.slice(0,3)){assert.equal(entry.attempts,0);assert.notEqual(entry.state,'sent');}
});
test('four events: exact ADMIN/OWNER audiences, private bodies and shared official PDF',async()=>{
  const rows=[
    row('create-i','incident.created'),
    row('close-i','incident.closed'),
    row('close-i','incident.closed','OWNER',{id:'close-owner'}),
    row('create-r','request.created'),
    row('resolve-r','request.resolved'),
    row('resolve-r','request.resolved','OWNER',{id:'resolve-owner'})
  ];
  const h=fixture(rows,{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  const result=await h.run('https://parking.example.invalid/',20);
  assert.equal(result.sent,6);assert.equal(result.failed,0);assert.equal(h.sent.length,6);
  assert.deepEqual([...h.sent.map(s=>s.to)].sort(),
    ['admin@example.invalid','admin@example.invalid','admin@example.invalid',
     'admin@example.invalid','owner@example.invalid','owner@example.invalid'].sort());
  for(const m of h.sent){
    assert.match(m.event.caseUrl,/open(?:Incident|Request)=/);
    assert.ok(!JSON.stringify(m.event).includes('PRIVATE-PLATE'));
    assert.ok(!JSON.stringify(m.event).includes('PRIVATE-COMMENT'));
    assert.ok(!JSON.stringify(m.event).includes('PRIVATE-REQUEST'));
    const expected=m.key==='close-i'||m.key==='close-owner'?1:0;
    assert.equal(m.attachments.length,expected);
  }
  const admin=h.sent.find(x=>x.key==='close-i');
  const owner=h.sent.find(x=>x.key==='close-owner');
  assert.equal(admin.attachments[0].content,owner.attachments[0].content,
    'OWNER and ADMIN must receive byte-identical official incident PDFs');
  assert.equal(admin.attachments[0].filename,owner.attachments[0].filename);
});
test('dry run restores pending state and attempt counter, sends nothing',async()=>{
  const h=fixture([row('dry-i','incident.closed')]);
  const result=await h.run('https://parking.example.invalid/');
  assert.equal(result.sent,0);assert.equal(h.sent.length,0);assert.equal(h.rows[0].state,'pending');
  assert.equal(h.rows[0].attempts,0);
  assert.equal(h.reads.filter(x=>x.startsWith('storage:')).length,1);
});
test('invalid email, revoked membership and role all fail closed before Storage and Resend',async()=>{
  const h=fixture([row('wrong-email','incident.closed','OWNER')],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  h.profile['owner-1'].email='new@example.invalid';
  let result=await h.run('https://parking.example.invalid/');
  assert.equal(result.failed,1);assert.equal(h.rows[0].state,'failed');assert.equal(h.sent.length,0);
  assert.equal(h.reads.some(x=>x.startsWith('storage:')),false);
  const h2=fixture([row('revoked','incident.closed','OWNER')],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  h2.memberships['owner-1'].roles=['CONTROL'];
  result=await h2.run('https://parking.example.invalid/');
  assert.equal(result.failed,1);assert.equal(h2.sent.length,0);
});
test('foreign-community and malformed attachment paths are rejected',async()=>{
  const h=fixture([row('bad-path','incident.closed','ADMIN',
    {attachment_path:otherCommunity+'/incidents/bad-path/informe-oficial.pdf'})],
    {env:{PARKING_EMAIL_DRY_RUN:'false'}});
  const result=await h.run('https://parking.example.invalid/');
  assert.equal(result.failed,1);assert.equal(h.sent.length,0);
  assert.equal(h.reads.some(x=>x.startsWith('storage:')),false);
});
test('missing PDF, malformed PDF and absent closure attachment never send',async()=>{
  const noFile=fixture([row('no-file','incident.closed')],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  noFile.uploads.clear();
  assert.equal((await noFile.run('https://parking.example.invalid/')).failed,1);
  const invalid=fixture([row('wrong-bytes','incident.closed')],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  invalid.uploads.set(pdfPath('wrong-bytes'),new TextEncoder().encode('not a PDF'));
  assert.equal((await invalid.run('https://parking.example.invalid/')).failed,1);
  const absent=fixture([row('missing-path','incident.closed','ADMIN',{attachment_path:null})],
    {env:{PARKING_EMAIL_DRY_RUN:'false'}});
  const out=await absent.run('https://parking.example.invalid/');
  assert.equal(out.blocked,1);assert.equal(absent.rows[0].attempts,0);
  for(const h of [noFile,invalid,absent])assert.equal(h.sent.length,0);
});
test('orphan creation is made obsolete, while orphan close fails, preserving audit',async()=>{
  const orphan=fixture([row('orphan-i','incident.created')],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  orphan.incidents.clear();
  let result=await orphan.run('https://parking.example.invalid/');
  assert.equal(result.blocked,1);assert.equal(orphan.rows[0].state,'obsolete');assert.equal(orphan.sent.length,0);
  const close=fixture([row('orphan-c','incident.closed')],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  close.incidents.clear();
  result=await close.run('https://parking.example.invalid/');
  assert.equal(result.failed,1);assert.equal(close.rows[0].state,'failed');assert.equal(close.sent.length,0);
});
test('ambiguous post-provider failure is held for manual review and is not retried',async()=>{
  const h=fixture([row('ambiguous','incident.created')],{
    env:{PARKING_EMAIL_DRY_RUN:'false'},sendError:true
  });
  const result=await h.run('https://parking.example.invalid/');
  assert.equal(result.failed,1);assert.equal(h.sent.length,1);
  assert.equal(h.rows[0].state,'failed');
  assert.equal(h.rows[0].next_attempt_at,'2099-12-31T00:00:00.000Z');
  assert.match(h.rows[0].last_error,/REVISIÓN MANUAL/);
  const retry=await h.run('https://parking.example.invalid/');
  assert.equal(retry.sent,0);assert.equal(h.sent.length,1);
});

test('current-week report: only active ADMIN, exact XLSX bytes and filename, no case link',async()=>{
  const reportId='2026-week-50-fixture';
  const path=community+'/2026-12-07/Informe_Incidencias_2026-12-07.xlsx';
  const weekly=row(reportId,'weekly.report','ADMIN',{id:'weekly-admin',attachment_path:path});
  const h=fixture([weekly],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  const bytes=new Uint8Array([0x50,0x4b,0x03,0x04,0x01,0x02,0x03,0x04]);
  h.uploads.set(path,bytes);
  const result=await h.run('https://parking.example.invalid/');
  assert.equal(result.sent,1);
  assert.equal(result.failed,0);
  assert.equal(h.sent.length,1);
  const sent=h.sent[0];
  assert.equal(sent.to,'admin@example.invalid');
  assert.equal(sent.event.eventType,'weekly.report');
  assert.equal(sent.event.caseUrl,undefined);
  assert.equal(sent.attachments.length,1);
  assert.equal(sent.attachments[0].filename,'Informe_semanal.xlsx');
  assert.equal(sent.attachments[0].content,Buffer.from(bytes).toString('base64'));
  assert.ok(!JSON.stringify(sent).includes('PRIVATE-PLATE'));
  assert.equal(h.rows[0].state,'sent');
});
test('weekly report corrupted XLSX or revoked ADMIN must not reach transport',async()=>{
  const path=community+'/2026-12-07/Informe_Incidencias_2026-12-07.xlsx';
  const make=()=>fixture([row('report-id','weekly.report','ADMIN',{
    id:'weekly-invalid',attachment_path:path
  })],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  const invalid=make();
  invalid.uploads.set(path,new TextEncoder().encode('not a workbook'));
  assert.equal((await invalid.run('https://parking.example.invalid/')).failed,1);
  assert.equal(invalid.sent.length,0);
  const revoked=make();
  revoked.memberships['admin-1'].roles=['CONTROL'];
  revoked.uploads.set(path,new Uint8Array([0x50,0x4b,0x03,0x04]));
  assert.equal((await revoked.run('https://parking.example.invalid/')).failed,1);
  assert.equal(revoked.sent.length,0);
  assert.equal(revoked.reads.some(x=>x.startsWith('storage:')),false);
});
test('cutoff excludes all historical report records without reading private XLSX',async()=>{
  const path=community+'/2026-12-07/Informe_Incidencias_2026-12-07.xlsx';
  const h=fixture([row('old-report','weekly.report','ADMIN',{
    id:'weekly-historic',created_at:original,attachment_path:path
  })],{env:{PARKING_EMAIL_DRY_RUN:'false'}});
  h.uploads.set(path,new Uint8Array([0x50,0x4b,0x03,0x04]));
  const result=await h.run('https://parking.example.invalid/');
  assert.equal(result.sent,0);
  assert.equal(h.sent.length,0);
  assert.equal(h.rows[0].state,'pending');
  assert.ok(!h.reads.some(x=>x.startsWith('storage:')));
});
