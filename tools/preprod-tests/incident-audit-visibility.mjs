import fs from 'node:fs';

const read = p => fs.readFileSync(p,'utf8');
const incidents = read('assets/js/supabase/incidents.js');
const admin = read('assets/js/admin/incidents.js');
const renderer = read('assets/js/admin/incident-pdf-renderer.js');

const ok = (cond,msg) => {
  if(!cond){
    console.error('FAIL',msg);
    process.exitCode=1;
  } else {
    console.log('OK  ',msg);
  }
};

ok(incidents.includes("function mapFollowup(row, refs = null"),'followup actor mapping optional');
ok(incidents.includes("mapFollowup(row, null)"),'CONTROL followups strip actor data');
ok(incidents.includes("false\\n      )") || incidents.includes("false\n      )"),'CONTROL incidents strip actor data');

ok(admin.includes("const canSeeActors=!ownerMode&&hasUiRole('ADMIN')"),'UI actor visibility restricted to ADMIN active role');
ok(
  admin.includes('canSeeActors?`<span class="incident-actor">Registrado por ${esc(actor)}</span>`:\'\''),
  'followup actor visible only to ADMIN'
);
ok(admin.includes("actor=x.NombreUsuario||x.Usuario||'Usuario técnico / ROOT'"),'ROOT null followup actor fallback');
ok(admin.includes("incident-technical-grid") && admin.includes("Método de identificación"),'ADMIN identification method visible');
ok(admin.includes("const auditHtml=canSeeActors?"),'incident creator conditional');
ok(admin.includes("const resolutionHtml=r.Estado==='Cerrada'?") && admin.includes("canSeeActors?`<div><small>Cerrada por"),'closer conditional');

const pdfStart=admin.indexOf("async function generateIncidentPdf");
const pdfEnd=admin.indexOf("async function incidents(",pdfStart);
ok(pdfStart>=0,'PDF generator found');
ok(pdfEnd>pdfStart,'PDF generator boundary found');
const pdf=admin.slice(pdfStart,pdfEnd)+'\n'+renderer;
ok(admin.slice(pdfStart,pdfEnd).includes('renderOfficialIncidentPdf(row,housingLabel,'), 'PDF wrapper delegates to canonical renderer');

ok(pdf.includes("heading('Hechos registrados'"),'PDF includes facts section');
ok(pdf.includes("TRAZABILIDAD DEL EXPEDIENTE") && pdf.includes("traceRows"),'PDF includes traceability');
ok(!pdf.includes('NombreUsuario'), 'PDF excludes internal creator names');
ok(!pdf.includes('UsuarioCierre'), 'PDF excludes internal closer names');
ok(!pdf.includes('NombreUsuarioCierre'), 'PDF excludes closer display name');
ok(!pdf.includes('NombreUsuario'), 'PDF excludes follow-up/creator display names');
ok(!pdf.includes('f.Usuario'), 'PDF excludes follow-up actor');
ok(!pdf.includes('row.Usuario'), 'PDF excludes creator or closer actor');
ok(!pdf.includes('Registrado por'), 'PDF excludes identity labels for creation and follow-up');
ok(!pdf.includes('Cerrada por'), 'PDF excludes identity labels for resolution');
ok(pdf.includes("auditLine(`Seguimiento · intento"), 'PDF retains dated follow-up chronology without actor names');
ok(pdf.includes('resolutionBox();'), 'PDF retains resolution and closure comment');
// DOC-01: sealed closed cases always use the backend. The historical browser
// recovery helper may remain defined, but must never be invoked by the UI.
const officialButtonStart=admin.indexOf("const officialPdf=$('#inc-detail-official-pdf');");
const officialButtonEnd=admin.indexOf("const close=$('#inc-detail-close-case');",officialButtonStart);
const officialButton=admin.slice(officialButtonStart,officialButtonEnd);
ok(officialButtonStart>=0 && officialButtonEnd>officialButtonStart &&
   admin.includes("await call('prepareOfficialPdf',{id:r.ID_Incidencia})") &&
   !admin.includes('await uploadIncidentCloseReports(') &&
   !officialButton.includes('generateIncidentPdf(') &&
   !officialButton.includes("officialPdf.textContent='Preparar PDF oficial'") &&
   admin.includes("await call('closeIncident',"),
   'Closed PDF uses sealed server preparation without browser upload or repeated closure');
ok(!admin.includes('prepareIncidentOpeningReports('), 'Browser does not prepare automatic opening attachments');
ok(admin.includes('renderOfficialIncidentPdf(row,housingLabel,'), 'Browser previews still reuse the canonical renderer');
const preparer=read('supabase/functions/parking-notifications/grouped-official-document-preparer.ts');
ok(preparer.includes('renderOfficialEventDocument(document,service)'), 'Server prepares automatic documents through canonical renderer adapter');
ok(preparer.includes('OFFICIAL_PDF_CANONICAL_CONFLICT'), 'Closing document conflicts are blocked');
ok(!pdf.includes('Norma o criterio'), 'PDF excludes rule placeholder');
ok(!pdf.includes('Penalización'), 'PDF excludes duplicated penalty block');
ok(!pdf.includes('Observaciones'), 'PDF excludes redundant observations section');

ok(pdf.includes("heading('Impacto en el índice de cumplimiento'"),'PDF shows compliance impact');
ok(pdf.includes("Imagen no disponible"),'PDF reports missing evidence explicitly');
ok(!pdf.includes("if(options.audience==='OWNER')"),'PDF has unified template');
ok(admin.includes("function incidentPdfFilename(row)"),'PDF canonical filename');
ok(admin.includes("anchor.download=incidentPdfFilename(row)"),'Official PDF uses canonical name');
if(process.exitCode) process.exit(process.exitCode);
console.log('Incident audit visibility/PDF: OK');
