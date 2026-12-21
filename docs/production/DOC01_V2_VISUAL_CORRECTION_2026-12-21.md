# DOC-01 V2 - Rectificacion visual sin sobrescribir la emision historica

**Estado:** propuesta de codigo en PRE (no desplegada). No aplicar migracion remota, desplegar Edge ni habilitar flags sin autorizacion separada.

## Hallazgo confirmado

La primera emision historica de 3265NKS ya existe y debe conservarse intacta:
- Incident ID: 82e98a03-9a8f-4a96-bb6f-b3233b769272
- Emision V1: 2026-12-21T11:14:27.430697Z
- Ruta: 0068edd8-0a83-4579-a9c1-1a3e099c8512/incidents/82e98a03-9a8f-4a96-bb6f-b3233b769272/informe-historico-emision-posterior.pdf
- SHA-256: 4c31bb1e566e3f72862979179f76f98156a25369b12fd49235a3833dac29ab43
- Archivo presente en Storage. No modificar datos de incidencia ni notificaciones.

El PDF V1 superpone el sello historico a los encabezados de ambas paginas.

## Solucion tecnica

1. Reservar un margen inferior de 25 mm SOLO para informes historicos, en lugar de 17 mm de los PDFs oficiales originales. Dibujar sello y fecha en y=277,281 mm (linea de pie en y=285). Nunca en el encabezado. La edicion V2 se identifica en cada pagina como rectificada y no sellada al cierre.
2. Una tabla adicional, parking_historical_pdf_corrections, almacena una unica V2 por incidencia con SHA de original, SHA de V2, huella de datos, actor, fecha y motivo PRESENTATION_HEADER_OVERLAP. Sin UPDATE/DELETE y sin acceso anon/authenticated.
3. Guardar V2 como informe-historico-emision-posterior-v2.pdf, sin sobrescribir ni borrar el original. UPLOAD con upsert:false. Si falla la escritura de metadatos despues de Storage, bloquear y revisar objeto huerfano.
4. Preflight V2 valida original, huella de fuente identica a V1, existencia de evidencia y ausencia de sello oficial. Solo ADMIN/ROOT; flag NUEVA PARKING_HISTORICAL_PDF_CORRECTION_ENABLED=false por defecto y allowlist PARKING_HISTORICAL_PDF_ALLOWED_IDS (solo 3265NKS).
5. La descarga normal prioriza PDF oficial canonico; de faltar, V2 si existe y sino V1. La primera emision permanece accesible al administrador mediante una operacion autenticada separada.
6. No cambiar estados, fechas, fotos, puntos, notas, outbox, cron ni correos.

## Plan de autorizaciones

- Revisar CI, Deno, SQL aislado, permisos, pruebas de integridad, renderizado visual y PRE/PRO shared-edge diff; NO fusionar sin revisar.
- Solo tras autorizacion expresa: aplicar exclusivamente migracion 20261221123000_historical_pdf_visual_correction_v2.sql al Supabase compartido. Verificar RLS/trigger.
- Solo tras autorizacion expresa: desplegar frontend PRE y una sola Edge Function, sin habilitar la nueva bandera.
- Solo tras autorizacion especifica para V2: activar flag y confirmar allowlist unica, abrir el detalle 3265NKS, descargar V1, revisar V2 pagina por pagina y confirmar guardado.
- Verificar V1 intacta (SHA citado), V2 en objeto independiente, descarga PROPIETARIO a V2, acceso ADMIN a V1 y cero emails/cambios de dispatch.
- Desactivar la bandera de correccion inmediatamente tras la prueba.

**Atencion:** la migracion V1 fue aplicada manualmente via SQL Editor. Reconciliar historial de migraciones antes de futuras operaciones db push.

## Consulta READ ONLY despues de instalar la nueva migracion

    select i.incident_id, i.issued_at as emision_v1,
           i.pdf_sha256 as sha_v1, i.object_path as ruta_v1,
           c.issued_at as emision_v2, c.pdf_sha256 as sha_v2,
           c.object_path as ruta_v2
    from public.parking_historical_pdf_issuances i
    left join public.parking_historical_pdf_corrections c on c.incident_id=i.incident_id
    where i.incident_id='82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid;
