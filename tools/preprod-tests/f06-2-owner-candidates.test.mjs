// F06.2: candidate generation is auditable and never closes incidents.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const sql = fs.readFileSync('supabase/migrations/20261222233000_f06_2_owner_registration_candidates.sql','utf8');
assert.match(sql,/private\.owns_dwelling\(new\.dwelling_id\)/);
assert.match(sql,/not private\.has_community_role|or private\.has_community_role/);
assert.match(sql,/i\.dwelling_id=new\.dwelling_id/);
assert.match(sql,/i\.closed_at is null/);
assert.match(sql,/i\.occurred_at < clock_timestamp\(\)/);
assert.match(sql,/count\(\*\) from public\.vehicles/);
assert.match(sql,/on conflict \(incident_id\) do nothing/);
assert.doesNotMatch(sql,/update public\.incidents|insert into public\.parking_notification_dispatch/);
console.log('Owner registration candidates fail-closed static contract: OK');
