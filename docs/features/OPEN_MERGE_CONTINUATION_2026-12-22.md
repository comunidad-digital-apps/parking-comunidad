# Reapertura operativa tras unificación (22/12/2026)

## Decisión funcional confirmada
Si al unificar hay al menos una incidencia **Abierta**, el expediente unificado debe quedar **Abierto**. Cerrada+Cerrada queda Cerrada. Un único expediente visible, con intentos, evidencias, auditoría y ciclos históricos de cierre preservados.

| Principal | Absorbida | Resultado operativo |
|---|---|---|
| Abierta | Abierta | Abierta |
| Abierta | Cerrada | Abierta |
| Cerrada | Abierta | Abierta |
| Cerrada | Cerrada | Cerrada |

### Casos reales en Supabase COMPARTIDO PRE/PRO
- 7008MSC: cerrada `2014a6da-6004-4356-ae14-49387033ef93`, nueva abierta absorbida `d2c36dd8-b677-456a-9bd3-d2878ea2e552`; 7 puntos congelados; última nueva 22/12 posterior al cierre.
- 3265NKS: cerrada `82e98a03-9a8f-4a96-bb6f-b3233b769272`, abierta absorbida `130e67b0-a47f-4c77-b08e-7841479d2d82`; 0 puntos congelados; nueva 18/12 posterior al cierre.
- 84MSTL: cerrada `e4a07773-41f3-4c97-98bf-685db20057cf`, abierta absorbida `1e8299e8-1d10-4fa4-9dd2-7c137cab87e5`; 7 puntos congelados; nueva 12/12 **anterior** al cierre (reapertura por estado abierto de absorbida, no por cronología).

Los tres eventos existentes `incident.closed` en dispatch están `pending/held`, sin attachment ni snapshot oficial en ese dispatch; hay 3, 2 y 2 evidencias asociadas, respectivamente. No inferir ausencia de documentos en otros repositorios/almacenamientos.

## Bloqueos técnicos comprobados en PRE

1. `public.parking_root_incident_maintenance` (migración `20261210204000_root_incident_maintenance.sql`) fusiona sin propagar estado abierto al principal, mueve fotos/seguimientos, y excluye la absorbida del listado.
2. `listIncidents` y `listControlOpenIncidents` en `assets/js/supabase/incidents.js` filtran `merged_into_incident_id`; la absorbida abierta deja de verse. El registro principal cerrado no permite seguimiento (`preview_parking_incident_followup`) ni cierre posterior (`close_parking_incident`).
3. El índice `parkingScore` en `assets/js/compliance.js` trata `Estado = Abierta` usando puntuación de apertura, no los puntos congelados al cierre. Un `UPDATE state='Abierta'` del principal haría perder la penalización histórica visible.
4. `parking_notification_dispatch` tiene `unique(community_id,event_type,entity_id)`; `parking_notification_outbox` también evita segundo `incident.closed` para el mismo caso/destinatario. Un segundo cierre de una misma fila no puede reutilizar esos identificadores sin perder trazabilidad.
5. Documentos oficiales de cierre se sellan contra estado/cierre/evento, con snapshot inmutable. No sobrescribir ni regenerar el anterior a partir del estado mutable.

## Contrato de implementación (pendiente)

- Modelo explícito de **episodios/ciclos de resolución**: conservar el cierre previo (fecha, actor, acción, comentario, puntos congelados, regla, PDF/snapshot y dispatch) como evento histórico inmutable. Proyectar el estado operativo actual del expediente de forma independiente.
- Operación de unificación transaccional, con bloqueo de filas, autorización ROOT/ADMIN según decisión F11, auditoría y regla lógica OR para estado operativo. Comprobar idempotencia/concurrencia y prohibir unificaciones sobre objetos con artefactos `sending`.
- Nuevo seguimiento sobre expediente operativo abierto. El siguiente cierre crea **otro episodio** con identificador nuevo para notificaciones/documento oficial, sin reenviar el anterior ni recontabilizar puntos congelados.
- Interfaz ADMIN/ROOT/OWNER: una ficha visible y abierta, timeline de cierres históricos, fotos e intentos. El índice suma efectos de episodios aplicables sin duplicar la misma observación ni borrar sanciones previas.
- Reparación retroactiva limitada a 3 pares de IDs; preflight estricto, verificación de snapshots/eventos/archivos, transacción auditable, rollback ante drift, resultados antes/después. **No ejecutar remoto sin autorización expresa.**
- Tests: cuatro combinaciones de estados, doble cierre, scoring con histórico, owner/PDF, bloqueos de envío, transacciones concurrentes, F10/F11/DOC-01.

## Situación de entrega

Rama de preparación con contrato y consulta de diagnóstico de solo lectura. **No contiene aún la solución ejecutable y no debe fusionarse ni desplegarse como corrección funcional**. La consulta en `tools/incident-merge/open-merged-cases-readonly.sql` es la referencia para repetir validación, si hiciera falta.
