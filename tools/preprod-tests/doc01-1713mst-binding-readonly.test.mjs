import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync('tools/doc01/audit_1713mst_binding_readonly.sql','utf8');
test('1713MST DOC-01 targeted audit is read-only and scoped to exact incident and dispatch',()=>{
 for(const id of ['bfbabee0-8795-410b-b934-af9264896cf3','b55f9540-50a6-4278-89b1-ce69739b6164'])
   assert.ok(sql.includes(id));
 assert.ok(sql.includes('BEGIN TRANSACTION READ ONLY;'));
 assert.ok(sql.includes('ROLLBACK;'));
 assert.ok(sql.includes('SET LOCAL statement_timeout'));
 assert.ok(sql.includes('READ_ONLY__NO_REPAIR_AUTHORIZED'));
 assert.ok(sql.includes('DOCUMENT_REVIEW_REQUIRED_NO_EVENT_OBJECT'));
 for(const line of sql.split(/\r?\n/)){
   if(/^\s*--/.test(line))continue;
   assert.doesNotMatch(line,/^\s*(INSERT|UPDATE|DELETE|TRUNCATE|ALTER|DROP|CREATE|GRANT|REVOKE|EXECUTE|CALL|PERFORM|DO|COPY)\b/i);
 }
});
test('canonical presence is not mistaken for valid event binding',()=>{
 assert.ok(sql.includes('event_exists AND event_attachment_bound'));
 assert.ok(sql.includes('matching_current_closure_dispatches<>1'));
 assert.ok(sql.includes('archived_f11_4_record_count<>0'));
 assert.ok(sql.includes("AND v.name=l.expected_event_path"));
 assert.ok(!sql.includes('supabase.functions.invoke'));
});
