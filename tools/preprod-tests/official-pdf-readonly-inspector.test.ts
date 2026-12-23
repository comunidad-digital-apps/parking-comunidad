// DOC-01B: offline read-only test with tiny simulated PDF and strict mocks.
// The real PDF renderer and SHA-verified images are covered separately by F07 real tests.
import {inspect1713MstOfficialPdf,DOC01_REVIEW_INCIDENT,DOC01_REVIEW_DISPATCH}
 from '../../supabase/functions/parking-notifications/official-pdf-readonly-inspector.ts';
function assert(v:boolean,message:string):asserts v{if(!v)throw new Error(message);}
const community='11111111-1111-4111-8111-111111111111';
const when='2026-12-17T09:53:37.798291Z';
const snapshot={schema:'parking-official-document-v1',
 community_id:community,entity_id:DOC01_REVIEW_INCIDENT,
 event_type:'incident.closed',event_at:when};
function pdf(text:string):Uint8Array{
 const content='%PDF-1.4\n'+text.padEnd(130,'a')+'\n%%EOF';
 return new TextEncoder().encode(content);
}
function fake(options:{stored?:Uint8Array;boundaryMismatch?:boolean;rendererError?:boolean}={}){
 let writes=0,reads=0,rendered=0;
 const canonical=community+'/incidents/'+DOC01_REVIEW_INCIDENT+'/informe-oficial.pdf';
 const rows:Record<string,Record<string,unknown>>={
   incidents:{id:DOC01_REVIEW_INCIDENT,community_id:community,state:'Cerrada',closed_at:when},
   parking_notification_dispatch:{
     id:DOC01_REVIEW_DISPATCH,community_id:community,entity_id:DOC01_REVIEW_INCIDENT,
     event_type:'incident.closed',event_at:when,event_snapshot:{
       official_document:{...snapshot,event_at:options.boundaryMismatch?'2026-12-16T00:00:00Z':when}
     },attachment_path:null,state:'sent',release_state:'approved',origin:'live'
   }
 };
 const client={
  from(table:string){assert(table in rows,'approved table');return {
    select(){return this;},
    eq(){return this;},
    async maybeSingle(){reads++;return {data:rows[table],error:null};},
    update(){writes++;throw new Error('unexpected UPDATE');},
    insert(){writes++;throw new Error('unexpected INSERT');}
  };},
  storage:{from(bucket:string){assert(bucket==='parking-private-reports','report storage only');return {
    async download(path:string){reads++;const data=path===canonical?options.stored:undefined;
      return data?{data:{arrayBuffer:async()=>data.slice().buffer},error:null}
        :{data:null,error:{message:'not found'}};},
    upload(){writes++;throw new Error('unexpected UPLOAD');},
    remove(){writes++;throw new Error('unexpected DELETE');}
  };}}
 };
 const render=async()=>{rendered++;if(options.rendererError)throw new Error('OFFICIAL_PDF_IMAGE_HASH_MISMATCH');return pdf('correct');};
 return {client,render,counts:()=>({writes,reads,rendered})};
}
Deno.test('same PDF bytes: read-only inspector confirms 1713MST and never mutates',async()=>{
 const f=fake({stored:pdf('correct')});
 const r=await inspect1713MstOfficialPdf(f.client as never,f.render as never);
 assert(r.binary_comparison==='MATCH','identical');
 assert(r.code==='CANONICAL_BYTES_MATCH','match code');
 assert(r.mode==='READ_ONLY'&&f.counts().writes===0,'no writes');
 assert(f.counts().rendered===1,'render called');
});
Deno.test('different PDF bytes: report inconclusive, never repair or bind',async()=>{
 const f=fake({stored:pdf('different')});
 const r=await inspect1713MstOfficialPdf(f.client as never,f.render as never);
 assert(r.binary_comparison==='NOT_BYTE_IDENTICAL_INCONCLUSIVE','not falsely invalid');
 assert(r.code==='BINARY_DIFFERENCE_REQUIRES_DOCUMENT_REVIEW','document review');
 assert(f.counts().writes===0,'no writes');
});
Deno.test('invalid event snapshot or missing PDF: no renderer and no writes',async()=>{
 for(const config of [{boundaryMismatch:true,stored:pdf('correct')},{stored:undefined}]){
   const f=fake(config);
   const r=await inspect1713MstOfficialPdf(f.client as never,f.render as never);
   assert(r.binary_comparison==='NOT_PERFORMED','nothing rendered');
   assert(f.counts().rendered===0&&f.counts().writes===0,'no side effects');
 }
});
Deno.test('evidence mismatch: fail closed without changes',async()=>{
 const f=fake({stored:pdf('correct'),rendererError:true});
 const r=await inspect1713MstOfficialPdf(f.client as never,f.render as never);
 assert(r.code==='OFFICIAL_PDF_IMAGE_HASH_MISMATCH','no document modification');
 assert(f.counts().writes===0,'no writes');
});

Deno.test('metadata-only mismatch: allows ONLY jsPDF CreationDate and trailer ID',async()=>{
 const example=(date:string,id:string)=>pdf(
   'body=unchanged /CreationDate (D:'+date+
   "+02'00') trailer /ID [<"+id+"><"+id+">]  "
 );
 const a=example('20261217095337','a'.repeat(32));
 const b=example('20261223174705','b'.repeat(32));
 const f=fake({stored:a});
 const r=await inspect1713MstOfficialPdf(f.client as never,
   (async()=>b) as never);
 assert(r.code==='ONLY_VOLATILE_PDF_METADATA_DIFFERS','recognized metadata only');
 assert(r.binary_comparison==='METADATA_ONLY_MATCH','metadata-only result');
 assert(f.counts().writes===0,'no writes');
});

Deno.test('PDF body difference with matching metadata remains inconclusive',async()=>{
 const withBody=(text:string)=>pdf(
   'body='+text.padEnd(12,'_')+
   " /CreationDate (D:20261217095337+02'00') /ID [<"+
   'a'.repeat(32)+'><'+'a'.repeat(32)+'>]'
 );
 const stored=withBody('ORIGINAL');
 const rendered=withBody('MODIFIED');
 const f=fake({stored});
 const r=await inspect1713MstOfficialPdf(f.client as never,
   (async()=>rendered) as never);
 assert(r.code==='BINARY_DIFFERENCE_REQUIRES_DOCUMENT_REVIEW',
   'content must not be hidden by metadata probe');
 assert(r.binary_comparison==='NOT_BYTE_IDENTICAL_INCONCLUSIVE','inconclusive');
 assert(f.counts().writes===0,'no writes');
});

Deno.test('different sizes, missing metadata, and malformed metadata cannot pass',async()=>{
 const valid=pdf(
   "body /CreationDate (D:20261217095337+02'00') /ID [<"+
   'a'.repeat(32)+'><'+'a'.repeat(32)+'>]'
 );
 const cases=[
   pdf('same body but shorter'),
   pdf('body without recognized metadata'),
   pdf("body /CreationDate (D:invalid) /ID [<nothex><nothex>]")
 ];
 for(const candidate of cases){
   const f=fake({stored:valid});
   const r=await inspect1713MstOfficialPdf(f.client as never,
     (async()=>candidate) as never);
   assert(r.binary_comparison==='NOT_BYTE_IDENTICAL_INCONCLUSIVE',
     'must not claim metadata-only');
   assert(f.counts().writes===0,'no writes');
 }
});
