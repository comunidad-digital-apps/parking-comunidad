// DOC-01B: targeted, read-only integrity preflight for the existing 1713MST PDF.
// Never update a dispatch, upload to Storage, send an email or generate a
// new persisted report. An unequal re-render is INCONCLUSIVE, not proof that
// the stored original is invalid (jsPDF may vary binary metadata).
import {renderOfficialEventDocument} from './official-event-pdf-server.ts';

type BlobValue={arrayBuffer:()=>Promise<ArrayBuffer>};
type Client={
  from:(name:string)=>any;
  storage:{from:(bucket:string)=>{download:(path:string)=>Promise<{
    data:BlobValue|null;error?:{message?:string}|null}>}};
};
export const DOC01_REVIEW_INCIDENT='bfbabee0-8795-410b-b934-af9264896cf3';
export const DOC01_REVIEW_DISPATCH='b55f9540-50a6-4278-89b1-ce69739b6164';
type InspectorResult={
  incident_id:string;dispatch_id:string;
  mode:'READ_ONLY';canonical_exists:boolean;event_exists:boolean;
  snapshot_boundary_valid:boolean;
  canonical_bytes?:number;rendered_bytes?:number;
  // SHA-256 is computed from the exact PDF bytes downloaded directly from private Storage.
  canonical_sha256?:string;
  // Counts snapshot references; hashes are verified by the production renderer.
  evidence_reference_count?:number;
  evidence_sha256_verified?:boolean;
  binary_comparison:'MATCH'|'METADATA_ONLY_MATCH'|'NOT_BYTE_IDENTICAL_INCONCLUSIVE'|'NOT_PERFORMED';
  code:string;
};
function result(code:string,overrides:Partial<InspectorResult>={}):InspectorResult{
  return {incident_id:DOC01_REVIEW_INCIDENT,dispatch_id:DOC01_REVIEW_DISPATCH,
    mode:'READ_ONLY',canonical_exists:false,event_exists:false,
    snapshot_boundary_valid:false,binary_comparison:'NOT_PERFORMED',code,...overrides};
}
function bytesEqual(a:Uint8Array,b:Uint8Array):boolean{
  return a.length===b.length&&a.every((byte,i)=>byte===b[i]);
}
// Conservative jsPDF metadata probe: never discard streams or rewrite PDFs.
// Mask only recognized CreationDate and trailer ID spans of IDENTICAL length
// at IDENTICAL byte offsets. Any other difference remains INCONCLUSIVE.
// Deliberately refuse metadata-only classification if no matching spans exist.
export function comparePdfMetadataOnly(original:Uint8Array,rendered:Uint8Array):
  'EXACT'|'ONLY_CREATION_DATE_OR_TRAILER_ID'|'INCONCLUSIVE'{
  if(bytesEqual(original,rendered))return 'EXACT';
  if(original.length!==rendered.length)return 'INCONCLUSIVE';
  // A binary string retains every original byte, including images and streams.
  const binary=(bytes:Uint8Array)=>{
    const parts:string[]=[];
    for(let i=0;i<bytes.length;i+=8192)
      parts.push(String.fromCharCode(...bytes.subarray(i,i+8192)));
    return parts.join('');
  };
  const old=binary(original),now=binary(rendered);
  // jsPDF creation date is stored as D:YYYYMMDDHHmmSS+HH'mm' (or Z).
  // Trailer File ID is a pair of angle-bracketed hexadecimal identifiers.
  const allowed=[
    /\/CreationDate\s*\(D:\d{14}(?:Z|[+-]\d{2}'\d{2}')?\)/g,
    /\/ID\s*\[\s*<[0-9a-fA-F]{32}>\s*<[0-9a-fA-F]{32}>\s*\]/g
  ];
  const spans:{start:number;end:number}[]=[];
  for(const pattern of allowed){
    const from=[...old.matchAll(pattern)],to=[...now.matchAll(pattern)];
    if(from.length!==to.length||from.length>1)return 'INCONCLUSIVE';
    for(let i=0;i<from.length;i++){
      const left=from[i],right=to[i];
      if(left.index!==right.index||left[0].length!==right[0].length)
        return 'INCONCLUSIVE';
      spans.push({start:left.index,end:left.index+left[0].length});
    }
  }
  if(!spans.length)return 'INCONCLUSIVE';
  // Check byte differences directly, so no change outside the exact recognized
  // metadata spans can ever be classified as metadata-only.
  let sawDifference=false;
  for(let i=0;i<original.length;i++){
    if(original[i]===rendered[i])continue;
    sawDifference=true;
    if(!spans.some(span=>i>=span.start&&i<span.end))
      return 'INCONCLUSIVE';
  }
  return sawDifference?'ONLY_CREATION_DATE_OR_TRAILER_ID':'EXACT';
}

export async function inspect1713MstOfficialPdf(
  client:Client,
  renderer:typeof renderOfficialEventDocument=renderOfficialEventDocument
):Promise<InspectorResult>{
  const incident=await client.from('incidents')
    .select('id,community_id,state,closed_at')
    .eq('id',DOC01_REVIEW_INCIDENT).maybeSingle();
  if(incident.error||!incident.data||incident.data.state!=='Cerrada'
     ||!incident.data.closed_at)return result('INCIDENT_CLOSURE_NOT_VERIFIED');
  const i=incident.data;
  const dispatch=await client.from('parking_notification_dispatch')
    .select('id,community_id,entity_id,event_type,event_at,event_snapshot,attachment_path,state,release_state,origin')
    .eq('id',DOC01_REVIEW_DISPATCH).maybeSingle();
  if(dispatch.error||!dispatch.data)return result('DISPATCH_NOT_FOUND');
  const d=dispatch.data;
  const snapshot=d.event_snapshot?.official_document;
  const boundary= d.community_id===i.community_id&&d.entity_id===i.id&&
    d.event_type==='incident.closed'&&d.origin==='live'&&
    d.release_state==='approved'&&d.state==='sent'&&
    d.attachment_path===null&&
    snapshot?.schema==='parking-official-document-v1'&&
    snapshot.community_id===i.community_id&&snapshot.entity_id===i.id&&
    snapshot.event_type==='incident.closed'&&
    Number.isFinite(Date.parse(d.event_at))&&Number.isFinite(Date.parse(snapshot.event_at))&&
    Date.parse(d.event_at)===Date.parse(i.closed_at)&&
    Date.parse(snapshot.event_at)===Date.parse(d.event_at);
  if(!boundary)return result('SNAPSHOT_OR_DISPATCH_BOUNDARY_MISMATCH');
  const canonical=i.community_id+'/incidents/'+i.id+'/informe-oficial.pdf';
  const event=i.community_id+'/incidents/'+i.id+'/closing-'+d.id+'.pdf';
  const storage=client.storage.from('parking-private-reports');
  const [stored,eventResult]=await Promise.all([storage.download(canonical),storage.download(event)]);
  if(stored.error||!stored.data)
    return result('CANONICAL_MISSING_OR_UNREADABLE',{snapshot_boundary_valid:true,
      event_exists:!!eventResult.data&&!eventResult.error});
  const canonicalBytes=new Uint8Array(await stored.data.arrayBuffer());
  const eventExists=!!eventResult.data&&!eventResult.error;
  const base={snapshot_boundary_valid:true,canonical_exists:true,event_exists:eventExists,
    canonical_bytes:canonicalBytes.length};
  // Do not trust metadata alone; ensure the downloaded object has PDF boundaries.
  const prefix=new TextDecoder().decode(canonicalBytes.slice(0,5));
  const tail=new TextDecoder().decode(canonicalBytes.slice(-4096));
  if(canonicalBytes.length<100||prefix!=='%PDF-'||!tail.includes('%%EOF'))
    return result('CANONICAL_INVALID_PDF_SIGNATURE',base);
  // Calculate over the original Storage download, never the transient jsPDF render.
  // Copy to a dedicated ArrayBuffer for consistent WebCrypto typing in Deno.
  const hashBuffer=new Uint8Array(canonicalBytes.length);
  hashBuffer.set(canonicalBytes);
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',hashBuffer.buffer as ArrayBuffer));
  const canonicalSha256=[...digest].map(n=>n.toString(16).padStart(2,'0')).join('');
  const provenance={...base,canonical_sha256:canonicalSha256};
  try{
    // Same renderer and SHA-verified photograph reader as DOC-01 production,
    // but no upload, no update and no ability to release an email.
    const expected=await renderer(snapshot,client);
    // Only inspect photo manifest after the renderer validated the snapshot.
    const evidenceReferenceCount=snapshot.case.Fotos.length+
      snapshot.case.Seguimientos.reduce((sum:number,f:{Fotos:unknown[]})=>sum+f.Fotos.length,0);
    const comparison=comparePdfMetadataOnly(canonicalBytes,expected);
    const code=comparison==='EXACT'?'CANONICAL_BYTES_MATCH':
      comparison==='ONLY_CREATION_DATE_OR_TRAILER_ID'
        ?'ONLY_VOLATILE_PDF_METADATA_DIFFERS'
        :'BINARY_DIFFERENCE_REQUIRES_DOCUMENT_REVIEW';
    return result(code,{
      ...provenance,rendered_bytes:expected.length,
      evidence_reference_count:evidenceReferenceCount,
      // Dependency-injected test renderers do not prove private photo integrity.
      evidence_sha256_verified:renderer===renderOfficialEventDocument,
      binary_comparison:comparison==='EXACT'?'MATCH':
        comparison==='ONLY_CREATION_DATE_OR_TRAILER_ID'
          ?'METADATA_ONLY_MATCH':'NOT_BYTE_IDENTICAL_INCONCLUSIVE'
    });
  }catch(error){
    const stable=String(error).match(/OFFICIAL_(?:PDF|EVENT)_[A-Z_]+/)?.[0]
      ||'RENDER_OR_EVIDENCE_CHECK_FAILED';
    return result(stable,{...provenance,evidence_sha256_verified:false});
  }
}
