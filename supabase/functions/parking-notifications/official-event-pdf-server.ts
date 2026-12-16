// Pure official-PDF renderer adapter for Deno. No queue, Resend, Cron, SQL
// migrations, browser APIs or implicit sends. Input must be a frozen event
// document, NOT a currently mutable incident record.
import { jsPDF } from 'npm:jspdf@2.5.2';
import '../../../assets/js/admin/incident-pdf-renderer.js';
import { assertOfficialEventDocumentSnapshot } from './official-event-document-contract.ts';
import type { OfficialEventDocumentSnapshot, EvidenceRef } from './official-event-document-contract.ts';

type BlobValue={arrayBuffer:()=>Promise<ArrayBuffer>};
type ImageStorage={storage:{from:(bucket:string)=>{download:(path:string)=>Promise<{data:BlobValue|null;error?:{message?:string}|null}>}}};
type PdfLike={output:(type:'arraybuffer')=>ArrayBuffer};
type PdfConstructor=new(options:Record<string,string>)=>PdfLike;
type Dependencies={
  Pdf?:PdfConstructor;
  render?:(row:Record<string,unknown>,housingLabel:string,options:Record<string,unknown>)=>Promise<PdfLike>;
  generatedAt?:Date;
};
const MAX_IMAGE_BYTES=10*1024*1024;
const MAX_PDF_BYTES=10*1024*1024;
function binaryBase64(bytes:Uint8Array):string{
  let text='';
  for(let i=0;i<bytes.length;i+=8192)
    text+=String.fromCharCode(...bytes.slice(i,i+8192));
  return btoa(text);
}
function madrid(value:unknown):string{
  if(!value)return '—';
  const date=value instanceof Date?value:new Date(String(value));
  if(!Number.isFinite(date.getTime()))return '—';
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
    timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(date).map(part=>[part.type,part.value]));
  return parts.day+'/'+parts.month+'/'+parts.year+' '+parts.hour+':'+parts.minute;
}
function refs(row:Record<string,unknown>):string[]{
  const list=Array.isArray(row.Fotos)?row.Fotos:[];
  return list.map((item:EvidenceRef)=>item.path);
}
function isJpeg(data:Uint8Array):boolean{
  return data.length>3&&data[0]===0xff&&data[1]===0xd8&&data[2]===0xff;
}
function isPng(data:Uint8Array):boolean{
  return data.length>8&&data[0]===137&&data[1]===80&&data[2]===78&&
    data[3]===71&&data[4]===13&&data[5]===10&&data[6]===26&&data[7]===10;
}
async function bytesForPrivateImage(storage:ImageStorage,community:string,ref:EvidenceRef):Promise<string>{
  if(!ref.path.startsWith(community+'/')||ref.path.includes('..'))
    throw new Error('OFFICIAL_PDF_IMAGE_PATH_INVALID');
  const response=await storage.storage.from('parking-private').download(ref.path);
  if(response.error||!response.data)
    throw new Error('OFFICIAL_PDF_IMAGE_MISSING');
  const bytes=new Uint8Array(await response.data.arrayBuffer());
  if(!bytes.length||bytes.length>MAX_IMAGE_BYTES)
    throw new Error('OFFICIAL_PDF_IMAGE_SIZE_INVALID');
  const mime=isJpeg(bytes)?'image/jpeg':isPng(bytes)?'image/png':null;
  // Do not silently drop unsupported formats (e.g. WebP), even if the
  // interactive browser PDF tolerates an unavailable photo.
  if(!mime)throw new Error('OFFICIAL_PDF_IMAGE_FORMAT_UNSUPPORTED');
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const sha=[...digest].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(sha!==ref.sha256.toLowerCase())throw new Error('OFFICIAL_PDF_IMAGE_HASH_MISMATCH');
  return 'data:'+mime+';base64,'+binaryBase64(bytes);
}
export async function renderOfficialEventDocument(
  raw:unknown,storage:ImageStorage,dependencies:Dependencies={}
):Promise<Uint8Array>{
  const snapshot:OfficialEventDocumentSnapshot=assertOfficialEventDocumentSnapshot(raw);
  const caseRow=snapshot.case as unknown as Record<string,unknown>;
  const pictures=new Map<string,string>();
  const allEvidence:EvidenceRef[]=[
    ...snapshot.case.Fotos,
    ...snapshot.case.Seguimientos.flatMap(f=>f.Fotos)
  ];
  // Load and verify all evidence before composing or committing any PDF.
  // Concurrent requests refer to immutable Storage keys; no public URLs.
  for(const image of allEvidence){
    if(!pictures.has(image.path))
      pictures.set(image.path,await bytesForPrivateImage(storage,snapshot.community_id,image));
  }
  const renderer=dependencies.render||
    (globalThis as typeof globalThis & {
      ParkingOfficialRenderer?:(row:Record<string,unknown>,label:string,
        deps:Record<string,unknown>)=>Promise<PdfLike>;
    }).ParkingOfficialRenderer;
  if(typeof renderer!=='function')throw new Error('OFFICIAL_PDF_RENDERER_UNAVAILABLE');
  const Pdf=dependencies.Pdf||jsPDF as unknown as PdfConstructor;
  const sourceTime=dependencies.generatedAt||new Date(snapshot.event_at);
  const pdf=await renderer(caseRow,snapshot.housing_label,{
    JsPDF:Pdf,strictPhotos:true,generatedAt:sourceTime,
    appDisplayName:()=>String((snapshot as unknown as {community_name?:string}).community_name||'Parking Comunidad'),
    shortDateTime:madrid,parkingMadridDateTime:madrid,
    incidentPhotoUrls:refs,
    incidentPdfImage:async(path:string)=>{
      const result=pictures.get(path);
      if(!result)throw new Error('OFFICIAL_PDF_IMAGE_NOT_VERIFIED');
      return result;
    },
    // Important: opening provisional points MUST come from frozen event rules
    // and may not depend on today's active mutable compliance settings.
    parkingComplianceActiveRules:()=>({
      ...(snapshot as unknown as {compliance_rules?:Record<string,unknown>}).compliance_rules
    }),
    parkingScore:()=>{
      const snapshotPoints=(snapshot as unknown as {opening_estimated_points?:number}).opening_estimated_points;
      if(snapshot.event_type==='incident.created'&&!Number.isFinite(snapshotPoints))
        throw new Error('OFFICIAL_PDF_OPENING_POINTS_NOT_FROZEN');
      return {raw:snapshotPoints||0};
    }
  });
  const result=pdf.output('arraybuffer');
  const bytes=new Uint8Array(result);
  const start=new TextDecoder().decode(bytes.slice(0,5));
  const eof=new TextDecoder().decode(bytes.slice(-4096));
  if(bytes.length<100||bytes.length>MAX_PDF_BYTES||start!=='%PDF-'||
     !eof.includes('%%EOF'))
    throw new Error('OFFICIAL_PDF_OUTPUT_INVALID');
  return bytes;
}
