# Activación controlada de notificaciones Resend → MailApp

**Ámbito:** Parking Comunidad / Flores de Riviera. PRE y PRO comparten la misma base y Edge Functions. **No se han activado los envíos mediante este PR**.

## Cambios mínimos para poder activar

El código anterior tenía `const OPERATIONAL_EMAILS_DISABLED = true`: ni los secretos ni el scheduler podían hacer llegar mensajes. Ahora el bloqueo se calcula de forma estricta:

```ts
const OPERATIONAL_EMAILS_DISABLED = Deno.env.get('OPERATIONAL_EMAILS_DISABLED') !== 'false';
```

Por defecto, sin variable, con valor `true` o con cualquier otro valor, el sistema sigue en `MANUAL_ONLY`. **Solo** el valor literal `false` permite evaluar el resto de barreras. Mantener `PARKING_EMAIL_DRY_RUN` distinto de `false` conserva la simulación sin entrega.

## Preflight obligatorio — solo lectura y revisión

1. Confirmar que el PR tiene frontend/DB/Deno checks en verde, fusionarlo **solo** en `supabase-poc` y desplegar exclusivamente `parking-notifications` con los interruptores desactivados:
   `supabase functions deploy parking-notifications --project-ref tefnzjvylcvffnorgzls --no-verify-jwt`.
2. Consultar nombres, no valores, de los secrets existentes. Deben verificarse `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `PARKING_APP_URL`, `PARKING_CRON_SECRET`, `PARKING_MAILAPP_WEBAPP_URL`, `PARKING_MAILAPP_BRIDGE_SECRET`, `PARKING_EMAIL_TRANSPORT`, `PARKING_EMAIL_DRY_RUN`, `OPERATIONAL_EMAILS_DISABLED` y `PARKING_OUTBOX_SEND_NOT_BEFORE`. Si alguno no existe, la configuración queda incompleta.
3. Verificar la URL real de usuario final y que `Abrir Parking Comunidad` llega a un login funcional y después al expediente correspondiente. El renderer del correo incorpora un enlace predeterminado a la raíz Pages; si PRO aún no está lista, **no activar notificaciones de vecinos**.
4. Leer únicamente metadatos de la cola (estado, fecha, evento, audiencia, destinatarios autorizados en revisión restringida, adjunto esperado): nunca reenviar históricos ni reutilizar mensajes `sent`, `sending` o pendientes previos al corte. Corregir documentos PDF/XLSX ausentes antes de notificar.
5. Confirmar que la primera prueba Resend sintética se recibió y que el respaldo MailApp dispone de un deployment con HMAC y los dos interruptores propios preparados. No probar fallback enviando a terceros sin aprobación del mensaje exacto.
6. Revisión expresa de los mensajes, audiencias ADMIN/OWNER, enlace, remitente, y adjuntos privados. Cualquier envío real requiere su aprobación independiente.

## Activación secuencial (una vez aprobada)

1. Configurar `PARKING_EMAIL_TRANSPORT=resend-with-mailapp-fallback`, remitente exacto `RESEND_FROM_EMAIL=notificaciones@parking-comunidad.cloudns.ph`, secretos válidos, y `PARKING_APP_URL` validada. Mantener todavía `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`.
2. Determinar **un nuevo corte UTC futuro** al comienzo del envío, en formato `YYYY-MM-DDTHH:mm:ss.sssZ`; guardar en `PARKING_OUTBOX_SEND_NOT_BEFORE`. Dejar sin enviar toda fila creada antes de ese instante. No modificar la cola para forzar filas antiguas.
3. Con las credenciales y destinatarios ya revisados, establecer `PARKING_EMAIL_DRY_RUN=false` y en último lugar `OPERATIONAL_EMAILS_DISABLED=false`. Este paso cambia el backend **compartido** y requiere aprobación del administrador.
4. Activar exactamente **un scheduler**. Usar Supabase Dashboard → Integrations → Cron → Create job, cada 15 minutos, Edge Function/HTTP POST `https://tefnzjvylcvffnorgzls.supabase.co/functions/v1/parking-notifications` con cuerpo `{"action":"tick"}` y cabecera privada `x-parking-cron-secret` tomada de Supabase Vault (no literal en SQL almacenado). Si el Dashboard no ofrece cabeceras seguras, diseñar una invocación por `pg_net` + `pg_cron` con lectura de Vault. No habilitar GitHub Actions y Supabase Cron simultáneamente.
5. Después del primer evento nuevo, comprobar `parking_notification_outbox` (nuevo `sent_at`, ID de proveedor, destinatario y ausencia de duplicados), el registro del proveedor, el buzón y los adjuntos. Que Resend acepte el mensaje no prueba entrega al buzón.
6. Supervisar los casos 401/403/429 para el respaldo MailApp y los errores ambiguos para conciliación manual. Nunca reenviar automáticamente tras timeout o 5xx.

## Parada inmediata

Cambiar `OPERATIONAL_EMAILS_DISABLED=true` en Supabase Secrets y deshabilitar el job de Cron. No borrar ni reiniciar la cola. Verificar mediante prueba controlada que `tick` devuelve `outbox.mode='MANUAL_ONLY'`.

## Nota

- El PR no contiene secretos, migraciones, cambios en `main`, envíos, ni trabajos programados.
- `Olvidé mi contraseña` (Supabase Auth) continúa independiente.
- Las pruebas offline garantizan condiciones de código, **no** verifican qué secrets están realmente cargados ni qué versión de la Edge Function está desplegada.
