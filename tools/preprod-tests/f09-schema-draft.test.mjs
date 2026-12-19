// F09 schema draft static safety gates. It is not a substitute for DB integration tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../../docs/features/F09_F09_1_SCHEMA_ISOLATED_DRAFT.sql',import.meta.url),'utf8');
test('F09 draft must never be shipped as executable migration',()=>{
  assert.match(sql,/\bBEGIN\s*;/i);
  assert.match(sql,/\bROLLBACK\s*;/i);
  assert.doesNotMatch(sql,/\bCOMMIT\s*;/i);
  assert.match(sql,/incident_dwelling_references/);
  assert.match(sql,/incident_dwelling_reference_events/);
});
test('isolated F09 state and audit tables use RLS deny by default',()=>{
  assert.match(sql,/ALTER TABLE public\.incident_dwelling_references ENABLE ROW LEVEL SECURITY/);
  assert.match(sql,/ALTER TABLE public\.incident_dwelling_reference_events ENABLE ROW LEVEL SECURITY/);
  assert.match(sql,/REVOKE ALL ON TABLE public\.incident_dwelling_references FROM PUBLIC, anon, authenticated/);
  assert.match(sql,/REVOKE ALL ON TABLE public\.incident_dwelling_reference_events FROM PUBLIC, anon, authenticated/);
  assert.doesNotMatch(sql,/CREATE POLICY/);
});
test('F09 audit model keeps before, after, actor and revision',()=>{
  for (const field of ['previous_dwelling_id','new_dwelling_id','actor_id','revision','reason','community_id','incident_id']) {
    assert.match(sql,new RegExp('\\b'+field+'\\b'));
  }
  assert.match(sql,/CHECK \(operation IN \('ADD','REPLACE','WITHDRAW'\)\)/);
});
