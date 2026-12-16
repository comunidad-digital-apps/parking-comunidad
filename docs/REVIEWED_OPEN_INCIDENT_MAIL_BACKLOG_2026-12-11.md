> **Vigencia (11/12/2026):** conservar el registro historico; [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) prevalece para decisiones de release.

# Recuperación controlada de aperturas y automatización futura · 11/12/2026

**Estado: CÓDIGO PROPUESTO. No hay autorización implícita de envío ni de SQL.**
**Destino:** PR Draft a `supabase-poc`; Supabase es compartido con PRO.

## Contrato de los cinco correos

| Evento | Activación | Evidencia |
|---|---|---|
| `incident.created` | Apertura nueva o ID antiguo revisado explícitamente | fotografía original CID, enlace al expediente |
| `incident.closed` | Cierre nuevo posterior al corte automático | enlace autenticado al PDF oficial, sin PDF adjunto |
| `request.created` | Solicitud nueva | datos de solicitud, sin adjuntos |
| `request.resolved` | Resolución nueva | aprobación/rechazo, sin adjuntos |
| `weekly.report` | Informe semanal listo y opt-in semanal específico | XLSX privado |

El código existente ya automatiza cuatro eventos futuros con `PARKING_GROUPED_NEW_EVENTS_ENABLED` y `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE`. El semanal requiere además `PARKING_GROUPED_WEEKLY_AUTO_ENABLED=true`. No cambian los cinco alias HTML originales.

## Nueva vía de aperturas antiguas con revisión individual

Solo se activa al configurar **ambos** parámetros bajo cambio aprobado:

- `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED=true`: habilita el segundo procesamiento independiente.
- `PARKING_REVIEWED_OPEN_INCIDENT_ORIGIN=live` o `recovery`: un único origen por lote; nunca permite otros valores.
- `PARKING_REVIEWED_OPEN_INCIDENT_DISPATCH_IDS=<lista exacta de UUIDs revisados>`: no hay selección por fecha que libere el histórico completo; máximo 100, sin duplicados.

La vía requiere igualmente kill switch OFF, modo agrupado ON, dry-run OFF y cortes de fecha válidos. En `live`, solo procesa `incident.created` creados y ocurridos entre el corte histórico (incluido) y el nuevo corte automático (excluido). En `recovery`, únicamente los eventos `incident.created` ocurridos del 07/12 00:00 Madrid al 08/12 19:27:09 UTC, creados en cola antes del nuevo corte, con `release_state=approved` **mediante aprobación operativa independiente y explícita**. La vía nunca convierte `held` en `approved`.

En ambas variantes: `pending` solamente, `origin` exacto, motivo/matrícula inmutables coincidentes, evento con timestamp original, incidencia todavía `Abierta` y no absorbida, sin correo previo enviado por outbox legacy, destinatarios resueltos mediante propietario histórico verificado y ADMIN activos, foto original íntegra/digest cuando aplique. La verificación se repite antes de llamar a Resend. Incidencias ya cerradas, corregidas con cambio de identidad, obsoletas, fallidas o enviadas permanecen sin envío. Un resultado Resend ambiguo exige conciliación, no reintento automático.

**El procesamiento futuro no se amplía:** sigue usando ambas fechas >= `PARKING_GROUPED_NEW_EVENTS_NOT_BEFORE` y `origin=live`/ `approved`/`pending`. Ninguna lista antigua altera ese criterio. El Cron devuelve un resumen separado `reviewedBacklog` sin exponer direcciones de correo.

## Auditoría previa al envío (SQL SOLO LECTURA)

```sql
SELECT d.id AS dispatch_id, d.origin, d.release_state, d.state AS estado_correo,
       d.event_at AT TIME ZONE 'Europe/Madrid' AS fecha_original,
       i.id AS incidencia, i.state AS estado_incidencia,
       i.type AS tipo_actual, d.type_label AS tipo_original,
       i.observed_plate AS matricula_actual, d.event_snapshot->>'observed_plate' AS matricula_evento,
       i.photo_url IS NOT NULL AS tiene_referencia_foto,
       d.owner_user_id IS NOT NULL AS propietario_historico_referenciado,
       EXISTS (
         SELECT 1 FROM public.parking_notification_outbox o
         WHERE o.community_id=d.community_id AND o.entity_id=d.entity_id
           AND o.event_type='incident.created' AND o.state='sent'
       ) AS aviso_legacy_ya_enviado
FROM public.parking_notification_dispatch d
JOIN public.incidents i ON i.id=d.entity_id AND i.community_id=d.community_id
WHERE d.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
  AND d.event_type='incident.created'
  AND d.state='pending' AND i.state='Abierta'
ORDER BY d.event_at,d.id;
```

Antes de elegir IDs: cotejar domicilio histórico, destinatarios reales Para/CC, documento y fotografía auténticos y que no exista correo enviado por otro medio. La consulta SQL no demuestra integridad de bytes ni recepción.

## Bloqueo actual de cierres con PDF oficial

En el último Cron observado: `documents.mode=DISABLED`. El procedimiento **no** activa por código `PARKING_DOCUMENT_PREPARATION_ENABLED`: habilitarlo es un cambio operativo separado. La migración `20261209183000_official_document_event_seal.sql` permanecía sin aplicar según la última verificación remota; requiere `migration list`, `db push --dry-run` y aprobación exclusiva (el SQL de vehículos llegó después en el historial). Para incidencias anteriores al cutover documental, no construir un PDF supuestamente sellado a posteriori. Los cierres antiguos sin PDF canónico se bloquean; los futuros requieren prueba del enlace autenticado.

## Secuencia de release explícito y reversible

1. Revisar CI frontend / Deno / pgTAP; no fusionar sin verde.
2. Desplegar Edge **con envíos deshabilitados**, conservando secretos y fecha de corte. Verificar `operational-preflight`, 5/5 templates y lista de candidatos. Aún no enviar.
3. Revisar íntegramente el lote por ID y destinatarios (propietario en Para, ADMIN CC), casos abiertos, foto CID y enlaces. Separar `live` y `recovery`; mantener los 13 retenidos y los cierres administrativos recientes fuera de cualquier lote.
4. Si se autoriza enviar, validar primero un solo caso controlado, exactamente un intento y recibo verificado en Resend. No seleccionar un destinatario de producción para una prueba sin aprobación.
5. Configurar el lote mínimo revisado y activar la vía con autorización operativa. Deshabilitar `PARKING_REVIEWED_OPEN_INCIDENT_BACKLOG_ENABLED` al completar, sin borrar registros.
6. Validar después el recorrido de los cuatro eventos futuros, la preparación del PDF y, por separado, el envío semanal. Cortar inmediatamente ante duplicados, error de destinatarios, PDF ausente o estado inconsistente.

**No modifica SQL, cron, secretos, plantillas, cola o destinatarios ahora.**

## Actualización 11/12/2026 — alcance de 54 incidencias actualmente abiertas
La recuperación solicitada cubre todas las **54** incidencias en estado `Abierta`, sin fecha mínima (14 live approved pending, 6 recovery held pending, 34 sin dispatch). La vía reviewed del PR #128 sólo procesa IDs de dispatch **ya existentes**. No sirve directamente para los 34 sin evento. Mantener los seis `held` sin liberación automática y validar los casos con matrícula o tipo cambiados. Conservar fecha original, deduplicación, destinatario y foto; no retroceder cutoff automático. Cualquier envío operativo requiere aprobación del lote exacto. [Estado vigente](ESTADO_OPERATIVO_2026-12-11.md).


## Actualización posterior — política de único ADMIN y recuperación real (11/12/2026)

La cabecera y el contrato antiguo de esta página son una **fotografía previa**: las vías `reviewed_open` y `reviewed_correction` se implementaron y se usaron. A las ~19:29 se habían procesado y aceptado 20/54 eventos (12 `live`, 6 `recovery`, 2 `reviewed_correction`); 34 `reviewed_open` siguen pendientes y aprobados. Se confirmó plan Resend Free, 82/100 destinatarios diarios y 91/3000 mensuales. El lote histórico de 10 estaba configurado sin envíos habilitados.

El operador cambió la decisión de destinatarios: **un único buzón ADMIN empresarial**, `info@serviciosintegralescymagest.com`, propietario autorizado en Para cuando corresponda y solo ese ADMIN en CC, otros ADMIN conservan permisos sin notificaciones, semanal solo ADMIN. Nueva secret `PARKING_GROUPED_ADMIN_EMAIL` y cambio de código **pendientes de PR/deploy**. No usar la instrucción anterior de «ADMIN activos» como difusión a los tres. Leer la [política operativa y estado completo](MAIL_ADMIN_RECIPIENT_POLICY_2026-12-11.md) y el [estado vigente](ESTADO_OPERATIVO_2026-12-11.md) antes de manipular las 34 restantes.


## Actualización final del 11/12/2026 — 8 históricos enviados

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
