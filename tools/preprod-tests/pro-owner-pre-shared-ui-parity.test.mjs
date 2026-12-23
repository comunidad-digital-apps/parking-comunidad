import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const incid=read('assets/js/admin/incidents.js'),owner=read('assets/js/owner/owner.js');
const i18n=read('assets/js/i18n.js'),bundle=read('assets/js/app.bundle.js');
test('PRE shared owner route authenticates PROPIETARIO and uses ONLY scoped ownerBundle',()=>{
 assert.ok(owner.includes("async function ownerIncidents(){return ownerSharedIncidents('',{owner:true});}"));
 assert.ok(incid.includes("async function ownerSharedIncidents(openId='',options={owner:true})"));
 assert.ok(incid.includes("ownerMode&&activeUiRole()!=='PROPIETARIO'"));
 assert.ok(incid.includes("await ownerData().then(({incs,hs})=>[incs,hs])"));
 assert.ok(incid.includes("const canSeeActors=!ownerMode&&hasUiRole('ADMIN')"));
 assert.ok(incid.includes("ownerMode?ownerIncidentPhotoLinks(r,'Evidencia inicial')"));
 assert.ok(incid.includes("ownerMode?ownerIncidentPhotoLinks(x,'Evidencia seguimiento')"));
 assert.ok(incid.includes("ownerMode?viewUiState('ownerIncidentsTable')"));
 assert.ok(owner.includes("ownerIncidentReadonlyHtml(row,"));
});
test('PRE shared cards, tabs, filter, dossier, case and official PDF are ported',()=>{
 for(const marker of [
 'function parkingIncidentOverviewHtml(ownerRows=null)',
 'function parkingIncidentViewbarHtml({owner=false}={})',
 'function parkingIncidentListTable({owner=false,bulk=false}={})',
 'function parkingIncidentCaseFrame(',
 'function parkingIncidentCaseStyles()',
 "periodFilterFields('incident')",
 "openIncidentPdfForRow(r,incidentHouse(r))"
 ]) assert.ok(incid.includes(marker),'Missing '+marker);
 assert.ok(owner.includes('function ownerIncidentCaseText('));
 assert.ok(owner.includes('function ownerIncidentPhotoLinks('));
 assert.ok(i18n.includes('PARKING_I18N.es.ownerIncidentCase='));
 assert.ok(i18n.includes('PARKING_I18N.en.ownerIncidentCase='));
});
test('owner dashboard derives only scoped rows and never shows ADMIN-only controls',()=>{
 const start=incid.indexOf('/* Single incident presentation surface.');
 const end=incid.indexOf('function incidentIsQrLinkedCase(',start);
 assert.ok(start>0&&end>start);
 const context={esc:v=>String(v),appDisplayName:()=> 'Parking Comunidad'};
 vm.createContext(context);
 vm.runInContext(incid.slice(start,end)+';this.overview=parkingIncidentOverviewHtml;this.tabs=parkingIncidentViewbarHtml;this.table=parkingIncidentListTable;',context);
 const rows=[
  {Estado:'Abierta',Prioridad:'Crítica',MatriculaInfraccion:'1111AAA',Intentos:3},
  {Estado:'Abierta',Prioridad:'Normal',MatriculaInfraccion:'2222BBB',Intentos:2},
  {Estado:'Cerrada',Prioridad:'Normal',MatriculaInfraccion:'3333CCC',Intentos:4}
 ];
 const output=context.overview(rows);
 assert.match(output,/owner-incident-overview/);
 for(const val of ['>2</b>','>1</b>','>5</b>'])assert.ok(output.includes(val),val);
 assert.doesNotMatch(context.tabs({owner:true}),/Por propietario/);
 assert.match(context.tabs({owner:true}),/Por vivienda/);
 assert.match(context.table({owner:true}),/Resolución/);
 assert.doesNotMatch(context.table({owner:true}),/Último QR|Última búsqueda|incident-select-visible/);
});
test('PRO ADMIN incidents and F11 selectors remain unchanged; bundle cache version bumped',()=>{
 assert.ok(incid.includes("async function incidents(openId='')"));
 assert.ok(incid.includes("const deadlineProposal=hasUiRole('ADMIN')"));
 for(const tag of ['root-maint-situation','root-maint-cause','rootIncidentMaintenancePreview'])assert.ok(incid.includes(tag));
 assert.ok(bundle.includes('async function ownerSharedIncidents('));
 assert.ok(read('index.html').includes('app.bundle.js?v=pro-owner-pre-parity-20261223-v1'));
});
