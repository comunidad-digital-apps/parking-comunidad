// DOC-01: isolated exact-byte staged repair for one immutable closing PDF.
// NOT wired to any Edge handler, CLI, scheduled job, or production adapter.
// The only possible writer is a deliberately supplied injected test/adapter.
// Actual PRO writes require separate explicit authorization and code review.
import {review1713MstRepair,INCIDENT_ID,DISPATCH_ID} from './1713mst-repair-decision.mjs';
export const BUCKET='parking-private-reports';
const hex=/^[0-9a-f]{64}$/;
function stop(code,extra={}){return {code,stage:'STOP',wrote:false,...extra};}
function sameBytes(a,b){return a.length===b.length&&a.every((x,i)=>x===b[i]);}
async function sha256(bytes){
 const copy=new Uint8Array(bytes);
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',copy.buffer));
 return [...hash].map(n=>n.toString(16).padStart(2,'0')).join('');
}
function validPdf(b){
 return b.length===533548&&new TextDecoder().decode(b.slice(0,5))==='%PDF-'&&
   new TextDecoder().decode(b.slice(-4096)).includes('%%EOF');
}
function paths(communityId){
 if(!/^[a-f0-9-]{36}$/i.test(communityId))throw Error('INVALID_COMMUNITY_ID');
 const root=communityId+'/incidents/'+INCIDENT_ID+'/';
 return {canonical:root+'informe-oficial.pdf',event:root+'closing-'+DISPATCH_ID+'.pdf'};
}
/**
 * Gateway contract:
 *   getEvidence(): async immutable read-only state (incident/dispatch/snapshot/ACL)
 *   storage.download(bucket,path): returns Uint8Array|null; any failure MUST throw
 *   storage.uploadNoOverwrite(bucket,path,bytes): create only, MUST reject overwrite
 *   bindAndAuditAtomic(input): one database transaction with exact-row optimistic
 *      checks AND immutable audit record; MUST return {linked:true,audited:true}
 *      only once both succeed. No independent .update/.insert permitted.
 *
 * Not connected to Supabase: this is a guarded testable implementation design,
 * not a deployable production repair.
 */
export async function stage1713MstExactCopy(gateway,{approved=false,expectedSha256}={}){
 if(approved!==true)return stop('EXPLICIT_APPROVAL_REQUIRED');
 if(typeof expectedSha256!=='string'||!hex.test(expectedSha256))
   return stop('EXPECTED_CANONICAL_HASH_REQUIRED');
 if(!gateway?.getEvidence||!gateway?.storage?.download||
    !gateway?.storage?.uploadNoOverwrite||!gateway?.bindAndAuditAtomic)
   return stop('ATOMIC_ADAPTER_MISSING');
 const evidence=await gateway.getEvidence();
 const approvedReview=review1713MstRepair({
   ...evidence,canonicalSha256:expectedSha256,canonicalSha256Verified:true
 });
 if(approvedReview.status!=='MANUAL_DOCUMENTARY_REVIEW_CANDIDATE')
   return stop('DOCUMENTARY_REVIEW_STOP_'+approvedReview.reason);
 const {canonical,event}=paths(evidence.communityId);
 // Read bytes from original private Storage key, never from a fresh jsPDF render.
 const bytes=await gateway.storage.download(BUCKET,canonical);
 if(!(bytes instanceof Uint8Array)||!validPdf(bytes))
   return stop('CANONICAL_MISSING_OR_INVALID');
 const originalHash=await sha256(bytes);
 if(originalHash!==expectedSha256)return stop('ORIGINAL_SHA256_MISMATCH');
 // A second, fresh state read detects changes before immutable Storage creation.
 const again=await gateway.getEvidence();
 if(JSON.stringify(again)!==JSON.stringify(evidence))
   return stop('PRE_COPY_CONCURRENT_STATE_CHANGE');
 const existing=await gateway.storage.download(BUCKET,event);
 let created=false;
 if(existing!==null){
   if(!(existing instanceof Uint8Array)||!sameBytes(existing,bytes))
     return stop('EXISTING_EVENT_BYTES_CONFLICT');
 }else{
   // Atomic Storage create, no upsert. If another caller wins, verify its bytes.
   try {
     await gateway.storage.uploadNoOverwrite(BUCKET,event,bytes);
     created=true;
   }catch(error){
     const concurrent=await gateway.storage.download(BUCKET,event);
     if(!(concurrent instanceof Uint8Array)||!sameBytes(concurrent,bytes))
       return stop('IMMUTABLE_UPLOAD_CONFLICT');
   }
 }
 const confirmed=await gateway.storage.download(BUCKET,event);
 if(!(confirmed instanceof Uint8Array)||!sameBytes(confirmed,bytes)||
    await sha256(confirmed)!==originalHash)
   return stop('IMMUTABLE_READBACK_MISMATCH',{orphanPossible:created});
 // No mutations to sent/approved, event timestamp, closure, points or email.
 const linked=await gateway.bindAndAuditAtomic({
   incidentId:INCIDENT_ID,dispatchId:DISPATCH_ID,communityId:evidence.communityId,
   expectedState:'sent',expectedReleaseState:'approved',expectedOrigin:'live',
   expectedAttachmentPath:null,expectedEventAt:evidence.eventAt,
   expectedCanonicalSha256:originalHash,
   canonicalPath:canonical,eventPath:event
 });
 if(linked?.linked!==true||linked?.audited!==true)
   return stop('ATOMIC_BIND_OR_AUDIT_FAILED',{orphanPossible:created});
 return {code:'EVENT_LINKED_WITH_IMMUTABLE_AUDIT',stage:'COMPLETE',
   wrote:true,canonicalUnchanged:true,emailsSent:0,sha256:originalHash};
}
