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

## Preflight verificado contra Supabase remoto (16/12/2026)

El responsable ejecutó el SQL de preflight de solo lectura y aportó los resultados íntegros por día y tipo de control. Resultado comprobado:

- **115 QR** con `user_id IS NULL` (todos `metadata.source = 'SUPABASE'`).
- **317 consultas de matrícula** con `user_id IS NULL` (todos `metadata.source = 'SUPABASE'`).
- **432 actuaciones** por regularizar, exclusivamente en el período 01/12/2026–16/12/2026 (Europe/Madrid).
- Cada día tiene exactamente **1 perfil CONTROL activo** y **1 cuenta ROOT visible** que coinciden con el correo confirmado por el operador. Los días con candidatos señalan **1 comunidad candidata**. Esta evidencia no sustituye la comprobación de pertenencia de esa comunidad al usuario objetivo en el script de aplicación.
- Los candidatos diarios de QR son: 01=3, 07=15, 09=7, 10=19, 11=3, 12=2, 13=43, 15=21, 16=2 (otros días=0). Suma 115.
- Los candidatos diarios de matrícula son: 01=44, 02=62, 03=6, 04=1, 07=49, 08=1, 09=42, 10=26, 11=24, 12=2, 13=29, 14=10, 15=13, 16=8 (otros días=0). Suma 317.

**Estado:** confirmado el preflight, NO ejecutado el histórico ni instalada la migración remota. El archivo APPLY sigue deshabilitado. La atribución histórica reflejará confirmación explícita del operador, no inferencia técnica individual a partir de una sesión archivada.

**Verificación tras aplicación autorizada:** ejecutar `docs/sql/ROOT_CONTROL_ATTRIBUTION_POSTCHECK_2026-12-16.sql`. Debe dar 115 y 317 con `user_id` objetivo, sin controles originales pendientes de ese origen/periodo, y comprobar que el total de eventos no cambió. Antes de aplicar cualquier actualización, disponer de copia de seguridad recuperable y revisión SQL.

## Actualización 16/12/2026 — incidencias y seguimientos ROOT → CONTROL

**Ampliación posterior y separada del alcance original de este documento:** los apartados superiores describen el PR #171 para `qr_controls` y `plate_controls`. Esta ampliación se refiere EXCLUSIVAMENTE a `private.parking_incident_actor(uuid)` y a autores funcionales de incidencias/seguimientos. No modifica la migración anterior.

- **REMOTO (informado y validado por el operador, 16/12/2026):** se regularizaron exactamente **70 `public.incidents`** y **74 `public.incident_followups`**, antes con `created_by IS NULL`, respaldados por auditoría de INSERT ROOT para 01–16/12 (Europe/Madrid). Comprobación posterior: incidencias total 123, sin autor 0, atribuidas al CONTROL objetivo 70; seguimientos total 145, sin autor 0, atribuidos al CONTROL objetivo 74. El seguimiento adicional de otra persona conserva su autoría. **No repetir el backfill.** Respaldo JSON de 144 filas proporcionado fuera del repositorio: contiene datos personales y no debe subirse.
- **REMOTO (informado, 16/12/2026):** el operador ejecutó directamente `CREATE OR REPLACE FUNCTION private.parking_incident_actor(uuid)` con `STABLE SECURITY DEFINER SET search_path TO ''`. ROOT obtiene el único perfil funcional no ROOT cuyo email coincida con `private.technical_root_accounts.login_email` y tenga rol CONTROL y membresía activa en la comunidad; si falta o hay más de uno, lanza error. Los usuarios no ROOT siguen devolviendo su propio `auth.uid()` si tienen membresía activa. No se combinan cuentas Auth.
- **VERIFICACIÓN REMOTA (informada):** la consulta de correspondencia ROOT/CONTROL devolvió exactamente una fila, con CONTROL y PROPIETARIO activos. Una consulta de seguimientos mostró atribuciones históricas correctas y una actuación de otra persona intacta; **no constituye prueba end-to-end de un alta posterior a la sustitución de la función**.
- **CÓDIGO:** la migración `supabase/migrations/20261216173000_root_incident_followup_actor_control.sql` reproduce la definición instalada sin DML histórico. Las pruebas de contrato están en `supabase/tests/042_root_incident_followup_actor_control.sql`. Revisar CI aislado y prueba funcional autenticada antes de declarar cierre técnico.
- **PRE/PRO:** ambos comparten base remota. Fusionar ramas de Git no ejecuta por sí solo esta migración; no realizar `db push` ni volver a aplicar el SQL por rutina. Confirmar previamente el historial real de migraciones remotas y la política de reconciliación; no inventar un registro de migración aplicada.
- **Auditoría y efectos:** la acción ROOT técnica debe seguir siendo auditable. La modificación histórica de `created_by` activó triggers de auditoría y `updated_at`; no recalcular tiempos del trabajo a partir de `updated_at`. Ningún disparador de evento `UPDATE OF state` se activa por modificar exclusivamente `created_by`.
- **Informe de actividad:** los cuatro indicadores son incidencias, seguimientos, QR y búsquedas. Exportación inicial 01–16/12: 123, 144, 182 y 664 (1.113). Posteriormente se observó un seguimiento adicional (145); obtener una nueva exportación antes de dar por definitivo el total diario. No adjudicar a Alan las actuaciones de otros usuarios.
