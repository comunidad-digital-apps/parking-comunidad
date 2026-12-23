import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const admin=read('assets/js/admin/incidents.js');
const bundle=read('assets/js/app.bundle.js');
const router=read('assets/js/supabase/router.js');
const adapter=read('assets/js/supabase/incidents.js');
test('F10 required close action and nonblank comment in PRO source + bundle',()=>{
  for (const text of [admin,bundle]) {
    assert.ok(text.includes('<select name="AccionCierre" id="incident-close-action" required>'));
    assert.ok(text.includes('<textarea name="ComentarioCierre" placeholder="Qué se hizo, contacto con propietario, observaciones..." required></textarea>'));
    assert.ok(text.includes("if(!data.ComentarioCierre?.trim()){toast('El comentario de cierre es obligatorio.',true);return}"));
    assert.ok(text.includes("const mutating=['Revocar QR','Suspender vehículo'].includes(action)"));
    assert.ok(text.includes("await call('prepareOfficialPdf',{id:r.ID_Incidencia})"));
  }
});
test('F11 ADMIN/ROOT maintenance is gated at UI, router, adapter',()=>{
  for(const text of [admin,bundle]) {
    assert.ok(text.includes("if(!(state.user?.IsRoot===true||hasUiRole('ADMIN')))return;"));
    assert.ok(text.includes("if(plan?.readOnly!==true||!/^[0-9a-f]{32}$/i.test("));
    assert.ok(text.includes("if(prompt(c.prompt)!=='APLICAR')return;"));
    assert.ok(text.includes("const canAssignDwelling=r=>(state.user?.IsRoot===true||hasUiRole('ADMIN'))&&!r.ID_Vivienda;"));
    assert.ok(text.includes("const rootActionLabel=esc(uiText('Corregir / Unificar'))"));
  }
  assert.equal(router.split("if (boot?.user?.IsRoot !== true && !boot?.roles?.includes('ADMIN')) throw new Error('ADMIN o ROOT requerido.');").length-1,2);
  assert.ok(adapter.includes("if (boot?.user?.IsRoot !== true && !boot?.roles?.includes('ADMIN'))"));
  assert.ok(!adapter.includes("throw new Error('ROOT requerido.')"));
});
test('F06.2 backend-only proposal and manual close, no automatic close',()=>{
  assert.ok(adapter.includes("sb.rpc('incident_can_regularize', { p_incident_ids: ids })"));
  assert.ok(adapter.includes("if (!scoped) {"));
  assert.ok(adapter.includes("item.RegularizacionDisponible = !!match;"));
  assert.ok(adapter.includes("item.AccionesDisponibles.push('Regularización');"));
  assert.ok(adapter.includes("if (match && !item.AccionesDisponibles.includes('Regularización'))"));
  assert.ok(admin.includes("const regularizationNote=r.RegularizacionDisponible"));
  assert.ok(!adapter.includes("if (match) await closeIncident"));
});
