import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const owner=fs.readFileSync(new URL('../../assets/js/owner/owner.js',import.meta.url),'utf8');
const adapter=fs.readFileSync(new URL('../../assets/js/supabase/owner.js',import.meta.url),'utf8');
const start=owner.indexOf('// Read-only detail, exclusively');
const end=owner.indexOf('async function ownerIncidents()',start);
assert.ok(start>0&&end>start,'detail renderer exists');
const fragment=owner.slice(start,end);
const context={URL,esc:s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),shortDateTime:s=>s||'',
 incidentPhotoUrls:row=>[...(Array.isArray(row.Fotos)?row.Fotos:[]),row.Foto].filter(Boolean)};
vm.createContext(context);
vm.runInContext(fragment+'\nthis.render=ownerIncidentReadonlyHtml;',context);
test('detail sanitizes HTML, omits staff and disallows non-https links',()=>{
 const html=context.render({Estado:'Cerrada',MatriculaObservada:'1234ABC',Descripcion:'<img src=x onerror=alert(1)>',
  NombreUsuario:'PRIVATE_ADMIN_NAME',NombreUsuarioCierre:'PRIVATE_CLOSER',
  Tipo:'QR no presentado',FechaCierre:'2026-12-18T21:00:00Z',
  Fotos:['javascript:alert(1)','https://example.invalid/evidence.jpg'],
  Seguimientos:[{Observacion:'<script>unsafe</script>',NombreUsuario:'PRIVATE_FOLLOWUP',Foto:'http://example.invalid/bad.jpg'}]},'Casa');
 assert.match(html,/1234ABC/);
 assert.match(html,/https:\/\/example.invalid\/evidence.jpg/);
 assert.doesNotMatch(html,/PRIVATE_ADMIN_NAME|PRIVATE_CLOSER|PRIVATE_FOLLOWUP|javascript:|http:\/\/example.invalid|<script>|<img\b/i);
 assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/,'Untrusted description remains escaped text');
 assert.match(html,/Descargar PDF final/);
});
test('owner case is restricted to bundle rows, never administrative writes',()=>{
 assert.match(owner,/const row=incs.find\(item=>item.ID_Incidencia===detailButton.dataset.incidentId\)/);
 assert.match(owner,/ownerIncidentReadonlyHtml\(row,/);
 assert.match(owner,/openIncidentPdfForRow\(row,/);
 assert.match(adapter,/const \{ Usuario, NombreUsuario, \.\.\.ownerFollowup \}/);
 assert.doesNotMatch(fragment,/call\(|sb\.from\(|fetch\(|closeIncident|saveIncident/);
});
