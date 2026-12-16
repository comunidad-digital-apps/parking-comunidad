# Circuito automático de nuevos correos agrupados — 11/12/2026

**Solo código candidato. No hay merge, deploy Edge, modificación de secretos/SQL/Cron, ni correos enviados por este cambio.**

## Dos modos excluyentes
- **Manual existente** (por defecto): `PARKING_GROUPED_ALLOWED_DISPATCH_IDS` sigue controlando los UUID seleccionados para release manual; no se amplía esa selección.
- **Automático nuevos eventos** (nuevo, desactivado): requiere `PARKING_GROUPED_NEW_EVENTS_ENABLED=true` y `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE` como fecha UTC ISO estricta `YYYY-MM-DDTHH:mm:ss.sssZ`, **posterior** a `PARKING_OUTBOX_SEND_NOT_BEFORE`. Si falta o es inválida, el worker devuelve `NEW_EVENTS_CUTOFF_NOT_CONFIGURED` sin consultar la cola.

## Seguridad de selección automática
Solo dispatches con `origin=live`, `release_state=approved`, `state=pending`, `created_at>=nuevo_corte` **y** `event_at>=nuevo_corte`. Se mantiene el corte histórico general, la comprobación de caso y snapshot actual de PR #121, destinatarios/CC autorizados, evidencia privada y respuesta incierta retenida para conciliación. La selección no incluye `recovery`, `held`, `failed`, `sending` ni eventos previos aunque hayan sido insertados tardíamente.

Tipos nuevos automáticos incluidos: `incident.created`, `incident.closed`, `request.created` y `request.resolved`. El Weekly queda fuera inicialmente: para incluir `weekly.report` se necesita **otra** opción `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=true`, además del corte y los gates generales. No significa que los informes históricos se liberen.

Los otros controles siguen obligatorios: `OPERATIONAL_EMAILS_DISABLED=false`, `PARKING_GROUPED_EMAIL_ENABLED=true`, `PARKING_EMAIL_DRY_RUN=false` y ejecución de Cron con secreto; **todos permanecen cerrados** hasta autorizaciones independientes. `PARKING_TEST_MAIL_ENABLED=false` se mantiene aparte de los envíos operativos y no desbloquea el worker.

## Plan de activación futuro (NO ejecutar ahora)
1. Verificar CI completo, despliegue Edge con envíos OFF, cron inactivo, preflight ROOT, plantillas/links/identidades.
2. Acordar un **nuevo** corte UTC posterior a los dispatches existentes, comprobar por SQL en solo lectura el conjunto alcanzable y documentar el número de nuevos eventos. No inventar el corte.
3. Configurar modo automático y corte, con dry-run ON, kill switch ON, Cron OFF. Comprobar `operational-preflight`, que muestra `newEventsEnabled`, `newEventsCutoff` y `weeklyAutoEnabled`.
4. Solicitar aprobación separada para gates de entrega, horario de Cron y eventual habilitación. No liberar lote antiguo o recovery ni habilitar weekly por defecto.
5. Validar las primeras notificaciones efectivamente recibidas y tener procedimiento de rollback inmediato (kill switch true y Cron inactivo).

## Tests
`node --test tools/preprod-tests/grouped-new-events-release.test.mjs`: selección dry-run, corte, doble fecha, estados, recovery, modo manual, weekly y cero writes. Los tests previos del worker y #121 también deben pasar. Las pruebas offline no sustituyen un E2E real con usuarios/destinatarios.

**No aplicar migraciones SQL, ni cambiar el proyecto de migración Sheet→Supabase.**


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


## Confirmación explícita de destinatarios para los cuatro eventos (11/12/2026)

**Decisión reiterada del operador:** las solicitudes y las incidencias tienen **idéntica política de destinatarios** en su creación y en su resolución/cierre. Un solo buzón administrativo, `info@serviciosintegralescymagest.com`; los otros dos usuarios ADMIN conservan sus permisos en la aplicación, pero nunca aparecen en Para/CC de correos operativos.

| Evento | Para, si hay propietario histórico responsable contactable | CC | Si no hay propietario contactable |
|---|---|---|---|
| `incident.created` | Propietario del evento | Administración única | Administración única en Para, sin CC |
| `incident.closed` | Propietario del evento | Administración única | Administración única en Para, sin CC |
| `request.created` | Propietario responsable registrado al crear la solicitud | Administración única | Administración única en Para, sin CC |
| `request.resolved` (aprobada o rechazada) | Propietario responsable de la solicitud, según snapshot histórico | Administración única | Administración única en Para, sin CC |

Si la dirección del propietario coincide con Administración, enviar una sola vez (sin CC duplicado). Para solicitudes, incluir matrícula, vivienda, fecha/hora y resultado cuando corresponda, manteniendo las plantillas existentes. Esta regla ya está centralizada en `supabase/functions/parking-notifications/grouped-mail.ts` mediante `resolveGroupedRecipients`, reutilizado por `makeGroupedEmail` para los cuatro tipos. **No se precisa un cambio funcional adicional de destinatarios.**

**Precaución operativa:** los 15 registros anteriores de solicitudes están en `parking_notification_outbox` (cola legacy), no son 15 eventos nuevos ni deben liberarse por activar la nueva cola. La ausencia actual de filas `request.*` agrupadas requiere verificar la antigüedad de las dos solicitudes y el trigger `parking_grouped_request_events` antes de activar la automatización futura. El circuito de recuperación histórica de aperturas continúa separado.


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

**Criterio para `incident.closed`:** el enlace `PDF_URL` con `viewPdf=1` ya fue probado en PRO para un cierre real. Falta asegurar que el worker no bloquee cierres validos por discrepancia entre su comprobacion previa de Storage y la forma en que el generador existente deja disponible el PDF. No sustituir el enlace por un adjunto ni eliminar la autenticacion en PRO. Si para algun cierre real el PDF aun no existe, el correo debe quedar retenido de forma segura, nunca enlazar un archivo inexistente.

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
