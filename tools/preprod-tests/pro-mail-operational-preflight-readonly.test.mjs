import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const entry=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const readOnly=entry.slice(entry.indexOf("if(action==='operational-preflight')"),entry.indexOf("if(action==='tick')"));
test('PRO mail operational preflight has ROOT active authorization and read-only outcomes',()=>{
 assert.ok(readOnly.length>1800,'read-only route present');
 for(const marker of ['authenticatedAdmin(req,communityId)','reviewerProfile.is_root!==true',
 'reviewerProfile.state!==\'Activo\'','inspectResendTemplates(','parking_notification_dispatch',
 "readOnly:true","preflightSendsNoMail:true",'queueAvailable:!queue.error'])
 assert.ok(readOnly.includes(marker),'missing protection '+marker);
 for(const disallowed of ['.insert(','.upsert(','.update(','.delete(','.upload(','.send(', 'sendAdminMailTest(', 'processOutbox('])
 assert.ok(!readOnly.includes(disallowed),'unexpected mutable operation '+disallowed);
});
test('PRO mail kill switch, weekly routine and existing official PDF actions preserved',()=>{
 assert.ok(entry.includes('const OPERATIONAL_EMAILS_DISABLED = true;'));
 assert.ok(entry.includes("if(action==='tick')"));
 assert.ok(entry.includes("if(action==='weekly-manual')"));
 assert.ok(entry.includes("if(action==='download-current-weekly-report')"));
 assert.ok(entry.includes("if(action==='prepare-official-pdf')"));
 assert.ok(entry.includes("if(action==='inspect-doc01-1713mst-readonly')"));
 assert.ok(entry.includes("function outboxSendNotBefore()"));
 for(const excluded of ["if(action==='admin-email-test')","if(action==='historical-pdf-issue')",
 "if(action==='historical-pdf-correction-issue')","if(action==='diagnose-mailapp')"])
 assert.ok(!entry.includes(excluded),'excluded action promoted: '+excluded);
});
