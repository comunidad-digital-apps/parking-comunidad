# DOC-01 — Emisión histórica posterior de PDF (piloto 3265NKS)

**Estado:** propuesta en PRE, no desplegada ni aplicada en Supabase remoto.
**No equivale a recuperar un original sellado.** Se crea un informe NUEVO, con fecha real de emisión y leyenda visible en todas las páginas.

## Hallazgo que motivó el cambio

Auditoría SQL de 21/12/2026: 24 incidencias cerradas anteriores al corte documental 16/12/2026 22:27:09 Europe/Madrid sin PDF canónico, sin 'official_document' en apertura/cierre y sin copias encontradas por UUID en Storage, 'file_objects' ni outbox legado. 20 cierres 'pending/held', 4 'sent/approved'.

Piloto: 3265NKS, incidencia 82e98a03-9a8f-4a96-bb6f-b3233b769272, creada 02/12/2026 y cerrada 16/12/2026 20:19. El informe original nunca se encontró.

## Contrato nuevo

- Admin/ROOT debe solicitar preflight, abrir una **vista previa**, revisar el documento y confirmar la emisión. **No se genera al abrir el expediente**.
- PARKING_HISTORICAL_PDF_REISSUE_ENABLED tiene valor seguro por defecto: **false**.
- PARKING_HISTORICAL_PDF_ALLOWED_IDS: lista de UUID explícitos; el primer piloto es **solo** 82e98a03-9a8f-4a96-bb6f-b3233b769272.
- Backend verifica expediente cerrado, no absorbido, creación anterior al corte real, evento de cierre coherente, inexistencia de documento sellado y de PDF canónico, ausencia de emisión histórica previa, y presencia de evidencias.
- Se calculan SHA-256 de los datos conservados en el preflight y del nuevo PDF. Si el expediente cambia, no se acepta la emisión.
- El nuevo fichero se guarda de forma inmutable como parking-private-reports/{community}/incidents/{incidencia}/informe-historico-emision-posterior.pdf, **no** como informe-oficial.pdf.
- Los metadatos de procedencia, emisión, actor, fechas originales y huellas se guardan en la tabla parking_historical_pdf_issuances; la tabla no admite UPDATE/DELETE. Una interrupción después del upload y antes de escribir metadatos debe tratarse como posible objeto huérfano, sin sobrescribirlo.
- Descarga autenticada: primero el PDF canónico sellado, y solo si no existe, el informe histórico explícitamente marcado. PROPIETARIO puede descargar, **no** emitir.
- El renderizador agrega en cada página "INFORME HISTORICO - EMISION POSTERIOR - NO ES SELLO ORIGINAL" y la fecha real de emisión.
- No se añaden snapshots retrospectivos a parking_notification_dispatch y no se cambia release_state, estado, puntuación, fechas, vivienda, actor o seguimiento.

## Activación (requiere una aprobación explícita aparte)

1. Revisar diffs, código, permisos, test, PDF sintético y CI en el PR Draft contra supabase-poc.
2. Validar npm test, npm run check:frontend, npm run build:vite y pruebas de PostgreSQL **aislado**, con migración versionada.
3. Auditar que las fotos originales de 3265NKS siguen disponibles y coinciden con file_objects (no confiar solo en que aparezcan miniaturas).
4. **Sin tocar remoto todavía:** ensayar en una instancia local los roles ADMIN, ROOT, CONTROL, PROPIETARIO, los límites del tamaño y fuentes modificadas entre preview/upload.
5. Con aprobación expresa, aplicar migración a Supabase compartido PRE/PRO; desplegar Edge/Pages según plan coordinado; mantener PARKING_HISTORICAL_PDF_REISSUE_ENABLED=false hasta comprobar.
6. Con nueva autorización expresa, habilitar solamente el UUID piloto en PARKING_HISTORICAL_PDF_ALLOWED_IDS, hacer preflight, revisar y confirmar el PDF de 3265NKS.
7. Verificar pdf_sha256, fecha real, archivo en Storage, consulta desde ADMIN y descarga desde PROPIETARIO. Confirmar que no cambió ningún dispatch ni correo.
8. Ampliar a los demás casos **solo** tras revisión individual de evidencia, sin carga masiva automática.

## Verificaciones SQL de solo lectura

~~~sql
select incident_id,community_id,document_kind,object_path,
       pdf_sha256,source_sha256,issued_at,issued_by,
       original_created_at,original_closed_at,evidence_count
from public.parking_historical_pdf_issuances
where incident_id='82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid;
~~~

No liberar correos held, no reenviar sent, no aprobar PR #203 de PDFs reconstruidos, no activar cierre automático por antigüedad y no regenerar los PDFs realmente sellados.

## Limitaciones conocidas

- El documento nuevo se basa en los datos **actualmente conservados**, cuya fidelidad exacta al cierre original no puede garantizarse en todos los campos. La marca visible y la huella de origen evitan afirmar que es una copia histórica original.
- El servidor valida estado, datos y existencia de evidencias; el renderizado del contenido se realiza en frontend bajo la revisión del administrador. Las pruebas deben verificar el documento emitido, no solo el hash.
- Storage y PostgreSQL no forman una transacción atómica única; ante fallo entre carga e inserción de metadatos, bloquear e investigar el objeto huérfano.
- Las versiones previas del frontend y Edge en PRO pueden estar en otro commit: auditar el comportamiento compartido antes de aplicar cualquier migración, Edge o flag.
