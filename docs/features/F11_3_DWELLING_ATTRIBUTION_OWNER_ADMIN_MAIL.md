# F11.3 — Correo al identificar vivienda en incidencia (22/12/2026)

## Regla funcional acordada

Al asignar manualmente por primera vez una vivienda a una incidencia originalmente sin vivienda, sea **Abierta o Cerrada**, el sistema prepara otra notificación con **exactamente la misma plantilla Resend `incident-notification`** de *Nueva incidencia registrada*.

- **Para:** el PROPIETARIO actual activo de la vivienda atribuida.
- **CC:** el ADMIN designado y activo mediante `PARKING_GROUPED_ADMIN_EMAIL`.
- Si ambos tienen el mismo correo, una sola entrega. No enviar a todo el grupo ADMIN.
- Aunque ADMIN ya recibiera el correo original, este aviso es independiente y debe volver a recibirlo.
- Campos: matrícula, tipo, vivienda actualmente asociada, **fecha/hora originales de creación**, fotografía inicial original y enlace autenticado al detalle.
- La vivienda se identifica **ahora**; no se reescribe el propietario histórico, la puntuación, el estado, el cierre o ningún PDF.
- No se crea plantilla nueva. No se genera ni reconstruye ningún PDF a partir de datos mutables.

## Contrato de datos

`incident.dwelling_assigned` es un evento distinto de `incident.created`, con su propia identidad durable en `parking_notification_dispatch` y la restricción UNIQUE existente `(community_id,event_type,entity_id)`. Es idempotente frente a reintentos y no modifica los despachos anteriores.

El trigger se limita a `NULL → UUID` con `dwelling_attributed_manually=true`. Captura matrícula, tipo, vivienda, usuario propietario, fecha original, fecha de atribución y foto original en `event_snapshot`. La actualización F11.1 y el alta del evento forman una sola transacción; no hay backfill histórico ni envío SQL.

Si no hay propietario activo, la notificación queda **held**, no se envía únicamente a ADMIN; la vinculación sí queda registrada y auditada.

## Revalidación antes de entregar

Antes de solicitar la entrega al proveedor, el worker comprueba el rol y perfil activos del propietario, que la vivienda siga asociada al mismo propietario, que la incidencia conserve la matrícula/tipo/foto y que no esté absorbida. Si algo cambia, el despacho se retira sin reutilizar el destinatario previo ni enviar sólo al ADMIN. La foto se verifica contra su fecha de origen, no contra la fecha de vinculación.

Conserva las barreras existentes: `OPERATIONAL_EMAILS_DISABLED`, `PARKING_GROUPED_EMAIL_ENABLED`, `PARKING_EMAIL_DRY_RUN`, separación histórica por fecha, cuota Resend y locks/idempotencia.

**Interruptor adicional, OFF por defecto:** `PARKING_INCIDENT_DWELLING_ASSIGNED_EMAIL_ENABLED=true`. La selección automática y la liberación manual de este evento requieren ese interruptor. No modificarlo durante el PR.

## Orden de puesta en producción: requiere aprobaciones posteriores

1. Revisar PR y CI aislado (pgTAP + Deno + Node). No confundir código fusionado con Supabase aplicado.
2. Acordar ventana: PRE/PRO comparten Supabase y Edge. Revisar las migraciones ya aplicadas antes de ejecutar **sólo** `20261222231500_f11_3_incident_dwelling_assigned_notification.sql`.
3. Desplegar worker Edge compatible con el nuevo tipo, sin cambiar otros secretos.
4. Prueba dry-run y validación de un evento exacto (sin envío) con propietario y ADMIN designado.
5. Con autorización expresa para envío real: liberar piloto con el interruptor dedicado y verificar un único correo al propietario con CC a ADMIN, éxito de Resend vs entrega efectiva, y ausencia de duplicados.
6. Comprobar incidencia **cerrada**, actividad/autoría, puntos, PDF y la ausencia de reenvío del `incident.created`.
7. Solo después, permitir envío automático de nuevos eventos. No enviar históricos ni ejecutar backfills indiscriminados.

## Fuera de alcance

F10 cierre y regularización; F11.2 reparaciones y expedientes; F07 auto-cierre; PDFs reconstruidos; otra plantilla; envío por cambiar vivienda ya atribuida; envío indiscriminado a admins.

## F11.3: carril automático independiente, futuro solamente

El nuevo carril usa `PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_ENABLED=true` (OFF por defecto) y `PARKING_INCIDENT_DWELLING_ASSIGNED_AUTO_NOT_BEFORE` (UTC `YYYY-MM-DDTHH:mm:ss.sssZ`). Exige también `PARKING_INCIDENT_DWELLING_ASSIGNED_EMAIL_ENABLED=true` y los gates globales. Solo consulta `incident.dwelling_assigned` con **created_at y event_at posteriores al corte**, nunca `incident.created`, `incident.closed`, solicitudes ni `weekly.report`. Mantener `PARKING_GROUPED_NEW_EVENTS_ENABLED=false` para dejar desactivada la vía general. Cron devuelve `dwellingAssignedAuto` separado de `outbox`; preflight ROOT expone los switches sin valores de secretos.

Activar únicamente tras fusionar/validar CI, desplegar Edge y escoger un corte posterior a las seis notificaciones del 22/12 aceptadas por Resend. Con dry-run habilitado verificar la selección en el siguiente tick; después, autorizar producción tras revisar gates restantes y una nueva atribución piloto. No reenviar los seis ni alterar los otros 21 despachos. Para el envío futuro, mantener el carril dedicado activo y retirar la allowlist manual excepcional.
