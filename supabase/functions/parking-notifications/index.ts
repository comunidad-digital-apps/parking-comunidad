import { createClient } from 'npm:@supabase/supabase-js@2';
import ExcelJS from 'npm:exceljs@4.4.0';
import { sendWithPrimaryFailover } from './primary-failover-mail.ts';
import { ResendQuotaBudget } from './resend-quota.ts';
import { processGroupedDispatch } from './grouped-dispatch-worker.ts';
import { prepareGroupedOfficialPdfs, officialPdfFailureCode } from './grouped-official-document-preparer.ts';
import {inspect1713MstOfficialPdf,DOC01_REVIEW_INCIDENT} from './official-pdf-readonly-inspector.ts';
import { inspectHistoricalPdfReissue, saveHistoricalPdfReissue, historicalPath,
  inspectHistoricalPdfCorrection, saveHistoricalPdfCorrection, historicalCorrectionPath
} from './historical-pdf-reissue.ts';
import { inspectResendTemplates } from './template-preflight.ts';
import {listAdminMailCandidates,previewAdminMailTest,previewSyntheticRequestEmail,
  previewSyntheticIncidentEmail,sendAdminMailTest,authorizeAdminMailTestAccess} from './admin-mail-test.ts';
import { diagnoseMailAppConnection } from './apps-script-diagnostic.ts';
import { isAllowedOrigin, jsonResponse, optionsResponse, corsHeaders } from '../_shared/http.ts';

type RecordRow = Record<string, any>;
const url = Deno.env.get('SUPABASE_URL') || '';
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const zone = 'Europe/Madrid';
const bucket = 'parking-private-reports';

// Gmail API configuration (OAuth2). No tokens are ever sent to the browser.
// Deliberate release switch: operational emails are disabled, regardless of cron or secrets.
// This does not affect Supabase Auth password recovery, which runs separately.
const OPERATIONAL_EMAILS_DISABLED = Deno.env.get('OPERATIONAL_EMAILS_DISABLED') !== 'false';
const GMAIL_CLIENT_ID = Deno.env.get('GMAIL_CLIENT_ID') || '';
const GMAIL_CLIENT_SECRET = Deno.env.get('GMAIL_CLIENT_SECRET') || '';
const GMAIL_REFRESH_TOKEN = Deno.env.get('GMAIL_REFRESH_TOKEN') || '';
const GMAIL_SENDER_EMAIL = Deno.env.get('GMAIL_SENDER_EMAIL') || 'parkinggestioncomunidad@gmail.com';
const GMAIL_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GMAIL_SEND_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
let gmailAccessToken: { token: string; expiresAt: number } | null = null;

async function getGmailAccessToken(): Promise<string> {
  const now = Date.now();
  if (gmailAccessToken && gmailAccessToken.expiresAt > now + 60000) return gmailAccessToken.token;
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN)
    throw new Error('Gmail OAuth2 credentials not configured');
  const params = new URLSearchParams({
    client_id:GMAIL_CLIENT_ID,client_secret:GMAIL_CLIENT_SECRET,
    refresh_token:GMAIL_REFRESH_TOKEN,grant_type:'refresh_token'
  });
  const resp = await fetch(GMAIL_TOKEN_URL, {
    method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:params.toString()
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.access_token) throw new Error('Gmail OAuth2 token request rejected: '+resp.status);
  gmailAccessToken = {token:data.access_token,expiresAt:now+Math.max(1,Number(data.expires_in)||3600)*1000};
  return gmailAccessToken.token;
}

function gmailMimeHeader(value:string):string {
  if (/[\r\n]/.test(value)) throw new Error('Invalid MIME header');
  return value;
}
function gmailBase64Utf8(text:string):string {
  return encode64(new TextEncoder().encode(text));
}
function gmailFoldBase64(text:string):string {
  return (text.match(/.{1,76}/g)||[]).join('\r\n');
}
function gmailSubject(text:string):string {
  gmailMimeHeader(text);
  // RFC 2047 encoded-words must remain under 75 characters.
  const chars=[...text];let parts:string[]=[],chunk='';
  for(const char of chars){
    if(chunk && gmailBase64Utf8(chunk+char).length>56){
      parts.push('=?UTF-8?B?'+gmailBase64Utf8(chunk)+'?=');chunk='';
    }
    chunk+=char;
  }
  if(chunk)parts.push('=?UTF-8?B?'+gmailBase64Utf8(chunk)+'?=');
  return parts.join('\r\n ');
}
function gmailRawMessage(to:string,subject:string,textBody:string,
    attachments:Array<{filename:string;content:string}>, outboxId:string):string {
  if(!/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(to)) throw new Error('Invalid destination email');
  if(!/^[0-9a-f-]{36}$/i.test(outboxId)) throw new Error('Invalid outbox id');
  gmailMimeHeader(GMAIL_SENDER_EMAIL);
  const boundary='parking_'+crypto.randomUUID();
  const lines=[
    'From: '+GMAIL_SENDER_EMAIL,'To: '+to,'Subject: '+gmailSubject(subject),
    'MIME-Version: 1.0','X-Parking-Outbox-ID: '+outboxId,
    'Content-Type: multipart/mixed; boundary="'+boundary+'"','',
    '--'+boundary,'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64','',gmailFoldBase64(gmailBase64Utf8(textBody)),'',
  ];
  for(const att of attachments){
    const file=String(att.filename||'');
    if(!/^[A-Za-z0-9._-]{1,100}$/.test(file))throw new Error('Invalid attachment filename');
    const base=String(att.content||'').replace(/\s+/g,'');
    if(!/^[A-Za-z0-9+/]*={0,2}$/.test(base)||base.length%4)throw new Error('Invalid attachment encoding');
    lines.push('--'+boundary,
      'Content-Type: application/octet-stream; name="'+file+'"',
      'Content-Transfer-Encoding: base64',
      'Content-Disposition: attachment; filename="'+file+'"','',gmailFoldBase64(base),'');
  }
  lines.push('--'+boundary+'--','');
  const bytes=new TextEncoder().encode(lines.join('\r\n'));
  return encode64(bytes).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function sendViaGmailApi(to:string, subject:string, textBody:string,
    attachments:Array<{filename:string;content:string}>, outboxId:string):Promise<string>{
  if(OPERATIONAL_EMAILS_DISABLED) throw new Error('Operational email disabled (MANUAL_ONLY)');
  const raw=gmailRawMessage(to,subject,textBody,attachments,outboxId);
  const accessToken=await getGmailAccessToken();
  const resp=await fetch(GMAIL_SEND_URL,{
    method:'POST',headers:{authorization:'Bearer '+accessToken,'content-type':'application/json'},
    body:JSON.stringify({raw})
  });
  const result=await resp.json().catch(()=>({}));
  if(!resp.ok||!result.id)throw new Error('Gmail API rejected message: HTTP '+resp.status);
  return String(result.id);
}

function safeText(value: unknown): string {
  const s = String(value ?? '');
  return /^[\s]*[=+\-@]/.test(s) ? "'" + s : s;
}
function html(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch] || ch));
}
function assertData<T>(result: { data: T | null; error: any }, label: string): T {
  if (result.error) throw new Error(label + ': ' + result.error.message);
  return result.data as T;
}
function localParts(at = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23', weekday:'short'
  });
  const p = Object.fromEntries(formatter.formatToParts(at).map(x=>[x.type,x.value]));
  return { date: p.year + '-' + p.month + '-' + p.day,
    weekday: p.weekday, hour:Number(p.hour),minute:Number(p.minute) };
}
function shiftDay(day: string, delta: number): string {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()+delta);
  return d.toISOString().slice(0,10);
}
function currentWeek(at = new Date()) {
  const current = localParts(at).date;
  const dow = new Date(current+'T12:00:00Z').getUTCDay();
  const monday = shiftDay(current,-((dow+6)%7));
  return {start:monday,end:shiftDay(monday,7)};
}
function previousWeek(at = new Date()) {
  const current=currentWeek(at);
  return {start:shiftDay(current.start,-7),end:current.start};
}
function madridMidnightUtc(date: string): string {
  const parts = date.split('-').map(Number);
  const approx = new Date(Date.UTC(parts[0],parts[1]-1,parts[2]));
  const fmt = new Intl.DateTimeFormat('en-GB', {timeZone:zone,timeZoneName:'shortOffset'});
  const name = fmt.formatToParts(approx).find(p=>p.type==='timeZoneName')?.value || '';
  const match = name.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) throw new Error('Madrid offset not resolved: '+name);
  const sign = match[1]==='+'?1:-1;
  const mins = sign*(Number(match[2])*60+Number(match[3]||0));
  return new Date(approx.getTime()-mins*60000).toISOString();
}
function madridExcelDate(value: string | Date): Date {
  // Excel serial numbers contain no timezone: encode Madrid wall-clock explicitly.
  const instant=value instanceof Date?value:new Date(value);
  if(!Number.isFinite(instant.getTime()))throw new Error('Invalid XLSX timestamp');
  const components=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
    timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
  }).formatToParts(instant).filter(part=>part.type!=='literal').map(part=>[part.type,part.value]));
  return new Date(Date.UTC(Number(components.year),Number(components.month)-1,
    Number(components.day),Number(components.hour),Number(components.minute),Number(components.second)));
}
function madridCalendarDays(start: string | Date,end: string | Date): number {
  const day=(value: string | Date)=>localParts(value instanceof Date?value:new Date(value)).date;
  const [a,b]=[day(start),day(end)].map(date=>Date.parse(date+'T00:00:00Z'));
  return Math.max(0,Math.round((b-a)/86400000));
}
async function allRows(table: string, columns: string, community: string, filter?: (q:any)=>any): Promise<RecordRow[]> {
  const result: RecordRow[] = [];
  for (let first=0; first<100000; first+=500) {
    let q = service.from(table).select(columns).eq('community_id',community).range(first,first+499);
    if (filter) q=filter(q);
    const page = assertData<RecordRow[]>(await q,table);
    result.push(...page);
    if (page.length<500) return result;
  }
  throw new Error('Pagination safety limit reached for '+table);
}
function makeSheet(book: ExcelJS.Workbook,name:string,headers:string[],widths:number[]) {
  const sheet=book.addWorksheet(name);
  sheet.columns=headers.map((header,i)=>({header,key:'c'+i,width:widths[i]||20}));
  sheet.views=[{state:'frozen',ySplit:1}];
  sheet.views=[{state:'frozen',ySplit:1,showGridLines:false}];
  const heading=sheet.getRow(1);
  heading.font={bold:true,color:{argb:'FFFFFFFF'},size:11};
  heading.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF145D4B'}};
  heading.alignment={vertical:'middle',wrapText:true};
  heading.height=31;
  sheet.autoFilter={from:{row:1,column:1},to:{row:1,column:headers.length}};
  return sheet;
}
function addSafe(sheet:ExcelJS.Worksheet, values:unknown[]) {
  const row=sheet.addRow(values.map(v=>v instanceof Date||typeof v==='number'?v:safeText(v)));
  row.alignment={vertical:'top',wrapText:true};
  if(row.number%2===0){
    row.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF3F8F6'}};
  }
  return row;
}
// Etiqueta de vivienda única para las hojas semanales. Agrupar siempre por UUID,
// no por esta etiqueta: dos viviendas nunca deben fusionarse por un nombre similar.
function weeklyDwellingLabel(dwelling: RecordRow | undefined) {
  if (!dwelling) return 'Sin vivienda identificada';
  const block=String(dwelling.block ?? '').trim().replace(/^Bloque\s+/i,'');
  const floor=String(dwelling.floor ?? '').trim();
  const apartment=String(dwelling.apartment ?? '').trim().toUpperCase();
  if (block && floor && apartment) return `Bloque ${block}, ${floor}${apartment}`;
  return String(dwelling.display_name || '').trim() || 'Sin vivienda identificada';
}
async function buildWorkbook(community:RecordRow, period:{start:string;end:string}, appUrl:string,
    provisionalCutoff?:Date) {
  const [incidents,dwellings,profiles,followups] = await Promise.all([
    allRows('incidents','id,community_id,dwelling_id,responsible_at_event_user_id,occurred_at,created_at,state,closed_at,type,priority,observed_plate,infraction_plate,last_followup_at,merged_into_incident_id',community.id),
    allRows('dwellings','id,community_id,display_name,block,floor,apartment,responsible_user_id',community.id),
    service.from('profiles').select('user_id,name,email').then(r=>assertData<RecordRow[]>(r,'profiles')),
    allRows('incident_followups','incident_id,occurred_at',community.id)
  ]);
  const ds=new Map(dwellings.map(r=>[r.id,r]));
  const ps=new Map(profiles.map(r=>[r.user_id,r]));
  const from=madridMidnightUtc(period.start);
  const weekEnd=madridMidnightUtc(period.end);
  // Current-week previews end at the request instant, not next Monday.
  const to=provisionalCutoff?provisionalCutoff.toISOString():weekEnd;
  if(to<from||to>weekEnd)throw new Error('Invalid provisional weekly cut-off');
  const toDate=new Date(to),periodStartDate=new Date(from);
  // Never use current last_followup_at for a historical snapshot.
  const lastFollowupBeforeCutoff=new Map<string,string>();
  for(const item of followups){
    if(!item.incident_id||!item.occurred_at||item.occurred_at>=to)continue;
    const previous=lastFollowupBeforeCutoff.get(item.incident_id);
    if(!previous||item.occurred_at>previous)lastFollowupBeforeCutoff.set(item.incident_id,item.occurred_at);
  }
  // La foto histórica incluye exclusivamente registros existentes y hechos anteriores al corte.
  // No se reconstruyen reaperturas si no hay un historial de transiciones de estado.
  const historical=incidents.filter(r=>!r.merged_into_incident_id&&r.id&&r.created_at&&r.occurred_at&&r.created_at<to&&r.occurred_at<to);
  const createdInPeriod=historical.filter(r=>r.created_at>=from);
  const closedThisWeek=historical.filter(r=>r.closed_at && new Date(r.closed_at)>=periodStartDate && new Date(r.closed_at)<toDate);
  const openAtEnd=(r:RecordRow)=>!r.closed_at || new Date(r.closed_at)>=toDate;
  const openNew=createdInPeriod.filter(openAtEnd);
  const previous=historical.filter(r=>r.created_at<from && openAtEnd(r));
  const byId=new Map<string,RecordRow>();
  for(const r of [...createdInPeriod,...closedThisWeek,...previous])byId.set(r.id,r);
  const relevant=[...byId.values()];
  const names=(r:RecordRow)=>weeklyDwellingLabel(ds.get(r.dwelling_id));
  const owner=(r:RecordRow)=>{const u=ps.get(r.responsible_at_event_user_id);return u?.name||u?.email||'Atribución pendiente';};
  const propertyOwner=(r:RecordRow)=>{
    const u=ps.get(ds.get(r.dwelling_id)?.responsible_user_id);
    return u?.name||u?.email||'Sin responsable actual identificado';
  };
  const link=(r:RecordRow)=>appUrl+'?openIncident='+encodeURIComponent(r.id);
  const weekType=(r:RecordRow)=>{
    const created=r.created_at>=from,closed=!!r.closed_at && new Date(r.closed_at)>=periodStartDate && new Date(r.closed_at)<toDate;
    return created&&closed?'Creada y cerrada':closed?'Cerrada en semana':created?'Nueva / abierta':'Pendiente anterior';
  };
  const breakdown=(rows:RecordRow[])=>{
    const counts=new Map<string,number>();
    for(const r of rows){const t=String(r.type||'Sin tipo');counts.set(t,(counts.get(t)||0)+1);}
    return [...counts].sort((a,b)=>b[1]-a[1]).map(([t,n])=>`${t}: ${n}`).join('; ');
  };
  const lastDate=(rows:RecordRow[])=>rows.reduce((max,r)=>{
    const followup=lastFollowupBeforeCutoff.get(r.id)||'';
    const last=followup>r.occurred_at?followup:r.occurred_at;
    return last>max?last:max;
  },'');
  const workbook=new ExcelJS.Workbook();
  workbook.creator='Parking Comunidad';
  workbook.created=new Date();
  // El orden de creación determina el orden de las pestañas: Resumen semanal
  // debe ser la primera tanto en la semana vigente como en informes cerrados.
  const summary=makeSheet(workbook,'Resumen semanal',['Indicador','Valor'],[46,42]);

  // 1. Una sola fila por vivienda afectada, con identificador estable (no por nombre).
  const vivienda=makeSheet(workbook,'Por vivienda',
    ['Vivienda','Responsable actual vivienda (referencial)','Casos relevantes','Nuevas','Cerradas en semana','Abiertas al cierre','Pendientes anteriores','Tipos','Último hecho','IDs de incidencias'],
    [29,35,19,13,20,20,23,65,23,75]);
  const byDwelling=new Map<string,RecordRow[]>();
  for(const r of relevant){
    const id=r.dwelling_id||'SIN_VIVIENDA';
    byDwelling.set(id,[...(byDwelling.get(id)||[]),r]);
  }
  for(const [,rows] of [...byDwelling].sort((a,b)=>b[1].length-a[1].length||names(a[1][0]).localeCompare(names(b[1][0])))){
    const created=rows.filter(r=>r.created_at>=from);
    const closed=rows.filter(r=>r.closed_at && new Date(r.closed_at)>=periodStartDate && new Date(r.closed_at)<toDate);
    const prior=rows.filter(r=>r.created_at<from && openAtEnd(r));
    const row=addSafe(vivienda,[names(rows[0]),propertyOwner(rows[0]),rows.length,created.length,closed.length,
      rows.filter(openAtEnd).length,prior.length,breakdown(rows),lastDate(rows)?madridExcelDate(lastDate(rows)):'',rows.map(r=>r.id).join('; ')]);
    if(lastDate(rows))row.getCell(9).numFmt='dd/mm/yyyy hh:mm';
  }

  // 2. Una sola fila por responsable atribuido al hecho; jamás imputar por defecto al propietario actual.
  const owners=makeSheet(workbook,'Por propietario',
    ['Propietario atribuido','Viviendas afectadas','Casos relevantes','Nuevas','Cerradas en semana','Abiertas al cierre','Pendientes anteriores','Tipos','Último hecho','IDs de incidencias'],
    [35,54,19,13,20,20,23,65,23,75]);
  const byOwner=new Map<string,RecordRow[]>();
  for(const r of relevant){
    const id=r.responsible_at_event_user_id||'SIN_ATRIBUCION';
    byOwner.set(id,[...(byOwner.get(id)||[]),r]);
  }
  for(const [,rows] of [...byOwner].sort((a,b)=>b[1].length-a[1].length||owner(a[1][0]).localeCompare(owner(b[1][0])))){
    const row=addSafe(owners,[owner(rows[0]),[...new Set(rows.map(names))].sort().join('; '),rows.length,
      rows.filter(r=>r.created_at>=from).length,
      rows.filter(r=>r.closed_at && new Date(r.closed_at)>=periodStartDate && new Date(r.closed_at)<toDate).length,
      rows.filter(openAtEnd).length,rows.filter(r=>r.created_at<from && openAtEnd(r)).length,
      breakdown(rows),lastDate(rows)?madridExcelDate(lastDate(rows)):'',rows.map(r=>r.id).join('; ')]);
    if(lastDate(rows))row.getCell(9).numFmt='dd/mm/yyyy hh:mm';
  }

  // 3. Casos individuales: una fila por ID, con atribución y propietario actual diferenciados.
  const detailSheet=makeSheet(workbook,'Detalle incidencias',
    ['Vivienda','ID','Fecha del hecho','Propietario atribuido al hecho','Responsable actual de vivienda','Matrícula','Tipo','Prioridad','Estado al corte','Clasificación semanal','Días abierta','Último seguimiento anterior al corte','Enlace'],
    [30,39,24,38,38,20,40,16,20,24,18,27,55]);
  for(const r of [...relevant].sort((a,b)=>a.occurred_at.localeCompare(b.occurred_at))){
    const occurred=new Date(r.occurred_at);
    const endRef=r.closed_at && new Date(r.closed_at)<toDate?new Date(r.closed_at):toDate;
    const days=madridCalendarDays(occurred,endRef);
    const followupAt=lastFollowupBeforeCutoff.get(r.id);
    const row=addSafe(detailSheet,[names(r),r.id,madridExcelDate(occurred),owner(r),propertyOwner(r),r.infraction_plate||r.observed_plate||'',
      r.type||'',r.priority||'',openAtEnd(r)?'Abierta':'Cerrada',weekType(r),days,
      followupAt?madridExcelDate(followupAt):'',link(r)]);
    row.getCell(3).numFmt='dd/mm/yyyy hh:mm';
    if(followupAt)row.getCell(12).numFmt='dd/mm/yyyy hh:mm';
    row.getCell(13).value={text:link(r),hyperlink:link(r)};
  }

  // 4. Pendientes de semanas anteriores agrupados por vivienda y con propietario atribuido.
  const pending=makeSheet(workbook,'Pendientes anteriores',
    ['Vivienda','Propietario atribuido','ID','Fecha del hecho','Tipo','Prioridad','Matrícula','Días al cierre','Enlace'],
    [29,38,39,24,42,16,20,17,54]);
  for(const r of [...previous].sort((a,b)=>names(a).localeCompare(names(b))||a.occurred_at.localeCompare(b.occurred_at))){
    const row=addSafe(pending,[names(r),owner(r),r.id,madridExcelDate(r.occurred_at),r.type||'',r.priority||'',
      r.infraction_plate||r.observed_plate||'',madridCalendarDays(r.occurred_at,toDate),link(r)]);
    row.getCell(4).numFmt='dd/mm/yyyy hh:mm';
    row.getCell(9).value={text:link(r),hyperlink:link(r)};
  }

  // 5. Reincidencias: solo grupos con >=2 casos en 365 días hasta cierre, sin filas vacías.
  const repeat=makeSheet(workbook,'Reincidencias',
    ['Vivienda','Propietario actual (referencial)','Incidencias 365 días','Abiertas al cierre','Tipos','Último hecho','IDs de incidencias'],
    [32,43,24,20,69,24,80]);
  const since=madridMidnightUtc(shiftDay(period.end,-365));
  const effectiveSince=provisionalCutoff?madridMidnightUtc(shiftDay(localParts(toDate).date,-365)):since;
  const trailing=historical.filter(r=>r.occurred_at>=effectiveSince);
  // Mostrar solo reincidencias atribuibles históricamente a una vivienda.
  // Las incidencias sin vivienda no se imputan a la vivienda actual del vehículo.
  const recurrenceByDwelling=new Map<string,RecordRow[]>();
  for(const r of trailing){
    if(!r.dwelling_id)continue;
    recurrenceByDwelling.set(r.dwelling_id,[...(recurrenceByDwelling.get(r.dwelling_id)||[]),r]);
  }
  for(const [,rows] of [...recurrenceByDwelling].filter(([,rows])=>rows.length>=2)
    .sort((a,b)=>b[1].length-a[1].length||names(a[1][0]).localeCompare(names(b[1][0])))){
    const row=addSafe(repeat,[names(rows[0]),propertyOwner(rows[0]),rows.length,
      rows.filter(openAtEnd).length,breakdown(rows),madridExcelDate(lastDate(rows)),
      rows.map(r=>r.id).join('; ')]);
    row.getCell(6).numFmt='dd/mm/yyyy hh:mm';
  }

  // 6. Completar la primera hoja, Resumen semanal.
  const summaryRows=[
    ['Comunidad',community.name],['Semana desde (Europe/Madrid)',period.start],
    ['Semana hasta (inclusive, Europe/Madrid)',shiftDay(period.end,-1)],
    ['Límite técnico exclusivo',provisionalCutoff?'Corte provisional: '+to:period.end],
    ['Estado del informe',provisionalCutoff?'PROVISIONAL · semana vigente · no constituye cierre semanal':'Semana cerrada'],
    ['Casos relevantes (IDs únicos)',relevant.length],
    ['Incidencias creadas',createdInPeriod.length],
    ['Creadas que siguen abiertas',openNew.length],
    ['Cerradas en la semana',closedThisWeek.length],
    ['Pendientes anteriores',previous.length],
    ['Viviendas afectadas',byDwelling.size],
    ['Propietarios atribuidos (incluye pendiente)',byOwner.size],
    ['Zona horaria de las fechas','Europe/Madrid (CET/CEST)'],
    ['Generado el (Madrid)',localParts(new Date()).date+' '+new Intl.DateTimeFormat('es-ES',{
      timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    }).format(new Date())],
    ['Criterio','Nuevas + cerradas + pendientes previas; cada ID cuenta una sola vez'],
    ['Nota histórica','Sin historial de reaperturas no es posible reconstruir transiciones intermedias']
  ];
  summaryRows.forEach(v=>addSafe(summary,v));
  const buffer=await workbook.xlsx.writeBuffer();
  return {bytes:new Uint8Array(buffer as ArrayBuffer),created:createdInPeriod.length,openNew:openNew.length,closedThisWeek:closedThisWeek.length,previous:previous.length};
}
async function saveReport(community:RecordRow, period:{start:string;end:string}, appUrl:string) {
  const current=await service.from('parking_weekly_reports').select('*').eq('community_id',community.id).eq('period_start',period.start).maybeSingle();
  if(current.error)throw current.error;
  if(current.data && current.data.period_end!==period.end) throw new Error('Stored report period mismatch');
  if(current.data?.state==='ready') return {status:'already_ready',community:community.slug,period};
  if(current.data && current.data.state!=='failed') return {status:'concurrent',community:community.slug,period};
  let record=current.data;
  if(!record) {
    const inserted=await service.from('parking_weekly_reports').insert({
      community_id:community.id,period_start:period.start,period_end:period.end
    }).select().single();
    if(inserted.error) {
      if(inserted.error.code==='23505')return {status:'concurrent',community:community.slug,period};
      throw inserted.error;
    }
    record=inserted.data;
  }
  try {
    const generated=await buildWorkbook(community,period,appUrl);
    const path=community.id+'/'+period.start+'/Informe_Incidencias_'+period.start+'.xlsx';
    // The original artifact is immutable. A retry reuses the existing XLSX,
    // even if new generation timestamps would change its bytes.
    const stored=await service.storage.from(bucket).download(path);
    if(!stored.error && stored.data){
      const oldBytes=new Uint8Array(await stored.data.arrayBuffer());
      if(oldBytes.length<4||oldBytes[0]!==0x50||oldBytes[1]!==0x4b)
        throw new Error('Existing weekly XLSX is not a valid ZIP container; manual review required');
    }else if(stored.error && /not found|404|object not found/i.test(String(stored.error.message||''))){
      const upload=await service.storage.from(bucket).upload(path,generated.bytes,{
        contentType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',upsert:false
      });
      if(upload.error)throw upload.error;
    }else if(stored.error){
      throw stored.error;
    }else{
      throw new Error('Cannot read original report artifact');
    }
    const update=await service.from('parking_weekly_reports').update({
      attachment_path:path,state:'ready',last_error:null,generated_at:new Date().toISOString()
    }).eq('id',record.id);
    if(update.error)throw update.error;
    // The AFTER UPDATE trigger on parking_weekly_reports produces exactly one
    // grouped dispatch. No per-recipient legacy outbox or browser-side loop.
    return {status:'ready',community:community.slug,...generated};
  }catch(e){
    await service.from('parking_weekly_reports').update({state:'failed',last_error:String(e).slice(0,1000)}).eq('id',record.id);
    throw e;
  }
}
// Immutable private versions: never overwrite the previously published workbook.
function weeklyBase(communityId:string,periodStart:string) {
  return communityId+'/'+periodStart;
}
function weeklyOriginal(communityId:string,periodStart:string) {
  return weeklyBase(communityId,periodStart)+'/Informe_Incidencias_'+periodStart+'.xlsx';
}
function weeklyVersionPath(communityId:string,periodStart:string,versionId:string) {
  return weeklyBase(communityId,periodStart)+'/versions/'+versionId+'/informe.xlsx';
}
function allowedWeeklyPath(path:string,communityId:string,periodStart:string) {
  return path===weeklyOriginal(communityId,periodStart)||
    (path.startsWith(weeklyBase(communityId,periodStart)+'/versions/') &&
      /^\/versions\/[0-9a-f-]{36}\/informe\.xlsx$/i.test(path.slice(weeklyBase(communityId,periodStart).length)));
}
function validateCompletedWeek(start:string,end:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end))throw new Error('Invalid period format');
  const a=new Date(start+'T00:00:00Z'),b=new Date(end+'T00:00:00Z');
  if(!Number.isFinite(a.getTime())||!Number.isFinite(b.getTime())||a.toISOString().slice(0,10)!==start||b.toISOString().slice(0,10)!==end||a.getUTCDay()!==1||b.getTime()-a.getTime()!==7*86400000)
    throw new Error('Weekly period must be Monday to next Monday');
  if(madridMidnightUtc(end)>new Date().toISOString())throw new Error('Cannot regenerate an unfinished week');
}
async function readyWeeklyRow(communityId:string,start:string,end:string) {
  const query=await service.from('parking_weekly_reports').select('*')
    .eq('community_id',communityId).eq('period_start',start).maybeSingle();
  if(query.error)throw query.error;
  const record=query.data;
  if(!record||record.state!=='ready'||!record.attachment_path||record.period_end!==end)
    throw new Error('Ready weekly report not found for exact period');
  if(!allowedWeeklyPath(String(record.attachment_path),communityId,start))throw new Error('Unexpected stored report path');
  return record;
}
async function compareAndSwitchWeekly(record:RecordRow, nextPath:string) {
  let query=service.from('parking_weekly_reports').update({
    attachment_path:nextPath,generated_at:new Date().toISOString(),last_error:null
  }).eq('id',record.id).eq('community_id',record.community_id)
    .eq('period_start',record.period_start).eq('state','ready')
    .eq('attachment_path',record.attachment_path);
  query=record.generated_at==null?query.is('generated_at',null):query.eq('generated_at',record.generated_at);
  const result=await query.select('id');
  if(result.error)throw result.error;
  if((result.data||[]).length!==1)throw new Error('Report changed concurrently; no active version was switched');
}
async function readVersionManifest(path:string) {
  const response=await service.storage.from(bucket).download(path);
  if(response.error||!response.data)throw response.error||new Error('Version metadata not found');
  const manifest=JSON.parse(await response.data.text());
  if(!manifest||typeof manifest!=='object')throw new Error('Invalid version metadata');
  return manifest;
}
async function adminRecipients(communityId:string) {
  const memberships=assertData<RecordRow[]>(await service.from('community_members').select('user_id,roles,state').eq('community_id',communityId).eq('state','Activo'),'members');
  const ids=memberships.filter(m=>(m.roles||[]).includes('ADMIN')).map(m=>m.user_id);
  if(!ids.length)return [];
  const profiles=assertData<RecordRow[]>(await service.from('profiles').select('user_id,email,state').in('user_id',ids),'profiles');
  return profiles.filter(p=>p.state==='Activo'&&/^[^ @]+@[^ @]+\.[^ @]+$/.test(p.email||''));
}
function encode64(buffer:Uint8Array) {
  let text='';
  for(let i=0;i<buffer.length;i+=8192)text+=String.fromCharCode(...buffer.slice(i,i+8192));
  return btoa(text);
}
async function privateObjectExists(objectPath:string) {
  const parts=objectPath.split('/');
  const objectName=parts.pop()||'';
  const folder=parts.join('/');
  const listed=await service.storage.from(bucket).list(folder,{
    limit:100,
    search:objectName
  });
  if(listed.error)throw listed.error;
  return (listed.data||[]).some((entry:any)=>entry.name===objectName);
}
async function outboxBody(row:RecordRow,appUrl:string) {
  if(row.event_type==='weekly.report')return {
    subject:'Informe semanal de incidencias - Parking Comunidad',
    body:'Se adjunta el informe semanal en Excel. Su contenido es confidencial.',
    event:{eventType:'weekly.report' as const}
  };
  const table=row.event_type.startsWith('incident.')?'incidents':'requests';
  // case_missing_obsolete_v1: only obsolete creation notifications may be retired.
  const res=await service.from(table).select('*').eq('id',row.entity_id).eq('community_id',row.community_id).maybeSingle();
  if(res.error)throw res.error;
  if(!res.data){
    if(row.event_type==='incident.created'||row.event_type==='request.created')return null;
    throw new Error('Missing case for non-creation event: '+row.event_type);
  }
  const e=res.data as RecordRow;
  const isIncident=table==='incidents';
  const target=isIncident?'openIncident':'openRequest';
  const link=appUrl+'?'+target+'='+encodeURIComponent(e.id);
  const label=isIncident?'Incidencia':'Solicitud';
  const text=row.event_type.endsWith('.created')?'Nueva '+label.toLowerCase() :
    (isIncident?'Incidencia cerrada':'Solicitud resuelta');
  // Do not expose internal close comments or third-party vehicle information.
  const body=[text,'Identificador: '+e.id,'Tipo: '+e.type,
    'Estado: '+e.state,'Abrir expediente (requiere iniciar sesión): '+link].join('\n');
  const event={eventType:row.event_type,
    reference:String(e.id),type:String(e.type||''),status:String(e.state||''),caseUrl:link,
    ...(row.event_type==='request.resolved'?{resolution:/^(aprobada|aprobado|approved)$/i.test(String(e.state||''))?'approved':
        /^(rechazada|rechazado|denegada|denegado|rejected)$/i.test(String(e.state||''))?'rejected':''}:{})};
  if(row.event_type==='request.resolved'&&!event.resolution)
    throw new Error('Unsupported request resolution for operational email');
  return {subject:label+' - '+(row.event_type.endsWith('.created')?'nuevo registro':'resolución'),body,event};
}

// F11.4: three superseded historical documents must never replace the new
// official closing report. Their immutable evidence stays archived.
const F11_4_FINAL_ONLY_IDS=new Set(['82e98a03-9a8f-4a96-bb6f-b3233b769272','2014a6da-6004-4356-ae14-49387033ef93','e4a07773-41f3-4c97-98bf-685db20057cf']);
async function f114ArchivedClosure(client:typeof service,incidentId:string):Promise<boolean>{
  if(!F11_4_FINAL_ONLY_IDS.has(incidentId.toLowerCase()))return false;
  const checked=await client.rpc('parking_f11_4_has_archived_closure',{
    target_incident:incidentId
  });
  if(checked.error)throw new Error('F11.4 archival verification unavailable');
  return checked.data===true;
}

// Historical quarantine is enforced in code, not by deleting or rewriting outbox records.
// Must be set deliberately to the activation instant (UTC) before any future live release.
// A missing/malformed cutoff fails closed, even if the operational kill switch is removed.
function outboxSendNotBefore(): string | null {
  const raw=String(Deno.env.get('PARKING_OUTBOX_SEND_NOT_BEFORE')||'').trim();
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(raw))return null;
  const time=Date.parse(raw);
  if(!Number.isFinite(time)||new Date(time).toISOString()!==raw)return null;
  return raw;
}
function isEligibleOutboxCreation(row:RecordRow,cutoff:string):boolean {
  const timestamp=Date.parse(String(row?.created_at||''));
  return Number.isFinite(timestamp)&&timestamp>=Date.parse(cutoff);
}
// Validate the recorded recipient against current identity, address and community role.
// A missing user id (e.g. deleted profile) is never an authorization to send to a stale email.
function outboxRecipientAuthorizationError(row:RecordRow, profile:RecordRow | null, membership:RecordRow | null):string | null {
  if(!row.recipient_user_id) return 'Notification recipient has no linked user';
  if(!profile || profile.state!=='Activo') return 'Notification recipient profile is not active';
  if(!membership || membership.state!=='Activo') return 'Notification recipient community membership is not active';
  const email=String(profile.email||'').trim().toLowerCase();
  const destination=String(row.recipient_email||'').trim().toLowerCase();
  if(!email || !destination || email!==destination) return 'Notification address no longer matches profile';
  const roles=Array.isArray(membership.roles)?membership.roles:[];
  if(row.recipient_kind==='ADMIN' && !roles.includes('ADMIN')) return 'Notification admin role revoked';
  if(row.recipient_kind==='OWNER' && !roles.includes('PROPIETARIO')) return 'Notification owner role revoked';
  if(!['ADMIN','OWNER'].includes(row.recipient_kind)) return 'Unknown recipient kind';
  return null;
}
// Validate the exact private artifact before attempting to download or send it.
// Never trust an outbox attachment_path as a cross-community Storage capability.
function outboxAttachmentError(row:RecordRow):string | null {
  const path=String(row.attachment_path||'');
  if(row.event_type==='incident.closed'){
    const expected=String(row.community_id)+'/incidents/'+String(row.entity_id)+'/informe-oficial.pdf';
    return path===expected?null:'Incident official PDF path mismatch';
  }
  if(row.event_type==='weekly.report'){
    // A report may be the immutable original or a reviewed immutable version.
    const period=path.split('/')[1]||'';
    const validPeriod=/^\d{4}-\d{2}-\d{2}$/.test(period);
    return validPeriod&&allowedWeeklyPath(path,String(row.community_id),period)
      ?null:'Weekly report attachment path mismatch';
  }
  return path?'Unexpected attachment on non-report event':null;
}
async function processOutbox(appUrl:string,limit=20) {
  if(OPERATIONAL_EMAILS_DISABLED) return {sent:0,failed:0,blocked:0,mode:'MANUAL_ONLY'};
  const cutoff=outboxSendNotBefore();
  if(!cutoff)return {sent:0,failed:0,blocked:0,mode:'HISTORICAL_ISOLATION_NOT_CONFIGURED'};
  const now=new Date();
  const data=assertData<RecordRow[]>(await service.from('parking_notification_outbox').select('*')
    .in('state',['pending','failed','sending'])
    .gte('created_at',cutoff)
    .order('created_at',{ascending:true}).limit(100),'outbox');
  let sent=0,failed=0,blocked=0;
  for(const row of data) {
    if(!isEligibleOutboxCreation(row,cutoff)){blocked++;continue;}
    if(sent+failed>=limit)break;
    if(row.next_attempt_at && new Date(row.next_attempt_at)>now)continue;
    if(row.state==='sending'&&row.locked_until&&new Date(row.locked_until)>now)continue;
    if(['incident.closed','weekly.report'].includes(row.event_type)&&!row.attachment_path){blocked++;continue;}
    const claim=await service.from('parking_notification_outbox').update({
      state:'sending',locked_until:new Date(Date.now()+120000).toISOString(),attempts:row.attempts+1
    }).eq('id',row.id).eq('state',row.state).eq('attempts',row.attempts)
      .gte('created_at',cutoff).select('id').maybeSingle();
    if(claim.error||!claim.data)continue;
    let sendAttempted=false;
    try {
      if(!row.recipient_user_id) throw new Error('Notification recipient has no linked user');
      const p=assertData<RecordRow>(await service.from('profiles').select('state,email').eq('user_id',row.recipient_user_id).single(),'recipient');
      const m=await service.from('community_members').select('state,roles').eq('community_id',row.community_id).eq('user_id',row.recipient_user_id).single();
      const recipientError=outboxRecipientAuthorizationError(row,p,m.error?null:m.data);
      if(recipientError) throw new Error(recipientError);
      const message=await outboxBody(row,appUrl);
      if(message===null){
        // Keep the original row, event and recipient for audit. Never retry an obsolete notification.
        const archived=await service.from('parking_notification_outbox').update({
          state:'obsolete',locked_until:null,
          last_error:'Orphaned creation notice: original case no longer exists; no email sent'
        }).eq('id',row.id).eq('state','sending');
        if(archived.error)throw archived.error;
        blocked++;
        continue;
      }
      const {event}=message;
      const attachmentError=outboxAttachmentError(row);
      if(attachmentError)throw new Error(attachmentError);
      const attachments:any[]=[];
      if(row.attachment_path){
        const download=await service.storage.from(bucket).download(row.attachment_path);
        if(download.error||!download.data)throw download.error||new Error('Missing attachment');
        const bytes=new Uint8Array(await download.data.arrayBuffer());
        if(bytes.length>12*1024*1024)throw new Error('Attachment exceeds size limit');
        if(row.event_type==='incident.closed' &&
          (bytes.length<8 || String.fromCharCode(...bytes.slice(0,5))!=='%PDF-' ||
          !new TextDecoder().decode(bytes.slice(-4096)).includes('%%EOF')))
          throw new Error('Incident attachment is not a complete PDF');
        if(row.event_type==='weekly.report' &&
          (bytes.length<4 || bytes[0]!==0x50 || bytes[1]!==0x4b))
          throw new Error('Weekly attachment is not an XLSX ZIP container');
        attachments.push({filename:row.event_type==='weekly.report'?'Informe_semanal.xlsx':'Informe_incidencia.pdf',content:encode64(bytes)});
      }
      if(Deno.env.get('PARKING_EMAIL_DRY_RUN')!=='false'){
        // Preview is explicit: never mark an unsent notification as sent.
        await service.from('parking_notification_outbox').update({
          state:'pending',locked_until:null,attempts:row.attempts
        }).eq('id',row.id);
        blocked++;
        continue;
      }
      // Explicitly gated PRIMARY Resend and SECONDARY MailApp. Never broadcast
      // to both providers; fallback only after definitive Resend rejection.
      if(Deno.env.get('PARKING_EMAIL_TRANSPORT')!=='resend-with-mailapp-fallback')
        throw new Error('Dual operational mail transport not explicitly enabled');
      if(!Deno.env.get('RESEND_API_KEY') || !Deno.env.get('RESEND_FROM_EMAIL'))
        throw new Error('Resend server-side credentials not configured');
      if(!Deno.env.get('PARKING_MAILAPP_WEBAPP_URL') || !Deno.env.get('PARKING_MAILAPP_BRIDGE_SECRET'))
        throw new Error('MailApp backup server-side credentials not configured');
      // Resend's idempotency is time-limited and cannot guarantee recipient delivery. Fail closed:
      // before the network send, lock for manual reconciliation if delivery is ambiguous.
      const manualHold='2099-12-31T00:00:00.000Z';
      const reserved=await service.from('parking_notification_outbox')
        .update({locked_until:manualHold,next_attempt_at:manualHold})
        .eq('id',row.id).eq('state','sending').select('id').maybeSingle();
      if(reserved.error||!reserved.data)throw reserved.error||new Error('Send lock not acquired');
      sendAttempted=true;
      const providerMessageId = await sendWithPrimaryFailover({
        outboxId:row.id,recipient:row.recipient_email,
        event:event as Parameters<typeof sendWithPrimaryFailover>[0]['event'],attachments
      },{
        resend:{apiKey:Deno.env.get('RESEND_API_KEY')||'',from:Deno.env.get('RESEND_FROM_EMAIL')||'',appUrl},
        mailapp:{url:Deno.env.get('PARKING_MAILAPP_WEBAPP_URL')||'',
          secret:Deno.env.get('PARKING_MAILAPP_BRIDGE_SECRET')||''}
      });
      const saved=await service.from('parking_notification_outbox').update({
        state:'sent',provider_message_id:providerMessageId,locked_until:null,next_attempt_at:null,
        sent_at:new Date().toISOString(),last_error:null
      }).eq('id',row.id).eq('state','sending');
      if(saved.error)throw saved.error;
      sent++;
    }catch(err) {
      // Do not blindly retry after potential acceptance by either provider.
      // A human must reconcile the mailbox and outbox record before requeueing.
      const manualHold='2099-12-31T00:00:00.000Z';
      const delay=sendAttempted?manualHold:
        new Date(Date.now()+Math.min(24,2**Math.min(row.attempts+1,5))*3600000).toISOString();
      const failure=await service.from('parking_notification_outbox').update({
        state:'failed',locked_until:null,
        last_error:(sendAttempted?'REVISIÓN MANUAL: entrega de correo incierta. ':'')+String(err).slice(0,390),
        next_attempt_at:delay
      }).eq('id',row.id).eq('state','sending');
      if(failure.error)console.error('Could not preserve outbox failure state for '+row.id);
      failed++;
    }
  }
  return {sent,failed,blocked};
}
async function authenticatedAdmin(req:Request, communityId:string) {
  const token=(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token)throw new Error('Missing authorization');
  const auth=await service.auth.getUser(token);
  if(auth.error||!auth.data.user)throw new Error('Invalid session');
  const id=auth.data.user.id;
  const p=assertData<RecordRow>(await service.from('profiles').select('is_root,state').eq('user_id',id).single(),'profile');
  if(p.state!=='Activo')throw new Error('Inactive profile');
  if(p.is_root)return id;
  const membership=assertData<RecordRow>(await service.from('community_members').select('roles,state').eq('community_id',communityId).eq('user_id',id).single(),'membership');
  if(membership.state!=='Activo'||!(membership.roles||[]).includes('ADMIN'))throw new Error('ADMIN required');
  return id;
}
// CONTROL may register an incident but must never receive broad ADMIN rights.
// This is used only for the initial event document after its photos are linked.
// Official document authorization always evaluates the current session and property.
async function authenticatedOfficialPdfReader(req:Request, incident:RecordRow) {
  const token=(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token)throw new Error('Missing authorization');
  const auth=await service.auth.getUser(token);
  if(auth.error||!auth.data.user)throw new Error('Invalid session');
  const id=auth.data.user.id;
  const profile=assertData<RecordRow>(await service.from('profiles').select('is_root,state').eq('user_id',id).single(),'profile');
  if(profile.state!=='Activo')throw new Error('Inactive profile');
  if(profile.is_root)return id;
  const membership=assertData<RecordRow>(await service.from('community_members').select('roles,state').eq('community_id',incident.community_id).eq('user_id',id).single(),'membership');
  if(membership.state!=='Activo')throw new Error('Inactive membership');
  const roles=Array.isArray(membership.roles)?membership.roles:[];
  if(roles.includes('ADMIN'))return id;
  if(!roles.includes('PROPIETARIO'))throw new Error('Not authorized to read official incident PDF');
  if(!incident.dwelling_id)throw new Error('Incident has no attributable dwelling');
  const dwelling=assertData<RecordRow[]>(await service.from('dwellings').select('id').eq('id',incident.dwelling_id).eq('community_id',incident.community_id).eq('responsible_user_id',id).limit(1),'authorized dwelling');
  if(!dwelling.length)throw new Error('Incident dwelling is not assigned to owner');
  return id;
}
Deno.serve(async (req:Request)=>{
  const origin=req.headers.get('origin');
  if(req.method==='OPTIONS')return optionsResponse(origin);
  if(req.method!=='POST'||!isAllowedOrigin(origin))return jsonResponse(403,{error:'Forbidden'},origin);
  if(!url||!serviceKey)return jsonResponse(503,{error:'Server not configured'},origin);
  try {
    const body=await req.json();
    const action=String(body.action||'');
    const appUrl=String(Deno.env.get('PARKING_APP_URL')||'').replace(/\/$/,'');
    if(!/^https:\/\//.test(appUrl)&&!/^http:\/\/127\.0\.0\.1(?::\d+)?/.test(appUrl))throw new Error('PARKING_APP_URL missing or invalid');
    // Protected, side-effect-free-to-business-data transport probe.
    // Requires an independent server-only diagnostic key. It never queries
    // notification tables and cannot run MailApp due to an invalid recipient.
    if(action==='diagnose-mailapp') {
      if(!OPERATIONAL_EMAILS_DISABLED)
        throw new Error('MailApp diagnostic unavailable while operational mail is enabled');
      const diagnosticSecret=Deno.env.get('PARKING_MAILAPP_DIAGNOSTIC_SECRET')||'';
      if(diagnosticSecret.length<32 ||
         req.headers.get('x-parking-diagnostic-secret')!==diagnosticSecret)
        return jsonResponse(403,{ok:false,error:'Forbidden'},origin);
      const connection=await diagnoseMailAppConnection({
        url:Deno.env.get('PARKING_MAILAPP_WEBAPP_URL')||'',
        secret:Deno.env.get('PARKING_MAILAPP_BRIDGE_SECRET')||''
      });
      return jsonResponse(200,{...connection,mode:'MANUAL_ONLY'},origin);
    }
    if(action==='tick') {
      const secret=Deno.env.get('PARKING_CRON_SECRET');
      if(!secret||req.headers.get('x-parking-cron-secret')!==secret)throw new Error('Unauthorized scheduler');
      const local=localParts();
      const reports=[];
      if(local.weekday==='Mon'&&local.hour>=8) {
        const period=previousWeek();
        const communities=assertData<RecordRow[]>(await service.from('communities').select('id,name,slug').eq('state','Activo'),'communities');
        for(const c of communities)try{reports.push(await saveReport(c,period,appUrl))}catch(e){reports.push({community:c.slug,error:String(e)})}
      }
      // Server preparation is independent from email and disabled by default.
      const documents=await prepareGroupedOfficialPdfs(service,{
        enabled:Deno.env.get('PARKING_DOCUMENT_PREPARATION_ENABLED')==='true',
        limit:10
      });
      // Legacy per-recipient outbox is NEVER processed by the scheduler.
      // Only the grouped worker may send operational email, behind 3 gates.
      const automaticHistoricalDrain=
        Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_AUTO_DRAIN_ENABLED')==='true';
      // Full-access GET /usage key is deliberately distinct from the existing
      // sending key. Missing/forbidden API access fails closed for automation.
      const quotaEnabled=Deno.env.get('PARKING_RESEND_QUOTA_GUARD_ENABLED')==='true';
      const quotaBudget=quotaEnabled
        ?new ResendQuotaBudget(Deno.env.get('PARKING_RESEND_USAGE_API_KEY')||'',10)
        :undefined;
      // One-time read-only provider connectivity check with all send gates
      // blocked. It never performs POST /emails or modifies outbox records.
      const quotaPreflight=quotaBudget&&OPERATIONAL_EMAILS_DISABLED&&
        Deno.env.get('PARKING_RESEND_USAGE_PREFLIGHT_ENABLED')==='true'
        ?await quotaBudget.reserve(1,'operational'):null;
      const mailSettings={
        disabled:OPERATIONAL_EMAILS_DISABLED,
        quotaBudget,
        requireQuotaForAutomatic:true,
        enabled:Deno.env.get('PARKING_GROUPED_EMAIL_ENABLED')==='true',
        dryRun:Deno.env.get('PARKING_EMAIL_DRY_RUN')!=='false',
        cutoff:outboxSendNotBefore(),
        approvedDispatchIds:Deno.env.get('PARKING_GROUPED_ALLOWED_DISPATCH_IDS'),
        designatedAdminEmail:Deno.env.get('PARKING_GROUPED_ADMIN_EMAIL'),
        newEventsEnabled:Deno.env.get('PARKING_GROUPED_NEW_EVENTS_ENABLED')==='true',
        newEventsCutoff:Deno.env.get('PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE'),
        weeklyAutoEnabled:Deno.env.get('PARKING_GROUPED_WEEKLY_AUTO_ENABLED')==='true',
        dwellingAssignedEmailEnabled:
          Deno.env.get('PARKING_INCIDENT_DWELLING_ASSIGNED_EMAIL_ENABLED')==='true',
        resend:{
          apiKey:Deno.env.get('RESEND_API_KEY')||'',
          from:Deno.env.get('RESEND_FROM_EMAIL')||'',appUrl
        }
      };
      const outbox=await processGroupedDispatch(service,appUrl,mailSettings);
      // Independent opt-in auto lane: excludes replay and non-F11.3 events.
      const dwellingAssignedAuto=Deno.env.get('PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_ENABLED')==='true'
        ?await processGroupedDispatch(service,appUrl,{
          ...mailSettings,approvedDispatchIds:null,newEventsEnabled:false,
          newEventsCutoff:Deno.env.get('PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_NOT_BEFORE'),
          weeklyAutoEnabled:false,dwellingAutoOnly:true
        })
        :{mode:'F11_3_AUTO_DISABLED',sent:0,failed:0,blocked:0};
      // A second, independently enabled lane for individually reviewed
      // historical OPENING notices only. Disabled unless explicitly configured.
      // It never weakens the automatic cutoff or releases HELD recovery.
      const reviewedBacklog=Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED')==='true'
        ?await processGroupedDispatch(service,appUrl,{
          ...mailSettings,
          newEventsEnabled:false,
          approvedDispatchIds:automaticHistoricalDrain?null:
            Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_DISPATCH_IDS'),
          reviewedOpenIncidentOrigin:automaticHistoricalDrain?'reviewed_open':
            Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_ORIGIN') as
              'live'|'recovery'|'reviewed_open'|'reviewed_correction',
          reviewedOpenIncidentOnly:true,
          reviewedOpenAutoDrain:automaticHistoricalDrain,
          reviewedOpenAutoCommunityId:Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_AUTO_COMMUNITY_ID'),
          weeklyAutoEnabled:false
        })
        :{mode:'REVIEWED_BACKLOG_DISABLED',sent:0,failed:0,blocked:0};
      return jsonResponse(200,{ok:true,local,reports,documents,outbox,dwellingAssignedAuto,reviewedBacklog,
        ...(quotaPreflight?{quotaPreflight}:{}),
        dryRun:OPERATIONAL_EMAILS_DISABLED||Deno.env.get('PARKING_EMAIL_DRY_RUN')!=='false'},origin);
    }
    // The official PDF is authorized by the incident and stored privately.
    // Historic incidents may legitimately have no notification recipients.
    if(action==='operational-preflight') {
      // Read-only, authenticated ROOT view: never sends, queues, uploads,
      // approves historic recovery or modifies Cron/Edge secrets.
      const communityId=String(body.community_id||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(communityId))
        throw new Error('Invalid community id');
      const reviewer=await authenticatedAdmin(req,communityId);
      const reviewerProfile=assertData<RecordRow>(await service.from('profiles')
        .select('is_root,state').eq('user_id',reviewer).single(),'ROOT preflight profile');
      if(reviewerProfile.is_root!==true||reviewerProfile.state!=='Activo')
        throw new Error('ROOT required for mail preflight');
      const templates=await inspectResendTemplates(
        Deno.env.get('RESEND_PREFLIGHT_API_KEY')||'');
      const queue=await service.from('parking_notification_dispatch')
        .select('event_type,state,origin,release_state,created_at')
        .eq('community_id',communityId).limit(1000);
      const grouped=queue.data||[];
      const counters={pending:0,held:0,sent:0,failed:0,obsolete:0};
      for(const row of grouped){
        if(row.release_state==='held')counters.held++;
        else if(row.state==='sent')counters.sent++;
        else if(row.state==='failed')counters.failed++;
        else if(row.state==='obsolete')counters.obsolete++;
        else counters.pending++;
      }
      const gates={
        killSwitchDisabled:!OPERATIONAL_EMAILS_DISABLED,
        groupedEnabled:Deno.env.get('PARKING_GROUPED_EMAIL_ENABLED')==='true',
        dryRun:Deno.env.get('PARKING_EMAIL_DRY_RUN')!=='false',
        testMailEnabled:Deno.env.get('PARKING_TEST_MAIL_ENABLED')==='true',
        documentPreparationEnabled:Deno.env.get('PARKING_DOCUMENT_PREPARATION_ENABLED')==='true',
        cutoffPresent:outboxSendNotBefore()!==null,
        newEventsEnabled:Deno.env.get('PARKING_GROUPED_NEW_EVENTS_ENABLED')==='true',
        newEventsCutoff:Deno.env.get('PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE')||null,
        weeklyAutoEnabled:Deno.env.get('PARKING_GROUPED_WEEKLY_AUTO_ENABLED')==='true',
        dwellingAssignedEmailEnabled:
          Deno.env.get('PARKING_INCIDENT_DWELLING_ASSIGNED_EMAIL_ENABLED')==='true',
        dwellingAssignedAutoEnabled:Deno.env.get('PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_ENABLED')==='true',
        dwellingAssignedAutoCutoffConfigured:!!Deno.env.get('PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_NOT_BEFORE'),
        reviewedOpenIncidentBacklogEnabled:Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED')==='true',
        reviewedOpenIncidentIdsConfigured:!!Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_DISPATCH_IDS'),
        reviewedOpenIncidentOrigin:Deno.env.get('PARKING_REVIEWED_OPEN_INCIDENT_ORIGIN')||null
      };
      return jsonResponse(200,{
        ok:true,readOnly:true,templates,queueAvailable:!queue.error,
        counts:queue.error?null:counters,gates,
        contractVersion:'mail-release-e1-v1',
        edgeCapabilities:{compactDwelling:true,detailedTemplateDiff:true,requestPreview:true},
        readyForReview:templates.ready&&!queue.error&&gates.cutoffPresent,
        preflightSendsNoMail:true
      },origin);
    }
    if(action==='admin-email-test') {
      // Only a verified active ROOT may inspect or perform a one-shot test.
      // Neither ADMIN alone nor a client-supplied recipient is sufficient.
      // Never claims, approves or mutates a real dispatch.
      const communityId=String(body.community_id||'');
      if(!/^[a-f0-9]{8}-[a-f0-9-]{27,}$/i.test(communityId))
        throw new Error('Invalid community id');
      const caller=await authenticatedAdmin(req,communityId);
      const access=(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
      const auth=await service.auth.getUser(access);
      if(auth.error||!auth.data.user||auth.data.user.id!==caller)
        throw new Error('Invalid ROOT session');
      const memberResult=await service.from('community_members')
        .select('roles,state').eq('community_id',communityId)
        .eq('user_id',caller).maybeSingle();
      if(memberResult.error)
        throw new Error('Cannot validate community membership: '+
          String(memberResult.error.message||'query failed'));
      const profile=assertData<RecordRow>(await service.from('profiles')
        .select('email,state,is_root').eq('user_id',caller).single(),'test ADMIN profile');
      const email=String(profile.email||'').trim().toLowerCase();
      if(profile.state!=='Activo'||!email||
         email!==String(auth.data.user.email||'').trim().toLowerCase())
        throw new Error('Verified active ROOT login required');
      const command=String(body.command||'');
      const {isRoot}=authorizeAdminMailTestAccess(profile,memberResult.data,command);
      const rootAllowed=Deno.env.get('PARKING_TEST_MAIL_ALLOWED_ROOT_ID')===caller;
      const configured=String(Deno.env.get('PARKING_TEST_MAIL_ALLOWED_EMAIL')||'')
        .trim().toLowerCase();
      const testRecipient=rootAllowed&&
        /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(configured)&&
        !configured.endsWith('.invalid')?configured:null;
      if(command==='list'){
        const candidates=await listAdminMailCandidates(service,communityId);
        return jsonResponse(200,{ok:true,readOnly:true,candidates},origin);
      }
      if(command==='preview-synthetic'){
        // Real auth/role checks above; fixture builder has no access to service,
        // queue, Storage, send pathways or the real community's data.
        const scenario=String(body.scenario||'');
        const preview=scenario.startsWith('incident-')
          ?previewSyntheticIncidentEmail(scenario,appUrl)
          :previewSyntheticRequestEmail(scenario,appUrl);
        return jsonResponse(200,{ok:true,...preview},origin);
      }
      const dispatchId=String(body.dispatch_id||'');
      // Only an exact server-side allowlist can override the ROOT login's
      // address. Without it, previews remain read-only and show no test target.
      const common={communityId,dispatchId,adminEmail:testRecipient||email,appUrl,
        designatedAdminEmail:Deno.env.get('PARKING_GROUPED_ADMIN_EMAIL')};
      if(command==='preview'){
        const preview=await previewAdminMailTest(service,common);
        const permitted=isRoot&&!!testRecipient&&Deno.env.get('PARKING_TEST_MAIL_ENABLED')==='true'&&
          Deno.env.get('OPERATIONAL_EMAILS_DISABLED')==='true'&&
          Deno.env.get('PARKING_EMAIL_DRY_RUN')==='true'&&
          Deno.env.get('PARKING_GROUPED_EMAIL_ENABLED')!=='true'&&
          Deno.env.get('PARKING_TEST_MAIL_LINKS_VERIFIED')==='true'&&
          rootAllowed&&
          Deno.env.get('PARKING_TEST_MAIL_ALLOWED_EMAIL')?.trim().toLowerCase()===testRecipient&&
          (Deno.env.get('PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS')||'')
            .split(',').map(x=>x.trim().toLowerCase()).includes(dispatchId.toLowerCase());
        return jsonResponse(200,{ok:true,...preview,
          testTo:testRecipient,sendEnabled:!!permitted},origin);
      }
      if(command==='send'){
        if(!testRecipient)throw new Error('ROOT test recipient is not authorized');
        const result=await sendAdminMailTest(service,{
          ...common,adminId:caller,isRoot,
          reviewedFingerprint:String(body.reviewed_fingerprint||''),
          confirmedRecipient:String(body.confirmed_recipient||''),
          confirmation:String(body.confirmation||''),
          env:{
            PARKING_TEST_MAIL_ENABLED:Deno.env.get('PARKING_TEST_MAIL_ENABLED'),
            OPERATIONAL_EMAILS_DISABLED:Deno.env.get('OPERATIONAL_EMAILS_DISABLED'),
            PARKING_EMAIL_DRY_RUN:Deno.env.get('PARKING_EMAIL_DRY_RUN'),
            PARKING_GROUPED_EMAIL_ENABLED:Deno.env.get('PARKING_GROUPED_EMAIL_ENABLED'),
            PARKING_TEST_MAIL_LINKS_VERIFIED:Deno.env.get('PARKING_TEST_MAIL_LINKS_VERIFIED'),
            PARKING_TEST_MAIL_ALLOWED_ROOT_ID:Deno.env.get('PARKING_TEST_MAIL_ALLOWED_ROOT_ID'),
            PARKING_TEST_MAIL_ALLOWED_EMAIL:Deno.env.get('PARKING_TEST_MAIL_ALLOWED_EMAIL'),
            PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS:Deno.env.get('PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS'),
            PARKING_GROUPED_ADMIN_EMAIL:Deno.env.get('PARKING_GROUPED_ADMIN_EMAIL')
          },
          resend:{apiKey:Deno.env.get('RESEND_API_KEY')||'',
            from:Deno.env.get('RESEND_FROM_EMAIL')||'',appUrl}
        });
        return jsonResponse(200,result,origin);
      }
      throw new Error('Invalid ADMIN mail test action');
    }
    if(action==='historical-pdf-correction-preflight'||action==='historical-pdf-correction-issue'){
      const incidentId=String(body.incident_id||'').trim().toLowerCase();
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(incidentId))
        throw new Error('Invalid incident id');
      const incident=assertData<RecordRow>(await service.from('incidents')
        .select('id,community_id,state').eq('id',incidentId).single(),'incident');
      const actor=await authenticatedAdmin(req,incident.community_id);
      // A SEPARATE kill switch. Historical issuance stays unchanged.
      if(Deno.env.get('PARKING_HISTORICAL_PDF_CORRECTION_ENABLED')!=='true')
        return jsonResponse(200,{ok:true,eligible:false,reason:'DISABLED'},origin);
      const permitted=(Deno.env.get('PARKING_HISTORICAL_PDF_ALLOWED_IDS')||'')
        .toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
      if(!permitted.includes(incidentId))
        return jsonResponse(200,{ok:true,eligible:false,reason:'NOT_ALLOWLISTED'},origin);
      if(action==='historical-pdf-correction-preflight'){
        try{
          const checked=await inspectHistoricalPdfCorrection(service,incidentId);
          return jsonResponse(200,{ok:true,...checked},origin);
        }catch(error){
          const reason=String(error).match(/HISTORICAL_PDF_[A-Z_]+/)?.[0]||
            'HISTORICAL_PDF_CORRECTION_PREFLIGHT_FAILED';
          return jsonResponse(200,{ok:true,eligible:false,reason},origin);
        }
      }
      const issued=await saveHistoricalPdfCorrection(service,{
        incidentId,actorId:actor,sourceHash:String(body.source_sha256||''),
        originalPdfHash:String(body.original_pdf_sha256||''),
        pdfBase64:String(body.pdf_base64||''),
        confirmation:String(body.confirmation||'')
      });
      return jsonResponse(200,issued,origin);
    }
    if(action==='download-original-historical-pdf'){
      const incidentId=String(body.incident_id||'').trim().toLowerCase();
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(incidentId))
        throw new Error('Invalid incident id');
      const incident=assertData<RecordRow>(await service.from('incidents')
        .select('id,community_id').eq('id',incidentId).single(),'incident');
      await authenticatedAdmin(req,incident.community_id);
      const original=assertData<RecordRow>(
        await service.from('parking_historical_pdf_issuances')
          .select('object_path,pdf_sha256,issued_at')
          .eq('community_id',incident.community_id).eq('incident_id',incident.id)
          .single(),'original issuance');
      if(await f114ArchivedClosure(service,incident.id))
        throw new Error('F11.4: superseded PDF is not the current incident report');
      const expected=historicalPath(incident.community_id,incident.id);
      if(original.object_path!==expected||!await privateObjectExists(expected))
        throw new Error('Original immutable historical PDF not found');
      const signed=await service.storage.from(bucket).createSignedUrl(expected,60);
      if(signed.error||!signed.data?.signedUrl)
        throw signed.error||new Error('Original historical PDF unavailable');
      return jsonResponse(200,{
        ok:true,url:signed.data.signedUrl,document_kind:'HISTORICAL_REISSUE_ARCHIVED_V1',
        pdf_sha256:original.pdf_sha256,issued_at:original.issued_at
      },origin);
    }
    if(action==='historical-pdf-preflight'||action==='historical-pdf-issue') {
      const incidentId=String(body.incident_id||'').trim().toLowerCase();
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(incidentId))
        throw new Error('Invalid incident id');
      const incident=assertData<RecordRow>(await service.from('incidents')
        .select('id,community_id,state').eq('id',incidentId).single(),'incident');
      const actor=await authenticatedAdmin(req,incident.community_id);
      // Feature-off by default and single-incident pilot allowlist.
      if(Deno.env.get('PARKING_HISTORICAL_PDF_REISSUE_ENABLED')!=='true')
        return jsonResponse(200,{ok:true,eligible:false,reason:'DISABLED'},origin);
      const permitted=(Deno.env.get('PARKING_HISTORICAL_PDF_ALLOWED_IDS')||'')
        .toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
      if(!permitted.includes(incidentId))
        return jsonResponse(200,{ok:true,eligible:false,reason:'NOT_ALLOWLISTED'},origin);
      if(action==='historical-pdf-preflight') {
        try {
          const inspection=await inspectHistoricalPdfReissue(service,incidentId);
          return jsonResponse(200,{ok:true,...inspection},origin);
        } catch(error) {
          const reason=String(error).match(/HISTORICAL_PDF_[A-Z_]+/)?.[0]||
            'HISTORICAL_PDF_PREFLIGHT_FAILED';
          return jsonResponse(200,{ok:true,eligible:false,reason},origin);
        }
      }
      const issued=await saveHistoricalPdfReissue(service,{
        incidentId,actorId:actor,sourceHash:String(body.source_sha256||''),
        pdfBase64:String(body.pdf_base64||''),
        confirmation:String(body.confirmation||'')
      });
      // No mail dispatch update, recipient release or incident rewrite.
      return jsonResponse(200,issued,origin);
    }
    if(action==='inspect-doc01-1713mst-readonly'){
      // ROOT-only forensic inspection. Fixed incident allowlist, no writes,
      // provider access, upload or mutation of held/sent dispatches.
      if(String(body.incident_id||'')!==DOC01_REVIEW_INCIDENT)
        return jsonResponse(400,{ok:false,code:'DOC01_TARGET_NOT_ALLOWED'},origin);
      const incident=assertData<RecordRow>(await service.from('incidents')
        .select('id,community_id').eq('id',DOC01_REVIEW_INCIDENT).single(),'incident');
      const actor=await authenticatedAdmin(req,incident.community_id);
      const profile=assertData<RecordRow>(await service.from('profiles')
        .select('is_root,state').eq('user_id',actor).single(),'DOC01 reviewer');
      if(profile.is_root!==true||profile.state!=='Activo')
        return jsonResponse(403,{ok:false,code:'DOC01_ROOT_REQUIRED'},origin);
      return jsonResponse(200,{ok:true,...await inspect1713MstOfficialPdf(service)},origin);
    }
    if(action==='prepare-official-pdf') {
      // Prepare the official closed-incident PDF immediately after close confirmation.
      // Requires ADMIN/ROOT, verifies closed state, sealed snapshot, and prepares PDF.
      // Never sends mail; PDF availability is independent of email notifications.
      const incidentId=String(body.incident_id||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(incidentId))throw new Error('Invalid incident id');
      const incident=assertData<RecordRow>(await service.from('incidents')
        .select('id,community_id,dwelling_id,state,closed_at').eq('id',incidentId).single(),'incident');
      const actor=await authenticatedAdmin(req,incident.community_id);
      // ADMIN/ROOT only: immediate preparation is always enabled for a valid
      // closed incident with a frozen event snapshot. This does not enable cron.
      if(incident.state!=='Cerrada')throw new Error('Official PDF requires a closed case');

      // Verify a sealed closing event snapshot exists and corresponds to this closure.
      const dispatch=await service.from('parking_notification_dispatch')
        .select('id,event_snapshot,attachment_path,state,event_at')
        .eq('community_id',incident.community_id)
        .eq('entity_id',incident.id)
        .eq('event_type','incident.closed')
        .eq('origin','live')
        .in('release_state',['approved','held'])
        .maybeSingle();
      if(dispatch.error||!dispatch.data)throw dispatch.error||new Error('No closing dispatch found');
      const eventPath=incident.community_id+'/incidents/'+incident.id+
        '/closing-'+dispatch.data.id+'.pdf';
      if(dispatch.data.attachment_path &&
         dispatch.data.attachment_path!==eventPath)
        throw new Error('Unexpected closing document path');
      if(dispatch.data.event_snapshot?.official_document?.schema!=='parking-official-document-v1')
        throw new Error('Missing sealed closing snapshot');

      // Verify the closure timestamp matches the dispatch event time.
      if(dispatch.data.event_at && incident.closed_at){
        const dispatchAt=new Date(dispatch.data.event_at).getTime();
        const closedAt=new Date(incident.closed_at).getTime();
        if(dispatchAt!==closedAt)throw new Error('Closing event timestamp mismatch');
      }

      const expected=incident.community_id+'/incidents/'+incident.id+'/informe-oficial.pdf';
      if(dispatch.data.attachment_path===eventPath){
        if(!await privateObjectExists(eventPath) ||
           !await privateObjectExists(expected))
          return jsonResponse(409,{
            ok:false,error:'Linked official PDF is missing; document review required'
          },origin);

        return jsonResponse(200,{
          ok:true,prepared:false,already_exists:true,path:expected
        },origin);
      }

      // Prepare the PDF immediately using the existing renderer.
      // This authenticated action is independent of the cron-wide flag.
      // Never rebuild a PDF from mutable fields or overwrite a conflicting report.

      try {
        const result=await prepareGroupedOfficialPdfs(
          service,{enabled:true,limit:1,incidentId:incident.id}
        );
        if(result.ready!==1 || result.blocked!==0){
          const code=result.failureCode||'OFFICIAL_PDF_PREPARE_INCOMPLETE';
          console.warn('DOC01 prepare result',dispatch.data.id,code);
          return jsonResponse(409,{
            ok:false,code,error:'Official PDF preparation blocked; review required'
          },origin);
        }

        const linked=await service.from('parking_notification_dispatch')
          .select('attachment_path')
          .eq('id',dispatch.data.id)
          .eq('community_id',incident.community_id)
          .single();

        if(linked.error || linked.data?.attachment_path!==eventPath)
          throw new Error('Official PDF binding not confirmed');

        if(!await privateObjectExists(eventPath) ||
           !await privateObjectExists(expected)){
          return jsonResponse(500,{ok:false,error:'PDF preparation failed: document not found after preparation'},origin);
        }
        return jsonResponse(200,{ok:true,prepared:true,path:expected},origin);
      } catch(e){
        const code=officialPdfFailureCode(e);
        console.warn('DOC01 prepare failure',dispatch.data.id,code);
        return jsonResponse(500,{
          ok:false,code,error:'Official PDF preparation failed; review required'
        },origin);
      }
    }
    if(action==='download-official-pdf') {
      const incidentId=String(body.incident_id||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(incidentId))throw new Error('Invalid incident id');
      const incident=assertData<RecordRow>(await service.from('incidents')
        .select('id,community_id,dwelling_id,state').eq('id',incidentId).single(),'incident');
      await authenticatedOfficialPdfReader(req,incident);
      if(incident.state!=='Cerrada')throw new Error('Official PDF requires a closed case');
      const expected=incident.community_id+'/incidents/'+incident.id+'/informe-oficial.pdf';
      if(!await privateObjectExists(expected) &&
         Deno.env.get('PARKING_DOCUMENT_PREPARATION_ENABLED')==='true'){
        // A click can only render from a sealed closing snapshot, never the
        // mutable current case. Historical reports are never overwritten.
        await prepareGroupedOfficialPdfs(service,{enabled:true,limit:1,incidentId:incident.id});
      }
      if(!await privateObjectExists(expected)){
        // For the three cases with superseded closing episodes, do not
        // expose archived V1/V2 while the definitive report is preparing.
        if(await f114ArchivedClosure(service,incident.id))
          return jsonResponse(200,{
            ok:false,missing:true,code:'PDF_NOT_FOUND',
            message:'El PDF del cierre definitivo todavía no está preparado.'
          },origin);
        // Later historical issue is a NEW document; never mislabel it as a
        // frozen official closing snapshot or change email attachments.
        // Prefer immutable V2 rectification if it exists. Original V1 is
        // retained and accessible to ADMIN via download-original-historical-pdf.
        const corrected=await service.from('parking_historical_pdf_corrections')
          .select('object_path,issued_at,document_kind,original_pdf_sha256')
          .eq('community_id',incident.community_id).eq('incident_id',incident.id)
          .maybeSingle();
        if(!corrected.error&&corrected.data){
          const path=historicalCorrectionPath(incident.community_id,incident.id);
          if(corrected.data.document_kind!=='HISTORICAL_REISSUE_CORRECTED_V2'||
             corrected.data.object_path!==path)
            throw new Error('Historical corrected PDF metadata mismatch');
          if(!await privateObjectExists(path))
            return jsonResponse(409,{
              ok:false,error:'Corrected historical document missing; review required'
            },origin);
          const signed=await service.storage.from(bucket).createSignedUrl(path,60);
          if(signed.error||!signed.data?.signedUrl)
            throw signed.error||new Error('Corrected historical PDF unavailable');
          return jsonResponse(200,{
            ok:true,url:signed.data.signedUrl,
            document_kind:'HISTORICAL_REISSUE_CORRECTED_V2',
            issued_at:corrected.data.issued_at,
            original_pdf_sha256:corrected.data.original_pdf_sha256
          },origin);
        }
        const historical=await service.from('parking_historical_pdf_issuances')
          .select('object_path,issued_at,document_kind')
          .eq('community_id',incident.community_id).eq('incident_id',incident.id)
          .maybeSingle();
        // Compatible with the period before the additive migration is approved.
        if(!historical.error&&historical.data){
          const historicalPathExpected=historicalPath(incident.community_id,incident.id);
          if(historical.data.document_kind!=='HISTORICAL_REISSUE'||
             historical.data.object_path!==historicalPathExpected)
            throw new Error('Historical PDF metadata mismatch');
          if(!await privateObjectExists(historicalPathExpected))
            return jsonResponse(409,{ok:false,error:'Historical PDF record has no stored file'},origin);
          const signed=await service.storage.from(bucket).createSignedUrl(historicalPathExpected,60);
          if(signed.error||!signed.data?.signedUrl)
            throw signed.error||new Error('Historical report unavailable');
          return jsonResponse(200,{
            ok:true,url:signed.data.signedUrl,document_kind:'HISTORICAL_REISSUE',
            issued_at:historical.data.issued_at
          },origin);
        }
      }
      if(!await privateObjectExists(expected)){
        return jsonResponse(200,{
          ok:false,
          missing:true,
          code:'PDF_NOT_FOUND',
          message:'El PDF oficial todavía no está preparado.'
        },origin);
      }
      const signed=await service.storage.from(bucket).createSignedUrl(expected,60);
      if(signed.error||!signed.data?.signedUrl)throw signed.error||new Error('Official PDF missing from private storage');
      return jsonResponse(200,{ok:true,url:signed.data.signedUrl},origin);
    }
    if(action==='upload-pdf') {
      const incidentId=String(body.incident_id||'');
      const audience=String(body.audience||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(incidentId))throw new Error('Invalid incident id');
      if(audience!=='ADMIN')throw new Error('Only the official incident PDF can be uploaded');
      const incident=assertData<RecordRow>(
        await service.from('incidents').select('id,community_id,state').eq('id',incidentId).single(),
        'incident'
      );
      await authenticatedAdmin(req,incident.community_id);
      if(incident.state!=='Cerrada')throw new Error('Only closed incidents accept final reports');
      // DOC-01: sealed closing events must never be replaced with a browser PDF.
      // Preserve the legacy recovery path solely for cases without a sealed closure.
      const seal=await service.from('parking_notification_dispatch')
        .select('id,event_snapshot').eq('community_id',incident.community_id)
        .eq('entity_id',incident.id).eq('event_type','incident.closed')
        .eq('origin','live').in('release_state',['approved','held']);
      if(seal.error)throw new Error('OFFICIAL_PDF_SEAL_CHECK_FAILED');
      if((seal.data||[]).some(row=>row.event_snapshot?.official_document?.schema==='parking-official-document-v1'))
        return jsonResponse(409,{
          ok:false,code:'OFFICIAL_PDF_SEALED_EVENT_BROWSER_UPLOAD_BLOCKED',
          error:'Official PDF must be prepared from the sealed closure; document review required'
        },origin);
      const encoded=String(body.pdf_base64||'');
      if(encoded.length<100||encoded.length>14000000||!/^[A-Za-z0-9+/=]+$/.test(encoded)){
        throw new Error('Invalid PDF encoding or size');
      }
      const raw=atob(encoded);
      if(raw.length>10*1024*1024||!raw.startsWith('%PDF-')||!raw.slice(-4096).includes('%%EOF')){
        throw new Error('Invalid PDF or too large');
      }
      const bytes=Uint8Array.from(raw, c=>c.charCodeAt(0));
      const path=incident.community_id+'/incidents/'+incident.id+'/informe-oficial.pdf';
      // No reemplazar un documento ya enviado o en proceso de envio.
      const existing=await service.from('parking_notification_outbox').select('id,state,recipient_kind')
        .eq('community_id',incident.community_id).eq('event_type','incident.closed')
        .eq('entity_id',incident.id).in('recipient_kind',['ADMIN','OWNER']);
      if(existing.error)throw existing.error;
      const targets=existing.data||[];
      if(targets.some(r=>!['pending','failed'].includes(r.state)))
        throw new Error('El PDF oficial ya fue enviado o está en proceso de envío y no puede reemplazarse.');

      const alreadyStored=await privateObjectExists(path);
      if(!alreadyStored){
        const upload=await service.storage.from(bucket).upload(path,bytes,{
          upsert:false,
          contentType:'application/pdf'
        });
        if(upload.error)throw upload.error;
      }

      if(targets.length){
        const queued=await service.from('parking_notification_outbox').update({attachment_path:path})
          .eq('community_id',incident.community_id).eq('event_type','incident.closed')
          .eq('entity_id',incident.id).in('recipient_kind',['ADMIN','OWNER'])
          .in('state',['pending','failed']).select('id');
        if(queued.error)throw queued.error;
        if((queued.data||[]).length!==targets.length)
          throw new Error('El PDF no pudo vincularse a todos los destinatarios pendientes.');
      }

      return jsonResponse(200,{
        ok:true,
        audience:'ALL',
        attached:true,
        alreadyStored,
        historical:targets.length===0,
        recipientCount:targets.length
      },origin);
    }
    if(action==='download-current-weekly-report') {
      const communityId=String(body.community_id||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(communityId))throw new Error('Invalid community id');
      await authenticatedAdmin(req,communityId);
      const community=assertData<RecordRow>(await service.from('communities')
        .select('id,name,slug').eq('id',communityId).single(),'community');
      const now=new Date();
      const period=currentWeek(now);
      // Direct binary response: no Storage write, no official version, no outbox.
      const result=await buildWorkbook(community,period,appUrl,now);
      const filename='Informe_Incidencias_PROVISIONAL_'+period.start+'_al_'+shiftDay(period.end,-1)+'.xlsx';
      return new Response(result.bytes,{
        status:200,
        headers:{
          ...corsHeaders(origin),
          'content-type':'application/octet-stream',
          'content-disposition':'attachment; filename="'+filename+'"',
          'cache-control':'no-store',
          'x-content-type-options':'nosniff'
        }
      });
    }
    if(action==='weekly-manual') {
      const communityId=String(body.community_id||'');
      await authenticatedAdmin(req,communityId);
      const c=assertData<RecordRow>(await service.from('communities').select('id,name,slug').eq('id',communityId).single(),'community');
      const period=previousWeek();
      const report=await saveReport(c,period,appUrl);
      return jsonResponse(200,{ok:true,report,period},origin);
    }
    if(action==='regenerate-weekly-report' || action==='list-weekly-report-versions' || action==='restore-weekly-report') {
      const communityId=String(body.community_id||'');
      const start=String(body.period_start||'');
      const end=String(body.period_end||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(communityId))throw new Error('Invalid community id');
      validateCompletedWeek(start,end);
      const actor=await authenticatedAdmin(req,communityId);
      const row=await readyWeeklyRow(communityId,start,end);
      const base=weeklyBase(communityId,start);
      if(action==='list-weekly-report-versions') {
        const entries=await service.storage.from(bucket).list(base+'/versions',{limit:100});
        if(entries.error)throw entries.error;
        const versions=[];
        for(const e of entries.data||[]) {
          if(!/^[0-9a-f-]{36}$/i.test(e.name))continue;
          try {
            const metadata=await readVersionManifest(base+'/versions/'+e.name+'/manifest.json');
            if(metadata.community_id!==communityId||metadata.period_start!==start||metadata.period_end!==end||
              metadata.path!==weeklyVersionPath(communityId,start,e.name))continue;
            versions.push({id:e.name,generated_at:metadata.created_at,
              actor_id:metadata.actor_id,active:row.attachment_path===metadata.path});
          } catch (_) { /* exclude incomplete/invalid versions */ }
        }
        versions.sort((a,b)=>String(b.generated_at).localeCompare(String(a.generated_at)));
        return jsonResponse(200,{ok:true,versions,
          original:{id:'original',active:row.attachment_path===weeklyOriginal(communityId,start)},
          period:{start,end}},origin);
      }
      if(action==='regenerate-weekly-report') {
        const community=assertData<RecordRow>(await service.from('communities')
          .select('id,name,slug').eq('id',communityId).single(),'community');
        // Build first. Preserve the current report and its notification records throughout.
        const generated=await buildWorkbook(community,{start,end},appUrl);
        const versionId=crypto.randomUUID();
        const path=weeklyVersionPath(communityId,start,versionId);
        const manifestPath=base+'/versions/'+versionId+'/manifest.json';
        const manifest={schema:1,community_id:communityId,period_start:start,period_end:end,
          actor_id:actor,created_at:new Date().toISOString(),path,previous_path:row.attachment_path};
        const uploaded=await service.storage.from(bucket).upload(path,generated.bytes,{
          contentType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',upsert:false
        });
        if(uploaded.error)throw uploaded.error;
        const metadata=await service.storage.from(bucket).upload(manifestPath,
          new Blob([JSON.stringify(manifest)],{type:'application/json'}),
          {contentType:'application/json',upsert:false});
        if(metadata.error)throw metadata.error;
        await compareAndSwitchWeekly(row,path);
        // No outbox, no notifications, no deletion of earlier XLSX versions.
        return jsonResponse(200,{ok:true,status:'regenerated',version_id:versionId,period:{start,end},
          counts:{created:generated.created,closed:generated.closedThisWeek,previous:generated.previous}},origin);
      }
      const requested=String(body.version_id||'');
      if(requested!=='original'&&!/^[0-9a-f-]{36}$/i.test(requested))throw new Error('Invalid version id');
      const target=requested==='original'?weeklyOriginal(communityId,start):weeklyVersionPath(communityId,start,requested);
      if(requested!=='original') {
        const manifest=await readVersionManifest(base+'/versions/'+requested+'/manifest.json');
        if(manifest.community_id!==communityId||manifest.period_start!==start||manifest.period_end!==end||manifest.path!==target)
          throw new Error('Version does not belong to requested report');
      }
      // Validate private target exists before attempting a compare-and-switch.
      if(!await privateObjectExists(target))throw new Error('Selected historical XLSX missing');
      if(row.attachment_path===target)return jsonResponse(200,{ok:true,status:'already_active',period:{start,end}},origin);
      const auditId=crypto.randomUUID();
      const intentPath=base+'/restore-audit/'+auditId+'.json';
      const intent={schema:1,event:'restore-request',community_id:communityId,period_start:start,
        period_end:end,actor_id:actor,created_at:new Date().toISOString(),from_path:row.attachment_path,to_path:target};
      const archived=await service.storage.from(bucket).upload(intentPath,
        new Blob([JSON.stringify(intent)],{type:'application/json'}),
        {contentType:'application/json',upsert:false});
      if(archived.error)throw archived.error;
      await compareAndSwitchWeekly(row,target);
      // Separate immutable receipt: the original intent remains even if switch fails.
      const receiptPath=base+'/restore-audit/'+auditId+'-completed.json';
      const receipt=await service.storage.from(bucket).upload(receiptPath,
        new Blob([JSON.stringify({...intent,event:'restore-completed',completed_at:new Date().toISOString()})],
          {type:'application/json'}),
        {contentType:'application/json',upsert:false});
      if(receipt.error)throw new Error('Restoration changed active XLSX, but completion receipt failed: '+receipt.error.message);
      return jsonResponse(200,{ok:true,status:'restored',audit_id:auditId,period:{start,end}},origin);
    }
    if(action==='download-weekly-report') {
      const communityId=String(body.community_id||'');
      const periodStart=String(body.period_start||'');
      const periodEnd=String(body.period_end||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(communityId))throw new Error('Invalid community id');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(periodStart)||!/^\d{4}-\d{2}-\d{2}$/.test(periodEnd))throw new Error('Invalid report period format (YYYY-MM-DD)');
      await authenticatedAdmin(req,communityId);
      const report=await service.from('parking_weekly_reports').select('*').eq('community_id',communityId).eq('period_start',periodStart).maybeSingle();
      if(report.error)throw report.error;
      if(!report.data)return jsonResponse(404,{ok:false,error:'Report not found'},origin);
      if(report.data.state!=='ready' || !report.data.attachment_path)return jsonResponse(400,{ok:false,error:'Report not ready'},origin);
      if(report.data.period_end!==periodEnd)return jsonResponse(400,{ok:false,error:'Report period mismatch'},origin);
      // Verify the attachment path belongs to this community and period
      const expectedPath=communityId+'/'+periodStart+'/Informe_Incidencias_'+periodStart+'.xlsx';
      if(!allowedWeeklyPath(String(report.data.attachment_path),communityId,periodStart))return jsonResponse(400,{ok:false,error:'Report path mismatch'},origin);
      const signed=await service.storage.from(bucket).createSignedUrl(report.data.attachment_path,60);
      if(signed.error||!signed.data?.signedUrl)throw signed.error||new Error('Report file missing from private storage');
      return jsonResponse(200,{ok:true,url:signed.data.signedUrl,period_start:periodStart,period_end:periodEnd},origin);
    }
    if(action==='list-weekly-reports') {
      const communityId=String(body.community_id||'');
      if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(communityId))throw new Error('Invalid community id');
      await authenticatedAdmin(req,communityId);
      const {data,error}=await service.from('parking_weekly_reports').select('id,period_start,period_end,state,generated_at').eq('community_id',communityId).eq('state','ready').order('period_start',{ascending:false});
      if(error)throw error;
      return jsonResponse(200,{ok:true,reports:data||[]},origin);
    }
    return jsonResponse(400,{error:'Unknown action'},origin);
  }catch(e){return jsonResponse(400,{error:String(e)},origin)}
});
