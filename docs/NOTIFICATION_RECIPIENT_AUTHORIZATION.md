# Validación previa a activar notificaciones — identidad y destinatarios

## Alcance

Se revisaron los triggers de `parking_notification_outbox` y la Edge Function `parking-notifications` a partir de `supabase-poc`.

Los triggers generan el evento para los ADMIN activos de la comunidad; para cierres de incidencia y resolución de solicitudes, congelan el usuario responsable original. El índice `unique(community_id,event_type,entity_id,recipient_email)` evita duplicados exactos por dirección y evento. Se comprobó en la auditoría histórica de 2026-12-07 una distribución de 2 ADMIN + 1 OWNER en 11 cierres, y un total de 145 pending + 139 obsolete (0 sent, 0 intentos en esa consulta).

## Hallazgo y corrección

El procesador comprobaba perfiles activos y membresías, pero permitía que un registro sin `recipient_user_id` omitiera la autorización y tampoco comprobaba si la dirección de la cola seguía perteneciendo a ese perfil. Además, para OWNER no exigía el rol `PROPIETARIO`.

El cambio propone **fail closed** antes de construir el cuerpo o descargar el adjunto:

- Destinatario con `recipient_user_id` no nulo, perfil activo y membresía activa en la comunidad.
- Email registrado en la cola coincidente (normalizado) con el email actual del perfil.
- `recipient_kind=ADMIN` exige rol `ADMIN`; `OWNER` exige rol `PROPIETARIO`.
- Destinatario inexistente, baja, cambio de correo, pérdida de rol o tipo desconocido => fallo registrado para revisión. No se envía al correo antiguo.
- La comprobación de permisos de lectura del PDF oficial sigue siendo independiente de este filtro de notificación. La política de destinatario congelado no se modifica.

## Seguridad y límites

- `OPERATIONAL_EMAILS_DISABLED = true` sigue vigente. La cuarentena histórica del PR #55 permanece sin cambios. No configurar `PARKING_OUTBOX_SEND_NOT_BEFORE`.
- Las pruebas son offline; **no** envían emails, ejecutan SQL, interactúan con Storage, crean registros reales ni prueban una entrega.
- La nueva verificación se ejecutaría **solo cuando se autorizara una activación posterior**, porque el kill switch retorna `MANUAL_ONLY` antes de leer la cola.
- La función aún genera notificaciones `pending` al crear/cerrar expedientes, pero este PR no cambia los triggers ni la cola.
- Revisar con especial cuidado el caso de cuentas que tengan simultáneamente roles ADMIN/PROPIETARIO y la gestión de cambios legítimos de email; exigir coincidir con perfil es intencional para evitar enviar a direcciones desactualizadas.
- No hacer merge ni desplegar sin revisar y comprobar las pruebas de CI; PRE/PRO comparten proyecto Supabase.
