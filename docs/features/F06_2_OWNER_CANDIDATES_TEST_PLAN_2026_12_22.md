# F06.2 — Owner-authored regularization, DB validation

PR #225 is merged to PRE. **Merge does not install code in the shared PRE/PRO Supabase.**
The SQL Editor inventory in `tools/f06_2/preview_pr225_installation_READONLY.sql`
checks objects and migration-history metadata without altering the database.

## Existing behavior / limits
- A manual incident dwelling attribution is not a vehicle save and must never close it.
- Candidate trigger records an authenticated owner operation for a matching
  active habitual plate, same dwelling/community, strictly later incident.
- ADMIN-created vehicles and unidentified incidents do not qualify.
- Candidate is *not* a decision or a closure. The manual action Regularización
  stays disabled until attribution and F11.4 official closure episodes are safe.
- Temporary plate periods, already-closed historical episodes, and email delivery
  are explicitly outside this stage.

## Validation
`supabase/tests/044_owner_regularization_candidates.sql` exercises the trigger
in isolated PostgreSQL with OWNER and ADMIN actor contexts and rollback.
**Do not run the test against production.** Run it only via isolated CI.

## Deployment gate
Do not apply a migration or mark its version as registered merely because a
read-only check reports missing objects. Shared PRE/PRO production requires
review of migration order, existing SQL Editor installations and explicit
approval before any write.
