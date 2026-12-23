-- DOC-01 1713MST INSTALL PREFLIGHT - READ ONLY
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout='10s';
SELECT
  (SELECT data_type FROM information_schema.columns
    WHERE table_schema='public' AND table_name='audit_log' AND column_name='entity_id') AS audit_entity_id_type,
  to_regclass('private.parking_f11_4_historical_close_archive') IS NOT NULL AS history_archive_exists,
  to_regclass('public.parking_notification_dispatch') IS NOT NULL AS dispatch_table_exists,
  to_regprocedure('auth.role()') IS NOT NULL AS role_helper_exists,
  to_regprocedure('private.parking_doc01_bind_1713mst_event(uuid,text,text,text)') IS NOT NULL AS already_installed;
ROLLBACK;
