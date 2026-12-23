# DOC-01: 1713MST — evaluación para NO alterar PDF original

## Identidad y evidencia preexistente

- Incidencia: `bfbabee0-8795-410b-b934-af9264896cf3` (1713MST).
- Despacho original de cierre: `b55f9540-50a6-4278-89b1-ce69739b6164`.
- Estado comprobado previamente: `Cerrada`, despacho `incident.closed` `live`, `approved`, `sent`; snapshot `parking-official-document-v1` coherente con la fecha del cierre.
- PDF canónico original: presente, 533.548 bytes; ruta por incidente `informe-oficial.pdf` en Storage privado.
- PDF específico del evento `closing-<dispatch_id>.pdf`: ausente; `attachment_path`: no vinculado.
- El inspector ROOT de Edge v160 devolvió `ONLY_VOLATILE_PDF_METADATA_DIFFERS` / `METADATA_ONLY_MATCH`. **Esto es una equivalencia de contenido limitada a diferencias reconocidas de metadatos volátiles, NO igualdad binaria.** La generación persistente de otro PDF está fuera de alcance y no se autoriza.

## Preflight focalizado, sin escrituras

Ejecutar `tools/doc01/audit_1713mst_binding_readonly.sql` en el SQL Editor del Supabase compartido. Comprueba límites del evento, que sea el único cierre actual, vinculación lógica, presencia de los dos objetos en Storage, ausencia de archivo histórico F11.4 y estado de referencia. No descarga fotos o PDFs ni invoca Edge, no actualiza despachos ni envía correos.

- `DOCUMENT_REVIEW_REQUIRED_NO_EVENT_OBJECT`: el PDF original puede existir, pero falta un objeto específico de evento. **No arreglarlo apuntando `attachment_path` directamente al PDF canónico**; el vínculo protegido requiere documento del evento y revisión de integridad.
- `REVIEW_EXISTING_EVENT_OBJECT_UNBOUND`: comprobar por separado la identidad del archivo existente y el historial antes de proponer enlace.
- `STOP_...`: no actuar. Revisar la anomalía de cierre/documentación.
- `EVENT_ALREADY_LINKED`: no reemitir ni reescribir.

**Nunca** reabrir el cierre, cambiar puntuación, reemplazar el PDF original, modificar `sent` ni reenviar la notificación. Cualquier reparación documental sería un PR diferente, con plan de inmutabilidad, evidencia de equivalencia, idempotencia, autorización explícita y prueba aislada; sin ejecutar nada sobre Supabase hasta aprobación específica.

Esta auditoría complementa `tools/doc01/audit_two_sealed_missing_event_READONLY.sql`, que abarca también el expediente de prueba 1234ABC. No confundir la matrícula de prueba con el caso operativo real 1713MST.
