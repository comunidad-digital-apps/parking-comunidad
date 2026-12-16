> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Diagnóstico remoto seguro Supabase → Apps Script @201

Este cambio añade `action: "diagnose-mailapp"` a `parking-notifications`. **No habilita el envío real.**

## Garantías verificadas por diseño

- Exige una clave de administración **independiente** de HMAC: `PARKING_MAILAPP_DIAGNOSTIC_SECRET` (mínimo 32 caracteres). No usar ni exponer `PARKING_MAILAPP_BRIDGE_SECRET` al cliente.
- Verifica `OPERATIONAL_EMAILS_DISABLED=true`; si se modifica el interruptor de compilación, el diagnóstico se niega.
- Firma mediante el mismo `makeSignedMailAppRequest` de la aplicación.
- Invoca exclusivamente el deployment `PARKING_MAILAPP_WEBAPP_URL` bajo `script.google.com/macros/s/.../exec`.
- El destinatario **siempre es** `not-an-email`, inválido por formato, y no puede superar `parkingMailAppValidate_` de Apps Script ni alcanzar `MailApp.sendEmail`, con independencia del allowlist o de los interruptores del proyecto.
- Espera exactamente `{status:400,ok:false,error:"Invalid recipient"}`, después de HMAC y antes del envío.
- No consulta ni modifica `parking_notification_outbox`, informes, Storage ni tablas. Único efecto remoto posible: marca anti-replay del nonce en caché Apps Script.
- Devuelve solo indicadores booleanos y `mode: "MANUAL_ONLY"`, no devuelve claves ni emails.
- No modificar ni reactivar notificaciones históricas.

## Preparación autorizada de la comprobación

Después de revisar el PR y aprobar explícitamente el despliegue en el proyecto compartido Supabase:

1. Crear una clave de diagnóstico **diferente** a la de HMAC, con `python3 -c 'import secrets; print(secrets.token_urlsafe(48))'` (guardar localmente, nunca enviarla al chat ni registrarla).
2. Configurar únicamente `PARKING_MAILAPP_DIAGNOSTIC_SECRET` con `supabase secrets set`, desde terminal autenticada, sin exponerla en historial (usar lectura de un archivo restringido).
3. Desplegar únicamente `supabase/functions/parking-notifications` con bloqueos verificados.
4. Invocar `POST https://tefnzjvylcvffnorgzls.supabase.co/functions/v1/parking-notifications`, JSON `{"action":"diagnose-mailapp"}`, cabecera `x-parking-diagnostic-secret` y la cabecera de acceso Supabase requerida por la configuración actual del gateway. Si la función exige JWT a nivel gateway, usar un JWT de prueba válido de un administrador; nunca el `service_role` desde el navegador.
5. Se espera `{ok:true,endpointReachable:true,signatureVerified:true,invalidRecipientRejected:true,mailSent:false,mode:"MANUAL_ONLY"}`.
6. Eliminar el archivo temporal de pruebas `MailBridgeSetup.gs` de HEAD tras conservar copia local; jamás actualizar deployments históricos @199/@200 ni @201 sin revisión.

**Advertencia:** aunque este diagnóstico no envía, el despliegue de la Edge Function sobre `tefnzjvylcvffnorgzls` impacta PRE y PRO. No hacer el merge o deploy sin CI y aprobación.

## Pruebas offline

`node --test tools/preprod-tests/apps-script-supabase-remote-diagnostic.test.mjs`

Valida HMAC real, destinatario inválido, respuesta exacta, fallo seguro, URL permitida y ausencia de accesos al outbox dentro del nuevo handler.
