# F11.4 — cierre definitivo de tres incidencias históricas unificadas

**Estado: BORRADOR. No ejecutar SQL remoto, fusionar, desplegar ni enviar correos.**

## Alcance inmutable

| Matrícula | ID del expediente principal | Evento de cierre anterior |
|---|---|---|
| 3265NKS | 82e98a03-9a8f-4a96-bb6f-b3233b769272 | cda9e730-77bd-4ad8-a3d4-b8c43b6bbbd2 |
| 7008MSC | 2014a6da-6004-4356-ae14-49387033ef93 | 7bc637f3-685a-43cf-90ec-e5e76c4d90fb |
| 84MSTL | e4a07773-41f3-4c97-98bf-685db20057cf | 325bed72-0f8f-49fd-b7b5-4ed16c50371c |

Estas tres incidencias vuelven a estar **físicamente unificadas** tras reparación F11.2 V2.
Los principales constan \`Abierta\` con \`closed_at\` histórico. Los tres dispatches
\`incident.closed\` previos son \`pending/held\`, intentos 0, nunca enviados,
sin adjunto ni sello oficial; no hay outbox legacy. Los puntos históricos son 0, 7 y 7.

**3265NKS:** conserva archivos V1/V2 de emisión histórica (inmutables);
no deben ser presentados como PDF vigente. Existen seguimientos posteriores,
incluida una tercera incidencia absorbida: no deshacer ninguna absorción.

## Decisión UX y negocio

- Un expediente por matrícula, todos los seguimientos y fotografías.
- Cierre operativo normal con acción y comentario obligatorios.
- Un solo \`incident.closed\` **nuevo**, enviado una sola vez (owner To, admin CC).
- Un solo PDF **vigente** del nuevo cierre, accesible desde la aplicación.
- Los PDF V1/V2 anteriores se ocultan del expediente actual, no se borran
  físicamente ni se altera la auditoría.
- Puntuación de cierre actual calculada una sola vez; la anterior se conserva
  solo en el archivo histórico y no computa como cierre vigente.
- Sin habilitar cierres repetidos para otros expedientes.

## Verificaciones técnicas realizadas

1. \`parking_notification_dispatch\` tiene \`unique(community_id,event_type,entity_id)\`.
   El trigger productor usa \`ON CONFLICT DO NOTHING\`: **si se deja el evento
   anterior, el próximo cierre no emitirá un evento nuevo**.
2. El cierre se bloquea por \`closed_at IS NOT NULL\`, incluso si \`state='Abierta'\`.
3. \`private.parking_official_seal_opening\` solo sella aperturas recientes:
   \`created_at >= cutoff\`, \`now()-created_at <= 20 minutes\`, sin seguimientos.
4. \`private.parking_official_seal_closing\` exige apertura sellada y cierre
   posterior al corte. Por ello **limpiar solo \`closed_at\` no permite
   asegurar la generación del PDF oficial**.
5. El trigger de compliance calcula puntuación al pasar a \`Cerrada\` o si
   \`compliance_deduction IS NULL\`; la reparación debe distinguir un único
   nuevo cómputo y mantener los valores históricos archivados.
6. Los registros de emisión histórica V1/V2 son inmutables: no actualizarlos
   ni borrarlos.

## Entregables de esta primera revisión del borrador

- \`supabase/migrations/20261223001000_f11_4_historical_closure_archive.sql\`:
  tabla **append-only** limitada a los tres IDs; sin DML sobre incidencias.
- \`tools/f11_4/preview_three_historical_final_closures_READONLY.sql\`:
  auditoría de estado y existencia de apertura sellada.

## Bloqueantes antes de dar el PR por listo

- [ ] Resolver generación de **un PDF nuevo oficial** para los tres
      expedientes pre-cutover, con todas las fotografías y seguimientos.
      No inventar un PDF reconstruido ni modificar sellos antiguos.
- [ ] Definir tratamiento verificable de snapshots y archivos de cierre
      previo, con archivo inmutable antes de liberar la unicidad.
- [ ] Implementar transacción SQL **exacta, aprobada, idempotente y fail-closed**
      para los 3 pares (bloquear filas y validar huellas / estados /
      puntuación / correos pendientes / seguimientos absorbidos).
- [ ] Actualizar exclusivamente las rutas de PDF de estos casos para mostrar
      solo el nuevo cierre vigente.
- [ ] Pruebas SQL y JS: no doble correo/puntos, no alteración de V1/V2,
      historial preservado, nuevas fotos incluidas, sin otros IDs afectados.
- [ ] CI, revisión, aprobación separada de cambio de BD compartida.

**Prohibido:** ejecutar UPDATE/DELETE puntuales, reabrir otras incidencias,
activar cierre automático, enviar pendientes históricos o cambiar F11.2.
