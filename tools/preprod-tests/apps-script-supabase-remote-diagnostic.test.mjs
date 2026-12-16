// Real Supabase TypeScript signer -> fake HTTP transport. No remote writes.
// The probe recipient is intentionally invalid, and must fail closed even
// if operational email delivery flags were ever toggled.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHmac } from 'node:crypto';
const { buildSync } = createRequire(import.meta.url)('esbuild');
const root = new URL('../../', import.meta.url);
const bundle = buildSync({
  entryPoints: [new URL('../../supabase/functions/parking-notifications/apps-script-diagnostic.ts',import.meta.url).pathname],
  bundle: true, write: false, format: 'esm', platform: 'neutral', target: 'es2022',
}).outputFiles[0].text;
const { diagnoseMailAppConnection } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle).toString('base64')
);
const secret='offline-diagnostic-bridge-secret-0123456789-abcdefgh';
const url='https://script.google.com/macros/s/test/exec';
test('valid signed diagnostic can only use an invalid email and receives a 400 rejection', async()=>{
  let requests=0;
  const result=await diagnoseMailAppConnection({url,secret},async (endpoint,opts)=>{
    requests++;
    assert.equal(endpoint,url);
    assert.equal(opts.method,'POST');
    const req=JSON.parse(opts.body);
    assert.equal(req.action,'mail.outbox.send');
    assert.match(req.signature,/^[a-f0-9]{64}$/);
    const expected=createHmac('sha256',secret)
      .update([req.ts,req.nonce,req.action,req.payloadJson].join('\n')).digest('hex');
    assert.equal(req.signature,expected);
    assert.match(req.payloadJson, /^[\x00-\x7F]*$/, 'probe payload must be ASCII-only');
    const payload=JSON.parse(req.payloadJson);
    assert.equal(payload.recipient,'not-an-email');
    assert.doesNotMatch(payload.recipient,/@/);
    assert.equal(payload.event.eventType,'incident.created');
    assert.equal(payload.attachments.length,0);
    return {ok:true,json:async()=>({status:400,ok:false,error:'Invalid recipient'})};
  });
  assert.equal(requests,1);
  assert.deepEqual(result,{
    ok:true,endpointReachable:true,signatureVerified:true,
    invalidRecipientRejected:true,mailSent:false
  });
});
test('failed signature and any unexpected reply fail closed',async()=>{
  for(const remote of [
    {status:400,ok:false,error:'Invalid mail signature'},
    {status:400,ok:false,error:'Recipient not allowed'},
    {status:200,ok:true,accepted:false,simulated:true},
    {status:200,ok:true,accepted:true},
    {status:400,ok:false,error:'Invalid recipient',accepted:true},
    null,
  ]){
    await assert.rejects(diagnoseMailAppConnection({url,secret},
      async()=>({ok:true,json:async()=>remote})));
  }
});
test('no fetch with misconfigured URL or missing HMAC key',async()=>{
  let calls=0;
  const fake=async()=>{calls++;throw Error('Network should never be called')};
  for(const bad of [
    'https://evil.example.com/macros/s/abc/exec',
    'http://script.google.com/macros/s/abc/exec',
    'https://script.google.com/macros/s/abc/exec?key=leak',
    'https://script.google.com/macros/s/abc/dev',
  ])
    await assert.rejects(diagnoseMailAppConnection({url:bad,secret},fake));
  await assert.rejects(diagnoseMailAppConnection({url,secret:''},fake));
  assert.equal(calls,0);
});
test('server endpoint demands diagnostic secret, no tick or outbox, and global block',()=>{
  const src=readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
  assert.match(src,/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false';/);
  const a=src.indexOf("if(action==='diagnose-mailapp') {");
  const b=src.indexOf("if(action==='tick')",a);
  assert.ok(a>0 && b>a,'isolated action must precede tick');
  const route=src.slice(a,b);
  assert.match(route,/if\(!OPERATIONAL_EMAILS_DISABLED\)/);
  assert.match(route,/PARKING_MAILAPP_DIAGNOSTIC_SECRET/);
  assert.match(route,/x-parking-diagnostic-secret/);
  assert.match(route,/diagnoseMailAppConnection/);
  assert.doesNotMatch(route,/processOutbox|saveReport|service\.from|MailApp\.sendEmail|sendViaAppsScript/);
});

test('diagnostic exposes only a classified failure, never upstream response text',async()=>{
  for (const [remote, expected] of [
    [{status:400,ok:false,error:'Invalid mail signature'},'HMAC_REJECTED'],
    [{status:400,ok:false,error:'Expired mail signature'},'EXPIRED_SIGNATURE'],
    [{status:400,ok:false,error:'Recipient not allowed'},'RECIPIENT_NOT_ALLOWED'],
    [{status:400,ok:false,error:'Invalid recipient',accepted:true},'INVALID_RECIPIENT_STATUS_MISMATCH'],
    [{status:500,ok:false,error:'secret=never-log-this'},'UNEXPECTED_BRIDGE_RESPONSE'],
    [null,'NON_JSON_RESPONSE'],
  ]) {
    let output='';
    try {
      await diagnoseMailAppConnection({url,secret},async()=>({
        ok:true,status:200,json:async()=>remote,
      }));
    } catch (e) { output=String(e); }
    assert.ok(output.includes(expected),output);
    assert.doesNotMatch(output,/never-log-this|offline-diagnostic-bridge-secret|not-an-email/);
  }
  await assert.rejects(diagnoseMailAppConnection({url,secret},
    async()=>({ok:false,status:403,json:async()=>({status:400,ok:false,error:'Invalid recipient'})})),
    /INVALID_RECIPIENT_STATUS_MISMATCH.*http=403/);
});
