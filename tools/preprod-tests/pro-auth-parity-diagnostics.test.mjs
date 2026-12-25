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
  assert.ok(spec.includes("page.locator('#main #review-regularization')"));
  assert.ok(spec.includes("page.locator('#main h1')"));
  assert.ok(spec.includes("test.setTimeout(90000)"));
  const nav=spec.slice(spec.indexOf('async function navigateAll('),spec.indexOf('async function openProfile('));
  assert.ok(!nav.includes('waitForLoadState('));
  assert.ok(nav.includes('await test.step('));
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
  assert.ok(flow.includes('PLAYWRIGHT_JSON_OUTPUT_NAME=auth-parity-report.json'));
  assert.ok(flow.includes('--reporter=json'));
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

test('classifies the first failed test from JSON report without relying on console hooks',()=>{
  const report={stats:{unexpected:1},suites:[{title:'regression-pre.spec.js',suites:[{
    title:'PRE · ADMIN',specs:[{title:'navegación completa',tests:[{
      status:'unexpected',results:[{status:'failed',error:{
        message:"expect(locator('#review-regularization')).toBeVisible()"
      }}]
    }]}]
  }]}]};
  const got=parseAuthParity('',1,'PRO',report);
  assert.equal(got.description,'PRO ADMIN F062_REVIEW ASSERTION');
});
test('never copies user email or incident contents to the published status',()=>{
  const report={suites:[{title:'regression-pre.spec.js',suites:[{
    title:'PRE · ROOT',specs:[{title:'login',tests:[{
      status:'unexpected',results:[{status:'timedOut',error:{
        message:'Login no completado para alice@example.invalid, case 7008MSC secret=xyz'
      }}]
    }]}]
  }]}]};
  const got=parseAuthParity('',1,'PRE',report);
  assert.equal(got.description,'PRE ROOT LOGIN TIMEOUT');
  assert.ok(!JSON.stringify(got).includes('alice@example.invalid'));
  assert.ok(!JSON.stringify(got).includes('7008MSC'));
  assert.equal(parseAuthParity('No tests found',1,'PRO',null).description,'PRO RUNNER NO_TESTS OTHER');
});

test('F06.2 authenticated navigation must wait for its own panel, without weakening eligibility checks',()=>{
  const nav=spec.slice(spec.indexOf('async function navigateAll('),spec.indexOf('async function openProfile('));
  assert.ok(nav.includes("if(view==='dataReview')"));
  assert.ok(nav.includes(".toHaveText('Revisión de datos',{timeout:18000})"));
  assert.ok(nav.includes(".toBeVisible({timeout:18000})"));
  assert.ok(nav.includes("page.locator('#main .retry-state')"));
  assert.ok(!nav.includes("'networkidle'"));
  assert.ok(spec.includes("['dataReview', 'Revisión de datos']"));
});

test('authenticated navigation assertions use fixed non-PII Playwright steps',()=>{
  const nav=spec.slice(spec.indexOf('async function assertDesktopNavigation('),spec.indexOf('async function navigateAll('));
  assert.ok(nav.includes("test.step('NAV_MENU_COUNT'"));
  assert.ok(nav.includes("test.step('NAV_ITEM_' + view"));
  assert.ok(nav.includes('toHaveCount(expected.length)'));
  assert.ok(nav.includes('toHaveText(label)'));
  assert.ok(nav.includes('toBeVisible()'));
});
test('JSON reporter classifies exact nav view and type without exposing labels',()=>{
  const make=(title,inner,detail)=>({
    suites:[{title:'regression-pre.spec.js',suites:[{title:'PRE · ROOT',
      specs:[{title:'login, navegación ADMIN',tests:[{
        status:'unexpected',results:[{status:'failed',error:{message:detail},
          steps:[{title,error:inner?undefined:{message:detail},
            steps:inner?[{title:'expect',error:{message:detail}}]:[]}]
        }]
      }]}]
    }]}]
  });
  const count=parseAuthParity('',1,'PRE',
    make('NAV_MENU_COUNT',false,"expect(locator('#nav button[data-view]')).toHaveCount(9)"));
  assert.equal(count.description,'PRE ROOT NAV_MENU_COUNT ASSERTION');
  const label=parseAuthParity('',1,'PRE',
    make('NAV_ITEM_dataReview',true,"expect(locator('#nav button[data-view=\\\"dataReview\\\"]')).toHaveText('Private address')"));
  assert.equal(label.description,'PRE ROOT NAV_ITEM_dataReview_TEXT ASSERTION');
  assert.ok(!label.description.includes('Private address'));
  const absent=parseAuthParity('',1,'PRE',
    make('NAV_ITEM_users',true,"expect(locator('#nav button[data-view=\\\"users\\\"]')).toBeVisible()"));
  assert.equal(absent.description,'PRE ROOT NAV_ITEM_users_VISIBLE ASSERTION');
});

test('classifies static nav selectors without nested reporter steps',()=>{
  const make=message=>({suites:[{title:'regression-pre.spec.js',suites:[{
    title:'PRE · ROOT',specs:[{title:'login, navegación ADMIN',tests:[{
      status:'unexpected',results:[{status:'failed',error:{message}}]
    }]}]
  }]}]});
  const mismatch=parseAuthParity('',1,'PRE',make(
    'Error: expect(locator("#nav button[data-view=\\"audit\\"]")).toHaveText("PRIVATE")'
  ));
  assert.equal(mismatch.description,'PRE ROOT NAV_ITEM_audit_TEXT ASSERTION');
  const count=parseAuthParity('',1,'PRE',make(
    "Error: expect(locator('#nav button[data-view]')).toHaveCount(9)"
  ));
  assert.equal(count.description,'PRE ROOT NAV_MENU_COUNT ASSERTION');
});
test('classifies public source line without exposing error content',()=>{
  const report={suites:[{title:'regression-pre.spec.js',suites:[{
    title:'PRE · ROOT',specs:[{title:'login, navegación ADMIN',tests:[{
      status:'unexpected',results:[{status:'failed',error:{
        message:'AssertionError: navigation check failed',
        stack:'at assertDesktopNavigation (/home/runner/tools/preprod-tests/regression-pre.spec.js:248:17)'
      }}]
    }]}]
  }]}]};
  const result=parseAuthParity('',1,'PRE',report);
  assert.equal(result.description,'PRE ROOT NAVIGATION_L248 ASSERTION');
});

test('retry-state keeps the failure but identifies a whitelisted view only',()=>{
  const body=spec.slice(spec.indexOf('async function waitViewReady('),spec.indexOf('async function assertDesktopNavigation('));
  assert.ok(body.includes('E2E_VIEW_RETRY_'));
  assert.ok(body.includes("'#main .retry-state'"));
  assert.ok(spec.includes('await waitViewReady(page,view)'));
  assert.ok(spec.includes("await waitViewReady(page,'config')"));
  const report=message=>({suites:[{title:'regression-pre.spec.js',suites:[{
    title:'PRE · ROOT',specs:[{title:'navegación ADMIN',tests:[{
      status:'unexpected',results:[{status:'failed',error:{message,stack:'at waitViewReady (regression-pre.spec.js:241:2)'}}]
    }]}]
  }]}]});
  const vehicles=parseAuthParity('',1,'PRE',report('E2E_VIEW_RETRY_vehicles_RPC_SCHEMA'));
  assert.equal(vehicles.description,'PRE ROOT VIEW_vehicles_RETRY_RPC_SCHEMA OTHER');
  const config=parseAuthParity('',1,'PRE',report('E2E_VIEW_RETRY_config_PERMISSION'));
  assert.equal(config.description,'PRE ROOT VIEW_config_RETRY_PERMISSION OTHER');
});

test('retry code classification never publishes a private error message',()=>{
  const report=message=>({suites:[{title:'spec',suites:[{
    title:'PRE · ROOT',specs:[{title:'navegación',tests:[{
      status:'unexpected',results:[{status:'failed',error:{message}}]
    }]}]
  }]}]});
  const safe=parseAuthParity('',1,'PRE',report('E2E_VIEW_RETRY_incidents_JAVASCRIPT'));
  assert.equal(safe.description,'PRE ROOT VIEW_incidents_RETRY_JAVASCRIPT OTHER');
  assert.ok(!safe.description.includes('matricula'));
});
