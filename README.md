# Parking Comunidad

**Estado operativo actualizado a 14/12/2026:** [docs/PROJECT_STATUS_2026-12-14.md](docs/PROJECT_STATUS_2026-12-14.md). PRE y PRO están publicados; PR #146 y #147 fusionados; el PR #148 permanece en borrador sin aplicar SQL. Los informes de 2026-10 conservan su valor histórico, pero sus restricciones de cutover ya no describen el estado actual.

La migración Sheet → Supabase está documentada en:

- `docs/SHEET_DATA_PROFILE.md`
- `docs/SUPABASE_DATA_MODEL.md`
- `docs/AUTH_JIT_MIGRATION.md`
- `docs/IMPORT_RUNBOOK.md`
- `docs/RECONCILIATION_REPORT.md`
- `docs/FINAL_MIGRATION_VALIDATION.md`
- `MIGRATION_STATUS.md`

El importador reproducible está en `tools/sheet-import`. Su modo predeterminado es dry-run; `APPLY` exige credenciales de servidor y confirmación explícita del checksum del XLSX.

La migración de datos y el backend JIT están validados en staging. La aplicación todavía no tiene paridad funcional; no realizar un corte productivo hasta cerrar los bloqueos descritos en `MIGRATION_STATUS.md`.
