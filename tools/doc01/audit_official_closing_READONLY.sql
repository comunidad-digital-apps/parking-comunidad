-- DOC-01 / 2026-12-23: READ-ONLY inventory of CURRENT closed incidents.
-- Execute manually in Supabase SQL Editor (privileged read access).
-- PRE and PRO share ONE database. Do not execute data changes or PDF actions.
-- DO NOT copy results containing incident IDs outside the authorized review.
-- ARCHIVED F11.4 old closings are NOT current closures.
-- No calls to Edge Functions, Resend, generate/prepare PDF, or secrets.
BEGIN TRANSACTION READ ONLY;

-- 1) Authoritative cutover and installed trigger inventory.
SELECT 'cutover' AS audit_item,
       enabled_since AS observed_at,
       NULL::text AS details
FROM private.parking_official_document_cutover
WHERE singleton = true
UNION ALL
SELECT 'closure_trigger' AS audit_item,
       NULL::timestamptz AS observed_at,
       t.tgname || ': ' || CASE WHEN t.tgenabled = 'D' THEN 'DISABLED' ELSE 'ENABLED' END
FROM pg_trigger t
JOIN pg_class c ON c.oid = t.tgrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname = 'incidents'
  AND NOT t.tgisinternal AND t.tgname IN (
    'zz_parking_official_closure_snapshot',
    'zzz_parking_f11_4_definitive_close'
  )
ORDER BY audit_item,details;

-- 2) Post-cutover current closings ONLY (one row per incident).
-- Historical events with an obsolete or superseded close timestamp cannot
-- qualify as the current closing dispatch.
WITH cutoff AS (
 SELECT enabled_since AS ts
 FROM private.parking_official_document_cutover WHERE singleton = true
), current_closed AS (
 SELECT i.id, i.community_id, i.closed_at,
        (SELECT d.id
           FROM public.parking_notification_dispatch d
          WHERE d.entity_id=i.id AND d.community_id=i.community_id
            AND d.event_type='incident.closed' AND d.origin='live'
            AND d.event_at=i.closed_at
          ORDER BY d.created_at DESC,d.id DESC LIMIT 1) AS dispatch_id
 FROM public.incidents i CROSS JOIN cutoff c
 WHERE i.state='Cerrada' AND i.closed_at IS NOT NULL AND i.closed_at >= c.ts
), classified AS (
 SELECT i.id, i.community_id, i.closed_at, d.id AS dispatch_id,
        d.state AS dispatch_state,d.release_state,
        d.event_snapshot->'official_document'->>'schema' AS snapshot_schema,
        d.attachment_path,
        i.community_id::text||'/incidents/'||i.id::text||
          '/informe-oficial.pdf' AS canonical_path,
        CASE WHEN d.id IS NOT NULL THEN
          i.community_id::text||'/incidents/'||i.id::text||
          '/closing-'||d.id::text||'.pdf'
        END AS expected_event_path,
        EXISTS (
          SELECT 1 FROM storage.objects o
           WHERE o.bucket_id='parking-private-reports'
             AND o.name=i.community_id::text||'/incidents/'||i.id::text||
               '/informe-oficial.pdf'
        ) AS canonical_exists,
        EXISTS (
          SELECT 1 FROM storage.objects o
           WHERE o.bucket_id='parking-private-reports'
             AND d.id IS NOT NULL
             AND o.name=i.community_id::text||'/incidents/'||i.id::text||
               '/closing-'||d.id::text||'.pdf'
        ) AS event_exists
 FROM current_closed i
 LEFT JOIN public.parking_notification_dispatch d ON d.id=i.dispatch_id
), inventory AS (
 SELECT *,
 CASE
   WHEN dispatch_id IS NULL THEN '01_NO_CURRENT_CLOSING_DISPATCH'
   WHEN snapshot_schema IS DISTINCT FROM 'parking-official-document-v1'
     THEN '02_MISSING_SEALED_SNAPSHOT'
   WHEN attachment_path IS NOT NULL
     AND attachment_path IS DISTINCT FROM expected_event_path
     THEN '03_WRONG_EVENT_ATTACHMENT_PATH'
   WHEN NOT canonical_exists AND NOT event_exists
     THEN '04_BOTH_PDFS_MISSING'
   WHEN NOT canonical_exists THEN '05_CANONICAL_PDF_MISSING'
   WHEN NOT event_exists THEN '06_EVENT_PDF_MISSING'
   WHEN attachment_path IS NULL THEN '07_EVENT_EXISTS_BUT_UNBOUND'
   ELSE '00_DOCUMENT_PATHS_READY'
 END AS audit_status
 FROM classified
)
SELECT audit_status,COUNT(*) AS incident_count,
       COUNT(*) FILTER(WHERE release_state='approved') AS approved_dispatches,
       COUNT(*) FILTER(WHERE release_state='held') AS held_dispatches,
       COUNT(*) FILTER(WHERE dispatch_state='sent') AS sent_dispatches,
       MIN(closed_at) AS earliest_closure,
       MAX(closed_at) AS latest_closure
FROM inventory
GROUP BY audit_status
ORDER BY audit_status;

-- 3) Details ONLY for problematic current closings (no personal data).
WITH cutoff AS (
 SELECT enabled_since AS ts FROM private.parking_official_document_cutover
 WHERE singleton=true
), closings AS (
 SELECT i.id,i.community_id,i.closed_at,d.id AS dispatch_id,
        d.state AS dispatch_state,d.release_state,d.attachment_path,
        d.event_snapshot->'official_document'->>'schema' AS snapshot_schema,
        i.community_id::text||'/incidents/'||i.id::text||
          '/informe-oficial.pdf' AS canonical_path,
        i.community_id::text||'/incidents/'||i.id::text||
          '/closing-'||d.id::text||'.pdf' AS event_path
 FROM public.incidents i CROSS JOIN cutoff c
 LEFT JOIN LATERAL (
   SELECT x.* FROM public.parking_notification_dispatch x
   WHERE x.entity_id=i.id AND x.community_id=i.community_id
     AND x.event_type='incident.closed' AND x.origin='live'
     AND x.event_at=i.closed_at
   ORDER BY x.created_at DESC,x.id DESC LIMIT 1
 ) d ON true
 WHERE i.state='Cerrada' AND i.closed_at IS NOT NULL AND i.closed_at >= c.ts
), checked AS (
 SELECT c.*,
   EXISTS (SELECT 1 FROM storage.objects o
     WHERE o.bucket_id='parking-private-reports'
       AND o.name=c.canonical_path) AS canonical_exists,
   EXISTS (SELECT 1 FROM storage.objects o
     WHERE o.bucket_id='parking-private-reports'
       AND o.name=c.event_path) AS event_exists
 FROM closings c
)
SELECT id AS incident_id,closed_at,dispatch_id,dispatch_state,release_state,
       snapshot_schema,
       attachment_path IS NOT NULL AS event_bound,
       canonical_exists,event_exists
FROM checked
WHERE dispatch_id IS NULL
   OR snapshot_schema IS DISTINCT FROM 'parking-official-document-v1'
   OR (attachment_path IS NOT NULL AND attachment_path IS DISTINCT FROM event_path)
   OR NOT canonical_exists OR NOT event_exists OR attachment_path IS NULL
ORDER BY closed_at DESC,incident_id;

-- 4) Historical issuance and archived old closure inventory.
-- Counts ONLY. A historical PDF is not proof of an original closure snapshot.
SELECT 'historical_v1' AS kind, COUNT(*) AS items
FROM public.parking_historical_pdf_issuances
UNION ALL
SELECT 'historical_v2',COUNT(*)
FROM public.parking_historical_pdf_corrections
UNION ALL
SELECT 'archived_f11_4_closures',COUNT(*)
FROM private.parking_f11_4_historical_close_archive;

-- 5) Exceptional cases: current state only. NEVER UPDATE.
SELECT i.id AS incident_id, i.state, i.closed_at,
       i.community_id, a.incident_id IS NOT NULL AS has_archived_closure
FROM public.incidents i
LEFT JOIN private.parking_f11_4_historical_close_archive a
  ON a.incident_id=i.id
WHERE i.id IN (
 '82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid, -- 3265NKS
 '2014a6da-6004-4356-ae14-49387033ef93'::uuid, -- 7008MSC
 'e4a07773-41f3-4c97-98bf-685db20057cf'::uuid  -- 84MSTL
)
ORDER BY i.id;

ROLLBACK;
