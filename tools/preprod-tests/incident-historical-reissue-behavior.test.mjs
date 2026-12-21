import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
const file=new URL('../../supabase/functions/parking-notifications/historical-pdf-reissue.ts',import.meta.url);
const bundle=await build({entryPoints:[file.pathname],bundle:true,format:'esm',
  platform:'neutral',write:false,target:'es2022'});
const {inspectHistoricalPdfReissue,saveHistoricalPdfReissue,historicalPath,
  inspectHistoricalPdfCorrection,saveHistoricalPdfCorrection,historicalCorrectionPath}=
  await import('data:text/javascript;base64,'+
    Buffer.from(bundle.outputFiles[0].text).toString('base64'));

const community='11111111-1111-4111-8111-111111111111';
const id='22222222-2222-4222-8222-222222222222';
const actor='33333333-3333-4333-8333-333333333333';
const photo=community+'/pending/evidence1.jpg';
const cutover='2026-12-16T21:27:09.044Z';
const makePdf=(tag='')=>Buffer.from('%PDF-1.4\n'+tag+'e'.repeat(160)+'\n%%EOF\n').toString('base64');
function fixture(){
  const incident={
    id,community_id:community,created_at:'2026-12-02T10:36:43.000Z',
    occurred_at:'2026-12-02T10:36:43.000Z',closed_at:'2026-12-16T19:19:28.000Z',
    merged_into_incident_id:null,state:'Cerrada',description:'Original',
    photo_url:'storage:'+photo
  };
  const event={id:'44444444-4444-4444-8444-444444444444',
    event_at:incident.closed_at,event_snapshot:{close_action:'Sin actuación'},
    attachment_path:null,entity_id:id,community_id:community,
    origin:'live',event_type:'incident.closed'};
  const evidence={id:'55555555-5555-4555-8555-555555555555',
    incident_id:id,followup_id:null,community_id:community,
    object_path:photo,bucket_id:'parking-private',sha256:'a'.repeat(64),
    created_at:incident.created_at};
  let saved=null,corrected=null,writes=0,correctionWrites=0,dispatchChanges=0;
  const objects={
    'parking-private':new Set([photo]),
    'parking-private-reports':new Set()
  };
  function records(table){
    if(table==='incidents')return [incident];
    if(table==='parking_notification_dispatch')return [event];
    if(table==='parking_historical_pdf_issuances')return saved?[saved]:[];
    if(table==='parking_historical_pdf_corrections')return corrected?[corrected]:[];
    if(table==='incident_followups')return [];
    if(table==='file_objects')return [evidence];
    throw new Error('Unexpected table '+table);
  }
  const service={
    rpc:async name=>{
      assert.equal(name,'parking_historical_pdf_cutover');
      return {data:cutover,error:null};
    },
    from:table=>{
      const filters=[];
      let insertion=null;
      const rows=()=>insertion?[insertion]:records(table).filter(row=>
        filters.every(([key,value])=>row[key]===value));
      const q={
        select(){return this;},
        eq(key,value){filters.push([key,value]);return this;},
        in(key,values){filters.push([key,values]);return this;},
        order(){return this;},
        single:async()=>{
          const item=rows()[0]||null;
          return {data:item,error:item?null:{message:'not found'}};
        },
        maybeSingle:async()=>({data:rows()[0]||null,error:null}),
        insert(data){
          if(table==='parking_historical_pdf_issuances'){
            writes++;
            saved={...data,document_kind:'HISTORICAL_REISSUE',
              issued_at:'2026-12-21T11:00:00.000Z'};
            insertion=saved;
          }else if(table==='parking_historical_pdf_corrections'){
            correctionWrites++;
            corrected={...data,document_kind:'HISTORICAL_REISSUE_CORRECTED_V2',
              issued_at:'2026-12-21T13:00:00.000Z'};
            insertion=corrected;
          }else{
            throw new Error('Unexpected insertion '+table);
          }
          return this;
        },
        then(done){done({data:rows(),error:null});}
      };
      return q;
    },
    storage:{
      from(bucket){
        assert.ok(objects[bucket]);
        return {
          list:async(folder,{search})=>{
            const names=[...objects[bucket]]
              .filter(path=>path.startsWith(folder+'/')&&
                path.slice(folder.length+1)===search)
              .map(path=>({name:path.slice(folder.length+1)}));
            return {data:names,error:null};
          },
          upload:async(path,bytes,options)=>{
            assert.equal(bucket,'parking-private-reports');
            assert.equal(options.upsert,false);
            if(objects[bucket].has(path))return {error:{message:'exists'}};
            objects[bucket].add(path);
            return {error:null};
          }
        };
      }
    }
  };
  return {service,incident,event,evidence,objects,
    get:()=>({writes,correctionWrites,dispatchChanges,saved,corrected})};
}

test('fingerprint persists original dates and creates one distinct historical file',async()=>{
  const f=fixture();
  const p=await inspectHistoricalPdfReissue(f.service,id);
  assert.equal(p.eligible,true);
  assert.equal(p.evidence_count,1);
  assert.match(p.source_sha256,/^[a-f0-9]{64}$/);
  const a=await saveHistoricalPdfReissue(f.service,{
    incidentId:id,actorId:actor,sourceHash:p.source_sha256,
    pdfBase64:makePdf(),confirmation:'EMITIR HISTORICO'
  });
  assert.equal(a.document_kind,'HISTORICAL_REISSUE');
  assert.equal(a.pdf_sha256,createHash('sha256').update(Buffer.from(makePdf(),'base64')).digest('hex'),
    'the SHA-256 must describe the exact issued PDF bytes');
  assert.equal(f.get().writes,1);
  assert.equal(f.get().saved.original_closed_at,f.incident.closed_at);
  assert.equal(f.get().dispatchChanges,0);
  assert.ok(f.objects['parking-private-reports'].has(historicalPath(community,id)));
  assert.equal(f.objects['parking-private-reports'].has(
    community+'/incidents/'+id+'/informe-oficial.pdf'),false);
  await assert.rejects(inspectHistoricalPdfReissue(f.service,id),/ALREADY_ISSUED/);
});

test('rejects source changes, missing evidence and fabricated seal',async()=>{
  const a=fixture();
  const p=await inspectHistoricalPdfReissue(a.service,id);
  a.incident.description='Changed after preview';
  await assert.rejects(saveHistoricalPdfReissue(a.service,{
    incidentId:id,actorId:actor,sourceHash:p.source_sha256,
    pdfBase64:makePdf(),confirmation:'EMITIR HISTORICO'
  }),/SOURCE_CHANGED/);
  assert.equal(a.get().writes,0);
  const b=fixture();
  b.objects['parking-private'].clear();
  await assert.rejects(inspectHistoricalPdfReissue(b.service,id),/EVIDENCE_UNAVAILABLE/);
  const c=fixture();
  c.event.event_snapshot.official_document={schema:'parking-official-document-v1'};
  await assert.rejects(inspectHistoricalPdfReissue(c.service,id),/SEALED_CASE/);
});
test('refuses pre-cutover mismatch or no explicit review',async()=>{
  const a=fixture();
  // Opened before the cutoff, but closed afterwards: NOT historical.
  a.incident.closed_at='2026-12-18T12:00:00Z';
  a.event.event_at=a.incident.closed_at;
  await assert.rejects(inspectHistoricalPdfReissue(a.service,id),/NOT_PRE_CUTOVER/);
  // Even when created before cutoff, a missing closure timestamp blocks it.
  const noClose=fixture();
  noClose.incident.closed_at=null;
  await assert.rejects(inspectHistoricalPdfReissue(noClose.service,id),/NOT_PRE_CUTOVER/);
  const b=fixture();
  const p=await inspectHistoricalPdfReissue(b.service,id);
  await assert.rejects(saveHistoricalPdfReissue(b.service,{
    incidentId:id,actorId:actor,sourceHash:p.source_sha256,
    pdfBase64:makePdf(),confirmation:''
  }),/CONFIRMATION_REQUIRED/);
  assert.equal(b.get().writes,0);
});


async function issuedFixture(){
  const f=fixture();
  const p=await inspectHistoricalPdfReissue(f.service,id);
  await saveHistoricalPdfReissue(f.service,{
    incidentId:id,actorId:actor,sourceHash:p.source_sha256,
    pdfBase64:makePdf(),confirmation:'EMITIR HISTORICO'
  });
  return f;
}
test('V2 rectifies presentation without deleting immutable V1',async()=>{
  const f=await issuedFixture();
  const original=f.get().saved;
  const inspection=await inspectHistoricalPdfCorrection(f.service,id);
  assert.equal(inspection.eligible,true);
  assert.equal(inspection.source_sha256,original.source_sha256);
  assert.equal(inspection.original_pdf_sha256,original.pdf_sha256);
  const a=await saveHistoricalPdfCorrection(f.service,{
    incidentId:id,actorId:actor,sourceHash:inspection.source_sha256,
    originalPdfHash:inspection.original_pdf_sha256,
    pdfBase64:makePdf('V2'),confirmation:'RECTIFICAR INFORME HISTORICO V2'
  });
  assert.equal(a.document_kind,'HISTORICAL_REISSUE_CORRECTED_V2');
  assert.notEqual(a.pdf_sha256,original.pdf_sha256);
  assert.equal(a.original_pdf_sha256,original.pdf_sha256);
  assert.equal(f.get().writes,1);
  assert.equal(f.get().correctionWrites,1);
  assert.equal(f.get().dispatchChanges,0);
  assert.deepEqual(f.get().saved,original,'original record not mutated');
  assert.ok(f.objects['parking-private-reports'].has(historicalPath(community,id)));
  assert.ok(f.objects['parking-private-reports'].has(historicalCorrectionPath(community,id)));
  await assert.rejects(inspectHistoricalPdfCorrection(f.service,id),/ALREADY_ISSUED/);
});
test('V2 refuses stale evidence, identical PDF, missing original and no confirmation',async()=>{
  const a=await issuedFixture();
  const p=await inspectHistoricalPdfCorrection(a.service,id);
  a.incident.description='Updated since first emission';
  await assert.rejects(inspectHistoricalPdfCorrection(a.service,id),/SOURCE_DRIFT/);
  const b=await issuedFixture();
  const q=await inspectHistoricalPdfCorrection(b.service,id);
  await assert.rejects(saveHistoricalPdfCorrection(b.service,{
    incidentId:id,actorId:actor,sourceHash:q.source_sha256,
    originalPdfHash:q.original_pdf_sha256,pdfBase64:makePdf(),
    confirmation:'RECTIFICAR INFORME HISTORICO V2'
  }),/NOT_DIFFERENT/);
  assert.equal(b.get().correctionWrites,0);
  const c=await issuedFixture();
  c.objects['parking-private-reports'].delete(historicalPath(community,id));
  await assert.rejects(inspectHistoricalPdfCorrection(c.service,id),/ORIGINAL_MISSING/);
  const d=await issuedFixture();
  const x=await inspectHistoricalPdfCorrection(d.service,id);
  await assert.rejects(saveHistoricalPdfCorrection(d.service,{
    incidentId:id,actorId:actor,sourceHash:x.source_sha256,
    originalPdfHash:x.original_pdf_sha256,pdfBase64:makePdf('V2'),
    confirmation:''
  }),/CONFIRMATION_REQUIRED/);
});
