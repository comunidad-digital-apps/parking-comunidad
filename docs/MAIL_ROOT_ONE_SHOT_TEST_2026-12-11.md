> **Vigencia (11/12/2026):** conservar el registro historico; [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) prevalece para decisiones de release.

# Prueba de correo ROOT con destinatario externo fijo — 11/12/2026

## Decisión funcional
La pestaña **Configuración → Pruebas de correo** es exclusiva de ROOT. Una cuenta ADMIN ordinaria no la ve y tampoco puede invocar `adminMailTest` ni `adminMailPreflight` por el router, ni utilizar la Edge directamente. La gestión técnica de Sistema conserva su control de acceso independiente.

ROOT puede listar, previsualizar y —solo después de autorización operacional expresa— **enviar un único correo de prueba** a un destinatario específico configurado en los secretos de la Edge. La dirección del destinatario **NO** se recibe del navegador ni se deriva de la identidad `root.invalid`. No se incorpora ninguna dirección privada ni UUID real al código o a las pruebas.

## Configuración de prueba (no aplicar durante el merge)
Al configurar la Edge, solo después de confirmar destinatario, incidente/evento y enlace a PRO:

| Secreto | Valor esperado durante la prueba |
|---|---|
| `PARKING_TEST_MAIL_ALLOWED_ROOT_ID` | UUID de la sesión ROOT real (recuperado y comprobado de `profiles`) |
| `PARKING_TEST_MAIL_ALLOWED_EMAIL` | Única dirección de destino expresamente autorizada |
| `PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS` | UUID **único** del dispatch revisado |
| `PARKING_TEST_MAIL_LINKS_VERIFIED` | `true` únicamente tras verificar enlaces |
| `PARKING_TEST_MAIL_ENABLED` | `true` exclusivamente durante la prueba |

Conservar invariablemente: `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_EMAIL_DRY_RUN=true`, Cron inactivo. Nunca asignar al destinatario una lista de direcciones ni un campo editable. El nombre `PARKING_TEST_MAIL_ALLOWED_ADMIN_ID` queda **obsoleto** para este circuito y no autoriza la prueba ROOT.

Si no hay ROOT validado, destinatario permitido, evento elegible o gate firmado, el botón de enviar permanece desactivado; la previsualización no muestra dirección falsa de envío. La Edge vuelve a comprobar evento, destinatario, huella y evidencia inmediatamente antes de reservar el envío.

## Procedimiento de autorización
1. Confirmar despliegue de la Edge posterior a este PR en el backend compartido y actualizar PRE. El merge del frontend **no** actualiza Edge.
2. Acceder con ROOT a `Configuración → Pruebas de correo`. Una sesión ADMIN no debe mostrar esa pestaña ni superar sus rutas.
3. Elegir un evento de creación coherente y no absorbido (excluir eventos cuyo tipo o matrícula hayan cambiado), verificar matrícula, motivo, vivienda, foto y enlace a PRO. Confirmar identidad ROOT y destinatario externo exacto **fuera del código**.
4. Revisar y aprobar separadamente la escritura de los secretos de prueba y sus valores. Solo entonces habilitar temporalmente `PARKING_TEST_MAIL_ENABLED` y la allowlist de ROOT, destino y dispatch **únicos**.
5. Refrescar previsualización: `Destino del posible correo de prueba` debe mostrar el correo autorizado, **sin CC**; `sendEnabled` solo se habilita con todos los gates. El usuario confirma envío exacto y escribe `ENVIAR PRUEBA`.
6. El backend crea reserva única privada con `upsert=false`. Si existe reserva, no se reenvía. Una respuesta Resend `accepted` **no acredita entrega**. Si hay timeout u otro resultado incierto, **no reintentar**, conciliar con Resend.
7. Tras comprobar recepción en el buzón, restablecer `PARKING_TEST_MAIL_ENABLED=false` y retirar allowlist de destinatario, ROOT y evento. Nunca cambiar el kill switch operativo ni Cron como consecuencia de una prueba.
8. Registrar el resultado, huella y confirmación de recepción sin credenciales ni datos personales en GitHub.

## Límites
- El circuito no lee ni modifica la cola real más allá de consultar el evento para preview; no envía al propietario ni al CC original. No modifica `parking_notification_dispatch`.
- El guard de coherencia de PR #121 sigue vigente; un evento histórico corregido o absorbido no puede enviarse.
- Los pendientes históricos, recovery/held, weekly y solicitudes no se liberan ni se publican por esta prueba.
- No hacer migraciones, cambios en producción frontend, publicación de plantillas Resend ni activación automática.
- No aplicar cambios externos ni enviar email hasta aprobación específica del operador tras revisar el contenido y destinatario exactos.

## Resultado operativo 11/12/2026
La prueba `incident.created` de `1321LBC` dirigida exclusivamente a `parkinggestioncomunidad@gmail.com` sin CC fue recibida según captura del operador, con motivo, matrícula, vivienda, fecha/hora y fotografía. Después se confirmó `PARKING_TEST_MAIL_ENABLED=false` y la eliminación de los cuatro secretos temporales (`PARKING_TEST_MAIL_ALLOWED_ROOT_ID`, `PARKING_TEST_MAIL_ALLOWED_EMAIL`, `PARKING_TEST_MAIL_ALLOWED_DISPATCH_IDS`, `PARKING_TEST_MAIL_LINKS_VERIFIED`). No repetir el envío ni el alta. No se consumió la cola ni se envió al propietario. Estado `delivered` específico en Resend todavía no contrastado aparte. [Estado vigente](ESTADO_OPERATIVO_2026-12-11.md).
