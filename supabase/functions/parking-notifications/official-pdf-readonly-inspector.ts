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
  binary_comparison:'MATCH'|'NOT_BYTE_IDENTICAL_INCONCLUSIVE'|'NOT_PERFORMED';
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
  try{
    // Same renderer and SHA-verified photograph reader as DOC-01 production,
    // but no upload, no update and no ability to release an email.
    const expected=await renderer(snapshot,client);
    return result(bytesEqual(canonicalBytes,expected)
      ?'CANONICAL_BYTES_MATCH':'BINARY_DIFFERENCE_REQUIRES_DOCUMENT_REVIEW',{
        ...base,rendered_bytes:expected.length,
        binary_comparison:bytesEqual(canonicalBytes,expected)
          ?'MATCH':'NOT_BYTE_IDENTICAL_INCONCLUSIVE'
      });
  }catch(error){
    const stable=String(error).match(/OFFICIAL_(?:PDF|EVENT)_[A-Z_]+/)?.[0]
      ||'RENDER_OR_EVIDENCE_CHECK_FAILED';
    return result(stable,base);
  }
}
