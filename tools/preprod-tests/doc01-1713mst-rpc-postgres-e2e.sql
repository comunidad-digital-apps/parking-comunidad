-- Disposable postgres:16 tests; do not run on PRE/PRO shared DB.
\set ON_ERROR_STOP on
CREATE FUNCTION public.test_ok(p_ok boolean,p_label text) RETURNS void
 LANGUAGE plpgsql AS $$
BEGIN
 IF p_ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'TEST_FAILED: %',p_label; END IF;
END $$;
CREATE FUNCTION public.test_bind_failure(p_expected text,
 p_path text DEFAULT '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf',
 p_hash text DEFAULT 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
) RETURNS void LANGUAGE plpgsql AS $$
DECLARE v_error text;
BEGIN
 BEGIN
  PERFORM private.parking_doc01_bind_1713mst_event(
   '11111111-1111-4111-8111-111111111111',p_path,p_hash,
   'independent-dossier-review-2026-12-23');
 EXCEPTION WHEN OTHERS THEN
  GET STACKED DIAGNOSTICS v_error=MESSAGE_TEXT;
 END;
 IF v_error IS DISTINCT FROM p_expected THEN
   RAISE EXCEPTION 'TEST_EXPECTED_%_GOT_%',p_expected,v_error;
 END IF;
END $$;
SELECT public.test_ok(
 NOT has_function_privilege('authenticated',
 'private.parking_doc01_bind_1713mst_event(uuid,text,text,text)','EXECUTE') AND
 NOT has_function_privilege('anon',
 'private.parking_doc01_bind_1713mst_event(uuid,text,text,text)','EXECUTE'),
 'restricted execute privileges');

SELECT set_config('request.jwt.claim.role','authenticated',false);
SELECT public.test_bind_failure('DOC01_BIND_FORBIDDEN');
SELECT set_config('request.jwt.claim.role','service_role',false);
SELECT public.test_bind_failure('DOC01_BIND_REVIEW_EVIDENCE_REQUIRED',
 '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf',NULL);
SELECT public.test_bind_failure('DOC01_BIND_REVIEW_EVIDENCE_REQUIRED',
 '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf','short');
SELECT public.test_bind_failure('DOC01_BIND_EVENT_PATH_MISMATCH','wrong/path.pdf');
BEGIN;
 UPDATE public.incidents SET state='Abierta';
 SELECT public.test_bind_failure('DOC01_BIND_CLOSURE_BOUNDARY_CHANGED');
ROLLBACK;
BEGIN;
 UPDATE public.parking_notification_dispatch SET event_snapshot='{}'::jsonb;
 SELECT public.test_bind_failure('DOC01_BIND_SNAPSHOT_CHANGED');
ROLLBACK;
BEGIN;
 INSERT INTO private.parking_f11_4_historical_close_archive(incident_id)
 VALUES('bfbabee0-8795-410b-b934-af9264896cf3');
 SELECT public.test_bind_failure('DOC01_BIND_HISTORIC_ARCHIVE');
ROLLBACK;
BEGIN;
 INSERT INTO public.parking_notification_dispatch(
 id,community_id,entity_id,event_type,event_at,state,release_state,origin,event_snapshot)
 SELECT '22222222-2222-4222-8222-222222222222',
 community_id,entity_id,event_type,event_at,state,release_state,origin,event_snapshot
 FROM public.parking_notification_dispatch WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164';
 SELECT public.test_bind_failure('DOC01_BIND_DUPLICATE_CLOSING_EVENT');
ROLLBACK;
BEGIN;
 DELETE FROM storage.objects WHERE name LIKE '%/closing-%.pdf';
 SELECT public.test_bind_failure('DOC01_BIND_STORAGE_OBJECTS_NOT_VERIFIED');
ROLLBACK;

SELECT public.test_ok(
 (SELECT attachment_path IS NULL FROM public.parking_notification_dispatch
   WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164') AND
 (SELECT count(*)=0 FROM public.audit_log),
 'no writes before explicit accepted path');

-- Successful bind: exactly one attachment update and exactly one audit row.
DO $$
DECLARE r jsonb;
BEGIN
 r=private.parking_doc01_bind_1713mst_event(
 '11111111-1111-4111-8111-111111111111',
 '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf',
 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
 'independent-dossier-review-2026-12-23');
 IF r->>'linked'<>'true' OR r->>'audited'<>'true' OR
    r->>'already_linked'<>'false' THEN
  RAISE EXCEPTION 'TEST_SUCCESS_PAYLOAD: %',r;
 END IF;
END $$;
SELECT public.test_ok(
 (SELECT attachment_path LIKE '%/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf'
    FROM public.parking_notification_dispatch
    WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164')
 AND (SELECT count(*)=1 FROM public.audit_log),
 'bind plus audit in one transaction');
SELECT public.test_ok(
 (SELECT state='sent' AND release_state='approved' AND attempts=1
   FROM public.parking_notification_dispatch
   WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164'),
 'sent/approved/attempts preserved');

-- Idempotent retry: existing audit required; no new audit inserted.
DO $$
DECLARE r jsonb;
BEGIN
 r=private.parking_doc01_bind_1713mst_event(
 '11111111-1111-4111-8111-111111111111',
 '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf',
 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
 'independent-dossier-review-2026-12-23');
 IF r->>'already_linked'<>'true' THEN RAISE EXCEPTION 'TEST_RETRY_FAILED'; END IF;
END $$;
SELECT public.test_ok((SELECT count(*)=1 FROM public.audit_log),'no duplicate audit');
BEGIN;
 DELETE FROM public.audit_log;
 SELECT public.test_bind_failure('DOC01_BIND_MISSING_PRIOR_AUDIT');
ROLLBACK;

-- Trigger-induced audit failure must rollback link atomically.
CREATE FUNCTION public.test_reject_doc01_audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'TEST_AUDIT_REJECTED'; END $$;
CREATE TRIGGER test_doc01_reject BEFORE INSERT ON public.audit_log
 FOR EACH ROW EXECUTE FUNCTION public.test_reject_doc01_audit();
BEGIN;
 UPDATE public.parking_notification_dispatch SET attachment_path=NULL
  WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164';
 DELETE FROM public.audit_log;
 SELECT public.test_bind_failure('TEST_AUDIT_REJECTED');
 SELECT public.test_ok(
   (SELECT attachment_path IS NULL FROM public.parking_notification_dispatch
      WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164') AND
   (SELECT count(*)=0 FROM public.audit_log),
   'audit failure reverses dispatch link');
ROLLBACK;
DROP TRIGGER test_doc01_reject ON public.audit_log;
DROP FUNCTION public.test_reject_doc01_audit();
-- Leave DB in clean no-link state for separate concurrency check.
UPDATE public.parking_notification_dispatch SET attachment_path=NULL
 WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164';
DELETE FROM public.audit_log;
SELECT public.test_ok(
 (SELECT count(*)=0 FROM public.audit_log) AND
 (SELECT attachment_path IS NULL FROM public.parking_notification_dispatch
  WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164'),
 'fixture reset');
SELECT 'DOC01_POSTGRES_E2E_OK' AS validation;
