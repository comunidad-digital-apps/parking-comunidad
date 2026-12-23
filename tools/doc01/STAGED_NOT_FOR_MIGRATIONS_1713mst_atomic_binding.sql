-- STAGED DESIGN ONLY: NOT A MIGRATION. DO NOT EXECUTE AGAINST PRO/PRE.
-- Review + isolated PostgreSQL tests required before a separate install PR.
-- The PDF must first have been copied with upsert:false and independently
-- verified byte-for-byte; this SQL cannot inspect private Storage object bytes.
-- Target: ONLY 1713MST, immutable incident.closed event and sent dispatch.
-- No calls to email functions, no writes to public.incidents, no changes
-- to dispatch state/release_state/attempts, no historical reconstruction.
BEGIN;
CREATE OR REPLACE FUNCTION private.parking_doc01_bind_1713mst_event(
  p_community_id uuid,
  p_event_path text,
  p_canonical_sha256 text,
  p_reviewer_reference text
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $rpc$
DECLARE
  v_incident public.incidents%rowtype;
  v_dispatch public.parking_notification_dispatch%rowtype;
  v_expected_path text;
  v_canonical_path text;
  v_snapshot jsonb;
  v_updated integer;
  v_audit_id uuid;
BEGIN
  -- Bearer service_role only, with no executable public/authenticated grants.
  -- No owner/control/admin client may reach this routine.
  IF coalesce(auth.role(),'')<>'service_role' THEN
    RAISE EXCEPTION 'DOC01_BIND_FORBIDDEN';
  END IF;
  IF p_community_id IS NULL OR
     (p_canonical_sha256 IS NULL OR p_canonical_sha256 !~ '^[0-9a-f]{64}
     length(btrim(coalesce(p_reviewer_reference,'')))<12 THEN
    RAISE EXCEPTION 'DOC01_BIND_REVIEW_EVIDENCE_REQUIRED';
  END IF;
  -- Exact IDs only; no generic bulk or arbitrary event binding facility.
  SELECT * INTO STRICT v_incident FROM public.incidents
   WHERE id='bfbabee0-8795-410b-b934-af9264896cf3'::uuid
     AND community_id=p_community_id
   FOR UPDATE;
  SELECT * INTO STRICT v_dispatch FROM public.parking_notification_dispatch
   WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164'::uuid
     AND community_id=p_community_id AND entity_id=v_incident.id
   FOR UPDATE;
  v_expected_path=p_community_id::text||'/incidents/'||v_incident.id::text||
    '/closing-'||v_dispatch.id::text||'.pdf';
  v_canonical_path=p_community_id::text||'/incidents/'||v_incident.id::text||
    '/informe-oficial.pdf';
  IF p_event_path IS DISTINCT FROM v_expected_path THEN
    RAISE EXCEPTION 'DOC01_BIND_EVENT_PATH_MISMATCH';
  END IF;
  IF v_incident.state<>'Cerrada' OR v_incident.closed_at IS NULL
      OR v_incident.merged_into_incident_id IS NOT NULL OR
     v_dispatch.state<>'sent' OR v_dispatch.release_state<>'approved' OR
     v_dispatch.origin<>'live' OR
     v_dispatch.event_type<>'incident.closed' OR
     v_dispatch.event_at IS DISTINCT FROM v_incident.closed_at THEN
    RAISE EXCEPTION 'DOC01_BIND_CLOSURE_BOUNDARY_CHANGED';
  END IF;
  v_snapshot=v_dispatch.event_snapshot->'official_document';
  IF v_snapshot IS NULL OR
     v_snapshot->>'schema' IS DISTINCT FROM 'parking-official-document-v1' OR
     v_snapshot->>'community_id' IS DISTINCT FROM p_community_id::text OR
     v_snapshot->>'entity_id' IS DISTINCT FROM v_incident.id::text OR
     v_snapshot->>'event_type' IS DISTINCT FROM 'incident.closed' OR
     (v_snapshot->>'event_at')::timestamptz IS DISTINCT FROM v_dispatch.event_at THEN
    RAISE EXCEPTION 'DOC01_BIND_SNAPSHOT_CHANGED';
  END IF;
  IF EXISTS (
    SELECT 1 FROM private.parking_f11_4_historical_close_archive a
     WHERE a.incident_id=v_incident.id
  ) THEN RAISE EXCEPTION 'DOC01_BIND_HISTORIC_ARCHIVE'; END IF;
  IF (SELECT count(*) FROM public.parking_notification_dispatch d
       WHERE d.community_id=p_community_id AND d.entity_id=v_incident.id
       AND d.event_type='incident.closed' AND d.origin='live'
       AND d.event_at=v_incident.closed_at)<>1 THEN
    RAISE EXCEPTION 'DOC01_BIND_DUPLICATE_CLOSING_EVENT';
  END IF;
  -- Require both immutable objects present in the expected private bucket.
  -- SHA-256 cannot be established from storage.objects metadata: the approved
  -- external adapter must verify bytes before calling this routine.
  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o WHERE o.bucket_id='parking-private-reports'
      AND o.name=v_canonical_path AND o.metadata->>'size'='533548'
  ) OR NOT EXISTS (
    SELECT 1 FROM storage.objects o WHERE o.bucket_id='parking-private-reports'
      AND o.name=v_expected_path AND o.metadata->>'size'='533548'
  ) THEN
    RAISE EXCEPTION 'DOC01_BIND_STORAGE_OBJECTS_NOT_VERIFIED';
  END IF;
  -- Safe retry: an existing correct link is a no-op, never an audit duplicate.
  IF v_dispatch.attachment_path=v_expected_path THEN
    RETURN jsonb_build_object('linked',true,'audited',true,'already_linked',true);
  END IF;
  IF v_dispatch.attachment_path IS NOT NULL THEN
    RAISE EXCEPTION 'DOC01_BIND_EXISTING_DIFFERENT_ATTACHMENT';
  END IF;
  UPDATE public.parking_notification_dispatch
    SET attachment_path=v_expected_path
    WHERE id=v_dispatch.id AND community_id=p_community_id
      AND state='sent' AND release_state='approved' AND origin='live'
      AND attachment_path IS NULL;
  GET DIAGNOSTICS v_updated=ROW_COUNT;
  IF v_updated<>1 THEN RAISE EXCEPTION 'DOC01_BIND_STALE_DISPATCH'; END IF;
  -- Same DB transaction as update. Any audit insert failure rolls back link.
  INSERT INTO public.audit_log (
    community_id,action,entity,entity_id,field,
    previous_value,new_value,observations,metadata
  ) VALUES (
    p_community_id,'DOC01_EVENT_PDF_BINDING','parking_notification_dispatch',
    v_dispatch.id::text,'attachment_path',NULL,v_expected_path,
    '1713MST: immutable canonical exact-byte event binding after independent review',
    jsonb_build_object('incident_id',v_incident.id,
      'dispatch_id',v_dispatch.id,'canonical_sha256',p_canonical_sha256,
      'reviewer_reference',p_reviewer_reference,'immutable_copy',true,
      'previous_dispatch_state','sent','no_mail_reissued',true)
  ) RETURNING id INTO v_audit_id;
  IF v_audit_id IS NULL THEN
    RAISE EXCEPTION 'DOC01_BIND_AUDIT_FAILED';
  END IF;
  RETURN jsonb_build_object('linked',true,'audited',true,
    'already_linked',false,'audit_id',v_audit_id);
END;
$rpc$;
REVOKE ALL ON FUNCTION private.parking_doc01_bind_1713mst_event(
 uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION private.parking_doc01_bind_1713mst_event(
 uuid,text,text,text) TO service_role;
-- Do not run even in a test deployment without separate authorization.
ROLLBACK;
) OR
     length(btrim(coalesce(p_reviewer_reference,'')))<12 THEN
    RAISE EXCEPTION 'DOC01_BIND_REVIEW_EVIDENCE_REQUIRED';
  END IF;
  -- Exact IDs only; no generic bulk or arbitrary event binding facility.
  SELECT * INTO STRICT v_incident FROM public.incidents
   WHERE id='bfbabee0-8795-410b-b934-af9264896cf3'::uuid
     AND community_id=p_community_id
   FOR UPDATE;
  SELECT * INTO STRICT v_dispatch FROM public.parking_notification_dispatch
   WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164'::uuid
     AND community_id=p_community_id AND entity_id=v_incident.id
   FOR UPDATE;
  v_expected_path=p_community_id::text||'/incidents/'||v_incident.id::text||
    '/closing-'||v_dispatch.id::text||'.pdf';
  v_canonical_path=p_community_id::text||'/incidents/'||v_incident.id::text||
    '/informe-oficial.pdf';
  IF p_event_path IS DISTINCT FROM v_expected_path THEN
    RAISE EXCEPTION 'DOC01_BIND_EVENT_PATH_MISMATCH';
  END IF;
  IF v_incident.state<>'Cerrada' OR v_incident.closed_at IS NULL
      OR v_incident.merged_into_incident_id IS NOT NULL OR
     v_dispatch.state<>'sent' OR v_dispatch.release_state<>'approved' OR
     v_dispatch.origin<>'live' OR
     v_dispatch.event_type<>'incident.closed' OR
     v_dispatch.event_at IS DISTINCT FROM v_incident.closed_at THEN
    RAISE EXCEPTION 'DOC01_BIND_CLOSURE_BOUNDARY_CHANGED';
  END IF;
  v_snapshot=v_dispatch.event_snapshot->'official_document';
  IF v_snapshot IS NULL OR
     v_snapshot->>'schema'<>'parking-official-document-v1' OR
     v_snapshot->>'community_id'<>p_community_id::text OR
     v_snapshot->>'entity_id'<>v_incident.id::text OR
     v_snapshot->>'event_type'<>'incident.closed' OR
     (v_snapshot->>'event_at')::timestamptz IS DISTINCT FROM v_dispatch.event_at THEN
    RAISE EXCEPTION 'DOC01_BIND_SNAPSHOT_CHANGED';
  END IF;
  IF EXISTS (
    SELECT 1 FROM private.parking_f11_4_historical_close_archive a
     WHERE a.incident_id=v_incident.id
  ) THEN RAISE EXCEPTION 'DOC01_BIND_HISTORIC_ARCHIVE'; END IF;
  IF (SELECT count(*) FROM public.parking_notification_dispatch d
       WHERE d.community_id=p_community_id AND d.entity_id=v_incident.id
       AND d.event_type='incident.closed' AND d.origin='live'
       AND d.event_at=v_incident.closed_at)<>1 THEN
    RAISE EXCEPTION 'DOC01_BIND_DUPLICATE_CLOSING_EVENT';
  END IF;
  -- Require both immutable objects present in the expected private bucket.
  -- SHA-256 cannot be established from storage.objects metadata: the approved
  -- external adapter must verify bytes before calling this routine.
  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o WHERE o.bucket_id='parking-private-reports'
      AND o.name=v_canonical_path AND o.metadata->>'size'='533548'
  ) OR NOT EXISTS (
    SELECT 1 FROM storage.objects o WHERE o.bucket_id='parking-private-reports'
      AND o.name=v_expected_path AND o.metadata->>'size'='533548'
  ) THEN
    RAISE EXCEPTION 'DOC01_BIND_STORAGE_OBJECTS_NOT_VERIFIED';
  END IF;
  -- Safe retry: an existing correct link is a no-op, never an audit duplicate.
  IF v_dispatch.attachment_path=v_expected_path THEN
    RETURN jsonb_build_object('linked',true,'audited',true,'already_linked',true);
  END IF;
  IF v_dispatch.attachment_path IS NOT NULL THEN
    RAISE EXCEPTION 'DOC01_BIND_EXISTING_DIFFERENT_ATTACHMENT';
  END IF;
  UPDATE public.parking_notification_dispatch
    SET attachment_path=v_expected_path
    WHERE id=v_dispatch.id AND community_id=p_community_id
      AND state='sent' AND release_state='approved' AND origin='live'
      AND attachment_path IS NULL;
  GET DIAGNOSTICS v_updated=ROW_COUNT;
  IF v_updated<>1 THEN RAISE EXCEPTION 'DOC01_BIND_STALE_DISPATCH'; END IF;
  -- Same DB transaction as update. Any audit insert failure rolls back link.
  INSERT INTO public.audit_log (
    community_id,action,entity,entity_id,field,
    previous_value,new_value,observations,metadata
  ) VALUES (
    p_community_id,'DOC01_EVENT_PDF_BINDING','parking_notification_dispatch',
    v_dispatch.id::text,'attachment_path',NULL,v_expected_path,
    '1713MST: immutable canonical exact-byte event binding after independent review',
    jsonb_build_object('incident_id',v_incident.id,
      'dispatch_id',v_dispatch.id,'canonical_sha256',p_canonical_sha256,
      'reviewer_reference',p_reviewer_reference,'immutable_copy',true,
      'previous_dispatch_state','sent','no_mail_reissued',true)
  ) RETURNING id INTO v_audit_id;
  IF v_audit_id IS NULL THEN
    RAISE EXCEPTION 'DOC01_BIND_AUDIT_FAILED';
  END IF;
  RETURN jsonb_build_object('linked',true,'audited',true,
    'already_linked',false,'audit_id',v_audit_id);
END;
$rpc$;
REVOKE ALL ON FUNCTION private.parking_doc01_bind_1713mst_event(
 uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION private.parking_doc01_bind_1713mst_event(
 uuid,text,text,text) TO service_role;
-- Do not run even in a test deployment without separate authorization.
ROLLBACK;
