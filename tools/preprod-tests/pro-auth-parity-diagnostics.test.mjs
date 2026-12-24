import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const spec=readFileSync('tools/preprod-tests/regression-pre.spec.js','utf8');
const flow=readFileSync('.github/workflows/parity-pre-pro-auth.yml','utf8');
test('no emails, user-visible incident text, request URLs or raw browser errors in diagnostic failure logs',()=>{
  assert.ok(spec.includes('PARKING_AUTH_PARITY_DIAG='));
  assert.ok(spec.includes('markE2ePhase(page,'));
  assert.ok(spec.includes('e2eResourceKind('));
  assert.ok(spec.includes("view==='dataReview'"));
  assert.ok(spec.includes("page.locator('#review-regularization')"));
  assert.ok(!spec.includes('Login no completado para '));
  assert.ok(!spec.includes('appText.slice('));
  assert.ok(!spec.includes('`console: ${msg.text()}`'));
  assert.ok(!spec.includes('`requestfailed: ${request.method()} ${request.url()}`'));
  assert.ok(!spec.includes('`http 401: ${response.request().method()} ${response.url()}`'));
});
test('authenticated parity remains manual, read-only, fails with real Playwright exit status',()=>{
  assert.ok(flow.includes('workflow_dispatch:'));
  assert.ok(!flow.includes('pull_request:'));
  assert.ok(flow.includes('statuses: write'));
  assert.ok(flow.includes('parking-auth-parity-'));
  assert.ok(flow.includes('exit "$result"'));
  assert.ok(flow.includes('PARKING_AUTH_PARITY_DIAG='));
  assert.ok(!flow.includes('cat auth-parity.log'));
  assert.ok(flow.includes('npx playwright test tools/preprod-tests/regression-pre.spec.js'));
});
