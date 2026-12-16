// Offline integrity test for evidence uploaded to the private bucket.
// No Supabase connection, photo download, external network or real users.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto,createHash} from 'node:crypto';

const source=fs.readFileSync(new URL('../../assets/js/supabase/evidence.js',import.meta.url),'utf8');
const code=fs.readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
const community='11111111-1111-4111-8111-111111111111';
const user='22222222-2222-4222-8222-222222222222';
const photo=new Uint8Array([0xff,0xd8,0xff,0x01,0x02,0xff,0xd9]);
const expectedSha=createHash('sha256').update(photo).digest('hex');
function setup(){
  const uploaded=[],rows=[];
  const storage={
    from(bucket){assert.equal(bucket,'parking-private');return {
      upload:async(path,blob,options)=>{
        assert.equal(options.upsert,false);
        assert.equal(blob.size,photo.length);
        uploaded.push(path);
        return {error:null};
      }
    }}
  };
  const sb={storage,from:table=>{
    assert.equal(table,'file_objects');
    return {insert:async(row)=>{
      rows.push(row);
      return {data:row,error:null};
    }};
  }};
  const context={
    window:{},crypto:{...webcrypto,subtle:webcrypto.subtle,
      randomUUID:()=> '33333333-3333-4333-8333-333333333333'},
    Uint8Array,Blob,Set,Map
  };
  vm.createContext(context);
  vm.runInContext(source,context);
  const api=context.window.ParkingSupabaseEvidence({
    sb,unwrap:r=>{if(r.error)throw r.error;return r.data;},
    dataUrlBlob:()=>({blob:new Blob([photo],{type:'image/jpeg'}),mime:'image/jpeg'}),
    appBootstrap:async()=>({communityId:community,user:{IsRoot:false}}),
    sessionUser:async()=>({id:user})
  });
  return {api,uploaded,rows};
}
test('hash is for the exact uploaded binary and stored with photo count',async()=>{
  const f=setup();
  const result=await f.api.uploadPhoto({dataUrl:'not-used'});
  assert.equal(result.sha256,expectedSha);
  assert.ok(result.url.startsWith('storage:'+community+'/pending/'));
  await f.api.registerEvidence(result.url,'case-1',null,2);
  assert.equal(f.rows.length,1);
  assert.equal(f.rows[0].sha256,expectedSha);
  assert.equal(f.rows[0].metadata.expected_count,2);
  assert.equal(f.rows[0].metadata.source,'SUPABASE_FRONTEND');
  assert.equal(f.rows[0].created_by,user);
});
test('same photo can link two distinct cases with the same digest',async()=>{
  const f=setup();const value=await f.api.uploadPhoto({dataUrl:'not-used'});
  await f.api.registerEvidence(value.url,'case-1',null,1);
  await f.api.registerEvidence(value.url,'case-2',null,1);
  assert.equal(f.rows.length,2);
  assert.equal(f.rows[0].sha256,f.rows[1].sha256);
});
test('missing digest, outside-community path and invalid count fail closed',async()=>{
  const f=setup();
  await assert.rejects(f.api.registerEvidence('storage:'+community+'/pending/unknown.jpg','case-1',null,1),
    /Evidence digest or expected photo count missing/);
  const value=await f.api.uploadPhoto({dataUrl:'not-used'});
  await assert.rejects(f.api.registerEvidence(value.url,'case-1',null,0),
    /Evidence digest or expected photo count missing/);
  await assert.rejects(f.api.registerEvidence(value.url,'case-1',null,6),
    /Evidence digest or expected photo count missing/);
  assert.equal(f.rows.length,0);
});
test('reading signed evidence never calculates digest or accesses an undefined blob',async()=>{
  const f=setup();
  // evidenceUrl does not have any image bytes: hashing belongs to uploadPhoto.
  const sourceSection=source.slice(source.indexOf('async function evidenceUrl('),
    source.indexOf('async function evidenceUrls('));
  assert.doesNotMatch(sourceSection,/rawBytes|sha256|crypto\.subtle/);
  const loaded=await f.api.evidenceUrl('https://already-signed.invalid/image.jpg');
  assert.equal(loaded,'https://already-signed.invalid/image.jpg');
});
test('incident and follow-up paths supply declared total for all photos',()=>{
  assert.match(code,/registerEvidence\(photo, row\.id, null, photos\.length\)/);
  assert.match(code,/registerEvidence\(photo, null, followupId, photos\.length\)/);
  assert.match(source,/crypto\.subtle\.digest\('SHA-256',rawBytes\)/);
});
