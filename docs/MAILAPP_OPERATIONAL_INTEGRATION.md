> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Integración operativa Supabase → Apps Script → MailApp

**Estado:** código versionado y pruebas offline. NO desplegado ni autorizado para enviar. PRE y PRO comparten la misma base/proyecto Supabase.

## Contrato de integración

- Supabase es fuente de verdad: outbox, comunidad, miembros, perfiles, destinatarios, datos de negocio, adjunto oficial y auditoría.
- El worker valida destinatario, permisos, archivo, corte temporal y DRY_RUN; después firma un payload mínimo mediante `supabase/functions/parking-notifications/apps-script-mail.ts`.
- El Web App de Apps Script recibe `mail.outbox.send` mediante el `doPost` ya existente. Se valida HMAC-SHA256, timestamp (300 s), nonce, destinatario permitido, evento y adjunto; se genera HTML/texto con `OperationalEmailTemplates.preview.gs`.
- `OperationalMailAppBridge.gs` reserva inmutablemente el ID en Script Properties **antes** de invocar MailApp; si la entrega es incierta no reintenta automáticamente.
- MailApp devuelve aceptación de API, **no confirmación de entrega al buzón**. El worker conserva esa limitación en su contrato.
- El transportador Gmail API del worker deja de usarse en `processOutbox`, pero el bloqueo global `OPERATIONAL_EMAILS_DISABLED=true` sigue vigente y no puede activarse accidentalmente mediante el merge.

## Importante: proyecto Apps Script remoto ya tiene un transportador

El ZIP original contiene `MailAppOutbox.js` y `LegacyBridge.js`; este último actualmente enruta `mail.outbox.send` a `parkingMailAppHandle_`.

**No copiar íntegramente el `LegacyBridge.gs` de GitHub sobre el proyecto remoto ni eliminar `MailAppOutbox.js`.** Las versiones pueden diferir. El nuevo handler se llama intencionadamente `parkingOperationalMailAppHandle_` para evitar colisiones.

En una publicación autorizada y con revisión de diff remoto:
1. Añadir los **dos archivos nuevos** `OperationalEmailTemplates.preview.gs` y `OperationalMailAppBridge.gs` al proyecto Apps Script (no reemplazar los existentes).
2. Cambiar solo el despacho de `mail.outbox.send` en la función existente `parkingBridgeHandlePost_` de `LegacyBridge.js`, de `parkingMailAppHandle_(body)` a `parkingOperationalMailAppHandle_(body)`. Preservar todas las demás rutas (Drive, backup, `doGet`, etc.).
3. Crear un **deployment Web App independiente**, sin actualizar el deployment histórico que soporta QR.
4. Antes de liberar algún correo, configurar Script Properties sin revelar valores en logs: `PARKING_MAILAPP_BRIDGE_SECRET` (mínimo 32 caracteres), `PARKING_MAILAPP_ALLOWED_EMAILS` (lista estricta revisada), dejando AUSENTES/false `PARKING_MAILAPP_ENABLED` y `PARKING_MAILAPP_LIVE_ENABLED`.
5. Configurar el backend con `PARKING_MAILAPP_WEBAPP_URL` (URL `https://script.google.com/macros/s/.../exec`) y `PARKING_MAILAPP_BRIDGE_SECRET` mediante gestión segura de secretos. No incluirlos en GitHub ni en frontend.
6. Ejecutar validaciones **sin envío**. No configurar `PARKING_OUTBOX_SEND_NOT_BEFORE`, no activar el tick operativo, ni cambiar `OPERATIONAL_EMAILS_DISABLED=true` durante esta fase.

El registro de idempotencia en Script Properties tiene una capacidad limitada; se debe preparar una estrategia de operación y reconciliación antes de escalar a envíos masivos. El allowlist explícito de correo **no** es por sí solo suficiente como política de selección de destinatarios: los permisos se verifican en Supabase antes de firmar.

## Comportamiento de entrega y seguridad

- `incident.created` → ADMIN.
- `incident.closed` → ADMIN y OWNER, con PDF oficial idéntico.
- `request.created` → ADMIN.
- `request.resolved` → ADMIN y OWNER, con asunto aprobado/rechazado según resolución.
- `weekly.report` → ADMIN con XLSX.
- La política funcional antigua (propietario en CC de creación) es diferente y requiere aprobación explícita: **no se modifica**.
- Supabase Auth mantiene los correos de recuperación de contraseña; jamás enviar contraseñas legacy.

## Validación de aceptación pendiente de entornos reales

1. Offline: `node --test tools/preprod-tests/apps-script-operational-template-preview.test.mjs tools/preprod-tests/apps-script-mailapp-integration.test.mjs`, `npm test`, `npm run check:frontend`, `npm run build:frontend`, Deno check y CI.
2. Comparar plantilla Apple Mail/Gmail visualmente con ejemplos ficticios. El HTML operativo es una nueva adaptación del estilo mostrado, **no una plantilla histórica de incidencia recuperada**.
3. Preparar cuerpo/asunto/adjuntos exactos para una única prueba a `alanmulloa@gmail.com`, evento `incident.created` y audiencia ADMIN.
4. Pedir autorización **expresa del mensaje exacto y del deployment de prueba** antes de cualquier envío o modificación del Apps Script remoto.
5. No habilitar históricos; la cuarentena y el modo MANUAL_ONLY permanecen.

## Limitaciones de acceso actuales

GitHub admite cambios por el conector vinculado. El conector Supabase aparece deshabilitado por la administración de este entorno. No hay un conector habilitado de escritura Apps Script, y el navegador de esta conversación no permite control remoto del proyecto. Por tanto **no declarar desplegado** ni operativo hasta verificarlo mediante acceso legítimo y autorización.
