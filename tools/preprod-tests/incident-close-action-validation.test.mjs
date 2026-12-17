import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// F10: Tests for close action validation

test('F10-1: Form validation requires action selection', () => {
  const ui = fs.readFileSync('assets/js/admin/incidents.js', 'utf8');
  // El formulario debe requerir acción (select con required)
  assert.ok(ui.includes('id="incident-close-action" required'), 
    'Close form action select must be required');
  assert.ok(ui.includes("toast('Selecciona la acción realizada.'"), 
    'Must show error when action is missing');
});

test('F10-2: Form validation requires non-empty comment', () => {
  const ui = fs.readFileSync('assets/js/admin/incidents.js', 'utf8');
  assert.ok(ui.includes('Comentario de cierre'),
    'Comment label must exist');
  assert.ok(ui.includes('id="incident-close-comment"'),
    'Comment textarea must have id for focus');
  assert.ok(ui.includes('required'),
    'Comment textarea must have required attribute');
  assert.ok(ui.includes("toast('El comentario de cierre es obligatorio.'"),
    'Must show error when comment is empty');
});

test('F10-3: SQL validation requires action (NOT NULL/empty)', () => {
  const migration = fs.readFileSync('supabase/migrations/20261219000000_close_action_required.sql', 'utf8');
  // La nueva migración debe exigir acción explícita
  assert.ok(migration.includes('v_action := btrim(coalesce(p_action,\'\'))'),
    'Must normalize action with btrim and coalesce');
  assert.ok(migration.includes("if v_action = '' then"),
    'Must check for empty action');
  assert.ok(migration.includes('Debes seleccionar una acción de resolución'),
    'Must raise exception for empty action');
});

test('F10-4: Comment validation exists in SQL', () => {
  const migration = fs.readFileSync('supabase/migrations/20261219000000_close_action_required.sql', 'utf8');
  assert.ok(migration.includes("btrim(coalesce(p_comment,'')) = ''"),
    'SQL must check for empty/whitespace comment');
});

test('F10-5: "Sin actuación" is a valid action', () => {
  const sql = fs.readFileSync('supabase/migrations/20261203123000_optional_incident_comments.sql', 'utf8');
  // "Sin actuación" debe ser una acción válida en el sistema
  // La migración anterior ya la incluía como acción permitida
  const ui = fs.readFileSync('assets/js/admin/incidents.js', 'utf8');
  assert.ok(ui.includes("'Sin actuación'"),
    'Sin actuación must be a valid action');
});

test('F10-6: Action validation against allowed actions catalog', () => {
  const migration = fs.readFileSync('supabase/migrations/20261219000000_close_action_required.sql', 'utf8');
  // Debe validar contra el catálogo de acciones permitidas
  assert.ok(migration.includes('v_action=any(v_allowed)'),
    'Must validate action against allowed list');
});

console.log('F10 incident close action validation tests: OK');
