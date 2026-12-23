import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync('tools/doc01/STAGED_NOT_FOR_MIGRATIONS_1713mst_atomic_binding.sql','utf8');
test('staged only, never installed through automatic Supabase migrations',()=>{
 assert.ok(sql.startsWith('-- STAGED DESIGN ONLY'));
 assert.ok(sql.includes('BEGIN;'));
 assert.ok(sql.trimEnd().endsWith('ROLLBACK;'));
 assert.ok(sql.includes('CREATE OR REPLACE FUNCTION private.parking_doc01_bind_1713mst_event'));
});
test('locked incident and dispatch with hardcoded incident and event IDs',()=>{
 for(const id of ['bfbabee0-8795-410b-b934-af9264896cf3','b55f9540-50a6-4278-89b1-ce69739b6164'])
   assert.ok(sql.includes(id));
 assert.equal((sql.match(/^\s*FOR UPDATE;/gm)||[]).length,2);
 assert.ok(sql.includes('DOC01_BIND_DUPLICATE_CLOSING_EVENT'));
 assert.ok(sql.includes('parking_f11_4_historical_close_archive'));
 assert.ok(sql.includes("v_dispatch.attachment_path=v_expected_path"));
});
test('dispatch attachment update and append-only audit are in one function transaction',()=>{
 assert.ok(sql.includes('GET DIAGNOSTICS v_updated=ROW_COUNT'));
 assert.ok(sql.includes('IF v_updated<>1'));
 assert.ok(sql.includes('INSERT INTO public.audit_log'));
 assert.ok(sql.includes('RETURNING id INTO v_audit_id'));
 assert.ok(sql.indexOf('UPDATE public.parking_notification_dispatch')<
           sql.indexOf('INSERT INTO public.audit_log'));
 const fromUpdate=sql.slice(sql.indexOf('UPDATE public.parking_notification_dispatch'));
 assert.ok(!/\b(?:state|release_state|attempts|event_at|sent_at|event_snapshot)\s*=/.test(fromUpdate.slice(0,fromUpdate.indexOf('WHERE id='))));
 assert.ok(!sql.includes('UPDATE public.incidents'));
 assert.ok(!sql.includes('UPDATE storage.objects'));
});
test('service-role only and external bytes verification required',()=>{
 assert.ok(sql.includes("auth.role(),'')<>'service_role'"));
 assert.ok(sql.includes('REVOKE ALL ON FUNCTION'));
 assert.ok(sql.includes('GRANT EXECUTE ON FUNCTION'));
 assert.ok(sql.includes('TO service_role'));
 assert.ok(sql.includes("o.metadata->>'size'='533548'"));
 assert.ok(sql.includes('the approved'));
 assert.ok(!sql.includes("auth.uid()"));
});
