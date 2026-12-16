import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const backend = read('supabase/functions/parking-admin/index.ts');
const frontend = read('assets/js/admin/management.js');
const navigation = read('assets/js/auth-navigation.js');

const start = backend.indexOf('function normalizedRoles(');
const end = backend.indexOf('function normalizeKey(', start);
assert.ok(start >= 0 && end > start, 'Backend role validator must exist');
const roleFunction = backend.slice(start, end).replace('(value: unknown): string[]', '(value)');
const normalizedRoles = vm.runInNewContext(roleFunction + '; normalizedRoles', {
  allowedRoles: new Set(['ADMIN', 'CONTROL', 'PROPIETARIO'])
});
const normalize = (roles) => Array.from(normalizedRoles(roles));

assert.deepEqual(normalize('PROPIETARIO'), ['PROPIETARIO']);
assert.deepEqual(normalize('ADMIN,PROPIETARIO'), ['ADMIN', 'PROPIETARIO']);
assert.deepEqual(normalize('CONTROL,PROPIETARIO'), ['CONTROL', 'PROPIETARIO']);
assert.deepEqual(normalize('ADMIN,CONTROL,PROPIETARIO'), ['ADMIN', 'CONTROL', 'PROPIETARIO']);
assert.deepEqual(normalize('ADMIN,CONTROL,PROPIETARIO,ADMIN'), ['ADMIN', 'CONTROL', 'PROPIETARIO']);
assert.throws(() => normalize('ADMIN,CONTROL'), /requiere también PROPIETARIO/);
assert.throws(() => normalize(''), /Perfiles no válidos/);
assert.throws(() => normalize('ADMIN,UNKNOWN'), /Perfiles no válidos/);

assert.ok(frontend.includes('roles.length>3'), 'UI must accept three profiles');
assert.ok(frontend.includes("roles.length===2&&roles.includes('ADMIN')&&roles.includes('CONTROL')"), 'UI must preserve forbidden standalone ADMIN + CONTROL pair');
assert.ok(frontend.includes('Uno, dos o tres perfiles.'), 'UI must explain three-profile support');
assert.ok(navigation.includes('roles.map(r=>'), 'Active profile selector must show each assigned role');
console.log('Three-profile membership parity: OK');
