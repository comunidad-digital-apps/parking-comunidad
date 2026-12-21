// Safe offline renderer smoke: no DOM, no network, no database, no mail.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../../assets/js/admin/incident-pdf-renderer.js',import.meta.url),'utf8');
const ctx={};vm.createContext(ctx);
vm.runInContext(source+'\nthis.render=renderOfficialIncidentPdf;',ctx);
assert.equal(typeof ctx.render,'function');

class FakePdf {
  constructor(){this.texts=[];this.positions=[];this.images=[];this.pages=1;this.page=1;}
  splitTextToSize(s){return [String(s)];}
  getImageProperties(){return {width:100,height:75,fileType:'JPEG'};}
  addImage(...a){this.images.push(a);return this;}
  text(s,x,y){const value=Array.isArray(s)?s.join(' '):String(s);this.texts.push(value);this.positions.push({value,x,y,page:this.page});return this;}
  addPage(){this.pages++;this.page=this.pages;return this;}
  getNumberOfPages(){return this.pages;}
  setPage(p){this.page=p;return this;}
  rect(){return this;} roundedRect(){return this;} line(){return this;}
  setFillColor(){return this;} setDrawColor(){return this;}
  setFont(){return this;} setFontSize(){return this;} setTextColor(){return this;}
}
const deps={
  JsPDF:FakePdf,
  appDisplayName:()=> 'Parking Comunidad',
  incidentPdfImage:async()=> 'data:image/jpeg;base64,ZmFrZQ==',
  shortDateTime:v=>String(v||''),
  parkingScore:()=>({raw:5}),
  parkingComplianceActiveRules:()=>({}),
  parkingMadridDateTime:()=> '09/12/2026 15:00',
  incidentPhotoUrls:row=>Array.isArray(row?.Fotos)?row.Fotos:[]
};
const base={ID_Incidencia:'inc-1',MatriculaObservada:'1234ABC',Estado:'Abierta',FechaHora:'2026-12-09',
  Descripcion:'Prueba de apertura',Fotos:['https://example.invalid/photo.jpg'],
  Seguimientos:[{NumeroIntento:2,FechaHora:'2026-12-09',Observacion:'Seguimiento',Fotos:['https://example.invalid/followup.jpg']}]};
const open=await ctx.render(base,'Bloque 1, puerta A',deps);
assert.ok(open instanceof FakePdf);
assert.ok(open.texts.some(t=>t.includes('INFORME PROVISIONAL')));
assert.ok(open.texts.some(t=>t.includes('EVIDENCIAS INICIALES')));
assert.ok(open.texts.some(t=>t.includes('SEGUIMIENTOS')));
assert.ok(open.texts.some(t=>t.includes('TRAZABILIDAD DEL EXPEDIENTE')));
assert.equal(open.images.length,2);
assert.ok(open.pages>=2);

const closed=await ctx.render({...base,Estado:'Cerrada',FechaCierre:'2026-12-09',AccionCierre:'Aviso',
  ComentarioCierre:'Resuelto',CompliancePoints:3,ComplianceOutcome:'Registrado'},'Bloque 1, puerta A',deps);
assert.ok(closed.texts.some(t=>t.includes('INFORME FINAL')));
assert.ok(closed.texts.some(t=>t.includes('RESOLUCIÓN')));
assert.ok(closed.texts.some(t=>t.includes('3 puntos')));
assert.equal(closed.images.length,2);
assert.ok(!closed.texts.some(t=>t.includes('INFORME PROVISIONAL')));

// Official mailed documents cannot silently replace a missing/corrupt photo
// with the interactive PDF's optional placeholder.
await assert.rejects(
  ctx.render(base,'Bloque 1, puerta A',{
    ...deps,strictPhotos:true,incidentPdfImage:async()=> ''
  }),
  /OFFICIAL_PDF_PHOTO_UNAVAILABLE/
);
await assert.rejects(
  ctx.render(base,'Bloque 1, puerta A',{
    ...deps,strictPhotos:true,JsPDF:class BrokenImagePdf extends FakePdf {
      getImageProperties(){throw new Error('Corrupt image');}
    }
  }),
  /Corrupt image/
);

console.log('Official incident PDF renderer smoke: OK (open, closed, photos, followups, pagination)');


// DOC-01 V2: a footer band reserves space on EVERY page and cannot
// collide with the 0..29mm green first-page header or 10mm later headers.
const historical=await ctx.render({
  ...base,Estado:'Cerrada',FechaCierre:'2026-12-09',
  AccionCierre:'Sin actuación',ComentarioCierre:'Cierre administrativo'
},'Bloque 1, puerta A',{
  ...deps,historicalReissue:true,historicalCorrection:true
});
for(let page=1;page<=historical.getNumberOfPages();page++){
  const stamps=historical.positions.filter(x=>x.page===page&&
    (/INFORME HISTORICO RECTIFICADO V2/.test(x.value)||
     /Fecha real de emision:/.test(x.value)));
  assert.equal(stamps.length,2,'both historical lines on every page');
  assert.deepEqual(stamps.map(x=>x.y),[277,281]);
  assert.ok(stamps.every(x=>x.x===105),'centered in A4 bottom band');
}
assert.ok(!closed.positions.some(x=>x.value.includes('RECTIFICADO')),
  'original sealed PDFs must not include historical marks');
