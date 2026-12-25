import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const edge=fs.readFileSync(new URL('../../supabase/functions/parking-admin/index.ts',import.meta.url),'utf8');
const start=edge.indexOf("if (action === 'getUserLastActivities') {");
const end=edge.indexOf("if (action === 'backupExport') {",start);
const body=edge.slice(start,end);
test('PRE user activity operation is handled before user-target actions',()=>{
 assert.ok(start>0&&end>start);
 assert.equal(edge.split("if (action === 'getUserLastActivities')").length,2);
 assert.ok(end<edge.indexOf("const targetId = String(payload.id || payload.ID_Usuario || '')"));
 assert.ok(body.includes("return jsonResponse(200, { lastActivities }, origin)"));
});
test('ADMIN only; read-only by actual actor in community; complete pages',()=>{
 assert.ok(edge.indexOf("if (!isAdmin) return jsonResponse(403")<start);
 for(const [table,actor] of [['qr_controls','user_id'],['plate_controls','user_id'],['incidents','created_by'],['incident_followups','created_by']])
   assert.ok(body.includes("{ table: '"+table+"', actor: '"+actor+"' }"));
 assert.ok(body.includes("service.from('audit_log')"));
 assert.ok(body.includes(".eq('source', 'APPLICATION')"));
 assert.ok(body.includes("String(row.actor_user_id || '')"));
 assert.ok(body.includes("service.auth.admin.listUsers({ page, perPage })"));
 assert.ok(body.includes("memberIds.has(id) && timestamp"));
 assert.ok(body.includes("if (!completed) throw"));
});
test('existing PRO actions retained',()=>{
 for(const a of ['backupExport','systemPing','legacyBackupStatus','saveUser','sendPasswordReset','generateTemporaryPassword','closeSessions'])
   assert.ok(edge.includes("if (action === '"+a+"')"));
 assert.ok(edge.includes("if (!targetId) throw new Error('Usuario no indicado.')"));
});
