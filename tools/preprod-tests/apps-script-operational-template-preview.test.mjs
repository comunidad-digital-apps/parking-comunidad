// Offline-only render contract. Never imports Apps Script or connects to Gmail.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const source=readFileSync(new URL('../../legacy-apps-script/OperationalEmailTemplates.preview.gs',import.meta.url),'utf8');
const sandbox={URL};
vm.runInNewContext(source,sandbox,{timeout:1000});
const render=sandbox.parkingMailTemplatePreview_;
test('all operational subjects and Apple Mail-inspired HTML render without side effects',()=>{
  const data=[
    ['incident.created',undefined,'Nueva incidencia registrada'],
    ['incident.closed',undefined,'Incidencia resuelta'],
    ['request.created',undefined,'Nueva solicitud recibida'],
    ['request.resolved','approved','Solicitud aprobada'],
    ['request.resolved','rejected','Solicitud rechazada'],
    ['weekly.report',undefined,'Informe semanal de incidencias']
  ];
  for(const [eventType,resolution,subject] of data){
    const row=render({eventType,resolution,reference:'CASO-FICTICIO-001',type:'Prueba',status:'Ficticio',caseUrl:'https://parking.example.invalid/?openIncident=fixture'});
    assert.equal(row.subject,subject+' · Urbanización Flores de Riviera');
    assert.match(row.htmlBody,/Gestión de acceso y parking de la comunidad/);
    assert.match(row.htmlBody,/background:#adf3e1/);
    assert.match(row.htmlBody,/Mensaje automático/);
    assert.match(row.textBody,/CASO-FICTICIO-001/);
    assert.match(row.textBody,/requiere iniciar sesión/);
    assert.equal(row.previewOnly,true);
    assert.doesNotMatch(row.htmlBody,/MailApp|service_role|password\s*[:=]/i);
  }
});
test('escape hostile HTML and never render operator identities',()=>{
  const row=render({eventType:'incident.created',reference:'<img src=x onerror=alert(1)>',type:'" onmouseover="evil',status:"O'Neil"});
  assert.doesNotMatch(row.htmlBody,/<img\\b|<script\\b|\\sonmouseover="/);
  assert.match(row.htmlBody,/&lt;img/);
  assert.match(row.htmlBody,/&quot; onmouseover=/);
  assert.doesNotMatch(row.htmlBody,/actor_user_id|operator_name/);
});
test('fail closed for unsupported events, unsafe links, and sensitive query parameters',()=>{
  assert.throws(()=>render({eventType:'unknown.event'}));
  for(const caseUrl of ['http://parking.example.invalid','https://u:p@parking.example.invalid/','https://parking.example.invalid/?token=abc','https://parking.example.invalid/#secret','javascript:alert(1)','https://parking.example.invalid/?apikey=x']){
    assert.throws(()=>render({eventType:'incident.created',caseUrl}),caseUrl);
  }
});
test('renderer has no transport or access to case data',()=>{
  assert.doesNotMatch(source,/MailApp\.sendEmail|GmailApp\.sendEmail|fetch\(|UrlFetchApp|PropertiesService|SpreadsheetApp/);
  const row=render({eventType:'incident.closed'});
  assert.equal(Object.keys(row).sort().join(','),'eventType,htmlBody,previewOnly,subject,textBody');
});
