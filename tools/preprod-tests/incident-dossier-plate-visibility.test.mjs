import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(
  new URL('../../assets/js/admin/incidents.js', import.meta.url), 'utf8'
);
const start = source.indexOf('const dossierIncidentItem=(r,closed)=>');
const end = source.indexOf('const showDossier=key=>', start);
assert.ok(start !== -1 && end > start, 'Dossier item renderer must exist');
const snippet = source.slice(start, end).trim();

const esc = value => String(value ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const sandbox = {
  esc,
  incidentPlate: row => row.MatriculaInfraccion || row.MatriculaObservada || 'SIN MATRÍCULA',
  relationCount: () => 0,
  lastActivity: () => '',
  shortDateTime: value => String(value || '')
};
const renderItem = vm.runInNewContext(snippet + '\ndossierIncidentItem;', sandbox);

test('Open and closed incidents show their own matrícula inside the expanded dossier', () => {
  const base = {
    Tipo: 'Estacionamiento o ubicación indebida',
    Situacion: 'Bloquea acceso / vías',
    Prioridad: 'Normal',
    Intentos: 1,
    FechaHora: '2026-12-22T14:00:00Z',
    ID_Incidencia: 'incident-01',
    Descripcion: 'Estacionado sobre zona pintada'
  };
  const open = renderItem({...base, MatriculaInfraccion: '1234ABC'}, false);
  const closed = renderItem({...base, MatriculaInfraccion: '9876XYZ'}, true);
  assert.match(open, /<b>1234ABC<\/b>/);
  assert.match(closed, /<b>9876XYZ<\/b>/);
  assert.match(open, /Estacionamiento o ubicación indebida/);
  assert.match(open, /Bloquea acceso \/ vías/);
  assert.match(open, /Ver detalle/);
  assert.match(closed, /is-closed/);
  assert.doesNotMatch(closed, /1234ABC/);
});

test('Plates are escaped and incident without a plate has a clear fallback', () => {
  const base = { Tipo: 'Otro', Intentos: 1, ID_Incidencia: 'incident-02' };
  const unknown = renderItem(base, false);
  assert.match(unknown, /SIN MATRÍCULA/);
  const attack = renderItem({...base, MatriculaInfraccion: '<img src=x onerror=alert(1)>'}, false);
  assert.match(attack, /&lt;img/);
  assert.doesNotMatch(attack, /<img/);
});
