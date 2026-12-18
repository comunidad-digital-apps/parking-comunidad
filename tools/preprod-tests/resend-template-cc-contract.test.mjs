// Offline-only integration boundary for Resend dashboard templates + CC.
// Intentionally does not connect this feature to the production outbox.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
async function load(path){
  const code=buildSync({entryPoints:[new URL(path,import.meta.url).pathname],
    bundle:true,format:'esm',platform:'neutral',target:'es2022',write:false}).outputFiles[0].text;
  return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const {sendViaResend,validateResendInput}=await load('../../supabase/functions/parking-notifications/resend-mail.ts');
const {sendWithPrimaryFailover,ResendDefinitelyRejectedError}=await load('../../supabase/functions/parking-notifications/primary-failover-mail.ts');
const settings={apiKey:'re_offline_fake_key_123456789012345',from:'notificaciones@parking-comunidad.cloudns.ph',appUrl:'https://comunidad-digital-apps.github.io/parking-comunidad/'};
const base={outboxId:'d4a2ed7b-4c12-4dab-a83a-2f716293f801',
  recipient:'owner@example.org',cc:['admin1@example.org','admin2@example.org','admin3@example.org'],
  event:{eventType:'incident.created',reference:'SYNTHETIC-001',type:'Prueba',status:'Abierta'},
  template:{id:'incident-notification',variables:{
    REFERENCE:'SYNTHETIC-001',INCIDENT_TYPE:'Prueba',PLATE:'1234ABC',DWELLING:'No identificada',CREATED_AT:'08/12/2026 20:00',
    CASE_URL:'https://comunidad-digital-apps.github.io/parking-comunidad/index.html?openIncident=00000000-0000-4000-8000-000000000001'
  }},
  attachments:[{filename:'Incidencia_Prueba.jpg',content:Buffer.from([255,216,255,1,2,3]).toString('base64'),content_id:'incident-photo',content_type:'image/jpeg'}]};
test('one API request with owner in To and three admins in CC, template and CID photo',async()=>{
  let sends=0;
  const accepted=await sendViaResend(base,settings,async(_url,options)=>{
    sends++;
    const req=JSON.parse(options.body);
    assert.deepEqual(req.to,['owner@example.org']);
    assert.deepEqual(req.cc,base.cc);
    assert.deepEqual(req.template,base.template);
    assert.ok(!('html' in req)&&!('text' in req)&&!('subject' in req));
    assert.deepEqual(req.attachments,base.attachments);
    assert.equal(options.headers['Idempotency-Key'],'parking-outbox-'+base.outboxId);
    return {ok:true,status:200,json:async()=>({id:'c1887736-07aa-45b7-8fd6-72a01b063a4c'})};
  });
  assert.equal(sends,1);assert.match(accepted,/^resend-accepted:/);
});
test('template contract, URL whitelist, no duplicate address or missing incident photo',()=>{
  for(const candidate of [
    {...base,cc:['owner@example.org']},
    {...base,cc:['admin@example.org','ADMIN@example.org']},
    {...base,cc:['bad address']},
    {...base,attachments:[]},
    {...base,template:{...base.template,variables:{...base.template.variables,CASE_URL:'https://evil.example/attack'}}},
    {...base,template:{...base.template,variables:{...base.template.variables,REFERENCE:'<b>unsafe</b>'}}},
    {...base,template:{...base.template,variables:{REFERENCE:'123'}}}
  ])assert.throws(()=>validateResendInput(candidate,settings));
});
test('MailApp failover cannot drop CC after explicit provider rejection',async()=>{
  let backup=0;
  await assert.rejects(sendWithPrimaryFailover(base,{resend:settings,mailapp:{url:'https://script.google.com/macros/s/test/exec',secret:'a'.repeat(32)}},{
    resend:async()=>{throw new ResendDefinitelyRejectedError(429)},
    mailapp:async()=>{backup++;return 'accepted'}
  }),/manual reconciliation required/);
  assert.equal(backup,0);
});
