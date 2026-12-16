> **ACTUALIZACIÓN (PR #74):** la política vigente es **Resend principal y Apps Script MailApp de respaldo** exclusivamente tras rechazo explícito, nunca tras una respuesta ambigua. El procedimiento completo y los nuevos controles se encuentran en [RESEND_FIRST_MAILAPP_FAILOVER.md](RESEND_FIRST_MAILAPP_FAILOVER.md). Las referencias históricas a “Resend único transportador” en este documento describen el PR #73 y **ya no son el diseño final**. El envío automático sigue bloqueado.

# Migración de notificaciones operativas a Resend (sin envío activado)

**Decisión:** Resend es el único transporte futuro de incidencias, solicitudes y reportes semanales. Supabase Auth mantiene su correo de recuperación independiente; Apps Script @199/@200/@201 y Gmail API no deben operar como envíos paralelos.

## Estado de esta entrega

- Ruta de `processOutbox` preparada para `sendViaResend`. El antiguo envío MailApp no se ejecuta en el outbox.
- `OPERATIONAL_EMAILS_DISABLED=true` sigue vigente. **Nada puede enviarse por el outbox** incluso si se configuran las claves.
- Requiere además `PARKING_EMAIL_TRANSPORT=resend`; una configuración distinta impide el envío.
- Clave del servidor `RESEND_API_KEY`; remitente fijo `RESEND_FROM_EMAIL=notificaciones@parking-comunidad.cloudns.ph`. Ninguno se publica en GitHub ni frontend.
- Usa `POST https://api.resend.com/emails` con `Idempotency-Key: parking-outbox-{UUID}`, estable por fila. Según Resend la ventana de deduplicación del proveedor es **24 horas**, por lo que también se preservan las reservas duraderas del outbox y conciliación manual ante respuestas inciertas.
- Se preservan las comprobaciones existentes sobre ADMIN/OWNER, perfil activo, correo actualizado, comunidad, PDF oficial inmutable y XLSX del informe semanal. El PDF ADMIN y OWNER sigue asociado al mismo archivo privado.
- Renderer HTML con tema verde menta, texto alternativo, campos escapados, enlaces permitidos a la aplicación (sin URL arbitrarias), sin detalles internos de cierre.
- La recepción Resend, MX y webhooks de entrega NO están incluidos en este PR; no cambiar el MX ni configurar Supabase Auth SMTP en esta fase.

## Preparación manual sin entregar claves al chat

1. Revisar y aprobar PR y CI. **No hacer merge todavía** si falla alguna comprobación.
2. En Resend crear clave nueva con **Sending access** restringida al dominio `parking-comunidad.cloudns.ph`. Copiarla localmente; nunca compartirla ni incluirla en commits o capturas.
3. Guardar la clave en Supabase Secrets como `RESEND_API_KEY` y el remitente como `RESEND_FROM_EMAIL`. **No activar `PARKING_EMAIL_TRANSPORT=resend` ni cambiar `OPERATIONAL_EMAILS_DISABLED` en la prueba inicial.**
4. Una vez revisada la publicación, desplegar únicamente `parking-notifications` con el bloqueo comprobado. PRE y PRO comparten la misma instancia; este despliegue afectará a ambas.
5. Preparar por separado **un correo de prueba real aislado** al destinatario aprobado `alanmulloa@gmail.com`, con mensaje ficticio, asunto y HTML exactos revisados, sin outbox, con autorización explícita y reserva durable. El PR anterior #72 utiliza MailApp y **no debe usarse** para el piloto Resend.
6. Verificar resultado de proveedor e inbox. No deducir entrega únicamente a partir del ID API; reconciliar los errores ambiguos.
7. Solo tras aprobación independiente de la puesta en marcha: fijar un corte UTC futuro `PARKING_OUTBOX_SEND_NOT_BEFORE`, auditar los destinatarios y adjuntos, mantener Apps Script desactivado, y planificar el cambio de `OPERATIONAL_EMAILS_DISABLED`. Este PR **no lo hace**.

## Comprobar offline

`node --test tools/preprod-tests/resend-operational-transport.test.mjs`

No hay envíos reales desde pruebas, CI, ni al importar el módulo. La ruta de outbox falla cerrada ante claves, dominio o transportador ausentes.

## Sobre Resend

Resend documenta los adjuntos `attachments: [{filename,content}]` con contenido base64 y los encabezados `Idempotency-Key`. La respuesta exitosa con ID indica aceptación de la API, **no entrega al buzón**. Consultar logs de Resend para incidentes de entrega.


## Piloto real de **un solo correo**, sin outbox

El PR incluye \`tools/resend/one-shot.mjs\`, que tiene dos acciones separadas:

\`node tools/resend/one-shot.mjs prepare\`

Esto crea un borrador de **20 minutos de validez**, con todos los campos (HTML completo incluido), un ID y un SHA-256 de revisión. No consulta Supabase, no requiere clave y **no envía**. El directorio local conserva el borrador con permisos privados.

El piloto se enviaría exclusivamente a **\`alanmulloa@gmail.com\`** desde **\`Parking Comunidad · No responder <notificaciones@parking-comunidad.cloudns.ph>\`**, sin adjuntos y con el asunto **\`[PRUEBA - NO OPERATIVO] Nueva incidencia registrada · Urbanización Flores de Riviera\`**. El cuerpo contiene solo \`MAIL-RESEND-TEST-001\`, tipo \`Prueba técnica ficticia\`, estado \`No operativa\` y una advertencia visible de prueba.

**No ejecutar \`send\` hasta que el propietario haya revisado y autorizado el contenido/destino exactos.** Con aprobación expresa, almacenar la clave Resend localmente en \`~/.config/parking-comunidad/resend-api-key\` con permisos \`0600\` y ejecutar el siguiente comando, sustituyendo ID y SHA por los del resultado de \`prepare\`:

\`\`\`bash
PARKING_RESEND_TEST_LIVE_APPROVED=YES_ONE_RESEND_TEST_EMAIL \
  node tools/resend/one-shot.mjs send \
  --id ID_DEL_BORRADOR \
  --digest SHA256_DEL_BORRADOR \
  --confirm "AUTORIZO UN CORREO REAL DE PRUEBA RESEND"
\`\`\`

La función \`send\` verifica el contenido exacto, su digest y caducidad; reserva el ID **antes** de llamar a Resend, y usa \`Idempotency-Key\` estable. Si Resend responde ambiguamente, no se reintenta: se comprueban los logs de Resend y el buzón antes de cualquier intervención manual. Incluso en el caso de aceptación API, comprobar la entrega en el buzón.

El piloto local **no activa** \`PARKING_EMAIL_TRANSPORT\`, no modifica los interruptores del backend ni toca el histórico. El acceso a Resend se proporciona desde un archivo local protegido, nunca desde este chat ni en un comando con la clave en sus argumentos.

Prueba aislada del piloto:
\`node --test tools/preprod-tests/resend-one-shot-review.test.mjs\`.
