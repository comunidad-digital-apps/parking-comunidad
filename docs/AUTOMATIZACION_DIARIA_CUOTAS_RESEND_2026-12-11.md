# Automatización permanente de correos y recuperación histórica — 11/12/2026

**Proyecto:** QR Parking Comunidad / Urbanización Flores de Riviera · **Repo:** `floresderiviera/parking-comunidad`  
**PRE:** `supabase-poc`; **PRO:** `main`; **Supabase backend COMPARTIDO:** `tefnzjvylcvffnorgzls`.  
**Estado:** cambio propuesto en rama/PR. **No equivale a despliegue, habilitación, conexión a Resend Usage API o entrega futura.** Leer siempre [Estado operativo](ESTADO_OPERATIVO_2026-12-11.md) y [política de un único ADMIN](MAIL_ADMIN_RECIPIENT_POLICY_2026-12-11.md).

## 1. Objetivo confirmado expresamente por el usuario

Los avisos deben salir **todos los días sin abrir Supabase, cambiar una allowlist, ejecutar SQL o esperar intervención humana**. Si Resend Free está al límite, detenerse sin enviar ni perder eventos y **retomar automáticamente** cuando el proveedor indique nueva capacidad. Los eventos futuros tienen prioridad sobre la cola histórica; conservar una reserva de destinatarios y nunca duplicar mensajes enviados.

**Confirmado por capturas y SQL del 11/12:** 28/54 eventos originales aceptados por Resend con IDs (12 `live`, 6 `recovery`, 2 `reviewed_correction`, 8 `reviewed_open`), quedan **26 `reviewed_open`** según ese corte. PR #132 fusionado (merge `2c7e2e3`), Edge desplegada, único ADMIN operativo `info@serviciosintegralescymagest.com`, dos ADMIN adicionales sin CC pero conservando permisos. **Resend Free: 95/100 destinatarios diarios, 104/3000 mensuales**, pantalla posterior al lote histórico de 8. Quedan solo 5 unidades en esa fotografía; no liberar otra tanda a ciegas. Los correos existentes están **bloqueados** por `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=false`.

## 2. Arquitectura y prioridad

Se reutiliza el Cron existente `parking-notifications-every-15min` (job ID 1, `*/15 * * * *`) invocando `action=tick`. No abrir otro cron ni enviar mensajes desde GitHub Actions.

Orden interno de `tick`, si está configurado:
1. `outbox`: nuevos eventos `live`, `release_state=approved`, `pending`, `created_at/event_at` posteriores al cutoff de activación `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE`. Incluye `incident.created`, `incident.closed`, `request.created` y `request.resolved`; **semanal desactivado hasta QA independiente**.
2. `reviewedBacklog`: `reviewed_open` **solamente**, `event_type=incident.created`, `release_state=approved`, `pending`, `event_snapshot.review_source=current_open_reconciliation`, evento anterior al 07/12, expediente todavía abierto/no fusionado, foto original válida, comunidad exacta. **Sin allowlist**: cada tick selecciona automáticamente los elegibles aún pendientes. No incorpora `held`, `obsolete`, `sent`, `failed` ni recuperaciones ajenas.
3. Los mensajes aceptados por Resend se marcan `sent` con `provider_message_id`, por lo que desaparecen de la siguiente ejecución; si no hay cuota y no hubo POST al proveedor, vuelven a `pending` con `next_attempt_at` futuro **sin incrementar intentos**. Si se desconoce aceptación, permanecen retenidos para conciliación manual, nunca se reintentan por rutina.

Cada envío se prepara con destinatarios del momento (propietario histórico activo + **único** ADMIN designado) y evidencia documental. Antes de llamar a Resend, el guard verifica **cantidad real de direcciones Para + CC**, cuota diaria y mensual. El lote histórico reserva **10 destinatarios diarios** para nuevas operaciones; para `outbox` urgente no consume esa reserva. Se consulta de nuevo Resend **antes de cada mensaje**, más contador conservador local de consumo durante ese mismo tick para cubrir respuestas de uso no actualizadas inmediatamente.

**Resend Usage API:** `GET https://api.resend.com/usage`; devuelve `emails.daily.used/limit/resets_at` y `emails.monthly.used/limit/resets_at`. **No devuelve `generated_at`** según el contrato público de Resend. **Requiere clave FULL ACCESS** según documentación oficial, y su disponibilidad puede depender del estado de acceso a la API; si no está accesible, el guard retorna `RESEND_USAGE_HTTP_403`/ `RESEND_USAGE_UNAVAILABLE` y **NO ENVÍA**. No inferir cuota de tiempo local; utilizar las ventanas y `resets_at` reales. Resend anunció oficialmente la Usage API el 01/10/2026; comprobar acceso real mediante el preflight sin emails. Si solo hay clave SEND ACCESS, **no substituirla sin control**, usar un nuevo secreto dedicado.

**Cuotas:** Free 100 destinatarios diarios, 3000 mensuales; CC incluido. La cuota también puede consumirse desde otros flujos/servicios asociados a la cuenta: no usar exclusivamente contadores locales. `GET /usage` es la fuente externa; las comprobaciones en el proceso no garantizan una reserva atómica frente a un emisor externo concurrente. Un **429 inequívocamente rechazado** se difiere al próximo tick; aceptación ambigua/timeout/5xx se retiene y requiere conciliación. No reenviar a ciegas.

## 3. Variables y protecciones

**Todas las banderas nuevas permanecen OFF por defecto**; un merge no activa correos.

| Variable | Uso | Política |
|---|---|---|
| `PARKING_RESEND_QUOTA_GUARD_ENABLED` | `true` para activar consulta real de cuota | Exigida por ambas automatizaciones; no saltear. |
| `PARKING_RESEND_USAGE_API_KEY` | clave privada con FULL ACCESS para `GET /usage` | Secret server-only. No escribir en Markdown, tickets, terminal compartido o logs. |
| `PARKING_RESEND_USAGE_PREFLIGHT_ENABLED` | `true` para consulta de disponibilidad bajo kill switch | Solo en modo envío desactivado; devuelve `quotaPreflight.reason/allowed` en la respuesta del tick, sin correo real. Apagar tras diagnosticar. |
| `PARKING_REVIEWED_OPEN_INCIDENT_AUTO_DRAIN_ENABLED` | `true` para consumir todos los históricos aprobados y todavía pendientes sin IDs | Únicamente `reviewed_open`; no tocar otros orígenes. |
| `PARKING_REVIEWED_OPEN_INCIDENT_AUTO_COMMUNITY_ID` | `0068edd8-0a83-4579-a9c1-1a3e099c8512` | Comunidad exacta; fail-closed si está ausente o inválida. |
| `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED` | interruptor previo obligatorio | Se mantiene independiente del modo de auto-drain. |
| `PARKING_GROUPED_NEW_EVENTS_ENABLED` | activa eventos `live` futuros | Mantener OFF hasta verificar cutoff nuevo y QA de los cuatro eventos. |
| `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE` | ISO UTC futuro, distinto del cutoff histórico | No reutilizar fechas viejas para abrir eventos no revisados. |
| `PARKING_GROUPED_WEEKLY_AUTO_ENABLED` | informe semanal | OFF hasta verificación individual. |
| `PARKING_GROUPED_ADMIN_EMAIL` | `info@serviciosintegralescymagest.com` | Validar ADMIN activo/único y perfil activo. |
| `OPERATIONAL_EMAILS_DISABLED`, `PARKING_EMAIL_DRY_RUN`, `PARKING_GROUPED_EMAIL_ENABLED` | tres gates de envío | Mantener `true,true,false` hasta verificaciones y activación final explícita. |

La ausencia de clave de cuota o de habilitación del guard en automático devuelve `RESEND_QUOTA_GUARD_NOT_CONFIGURED` **antes de consultar tablas/emitir correos**. Modo histórico sin comunidad o con origen equivocado devuelve `REVIEWED_AUTO_DRAIN_NOT_CONFIGURED`. Continúan las protecciones anteriores de foto/identidad/estado y reserva anti-duplicados de 2099.

## 4. Puesta en servicio sin enviar todavía

1. Abrir PR único en `supabase-poc`, esperar frontend/DB verde. No desplegar desde rama de feature y no activar automáticamente tras merge.
2. Con kill switch ON, fusionar PR y desplegar **solo** `parking-notifications`. No hay migraciones SQL ni `db push`.
3. Crear **secreto adicional** `PARKING_RESEND_USAGE_API_KEY` (FULL ACCESS, mínimo exposición), sin cambiar la clave de envío ya validada. Usar panel Supabase Secrets/CLI seguro. Configurar modo de cuota activo, comunidad exacta y auto-drain habilitado, **manteniendo el kill switch**. Para una prueba previa sin correos, activar `PARKING_RESEND_USAGE_PREFLIGHT_ENABLED=true`, ejecutar una vez el tick existente con `OPERATIONAL_EMAILS_DISABLED=true`, y revisar `quotaPreflight.reason` en `net._http_response`. El valor `QUOTA_OK` (o `RESEND_DAILY_QUOTA` si la cuota está agotada) demuestra que la consulta Resend respondió de forma válida; `RESEND_USAGE_HTTP_403` o `RESEND_USAGE_UNAVAILABLE` indica que no debe activarse. Volver a poner el preflight en `false`. Si el endpoint responde 401/403 o no se puede consultar, detener activación; no habilitar sin control fiable.
4. Validar de forma remota (sin correo): 26 `reviewed_open` pendientes aprobados en esa comunidad, selección limitada a esos 26 (recalcular si hubo modificaciones), único ADMIN, fechas y fotos. Verificar que ningún `sent`, `obsolete` o `held` entra.
5. Con autorización, activar los tres gates operativos. Aun si hoy 95/100, la reserva histórica impide el envío actual; al reiniciarse la cuota, `tick` seguirá solo. Seleccionar cutoff futuro para nuevos eventos y activar estos *por separado* cuando pasen las pruebas. **No reabrir los 28 ya enviados.**
6. Verificar tras los primeros ticks `reviewedBacklog`: `quotaDeferred>0` cuando no alcance, y `sent>0` después del reset. Conciliar `provider_message_id`, destinatarios y quota; detener ante faltantes, duplicados, cierres o cuota no consultable.
7. Tras consumir los 26, dejar `PARKING_REVIEWED_OPEN_INCIDENT_AUTO_DRAIN_ENABLED=false` y `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=false`, manteniendo **activada la automatización de nuevos eventos**. El semanal se habilita aparte tras QA de XLSX y destinatarios.

## 5. Pruebas y documentación

- `supabase/functions/parking-notifications/resend-quota.ts` valida clave, endpoint, reloj, cuota diaria y mensual, margen reservado y contabilidad local; nunca envía mensajes.
- `grouped-dispatch-worker.ts`: auto-drain revisado, ámbito comunitario, cola aprobada, defer sin POST al proveedor, 429 definitivo con enfriamiento, protección de aceptación ambigua.
- `index.ts`: comparte una única instancia de cuota en las dos vías para dar prioridad a `outbox`.
- Tests: `tools/preprod-tests/resend-quota-auto-drain.test.mjs`, extensión de `grouped-delivery-persistence.test.mjs` para `approved reviewed_open`, falta de cuota y no duplicados.
- Actualizar los archivos `ESTADO_OPERATIVO_2026-12-11.md`, `PLAN_CIERRE_PENDIENTES_2026-12-11.md`, `REVIEWED_OPEN_INCIDENT_MAIL_BACKLOG_2026-12-11.md` y el documento de ADMIN con estado de PR, merge, código y resultado remoto. Nunca reflejar activación no observada.

**Rollback:** activar gates de bloqueo con CLI, sin borrar secretos ni cambiar estados. Cualquier envío con ID Resend o recepción ambigua se concilia antes de considerarlo pendiente. `20261209183000` sigue sin aplicación; no modificar.

## 6. Receta de configuración única, después de CI verde/merge/deploy

**No aplicar hasta que se verifique el acceso a Usage API y estén guardados los 28 `sent` anteriores.** Esta configuración *no* exige trabajo diario; únicamente se aplica una vez.

**Primero:** con todos los envíos bloqueados, crear en Resend una nueva API key **Full Access** dedicada a consulta de cuota y guardarla, **sin pegarla en chats ni repositorios**, como secret `PARKING_RESEND_USAGE_API_KEY` desde Supabase Dashboard > Edge Functions > Secrets. La clave actual de envío Resend se conserva y no se reutiliza. No guardar la clave en scripts ni en historial de terminal.

**Después:** preparar el mecanismo, todavía sin enviar:

```bash
supabase secrets set \
  OPERATIONAL_EMAILS_DISABLED=true \
  PARKING_EMAIL_DRY_RUN=true \
  PARKING_GROUPED_EMAIL_ENABLED=false \
  PARKING_GROUPED_NEW_EVENTS_ENABLED=false \
  PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false \
  PARKING_RESEND_QUOTA_GUARD_ENABLED=true \
  PARKING_RESEND_USAGE_PREFLIGHT_ENABLED=true \
  PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=true \
  PARKING_REVIEWED_OPEN_INCIDENT_AUTO_DRAIN_ENABLED=true \
  PARKING_REVIEWED_OPEN_INCIDENT_AUTO_COMMUNITY_ID=0068edd8-0a83-4579-a9c1-1a3e099c8512 \
  --remote=tefnzjvylcvffnorgzls
```

El preflight se ejecuta en el **próximo tick** sin enviar mensajes mientras `OPERATIONAL_EMAILS_DISABLED=true`. Para comprobarlo en SQL Editor:

```sql
SELECT created AT TIME ZONE 'Europe/Madrid' AS fecha,
       status_code,
       content::jsonb -> 'quotaPreflight' AS cuota
FROM net._http_response
WHERE status_code=200 AND content LIKE '%"quotaPreflight"%'
ORDER BY created DESC LIMIT 3;
```

Si `cuota.reason` es `QUOTA_OK` o `RESEND_DAILY_QUOTA` / `RESEND_MONTHLY_QUOTA`, la Usage API está accesible. Si `RESEND_USAGE_HTTP_403`, `RESEND_USAGE_UNAVAILABLE`, `RESEND_USAGE_KEY_MISSING` o falta respuesta, **no desbloquear correos**: revisar permiso/disponibilidad del endpoint Resend. La comprobación confirma disponibilidad técnica, no autoriza correos ni garantiza cuota ilimitada.

**Solo cuando el PR ya esté integrado/desplegado y el preflight sea satisfactorio**, se hayan reconfirmado los 26 `approved/pending` y exista autorización operativa, activar UNA VEZ:

```bash
supabase secrets set \
  PARKING_RESEND_USAGE_PREFLIGHT_ENABLED=false \
  OPERATIONAL_EMAILS_DISABLED=false \
  PARKING_EMAIL_DRY_RUN=false \
  PARKING_GROUPED_EMAIL_ENABLED=true \
  --remote=tefnzjvylcvffnorgzls
```

El Cron existente (cada 15 min) recorrerá automáticamente los `reviewed_open` aprobados pendientes; sin capacidad, serán diferidos al `resets_at` que indique Resend y enviados en futuras ejecuciones. **No volver a hacer `secrets set` cada día**, no ejecutar SQL manual de Cron, no reintroducir una lista de IDs. Para el eventual funcionamiento automático de **nuevas** incidencias/cierres/solicitudes se debe validar, por separado, un `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE` futuro y activar `PARKING_GROUPED_NEW_EVENTS_ENABLED=true`. Mantener el informe semanal desactivado hasta QA de XLSX. Los 28 enviados no se reenvían.

Para detener la automatización sin perder la cola: poner `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, sin editar estados. Las respuestas HTTP del cron y la tabla `parking_notification_dispatch` proporcionan trazabilidad; `provider_message_id` no acredita `delivered` final.

## 7. Control de compatibilidad Resend y estado real de la clave (11/12/2026)

- **PR #133 ya fusionado**, todas sus comprobaciones de CI finalizaron correctamente. El usuario mostró capturas con la clave nueva **`Resend usage` (Full access)** en Resend y el nombre del secreto **`PARKING_RESEND_USAGE_API_KEY`** presente en Supabase Production. **No se ha mostrado su contenido, y no debe registrarse.**
- Tras comparar la implementación de `resend-quota.ts` con [el contrato público de Resend](https://resend.com/changelog/account-usage-api) y [OpenAPI oficial](https://github.com/resend/resend-openapi/blob/main/resend.yaml), detectamos que el primer PR #133 validaba `generated_at`, **propiedad que no forma parte de `GET /usage`**. La validación rechazaría incluso respuestas correctas. **No desplegar ni activar el primer worker del PR #133 hasta integrar la corrección.**
- Corrección propuesta: eliminar esa exigencia, seguir validando tipos `used/limit`, ventanas futuras `resets_at`, enviar petición de lectura con `cache:'no-store'`, y reforzar test con respuesta realista **sin `generated_at`** y casos de `resets_at` caducado o datos malformados. Esta corrección no cambia estados ni envía correos.
- **Siguiente paso:** fusionar corrección solo tras CI verde; desplegar worker desde `supabase-poc` **con gates cerrados**; habilitar `PARKING_RESEND_USAGE_PREFLIGHT_ENABLED=true` con `PARKING_RESEND_QUOTA_GUARD_ENABLED=true`, verificar `quotaPreflight.reason` antes de abrir envíos. No hace falta crear una nueva clave.


## 8. Preflight confirmado y habilitación por única vez — 11/12/2026, 20:30 Madrid

El operador confirmó que v126 de `parking-notifications` estaba activa y que el Cron #1 había ejecutado a las 20:30 Madrid con HTTP 200, `quotaPreflight.reason=QUOTA_OK`, `quotaPreflight.allowed=true`, `dryRun=true` y `reviewedBacklog.mode=REVIEWED_BACKLOG_DISABLED`. Esto **valida la Usage API real sin enviar mensajes**. El `retryAt=2026-12-11T19:45:05.758Z` es el próximo intervalo de comprobación de la API, **no el momento de renovación de cuota** ni un permiso para los históricos. El último saldo de Resend era 95/100 diarios; con reserva histórica de 10, el sistema **no debería enviar hoy** salvo que la cuota se haya renovado.

**Comprobación de inventario, solo lectura, antes de abrir gates:**

```sql
SELECT
  COUNT(*) AS total_historicos,
  COUNT(*) FILTER (
    WHERE release_state='approved' AND state='pending'
      AND event_type='incident.created'
      AND event_snapshot->>'review_source'='current_open_reconciliation'
  ) AS pendientes_aprobados,
  COUNT(*) FILTER (
    WHERE state='sent' AND provider_message_id IS NOT NULL
  ) AS enviados_con_id_resend
FROM public.parking_notification_dispatch
WHERE origin='reviewed_open'
  AND community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid;
```

Resultado esperado por último corte: **34, 26, 8**, respectivamente; si difiere, inspeccionar antes de abrir envío real.

**Preparación (todos los envíos siguen bloqueados):**

```bash
supabase secrets set \
  OPERATIONAL_EMAILS_DISABLED=true \
  PARKING_EMAIL_DRY_RUN=true \
  PARKING_GROUPED_EMAIL_ENABLED=false \
  PARKING_GROUPED_NEW_EVENTS_ENABLED=false \
  PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false \
  PARKING_GROUPED_ALLOWED_DISPATCH_IDS=none \
  PARKING_RESEND_QUOTA_GUARD_ENABLED=true \
  PARKING_RESEND_USAGE_PREFLIGHT_ENABLED=false \
  PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=true \
  PARKING_REVIEWED_OPEN_INCIDENT_AUTO_DRAIN_ENABLED=true \
  PARKING_REVIEWED_OPEN_INCIDENT_AUTO_COMMUNITY_ID=0068edd8-0a83-4579-a9c1-1a3e099c8512 \
  --remote=tefnzjvylcvffnorgzls
```

Se usa el valor no válido `none` como **inhabilitación intencional de la lista manual del outbox**: `releaseIds('none')` produce lista vacía, evitando que aprobaciones antiguas ajenas al histórico salgan accidentalmente en la vía manual cuando abramos los gates. En modo `reviewed_open` auto, la lista de IDs históricos no se usa; solo se seleccionan filas aprobadas aún pendientes de esta comunidad.

**Activación de recuperación histórica, una sola vez (es una acción externa de envío real):**

```bash
supabase secrets set \
  OPERATIONAL_EMAILS_DISABLED=false \
  PARKING_EMAIL_DRY_RUN=false \
  PARKING_GROUPED_EMAIL_ENABLED=true \
  --remote=tefnzjvylcvffnorgzls
```

La siguiente ejecución del Cron consultará los destinatarios reales y la cuota **por cada aviso**. Con 95/100 y una reserva de diez para operativa futura, se espera `reviewedBacklog.quotaDeferred=1`, sin envío histórico, hasta que la API declare nueva cuota; `next_attempt_at` queda guardado y se reintenta en las próximas ejecuciones del Cron. No repetir comandos diarios ni volver a seleccionar IDs. Tras la primera ejecución comprobar `reviewedBacklog` y el desglose de dispatches para descubrir cualquier rechazo, error o bloqueo. Si existe aceptación ambigua en Resend, poner los gates en OFF y conciliar antes de reintentar.

**Alcance:** se automatiza la recuperación de los 26 históricos solamente. La activación permanente de incidentes y solicitudes **nuevos** requiere su propio QA, cutoff y bandera `PARKING_GROUPED_NEW_EVENTS_ENABLED`; el semanal requiere verificación individual. No confundir la prueba `QUOTA_OK` de un destinatario de preflight con autorización de envío de todo el histórico.


## Activación de auto-drain confirmada por el operador — 11/12/2026, posterior al tick de 20:30 Madrid

La persona operadora compartió captura de dos llamadas `supabase secrets set --remote=tefnzjvylcvffnorgzls`, ambas con `Finished supabase secrets set.`. La primera configuró, **con envíos bloqueados**, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=true`, `PARKING_REVIEWED_OPEN_INCIDENT_AUTO_DRAIN_ENABLED=true`, `PARKING_REVIEWED_OPEN_INCIDENT_AUTO_COMMUNITY_ID=0068edd8-0a83-4579-a9c1-1a3e099c8512`, `PARKING_RESEND_QUOTA_GUARD_ENABLED=true`, `PARKING_RESEND_USAGE_PREFLIGHT_ENABLED=false`, `PARKING_GROUPED_ALLOWED_DISPATCH_IDS=none`, `PARKING_GROUPED_NEW_EVENTS_ENABLED=false` y `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false`. La segunda **habilitó envíos reales** poniendo `OPERATIONAL_EMAILS_DISABLED=false`, `PARKING_EMAIL_DRY_RUN=false` y `PARKING_GROUPED_EMAIL_ENABLED=true`.

La última consulta del operador de `net._http_response` devolvió únicamente ticks **20:30, 20:15 y 20:00** con `reviewedBacklog.mode=REVIEWED_BACKLOG_DISABLED`. Esas respuestas corresponden a **antes de guardar los secretos nuevos**; **no son evidencia de que falle la activación**, pero **tampoco confirman todavía la primera ejecución del modo automático**. El próximo tick elegible es posterior al cambio (programación `*/15 * * * *`). **No volver a ejecutar `secrets set` ni el Cron manualmente**. Comprobar respuestas a partir de `2026-12-11 19:30:01+00` para excluir el último tick previo.

Consulta recomendada, solo lectura:

```sql
SELECT created AT TIME ZONE 'Europe/Madrid' AS fecha,
       status_code, timed_out, error_msg,
       content::jsonb -> 'reviewedBacklog' AS historicas,
       content::jsonb ->> 'dryRun' AS dry_run
FROM net._http_response
WHERE created > '2026-12-11 19:30:01+00'::timestamptz
  AND content LIKE '%"reviewedBacklog"%'
ORDER BY created DESC LIMIT 5;
```

Con último contador Free **95/100 diarios**, reserva automática de 10 destinatarios para operativa nueva, es esperable `mode=GROUPED`, `sent=0`, `quotaDeferred=1` hasta la renovación efectiva de la ventana informada por Resend. Si hay envíos, conciliar cantidad `sent` e ID Resend; si aparece `failed` o respuesta ambigua, cerrar gates y revisar antes de reintentar. **El balance anterior a este tick era 28/54 enviados y 26 reviewed_open pendientes; no afirmar cambios hasta ver consultas nuevas.** La automatización de nuevos eventos y la del semanal siguen desactivadas; se habilitarán por separado tras QA.


## Primera ejecución automática real confirmada — 11/12/2026, 20:45 Madrid

**Evidencia SQL facilitada por el operador:** entrada de `net._http_response` para el tick de las **20:45:00.270702 (Europe/Madrid)**: `status_code=200`, `timed_out=false`, `error_msg=null`, `reviewedBacklog={"mode":"GROUPED","sent":0,"failed":0,"blocked":0,"quotaDeferred":1}`, `dryRun=false`.

**Conclusión verificada:** la nueva vía de recuperación histórica está **habilitada y ha ejecutado** correctamente; al consultar la cuota ha **aplazado** un aviso sin intentar enviarlo ni consumir cuota nueva. Esto demuestra el freno automático por cuota, **no todavía la reanudación efectiva tras el reinicio del contador de Resend**. No reejecutar comandos `supabase secrets set`, ni activar otro Cron, ni cargar listas manuales de IDs. Cron existente: `parking-notifications-every-15min` (`*/15 * * * *`).

**Balance posterior a este tick:** permanecen **28 de 54 con envío previamente registrado y 26 reviewed_open pendientes según el último recuento**; el tick de las 20:45 envió **0**. Última captura Resend Free anterior al tick: **95/100 diarios y 104/3000 mensuales**; no afirmar que sean los valores actuales. La reserva de 10 destinatarios para eventos nuevos explica que el histórico se aplace cuando solo quedan cinco disponibles. La autorización del sistema es automática, no es necesario habilitarlo mañana de nuevo.

**Seguimiento no invasivo:** en la próxima ventana con cuota disponible, revisar el `reviewedBacklog` del Cron y la evolución de `parking_notification_dispatch` por `origin=reviewed_open` (sent/pending/failed y `provider_message_id`). No confundir aceptación de Resend (`sent`) con entrega final al buzón (`delivered`). Si se detectan `failed` o respuesta de aceptación ambigua, cerrar los gates y conciliar antes de repetir. La **automatización de nuevos eventos y la del semanal continúan desactivadas** hasta QA propio.
