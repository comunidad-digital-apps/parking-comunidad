# PR #60: aceptación offline de contenidos y adjuntos

La cola compartida PRE/PRO no se toca. El envío permanece bloqueado (`OPERATIONAL_EMAILS_DISABLED=true`, modo `MANUAL_ONLY`). Los tests usan `example.invalid`, objetos en memoria y lectura del código; no llaman a Supabase, Storage ni Gmail.

## Riesgo corregido antes de una futura activación

El worker comprobaba destinatario pero descargaba `attachment_path` sin validar la pertenencia exacta del objeto al expediente. Se incorpora `outboxAttachmentError`, ejecutada **después de validar el usuario y antes de descargar el adjunto**.

- `incident.closed`: exige exactamente `{community_id}/incidents/{entity_id}/informe-oficial.pdf`, sin variantes, transversalidad ni paths externos.
- `weekly.report`: acepta ruta original de Excel semanal o versión inmutable bajo la comunidad, con formato de fecha y patrón existentes.
- `incident.created`, `request.created` y `request.resolved`: impide adjuntos inesperados.
- Descarga: tamaño máximo existente (12 MiB) y comprobación adicional de cabecera/fin PDF (`%PDF-`/`%%EOF`) o inicio ZIP de XLSX (`PK`).
- Ante error de path o formato, el envío falla cerrado antes de Gmail. La lógica existente conserva errores y reintentos según estado; después de un envío ambiguo sigue exigiendo revisión manual.
- Sin cambios en mensajes de negocio, proveedor, cola SQL, destinatarios ni generación de PDF.

## Cobertura añadida

`tools/preprod-tests/outbox-content-attachments.test.mjs`: 6 suites offline sobre:
1. Path PDF específico por comunidad y expediente.
2. Paths de Excel originales/versionados correctos y rechazo de traversal.
3. Prohibición de adjuntos inesperados en otros eventos.
4. Contenido de correos de los cuatro eventos, sin matrícula, comentarios ni detalles privados; los links requieren sesión.
5. Orfandad de avisos de creación vs cierre y errores de consulta.
6. Orden de bloqueos: MANUAL_ONLY, fecha de cuarentena, identidad, path, formato, DRY_RUN y llamada a Gmail.

Se añade al `npm test` existente, por lo que también forma parte de `test:local-gate` y CI.

## Límites / próximos gates

- **No** se ha generado ni abierto un PDF real: se prueba la seguridad del path y la firma de bytes, no el contenido, autorización efectiva de URLs o compatibilidad con el visor.
- El PDF oficial es un único archivo compartido en el outbox entre ADMIN/OWNER. La separación real de contenidos por audiencia no se demuestra con esta prueba; no debemos prometer PDFs diferenciados hasta implementar y verificar tal diseño.
- La comprobación de cabecera ZIP de Excel no certifica que el XLSX sea un workbook íntegro. El generador tiene su propia batería.
- **Pendiente** conciliar migraciones aplicadas manualmente (PR #59) y otras dos versiones sin registrar. No ejecutar `supabase db push`.
- **Pendiente** simulación integral E2E local con Storage y archivos PDF auténticos, revisión de políticas para identidades distintas con correo compartido y prueba futura con direcciones autorizadas (sujeta a autorización explícita).
- No merge, despliegue, SQL real, `tick`, Gmail/MailApp o activación hasta revisión del CI y autorización.

## Instrucción de verificación

```bash
npm ci
npm test
```
El CI `Parking housing and notifications - isolated validation` comprueba además Deno y Supabase local.
