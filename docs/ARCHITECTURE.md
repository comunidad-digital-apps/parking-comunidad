> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Arquitectura verificable — QR Parking Comunidad

> Corte: 2026-12-09. Este documento describe **contratos y límites de componentes**; el estado puntual está en [MIGRATION_STATUS.md](MIGRATION_STATUS.md). Para contexto y normas de continuidad, ver [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md). No copiar aquí claves, emails, matrículas, URLs firmadas o datos de incidencias reales.

## Componentes y fuentes de verdad

| Capa | Responsabilidad | Código/referencia |
|---|---|---|
| Frontend | Administración, propietario, CONTROL, QR, consultas y PDF interactivo | `assets/js/supabase/entry.js`, `assets/js/admin/incidents.js`, `assets/js/admin/incident-pdf-renderer.js` |
| Persistencia | Incidencias, seguimiento, viviendas, responsables históricos, RLS, notificaciones agrupadas | Supabase PostgreSQL; [modelo de datos](SUPABASE_DATA_MODEL.md), `supabase/migrations/` |
| Evidencias | Fotografías privadas y referencias `file_objects` | `parking-private`; `assets/js/supabase/evidence.js` |
| Informes | PDF/XLSX privados | `parking-private-reports`; `parking-notifications/index.ts` |
| Comunicaciones | Un evento, un mensaje agrupado, destinatario To y CC, Resend con bloqueo operativo | `parking_notification_dispatch`, `grouped-dispatch-worker.ts`, `grouped-mail.ts`, `resend-mail.ts` |
| Legado | Google Sheets, Apps Script, Drive/Docs, backup y bridge | Proyecto Apps Script **externo al conjunto `legacy-apps-script/`**; [bridge](LEGACY_APPS_SCRIPT_BRIDGE.md), [inventario](ORIGINAL_APPS_SCRIPT_ZIP_INVENTORY.md) |
| Hosting | GitHub Pages; main → PRO frontend; supabase-poc → PRE frontend | `.github/workflows/deploy-pages.yml` |
| Datos públicos | QR y recursos publicados | `parking-public` — no confundir con los buckets privados |

**El despliegue de una rama frontend no despliega automáticamente la Edge Function de Supabase.** Verificar versiones y puertas de activación en cada entorno por separado.

## Flujos de extremo a extremo

### Alta de incidencia (apertura)

```text
CONTROL/ADMIN → subir fotos a parking-private (rutas pendientes)
  → RPC save_parking_incident_candidates → INSERT incidents
  → trigger parking_grouped_incident_events → parking_notification_dispatch
     (evento + snapshot RESUMIDO; no PDF completo)
  → frontend registra file_objects (después del INSERT)
  → [PENDIENTE] sellar expediente completo y preparar PDF oficial
  → parking-private-reports/.../opening-<dispatch>.pdf
  → worker agrupado, solo tras puertas operativas y aprobación aplicable
  → Resend (un mensaje, To/CC, PDF adjunto)
```

El orden de foto/RPC/`file_objects` es crucial: el trigger se ejecuta **antes** del registro de evidencias. No reconstruir una apertura antigua con seguimientos/fotos posteriores. A fecha de corte, **no se ha completado la generación automática de apertura**. El contrato de integridad está en `official-event-document-contract.ts` (PR #94): la mera existencia del contrato no significa que el productor lo genere.

### Cierre de incidencia

```text
ADMIN → closeIncident RPC → estado Cerrada + trigger grouped incident.closed
  → frontend: genera informe completo con renderer oficial jsPDF
  → Edge action upload-pdf → parking-private-reports/.../informe-oficial.pdf
  → worker grouped (PR #96): congela copia byte-idéntica, si falta
     .../closing-<dispatch>.pdf → adjunta a Resend tras gates
```

La ruta `informe-oficial.pdf` procede del flujo protegido existente y **su preparación actual depende de la UI**: no se debe describir como autónoma del servidor ni asumir que exista para cada cierre. El worker falla cerrado si falta. `upload-pdf` también actualiza referencias de outbox heredado, pero no sustituye el flujo grouped. Las copias de cierre no deben sobrescribirse.

### Recuperaciones y otros eventos

`recovery/held` no es elegible para enviar; la aprobación exige revisión explícita y **no** puede derivarse de un merge. `request.created`/`request.resolved` usan plantillas sin PDF, `weekly.report` usa XLSX existente. No reutilizar el generador de PDF antiguo `incident-event-pdf.ts` como adjunto operativo; el worker PR #96 lo excluye. Ver [seguridad de migración Resend](RESEND_MIGRATION_SAFETY.md), [checklist de activación](NOTIFICATIONS_ACTIVATION_CHECKLIST.md) y [operación](RESEND_OPERATIONS_RELEASE_PLAYBOOK_2026-12-08.md).

## Propiedad de datos y seguridad

- La base Supabase es la fuente de verdad de incidencias y miembros; las hojas antiguas **no** se presuponen sincronizadas.
- Escaneo QR (`qr_controls`) y consulta de matrícula (`plate_controls`) son hechos distintos; ver [fuentes de controles](INCIDENT_LAST_CONTROL_SOURCES.md).
- `parking-private` y `parking-private-reports` deben permanecer privados; usar autorizaciones server-side, lectura por Storage y vínculos firmados de vida corta.
- `parking_notification_dispatch` es la cola agrupada vigente para el nuevo flujo; `parking_notification_outbox` permanece como legado/auditoría, sin reactivar sus triggers.
- Las fotografías son datos sensibles: verificar pertenencia a comunidad, objeto, integridad, periodo histórico, tamaño y permiso; no persistir URLs firmadas en snapshots.
- No declarar un correo `entregado` solamente porque Resend acepte la solicitud. Los errores ambiguos se retienen para reconciliación manual.

## Comprobación antes de cerrar funcionalidad

1. Crear incidencia con varias fotografías y sin seguimientos posteriores; corroborar PDF de apertura **completo, inmutable y privado**, visualmente idéntico al oficial.
2. Cerrar incidencia con seguimientos y fotografías; corroborar PDF de cierre oficial, copia byte-idéntica, historial y cálculo de cumplimiento.
3. Probar caminos sin foto, sin PDF, objeto ajeno, roles revocados, ejecución repetida y cierre durante preparación: **ningún correo** en casos bloqueados.
4. Verificar las puertas efectivas en Supabase desplegado, sin cambios de cron ni aprobación de recovery; probar comunicaciones solo con autorización explícita.
5. Contrastar GitHub, CI, despliegue Edge y artefacto almacenado; el merge por sí solo no prueba disponibilidad remota.

## Preparación al alta (implementación incremental propuesta)

Tras el registro de `file_objects`, la UI solicita la preparación del PDF de apertura sin interacción adicional. El backend **no acepta** un expediente con seguimientos, un evento histórico o no pendiente, un rol ajeno, un conjunto parcial de fotos o un objeto ya congelado con bytes diferentes. Un fallo conserva la incidencia pero no habilita su envío. Esta integración es segura para el camino normal de UI; para garantía de recuperación de pestañas interrumpidas se requiere aún un sellado y renderizado autónomo en el servidor (no implementado por esta fase).

## Adaptador Deno y preparación independiente de los correos (PR en revisión)

```text
parking_notification_dispatch (live / approved / pending)
  -> event_snapshot.official_document (contrato histórico congelado)
  -> carga privada de imágenes + verificación hash SHA-256
  -> renderer oficial compartido + jsPDF (servidor)
  -> parking-private-reports/{community}/incidents/{id}/{opening|closing}-{dispatch}.pdf
  -> vinculación inmutable a dispatch
  -> worker grouped con puertas de mail preexistentes (SIN cambio de activación)
```

El preparador solo se ejecuta con el nuevo interruptor `PARKING_DOCUMENT_PREPARATION_ENABLED=true`, que continúa sin activar. **No existe productor SQL de `official_document` aún**: la capa de preparación falla cerrada. La creación histórica completa requiere una captura atómica y comprobación de evidencias antes de conectar esta ruta. No asumir que `tick` está en Cron activo.

## Captura de evidencias al origen — futura migración

`uploadPhoto` → hash SHA-256 del archivo privado; `registerEvidence` → `file_objects.sha256` y `metadata.expected_count`. Al completar todas las fotografías, un trigger SQL opt-in por fecha de instalación sella los datos de apertura, incluidos vivienda y puntuación, solo para eventos futuros. Al cerrar, congela información de cierre y seguimientos sin reconstruir datos históricos. El adaptador Deno del PR #99 lee ese snapshot e invoca exclusivamente `incident-pdf-renderer.js`. El mailer nunca genera PDF.

## Propietario exclusivo del PDF de notificaciones (diseño consolidado para PR #100)

```text
Web (alta/cierre y fotos con SHA-256) -> Supabase (datos históricos sellados)
                                     -> preparador Deno -> único incident-pdf-renderer.js
                                     -> archivo privado de evento
                                     -> copia canónica final con los mismos bytes (solo cierre)
                                     -> Resend, exclusivamente tras controles y autorización
Web (manual) -> mismo incident-pdf-renderer.js para vista/descarga local
```

La UI deja de generar o subir PDFs automáticos tras cerrar o abrir. El backend `upload-opening-pdf` desaparece. El servidor rechaza la existencia de un PDF canónico distinto, evitando divergencia documental. Los apartados históricos sobre el antiguo flujo UI→Edge corresponden a PR #98 y quedan sustituidos por este diseño en la rama #100. **NO desplegar la web por separado del backend/migración.**

## Contrato de correo operativo 2026-12-10 (rectifica las iteraciones antiguas)
`incident.created` → matrícula desde `event_snapshot.infraction_plate || observed_plate`, vivienda desde `event_snapshot.official_document` v1 sellado (si falta: «No identificada»), fecha/hora Europe/Madrid, fotografía original `cid:incident-photo`, enlace autenticado; **sin PDF adjunto**.
`incident.closed` → matrícula del snapshot, vivienda solo si documento del mismo evento sellado y coherente, ambas fechas/hora; enlaces al expediente y PDF oficial (no se adjunta PDF).
`request.created`/`request.resolved` → `requests.origin_plate` y `requests.dwelling_id` obligatorios; error bloquea ese evento. En resolución hay dos fechas/hora. `weekly.report` conserva XLSX inmutable adjunto desde Storage.
`assets/js/admin/mail-test.js` valida alias, conjunto exacto de variables, marcas de tiempo, identidad y `registrationAt`. Edge anterior con cuatro variables → error visible y bloqueo de prueba. Backend conserva controles propios; frontend no sustituye autorización.
**Límite histórico:** migración `20261209003000` solo congeló matrículas, descripción y acción; no acredita viviendas anteriores. Solo aceptar `official_document` v1 sellado con comunidad, caso, tipo y tiempo del evento. No usar `incidents.dwelling_id` ni `dwellings.responsible_user_id` actuales. [Plan](MAIL_PREVIEW_CONTRACT_RELEASE_2026-12-10.md).

## Resolución de vivienda sin sello: evidencia graduada (10/12/2026)
En emails de incidencias, priorizar `event_snapshot.official_document` v1 consistente (`sealed`). Cuando falte, `incident.created` puede mostrar una vivienda de `incidents.dwelling_id` **solo como `corroborated`**, si el despacho fue emitido en la creación, `dwelling_attributed_late=false`, `dwelling_attributed_at IS NULL`, responsable original coincide con el propietario del despacho y el responsable actual de la vivienda, la vivienda existía antes y pertenece a la comunidad y el correo sigue dirigido al propietario original activo. Para cierre, también debe concordar el dispatch de apertura. Si hay sello presente pero inválido, no usar fallback. Si falta cualquier condición, `unknown`: «No identificada».
El indicador `dwellingVerified` **solo es true para `sealed`**; `dwellingSource` clasifica `sealed`/`corroborated`/`unknown`. La vista previa ADMIN explica la incertidumbre de `corroborated`. `DWELLING` mantiene el mismo contrato HTML. Esta heurística NO demuestra ausencia de ediciones manuales históricas; la integridad definitiva requiere captura inmutable de `dwelling_id` al crear el evento. Sin migración, flags, cron o envíos en el presente cambio.

## Índices independientes por ámbito — 2026-12-10
`parkingScore(rows,options)` es el motor común; no debe alterarse la fórmula para resolver diferencias visuales.
- Vivienda: `rows.filter(ID_Vivienda===homeId)` incluye casos atribuidos a la vivienda, incluso si la titularidad histórica no está identificada.
- Propietario: `rows.filter(ID_PropietarioAlHecho===ownerId)` incluye solo casos con responsable histórico. No se sustituye por `home`, aunque el propietario actual tenga un solo inmueble.
- La igualdad `aligned` es un estado derivado de conjuntos idénticos de casos, no una operación para forzarla. El índice puede coincidir matemáticamente por casualidad sin que los historiales coincidan.
- Las fichas de incidencia y vivienda comparten `parkingOwnerScoreScope`; la agrupación «Por propietario» usa la clave de responsable histórico, así que las fichas deben respetar ese mismo ámbito. Si no existen hechos atribuibles, mostrar «Sin atribución verificada» (en vez de 100/100 calculado sobre historial vacío).
Se conserva la no atribución retroactiva, deduplicación, ventana de 365 días, reglas v1 y cierre congelado. [Pruebas](COMPLIANCE_OWNER_HOUSING_SCOPE_2026-12-10.md).

## Contrato de índice de cartera del propietario (10/12/2026; sustituye ADR-17 inicial)
Diferenciar **propietario actual** (`dwellings.responsible_user_id`) y **responsable en el hecho** (`incidents.responsible_at_event_user_id` / `ID_PropietarioAlHecho`). El primero determina el ámbito agregado del índice por viviendas actuales; el segundo es evidencia documental que no debe alterarse al dar de alta matrícula posteriormente.
`parkingOwnerScoreScope`: `home = incidents[ID_Vivienda===selectedDwelling]`; `ownerDwellings = housing[ResponsableUserId===currentOwner]`; `owned = incidents[ID_Vivienda in ownerDwellings]`. Con una vivienda ambos conjuntos son idénticos y su nota es exactamente igual; con varias se llama **una sola vez** a `parkingScore(owned)`, usando deduplicación, puntos congelados, ventana 365 días y reglas existentes; no hacer promedio aritmético de porcentajes. Cada vivienda mantiene `parkingScore(home)`. La agrupación `Por propietario` emplea el mismo ID de propietario actual, no `ID_PropietarioAlHecho`. La ficha de vivienda debe recibir `ownerIncidents` por todas las viviendas de ese propietario, incluso las atribuidas después. El tratamiento de `unknown`/ambiguo sigue sin atribuir viviendas.
La función versionada `private.attribute_late_incidents_on_vehicle()` se dispara en `vehicles` tras alta/cambio de matrícula o vivienda; asocia incidentes con `i.type='Matrícula no registrada'`, `i.dwelling_id IS NULL`, coincidencia única de matrícula normalizada y misma comunidad. Deja intacto el responsable histórico, conforme a trigger `capture_incident_responsible`. No extender a matrículas ambiguas ni datos históricos sin aprobación específica de migración.

## Etiqueta canónica de vivienda para plantillas Resend — 10/12/2026 (contrato posterior a #112)

Las cuatro plantillas de correo (incidencia creada/cerrada, solicitud creada/resuelta) reciben `DWELLING` **limpio**, con formato visual `Bloque {block}, {floor} {apartment}` (ejemplos `Bloque 7, 1 A`; `Bloque 7, Ático A`). Se construye de columnas de vivienda estructuradas en `incident-email-fields.ts`, `admin-current-dwelling.ts` y `request-email-fields.ts`; cuando faltan, usar solo `display_name` validado como fallback, no interpolar valores inventados. `No identificada` continúa como valor de emergencia cuando no se acredita acceso seguro.

No añadir a `DWELLING` la cadena `(vivienda vinculada actualmente; sin constancia histórica)` ni ninguna anotación explicativa. Mantener separada la **procedencia**: `dwellingSource` = `sealed` / `corroborated` / `current` / `unknown`, y `dwellingVerified` como antes. La UI administrativa puede explicar que `current` no acredita asociación en la fecha del hecho. Las comprobaciones de comunidad, coincidencia única por matrícula original, propietario, evento original y sello oficial no se reducen. Destinatarios no se derivan de la vivienda actual; el texto compacto no convierte la asociación en prueba histórica.

Cambio únicamente de **presentación** y contrato de variable. No retroalimentar este label hacia incidentes, responsables históricos, PDFs sellados ni datos persistidos. Los cierres de eventos anteriores no se envían retroactivamente. Requiere CI, merge y nuevo deploy Edge `parking-notifications`; no SQL.

## Estado de despliegue — 11/12/2026

El SQL ROOT `20261210204000` está aplicado y protegido en la base compartida; la documental `20261209183000` sigue sin aplicar. Edge `parking-notifications` v74 ACTIVE y Pages PRE en `957913e`. Gates de correo y Cron permanecen bloqueados. No confundir estos despliegues con la integración productiva de Sheet/Apps Script: staging/JIT se validaron históricamente, pero el cutover continúa bloqueado. Ver [continuidad](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md) y [estado de cutover](../MIGRATION_STATUS.md).

## Anexo 11/12/2026 — identidad QR y autorización de estacionamiento (PR #126, sin desplegar)

La identidad QR pertenece al **vehículo** (`vehicles.qr_token`), no al Slot ni a la vivienda. `Activo` + Slot 1/2 + QR vigente, sujeto a la vivienda, es la condición para que el escaneo pueda devolver `AUTORIZADO`. El coche `Desasignado` conserva el token para futuras reasignaciones, pero el scanner devuelve **`VEHICULO DESASIGNADO`**. La mera lectura de un QR nunca concede autorización.

Las operaciones `public.assign_vehicle_slot` / `public.release_vehicle_slot` preservan los tokens al intercambiar o liberar plazas y deben ser **atómicas**, restringidas a vehículos de la misma vivienda y a estados Activo/Desasignado. El coche saliente libera Slot y conserva QR individual. Suspendido/Baja invalidan el token, no pueden cambiar Slot como si fueran reservas y necesitan reactivación administrativa con **token nuevo**. Una sustitución física nunca hereda el QR del anterior.

El guard `public.validate_temporary_period()` rechaza como Temporal cualquier placa ya registrada como habitual en la misma comunidad (PR #123, migración remota comprobada); no mezclar Temporal e intercambio entre coches propios. Restricciones de temporal por fechas y solapamientos intactas.

**Límites de arquitectura:** código propuesto en [PR #126](https://github.com/floresderiviera/parking-comunidad/pull/126), migración `20261211143000` aún sin aplicar. No modifica Edge, Resend, Cron, colas ni corte Sheet → Supabase. Guías: [manual ES](user-manual/Manual_Usuario_Parking_Comunidad_ES.md), [EN](user-manual/Community_Parking_User_Manual_EN.md), [modelo](SUPABASE_DATA_MODEL.md), [ADR-22](DECISIONS.md).

### Evitar doble normalización QR (PR #126, 11/12/2026)

La migración actualizada retira `vehicles_normalize_state_fields`, trigger previo a las actualizaciones que borraba el token de Desasignados **después** de que lo conservara `trg_vehicle_authorization_rules`. La función única `public.apply_vehicle_authorization_rules()` mantiene los controles de Moto, reservas, suspensión y baja. El registro de auditoría no cambia. Contrato y prueba: [QR/slots](VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md), `supabase/tests/038_qr_retention_slot_exchange.sql`.
