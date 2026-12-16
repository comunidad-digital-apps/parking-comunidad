// Real Auth dates in Users screen, no legacy dates and no credential exposure.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const frontend = fs.readFileSync(new URL('../../assets/js/supabase/admin-data.js', import.meta.url), 'utf8');
const edge = fs.readFileSync(new URL('../../supabase/functions/parking-admin/index.ts', import.meta.url), 'utf8');
const management = fs.readFileSync(new URL('../../assets/js/admin/management.js', import.meta.url), 'utf8');
const entry = fs.readFileSync(new URL('../../assets/js/supabase/entry.js', import.meta.url), 'utf8');
const adapter = fs.readFileSync(new URL('../../assets/js/supabase-final-adapter.js', import.meta.url), 'utf8');
const sandbox = {window:{}};
vm.runInNewContext(frontend, sandbox);
const makeApi = (access, fn) => sandbox.window.ParkingSupabaseAdminData({
  listUsers:async()=>[
    {ID_Usuario:'u1',Nombre:'CONTROL',LastAccessAt:'2026-10-24T00:00:00Z'},
    {ID_Usuario:'u2',Nombre:'OWNER',LastAccessAt:'2026-10-26T00:00:00Z'},
    {ID_Usuario:'u3',Nombre:'OTHER',LastAccessAt:'2026-10-28T00:00:00Z'}
  ],
  formOptions:async()=>({housing:[]}),
  listHousing:async()=>[],
  listVehicles:async()=>[],
  listRequests:async()=>[],
  listIncidents:async()=>[],
  parkingAdmin:fn || (async action=>{assert.equal(action,'getUserLastSignIns');return access;})
});
test('Auth dates replace stale imported timestamps; missing login does not fall back',async()=>{
  const api=makeApi({lastSignIns:{u1:'2026-12-16T17:40:00Z',u2:null}});
  const result=await api.managerData({kind:'users'});
  assert.equal(result.rows[0].LastAccessAt,'2026-12-16T17:40:00Z');
  assert.equal(result.rows[1].LastAccessAt,'');
  assert.equal(result.rows[2].LastAccessAt,'');
  assert.equal(result.rows[0].Nombre,'CONTROL');
});
test('administrative API failures propagate instead of showing stale values',async()=>{
  const api=makeApi({},async()=>{throw Error('Auth lookup failed');});
  await assert.rejects(api.managerData({kind:'users'}),/Auth lookup failed/);
});
test('other management screens do not request Auth access data',async()=>{
  const api=makeApi({},async()=>{throw Error('unexpected Auth request');});
  assert.deepEqual((await api.managerData({kind:'housing'})).rows,[]);
});
test('backend access is scoped, authorised and read-only; UI labels sign-in accurately',()=>{
  assert.match(edge,/if \(!isAdmin\) return jsonResponse\(403/);
  assert.match(edge,/if \(action === 'getUserLastSignIns'\)/);
  assert.match(edge,/\.eq\('community_id', actorCommunityId\)/);
  assert.match(edge,/service\.auth\.admin\.listUsers\(\{ page, perPage \}\)/);
  assert.match(edge,/memberIds\.has\(String\(user\.id\)\)/);
  assert.match(edge,/lastSignIns\[user\.id\] = user\.last_sign_in_at \|\| null/);
  assert.match(management,/LastAccessAt:'Último inicio de sesión'/);
  assert.match(entry,/ParkingSupabaseAdminData\(\{[\s\S]*?parkingAdmin[\s\S]*?\}\)/);
  assert.match(adapter,/ParkingSupabaseAdminData\(\{[\s\S]*?parkingAdmin[\s\S]*?\}\)/);
});
