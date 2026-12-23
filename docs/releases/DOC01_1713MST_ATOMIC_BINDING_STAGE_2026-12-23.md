# DOC-01 — Borrador de RPC transaccional 1713MST (NO INSTALAR)

PR posterior al #282, que añadió una lógica de copia exacta exclusivamente en pruebas aisladas. Aquí se define **un borrador SQL transaccional**, guardado fuera de `supabase/migrations`, bajo `tools/doc01/STAGED_NOT_FOR_MIGRATIONS_1713mst_atomic_binding.sql`.

**No se instala ni se ejecuta en PRE/PRO por fusionar el PR.** El archivo está envuelto en `BEGIN`/`ROLLBACK` como defensa adicional ante una ejecución accidental. No hay CLI, Edge handler ni migración que lo invoquen.

## Contrato propuesto
- Solo el expediente `bfbabee0-8795-410b-b934-af9264896cf3` y despacho `b55f9540-50a6-4278-89b1-ce69739b6164`.
- Acceso exclusivamente `service_role`; ROOT autorizará explícitamente la operación en una capa externa aún por implementar. **Tener service_role no es prueba de revisión independiente**, así que se exige además evidencia en los parámetros, que será contrastada por el futuro adaptador.
- Bloqueo de filas de incidencia y despacho, estado `Cerrada`/`sent`/`approved`/`live`, coincidencia de fecha y snapshot sellado, un único despacho, exclusión F11.4.
- Comprueba que existen los objetos en Storage con la longitud esperada, pero **NO puede comprobar el hash de los bytes a través de SQL**. El adaptador aislado deberá verificar SHA256 remoto y lectura posterior *antes* del RPC.
- Actualiza únicamente `parking_notification_dispatch.attachment_path`. Inserta `audit_log` en la misma transacción; si la auditoría falla, PostgreSQL revierte el enlace.
- Reintentos con enlace ya establecido al mismo archivo son idempotentes (sin segundo evento de auditoría).
- No altera `state`, `release_state`, `attempts`, `sent_at`, snapshots, puntos, correo ni PDF canónico.

## Riesgos y revisiones pendientes
1. Probar este borrador en PostgreSQL **aislado** y validar tipos de columnas/roles; los tests añadidos son estructurales, no ejecutan el RPC en PostgreSQL.
2. Una operación Store+DB **no es una única transacción distribuida**. Si Storage se crea pero falla la transacción, queda un objeto inmutable huérfano. El flujo diseñado lo detecta y la reejecución puede reconocer bytes idénticos, sin borrar ni sobrescribir.
3. Auditar permisos de ejecución y políticas del bucket, especialmente si el actor externo suministra un SHA falsificado. El adaptador debe ser service-role protegido; no se añadirá endpoint público sin revisión.
4. Vincular un PDF a un correo previamente enviado puede mejorar la trazabilidad interna pero no modifica el adjunto histórico del correo ya enviado. No declarar retroactivamente que el mensaje contenía ese PDF.
5. Tras pruebas aisladas y revisión de seguridad, crear **un PR nuevo** con instalación controlada y un procedimiento de operación puntual que requiera autorización específica de ejecución. **No realizar la instalación ni la reparación automáticamente**.

## Evidencia existente
ROOT confirmó misma huella SHA256 para PDF descargado y objeto canónico en Storage, longitud 533.548 bytes, foto sellada válida, snapshot íntegro y `METADATA_ONLY_MATCH`. El objeto de evento no existe y el enlace está vacío.

Este PR solo incorpora material preparatorio para revisión. No instala nada en Supabase.
