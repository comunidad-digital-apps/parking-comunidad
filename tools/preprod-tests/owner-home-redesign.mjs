import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync('assets/js/owner/owner.js','utf8');
const css=fs.readFileSync('assets/css/app.css','utf8');
const section=src.slice(src.indexOf('async function ownerHome(){'));
const order=['<h1>Inicio</h1>','owner-home-houses-section','<h2>Estado general</h2>',
  '<h2>Pendientes</h2>','<h2>Acciones rápidas</h2>','<h2>Requiere tu atención</h2>'];
for(let i=1;i<order.length;i++){
  assert.ok(section.indexOf(order[i])>section.indexOf(order[i-1]),
    'Dashboard order: '+order[i]);
}
assert.equal(section.match(/owner-home-houses-section/g).length,1);
assert.match(section,/owner-home-slot-qr/);
assert.match(section,/owner-home-house-exchange/);
assert.match(src,/ownerHomeSwapWizard\(house,vehicles\)/);
assert.match(section,/ownerHomeSwapWizard\(house,vs\)/);
assert.match(src,/owner-home-exchange-panel/);
assert.match(src,/owner-home-incoming/);
assert.match(src,/owner-home-slot/);
assert.match(src,/owner-swap-preview-grid/);
assert.match(src,/owner-swap-agree/);
assert.match(src,/occupancySafe/);
assert.match(src,/assignVehicleSlot/);
assert.match(section,/h\.Estado==='Activa'/);
assert.match(section,/v\.Estado==='Desasignado'&&v\.QR_Estado==='Activo'&&!!v\.QR_Token/);
assert.match(src,/current\.Estado!==v\.Estado/);
const i18n=fs.readFileSync('assets/js/i18n.js','utf8');
assert.match(i18n,/PARKING_I18N\.es\.ownerSwap=/);
assert.match(i18n,/PARKING_I18N\.en\.ownerSwap=/);
const swapSource=src+i18n;
const usedSwapKeys=[...new Set([...swapSource.matchAll(/t\(['"]ownerSwap\.([A-Za-z][A-Za-z0-9]*)['"]/g)].map(m=>m[1]))];
for(const language of ['es','en']){
  const beginning='PARKING_I18N.'+language+'.ownerSwap={';
  const start=i18n.indexOf(beginning);
  assert.ok(start>=0,'Falta bloque ownerSwap en '+language);
  const end=i18n.indexOf('};',start);
  assert.ok(end>start,'Bloque ownerSwap incompleto: '+language);
  const block=i18n.slice(start,end);
  for(const key of usedSwapKeys){
    assert.ok(block.split('\n').some(line=>line.trimStart().startsWith(key+':')),'Falta ownerSwap.'+key+' en '+language);
  }
  assert.match(block,/reserveOne:/);
  assert.match(block,/reserveCount:'\{count\}/);
}
assert.match(section,/reserve\.length===1\?t\('ownerSwap\.reserveOne'\):t\('ownerSwap\.reserveCount'/);

assert.match(section,/QR_Estado==='Activo'&&v.QR_Token/);
assert.match(section,/v.Estado==='Activo'&&v.Tipo!=='Moto'/);
assert.match(section,/if\(v.Estado==='Baja'\|\|v.Estado==='Suspendido'\)/);
assert.match(section,/pendingFor\(v,'REACTIVACION_VEHICULO'\)/);
assert.match(section,/pendingFor\(v,'RENOVACION_QR'\)/);
assert.match(section,/v.Estado==='Desasignado'&&v.Tipo!=='Moto'/);
assert.match(section,/attention.length\?/);
assert.match(section,/ownerRequest\(item.v,'REACTIVACION_VEHICULO'\)/);
assert.match(section,/ownerRequest\(item.v,'RENOVACION_QR'\)/);
assert.match(section,/ownerReplaceVehicle\(v\)/);
assert.match(section,/temporaryPeriodsPanel\(v,ownerVehicles\)/);
assert.match(section,/ownerQr\(vehicle\)/);
assert.match(section,/data-action="temporary"/);
assert.match(section,/data-action="replace"/);
assert.ok(!section.includes('Mis QR'));
assert.ok(!section.includes('owner-home-global-qr'));
assert.match(css,/@media\(max-width:720px\)/);
assert.match(css,/\.owner-home-quick-grid\{grid-template-columns:1fr\}/);
console.log('Owner home dashboard structure, conditional actions, existing flows and mobile layout: OK');
assert.ok(src.includes("v.Estado==='Activo'? `<button class=\"secondary owner-periods\""));
assert.ok(src.includes("v.Tipo==='Moto'?'No aplica':(v.QR_Estado||'—')"));
