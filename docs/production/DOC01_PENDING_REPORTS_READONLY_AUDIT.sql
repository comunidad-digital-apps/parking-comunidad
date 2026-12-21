-- DOC-01: ONLY READ 23 closed incidents lacking the canonical sealed PDF.
-- This report never writes, uploads, reissues or releases email.
-- Cutoff classification uses CLOSED_AT, NOT CREATED_AT.
WITH cutoff AS (
 SELECT enabled_since
 FROM private.parking_official_document_cutover
 WHERE singleton = true
),
cases AS (
 SELECT i.id, i.community_id,
   COALESCE(NULLIF(i.observed_plate,''),i.infraction_plate) AS matricula,
   i.created_at, i.closed_at, i.photo_url,
   CASE WHEN i.closed_at < c.enabled_since
     THEN 'HISTORICO_CERRADO_PRE_CORTE'
     ELSE 'CIERRE_POST_CORTE_REQUIERE_INVESTIGACION'
   END AS grupo
 FROM public.incidents i
 CROSS JOIN cutoff c
 WHERE i.community_id='0068edd8-0a83-4579-a9c1-1a3e099c8512'::uuid
   AND i.state='Cerrada'
   AND i.merged_into_incident_id IS NULL
   AND NOT EXISTS (
     SELECT 1 FROM storage.objects o
     WHERE o.bucket_id='parking-private-reports'
       AND o.name = i.community_id::text || '/incidents/' ||
                     i.id::text || '/informe-oficial.pdf'
   )
   AND NOT EXISTS (
     SELECT 1 FROM public.parking_historical_pdf_issuances h
     WHERE h.incident_id=i.id
   )
)
SELECT
 c.id AS incidencia_id,
 c.matricula,
 c.grupo,
 c.created_at AT TIME ZONE 'Europe/Madrid' AS apertura_madrid,
 c.closed_at AT TIME ZONE 'Europe/Madrid' AS cierre_madrid,
 (SELECT count(*) FROM public.parking_notification_dispatch d
  WHERE d.community_id=c.community_id AND d.entity_id=c.id
   AND d.event_type='incident.closed' AND d.origin='live'
 ) AS eventos_cierre,
 (SELECT count(*) FROM public.parking_notification_dispatch d
  WHERE d.community_id=c.community_id AND d.entity_id=c.id
   AND d.event_type='incident.closed' AND d.origin='live'
   AND d.event_at=c.closed_at
 ) AS eventos_cierre_fecha_exacta,
 (SELECT count(*) FROM public.parking_notification_dispatch d
  WHERE d.community_id=c.community_id AND d.entity_id=c.id
   AND d.event_type='incident.closed' AND d.state='sent'
 ) AS cierres_enviados,
 EXISTS (
  SELECT 1 FROM public.parking_notification_dispatch d
  WHERE d.community_id=c.community_id AND d.entity_id=c.id
    AND d.event_type='incident.closed'
    AND d.event_snapshot->'official_document'->>'schema'
        = 'parking-official-document-v1'
 ) AS cierre_sellado,
 (SELECT count(*) FROM public.file_objects f
  WHERE f.community_id=c.community_id
    AND (f.incident_id=c.id OR f.followup_id IN (
     SELECT sf.id FROM public.incident_followups sf
     WHERE sf.incident_id=c.id
    ))
 ) AS evidencias_registradas,
 (SELECT count(*) FROM public.file_objects f
  WHERE f.community_id=c.community_id
    AND (f.incident_id=c.id OR f.followup_id IN (
     SELECT sf.id FROM public.incident_followups sf
     WHERE sf.incident_id=c.id
    ))
    AND NOT EXISTS (
     SELECT 1 FROM storage.objects o
     WHERE o.bucket_id=f.bucket_id AND o.name=f.object_path
    )
 ) AS evidencias_ausentes,
 EXISTS (
  SELECT 1 FROM public.file_objects f
  JOIN storage.objects o
    ON o.bucket_id=f.bucket_id AND o.name=f.object_path
  WHERE f.community_id=c.community_id
    AND f.incident_id=c.id
    AND f.bucket_id='parking-private'
    AND c.photo_url IN (f.object_path,'storage:'||f.object_path)
 ) AS foto_inicial_validada
FROM cases c
ORDER BY
 CASE WHEN c.grupo='HISTORICO_CERRADO_PRE_CORTE' THEN 0 ELSE 1 END,
 c.closed_at, c.matricula, c.id;
