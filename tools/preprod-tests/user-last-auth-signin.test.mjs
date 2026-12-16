// Legacy Auth last-sign-in endpoint remains available for compatibility;
// user management now displays operational activity instead.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const edge = fs.readFileSync(new URL('../../supabase/functions/parking-admin/index.ts', import.meta.url), 'utf8');
const management = fs.readFileSync(new URL('../../assets/js/admin/management.js', import.meta.url), 'utf8');
const entry = fs.readFileSync(new URL('../../assets/js/supabase/entry.js', import.meta.url), 'utf8');
const adapter = fs.readFileSync(new URL('../../assets/js/supabase-final-adapter.js', import.meta.url), 'utf8');

test('existing Auth endpoint is still scoped, gated, read-only and available to existing clients',()=>{
  assert.match(edge,/if \(!isAdmin\) return jsonResponse\(403/);
  assert.match(edge,/if \(action === 'getUserLastSignIns'\)/);
  assert.match(edge,/\.eq\('community_id', actorCommunityId\)/);
  assert.match(edge,/service\.auth\.admin\.listUsers\(\{ page, perPage \}\)/);
  assert.match(edge,/memberIds\.has\(String\(user\.id\)\)/);
  assert.match(edge,/lastSignIns\[user\.id\] = user\.last_sign_in_at \|\| null/);
});

test('User management switches to last activity while both adapters inject parkingAdmin',()=>{
  assert.match(management,/LastActivityAt:'Última actividad'/);
  assert.doesNotMatch(management,/LastAccessAt:'Último inicio de sesión'/);
  assert.match(entry,/ParkingSupabaseAdminData\(\{[\s\S]*?parkingAdmin[\s\S]*?\}\)/);
  assert.match(adapter,/ParkingSupabaseAdminData\(\{[\s\S]*?parkingAdmin[\s\S]*?\}\)/);
});
