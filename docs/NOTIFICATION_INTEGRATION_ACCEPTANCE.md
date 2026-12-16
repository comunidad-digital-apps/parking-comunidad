# Prueba integral aislada — cola de notificaciones

**Ámbito:** cuatro eventos (`incident.created`, `incident.closed`, `request.created`, `request.resolved`) en Supabase **local**. No usar en SQL Editor de PRE/PRO.

## Cobertura añadida

El archivo `supabase/tests/010_notifications_acceptance.sql` ejecuta **24 aserciones pgTAP**. Cada prueba se realiza dentro de una transacción con `ROLLBACK`; utiliza correos `example.invalid` y UUID ficticios.

- Dos ADMIN activos de la comunidad reciben cada evento; un ADMIN inactivo y uno de otra comunidad no reciben.
- No se envían avisos de creación a OWNER.
- En cierre y resolución, OWNER corresponde al responsable congelado del evento, no al responsable actual tras reasignar la vivienda.
- Una modificación posterior no duplica el evento de cierre/resolución.
- Simulación de la vinculación a la ruta privada `informe-oficial.pdf` en la cola y comprobación de bucket privado. **No se genera ni verifica un archivo PDF real**.
- RLS/privilegios del outbox y estados `pending`, sin intentos ni `sent`.

La validación de usuario activo, dirección actual y rol al momento del envío se cubre en `tools/preprod-tests/outbox-recipient-authorization.test.mjs`, incorporado por PR #57. El bloqueo histórico se cubre en `outbox-historical-isolation.test.mjs`. Las verificaciones Gmail y DRY_RUN están en `weekly-gmail-local.test.mjs`.

## Ejecutar (solo Supabase local)

```bash
supabase start
supabase test db
```

El workflow `Parking housing and notifications - isolated validation` ejecuta ambos comandos con una base aislada para los PR hacia `supabase-poc`.

## Riesgos y límites observados

1. **OWNER sin rol activo:** el trigger `private.parking_queue_notification` exige membresía activa, pero *no* el rol `PROPIETARIO` para crear un registro OWNER. El worker del PR #57 sí rechaza OWNER sin ese rol antes de intentar enviar; puede quedar una notificación en cola fallida si se autorizan envíos. Corregir el origen mediante futura migración revisada, sin ejecutar SQL en producción ahora.
2. **Identidad dual:** la unicidad por `(community_id,event_type,entity_id,recipient_email)` suprime un registro si la misma dirección participa como ADMIN y OWNER. Requiere decisión explícita de producto sobre prioridad y audiencia; no se cambia en este PR.
3. **PDF:** se verifica *ruta* y bucket privado, no la existencia real ni la integridad del objeto ni su segregación por destinatario. La validación funcional previa de PDFs es solo una muestra y debe complementarse con pruebas autenticadas.
4. **No es una prueba de entrega:** no se llama a Gmail ni a MailApp; `OPERATIONAL_EMAILS_DISABLED=true`, los guardarraíles del PR #55 y `MANUAL_ONLY` deben permanecer activados. `PARKING_OUTBOX_SEND_NOT_BEFORE` sigue sin configurarse.
5. **No sustituye revisión de scripts externos:** Apps Script y back-ups siguen fuera del alcance de este PR. PRE y PRO comparten una base Supabase real.

## Criterios de aceptación

1. CI aislado de frontend, pruebas pgTAP y Deno en verde.
2. Ningún cambio de lógica productiva, migración, Edge Function, datos reales o envío.
3. No hacer merge hasta revisar el CI. Si aparece un fallo, corregir la causa concreta sin desactivar aserciones ni flexibilizar permisos.
