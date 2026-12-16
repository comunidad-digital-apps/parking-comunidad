# Auditoría de plantillas originales de correo — 2026-12-07

## Alcance y seguridad

Inspección de solo lectura de GitHub, incluyendo el HEAD de `supabase-poc` (`9006dafc856ec941382e46e661f7e699161efe92`), el árbol completo versionado, `legacy-apps-script/`, documentación de migración, y versiones históricas de `LegacyBridge.gs` (por ejemplo `7eba5d419ffc733183a3236ba7f671725c1a8fa3`). Esta auditoría **no** confirma contenido del proyecto remoto de Google Apps Script: no se dispone de su código fuente completo.

No desplegar, ejecutar worker, alterar credenciales, activar el outbox ni enviar correo como parte de esta investigación. PRE y PRO comparten Supabase.

## Inventario probado en GitHub

| Fuente | Generador | Evento | Destino | Asunto | Formato | Datos variables | Adjunto | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `legacy-apps-script/LegacyBridge.gs` en commit `7eba5d4` | `parkingBridgeTestWelcomeEmail_` | Prueba del antiguo correo de acceso (no equivale a `incident.created`) | Correo suministrado a la función | `PRUEBA · Acceso a ` + `NombreOficial` | HTML inline y texto plano | Nombre oficial, correo, URL de acceso, correo de contacto; contraseña de ejemplo fija | Ninguno | Solo histórico: eliminado del bridge actual. No probado como plantilla definitiva de bienvenida operativa. |
| `supabase/functions/parking-notifications/index.ts` en `supabase-poc` | `outboxBody` | `incident.created`, `incident.closed`, `request.created`, `request.resolved`, `weekly.report` | Determinado por la cola, no por el formateador | Según tipo de evento | Texto plano | Tipo, estado, ID, URL autenticada; informe semanal con texto fijo | Se determina fuera del formateador; PDF de cierre / XLSX semanal según evento | Implementación actual, no plantilla original de Apps Script. Envío operativo deshabilitado. |
| `tools/notification-preview/generate.mjs` | `buildNotificationPreview` | Cuatro eventos, seis combinaciones de audiencia | `example.invalid` sintético | Reutiliza `outboxBody` | Texto/MIME offline | Datos ficticios | PDF ficticio idéntico en cierres | Vista previa actual, no efectúa envío. |
| `tools/controlled-mail/single-message.mjs` | `prepareTest` | Prueba individual (evento elegido) | Destinatario explícitamente permitido | Prefijo `[PRUEBA CONTROLADA - NO OPERATIVO]` | Texto/MIME offline | Datos ficticios | PDF sintético solo para cierre | Gate de aprobación separado, sin envío hasta aprobación doble. |

### Aspecto de la única pieza HTML histórica recuperada

La prueba de acceso del bridge histórico utiliza `<div style="font-family:Arial,sans-serif">`, encabezado con nombre oficial, párrafos de credenciales de **ejemplo**, enlace de acceso y pie de mensaje automático/contacto. No se hallaron en este archivo estilos externos, imágenes, logotipos o adjuntos. El HTML se construye inline con `userWelcomeEscapeHtml_` para varios valores. La función llama a `sendParkingAccessEmail_`, definida fuera del archivo inspeccionado: no es posible verificar toda la ruta de entrega ni extrapolar su diseño a los eventos de incidencias.

### Dependencias históricas no recuperadas

El bridge de correo de `7eba5d4` referencia `userWelcomeWorkerAuthorization_`, `userWelcomeSenderStatus_`, `userWelcomeEmailStatus_`, `readParkingSettings`, `USER_WELCOME_APP_URL`, `sendParkingAccessEmail_`, `userWelcomeEscapeHtml_` y otras funciones definidas fuera del bridge versionado. Por tanto **falta el código del proyecto Apps Script fuente** que podría contener las plantillas definitivas y sus dependencias. El `LegacyBridge.gs` actual es principalmente documental/Drive: el commit `e6726c3` retiró la parte de correo del bridge.

La búsqueda del árbol versionado en `supabase-poc` no encontró un directorio `apps-script/`, ni archivos `.html` de plantillas de correo allí. Esto **no demuestra** que no existan plantillas en el editor Apps Script remoto, en otra copia del proyecto o en su historial remoto.

## Diferencia con Supabase y decisión

`outboxBody` genera actualmente solo `{subject,body}` en texto plano para los eventos operativos. Usa identificador, tipo, estado y enlace al expediente autenticado, sin notas internas de cierre. No reutiliza el HTML de prueba del bridge. La función MIME actual recibe ese cuerpo; cualquier incorporación de HTML debe respetar una alternativa de texto, escape de variables, un único PDF oficial en `incident.closed`, y compatibilidad con previsualizador y gate de prueba aprobado.

**Bloqueo de integración:** no crear una plantilla HTML nueva ni conectar el `testWelcome` histórico al evento `incident.created` hasta localizar y revisar los originales remotos. Tampoco modificar ahora destinatarios, CC, outbox ni worker.

## Contrato de destinatarios pendiente de reconciliación

Documentación funcional anterior: creación de incidencia hacia propietario y ADMIN en copia. Contrato implementado: `incident.created` ADMIN; `incident.closed` ADMIN y OWNER; `request.created` ADMIN; `request.resolved` ADMIN y OWNER. Estos modelos **no son equivalentes**; requiere decisión y revisión de privacidad/autorización antes de cualquier cambio de audiencias. No sustituir automáticamente ADMIN activos por una única cuenta administrativa.

## Cómo recuperar el código remoto sin ejecutar ni enviar nada

1. Abrir **script.google.com** con la cuenta propietaria del proyecto histórico. Localizar el proyecto Apps Script enlazado a la hoja del parking mediante **Extensiones > Apps Script** si procede.
2. En **Archivos**, inspeccionar y exportar/copiar solamente los archivos fuente `.gs`, `.html` y `appsscript.json` (sin propiedades privadas ni credenciales). Usar el historial de versiones para buscar funciones de plantilla antiguas.
3. Buscar `sendParkingAccessEmail_`, `userWelcomeEscapeHtml_`, `userWelcome`, `MailApp`, `GmailApp`, `htmlBody`, `HtmlService`, `incident`, `plantilla`, `correo` y `template`.
4. Aportar los fuentes como archivos revisables al repositorio en una rama de trabajo, **nunca** publicar tokens, IDs sensibles, correos reales o propiedades del script. No ejecutar funciones ni actualizar deployments para recuperarlos.
5. Con el código completo, inventariar por evento, remitente, audiencia, asunto, HTML/texto, variables, enlaces, adjuntos, estilos y dependencias; comparar con `outboxBody` antes de implementar.

## Criterios para el futuro PR de integración (no realizados)

- Plantilla original localizada y trazada a archivo/función/versionado.
- Render offline y alternativo texto; pruebas de inyección/escape y ausencia de PII innecesaria.
- Comparación de los seis casos actuales y adjuntos para ADMIN/OWNER; PDF oficial de cierre inalterado e idéntico.
- `npm test`, `npm run check:frontend`, `npm run build:frontend`, `git diff --check`, Deno check y CI en verde, según alcance del cambio.
- Preparación de revisión exacta para `alanmulloa@gmail.com` con `incident.created` ADMIN y datos ficticios. **No enviar sin autorización explícita posterior sobre destinatario, asunto, cuerpo y adjuntos.**
