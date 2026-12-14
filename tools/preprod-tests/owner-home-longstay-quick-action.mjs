// F03 - offline regression: uses the current stay request flow, no backend access.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = path => fs.readFileSync(path,'utf8');
const owner = read('assets/js/owner/owner.js');
const i18n = read('assets/js/i18n.js');
const bundle = read('assets/js/app.bundle.js');
const es = read('docs/user-manual/Manual_Usuario_Parking_Comunidad_ES.md');
const en = read('docs/user-manual/Community_Parking_User_Manual_EN.md');
const home = owner.slice(owner.indexOf('async function ownerHome(){'));
const stay = owner.slice(owner.indexOf('function ownerLongStayRequest(v){'),owner.indexOf('function profile(){'));
assert.match(home,/data-action="temporary"/);
assert.match(home,/data-action="replace"/);
assert.match(home,/data-action="longstay"/);
assert.match(home,/activeForActions=vs.filter\(v=>v.Estado==='Activo'\)/);
assert.match(home,/ownerLongStayRequest\(v\)/);
assert.match(home,/pendingFor\(v,'PERMANENCIA_PROLONGADA'\)/);
assert.doesNotMatch(home,/call\('createRequest'/,'Inicio must reuse the existing request flow');
assert.equal((stay.match(/call\('createRequest'/g)||[]).length,1);
assert.match(stay,/Tipo:'PERMANENCIA_PROLONGADA'/);
assert.match(stay,/FechaFin<data.FechaInicio/);
assert.match(stay,/motivoTipo==='Otro'&&!motivoDetalle/);
assert.match(stay,/r.Tipo==='PERMANENCIA_PROLONGADA'&&r.Estado==='Abierta'/);
assert.ok(bundle.includes(owner.trimEnd()),'derived frontend bundle contains updated owner source');
assert.ok(bundle.includes(i18n.trimEnd()),'derived frontend bundle contains updated i18n');
assert.match(i18n,/'Avisar permanencia':'Report extended stay'/);
assert.match(i18n,/'¿Viaje o avería\? Indicá las fechas previstas y solicitá autorización a Administración\.':\s*'Travelling or vehicle broken down\?/);
assert.match(es,/Inicio → Acciones rápidas → Avisar permanencia/);
assert.match(en,/Inicio → Acciones rápidas → Avisar permanencia/);

// Exercise the actual existing Home click-handler with synthetic vehicles.
const start = home.indexOf("document.querySelectorAll('.owner-home-quick-action').forEach(button=>{");
const end = home.indexOf("document.querySelectorAll('.owner-home-attention-action').forEach(button=>{",start);
assert.ok(start>=0&&end>start,'Home quick-action binding found');
const handler = home.slice(start,end);
const vehicles = [
 {ID_Vehiculo:'fake-a',MatriculaHabitual:'1111AAA',Estado:'Activo'},
 {ID_Vehiculo:'fake-b',MatriculaHabitual:'2222BBB',Estado:'Activo'}
];
function scenario(action){
 const calls=[];
 const editor={innerHTML:'',scrollIntoView(){}};
 const close={onclick:null};
 const quick=[{dataset:{action},onclick:null}];
 const selects=vehicles.map(v=>({dataset:{vehicleId:v.ID_Vehiculo},onclick:null}));
 const context=vm.createContext({
   activeForActions:vehicles,
   pendingFor:(v,type)=>v.ID_Vehiculo==='fake-a'&&type==='PERMANENCIA_PROLONGADA',
   document:{querySelectorAll:selector=>selector==='.owner-home-quick-action'?quick:selector==='.owner-home-select-vehicle'?selects:[]},
   $:selector=>selector==='#owner-editor'?editor:selector==='#owner-home-picker-close'?close:null,
   esc:value=>String(value??''),
   ownerLongStayRequest:v=>calls.push(['longstay',v.ID_Vehiculo]),
   ownerReplaceVehicle:v=>calls.push(['replace',v.ID_Vehiculo]),
   temporaryPeriodsPanel:(v,refresh)=>calls.push(['temporary',v.ID_Vehiculo,typeof refresh]),
   ownerVehicles(){}
 });
 vm.runInContext(handler,context);
 quick[0].onclick();
 return {editor,selects,calls,close};
}
const longstay=scenario('longstay');
assert.match(longstay.editor.innerHTML,/Avisar permanencia/);
assert.match(longstay.editor.innerHTML,/data-vehicle-id="fake-a" disabled/);
assert.match(longstay.editor.innerHTML,/1111AAA · Solicitud abierta/);
assert.match(longstay.editor.innerHTML,/data-vehicle-id="fake-b" (?!disabled)/);
longstay.selects[1].onclick();
assert.deepEqual(longstay.calls,[['longstay','fake-b']]);
longstay.close.onclick();
assert.equal(longstay.editor.innerHTML,'');
const temporary=scenario('temporary');
temporary.selects[0].onclick();
assert.deepEqual(temporary.calls,[['temporary','fake-a','function']]);
const replacement=scenario('replace');
replacement.selects[0].onclick();
assert.deepEqual(replacement.calls,[['replace','fake-a']]);
console.log('F03: Home quick stay action, existing workflow, pending requests, ES/EN and original actions: OK');
