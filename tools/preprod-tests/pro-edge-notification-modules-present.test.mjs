import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const path='supabase/functions/parking-notifications/';
const required=[
  "admin-current-dwelling.ts",
  "admin-mail-test.ts",
  "apps-script-diagnostic.ts",
  "apps-script-mail.ts",
  "grouped-dispatch-worker.ts",
  "grouped-mail.ts",
  "grouped-official-document-preparer.ts",
  "historical-pdf-reissue.ts",
  "incident-dispatch-consistency.ts",
  "incident-email-fields.ts",
  "notification-app-url.ts",
  "official-event-document-contract.ts",
  "official-event-pdf-server.ts",
  "official-pdf-readonly-inspector.ts",
  "primary-failover-mail.ts",
  "request-email-fields.ts",
  "resend-mail.ts",
  "resend-quota.ts",
  "template-preflight.ts"
];
test('PRO contains all reviewed notification support modules',()=>{
 for(const file of required){
  assert.ok(existsSync(path+file),'Missing support module: '+file);
  const code=readFileSync(path+file,'utf8');
  assert.ok(code.trim().length>20,'Empty module: '+file);
 }
});
test('existing PRO transport kill switch is not silently removed',()=>{
 const index=readFileSync(path+'index.ts','utf8');
 assert.ok(index.includes('const OPERATIONAL_EMAILS_DISABLED = true;'),
   'Retain PRO mail kill switch while the index integration remains pending');
});
