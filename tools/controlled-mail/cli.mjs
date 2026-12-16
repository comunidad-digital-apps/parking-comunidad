// Manual-only Gmail test. This CLI never touches Supabase, Storage or outbox.
// The "send" action is deliberately unreachable without a separate human review.
import {prepareTest,sendApprovedTest,APPROVAL_PHRASE} from './single-message.mjs';
function option(name){const n=process.argv.indexOf('--'+name);return n<0?undefined:process.argv[n+1];}
const action=process.argv[2];
if(action==='prepare'){
  const r=await prepareTest({
    eventType:option('event'),audience:option('audience'),
    to:option('to')
  });
  const a=r.payload;
  console.log(JSON.stringify({
    mode:'REVIEW_ONLY_NO_SEND',
    id:r.id,digest:r.digest,to:a.message.to,
    event_type:a.event_type,audience:a.audience,
    created_at:a.created_at,expires_at:a.expires_at,
    subject:a.message.subject,body:a.message.body,
    attachments:a.message.attachments.map(x=>({
      filename:x.filename,base64_bytes:x.content.length,sha256:r.payload.attachment_sha256,
      contains_real_case_data:false
    })),
    review_file:r.review_file,
    next_action:'An explicit separate approved action is required; nothing sent.'
  },null,2));
}else if(action==='send'){
  const result=await sendApprovedTest({
    id:option('id'),digest:option('digest'),confirm:option('confirm')
  });
  console.log(JSON.stringify(result,null,2));
}else{
  console.error('Usage: npm run email:test:gate -- prepare --event incident.created --audience ADMIN --to recipient@example.com');
  console.error('Sending requires exact --confirm "'+APPROVAL_PHRASE+'" and separate environment approval. See docs.');
  process.exitCode=2;
}
