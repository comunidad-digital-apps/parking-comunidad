import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspect1713MstRepairEvidenceReadOnly} from '../doc01/1713mst-readonly-preflight.mjs';
import {create1713MstStagedSupabaseAdapter} from '../doc01/1713mst-supabase-adapter-staged.mjs';
import {stage1713MstExactCopy} from '../doc01/1713mst-exact-copy-staged.mjs';
import {INCIDENT_ID,DISPATCH_ID} from '../doc01/1713mst-repair-decision.mjs';
const community='0068edd8-0a83-4579-a9c1-1a3e099c8512';
const eventAt='2026-12-17T09:53:37.798291+00:00';
const path=community+'/incidents/'+INCIDENT_ID+'/';
const photoPath=community+'/frozen/initial.png';
async function hash(b){const d=new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(b).buffer));return [...d].map(x=>x.toString(16).padStart(2,'0')).join('');}
const pdf=new Uint8Array(533548);
pdf.set(new TextEncoder().encode('%PDF-1.3\n'),0);
pdf.set(new TextEncoder().encode('\n%%EOF'),pdf.length-6);
const photo=new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0]);
function builder(data,error=null){
 let rows=Array.isArray(data)?data:[data];
 const filters=[];
 const q={
  select:()=>q,eq:(key,val)=>{filters.push([key,val]);return q;},
  async maybeSingle(){const result=rows.filter(x=>filters.every(([k,v])=>x[k]===v));return {data:result.length===1?result[0]:null,error:result.length===1?error:{message:'not unique'}};},
  then(resolve,reject){try{const result=rows.filter(x=>filters.every(([k,v])=>x[k]===v));resolve({data:result,error});}catch(e){reject(e);}}
 };
 return q;
}
async function fixture(){
 const ph=await hash(photo),digest=await hash(pdf);
 const snapshot={schema:'parking-official-document-v1',community_id:community,entity_id:INCIDENT_ID,event_type:'incident.closed',
  event_at:eventAt,case:{Estado:'Cerrada',FechaCierre:eventAt,Fotos:[{path:photoPath,sha256:ph}],Seguimientos:[]}};
 const incident={id:INCIDENT_ID,community_id:community,state:'Cerrada',closed_at:eventAt,merged_into_incident_id:null};
 const dispatch={id:DISPATCH_ID,community_id:community,entity_id:INCIDENT_ID,event_type:'incident.closed',
  event_at:eventAt,event_snapshot:{official_document:snapshot},attachment_path:null,state:'sent',release_state:'approved',origin:'live'};
 const calls=[],obj=new Map([[path+'informe-oficial.pdf',pdf],[photoPath,photo]]),store={
  download:async key=>{calls.push('download:'+key);return obj.has(key)?{data:{arrayBuffer:async()=>new Uint8Array(obj.get(key)).buffer},error:null}:{data:null,error:{status:404,message:'Object not found'}};}
 };
 const service={from:table=>{if(table==='incidents')return builder(incident);
    if(table==='parking_notification_dispatch')return builder([dispatch]);throw Error('wrong table');},
  rpc:async(name,args)=>{assert.equal(name,'parking_f11_4_has_archived_closure');
     assert.equal(args.target_incident,INCIDENT_ID);return {data:false,error:null};},
  storage:{from:bucket=>{assert.ok(['parking-private','parking-private-reports'].includes(bucket));return store;}}
 };
 const inspector={incident_id:INCIDENT_ID,dispatch_id:DISPATCH_ID,mode:'READ_ONLY',
 canonical_sha256:digest,canonical_bytes:533548,canonical_exists:true,event_exists:false,
 snapshot_boundary_valid:true,evidence_sha256_verified:true,evidence_reference_count:1,
 binary_comparison:'METADATA_ONLY_MATCH'};
 const run=()=>inspect1713MstRepairEvidenceReadOnly({
  service,expectedCanonicalSha256:digest,inspectorReadOnly:async()=>inspector});
 return {service,incident,dispatch,snapshot,inspector,objects:obj,calls,digest,run};
}
test('real-data-contract mock preflight validates boundary, canonical bytes, frozen photo and ROOT inspector without writes',async()=>{
 const x=await fixture();const result=await x.run();
 assert.equal(result.preflightCode,'SOURCE_VERIFIED_READ_ONLY');
 assert.equal(result.frozenPhotoHashesVerified,true);
 assert.equal(result.canonicalBytes,533548);
 assert.equal(result.matchingCurrentClosureDispatches,1);
 assert.ok(Object.isFrozen(result));
 assert.equal(x.calls.length,3);
});
test('fail closed on changed snapshot, dispatch status, archive, duplicate event, missing PDF or ROOT mismatch',async()=>{
 for(const bad of [
  x=>{x.incident.state='Abierta';},
  x=>{x.dispatch.release_state='held';},
  x=>{x.snapshot.case.FechaCierre='2026-12-16T00:00:00Z';},
  x=>{x.inspector.canonical_sha256='0'.repeat(64);},
  x=>{x.inspector.evidence_sha256_verified=false;},
  x=>{x.objects.set(path+'closing-'+DISPATCH_ID+'.pdf',pdf);},
  x=>{x.objects.set(photoPath,new Uint8Array([1,2,3]));},
  x=>{x.objects.set(path+'informe-oficial.pdf',new Uint8Array([1,2,3]));}
 ]){
  const x=await fixture();bad(x);
  await assert.rejects(x.run(),/DOC01_PREFLIGHT_/);
 }
});
test('preflight without inspector or expected original hash is rejected',async()=>{
 const x=await fixture();
 await assert.rejects(inspect1713MstRepairEvidenceReadOnly({service:x.service}),/SOURCE_OR_INSPECTOR_MISSING/);
 await assert.rejects(inspect1713MstRepairEvidenceReadOnly({service:x.service,inspectorReadOnly:async()=>x.inspector,expectedCanonicalSha256:'bad'}),/EXPECTED_SHA_INVALID/);
});
test('no deployed entrypoint, no remote env, no writes, and no unauthorised stage execution',async()=>{
 const source=readFileSync('tools/doc01/1713mst-readonly-preflight.mjs','utf8');
 const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
 assert.ok(!entry.includes('1713mst-readonly-preflight'));
 for(const prohibited of ['.update(','.insert(','.upload(','.upsert(','.remove(','process.env','Deno.env','createClient(','fetch('])
  assert.ok(!source.includes(prohibited),prohibited);
 const x=await fixture();const evidence=await x.run();
 const adapter=create1713MstStagedSupabaseAdapter({
  service:{storage:{from:()=>({download:async()=>({data:null,error:{status:404}}),upload:async()=>({error:null})})}},
  readOnlyEvidence:async()=>evidence,reviewerReference:'independent-review-20261223',
  atomicDbExecutor:async()=>{throw Error('NOT_INSTALLED');}
 });
 const result=await stage1713MstExactCopy(adapter,{expectedSha256:x.digest});
 assert.equal(result.code,'EXPLICIT_APPROVAL_REQUIRED');
});
