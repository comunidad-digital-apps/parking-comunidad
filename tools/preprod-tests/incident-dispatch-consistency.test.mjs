// Offline-only guard: event facts are immutable, and corrected/merged cases
// must never be treated as eligible for delayed operational email.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const result=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/incident-dispatch-consistency.ts',import.meta.url).pathname],
 write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {incidentDispatchConsistency:check}=await import('data:text/javascript;base64,'+Buffer.from(result).toString('base64'));
const incidentId='00000000-0000-4000-8000-000000000204';
const community='00000000-0000-4000-8000-000000000101';
const dispatch={
  event_type:'incident.created',community_id:community,entity_id:incidentId,
  type_label:'QR no presentado',
  event_snapshot:{observed_plate:'9153LZW',infraction_plate:'9153LZW'}
};
const incident={
  id:incidentId,community_id:community,type:'QR no presentado',
  observed_plate:'9153LZW',infraction_plate:'9153LZW',merged_into_incident_id:null
};
test('original opening incident is eligible; harmless spacing/case in label is normalized',()=>{
  assert.equal(check(dispatch,incident).consistent,true);
  assert.equal(check({...dispatch,type_label:' QR  NO presentado '},incident).consistent,true);
  assert.equal(check({...dispatch,event_type:'incident.closed'},incident).consistent,true);
});
test('9153LZW changed from QR to invalid parking cannot be emailed using old reason',()=>{
  assert.equal(check(dispatch,{...incident,type:'Estacionamiento o ubicación indebida'}).reason,
    'INCIDENT_TYPE_CHANGED');
});
test('ROOT corrected old plate blocks original dispatch, even if incident type is unchanged',()=>{
  assert.match(check(dispatch,{...incident,observed_plate:'HM269WD'}).reason,/OBSERVED_PLATE_CHANGED/);
  assert.match(check(dispatch,{...incident,infraction_plate:'HM269WD'}).reason,/INFRACTION_PLATE_CHANGED/);
});
test('absorbed, missing, forged, and unidentified event snapshots block without mutating case',()=>{
  assert.equal(check(dispatch,{...incident,merged_into_incident_id:'another-incident'}).reason,'INCIDENT_MERGED');
  assert.equal(check(dispatch,null).reason,'INCIDENT_MISSING');
  assert.equal(check(dispatch,{...incident,community_id:'another-community'}).reason,'INCIDENT_IDENTITY_CHANGED');
  assert.equal(check({...dispatch,event_snapshot:{}},incident).reason,'INCIDENT_PLATE_SNAPSHOT_MISSING');
  assert.equal(check({...dispatch,event_snapshot:null},incident).reason,'INCIDENT_PLATE_SNAPSHOT_MISSING');
});
test('request and weekly mail contracts are unaffected by incident-only consistency rule',()=>{
  assert.equal(check({...dispatch,event_type:'request.created'},null).consistent,true);
  assert.equal(check({...dispatch,event_type:'weekly.report'},null).consistent,true);
});
test('production and read-only review must both enforce guard, before provider send',()=>{
  const admin=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/admin-mail-test.ts',import.meta.url),'utf8');
  const worker=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url),'utf8');
  assert.match(admin,/approved\.filter\(x=>!x\.event_type\.startsWith\('incident\.'\)\|\|\s*incidentDispatchConsistency/);
  assert.match(admin,/const eligible=consistency\.consistent&&/);
  assert.match(worker,/const consistency=incidentDispatchConsistency\(row,caseRow\)/);
  assert.match(worker,/const latestConsistency=incidentDispatchConsistency\(row,latestCase\)/);
  assert.ok(worker.indexOf('const latestConsistency=')<worker.indexOf('const id=await injected.send('));
  assert.match(worker,/STALE_INCIDENT_EVENT:/);
});
