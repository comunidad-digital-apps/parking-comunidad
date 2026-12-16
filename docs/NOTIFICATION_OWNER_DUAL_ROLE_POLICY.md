# Política de destinatarios: propietario y doble rol (PR #59)

## Decisión funcional

Por cada combinación `(community_id, event_type, entity_id, recipient_email)` existe como máximo un aviso. En los eventos de cierre y resolución, el destinatario con rol `ADMIN` tiene prioridad sobre `OWNER` **si el correo es el mismo**.

- ADMIN activo: se genera una sola fila `recipient_kind=ADMIN` para ese correo y evento.
- PROPIETARIO activo sin coincidencia ADMIN: se genera una fila `recipient_kind=OWNER` únicamente en `incident.closed` o `request.resolved`, usando el responsable congelado por el expediente.
- ADMIN + PROPIETARIO con el mismo correo: una fila de audiencia ADMIN; no se añade OWNER.
- Usuario con membresía activa pero sin `PROPIETARIO`: no se genera OWNER.
- Cuenta o membresía inactiva, dirección inválida, comunidad distinta: se excluyen.

No se modifican los cuerpos de mensajes, los adjuntos, el nombre de la audiencia, los registros históricos ni la política de entregas.

## Implementación

Nueva migración `supabase/migrations/20261207210000_notification_owner_role_dual_audience.sql`: sustituye solo `private.parking_queue_notification` conservando su firma, privilegios y `search_path` fijo. Inserta ADMIN antes que OWNER y exige `'PROPIETARIO'=any(cm.roles)` para OWNER. La restricción `unique(community_id,event_type,entity_id,recipient_email)` existente mantiene la deduplicación y la prioridad por correo.

Prueba nueva `supabase/tests/011_notification_owner_role_dual_audience.sql` con 19 aserciones pgTAP, transacción y rollback, en base de datos **local aislada**. Incluye creación/cierre de incidencia, creación/resolución de solicitud, dos ADMIN, doble rol, CONTROL sin rol de propietario, propietario normal, revocación del rol, comunidad ajena, reintentos y seguridad del outbox.

## Precauciones

1. **No aplicar la migración en el SQL Editor de PRE/PRO todavía.** PRE y PRO comparten base Supabase. Requiere revisión y autorización separadas tras CI verde y copia/rollback SQL validado.
2. **No desplegar ninguna Edge Function** como parte del PR; este cambio es únicamente del trigger en PostgreSQL.
3. En cuentas distintas que comparten un mismo correo, el esquema actual también usa el correo como clave única. Esta decisión cubre la deduplicación por dirección y la prioridad ADMIN, pero no resuelve la atribución entre identidades duplicadas; auditar esas situaciones antes de activar envíos.
4. Si el mismo usuario cambia de rol **después** de encolarse el aviso, el worker de PR #57 volverá a comprobar identidad, email y rol antes de intentar enviar. No se reprocesa el histórico.
5. Los PDF y la prueba de entrega real siguen siendo gates independientes.
6. Mantener `OPERATIONAL_EMAILS_DISABLED=true`, `MANUAL_ONLY` y la cuarentena histórica; no configurar `PARKING_OUTBOX_SEND_NOT_BEFORE` ni activar Gmail/MailApp.

## Criterios de aprobación

- Jobs frontend/Deno y base de datos aislada completados correctamente.
- 19 aserciones nuevas + regresiones anteriores en verde.
- Sin cambios en los mensajes ya pendientes, ni envíos, ni SQL real.
- Decisión de audiencia ADMIN en doble rol revisada por el responsable funcional.
