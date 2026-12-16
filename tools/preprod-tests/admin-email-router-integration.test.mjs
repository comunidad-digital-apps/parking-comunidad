// Real frontend router branch exercised in an isolated VM. No Supabase, DB or mail calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8');
const startLabel="case 'adminMailTest': {";
const endLabel="case 'downloadIncidentPdf':";
const start=source.indexOf(startLabel);
const end=source.indexOf(endLabel,start);
assert.ok(start>0&&end>start,'ADMIN mail route must exist');
const section=source.slice(start+startLabel.length,end);
const closing=section.lastIndexOf('\n        }');
assert.ok(closing>0,'Expected complete adminMailTest case block');
const body=section.slice(0,closing);
const route=vm.runInNewContext(
  '(async (payload,sb,appBootstrap,edgeFunctionError)=>{'+body+'\n})'
);
const communityId='00000000-0000-4000-8000-000000000101';
const dispatchId='00000000-0000-4000-8000-000000000105';

function harness({root=true,roles=['ADMIN'],failQuery=false}={}){
  const invoked=[];
  const sb={
    from(table){
      assert.equal(table,'communities');
      return {
        select(field){assert.equal(field,'id');return this;},
        eq(field,value){assert.equal(field,'slug');assert.equal(value,'parking-comunidad');return this;},
        async limit(count){assert.equal(count,1);return failQuery
          ?{data:[],error:{message:'unavailable'}}
          :{data:[{id:communityId}],error:null};}
      };
    },
    functions:{
      async invoke(name,request){
        assert.equal(name,'parking-notifications');
        invoked.push(request.body);
        return {error:null,data:{ok:true,readOnly:true}};
      }
    }
  };
  return {
    invoked,sb,
    appBootstrap:async()=>({user:{IsRoot:root},roles}),
    edgeFunctionError:async()=> 'Synthetic failure',
    async call(payload){
      return route(payload,sb,this.appBootstrap,this.edgeFunctionError);
    }
  };
}

test('all five synthetic previews reach the Edge unchanged, without dispatch or SEND payload',async()=>{
  for(const scenario of ['created','approved','rejected',
    'incident-created','incident-closed']){
    const h=harness();
    const result=await h.call({command:'preview-synthetic',scenario});
    assert.equal(result.readOnly,true);
    assert.equal(h.invoked.length,1);
    const body=h.invoked[0];
    assert.deepEqual(Object.keys(body).sort(),
      ['action','command','community_id','scenario']);
    assert.equal(body.action,'admin-email-test');
    assert.equal(body.command,'preview-synthetic');
    assert.equal(body.scenario,scenario);
    assert.equal(body.community_id,communityId);
  }
});
test('synthetic previews require ROOT and only allow enumerated scenarios',async()=>{
  for(const scenario of ['send','undefined','',null,'created?dispatch_id=evil',
    '../incident-created',42]){
    const h=harness();
    await assert.rejects(h.call({command:'preview-synthetic',scenario}),
      /Escenario sintético no permitido/);
    assert.equal(h.invoked.length,0);
  }
  const guest=harness({root:false,roles:[]});
  await assert.rejects(guest.call({command:'preview-synthetic',scenario:'created'}),
    /ROOT requerido/);
  assert.equal(guest.invoked.length,0);
  const adminOnly=harness({root:false,roles:['ADMIN']});
  await assert.rejects(adminOnly.call({command:'preview-synthetic',scenario:'created'}),/ROOT requerido/);
  assert.equal(adminOnly.invoked.length,0);
  const root=harness({root:true,roles:[]});
  await root.call({command:'preview-synthetic',scenario:'approved'});
  assert.equal(root.invoked.length,1);
});
test('real preview and SEND remain separate from synthetic route',async()=>{
  const preview=harness();
  await preview.call({command:'preview',dispatchId});
  assert.equal(preview.invoked[0].dispatch_id,dispatchId);
  assert.equal('scenario' in preview.invoked[0],false);
  const list=harness();
  await list.call({command:'list'});
  assert.equal('dispatch_id' in list.invoked[0],false);
  const send=harness();
  await send.call({command:'send',dispatchId,reviewedFingerprint:'f'.repeat(64),
    confirmedRecipient:'admin@example.invalid',confirmation:'ENVIAR PRUEBA'});
  assert.equal(send.invoked[0].dispatch_id,dispatchId);
  assert.equal(send.invoked[0].reviewed_fingerprint,'f'.repeat(64));
  assert.equal(send.invoked[0].confirmation,'ENVIAR PRUEBA');
  assert.equal('scenario' in send.invoked[0],false);
  const forged=harness();
  await assert.rejects(forged.call({command:'send',dispatchId:'synthetic:approved',
    confirmation:'ENVIAR PRUEBA'}),/Solo se puede probar un evento real verificado/);
  assert.equal(forged.invoked.length,0);
  const unsupported=harness();
  await assert.rejects(unsupported.call({command:'queue-release'}),/Comando de prueba no autorizado/);
  assert.equal(unsupported.invoked.length,0);
});

test('non-ROOT ADMIN cannot list, preview or send using the private mail router',async()=>{
  for(const payload of [
    {command:'list'}, {command:'preview',dispatchId},
    {command:'send',dispatchId,reviewedFingerprint:'f'.repeat(64),
      confirmedRecipient:'attacker@example.invalid',confirmation:'ENVIAR PRUEBA'}
  ]){
    const h=harness({root:false,roles:['ADMIN']});
    await assert.rejects(h.call(payload),/ROOT requerido/);
    assert.deepEqual(h.invoked,[]);
  }
});
