// DOC-01 / 1713MST: Supabase SDK adapter contract, for isolated tests only.
// NOT an application entrypoint. No secrets, network setup, or CLI execution.
// The caller must supply a preflight that independently proves current business
// state and a deliberately injected service client. Never use directly in PROD.
import {BUCKET} from './1713mst-exact-copy-staged.mjs';
import {INCIDENT_ID,DISPATCH_ID} from './1713mst-repair-decision.mjs';

export const RPC_NAME='parking_doc01_bind_1713mst_event';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const REVIEW=/^[a-zA-Z0-9_][a-zA-Z0-9._:/-]{11,119}$/;
function failure(code){throw new Error('DOC01_ADAPTER_'+code);}
function assertOneTarget(input) {
 if(input.incidentId!==INCIDENT_ID||input.dispatchId!==DISPATCH_ID||
    !UUID.test(input.communityId||''))failure('IDENTITY_MISMATCH');
 if(input.expectedState!=='sent'||input.expectedReleaseState!=='approved'||
    input.expectedOrigin!=='live'||input.expectedAttachmentPath!==null)
    failure('DISPATCH_BOUNDARY_MISMATCH');
 const base=input.communityId+'/incidents/'+INCIDENT_ID+'/';
 if(input.canonicalPath!==base+'informe-oficial.pdf'||
    input.eventPath!==base+'closing-'+DISPATCH_ID+'.pdf')
    failure('STORAGE_PATH_MISMATCH');
 if(!/^[a-f0-9]{64}$/.test(input.expectedCanonicalSha256||''))
    failure('SHA256_MISSING');
 if(typeof input.expectedEventAt!=='string'||
    !Number.isFinite(Date.parse(input.expectedEventAt)))failure('EVENT_TIMESTAMP_MISSING');
}
function bytesFrom(result){
 if(result?.error){
  // Supabase Storage reports a missing object as 404. Any other failure
  // (including policy denials) must not be interpreted as a missing PDF.
  const status=Number(result.error.status??result.error.statusCode??0);
  const message=String(result.error.message||'');
  if(status!==404&&!/^object not found$/i.test(message)&&!/^not found$/i.test(message))
    failure('PRIVATE_STORAGE_READ_ERROR');
  if(result.data)failure('CONFLICTING_STORAGE_RESPONSE');
  return null;
 }
 if(!result?.data)failure('EMPTY_STORAGE_RESPONSE');
 if(typeof result.data.arrayBuffer!=='function')failure('INVALID_STORAGE_BLOB');
 return result.data.arrayBuffer().then(buffer=>new Uint8Array(buffer));
}
/**
 * Creates only an injectable gateway: no operation occurs until the staged
 * orchestrator calls one of its methods. The evidence preflight must be a
 * separate, independently reviewed read-only implementation; this adapter
 * cannot claim those booleans based on metadata or a browser session.
 *
 * The private RPC must be separately installed and reviewed. Do not expose
 * the service client to browsers, owners, CONTROL or ADMIN.
 * Do NOT expose private through PostgREST for one repair. An independent
 * direct-PostgreSQL executor must be injected; no public wrapper is provided.
 */
export function create1713MstStagedSupabaseAdapter({
 service,readOnlyEvidence,reviewerReference,atomicDbExecutor
}={}) {
 if(typeof readOnlyEvidence!=='function')failure('EVIDENCE_SOURCE_MISSING');
 if(!service?.storage?.from)failure('SERVICE_CLIENT_MISSING');
 if(typeof atomicDbExecutor!=='function')failure('PRIVATE_DB_EXECUTOR_MISSING');
 if(typeof reviewerReference!=='string'||!REVIEW.test(reviewerReference))
   failure('REVIEWER_REFERENCE_MISSING');
 const storage=service.storage.from(BUCKET);
 if(!storage?.download||!storage?.upload)failure('STORAGE_CLIENT_MISSING');
 return {
  getEvidence: async()=>{
    const evidence=await readOnlyEvidence();
    if(!evidence||evidence.incidentId!==INCIDENT_ID||
       evidence.dispatchId!==DISPATCH_ID||
       !UUID.test(evidence.communityId||''))
      failure('EVIDENCE_IDENTITY_MISMATCH');
    // No fabricated yes/no values: a read-only preflight must actually supply
    // all data and the staged decision guard handles false/missing facts.
    return evidence;
  },
  storage:{
    download:async(bucket,path)=>{
      if(bucket!==BUCKET)failure('BUCKET_MISMATCH');
      return bytesFrom(await storage.download(path));
    },
    uploadNoOverwrite:async(bucket,path,bytes)=>{
      if(bucket!==BUCKET)failure('BUCKET_MISMATCH');
      if(!(bytes instanceof Uint8Array))failure('INVALID_UPLOAD_BYTES');
      const result=await storage.upload(path,bytes,{
        upsert:false,contentType:'application/pdf'
      });
      if(result.error)failure('NO_OVERWRITE_UPLOAD_FAILED');
    }
  },
  bindAndAuditAtomic:async input=>{
    assertOneTarget(input);
    // Exactly one RPC. No separate update/insert, no state or mail writes.
    // Must execute via a trusted direct PostgreSQL connection. The RPC
    // remains in private and is not exposed as an HTTP API.
    const response=await atomicDbExecutor(RPC_NAME,{
      p_community_id:input.communityId,
      p_event_path:input.eventPath,
      p_canonical_sha256:input.expectedCanonicalSha256,
      p_reviewer_reference:reviewerReference
    });
    if(response?.linked!==true||response?.audited!==true)
      failure('ATOMIC_RPC_UNCONFIRMED');
    return response;
  }
 };
}
