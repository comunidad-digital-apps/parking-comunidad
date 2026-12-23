import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {create1713MstStagedSupabaseAdapter,RPC_NAME} from '../doc01/1713mst-supabase-adapter-staged.mjs';
import {stage1713MstExactCopy} from '../doc01/1713mst-exact-copy-staged.mjs';
import {INCIDENT_ID,DISPATCH_ID} from '../doc01/1713mst-repair-decision.mjs';
const community='0068edd8-0a83-4579-a9c1-1a3e099c8512',root=community+'/incidents/'+INCIDENT_ID+'/';
const canonical=root+'informe-oficial.pdf',event=root+'closing-'+DISPATCH_ID+'.pdf';
const reviewerReference='reviewer-approval-20261223-1713mst';
const pdf=new Uint8Array(533548);
pdf.set(new TextEncoder().encode('%PDF-1.3\n'),0);
pdf.set(new TextEncoder().encode('\n%%EOF'),pdf.length-6);
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(b).buffer))].map(x=>x.toString(16).padStart(2,'0')).join('');
function mock(){
 const calls=[],objects=new Map([[canonical,new Uint8Array(pdf)]]);
 const state={incidentId:INCIDENT_ID,dispatchId:DISPATCH_ID,communityId:community,
  incidentState:'Cerrada',dispatchState:'sent',releaseState:'approved',origin:'live',
  eventAt:'2026-12-17T09:53:37.798291Z',sameIncidentAndCommunity:true,
  eventMatchesCurrentClosure:true,sealedSnapshotMatches:true,
  frozenPhotoHashesVerified:true,canonicalPdfSignatureValid:true,
  matchingCurrentClosureDispatches:1,archivedF114RecordCount:0,
  canonicalExists:true,canonicalBytes:533548,eventExists:false,
  attachmentPath:null,binaryComparison:'METADATA_ONLY_MATCH',matchingPhotoEvidence:true
 };
 const service={
  storage:{from:bucket=>{
    assert.equal(bucket,'parking-private-reports');
    return {
     download:async path=>{calls.push('download:'+path);const bytes=objects.get(path);return bytes?{data:{arrayBuffer:async()=>new Uint8Array(bytes).buffer},error:null}:{data:null,error:{message:'not found'}};},
     upload:async(path,bytes,opts)=>{calls.push('upload:'+path);assert.equal(opts.upsert,false);if(objects.has(path))return {error:{message:'duplicate'}};objects.set(path,new Uint8Array(bytes));return {error:null};}
    };
  }},
 };
 const atomicDbExecutor=async(name,args)=>{
    assert.equal(name,RPC_NAME);calls.push('rpc:'+name);
    assert.deepEqual(Object.keys(args).sort(),['p_canonical_sha256','p_community_id','p_event_path','p_reviewer_reference']);
    assert.equal(args.p_event_path,event);assert.equal(args.p_reviewer_reference,reviewerReference);
    return {linked:true,audited:true};
 };
 return {service,state,calls,objects,adapter:create1713MstStagedSupabaseAdapter({
   service,readOnlyEvidence:async()=>({...state}),reviewerReference,atomicDbExecutor})};
}
test('missing client, provenance or independent review are rejected before any action',()=>{
 assert.throws(()=>create1713MstStagedSupabaseAdapter(),/EVIDENCE_SOURCE_MISSING/);
 assert.throws(()=>create1713MstStagedSupabaseAdapter({readOnlyEvidence:async()=>({})}),/SERVICE_CLIENT_MISSING/);
 const m=mock();
 assert.throws(()=>create1713MstStagedSupabaseAdapter({service:m.service,readOnlyEvidence:async()=>m.state,
 reviewerReference:'short',atomicDbExecutor:async()=>({})}),/REVIEWER_REFERENCE_MISSING/);
 assert.deepEqual(m.calls,[]);
});
test('staged adapter + orchestrator require approval, and then do one immutable upload and one atomic RPC',async()=>{
 const x=mock(),digest=await hash(pdf);
 const unapproved=await stage1713MstExactCopy(x.adapter,{expectedSha256:digest});
 assert.equal(unapproved.code,'EXPLICIT_APPROVAL_REQUIRED');assert.deepEqual(x.calls,[]);
 const result=await stage1713MstExactCopy(x.adapter,{approved:true,expectedSha256:digest});
 assert.equal(result.code,'EVENT_LINKED_WITH_IMMUTABLE_AUDIT');
 assert.deepEqual(x.objects.get(canonical),pdf);
 assert.deepEqual(x.objects.get(event),pdf);
 assert.equal(x.calls.filter(x=>x.startsWith('upload:')).length,1);
 assert.equal(x.calls.filter(x=>x.startsWith('rpc:')).length,1);
});
test('when immutable event path already exists with different bytes, no upload or RPC occurs',async()=>{
 const x=mock(),digest=await hash(pdf);
 x.objects.set(event,new Uint8Array([0,1]));
 const result=await stage1713MstExactCopy(x.adapter,{approved:true,expectedSha256:digest});
 assert.equal(result.code,'EXISTING_EVENT_BYTES_CONFLICT');
 assert.ok(!x.calls.some(y=>y.startsWith('rpc:')||y.startsWith('upload:')));
});
test('failed remote write is not reported as a successful atomic bind',async()=>{
 const x=mock(),digest=await hash(pdf);
 x.adapter=create1713MstStagedSupabaseAdapter({
   service:x.service,readOnlyEvidence:async()=>({...x.state}),reviewerReference,
   atomicDbExecutor:async()=>{throw new Error('DB_CONNECTION_FAILED');}
 });
 await assert.rejects(stage1713MstExactCopy(x.adapter,{approved:true,expectedSha256:digest}),
 /DB_CONNECTION_FAILED/);
 assert.deepEqual(x.objects.get(canonical),pdf);
 assert.ok(x.objects.has(event),'orphan may remain; never delete or overwrite');
});
test('wrong identity, event path, SHA, state or contract cannot invoke RPC',async()=>{
 const x=mock();
 const good={incidentId:INCIDENT_ID,dispatchId:DISPATCH_ID,communityId:community,
  expectedState:'sent',expectedReleaseState:'approved',expectedOrigin:'live',
  expectedAttachmentPath:null,expectedEventAt:'2026-12-17T09:53:37.798291Z',
  expectedCanonicalSha256:'a'.repeat(64),canonicalPath:canonical,eventPath:event};
 for(const patch of [{incidentId:'11111111-1111-4111-8111-111111111111'},
  {dispatchId:'22222222-2222-4222-8222-222222222222'},
  {eventPath:'wrong.pdf'},{expectedState:'pending'},
  {expectedCanonicalSha256:'wrong'}]){
  await assert.rejects(x.adapter.bindAndAuditAtomic({...good,...patch}),/DOC01_ADAPTER_/);
 }
 assert.deepEqual(x.calls,[]);
});
test('module cannot be called from Edge and has no ambient credentials',()=>{
 const code=readFileSync('tools/doc01/1713mst-supabase-adapter-staged.mjs','utf8');
 const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
 assert.ok(!entry.includes('1713mst-supabase-adapter-staged'));
 for(const prohibited of ['process.env','Deno.env','SUPABASE_SERVICE_ROLE_KEY','createClient(','fetch(','sendMail','resend','setInterval'])
 assert.ok(!code.includes(prohibited),prohibited);
});
