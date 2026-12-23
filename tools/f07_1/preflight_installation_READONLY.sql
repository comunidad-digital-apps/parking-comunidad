-- F07.1 installation gate: strictly READ ONLY. NO deployment authorization.
-- PRE and PRO use the SAME production Supabase.
-- Execute manually as an authorized operator in SQL Editor. Never paste secrets.
-- A green status means only that schema prerequisites appear compatible; it
-- does not guarantee application safety or authorize running the migrations.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '15s';

WITH scanner AS (
  SELECT pg_get_functiondef(
    to_regprocedure('public.resolve_parking_control(text,text)')
  ) AS source
), prereq AS (
  SELECT
    to_regclass('private.parking_owner_regularization_candidates')
      IS NOT NULL AS owner_candidate_table,
    to_regprocedure('private.parking_capture_owner_vehicle_regularization()')
      IS NOT NULL AS owner_capture_function,
    to_regprocedure('private.parking_owner_regularization_valid(uuid)')
      IS NOT NULL AS owner_validity_function,
    to_regprocedure('public.resolve_parking_control(text,text)')
      IS NOT NULL AS scanner_function,
    to_regprocedure('public.normalize_plate(text)')
      IS NOT NULL AS normalize_plate_function,
    to_regprocedure('private.parking_official_seal_closing(uuid)')
      IS NOT NULL AS official_closing_sealer,
    to_regclass('private.parking_f11_4_historical_close_archive')
      IS NOT NULL AS historic_archive,
    to_regclass('public.parking_notification_dispatch')
      IS NOT NULL AS grouped_dispatch_table,
    to_regclass('public.audit_log')
      IS NOT NULL AS audit_table,
    to_regclass('public.temporary_periods')
      IS NOT NULL AS temporary_periods,
    to_regclass('public.qr_controls')
      IS NOT NULL AS qr_controls,
    EXISTS(
      SELECT 1 FROM pg_trigger t
      WHERE t.tgrelid=to_regclass('public.vehicles')
        AND t.tgname='zz_parking_owner_vehicle_regularization'
        AND NOT t.tgisinternal AND t.tgenabled <> 'D'
    ) AS owner_capture_trigger_enabled,
    EXISTS(
      SELECT 1 FROM pg_trigger t
      WHERE t.tgrelid=to_regclass('public.incidents')
        AND t.tgname='zzz_parking_f11_4_definitive_close'
        AND NOT t.tgisinternal AND t.tgenabled <> 'D'
    ) AS historic_protection_trigger_enabled
), scanner_flags AS (
  SELECT
    source IS NOT NULL AS scanner_exists,
    coalesce(strpos(source,'F07_1_QR_VALID_CONTROL_AUTO_CLOSE')>0,false)
      AS f07_already_patched,
    coalesce(strpos(source,'insert into public.qr_controls')>0,false)
      AS expected_qr_anchor,
    coalesce(strpos(source,'insert into public.plate_controls')>0,false)
      AS expected_plate_anchor,
    coalesce(strpos(source,'v_control_id')>0,false)
      AS expected_control_id,
    CASE WHEN source IS NULL THEN false ELSE
      (length(source)-length(replace(source,E'\n  if v_vehicle.id is not null then\n','')))
        =length(E'\n  if v_vehicle.id is not null then\n')
    END AS unique_insertion_anchor
  FROM scanner
), field_flags AS (
  SELECT
    EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='audit_log'
        AND column_name='entity_id' AND data_type='uuid')
      AS audit_entity_id_uuid,
    EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='qr_controls'
        AND column_name='scanned_code') AS qr_scanned_code,
    EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='qr_controls'
        AND column_name='occurred_at') AS qr_occurred_at,
    EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='vehicles'
        AND column_name='normalized_habitual_plate') AS vehicle_normalized_plate,
    EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='temporary_periods'
        AND column_name='normalized_temporary_plate') AS temporary_normalized_plate,
    EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='private'
        AND table_name='parking_owner_regularization_candidates'
        AND column_name='recorded_at') AS candidate_recorded_at,
    EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='private'
        AND table_name='parking_owner_regularization_candidates'
        AND column_name='event_kind') AS candidate_event_kind
), switches AS (
  SELECT
    count(*) FILTER(WHERE s.key='IncidenciaAutoRegularizacionQRActiva'
      AND s.value #>> '{}'='true') AS qr_enabled,
    count(*) FILTER(WHERE s.key='IncidenciaAutoRegularizacionVehiculoActiva'
      AND s.value #>> '{}'='true') AS vehicle_enabled
  FROM public.community_settings s
  WHERE s.key IN (
    'IncidenciaAutoRegularizacionQRActiva',
    'IncidenciaAutoRegularizacionVehiculoActiva'
  )
), migration_flags AS (
  SELECT jsonb_agg(jsonb_build_object('version',v.version,
    'recorded_in_cli_history',m.version IS NOT NULL) ORDER BY v.version)
    AS history
  FROM (VALUES
    ('20261223170000'),('20261223173000'),
    ('20261223180000'),('20261223181000')
  ) v(version)
  LEFT JOIN supabase_migrations.schema_migrations m ON m.version=v.version
), archive_cases AS (
  SELECT
    count(*) FILTER(WHERE i.id IS NOT NULL AND i.state='Abierta'
      AND i.closed_at IS NULL AND a.incident_id IS NOT NULL) AS protected_count
  FROM (VALUES
    ('2014a6da-6004-4356-ae14-49387033ef93'::uuid),
    ('e4a07773-41f3-4c97-98bf-685db20057cf'::uuid),
    ('82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid)
  ) ids(id)
  LEFT JOIN public.incidents i ON i.id=ids.id
  LEFT JOIN private.parking_f11_4_historical_close_archive a
    ON a.incident_id=ids.id
)
SELECT jsonb_pretty(jsonb_build_object(
  'check','F07.1_SHARED_SUPABASE_INSTALLATION_PREFLIGHT',
  'captured_at_utc',now(),
  'prerequisites',to_jsonb(p),
  'scanner',to_jsonb(sc),
  'required_columns',to_jsonb(f),
  'switches',to_jsonb(sw),
  'migration_history',m.history,
  'three_historical_cases_protected',a.protected_count,
  'ready_for_human_review',
    sw.qr_enabled=0 AND sw.vehicle_enabled=0
    AND a.protected_count=3
    AND p.owner_candidate_table AND p.owner_capture_function
    AND p.owner_validity_function AND p.scanner_function
    AND p.normalize_plate_function AND p.official_closing_sealer
    AND p.historic_archive AND p.grouped_dispatch_table
    AND p.audit_table AND p.temporary_periods AND p.qr_controls
    AND p.owner_capture_trigger_enabled
    AND p.historic_protection_trigger_enabled
    AND sc.expected_qr_anchor AND sc.expected_plate_anchor
    AND sc.expected_control_id AND sc.unique_insertion_anchor
    AND NOT sc.f07_already_patched
    AND f.audit_entity_id_uuid AND f.qr_scanned_code
    AND f.qr_occurred_at AND f.vehicle_normalized_plate
    AND f.temporary_normalized_plate AND f.candidate_recorded_at
    AND f.candidate_event_kind
)) AS preflight_report
FROM prereq p CROSS JOIN scanner_flags sc CROSS JOIN field_flags f
CROSS JOIN switches sw CROSS JOIN migration_flags m CROSS JOIN archive_cases a;
COMMIT;
