# Aislamiento no destructivo del histórico de notificaciones

## Estado al 7 de diciembre de 2026

Auditoría SQL del proyecto Supabase compartido PRE/PRO: 112 pendientes inicialmente, 139 obsoletas, 0 intentos. Cuatro notificaciones `incident.created` huérfanas. Además se cerraron administrativamente 11 incidencias «QR no presentado» tras escaneo autorizado; se generaron 33 notificaciones de cierre pendientes (2 ADMIN y 1 OWNER por expediente), con PDF de administración y propietario presentes en Storage. **Las cifras son instantáneas y no una lectura en vivo; la cola puede crecer.**

## Política

- No enviar automáticamente ningún mensaje generado antes de la activación del sistema, aunque siga `pending`, `failed` o `sending`.
- Conservar cada fila y su trazabilidad para revisión posterior; **no** borrar, archivar, marcar como `sent` ni mutar la cola histórica mediante este PR.
- El procesamiento debe exigir explícitamente `PARKING_OUTBOX_SEND_NOT_BEFORE`, en UTC canónico con milisegundos, p.ej. `2026-12-10T12:00:00.000Z`. No lo configurar ahora. Elegir el instante **al activar** el servicio, después de resolver todos los gates y obtener autorización.
- Si falta, es incorrecto o imposible, el procesador devuelve `HISTORICAL_ISOLATION_NOT_CONFIGURED` sin leer ni modificar la cola ni enviar correos. La consulta limita `created_at >= cutoff`, el filtro local vuelve a verificarlo y el claim transaccional exige la misma condición.
- `OPERATIONAL_EMAILS_DISABLED = true` **permanece intacto** y tiene prioridad: todo procesamiento continúa en `MANUAL_ONLY`. Las variables MailApp en Apps Script permanecen `false`.
- Aislar el histórico evita comunicaciones atrasadas; **no** garantiza validación funcional de cada destinatario ni que todas las notificaciones futuras sean correctas.

## Gates para una futura autorización independiente

1. Verificar versión real desplegada de `parking-notifications`, porque PRE/PRO comparten proyecto Supabase y el repositorio no determina por sí solo el código ejecutado.
2. Confirmar política de destinatarios, permisos, ausencia de envíos duplicados, PDF privado y redacción de cada mensaje.
3. Probar sin envío real con cuentas E2E y sin procesar la cola histórica.
4. Si se autoriza el lanzamiento, fijar un cutoff futuro/actual que deje fuera toda la cola anterior y controlar de nuevo `OPERATIONAL_EMAILS_DISABLED`; no hacerlo en este PR.
5. Conservar como candidatos a conciliación manual los 4 huérfanos y los 33 pendientes de los cierres por escaneo; no activar envíos retroactivos.
6. Garantizar que el transporte real elegido (Gmail API o MailApp) mantiene sus gates propios. La política no sustituye un kill switch independiente por transporte.

## Alcance técnico de este PR

Solo `supabase/functions/parking-notifications/index.ts`, test offline y `package.json` para incluirlo en `npm test`, más esta documentación. No incorpora SQL ni despliega Edge Functions; no cambia triggers, RLS, Storage, frontend o Google Apps Script. No se autoriza merge o activación con este PR.
