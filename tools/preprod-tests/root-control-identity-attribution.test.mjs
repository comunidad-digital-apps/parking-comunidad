import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const migration=fs.readFileSync('supabase/migrations/20261216150000_root_control_actor_identity.sql','utf8');
const read=fs.readFileSync('docs/sql/ROOT_CONTROL_ATTRIBUTION_PREFLIGHT_2026-12-16.sql','utf8');
const apply=fs.readFileSync('docs/sql/ROOT_CONTROL_ATTRIBUTION_APPLY_2026-12-16.sql','utf8');

test('only QR and plate controls get ROOT identity trigger',()=>{
  assert.match(migration,/before insert on public\.qr_controls/);
  assert.match(migration,/before insert on public\.plate_controls/);
  assert.match(migration,/private\.is_root\(\)/);
  assert.match(migration,/private\.technical_root_accounts/);
  assert.match(migration,/cm\.community_id = new\.community_id/);
  assert.match(migration,/cm\.roles @> array\['CONTROL'\]::text\[\]/);
  assert.match(migration,/cardinality\(v_functional_users\).*<> 1/);
  assert.match(migration,/new\.user_id := v_functional_users\[1\]/);
  assert.match(migration,/'actor_role','ROOT'/);
  assert.match(migration,/'original_auth_actor_id'/);
  assert.match(migration,/new\.user_id is not null/);
  assert.match(migration,/auth\.role\(\)/);
  assert.match(migration,/'SUPABASE'/);
  assert.doesNotMatch(migration,/create or replace function public\.resolve_parking_control/);
  assert.doesNotMatch(migration,/\bupdate public\./i);
  assert.doesNotMatch(migration,/\bpublic\.(incidents|incident_followups)\b/i);
});

test('manual historic attribution is OFF, bounded and fails closed',()=>{
  assert.match(apply,/v_approved boolean := false/);
  assert.match(apply,/if not v_approved then\s+raise exception/);
  assert.match(apply,/2026-12-01 00:00:00/);
  assert.match(apply,/2026-12-17 00:00:00/);
  assert.match(apply,/v_qr <> 115 or v_plate <> 317/);
  assert.match(apply,/v_updated_qr <> 115 or v_updated_plate <> 317/);
  assert.match(apply,/not \(q\.metadata \? 'actor_role'\)/);
  assert.match(apply,/not \(p\.metadata \? 'actor_role'\)/);
  assert.match(apply,/\bupdate public\.qr_controls\b/i);
  assert.match(apply,/\bupdate public\.plate_controls\b/i);
  assert.doesNotMatch(apply,/\bupdate public\.(incidents|incident_followups|profiles|community_members)\b/i);
  assert.match(apply,/'operator_confirmed_historical'/);
  assert.match(read,/from public\.qr_controls/);
  assert.match(read,/from public\.plate_controls/);
  assert.doesNotMatch(read,/\bupdate\b|\bdelete\b|\binsert\b/i);
});
