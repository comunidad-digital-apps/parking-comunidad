> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Política temporal de correo — QR Parking Comunidad

Estado solicitado: **todos los correos operativos desactivados**. La única excepción es **«Olvidé mi contraseña»**, gestionada por Supabase Auth.

- Notificaciones de incidencias y solicitudes: NO se envían.
- Informes semanales por email: NO se envían. La generación/descarga de informes puede seguir disponible.
- La función `processOutbox` devuelve `mode:'MANUAL_ONLY'` sin reclamar ni consumir pendientes.
- `sendViaGmailApi` está bloqueado por defensa adicional, independientemente de `PARKING_EMAIL_DRY_RUN` y de los secretos OAuth.
- No se borran registros ni se vacía `parking_notification_outbox`. Al reactivar envíos en el futuro, hay que revisar y depurar los pendientes históricos para evitar envíos atrasados.
- Supabase Auth `resetPasswordForEmail` permanece intacto. Su entrega depende de la configuración SMTP/servicio de correo de Supabase Auth, que debe verificarse por separado.
- Este cambio afecta a la Edge Function solamente **después de desplegarla** en Supabase. Fusionar frontend o rama GitHub no garantiza que la función remota esté actualizada.
- El trabajo del índice de cumplimiento v2 permanece en PR #10 sin cambios.

## Comprobación segura posterior al despliegue de la Edge Function

1. Solicitar procesamiento de outbox con el método habitual autorizado; debe responder `sent:0`, `failed:0`, `mode:'MANUAL_ONLY'`.
2. Confirmar que no hay correos enviados por Gmail API ni nuevos `sent_at` atribuibles al procesamiento.
3. Ejecutar «Olvidé mi contraseña» con una cuenta de prueba y verificar el correo real. **No bloquear Supabase Auth ni modificar su configuración de email.**
