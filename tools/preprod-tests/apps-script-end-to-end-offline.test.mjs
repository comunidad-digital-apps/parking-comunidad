// Integration contract: production Supabase HMAC signer -> Apps Script doPost
// -> MailApp mock, with real protocol and fake network. Fully OFFLINE.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createHmac} from 'node:crypto';
const {transformSync}=createRequire(import.meta.url)('esbuild');
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const source=read('supabase/functions/parking-notifications/apps-script-mail.ts');
const moduleCode=transformSync(source,{loader:'ts',format:'esm',target:'es2022'}).code;
const {sendViaAppsScript}=await import('data:text/javascript;base64,'+Buffer.from(moduleCode).toString('base64'));
const appsScript=[
  read('legacy-apps-script/LegacyBridge.gs'),
  read('legacy-apps-script/OperationalEmailTemplates.preview.gs'),
  read('legacy-apps-script/OperationalMailAppBridge.gs')
].join('\n');
const uuid='d4a2ed7b-4c12-4dab-a83a-2f716293f801';
const secret='offline-shared-hmac-secret-not-for-production-123';
const recipient='admin-preview@example.invalid';
const endpoint='https://script.google.com/macros/s/test/exec';
const event={eventType:'incident.created',reference:'FICTICIO-001',type:'QR no presentado',
  status:'Abierta',caseUrl:'https://parking.example.invalid/?openIncident=fixture'};
const request=()=>({outboxId:uuid,recipient,event,attachments:[]});
function harness(){
  const props=new Map([
    ['PARKING_MAILAPP_BRIDGE_SECRET',secret],
    ['PARKING_MAILAPP_ALLOWED_EMAILS',recipient]
  ]);
  const replay=new Map(),sent=[],calls=[];
  const properties={
    getProperty:k=>props.has(k)?props.get(k):null,
    setProperty(k,v){props.set(k,v);return this;}
  };
  const ctx={
    Date,JSON,String,Number,Array,Object,Math,RegExp,Error,
    PropertiesService:{getScriptProperties:()=>properties},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    CacheService:{getScriptCache:()=>({get:k=>replay.get(k),put:(k,v)=>replay.set(k,v)})},
    Utilities:{
      computeHmacSha256Signature:(msg,key)=>Array.from(createHmac('sha256',key).update(msg).digest()),
      base64Decode:s=>Array.from(Buffer.from(s,'base64')),
      newBlob:(bytes,mime,name)=>({bytes,mime,name})
    },
    ContentService:{
      MimeType:{JSON:'application/json'},
      createTextOutput:content=>({content,setMimeType(){return this;}})
    },
    MailApp:{getRemainingDailyQuota:()=>100,sendEmail:opts=>sent.push(opts)}
  };
  vm.runInNewContext(appsScript,ctx,{timeout:1000});
  const fetch=async(url,options)=>{
    calls.push({url,options});
    assert.equal(url,endpoint);
    assert.equal(options.method,'POST');
    const post=JSON.parse(options.body);
    const output=ctx.parkingBridgeHandlePost_({postData:{contents:JSON.stringify(post)}});
    const result=JSON.parse(output.content);
    return {ok:result.status===200,json:async()=>result};
  };
  return {props,sent,calls,fetch};
}
test('real Supabase signer reaches signed Apps Script handler but double-off gate blocks MailApp',async()=>{
  const h=harness();
  await assert.rejects(sendViaAppsScript(request(),{url:endpoint,secret},h.fetch),/acceptance missing/);
  assert.equal(h.sent.length,0);
  assert.equal(h.calls.length,1);
  assert.equal(h.calls[0].options.redirect,'follow');
});
test('with fake release toggles only, signed request delivers precise HTML/text and subject once',async()=>{
  const h=harness();
  h.props.set('PARKING_MAILAPP_ENABLED','true');
  h.props.set('PARKING_MAILAPP_LIVE_ENABLED','true');
  const accepted=await sendViaAppsScript(request(),{url:endpoint,secret},h.fetch);
  assert.equal(accepted,'mailapp-accepted:'+uuid);
  assert.equal(h.sent.length,1);
  assert.equal(h.sent[0].to,recipient);
  assert.equal(h.sent[0].subject,'Nueva incidencia registrada · Urbanización Flores de Riviera');
  assert.match(h.sent[0].htmlBody,/Gestión de acceso y parking de la comunidad/);
  assert.match(h.sent[0].body,/FICTICIO-001/);
  await assert.rejects(sendViaAppsScript(request(),{url:endpoint,secret},h.fetch));
  assert.equal(h.sent.length,1,'A second signed request for the same outbox ID must not send');
});
test('mismatched secrets fail before MailApp, with no Gmail or Supabase access',async()=>{
  const h=harness();
  h.props.set('PARKING_MAILAPP_ENABLED','true');
  h.props.set('PARKING_MAILAPP_LIVE_ENABLED','true');
  await assert.rejects(sendViaAppsScript(request(),{url:endpoint,
    secret:'another-offline-hmac-key-of-sufficient-length-123'},h.fetch));
  assert.equal(h.sent.length,0);
});
