// DOC-01 / 1713MST: fail-closed read-only evidence from actual Supabase tables,
// private original PDF and frozen photo blobs. INJECTED client, NO credentials,
// NO endpoint, NO write methods, NO installation and NO automatic execution.
// The ROOT inspection must come from the already deployed read-only inspector.
import {INCIDENT_ID,DISPATCH_ID} from './1713mst-repair-decision.mjs';
const BUCKET='parking-private-reports',IMAGE_BUCKET='parking-private';
const SHA=/^[a-f0-9]{64}$/, UUID=/^[a-f0-9-]{36}$/i;
const stop=(reason)=>{throw new Error('DOC01_PREFLIGHT_'+reason);};
const sameTime=(a,b)=>a&&b&&Number.isFinite(Date.parse(a))&&
 Number.isFinite(Date.parse(b))&&Date.parse(a)===Date.parse(b);
const hex=async(bytes)=>{
 const data=new Uint8Array(bytes);
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data.buffer));
 return [...hash].map(n=>n.toString(16).padStart(2,'0')).join('');
};
async function download(store,path,{allowMissing=false}={}){
 const result=await store.download(path);
 if(result?.error){
  const status=Number(result.error.status??result.error.statusCode??0);
  const message=String(result.error.message||'');
  if(allowMissing&&(status===404||/^(?:not found|object not found)$/i.test(message)))
   return null;
  stop('STORAGE_READ_FAILED');
 }
 if(!result?.data?.arrayBuffer)stop('STORAGE_MISSING_OR_INVALID');
 return new Uint8Array(await result.data.arrayBuffer());
}
async function one(query,label){
 const r=await query.maybeSingle();
 if(r.error||!r.data)stop('QUERY_'+label);
 return r.data;
}
function refs(snapshot,community){
 const c=snapshot?.case;
 if(!c||!Array.isArray(c.Fotos)||!Array.isArray(c.Seguimientos))
  stop('SNAPSHOT_PHOTO_MANIFEST_INVALID');
 const result=[...c.Fotos];
 for(const followup of c.Seguimientos){
  if(!Array.isArray(followup?.Fotos))stop('FOLLOWUP_MANIFEST_INVALID');
  result.push(...followup.Fotos);
 }
 if(result.length===0||result.length>300)stop('PHOTO_MANIFEST_COUNT_INVALID');
 for(const r of result){
  if(typeof r?.path!=='string'||!r.path.startsWith(community+'/')||
     /[?#\\]/.test(r.path)||r.path.includes('..')||
     typeof r.sha256!=='string'||!SHA.test(r.sha256.toLowerCase()))
    stop('PHOTO_MANIFEST_PATH_OR_HASH_INVALID');
 }
 return result;
}
/**
 * inspectorReadOnly() MUST be the authenticated ROOT inspector's result from
 * inspect-doc01-1713mst-readonly. It MUST NOT be a caller-made boolean object.
 * The preflight independently verifies the same canonical bytes/photo hashes.
 * No writable gateway is returned by this function.
 */
export async function inspect1713MstRepairEvidenceReadOnly({
 service,expectedCanonicalSha256,inspectorReadOnly
}={}){
 if(!service?.from||!service?.rpc||!service?.storage?.from||
    typeof inspectorReadOnly!=='function')stop('SOURCE_OR_INSPECTOR_MISSING');
 if(typeof expectedCanonicalSha256!=='string'||!SHA.test(expectedCanonicalSha256))
   stop('EXPECTED_SHA_INVALID');
 const i=await one(service.from('incidents')
  .select('id,community_id,state,closed_at,merged_into_incident_id')
  .eq('id',INCIDENT_ID),'INCIDENT');
 if(i.id!==INCIDENT_ID||!UUID.test(i.community_id||''))stop('INCIDENT_IDENTITY');
 const d=await one(service.from('parking_notification_dispatch')
  .select('id,community_id,entity_id,event_type,event_at,event_snapshot,attachment_path,state,release_state,origin')
  .eq('id',DISPATCH_ID),'DISPATCH');
 const snapshot=d.event_snapshot?.official_document;
 const valid=i.state==='Cerrada'&&i.closed_at!=null&&
  i.merged_into_incident_id==null&&d.id===DISPATCH_ID&&
  d.entity_id===INCIDENT_ID&&d.community_id===i.community_id&&
  d.event_type==='incident.closed'&&d.state==='sent'&&
  d.release_state==='approved'&&d.origin==='live'&&
  d.attachment_path===null&&
  sameTime(d.event_at,i.closed_at)&&
  snapshot?.schema==='parking-official-document-v1'&&
  snapshot.community_id===i.community_id&&snapshot.entity_id===INCIDENT_ID&&
  snapshot.event_type==='incident.closed'&&
  sameTime(snapshot.event_at,d.event_at)&&
  sameTime(snapshot.case?.FechaCierre,d.event_at)&&
  snapshot.case?.Estado==='Cerrada';
 if(!valid)stop('CLOSURE_OR_SNAPSHOT_BOUNDARY');
 const dispatches=await service.from('parking_notification_dispatch')
  .select('id').eq('community_id',i.community_id)
  .eq('entity_id',INCIDENT_ID).eq('event_type','incident.closed')
  .eq('origin','live').eq('event_at',d.event_at);
 if(dispatches.error||!Array.isArray(dispatches.data)||
    dispatches.data.length!==1||dispatches.data[0]?.id!==DISPATCH_ID)
   stop('DUPLICATE_OR_UNKNOWN_EVENT');
 // Reuse the existing service_role-only public RPC. Never expose the private
 // PostgreSQL schema via PostgREST for a single documentary repair.
 const history=await service.rpc('parking_f11_4_has_archived_closure',{
  target_incident:INCIDENT_ID
 });
 if(history.error||history.data!==false)
   stop('HISTORICAL_CLOSE_PRESENT_OR_UNKNOWN');
 const base=i.community_id+'/incidents/'+INCIDENT_ID+'/';
 const storage=service.storage.from(BUCKET);
 const canonical=await download(storage,base+'informe-oficial.pdf');
 if(canonical.length!==533548||
   new TextDecoder().decode(canonical.subarray(0,5))!=='%PDF-'||
   !new TextDecoder().decode(canonical.subarray(-4096)).includes('%%EOF'))
   stop('CANONICAL_BYTES_INVALID');
 if(await hex(canonical)!==expectedCanonicalSha256)stop('CANONICAL_SHA_MISMATCH');
 const event=await download(storage,base+'closing-'+DISPATCH_ID+'.pdf',{allowMissing:true});
 if(event!==null)stop('EVENT_ALREADY_EXISTS');
 const photos=refs(snapshot,i.community_id);
 const photoStorage=service.storage.from(IMAGE_BUCKET);
 for(const photo of photos){
  const bytes=await download(photoStorage,photo.path);
  if(bytes.length<4||bytes.length>10*1024*1024)stop('PHOTO_SIZE_INVALID');
  const png=bytes.length>8&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71;
  const jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  if(!png&&!jpeg)stop('PHOTO_FORMAT_INVALID');
  if(await hex(bytes)!==photo.sha256.toLowerCase())stop('PHOTO_SHA_MISMATCH');
 }
 const inspected=await inspectorReadOnly();
 if(inspected?.incident_id!==INCIDENT_ID||inspected?.dispatch_id!==DISPATCH_ID||
    inspected?.mode!=='READ_ONLY'||inspected?.canonical_sha256!==expectedCanonicalSha256||
    inspected?.canonical_bytes!==533548||inspected?.canonical_exists!==true||
    inspected?.event_exists!==false||
    inspected?.snapshot_boundary_valid!==true||
    inspected?.evidence_sha256_verified!==true||
    inspected?.evidence_reference_count!==photos.length||
    !['MATCH','METADATA_ONLY_MATCH'].includes(inspected?.binary_comparison))
   stop('ROOT_INSPECTOR_NOT_CORROBORATED');
 return Object.freeze({
  incidentId:INCIDENT_ID,dispatchId:DISPATCH_ID,communityId:i.community_id,
  incidentState:i.state,dispatchState:d.state,releaseState:d.release_state,
  origin:d.origin,eventAt:d.event_at,
  sameIncidentAndCommunity:true,eventMatchesCurrentClosure:true,
  sealedSnapshotMatches:true,frozenPhotoHashesVerified:true,
  canonicalPdfSignatureValid:true,matchingCurrentClosureDispatches:1,
  archivedF114RecordCount:0,canonicalExists:true,canonicalBytes:canonical.length,
  eventExists:false,attachmentPath:null,binaryComparison:inspected.binary_comparison,
  matchingPhotoEvidence:true,
  // This is a read-only evidence object; never contains a credential or PDF.
  preflightCode:'SOURCE_VERIFIED_READ_ONLY'
 });
}
