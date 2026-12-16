# Estado de migración y entrega — QR Parking Comunidad

> **Última observación consolidada: 2026-12-09.** No es un monitor en vivo: validar GitHub, Supabase y Apps Script antes de ejecutar cambios. Documento de control operativo complementario a [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md), [arquitectura](ARCHITECTURE.md) y [decisiones](DECISIONS.md).

## GitHub y PRE

| Entrega | Estado GitHub comprobado | Alcance / límite |
|---|---|---|
| #92 | Fusionado | `PROJECT_CONTEXT.md` |
| #93 | Fusionado | Extracción del renderer PDF oficial, sin adaptación automática Deno |
| #94 | Fusionado | Contrato de snapshot documental, **sin captura completa implementada** |
| #95 | Fusionado | Igualdad de manifest frontend/Vite |
| #96 | Fusionado | Worker grouped: sin fallback PDF reducido; reutiliza cierre oficial; apertura bloqueada si falta PDF |

El workflow `Deploy Parking Comunidad` de `supabase-poc` tras #96 terminó **success** (verificar run/commit antes de afirmar vigencia actual). Esto valida **GitHub Pages PRE**, **no** acredita despliegue Edge Functions ni correo operativo. `main` y `supabase-poc` representan PRO/PRE frontend según workflow; Apps Script y Supabase tienen versiones independientes.

## Supabase remoto: último estado comunicado

- Proyecto de referencia: `tefnzjvylcvffnorgzls`. Migraciones `20261208215000`, `20261208230500`, `20261209003000`, `20261209020500` figuraban instaladas remotamente. **No reaplicar.**
- Triggers grouped activos observados: `parking_grouped_incident_events`, `parking_grouped_request_events`, `parking_grouped_weekly_events`. `parking_request_owner_snapshot` sigue activo; no eliminarlo como si fuera productor de email.
- Cola observada el 09/12: **9 live/approved/pending** (7 aperturas, 2 cierres), **11 recovery/held/pending**. Conteos históricos, no actuales; `attachment_path=null` no demuestra ausencia en Storage.
- `cron.job`: `parking-notifications-every-15min` figuraba `active=false`, con expresión `* * * * *` (cada minuto si se activa). **No habilitarlo.**
- Cuatro Edge Functions desplegadas observadas: `legacy-auth-migrate`, `parking-admin`, `parking-backup`, `parking-notifications`. Se había observado divergencia entre exportación desplegada y PR #91. **Revalidar el código desplegado frente a #96 antes de cualquier envío.**
- Buckets: `parking-private` (fotos), `parking-private-reports` (PDF/XLSX), `parking-public` (QR públicos). RLS/Storage precisan pruebas por rol en cada versión.

## Apps Script y Sheets: último estado comunicado

- Proyecto Apps Script real incluye mucho más código que `legacy-apps-script/`; conserva backup y trabajos heredados de Docs/Drive.
- Se observaron tres activadores instalados: `runSupabaseDailyBackup`, `processIncidentDocumentQueue`, `processParkingBridgeDocumentCommandsWorker`; `Completed` no demuestra documentos generados.
- La pestaña `Incidencias` de `DDBB QR Comunidad` estaba vacía. No prueba ausencia de otros datos o consumidores.
- Propiedades visibles indicaban `PARKING_BRIDGE_DOC_COMMANDS=[]`, `PARKING_BRIDGE_MAIL_COMMANDS=[]` y flags MailApp desactivados; **no** son verificación actual exhaustiva. No eliminar los triggers sin inspección de consumidores y backup.

## Criterios de cierre funcional — correos con PDF completo

| Criterio | Situación al corte |
|---|---|
| Composición única oficial PDF | **Código integrado** (#93) |
| Contrato para snapshot íntegro y privado | **Código integrado, sin productor** (#94) |
| Worker no adjunta PDF reducido y aprovecha cierre oficial | **Código integrado, no se presume Edge desplegado** (#96) |
| PDF oficial de cierre sin intervención de UI | **Pendiente** (actualmente preparado desde la UI al cerrar) |
| PDF oficial de apertura después de fotos, congelado, sin seguimientos futuros | **Pendiente** |
| Renderizado Deno con imágenes privadas y paridad visual de apertura/cierre | **Pendiente** |
| Pruebas de extremo a extremo sin envío con Storage, permisos y formatos reales | **Pendiente** |
| Preflight destinatarios/plantillas/toggles y autorización de activación | **Pendiente** |
| Correo real controlado con adjuntos verificados | **No autorizado/pendiente** |
| Recovery histórica (11 held observadas) | **Retenida; no liberar** |

**Por tanto: NO declarar cerrada la automatización de email con documentos adjuntos.** La documentación no concede permiso para activar correos.

## Protocolo de ejecución para el cierre

1. Completar preparación autónoma de apertura y cierre sobre **snapshot inmutable validado**; prueba comparativa con el renderer oficial. No reconstruir aperturas usando el expediente vivo.
2. Probar roles, almacenamiento privado, bytes/fotos, fallos, idempotencia, cambio de estado y prevención de doble envío con fixtures sintéticos.
3. Confirmar desde Supabase **qué Edge Function y versión están desplegadas**, además de secretos/flags efectivos sin revelar sus valores.
4. Ejecutar preflight de Resend de solo lectura y revisión de destinatarios y documentos. Mantener `OPERATIONAL_EMAILS_DISABLED` y `PARKING_EMAIL_DRY_RUN` en modo seguro durante pruebas.
5. Solicitar aprobación expresa **para la activación y el alcance exacto de envíos nuevos**. Las 11 recovery se tratan mediante aprobación separada; no mezclar con live.
6. Verificar receipt de proveedor, reconciliar casos ambiguos y registrar resultado/rollback.

Runbooks: [activación](NOTIFICATIONS_ACTIVATION_CHECKLIST.md), [operación Resend](RESEND_OPERATIONS_RELEASE_PLAYBOOK_2026-12-08.md), [deploy PRE](PREPRODUCTION_DEPLOY.md), [validación migración](FINAL_MIGRATION_VALIDATION.md).

## Actualización incremental: preparación de apertura tras evidencias (PR en revisión)

Se propone la acción `upload-opening-pdf` (backend autorizado y sin envíos), invocada automáticamente por el frontend tras `saveIncident` y registro de `file_objects`. El backend verifica evento `live/approved/pending`, ausencia de seguimientos, edad máxima de 20 min, rutas privadas exactas y almacenamiento inmutable. El renderer compartido rechaza fotos no disponibles en este flujo. **No se considera cerrado**: depende de que la sesión del navegador finalice; falta generación autónoma por servidor, verificación visual con fotos reales, despliegue Edge controlado, preflight y pruebas de envío autorizado. Ningún cambio sobre 11 `recovery/held`.

## Actualización: servidor documental opt-in (PR en revisión)

El adaptador del PDF oficial y preparador del worker son componentes reutilizables, pero **todavía NO completan** la generación autónoma en producción. El preparador `PARKING_DOCUMENT_PREPARATION_ENABLED` permanece apagado y solo procesa snapshots `official_document` completos. Los snapshots SQL actuales son resúmenes; se bloquean sin generar falsos documentos. No autorizar un despliegue ni correo hasta que haya contrato sellado, paridad visual y tests operativos con datos sintéticos.

## Captura de documentos oficiales y evidencias (PR dependiente, en revisión)

Se propone una migración **no aplicada** que sella `event_snapshot.official_document` después de que `file_objects` contenga el conjunto completo de fotografías iniciales, cada una con SHA-256, y en el cierre, usando el expediente abierto congelado más seguimientos y fotografías completos. No reconstruye incidencias anteriores a un corte temporal almacenado en el momento de aplicar la migración. No activa emails, Cron o liberación de `recovery/held`.

La aplicación registra ahora SHA-256 de los bytes exactos subidos y el número total esperado de fotografías para incidencias y seguimientos. El preparador Deno del PR #99 verificará de nuevo esos hashes contra Storage antes de generar el documento. Una misma evidencia puede corresponder a varios expedientes vinculados.

**Sigue pendiente**: validar el SQL en CI aislado, efectuar el despliegue controlado de SQL y Edge tras autorización, comprobar paridad de PDFs reales, compatibilidad de formatos y envío experimental. Mantener el generador de PDF **único** `assets/js/admin/incident-pdf-renderer.js`: el módulo Deno es adaptador, no una plantilla distinta.

## Decisión actual de corte (PR #100, en revisión; sustituye el estado temporal del PR #98)

Se propone eliminar **ambos disparadores automáticos de PDF en el navegador**. La UI conserva la descarga/visualización manual mediante el renderer oficial único. Solo Supabase prepara los PDF para notificaciones con snapshot congelado, fotografías verificadas y copia de cierre byte-idéntica para propietarios y correos. Se elimina el antiguo generador PDF reducido `incident-event-pdf.ts` y la carga automática de apertura `upload-opening-pdf`; quedan pruebas sintéticas para el mailer.

**ATENCIÓN:** el PR #100 no puede desplegarse como frontend independiente. Su código requiere la nueva migración SQL, la Edge Function de #99 y que el preparador documental esté operativo; de lo contrario, se posponen automáticamente los PDF de cierre y apertura. No fusionar hasta tener **CI de la rama de integración**, pruebas visuales y plan de despliegue ordenado aprobado. No activar Resend ni liberar recovery.

## Preparador documental — recuperación inmutable y elegibilidad (PR de robustez en Draft)

Revisión de código del 09/12/2026, posterior al PR #102. **Cambio propuesto, todavía no desplegado.** El preparador lee exclusivamente eventos `live/approved/pending` con `official_document` v1 completo y sin `attachment_path` antes de aplicar el límite del lote, para evitar que los snapshots resumidos anteriores al cutover bloqueen eventos nuevos. Si un PDF de evento ya existe en Storage pero la vinculación a dispatch falló, verifica sus bytes contra el renderer del snapshot antes de vincularlo; si difieren, falla cerrado y exige revisión. No crea generadores, no altera envío, SQL, Cron ni `recovery/held`.

Pruebas offline añadidas: exclusión de eventos antiguos, ausencia de starvation, recuperación del PDF huérfano sin sobrescritura y bloqueo por conflicto de bytes. **Pendiente:** CI del PR, comprobación de despliegue SQL/Edge, prueba visual con fotografías privadas y preflight de Resend. Mantener el flag documental apagado y correos desactivados hasta autorización operativa.

## Contrato de correos con enlaces/fotografía — 2026-12-09, candidato en revisión

- Las cinco plantillas dark/mint las actualizó el usuario en Resend. **No se ha verificado por API** la versión publicada ni se ha enviado un correo.
- `incident.created`: conserva `REFERENCE`, `INCIDENT_TYPE`, `CREATED_AT` y `CASE_URL`; el HTML muestra `cid:incident-photo`. El worker toma la foto principal desde `parking-private` usando `incidents.photo_url` y `file_objects` concordantes, sin URL pública. Acepta JPEG/PNG válidos, limita tamaño, verifica SHA-256 cuando existe y exige proximidad temporal. WebP falla cerrado hasta conversión controlada. Sin PDF adjunto.
- `incident.closed`: mantiene `CASE_URL` y añade `PDF_URL`, que abre la app con `viewPdf=1`. No adjunta PDF; si el final existe se descarga, si falta solo se prepara a partir de snapshot completo `parking-official-document-v1` y con flag documental activado, jamás desde el estado vivo.
- `request.created` y `request.resolved`: mantienen sus contratos; `weekly.report` conserva el Excel adjunto.
- Una puerta adicional **obligatoria** `PARKING_GROUPED_ALLOWED_DISPATCH_IDS` exige IDs UUID exactos previamente revisados. Sin lista válida no hay consulta ni envío por worker. La query excluye `origin=recovery`; `recovery/held` sigue retenido.
- Lote del 09/12: seis aperturas abiertas candidatas con evidencia principal y sin envío legacy observado; una apertura ya cerrada y 17 cierres históricos **fuera de lote**. Estas cifras son una instantánea del usuario, no aprobación de destinatarios/envíos. No registrar identificadores personales en documentación.
- Pendiente: CI frontend/Deno/pgTAP, prueba de imagen CID en correo sintético, preflight remoto de cinco plantillas, pruebas autenticadas por rol, verificar la Edge desplegada, despliegue coordinado aprobado y revisión explícita del lote.
- Durante toda revisión: `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_GROUPED_EMAIL_ENABLED` deshabilitado, `PARKING_EMAIL_DRY_RUN=true`, Cron inactivo, sin tocar 11 recuperaciones retenidas ni bases de datos.

## Corte 2026-12-10 — contratos de correo
| Componente | GitHub / código | Remoto |
|---|---|---|
| PR #105 | Fusionado; pruebas de correo en Configuración | Pages PRE desplegado; envío no autorizado |
| PR #106 | Fusionado; ROOT lectura independiente de membresía; envío solo ADMIN activo | Pages PRE desplegado; test flags no verificados |
| PR #107 | Fusionado; PLATE/DWELLING/fecha-hora en cuatro plantillas | Pages PRE success SHA `1718a008`; Edge compatible NO demostrada |
| `parking-notifications` | Código de #107 en `supabase-poc` | v66 ACTIVE a las 11:10 UTC comunicada; versión actual requiere lectura remota |
| Corrección frontend/identidad | Candidata en rama de revisión posterior a #107 | No desplegada ni fusionada |
| HTML Resend | ZIP local examinado, 5 contratos válidos | Publicación no acreditada; Weekly sin cambios |
| SQL `20261209183000` | Migración versionada | Instalación remota no demostrada; NO ejecutar |
**Diagnóstico:** el frontend nuevo muestra fallbacks de matrícula/vivienda cuando Edge antigua no devuelve el contrato completo. La corrección falla cerrada. Los eventos antiguos sin vivienda sellada permanecen «No identificada», no se reconstruyen con relaciones actuales. No se toca cola, flags, Cron, secretos ni recuperaciones. [Release gate](MAIL_PREVIEW_CONTRACT_RELEASE_2026-12-10.md).

## Post-v67, 10/12/2026 — corrección de atribución de vivienda en correos
Confirmado por capturas del operador: `parking-notifications` ACTIVE **v67**, desplegada desde commit `5201da79`; Cron job 1 `active=false`. La vista previa `incident-notification` ya muestra `PLATE`, `DWELLING` y fecha/hora, pero «No identificada» para 5786JNL pese a vivienda asociada en listado. SQL leído por el operador: Bloque 3, 1A; no atribuida posteriormente; destinatario del dispatch coincide con responsable al evento; no existe sello histórico. **No se han verificado los flags remotos de envío**, ni la publicación de HTML.
La corrección propuesta para PR nuevo agrega fuente `corroborated` junto a `sealed`/ `unknown`, sin modificar el esquema ni reatribuir expedientes. En ausencia de sello v1, solo se permite mostrar vivienda actual corroborada por original responsable, ausencia de atribución tardía, dueño actual coincidente y antigüedad de vivienda, con prueba independiente del despacho de apertura para eventos de cierre. `dwellingVerified=false` mientras no haya sello.
La corrección no está fusionada/desplegada. Cron y envíos permanecen sin cambios. [Criterios](MAIL_ORIGINAL_HOUSING_CORROBORATION_2026-12-10.md).

## Corrección de cálculo de índices — 10/12/2026 (después de Edge v68)
PR de revisión creado tras detectar 70/100 vivienda y 70/100 propietario en ficha aun cuando las agrupaciones usaban historiales distintos. El motor de puntos `parkingScore` **no cambia**; cambia únicamente la selección del conjunto `parkingOwnerScoreScope`: cada propietario utiliza solo incidencias con `ID_PropietarioAlHecho` verificado. Incidencias sin atribución permanecen en la vivienda y fuera de la puntuación personal; una única vivienda no fuerza igualdad. La coincidencia solo se explica si hay identidad real de casos. Si el propietario no tiene hechos atribuibles, ficha muestra «Sin atribución verificada».
No se han modificado SQL, triggers, datos, Cron, secretos ni proveedores. PRE mantiene Edge v68 confirmada por el operador antes de esta corrección; publicar la interfaz requiere fusionar y desplegar Pages con autorización normal del proceso. Documentación: [scope](COMPLIANCE_OWNER_HOUSING_SCOPE_2026-12-10.md).

## Actualización del PR #110 tras aclaración — 10/12/2026
La primera revisión del PR proponía un índice del propietario solo con `ID_PropietarioAlHecho`. **Queda sustituida.** Contrato aceptado: propietario actual con una vivienda = misma nota que la vivienda; con varias = `parkingScore` de la unión sin duplicados de incidentes de todas sus viviendas actuales. Al dar de alta vehículo de matrícula previamente no registrada, el trigger histórico versionado `vehicles_attribute_late_incidents` debería asociar sus incidencias sin vivienda si existe una coincidencia única, y esas incidencias pasan a computar para la vivienda y la cartera del propietario actual. Responsabilidad al momento del hecho queda separada y NO se modifica.
Estado de DB live del trigger/flags aún no comprobado; **no se ejecuta migración** ni regularización masiva. El PR #110 modifica motor de ámbito, vistas, adaptador de detalle y pruebas, sin desplegar. Edge v68/Resend/Cron permanecen sin cambios. No confundir code merge de Pages con actualización de Edge.

## PR en preparación — Validación Resend y vivienda actual en vista previa (10/12/2026)
Se añade una comprobación manual read-only de las cinco plantillas publicadas desde Configuración > Pruebas de correo. Exige `readOnly=true`, `preflightSendsNoMail=true`; presenta alias, variables, remitente, número de pendientes/retenidos y estado de puertas, **sin cambiar flags ni enviar**.
Se detectó también la brecha entre registro actual y vivienda histórica: un vehículo puede estar registrado y tener vivienda, mientras `DWELLING` del evento histórico permanece «No identificada». La vista previa incluirá `currentDwellingLabel` como **referencia separada** para incidencias abiertas y cerradas, obtenida de vínculo expreso del expediente o vehículo o coincidencia única de matrícula de snapshot por comunidad. No se convierte en vivienda histórica ni en destinatario original por inferencia. Las coincidencias ambiguas no muestran vivienda.
**NO confundir:** comprobar HTML publicado o mostrar vivienda actual no significa que el correo operativo pueda mostrarla como histórica. Pendiente investigar el registro real de la incidencia aportada por captura antes de cambiar `DWELLING`. 
Cambios requieren fusionar frontend y desplegar nueva `parking-notifications` sin habilitar correos; mantener Edge v68 hasta ese despliegue aprobado. No SQL, Cron, colas, alertas, tests reales ni cambios en Resend. Mantener el editor/unificador exclusivo ROOT en backlog.

## Continuidad posterior a merge #111 — vivienda incluida en variable DWELLING (10/12/2026)
PR #111 merged a `supabase-poc`, sha `33c1211c`, Pages PRE SUCCESS. Capturas del operador confirman que el frontend muestra vivienda actual de 0GCHRIS/8638GVT, pero el email sigue con `DWELLING=No identificada`: el #111 no cambiaba resolver histórico. Nuevo PR Draft en preparación: resolver fallback seguro con `dwellingSource='current'` y etiqueta visible `(vivienda vinculada actualmente; sin constancia histórica)` solo cuando el destinatario original tenga permiso para ver la relación actual, con matrícula única y comunidad coincidente. Si no, conservar `No identificada`. La foto/PDF, destinatarios y asunto no cambian.
Pendiente CI, merge y **nuevo despliegue de parking-notifications**. Sin ejecución de SQL, sin correos ni cambios de Cron, secrets, colas, flags o plantillas Resend. No enviar cierres antiguos. Ver [MAIL_DWELLING_CURRENT_FALLBACK_2026-12-10.md](MAIL_DWELLING_CURRENT_FALLBACK_2026-12-10.md).

## CI PR #112 — instalación Supabase CLI corregida (10/12/2026)
Rerun previo de `48588904123` correspondía al commit viejo `2e71fbe7`, por lo que repetía un fallo npm test ya corregido. En el commit actual `04e4183e` frontend estaba SUCCESS, pero el job `database` fallaba en `supabase/setup-cli@v1` con `version: latest`, sin llegar a ejecutar migraciones. Se migra el instalador en `.github/workflows/housing-case-validation.yml` a `supabase/setup-cli@v3` con Node 24, **CLI fijo 2.122.1** y paso `supabase --version`; mantiene la misma operación `supabase start` + `supabase test db` aislada. Este cambio afecta solo a CI; no actualiza la CLI del usuario ni la Edge remota. Pendiente comprobar ejecución CI nueva de PR #112 antes de merge/deploy. Correos bloqueados, Cron sin activar, SQL remoto intacto.

## Actualización 10/12/2026 — quitar coletilla de vivienda en correos

Después de fusionar PR #112 (`8faeeaf7`) y desplegar `parking-notifications` **v70 ACTIVE**, la captura PRE de cierre `8638GVT` confirmó que `DWELLING` incluye la vivienda, pero añadía `(vivienda vinculada actualmente; sin constancia histórica)`. El usuario solicitó **eliminar esa coletilla del contenido del correo** y uniformar el formato en **`Bloque 7, 1 A`**. Nuevo PR de presentación pendiente: aplicar el formato compacto a incidencias y solicitudes, incluyendo fuentes selladas/corroboradas/actuales; previsualización de ADMIN también lo refleja. Caso 0GCHRIS espera `Bloque 7, Ático A` cuando la fuente lo valide.

**Mantener metadatos de origen** (`dwellingSource=current|corroborated|sealed|unknown`, `dwellingVerified`) y advertencia de incertidumbre en la pantalla de administración. Ningún cambio a regla de privacidad/atribución, destinatarios, PDF, foto, scores, SQL, colas, flags, Resend HTML, Cron ni emails enviados. Si no hay vivienda segura, `DWELLING=No identificada`.

**Estado despliegue:** Edge v70 existente; nueva versión requerida **solo después de merge de este PR**. No asumir nueva Edge activa antes de la ejecución del usuario. Mantener `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_TEST_MAIL_ENABLED=false`, Cron ID 1 `active=false` (última confirmación, sin comprobar de nuevo en este cambio). No liberar cierres históricos/recoveries ni enviar correos. Validar en PRE con previsualización de `8638GVT`, `0GCHRIS` y pruebas de solicitudes.


## Entrega 1 — PR #114 CI verde, aún sin merge/deploy (10/12/2026)

Base: `supabase-poc@b20f71b` (#113). PR #114 Draft, rama `feat/mail-release-pre-validation-e1-rc3`. HEAD validado: `37a7d925a08ecf95c1eb0f2d0343ff802dd2d9d3`.

Validación confirmada:
- frontend completo: **SUCCESS**;
- npm test + i18n + local gate + builds + Deno check: **SUCCESS**;
- database aislada / migraciones / RLS: **SUCCESS**;
- templates offline: **SUCCESS**.

Estado remoto no cambia: no se hizo merge, deploy Edge, SQL, Cron, secrets, publicación Resend, recovery ni envío. La última Edge comprobada mediante descarga seguía en comportamiento #112/v70, con la coletilla larga en `DWELLING`; por tanto el formato compacto #113 y el contrato E1 siguen pendientes de despliegue autorizado. Próximo gate: revisión/merge del #114 solo con autorización, seguido de deploy Edge separado y validación PRE sin enviar.


## PR #115 — correo + mantenimiento ROOT, CI verde y sin aplicar (10/12/2026)

PR #115 permanece Draft contra `supabase-poc`. HEAD validado: `c9b6b4ff79d8c929b2c28bcd1b14d91f5c43b014`.

- Frontend/Deno: **SUCCESS**.
- Database aislada + migraciones + RLS + pgTAP: **SUCCESS**.
- Templates offline: **SUCCESS**.
- Nueva migración ROOT: versionada, **NO aplicada en el Supabase compartido PRE/PRO**.
- No cambios de datos reales.
- No secrets modificados.
- No Cron/recovery/envíos activados.
- Edge remota continúa en v71 hasta un despliegue posterior autorizado.
- Caso guía NH269WD/HM269WD permanece sin ejecutar.

## Estado vigente 11/12/2026 — posterior al rollout #115

**Esta sección sustituye las conclusiones de estado histórico anteriores, sin borrar el registro de decisiones.** Ver [continuidad 11/12](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md). PR #115 fusionado en `supabase-poc@957913e`, CI y Pages PRE correctos. Operador confirmó migración ROOT `20261210204000` **APLICADA** en Supabase compartido PRE/PRO (5 columnas, RPC y trigger) y documental `20261209183000` **NO aplicada**. Edge `parking-notifications` v74 ACTIVE; preflight Resend 5/5 aliases publicados, variables y remitentes correctos, sin acreditar HTML/CID/enlaces ni entrega. Gates `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_TEST_MAIL_ENABLED=false`; Cron inactivo según última consulta. Cola observada: 33 live pending y 11 recovery held; no enviar ni liberar. ADMIN sin editor ROOT y ROOT con editor visible según operador; ninguna unificación real ejecutada. Sin solicitudes reales para previews de creación/resolución: CI sintético OK, E2E diferido. La credencial Resend de preflight tiene privilegios Full access y revocación futura sujeta a aprobación. **No equivale a corte productivo Sheet→Supabase:** staging/JIT se validaron históricamente, pero el cutover queda bloqueado según [MIGRATION_STATUS de la raíz](../MIGRATION_STATUS.md). `tools/sheet-import` ejecuta dry-run por defecto y exige credenciales y checksum XLSX para APPLY.

## 16/12/2026 — corrección ROOT de autores de incidencias y seguimientos

**INFORMADO/REMOTO:** el operador aplicó en la base Supabase compartida la función `private.parking_incident_actor(uuid)` que atribuye ROOT al único CONTROL activo con correo visible correspondiente. Backfill histórico efectuado una vez: 70 incidencias + 74 seguimientos, ambos con 0 `created_by IS NULL` en la consulta del período. No requiere promoción de frontend PRE→PRO y no debe ejecutarse de nuevo. **CÓDIGO:** migración de reproducción `20261216173000_root_incident_followup_actor_control.sql` en PR de PRE; conservar la anterior migración QR/búsquedas intacta. **PENDIENTE:** CI aislado, prueba funcional ROOT posterior al cambio, reconciliación explícita de historial de migraciones y sincronización futura con `main` sin `db push` automático. Detalle: [ROOT_CONTROL_ATTRIBUTION_2026-12-16.md](ROOT_CONTROL_ATTRIBUTION_2026-12-16.md).
