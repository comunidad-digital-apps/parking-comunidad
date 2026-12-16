# Notificaciones: Resend principal, Apps Script respaldo

**Política acordada:** se intenta Resend primero. Apps Script (MailApp) se utiliza **solo** si Resend devuelve un rechazo HTTP explícito con respuesta JSON reconocible de tipo 401, 403 o 429. No se envían dos mensajes en paralelo.

### Casos

| Resultado Resend | Acción |
|---|---|
| Aceptación API con ID válido | Registrar `resend-accepted:<id>`. No llamar a MailApp. |
| Rechazo explícito 401 / 403 / 429 con JSON `name` válido | Un único intento a Apps Script, con el mismo ID, destinatario, evento y adjuntos. |
| Timeout, caída de red, respuesta 5xx, 409, rechazo 422, JSON inválido o aceptación sin ID | **No** llamar a MailApp. Bloquear el outbox para conciliación manual. |
| Fallo o respuesta ambigua de Apps Script | Bloquear para conciliación manual; nunca reintentar automáticamente ni volver a Resend. |

Estos límites son deliberados: un fallo técnico **no garantiza** que Resend no haya aceptado el mensaje. Enviar por otro proveedor ante una respuesta ambigua podría duplicar notificaciones.

### Garantías y configuración

- `OPERATIONAL_EMAILS_DISABLED=true` sigue vigente; **el PR no envía correos**.
- `PARKING_EMAIL_TRANSPORT=resend-with-mailapp-fallback` será requisito adicional de activación tras aprobación separada.
- **Resend:** `RESEND_API_KEY` y `RESEND_FROM_EMAIL=notificaciones@parking-comunidad.cloudns.ph`. Clave solo en Supabase Secrets.
- **Apps Script:** `PARKING_MAILAPP_WEBAPP_URL` del deployment probado @201 y `PARKING_MAILAPP_BRIDGE_SECRET` existente; las propiedades GAS `PARKING_MAILAPP_ENABLED` y `PARKING_MAILAPP_LIVE_ENABLED` deben seguir en `false` hasta autorizar por separado una prueba real de reserva.
- Conservar **solo un modo de envío**: la Edge Function controla la prioridad y llama a lo sumo a un transportador aceptado. No añadir triggers de Apps Script, Gmail u otros workers.
- El outbox mantiene autorización ADMIN/OWNER, límites de adjuntos, misma copia PDF para ambos, Excel semanal y cuarentena de filas anteriores a `PARKING_OUTBOX_SEND_NOT_BEFORE`.
- La firma HMAC del backup usa JSON ASCII canónico; el parser de Apps Script reconstruye exactamente los textos Unicode.
- La ventana de idempotencia de Resend no sustituye al bloqueo persistente de las filas de outbox. Toda excepción tras iniciar el envío se retiene como fallo de revisión manual.

### Reparación CI Pages

El workflow `Deploy Parking Comunidad` ejecuta **todos** los `tools/preprod-tests/*.mjs`. Su `operational-email-disabled.mjs` seguía exigiendo una función Gmail anterior, pese a que el PR #73 había cambiado el transporte. El test actualizado comprueba el bloqueo `MANUAL_ONLY` y la selección única del orquestador con prioridad Resend. El flujo no modifica la publicación PROD desde `main`.

### Prohibiciones de este PR

No configurar nuevos secretos ni cambiar los actuales, no migraciones, no `tick`, no activar el outbox ni enviar correos, no crear despliegues Apps Script. PRE y PRO comparten la misma instancia Supabase: no desplegar hasta CI verde, revisión y autorización.

Pruebas offline: `node --test tools/preprod-tests/resend-mailapp-failover.test.mjs tools/preprod-tests/resend-operational-transport.test.mjs`.
