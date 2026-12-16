-- READ ONLY. Supabase SQL Editor. Do not mutate historical notifications.
-- Scope: currently OPEN, non-merged incidents in Urbanizacion Flores de Riviera.
-- Output is review evidence, NOT authorisation for delivery.
SELECT
  i.id AS incidencia_id,
  i.observed_plate AS matricula,
  i.type AS motivo,
  i.occurred_at AT TIME ZONE 'Europe/Madrid' AS fecha_incidencia,
  i.state AS estado_incidencia,
  d.id AS dispatch_id,
  d.origin,
  d.release_state,
  d.state AS estado_correo,
  (i.photo_url IS NOT NULL) AS tiene_foto,
  (d.owner_user_id IS NOT NULL) AS propietario_historico_referenciado,
  EXISTS (
    SELECT 1 FROM public.parking_notification_outbox o
    WHERE o.community_id=i.community_id AND o.entity_id=i.id
      AND o.event_type='incident.created' AND o.state='sent'
  ) AS enviado_legacy,
  -- Further evidence: these comparisons are only preliminary.
  i.created_at AT TIME ZONE 'Europe/Madrid' AS fecha_registro,
  d.event_at AT TIME ZONE 'Europe/Madrid' AS fecha_evento_correo,
  d.type_label AS motivo_evento,
  d.event_snapshot->>'observed_plate' AS matricula_original_observada,
  d.event_snapshot->>'infraction_plate' AS matricula_original_infraccion,
  (d.type_label IS NOT NULL AND d.type_label IS DISTINCT FROM i.type)
    AS motivo_cambiado,
  (d.event_snapshot ? 'observed_plate' AND
    coalesce(d.event_snapshot->>'observed_plate','') IS DISTINCT FROM
    coalesce(i.observed_plate,'')) AS matricula_observada_cambiada,
  (d.event_snapshot ? 'infraction_plate' AND
    coalesce(d.event_snapshot->>'infraction_plate','') IS DISTINCT FROM
    coalesce(i.infraction_plate,'')) AS matricula_infraccion_cambiada,
  (d.owner_user_id IS NOT NULL AND
    d.owner_user_id IS DISTINCT FROM i.responsible_at_event_user_id)
    AS responsable_evento_inconsistente,
  d.provider_message_id IS NOT NULL AS tiene_id_proveedor,
  d.sent_at IS NOT NULL AS tiene_fecha_envio,
  CASE
    WHEN d.id IS NULL THEN 'SIN_DISPATCH'
    WHEN d.origin='recovery' AND d.release_state='held' THEN 'RETENIDO'
    WHEN d.origin='live' AND d.release_state='approved' AND d.state='pending'
      THEN 'REVISAR_LIVE'
    ELSE 'REVISAR_ESTADO'
  END AS clasificacion_preliminar
FROM public.incidents i
LEFT JOIN public.parking_notification_dispatch d
  ON d.community_id=i.community_id AND d.entity_id=i.id
 AND d.event_type='incident.created'
WHERE i.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
  AND i.state='Abierta'
  AND i.merged_into_incident_id IS NULL
ORDER BY i.occurred_at,i.id;
