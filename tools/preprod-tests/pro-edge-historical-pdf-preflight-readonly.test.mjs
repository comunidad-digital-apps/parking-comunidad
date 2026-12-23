import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const range=entry.slice(entry.indexOf("if(action==='historical-pdf-preflight'||"),entry.indexOf("if(action==='inspect-doc01-1713mst-readonly')"));
test('PRE historical preflight actions ported to PRO without issue/correction mutations',()=>{
 assert.ok(range.length>1700);
 for(const str of ["await authenticatedAdmin(req,incident.community_id)",
  "PARKING_HISTORICAL_PDF_CORRECTION_ENABLED",
  "PARKING_HISTORICAL_PDF_REISSUE_ENABLED",
  "PARKING_HISTORICAL_PDF_ALLOWED_IDS",
  "inspectHistoricalPdfCorrection(service,incidentId)",
  "inspectHistoricalPdfReissue(service,incidentId)",
  "reason:'DISABLED'","reason:'NOT_ALLOWLISTED'",
  "reason:'ARCHIVED_F11_4'"])
   assert.ok(range.includes(str),'missing guard '+str);
 for(const str of ["saveHistoricalPdfCorrection(", "saveHistoricalPdfReissue(",
   ".upload(", ".insert(", ".upsert(", ".update(", ".delete("])
   assert.ok(!range.includes(str),'unexpected mutation '+str);
});
test('historical F11.4 cases excluded and existing PRO transports guarded',()=>{
 for(const id of ['2014a6da-6004-4356-ae14-49387033ef93',
 'e4a07773-41f3-4c97-98bf-685db20057cf',
 '82e98a03-9a8f-4a96-bb6f-b3233b769272'])assert.ok(range.includes(id));
 assert.ok(entry.includes('const OPERATIONAL_EMAILS_DISABLED = true;'));
 assert.ok(entry.includes("if(action==='operational-preflight')"));
 assert.ok(entry.includes("if(action==='prepare-official-pdf')"));
 assert.ok(entry.includes("if(action==='tick')"));
 assert.ok(!entry.includes("action==='historical-pdf-issue'"));
 assert.ok(!entry.includes("action==='historical-pdf-correction-issue'"));
});
