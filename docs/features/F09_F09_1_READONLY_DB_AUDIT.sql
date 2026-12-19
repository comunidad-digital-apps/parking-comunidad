-- F09/F09.1 / Auditoria de esquema remoto (SOLO LECTURA)
-- Ejecutar manualmente en Supabase SQL Editor; NO contiene DDL ni DML.
-- No devuelve filas de incidencias, datos personales, claves ni credenciales.
-- Copiar los resultados para revisar compatibilidad antes de proponer RPC/RLS.
-- Solo catalogos y metadatos de PostgreSQL.
-- Si algun catalogo no es accesible para el usuario, informar del error.
WITH table_meta AS (
  SELECT c.oid, n.nspname AS schema_name, c.relname AS table_name,
         c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS rls_forced
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public'
    AND c.relkind IN ('r','p')
    AND c.relname IN ('incidents','dwellings','incident_followups','vehicles',
                      'incident_dwelling_references')
), column_meta AS (
  SELECT t.table_name, a.attname AS column_name,
         pg_catalog.format_type(a.atttypid,a.atttypmod) AS data_type,
         a.attnotnull AS not_null
  FROM table_meta t
  JOIN pg_catalog.pg_attribute a ON a.attrelid=t.oid
  WHERE a.attnum>0 AND NOT a.attisdropped
), policy_meta AS (
  SELECT p.tablename AS table_name, p.policyname, p.cmd, p.roles,
         p.permissive
  FROM pg_catalog.pg_policies p
  WHERE p.schemaname='public' AND p.tablename IN
    ('incidents','dwellings','incident_followups','vehicles','incident_dwelling_references')
), routine_meta AS (
  SELECT n.nspname AS schema_name, p.proname AS function_name,
         pg_catalog.pg_get_function_identity_arguments(p.oid) AS arguments,
         p.prosecdef AS security_definer,
         p.proconfig AS function_settings,
         pg_catalog.has_function_privilege('anon',p.oid,'EXECUTE') AS anon_exec,
         pg_catalog.has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_exec
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname IN ('public','private')
    AND p.proname IN ('save_parking_incident_candidates',
                      'parking_root_incident_maintenance',
                      'is_root','has_community_role')
), trigger_meta AS (
  SELECT t.table_name, tr.tgname AS trigger_name,
         p.proname AS function_name
  FROM table_meta t
  JOIN pg_catalog.pg_trigger tr ON tr.tgrelid=t.oid
  JOIN pg_catalog.pg_proc p ON p.oid=tr.tgfoid
  WHERE NOT tr.tgisinternal
)
SELECT jsonb_pretty(jsonb_build_object(
  'tables',COALESCE((SELECT jsonb_agg(to_jsonb(t)-'oid' ORDER BY table_name) FROM table_meta t),'[]'::jsonb),
  'columns',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY table_name,column_name) FROM column_meta c),'[]'::jsonb),
  'policies',COALESCE((SELECT jsonb_agg(to_jsonb(p) ORDER BY table_name,policyname) FROM policy_meta p),'[]'::jsonb),
  'functions',COALESCE((SELECT jsonb_agg(to_jsonb(r) ORDER BY schema_name,function_name,arguments) FROM routine_meta r),'[]'::jsonb),
  'triggers',COALESCE((SELECT jsonb_agg(to_jsonb(tr) ORDER BY table_name,trigger_name) FROM trigger_meta tr),'[]'::jsonb)
)) AS f09_schema_audit_read_only;
