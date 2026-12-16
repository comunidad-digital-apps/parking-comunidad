# Entrega 1 — Mail Release & PRE Validation

Base: `supabase-poc@b20f71b` (#113). Estado: candidato; no merge, no deploy Edge, no envío.

Incluye contrato `mail-release-e1-v1`, diff de variables de cinco aliases y preview read-only de los cuatro correos operativos. Las solicitudes reutilizan resolutor y `makeGroupedEmail` reales pero nunca habilitan SEND. Weekly permanece intacto.

Fuera de alcance: SQL/migraciones, Cron, secretos, publicación Resend, recovery, datos reales, editor/unificador ROOT y envíos.


## Criterios de RC
- Frontend rechaza una Edge anterior al contrato `mail-release-e1-v1`.
- Preflight muestra variables faltantes y sobrantes por alias.
- `request.created` y `request.resolved` se previsualizan con contrato real, sin habilitar SEND.
- La resolución de solicitud expone CREATED_AT, RESOLVED_AT y RESULT.
- Los textos de solicitud no presentan la advertencia histórica específica de incidencias.

- Cada preview exige también `mail-release-e1-v1`; una Edge v70/#112 queda bloqueada aunque devuelva variables con forma válida.


## Estado CI del PR #114

- Primera ejecución: database y preview-only correctos; frontend falló en `npm test`.
- Causa aislada: una aserción de regresión seguía buscando `incident.state==='Abierta'` después del refactor compartido a `caseRow.state==='Abierta'`.
- Corregido sin cambios de runtime en el commit posterior a `1bbfa23`.
- Continúan prohibidos merge, deploy Edge, SQL, Cron, secrets, publicación Resend y envíos hasta validación completa.


## Estado confirmado — PR #114 CI verde

PR #114 permanece **Draft**, base `supabase-poc@b20f71b`, rama `feat/mail-release-pre-validation-e1-rc3`. En HEAD `37a7d925a08ecf95c1eb0f2d0343ff802dd2d9d3` se confirmó:

- workflow `Parking housing and notifications - isolated validation`: **SUCCESS**;
- job frontend: npm test, i18n, local gate, build frontend, Vite y Deno check: **SUCCESS**;
- job database: Supabase aislado + migraciones/RLS: **SUCCESS**;
- workflow `Apps Script notification templates offline`: **SUCCESS**.

Durante la estabilización se corrigieron únicamente: fixtures/regresiones del nuevo contrato E1, cuatro residuos i18n de la UI, estrechamiento de tipos de `dwellingSource` y tipado estricto de variables JSON de Resend. No se ejecutó SQL remoto, no se desplegó Edge, no se publicó Resend, no se tocó Cron/secrets/colas y no se envió ningún correo.

La Edge remota previamente descargada sigue acreditada como anterior a #113/E1 (v70/#112 con coletilla histórica). El siguiente gate continúa siendo merge autorizado por separado y, después, deploy Edge autorizado por separado con envíos bloqueados.


## Hallazgo PRE posterior al deploy Edge v71

Validación visual real tras fusionar #114 y desplegar `parking-notifications` v71:

- `0GCHRIS` (cierre): `DWELLING=Bloque 7, Ático A` y PDF oficial disponible.
- `8638GVT` (cierre): `DWELLING=Bloque 7, 1 A` y PDF oficial disponible.
- El contrato Edge `mail-release-e1-v1` responde correctamente.
- El preflight de Resend recibe `HTTP 401` al consultar metadatos de los cinco aliases.
- La pantalla detecta además modo operativo no seguro porque `PARKING_TEST_MAIL_ENABLED=true`.

Resend distingue claves Full access y Sending access; la lectura de recursos requiere una credencial con permisos de lectura. Para no ampliar privilegios de la clave operativa de envío, esta corrección usa un secreto separado `RESEND_PREFLIGHT_API_KEY` exclusivamente en `operational-preflight`, que sigue realizando solo cinco GET y nunca envía. `RESEND_API_KEY` continúa reservado para transporte operativo. No se modifica ningún secreto en este PR.

Para cerrar Entrega 1 todavía se requiere: CI verde, merge/deploy de esta corrección, configurar `RESEND_PREFLIGHT_API_KEY` de forma autorizada, dejar `PARKING_TEST_MAIL_ENABLED=false`, repetir preflight 5/5 y validar previews request.created/request.resolved. Correos automáticos continúan bloqueados.


## Alcance ampliado del mismo Entregable 1 — ROOT incident maintenance

Por decisión de producto, el cierre de Entrega 1 incorpora en el mismo PR #115 el editor/unificador ROOT de incidencias. No constituye una Entrega 2.

### Contrato funcional ROOT
- Visible y ejecutable solo con `profiles.is_root=true`; ADMIN no lo ve y el router/RPC vuelven a verificar ROOT.
- Preview obligatoria y read-only con fingerprint; apply rechazado si los datos cambian entre preview y confirmación.
- Edición acotada a matrícula observada/infracción/autorizada/relacionada, tipo, situación, causa, descripción y prioridad.
- No permite editar estado, fechas, vivienda, vehículo, propietario, cierre ni puntos de compliance.
- Merge no destructivo: la secundaria permanece almacenada y auditada con `merged_into_incident_id`; no se borra.
- La ocurrencia original de la secundaria pasa a un seguimiento sintético del expediente principal; sus seguimientos existentes se reubican conservando timestamps.
- Fotos/objetos Storage no se copian ni borran; se conserva su procedencia en metadata y asociación por seguimiento.
- PDF/snapshots ya sellados y notificaciones ya enviadas no se reescriben.
- Dispatches/outbox secundarios pendientes o fallidos pasan a `obsolete`; los enviados permanecen intactos.
- Incidencias absorbidas dejan de aparecer en listas, propietario, búsqueda, dashboard derivado, informes semanales y lane de preview de correo.
- Si el merge generaría dos seguimientos del mismo expediente en el mismo día Madrid, falla antes de escribir.
- Si existe una notificación en estado `sending`, el merge se bloquea para conciliación manual.

### Caso guía de validación futura
- Principal: 09/12/2026 20:14, matrícula original errónea `NH269WD`, corrección esperada `HM269WD`.
- Secundaria: 10/12/2026 10:17, `HM269WD`.
- Resultado esperado tras autorización específica de ejecución real: un expediente activo, dos intentos, ambas fechas/fotos preservadas y auditoría ROOT completa.

### Estado de seguridad
La migración `20261210204000_root_incident_maintenance.sql` está versionada y cubierta por pgTAP/local CI, pero **NO está aplicada en Supabase remoto**. Ninguna incidencia real se ha editado o unificado. El caso guía no debe ejecutarse hasta autorización expresa posterior al merge y al despliegue controlado.


### QA ROOT — estabilización pgTAP

El último fallo aislado antes de esta revisión era únicamente sintaxis del test pgTAP de traza ROOT duplicada (`$select ... $` en lugar de `$$select ... $$`). La migración/runtime no fue ejecutada remotamente. Tras corregir el delimitador, se fuerza una nueva validación completa del mismo PR #115 antes de cualquier merge.


## Estado confirmado — PR #115 CI verde (correo + ROOT)

HEAD validado: `c9b6b4ff79d8c929b2c28bcd1b14d91f5c43b014`.

Validación GitHub:
- frontend completo: **SUCCESS**;
- npm test, i18n, local gate, builds y Deno: **SUCCESS**;
- database aislada, migraciones, RLS y pgTAP: **SUCCESS**;
- templates offline: **SUCCESS**.

El mismo PR #115 contiene el cierre de preflight Resend y el editor/unificador ROOT no destructivo. La migración ROOT continúa **solo versionada**: no se aplicó en Supabase remoto y no se modificó ninguna incidencia real.

Estado remoto que no cambia por este CI:
- Edge `parking-notifications`: v71, desplegada previamente desde #114;
- preflight Resend real: pendiente de credencial separada `RESEND_PREFLIGHT_API_KEY`;
- `PARKING_TEST_MAIL_ENABLED`: pendiente de volver a `false`;
- no se publicó ninguna plantilla Resend;
- no se activó Cron, recovery ni envío automático;
- caso NH269WD/HM269WD no ejecutado.

## Estado vigente 11/12/2026 — posterior al rollout #115

**Esta sección sustituye las conclusiones de estado histórico anteriores, sin borrar el registro de decisiones.** Ver [continuidad 11/12](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md). PR #115 fusionado en `supabase-poc@957913e`, CI y Pages PRE correctos. Operador confirmó migración ROOT `20261210204000` **APLICADA** en Supabase compartido PRE/PRO (5 columnas, RPC y trigger) y documental `20261209183000` **NO aplicada**. Edge `parking-notifications` v74 ACTIVE; preflight Resend 5/5 aliases publicados, variables y remitentes correctos, sin acreditar HTML/CID/enlaces ni entrega. Gates `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_TEST_MAIL_ENABLED=false`; Cron inactivo según última consulta. Cola observada: 33 live pending y 11 recovery held; no enviar ni liberar. ADMIN sin editor ROOT y ROOT con editor visible según operador; ninguna unificación real ejecutada. Sin solicitudes reales para previews de creación/resolución: CI sintético OK, E2E diferido. La credencial Resend de preflight tiene privilegios Full access y revocación futura sujeta a aprobación. **No equivale a corte productivo Sheet→Supabase:** staging/JIT se validaron históricamente, pero el cutover queda bloqueado según [MIGRATION_STATUS de la raíz](../MIGRATION_STATUS.md). `tools/sheet-import` ejecuta dry-run por defecto y exige credenciales y checksum XLSX para APPLY.
