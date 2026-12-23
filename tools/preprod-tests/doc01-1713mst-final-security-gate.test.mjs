import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('The final DOC01 route does not expose private to PostgREST',()=>{
 const pre=readFileSync('tools/doc01/1713mst-readonly-preflight.mjs','utf8');
 const adapter=readFileSync('tools/doc01/1713mst-supabase-adapter-staged.mjs','utf8');
 const sql=readFileSync('tools/doc01/STAGED_NOT_FOR_MIGRATIONS_1713mst_atomic_binding.sql','utf8');
 assert.ok(pre.includes("service.rpc('parking_f11_4_has_archived_closure'"));
 assert.ok(!pre.includes("service.schema('private')"));
 assert.ok(adapter.includes('atomicDbExecutor(RPC_NAME'));
 assert.ok(!adapter.includes(".schema('private').rpc("));
 assert.ok(sql.includes('CREATE OR REPLACE FUNCTION private.parking_doc01_bind_1713mst_event'));
 assert.ok(!sql.includes('CREATE OR REPLACE FUNCTION public.parking_doc01_bind_1713mst_event'));
 assert.ok(sql.trimEnd().endsWith('ROLLBACK;'));
});
