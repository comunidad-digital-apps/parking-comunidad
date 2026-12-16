// Fully offline acceptance test. Never contacts Supabase or sends email.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const { transformSync }=require('esbuild');
const source=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const start=source.indexOf('function outboxSendNotBefore()'),end=source.indexOf('async function processOutbox(',start);
assert.ok(start>=0&&end>start,'Cutoff helpers must exist');
const helpers=source.slice(start,end);
function harness(value){
  const context={Date,Number,String,Deno:{env:{get:key=>key==='PARKING_OUTBOX_SEND_NOT_BEFORE'?value:undefined}},fns:{}};
  const js=transformSync(helpers+
    '\n globalThis.fns.cutoff=outboxSendNotBefore; globalThis.fns.eligible=isEligibleOutboxCreation;',
    {loader:'ts',format:'iife',target:'es2022'}).code;
  vm.runInNewContext(js,context,{timeout:1000});
  return context.fns;
}
const cutoff='2026-12-10T12:00:00.000Z';
test('missing, malformed and impossible cutoff fail closed',()=>{
  for(const raw of [undefined,'','false','2026-12-10','2026-02-30T12:00:00.000Z','2026-12-10T12:00:00+00:00','garbage']){
    assert.equal(harness(raw).cutoff(),null,String(raw));
  }
});
test('exact canonical UTC timestamp is accepted',()=>{
  assert.equal(harness(cutoff).cutoff(),cutoff);
});
test('historic rows never become eligible, even if still pending',()=>{
  const f=harness(cutoff);
  for(const state of ['pending','failed','sending']){
    assert.equal(f.eligible({created_at:'2026-12-07T18:00:00.000Z',state},cutoff),false);
  }
  assert.equal(f.eligible({created_at:'2026-12-10T11:59:59.999Z'},cutoff),false);
});
test('new rows at or after cutoff may proceed to the existing validations',()=>{
  const f=harness(cutoff);
  assert.equal(f.eligible({created_at:cutoff},cutoff),true);
  assert.equal(f.eligible({created_at:'2026-12-10T12:00:00.001Z'},cutoff),true);
  assert.equal(f.eligible({created_at:'bad-date'},cutoff),false);
  assert.equal(f.eligible({},cutoff),false);
});
test('processor enforces quarantine before claiming rows, before any send',()=>{
  const start=source.indexOf('async function processOutbox('),end=source.indexOf('async function authenticatedAdmin(',start);
  assert.ok(end>start);
  const processor=source.slice(start,end);
  const stop=processor.indexOf('if(OPERATIONAL_EMAILS_DISABLED)');
  const config=processor.indexOf('if(!cutoff)return');
  const query=processor.indexOf(".gte('created_at',cutoff)");
  const local=processor.indexOf('if(!isEligibleOutboxCreation(row,cutoff))');
  const claim=processor.indexOf("state:'sending'");
  const send=processor.indexOf('sendWithPrimaryFailover(');
  assert.ok(stop>=0&&stop<config&&config<query&&query<local&&local<claim&&claim<send);
  assert.equal(processor.match(/\.gte\('created_at',cutoff\)/g)?.length,2,'query and atomic claim both enforce cutoff');
  assert.match(source,/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false';/);
});
