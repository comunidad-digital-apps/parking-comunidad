# Vivienda asociada frente a vivienda históricamente sellada — 10/12/2026

**Motivación real:** incidencia `f2684f2c-2c43-4531-a744-db2ea007ef7d` (matrícula 5786JNL, creación 10/12/2026 10:24 Europe/Madrid). El operador contrastó por SQL: `incidents.dwelling_id=1ec3981a-d0f4-4c7c-af11-b133f0506a4c`, vivienda actual Bloque 3, 1A, `dwelling_attributed_late=false`, `dwelling_attributed_at=null`, `responsible_at_event_user_id` no nulo y coincidente con `parking_notification_dispatch.owner_user_id`. No había `event_snapshot.official_document`. Edge v67 sí devuelve `PLATE` y `DWELLING`, pero el PR #108 descartaba la vivienda por ausencia del sello.

## Contrato de evidencia
**sealed:** el `official_document` v1 existe, es coherente con ID de comunidad/caso, evento/timestamp, contiene ID de vivienda y destinatario propietario original activo. `dwellingVerified=true`; no se consulta inmueble actual.

**corroborated:** solo cuando no exista sello, se permite mostrar el inmueble actual si coincide el responsable capturado al evento con el destinatario original, propiedad activa, vivienda dentro de la comunidad, responsable actual de la vivienda igual al de origen, existe vivienda desde antes de `incidents.created_at`, `dwelling_attributed_late=false`, `dwelling_attributed_at=null`, y el evento apertura concuerda con `incidents.created_at`. En cierre se exige además un despacho de apertura original cuyo owner y tiempo coincidan. `dwellingVerified=false` y `dwellingSource='corroborated'`. Es una **corroboración, no evidencia inmutable del ID de vivienda inicial**: una modificación manual posterior sin marca de atribución tardía podría no detectarse. Esta limitación aparece expresamente en previsualización ADMIN.

**unknown:** cualquiera de las condiciones falla, no hay propietario original verificable, hay asignación posterior, comunidad/propietario no coinciden o un sello está presente pero inválido. Resultado: «No identificada».

## Alcance del cambio
- Ajustar exclusivamente `incident-email-fields.ts`, exportar `dwellingSource` en la respuesta preview ADMIN y mostrar advertencia cuando `corroborated`.
- El HTML operativo mantiene **exactamente** `DWELLING`; no se agregan variables a Resend. Las cinco plantillas —sobre todo Weekly y su XLSX— quedan sin modificaciones.
- Pruebas fixture: caso sin sello con owner original, sello válido prioritario, firma/sello inválido, vivienda atribuida tarde, cambio de propietario actual, vivienda futura, cambio de comunidad, primer despacho de cierre ausente/desalineado, sin acciones sobre tablas reales.
- No se realizan envíos, Cron, migraciones, cambios de secretos, reseal retrospectivo ni replay de eventos.
- PR Draft en `supabase-poc`. Fusionar y desplegar una nueva Edge requiere autorización por separado después del CI y comprobación de los flags de salida.

## Mejora futura independiente
Congelar `dwelling_id` y etiqueta de vivienda **al crear la incidencia** en la misma transacción del evento, en snapshot inmutable, validando asignación tardía de forma separada. Requiere diseño, migración y evaluación del impacto sobre Supabase compartido PRE/PRO; queda fuera del cambio actual.
