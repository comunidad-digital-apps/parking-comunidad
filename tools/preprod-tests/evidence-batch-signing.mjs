// Offline check for batched Storage signing. No network or real credentials.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const evidenceSource = fs.readFileSync(new URL('../../assets/js/supabase/evidence.js', import.meta.url), 'utf8');
const incidentsSource = fs.readFileSync(new URL('../../assets/js/supabase/incidents.js', import.meta.url), 'utf8');
const entrySource = fs.readFileSync(new URL('../../assets/js/supabase/entry.js', import.meta.url), 'utf8');
const legacyAdapterSource = fs.readFileSync(new URL('../../assets/js/supabase-final-adapter.js', import.meta.url), 'utf8');

const calls = [];
let inFlight = 0, maxInFlight = 0;
const sb = {storage: {from(bucket) {
  assert.equal(bucket, 'parking-private');
  return {
    async createSignedUrls(paths, expiresIn) {
      inFlight++;
      maxInFlight=Math.max(maxInFlight,inFlight);
      calls.push({paths:[...paths],expiresIn});
      await Promise.resolve();
      inFlight--;
      return {error:null,data:paths.map(path=>({
        path,
        error:path==='private/denied.jpg'?'Unauthorized':null,
        signedUrl:path==='private/denied.jpg'?null:'https://example.invalid/signed/'+path
      }))};
    },
    createSignedUrl(){throw new Error('Mass signing must use the batch API');}
  };
}}};
const window={};
vm.runInNewContext(evidenceSource,{window});
const api=window.ParkingSupabaseEvidence({
  sb,
  unwrap:v=>v,
  dataUrlBlob:()=>({}),
  appBootstrap:async()=>({}),
  sessionUser:async()=>({})
});
const objects=Array.from({length:44},(_,i)=>'storage:private/image-'+i+'.jpg');
const urls=await api.evidenceUrls([...objects,objects[0],'https://example.invalid/legacy.jpg','storage:private/denied.jpg','']);
assert.equal(calls.length,3);
assert.deepEqual(calls.map(c=>c.paths.length),[20,20,5]);
assert.ok(calls.every(c=>c.expiresIn===900));
assert.equal(maxInFlight,1);
assert.equal(urls.size,46);
assert.equal(urls.get(objects[0]),'https://example.invalid/signed/private/image-0.jpg');
assert.equal(urls.get(objects[43]),'https://example.invalid/signed/private/image-43.jpg');
assert.equal(urls.get('storage:private/denied.jpg'),'');
assert.equal(urls.get('https://example.invalid/legacy.jpg'),'https://example.invalid/legacy.jpg');
assert.match(incidentsSource,/const urls = await evidenceUrls\(paths\);/);
assert.match(entrySource,/evidenceUrls,\s*registerEvidence/);
assert.match(legacyAdapterSource,/evidenceUrls,\s*registerEvidence/);
assert.match(legacyAdapterSource,/evidenceUrl,\s*evidenceUrls,\s*registerEvidence/);
console.log('Evidence batch signing: OK (45 private paths, 3 serial calls, safe mapping)');
