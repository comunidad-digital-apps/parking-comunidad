# F09 / F09.1 — Resultado auditoría RLS y propuesta de implementación

**19/12/2026 · PRE · Estado: propuesta aislada, NO instalada.**

## Evidencia recibida: SQL remoto read-only

- `dwellings_select`: ADMIN/CONTROL pueden consultar viviendas de comunidad autorizada; propietario solamente si `responsible_user_id=auth.uid()`.
- `incidents_select`: ADMIN/CONTROL por comunidad o propietario a través de `private.owns_dwelling(dwelling_id)`.
- `incidents_insert_staff` y `incidents_update_staff`: basados en `private.has_community_role(..., ARRAY['ADMIN','CONTROL'])`.
- Existen triggers `incidents_00_late_dwelling`, `incidents_capture_compliance`, `incidents_capture_responsible`, `parking_grouped_incident_events`, `zz_parking_official_closure_snapshot`, y `vehicles_attribute_late_incidents`.
- La nueva tabla F09 no existe. RLS actual de `incidents` y `dwellings` está activada; los *roles* y condiciones de las policies han sido revisados, pero no los cuerpos internos de todas las funciones de trigger.

## Consecuencia

**NO modificar** `incidents.dwelling_id`, `incidents.related_dwelling_id`, `incidents.vehicle_id`, `responsible_at_event_user_id`, `dwelling_attributed_late`, `compliance_*`, ni propiedades en tablas `vehicles`. Un selector que escribiera en `dwelling_id` ampliaría indebidamente el acceso de propietarios y afectaría a puntuaciones.

## Diseño propuesto

`docs/features/F09_F09_1_SCHEMA_ISOLATED_DRAFT.sql` presenta dos tablas: estado informativo actual y eventos auditados `ADD/REPLACE/WITHDRAW`. El script está fuera de `supabase/migrations` y termina en `ROLLBACK`: **no es una migración lista para aplicar**.

## Criterios imprescindibles antes de activar frontend

1. **CONTROL**: selector solamente para tipo exacto `Matrícula no registrada`; se borra al cambiar de tipo. Vivienda opcional, motivo al elegir. No asociar vehículo registrado.
2. **Alta atómica**: incorporar vínculo solo a incidencias efectivamente nuevas bajo `save_parking_incident_candidates` dentro de una misma transacción; no escribir en flujo BLOCKED/FOLLOWUP_REQUIRED/REUSED ni anexar a expedientes antiguos.
3. **ROOT**: `ADD/REPLACE/WITHDRAW` únicamente sobre incidencias de matrícula no registrada; motivo mínimo de 8 caracteres; confirmación previa; comparar revisión; historial before/after inmutable; impedir corrección de absorbidas sin resolución explícita.
4. **Servidor**: verificar rol, comunidad, tipo y matrícula en SQL (no confiar en campos JS), consistencia de `community_id` en los 3 objetos y revalidación tras bloqueo concurrente. No ofrecer grants directos para las tablas.
5. **Propietario**: ningún nuevo camino SELECT/ownerBundle/puntuación/notificaciones por relación informativa; no cambiar PDFs oficiales históricos.
6. **Pruebas aisladas**: roles CONTROL/ADMIN/ROOT/PROPIETARIO, vivienda de otra comunidad, matrícula registrada, no-op, borrado lógico, concurrencia, idempotencia, multi-candidatos y cero cambios sobre `incidents`/PDF/score.

## Bloqueos y siguiente gate

- Inspeccionar definiciones SQL vigentes de `private.insert_parking_incident_candidate` y RPC `save_parking_incident_candidates` (ya se conoce el código versionado, verificar remoto si cambia).
- Confirmar FKs y existencia de `public.communities(id)`, diseño de auditoría y roles reales. La propuesta SQL incluye hipótesis que todavía no se han probado contra una BD aislada.
- Codificar y comprobar RPC + pruebas en Postgres aislado (no el Supabase compartido).
- Solo tras revisión y aprobación explícita se podrá aplicar migración a backend compartido y activar UI PRE.

## Estado

PR #212: contrato/validaciones fusionadas. PR #213: herramienta read-only fusionada. **Este PR: solo propuesta de modelo de datos y análisis de políticas.** No se ha tocado SQL remoto, Edge, cron, emails, scoring ni PDFs.
