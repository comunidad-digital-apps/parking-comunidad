> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Cierre operativo integral — QR Parking Comunidad
Fecha de corte: 11/12/2026. **Registro de entrega y autorizaciones pendientes; no es una orden de envío ni de mutación de incidencias.**

## Objetivo del cierre
Cerrar tres frentes reales en orden: (1) PDFs de correo con descarga directa y nombre idéntico al botón, en PRE y PRO, (2) corrección y unificación de incidencias por ROOT sin pérdida de evidencia, (3) primer correo autorizado y activación solo de **eventos nuevos**. No reinterpretar «unificación» como migración Sheet→Supabase.

## Estado comprobado y fuente
- PRE: `supabase-poc@7ba568e`; PR #117 fusionado; Pages publicado; Edge `parking-notifications` **v75 ACTIVE** acreditada por el operador el 11/12. PRE preflight Resend 5/5, cinco previews sintéticas correctas y evento live inspeccionado.
- PRO: `main@10e581e`; PR #118 fusionado; Pages y Smoke Pages success; operador verificó descarga directa PDF desde `PDF_URL`. Fallo detectado: el nombre descargado `Informe_Incidencia_UUID.pdf` no coincide con la descarga de la aplicación.
- Este release corrige el nombre con **la misma función `incidentPdfFilename(row)`** que usa el botón; busca el expediente mediante las acciones ya autenticadas `listIncidentsPayload` (ROOT/ADMIN) o `ownerBundle` (PROPIETARIO), con estado Cerrada; nunca usa matrícula/vivienda procedentes de parámetros URL. El PDF se obtiene únicamente por `downloadIncidentPdf`, URL firmada del bucket privado y verificación de bytes. PRE adoptará el mismo modo directo que PRO. No requiere cambiar los cinco HTML Resend ni el backend.
- Migración `20261210204000_root_incident_maintenance.sql`: **aplicada y comprobada** en base compartida; GUI ROOT accesible, ADMIN sin operación ROOT, pruebas pgTAP aisladas. **Falta realizar una corrección/merge real autorizada**.
- `20261209183000_official_document_event_seal.sql`: **NO aplicada**; no arrastrarla en `db push`.
- Último snapshot comunicado: 33 live pending y 11 recovery held. No son envíos aprobados. Cuatro secretos seguros: `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_TEST_MAIL_ENABLED=false`; Cron ID 1 inactive. Verificarlos otra vez antes de la activación.
- Cinco aliases Resend publicados, Weekly sin cambios. No confundir preflight/preview con `delivered`.

## Fase A: PDF PRE/PRO
1. CI `npm test`, prueba directa aislada por roles y bundle reproducible verde. Para la misma incidencia, comprobar que el botón convencional y `PDF_URL` guardan idéntico nombre: `Informe_<vivienda>_<matrícula>_<UUID>.pdf`.
2. Validar con sesión abierta y tras login. `CASE_URL` continúa navegando al expediente; `PDF_URL` muestra solo el estado de descarga con botón «Descargar de nuevo», sin pantalla de incidencia.
3. No hacer merge/deploy al frontend afectado sin CI y revisión por rama. PRE y PRO se despliegan desde ramas distintas, aunque comparten la Edge.

## Fase B: ROOT real — corrección y unificación
1. Desde ROOT seleccionar las dos incidencias exactas ya reservadas (la del 09/12 con matrícula corregible y la del 10/12 que representa otra ocurrencia). No codificar IDs ni datos personales en PR/documentación pública.
2. Generar exportación/snapshot autorizado de ambos expedientes, fotos, seguimientos, timestamps, estado, dispatches y auditoría. Comprobar que no hay `sending`.
3. Hacer **preview no destructiva** con la RPC ROOT existente; revisar fingerprint, principal/secundaria y diferencias. No suponer que corregir matrícula da permiso para unificar.
4. **Aplicar solo tras confirmación expresa del caso exacto por el operador**. Validar que la principal conserva dos ocurrencias, fotos y fechas; secundaria permanece trazable `merged_into_incident_id`; seguimientos y auditoría completos, sin duplicados. Dispatches pendientes secundarios obsoletos; ningún evento enviado reescrito ni correo generado por la operación.
5. Con error o fingerprint cambiado: detener; no reintentar a ciegas ni editar directamente SQL.

## Fase C: correos reales
1. Revalidar 5/5, enlace PRO, foto CID, destinatarios/CC y URL PDF privada. El ADMIN de prueba fue verificado por el operador; no registrar su dirección real ni su ID en fixtures, PR o logs públicos.
2. Preparar allowlist para **un solo** evento real elegible y el ADMIN exacto, con `PARKING_TEST_MAIL_ENABLED=true`, `PARKING_TEST_MAIL_LINKS_VERIFIED=true`; mantener operativos OFF, grouped OFF, dry-run ON, Cron inactive. Inspeccionar preview y hash; confirmar explícitamente correo y acción. Es una escritura one-shot privada y un envío real; **requiere aprobación específica**.
3. Confirmar entrega efectiva en buzón/Resend (accepted no equivale a delivered); no repetir ante timeout ambiguo. Volver `PARKING_TEST_MAIL_ENABLED=false` tras la prueba.
4. Corregir el Cron `* * * * *` (cada minuto), si se desea cada 15 minutos, **antes de activarlo**. Revisar corte UTC y elegibilidad del worker, política de destinatarios y deduplicación, con un mecanismo de activación que excluya 33 live anteriores y 11 recovery held.
5. Autorizar por separado activación de mensajes **nuevos**, cambios de flags y Cron. Validar los primeros casos y disponer de rollback inmediato: kill switch OFF y desactivar Cron. No liberar lote antiguo por defecto.

## Límites / no incluido
- No ejecutar `db push` del directorio completo; no publicar HTML de Resend ni tocar Weekly; no enviar notificaciones por la mera previsualización.
- No ejecutar el cutover Sheet→Supabase/JIT ni cambiar Apps Script, URL `/exec`, TinyURL o QR impresos: es **otro proyecto de migración**, con XLSX fresco, reconciliación, E2E y aprobación específica (ver `MIGRATION_STATUS.md` raíz).
- PRE/PRO comparten Supabase: cualquier cambio de flags, SQL, Cron o Edge afecta a ambas.
- La preparación del release no equivale a confirmación de recepción de correos ni a unificación aplicada.

## Definición de «cerrado»
PDF PRE y PRO correcto y con nombre idéntico; una corrección/merge ROOT real revisada y auditada; una prueba real de correo recibida en el ADMIN elegido; envío futuro habilitado de forma controlada SOLO para eventos nuevos, con cola histórica retenida, sin duplicados ni cambios fuera de alcance; registros de revisión, resultado y rollback.
