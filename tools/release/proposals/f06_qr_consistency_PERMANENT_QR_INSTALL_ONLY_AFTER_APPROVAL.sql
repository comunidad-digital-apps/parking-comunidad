-- F06-QR-01: Align the read-only consistency diagnostic with permanent QR rules.
-- PRE and PRO share one Supabase database. Do NOT execute without independent approval.
-- This proposal is OUTSIDE supabase/migrations to avoid automatic installation.
--
-- This changes only the NO_ACTIVO_CON_ACCESO predicate inside the existing RPC.
-- The live definition confirmed on 2026-12-23 has MD5:
-- 22467b0d66c68522f0bc056f85ec5d18
--
-- PostgreSQL preserves the function owner, signature and privileges when
-- CREATE OR REPLACE FUNCTION is executed against the existing function.
-- Other checks, role gates, SECURITY DEFINER and search_path are preserved
-- verbatim because the installed definition is used as the input.
DO $consistency_patch$
DECLARE
  v_function regprocedure := 'public.parking_consistency_report()'::regprocedure;
  v_sql text;
  v_pattern text := $pattern$and[[:space:]]+v[.]state[[:space:]]+in[[:space:]]*[(][[:space:]]*'Desasignado'[[:space:]]*,[[:space:]]*'Suspendido'[[:space:]]*,[[:space:]]*'Baja'[[:space:]]*[)][[:space:]]+and[[:space:]]*[(][[:space:]]*v[.]slot[[:space:]]+is[[:space:]]+not[[:space:]]+null[[:space:]]+or[[:space:]]+v[.]qr_token[[:space:]]+is[[:space:]]+not[[:space:]]+null[[:space:]]+or[[:space:]]+v[.]qr_state[[:space:]]+is[[:space:]]+not[[:space:]]+null[[:space:]]*[)]$pattern$;
  v_matches integer;
  v_new text := $new$
and v.state in ('Desasignado','Suspendido','Baja')
       and (
         v.slot is not null
         or (
           v.state in ('Suspendido','Baja')
           and (
             v.qr_token is not null
             or v.qr_state is distinct from 'Revocado'
           )
         )
         or (
           v.state = 'Desasignado'
           and (
             (v.qr_state = 'Activo' and nullif(btrim(v.qr_token), '') is null)
             or (v.qr_state = 'Revocado' and v.qr_token is not null)
             or v.qr_state is null
           )
         )
       )$new$;
BEGIN
  SELECT pg_get_functiondef(v_function::oid) INTO v_sql;

  IF v_sql IS NULL THEN
    RAISE EXCEPTION 'Missing parking_consistency_report: manual review required';
  END IF;
  -- Accept layout differences only, never a different logical predicate.
  SELECT count(*) INTO v_matches FROM regexp_matches(v_sql, v_pattern, 'g');
  IF v_matches <> 1 THEN
    RAISE EXCEPTION
      'Installed parking_consistency_report predicate differs: refuse automatic replacement (% exact-semantic matches)', v_matches;
  END IF;
  IF strpos(upper(v_sql), 'SECURITY DEFINER') = 0 THEN
    RAISE EXCEPTION 'SECURITY DEFINER contract differs: refuse automatic replacement';
  END IF;
  IF strpos(v_sql, 'private.is_root()') = 0
     OR strpos(v_sql, 'array[''ADMIN'']::text[]') = 0 THEN
    RAISE EXCEPTION 'ADMIN/ROOT authorization contract differs: manual review required';
  END IF;

  -- Only DDL for the existing report RPC; no vehicle, QR, slot or incident DML.
  EXECUTE regexp_replace(v_sql, v_pattern, v_new);

  IF strpos(
    pg_get_functiondef(v_function::oid),
    v_new
  ) = 0 THEN
    RAISE EXCEPTION 'Post-install predicate verification failed';
  END IF;
END;
$consistency_patch$;
