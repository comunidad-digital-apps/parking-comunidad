# F09/F09.1 isolated PostgreSQL check (PR #218)

Adds a real SQL-parse/execution gate to the existing CI `database` job. This is not a Supabase remote deploy.

The runner connects **only** to the local ephemeral Supabase PostgreSQL `127.0.0.1:54322`, through a fixed local user and password. It opens a transaction, records the three existing incident function definitions, executes the exact F09 backend prototype from `docs/features/`, validates existence and RLS of the two tables, denies direct anon/authenticated SELECT, verifies RPC EXECUTE grants, confirms the append-only trigger and preservation of the old functions, and finally **ROLLBACK**.

This gate catches PostgreSQL parse errors and schema/privilege drift that static Node tests cannot. It does **not** prove complete application behavior, negative role tests, true concurrency, or production compatibility. It must pass before moving F09 into `supabase/migrations`. No shared Supabase changes and flags F09 remain false.

If local CI does not contain `psql`, install only its client in the isolated CI runner. Do not substitute any remote project connection string.
