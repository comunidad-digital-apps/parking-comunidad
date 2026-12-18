// Pure, side-effect-free contract for one Resend notification per business event.
// The worker must load profiles/memberships using service_role and must provide
// the historical owner ID captured at the moment of each event.
import type {NotificationEvent,ResendMail,ResendTemplate} from './resend-mail.ts';
import type {IncidentEmailFields} from './incident-email-fields.ts';
import type {RequestEmailFields} from './request-email-fields.ts';

export type GroupedEventType=NotificationEvent['eventType'];
export type DispatchRecord={
  id:string;community_id:string;event_type:GroupedEventType;entity_id:string;
  owner_user_id:string|null;event_at:string;type_label:string|null;
  state_label:string|null;period_start:string|null;period_end:string|null;
  attachment_path:string|null;
};
export type DeliveryMember={
  user_id:string;community_id:string;email:string;profile_state:string;
  membership_state:string;roles:string[];
};
export type GroupedEmail=ResendMail & {recipient:string;cc:string[];template?:ResendTemplate};

const aliases:Record<GroupedEventType,string>={
  'incident.created':'incident-notification',
  'incident.corrected':'incident-notification',
  'incident.closed':'incidencia-cerrada',
  'request.created':'parking-request-notice',
  'request.resolved':'solicitud-resuelta',
  'weekly.report':'weekly-incident-report'
};
const EMAIL=/^[^\s@,;<>\r\n]+@[^\s@,;<>\r\n]+\.[^\s@,;<>\r\n]+$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function normalizeAddress(value:unknown){
  const address=String(value??'').trim().toLowerCase();
  return EMAIL.test(address)?address:null;
}
function memberEmail(m:DeliveryMember,role:string,communityId:string):string|null{
  if(m.community_id!==communityId)return null;
  if(m.profile_state!=='Activo'||m.membership_state!=='Activo'||
     !Array.isArray(m.roles)||!m.roles.includes(role))return null;
  return normalizeAddress(m.email);
}
function must(value:unknown,label:string):string{
  const result=String(value??'').trim();
  if(!result||/[<>\r\n]/.test(result)||result.length>500)
    throw new Error('Invalid notification snapshot: '+label);
  return result;
}
function dateTime(iso:string){
  const date=new Date(must(iso,'timestamp'));
  if(!Number.isFinite(date.getTime()))throw new Error('Invalid notification timestamp');
  return new Intl.DateTimeFormat('es-ES',{
    timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).format(date);
}
function weekDate(value:string,label:string){
  const date=must(value,label);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||
      !Number.isFinite(Date.parse(date+'T00:00:00Z'))||
      new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)
    throw new Error('Invalid weekly report date');
  return date;
}
function displayDate(date:string){
  const [y,m,d]=date.split('-');
  return d+'/'+m+'/'+y;
}
function canonicalAppUrl(value:string):string{
  let u:URL;
  try{u=new URL(value);}catch{throw new Error('Invalid production app URL');}
  if(u.protocol!=='https:'||u.host!=='comunidad-digital-apps.github.io'||
      !['/parking-comunidad/','/parking-comunidad/index.html'].includes(u.pathname)||
      u.search||u.hash||u.username||u.password)
    throw new Error('Notification URL must be the exact production app');
  return u.toString();
}
export function resolveGroupedRecipients(
  ownerId:string|null,members:DeliveryMember[],communityId:string,
  designatedAdminEmail:string|null|undefined
):{recipient:string;cc:string[]}{
  if(!UUID.test(communityId))throw new Error('Invalid community for notification recipients');
  // A single designated mailbox receives operational copies; other active
  // ADMIN members keep their application access but are not email recipients.
  const primary=normalizeAddress(designatedAdminEmail);
  if(!primary)throw new Error('Designated operational admin email not configured');
  if(!members.some(person=>memberEmail(person,'ADMIN',communityId)===primary))
    throw new Error('Designated operational admin is not an active ADMIN member');
  // Never identify a later owner through an incident's *current* dwelling.
  const owner=ownerId?members.find(m=>m.user_id===ownerId):undefined;
  const ownerEmail=owner?memberEmail(owner,'PROPIETARIO',communityId):null;
  const recipient=ownerEmail||primary;
  const cc=ownerEmail&&ownerEmail!==primary?[primary]:[];
  if(new Set([recipient,...cc]).size!==1+cc.length)
    throw new Error('Duplicate operational recipient');
  return {recipient,cc};
}
export function makeGroupedEmail(
  row:DispatchRecord,members:DeliveryMember[],appUrl:string,
  caseFields?:IncidentEmailFields|RequestEmailFields,
  designatedAdminEmail?:string|null
):GroupedEmail{
  if(!UUID.test(row.id)||!UUID.test(row.entity_id)||!UUID.test(row.community_id))
    throw new Error('Invalid notification identity');
  if(!Object.prototype.hasOwnProperty.call(aliases,row.event_type))
    throw new Error('Unsupported notification event');
  const app=canonicalAppUrl(appUrl);
  const eventType=row.event_type;
  const reference=row.entity_id;
  const type=eventType==='weekly.report'?'Informe semanal':must(row.type_label,'type_label');
  const event:NotificationEvent={eventType,reference,type,
    status:row.state_label||undefined};
  const vars:Record<string,string>={};
  if(eventType==='weekly.report'){
    const start=weekDate(String(row.period_start||''),'period_start');
    const end=weekDate(String(row.period_end||''),'period_end');
    const since=new Date(start+'T00:00:00Z'),until=new Date(end+'T00:00:00Z');
    if(since.getUTCDay()!==1||until.getTime()-since.getTime()!==7*86400000)
      throw new Error('Invalid weekly report span');
    until.setUTCDate(until.getUTCDate()-1);
    vars.WEEK_START=displayDate(start);
    vars.WEEK_END=displayDate(until.toISOString().slice(0,10));
    vars.APP_URL=app;
  }else{
    const target=eventType.startsWith('incident.')?'openIncident':'openRequest';
    const u=new URL(app);
    u.searchParams.set(target,reference);
    const url=u.toString();
    event.caseUrl=url;
    vars.REFERENCE=reference;
    vars.CASE_URL=url;
    if(eventType.startsWith('incident.')){
      if(!caseFields)throw new Error('Verified incident email fields are required');
      vars.INCIDENT_TYPE=type;
      vars.PLATE=must(caseFields.plate,'plate');
      vars.DWELLING=must(caseFields.dwelling,'dwelling');
      if(eventType==='incident.closed')
        vars.CREATED_AT=dateTime(caseFields.createdAt);
    }else{
      vars.REQUEST_TYPE=type;
      if(!caseFields)throw new Error('Verified request email fields are required');
      vars.PLATE=must(caseFields.plate,'plate');
      vars.DWELLING=must(caseFields.dwelling,'dwelling');
      if(eventType==='request.resolved')vars.CREATED_AT=dateTime(caseFields.createdAt);
    }
    if(eventType==='incident.closed'){
      const pdf=new URL(url);
      pdf.searchParams.set('viewPdf','1');
      vars.PDF_URL=pdf.toString();
    }
    if(eventType==='incident.created'||eventType==='incident.corrected'||eventType==='request.created')
      vars.CREATED_AT=dateTime(row.event_at);
    if(eventType==='incident.closed')vars.CLOSED_AT=dateTime(row.event_at);
    if(eventType==='request.resolved'){
      vars.RESOLVED_AT=dateTime(row.event_at);
      const state=must(row.state_label,'resolution');
      if(!['Aprobada','Rechazada'].includes(state))
        throw new Error('Unsupported request resolution state');
      vars.RESULT=state;
      event.resolution=state==='Aprobada'?'approved':'rejected';
    }
  }
  if(eventType==='incident.corrected'){
    if(!caseFields||!('observedPlate' in caseFields))
      throw new Error('Verified corrected incident fields required');
    // Sixth corrective event uses a standalone, explicitly labelled email.
    // The five published Resend templates remain unchanged.
    event.plate=must(caseFields.plate,'plate');
    event.dwelling=must(caseFields.dwelling,'dwelling');
    event.registrationAt=dateTime(row.event_at);
  }
  return {
    outboxId:row.id,
    // Weekly reports are admin-only, even if a stale row contains an owner ID.
    ...resolveGroupedRecipients(eventType==='weekly.report'?null:row.owner_user_id,
      members,row.community_id,designatedAdminEmail),
    event,
    ...(eventType==='incident.corrected'?{}:{template:{id:aliases[eventType],variables:vars}}),
    attachments:[]
  };
}
