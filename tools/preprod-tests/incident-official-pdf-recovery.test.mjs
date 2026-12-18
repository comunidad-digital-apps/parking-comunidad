// Offline regression: sealed closure uses server PDF; legacy recovery helper remains explicit.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const start=source.indexOf('async function uploadIncidentCloseReports(');
const end=source.indexOf('async function openIncidentPdfForRow(',start);
const actionStart=source.indexOf("const officialPdf=$('#inc-detail-official-pdf');");
const actionEnd=source.indexOf("const close=$('#inc-detail-close-case');",actionStart);
test('ADMIN and ROOT recover a missing PDF with the same strict renderer',async()=>{
  assert.ok(start>0&&end>start,'recovery helper present');
  const code=source.slice(start,end);
  assert.match(code,/row.Estado!=='Cerrada'/);
  assert.match(code,/state.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)/);
  assert.match(code,/requireAllPhotos:true/);
  assert.match(code,/asBlob:true/);
  assert.match(code,/result\?\.missing/);
  assert.match(code,/audience:'ADMIN'/);
  assert.doesNotMatch(code,/sendViaResend|processGroupedDispatch|release_state|upsert:true|closeIncident/);
  const calls=[];
  let missing=true;
  const context={
    state:{user:{IsRoot:true}},hasUiRole:()=>false,
    call:async(action,args)=>{
      calls.push({action,args});
      return action==='downloadIncidentPdf'?{missing}:{ok:true};
    },
    generateIncidentPdf:async()=>({size:512}),
    FileReader:class {
      readAsDataURL(){this.result='data:application/pdf;base64,JVBERi0xLjQ=';this.onload();}
    }
  };
  vm.runInNewContext(code+'\nthis.recover=uploadIncidentCloseReports;',context);
  await context.recover({Estado:'Cerrada',ID_Incidencia:'example'},'Casa');
  assert.deepEqual(calls.map(x=>x.action),['downloadIncidentPdf','uploadIncidentPdf']);
  assert.equal(calls[1].args.audience,'ADMIN');
  missing=false;
  await assert.rejects(context.recover({Estado:'Cerrada',ID_Incidencia:'example'},'Casa'),/ya existe/);
  assert.equal(calls.filter(x=>x.action==='uploadIncidentPdf').length,1);
  context.state.user.IsRoot=false;
  await assert.rejects(context.recover({Estado:'Cerrada',ID_Incidencia:'example'},'Casa'),/ADMIN\/ROOT/);
  await assert.rejects(context.recover({Estado:'Abierta',ID_Incidencia:'example'},'Casa'),/cerrada/);
});
test('sealed DOC-01 recovery uses backend and never uploads browser PDF',()=>{
  assert.ok(actionStart>0&&actionEnd>actionStart);
  const action=source.slice(actionStart,actionEnd);
  assert.match(action,/await call\('prepareOfficialPdf',\{id:r.ID_Incidencia\}\)/);
  assert.match(action,/await call\('downloadIncidentPdf'/);
  assert.doesNotMatch(action,/await uploadIncidentCloseReports\(/);
  assert.doesNotMatch(action,/officialPdf.textContent='Preparar PDF oficial'/);
  assert.doesNotMatch(action,/generateIncidentPdf\(/);
});
test('sealed closing events block browser uploads before parsing PDF bytes',()=>{
  const edge=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
  const code=edge.slice(edge.indexOf("if(action==='upload-pdf')"),edge.indexOf("if(action==='download-current-weekly-report')"));
  assert.match(code,/OFFICIAL_PDF_SEALED_EVENT_BROWSER_UPLOAD_BLOCKED/);
  assert.match(code,/parking-official-document-v1/);
  assert.ok(code.indexOf('OFFICIAL_PDF_SEALED_EVENT_BROWSER_UPLOAD_BLOCKED')<code.indexOf('const encoded='));
  assert.match(code,/upsert:false/);
});
test('official uploads still fail closed and remain immutable in Edge',()=>{
  const edge=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
  const code=edge.slice(edge.indexOf("if(action==='upload-pdf')"),edge.indexOf("if(action==='download-current-weekly-report')"));
  assert.match(code,/authenticatedAdmin\(req,incident.community_id\)/);
  assert.match(code,/upsert:false/);
  assert.match(code,/incident.state!=='Cerrada'/);
});
