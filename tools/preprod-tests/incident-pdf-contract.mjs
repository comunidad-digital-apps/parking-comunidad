// Offline behavior tests for PDF naming, official downloads and report privacy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const begin=source.indexOf('function incidentPdfFilename(row){');
const end=source.indexOf('async function generateIncidentPdf(',begin);
assert.ok(begin>=0&&end>begin,'Canonical PDF filename/download functions must exist');

const clicked=[],revoked=[];
const fakeBlob={type:'application/pdf',size:256};
let responseOk=true,responseType='application/pdf';
const context={
  fetch:async(url,options)=>{
    assert.equal(url,'https://signed.example.invalid/report');
    assert.equal(options.cache,'no-store');
    return {ok:responseOk,blob:async()=>({...fakeBlob,type:responseType})};
  },
  document:{
    createElement:tag=>{
      assert.equal(tag,'a');
      return {download:'',href:'',click(){clicked.push({href:this.href,download:this.download})},remove(){}};
    },
    body:{appendChild(){}}
  },
  URL:{
    createObjectURL:blob=>{assert.equal(blob.size,256);return 'blob:local/pdf';},
    revokeObjectURL:url=>revoked.push(url)
  },
  setTimeout:fn=>{fn();}
};
vm.createContext(context);
vm.runInContext(source.slice(begin,end)+'\nthis.testPdf={incidentPdfFilename,downloadIncidentPdfFile}',context);
const {incidentPdfFilename,downloadIncidentPdfFile}=context.testPdf;
assert.equal(
  incidentPdfFilename({ID_Incidencia:'fea01339-3744a347',MatriculaObservada:'1537KXD',Estado:'Abierta'}),
  'Informe_SIN_VIVIENDA_1537KXD_FEA01339-3744A347.pdf'
);
assert.equal(
  incidentPdfFilename({ID_Incidencia:'ba2f42fd-79dd1540',MatriculaObservada:'GOCHRIS',Estado:'Cerrada'}),
  'Informe_SIN_VIVIENDA_GOCHRIS_BA2F42FD-79DD1540.pdf'
);
assert.equal(incidentPdfFilename({ID_Incidencia:'safe',Estado:'Abierta'}),
  'Informe_SIN_VIVIENDA_SIN_MATRICULA_SAFE.pdf');
assert.equal(incidentPdfFilename({ID_Incidencia:'case1',Bloque:'B',Planta:'2',Apartamento:'A',MatriculaObservada:'1234ABC'}),
  'Informe_Bloque_B_2A_1234ABC_CASE1.pdf');
assert.equal(incidentPdfFilename({ID_Incidencia:'n2',Bloque:'3',Planta:'2',Apartamento:'A',MatriculaObservada:'5451JMG'}),
  'Informe_Bloque_3_2A_5451JMG_N2.pdf');
assert.equal(incidentPdfFilename({ID_Incidencia:'n3',Bloque:'Bloque 4',Planta:'1',Apartamento:'B',MatriculaObservada:'1234ABC'}),
  'Informe_Bloque_4_1B_1234ABC_N3.pdf');
assert.equal(incidentPdfFilename({ID_Incidencia:'ABC/../../secret',MatriculaObservada:'  á-b #123  ',Estado:'Abierta'}),
  'Informe_SIN_VIVIENDA_A-B123_ABCSECRET.pdf');

await downloadIncidentPdfFile('https://signed.example.invalid/report',
  {ID_Incidencia:'case1',MatriculaObservada:'1537KXD',Estado:'Cerrada'});
assert.equal(clicked.length,1);
assert.equal(clicked[0].href,'blob:local/pdf');
assert.equal(clicked[0].download,'Informe_SIN_VIVIENDA_1537KXD_CASE1.pdf');
assert.equal(revoked.length,1);

responseOk=false;
await assert.rejects(downloadIncidentPdfFile('https://signed.example.invalid/report',{}),
  /No se pudo descargar el PDF oficial/);
responseOk=true;
responseType='text/html';
await assert.rejects(downloadIncidentPdfFile('https://signed.example.invalid/report',{}),
  /no es un PDF/);

const renderer=fs.readFileSync(new URL('../../assets/js/admin/incident-pdf-renderer.js',import.meta.url),'utf8');
const generator=source.slice(end,source.indexOf('function unregisteredCollageItems(',end))+renderer;
assert.ok(source.includes('renderOfficialIncidentPdf(row,housingLabel,'),'Browser generator delegates to canonical renderer');
assert.ok(!['document','window','FileReader','fetch','loadExternal'].some(name=>renderer.includes(name)),'Renderer has no browser-global dependencies');
assert.doesNotMatch(generator,/options\.audience|NombreUsuario|UsuarioCierre/);
assert.match(generator,/heading\('Hechos registrados'/);
assert.match(generator,/heading\('Impacto en el índice de cumplimiento'/);
assert.match(generator,/TRAZABILIDAD DEL EXPEDIENTE/);
// Both build paths are published to Pages: their ordered source manifests
// must match or the PRE deployment fails its byte-for-byte bundle comparison.
const buildSources=fs.readFileSync(new URL('../frontend/build-bundle.mjs',import.meta.url),'utf8');
const viteSources=fs.readFileSync(new URL('../../vite.config.mjs',import.meta.url),'utf8');
const manifest=text=>text.split('\n').map(line=>line.trim())
  .filter(line=>line.startsWith("'assets/js/"))
  .map(line=>line.slice(1,line.indexOf("'",1)));
assert.deepEqual(manifest(viteSources),manifest(buildSources),
  'Vite and legacy frontend bundle must use the same ordered source manifest');

console.log('Incident PDF contract: OK (filenames, downloads, failures, unified template)');
