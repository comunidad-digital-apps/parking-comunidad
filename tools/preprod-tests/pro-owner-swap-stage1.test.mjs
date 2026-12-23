// Safe, non-mutating checks for the selective PRO integration stage.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const sources=[
  'assets/js/i18n.js','assets/js/core.js','assets/js/compliance.js',
  'assets/js/records-shared.js','assets/js/auth-navigation.js',
  'assets/js/admin/dashboard.js','assets/js/admin/management.js',
  'assets/js/admin/advanced.js','assets/js/control/control.js',
  'assets/js/admin/requests.js','assets/js/admin/incident-pdf-renderer.js',
  'assets/js/admin/incidents.js',
  'assets/js/admin/audit.js','assets/js/owner/owner.js'
];
const expected=sources.map(p=>read(p).trimEnd()).join('\n')+'\n';
assert.equal(read('assets/js/app.bundle.js'),expected,
  'PRO bundle must be reproducible from the actual source modules');
const owner=read('assets/js/owner/owner.js');
const i18n=read('assets/js/i18n.js');
const css=read('assets/css/app.css');
const management=read('assets/js/admin/management.js');
const incidents=read('assets/js/admin/incidents.js');
const nav=read('assets/js/auth-navigation.js');
const entry=read('index.html');
assert.match(owner,/function ownerHomeSwapWizard\(/);
assert.match(owner,/owner-home-house-exchange/);
assert.match(owner,/assignVehicleSlot/);
for(const key of ['reserveOne','reserveCount','qrUnchanged']){
  assert.ok(i18n.includes(key+':'),'Missing swap translation key: '+key);
  assert.ok(owner.includes('ownerSwap.'+key),'Missing UI use of translation: '+key);
}
assert.match(css,/\.owner-swap-choice/);
assert.match(management,/\['Activo','Desasignado'\]\.includes\(v\.Estado\)/);
assert.match(nav,/docs\/user-manual\/manual\.html\?lang=/);
assert.match(incidents,/async function openIncidentPdfForRow\(/);
assert.match(incidents,/function consumeIncidentPdfDeepLink\(/);
assert.match(incidents,/async function uploadIncidentCloseReports\(/);
assert.match(incidents,/await call\('prepareOfficialPdf',\{id:r.ID_Incidencia\}\)/);
assert.doesNotMatch(incidents,/await uploadIncidentCloseReports\(/);
assert.match(read('assets/js/supabase/router.js'),/case 'prepareOfficialPdf'/);
assert.match(owner,/await openIncidentPdfForRow\(incident,/);
assert.match(owner,/consumeIncidentPdfDeepLink\(preset\.incidentId\)/);
const pdfReadHelper=incidents.match(/async function openIncidentPdfForRow[\s\S]*?\nfunction consumeIncidentPdfDeepLink/);
assert.ok(pdfReadHelper,'Missing owner PDF read helper contract');
assert.match(pdfReadHelper[0],/row\.Estado!==\'Cerrada\'\)return generateIncidentPdf\(row,housingLabel,\{requireAllPhotos:true\}\)/);
assert.match(pdfReadHelper[0],/call\(\'downloadIncidentPdf\',\{id:row\.ID_Incidencia\}\)/);
assert.ok(!pdfReadHelper[0].includes('uploadIncidentCloseReports'),
  'Reading a closed PDF must not regenerate or upload the official report');
assert.equal((incidents.match(/uploadIncidentCloseReports\(/g)||[]).length,1,
  'Historical upload helper remains defined, but no closed-case UI may invoke it');
assert.match(entry,/window\.PARKING_LAST_SCAN_RPC_ENABLED\s*=\s*true\s*;/,
  'PRO must enable the actual global last-scan RPC flag consumed by the incident adapter');
assert.ok(!/INITIAL_PUBLIC_SETTINGS\s*=\s*\{[^}]*PARKING_LAST_SCAN_RPC_ENABLED/s.test(entry),
  'The last-scan feature flag must not be nested in INITIAL_PUBLIC_SETTINGS');
assert.match(entry,/app\.bundle\.js\?v=pro-owner-pre-parity-20261223-v1/,'PRO must fetch the current DOC-01-compatible bundle');
assert.match(entry,/app\.css\?v=pro-f09-f11-dossiers-20261222-v1/,'CSS must use the current incident release cache version');
// Frontend parity gate after PRE to PRO full promotion (backend unchanged).
const adapterEvidence=read('assets/js/supabase/evidence.js');
const adapterIncidents=read('assets/js/supabase/incidents.js');
const adapterRouter=read('assets/js/supabase/router.js');
const advanced=read('assets/js/admin/advanced.js');
const manual=read('docs/user-manual/manual.html');
assert.ok(adapterEvidence.includes('expected_count: expectedCount'),
  'PRE evidence integrity count must remain paired with new incident calls');
assert.ok(adapterIncidents.includes('registerEvidence(photo, row.id, null, photos.length)'),
  'New incident evidence must include the expected original photo count');
assert.ok(adapterRouter.includes("case 'rootIncidentMaintenancePreview'"),
  'Frontend ROOT maintenance must use the existing protected router action');
assert.ok(adapterRouter.includes("download-official-pdf"),
  'Preserve the authenticated official-PDF link');
assert.ok(incidents.includes('rootIncidentMaintenancePreview'),
  'PRE incident management UI must remain present');
assert.ok(advanced.includes('parkingOwnerScoreScope'),
  'The owner portfolio score UI must use the shared client scorer');
assert.ok(!advanced.includes('adminMailTestView('),
  'Do not expose operational mail-test sends in this frontend release');
const canonicalPdf=read('assets/js/admin/incident-pdf-renderer.js');
assert.match(canonicalPdf,/async function renderOfficialIncidentPdf\(/,
  'Use the canonical PRE PDF renderer rather than a second independent implementation');
assert.match(incidents,/await renderOfficialIncidentPdf\(row,housingLabel,/,
  'PRO report creation must call the same renderer as PRE');
assert.equal((incidents.match(/async function generateIncidentPdf\(/g)||[]).length,1,
  'Keep a single frontend PDF generation entrypoint');
assert.ok(!fs.existsSync('assets/js/admin/mail-test.js'),
  'Operational ROOT mail testing is a separately approved release');
for(const name of [
  'docs/user-manual/Manual_Usuario_Parking_Comunidad_ES.md',
  'docs/user-manual/Community_Parking_User_Manual_EN.md',
  'docs/user-manual/media/inicio-es.svg',
  'docs/user-manual/media/vehiculos-es.svg'
])assert.ok(fs.existsSync(name),'Current manual asset missing: '+name);
assert.ok(manual.includes('lang'),'The shared HTML manual must support language selection');
console.log('PASS: Stage 1 owner flow, QR reserve, i18n, manual, bundle and PDF guards');
