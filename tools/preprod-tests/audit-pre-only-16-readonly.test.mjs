import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync('tools/release/audit_pre_only_16_READONLY.sql','utf8');
const doc=readFileSync('docs/releases/AUDIT_PRE_ONLY_16_2026-12-23.md','utf8');
const actorSql=readFileSync('tools/release/audit_pro_only_actor_READONLY.sql','utf8');
const versions=["20261209183000","20261215132000","20261216150000","20261217100000","20261218000000","20261220014205","20261221100000","20261221123000","20261221150817","20261222120000","20261222173500","20261222200000","20261222213000","20261222231500","20261222233000","20261222235900"];
test('SQL audits exactly 16 PRE-only versions without any state mutation',()=>{
 assert.equal(versions.length,16);
 for(const version of versions){
  assert.ok(sql.includes("('"+version+"'"),'missing version '+version);
  assert.ok(doc.includes(version),'missing documentation '+version);
 }
 assert.match(sql,/BEGIN TRANSACTION READ ONLY;/);
 assert.match(sql,/SET LOCAL statement_timeout/);
 assert.match(sql,/\bCOMMIT;/);
 for(const line of sql.split(/\r?\n/)){
   if(/^\s*--/.test(line))continue;
   assert.doesNotMatch(line,/^\s*(INSERT|UPDATE|DELETE|TRUNCATE|ALTER|DROP|CREATE|GRANT|REVOKE|EXECUTE|CALL|PERFORM|DO|COPY)\b/i);
 }
 assert.ok(sql.includes('supabase_migrations.schema_migrations'));
 assert.ok(sql.includes('pg_trigger'));
});
test('SQL only inspects PostgreSQL catalog, never invokes protected business RPCs',()=>{
 assert.ok(sql.includes("to_regprocedure('public.close_parking_incident(uuid,text,text)')"));
 assert.ok(sql.includes("to_regprocedure('public.incident_can_regularize(uuid[])')"));
 assert.doesNotMatch(sql,/\b(?:SELECT|PERFORM)\s+(?:public|private)\.[a-z_]+\s*\(/i);
 assert.ok(doc.includes('No ejecutar la temporal'));
});

test('PRO-only manually installed ROOT actor migration also stays read-only',()=>{
 assert.ok(doc.includes('20261216173000_root_incident_followup_actor_control.sql'));
 assert.ok(actorSql.includes('20261216173000'));
 assert.match(actorSql,/BEGIN TRANSACTION READ ONLY;/);
 assert.ok(actorSql.includes("to_regprocedure('private.parking_incident_actor(uuid)')"));
 for(const line of actorSql.split(/\r?\n/)){
   if(/^\s*--/.test(line))continue;
   assert.doesNotMatch(line,/^\s*(INSERT|UPDATE|DELETE|TRUNCATE|ALTER|DROP|CREATE|GRANT|REVOKE|EXECUTE|CALL|PERFORM|DO|COPY)\b/i);
 }
});
