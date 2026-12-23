import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stage1713MstExactCopy,BUCKET} from '../doc01/1713mst-exact-copy-staged.mjs';
import {INCIDENT_ID,DISPATCH_ID} from '../doc01/1713mst-repair-decision.mjs';
const HEADER=new TextEncoder().encode('%PDF-1.3\n');
const FOOTER=new TextEncoder().encode('\n%%EOF');
const pdf=new Uint8Array(533548);
pdf.set(HEADER,0);pdf.set(FOOTER,pdf.length-FOOTER.length);
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)))].map(x=>x.toString(16).padStart(2,'0')).join('');
function fixture(){
 const state={
   incidentId:INCIDENT_ID,dispatchId:DISPATCH_ID,communityId:'0068edd8-0a83-4579-a9c1-1a3e099c8512',
   incidentState:'Cerrada',dispatchState:'sent',releaseState:'approved',
   origin:'live',eventAt:'2026-12-17T09:53:37.798291Z',
   sameIncidentAndCommunity:true,eventMatchesCurrentClosure:true,
   sealedSnapshotMatches:true,frozenPhotoHashesVerified:true,
   canonicalPdfSignatureValid:true,matchingCurrentClosureDispatches:1,
   archivedF114RecordCount:0,canonicalExists:true,canonicalBytes:533548,
   eventExists:false,attachmentPath:null,binaryComparison:'METADATA_ONLY_MATCH',
   matchingPhotoEvidence:true
 };
 const names=[],calls=[],objects=new Map(),eventSuffix='/closing-'+DISPATCH_ID+'.pdf';
 objects.set(state.communityId+'/incidents/'+INCIDENT_ID+'/informe-oficial.pdf',pdf);
 const gateway={
  getEvidence:async()=>({...state}),
  storage:{
   download:async(bucket,path)=>{assert.equal(bucket,BUCKET);calls.push('download:'+path);return objects.get(path)??null;},
   uploadNoOverwrite:async(bucket,path,bytes)=>{assert.equal(bucket,BUCKET);calls.push('upload:'+path);if(objects.has(path))throw Error('conflict');objects.set(path,new Uint8Array(bytes));}
  },
  bindAndAuditAtomic:async input=>{
   calls.push('atomic_bind_audit');
   assert.equal(input.expectedState,'sent');
   assert.equal(input.expectedReleaseState,'approved');
   assert.equal(input.expectedAttachmentPath,null);
   assert.ok(input.eventPath.endsWith(eventSuffix));
   assert.equal(input.eventPath.split('/').pop(),'closing-'+DISPATCH_ID+'.pdf');
   return {linked:true,audited:true};
  }
 };
 return {state,objects,calls,gateway};
}
test('without explicit approval it cannot read or write anything',async()=>{
 const x=fixture();const result=await stage1713MstExactCopy(x.gateway,{expectedSha256:await hash(pdf)});
 assert.equal(result.code,'EXPLICIT_APPROVAL_REQUIRED');assert.deepEqual(x.calls,[]);
});
test('successful in-memory exact-copy and conditional atomic audit path',async()=>{
 const x=fixture(),digest=await hash(pdf);
 const result=await stage1713MstExactCopy(x.gateway,{approved:true,expectedSha256:digest});
 assert.equal(result.code,'EVENT_LINKED_WITH_IMMUTABLE_AUDIT');
 assert.deepEqual(result,{code:'EVENT_LINKED_WITH_IMMUTABLE_AUDIT',stage:'COMPLETE',wrote:true,
 canonicalUnchanged:true,emailsSent:0,sha256:digest});
 assert.equal(x.calls.filter(y=>y.startsWith('upload:')).length,1);
 assert.equal(x.calls.filter(y=>y==='atomic_bind_audit').length,1);
});
test('mismatched hash fails before upload or DB writes',async()=>{
 const x=fixture();const result=await stage1713MstExactCopy(x.gateway,{approved:true,expectedSha256:'0'.repeat(64)});
 assert.equal(result.code,'ORIGINAL_SHA256_MISMATCH');
 assert.ok(!x.calls.some(y=>y.startsWith('upload:')||y==='atomic_bind_audit'));
});
test('wrong event object never overwritten or rebound',async()=>{
 const x=fixture(),digest=await hash(pdf);
 x.objects.set(x.state.communityId+'/incidents/'+INCIDENT_ID+'/closing-'+DISPATCH_ID+'.pdf',new Uint8Array([0,1,2]));
 const result=await stage1713MstExactCopy(x.gateway,{approved:true,expectedSha256:digest});
 assert.equal(result.code,'EXISTING_EVENT_BYTES_CONFLICT');
 assert.ok(!x.calls.some(y=>y.startsWith('upload:')||y==='atomic_bind_audit'));
});
test('stale or archived snapshot fails closed before Storage access',async()=>{
 for(const bad of [{archivedF114RecordCount:1},{matchingCurrentClosureDispatches:2},
  {sealedSnapshotMatches:false},{frozenPhotoHashesVerified:false},{incidentState:'Abierta'},
  {attachmentPath:'some.pdf'},{eventExists:true}]){
  const x=fixture();Object.assign(x.state,bad);
  const out=await stage1713MstExactCopy(x.gateway,{approved:true,expectedSha256:await hash(pdf)});
  assert.equal(out.stage,'STOP',JSON.stringify(bad));
  assert.ok(!x.calls.some(y=>y.startsWith('upload:')||y==='atomic_bind_audit'));
 }
});
test('concurrency changes abort before creating event file',async()=>{
 const x=fixture(),digest=await hash(pdf);
 let n=0;x.gateway.getEvidence=async()=>({...x.state,attachmentPath:++n===1?null:'other.pdf'});
 const out=await stage1713MstExactCopy(x.gateway,{approved:true,expectedSha256:digest});
 assert.equal(out.code,'PRE_COPY_CONCURRENT_STATE_CHANGE');
 assert.ok(!x.calls.some(y=>y.startsWith('upload:')||y==='atomic_bind_audit'));
});
test('atomic bind failure leaves original untouched and reports possible orphan',async()=>{
 const x=fixture(),digest=await hash(pdf);
 x.gateway.bindAndAuditAtomic=async()=>({linked:true,audited:false});
 const out=await stage1713MstExactCopy(x.gateway,{approved:true,expectedSha256:digest});
 assert.equal(out.code,'ATOMIC_BIND_OR_AUDIT_FAILED');
 assert.equal(out.orphanPossible,true);
 assert.deepEqual(x.objects.get(x.state.communityId+'/incidents/'+INCIDENT_ID+'/informe-oficial.pdf'),pdf);
});
test('no deployed entrypoint or external mail/SQL side effects',()=>{
 const code=readFileSync('tools/doc01/1713mst-exact-copy-staged.mjs','utf8');
 const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
 assert.ok(!entry.includes('1713mst-exact-copy-staged'));
 for(const prohibited of ['fetch(','supabase.functions','sendMail','resend','setInterval','service_role','SUPABASE_SERVICE_ROLE_KEY'])
  assert.ok(!code.includes(prohibited),prohibited);
 assert.ok(code.includes('bindAndAuditAtomic'));
});
