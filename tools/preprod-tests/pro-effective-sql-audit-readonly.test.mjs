import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync('tools/release/audit_effective_incident_definitions_READONLY.sql','utf8');
test('Catalog audit is read-only and never invokes business operations',()=>{
 assert.ok(sql.includes('BEGIN TRANSACTION READ ONLY;'));
 assert.ok(sql.includes('SET LOCAL statement_timeout'));
 assert.ok(sql.includes('pg_get_functiondef(p.oid)'));
 assert.ok(sql.includes('pg_trigger'));
 for(const line of sql.split(/\r?\n/)){
   if(/^\s*--/.test(line))continue;
   assert.doesNotMatch(line,/^\s*(INSERT|UPDATE|DELETE|TRUNCATE|ALTER|DROP|CREATE|GRANT|REVOKE|EXECUTE|CALL|PERFORM|DO|COPY)\b/i);
 }
});
test('Critical lifecycle guards are inspected without changing archived cases',()=>{
 for(const marker of ['F10_CLOSE','F11_MAINTENANCE','F11_3_NOTIFICATION','F06_2_VALIDITY','DOC01_CLOSE_SEAL','ROOT_ACTOR','F11_4_three_archived_incidents'])
  assert.ok(sql.includes(marker),marker);
 assert.ok(sql.includes("'2014a6da-6004-4356-ae14-49387033ef93'"));
 assert.ok(sql.includes("'82e98a03-9a8f-4a96-bb6f-b3233b769272'"));
});
