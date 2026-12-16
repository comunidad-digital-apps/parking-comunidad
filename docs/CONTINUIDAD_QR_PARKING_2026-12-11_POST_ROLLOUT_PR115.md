> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# CONTINUIDAD — QR Parking Comunidad / Urbanización Flores de Riviera

**Corte:** 11 de diciembre de 2026 (Europe/Madrid).  
**Estado:** Entrega 1 / PR #115 **desplegada técnicamente y validada en sus controles disponibles**, con pruebas funcionales diferidas y sin activación de correos.  
**Propósito:** continuar desde el estado real, sin rehacer funcionalidades, repetir auditorías superadas ni ejecutar cambios operativos por inferencia.  
**Ámbito:** documento de continuidad versionado en GitHub. Las secciones anteriores de otros documentos conservan su valor histórico.

> **Regla principal:** distinguir siempre (a) código fusionado, (b) Pages publicado, (c) migración PostgreSQL aplicada, (d) Edge Function desplegada, (e) secretos/flags efectivamente configurados, (f) funcionamiento validado y (g) autorización de envío. Ninguno implica automáticamente el siguiente.

## 1. Identificadores y referencias

| Elemento | Valor / observación |
|---|---|
| Repositorio | `floresderiviera/parking-comunidad` |
| Rama PRE/frontend | `supabase-poc` |
| HEAD PRE confirmado en GitHub y en copia local | `957913e3694fce18f392155a9da208d8e87e5d23` |
| PR de cierre de Entrega 1 | [#115, fusionado](https://github.com/floresderiviera/parking-comunidad/pull/115) el 10/12/2026 a las 20:18:59 UTC |
| Pages PRE | [Workflow de despliegue, success](https://github.com/floresderiviera/parking-comunidad/actions/runs/48638497379) para `957913e` |
| Validación de #115 | [Workflow CI, success](https://github.com/floresderiviera/parking-comunidad/actions/runs/48637868967); tests frontend/Deno/DB aislada/pgTAP y plantillas offline superados |
| Proyecto Supabase compartido PRE/PRO | `tefnzjvylcvffnorgzls` — **mismo backend para PRE y PRO** |
| Frontend PRE | `https://floresderiviera.github.io/parking-comunidad/preproduccion/` |
| Copia local usada | `parking-comunidad-release-check-clean`, rama `supabase-poc`, actualizada por fast-forward hasta `957913e` |
| Edge de notificaciones | `parking-notifications` **v74 ACTIVE**, captura del listado de Supabase con `updated_at` 11/12/2026 07:38 UTC |

**Fuente de evidencia:** GitHub fue consultado directamente para PR/HEAD/código y workflow; SQL Editor, CLI y PRE fueron verificados por el operador y compartidos mediante resultados/capturas. **No hay acceso propio a la sesión live de Supabase desde este documento.** No extrapolar que los estados permanezcan idénticos en el futuro.

## 2. Matriz de estado consolidada al corte

| Capa / control | Estado al corte | Evidencia y límite |
|---|---|---|
| PR #115 en GitHub | **Fusionado** | Merge commit `957913e`; no abrir otro PR para implementar de nuevo ROOT/preflight |
| Pages PRE | **Publicado** | Workflow éxito del SHA del merge; no es prueba de Edge |
| Migración ROOT `20261210204000_root_incident_maintenance.sql` | **Aplicada** | CLI `db push` aislado confirmó una sola migración; SQL Editor posterior confirmó registro, columnas, RPC y trigger |
| Migración documental `20261209183000_official_document_event_seal.sql` | **NO aplicada** | SQL Editor: versión no registrada. Excluida expresamente de la instalación ROOT |
| Edge `parking-notifications` del PR #115 | **Desplegada como v74 ACTIVE** | Captura de CLI tras deploy desde HEAD correcto; no asumir v72 por incremento secuencial |
| `RESEND_PREFLIGHT_API_KEY` | **Configurada según operador; funcionalmente acreditada** | Tras desplegar v74, PRE devolvió preflight 5/5 sin HTTP 401. **No copiar ni exponer el valor** |
| `RESEND_API_KEY` (envío) | **Sin cambios autorizados en este rollout** | No confundir con clave de preflight |
| Preflight 5 plantillas | **5/5 correctas** | Publicación, variables y remitente; **no** valida paridad visual del HTML, CID, enlaces o recepción |
| Gates de correo | **Bloqueados** | PRE confirmó los cuatro valores seguros tras desplegar v74 |
| Cron notificaciones | **Inactivo en última consulta SQL** | `cron.job` ID 1 `active=false`; comprobar de nuevo antes de cualquier intervención futura |
| Acceso ADMIN/ROOT en interfaz | **Comprobado por operador** | ADMIN sin acciones ROOT; ROOT con editor visible. No equivale a un `apply` de negocio probado en remoto |
| Vista previa `request.created` / `request.resolved` | **Diferida** | No había solicitudes reales para mostrar. CI y contrato offline correctos; no inventar una solicitud en la base compartida |
| Corrección/unificación de incidencia real | **NO ejecutada** | Requiere autorización posterior y específica de lectura/preview operativo y aplicación |
| Envíos reales, cron, recuperación | **NO activados** | Ninguna autorización de activación; no asumir que filas `approved` sean autorización de envío |

## 3. Instalación ROOT: evidencia y garantías

1. La copia local estaba inicialmente en `91e1661a...`, por eso faltaba el archivo ROOT. Se actualizó por `git fetch` + `git pull --ff-only` hasta `957913e`, sin cambios locales informados.
2. Se generaron respaldos privados con Supabase CLI v3.0.0 de esquema (`schema.sql`, aproximadamente 276 KB) y datos (`data.sql`, aproximadamente 2,7 MB) de `public,private`. **No contienen por sí mismos una recuperación completa de Auth/Storage; restaurabilidad no probada.** No publicar ni compartir los respaldos.
3. Se creó un directorio temporal con el historial local, excluyendo **solo en esa copia** la migración documental `20261209183000`. La fuente original del repositorio no se modificó.
4. `supabase db push --dry-run` indicó **únicamente** `20261210204000_root_incident_maintenance.sql`.
5. Tras autorización específica, `supabase db push` contra el proyecto correcto aplicó esa única migración y terminó satisfactoriamente. Un intento anterior con una referencia mal escrita fue rechazado antes de aplicar cambios.
6. Validación SQL posterior del operador:

```json
{
  "root_migration_aplicada": true,
  "documental_aplicada": false,
  "columnas_root": 5,
  "rpc_root_existe": true,
  "proteccion_seguimientos_activa": true,
  "cron_activo": false
}
```

**Contrato ROOT implementado:** `public.parking_root_incident_maintenance` restringida a ROOT, con previsualización no destructiva, fingerprint obligatorio, motivo auditable y aplicación condicionada a coincidencia. Las incidencias secundarias absorbidas se conservan; una ocurrencia se representa mediante seguimiento sintético en la principal; se conservan trazas, evidencia, fechas, notificaciones ya enviadas y artefactos sellados; las notificaciones secundarias pendientes/fallidas se vuelven obsoletas solo si se aplica un merge autorizado. Las RPC de seguimiento/cierre y el trigger rechazan actividad nueva sobre incidencias absorbidas.

**Semántica de seguimientos vigente:** no aplicar la regla histórica global de «un seguimiento por día». La unicidad efectiva considera `(incident_id, occurred_date, relation_key)`; distintas relaciones del mismo día pueden ser válidas. Las trazas especiales ROOT evitan duplicaciones por secundaria.

**Nota crítica para futuras migraciones:** el historial remoto ahora contiene `20261210204000` pero sigue sin `20261209183000`. Un `db push` posterior desde el repositorio completo puede intentar aplicar la documental; antes de cualquier despliegue SQL, revisar `migration list` y `--dry-run`, sin `repair`, cambios de historial ni exclusiones implícitas.

## 4. Edge, Resend y controles de envío

### Edge

- Desplegada por el operador desde `supabase-poc@957913e` con `supabase functions deploy parking-notifications --no-verify-jwt --remote=tefnzjvylcvffnorgzls`.
- La CLI confirmó `Deployed Functions ... parking-notifications` y `functions list` mostró **v74 ACTIVE**. No se desplegaron otras funciones en la operación autorizada.
- `verify_jwt=false` para esta función consta en `supabase/config.toml` versionado; las acciones sensibles conservan validaciones de sesión/roles en aplicación. No sustituirlas por la configuración de JWT de gateway.

### Preflight Resend

Desde PRE, **Configuración → Pruebas de correo → Comprobar plantillas sin enviar**, el operador observó:

| Alias | Evento | Resultado de metadatos |
|---|---|---|
| `incident-notification` | `incident.created` | Publicada; variables y remitente correctos |
| `incidencia-cerrada` | `incident.closed` | Publicada; variables y remitente correctos |
| `parking-request-notice` | `request.created` | Publicada; variables y remitente correctos |
| `solicitud-resuelta` | `request.resolved` | Publicada; variables y remitente correctos |
| `weekly-incident-report` | `weekly.report` | Publicada; variables y remitente correctos |

El preflight devolvió **5/5**. El HTTP 401 anterior quedó resuelto con la credencial separada `RESEND_PREFLIGHT_API_KEY`. Esta credencial fue creada con permiso **Full access** porque Resend no proporciona permiso read-only equivalente para consultar plantillas. El **uso en código** está limitado a las llamadas GET de metadatos; los privilegios de la clave siguen siendo más amplios. Preparar una **revocación coordinada y autorizada** cuando se decida cómo se hará el preflight en el futuro; si se revoca sin alternativa, la inspección 5/5 dejará de funcionar. No copiar ni exponer valor, hash o capturas de la clave.

**Los contratos de correo vigentes**: cuatro plantillas de incidencia/solicitud muestran matrícula, vivienda y fecha/hora Europe/Madrid; vivienda breve `Bloque {bloque}, {planta} {puerta}` cuando la asociación supera los controles; si no `No identificada`. Apertura de incidencia incorpora foto privada CID, no PDF adjunto; cierre incluye enlace autenticado al PDF oficial, no PDF adjunto; Weekly conserva XLSX. No inferir propietarios históricos desde relaciones actuales ni modificar destinatarios a partir de viviendas actuales.

### Gates y cola

PRE confirmó después del deploy:

| Gate | Valor observado seguro |
|---|---|
| `OPERATIONAL_EMAILS_DISABLED` | `true` |
| `PARKING_GROUPED_EMAIL_ENABLED` | `false` |
| `PARKING_EMAIL_DRY_RUN` | `true` |
| `PARKING_TEST_MAIL_ENABLED` | `false` |

`PARKING_EMAIL_DRY_RUN` se corrigió de `false` a `true` mediante autorización independiente antes del deploy; el preflight posterior informó «Envíos bloqueados según flags consultados». Cron ID 1 figuraba `active=false` en la validación SQL previa. No habilitar otros caminos de invocación por asumir que Cron inactivo basta.

**Última instantánea observada, no contador permanente:** **33** eventos `live/approved/pending` (16 `incident.created`, 17 `incident.closed`) y **11** `recovery/held/pending`. El estado `approved` de cola no equivale a autorización de comunicación a destinatarios. Mantener todos los envíos bloqueados y todas las recuperaciones retenidas. No limpiar/reprocesar registros por el aumento de pendientes ni enviar cierres antiguos.

## 5. Validaciones funcionales realizadas y límites

- **ROOT**: el operador confirmó acceso a editor ROOT y ausencia de controles de edición/unificación para ADMIN. El código y pgTAP aislado comprueban las restricciones del backend; no afirmar que se haya ejecutado una unificación real.
- **Solicitudes**: no hay ejemplos reales de `request.created` ni `request.resolved` que seleccionar en PRE. La ausencia de eventos no se considera fallo ni justifica insertar fixtures en la base compartida. Los contratos han pasado pruebas offline/CI; validación en PRE pendiente de una solicitud legítima.
- **Incidencias con vivienda visible**: dos cierres con PDF oficial fueron comprobados anteriormente en PRE con Edge v71. No repetir sin regresión concreta ni afirmar revalidación expresa con v74.
- **Resend 5/5**: comprueba metadatos publicados, no comparación HTML original/published, comportamiento de CID, enlaces PRO, renderizado en cliente ni envío/entrega. Todo envío sigue fuera de alcance.
- **Seguridad SQL**: estructura y trigger ROOT comprobados en remoto; no hay prueba del `apply` en una incidencia real. El comportamiento de merge se ejercitó en pgTAP aislado.

## 6. Operaciones expresamente pendientes o prohibidas sin nueva autorización

1. **NO** ejecutar el caso real reservado `[identificador reservado] → [identificador reservado]`, ni unificar la incidencia del 09/12 con la del 10/12, ni efectuar `ROOT apply`. La identidad de los casos queda fuera del repositorio público.
2. **NO** aplicar `20261209183000_official_document_event_seal.sql` por inercia o arrastrarla con `db push`. Evaluar su cutover documental, efectos y dependencias con autorización separada.
3. **NO** activar Cron, `PARKING_GROUPED_EMAIL_ENABLED`, desactivar `OPERATIONAL_EMAILS_DISABLED`, desactivar `PARKING_EMAIL_DRY_RUN`, habilitar pruebas manuales de correo ni modificar allowlists/cutoff sin decisión posterior y específica.
4. **NO** aprobar `recovery/held`, despachar `live`, enviar cierres antiguos, modificar datos de incidencias reales o publicar HTML nuevo en Resend.
5. **NO** desplegar otras Edge Functions ni efectuar cambios de secretos; en particular, la revocación de la credencial Full access requiere planificación y aprobación, no ejecutarla automáticamente.
6. **NO** repetir auditorías ya resueltas ni rediseñar ROOT desde cero. Revisar el estado remoto solo cuando sea material para una nueva operación.

## 7. Próximo orden de trabajo propuesto

1. **Dar por cerrada técnicamente Entrega 1 (#115)** y conservar las validaciones diferidas de solicitudes y correo real como límites explícitos; el cierre no significa «emails activados».
2. **Decidir estrategia de credencial de metadatos Resend**: uso temporal, revocación autorizada o mecanismo de revisión manual posterior. No dejar una Full access sin dueño/caducidad decidida.
3. **Cuando haya una solicitud legítima**, validar las dos vistas previas sin enviar: `request.created` con matrícula/vivienda/fecha-hora y `request.resolved` con resultado y segunda fecha-hora. No fabricar solicitud en datos compartidos.
4. **Definir por separado** la eventual operación ROOT real: auditoría y snapshot previos, preview explícita, revisión de efectos sobre seguimientos/Storage/colas, autorización de `apply`, comprobación posterior y plan ante errores. No programar automáticamente.
5. **Para una fase posterior de notificaciones**, revisar HTML y visuales reales, foto CID, enlaces a PRO, disponibilidad de PDF oficial, destinatarios y deduplicación; no habilitar comunicaciones por el solo hecho de haber pasado preflight 5/5.
6. **Antes de nuevas migraciones**, actualizar el plan de rollout respecto a la documental todavía ausente en remoto y el historial de versiones no consecutivas.

## 8. Lectura obligatoria al retomar en otro chat

1. **Este documento**: `docs/CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md` (corte más reciente de este ciclo).
2. Documento maestro anterior, si está disponible: `CONTINUIDAD_QR_PARKING_2026-12-10_POST_PR115.md` (instrucciones y estado previo).
3. `docs/PROJECT_CONTEXT.md` — leer *adendas finales*; las entradas antiguas son historial, no estado actual.
4. `docs/MIGRATION_STATUS.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` — conservar el orden, distinguir versiones de la decisión.
5. `docs/RESEND_OPERATIONS_RELEASE_PLAYBOOK_2026-12-08.md`, `docs/ADMIN_EMAIL_TEST_LANE_2026-12-10.md`, `docs/RESEND_4_EMAIL_CONTEXT_2026-12-10.md`.
6. `docs/MAIL_RESEND_PREFLIGHT_READONLY_2026-12-10.md`, `docs/MAIL_DWELLING_CURRENT_FALLBACK_2026-12-10.md`, `docs/COMPLIANCE_OWNER_HOUSING_SCOPE_2026-12-10.md`, `docs/MAIL_RELEASE_PRE_VALIDATION_E1_2026-12-10.md`.
7. Solo si la tarea lo requiere: migración ROOT `supabase/migrations/20261210204000_root_incident_maintenance.sql`, pruebas `supabase/tests/036_root_incident_maintenance.sql`, `supabase/functions/parking-notifications/{index.ts,admin-mail-test.ts,template-preflight.ts}`, y UI `assets/js/admin/{incidents.js,mail-test.js}`.

**Advertencia de documentación acumulativa:** los archivos de GitHub conservan hasta el corte del PR #115 frases como «Draft», «v71» y «migración ROOT no aplicada». Son correctas para su *fecha histórica*, pero **han quedado superadas** por las evidencias del 11/12/2026 recogidas aquí. No modificar la historia ni tratarla como estado live.

## 9. Prompt breve de reanudación

> Continúa QR Parking Comunidad desde el cierre técnico de Entrega 1 del 11/12/2026. Repositorio `floresderiviera/parking-comunidad`, `supabase-poc@957913e`; #115 fusionado, Pages PRE correcto; ROOT `20261210204000` aplicada y validada; documental `20261209183000` NO aplicada; `parking-notifications` v74 ACTIVE; preflight Resend 5/5; cuatro gates seguros, Cron inactivo en la última comprobación. ADMIN/ROOT ya comprobados en UI; no hay solicitudes reales para validar previews de solicitud. 33 live pendientes y 11 recovery held como última instantánea. NO enviar correos, cambiar Cron/flags, aplicar documental ni operar el caso real reservado sin autorizaciones independientes. Leer documentación actual por el orden indicado, verificar solo lo estrictamente necesario y proponer la siguiente acción sin repetir lo resuelto.

---

*Documento de continuidad publicado mediante PR exclusivamente documental; no realiza cambios en Supabase ni en datos reales.*

## 10. Migración Sheet → Supabase / JIT: staging no equivale a corte productivo

La migración de datos y el backend JIT fueron validados en **staging** según `docs/FINAL_MIGRATION_VALIDATION.md` y `docs/AUTH_JIT_MIGRATION.md`; **la aplicación no tiene paridad funcional productiva acreditada y NO hubo cutover**. El importador reproducible está en `tools/sheet-import`: modo predeterminado dry-run; `--apply` exige credenciales de servidor, checksum exacto del XLSX revisado y autorización independiente.

Leer para esa línea de trabajo: `docs/SHEET_DATA_PROFILE.md`, `docs/SUPABASE_DATA_MODEL.md`, `docs/AUTH_JIT_MIGRATION.md`, `docs/IMPORT_RUNBOOK.md`, `docs/RECONCILIATION_REPORT.md`, `docs/FINAL_MIGRATION_VALIDATION.md` y **`MIGRATION_STATUS.md` de la raíz**. Diferenciarlo de `docs/MIGRATION_STATUS.md`, que trata rollout/notificaciones. Los recuentos del histórico de octubre deben releerse según fecha. Antes de cutover: XLSX fresco, checksum, dry-run, reconciliación, cierre E2E y aprobación específica. No modificar Apps Script/Sheet productivos, `main`, URL /exec, TinyURL, QR impresos ni credenciales legacy por #115.

## Anexo de continuidad — funcionalidad QR y documentación posterior a #115 (11/12/2026)

Este documento conserva el **corte histórico del rollout #115**. Los estados de Edge, secrets, cron y correos de aquel corte no deben interpretarse como actuales; validar cada uno antes de operar.

La integración PRE avanzó con PRs #116–#124. **PR #125** prepara por separado la promoción `supabase-poc → main`, todavía **Draft** y no fusionable por diferencias entre ramas. **PR #126** incorpora la regla de QR permanente y slots, también **Draft** y sin aplicar SQL.

Contrato de negocio confirmado: un propietario puede registrar más coches que plazas; cada coche Activo o Desasignado conserva su QR individual, los Desasignados **no pueden estacionar**, el intercambio conserva el token de ambos. Suspendido y Baja invalidan el QR y requieren autorización administrativa y token nuevo para reactivar. Temporales rechaza toda matrícula ya registrada en la comunidad, sin excepciones por estado.

Referencias de continuidad y manual:
- [Manual de usuario ES](user-manual/Manual_Usuario_Parking_Comunidad_ES.md) · [EN](user-manual/Community_Parking_User_Manual_EN.md).
- [Contrato de QR, Slot y revocación](VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md) · [Regla de temporales](TEMPORARY_PLATE_REGISTERED_GUARD_2026-12-11.md).
- [Contexto actualizado](PROJECT_CONTEXT.md) · [ADR-22 y 23](DECISIONS.md).
- **No desplegar** #126 ni ejecutar `db push` por este anexo. Manuales binarios PDF/DOCX requieren regeneración antes de darse por sincronizados.
