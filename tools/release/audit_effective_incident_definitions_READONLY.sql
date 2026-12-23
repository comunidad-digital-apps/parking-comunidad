-- PRE/PRO shared Supabase: catalog-only review of installed SQL definitions.
-- No calls to business functions; only metadata, function definitions and triggers.
-- Run manually in Supabase SQL Editor. Do not copy any results containing secrets.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '15s';

WITH expected(component,signature) AS (
  VALUES
    ('F10_CLOSE','public.close_parking_incident(uuid,text,text)'),
    ('F10_FOLLOWUP','public.save_parking_incident_followup(uuid,jsonb,text,text)'),
    ('F11_MAINTENANCE','public.parking_root_incident_maintenance(uuid,uuid,uuid,jsonb,text,boolean,text)'),
    ('F11_ASSIGN','public.parking_assign_unregistered_incident_dwelling(uuid,uuid,uuid,text)'),
    ('F11_3_NOTIFICATION','private.parking_emit_incident_dwelling_assigned()'),
    ('F06_2_ELIGIBILITY','public.incident_can_regularize(uuid[])'),
    ('F06_2_VALIDITY','private.parking_owner_regularization_valid(uuid)'),
    ('DOC01_OPEN_SEAL','private.parking_official_seal_opening(uuid)'),
    ('DOC01_CLOSE_SEAL','private.parking_official_seal_closing(uuid)'),
    ('ROOT_ACTOR','private.parking_incident_actor(uuid)')
),
defs AS (
  SELECT e.component,e.signature, to_regprocedure(e.signature) AS function_oid,
    p.prosecdef AS security_definer,
    p.provolatile AS volatility,
    pg_get_functiondef(p.oid) AS source
  FROM expected e
  LEFT JOIN pg_proc p ON p.oid=to_regprocedure(e.signature)
),
tests AS (
  SELECT component,signature,function_oid IS NOT NULL AS exists_in_db,
    coalesce(security_definer,false) AS security_definer,
    CASE component
      WHEN 'F10_CLOSE' THEN jsonb_build_object(
        'action_required',source ILIKE '%p_action%' AND source ILIKE '%btrim%',
        'comment_required',source ILIKE '%p_comment%' AND source ILIKE '%btrim%',
        'absorbed_guard',source ILIKE '%merged_into_incident_id%',
        'historic_guard',source ILIKE '%closed_at%',
        'regularization_gate',source ILIKE '%Regularización%')
      WHEN 'F10_FOLLOWUP' THEN jsonb_build_object(
        'followup_photo',source ILIKE '%p_photo_url%',
        'absorbed_guard',source ILIKE '%merged_into_incident_id%')
      WHEN 'F11_MAINTENANCE' THEN jsonb_build_object(
        'admin_role_guard',source ILIKE '%has_community_role%',
        'logical_link_awareness',source ILIKE '%parking_incident_dossier_links%',
        'mixed_state_handling',source ILIKE '%state%')
      WHEN 'F11_ASSIGN' THEN jsonb_build_object(
        'admin_role_guard',source ILIKE '%has_community_role%',
        'manual_attribution',source ILIKE '%dwelling_attributed_manually%',
        'audit_event',source ILIKE '%audit_log%')
      WHEN 'F11_3_NOTIFICATION' THEN jsonb_build_object(
        'separate_event_type',source ILIKE '%incident.dwelling_assigned%',
        'dispatch_queue',source ILIKE '%parking_notification_dispatch%')
      WHEN 'F06_2_ELIGIBILITY' THEN jsonb_build_object(
        'function_available',function_oid IS NOT NULL,
        'owner_candidate_logic',source ILIKE '%parking_owner_regularization%' OR source ILIKE '%candidate%')
      WHEN 'F06_2_VALIDITY' THEN jsonb_build_object(
        'owner_candidate_logic',source ILIKE '%parking_owner_regularization_candidates%',
        'ambiguous_vehicle_handling',source ILIKE '%count(distinct vehicle_id)%')
      WHEN 'DOC01_OPEN_SEAL' THEN jsonb_build_object(
        'cutover',source ILIKE '%parking_official_document_cutover%',
        'event_snapshot',source ILIKE '%event_snapshot%',
        'photo_manifest',source ILIKE '%parking_official_photo_manifest%')
      WHEN 'DOC01_CLOSE_SEAL' THEN jsonb_build_object(
        'cutover',source ILIKE '%parking_official_document_cutover%',
        'closing_dispatch',source ILIKE '%incident.closed%',
        'snapshot',source ILIKE '%event_snapshot%')
      WHEN 'ROOT_ACTOR' THEN jsonb_build_object(
        'root_mapping',source ILIKE '%technical_root_accounts%',
        'community_scope',source ILIKE '%community_members%')
    END AS definition_markers,
    CASE WHEN function_oid IS NULL THEN null ELSE md5(source) END AS definition_fingerprint
  FROM defs
),
triggers AS (
  SELECT tg.tgname,n.nspname||'.'||c.relname AS on_table,
    NOT tg.tgisinternal AND tg.tgenabled <> 'D' AS enabled
  FROM pg_trigger tg
  JOIN pg_class c ON c.oid=tg.tgrelid
  JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE tg.tgname IN (
    'parking_incident_dwelling_assigned_notification',
    'zz_parking_owner_vehicle_regularization',
    'zz_parking_owner_temporary_regularization',
    'zz_historical_pdf_issuance_immutable',
    'zz_historical_pdf_correction_immutable',
    'zzz_parking_f11_4_definitive_close'
  )
)
SELECT 'function' AS kind,component AS name,
  jsonb_build_object(
    'signature',signature,'exists',exists_in_db,'security_definer',security_definer,
    'markers',definition_markers,'fingerprint_md5',definition_fingerprint,
    'interpretation','Markers are advisory; presence is not semantic equivalence'
  ) AS observations
FROM tests
UNION ALL
SELECT 'trigger' AS kind,tgname AS name,
  jsonb_build_object('table',on_table,'enabled',enabled) AS observations
FROM triggers
UNION ALL
SELECT 'protected_histories' AS kind,'F11_4_three_archived_incidents' AS name,
  jsonb_build_object('protected_rows',count(*),
    'archived_open',count(*) FILTER(WHERE i.state='Abierta' AND i.closed_at IS NULL
      AND a.incident_id IS NOT NULL)) AS observations
FROM (VALUES
 ('2014a6da-6004-4356-ae14-49387033ef93'::uuid),
 ('e4a07773-41f3-4c97-98bf-685db20057cf'::uuid),
 ('82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid)
) v(id)
LEFT JOIN public.incidents i ON i.id=v.id
LEFT JOIN private.parking_f11_4_historical_close_archive a ON a.incident_id=v.id
ORDER BY kind,name;

COMMIT;
