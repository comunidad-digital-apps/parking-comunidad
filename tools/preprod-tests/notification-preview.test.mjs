import test from 'node:test';
import assert from 'node:assert/strict';
import {buildNotificationPreview} from '../notification-preview/generate.mjs';
test('exact four production event types and six role-targeted previews',async()=>{
 const p=await buildNotificationPreview();
 assert.equal(p.mode,'OFFLINE_REVIEW_ONLY');
 assert.equal(p.messages.length,6);
 assert.deepEqual([...new Set(p.messages.map(x=>x.event_type))].sort(),
 ['incident.closed','incident.created','request.created','request.resolved']);
 assert.deepEqual(p.messages.map(x=>x.recipient_kind),
 ['ADMIN','ADMIN','OWNER','ADMIN','ADMIN','OWNER']);
});
test('all destinations are synthetic; no production data, keys or network capability',async()=>{
 const p=await buildNotificationPreview();
 for(const x of p.messages){
   assert.match(x.to,/^[a-z-]+@example\.invalid$/);
   assert.match(x.body,/requiere iniciar sesi[oó]n/);
   assert.ok(x.body.includes('parking.example.invalid'));
   assert.ok(x.mime_sha256.length===64);
   for(const secret of ['NEVER-EXPOSE-PLATE','NEVER-EXPOSE-ADMIN-COMMENT','NEVER-EXPOSE-REQUEST-NOTES'])
     assert.ok(!x.body.includes(secret));
 }
 assert.equal(p.gmail_api_access,false);
 assert.equal(p.storage_access,false);
 assert.equal(p.historical_outbox_access,false);
 assert.equal(p.live_dispatch,false);
 assert.equal(p.approval_required_for_real_test,true);
 assert.equal(p.production_emails_disabled,true);
});
test('ADMIN and OWNER closure share byte-identical PDF; other events have no attachment',async()=>{
 const {messages}=await buildNotificationPreview();
 const closed=messages.filter(x=>x.event_type==='incident.closed');
 assert.equal(closed.length,2);
 assert.deepEqual(closed.map(x=>x.attachment.filename),['Informe_incidencia.pdf','Informe_incidencia.pdf']);
 assert.equal(closed[0].attachment.sha256,closed[1].attachment.sha256);
 assert.equal(closed[0].attachment.size_bytes,closed[1].attachment.size_bytes);
 assert.equal(closed[0].attachment.fixture_only,true);
 for(const x of messages.filter(x=>x.event_type!=='incident.closed'))assert.equal(x.attachment,null);
});
