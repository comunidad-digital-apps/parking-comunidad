// T05.4: concurrent read coalescing; fully isolated, no network/remote data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../../assets/js/supabase/runtime.js', import.meta.url), 'utf8');
const previousWindow = globalThis.window;
globalThis.window = { SUPABASE_CONFIG: { url: 'https://example.invalid', publishableKey: 'offline-key' }, parkingSupabase: {} };
const { createRuntime } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
globalThis.window = previousWindow;

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => {resolve=ok;reject=fail;});
  return {promise,resolve,reject};
};

test('parallel reads of same key share one loader', async () => {
  const { cached } = createRuntime();
  const wait = deferred();
  let calls=0;
  const load=()=>{calls++;return wait.promise;};
  const a=cached('housing',load),b=cached('housing',load),c=cached('housing',load);
  await Promise.resolve();
  assert.equal(calls,1);
  wait.resolve({rows:[1]});
  assert.deepEqual(await Promise.all([a,b,c]),[{rows:[1]},{rows:[1]},{rows:[1]}]);
  assert.deepEqual(await cached('housing',()=>{throw Error('cache miss');}),{rows:[1]});
});

test('different keys never coalesce', async () => {
  const { cached }=createRuntime();
  let calls=0;
  const values=await Promise.all([
    cached('vehicles',async()=>{calls++;return 1;}),
    cached('housing',async()=>{calls++;return 2;})
  ]);
  assert.equal(calls,2);
  assert.deepEqual(values,[1,2]);
});

test('failed loader is not cached and subsequent retry works', async () => {
  const { cached }=createRuntime();
  let calls=0;
  const fail=()=>{calls++;throw Error('offline');};
  const results=await Promise.allSettled([cached('k',fail),cached('k',fail)]);
  assert.equal(calls,1);
  assert.deepEqual(results.map(x=>x.status),['rejected','rejected']);
  assert.equal(await cached('k',async()=>{calls++;return 7;}),7);
  assert.equal(calls,2);
});

test('invalidate during a pending load prevents stale repopulation', async () => {
  const {cached,invalidate}=createRuntime();
  const slow=deferred();
  const old=cached('shared',()=>slow.promise);
  await Promise.resolve();
  invalidate();
  const fresh=await cached('shared',async()=> 'fresh');
  assert.equal(fresh,'fresh');
  slow.resolve('stale');
  assert.equal(await old,'stale'); // existing caller may finish, not persist.
  assert.equal(await cached('shared',()=>{throw Error('stale response repopulated cache');}),'fresh');
});

test('expired TTL leads to a new read', async () => {
  const {cached}=createRuntime();
  let calls=0;
  assert.equal(await cached('ttl',()=>++calls,0),1);
  await new Promise(resolve=>setTimeout(resolve,2));
  assert.equal(await cached('ttl',()=>++calls,0),2);
});
