-- PRO/PRE shared Supabase: READ ONLY inspection of 16 PRE-only migration sources.
-- Run manually in Supabase SQL Editor as authorized operator. NO migration repair,
-- no db push, no DML, no cron/mail, no changes to application state.
-- IMPORTANT: Presence of an object is NOT proof that any unregistered migration
-- was executed, nor that its PL/pgSQL body matches its original Git source.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '15s';

WITH expected(version,feature,source_role,disposition) AS (
  VALUES
    ('20261209183000','DOC-01','Sello oficial de eventos','SUSTITUIDA_PARCIALMENTE'),
    ('20261215132000','F10','Observación opcional del seguimiento','VERIFICAR_RPC_ACTUAL'),
    ('20261216150000','CONTROL','Autoría funcional ROOT en controles','VERIFICAR_TRIGGERS'),
    ('20261217100000','DOC-01','Preparación documental independiente del correo','SUSTITUIDA_PARCIALMENTE'),
    ('20261218000000','F09','Tipo QR no disponible','VALIDADO_EN_UI_VERIFICAR_CONSTRAINT'),
    ('20261220014205','F10','Cierre con acción y comentario obligatorios','VALIDADO_EN_UI_VERIFICAR_RPC'),
    ('20261221100000','DOC-01','Registro inmutable de emisión histórica V1','VERIFICAR_TABLA_INMUTABLE'),
    ('20261221123000','DOC-01','Rectificación visual histórica V2','VERIFICAR_TABLA_INMUTABLE'),
    ('20261221150817','F06.2','Elegibilidad inicial conservadora','SUSTITUIDA_POR_VERSION_POSTERIOR'),
    ('20261222120000','F11','Primera atribución de vivienda','SUSTITUIDA_POR_F11_1'),
    ('20261222173500','F11.1','Atribución a cualquier incidencia sin vivienda','VALIDADO_EN_UI_VERIFICAR_RPC'),
    ('20261222200000','F11.2','Bloqueo temporal de unificaciones mixtas','SUSTITUIDA_POR_F11_2_LOGICA'),
    ('20261222213000','F11.2','Vínculos lógicos de expedientes','VERIFICAR_TABLA_Y_RPC'),
    ('20261222231500','F11.3','Notificación al asignar vivienda','VERIFICAR_TRIGGER_SIN_ENVIOS'),
    ('20261222233000','F06.2','Candidatos por alta de vehículo del propietario','SUSTITUIDA_PARCIALMENTE'),
    ('20261222235900','F06.2','Candidatos habituales/temporales y cierre manual','VERIFICAR_FUNCIONES_Y_TRIGGERS')
), observed AS (
  SELECT jsonb_build_object(
    'official_cutover_table',to_regclass('private.parking_official_document_cutover') IS NOT NULL,
    'official_photo_manifest',to_regprocedure('private.parking_official_photo_manifest(uuid,uuid,uuid)') IS NOT NULL,
    'official_opening_sealer',to_regprocedure('private.parking_official_seal_opening(uuid)') IS NOT NULL,
    'official_closing_sealer',to_regprocedure('private.parking_official_seal_closing(uuid)') IS NOT NULL,
    'followup_rpc',to_regprocedure('public.save_parking_incident_followup(uuid,jsonb,text,text)') IS NOT NULL,
    'root_control_actor_function',to_regprocedure('private.attribute_root_control_insert()') IS NOT NULL,
    'qr_control_actor_trigger',EXISTS(SELECT 1 FROM pg_trigger
      WHERE tgname='qr_controls_attribute_root_actor' AND NOT tgisinternal AND tgenabled <> 'D'),
    'plate_control_actor_trigger',EXISTS(SELECT 1 FROM pg_trigger
      WHERE tgname='plate_controls_attribute_root_actor' AND NOT tgisinternal AND tgenabled <> 'D'),
    'qr_no_disponible_constraint',EXISTS(SELECT 1 FROM pg_constraint
      WHERE conrelid=to_regclass('public.incidents') AND conname='incidents_type_check'
      AND pg_get_constraintdef(oid) ILIKE '%QR no disponible%'),
    'closing_rpc',to_regprocedure('public.close_parking_incident(uuid,text,text)') IS NOT NULL,
    'historical_v1_table',to_regclass('public.parking_historical_pdf_issuances') IS NOT NULL,
    'historical_v1_immutable_trigger',EXISTS(SELECT 1 FROM pg_trigger
      WHERE tgrelid=to_regclass('public.parking_historical_pdf_issuances')
        AND tgname='zz_historical_pdf_issuance_immutable'
        AND NOT tgisinternal AND tgenabled <> 'D'),
    'historical_v2_table',to_regclass('public.parking_historical_pdf_corrections') IS NOT NULL,
    'historical_v2_immutable_trigger',EXISTS(SELECT 1 FROM pg_trigger
      WHERE tgrelid=to_regclass('public.parking_historical_pdf_corrections')
        AND tgname='zz_historical_pdf_correction_immutable'
        AND NOT tgisinternal AND tgenabled <> 'D'),
    'regularize_rpc',to_regprocedure('public.incident_can_regularize(uuid[])') IS NOT NULL,
    'dwelling_manual_column',EXISTS(SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='incidents'
        AND column_name='dwelling_attributed_manually'),
    'dwelling_assignment_rpc',to_regprocedure(
      'public.parking_assign_unregistered_incident_dwelling(uuid,uuid,uuid,text)') IS NOT NULL,
    'incident_maintenance_rpc',to_regprocedure(
      'public.parking_root_incident_maintenance(uuid,uuid,uuid,jsonb,text,boolean,text)') IS NOT NULL,
    'logical_dossier_links',to_regclass('private.parking_incident_dossier_links') IS NOT NULL,
    'dwelling_notification_trigger',EXISTS(SELECT 1 FROM pg_trigger
      WHERE tgrelid=to_regclass('public.incidents')
        AND tgname='parking_incident_dwelling_assigned_notification'
        AND NOT tgisinternal AND tgenabled <> 'D'),
    'owner_regularization_candidates',to_regclass('private.parking_owner_regularization_candidates') IS NOT NULL,
    'owner_vehicle_capture',to_regprocedure('private.parking_capture_owner_vehicle_regularization()') IS NOT NULL,
    'owner_vehicle_trigger',EXISTS(SELECT 1 FROM pg_trigger
      WHERE tgrelid=to_regclass('public.vehicles')
        AND tgname='zz_parking_owner_vehicle_regularization'
        AND NOT tgisinternal AND tgenabled <> 'D'),
    'owner_temporary_capture',to_regprocedure('private.parking_capture_owner_temporary_regularization()') IS NOT NULL,
    'owner_temporary_trigger',EXISTS(SELECT 1 FROM pg_trigger
      WHERE tgrelid=to_regclass('public.temporary_periods')
        AND tgname='zz_parking_owner_temporary_regularization'
        AND NOT tgisinternal AND tgenabled <> 'D'),
    'owner_regularization_valid',to_regprocedure('private.parking_owner_regularization_valid(uuid)') IS NOT NULL
  ) AS objects
)
SELECT
  e.version,
  e.feature,
  e.source_role,
  e.disposition AS codigo_revision,
  (sm.version IS NOT NULL) AS registrada_en_historial_remoto,
  CASE e.version
    WHEN '20261209183000' THEN jsonb_build_object(
      'cutover',o.objects->'official_cutover_table',
      'manifest',o.objects->'official_photo_manifest',
      'opening',o.objects->'official_opening_sealer',
      'closing',o.objects->'official_closing_sealer')
    WHEN '20261215132000' THEN jsonb_build_object(
      'followup_rpc',o.objects->'followup_rpc')
    WHEN '20261216150000' THEN jsonb_build_object(
      'actor_function',o.objects->'root_control_actor_function',
      'qr_trigger',o.objects->'qr_control_actor_trigger',
      'plate_trigger',o.objects->'plate_control_actor_trigger')
    WHEN '20261217100000' THEN jsonb_build_object(
      'cutover',o.objects->'official_cutover_table',
      'opening',o.objects->'official_opening_sealer',
      'closing',o.objects->'official_closing_sealer')
    WHEN '20261218000000' THEN jsonb_build_object(
      'qr_no_disponible_constraint',o.objects->'qr_no_disponible_constraint')
    WHEN '20261220014205' THEN jsonb_build_object(
      'closing_rpc',o.objects->'closing_rpc')
    WHEN '20261221100000' THEN jsonb_build_object(
      'v1_table',o.objects->'historical_v1_table',
      'v1_immutable_trigger',o.objects->'historical_v1_immutable_trigger')
    WHEN '20261221123000' THEN jsonb_build_object(
      'v2_table',o.objects->'historical_v2_table',
      'v2_immutable_trigger',o.objects->'historical_v2_immutable_trigger')
    WHEN '20261221150817' THEN jsonb_build_object(
      'regularize_rpc',o.objects->'regularize_rpc')
    WHEN '20261222120000' THEN jsonb_build_object(
      'manual_column',o.objects->'dwelling_manual_column',
      'assignment_rpc',o.objects->'dwelling_assignment_rpc')
    WHEN '20261222173500' THEN jsonb_build_object(
      'manual_column',o.objects->'dwelling_manual_column',
      'assignment_rpc',o.objects->'dwelling_assignment_rpc')
    WHEN '20261222200000' THEN jsonb_build_object(
      'maintenance_rpc',o.objects->'incident_maintenance_rpc')
    WHEN '20261222213000' THEN jsonb_build_object(
      'maintenance_rpc',o.objects->'incident_maintenance_rpc',
      'logical_links',o.objects->'logical_dossier_links')
    WHEN '20261222231500' THEN jsonb_build_object(
      'dwelling_assignment_mail_trigger',o.objects->'dwelling_notification_trigger')
    WHEN '20261222233000' THEN jsonb_build_object(
      'candidate_table',o.objects->'owner_regularization_candidates',
      'vehicle_function',o.objects->'owner_vehicle_capture',
      'vehicle_trigger',o.objects->'owner_vehicle_trigger')
    WHEN '20261222235900' THEN jsonb_build_object(
      'candidate_table',o.objects->'owner_regularization_candidates',
      'temporary_function',o.objects->'owner_temporary_capture',
      'temporary_trigger',o.objects->'owner_temporary_trigger',
      'eligibility_validator',o.objects->'owner_regularization_valid',
      'eligibility_rpc',o.objects->'regularize_rpc')
  END AS indicadores_de_objetos
FROM expected e
CROSS JOIN observed o
LEFT JOIN supabase_migrations.schema_migrations sm ON sm.version=e.version
ORDER BY e.version;

COMMIT;
