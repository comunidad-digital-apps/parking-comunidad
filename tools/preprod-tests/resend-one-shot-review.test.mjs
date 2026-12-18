import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {prepareResendPilot,sendApprovedResendPilot,PILOT_CONFIRMATION} from '../resend/one-shot.mjs';
// Offline fixture, never a production secret.
process.env.PARKING_APP_URL='https://parking.example.org/parking-comunidad/';
function fixture(){
  const directory=mkdtempSync(join(tmpdir(),'resend-pilot-test-'));
  const keyFile=join(directory,'secret');
  writeFileSync(keyFile,'re_fake_testing_key_abcdefghijk',{mode:0o600});
  return {directory,keyFile,clean:()=>rmSync(directory,{recursive:true,force:true})};
}
test('review builds synthetic message only; no provider call or DB access',()=>{
  const f=fixture();
  try{
    const p=prepareResendPilot({directory:f.directory});
    assert.equal(p.mailSent,false);
    assert.deepEqual(p.message.to,['alanmulloa@gmail.com']);
    assert.match(p.message.subject,/^\[PRUEBA - NO OPERATIVO\]/);
    assert.match(p.message.html,/PRUEBA CONTROLADA - DATOS FICTICIOS/);
    assert.match(p.message.text,/MAIL-RESEND-TEST-001/);
    assert.deepEqual(p.message.attachments,[]);
    assert.match(p.digest,/^[0-9a-f]{64}$/);
    const saved=JSON.parse(readFileSync(p.review_file,'utf8'));
    assert.equal(saved.digest,p.digest);
  }finally{f.clean();}
});
test('all approval gates and digest are mandatory',async()=>{
  const f=fixture();
  try{
    const p=prepareResendPilot({directory:f.directory});let count=0;
    const transport=async()=>{count++;throw Error('Network forbidden');};
    const options={id:p.id,digest:p.digest,directory:f.directory,
      keyFile:f.keyFile,transport};
    await assert.rejects(sendApprovedResendPilot(options),/approval/);
    await assert.rejects(sendApprovedResendPilot({...options,confirm:PILOT_CONFIRMATION}),/approval/);
    await assert.rejects(sendApprovedResendPilot({...options,digest:'0'.repeat(64),
      confirm:PILOT_CONFIRMATION,approval:'YES_ONE_RESEND_TEST_EMAIL'}),/digest/);
    assert.equal(count,0);
  }finally{f.clean();}
});
test('exactly one approved request, correct API parameters, no automatic retry',async()=>{
  const f=fixture();
  try{
    const p=prepareResendPilot({directory:f.directory});let calls=0;
    const params={id:p.id,digest:p.digest,directory:f.directory,keyFile:f.keyFile,
      confirm:PILOT_CONFIRMATION,approval:'YES_ONE_RESEND_TEST_EMAIL',
      transport:async(url,request)=>{
        calls++;
        assert.equal(url,'https://api.resend.com/emails');
        assert.equal(request.headers['Idempotency-Key'],'parking-resend-pilot-'+p.id);
        const body=JSON.parse(request.body);
        assert.equal(body.subject,p.message.subject);
        assert.equal(body.html,p.message.html);
        assert.deepEqual(body.to,['alanmulloa@gmail.com']);
        assert.deepEqual(body.attachments,[]);
        return {ok:true,status:200,json:async()=>({id:'c1887736-07aa-45b7-8fd6-72a01b063a4c'})};
      }};
    const result=await sendApprovedResendPilot(params);
    assert.equal(result.status,'ACCEPTED_BY_RESEND');assert.equal(result.deliveryConfirmed,false);
    assert.equal(calls,1);
    await assert.rejects(sendApprovedResendPilot(params),/Already attempted/);
    assert.equal(calls,1);
  }finally{f.clean();}
});
test('uncertain provider result locks test permanently',async()=>{
  const f=fixture();
  try{
    const p=prepareResendPilot({directory:f.directory});let calls=0;
    const params={id:p.id,digest:p.digest,directory:f.directory,keyFile:f.keyFile,
      confirm:PILOT_CONFIRMATION,approval:'YES_ONE_RESEND_TEST_EMAIL',
      transport:async()=>{calls++;return {ok:false,status:409,json:async()=>({})}}};
    await assert.rejects(sendApprovedResendPilot(params),/uncertain/);
    await assert.rejects(sendApprovedResendPilot(params),/Already attempted/);
    assert.equal(calls,1);
  }finally{f.clean();}
});
test('tampering with destination or content fails closed',async()=>{
  const f=fixture();
  try{
    const p=prepareResendPilot({directory:f.directory});
    const saved=JSON.parse(readFileSync(p.review_file,'utf8'));
    saved.payload.message.to=['someone-else@example.com'];
    writeFileSync(p.review_file,JSON.stringify(saved));
    let calls=0;
    await assert.rejects(sendApprovedResendPilot({
      id:p.id,digest:p.digest,directory:f.directory,keyFile:f.keyFile,
      confirm:PILOT_CONFIRMATION,approval:'YES_ONE_RESEND_TEST_EMAIL',
      transport:async()=>{calls++;throw Error('Network forbidden');}
    }),/digest/);
    assert.equal(calls,0);
  }finally{f.clean();}
});
