import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const helper=readFileSync('supabase/functions/parking-notifications/official-pdf-readonly-inspector.ts','utf8');
test('PRO DOC01 ROOT-only inspector is allowlisted and read-only',()=>{
 assert.ok(entry.includes("if(action==='inspect-doc01-1713mst-readonly')"));
 assert.ok(entry.includes("if(String(body.incident_id||'')!==DOC01_REVIEW_INCIDENT)"));
 assert.ok(entry.includes("profile.is_root!==true||profile.state!=='Activo'"));
 assert.ok(entry.includes('inspect1713MstOfficialPdf(service)'));
 assert.ok(helper.includes("binary_comparison"));
 assert.ok(!helper.includes('.upload(')&&!helper.includes('.update(')&&!helper.includes('.insert('));
});
test('existing PRO mail disable guard and weekly report behavior remain in source',()=>{
 assert.ok(entry.includes('const OPERATIONAL_EMAILS_DISABLED = true;'));
 assert.ok(entry.includes("if(action==='tick')"));
 assert.ok(entry.includes("if(action==='download-current-weekly-report')"));
 assert.ok(entry.includes("if(action==='weekly-manual')"));
 assert.ok(entry.includes("if(action==='download-official-pdf')"));
 // PR #270 promotes the existing PRE preparation endpoint into PRO.
 // This action can write a PDF when invoked, but the ROOT inspector stays read-only.
 assert.ok(entry.includes("if(action==='prepare-official-pdf')"));
 assert.ok(entry.includes("if(action==='inspect-doc01-1713mst-readonly')"));
});
