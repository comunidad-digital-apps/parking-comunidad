// Calculate previous week (Mon-Sun) in Europe/Madrid timezone - matches Edge Function's previousWeek()
function currentWeekMadrid() {
  const now=new Date();
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
    timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'
  }).formatToParts(now).map(p=>[p.type,p.value]));
  const today=parts.year+'-'+parts.month+'-'+parts.day;
  const monday=new Date(today+'T12:00:00Z');
  monday.setUTCDate(monday.getUTCDate()-((monday.getUTCDay()+6)%7));
  const next=new Date(monday);
  next.setUTCDate(next.getUTCDate()+7);
  return {start:monday.toISOString().slice(0,10),end:next.toISOString().slice(0,10)};
}
function previousWeekMadrid() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'
  });
  const parts = Object.fromEntries(formatter.formatToParts(now).map(x => [x.type, x.value]));
  const current = parts.year + '-' + parts.month + '-' + parts.day;
  const dow = new Date(current + 'T12:00:00Z').getUTCDay(); // 0=Sun, 1=Mon...
  const thisMonday = new Date(current + 'T12:00:00Z');
  thisMonday.setUTCDate(thisMonday.getUTCDate() - ((dow + 6) % 7));
  const start = new Date(thisMonday);
  start.setUTCDate(start.getUTCDate() - 7);
  const end = thisMonday;
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10)
  };
}

// F06.2: staff review inbox consumes ONLY backend-verified eligibility.
function parkingVerifiedRegularizationProposals(rows=[]){
  return rows.filter(row=>row.Estado==='Abierta'&&
    row.Tipo==='Matrícula no registrada'&&
    row.RegularizacionDisponible===true&&
    !row.FechaCierre&&!row.MergedIntoIncidentId);
}

/* Single incident presentation surface. ADMIN / PROPIETARIO controllers must
 * supply only their independently authorized rows, actions and detail sections.
 * In particular, owner access is NEVER established by a visual-role toggle. */

/* Same scorecard and navigation containers for ADMIN and PROPIETARIO.
 * Owner totals are derived ONLY from the already RLS-scoped ownerBundle rows. */
function parkingIncidentOverviewHtml(ownerRows=null){
  if(!Array.isArray(ownerRows)){
    return '<div class="incident-overview" id="incident-overview">'+
      '<div class="card incident-stat-card"><span>Incidencias abiertas</span><b id="inc-stat-open">0</b><small>Pendientes de resolver</small></div>'+
      '<div class="card incident-stat-card"><span>Críticas</span><b id="inc-stat-critical">0</b><small>Abiertas con prioridad crítica</small></div>'+
      '<div class="card incident-stat-card"><span>Vehículos afectados</span><b id="inc-stat-vehicles">0</b><small>Matrículas con casos abiertos</small></div>'+
      '<div class="card incident-stat-card"><span>Intentos abiertos</span><b id="inc-stat-attempts">0</b><small>Acumulados en incidencias abiertas</small></div></div>';
  }
  const open=ownerRows.filter(row=>row.Estado!=='Cerrada');
  const plate=row=>row.MatriculaInfraccion||row.MatriculaObservada||row.MatriculaHabitualOrigen||row.MatriculaHabitualVehiculo||'';
  const critical=open.filter(row=>String(row.Prioridad||'').toLowerCase()==='crítica').length;
  const affected=new Set(open.map(plate).filter(Boolean)).size;
  const attempts=open.reduce((total,row)=>total+Math.max(1,Number(row.Intentos)||1),0);
  const items=[
    ['Incidencias abiertas',open.length,'Pendientes de resolver'],
    ['Críticas',critical,'Abiertas con prioridad crítica'],
    ['Vehículos afectados',affected,'Matrículas con casos abiertos'],
    ['Intentos abiertos',attempts,'Acumulados en incidencias abiertas']
  ];
  return '<div class="incident-overview" id="owner-incident-overview">'+
    items.map(([label,count,help])=>'<div class="card incident-stat-card"><span>'+esc(label)+'</span><b>'+esc(count)+'</b><small>'+esc(help)+'</small></div>').join('')+
    '</div>';
}
function parkingIncidentViewbarHtml({owner=false}={}){
  const prefix='incident-view-';
  const tabs=owner
    ?[['housing','Por vivienda'],['dossiers','Por matrícula'],['list','Lista de incidencias']]
    :[['housing','Por vivienda'],['owner','Por propietario'],['dossiers','Por matrícula'],['list','Lista de incidencias']];
  return '<div class="incident-viewbar"><div class="incident-view-tabs">'+
    tabs.map(([key,label])=>'<button type="button" class="secondary'+(owner?' owner-incident-view-tab':'')+'" id="'+prefix+key+'"'+(owner?' data-group="'+(key==='list'?'none':key)+'"':'')+'>'+esc(label)+'</button>').join('')+
    '</div><span class="count" id="'+'incident-count'+'"></span></div>';
}

function parkingIncidentListTable({owner=false,bulk=false}={}){
  const sortable=(label,key)=>'<th class="sortable-th" data-sort="'+esc(key)+'">'+esc(label)+'</th>';
  const columns=[
    sortable('Fecha','FechaHora'),
    ...(!owner?[sortable('Último QR','UltimoQR'),sortable('Última búsqueda','UltimaBusquedaMatricula')]:[]),
    sortable('Matrícula',owner?'plate':'MatriculaObservada'),
    sortable('Vivienda',owner?'housing':'Vivienda'),
    sortable('Incidencia','Tipo'),
    sortable('Prioridad','Prioridad'),
    sortable('Intentos','Intentos'),
    sortable('Estado','Estado'),
    '<th>Acciones</th>',
    ...(owner?['<th>Resolución</th>']:[])
  ];
  return '<div '+'id="incident-flat-list" '+'class="tablebox compact-table admin-record-tablebox admin-incident-tablebox'+(owner?' owner-admin-like':' hide')+'">'+
    '<table class="table responsive-data-table admin-record-table admin-incident-table"><thead><tr>'+
    (bulk&&!owner?'<th><input type="checkbox" id="incident-select-visible" aria-label="Seleccionar incidencias de esta página"></th>':'')+
    columns.join('')+'</tr></thead><tbody id="'+'incident-body'+'"></tbody></table>'+
    '<div id="incident-empty" class="empty hide">No hay incidencias.</div>'+'</div>';
}
function parkingIncidentCaseFrame({row,plate,title,actions='',overview='',main='',sidebar='',tail='',owner=false,ariaLabel='',attemptLabel='intento'}){
  const caseId=String(row.ID_Incidencia||'');
  const priority=String(row.Prioridad||'Normal');
  const count=Number(row.Intentos)||1;
  const priorityClass=priority.toLowerCase().replace(/[^a-záéíóúñ]/g,'');
  const closed=row.Estado==='Cerrada';
  return `<section class="card detail-panel incident-detail-v2 parking-official-case parking-case-v4${owner?' owner-incident-detail':''}"${ariaLabel?' aria-label="'+esc(ariaLabel)+'"':''}>
    ${parkingIncidentCaseStyles()}
    <header class="parking-case-hero">
      <div class="parking-case-hero-title">
        <small>${esc(appDisplayName()||'Parking Comunidad')} · ${esc(title)}</small>
        <h3>${esc(row.Tipo||'Incidencia')} · ${esc(plate)}</h3>
        <div class="incident-header-status">
          <span class="status ${closed?'':'bad'}">${esc(row.Estado||'Abierta')}</span>
          <span class="incident-priority ${priorityClass}">${esc(priority)}</span>
          <span>${esc(count)} ${esc(attemptLabel)}${count===1?'':'s'}</span>
        </div>
        <div class="parking-case-hero-code" title="${esc(caseId)}">${esc(caseId?'INC-'+caseId.slice(-8).toUpperCase():'')}</div>
      </div>
      ${actions}
    </header>
    <div class="parking-case-inner parking-case-compact">
      <div class="parking-case-overview">${overview}</div>
      <div class="parking-case-columns">
        <div class="parking-case-column parking-case-main">${main}</div>
        <aside class="parking-case-column parking-case-side">${sidebar}</aside>
      </div>
      ${tail}
    </div>
  </section>`;
}

function parkingIncidentCaseStyles(){
  // Shared case layout for ADMIN and read-only PROPIETARIO. Keep one design.
  return `<style>
/* parking-real-ux-v4: styles scoped to the administrative case, not the whole application */
.parking-case-v4{--case-green:#155e4c;--case-ink:#19352e;--case-line:#e1e9e5;--case-muted:#61756f;padding:0!important;overflow:hidden;background:#fbfcfb!important}
.parking-case-v4 .parking-case-hero{background:linear-gradient(115deg,#145846,#237c62);padding:23px 25px 21px;color:#fff;display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.parking-case-v4 .parking-case-hero small,.parking-case-v4 .parking-case-hero .eyebrow{color:#cceadf!important;font-size:10px;letter-spacing:.095em;font-weight:750}
.parking-case-v4 .parking-case-hero h3{color:#fff!important;font-size:21px!important;line-height:1.25;margin:8px 0 10px!important}
.parking-case-v4 .parking-case-hero .status{display:inline-block;background:#effbf4;color:#1c644d;border-radius:6px;padding:4px 9px;font-size:12px}
.parking-case-v4 .parking-case-hero .incident-priority{background:#fff2d1;color:#684800;padding:4px 9px;border-radius:6px}
.parking-case-v4 .parking-case-hero .incident-header-status{display:flex;flex-wrap:wrap;align-items:center;gap:9px;color:#e1f6ed;font-size:12px}
.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;align-items:center}
.parking-case-v4 .parking-case-hero button{background:#e7f5ef!important;border-color:transparent!important;color:#145846!important;white-space:nowrap}
.parking-case-v4 .parking-case-hero button:not(.secondary){background:#fff!important;color:#114c3a!important}
.parking-case-v4 .parking-case-hero .parking-case-hero-title{min-width:0}
.parking-case-v4 .parking-case-hero .parking-case-hero-code{font-size:11px;color:#ddf4e9;margin-top:7px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-inner{padding:23px;display:grid;gap:16px}
.parking-case-v4 .parking-case-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.parking-case-v4 .parking-case-overview>div{background:#edf6f1;border:1px solid #d7e9e0;border-radius:10px;padding:11px 13px;min-width:0}
.parking-case-v4 .parking-case-overview small{display:block;color:#628175;font-size:10px;margin-bottom:4px}
.parking-case-v4 .parking-case-overview b{color:#123d2f;font-size:13px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-columns{display:grid;grid-template-columns:minmax(0,1.26fr) minmax(0,.94fr);gap:16px;align-items:start}
.parking-case-v4 .parking-case-column{min-width:0;display:grid;gap:15px;align-content:start}
.parking-case-v4 .parking-case-section{border:1px solid var(--case-line);background:white;border-radius:12px;padding:16px;min-width:0;margin:0!important}
.parking-case-v4 .parking-case-section>h4,.parking-case-v4 .parking-case-section .incident-section-title h4{color:var(--case-ink);font-weight:750;font-size:13px;margin:0 0 12px!important}
.parking-case-v4 .parking-case-section .incident-section-title{margin:0 0 10px}
.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.parking-case-v4 .parking-case-section .details>div,.parking-case-v4 .parking-case-section .incident-primary-grid>div{background:#f6f9f7;border:1px solid #eef2ef;border-radius:8px;padding:10px 11px;min-width:0}
.parking-case-v4 .parking-case-section small{display:block;font-size:10px;color:var(--case-muted);margin-bottom:5px}
.parking-case-v4 .parking-case-section b{display:block;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-section .incident-narrative{padding:12px;background:#f7faf8;border-radius:8px;margin:0 0 12px;line-height:1.5}
.parking-case-v4 .parking-case-section .incident-technical{margin:0;border:0;background:transparent}
.parking-case-v4 .parking-case-section .incident-technical-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.parking-case-v4 .parking-case-score{min-width:0}.parking-case-v4 .parking-case-score>.card{margin:0!important}
.parking-case-v4 .parking-case-score #incident-compliance-panel,.parking-case-v4 .parking-case-score #incident-compliance-detail-panel{margin:0!important}
.parking-case-v4 .parking-case-score .card,.parking-case-v4 .parking-case-history .card{box-shadow:none;border:1px solid var(--case-line);border-radius:12px;margin:0!important}
.parking-case-v4 .parking-case-history .request-case-section{margin:0!important}
.parking-case-v4 .parking-case-followups .incident-timeline,.parking-case-v4 .parking-case-resolution .incident-resolution{margin:0}
.parking-case-v4 .parking-case-decision{border:1px solid #b9dace;background:#f0faf5;border-radius:12px;padding:15px}
.parking-case-v4 .parking-case-decision .actions{margin-top:12px}
.parking-case-v4 .parking-case-audit{font-size:12px}
@media(max-width:840px){.parking-case-v4 .parking-case-columns{grid-template-columns:1fr}.parking-case-v4 .parking-case-hero{flex-direction:column}.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{justify-content:flex-start}}
@media(max-width:560px){.parking-case-v4 .parking-case-inner{padding:12px}.parking-case-v4 .parking-case-hero{padding:16px}.parking-case-v4 .parking-case-hero h3{font-size:18px!important}.parking-case-v4 .parking-case-overview{grid-template-columns:1fr}.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid,.parking-case-v4 .parking-case-section .incident-technical-grid{grid-template-columns:1fr}}
/* v6 - information density: current essentials visible, full history in native disclosure */
.parking-case-v4 .parking-case-compact{gap:12px}
.parking-case-v4 .parking-case-extra{padding:11px 14px!important}
.parking-case-v4 .parking-case-extra>summary{cursor:pointer;font-size:12px;font-weight:700;color:#27594b}
.parking-case-v4 .parking-case-extra[open]>summary{margin-bottom:12px}
.parking-case-v4 .parking-case-inline-extra{border-top:1px solid #e8efeb;margin-top:12px;padding-top:12px}
.parking-case-v4 .parking-case-inline-extra .incident-primary-grid{margin-top:10px}
.parking-case-v4 .parking-case-overview{gap:8px}
</style>`;
}

function incidentIsQrLinkedCase(row){
  row=row||{};const type=String(row.Tipo||''),situation=String(row.Situacion||''),origin=String(row.OrigenControl||'');
  return origin==='QR'&&((type==='Uso indebido'&&(situation==='Cesión de QR'||situation==='Uso de QR ajeno'))||type==='Matrícula no registrada'||type==='QR no corresponde con matrícula');
}
function incidentEventIdsClient(row){
  row=row||{};return new Set([row.ID_Evento,...(row.Seguimientos||[]).map(s=>s.ID_EventoSeguimiento)].filter(Boolean));
}
function incidentRowsShareEventClient(a,b){
  const aa=incidentEventIdsClient(a),bb=incidentEventIdsClient(b);for(const id of aa)if(bb.has(id))return true;return false;
}
function incidentRelatedCasesClient(row,rows){
  const related=(rows||[]).filter(x=>x&&x.ID_Incidencia!==row.ID_Incidencia&&incidentRowsShareEventClient(row,x));
  // FIX11.6 - En flujos QR solo son vinculadas las patas del propio dominio QR.
  // Excluye Acceso no autorizado heredado de eventos creados antes de FIX11.5.
  return incidentIsQrLinkedCase(row)?related.filter(incidentIsQrLinkedCase):related;
}
function incidentRelatedPlatesClient(row,relatedCases,plateOf){
  if(!incidentIsQrLinkedCase(row))return [];
  const own=normalizePlateClient(plateOf(row)),values=[row.MatriculaRelacionada,...(row.Seguimientos||[]).map(s=>s.MatriculaRelacionada),...(relatedCases||[]).map(plateOf)];
  return [...new Set(values.map(normalizePlateClient).filter(x=>x&&x!==own))];
}

function incidentPhotoUrls(row){
  return [...new Set([
    ...(Array.isArray(row?.Fotos) ? row.Fotos : []),
    row?.Foto
  ].filter(Boolean))];
}
function incidentEvidenceLinks(row,label='Evidencia'){
  const photos=incidentPhotoUrls(row);
  if(!photos.length)return '';
  return `<div class="actions incident-evidence-links">${photos.map((url,i)=>`<a class="btn secondary" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ${i+1}</a>`).join('')}</div>`;
}
async function incidentPdfImage(url){
  try{
    const res=await fetch(url,{cache:'no-store'});
    if(!res.ok)throw new Error('image');
    const blob=await res.blob();
    return await new Promise((ok,no)=>{
      const r=new FileReader();
      r.onload=()=>ok(r.result);
      r.onerror=no;
      r.readAsDataURL(blob);
    });
  }catch(_){return ''}
}
function incidentPdfFilename(row){
  const token=v=>String(v??'').trim().normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').toUpperCase()
    .replace(/[^A-Z0-9_-]/g,'').slice(0,100);
  const id=token(row?.ID_Incidencia)||'SIN_ID';
  // Nombre legible: Bloque N, planta N y puerta A/B (ej. Bloque_3_2A).
  // La vivienda histórica se identifica por sus campos, no por una asociación posterior.
  const block=token(row?.Bloque).replace(/^BLOQUE_?/,'');
  const floor=token(row?.Planta);
  const door=token(row?.Apartamento);
  const vivienda=block&&floor&&door
    ? 'Bloque_'+block+'_'+floor+door
    : token(row?.Vivienda||[row?.Bloque,row?.Planta,row?.Apartamento].filter(Boolean).join('_')||
      row?.ID_Vivienda)||'SIN_VIVIENDA';
  const plate=token(row?.MatriculaObservada||row?.MatriculaInfraccion||
    row?.MatriculaHabitualOrigen||row?.MatriculaHabitualVehiculo)||'SIN_MATRICULA';
  return `Informe_${vivienda}_${plate}_${id}.pdf`;
}
// Keep the emailed PDF name identical to the normal download button.
async function incidentPdfEmailFilename(incidentId){
  const uuid=String(incidentId||'').toLowerCase();
  const roles=userRoles();
  const isAdmin=state.user?.IsRoot===true||roles.includes('ADMIN');
  if(!isAdmin&&!roles.includes('PROPIETARIO'))
    throw new Error('No autorizado para descargar este informe.');
  const result=await call(isAdmin?'listIncidentsPayload':'ownerBundle');
  const rows=isAdmin
    ?(Array.isArray(result)?result:result?.rows)
    :result?.incidents;
  if(!Array.isArray(rows))throw new Error('No se pudo consultar la incidencia.');
  const row=rows.find(item=>String(item?.ID_Incidencia||'').toLowerCase()===uuid);
  if(!row||row.Estado!=='Cerrada')
    throw new Error('No tienes acceso al PDF oficial de esta incidencia cerrada.');
  return incidentPdfFilename(row);
}

async function downloadIncidentPdfFile(url,row){
  const response=await fetch(url,{cache:'no-store'});
  if(!response.ok)throw new Error('No se pudo descargar el PDF oficial.');
  const blob=await response.blob();
  if(blob.type&&!/pdf|octet-stream/i.test(blob.type))throw new Error('El archivo recibido no es un PDF.');
  const objectUrl=URL.createObjectURL(blob);
  try{
    const anchor=document.createElement('a');
    anchor.href=objectUrl;
    anchor.download=incidentPdfFilename(row);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }finally{setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);}
}
async function downloadIncidentPdfFromEmailLink(incidentId){
  const id=String(incidentId||'');
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))
    throw new Error('Identificador de incidencia no válido.');
  const filename=await incidentPdfEmailFilename(id);
  const result=await call('downloadIncidentPdf',{id});
  if(result?.missing||!result?.url)
    throw new Error('El PDF oficial todavía no está disponible.');
  const apiUrl=window.parkingSupabase?.supabaseUrl;
  const signed=new URL(result.url);
  if(!apiUrl||signed.protocol!=='https:'||
     signed.origin!==new URL(apiUrl).origin||
     !signed.pathname.startsWith('/storage/v1/object/sign/parking-private-reports/'))
    throw new Error('El enlace del PDF oficial no es válido.');
  const response=await fetch(signed.href,{cache:'no-store'});
  if(!response.ok)throw new Error('No se pudo descargar el PDF oficial.');
  const blob=await response.blob();
  if(blob.size<5||await blob.slice(0,5).text()!=='%PDF-'||
     (blob.type&&!/pdf|octet-stream/i.test(blob.type)))
    throw new Error('El documento recibido no es un PDF válido.');
  const url=URL.createObjectURL(blob);
  try{
    const anchor=document.createElement('a');
    anchor.href=url;
    anchor.download=filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }finally{setTimeout(()=>URL.revokeObjectURL(url),30000);}
}

async function generateIncidentPdf(row,housingLabel='',options={}){
  const lib=await loadExternal(
    'jspdf',
    [
      'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js'
    ],
    'jspdf'
  );
  const doc=await renderOfficialIncidentPdf(row,housingLabel,{
    JsPDF:lib.jsPDF,appDisplayName,incidentPdfImage,
    strictPhotos:options.requireAllPhotos===true,shortDateTime,
    parkingScore,parkingComplianceActiveRules,parkingMadridDateTime,incidentPhotoUrls
  });
  if(options.asBlob)return doc.output('blob');
  doc.save(incidentPdfFilename(row));
}
async function uploadIncidentCloseReports(row,housingLabel){
  const to64=blob=>new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result||'').split(',')[1]||'');
    reader.onerror=()=>reject(reader.error||new Error('No se pudo leer el informe PDF'));
    reader.readAsDataURL(blob);
  });
  // El informe oficial de la plataforma se genera una sola vez.
  // ADMIN y propietario reciben el mismo objeto privado, byte por byte.
  const pdf=await generateIncidentPdf(row,housingLabel,{asBlob:true});
  if(pdf.size>10*1024*1024)throw new Error('El PDF supera 10 MB.');
  await call('uploadIncidentPdf',{id:row.ID_Incidencia,audience:'ADMIN',pdfBase64:await to64(pdf)});
}

// Authenticated email deep-link; URL ownership never bypasses RLS.
async function openIncidentPdfForRow(row,housingLabel=''){
  if(!row||!row.ID_Incidencia)throw new Error('Incidencia no identificada.');
  if(row.Estado!=='Cerrada')return generateIncidentPdf(row,housingLabel,{requireAllPhotos:true});
  const result=await call('downloadIncidentPdf',{id:row.ID_Incidencia});
  if(result?.missing||!result?.url)throw new Error('El PDF final todavía no está disponible.');
  return downloadIncidentPdfFile(result.url,row);
}
function consumeIncidentPdfDeepLink(incidentId){
  const u=new URL(location.href);
  if(u.searchParams.get('viewPdf')!=='1'||u.searchParams.get('openIncident')!==incidentId)return false;
  u.searchParams.delete('viewPdf');
  history.replaceState(history.state,'',u.pathname+u.search+u.hash);
  return true;
}

function unregisteredCollageItems(rows){
  const items=[],seenIncidents=new Set();
  for(const row of rows||[]){
    if(row?.Tipo!=='Matrícula no registrada'||row?.Estado!=='Abierta')continue;
    const incidentId=String(row.ID_Incidencia||'');
    if(incidentId&&seenIncidents.has(incidentId))continue;
    const plate=normalizePlateClient(row.MatriculaObservada||row.MatriculaInfraccion)||'SIN_MATRICULA';
    // Un solo retrato actual por incidencia: priorizar el seguimiento
    // con foto más reciente; sin seguimiento fotografiado, usar el alta.
    const followups=Array.isArray(row.Seguimientos)?row.Seguimientos:[];
    const byLatest=[...followups].sort((a,b)=>
      (Date.parse(b.FechaHora||'')||0)-(Date.parse(a.FechaHora||'')||0));
    const lastWithPhoto=byLatest.find(entry=>incidentPhotoUrls(entry).length>0);
    const photos=lastWithPhoto?incidentPhotoUrls(lastWithPhoto):incidentPhotoUrls(row);
    const url=lastWithPhoto?photos[photos.length-1]:photos[0];
    if(!url)continue;
    if(incidentId)seenIncidents.add(incidentId);
    items.push({plate,url,incidentId,date:lastWithPhoto?.FechaHora||row.FechaHora||''});
  }
  return items.sort((a,b)=>a.plate.localeCompare(b.plate,'es')||
    String(a.date).localeCompare(String(b.date)));
}
async function downloadUnregisteredCollage(rows,onProgress=()=>{}){
  const items=unregisteredCollageItems(rows);
  if(!items.length)throw new Error('No hay fotografías disponibles de vehículos no registrados.');
  const lib=await loadExternal('jspdf',[
    'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js'
  ],'jspdf');
  const doc=new lib.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
  const pages=Math.ceil(items.length/4);
  for(let i=0;i<items.length;i++){
    const slot=i%4;
    if(i>0&&slot===0)doc.addPage();
    if(slot===0){
      doc.setFont('helvetica','bold');doc.setFontSize(14);
      doc.text('Vehículos no registrados · Evidencias',13,17);
      doc.setFont('helvetica','normal');doc.setFontSize(9);
      doc.text('Página '+(Math.floor(i/4)+1)+' de '+pages,193,17,{align:'right'});
    }
    const item=items[i],x=13+(slot%2)*94,y=25+Math.floor(slot/2)*133;
    const data=await incidentPdfImage(item.url);
    if(!data)throw new Error('No se pudo cargar la evidencia '+(i+1)+'/'+items.length+
      ' ('+item.plate+'). No se generó un collage incompleto.');
    const props=doc.getImageProperties(data),w=88,h=105;
    const scale=Math.min(w/props.width,h/props.height);
    const width=props.width*scale,height=props.height*scale;
    doc.addImage(data,props.fileType||'JPEG',x+(w-width)/2,y+(h-height)/2,width,height,undefined,'FAST');
    doc.setFont('helvetica','bold');doc.setFontSize(10);
    doc.text(item.plate,x,y+110);
    doc.setFont('helvetica','normal');doc.setFontSize(8);
    doc.text('INC '+String(item.incidentId).slice(0,8)+' · '+String(item.date).slice(0,10),x,y+116);
    onProgress(i+1,items.length);
  }
  doc.save('Collage_Vehiculos_No_Registrados_'+parkingMadridDateOnly(new Date())+'.pdf');
  return {photos:items.length,vehicles:new Set(items.map(item=>item.plate)).size};
}
async function incidentBulkPdfZip(selected,houseLabel,onProgress=()=>{}){
  if(!Array.isArray(selected)||!selected.length)throw new Error('Selecciona al menos una incidencia.');
  const lib=await loadExternal('jszip',[
    'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
  ],'JSZip');
  const zip=new lib();
  const failed=[];
  const names=new Set();
  let added=0;
  for(let i=0;i<selected.length;i++){
    const row=selected[i];
    onProgress(i+1,selected.length);
    try{
      let pdf;
      if(row.Estado==='Cerrada'){
        // A final report is immutable: never silently regenerate it from client data.
        const result=await call('downloadIncidentPdf',{id:row.ID_Incidencia});
        if(result?.missing||!result?.url)throw new Error('PDF oficial no disponible');
        const response=await fetch(result.url,{cache:'no-store'});
        if(!response.ok)throw new Error('No se pudo recuperar el PDF oficial');
        pdf=await response.blob();
        if(pdf.type&&!/pdf|octet-stream/i.test(pdf.type))throw new Error('Documento recibido no es PDF');
      }else{
        pdf=await generateIncidentPdf(row,houseLabel(row),{asBlob:true});
      }
      if(!pdf||!pdf.size)throw new Error('PDF vacío');
      const base=incidentPdfFilename(row);
      let name=base;
      for(let suffix=2;names.has(name);suffix++)name=base.replace(/\.pdf$/i,'_'+suffix+'.pdf');
      names.add(name);
      zip.file(name,pdf);
      added++;
    }catch(error){
      failed.push({id:String(row.ID_Incidencia||''),reason:String(error?.message||error).replace(/[\r\n]/g,' ').slice(0,180)});
    }
  }
  if(!added)throw new Error('No se pudo preparar ningún informe del lote.');
  if(failed.length){
    const safeText=val=>String(val).replace(/[\r\n\t]/g,' ');
    zip.file('INFORMES_NO_DISPONIBLES.txt',
      'No se pudieron incluir los siguientes informes:\n'+failed.map(x=>safeText(x.id)+' - '+safeText(x.reason)).join('\n'));
  }
  const output=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:4}});
  return {blob:output,added,failed};
}
function saveIncidentBulkZip(blob){
  const filename='Informes_Incidencias_'+parkingMadridDateOnly(new Date())+'.zip';
  const objectUrl=URL.createObjectURL(blob);
  try{
    const anchor=document.createElement('a');
    anchor.href=objectUrl;anchor.download=filename;
    document.body.appendChild(anchor);anchor.click();anchor.remove();
  }finally{setTimeout(()=>URL.revokeObjectURL(objectUrl),30000)}
}
function parkingScorePanel(row,all,ownerId,options={}){
 const scope=parkingOwnerScoreScope(row,all,state.cache.formOptions?.housing||[],ownerId);
 const {home,owned}=scope;
 const rules=options.rules||parkingComplianceActiveRules();
 const current=parkingScore(home,{rules}),person=scope.ownerId?parkingScore(owned,{rules}):null;
 const prospective=options.action?parkingScore(home,{rules,closeId:row.ID_Incidencia,action:options.action}):null;
 const nextOwner=options.action&&scope.ownerId?parkingScore(owned,{rules,closeId:row.ID_Incidencia,action:options.action}):null;
 const result=(name,score,after)=>`<div class="card incident-stat-card" style="flex:1;min-width:220px">
   <span>${name}</span><b>${score?score.score+'/100':'Sin atribución verificada'}</b>
   <small>${score?`${score.open} abiertas · ${score.closed} confirmadas · ${score.excluded} excluidas · ${score.followups} seguimientos`:'Sin historial atribuible'}</small>
   ${score?.recovery?`<small>Recuperación: +${score.recovery} puntos</small>`:''}
   ${after?`<small><b>Simulación:</b> ${score.score}/100 → ${after.score}/100</small>`:''}
 </div>`;
 const entries=current.items.slice(0,12);
 return `<section class="card incident-compliance-panel" id="incident-compliance-panel" style="margin:1rem 0">
   <div class="head"><h3>Antecedentes y puntuación de cumplimiento</h3><span class="system-pill ok">Reglas v${esc(rules.version||0)}</span></div>
   <p class="muted">Índice explicable de ${esc(rules.window_days)} días. Las solicitudes no descuentan puntos. Los cierres anulados, infundados, sin actuación o con datos corregidos se excluyen.</p>
   <div style="display:flex;flex-wrap:wrap;gap:.75rem">${result('Vivienda',current,prospective)}${result('Propietario',person,nextOwner)}</div>
   ${scope.aligned?'<p class="muted"><b>Vivienda única:</b> el índice del propietario coincide con el de su vivienda e incluye incidencias asociadas posteriormente por matrícula. No implica responsabilidad histórica.</p>':scope.ownerId?'<p class="muted"><b>Índice del propietario:</b> combina las incidencias de sus '+scope.ownerDwellingCount+' viviendas actuales (sin duplicados), incluidas las vinculadas por matrícula. No equivale a propietario responsable en la fecha del hecho.</p>':''}
   <p class="muted">Origen: reglas activas de la comunidad y fundamentos congelados al cerrar. Eventos vinculados se computan una sola vez (${current.duplicates} duplicado${current.duplicates===1?'':'s'} excluido${current.duplicates===1?'':'s'}).</p>
   <details><summary>Ver antecedentes y desglose</summary>
   <ul>${entries.map(x=>`<li>${esc(shortDateTime(x.row.FechaHora))} · ${esc(x.row.Tipo)} · ${esc(x.row.Estado)} · ${x.attempts+1} intentos · ${x.loss?`−${x.loss}`:'0'} puntos · ${esc(x.origin)}${x.linked>1?` · ${x.linked} eventos vinculados`:''}</li>`).join('')||'<li>Sin antecedentes computables.</li>'}</ul>
   ${current.recovery?`<p><b>Puntos recuperados:</b> +${current.recovery} tras ${current.daysWithoutDetection} días sin nuevas detecciones y sin casos abiertos.</p>`:''}
   </details>
 </section>`;
}
function parkingCompliancePanel(row,allRows,options={}){return parkingScorePanel(row,allRows,options.ownerId||row.ID_PropietarioAlHecho||'',options)}
async function incidents(openId=''){
  try{
    const focusId=openId||state.cache.incidentFocus||'';delete state.cache.incidentFocus;const navPreset=state.cache.incidentPreset||null;delete state.cache.incidentPreset;
    const [response,scoreHousing]=await Promise.all([call('listIncidentsPayload'),call('listHousing')]);
    state.cache.formOptions={...(state.cache.formOptions||{}),housing:scoreHousing||[]};
    const rows=Array.isArray(response)?response:(Array.isArray(response?.rows)?response.rows:[]);if(!Array.isArray(rows))throw new Error('Respuesta inválida al cargar incidencias.');if(response?.complianceRules)parkingComplianceSetRules(response.complianceRules);state.cache.incidents=rows;const ui=viewUiState('incidents');let page=navPreset?.resetFilters?1:(ui.page||1),sortKey=navPreset?.resetFilters?'FechaHora':(ui.sortKey||'FechaHora'),sortDir=navPreset?.resetFilters?'desc':(ui.sortDir||'desc'),viewMode=navPreset?.resetFilters?'list':(ui.viewMode||'dossiers');
    if(sortKey==='UltimoEscaneo')sortKey='UltimaBusquedaMatricula';
    const types=['Matrícula no registrada','Acceso no autorizado','QR no presentado','QR no disponible','QR no corresponde con matrícula','Uso indebido','Vehículo inmovilizado / posible abandono','Estacionamiento o ubicación indebida','Fuga / pérdida de líquidos','Otro'];
    const priorities=[...new Set(rows.map(r=>r.Prioridad).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'es'));
    // Auto-calculate previous week (Mon-Sun) in Madrid timezone
    const prevWeek = previousWeekMadrid();
    const activeWeek = currentWeekMadrid();
    $('#main').innerHTML=`<div class="head incidents-head"><div><h1>Incidencias</h1><div class="muted">Bandeja de gestión con agrupación independiente por vivienda, propietario o matrícula.</div></div><div class="actions incident-export-actions">${exportButtonsHtml('incidents-export')}${hasUiRole('ADMIN')?'<button type="button" class="secondary" id="incident-bulk-select-filtered">Seleccionar todos los filtrados</button><button type="button" class="secondary" id="incident-bulk-clear">Limpiar selección</button><button type="button" class="secondary" id="incident-bulk-download" disabled>Descargar ZIP (0)</button><button type="button" class="secondary" id="incident-unregistered-collage" disabled>Descargar collage</button>':''}</div></div>${hasUiRole('ADMIN')?`<section class="incident-weekly-workspace" aria-labelledby="incident-weekly-title"><div class="incident-weekly-heading"><div><div class="incident-weekly-eyebrow">REPORTES · ADMINISTRACIÓN</div><h2 id="incident-weekly-title">Informe semanal</h2><p>Generación y consulta de informes Excel.</p></div><div class="incident-weekly-status">Solo ADMIN / ROOT</div></div><div class="incident-weekly-body"><div class="incident-weekly-generate"><div class="incident-weekly-label">Semana anterior · hora Madrid</div><div class="incident-weekly-dates">${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.start+'T12:00:00Z'))} – ${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.end+'T12:00:00Z'))}</div><input type="hidden" id="incident-report-period" value="${prevWeek.start}"><input type="hidden" id="incident-report-period-end" value="${prevWeek.end}"><button type="button" class="incident-weekly-primary" id="incident-weekly-report">Generar Excel semanal</button><div class="incident-weekly-label" style="margin-top:.7rem">Semana vigente · informe provisional</div><div class="incident-weekly-dates">${activeWeek.start} – ${new Date(Date.parse(activeWeek.end+'T12:00:00Z')-86400000).toISOString().slice(0,10)}</div><button type="button" class="secondary" id="incident-weekly-current-download">Descargar semana vigente (provisional)</button></div><div class="incident-weekly-history"><label for="incident-report-history" class="incident-weekly-label">Informes guardados</label><div class="incident-weekly-history-controls"><select id="incident-report-history" aria-label="Informes guardados"><option value="">Seleccionar informe</option></select><button type="button" class="secondary" id="incident-download-weekly-report" disabled>Descargar informe</button></div><div class="incident-weekly-hint">Seleccioná un informe existente para descargarlo.</div><div class="actions" style="margin-top:.7rem;flex-wrap:wrap"><button type="button" class="secondary" id="incident-weekly-versions" disabled>Ver versiones</button><button type="button" class="secondary" id="incident-weekly-regenerate" disabled>Regenerar</button></div><div id="incident-weekly-version-controls" hidden><label for="incident-weekly-version-list">Versión disponible</label><select id="incident-weekly-version-list" aria-label="Versiones del informe"></select><button type="button" class="secondary" id="incident-weekly-restore">Restaurar versión seleccionada</button></div></div></div></section>`:''}<div id="incident-editor"></div><div id="incident-detail"></div><div id="incident-dossier"></div><div class="incident-overview" id="incident-overview"><div class="card incident-stat-card"><span>Incidencias abiertas</span><b id="inc-stat-open">0</b><small>Pendientes de resolver</small></div><div class="card incident-stat-card"><span>Críticas</span><b id="inc-stat-critical">0</b><small>Abiertas con prioridad crítica</small></div><div class="card incident-stat-card"><span>Vehículos afectados</span><b id="inc-stat-vehicles">0</b><small>Matrículas con casos abiertos</small></div><div class="card incident-stat-card"><span>Intentos abiertos</span><b id="inc-stat-attempts">0</b><small>Acumulados en incidencias abiertas</small></div></div>${hasUiRole('ADMIN')?'<section class="card" id="incident-regularization-review" aria-label="Propuestas de regularización"><div class="head"><div><h2>Propuestas de regularización</h2><p class="muted">Solo expedientes abiertos con evidencia confirmada por PostgreSQL. Revisar individualmente antes de cerrar.</p></div><span class="subtle">ADMIN / ROOT · revisión manual</span></div><div id="incident-regularization-status" role="status" aria-live="polite"></div><div id="incident-regularization-list"></div></section>':''}<div class="mobile-filter-toggle-wrap">
      <button type="button" class="secondary mobile-filter-toggle" id="incident-filter-toggle">
        Filtros
      </button>
    </div><div class="incident-viewbar"><div class="incident-view-tabs"><button type="button" class="secondary" id="incident-view-housing">Por vivienda</button><button type="button" class="secondary" id="incident-view-owner">Por propietario</button><button type="button" class="secondary" id="incident-view-dossiers">Por matrícula</button><button type="button" class="secondary" id="incident-view-list">Lista de incidencias</button></div><span class="count" id="incident-count"></span></div><div class="filterbar admin-record-filterbar admin-incident-filters"><div class="field filter-search"><label>Buscar</label><input id="incident-search" class="search" placeholder="Matrícula, vivienda, propietario, tipo o descripción..."></div>${periodFilterFields('incident')}<div class="field"><label>Estado</label><select id="incident-state"><option value="Abierta" selected>Abiertas</option><option value="">Todas</option><option>Cerrada</option></select></div><div class="field"><label>Prioridad</label><select id="incident-priority"><option value="">Todas</option>${priorities.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Tipo</label><select id="incident-type"><option value="">Todos</option>${types.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Origen</label><select id="incident-origin"><option value="">Todos</option>${[...new Set(rows.map(r=>r.OrigenControl||'Manual'))].sort().map(v=>`<option>${esc(v)}</option>`).join('')}</select></div></div><div id="incident-dossier-list" class="incident-dossier-list"></div><div id="incident-flat-list" class="tablebox compact-table admin-record-tablebox hide"><table class="table responsive-data-table admin-record-table admin-incident-table"><thead><tr>${hasUiRole('ADMIN')?'<th><input type="checkbox" id="incident-select-visible" aria-label="Seleccionar incidencias de esta página"></th>':''}<th class="sortable-th" data-sort="FechaHora">Fecha</th><th class="sortable-th" data-sort="UltimoQR" title="Último control QR asociado durante la incidencia">Último QR</th><th class="sortable-th" data-sort="UltimaBusquedaMatricula" title="Última búsqueda de matrícula asociada durante la incidencia">Última búsqueda</th><th class="sortable-th" data-sort="MatriculaObservada">Matrícula</th><th class="sortable-th" data-sort="Vivienda">Vivienda</th><th class="sortable-th" data-sort="Tipo">Incidencia</th><th class="sortable-th" data-sort="Prioridad">Prioridad</th><th class="sortable-th" data-sort="Intentos">Intentos</th><th class="sortable-th" data-sort="Estado">Estado</th><th>Acciones</th></tr></thead><tbody id="incident-body"></tbody></table><div id="incident-empty" class="empty hide">No hay incidencias.</div></div><div id="incident-pager"></div>`;
    const housingMap=Object.fromEntries((state.cache.formOptions?.housing||[]).map(h=>[h.ID_Vivienda,h]));
    const incidentPlate=r=>normalizePlateClient(r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaObservada||r.MatriculaHabitualVehiculo||'')||'SIN MATRÍCULA';
    const incidentHouse=r=>{
      // El dato histórico nunca se sustituye por la vivienda actual.
      if(r.ID_Vivienda)return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
      if(!r.ID_Vivienda&&r.ViviendaRegularizada){
        const current=housingMap[r.ViviendaRegularizada];
        const label=r.EtiquetaViviendaRegularizada
          || (current ? recordHousingLabel(r,current) : '');
        return label
          ? 'Actual: '+label+' (sin atribución histórica)'
          : 'Vivienda actual identificada (sin atribución histórica)';
      }
      return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
    };
    let groupByHousing=ui.groupMode?ui.groupMode==='housing':ui.groupByHousing!==false,groupByOwner=ui.groupMode==='owner';
    const currentIncidentOwner=r=>housingMap[r.ID_Vivienda]?.ResponsableUserId||'';
    const dossierKey=r=>groupByOwner?(currentIncidentOwner(r)?`OWNER:${currentIncidentOwner(r)}`:'OWNER:UNASSIGNED'):groupByHousing?`HOUSING:${r.ID_Vivienda||'unassigned'}`:(incidentPlate(r)==='SIN MATRÍCULA'?`INC:${r.ID_Incidencia||''}`:`PLATE:${incidentPlate(r)}`);
    const rowsForDossier=key=>String(key||'').startsWith('PLATE:')?rows.filter(r=>dossierKey(r)===key):rows.filter(r=>dossierKey(r)===key);
    const lastActivity=r=>{const fs=Array.isArray(r.Seguimientos)?r.Seguimientos:[];return r.UltimoSeguimiento||(fs.length?fs[fs.length-1].FechaHora:'')||r.FechaHora||''};
    const activityTs=r=>{const t=Date.parse(lastActivity(r));return Number.isFinite(t)?t:0};
    const priorityRank=v=>{const x=String(v||'').toLowerCase();return x==='crítica'?4:x==='alta'?3:x==='media'?2:1};
    const relationCount=r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate).length;
    bindPeriodVisibility('incident');
    const repeatOnly=!!navPreset?.followup;
    const focusHousingId=navPreset?.housingId||'';
    const focusOwnerId=navPreset?.ownerId||'';
    const filtered=()=>{
      const q=$('#incident-search').value.trim().toLowerCase(),type=$('#incident-type').value,status=$('#incident-state').value,origin=$('#incident-origin').value,priority=$('#incident-priority').value,period=$('#incident-period').value,from=$('#incident-from').value,to=$('#incident-to').value;
      saveViewUiState('incidents',{q,type,status,origin,priority,period,from,to,page,sortKey,sortDir,viewMode,groupByHousing,groupMode:groupByOwner?'owner':groupByHousing?'housing':'plate',v:'1.2.13.14-FIX11.10'});
      const val=(r,k)=>k==='Vivienda'?incidentHouse(r):k==='MatriculaObservada'?incidentPlate(r):k==='Intentos'?Number(r.Intentos||1):r[k]||'';
      return rows.filter(r=>(!focusHousingId||r.ID_Vivienda===focusHousingId)&&(!focusOwnerId||currentIncidentOwner(r)===focusOwnerId)&&(!type||r.Tipo===type)&&(!status||r.Estado===status)&&(!origin||(r.OrigenControl||'Manual')===origin)&&(!priority||r.Prioridad===priority)&&(!repeatOnly||Number(r.Intentos||1)>1)&&periodMatches(r.FechaHora,period,from,to)&&[...Object.values(r),recordHousingLabel(r,housingMap[r.ID_Vivienda])].join(' ').toLowerCase().includes(q)).sort((a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true,sensitivity:'base'});return sortDir==='asc'?c:-c});
    };

    // F11.1 assignment does not register vehicles or change historical event ownership.
    const canAssignDwelling=r=>(state.user?.IsRoot===true||hasUiRole('ADMIN'))&&!r.ID_Vivienda;
    const assignmentHtml=r=>canAssignDwelling(r)
      ? '<section class="card"><h3>Asignar vivienda a incidencia</h3><p class="muted">Asigna una vivienda a esta incidencia sin registrar ni modificar vehículos. La atribución no identifica al responsable en la fecha del hecho.</p><form id="incident-dwelling-assignment" class="form"><div class="field"><label>Vivienda</label><select name="dwellingId" required><option value="">Selecciona una vivienda</option>'+Object.values(housingMap).map(home=>'<option value="'+esc(home.ID_Vivienda)+'">'+esc([home.Bloque,home.Planta,home.Apartamento].filter(Boolean).join(' · '))+'</option>').join('')+'</select></div><div class="field"><label>Motivo</label><textarea name="reason" minlength="8" required></textarea></div><div class="actions"><button type="submit">Asignar vivienda</button></div></form></section>'
      : '';
    const bindAssignment=r=>{
      const form=$('#incident-dwelling-assignment');
      if(!form)return;
      form.onsubmit=async event=>{
        event.preventDefault();
        const button=event.submitter;
        const data=Object.fromEntries(new FormData(event.currentTarget));
        if(!confirm('¿Asignar esta vivienda a la incidencia? La atribución quedará auditada y se reflejará en el índice de cumplimiento.'))return;
        busy(button,true);
        try{
          await call('assignUnregisteredIncidentDwelling',{incidentId:r.ID_Incidencia,...data});
          toast('Vivienda asignada a la incidencia.');
          invalidateClientParkingData();
          incidents(r.ID_Incidencia);
        }catch(error){toast(error.message||String(error),true);busy(button,false)}
      };
    };
    const openRootMaintenance=(r)=>{
      if(!(state.user?.IsRoot===true||hasUiRole('ADMIN')))return;
      const host=$('#incident-editor');
      const c={
        title:uiText('Mantenimiento de incidencia'),
        auditEyebrow:uiText('ADMIN/ROOT · AUDITORÍA'),
        warning:uiText('Solo ADMIN/ROOT. Primero previsualiza; aplicar exige el mismo fingerprint y confirmación explícita.'),
        primary:uiText('Incidencia principal'),
        secondary:uiText('Incidencia secundaria a absorber (opcional)'),
        noMerge:uiText('No unificar; solo corregir'),
        observed:uiText('Matrícula observada'),
        infraction:uiText('Matrícula infracción'),
        authorized:uiText('Matrícula autorizada / QR'),
        related:uiText('Matrícula relacionada'),
        type:uiText('Tipo'),
        situation:uiText('Situación'),
        cause:uiText('Causa'),
        description:uiText('Descripción'),
        priority:uiText('Prioridad'),
        reason:uiText('Motivo de corrección / unificación'),
        reasonHint:uiText('Explica por qué se corrige o unifica. Quedará en auditoría.'),
        preview:uiText('Previsualizar cambios'),
        apply:uiText('Aplicar cambios'),
        cancel:uiText('Cancelar'),
        reviewed:uiText('Plan revisado'),
        attempts:uiText('Intentos finales'),
        obsolete:uiText('Notificaciones pendientes/fallidas que quedarán obsoletas'),
        preserved:uiText('Notificaciones ya enviadas preservadas'),
        sealed:uiText('Los PDF y snapshots históricos ya sellados se conservan y no se regeneran.'),
        noChanges:uiText('Debes introducir una corrección o seleccionar una incidencia secundaria.'),
        shortReason:uiText('El motivo debe tener al menos 8 caracteres.'),
        badPreview:uiText('La previsualización no devolvió un fingerprint válido.'),
        stale:uiText('Previsualiza de nuevo antes de aplicar.'),
        confirm:uiText('Vas a aplicar una corrección auditada. Los artefactos históricos sellados no se reescriben. ¿Continuar?'),
        prompt:uiText('Escribe exactamente APLICAR para confirmar.'),
        applied:uiText('Corrección / unificación aplicada.'),
        logicalHint:uiText('Abierta + Cerrada se vinculan en un único expediente sin modificar sus cierres, puntuaciones ni documentos. Para corregir campos, hazlo antes de vincular.'),
        logicalMode:uiText('Vinculación lógica · expediente ABIERTO.'),
        logicalExplanation:uiText('Cada incidencia conserva su propio cierre y seguimiento.')
      };
      const principalDate=Date.parse(r.FechaHora||'')||0;
      const candidates=rows.filter(x=>x.ID_Incidencia!==r.ID_Incidencia&&
        (!principalDate||(Date.parse(x.FechaHora||'')||0)>=principalDate));
      const option=x=>{
        const label=[shortDateTime(x.FechaHora),incidentPlate(x),x.Tipo||'',x.Estado||'',
          String(x.ID_Incidencia).slice(0,8)].join(' · ');
        return '<option value="'+esc(x.ID_Incidencia)+'">'+esc(label)+'</option>';
      };
      const typeOptions=types.map(x=>'<option value="'+esc(x)+'" '+(x===r.Tipo?'selected':'')+'>'+esc(x)+'</option>').join('');
      const priorityValues=['Normal','Atención','Alta','Crítica'];
      const priorityOptions=priorityValues.map(x=>'<option value="'+esc(x)+'" '+(x===r.Prioridad?'selected':'')+'>'+esc(x)+'</option>').join('');
      host.innerHTML='<section class="card" id="root-incident-maintenance" style="border:2px solid #8a5a00;margin:1rem 0">'+
        '<div class="head"><div><div class="eyebrow">'+esc(c.auditEyebrow)+'</div><h3>'+esc(c.title)+'</h3>'+
        '<p class="muted">'+esc(c.warning)+'</p></div><button type="button" class="secondary" id="root-maint-cancel">'+esc(c.cancel)+'</button></div>'+
        '<div class="message">'+esc(c.sealed)+'</div>'+
        '<form class="form" id="root-maint-form">'+
        '<div class="field wide"><label>'+esc(c.primary)+'</label><input value="'+esc(shortDateTime(r.FechaHora)+' · '+incidentPlate(r)+' · '+r.Tipo)+'" disabled></div>'+
        '<div class="field wide"><label>'+esc(c.secondary)+'</label><select name="SecondaryId"><option value="">'+esc(c.noMerge)+'</option>'+candidates.map(option).join('')+'</select><small class="muted">'+esc(c.logicalHint)+'</small></div>'+
        '<div class="field"><label>'+esc(c.observed)+'</label><input name="ObservedPlate" value="'+esc(r.MatriculaObservada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.infraction)+'</label><input name="InfractionPlate" value="'+esc(r.MatriculaInfraccion||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.authorized)+'</label><input name="AuthorizedPlate" value="'+esc(r.MatriculaAutorizada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.related)+'</label><input name="RelatedPlate" value="'+esc(r.MatriculaRelacionada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.type)+'</label><select name="Type" id="root-maint-type">'+typeOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.priority)+'</label><select name="Priority">'+priorityOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.situation)+'</label><select name="Situation" id="root-maint-situation"></select></div>'+
        `<div class="field hide" id="root-maint-situation-custom-field" hidden><label>${esc(uiText('Otra situación'))}</label><input id="root-maint-situation-custom" autocomplete="off"></div>`+
        '<div class="field"><label>'+esc(c.cause)+'</label><select name="Cause" id="root-maint-cause"></select></div>'+
        `<div class="field hide" id="root-maint-cause-custom-field" hidden><label>${esc(uiText('Otra causa'))}</label><input id="root-maint-cause-custom" autocomplete="off"></div>`+
        '<div class="field wide"><label>'+esc(c.description)+'</label><textarea name="Description">'+esc(r.Descripcion||'')+'</textarea></div>'+
        '<div class="field wide"><label>'+esc(c.reason)+'</label><textarea name="Reason" required placeholder="'+esc(c.reasonHint)+'"></textarea></div>'+
        '<div class="wide actions"><button type="button" class="secondary" id="root-maint-preview">'+esc(c.preview)+'</button>'+
        '<button type="button" id="root-maint-apply" disabled>'+esc(c.apply)+'</button></div>'+
        '</form><div id="root-maint-result" aria-live="polite"></div></section>'+assignmentHtml(r);
      bindAssignment(r);
      const form=$('#root-maint-form'),previewButton=$('#root-maint-preview'),applyButton=$('#root-maint-apply'),resultBox=$('#root-maint-result');
      let reviewed=null;
      const rootType=$('#root-maint-type');
      const correctionFields=[
        {name:'Situation',label:c.situation,select:$('#root-maint-situation'),
          custom:$('#root-maint-situation-custom'),wrapper:$('#root-maint-situation-custom-field'),
          initial:r.Situacion||''},
        {name:'Cause',label:c.cause,select:$('#root-maint-cause'),
          custom:$('#root-maint-cause-custom'),wrapper:$('#root-maint-cause-custom-field'),
          initial:r.Causa||''}
      ];
      const rootCustomMarker='__root_custom__';
      let optionsReady=false;
      const updateCustomVisibility=item=>{
        const active=item.select.value===rootCustomMarker;
        item.wrapper.hidden=!active;
        item.wrapper.classList.toggle('hide',!active);
      };
      const refreshRootChoices=()=>{
        for(const item of correctionFields){
          const wasCustom=optionsReady&&item.select.value===rootCustomMarker;
          const current=optionsReady
            ? (wasCustom?item.custom.value:item.select.value)
            : item.initial;
          const values=incidentRootCorrectionOptionsClient(rootType.value,item.name,rows,current);
          item.select.innerHTML='<option value="">'+esc(uiText('Sin especificar'))+'</option>'+
            values.map(value=>'<option value="'+esc(value)+'">'+esc(uiText(value))+'</option>').join('')+
            `<option value="${rootCustomMarker}">${esc(uiText('Otra opción (escribir)'))}</option>`;
          item.select.value=wasCustom?rootCustomMarker:(values.includes(current)?current:'');
          updateCustomVisibility(item);
        }
        optionsReady=true;
      };
      const correctionValue=item=>{
        if(item.select.value!==rootCustomMarker)return String(item.select.value||'').trim();
        const value=String(item.custom.value||'').trim();
        if(!value)throw new Error(uiText('Escribe un valor para la opción personalizada.')+' ('+item.label+')');
        return value;
      };
      rootType.addEventListener('change',refreshRootChoices);
      for(const item of correctionFields)item.select.addEventListener('change',()=>updateCustomVisibility(item));
      refreshRootChoices();
      const same=(a,b)=>String(a??'').trim()===String(b??'').trim();
      const samePlate=(a,b)=>normalizePlateClient(a||'')===normalizePlateClient(b||'');
      const payload=()=>{
        const data=Object.fromEntries(new FormData(form));
        const patch={};
        if(!samePlate(data.ObservedPlate,r.MatriculaObservada))patch.observed_plate=normalizePlateClient(data.ObservedPlate||'');
        if(!samePlate(data.InfractionPlate,r.MatriculaInfraccion))patch.infraction_plate=normalizePlateClient(data.InfractionPlate||'');
        if(!samePlate(data.AuthorizedPlate,r.MatriculaAutorizada))patch.authorized_plate=normalizePlateClient(data.AuthorizedPlate||'');
        if(!samePlate(data.RelatedPlate,r.MatriculaRelacionada))patch.related_plate=normalizePlateClient(data.RelatedPlate||'');
        if(!same(data.Type,r.Tipo))patch.type=String(data.Type||'').trim();
        const situation=correctionValue(correctionFields[0]);
        const cause=correctionValue(correctionFields[1]);
        if(!same(situation,r.Situacion))patch.situation=situation;
        if(!same(cause,r.Causa))patch.cause=cause;
        if(!same(data.Description,r.Descripcion))patch.description=String(data.Description||'').trim();
        if(!same(data.Priority,r.Prioridad))patch.priority=String(data.Priority||'').trim();
        const secondaryId=String(data.SecondaryId||'').trim();
        const reason=String(data.Reason||'').trim();
        if(!secondaryId&&!Object.keys(patch).length)throw new Error(c.noChanges);
        if(reason.length<8)throw new Error(c.shortReason);
        return {primaryId:r.ID_Incidencia,secondaryId,patch,reason};
      };
      const invalidateReview=()=>{reviewed=null;applyButton.disabled=true;resultBox.innerHTML='';};
      form.addEventListener('input',invalidateReview);
      form.addEventListener('change',invalidateReview);
      $('#root-maint-cancel').onclick=()=>host.innerHTML='';
      previewButton.onclick=async()=>{
        busy(previewButton,true);
        try{
          const request=payload();
          const plan=await call('rootIncidentMaintenancePreview',request);
          if(plan?.readOnly!==true||!/^[0-9a-f]{32}$/i.test(String(plan?.fingerprint||'')))
            throw new Error(c.badPreview);
          reviewed={request,plan};
          applyButton.disabled=false;
          const changed=Object.keys(plan.patch||{}).map(k=>esc(k)).join(', ')||'—';
          resultBox.innerHTML='<div class="message"><b>'+esc(c.reviewed)+'</b>'+
            (plan.mergeMode==='linked_dossier'?'<div><b>'+esc(c.logicalMode)+'</b> '+esc(c.logicalExplanation)+'</div>':'')+
            '<div>'+esc(c.attempts)+': <b>'+esc(plan.attemptsAfter)+'</b></div>'+
            '<div>'+esc(c.obsolete)+': <b>'+esc(Number(plan.groupedUnsentToObsolete||0)+Number(plan.legacyUnsentToObsolete||0))+'</b></div>'+
            '<div>'+esc(c.preserved)+': <b>'+esc(Number(plan.groupedSentPreserved||0)+Number(plan.legacySentPreserved||0))+'</b></div>'+
            '<div>Patch: <b>'+changed+'</b></div><div class="muted">'+esc(c.sealed)+'</div></div>';
        }catch(e){reviewed=null;applyButton.disabled=true;resultBox.innerHTML='<div class="message bad">'+esc(e.message||String(e))+'</div>'}
        finally{busy(previewButton,false)}
      };
      applyButton.onclick=async()=>{
        if(!reviewed){toast(c.stale,true);return}
        if(!confirm(c.confirm))return;
        if(prompt(c.prompt)!=='APLICAR')return;
        busy(applyButton,true);
        try{
          const answer=await call('rootIncidentMaintenanceApply',{
            ...reviewed.request,fingerprint:reviewed.plan.fingerprint
          });
          if(answer?.applied!==true)throw new Error(c.stale);
          toast(c.applied);
          invalidateClientParkingData();
          host.innerHTML='';
          incidents(r.ID_Incidencia);
        }catch(e){toast(e.message||String(e),true);applyButton.disabled=true}
        finally{busy(applyButton,false)}
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const detail=r=>{
      $('#incident-editor').innerHTML='';
      const canSeeActors=hasUiRole('ADMIN');
      const h=housingMap[r.ID_Vivienda],host=$('#incident-detail'),linked=!!r.ID_Vehiculo,isMoto=(r.TipoVehiculo||r.TipoVehiculoOrigen)==='Moto',actions=r.AccionesDisponibles||['Sin actuación','Aviso al propietario','Otra'];
      const qrLinked=incidentIsQrLinkedCase(r),relatedCases=incidentRelatedCasesClient(r,rows),relatedPlates=incidentRelatedPlatesClient(r,relatedCases,incidentPlate);
      const observedPlate=r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaObservada||'vehículo observado',qrOwnerPlate=r.MatriculaRelacionada||r.MatriculaAutorizada||'vehículo propietario del QR';
      const actionLabel=a=>r.Tipo==='QR no corresponde con matrícula'&&a==='Revocar QR'?`Revocar QR de ${qrOwnerPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Suspender vehículo'?`Suspender vehículo ${observedPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Mantener suspensión'?`Mantener suspensión de ${observedPlate}`:a;
      const linkedLabel=x=>`${x.Tipo}${x.Situacion?` · ${x.Situacion}`:''} · ${incidentPlate(x)}`;
      const eventParticipants=event=>{const participants=event?rows.filter(row=>row.ID_Evento===event||(row.Seguimientos||[]).some(s=>s.ID_EventoSeguimiento===event)):[];return qrLinked?participants.filter(incidentIsQrLinkedCase):participants};
      const eventFollowupCount=x=>eventParticipants(x.ID_EventoSeguimiento||'').length||1;
      const eventFollowupRelated=x=>eventParticipants(x.ID_EventoSeguimiento||'').filter(row=>row.ID_Incidencia!==r.ID_Incidencia).map(linkedLabel);
      const rootActionLabel=esc(uiText('Corregir / Unificar'));
      const topActions=`<div class="actions">${state.user?.IsRoot===true||hasUiRole('ADMIN')?'<button class="secondary" id="inc-root-maintenance">'+rootActionLabel+'</button>':''}${hasUiRole('ADMIN')&&r.Estado==='Abierta'?`<button class="secondary" id="inc-detail-pdf">Generar PDF provisional</button><button id="inc-detail-close-case">Resolver incidencia</button>`:''}${hasUiRole('ADMIN')&&r.Estado==='Cerrada'?'<button class="secondary" id="inc-detail-official-pdf">Ver / descargar PDF</button>':''}<button class="secondary" id="inc-detail-close">Cerrar detalle</button></div>`;
      const relationHtml=qrLinked&&relatedPlates.length?`<div class="message"><b>Vehículos relacionados (${relatedPlates.length}):</b><div>${relatedPlates.map(x=>`<span class="subtle"><b>${esc(x)}</b></span>`).join(' · ')}</div></div>`:(!qrLinked&&r.MatriculaRelacionada?`<div class="message"><b>Relacionado con:</b> ${esc(r.MatriculaRelacionada)}${r.ID_Evento?` · Evento ${esc(r.ID_Evento)}`:''}</div>`:'');
      const linkedHtml=relatedCases.length?`<div class="message"><b>${qrLinked?'Incidencias vinculadas por uso de QR':'Incidencias vinculadas'}:</b><div class="actions">${relatedCases.map(x=>`<button type="button" class="secondary inc-linked" data-id="${esc(x.ID_Incidencia)}">${esc(linkedLabel(x))}</button>`).join('')}</div></div>`:'';
      const meaningful=v=>{const x=String(v??'').trim();return x&&!['—','-','No aplica'].includes(x)};
      // F07.1 display only: the window starts at incident creation, never after expiry.
      // Actual closing requires an authorized CONTROL QR scan on the backend.
      const proposalSettings=state.cache.bootstrap?.settings||{};
      const proposalDays=Number(proposalSettings.IncidenciaPlazoPropuestaDias||7);
      const proposalAge=Date.now()-Date.parse(String(r.CreadaEn||''));
      const protectedF114=['2014a6da-6004-4356-ae14-49387033ef93',
        'e4a07773-41f3-4c97-98bf-685db20057cf',
        '82e98a03-9a8f-4a96-bb6f-b3233b769272'];
      const deadlineProposal=hasUiRole('ADMIN')&&String(proposalSettings.IncidenciaPlazoPropuestaActiva)==='true'
        &&r.Estado==='Abierta'&&r.Tipo==='QR no disponible'
        &&Number.isInteger(proposalDays)&&proposalDays>=1&&proposalDays<=90
        &&Number.isFinite(proposalAge)&&proposalAge>=0&&proposalAge<=proposalDays*86400000
        &&!protectedF114.includes(String(r.ID_Incidencia||''));
      const deadlineNote=deadlineProposal
        ?'<div class="message"><b>'+esc(t('common.qrWindowTitle'))+'</b> '+proposalDays+' '+esc(t('common.qrWindowInfo'))+'</div>'
        :'';
      const regularizationNote=r.RegularizacionDisponible
        ? '<div class="message"><b>Regularización acreditada por el propietario.</b> Se puede resolver manualmente con la acción Regularización. No se ha cerrado automáticamente.</div>'
        : '';
      const attributionNote=r.ViviendaAtribuidaManualmente
        ? '<div class="message"><b>Vivienda atribuida manualmente con posterioridad.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.ViviendaAtribuidaPosteriormente
        ? '<div class="message"><b>Vivienda atribuida posteriormente por matrícula.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.AsociacionActualNoHistorica
          ? '<div class="message"><b>Coincidencia actual de matrícula y vivienda.</b> La vivienda se muestra como referencia para revisar el expediente. No modifica la vivienda ni el propietario atribuidos en la fecha de la incidencia ni sus puntuaciones.</div>'
          : '';
      const identificationMethod=r.OrigenControl==='QR'?'QR':(r.Tipo==='QR no presentado'?'Matrícula · QR no presentado':'Matrícula');
      const observedIncidentPlate=r.MatriculaObservada||r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaHabitualVehiculo||'';
      const qrAssociatedPlate=r.OrigenControl==='QR'?(r.MatriculaAutorizada||r.MatriculaRelacionada||''):'';
      const technicalItems=[
        ['Método de identificación',identificationMethod],
        ['Matrícula observada',observedIncidentPlate],
        ['Matrícula asociada al QR',qrAssociatedPlate],
        ['Causa',r.Causa||''],
        ['Situación detectada',r.EstadoOrigen||r.Situacion||''],
        ['Vehículo vinculado',linked?(r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaAutorizada||''):(r.ID_VehiculoRegularizado?'Coincidencia actual (sin atribución histórica): '+r.MatriculaRegularizada:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?r.EstadoAsociacionPosterior:'')],
        ['Tipo vehículo',linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'Vehículo'):''],
        ['Estado actual',linked?r.EstadoVehiculo||'':''],
        ['Estado al crear',linked?r.EstadoVehiculoOrigen||'':''],
        ['Slot origen',linked&&!isMoto?r.SlotOrigen||'':''],
        ['Slot actual',linked&&!isMoto?(r.Slot||r.SlotActual||''):''],
        ['QR al crear',linked&&!isMoto?r.QREstadoOrigen||'':''],
        ['QR actual',linked&&!isMoto?r.EstadoQR||'':'']
      ].filter(([label,v])=>meaningful(v)&&!['Método de identificación','Matrícula observada','Tipo vehículo','Estado actual','Estado al crear','Estado al registrar','QR al crear','QR al registrar','QR actual','Slot actual','Situación detectada'].includes(label));
      if(r.Tipo==='Vehículo inmovilizado / posible abandono'){
        technicalItems.push(['ITV vencida',r.ITV_Vencida||'No verificado'],['Fuga / pérdida',r.FugaLiquidos||'No']);
      }
      const technicalHtml=technicalItems.length?`<details class="incident-technical"><summary>Datos técnicos <span>${technicalItems.length}</span></summary><div class="incident-technical-grid">${technicalItems.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div></details>`:'';
      const followupsHtml=(r.Seguimientos||[]).length?`<section class="incident-detail-section incident-timeline"><div class="incident-section-title"><div><span class="eyebrow">EVOLUCIÓN</span><h4>Seguimientos</h4></div><span class="count">${esc((r.Seguimientos||[]).length)}</span></div>${(r.Seguimientos||[]).map(x=>{const eventCount=eventFollowupCount(x),related=eventFollowupRelated(x),actor=x.NombreUsuario||x.Usuario||'Usuario técnico / ROOT';return `<article class="incident-followup"><div class="incident-followup-head"><div><b>Intento ${esc(x.NumeroIntento||'')}</b><span>${esc(shortDateTime(x.FechaHora))}</span></div>${canSeeActors?`<span class="incident-actor">Registrado por ${esc(actor)}</span>`:''}</div><div class="incident-followup-meta">${x.Situacion?`<div><small>Situación</small><b>${esc(x.Situacion)}</b></div>`:''}${x.MatriculaObservada?`<div><small>Matrícula observada</small><b>${esc(x.MatriculaObservada)}</b></div>`:''}${x.MatriculaAutorizada?`<div><small>Matrícula QR</small><b>${esc(x.MatriculaAutorizada)}</b></div>`:''}</div>${eventCount>1?`<div class="subtle"><b>Evento vinculado:</b> ${esc(eventCount)} incidencias en este intento</div>`:''}${related.length?`<div class="subtle"><b>Relacionadas:</b> ${esc(related.join(' · '))}</div>`:''}${x.Observacion?`<div class="incident-narrative">${esc(x.Observacion)}</div>`:''}${incidentEvidenceLinks(x,'Evidencia seguimiento')}</article>`}).join('')}</section>`:'';
      const auditHtml=canSeeActors?`<div class="incident-audit-line"><span><b>Registrada por:</b> ${esc(r.NombreUsuario||r.Usuario||'Usuario técnico / ROOT')}</span><span>${esc(shortDateTime(r.FechaHora))}</span></div>`:'';
      const resolutionHtml=r.Estado==='Cerrada'?`<section class="incident-resolution"><div class="incident-resolution-head"><div><span class="eyebrow">RESOLUCIÓN</span><h4>${esc(r.AccionCierre||'Sin actuación')}</h4></div><span class="status">Cerrada</span></div><div class="incident-resolution-meta"><div><small>Fecha y hora</small><b>${esc(shortDateTime(r.FechaCierre))}</b></div>${canSeeActors?`<div><small>Cerrada por</small><b>${esc(r.NombreUsuarioCierre||r.UsuarioCierre||'Usuario técnico / ROOT')}</b></div>`:''}</div>${r.ComentarioCierre?`<div class="incident-narrative">${esc(r.ComentarioCierre)}</div>`:''}</section>`:'';
      host.innerHTML=`<section class="card detail-panel incident-detail-v2 parking-official-case parking-case-v4">
        <style>
/* parking-real-ux-v4: styles scoped to the administrative case, not the whole application */
.parking-case-v4{--case-green:#155e4c;--case-ink:#19352e;--case-line:#e1e9e5;--case-muted:#61756f;padding:0!important;overflow:hidden;background:#fbfcfb!important}
.parking-case-v4 .parking-case-hero{background:linear-gradient(115deg,#145846,#237c62);padding:23px 25px 21px;color:#fff;display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.parking-case-v4 .parking-case-hero small,.parking-case-v4 .parking-case-hero .eyebrow{color:#cceadf!important;font-size:10px;letter-spacing:.095em;font-weight:750}
.parking-case-v4 .parking-case-hero h3{color:#fff!important;font-size:21px!important;line-height:1.25;margin:8px 0 10px!important}
.parking-case-v4 .parking-case-hero .status{display:inline-block;background:#effbf4;color:#1c644d;border-radius:6px;padding:4px 9px;font-size:12px}
.parking-case-v4 .parking-case-hero .incident-priority{background:#fff2d1;color:#684800;padding:4px 9px;border-radius:6px}
.parking-case-v4 .parking-case-hero .incident-header-status{display:flex;flex-wrap:wrap;align-items:center;gap:9px;color:#e1f6ed;font-size:12px}
.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;align-items:center}
.parking-case-v4 .parking-case-hero button{background:#e7f5ef!important;border-color:transparent!important;color:#145846!important;white-space:nowrap}
.parking-case-v4 .parking-case-hero button:not(.secondary){background:#fff!important;color:#114c3a!important}
.parking-case-v4 .parking-case-hero .parking-case-hero-title{min-width:0}
.parking-case-v4 .parking-case-hero .parking-case-hero-code{font-size:11px;color:#ddf4e9;margin-top:7px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-inner{padding:23px;display:grid;gap:16px}
.parking-case-v4 .parking-case-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.parking-case-v4 .parking-case-overview>div{background:#edf6f1;border:1px solid #d7e9e0;border-radius:10px;padding:11px 13px;min-width:0}
.parking-case-v4 .parking-case-overview small{display:block;color:#628175;font-size:10px;margin-bottom:4px}
.parking-case-v4 .parking-case-overview b{color:#123d2f;font-size:13px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-columns{display:grid;grid-template-columns:minmax(0,1.26fr) minmax(0,.94fr);gap:16px;align-items:start}
.parking-case-v4 .parking-case-column{min-width:0;display:grid;gap:15px;align-content:start}
.parking-case-v4 .parking-case-section{border:1px solid var(--case-line);background:white;border-radius:12px;padding:16px;min-width:0;margin:0!important}
.parking-case-v4 .parking-case-section>h4,.parking-case-v4 .parking-case-section .incident-section-title h4{color:var(--case-ink);font-weight:750;font-size:13px;margin:0 0 12px!important}
.parking-case-v4 .parking-case-section .incident-section-title{margin:0 0 10px}
.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.parking-case-v4 .parking-case-section .details>div,.parking-case-v4 .parking-case-section .incident-primary-grid>div{background:#f6f9f7;border:1px solid #eef2ef;border-radius:8px;padding:10px 11px;min-width:0}
.parking-case-v4 .parking-case-section small{display:block;font-size:10px;color:var(--case-muted);margin-bottom:5px}
.parking-case-v4 .parking-case-section b{display:block;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-section .incident-narrative{padding:12px;background:#f7faf8;border-radius:8px;margin:0 0 12px;line-height:1.5}
.parking-case-v4 .parking-case-section .incident-technical{margin:0;border:0;background:transparent}
.parking-case-v4 .parking-case-section .incident-technical-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.parking-case-v4 .parking-case-score{min-width:0}.parking-case-v4 .parking-case-score>.card{margin:0!important}
.parking-case-v4 .parking-case-score #incident-compliance-panel,.parking-case-v4 .parking-case-score #incident-compliance-detail-panel{margin:0!important}
.parking-case-v4 .parking-case-score .card,.parking-case-v4 .parking-case-history .card{box-shadow:none;border:1px solid var(--case-line);border-radius:12px;margin:0!important}
.parking-case-v4 .parking-case-history .request-case-section{margin:0!important}
.parking-case-v4 .parking-case-followups .incident-timeline,.parking-case-v4 .parking-case-resolution .incident-resolution{margin:0}
.parking-case-v4 .parking-case-decision{border:1px solid #b9dace;background:#f0faf5;border-radius:12px;padding:15px}
.parking-case-v4 .parking-case-decision .actions{margin-top:12px}
.parking-case-v4 .parking-case-audit{font-size:12px}
@media(max-width:840px){.parking-case-v4 .parking-case-columns{grid-template-columns:1fr}.parking-case-v4 .parking-case-hero{flex-direction:column}.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{justify-content:flex-start}}
@media(max-width:560px){.parking-case-v4 .parking-case-inner{padding:12px}.parking-case-v4 .parking-case-hero{padding:16px}.parking-case-v4 .parking-case-hero h3{font-size:18px!important}.parking-case-v4 .parking-case-overview{grid-template-columns:1fr}.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid,.parking-case-v4 .parking-case-section .incident-technical-grid{grid-template-columns:1fr}}
/* v6 - information density: current essentials visible, full history in native disclosure */
.parking-case-v4 .parking-case-compact{gap:12px}
.parking-case-v4 .parking-case-extra{padding:11px 14px!important}
.parking-case-v4 .parking-case-extra>summary{cursor:pointer;font-size:12px;font-weight:700;color:#27594b}
.parking-case-v4 .parking-case-extra[open]>summary{margin-bottom:12px}
.parking-case-v4 .parking-case-inline-extra{border-top:1px solid #e8efeb;margin-top:12px;padding-top:12px}
.parking-case-v4 .parking-case-inline-extra .incident-primary-grid{margin-top:10px}
.parking-case-v4 .parking-case-overview{gap:8px}
</style>
        <header class="parking-case-hero">
          <div class="parking-case-hero-title"><small>${esc(appDisplayName()||'Parking Comunidad')} · EXPEDIENTE DE INCIDENCIA</small>
            <h3>${esc(r.Tipo)} · ${esc(incidentPlate(r))}</h3>
            <div class="incident-header-status"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span>
              <span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span>
              <span>${esc(r.Intentos||1)} intento${Number(r.Intentos||1)===1?'':'s'}</span></div>
            <div class="parking-case-hero-code" title="${esc(r.ID_Incidencia||'')}">${esc(r.ID_Incidencia?'INC-'+String(r.ID_Incidencia).slice(-8).toUpperCase():'')}</div>
          </div>${topActions}
        </header>
        <div class="parking-case-inner parking-case-compact">
          <div class="parking-case-overview">
            <div><small>Vivienda</small><b>${esc(incidentHouse(r))}</b></div>
            <div><small>Fecha de registro</small><b>${esc(shortDateTime(r.FechaHora))}</b></div>
            <div><small>Vehículo</small><b>${esc(incidentPlate(r))} · ${esc(linked?r.EstadoVehiculo||'No informado':r.ID_VehiculoRegularizado?'Coincidencia actual · '+r.EstadoVehiculoRegularizado:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?'Revisión manual':'No informado')}</b></div>
          </div>
          <div class="parking-case-columns">
            <div class="parking-case-column parking-case-main">
              <details class="parking-case-section parking-case-extra">
                <summary>Identificación y origen</summary>
                <div class="incident-primary-grid">
                  <div><small>Identificación</small><b>${esc(identificationMethod)}</b></div>
                  <div><small>Origen</small><b>${esc(r.OrigenControl||'Manual')}</b></div>
                  ${r.Situacion?`<div><small>Situación</small><b>${esc(r.Situacion)}</b></div>`:''}
                </div>
              </details>
              <section class="parking-case-section">        <section class="incident-detail-section">
          <div class="incident-section-title"><div><span class="eyebrow">REGISTRO INICIAL</span><h4>Hechos registrados</h4></div></div>
          <div class="incident-narrative">${esc(r.Descripcion||'Sin descripción.')}</div>
          ${deadlineNote}${regularizationNote}${attributionNote}${relationHtml}${linkedHtml}
          ${r.MatriculaAutorizada&&['QR no corresponde con matrícula','Uso indebido','Acceso no autorizado'].includes(r.Tipo)&&r.OrigenControl==='QR'?`<div class="subtle"><b>Matrícula asociada al QR:</b> ${esc(r.MatriculaAutorizada)}</div>`:''}
          <div class="incident-evidence-section">
            <div class="incident-section-title compact"><h4>Evidencias iniciales</h4></div>
            <div class="incident-main-evidence">${incidentEvidenceLinks(r,'Evidencia inicial')}</div>
          </div>
        </section>
</section>
              <div class="parking-case-followups">${followupsHtml}</div>
              <div class="parking-case-resolution">${resolutionHtml}</div>
            </div>
            <aside class="parking-case-column parking-case-side">
              <section class="parking-case-section">
                <h4>Estado actual del vehículo</h4>
                <div class="incident-primary-grid">
                  <div><small>Tipo de vehículo</small><b>${esc(linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'No informado'):'No informado')}</b></div>
                  <div><small>Estado actual</small><b>${esc(linked?r.EstadoVehiculo||'No informado':'No informado')}</b></div>
                  ${!isMoto&&linked&&r.EstadoQR?`<div><small>QR actual</small><b>${esc(r.EstadoQR)}</b></div>`:''}
                  ${!isMoto&&linked&&(r.Slot||r.SlotActual)?`<div><small>Slot actual</small><b>${esc(r.Slot||r.SlotActual)}</b></div>`:''}
                </div>
                <details class="parking-case-extra parking-case-inline-extra">
                  <summary>Datos originales del vehículo</summary>
                  <div class="incident-primary-grid">
                    <div><small>Estado al registrar</small><b>${esc(r.EstadoVehiculoOrigen||'No informado')}</b></div>
                    ${!isMoto?`<div><small>QR al registrar</small><b>${esc(r.QREstadoOrigen||'No informado')}</b></div>`:''}
                    ${!isMoto&&r.SlotOrigen?`<div><small>Slot origen</small><b>${esc(r.SlotOrigen)}</b></div>`:''}
                    ${qrAssociatedPlate?`<div><small>Matrícula asociada al QR</small><b>${esc(qrAssociatedPlate)}</b></div>`:''}
                  </div>
                </details>
              </section>
              ${auditHtml}
              ${technicalHtml?`<section class="parking-case-section">${technicalHtml}</section>`:""}
              <div class="parking-case-score">${parkingCompliancePanel(r,rows).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')}</div>
            </aside>
          </div>
          <div id="incident-close-editor"></div>
        </div>
      </section>`;
      const rootMaintenance=$('#inc-root-maintenance');
      if(rootMaintenance)rootMaintenance.onclick=()=>{
        if(state.user?.IsRoot===true||hasUiRole('ADMIN'))openRootMaintenance(r);
      };
      $('#inc-detail-close').onclick=()=>{host.innerHTML='';const editor=$('#incident-editor');if(editor)editor.innerHTML='';};const pdfBtn=$('#inc-detail-pdf');if(pdfBtn)pdfBtn.onclick=async()=>{busy(pdfBtn);try{await openIncidentPdfForRow(r,recordHousingLabel(r,h));toast(r.Estado==='Cerrada'?'PDF oficial descargado.':'PDF generado.')}catch(e){toast(e.message||'No se pudo generar el PDF.',true)}finally{busy(pdfBtn,false)}};document.querySelectorAll('.inc-linked').forEach(b=>b.onclick=()=>detail(rows.find(x=>x.ID_Incidencia===b.dataset.id)));
      // DOC-01: official closed reports are only prepared from sealed server snapshots.
      const officialPdf=$('#inc-detail-official-pdf');
      if(officialPdf)officialPdf.onclick=async()=>{
        busy(officialPdf);
        try{
          let result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          if(result?.missing){
            if(!(state.user?.IsRoot===true||hasUiRole('ADMIN')))
              throw new Error('El PDF oficial no está disponible. Contacta con administración.');
            await call('prepareOfficialPdf',{id:r.ID_Incidencia});
            result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          }
          if(result?.missing||!result?.url)throw new Error('PDF oficial pendiente de revisión.');
          await downloadIncidentPdfFile(result.url,r);
        }catch(e){toast(e.message||'No se pudo descargar el PDF oficial.',true)}
        finally{busy(officialPdf,false)}
      };
      const close=$('#inc-detail-close-case');
      if(close)close.onclick=()=>{
        $('#incident-close-editor').innerHTML=`<form class="form" id="incident-close-form" style="margin-top:1rem"><div class="field"><label>Acción realizada</label><select name="AccionCierre" id="incident-close-action" required><option value="">Selecciona una acción</option>${actions.map(x=>`<option value="${esc(x)}">${esc(actionLabel(x))}</option>`).join('')}</select></div><div class="field wide"><label>Comentario de cierre</label><textarea name="ComentarioCierre" placeholder="Qué se hizo, contacto con propietario, observaciones..." required></textarea></div><div class="message wide" id="incident-action-help"></div><div class="wide actions"><button>CONFIRMAR Y CERRAR</button><button type="button" class="secondary" id="cancel-close-inc">Cancelar</button></div></form>`;
        const actionSel=$('#incident-close-action'),help=$('#incident-action-help');
        const refreshAction=()=>{const a=actionSel.value;const mismatch=r.Tipo==='QR no corresponde con matrícula';const messages={'Revocar QR':mismatch?`Se revocará el QR presentado, perteneciente a ${qrOwnerPlate}. El vehículo observado ${observedPlate} no cambia de estado.`:'El QR quedará revocado. El vehículo seguirá activo.','Renovar QR':'El QR anterior quedará invalidado y se generará uno nuevo.','Suspender vehículo':mismatch?`Se suspenderá el vehículo observado ${observedPlate}. El QR presentado de ${qrOwnerPlate} no se modifica.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Dar de baja':isMoto?'La moto quedará dada de baja.':'El vehículo quedará dado de baja, liberará el slot y quedará sin QR asignado.','Mantener suspensión':mismatch?`La incidencia se cerrará manteniendo suspendido el vehículo observado ${observedPlate}.`:'La incidencia se cerrará manteniendo el vehículo suspendido.','Aviso al propietario':'Se registrará que se realizó un aviso. Esta acción no envía automáticamente un email ni una notificación.','Datos corregidos':'Se registrará que los datos fueron corregidos. Esta acción no modifica automáticamente la ficha del vehículo o vivienda.'};help.textContent=messages[a]||'La incidencia se cerrará con la acción seleccionada.'};
        const updateCompliancePreview=action=>{const panel=$('#incident-compliance-detail-panel');if(panel)panel.outerHTML=parkingCompliancePanel(r,rows,action?{action}:{}).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')};
        actionSel.onchange=()=>{refreshAction();updateCompliancePreview(actionSel.value)};refreshAction();
        $('#cancel-close-inc').onclick=()=>{$('#incident-close-editor').innerHTML='';updateCompliancePreview('')};
        $('#incident-close-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),action=data.AccionCierre;if(!action){toast('Selecciona la acción realizada.',true);return}if(!data.ComentarioCierre?.trim()){toast('El comentario de cierre es obligatorio.',true);return}const mutating=['Revocar QR','Suspender vehículo'].includes(action),mismatch=r.Tipo==='QR no corresponde con matrícula',effects={'Revocar QR':mismatch?`Se revocará únicamente el QR presentado de ${qrOwnerPlate}.`:'El vehículo seguirá activo y su QR quedará revocado.','Renovar QR':'Se invalidará el QR anterior y se generará uno nuevo.','Suspender vehículo':mismatch?`Se suspenderá únicamente el vehículo observado ${observedPlate}.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Dar de baja':isMoto?'La moto quedará de baja.':'El vehículo quedará de baja, liberará el slot y quedará sin QR asignado.'},target=action==='Revocar QR'&&mismatch?qrOwnerPlate:observedPlate;if(mutating&&!confirm(`${actionLabel(action)}.\n\n${effects[action]||''}\n\nObjetivo: ${target}.\n\n¿Confirmar y cerrar la incidencia?`))return;const b=e.submitter;busy(b);try{await call('closeIncident',Object.assign({id:r.ID_Incidencia},data));
      // DOC-01: render the frozen official PDF on the server, not from mutable browser state.
      toast('Incidencia cerrada. Preparando informe oficial.');
      try{
        const prepared=await call('prepareOfficialPdf',{id:r.ID_Incidencia});
        toast(prepared?.ok===true?'Informe oficial de cierre preparado.':'PDF oficial pendiente de revisión.');
      }catch(pdfError){
        console.warn('Preparación del PDF oficial pendiente:',pdfError);
        toast('Cierre guardado, pero falta preparar el PDF oficial. Revisión requerida.',true);
      }
      invalidateClientParkingData();incidents()}catch(x){toast(x.message,true);busy(b,false)}};
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const dossierIncidentItem=(r,closed)=>{const rel=relationCount(r),when=lastActivity(r)||r.FechaHora;return `<article class="incident-dossier-item ${closed?'is-closed':''}"><div class="incident-dossier-item-main"><div class="incident-dossier-item-title"><b>${esc(incidentPlate(r))}</b><strong class="incident-dossier-item-type">${esc(r.Tipo||'Incidencia')}</strong>${r.Situacion?`<span>${esc(r.Situacion)}</span>`:''}</div><div class="incident-dossier-item-meta"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span><span>${esc(r.Intentos||1)} intento(s)</span><span>${esc(shortDateTime(when))}</span>${rel?`<span>${rel} relacionado(s)</span>`:''}</div>${r.Descripcion?`<div class="subtle incident-dossier-description">${esc(r.Descripcion)}</div>`:''}</div><button type="button" class="secondary inc-dossier-incident" data-id="${esc(r.ID_Incidencia)}">Ver detalle</button></article>`};
    const showDossier=key=>{
      const items=rowsForDossier(key).sort((a,b)=>activityTs(b)-activityTs(a)),host=$('#incident-dossier');if(!items.length){host.innerHTML='';return}
      const current=items[0],plate=incidentPlate(current),house=incidentHouse(current),dossierTitle=groupByOwner?(key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[current.ID_Vivienda]?.Propietario||'Propietario actual sin nombre'):groupByHousing?(key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,dossierSubtitle=groupByOwner?`${new Set(items.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:groupByHousing?`${new Set(items.map(incidentPlate).filter(p=>p!=='SIN MATRÍCULA')).size} matrícula(s) vinculada(s)`:(house||'Sin vivienda asociada'),open=items.filter(r=>r.Estado!=='Cerrada'),closed=items.filter(r=>r.Estado==='Cerrada'),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(items.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],vehicleState=current.EstadoVehiculo||current.EstadoVehiculoOrigen||'';
      host.innerHTML=`<section class="card incident-dossier-detail"><div class="head"><div><div class="eyebrow">EXPEDIENTE</div><h2>${esc(dossierTitle)}</h2><div class="muted">${esc(dossierSubtitle)}${!groupByOwner&&!groupByHousing&&vehicleState?` · Estado del vehículo: ${esc(vehicleState)}`:''}</div></div><button type="button" class="secondary" id="incident-dossier-close">Cerrar expediente</button></div><div class="incident-dossier-metrics"><div><b>${open.length}</b><span>Abiertas</span></div><div><b>${attempts}</b><span>Intentos abiertos</span></div><div><b>${closed.length}</b><span>Resueltas</span></div><div><b>${relations.length}</b><span>Relacionados</span></div></div>${relations.length?`<div class="message incident-dossier-relations"><b>Vehículos relacionados:</b> ${relations.map(x=>`<span>${esc(x)}</span>`).join(' · ')}</div>`:''}<div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Incidencias abiertas</h3><span>${open.length}</span></div>${open.length?open.map(r=>dossierIncidentItem(r,false)).join(''):'<div class="empty compact-empty">No hay incidencias abiertas.</div>'}</div><div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Histórico resuelto</h3><span>${closed.length}</span></div>${closed.length?closed.slice(0,8).map(r=>dossierIncidentItem(r,true)).join(''):'<div class="empty compact-empty">No hay incidencias resueltas.</div>'}${closed.length>8?`<div class="subtle">Se muestran las 8 más recientes de ${closed.length}.</div>`:''}</div></section>`;
      $('#incident-dossier-close').onclick=()=>host.innerHTML='';document.querySelectorAll('.inc-dossier-incident').forEach(b=>b.onclick=()=>{const target=rows.find(r=>r.ID_Incidencia===b.dataset.id);if(target)detail(target)});host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    // F06.2: this does NOT create candidates or close incidents. SQL already
    // determines RegularizacionDisponible through incident_can_regularize.
    const renderRegularizationReview=()=>{
      if(!hasUiRole('ADMIN'))return;
      const status=$('#incident-regularization-status'),host=$('#incident-regularization-list');
      if(!status||!host)return;
      const active=String(state.cache.bootstrap?.settings?.IncidenciaPlazoPropuestaActiva)==='true';
      if(!active){
        status.textContent='Bandeja desactivada en Configuración → Identidad. Las reglas de cierre automático permanecen independientes.';
        host.innerHTML='';
        return;
      }
      const proposals=parkingVerifiedRegularizationProposals(rows);
      const unavailable=rows.some(r=>r.RegularizacionEstadoConsulta==='NO_DISPONIBLE');
      status.textContent=proposals.length+' propuesta(s) con evidencia acreditada en esta consulta.'+
        (unavailable?' Parte de la elegibilidad no pudo verificarse; esos casos están excluidos.':'')+
        ' Los avisos de plazo QR no constituyen una propuesta acreditada.';
      host.innerHTML=proposals.length
        ?'<div class="incident-review-items" style="display:grid;gap:.5rem">'+proposals.map(r=>
          '<div class="message" style="display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap">'+
          '<div><b>'+esc(incidentPlate(r))+'</b> · '+esc(incidentHouse(r))+
          '<div class="subtle">'+esc(r.RegularizacionMotivo||'Coincidencia validada por el backend')+'</div>'+
          '<div class="subtle">La evidencia no modifica el hecho original ni el puntaje hasta que se confirme un cierre.</div></div>'+
          '<button type="button" class="secondary inc-review-proposal" data-id="'+esc(r.ID_Incidencia)+'">Revisar expediente</button></div>'
        ).join('')+'</div>'
        :'<p class="muted">No hay expedientes con elegibilidad verificada para revisar.</p>';
      host.querySelectorAll('.inc-review-proposal').forEach(button=>button.onclick=()=>{
        // Reopen the existing details and the existing audited close action;
        // never call closeIncident directly from the proposal inbox.
        const row=rows.find(item=>item.ID_Incidencia===button.dataset.id);
        if(row&&parkingVerifiedRegularizationProposals([row]).length===1)detail(row);
      });
    };
    const renderSummary=()=>{const open=rows.filter(r=>r.Estado!=='Cerrada'),critical=open.filter(r=>String(r.Prioridad||'').toLowerCase()==='crítica'),vehicleKeys=new Set(open.map(incidentPlate).filter(x=>x!=='SIN MATRÍCULA')),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0);$('#inc-stat-open').textContent=open.length;$('#inc-stat-critical').textContent=critical.length;$('#inc-stat-vehicles').textContent=vehicleKeys.size;$('#inc-stat-attempts').textContent=attempts};
    const renderDossiers=list=>{
      const grouped=new Map();list.forEach(r=>{const key=dossierKey(r);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r)});
      const groups=[...grouped.entries()].map(([key,items])=>{const all=rowsForDossier(key),openAll=all.filter(r=>r.Estado!=='Cerrada'),latest=all.slice().sort((a,b)=>activityTs(b)-activityTs(a))[0]||items[0],rank=Math.max(0,...openAll.map(r=>priorityRank(r.Prioridad)));const score=(groupByOwner?!!currentIncidentOwner(latest):groupByHousing?!!latest.ID_Vivienda:false)?parkingScore(all,{rules:parkingComplianceActiveRules()}).score:null,openAttempts=[...new Map(openAll.map(r=>[r.ID_Incidencia,r])).values()].reduce((n,r)=>n+Math.max(1,Number(r.Intentos)||1),0);return {key,items,all,openAll,latest,rank,score,openAttempts}}).sort((a,b)=>!groupByOwner&&!groupByHousing?(b.openAttempts-a.openAttempts||b.all.length-a.all.length||activityTs(b.latest)-activityTs(a.latest)):(Number(a.score===null)-Number(b.score===null)||(a.score??0)-(b.score??0)||b.openAll.length-a.openAll.length||activityTs(b.latest)-activityTs(a.latest)));
      const pages=Math.max(1,Math.ceil(groups.length/PAGE_SIZE));page=Math.min(page,pages);const slice=groups.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`${groups.length} expediente${groups.length===1?'':'s'} · ${list.length} incidencia${list.length===1?'':'s'}`;
      $('#incident-dossier-list').innerHTML=slice.map(g=>{const plate=incidentPlate(g.latest),house=incidentHouse(g.latest),owner=g.key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[g.latest.ID_Vivienda]?.Propietario||'Propietario actual sin nombre',attempts=g.openAll.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(g.all.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],openTypes=[...new Set(g.openAll.map(r=>r.Tipo+(r.Situacion?` · ${r.Situacion}`:'')))],critical=g.openAll.some(r=>priorityRank(r.Prioridad)===4),last=lastActivity(g.latest),title=groupByOwner?owner:groupByHousing?(g.key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,subtitle=groupByOwner?`${new Set(g.all.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:house||'Sin vivienda asociada';return `<article class="card incident-dossier-card ${critical?'has-critical':''}"><div class="incident-dossier-card-main"><div class="incident-dossier-card-title"><div><b class="incident-dossier-plate">${esc(title)}</b><span class="subtle">${esc(subtitle)}</span></div><div class="incident-dossier-status">${critical?'<span class="incident-priority crítica">Crítica</span>':''}<span class="status ${g.openAll.length?'bad':''}">${g.openAll.length} abierta${g.openAll.length===1?'':'s'}</span></div></div><div class="incident-dossier-card-metrics"><span><b>${groupByOwner||groupByHousing?(g.score===null?'No evaluable':g.score+'/100'):g.openAttempts}</b> ${groupByOwner||groupByHousing?'índice de cumplimiento':'intentos abiertos'}</span><span><b>${attempts}</b> intentos abiertos</span><span><b>${relations.length}</b> relacionados</span><span>Última actividad <b>${esc(shortDateTime(last))}</b></span></div><div class="incident-dossier-tags">${openTypes.slice(0,3).map(x=>`<span>${esc(x)}</span>`).join('')}${openTypes.length>3?`<span>+${openTypes.length-3}</span>`:''}</div></div><div class="incident-dossier-card-action"><button type="button" class="secondary inc-open-dossier" data-key="${esc(g.key)}">Ver expediente</button></div></article>`}).join('')||'<div class="card empty">No hay expedientes que coincidan con los filtros.</div>';
      $('#incident-pager').innerHTML=pagerHtml('incident',page,groups.length);document.querySelectorAll('.inc-open-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const bulkSelection=new Set();
    const bulkEnabled=hasUiRole('ADMIN');
    const bulkButton=$('#incident-bulk-download');
    const collageButton=$('#incident-unregistered-collage');
    // Collage always includes every OPEN unregistered vehicle incident in this authorized community.
    // Existing table filters and bulk ZIP selection do not affect its contents.
    const collageCandidates=()=>rows.filter(row=>row.Tipo==='Matrícula no registrada'&&row.Estado==='Abierta'&&unregisteredCollageItems([row]).length>0);
    const bulkSelectedRows=()=>rows.filter(r=>bulkSelection.has(String(r.ID_Incidencia)));
    function updateBulkControls(filteredRows){
      if(!bulkEnabled||!bulkButton)return;
      const available=new Set(filteredRows.map(r=>String(r.ID_Incidencia)));
      const count=[...bulkSelection].filter(id=>available.has(id)).length;
      bulkButton.textContent=`Descargar ZIP (${count})`;
      bulkButton.disabled=!count;
      if(collageButton){
        const eligible=collageCandidates();
        collageButton.disabled=!eligible.length;
        collageButton.textContent='Descargar collage ('+eligible.length+')';
      }
      const selectedVisible=$('#incident-select-visible');
      if(selectedVisible){
        const pageIds=filteredRows.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(r=>String(r.ID_Incidencia));
        selectedVisible.checked=!!pageIds.length&&pageIds.every(id=>bulkSelection.has(id));
        selectedVisible.indeterminate=pageIds.some(id=>bulkSelection.has(id))&&!selectedVisible.checked;
      }
    }
    const selectAllFiltered=$('#incident-bulk-select-filtered');
    if(selectAllFiltered)selectAllFiltered.onclick=()=>{
      const available=filtered();
      available.forEach(row=>bulkSelection.add(String(row.ID_Incidencia)));
      render();
    };
    const clearBulk=$('#incident-bulk-clear');
    if(clearBulk)clearBulk.onclick=()=>{bulkSelection.clear();render()};
    // Preview all open unregistered vehicle incidents, regardless of UI filters or ZIP selection.
    if(collageButton)collageButton.onclick=async()=>{
      if(!bulkEnabled)return;
      const source=collageCandidates();
      const items=unregisteredCollageItems(source);
      if(!items.length){toast('No hay fotografías de incidencias abiertas de vehículos no registrados.',true);return}
      const existing=document.getElementById('incident-collage-preview');
      if(existing)existing.remove();
      const overlay=document.createElement('div');
      overlay.id='incident-collage-preview';
      overlay.setAttribute('role','dialog');
      overlay.setAttribute('aria-modal','true');
      overlay.setAttribute('aria-label','Previsualizar collage de vehículos no registrados');
      overlay.style.cssText='position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';
      overlay.innerHTML=`<section class="card" style="width:min(780px,100%);max-height:90vh;overflow:auto;padding:1rem" role="document">
        <h2>Previsualizar collage</h2>
        <p>${source.length} incidencias · ${new Set(items.map(item=>item.plate)).size} matrículas · ${items.length} fotografías</p>
        <p class="muted">Incluye todas las incidencias abiertas de tipo «Matrícula no registrada» con fotografías, independientemente de los filtros de la tabla.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.75rem;max-height:48vh;overflow:auto">
          ${items.map(item=>`<figure style="margin:0"><img src="${esc(item.url)}" alt="Evidencia ${esc(item.plate)}" loading="lazy" style="width:100%;height:130px;object-fit:contain"><figcaption>${esc(item.plate)} · ${esc(String(item.date).slice(0,10))} · INC ${esc(String(item.incidentId).slice(0,8))}</figcaption></figure>`).join('')}
        </div>
        <div class="actions" style="margin-top:1rem">
          <button type="button" id="incident-collage-confirm">Descargar PDF</button>
          <button type="button" class="secondary" id="incident-collage-cancel">Cancelar</button>
        </div></section>`;
      document.body.appendChild(overlay);
      const previouslyFocused=document.activeElement;
      const close=()=>{overlay.remove();previouslyFocused?.focus?.()};
      const cancel=overlay.querySelector('#incident-collage-cancel');
      cancel.onclick=close;
      overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
      overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close()}});
      const confirmDownload=overlay.querySelector('#incident-collage-confirm');
      confirmDownload.focus();
      confirmDownload.onclick=async()=>{
        confirmDownload.disabled=true;cancel.disabled=true;
        try{
          const result=await downloadUnregisteredCollage(source,(done,total)=>{
            confirmDownload.textContent='Preparando '+done+'/'+total;
          });
          close();
          toast('Collage descargado: '+result.photos+' fotografías de '+result.vehicles+' matrículas.');
        }catch(error){
          toast(error.message||'No se pudo generar el collage.',true);
          confirmDownload.textContent='Reintentar descarga';
          confirmDownload.disabled=false;cancel.disabled=false;
        }
      };
    };
    if(bulkButton)bulkButton.onclick=async()=>{
      const eligible=new Set(filtered().map(r=>String(r.ID_Incidencia)));
      const selection=bulkSelectedRows().filter(r=>eligible.has(String(r.ID_Incidencia)));
      if(!selection.length)return;
      if(!confirm(`¿Descargar ${selection.length} informes seleccionados en un ZIP?`))return;
      bulkButton.disabled=true;
      try{
        const result=await incidentBulkPdfZip(selection,incidentHouse,(n,total)=>{bulkButton.textContent=`Preparando ${n}/${total}…`});
        saveIncidentBulkZip(result.blob);
        toast(`ZIP preparado: ${result.added} informes; ${result.failed.length} no disponibles.`,!!result.failed.length);
      }catch(error){toast(error.message||'No se pudo descargar el ZIP.',true)}
      finally{updateBulkControls(filtered())}
    };
    const renderList=list=>{
      const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));page=Math.min(page,pages);const slice=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`Mostrando ${slice.length?((page-1)*PAGE_SIZE+1):0}–${Math.min(page*PAGE_SIZE,list.length)} de ${list.length}`;
      $('#incident-body').innerHTML=slice.map(r=>{const plate=incidentPlate(r),house=incidentHouse(r);return `<tr>${bulkEnabled?`<td data-label="Seleccionar"><input type="checkbox" class="incident-bulk-check" data-id="${esc(r.ID_Incidencia)}" ${bulkSelection.has(String(r.ID_Incidencia))?'checked':''} aria-label="Seleccionar incidencia ${esc(r.ID_Incidencia)}"></td>`:''}<td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Último QR">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimoQR?esc(shortDateTime(r.UltimoQR)):'—'}</td><td data-label="Última búsqueda">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimaBusquedaMatricula?esc(shortDateTime(r.UltimaBusquedaMatricula)):'—'}</td><td data-label="Matrícula"><b>${esc(plate)}</b></td><td data-label="Vivienda">${esc(house)}</td><td data-label="Incidencia"><b>${esc(r.Tipo)}</b>${r.Situacion?`<div class="subtle">Situación: ${esc(r.Situacion)}</div>`:''}${r.Causa?`<div class="subtle">Causa: ${esc(r.Causa)}</div>`:''}</td><td data-label="Prioridad"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span></td><td data-label="Intentos"><b>${esc(r.Intentos||1)}</b>${r.UltimoSeguimiento?`<span class="subtle">${esc(shortDateTime(r.UltimoSeguimiento))}</span>`:''}</td><td data-label="Estado"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span></td><td data-label="Acciones">${actionMenuHtml(`<button class="secondary inc-view" data-id="${esc(r.ID_Incidencia)}">Ver</button><button class="secondary inc-row-dossier" data-key="${esc(dossierKey(r))}">Expediente</button>`)}</td></tr>`}).join('');$('#incident-empty').classList.toggle('hide',!!list.length);$('#incident-pager').innerHTML=pagerHtml('incident',page,list.length);document.querySelectorAll('.inc-view').forEach(b=>b.onclick=()=>detail(rows.find(r=>r.ID_Incidencia===b.dataset.id)));document.querySelectorAll('.inc-row-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));if(bulkEnabled){document.querySelectorAll('.incident-bulk-check').forEach(b=>b.onchange=()=>{b.checked?bulkSelection.add(b.dataset.id):bulkSelection.delete(b.dataset.id);updateBulkControls(list)});const selectVisible=$('#incident-select-visible');if(selectVisible)selectVisible.onchange=()=>{const pageRows=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);pageRows.forEach(row=>selectVisible.checked?bulkSelection.add(String(row.ID_Incidencia)):bulkSelection.delete(String(row.ID_Incidencia)));renderList(list)}}updateBulkControls(list);const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const render=()=>{renderRegularizationReview();const list=filtered();state.cache.incidentsFiltered=list;const eligible=new Set(list.map(r=>String(r.ID_Incidencia)));for(const id of bulkSelection)if(!eligible.has(id))bulkSelection.delete(id);renderSummary();const dossiers=viewMode==='dossiers';$('#incident-dossier-list').classList.toggle('hide',!dossiers);$('#incident-flat-list').classList.toggle('hide',dossiers);$('#incident-view-dossiers').classList.toggle('active',dossiers&&!groupByHousing&&!groupByOwner);$('#incident-view-housing').classList.toggle('active',dossiers&&groupByHousing);$('#incident-view-owner').classList.toggle('active',dossiers&&groupByOwner);$('#incident-view-list').classList.toggle('active',!dossiers);if(dossiers)renderDossiers(list);else renderList(list);updateBulkControls(list)};
    // Load historical reports from parking_weekly_reports table
    async function loadHistoricalReports() {
      try {
        const response = await call('listWeeklyReports');
        const reports = Array.isArray(response) ? response : (response?.reports || []);
        const select = $('#incident-report-history');
        if (!select) return;
        // Keep the first option (placeholder)
        select.innerHTML = '<option value="">— Informes guardados —</option>';
        for (const r of reports) {
          if (r.state === 'ready' && r.period_start && r.period_end) {
            const opt = document.createElement('option');
            opt.value = r.period_start;
            opt.dataset.periodEnd = r.period_end;
            opt.textContent = `${r.period_start} → ${r.period_end} (${r.generated_at ? parkingMadridDateOnly(r.generated_at).split('-').reverse().join('/') : 'sin fecha'})`;
            select.appendChild(opt);
          }
        }
      } catch (e) {
        // Una consulta iniciada en una sesión anterior no debe reabrir ni
        // contaminar la pantalla de login tras SIGNED_OUT.
        if(state.authClosing||!state.token||!$('#incident-report-history'))return;
        console.error('Failed to load historical reports:', e);
      }
    }

    // Initial load of historical reports
    if (hasUiRole('ADMIN')) loadHistoricalReports();

    const currentWeeklyButton=$('#incident-weekly-current-download');
    if(currentWeeklyButton)currentWeeklyButton.onclick=async()=>{
      busy(currentWeeklyButton,true);
      try{
        const result=await call('downloadCurrentWeeklyReport');
        const period=currentWeekMadrid();
        if(!(result?.blob instanceof Blob)||!result.blob.size)throw new Error('Excel provisional vacío.');
        const sunday=new Date(Date.parse(period.end+'T12:00:00Z')-86400000).toISOString().slice(0,10);
        const objectUrl=URL.createObjectURL(result.blob);
        try{
          const anchor=document.createElement('a');
          anchor.href=objectUrl;
          anchor.download=`Informe_Incidencias_PROVISIONAL_${period.start}_al_${sunday}.xlsx`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        }finally{
          setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
        }
        toast('Excel provisional de la semana vigente descargado.');
      }catch(e){toast(e.message||'No se pudo descargar la semana vigente.',true)}
      finally{busy(currentWeeklyButton,false)}
    };
    const reportButton=$('#incident-weekly-report');
    if(reportButton)reportButton.onclick=async()=>{busy(reportButton);try{
      const result=await call('weeklyManualReport');
      const period = result.period || result.report?.period;
      if (period) {
        // Update date inputs with the returned period
        $('#incident-report-period').value = period.start;
        $('#incident-report-period-end').value = period.end;
        // Solo un informe realmente disponible permite descarga.
        const reportReady=result.report?.status === 'ready' || result.report?.status === 'already_ready';
        $('#incident-download-weekly-report').disabled = !reportReady;
        if(weeklyVersionButton)weeklyVersionButton.disabled = !reportReady;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled = !reportReady;
        // Refresh historical reports list
        loadHistoricalReports();
      }
      toast(result.report?.status==='already_ready'?'Informe semanal ya generado.':'Informe semanal Excel generado. Descárgalo desde el informe disponible.');
    }catch(e){toast(e.message||'No se pudo generar el informe.',true)}
    finally{busy(reportButton,false)}};

    const historySelect=$('#incident-report-history');
    if(historySelect)historySelect.onchange=()=>{
      const opt = historySelect.options[historySelect.selectedIndex];
      if (opt && opt.value) {
        $('#incident-report-period').value = opt.value;
        $('#incident-report-period-end').value = opt.dataset.periodEnd || '';
        $('#incident-download-weekly-report').disabled = false;
        if(weeklyVersionButton)weeklyVersionButton.disabled=false;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=false;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      } else {
        $('#incident-download-weekly-report').disabled = true;
        if(weeklyVersionButton)weeklyVersionButton.disabled=true;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=true;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      }
    };


    // These operations are available only for an already saved historical week.
    const weeklyVersionButton=$('#incident-weekly-versions');
    const weeklyRegenerateButton=$('#incident-weekly-regenerate');
    const weeklyVersionsSelect=$('#incident-weekly-version-list');
    const weeklyVersionPanel=$('#incident-weekly-version-controls');
    const weeklyPeriod=()=>({period_start:$('#incident-report-period')?.value||'',
      period_end:$('#incident-report-period-end')?.value||''});
    const reloadWeeklyVersions=async()=>{
      const period=weeklyPeriod();
      if(!period.period_start||!period.period_end)return;
      const response=await call('listWeeklyReportVersions',period);
      if(!weeklyVersionsSelect||!weeklyVersionPanel)return;
      weeklyVersionsSelect.innerHTML='';
      for(const version of [{id:'original',generated_at:'',active:response.original?.active},...(response.versions||[])]){
        const option=document.createElement('option');
        option.value=version.id;
        option.textContent=(version.id==='original'?'Original':parkingMadridDateTime(version.generated_at)||version.id)+(version.active?' · ACTIVA':'');
        weeklyVersionsSelect.appendChild(option);
      }
      weeklyVersionPanel.hidden=false;
    };
    if(weeklyVersionButton)weeklyVersionButton.onclick=async()=>{
      busy(weeklyVersionButton,true);
      try{await reloadWeeklyVersions()}catch(e){toast(e.message||'No se pudieron consultar las versiones.',true)}
      finally{busy(weeklyVersionButton,false)}
    };
    if(weeklyRegenerateButton)weeklyRegenerateButton.onclick=async()=>{
      if(!confirm('Se generará una nueva versión del Excel, conservando la original. ¿Continuar?'))return;
      busy(weeklyRegenerateButton,true);
      try{
        const out=await call('regenerateWeeklyReport',weeklyPeriod());
        toast(out.status==='regenerated'?'Nueva versión generada.':'Informe sin cambios.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo regenerar el Excel.',true)}
      finally{busy(weeklyRegenerateButton,false)}
    };
    const weeklyRestoreButton=$('#incident-weekly-restore');
    if(weeklyRestoreButton)weeklyRestoreButton.onclick=async()=>{
      const version_id=weeklyVersionsSelect?.value;
      if(!version_id||!confirm('Esta versión pasará a ser la activa. Se conservarán las demás. ¿Restaurar?'))return;
      busy(weeklyRestoreButton,true);
      try{
        const out=await call('restoreWeeklyReport',{...weeklyPeriod(),version_id});
        toast(out.status==='already_active'?'Esta versión ya estaba activa.':'Versión restaurada.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo restaurar la versión.',true)}
      finally{busy(weeklyRestoreButton,false)}
    };

    const downloadReportButton=$('#incident-download-weekly-report');
    if(downloadReportButton)downloadReportButton.onclick=async()=>{
      const periodStart = $('#incident-report-period').value;
      const periodEnd = $('#incident-report-period-end').value;
      if (!periodStart || !periodEnd) {
        toast('Selecciona un periodo válido.', true);
        return;
      }
      try{
        const result=await call('downloadWeeklyReport',{period_start:periodStart,period_end:periodEnd});
        if(result?.url){
          // The signed Storage URL has a generic object name (informe.xlsx for
          // versions). Fetch it as a Blob to control the browser download name.
          const response=await fetch(result.url,{cache:'no-store'});
          if(!response.ok)throw new Error('No se pudo recuperar el Excel semanal.');
          const blob=await response.blob();
          if(!blob.size)throw new Error('El Excel semanal está vacío.');
          const [y,m,d]=periodEnd.split('-').map(Number);
          const inclusiveEnd=new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
          const filename=`Informe_Incidencias_${periodStart}_al_${inclusiveEnd}.xlsx`;
          const objectUrl=URL.createObjectURL(blob);
          try{
            const anchor=document.createElement('a');
            anchor.href=objectUrl;
            anchor.download=filename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
          }finally{
            setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
          }
          toast('Excel semanal descargado.');
        }else{
          toast('No se encontró el informe para el periodo seleccionado.',true);
        }
      }catch(e){toast(e.message||'No se pudo descargar el informe.',true)}
    };
    const incidentExportRows=()=> (state.cache.incidentsFiltered||filtered()).map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[
      key,/^(FechaHora|FechaCierre|UltimoSeguimiento|UltimoQR|UltimaBusquedaMatricula|FechaResolucion)$/.test(key)&&value?parkingMadridDateTime(value):value
    ])));
    $('#incidents-export-xlsx').onclick=()=>downloadXlsx(`incidencias_${parkingMadridDateOnly(new Date())}.xlsx`,incidentExportRows(),null,'Incidencias').catch(err);
    $('#incidents-export-csv').onclick=()=>downloadCsv(`incidencias_${parkingMadridDateOnly(new Date())}.csv`,incidentExportRows());
    const clearForSummary=navPreset?.resetFilters===true;$('#incident-search').value=clearForSummary?'':(navPreset?.search||ui.q||'');$('#incident-state').value=clearForSummary?'':(navPreset?.status!==undefined?navPreset.status:(ui.status===undefined?'Abierta':ui.status));$('#incident-priority').value=clearForSummary?'':(ui.priority||'');$('#incident-type').value=clearForSummary?'':(ui.type||'');$('#incident-origin').value=clearForSummary?'':(ui.origin||'');$('#incident-period').value=clearForSummary?(navPreset.period||'30'):(ui.period||'');$('#incident-from').value=clearForSummary?'':(ui.from||'');$('#incident-to').value=clearForSummary?'':(ui.to||'');bindPeriodVisibility('incident');
    const reset=()=>{page=1;$('#incident-dossier').innerHTML='';render()};$('#incident-search').oninput=reset;['incident-state','incident-priority','incident-type','incident-origin','incident-period','incident-from','incident-to'].forEach(id=>$("#"+id).onchange=reset);
    $('#incident-view-dossiers').onclick=()=>{groupByHousing=false;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-housing').onclick=()=>{groupByHousing=true;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-owner').onclick=()=>{groupByHousing=false;groupByOwner=true;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-list').onclick=()=>{viewMode='list';page=1;$('#incident-dossier').innerHTML='';render()};
    document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;page=1;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});
    render();if(focusId){const target=rows.find(r=>r.ID_Incidencia===focusId);if(target){
      showDossier(dossierKey(target));detail(target);
      if(consumeIncidentPdfDeepLink(target.ID_Incidencia)){
        try{await openIncidentPdfForRow(target,recordHousingLabel(target,housingMap[target.ID_Vivienda]));}
        catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
      }
    }}
  }catch(e){err(e)}
}

function incidentTypeFromStatus(status){const map={'MATRICULA NO REGISTRADA':'Matrícula no registrada','QR REVOCADO':'Acceso no autorizado','NO AUTORIZADO':'Acceso no autorizado','MATRICULA TEMPORAL NO VIGENTE':'Acceso no autorizado','MATRICULA HABITUAL NO VIGENTE':'Acceso no autorizado','VEHICULO DESASIGNADO':'Acceso no autorizado','VEHICULO INACTIVO':'Acceso no autorizado','VEHICULO SUSPENDIDO':'Acceso no autorizado','VEHICULO DE BAJA':'Acceso no autorizado'};return map[status]||''}
function incidentSituationFromStatus(status){const map={'MATRICULA NO REGISTRADA':'Matrícula no registrada','QR REVOCADO':'QR revocado','NO AUTORIZADO':'Otra condición de autorización','MATRICULA TEMPORAL NO VIGENTE':'Matrícula no vigente','MATRICULA HABITUAL NO VIGENTE':'Matrícula no vigente','VEHICULO DESASIGNADO':'Vehículo desasignado','VEHICULO INACTIVO':'Vehículo desasignado','VEHICULO SUSPENDIDO':'Vehículo suspendido','VEHICULO DE BAJA':'Vehículo de baja'};return map[status]||''}
function incidentSituationOptionsClient(type){const map={'Acceso no autorizado':['Vehículo suspendido','Vehículo de baja','QR revocado','Matrícula no vigente','Otra condición de autorización'],'QR no disponible':['QR no presentado','QR ilegible'],'Uso indebido':['Cesión de QR','Uso de QR ajeno'],'Vehículo inmovilizado / posible abandono':['Posible abandono','Vehículo inmovilizado','Avería prolongada'],'Estacionamiento o ubicación indebida':['Bloquea acceso / vías','Moto fuera de zona autorizada','Plaza incorrecta','Zona común'],'Fuga / pérdida de líquidos':['Aceite','Refrigerante','Combustible','Otro líquido']};return map[type]||[]}
/* ROOT correction suggestions reuse known categories plus historic values.
 * A choice remains unchanged unless ROOT explicitly confirms a correction. */
function incidentCauseOptionsClient(type){
  const map={
    'Matrícula no registrada':['Matrícula no registrada','Vehículo observado usando QR ajeno'],
    'Acceso no autorizado':['Vehículo desasignado','Vehículo suspendido','Vehículo de baja','QR revocado',
      'Matrícula temporal no vigente','Matrícula habitual no vigente','No autorizado',
      'Vehículo o vivienda no activa','Vehículo sin slot autorizado'],
    'QR no presentado':['Identificación realizada por matrícula'],
    'QR no corresponde con matrícula':['Se utilizó el QR de otro vehículo del mismo propietario'],
    'Uso indebido':['QR utilizado por otro vehículo','QR perteneciente a otro propietario']
  };
  return map[type]||[];
}
function incidentRootCorrectionOptionsClient(type,field,records=[],current=''){
  const property=field==='Situation'?'Situacion':'Causa';
  const defined=field==='Situation'?incidentSituationOptionsClient(type):incidentCauseOptionsClient(type);
  const historical=(records||[]).filter(row=>row.Tipo===type).map(row=>row[property]);
  return [...new Set([...defined,...historical,current].map(x=>String(x||'').trim()).filter(Boolean))];
}
function incidentTypesForContext(p){
  const observational=['Vehículo inmovilizado / posible abandono','Estacionamiento o ubicación indebida','Fuga / pérdida de líquidos'],v=p.vehicle||{},status=p.status||'',source=p.source||'Manual',contextual=incidentTypeFromStatus(status);
  if(source==='Manual'&&!status)return ['Otro',...observational];
  if(source==='QR'&&v.ID_Vehiculo&&v.Tipo!=='Moto'){
    const out=[];
    if(contextual)out.push(contextual);
    out.push('QR no disponible','QR no corresponde con matrícula','Uso indebido',...observational,'Otro');
    return [...new Set(out)];
  }
  if(contextual)return contextual==='Matrícula no registrada'?[contextual,...observational,'Otro']:[contextual];
  if(status==='AUTORIZADO'&&v.Tipo==='Moto')return observational;
  if(status==='AUTORIZADO'&&source==='MATRICULA'){
    const out=[];if(v.ID_Vehiculo&&v.QR_Estado==='Activo')out.push('QR no disponible');return [...out,...observational,'Otro'];
  }
  return [...observational,'Otro'];
}
function incidentScenarioHelp(type){const map={'Matrícula no registrada':'La matrícula consultada no existe en el sistema.','Acceso no autorizado':'Agrupa vehículo suspendido, de baja, QR revocado u otra condición que impide el acceso.','QR no presentado':'Categoría histórica: el vehículo tiene QR activo y fue identificado por matrícula.','QR no disponible':'El QR no se presentó o no se pudo leer; selecciona la situación correspondiente.','QR no corresponde con matrícula':'Compara el vehículo del QR con la matrícula realmente observada. Si son de distinto propietario, el sistema crea las incidencias vinculadas que correspondan.','Uso indebido':'Si el QR es de otro propietario se crean Cesión de QR + Uso de QR ajeno. Si el vehículo observado no está autorizado, Acceso no autorizado se registra además como un evento independiente.','Vehículo inmovilizado / posible abandono':'Permite registrar ITV vencida y fuga/pérdida de líquidos como datos adicionales.','Estacionamiento o ubicación indebida':'Bloqueo de acceso/vías, moto fuera de zona, plaza incorrecta o zona común.','Fuga / pérdida de líquidos':'Puede registrarse aunque el vehículo esté autorizado y operativo.','Otro':'Última opción cuando el caso no encaja en los tipos anteriores.'};return map[type]||''}
function normalizePlateClient(v){return String(v||'').replace(/[\s-]/g,'').toUpperCase()}
function incidentForm(prefill=state.scanResult){
  const p=prefill||{},v=p.vehicle||{},origin=p.source||'Manual',status=p.status||(origin==='Manual'?'Registro manual':''),host=state.view==='control'?$('#control-body'):$('#incident-editor'),allowedTypes=incidentTypesForContext(Object.assign({},p,{source:origin,status:status})),fixedType=origin==='QR'||status==='MATRICULA NO REGISTRADA'?'':incidentTypeFromStatus(status),suggested=fixedType||allowedTypes[0]||'Otro',basePlate=p.query||p.currentPlate||v.MatriculaHabitual||'',authorizedPlate=origin==='QR'?(p.currentPlate||v.MatriculaHabitual||''):'';
  host.innerHTML=`<form class="card form incident-create-form" id="incident-form"><h2 class="wide">Registrar incidencia</h2><div class="field"><label>Matrícula observada</label><input name="MatriculaObservada" id="incident-observed-plate" value="${esc(basePlate)}" required></div><div class="field"><label>Situación detectada por Control</label><input value="${esc(status||'Registro manual')}" disabled></div><div class="field"><label>Tipo</label>${fixedType?`<input value="${esc(fixedType)}" disabled><input type="hidden" name="Tipo" id="incident-create-type" value="${esc(fixedType)}">`:`<select name="Tipo" id="incident-create-type">${allowedTypes.map(x=>`<option ${x===suggested?'selected':''}>${esc(x)}</option>`).join('')}</select>`}</div><div class="field hide" id="incident-authorized-field"><label>Matrícula asociada al QR</label><input name="MatriculaAutorizada" id="incident-authorized-plate" value="${esc(authorizedPlate)}" ${origin==='QR'?'readonly':''}></div><div class="field hide" id="incident-situation-field"><label>Situación</label><select name="Situacion" id="incident-situation"></select></div><div class="field hide" id="incident-itv-field"><label>ITV vencida</label><select name="ITV_Vencida"><option>No verificado</option><option>Sí</option><option>No</option></select></div><div class="field hide" id="incident-leak-field"><label>Fuga / pérdida de líquidos</label><select name="FugaLiquidos"><option>No</option><option>Sí</option></select></div><div class="message wide" id="incident-scenario-help"></div><div class="field wide"><label>Observación (opcional)</label><textarea name="Descripcion" placeholder="Describe lo observado..."></textarea></div><div class="field wide"><label>Fotos / evidencias * <span class="muted">(máx. 5)</span></label><div class="actions"><label class="btn secondary" for="incident-camera">Sacar foto</label><label class="btn secondary" for="photo">Elegir de galería</label></div><input id="incident-camera" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Sacar foto"><input id="photo" type="file" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Elegir de galería"><span class="subtle">Puedes sacar varias fotos seguidas. Se acumulan hasta 5 fotografías y puedes quitar cualquiera antes de registrar.</span><div id="incident-photo-status" class="subtle" role="status" aria-live="polite"></div><div id="incident-photo-preview" class="incident-photo-preview" style="display:flex;flex-wrap:wrap;gap:12px" aria-label="Fotos seleccionadas"></div></div><input type="hidden" name="Foto"><input type="hidden" name="FotosJson"><input type="hidden" name="EstadoOrigen" value="${esc(status)}"><input type="hidden" name="OrigenControl" value="${esc(origin)}"><div class="wide actions"><button type="submit">REGISTRAR INCIDENCIA</button><button type="button" class="secondary" id="cancel-inc">Cancelar</button></div></form>`;
  const typeSel=$('#incident-create-type'),authorized=$('#incident-authorized-field'),authorizedInput=$('#incident-authorized-plate'),observed=$('#incident-observed-plate'),situationBox=$('#incident-situation-field'),situationSel=$('#incident-situation'),itv=$('#incident-itv-field'),leak=$('#incident-leak-field'),help=$('#incident-scenario-help');
  const refresh=()=>{const t=typeSel.value,opts=incidentSituationOptionsClient(t),defaultSituation=t==='Acceso no autorizado'?incidentSituationFromStatus(status):'',qrPair=origin==='QR'&&['QR no corresponde con matrícula','Uso indebido'].includes(t);authorized.classList.toggle('hide',!qrPair);if(qrPair&&normalizePlateClient(observed.value)===normalizePlateClient(authorizedInput.value))observed.value='';if(origin==='QR'&&!qrPair&&!observed.value)observed.value=basePlate;situationBox.classList.toggle('hide',!opts.length);situationSel.innerHTML=opts.map(x=>`<option ${x===defaultSituation?'selected':''}>${esc(x)}</option>`).join('');itv.classList.toggle('hide',t!=='Vehículo inmovilizado / posible abandono');leak.classList.toggle('hide',t!=='Vehículo inmovilizado / posible abandono');help.textContent=incidentScenarioHelp(t)};
  if(typeSel.tagName==='SELECT')typeSel.onchange=refresh;refresh();
  $('#cancel-inc').onclick=()=>state.view==='control'?control():incidents();
  const incidentPhotos=[];
  let incidentPhotoUploading=false;
  const photoInputs=[$('#incident-camera'),$('#photo')];
  const photoStatus=$('#incident-photo-status');
  const photoPreview=$('#incident-photo-preview');
  const photoSubmit=$('#incident-form button[type=submit]');
  const photoKey=file=>[file.name,file.size,file.lastModified].join(':');
  function refreshIncidentPhotos(){
    const urls=incidentPhotos.map(photo=>photo.url);
    $('#incident-form [name=Foto]').value=urls[0]||'';
    $('#incident-form [name=FotosJson]').value=JSON.stringify(urls);
    photoPreview.innerHTML=incidentPhotos.map((photo,index)=>`<div class="incident-photo-item" style="width:118px;max-width:100%;display:flex;flex-direction:column;gap:5px"><img src="${esc(photo.preview)}" alt="Foto ${index+1}" style="width:118px;height:96px;object-fit:cover;border-radius:6px"><button type="button" class="secondary compact incident-photo-remove" data-index="${index}" aria-label="Quitar foto ${index+1}">Quitar</button></div>`).join('');
    photoStatus.textContent=incidentPhotoUploading?'Subiendo fotografías…':`${urls.length} de 5 fotografías listas para registrar.`;
    photoInputs.forEach(input=>{input.disabled=incidentPhotoUploading||urls.length>=5});
  }
  photoPreview.addEventListener('click',event=>{
    const button=event.target.closest('.incident-photo-remove');
    if(!button||incidentPhotoUploading)return;
    const index=Number(button.dataset.index);
    if(!Number.isInteger(index)||index<0||index>=incidentPhotos.length)return;
    incidentPhotos.splice(index,1);
    refreshIncidentPhotos();
  });
  async function addIncidentPhotos(event){
    const input=event.target;
    const selected=[...(input.files||[])];
    input.value=''; // Allow selecting/capturing the same filename again.
    if(!selected.length||incidentPhotoUploading)return;
    const pending=selected.filter(file=>!incidentPhotos.some(photo=>photo.key===photoKey(file)));
    if(!pending.length){toast('Las fotografías seleccionadas ya están añadidas.');return}
    if(incidentPhotos.length+pending.length>5){
      toast('Puedes adjuntar un máximo de 5 fotografías.',true);
      return;
    }
    if(pending.some(file=>file.size>12*1024*1024||!file.type.startsWith('image/'))){
      toast('Cada foto debe ser una imagen de 12 MB como máximo.',true);
      return;
    }
    incidentPhotoUploading=true;
    busy(photoSubmit);
    refreshIncidentPhotos();
    try{
      for(const file of pending){
        const preview=await optimizedImageData(file);
        const result=await call('uploadPhoto',{dataUrl:preview});
        if(!result?.url)throw new Error('No se pudo guardar la fotografía.');
        incidentPhotos.push({url:result.url,preview,key:photoKey(file)});
        photoStatus.textContent=`Subiendo ${incidentPhotos.length} de 5 fotografías…`;
      }
    }catch(error){
      // Never discard earlier successful uploads when a later capture fails.
      err(error);
    }finally{
      incidentPhotoUploading=false;
      busy(photoSubmit,false);
      refreshIncidentPhotos();
    }
  }
  photoInputs.forEach(input=>input.onchange=addIncidentPhotos);
  refreshIncidentPhotos();
  $('#incident-form').onsubmit=async e=>{e.preventDefault();if(incidentPhotoUploading){toast('Termina de subir las fotografías antes de registrar.',true);return}const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));try{data.Fotos=JSON.parse(data.FotosJson||'[]')}catch(_){data.Fotos=[]}delete data.FotosJson;if(!data.Fotos.length){toast('Debes adjuntar al menos una fotografía antes de registrar la incidencia.',true);busy(b,false);return}data.Foto=data.Fotos[0];if(origin==='QR'&&['QR no corresponde con matrícula','Uso indebido'].includes(data.Tipo)){if(!normalizePlateClient(data.MatriculaObservada)){toast('Indica la matrícula realmente observada.',true);busy(b,false);return}if(normalizePlateClient(data.MatriculaObservada)===normalizePlateClient(data.MatriculaAutorizada)){toast('La matrícula observada debe ser distinta de la asociada al QR.',true);busy(b,false);return}}Object.assign(data,{ID_Vivienda:v.ID_Vivienda||'',ID_Vehiculo:v.ID_Vehiculo||''});try{const out=await call('saveIncident',data);if(out.mode==='BLOCKED'){toast(out.message||'Ya existe una incidencia equivalente hoy.',true);busy(b,false);return}if(out.mode==='FOLLOWUP_REQUIRED'){const refs=(out.existing||[]).map(x=>`${x.ID_Incidencia} · ${x.Tipo}${x.Situacion?' · '+x.Situacion:''}`).join('\n');if(!confirm(`Ya existe una incidencia abierta equivalente:\n\n${refs}\n\n¿Registrar el intento de hoy como seguimiento?`)){busy(b,false);return}await call('saveIncidentFollowup',Object.assign({},data,{ids:out.existingIds,Observacion: data.Descripcion || ''}));toast('Seguimiento diario registrado.');state.scanResult=null;state.view==='control'?control():incidents(out.existingIds[0]);return}const count=(out.IDs||[]).length;const linked=(out.created||[]).map(x=>x.Tipo+(x.Situacion?` · ${x.Situacion}`:'')).join(' / ');toast(count>1?`${count} incidencias vinculadas registradas${linked?`: ${linked}`:''}.`:`Incidencia ${out.ID_Incidencia} registrada.`);state.scanResult=null;state.view==='control'?control():incidents(out.ID_Incidencia)}catch(x){toast(x.message,true);busy(b,false)}};
  host.scrollIntoView({behavior:'smooth'});
}
function fileData(file){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
async function optimizedImageData(file){try{const bitmap=await createImageBitmap(file),scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);if(bitmap.close)bitmap.close();return canvas.toDataURL('image/jpeg',.82)}catch(e){return fileData(file)}}


/* PRE/PRO shared incident presentation copied from PRE for owner-only route.
 * ADMIN/CONTROL continue to use original PRO incidents().
 * Owner rows are fetched only through ownerData(), never through listIncidentsPayload(). */
async function ownerSharedIncidents(openId='',options={owner:true}){
  try{
    // One screen, two data contracts: owner mode never loads global ADMIN rows.
    const ownerMode=options?.owner===true;
    if(ownerMode&&activeUiRole()!=='PROPIETARIO')throw new Error('Vista de propietario no autorizada.');
    const ownerPreset=ownerMode&&state.cache.ownerNavPreset?.view==='ownerIncidents'?state.cache.ownerNavPreset:null;
    const navPreset=ownerMode
      ? (ownerPreset?{search:ownerPreset.plate||ownerPreset.incidentId||'',status:ownerPreset.filter==='open'?'Abierta':undefined}:null)
      : (state.cache.incidentPreset||null);
    const focusId=openId||(ownerMode?ownerPreset?.incidentId:state.cache.incidentFocus)||'';
    if(ownerMode)delete state.cache.ownerNavPreset;
    else{delete state.cache.incidentFocus;delete state.cache.incidentPreset;}
    const [response,scoreHousing]=ownerMode
      ? await ownerData().then(({incs,hs})=>[incs,hs])
      : await Promise.all([call('listIncidentsPayload'),call('listHousing')]);
    if(!ownerMode)state.cache.formOptions={...(state.cache.formOptions||{}),housing:scoreHousing||[]};
    const rows=Array.isArray(response)?response:(Array.isArray(response?.rows)?response.rows:[]);
    if(!Array.isArray(rows))throw new Error('Respuesta inválida al cargar incidencias.');
    if(!ownerMode){
      if(response?.complianceRules)parkingComplianceSetRules(response.complianceRules);
      state.cache.incidents=rows;
    }
    const ownerUi=ownerMode?viewUiState('ownerIncidentsTable'):null;
    const ui=ownerMode?{...ownerUi,status:ownerUi.status??ownerUi.st,type:ownerUi.type??ownerUi.tp,
      priority:ownerUi.priority??ownerUi.pr,viewMode:ownerUi.viewMode??(ownerUi.group==='none'?'list':'dossiers'),
      groupMode:ownerUi.groupMode??(ownerUi.group==='plate'?'plate':'housing')}:viewUiState('incidents');
    let page=navPreset?.resetFilters?1:(ui.page||1),
      sortKey=navPreset?.resetFilters?'FechaHora':(ui.sortKey||'FechaHora'),
      sortDir=navPreset?.resetFilters?'desc':(ui.sortDir||'desc'),
      viewMode=navPreset?.resetFilters?'list':(ui.viewMode||'dossiers');
    if(ownerMode&&['UltimoEscaneo','UltimoQR','UltimaBusquedaMatricula'].includes(sortKey))sortKey='FechaHora';
    else if(sortKey==='UltimoEscaneo')sortKey='UltimaBusquedaMatricula';
    const types=['Matrícula no registrada','Acceso no autorizado','QR no disponible','QR no corresponde con matrícula','Uso indebido','Vehículo inmovilizado / posible abandono','Estacionamiento o ubicación indebida','Fuga / pérdida de líquidos','Otro'];
    const priorities=[...new Set(rows.map(r=>r.Prioridad).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'es'));
    // Auto-calculate previous week (Mon-Sun) in Madrid timezone
    const prevWeek = previousWeekMadrid();
    const activeWeek = currentWeekMadrid();
    $('#main').innerHTML=`<div class="head incidents-head"><div><h1>${ownerMode?'Mis incidencias':'Incidencias'}</h1><div class="muted">${ownerMode?'Consulta de incidencias de tus viviendas y vehículos.':'Bandeja de gestión con agrupación independiente por vivienda, propietario o matrícula.'}</div></div><div class="actions incident-export-actions">${ownerMode?'':exportButtonsHtml('incidents-export')}${!ownerMode&&hasUiRole('ADMIN')?'<button type="button" class="secondary" id="incident-bulk-select-filtered">Seleccionar todos los filtrados</button><button type="button" class="secondary" id="incident-bulk-clear">Limpiar selección</button><button type="button" class="secondary" id="incident-bulk-download" disabled>Descargar ZIP (0)</button><button type="button" class="secondary" id="incident-unregistered-collage" disabled>Descargar collage</button>':''}</div></div>${!ownerMode&&hasUiRole('ADMIN')?`<section class="incident-weekly-workspace" aria-labelledby="incident-weekly-title"><div class="incident-weekly-heading"><div><div class="incident-weekly-eyebrow">REPORTES · ADMINISTRACIÓN</div><h2 id="incident-weekly-title">Informe semanal</h2><p>Generación y consulta de informes Excel.</p></div><div class="incident-weekly-status">Solo ADMIN / ROOT</div></div><div class="incident-weekly-body"><div class="incident-weekly-generate"><div class="incident-weekly-label">Semana anterior · hora Madrid</div><div class="incident-weekly-dates">${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.start+'T12:00:00Z'))} – ${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.end+'T12:00:00Z'))}</div><input type="hidden" id="incident-report-period" value="${prevWeek.start}"><input type="hidden" id="incident-report-period-end" value="${prevWeek.end}"><button type="button" class="incident-weekly-primary" id="incident-weekly-report">Generar Excel semanal</button><div class="incident-weekly-label" style="margin-top:.7rem">Semana vigente · informe provisional</div><div class="incident-weekly-dates">${activeWeek.start} – ${new Date(Date.parse(activeWeek.end+'T12:00:00Z')-86400000).toISOString().slice(0,10)}</div><button type="button" class="secondary" id="incident-weekly-current-download">Descargar semana vigente (provisional)</button></div><div class="incident-weekly-history"><label for="incident-report-history" class="incident-weekly-label">Informes guardados</label><div class="incident-weekly-history-controls"><select id="incident-report-history" aria-label="Informes guardados"><option value="">Seleccionar informe</option></select><button type="button" class="secondary" id="incident-download-weekly-report" disabled>Descargar informe</button></div><div class="incident-weekly-hint">Seleccioná un informe existente para descargarlo.</div><div class="actions" style="margin-top:.7rem;flex-wrap:wrap"><button type="button" class="secondary" id="incident-weekly-versions" disabled>Ver versiones</button><button type="button" class="secondary" id="incident-weekly-regenerate" disabled>Regenerar</button></div><div id="incident-weekly-version-controls" hidden><label for="incident-weekly-version-list">Versión disponible</label><select id="incident-weekly-version-list" aria-label="Versiones del informe"></select><button type="button" class="secondary" id="incident-weekly-restore">Restaurar versión seleccionada</button></div></div></div></section>`:''}<div id="incident-editor"></div><div id="incident-detail"></div><div id="incident-dossier"></div>${parkingIncidentOverviewHtml(ownerMode?rows:null)}<div class="mobile-filter-toggle-wrap">
      <button type="button" class="secondary mobile-filter-toggle" id="incident-filter-toggle">
        Filtros
      </button>
    </div>${parkingIncidentViewbarHtml({owner:ownerMode})}<div class="filterbar admin-record-filterbar admin-incident-filters"><div class="field filter-search"><label>Buscar</label><input id="incident-search" class="search" placeholder="Matrícula, vivienda, propietario, tipo o descripción..."></div>${periodFilterFields('incident')}<div class="field"><label>Estado</label><select id="incident-state"><option value="Abierta" selected>Abiertas</option><option value="">Todas</option><option>Cerrada</option></select></div><div class="field"><label>Prioridad</label><select id="incident-priority"><option value="">Todas</option>${priorities.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Tipo</label><select id="incident-type"><option value="">Todos</option>${types.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Origen</label><select id="incident-origin"><option value="">Todos</option>${[...new Set(rows.map(r=>r.OrigenControl||'Manual'))].sort().map(v=>`<option>${esc(v)}</option>`).join('')}</select></div></div><div id="incident-dossier-list" class="incident-dossier-list"></div>${parkingIncidentListTable({owner:ownerMode,bulk:!ownerMode&&hasUiRole('ADMIN')})}<div id="incident-pager"></div>`;
    const housingMap=Object.fromEntries((ownerMode?scoreHousing||[]:state.cache.formOptions?.housing||[]).map(h=>[h.ID_Vivienda,h]));
    const incidentPlate=r=>normalizePlateClient(r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaObservada||r.MatriculaHabitualVehiculo||'')||'SIN MATRÍCULA';
    const incidentHouse=r=>{
      // El dato histórico nunca se sustituye por la vivienda actual.
      if(r.ID_Vivienda)return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
      if(!r.ID_Vivienda&&r.ViviendaRegularizada){
        const current=housingMap[r.ViviendaRegularizada];
        const label=r.EtiquetaViviendaRegularizada
          || (current ? recordHousingLabel(r,current) : '');
        return label
          ? 'Actual: '+label+' (sin atribución histórica)'
          : 'Vivienda actual identificada (sin atribución histórica)';
      }
      return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
    };
    let groupByHousing=ui.groupMode?ui.groupMode==='housing':ui.groupByHousing!==false,groupByOwner=!ownerMode&&ui.groupMode==='owner';
    const currentIncidentOwner=r=>housingMap[r.ID_Vivienda]?.ResponsableUserId||'';
    const dossierKey=r=>groupByOwner?(currentIncidentOwner(r)?`OWNER:${currentIncidentOwner(r)}`:'OWNER:UNASSIGNED'):groupByHousing?`HOUSING:${r.ID_Vivienda||'unassigned'}`:(incidentPlate(r)==='SIN MATRÍCULA'?`INC:${r.ID_Incidencia||''}`:`PLATE:${incidentPlate(r)}`);
    const rowsForDossier=key=>String(key||'').startsWith('PLATE:')?rows.filter(r=>dossierKey(r)===key):rows.filter(r=>dossierKey(r)===key);
    const lastActivity=r=>{const fs=Array.isArray(r.Seguimientos)?r.Seguimientos:[];return r.UltimoSeguimiento||(fs.length?fs[fs.length-1].FechaHora:'')||r.FechaHora||''};
    const activityTs=r=>{const t=Date.parse(lastActivity(r));return Number.isFinite(t)?t:0};
    const priorityRank=v=>{const x=String(v||'').toLowerCase();return x==='crítica'?4:x==='alta'?3:x==='media'?2:1};
    const relationCount=r=>ownerMode?0:incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate).length;
    bindPeriodVisibility('incident');
    const repeatOnly=!!navPreset?.followup;
    const focusHousingId=navPreset?.housingId||'';
    const focusOwnerId=navPreset?.ownerId||'';
    const filtered=()=>{
      const q=$('#incident-search').value.trim().toLowerCase(),type=$('#incident-type').value,status=$('#incident-state').value,origin=$('#incident-origin').value,priority=$('#incident-priority').value,period=$('#incident-period').value,from=$('#incident-from').value,to=$('#incident-to').value;
      saveViewUiState(ownerMode?'ownerIncidentsTable':'incidents',{q,type,status,origin,priority,period,from,to,page,sortKey,sortDir,viewMode,groupByHousing,groupMode:groupByOwner?'owner':groupByHousing?'housing':'plate',v:'1.2.13.14-FIX11.10'});
      const val=(r,k)=>k==='Vivienda'?incidentHouse(r):k==='MatriculaObservada'?incidentPlate(r):k==='Intentos'?Number(r.Intentos||1):r[k]||'';
      return rows.filter(r=>(!focusHousingId||r.ID_Vivienda===focusHousingId)&&(!focusOwnerId||currentIncidentOwner(r)===focusOwnerId)&&(!type||r.Tipo===type)&&(!status||r.Estado===status)&&(!origin||(r.OrigenControl||'Manual')===origin)&&(!priority||r.Prioridad===priority)&&(!repeatOnly||Number(r.Intentos||1)>1)&&periodMatches(r.FechaHora,period,from,to)&&(ownerMode?[incidentPlate(r),incidentHouse(r),r.Tipo,r.Situacion,r.Descripcion,r.Causa,r.Estado,r.AccionCierre,r.ComentarioCierre,...(r.Seguimientos||[]).flatMap(f=>[f.Situacion,f.Observacion,f.MatriculaObservada])]:[...Object.values(r),recordHousingLabel(r,housingMap[r.ID_Vivienda])]).join(' ').toLowerCase().includes(q)).sort((a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true,sensitivity:'base'});return sortDir==='asc'?c:-c});
    };

    // F09.1 remains invisible until isolated SQL tests and backend approval.
    const F09_ROOT_UI_ENABLED=false;
    const canAssignDwelling=r=>!ownerMode&&(state.user?.IsRoot===true||hasUiRole('ADMIN'))&&!r.ID_Vivienda;
    const assignmentHtml=r=>canAssignDwelling(r)
      ? '<section class="card"><h3>Asignar vivienda a incidencia</h3><p class="muted">Asigna una vivienda a esta incidencia sin registrar ni modificar vehículos. La atribución no identifica al responsable en la fecha del hecho.</p><form id="incident-dwelling-assignment" class="form"><div class="field"><label>Vivienda</label><select name="dwellingId" required><option value="">Selecciona una vivienda</option>'+Object.values(housingMap).map(home=>'<option value="'+esc(home.ID_Vivienda)+'">'+esc([home.Bloque,home.Planta,home.Apartamento].filter(Boolean).join(' · '))+'</option>').join('')+'</select></div><div class="field"><label>Motivo</label><textarea name="reason" minlength="8" required></textarea></div><div class="actions"><button type="submit">Asignar vivienda</button></div></form></section>'
      : '';
    const bindAssignment=r=>{
      const form=$('#incident-dwelling-assignment');
      if(!form)return;
      form.onsubmit=async event=>{
        event.preventDefault();
        const button=event.submitter;
        const data=Object.fromEntries(new FormData(event.currentTarget));
        if(!confirm('¿Asignar esta vivienda a la incidencia? La atribución quedará auditada y se reflejará en el índice de cumplimiento.'))return;
        busy(button,true);
        try{
          await call('assignUnregisteredIncidentDwelling',{incidentId:r.ID_Incidencia,...data});
          toast('Vivienda asignada a la incidencia.');
          invalidateClientParkingData();
          incidents(r.ID_Incidencia);
        }catch(error){toast(error.message||String(error),true);busy(button,false)}
      };
    };
    const openRootMaintenance=(r)=>{
      if(ownerMode||!(state.user?.IsRoot===true||hasUiRole('ADMIN')))return;
      const host=$('#incident-editor');
      const c={
        title:uiText('Mantenimiento de incidencia'),
        auditEyebrow:uiText('ADMIN/ROOT · AUDITORÍA'),
        warning:uiText('Solo ADMIN/ROOT. Primero previsualiza; aplicar exige el mismo fingerprint y confirmación explícita.'),
        primary:uiText('Incidencia principal'),
        secondary:uiText('Incidencia secundaria a absorber (opcional)'),
        noMerge:uiText('No unificar; solo corregir'),
        observed:uiText('Matrícula observada'),
        infraction:uiText('Matrícula infracción'),
        authorized:uiText('Matrícula autorizada / QR'),
        related:uiText('Matrícula relacionada'),
        type:uiText('Tipo'),
        situation:uiText('Situación'),
        cause:uiText('Causa'),
        description:uiText('Descripción'),
        priority:uiText('Prioridad'),
        reason:uiText('Motivo de corrección / unificación'),
        reasonHint:uiText('Explica por qué se corrige o unifica. Quedará en auditoría.'),
        preview:uiText('Previsualizar cambios'),
        apply:uiText('Aplicar cambios'),
        cancel:uiText('Cancelar'),
        reviewed:uiText('Plan revisado'),
        attempts:uiText('Intentos finales'),
        obsolete:uiText('Notificaciones pendientes/fallidas que quedarán obsoletas'),
        preserved:uiText('Notificaciones ya enviadas preservadas'),
        sealed:uiText('Los PDF y snapshots históricos ya sellados se conservan y no se regeneran.'),
        noChanges:uiText('Debes introducir una corrección o seleccionar una incidencia secundaria.'),
        shortReason:uiText('El motivo debe tener al menos 8 caracteres.'),
        badPreview:uiText('La previsualización no devolvió un fingerprint válido.'),
        stale:uiText('Previsualiza de nuevo antes de aplicar.'),
        confirm:uiText('Vas a aplicar una corrección auditada. Los artefactos históricos sellados no se reescriben. ¿Continuar?'),
        prompt:uiText('Escribe exactamente APLICAR para confirmar.'),
        applied:uiText('Corrección / unificación aplicada.'),
        logicalHint:uiText('Abierta + Cerrada se vinculan en un único expediente sin modificar sus cierres, puntuaciones ni documentos. Para corregir campos, hazlo antes de vincular.'),
        logicalMode:uiText('Vinculación lógica · expediente ABIERTO.'),
        logicalExplanation:uiText('Cada incidencia conserva su propio cierre y seguimiento.')
      };
      const principalDate=Date.parse(r.FechaHora||'')||0;
      // F11.2: mixed states create a logical dossier link without absorbing
      // either independent incident or its historical closure.
      const candidates=rows.filter(x=>x.ID_Incidencia!==r.ID_Incidencia&&
        (!principalDate||(Date.parse(x.FechaHora||'')||0)>=principalDate));
      const option=x=>{
        const label=[shortDateTime(x.FechaHora),incidentPlate(x),x.Tipo||'',x.Estado||'',
          String(x.ID_Incidencia).slice(0,8)].join(' · ');
        return '<option value="'+esc(x.ID_Incidencia)+'">'+esc(label)+'</option>';
      };
      const typeOptions=types.map(x=>'<option value="'+esc(x)+'" '+(x===r.Tipo?'selected':'')+'>'+esc(x)+'</option>').join('');
      const priorityValues=['Normal','Atención','Alta','Crítica'];
      const priorityOptions=priorityValues.map(x=>'<option value="'+esc(x)+'" '+(x===r.Prioridad?'selected':'')+'>'+esc(x)+'</option>').join('');
      host.innerHTML='<section class="card" id="root-incident-maintenance" style="border:2px solid #8a5a00;margin:1rem 0">'+
        '<div class="head"><div><div class="eyebrow">'+esc(c.auditEyebrow)+'</div><h3>'+esc(c.title)+'</h3>'+
        '<p class="muted">'+esc(c.warning)+'</p></div><button type="button" class="secondary" id="root-maint-cancel">'+esc(c.cancel)+'</button></div>'+
        '<div class="message">'+esc(c.sealed)+'</div>'+
        '<form class="form" id="root-maint-form">'+
        '<div class="field wide"><label>'+esc(c.primary)+'</label><input value="'+esc(shortDateTime(r.FechaHora)+' · '+incidentPlate(r)+' · '+r.Tipo)+'" disabled></div>'+
        '<div class="field wide"><label>'+esc(c.secondary)+'</label><select name="SecondaryId"><option value="">'+esc(c.noMerge)+'</option>'+candidates.map(option).join('')+'</select><small class="muted">'+esc(c.logicalHint)+'</small></div>'+
        '<div class="field"><label>'+esc(c.observed)+'</label><input name="ObservedPlate" value="'+esc(r.MatriculaObservada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.infraction)+'</label><input name="InfractionPlate" value="'+esc(r.MatriculaInfraccion||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.authorized)+'</label><input name="AuthorizedPlate" value="'+esc(r.MatriculaAutorizada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.related)+'</label><input name="RelatedPlate" value="'+esc(r.MatriculaRelacionada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.type)+'</label><select name="Type" id="root-maint-type">'+typeOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.priority)+'</label><select name="Priority">'+priorityOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.situation)+'</label><select name="Situation" id="root-maint-situation"></select></div>'+
        `<div class="field hide" id="root-maint-situation-custom-field" hidden><label>${esc(uiText('Otra situación'))}</label><input id="root-maint-situation-custom" autocomplete="off"></div>`+
        '<div class="field"><label>'+esc(c.cause)+'</label><select name="Cause" id="root-maint-cause"></select></div>'+
        `<div class="field hide" id="root-maint-cause-custom-field" hidden><label>${esc(uiText('Otra causa'))}</label><input id="root-maint-cause-custom" autocomplete="off"></div>`+
        '<div class="field wide"><label>'+esc(c.description)+'</label><textarea name="Description">'+esc(r.Descripcion||'')+'</textarea></div>'+
        '<div class="field wide"><label>'+esc(c.reason)+'</label><textarea name="Reason" required placeholder="'+esc(c.reasonHint)+'"></textarea></div>'+
        '<div class="wide actions"><button type="button" class="secondary" id="root-maint-preview">'+esc(c.preview)+'</button>'+
        '<button type="button" id="root-maint-apply" disabled>'+esc(c.apply)+'</button></div>'+
        '</form>'+
        (F09_ROOT_UI_ENABLED&&r.Tipo==='Matrícula no registrada'
          ? '<section class="card" id="f09-root-reference" aria-label="Vivienda relacionada (F09.1)">'+
            '<h4>Vivienda relacionada (F09.1)</h4>'+
            '<p class="muted">Asociación informativa: no asigna responsabilidad ni modifica puntos.</p>'+
            '<div class="field"><label>Vivienda relacionada</label><select id="f09-root-dwelling"><option value="">Retirar relación</option></select></div>'+
            '<div class="field"><label>Motivo de corrección de vivienda</label><textarea id="f09-root-reason"></textarea></div>'+
            '<div class="actions"><button type="button" class="secondary" id="f09-root-preview" disabled>Previsualizar asociación</button>'+
            '<button type="button" id="f09-root-apply" disabled>Aplicar asociación ROOT</button></div>'+
            '<p class="muted">La asociación estará disponible tras aprobar el backend F09.1.</p></section>' : '')+
        '<div id="root-maint-result" aria-live="polite"></div></section>'+assignmentHtml(r);
      bindAssignment(r);
      const form=$('#root-maint-form'),previewButton=$('#root-maint-preview'),applyButton=$('#root-maint-apply'),resultBox=$('#root-maint-result');
      let reviewed=null;
      const rootType=$('#root-maint-type');
      const correctionFields=[
        {name:'Situation',label:c.situation,select:$('#root-maint-situation'),
          custom:$('#root-maint-situation-custom'),wrapper:$('#root-maint-situation-custom-field'),
          initial:r.Situacion||''},
        {name:'Cause',label:c.cause,select:$('#root-maint-cause'),
          custom:$('#root-maint-cause-custom'),wrapper:$('#root-maint-cause-custom-field'),
          initial:r.Causa||''}
      ];
      const rootCustomMarker='__root_custom__';
      let optionsReady=false;
      const updateCustomVisibility=item=>{
        const active=item.select.value===rootCustomMarker;
        item.wrapper.hidden=!active;
        item.wrapper.classList.toggle('hide',!active);
      };
      const refreshRootChoices=()=>{
        for(const item of correctionFields){
          const wasCustom=optionsReady&&item.select.value===rootCustomMarker;
          const current=optionsReady
            ? (wasCustom?item.custom.value:item.select.value)
            : item.initial;
          const values=incidentRootCorrectionOptionsClient(rootType.value,item.name,rows,current);
          item.select.innerHTML='<option value="">'+esc(uiText('Sin especificar'))+'</option>'+
            values.map(value=>'<option value="'+esc(value)+'">'+esc(uiText(value))+'</option>').join('')+
            `<option value="${rootCustomMarker}">${esc(uiText('Otra opción (escribir)'))}</option>`;
          item.select.value=wasCustom?rootCustomMarker:(values.includes(current)?current:'');
          updateCustomVisibility(item);
        }
        optionsReady=true;
      };
      const correctionValue=item=>{
        if(item.select.value!==rootCustomMarker)return String(item.select.value||'').trim();
        const value=String(item.custom.value||'').trim();
        if(!value)throw new Error(uiText('Escribe un valor para la opción personalizada.')+' ('+item.label+')');
        return value;
      };
      rootType.addEventListener('change',refreshRootChoices);
      for(const item of correctionFields)item.select.addEventListener('change',()=>updateCustomVisibility(item));
      refreshRootChoices();
      const same=(a,b)=>String(a??'').trim()===String(b??'').trim();
      const samePlate=(a,b)=>normalizePlateClient(a||'')===normalizePlateClient(b||'');
      const payload=()=>{
        const data=Object.fromEntries(new FormData(form));
        const patch={};
        if(!samePlate(data.ObservedPlate,r.MatriculaObservada))patch.observed_plate=normalizePlateClient(data.ObservedPlate||'');
        if(!samePlate(data.InfractionPlate,r.MatriculaInfraccion))patch.infraction_plate=normalizePlateClient(data.InfractionPlate||'');
        if(!samePlate(data.AuthorizedPlate,r.MatriculaAutorizada))patch.authorized_plate=normalizePlateClient(data.AuthorizedPlate||'');
        if(!samePlate(data.RelatedPlate,r.MatriculaRelacionada))patch.related_plate=normalizePlateClient(data.RelatedPlate||'');
        if(!same(data.Type,r.Tipo))patch.type=String(data.Type||'').trim();
        const situation=correctionValue(correctionFields[0]);
        const cause=correctionValue(correctionFields[1]);
        if(!same(situation,r.Situacion))patch.situation=situation;
        if(!same(cause,r.Causa))patch.cause=cause;
        if(!same(data.Description,r.Descripcion))patch.description=String(data.Description||'').trim();
        if(!same(data.Priority,r.Prioridad))patch.priority=String(data.Priority||'').trim();
        const secondaryId=String(data.SecondaryId||'').trim();
        const reason=String(data.Reason||'').trim();
        if(!secondaryId&&!Object.keys(patch).length)throw new Error(c.noChanges);
        if(reason.length<8)throw new Error(c.shortReason);
        return {primaryId:r.ID_Incidencia,secondaryId,patch,reason};
      };
      const invalidateReview=()=>{reviewed=null;applyButton.disabled=true;resultBox.innerHTML='';};
      form.addEventListener('input',invalidateReview);
      form.addEventListener('change',invalidateReview);
      $('#root-maint-cancel').onclick=()=>host.innerHTML='';
      previewButton.onclick=async()=>{
        busy(previewButton,true);
        try{
          const request=payload();
          const plan=await call('rootIncidentMaintenancePreview',request);
          if(plan?.readOnly!==true||!/^[0-9a-f]{32}$/i.test(String(plan?.fingerprint||'')))
            throw new Error(c.badPreview);
          reviewed={request,plan};
          applyButton.disabled=false;
          const changed=Object.keys(plan.patch||{}).map(k=>esc(k)).join(', ')||'—';
          resultBox.innerHTML='<div class="message"><b>'+esc(c.reviewed)+'</b>'+
            (plan.mergeMode==='linked_dossier'?'<div><b>'+esc(c.logicalMode)+'</b> '+esc(c.logicalExplanation)+'</div>':'')+
            '<div>'+esc(c.attempts)+': <b>'+esc(plan.attemptsAfter)+'</b></div>'+
            '<div>'+esc(c.obsolete)+': <b>'+esc(Number(plan.groupedUnsentToObsolete||0)+Number(plan.legacyUnsentToObsolete||0))+'</b></div>'+
            '<div>'+esc(c.preserved)+': <b>'+esc(Number(plan.groupedSentPreserved||0)+Number(plan.legacySentPreserved||0))+'</b></div>'+
            '<div>Patch: <b>'+changed+'</b></div><div class="muted">'+esc(c.sealed)+'</div></div>';
        }catch(e){reviewed=null;applyButton.disabled=true;resultBox.innerHTML='<div class="message bad">'+esc(e.message||String(e))+'</div>'}
        finally{busy(previewButton,false)}
      };
      applyButton.onclick=async()=>{
        if(!reviewed){toast(c.stale,true);return}
        if(!confirm(c.confirm))return;
        if(prompt(c.prompt)!=='APLICAR')return;
        busy(applyButton,true);
        try{
          const answer=await call('rootIncidentMaintenanceApply',{
            ...reviewed.request,fingerprint:reviewed.plan.fingerprint
          });
          if(answer?.applied!==true)throw new Error(c.stale);
          toast(c.applied);
          invalidateClientParkingData();
          host.innerHTML='';
          incidents(r.ID_Incidencia);
        }catch(e){toast(e.message||String(e),true);applyButton.disabled=true}
        finally{busy(applyButton,false)}
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const detail=r=>{
      $('#incident-editor').innerHTML='';
      const canSeeActors=!ownerMode&&hasUiRole('ADMIN');
      const h=housingMap[r.ID_Vivienda],host=$('#incident-detail'),linked=!!r.ID_Vehiculo,isMoto=(r.TipoVehiculo||r.TipoVehiculoOrigen)==='Moto',actions=r.AccionesDisponibles||['Sin actuación','Aviso al propietario','Otra'];
      const qrLinked=incidentIsQrLinkedCase(r),relatedCases=incidentRelatedCasesClient(r,rows),relatedPlates=incidentRelatedPlatesClient(r,relatedCases,incidentPlate);
      const observedPlate=r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaObservada||'vehículo observado',qrOwnerPlate=r.MatriculaRelacionada||r.MatriculaAutorizada||'vehículo propietario del QR';
      const actionLabel=a=>r.Tipo==='QR no corresponde con matrícula'&&a==='Revocar QR'?`Revocar QR de ${qrOwnerPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Suspender vehículo'?`Suspender vehículo ${observedPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Mantener suspensión'?`Mantener suspensión de ${observedPlate}`:a;
      const linkedLabel=x=>`${x.Tipo}${x.Situacion?` · ${x.Situacion}`:''} · ${incidentPlate(x)}`;
      const eventParticipants=event=>{const participants=event?rows.filter(row=>row.ID_Evento===event||(row.Seguimientos||[]).some(s=>s.ID_EventoSeguimiento===event)):[];return qrLinked?participants.filter(incidentIsQrLinkedCase):participants};
      const eventFollowupCount=x=>eventParticipants(x.ID_EventoSeguimiento||'').length||1;
      const eventFollowupRelated=x=>eventParticipants(x.ID_EventoSeguimiento||'').filter(row=>row.ID_Incidencia!==r.ID_Incidencia).map(linkedLabel);
      const rootActionLabel=esc(uiText('Corregir / Unificar'));
      const topActions=`<div class="actions">${!ownerMode&&(state.user?.IsRoot===true||hasUiRole('ADMIN'))?'<button class="secondary" id="inc-root-maintenance">'+rootActionLabel+'</button>':''}${!ownerMode&&hasUiRole('ADMIN')&&r.Estado==='Abierta'?`<button class="secondary" id="inc-detail-pdf">Generar PDF provisional</button><button id="inc-detail-close-case">Resolver incidencia</button>`:''}${!ownerMode&&hasUiRole('ADMIN')&&r.Estado==='Cerrada'?'<button class="secondary" id="inc-detail-official-pdf">Ver / descargar PDF</button>':''}<button class="secondary" id="inc-detail-close">Cerrar detalle</button></div>`;
      const relationHtml=qrLinked&&relatedPlates.length?`<div class="message"><b>Vehículos relacionados (${relatedPlates.length}):</b><div>${relatedPlates.map(x=>`<span class="subtle"><b>${esc(x)}</b></span>`).join(' · ')}</div></div>`:(!qrLinked&&r.MatriculaRelacionada?`<div class="message"><b>Relacionado con:</b> ${esc(r.MatriculaRelacionada)}${r.ID_Evento?` · Evento ${esc(r.ID_Evento)}`:''}</div>`:'');
      const linkedHtml=relatedCases.length?`<div class="message"><b>${qrLinked?'Incidencias vinculadas por uso de QR':'Incidencias vinculadas'}:</b><div class="actions">${relatedCases.map(x=>`<button type="button" class="secondary inc-linked" data-id="${esc(x.ID_Incidencia)}">${esc(linkedLabel(x))}</button>`).join('')}</div></div>`:'';
      const meaningful=v=>{const x=String(v??'').trim();return x&&!['—','-','No aplica'].includes(x)};
      // F07.1 display only: the window starts at incident creation, never after expiry.
      // Actual closing requires an authorized CONTROL QR scan on the backend.
      const proposalSettings=state.cache.bootstrap?.settings||{};
      const proposalDays=Number(proposalSettings.IncidenciaPlazoPropuestaDias||7);
      const proposalAge=Date.now()-Date.parse(String(r.CreadaEn||''));
      const protectedF114=['2014a6da-6004-4356-ae14-49387033ef93',
        'e4a07773-41f3-4c97-98bf-685db20057cf',
        '82e98a03-9a8f-4a96-bb6f-b3233b769272'];
      const deadlineProposal=!ownerMode&&String(proposalSettings.IncidenciaPlazoPropuestaActiva)==='true'
        &&r.Estado==='Abierta'&&r.Tipo==='QR no disponible'
        &&Number.isInteger(proposalDays)&&proposalDays>=1&&proposalDays<=90
        &&Number.isFinite(proposalAge)&&proposalAge>=0&&proposalAge<=proposalDays*86400000
        &&!protectedF114.includes(String(r.ID_Incidencia||''));
      const deadlineNote=deadlineProposal
        ?'<div class="message"><b>'+esc(t('common.qrWindowTitle'))+'</b> '+proposalDays+' '+esc(t('common.qrWindowInfo'))+'</div>'
        :'';
      const regularizationNote=!ownerMode&&r.RegularizacionDisponible
        ? '<div class="message"><b>'+esc(t('common.ownerRegularizationTitle'))+'</b> '+esc(t('common.ownerRegularizationInfo'))+'</div>'
        : '';
      const attributionNote=r.ViviendaAtribuidaManualmente
        ? '<div class="message"><b>Vivienda atribuida manualmente con posterioridad.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.ViviendaAtribuidaPosteriormente
        ? '<div class="message"><b>Vivienda atribuida posteriormente por matrícula.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.AsociacionActualNoHistorica
          ? '<div class="message"><b>Coincidencia actual de matrícula y vivienda.</b> La vivienda se muestra como referencia para revisar el expediente. No modifica la vivienda ni el propietario atribuidos en la fecha de la incidencia ni sus puntuaciones.</div>'
          : '';
      const identificationMethod=r.OrigenControl==='QR'?'QR':(r.Tipo==='QR no presentado'?'Matrícula · QR no presentado':'Matrícula');
      const observedIncidentPlate=r.MatriculaObservada||r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaHabitualVehiculo||'';
      const qrAssociatedPlate=r.OrigenControl==='QR'?(r.MatriculaAutorizada||r.MatriculaRelacionada||''):'';
      const technicalItems=[
        ['Método de identificación',identificationMethod],
        ['Matrícula observada',observedIncidentPlate],
        ['Matrícula asociada al QR',qrAssociatedPlate],
        ['Causa',r.Causa||''],
        ['Situación detectada',r.EstadoOrigen||r.Situacion||''],
        ['Vehículo vinculado',linked?(r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaAutorizada||''):(r.ID_VehiculoRegularizado?'Coincidencia actual (sin atribución histórica): '+r.MatriculaRegularizada:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?r.EstadoAsociacionPosterior:'')],
        ['Tipo vehículo',linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'Vehículo'):''],
        ['Estado actual',linked?r.EstadoVehiculo||'':''],
        ['Estado al crear',linked?r.EstadoVehiculoOrigen||'':''],
        ['Slot origen',linked&&!isMoto?r.SlotOrigen||'':''],
        ['Slot actual',linked&&!isMoto?(r.Slot||r.SlotActual||''):''],
        ['QR al crear',linked&&!isMoto?r.QREstadoOrigen||'':''],
        ['QR actual',linked&&!isMoto?r.EstadoQR||'':'']
      ].filter(([label,v])=>meaningful(v)&&!['Método de identificación','Matrícula observada','Tipo vehículo','Estado actual','Estado al crear','Estado al registrar','QR al crear','QR al registrar','QR actual','Slot actual','Situación detectada'].includes(label));
      if(r.Tipo==='Vehículo inmovilizado / posible abandono'){
        technicalItems.push(['ITV vencida',r.ITV_Vencida||'No verificado'],['Fuga / pérdida',r.FugaLiquidos||'No']);
      }
      const technicalHtml=technicalItems.length?`<details class="incident-technical"><summary>Datos técnicos <span>${technicalItems.length}</span></summary><div class="incident-technical-grid">${technicalItems.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div></details>`:'';
      const followupsHtml=(r.Seguimientos||[]).length?`<section class="incident-detail-section incident-timeline"><div class="incident-section-title"><div><span class="eyebrow">EVOLUCIÓN</span><h4>Seguimientos</h4></div><span class="count">${esc((r.Seguimientos||[]).length)}</span></div>${(r.Seguimientos||[]).map(x=>{const eventCount=eventFollowupCount(x),related=eventFollowupRelated(x),actor=x.NombreUsuario||x.Usuario||'Usuario técnico / ROOT';return `<article class="incident-followup"><div class="incident-followup-head"><div><b>Intento ${esc(x.NumeroIntento||'')}</b><span>${esc(shortDateTime(x.FechaHora))}</span></div>${canSeeActors?`<span class="incident-actor">Registrado por ${esc(actor)}</span>`:''}</div><div class="incident-followup-meta">${x.Situacion?`<div><small>Situación</small><b>${esc(x.Situacion)}</b></div>`:''}${x.MatriculaObservada?`<div><small>Matrícula observada</small><b>${esc(x.MatriculaObservada)}</b></div>`:''}${x.MatriculaAutorizada?`<div><small>Matrícula QR</small><b>${esc(x.MatriculaAutorizada)}</b></div>`:''}</div>${eventCount>1?`<div class="subtle"><b>Evento vinculado:</b> ${esc(eventCount)} incidencias en este intento</div>`:''}${related.length?`<div class="subtle"><b>Relacionadas:</b> ${esc(related.join(' · '))}</div>`:''}${x.Observacion?`<div class="incident-narrative">${esc(x.Observacion)}</div>`:''}${ownerMode?ownerIncidentPhotoLinks(x,'Evidencia seguimiento'):incidentEvidenceLinks(x,'Evidencia seguimiento')}</article>`}).join('')}</section>`:'';
      const auditHtml=canSeeActors?`<div class="incident-audit-line"><span><b>Registrada por:</b> ${esc(r.NombreUsuario||r.Usuario||'Usuario técnico / ROOT')}</span><span>${esc(shortDateTime(r.FechaHora))}</span></div>`:'';
      const resolutionHtml=r.Estado==='Cerrada'?`<section class="incident-resolution"><div class="incident-resolution-head"><div><span class="eyebrow">RESOLUCIÓN</span><h4>${esc(r.AccionCierre||'Sin actuación')}</h4></div><span class="status">Cerrada</span></div><div class="incident-resolution-meta"><div><small>Fecha y hora</small><b>${esc(shortDateTime(r.FechaCierre))}</b></div>${canSeeActors?`<div><small>Cerrada por</small><b>${esc(r.NombreUsuarioCierre||r.UsuarioCierre||'Usuario técnico / ROOT')}</b></div>`:''}</div>${r.ComentarioCierre?`<div class="incident-narrative">${esc(r.ComentarioCierre)}</div>`:''}</section>`:'';
      host.innerHTML=parkingIncidentCaseFrame({
        row:r,plate:incidentPlate(r),title:'EXPEDIENTE DE INCIDENCIA',actions:topActions,
        overview:`
            <div><small>Vivienda</small><b>${esc(incidentHouse(r))}</b></div>
            <div><small>Fecha de registro</small><b>${esc(shortDateTime(r.FechaHora))}</b></div>
            <div><small>Vehículo</small><b>${esc(incidentPlate(r))} · ${esc(linked?r.EstadoVehiculo||'No informado':r.ID_VehiculoRegularizado?'Coincidencia actual · '+r.EstadoVehiculoRegularizado:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?'Revisión manual':'No informado')}</b></div>`,
        main:`
              <details class="parking-case-section parking-case-extra">
                <summary>Identificación y origen</summary>
                <div class="incident-primary-grid">
                  <div><small>Identificación</small><b>${esc(identificationMethod)}</b></div>
                  <div><small>Origen</small><b>${esc(r.OrigenControl||'Manual')}</b></div>
                  ${r.Situacion?`<div><small>Situación</small><b>${esc(r.Situacion)}</b></div>`:''}
                </div>
              </details>
              <section class="parking-case-section">        <section class="incident-detail-section">
          <div class="incident-section-title"><div><span class="eyebrow">REGISTRO INICIAL</span><h4>Hechos registrados</h4></div></div>
          <div class="incident-narrative">${esc(r.Descripcion||'Sin descripción.')}</div>
          ${ownerMode?'':attributionNote+regularizationNote+deadlineNote+relationHtml+linkedHtml}
          ${r.MatriculaAutorizada&&['QR no corresponde con matrícula','Uso indebido','Acceso no autorizado'].includes(r.Tipo)&&r.OrigenControl==='QR'?`<div class="subtle"><b>Matrícula asociada al QR:</b> ${esc(r.MatriculaAutorizada)}</div>`:''}
          <div class="incident-evidence-section">
            <div class="incident-section-title compact"><h4>Evidencias iniciales</h4></div>
            <div class="incident-main-evidence">${ownerMode?ownerIncidentPhotoLinks(r,'Evidencia inicial'):incidentEvidenceLinks(r,'Evidencia inicial')}</div>
          </div>
        </section>
</section>
              <div class="parking-case-followups">${followupsHtml}</div>
              <div class="parking-case-resolution">${resolutionHtml}</div>`,
        sidebar:`
              <section class="parking-case-section">
                <h4>Estado actual del vehículo</h4>
                <div class="incident-primary-grid">
                  <div><small>Tipo de vehículo</small><b>${esc(linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'No informado'):'No informado')}</b></div>
                  <div><small>Estado actual</small><b>${esc(linked?r.EstadoVehiculo||'No informado':'No informado')}</b></div>
                  ${!isMoto&&linked&&r.EstadoQR?`<div><small>QR actual</small><b>${esc(r.EstadoQR)}</b></div>`:''}
                  ${!isMoto&&linked&&(r.Slot||r.SlotActual)?`<div><small>Slot actual</small><b>${esc(r.Slot||r.SlotActual)}</b></div>`:''}
                </div>
                <details class="parking-case-extra parking-case-inline-extra">
                  <summary>Datos originales del vehículo</summary>
                  <div class="incident-primary-grid">
                    <div><small>Estado al registrar</small><b>${esc(r.EstadoVehiculoOrigen||'No informado')}</b></div>
                    ${!isMoto?`<div><small>QR al registrar</small><b>${esc(r.QREstadoOrigen||'No informado')}</b></div>`:''}
                    ${!isMoto&&r.SlotOrigen?`<div><small>Slot origen</small><b>${esc(r.SlotOrigen)}</b></div>`:''}
                    ${qrAssociatedPlate?`<div><small>Matrícula asociada al QR</small><b>${esc(qrAssociatedPlate)}</b></div>`:''}
                  </div>
                </details>
              </section>
              ${auditHtml}
              ${!ownerMode&&technicalHtml?`<section class="parking-case-section">${technicalHtml}</section>`:""}
              ${ownerMode?`<section class="parking-case-section"><h4>Documentos</h4><p class="muted">Consulta el PDF de esta incidencia.</p><div class="actions"><button type="button" class="secondary" id="owner-incident-pdf">${esc(ownerIncidentCaseText(r.Estado==='Cerrada'?'finalPdf':'downloadPreview'))}</button></div></section>`:`<div class="parking-case-score">${parkingCompliancePanel(r,rows).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')}</div>`}`,
        tail:'<div id="incident-close-editor"></div>'
      });
      if(ownerMode){
        const button=$('#owner-incident-pdf');
        if(button)button.onclick=async()=>{
          busy(button);
          try{
            // The authorized PDF flow downloads in one click. Open cases use
            // jsPDF's save() with strict photographic evidence; closed cases
            // use the authenticated final-PDF endpoint.
            await openIncidentPdfForRow(r,incidentHouse(r));
          }catch(error){
            toast(error?.message==='OFFICIAL_PDF_PHOTO_UNAVAILABLE'
              ?ownerIncidentCaseText('photoError')
              :(error?.message||ownerIncidentCaseText('pdfError')),true);
          }finally{busy(button,false)}
        };
      }
      const rootMaintenance=$('#inc-root-maintenance');
      if(rootMaintenance)rootMaintenance.onclick=()=>{
        if(state.user?.IsRoot===true||hasUiRole('ADMIN'))openRootMaintenance(r);
      };
      $('#inc-detail-close').onclick=()=>{host.innerHTML='';const editor=$('#incident-editor');if(editor)editor.innerHTML='';};const pdfBtn=$('#inc-detail-pdf');if(pdfBtn)pdfBtn.onclick=async()=>{busy(pdfBtn);try{await openIncidentPdfForRow(r,recordHousingLabel(r,h));toast(r.Estado==='Cerrada'?'PDF oficial descargado.':'PDF generado.')}catch(e){toast(e.message||'No se pudo generar el PDF.',true)}finally{busy(pdfBtn,false)}};document.querySelectorAll('.inc-linked').forEach(b=>b.onclick=()=>detail(rows.find(x=>x.ID_Incidencia===b.dataset.id)));
      // DOC-01: an official closed report is server-only and immutable.
      // A missing report may be prepared from the sealed closure snapshot, never
      // reconstructed and uploaded from mutable browser state.
      const officialPdf=$('#inc-detail-official-pdf');
      if(officialPdf)officialPdf.onclick=async()=>{
        busy(officialPdf);
        try{
          let result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          if(result?.missing){
            if(!(state.user?.IsRoot===true||hasUiRole('ADMIN')))
              throw new Error('No existe un documento disponible para este expediente. Contacta con administración.');
            try{
              await call('prepareOfficialPdf',{id:r.ID_Incidencia});
            }catch(error){
              if(!/Missing sealed closing snapshot/i.test(String(error?.message||'')))
                throw error;
              const inspection=await call('inspectHistoricalPdf',{id:r.ID_Incidencia});
              if(inspection?.eligible){
                await reviewHistoricalIncidentPdf(r,recordHousingLabel(r,h),inspection);
                return;
              }
              throw new Error('Expediente anterior al sellado: informe histórico pendiente de revisión y habilitación por ADMIN/ROOT.');
            }
            result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          }
          if(result?.missing||!result?.url)
            throw new Error('El documento sigue pendiente. Requiere revisión de administración.');
          await downloadIncidentPdfFile(result.url,r,result.document_kind||'SEALED_ORIGINAL');
          if(state.user?.IsRoot===true||hasUiRole('ADMIN')){
            if(result.document_kind==='HISTORICAL_REISSUE'){
              // An existing issued historical PDF is not replaced. Offer an
              // explicitly reviewed V2 only when backend correction is enabled.
              try{
                const inspection=await call('inspectHistoricalPdfCorrection',{id:r.ID_Incidencia});
                if(inspection?.eligible){
                  const host=$('#incident-close-editor');
                  if(host){
                    host.innerHTML='<section class="message">'+
                      '<p>La primera emisión permanece archivada. Existe una corrección de presentación V2 disponible para revisión.</p>'+
                      '<button type="button" id="hist-pdf-correction-start">Revisar rectificación V2</button>'+
                      '</section>';
                    $('#hist-pdf-correction-start').onclick=()=>reviewHistoricalIncidentPdf(
                      r,recordHousingLabel(r,h),inspection,{correction:true}
                    ).catch(error=>toast(error?.message||'No se pudo revisar el PDF V2.',true));
                  }
                }
              }catch(_error){ /* Never block the existing document download. */ }
            }
            if(result.document_kind==='HISTORICAL_REISSUE_CORRECTED_V2'){
              const host=$('#incident-close-editor');
              if(host){
                host.innerHTML='<section class="message">'+
                  '<p>La versión V2 está archivada. La primera emisión se conserva para auditoría.</p>'+
                  '<button type="button" id="hist-pdf-original-download">Descargar primera emisión V1</button>'+
                  '</section>';
                $('#hist-pdf-original-download').onclick=async()=>{
                  try{
                    const original=await call('downloadHistoricalPdfOriginal',{id:r.ID_Incidencia});
                    await downloadIncidentPdfFile(original.url,r,original.document_kind);
                  }catch(error){toast(error?.message||'No se pudo descargar V1.',true);}
                };
              }
            }
          }
        }catch(e){toast(e.message||'No se pudo preparar o abrir el PDF oficial.',true)}
        finally{busy(officialPdf,false)}
      };
      const close=$('#inc-detail-close-case');
      if(close)close.onclick=()=>{
        $('#incident-close-editor').innerHTML=`<form class="form" id="incident-close-form" style="margin-top:1rem"><div class="field"><label>Acción realizada</label><select name="AccionCierre" id="incident-close-action" required><option value="">Selecciona una acción</option>${actions.map(x=>`<option value="${esc(x)}">${esc(actionLabel(x))}</option>`).join('')}</select></div><div class="field wide"><label>Comentario de cierre</label><textarea name="ComentarioCierre" placeholder="Qué se hizo, contacto con propietario, observaciones..." required></textarea></div><div class="message wide" id="incident-action-help"></div><div class="wide actions"><button>CONFIRMAR Y CERRAR</button><button type="button" class="secondary" id="cancel-close-inc">Cancelar</button></div></form>`;
        const actionSel=$('#incident-close-action'),help=$('#incident-action-help');
        const refreshAction=()=>{const a=actionSel.value;const mismatch=r.Tipo==='QR no corresponde con matrícula';const messages={'Revocar QR':mismatch?`Se revocará el QR presentado, perteneciente a ${qrOwnerPlate}. El vehículo observado ${observedPlate} no cambia de estado.`:'El QR quedará revocado. El vehículo seguirá activo.','Renovar QR':'El QR anterior quedará invalidado y se generará uno nuevo.','Suspender vehículo':mismatch?`Se suspenderá el vehículo observado ${observedPlate}. El QR presentado de ${qrOwnerPlate} no se modifica.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Mantener suspensión':mismatch?`La incidencia se cerrará manteniendo suspendido el vehículo observado ${observedPlate}.`:'La incidencia se cerrará manteniendo el vehículo suspendido.','Aviso al propietario':'Se registrará que se realizó un aviso. Esta acción no envía automáticamente un email ni una notificación.','Datos corregidos':'Se registrará que los datos fueron corregidos. Esta acción no modifica automáticamente la ficha del vehículo o vivienda.'};help.textContent=messages[a]||'La incidencia se cerrará con la acción seleccionada.'};
        const updateCompliancePreview=action=>{const panel=$('#incident-compliance-detail-panel');if(panel)panel.outerHTML=parkingCompliancePanel(r,rows,action?{action}:{}).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')};
        actionSel.onchange=()=>{refreshAction();updateCompliancePreview(actionSel.value)};refreshAction();
        $('#cancel-close-inc').onclick=()=>{$('#incident-close-editor').innerHTML='';updateCompliancePreview('')};
        $('#incident-close-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),action=data.AccionCierre;if(!action){toast('Selecciona la acción realizada.',true);return}if(!data.ComentarioCierre?.trim()){toast('El comentario de cierre es obligatorio.',true);return}const mutating=['Revocar QR','Suspender vehículo'].includes(action),mismatch=r.Tipo==='QR no corresponde con matrícula',effects={'Revocar QR':mismatch?`Se revocará únicamente el QR presentado de ${qrOwnerPlate}.`:'El vehículo seguirá activo y su QR quedará revocado.','Suspender vehículo':mismatch?`Se suspenderá únicamente el vehículo observado ${observedPlate}.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Dar de baja':isMoto?'La moto quedará de baja.':'El vehículo quedará de baja, liberará el slot y quedará sin QR asignado.'},target=action==='Revocar QR'&&mismatch?qrOwnerPlate:observedPlate;if(mutating&&!confirm(`${actionLabel(action)}.\n\n${effects[action]||''}\n\nObjetivo: ${target}.\n\n¿Confirmar y cerrar la incidencia?`))return;const b=e.submitter;busy(b);try{await call('closeIncident',Object.assign({id:r.ID_Incidencia},data));
      // El cierre está confirmado. Un error documental no revierte la incidencia.
      try {
        const pdf=await call('prepareOfficialPdf',{id:r.ID_Incidencia});
        toast(t(pdf?.ok===true?'common.pdfPrepared':'common.pdfPending'));
      } catch(pdfError) {
        console.warn('Preparación del PDF pendiente:',pdfError);
        toast(t('common.pdfPending'),true);
      }

            invalidateClientParkingData();incidents()}catch(x){toast(x.message,true);busy(b,false)}};
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const dossierIncidentItem=(r,closed)=>{const rel=relationCount(r),when=lastActivity(r)||r.FechaHora;return `<article class="incident-dossier-item ${closed?'is-closed':''}"><div class="incident-dossier-item-main"><div class="incident-dossier-item-title"><b>${esc(incidentPlate(r))}</b><strong class="incident-dossier-item-type">${esc(r.Tipo||'Incidencia')}</strong>${r.Situacion?`<span>${esc(r.Situacion)}</span>`:''}</div><div class="incident-dossier-item-meta"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span><span>${esc(r.Intentos||1)} intento(s)</span><span>${esc(shortDateTime(when))}</span>${rel?`<span>${rel} relacionado(s)</span>`:''}</div>${r.Descripcion?`<div class="subtle incident-dossier-description">${esc(r.Descripcion)}</div>`:''}</div><button type="button" class="secondary inc-dossier-incident" data-id="${esc(r.ID_Incidencia)}">Ver detalle</button></article>`};
    const showDossier=key=>{
      const items=rowsForDossier(key).sort((a,b)=>activityTs(b)-activityTs(a)),host=$('#incident-dossier');if(!items.length){host.innerHTML='';return}
      const current=items[0],plate=incidentPlate(current),house=incidentHouse(current),dossierTitle=groupByOwner?(key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[current.ID_Vivienda]?.Propietario||'Propietario actual sin nombre'):groupByHousing?(key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,dossierSubtitle=groupByOwner?`${new Set(items.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:groupByHousing?`${new Set(items.map(incidentPlate).filter(p=>p!=='SIN MATRÍCULA')).size} matrícula(s) vinculada(s)`:(house||'Sin vivienda asociada'),open=items.filter(r=>r.Estado!=='Cerrada'),closed=items.filter(r=>r.Estado==='Cerrada'),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(items.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],vehicleState=current.EstadoVehiculo||current.EstadoVehiculoOrigen||'';
      host.innerHTML=`<section class="card incident-dossier-detail"><div class="head"><div><div class="eyebrow">EXPEDIENTE</div><h2>${esc(dossierTitle)}</h2><div class="muted">${esc(dossierSubtitle)}${!groupByOwner&&!groupByHousing&&vehicleState?` · Estado del vehículo: ${esc(vehicleState)}`:''}</div></div><button type="button" class="secondary" id="incident-dossier-close">Cerrar expediente</button></div><div class="incident-dossier-metrics"><div><b>${open.length}</b><span>Abiertas</span></div><div><b>${attempts}</b><span>Intentos abiertos</span></div><div><b>${closed.length}</b><span>Resueltas</span></div><div><b>${relations.length}</b><span>Relacionados</span></div></div>${relations.length?`<div class="message incident-dossier-relations"><b>Vehículos relacionados:</b> ${relations.map(x=>`<span>${esc(x)}</span>`).join(' · ')}</div>`:''}<div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Incidencias abiertas</h3><span>${open.length}</span></div>${open.length?open.map(r=>dossierIncidentItem(r,false)).join(''):'<div class="empty compact-empty">No hay incidencias abiertas.</div>'}</div><div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Histórico resuelto</h3><span>${closed.length}</span></div>${closed.length?closed.slice(0,8).map(r=>dossierIncidentItem(r,true)).join(''):'<div class="empty compact-empty">No hay incidencias resueltas.</div>'}${closed.length>8?`<div class="subtle">Se muestran las 8 más recientes de ${closed.length}.</div>`:''}</div></section>`;
      $('#incident-dossier-close').onclick=()=>host.innerHTML='';document.querySelectorAll('.inc-dossier-incident').forEach(b=>b.onclick=()=>{const target=rows.find(r=>r.ID_Incidencia===b.dataset.id);if(target)detail(target)});host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const renderSummary=()=>{if(ownerMode)return;const open=rows.filter(r=>r.Estado!=='Cerrada'),critical=open.filter(r=>String(r.Prioridad||'').toLowerCase()==='crítica'),vehicleKeys=new Set(open.map(incidentPlate).filter(x=>x!=='SIN MATRÍCULA')),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0);$('#inc-stat-open').textContent=open.length;$('#inc-stat-critical').textContent=critical.length;$('#inc-stat-vehicles').textContent=vehicleKeys.size;$('#inc-stat-attempts').textContent=attempts};
    const renderDossiers=list=>{
      const grouped=new Map();list.forEach(r=>{const key=dossierKey(r);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r)});
      const groups=[...grouped.entries()].map(([key,items])=>{const all=rowsForDossier(key),openAll=all.filter(r=>r.Estado!=='Cerrada'),latest=all.slice().sort((a,b)=>activityTs(b)-activityTs(a))[0]||items[0],rank=Math.max(0,...openAll.map(r=>priorityRank(r.Prioridad)));const score=!ownerMode&&(groupByOwner?!!currentIncidentOwner(latest):groupByHousing?!!latest.ID_Vivienda:false)?parkingScore(all,{rules:parkingComplianceActiveRules()}).score:null,openAttempts=[...new Map(openAll.map(r=>[r.ID_Incidencia,r])).values()].reduce((n,r)=>n+Math.max(1,Number(r.Intentos)||1),0);return {key,items,all,openAll,latest,rank,score,openAttempts}}).sort((a,b)=>!groupByOwner&&!groupByHousing?(b.openAttempts-a.openAttempts||b.all.length-a.all.length||activityTs(b.latest)-activityTs(a.latest)):(Number(a.score===null)-Number(b.score===null)||(a.score??0)-(b.score??0)||b.openAll.length-a.openAll.length||activityTs(b.latest)-activityTs(a.latest)));
      const pages=Math.max(1,Math.ceil(groups.length/PAGE_SIZE));page=Math.min(page,pages);const slice=groups.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`${groups.length} expediente${groups.length===1?'':'s'} · ${list.length} incidencia${list.length===1?'':'s'}`;
      $('#incident-dossier-list').innerHTML=slice.map(g=>{const plate=incidentPlate(g.latest),house=incidentHouse(g.latest),owner=g.key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[g.latest.ID_Vivienda]?.Propietario||'Propietario actual sin nombre',attempts=g.openAll.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(g.all.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],openTypes=[...new Set(g.openAll.map(r=>r.Tipo+(r.Situacion?` · ${r.Situacion}`:'')))],critical=g.openAll.some(r=>priorityRank(r.Prioridad)===4),last=lastActivity(g.latest),title=groupByOwner?owner:groupByHousing?(g.key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,subtitle=groupByOwner?`${new Set(g.all.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:house||'Sin vivienda asociada';return `<article class="card incident-dossier-card ${critical?'has-critical':''}"><div class="incident-dossier-card-main"><div class="incident-dossier-card-title"><div><b class="incident-dossier-plate">${esc(title)}</b><span class="subtle">${esc(subtitle)}</span></div><div class="incident-dossier-status">${critical?'<span class="incident-priority crítica">Crítica</span>':''}<span class="status ${g.openAll.length?'bad':''}">${g.openAll.length} abierta${g.openAll.length===1?'':'s'}</span></div></div><div class="incident-dossier-card-metrics"><span><b>${!ownerMode&&(groupByOwner||groupByHousing)?(g.score===null?'No evaluable':g.score+'/100'):g.openAttempts}</b> ${!ownerMode&&(groupByOwner||groupByHousing)?'índice de cumplimiento':'intentos abiertos'}</span><span><b>${attempts}</b> intentos abiertos</span><span><b>${relations.length}</b> relacionados</span><span>Última actividad <b>${esc(shortDateTime(last))}</b></span></div><div class="incident-dossier-tags">${openTypes.slice(0,3).map(x=>`<span>${esc(x)}</span>`).join('')}${openTypes.length>3?`<span>+${openTypes.length-3}</span>`:''}</div></div><div class="incident-dossier-card-action"><button type="button" class="secondary inc-open-dossier" data-key="${esc(g.key)}">Ver expediente</button></div></article>`}).join('')||'<div class="card empty">No hay expedientes que coincidan con los filtros.</div>';
      $('#incident-pager').innerHTML=pagerHtml('incident',page,groups.length);document.querySelectorAll('.inc-open-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const bulkSelection=new Set();
    const bulkEnabled=!ownerMode&&hasUiRole('ADMIN');
    const bulkButton=$('#incident-bulk-download');
    const collageButton=$('#incident-unregistered-collage');
    // Collage always includes every OPEN unregistered vehicle incident in this authorized community.
    // Existing table filters and bulk ZIP selection do not affect its contents.
    const collageCandidates=()=>rows.filter(row=>row.Tipo==='Matrícula no registrada'&&row.Estado==='Abierta'&&unregisteredCollageItems([row]).length>0);
    const bulkSelectedRows=()=>rows.filter(r=>bulkSelection.has(String(r.ID_Incidencia)));
    function updateBulkControls(filteredRows){
      if(!bulkEnabled||!bulkButton)return;
      const available=new Set(filteredRows.map(r=>String(r.ID_Incidencia)));
      const count=[...bulkSelection].filter(id=>available.has(id)).length;
      bulkButton.textContent=`Descargar ZIP (${count})`;
      bulkButton.disabled=!count;
      if(collageButton){
        const eligible=collageCandidates();
        collageButton.disabled=!eligible.length;
        collageButton.textContent='Descargar collage ('+eligible.length+')';
      }
      const selectedVisible=$('#incident-select-visible');
      if(selectedVisible){
        const pageIds=filteredRows.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(r=>String(r.ID_Incidencia));
        selectedVisible.checked=!!pageIds.length&&pageIds.every(id=>bulkSelection.has(id));
        selectedVisible.indeterminate=pageIds.some(id=>bulkSelection.has(id))&&!selectedVisible.checked;
      }
    }
    const selectAllFiltered=$('#incident-bulk-select-filtered');
    if(selectAllFiltered)selectAllFiltered.onclick=()=>{
      const available=filtered();
      available.forEach(row=>bulkSelection.add(String(row.ID_Incidencia)));
      render();
    };
    const clearBulk=$('#incident-bulk-clear');
    if(clearBulk)clearBulk.onclick=()=>{bulkSelection.clear();render()};
    // Preview all open unregistered vehicle incidents, regardless of UI filters or ZIP selection.
    if(collageButton)collageButton.onclick=async()=>{
      if(!bulkEnabled)return;
      const source=collageCandidates();
      const items=unregisteredCollageItems(source);
      if(!items.length){toast('No hay fotografías de incidencias abiertas de vehículos no registrados.',true);return}
      const existing=document.getElementById('incident-collage-preview');
      if(existing)existing.remove();
      const overlay=document.createElement('div');
      overlay.id='incident-collage-preview';
      overlay.setAttribute('role','dialog');
      overlay.setAttribute('aria-modal','true');
      overlay.setAttribute('aria-label','Previsualizar collage de vehículos no registrados');
      overlay.style.cssText='position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';
      overlay.innerHTML=`<section class="card" style="width:min(780px,100%);max-height:90vh;overflow:auto;padding:1rem" role="document">
        <h2>Previsualizar collage</h2>
        <p>${source.length} incidencias · ${new Set(items.map(item=>item.plate)).size} matrículas · ${items.length} fotografías</p>
        <p class="muted">Incluye todas las incidencias abiertas de tipo «Matrícula no registrada» con fotografías, independientemente de los filtros de la tabla.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.75rem;max-height:48vh;overflow:auto">
          ${items.map(item=>`<figure style="margin:0"><img src="${esc(item.url)}" alt="Evidencia ${esc(item.plate)}" loading="lazy" style="width:100%;height:130px;object-fit:contain"><figcaption>${esc(item.plate)} · ${esc(String(item.date).slice(0,10))} · INC ${esc(String(item.incidentId).slice(0,8))}</figcaption></figure>`).join('')}
        </div>
        <div class="actions" style="margin-top:1rem">
          <button type="button" id="incident-collage-confirm">Descargar PDF</button>
          <button type="button" class="secondary" id="incident-collage-cancel">Cancelar</button>
        </div></section>`;
      document.body.appendChild(overlay);
      const previouslyFocused=document.activeElement;
      const close=()=>{overlay.remove();previouslyFocused?.focus?.()};
      const cancel=overlay.querySelector('#incident-collage-cancel');
      cancel.onclick=close;
      overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
      overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close()}});
      const confirmDownload=overlay.querySelector('#incident-collage-confirm');
      confirmDownload.focus();
      confirmDownload.onclick=async()=>{
        confirmDownload.disabled=true;cancel.disabled=true;
        try{
          const result=await downloadUnregisteredCollage(source,(done,total)=>{
            confirmDownload.textContent='Preparando '+done+'/'+total;
          });
          close();
          toast('Collage descargado: '+result.photos+' fotografías de '+result.vehicles+' matrículas.');
        }catch(error){
          toast(error.message||'No se pudo generar el collage.',true);
          confirmDownload.textContent='Reintentar descarga';
          confirmDownload.disabled=false;cancel.disabled=false;
        }
      };
    };
    if(bulkButton)bulkButton.onclick=async()=>{
      const eligible=new Set(filtered().map(r=>String(r.ID_Incidencia)));
      const selection=bulkSelectedRows().filter(r=>eligible.has(String(r.ID_Incidencia)));
      if(!selection.length)return;
      if(!confirm(`¿Descargar ${selection.length} informes seleccionados en un ZIP?`))return;
      bulkButton.disabled=true;
      try{
        const result=await incidentBulkPdfZip(selection,incidentHouse,(n,total)=>{bulkButton.textContent=`Preparando ${n}/${total}…`});
        saveIncidentBulkZip(result.blob);
        toast(`ZIP preparado: ${result.added} informes; ${result.failed.length} no disponibles.`,!!result.failed.length);
      }catch(error){toast(error.message||'No se pudo descargar el ZIP.',true)}
      finally{updateBulkControls(filtered())}
    };
    const renderList=list=>{
      const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));page=Math.min(page,pages);const slice=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`Mostrando ${slice.length?((page-1)*PAGE_SIZE+1):0}–${Math.min(page*PAGE_SIZE,list.length)} de ${list.length}`;
      $('#incident-body').innerHTML=slice.map(r=>{const plate=incidentPlate(r),house=incidentHouse(r);return `<tr>${bulkEnabled?`<td data-label="Seleccionar"><input type="checkbox" class="incident-bulk-check" data-id="${esc(r.ID_Incidencia)}" ${bulkSelection.has(String(r.ID_Incidencia))?'checked':''} aria-label="Seleccionar incidencia ${esc(r.ID_Incidencia)}"></td>`:''}<td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td>${ownerMode?'':`<td data-label="Último QR">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimoQR?esc(shortDateTime(r.UltimoQR)):'—'}</td><td data-label="Última búsqueda">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimaBusquedaMatricula?esc(shortDateTime(r.UltimaBusquedaMatricula)):'—'}</td>`}<td data-label="Matrícula"><b>${esc(plate)}</b></td><td data-label="Vivienda">${esc(house)}</td><td data-label="Incidencia"><b>${esc(r.Tipo)}</b>${r.Situacion?`<div class="subtle">Situación: ${esc(r.Situacion)}</div>`:''}${r.Causa?`<div class="subtle">Causa: ${esc(r.Causa)}</div>`:''}</td><td data-label="Prioridad"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span></td><td data-label="Intentos"><b>${esc(r.Intentos||1)}</b>${r.UltimoSeguimiento?`<span class="subtle">${esc(shortDateTime(r.UltimoSeguimiento))}</span>`:''}</td><td data-label="Estado"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span></td><td data-label="Acciones">${ownerMode?`<button type="button" class="secondary inc-view" data-id="${esc(r.ID_Incidencia)}">Ver detalle</button><button type="button" class="secondary owner-row-pdf" data-id="${esc(r.ID_Incidencia)}">${esc(ownerIncidentCaseText(r.Estado==='Cerrada'?'finalPdf':'downloadPreview'))}</button>`:actionMenuHtml(`<button class="secondary inc-view" data-id="${esc(r.ID_Incidencia)}">Ver</button><button class="secondary inc-row-dossier" data-key="${esc(dossierKey(r))}">Expediente</button>`)}</td>${ownerMode?`<td data-label="Resolución">${r.Estado==='Cerrada'?`<b>Acción realizada:</b> ${esc(r.AccionCierre||'—')}<br><b>Comentario:</b> ${esc(r.ComentarioCierre||'—')}<br><span class="subtle">Fecha de cierre: ${esc(r.FechaCierre?shortDateTime(r.FechaCierre):'—')}</span>`:'—'}</td>`:''}</tr>`}).join('');$('#incident-empty').classList.toggle('hide',!!list.length);$('#incident-pager').innerHTML=pagerHtml('incident',page,list.length);document.querySelectorAll('.inc-view').forEach(b=>b.onclick=()=>detail(rows.find(r=>r.ID_Incidencia===b.dataset.id)));document.querySelectorAll('.inc-row-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));document.querySelectorAll('.owner-row-pdf').forEach(b=>b.onclick=async()=>{
        const row=rows.find(r=>r.ID_Incidencia===b.dataset.id);
        if(!row)return;
        busy(b);
        try{
          await openIncidentPdfForRow(row,incidentHouse(row));
        }catch(error){
          toast(error?.message==='OFFICIAL_PDF_PHOTO_UNAVAILABLE'
            ?ownerIncidentCaseText('photoError')
            :(error?.message||ownerIncidentCaseText('pdfError')),true);
        }finally{busy(b,false)}
      });if(bulkEnabled){document.querySelectorAll('.incident-bulk-check').forEach(b=>b.onchange=()=>{b.checked?bulkSelection.add(b.dataset.id):bulkSelection.delete(b.dataset.id);updateBulkControls(list)});const selectVisible=$('#incident-select-visible');if(selectVisible)selectVisible.onchange=()=>{const pageRows=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);pageRows.forEach(row=>selectVisible.checked?bulkSelection.add(String(row.ID_Incidencia)):bulkSelection.delete(String(row.ID_Incidencia)));renderList(list)}}updateBulkControls(list);const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const render=()=>{const list=filtered();if(!ownerMode)state.cache.incidentsFiltered=list;const eligible=new Set(list.map(r=>String(r.ID_Incidencia)));for(const id of bulkSelection)if(!eligible.has(id))bulkSelection.delete(id);renderSummary();const dossiers=viewMode==='dossiers';$('#incident-dossier-list').classList.toggle('hide',!dossiers);$('#incident-flat-list').classList.toggle('hide',dossiers);$('#incident-view-dossiers').classList.toggle('active',dossiers&&!groupByHousing&&!groupByOwner);$('#incident-view-housing').classList.toggle('active',dossiers&&groupByHousing);if(!ownerMode)$('#incident-view-owner').classList.toggle('active',dossiers&&groupByOwner);$('#incident-view-list').classList.toggle('active',!dossiers);if(dossiers)renderDossiers(list);else renderList(list);updateBulkControls(list)};
    // Load historical reports from parking_weekly_reports table
    async function loadHistoricalReports() {
      try {
        const response = await call('listWeeklyReports');
        const reports = Array.isArray(response) ? response : (response?.reports || []);
        const select = $('#incident-report-history');
        if (!select) return;
        // Keep the first option (placeholder)
        select.innerHTML = '<option value="">— Informes guardados —</option>';
        for (const r of reports) {
          if (r.state === 'ready' && r.period_start && r.period_end) {
            const opt = document.createElement('option');
            opt.value = r.period_start;
            opt.dataset.periodEnd = r.period_end;
            opt.textContent = `${r.period_start} → ${r.period_end} (${r.generated_at ? parkingMadridDateOnly(r.generated_at).split('-').reverse().join('/') : 'sin fecha'})`;
            select.appendChild(opt);
          }
        }
      } catch (e) {
        // Una consulta iniciada en una sesión anterior no debe reabrir ni
        // contaminar la pantalla de login tras SIGNED_OUT.
        if(state.authClosing||!state.token||!$('#incident-report-history'))return;
        console.error('Failed to load historical reports:', e);
      }
    }

    // Initial load of historical reports
    if (!ownerMode&&hasUiRole('ADMIN')) loadHistoricalReports();

    const currentWeeklyButton=$('#incident-weekly-current-download');
    if(currentWeeklyButton)currentWeeklyButton.onclick=async()=>{
      busy(currentWeeklyButton,true);
      try{
        const result=await call('downloadCurrentWeeklyReport');
        const period=currentWeekMadrid();
        if(!(result?.blob instanceof Blob)||!result.blob.size)throw new Error('Excel provisional vacío.');
        const sunday=new Date(Date.parse(period.end+'T12:00:00Z')-86400000).toISOString().slice(0,10);
        const objectUrl=URL.createObjectURL(result.blob);
        try{
          const anchor=document.createElement('a');
          anchor.href=objectUrl;
          anchor.download=`Informe_Incidencias_PROVISIONAL_${period.start}_al_${sunday}.xlsx`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        }finally{
          setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
        }
        toast('Excel provisional de la semana vigente descargado.');
      }catch(e){toast(e.message||'No se pudo descargar la semana vigente.',true)}
      finally{busy(currentWeeklyButton,false)}
    };
    const reportButton=$('#incident-weekly-report');
    if(reportButton)reportButton.onclick=async()=>{busy(reportButton);try{
      const result=await call('weeklyManualReport');
      const period = result.period || result.report?.period;
      if (period) {
        // Update date inputs with the returned period
        $('#incident-report-period').value = period.start;
        $('#incident-report-period-end').value = period.end;
        // Solo un informe realmente disponible permite descarga.
        const reportReady=result.report?.status === 'ready' || result.report?.status === 'already_ready';
        $('#incident-download-weekly-report').disabled = !reportReady;
        if(weeklyVersionButton)weeklyVersionButton.disabled = !reportReady;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled = !reportReady;
        // Refresh historical reports list
        loadHistoricalReports();
      }
      toast(result.report?.status==='already_ready'?'Informe semanal ya generado.':'Informe semanal Excel generado. Descárgalo desde el informe disponible.');
    }catch(e){toast(e.message||'No se pudo generar el informe.',true)}
    finally{busy(reportButton,false)}};

    const historySelect=$('#incident-report-history');
    if(historySelect)historySelect.onchange=()=>{
      const opt = historySelect.options[historySelect.selectedIndex];
      if (opt && opt.value) {
        $('#incident-report-period').value = opt.value;
        $('#incident-report-period-end').value = opt.dataset.periodEnd || '';
        $('#incident-download-weekly-report').disabled = false;
        if(weeklyVersionButton)weeklyVersionButton.disabled=false;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=false;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      } else {
        $('#incident-download-weekly-report').disabled = true;
        if(weeklyVersionButton)weeklyVersionButton.disabled=true;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=true;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      }
    };


    // These operations are available only for an already saved historical week.
    const weeklyVersionButton=$('#incident-weekly-versions');
    const weeklyRegenerateButton=$('#incident-weekly-regenerate');
    const weeklyVersionsSelect=$('#incident-weekly-version-list');
    const weeklyVersionPanel=$('#incident-weekly-version-controls');
    const weeklyPeriod=()=>({period_start:$('#incident-report-period')?.value||'',
      period_end:$('#incident-report-period-end')?.value||''});
    const reloadWeeklyVersions=async()=>{
      const period=weeklyPeriod();
      if(!period.period_start||!period.period_end)return;
      const response=await call('listWeeklyReportVersions',period);
      if(!weeklyVersionsSelect||!weeklyVersionPanel)return;
      weeklyVersionsSelect.innerHTML='';
      for(const version of [{id:'original',generated_at:'',active:response.original?.active},...(response.versions||[])]){
        const option=document.createElement('option');
        option.value=version.id;
        option.textContent=(version.id==='original'?'Original':parkingMadridDateTime(version.generated_at)||version.id)+(version.active?' · ACTIVA':'');
        weeklyVersionsSelect.appendChild(option);
      }
      weeklyVersionPanel.hidden=false;
    };
    if(weeklyVersionButton)weeklyVersionButton.onclick=async()=>{
      busy(weeklyVersionButton,true);
      try{await reloadWeeklyVersions()}catch(e){toast(e.message||'No se pudieron consultar las versiones.',true)}
      finally{busy(weeklyVersionButton,false)}
    };
    if(weeklyRegenerateButton)weeklyRegenerateButton.onclick=async()=>{
      if(!confirm('Se generará una nueva versión del Excel, conservando la original. ¿Continuar?'))return;
      busy(weeklyRegenerateButton,true);
      try{
        const out=await call('regenerateWeeklyReport',weeklyPeriod());
        toast(out.status==='regenerated'?'Nueva versión generada.':'Informe sin cambios.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo regenerar el Excel.',true)}
      finally{busy(weeklyRegenerateButton,false)}
    };
    const weeklyRestoreButton=$('#incident-weekly-restore');
    if(weeklyRestoreButton)weeklyRestoreButton.onclick=async()=>{
      const version_id=weeklyVersionsSelect?.value;
      if(!version_id||!confirm('Esta versión pasará a ser la activa. Se conservarán las demás. ¿Restaurar?'))return;
      busy(weeklyRestoreButton,true);
      try{
        const out=await call('restoreWeeklyReport',{...weeklyPeriod(),version_id});
        toast(out.status==='already_active'?'Esta versión ya estaba activa.':'Versión restaurada.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo restaurar la versión.',true)}
      finally{busy(weeklyRestoreButton,false)}
    };

    const downloadReportButton=$('#incident-download-weekly-report');
    if(downloadReportButton)downloadReportButton.onclick=async()=>{
      const periodStart = $('#incident-report-period').value;
      const periodEnd = $('#incident-report-period-end').value;
      if (!periodStart || !periodEnd) {
        toast('Selecciona un periodo válido.', true);
        return;
      }
      try{
        const result=await call('downloadWeeklyReport',{period_start:periodStart,period_end:periodEnd});
        if(result?.url){
          // The signed Storage URL has a generic object name (informe.xlsx for
          // versions). Fetch it as a Blob to control the browser download name.
          const response=await fetch(result.url,{cache:'no-store'});
          if(!response.ok)throw new Error('No se pudo recuperar el Excel semanal.');
          const blob=await response.blob();
          if(!blob.size)throw new Error('El Excel semanal está vacío.');
          const [y,m,d]=periodEnd.split('-').map(Number);
          const inclusiveEnd=new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
          const filename=`Informe_Incidencias_${periodStart}_al_${inclusiveEnd}.xlsx`;
          const objectUrl=URL.createObjectURL(blob);
          try{
            const anchor=document.createElement('a');
            anchor.href=objectUrl;
            anchor.download=filename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
          }finally{
            setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
          }
          toast('Excel semanal descargado.');
        }else{
          toast('No se encontró el informe para el periodo seleccionado.',true);
        }
      }catch(e){toast(e.message||'No se pudo descargar el informe.',true)}
    };
    const incidentExportRows=()=> (state.cache.incidentsFiltered||filtered()).map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[
      key,/^(FechaHora|FechaCierre|UltimoSeguimiento|UltimoQR|UltimaBusquedaMatricula|FechaResolucion)$/.test(key)&&value?parkingMadridDateTime(value):value
    ])));
    if(!ownerMode){$('#incidents-export-xlsx').onclick=()=>downloadXlsx(`incidencias_${parkingMadridDateOnly(new Date())}.xlsx`,incidentExportRows(),null,'Incidencias').catch(err);
    $('#incidents-export-csv').onclick=()=>downloadCsv(`incidencias_${parkingMadridDateOnly(new Date())}.csv`,incidentExportRows());}
    const clearForSummary=navPreset?.resetFilters===true;$('#incident-search').value=clearForSummary?'':(navPreset?.search||ui.q||'');$('#incident-state').value=clearForSummary?'':(navPreset?.status!==undefined?navPreset.status:(ui.status===undefined?'Abierta':ui.status));$('#incident-priority').value=clearForSummary?'':(ui.priority||'');$('#incident-type').value=clearForSummary?'':(ui.type||'');$('#incident-origin').value=clearForSummary?'':(ui.origin||'');$('#incident-period').value=clearForSummary?(navPreset.period||'30'):(ui.period||'');$('#incident-from').value=clearForSummary?'':(ui.from||'');$('#incident-to').value=clearForSummary?'':(ui.to||'');bindPeriodVisibility('incident');
    const reset=()=>{page=1;$('#incident-dossier').innerHTML='';render()};$('#incident-search').oninput=reset;['incident-state','incident-priority','incident-type','incident-origin','incident-period','incident-from','incident-to'].forEach(id=>$("#"+id).onchange=reset);
    $('#incident-view-dossiers').onclick=()=>{groupByHousing=false;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-housing').onclick=()=>{groupByHousing=true;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};if(!ownerMode)$('#incident-view-owner').onclick=()=>{groupByHousing=false;groupByOwner=true;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-list').onclick=()=>{viewMode='list';page=1;$('#incident-dossier').innerHTML='';render()};
    document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;page=1;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});
    render();if(focusId){const target=rows.find(r=>r.ID_Incidencia===focusId);if(target){
      showDossier(dossierKey(target));detail(target);
      if(consumeIncidentPdfDeepLink(target.ID_Incidencia)){
        try{await openIncidentPdfForRow(target,recordHousingLabel(target,housingMap[target.ID_Vivienda]));}
        catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
      }
    }else if(ownerMode)toast('No tienes acceso a esta incidencia.',true);}
  }catch(e){err(e)}
}

