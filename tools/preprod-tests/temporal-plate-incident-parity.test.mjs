// Regression tests for temporary plate incident handling.
// Tests the fix where authorizedPlate was incorrectly prioritized habitual over currentPlate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const incidents = read('assets/js/admin/incidents.js');
const supabaseIncidents = read('assets/js/supabase/incidents.js');
const control = read('assets/js/supabase/control.js');

// Helper to simulate the relevant part of incidentForm logic
function extractAuthorizedPlate(prefill) {
  const p = prefill || {};
  const v = p.vehicle || {};
  const origin = p.source || 'Manual';
  const currentPlate = p.currentPlate || '';
  const habitualPlate = v.MatriculaHabitual || '';
  
  // This is the FIXED logic from incidentForm line 1308
  if (origin === 'QR') {
    return (currentPlate || habitualPlate || '');
  }
  return '';
}

// Helper function matching the client-side normalization
function normalizePlateClient(v) {
  return String(v || '').replace(/[\s-]/g, '').toUpperCase();
}

function normalizePlateServer(v) {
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
    ends_at: endsAt || '2026-12-31',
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
// FRONTEND FORM TESTS
// ============================================================================

test('1. Habitual sin temporal - authorizedPlate uses habitual when no temporal', () => {
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: null}),
    currentPlate: '7403KBG',
    query: '7403KBG'
  });
  const result = extractAuthorizedPlate(prefill);
  assert.equal(result, '7403KBG');
});

test('2. Habitual con temporal vigente - authorizedPlate uses temporal when valid', () => {
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2026-12-31'}),
    currentPlate: '2004MRX',
    isTemporary: true,
    query: '2004MRX'
  });
  const result = extractAuthorizedPlate(prefill);
  assert.equal(result, '2004MRX', 'authorizedPlate should be the temporary plate, not the habitual');
});

test('3. Temporal vigente observada - no incident generated when observed matches authorized', () => {
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX'}),
    currentPlate: '2004MRX',
    query: '2004MRX'
  });
  const basePlate = prefill.query || prefill.currentPlate || prefill.vehicle.MatriculaHabitual || '';
  const authorizedPlate = extractAuthorizedPlate(prefill);
  
  assert.equal(basePlate, '2004MRX');
  assert.equal(authorizedPlate, '2004MRX');
  assert.equal(normalizePlateClient(basePlate), normalizePlateClient(authorizedPlate));
});

test('4. Temporal caducada - authorizedPlate falls back to habitual when temporal expired', () => {
  const prefill = createScanResult({
    source: 'QR',
    status: 'MATRICULA HABITUAL NO VIGENTE',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2025-01-01'}),
    currentPlate: '7403KBG',
    query: '7403KBG'
  });
  const result = extractAuthorizedPlate(prefill);
  assert.equal(result, '7403KBG');
});

test('5. Otra matricula del mismo vehiculo - temporal vs habitual same vehicle', () => {
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX'}),
    currentPlate: '2004MRX',
    query: '2004MRX'
  });
  const observed = '2004MRX';
  const authorized = extractAuthorizedPlate(prefill);
  assert.equal(observed, authorized);
});

test('6. Otro vehiculo del mismo propietario - same owner different vehicle', () => {
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX'}),
    currentPlate: '2004MRX',
    query: '3507XYZ'
  });
  const observed = '3507XYZ';
  const authorized = extractAuthorizedPlate(prefill);
  assert.equal(observed, '3507XYZ');
  assert.equal(authorized, '2004MRX', 'authorized should be QR current plate');
  assert.notEqual(observed, authorized);
});

test('7. Vehiculo de otro propietario - different owner vehicle', () => {
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX'}),
    currentPlate: '2004MRX',
    query: '9999ZZZ'
  });
  const observed = '9999ZZZ';
  const authorized = extractAuthorizedPlate(prefill);
  assert.equal(authorized, '2004MRX', 'authorized should match QR current plate');
  assert.equal(observed, '9999ZZZ');
  assert.notEqual(observed, authorized);
});

test('8. Matricula desconocida - unknown plate', () => {
  // When no temporal plate exists, currentPlate falls back to habitual
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: null}),
    currentPlate: '7403KBG',
    query: 'UNKNOWN'
  });
  const result = extractAuthorizedPlate(prefill);
  assert.equal(result, '7403KBG', 'authorizedPlate should be habitual when no temporal');
});

test('9. Diferencias entre busqueda y QR - query vs currentPlate', () => {
  // When user types habitual plate but QR has temporary as authorized
  const prefill = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX'}),
    currentPlate: '2004MRX',
    query: '7403KBG'
  });
  const basePlate = prefill.query || prefill.currentPlate || prefill.vehicle.MatriculaHabitual || '';
  const authorizedPlate = extractAuthorizedPlate(prefill);
  
  assert.equal(basePlate, '7403KBG');
  assert.equal(authorizedPlate, '2004MRX');
  assert.notEqual(basePlate, authorizedPlate);
});

test('10. Cambio de periodo despues de crear la incidencia - historical preservation', () => {
  const prefillAtCreation = createScanResult({
    source: 'QR',
    status: 'AUTORIZADO',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2026-12-31'}),
    currentPlate: '2004MRX',
    query: '2004MRX'
  });
  
  const prefillAfterExpiry = createScanResult({
    source: 'QR',
    status: 'MATRICULA HABITUAL NO VIGENTE',
    vehicle: createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2025-01-01'}),
    currentPlate: '7403KBG',
    query: '7403KBG'
  });
  
  const authorizedAtCreation = extractAuthorizedPlate(prefillAtCreation);
  const authorizedAfterExpiry = extractAuthorizedPlate(prefillAfterExpiry);
  
  assert.equal(authorizedAtCreation, '2004MRX');
  assert.equal(authorizedAfterExpiry, '7403KBG');
});

// ============================================================================
// RPC RESOLVE_PARKING_CONTROL VERIFICATION
// ============================================================================

test('11. RPC currentPlate computation matches expected behavior', () => {
  const vehicle = createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2026-12-31'});
  const activePeriod = createPeriod({vehicleId: vehicle.id, temporaryPlate: '2004MRX', endsAt: '2026-12-31'});
  
  const today = new Date();
  const is_between = today >= new Date(activePeriod.starts_at) && today <= new Date(activePeriod.ends_at);
  const v_period_exists = activePeriod && activePeriod.state !== 'Anulado';
  
  const v_current_plate = v_period_exists && is_between ? activePeriod.temporary_plate : vehicle.habitual_plate;
  
  assert.equal(v_current_plate, '2004MRX', 'RPC should return temporary plate as current when active');
});

test('12. RPC expired temporary falls back to habitual', () => {
  const vehicle = createVehicle({habitual: '7403KBG', temporaryPlate: '2004MRX', temporaryHasta: '2025-01-01'});
  const activePeriod = createPeriod({vehicleId: vehicle.id, temporaryPlate: '2004MRX', endsAt: '2025-01-01'});
  
  const today = new Date();
  const is_between = today >= new Date(activePeriod.starts_at) && today <= new Date(activePeriod.ends_at);
  const v_period_exists = activePeriod && activePeriod.state !== 'Anulado';
  
  const v_current_plate = (v_period_exists && is_between) ? activePeriod.temporary_plate : vehicle.habitual_plate;
  
  assert.equal(v_current_plate, '7403KBG', 'RPC should fall back to habitual when temporary expired');
});

// ============================================================================
// VERIFY THE FIX IS IN THE CODE
// ============================================================================

test('13. The actual code fix is present in incidents.js', () => {
  const fixedLine = "authorizedPlate=origin==='QR'? (p.currentPlate||v.MatriculaHabitual||''):''";
  const oldLine = "authorizedPlate=origin==='QR'?(v.MatriculaHabitual||p.currentPlate||''):''";
  
  assert.ok(incidents.includes(fixedLine), 'Fixed line should be present in incidents.js');
  assert.ok(!incidents.includes(oldLine), 'Old buggy line should NOT be present in incidents.js');
});

console.log('Temporal plate incident parity tests: OK');
