// Entire Apps Script bridge is evaluated offline with fake Google services.
// No real access to MailApp, Gmail, Supabase or Script Properties.
import {readFileSync} from 'node:fs';
import {createHmac} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const sources=[
  read('legacy-apps-script/LegacyBridge.gs'),
  read('legacy-apps-script/OperationalEmailTemplates.preview.gs'),
  read('legacy-apps-script/OperationalMailAppBridge.gs')
].join('\n');
const id='d4a2ed7b-4c12-4dab-a83a-2f716293f801';
const secret='offline-test-secret-that-must-never-be-deployed';
function environment(){
  const props=new Map([
    ['PARKING_MAILAPP_BRIDGE_SECRET',secret],
    ['PARKING_MAILAPP_ALLOWED_EMAILS','admin-preview@example.invalid']
  ]);
  const used=new Map();const sent=[];
  const properties={
    getProperty:k=>props.has(k)?props.get(k):null,
    setProperty:(k,v)=>{props.set(k,v);return properties;}
  };
  const ctx={
    URL,Date,JSON,String,Number,Array,Object,Math,RegExp,Error,
    PropertiesService:{getScriptProperties:()=>properties},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    CacheService:{getScriptCache:()=>({
      get:key=>used.get(key),put:(key,val)=>{used.set(key,val);}
    })},
    Utilities:{
      computeHmacSha256Signature:(str,s)=>Array.from(createHmac('sha256',s).update(str).digest()),
      base64Decode:s=>Array.from(Buffer.from(s,'base64')),
      newBlob:(bytes,mime,name)=>({bytes,mime,name})
    },
    MailApp:{
      getRemainingDailyQuota:()=>100,
      sendEmail:mail=>{sent.push(mail);}
    },
    ContentService:{
      MimeType:{JSON:'application/json'},
      createTextOutput:value=>({content:value,setMimeType(){return this;}})
    }
  };
  vm.runInNewContext(sources,ctx,{timeout:1000});
  const signed=(payload,nonce='offline-nonce-'+Math.random().toString(36).slice(2)+Date.now())=>{
    const action='mail.outbox.send',ts=String(Math.floor(Date.now()/1000));
    const payloadJson=JSON.stringify(payload);
    const signature=createHmac('sha256',secret).update([ts,nonce,action,payloadJson].join('\n')).digest('hex');
    return {action,ts,nonce,payloadJson,signature};
  };
  const request=body=>JSON.parse(ctx.parkingBridgeHandlePost_({
    postData:{contents:JSON.stringify(body)}
  }).content);
  return {props,sent,signed,request};
}
const payload=()=>({
  outboxId:id,recipient:'admin-preview@example.invalid',
  event:{eventType:'incident.created',reference:'FICTICIO-001',type:'QR no presentado',
    status:'Abierta',caseUrl:'https://parking.example.invalid/?openIncident=fixture'},
  attachments:[]
});
test('unsigned requests never invoke MailApp',()=>{
  const e=environment();
  const r=e.request({action:'mail.outbox.send'});
  assert.equal(r.ok,false);assert.equal(e.sent.length,0);
});
test('both release switches are required, even for signed requests',()=>{
  const e=environment();
  let r=e.request(e.signed(payload()));
  assert.equal(r.accepted,false);assert.equal(r.simulated,true);
  e.props.set('PARKING_MAILAPP_ENABLED','true');
  r=e.request(e.signed(payload()));
  assert.equal(r.accepted,false);
  assert.equal(e.sent.length,0);
});
test('valid signed and allowlisted event is sent once with HTML and exact subject',()=>{
  const e=environment();
  e.props.set('PARKING_MAILAPP_ENABLED','true');
  e.props.set('PARKING_MAILAPP_LIVE_ENABLED','true');
  let r=e.request(e.signed(payload()));
  assert.equal(r.accepted,true);
  assert.equal(r.deliveryConfirmed,false);
  assert.equal(r.acceptanceId,'mailapp-accepted:'+id);
  assert.equal(e.sent.length,1);
  assert.equal(e.sent[0].subject,'Nueva incidencia registrada · Urbanización Flores de Riviera');
  assert.match(e.sent[0].htmlBody,/Gestión de acceso y parking de la comunidad/);
  assert.match(e.sent[0].body,/FICTICIO-001/);
  r=e.request(e.signed(payload()));
  assert.equal(r.ok,false);assert.match(r.error,/Already reserved/);
  assert.equal(e.sent.length,1);
});
test('tampering, unknown recipients and bad attachments are rejected',()=>{
  const e=environment();
  e.props.set('PARKING_MAILAPP_ENABLED','true');
  e.props.set('PARKING_MAILAPP_LIVE_ENABLED','true');
  const tampered=e.signed(payload());tampered.payloadJson=tampered.payloadJson.replace('FICTICIO','ALTERADO');
  assert.equal(e.request(tampered).ok,false);
  const external=payload();external.recipient='someone-else@example.com';
  assert.equal(e.request(e.signed(external)).ok,false);
  const badFile=payload();badFile.attachments=[{filename:'data.pdf',content:'JVBERg=='}];
  assert.equal(e.request(e.signed(badFile)).ok,false);
  assert.equal(e.sent.length,0);
});
test('a repeated nonce fails before reserve or sending',()=>{
  const e=environment();
  e.props.set('PARKING_MAILAPP_ENABLED','true');
  e.props.set('PARKING_MAILAPP_LIVE_ENABLED','true');
  const q=e.signed(payload(),'nonce-fixed-for-this-test-1234');
  assert.equal(e.request(q).accepted,true);
  const again=e.request(q);
  assert.equal(again.ok,false);assert.match(again.error,/Replayed/);
  assert.equal(e.sent.length,1);
});
