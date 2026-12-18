// Resend implementation tests: the real TS transport is bundled by esbuild.
// All network is mocked: no provider calls, no Supabase, no email.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const source=new URL('../../supabase/functions/parking-notifications/resend-mail.ts',import.meta.url);
const compiled=buildSync({entryPoints:[source.pathname],bundle:true,format:'esm',platform:'neutral',
  target:'es2022',write:false}).outputFiles[0].text;
const {renderResendMail:renderResendMailConfigured,sendViaResend,validateResendInput}=await import(
  'data:text/javascript;base64,'+Buffer.from(compiled).toString('base64')
);
const config={apiKey:'re_offline_fake_key_123456789012345',from:'notificaciones@parking-comunidad.cloudns.ph',appUrl:'https://comunidad-digital-apps.github.io/parking-comunidad/'};
const renderResendMail=(event)=>renderResendMailConfigured(event,config.appUrl);
const base={outboxId:'d4a2ed7b-4c12-4dab-a83a-2f716293f801',
  recipient:'alanmulloa@gmail.com',
  event:{eventType:'incident.created',reference:'FICTICIO-001',type:'QR no presentado',
    status:'Abierta'},attachments:[]};
test('real sender uses only Resend with stable idempotency and HTML/text',async()=>{
  let count=0;
  const accepted=await sendViaResend(base,config,async(url,request)=>{
    count++;
    assert.equal(url,'https://api.resend.com/emails');
    assert.equal(request.method,'POST');
    assert.equal(request.headers.authorization,'Bearer '+config.apiKey);
    assert.equal(request.headers['Idempotency-Key'],'parking-outbox-'+base.outboxId);
    const body=JSON.parse(request.body);
    assert.equal(body.from,'Parking Comunidad · No responder <'+config.from+'>');
    assert.deepEqual(body.to,[base.recipient]);
    assert.match(body.subject,/Urbanización Flores de Riviera/);
    assert.match(body.html,/Gestión de acceso y parking/);
    assert.match(body.text,/FICTICIO-001/);
    assert.equal(body.attachments.length,0);
    return {ok:true,status:200,json:async()=>({id:'c1887736-07aa-45b7-8fd6-72a01b063a4c'})};
  });
  assert.equal(accepted,'resend-accepted:c1887736-07aa-45b7-8fd6-72a01b063a4c');
  assert.equal(count,1);
});
test('all supported events render, case text is escaped and unsafe URLs omitted',()=>{
  const examples=[
    {eventType:'incident.created'},{eventType:'incident.closed'},
    {eventType:'request.created'},{eventType:'request.resolved',resolution:'approved'},
    {eventType:'request.resolved',resolution:'rejected'},
    {eventType:'weekly.report'}
  ];
  for(const event of examples){
    const rendered=renderResendMail({...event,type:'<script>bad()</script>',reference:'&123'});
    assert.match(rendered.subject,/Urbanización Flores de Riviera/);
    assert.doesNotMatch(rendered.html,/<script>/);
    assert.match(rendered.html,/&lt;script&gt;/);
    assert.match(rendered.html,/&amp;123/);
    assert.match(rendered.text,/&123/);
  }
  const msg=renderResendMail({eventType:'incident.created',
    caseUrl:'https://evil.example.com/steal',reference:'ABC'});
  assert.doesNotMatch(msg.html,/evil.example.com/);
  const valid=renderResendMail({eventType:'incident.created',
    caseUrl:'https://alanmulloa.github.io/parking-scanner/?openIncident=abc'});
  assert.match(valid.html,/Abrir Parking Comunidad/);
  assert.throws(()=>renderResendMail({eventType:'request.resolved'}));
});
test('CID creation photo, PDF deep link and weekly Excel match exact contracts',async()=>{
  const incidentUrl='https://comunidad-digital-apps.github.io/parking-comunidad/index.html?openIncident=00000000-0000-4000-8000-000000000001';
  const photo={filename:'Incidencia_QR_no_presentado.jpg',
    content:Buffer.from([255,216,255,1,2,3]).toString('base64'),
    content_id:'incident-photo',content_type:'image/jpeg'};
  const created={...base,template:{id:'incident-notification',variables:{
    REFERENCE:'SYNTHETIC',INCIDENT_TYPE:'QR no presentado',PLATE:'1234ABC',DWELLING:'No identificada',
    CREATED_AT:'09/12/2026, 14:01',CASE_URL:incidentUrl}},attachments:[photo]};
  let deliveries=0;
  await sendViaResend(created,config,async(_url,req)=>{
    const payload=JSON.parse(req.body);
    assert.deepEqual(payload.attachments,[photo]);
    assert.deepEqual(payload.template,created.template);
    deliveries++;
    return {ok:true,status:200,json:async()=>({id:'c1887736-07aa-45b7-8fd6-72a01b063a4c'})};
  });
  assert.equal(deliveries,1);
  assert.throws(()=>validateResendInput({...created,attachments:[]},config));
  assert.throws(()=>validateResendInput({...created,attachments:[{...photo,content_id:'wrong'}]},config));
  const closure={...base,event:{eventType:'incident.closed'},
    template:{id:'incidencia-cerrada',variables:{
      REFERENCE:'SYNTHETIC',INCIDENT_TYPE:'QR no presentado',
      PLATE:'1234ABC',DWELLING:'No identificada',CREATED_AT:'09/12/2026, 14:01',
      CLOSED_AT:'09/12/2026, 17:01',CASE_URL:incidentUrl,
      PDF_URL:incidentUrl+'&viewPdf=1'}},attachments:[]};
  assert.doesNotThrow(()=>validateResendInput(closure,config));
  assert.throws(()=>validateResendInput({...closure,attachments:[photo]},config));
  assert.throws(()=>validateResendInput({...closure,template:{...closure.template,variables:{
    ...closure.template.variables,PDF_URL:'https://evil.example/steal'}}},config));
  const workbook={filename:'Informe_semanal.xlsx',content:Buffer.from('PK\\u0003\\u0004 test').toString('base64')};
  const weekly={...base,event:{eventType:'weekly.report'},attachments:[workbook]};
  assert.doesNotThrow(()=>validateResendInput(weekly,config));
  assert.throws(()=>validateResendInput({...weekly,attachments:[]},config));
});
test('bad destination, credentials, sender, ID and attachments fail before any fetch',async()=>{
  const invalid=[
    [{...base,recipient:'victim@example.com\r\nBcc: other@example.com'},config],
    [{...base,outboxId:'random'},config],
    [base,{...config,from:'notificaciones@evil.example'}],
    [base,{...config,apiKey:''}],
    [{...base,attachments:[{filename:'wrong.pdf',content:'abc'}]},config],
    [{...base,event:{eventType:'weekly.report'},attachments:[{filename:'Informe_semanal.xlsx',content:'@'}]},config]
  ];
  let count=0;
  for(const [mail,settings] of invalid)
    await assert.rejects(sendViaResend(mail,settings,async()=>{count++;throw Error('Network forbidden')}));
  assert.equal(count,0);
});
test('HTTP errors and ambiguous provider responses never silently retry or fallback',async()=>{
  for(const remote of [
    {ok:false,status:409,json:async()=>({name:'invalid_idempotent_request'})},
    {ok:false,status:500,json:async()=>({name:'server_error',message:'secret=bad'})},
    {ok:true,status:200,json:async()=>({})},
    {ok:true,status:200,json:async()=>({id:42})}
  ]){
    let calls=0;
    await assert.rejects(sendViaResend(base,config,async()=>{calls++;return remote}),/Resend acceptance missing or uncertain/);
    assert.equal(calls,1);
  }
});
test('production outbox remains hard-blocked, dual transport gated, historical quarantine retained',()=>{
  const source=readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
  assert.match(source,/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false';/);
  const start=source.indexOf('async function processOutbox(');
  const stop=source.indexOf('async function authenticatedAdmin',start);
  const outbox=source.slice(start,stop);
  assert.ok(start>0&&stop>start);
  assert.match(outbox,/if\(OPERATIONAL_EMAILS_DISABLED\) return/);
  assert.match(outbox,/PARKING_OUTBOX_SEND_NOT_BEFORE|outboxSendNotBefore\(\)/);
  assert.match(outbox,/PARKING_EMAIL_TRANSPORT'\)!=='resend-with-mailapp-fallback'/);
  assert.match(outbox,/sendWithPrimaryFailover\(/);
  assert.doesNotMatch(outbox,/sendViaAppsScript\(|sendViaResend\(|sendViaGmailApi\(|GMAIL_SEND_URL/);
  assert.match(outbox,/outboxRecipientAuthorizationError\(/);
  assert.match(outbox,/outboxAttachmentError\(/);
  assert.match(outbox,/manualHold/);
});

test('provider explicit 401/403/429 JSON rejections are classified without exposing body',async()=>{
  for(const status of [401,403,429]){
    let calls=0;
    await assert.rejects(sendViaResend(base,config,async()=>{
      calls++;
      return {ok:false,status,json:async()=>({name:'rate_limit_exceeded',message:'sensitive provider text'})};
    }),err=>err.name==='ResendDefinitelyRejectedError'&&err.status===status&&
      !String(err).includes('sensitive provider text'));
    assert.equal(calls,1);
  }
  await assert.rejects(sendViaResend(base,config,async()=>({
    ok:false,status:429,json:async()=>({message:'missing error code'})
  })),/acceptance missing or uncertain/);
});

test('every event includes accessible HTML call-to-action and plain-text app link',()=>{
  const events=[
    {eventType:'incident.created'},{eventType:'incident.closed'},
    {eventType:'request.created'},
    {eventType:'request.resolved',resolution:'approved'},
    {eventType:'request.resolved',resolution:'rejected'},
    {eventType:'weekly.report'}
  ];
  for(const event of events){
    const rendered=renderResendMail(event);
    assert.match(rendered.html,/<a href="https:\/\/comunidad-digital-apps\.github\.io\/parking-comunidad\/"[^>]*>Abrir Parking Comunidad<\/a>/);
    assert.match(rendered.html,/background:#104c3f/);
    assert.match(rendered.text,/Abrir Parking Comunidad: https:\/\/comunidad-digital-apps\.github\.io\/parking-comunidad\//);
    assert.match(rendered.html,/Accede con tu sesi[oó]n/);
  }
});
test('case deep links are retained when safe, but hostile URLs never appear in email',()=>{
  const valid='https://comunidad-digital-apps.github.io/parking-comunidad/?openIncident=fixture-id';
  const event={eventType:'incident.created',caseUrl:valid};
  const rendered=renderResendMail(event);
  assert.match(rendered.html,/openIncident=fixture-id/);
  assert.match(rendered.text,/openIncident=fixture-id/);
  for(const caseUrl of [
    'https://evil.example/collect?token=123',
    'javascript:alert(1)',
    'https://comunidad-digital-apps.github.io.evil.example/parking-comunidad/',
    'https://comunidad-digital-apps.github.io/parking-comunidad/?token=secret',
    'https://comunidad-digital-apps.github.io/parking-comunidad/?openIncident=abc&redirect=evil',
    'https://attacker@comunidad-digital-apps.github.io/parking-comunidad/'
  ]){
    const result=renderResendMail({eventType:'incident.created',caseUrl});
    assert.doesNotMatch(result.html,/evil\.example|javascript:|redirect=|token=|attacker@/);
    assert.doesNotMatch(result.text,/evil\.example|javascript:|redirect=|token=|attacker@/);
    assert.match(result.html,/href="https:\/\/comunidad-digital-apps\.github\.io\/parking-comunidad\/"/);
  }
});
