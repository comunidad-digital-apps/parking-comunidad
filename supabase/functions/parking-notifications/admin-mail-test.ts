// Manual ADMIN test lane. It never uses, claims or updates grouped dispatches.
// PREVIEW and LIST are read-only. SEND requires independent explicit opt-ins,
// an exact reviewed dispatch/admin/destination, and a durable one-shot Storage lock.
import {makeGroupedEmail,resolveGroupedRecipients} from './grouped-mail.ts';
import {resolveIncidentEmailFields,eventMainPlate} from './incident-email-fields.ts';
import {resolveRequestEmailFields} from './request-email-fields.ts';
import {resolveCurrentIncidentDwellingPreview} from './admin-current-dwelling.ts';
import {eventMembers,incidentPhoto} from './grouped-dispatch-worker.ts';
import {sendViaResend,validateResendInput} from './resend-mail.ts';
import {incidentDispatchConsistency} from './incident-dispatch-consistency.ts';
import type {ResendMail,ResendConfig} from './resend-mail.ts';

type Row=Record<string,any>;
// ROOT-only mail review and one-shot test. Active ADMIN membership does
// not grant mail test permissions. The destination is configured by a secret,
// never selected freely in the browser or derived from the ROOT login.
export function authorizeAdminMailTestAccess(
  profile:{is_root?:boolean;state?:string},
  member:{roles?:unknown;state?:string}|null,
  command:string
):{isRoot:boolean;activeAdmin:boolean}{
  if(!['list','preview','preview-synthetic','send'].includes(command))
    throw new Error('Invalid ADMIN mail test action');
  if(profile?.state!=='Activo')
    throw new Error('Active profile required');
  const isRoot=profile.is_root===true;
  const activeAdmin=member?.state==='Activo'&&Array.isArray(member.roles)&&
    member.roles.includes('ADMIN');
  if(!isRoot)
    throw new Error('ROOT required for mail test operations');
  return {isRoot,activeAdmin:!!activeAdmin};
}


const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL=/^[^\s@,;<>\r\n]+@[^\s@,;<>\r\n]+\.[^\s@,;<>\r\n]+$/;
const reports='parking-private-reports';
const PREVIEW_EVENTS=['incident.created','incident.closed','request.created','request.resolved'];
function record<T>(response:{data:T|null;error:any},label:string):T{
  if(response.error)throw new Error(label+': '+String(response.error.message||response.error));
  return response.data as T;
}
function assertId(input:string):string{
  if(!UUID.test(input))throw new Error('Invalid test dispatch ID');
  return input.toLowerCase();
}
function allowlisted(raw:string|undefined,id:string):boolean{
  const parts=String(raw||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  return parts.length>0&&parts.length<=2&&parts.every(x=>UUID.test(x))&&
    new Set(parts).size===parts.length&&parts.includes(id.toLowerCase());
}
async function sha(text:string):Promise<string>{
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))))
    .map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function testUuid(dispatchId:string):Promise<string>{
  const hex=await sha('parking-manual-mail-test:v1:'+dispatchId);
  const a=hex.slice(0,32).split('');
  a[12]='4';a[16]=((parseInt(a[16],16)&3)|8).toString(16);
  const s=a.join('');
  return s.slice(0,8)+'-'+s.slice(8,12)+'-'+s.slice(12,16)+'-'+s.slice(16,20)+'-'+s.slice(20,32);
}
function reportName(row:Row):string{
  return row.community_id+'/incidents/'+row.entity_id+'/informe-oficial.pdf';
}
async function closedDocumentReady(service:any,row:Row):Promise<boolean>{
  const fetched=await service.storage.from(reports).download(reportName(row));
  if(fetched.error||!fetched.data)return false;
  const bytes=new Uint8Array(await fetched.data.arrayBuffer());
  const head=new TextDecoder().decode(bytes.slice(0,5));
  const tail=new TextDecoder().decode(bytes.slice(-1024));
  return bytes.length>50&&bytes.length<=12*1024*1024&&head==='%PDF-'&&tail.includes('%%EOF');
}
export async function listAdminMailCandidates(service:any,communityId:string){
  const found=record<Row[]>(await service.from('parking_notification_dispatch')
    .select('id,entity_id,community_id,event_type,event_at,type_label,state_label,origin,release_state,state,event_snapshot')
    .eq('community_id',communityId).eq('origin','live')
    .in('event_type',PREVIEW_EVENTS)
    .order('event_at',{ascending:false}).limit(120),'test candidate list')||[];
  const approved=found.filter(x=>UUID.test(x.id)&&x.release_state==='approved'&&x.state!=='obsolete');
  const ids=[...new Set(approved.filter(x=>x.event_type.startsWith('incident.')).map(x=>x.entity_id))];
  const incidents=ids.length?record<Row[]>(await service.from('incidents')
    .select('id,community_id,type,observed_plate,infraction_plate,merged_into_incident_id')
    .eq('community_id',communityId).in('id',ids),'candidate incident consistency')||[]:[];
  const byId=new Map(incidents.map(x=>[x.id,x]));
  return approved.filter(x=>!x.event_type.startsWith('incident.')||
      incidentDispatchConsistency(x,byId.get(x.entity_id)).consistent)
    .map(x=>({dispatchId:x.id,entityId:x.entity_id,
      incidentId:x.event_type.startsWith('incident.')?x.entity_id:null,
      requestId:x.event_type.startsWith('request.')?x.entity_id:null,
      eventType:x.event_type,date:x.event_at,reason:x.type_label||'',
      plate:x.event_type.startsWith('incident.')?eventMainPlate(x.event_snapshot):'',
      queueState:x.state}));
}
async function build(service:any,communityId:string,dispatchId:string,adminEmail:string,appUrl:string,designatedAdminEmail:string|null|undefined){
  const id=assertId(dispatchId);
  const row=record<Row|null>(await service.from('parking_notification_dispatch').select('*')
    .eq('id',id).eq('community_id',communityId).eq('origin','live')
    .in('event_type',PREVIEW_EVENTS)
    .eq('release_state','approved').neq('state','obsolete').maybeSingle(),'test dispatch');
  if(!row)throw new Error('Dispatch not found or ineligible for test');
  const isIncident=row.event_type.startsWith('incident.');
  const caseRow=isIncident
    ?record<Row|null>(await service.from('incidents')
      .select('id,community_id,state,photo_url,created_at,dwelling_id,vehicle_id,type,observed_plate,infraction_plate,merged_into_incident_id')
      .eq('id',row.entity_id).eq('community_id',communityId).maybeSingle(),'test incident')
    :record<Row|null>(await service.from('requests')
      .select('id,community_id,state,created_at,requested_at,resolved_at,dwelling_id,origin_plate')
      .eq('id',row.entity_id).eq('community_id',communityId).maybeSingle(),'test request');
  if(!caseRow)throw new Error(isIncident?'Incident not found':'Request not found');
  const consistency=isIncident?incidentDispatchConsistency(row,caseRow):{consistent:true,reason:null};
  const members=await eventMembers(service,communityId);
  const operationalTo=resolveGroupedRecipients(row.owner_user_id,members,row.community_id,designatedAdminEmail).recipient;
  const fields=isIncident
    ?await resolveIncidentEmailFields(service,row,members,operationalTo)
    :await resolveRequestEmailFields(service,row,members,operationalTo);
  const operational=makeGroupedEmail(row as any,members,appUrl,fields,designatedAdminEmail);
  const mail:ResendMail={...operational,outboxId:await testUuid(id),
    recipient:adminEmail,cc:[],attachments:[]};
  let photoDataUrl:string|null=null;
  let closedReady=false;
  if(row.event_type==='incident.created'){
    mail.attachments=await incidentPhoto(service,row,caseRow);
    const photo=mail.attachments[0];
    photoDataUrl='data:'+photo.content_type+';base64,'+photo.content;
  }else if(row.event_type==='incident.closed'){
    closedReady=await closedDocumentReady(service,row);
  }
  const eligible=consistency.consistent&&(row.event_type==='incident.created'
    ?caseRow.state==='Abierta'
    :row.event_type==='incident.closed'?caseRow.state==='Cerrada'&&closedReady:false);
  // Hash all reviewed fields including exact bytes of photo. SEND rebuilds
  // from immutable source and must match this fingerprint before any write.
  const fingerprint=await sha(JSON.stringify({dispatchId:id,communityId,
    adminEmail,originalTo:operational.recipient,originalCc:operational.cc,
    template:mail.template,attachments:mail.attachments,caseState:caseRow.state,
    fields,closedReady,consistency}));
  return {id,row,caseRow,isIncident,mail,operational,photoDataUrl,closedReady,eligible,consistency,fields,fingerprint};
}
export async function previewAdminMailTest(service:any,args:{
  communityId:string;dispatchId:string;adminEmail:string;appUrl:string;
  designatedAdminEmail?:string|null
}){
  if(!EMAIL.test(args.adminEmail))throw new Error('Invalid ADMIN email');
  const x=await build(service,args.communityId,args.dispatchId,args.adminEmail,args.appUrl,
    args.designatedAdminEmail);
  const currentDwelling=x.isIncident
    ?await resolveCurrentIncidentDwellingPreview(service,x.row,x.caseRow)
    :{label:null,source:null};
  return {
    readOnly:true,contractVersion:'mail-release-e1-v1',
    edgeCapabilities:{compactDwelling:true,requestPreview:true},
    dispatchId:x.id,eventType:x.row.event_type,
    reason:x.row.type_label||'',eventAt:x.row.event_at,
    plate:x.fields.plate,observedPlate:x.fields.observedPlate,
    dwellingLabel:x.fields.dwelling,dwellingVerified:x.fields.dwellingVerified,
    dwellingSource:x.isIncident&&'dwellingSource' in x.fields
      ?x.fields.dwellingSource:'request-original',
    currentDwellingLabel:currentDwelling.label,
    currentDwellingSource:currentDwelling.source,
    registrationAt:x.fields.createdAt,
    currentState:x.caseRow.state,template:x.mail.template,
    photoDataUrl:x.photoDataUrl,photoFilename:x.mail.attachments[0]?.filename||null,
    originalTo:x.operational.recipient,originalCc:x.operational.cc,
    testTo:args.adminEmail,testCc:[],closedPdfReady:x.closedReady,
    eligible:x.eligible,previewOnly:!x.isIncident,fingerprint:x.fingerprint,
    staleReason:x.consistency.reason,
    message:'Previsualización únicamente. Ningún correo ha sido enviado.',
    prodLinkWarning:'Los enlaces apuntan a la aplicación principal, no a PRE.'
  };
}
// Pure fixtures exercise the production template builder without any dispatch,
// database read/write, storage access, Resend call or real address.
// The action is always authorized like an ADMIN preview, never like SEND.
export function previewSyntheticRequestEmail(scenario:string,appUrl:string){
  if(!['created','approved','rejected'].includes(scenario))
    throw new Error('Unsupported synthetic request scenario');
  const community='00000000-0000-4000-8000-000000000101';
  const owner='00000000-0000-4000-8000-000000000102';
  const admin='00000000-0000-4000-8000-000000000103';
  const requestId='00000000-0000-4000-8000-000000000104';
  const createdAt='2026-12-09T12:30:00.000Z';
  const resolvedAt='2026-12-10T09:00:00.000Z';
  const isCreated=scenario==='created';
  const state=isCreated?'Pendiente':scenario==='approved'?'Aprobada':'Rechazada';
  const eventType=isCreated?'request.created':'request.resolved';
  const row={
    id:'00000000-0000-4000-8000-000000000105',
    community_id:community,entity_id:requestId,owner_user_id:owner,
    event_type:eventType,event_at:isCreated?createdAt:resolvedAt,
    type_label:'Alta de vehículo',state_label:state,
    period_start:null,period_end:null,attachment_path:null
  } as const;
  const members=[
    {user_id:owner,community_id:community,email:'owner@example.invalid',
      profile_state:'Activo',membership_state:'Activo',roles:['PROPIETARIO']},
    {user_id:admin,community_id:community,email:'admin@example.invalid',
      profile_state:'Activo',membership_state:'Activo',roles:['ADMIN']}
  ];
  const fields={plate:'1234ABC',dwelling:'Bloque 3, 2 A',createdAt,
    observedPlate:null,dwellingVerified:true};
  const mail=makeGroupedEmail(row,members,appUrl,fields,'admin@example.invalid');
  return {
    readOnly:true,synthetic:true,contractVersion:'mail-release-e1-v1',
    edgeCapabilities:{compactDwelling:true,requestPreview:true},
    dispatchId:'synthetic:'+scenario,eventType,
    reason:row.type_label,eventAt:row.event_at,
    plate:fields.plate,observedPlate:null,
    dwellingLabel:fields.dwelling,dwellingVerified:true,
    dwellingSource:'request-original',currentDwellingLabel:null,
    currentDwellingSource:null,registrationAt:createdAt,
    currentState:state,template:mail.template,
    photoDataUrl:null,photoFilename:null,originalTo:mail.recipient,
    originalCc:mail.cc,testTo:null,testCc:[],closedPdfReady:false,
    eligible:false,previewOnly:true,sendEnabled:false,fingerprint:null,
    message:'Datos ficticios. Ningun correo se ha enviado ni puede enviarse.',
    prodLinkWarning:'Enlace de ejemplo: no corresponde a una solicitud real.'
  };
}

// Matching synthetic incident cases cover the remaining two operational
// templates. No real photos, signed PDFs, historical owner or storage are used.
export function previewSyntheticIncidentEmail(scenario:string,appUrl:string){
  if(!['incident-created','incident-closed'].includes(scenario))
    throw new Error('Unsupported synthetic incident scenario');
  const community='00000000-0000-4000-8000-000000000201';
  const owner='00000000-0000-4000-8000-000000000202';
  const admin='00000000-0000-4000-8000-000000000203';
  const incidentId='00000000-0000-4000-8000-000000000204';
  const createdAt='2026-12-09T12:30:00.000Z';
  const closedAt='2026-12-10T09:00:00.000Z';
  const isCreated=scenario==='incident-created';
  const eventType=isCreated?'incident.created':'incident.closed';
  const state=isCreated?'Abierta':'Cerrada';
  const row={
    id:'00000000-0000-4000-8000-000000000205',
    community_id:community,entity_id:incidentId,owner_user_id:owner,
    event_type:eventType,event_at:isCreated?createdAt:closedAt,
    type_label:'QR no presentado',state_label:state,
    period_start:null,period_end:null,attachment_path:null
  } as const;
  const members=[
    {user_id:owner,community_id:community,email:'owner@example.invalid',
      profile_state:'Activo',membership_state:'Activo',roles:['PROPIETARIO']},
    {user_id:admin,community_id:community,email:'admin@example.invalid',
      profile_state:'Activo',membership_state:'Activo',roles:['ADMIN']}
  ];
  const fields={
    plate:'1234ABC',observedPlate:'1234ABC',dwelling:'Bloque 3, 2 A',
    createdAt,dwellingVerified:true, dwellingSource:'sealed' as const
  };
  const mail=makeGroupedEmail(row,members,appUrl,fields,'admin@example.invalid');
  return {
    readOnly:true,synthetic:true,contractVersion:'mail-release-e1-v1',
    edgeCapabilities:{compactDwelling:true,requestPreview:true},
    dispatchId:'synthetic:'+scenario,eventType,
    reason:row.type_label,eventAt:row.event_at,
    plate:fields.plate,observedPlate:fields.observedPlate,
    dwellingLabel:fields.dwelling,dwellingVerified:true,
    dwellingSource:'sealed',currentDwellingLabel:null,currentDwellingSource:null,
    registrationAt:createdAt,currentState:state,
    template:mail.template,photoDataUrl:null,photoFilename:null,
    originalTo:mail.recipient,originalCc:mail.cc,testTo:null,testCc:[],
    closedPdfReady:false,eligible:false,previewOnly:true,
    sendEnabled:false,fingerprint:null,
    message:'Ejemplo ficticio. No incluye fotografia ni PDF real.',
    prodLinkWarning:'Enlace de ejemplo: no corresponde a una incidencia real.'
  };
}

export async function sendAdminMailTest(service:any,args:{
  communityId:string;dispatchId:string;adminId:string;adminEmail:string;
  isRoot:boolean;appUrl:string;reviewedFingerprint:string;confirmedRecipient:string;
  confirmation:string;env:Record<string,string|undefined>;resend:ResendConfig;
},dependencies:{send:(mail:ResendMail,config:ResendConfig)=>Promise<string>}={send:sendViaResend}){
  const id=assertId(args.dispatchId),env=args.env;
  if(args.isRoot!==true)throw new Error('ROOT required for manual send');
  if(env.PARKING_TEST_MAIL_ENABLED!=='true'||
     env.OPERATIONAL_EMAILS_DISABLED!=='true'||
     env.PARKING_EMAIL_DRY_RUN!=='true'||
     env.PARKING_GROUPED_EMAIL_ENABLED==='true'||
     env.PARKING_TEST_MAIL_LINKS_VERIFIED!=='true')
    throw new Error('Manual test lane is disabled');
  if(env.PARKING_TEST_MAIL_ALLOWED_ROOT_ID!==args.adminId||
     env.PARKING_TEST_MAIL_ALLOWED_EMAIL?.toLowerCase()!==args.adminEmail.toLowerCase()||
     !allowlisted(env.PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS,id))
    throw new Error('ROOT or dispatch is not approved for a one-shot test');
  if(args.confirmation!=='ENVIAR PRUEBA'||
     args.confirmedRecipient?.toLowerCase()!==args.adminEmail.toLowerCase()||
     !/^[a-f0-9]{64}$/.test(args.reviewedFingerprint||''))
    throw new Error('Explicit confirmation and reviewed preview are required');
  const x=await build(service,args.communityId,id,args.adminEmail,args.appUrl,
    env.PARKING_GROUPED_ADMIN_EMAIL);
  if(!x.eligible)throw new Error('The incident is no longer eligible for a test');
  if(x.fingerprint!==args.reviewedFingerprint)
    throw new Error('Content or recipients changed: preview again');
  // No real recipient or CC is ever used in this lane.
  if(x.mail.recipient!==args.adminEmail||x.mail.cc?.length)
    throw new Error('Test mail recipient isolation failed');
  validateResendInput(x.mail,{...args.resend,appUrl:args.appUrl});
  const lock=String(args.communityId)+'/mail-tests/one-shot/'+x.id+'.json';
  const stamped=new TextEncoder().encode(JSON.stringify({
    purpose:'MANUAL_ROOT_TEST_ONLY',dispatchId:id,rootId:args.adminId,
    eventType:x.row.event_type,createdAt:new Date().toISOString()
  }));
  const reserved=await service.storage.from(reports).upload(lock,stamped,{
    upsert:false,contentType:'application/json'
  });
  // Once reserved, never retry automatically even if provider response is ambiguous.
  if(reserved.error)throw new Error('Test already reserved or storage lock unavailable; inspect before retry');
  const providerId=await dependencies.send(x.mail,{...args.resend,appUrl:args.appUrl});
  return {ok:true,delivery:'accepted_not_confirmed_delivered',testTo:args.adminEmail,
    providerId,dispatchId:id,mailSentToOwner:false,queueUntouched:true};
}
