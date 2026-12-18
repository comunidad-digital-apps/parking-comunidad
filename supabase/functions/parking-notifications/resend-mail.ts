// Server-only Resend transport. No alternate provider fallback and no retries.
// Resend idempotency is 24 hours; durable outbox locks remain mandatory.
export type NotificationEvent = {
  eventType:'incident.created'|'incident.corrected'|'incident.closed'|'request.created'|'request.resolved'|'weekly.report';
  reference?:string;type?:string;status?:string;caseUrl?:string;resolution?:'approved'|'rejected';
  plate?:string;dwelling?:string;registrationAt?:string;
};
export type NotificationAttachment={filename:string;content:string;content_id?:string;content_type?:string};
export type ResendTemplate={id:string;variables:Record<string,string|number>};
export type ResendMail={outboxId:string;recipient:string;cc?:string[];template?:ResendTemplate;event:NotificationEvent;attachments:NotificationAttachment[]};
export type ResendConfig={apiKey:string;from:string};

const EMAIL=/^[^\s@,;<>\r\n]+@[^\s@,;<>\r\n]+\.[^\s@,;<>\r\n]+$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DOMAIN='parking-comunidad.cloudns.ph';
const DISPLAY='Parking Comunidad · No responder';
// Contracts correspond to the five published dashboard template designs. Values
// must come from the trusted worker, never from browser-submitted email fields.
const REQUIRED_TEMPLATE_VARIABLES:Record<NotificationEvent['eventType'],string[]>={
  'incident.created':['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL'],
  'incident.corrected':[], // No dashboard template: explicit corrected-content mail.
  'incident.closed':['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CLOSED_AT','CASE_URL','PDF_URL'],
  'request.created':['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL'],
  'request.resolved':['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','RESOLVED_AT','RESULT','CASE_URL'],
  'weekly.report':['WEEK_START','WEEK_END','APP_URL']
};
// Public Pages path derived from the GitHub project and deployment structure.
// This URL has no tokens or personal identifiers, and requires app login.
const HOME_URL='https://comunidad-digital-apps.github.io/parking-comunidad/';
function escapeHtml(text:unknown):string{
  return String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));
}
function safeLink(input:string|undefined):string|null{
  if(!input)return null;
  try {
    const u=new URL(input);
    const approvedPage=(u.hostname==='comunidad-digital-apps.github.io'&&
      (u.pathname.startsWith('/parking-comunidad/'))) ||
      (u.hostname==='alanmulloa.github.io'&&u.pathname.startsWith('/parking-scanner/'));
    if(u.protocol!=='https:'||u.username||u.password||!approvedPage)return null;
    if([...u.searchParams.keys()].some(k=>!['openIncident','openRequest','viewPdf'].includes(k)))return null;
    if(u.searchParams.has('viewPdf') && (u.searchParams.get('viewPdf')!=='1'||!u.searchParams.get('openIncident')||u.searchParams.has('openRequest')))return null;
    return u.toString();
  }catch{return null;}
}
export function renderResendMail(event:NotificationEvent){
  const name=event.eventType;
  const titles:Record<string,string>={
    'incident.created':'Nueva incidencia registrada',
    'incident.corrected':'Aviso de incidencia con datos corregidos',
    'incident.closed':'Incidencia cerrada',
    'request.created':'Nueva solicitud registrada',
    'request.resolved':event.resolution==='approved'?'Solicitud aprobada':'Solicitud rechazada',
    'weekly.report':'Informe semanal de incidencias'
  };
  if(!Object.prototype.hasOwnProperty.call(titles,name) ||
     (name==='request.resolved'&&!['approved','rejected'].includes(String(event.resolution))))
    throw new Error('Unsupported operational email event');
  const title=titles[name]+' · Urbanización Flores de Riviera';
  const lines=[
    'Urbanización Flores de Riviera',
    'Gestión de acceso y parking de la comunidad',
    '',
    titles[name],
    name==='weekly.report'?'Se adjunta el informe semanal en Excel. Su contenido es confidencial.':'',
    event.reference?'Referencia: '+event.reference:'',
    event.type?'Tipo: '+event.type:'',
    event.status?'Estado: '+event.status:'',
    name==='incident.corrected'?'Este aviso refleja los datos revisados de una incidencia que no había sido notificada.':'',
    name==='incident.corrected'?'Matrícula: '+event.plate:'',
    name==='incident.corrected'?'Vivienda: '+event.dwelling:'',
    name==='incident.corrected'?'Fecha de registro: '+event.registrationAt:'',
    'Consulta los detalles desde Parking Comunidad con tu sesión.',
    '',
    'Este mensaje es automático. No respondas a esta dirección.'
  ].filter(Boolean);
  // Deep link for known cases; plain login/home link for weekly and pilot emails.
  // Unsafe supplied links must never be embedded or appear in visible text.
  const link=safeLink(event.caseUrl)||HOME_URL;
  const detail=[
    name==='weekly.report'?'<p>Se adjunta el informe semanal en Excel. Su contenido es confidencial.</p>':'',
    event.reference?'<p><strong>Referencia:</strong> '+escapeHtml(event.reference)+'</p>':'',
    event.type?'<p><strong>Tipo:</strong> '+escapeHtml(event.type)+'</p>':'',
    event.status?'<p><strong>Estado:</strong> '+escapeHtml(event.status)+'</p>':'',
    name==='incident.corrected'
      ?'<p>Este aviso refleja los datos revisados de una incidencia que no había sido notificada.</p>'+
        '<p><strong>Matrícula:</strong> '+escapeHtml(event.plate)+'</p>'+
        '<p><strong>Vivienda:</strong> '+escapeHtml(event.dwelling)+'</p>'+
        '<p><strong>Fecha de registro:</strong> '+escapeHtml(event.registrationAt)+'</p>'+
        '<p><img src="cid:incident-photo" alt="Fotografía original de la incidencia" style="max-width:100%;height:auto"></p>'
      :'',

    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0"><tr><td bgcolor="#104c3f" style="background:#104c3f;border-radius:6px;text-align:center">'+
      '<a href="'+escapeHtml(link)+'" style="display:inline-block;padding:15px 25px;color:#ffffff;background:#104c3f;border-radius:6px;text-decoration:none;font-family:Arial,sans-serif;font-size:15px;font-weight:bold">Abrir Parking Comunidad</a>'+
      '</td></tr></table>',
    '<p>Accede con tu sesión para consultar la información.</p>'
  ].join('');
  return {
    subject:title,text:lines.join('\n')+'\nAbrir Parking Comunidad: '+link,
    html:'<!doctype html><html lang="es"><body style="margin:0;padding:24px;background:#f4f7f6;font-family:Arial,sans-serif;color:#173b35">'+
      '<table role="presentation" style="max-width:600px;width:100%;margin:auto;background:#fff;border-collapse:collapse"><tr><td style="background:#adf3e1;padding:28px">'+
      '<h1 style="font-size:22px;margin:0">Urbanización Flores de Riviera</h1><p style="margin:8px 0 0">Gestión de acceso y parking de la comunidad</p></td></tr>'+
      '<tr><td style="padding:28px"><h2 style="margin:0 0 18px;font-size:20px">'+escapeHtml(titles[name])+'</h2>'+detail+
      '</td></tr><tr><td style="background:#e8f4ef;padding:18px;font-size:12px">Parking Comunidad · No responder. Este correo se ha generado automáticamente.</td></tr></table></body></html>'
  };
}
export function validateResendInput(mail:ResendMail,config:ResendConfig){
  if(!config.apiKey||!/^re_[A-Za-z0-9_-]{8,}$/.test(config.apiKey))
    throw new Error('Resend API key not configured');
  const from=config.from.trim().toLowerCase();
  if(from!=='notificaciones@'+DOMAIN)
    throw new Error('Resend sender must use the verified dedicated address');
  if(!UUID.test(mail.outboxId))throw new Error('Invalid outbox ID');
  if(!EMAIL.test(mail.recipient))throw new Error('Invalid recipient');
  const to=mail.recipient.trim().toLowerCase();
  const cc=mail.cc===undefined?[]:mail.cc;
  if(!Array.isArray(cc)||cc.length>49||cc.some(address=>typeof address!=='string'||!EMAIL.test(address)))
    throw new Error('Invalid CC recipient');
  const destinations=[to,...cc.map(address=>address.trim().toLowerCase())];
  if(new Set(destinations).size!==destinations.length)throw new Error('Duplicate email destination');
  if(mail.event.eventType==='incident.corrected'){
    if(mail.template!==undefined)throw new Error('Corrected incident must use dedicated rendered message');
    for(const key of ['plate','dwelling','registrationAt'] as const){
      const val=mail.event[key];
      if(!val||val.length>500||/[<>\r\n]/.test(val))throw new Error('Invalid corrected incident field: '+key);
    }
  }
  if(mail.template!==undefined){
    const t=mail.template;
    if(!t||typeof t.id!=='string'||!/^([a-z0-9][a-z0-9-]{2,79}|[0-9a-f]{8}-[0-9a-f-]{27,})$/i.test(t.id))
      throw new Error('Invalid Resend template ID or alias');
    if(!t.variables||typeof t.variables!=='object'||Array.isArray(t.variables))
      throw new Error('Missing template variables');
    const required=REQUIRED_TEMPLATE_VARIABLES[mail.event.eventType];
    if(Object.keys(t.variables).length!==required.length||
      required.some(key=>!Object.prototype.hasOwnProperty.call(t.variables,key)))
      throw new Error('Template variables do not match event contract');
    for(const [key,value] of Object.entries(t.variables)){
      if(typeof value!=='string'||!value.trim()||value.length>2000||/[<>\r\n]/.test(value))
        throw new Error('Unsafe or missing template variable: '+key);
      if((key==='CASE_URL'||key==='APP_URL'||key==='PDF_URL')&&safeLink(value)!==value)
        throw new Error('Unapproved email template URL');
    }
    if(mail.event.eventType==='incident.closed'){
      const base=new URL(String(t.variables.CASE_URL));
      if(base.searchParams.has('viewPdf'))throw new Error('Invalid case link');
      base.searchParams.set('viewPdf','1');
      if(String(t.variables.PDF_URL)!==base.toString())
        throw new Error('PDF_URL must match the authenticated incident link');
    }
  }
  if(!Array.isArray(mail.attachments)||mail.attachments.length>1)throw new Error('Invalid attachments');
  const photo=(mail.event.eventType==='incident.created'&&mail.template!==undefined)||
    mail.event.eventType==='incident.corrected';
  const required=photo||mail.event.eventType==='weekly.report';
  if(required!== (mail.attachments.length===1))throw new Error('Invalid attachment count for event');
  for(const a of mail.attachments){
    if(a.content.length>10*1024*1024||a.content.length%4!==0||
       !/^[A-Za-z0-9+/]*={0,2}$/.test(a.content))throw new Error('Invalid attachment content');
    if(photo){
      if(a.content_id!=='incident-photo'||
         !/^Incidencia_[A-Za-z0-9_-]{1,90}\.(jpg|png)$/.test(a.filename)||
         !(['image/jpeg','image/png'].includes(String(a.content_type)))||
         (a.filename.endsWith('.jpg')&&a.content_type!=='image/jpeg')||
         (a.filename.endsWith('.png')&&a.content_type!=='image/png'))
        throw new Error('Invalid incident photo CID or type');
    }else if(a.filename!=='Informe_semanal.xlsx'||a.content_id||a.content_type)
      throw new Error('Invalid weekly XLSX attachment');
  }
  return renderResendMail(mail.event);
}
export class ResendDefinitelyRejectedError extends Error {
  constructor(public readonly status: number){
    super('Resend explicitly rejected request (HTTP '+status+'); no provider acceptance');
    this.name='ResendDefinitelyRejectedError';
  }
}
export async function sendViaResend(
  mail:ResendMail,config:ResendConfig,fetchImpl:typeof fetch=fetch
):Promise<string>{
  const body=validateResendInput(mail,config);
  const request={
    from:DISPLAY+' <'+config.from.trim().toLowerCase()+'>',
    to:[mail.recipient.trim().toLowerCase()],
    ...(mail.cc?.length?{cc:mail.cc.map(x=>x.trim().toLowerCase())}:{}),
    ...(mail.template?{template:mail.template}:{subject:body.subject,html:body.html,text:body.text}),
    attachments:mail.attachments.map(x=>({filename:x.filename,content:x.content,...(x.content_id?{content_id:x.content_id}:{}),...(x.content_type?{content_type:x.content_type}:{})}))
  };
  // Stable per outbox row. A new random key would defeat provider deduplication.
  const response=await fetchImpl('https://api.resend.com/emails',{
    method:'POST',
    headers:{
      authorization:'Bearer '+config.apiKey,
      'content-type':'application/json',
      'Idempotency-Key':'parking-outbox-'+mail.outboxId.toLowerCase()
    },
    body:JSON.stringify(request),signal:AbortSignal.timeout(20000)
  });
  const result=await response.json().catch(()=>null);
  // Only an explicit provider rejection on a 401/403/429 status may
  // trigger fallback. 5xx, timeouts, malformed JSON, 409 and even 2xx
  // without a message ID are AMBIGUOUS and must never fail over.
  if(!response.ok && [401,403,429].includes(response.status) &&
     result && typeof result==='object' && typeof result.name==='string' &&
     result.name.length>0 && result.name.length<100)
    throw new ResendDefinitelyRejectedError(response.status);
  if(!response.ok||!result||typeof result.id!=='string'||
     !/^[a-zA-Z0-9-]{8,100}$/.test(result.id))
    throw new Error('Resend acceptance missing or uncertain; reconcile manually (HTTP '+response.status+')');
  // Resend acceptance is not evidence that the email reached its recipient.
  return 'resend-accepted:'+result.id;
}
