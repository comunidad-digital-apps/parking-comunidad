import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {review1713MstRepair,INCIDENT_ID,DISPATCH_ID} from '../doc01/1713mst-repair-decision.mjs';
function fixture(){return {
 incidentId:INCIDENT_ID,dispatchId:DISPATCH_ID,incidentState:'Cerrada',
 dispatchState:'sent',releaseState:'approved',origin:'live',
 sameIncidentAndCommunity:true,eventMatchesCurrentClosure:true,
 sealedSnapshotMatches:true,frozenPhotoHashesVerified:true,
 canonicalPdfSignatureValid:true,matchingCurrentClosureDispatches:1,
 archivedF114RecordCount:0,canonicalExists:true,canonicalBytes:533548,
 canonicalSha256Verified:true,canonicalSha256:'c'.repeat(64),
 eventExists:false,attachmentPath:null,binaryComparison:'METADATA_ONLY_MATCH',
 matchingPhotoEvidence:true
};}
test('Real incident result alone is insufficient to authorize a write',()=>{
 const input=fixture();
 // The remote audit did NOT supply a cryptographically verified canonical hash
 // or independently verified snapshot photo hashes. Never assume them true.
 delete input.canonicalSha256Verified;
 const result=review1713MstRepair(input);
 assert.equal(result.status,'STOP');
 assert.equal(result.authorizedToWrite,false);
});
test('Even fully verified candidate cannot perform or authorize writes',()=>{
 const x=review1713MstRepair(fixture());
 assert.equal(x.status,'MANUAL_DOCUMENTARY_REVIEW_CANDIDATE');
 assert.equal(x.authorizedToWrite,false);
 assert.equal(x.immutableCanonicalSha256,'c'.repeat(64));
});
test('Fail-closed on mismatched IDs, status, snapshot, duplicate closures, history and existing event',()=>{
 const failures=[
 ['incidentId','0'.repeat(36)],['dispatchId','0'.repeat(36)],
 ['incidentState','Abierta'],['dispatchState','pending'],
 ['releaseState','held'],['origin','recovery'],
 ['sameIncidentAndCommunity',false],['sealedSnapshotMatches',false],
 ['frozenPhotoHashesVerified',false],['eventMatchesCurrentClosure',false],
 ['matchingCurrentClosureDispatches',2],['archivedF114RecordCount',1],
 ['canonicalExists',false],['canonicalBytes',111077],
 ['canonicalSha256Verified',false],['canonicalSha256',''],
 ['eventExists',true],['attachmentPath','unexpected.pdf'],
 ['binaryComparison','NOT_BYTE_IDENTICAL_INCONCLUSIVE'],['matchingPhotoEvidence',false]
 ];
 for(const [key,value] of failures){
  const item={...fixture(),[key]:value};
  const result=review1713MstRepair(item);
  assert.equal(result.status,'STOP',key);
  assert.equal(result.authorizedToWrite,false,key);
 }
});
test('Review helper contains no remote writes, networking or filesystem access',()=>{
 const code=readFileSync('tools/doc01/1713mst-repair-decision.mjs','utf8');
 for(const forbidden of ['.upload(','.update(','.insert(','.upsert(','.copy(',
  'fetch(', 'Deno.env', 'process.env', 'createClient(', 'fs.','node:fs'])
  assert.ok(!code.includes(forbidden),'Unexpected side effect token: '+forbidden);
});
