import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('assets/js/supabase/incidents.js','utf8');
const sandbox={window:{},crypto:{randomUUID:()=> 'event-test'}};
vm.runInNewContext(source,sandbox);
const normalizePlate=s=>String(s||'').replace(/[^a-z0-9]/gi,'').toUpperCase();
const factory=sandbox.window.ParkingSupabaseIncidents({
  sb:{},unwrap:x=>x,invalidate:()=>{},asDate:x=>x,normalizePlate,
  joinedReferenceData:async()=>({}),evidenceUrl:async()=>'',evidenceUrls:async()=>new Map(),
  registerEvidence:async()=>{},appBootstrap:async()=>({communityId:'community'})
});
const incident={id:'i-1',type:'Matrícula no registrada',observed_plate:'5451JMG',
  infraction_plate:'5451JMG',vehicle_id:null,dwelling_id:null,
  responsible_at_event_user_id:null,state:'Abierta',occurred_at:'2026-12-03T00:00:00Z'};
const vehicle=id=>({ID_Vehiculo:id,ID_Vivienda:'home-'+id,MatriculaHabitual:'5451-JMG',Estado:'Activo'});
const refs=vehicles=>({profiles:new Map(),housingById:new Map(),vehicleById:new Map(),vehicles});
const knownHousingRefs=refs([vehicle('v-1')]);
knownHousingRefs.housingById.set('home-v-1',{ID_Vivienda:'home-v-1',Bloque:'3',Planta:'1',Apartamento:'A'});
const single=factory.mapIncident(incident,knownHousingRefs,[]);
assert.equal(single.ID_VehiculoRegularizado,'v-1');
assert.equal(single.ViviendaRegularizada,'home-v-1');
assert.equal(single.EtiquetaViviendaRegularizada,'Bloque 3, 1A');
assert.match(single.EstadoAsociacionPosterior,/no confirma responsabilidad histórica/);
assert.equal(single.ID_Vehiculo,'');
assert.equal(single.ID_Vivienda,'');
assert.equal(single.ID_PropietarioAlHecho,'');
const ambiguous=factory.mapIncident(incident,refs([vehicle('v-1'),vehicle('v-2')]),[]);
assert.equal(ambiguous.ID_VehiculoRegularizado,'');
assert.equal(ambiguous.ViviendaRegularizada,'');
assert.equal(ambiguous.EtiquetaViviendaRegularizada,'');
assert.equal(ambiguous.NumeroCoincidenciasPosteriores,2);
assert.match(ambiguous.EstadoAsociacionPosterior,/Revisión manual/);
const duplicate=factory.mapIncident(incident,refs([vehicle('v-1'),vehicle('v-1')]),[]);
assert.equal(duplicate.ID_VehiculoRegularizado,'v-1');
assert.equal(duplicate.NumeroCoincidenciasPosteriores,1);
const absent=factory.mapIncident(incident,refs([]),[]);
assert.equal(absent.ID_VehiculoRegularizado,'');
assert.equal(absent.EstadoAsociacionPosterior,'Sin coincidencia actual');
const other=factory.mapIncident({...incident,type:'Estacionamiento o ubicación indebida'},knownHousingRefs,[]);
assert.equal(other.ID_VehiculoRegularizado,'v-1');
assert.equal(other.ViviendaRegularizada,'home-v-1');
assert.equal(other.AsociacionActualNoHistorica,true);
assert.equal(other.ID_Vivienda,'','current plate match must not rewrite historical dwelling');
assert.equal(other.ID_PropietarioAlHecho,'','current plate match cannot assign historical responsibility');
assert.match(other.EstadoAsociacionPosterior,/no confirma responsabilidad histórica/);
const temporaryRefs=refs([{...vehicle('v-1'),MatriculaTemporal:'5375LSK'}]);
temporaryRefs.housingById.set('home-v-1',knownHousingRefs.housingById.get('home-v-1'));
const temporary=factory.mapIncident({...incident,type:'Estacionamiento o ubicación indebida',
  observed_plate:'5375LSK',infraction_plate:'5375LSK'},temporaryRefs,[]);
assert.equal(temporary.ViviendaRegularizada,'home-v-1','active temporary plate can show current dwelling');
assert.equal(temporary.ID_Vivienda,'','current temporary plate must not rewrite history');
const verified=factory.mapIncident({...incident,dwelling_id:'home-v-1',responsible_at_event_user_id:'owner-1'},knownHousingRefs,[]);
assert.equal(verified.AsociacionActualNoHistorica,false);
assert.equal(verified.ID_PropietarioAlHecho,'owner-1');
assert.equal(incident.vehicle_id,null);
const attributed=factory.mapIncident({
  ...incident,dwelling_id:'home-v-1',dwelling_attributed_late:true,
  dwelling_attributed_at:'2026-12-03T19:00:00Z',
  dwelling_attributed_vehicle_id:'v-1'
},knownHousingRefs,[]);
assert.equal(attributed.ID_Vivienda,'home-v-1');
assert.equal(attributed.ViviendaAtribuidaPosteriormente,true);
assert.equal(attributed.ID_PropietarioAlHecho,'');
assert.equal(attributed.FechaAtribucionVivienda,'2026-12-03T19:00:00Z');
assert.equal(incident.dwelling_id,null);
assert.equal(incident.responsible_at_event_user_id,null);
const ui=fs.readFileSync('assets/js/admin/incidents.js','utf8');
assert.match(ui,/Coincidencia actual \(sin atribución histórica\)/);
assert.match(ui,/Revisión manual/);
const uiSource=ui;
assert.match(uiSource,/const incidentHouse=r=>\{/);
assert.match(uiSource,/r\.ViviendaRegularizada/);
assert.match(uiSource,/Actual: /);
assert.match(uiSource,/r\.EtiquetaViviendaRegularizada/);
assert.match(uiSource,/\(sin atribución histórica\)/);
assert.match(uiSource,/esc\(incidentHouse\(r\)\)/);
assert.match(uiSource,/Vivienda atribuida posteriormente por matrícula/);
assert.match(uiSource,/r\.AsociacionActualNoHistorica/);
assert.match(uiSource,/!r\.ID_Vivienda&&r\.ViviendaRegularizada/);
console.log('Late registration: unique vs ambiguous, historical attribution unchanged, UI warnings OK');
