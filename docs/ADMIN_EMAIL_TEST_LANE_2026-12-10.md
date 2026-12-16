> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Pruebas ADMIN de correos — Diseño y autorización (10 dic 2026)

**Estado: CANDIDATO EN PR, sin despliegue. Ningún correo de prueba enviado.**
Base: PR #104 fusionado en supabase-poc, frontend PRE y Edge v64. La base Supabase es compartida con producción.

## Finalidad

Verificar los correos reales de **creación** y **cierre** desde la aplicación sin enviar a propietarios ni ADMIN CC, sin consumir ni modificar filas reales de parking_notification_dispatch y sin crear incidencias sintéticas en la base compartida.

La pestaña **Configuración → Pruebas de correo** está limitada a usuarios con acceso a Sistema (ROOT). El backend exige una sesión Supabase válida y perfil Activo. Para `list`/`preview`, permite a ROOT **solo lectura** aunque no tenga fila propia en `community_members`; también permite a un ADMIN activo de la comunidad. Para `send`, exige **adicionalmente** una pertenencia activa ADMIN, también cuando el usuario es ROOT. No se aceptan direcciones de destino desde el navegador. Un usuario ROOT sin membresía ADMIN jamás puede enviar.

### Camino 1: lista y vista previa (solo lectura)

1. El ADMIN selecciona un dispatch **live/approved** de tipo incident.created o incident.closed (no se ofrecen recovery/held, solicitudes ni semanales).
2. La Edge consulta el dispatch y el expediente de esa comunidad mediante service-role, valida el ADMIN, resuelve los destinatarios originales y el contrato de la plantilla mediante el mismo makeGroupedEmail de producción.
3. En creación se recupera exclusivamente incidents.photo_url original desde el bucket privado y el registro file_objects, con comprobaciones de rango temporal, MIME JPEG/PNG y SHA-256 si existía. No se realiza ninguna mutación.
4. En cierre solo se acepta el PDF oficial ya guardado; no se regenera desde campos cambiantes. No modifica Storage.
5. La vista previa muestra destinatario histórico/CC **solo en la sesión ADMIN**, destino de prueba ADMIN (sin CC), variables, foto o disponibilidad PDF, estado y enlaces. El enlace CASE_URL apunta a la **aplicación principal (PRO)**, no a PRE. **No asumir** que la versión de PRO ya maneja viewPdf=1.

Previsualizar devuelve readOnly=true y fingerprint SHA-256 de los campos/bytes para comparar antes de cualquier envío. Este hash no garantiza por sí solo evidencia histórica no alterada (fotos sin digest), pero detecta cambios entre PREVIEW y SEND. No se envía correo.

### Camino 2: envío único de prueba (deshabilitado por defecto)

**No autorizado en esta entrega.** El botón permanece bloqueado salvo que, tras otra revisión, se habiliten **todos** estos secretos de Edge, exclusivamente para pruebas con destinatario exacto:

- PARKING_TEST_MAIL_ENABLED=true
- OPERATIONAL_EMAILS_DISABLED=true (mantener bloqueado el circuito real)
- PARKING_EMAIL_DRY_RUN=true
- PARKING_GROUPED_EMAIL_ENABLED=false
- PARKING_TEST_MAIL_LINKS_VERIFIED=true (solo tras comprobar que los enlaces funcionan en PRO)
- PARKING_TEST_MAIL_ALLOWED_ADMIN_ID=UUID verificado
- PARKING_TEST_MAIL_ALLOWED_EMAIL=email verificado del propio ADMIN
- PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS=hasta dos UUID de dispatch revisados, separados por coma

Estos valores **no se configuran ahora**. No añadir una allowlist general del worker, ni modificar Cron/SQL/PRO por este PR.

Si se autorizara en una fase futura: el ADMIN debe revisar la vista previa, comprobar contenido, dirección exacta y ausencia de CC, confirmar el destino y escribir ENVIAR PRUEBA. La Edge vuelve a consultar y reconstruir el correo y verifica su huella. sendViaResend utilizaría la clave limitada de envío actual, un identificador de idempotencia distinto del dispatch operativo y solo un ADMIN en Para, sin CC.

Antes de llamar al proveedor crea **una única reserva duradera** (Storage privado parking-private-reports/comunidad/mail-tests/one-shot/dispatch.json, upsert=false). Si existe o no puede confirmarse, no envía. Incluso si Resend devuelve timeout o un resultado ambiguo, la reserva permanece: **no se reintenta automáticamente**. La aceptación de Resend no implica entrega. Esta reserva es la única escritura permitida en el circuito de prueba autorizado. Nunca se cambia el dispatch ni el sistema de auditoría legacy. La liberación de un bloqueo incierto requiere análisis y permiso por separado.

## Exclusiones y riesgos

- No enviar los 17 cierres de avisos históricos.
- No liberar las 11 recuperaciones recovery/held.
- No enviar ni aprobar automáticamente las seis aperturas candidatas. La aprobación de prueba a ADMIN no autoriza el lote real.
- PRE y PRO no son bases separadas; la Edge, secretos y Storage son compartidos.
- OPERATIONAL_EMAILS_DISABLED=true y Cron inactive; no habilitar el worker.
- No aplicar la migración documental 20261209183000_official_document_event_seal.sql.
- No emitir correos automáticos en la compilación, CI, frontend PRE ni en la mera consulta de vista previa.
- Las plantillas se inspeccionaron visualmente en Resend; el preflight remoto devolvió HTTP 401 porque la clave tiene Sending access. No ampliar permisos de envío para inspección.

## Criterios de validación

- Tests offline contra servicios, Storage y remitente ficticios; no llaman al proveedor real.
- CI frontend, i18n, Deno y Supabase aislado en verde.
- Lista y vista previa: ROOT activo sin membresía ADMIN puede consultar; ADMIN activo puede consultar; PROPIETARIO/CONTROL y perfiles inactivos son rechazados por la Edge.
- Envío: ROOT sin membresía ADMIN también es rechazado; solo ADMIN activo puede pasar al control de secretos, lista de eventos y confirmación; todas estas puertas permanecen cerradas por defecto.
- Ausencia de membresía tratada como dato nulo opcional en ROOT (sin `.single()`); los errores reales de consulta o duplicidad no se ocultan.
- Coincidencia exacta del fichero JPEG, variables y dos links en cierre.
- Denegación de cualquier intento de destinatario externo, CC, pérdida de evidencia o cambio de foto entre previsualización y envío.
- Idempotencia de la reserva de Storage: un solo intento; fallo incierto bloqueado.
- Revisión explícita por el usuario del código y del PR antes de merge/deploy. No ejecutar el envío hasta una **autorización diferente y posterior**.

## Pendiente operativo después de un futuro merge (no es instrucción para ejecutar ahora)

1. Revisar paridad y pruebas reales autenticadas, diferencias PRE/PRO, fotografías del lote y formato JPEG.
2. Verificar permisos y contratos de los cinco templates publicados con método permitido por Resend.
3. Aprobar **separadamente** el despliegue Edge compartido, manteniendo las puertas de pruebas apagadas.
4. Aprobar **separadamente** un único email de prueba a ADMIN tras revisar su contenido, destinatario y enlaces.
5. Comprobar recepción efectiva. Mantener fuera de alcance los seis envíos reales hasta aprobación posterior.

## Rectificación del estado — 10/12/2026, posterior al PR #107
La cabecera «candidato en PR, Edge v64» es histórica. PR #105, #106 y #107 están fusionados. Pages PRE desplegó el merge #107 (SHA `1718a008`); última Edge activa comunicada: **v66**, anterior a ese merge, sin lectura remota posterior. No asumir contrato #107 desplegado en Edge.
La captura PRE muestra `incident-notification` con solo REFERENCE, CASE_URL, INCIDENT_TYPE y CREATED_AT; frontend nuevo muestra «No consta/No identificada» sin que Edge lo confirme. La guardia propuesta exige `PLATE`, `DWELLING`, valores consistentes, `registrationAt`, fecha/hora y alias correcto. Incompatibilidad = error visible, `reviewed=null` y ningún botón de prueba.
Vivienda histórica desde `event_snapshot.official_document` v1 del evento; si falta sello válido «No identificada», no utilizar responsable actual. Matrícula sigue congelada en el evento. Lista/preview solo lectura, send requiere ADMIN activo, flags, fingerprint, allowlist y reserva one-shot. No se ha enviado ninguna prueba.

## Diagnóstico posterior a Edge v67 — vivienda corroborada (10/12/2026)
La captura real de la incidencia 5786JNL confirmó contrato Edge correcto pero vivienda «No identificada» pese a tener Bloque 3, 1A hoy. SQL read-only: `dwelling_attributed_late=false`, fecha tardía NULL, responsable original registrado y coincidente con owner del dispatch; no sello `official_document`. El resolutor #108 descartaba obligatoriamente este caso.
Corrección propuesta en nuevo PR: backend `dwellingSource=sealed` (verificada), `corroborated` (sin sello, coincidencias restrictivas) o `unknown`; se incluye el origen en la respuesta read-only y se advierte expresamente en ADMIN cuando falta sello. La plantilla mantiene `DWELLING` sin variables nuevas. Corroborada implica `dwellingVerified=false`. Los posibles cambios de vivienda con el mismo propietario que no dejan rastro inmutable no pueden descartarse plenamente. No prueba, envía ni altera ningún correo en vivo; flags de prueba y Cron permanecen sin cambios. Ver [detalle](MAIL_ORIGINAL_HOUSING_CORROBORATION_2026-12-10.md).

## Estado real 11/12/2026 (sustituye «candidato»/Edge v64)

Edge `parking-notifications` v74 ACTIVE, preflight 5/5, gates seguros, Cron inactivo. ADMIN sin editor ROOT y ROOT con editor accesible según operador; no hay apply real. Sin solicitudes reales para las previews `request.created`/`request.resolved`; contratos probados en CI, E2E pendiente. Nada de ello autoriza SEND ni crear fixtures en datos compartidos. Ver [continuidad](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md).
