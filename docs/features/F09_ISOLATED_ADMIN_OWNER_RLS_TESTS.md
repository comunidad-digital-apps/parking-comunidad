# F09 / F09.1 role and owner RLS integration tests

Extends the existing transactional PostgreSQL test fixture (PR #220) in the same `localhost:54322` ephemeral Supabase environment. The test deliberately preserves the existing F09 prototype and all production code.

- Adds a synthetic ADMIN membership and verifies ROOT-only F09.1 preview **and apply** reject ADMIN, without creating an audit event.
- After checking ROOT WITHDRAW, restores an **active** informational F09 link to the synthetic owner's own dwelling using ROOT preview/apply (revision 4), without changing actual incident ownership.
- Executes an owner visibility query with **SET LOCAL ROLE authenticated** plus a synthetic owner JWT while the F09 relation is **active**. The incident never has a true dwelling attribution; the owner must see zero rows under existing incidents RLS.
- Verifies that `authenticated` has no direct SELECT privilege on either new F09 table.

All changes, auth identities, incident rows and test relations are inside one PostgreSQL transaction followed by `ROLLBACK`. No shared Supabase connection or operational data is touched. Missing tests for concurrency, live UI and READ API remain pending. A green check is not authorization to install schema in shared Supabase.
