import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const script=readFileSync('tools/release/pro-final-readiness.mjs','utf8');
const wf=readFileSync('.github/workflows/pro-final-readiness-manual.yml','utf8');
test('PRO readiness inventory cannot mutate remote DB or auth',()=>{
 assert.ok(script.includes("execFileSync('git',['ls-tree'"));
 for(const token of ['supabase db push','migration repair','supabase functions deploy','service_role','SUPABASE_SERVICE_ROLE_KEY'])
  assert.ok(!script.includes(token),'unsafe script content '+token);
 assert.ok(wf.includes('workflow_dispatch'));
 assert.ok(!wf.includes('pull_request:')&&!wf.includes('push:'));
 assert.ok(wf.includes('permissions:\n  contents: read'));
 assert.ok(!wf.includes('supabase db push')&&!wf.includes('migration repair'));
});
test('PRO QA workflow checks all primary regression gates and bundle',()=>{
 for(const token of ['pro-f07-1-selective-off-promotion.test.mjs',
 'pro-f11-maintenance-situation-cause-selectors.test.mjs',
 'pro-f10-f11-f062-parity.test.mjs','pro-edge-doc01-immediate-pdf-parity.test.mjs',
 'pro-mail-operational-preflight-readonly.test.mjs','npm run check:frontend',
 'npm run build:vite'])
 assert.ok(wf.includes(token),'Missing gate: '+token);
});
