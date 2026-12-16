> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Prueba REAL controlada de Gmail — preparación para aprobación, NO envío

## Objetivo del PR #66

Se añade una utilidad de terminal **separada** de la Edge Function, de Supabase, del outbox, del almacenamiento privado y de `tick`. Solo usa **datos ficticios** del PR #64 y los cuatro eventos reales de formato. Para incidencias cerradas adjunta un PDF ficticio válido con texto visible «PRUEBA CONTROLADA - DATOS FICTICIOS», **el mismo contenido binario** cuando se selecciona ADMIN u OWNER. No utiliza los informes reales de vecinos ni los dos PDFs descargados para revisión funcional.

La utilidad implementa **dos acciones independientes**:

1. `prepare` crea localmente un documento de aprobación privado con destinatario único, evento, audiencia, asunto, cuerpo y adjunto exacto. **No realiza peticiones de red**. Imprime el ID y el SHA-256 completo de la aprobación. Caduca en 20 minutos.
2. `send` (NO USAR todavía) solo puede intentar **un correo** si coinciden: ID de revisión, SHA-256 sin alteraciones, dirección del destinatario en una allowlist explícita de **una sola dirección**, texto de confirmación exacto, variable de habilitación exacta y contenido ficticio válido y vigente. La autorización del envío debe proporcionarse por separado después de revisar destinatario, asunto, cuerpo y adjunto. Usa Gmail OAuth2 local solo para ese envío, **no** el worker ni la cola.

Antes de realizar cualquier solicitud a OAuth/Gmail, una marca de uso único se graba atómicamente en `.parking-mail-test/`. Después de la primera tentativa no se reintenta, aunque Gmail devuelva timeout o un error: **se exige conciliación manual**. La marca y la revisión están fuera de Git gracias a `.gitignore`. No eliminar manualmente el bloqueo ni la carpeta para repetir un correo cuya entrega sea incierta.

## Ejemplo futuro de preparación (NO ejecutado)

Solo tras consentimiento explícito del titular del buzón, preparar en un clon limpio, sin credenciales compartidas ni tocar el repositorio de trabajo:

```bash
export PARKING_TEST_MAIL_ALLOWED_TO='direccion-autorizada@example.com'
npm run email:test:gate -- prepare --event incident.created --audience ADMIN --to "$PARKING_TEST_MAIL_ALLOWED_TO"
```

El comando `prepare` muestra los contenidos exactos y devuelve `id`, `digest` y la ruta privada de revisión.

**No suministrar ni ejecutar todavía una orden de envío.** El paso `send` requiere la variable `PARKING_TEST_MAIL_SEND_APPROVED=YES_I_APPROVE_ONE_TEST_EMAIL`, `PARKING_TEST_GMAIL_SENDER_EMAIL`, credenciales OAuth2 `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET` y `GMAIL_REFRESH_TOKEN` proporcionados localmente y la frase `AUTORIZO UN SOLO CORREO DE PRUEBA` junto al ID y digest exactos. Estos datos nunca se incluyen en el PR, en logs, en los comentarios de GitHub ni en instrucciones de copiar secretos. El usuario debe aprobar específicamente el contenido, destinatario y acción cuando llegue ese momento.

## Verificaciones

```bash
npm ci
npm test
```

Nueve pruebas offline cubren: PDF sintético válido y sin matrículas reales; bloqueo de direcciones no autorizadas o múltiples; seis combinaciones evento/rol; paridad de adjunto; preparación sin envíos; doble aprobación; integridad SHA; composición MIME idéntica al formateador productivo; exclusión de duplicados; fallo de entrega ambiguo sin reintento; caducidad.

## Restricciones

- **PR Draft; sin merge ni despliegue.**
- Ningún cambio en `supabase/functions/`, frontend, SQL, Storage o cola `parking_notification_outbox`.
- `OPERATIONAL_EMAILS_DISABLED=true`, `MANUAL_ONLY` y aislamiento histórico intactos.
- No ejecutar `tick`, configurar `PARKING_OUTBOX_SEND_NOT_BEFORE`, habilitar Gmail/MailApp para el sistema ni enviar correos reales.
- La herramienta es **manual y local**; un futuro envío de un correo exige aprobación expresa sobre el mensaje exacto y el consentimiento del destinatario.
- NO publicar datos personales, claves, emails consentidos, PDF reales o registros de revisión en GitHub.

**Nota de alcance:** esta herramienta acredita el canal Gmail con contenidos ficticios; no valida el flujo completo de generación del PDF real, descarga privada o destinatarios del outbox real, que permanecen protegidos y desactivados.
