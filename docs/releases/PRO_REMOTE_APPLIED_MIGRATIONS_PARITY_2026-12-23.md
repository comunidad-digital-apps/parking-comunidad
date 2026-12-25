# PRO: reposición de archivos de migraciones ya registrados en la base compartida

**Fecha:** 23/12/2026. **Base Git main:** `a89d2ddfe9d379ce37849542e985bd2dc7e7b0c5`. PRE = `supabase-poc`.

## Evidencia del historial remoto

La consulta del operador a `supabase_migrations.schema_migrations` devolvió **64 versiones** con registro de SQL. Al cruzarlas con los árboles Git se identificaron:

- 38 archivos de migración que ya estaban en `main`.
- **27 versiones registradas remotamente que carecían de archivo en `main`, aunque sí existían en PRE.** Este PR añade exactamente esos 27 archivos como referencias a sus blobs Git originales, sin edición de texto.
- **16 archivos exclusivos de PRE no registrados en el historial remoto** (enumerados abajo) que **no** se incluyen aquí.

El status `Supabase Preview` para el commit de PRO previo al PR #273 devolvió `Remote migration versions not found in local migrations directory.`. Reponer los 27 ficheros versionados en `main` debería eliminar esa causa concreta si el historial remoto consultado es el mismo; **es necesario confirmarlo mediante nueva ejecución de Preview**. La presencia en el historial significa *registrado*, no garantiza por sí sola el estado final de cada función/objeto.

## Archivos añadidos (registrados en remoto)

- `supabase/migrations/20261203093000_request_actor_membership_fk.sql` — blob Git PRE `a5fd9b2e14d85948ed7b9c5c72736b54170c839e`
- `supabase/migrations/20261203123000_optional_incident_comments.sql` — blob Git PRE `22b38251a3e7d46eb2f2c61343ae37d900a9ba26`
- `supabase/migrations/20261203223000_incident_root_actor_optional_comments_fix.sql` — blob Git PRE `101801e25c8320e3446207dd59a3c35b7b7dde2c`
- `supabase/migrations/20261203235000_unregistered_plate_dwelling_attribution.sql` — blob Git PRE `42c7bb79f8b2a1b668df0f38479e0b87ce01b99b`
- `supabase/migrations/20261204013000_request_creation_root_actor_fk.sql` — blob Git PRE `198fa4b90a5a71630f6fb961e884ab5bb23312b6`
- `supabase/migrations/20261204023000_request_actor_identity_reason.sql` — blob Git PRE `4d73c0e8430667410ac6ad08d35183c9465e0f7c`
- `supabase/migrations/20261207210000_notification_owner_role_dual_audience.sql` — blob Git PRE `c0281c733ca86c87c8cb5c5d8b0f2caf3306e7e2`
- `supabase/migrations/20261208140000_incident_last_scan_readonly.sql` — blob Git PRE `d58dbd54fb8094e604c678613bee90d1748a2c17`
- `supabase/migrations/20261208153000_incident_last_scan_bounded_rpc.sql` — blob Git PRE `8e82e5e2cd27380c284c851211290fc38260a0c1`
- `supabase/migrations/20261208164500_incident_last_scan_materialized_rls.sql` — blob Git PRE `07b3dffaa267b45bbd45fff6417b00add51b8738`
- `supabase/migrations/20261208180000_incident_last_control_sources.sql` — blob Git PRE `8f787564a46c9a33c4d554cd0365cc6b5a0f1995`
- `supabase/migrations/20261208215000_grouped_notification_dispatch.sql` — blob Git PRE `c5073b6a30f644ce2368d8a5e116805386e4bd78`
- `supabase/migrations/20261208230500_grouped_dispatch_event_snapshot.sql` — blob Git PRE `5f89a9450640fef398fd7156451f44e095e57cbe`
- `supabase/migrations/20261209003000_grouped_dispatch_producers_recovery.sql` — blob Git PRE `c3335d02243ca93757b13f866cf86ec5b0e49c6f`
- `supabase/migrations/20261209020500_disable_legacy_notification_producers.sql` — blob Git PRE `672f2417046b38d693f7f656517a79bbc31832ca`
- `supabase/migrations/20261210204000_root_incident_maintenance.sql` — blob Git PRE `6c06c9fcb9567dbd6cbe0940c1f6040d6d035ae2`
- `supabase/migrations/20261211121500_temporary_plate_registered_any_state.sql` — blob Git PRE `91c700e5cdb5c0eeaaa86a50b2a67a9877b95ba3`
- `supabase/migrations/20261211143000_vehicle_qr_permanent_slot_exchange.sql` — blob Git PRE `291eb8b1c50c26d4ad7235ef1e561e8ff0d43b24`
- `supabase/migrations/20261211200000_reviewed_open_legacy_backlog.sql` — blob Git PRE `f682c3dc1a4ba9d78d3d28e3a82e97835dcec1aa`
- `supabase/migrations/20261211223000_reviewed_incident_corrections.sql` — blob Git PRE `3ffae4c070dffe8d51a24713c36a2b307311becb`
- `supabase/migrations/20261222235000_f11_4_live_close_guard_reconciliation.sql` — blob Git PRE `aef8c34ed2acbec1159b0836bfcc9b285a73259c`
- `supabase/migrations/20261223001000_f11_4_historical_closure_archive.sql` — blob Git PRE `53ee7f72b752d5cb24f67b946299b7bb1a641422`
- `supabase/migrations/20261223002000_f11_4_seal_new_final_closure.sql` — blob Git PRE `7f7f90c72ee4ce738d4e8d5c42b14d0cf3c39a14`
- `supabase/migrations/20261223170000_f07_1_qr_control_auto_regularization_guarded.sql` — blob Git PRE `58b77f3018e0587739feb9a17a2941bb3a53ddc4`
- `supabase/migrations/20261223173000_f07_1_owner_admin_vehicle_auto_close.sql` — blob Git PRE `c20924fcb25bbc12766e94875b2bf5f5dc475d15`
- `supabase/migrations/20261223180000_f07_1_qr_unique_uuid_selection.sql` — blob Git PRE `f622396ba1bfbc5ca7b0a34eb7bd46d6d0746244`
- `supabase/migrations/20261223181000_f07_1_audit_uuid_type_fix.sql` — blob Git PRE `c88e603544cc032b66596c918d61f32a4449fa6a`

## Fuera de alcance: PRE sin registro remoto (16)

- `supabase/migrations/20261209183000_official_document_event_seal.sql`
- `supabase/migrations/20261215132000_followup_observation_optional_preserve_installed_rpc.sql`
- `supabase/migrations/20261216150000_root_control_actor_identity.sql`
- `supabase/migrations/20261217100000_official_document_prepare_independent_of_mail.sql`
- `supabase/migrations/20261218000000_add_qr_no_disponible.sql`
- `supabase/migrations/20261220014205_f10_incident_closure_mandatory_action_comment.sql`
- `supabase/migrations/20261221100000_historical_pdf_reissue.sql`
- `supabase/migrations/20261221123000_historical_pdf_visual_correction_v2.sql`
- `supabase/migrations/20261221150817_incident_can_regularize.sql`
- `supabase/migrations/20261222120000_f11_assign_unregistered_incident_dwelling.sql`
- `supabase/migrations/20261222173500_f11_assign_dwelling_any_incident_type.sql`
- `supabase/migrations/20261222200000_f11_2_block_mixed_state_root_merge.sql`
- `supabase/migrations/20261222213000_f11_2_logical_dossier_links.sql`
- `supabase/migrations/20261222231500_f11_3_incident_dwelling_assigned_notification.sql`
- `supabase/migrations/20261222233000_f06_2_owner_registration_candidates.sql`
- `supabase/migrations/20261222235900_f06_2_owner_habitual_temporary_manual_closure.sql`

Estas 16 versiones **no se deben ejecutar ni reparar en bloque**: algunas funcionalidades pueden estar instaladas manualmente y otras podrían ser obsoletas, incompatibles o pendientes.

## Seguridad de la promoción

- El PR **no** añade migraciones nuevas/no registradas, **no** ejecuta SQL y **no** llama `supabase db push` ni `supabase migration repair`.
- No modifica schema remoto, roles, RLS, triggers, datos, correos, secretos, Edge v160 ni switches F07.1 (OFF según última auditoría).
- En un nuevo entorno limpio, un proceso futuro de migraciones podría ejecutar estos SQL por no figurar allí como aplicados; esto **no** autoriza desplegarlos allí ni convertir `main` en la fuente de ejecución automática sin revisión.
- Validar `Supabase Preview` sobre el PR y tras merge; si sigue fallando, investigar el contexto remoto del preview, no instalar SQL como reacción automática.
- El smoke de aplicación autenticada por ROOT/ADMIN/CONTROL/PROPIETARIO y la auditoría remota final siguen siendo gates independientes.

## Reconciliación documental

Este PR recupera historial fuente faltante en PRO sin duplicar la instalación de F07.1 (cuatro versiones registradas). Conservar las 16 exclusivas de PRE fuera de main hasta clasificarlas.

## Auditoría selectiva PRE → PRO — 24/12/2026 (F06.2 + F11)

**Alcance auditado en Git:** `main` = `b19707b08f73c37052d0254af302a31d40449220`, `supabase-poc` = `b378b7379840f263b5f6a7f1753185f6ea79e91d`. `compare/main...supabase-poc` indica **229 commits exclusivos PRE**, **57 exclusivos PRO** (ramas divergentes); la API limita el inventario visualizado a 300 archivos. Estas cifras **no equivalen a 229 funcionalidades pendientes** y descartan cualquier merge indiscriminado. Despliegue PRE del PR #296, commit `b378b73`: SUCCESS. Sin autenticación visual en PRO en esta auditoría.

### Paridad funcional identificada

- **F06.2 UI ya presente en ambos árboles:** `assets/js/admin/advanced.js` y el `app.bundle.js` de cada rama incluyen `parkingVerifiedRegularizationProposals`, `consistencyReviewView`, `#review-regularization`, `IncidenciaPlazoPropuestaActiva` y navegación de `Revisar expediente` a `incidents` fijando `incidentFocus`. ADMIN/ROOT tiene gate; no hay cierre automático en esta vista. PRE utiliza traducciones `f062Review` y PRO cadenas directas en español: diferencia de presentación, no pérdida del filtro/flujo.
- **F06.2 API presente en ambas:** `assets/js/supabase/incidents.js` invoca `incident_can_regularize` para incidencias abiertas de «Matrícula no registrada» en lotes de hasta 100, marca `VERIFICADO` o `NO_DISPONIBLE` y descarta errores (fail-closed); `router.js` conserva `listIncidentsPayload`.
- **F11 Corregir ADMIN/ROOT:** `assets/js/admin/incidents.js` de ambos árboles contiene `#root-maint-situation`, `#root-maint-cause`, alternativas personalizadas, motivos y previsualización. PRO ya cuenta con `pro-f11-maintenance-situation-cause-selectors.test.mjs` y control de permisos en `pro-f10-f11-f062-parity.test.mjs`. Presencia de código no es evidencia de visualización real ni permisos del servidor: falta aceptación autenticada por rol en producción.
- **SQL remota compartida:** en la auditoría aportada por el operador el 23/12/2026, `public.incident_can_regularize(uuid[])` se halló instalada (MD5 `de105ea20311d426e49220ece6d0c0da`, referencia a `private.parking_owner_regularization_valid`). Había **13** incidencias «Matrícula no registrada» abiertas, **0** candidatas registradas, **0** regularizaciones acreditadas y **13** sin evidencia. Estos resultados son un corte temporal, **no** una consulta nueva de este PR. PRE mostraba cero propuestas de manera coherente.
- **Historial de migraciones:** los SQL F06.2 `20261222233000` y `20261222235900` siguen exclusivos del árbol PRE y constan en las 16 versiones sin registro remoto inventariadas arriba. **No copiar ni aplicar SQL** de manera automática por compartir la base con PRO; tampoco hacer `db push` o `migration repair`.

### Diferencia real promovida, sin tocar funcionalidad

En PRO ya existía la comprobación estática de bandeja `f06-2-verified-review-inbox.test.mjs`, pero faltaba el **test de interfaz positiva en Chromium** incorporado en PRE por PR #295. Se copia exclusivamente `tools/preprod-tests/f06-2-verified-review-ui.spec.js` y se añade como gate al workflow existente `release-pre-pro-frontend.yml` que se ejecuta al abrir PR hacia `main`. El test carga el **bundle real de PRO** con respuestas aisladas simuladas, prueba ADMIN/ROOT, CONTROL/PROPIETARIO, propuesta positiva, exclusiones, error de RPC, interruptor OFF, escape HTML y navegación. No usa la base Supabase compartida, no envía correos ni ejecuta cierres. Se mantiene en PRE, por separado, la integración HTTP/PostgREST local de PR #296 (requiere migraciones/fixtures exclusivas PRE), **no** se importa al CI de main hasta resolver dependencias de SQL versionado.

**Pendiente fuera de este PR:** smoke autenticado PRE/PRO por los cuatro roles, test de que selectores Situación/Causa aparecen realmente en PRO, clasificación de diferencias en módulos grandes `assets/js/admin/incidents.js`/bundle, y verificación de la situación actual del SQL compartido. El workflow `Smoke Pages` de PRO presentó un fallo en el job `Regression PRE autenticada` mientras su job `smoke` fue SUCCESS; no atribuir el fallo a F06.2 sin diagnóstico. Mantener `IncidenciaAutoRegularizacionQRActiva=false` e `IncidenciaAutoRegularizacionVehiculoActiva=false`, sin operaciones sobre 13 incidencias reales ni protegidas.

## Regresión autenticada PRE/PRO — diagnóstico seguro, 24/12/2026

El workflow manual `Parity PRE PRO - authenticated read only`, ejecución [#51647900907](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51647900907), terminó en **FAILURE para PRE y PRO**. El paso fallido es `Navigational authenticated parity (no writes)` en ambos jobs. Las credenciales requeridas no detuvieron el job. **Las APIs de GitHub disponibles desde esta auditoría no exponen el mensaje detallado del log de Playwright; por tanto no está demostrada una causa raíz de autenticación, selector, API o aplicación.** No extrapolar éxito del smoke público a paridad autenticada.

Se instrumenta el test existente `regression-pre.spec.js` con un diagnóstico de contenido mínimo: entorno PRE/PRO, rol, fase codificada, categoría de fallo y presencia booleana de elementos; nunca correo, contraseña, texto de pantallas, identificadores de incidencias, URL ni query. Los errores HTTP 401/429 y recursos fallidos se reducen a categorías. La ruta ADMIN/ROOT ahora requiere que el panel F06.2 esté realmente presente en Revisión de datos. **No se relajan aserciones**, no se ocultan fallos ni se crean/cierran incidencias. El workflow `parity-pre-pro-auth.yml` publica un commit status `parking-auth-parity-pre` / `parking-auth-parity-pro` con el primer diagnóstico seguro; conserva el exit code del test. Este workflow es manual y utiliza secretos existentes solo al ejecutarlo en `main`, **no se autoriza su ejecución automática desde PRs no confiables**.

**Puerta de aceptación:** después de revisar y fusionar selectivamente este cambio, ejecutar manualmente el workflow autenticado. Solo una ejecución verde para ambas matrices demuestra la navegación de los cuatro roles. Si falla, leer los estados sanitizados y corregir lo necesario en otro PR. La inspección específica y visual de los selectores F11 Situación/Causa sigue pendiente; estar presentes en el código no es una verificación navegada. Ningún SQL remoto, datos, mail ni flags F07.1 se modifican.

## Regresión autenticada #51650822421 — parser de diagnósticos reforzado (24/12/2026)

Tras el PR #298, la ejecución [#51650822421](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51650822421) falló en ambas matrices PRE y PRO. El estado solo aportó `PRE UNKNOWN UNKNOWN OTHER` y `PRO UNKNOWN UNKNOWN OTHER`: **no identifica ninguna causa raíz de login o aplicación**. La captura del operador es información de fallo adicional, pero no se da por acreditada una causa hasta obtener la traza exacta.

El parser anterior pretendía convertir toda una línea de Playwright en JSON; el reporter puede anteponer o añadir caracteres de progreso e invalidar `JSON.parse`. La corrección incorpora `pro-auth-parity-parser.mjs`, que extrae directamente **rol, fase y clase** por expresión regular de campos en orden conocido, sin procesar ni publicar el resto del log. Clasifica fallos anteriores al hook como `NO_TESTS`, `MODULE_LOAD`, `BROWSER_LAUNCH`, `WORKER_FAILURE` o `RUNNER_FAILURE`. Se prueba con salida de reporter y datos sensibles ficticios, que no aparecen en el status. El test de paridad sigue siendo manual, solo lectura, y conserva su exit code; no se cambian credenciales, datos, Edge, SQL ni cierres F07.1.

**Pendiente:** tras merge, repetir manualmente el workflow autenticado y, con el primer error de fase específico, corregir la causa real en un cambio separado. No se ha demostrado paridad autenticada aún.

## Paridad autenticada #51652985588 — reporte JSON estructurado (24/12/2026)

El workflow [#51652985588](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51652985588), posterior al merge #299, volvió a fallar en PRE/PRO. Los estados fueron `PRE RUNNER RUNNER_FAILURE OTHER` y `PRO RUNNER WORKER_FAILURE OTHER`. No permiten identificar una causa funcional concreta. El log bruto del job no está accesible mediante el conector consultado; no se afirma que fallen los permisos, autenticación o F06.2.

La ejecución manual utiliza ahora el reporte JSON **oficial de Playwright** guardado en `auth-parity-report.json`, solo dentro del runner. `pro-auth-parity-parser.mjs` analiza sus resultados `suites/specs/tests/results` para identificar la primera prueba fallida y publicar exclusivamente el **rol, categoría de pantalla y clase de fallo**; nunca copia errores, URL, datos de usuario, correo, token ni texto del expediente a los estados GitHub. Si el JSON no existe, conserva el diagnóstico de arranque seguro. Los tests de contrato cubren reportes sintéticos con mensajes que contienen datos ficticios sensibles. El exit code original sigue determinando el resultado. No hay cambios de aplicación, SQL, F07.1, correos ni expedientes.

**Pendiente:** tras validar y fusionar este cambio, lanzar la regresión autenticada manual y actuar sobre el primer error clasificado. No dar por demostrada paridad por el CI de PR ni por el smoke público.

## Parity #51655235151: aserción F06.2 bajo ROOT en ambos entornos (24/12/2026)

Con el parser JSON del PR #300 ya fusionado, el workflow [#51655235151](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51655235151) clasificó el primer fallo como **PRE ROOT F062_REVIEW ASSERTION** y **PRO ROOT F062_REVIEW ASSERTION**. Es la aserción autenticada del panel `#review-regularization` durante el recorrido por `Revisión de datos`. No demuestra por sí sola si la causa es una demora de renderizado, navegación asíncrona desplazada u otro error de la vista. Los tests aislados #295/#296 y el smoke público siguen siendo verdes, pero no sustituyen esta prueba autenticada.

**Corrección mínima dirigida al test de navegación**: `navigateAll` espera explícitamente `#main h1 = Revisión de datos` y `#main #review-regularization` con timeout acotado de 18 s, en lugar de inferir que la vista está lista porque el `#main` contiene texto y desapareció un loader genérico. Elimina `waitForLoadState('networkidle')` de ese recorrido porque las llamadas asíncronas Supabase pueden solaparse (la misma decisión ya existía en PRE). Añade pasos de Playwright por vista y presupuesto total de 90 s para los 9 módulos ADMIN/ROOT, **sin relajar el límite por pantalla ni suprimir el panel obligatorio**. El test continúa fallando ante error real, vista equivocada, panel ausente, panel oculto o retry-state. Se amplía el contrato de CI.

**Pendiente:** PR / CI, merge selectivo y ejecución manual auténtica en ambos entornos. Si vuelve a fallar F062_REVIEW, habrá que estudiar comportamiento runtime y resultado exacto de la consulta de `consistencyReport` con información anonimizada. No mover SQL, no cerrar las 13 incidencias ni activar F07.1.

## Parity #6 — fallo residual ROOT en navegación de PRE (24/12/2026)

El workflow autenticado [#51657133521](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51657133521), tras el PR #301, terminó **PRO SUCCESS** y **PRE ROOT NAVIGATION ASSERTION**. El screenshot del job confirma que el paso redirige el reporter Playwright a `auth-parity-report.json`/archivo interno y solo imprime la clasificación resumida. No es posible obtener `Expected/Received` a partir de la captura. El test `assertDesktopNavigation` verifica 9 elementos ADMIN, visibilidad y textos de cada botón; las definiciones `navigationItemsForRole` de los bundles main y supabase-poc son iguales. No se ha demostrado todavía si PRE falla por cantidad, visibilidad, texto o navegación posterior.

Se incluyen **pasos estructurados y de nombres permitidos** `NAV_MENU_COUNT` / `NAV_ITEM_<view>` en Playwright JSON, sin cambiar las aserciones. El parser extrae del primer fallo el ID de vista y si incumple texto o visibilidad, con whitelist para no publicar contenido de usuarios, respuestas ni etiquetas. Se amplía su test de contrato para que un nuevo fallo PRE ROOT no vuelva a quedar ambiguo como `NAVIGATION`. No se amplían timeouts y no se tocan lógica productiva, PRO, Supabase compartido, notificaciones, expedientes, migraciones ni interruptores F07.1. Tras CI y merge, repetir **una vez** Parity manual para identificar la discrepancia exacta y corregir entonces la causa real.

## Parity #7 — diagnóstico de selector o línea segura (24/12/2026)

La ejecución autenticada [#51660027443](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51660027443), posterior al merge #302 (`7dc0dd5`), terminó PRO SUCCESS y PRE ROOT NAVIGATION ASSERTION. Se ejecutó el cambio pero el JSON no permitió al parser identificar un paso de navegación fallido. La causa funcional aún no está demostrada.

Se añade únicamente al parser un fallback por selector estático de navegación autorizado (texto/visibilidad/conteo) y, si no hay selector, por número de línea del test versionado `regression-pre.spec.js`. Solo publica códigos y coordenadas de código, jamás correo, URL, matrícula, token ni texto de página. Hay casos sintéticos en el contrato. No se modifica app, SQL, configuración ni las aserciones de paridad; F07.1 sigue OFF. Tras CI/merge, ejecutar una vez el workflow manual y localizar la línea precisa antes de corregir.

## Parity #8: línea 241 indica error de carga de vista PRE (24/12/2026)

La ejecución [#51694071329](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51694071329), después de #303 (merge `6b01036`), resultó en **PRO SUCCESS** y **PRE ROOT NAVIGATION_L241 ASSERTION**. La línea 241 del test comprueba que no exista `#main .retry-state` dentro de `waitViewReady`, no es un botón del menú. En `assets/js/auth-navigation.js`, `err(e)` crea este panel cuando una vista falla durante una lectura y todavía está en loading. No se ha identificado aún la vista ni la causa concreta (REST/RPC, permisos, conectividad o JS).

El test conserva el fallo y lo expresa como `E2E_VIEW_RETRY_<view>` con la vista indicada por el llamador. El parser devuelve `VIEW_<view>_RETRY`; nunca registra el mensaje privado, correo, matrícula, ruta o token. Los contratos unitarios se amplían con casos sintéticos. **No modifica aplicación, SQL, datos, permisos, correo, documentos ni F07.1**. Tras revisar CI y fusionar, una única ejecución autenticada permitirá investigar la pantalla concreta. Este PR solo mejora el diagnóstico; no acredita una solución funcional.

**Mejora adicional en el mismo PR:** cuando existe la tarjeta de reintento, el test convierte localmente su mensaje a una categoría cerrada (`RPC_SCHEMA`, `DB_SCHEMA`, `PERMISSION`, `AUTH`, `NOT_FOUND`, `RATE_LIMIT`, `NETWORK`, `TIMEOUT`, `JAVASCRIPT`, `SERVER` o `OTHER`) mediante patrones conocidos. Solo publica `VIEW_<view>_RETRY_<categoría>`, nunca el contenido original de la tarjeta. Es una pista diagnóstica, no prueba definitiva de causa raíz.

## PRE Usuarios ROOT / Edge compartida: fallo real identificado (25/12/2026)

Run de paridad [#51695757102](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51695757102): PRE `ROOT VIEW_users_RETRY_OTHER`, PRO SUCCESS. En Chrome Network el POST a `/functions/v1/parking-admin` devuelve HTTP 400 y `{"error":"Usuario no indicado."}`. El cliente PRE `admin-data.js` llama a `getUserLastActivities` sin usuario concreto. La Edge fuente main no reconoce la acción y cae a `payload.id` obligatorio, que emite literalmente ese error; PRE fuente sí define handler. La captura no demuestra el SHA desplegado ni muestra el payload, por lo que hay que verificar ese punto antes del despliegue.

Cambio solo de código fuente: se importa **exclusivamente** el handler de lectura `getUserLastActivities` del PRE validado dentro del actual `parking-admin` de main, antes de las acciones individuales, sin copiar otros cambios divergentes de la función. Mantiene gate ADMIN/ROOT, comunidad del actor, autoría real, paginación acotada y fallos cerrados ante datos incompletos. Test estático de regresión integrado en npm test. Sin cambios de frontend, SQL, migraciones, RLS, credenciales, notificaciones ni F07.1.

**Aún no desplegado:** ni el PR ni su merge publican Edge Functions. Requiere revisión y autorización del despliegue sobre el único Supabase compartido, comprobando el estado y las necesidades de PRO; no lanzar `supabase functions deploy` ni `supabase db push` desde CI. Después, verificar PRE Usuarios ROOT y repetir paridad.
