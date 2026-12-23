# F06-QR-02 — Suspendido sin QR no significa acceso

> **ESTADO VERIFICADO — 23/12/2026 (posterior al diseño de este documento).** PR #292 fusionado en `supabase-poc` y Pages PRE desplegado; frontend/DB aislada y prueba SQL con rollback superadas. El operador autorizó y ejecutó separadamente la modificación de `public.parking_consistency_report()` en Supabase compartido. Huella posterior MD5 `96c925f1ab9d824d0f60b1b4b471e121`; comparación antigua `IS DISTINCT FROM 'Revocado'` ausente en la regla de suspendidos, criterio QR activo presente. Auditoría de datos reales: **0 filas**; 10/10 casos simulados correctos; captura PRE: **0 errores, 0 inconsistencias, 0 detectados**. La validación visual independiente de PRO y acceso de CONTROL/PROPIETARIO siguen pendientes. No volver a aplicar el SQL, no editar vehículos.

**Estado histórico al crear PR #292:** propuesta SQL entonces NO instalada. Dirigida a `supabase-poc` y revisada en CI aislado; PRE y PRO comparten la misma base de datos. Se necesita aprobación remota separada.

## Evidencia de producción, 23/12/2026

La RPC `public.parking_consistency_report()` ya contiene la corrección F06-QR-01, con huella MD5 comunicada: `c27d2ddc258d58cc8be679fa9adace51`.

Tres avisos restantes de `NO_ACTIVO_CON_ACCESO`:

| Matrícula | Tipo | Estado | Slot | Token QR | qr_state |
| --- | --- | --- | --- | --- | --- |
| 0033HGC | Particular | Suspendido | NULL | ausente | NULL |
| 5786JNL | Particular | Suspendido | NULL | ausente | NULL |
| 8459HLR | Moto | Suspendido | NULL | ausente | NULL |

El estado NULL indica ausencia de QR; no supone un QR activo. Las motos no usan QR. No modificar vehículos ni cambiar arbitrariamente `qr_state` a Revocado.

## Cambio mínimo

En el bloque Suspendido/Baja de `NO_ACTIVO_CON_ACCESO`, sustituir únicamente:
`qr_state IS DISTINCT FROM 'Revocado'` → `qr_state = 'Activo'`.

Se siguen señalando los slots y tokens conservados (en cualquier estado Suspendido/Baja), así como los QR expresamente Activo. Los desasignados, las motos, los otros controles y permisos de la RPC permanecen intactos.

El archivo de instalación propuesto `tools/release/proposals/f06_qr02_null_qr_suspended_INSTALL_ONLY_AFTER_APPROVAL.sql` está deliberadamente fuera de `supabase/migrations` y exige una coincidencia única del predicado previo, y las validaciones ADMIN/ROOT/SECURITY DEFINER. Ejecutar SQL remoto solo con autorización específica.

**Rollback/CI:** `tools/release/test-f06-qr02-isolated.mjs` prepara ambos parches en el PostgreSQL aislado de CI y termina en `ROLLBACK`. La revisión real posterior debe verificar los cinco casos, lectura ADMIN/ROOT y la ausencia de cambios en registros de vehículos.

## Preflight

`tools/release/audit_f06_qr02_suspended_null_READONLY.sql` es solo lectura y no muestra tokens. Antes de ejecutar la propuesta en producción, comprobar que la huella y definición siguen siendo las esperadas. Preservar el texto de `pg_get_functiondef` y revisar el cambio exacto. No usar `supabase db push`.
