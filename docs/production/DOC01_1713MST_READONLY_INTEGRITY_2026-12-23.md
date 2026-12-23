# DOC-01B — Integridad PDF 1713MST: preflight estrictamente de lectura

Caso autorizado: incidencia **1713MST** (UUID `bfbabee0-8795-410b-b934-af9264896cf3`), dispatch `b55f9540-50a6-4278-89b1-ce69739b6164`.

## Evidencia del SQL Editor (23/12/2026)

- Incidencia cerrada; cierre `2026-12-17 09:53:37.798291+00`.
- Snapshot `parking-official-document-v1` sellado y coherente con ID, evento, comunidad y fecha.
- Documento canónico en Storage: 533.548 bytes, creado el 17/12/2026 09:53:45 UTC.
- PDF específico `closing-<dispatch>.pdf` ausente y `attachment_path` NULL.
- Dispatch `sent`/`approved`; **no reenviar**.
- `1234ABC` es un caso de prueba y no es objetivo de esta inspección.

## Diagnóstico añadido (NO ejecutado sobre Supabase real)

Nueva acción Edge `inspect-doc01-1713mst-readonly`, restringida a identidad autenticada **ROOT activa**; solo acepta el UUID exacto anterior. No usar la acción preexistente `prepare-official-pdf`, pues esa **puede escribir** en Storage y enlazar el despacho.

El inspector lee el snapshot sellado, descarga el canónico y las fotografías privadas, verifica SHA-256 de las imágenes con el renderer oficial y compara los bytes generados en memoria con el PDF guardado. **No** hace `upload`, `update`, `insert`, envío de email, generación persistente ni borrado; tampoco devuelve contenido PDF, fotografía, rutas privadas ni datos del propietario.

### Resultado y criterio de decisión

- `CANONICAL_BYTES_MATCH`: igualdad estricta de bytes con una reproducción actual.
- `BINARY_DIFFERENCE_REQUIRES_DOCUMENT_REVIEW`: **inconcluso**, no invalida por sí solo el PDF original. jsPDF puede introducir metadatos variables (fechas o identificadores). No sobrescribir ni unir archivos basándose en este resultado.
- `OFFICIAL_PDF_IMAGE_HASH_MISMATCH` o código similar: revisión de evidencia; sin reparación automática.
- `SNAPSHOT_OR_DISPATCH_BOUNDARY_MISMATCH` o `CANONICAL_MISSING_OR_UNREADABLE`: bloqueo documental.

**Seguridad operativa:** integrar código en PRE no equivale a desplegar Edge. La publicación y posterior invocación sobre la base compartida requieren autorización expresa y comprobación de permisos; ninguna se realiza mediante este PR. No activar correos, automáticos F07.1 ni el preparador general. Ningún código altera o «repara» el PDF histórico. Tras el diagnóstico, resolver documentalmente de forma separada.

## Seguimiento de bytes iguales en tamaño pero no idénticos

El 23/12/2026 la inspección ROOT de 1713MST devolvió `BINARY_DIFFERENCE_REQUIRES_DOCUMENT_REVIEW` con **533548 bytes** tanto para canónico como para renderizado en memoria. No significa que el documento sea incorrecto.

Esta ampliación añade una clasificación conservadora: `ONLY_VOLATILE_PDF_METADATA_DIFFERS` / `METADATA_ONLY_MATCH` únicamente si **cada byte distinto** cae dentro de campos reconocidos, de igual longitud y posición, `/CreationDate` o `/ID` del PDF de jsPDF. Cualquier otro cambio, ausencia de esos campos, longitud diferente o formato inesperado conserva `BINARY_DIFFERENCE_REQUIRES_DOCUMENT_REVIEW`.

La clasificación de metadatos **no sustituye la revisión jurídica/documental** y no autoriza crear el PDF del evento, enlazar el despacho, sobrescribir Storage, reenviar emails o cerrar incidencias. Requiere desplegar una nueva Edge bajo aprobación específica y repetir la inspección solo lectura con ROOT. No se hacen cambios en Supabase con este PR.
