// T05.4a — isolated cache concurrency tests. No Supabase network calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const runtimeSource = fs.readFileSync(new URL('../../assets/js/supabase/runtime.js', import.meta.url), 'utf8');
const previousWindow = globalThis.window;
globalThis.window = {
  SUPABASE_CONFIG: { url: 'https://example.invalid', publishableKey: 'offline-only' },
  parkingSupabase: {}
};
const { createRuntime } = await import('data:text/javascript;base64,' + Buffer.from(runtimeSource).toString('base64'));
globalThis.window = previousWindow;

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => {resolve=ok;reject=fail;});
  return {promise,resolve,reject};
};

function isolatedRuntime() {
  const prior = globalThis.window;
  globalThis.window = {
    SUPABASE_CONFIG: { url: 'https://example.invalid', publishableKey: 'offline-only' },
    parkingSupabase: {}
  };
  try { return createRuntime(); }
  finally { globalThis.window = prior; }
}

test('same cache key coalesces three concurrent requests', async () => {
  const { cached } = isolatedRuntime();
  const d = deferred();
  let calls = 0;
  const load = () => { calls += 1; return d.promise; };
  const requests = [cached('housing', load), cached('housing', load), cached('housing', load)];
  await Promise.resolve();
  assert.equal(calls, 1);
  d.resolve({ count: 2 });
  assert.deepEqual(await Promise.all(requests), [{ count: 2 }, { count: 2 }, { count: 2 }]);
  assert.deepEqual(await cached('housing', () => { throw Error('unnecessary reload'); }), { count: 2 });
});

test('different keys never coalesce', async () => {
  const { cached } = isolatedRuntime();
  let calls = 0;
  const rows = await Promise.all([
    cached('vehicles', async () => {calls++;return 1;}),
    cached('housing', async () => {calls++;return 2;})
  ]);
  assert.equal(calls, 2);
  assert.deepEqual(rows, [1, 2]);
});

test('loader rejection is not cached and next request retries', async () => {
  const { cached } = isolatedRuntime();
  let calls = 0;
  const fail = () => {calls++;throw Error('offline');};
  const settled = await Promise.allSettled([cached('k', fail),cached('k', fail)]);
  assert.equal(calls, 1);
  assert.deepEqual(settled.map(x => x.status), ['rejected','rejected']);
  assert.equal(await cached('k', () => {calls++;return 7;}), 7);
  assert.equal(calls, 2);
});

test('invalidation during request cannot restore stale cache', async () => {
  const { cached, invalidate } = isolatedRuntime();
  const d = deferred();
  const stale = cached('same', () => d.promise);
  await Promise.resolve();
  invalidate();
  const fresh = await cached('same', async () => 'new-value');
  assert.equal(fresh, 'new-value');
  d.resolve('old-value');
  assert.equal(await stale, 'old-value');
  assert.equal(await cached('same', () => {throw Error('stale cache overwritten');}), 'new-value');
});

test('expiry still reloads', async () => {
  const { cached } = isolatedRuntime();
  let loads = 0;
  assert.equal(await cached('ttl', () => ++loads, 0), 1);
  await new Promise(resolve => setTimeout(resolve, 3));
  assert.equal(await cached('ttl', () => ++loads, 0), 2);
});
