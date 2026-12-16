// Manual single-message Gmail tester. No Supabase, Storage, outbox, cron or real cases.
import {readFileSync,writeFileSync,mkdirSync,openSync,closeSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {buildNotificationPreview} from '../notification-preview/generate.mjs';
const {transformSync}=createRequire(import.meta.url)('esbuild');
const EMAIL=/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const APPROVAL='AUTORIZO UN SOLO CORREO DE PRUEBA',RELEASE='YES_I_APPROVE_ONE_TEST_EMAIL';
const sha=data=>createHash('sha256').update(data).digest('hex');
const source=readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
if(!/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false';/.test(source))
  throw new Error('Production MANUAL_ONLY guard missing: tester disabled');
const from=source.indexOf('function gmailMimeHeader('),to=source.indexOf('async function sendViaGmailApi(',from);
if(from<0||to<=from)throw new Error('Production MIME formatter missing');
const mimeSource=source.slice(from,to);
function validEmail(value){
  const email=String(value||'').trim().toLowerCase();
  if(!EMAIL.test(email)||/[,;\r\n<>]/.test(email)||email.endsWith('.invalid'))
    throw new Error('One valid non-fixture email is required');
  return email;
}
function validateRecipient(to,env){
  const allowed=validEmail(env.PARKING_TEST_MAIL_ALLOWED_TO);
  if(to!==allowed)throw new Error('Address is not the explicitly allowed test recipient');
}
export function syntheticPdf(){
  const stream='BT\n/F1 14 Tf\n48 760 Td\n(PRUEBA CONTROLADA - DATOS FICTICIOS) Tj\nET\n';
  const objects=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'endstream'
  ];
  let pdf='%PDF-1.4\n',offsets=[0];
  for(let i=0;i<objects.length;i++){
    offsets.push(Buffer.byteLength(pdf));
    pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n';
  }
  const xref=Buffer.byteLength(pdf);
  pdf+='xref\n0 6\n0000000000 65535 f \n';
  for(let i=1;i<offsets.length;i++)pdf+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
  pdf+='trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  return Buffer.from(pdf);
}
function payloadHash(payload){return sha(JSON.stringify(payload));}
function stateDir(directory){return resolve(directory||'.parking-mail-test');}
function statePath(directory,id,suffix){
  if(!UUID.test(id))throw new Error('Invalid review id');
  return join(stateDir(directory),'review-'+id+suffix);
}
export async function prepareTest({eventType,audience,to,directory,env=process.env,clock=Date}){
  const recipient=validEmail(to);validateRecipient(recipient,env);
  const preview=await buildNotificationPreview();
  if(!preview.production_emails_disabled||preview.messages.length!==6)
    throw new Error('Offline preview or kill switch verification failed');
  const matches=preview.messages.filter(m=>m.event_type===eventType&&m.recipient_kind===audience);
  if(matches.length!==1)throw new Error('Unsupported event and audience');
  const m=matches[0],id=randomUUID(),createdAt=new clock().toISOString();
  const pdf=eventType==='incident.closed'?syntheticPdf():null;
  const message={
    to:recipient,
    subject:'[PRUEBA CONTROLADA - NO OPERATIVO] '+m.subject,
    body:'PRUEBA CONTROLADA. Datos ficticios, no corresponde a una incidencia real.\n\n'+m.body,
    attachments:pdf?[{filename:'Informe_incidencia_PRUEBA.pdf',content:pdf.toString('base64')}]:[]
  };
  const payload={
    version:1,id,event_type:eventType,audience,created_at:createdAt,
    expires_at:new clock(new clock(createdAt).getTime()+20*60_000).toISOString(),
    message,attachment_sha256:pdf?sha(pdf):null,source:'OFFLINE_SYNTHETIC_ONLY'
  };
  const digest=payloadHash(payload),dir=stateDir(directory);
  mkdirSync(dir,{recursive:true,mode:0o700});
  const file=statePath(dir,id,'.json');
  writeFileSync(file,JSON.stringify({payload,digest},null,2),{flag:'wx',mode:0o600});
  return {id,digest,payload,review_file:file};
}
function rawMime(message,id,sender){
  const code=transformSync(mimeSource+'\nglobalThis.make=gmailRawMessage;',{
    loader:'ts',format:'iife',target:'es2022'
  }).code;
  const ctx={
    GMAIL_SENDER_EMAIL:sender,crypto:{randomUUID},
    encode64:bytes=>Buffer.from(bytes).toString('base64'),TextEncoder
  };
  vm.runInNewContext(code,ctx,{timeout:1000});
  return ctx.make(message.to,message.subject,message.body,message.attachments,id);
}
export async function gmailTransport({raw,env,fetchImpl=fetch}){
  const client=env.GMAIL_CLIENT_ID,secret=env.GMAIL_CLIENT_SECRET,refresh=env.GMAIL_REFRESH_TOKEN;
  if(!client||!secret||!refresh)throw new Error('Missing Gmail OAuth credentials');
  const auth=await fetchImpl('https://oauth2.googleapis.com/token',{
    method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({client_id:client,client_secret:secret,refresh_token:refresh,grant_type:'refresh_token'})
  });
  const access=await auth.json();
  if(!auth.ok||!access.access_token)throw new Error('Gmail OAuth rejected');
  const resp=await fetchImpl('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{
    method:'POST',headers:{authorization:'Bearer '+access.access_token,'content-type':'application/json'},
    body:JSON.stringify({raw})
  });
  const data=await resp.json().catch(()=>({}));
  if(!resp.ok||!data.id)throw new Error('Gmail result rejected or uncertain');
  return String(data.id);
}
export async function sendApprovedTest({id,digest,confirm,directory,env=process.env,clock=Date,transport=gmailTransport}){
  if(confirm!==APPROVAL||env.PARKING_TEST_MAIL_SEND_APPROVED!==RELEASE)
    throw new Error('Missing two independent explicit approval gates');
  const record=JSON.parse(readFileSync(statePath(directory,id,'.json'),'utf8'));
  const payload=record.payload;
  if(payload?.id!==id||digest!==record.digest||payloadHash(payload)!==digest)
    throw new Error('Review SHA256 or content mismatch');
  if(payload.version!==1||payload.source!=='OFFLINE_SYNTHETIC_ONLY')
    throw new Error('Unexpected non-synthetic content');
  const now=new clock().getTime();
  if(!Number.isFinite(now)||now<new clock(payload.created_at).getTime()||
    now>new clock(payload.expires_at).getTime())
    throw new Error('Review expired or clock invalid');
  const recipient=validEmail(payload.message.to);validateRecipient(recipient,env);
  const preview=await buildNotificationPreview();
  const original=preview.messages.find(m=>m.event_type===payload.event_type&&m.recipient_kind===payload.audience);
  if(!original||payload.message.subject!=='[PRUEBA CONTROLADA - NO OPERATIVO] '+original.subject||
    payload.message.body!=='PRUEBA CONTROLADA. Datos ficticios, no corresponde a una incidencia real.\n\n'+original.body)
    throw new Error('Review no longer matches synthetic production-format preview');
  const pdf=payload.event_type==='incident.closed'?syntheticPdf():null;
  const files=payload.message.attachments;
  if(!Array.isArray(files)||files.length!==(pdf?1:0)||
    (pdf&&(files[0].filename!=='Informe_incidencia_PRUEBA.pdf'||
       files[0].content!==pdf.toString('base64')||payload.attachment_sha256!==sha(pdf)))||
    (!pdf&&payload.attachment_sha256!==null))
    throw new Error('Attachment not identical to synthetic approved fixture');
  const sender=validEmail(env.PARKING_TEST_GMAIL_SENDER_EMAIL);
  const raw=rawMime(payload.message,id,sender);
  // One-time atomic claim BEFORE network attempt, never automatically unlocked.
  const lock=statePath(directory,id,'.locked');
  let fd;
  try{fd=openSync(lock,'wx',0o600);}
  catch{throw new Error('Already attempted: reconcile manually, do not resend');}
  try{writeFileSync(fd,JSON.stringify({
    id,to:recipient,digest,status:'MANUAL_RECONCILIATION_REQUIRED',at:new clock().toISOString()
  })+'\n');}finally{closeSync(fd);}
  try{
    const providerId=await transport({raw,env,to:recipient});
    writeFileSync(lock,JSON.stringify({
      id,to:recipient,digest,status:'ACCEPTED_BY_GMAIL',provider_message_id:providerId,
      at:new clock().toISOString()
    })+'\n',{flag:'w',mode:0o600});
    return {status:'ACCEPTED_BY_GMAIL',id,to:recipient,provider_message_id:providerId};
  }catch{
    throw new Error('Uncertain Gmail delivery: manual reconciliation required; retry blocked');
  }
}
export const APPROVAL_PHRASE=APPROVAL;
