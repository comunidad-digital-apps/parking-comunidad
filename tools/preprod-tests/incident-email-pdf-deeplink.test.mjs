// Deep-link and five-template regression. No browser, provider or private data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const owner=fs.readFileSync(new URL('../../assets/js/owner/owner.js',import.meta.url),'utf8');
const auth=fs.readFileSync(new URL('../../assets/js/auth-navigation.js',import.meta.url),'utf8');
const edge=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
const form=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/template-preflight.ts',import.meta.url),'utf8');
const mail=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/grouped-mail.ts',import.meta.url),'utf8');
const worker=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/grouped-dispatch-worker.ts',import.meta.url),'utf8');
test('PDF deep link only consumes a matching authenticated incident',()=>{
  const start=admin.indexOf('function consumeIncidentPdfDeepLink(');
  const end=admin.indexOf('\nfunction unregisteredCollageItems(',start);
  assert.ok(start>0&&end>start,'deep-link function exists');
  const source=admin.slice(start,end);
  const id='00000000-0000-4000-8000-000000000001';
  function run(query,target=id){
    const changes=[];
    const context={location:{href:'https://comunidad-digital-apps.github.io/parking-comunidad/index.html?'+query},
      history:{state:{},replaceState:(_s,_title,url)=>changes.push(url)},URL};
    vm.runInNewContext(source+'\nthis.consume=consumeIncidentPdfDeepLink;',context);
    return {accepted:context.consume(target),changes};
  }
  const accepted=run('openIncident='+id+'&viewPdf=1');
  assert.equal(accepted.accepted,true);
  assert.equal(accepted.changes.length,1);
  assert.match(accepted.changes[0],/openIncident=/);
  assert.doesNotMatch(accepted.changes[0],/viewPdf=/);
  assert.equal(run('openIncident='+id+'&viewPdf=0').accepted,false);
  assert.equal(run('openIncident='+id+'&viewPdf=1','00000000-0000-4000-8000-000000000002').accepted,false);
});
test('both roles route to a protected PDF, no public signed URL or direct browser service role',()=>{
  assert.match(auth,/state\.cache\.incidentFocus=incident/);
  assert.match(auth,/ownerNavPreset=\{view:'ownerIncidents',incidentId:incident\}/);
  assert.match(admin,/generateIncidentPdf\(row,housingLabel,\{requireAllPhotos:true\}\)/);
  assert.match(admin,/call\('downloadIncidentPdf',\{id:row\.ID_Incidencia\}\)/);
  // Owner reuses ADMIN's single incidents() controller; no duplicated owner
  // detail/download code. The focused case must come from authorized ownerData.
  assert.match(owner,/return incidents\('',\{owner:true\}\)/);
  assert.match(admin,/const ownerMode=options\?\.owner===true/);
  assert.match(admin,/if\(ownerMode&&activeUiRole\(\)!=='PROPIETARIO'\)/);
  assert.match(admin,/await ownerData\(\)\.then\(\(\{incs,hs\}\)=>\[incs,hs\]\)/);
  assert.match(admin,/const focusId=openId\|\|\(ownerMode\?ownerPreset\?\.incidentId/);
  assert.match(admin,/const target=rows\.find\(r=>r\.ID_Incidencia===focusId\)/);
  assert.match(admin,/if\(consumeIncidentPdfDeepLink\(target\.ID_Incidencia\)\)/);
  assert.match(admin,/await openIncidentPdfForRow\(target,/);
  assert.match(edge,/authenticatedOfficialPdfReader\(req,incident\)/);
  assert.match(edge,/prepareGroupedOfficialPdfs\(service,\{enabled:true,limit:1,incidentId:incident\.id\}\)/);
});
test('closure adds PDF_URL, creation CID, requests and weekly remain unchanged',()=>{
  assert.match(mail,/vars\.PDF_URL=pdf\.toString\(\)/);
  assert.match(form,/incident-notification/);
  assert.match(form,/incidencia-cerrada/);
  assert.match(form,/PDF_URL/);
  assert.match(worker,/content_id:'incident-photo'/);
  assert.match(worker,/photoFilename\(row\.type_label,contentType\)/);
  assert.match(worker,/PARKING_GROUPED_ALLOWED_DISPATCH_IDS|approvedDispatchIds/);
  // Future traffic remains live-only; the reviewed historical lane explicitly
  // scopes an alternate origin and never changes the default automatic lane.
  assert.ok(worker.includes("const selectedOrigin=reviewed||'live'"));
  assert.ok(worker.includes(".eq('origin',selectedOrigin)"));
  assert.ok(worker.includes('const auto=settings.newEventsEnabled===true'));
  assert.match(worker,/row\.event_type==='weekly\.report'\?await artifact\(service,row\):\[\]/);
  assert.match(mail,/if\(eventType==='incident.closed'\)/);
});
