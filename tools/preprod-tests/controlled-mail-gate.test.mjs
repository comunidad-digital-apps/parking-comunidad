import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {
  prepareTest,sendApprovedTest,syntheticPdf,APPROVAL_PHRASE
} from '../controlled-mail/single-message.mjs';
const sandbox=()=>mkdtempSync(join(tmpdir(),'parking-mail-gate-'));
const env=Object.freeze({
 PARKING_TEST_MAIL_ALLOWED_TO:'volunteer@example.com',
 PARKING_TEST_GMAIL_SENDER_EMAIL:'sender@example.com',
 PARKING_TEST_MAIL_SEND_APPROVED:'YES_I_APPROVE_ONE_TEST_EMAIL'
});
async function setUp(eventType='incident.created',audience='ADMIN'){
 const directory=sandbox();
 const p=await prepareTest({eventType,audience,to:env.PARKING_TEST_MAIL_ALLOWED_TO,directory,env});
 return {directory,p};
}
const approve=(p,directory,extras={})=>({
 id:p.id,digest:p.digest,confirm:APPROVAL_PHRASE,directory,env,...extras
});
test('synthetic PDF has structurally valid byte offsets and contains no citizen data',()=>{
 const bytes=syntheticPdf(),text=bytes.toString();
 const position=Number(text.match(/startxref\n(\d+)\n%%EOF\n$/)?.[1]);
 assert.ok(text.startsWith('%PDF-1.4'));
 assert.equal(text.slice(position,position+4),'xref');
 assert.ok(text.includes('PRUEBA CONTROLADA - DATOS FICTICIOS'));
 assert.ok(!text.includes('3171GPP')&&!text.includes('8638GVT'));
});
test('cannot prepare an unapproved, multiple, invalid or fixture-only recipient',async()=>{
 const directory=sandbox();
 try{
  for(const to of ['other@example.com','a@example.com,b@example.com','admin-preview@example.invalid','']){
   await assert.rejects(prepareTest({eventType:'incident.created',audience:'ADMIN',to,directory,env}),/allowed|valid/);
  }
  await assert.rejects(prepareTest({
    eventType:'request.created',audience:'OWNER',to:env.PARKING_TEST_MAIL_ALLOWED_TO,directory,env
  }),/Unsupported/);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
test('prepare only writes private local review, never invokes send',async()=>{
 const {directory,p}=await setUp();
 try{
  assert.equal(p.payload.message.to,'volunteer@example.com');
  assert.match(p.payload.message.subject,/PRUEBA CONTROLADA/);
  assert.match(p.payload.message.body,/parking.example.invalid/);
  assert.equal(p.payload.message.attachments.length,0);
  assert.equal(JSON.parse(readFileSync(p.review_file,'utf8')).digest,p.digest);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
test('six legitimate event/audience pairs; both closure PDFs are identical',async()=>{
 const directory=sandbox();
 try{
  const pairs=[['incident.created','ADMIN'],['incident.closed','ADMIN'],
   ['incident.closed','OWNER'],['request.created','ADMIN'],
   ['request.resolved','ADMIN'],['request.resolved','OWNER']];
  const prepared=[];
  for(const [eventType,audience] of pairs)
    prepared.push(await prepareTest({eventType,audience,to:env.PARKING_TEST_MAIL_ALLOWED_TO,directory,env}));
  const closures=prepared.filter(x=>x.payload.event_type==='incident.closed');
  assert.equal(closures.length,2);
  assert.equal(closures[0].payload.attachment_sha256,closures[1].payload.attachment_sha256);
  assert.equal(closures[0].payload.message.attachments[0].content,
    closures[1].payload.message.attachments[0].content);
  for(const p of prepared.filter(x=>x.payload.event_type!=='incident.closed'))
    assert.equal(p.payload.message.attachments.length,0);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
test('send refuses absent approval, absent runtime gate or changed recipient',async()=>{
 const {directory,p}=await setUp();let attempted=0;
 const transport=async()=>{attempted++;return 'fake';};
 try{
  await assert.rejects(sendApprovedTest(approve(p,directory,{confirm:'yes',transport})),/approval/);
  await assert.rejects(sendApprovedTest(approve(p,directory,{
   env:{...env,PARKING_TEST_MAIL_SEND_APPROVED:''},transport
  })),/approval/);
  await assert.rejects(sendApprovedTest(approve(p,directory,{
   env:{...env,PARKING_TEST_MAIL_ALLOWED_TO:'someoneelse@example.com'},transport
  })),/allowed/);
  assert.equal(attempted,0);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
test('editing message after review or approving wrong digest fails before any send',async()=>{
 const {directory,p}=await setUp();let attempted=0;
 const transport=async()=>{attempted++;return 'fake';};
 try{
  await assert.rejects(sendApprovedTest(approve(p,directory,{digest:'bad',transport})),/SHA256/);
  const review=JSON.parse(readFileSync(p.review_file,'utf8'));
  review.payload.message.body+=' tampered';
  writeFileSync(p.review_file,JSON.stringify(review));
  await assert.rejects(sendApprovedTest(approve(p,directory,{transport})),/SHA256/);
  assert.equal(attempted,0);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
test('explicit one-message approved fake send uses MIME and locks retry forever',async()=>{
 const {directory,p}=await setUp('incident.closed','OWNER');let attempted=0;
 const transport=async({raw,to})=>{
  attempted++;assert.equal(to,'volunteer@example.com');
  const msg=Buffer.from(raw.replace(/-/g,'+').replace(/_/g,'/'),'base64').toString('utf8');
  assert.match(msg,/Informe_incidencia_PRUEBA.pdf/);
  assert.match(msg,/To: volunteer@example.com/);
  assert.match(msg,/Subject: =\?UTF-8\?B\?/);
  assert.match(msg,/X-Parking-Outbox-ID:/);
  return 'fake-provider';
 };
 try{
  const result=await sendApprovedTest(approve(p,directory,{transport}));
  assert.equal(result.status,'ACCEPTED_BY_GMAIL');
  assert.equal(attempted,1);
  await assert.rejects(sendApprovedTest(approve(p,directory,{transport})),/Already attempted/);
  assert.equal(attempted,1);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
test('post-provider ambiguity retains lock and forbids automatic retry',async()=>{
 const {directory,p}=await setUp();let attempted=0;
 const transport=async()=>{attempted++;throw new Error('simulated timeout');};
 try{
  await assert.rejects(sendApprovedTest(approve(p,directory,{transport})),/manual reconciliation/);
  await assert.rejects(sendApprovedTest(approve(p,directory,{transport})),/Already attempted/);
  assert.equal(attempted,1);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
test('expired review fails closed before transport',async()=>{
 const {directory,p}=await setUp();let attempted=0;
 const after=new Date(p.payload.expires_at).getTime()+1;
 class LateDate extends Date {constructor(...args){super(...(args.length?args:[after]));}}
 try{
  await assert.rejects(sendApprovedTest(approve(p,directory,{
    clock:LateDate,transport:async()=>{attempted++;return 'fake';}
  })),/expired/);
  assert.equal(attempted,0);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
