// Node 22 --experimental-strip-types. Actual server HMAC transport with fake
// fetch only: no network, no Supabase, no Apps Script or Gmail credentials.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {transformSync}=createRequire(import.meta.url)('esbuild');
const source=readFileSync(new URL('../../supabase/functions/parking-notifications/apps-script-mail.ts',import.meta.url),'utf8');
const compiled=transformSync(source,{loader:'ts',format:'esm',target:'es2022'}).code;
const {makeSignedMailAppRequest,sendViaAppsScript}=await import(
  'data:text/javascript;base64,'+Buffer.from(compiled).toString('base64')
);
const input={
  outboxId:'d4a2ed7b-4c12-4dab-a83a-2f716293f801',
  recipient:'admin-preview@example.invalid',
  event:{eventType:'incident.created',reference:'FICTICIO-001'},
  attachments:[]
};
const secret='offline-test-secret-that-must-never-be-deployed';
test('server signatures match legacy Google Apps Script HMAC protocol',async()=>{
  const ts=1796688000,nonce='offline-fixed-nonce-12345678';
  const signed=await makeSignedMailAppRequest(input,secret,ts,nonce);
  const mac=createHmac('sha256',secret)
    .update([String(ts),nonce,'mail.outbox.send',signed.payloadJson].join('\n')).digest('hex');
  assert.equal(signed.signature,mac);
  assert.equal(signed.action,'mail.outbox.send');
  assert.equal(JSON.parse(signed.payloadJson).recipient,'admin-preview@example.invalid');
  assert.doesNotMatch(signed.payloadJson,/PRIVATE|PASSWORD|service_role/);
});
test('endpoint or credentials missing rejects without any network call',async()=>{
  let calls=0;
  const fake=async()=>{calls++;return {ok:true,json:async()=>({ok:true,accepted:true})};};
  for(const url of [
    '', 'http://script.google.com/macros/s/test/exec',
    'https://evil.example.com/macros/s/test/exec',
    'https://script.google.com/macros/s/test/dev',
    'https://script.google.com/macros/s/test/exec?secret=x'
  ]){
    await assert.rejects(sendViaAppsScript(input,{url,secret},fake));
  }
  await assert.rejects(sendViaAppsScript(input,{url:'https://script.google.com/macros/s/test/exec',secret:''},fake));
  assert.equal(calls,0);
});
test('simulated, malformed, missing acceptance and inconclusive response all fail closed',async()=>{
  const url='https://script.google.com/macros/s/test/exec';
  for(const result of [
    {ok:true,accepted:false,simulated:true},
    {ok:true,accepted:true,deliveryConfirmed:true,acceptanceId:'mailapp-accepted:'+input.outboxId},
    {ok:true,accepted:true,deliveryConfirmed:false,acceptanceId:'mailapp-accepted:other'},
    {ok:false,accepted:true,deliveryConfirmed:false,acceptanceId:'mailapp-accepted:'+input.outboxId}
  ]){
    await assert.rejects(sendViaAppsScript(input,{url,secret},
      async()=>({ok:true,json:async()=>result})));
  }
});
test('exact accepted response returns provider acceptance ID, never claims mailbox delivery',async()=>{
  const url='https://script.google.com/macros/s/test/exec',calls=[];
  const id=await sendViaAppsScript(input,{url,secret},
    async(u,options)=>{
      calls.push({url:u,options});
      return {ok:true,json:async()=>({
        ok:true,accepted:true,deliveryConfirmed:false,
        acceptanceId:'mailapp-accepted:'+input.outboxId
      })};
    });
  assert.equal(id,'mailapp-accepted:'+input.outboxId);
  assert.equal(calls.length,1);
  const signed=JSON.parse(calls[0].options.body);
  assert.equal(signed.action,'mail.outbox.send');
  assert.equal(signed.signature.length,64);
  assert.equal(calls[0].url,url);
});
