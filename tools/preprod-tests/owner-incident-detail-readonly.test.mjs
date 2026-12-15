// PRE: authorized owner incident detail is view-only; incident replies (F07.1)
// require a separate schema/RLS/audit design. No remote calls or writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const owner=fs.readFileSync(new URL('../../assets/js/owner/owner.js',import.meta.url),'utf8');
const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const i18nSource=fs.readFileSync(new URL('../../assets/js/i18n.js',import.meta.url),'utf8');
const caseDictionary=lang=>{
  const re=new RegExp('PARKING_I18N\\.'+lang+'\\.ownerIncidentCase=\\{([\\s\\S]*?)\\};');
  const match=i18nSource.match(re);
  assert.ok(match,'ownerIncidentCase '+lang+' translations missing');
  return vm.runInNewContext('({'+match[1]+'})');
};
const ownerCaseEs=caseDictionary('es'),ownerCaseEn=caseDictionary('en');
assert.deepEqual(Object.keys(ownerCaseEs).sort(),Object.keys(ownerCaseEn).sort());
assert.ok(Object.keys(ownerCaseEs).length>20);


const begin=owner.indexOf('let ownerIncidentPdfPreviewUrl =');
const end=owner.indexOf('async function ownerIncidents(){',begin);
assert.ok(begin>0&&end>begin,'Read-only detail helpers must be in owner.js');
assert.match(owner,/owner-incident-open/);
assert.match(admin,/function parkingIncidentCaseStyles\(\)/);
assert.match(admin,/\$\{parkingIncidentCaseStyles\(\)\}/);
assert.match(admin,/function parkingIncidentListTable\(/);
assert.match(admin,/function parkingIncidentCaseFrame\(/);
assert.match(admin,/host\.innerHTML=parkingIncidentCaseFrame\(/);
assert.match(admin,/parkingIncidentListTable\(\{bulk:hasUiRole\('ADMIN'\)\}\)/);
assert.match(owner.slice(begin,end),/parkingIncidentCaseFrame\(\{/);
assert.match(owner,/parkingIncidentListTable\(\{owner:true\}\)/);
assert.match(owner,/incs\.find\(r=>r\.ID_Incidencia===openButton\.dataset\.incidentId\)/);
assert.match(owner,/ownerIncidentOpenDetail\(incident,recordHousingLabel/);
assert.match(owner,/openIncidentPdfForRow\(incident,recordHousingLabel/);
assert.doesNotMatch(owner.slice(begin,end),/saveIncident|closeIncident|insert\(|update\(|rpc\(/);

function setup({error=null}={}){
  const messages=[],pdfCalls=[],downloadCalls=[],objects=[],released=[],elements={};
  for(const id of ['#main','#owner-incident-back','#owner-incident-pdf','#owner-incident-pdf-viewer'])
    elements[id]={innerHTML:'',textContent:'',onclick:null};
  const escaped=x=>String(x).replace(/[&<>"']/g,ch=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[ch]);
  const context={
    esc:escaped,
    t:key=>key.startsWith('ownerIncidentCase.')?ownerCaseEs[key.slice('ownerIncidentCase.'.length)]||key:key,
    shortDateTime:s=>String(s).slice(0,16),
    incidentPhotoUrls:row=>[...(row?.Fotos||[]),row?.Foto].filter(Boolean),
    $:id=>elements[id],
    busy:()=>{},
    toast:(message,red)=>messages.push({message,red}),
    ownerIncidents:()=>{context.backCalled=true},
    parkingIncidentCaseStyles:()=>'<style>/* identical shared case CSS */</style>',
    appDisplayName:()=> 'Parking Comunidad',
    generateIncidentPdf:async(...args)=>{
      pdfCalls.push(args);
      if(error)throw error;
      return {size:42};
    },
    openIncidentPdfForRow:async(...args)=>downloadCalls.push(args),
    incidentPdfFilename:()=> 'provisional.pdf',
    URL:{
      createObjectURL(blob){const url='blob:https://example.invalid/mock-'+objects.length;objects.push({blob,url});return url;},
      revokeObjectURL(url){released.push(url);}
    }
  };
  vm.runInNewContext(admin.slice(admin.indexOf('function parkingIncidentOverviewHtml('),admin.indexOf('function parkingIncidentCaseStyles(){'))+owner.slice(begin,end)+
    '\nglobalThis.testDetail={ownerIncidentDetailHtml,ownerIncidentOpenDetail,ownerIncidentReleasePdfPreview};',
    context);
  return {...context,elements,messages,pdfCalls,downloadCalls,objects,released,api:context.testDetail,getBackCalled:()=>context.backCalled===true};
}

const record={
  ID_Incidencia:'inc-own',MatriculaObservada:'1234ABC',Estado:'Abierta',
  Tipo:'QR no presentado',Situacion:'QR activo no presentado',
  Prioridad:'Atención',Intentos:3,Descripcion:'Observado sin QR',
  FechaHora:'2026-12-15T10:30:00Z',
  Fotos:['https://example.invalid/case.jpg'],
  Seguimientos:[
    {ID_Seguimiento:'follow-own',NumeroIntento:3,FechaHora:'2026-12-15T11:00:00Z',Situacion:'Reincidencia',Observacion:'',Fotos:['https://example.invalid/followup.jpg']}
  ]
};

test('shows owner-only case, photo and follow-up data; escapes untrusted HTML',()=>{
  const h=setup();
  const html=h.api.ownerIncidentDetailHtml({...record,Descripcion:'<img src=x onerror=alert(1)>',Observacion:'a&b'},'Bloque 1, 1B');
  for(const phrase of ['inc-own','1234ABC','Bloque 1, 1B','Atención','Intento 3','Sin observación','Evidencia seguimiento','Abrir PDF provisional'])
    assert.ok(html.includes(phrase),'Missing detail: '+phrase);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!html.includes('<img src=x onerror=alert(1)>'));
  assert.ok(html.includes('https://example.invalid/followup.jpg'));
  assert.match(html,/parking-case-hero/);
  assert.match(html,/parking-case-overview/);
  assert.match(html,/parking-case-columns/);
  assert.match(html,/parking-case-section/);
  assert.match(html,/parking-case-followups/);
  assert.match(html,/parking-case-owner-replies/);
  assert.doesNotMatch(html,/<textarea|Enviar comentario|Registrar seguimiento|Resolver incidencia|Cerrar incidencia|inc-detail-close-case|inc-root-maintenance/i);
});

test('owner detail matches ADMIN layout but never shows CONTROL tools or staff actors',()=>{
  const h=setup();
  const sensitive={
    ...record,
    NombreUsuario:'REPORTER_SECRET_PERSON',
    Usuario:'reporter-private@example.invalid',
    NombreUsuarioCierre:'CLOSER_SECRET_PERSON',
    UsuarioCierre:'closer-private@example.invalid',
    NombrePropietarioAlHecho:'HISTORIC_OWNER_PRIVATE',
    Seguimientos:[{
      ...record.Seguimientos[0],
      NombreUsuario:'FOLLOWUP_SECRET_PERSON',
      Usuario:'guard-private@example.invalid'
    }]
  };
  const html=h.api.ownerIncidentDetailHtml(sensitive,'Bloque 1, 1B');
  for(const name of [
    'REPORTER_SECRET_PERSON','reporter-private@example.invalid',
    'CLOSER_SECRET_PERSON','closer-private@example.invalid',
    'FOLLOWUP_SECRET_PERSON','guard-private@example.invalid','HISTORIC_OWNER_PRIVATE'
  ])assert.ok(!html.includes(name),'Sensitive identity leaked to owner: '+name);
  assert.doesNotMatch(html,/Escanear QR|Buscar matrícula|Buscar por matrícula|Cerrar incidencia|Resolver incidencia|Registrar seguimiento/i);
  assert.match(html,/parking-case-v4/);
  assert.match(html,/parking-case-hero/);
  assert.match(html,/parking-case-followups/);
  const buttons=[...html.matchAll(/<button\b[^>]*\bid="([^"]+)"/g)].map(([,id])=>id);
  assert.deepEqual(buttons.sort(),['owner-incident-back','owner-incident-pdf']);
});

test('missing evidence keeps read-only case usable and does not render javascript image URI',()=>{
  const h=setup();
  const html=h.api.ownerIncidentDetailHtml({...record,Fotos:['javascript:alert(1)'],Seguimientos:[]},'');
  assert.match(html,/No hay fotografías disponibles/);
  assert.match(html,/No hay seguimientos registrados/);
  assert.doesNotMatch(html,/href="javascript:/i);
});

test('closed case has resolution and final PDF only, with existing authorized download',async()=>{
  const h=setup();
  const row={...record,Estado:'Cerrada',AccionCierre:'Datos corregidos',ComentarioCierre:'Revisado',FechaCierre:'2026-12-15T11:10:00Z'};
  const html=h.api.ownerIncidentDetailHtml(row,'Bloque 1, 1B');
  assert.match(html,/RESOLUCIÓN/);
  assert.match(html,/Descargar PDF final/);
  h.api.ownerIncidentOpenDetail(row,'Bloque 1, 1B');
  await h.elements['#owner-incident-pdf'].onclick();
  assert.equal(h.downloadCalls.length,1);
  assert.equal(h.pdfCalls.length,0);
});

test('open case PDF renders in-page with download fallback and strict photo check',async()=>{
  const h=setup();
  h.api.ownerIncidentOpenDetail(record,'Bloque 1, 1B');
  await h.elements['#owner-incident-pdf'].onclick();
  assert.equal(h.pdfCalls.length,1);
  assert.equal(h.pdfCalls[0][2].requireAllPhotos,true);
  assert.equal(h.pdfCalls[0][2].asBlob,true);
  assert.match(h.elements['#owner-incident-pdf-viewer'].innerHTML,/<iframe/);
  assert.match(h.elements['#owner-incident-pdf-viewer'].innerHTML,/Descargar PDF provisional/);
  assert.match(h.elements['#owner-incident-pdf-viewer'].innerHTML,/blob:https:\/\/example.invalid\/mock-0/);
  assert.equal(h.messages.length,0);
  h.elements['#owner-incident-back'].onclick();
  assert.equal(h.getBackCalled(),true);
  assert.equal(h.released.length,1);
});

test('broken photo fails visibly without silently generating an incomplete PDF',async()=>{
  const h=setup({error:new Error('OFFICIAL_PDF_PHOTO_UNAVAILABLE')});
  h.api.ownerIncidentOpenDetail(record,'Bloque 1, 1B');
  await h.elements['#owner-incident-pdf'].onclick();
  assert.equal(h.objects.length,0);
  assert.equal(h.messages.length,1);
  assert.match(h.messages[0].message,/fotografía no está disponible/);
  assert.equal(h.messages[0].red,true);
});


test('owner list follows ADMIN table contract with filtered, privacy-safe columns',()=>{
  const begin=owner.indexOf('async function ownerIncidents(){');
  const end=owner.indexOf('async function ownerRequests(){',begin);
  assert.ok(begin>=0&&end>begin);
  const list=owner.slice(begin,end);
  for(const field of ['parkingIncidentListTable({owner:true})','id="oi-priority"','id="oi-origin"',
    'owner-incident-open','ownerIncidentPhotoLinks',
    'ownerIncidentOpenDetail','Fecha de cierre:','saveViewUiState']){
    assert.ok(list.includes(field),'Missing owner list feature: '+field);
  }
  assert.doesNotMatch(list,/Cerrada por|NombreUsuario|UsuarioCierre|Object\.values\(r\)/);
  assert.doesNotMatch(list,/UltimoQR|UltimaBusquedaMatricula|Último QR|Última búsqueda/);
  assert.match(list,/item\.Observacion/,'Allowed follow-up text must remain searchable');
  assert.match(list,/r\.ComentarioCierre/,'Resolution comment remains searchable');
  assert.match(list,/r\.UltimoSeguimiento/,'Follow-up time remains visible');
});

test('owner list renders closed cases without staff names and never searches actor data',async()=>{
  const begin=owner.indexOf('let ownerIncidentPdfPreviewUrl =');
  const end=owner.indexOf('async function ownerRequests(){',begin);
  const elements={};
  const get=id=>{
    if(!elements[id])elements[id]={innerHTML:'',textContent:'',value:'',oninput:null,onchange:null,onclick:null,addEventListener(){}};
    return elements[id];
  };
  const sensitive={
    ...record,ID_Vivienda:'home1',Estado:'Cerrada',FechaCierre:'2026-12-15T12:30:00Z',
    UsuarioCierre:'closer-private@example.invalid',NombreUsuarioCierre:'CLOSER_SECRET_PERSON',
    Usuario:'reporter-private@example.invalid',NombreUsuario:'REPORTER_SECRET_PERSON',
    UltimoQR:'2031-01-02T03:04:00Z',UltimaBusquedaMatricula:'2031-01-02T05:06:00Z',
    AccionCierre:'Revisado',ComentarioCierre:'Datos corregidos',
    Seguimientos:[{...record.Seguimientos[0],Usuario:'guard-private@example.invalid',Observacion:'Seguimiento sin novedades'}]
  };
  const context={
    esc:x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])),
    t:key=>key.startsWith('ownerIncidentCase.')?ownerCaseEs[key.slice('ownerIncidentCase.'.length)]||key:key,
    shortDateTime:s=>String(s??'').slice(0,16),
    ownerData:async()=>({hs:[{ID_Vivienda:'home1'}],incs:[sensitive]}),
    viewUiState:()=>({st:''}),state:{cache:{}},recordHousingLabel:()=> 'Bloque 1, 1B',
    periodFilterFields:()=>'',bindPeriodVisibility:()=>{},periodMatches:()=>true,
    groupedRowsStable:()=>[],naturalSort:()=>0,saveViewUiState:()=>{},
    incidentPhotoUrls:row=>[...(row?.Fotos||[]),row?.Foto].filter(Boolean),
    parkingIncidentCaseStyles:()=>'',appDisplayName:()=> 'Parking Comunidad',
    document:{querySelectorAll:()=>[]},$:get,err:e=>{throw e}
  };
  vm.runInNewContext(admin.slice(admin.indexOf('function parkingIncidentOverviewHtml('),admin.indexOf('function parkingIncidentCaseStyles(){'))+owner.slice(begin,end)+'\nglobalThis.testOwnerIncidents=ownerIncidents;',context);
  await context.testOwnerIncidents();
  const header=get('#main').innerHTML,row=get('#oi-body').innerHTML;
  assert.match(header,/admin-incident-table/);
  assert.doesNotMatch(header,/Último QR|Última búsqueda/);
  for(const value of ['Cerrada por','CLOSER_SECRET_PERSON','closer-private@example.invalid',
    'REPORTER_SECRET_PERSON','reporter-private@example.invalid','guard-private@example.invalid',
    '2031-01-02T03:04','2031-01-02T05:06']){
    assert.ok(!row.includes(value),'Sensitive data displayed: '+value);
  }
  assert.match(row,/Fecha de cierre: 2026-12-15T12:30/);
  assert.match(row,/Revisado/);
  assert.match(row,/Datos corregidos/);
  assert.match(row,/Bloque 1, 1B/);
  assert.match(row,/Ver fotografía/);
  get('#oi-search').value='CLOSER_SECRET_PERSON';
  get('#oi-search').oninput();
  assert.doesNotMatch(get('#oi-body').innerHTML,/1234ABC/,'Actor must not be searchable');
  get('#oi-search').value='Seguimiento sin novedades';
  get('#oi-search').oninput();
  assert.match(get('#oi-body').innerHTML,/1234ABC/,'Permitted follow-up search must work');
});


test('one shared table and case shell render both roles, with authorized row slots',()=>{
  const shell=admin.slice(admin.indexOf('function parkingIncidentOverviewHtml('),admin.indexOf('function parkingIncidentCaseStyles(){'));
  const apiContext={
    esc:x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])),
    appDisplayName:()=> 'Parking Comunidad',
    parkingIncidentCaseStyles:()=>'<style>shared</style>'
  };
  vm.runInNewContext(shell+'\nglobalThis.sharedUi={parkingIncidentListTable,parkingIncidentCaseFrame};',apiContext);
  const adminTable=apiContext.sharedUi.parkingIncidentListTable({bulk:true});
  const ownerTable=apiContext.sharedUi.parkingIncidentListTable({owner:true});
  for(const field of ['admin-incident-table','data-sort="Prioridad"','data-sort="Intentos"']){
    assert.ok(adminTable.includes(field)&&ownerTable.includes(field),'Missing shared structure: '+field);
  }
  assert.match(adminTable,/Último QR|Última búsqueda/);
  assert.doesNotMatch(ownerTable,/Último QR|Última búsqueda/);
  assert.match(adminTable,/incident-select-visible/);
  assert.doesNotMatch(ownerTable,/incident-select-visible/);
  const caseRow={ID_Incidencia:'inc-own',Tipo:'Otro',Prioridad:'Normal',Estado:'Abierta',Intentos:1};
  const detail=role=>apiContext.sharedUi.parkingIncidentCaseFrame({
    row:caseRow,plate:'1234ABC',title:'EXPEDIENTE DE INCIDENCIA',
    owner:role==='owner',
    actions:role==='owner'?'<button id="owner-incident-back">Volver</button>':'<button id="inc-detail-close-case">Resolver incidencia</button>',
    overview:'<div>Vivienda</div>',main:'<p>Hechos</p>',sidebar:'<p>Documento</p>'
  });
  const a=detail('admin'),o=detail('owner');
  for(const key of ['parking-case-v4','parking-case-hero','parking-case-overview','parking-case-columns','parking-case-main','parking-case-side']){
    assert.ok(a.includes(key)&&o.includes(key),'Shared case structure missing: '+key);
  }
  assert.doesNotMatch(o,/inc-detail-close-case/);
  assert.doesNotMatch(a,/owner-incident-back/);
});


test('shared incident cards and navigation use owner-scoped totals and role-specific tabs',()=>{
  const shell=admin.slice(admin.indexOf('function parkingIncidentOverviewHtml('),admin.indexOf('function parkingIncidentCaseStyles(){'));
  const apiContext={
    esc:x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])),
    appDisplayName:()=> 'Parking Comunidad',
    parkingIncidentCaseStyles:()=>'<style>shared</style>'
  };
  vm.runInNewContext(shell+'\nglobalThis.sharedUi={parkingIncidentOverviewHtml,parkingIncidentViewbarHtml};',apiContext);
  const adminCards=apiContext.sharedUi.parkingIncidentOverviewHtml();
  const authorized=[{Estado:'Abierta',Prioridad:'Crítica',MatriculaObservada:'1234ABC',Intentos:3},
    {Estado:'Cerrada',Prioridad:'Normal',MatriculaObservada:'3333AAA',Intentos:2}];
  const ownerCards=apiContext.sharedUi.parkingIncidentOverviewHtml(authorized);
  assert.match(adminCards,/id="inc-stat-open"/);
  assert.doesNotMatch(ownerCards,/id="inc-stat-open"/);
  for(const label of ['Incidencias abiertas','Críticas','Vehículos afectados','Intentos abiertos']){
    assert.ok(adminCards.includes(label)&&ownerCards.includes(label),'Missing shared metric '+label);
  }
  assert.match(ownerCards,/>3<\/b>/,'Owner open attempts derive from authorized rows only');
  const adminTabs=apiContext.sharedUi.parkingIncidentViewbarHtml();
  const ownerTabs=apiContext.sharedUi.parkingIncidentViewbarHtml({owner:true});
  assert.match(adminTabs,/id="incident-view-owner"/);
  assert.doesNotMatch(ownerTabs,/id="incident-view-owner"/);
  assert.match(ownerTabs,/id="oi-view-housing"/);
  assert.match(ownerTabs,/id="oi-view-plate"/);
  assert.match(ownerTabs,/id="oi-view-list"/);
  assert.match(ownerTabs,/id="oi-count"/);
});
