# Release controlado — previsualización ADMIN, cuatro correos y Weekly

**Corte:** 10/12/2026. **Estado:** candidato Draft, NO deployment ni autorización de envío.
**Código base comprobado:** PR #105, #106 y #107 fusionados; HEAD `supabase-poc` tras #107 `1718a00897cd359084da148389c907aef94915d3`. PRE Pages success para ese SHA. **Última Edge comunicada** `parking-notifications` ACTIVE v66 a las 11:10 UTC (anterior a #107); no se ha verificado directamente la versión remota.

## 1. Guardía de compatibilidad
Previsualización ADMIN exige contrato completo (alias, REFERENCE, PLATE, DWELLING, CREATED_AT y CLOSED_AT/PDF_URL cuando procede) antes de mostrar contenidos. Si Edge antigua entrega solo cuatro variables, UI muestra error y no habilita botón de prueba. Backend `sendAdminMailTest` conserva reserva one-shot, ADMIN activo, flags separados y huella del contenido.

## 2. Vivienda y matrícula históricas
Matrícula de incidente: `event_snapshot.infraction_plate` con fallback `observed_plate`, nunca vehículos actuales. Vivienda: únicamente `event_snapshot.official_document` con schema v1, comunidad, ID, tipo y tiempo del evento, ID de vivienda sellado y destinatario propietario original activo. Datos mutables posteriores quedan excluidos. Si falta sello: «No identificada». La migración `20261209183000` no se aplica ni supone instalada; el trigger anterior solo capturó matrícula, descripción y acción. Solicitud: `requests.origin_plate` y `requests.dwelling_id` obligatorios; bloquear evento anómalo, no inventar valores.

## 3. Plantillas y pruebas
ZIP aportado `Plantillas_Resend_Originales_Actualizadas_5_Correos.zip`, inspección offline: cinco HTML con alias/variables acordadas; Weekly exclusivamente WEEK_START/WEEK_END/APP_URL, Excel XLSX privado adjunto por worker. Los cuatro operativos no adjuntan PDF; apertura usa CID y cierre enlaza PDF. No alterar cinco HTML ni publicar en Resend hasta comparación autorizada en el panel. CI deberá cubrir frontend, contratos, Deno y Supabase aislado. CI correcto no sustituye preflight de Resend publicado, render de HTML ni recepción del buzón.

## 4. Documentación consolidada
Ver PROJECT_CONTEXT, MIGRATION_STATUS, ARCHITECTURE, DECISIONS, ADMIN_EMAIL_TEST_LANE, RESEND_4_EMAIL_CONTEXT y el playbook de operaciones. Sus cabeceras antiguas de corte 09/12 son históricas; la adenda es posterior. Distinguir siempre código, merge, desplegado y enviado.

## 5. Gate de despliegue (NO ejecutar sin autorización)
1. Confirmar HEAD, CI, Pages y estado Draft. Examinar merge/conflictos; ningún merge permitido sin revisión.
2. Inspección **solo lectura** en Supabase Dashboard / CLI: verificar versión `parking-notifications` verdaderamente activa, no asumir que es v66.
3. Inspección solo lectura de interruptores sin publicar valores sensibles: `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED` deshabilitado, `PARKING_TEST_MAIL_ENABLED` deshabilitado y Cron job 1 `active=false`. PRE/PRO **comparten proyecto**.
4. Si y solo si se aprueba **por separado**: fusionar código y desplegar Edge `parking-notifications` compatible, sin modificar flags, Cron, SQL o cola. Revalidar versión y read-only preview; comprobar que var.PLATE y var.DWELLING existen y coinciden con la UI.
5. Revisar/publicar cuatro HTML en los alias correctos **solo con autorización aparte**; conservar Weekly sin cambios. Comprobar variables declaradas, CID, enlaces a PRO, remitente, asuntos y vista visual real de Resend.
6. Una prueba a ADMIN, solo con nueva autorización nominativa, revisión de preview/fingerprint/destino sin CC y puerta de test independiente; aceptación del proveedor no implica entregado. Mantener operaciones reales apagadas. Los 17 cierres históricos, seis aperturas candidatas y 11 `recovery/held` siguen excluidos hasta decisiones individuales.
7. Tras cada paso: verificar logs, fingerprint, versión, bloqueo operativo, no envíos, no doble entrega. **Rollback**: mantener o restaurar código Edge anterior solo previa aprobación y asegurando flags de mail apagados; revertir frontend compatible si es necesario; nunca reintentar envíos inciertos, ni vaciar colas.

**No se ha obtenido aquí información de flags, cron o Edge en vivo.** No ejecutar deploy, db push, migraciones ni envíos a partir de este documento sin orden separada.

## Adenda 2026-12-10 posterior a Edge v67 — estado real y control de vivienda
La descripción inicial anterior a v67 ya no es el estado actual. El operador confirmó v67 ACTIVE desplegada desde `5201da79`, Cron 1 `active=false`, y preview con PLATE/DWELLING/CREATED_AT presentes. Para 5786JNL, la vinculación a Bloque 3, 1A no aparecía por falta de sello v1. Se prepara una corrección incremental de evidencia graduada (`sealed`, `corroborated`, `unknown`) sin nuevas variables HTML. `corroborated` **no es prueba histórica inmutable**; es asociación actual concordante con responsable original y sin atribución tardía registrada. Revalidar envío siempre bloqueado y flags antes de cualquier nuevo despliegue. La autorización del despliegue v67 no autoriza este nuevo cambio ni Resend. Ver [detalle](MAIL_ORIGINAL_HOUSING_CORROBORATION_2026-12-10.md).
