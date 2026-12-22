// GROUPED dispatch only: one provider request per event, no legacy outbox sends.
// Every send requires three independent gates: kill switch OFF, explicit grouped
// opt-in ON, and a valid UTC quarantine cutoff. No provider retry on ambiguity.
import {makeGroupedEmail,resolveGroupedRecipients} from './grouped-mail.ts';
import {resolveIncidentEmailFields} from './incident-email-fields.ts';
import {incidentDispatchConsistency} from './incident-dispatch-consistency.ts';
import {resolveRequestEmailFields} from './request-email-fields.ts';
import {sendViaResend} from './resend-mail.ts';
import type {ResendMail,ResendConfig} from './resend-mail.ts';
import {ResendDefinitelyRejectedError} from './resend-mail.ts';
import type {QuotaBudget} from './resend-quota.ts';

type Row=Record<string,any>;
export type GroupedWorkerSettings={
  disabled:boolean; enabled:boolean; dryRun:boolean;
  cutoff:string|null;resend:ResendConfig;
  designatedAdminEmail?:string|null;
  approvedDispatchIds?:string|null;
  // Deliberately separate from the reviewed ID-list release lane.
  newEventsEnabled?:boolean;
  newEventsCutoff?:string|null;
  weeklyAutoEnabled?:boolean;
  // OFF by default, even with other grouped operational mail enabled.
  dwellingAssignedEmailEnabled?:boolean;
  // Dedicated future-only F11.3 selection; excludes all other event types.
  dwellingAutoOnly?:boolean;
  // Separate, opt-in lane for exact reviewed open incident IDs only.
  // Never uses the automatic future-event selection or the broad manual lane.
  reviewedOpenIncidentOrigin?:'live'|'recovery'|'reviewed_open'|'reviewed_correction'|null;
  reviewedOpenIncidentOnly?:boolean; // mandatory for this dedicated lane
  // Dedicated persistent auto-drain for previously approved open historical events.
  reviewedOpenAutoDrain?:boolean;
  reviewedOpenAutoCommunityId?:string|null;
  quotaBudget?:QuotaBudget;
  requireQuotaForAutomatic?:boolean;
};
export type GroupedWorkerDependencies={
  send:(mail:ResendMail,env:ResendConfig)=>Promise<string>;
};
const depsDefault:GroupedWorkerDependencies={send:sendViaResend};
const bucket='parking-private-reports';
const RE=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const NEW_EVENT_TYPES=['incident.created','incident.closed','request.created','request.resolved'];
function dispatchErrorMessage(error:unknown):string{
  if(error instanceof Error)return error.message;
  if(error&&typeof error==='object'){
    const details=error as Record<string,unknown>;
    const code=typeof details.code==='string'?details.code:'';
    const message=typeof details.message==='string'?details.message:'';
    if(message)return (code?code+': ':'')+message;
  }
  return String(error);
}
function read<T>(result:{data:T|null;error:any},label:string):T{
  if(result.error)throw new Error(label+': '+String(result.error.message||result.error));
  return result.data as T;
}
export function validGroupedCutoff(cutoff:string|null):cutoff is string{
  if(!cutoff||!RE.test(cutoff))return false;
  const n=Date.parse(cutoff);
  return Number.isFinite(n)&&new Date(n).toISOString()===cutoff;
}
// Fail closed unless the exact previously reviewed dispatch IDs are supplied.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function releaseIds(raw:string|null|undefined):string[]{
  const parts=String(raw||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(!parts.length||parts.length>100||parts.some(x=>!UUID.test(x))||
     new Set(parts.map(x=>x.toLowerCase())).size!==parts.length)return [];
  return parts;
}
function mime(bytes:Uint8Array):'image/jpeg'|'image/png'{
  if(bytes.length>10&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff)
    return 'image/jpeg';
  if(bytes.length>10&&[137,80,78,71,13,10,26,10].every((x,i)=>bytes[i]===x))
    return 'image/png';
  throw new Error('INCIDENT_PHOTO_EMAIL_FORMAT_UNSUPPORTED: use original JPEG/PNG only');
}
function photoFilename(reason:unknown,contentType:string):string{
  const title=String(reason||'Incidencia').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,80)||'Incidencia';
  return 'Incidencia_'+title+(contentType==='image/png'?'.png':'.jpg');
}
export async function incidentPhoto(service:any,row:Row,incident:Row):Promise<ResendMail['attachments']>{
  const original=String(incident.photo_url||'');
  if(!original.startsWith('storage:'))throw new Error('INCIDENT_PRIMARY_PHOTO_MISSING');
  const path=original.slice('storage:'.length);
  if(!path.startsWith(row.community_id+'/pending/')||path.includes('..'))
    throw new Error('INCIDENT_PRIMARY_PHOTO_OUT_OF_SCOPE');
  const files=read<Row[]>(await service.from('file_objects')
    .select('object_path,created_at,sha256')
    .eq('community_id',row.community_id).eq('incident_id',row.entity_id)
    .is('followup_id',null).eq('bucket_id','parking-private')
    .eq('object_path',path).limit(2),'historical primary photo')||[];
  if(files.length!==1)throw new Error('INCIDENT_PRIMARY_PHOTO_NOT_REGISTERED');
  const when=Date.parse(String(files[0].created_at||''));
  const event=Date.parse(String(row.event_type==='incident.dwelling_assigned'
    ?row.event_snapshot?.original_created_at:row.event_at||''));
  if(!Number.isFinite(when)||!Number.isFinite(event)||when<event-60000||when>event+1200000)
    throw new Error('INCIDENT_PRIMARY_PHOTO_OUTSIDE_EVENT');
  const image=await service.storage.from('parking-private').download(path);
  if(image.error||!image.data)throw new Error('INCIDENT_PRIMARY_PHOTO_UNAVAILABLE');
  const bytes=new Uint8Array(await image.data.arrayBuffer());
  if(bytes.length<16||bytes.length>5*1024*1024)throw new Error('INCIDENT_PRIMARY_PHOTO_SIZE_INVALID');
  const contentType=mime(bytes);
  const digest=String(files[0].sha256||'').toLowerCase();
  if(digest){
    if(!/^[a-f0-9]{64}$/.test(digest))throw new Error('INCIDENT_PRIMARY_PHOTO_DIGEST_INVALID');
    const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))
      .map(x=>x.toString(16).padStart(2,'0')).join('');
    if(actual!==digest)throw new Error('INCIDENT_PRIMARY_PHOTO_DIGEST_MISMATCH');
  }
  return [{filename:photoFilename(row.type_label,contentType),
    content:b64(bytes),content_id:'incident-photo',content_type:contentType}];
}
function expectedPath(row:Row):string{
  if(row.event_type==='incident.created'||row.event_type==='incident.closed')
    return row.community_id+'/incidents/'+row.entity_id+'/'+
      (row.event_type==='incident.created'?'opening-':'closing-')+row.id+'.pdf';
  if(row.event_type==='weekly.report'){
    const period=String(row.period_start||'');
    const base=row.community_id+'/'+period+'/';
    const original=base+'Informe_Incidencias_'+period+'.xlsx';
    const path=String(row.attachment_path||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(period)||
      (path!==original&&!new RegExp('^'+row.community_id+'/'+period+
         '/versions/[0-9a-f-]{36}/informe\\.xlsx$','i').test(path)))
      throw new Error('Invalid immutable weekly workbook path');
    return path;
  }
  if(row.attachment_path)throw new Error('Unexpected request attachment');
  return '';
}
function checked(bytes:Uint8Array,kind:'pdf'|'xlsx'):void{
  if(bytes.length<10||bytes.length>12*1024*1024)throw new Error('Attachment size invalid');
  if(kind==='pdf'){
    if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-'||
       !new TextDecoder().decode(bytes.slice(-1024)).includes('%%EOF'))
      throw new Error('Invalid immutable PDF');
    // Prior worker versions wrote a short ASCII one-page document at the
    // same event path. Never treat that obsolete fallback as an official PDF.
    if(new TextDecoder().decode(bytes.slice(0,80)).includes('%Parking Comunidad'))
      throw new Error('LEGACY_REDUCED_PDF_FORBIDDEN: official document required');
  }else if(bytes[0]!==0x50||bytes[1]!==0x4b||bytes[2]!==0x03||bytes[3]!==0x04)
    throw new Error('Invalid XLSX container');
}
function b64(bytes:Uint8Array):string{
  let result='';
  for(let i=0;i<bytes.length;i+=8192)
    result+=String.fromCharCode(...bytes.slice(i,i+8192));
  return btoa(result);
}
export async function eventMembers(service:any,communityId:string){
  const members=read<Row[]>(await service.from('community_members')
    .select('user_id,community_id,state,roles').eq('community_id',communityId),'members')||[];
  const ids=[...new Set(members.map(x=>x.user_id))];
  if(!ids.length)throw new Error('No community memberships');
  const profiles=read<Row[]>(await service.from('profiles')
    .select('user_id,email,state').in('user_id',ids),'profiles')||[];
  const p=new Map(profiles.map(x=>[x.user_id,x]));
  return members.map(m=>({
    user_id:m.user_id,community_id:m.community_id,
    email:String(p.get(m.user_id)?.email||''),
    membership_state:String(m.state),profile_state:String(p.get(m.user_id)?.state||''),
    roles:Array.isArray(m.roles)?m.roles:[]
  }));
}
async function verifyCase(service:any,row:Row):Promise<Row|null>{
  if(row.event_type==='weekly.report')return {id:row.entity_id,community_id:row.community_id};
  const table=row.event_type.startsWith('incident.')?'incidents':'requests';
  const columns=table==='incidents'?'id,community_id,state,created_at,photo_url,type,observed_plate,infraction_plate,merged_into_incident_id,responsible_at_event_user_id,dwelling_id,dwelling_attributed_manually':
    'id,community_id,state,created_at';
  return read<Row|null>(await service.from(table).select(columns)
    .eq('community_id',row.community_id).eq('id',row.entity_id).maybeSingle(),'case existence');
}
// Historical recovery is strictly bounded and open-only, regardless of the
// later date when a held dispatch is manually approved.
const RECOVERY_START='2026-12-06T23:00:00.000Z'; // 7 Dec 00:00 Madrid
const RECOVERY_END='2026-12-08T19:27:09.000Z';
function recoveryStillEligible(row:Row,incident:Row|null):boolean{
  if(row.origin!=='recovery')return true;
  if(row.event_type!=='incident.created'||!incident||incident.state!=='Abierta')return false;
  const when=Date.parse(String(incident.created_at||''));
  return Number.isFinite(when)&&when>=Date.parse(RECOVERY_START)&&when<Date.parse(RECOVERY_END);
}
async function correctionSourceValid(service:any,row:Row,incident:Row|null):Promise<boolean>{
  if(row.event_type!=='incident.corrected')return true;
  if(row.origin!=='reviewed_correction'||!incident||
     row.event_snapshot?.review_source!=='current_open_correction'||
     !UUID.test(String(row.event_snapshot?.supersedes_dispatch_id||''))||
     row.owner_user_id!==incident.responsible_at_event_user_id)
    return false;
  const source=read<Row|null>(await service.from('parking_notification_dispatch')
    .select('id,entity_id,community_id,event_type,origin,state,release_state,owner_user_id,event_at,type_label,event_snapshot,sent_at,provider_message_id,last_error')
    .eq('id',row.event_snapshot.supersedes_dispatch_id)
    .eq('community_id',row.community_id).eq('entity_id',row.entity_id)
    .eq('event_type','incident.created').eq('origin','live').maybeSingle(),
    'correction source');
  const stale=source&&/^INCIDENT_(TYPE|OBSERVED_PLATE|INFRACTION_PLATE)_CHANGED$/.test(
    String(incidentDispatchConsistency(source,incident).reason||''));
  return Boolean(source&&source.state==='obsolete'&&source.release_state==='approved'&&
    source.last_error==='SUPERSEDED_BY_REVIEWED_CORRECTION'&&
    source.sent_at==null&&source.provider_message_id==null&&
    source.owner_user_id===row.owner_user_id&&
    Date.parse(String(source.event_at))===Date.parse(String(row.event_at))&&stale);
}
async function assignmentOwnerStillEligible(service:any,row:Row,incident:Row|null,
  members:Awaited<ReturnType<typeof eventMembers>>):Promise<boolean>{
  if(row.event_type!=='incident.dwelling_assigned')return true;
  const snapshot=row.event_snapshot;
  if(!incident||!snapshot||!row.owner_user_id||
     incident.dwelling_id!==snapshot.dwelling_id||
     incident.dwelling_attributed_manually!==true||
     snapshot.assigned_owner_user_id!==row.owner_user_id)return false;
  const owner=members.find(m=>m.user_id===row.owner_user_id&&
    m.community_id===row.community_id&&m.profile_state==='Activo'&&
    m.membership_state==='Activo'&&Array.isArray(m.roles)&&
    m.roles.includes('PROPIETARIO')&&
    /^[^\s@,;<>\r\n]+@[^\s@,;<>\r\n]+\.[^\s@,;<>\r\n]+$/.test(String(m.email||'')));
  if(!owner)return false;
  const homes=read<Row[]>(await service.from('dwellings')
    .select('id,community_id,responsible_user_id')
    .eq('community_id',row.community_id).eq('id',snapshot.dwelling_id).limit(2),
    'F11.3 current dwelling ownership')||[];
  return homes.length===1&&homes[0].responsible_user_id===row.owner_user_id;
}
async function legacyAlreadySent(service:any,row:Row):Promise<boolean>{
  if(!['incident.created','incident.corrected'].includes(row.event_type))return false;
  const result=await service.from('parking_notification_outbox').select('id')
    .eq('community_id',row.community_id).eq('event_type','incident.created')
    .eq('entity_id',row.entity_id).eq('state','sent').limit(1);
  return (read<Row[]>(result,'legacy audit')||[]).length>0;
}
async function artifact(service:any,row:Row){
  const path=expectedPath(row);
  if(!path)return [];
  if(row.attachment_path && row.attachment_path!==path)
    throw new Error('Attachment path does not match immutable grouped event');
  if(row.event_type.startsWith('incident.') &&
     (!row.event_snapshot||typeof row.event_snapshot!=='object'||
       Array.isArray(row.event_snapshot)))
    throw new Error('Missing immutable incident event snapshot');
  const storage=service.storage.from(bucket);
  let uploaded=await storage.download(path);
  if(uploaded.error||!uploaded.data){
    const reason=String(uploaded.error?.message||'');
    if(!/not found|404|object not found/i.test(reason))
      throw new Error('Unable to verify private attachment before upload');
    if(row.event_type==='weekly.report')
      throw new Error('Weekly report attachment missing');
    if(row.event_type==='incident.created')
      throw new Error('OFFICIAL_OPENING_PDF_REQUIRED: official event PDF absent; no email may be sent');
    if(row.event_type!=='incident.closed')
      throw new Error('Unexpected attachment type');
    const canonical=row.community_id+'/incidents/'+row.entity_id+'/informe-oficial.pdf';
    const source=await storage.download(canonical);
    if(source.error||!source.data)
      throw new Error('OFFICIAL_CLOSING_PDF_REQUIRED: canonical final PDF absent');
    const original=new Uint8Array(await source.data.arrayBuffer());
    checked(original,'pdf');
    const stored=await storage.upload(path,original,{
      upsert:false,contentType:'application/pdf'
    });
    if(stored.error&&!/already exists|duplicate|409/i.test(String(stored.error.message||'')))
      throw new Error('Unable to store immutable official closing PDF');
    uploaded=await storage.download(path);
    if(uploaded.error||!uploaded.data)
      throw new Error('Immutable official closing PDF readback failed');
  }
  const bytes=new Uint8Array(await uploaded.data.arrayBuffer());
  const kind=row.event_type==='weekly.report'?'xlsx':'pdf';
  checked(bytes,kind);
  if(!row.attachment_path){
    const changed=await service.from('parking_notification_dispatch').update({
      attachment_path:path
    }).eq('id',row.id).eq('state','sending').select('id').maybeSingle();
    if(changed.error||!changed.data)throw new Error('Could not bind immutable event PDF');
  }
  return [{filename:kind==='xlsx'?'Informe_semanal.xlsx':'Informe_incidencia.pdf',content:b64(bytes)}];
}
export async function processGroupedDispatch(
  service:any,appUrl:string,settings:GroupedWorkerSettings,
  injected:GroupedWorkerDependencies=depsDefault,limit=20
){
  if(settings.disabled)return {mode:'MANUAL_ONLY',sent:0,failed:0,blocked:0};
  if(!settings.enabled)return {mode:'GROUPED_NOT_ENABLED',sent:0,failed:0,blocked:0};
  if(!validGroupedCutoff(settings.cutoff))
    return {mode:'HISTORICAL_ISOLATION_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  const cutoff=settings.cutoff;
  // Automatic dispatches require an independent explicit UTC release boundary.
  // Never reuse the historical legacy cutoff as an automatic release date.
  const dwellingOnly=settings.dwellingAutoOnly===true;
  if(dwellingOnly&&(settings.newEventsEnabled===true||
      settings.dwellingAssignedEmailEnabled!==true))
    return {mode:'F11_3_AUTO_ISOLATION_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  const auto=settings.newEventsEnabled===true||dwellingOnly;
  const newCutoff=settings.newEventsCutoff||null;
  if(auto&&(!validGroupedCutoff(newCutoff)||Date.parse(newCutoff)<=Date.parse(cutoff)))
    return {mode:'NEW_EVENTS_CUTOFF_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  // Backlog is NOT the historic automatic lane. It requires a different, explicit
  // origin plus an exact reviewed dispatch allowlist, and can never include
  // requests, closures, already-sent items, or newly-generated events.
  const reviewed=settings.reviewedOpenIncidentOrigin??null;
  const isReviewed=settings.reviewedOpenIncidentOnly===true;
  const autoReviewed=isReviewed&&reviewed==='reviewed_open'&&
    settings.reviewedOpenAutoDrain===true;
  if(settings.reviewedOpenAutoDrain===true&&
     (!autoReviewed||!UUID.test(String(settings.reviewedOpenAutoCommunityId||''))))
    return {mode:'REVIEWED_AUTO_DRAIN_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  if((auto||autoReviewed)&&settings.requireQuotaForAutomatic===true&&!settings.quotaBudget)
    return {mode:'RESEND_QUOTA_GUARD_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  // Do not silently fall through to the broader manual lane when the backlog
  // gate is enabled but the origin secret is absent, blank or malformed.
  if((isReviewed&&reviewed!=='live'&&reviewed!=='recovery'&&reviewed!=='reviewed_open'&&reviewed!=='reviewed_correction')||
     (!isReviewed&&reviewed!==null))
    return {mode:'REVIEWED_BACKLOG_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  if(isReviewed&&(auto||!validGroupedCutoff(newCutoff)||
      Date.parse(newCutoff)<=Date.parse(cutoff)))
    return {mode:'REVIEWED_BACKLOG_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  const liveCutoff=auto?(newCutoff as string):cutoff;
  const types=dwellingOnly?['incident.dwelling_assigned']:[
    ...NEW_EVENT_TYPES,
    ...(settings.dwellingAssignedEmailEnabled===true?['incident.dwelling_assigned']:[]),
    ...(settings.weeklyAutoEnabled===true?['weekly.report']:[])
  ];
  const ids=auto?[]:releaseIds(settings.approvedDispatchIds);
  if(!auto&&!autoReviewed&&!ids.length)return {mode:isReviewed?'REVIEWED_BACKLOG_IDS_MISSING':'GROUPED_BATCH_NOT_CONFIGURED',sent:0,failed:0,blocked:0};
  const selectedOrigin=reviewed||'live';
  // Future automatic: only new LIVE approved pending events.
  // Reviewed historical LIVE: older than new cutoff, newer than legacy cutoff.
  // Reviewed recovery: Dec 7-8, approved individually.
  // Reviewed_open: pre-Dec 7 ONLY, exact-ID historical current-OPEN notification;
  // reviewed_correction: separately held event with frozen CURRENT corrected identity
  // and a retired original opening. Neither is eligible for automatic selection.
  // HELD rows never enter any send query.
  let selection=service.from('parking_notification_dispatch').select('*')
    .eq('origin',selectedOrigin).eq('release_state','approved');
  if(auto)selection=selection.in('state',['pending']).in('event_type',types)
    .gte('created_at',liveCutoff).gte('event_at',liveCutoff);
  else if(isReviewed){
    if(autoReviewed)selection=selection.eq('community_id',settings.reviewedOpenAutoCommunityId);
    else selection=selection.in('id',ids);
    selection=selection.eq('event_type',reviewed==='reviewed_correction'?'incident.corrected':'incident.created')
      .eq('state','pending').gte('created_at',cutoff);
    if(reviewed!=='reviewed_open'&&reviewed!=='reviewed_correction')
      selection=selection.lt('created_at',newCutoff as string);
    selection=reviewed==='recovery'
      ?selection.gte('event_at',RECOVERY_START).lt('event_at',RECOVERY_END)
      :reviewed==='reviewed_open'
        ?selection.lt('event_at',RECOVERY_START)
          .contains('event_snapshot',{review_source:'current_open_reconciliation'})
        :reviewed==='reviewed_correction'
          ?selection.gte('event_at',cutoff)
            .contains('event_snapshot',{review_source:'current_open_correction'})
          :selection.gte('event_at',cutoff).lt('event_at',newCutoff as string);
  }else selection=selection.in('id',ids).in('state',['pending','failed','sending'])
    .gte('created_at',cutoff);
  const rows=read<Row[]>(await selection.order('created_at',{ascending:true}).limit(100),'grouped queue')||[];
  if(settings.dryRun)return {mode:isReviewed?'DRY_RUN_REVIEWED_BACKLOG':auto?'DRY_RUN_NEW_EVENTS':'DRY_RUN',
    sent:0,failed:0,blocked:rows.length};
  let sent=0,failed=0,blocked=0,quotaDeferred=0;
  for(const row of rows){
    if(sent+failed>=limit)break;
    // Manual ID lists cannot bypass the independent F11.3 mail switch.
    if(row.event_type==='incident.dwelling_assigned'&&
       settings.dwellingAssignedEmailEnabled!==true){blocked++;continue;}
    const eventTime=Date.parse(String(row.event_at||''));
    const createdTime=Date.parse(String(row.created_at||''));
    const reviewedStart=reviewed==='recovery'?RECOVERY_START:
      reviewed==='reviewed_open'?null:cutoff;
    const reviewedEnd=reviewed==='recovery'?RECOVERY_END:
      reviewed==='reviewed_open'?RECOVERY_START:
      reviewed==='reviewed_correction'?null:(newCutoff as string);
    if(!Number.isFinite(createdTime)||createdTime<Date.parse(liveCutoff)||
       row.release_state!=='approved'||row.origin!==selectedOrigin||
       (auto&&(row.state!=='pending'||!types.includes(row.event_type)||
          !Number.isFinite(eventTime)||eventTime<Date.parse(liveCutoff)))||
       (isReviewed&&(row.event_type!==(reviewed==='reviewed_correction'?'incident.corrected':'incident.created')||
          row.state!=='pending'||
          (reviewed!=='reviewed_open'&&reviewed!=='reviewed_correction'&&
            createdTime>=Date.parse(newCutoff as string))||
          !Number.isFinite(eventTime)||
          (reviewedStart!==null&&eventTime<Date.parse(reviewedStart))||
          (reviewedEnd!==null&&eventTime>=Date.parse(reviewedEnd))||
          (reviewed==='reviewed_open'&&
            row.event_snapshot?.review_source!=='current_open_reconciliation')||
          (reviewed==='reviewed_correction'&&
            row.event_snapshot?.review_source!=='current_open_correction')))){
      blocked++;continue;
    }
    const now=Date.now();
    if(row.next_attempt_at&&Date.parse(row.next_attempt_at)>now)continue;
    if(row.state==='sending'&&row.locked_until&&Date.parse(row.locked_until)>now)continue;
    let claimQuery=service.from('parking_notification_dispatch').update({
      state:'sending',locked_until:new Date(now+120000).toISOString(),
      attempts:row.attempts+1
    }).eq('id',row.id).eq('state',row.state).eq('attempts',row.attempts)
      .eq('origin',selectedOrigin).eq('release_state','approved').gte('created_at',liveCutoff);
    if(auto)claimQuery=claimQuery.in('event_type',types).gte('event_at',liveCutoff);
    if(isReviewed){
      if(autoReviewed)claimQuery=claimQuery.eq('community_id',settings.reviewedOpenAutoCommunityId);
      claimQuery=claimQuery.eq('event_type',
        reviewed==='reviewed_correction'?'incident.corrected':'incident.created');
      if(reviewed!=='reviewed_open'&&reviewed!=='reviewed_correction')
        claimQuery=claimQuery.lt('created_at',newCutoff as string);
      if(reviewed!=='reviewed_open')
        claimQuery=claimQuery.gte('event_at',reviewed==='recovery'?RECOVERY_START:cutoff);
      if(reviewed!=='reviewed_correction')
        claimQuery=claimQuery.lt('event_at',reviewed==='recovery'?RECOVERY_END:
          reviewed==='reviewed_open'?RECOVERY_START:(newCutoff as string));
      if(reviewed==='reviewed_open')
        claimQuery=claimQuery.contains('event_snapshot',{review_source:'current_open_reconciliation'});
      if(reviewed==='reviewed_correction')
        claimQuery=claimQuery.contains('event_snapshot',{review_source:'current_open_correction'});
    }
    const claim=await claimQuery.select('id').maybeSingle();
    if(claim.error||!claim.data)continue;
    let sendAttempted=false;
    try{
      const caseRow=await verifyCase(service,row);
      if(isReviewed&&(!caseRow||!Number.isFinite(Date.parse(String(caseRow.created_at||'')))||
          Date.parse(String(caseRow.created_at))!==Date.parse(String(row.event_at))))
        throw new Error('REVIEWED_OPEN_INCIDENT_TIMESTAMP_MISMATCH');
      const consistency=incidentDispatchConsistency(row,caseRow);
      if(!consistency.consistent){
        const retired=await service.from('parking_notification_dispatch').update({
          state:'obsolete',locked_until:null,last_error:'STALE_INCIDENT_EVENT: '+consistency.reason
        }).eq('id',row.id).eq('state','sending');
        if(retired.error)throw retired.error;
        blocked++;continue;
      }
      if(!caseRow||!recoveryStillEligible(row,caseRow)||
          !await correctionSourceValid(service,row,caseRow)||
          await legacyAlreadySent(service,row)||
          (['incident.created','incident.corrected'].includes(row.event_type)&&caseRow.state!=='Abierta')){
        if(row.event_type==='incident.created'||row.event_type==='incident.corrected'){
          const result=await service.from('parking_notification_dispatch').update({
            state:'obsolete',locked_until:null,
            last_error:'Case missing, incident already closed, or historic notice already sent'
          }).eq('id',row.id).eq('state','sending');
          if(result.error)throw result.error;
          blocked++;continue;
        }
        throw new Error('Case not found for closure or resolution notice');
      }
      const members=await eventMembers(service,row.community_id);
      if(!await assignmentOwnerStillEligible(service,row,caseRow,members)){
        const held=await service.from('parking_notification_dispatch').update({
          state:'obsolete',locked_until:null,last_error:'F11_3_OWNER_OR_DWELLING_CHANGED'
        }).eq('id',row.id).eq('state','sending');
        if(held.error)throw held.error;
        blocked++;continue;
      }
      const caseEvent=row.event_type.startsWith('incident.')||
        row.event_type.startsWith('request.');
      const initialTo=caseEvent
        ?resolveGroupedRecipients(row.owner_user_id,members,row.community_id,
            settings.designatedAdminEmail).recipient
        :null;
      const fields=initialTo
        ?row.event_type.startsWith('incident.')
          ?await resolveIncidentEmailFields(service,row,members,initialTo)
          :await resolveRequestEmailFields(service,row,members,initialTo)
        :undefined;
      const envelope=makeGroupedEmail(row as any,members,appUrl,fields,
         settings.designatedAdminEmail);
      if(['incident.created','incident.corrected','incident.dwelling_assigned'].includes(row.event_type))
        envelope.attachments=await incidentPhoto(service,row,caseRow);
      // Closure emails carry only the existing authenticated PDF_URL;
      // document generation and protected download stay in the application.
      else envelope.attachments=row.event_type==='weekly.report'?await artifact(service,row):[];
      // Re-read creation eligibility before reserving the provider request:
      // a closure may occur while the private photograph is loaded.
      if(row.event_type.startsWith('incident.')){
        const latestCase=await verifyCase(service,row);
        const latestConsistency=incidentDispatchConsistency(row,latestCase);
        const ineligibleOpening=['incident.created','incident.corrected'].includes(row.event_type)&&
          (latestCase?.state!=='Abierta'||await legacyAlreadySent(service,row)||
           !recoveryStillEligible(row,latestCase)||
           !await correctionSourceValid(service,row,latestCase));
        const latestOwnerEligible=await assignmentOwnerStillEligible(service,row,latestCase,members);
        if(!latestConsistency.consistent||!latestOwnerEligible||ineligibleOpening||
           (row.event_type==='incident.closed'&&latestCase?.state!=='Cerrada')){
          const retired=await service.from('parking_notification_dispatch').update({
            state:'obsolete',locked_until:null,
            last_error:!latestConsistency.consistent
              ?'STALE_INCIDENT_EVENT: '+latestConsistency.reason
              :'Incident state changed or already emailed during preparation'
          }).eq('id',row.id).eq('state','sending');
          if(retired.error)throw retired.error;
          blocked++;continue;
        }
      }
      // Provider quotas count TO and CC, not just HTTP requests. Check actual
      // account-wide daily/monthly usage immediately before every POST.
      if(settings.quotaBudget){
        const recipientCount=new Set([envelope.recipient,...(envelope.cc||[])]
          .map(x=>x.toLowerCase().trim())).size;
        const decision=await settings.quotaBudget.reserve(recipientCount,
          autoReviewed?'historical':'operational');
        if(!decision.allowed){
          const deferred=await service.from('parking_notification_dispatch').update({
            state:'pending',locked_until:null,attempts:row.attempts,
            next_attempt_at:decision.retryAt,last_error:null
          }).eq('id',row.id).eq('state','sending')
            .eq('attempts',row.attempts+1).select('id').maybeSingle();
          if(deferred.error||!deferred.data)
            throw new Error('QUOTA_DEFER_PERSIST_FAILED');
          quotaDeferred++;
          // Stop entire batch; never skip ahead and risk unnecessary quota load.
          break;
        }
      }
      const hold='2099-12-31T00:00:00.000Z';
      const reserved=await service.from('parking_notification_dispatch').update({
        locked_until:hold,next_attempt_at:hold
      }).eq('id',row.id).eq('state','sending').select('id').maybeSingle();
      if(reserved.error||!reserved.data)throw new Error('Grouped dispatch send lock unavailable');
      sendAttempted=true;
      // The signed Apps Script bridge cannot preserve CC/templates. Resend only
      // until parity is proven; never drop recipients or risk double-send.
      const id=await injected.send(envelope,settings.resend);
      const saved=await service.from('parking_notification_dispatch').update({
        // Keep the 2099 reservation timestamp. The dispatch table declares
        // next_attempt_at NOT NULL; clearing it made accepted emails look failed.
        state:'sent',provider_message_id:id,locked_until:null,
        sent_at:new Date().toISOString(),last_error:null
      }).eq('id',row.id).eq('state','sending');
      if(saved.error)throw new Error('GROUPED_SENT_PERSIST_FAILED: '+dispatchErrorMessage(saved.error));
      sent++;
    }catch(error){
      // A clearly rejected 429 is safe to retry on a subsequent tick. Unknown
      // acceptance (network errors/5xx/2xx without ID) still requires review.
      if(error instanceof ResendDefinitelyRejectedError&&error.status===429){
        const rejected=await service.from('parking_notification_dispatch').update({
          state:'pending',locked_until:null,
          next_attempt_at:new Date(Date.now()+60*60*1000).toISOString(),
          last_error:'RESEND_429_DEFINITELY_REJECTED_QUOTA_OR_RATE_LIMIT'
        }).eq('id',row.id).eq('state','sending');
        if(rejected.error)console.error('Grouped 429 deferral state write error');
        quotaDeferred++;break;
      }
      const hold='2099-12-31T00:00:00.000Z';
      const delay=sendAttempted?hold:
        new Date(Date.now()+Math.min(24,2**Math.min(row.attempts+1,5))*3600000).toISOString();
      const failedSave=await service.from('parking_notification_dispatch').update({
        state:'failed',locked_until:null,next_attempt_at:delay,
        last_error:(sendAttempted?'MANUAL_RECONCILIATION_REQUIRED: ':'')+
          dispatchErrorMessage(error).slice(0,400)
      }).eq('id',row.id).eq('state','sending');
      if(failedSave.error)console.error('Grouped dispatch failure state write error');
      failed++;
    }
  }
  return quotaDeferred>0
    ?{mode:'GROUPED',sent,failed,blocked,quotaDeferred}
    :{mode:'GROUPED',sent,failed,blocked};
}
