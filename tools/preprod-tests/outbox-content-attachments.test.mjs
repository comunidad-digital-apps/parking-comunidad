// Offline checks only; no Supabase, Storage or Gmail calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const {transformSync}=createRequire(import.meta.url)('esbuild');
const src=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const range=(start,end)=>{
  const a=src.indexOf(start),b=src.indexOf(end,a);
  assert.ok(a>=0&&b>a,'Missing code: '+start);
  return src.slice(a,b);
};
let fakeData={id:'case-1',type:'Otro',state:'Cerrada',
  close_comment:'ADMIN PRIVATE COMMENT',observed_plate:'1234ABC',description:'PRIVATE DETAILS'};
let fakeError=null;
const queries=[];
const service={
 from(table){return {table,filters:[],select(){return this;},
 eq(k,v){this.filters.push([k,v]);return this;},
 async maybeSingle(){queries.push({table:this.table,filters:this.filters});
 return {data:fakeData,error:fakeError};}};}
};
const ctx={fns:{},service,encodeURIComponent};
const isolated=range('function weeklyBase(', 'function validateCompletedWeek(')+
 range('async function outboxBody(', 'function outboxSendNotBefore(')+
 range('function outboxAttachmentError(', 'async function processOutbox(')+
 '\nglobalThis.fns.paths=outboxAttachmentError;globalThis.fns.body=outboxBody;';
vm.runInNewContext(transformSync(isolated,{loader:'ts',format:'iife',target:'es2022'}).code,ctx,{timeout:1000});
const {paths,body}=ctx.fns;
const root='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const incident='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const report='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const incidentRow={event_type:'incident.closed',community_id:root,entity_id:incident};
const official=root+'/incidents/'+incident+'/informe-oficial.pdf';
test('official incident PDF tied to community and exact incident',()=>{
 assert.equal(paths({...incidentRow,attachment_path:official}),null);
 for(const path of ['',root+'/incidents/'+report+'/informe-oficial.pdf',
 'other/incidents/'+incident+'/informe-oficial.pdf',
 root+'/incidents/'+incident+'/../../private.pdf',
 root+'/incidents/'+incident+'/other.pdf'])
   assert.match(paths({...incidentRow,attachment_path:path}),/path mismatch/);
});
test('weekly XLSX original and versions restricted to correct community',()=>{
 const base={event_type:'weekly.report',community_id:root,entity_id:report};
 const prefix=root+'/2026-12-07/';
 assert.equal(paths({...base,attachment_path:prefix+'Informe_Incidencias_2026-12-07.xlsx'}),null);
 assert.equal(paths({...base,attachment_path:prefix+'versions/'+report+'/informe.xlsx'}),null);
 for(const path of ['other/2026-12-07/Informe_Incidencias_2026-12-07.xlsx',
 root+'/2026-12-07/Informe_Incidencias_2026-12-08.xlsx',
 root+'/2026-12-07/versions/../../other.xlsx',
 root+'/broken/Informe_Incidencias_broken.xlsx',''])
   assert.match(paths({...base,attachment_path:path}),/path mismatch/);
});
test('creation and request events reject unexpected attachments',()=>{
 for(const event_type of ['incident.created','request.created','request.resolved']){
   assert.equal(paths({event_type,attachment_path:''}),null);
   assert.match(paths({event_type,attachment_path:official}),/Unexpected attachment/);
 }
});
test('messages for all four events omit sensitive details',async()=>{
 for(const event_type of ['incident.created','incident.closed','request.created','request.resolved']){
   fakeData={...fakeData,state:event_type==='request.resolved'?'Aprobada':event_type.endsWith('created')?'Abierta':'Cerrada'};
   const msg=await body({event_type,entity_id:'case-1',community_id:root},'https://parking.example.invalid/');
   assert.ok(msg.subject.includes(event_type.startsWith('incident.')?'Incidencia':'Solicitud'));
   assert.ok(msg.body.includes('case-1'));
   assert.ok(msg.body.includes('requiere iniciar sesión'));
   assert.ok(msg.body.includes(event_type.startsWith('incident.')?'openIncident':'openRequest'));
   for(const secret of ['ADMIN PRIVATE COMMENT','1234ABC','PRIVATE DETAILS'])
     assert.ok(!msg.body.includes(secret));
   const last=queries.at(-1);
   assert.equal(last.table,event_type.startsWith('incident.')?'incidents':'requests');
   assert.ok(last.filters.some(([k,v])=>k==='community_id'&&v===root));
 }
});
test('orphan creation suppressed while orphan closure fails closed',async()=>{
 fakeData=null;
 for(const event_type of ['incident.created','request.created'])
   assert.equal(await body({event_type,community_id:root,entity_id:'missing'},'https://parking.example.invalid/'),null);
 for(const event_type of ['incident.closed','request.resolved'])
   await assert.rejects(body({event_type,community_id:root,entity_id:'missing'},'https://parking.example.invalid/'),/Missing case/);
 fakeData={id:'case-1',state:'Cerrada',type:'Otro'};
 fakeError=new Error('database unavailable');
 await assert.rejects(body({...incidentRow,entity_id:'case-1'},'https://parking.example.invalid/'),/database unavailable/);
 fakeError=null;
});
test('worker guards block before download, inspect bytes before any send',()=>{
 assert.match(src,/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false';/);
 const process=range('async function processOutbox(','async function authenticatedAdmin(');
 const kill=process.indexOf('if(OPERATIONAL_EMAILS_DISABLED)');
 const cutoff=process.indexOf('if(!cutoff)return');
 const auth=process.indexOf('outboxRecipientAuthorizationError(row,p,m.error?null:m.data)');
 const path=process.indexOf('outboxAttachmentError(row)');
 const download=process.indexOf('.download(row.attachment_path)');
 const pdf=process.indexOf('Incident attachment is not a complete PDF');
 const xlsx=process.indexOf('Weekly attachment is not an XLSX ZIP container');
 const dry=process.indexOf("Deno.env.get('PARKING_EMAIL_DRY_RUN')");
 const send=process.indexOf('sendWithPrimaryFailover(');
 assert.ok(kill>=0&&kill<cutoff&&cutoff<auth&&auth<path&&path<download&&download<pdf&&pdf<dry&&xlsx<dry&&dry<send);
 assert.match(process,/\.gte\('created_at',cutoff\)/);
 assert.match(process,/bytes\.length>12\*1024\*1024/);
 assert.match(process,/next_attempt_at:delay/);
 assert.match(process,/sendAttempted\?'REVISIÓN MANUAL/);
});
