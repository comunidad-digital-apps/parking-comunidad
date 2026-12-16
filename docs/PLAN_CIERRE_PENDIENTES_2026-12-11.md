# Registro único de pendientes y criterios de cierre — QR Parking Comunidad
**Corte:** 11/12/2026. **Referencia:** [estado operativo vigente](ESTADO_OPERATIVO_2026-12-11.md).
**Finalidad:** cerrar temas con evidencia, no reabrir auditorías generales ni confundir PR fusionado con producción operativa. Este registro es de seguimiento y **no autoriza** envío de mensajes, cambio de secretos, Cron, migraciones, merge ni despliegue.

## Regla de seguimiento
Cada tema tiene un ID estable, prioridad, estado, prueba de cierre y dependencia. Marcar **CERRADO** solo cuando exista evidencia con SHA/versión desplegada y, donde proceda, prueba funcional real. Cuando se cierre, registrar fecha, resultado y evidencia en este mismo archivo. Las cantidades de Supabase son una fotografía del 11/12 y pueden cambiar.

| ID | Prioridad | Tema | Situación al corte | Criterio objetivo de cierre |
|---|---|---|---|---|
| N-01 | P0 | Aprobación del inventario de abiertas | **EN REVISIÓN**: 54 abiertas; 14 live/approved/pending, 6 recovery/held/pending, 34 sin dispatch | Lista exacta por ID, motivo, foto original íntegra, estado actual, destinatarios Para/CC, notificaciones y reservas previas, excepciones clasificadas; revisión antes del envío |
| N-02 | P0 | Resolver los 34 casos sin dispatch | **BLOQUEADO TÉCNICAMENTE**: vía #128 solo procesa eventos existentes | Ruta histórica explícita e idempotente, sin fabricar snapshots ni alterar expediente, con CI y prueba sin correo; los casos no acreditables se documentan como excepción |
| N-03 | P0 | Revisar los seis `recovery/held` | **RETENIDOS** por diseño | Decisión expresa **por ID** con evidencias, destinatarios y coherencia, sin aprobar todas las retenidas automáticamente |
| N-04 | P0 | Revisar 14 `live` y excepciones | **PENDIENTE**; `9153LZW` y `HM269WD` presentan cambios; `OUG942` requiere distinguir dos hechos | Conjunto concreto de IDs aptos, excluidos y motivos; evitar mensajes obsoletos, duplicados y cambios de identidad |
| N-05 | P0 | Enviar una sola vez las aperturas abiertas elegibles | **NO INICIADO**; kill switch vigente y prueba ROOT terminada | Aprobación del contenido, destinatarios y lote; ejecución controlada, reservas idempotentes, conciliación Resend/recepción, reporte enviado/excluido/error sin reintentar ambiguos |
| N-06 | P0 | Activar cuatro avisos de eventos futuros | **CÓDIGO PREPARADO / OPERACIÓN BLOQUEADA**; corte independiente conocido `2026-12-11T11:53:35.246Z` | Edge remota y gates verificados, aprobación específica, casos representativos de apertura/cierre/solicitud creada/resuelta recibidos y auditados, Cron/rollback comprobado |
| N-07 | P1 | Activar informe semanal con XLSX | **PENDIENTE**; opt-in independiente | XLSX correcto de semana real y destinatarios admin, una sola entrega validada, sin reenvíos históricos ni adjuntos inexistentes |
| N-08 | P1 | Confirmar automatización documental exclusivamente donde haga falta | **SIN ACCIÓN AUTORIZADA**; PDF existente descarga correctamente, `20261209183000` no aplicada | Demostrar si cierres futuros requieren preparación server-side y resolver solo esa dependencia, reutilizando el PDF oficial; no reconstruir/rediseñar PDFs |
| D-01 | P1 | Sincronizar todos los Markdown y manuales ES/EN | **EN CURSO:** PR [#129](https://github.com/floresderiviera/parking-comunidad/pull/129) Draft, fuentes ES/EN actualizadas en rama | Contexto, decisiones, runbooks y manuales sin afirmaciones de despliegue obsoletas; revisión de diff; CI; PR fusionado tras revisión |
| D-02 | P1 | Regenerar PDF/DOCX de manuales dentro de la aplicación | **PENDIENTE**; el botón en `assets/js/auth-navigation.js` abre los PDF ES/EN del repositorio | Dos DOCX fuentes y dos PDF regenerados desde contenido actual; render/QA visual, enlaces operativos PRE en ambos idiomas; PRO después de promoción separada |
| R-01 | P1 | Promoción PRE → PRO | **BLOQUEADA:** PR [#125](https://github.com/floresderiviera/parking-comunidad/pull/125) Draft, conflicto de merge | Diff revisado, conflictos resueltos, tests/Smoke PRE/PRO, plan de reversión y promoción aprobada; no mezclar con cutover Sheets |
| Q-01 | P2 | Intercambio rápido de vehículos desde Inicio | **CERRADO POR ACEPTACIÓN FUNCIONAL DEL USUARIO:** #139 y #140 fusionados, CI y Pages en verde | Sin desarrollo pendiente; las comprobaciones independientes de QR/Control y viviendas distintas se verifican en R-01 antes de promover a PRO |
| M-01 | P2 | Operación ROOT sobre incidencias (casos reales) | **IMPLEMENTADO PERO NO ACEPTADO E2E:** SQL ROOT #115 aplicado | Validar una corrección/unificación expresamente aprobada con auditoría y no pérdida de fotos; no repetir cierres históricos ni tocar casos reales sin visto bueno |
| B-01 | P2 | Backups cifrados fuera de Supabase | **DRAFT:** PR [#41](https://github.com/floresderiviera/parking-comunidad/pull/41) | Seguridad, restauración verificable, retención y puesta en marcha aprobada; no confundir código de backup con backup operativo |
| C-01 | P3 | Motor de cumplimiento v2 | **DRAFT aislado:** PR [#10](https://github.com/floresderiviera/parking-comunidad/pull/10) | Política funcional aceptada, persistencia SQL versionada, paridad y UI, pruebas E2E antes de activación |
| L-01 | P3 | Corte legado Sheets/Apps Script → Supabase | **NO AUTORIZADO**; el proyecto PRE no implica cutover | Reconciliación XLSX fresca, freeze, restauración y plan GO/NO-GO explícitos, paridad de QR físicos, login, roles e informes |

## Finalizado: no volver a reabrir sin incidencia nueva
- [x] Cinco plantillas Resend y preflight de metadatos/variables 5/5 según comprobación previa; no significa entrega general.
- [x] Prueba ROOT **1321LBC** recibida por el buzón técnico autorizado sin CC, fotografía y datos correctos; flag `PARKING_TEST_MAIL_ENABLED=false` y cuatro permisos temporales retirados; no repetir.
- [x] El operador confirmó redirección y descarga del PDF oficial desde la app. **No** rediseñar PDFs ni aplicar `20261209183000` por rutina.
- [x] PR #123 (temporales), #126 (QR individual y slots) y #127 (acceso a intercambio desde Inicio PRE) fusionados; migraciones de #123/#126 aplicadas según evidencias previas. Pruebas E2E específicas y difusión PRO se siguen aparte.
- [x] Casos administrativos `2004MRX` y `4773HLR` ya regularizados; no repetir acciones ni liberar correos de cierre held automáticamente.

## Ruta crítica de notificaciones
`N-01` → `N-02 / N-03 / N-04` → `N-05` (recuperación del conjunto de abiertas **elegibles**) → `N-06` (futuros) → `N-07` (semanal).
`N-08` se desbloquea **solo si** se demuestra que es dependencia para cierres automáticos, sin reabrir la descarga manual que ya funciona.

**No son 54 correos autorizados:** 54 es la población inicial de expedientes abiertos observados. El número enviable se determina por seguridad y evidencias, y puede ser inferior. La regla es un aviso por **incidencia válida no notificada**, no por matrícula; debe permanecer Abierta al ejecutar.

## Registro de cierre de cada ID
```text
ID:
Estado: PENDIENTE | EN REVISIÓN | BLOQUEADO | VALIDANDO | CERRADO
Evidencia código/CI:
Versión desplegada:
Prueba funcional (PRE / PRO):
Autorización requerida/obtenida:
Fecha y resultado:
Pendiente derivado (si procede):
```

## Siguientes tres cierres sin abrir nuevos frentes
1. Congelar el inventario exacto por ID de las 54 abiertas y clasificar `14 / 6 / 34` con destinatarios y excepción; generar lista **apta / revisar / excluir**. SQL solo lectura primero.
2. Implementar la ruta mínima de recuperación de los 34 sin dispatch y validar con datos sintéticos, **sin mutar Supabase ni enviar**.
3. Revisar el lote final, solicitar autorización explícita y ejecutar envío controlado y reconciliado. Después continuar con N-06 y N-07. Documentación D-01/D-02 puede avanzar en paralelo sin retrasar notificaciones.

## Puntos de referencia
- [Estado real](ESTADO_OPERATIVO_2026-12-11.md)
- [Recuperación por ID](REVIEWED_OPEN_INCIDENT_MAIL_BACKLOG_2026-12-11.md)
- [Manual de email ROOT](MAIL_ROOT_ONE_SHOT_TEST_2026-12-11.md)
- [Checklist de activación](NOTIFICATIONS_ACTIVATION_CHECKLIST.md)
- [PDF/manuales de usuario](user-manual/README.md)

## Estrategia de entrega integral acordada — 11/12/2026

**No abrir PR independientes** para resolver los puntos N-01 a N-08, D-01/D-02 y Q-01. Reutilizar [PR #129](https://github.com/floresderiviera/parking-comunidad/pull/129) como rama única de integración de la entrega; al momento de esta decisión es Draft y solo contiene documentación. La publicación y el envío real siguen sin autorizarse. Cuando haya código probado, actualizar título y descripción del PR de documentación a release integral antes de revisión; no presentarlo como release terminado.

**Orden de cierre:** (1) resolver recuperación de todas las incidencias Abiertas elegibles, incluidas 34 sin dispatch y 6 held, sin envíos hasta aprobación del lote; (2) activar y validar cuatro tipos futuros y weekly XLSX; (3) comprobar por E2E el intercambio desde Inicio de propietarios del PR #127 **ya fusionado en PRE**, sin rehacerlo; (4) regenerar manuales DOCX/PDF ES/EN que realmente abre la app desde `assets/js/auth-navigation.js`; (5) aceptación integral y CI verde; (6) una promoción controlada a PRO.

**Aclaración técnica:** un solo PR de integración y un paquete de release **no** implica una sola operación técnica. Frontend Pages, Edge, SQL pendiente y secretos son superficies independientes en backend compartido: cambios autorizados, con rollback y pruebas de aceptación. No ejecutar migración documental sin demostrar necesidad. Para PRO, **reutilizar/actualizar PR #125** existente solo en fase de promoción, sin abrir un PR nuevo por cada tarea; su estado Draft conflictivo requiere reconciliación previa. Ni PR #41 de backups ni PR #10 de cumplimiento v2 se fusionan por arrastre en esta entrega sin evaluación y aprobación separadas.

**No cerrar Q-01 por merge de #127:** la función está en PRE pero falta aceptación E2E y comprobación PRO. La primera prioridad operativa continúa siendo cerrar las notificaciones, no añadir nuevas funcionalidades.

## Avance de implementación del N-01 — revisión offline integrada (11/12/2026)

Se incorporó al mismo PR #129 una herramienta offline para clasificar el JSON exportado desde SQL Editor en tres grupos iniciales, sin ejecutar SQL remoto ni enviar correos:

- tools/notification-review/open-incidents-readonly.sql: consulta SELECT con diagnósticos de tipo, matrícula, propietario y estado de envío.
- tools/notification-review/analyze-open-incidents.mjs: rechaza duplicados y casos no abiertos, emite CSV/Markdown/JSON en carpeta privada.
- tools/preprod-tests/notification-open-backlog-audit.test.mjs: pruebas offline y marcado universal autorizado_para_enviar=false.
- tools/notification-review/README.md: instrucciones y límites.

Con el inventario del operador del 11/12 se comprobaron **54** registros, **34 sin dispatch / 6 held / 14 live approved pending**; ninguna fila se autoriza para envío. **N-01 permanece EN REVISIÓN** hasta cruzar foto real, identidad, destinatarios, reservas y entregas externas. No se ha implementado todavía el mecanismo de envío de N-02; no declarar cerrado N-05. Las matrículas reales y el CSV generado NO se han añadido al repositorio.

## N-02 — propuesta tecnica en el mismo PR (NO desplegada)

Nueva migracion versionada `20261211200000_reviewed_open_legacy_backlog.sql` y seleccion protegida de `origin=reviewed_open` en worker:
- Exclusivamente incidencias Abiertas **anteriores al 07/12 00:00 Madrid** y sin grouped dispatch ni legacy \`sent\`, seleccionadas por UUID individual.
- La preparacion usa el **estado actual observado** con marcador \`review_source=current_open_reconciliation\`: NO pretende convertirlo en snapshot original inmutable.
- Los nuevos dispatches se crean **held**. La aprobacion es por IDs de dispatch exactos y no envia correos.
- Worker solo acepta esta via cuando se especifica origen exacto \`reviewed_open\`, lista de IDs, cuts validados, kill switch off, opt-in on y dry-run off; NO entra en NEW_EVENTS ni en los 6 recovery/held.
- El worker comprueba de nuevo que continua Abierta, tipo/matricula no cambiaron, foto original registrable y envio legacy no realizado; incidencias inconsistentes quedan bloqueadas.
- Esta implementacion es CANDIDATA: requiere pruebas completas de SQL y worker, revision de responsable, evidencia historica y destinatarios, y autorizacion de migracion separada. No ejecutar DB push indiscriminado (existe otra migracion documental pendiente). Ningun correo se ha enviado por este cambio.

**Estado N-02: implementacion propuesta en PR, NO OPERATIVA y NO CERRADA.**

## Actualización N-02/N-03 — implementación candidata en el único PR #129
- **N-02:** preparación `reviewed_open` de antiguos sin dispatch por listado exacto (nunca automática), en `held`, más selección fail-closed en worker. El snapshot se etiqueta **reconciliación de estado actual** para no fingir una copia inmutable del 1–6 de diciembre.
- **N-03:** función adicional `private.parking_approve_recovery_ids` para los seis `recovery/held` del 7–8 de diciembre, sin aprobar un total indiscriminado y sin enviar.
- **N-04/N-05:** las 14 live ya tienen mecanismo de revisión por lista exacta de dispatches, pero **NO** se han autorizado, enviado ni conciliado.
- **Pruebas:** triage offline sobre las 54 filas correcto; tests JS de selección y pgTAP incluidos en PR. Se requiere CI verde del SHA definitivo y revisión del SQL antes de declarar los puntos técnicos terminados. Se requiere aprobación del operador antes de instalar migración en Supabase compartido y antes de enviar.

## Actualización operativa verificada — 11/12/2026, posterior al PR #129

- **N-02:** migración `20261211200000` instalada y registrada en el backend compartido tras autorización; 34 registros `reviewed_open / held / pending` preparados, **0 envíos**. El texto antiguo «NO DESPLEGADA» en este documento se conserva como registro del corte anterior, no como estado vigente.
- **N-03:** 6 eventos `recovery / held / pending` siguen Abierta; otros 5 `recovery / held / pending` corresponden a Cerrada y no deben enviarse como aperturas.
- **N-04:** 14 eventos `live / approved / pending` corresponden a incidencias Abiertas y tienen foto registrada y fecha válida. Dos contienen instantáneas de la apertura que difieren del expediente corregido:
  - Incidencia `8375e637-4501-456e-9939-87ab34d40693`, dispatch `60495fb2-5372-492a-aea2-15bdc8ca39eb`: matrícula original `NH269WD`, actual `HM269WD`.
  - Incidencia `ab53e78f-377e-4fa4-b5db-b1058899cdd8`, dispatch `5057f92c-1ac4-4f45-81f2-3aff7a578fe7`: motivo original «QR no presentado», actual «Estacionamiento o ubicación indebida».
- El total de aperturas Abierta pendiente de decisión es **54** (34+6+14); 7 dispatches adicionales de apertura corresponden a casos cerrados o fusionados. La revisión de metadatos muestra 54 fechas válidas, 54 fotos registradas con fecha coherente, 35 propietarios contactables, 19 derivaciones administrativas a verificar, 0 `sent` en la outbox legacy. **No acredita** integridad de bytes fotográficos ni ausencia de entregas externas de Resend.
- No se ha habilitado ni enviado ningún correo operativo, ni se ha aplicado la migración documental `20261209183000`.

### Diseño candidato para las dos correcciones N-04

La cola tiene unicidad por `(community_id,event_type,entity_id)`: nunca se inserta una segunda `incident.created` ni se sobrescribe `event_snapshot`. La nueva migración `20261211223000_reviewed_incident_corrections.sql` es **código pendiente de autorización e instalación**. Añade `incident.corrected` con `origin=reviewed_correction`; una función de preparación por IDs exactos retira atómicamente el correo original a `obsolete` y crea el corregido como `held`, enlazándolo al dispatch original. Otra función aprueba por IDs de dispatch revisados, sin enviar. El worker exige origen, marcador, lista explícita, cutoffs, verificación del original retirado, caso aún Abierta, foto original íntegra, destinatarios autorizados y los gates globales. La única vía para enviarlo es la revisión manual independiente, nunca el automatic `NEW_EVENTS`. El sexto aviso correctivo usa cuerpo explícito «datos corregidos» y foto CID; no altera las cinco plantillas existentes.

**Secuencia futura, no autorizada por este commit:** (1) revisar CI y diff; (2) autorización separada para instalar exclusivamente migración `20261211223000` en SQL Editor sin `db push`; (3) autorización separada para preparar los dos incident IDs en `held`, confirmando que el origen sigue sin envíos y `attempts=0`; (4) verificar contenido/destinatarios/fotos reales y Resend, luego aprobar por IDs exactos tras nueva confirmación; (5) desplegar Edge compatible y ejecutar solo el lote aprobado con gates y conciliación. Nunca enviar hasta autorización expresa de destinatarios y contenido.

## Verificación operativa posterior — correcciones preparadas (11/12/2026)

Esta sección **sustituye el estado provisional anterior** para N-04: la migración `20261211223000_reviewed_incident_corrections.sql` **sí fue aplicada** exclusivamente mediante Supabase SQL Editor y registrada mediante `supabase migration repair 20261211223000 --status applied --remote=tefnzjvylcvffnorgzls`. La revisión confirmó `preparar_correcciones=true`, `aprobar_correcciones=true`, `proteccion_instalada=true`, `correcciones_creadas=0` antes de preparar casos. La migración documental `20261209183000` sigue pendiente y no debe marcarse aplicada ni ejecutarse por `db push`.

El operador autorizó y ejecutó la preparación **exacta de dos incidentes** en una transacción. Resultado obtenido de `private.parking_prepare_corrected_incidents`:
- Incidencia `8375e637-4501-456e-9939-87ab34d40693` (HM269WD), **nuevo dispatch** `8e8fe978-f474-4b8a-a21a-7a298f75e096`; origen original `60495fb2-5372-492a-aea2-15bdc8ca39eb`. Original `incident.created/live` ahora `obsolete`; corrección `incident.corrected/reviewed_correction/held/pending`.
- Incidencia `ab53e78f-377e-4fa4-b5db-b1058899cdd8` (9153LZW), **nuevo dispatch** `0c6a49f4-abf3-4ba1-be5f-ec973a4043a0`; origen original `5057f92c-1ac4-4f45-81f2-3aff7a578fe7`. Original `incident.created/live` ahora `obsolete`; corrección `incident.corrected/reviewed_correction/held/pending`.
- La consulta posterior devolvió exactamente cuatro filas: **dos avisos originales obsoletos** y **dos nuevos avisos corregidos retenidos**; los cuatro con `attempts=0` y `envio_registrado=false`. No repetir `parking_prepare_corrected_incidents` para estos IDs.
- Conjunto de 54 incidencias Abiertas por tratar a este corte: `34 reviewed_open/held/pending` + `6 recovery/held/pending` + `12 live/approved/pending` coherentes + `2 reviewed_correction/held/pending`. Se excluyen otros eventos sobre incidencias cerradas/fusionadas. Los datos pueden cambiar tras el corte y exigen revalidación antes de cualquier envío.
- **No** se ha desplegado el worker Edge del PR #130, **no** se han liberado `held`, no se han modificado secretos ni Cron y **no** se han enviado correos en estas operaciones. CI del SHA `74c68dd1b8f625b4b22ab268be851d1e0ce3cbba` resultó verde en frontend, database y preview-only; este registro documental posterior requiere verificación propia si el SHA cambia.

**Próxima decisión N-05:** verificar destinatarios finales efectivos (35 con propietario histórico contactable / 19 sin propietario histórico contactable, según última auditoría), contenido de las 54 notificaciones, fotografías originales descargables y su correspondencia, y ausencia de aceptación externa previa en Resend. Obtener aprobación expresa de **IDs exactos**, correos Para/CC y contenido antes de permitir envíos. No usar la antigua instantánea errónea de HM269WD o 9153LZW para mandar aperturas. PRE/PRO comparten Supabase: no hay aislamiento remoto implícito.

**Observación Git local:** la copia `~/Documents/parking-comunidad-release-check-clean` tenía `supabase-poc` local 8 commits adelantado sobre `origin/supabase-poc`, porque un `git pull` integró el PR #130 directamente en la rama local. `git switch -c ... --track origin/feat/...` falló porque el ref remoto no estaba configurado localmente; `git branch -f supabase-poc ...` falló por intentar mover la rama actualmente activa. Corregir creando primero una rama nueva desde HEAD para conservar los commits, registrar explícitamente el ref de seguimiento y solo después devolver `supabase-poc` local a `origin/supabase-poc`. Esta incidencia local **no** afecta a las migraciones ya aplicadas.

## Destinatarios aprobados por el operador — 11/12/2026

**Confirmación expresa:** las notificaciones **operativas reales** deben incluir a los **3 ADMIN activos** de la comunidad, además del propietario histórico si es un destinatario activo autorizado. Según consulta de solo lectura sobre los 54 dispatches aún pendientes: **35** propietario en `Para` y los administradores en `CC`; **19** sin propietario contactable, administrador activo ordenado primero en `Para` y los restantes en `CC`. El router `resolveGroupedRecipients` deduplica correos y no añade administradores sin rol, perfil y membresía activos. Esta aprobación abarca también el buzón técnico que figura como ADMIN real: los correos de prueba ROOT son un circuito distinto.

Los tres emails concretos permanecen en la base de datos de membresías/perfiles; **no copiar direcciones personales a este repositorio público**. Hay que revalidar el roster y la identidad efectiva del destinatario en el momento de envío y revisar el contenido final. La aprobación de destinatarios **no autoriza** aprobar dispatches, modificar secrets, desplegar Edge, habilitar Cron ni enviar.

**Evidencia fotográfica:** recuento leído en SQL Editor de los 54 pendientes: `live 12/12`, `recovery 6/6`, `reviewed_correction 2/2`, `reviewed_open 34/34`, todos con fila de archivo, objeto existente en Storage y metadatos de tipo JPEG/PNG válidos. La existencia/metadatos **no prueban** descarga, bytes, digest ni correspondencia visual. Pendiente comprobar evidencias originales y ausencia de aceptación externa anterior en Resend antes de N-05.

**Git local:** confirmado posteriormente que el operador creó la rama local de trabajo y recuperó el commit documental `0d00bcb` mediante `git fetch` y `git merge --ff-only FETCH_HEAD`, mientras `supabase-poc` local quedó alineada con `origin/supabase-poc`. No repetir las reparaciones locales antiguas descritas en el apartado anterior. El seguimiento remoto de la rama feat no es requisito para seguir; usar `FETCH_HEAD` cuando sea necesario.

## Conciliación Resend — aclaración del operador (11/12/2026)

Se recibió y revisó de forma privada un CSV de Resend de **15 mensajes del 08–11/12/2026**, todos con estado `delivered`: 10 de restablecimiento de contraseña, 2 expresamente etiquetados como pruebas y 3 con asunto «Incidencia creada» sin etiqueta de prueba. **El operador confirma expresamente que estos otros tres también son pruebas**, por lo que la clasificación de los cinco mensajes de incidencia/prueba es **PRUEBAS CONFIRMADAS** (declaración del operador, no inferencia de un identificador de incidencia). La conciliación del CSV disponible no identifica envíos operativos de apertura que deban excluirse del lote de 54 por estos cinco mensajes.

**Límites de la evidencia:** el CSV no incluye `incident_id` ni `dispatch_id` y la exportación recibida solo abarca mensajes del 08 al 11/12. Por tanto, ni la confirmación verbal sobre estos mensajes ni el CSV prueban por sí solos que no haya envíos más antiguos fuera de la exportación (01–07/12) o desde otro canal. No copiar a GitHub correos personales, IDs Resend ni el CSV.

**Estado N-05:** la excepción de los 3 mensajes queda resuelta como prueba; la aprobación de los destinatarios ADMIN ya consta en el apartado anterior. Pendiente comprobar bytes reales e integridad de las 54 fotos y revisar cobertura de Resend; después volver a validar estado actual, identidad, contenido y destinatarios por dispatch antes de obtener autorización de los envíos reales. Sin cambios en dispatches, secretos, Edge, Cron ni entrega.

## Incidencia operativa de envío real — 11/12/2026, 19:01 Madrid

**No reenviar** el primer lote de 10 dispatches `live` hasta conciliación con Resend.

- Operador autorizó 54 avisos reales y aprobó 42 `held`; v100 Edge activa con cron cada 15 min. Los 10 primeros IDs `live` fueron seleccionados; ejecución `2026-12-11 19:01:53`: `reviewedBacklog={mode:GROUPED,sent:0,failed:10,blocked:0}`.
- Los diez dispatches quedaron `failed`, `attempts=1`, `provider_message_id=NULL`, `last_error='MANUAL_RECONCILIATION_REQUIRED: [object Object]'`. El operador **confirma recepción de los correos**. No concluir que los diez tienen trazabilidad uno-a-uno demostrada: deben mapearse por idempotency key/resend provider IDs y destinatarios.
- Se reactivó el kill switch tras el resultado: `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=false`. Las listas anteriores permanecen pero el circuito está bloqueado. **No reintentar**, no restablecer `failed`/`attempts` y no activar automáticamente los otros 44.
- **Causa técnica localizada en código y DDL**: `public.parking_notification_dispatch.next_attempt_at` es `timestamptz NOT NULL` (migración `20261208215000`). En `grouped-dispatch-worker.ts`, tras `sendViaResend`, la actualización `state:'sent'` intentaba `next_attempt_at:null`, provocando un error de PostgREST después de la aceptación. El `catch` hacía `String(error)`, perdiendo el mensaje real bajo `[object Object]`.
- **Parche candidato**: omitir `next_attempt_at:null` del UPDATE sent, conservando el valor de reserva `2099-12-31`, y serializar el mensaje/código de error. Añadir prueba de integración offline con constraint NOT NULL simulado y test de error de PostgREST. El parche no modifica otras rutas ni envía correo; requiere CI, revisión, merge y permiso explícito para nuevo deploy Edge.
- **Reconciliación separada**: obtener IDs de Resend por los diez envíos (sin publicar emails), verificar coincidencia individual con `dispatch_id` e idempotency key `parking-outbox-<dispatch_id>`; actualizar estado y `provider_message_id` únicamente tras evidencia por caso en una operación auditada, sin reconstruir datos ficticios. El número de correos recibidos por operadores puede superar diez porque cada solicitud lleva Para/CC.
- Solo tras reconciliar y desplegar corrección, continuar con 44 avisos aprobados en tandas, reconciliar cuotas y habilitar automatismos futuros/semanales por separado. Hasta entonces, PRE/PRO comparten Supabase: no hay aislamiento remoto.


## N-05 — Actualización posterior y decisión de destinatarios (11/12/2026, 19:29 Madrid)

**Esta sección sustituye las filas históricas de N-01 a N-07 anteriores cuando exista discrepancia de estado.** El registro previo es historial, no la descripción vigente de la cola.

- **N-01 a N-04: inventario y preparación completados** para los 54 avisos originalmente abiertos. Los 34 antiguos se prepararon con procedencia `reviewed_open`, y las 42 retenidas (34 + 6 + 2 correcciones) quedaron aprobadas; los dos `live` originales con motivo/matrícula modificada fueron marcados `obsolete` y reemplazados por `incident.corrected`. Los 5 `recovery` cerrados no se liberan.
- **N-05: ENVÍO PARCIAL — 20/54 `sent` con ID de Resend, 34 `reviewed_open` pendientes.** Subdesglose verificado: `live 12`, `recovery 6`, `reviewed_correction 2`. El primer lote de 10 `live` fue conciliado tras el fallo de persistencia post-Resend de v100, sin duplicados. PR #131 reparó `next_attempt_at NOT NULL`; fusionado con CI verde y Edge desplegada por operador. No reenviar estos 20.
- **Nueva decisión de destinatarios:** solo `info@serviciosintegralescymagest.com` como receptor ADMIN; propietario histórico activo en Para + Administración CC o, si no hay propietario, Administración Para. Los otros dos ADMIN mantienen privilegios sin correo. Semanal solo Administración. Se requiere cambio de Edge + secret `PARKING_GROUPED_ADMIN_EMAIL` y tests antes de continuar con los 34. Enrutado actual anterior: todavía a 3 ADMIN. [Documento completo de la política, aceptación y release](MAIL_ADMIN_RECIPIENT_POLICY_2026-12-11.md).
- **Resend Free:** fotografía de 11/12 ~19:29, 82/100 destinatarios al día, 91/3000 mensual. Se esperan ~53 destinatarios históricos con la política nueva en lugar de ~121: ahorro ~56 %. Nunca habilitar lote de 10 si hay solo 18 unidades disponibles. La cuota y miembros actuales requieren nueva lectura antes de cada lote.
- **N-06 y N-07 permanecen sin activar**: `PARKING_GROUPED_NEW_EVENTS_ENABLED=false`, `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false`. Cron job 1 cada 15 min está activo, pero kill switch ON, dry-run ON y grouped OFF. El primer lote de diez `reviewed_open` está configurado (allowlist, aprobado/pending) pero no se ha mostrado envío.
- **Acción inmediata no ejecutada:** PR de enrutado único, pruebas y documentación; revisar, fusionar y desplegar Edge con correos desactivados; verificar único ADMIN activo, cuota, casos elegibles y autorización de lotes; completar 34; automatismos futuros y XLSX por separado. No tocar `20261209183000` ni PR #125.

**Protección ante cambios:** la aprobación de dirección administrativa NO da permiso para enviar correos pendientes, alterar roles, migrar BD ni activar los tres gates; toda liberación respeta las autorizaciones anteriores y la validación del lote exacto. Los nuevos hechos documentados se contrastan con Supabase/Resend porque estos recuentos pueden caducar.


## N-05 — Cierre de lote histórico 1 (actualización posterior, 11/12/2026)

### Hito operativo posterior del 11/12/2026 — primer lote histórico entregado al proveedor (prevalece sobre las fotografías anteriores)

**Evidencia compartida por el operador en Supabase:** 8 dispatches `reviewed_open` seleccionados y enviados, `state=sent`, **8 IDs de Resend guardados**, **8 procesados**, `errores=NULL`. Validación previa para este lote: `solicitados=8`, `elegibles=8`, `administradores_validos=1`, **13 destinatarios previstos** (suma de Para y CC con la nueva política). Este `sent` certifica aceptación por Resend; consultar el estado `delivered` en Resend si se exige prueba de recepción final.

- Conteo consolidado, según consultas aportadas: **28/54 con `sent` e ID Resend**: `live` 12, `recovery` 6, `reviewed_correction` 2, `reviewed_open` **8**. **26 históricos restantes** (si no hay cambios concurrentes; recalcular antes del próximo lote). No reenviar ninguno de los 28.
- **PR #132** [single ADMIN](https://github.com/floresderiviera/parking-comunidad/pull/132) fusionado el **11/12/2026 18:50:33 UTC**, commit de merge `2c7e2e3b2ed2481232ae33c78dad9fe757da35da`, checks de frontend y base de datos en verde. Operador configuró `PARKING_GROUPED_ADMIN_EMAIL=info@serviciosintegralescymagest.com`, mantuvo kill switch activo durante el despliegue y posteriormente desplegó `parking-notifications` con éxito.
- La política **no elimina** a los otros ADMIN: propietario histórico activo en Para y solo administración designada en CC; si no hay propietario, administración en Para; el informe semanal es solo administración. Un ADMIN activo con ese correo se validó en SQL.
- **Lote de los 8 exitosos (dispatch IDs exactos):**
  - `1fe5ec2a-1f83-47db-9dc5-de46f6e86ef7`
  - `7cfd8fff-ae66-4c8b-8881-4fc334289ab7`
  - `9211e5e6-5845-4a8c-8e5e-924de2c0a9e2`
  - `b46cd0c1-6dba-4488-9f2c-f070020bcc9f`
  - `4a4897a0-30bd-47ee-b6a9-4da4b6ff3a1f`
  - `fcc4bc54-0359-45dc-8c0a-f015330eaa4c`
  - `3e718738-3b97-42c7-a297-8d7c44f95c0e`
  - `556dc7b8-092d-4ebd-8b75-5ccaf0e1b82a`
- **Protección al cerrar el lote:** captura del operador muestra `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=false`; automatismos de `PARKING_GROUPED_NEW_EVENTS_ENABLED` y `PARKING_GROUPED_WEEKLY_AUTO_ENABLED` permanecieron desactivados en el paso de preparación. La allowlist del último lote puede permanecer configurada; no confundir con permiso de envío.
- **Resend Free:** último saldo observado ANTES del lote: **82/100** destinatarios/día, **91/3000** mensual. El lote estimaba consumir **13** destinatarios (saldo esperado 95/100 si no hubo otro tráfico). **No está verificado el contador actual**: no asumir que quedan exactamente cinco. Comprobar cuota fresca y reservar capacidad para correo operativo antes de siguiente envío. Si no alcanza, pausar hasta la reposición real de la cuota.
- **Pendientes para completar el objetivo:** 26 `reviewed_open` aprobados que sigan `Abierta`, no fusionados, sin envíos previos y con foto elegible. Libéralos únicamente por IDs exactos y lotes limitados por destinatarios actuales (Para + CC), no por cantidad de avisos; verificar cada lote, volver a cerrar gates ante estados ambiguos. **No** habilitar el circuito automático de nuevos incidentes, cierres, solicitudes ni informe semanal hasta finalizar recuperación y sus pruebas independientes. No ejecutar `db push`, no aplicar `20261209183000` ni fusionar PR #125 por este cambio.

**Fuente:** capturas y resultados SQL aportados por operador en conversación del 11/12/2026. Esto es un registro de estado, no una operación de envío o consulta directa a la base remota.

**Siguiente decisión operativa:** verificar el contador actual en Resend y entonces seleccionar el siguiente lote (hasta 26 avisos aún pendientes); si el contador sigue alrededor de 95/100, NO habilitar otro lote amplio ese día. Tras completar 54/54, pruebas de nuevos eventos y semanal independientes; eliminar allowlist/lane histórica, no borrar registros.

## Siguiente evolución solicitada — automatización diaria persistente y cuota Resend (11/12/2026)

**Decisión expresa del operador:** no más lotes manuales; el Cron cada 15 minutos debe procesar automáticamente el histórico aprobado pendiente cada día, pausar por cuota diaria/mensual real y reanudar tras `resets_at`, priorizando nuevas operaciones. **Ver contrato, secretos, pruebas, salvaguardas y activación en [AUTOMATIZACION_DIARIA_CUOTAS_RESEND_2026-12-11.md](AUTOMATIZACION_DIARIA_CUOTAS_RESEND_2026-12-11.md).**

Última evidencia previa: **28/54 aceptados y registrados `sent`**, 26 `reviewed_open` pendientes, tras el lote de 8 (13 destinatarios). Resend Free actualizado **95/100 diarios y 104/3000 mensuales**. El nuevo circuito propuesto no ha sido desplegado ni habilitado por este documento. Mantener `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=false`; automatización de nuevos eventos y semanal OFF hasta verificación individual. Usar nueva API `GET /usage` con credencial full access distinta, si está disponible; si 403/privada/inaccesible, detener automatización en modo seguro. No reenviar `sent` ni inferir renovación local por calendario.

**Implementación en PR separada, pendiente de validación:** modo `reviewed_open` sin allowlist pero con aprobación de fila y comunidad exacta, control de cuota por destinatario en ambas vías, reserva de 10 plazas/día para eventos futuros, reanudación automática sin reseteo de intentos cuando no hubo POST al proveedor. Cualquier error de aceptación ambigua conserva el bloqueo de conciliación manual.


## Primera ejecución automática real confirmada — 11/12/2026, 20:45 Madrid

**Evidencia SQL facilitada por el operador:** entrada de `net._http_response` para el tick de las **20:45:00.270702 (Europe/Madrid)**: `status_code=200`, `timed_out=false`, `error_msg=null`, `reviewedBacklog={"mode":"GROUPED","sent":0,"failed":0,"blocked":0,"quotaDeferred":1}`, `dryRun=false`.

**Conclusión verificada:** la nueva vía de recuperación histórica está **habilitada y ha ejecutado** correctamente; al consultar la cuota ha **aplazado** un aviso sin intentar enviarlo ni consumir cuota nueva. Esto demuestra el freno automático por cuota, **no todavía la reanudación efectiva tras el reinicio del contador de Resend**. No reejecutar comandos `supabase secrets set`, ni activar otro Cron, ni cargar listas manuales de IDs. Cron existente: `parking-notifications-every-15min` (`*/15 * * * *`).

**Balance posterior a este tick:** permanecen **28 de 54 con envío previamente registrado y 26 reviewed_open pendientes según el último recuento**; el tick de las 20:45 envió **0**. Última captura Resend Free anterior al tick: **95/100 diarios y 104/3000 mensuales**; no afirmar que sean los valores actuales. La reserva de 10 destinatarios para eventos nuevos explica que el histórico se aplace cuando solo quedan cinco disponibles. La autorización del sistema es automática, no es necesario habilitarlo mañana de nuevo.

**Seguimiento no invasivo:** en la próxima ventana con cuota disponible, revisar el `reviewedBacklog` del Cron y la evolución de `parking_notification_dispatch` por `origin=reviewed_open` (sent/pending/failed y `provider_message_id`). No confundir aceptación de Resend (`sent`) con entrega final al buzón (`delivered`). Si se detectan `failed` o respuesta de aceptación ambigua, cerrar los gates y conciliar antes de repetir. La **automatización de nuevos eventos y la del semanal continúan desactivadas** hasta QA propio.


## Diagnóstico posterior de eventos LIVE — 11/12/2026, consulta del operador

**Resultado SQL de solo lectura aportado por el operador** sobre `public.parking_notification_dispatch`, `origin='live'`, agrupado por `event_type`:

| Tipo | Pending aprobados | Sent con `provider_message_id` | Failed | Último `created_at` en Madrid |
|---|---:|---:|---:|---|
| `incident.closed` | **17** | 0 | 0 | 11/12/2026 14:58:49.888658 |
| `incident.created` | **1** | 12 | 0 | 11/12/2026 01:32:49.315865 |
| `request.created` | Sin fila en la agrupación | — | — | — |
| `request.resolved` | Sin fila en la agrupación | — | — | — |

**Decisión de seguridad:** **NO liberar 17 cierres ni la apertura pendiente por activar nuevos eventos**. El worker de nuevos eventos exige `origin=live`, `release_state=approved`, `state=pending`, `event_type` permitido y **tanto `created_at` como `event_at` posteriores a `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE`**. La frontera futura debe ser UTC ISO estricta posterior al corte legado; no usar la antigua frontera `2026-12-11T11:53:35.246Z` si hay eventos intermedios que deban excluirse. Elegir y documentar un corte nuevo, bajo control, antes de activar la opción. No modificar filas previas para satisfacer el filtro.

**Pendiente de comprobación:** que `request.created` y `request.resolved` no salgan en la agrupación NO demuestra ausencia de solicitudes en `public.requests` ni ausencia de la vieja cola `parking_notification_outbox`. Consultar recuento en `requests` y desglose de tiempos `event_at`/ `created_at` de los 18 LIVE pendientes; revisar productores de eventos agrupados si hay solicitudes reales sin dispatch. La recuperación de las 26 `reviewed_open` está habilitada por circuito separado y su último tick comprobado (20:45 Madrid) tuvo `quotaDeferred=1`, sin envío ni error. El envío automático de nuevos y el informe semanal siguen **OFF**.


## Diagnóstico de solicitudes y productores — 11/12/2026, continuación

**Resultado SQL read-only del operador:** `solicitudes_registradas=2` en `public.requests`, `eventos_solicitudes_agrupados=0` en `public.parking_notification_dispatch`, `avisos_solicitudes_legacy=15` en `public.parking_notification_outbox` para la comunidad `0068edd8-0a83-4579-a9c1-1a3e099c8512`. **15 representa filas del outbox antiguo por evento/destinatario, no 15 solicitudes distintas**; no liberar ni reenviar esas filas. Estos datos no prueban si el trigger actual está roto: quizá las dos solicitudes preceden a la migración agrupada. La migración versionada `20261209003000_grouped_dispatch_producers_recovery.sql` instala `parking_grouped_request_events` (AFTER INSERT OR UPDATE OF state) y la función `private.parking_emit_grouped_request()`, con `request.created` al INSERT y `request.resolved` cuando estado pasa a `Aprobada` o `Rechazada`; existe test pgTAP `supabase/tests/012_grouped_dispatch_e2e.sql`. La migración `20261209020500_disable_legacy_notification_producers.sql` deshabilita producción legacy, pero preserva 15 filas históricas para auditoría. **Se requiere comprobar instalación REAL en remoto, no inferirla de los archivos GitHub.**

**Consulta read-only para siguiente decisión:**

```sql
SELECT r.id AS solicitud_id,
       r.type AS tipo, r.state AS estado,
       r.created_at AT TIME ZONE 'Europe/Madrid' AS creada_madrid,
       r.resolved_at AT TIME ZONE 'Europe/Madrid' AS resuelta_madrid,
       (SELECT COUNT(*) FROM public.parking_notification_dispatch d
         WHERE d.community_id=r.community_id AND d.entity_id=r.id
           AND d.event_type IN ('request.created','request.resolved')) AS eventos_agrupados,
       (SELECT COUNT(*) FROM public.parking_notification_outbox o
         WHERE o.community_id=r.community_id AND o.entity_id=r.id
           AND o.event_type IN ('request.created','request.resolved')) AS filas_legacy,
       (SELECT COUNT(*) FROM public.parking_notification_outbox o
         WHERE o.community_id=r.community_id AND o.entity_id=r.id
           AND o.state='sent'
           AND o.event_type IN ('request.created','request.resolved')) AS legacy_sent,
       EXISTS (SELECT 1 FROM pg_trigger t
         WHERE t.tgrelid='public.requests'::regclass
           AND t.tgname='parking_grouped_request_events'
           AND NOT t.tgisinternal AND t.tgenabled IN ('O','A')) AS trigger_agrupado_activo
FROM public.requests r
WHERE r.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
ORDER BY r.created_at;
```

**Puntos de decisión:** si ambas solicitudes anteceden a la migración agrupada y `trigger_agrupado_activo=true`, cero registros agrupados es coherente y no hay que migrar datos históricos; se valida luego el circuito con un nuevo caso controlado. Si alguna solicitud se creó o resolvió después de la instalación, o el trigger está desactivado, detener activación automática de solicitudes y diagnosticar migraciones/producción. **No activar `PARKING_GROUPED_NEW_EVENTS_ENABLED` ni `PARKING_GROUPED_WEEKLY_AUTO_ENABLED` por este resultado**. Recuperación histórica separada sigue activa con control de cuota.


## Activación sin eventos ficticios — diagnóstico de dependencias (11/12/2026)

**Objetivo confirmado del operador:** dejar las notificaciones de nuevas incidencias, cierres, solicitudes y XLSX semanal listas para funcionamiento futuro **sin crear ni modificar incidencias o solicitudes de prueba**. Mantener el auto-drain de las 26 `reviewed_open` sin pausarlo ni volver a enviar los 28 avisos previamente aceptados. La política ADMIN única permanece: `info@serviciosintegralescymagest.com`; semanal ADMIN Para, sin CC.

**Inspección de código en `supabase-poc`:** la selección `newEventsEnabled` admite solo `origin=live`, `release_state=approved`, `state=pending`, y exige **ambos** `created_at` y `event_at` posteriores a una frontera UTC estricta y **nueva**. Esto aísla los **17 `incident.closed`** y **1 `incident.created`** pendientes observados previamente, y las solicitudes antiguas. El informe semanal se habilita aparte mediante `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=true` y viaja como XLSX privado validado a un solo ADMIN. Su producción está en `tick` los lunes desde las 08:00 hora Madrid y usa la semana inmediatamente anterior; no hay necesidad de generar un informe artificial.

**Dependencia bloqueante para declarar los cinco envíos completos:** el mensaje `incident.closed` exige comprobar en Storage la existencia del PDF oficial canónico `<community>/incidents/<incident>/informe-oficial.pdf`, o exige un snapshot sellado `event_snapshot.official_document.schema='parking-official-document-v1'` con preparación documental habilitada. La migración `supabase/migrations/20261209183000_official_document_event_seal.sql` permanecía **sin aplicar** en la última comprobación del operador; el sistema vigente tenía `PARKING_DOCUMENT_PREPARATION_ENABLED=false`. Si sigue así, activar indiscriminadamente los cuatro avisos permite el envío de aperturas y solicitudes, pero algunos cierres futuros acabarían en `failed` con `OFFICIAL_CLOSING_PDF_NOT_READY_FOR_LINK`. **No afirmar que el circuito de cierres está completo sin resolver esta dependencia.** La migración es prospectiva, no reescribe snapshots de eventos históricos, y solo debe instalarse tras revisión y autorización de cambio en el Supabase compartido. **No ejecutar `supabase db push` ni aplicar otras migraciones.** El frontend actual `assets/js/supabase/evidence.js` calcula SHA-256 y registra `metadata.expected_count` para evidencias nuevas; la migración requiere ambas y el preparador verifica los bytes privados y digest antes de generar el PDF.

### Una consulta SQL de preflight, sin escrituras

```sql
SELECT
  EXISTS (SELECT 1 FROM pg_trigger
    WHERE tgrelid='public.incidents'::regclass
      AND tgname='parking_grouped_incident_events'
      AND tgenabled IN ('O','A')) AS trigger_incidentes,
  EXISTS (SELECT 1 FROM pg_trigger
    WHERE tgrelid='public.requests'::regclass
      AND tgname='parking_grouped_request_events'
      AND tgenabled IN ('O','A')) AS trigger_solicitudes,
  EXISTS (SELECT 1 FROM pg_trigger
    WHERE tgrelid='public.parking_weekly_reports'::regclass
      AND tgname='parking_grouped_weekly_events'
      AND tgenabled IN ('O','A')) AS trigger_semanal,
  to_regclass('private.parking_official_document_cutover') IS NOT NULL
    AND to_regprocedure('private.parking_official_seal_opening(uuid)') IS NOT NULL
    AND to_regprocedure('private.parking_official_seal_closing(uuid)') IS NOT NULL
    AS sellado_documental_instalado,
  (SELECT COUNT(*) FROM public.file_objects f
   WHERE f.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
     AND f.created_at>=now()-interval '30 days'
     AND f.sha256 ~ '^[0-9a-f]{64}$'
     AND (f.metadata->>'expected_count') ~ '^[1-5]$')
     AS evidencias_con_hash_y_conteo,
  (SELECT COUNT(*) FROM public.parking_weekly_reports w
   WHERE w.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
     AND w.state='ready') AS informes_semanales_listos,
  (SELECT COUNT(*) FROM public.parking_weekly_reports w
   WHERE w.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
     AND w.state='ready' AND EXISTS (
       SELECT 1 FROM storage.objects o
       WHERE o.bucket_id='parking-private-reports' AND o.name=w.attachment_path
     )) AS informes_semanales_con_archivo,
  (SELECT COUNT(*) FROM public.parking_notification_dispatch d
   WHERE d.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
     AND d.origin='live' AND d.event_type='incident.closed'
     AND d.state='pending') AS cierres_antiguos_pendientes;
```

**Ruta operativa posterior a preflight:** (1) confirmar activación de productores y XLSX listo y accesible; (2) si sellado documental no instalado, revisar/aplicar **exclusivamente** `20261209183000` en SQL Editor tras aprobación específica y validar funciones/trigger de sellado, sin liberar históricos; (3) activar `PARKING_DOCUMENT_PREPARATION_ENABLED=true` **solo si** la migración está instalada y el renderer está validado; (4) registrar un corte UTC generado **en el momento de activación**, nunca reciclar `2026-12-11T11:53:35.246Z`; (5) configurar `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE=<corte>`, `PARKING_GROUPED_NEW_EVENTS_ENABLED=true`, `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=true` manteniendo `PARKING_RESEND_QUOTA_GUARD_ENABLED=true`, `PARKING_GROUPED_ALLOWED_DISPATCH_IDS=none` y sin tocar los tres gates globales, que ya están ON para la recuperación histórica. (6) observar `outbox`, `reports` y `reviewedBacklog` del próximo Cron; futuros envíos reales no pueden darse por entregados hasta existir eventos reales y conciliación con Resend. Si hay errores de documento o aceptación ambigua, no reintentar a ciegas; rollback de los dos opt-ins de eventos futuros sin pausar automáticamente la vía histórica.

**Nota de honestidad:** sin nuevos casos reales no hay E2E de recepción comprobable; las pruebas de código y el preflight remoto permiten dejar el automatismo configurado pero no afirmar entrega futura garantizada.

## Verificacion posterior del enlace PDF oficial - 11/12/2026

**Evidencia funcional aportada por el operador (11/12/2026):** en la previsualizacion ROOT de PRE del evento `incident.closed`, la plantilla `incidencia-cerrada` incluye `PDF_URL`, que abre la aplicacion principal PRO (`index.html?openIncident=...&viewPdf=1`). El operador siguio ese enlace y confirmo la **descarga efectiva del PDF oficial** para el expediente cerrado seleccionado. La pantalla de descarga muestra «Descarga del PDF oficial». Esto valida el enlace y la descarga de **ese caso real**; no es una simulacion, ni confirma por si solo que todos los futuros cierres tengan el archivo preparado antes del Cron.

**Preflight remoto solo lectura, posterior a la evidencia anterior:** triggers `parking_grouped_incident_events`, `parking_grouped_request_events` y `parking_grouped_weekly_events` activos; 19 evidencias recientes con SHA-256 y `expected_count` de 1 a 5; tres informes semanales `ready` y los tres con objeto en Storage; 21 `incident.closed` de origen `live` en `pending` (antes se observaron 17, sin atribuir todavia los cuatro adicionales). Una segunda consulta comprobo que los nueve componentes/registro examinados de la migracion `20261209183000_official_document_event_seal.sql` faltan en remoto.

**Decision:** no reabrir, sustituir ni duplicar el generador oficial que ya permite la descarga comprobada, ni aplicar esa migracion por defecto. La migracion introduce un sellado prospectivo distinto: que no este instalada **no invalida la descarga comprobada**, pero tampoco demuestra que el worker pueda enviar todos los futuros `incident.closed`. El worker actual exige verificar el PDF oficial en Storage antes del correo, aunque el email lleve un enlace y no el archivo adjunto. Siguiente tarea tecnica: revisar de manera acotada la compatibilidad entre esa comprobacion y el flujo real de generacion/descarga en PRO, preservando autorizacion, existencia del documento, integridad, idempotencia y ausencia de filtracion de datos. No desactivar validaciones ni afirmar E2E de avisos futuros sin evidencia.

**Limites:** conservar `PARKING_GROUPED_NEW_EVENTS_ENABLED=false` y `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false` hasta QA y autorizacion independientes; no liberar los 21 cierres `live/pending` sin clasificar fecha y corte UTC; mantener el auto-drain historico, sin reenviar los 28 `sent` ni alterar los 26 `reviewed_open` pendientes segun ultimo balance. Sin cambios en PRE/PRO funcional, migraciones, secretos, Cron, correos reales o Sheets.

**Pendiente de cierre:** documentar el resultado de la comprobacion del worker de `incident.closed` frente al flujo oficial ya existente, y despues revisar individualmente la activacion de cuatro eventos nuevos y del XLSX semanal. No considerar el sellado nuevo una solucion obligatoria sin demostrar una incompatibilidad real. Registrar por separado codigo, merge, despliegue Edge, activacion, aceptacion Resend y entrega.

## Cambio acotado: cierre por enlace existente (11/12/2026)

**Decision del operador:** mantener exactamente la generacion y descarga del PDF oficial existente. El enlace `PDF_URL` con `?openIncident=...&viewPdf=1` ya fue comprobado por el operador en PRO con descarga real. El correo `incidencia-cerrada` contiene ese enlace y no adjunta un PDF.

**Cambio propuesto solo en el worker (NO desplegado):** quitar la comprobacion previa del objeto PDF en Storage para `incident.closed` y la opcion `documentEnabled` asociada al envio. No modificar el generador, el servidor `download-official-pdf`, el `upload-pdf`, la plantilla Resend ni el renderer. Se conservan las validaciones de destinatario, permisos al descargar, identidad del evento, control de cuota, aislamiento historico e idempotencia. No aplicar la migracion `20261209183000` como condicion para este correo.

**Limite explicito:** sin esa comprobacion en el worker podria llegar un correo antes de que el PDF este disponible; en tal caso la descarga autenticada mostraria `PDF_NOT_FOUND`. Esto no demuestra disponibilidad futura universal. Los cuatro eventos nuevos y el Excel semanal permanecen desactivados hasta QA y autorizacion independientes. No liberar los 21 cierres antiguos `live/pending`, ni alterar el auto-drain historico o reenviar los 28 `sent`.

## Estado confirmado - cinco circuitos habilitados - 11/12/2026 22:30 Madrid

Esta seccion refleja el estado **posterior** a los apartados historicos anteriores y prevalece sobre sus instrucciones obsoletas de mantener apagados los automatismos. Evidencias aportadas por el operador: captura de Terminal, resultados SQL del Cron y capturas de Resend.

- **PR #135:** fusionado en `supabase-poc` (merge `747a0f49777ba5e56569e5fefc16724c560b86e7`, CI frontend/base de datos/preview-only verde). El operador desplego `parking-notifications` **v129 ACTIVE** el 11/12 a las 21:49 Madrid en el backend compartido `tefnzjvylcvffnorgzls`. Para `incident.closed` se elimino del worker la lectura previa de `informe-oficial.pdf`; la plantilla conserva `PDF_URL` hacia PRO y el generador/descarga oficial existentes no se modificaron. No se aplica la migracion de sellado documental. La descarga autenticada fue probada por el operador para un cierre real; el aviso puede llegar antes de que su PDF este disponible.
- **Cuatro eventos futuros habilitados:** `PARKING_GROUPED_NEW_EVENTS_ENABLED=true`, con corte UTC `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE=2026-12-11T21:08:19.000Z` (22:08:19 Madrid), confirmado por `Finished supabase secrets set.`. Solo entran filas `live/approved/pending` con **ambos** `created_at` y `event_at` posteriores al corte. No retroceder dicho corte ni editar filas antiguas. Los 21 `incident.closed` históricos pendientes permanecen fuera del circuito futuro.
- **Informe semanal habilitado independientemente:** `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=true` confirmado por un segundo `Finished supabase secrets set.`. El Cron genera el XLSX de la **semana anterior** los lunes desde las 08:00 Europe/Madrid y el worker adjunta el informe elegible solo a `info@serviciosintegralescymagest.com`, sin CC. Primer ciclo previsto: lunes **14/12/2026**, semana **07/12–13/12**. La presencia previa de tres XLSX en Storage no acredita que el nuevo semanal haya sido enviado.
- **Recuperacion historica en paralelo:** `reviewed_open` con auto-drain sigue activa y regulada por `GET /usage` de Resend, con reserva de 10 destinatarios diarios para operativa nueva. Ultimo balance individual constatado antes de esta activacion: 28 de 54 `sent` con ID de proveedor y **26 pendientes**; los nuevos ticks no tuvieron envios pero por si solos no certifican el contador de filas actual. No reenviar los 28 `sent`.
- **Cron confirmado:** job #1 `parking-notifications-every-15min`, cada 15 min. Ticks **22:15 y 22:30 Madrid** del 11/12: `status_code=200`, `timed_out=false`, `error_msg=null`, `outbox={mode:GROUPED,sent:0,failed:0,blocked:0}`, `reviewedBacklog={mode:GROUPED,sent:0,failed:0,blocked:0,quotaDeferred:1}`, `reports=[]` y `dryRun=false`. Resultado: **ambas vias activas sin envio en esos ticks**; histórico aplazado por cuota. `reports=[]` en viernes es esperado. No afirmar recepcion real, `delivered`, del semanal o de los cuatro tipos sin futura evidencia por evento.
- **Dominio Resend:** `parking-comunidad.cloudns.ph` `Verified`, Forge `Ready`, **Enable Sending ON**, **Enable Receiving OFF** (captura del operador). Se elimino unicamente el MX entrante `receive-euw1.forge.rmta.net` en ClouDNS; permanecen DKIM/SPF/CNAME. No alterar envio Supabase ni resto DNS por esta configuracion.
- **Limites:** no tocar `main`, Sheets, Cron, migraciones, generador PDF, reenviar antiguos o modificar secretos sin una nueva decision. La habilitacion operativa no equivale a una prueba de entrega; validar primer email real elegible y el primer lunes semanal cuando existan.

## D-02 - Edición común del manual para PRE y PRO (11/12/2026)

**Decisión del operador:** el mismo manual para los dos entornos; no crear manuales PRE y PRO diferentes. Las fuentes únicas ES/EN en `docs/user-manual/` se toman de `supabase-poc` y GitHub Pages las publica bajo la ruta raíz compartida. Los botones de ayuda apuntan a la misma URL `/parking-comunidad/docs/user-manual/manual.html`, variando solo `lang`. El contenido indica con claridad qué funcionalidades siguen solo en PRE y cuáles están ya en PRO.

**Estado:** cambio preparado en PR Draft para `supabase-poc`; la publicación real requiere fusión, CI verde y despliegue Pages. El botón actual de PRO continuará abriendo el antiguo PDF hasta la promoción controlada de su frontend. Los PDF/DOCX anteriores quedan archivados sin regeneración. No tocar el PDF oficial de incidencias, Supabase, correo, Cron, `main` ni Sheets. Cerrar D-02 únicamente después de verificar renderizado, enlaces, idioma y móvil en Pages y ambos botones cuando hayan sido desplegados.

## D-02 - Guía de usuario completa y visual (11/12/2026)

**Alcance solicitado:** transformar la documentación en una guía real para propietarios, personal de control y administración. No presentar detalles de desarrollo, ramas, despliegues ni funciones reservadas de operación privilegiada en el texto público. Mantener el **mismo manual** para ambos entornos y los dos idiomas. Incorporar imágenes orientativas, sin datos personales ni confundirlas con capturas reales: los archivos DOCX editables históricos no contienen capturas embebidas y no hay sesión de usuario autenticada disponible para obtener nuevas.

**Preparación:** capítulos en ES/EN sobre acceso, Inicio, viviendas, vehículos, QR, slots, temporales, reemplazo/baja, permanencia prolongada, solicitudes, incidencias, comprobación y seguimientos de Control, herramientas de Administración, informes, correos y FAQ. Diez ilustraciones SVG de interfaz, índice navegable e impresión desde visor Pages; prueba offline de cobertura y exclusión de términos internos. Propuesta en rama de revisión, sin cambios de backend, DNS, PDFs oficiales, correos ni `main`.

**Aceptación pendiente:** CI verde, verificación visual de ilustraciones y navegación del visor en Pages, comprobar ambos idiomas, legibilidad móvil y exactitud de los procedimientos con perfiles autorizados. No confundir la preparación documental con despliegue o aceptación final.

## Q-01 - Mejora guiada «Cambiar coche de plaza» desde Inicio (11/12/2026)

**Avance preparado (NO cerrado):** en la tarjeta de cada vivienda activa se muestra la acción, deshabilitada con explicación si todavía no existe coche registrado sin plaza. Al abrirla, el propietario elige matrícula en reserva y Slot 1/2 dentro de la propia tarjeta, revisa «Antes / Después» y el efecto sobre el coche saliente, y debe marcar una casilla de comprensión. Los QR permanecen asociados a cada vehículo. La interfaz revalida el estado/QR y ambas plazas antes de invocar `assignVehicleSlot`; no se repite automáticamente una petición con respuesta ambigua. Incluye ES/EN, CSS móvil y pruebas offline.

**Regla de mantenimiento documental:** actualizar al menos `ESTADO_OPERATIVO_2026-12-11.md`, `PLAN_CIERRE_PENDIENTES_2026-12-11.md`, `DECISIONS.md`, contrato funcional de QR/plazas, `PROJECT_CONTEXT.md` y los dos manuales de usuario tras cada avance/merge/deploy, distinguiendo siempre «propuesto / CI / fusionado / publicado / validado». No confundir un PR o CI con aceptación funcional.

**Falta:** CI verde, revisión visual desde Inicio móvil/desktop, casos con slot libre/ocupado y dos viviendas, permisos OWNER/CONTROL, QR idénticos antes/después, rechazo de Desasignado en Control y evidencia de auditoría. Sin aplicar cambios sobre coches reales sin confirmación; `main` y #125 siguen independientes.

## Q-01 - Seguimiento de CI del PR #139 (11/12/2026)

- Job frontend: **verde** para commit `99b699d7`, incluyendo pruebas de aplicación, i18n, build y Deno.
- Job database: **rojo durante `supabase start`**, antes de ejecutar la validación de migraciones/RLS (run `48890771950`). Causa exacta de arranque sin verificar; no declarar fallo funcional ni validación de base de datos superada.
- Siguiente comprobación: nueva ejecución al actualizar esta continuidad. Si vuelve a fallar el inicio, consultar el primer error de dicho paso en GitHub Actions antes de cambiar el código del repositorio. Q-01 sigue abierto.

## Q-01 - Incidencia de texto en Inicio (11/12/2026)

- **Hecho:** screenshot real de propietario en PRE tras publicación de #139: el pie de Mis viviendas muestra `ownerSwap.reserveCount` en lugar de recuento en lenguaje natural. El resto del asistente ha recibido valoración funcional positiva del operador.
- **Diagnóstico:** clave ausente en ES y EN; en `t()`, la falta de traducción muestra el nombre técnico. No se ha observado problema de transferencia de plaza o QR por este hecho.
- **Corrección preparada:** nuevas cadenas singular/plural, ajuste exclusivamente de visualización y test de correspondencia exhaustiva de claves `ownerSwap` utilizadas en pantalla contra traducciones de ambos idiomas.
- **Próximo cierre:** CI verde, merge autorizado, Pages+Smoke correctos y comprobación visual de «1 coche en reserva» / plural sin claves sin traducir. Mantener el E2E de seguridad (QR inalterado, Control rechaza reserva, distintas viviendas) como validación independiente. No tocar Supabase ni correo por esta incidencia.

## Cierre funcional Q-01 por aceptación del usuario — 11/12/2026

**Q-01, intercambio de vehículos en Inicio: ACEPTADO por el usuario.** Tras la prueba de uso del asistente, el usuario confirmó explícitamente «si el punto 1 esta ok». Se retira el desarrollo del intercambio de la lista activa de pendientes funcionales.

**Evidencia independiente de entrega:** #139 fusionado (CI `48891258352` success, Pages `48891601551` success); #140 corrección de contador de reserva fusionado (CI `48893502707` success, Pages `48893808105` success). No se realizaron nuevas operaciones con vehículos por esta actualización de estado.

**Límite de evidencia:** la aceptación del usuario acredita la experiencia funcional; no hay aquí registro autónomo de captura antes/después de tokens QR, comprobación de Control para el vehículo desasignado ni ensayo de viviendas distintas. Esos puntos permanecen como **controles del gate PRE→PRO (R-01)**, no como solicitud de volver a desarrollar Q-01. No declarar esas pruebas ejecutadas.

**Siguiente prioridad activa:** seguimiento operativo de los cinco circuitos de correo, cuotas y entrega real, especialmente históricos revisados y primer XLSX semanal. No modificar secretos, Cron ni reenviar sin conciliación.

## N-01/N-05/N-06 - Corte de auditoría SQL del 12/12/2026

**Avance de conciliación solo lectura:** 90 eventos en total, 31 `sent` con ID proveedor, 48 `approved/pending`, 7 `held/pending` y 4 `obsolete`. El histórico permanece en 28 aceptados, 25 `reviewed_open/pending` y 1 `reviewed_open/obsolete`. Hay 3 cierres `live/sent`, que no prueban por sí solos fecha posterior al corte automático ni entrega final. De los pendientes, 13 `reviewed_open` y 3 `live/incident.closed` tienen reintento futuro en el instante de la consulta. Ningún envio fue iniciado por la auditoría.

**Pendiente de contrastar:** discriminar por `created_at` Y `event_at` los 22 cierres `live/pending` y el 1 `live/incident.created/pending`; comprobar saldo/renovación de cuota real, logs Cron, entrega de Resend, duplicados por identidad del evento, y revisiones puntuales de `held/obsolete`. Nunca liberar los 7 retenidos sin decisión explícita. No reintentar `sent`.

**SQL y detalle:** `ESTADO_OPERATIVO_2026-12-11.md`, apartado «Auditoría de notificaciones - agregación aportada por operador (12/12/2026)».

## N-06 - Cortes reales de cierres nuevos vs antiguos (12/12/2026)

El operador compartió la consulta de agrupación por `created_at` y `event_at` respecto del corte `2026-12-11T21:08:19Z`: **3 cierres nuevos enviados** (sent con ID proveedor según auditoría anterior), **3 cierres nuevos aprobados/pending** aplazados, **19 cierres antiguos aprobados/pending** fuera de nuevo automático. Una apertura antigua `live/approved/pending` está igualmente excluida; 12 aperturas antiguas `sent` y 3 `obsolete` no deben reenviarse. No hay nuevas solicitudes en la agregación: recepción real de `request.created`/`request.resolved` sigue sin acreditar.

**Advertencia de métrica:** el SQL original `next_attempt_at > now()` contabiliza erróneamente como «aplazados» 3 cierres y 12 aperturas `sent` porque su reserva de envío se conserva en 2099. Solo contar `pending` o mostrar por separado el estado. No cambiar registros sent ni la columna NOT NULL.

**Siguiente comprobación:** consultar solo los tres cierres nuevos `pending`, su `next_attempt_at`, `attempts`, `last_error`, confirmar cuota real y ticks Cron posteriores al reinicio previsto. Revisar también los 25 históricos `reviewed_open/pending`, sin envío forzado. El SQL está en `ESTADO_OPERATIVO_2026-12-11.md`. No liberar los 19 cierres antiguos por automatismo ni adelantar el cutoff.

## N-06 — tres cierres posteriores al corte sin intento del proveedor (12/12/2026)

El operador identificó exactamente los tres dispatch IDs `4bb709b5-5658-4225-a9a0-61c848773f91`, `b156bd95-10b0-4a81-bcec-aa114bc3b260` y `f3fd416b-24c3-472d-a5d4-78001ed0f0e0`. Los tres figuran `pending`, `attempts=0`, `next_attempt_at=2026-12-12 00:59:59.999 Europe/Madrid`, `last_error=NULL`, sin ID Resend. El resultado SQL `Aplazado` indica que el intento aún no había vencido al ejecutarlo. Compatible con protección de cuota previa a la llamada a Resend; razón exacta no demostrada. No registrar como errores ni enviados. El siguiente paso es una **nueva lectura tras el reinicio previsto** y la siguiente ejecución del Cron, seguida de conciliación de cuota/Resend. No ejecutar envíos ni modificar registros.

## R-01 - Inventario de diferencias reales PRE/PRO al 12/12/2026

Comparación comprobada `main@20a1be955b921c59cc87b4e3b90bc28abe9e2cbe` vs `supabase-poc@14c24524fdce9fabdb0cc79815e9e671638a7f13`: PR #125 draft/conflictos; 131 commits PRE, 9 PRO desde ancestro común y 42 rutas tocadas por ambas. Falta trasladar a frontend PRO el asistente guiado `ownerHomeSwapWizard`, la UI de mantenimiento ROOT, la vista PRE-only de último QR vs búsqueda de matrícula (con autorización específica), integridad de evidencias SHA-256 y enlace al manual HTML común. PRO ya contiene escáner/Control iguales por SHA, Excel de semana vigente y descarga autenticada de PDF desde enlace.

**Bloqueo principal de release:** el cierre en PRO todavía genera/sube el PDF oficial mediante `uploadIncidentCloseReports` mientras PRE eliminó ese paso y espera preparación server-side (última evidencia `documents.mode=DISABLED`). No hacer merge directo de `admin/incidents.js`; confirmar fuente canónica y disponibilidad del informe de cierre antes de publicar.

Además, preservar los 5 archivos tocados solo por PRO desde el ancestro, especialmente gates de workflow y test deeplink. Documento detallado: [`docs/releases/GAP_PRE_PRO_2026-12-12.md`](releases/GAP_PRE_PRO_2026-12-12.md). Este avance **solo documenta**; no hay cambios sobre main, SQL, Edge, Cron, envíos, ni vehículos.
