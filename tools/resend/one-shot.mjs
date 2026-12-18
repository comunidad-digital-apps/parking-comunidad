// Manual Resend pilot, independent from Supabase/outbox/cron.
// Review generates a synthetic draft with an immutable digest; sending needs
// two independently supplied approval gates and a one-time reservation.
// No real network request is made unless sendApprovedPilot is invoked.
import {readFileSync,writeFileSync,mkdirSync,openSync,closeSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {homedir} from 'node:os';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const compiled=buildSync({
  entryPoints:[new URL('../../supabase/functions/parking-notifications/resend-mail.ts',import.meta.url).pathname],
  bundle:true,format:'esm',platform:'neutral',target:'es2022',write:false
}).outputFiles[0].text;
const {renderResendMail}=await import('data:text/javascript;base64,'+
  Buffer.from(compiled).toString('base64'));
const TO='alanmulloa@gmail.com';
const FROM='Parking Comunidad · No responder <notificaciones@parking-comunidad.cloudns.ph>';
const CONFIRM='AUTORIZO UN CORREO REAL DE PRUEBA RESEND';
const APPROVED='YES_ONE_RESEND_TEST_EMAIL';
const sha=s=>createHash('sha256').update(s).digest('hex');
const EMAIL_ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function files(directory,id){
  if(!EMAIL_ID.test(id))throw new Error('Invalid review id');
  const root=resolve(directory||join(homedir(),'.config','parking-comunidad','resend-pilot'));
  return {root,review:join(root,id+'.json'),claim:join(root,id+'.reserved.json')};
}
function draft(){
  const data=renderResendMail({eventType:'incident.created',
    reference:'MAIL-RESEND-TEST-001',type:'Prueba técnica ficticia',
    status:'No operativa'},process.env.PARKING_APP_URL);
  const notice='PRUEBA CONTROLADA - DATOS FICTICIOS. No existe ninguna incidencia real.';
  const html=data.html.replace(
    '<tr><td style="padding:28px">',
    '<tr><td style="padding:28px"><p style="font-weight:bold;background:#fff2b0;padding:12px">'+notice+'</p>'
  );
  if(html===data.html)throw new Error('Pilot warning missing');
  return {
    from:FROM,to:[TO],subject:'[PRUEBA - NO OPERATIVO] '+data.subject,
    html,text:notice+'\n\n'+data.text,attachments:[],
  };
}
export function prepareResendPilot({directory,clock=Date}={}){
  const id=randomUUID(),now=new clock(),message=draft();
  const payload={schema:1,id,created_at:now.toISOString(),
    expires_at:new clock(now.getTime()+20*60_000).toISOString(),
    purpose:'ONE_SYNTHETIC_RESEND_TEST',message};
  const digest=sha(JSON.stringify(payload)),path=files(directory,id);
  mkdirSync(path.root,{recursive:true,mode:0o700});
  writeFileSync(path.review,JSON.stringify({payload,digest},null,2),{flag:'wx',mode:0o600});
  return {id,digest,review_file:path.review,message,expires_at:payload.expires_at,mailSent:false};
}
export async function sendApprovedResendPilot({
  id,digest,confirm,directory,
  approval=process.env.PARKING_RESEND_TEST_LIVE_APPROVED,
  keyFile=join(homedir(),'.config','parking-comunidad','resend-api-key'),
  transport=fetch,clock=Date
}){
  if(confirm!==CONFIRM || approval!==APPROVED)throw new Error('Missing explicit independent approval');
  const path=files(directory,id);
  const {payload,digest:stored}=JSON.parse(readFileSync(path.review,'utf8'));
  if(payload?.id!==id||payload.schema!==1||payload.purpose!=='ONE_SYNTHETIC_RESEND_TEST'||
    stored!==digest||sha(JSON.stringify(payload))!==digest)
    throw new Error('Reviewed content does not match digest');
  if(JSON.stringify(payload.message)!==JSON.stringify(draft()))
    throw new Error('Pilot template changed; review again');
  const now=new clock().getTime();
  if(!Number.isFinite(now)||now<new clock(payload.created_at).getTime()||
    now>new clock(payload.expires_at).getTime())
    throw new Error('Review expired or clock invalid');
  const mode=statSync(keyFile).mode;
  if((mode&0o077)!==0)throw new Error('Resend key file is accessible by other users');
  const apiKey=readFileSync(keyFile,'utf8').trim();
  if(!/^re_[a-zA-Z0-9_-]{8,}$/.test(apiKey))throw new Error('Resend sending key not configured');
  // Durable lock before calling provider. Failures are ambiguous: never retry.
  let fd;
  try{fd=openSync(path.claim,'wx',0o600);}catch{throw new Error('Already attempted; reconcile manually, do not resend');}
  try{writeFileSync(fd,JSON.stringify({id,digest,status:'MANUAL_RECONCILIATION_REQUIRED',at:new clock().toISOString()}));}
  finally{closeSync(fd);}
  try{
    const response=await transport('https://api.resend.com/emails',{
      method:'POST',headers:{authorization:'Bearer '+apiKey,
        'Content-Type':'application/json','Idempotency-Key':'parking-resend-pilot-'+id},
      body:JSON.stringify(payload.message),signal:AbortSignal.timeout(20000)
    });
    const data=await response.json().catch(()=>null);
    if(!response.ok||!data||typeof data.id!=='string'||
      !/^[a-zA-Z0-9-]{8,100}$/.test(data.id))throw new Error('Provider response uncertain');
    writeFileSync(path.claim,JSON.stringify({id,digest,status:'ACCEPTED_BY_RESEND',
      provider_message_id:data.id,at:new clock().toISOString()}),{mode:0o600});
    return {status:'ACCEPTED_BY_RESEND',provider_message_id:data.id,recipient:TO,deliveryConfirmed:false};
  }catch{
    throw new Error('Resend delivery uncertain; do not retry before checking Resend logs and inbox');
  }
}
export const PILOT_CONFIRMATION=CONFIRM;
if(process.argv[1] && resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
  const action=process.argv[2];
  const option=k=>{const i=process.argv.indexOf('--'+k);return i<0?undefined:process.argv[i+1];};
  try{
    if(action==='prepare'){
      console.log(JSON.stringify(prepareResendPilot(),null,2));
    }else if(action==='send'){
      console.log(JSON.stringify(await sendApprovedResendPilot({
        id:option('id'),digest:option('digest'),confirm:option('confirm')
      }),null,2));
    }else{
      console.error('Use: node tools/resend/one-shot.mjs prepare');
      console.error('Send requires exact review digest, separate approval and a secret key file.');
      process.exitCode=2;
    }
  }catch(err){
    console.error(String(err));
    process.exitCode=1;
  }
}
