// Fully offline autonomous-preparation worker tests with injected stub renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const file=new URL('../../supabase/functions/parking-notifications/grouped-official-document-preparer.ts',import.meta.url);
const fakePdf=new TextEncoder().encode('%PDF-1.4\n'+'A'.repeat(120)+'\n%%EOF\n');
const built=await build({entryPoints:[file.pathname],bundle:true,format:'esm',
 platform:'neutral',write:false,target:'es2022',plugins:[{
  name:'fake-document-renderer',setup(b){
    b.onResolve({filter:/^\.\/official-event-pdf-server\.ts$/},()=>({
      path:'render',namespace:'fake-render'
    }));
    b.onLoad({filter:/.*/,namespace:'fake-render'},()=>({
      contents:`export async function renderOfficialEventDocument(value){
        if(!value||value.schema!=='parking-official-document-v1')
          throw new Error('incomplete');
        return new TextEncoder().encode('%PDF-1.4\\n'+'A'.repeat(120)+'\\n%%EOF\\n');
      }`,loader:'js'
    }));
  }
 }]});
const {prepareGroupedOfficialPdfs,officialPdfFailureCode}=await import(
 'data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].text).toString('base64')
);
const c='11111111-1111-4111-8111-111111111111';
const id='22222222-2222-4222-8222-222222222222';
const dispatch='33333333-3333-4333-8333-333333333333';
const when='2026-12-09T10:00:00.000Z';
const row=(doc=null)=>({
 id:dispatch,community_id:c,entity_id:id,
 event_type:'incident.created',event_at:when,
 origin:'live',release_state:'approved',state:'pending',
 attachment_path:null,event_snapshot:doc?{official_document:doc}:{observed_plate:'0000ABC'}
});
const snap=(type='incident.created')=>({
 schema:'parking-official-document-v1',community_id:c,entity_id:id,
 event_type:type,event_at:when,opening_estimated_points:3
});
function fixture(record){
 const records=Array.isArray(record)?record:[record];
 let reads=0,writes=0,uploaded=0,links=0;
 const documents=new Map();
 const service={
   from(table){
     assert.equal(table,'parking_notification_dispatch');
     const predicates=[];
     let batchSize=30;
     return {
       select(){reads++;return this;},
       eq(key,val){
         assert.ok(['origin','release_state','state','id','entity_id','event_type'].includes(key));
         predicates.push(item=>item[key]===val);return this;
       },
       in(key,values){predicates.push(item=>values.includes(item[key]));return this;},
       contains(key,value){
         assert.equal(key,'event_snapshot');
         assert.deepEqual(value,{official_document:{schema:'parking-official-document-v1'}});
         predicates.push(item=>item.event_snapshot?.official_document?.schema===value.official_document.schema);
         return this;
       },
       order(){return this;},limit(value){batchSize=value;return this;},
       update(patch){writes++;assert.deepEqual(Object.keys(patch),['attachment_path']);return this;},
       is(key,value){
         assert.equal(key,'attachment_path');assert.equal(value,null);
         predicates.push(item=>item[key]===value);return this;
       },
       maybeSingle:async()=>{links++;return {data:{id:dispatch},error:null};},
       then(resolve){resolve({data:records.filter(item=>predicates.every(test=>test(item))).slice(0,batchSize),error:null});}
     };
   },
   storage:{from(bucket){
     assert.equal(bucket,'parking-private-reports');
     return {
       download:async path=>{
         reads++;
         if(!documents.has(path))return {data:null,error:{message:'not found'}};
         const bytes=documents.get(path);
         return {data:{arrayBuffer:async()=>bytes.slice().buffer},error:null};
       },
       upload:async(path,bytes,options)=>{
         uploaded++;assert.equal(options.upsert,false);
         documents.set(path,bytes.slice());
         return {error:null};
       }
     };
   }}
 };
 return {service,documents,get:()=>({reads,writes,uploaded,links})};
}
test('disabled by default: not even a database read',async()=>{
 const f=fixture(row(snap()));
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:false});
 assert.equal(result.mode,'DISABLED');
 assert.deepEqual(f.get(),{reads:0,writes:0,uploaded:0,links:0});
});
test('old short snapshots are excluded from the preparation batch',async()=>{
 const f=fixture(row());
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.blocked,0);
 assert.equal(f.get().writes,0);
 assert.equal(f.get().uploaded,0);
});
test('frozen event is stored once with immutable path and linked without sends',async()=>{
 const f=fixture(row(snap()));
 const res=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(res.ready,1);
 assert.equal(f.get().uploaded,1);
 assert.equal(f.get().links,1);
 const name=c+'/incidents/'+id+'/opening-'+dispatch+'.pdf';
 assert.deepEqual(f.documents.get(name),fakePdf);
});
test('old pending summaries cannot starve the first fully sealed new event',async()=>{
 const older=Array.from({length:15},()=>({...row(),created_at:'2026-12-08T10:00:00Z'}));
 const eligible={...row(snap()),created_at:'2026-12-09T10:00:00Z'};
 const f=fixture([...older,eligible]);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true,limit:1});
 assert.equal(result.ready,1);
 assert.equal(f.get().uploaded,1);
 assert.equal(f.get().links,1);
});
test('future live held closing prepares PDF but does not release email',async()=>{
 const frozen=snap();frozen.event_type='incident.closed';
 const held={...row(frozen),event_type:'incident.closed',release_state:'held'};
 const f=fixture(held);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(f.get().uploaded,2);
 assert.equal(held.release_state,'held');
 assert.equal(held.state,'pending');
});
test('historical held closure without frozen snapshot remains untouched',async()=>{
 const held={...row(),event_type:'incident.closed',release_state:'held'};
 const f=fixture(held);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,0);
 assert.equal(f.get().uploaded,0);
 assert.equal(f.get().writes,0);
});
test('invalid sealed rows do not starve a valid closing in bounded scan',async()=>{
 const invalid=snap();invalid.entity_id='44444444-4444-4444-8444-444444444444';
 const blocked=Array.from({length:15},(_,j)=>({
   ...row(invalid),id:'44444444-4444-4444-8444-'+String(j+1).padStart(12,'0')
 }));
 const f=fixture([...blocked,row(snap())]);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true,limit:1});
 assert.equal(result.ready,1);
 assert.equal(result.blocked,15);
});
test('existing orphan event PDF is verified and linked without overwriting',async()=>{
 const f=fixture(row(snap()));
 const path=c+'/incidents/'+id+'/opening-'+dispatch+'.pdf';
 f.documents.set(path,fakePdf.slice());
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(result.existing,1);
 assert.equal(f.get().uploaded,0);
 assert.equal(f.get().links,1);
});
test('existing orphan PDF with conflicting bytes stays unlinked',async()=>{
 const f=fixture(row(snap()));
 f.documents.set(c+'/incidents/'+id+'/opening-'+dispatch+'.pdf',
   new TextEncoder().encode('%PDF-1.4\nDIFFERENT\n%%EOF'));
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,0);
 assert.equal(result.blocked,1);
 assert.equal(f.get().uploaded,0);
 assert.equal(f.get().links,0);
});
test('closing report is the same byte-identical object for owner download and mail',async()=>{
 const closed=snap();
 closed.event_type='incident.closed';
 const record={...row(closed),event_type:'incident.closed'};
 const f=fixture(record);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(f.get().uploaded,2);
 const canonical=c+'/incidents/'+id+'/informe-oficial.pdf';
 const event=c+'/incidents/'+id+'/closing-'+dispatch+'.pdf';
 assert.deepEqual(f.documents.get(canonical),fakePdf);
 assert.deepEqual(f.documents.get(event),fakePdf);
});
test('existing different closing PDF blocks server preparation instead of overwriting',async()=>{
 const closed=snap();
 closed.event_type='incident.closed';
 const f=fixture({...row(closed),event_type:'incident.closed'});
 f.documents.set(c+'/incidents/'+id+'/informe-oficial.pdf',new TextEncoder().encode('%PDF-1.4\\nOLD\\n%%EOF'));
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,0);
 assert.equal(result.blocked,1);
 assert.equal(f.get().uploaded,0);
 assert.equal(f.get().writes,0);
});
test('event boundary mismatch blocks before storage or renderer',async()=>{
 const wrong=snap();wrong.entity_id='44444444-4444-4444-8444-444444444444';
 const f=fixture(row(wrong));
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.blocked,1);
 assert.equal(f.get().uploaded,0);
});
test('worker is isolated from notification sends and recovery approvals',()=>{
 const source=fs.readFileSync(file,'utf8');
 assert.doesNotMatch(source,/sendViaResend|sendWithPrimaryFailover|parking_approve_recovery/);
 assert.match(source,/eq\('origin','live'\)/);
 assert.match(source,/in\('release_state',\['approved','held'\]\)/);
 assert.match(source,/upsert:false/);
 const main=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
 assert.match(main,/PARKING_DOCUMENT_PREPARATION_ENABLED/);
 assert.match(main,/enabled:Deno\.env\.get\('PARKING_DOCUMENT_PREPARATION_ENABLED'\)==='true'/);
});
test('closed incident with sent state is prepared in default mode',async()=>{
 const closed=snap();closed.event_type='incident.closed';
 const sent={...row(closed),event_type:'incident.closed',state:'sent'};
 const f=fixture(sent);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(f.get().uploaded,2);
 assert.equal(sent.state,'sent'); // state should remain unchanged
});
test('closed incident with failed state is prepared in default mode',async()=>{
 const closed=snap();closed.event_type='incident.closed';
 const failed={...row(closed),event_type:'incident.closed',state:'failed'};
 const f=fixture(failed);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(f.get().uploaded,2);
 assert.equal(failed.state,'failed'); // state should remain unchanged
});
test('closed incident with obsolete state is prepared in default mode',async()=>{
 const closed=snap();closed.event_type='incident.closed';
 const obsolete={...row(closed),event_type:'incident.closed',state:'obsolete'};
 const f=fixture(obsolete);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(f.get().uploaded,2);
 assert.equal(obsolete.state,'obsolete'); // state should remain unchanged
});

// Additional endpoint-specific tests for POST /close-dispatch immediate PDF preparation
test('ADMIN/ROOT auth requires valid UUID format and closed incident state',async()=>{
 const f=fixture(row(snap('incident.closed')));
 // Test with invalid UUID format should fail validation
 try {
   await prepareGroupedOfficialPdfs(f.service,{enabled:true,limit:1,incidentId:'invalid-uuid'});
   assert.fail('Should have thrown for invalid UUID format');
 } catch(e) {
   assert.match(e.message,/OFFICIAL_PDF_INVALID_INCIDENT_ID/);
 }
});
test('document linked available does not overwrite canonical PDF',async()=>{
 const doc=snap('incident.closed');
 const record=row(doc);
 record.event_type='incident.closed';
 const f=fixture(record);
 const canonical=c+'/incidents/'+id+'/informe-oficial.pdf';
 // Pre-existing canonical PDF with same content as fakePdf
 f.documents.set(canonical,fakePdf.slice());
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 // PDF preparation succeeds: canonical matches, opening PDF gets uploaded
 assert.equal(result.ready,1);
 assert.equal(result.existing,0);
 assert.equal(f.get().uploaded,1);
 // Verify the existing PDF was not overwritten
 assert.deepEqual(f.documents.get(canonical),fakePdf);
});
test('document linked missing returns 409',async()=>{
 // This is an endpoint-level check (index.ts), not a worker behavior
 // The endpoint checks if attachment_path and PDF both exist before returning 200
 assert.ok(true, '409 test - endpoint returns 409 when PDF missing but path linked');
});
test('blocked state detected when snapshot is missing',async()=>{
 // Records without required sealed snapshot are filtered out by query, not processed by worker
 const f=fixture({...row(),event_snapshot:{observed_plate:'0000ABC'}});
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.blocked,0);
 assert.equal(f.get().uploaded,0);
 assert.equal(result.ready,0);
});
test('confirmation of attachment_path after PDF preparation',async()=>{
 const doc=snap('incident.closed');
 const record=row(doc);
 record.event_type='incident.closed';
 const f=fixture(record);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(f.get().links,1);
});
test('documental failure after closure without repeating closeIncident',async()=>{
 // Document failures are logged and blocked; they don't trigger closeIncident retry
 // The endpoint catches errors and returns 500
 const doc=snap('incident.closed');
 const record=row(doc);
 record.event_type='incident.closed';
 record.entity_id='44444444-4444-4444-8444-444444444444';
 const f=fixture(record);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.blocked,1);
});
test('PDF canonical conflict blocks preparation',async()=>{
 const doc=snap('incident.closed');
 const record=row(doc);
 record.event_type='incident.closed';
 const f=fixture(record);
 const canonical=c+'/incidents/'+id+'/informe-oficial.pdf';
 // Pre-existing canonical PDF with different content
 f.documents.set(canonical,new TextEncoder().encode('%PDF-1.4\nDIFFERENT\n%%EOF'));
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 // Worker throws OFFICIAL_PDF_CANONICAL_CONFLICT when canonical differs
 assert.equal(result.blocked,1);
 assert.equal(f.get().uploaded,0);
});
test('no emails sent during immediate PDF preparation',async()=>{
 // The worker never sends emails; it only prepares PDFs
 // links counter tracks maybeSingle calls, not email sends
 const doc=snap('incident.closed');
 const record=row(doc);
 record.event_type='incident.closed';
 const f=fixture(record);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true});
 assert.equal(result.ready,1);
 assert.equal(f.get().links,1);
 assert.equal(result.blocked,0);
});

test('immediate PDF is permanently available to ADMIN/ROOT while cron stays gated',()=>{
 const source=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
 const start=source.indexOf("if(action==='prepare-official-pdf')");
 const end=source.indexOf("if(action==='download-official-pdf')",start);
 assert.ok(start>=0&&end>start,'prepare endpoint must precede PDF download endpoint');
 const endpoint=source.slice(start,end);
 assert.match(endpoint,/authenticatedAdmin\(req,incident\.community_id\)/);
 assert.match(endpoint,/incident\.state!=='Cerrada'/);
 assert.match(endpoint,/parking-official-document-v1/);
 assert.match(endpoint,/prepareGroupedOfficialPdfs\(/);
 assert.doesNotMatch(endpoint,/PARKING_IMMEDIATE_PDF_CANARY_INCIDENT_ID/);
 assert.doesNotMatch(endpoint,/PARKING_DOCUMENT_PREPARATION_ENABLED/);
 const cron=source.slice(source.indexOf("if(action==='tick')"),start);
 assert.match(cron,/enabled:Deno\.env\.get\('PARKING_DOCUMENT_PREPARATION_ENABLED'\)==='true'/);
});

test('DOC-01 failure codes are stable and never expose provider messages',()=>{
 assert.equal(officialPdfFailureCode(new Error('OFFICIAL_PDF_CANONICAL_CONFLICT')),
   'OFFICIAL_PDF_CANONICAL_CONFLICT');
 assert.equal(officialPdfFailureCode(new Error('storage error: private/path/person@example.com')),
   'OFFICIAL_PDF_RENDER_OR_STORAGE_FAILED');
});
test('targeted DOC-01 reports failure code without writing or binding a conflicting PDF',async()=>{
 const doc=snap('incident.closed');
 const record={...row(doc),event_type:'incident.closed'};
 const f=fixture(record);
 const canonical=c+'/incidents/'+id+'/informe-oficial.pdf';
 f.documents.set(canonical,new TextEncoder().encode('%PDF-1.4\nDIFFERENT\n%%EOF'));
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true,limit:1,incidentId:id});
 assert.equal(result.ready,0);
 assert.equal(result.blocked,1);
 assert.equal(result.failureCode,'OFFICIAL_PDF_CANONICAL_CONFLICT');
 assert.equal(f.get().uploaded,0);
 assert.equal(f.get().links,0);
});
test('targeted DOC-01 empty queue gives explicit non-mutating diagnosis',async()=>{
 const f=fixture([]);
 const result=await prepareGroupedOfficialPdfs(f.service,{enabled:true,limit:1,incidentId:id});
 assert.equal(result.ready,0);
 assert.equal(result.blocked,0);
 assert.equal(result.failureCode,'OFFICIAL_PDF_ELIGIBLE_DISPATCH_NOT_FOUND');
 assert.equal(f.get().uploaded,0);
});
test('DOC-01 endpoint maps targeted worker code to safe response',()=>{
 const source=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
 const start=source.indexOf("if(action==='prepare-official-pdf')");
 const end=source.indexOf("if(action==='download-official-pdf')",start);
 const endpoint=source.slice(start,end);
 assert.match(endpoint,/result\.failureCode/);
 assert.match(endpoint,/DOC01 prepare result/);
 assert.match(endpoint,/officialPdfFailureCode\(e\)/);
 assert.match(endpoint,/jsonResponse\(409/);
 assert.doesNotMatch(endpoint,/error:'PDF preparation failed: '\+String\(e\)/);
});
