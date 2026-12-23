// F07.1/DOC-01: actual jsPDF renderer + private-storage worker integration.
// Offline fixtures, no real Supabase, providers, email or production secrets.
// This test is intentionally Deno-only because the Edge Function uses npm:jspdf.
import { renderOfficialEventDocument } from '../../supabase/functions/parking-notifications/official-event-pdf-server.ts';
import { prepareGroupedOfficialPdfs } from '../../supabase/functions/parking-notifications/grouped-official-document-preparer.ts';

function assert(condition:boolean,message:string):asserts condition{
  if(!condition)throw new Error(message);
}
function equal<T>(actual:T,expected:T,message:string){
  assert(actual===expected,`${message}: ${String(actual)} != ${String(expected)}`);
}
function u32(number:number):Uint8Array{
  return new Uint8Array([(number>>>24)&255,(number>>>16)&255,(number>>>8)&255,number&255]);
}
function concat(...arrays:Uint8Array[]):Uint8Array{
  const result=new Uint8Array(arrays.reduce((n,x)=>n+x.length,0));
  let offset=0;
  for(const item of arrays){result.set(item,offset);offset+=item.length;}
  return result;
}
function crc32(bytes:Uint8Array):number{
  let crc=0xffffffff;
  for(const byte of bytes){
    crc^=byte;
    for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  return (crc^0xffffffff)>>>0;
}
function chunk(kind:string,data:Uint8Array):Uint8Array{
  const key=new TextEncoder().encode(kind);
  const payload=concat(key,data);
  return concat(u32(data.length),payload,u32(crc32(payload)));
}
async function onePixelPng():Promise<Uint8Array>{
  // Real, CRC-correct 1x1 PNG: filter 0, RGB(31,103,84).
  const compression=new CompressionStream('deflate');
  const writer=compression.writable.getWriter();
  // Consume the readable side BEFORE awaiting writer.write/close. Otherwise
  // Web Streams backpressure may leave the test with an unresolved promise.
  const readPromise=new Response(compression.readable).arrayBuffer();
  await writer.write(new Uint8Array([0,31,103,84]));
  await writer.close();
  const packed=new Uint8Array(await readPromise);
  return concat(
    new Uint8Array([137,80,78,71,13,10,26,10]),
    chunk('IHDR',concat(u32(1),u32(1),new Uint8Array([8,2,0,0,0]))),
    chunk('IDAT',packed),
    chunk('IEND',new Uint8Array())
  );
}
async function sha256(bytes:Uint8Array):Promise<string>{
  const exact=new ArrayBuffer(bytes.byteLength);
  new Uint8Array(exact).set(bytes);
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',exact));
  return [...hash].map(n=>n.toString(16).padStart(2,'0')).join('');
}
const community='11111111-1111-4111-8111-111111111111';
const incident='22222222-2222-4222-8222-222222222222';
const dispatch='33333333-3333-4333-8333-333333333333';
const eventAt='2026-12-23T12:05:00.000Z';
const imagePath=community+'/pending/evidence.png';
const pdfPath=community+'/incidents/'+incident+'/closing-'+dispatch+'.pdf';
const canonicalPath=community+'/incidents/'+incident+'/informe-oficial.pdf';

function closedDocument(imageHash:string){
  return {
    schema:'parking-official-document-v1',
    community_id:community,entity_id:incident,
    event_type:'incident.closed',event_at:eventAt,
    community_name:'Comunidad de prueba',
    housing_label:'Bloque 1, planta 2, apartamento A',
    opening_estimated_points:3,
    case:{
      ID_Incidencia:incident,Estado:'Cerrada',
      FechaHora:'2026-12-23T12:00:00.000Z',
      FechaCierre:eventAt,
      MatriculaObservada:'F072QR',
      MatriculaInfraccion:'F072QR',
      Tipo:'QR no disponible',
      Descripcion:'Prueba de cierre automático sin datos personales',
      Bloque:'1',Planta:'2',Apartamento:'A',
      AccionCierre:'Regularización',
      ComentarioCierre:'Cierre automático tras QR autorizado de CONTROL',
      CompliancePoints:0,ComplianceOutcome:'Registrado',
      Fotos:[{path:imagePath,sha256:imageHash}],
      Seguimientos:[]
    }
  };
}
function validatePdf(bytes:Uint8Array){
  const first=new TextDecoder().decode(bytes.slice(0,8));
  const tail=new TextDecoder().decode(bytes.slice(-1024));
  assert(first.startsWith('%PDF-'),'real jsPDF output starts with PDF header');
  assert(tail.includes('%%EOF'),'real jsPDF output ends with EOF');
  assert(bytes.length>1000,'real jsPDF output has nontrivial page content');
}
function fixture(document:Record<string,unknown>,image:Uint8Array){
  const files=new Map<string,Uint8Array>([[imagePath,image]]);
  const row:Record<string,unknown>={
    id:dispatch,community_id:community,entity_id:incident,
    event_type:'incident.closed',event_at:eventAt,
    origin:'live',release_state:'held',state:'pending',
    attachment_path:null,event_snapshot:{official_document:document},
    created_at:eventAt
  };
  let links=0;
  let mailCalls=0;
  const service={
    from(table:string){
      equal(table,'parking_notification_dispatch','only dispatch table used');
      const predicates:Array<(v:Record<string,unknown>)=>boolean>=[];
      let mode:'read'|'update'='read';
      let patch:Record<string,unknown>={};
      return {
        select(){return this;},
        eq(key:string,value:unknown){predicates.push(v=>v[key]===value);return this;},
        in(key:string,values:unknown[]){predicates.push(v=>values.includes(v[key]));return this;},
        contains(key:string,value:{official_document:{schema:string}}){
          predicates.push(v=>(v.event_snapshot as {official_document:{schema:string}})?.official_document?.schema===value.official_document.schema);
          return this;
        },
        is(key:string,value:unknown){predicates.push(v=>v[key]===value);return this;},
        order(){return this;},
        limit(){return this;},
        update(value:Record<string,unknown>){mode='update';patch=value;return this;},
        async maybeSingle(){
          if(mode!=='update'||!predicates.every(test=>test(row)))return {data:null,error:{message:'conflict'}};
          Object.assign(row,patch);links++;
          return {data:{id:dispatch},error:null};
        },
        then(resolve:(value:{data:Record<string,unknown>[];error:null})=>void){
          resolve({data:predicates.every(test=>test(row))?[row]:[],error:null});
        }
      };
    },
    storage:{from(bucket:string){
      assert(['parking-private','parking-private-reports'].includes(bucket),'only private storage');
      return {
        async download(path:string){
          const bytes=files.get(path);
          return bytes?{data:{arrayBuffer:async()=>bytes.slice().buffer},error:null}
            :{data:null,error:{message:'not found'}};
        },
        async upload(path:string,bytes:Uint8Array,opts:{upsert:boolean;contentType:string}){
          equal(bucket,'parking-private-reports','PDFs stored privately');
          equal(opts.upsert,false,'official PDF may not overwrite');
          if(files.has(path))return {error:{message:'already exists'}};
          files.set(path,bytes.slice());
          return {error:null};
        }
      };
    }}
  };
  return {service,row,files,get:()=>({links,mailCalls})};
}

Deno.test('actual jsPDF creates a complete closed official PDF with SHA-verifiable evidence',async()=>{
  try {
  const png=await onePixelPng();
  const hash=await sha256(png);
  const doc=closedDocument(hash);
  const f=fixture(doc,png);
  const pdf=await renderOfficialEventDocument(doc,f.service as unknown as Parameters<typeof renderOfficialEventDocument>[1]);
  validatePdf(pdf);
  assert(pdf.length>3000,'PDF contains real incident layout and evidence');
  } catch(e) {
    console.error('F07_ROOT_CAUSE:',e instanceof Error?e.stack:String(e));
    Deno.writeTextFileSync('f07-real-root.txt',e instanceof Error?(e.stack||e.message):String(e));
    throw e;
  }
});

Deno.test('real renderer and preparer store byte-identical private canonical and event PDFs; held email unchanged',async()=>{
  const png=await onePixelPng();
  const doc=closedDocument(await sha256(png));
  const f=fixture(doc,png);
  const result=await prepareGroupedOfficialPdfs(f.service as unknown as Parameters<typeof prepareGroupedOfficialPdfs>[0],{enabled:true,limit:1,incidentId:incident});
  equal(result.ready,1,'real PDF prepared');
  equal(result.blocked,0,'no failed event');
  const canonical=f.files.get(canonicalPath);
  const event=f.files.get(pdfPath);
  assert(canonical!==undefined,'canonical PDF exists');
  assert(event!==undefined,'immutable event PDF exists');
  validatePdf(event);
  equal(event.length,canonical.length,'PDF bytes same length');
  assert(event.every((b,i)=>b===canonical[i]),'both PDF files are byte-identical');
  equal(f.row.attachment_path,pdfPath,'event bound to immutable report');
  equal(f.row.state,'pending','mail state unchanged');
  equal(f.row.release_state,'held','mail held, no release');
  equal(f.get().links,1,'one immutable attachment linkage');
  equal(f.get().mailCalls,0,'no emails sent');
});

Deno.test('tampered photographic bytes fail closed: no official PDF, link or email',async()=>{
  const png=await onePixelPng();
  const doc=closedDocument('f'.repeat(64));
  const f=fixture(doc,png);
  const result=await prepareGroupedOfficialPdfs(f.service as unknown as Parameters<typeof prepareGroupedOfficialPdfs>[0],{enabled:true,limit:1,incidentId:incident});
  equal(result.ready,0,'tampered evidence never creates PDF');
  equal(result.blocked,1,'tampered evidence blocks prepare');
  assert(!f.files.has(pdfPath)&&!f.files.has(canonicalPath),'no PDF uploaded');
  equal(f.get().links,0,'no attachment linked');
  equal(f.row.state,'pending','mail stays unchanged');
  equal(f.row.release_state,'held','release remains held');
});
