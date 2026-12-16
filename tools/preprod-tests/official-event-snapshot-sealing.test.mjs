// Read-only SQL-contract checks. CI's isolated Supabase database validates
// PL/pgSQL migration execution separately. Do not apply remotely.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const path=new URL('../../supabase/migrations/20261209183000_official_document_event_seal.sql',import.meta.url);
const sql=fs.readFileSync(path,'utf8');
test('migration is forward-only and does not send, activate cron or release history',()=>{
  for(const name of [
    'private.parking_official_document_cutover',
    'private.parking_official_photo_manifest',
    'private.parking_official_seal_opening',
    'private.parking_official_seal_closing',
    'zz_parking_official_evidence_snapshot',
    'zz_parking_official_closure_snapshot'
  ])assert.ok(sql.includes(name),name);
  assert.doesNotMatch(sql,/sendViaResend|MailApp|cron\.schedule|alter\s+job|update\s+public\.parking_notification_dispatch\s+set\s+release_state/i);
  assert.doesNotMatch(sql,/delete\s+from\s+public\.parking_notification_dispatch|truncate/i);
});
test('historical cutover and exact expected image count are mandatory',()=>{
  assert.match(sql,/incident\.created_at<cutoff/);
  assert.match(sql,/incident\.closed_at<cutoff/);
  assert.match(sql,/expected_min<>total/);
  assert.match(sql,/expected_max<>total/);
  assert.match(sql,/sha256 ~ '\^\[0-9a-f\]\{64\}\$'/);
  assert.match(sql,/jsonb_build_object\('path',fo\.object_path,'sha256',fo\.sha256\)/);
});
test('closure uses frozen opening instead of mutable current housing data',()=>{
  const close=sql.slice(sql.indexOf('create or replace function private.parking_official_seal_closing('),
    sql.indexOf('create or replace function private.parking_official_on_evidence('));
  assert.match(close,/first_event\.event_snapshot->'official_document'/);
  assert.match(close,/opening->'case'/);
  assert.doesNotMatch(close,/join\s+public\.dwellings|from\s+public\.dwellings/);
  assert.match(close,/private\.parking_official_photo_manifest\(null,followup\.id/);
});
test('only live approved pending event metadata can be populated',()=>{
  assert.match(sql,/event_type='incident\.created' and origin='live'/);
  assert.match(sql,/event_type='incident\.closed' and origin='live'/);
  assert.match(sql,/release_state='approved' and state='pending'/);
  assert.match(sql,/not coalesce\(d\.event_snapshot,'\{\}'::jsonb\) \? 'official_document'/);
});
