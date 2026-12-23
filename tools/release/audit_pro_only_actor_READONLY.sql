-- Supplementary PRO-only source inventory, read-only.
-- 20261216173000_root_incident_followup_actor_control.sql exists in PRO main
-- but was absent from the 64 recorded remote migration versions supplied.
-- The SQL source says the function was installed manually on 16/12, which
-- MUST be independently verified. Do not execute migration repair or db push.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '15s';

SELECT
  '20261216173000' AS version,
  'root_incident_followup_actor_control' AS filename_suffix,
  EXISTS(
    SELECT 1
    FROM supabase_migrations.schema_migrations sm
    WHERE sm.version='20261216173000'
  ) AS registered_in_cli_history,
  to_regprocedure('private.parking_incident_actor(uuid)') IS NOT NULL
    AS incident_actor_function_exists,
  coalesce(
    position('technical_root_accounts' in
      pg_get_functiondef(to_regprocedure('private.parking_incident_actor(uuid)'))
    )>0,
    false
  ) AS actor_function_mentions_root_mapping,
  'Presence of a function does not prove equivalence to migration source'::text
    AS interpretation;

COMMIT;
