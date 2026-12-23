-- F07.1 / DOC-01 / F11.4 - ONLY READ shared PRE/PRO Supabase.
-- Run manually in the intended Supabase project's SQL Editor as an
-- authorized operator. It cannot install migrations, send mail, change
-- switches, mutate incidents, or write any permanent data.
-- IMPORTANT: GitHub CI validation is NOT proof of remote DB installation.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '15s';

WITH expected_migrations(version,scope) AS (
  VALUES
    ('20261223170000','F07.1 QR CONTROL patch'),
    ('20261223173000','F07.1 vehicle registrations'),
    ('20261223180000','F07.1 QR UUID selection fix'),
    ('20261223181000','F07.1 audit UUID type fix')
),
migration_report AS (
  SELECT jsonb_agg(jsonb_build_object(
    'version',em.version,
    'scope',em.scope,
    'installed',sm.version IS NOT NULL
  ) ORDER BY em.version) AS result,
  count(*) FILTER (WHERE sm.version IS NULL) AS missing
  FROM expected_migrations em
  LEFT JOIN supabase_migrations.schema_migrations sm ON sm.version=em.version
),
settings_by_community AS (
  SELECT c.id AS community_id,
    coalesce((SELECT s.value #>> '{}' FROM public.community_settings s
       WHERE s.community_id=c.id AND s.key='IncidenciaAutoRegularizacionQRActiva'),'false')
       AS qr_switch,
    coalesce((SELECT s.value #>> '{}' FROM public.community_settings s
       WHERE s.community_id=c.id AND s.key='IncidenciaAutoRegularizacionVehiculoActiva'),'false')
       AS vehicle_switch,
    coalesce((SELECT s.value #>> '{}' FROM public.community_settings s
       WHERE s.community_id=c.id AND s.key='IncidenciaPlazoPropuestaDias'),'7')
       AS configured_days
  FROM public.communities c
),
settings_report AS (
  SELECT jsonb_build_object(
    'total_communities',count(*),
    'qr_enabled',count(*) FILTER (WHERE qr_switch='true'),
    'vehicle_enabled',count(*) FILTER (WHERE vehicle_switch='true'),
    'unexpected_qr_values',count(*) FILTER (WHERE qr_switch NOT IN ('true','false')),
    'unexpected_vehicle_values',count(*) FILTER (WHERE vehicle_switch NOT IN ('true','false')),
    'invalid_day_values',count(*) FILTER (
      WHERE configured_days !~ '^[1-9][0-9]?$'
        OR CASE WHEN configured_days ~ '^[1-9][0-9]?$'
             THEN configured_days::integer NOT BETWEEN 1 AND 90
             ELSE true END
    ),
    'enabled_community_ids',coalesce(jsonb_agg(community_id)
       FILTER (WHERE qr_switch='true' OR vehicle_switch='true'),'[]'::jsonb)
  ) AS result
  FROM settings_by_community
),
function_sources AS (
  SELECT
    pg_get_functiondef(to_regprocedure('public.resolve_parking_control(text,text)')) AS qr_src,
    pg_get_functiondef(to_regprocedure('private.parking_f07_auto_close_registration()')) AS vehicle_src
),
function_report AS (
  SELECT jsonb_build_object(
    'qr_rpc_exists',to_regprocedure('public.resolve_parking_control(text,text)') IS NOT NULL,
    'qr_f07_marker_present',coalesce(position('F07_1_QR_VALID_CONTROL_AUTO_CLOSE' in qr_src)>0,false),
    'qr_uuid_selection_uses_array_agg',coalesce(position('array_agg(i.id)' in qr_src)>0,false),
    'qr_audit_uuid_cast_fixed',coalesce(position('v_closed::text' in qr_src)=0,false),
    'vehicle_closer_exists',to_regprocedure('private.parking_f07_auto_close_registration()') IS NOT NULL,
    'vehicle_audit_uuid_cast_fixed',coalesce(position('closed_id::text' in vehicle_src)=0,false),
    'admin_registration_capture_exists',to_regprocedure('private.parking_f07_capture_admin_vehicle_created()') IS NOT NULL,
    'official_closing_sealer_exists',to_regprocedure('private.parking_official_seal_closing(uuid)') IS NOT NULL,
    'f11_4_archive_exists',to_regclass('private.parking_f11_4_historical_close_archive') IS NOT NULL,
    'f11_4_definitive_sealer_exists',to_regprocedure('private.parking_f11_4_seal_definitive_close(uuid)') IS NOT NULL
  ) AS result
  FROM function_sources
),
trigger_report AS (
  SELECT jsonb_build_object(
    'vehicle_candidate_trigger_installed',exists (
      SELECT 1 FROM pg_trigger t WHERE t.tgrelid='public.vehicles'::regclass
      AND t.tgname='zz_parking_f07_capture_admin_vehicle_created'
      AND NOT t.tgisinternal AND t.tgenabled <> 'D'
    ),
    'auto_close_trigger_installed',exists (
      SELECT 1 FROM pg_trigger t
      WHERE t.tgrelid=to_regclass('private.parking_owner_regularization_candidates')
      AND t.tgname='zz_parking_f07_auto_close_registration'
      AND NOT t.tgisinternal AND t.tgenabled <> 'D'
    ),
    'f11_4_definitive_close_trigger_installed',exists (
      SELECT 1 FROM pg_trigger t WHERE t.tgrelid='public.incidents'::regclass
      AND t.tgname='zzz_parking_f11_4_definitive_close'
      AND NOT t.tgisinternal AND t.tgenabled <> 'D'
    )
  ) AS result
),
expected_historical(id,plate) AS (
  VALUES
    ('2014a6da-6004-4356-ae14-49387033ef93'::uuid,'7008MSC'),
    ('e4a07773-41f3-4c97-98bf-685db20057cf'::uuid,'84MSTL'),
    ('82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,'3265NKS')
),
historical_report AS (
  SELECT jsonb_agg(jsonb_build_object(
    'incident_id',e.id,
    'reference_plate',e.plate,
    'exists',i.id IS NOT NULL,
    'state',i.state,
    'historical_close_archived',a.incident_id IS NOT NULL,
    'closed_at_is_null',i.closed_at IS NULL
  ) ORDER BY e.plate) AS result
  FROM expected_historical e
  LEFT JOIN public.incidents i ON i.id=e.id
  LEFT JOIN private.parking_f11_4_historical_close_archive a ON a.incident_id=e.id
),
document_report AS (
  SELECT jsonb_build_object(
    'all_closing_dispatches',count(*) FILTER (WHERE d.event_type='incident.closed'),
    'official_closing_snapshots',count(*) FILTER (
       WHERE d.event_type='incident.closed'
         AND d.event_snapshot->'official_document'->>'schema'='parking-official-document-v1'),
    'official_closing_snapshots_without_pdf_link',count(*) FILTER (
       WHERE d.event_type='incident.closed'
         AND d.event_snapshot->'official_document'->>'schema'='parking-official-document-v1'
         AND d.attachment_path IS NULL),
    'official_closing_snapshots_with_pdf_link',count(*) FILTER (
       WHERE d.event_type='incident.closed'
         AND d.event_snapshot->'official_document'->>'schema'='parking-official-document-v1'
         AND d.attachment_path IS NOT NULL)
  ) AS result
  FROM public.parking_notification_dispatch d
),
automatic_closure_audit AS (
  SELECT jsonb_build_object(
    'qr_auto_closure_audit_count',
      count(*) FILTER (WHERE a.action='INCIDENT_QR_AUTO_REGULARIZED'),
    'vehicle_auto_closure_audit_count',
      count(*) FILTER (WHERE a.action='INCIDENT_VEHICLE_AUTO_REGULARIZED')
  ) AS result
  FROM public.audit_log a
  WHERE a.action IN ('INCIDENT_QR_AUTO_REGULARIZED','INCIDENT_VEHICLE_AUTO_REGULARIZED')
)
SELECT jsonb_pretty(jsonb_build_object(
  'audit','F07.1 shared PRE/PRO read-only audit 2026-12-23',
  'executed_at_utc',now(),
  'migration_versions',m.result,
  'missing_migrations',m.missing,
  'settings',s.result,
  'functions',f.result,
  'triggers',t.result,
  'protected_historical_incidents',h.result,
  'document_counts',d.result,
  'automatic_closure_audit',a.result
)) AS audit_report
FROM migration_report m
CROSS JOIN settings_report s
CROSS JOIN function_report f
CROSS JOIN trigger_report t
CROSS JOIN historical_report h
CROSS JOIN document_report d
CROSS JOIN automatic_closure_audit a;

COMMIT;
