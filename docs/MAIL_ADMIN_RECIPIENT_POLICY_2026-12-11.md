# Política operativa de destinatarios y continuidad de envíos — 11/12/2026

**Proyecto:** QR Parking Comunidad / Urbanización Flores de Riviera · **Repositorio:** `floresderiviera/parking-comunidad`  
**Rama de integración:** `supabase-poc` (PRE). **Producción pública:** `main` (PRO). **Backend compartido en ambos:** `tefnzjvylcvffnorgzls`.  
**Estado de este documento:** decisión del operador confirmada y cambio de código propuesto; **no acredita por sí mismo merge, deploy, cambios de secretos o envío**. Para decisiones de liberación, contrastar versión de Edge, estado remoto y cuota de Resend.

## 1. Decisión expresa — 11 de diciembre de 2026

El operador ha elegido como **único buzón administrativo receptor de avisos operativos**:

`info@serviciosintegralescymagest.com`

Se mantiene la **titularidad y los roles ADMIN** de los otros dos administradores activos en Supabase y todos sus permisos de la aplicación; **no reciben copia de las notificaciones** (ni en Para ni en CC). No editar `community_members`, `profiles`, `roles` ni credenciales para aplicar esta decisión. No se modificarán las cinco plantillas originales de Resend.

Los propietarios siguen siendo destinatarios **solo cuando el propietario histórico del evento se confirma activo y autorizado**, sin inferirlo desde cambios de vivienda/vehículo posteriores. Si no hay propietario histórico contactable, el correo se dirige únicamente a Administración.

| Evento | Para | CC | Condiciones |
|---|---|---|---|
| `incident.created` | Propietario histórico activo, si existe; si no, Administración | Solo Administración si el destinatario es un propietario diferente | Solo creación elegible, foto original y coherencia de identidad |
| `incident.corrected` | Igual que apertura | Igual | Solo corrección explícita de aviso obsoleto no enviado |
| `incident.closed` | Propietario histórico activo, si existe; si no, Administración | Solo Administración si procede | PDF oficial por enlace autenticado; no por adjunto |
| `request.created` | Propietario histórico activo, si existe; si no, Administración | Solo Administración si procede | Vivienda y matrícula según contrato de solicitud |
| `request.resolved` | Propietario histórico activo, si existe; si no, Administración | Solo Administración si procede | Resultado aprobado/rechazado |
| `weekly.report` | Administración exclusivamente | Ninguno | XLSX semanal, opt-in específico |

**Desduplicación:** si Para ya es exactamente el buzón de Administración normalizado, CC estará vacío. Nunca incluir a los otros dos administradores. El asunto, el contenido, los alias de las cinco plantillas y los enlaces a PRO no cambian.

## 2. Contrato técnico, privacidad y fallo seguro

Archivos afectados por el cambio propuesto:
- `supabase/functions/parking-notifications/grouped-mail.ts`: el resolvedor selecciona **una sola dirección administrativa**, exige miembro ADMIN activo de la comunidad y perfil activo; nunca sustituye por otro administrador si el designado falla. El correo al propietario usa CC de la administración designada; el informe semanal es admin-only.
- `supabase/functions/parking-notifications/grouped-dispatch-worker.ts`: propaga la dirección configurada para la resolución de destinatarios y la identidad visible del incidente.
- `supabase/functions/parking-notifications/index.ts`: lee `PARKING_GROUPED_ADMIN_EMAIL` en la Edge Function y la inyecta al worker; **no** se configura una dirección por defecto en código.
- `tools/preprod-tests/grouped-mail-contract.test.mjs`: prueba propietario Para, único administrador CC, no propietario, propietario == admin, validación de ADMIN activo, miembros de otras comunidades, cierre/solicitudes/semanal.
- `tools/preprod-tests/grouped-reviewed-correction-release.test.mjs`, `tools/preprod-tests/grouped-delivery-persistence.test.mjs` y `tools/preprod-tests/incident-event-pdf.test.mjs`: adaptan las pruebas de corrección, persistencia y flujo real de correo (incluida la CC única), evitando expectativas obsoletas de tres ADMIN.

**Secret de despliegue:** `PARKING_GROUPED_ADMIN_EMAIL` = dirección confirmada arriba. Configurarlo **solo** en el proyecto remoto correcto, con kill switch activo. El nombre del secreto puede constar en GitHub; **no subir volcados de secretos, API keys, direcciones privadas de propietarios ni los buzones personales de los otros administradores**. La dirección empresarial de administración se documenta aquí por decisión expresa.

El flujo debe fallar sin enviar cuando falte el secreto, la dirección sea inválida, el ADMIN correspondiente no pertenezca a la comunidad, la membresía no sea `Activo`, el perfil no sea `Activo` o carezca de rol `ADMIN`. El resto de ADMIN no se utiliza como fallback silencioso. Se mantienen los guards de coherencia de incidencia, evidencia original, PDF, cutoff de fechas, selección exacta por ID, origen, estado y no reintento ambiguo.

La asignación de destinatarios se hace en tiempo de envío; por tanto la cuota y distribución dependen del roster y propietarios **vigentes al procesar**, no solo de la foto histórica.

## 3. Evidencias operativas previas a este cambio (no repetir)

A las ~19:29 hora peninsular del **11/12/2026**, según consultas SQL y capturas del operador:

| Origen | `sent` con ID de Resend | Pendiente aprobado | Notas |
|---|---:|---:|---|
| `live` | 12 | 0 | Los 10 primeros se conciliaron desde CSV Resend y se actualizaron a `sent` sin reenvío; los 2 restantes se entregaron en una ejecución posterior. |
| `recovery` | 6 | 0 | Otros 5 eventos `recovery` de casos cerrados siguen excluidos; no contarlos como backlog enviable. |
| `reviewed_correction` | 2 | 0 | HM269WD y 9153LZW; los originales `live` quedaron `obsolete`. |
| `reviewed_open` | 0 | **34** | Incidencias históricas todavía abiertas, con foto presente; aprobadas individualmente. |
| **Total autorizado original** | **20** | **34** | **54 avisos**, solo si cada incidencia sigue abierta y elegible. |

El operador recibió el primer lote pese a `GROUPED sent=0 failed=10`; causa: actualización de `next_attempt_at=NULL` a columna NOT NULL tras Resend. **PR #131** corrige el worker; se fusionó en `supabase-poc`, commit `0f481c3f9bdecb634e4d1f66d288dda9072f5670`, CI frontend/base de datos verde; el operador desplegó la función corregida y comprobó 10/10 reconciliados, 6 `recovery`, 2 `live` y 2 correcciones enviados correctamente. **No repetir los 20**, ni restaurar errores antiguos. `sent` con ID del proveedor certifica aceptación; `delivered` requiere evidencia adicional Resend.

**Estado de seguridad tras seleccionar el primer grupo histórico de 10:** el operador ejecutó un `supabase secrets set` que dejó `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_GROUPED_NEW_EVENTS_ENABLED=false`, `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=false`, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=true`, origen `reviewed_open` y allowlist de 10 históricos. **No se ha mostrado ejecución de este lote histórico**. La selección por IDs permanece configurada, pero está bloqueada por los tres interruptores. Antes de cualquier nuevo envío, reconsultar que los 34 sigan pendientes y no hayan ocurrido cambios externos.

## 4. Cuota Resend Free — evidencia de pantalla

Cuenta `Free` transaccional. En la pantalla del 11/12/2026 ~19:29 (Madrid): **82/100 destinatarios diarios**, **91/3000 mensuales**, **18 plazas restantes ese día**. Un mensaje con un destinatario en Para y tres en CC consume **cuatro destinatarios**, sujeto a la cuota del proveedor.

Para las **34 históricas**, según última clasificación: **19** con propietario contactable y **15** sin propietario. Estimación de volumen para recuperar el mismo conjunto, antes de cambios de roster:

| Política | Cálculo | Destinatarios estimados |
|---|---|---:|
| Anterior, los 3 ADMIN por incidencia | 34×3 + 19×1 | **121** |
| Nueva, 1 ADMIN por incidencia | 34×1 + 19×1 | **53** |
| Ahorro estimado | 121 − 53 | **68 (≈56 %)** |

Con **18** destinatarios restantes, no habilitar a ciegas 10 históricos: pueden requerir hasta 20 entregas con la política nueva. Antes de cada lote, comprobar consumo **actual** de Resend, destinatarios efectivos en cada caso, total esperado incluyendo CC, y reservar margen para tráfico normal. La cuota Free no es una cola automática de reintentos: **no provocar errores por `429`**. El límite se renueva según la cuenta del proveedor, no se debe asumir una hora local concreta.

## 5. Release del nuevo enrutado: secuencia sin envíos

1. Crear PR hacia `supabase-poc` con los cambios de enrutado, sus pruebas y este documento. Obtener CI verde y revisión. **No** desplegar desde una rama de feature sin fusionar.
2. Mantener `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false` y `PARKING_GROUPED_NEW_EVENTS_ENABLED=false`. Confirmar remoto `tefnzjvylcvffnorgzls` y no ejecutar `db push` ni `migration repair`.
3. Configurar el nuevo secreto `PARKING_GROUPED_ADMIN_EMAIL` con el buzón empresarial autorizado. No usarlo para alterar miembros, perfiles ni roles. El despliegue es *fail-closed* si el secreto no existe.
4. Fusionado y con CI verde, desplegar **solo** `parking-notifications` a ese proyecto con los interruptores desactivados; comprobar versión posterior a la última validada mediante `supabase functions list --project-ref tefnzjvylcvffnorgzls`.
5. **Verificación remota de solo lectura**: confirmar que la dirección designada corresponde a un único ADMIN con membresía y perfil activos; comprobar que Para/CC para un caso con propietario, otro sin propietario y un informe semanal arrojan únicamente el buzón designado. Nunca utilizar direcciones personales reales en pruebas de red.
6. Antes de enviar el próximo lote de 34, comprobar cada evento elegible (estado `pending`, `approved`, `attempts=0`, imagen, propietario vigente/contactable, sin evento `sent` anterior y sin merge/cierre). Confirmar la cuota disponible y autorizar **IDs exactos**, manteniendo futuras aperturas y semanal desactivados.
7. Tras cada lote, comprobar `sent`, `provider_message_id`, Resend y no reintentar `sending/failed` ambiguos. Reaplicar kill switch antes de seleccionar IDs distintos. Después de la recuperación, retirar/dejar deshabilitada la selección `reviewed_open`.
8. **Activaciones separadas**: (a) nuevos eventos automáticos `incident.created`, `incident.closed`, `request.created` y `request.resolved` con cutoff futuro explícito; (b) informe `weekly.report` con XLSX y su opt-in propio. Probar cada circuito y ajustar al uso del plan Free. No confundir código integrado en PRE con frontend PRO publicado.

### Configuración del nuevo buzón (solo después de verificar kill switch)

```bash
supabase secrets set \
  PARKING_GROUPED_ADMIN_EMAIL="info@serviciosintegralescymagest.com" \
  --remote=tefnzjvylcvffnorgzls
```

**El comando anterior no envía mensajes**, pero es un cambio remoto de configuración y no debe ejecutarse hasta dejar el kill switch confirmado. Los otros secretos de gate no deben activarse como efecto colateral del despliegue.

## 6. Rollback y trazabilidad

- **Rollback inmediato de envíos**: reactivar `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=false`; revisar resultados de la última ejecución antes de reintentar cualquier ID.
- **No restablecer** estados `sent`, intentos ni IDs de proveedor, no reenviar los 20 ya procesados. Nunca enviar notificaciones de incidencias ya cerradas/fusionadas u obsoletas.
- Si falta buzón ADMIN activo, **fallar sin enviar**, no habilitar el resto de ADMIN como destinatarios temporales.
- No modificar las cinco plantillas Resend ni su diseño original, no poner datos privados de CSV o propietarios en repositorio público, no tocar manuales PDF/QR ni la migración documental `20261209183000` aún no aplicada.
- Mantener actualizados al cierre: `docs/ESTADO_OPERATIVO_2026-12-11.md`, `docs/PLAN_CIERRE_PENDIENTES_2026-12-11.md` y esta política; aportar evidencia de commit, checks CI, función remota, lotes y cuota actual. Cualquier estado por fecha en documentos anteriores queda subordinado a la evidencia posterior.

## 7. Implementación en GitHub: PR #132

**PR:** https://github.com/floresderiviera/parking-comunidad/pull/132 · rama `feat/single-admin-operational-notification-recipient` → `supabase-poc`.

- Se incluyeron el resolvedor único, propagación del secreto, regresiones y los cuatro archivos de documentación operativa.
- **Primera ejecución CI:** `frontend` falló porque el test offline `tools/preprod-tests/incident-event-pdf.test.mjs` seguía construyendo el worker **sin** el nuevo buzón designado y esperando dos ADMIN en CC. **Se corrigió ese test en el mismo PR**; no se relajó la validación del destinatario en producción.
- Revalidar y registrar en el PR el CI final (frontend, base de datos, preview). **No confundir el estado del primer CI con el de la ejecución final.**
- Este documento queda como referencia de continuidad; no afirmar producción habilitada sin evidencias remotas posteriores.

- **Segunda revisión CI (commit `838597c`):** el estado `parking-npm-test` indicó fallo de `candidate list and preview are read-only and preserve real To/CC`, en la prueba `admin-email-test.test.mjs`: la previsualización ROOT todavía llamaba al resolvedor sin el nuevo ADMIN designado. La adaptación del test de `incident-event-pdf` por sí sola no era suficiente.
- **Corrección adicional en el mismo PR:** `admin-mail-test.ts` recibe explícitamente la dirección designada tanto para la vista previa real como para la prueba one-shot, y usa `admin@example.invalid` únicamente en previsualizaciones sintéticas sin destinatarios reales. `index.ts` suministra la configuración `PARKING_GROUPED_ADMIN_EMAIL`; `admin-email-test.test.mjs` configura el secreto sintético y espera una sola CC ADMIN. Nunca elegir el correo de prueba ROOT como ADMIN operativo por defecto: son parámetros separados.
- Tras el commit de esta corrección, **revalidar el CI completo** y registrar el SHA final. Ningún cambio en BD, secretos ni envíos se produce con este PR.


## 8. Resultado del primer lote bajo política de un solo ADMIN (11/12/2026)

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
