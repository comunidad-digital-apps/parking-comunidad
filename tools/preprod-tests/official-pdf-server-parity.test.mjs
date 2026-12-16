// Offline server-side contract + private image verification. Never reaches
// Supabase, providers, networks, real files or runtime secrets.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
const source=new URL('../../supabase/functions/parking-notifications/official-event-pdf-server.ts',import.meta.url);
const result=await build({entryPoints:[source.pathname],bundle:true,format:'esm',
  platform:'neutral',write:false,target:'es2022',plugins:[{
    name:'stub-jspdf-for-offline-tests',setup(builder){
      builder.onResolve({filter:/^npm:jspdf@/},()=>({path:'jspdf',namespace:'test-stub'}));
      builder.onLoad({filter:/.*/,namespace:'test-stub'},()=>({
        contents:'export class jsPDF {}',loader:'js'
      }));
    }
  }]});
const {renderOfficialEventDocument}=await import(
  'data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64')
);
const c='11111111-1111-4111-8111-111111111111';
const id='22222222-2222-4222-8222-222222222222';
const created='2026-12-09T10:00:00.000Z';
const image=new Uint8Array([0xff,0xd8,0xff,0x01,0x02,0xff,0xd9]);
const path=c+'/pending/image.jpg';
const hash=createHash('sha256').update(image).digest('hex');
const pdfBytes=new TextEncoder().encode('%PDF-1.4\n'+'X'.repeat(120)+'\n%%EOF\n');
const snapshot=()=>({
  schema:'parking-official-document-v1',community_id:c,entity_id:id,
  event_type:'incident.created',event_at:created,housing_label:'Bloque 1, 2A',
  community_name:'Urbanización Flores de Riviera',
  opening_estimated_points:3,
  case:{ID_Incidencia:id,Estado:'Abierta',FechaHora:created,
    MatriculaObservada:'0000ABC',Tipo:'QR no presentado',
    Descripcion:'Prueba sin datos personales',
    Bloque:'1',Planta:'2',Apartamento:'A',
    Seguimientos:[],Fotos:[{path,sha256:hash}]}
});
function storage(bytes=image){
  const paths=[];
  return {paths,storage:{from:bucket=>({
    download:async key=>{
      paths.push([bucket,key]);
      return bytes?{data:{arrayBuffer:async()=>bytes.slice().buffer},error:null}
        :{data:null,error:{message:'not found'}};
    }
  })}};
}
const fakeRender=async(row,label,deps)=>{
  assert.equal(row.ID_Incidencia,id);
  assert.equal(label,'Bloque 1, 2A');
  assert.equal(deps.strictPhotos,true);
  assert.equal(deps.parkingMadridDateTime(deps.generatedAt).length>0,true);
  assert.equal(deps.parkingScore().raw,3);
  assert.equal(deps.incidentPhotoUrls(row)[0],path);
  const loaded=await deps.incidentPdfImage(path);
  assert.match(loaded,/^data:image\/jpeg;base64,/);
  return {output:type=>{
    assert.equal(type,'arraybuffer');
    return pdfBytes.slice().buffer;
  }};
};
test('Deno adapter shares canonical PDF source and checks all frozen private photos',async()=>{
  const db=storage();
  const bytes=await renderOfficialEventDocument(snapshot(),db,{render:fakeRender});
  assert.deepEqual(bytes,pdfBytes);
  assert.deepEqual(db.paths,[['parking-private',path]]);
});
test('missing image or digest mismatch blocks generation',async()=>{
  await assert.rejects(renderOfficialEventDocument(snapshot(),storage(null),{render:fakeRender}),
    /OFFICIAL_PDF_IMAGE_MISSING/);
  const bad=snapshot();bad.case.Fotos[0].sha256='b'.repeat(64);
  await assert.rejects(renderOfficialEventDocument(bad,storage(),{render:fakeRender}),
    /OFFICIAL_PDF_IMAGE_HASH_MISMATCH/);
});
test('existing short event snapshot cannot generate an official report',async()=>{
  await assert.rejects(renderOfficialEventDocument({
    observed_plate:'0000ABC',description:'Synthetic',event_type:'incident.created'
  },storage(),{render:fakeRender}),/OFFICIAL_EVENT_SNAPSHOT_INCOMPLETE/);
});
test('unsupported image formats cannot be silently omitted',async()=>{
  const webp=new TextEncoder().encode('RIFFzzzzWEBPvp8 ');
  const row=snapshot();row.case.Fotos[0].sha256=createHash('sha256').update(webp).digest('hex');
  await assert.rejects(renderOfficialEventDocument(row,storage(webp),{render:fakeRender}),
    /OFFICIAL_PDF_IMAGE_FORMAT_UNSUPPORTED/);
});
test('opening calculation must come from frozen event data',async()=>{
  const row=snapshot();delete row.opening_estimated_points;
  await assert.rejects(renderOfficialEventDocument(row,storage(),{render:fakeRender}),
    /OFFICIAL_PDF_OPENING_POINTS_NOT_FROZEN/);
});
test('source has no provider sender, direct public URL, legacy PDF or database writers',()=>{
  const code=fs.readFileSync(source,'utf8');
  assert.doesNotMatch(code,/sendViaResend|MailApp|gmail\.com|parking_notification_dispatch/);
  assert.doesNotMatch(code,/storage\.from\('parking-private-reports'\)\.upload/);
  assert.match(code,/globalThis/);
  assert.match(code,/assertOfficialEventDocumentSnapshot/);
});
