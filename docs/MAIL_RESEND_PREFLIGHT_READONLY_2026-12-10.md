# Resend — comprobación de metadatos de cinco plantillas sin envío
**Fecha:** 2026-12-10 · **Cambio:** PR frontend aislado en Draft · **Entorno de origen:** `supabase-poc`.

## Alcance
La pantalla **Configuración > Pruebas de correo** incorpora un bloque «Plantillas publicadas (5 correos)» con botón **Comprobar plantillas sin enviar**. Ejecutar este botón llama al adaptador `adminMailPreflight`, que invoca la Edge `parking-notifications` con `action:'operational-preflight'` y la comunidad autenticada. La Edge ya implementa un preflight **solo lectura**: consulta las cinco plantillas desde la API Resend, inspecciona el estado publicado, el listado de variables y el remitente, y hace un recuento acotado de la cola sin procesarla.

## Contratos de cada plantilla
| Evento | Alias | Variables |
|---|---|---|
| `incident.created` | `incident-notification` | REFERENCE, INCIDENT_TYPE, PLATE, DWELLING, CREATED_AT, CASE_URL |
| `incident.closed` | `incidencia-cerrada` | REFERENCE, INCIDENT_TYPE, PLATE, DWELLING, CREATED_AT, CLOSED_AT, CASE_URL, PDF_URL |
| `request.created` | `parking-request-notice` | REFERENCE, REQUEST_TYPE, PLATE, DWELLING, CREATED_AT, CASE_URL |
| `request.resolved` | `solicitud-resuelta` | REFERENCE, REQUEST_TYPE, PLATE, DWELLING, CREATED_AT, RESOLVED_AT, RESULT, CASE_URL |
| `weekly.report` | `weekly-incident-report` | WEEK_START, WEEK_END, APP_URL |

## Gating y límites
- No se ejecutan `admin-email-test:send`, `processGroupedDispatch`, mutaciones SQL, modificación de flags, permisos ni Cron.
- La UI rechaza respuestas sin `readOnly=true`, `preflightSendsNoMail=true` y los cinco tipos de evento. Los mensajes de error del proveedor se escapan para evitar HTML inyectado.
- El bloque informa si la protección de envío se confirma en el preflight: `killSwitchDisabled=false`, `groupedEnabled=false`, `dryRun=true`. No comprueba Cron ni certifica que los secretos estén correctos. No revela claves.
- `templates.ready=true` **solo** prueba que, en el momento de la consulta remota, las cinco alias están publicadas, con las variables exactas esperadas y el remitente esperado; **no** confirma contenido de HTML, estilo, presencia de fotografía CID, que el usuario reciba el correo ni la validez de enlaces finales.
- El test de incidencia de creación continúa bloqueado si la incidencia ya está `Cerrada`; no reactivar aperturas históricas por su estado actual.
- La pantalla diferencia «Motivo registrado al ocurrir el hecho» de «Estado actual». Para «Matrícula no registrada» cerrada, avisa que el vehículo puede estar registrado posteriormente sin alterar el motivo original. Es una aclaración visual, no una comprobación de la tabla de vehículos.
- Cambios solo frontend, pruebas y documentación. La Edge v68 compatible ya está confirmada por el operador; este PR no despliega funciones ni activa correo.

## Validación pendiente antes de activar envíos
1. Fusionar frontend **solo** si CI/frontend, prueba de seguridad y bundle pasan; desplegar Pages PRE.
2. Como ADMIN o ROOT, abrir Configuración > Pruebas de correo y pulsar «Comprobar plantillas sin enviar». Capturar tabla de cinco resultados, puertas de seguridad y cola. Ningún correo debe salir.
3. Revisar visualmente el HTML publicado de las cinco plantillas (o comparar su código publicado con ZIP versionado); preflight no verifica contenido del HTML.
4. Revisar la creación `5786JNL` en la vista previa; confirmar fotografía JPEG/PNG, vivienda corroborada y fecha/hora. Revisar un cierre independiente para `PDF_URL`.
5. Revisar asimismo los contratos de solicitudes mediante pruebas sintéticas; la UI de prueba interactiva actual lista solo incidencias, por lo que NO afirmar que los correos de solicitudes hayan sido visualmente validados.
6. Las 11 recuperaciones retenidas NO se liberan y ningún envío real está autorizado por este documento.

## Pendiente ajeno a este PR: editor y unificador ROOT
Permitir exclusivamente a `profiles.is_root=true` editar datos permitidos de incidencias y consolidar duplicados con auditoría y prueba transaccional. ADMIN no debe ver los controles ni poder invocar la operación del servidor. Caso guía: `NH269WD` anotado 09/12/2026 20:14, matrícula correcta `HM269WD`; mantener 09/12 como principal y convertir registro 10/12/2026 10:17 en seguimiento. No perder ambas fotos, sellos, eventos ni trazabilidad; evitar doble cómputo y nuevos mails. **No se ha aplicado cambio a registros reales.**

## Incidencias cerradas con matrícula registrada — referencia actual (alcance extendido antes del merge)
El operador observó en la previsualización una incidencia **cerrada** con matrícula actualmente registrada, pero `DWELLING = No identificada`. La Edge seguía exigiendo pruebas históricas de titularidad antes de atribuir una vivienda al evento. Esta protección es correcta para el mensaje histórico, pero ocultaba una relación conocida hoy en la pantalla de pruebas.

Se añade un campo **solo a la vista previa ADMIN/ROOT**: `currentDwellingLabel` y `currentDwellingSource`, resueltos con aislamiento de comunidad:
1. Si `incidents.dwelling_id` existe, leer vivienda referida por el expediente, aunque esté cerrado.
2. En su defecto, si `incidents.vehicle_id` existe, leer la vivienda actual de ese vehículo exacto en la misma comunidad.
3. En su defecto, buscar matrícula congelada en `event_snapshot` contra `vehicles.normalized_habitual_plate`, aceptando **exactamente un** vehículo en esa comunidad. Las coincidencias múltiples o cruzadas no identifican vivienda.
4. Si no hay vivienda verificable en la asociación actual, no mostrar ninguna.

La pantalla muestra **Vivienda vinculada actualmente (referencia)** separada de **Vivienda incluida en el correo**. Esto evita que «No identificada» en el mensaje histórico oculte una vivienda actualmente conocida. El mensaje de prueba y su fingerprint siguen usando **solo** `resolveIncidentEmailFields`; no se altera `DWELLING` del correo operativo ni la selección de destinatarios, y no se cambia responsabilidad histórica. Si `DWELLING` fue «No identificada», seguirá así **hasta tener prueba de la asociación en fecha del hecho**. No asumir que estar registrado hoy prueba estarlo entonces.

**Dependencia de despliegue:** esta extensión sí añade un módulo y una respuesta nuevos a la Edge `parking-notifications`, por lo que el frontend de esta versión debe desplegarse de forma coordinada con la Edge, con los flags de envío cerrados. No activar correos ni modificar SQL, Storage o Cron. Pruebas sintéticas: expediente cerrado, coincidencia única, duplicados y otra comunidad. No se consultaron datos de vehículos reales desde Chat.

## Adenda: formato final de DWELLING (decisión 10/12/2026, posterior a #112)

Las secciones anteriores recogen el estado **histórico del PR #111** y ya no describen el último contrato del campo: el PR #112 introdujo un fallback seguro de vivienda actual dentro de `DWELLING`; Edge `parking-notifications` v70 está desplegada (captura del operador). Tras comprobar que esta variable se completaba, el usuario pidió que todas las viviendas de los cuatro mails se muestren como **`Bloque 7, 1 A`**, sin `(vivienda vinculada actualmente; sin constancia histórica)`. La nota de procedencia debe quedar **solo en el panel de prueba**, mediante `dwellingSource` / `dwellingVerified`; no elimina las validaciones de seguridad. PR de formato compacto pendiente y sin desplegar. El preflight de 5 plantillas sigue sin enviar ni verificar el diseño HTML final.

## Actualización 11/12/2026

Tras #115, Edge v74 ACTIVE y `RESEND_PREFLIGHT_API_KEY` configurada; preflight PRE **5/5**: aliases publicados, variables y remitentes coincidentes; ya no aparece HTTP 401. Cuatro gates de envío bloqueados y Cron inactivo. No deducir paridad visual de HTML/CID, enlaces o recepción; no habilitar envíos. La credencial Full access requiere decisión posterior para su revocación sin modificarla automáticamente. Ver [continuidad](CONTINUIDAD_QR_PARKING_2026-12-11_POST_ROLLOUT_PR115.md).


## Entrega 2 (PR #117) — auditoría de huella HTML sin envío
Se amplía el mismo GET autenticado de metadatos de cinco aliases de Resend, sin solicitudes nuevas al proveedor, para calcular **SHA-256 de los bytes UTF-8 del campo `html` devuelto**. La respuesta al navegador solo incluye digest, longitud, variables declaradas no referenciadas y metadatos de versión/borrador; **nunca incluye HTML, credencial o contenido de mensajes**. El contrato anterior 5/5 sigue indicando publicación, remitente y variables. El nuevo diagnóstico no altera `ready` ni aprueba una publicación.

**Limitación esencial:** la huella no demuestra equivalencia visual ni identifica por sí sola cuál es el HTML realmente renderizado para un envío si hay versiones en borrador. Hasta comparar contra los ZIP originales y realizar QA de render sin envío, conservar el estado **HTML no validado visualmente**. La falta de HTML en la respuesta produce huella no disponible, no un falso positivo. Ningún correo, SQL, Cron, secreto o dato real cambia mediante este PR.
