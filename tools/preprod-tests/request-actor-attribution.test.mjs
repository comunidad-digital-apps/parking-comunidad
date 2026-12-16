import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

const repo = process.cwd();
const read = (path) => readFileSync(resolve(repo, path), 'utf8');
const migration = read('supabase/migrations/20261203093000_request_actor_membership_fk.sql');
const originalMigration = read('supabase/migrations/20261029012500_owner_vehicle_request_parity.sql');
const lifecycleMigration = read('supabase/migrations/20261029012600_vehicle_request_lifecycle_parity.sql');
const tests = read('supabase/tests/009_request_actor_attribution.sql');

test('latest request functions attribute resolved_by through membership helper', () => {
  for (const name of ['resolve_parking_request', 'renew_parking_qr', 'replace_parking_vehicle']) {
    const start = migration.indexOf(`create or replace function public.${name}(`);
    assert.ok(start >= 0, `latest ${name} definition exists`);
    const end = migration.indexOf('\nrevoke all on function', start);
    const definition = migration.slice(start, end);
    assert.match(definition, /private\.parking_request_actor\(/);
    assert.doesNotMatch(definition, /resolved_by\s*=\s*\(select auth\.uid\(\)\)/);
  }
});

test('request actor preserves incident ROOT criterion', () => {
  const incident = read('supabase/migrations/20261118223500_root_incident_actor_fk.sql');
  const getBody = (source, name) => {
    const start = source.indexOf(`create or replace function private.${name}(`);
    const end = source.indexOf('\n$$;', start);
    return source.slice(start, end);
  };
  const normalize = (body) => body.replace(/parking_(incident|request)_actor/g, 'parking_actor');
  assert.equal(
    normalize(getBody(incident, 'parking_incident_actor')),
    normalize(getBody(migration, 'parking_request_actor')),
  );
});

test('suite covers required roles, outcomes, side effects and idempotency', () => {
  for (const phrase of [
    'ROOT approval leaves resolved_by NULL',
    'ADMIN approval sets resolved_by to ADMIN uid',
    'OUTSIDER sin membresía no puede resolver',
    'PROPIETARIO sin rol ADMIN no puede resolver',
    'ROOT rejection leaves resolved_by NULL',
    'La resolución repetida es rechazada',
    'Vehicle reactivated to Desasignado',
    'Vehicle QR renewed to Activo',
    'replace_parking_vehicle auto-rejects',
  ]) {
    assert.ok(tests.includes(phrase), `missing coverage: ${phrase}`);
  }
  const planned = Number(tests.match(/select plan\((\d+)\)/)?.[1]);
  const assertions = tests.match(/^select (is|throws_ok)\(/gm)?.length ?? 0;
  assert.equal(planned, assertions);
});

test('new migration leaves historical definitions untouched', () => {
  assert.match(originalMigration, /create or replace function public\.resolve_parking_request\(/);
  assert.match(lifecycleMigration, /resolved_by = \(select auth\.uid\(\)\)/);
  assert.equal(migration.includes('drop constraint requests_resolved_by_membership_fk'), false);
  assert.equal(migration.includes('insert into public.community_members'), false);
});
