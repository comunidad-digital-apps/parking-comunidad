import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const path='supabase/functions/parking-notifications/official-pdf-readonly-inspector.ts';
const inspector=readFileSync(path,'utf8');
const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const renderer=readFileSync('supabase/functions/parking-notifications/official-event-pdf-server.ts','utf8');
test('Inspector SHA256 is computed from the downloaded original, not the re-render',()=>{
 assert.ok(inspector.includes('const canonicalBytes=new Uint8Array(await stored.data.arrayBuffer())'));
 assert.ok(inspector.includes('hashBuffer.set(canonicalBytes)'));
 assert.ok(inspector.includes("crypto.subtle.digest('SHA-256',hashBuffer.buffer as ArrayBuffer)"));
 assert.ok(inspector.includes('canonical_sha256:canonicalSha256'));
 assert.ok(!inspector.includes("crypto.subtle.digest('SHA-256',expected)"));
});
test('Photo integrity is only asserted after real production renderer completes',()=>{
 assert.ok(inspector.includes('evidence_reference_count:evidenceReferenceCount'));
 assert.ok(inspector.indexOf('const evidenceReferenceCount=')>inspector.indexOf('const expected=await renderer(snapshot,client)'));
 assert.ok(inspector.includes('renderer===renderOfficialEventDocument'));
 assert.ok(renderer.includes("if(sha!==ref.sha256.toLowerCase())throw new Error('OFFICIAL_PDF_IMAGE_HASH_MISMATCH')"));
 assert.ok(renderer.includes('...snapshot.case.Seguimientos.flatMap(f=>f.Fotos)'));
 assert.ok(inspector.includes('evidence_sha256_verified:false'));
});
test('ROOT allowlist unchanged, no external writes or sends introduced',()=>{
 assert.ok(entry.includes("if(action==='inspect-doc01-1713mst-readonly')"));
 assert.ok(entry.includes("profile.is_root!==true||profile.state!=='Activo'"));
 assert.ok(entry.includes('inspect1713MstOfficialPdf(service)'));
 for(const prohibited of ['.upload(','.update(','.insert(','.upsert(','.remove(','.copy(','.createSignedUrl(','fetch('])
   assert.ok(!inspector.includes(prohibited),prohibited);
});
