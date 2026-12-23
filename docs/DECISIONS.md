> **Vigencia (11/12/2026):** conservar el registro historico; [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) prevalece para decisiones de release.

# Registro de decisiones — QR Parking Comunidad

> Registro cronológico y fuente de razones, no un duplicado de la documentación funcional. Fecha de corte: 2026-12-09. **Decisión** no equivale a **implementación**, **despliegue** o **activación**. Para estado actual ver [MIGRATION_STATUS.md](MIGRATION_STATUS.md).

| ID | Fecha | Decisión / motivo | Estado de aplicación y referencias |
|---|---|---|---|
| ADR-01 | 2026-12-09 | `docs/PROJECT_CONTEXT.md` es el punto de entrada para nuevos agentes; los documentos existentes conservan detalle. Evitar auditorías y duplicados. | PR #92 fusionado; regla de actualización en cada PR arquitectónico. |
| ADR-02 | 2026-12-09 | Reutilizar el **único diseño oficial** del PDF (jsPDF) para usuarios y comunicaciones, no inventar un segundo diseño. | PR #93 extrae `incident-pdf-renderer.js`; **adaptación automática del servidor pendiente**. |
| ADR-03 | 2026-12-09 | Los documentos de apertura y cierre deben corresponder al momento del evento; no incorporar fotos, seguimientos ni propietarios actuales a una apertura histórica. Fallar cerrado ante evidencia insuficiente. | PR #94 introduce contrato de validación; productor de snapshot completo pendiente. |
| ADR-04 | 2026-12-09 | Mantener igualdad exacta del manifest de módulos entre bundle legado y Vite para evitar que un CI de PR verde oculte fallo Pages. | PR #95 fusionado y workflow de despliegue PRE posterior en verde. |
| ADR-05 | 2026-12-09 | El worker grouped **no** debe generar ni enviar el PDF ASCII reducido. Para cierres reutiliza el oficial; para aperturas exige documento preexistente. | PR #96 fusionado en GitHub. No implica deployment de Edge ni correo activado. |
| ADR-06 | 2026-12-09 | Mantener las 11 recuperaciones históricas en `recovery/held` hasta revisar cada documento, destinatarios y decisión de liberación. | Operación prohibida sin autorización; no cambiar por merge o test. |
| ADR-07 | 2026-12-09 | No retirar Apps Script/Drive/Sheets ni activadores por intuición. Separar workers vacíos de tareas efectivamente procesadas; preservar backup hasta verificar sustituto y restauración. | Auditoría parcial; consumidores remotos y vigencia pendientes. |
| ADR-08 | 2026-12-09 | Separar ramas frontend PRE/PRO, versiones Apps Script y despliegues Edge; no asumir que coinciden. | Regla de verificación operativa, no automatización garantizada. |

| ADR-09 | 2026-12-09 | Preparar apertura automáticamente **después** de registrar todas las referencias de fotografía; no hacerlo en el trigger INSERT (todavía no tiene evidencias). Enviar solo si existe PDF privado inmutable. | PR de integración de apertura en revisión: UI → Edge protegida, no backfill histórico ni envío; pendiente servidor autónomo y pruebas reales. |

| ADR-10 | 2026-12-09 | Guardar SHA-256 y cardinalidad esperada de fotografías; sellar apertura al terminar evidencias y cierre en la transición a Cerrada, usando únicamente la apertura histórica ya congelada. | Migración nueva solo versionada, sin aplicar. Vincular con PR #99 tras CI, sin activación operativa. |

| ADR-11 | 2026-12-09 | Un **solo renderer oficial** para navegador y servidor. Supabase es responsable exclusivo de crear adjuntos automáticos; la web solo visualiza/descarga manualmente. Cierre canónico y PDF adjunto deben ser byte-idénticos; si hay conflicto, no enviar. Retirar `incident-event-pdf.ts`. | Implementación propuesta en PR #100 (dependiente de #99); pendiente validación integral y despliegue coordinado. |

| ADR-12 | 2026-12-09 | Rediseñar los cinco correos manteniendo Resend: creación de incidencia con foto inicial privada incrustada mediante CID y enlace a expediente, sin PDF; cierre con enlaces independientes a expediente y PDF final autenticado; solicitudes sin cambios de contrato y semanal con XLSX. Primera liberación solo por IDs exactos de dispatch revisados, nunca por habilitación masiva. El PDF final no se reconstruye desde el estado mutable; se genera bajo demanda solo desde snapshot oficial completo. | Candidato en rama de integración, pendiente CI, revisión remota de plantillas, pruebas autenticadas y autorización de despliegue. Ningún correo activado. |

## Opciones descartadas o no autorizadas

- **PDF ASCII como sustituto del oficial:** insuficiente (sin fotografías y seguimientos).
- **Generar aperturas desde el estado actual al enviar:** incorrecto históricamente; las evidencias se registran después del INSERT y los seguimientos pueden cambiar.
- **Envío automático por activar Cron directamente o fusionar PR:** no autorizado; faltan controles de despliegue, destinatarios, versiones, documentos y pruebas completas.
- **Reactivar outbox por destinatario o MailApp de respaldo para grouped:** no forma parte del flujo aprobado y puede crear mensajes duplicados, perder CC o el contrato de plantillas.
- **Eliminar legados por no aparecer registros en una pestaña de Sheets:** evidencia insuficiente.

## Cómo registrar decisiones futuras

Añadir una fila con ID, fecha, motivación, alternativas descartadas, consecuencias y enlaces a PR/migración. Registrar aparte evidencias de **despliegue real**, resultado de pruebas y aprobaciones explícitas. Revisar esta tabla cuando cambien contratos, RLS, buckets, envío, PDF, bridge o las ramas PRE/PRO.

| ADR-13 | 2026-12-10 | Rechazar previsualizaciones ADMIN parciales o procedentes de Edge anterior a #107. Nunca exhibir fallbacks de interfaz como hechos históricos. | Corrección en rama posterior a #107, aún no desplegada. |
| ADR-14 | 2026-12-10 | Matrícula de incidencia exclusivamente desde snapshot; vivienda exige sello `official_document` v1 del mismo evento y destinatario original, sin deducciones de datos actuales. Si falta evidencia, «No identificada». | Implementación propuesta sin SQL/backfill; eventos antiguos sin sello continúan indeterminados. |
| ADR-15 | 2026-12-10 | Mantener el correo Weekly intacto, con XLSX privado adjunto; los otros cuatro usan HTML original con variables acordadas. Merge de código, publicación Resend, deploy Edge y activación requieren autorizaciones independientes. | ZIP validado offline; publicación/despliegue/activación NO autorizados. |

## ADR-16 — 2026-12-10: evidencia graduada de vivienda en correos
Tras la Edge v67 se confirmó un caso real (5786JNL) con vivienda Bloque 3, 1A, responsable original coherente y `dwelling_attributed_late=false`, sin sello `official_document`. Se mantiene el sello como prueba prioritaria. Cuando falta y se corroboran la propiedad original, antigüedad y ausencia registrada de atribución tardía, se permite mostrar vivienda con `dwellingSource=corroborated` y `dwellingVerified=false`. Un sello presente pero inválido bloquea el fallback; cambios de propietario, atribución tardía, diferencias de comunidad o de dispatch original fallan cerrados. Es una heurística explícitamente no certificada, susceptible a modificaciones manuales no auditadas. Captura inmutable del ID de vivienda en el evento será una mejora futura independiente con autorización SQL. Sin activaciones ni cambios remotos.

## ADR-17 — 2026-12-10: prohibido igualar índices por vivienda única
Se corrige el supuesto de que «propietario con una sola vivienda» implica igualdad del índice. Las puntuaciones solo se calculan sobre hechos verificables para cada ámbito: vivienda por `ID_Vivienda` y propietario por `ID_PropietarioAlHecho`; las incidencias sin responsable histórico pertenecen al índice de la vivienda y nunca al personal. La leyenda «mismo historial» se muestra únicamente cuando los conjuntos coinciden realmente. Un historial personal vacío muestra «Sin atribución verificada» en fichas, no 100/100. No modificar la función de cálculo, score persistido ni atribución histórica. Aplicación propuesta mediante PR aislado, sin SQL, merge, despliegue ni envío.

## ADR-18 — 2026-12-10: propietario actual como cartera de viviendas (rectificación ADR-17)
La aclaración funcional establece que la puntuación del propietario se deriva de **todas sus viviendas actuales**, y no se limita a hechos con propietario históricamente probado. Una sola vivienda implica igualdad estricta de puntuaciones. Dos o más viviendas implican combinar incidencias únicas en el motor de scoring una vez; no media de puntuaciones. Los casos de vehículos registrados posteriormente que pasan a una vivienda se incluyen automáticamente en el índice de esa vivienda y del propietario actual. No modificar `responsible_at_event_user_id`: la responsabilidad al hecho no es el índice de cartera. Los casos sin coincidencia única de matrícula permanecen no atribuidos hasta revisión. Esta decisión **supersede la interpretación inicial de ADR-17**, conserva la fórmula de scoring y no autoriza SQL/backfill/deploy.

## ADR-19 — 2026-12-10: formato corto de vivienda en emails sin sufijos históricos

**Decisión del usuario:** en la variable `DWELLING` de las cuatro plantillas de incidencias y solicitudes debe aparecer solo `Bloque 7, 1 A` (patrón `Bloque {bloque}, {planta} {puerta}`), nunca `Bloque 7 · Planta 1 · Puerta A` ni el sufijo `(vivienda vinculada actualmente; sin constancia histórica)`. Para Ático se mantiene el valor real de `floor`: `Bloque 7, Ático A`.

**Razonamiento:** el mensaje al destinatario es más legible. Se mantiene la distinción de procedencia `dwellingSource` y la marca `dwellingVerified`, sin propagar propietario actual como propietario histórico; la incertidumbre se expone en **previsualización ADMIN**, no concatenada al nombre de la vivienda en el correo. Las comprobaciones de sellos históricos, pertenencia a comunidad, matrícula única, propietario/destinatario y bloqueo de reenvíos históricos siguen intactas. Si no hay asociación segura, `DWELLING='No identificada'`. Este ADR **sustituye solamente el formato visual** definido en la implementación #112; no cambia los ADR 14/16/18 sobre trazabilidad o puntuaciones.

**Estado:** PR separado pendiente de CI/merge/deploy; Edge v70 del PR #112 confirmada por captura de operador; no modificaciones de datos ni activación de correos.

## ADR-20 — 11/12/2026: cierre técnico #115, sin activar comunicaciones

El rollout #115 se cierra técnicamente sólo respecto de los componentes comprobados: GitHub, Pages PRE, ROOT SQL, Edge v74, Resend metadata 5/5, visibilidad ROOT/ADMIN. Previews de solicitudes reales diferidos por falta de eventos; envío, publicación HTML, apply ROOT real, recovery y migración documental requieren aprobaciones independientes. `RESEND_PREFLIGHT_API_KEY` tiene privilegios Full access, con política de revocación pendiente. Fuente: [continuidad](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md).

## ADR-21 — 11/12/2026: staging Sheet/JIT no implica cutover

La importación Sheet→Supabase y Auth JIT están validados históricamente en staging, pero sin paridad funcional productiva acreditada. `tools/sheet-import` usa dry-run por defecto y exige credenciales y checksum XLSX para APPLY. Mantener Apps Script/Sheet productivos, `main`, QR/URL históricos y credenciales legacy hasta completar E2E y los bloqueos del [estado de migración raíz](../MIGRATION_STATUS.md), reconciliación de XLSX fresco y autorización separada.

## ADR-22 — 11/12/2026: QR individual persistente y autorización por plaza

**Decisión funcional:** tres coches pueden estar registrados en una vivienda con solo dos plazas. El coche Desasignado **conserva su QR individual**, sin autorización para estacionar. El propietario puede liberar e intercambiar Slot 1/2 entre coches Activo/Desasignado de **la misma vivienda**, sin transferir ni regenerar el token de ninguno. Solo el coche Activo, con Slot 1/2 y credencial QR válida, está autorizado. El QR de reserva no es autorización.

**Sanciones y bajas:** al pasar a Suspendido o Baja se libera plaza y se invalida el QR anterior de forma definitiva. El vehículo no puede intercambiar plaza ni recuperar el QR anterior. La reactivación requiere solicitud y aprobación ADMIN; una vez aprobada se genera un **token nuevo**, aunque el estado posterior sea Desasignado. Moto conserva el circuito sin QR ni plaza. La sustitución física de coche **no transfiere el QR** del coche sustituido.

**Temporales:** es obligatorio rechazar cualquier matrícula habitual ya registrada de la misma comunidad, cualquiera que sea su estado (Activo/Desasignado/Suspendido/Baja). No se crea un temporal para intercambiar coches propios. Esta decisión **confirma** la restricción del PR #123, ya aplicada remotamente según comprobación del operador.

**Implementación/estado:** [PR #126](https://github.com/floresderiviera/parking-comunidad/pull/126) en Draft; migración `20261211143000_vehicle_qr_permanent_slot_exchange.sql` y pruebas `038_qr_retention_slot_exchange.sql`. **Sin apply remoto, merge ni despliegue**; CI de BD pendiente de aprobar. Manuales operativos [ES](user-manual/Manual_Usuario_Parking_Comunidad_ES.md), [EN](user-manual/Community_Parking_User_Manual_EN.md); contrato técnico [QR/slots](VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md). No altera envío de correos, cron, recuperación histórica ni migración Sheet → Supabase.

## ADR-23 — 11/12/2026: documentación obligatoria en el mismo PR

Cada cambio funcional debe actualizar el manual **en español e inglés** y los Markdown pertinentes: contexto, decisión ADR, modelo/arquitectura si procede, runbook, pruebas y despliegue. El estado `código en PR`, `CI`, `merge`, `migración aplicada` y `funcionalidad disponible` se documenta por separado. Los PDF/DOCX del manual requieren regeneración y verificación visual cuando cambia el Markdown; mientras no se actualicen deben indicarse como históricos, para evitar instrucciones contradictorias.

## ADR-24 — 11/12/2026: intercambio desde Inicio, por vivienda, sin lógica de negocio duplicada

**Decisión UX:** situar el acceso «Intercambiar vehículos» en **Inicio → Mis viviendas**, dentro de cada tarjeta de vivienda activa que tenga al menos un vehículo Desasignado con QR activo. Esta ubicación conecta el cambio con las plazas que muestra el resumen y evita mezclar vehículos de viviendas distintas. No añadir una tarjeta global que pierda el contexto de la vivienda.

**Interacción:** seleccionar un coche en reserva, elegir Slot 1/2 y revisar qué matrícula ocupa ese slot; confirmar el desplazamiento del vehículo anterior. Reutilizar `ownerAssignSlot` y `assignVehicleSlot`; no crear nuevas tablas, RPC ni permisos. Refrescar el estado/ocupante antes del envío para proteger contra formularios obsoletos; el backend conserva las restricciones autoritativas.

**QR:** entrante y saliente conservan la identidad QR individual, salvo que su QR estuviera revocado, caso que queda excluido. Desasignado no tiene permiso de estacionamiento. No permitir Suspendido, Baja, Moto ni matrículas temporales como candidatos.

**Estado:** implementación únicamente en rama PRE de interfaz, pendiente de CI, PR, merge y E2E; documentación ES/EN y contexto actualizados conjuntamente. PDF/DOCX originales siguen pendientes de sincronización.

## ADR-25 — 11/12/2026: recuperación de todas las incidencias Abiertas
La selección histórica se hará por estado **actual** `Abierta`, por **ID de incidencia** y sin fecha mínima, no por matrícula. Inventario 54: 14 live approved pending, 6 recovery held pending y 34 sin dispatch. Se exige revisión de identidad y tipo originales, destinatarios, fotografía real, historial de envíos por cualquier proveedor y reserva idempotente. Held conserva el bloqueo hasta autorización individual; los 34 sin dispatch requieren diseño sin fabricar snapshots. No mover cutoff ni activar envíos por esta decisión. ROOT técnico `1321LBC` recibido y prueba revocada. [Estado vigente](ESTADO_OPERATIVO_2026-12-11.md).

## ADR-26 — 11/12/2026: una sola entrega de los pendientes operativos prioritarios

El operador solicita **priorizar notificaciones** y evitar PR fragmentados: consolidar recuperación de abiertas, cuatro eventos futuros, weekly, validación del intercambio desde Inicio y manuales ES/EN con PDF/DOCX en la rama del PR #129 existente, ampliando su alcance de Draft documental a integración completa antes del merge. El PR #127 de intercambio está **fusionado en PRE** y se valida sin duplicar implementación. PRO se promocionará después con el PR #125 existente, una vez resueltos sus conflictos. Una sola entrega coordinada no equivale a habilitar automáticamente correos, secretos, SQL, Cron o PRO: cada operación sobre el backend compartido conserva autorización, control de cambios y pruebas de reversión. Los experimentos #41/#10 y el cutover Sheets→Supabase no entran por defecto.

## ADR-27 - 11/12/2026: reutilizar enlace de descarga PDF oficial existente en PRO

**Evidencia:** el operador comprobo desde la previsualizacion ROOT de PRE que el `PDF_URL` de `incidencia-cerrada` abre PRO con `?openIncident=...&viewPdf=1` y descarga efectivamente el PDF oficial del expediente cerrado seleccionado. Esto acredita la descarga de ese caso; no equivale a garantizar todos los cierres futuros.

**Decision:** mantener el generador y el flujo de descarga actuales; no duplicarlos ni aplicar `20261209183000_official_document_event_seal.sql` por defecto. La migracion esta totalmente ausente en la base segun el preflight remoto (tabla, funciones, triggers y registro). La dependencia que queda por evaluar es la validacion del worker: hoy comprueba la disponibilidad del PDF canonico en Storage antes de enviar el aviso, mientras el enlace ya funciona desde la aplicacion. Cualquier ajuste debe conservar autorizacion, comprobacion real de documento disponible, seguridad, idempotencia y bloqueo ante PDF ausente. No activar los cuatro eventos futuros ni el semanal hasta QA y autorizacion independientes.

**Referencia:** [estado operativo](ESTADO_OPERATIVO_2026-12-11.md), [plan de pendientes](PLAN_CIERRE_PENDIENTES_2026-12-11.md), [circuito de nuevos eventos](MAIL_NEW_EVENTS_RELEASE_2026-12-11.md). Triggers: 3/3 activos; 19 evidencias con hash/conteo; 3 XLSX `ready` y con archivo; 21 cierres `live/pending`, pendientes de clasificar. Ninguna accion de despliegue, envio, secretos o migracion queda autorizada por esta decision.

## ADR-28 - 11/12/2026: cierre de incidencia por enlace oficial existente, sin otra puerta PDF en el worker

El operador solicita conservar el generador y la descarga de PDF tal como funcionan, sin otro sellado ni una validacion duplicada en el worker. La plantilla `incidencia-cerrada` ya utiliza `PDF_URL` hacia PRO y el operador comprobo la descarga real del PDF. El PR propuesto elimina **solo** el control previo de Storage para `incident.closed` en el worker agrupado. Mantiene URL, descarga autenticada, permisos, controles de seleccion/envio, cuotas e historial. Si el PDF aun no existe al abrir el enlace, la aplicacion seguira devolviendo `PDF_NOT_FOUND`. Estado: **propuesto en PR; no fusionado ni desplegado**. No tocar `main`, migraciones, Cron, secretos, 21 cierres historicos ni recuperacion automatica.

## ADR-29 - 11/12/2026: un solo manual Markdown en GitHub Pages para PRE y PRO

El operador establece **una edición compartida**, no dos manuales por rama. Las fuentes `Manual_Usuario_Parking_Comunidad_ES.md` y `Community_Parking_User_Manual_EN.md` residen en `supabase-poc`, desde donde el workflow Pages las copia a la **ruta raíz común** junto con `manual.html`. PRE y PRO utilizarán `https://floresderiviera.github.io/parking-comunidad/docs/user-manual/manual.html?lang=es|en`. No requiere API GitHub, tokens, migraciones ni servicios nuevos. Toda función exclusivamente PRE debe quedar identificada en el texto compartido.

La aplicación PRE podrá usar el visor tras fusionar el PR y publicar Pages. PRO utilizará el mismo visor cuando se promueva su frontend; mientras tanto conservará su botón PDF antiguo. Los PDF/DOCX previos se archivan y no se regeneran. **No se modifica el generador ni la descarga del PDF oficial de incidencias.** Criterios de aceptación: CI, URL compartida, ES/EN, accesibilidad básica y móvil.

## ADR-30 - 11/12/2026: intercambio de plaza claro y documentacion viva por cada avance

**Decisión del operador:** el intercambio debe estar en `Inicio → Mis viviendas` y ser comprensible para usuarios sin formación: elegir coche que entra, escoger plaza, revisar panorama «Antes / Después» incluyendo el coche que sale y la pérdida de autorización, mantener el QR individual, aceptar expresamente y ejecutar una sola vez. La UI nunca debe habilitar la confirmación sin selección y consentimiento. La acción deshabilitada debe explicar por qué falta un coche de reserva. No usar la vía de matrícula temporal ni realizar intercambio entre viviendas. Se reutiliza `assignVehicleSlot` sin modificaciones del backend. E2E no efectuado; cambio candidato en revisión.

**Regla permanente:** cada funcionalidad instalada o avance debe actualizar los documentos operativos, las decisiones y los manuales ES/EN correspondientes, con estado real por capa (código / CI / merge / Pages / backend / aceptación) y los pendientes de validación. Evitar textos obsoletos que den a entender despliegue no acreditado.

## ADR-31 - 11/12/2026: evitar etiquetas técnicas en la interfaz del propietario

**Decisión:** las etiquetas visibles de Inicio deben ser texto natural en ES/EN, incluidas las cantidades singulares y plurales; ninguna clave interna como `ownerSwap.reserveCount` puede llegar al usuario. Añadir a la prueba habitual de Inicio una comprobación de **todas** las claves `t('ownerSwap.*')` utilizadas por el código frente a los dos diccionarios, no solo la existencia del objeto `ownerSwap`. Este cambio es puramente de visualización y no altera flujo de intercambio, RPC, QR, permisos, Supabase ni notificaciones. Registrar por separado CI, integración, Pages y verificación real.

## ADR-32 - 11/12/2026: aceptación funcional Q-01 y separación de controles de release

**Confirmación del usuario:** el intercambio de vehículos desde `Inicio → Mis viviendas` se considera funcionalmente correcto y aceptado (punto 1 OK). Los PR #139 y #140 están fusionados y con despliegue PRE exitoso. No reabrir ni rediseñar ese flujo sin nueva incidencia.

La aceptación UX **no sustituye** la evidencia independiente de QR preservados, estado Desasignado sin permiso de estacionamiento ni segregación de viviendas en el gate de promoción R-01. Documentar esos controles al preparar PRO. No alterar backend, notificaciones, PDFs ni otros circuitos por el cierre de Q-01.

## ADR-33 — 16/12/2026: identidad funcional ROOT para incidencias y seguimientos

**Decisión:** la cuenta Auth técnica ROOT sigue separada, pero una operación de incidencia/seguimiento realizada desde ROOT debe guardarse con el único perfil funcional CONTROL activo de la misma comunidad y correo de acceso visible; si la relación no es única, rechazar la operación en lugar de guardar `created_by = NULL`. Usuarios normales conservan su propio `auth.uid()`. Ya se aplicó manualmente la función en Supabase remoto compartido; el backfill autorizado 70+74 está realizado y verificado, no se repite. Versionar mediante migración independiente sin reejecución automática remota. **Gate:** pendiente prueba funcional posterior al cambio, CI y reconciliación de historial de migraciones. Ver [ROOT_CONTROL_ATTRIBUTION_2026-12-16.md](ROOT_CONTROL_ATTRIBUTION_2026-12-16.md).

## ADR-34 — 23/12/2026: diagnóstico de QR sin confundir identificación, revocación y ausencia

**Decisión aprobada y verificada por el operador:** un vehículo `Desasignado` puede mantener un QR identificativo `Activo` sin slot y **sin autorización para estacionar**. Un `Baja` con token ausente y estado `Revocado` está correctamente revocado. Un `Suspendido` sin slot ni token, con estado QR `NULL` (incluidas las motos, que no usan QR), **no conserva acceso**. La comprobación `NO_ACTIVO_CON_ACCESO` sí debe señalar slot retenido, token conservado o QR expresamente `Activo` en Suspendido/Baja. Mantener el comportamiento de Desasignado para sus propias inconsistencias.

**Evidencia:** PR #291 y #292 fusionados y CI aislado OK; ambas sustituciones SQL de `public.parking_consistency_report()` aplicadas manualmente en Supabase compartido con autorización separada, huella posterior `96c925f1ab9d824d0f60b1b4b471e121`. Auditoría real del predicado: cero filas; matriz de diez estados: 10/10 OK; interfaz ADMIN PRE: 0 errores, 0 inconsistencias, 0 total. **No se han modificado** vehículos, plazas ni QR; el dato prueba la corrección del diagnóstico, no necesariamente todas las rutas de autorización de escáner. La aceptación visual en PRO y validaciones de roles siguen pendientes. Documentos específicos: [F06-QR-01](features/F06_QR_CONSISTENCY_PERMANENT_QR_2026-12-23.md) y [F06-QR-02](features/F06_QR_02_SUSPENDED_NULL_NO_ACCESS_2026-12-23.md).

**Control de despliegue:** los scripts de propuestas están intencionadamente fuera de `supabase/migrations`; nunca ejecutar `supabase db push` ni volver a instalar F06-QR-01/02 para revalidar. PRE/PRO comparten proyecto; cualquier evolución requiere nueva revisión de definición instalada y autorización de SQL independiente. La bandeja F06.2 es otra funcionalidad y no valida ni activa F07.1.
