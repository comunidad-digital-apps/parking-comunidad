// Server-only, signed bridge client. No Gmail API fallback. Never import in
// browser. This module cannot call Apps Script unless its caller permits it.
export type MailAppEvent = {
  eventType: 'incident.created'|'incident.closed'|'request.created'|'request.resolved'|'weekly.report';
  resolution?: 'approved'|'rejected';
  reference?: string; type?: string; status?: string; caseUrl?: string;
};
export type MailAppAttachment = {filename:string;content:string};
const action='mail.outbox.send';
function hex(bytes:ArrayBuffer):string {
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function makeSignedMailAppRequest(input:{
  outboxId:string;recipient:string;event:MailAppEvent;attachments:MailAppAttachment[]
},secret:string,now=Math.floor(Date.now()/1000),nonce=crypto.randomUUID()){
  if(secret.length<32)throw new Error('Apps Script bridge signing key missing');
  const ts=String(now);
  // Canonical ASCII-only JSON avoids Google Apps Script's Unicode HMAC
  // byte interpretation mismatch; JSON.parse reconstructs original text.
  const payloadJson=JSON.stringify(input).replace(/[\u007f-\uffff]/g,
    ch=>'\\u'+ch.charCodeAt(0).toString(16).padStart(4,'0'));
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),
    {name:'HMAC',hash:'SHA-256'},false,['sign']);
  const digest=await crypto.subtle.sign('HMAC',key,
    new TextEncoder().encode([ts,nonce,action,payloadJson].join('\n')));
  return {ts,nonce,action,payloadJson,signature:hex(digest)};
}
export async function sendViaAppsScript(input:{
  outboxId:string;recipient:string;event:MailAppEvent;attachments:MailAppAttachment[]
},env:{url:string;secret:string},fetchImpl:typeof fetch=fetch):Promise<string>{
  // No fallback, no discovery. Invalid config fails closed before dispatch.
  if(!env.url||!env.secret)throw new Error('Apps Script transport not configured');
  const endpoint=new URL(env.url);
  if(endpoint.protocol!=='https:'||endpoint.hostname!=='script.google.com'||
     !/^\/macros\/s\/[^/]+\/exec$/.test(endpoint.pathname)||
     endpoint.search||endpoint.hash||endpoint.username||endpoint.password)
    throw new Error('Apps Script endpoint must be the configured Web App /exec URL');
  const request=await makeSignedMailAppRequest(input,env.secret);
  // Apps Script ContentService redirects responses; fetch follows only to
  // Google's script content host. Never include secret in URL query strings.
  const response=await fetchImpl(endpoint.toString(),{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify(request),redirect:'follow'
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok||result?.ok!==true||result?.accepted!==true||
     result?.simulated===true||result?.deliveryConfirmed!==false||
     result?.acceptanceId!=='mailapp-accepted:'+input.outboxId)
    throw new Error('Apps Script acceptance missing or uncertain; reconcile manually');
  // MailApp confirms accepted invocation, not recipient delivery.
  return result.acceptanceId;
}
