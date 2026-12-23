# F06-QR-01 · Revisión de datos sin falsos positivos de QR permanente

> **ESTADO VERIFICADO — 23/12/2026 (posterior al diseño de este documento).** PR #291 fusionado en `supabase-poc`, CI frontend/DB aislada en verde, SQL del PR ejecutado manualmente en Supabase compartido con aprobación separada. Primer resultado remoto tras F06-QR-01: MD5 `c27d2ddc258d58cc8be679fa9adace51`, regla antigua ausente y predicado nuevo presente, manteniendo `SECURITY DEFINER`. Desaparecieron dos falsos positivos; los tres avisos restantes procedían de `qr_state=NULL` sin token/plaza y motivaron F06-QR-02. El estado **final después de F06-QR-02** es MD5 `96c925f1ab9d824d0f60b1b4b471e121`, auditoría real de 0 filas, 10/10 casos de simulación OK y PRE 0/0/0. Validación visual PRO/permisos aún pendiente. No ejecutar de nuevo los scripts de instalación.

**Estado histórico al crear PR #291:** propuesta de instalación, entonces NO ejecutada. PR solo hacia PRE (`supabase-poc`). La instalación futura afectaría a la base Supabase compartida por PRE y PRO, por lo que requiere aprobación expresa e independiente del merge.

## Evidencia validada el 23/12/2026

La RPC instalada `public.parking_consistency_report()` utiliza una regla antigua para `NO_ACTIVO_CON_ACCESO`: marca cualquier `qr_token` o `qr_state` de `Desasignado`, `Suspendido` o `Baja` como error, incluso cuando `qr_state = 'Revocado'`. Su `md5(pg_get_functiondef(...))` observado fue `22467b0d66c68522f0bc056f85ec5d18`.

Consulta real de solo lectura:

| Matrícula | Estado | Slot | Token QR | qr_state | Resultado |
| --- | --- | --- | --- | --- | --- |
| 1272HVX | Baja | NULL | ausente | Revocado | Correcto, sin acceso |
| 7127NNN | Desasignado | NULL | presente | Activo | Correcto, identifica pero no autoriza estacionar |

Estas dos filas son falsos positivos de la regla antigua. **No editar vehículos ni revocar QR**.

## Criterio

- Para `Desasignado`, `slot` debe ser NULL. El QR `Activo` acompañado de un token puede identificar el vehículo, pero sin slot no autoriza estacionamiento. Un estado `Revocado` sin token tampoco autoriza estacionamiento. Se señalan inconsistencias: slot retenido, QR activo sin token, QR revocado con token, o estado QR ausente.
- Para `Suspendido` y `Baja`, no debe haber slot ni token, y `qr_state` debe ser `Revocado`.
- El código `NO_ACTIVO_CON_ACCESO` se conserva para no romper consumidores. No se modifican las demás validaciones, permisos ADMIN/ROOT ni la interfaz.

## Implementación propuesta

`tools/release/proposals/f06_qr_consistency_PERMANENT_QR_INSTALL_ONLY_AFTER_APPROVAL.sql` reemplaza únicamente el predicado antiguo dentro de la definición actualmente instalada por `pg_get_functiondef`. Se toleran exclusivamente diferencias de espacios/saltos de línea: el predicado lógico antiguo debe coincidir una sola vez. Si no coincide o cambia el contrato ADMIN/ROOT/SECURITY DEFINER, **aborta** sin modificar la función. Utiliza `CREATE OR REPLACE FUNCTION` del propio texto existente: evita sobrescribir comprobaciones posteriores ajenas.

**No aplicar mediante `supabase db push` ni con reparación masiva del historial de migraciones.** Ejecutar solo tras aprobación específica de SQL y verificación previa de `tools/release/audit_consistency_permanent_qr_READONLY.sql`; gestionar el registro de la migración de manera explícita según el plan de auditoría de las 16 migraciones exclusivas de PRE.

## Pruebas necesarias antes de autorización remota

1. Ejecutar `node --test tools/preprod-tests/consistency-permanent-qr-contract.test.mjs` y CI general.
2. En base aislada, verificar que el reporte conserva solo errores reales, incluida incoherencia de slot o QR, y roles ADMIN/ROOT; CONTROL no puede consultar. No utilizar identidades de producción.
3. Ejecutar el script READONLY sobre Supabase compartido, revisar huella y número de anomalías.
4. Solicitar aprobación separada para ejecutar la migración única, nunca como efecto automático del merge.
5. Tras instalación aprobada, comprobar Revisión de datos PRE y PRO, 1272HVX y 7127NNN ausentes del diagnóstico, sin cambio en ninguno de sus registros.


**CI**: Propuesta fuera de supabase/migrations. Se prueba en PostgreSQL local 127.0.0.1:54322 mediante transacción BEGIN/ROLLBACK desde tools/release/test-consistency-qr-isolated.mjs. El merge no instala SQL remoto.


**CI corregido:** el primer intento de prueba local fue rechazado por coincidencia textual estricta. El patrón propuesto utiliza espacios flexibles pero exige un único predicado con el mismo orden y semántica. No modifica ninguna otra cláusula.
