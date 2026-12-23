import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../f07_1/preflight_installation_READONLY.sql',import.meta.url),'utf8');
test('F07.1 shared DB preflight is strictly read-only',()=>{
  assert.match(sql,/BEGIN TRANSACTION READ ONLY;/);
  assert.match(sql,/SET LOCAL statement_timeout/);
  assert.match(sql,/COMMIT;/);
  const commands=sql.replace(/--[^\n]*$/gm,'').replace(/'([^']|'')*'/g,"''");
  assert.doesNotMatch(commands,/\b(insert|update|delete|alter|drop|create|truncate|grant|revoke|call|execute|perform|copy|vacuum)\b/i);
});
test('F07.1 preflight requires exact scanner anchor and protects historical cases',()=>{
 for(const marker of ['unique_insertion_anchor','expected_qr_anchor','owner_candidate_table',
  'owner_capture_trigger_enabled','audit_entity_id_uuid','qr_enabled=0',
  'vehicle_enabled=0','20261223170000','20261223173000',
  '20261223180000','20261223181000',
  '2014a6da-6004-4356-ae14-49387033ef93',
  'e4a07773-41f3-4c97-98bf-685db20057cf',
  '82e98a03-9a8f-4a96-bb6f-b3233b769272']){
  assert.ok(sql.includes(marker),marker);
 }
});
