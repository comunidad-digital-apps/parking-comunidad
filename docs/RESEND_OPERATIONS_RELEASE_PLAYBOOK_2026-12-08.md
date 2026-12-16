> **Vigencia (11/12/2026):** conservar el registro historico; [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) prevalece para decisiones de release.

# Cierre de correos operativos · QR Parking Comunidad
Estado: candidato a release; NO es una autorización de envío.
Rama objetivo: supabase-poc; parte de PR #86, #87 y #88.

## Integración entregada
- SQL triggers de incidencias creadas/cerradas, solicitudes creadas/resueltas y XLSX semanal en una cola única por evento.
- Propietario histórico activo en Para; ADMIN activos de la misma comunidad en CC, deduplicados. Si no hay propietario válido, ADMIN en Para.
- Envío DIRECTO por Resend con 5 alias de plantillas, PDF apertura/cierre y XLSX semanal privado.
- PDF generado: constancia de evento inmutable con tipo, fecha, matrícula, descripción y acción; no contiene notas internas de cierre. No sustituye al PDF oficial ampliado con imágenes que genera el frontend.
- Preflight de solo lectura para ADMIN: comprueba mediante GET si las 5 plantillas están published, sus variables y remitente. No envía correos.
- Recuperación 7 y 8 de diciembre: preparación HELD, revisión y aprobación explícita exacta.

## Seguridad obligatoria
- El viejo parking_notification_outbox permanece para auditoría; processOutbox ya NO es invocado desde tick. Triggers legacy pueden seguir creando filas históricas pero NUNCA se envían desde Cron.
- OPERATIONAL_EMAILS_DISABLED=true bloquea el envío.
- PARKING_GROUPED_EMAIL_ENABLED debe ser exactamente true para habilitar el nuevo worker.
- PARKING_EMAIL_DRY_RUN=true evita reclamos, Storage y llamadas a Resend.
- PARKING_OUTBOX_SEND_NOT_BEFORE sigue siendo 2026-12-08T19:27:09.000Z. NO retroceder.
- Cron job id 1 debe permanecer inactive durante todas las pruebas.
- Resend es el único transporte agrupado. MailApp no participa porque su bridge no conserva CC/plantillas.
- Resultados Resend inciertos se retienen para conciliación manual (sin reintento automático).
- Supabase Auth/SMTP de restablecimiento de contraseña permanece separado.

## Verificaciones de solo lectura (SQL Editor)
select jobid,jobname,schedule,active from cron.job where jobid=1;
select id,slug,name from public.communities order by name;
select event_type,origin,release_state,state,count(*) as total
from public.parking_notification_dispatch group by 1,2,3,4 order by 1,2,3,4;

## Secuencia de despliegue (SIEMPRE con autorización)
1. Verificar Cron inactive y kill switch activo; backup, supabase migration list y diff de todas las migraciones pendientes. PRE/PRO usan el mismo Supabase: no hacer db push a ciegas.
2. CI completo verde (frontend, pgTAP/base de datos, Deno).
3. Aplicar SOLO migraciones revisadas y desplegar Edge Function con envíos todavía bloqueados.
4. Invocar la acción autenticada ADMIN de solo lectura con body
   {"action":"operational-preflight","community_id":"<UUID>"}
   Confirmar templates.ready=true y readyForReview=true.
5. Revisar la cola de live pendientes, informes existentes y destinatarios.
6. Preparar únicamente el lote histórico que sigue abierto y verificarlo sin enviar (abajo).
7. Revisar y aprobar un correo de prueba real (contenido, Para, CC, adjunto), registrar recepción en Resend. Accepted no equivale a Delivered.
8. Solo tras aprobación explícita reactivar switches y Cron. Validar resultado y detener ante cualquier duplicado.

## Recuperación histórica CONTROLADA
Ventana original: desde 2026-12-07 00:00 Madrid (2026-12-06T23:00Z), hasta ANTES de 2026-12-08T19:27:09Z.
Solo incident.created ABIERTAS, no solicitudes ni cerradas y nunca eventos ya enviados por legacy.

Lectura sin escritura:
select * from private.parking_recovery_candidates('<COMMUNITY_UUID>'::uuid);

Preparar HELD (solo tras revisión y autorización; NO envía):
select private.parking_prepare_recovery('<COMMUNITY_UUID>'::uuid);

Inspeccionar la cola:
select entity_id,owner_user_id,release_state,state,event_at
from public.parking_notification_dispatch
where community_id='<COMMUNITY_UUID>'::uuid and origin='recovery'
order by event_at,entity_id;

Después de aprobación explícita del lote y con N realmente revisado:
select private.parking_approve_recovery('<COMMUNITY_UUID>'::uuid,<N_REVISADO>);
Esta aprobación por sí sola NO envía. El worker exige los 3 controles y vuelve a comprobar que cada incidente siga abierto y nunca se hubiese enviado.

En la conversación había 11 abiertas el 8 de diciembre (6 con OWNER histórico y 5 con ADMIN fallback). Puede haber menos hoy. No forzar 11.

## Marcha atrás
- Activar OPERATIONAL_EMAILS_DISABLED=true; desactivar Cron job id 1 mediante operación revisada. NO reprocesar la cola legacy.
- No borrar filas para "limpiar" errores; conservar auditoría e idempotencia.
- Ante recepción incierta: conciliación manual en Resend, sin retries automáticos.
- No cambiar Supabase Auth ni las cinco plantillas existentes.

## Adenda 2026-12-10 — contrato posterior al #107
La descripción anterior de PDF de apertura/cierre adjunto pertenece a una iteración antigua. El contrato posterior es: apertura con foto CID original y enlace, sin PDF; cierre con enlaces a expediente y PDF autenticado, sin PDF adjunto; solicitudes sin adjuntos; Weekly con XLSX adjunto. Mantener worker y gates cerrados hasta que coincidan HTML publicados y Edge compatible. Los códigos de #105/#106/#107 se fusionaron, pero no implican despliegue Edge. La corrección de preview falla cerrada ante Edge vieja. No modificar Cron, secretos, SQL, allowlist ni colas sin autorización explícita.

## Nota operativa 11/12/2026

Edge v74 y preflight de cinco plantillas 5/5 confirman solamente metadatos. Gates seguros, Cron inactivo, 33 live pending y 11 recovery held en última lectura. La migración ROOT está aplicada y la documental no. Clave de metadatos separada Full access pendiente de decisión sobre revocación. Prohibido activar correos, liberar recoveries, publicar HTML o ejecutar unificación real por este rollout. Ver [continuidad](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md).

## Adenda operativa 11/12/2026
Prueba ROOT de `1321LBC` recibida y revocada; envío operativo general sigue bloqueado. Inventario SQL: **54 incidencias Abiertas** sin fecha mínima: 14 live approved pending, 6 recovery held pending, 34 sin dispatch. Revisar IDs, destinatarios, bytes fotográficos, envíos previos y reserva; la ausencia de `sent` en legacy no descarta otras entregas. `9153LZW`, `HM269WD` y dos incidencias distintas de `OUG942` requieren tratamiento individual. Los 34 sin dispatch no se recuperan desplazando el cutoff; held no se convierte automáticamente. PDF manual descargable; preparación autónoma de cierre independiente. [Estado vigente](ESTADO_OPERATIVO_2026-12-11.md).
