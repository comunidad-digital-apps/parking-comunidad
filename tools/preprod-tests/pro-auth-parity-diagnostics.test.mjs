import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseAuthParity} from './pro-auth-parity-parser.mjs';
const spec=readFileSync('tools/preprod-tests/regression-pre.spec.js','utf8');
const flow=readFileSync('.github/workflows/parity-pre-pro-auth.yml','utf8');
const parser=readFileSync('tools/preprod-tests/pro-auth-parity-parser.mjs','utf8');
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
  assert.ok(parser.includes('parking-auth-parity-'));
  assert.ok(parser.includes('PARKING_AUTH_PARITY_DIAG='));
  assert.ok(flow.includes('pro-auth-parity-parser.mjs'));
  assert.ok(flow.includes('exit "$result"'));
  assert.ok(!flow.includes('cat auth-parity.log'));
  assert.ok(flow.includes('npx playwright test tools/preprod-tests/regression-pre.spec.js'));
});

test('extract role and phase despite the line reporter prefix, suffix and nested DOM',()=>{
  const line='\\x1b[2K. PARKING_AUTH_PARITY_DIAG={"env":"PRE","role":"ROOT","stage":"LOGIN_SUBMIT","kind":"TIMEOUT","dom":{"login":true}}\\r';
  const output=parseAuthParity(line,1,'PRE');
  assert.equal(output.description,'PRE ROOT LOGIN_SUBMIT TIMEOUT');
  assert.equal(output.state,'failure');
});
test('pre-hook errors never expose sensitive logs in published statuses',()=>{
  const output=parseAuthParity('SyntaxError at alice@example.invalid?token=secret',1,'PRO');
  assert.equal(output.description,'PRO RUNNER MODULE_LOAD OTHER');
  assert.ok(!JSON.stringify(output).includes('alice@example.invalid'));
  assert.deepEqual(parseAuthParity('',0,'PRE'),{state:'success',description:'PRE authenticated navigation passed',context:'parking-auth-parity-pre'});
});
