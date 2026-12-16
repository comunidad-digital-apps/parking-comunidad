# Inventario verificado del ZIP original Apps Script

Fecha de análisis: 2026-12-08. Fuente: ZIP `Parking-AppsScript.zip` facilitado por el propietario; 29 ficheros de código y configuración dentro de `Parking-AppsScript/`. El Script ID y su URL de configuración identifican el proyecto, pero el inventario se realizó **offline sobre el ZIP**, sin conectar al proyecto remoto ni ejecutar Apps Script.

## Plantillas recuperadas

| Función de origen | Ruta dentro del ZIP | Evento original | Asunto | Destino | Formato | Datos dinámicos | Adjunto |
|---|---|---|---|---|---|---|---|
| `userWelcomeMessage_(user,password)` | `UserWelcome.js` | Bienvenida/alta legacy | `Acceso a ` + `NombreOficial` | `user.Email` | HTML + texto | `NombreOficial`, nombre/email, contraseña inicial, `USER_WELCOME_APP_URL`, correo de contacto, tres colores configurables | Ninguno |
| `userPasswordResetMessage_(user,password)` | `UserWelcome.js` | Contraseña nueva asignada por ADMIN legacy | `Nueva contraseña de acceso a ` + `NombreOficial` | `user.Email` | HTML + texto | Nombre, email, nueva contraseña, URL de acceso, contacto, colores | Ninguno |
| Mensaje inline en `testWelcomeEmailUi()` | `UserWelcome.js` | Prueba del envío legacy | `PRUEBA · Acceso a ` + `NombreOficial` | Email introducido en UI | HTML + texto | Email de prueba, contraseña ficticia, URL, contacto | Ninguno |

`sendParkingAccessEmail_` entrega las dos primeras plantillas con `MailApp.sendEmail({to,subject,body,htmlBody,name})`. El uso opcional de `noReply=true` depende de Workspace y una propiedad explícita. Las credenciales y los correos reales no deben transportarse al sistema nuevo.

**Diseño original, confirmado por código:** HTML con estilos inline, fondo gris claro, tarjeta blanca centrada de 600 px, cabecera verde oscura, acentos turquesa/verde, botón principal de acceso, saludo por nombre y pie con aviso de mensaje automático. Colores configurables `ColorPrincipal` (por defecto `#087f6b`), `ColorSecundario` (`#0d302f`) y `ColorAcento` (`#e1f2ef`). Las variables HTML pasan por `userWelcomeEscapeHtml_`; el enlace proviene de `USER_WELCOME_APP_URL`, una URL corta legacy que **no debe trasladarse automáticamente**.

## Transportador, NO plantilla

`MailAppOutbox.js` contiene `parkingMailAppHandle_`, que acepta `subject`, `body` y adjuntos mediante `mail.outbox.send`; llama a `MailApp.sendEmail` **sin `htmlBody`**. Tiene allowlist, firma, cuota, ledger de idempotencia y dos interruptores por propiedades. No genera contenidos de negocio. No modificarlo ni activarlo en este trabajo.

`LegacyBridge.js` enruta `mail.outbox.send` a ese transportador; no crea una plantilla HTML. `Index.html` es interfaz web, no email.

## Comparación con Supabase vigente

`supabase/functions/parking-notifications/index.ts` usa `outboxBody`, que entrega solo `subject` y `body` en texto plano para:
- `incident.created` → ADMIN;
- `incident.closed` → ADMIN y OWNER;
- `request.created` → ADMIN;
- `request.resolved` → ADMIN y OWNER;
- `weekly.report` → ADMIN.

**Resultado de la revisión del ZIP:** no se identificó un generador HTML específico para `incident.created`, `incident.closed`, `request.created`, `request.resolved` ni `weekly.report`. Es correcto afirmar que la identidad visual heredada está localizada, **no** que esas plantillas de notificaciones existían y fueron recuperadas. Si se desea un correo HTML para estos eventos, sería una **adaptación nueva del diseño de bienvenida**, pendiente de revisión funcional, no una restauración literal.

## Restricciones críticas para cualquier implementación futura

1. **Supabase Auth:** no reutilizar la contraseña inicial o el mecanismo de restablecimiento legacy; tampoco las URLs legacy ni los workflows de acceso como plantilla operativa.
2. **Privacidad:** no exponer identidades de quienes registran/resuelven incidencias ni notas internas de expedientes. Escapar valores variables en HTML y atributos.
3. **Destinatarios:** reconciliar el contrato de ADMIN/OWNER vs CC histórico antes de cualquier cambio de audiencias. La plantilla no decide quién recibe el mensaje.
4. **Adjuntos:** mantener el PDF oficial existente, idéntico para ADMIN/OWNER en cierre. No crear un PDF real para la prueba sintética.
5. **Seguridad:** no habilitar MailApp, Gmail, Edge Functions, migraciones, cron ni outbox; no cambiar el modo `MANUAL_ONLY` ni la cuarentena histórica.
6. **Prueba individual:** preparar exclusivamente `incident.created` / ADMIN para `alanmulloa@gmail.com` con contenido ficticio y revisión exacta antes de solicitar cualquier aprobación de envío.

## Estado de esta aportación

Se localizaron y caracterizaron las tres variantes de acceso históricas en el ZIP y se documentó por qué el transportador MailApp no es una plantilla. **Esta aportación es documental; no implementa HTML ni prueba Gmail.** La primera versión de integración debe actualizar las vistas previas offline y los tests antes de tocar la función operativa.