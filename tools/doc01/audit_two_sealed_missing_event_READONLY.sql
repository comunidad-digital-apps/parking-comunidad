-- DOC-01B - 2026-12-23: forensic READ-ONLY diagnostics for TWO specific
-- post-cutover closures with sealed snapshots and existing canonical PDFs.
-- Does NOT render PDFs, hash/download object bytes, mutate dispatches, invoke
-- Edge, release held mail, or rewrite historic evidence.
-- Execute each SELECT SEPARATELY in Supabase SQL Editor to see each result set.
-- The result contains identifiers only; never export the raw event_snapshot,
-- email recipients, signed URLs or private photographs.
BEGIN TRANSACTION READ ONLY;

-- Q1: join real current closing to the exact live dispatch and original
-- opening. Flags only; verifies snapshot-event boundary WITHOUT dumping data.
WITH targets(incident_id) AS (
 VALUES
 ('2a5ca6e9-fd81-41e9-847a-79b905e05eb0'::uuid),
 ('bfbabee0-8795-410b-b934-af9264896cf3'::uuid)
)
SELECT
 i.id AS incident_id,
 i.state AS current_state,
 i.created_at AS original_created_at,
 i.closed_at AS current_closed_at,
 c.enabled_since AS official_cutover,
 i.created_at >= c.enabled_since AS created_after_cutover,
 i.closed_at >= c.enabled_since AS closed_after_cutover,
 d.id AS closing_dispatch_id,
 d.state AS dispatch_state,
 d.release_state,
 d.origin,
 d.event_at AS dispatch_event_at,
 d.event_at IS NOT DISTINCT FROM i.closed_at AS event_time_matches_close,
 d.event_snapshot->'official_document'->>'schema' AS closing_schema,
 (d.event_snapshot->'official_document'->>'community_id')=i.community_id::text
    AS snapshot_community_matches,
 (d.event_snapshot->'official_document'->>'entity_id')=i.id::text
    AS snapshot_incident_matches,
 (d.event_snapshot->'official_document'->>'event_type')='incident.closed'
    AS snapshot_is_closing,
 (d.event_snapshot->'official_document'->>'event_at')::timestamptz IS NOT DISTINCT FROM d.event_at
    AS snapshot_time_matches_dispatch,
 jsonb_typeof(d.event_snapshot->'official_document'->'case'->'Fotos') AS initial_evidence_format,
 jsonb_array_length(CASE WHEN jsonb_typeof(d.event_snapshot->'official_document'->'case'->'Fotos')='array'
    THEN d.event_snapshot->'official_document'->'case'->'Fotos' ELSE '[]'::jsonb END)
    AS initial_evidence_count,
 jsonb_typeof(d.event_snapshot->'official_document'->'case'->'Seguimientos') AS followups_format,
 jsonb_array_length(CASE WHEN jsonb_typeof(d.event_snapshot->'official_document'->'case'->'Seguimientos')='array'
    THEN d.event_snapshot->'official_document'->'case'->'Seguimientos' ELSE '[]'::jsonb END)
    AS followups_count,
 (d.attachment_path IS NOT NULL) AS dispatch_has_attachment,
 d.created_at AS dispatch_created_at
FROM targets t
JOIN public.incidents i ON i.id=t.incident_id
CROSS JOIN private.parking_official_document_cutover c
LEFT JOIN LATERAL (
 SELECT x.* FROM public.parking_notification_dispatch x
 WHERE x.community_id=i.community_id AND x.entity_id=i.id
   AND x.event_type='incident.closed' AND x.origin='live'
   AND x.event_at=i.closed_at
 ORDER BY x.created_at DESC,x.id DESC LIMIT 1
) d ON true
WHERE c.singleton=true
ORDER BY i.id;

-- Q2: object metadata only. Size/mimetype/eTag are NOT cryptographic proof
-- of PDF identity. Created time before closing strongly suggests a mismatch.
WITH targets(incident_id) AS (
 VALUES
 ('2a5ca6e9-fd81-41e9-847a-79b905e05eb0'::uuid),
 ('bfbabee0-8795-410b-b934-af9264896cf3'::uuid)
), closures AS (
 SELECT i.id,i.community_id,i.closed_at,d.id AS dispatch_id,
   d.attachment_path,
   i.community_id::text||'/incidents/'||i.id::text||'/informe-oficial.pdf' AS canonical_path,
   CASE WHEN d.id IS NOT NULL THEN
     i.community_id::text||'/incidents/'||i.id::text||'/closing-'||d.id::text||'.pdf'
   END AS event_path
 FROM targets t JOIN public.incidents i ON i.id=t.incident_id
 LEFT JOIN LATERAL (
 SELECT x.id,x.attachment_path FROM public.parking_notification_dispatch x
 WHERE x.community_id=i.community_id AND x.entity_id=i.id
   AND x.event_type='incident.closed' AND x.origin='live'
   AND x.event_at=i.closed_at
 ORDER BY x.created_at DESC,x.id DESC LIMIT 1
 ) d ON true
)
SELECT c.id AS incident_id,c.closed_at,c.dispatch_id,
 o.kind AS pdf_kind,
 (s.id IS NOT NULL) AS object_exists,
 s.created_at AS object_created_at,
 s.updated_at AS object_updated_at,
 (s.created_at < c.closed_at) AS stored_before_closure,
 s.metadata->>'size' AS metadata_size,
 s.metadata->>'mimetype' AS metadata_mimetype,
 (s.metadata->>'eTag' IS NOT NULL) AS has_etag_metadata,
 (c.attachment_path=o.path) AS dispatch_bound_to_this_object
FROM closures c
CROSS JOIN LATERAL (
 VALUES ('canonical',c.canonical_path),('event',c.event_path)
) o(kind,path)
LEFT JOIN storage.objects s ON s.bucket_id='parking-private-reports'
  AND s.name=o.path
ORDER BY c.id,o.kind;

-- Q3: count of dispatches per incident and closure event. Helps detect
-- duplicate sent events, legacy dispatches or a mismatched event timestamp.
WITH targets(incident_id) AS (
 VALUES
 ('2a5ca6e9-fd81-41e9-847a-79b905e05eb0'::uuid),
 ('bfbabee0-8795-410b-b934-af9264896cf3'::uuid)
)
SELECT i.id AS incident_id,d.event_type,d.origin,d.state,d.release_state,
 COUNT(*) AS dispatch_count,
 COUNT(*) FILTER(WHERE d.attachment_path IS NOT NULL) AS bound_count,
 COUNT(*) FILTER(
   WHERE d.event_snapshot->'official_document'->>'schema'='parking-official-document-v1'
 ) AS sealed_count,
 MIN(d.created_at) AS earliest_dispatch_created,
 MAX(d.created_at) AS latest_dispatch_created
FROM targets t
JOIN public.incidents i ON i.id=t.incident_id
LEFT JOIN public.parking_notification_dispatch d
  ON d.entity_id=i.id AND d.community_id=i.community_id
  AND d.event_type IN ('incident.created','incident.closed')
GROUP BY i.id,d.event_type,d.origin,d.state,d.release_state
ORDER BY i.id,d.event_type,d.state;

ROLLBACK;
