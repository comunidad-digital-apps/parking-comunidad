-- DOC-01 / 1713MST: immutable closing PDF binding review, READ ONLY.
-- Existing canonical PDF must never be regenerated, overwritten or rebound
-- based solely on PDF size or a metadata-only rerender.
-- Does NOT read private objects, call Edge, create events or send emails.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '15s';

WITH target AS (
  SELECT i.id,i.community_id,i.state,i.closed_at,i.created_at
  FROM public.incidents i
  WHERE i.id='bfbabee0-8795-410b-b934-af9264896cf3'::uuid
), event AS (
  SELECT d.id,d.entity_id,d.community_id,d.event_type,d.event_at,
    d.origin,d.state,d.release_state,d.attachment_path,d.event_snapshot,
    d.created_at
  FROM public.parking_notification_dispatch d
  WHERE d.id='b55f9540-50a6-4278-89b1-ce69739b6164'::uuid
), links AS (
  SELECT
    t.id AS incident_id,t.state AS incident_state,t.closed_at,
    e.id AS dispatch_id,e.state AS dispatch_state,
    e.release_state,e.origin,e.attachment_path,
    (t.state='Cerrada' AND t.closed_at IS NOT NULL) AS incident_is_closed,
    (e.entity_id=t.id AND e.community_id=t.community_id) AS same_incident_and_community,
    (e.event_type='incident.closed' AND e.origin='live'
      AND e.release_state='approved' AND e.state='sent') AS event_is_sent_live_approved,
    (e.event_at IS NOT DISTINCT FROM t.closed_at) AS event_matches_current_closure,
    (e.event_snapshot->'official_document'->>'schema'='parking-official-document-v1'
      AND e.event_snapshot->'official_document'->>'community_id'=t.community_id::text
      AND e.event_snapshot->'official_document'->>'entity_id'=t.id::text
      AND e.event_snapshot->'official_document'->>'event_type'='incident.closed'
      AND (e.event_snapshot->'official_document'->>'event_at')::timestamptz
        IS NOT DISTINCT FROM e.event_at) AS sealed_snapshot_matches,
    t.community_id::text||'/incidents/'||t.id::text||'/informe-oficial.pdf'
      AS canonical_path,
    t.community_id::text||'/incidents/'||t.id::text||'/closing-'||e.id::text||'.pdf'
      AS expected_event_path,
    (SELECT COUNT(*) FROM public.parking_notification_dispatch other
      WHERE other.community_id=t.community_id AND other.entity_id=t.id
        AND other.event_type='incident.closed' AND other.origin='live'
        AND other.event_at=t.closed_at) AS matching_current_closure_dispatches,
    (SELECT COUNT(*) FROM private.parking_f11_4_historical_close_archive a
      WHERE a.incident_id=t.id) AS archived_f11_4_record_count
  FROM target t
  CROSS JOIN event e
), status AS (
  SELECT l.*,
    (c.id IS NOT NULL) AS canonical_exists,
    (v.id IS NOT NULL) AS event_exists,
    c.created_at AS canonical_created_at,
    c.metadata->>'size' AS canonical_size_metadata,
    (l.attachment_path=l.expected_event_path) AS event_attachment_bound
  FROM links l
  LEFT JOIN storage.objects c ON c.bucket_id='parking-private-reports'
    AND c.name=l.canonical_path
  LEFT JOIN storage.objects v ON v.bucket_id='parking-private-reports'
    AND v.name=l.expected_event_path
)
SELECT incident_id,incident_state,dispatch_id,dispatch_state,release_state,origin,
  incident_is_closed,same_incident_and_community,event_is_sent_live_approved,
  event_matches_current_closure,sealed_snapshot_matches,
  matching_current_closure_dispatches,archived_f11_4_record_count,
  canonical_exists,canonical_created_at,canonical_size_metadata,
  event_exists,event_attachment_bound,
  CASE
    WHEN NOT incident_is_closed OR NOT same_incident_and_community
      OR NOT event_is_sent_live_approved OR NOT event_matches_current_closure
      OR NOT sealed_snapshot_matches
      THEN 'STOP_BOUNDARY_OR_SNAPSHOT_MISMATCH'
    WHEN matching_current_closure_dispatches<>1 OR archived_f11_4_record_count<>0
      THEN 'STOP_AMBIGUOUS_OR_ARCHIVED_HISTORY'
    WHEN NOT canonical_exists THEN 'STOP_CANONICAL_MISSING'
    WHEN event_exists AND event_attachment_bound THEN 'EVENT_ALREADY_LINKED'
    WHEN event_exists THEN 'REVIEW_EXISTING_EVENT_OBJECT_UNBOUND'
    ELSE 'DOCUMENT_REVIEW_REQUIRED_NO_EVENT_OBJECT'
  END AS documentary_status,
  'READ_ONLY__NO_REPAIR_AUTHORIZED'::text AS audit_mode
FROM status;

-- A missing target or dispatch yields 0 rows; that is a STOP, not approval.
-- No reconstruction of original history, no migration repair, no outbox send.
ROLLBACK;
