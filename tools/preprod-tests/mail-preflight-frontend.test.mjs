// Read-only Resend preflight frontend contract; no Supabase/Resend calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ui=fs.readFileSync(new URL('../../assets/js/admin/mail-test.js',import.meta.url),'utf8');
const router=fs.readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8');
const edge=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
const bundle=fs.readFileSync(new URL('../../assets/js/app.bundle.js',import.meta.url),'utf8');
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const context={esc,console,uiText:text=>text};
vm.createContext(context);
vm.runInContext(ui,context);
const aliases=[
 ['incident.created','incident-notification'],
 ['incident.closed','incidencia-cerrada'],
 ['request.created','parking-request-notice'],
 ['request.resolved','solicitud-resuelta'],
 ['weekly.report','weekly-incident-report']
];
const result=(overrides={})=>({
 readOnly:true,preflightSendsNoMail:true,contractVersion:'mail-release-e1-v1',
 edgeCapabilities:{compactDwelling:true,detailedTemplateDiff:true,requestPreview:true},templates:{
  ready:true,templates:aliases.map(([event,alias])=>({
    event,alias,published:true,variablesMatch:true,senderMatches:true,
    expectedVariables:['X'],actualVariables:['X'],missingVariables:[],extraVariables:[]
  }))
 },queueAvailable:true,counts:{pending:3,held:11},gates:{
  killSwitchDisabled:false,groupedEnabled:false,dryRun:true,testMailEnabled:false
 },...overrides
});
test('preflight only trusts read-only Edge responses with all five event types',()=>{
 assert.equal(context.verifyResendPreflightContract(result()),true);
 assert.equal(context.verifyResendPreflightContract(result({readOnly:false})),false);
 assert.equal(context.verifyResendPreflightContract(result({preflightSendsNoMail:false})),false);
 assert.equal(context.verifyResendPreflightContract(result({contractVersion:'legacy'})),false);
 assert.equal(context.verifyResendPreflightContract(result({
   edgeCapabilities:{compactDwelling:true,detailedTemplateDiff:true,requestPreview:false}
 })),false);
 assert.equal(context.verifyResendPreflightContract(result({
   templates:{ready:true,templates:result().templates.templates.slice(0,4)}
 })),false);
});
test('preflight flags and identities render without injecting provider text',()=>{
 const normal=context.formatResendPreflight(result());
 assert.match(normal,/incident-notification/);
 assert.match(normal,/weekly-incident-report/);
 assert.match(normal,/Envíos bloqueados según flags consultados/);
 assert.match(normal,/NO valida el diseño HTML/);
 const unsafe=context.formatResendPreflight(result({gates:{
   killSwitchDisabled:true,groupedEnabled:true,dryRun:false,testMailEnabled:true
 }}));
 assert.match(unsafe,/la configuración no coincide con el modo seguro/);
 assert.match(unsafe,/PARKING_TEST_MAIL_ENABLED=true/);
 assert.match(unsafe,/PARKING_GROUPED_EMAIL_ENABLED=true/);
 const changed=result();
 changed.templates.templates[0].missingVariables=['DWELLING'];
 changed.templates.templates[0].extraVariables=['OLD_FIELD'];
 const changedHtml=context.formatResendPreflight(changed);
 assert.match(changedHtml,/Faltan: DWELLING/);
 assert.match(changedHtml,/Sobran: OLD_FIELD/);
 const malicious=result();
 malicious.templates.templates[0].error='<img src=x onerror=alert(1)>';
 const rendered=context.formatResendPreflight(malicious);
 assert.doesNotMatch(rendered,/<img/);
 assert.match(rendered,/&lt;img/);
});
test('user must click read-only check, no automatic send or worker',()=>{
 assert.match(ui,/id="mail-preflight-check"/);
 assert.match(ui,/checkButton\.onclick=async/);
 assert.match(ui,/call\('adminMailPreflight'\)/);
 assert.match(router,/case 'adminMailPreflight':/);
 assert.match(router,/action:'operational-preflight'/);
 assert.match(router,/if\(boot\.user\.IsRoot!==true\)/);
 assert.match(edge,/if\(action==='operational-preflight'\)/);
 assert.match(edge,/preflightSendsNoMail:true/);
 assert.match(edge,/RESEND_PREFLIGHT_API_KEY/);
 assert.match(bundle,/function verifyResendPreflightContract/);
 assert.match(bundle,/id="mail-preflight-check"/);
 assert.match(ui,/Vivienda vinculada actualmente \(referencia\)/);
 assert.match(ui,/Solicitud creada/);
 assert.match(ui,/Solicitud resuelta/);
 assert.match(ui,/No requiere adjunto/);
});
test('closed formerly unregistered plate preserves original reason and blocks creation test',()=>{
 assert.match(ui,/Motivo registrado al ocurrir el hecho/);
 assert.match(ui,/La matrícula figura como no registrada en el motivo original/);
 assert.match(ui,/Esto no confirma su situación en la fecha del hecho/);
 const adminBackend=fs.readFileSync(new URL(
   '../../supabase/functions/parking-notifications/admin-mail-test.ts',import.meta.url),'utf8');
 assert.match(adminBackend,/caseRow\.state==='Abierta'/);
});

test('preview contract rejects a legacy Edge even if variables look valid',()=>{
 const base={
  readOnly:true,contractVersion:'mail-release-e1-v1',
  edgeCapabilities:{compactDwelling:true,requestPreview:true},
  eventType:'request.created',plate:'1234ABC',dwellingLabel:'Bloque 3, 2 A',
  dwellingVerified:true,registrationAt:'2026-12-10T10:00:00Z',
  template:{id:'parking-request-notice',variables:{
   REFERENCE:'ref',REQUEST_TYPE:'Reemplazo',PLATE:'1234ABC',
   DWELLING:'Bloque 3, 2 A',CREATED_AT:'10/12/2026, 11:00',
   CASE_URL:'https://floresderiviera.github.io/parking-comunidad/?openRequest=ref'
  }}
 };
 assert.equal(context.verifyAdminEmailPreviewContract(base),true);
 assert.equal(context.verifyAdminEmailPreviewContract({...base,contractVersion:'legacy'}),false);
 assert.equal(context.verifyAdminEmailPreviewContract({...base,edgeCapabilities:{compactDwelling:true,requestPreview:false}}),false);
});

test('HTML fingerprints are shown read-only, without rendering provider HTML',()=>{
 const audited=result();
 audited.templates.templates[0].htmlSha256='a'.repeat(64);
 audited.templates.templates[0].htmlBytes=2048;
 audited.templates.templates[0].unusedDeclaredVariables=['PLATE'];
 audited.templates.templates[0].hasUnpublishedVersions=true;
 const rendered=context.formatResendPreflight(audited);
 assert.match(rendered,/HTML SHA-256: a{64}/);
 assert.match(rendered,/Variables declaradas sin uso: PLATE/);
 assert.match(rendered,/cambios en borrador no publicados/);
 assert.match(rendered,/NO valida el diseño HTML frente al original/);
 const hostile=result();
 hostile.templates.templates[0].unusedDeclaredVariables=['<svg onload=alert(1)>'];
 assert.doesNotMatch(context.formatResendPreflight(hostile),/<svg/);
 assert.match(context.formatResendPreflight(hostile),/&lt;svg/);
});
