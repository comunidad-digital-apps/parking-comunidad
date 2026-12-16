# T05 — Plan de rendimiento y simplificación en PRE

**Estado: plan de pruebas y optimización, NO implementado.** Corte: 14/12/2026. **Rama de trabajo:** `supabase-poc@f4090409075a0a0ffa158b3ec61c399d38ca7205`. **Producción de referencia:** `main@3a11cd27210abba0878ea22973687dae1c628424`, tras PR #163.

## Regla principal de desarrollo
1. **Todo cambio T05 se prepara en PR pequeño y DRAFT con base `supabase-poc`**. El responsable lo fusiona después de CI y revisión; verificar publicación GitHub Pages en `/parking-comunidad/preproduccion/`.
2. **Solo después de medir y validar en PRE**, preparar PR **selectivo** a `main`, preservando módulos propios de PRO; nunca fusionar las ramas enteras.
3. **PRE y PRO usan un mismo Supabase remoto**: las mediciones son **solo lectura**, con carga controlada y sin crear/modificar matrículas, vehículos, incidencias, PDFs, notas, emails, Storage, credenciales, reglas ni Cron.
4. Supabase, Edge, Auth, RLS, índices/SQL y notificaciones quedan fuera del primer PR de optimización. Si luego fueran necesarios, requieren propuesta y autorización específicas, fixtures de DB aislada y rollback probado.

## Diagnóstico existente; NO es una medición de PRE
La captura enviada por el responsable en PRO (14/12) corresponde a la observabilidad de **un navegador**, ventana de 160 operaciones: media 1.998 ms; P95 4.947 ms; 70 superiores a 2.000 ms; éxito 94,4 %. Entre las acciones más lentas: `listIncidentsPayload` ~4.311 ms, `ownerBundle` ~4.212 ms, `dashboard` ~4.114 ms y `managerData` ~3.110 ms (medias de captura).

La muestra mezcla escenarios, caché y errores de negocio intencionales; son duraciones totales de `call()`, no latencias SQL. **Nunca calificar un fallo de validación de matrícula o una sesión caducada como indisponibilidad de Supabase sin más diagnóstico.**

## Paridad verificada PRE ↔ PRO antes de comenzar
Estos archivos fuente tienen blobs Git idénticos al comparar `main@3a11cd27` y `supabase-poc@f4090409`:
- `assets/js/supabase/dashboard.js`
- `assets/js/supabase/owner.js`
- `assets/js/supabase/incidents.js`
- `assets/js/supabase/admin-data.js`
- `assets/js/supabase/runtime.js`
- `assets/js/supabase/reference-data.js`

**No asumir paridad para otros archivos, CSS, bundles, SQL, Edge o datos:** comprobar cada nuevo alcance antes de copiar/adaptar una modificación. Los registros remotos son compartidos.

## T05.0 — Medición comparable (primer incremento)
- Capturar para cada rol autorizado **PROPIETARIO**, **ADMIN** y **ROOT**: pantalla, dispositivo/red, cantidad de registros visible, 3–5 cargas consecutivas, cache fría/caliente, número de peticiones, tamaños, duración de red, espera, transformación JS y render.
- Comparar versiones PRE y PRO en escenarios equiparables sin provocar escritura; registrar mediana, P95 y porcentaje superior a 2 s. Usar muestreo ligero con cargas espaciadas, **no** el botón de concurrencia 5/10/20 en backend común.
- Separar reintentos (el `call()` actual puede acumular 650 ms de espera), errores de negocio esperados y errores reales. La telemetría no contendrá tokens, matrículas, emails, fotos, UUID personales ni documentos.
- Definir presupuesto/objetivo tras conocer los números; no prometer aceleración basada solo en la captura PRO.

## Candidatos priorizados para PR posteriores
| Fase | Fuente | Hipótesis a medir y cambio mínimo admisible |
|---|---|---|
| T05.1 | `owner.js::ownerBundle` | Repite consulta `vehicles.id` a pesar de traer `vehicleRows`; derivar IDs locales con pruebas de paridad, y después estudiar filtrado autorizado de incidencias |
| T05.2 | `dashboard.js::dashboard` | Además de `app_dashboard`, recupera colecciones completas de solicitudes, vehículos, incidencias y temporales; separar resumen de detalle sin romper tarjetas o navegación |
| T05.3 | `incidents.js::listIncidents` | Descarga incidentes, seguimientos, `file_objects` y referencias; considerar fotos bajo demanda/paginación preservando todo histórico, adjuntos, PDF, QR, búsqueda y puntaje |
| T05.4 | `admin-data.js::managerData` y `runtime.js::cached` | Diferir datos no usados del listado y coalescer lecturas concurrentes con invalidación correcta tras escrituras |
| T05.5 | `system.js` y opciones antiguas | Revisar funciones heredadas con placeholders antes de retirarlas; **NO retirar** Google Drive, backup ni bridge activo |

## Gates para aceptar una mejora
1. Resultado PRE antes/después, mismo rol/escenario/datos y datos de éxito/error clasificados.
2. Revisión de `npm test`, tests propios `tools/preprod-tests/`, `npm run check:frontend`, `npm run build:vite`; no dar verde a pruebas omitidas.
3. Tests negativos de permisos por vivienda, propietario, incidencia y comunidad (RLS), sin consultar datos ajenos ni relajar autenticación.
4. Regresión de PDF oficiales, Resend sin envíos, intercambio de vehículos, suspensión/QR, temporales, filtros, agrupación por expediente y scoring congelado.
5. CI verde + autorización de merge a PRE + Deploy/Smoke PRE exitoso + comprobación real del operador; **solo entonces** preparar promoción selectiva a PRO.
6. Registrar en cada PR las métricas y errores del escenario elegido. Si empeora o pierde datos, rollback del frontend, nunca retocar SQL/Edge automáticamente.

## Conexión con otras tareas
- **F07.1** (respuestas del propietario) también comienza en PRE y deberá aprovechar las mejoras de carga sin redefinir historial ni el ámbito de permisos.
- **T01** es revisar el backup **Google Drive** existente; no instalar el candidato iCloud del PR #41. El estado PRO reportó «BACKUP OK», último 14/12/2026 03:33 y «Automático: NO INSTALADO»: inspección de estado y restauración en entorno aislado, no ejecutar copia manual como prueba de lectura.
- La documentación detallada y backlog aprobados ya están incorporados en `main` mediante el PR #163; este documento es el **contrato de ejecución en PRE**, no un nuevo motor ni una nueva funcionalidad.

## T05.1 — Primer cambio propuesto en PRE (PR DRAFT)

**Hipótesis:** en `ownerBundle()` se repite una consulta de `vehicles` por los mismos `dwelling_id`: la lectura `select('*')` para renderizar y una lectura `select('id')` solo para cargar periodos. Se sustituye por **una sola lectura de vehículos** y se reutilizan sus IDs, sin variar los filtros RLS, la lista de viviendas, solicitudes, incidencias, QR o periodos. La consulta de solicitudes continúa iniciándose en paralelo con la de vehículos. Si no existen vehículos, no se emite la consulta `temporary_periods IN []`.

**Resultado garantizado por diseño:** un viaje de red de vehículos menos por ejecución de `ownerBundle`. **No hay medición real de latencia de PRE todavía.** No deducir una reducción de 4,2 s ni de P95 global: `listIncidents()` sigue cargando datos completos y puede dominar la duración.

**Regresión automatizada aislada:** `tools/preprod-tests/owner-bundle-vehicle-read-performance.test.mjs`: dos viviendas, temporales de ambos coches, aislamiento de propietario, solicitudes, vínculo histórico vía vivienda y vehículo, caso cero coches, caso cero viviendas y concurrencia de lectura de solicitudes. Integrada en `npm test` y la batería PRE de Pages.

**Próximo gate:** CI en verde, fusionar por responsable a PRE, Deploy/Smoke, comprobar Inicio en navegador real y comparar tiempos/frío-caliente contra base de PRO sin escrituras. No ejecutar SQL, Edge, Cron, Auth, mails ni datos de prueba. Promoción selectiva a `main` solo tras aprobación posterior.


## T05.2 — Lecturas acotadas de incidencias desde Inicio del propietario (15/12/2026)

**Contexto medido:** tras PR #165, el operador borró las métricas históricas de su navegador y registró en PRE una muestra pequeña: `ownerBundle` 3 llamadas, media ~4.807 ms, P95 ~6.390 ms. Es una referencia **indicativa**, no comparativa ni prueba de mejora/empeoramiento. El formulario de seguimiento sin observación fue corregido aparte (PR #166, backend compartido); **esta optimización no toca ese contrato ni la base de datos**.

**Hipótesis:** `ownerBundle()` filtra localmente incidentes después de llamar a `listIncidents()` sin ámbito. La función global obtiene filas de `incidents`, `incident_followups`, `file_objects` y solicita URLs de evidencia para todos los expedientes visibles, incluidos otros propietarios. El tiempo y el coste de lectura crecen con el histórico.

**Cambio propuesto, únicamente en PRE:**
- `ownerBundle` pasa a `listIncidents({dwellingIds, vehicleIds})`, usando las viviendas asignadas actualmente al propietario y los vehículos de esas viviendas. Mantiene el filtro final por `ID_Vivienda` / `ID_Vehiculo`, igual que antes: no se incorpora propietario histórico, matrícula coincidente, vehículo relacionado ni vivienda relacionada como criterio alternativo.
- `listIncidents(scope=null)` preserva intacta su ruta global sin parámetros para ADMIN, ROOT, panel de incidencias, informes, exportaciones y documentación. La ruta acotada usa PostgREST `OR` por `dwelling_id` / `vehicle_id`, siempre bajo la RLS existente. Si el ámbito está explícitamente vacío, devuelve `[]` sin una lectura global.
- Las consultas a `incident_followups` se acotan a los IDs activos y no absorbidos resultantes; los archivos de `file_objects` a dichos IDs y a sus seguimientos. Se siguen generando **todas** las URLs de evidencia necesarias para esos incidentes, sin descarga diferida ni cambios en fotografías, PDF, historial, puntuación, límites por día, QR o envíos.
- `joinedReferenceData()` **se mantiene** para conservar el comportamiento actual de etiquetas de viviendas, responsable al hecho, vínculos y asociaciones de matrícula posteriores. Esto puede limitar el beneficio de rendimiento: medir, no prometer.

**Regresiones offline:**
- `tools/preprod-tests/owner-incidents-scoped-performance.test.mjs`: dos orígenes (vivienda/vehículo), seguimientos y fotografías, fotografías de seguimientos, expedientes absorbidos, no exposición de otros propietarios, ámbitos vacíos y ruta global intacta.
- `tools/preprod-tests/owner-bundle-vehicle-read-performance.test.mjs`: verifica que el ámbito enviado coincide con las viviendas/vehículos ya recuperados.
- Ambas se ejecutan en `npm test`; CI de PR a PRE usa base aislada para el resto, sin tocar remoto.

**Verificación manual tras merge/Deploy/Smoke PRE (sin escrituras):**
1. Iniciar sesión como PROPIETARIO con acceso legítimo. Confirmar que no faltan incidencias históricas vinculadas por vivienda o vehículo y que sus seguimientos/fotos se muestran.
2. En un propietario sin incidencias (si existe una sesión disponible), comprobar vacío correcto. No crear incidencias de prueba.
3. Borrar las métricas locales una sola vez; medir 3–5 cargas `ownerBundle` en la misma red/dispositivo, con caché fría y caliente anotadas. Comparar mediana, P95 y número de registros, sin concurrencia de estrés.
4. Verificar ADMIN/ROOT: listado global de incidencias, PDF y detalles; no ejecutar envíos de correos, cierres ni cambios de estado.
5. Solo si la experiencia mejora sin pérdida de casos o fotos, considerar promoción **selectiva** a PRO en otro PR. Si no mejora, diagnosticar `joinedReferenceData`, firmas de URLs y fases de carga; revertir **solo frontend** si aparecen regresiones.

**Limitaciones conocidas:** filtros `IN` de URLs de PostgREST para ámbitos muy grandes podrían necesitar partición por lotes; no se introduce paginación ni SQL en este incremento. La comparación PRE/PRO todavía no separa automáticamente métricas de los dos entornos guardadas en el mismo navegador.

## T05.4a — Reintroducción segura de la caché concurrente (16/12/2026)

**Incidente y recuperación:** el PR #174 creó accidentalmente un árbol Git incompleto (PRE pasó de 461 a 3 entradas); el PR #175 restauró el árbol exacto del commit anterior, pasando el CI de validación aislada y publicando Pages PRE. La optimización del #174 quedó revertida. **No reutilizar su commit, árbol Git ni hacer merge de ramas completas.** Este nuevo PR nace de `supabase-poc@08fc3590` y verifica explícitamente que su árbol incluye todos los archivos previos y solo modifica los cuatro archivos previstos.

**Mejora:** `createRuntime().cached()` comparte peticiones simultáneas de la **misma clave** mediante `inFlight`; conserva TTL 15 s, no persiste errores, y una generación de invalidación impide que una lectura antigua vuelva a poblar la caché tras `invalidate()`. No combina claves diferentes ni modifica RLS. Tests offline: `tools/preprod-tests/runtime-cache-coalescing.test.mjs`, incorporado a `npm test`.

**Gates:** comprobar GitHub diff con ausencia de borrados no autorizados y CI (pruebas, bundle, Vite); revisar invalidación al cerrar sesión y tras escrituras, y verificar smoke PRE tras eventual merge. Medir tiempos reales comparables en Owner/Dashboard antes de concluir aceleración. PRE/PRO comparten Supabase: no hay migración, escritura ni consulta remota de carga en este incremento. **No promover a PRO sin medición y validación funcional.**

## T05.2 — Proyección ligera de incidencias del Dashboard (16/12/2026)

**Problema verificado en código:** `dashboard()` utilizaba `listIncidents()`, que descarga expedientes completos, seguimientos, `file_objects`, referencias y potencialmente metadatos de último control, y resuelve evidencias aunque el Dashboard únicamente usa estado, fecha, tipo, matrícula observada, IDs de vivienda/vehículo e intentos. Ese coste no era necesario para pintar estadísticas y avisos.

**Cambio acotado PRE:** `dashboardIncidentSummaries()` consulta directamente `public.incidents` por PostgREST bajo **la misma sesión y RLS vigente**, seleccionando solo nueve columnas. Excluye expedientes absorbidos como `listIncidents()` y conserva el orden descendente por `occurred_at`. La representación enviada al cálculo del Dashboard preserva `ID_Incidencia`, `FechaHora`, `Estado`, `Tipo`, `MatriculaObservada`, `ID_Vivienda`, `ID_Vehiculo` e `Intentos`. No introduce filtros nuevos que oculten históricos. La ruta `listIncidents()` continúa íntegra en listados, detalle, PDF y descargas.

**Alcance de eficiencia garantizado por diseño:** evita pedir `incident_followups`, `file_objects`, firmas de evidencias, referencias y RPC de últimos controles **solo para la lectura de incidencias del Dashboard**. Continúa obteniendo todas las filas visibles de `incidents` para preservar tendencias, antigüedad y avisos; no es paginación ni prueba de reducción cuantitativa de P95. El resto del Dashboard mantiene sus lecturas.

**Pruebas offline:** `tools/preprod-tests/dashboard-incident-summaries-performance.test.mjs`, incluida en `npm test`: conteos abiertos y repetidos, exclusión de absorbidos, alertas, ausencia de lectura completa y ámbito de RLS sin bypass. Una evaluación real en PRE debe medir 3–5 cargas, conteos y latencia antes/después, con usuarios ADMIN/ROOT/PROPIETARIO autorizados, sin pruebas de carga ni escrituras.

**Protección de integridad:** comparar el árbol y todos los blob SHA antes de publicar: ningún archivo se elimina, solo cambia `dashboard.js`, `package.json`, este documento y se añade el test. No se toca el bundle de `assets/js/app.bundle.js`: el generador `tools/frontend/build-bundle.mjs` solo agrupa módulos frontend no Supabase, por lo que este módulo se carga por su propio archivo.

**Gates pendientes:** CI aislado, comprobación de accesos por rol, Dashboard visual/contador, Deploy/Smoke PRE y medición comparativa. No aplicar SQL, no alterar Edge/Auth/RLS ni enviar correos. Promoción selectiva PRO tras validación y aprobación.

## Gestión de Usuarios — fechas reales de inicio de sesión (16/12/2026)

**Incidencia verificada:** la UI mostraba `profiles.last_access_at`, campo histórico migrado de Sheets, aunque `auth.users.last_sign_in_at` presenta timestamps distintos o `NULL` (consulta read-only del responsable, diciembre 2026). Un usuario CONTROL sin controles registrados pudo haber iniciado sesión: **actividad operativa y login son métricas distintas**.

**Corrección versionada, no desplegada:** añadir acción de solo lectura `getUserLastSignIns` a la Edge Function existente `parking-admin`. Reutiliza autenticación y autorización ADMIN/ROOT, consulta solo los IDs miembros de la comunidad del operador, usa `service.auth.admin.listUsers` con paginación completa y devuelve exclusivamente el diccionario `{lastSignIns:{userId:timestamp|null}}`. Sin emails, tokens, contraseñas, sesiones ni datos Auth adicionales. No consulta Auth desde el navegador. La pantalla `Gestión → Usuarios` sobreescribe **solo en memoria** `LastAccessAt` con el dato de Auth y renombra la columna «Último inicio de sesión». Si la consulta falla, muestra error en lugar de la fecha falsa; si no hay valor, muestra «—» sin deducir que nunca utilizó la app. `profiles.last_access_at` permanece inalterado.

**Precauciones:** `last_sign_in_at` indica el último inicio de sesión conocido por Auth, **no la última actividad, ni el último uso de un token existente**. Los registros migrados pueden contener fechas antiguas procedentes de aprovisionamiento: no afirmar actividad humana sin otras evidencias. La cuenta ROOT técnica no se mezcla con la funcional CONTROL; las fechas se obtienen por UUID Auth de cada usuario, sin unir por email. No editar historiales ni importar firmas privadas.

**Despliegue coordinado pendiente:** PRE y PRO comparten la misma Edge Function. Fusionar frontend PRE sin desplegar previamente esta acción haría que la pantalla Usuarios fallase; primero validar contrato aislado y autorizar explícitamente el despliegue no destructivo de la Edge Function común, verificar permisos ADMIN/ROOT y rechazo de PROPIETARIO/CONTROL, y después habilitar la UI en PRE y promover selectivamente a PRO. No desplegar automáticamente durante el merge/CI.

## Gestión → Usuarios — fecha de última actividad operativa (16/12/2026)

**Decisión:** sustituir la columna «Último inicio de sesión» por «Última actividad», sin tocar históricos Auth. El login no implica actividad ni representa uso con sesión persistente. Ejemplo: Ana Delgado tiene actuaciones el 08/12 aunque Auth registra el último login de noviembre.

**Criterio:** máximo `occurred_at` entre `qr_controls.user_id`, `plate_controls.user_id`, `incidents.created_by` e `incident_followups.created_by`, por UUID funcional y comunidad. La corrección ROOT → CONTROL existente ya se refleja en atribuciones; no volver a regularizar. No incluye accesos a la web sin actuaciones. Sin movimientos, mostrar «—».

**Implementación:** acción solo lectura `getUserLastActivities` en la Edge Function administrativa existente, autorizada solo para ADMIN/ROOT, con `actorCommunityId` derivada de la sesión, paginación y fallo explícito ante historial incompleto. La UI presenta `LastActivityAt` sin reutilizar `profiles.last_access_at` ni consultar Auth; se mantiene `getUserLastSignIns` por compatibilidad. Pruebas offline en `tools/preprod-tests/user-last-activity.test.mjs`, incluidas en `npm test`.

**ATENCIÓN al despliegue:** PRE y PRO comparten la misma Edge Function. Desplegar la acción compatible en backend compartido **antes** de fusionar el frontend; no ejecutar SQL ni enviar correos. Probar datos ADMIN/ROOT, denegación CONTROL/PROPIETARIO, comunidad y fecha Madrid. No confundir última actividad con inicio de sesión.

## Gestión → Usuarios — sumar movimientos de auditoría (16/12/2026)

**Decisión funcional:** «Última actividad» refleja también cambios auditados por propietarios y administradores, no únicamente las cuatro operaciones de CONTROL. Se calcula el máximo `occurred_at` entre QR, búsqueda de matrícula, alta de incidencia, seguimiento y `audit_log` de la comunidad; no equivale a último login ni última visita.

**Autoría segura:** se utiliza exclusivamente `actor_user_id` de auditoría, **nunca** `user_id` (que puede ser el usuario afectado) ni `actor_email` (ROOT técnico y CONTROL funcional comparten email visible). Solo `source = 'APPLICATION'`: se excluyen `LEGACY_SHEET` y `MIGRATION`. Los eventos `ROOT_*` sobre entidad `SYSTEM` son de sesión técnica y no cuentan como actividad operativa. La actividad ROOT técnica no se atribuye artificialmente al usuario funcional por email. Las cuatro fuentes actuales permanecen sin cambios.

**Compatibilidad:** solo cambia la acción existente `getUserLastActivities` de `parking-admin`. El frontend y su contrato permanecen intactos. Se agregan aserciones offline en `tools/preprod-tests/user-last-activity.test.mjs`, y la consulta tiene paginación con fallo explícito ante resultados incompletos.

**Gates:** PRE/PRO usan la misma Edge Function. No desplegar automáticamente; aprobar el backend compartido tras CI, comprobar ADMIN/ROOT, rechazo de CONTROL/PROPIETARIO, auditoría de propietarios con cambios reales, usuarios sin actividad, y ausencia de atribución por `user_id` o correo. Las lecturas sin evento registrado no aparecen.

## Gestión → Usuarios — fecha única de última actividad (16/12/2026)

**Decisión final del operador:** mantener **solo** la columna «Última actividad», sin columnas ni contador de operaciones. Mostrar la fecha más reciente de (1) último login de Supabase Auth (`last_sign_in_at`), (2) cambios auditados `audit_log` por `actor_user_id` y (3) escaneos QR, búsquedas, incidencias creadas y seguimientos con atribución funcional. El máximo se calcula sobre timestamps completos antes de convertirlos para mostrar Madrid.

**Backend:** reutilizar `getUserLastActivities` de `parking-admin` (contrato frontend idéntico). Tras leer movimientos y auditoría, recorrer Auth mediante `service.auth.admin.listUsers` con paginación completa, actualizando por UUID **solo miembros** de la comunidad autorizada. Nunca cruzar email ROOT técnico/CONTROL ni atribuir operaciones del usuario afectado al actor equivocado. Si falla la paginación, devolver error, no fechas parciales.

**Interpretación:** una fecha puede proceder únicamente de login aunque no existan operaciones. Un guion indica **ausencia de señal en las tres fuentes**, no prueba que nunca haya utilizado la web. No se crea telemetría de navegación, ni se cambian columnas de la interfaz, auditoría histórica, Auth, SQL o registros. Tests offline actualizados para usuario con actividad y usuario con solo login, permisos y seguridad de Auth.

**Activación:** el frontend de PRE ya invoca esta acción, pero la Edge Function es compartida con PRO: validar CI, aprobar y desplegar de forma controlada desde commit exacto, comprobar fechas de casos conocidos y el rechazo CONTROL/PROPIETARIO. Ningún despliegue automático al fusionar.
