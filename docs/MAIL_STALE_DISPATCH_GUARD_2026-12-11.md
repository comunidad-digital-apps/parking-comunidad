# Control de eventos de correo obsoletos tras correcciones ROOT/ADMIN
Corte: 11/12/2026. **Solo código versionado; no SQL remoto, no despliegue Edge ni envío.**

## Incidencia comprobada
Un evento `incident.created` de matrícula `9153LZW` conserva `type_label=QR no presentado`, pero la incidencia fue corregida a `Estacionamiento o ubicación indebida`. `parking_notification_dispatch` sigue `pending/approved` por diseño: el evento es histórico e inmutable; cambiar la incidencia no implica reescribir el correo creado antes.

## Corrección
`incident-dispatch-consistency.ts` compara, para eventos de incidencia de apertura y cierre:
- Identidad de la incidencia y comunidad, ausencia de absorción ROOT.
- `type_label` histórico frente a `incidents.type`, normalizando espacios y mayúsculas.
- Matrículas originales `observed_plate` e `infraction_plate` dentro de `event_snapshot` frente a los campos actuales; no reconstruye hechos originales a partir de vehículos actuales.
- Fallo cerrado ante un snapshot sin matrículas verificables.

`admin-mail-test.ts` excluye del selector los eventos desactualizados y los marca `eligible=false` si se solicita una previsualización directa; `sendAdminMailTest` reutiliza esa comprobación después de validar la huella y no invoca a Resend.

El worker agrupado realiza dos comprobaciones, inmediatamente después de reclamar el evento y después de preparar las evidencias, antes de reservar el envío. **Únicamente si el worker llegara a activarse** un evento desactualizado se marcaría `obsolete` con motivo `STALE_INCIDENT_EVENT`; no se borra historial ni se regeneran eventos ni fotografías.

## Alcance operativo
- El estado actual en Supabase **no cambia** por el merge de este PR. Para retirar expedientes antiguos antes de abrir el worker, evaluar candidatos con consultas de solo lectura y acordar una acción específica; no hacer `UPDATE` masivo.
- No se actualizan automáticamente los correos antiguos con el tipo corregido; hacerlo convertiría un evento histórico en otro hecho, con riesgo de avisos incorrectos.
- El usuario deberá refrescar la lista después de desplegar nueva Edge. Para el caso `9153LZW`, no permitir prueba real ni envío operativo con el evento anterior.
- Mantener `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_TEST_MAIL_ENABLED=false` y Cron inactivo.
- Este cambio NO habilita correos, no altera Resend ni el weekly, ni ejecuta unificación, SQL, ni toca las 33 pendientes/11 retenidas.
