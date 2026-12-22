import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const form=readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const model=readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');

test('unregistered plate keeps type selector enabled with observational choices',()=>{
 assert.match(form,/if\(contextual\)return contextual==='Matrícula no registrada'\?\[contextual,\.\.\.observational,'Otro'\]:\[contextual\]/);
 assert.match(form,/status==='MATRICULA NO REGISTRADA'\?'':incidentTypeFromStatus\(status\)/);
 assert.match(form,/\['Vehículo inmovilizado \/ posible abandono','Estacionamiento o ubicación indebida','Fuga \/ pérdida de líquidos'\]/);
});
test('QR unavailable still requires registered non-motorbike vehicle',()=>{
 assert.match(model,/\['QR no presentado', 'QR no disponible', 'QR no corresponde con matrícula'\]\.includes\(type\) && !vehicle/);
});
test('cross-vehicle QR routes preserve same-owner and different-owner scenarios',()=>{
 assert.match(model,/if \(observedVehicle && sameIncidentOwner\(qrVehicle, observedVehicle, ctx\)\)/);
 assert.match(model,/Tipo: 'QR no corresponde con matrícula'/);
 assert.match(model,/Tipo: 'Uso indebido', Situacion: 'Cesión de QR'/);
 assert.match(model,/Tipo: 'Uso indebido', Situacion: 'Uso de QR ajeno'/);
 assert.match(model,/Tipo: 'Matrícula no registrada', Situacion: 'Matrícula no registrada'/);
 assert.match(model,/if \(blockedAccess\) candidates\.push\(blockedAccess\)/);
});
