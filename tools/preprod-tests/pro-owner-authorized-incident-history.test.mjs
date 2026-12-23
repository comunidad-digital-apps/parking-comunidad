import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const owner=readFileSync(new URL('../../assets/js/owner/owner.js',import.meta.url),'utf8');
const bundle=readFileSync(new URL('../../assets/js/app.bundle.js',import.meta.url),'utf8');
const start=owner.indexOf('// Read-only detail, exclusively');
const end=owner.indexOf('// Owner search is intentionally restricted',start);
assert.ok(start>0&&end>start,'expected scoped owner detail helpers');
const context={
  URL,
  esc:value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])),
  shortDateTime:value=>value||'',
  incidentPhotoUrls:row=>[...(Array.isArray(row.Fotos)?row.Fotos:[]),row.Foto].filter(Boolean)
};
vm.createContext(context);
vm.runInContext(owner.slice(start,end)+'; this.related=ownerIncidentRelatedRows;this.render=ownerIncidentReadonlyHtml;',context);
const make=(id,house,plate,state='Abierta',extra={})=>({
  ID_Incidencia:id,ID_Vivienda:house,MatriculaInfraccion:plate,
  Tipo:'QR no presentado',Estado:state,FechaHora:'2026-12-20T08:00:00Z',...extra
});
test('related history is strictly scoped to same authorized dwelling and plate',()=>{
  const selected=make('case-open','house-1','1234 ABC');
  const closed=make('case-closed','house-1','1234ABC','Cerrada');
  const anotherHouse=make('other-home','house-2','1234ABC','Cerrada');
  const otherPlate=make('other-plate','house-1','9999XYZ','Cerrada');
  const rows=[selected,closed,anotherHouse,otherPlate];
  const found=context.related(selected,rows);
  assert.deepEqual(Array.from(found,x=>x.ID_Incidencia),['case-closed']);
  assert.equal(context.related(make('no-house','','1234ABC'),rows).length,0);
  assert.equal(context.related(make('no-plate','house-1',''),rows).length,0);
});
test('read-only history distinguishes open and closed, preserves detail navigation and PDFs',()=>{
  const selected=make('case-open','house-1','1234ABC','Abierta',{
    NombreUsuario:'NEVER_SHOW_ACTOR',Descripcion:'<img src=x onerror=alert(1)>'
  });
  const related=make('case-closed','house-1','1234ABC','Cerrada',{AccionCierre:'Sin actuación'});
  const html=context.render(selected,'Bloque 1, 2A',[related]);
  assert.match(html,/Historial de esta matrícula y vivienda/);
  assert.match(html,/no confirma vinculación lógica F11\.2/);
  assert.match(html,/Abiertas \(1\)/);
  assert.match(html,/Cerradas \(1\)/);
  assert.match(html,/data-incident-id="case-closed"/);
  assert.match(html,/Ver detalle/);
  assert.match(html,/Abrir PDF provisional/);
  assert.doesNotMatch(html,/NEVER_SHOW_ACTOR|<img\b/i);
  const final=context.render(related,'Bloque 1, 2A',[selected]);
  assert.match(final,/Descargar PDF final/);
  assert.match(final,/Abiertas \(1\)/);
});
test('only ownerBundle rows may be opened; no direct queries or true-link claims',()=>{
  assert.match(owner,/const row=incs\.find\(item=>item\.ID_Incidencia===detailButton\.dataset\.incidentId\)/);
  assert.match(owner,/const relatedCase=incs\.find\(item=>item\.ID_Incidencia===button\.dataset\.incidentId\)/);
  assert.match(owner,/ownerIncidentRelatedRows\(row,incs\)/);
  assert.match(bundle,/ownerIncidentRelatedRows\(row,incs\)/);
  assert.doesNotMatch(owner.slice(start,end),/sb\.from\(|\.rpc\(|fetch\(/);
  assert.doesNotMatch(owner.slice(start,end),/parking_incident_dossier_links/);
});
