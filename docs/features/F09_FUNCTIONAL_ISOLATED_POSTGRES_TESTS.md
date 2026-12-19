# F09/F09.1 isolated behavior tests

This SQL executes only in the CI-launched Supabase PostgreSQL `127.0.0.1:54322`, inside the existing F09 prototype transaction; final rollback removes all synthetic auth users, dwellings, incidents and F09 records.

Covered: CONTROL association on newly created unregistered incident, unchanged actual `incidents.dwelling_id`, reused event cannot overwrite the reference, non-eligible type, different community, CONTROL/PROPIETARIO ROOT denial, owner cannot create via F09, ROOT preview + optimistic revision, REPLACE and WITHDRAW, three immutable audit events.

These checks are a **first integration layer**, not deployment approval: explicit ADMIN negative test, owner read RLS under `SET ROLE authenticated`, concurrency and notification/PDF parity remain independent gates. SQL prototype remains outside migrations. On test failure, inspect first PostgreSQL error and fix in this PR; do not activate feature flags or run remote migrations.
