// The single official renderer may be used for manual preview/download in the
// browser, but notification attachments are prepared by the Deno worker only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const ui=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const backend=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
const router=fs.readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8');
const preparation=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/grouped-official-document-preparer.ts',import.meta.url),'utf8');
const renderer=fs.readFileSync(new URL('../../assets/js/admin/incident-pdf-renderer.js',import.meta.url),'utf8');
test('the browser does not race the server by uploading opening documents',()=>{
  assert.doesNotMatch(ui,/prepareIncidentOpeningReports|uploadIncidentOpeningPdf/);
  assert.doesNotMatch(router,/uploadIncidentOpeningPdf/);
  assert.doesNotMatch(backend,/upload-opening-pdf|authenticatedOpeningPdfWriter/);
});
test('manual browser downloads and Deno both reuse exactly one renderer',()=>{
  assert.match(ui,/renderOfficialIncidentPdf\(row,housingLabel,/);
  assert.match(renderer,/async function renderOfficialIncidentPdf/);
  assert.match(preparation,/renderOfficialEventDocument\(document,service\)/);
  assert.match(backend,/PARKING_DOCUMENT_PREPARATION_ENABLED/);
});
test('new incident registration persists photos before database seal',()=>{
  const incident=fs.readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
  assert.match(incident,/await registerEvidence\(photo, row\.id, null, photos\.length\)/);
  assert.doesNotMatch(incident,/generateIncidentPdf|uploadIncidentOpeningPdf/);
});
