import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const admin = read('assets/js/admin/incidents.js');
const bundle = read('assets/js/app.bundle.js');

for (const [source, contents] of [['admin module', admin], ['published bundle', bundle]]) {
  test('PRO ' + source + ': unregistered plate has enabled observational type selector', () => {
    assert.match(contents, /if\(contextual\)return contextual==='Matrícula no registrada'\?\[contextual,\.\.\.observational,'Otro'\]:\[contextual\]/);
    assert.match(contents, /fixedType=origin==='QR'\|\|status==='MATRICULA NO REGISTRADA'\?'':incidentTypeFromStatus\(status\)/);
    assert.match(contents, /'Vehículo inmovilizado \/ posible abandono','Estacionamiento o ubicación indebida','Fuga \/ pérdida de líquidos'/);
  });
  test('PRO ' + source + ': QR temporal plate takes precedence over habitual', () => {
    assert.match(contents, /authorizedPlate=origin==='QR'\?\(p\.currentPlate\|\|v\.MatriculaHabitual\|\|''\):''/);
  });
}
