// Autonomous DOCUMENT preparation only. No sending, recovery release, cron
// activation or legacy writes. A frozen v1 snapshot is mandatory: current
// grouped event_snapshot has only summary fields and is intentionally skipped.
import { renderOfficialEventDocument } from './official-event-pdf-server.ts';
type Row=Record<string,any>;
type StorageFile={arrayBuffer:()=>Promise<ArrayBuffer>};
type Db={
  from:(name:string)=>any;
  storage:{from:(bucket:string)=>{download:(path:string)=>Promise<{data:StorageFile|null;error?:{message?:string}|null}>;
    upload:(path:string,bytes:Uint8Array,opts:Record<string,unknown>)=>Promise<{error?:{message?:string}|null}>}};
};
const PATH=/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i;
// Codes only: never return provider messages, image contents or private paths.
export function officialPdfFailureCode(error:unknown):string{
  const match=String(error).match(/OFFICIAL_PDF_[A-Z_]+/);
  const known=new Set([
    'OFFICIAL_PDF_EVENT_BOUNDARY_MISMATCH',
    'OFFICIAL_PDF_OPENING_SCORE_UNFROZEN',
    'OFFICIAL_PDF_CANONICAL_READ_FAILED',
    'OFFICIAL_PDF_CANONICAL_UPLOAD_FAILED',
    'OFFICIAL_PDF_CANONICAL_READBACK_FAILED',
    'OFFICIAL_PDF_CANONICAL_CONFLICT',
    'OFFICIAL_PDF_IMMUTABLE_CONFLICT',
    'OFFICIAL_PDF_IMMUTABLE_UPLOAD_FAILED',
    'OFFICIAL_PDF_IMMUTABLE_READBACK_FAILED',
    'OFFICIAL_PDF_BINDING_CONFLICT',
    'OFFICIAL_PDF_INVALID_INCIDENT_ID',
    'OFFICIAL_PDF_PREPARE_QUEUE_READ_FAILED'
  ]);
  return match && known.has(match[0])?match[0]:'OFFICIAL_PDF_RENDER_OR_STORAGE_FAILED';
}
function expected(row:Row):string{
  return row.community_id+'/incidents/'+row.entity_id+'/' +
    (row.event_type==='incident.created'?'opening-':'closing-')+row.id+'.pdf';
}
export async function prepareGroupedOfficialPdfs(
  service:Db,options:{enabled:boolean;limit?:number;incidentId?:string}={enabled:false}
):Promise<{mode:string;ready:number;blocked:number;existing:number;failureCode?:string}>{
  if(!options.enabled)return {mode:'DISABLED',ready:0,blocked:0,existing:0};
  const target=options.incidentId||'';
  if(target&&!PATH.test(target))throw new Error('OFFICIAL_PDF_INVALID_INCIDENT_ID');
  let builder=service.from('parking_notification_dispatch').select(
    'id,community_id,entity_id,event_type,event_at,event_snapshot,attachment_path,state,origin,release_state')
    .eq('origin','live').in('release_state',['approved','held']);
  builder=target?builder.eq('entity_id',target).eq('event_type','incident.closed')
    .in('state',['pending','sent','failed'])
    :builder.in('state',['pending','sent','failed','obsolete']).in('event_type',['incident.created','incident.closed']);
  const query=await builder
    // Exclude pre-cutover summaries and already linked rows BEFORE limiting
    // the batch, otherwise old pending rows can starve new sealed events.
    .contains('event_snapshot',{official_document:{schema:'parking-official-document-v1'}})
    .is('attachment_path',null)
    .order('created_at',{ascending:true})
    // Scan beyond the first batch; bounded failures cannot starve the next closing.
    .limit(Math.min(300,Math.max(30,(options.limit||10)*10)));
  if(query.error)throw new Error('OFFICIAL_PDF_PREPARE_QUEUE_READ_FAILED');
  let ready=0,blocked=0,existing=0;
  let failureCode:string|undefined=target?'OFFICIAL_PDF_ELIGIBLE_DISPATCH_NOT_FOUND':undefined;
  const noteFailure=(code:string)=>{
    blocked++;
    if(target)failureCode=code;
  };
  const maxReady=Math.min(30,Math.max(1,options.limit||10));
  for(const row of query.data||[]){
    if(ready>=maxReady)break;
    if(!PATH.test(row.id)||!PATH.test(row.community_id)||!PATH.test(row.entity_id)||
       !['incident.created','incident.closed'].includes(row.event_type)||
       row.origin!=='live'||!['approved','held'].includes(row.release_state)||
       (target?!['pending','sent','failed'].includes(row.state):
        row.event_type==='incident.created'?row.state!=='pending':
        !['pending','sent','failed','obsolete'].includes(row.state))){
      noteFailure('OFFICIAL_PDF_ROW_INVALID');continue;
    }
    const document=row.event_snapshot?.official_document;
    // Existing remote producers don't generate this contract yet: never
    // reconstruct from mutable current incidents or manufacture missing facts.
    if(!document||document.schema!=='parking-official-document-v1'){
      noteFailure('OFFICIAL_PDF_SNAPSHOT_MISSING');continue;
    }
    const path=expected(row);
    if(row.attachment_path&&row.attachment_path!==path){
      noteFailure('OFFICIAL_PDF_EVENT_PATH_UNEXPECTED');continue;
    }
    const store=service.storage.from('parking-private-reports');
    const seen=await store.download(path);
    // A previous invocation may have uploaded bytes but failed to bind them.
    // Validate that orphan object against the frozen snapshot and bind it.
    if(!seen.data&&!/not found|404|object not found/i.test(String(seen.error?.message||''))){
      noteFailure('OFFICIAL_PDF_EVENT_READ_FAILED');continue;
    }
    try{
      if(document.community_id!==row.community_id||
         document.entity_id!==row.entity_id||
         document.event_type!==row.event_type||
         !Number.isFinite(Date.parse(document.event_at))||
         Date.parse(document.event_at)!==Date.parse(row.event_at))
        throw new Error('OFFICIAL_PDF_EVENT_BOUNDARY_MISMATCH');
      // Opening snapshots need point calculation sealed at event time.
      if(row.event_type==='incident.created'&&
         !Number.isFinite(document.opening_estimated_points))
        throw new Error('OFFICIAL_PDF_OPENING_SCORE_UNFROZEN');
      const bytes=await renderOfficialEventDocument(document,service);
      if(row.event_type==='incident.closed'){
        // One official report for the owner and mail: make the canonical
        // download path a byte-identical copy of the validated event PDF.
        // Never overwrite an earlier browser-produced report with different
        // bytes. Such a conflict requires explicit document review.
        const canonical=row.community_id+'/incidents/'+row.entity_id+'/informe-oficial.pdf';
        let final=await store.download(canonical);
        if(final.error||!final.data){
          if(!/not found|404|object not found/i.test(String(final.error?.message||'')))
            throw new Error('OFFICIAL_PDF_CANONICAL_READ_FAILED');
          const uploaded=await store.upload(canonical,bytes,{
            upsert:false,contentType:'application/pdf'
          });
          if(uploaded.error&&!/already exists|duplicate|409/i.test(String(uploaded.error.message||'')))
            throw new Error('OFFICIAL_PDF_CANONICAL_UPLOAD_FAILED');
          final=await store.download(canonical);
        }
        if(final.error||!final.data)
          throw new Error('OFFICIAL_PDF_CANONICAL_READBACK_FAILED');
        const finalBytes=new Uint8Array(await final.data.arrayBuffer());
        if(finalBytes.length!==bytes.length||
           !finalBytes.every((value,i)=>value===bytes[i]))
          throw new Error('OFFICIAL_PDF_CANONICAL_CONFLICT');
      }
      if(seen.data){
        const previousBytes=new Uint8Array(await seen.data.arrayBuffer());
        if(previousBytes.length!==bytes.length||
           !previousBytes.every((value,i)=>value===bytes[i]))
          throw new Error('OFFICIAL_PDF_IMMUTABLE_CONFLICT');
        existing++;
      }else{
        const saved=await store.upload(path,bytes,{
          upsert:false,contentType:'application/pdf'
        });
        if(saved.error&&!/already exists|duplicate|409/i.test(String(saved.error.message||'')))
          throw new Error('OFFICIAL_PDF_IMMUTABLE_UPLOAD_FAILED');
      }
      const readback=await store.download(path);
      if(readback.error||!readback.data)
        throw new Error('OFFICIAL_PDF_IMMUTABLE_READBACK_FAILED');
      const finalBytes=new Uint8Array(await readback.data.arrayBuffer());
      // Concurrent writers may have frozen a distinct report. Never send it
      // unless we can confirm it is byte-identical to our validated snapshot.
      if(bytes.length!==finalBytes.length||
         !bytes.every((byte,i)=>byte===finalBytes[i]))
        throw new Error('OFFICIAL_PDF_IMMUTABLE_CONFLICT');
      // This method never changes event state, attempts or release_state.
      const linked=await service.from('parking_notification_dispatch')
        .update({attachment_path:path})
        .eq('id',row.id).eq('state',row.state)
        .eq('origin','live').in('release_state',['approved','held'])
        .is('attachment_path',null).select('id').maybeSingle();
      if(linked.error||!linked.data)
        throw new Error('OFFICIAL_PDF_BINDING_CONFLICT');
      ready++;
    }catch(error){
      // Never promote an incomplete PDF or release a held recovery; keep
      // incident attachment missing for the mail worker to fail closed.
      const code=officialPdfFailureCode(error);
      // Log only a stable code and the dispatch UUID: no PDF bytes or provider details.
      console.warn('Official PDF preparation blocked',row.id,code);
      noteFailure(code);
    }
  }
  return target&&ready===0
    ?{mode:'PREPARE_ONLY',ready,blocked,existing,failureCode}
    :{mode:'PREPARE_ONLY',ready,blocked,existing};
}
