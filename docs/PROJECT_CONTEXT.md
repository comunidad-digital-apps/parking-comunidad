> **ACTUALIZACIÓN VIGENTE — 23/12/2026, PRE/PRO en Supabase compartido.** Repositorio actual: `comunidad-digital-apps/parking-comunidad`, integración PRE `supabase-poc`, PRO `main`. El contenido de 2026-12-09/11 posterior es **histórico** y no debe prevalecer sobre evidencias posteriores. No inferir que un PR fusionado despliega Edge ni instala SQL.
>
> **F06-QR-01 y F06-QR-02:** PR #291 y #292 fusionados en PRE; sus parches SQL, separados de `supabase/migrations`, fueron aplicados manualmente en la base compartida con aprobación del operador. `pg_get_functiondef` posterior: MD5 `96c925f1ab9d824d0f60b1b4b471e121`, predicado obsoleto ausente. Auditoría SQL de vehículos reales: 0 filas; matriz de 10 casos: 10/10 OK. Captura de ADMIN/PRE: 0 errores, 0 inconsistencias, 0 detectados. **Pendiente**: aceptación visual de PRO y validación de roles CONTROL/PROPIETARIO. Sin cambios en vehículos, tokens, slots, incidencias, correos, puntos, Edge o automatismos. Fuentes: [F06-QR-01](features/F06_QR_CONSISTENCY_PERMANENT_QR_2026-12-23.md), [F06-QR-02](features/F06_QR_02_SUSPENDED_NULL_NO_ACCESS_2026-12-23.md).
>
> **F06.2 — verificación remota 23/12/2026:** #289 fusionado en PRO y #290 en PRE; PRE desplegado. Configuración de propuestas `true`, ambos autocierres `false`, plazo 7 días. 13 incidencias abiertas «Matrícula no registrada»; 0 candidatas registradas, 0 acreditadas, 13 sin evidencia. El panel ADMIN/PRE muestra 0 propuestas, **coherente con la base**. RPC `public.incident_can_regularize(uuid[])` instalada (MD5 `de105ea20311d426e49220ece6d0c0da`) y referencia `private.parking_owner_regularization_valid`. **PgTAP backend positivo existente:** `supabase/tests/046_owner_regularization_manual_close.sql` (OWNER temporal, candidato, RPC ADMIN y cierre manual, con rollback). **Pendiente** E2E positivo de interfaz, error RPC fail-closed, matriz de roles y verificación visual PRO. No activar cierres ni generar candidatos reales para probar. [Documento específico](features/F06_2_REVIEW_DATA_PRE_PARITY_2026-12-23.md).

> **Vigencia (11/12/2026):** conservar el registro historico; [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) prevalece para decisiones de release.

# QR Parking Comunidad — contexto técnico y continuidad

> **Corte de evidencias: 2026-12-09 (Europe/Madrid).** Fuente de contexto para personas, Codex y ChatGPT. **No sustituye una comprobación remota actual.** Actualizar cuando cambien código, despliegues o decisiones operativas.
>
> **Seguridad:** este documento no incluye credenciales, correos personales, matrículas, URL firmadas ni tokens. Nunca copiar secretos o volcados con datos personales a documentación del repositorio.

## 1. Propósito y reglas de lectura

Repositorio: `floresderiviera/parking-comunidad`. Rama de integración/PRE de frontend: `supabase-poc`; rama de frontend PRO: `main`. El significado de PRE y PRO en Apps Script, Supabase y GitHub Pages **debe comprobarse por separado**; los nombres de las ramas no prueban el destino real de un despliegue. Proyecto Supabase inspeccionado: `tefnzjvylcvffnorgzls`.

**Estados de evidencia:** `CÓDIGO` = existe en la rama; `REMOTO VERIFICADO` = consulta/captura del servicio real con fecha; `INFORMADO` = dato observado y comunicado en sesión, no repetible desde el repositorio; `PENDIENTE` = falta corroboración. `Disponible` no implica `activo`; `Completed` en Apps Script no implica que haya procesado trabajo.

**Regla de trabajo:** inspeccionar lo que ya existe y sus consumidores antes de crear componentes alternativos. Un PR que modifique arquitectura, datos, integraciones o comportamiento operativo debe actualizar este contexto y enlazar las fuentes específicas afectadas, señalando estado de despliegue y límites de comprobación.

## 2. Mapa funcional — fuentes versionadas

| Área | Código principal | Responsabilidad / observación |
|---|---|---|
| Web y navegación | `index.html`, `assets/js/supabase/entry.js`, `router.js`, `runtime.js` | Frontend y adaptador Supabase |
| Incidencias / PDF visible | `assets/js/admin/incidents.js` | `generateIncidentPdf()`: informe A4 jsPDF con fotos, seguimientos, datos y descarga; `uploadIncidentCloseReports()`: preparar PDF de cierre |
| Incidencias / Storage | `assets/js/supabase/incidents.js`, `evidence.js`, `router.js` | RPC, lectura de evidencias, acciones `downloadIncidentPdf` / `uploadIncidentPdf` |
| Operaciones Supabase | `supabase/migrations/`, `supabase/functions/` | Esquema, RLS, RPC, triggers y Edge Functions |
| Notificaciones | `supabase/functions/parking-notifications/index.ts`, `grouped-dispatch-worker.ts`, `grouped-mail.ts`, `resend-mail.ts` | Preparación/consumo de cola, selección de destinatarios, envío |
| PDF de evento simplificado | `supabase/functions/parking-notifications/incident-event-pdf.ts` | Generador alternativo de snapshot reducido, sin las fotografías del PDF oficial |
| Excel semanal | `supabase/functions/parking-notifications/index.ts`: `buildWorkbook()`, `saveReport()` | Generación y persistencia de informe semanal; **no** confundir con importación de Sheets |
| Scanner / controles | `scanner/`, `assets/js/supabase/control.js` | Escanear QR ≠ consultar matrícula; revisar `docs/INCIDENT_LAST_CONTROL_SOURCES.md` |
| Apps Script legado | `legacy-apps-script/` y exportación independiente del proyecto de Apps Script | Bridge, MailApp y documentación en código; el proyecto remoto contiene además backend heredado y generador Google Docs |
| Importación desde Sheets | `tools/sheet-import/` | Herramientas de migración/importación; no son el generador semanal vigente |

Los documentos específicos existentes son la referencia detallada, no deben duplicarse aquí: [modelo de datos](SUPABASE_DATA_MODEL.md), [bridge](LEGACY_APPS_SCRIPT_BRIDGE.md), [funciones heredadas de Sheets](LEGACY_SHEET_FUNCTIONS.md), [seguridad de Resend](RESEND_MIGRATION_SAFETY.md), [activación de notificaciones](NOTIFICATIONS_ACTIVATION_CHECKLIST.md), [operación de correos](RESEND_OPERATIONS_RELEASE_PLAYBOOK_2026-12-08.md) y [política manual](EMAIL_POLICY_MANUAL_ONLY.md).

## 3. Supabase: evidencia remota comunicada el 2026-12-09

La persona operadora compartió resultados del **SQL Editor del proyecto identificado**, sin realizar cambios durante esta auditoría:

- Las migraciones `20261208215000`, `20261208230500`, `20261209003000` y `20261209020500` **figuran registradas remotamente**. No volver a aplicarlas por inferir erróneamente que están pendientes de un informe antiguo.
- Hay tres triggers agrupados habilitados: `parking_grouped_incident_events`, `parking_grouped_request_events` y `parking_grouped_weekly_events`. Los triggers productores legacy `parking_incident_event_outbox` y `parking_request_event_outbox` **no aparecen** en el inventario remoto; `parking_request_owner_snapshot` **permanece habilitado** para atribución histórica.
- Existen `public.parking_notification_dispatch`, `public.parking_notification_outbox`, `public.parking_recovery_queue` y tres buckets: `parking-private` (privado, evidencias), `parking-private-reports` (privado, PDF/XLSX), `parking-public` (público).
- **Cola observada:** `live / approved / pending = 9` (7 `incident.created`, 2 `incident.closed`), y `recovery / held / pending = 11`. Las 9 `live` tenían `attempts=0` y `attachment_path` sin vincular en esa consulta; **esto no demuestra que el objeto no exista en Storage**. Las 11 recuperaciones siguen retenidas: **no aprobarlas ni reprocesarlas**.
- `cron.job` mostró `parking-notifications-every-15min`, `schedule='* * * * *'`, `active=false`: el nombre dice 15 min, pero la expresión corresponde a **cada minuto**. No habilitarlo. Un Cron desactivado no descarta otras invocaciones externas.
- Se visualizaron cuatro Edge Functions desplegadas: `legacy-auth-migrate`, `parking-admin`, `parking-backup` y `parking-notifications`. **No asumir que el deploy incluye cada PR fusionado.**
- Se aportó una exportación ZIP atribuida al código desplegado de `parking-notifications` cuyo worker **no incluía** la salvaguarda `OFFICIAL_OPENING_PDF_REQUIRED` del PR #91. **Diferencia entre rama y despliegue que debe revalidarse antes de activar envíos**. En GitHub, PR #91 está integrado en `supabase-poc`.

**No se ha comprobado aquí** la configuración efectiva actual de secretos, toggles, versión exacta de cada Edge Function, otros disparadores externos ni PRO por separado. Mantener el bloqueo operativo de correos hasta la validación completa.

## 4. Google Apps Script, Sheets y Drive: evidencia observada

- Se identificó un proyecto Apps Script real y se descargó una exportación de código que incluye backend heredado de viviendas/vehículos/incidencias/solicitudes, `IncidentDocuments.js`, `LegacyBridge.js`, `OperationalMailAppBridge.js` y backup. **No equivale a los tres archivos `.gs` versionados en GitHub.**
- Capturas del editor mostraron **tres activadores instalados**: `runSupabaseDailyBackup`, `processIncidentDocumentQueue`, `processParkingBridgeDocumentCommandsWorker`; los dos workers documentales mostraron ejecuciones `Completed`. Ello confirma ejecución programada, **no** creación reciente de documentos.
- La hoja examinada `DDBB QR Comunidad` → `Incidencias` estaba vacía. Esto indica que **esa pestaña** no refleja las incidencias actuales vistas en Supabase; no demuestra que otras hojas, colas, tareas o backups carezcan de actividad.
- Propiedades visibles: `PARKING_BRIDGE_DOC_COMMANDS=[]`, `PARKING_BRIDGE_MAIL_COMMANDS=[]`; `PARKING_MAILAPP_ENABLED=false`, `PARKING_MAILAPP_LIVE_ENABLED=false` en la captura. No asumir que todas las propiedades son visibles ni que las configuraciones de PRE y PRO coinciden.
- Las propiedades `INCIDENT_DOC_QUEUE_V1` e `INCIDENT_DOC_FAILED_V1` **no se localizaron en la interfaz**: estado desconocido; no interpretarlo como prueba de inexistencia.
- Se observaron implementaciones etiquetadas PRE/PRO en Apps Script. Su mera existencia no verifica consumidores efectivos. **No desactivar los activadores ni retirar el bridge** sin examinar trazas, consumidores y cobertura del backup.
- **Seguridad:** unas capturas de propiedades incluyeron posibles valores de secretos de bridge. Evaluar rotación **coordinada y con aprobación**; no copiarlos a tickets, PR ni chats.

## 5. PDF, cola y Resend: decisión y trabajo pendiente

**Hecho en código:** `generateIncidentPdf()` del navegador compone un informe completo mediante jsPDF; `uploadIncidentCloseReports()` lo sube por `upload-pdf`; la Edge Function solo acepta el PDF final de incidencias **cerradas**, bajo `{community_id}/incidents/{id}/informe-oficial.pdf` en `parking-private-reports`. El worker agrupado utiliza su propia ruta de evento `opening-{dispatch_id}.pdf` / `closing-{dispatch_id}.pdf`, también en `parking-private-reports`, y puede adjuntarlo por Resend. **No confundir generar, subir, vincular a cola y enviar.**

**Hecho en GitHub:** PR #91 bloquea que `origin=recovery` sustituya por silencio el PDF oficial de apertura ausente; **no implementa** una preparación automática de dicho PDF, y su presencia en el deploy fue cuestionada por la exportación.

**Objetivo acordado, NO implementado:** automatizar la preparación y el adjunto del **mismo formato oficial completo** para apertura y cierre, reutilizando la composición existente. El PDF de apertura debe congelar datos/fotos contemporáneos al evento; el de cierre debe reflejar resolución y seguimientos pertinentes. No crear un tercer diseño ni utilizar por defecto el PDF ASCII reducido como sustituto del oficial. El worker debe **consumir el documento autorizado desde Storage**, no depender de que el administrador pulse el botón. Requiere diseñar y probar el contrato compartido navegador/servidor, captura histórica, carga privada de imágenes, nombres inmutables de archivo, permisos, límite de tamaño, idempotencia y regresión visual.

**No aprobados:** cambios SQL, envío de correos, liberación de recovery, activación de Cron/Resend/MailApp o retirada de código heredado. Mantener `9 live approved pending` y `11 recovery held pending` como **último estado observado**, no como garantía futura.

## 6. Decisiones y dudas abiertas

| Asunto | Decisión / estado |
|---|---|
| Fuente de contexto | Este archivo resume; remitir a fuentes especializadas ya existentes |
| Cola de envío | Conservar `parking_notification_dispatch`; outbox legacy para historial/auditoría, sin reactivar productores |
| Documento adjunto | Objetivo: mismo formato oficial; automatización y paridad pendientes |
| Apps Script documental | Mantener por ahora; hoja de incidencias vacía no prueba ausencia de otros consumidores |
| Backup Apps Script | Conservar hasta verificar restaurabilidad y alternativa |
| Notificaciones | No activar ni invocar envío; no aprobar las 11 `held` |
| PR #91 | Fusionado en GitHub, despliegue remoto no demostrado equivalente |
| PRE/PRO | Verificación por servicio y despliegue, no por nombre de rama |
| Secretos expuestos | Revisar rotación coordinada y evitar reproducir sus valores |

**Comprobaciones pendientes:** consumidores reales del bridge y documentos Drive; configuración de triggers y colas no visibles; versionado efectivo de Edge Functions; interruptores de envío efectivos; permisos y seguridad de vistas; revisión del destino real PRE/PRO de Supabase y Apps Script; coherencia del modelo PDF histórico; estado más reciente de la cola.

## 7. Protocolo para nuevos PR y continuidad entre chats

1. Leer este archivo **y los documentos específicos vinculados**; confirmar rama, SHA y entorno.
2. Buscar funciones y consumidores existentes en **frontend, SQL, Edge Functions, Apps Script y Sheets** antes de diseñar algo nuevo.
3. Distinguir `código en GitHub`, `desplegado` y `ejecutado`; citar la evidencia. No rellenar huecos con suposiciones.
4. Si cambia un flujo, dibujar entrada → permisos → datos → ejecución → Storage → evento/cola → salida y posibles fallos.
5. Presentar reutilización, impacto, tests, plan de rollback y riesgos de duplicación. No retirar legacy solo por su nombre.
6. Actualizar esta documentación **en el mismo PR que cambia arquitectura o comportamiento**; enlazar migraciones y runbooks, no copiarlos.
7. Nunca ejecutar acciones con efecto externo ni activar notificaciones sin autorización explícita y comprobación de bloqueos.
8. En el siguiente chat, comenzar por: `docs/PROJECT_CONTEXT.md`, estado remoto reciente, PR abiertos y despliegues, sin repetir auditorías generales.

### Extracción del renderizado (PR #93 fusionado)

El PR #93 extrajo la composición actual a `assets/js/admin/incident-pdf-renderer.js`, inyectando jsPDF, carga de imágenes, puntuación y formateadores. El frontend conserva su wrapper y sus métodos de descarga/Blob. Esto **todavía no implementa** generación automática en Deno, captura histórica ni el adjunto con Resend: requiere adaptador server, permisos de fotos, paridad visual y tests operativos. No activar envíos a raíz de este PR.

### Validación documental previa a generación automática (PR #94 fusionado en GitHub)

El renderer oficial del PR #93 ya fue fusionado en `supabase-poc`, pero el trigger de `20261209003000` solo congela `observed_plate`, `infraction_plate`, `description` y `close_action`: **no es un expediente completo**. No inferir seguimientos, fotos o vivienda histórica desde el estado actual al preparar una apertura. El PR de preflight introduce un contrato `parking-official-document-v1` con manifiestos de evidencia privada (ruta y hash), cronología, datos históricos y resolución. **No modifica todavía el trigger ni acepta ese contrato desde él**: los eventos existentes fallarán cerrados; el cambio es intencionado y sin efectos operativos. Queda pendiente diseñar la captura atómica/inmutable de esas referencias, probar el adaptador de jsPDF en Deno, resolver permisos de Storage, validar paridad visual y únicamente entonces considerar la integración con el worker. No activar correos.

### Corrección de despliegue (PR #95 fusionado)

El flujo GitHub Pages `deploy-pages.yml` compara el bundle generado por `tools/frontend/build-bundle.mjs` con el emitido por `vite.config.mjs`. Después del PR #93, el manifest Vite omitía `assets/js/admin/incident-pdf-renderer.js`: el CI del PR pasó, pero los despliegues PRE posteriores fallaron en `cmp -s` durante `Validate and build preproduction`. Se corrige el manifest y se añade una prueba de igualdad de orden; no cambia el renderizado PDF, las notificaciones ni la base de datos. Diferenciar CI del PR de workflow de despliegue después del merge.

### Integración segura de adjuntos oficiales en worker agrupado (PR #96 fusionado en GitHub)

El worker de envío de `parking-notifications` deja de **generar** el PDF abreviado de `incident-event-pdf.ts` para eventos live. **Apertura:** solo acepta un PDF de evento ya preparado en `parking-private-reports/{community}/incidents/{incident}/opening-{dispatch}.pdf`; si no existe, falla cerrado sin enviar, registrar `OFFICIAL_OPENING_PDF_REQUIRED`. **Cierre:** si falta `closing-{dispatch}.pdf`, reutiliza exactamente los bytes del PDF de cierre oficial existente `{community}/incidents/{incident}/informe-oficial.pdf`, subiéndolos de forma inmutable y releyéndolos; si falta el informe oficial, falla cerrado. Rechaza los PDFs cortos heredados identificables por la marca `%Parking Comunidad`. El worker conserva los controles de opt-in, cutoff, dry-run, destinatarios y deduplicación, sin modificar base de datos ni activar cron o correos. El generador abreviado puede permanecer como módulo de compatibilidad/pruebas, pero ya no es consumidor del worker.
 
**Limitación aún abierta:** actualmente las fotos iniciales se registran en `file_objects` **después** del RPC de creación, y el trigger solo congela un resumen. Por tanto **todavía NO existe generación automática integral de apertura**. Hay que sellar manifiesto y datos completos tras registrar evidencias, generar el PDF compartido en un proceso seguro sin depender de un click, y verificar la paridad visual antes de activar envíos. No liberar recoveries históricos por este PR.

## Documentos de referencia y estado de cierre (actualizado 2026-12-09)

- [ARCHITECTURE.md](ARCHITECTURE.md): mapa entre servicios, responsabilidades, flujos de apertura/cierre y límites de seguridad.
- [DECISIONS.md](DECISIONS.md): decisiones técnicas numeradas y motivos; separar decisiones de implementación.
- [MIGRATION_STATUS.md](MIGRATION_STATUS.md): estado GitHub/PRE, evidencia remota, bloqueos y criterios verificables de cierre de correos con PDF.

**PR #92–#96 fusionados en `supabase-poc`**. El último despliegue de GitHub Pages PRE posterior al #96 pasó, pero no certifica el estado de Edge Functions. El PDF de apertura automático y el PDF de cierre autónomo siguen pendientes; **no activar correos** ni liberar recovery por la fusión. Para seguimiento usar el estado y criterios de `MIGRATION_STATUS.md`, no una frase antigua de este histórico.

### Alta → PDF de apertura sin botón (PR en preparación)

El flujo frontend `saveIncident` registra `file_objects` después del INSERT y, **solo si `out.mode==='CREATED'`**, consulta la incidencia recién creada, comprueba el número de fotos y genera el **mismo renderer oficial** en modo estricto (sin sustitución «Imagen no disponible»). La nueva acción protegida `parking-notifications: upload-opening-pdf` restringe a ROOT/ADMIN/CONTROL activo, ventana de 20 minutos, evento grouped `live/approved/pending`, igualdad temporal, ninguna fila de seguimiento y manifiesto de rutas de fotos exactamente coincidente con `file_objects` del mismo incidente. Escribe en `parking-private-reports/{community}/incidents/{incident}/opening-{dispatch}.pdf` con `upsert:false`, revisa conflictos y **no envía correos**.

**Límite explícito:** esta fase quita el botón manual del alta habitual, pero **sigue dependiendo de que la sesión del frontend complete la petición**. No constituye todavía preparación autónoma garantizada desde Edge/SQL ante cierre de pestaña, caídas de red o inserciones desde otros clientes. No reconstruye aperturas históricas fuera de ventana. Requiere desplegar Edge separadamente, comprobar PDF real con fotos y paridad visual, y ofrecer recuperación administrativa segura antes de habilitar envíos. No activar Resend ni liberar recovery.

### Renderer Deno único y preparador documental autónomo (PR en revisión)

Se introduce `official-event-pdf-server.ts`: el mismo `incident-pdf-renderer.js` del navegador se importa como módulo en Deno, con jsPDF y fotografías **descargadas desde el bucket privado y verificadas por SHA-256**. Exige `parking-official-document-v1`; rechaza rutas ajenas, objetos inaccesibles, hashes erróneos, imágenes no compatibles y PDF inválidos. En aperturas, el cálculo de puntos debe estar **congelado en el snapshot**, no obtenido de las reglas actuales. El renderer recibe la fecha del evento y no omite imágenes defectuosas.

`grouped-official-document-preparer.ts` es un proceso independiente, sin proveedor de correo. Solo toma eventos `live/approved/pending` con `event_snapshot.official_document` completo, escribe un PDF inmutable y lo vincula tras releer/validar bytes. Se integra **antes** del worker de notificaciones, exclusivamente si `PARKING_DOCUMENT_PREPARATION_ENABLED=true`. Predeterminado **desactivado**. No cambia cron, SQL, datos remotos ni envíos.

**Limitación decisiva:** el productor SQL actual solo crea snapshots resumidos. Aún no genera `official_document` con vivienda, fotos, seguimientos, puntuación y hashes congelados. Por tanto **este proceso no puede completar automáticamente las incidencias actuales** y las omitirá de forma segura. Falta implementar el sellado atómico de la información al evento, validar compatibilidad de jsPDF en Deno y probar PDFs reales. Nada de esto habilita Resend ni recuperaciones históricas.

### Sellado de evidencias completo, PR dependiente (pendiente de revisión)

Nueva migración SQL versionada `20261209183000_official_document_event_seal.sql` (NO aplicada remotamente): trigger después de registrar `file_objects` con SHA-256 y cardinalidad esperada; congela apertura en dispatch solo para casos posteriores al cutover. Al cerrar, compone documento desde esa apertura y sigue únicamente fotos y seguimientos completos, sin actualizar hechos históricos. No opera sobre las 11 recuperaciones anteriores. La UI adjunta digest SHA-256 tras subir archivos (sin nuevos generadores de PDF).

### Decisión consolidada: un solo generador y preparación exclusivamente desde Supabase (PR #100, Draft)

**Esta decisión sustituye la integración temporal del PR #98** para adjuntos de apertura. En el código propuesto se elimina la generación/carga automática de PDF de apertura desde la UI y su endpoint `upload-opening-pdf`; también se elimina el disparo automático del PDF de cierre desde la UI. La web sigue permitiendo visualizar/descargar manualmente con **el mismo** `incident-pdf-renderer.js`, pero el PDF de notificación debe ser preparado únicamente por el backend Deno sobre `official_document` histórico inmutable. El antiguo `incident-event-pdf.ts` ha sido eliminado del repositorio y las pruebas de envío usan bytes sintéticos.

Para cierre, el preparador del servidor genera una única vez y almacena `closing-{dispatch}.pdf` junto a la copia canónica `informe-oficial.pdf`, verificando bytes idénticos. Si ya existe un informe diferente (por un flujo anterior), **bloquea** la preparación en vez de sobreescribirlo. Los correos siguen desactivados.

**Despliegue obligatorio coordinado:** no fusionar/desplegar el PR #100 aisladamente como si fuera solo frontend. Hasta que la migración SQL y Edge versionada estén instaladas y el flag documental habilitado por autorización expresa, las nuevas acciones automáticas de apertura/cierre no producirán documentos desde el navegador. Los despliegues parciales dejarían informes pendientes; conservar el comportamiento actual de PRE/PRO hasta la validación del conjunto. Los apartados anteriores son histórico de implementación, no instrucciones vigentes para este cutover.

## Continuidad 2026-12-10 — PR #105, #106 y #107
**GitHub verificado:** #105 fusionado (10:35 UTC; prueba ADMIN), #106 fusionado (10:58 UTC; ROOT puede listar/previsualizar sin membresía ADMIN, envío exige ADMIN activo), #107 fusionado (12:03 UTC; 4 contratos PLATE/DWELLING/fecha-hora). HEAD `supabase-poc` después del #107: `1718a00897cd359084da148389c907aef94915d3`; Deploy Pages PRE de ese SHA: success. Este despliegue no incluye automáticamente Edge.
**Supabase compartido PRE/PRO:** última versión `parking-notifications` comunicada por el operador: ACTIVE v66 a las 11:10 UTC del 10/12, anterior al merge #107. No hay lectura directa de versión ni flags actuales. Captura PRE evidencia frontend nuevo frente a contrato Edge anterior: faltaban PLATE/DWELLING en template.variables, mientras los fallbacks visuales parecían datos reales. Se prepara guardia frontend que rechaza ese contrato y bloquea la prueba.
**Trazabilidad:** el trigger `20261209003000` congela matrículas, descripción y cierre, no vivienda histórica. Solo se muestra vivienda cuando `event_snapshot.official_document` v1 contiene el ID, la etiqueta y los datos del mismo evento, y el destinatario es propietario original activo; si no: «No identificada». No consultar relaciones actuales. La migración `20261209183000` sigue sin verificar remotamente; no aplicarla.
**Resend:** ZIP `Plantillas_Resend_Originales_Actualizadas_5_Correos.zip` examinado offline: cuatro correos con matrícula, vivienda y fecha/hora; Weekly sin cambios (XLSX adjunto por worker). No se ha publicado HTML ni desplegado nueva Edge. Ver [plan](MAIL_PREVIEW_CONTRACT_RELEASE_2026-12-10.md).

## Continuidad 2026-12-10, posterior a la Edge v67 — vivienda en previsualización
La Edge v67 (según captura CLI aportada por el operador) quedó ACTIVE y PRE muestra matrícula/fecha/foto. Hallazgo real: incidencia `f2684f2c-2c43-4531-a744-db2ea007ef7d`, placa 5786JNL (10/12/2026 10:24 Madrid), está vinculada hoy a Bloque 3, 1A, `dwelling_attributed_late=false`, sin fecha de atribución tardía, con responsable original y destinatario de dispatch coincidentes, pero sin `event_snapshot.official_document`. Por ello el #108 mostraba «No identificada» al exigir solo sello.
La corrección posterior se prepara en rama separada: sello v1 válido → `dwellingVerified=true`; si no existe sello, coincidencia estricta de responsable del evento, propietario destinatario activo, vivienda/ comunidad, ausencia de atribución posterior, evento de creación coincidente (o creación original concordante al cerrar), vivienda existente antes de la incidencia → mostrar vivienda como **corroborada no sellada** (`dwellingVerified=false`, `dwellingSource=corroborated`); cualquier incertidumbre → «No identificada». No confundir corroboración con garantía inmutable: una reasignación manual posterior al mismo responsable podría no detectarse. Esta limitación exige futuro snapshot inmutable de `dwelling_id` capturado por trigger al crear, sujeto a migración autorizada por separado.
No hay SQL, merge, Cron, publish Resend, envíos ni deploy incluidos en esta corrección. [Detalle](MAIL_ORIGINAL_HOUSING_CORROBORATION_2026-12-10.md).

## Continuidad 10/12/2026 — discrepancia índice vivienda/propietario
Observación en capturas de PRE: agrupaciones «Por vivienda» y «Por propietario» podían mostrar puntuaciones diferentes mientras la ficha de incidencia/vivienda mostraba ambas iguales (p.ej. 70/100 y 70/100). Causa localizada en `assets/js/compliance.js`: `parkingOwnerScoreScope` devolvía `owned: aligned ? home : owned`, copiando antecedentes de la vivienda al propietario cuando tenía una única vivienda actual, incluso si había hechos sin responsable histórico.
Cambio candidato en PR nuevo: `owned` siempre filtra `ID_PropietarioAlHecho`; `aligned` solo es true si coinciden realmente los conjuntos de incidencias atribuibles, sin casos de propietario desconocido ni viviendas históricas adicionales. Ficha de vivienda y detalle de incidencia emplean esos conjuntos independientes. Cuando no hay historial personal atribuible se muestra «Sin atribución verificada», no 100/100. Pruebas fixture reproducen el desacuerdo y verifican paridad con los grupos. Sin alterar reglas, columnas, puntos congelados, expedientes, flags, Cron, Resend o envíos. Ver [diagnóstico](COMPLIANCE_OWNER_HOUSING_SCOPE_2026-12-10.md).

## Decisión funcional final 10/12/2026 — índice de propietario por cartera de viviendas (rectifica la propuesta inicial del PR #110)
El usuario aclaró expresamente: **una vivienda ⇒ propietario y vivienda deben tener exactamente la misma puntuación**, incluidas incidencias de matrícula no registrada vinculadas después. **Varias viviendas ⇒ índice conjunto del propietario sobre las incidencias de todas sus viviendas**, ejecutando `parkingScore` una sola vez (no media simple de notas). Las incidencias ya vinculadas a la vivienda por matrícula cuentan igualmente en el propietario actual, pero `responsible_at_event_user_id` se conserva como dato histórico, sin imputación retrospectiva.
Código de lectura: `parkingOwnerScoreScope` deriva el propietario actual desde `dwellings.responsible_user_id`, reúne todas las `ID_Vivienda` del propietario y filtra cada incidencia por su `ID_Vivienda`; las vistas de dossier por propietario, panel de incidencia y ficha de vivienda comparten ese ámbito. En el caso de vivienda única, las colecciones son idénticas y la nota también.
Registro posterior de matrícula: el trigger versionado `vehicles_attribute_late_incidents` (migración `20261203235000`) ya enlaza incidencias «Matrícula no registrada» originalmente sin vivienda con coincidencia **única** de matrícula normalizada y comunidad, preservando propietario histórico. La asociación con propietario para agrupaciones/índice se deriva de la vivienda actual, no reescribe el pasado. Instalación/activación real del trigger remoto no verificada en esta operación; no se aplica SQL.
Este alcance corrige el PR #110 **antes de fusionarlo**. No cambios de penalizaciones, reglas, cron, correos, Edge v68 ni plantillas. Véase [decisión final](COMPLIANCE_OWNER_HOUSING_SCOPE_2026-12-10.md).

## Continuidad 10/12/2026 — comprobación Resend + vivienda registrada visible en prueba (PR nuevo Draft)
Tras el PR #110 fusionado y el trigger `vehicles_attribute_late_incidents` confirmado activo (`tgEnabled='O'`, SQL read-only del usuario sin pendientes únicos detectados), se prepara la comprobación de **cinco plantillas publicadas** desde Configuración > Pruebas de correo. Invoca el `operational-preflight` ya existente: lectura de alias/variables/remitentes y flags cerrados sin envíos.
Hallazgo adicional del usuario: **incidencias cerradas con matrícula registrada aún muestran «No identificada» en el correo**, porque `resolveIncidentEmailFields` no permite sustituir vivienda histórica por la actual. Se mantiene la protección histórica, pero la previsualización ADMIN/ROOT mostrará un **segundo campo separado**, `Vivienda vinculada actualmente (referencia)`, obtenido desde `incidents.dwelling_id`, `vehicle_id` o coincidencia única por matrícula congelada en el evento dentro de la comunidad. La variable operativa `DWELLING` permanece inmutable; ningún dato actual permite deducir automáticamente responsabilidad al hecho. Pruebas sintéticas contra casos cerrados, placa ambigua y comunidad ajena. Requiere despliegue coordinado de UI y Edge (módulo `admin-current-dwelling.ts`) con correos desactivados. Sin SQL, Cron, Resend, cambios de datos ni recuperación.
El editor y unificador de incidencias **exclusivo ROOT** sigue como pendiente independiente; ADMIN no puede ver ni ejecutar sus escrituras. Caso pendiente HM269WD/NH269WD del 9 y 10/12 sin modificaciones reales. Documento de referencia: [MAIL_RESEND_PREFLIGHT_READONLY_2026-12-10.md](MAIL_RESEND_PREFLIGHT_READONLY_2026-12-10.md).

## Nuevo ajuste de correo tras PR #111 (10/12/2026, NO desplegado)
El usuario mostró las incidencias cerradas 0GCHRIS y 8638GVT: la UI de prueba sí muestra la vivienda vinculada actualmente, pero `template.variables.DWELLING` permanece `No identificada`. El #111 estaba diseñado para mostrar esa referencia **fuera** del correo. Se prepara PR Draft para incorporar la vivienda de forma cauta **dentro de DWELLING** solo cuando la asociación actual sea unívoca y la divulgación al destinatario original sea segura. El formato añadirá literalmente `(vivienda vinculada actualmente; sin constancia histórica)`, sin afirmar un propietario histórico. Para correos con propietario original exige destinatario original activo y mismo propietario actual; para incidencias sin propietario original exige ADMIN activo y no atribuye a un propietario ajeno. Fuentes: `incident.dwelling_id`, `vehicle_id`, o matrícula original del snapshot única, sin cruces de comunidad; sello original inválido, conflictos de propietario, o asociaciones ambiguas bloquean fallback. No cambia destinatarios, eventos, migraciones, puntuación, HTML publicado, correos históricos ni switches. Ver [contrato](MAIL_DWELLING_CURRENT_FALLBACK_2026-12-10.md). Envíos continúan bloqueados; editor/unificador exclusivo ROOT permanece pendiente.

## PR #112 — diagnóstico CI, 10/12/2026
Tras aplicar el fallback prudente de vivienda actual en variable `DWELLING`, se corrigió `Unmocked vehicles` en la prueba aislada de notificaciones. El frontend completo pasó en commit `04e4183e`. El otro trabajo `database` falla en la acción heredada `supabase/setup-cli@v1` al instalar `latest` (CLI v3), antes de ejecutar SQL. Se ajusta únicamente el workflow para `supabase/setup-cli@v3`, Node 24, CLI v2.122.1 fijo y verificación de versión, manteniendo el entorno aislado. Requiere CI verde nuevo; PR Draft sin desplegar. No fusionar hasta comprobar. Sin cambios en datos, destinatarios, flags, Cron, Resend o envíos.

## Estado vigente 10/12/2026 — formato compacto de viviendas en correos (posterior a PR #112)

**Decisión final del usuario:** mostrar la vivienda en el correo como `Bloque 7, 1 A` o `Bloque 7, Ático A`, sin la coletilla `(vivienda vinculada actualmente; sin constancia histórica)`. Aplicar formato `Bloque {bloque}, {planta} {puerta}` tanto en incidencias (creadas/cerradas, fuentes `sealed` / `corroborated` / `current`) como en solicitudes (creadas/resueltas), usando columnas estructuradas; si faltan, se conserva la etiqueta legible validada. **La variable efectiva `DWELLING` de Resend solo contendrá el nombre corto.** Si no hay asociación segura se mantiene `No identificada`.

No eliminar controles: `dwellingSource='current'` y `dwellingVerified=false` siguen disponibles en el objeto de previsualización, no cambian destinatarios ni inferencia de titularidad original, ni alteran los sellos/documentos. El texto explicativo de incertidumbre permanece en pantalla de administración, **no en DWELLING**. Los grupos con viviendas ambiguas o ajenas a la comunidad siguen bloqueados.

**Confirmaciones:** PR #112 fusionado (merge `8faeeaf7`), CLI usuario confirmó deploy Edge `parking-notifications` **v70 ACTIVE** el 10/12/2026 (captura) y vista previa del cierre `8638GVT` con vivienda actual correcta `Bloque 7 · Planta 1 · Puerta A` pero coletilla demasiado extensa. Este nuevo cambio es un **PR separado**; no se ha fusionado ni desplegado su formato compacto. Correos y Cron permanecen desactivados, recuperaciones retenidas no liberadas.

**Pendiente independiente:** editor/unificador de incidencias exclusivo ROOT, no ADMIN, para corregir `NH269WD` → `HM269WD`, expediente principal 09/12 y seguimiento 10/12, conservar evidencia; sin tocar registros hasta implementar operación auditada. Ver [contrato actual de viviendas en mail](MAIL_DWELLING_CURRENT_FALLBACK_2026-12-10.md).


## Entrega 1 Mail Release & PRE Validation — PR #114 CI verde (10/12/2026)

PR #114 permanece **Draft** sobre `supabase-poc@b20f71b`. HEAD validado `37a7d925a08ecf95c1eb0f2d0343ff802dd2d9d3`: workflow principal completo **SUCCESS** (frontend, npm test, i18n, local gate, builds, Deno check y DB aislada) y workflow de templates offline **SUCCESS**. La entrega añade `mail-release-e1-v1`, fail-closed ante Edge antigua, diff detallado de variables de 5 aliases y preview read-only de incidencias/solicitudes; las solicitudes siguen sin SEND. Weekly no cambia.

No se ha fusionado ni desplegado esta entrega. La Edge real previamente descargada seguía mostrando comportamiento #112/v70, por lo que #113/E1 no se consideran activos remotamente hasta un deploy Edge autorizado y verificado. Mantener correos, Cron, secrets, recovery y publicación Resend sin cambios; editor/unificador ROOT permanece fuera de alcance. Ver [MAIL_RELEASE_PRE_VALIDATION_E1_2026-12-10.md](MAIL_RELEASE_PRE_VALIDATION_E1_2026-12-10.md).


## Entrega 1 ampliada — PR #115 CI verde (10/12/2026)

La misma Entrega 1 incorpora en el PR #115:
1. cierre seguro del preflight Resend mediante credencial de metadata separada;
2. editor/unificador de incidencias exclusivo ROOT, preview-first, auditado y no destructivo.

HEAD validado `c9b6b4ff79d8c929b2c28bcd1b14d91f5c43b014`: frontend, npm, i18n, builds, Deno, database aislada/RLS/pgTAP y templates offline en **SUCCESS**.

La migración `20261210204000_root_incident_maintenance.sql` no está aplicada remotamente. Ninguna incidencia real fue corregida/unificada. La Edge real sigue en v71 (#114). El preflight de Resend real sigue pendiente de `RESEND_PREFLIGHT_API_KEY` y de devolver `PARKING_TEST_MAIL_ENABLED=false`. No declarar Entrega 1 cerrada hasta merge/deploy controlados y validación PRE final.

## Estado vigente 11/12/2026 — posterior al rollout #115

**Esta sección sustituye las conclusiones de estado histórico anteriores, sin borrar el registro de decisiones.** Ver [continuidad 11/12](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md). PR #115 fusionado en `supabase-poc@957913e`, CI y Pages PRE correctos. Operador confirmó migración ROOT `20261210204000` **APLICADA** en Supabase compartido PRE/PRO (5 columnas, RPC y trigger) y documental `20261209183000` **NO aplicada**. Edge `parking-notifications` v74 ACTIVE; preflight Resend 5/5 aliases publicados, variables y remitentes correctos, sin acreditar HTML/CID/enlaces ni entrega. Gates `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_TEST_MAIL_ENABLED=false`; Cron inactivo según última consulta. Cola observada: 33 live pending y 11 recovery held; no enviar ni liberar. ADMIN sin editor ROOT y ROOT con editor visible según operador; ninguna unificación real ejecutada. Sin solicitudes reales para previews de creación/resolución: CI sintético OK, E2E diferido. La credencial Resend de preflight tiene privilegios Full access y revocación futura sujeta a aprobación. **No equivale a corte productivo Sheet→Supabase:** staging/JIT se validaron históricamente, pero el cutover queda bloqueado según [MIGRATION_STATUS de la raíz](../MIGRATION_STATUS.md). `tools/sheet-import` ejecuta dry-run por defecto y exige credenciales y checksum XLSX para APPLY.


### Regla de matrícula temporal sin duplicar registros (candidato, 11/12/2026)

Se propone bloquear matrícula temporal cuando exista como habitual de **cualquier** vehículo registrado de la misma comunidad, independientemente de estado (Activo/Desasignado/Suspendido/Baja). Solo migración nueva, sin apply remoto ni backfill; véase [runbook de matrícula temporal](TEMPORARY_PLATE_REGISTERED_GUARD_2026-12-11.md). No afecta a los correos.


## Entrega candidata — selección automática solo de eventos nuevos (11/12/2026)

Sin modificar el circuito manual de dispatches permitidos, se prepara modo `PARKING_GROUPED_NEW_EVENTS_ENABLED` desactivado por defecto y corte nuevo `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE` (validado y posterior al histórico). Solo `origin=live`, `approved/pending`, `created_at` y `event_at` posteriores al corte. Weekly requiere `PARKING_GROUPED_WEEKLY_AUTO_ENABLED` independiente. No aplica SQL/Edge/flags/Cron ni envía. Ver [runbook](MAIL_NEW_EVENTS_RELEASE_2026-12-11.md).

## Continuidad posterior — PR #126, QR permanente, manual y reglas de Temporales (11/12/2026)

**Solo código candidato:** rama `feat/permanent-qr-slot-exchange-20261211`, PR [#126](https://github.com/floresderiviera/parking-comunidad/pull/126) **Draft** contra `supabase-poc`. Al documentar, frontend CI está validado; DB CI no está en verde y requiere comprobar el resultado del último commit. No declarar merge/aplicación de migración/despliegue.

- **Regla operativa:** Activo ocupa Slot y su QR autoriza. Desasignado conserva QR individual pero no tiene Slot ni permiso. Solo vehículos Activo/Desasignado de la misma vivienda intercambian Slot 1/2, por RPC auditada y sin trasladar token.
- **Sanción/Baja:** invalidan QR anterior y liberan Slot. ADMIN aprueba reactivación desde Suspendido/Baja y se emite token nuevo, aun si el coche queda Desasignado. No usar el antiguo QR. Moto continúa sin QR ni Slot.
- **Temporales:** no aceptan la matrícula de NINGÚN vehículo ya registrado en la misma comunidad, cualquiera que sea el estado. Regla implantada en migración #123; no reintroducir excepciones de Desasignado.
- **Usuarios:** acceso a «QR» para Desasignado y texto que diferencia QR identificativo de autorización. Mensajes ES/EN actualizados; añadir pruebas de los dos idiomas.
- **SQL propuesto:** `20261211143000_vehicle_qr_permanent_slot_exchange.sql`, pgTAP `038_qr_retention_slot_exchange.sql`, prueba frontend `tools/preprod-tests/vehicle-qr-retention.test.mjs`, manual [ES](user-manual/Manual_Usuario_Parking_Comunidad_ES.md)/[EN](user-manual/Community_Parking_User_Manual_EN.md) y contrato [QR y slots](VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md).
- **Borrado de vehículos:** no se ejecutó el borrado físico planteado; se archivó al definirse el uso de Desasignados como reserva. No incluir matrículas ni UUID reales en documentación pública.
- **Límites:** `main` y Sheet/Apps Script sin cambios por este PR; PR #125 de pase controlado a `main` independiente. Supabase es compartido: no ejecutar `db push` ni migración documental `20261209183000` sin aprobación específica. Correos/cron/recovery no cambian.
- **Política documental:** revisar README, manual ES/EN, DECISIONS, modelo, contexto y runbook **en el mismo PR** que cambie la funcionalidad. Los manuales PDF/DOCX antiguos deben regenerarse y revisarse visualmente antes de considerarlos al día.

**Nota de vigencia temporal:** las capturas del rollout #115 y de la cola/correos corresponden al momento observado y no describen necesariamente el estado operativo al 11/12 por la tarde. Para trabajos de correo consultar `docs/CIERRE_OPERATIVO_INTEGRAL_2026-12-11.md` y verificar remoto; la apertura del PR #126 no modifica dicho estado.

### Validación CI de PR #126 posterior a diagnóstico de triggers

El CI [48788040965](https://github.com/floresderiviera/parking-comunidad/actions/runs/48788040965) pasó **frontend y DB aislada** tras corregir dos incidencias de la migración nueva: prueba pgTAP mal delimitada y trigger antiguo `vehicles_normalize_state_fields` que anulaba el QR de Desasignados. Se retiró exclusivamente el trigger antiguo y se añadió una aserción de regresión. **Esto no implica que la migración esté aplicada en el backend compartido, que los manuales PDF/DOCX estén regenerados o que exista un E2E real de intercambio.**

## Continuidad — acceso a intercambio desde Inicio (11/12/2026)

- Los operadores comprobaron en SQL que la migración `20261211143000` está **aplicada y registrada**; `20261209183000` sigue sin aplicar. Los vehículos reales de la vivienda de prueba siguen intactos: dos plazas ocupadas, un Desasignado con QR y un vehículo de Baja; **no se ha hecho intercambio real**.
- La rama `feat/owner-home-slot-exchange-20261211`, posterior al PR #126 ya fusionado, añade en cada tarjeta de «Inicio → Mis viviendas» el botón **Intercambiar vehículos**, solo cuando esa vivienda tiene coches Desasignados con QR vigente. La elección de matrícula conduce al formulario existente `ownerAssignSlot`, que confirma la plaza ocupada y llama a `assignVehicleSlot`; no se altera Supabase SQL.
- Se añadió revalidación de estado y ocupación antes de confirmar el intercambio para evitar formularios con datos obsoletos. La RPC sigue controlando roles, pertenencia a vivienda y estados.
- El cambio incluye manuales Markdown ES/EN, prueba de estructura de Inicio, bundle reproducible e instrucciones de aceptación. **No se ha fusionado aún esta rama ni se ha probado con coches reales**; publicar en PRE solo tras CI correcto. `main` y el PR #125 continúan independientes.
- Cron: la respuesta comprobada a las 14:30 del 11/12 fue HTTP 200, `GROUPED`, `sent=0`, `failed=0`, `dryRun=false`; no había eventos nuevos elegibles. No alterar cola histórica, secretos ni cron por esta funcionalidad.

## Continuidad 11/12/2026 — ROOT cerrado, 54 abiertas
Prueba ROOT de `1321LBC` recibida y permisos temporales revocados; no equivale a envío operativo al propietario. Inventario SQL: **54 incidencias Abiertas** sin fecha mínima (14 live approved pending, 6 recovery held pending, 34 sin dispatch), fotos referenciadas, sin `sent` en outbox legacy consultado. Los 34 sin dispatch no son elegibles en PR #128 sin desarrollo específico; los 6 held requieren revisión y aprobación individual. Correo operativo desactivado; cutoff de nuevos eventos intacto. PDF manual descargable, migración `20261209183000` no aplicada. #127 fusionado en PRE; #125 a PRO abierto con conflictos. [Estado vigente](ESTADO_OPERATIVO_2026-12-11.md).

## Continuidad 11/12/2026 - mejora UX de cambio de coche en Inicio

**Candidato en revisión, no publicado:** acciones por vivienda activa desde Inicio para sustituir un coche ya aparcado por uno en reserva, con una sola fuente de verdad: `assignVehicleSlot` ya existente. La nueva interfaz no usa el formulario genérico por defecto sino un panel visual dentro de la vivienda, en tres momentos: coche que entra, plaza elegida, «Antes/Después» y aceptación explícita. Mantener QR por vehículo y no dar permisos de estacionamiento a coche Desasignado. Incluye actualización de manual ES/EN, i18n, CSS móvil y pruebas. No tocar `main` ni PR #125 hasta aceptación específica. Documentar CI, merge, Pages y E2E cuando ocurran.

## Continuidad 11/12/2026 - PR #139 y CI incompleto

La preparación del asistente de cambio de coche desde Inicio quedó en el PR #139 (Draft). La primera ejecución `48890771950` muestra frontend **success** y database **failure** al iniciar el Supabase local del runner. No se ejecutó el paso SQL/RLS; no hay evidencia E2E con coches. Esta actualización documental se publica en la **misma rama del PR** para una nueva ejecución CI; no altera aplicación, backend remoto, notificaciones ni `main`. Registrar el resultado siguiente antes de aceptar el flujo.

## Continuidad 11/12/2026 - corrección de etiqueta de reserva tras #139

Tras merge #139, frontend y DB CI finalizaron correctamente (`48891258352`), la publicación Pages `48891601551` y Smoke `48891705142` finalizaron con éxito. En PRE, el usuario confirmó que la experiencia del cambio de coche es correcta, pero adjuntó una captura con la etiqueta `ownerSwap.reserveCount` visible bajo los slots. Se verificó que faltaba esa clave en `PARKING_I18N` ES/EN; la UI mostraba el identificador de traducción sin resolver. Reparación preparada limitada a presentación del recuento y prueba preventiva; pendiente de CI, merge y verificación visual posterior. No hay modificación backend, correo, QR ni PRO. La aceptación E2E de integridad/permiso de estacionamiento sigue separada de la aceptación visual.

## Continuidad - cierre funcional del intercambio en Inicio (11/12/2026)

El usuario confirma el punto 1 del plan como OK. Marcar **Q-01 aceptado funcionalmente** sin repetir implementación: #139 (asistente visual por vivienda, Antes/Después, QR sin cambio planificado) y #140 (texto de coches en reserva ES/EN) están fusionados y publicados en PRE con CI/Pages success según GitHub. No se dispone aquí de prueba independiente de token QR idéntico antes/después ni de acceso rechazado por Control para el saliente; trasladar esos controles al checklist de R-01 antes de llevarlo a PRO. Prioridad próxima: notificaciones nuevas/históricas según cuota y primer Excel semanal. Actualizar estado de documentos en cada avance.

## Continuidad 12/12/2026 - conciliación de correos, sin acciones de envío

El operador aportó un recuento SQL solo lectura de 90 registros de `parking_notification_dispatch`: 31 `sent` con ID Resend, 48 `approved/pending`, 7 `held/pending`, 4 `obsolete`. El histórico sigue en 28 `sent`; de los 26 antiguamente pendientes hay 25 `reviewed_open/pending` y 1 obsoleto. Hay 3 cierres `live/sent` y 16 eventos aplazados (13 históricos revisados y 3 cierres). La fecha mínima de reintento presentada era 12/12 00:59:59.999 Madrid. Es un resultado aportado por el usuario, no una consulta directa del asistente a Supabase; no demuestra reinicio real de cuota ni entregas. Ver clasificación SQL en `ESTADO_OPERATIVO_2026-12-11.md`. Sin envíos, cambios SQL, configuración ni releases.

## Continuidad 12/12/2026 - clasificación de correos por activación automática

Segunda consulta SQL aportada por el usuario: 19 cierres live/approved/pending **anteriores o fuera del corte** de nuevos eventos `2026-12-11T21:08:19Z`; 3 cierres nuevos live/approved/pending (3 aplazados); 3 cierres nuevos live/approved/sent. Además 12 aperturas live ya sent y anteriores al corte, 1 apertura antigua pendiente y 3 obsoletas. Los «aplazados» en sent (3 cierres + 12 aperturas) son **falsos positivos del SQL**: el worker conserva `next_attempt_at=2099-12-31` tras un envío aceptado para evitar duplicados. No reintentar esos casos. No hay solicitudes nuevas en el resultado, y ninguna evidencia de recuperación actual del cupo/entrega final. Recuento global previo: 90 registros, 31 sent, 48 pending approved, 7 pending held, 4 obsolete; 25 históricos reviewed_open pending. Consulta detallada de los 3 nuevos cierres pendientes en estado operativo. Auditoría estrictamente de lectura, sin cambios de envío ni backend.

## Continuidad 12/12/2026 — tres dispatches nuevos de cierre aplazados

La consulta SQL aportada por el operador identifica 3 cierres automáticos posteriores al corte, IDs `4bb709b5-5658-4225-a9a0-61c848773f91`, `b156bd95-10b0-4a81-bcec-aa114bc3b260`, `f3fd416b-24c3-472d-a5d4-78001ed0f0e0`, todos `pending/attempts=0/last_error=NULL/provider_message_id=NULL`, con `next_attempt_at=2026-12-12 00:59:59.999 Madrid`. En el instante de consulta figuraban aplazados; son compatibles con falta de cuota, sin prueba de la causa exacta o del estado posterior al vencimiento. PR #143 ya fusionado y desplegado en PRE (CI y Pages success). No alterar colas ni enviar nada para comprobar; consultar nuevamente y conciliar contra cron/Resend en una auditoría de solo lectura.

## Continuidad 12/12/2026 - evaluación de brechas PRE → PRO

Inventario source-to-source `main@20a1be95` / `supabase-poc@14c24524`. PR #125 OPEN/DRAFT, conflictos; 42 rutas de código/datos tocadas por ambas ramas desde ancestro común (no equivale a 42 conflictos de Git). PRE aporta el intercambio guiado, ROOT maintenance UI, SHA evidencias, último QR vs última búsqueda PRE-only, manual HTML compartido y panel de test mail solo ROOT. PRO ya tiene scanner/control idénticos, Excel vigente y PDF deeplink autenticado. RIESGO: main crea/sube el PDF oficial al cerrar; PRE lo omite y dependería de preparación server-side `PARKING_DOCUMENT_PREPARATION_ENABLED`, no acreditada activa. No promocionar el módulo de incidencias tal cual. Detalle `docs/releases/GAP_PRE_PRO_2026-12-12.md`. Sin cambio de app ni despliegue PRO.

## Continuidad 2026-12-16 — autoría funcional ROOT

La base compartida PRE/PRO ya recibió directamente la corrección `private.parking_incident_actor(uuid)` y una regularización histórica autorizada de 70 incidencias y 74 seguimientos. El operador verificó 0 autores NULL en ambos conjuntos del 01–16/12; un seguimiento de otra CONTROL no fue alterado. La prueba end-to-end de una operación ROOT creada **después** del cambio continúa pendiente. El histórico no se debe reejecutar. Migración versionada: `supabase/migrations/20261216173000_root_incident_followup_actor_control.sql`; detalles y fuentes: [ROOT_CONTROL_ATTRIBUTION_2026-12-16.md](ROOT_CONTROL_ATTRIBUTION_2026-12-16.md). No aplicar nuevamente el SQL en remoto al fusionar PRE o PRO.
