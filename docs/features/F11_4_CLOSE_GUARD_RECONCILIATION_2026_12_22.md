# F11.4 preventive closure guard — shared database review

User inspected the deployed `public.close_parking_incident(uuid,text,text)` in
Supabase SQL Editor (22 Dec 2026). It already enforces mandatory closing comments
and absorbed cases, but **does not** reject an open incident having a prior
`closed_at`. The current runtime also supports `Renovar QR`; this migration
does not modify that action or other business rules.

`20261222235000_f11_4_live_close_guard_reconciliation.sql` patches only the
missing condition on the **existing deployed function definition**. It is
idempotent when the guard exists (GitHub #225 baseline); if the marker or
preconditions differ it aborts, never swaps in the older/full F10 function.

- No closure is performed; no notifications or PDFs are created.
- This is NOT F11.4 episode-aware reclosure. It prevents reclosure until
  separate dispatches and immutable PDFs are designed and tested.
- The migration is **not deployed**. PRE/PRO share a remote database.
  Obtain explicit approval, check the installed definition again and coordinate
  migration-history bookkeeping before running any remote SQL.
- Existing runtime behavior of `Renovar QR` is a separately identified parity
  discrepancy; no changes to that behavior are included in this narrow guard.
- `supabase/tests/045_f11_4_historical_close_guard.sql` is isolated-only.
