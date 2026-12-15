// PR #168: ADMIN and PROPIETARIO use one incident controller and detail.
// All scenarios run offline with synthetic records; no remote Supabase writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const owner=fs.readFileSync(new URL('../../assets/js/owner/owner.js',import.meta.url),'utf8');
const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const ownerAdapter=fs.readFileSync(new URL('../../assets/js/supabase/owner.js',import.meta.url),'utf8');
const i18n=fs.readFileSync(new URL('../../assets/js/i18n.js',import.meta.url),'utf8');
assert.match(owner,/async function ownerIncidents\(\)\{return incidents\('',\{owner:true\}\)\}/);
assert.doesNotMatch(owner,/function ownerIncidentDetailHtml\(|function ownerIncidentOpenDetail\(/);
assert.match(admin,/async function incidents\(openId='',options=\{\}\)/);
assert.match(admin,/host\.innerHTML=parkingIncidentCaseFrame\(/);
assert.match(admin,/parkingIncidentListTable\(\{owner:ownerMode/);
assert.match(admin,/parkingIncidentOverviewHtml\(ownerMode\?rows:null\)/);
assert.match(admin,/parkingIncidentViewbarHtml\(\{owner:ownerMode\}\)/);
assert.match(admin,/if\(ownerMode\)delete state\.cache\.ownerNavPreset/);
assert.match(ownerAdapter,/UltimoQR, UltimaBusquedaMatricula, UltimoControlError/);
for(const lang of ['es','en'])assert.match(i18n,new RegExp('PARKING_I18N\\.'+lang+'\\.ownerIncidentCase=\\{'));

const begin=admin.indexOf('async function incidents(');
const end=admin.indexOf('function incidentTypeFromStatus(',begin);
const helpers=admin.slice(admin.indexOf('function parkingIncidentOverviewHtml('),admin.indexOf('function parkingIncidentCaseStyles(){'));
assert.ok(begin>0&&end>begin,'Shared incident controller extraction');

function setup({role='PROPIETARIO',incident=null}={}){
  const calls=[],pdfCalls=[],generated=[],elements=new Map();
  const inc=incident||{
    ID_Incidencia:'inc-own',ID_Vivienda:'home1',MatriculaObservada:'1234ABC',Tipo:'Otro',
    Situacion:'Plaza incorrecta',Estado:'Cerrada',Prioridad:'Normal',Intentos:2,
    FechaHora:'2026-12-15T10:30:00Z',FechaCierre:'2026-12-15T11:10:00Z',
    Descripcion:'Caso de prueba',AccionCierre:'Datos corregidos',ComentarioCierre:'Revisado',
    NombreUsuario:'REPORTER_SECRET_PERSON',Usuario:'reporter-private@example.invalid',
    NombreUsuarioCierre:'CLOSER_SECRET_PERSON',UsuarioCierre:'closer-private@example.invalid',
    UltimoQR:'2031-01-02T03:04:00Z',UltimaBusquedaMatricula:'2031-01-02T05:06:00Z',
    Fotos:['https://example.invalid/photo.jpg'],Seguimientos:[
      {ID_Seguimiento:'follow1',NumeroIntento:2,FechaHora:'2026-12-15T10:45:00Z',
        Observacion:'Seguimiento sin novedades',Usuario:'guard-private@example.invalid',
        Fotos:['https://example.invalid/followup.jpg']}
    ]
  };
  const makeElement=()=>({
    innerHTML:'',textContent:'',value:'',onclick:null,onchange:null,oninput:null,disabled:false,
    dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},scrollIntoView(){}
  });
  const $=selector=>{
    // Emulate real DOM null on a missing shared counter; this catches PRE's
    // "Cannot set properties of null (setting 'textContent')" regression.
    if(selector==='#incident-count'&&!elements.get('#main')?.innerHTML.includes('id="incident-count"'))return null;
    if(['#inc-root-maintenance','#inc-detail-close-case','#inc-detail-pdf',
      '#inc-detail-official-pdf','#incident-view-owner'].includes(selector))return null;
    if(!elements.has(selector))elements.set(selector,makeElement());
    return elements.get(selector);
  };
  const viewButton={dataset:{id:'inc-own'},onclick:null};
  const pdfButton={dataset:{id:'inc-own'},onclick:null};
  const context={
    $,
    PAGE_SIZE:20,
    document:{querySelectorAll:sel=>sel==='.inc-view'?[viewButton]:sel==='.owner-row-pdf'?[pdfButton]:[]},
    state:{cache:{},token:'synthetic',user:{IsRoot:false}},
    activeUiRole:()=>role,
    hasUiRole:()=>false,
    ownerData:async()=>{calls.push('ownerBundle');return {hs:[{ID_Vivienda:'home1'}],incs:[inc]}},
    call:async(action)=>{calls.push(action);throw Error('Owner must never call administrative endpoint: '+action)},
    viewUiState:()=>({viewMode:'list',status:''}),
    saveViewUiState:()=>{},
    periodFilterFields:()=>'',bindPeriodVisibility:()=>{},periodMatches:()=>true,
    parkingComplianceSetRules:()=>{throw Error('ADMIN compliance must not be used')},
    parkingScore:()=>{throw Error('ADMIN scoring must not run')},
    parkingCompliancePanel:()=>{throw Error('ADMIN scoring panel must not be shown')},
    previousWeekMadrid:()=>({start:'2026-12-07',end:'2026-12-14'}),
    currentWeekMadrid:()=>({start:'2026-12-14',end:'2026-12-21'}),
    esc:x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])),
    shortDateTime:s=>String(s??'').slice(0,16),
    recordHousingLabel:()=> 'Bloque 1, 1B',
    normalizePlateClient:p=>String(p||''),
    uiText:x=>x,t:x=>x,appDisplayName:()=> 'Parking Comunidad',
    parkingIncidentCaseStyles:()=>'<style>shared</style>',
    incidentIsQrLinkedCase:()=>false,
    incidentRelatedCasesClient:()=>[],
    incidentRelatedPlatesClient:()=>[],
    incidentEvidenceLinks:()=>'<a>Admin evidence</a>',
    ownerIncidentPhotoLinks:()=>'<a>Owner photo</a>',
    ownerIncidentCaseText:key=>key==='finalPdf'?'Descargar PDF final':key==='downloadPreview'?'Descargar PDF provisional':'',
    ownerIncidentReleasePdfPreview:()=>{},
    ownerIncidentPdfPreviewUrl:'',
    ownerIncidentPdfFilename:()=> 'report.pdf',
    openIncidentPdfForRow:async(...args)=>{pdfCalls.push(args)},
    generateIncidentPdf:async(...args)=>{generated.push(args);return {size:42}},
    incidentPdfFilename:()=> 'report.pdf',
    URL:{createObjectURL:()=> 'blob:synthetic',revokeObjectURL:()=>{}},
    busy:()=>{},toast:()=>{},pagerHtml:()=> '',
    exportButtonsHtml:()=>{throw Error('No admin exports')},
    err:e=>{throw e}
  };
  vm.runInNewContext(helpers+admin.slice(begin,end)+'\nglobalThis.sharedIncidents=incidents;',context);
  return {context,elements,viewButton,pdfButton,calls,pdfCalls,generated,inc,read:$};
}

test('shared incident navigation uses one live counter ID for both roles',()=>{
  const scope={esc:x=>String(x)};
  vm.runInNewContext(helpers+'\nglobalThis.sharedNavigation=parkingIncidentViewbarHtml;',scope);
  for(const owner of [false,true]){
    const html=scope.sharedNavigation({owner});
    assert.match(html,/id="incident-count"/);
    assert.doesNotMatch(html,/id="oi-count"/);
  }
  assert.match(admin,/\$\('#incident-count'\)\.textContent/);
});

test('owner uses one ADMIN-shaped incident screen but only authorized ownerBundle data',async()=>{
  const h=setup();
  await h.context.sharedIncidents('',{owner:true});
  assert.deepEqual(h.calls,['ownerBundle'],'No global ADMIN incident or housing query');
  const main=h.read('#main').innerHTML;
  const table=h.read('#incident-body').innerHTML;
  assert.match(main,/Mis incidencias/);
  assert.match(main,/incident-view-housing/);
  assert.match(main,/incident-view-dossiers/);
  assert.match(main,/incident-view-list/);
  assert.match(main,/incident-flat-list/);
  assert.match(main,/admin-incident-table/);
  assert.match(main,/id="incident-count"/);
  assert.doesNotMatch(main,/id="incident-view-owner"|id="incident-bulk-download"|id="incident-weekly-report"/);
  assert.doesNotMatch(main,/data-sort="UltimoQR"|data-sort="UltimaBusquedaMatricula"/);
  for(const secret of ['REPORTER_SECRET_PERSON','CLOSER_SECRET_PERSON','reporter-private@example.invalid',
    'closer-private@example.invalid','guard-private@example.invalid','2031-01-02T03:04','2031-01-02T05:06']){
    assert.ok(!table.includes(secret),'Leaked staff identity or control date: '+secret);
  }
  assert.match(table,/Datos corregidos/);
  assert.match(table,/Fecha de cierre:/);
  assert.match(table,/Ver detalle/);
  assert.match(table,/Descargar PDF final/);
  assert.ok(h.viewButton.onclick,'The shared Ver control must open a case');
});

test('same detail opens with facts, photographs, follow-ups, resolution and owner PDF, but no ADMIN tools',async()=>{
  const h=setup();
  await h.context.sharedIncidents('',{owner:true});
  h.viewButton.onclick();
  const html=h.read('#incident-detail').innerHTML;
  for(const text of ['parking-case-v4','parking-case-hero','parking-case-columns',
    'Caso de prueba','Owner photo','Seguimiento sin novedades','Datos corregidos',
    'owner-incident-pdf','RESOLUCIÓN']){
    assert.ok(html.includes(text),'Missing shared case content: '+text);
  }
  for(const secret of ['REPORTER_SECRET_PERSON','CLOSER_SECRET_PERSON','reporter-private@example.invalid',
    'closer-private@example.invalid','guard-private@example.invalid','inc-root-maintenance',
    'inc-detail-close-case','parking-case-score','Cerrada por']){
    assert.ok(!html.includes(secret),'Forbidden detail data/action: '+secret);
  }
  await h.read('#owner-incident-pdf').onclick();
  assert.equal(h.pdfCalls.length,1);
  assert.equal(h.pdfCalls[0][0].ID_Incidencia,'inc-own');
  assert.equal(h.generated.length,0);
});

test('owner cannot use view mode to gain ADMIN data and provisional PDF retains photo check',async()=>{
  const denied=setup({role:'ADMIN'});
  await assert.rejects(denied.context.sharedIncidents('',{owner:true}),/Vista de propietario no autorizada/);
  assert.equal(denied.calls.length,0);
  const open=setup({incident:{ID_Incidencia:'inc-own',ID_Vivienda:'home1',
    MatriculaObservada:'1234ABC',Tipo:'Otro',Estado:'Abierta',Intentos:1,
    FechaHora:'2026-12-15T10:30:00Z',Fotos:['https://example.invalid/one.jpg'],Seguimientos:[]}});
  await open.context.sharedIncidents('',{owner:true});
  open.viewButton.onclick();
  await open.read('#owner-incident-pdf').onclick();
  assert.equal(open.pdfCalls.length,1,'One click calls the authorized download helper');
  assert.equal(open.pdfCalls[0][0].ID_Incidencia,'inc-own');
  assert.equal(open.generated.length,0,'The shared helper owns PDF generation');
  assert.doesNotMatch(open.read('#incident-detail').innerHTML,/<iframe/i,
    'No inline PDF preview is added to the owner case');
});


test('owner list downloads PDF directly without opening the detail or rendering a preview',async()=>{
  for(const status of ['Abierta','Cerrada']){
    const h=setup({incident:{
      ID_Incidencia:'inc-own',ID_Vivienda:'home1',MatriculaObservada:'1234ABC',
      Tipo:'Otro',Estado:status,Intentos:1,FechaHora:'2026-12-15T10:30:00Z',Seguimientos:[]
    }});
    await h.context.sharedIncidents('',{owner:true});
    const list=h.read('#incident-body').innerHTML;
    assert.match(list,/Descargar PDF (provisional|final)/);
    assert.ok(h.pdfButton.onclick,'The row has a PDF download handler');
    await h.pdfButton.onclick();
    assert.equal(h.pdfCalls.length,1,'One click downloads an authorized row');
    assert.equal(h.pdfCalls[0][0].ID_Incidencia,'inc-own');
    assert.equal(h.read('#incident-detail').innerHTML,'',
      'Download from the list must not open the case or insert a PDF iframe');
  }
});

test('one-click helper enforces full photographs for provisional and authenticated final download',async()=>{
  const start=admin.indexOf('async function openIncidentPdfForRow(');
  const end=admin.indexOf('function consumeIncidentPdfDeepLink(',start);
  assert.ok(start>0&&end>start,'Shared PDF helper must exist');
  const generated=[],calls=[],downloads=[];
  const context={
    generateIncidentPdf:async(...args)=>{generated.push(args);return {saved:true}},
    call:async(...args)=>{calls.push(args);return {url:'https://example.invalid/authorized.pdf'}},
    downloadIncidentPdfFile:async(...args)=>{downloads.push(args)}
  };
  vm.runInNewContext(admin.slice(start,end)+'\nglobalThis.downloadTest=openIncidentPdfForRow;',context);
  await context.downloadTest({ID_Incidencia:'open',Estado:'Abierta'},'Vivienda 1');
  assert.equal(generated.length,1);
  assert.equal(generated[0][2].requireAllPhotos,true);
  assert.notEqual(generated[0][2].asBlob,true,'Open case uses doc.save(), not preview blobs');
  assert.equal(calls.length,0);
  await context.downloadTest({ID_Incidencia:'closed',Estado:'Cerrada'},'Vivienda 1');
  assert.equal(generated.length,1,'Final PDF must not be regenerated');
  assert.equal(calls.length,1);
  assert.equal(calls[0][0],'downloadIncidentPdf');
  assert.equal(calls[0][1].id,'closed');
  assert.equal(downloads.length,1);
  assert.equal(downloads[0][0],'https://example.invalid/authorized.pdf');
});
