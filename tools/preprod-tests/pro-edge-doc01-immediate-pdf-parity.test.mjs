import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const prep=readFileSync('supabase/functions/parking-notifications/grouped-official-document-preparer.ts','utf8');
test('PRO DOC-01 immediate official closing PDF action matches PRE contract',()=>{
 assert.ok(entry.includes("if(action==='prepare-official-pdf')"));
 assert.ok(entry.includes("prepareGroupedOfficialPdfs("));
 assert.ok(entry.includes("service,{enabled:true,limit:1,incidentId:incident.id}"));
 assert.ok(entry.includes("if(incident.state!=='Cerrada')"));
 assert.ok(entry.includes("authenticatedAdmin(req,incident.community_id)"));
 assert.ok(entry.includes("event_snapshot?.official_document?.schema!=='parking-official-document-v1'"));
 assert.ok(entry.includes("Closing event timestamp mismatch"));
 assert.ok(entry.includes("Linked official PDF is missing; document review required"));
 assert.ok(entry.includes("Official PDF binding not confirmed"));
 assert.ok(entry.includes("if(result.ready!==1 || result.blocked!==0)"));
});
test('existing PRO mail disable guard and weekly routines are preserved',()=>{
 assert.ok(entry.includes('const OPERATIONAL_EMAILS_DISABLED = true;'));
 assert.ok(entry.includes("if(action==='tick')"));
 assert.ok(entry.includes("if(action==='weekly-manual')"));
 assert.ok(entry.includes("if(action==='download-current-weekly-report')"));
 assert.ok(entry.includes("if(action==='download-official-pdf')"));
 assert.ok(entry.includes("if(action==='inspect-doc01-1713mst-readonly')"));
 assert.ok(!entry.includes("const OPERATIONAL_EMAILS_DISABLED = Deno.env.get"));
});
test('document preparer keeps no-overwrite and sealed-snapshot safeguards',()=>{
 assert.ok(prep.includes("incident.closed"));
 assert.ok(prep.includes("parking-official-document-v1"));
 assert.ok(prep.includes("attachment_path"));
});
