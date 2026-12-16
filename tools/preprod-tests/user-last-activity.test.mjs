// User activity in management is not an Auth login.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const frontend=fs.readFileSync(new URL('../../assets/js/supabase/admin-data.js',import.meta.url),'utf8');
const backend=fs.readFileSync(new URL('../../supabase/functions/parking-admin/index.ts',import.meta.url),'utf8');
const management=fs.readFileSync(new URL('../../assets/js/admin/management.js',import.meta.url),'utf8');
const bundle=fs.readFileSync(new URL('../../assets/js/app.bundle.js',import.meta.url),'utf8');
const sandbox={window:{}};vm.runInNewContext(frontend,sandbox);
function fixture(action) {
 return sandbox.window.ParkingSupabaseAdminData({
  listUsers:async()=>[{ID_Usuario:'ana',LastAccessAt:'2026-10-28'},{ID_Usuario:'eduardo',LastAccessAt:'2026-10-26'}],
  formOptions:async()=>({housing:[]}),listHousing:async()=>[],
  listVehicles:async()=>[],listRequests:async()=>[],listIncidents:async()=>[],parkingAdmin:action
 });
}
test('shows newest timestamp from backend, including login-only users',async()=>{
 const api=fixture(async name=>{
  assert.equal(name,'getUserLastActivities');
  return {lastActivities:{ana:'2026-12-08T10:30:34Z',eduardo:'2026-12-03T18:10:37Z'}};
 });
 const res=await api.managerData({kind:'users'});
 assert.equal(res.rows[0].LastActivityAt,'2026-12-08T10:30:34Z');
 assert.equal(res.rows[1].LastActivityAt,'2026-12-03T18:10:37Z');
 assert.equal(res.rows[0].LastAccessAt,'2026-10-28');
});
test('failed or missing combined data never silently fall back to imported timestamp',async()=>{
 await assert.rejects(fixture(async()=>{throw Error('offline');}).managerData({kind:'users'}),/offline/);
 await assert.rejects(fixture(async()=>({})).managerData({kind:'users'}),/No se pudo obtener/);
});
test('read-only action takes four sources, actor scope and pagination',()=>{
 const a=backend.slice(backend.indexOf("if (action === 'getUserLastActivities')"),backend.indexOf("if (action === 'getUserLastSignIns')"));
 assert.ok(a.length>300);
 for(const table of ['qr_controls','plate_controls','incidents','incident_followups'])assert.ok(a.includes("table: '"+table+"'"));
 assert.ok(a.includes("actor: 'user_id'"));
 assert.ok(a.includes("actor: 'created_by'"));
 assert.ok(a.includes("service.from('audit_log')"));
 assert.ok(a.includes("service.auth.admin.listUsers({ page, perPage })"));
 assert.ok(a.includes("user.last_sign_in_at || null"));
 assert.ok(a.includes("memberIds.has(id) && timestamp"));
 assert.ok(a.includes("No se pudo completar el historial de accesos Auth."));

 assert.ok(a.includes("'id,actor_user_id,occurred_at,action,entity'"));
 assert.ok(a.includes(".eq('source', 'APPLICATION')"));
 assert.ok(a.includes("String(row.actor_user_id || '')"));
 assert.ok(!a.includes("String(row.user_id || '')"));
 assert.ok(a.includes("startsWith('ROOT_')"));
 assert.ok(a.includes("No se pudo completar el historial de auditoría"));
 assert.ok(a.includes(".eq('community_id', actorCommunityId)"));
 assert.ok(a.includes("if (!completed) throw"));
 assert.ok(backend.indexOf("if (!isAdmin) return jsonResponse(403")<backend.indexOf("if (action === 'getUserLastActivities')"));
 assert.match(management,/LastActivityAt:'Última actividad'/);
 assert.match(bundle,/LastActivityAt:'Última actividad'/);
});
