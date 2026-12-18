# Botón de acceso en los correos Resend

Se ha incorporado un botón destacado **«Abrir Parking Comunidad»** en los mensajes HTML de incidencias, solicitudes y resumen semanal. Usa los colores institucionales: fondo verde oscuro, texto blanco, espaciado generoso y marcado compatible con lectores de correo que soportan tablas.

- **Destino general previsto:** `https://comunidad-digital-apps.github.io/parking-comunidad/` (ruta derivada del repositorio y de la estructura de despliegue de Pages; comprobar su accesibilidad con el equipo antes de activar envíos automáticos).
- **Destino contextual:** si Supabase incluye una URL segura a una incidencia o solicitud, el botón abre ese expediente, que seguirá requiriendo inicio de sesión.
- **Enlace inseguro o inválido:** se rechaza; el mensaje enlaza únicamente al acceso general, sin parámetros externos.
- **Versión de texto:** incorpora igualmente `Abrir Parking Comunidad: ...`.
- **Mensajes de prueba:** su plantilla incorpora el botón a partir de este cambio. El correo que ya se recibió no puede modificarse retroactivamente.

No cambia destinatarios, asunto, adjuntos PDF/Excel, idempotencia, lógica de respaldo Apps Script, secretos ni el bloqueo de correos `OPERATIONAL_EMAILS_DISABLED=true`. No se envían correos desde CI.

Validar con `node --test tools/preprod-tests/resend-operational-transport.test.mjs`, y comprobar el botón en Gmail/Apple Mail antes de la activación del sistema.
