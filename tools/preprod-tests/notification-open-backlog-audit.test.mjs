import test from 'node:test';
import assert from 'node:assert/strict';
import {triageOpenIncidents,triageCsv} from '../notification-review/analyze-open-incidents.mjs';
const id=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const row=(n,rest={})=>({
  incidencia_id:id(n),matricula:'1234ABC',motivo:'QR no presentado',
  fecha_incidencia:'2026-12-01 09:00:00.000',estado_incidencia:'Abierta',
  dispatch_id:null,origin:null,release_state:null,estado_correo:null,
  tiene_foto:true,propietario_historico_referenciado:false,enviado_legacy:false,...rest
});
test('all categories are review-only, no send authorization',()=>{
  const r=triageOpenIncidents([
    row(1),row(2,{dispatch_id:id(90),origin:'recovery',release_state:'held',estado_correo:'pending'}),
    row(3,{dispatch_id:id(91),origin:'live',release_state:'approved',estado_correo:'pending'}),
    row(4,{enviado_legacy:true}),row(5,{tiene_foto:false})
  ]);
  assert.equal(r.total,5);
  for(const k of ['BLOCKED_NO_DISPATCH','HELD_INDIVIDUAL_APPROVAL',
    'REVIEW_LIVE_PENDING','EXCLUDE_LEGACY_SENT','BLOCKED_PHOTO_REFERENCE_MISSING'])
    assert.equal(r.counts[k],1);
  assert.ok(r.items.every(x=>x.autorizado_para_enviar===false));
});
test('rejects closed, duplicates, metadata without dispatch',()=>{
  assert.throws(()=>triageOpenIncidents([row(1,{estado_incidencia:'Cerrada'})]));
  assert.throws(()=>triageOpenIncidents([row(1),row(1)]));
  assert.throws(()=>triageOpenIncidents([row(1,{origin:'live'})]));
});
test('CSV is safe and contains no email addresses',()=>{
  const csv=triageCsv(triageOpenIncidents([row(1,{matricula:'=DANGEROUS'})]));
  assert.match(csv,/"'=DANGEROUS"/);
  assert.doesNotMatch(csv,/owner@example|admin@example/);
  assert.match(csv,/autorizado_para_enviar/);
});
