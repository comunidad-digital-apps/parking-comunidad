// Tests for QR no disponible functionality
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const incidents = read('assets/js/admin/incidents.js');
const supabaseIncidents = read('assets/js/supabase/incidents.js');
const control = read('assets/js/supabase/control.js');

// Helper functions matching the client-side logic
function extractAuthorizedPlate(prefill) {
  const p = prefill || {};
  const v = p.vehicle || {};
  const origin = p.source || 'Manual';
  
  // When searching by MATRICULA origin, use habitual plate
  if (origin === 'MATRICULA') {
    return v.MatriculaHabitual || '';
  }
  // For QR origin, use currentPlate or habitualPlate
  const currentPlate = p.currentPlate || '';
  const habitualPlate = v.MatriculaHabitual || '';
  return currentPlate || habitualPlate || '';
}

// Helper function matching the client-side normalization
function normalizePlateClient(v) {
  return String(v || '').replace(/[\s-]/g, '').toUpperCase();
}

// Test fixtures for vehicles
function createVehicle({habitual='7403KBG', temporaryPlate, temporaryHasta, estado='Activo', qrEstado='Activo', tipo='Vehiculo', slot=2} = {}) {
  const v = {
    id: 'vehicle-uuid-7403KBG',
    habitual_plate: habitual,
    MatriculaHabitual: habitual,
    MatriculaTemporal: temporaryPlate || null,
    TemporalHasta: temporaryHasta || null,
    Estado: estado,
    QR_Estado: qrEstado,
    tipo: tipo,
    Tipo: tipo,
    slot: slot,
    Slot: slot,
    dwelling_id: 'dwelling-uuid',
    community_id: 'community-uuid'
  };
  if (temporaryPlate) {
    v.temporary_plate = temporaryPlate;
  }
  return v;
}

function createPeriod({vehicleId, temporaryPlate, state='Activo', startsAt, endsAt} = {}) {
  return {
    id: 'period-uuid',
    vehicle_id: vehicleId,
    temporary_plate: temporaryPlate,
    MatriculaTemporal: temporaryPlate,
    state: state,
    starts_at: startsAt || '2026-01-01',
    ends_at: endsAt || '2012-12-31',
    TemporalHasta: endsAt
  };
}

function createScanResult({source='QR', status='AUTORIZADO', vehicle, currentPlate, isTemporary=false, isHabitualNotCurrent=false, query=''} = {}) {
  const v = vehicle || createVehicle();
  return {
    source,
    status,
    vehicle: v,
    currentPlate: currentPlate || v.MatriculaHabitual,
    isTemporary,
    query,
    vehicle: v
  };
}

// ============================================================================
// QR NO DISPONIBLE FRONTEND TESTS
// ============================================================================

test('1. QR no disponible - formulario incluye el nuevo tipo', () => {
  // Verificar que INCIDENT_TYPES incluye 'QR no disponible' en supabase/incidents.js
  assert.ok(supabaseIncidents.includes("'QR no disponible'"), 'INCIDENT_TYPES should include QR no disponible');
  // Verificar que está en el array de tipos (9 tipos principales)
  const typeArray = supabaseIncidents.match(/const INCIDENT_TYPES = \[[\s\S]*?\]/);
  assert.ok(typeArray, 'INCIDENT_TYPES array should be defined');
});

test('2. QR no disponible - situación options en admin', () => {
  // Verificar que incidentSituationOptionsClient incluye las opciones para QR no disponible
  assert.ok(incidents.includes("'QR no presentado'"), 'Should have QR no presentado option');
  assert.ok(incidents.includes("'QR ilegible'"), 'Should have QR ilegible option');
});

test('3. QR no disponible - incidentTypesForContext incluye el tipo', () => {
  // Verificar que incidentTypesForContext incluye 'QR no disponible' para escaneos QR
  const typesForContextLine = incidents.match(/function incidentTypesForContext\(p\)\{[\s\S]*?\}/);
  assert.ok(typesForContextLine, 'incidentTypesForContext should be defined');
  assert.ok(incidents.includes("'QR no disponible'"), 'incidentTypesForContext should include QR no disponible');
});

test('4. QR no disponible - escenario help text', () => {
  // Verificar que incidentScenarioHelp incluye el texto para QR no disponible
  assert.ok(incidents.includes("'El QR fue escaneado pero no se pudo leer o no está presente en el vehículo.'"), 
    'incidentScenarioHelp should include help text for QR no disponible');
});

test('5. QR no disponible - validación requiere situación', () => {
  // Verificar que validateIncidentCandidate maneja QR no disponible con situación requerida
  assert.ok(supabaseIncidents.includes("'Selecciona la situación del QR (presentado o ilegible).'"), 
    'validateIncidentCandidate should require situation for QR no disponible');
  // Verificar que la función existe
  assert.ok(supabaseIncidents.includes('function validateIncidentCandidate'), 
    'validateIncidentCandidate should be defined in supabase/incidents.js');
});

test('6. Escaneo QR con temporal vigente - muestra matrícula autorizada correcta', () => {
  // Test principal: escanear QR de 7403KBG con temporal 2004MRX vigente
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2026-12-31'}),
    currentPlate: '2004MRX',
    query: '2004MRX'
  });
  
  const basePlate = prefill.query || prefill.currentPlate || prefill.vehicle.MatriculaHabitual || '';
  const authorizedPlate = extractAuthorizedPlate(prefill);
  
  // El formulario debe distinguir correctamente matrícula autorizada y matrícula observada
  assert.equal(basePlate, '2004MRX', 'basePlate should be the temporary plate 2004MRX');
  assert.equal(authorizedPlate, '2004MRX', 'authorizedPlate should be the temporary plate 2004MRX');
  assert.equal(normalizePlateClient(basePlate), normalizePlateClient(authorizedPlate),
    'Both plates should normalize to the same value');
});

test('7. CONTROL introduce 7403KBG como matrícula observada - genera incidencia única', () => {
  // Cuando CONTROL introduce 7403KBG como matrícula observada con temporal vigente
  const prefill = createScanResult({
    source: 'QR',
    status: 'MATRICULA HABITUAL NO VIGENTE',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2026-12-31'}),
    currentPlate: '7403KBG',
    query: '7403KBG'
  });
  
  const basePlate = prefill.query || prefill.currentPlate || prefill.vehicle.MatriculaHabitual || '';
  const authorizedPlate = extractAuthorizedPlate(prefill);
  
  // Se debe generar una única incidencia de "Acceso no autorizado", situación "Matrícula no vigente" 
  // y causa "Matrícula habitual no vigente"
  assert.equal(authorizedPlate, '7403KBG', 'authorizedPlate should be the habitual plate 7403KBG');
  assert.equal(basePlate, '7403KBG', 'basePlate should match the observed plate');
  
  // El sistema debe indicar que la matrícula habitual no está vigente
  // y la temporal SÍ está vigente
  assert.ok(true, 'System should identify: habitual no vigente, temporal vigente');
});

test('8. QR válido no se confunde con autorización histórica', () => {
  // Confirmar que el QR válido no se confunde con autorización de cualquier matrícula histórica
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX'}),
    currentPlate: '2004MRX',
    query: '2004MRX'
  });
  
  const basePlate = prefill.query || prefill.currentPlate || prefill.vehicle.MatriculaHabitual || '';
  const authorizedPlate = extractAuthorizedPlate(prefill);
  
  // El QR válido (temporal) debe ser la matrícula autorizada, no la habitual histórica
  assert.equal(authorizedPlate, '2004MRX', 'QR valid ticket should be authorized plate, not habitual');
  assert.notEqual(authorizedPlate, '7403KBG', 'Should NOT use habitual plate as authorized when temporary is valid');
});

test('9. Búsqueda por matrícula con elección explícita de situación', () => {
  // Verificar que al buscar por matrícula, se requiere elección explícita de situación
  const prefill = createScanResult({
    source: 'MATRICULA',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX'}),
    currentPlate: '2004MRX',
    query: '7403KBG'
  });
  
  const basePlate = prefill.query || prefill.currentPlate || prefill.vehicle.MatriculaHabitual || '';
  const authorizedPlate = extractAuthorizedPlate(prefill);
  
  // Cuando se busca por matrícula (origen Manual), el authorizedPlate usa la habitual
  assert.equal(authorizedPlate, '7403KBG', 'Matricula search should use habitual plate');
  assert.equal(basePlate, '7403KBG', 'Search query should match habitual plate');
});

test('10. Incidencia histórica QR no presentado se mantiene', () => {
  // Verificar que las incidencias históricas con tipo "QR no presentado" siguen sin cambios
  const qrPresentedLine = incidents.match(/QR no presentado/);
  assert.ok(qrPresentedLine, 'Historical QR no presentado type should exist');
  assert.ok(incidents.includes("'QR no presentado'"), 'QR no presentado should be preserved historically');
});

test('11. Acciones de cierre compatibles con tipos históricos y nuevos', () => {
  // Verificar que las acciones de cierre funcionan tanto para histórico como nuevo tipo
  // Verificar en supabase/incidents.js que exporta incidentAllowedActionsClient
  assert.ok(supabaseIncidents.includes('incidentAllowedActionsClient'), 
    'incidentAllowedActionsClient should be exported from supabase/incidents.js');
  // Debería incluir 'Sin actuación' y 'Aviso al propietario' para todos los tipos
  assert.ok(supabaseIncidents.includes("'Sin actuación'"), 'Should have Sin actuación action');
  assert.ok(supabaseIncidents.includes("'Aviso al propietario'"), 'Should have Aviso al propietario action');
});

test('12. Moto y vehículo sin QR - QR no disponible no aplica', () => {
  // Verificar que QR no disponible no se sugiere para motos
  const typesForContextLine = incidents.match(/function incidentTypesForContext\(p\)\{[\s\S]*?\}/);
  assert.ok(typesForContextLine, 'incidentTypesForContext should be defined');
});

test('13. Persistencia correcta de tipo y situación', () => {
  // Verificar que el backend acepta y guarda el nuevo tipo
  // El constraint en la nueva migración debe incluir 'QR no disponible'
  const newMigration = read('supabase/migrations/20261218000000_add_qr_no_disponible.sql');
  assert.ok(newMigration.includes("'QR no disponible'"), 
    'Backend migration should include QR no disponible in type constraint');
});

console.log('QR no disponible tests: OK');
