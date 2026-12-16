import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const data=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/template-preflight.ts',import.meta.url).pathname],
  write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {inspectResendTemplates}=await import('data:text/javascript;base64,'+Buffer.from(data).toString('base64'));
const key='re_fake_key_123456789';
const declarations={
  'incident-notification':['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL'],
  'incidencia-cerrada':['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CLOSED_AT','CASE_URL','PDF_URL'],
  'parking-request-notice':['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL'],
  'solicitud-resuelta':['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','RESOLVED_AT','RESULT','CASE_URL'],
  'weekly-incident-report':['WEEK_START','WEEK_END','APP_URL']
};
test('preflight performs exactly five read-only GETs, no email',async()=>{
  const requests=[];
  const result=await inspectResendTemplates(key,undefined,async(url,request)=>{
    requests.push({url,request});
    const alias=url.split('/').pop();
    assert.equal(request.method,'GET');
    assert.match(url,/^https:\/\/api\.resend\.com\/templates\//);
    return {ok:true,status:200,json:async()=>({
      status:'published',from:'Parking Comunidad <notificaciones@parking-comunidad.cloudns.ph>',
      variables:declarations[alias].map(key=>({key,type:'string'}))
    })};
  });
  assert.equal(result.ready,true);
  for(const item of result.templates){
    assert.deepEqual(item.missingVariables,[]);
    assert.deepEqual(item.extraVariables,[]);
  }
  assert.equal(requests.length,5);
  assert.equal(new Set(requests.map(r=>r.url)).size,5);
});
test('unpublished template, missing/extra variable and incorrect sender fail readiness',async()=>{
  for(const changed of ['unpublished','missing','extra','sender']){
    const result=await inspectResendTemplates(key,undefined,async(url)=>{
      const alias=url.split('/').pop();
      return {ok:true,status:200,json:async()=>({
        status:changed==='unpublished'&&alias==='incidencia-cerrada'?'draft':'published',
        from:changed==='sender'&&alias==='incidencia-cerrada'
          ?'wrong@example.net':'Parking <notificaciones@parking-comunidad.cloudns.ph>',
        variables:(changed==='missing'&&alias==='incidencia-cerrada'
          ?declarations[alias].slice(0,-1)
          :changed==='extra'&&alias==='incidencia-cerrada'
            ?[...declarations[alias],'OLD_FIELD']
            :declarations[alias]).map(key=>({key,type:'string'}))
      })};
    });
    assert.equal(result.ready,false);
  }
});
test('missing key fails closed without network',async()=>{
  let called=0;
  const result=await inspectResendTemplates('',undefined,async()=>{called++;throw Error('Unexpected')});
  assert.equal(result.ready,false);
  assert.equal(called,0);
});

test('unauthorized metadata key fails closed with explicit diagnostic',async()=>{
  const result=await inspectResendTemplates(key,undefined,async()=>({
    ok:false,status:401,json:async()=>({})
  }));
  assert.equal(result.ready,false);
  assert.equal(result.templates.length,5);
  assert.match(result.templates[0].error,/Resend metadata key unauthorized \(HTTP 401\)/);
});

test('preflight audits Resend HTML fingerprint and unused variables without exposing HTML',async()=>{
  const alias='parking-request-notice';
  const markup='<html><p>{{{PLATE}}}</p><a href="{{{CASE_URL}}}">{{{REFERENCE}}}</a></html>';
  const result=await inspectResendTemplates(key,undefined,async(url)=>{
    const current=url.split('/').pop();
    const html=current===alias?markup:
      '<html>'+declarations[current].map(name=>'{{{'+name+'}}}').join(' ')+'</html>';
    return {ok:true,status:200,json:async()=>({
      status:'published',from:'Parking <notificaciones@parking-comunidad.cloudns.ph>',
      subject:'Comunidad',html,text:'',current_version_id:'synthetic-version',
      has_unpublished_versions:true,
      variables:declarations[current].map(key=>({key,type:'string'}))
    })};
  });
  assert.equal(result.ready,true,'content audit is advisory until an original baseline is available');
  const item=result.templates.find(x=>x.alias===alias);
  assert.match(item.htmlSha256,/^[a-f0-9]{64}$/);
  assert.equal(item.htmlBytes,new TextEncoder().encode(markup).length);
  assert.deepEqual(item.unusedDeclaredVariables,['REQUEST_TYPE','DWELLING','CREATED_AT']);
  assert.equal(item.currentVersionId,'synthetic-version');
  assert.equal(item.hasUnpublishedVersions,true);
  assert.equal(JSON.stringify(result).includes(markup),false,'never return provider HTML to browser');
  const weekly=result.templates.find(x=>x.alias==='weekly-incident-report');
  assert.deepEqual(weekly.unusedDeclaredVariables,[]);
});
test('preflight does not assert visual parity when HTML is not returned',async()=>{
  const result=await inspectResendTemplates(key,undefined,async(url)=>{
    const alias=url.split('/').pop();
    return {ok:true,status:200,json:async()=>({
      status:'published',from:'Parking <notificaciones@parking-comunidad.cloudns.ph>',
      variables:declarations[alias].map(key=>({key,type:'string'}))
    })};
  });
  assert.equal(result.ready,true,'metadata-only result remains compatible');
  for(const item of result.templates){
    assert.equal(item.htmlSha256,null);
    assert.equal(item.htmlBytes,0);
    assert.deepEqual(item.unusedDeclaredVariables,[]);
    assert.equal(item.currentVersionId,null);
    assert.equal(item.hasUnpublishedVersions,null);
  }
});
