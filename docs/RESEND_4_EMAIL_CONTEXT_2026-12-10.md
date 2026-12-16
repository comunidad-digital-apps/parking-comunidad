# Resend: matrícula, vivienda y fecha/hora en cuatro correos

Estado: candidato para revisión. NO se ha publicado HTML ni desplegado Edge. Los cuatro HTML listos para revisión se entregan en el archivo Plantillas_Resend_Parking_4_Correos_Actualizados.zip. El informe semanal queda intacto.

## Variables exactas

- incident-notification: REFERENCE, INCIDENT_TYPE, PLATE, DWELLING, CREATED_AT, CASE_URL.
- incidencia-cerrada: REFERENCE, INCIDENT_TYPE, PLATE, DWELLING, CREATED_AT, CLOSED_AT, CASE_URL, PDF_URL.
- parking-request-notice: REFERENCE, REQUEST_TYPE, PLATE, DWELLING, CREATED_AT, CASE_URL.
- solicitud-resuelta: REFERENCE, REQUEST_TYPE, PLATE, DWELLING, CREATED_AT, RESOLVED_AT, RESULT, CASE_URL.

## Reglas

Incidencias: PLATE procede del snapshot inmutable de evento (infraction_plate y fallback observed_plate), nunca de vehículos vinculados hoy. Si no consta: «No consta». DWELLING solo si vinculación histórica del evento, propietario original destinatario y vivienda coinciden; si no: «No identificada». La foto inicial JPEG/PNG se adjunta mediante cid:incident-photo. El cierre incluye enlace autenticado separado al PDF, nunca PDF adjunto.

Solicitudes: matrícula y vivienda son SIEMPRE OBLIGATORIAS. La solicitud nace de un vehículo existente; requests.origin_plate captura la matrícula, requests.dwelling_id apunta a la vivienda original. En la creación y resolución se muestran ambas siempre; no se usa el registro actual del vehículo ni un propietario atribuido después. Si faltase uno por anomalía, bloquear solo ese envío y señalarlo para revisión, nunca insertar «No consta» o «No identificada». No confundir la vivienda de la solicitud con la identidad del propietario actual.

Fecha/hora: dd/mm/yyyy, HH:mm en Europe/Madrid. Cierre y resolución incluyen tanto fecha/hora de registro como fecha/hora de cierre o resolución; no se utiliza la hora de envío.

## Procedimiento de publicación

1. Revisar PR y CI y autorizar explícitamente merge y despliegue. Ningún correo se activa.
2. Comparar el HTML del ZIP con la versión publicada en Resend: los originales del ZIP provienen de una copia local anterior. Conservar alias, asuntos, remitente y posibles correcciones estilísticas posteriores. Registrar variables string exactas y publicar solo de forma coordinada con el backend compatible.
3. Mantener el worker bloqueado, Cron inactivo, sin cambios de secretos, SQL, colas, seis aperturas, 17 cierres históricos ni 11 recuperaciones.
4. Después, probar vista previa y, bajo autorización separada, un único envío a ADMIN verificado.

## Actualización 10/12/2026 posterior a merge
El estado inicial «candidato para revisión» es histórico: **PR #107 está fusionado** en `supabase-poc` (merge SHA `1718a008`), Pages PRE success. **Esto NO publica los HTML ni despliega Edge**. El ZIP de referencia es `Plantillas_Resend_Originales_Actualizadas_5_Correos.zip`, con cinco HTML y contrato validado offline, Weekly intacto.
Vivienda solo si existe sello `event_snapshot.official_document` v1 del mismo evento. Los antiguos snapshots resumidos no prueban vivienda; devolver «No identificada» sin consultar responsable actual. Matrícula desde infraction_plate/fallback observed_plate. Solicitudes mantienen matrícula y vivienda obligatorias. Ver [plan](MAIL_PREVIEW_CONTRACT_RELEASE_2026-12-10.md).

## Adenda post-v67: precisión de DWELLING en incidentes
Se introduce una clasificación de evidencia en el backend; no se modifican los HTML Resend ni el contrato de `DWELLING`. `sealed` usa `official_document` del evento; `corroborated` muestra la vivienda asociada con propietario/fecha original coherente, sin evidencia sellada, **sin afirmar certificación histórica**; `unknown` comunica «No identificada». Caso real motivador: 5786JNL, Bloque 3, 1A, sin atribución posterior ni sello, coherencia de responsable al evento. Viviendas de atribución tardía siguen sin mostrarse como originales. Cualquier activación/envío requiere autorización separada y las cinco plantillas —en particular Weekly— permanecen intactas. Ver [detalle](MAIL_ORIGINAL_HOUSING_CORROBORATION_2026-12-10.md).
