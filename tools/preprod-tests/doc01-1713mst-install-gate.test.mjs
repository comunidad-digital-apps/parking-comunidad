import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root='tools/doc01/';
const staged=readFileSync(root+'STAGED_NOT_FOR_MIGRATIONS_1713mst_atomic_binding.sql','utf8');
const install=readFileSync(root+'1713mst_rpc_INSTALL_ONLY_REVIEWED.sql','utf8');
const fixture=readFileSync('tools/preprod-tests/doc01-1713mst-rpc-postgres-fixture.sql','utf8');
test('matching UUID audit entity_id in real schema and staged/installer/fixture',()=>{
 assert.match(fixture,/entity_id uuid,/);
 assert.match(staged,/AND a.entity_id=v_dispatch.id\b/);
 assert.match(staged,/v_dispatch.id,'attachment_path',NULL,v_expected_path/);
 assert.doesNotMatch(staged,/v_dispatch.id::text/);
 assert.match(install,/v_dispatch.id,'attachment_path',NULL,v_expected_path/);
});
test('installer preflight, single commit and no runtime business invocation',()=>{
 assert.match(install,/CREATE OR REPLACE FUNCTION private.parking_doc01_bind_1713mst_event/);
 assert.match(install,/DOC01_INSTALL_AUDIT_ENTITY_UUID_REQUIRED/);
 assert.match(install,/DOC01_INSTALL_FUNCTION_ALREADY_EXISTS_STOP/);
 assert.ok(install.trimEnd().endsWith('COMMIT;'));
 assert.ok(!install.includes('ROLLBACK;'));
 assert.equal((install.match(/^COMMIT;$/gm)||[]).length,1);
 assert.doesNotMatch(install,/\bPERFORM private.parking_doc01_bind_1713mst_event/);
 assert.match(install,/REVOKE ALL ON FUNCTION/);
 assert.match(install,/TO service_role/);
});
test('staged version remains intentionally rolled back and separate',()=>{
 assert.ok(staged.trimEnd().endsWith('ROLLBACK;'));
 assert.ok(!staged.includes('COMMIT;'));
 for(const f of ['1713mst_rpc_INSTALL_PREFLIGHT_READONLY.sql','1713mst_rpc_INSTALL_POSTCHECK_READONLY.sql']){
  const s=readFileSync(root+f,'utf8');
  assert.match(s,/BEGIN TRANSACTION READ ONLY;/);
  assert.ok(s.trimEnd().endsWith('ROLLBACK;'));
 }
});
