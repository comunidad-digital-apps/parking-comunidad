# QR Parking Comunidad — Urbanización Flores de Riviera

**Estado vigente al 14/12/2026:** PRO publicada en `main@85238ad25fa3b68a341988681a63d0e0dd711eb0`; F01–F05 validadas por el operador. Deploy #49301683293 y Smoke Pages #49301905145: SUCCESS.

## Documentación actual y operativa
**[Abrir índice completo de PRO](docs/production/README.md)**. Desde allí: [Inventario funcional](docs/production/INVENTARIO_FUNCIONAL.md) · [Arquitectura y datos](docs/production/ARQUITECTURA_Y_DATOS.md) · [Operación/rollback](docs/production/OPERACION_Y_RECUPERACION.md) · [Matriz de validación](docs/production/VALIDACION_Y_BRECHAS.md) · [Backlog depurado](docs/production/BACKLOG_PRIORIZADO.md) · [F06/F07](docs/production/DISENO_F06_F07.md) · [PR abiertos](docs/production/DECISION_PR_ABIERTOS.md).

**Web:** [PRO](https://comunidad-digital-apps.github.io/parking-comunidad/) · [PRE](https://comunidad-digital-apps.github.io/parking-comunidad/preproduccion/) · [Manual ES](https://comunidad-digital-apps.github.io/parking-comunidad/docs/user-manual/manual.html?lang=es) · [Manual EN](https://comunidad-digital-apps.github.io/parking-comunidad/docs/user-manual/manual.html?lang=en).

## Criterios de operación
- `main` y `supabase-poc` publican frontends diferentes en GitHub Pages, pero **comparten la instancia Supabase**. No hacer pruebas con escrituras de datos ficticios en PRE.
- No ejecutar SQL, importaciones, cambiar Edge/Cron/Auth/Storage, activar Resend o reintentar históricos sin aprobación específica. No regenerar documentos PDF oficiales archivados.
- Distinguir lo que el frontend de `main` implementa de lo que está desplegado en Supabase remoto; los repositorios no sustituyen un inventario live.
- Los manuales web Markdown ES/EN están vigentes; las copias PDF/DOCX de `docs/user-manual/` son históricas.

## Historial de migración, no instrucciones para un nuevo corte
`MIGRATION_STATUS.md`, `docs/SHEET_DATA_PROFILE.md`, `docs/SUPABASE_DATA_MODEL.md`, `docs/AUTH_JIT_MIGRATION.md`, `docs/IMPORT_RUNBOOK.md`, `docs/RECONCILIATION_REPORT.md` y `docs/FINAL_MIGRATION_VALIDATION.md` preservan el proceso original Sheet → Supabase. Los procedimientos y bloqueos antiguos **no se deben interpretar como estado actual ni repetirse**.
