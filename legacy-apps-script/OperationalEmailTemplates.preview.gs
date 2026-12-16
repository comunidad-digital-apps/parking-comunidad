/**
 * PREVIEW-ONLY operational notification renderer for future Apps Script integration.
 * Pure functions: no MailApp, no recipients, no Supabase, no credentials, no writes.
 * Based on the user-approved mint/dark visual reference. New adaptation, NOT a
 * recovered historical incident template. Do not deploy or wire to a worker.
 */
var PARKING_OPERATIONAL_TEMPLATES_VERSION = 'preview-only-v1';
var PARKING_OPERATIONAL_TITLES = Object.freeze({
  'incident.created': {subject:'Nueva incidencia registrada',title:'Nueva incidencia',intro:'Se ha registrado una nueva incidencia.'},
  'incident.closed': {subject:'Incidencia resuelta',title:'Incidencia resuelta',intro:'Se ha actualizado el estado de una incidencia.'},
  'request.created': {subject:'Nueva solicitud recibida',title:'Nueva solicitud',intro:'Se ha registrado una nueva solicitud.'},
  'request.approved': {subject:'Solicitud aprobada',title:'Solicitud aprobada',intro:'Se ha aprobado una solicitud.'},
  'request.rejected': {subject:'Solicitud rechazada',title:'Solicitud rechazada',intro:'Se ha rechazado una solicitud.'},
  'weekly.report': {subject:'Informe semanal de incidencias',title:'Informe semanal',intro:'El informe semanal de incidencias está disponible.'}
});
function parkingMailTemplateEscape_(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g,function(ch){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
  });
}
function parkingMailTemplateLink_(value) {
  if (!value) return '';
  var raw=String(value);
  // Only authenticated https destinations; never expose tokens or credentials.
  if (/\s|[<>"'\\]/.test(raw)) throw new Error('URL de expediente no válida');
  // Apps Script V8 does not guarantee WHATWG URL is available.
  // Signed payload still originates from the trusted Supabase app URL.
  var match=raw.match(/^https:\/\/([A-Za-z0-9.-]+)(?::443)?(?:\/[^#]*)?$/);
  if(!match||match[1].startsWith('.')||match[1].endsWith('.')||
     /\.\./.test(match[1])||/[?#]$/.test(match[1])||
     /(?:^|[?&])(?:token|access_token|apikey|key|secret|password)=/i.test(raw))
    throw new Error('URL de expediente no segura');
  return raw;
}
/**
 * @param {Object} input Synthetic or previously authorised minimal event data.
 * This renderer never queries case records or decides recipient visibility.
 */
function parkingMailTemplatePreview_(input) {
  if(!input || typeof input!=='object') throw new Error('Evento no válido');
  var event=String(input.eventType||'');
  var resolved=event==='request.resolved'?
    (input.resolution==='approved'?'request.approved':
     input.resolution==='rejected'?'request.rejected':''):event;
  var spec=PARKING_OPERATIONAL_TITLES[resolved];
  if(!spec) throw new Error('Evento o resolución no compatible');
  var community='Urbanización Flores de Riviera';
  var reference=String(input.reference||'');
  var type=String(input.type||'');
  var status=String(input.status||'');
  var link=parkingMailTemplateLink_(input.caseUrl||'');
  for(var i=0;i<[reference,type,status].length;i++){
    if([reference,type,status][i].length>160)throw new Error('Dato de evento demasiado largo');
  }
  var details=[];
  if(reference)details.push(['Referencia',reference]);
  if(type)details.push(['Tipo',type]);
  if(status)details.push(['Estado',status]);
  var lines=[spec.title,spec.intro].concat(details.map(function(pair){return pair[0]+': '+pair[1];}));
  if(link)lines.push('Consultar expediente (requiere iniciar sesión): '+link);
  lines.push('Mensaje automático. Por favor, no respondas a este correo.');
  lines.push('Para cualquier consulta, contactá con Administración.');
  var text=lines.join('\n\n');
  var detailHtml=details.map(function(pair){
    return '<p style="margin:0 0 10px;color:#dce7e5;"><strong>'+parkingMailTemplateEscape_(pair[0])+':</strong> '+parkingMailTemplateEscape_(pair[1])+'</p>';
  }).join('');
  var action=link?'<p style="margin:24px 0;"><a href="'+parkingMailTemplateEscape_(link)+'" style="display:inline-block;background:#adf3e1;color:#173b35;padding:12px 18px;border-radius:6px;text-decoration:none;font-weight:bold;">Consultar expediente</a></p>':'';
  var html='<!doctype html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>'+
    '<body style="margin:0;padding:24px 10px;background:#303635;font-family:Arial,Helvetica,sans-serif;">'+
    '<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;border-collapse:collapse;">'+
    '<tr><td style="background:#adf3e1;color:#173b35;text-align:center;padding:22px 16px;border-radius:10px 10px 0 0;">'+
    '<div style="font-size:20px;font-weight:bold;">'+parkingMailTemplateEscape_(community)+'</div>'+
    '<div style="font-size:12px;margin-top:8px;">Gestión de acceso y parking de la comunidad</div></td></tr>'+
    '<tr><td style="background:#2c2d2c;color:#e6eeed;padding:26px 24px;">'+
    '<h1 style="font-size:20px;margin:0 0 18px;color:#def5ee;">'+parkingMailTemplateEscape_(spec.title)+'</h1>'+
    '<p style="font-size:14px;line-height:1.55;">'+parkingMailTemplateEscape_(spec.intro)+'</p>'+detailHtml+action+
    '<div style="padding:14px;background:#34443f;color:#c5d9d3;border-radius:6px;font-size:12px;line-height:1.5;">Para consultar el expediente es necesario iniciar sesión en la aplicación.</div>'+
    '<p style="border-top:1px solid #444;margin-top:22px;padding-top:16px;font-size:12px;color:#b8c6c2;"><strong>Mensaje automático.</strong> Por favor, no respondas a este correo.<br>Para cualquier consulta, contactá con Administración.</p>'+
    '<div style="text-align:center;font-size:11px;color:#84938e;margin-top:20px;">'+parkingMailTemplateEscape_(community)+' · Parking Comunidad</div>'+
    '</td></tr></table></body></html>';
  return {eventType:event,subject:spec.subject+' · '+community,textBody:text,htmlBody:html,previewOnly:true};
}
