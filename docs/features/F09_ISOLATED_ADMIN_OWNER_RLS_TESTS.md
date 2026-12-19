# F09 / F09.1 role and owner RLS integration tests

Extends the existing transactional PostgreSQL test fixture (PR #220) in the same `localhost:54322` ephemeral Supabase environment. The test deliberately preserves the existing F09 prototype and all production code.

- Adds a synthetic ADMIN membership and verifies ROOT-only F09.1 preview **and apply** reject ADMIN, without creating an audit event.
- Executes an owner visibility query with **SET LOCAL ROLE authenticated** plus a synthetic owner JWT. The incidence carries an informational F09 history but never has a true dwelling attribution; the owner must see zero rows under the existing incidents RLS.
- Verifies that `authenticated` has no direct SELECT privilege on either new F09 table.

All changes, auth identities, incident rows and test relations are inside one PostgreSQL transaction followed by `ROLLBACK`. No shared Supabase connection or operational data is touched. Missing tests for concurrency, live UI and READ API remain pending. A green check is not authorization to install schema in shared Supabase.
