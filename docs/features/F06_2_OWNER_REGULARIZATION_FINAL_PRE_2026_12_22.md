# F06.2 — Cierre manual acreditado por propietario

## Scope
Single Draft PR consolidating previously merged #225, #243 and #244.
- The owner-authored habitual plate candidate capture from #225 remains intact.
- Adds authenticated owner **temporary-period registration** candidates;
  only currently valid periods of active vehicles, same identified dwelling and
  community, with unambiguous active-vehicle plate matching.
- The ADMIN/ROOT `incident_can_regularize` RPC is authoritative. The UI shows
  the action only when the RPC says true; missing RPC fails closed.
- The server rechecks current registration before a manual close and rejects
  unverified regularization, even if a caller bypasses the UI.
- Manual housing assignment, CONTROL QR scans, ADMIN registrations and
  historical previously-closed incidents do not qualify.
- Closes **manually only**, preserving comment/action requirement and existing
  official document workflow. Automatic regularization remains OFF.
- Closed historical episodes remain blocked pending F11.4 event/PDF redesign.

## Database deployment
No remote SQL, mail, deploy or merge without review and isolated CI.
The shared Supabase database was manually updated via SQL Editor: existing
candidate table/vehicle trigger and F11.4 close guard were reported installed,
but `incident_can_regularize` was missing at last inventory. Review exact
installed signatures and migration versions before applying this migration.
Do not rerun previous migrations indiscriminately.

## Tests
`supabase/tests/046_owner_regularization_manual_close.sql` exercises
temporary registration, eligibility and authorized manual close under isolated
OWNER/ADMIN JWT fixtures. Existing #243 and #244 tests continue.
