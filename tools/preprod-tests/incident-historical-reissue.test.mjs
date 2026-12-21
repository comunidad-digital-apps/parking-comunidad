import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=path=>fs.readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const edge=read('supabase/functions/parking-notifications/index.ts');
const reissue=read('supabase/functions/parking-notifications/historical-pdf-reissue.ts');
const front=read('assets/js/admin/incidents.js');
const renderer=read('assets/js/admin/incident-pdf-renderer.js');
const correctionMigration=read('supabase/migrations/20261221123000_historical_pdf_visual_correction_v2.sql');
const router=read('assets/js/supabase/router.js');
const migration=read('supabase/migrations/20261221100000_historical_pdf_reissue.sql');

test('later historical issuance does not masquerade as original sealed PDF',()=>{
  assert.match(renderer,/INFORME HISTORICO - EMISION POSTERIOR - NO ES SELLO ORIGINAL/);
  assert.match(renderer,/Fecha real de emision:/);
  assert.match(renderer,/bottom=historicalReissue\?25:17/);
  assert.doesNotMatch(front,/doc\.text\('INFORME HISTORICO/);
  assert.match(front,/requireAllPhotos:true,historicalReissue:true/);
  assert.match(reissue,/informe-historico-emision-posterior\.pdf/);
  assert.match(migration,/document_kind = 'HISTORICAL_REISSUE'/);
  assert.doesNotMatch(reissue,/update\(\{state:'Cerrada'/);
});

test('manual-only authorization, allowlist and source fingerprint checked twice',()=>{
  assert.match(edge,/authenticatedAdmin\(req,incident.community_id\)/);
  assert.match(edge,/PARKING_HISTORICAL_PDF_REISSUE_ENABLED/);
  assert.match(edge,/PARKING_HISTORICAL_PDF_ALLOWED_IDS/);
  assert.match(edge,/historical-pdf-preflight/);
  assert.match(edge,/historical-pdf-issue/);
  assert.match(reissue,/options\.sourceHash!==source\.source_sha256/);
  assert.match(reissue,/confirmation!=='EMITIR HISTORICO'/);
  assert.match(reissue,/HISTORICAL_PDF_CASE_NOT_ELIGIBLE/);
  assert.match(reissue,/HISTORICAL_PDF_NOT_PRE_CUTOVER/);
  assert.match(reissue,/HISTORICAL_PDF_ORIGINAL_EXISTS/);
  assert.match(reissue,/HISTORICAL_PDF_SEALED_CASE/);
});

test('photos, followups and immutable documents checked',()=>{
  assert.match(reissue,/file_objects/);
  assert.match(reissue,/incident_followups/);
  assert.match(reissue,/HISTORICAL_PDF_EVIDENCE_UNAVAILABLE/);
  assert.match(reissue,/HISTORICAL_PDF_INITIAL_EVIDENCE_UNVERIFIED/);
  assert.match(reissue,/upsert:false/);
  assert.match(reissue,/pdf_sha256:pdfHash/);
  assert.match(migration,/before update or delete/);
  assert.match(migration,/from public, anon, authenticated/);
  assert.match(migration,/to service_role/);
});

test('no automatic issuance; ADMIN reviews PDF before one-time submission',()=>{
  assert.match(front,/reviewHistoricalIncidentPdf/);
  assert.match(front,/id="hist-pdf-preview"/);
  assert.match(front,/id="hist-pdf-confirm" disabled/);
  assert.match(front,/preview\.onclick=\(\)=>\{confirm\.disabled=false;\}/);
  assert.match(front,/uploadHistoricalPdf/);
  assert.match(router,/case 'inspectHistoricalPdf'/);
  assert.match(router,/case 'uploadHistoricalPdf'/);
  const action=edge.slice(edge.indexOf("if(action==='historical-pdf-preflight'"),
    edge.indexOf("if(action==='prepare-official-pdf'"));
  assert.ok(action.length>100,'separate historical endpoints');
  assert.doesNotMatch(action,/release_state\s*=/);
  assert.doesNotMatch(action,/sendWithPrimaryFailover|sendEmail|processGroupedDispatch/);
});

test('owner download resolves original first, otherwise distinct historical object',()=>{
  assert.match(edge,/if\(!await privateObjectExists\(expected\)\)\{/);
  assert.match(edge,/historicalPathExpected/);
  assert.match(edge,/document_kind:'HISTORICAL_REISSUE'/);
  assert.match(edge,/authenticatedOfficialPdfReader\(req,incident\)/);
  assert.match(front,/documentKind==='HISTORICAL_REISSUE'/);
  assert.match(front,/downloadIncidentPdfFile\(result\.url,row,result\.document_kind/);
});


test('V2 is immutable, gated, manually reviewed and never overwrites V1',()=>{
  assert.match(renderer,/INFORME HISTORICO RECTIFICADO V2 - NO ES SELLO ORIGINAL/);
  assert.match(reissue,/informe-historico-emision-posterior-v2\.pdf/);
  assert.match(reissue,/HISTORICAL_PDF_CORRECTION_SOURCE_DRIFT/);
  assert.match(reissue,/HISTORICAL_PDF_CORRECTION_ALREADY_ISSUED/);
  assert.match(reissue,/HISTORICAL_PDF_CORRECTION_ORIGINAL_REQUIRED/);
  assert.match(reissue,/original_pdf_sha256:source\.old\.pdf_sha256/);
  assert.match(reissue,/upsert:false/);
  assert.match(edge,/PARKING_HISTORICAL_PDF_CORRECTION_ENABLED/);
  assert.match(edge,/historical-pdf-correction-preflight/);
  assert.match(edge,/historical-pdf-correction-issue/);
  assert.match(edge,/download-original-historical-pdf/);
  assert.match(edge,/HISTORICAL_REISSUE_CORRECTED_V2/);
  assert.match(front,/historicalCorrection:correction/);
  assert.match(front,/confirmation:'RECTIFICAR INFORME HISTORICO V2'/);
  assert.match(front,/uploadHistoricalPdfCorrection/);
  assert.match(router,/case 'inspectHistoricalPdfCorrection'/);
  assert.match(router,/case 'uploadHistoricalPdfCorrection'/);
  assert.match(router,/case 'downloadHistoricalPdfOriginal'/);
  assert.match(correctionMigration,/before update or delete/);
  assert.match(correctionMigration,/from public, anon, authenticated/);
});
