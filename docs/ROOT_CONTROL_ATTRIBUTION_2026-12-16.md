# ROOT / CONTROL: attribution of parking controls (PRE review)

**Requested scope:** ONLY `qr_controls` and `plate_controls`. Never alter incidents, follow-ups, email, notifications or PDFs.

## Evidence and operator confirmation

In Supabase PRODUCTION the operator confirmed all unassigned controls are theirs. Read-only counts for 2026-12-01..2026-12-16 (Madrid) total **115 QR** and **317 plate searches**, all with `metadata.source = 'SUPABASE'`. The all-time unassigned counts were 116 QR and 330 searches. Do **not** assign the all-time remainder automatically.

The technical ROOT account has its own internal Supabase Auth email. Its **visible** login email matches the real functional CONTROL account. The two Auth IDs **must not be merged**. The actor identity for controls is the active functional CONTROL `profiles.user_id` with that visible email **and membership in the same community**. The performed role is preserved separately in control metadata as `actor_role = 'ROOT'`.

## Work split

1. **Future operations:** `supabase/migrations/20261216150000_root_control_actor_identity.sql` installs a narrowly scoped `BEFORE INSERT` trigger on only the two control tables. It does not modify `resolve_parking_control()`. ROOT controls registered by the RPC with `user_id NULL` get an unambiguous active CONTROL membership; metadata keeps role ROOT and technical Auth UUID as provenance. Standard CONTROL writes and imports are unchanged. If visible ROOT email has no unique active CONTROL match, the insert fails **without recording a falsely unattributed event**.
2. **Historical preflight:** `docs/sql/ROOT_CONTROL_ATTRIBUTION_PREFLIGHT_2026-12-16.sql` (read-only) lists day-by-day counts, unassigned values and identity match counts. Do not publish plates/QR tokens.
3. **Historical apply:** `docs/sql/ROOT_CONTROL_ATTRIBUTION_APPLY_2026-12-16.sql` is separate from migrations and **disabled by default** (`v_approved = false`); it refuses to write without an explicit code change and checks one ROOT mapping, one CONTROL membership, exact 115/317 counts and community/date boundaries, then annotates each affected row's `metadata` with the historical attribution source and original missing actor.

**PRE and PRO share one remote database.** A merge alone must never be treated as authorization to run SQL. Review/approve separately before applying migration or backfill. The migration could affect PRO even if the PR targets PRE; do not run `db push` casually. Isolated DB CI is permitted. Preserve old sources and date fields. Test future ROOT and regular CONTROL in isolated fixtures; after approved deployment validate counts in read-only mode.

## Acceptance

- QR scans remain QR scans; plate searches remain searches. No changes to their counts/meaning.
- Normal CONTROL account retains its authenticated user ID and is not labeled ROOT.
- ROOT events link to the matching normal CONTROL account without mixing passwords/credentials; origin role ROOT remains visible in metadata.
- All changes limited to the two control tables and trigger function; no modifications to incident/follow-up data.
- Historical update is limited to 2026-12-01..2026-12-16 Madrid and only originally NULL, SUPABASE-sourced rows. Changing candidate counts causes an atomic abort.
