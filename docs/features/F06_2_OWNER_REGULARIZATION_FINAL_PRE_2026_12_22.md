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

## Actualización observada el 23/12/2026 — auditoría F06.2

La información de despliegue bajo «Database deployment» es **histórica** y no refleja el estado actual. Una consulta remota del operador confirmó que `public.incident_can_regularize(uuid[])` está instalado (MD5 `de105ea20311d426e49220ece6d0c0da`) y utiliza `private.parking_owner_regularization_valid`. La tabla privada de candidatos es accesible para la lectura administrativa de auditoría: para **13** incidencias abiertas «Matrícula no registrada», existen **0** registros de evidencia de propietario, **0** acreditadas y **13** sin evidencia. No hay propuestas válidas en el conjunto actual; PRE las muestra como cero, lo cual es correcto.

**Cobertura aislada existente:** `supabase/tests/046_owner_regularization_manual_close.sql` ya ejerce el flujo positivo backend OWNER → temporal → candidato → RPC ADMIN → cierre manual, con `BEGIN/ROLLBACK`. **Limitación pendiente:** no se ha probado en navegador E2E positivo que la candidata aparezca en la bandeja ADMIN/ROOT; tampoco se han validado en vivo los controles de visibilidad CONTROL/PROPIETARIO y la ruta de error de RPC. No duplicar el test del backend. Usar fixtures aisladas y conservar todos los registros reales. Los interruptores de autocierre están `false`; la revisión manual `true`. Ver [F06.2 Revisión de datos](F06_2_REVIEW_DATA_PRE_PARITY_2026-12-23.md).
