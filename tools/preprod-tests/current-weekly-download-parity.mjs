// Static regression of provisional weekly report isolation.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const edge=read('supabase/functions/parking-notifications/index.ts');
const router=read('assets/js/supabase/router.js');
const ui=read('assets/js/admin/incidents.js');
const bundle=read('assets/js/app.bundle.js');
const start=edge.indexOf("if(action==='download-current-weekly-report')");
const end=edge.indexOf("if(action==='weekly-manual')",start);
assert.ok(start>0&&end>start,'Current weekly action exists');
const action=edge.slice(start,end);
assert.match(action,/await authenticatedAdmin\(req,communityId\)/);
assert.match(action,/currentWeek\(now\)/);
assert.match(action,/buildWorkbook\(community,period,appUrl,now\)/);
assert.match(action,/new Response\(result.bytes/);
assert.match(action,/cache-control':'no-store'/);
// Supabase JS SDK requires 'application/octet-stream' for binary responses to return a Blob.
assert.match(action,/'content-type':'application\/octet-stream'/);
// Ignore comments: the endpoint explicitly documents that it does NOT write to Storage/outbox.
const executableAction=action.replace(/\/\/[^\n]*/g,'');
assert.doesNotMatch(executableAction,/\.storage\b|\boutbox\b|\bsaveReport\s*\(|\bqueue\w*\s*\(|\.(?:update|insert|upsert)\s*\(/i);
assert.match(edge,/provisionalCutoff\?provisionalCutoff.toISOString\(\):weekEnd/);
assert.match(edge,/Estado del informe.*PROVISIONAL/);
assert.match(edge,/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false'/);
assert.match(router,/download-current-weekly-report/);
assert.match(router,/response.data instanceof Blob/);
assert.match(ui,/incident-weekly-current-download/);
assert.match(ui,/Informe_Incidencias_PROVISIONAL_/);
assert.ok(bundle.includes('incident-weekly-current-download'));
console.log('Weekly provisional report: ADMIN/ROOT, in-memory XLSX, Madrid cutoff, no writes/no Gmail: OK');
