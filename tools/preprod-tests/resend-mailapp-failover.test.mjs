// Offline-only proofs of Resend -> Apps Script conditional failover.
// Both real TypeScript clients are bundled; no provider/network/database access.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHmac} from 'node:crypto';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const compiled=buildSync({
  entryPoints:[new URL('../../supabase/functions/parking-notifications/primary-failover-mail.ts',import.meta.url).pathname],
  write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'
}).outputFiles[0].text;
const {sendWithPrimaryFailover,ResendDefinitelyRejectedError}=await import(
  'data:text/javascript;base64,'+Buffer.from(compiled).toString('base64')
).then(mod=>({sendWithPrimaryFailover:mod.sendWithPrimaryFailover,
  ResendDefinitelyRejectedError:mod.ResendDefinitelyRejectedError}));
const mail={outboxId:'d4a2ed7b-4c12-4dab-a83a-2f716293f801',
  recipient:'alanmulloa@gmail.com',
  event:{eventType:'incident.created',reference:'SYNTHETIC-001',type:'Prueba',status:'Abierta'},
  attachments:[]};
const config={resend:{apiKey:'re_fake_resend_key_abcdef123456789',from:'notificaciones@parking-comunidad.cloudns.ph',appUrl:'https://comunidad-digital-apps.github.io/parking-comunidad/'},
  mailapp:{url:'https://script.google.com/macros/s/test/exec',secret:'fake-signing-key-with-at-least-thirty-two-bytes'}};
test('Resend accepted: never invoke MailApp',async()=>{
  let backup=0;
  const id=await sendWithPrimaryFailover(mail,config,{
    resend:async()=> 'resend-accepted:abcdabcd',
    mailapp:async()=>{backup++;throw Error('Must never run');}
  });
  assert.equal(id,'resend-accepted:abcdabcd');
  assert.equal(backup,0);
});
test('explicit 401/403/429 rejection: one and only one backup call using identical mail',async()=>{
  for(const status of [401,403,429]){
    let primary=0,backup=0;
    const id=await sendWithPrimaryFailover(mail,config,{
      resend:async()=>{primary++;throw new ResendDefinitelyRejectedError(status)},
      mailapp:async(input,env)=>{backup++;assert.equal(input,mail);
        assert.equal(env,config.mailapp);return 'mailapp-accepted:'+mail.outboxId}
    });
    assert.equal(id,'mailapp-accepted:'+mail.outboxId);
    assert.equal(primary,1);assert.equal(backup,1);
  }
});
test('ambiguous errors never call MailApp',async()=>{
  for(const error of [Error('timeout'),Error('HTTP 503'),Error('HTTP 409'),
    Error('Missing receipt'),Error('malformed provider response')]){
    let backup=0;
    await assert.rejects(sendWithPrimaryFailover(mail,config,{
      resend:async()=>{throw error;},
      mailapp:async()=>{backup++;throw Error('Wrong');}
    }),e=>e===error);
    assert.equal(backup,0);
  }
});
test('back-up errors never trigger provider retries and remain uncertain',async()=>{
  let primary=0,backup=0;
  await assert.rejects(sendWithPrimaryFailover(mail,config,{
    resend:async()=>{primary++;throw new ResendDefinitelyRejectedError(429)},
    mailapp:async()=>{backup++;throw Error('MailApp accepted? unknown')}
  }),/unknown/);
  assert.equal(primary,1);assert.equal(backup,1);
});
test('canonical ASCII HMAC preserves complex accents and emoji',async()=>{
  const entry=new URL('../../supabase/functions/parking-notifications/apps-script-mail.ts',import.meta.url);
  const c=buildSync({entryPoints:[entry.pathname],write:false,bundle:true,format:'esm',
    platform:'neutral',target:'es2022'}).outputFiles[0].text;
  const {makeSignedMailAppRequest}=await import('data:text/javascript;base64,'+
    Buffer.from(c).toString('base64'));
  const input={...mail,event:{...mail.event,type:'Vehículo y señalización 🚗'}};
  const nonce='test-nonce',ts=1796720000;
  const signed=await makeSignedMailAppRequest(input,config.mailapp.secret,ts,nonce);
  assert.match(signed.payloadJson,/^[\x00-\x7f]*$/);
  assert.deepEqual(JSON.parse(signed.payloadJson),input);
  assert.match(signed.payloadJson,/\\u00ed|\\u00f3/);
  const expected=createHmac('sha256',config.mailapp.secret)
    .update([String(ts),nonce,'mail.outbox.send',signed.payloadJson].join('\n'),'utf8').digest('hex');
  assert.equal(signed.signature,expected);
});

test('corrected incident is Resend-only even with one recipient and explicit rejection',async()=>{
  let backup=0;
  const corrected={...mail,event:{...mail.event,eventType:'incident.corrected'}};
  await assert.rejects(sendWithPrimaryFailover(corrected,config,{
    resend:async()=>{throw new ResendDefinitelyRejectedError(403);},
    mailapp:async()=>{backup++;throw Error('Correction must not reach bridge');}
  }),/lacks correction\/CC\/template parity/);
  assert.equal(backup,0);
});
