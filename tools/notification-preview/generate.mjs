// Offline, reviewable preview of all notification messages.
// Extracts the real production body/MIME formatters, but never imports the Deno
// function, never creates a Supabase client, and cannot call Gmail or Storage.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {createHash,randomUUID} from 'node:crypto';
const {transformSync}=createRequire(import.meta.url)('esbuild');
const source=readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
const range=(start,end)=>{
  const from=source.indexOf(start),to=source.indexOf(end,from);
  if(from<0||to<=from)throw new Error('Production notification formatter missing: '+start);
  return source.slice(from,to);
};
const fixtureCommunity='00000000-0000-4000-8000-000000000001';
const fixtureIncident='00000000-0000-4000-8000-000000000002';
const fixtureRequest='00000000-0000-4000-8000-000000000003';
const recipientMap=Object.freeze({
  ADMIN:'admin-preview@example.invalid',
  OWNER:'owner-preview@example.invalid'
});
const bodyAndMime=range('function gmailMimeHeader(', 'async function sendViaGmailApi(')+
  range('async function outboxBody(','function outboxSendNotBefore(');
const pdf=new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n');
// A non-user, non-production, syntactically valid sample. The actual incident
// attachment is unchanged: both real audiences receive the SAME private PDF.
const sampleData=Object.freeze({
 incidents:{
  id:fixtureIncident,community_id:fixtureCommunity,
  type:'QR no presentado',state:'Cerrada',
  observed_plate:'NEVER-EXPOSE-PLATE',close_comment:'NEVER-EXPOSE-ADMIN-COMMENT'
 },
 requests:{
  id:fixtureRequest,community_id:fixtureCommunity,
  type:'RENOVACION_QR',state:'Aprobada',
  description:'NEVER-EXPOSE-REQUEST-NOTES'
 }
});
const cases=Object.freeze([
 {event_type:'incident.created',recipient_kind:'ADMIN',state:'Abierta'},
 {event_type:'incident.closed',recipient_kind:'ADMIN',state:'Cerrada'},
 {event_type:'incident.closed',recipient_kind:'OWNER',state:'Cerrada'},
 {event_type:'request.created',recipient_kind:'ADMIN',state:'Abierta'},
 {event_type:'request.resolved',recipient_kind:'ADMIN',state:'Aprobada'},
 {event_type:'request.resolved',recipient_kind:'OWNER',state:'Aprobada'}
]);
export async function buildNotificationPreview(){
  // All external dependencies are deliberately absent. A network call from
  // source would fail rather than escape the VM sandbox.
  let seen=0;
  let requestedState='';
  const service={
    from(table){
      if(!['incidents','requests'].includes(table))throw new Error('Unexpected data access '+table);
      const filters=[];
      return {
        select(){return this;},
        eq(k,v){filters.push([k,v]);return this;},
        async maybeSingle(){
          seen++;
          if(filters.some(([k,v])=>k==='community_id'&&v!==fixtureCommunity))
            throw new Error('Fixture community mismatch');
          const fixture=sampleData[table];
          return {data:{...fixture,state:requestedState},error:null};
        }
      };
    }
  };
  const ctx={
    service,encodeURIComponent,TextEncoder,Uint8Array,String,Buffer,
    GMAIL_SENDER_EMAIL:'parking-preview@example.invalid',
    crypto:{randomUUID:()=>randomUUID()},
    encode64:bytes=>Buffer.from(bytes).toString('base64'),
    previewFns:{}
  };
  vm.runInNewContext(transformSync(bodyAndMime+
    '\nglobalThis.previewFns={outboxBody,gmailRawMessage};',
    {loader:'ts',format:'iife',target:'es2022'}).code,ctx,{timeout:1000});
  const entries=[];
  for(const [index,c] of cases.entries()){
    const incident=c.event_type.startsWith('incident.');
    const entity_id=incident?fixtureIncident:fixtureRequest;
    // Mock SELECT only: authentic body logic, deterministic synthetic state.
    requestedState=c.state;
    const msg=await ctx.previewFns.outboxBody({
      ...c,entity_id,community_id:fixtureCommunity
    },'https://parking.example.invalid/');
    if(!msg)throw new Error('Missing synthetic fixture');
    const to=recipientMap[c.recipient_kind];
    const attachments=c.event_type==='incident.closed'?
      [{filename:'Informe_incidencia.pdf',content:Buffer.from(pdf).toString('base64')}]:[];
    const messageId='00000000-0000-4000-8000-'+String(index+10).padStart(12,'0');
    const mime=ctx.previewFns.gmailRawMessage(to,msg.subject,msg.body,attachments,messageId);
    // Inspectable MIME bytes using actual production formatter; nothing transmitted.
    const decoded=Buffer.from(mime.replace(/-/g,'+').replace(/_/g,'/'),'base64');
    if(!decoded.toString('utf8').includes('To: '+to))throw new Error('MIME destination mismatch');
    entries.push({
      event_type:c.event_type,recipient_kind:c.recipient_kind,
      to,subject:msg.subject,body:msg.body,
      attachment:attachments.length?{
        filename:attachments[0].filename,size_bytes:pdf.byteLength,
        sha256:createHash('sha256').update(pdf).digest('hex'),
        fixture_only:true
      }:null,
      mime_sha256:createHash('sha256').update(decoded).digest('hex'),
      preview_only:true
    });
  }
  if(seen!==entries.length)throw new Error('Some event payloads were not generated');
  const closure=entries.filter(x=>x.event_type==='incident.closed');
  if(closure.length!==2||closure[0].attachment.sha256!==closure[1].attachment.sha256)
    throw new Error('Official PDFs must be identical for both audiences');
  return {
    mode:'OFFLINE_REVIEW_ONLY',
    production_emails_disabled:/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false';/.test(source),
    source:'supabase/functions/parking-notifications/index.ts',
    recipients:'SYNTHETIC_EXAMPLE_INVALID_ONLY',
    live_dispatch:false,
    historical_outbox_access:false,
    gmail_api_access:false,
    storage_access:false,
    approval_required_for_real_test:true,
    sample_pdf_is_real_report:false,
    messages:entries
  };
}
