// Manual historical PDF reissue. This is NOT a frozen closing snapshot.
// Every write is gated by Edge admin auth + explicit env allowlist.
type Service=any;
type Item=Record<string,any>;
const UUID=/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i;
export const HISTORICAL_NAME='informe-historico-emision-posterior.pdf';
export const HISTORICAL_CORRECTED_NAME='informe-historico-emision-posterior-v2.pdf';
export function historicalCorrectionPath(communityId:string,incidentId:string):string{
  if(!UUID.test(communityId)||!UUID.test(incidentId))
    throw new Error('HISTORICAL_PDF_INVALID_ID');
  return communityId+'/incidents/'+incidentId+'/'+HISTORICAL_CORRECTED_NAME;
}
export function historicalPath(communityId:string,incidentId:string):string{
  if(!UUID.test(communityId)||!UUID.test(incidentId))throw new Error('HISTORICAL_PDF_INVALID_ID');
  return communityId+'/incidents/'+incidentId+'/'+HISTORICAL_NAME;
}
function required<T>(result:{data:T|null;error?:any},code:string):T{
  if(result.error||result.data==null)throw new Error(code);
  return result.data;
}
async function digest(bytes:Uint8Array):Promise<string>{
  // WebCrypto requires an ArrayBuffer-backed BufferSource. Copy the exact
  // input bytes to a fresh ArrayBuffer (never rely on ArrayBufferLike types).
  const input=new ArrayBuffer(bytes.byteLength);
  new Uint8Array(input).set(bytes);
  const hash=await crypto.subtle.digest('SHA-256',input);
  return Array.from(new Uint8Array(hash))
    .map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function present(store:any,path:string):Promise<boolean>{
  const index=path.lastIndexOf('/');
  const listing=await store.list(path.slice(0,index),{search:path.slice(index+1),limit:50});
  if(listing.error)throw new Error('HISTORICAL_PDF_STORAGE_READ_FAILED');
  return (listing.data||[]).some((entry:Item)=>entry.name===path.slice(index+1));
}
async function readSource(service:Service,id:string,allowIssued=false){
  if(!UUID.test(id))throw new Error('HISTORICAL_PDF_INVALID_ID');
  const incident=required<Item>(
    await service.from('incidents').select('*').eq('id',id).single(),
    'HISTORICAL_PDF_INCIDENT_MISSING'
  );
  if(incident.state!=='Cerrada'||incident.merged_into_incident_id)
    throw new Error('HISTORICAL_PDF_CASE_NOT_ELIGIBLE');
  const cutover=required<string>(
    await service.rpc('parking_historical_pdf_cutover'),
    'HISTORICAL_PDF_CUTOVER_UNAVAILABLE'
  );
  // Eligibility for a historical closing report depends on when the case
  // CLOSED, not when it was first registered. Cases opened before the
  // cutover but closed after it require official-sealing investigation.
  if(!incident.closed_at||
     !(Date.parse(incident.closed_at)<Date.parse(cutover)))
    throw new Error('HISTORICAL_PDF_NOT_PRE_CUTOVER');
  const event=required<Item>(
    await service.from('parking_notification_dispatch')
      .select('id,event_at,event_snapshot,attachment_path')
      .eq('community_id',incident.community_id).eq('entity_id',id)
      .eq('event_type','incident.closed').eq('origin','live').maybeSingle(),
    'HISTORICAL_PDF_CLOSING_EVENT_MISSING'
  );
  if(event.event_snapshot?.official_document)
    throw new Error('HISTORICAL_PDF_SEALED_CASE');
  if(event.event_at&&Date.parse(event.event_at)!==Date.parse(incident.closed_at))
    throw new Error('HISTORICAL_PDF_CLOSURE_MISMATCH');
  const previous=await service.from('parking_historical_pdf_issuances')
    .select('incident_id,object_path,pdf_sha256,source_sha256,issued_at').eq('incident_id',id).maybeSingle();
  if(previous.error)throw new Error('HISTORICAL_PDF_METADATA_UNAVAILABLE');
  if(previous.data&&!allowIssued)throw new Error('HISTORICAL_PDF_ALREADY_ISSUED');
  const folder=incident.community_id+'/incidents/'+id+'/';
  if(await present(service.storage.from('parking-private-reports'),folder+'informe-oficial.pdf'))
    throw new Error('HISTORICAL_PDF_ORIGINAL_EXISTS');
  // When preparing V2, the already-issued V1 file is EXPECTED, not orphaned.
  // Treat a file without immutable issuance metadata as a true orphan.
  if(!previous.data &&
     await present(service.storage.from('parking-private-reports'),historicalPath(incident.community_id,id)))
    throw new Error('HISTORICAL_PDF_ORPHAN_REVIEW_REQUIRED');

  const followups=required<Item[]>(await service.from('incident_followups').select('*')
    .eq('community_id',incident.community_id).eq('incident_id',id)
    .order('occurred_at',{ascending:true}).order('id',{ascending:true}),
    'HISTORICAL_PDF_FOLLOWUP_READ_FAILED');
  const initialFiles=required<Item[]>(await service.from('file_objects')
    .select('id,bucket_id,object_path,incident_id,followup_id,sha256,created_at')
    .eq('community_id',incident.community_id).eq('incident_id',id),
    'HISTORICAL_PDF_EVIDENCE_READ_FAILED');
  let followupFiles:Item[]=[];
  if(followups.length){
    followupFiles=required<Item[]>(await service.from('file_objects')
      .select('id,bucket_id,object_path,incident_id,followup_id,sha256,created_at')
      .eq('community_id',incident.community_id)
      .in('followup_id',followups.map((f:Item)=>f.id)),
      'HISTORICAL_PDF_EVIDENCE_READ_FAILED');
  }
  const files=[...initialFiles,...followupFiles]
    .sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  // A stale or inaccessible photograph must block issuance, never be omitted.
  for(const file of files){
    if(file.bucket_id!=='parking-private'||!file.object_path||
       !await present(service.storage.from('parking-private'),file.object_path))
      throw new Error('HISTORICAL_PDF_EVIDENCE_UNAVAILABLE');
  }
  if(!incident.photo_url||!files.some(f=>
      'storage:'+f.object_path===incident.photo_url ||
      f.object_path===incident.photo_url))
    throw new Error('HISTORICAL_PDF_INITIAL_EVIDENCE_UNVERIFIED');
  for(const followup of followups){
    if(followup.photo_url&&!files.some(f=>f.followup_id===followup.id&&
        ('storage:'+f.object_path===followup.photo_url||
         f.object_path===followup.photo_url)))
      throw new Error('HISTORICAL_PDF_FOLLOWUP_EVIDENCE_UNVERIFIED');
  }
  const sourceBytes=new TextEncoder().encode(JSON.stringify({
    incident,closingEvent:{id:event.id,event_at:event.event_at,
      event_snapshot:event.event_snapshot,attachment_path:event.attachment_path},
    followups,files
  }));
  return {
    incident,
    source_sha256:await digest(sourceBytes),
    evidence_count:files.length,
    followup_count:followups.length,
    original_closed_at:incident.closed_at,
    existing_issuance:previous.data||null
  };
}
export async function inspectHistoricalPdfReissue(service:Service,id:string){
  const found=await readSource(service,id);
  return {
    eligible:true,source_sha256:found.source_sha256,
    evidence_count:found.evidence_count,followup_count:found.followup_count,
    original_closed_at:found.original_closed_at
  };
}
export async function saveHistoricalPdfReissue(service:Service,options:{
  incidentId:string;actorId:string;sourceHash:string;pdfBase64:string;
  confirmation:string
}){
  if(options.confirmation!=='EMITIR HISTORICO'||!UUID.test(options.actorId))
    throw new Error('HISTORICAL_PDF_CONFIRMATION_REQUIRED');
  const source=await readSource(service,options.incidentId);
  if(options.sourceHash!==source.source_sha256)
    throw new Error('HISTORICAL_PDF_SOURCE_CHANGED');
  const encoded=String(options.pdfBase64||'');
  if(encoded.length<100||encoded.length>14000000||!/^[A-Za-z0-9+/=]+$/.test(encoded))
    throw new Error('HISTORICAL_PDF_ENCODING_INVALID');
  const binary=atob(encoded);
  if(binary.length>10*1024*1024||!binary.startsWith('%PDF-')||
     !binary.slice(-4096).includes('%%EOF'))
    throw new Error('HISTORICAL_PDF_CONTENT_INVALID');
  const bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
  const path=historicalPath(source.incident.community_id,options.incidentId);
  const pdfHash=await digest(bytes);
  const uploaded=await service.storage.from('parking-private-reports').upload(path,bytes,{
    upsert:false,contentType:'application/pdf'
  });
  if(uploaded.error)
    throw new Error('HISTORICAL_PDF_UPLOAD_FAILED');
  const saved=await service.from('parking_historical_pdf_issuances').insert({
    incident_id:options.incidentId,community_id:source.incident.community_id,
    object_path:path,pdf_sha256:pdfHash,source_sha256:source.source_sha256,
    issued_by:options.actorId,original_created_at:source.incident.created_at,
    original_closed_at:source.incident.closed_at,evidence_count:source.evidence_count,
    reason:'Emision historica posterior basada en evidencia disponible; no es documento sellado al cierre.'
  }).select('incident_id,issued_at,object_path').single();
  if(saved.error||!saved.data)
    throw new Error('HISTORICAL_PDF_METADATA_WRITE_FAILED_CHECK_ORPHAN');
  return {ok:true,document_kind:'HISTORICAL_REISSUE',issued_at:saved.data.issued_at,
    pdf_sha256:pdfHash};
}


// DOC-01 V2 is a presentation correction, never a backdated replacement.
// The original immutable record and PDF MUST remain available.
async function correctionSource(service:Service,id:string){
  const source=await readSource(service,id,true);
  const old=source.existing_issuance as Item|null;
  if(!old)throw new Error('HISTORICAL_PDF_CORRECTION_ORIGINAL_REQUIRED');
  const expected=historicalPath(source.incident.community_id,id);
  if(old.object_path!==expected||!/^[0-9a-f]{64}$/.test(old.pdf_sha256||''))
    throw new Error('HISTORICAL_PDF_CORRECTION_ORIGINAL_INVALID');
  if(old.source_sha256!==source.source_sha256)
    throw new Error('HISTORICAL_PDF_CORRECTION_SOURCE_DRIFT');
  if(!await present(service.storage.from('parking-private-reports'),expected))
    throw new Error('HISTORICAL_PDF_CORRECTION_ORIGINAL_MISSING');
  const existing=await service.from('parking_historical_pdf_corrections')
    .select('incident_id,object_path').eq('incident_id',id).maybeSingle();
  if(existing.error)throw new Error('HISTORICAL_PDF_CORRECTION_METADATA_UNAVAILABLE');
  if(existing.data)throw new Error('HISTORICAL_PDF_CORRECTION_ALREADY_ISSUED');
  const path=historicalCorrectionPath(source.incident.community_id,id);
  if(await present(service.storage.from('parking-private-reports'),path))
    throw new Error('HISTORICAL_PDF_CORRECTION_ORPHAN_REVIEW_REQUIRED');
  return {...source,old,correctionPath:path};
}
export async function inspectHistoricalPdfCorrection(service:Service,id:string){
  const found=await correctionSource(service,id);
  return {
    eligible:true,
    source_sha256:found.source_sha256,
    original_pdf_sha256:found.old.pdf_sha256,
    original_issued_at:found.old.issued_at,
    original_closed_at:found.original_closed_at,
    evidence_count:found.evidence_count,
    followup_count:found.followup_count,
    correction_reason:'PRESENTATION_HEADER_OVERLAP'
  };
}
export async function saveHistoricalPdfCorrection(service:Service,options:{
  incidentId:string;actorId:string;sourceHash:string;originalPdfHash:string;
  pdfBase64:string;confirmation:string
}){
  if(options.confirmation!=='RECTIFICAR INFORME HISTORICO V2'||!UUID.test(options.actorId))
    throw new Error('HISTORICAL_PDF_CORRECTION_CONFIRMATION_REQUIRED');
  const source=await correctionSource(service,options.incidentId);
  if(options.sourceHash!==source.source_sha256||
     options.originalPdfHash!==source.old.pdf_sha256)
    throw new Error('HISTORICAL_PDF_CORRECTION_SOURCE_CHANGED');
  const encoded=String(options.pdfBase64||'');
  if(encoded.length<100||encoded.length>14000000||!/^[A-Za-z0-9+/=]+$/.test(encoded))
    throw new Error('HISTORICAL_PDF_CORRECTION_ENCODING_INVALID');
  const binary=atob(encoded);
  if(binary.length>10*1024*1024||!binary.startsWith('%PDF-')||
     !binary.slice(-4096).includes('%%EOF'))
    throw new Error('HISTORICAL_PDF_CORRECTION_CONTENT_INVALID');
  const bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
  const pdfHash=await digest(bytes);
  if(pdfHash===source.old.pdf_sha256)
    throw new Error('HISTORICAL_PDF_CORRECTION_NOT_DIFFERENT');
  const upload=await service.storage.from('parking-private-reports').upload(
    source.correctionPath,bytes,{upsert:false,contentType:'application/pdf'}
  );
  if(upload.error)throw new Error('HISTORICAL_PDF_CORRECTION_UPLOAD_FAILED');
  const saved=await service.from('parking_historical_pdf_corrections').insert({
    incident_id:options.incidentId,
    community_id:source.incident.community_id,
    original_object_path:source.old.object_path,
    original_pdf_sha256:source.old.pdf_sha256,
    object_path:source.correctionPath,
    pdf_sha256:pdfHash,
    source_sha256:source.source_sha256,
    issued_by:options.actorId,
    correction_reason:'PRESENTATION_HEADER_OVERLAP'
  }).select('incident_id,issued_at,object_path').single();
  if(saved.error||!saved.data)
    throw new Error('HISTORICAL_PDF_CORRECTION_METADATA_WRITE_FAILED_CHECK_ORPHAN');
  return {
    ok:true,document_kind:'HISTORICAL_REISSUE_CORRECTED_V2',
    issued_at:saved.data.issued_at,pdf_sha256:pdfHash,
    original_pdf_sha256:source.old.pdf_sha256
  };
}
