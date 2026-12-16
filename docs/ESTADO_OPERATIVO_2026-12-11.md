# Estado operativo vigente — QR Parking Comunidad
**Corte documental:** 11/12/2026, después de la prueba de correo ROOT y del inventario de incidencias abiertas.
**Entorno:** Urbanización Flores de Riviera. **Alcance:** estado comprobado, decisiones del operador y trabajo pendiente; no concede permiso de envío ni de cambios productivos.

## Regla de precedencia documental
Este documento registra las decisiones y resultados más recientes. Los demás MD conservan registros históricos y pueden contener frases de estado superadas; cuando exista discrepancia de estado temporal, prevalece este documento junto con evidencias remotas posteriores. **Código fusionado ≠ Pages publicado ≠ Edge desplegada ≠ SQL aplicado ≠ secretos activos ≠ correo aceptado ≠ correo entregado**.

## Infraestructura y estado por componente
- Repositorio: `floresderiviera/parking-comunidad`; PRE: rama `supabase-poc`, SHA de referencia `8a8bc24f2f020b6c2cb8882637be0ff0d2f962ab`, PR #128 fusionado y Pages PRE run `48802954014` exitoso. PRO: rama `main`, SHA de referencia `20a1be955b921c59cc87b4e3b90bc28abe9e2cbe`. Estas referencias son **cortes conocidos**, no prueba de que sigan siendo HEAD.
- PR #125 de promoción PRE→PRO permanece abierto y con conflictos. No fusionar, ni hacer cutover de Sheets/Apps Script por este trabajo.
- Supabase PRE/PRO compartido: `tefnzjvylcvffnorgzls`. Cambiar SQL, secretos, Cron o Edge afectaría el mismo backend.
- Edge `parking-notifications`: versión desplegada posterior a #128 **sin verificación independiente en este corte**. No deducir versión Edge del merge de código ni de Pages.
- Cron: último dato del documento de continuidad: job id 1, cada 15 min, activo, timeout 20 s; los HTTP 200 observados no prueban entrega. No modificarlo sin autorización.
- Las cinco plantillas publicadas superaron preflight 5/5 según comprobaciones previas; no equivale a cinco circuitos enviados y recibidos.

## Prueba ROOT completada y revocada
- Evento seleccionado: `incident.created` de `1321LBC`, dispatch `8852c570-ee36-45aa-a1f3-7953edf29fdc`.
- El usuario aportó captura del mensaje de prueba recibido en `parkinggestioncomunidad@gmail.com`, sin CC, con motivo, matrícula, vivienda, fecha/hora, referencia y fotografía. **Recepción humana acreditada por captura**; estado `delivered` específico en panel Resend no documentado por separado.
- Posteriormente se ejecutó y confirmó `PARKING_TEST_MAIL_ENABLED=false`, y se eliminaron `PARKING_TEST_MAIL_ALLOWED_ROOT_ID`, `PARKING_TEST_MAIL_ALLOWED_EMAIL`, `PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS` y `PARKING_TEST_MAIL_LINKS_VERIFIED`. No repetir comandos de alta ni revelar credenciales.
- La prueba ROOT no consume ni sustituye el despacho operativo real al propietario, no cambia `parking_notification_dispatch`, ni autoriza reenvíos.

## Gates operativos y control de envíos
- Última configuración escrita y confirmada durante las pruebas: `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`. **No hay restauración aprobada ni evidencia posterior de reapertura.**
- Preflight/preview son solo lectura. Envíos reales, cambios de secretos/Cron, Edge deploy y aprobaciones de eventos históricos exigen consentimiento operacional específico. Nunca reintentar un envío de resultado ambiguo sin conciliación de reserva e ID Resend.

## Objetivo actualizado: TODAS las incidencias actualmente ABIERTAS, sin fecha mínima
El operador decidió notificar todas las incidencias cuyo **estado actual sea `Abierta`**, incluidas las anteriores al 08/12/2026; no se trata de enviar indistintamente todos los eventos desde una fecha. El inventario SQL de solo lectura aportado en este corte contiene **54 incidencias abiertas distintas**:
| Grupo de apertura | Incidencias | Estado y necesidad |
|---|---:|---|
| Sin `incident.created` en la nueva cola | 34 | No tienen `dispatch_id`; requieren diseño/implementación de recuperación histórica sin inventar snapshot original. |
| `origin=live`, `release_state=approved`, `state=pending` | 14 | Revisar individualmente coherencia, destinatarios, foto, aviso previo y reserva; **no** todas están listas. |
| `origin=recovery`, `release_state=held`, `state=pending` | 6 | Retención deliberada: revisión y aprobación explícita por ID; nunca liberar por cambiar un cutoff. |
| **Total** | **54** | Todas tienen referencia de foto en la consulta; ninguna figura `sent` en el outbox legacy consultado. Esto NO valida los bytes, otros canales ni la ausencia de reservas. |

**Excepciones ya conocidas:** `9153LZW` tiene tipo original distinto al actual; `HM269WD` corresponde a una corrección de matrícula y unificación; `OUG942` presenta dos hechos con motivos/fotos diferentes próximos en el tiempo: revisar ambos, no fusionar por matrícula ni enviar a ciegas. Casos cerrados, fusionados, obsoletos, ya enviados o incoherentes no se notifican como aperturas vigentes.

**Política de selección:** 1 notificación de apertura **por incidencia**, no por matrícula; confirmar que sigue abierta inmediatamente antes del envío; propietario original verificado como Para y ADMIN activos como CC; si no hay propietario históricamente fiable, ADMIN como Para. Respetar `No identificada` para vivienda no acreditada. Preservar fecha y fotografía originales. No sobrescribir ni fabricar eventos inmutables de 1–6 de diciembre para llenar los 34 huecos. El mecanismo revisado de PR #128 procesa solo aperturas con `dispatch_id` exacto; **no** resuelve por sí solo las 34 ausencias.

## Cinco correos operativos, distintos de la recuperación inicial
| Evento | Contenido | Estado de cierre |
|---|---|---|
| `incident.created` | Foto original CID y enlace a expediente PRO | Prueba ROOT recibida, envío operativo general **no activado** |
| `incident.closed` | Enlace autenticado de descarga al PDF oficial; no PDF adjunto | El usuario confirmó redirección/descarga en la aplicación; no equivale a demostrar que cada evento automático dispone de PDF canónico |
| `request.created` | Matrícula, vivienda, tipo, fecha/hora y enlace | Plantilla verificada; entrega real automática aún pendiente |
| `request.resolved` | Resultado, matrícula, vivienda, fecha/hora y enlace | Plantilla verificada; entrega real automática aún pendiente |
| `weekly.report` | Informe XLSX semanal para administradores | Plantilla verificada; automatismo opt-in independiente pendiente |

El modo automático futuro conserva el corte independiente `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE=2026-12-11T11:53:35.246Z` como último corte conocido; **no moverlo hacia atrás** para recuperar históricos. La recuperación de las 54 abiertas es una operación revisada separada de los avisos futuros.

## PDF oficial: no reconstruir lo que ya funciona
El operador confirmó que la aplicación redirige y descarga correctamente el PDF oficial en el recorrido probado. Los PR #119/#120 corrigieron la descarga y el nombre; no rediseñar ni duplicar el generador oficial.
La consulta SQL actual confirmó que la migración `20261209183000_official_document_event_seal.sql` **NO está aplicada**. El preparador documental del servidor se observó en modo `DISABLED`. Esto plantea una dependencia para **documentos automáticos inmutables de eventos futuros**, distinta de la descarga manual funcional. No ejecutar `db push` ni activar el preparador por el mero hecho de estar pendiente; cualquier solución exigirá comprobar su necesidad real y aprobación separada. No fabricar sellos retroactivos.

## Vehículos y permisos ya resueltos
- PR #123: bloqueo de matrícula temporal que coincida con habitual en cualquier estado, migración `20261211121500` aplicada.
- PR #126: QR permanente de coche Desasignado y cambio de slots, migración `20261211143000` aplicada.
- PR #127: acceso **Inicio → Mis viviendas → Intercambiar vehículos**, fusionado en PRE. No inferir disponibilidad en PRO.
- QR identifica vehículo pero NO autoriza estacionar si está Desasignado; Suspendido y Baja revocan QR. Coches habitualmente registrados no son temporales.
- Regularización de `2004MRX` y `4773HLR` ya ejecutada; no repetirla ni liberar sus cierres administrativos `held`.

## Secuencia de trabajo pendiente (sin autorización de acciones externas)
1. Preparar y revisar un **lote por IDs exactos** de las 54 incidencias todavía abiertas, diferenciando los 14 live, 6 held y 34 sin dispatch; comprobar destinatarios efectivos, correo previo por cualquier proveedor, fotos privadas, coherencia, estado actual y reserva idempotente.
2. Diseñar la ruta mínima de recuperación segura para las 34 sin dispatch; nunca aplicar un backfill histórico indiscriminado ni ampliar el cutoff automático.
3. Separar aprobación de `held` por caso, y resolver inconsistencias antes de liberar. Confirmar versión Edge desplegada y gates sin enviar.
4. Obtener consentimiento para el conjunto exacto de avisos y validar entregas con Resend + recepción real; mantener auditoría y conciliación ante ambigüedad.
5. Habilitar por separado los cuatro correos futuros y el semanal, con rollback y seguimiento, sin tocar cutover legacy.
6. Regenerar y revisar visualmente los manuales PDF/DOCX desde las fuentes ES/EN actuales cuando se publiquen; los binarios existentes siguen siendo ediciones históricas.

## Navegación documental
- [Recuperación histórica revisada](REVIEWED_OPEN_INCIDENT_MAIL_BACKLOG_2026-12-11.md)
- [Prueba de correo ROOT](MAIL_ROOT_ONE_SHOT_TEST_2026-12-11.md)
- [Release nuevos eventos](MAIL_NEW_EVENTS_RELEASE_2026-12-11.md)
- [Guard de eventos modificados](MAIL_STALE_DISPATCH_GUARD_2026-12-11.md)
- [Playbook Resend](RESEND_OPERATIONS_RELEASE_PLAYBOOK_2026-12-08.md)
- [Checklist](NOTIFICATIONS_ACTIVATION_CHECKLIST.md)
- [Manual ES](user-manual/Manual_Usuario_Parking_Comunidad_ES.md) · [Manual EN](user-manual/Community_Parking_User_Manual_EN.md)
- [Decisiones](DECISIONS.md) · [Contexto](PROJECT_CONTEXT.md) · [Migraciones](MIGRATION_STATUS.md)

## Seguimiento de pendientes

[Registro único de prioridades, estados y criterios de cierre](PLAN_CIERRE_PENDIENTES_2026-12-11.md). Mantener este registro sincronizado antes de marcar un tema como finalizado.

## Estado de implementación posterior, solo en PR #129 (sin despliegue)
- Herramienta offline `tools/notification-review/analyze-open-incidents.mjs`: clasifica y bloquea envío a nivel de inventario. Ejecutada localmente sobre 54 filas del operador: 34 sin dispatch, 6 recovery/held, 14 live approved/pending. Los resultados detallados con matrículas **no se subieron a GitHub**.
- Nueva migración **candidata** `20261211200000_reviewed_open_legacy_backlog.sql`: prepara por lista exacta de UUID las antiguas sin dispatch, exclusivamente anteriores al 07/12 Madrid, con origen específico `reviewed_open` y estado `held` (no reconstruye evento original; marca procedencia actual). Permite aprobación por IDs exactos; un segundo método habilita por ID los seis `recovery/held` anteriores. Ninguna función envía correo.
- Worker propuesto: `reviewed_open` es un tercer origen de la vía **manual reviewed** que filtra evento anterior al 07/12 y marcador de procedencia, exige allowlist exacta, revisión de estado/foto/coherencia y gates cerrados por defecto. No entra en `NEW_EVENTS`. Las 14 live siguen en su vía existente.
- Pruebas JavaScript y pgTAP sintéticas añadidas. **CI definitivo del último SHA por acreditar**; no afirmar código desplegado ni SQL aplicado. La ruta aún puede requerir ajustes tras CI y revisión antes de autorizar un lote. No activar secretos, Cron ni Edge por este commit.


## Actualización operativa posterior — 11/12/2026, 19:29 Madrid (prevalece sobre las fotografías anteriores)

**Decisión confirmada:** el único buzón ADMIN receptor de los avisos será `info@serviciosintegralescymagest.com`; propietarios históricos activos siguen en Para, ese buzón va en CC cuando corresponde. Los demás ADMIN conservan perfiles, roles y permisos en la aplicación, **sin copias de email**. El semanal se envía únicamente a ese buzón. **Contrato completo, pruebas, despliegue y rollback en [Política de un único destinatario ADMIN](MAIL_ADMIN_RECIPIENT_POLICY_2026-12-11.md).**

**Estado de entrega acreditado por el operador:**
- PR #130 fusionado y Edge v100 desplegada; PR #131 fusionado (commit `0f481c3f9bdecb634e4d1f66d288dda9072f5670`), CI frontend/BD verde y corrección Edge desplegada posteriormente por el operador. Los 10 primeros `live` aceptados por Resend pero guardados erróneamente `failed` fueron **conciliados uno a uno** desde CSV externo, con Para y CC coincidentes, `provider_message_id` guardado y estado `sent` sin reenvío. El error de guardado de `next_attempt_at` NOT NULL queda corregido en #131.
- `live` 12 `sent`; `recovery` 6 `sent`; `reviewed_correction` 2 `sent`; **total 20/54 enviados y aceptados por Resend**, con un único intento y sin error en las verificaciones mostradas. No inferir entrega a cada buzón solo de `sent`.
- **34 `reviewed_open` aún `approved/pending`** (número a reconfirmar inmediatamente antes de ejecutar lote). De los históricos inicialmente: 19 con propietario contactable y 15 sin propietario; 34 fotos presentes y metadatos compatibles. Casos cerrados/absorbidos/obsoletos no se envían.
- El primer conjunto de **10 IDs históricos está seleccionado pero NO enviado**. Los secretos quedaron con kill switch ON (`OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`). `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=true` mantiene la selección exacta preparada; `PARKING_GROUPED_NEW_EVENTS_ENABLED=false` y `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false`. Ninguna línea de este MD cambia secretos o activa correo.
- Resend plan Free (pantalla 19:29 Madrid): **82/100 destinatarios diarios**, **91/3000 mensuales**. La nueva política reduce la previsión de los **34 históricos de 121 a 53 destinatarios**; todavía requiere varios lotes/días y comprobar cuota actual antes de habilitar. Los 18 restantes de la foto no autorizan un lote de 10.
- PR en preparación: selección de un único destinatario ADMIN en `grouped-mail.ts`, inyectado desde `PARKING_GROUPED_ADMIN_EMAIL`; **no desplegado** ni habilitado por esta decisión. No eliminar a los otros ADMIN de Supabase. Hasta desplegar nueva función, **el código remoto sigue copiando los avisos a los tres ADMIN**.

**Próximos hitos:** cerrar PR con pruebas y CI, configurar secret con bloqueo confirmado, desplegar Edge *sin envíos*, verificar Para/CC y cuotas, enviar solo los históricos pendientes que sean elegibles, conciliar; finalmente habilitar 4 automatismos futuros y el XLSX semanal por separado. No hacer `db push` ni promocionar PR #125.


## Última actualización — recuperación histórica y destinatario único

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

## Siguiente evolución solicitada — automatización diaria persistente y cuota Resend (11/12/2026)

**Decisión expresa del operador:** no más lotes manuales; el Cron cada 15 minutos debe procesar automáticamente el histórico aprobado pendiente cada día, pausar por cuota diaria/mensual real y reanudar tras `resets_at`, priorizando nuevas operaciones. **Ver contrato, secretos, pruebas, salvaguardas y activación en [AUTOMATIZACION_DIARIA_CUOTAS_RESEND_2026-12-11.md](AUTOMATIZACION_DIARIA_CUOTAS_RESEND_2026-12-11.md).**

Última evidencia previa: **28/54 aceptados y registrados `sent`**, 26 `reviewed_open` pendientes, tras el lote de 8 (13 destinatarios). Resend Free actualizado **95/100 diarios y 104/3000 mensuales**. El nuevo circuito propuesto no ha sido desplegado ni habilitado por este documento. Mantener `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=false`; automatización de nuevos eventos y semanal OFF hasta verificación individual. Usar nueva API `GET /usage` con credencial full access distinta, si está disponible; si 403/privada/inaccesible, detener automatización en modo seguro. No reenviar `sent` ni inferir renovación local por calendario.

**Implementación en PR separada, pendiente de validación:** modo `reviewed_open` sin allowlist pero con aprobación de fila y comunidad exacta, control de cuota por destinatario en ambas vías, reserva de 10 plazas/día para eventos futuros, reanudación automática sin reseteo de intentos cuando no hubo POST al proveedor. Cualquier error de aceptación ambigua conserva el bloqueo de conciliación manual.


## Verificación remota de la automatización diaria — 11/12/2026, 20:30 Madrid

**Evidencia aportada por el operador:** Supabase Edge `parking-notifications` v126 desplegada correctamente; Cron #1 `parking-notifications-every-15min` activo (`*/15 * * * *`). El `tick` de 20:30 Madrid devolvió HTTP 200 y `quotaPreflight={"reason":"QUOTA_OK","allowed":true,"retryAt":"2026-12-11T19:45:05.758Z"}`, `dryRun=true` y `reviewedBacklog.mode="REVIEWED_BACKLOG_DISABLED"`. **Esto valida conectividad real de Usage API con Full Access sin haber enviado correos**. No prueba que haya capacidad para un aviso histórico: estos reservan diez destinatarios diarios para nuevos eventos. Última cuota Free aportada: 95/100 destinatarios diarios y 104/3000 mensuales.

**Situación antes de la activación:** 28/54 con `sent` e ID Resend; 26 históricos `reviewed_open` pendientes según el último balance. Las banderas de envío están cerradas. Para la **habilitación inicial una única vez**, ver [AUTOMATIZACION_DIARIA_CUOTAS_RESEND_2026-12-11.md](AUTOMATIZACION_DIARIA_CUOTAS_RESEND_2026-12-11.md), apartado 8. No repetir envíos de los 28 registrados, no habilitar todavía `PARKING_GROUPED_NEW_EVENTS_ENABLED` ni el semanal. Registrar los nuevos resultados después de cada ejecución, distinguiendo `sent` de `delivered`.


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


## Confirmación del informe semanal y cierre del diagnóstico de solicitudes — 11/12/2026

**Decisión expresa del operador:** el correo del Excel semanal se enviará **exclusivamente** a `info@serviciosintegralescymagest.com`, único buzón ADMIN operativo. **No habrá CC** ni envíos a los otros dos ADMIN ni a propietarios para `weekly.report`. Los otros ADMIN conservarán sin cambios sus permisos de acceso a la aplicación. La descarga manual del XLSX permanece independiente de la difusión por correo. El worker agrupa un mensaje por evento y adjunta el informe `.xlsx` desde el objeto privado verificado. `grouped-mail.ts` fuerza `owner_user_id=null` al resolver destinatarios de `weekly.report`, con lo que siempre selecciona solo Administración; `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false` sigue vigente hasta completar QA de XLSX, semana exacta, antiduplciación, destinatario y cuota. **Confirmar la política no constituye autorización de activación.**

**Resultado aportado por el operador sobre dos solicitudes de reactivación de vehículo, ambas `Aprobada`:**

| Solicitud | Creada Madrid | Resuelta Madrid | Eventos agrupados | Filas legacy | Trigger activo |
|---|---|---|---:|---:|---|
| `f0413858-3871-42ae-99b8-7b6213ec7479` | 04/12/2026 01:37:24 | 04/12/2026 01:38:02 | 0 | 5 | sí |
| `e62eb4e9-1c59-49ff-840d-5c8ebb9ed924` | 08/12/2026 06:43:41 | 08/12/2026 14:55:34 | 0 | 5 | sí |

**Causa explicada por el código:** la función `private.parking_emit_grouped_request()`, incluida en `supabase/migrations/20261209003000_grouped_dispatch_producers_recovery.sql`, sale sin crear dispatch para eventos anteriores a **`2026-12-08T19:27:09.000Z`**. Tanto las creaciones como las resoluciones anteriores ocurrieron antes de esa frontera. El operador comprobó `parking_grouped_request_events` activo en remoto. Por tanto **cero eventos agrupados para estas dos solicitudes es coherente con la cuarentena histórica**, no prueba un defecto del productor. Los 5+5 registros de outbox legacy para estos IDs son auditoría; no reactivar la cola vieja. La consulta total previa dio 15 registros legacy de solicitudes en toda la comunidad, mientras estos dos IDs relacionan 10; los otros 5 requieren identificación solo si se audita legado, sin necesidad de enviar correo.

**Pendiente de cierre operacional:** una prueba controlada con solicitud futura, una apertura/cierre de incidencia futura y un informe semanal con XLSX real, sin reutilizar ni alterar eventos antiguos. Fijar corte futuro estricto y mantener `PARKING_GROUPED_NEW_EVENTS_ENABLED=false` y `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false` hasta validar sus circuitos de forma independiente. La recuperación de las 26 incidencias históricas sigue en modo automático bajo control de cuotas; la última respuesta verificada del tick a las 20:45 Madrid mostró `quotaDeferred=1`, sin envío/error.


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

**Estado de comprobacion:** el circuito de descarga ya se ha probado por el operador; la compatibilidad del worker de notificaciones para **cierres futuros automaticos** sigue pendiente de analisis y QA. La evidencia de tres XLSX existentes no demuestra envio semanal automatico.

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

## Avance UX - Cambio de coche guiado en Inicio (11/12/2026)

**Estado:** preparado como cambio de frontend/documentación para revisión en rama; **no fusionado ni desplegado** en este corte. La función actual en PRE existe por #127, pero el cambio aquí propuesto la hace explícita en la tarjeta de cada vivienda: selector de coche en reserva, selector Slot 1/2, lectura visible «Antes / Después», consecuencia sobre el coche saliente, QR conservados y casilla de aceptación previa al botón final. Se comprueba de nuevo la vivienda, coche entrante, QR y los dos ocupantes de plazas antes de invocar la RPC existente `assignVehicleSlot`; se actualiza Inicio después. Si el resultado de red es ambiguo, no se reintenta automáticamente.

Sin SQL, Edge, Cron, mail, migraciones, ni cambios en `main`. El frontend y los manuales ES/EN forman parte del mismo avance; la ejecución real sobre vehículos permanece **sin autorizar** y pendiente de E2E con usuario propietario y control. Limitación conocida: el preflight del cliente no sustituye la operación atómica del servidor ni elimina por completo una carrera concurrente entre comprobación y escritura; no presentar como garantía absoluta.

## PR #139 - resultado CI inicial y revisión aislada (11/12/2026)

- **No fusionado / no desplegado.** Commit bajo revisión `99b699d7c473f0b06d7a0f96fa5e729b65ae0adf`.
- Ejecución `48890771950`: job **frontend success** (npm test, i18n, build, Deno); job **database failure** en el paso `Start isolated Supabase`, **antes** del paso de comprobación SQL/RLS. El mensaje exacto de arranque no está disponible en la lectura API consultada; no atribuirlo a migraciones ni a infraestructura sin log.
- Se actualiza documentación del mismo PR para registrar el fallo, generar nueva revisión CI y observar si el problema se repite **sin tocar SQL, código funcional ni Supabase remoto**.
- Q-01 continúa pendiente de CI completo, QA visual y prueba E2E explícitamente autorizada con los perfiles correspondientes. No modificar el flujo de notificaciones por este fallo del CI.

## UI Inicio propietarios - etiqueta visible sin traducir (11/12/2026)

**Observación real del usuario en PRE:** tras fusionar PR #139, en la tarjeta de «Mis viviendas» bajo las plazas aparece literalmente `ownerSwap.reserveCount` junto a los recuentos de vehículos. El usuario indica que el asistente de «Cambiar coche de plaza» funciona correctamente. No se ha recibido evidencia de invariancia de QR o autorización de Control tras un intercambio real, por lo que la aceptación E2E completa sigue pendiente.

**Causa comprobada en código:** al reorganizar las cadenas de `PARKING_I18N.es.ownerSwap` / `.en.ownerSwap`, se omitió `reserveCount`, mientras el pie de la vivienda seguía invocando `t('ownerSwap.reserveCount',{count:reserve.length})`. El helper `t()` devuelve la clave literal cuando no existe traducción. No es un fallo de la RPC ni de base de datos.

**Corrección mínima propuesta:** permitir singular/plural `1 coche en reserva` / `N coches en reserva` (y sus equivalentes en inglés), mantener el bundle sincronizado y añadir una prueba que compara todas las claves `ownerSwap.*` consumidas con ambas traducciones. Sin alterar selección, slots, QR, registros reales, SQL, mails, documentos oficiales o PRO.

**Estado remoto confirmado:** PR #139 fusionado en `supabase-poc`; validación CI `48891258352` success, Pages `48891601551` success, Smoke `48891705142` success. Esta corrección de etiquetas es un avance separado **aún no fusionado ni publicado**; no afirmar que el texto de la web ya está corregido.

## Estado actualizado de Q-01 — aceptación del usuario y publicación PRE (11/12/2026)

Esta sección **sustituye el estado temporal «preparado / no fusionado»** de los apartados anteriores sobre el intercambio y el contador en Inicio.

- #139 fusionado en `supabase-poc`; validación frontend/database `48891258352` success y Pages `48891601551` success.
- #140 fusionado en `supabase-poc` el 11/12/2026 a las 22:58:30 UTC; CI `48893502707` success, Pages `48893808105` success. El usuario había reportado `ownerSwap.reserveCount` sin traducir y el cambio implementa singular/plural ES/EN. No hay captura posterior que certifique visualmente la corrección específica tras el último despliegue.
- El usuario confirma expresamente «si el punto 1 esta ok» respecto al punto «Intercambio de vehículos»: **aceptación funcional recibida; Q-01 cerrado a nivel de experiencia y funcionalidad solicitada**.
- No afirmar que existan evidencias independientes E2E de conservación de token QR o decisión de Control tras el cambio. Llevar esas comprobaciones como requisitos de publicación R-01, separados de la aceptación funcional, sin operar datos reales sin autorización.
- No se cambia `main`, backend compartido, SMTP/Resend, Cron, informes ni los PDF oficiales por este cierre documental.

## Auditoría de notificaciones - agregación aportada por operador (12/12/2026)

**Fuente de evidencia:** ejecución manual de SQL `SELECT` sobre `public.parking_notification_dispatch`, resultado compartido por el operador en esta conversación. No es una lectura remota realizada desde el asistente; el instante exacto de ejecución no se facilitó. No se ha modificado la base de datos ni enviado mensajes.

**Recuento de 90 registros:**
- `sent` con `provider_message_id`: **31** (en todas las filas sent de este extracto); la consulta marca los 31 como enviados en las últimas 24 horas.
- `pending` + `approved`: **48** = 22 `live/incident.closed` + 1 `live/incident.created` + 25 `reviewed_open/incident.created`.
- `pending` + `held`: **7** = 2 `live/incident.closed` + 5 `recovery/incident.created`.
- `obsolete`: **4** = 3 `live/incident.created` y 1 `reviewed_open/incident.created`.
- Cierres aceptados por Resend: **3** `live/incident.closed/sent`. Otras aceptaciones: 12 `live/incident.created`, 6 `recovery/incident.created`, 2 `reviewed_correction/incident.corrected`, 8 `reviewed_open/incident.created`.
- Histórico aceptado previo **28** permanece en **28**: 12+6+2+8. El antiguo «26 históricos pendientes» se convierte en **25 `reviewed_open` pendientes y 1 obsoleto**; no hay evidencia de un nuevo envío histórico.
- **Aplazados:** 13 `reviewed_open` pendientes + 3 cierres `live` pendientes. El mínimo `next_attempt_at` mostrado por el operador para ambos conjuntos es **2026-12-12 00:59:59.999 Europe/Madrid**. Una fecha programada de reintento no demuestra cuota recuperada ni correo entregado.

**Limitaciones importantes:** el agregado no permite distinguir los 22 `live/incident.closed` pendientes anteriores al corte automático de los posteriores a `2026-12-11T21:08:19.000Z`; no afirmar que todos estén listos para enviarse. Tampoco acredita destinatarios Para/CC, `delivered` en Resend ni ausencia de duplicados por destinatario. `sent` con ID certifica aceptación del proveedor, no entrega final. No modificar fechas de corte, aprobar retenidos, ni reintentar resultados ambiguos.

**Siguiente comprobación, solo lectura:** ejecutar la consulta de clasificación por corte de fecha y la de reutilización de IDs de proveedor incluidas más abajo. Conciliar después con los ticks de Cron y panel Resend. No enviar correos de prueba ni tocar cron/secretos.

### SQL de clasificación y duplicidad de IDs (solo lectura)

```sql
-- Consulta de SOLO LECTURA. No modifica colas ni ejecuta envios.
-- Corte automatico de eventos nuevos confirmado el 11/12.
WITH clasificados AS (
 SELECT d.origin, d.event_type, d.state, d.release_state,
        CASE
         WHEN d.release_state='held' THEN 'RETENIDO: no envio automatico'
         WHEN d.state='obsolete' THEN 'OBSOLETO: no reenviar'
         WHEN d.origin='reviewed_open' AND d.state='pending'
              AND d.release_state='approved' THEN 'HISTORICO_REVISADO_PENDIENTE'
         WHEN d.origin='live' AND d.state='pending'
              AND d.release_state='approved'
              AND d.event_type IN ('incident.created','incident.closed','request.created','request.resolved','weekly.report')
              AND d.created_at >= timestamptz '2026-12-11 21:08:19+00'
              AND d.event_at >= timestamptz '2026-12-11 21:08:19+00'
              THEN 'NUEVO_POST_CORTE_PENDIENTE'
         WHEN d.origin='live' AND d.state='pending'
              AND d.release_state='approved'
              THEN 'LIVE_ANTERIOR_O_FUERA_DEL_CORTE'
         WHEN d.state='failed' THEN 'FALLIDO: revisar conciliacion'
         ELSE 'OTRO'
        END AS clasificacion,
        (d.next_attempt_at > now()) AS aplazado
 FROM public.parking_notification_dispatch d
 WHERE d.state IN ('pending','failed','obsolete') 
)
SELECT clasificacion,origin,event_type,release_state,state,
       count(*) AS registros,
       count(*) FILTER (WHERE aplazado) AS aplazados
FROM clasificados
GROUP BY clasificacion,origin,event_type,release_state,state
ORDER BY clasificacion,origin,event_type,state;

-- Comprobacion limitada: reutilizacion de un mismo ID de proveedor
-- en mas de un dispatch. Cero filas NO demuestra entrega ni excluye
-- dos mensajes distintos para una misma persona.
SELECT provider_message_id,COUNT(*) AS apariciones
FROM public.parking_notification_dispatch
WHERE provider_message_id IS NOT NULL
GROUP BY provider_message_id HAVING COUNT(*)>1;
```

## Conciliación por corte de eventos - respuesta del operador (12/12/2026)

**Fuente:** segunda consulta SQL de solo lectura ejecutada por el operador y compartida en conversación; la hora exacta de ejecución no está indicada. Los datos se interpretan sobre el estado de la cola al momento de la consulta, no sobre Resend en tiempo real.

**Resultado `origin=live`, `release_state=approved`, corte UTC para NUEVOS `2026-12-11T21:08:19Z` aplicado simultáneamente a `created_at` y `event_at`:**

| Evento | Clasificación | Estado | Total | «aplazados» en SQL original |
|---|---|---|---:|---:|
| incident.closed | anterior/fuera del corte | pending | 19 | 0 |
| incident.closed | posterior al corte | pending | 3 | 3 |
| incident.closed | posterior al corte | sent | 3 | 3 |
| incident.created | anterior/fuera del corte | obsolete | 3 | 0 |
| incident.created | anterior/fuera del corte | pending | 1 | 0 |
| incident.created | anterior/fuera del corte | sent | 12 | 12 |

**Hallazgos y decisión:**
- Los **19 cierres antiguos pendientes** y **1 apertura antigua pendiente** no son elegibles para el circuito nuevo. No forzarlos cambiando `created_at`, `event_at`, cutoff, estados, aprobación o secretos.
- Entre los **cierres posteriores al corte**, hay **3 `sent`** (ID proveedor acreditado por consulta previa) y **3 `pending` aplazados**. La consulta demuestra aceptación por proveedor, no entrega `delivered` al buzón. No hay filas nuevas de solicitudes en esta consulta, por lo que ambos circuitos de solicitud siguen sin evidencia de prueba real.
- **Corrección de interpretación de aplazamientos:** `next_attempt_at` permanece en `2099-12-31T00:00:00Z` para estados `sent` tras reservar el envío; es deliberado porque la columna `next_attempt_at` es NOT NULL y previene reintentos. Por tanto **3 cierres y 12 aperturas `sent` NO son reintentos pendientes** aunque `next_attempt_at > now()`. Para contar aplazados usar `state='pending' AND next_attempt_at>now()`.
- La devolución previa de una fecha de reintento `2026-12-12 00:59:59.999` Madrid no demuestra renovación real de cuota ni éxito de Cron. Falta comparar ejecución Cron posterior, cuota GET /usage, estado actual de tres cierres `pending` y 25 históricos `reviewed_open/pending`.
- **Ninguna intervención remota autorizada:** clasificación documental, no se enviaron correos ni se cambiaron colas, frontend, SQL, Edge, Cron, secretos, PRO o informe semanal.

### SQL siguiente: tres cierres posteriores al corte (solo lectura)

```sql
SELECT d.id AS dispatch_id,
       d.state, d.release_state, d.attempts,
       d.event_at AT TIME ZONE 'Europe/Madrid' AS fecha_evento_madrid,
       d.next_attempt_at AT TIME ZONE 'Europe/Madrid' AS proximo_intento_madrid,
       (d.next_attempt_at <= now()) AS reintento_ya_vencido,
       d.last_error,
       (d.provider_message_id IS NOT NULL) AS tiene_id_resend
FROM public.parking_notification_dispatch d
WHERE d.origin='live' AND d.event_type='incident.closed'
  AND d.release_state='approved' AND d.state='pending'
  AND d.created_at>=TIMESTAMPTZ '2026-12-11 21:08:19+00'
  AND d.event_at>=TIMESTAMPTZ '2026-12-11 21:08:19+00'
ORDER BY d.next_attempt_at,d.id;
```

**Mantenimiento:** este nuevo corte documental prevalece sobre fotografias anteriores del mismo archivo. No reabrir Q-01; PRO #125 sigue separado.

## Seguimiento de tres cierres automáticos aplazados — datos del operador (12/12/2026)

**Fuente de evidencia:** consulta de solo lectura ejecutada por el operador en Supabase SQL Editor y compartida en conversación; la hora exacta de ejecución no se facilitó. Estado en ese momento:

| dispatch_id | state | attempts | next_attempt_at (Madrid) | last_error | provider_message_id |
|---|---|---:|---|---|---|
| `4bb709b5-5658-4225-a9a0-61c848773f91` | pending | 0 | 2026-12-12 00:59:59.999 | NULL | NULL |
| `b156bd95-10b0-4a81-bcec-aa114bc3b260` | pending | 0 | 2026-12-12 00:59:59.999 | NULL | NULL |
| `f3fd416b-24c3-472d-a5d4-78001ed0f0e0` | pending | 0 | 2026-12-12 00:59:59.999 | NULL | NULL |

El SQL de la consulta marcó los tres como `Aplazado`. Esto indica que, **en el momento de la consulta**, `next_attempt_at > now()`. `attempts=0`, `last_error=NULL` e ID Resend ausente son compatibles con aplazamiento **antes de enviar**, como hace el guard de cuota. No se puede determinar la razón exacta sin `GET /usage`/logs. El vencimiento registrado coincide con 00:00 UTC = 01:00 hora peninsular; pasada esa fecha el Cron (cada 15 minutos según la última evidencia) puede volver a seleccionarlos **solo si** cuota diaria y mensual, gates, condición del expediente y cola siguen correctos. No implica entrega o envío garantizado.

**Verificación posterior, solo lectura:** volver a ejecutar SQL de estado por estos IDs, revisar cambios a `sent` con `provider_message_id` y contrastar Cron y Resend `delivered`. No forzar `next_attempt_at`, liberar filas `held`, alterar cutoffs o repetir mensajes.

**Estado de release documental:** PR #143 fusionado en PRE; CI `48896000784` success y Pages `48896925122` success. Esta observación es posterior a #143 y debe mantenerse como seguimiento documental independiente; sin cambios de backend, mail, PRO o usuarios reales.

## Inventario funcional PRE → PRO verificado — 12/12/2026

La comparación de código con refs `main@20a1be955b921c59cc87b4e3b90bc28abe9e2cbe` y `supabase-poc@14c24524fdce9fabdb0cc79815e9e671638a7f13` identifica brechas de frontend concretas (intercambio guiado por vivienda, mantenimiento ROOT, último QR/última búsqueda, integridad evidencias, manual HTML y diagnóstico mail ROOT). PRO ya incluye escáner/Control con blobs idénticos, Excel descargable actual y enlace PDF autenticado.

**Bloqueo alto para R-01:** main contiene generación y subida automática del PDF oficial desde cierre, pero PRE suprimió la subida al cerrar y el preparador del servidor estaba deshabilitado según último reporte. Requiere diseñar la integración sin perder el PDF oficial; no presupone que los cierres de PRE funcionen si PDF no está preparado. Diferenciar backend compartido ya desplegado de código de Edge versionado en git. Detalle y plan sin efectos: [`docs/releases/GAP_PRE_PRO_2026-12-12.md`](releases/GAP_PRE_PRO_2026-12-12.md). No se ha modificado la aplicación ni PRO.
