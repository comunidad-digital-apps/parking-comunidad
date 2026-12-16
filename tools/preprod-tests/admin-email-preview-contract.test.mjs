// Frontend guard contract: rejects outdated Edge replies, no external calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../../assets/js/admin/mail-test.js',import.meta.url),'utf8');
const verify=vm.runInNewContext(source+'\nverifyAdminEmailPreviewContract;');
const base={readOnly:true,contractVersion:'mail-release-e1-v1',
  edgeCapabilities:{compactDwelling:true,requestPreview:true},
  eventType:'incident.created',registrationAt:'2026-12-10T10:24:00Z',
  plate:'No consta',dwellingLabel:'No identificada',dwellingVerified:false,
  template:{id:'incident-notification',variables:{
    REFERENCE:'synthetic',INCIDENT_TYPE:'QR no presentado',
    PLATE:'No consta',DWELLING:'No identificada',
    CREATED_AT:'10/12/2026, 11:24',CASE_URL:'https://example.invalid/case'
  }}};
test('compatible backend can legitimately have no historic identity',()=>{
  assert.equal(verify(base),true);
  assert.equal(verify({...base,plate:'1234ABC',dwellingLabel:'Bloque 2',
    dwellingVerified:true,template:{...base.template,variables:{...base.template.variables,
      PLATE:'1234ABC',DWELLING:'Bloque 2'}}}),true);
});
test('stale backend with missing variables and identity is rejected',()=>{
  assert.equal(verify({...base,plate:undefined,dwellingLabel:undefined,
    dwellingVerified:undefined,registrationAt:undefined,
    template:{...base.template,variables:{
      REFERENCE:'synthetic',INCIDENT_TYPE:'QR no presentado',
      CREATED_AT:'10/12/2026, 11:24',CASE_URL:'https://example.invalid/case'}}}),false);
  assert.equal(verify({...base,template:{...base.template,variables:{
    ...base.template.variables,DWELLING:'Otro edificio'}}}),false);
  assert.equal(verify({...base,template:{...base.template,variables:{
    ...base.template.variables,EXTRA:'x'}}}),false);
});
test('closure requires both creation and closure times',()=>{
  const complete={...base,eventType:'incident.closed',
    template:{id:'incidencia-cerrada',variables:{...base.template.variables,
      CLOSED_AT:'10/12/2026, 13:15',PDF_URL:'https://example.invalid/pdf'}}};
  assert.equal(verify(complete),true);
  assert.equal(verify({...complete,template:{...complete.template,variables:{
    ...complete.template.variables,CREATED_AT:''}}}),false);
  assert.equal(verify({...complete,template:{...complete.template,variables:{
    ...complete.template.variables,CLOSED_AT:''}}}),false);
});
test('preview rejects backend mismatch before enabling SEND',()=>{
  assert.match(source,/if\(!verifyAdminEmailPreviewContract\(result\)\)/);
  assert.match(source,/reviewed=null;box.innerHTML/);
});

test('synthetic request previews satisfy contract but never enable SEND controls',()=>{
  const requestId='00000000-0000-4000-8000-000000000104';
  const caseUrl='https://floresderiviera.github.io/parking-comunidad/index.html?openRequest='+requestId;
  const created={...base,synthetic:true,previewOnly:true,sendEnabled:false,
    eligible:false,fingerprint:null,dispatchId:'synthetic:created',
    eventType:'request.created',plate:'1234ABC',dwellingLabel:'Bloque 3, 2 A',
    registrationAt:'2026-12-09T12:30:00.000Z',
    template:{id:'parking-request-notice',variables:{
      REFERENCE:requestId,REQUEST_TYPE:'Alta de vehículo',PLATE:'1234ABC',
      DWELLING:'Bloque 3, 2 A',CREATED_AT:'09/12/2026, 13:30',CASE_URL:caseUrl
    }}};
  const resolved={...created,dispatchId:'synthetic:approved',eventType:'request.resolved',
    template:{id:'solicitud-resuelta',variables:{
      ...created.template.variables,RESOLVED_AT:'10/12/2026, 10:00',RESULT:'Aprobada'
    }}};
  assert.equal(verify(created),true);
  assert.equal(verify(resolved),true);
  assert.equal(verify({...resolved,template:{...resolved.template,variables:{
    ...resolved.template.variables,RESULT:'Unknown'}}}),false);
  assert.match(source,/command:'preview-synthetic'/);
  assert.match(source,/reviewed=synthetic\?null:result/);
  assert.match(source,/const eligible=!synthetic/);
  assert.match(source,/result\.fingerprint!==null/);
});

test('synthetic incident scenarios preserve production event contracts without enabling SEND',()=>{
  const ref='00000000-0000-4000-8000-000000000204';
  const caseUrl='https://floresderiviera.github.io/parking-comunidad/index.html?openIncident='+ref;
  const opened={...base,synthetic:true,previewOnly:true,sendEnabled:false,
    eligible:false,fingerprint:null,dispatchId:'synthetic:incident-created',
    eventType:'incident.created',plate:'1234ABC',dwellingLabel:'Bloque 3, 2 A',
    registrationAt:'2026-12-09T12:30:00.000Z',
    template:{id:'incident-notification',variables:{
      REFERENCE:ref,INCIDENT_TYPE:'QR no presentado',
      PLATE:'1234ABC',DWELLING:'Bloque 3, 2 A',
      CREATED_AT:'09/12/2026, 13:30',CASE_URL:caseUrl
    }}};
  const closed={...opened,dispatchId:'synthetic:incident-closed',
    eventType:'incident.closed',
    template:{id:'incidencia-cerrada',variables:{
      ...opened.template.variables,CLOSED_AT:'10/12/2026, 10:00',
      PDF_URL:caseUrl+'&viewPdf=1'
    }}};
  assert.equal(verify(opened),true);
  assert.equal(verify(closed),true);
  assert.match(source,/synthetic:incident-created/);
  assert.match(source,/synthetic:incident-closed/);
  assert.match(source,/reviewed=synthetic\?null:result/);
});
