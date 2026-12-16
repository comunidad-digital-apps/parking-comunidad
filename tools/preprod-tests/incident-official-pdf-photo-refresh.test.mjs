import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('assets/js/admin/incidents.js','utf8');
const start=source.indexOf('async function incidentPdfImage(url){');
const end=source.indexOf('function incidentPdfFilename(row){',start);
assert.ok(start>0&&end>start,'PDF image loader found');
const loader=source.slice(start,end);
const base='https://tefnzjvylcvffnorgzls.supabase.co';
const path='0068edd8-0a83-4579-a9c1-1a3e099c8512/pending/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee.jpg';
const signed=base+'/storage/v1/object/sign/parking-private/'+path+'?token=expired';
function fixture({signError=false,fetchOk=true,objectSize=24}={}){
  const events=[];
  const ctx={
    URL,location:{href:'https://floresderiviera.github.io/parking-comunidad/preproduccion/'},
    window:{SUPABASE_CONFIG:{url:base},parkingSupabase:{storage:{from(bucket){
      assert.equal(bucket,'parking-private');
      return {async createSignedUrl(p,ttl){
        events.push('sign:'+p+':'+ttl);
        return signError?{error:{message:'unavailable'}}:
          {data:{signedUrl:base+'/storage/v1/object/sign/parking-private/'+p+'?token=fresh'}};
      }};
    }}}},
    fetch:async(url)=>{events.push('fetch:'+url);return {ok:fetchOk,blob:async()=>({size:objectSize})}},
    FileReader:class{readAsDataURL(){this.result='data:image/jpeg;base64,ZmFrZQ==';this.onload()}}
  };
  return {fn:vm.runInNewContext(loader+'\nincidentPdfImage;',ctx),events};
}
test('private signed photos get fresh authenticated URL before PDF generation',async()=>{
  const {fn,events}=fixture();
  assert.match(await fn(signed),/^data:image\/jpeg;base64,/);
  assert.equal(events[0],'sign:'+path+':120');
  assert.match(events[1],/token=fresh$/);
  assert.ok(!events.some(x=>x.includes('token=expired')));
});
test('failed signing/download and empty photo fail closed',async()=>{
  const a=fixture({signError:true}); assert.equal(await a.fn(signed),'');
  const b=fixture({fetchOk:false}); assert.equal(await b.fn(signed),'');
  const c=fixture({objectSize:0}); assert.equal(await c.fn(signed),'');
});
test('invalid private object path cannot get refreshed',async()=>{
  const {fn,events}=fixture();
  assert.equal(await fn(base+'/storage/v1/object/sign/parking-private/not-a-community/pending/x.jpg?token=x'),'');
  assert.deepEqual(events,[]);
});
test('other image URLs retain legacy loading behavior',async()=>{
  const {fn,events}=fixture();
  assert.match(await fn('https://example.org/photo.jpg'),/^data:image\/jpeg;base64,/);
  assert.deepEqual(events,['fetch:https://example.org/photo.jpg']);
});
test('missing photo still blocks strict official renderer',()=>{
  const renderer=fs.readFileSync('assets/js/admin/incident-pdf-renderer.js','utf8');
  assert.match(renderer,/OFFICIAL_PDF_PHOTO_UNAVAILABLE/);
});
