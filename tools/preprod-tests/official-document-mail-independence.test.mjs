import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync('supabase/migrations/20261217100000_official_document_prepare_independent_of_mail.sql','utf8');
test('only post-cutover live evidence can seal while email is held',()=>{
 assert.match(sql,/incident\.created_at<cutoff/);
 assert.match(sql,/incident\.closed_at<cutoff/);
 assert.match(sql,/first_event\.event_snapshot->'official_document'/);
 assert.match(sql,/release_state in \('approved','held'\)/);
 assert.match(sql,/d\.release_state in \('approved','held'\)/);
 assert.match(sql,/security definer set search_path=''/);
});
test('migration has no sends, scoring writes or cron activation',()=>{
 assert.doesNotMatch(sql,/sendViaResend|MailApp|cron\.schedule|alter\s+job|update\s+public\.incidents/i);
 assert.doesNotMatch(sql,/update\s+public\.parking_notification_dispatch\s+set\s+release_state/i);
});
test('worker stays independently gated and immutable',()=>{
 const source=fs.readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
 const worker=fs.readFileSync('supabase/functions/parking-notifications/grouped-official-document-preparer.ts','utf8');
 assert.match(source,/enabled:Deno\.env\.get\('PARKING_DOCUMENT_PREPARATION_ENABLED'\)==='true'/);
 assert.match(worker,/in\('release_state',\['approved','held'\]\)/);
 assert.match(worker,/upsert:false/);
 assert.doesNotMatch(worker,/sendViaResend|sendWithPrimaryFailover/);
});
