import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const start=source.indexOf('function unregisteredCollageItems(rows){');
const end=source.indexOf('async function downloadUnregisteredCollage(',start);
assert.ok(start>0&&end>start,'Collage item builder must exist');
const context={
  normalizePlateClient:value=>String(value||'').replace(/[^a-z0-9]/gi,'').toUpperCase(),
  incidentPhotoUrls:row=>[...new Set([...(Array.isArray(row?.Fotos)?row.Fotos:[]),row?.Foto].filter(Boolean))]
};
vm.runInNewContext(source.slice(start,end)+';globalThis.extract=unregisteredCollageItems;',context);
const unregistered=(id,plate,photos,state='Abierta')=>({ID_Incidencia:id,Estado:state,Tipo:'Matrícula no registrada',MatriculaObservada:plate,FechaHora:'2026-12-03',Fotos:photos,Seguimientos:[]});
const input=[unregistered('1','1234 ABC',['one','two']),unregistered('2','1234-ABC',['one','three']),{...unregistered('3','OTHER',['four']),Tipo:'QR no presentado'}];
const extracted=Array.from(context.extract(input));
assert.equal(extracted.length,2,'A single photograph is selected per incident');
assert.deepEqual(extracted.map(x=>x.url),['one','one']);
const chronological={...unregistered('5','5555CCC',['initial-one','initial-two']),Seguimientos:[
  {Foto:'newest',Fotos:['newest','newest-detail'],FechaHora:'2026-12-05'},
  {Foto:'older',Fotos:['older'],FechaHora:'2026-12-04'},
  {FechaHora:'2026-12-06',Fotos:[]}
]};
assert.deepEqual(Array.from(context.extract([chronological])).map(x=>x.url),['newest-detail']);
assert.deepEqual(Array.from(context.extract([chronological,chronological])).map(x=>x.url),['newest-detail']);
const initialOnly={...chronological,Seguimientos:[{FechaHora:'2026-12-06',Fotos:[]}]};
assert.deepEqual(Array.from(context.extract([initialOnly])).map(x=>x.url),['initial-one']);
assert.equal(Array.from(context.extract([{...chronological,Estado:'Cerrada'}])).length,0,
  'Closed cases never appear even when their followups contain photos');
assert.equal(Array.from(context.extract([unregistered('6','6666DDD',['initial'],'Cerrada')])).length,0,
  'Closed cases never appear even with initial evidence');
const followupOnly={...chronological,Fotos:[],Seguimientos:[{Foto:'followup',FechaHora:'2026-12-05'}]};
assert.deepEqual(Array.from(context.extract([followupOnly])).map(x=>x.url),['followup']);
assert.equal(new Set(extracted.map(x=>x.plate)).size,1,'Equivalent plate formats should group');
const match=source.match(/const collageCandidates=\(\)=>rows\.filter\(row=>row\.Tipo==='Matrícula no registrada'&&row\.Estado==='Abierta'&&unregisteredCollageItems\(\[row\]\)\.length>0\)/);
assert.ok(match,'Collage candidates must be open unregistered incidents with photos');
const fn=new Function('rows','unregisteredCollageItems','return '+match[0].replace('const collageCandidates=','')+';');
const all=[...input,unregistered('4','9999BBB',['five'],'Cerrada')];
const candidates=fn(all,rows=>Array.from(context.extract(rows)))();
assert.deepEqual(candidates.map(x=>x.ID_Incidencia),['1','2'],'Closed or different-type incidents must not be included');
assert.ok(source.includes('const source=collageCandidates();'),'Collage must use all open candidates');
assert.ok(!source.includes('collageCandidates(filtered())'),'Table filters must not affect collage');
assert.ok(source.includes("overlay.setAttribute('role','dialog')"),'Preview dialog must exist');
assert.ok(source.includes('confirmDownload.onclick=async()=>'),'Download must require preview confirmation');
console.log('Open unregistered collage: latest photographed followup, one photo per incident: OK');
