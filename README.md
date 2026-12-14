> **Plan de rendimiento PRE (14/12/2026):** [T05 — Medición y simplificación en preproducción](docs/PRE_T05_RENDIMIENTO_2026-12-14.md). T05 y F07.1 se desarrollarán primero en `supabase-poc`; la fuente de rendimiento está alineada con PRO en los módulos medidos, pero **ambos comparten Supabase**. Solo lecturas controladas en PRE y promoción selectiva con autorización posterior. El backlog vigente se consolidó en `main` con PR #163.

> **Vigencia 11/12/2026:** El estado historico de este documento puede estar superado. [Estado actual](docs/ESTADO_OPERATIVO_2026-12-11.md).

# Parking Comunidad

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

## Documentación vigente y manual

- **[Manual funcional ES (actualización en Markdown)](docs/user-manual/Manual_Usuario_Parking_Comunidad_ES.md)** y **[manual EN](docs/user-manual/Community_Parking_User_Manual_EN.md)**. Incluyen el cambio QR permanente, intercambio de plazas y revocación por suspensión/baja del PR #126 (pendiente de validación/despliegue).
- Los [manuales PDF y DOCX históricos](docs/user-manual/) siguen disponibles. **No asumir que están sincronizados con PR #126 hasta regenerarlos**; las páginas Markdown anteriores son la actualización editorial versionada.
- [Contexto técnico y continuidad](docs/PROJECT_CONTEXT.md) · [Decisiones](docs/DECISIONS.md) · [Arquitectura](docs/ARCHITECTURE.md) · [Modelo Supabase](docs/SUPABASE_DATA_MODEL.md).
- [Contrato QR y slots](docs/VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md) · [Protección de temporales](docs/TEMPORARY_PLATE_REGISTERED_GUARD_2026-12-11.md).

**Política documental:** los cambios de comportamiento, estados, permisos, flujos y migraciones deben incluir en el mismo PR las instrucciones ES/EN para usuario, la especificación técnica, la decisión ADR y el estado de despliegue. Un merge no implica aplicación de SQL ni corte Sheet → Supabase.

## Intercambio rápido desde Inicio de propietarios (fusionado en PRE)

La mejora de frontend `feat/owner-home-slot-exchange-20261211` añade **Inicio → Mis viviendas → Intercambiar vehículos** a las tarjetas de viviendas activas con coches Desasignados y QR vigente. Reutiliza el flujo de asignación de Slot 1/2 y confirmación del vehículo saliente; no duplica RPC ni altera SQL. Los QR de ambos coches se conservan y los de reserva **no dan autorización**.

Documentos actualizados en este mismo trabajo: [manual ES](docs/user-manual/Manual_Usuario_Parking_Comunidad_ES.md), [manual EN](docs/user-manual/Community_Parking_User_Manual_EN.md), [ADR-24](docs/DECISIONS.md), [contexto](docs/PROJECT_CONTEXT.md), [contrato QR](docs/VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md) y [plan de PRE](docs/PREPRODUCTION_TEST_PLAN.md). **Fusionado y publicado en PRE; la validación E2E y publicación PRO son independientes.** PDF/DOCX históricos sin actualizar.

## Actualizacion operativa 11/12/2026

La prueba ROOT de `1321LBC` llego al buzon tecnico y sus permisos temporales se revocaron. Objetivo de recuperacion: las 54 incidencias que siguen `Abierta`, sin fecha minima (14 live approved pending, 6 recovery held pending, 34 sin dispatch). No se autorizo envio general. PR #127 fusionado en PRE; PR #125 hacia PRO sigue abierto con conflictos. Los PDF/DOCX de manuales siguen historicos. [Estado vigente](docs/ESTADO_OPERATIVO_2026-12-11.md).

## Lista de cierre y seguimiento

[Plan único de pendientes, prioridades y criterios de cierre (11/12/2026)](docs/PLAN_CIERRE_PENDIENTES_2026-12-11.md). Las notificaciones históricas de 54 incidencias Abiertas y la automatización futura son la prioridad P0. El plan evita reabrir pruebas y trabajos ya completados.
