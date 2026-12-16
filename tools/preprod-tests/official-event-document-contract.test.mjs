import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const file=new URL('../../supabase/functions/parking-notifications/official-event-document-contract.ts',import.meta.url);
const bundle=buildSync({entryPoints:[file.pathname],bundle:true,format:'esm',platform:'neutral',
 target:'es2022',write:false}).outputFiles[0].text;
const {assertOfficialEventDocumentSnapshot:validate}=await import(
  'data:text/javascript;base64,'+Buffer.from(bundle).toString('base64')
);
const c='11111111-1111-4111-8111-111111111111';
const id='22222222-2222-4222-8222-222222222222';
const created='2026-12-09T10:00:00.000Z';
const sha='a'.repeat(64);
const photo={path:c+'/incidents/'+id+'/evidence/example.jpg',sha256:sha};
function opening(){
  return {
    schema:'parking-official-document-v1',community_id:c,entity_id:id,
    event_type:'incident.created',event_at:created,housing_label:'Bloque 1, 2 A',
    case:{ID_Incidencia:id,Estado:'Abierta',FechaHora:created,MatriculaObservada:'0000ABC',
      Tipo:'QR no presentado',Descripcion:'Prueba sin datos reales',Bloque:'1',Planta:'2',
      Apartamento:'A',Fotos:[photo],Seguimientos:[]}
  };
}
test('complete immutable opening passes; no network or data access',()=>{
  const snap=opening();assert.equal(validate(snap),snap);
});
test('existing short grouped SQL snapshot is rejected instead of producing reduced PDF',()=>{
  const x={id:id,community_id:c,entity_id:id,event_type:'incident.created',event_at:created,
    event_snapshot:{observed_plate:'0000ABC',description:'Prueba'}};
  assert.throws(()=>validate(x),/OFFICIAL_EVENT_SNAPSHOT_INCOMPLETE/);
});
test('missing evidence manifest or dwelling provenance never silently accepted',()=>{
  const noFotos=opening();delete noFotos.case.Fotos;
  assert.throws(()=>validate(noFotos),/initial evidence/);
  const noBlock=opening();delete noBlock.case.Bloque;
  assert.throws(()=>validate(noBlock),/historical housing component/);
});
test('opening cannot include future followups or closure data',()=>{
  const x=opening();x.case.Seguimientos.push({ID_Seguimiento:'f1',FechaHora:created,
    Observacion:'later',NumeroIntento:1,Fotos:[]});
  assert.throws(()=>validate(x),/opening contains later/);
  const y=opening();y.case.FechaCierre=created;
  assert.throws(()=>validate(y),/opening contains later/);
});
test('closure requires frozen resolution and rejects future chronology',()=>{
  const x=opening();x.event_type='incident.closed';x.event_at='2026-12-09T11:00:00.000Z';
  x.case.Estado='Cerrada';x.case.FechaCierre=x.event_at;x.case.AccionCierre='Aviso';
  x.case.ComentarioCierre='Cerrado';assert.equal(validate(x),x);
  x.case.FechaCierre='2026-12-09T12:00:00.000Z';
  assert.throws(()=>validate(x),/closure after event/);
});
test('no signed URLs, cross-community evidence or traversal in private manifest',()=>{
  for(const path of ['https://example.test/x',c+'/../private.jpg',
     '33333333-3333-4333-8333-333333333333/image.jpg',c+'/x.jpg?token=abc']){
    const x=opening();x.case.Fotos=[{path,sha256:sha}];
    assert.throws(()=>validate(x),/initial evidence manifest/);
  }
});
test('contract is not wired to dispatch or provider and makes no service writes',()=>{
  const worker=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url),'utf8');
  assert.doesNotMatch(worker,/official-event-document-contract/);
  const source=fs.readFileSync(file,'utf8');
  assert.doesNotMatch(source,/service\.from|storage\.from|sendViaResend|fetch\(/);
});
