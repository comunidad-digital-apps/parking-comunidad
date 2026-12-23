-- F06-QR-02 - Correct a read-only diagnostic false positive for absent QR.
-- Approved #291 rule is already installed on the SHARED PRE/PRO Supabase database.
-- Do not run without SEPARATE explicit authorization. Not a migration.
-- Observed previous definition MD5: c27d2ddc258d58cc8be679fa9adace51.
-- All 3 observed vehicles are Suspendido + slot NULL + qr_token NULL + qr_state NULL.
-- In particular, 8459HLR is a Moto: absence of QR is expected.
-- This changes only the Suspendido/Baja subpredicate inside the existing RPC,
-- not the parking authorization rules, vehicles, tokens, slots, or other checks.
DO $f06_qr02$
DECLARE
  v_function regprocedure := 'public.parking_consistency_report()'::regprocedure;
  v_sql text;
  v_pattern text := $pattern$v[.]state[[:space:]]+in[[:space:]]*[(][[:space:]]*'Suspendido'[[:space:]]*,[[:space:]]*'Baja'[[:space:]]*[)][[:space:]]+and[[:space:]]*[(][[:space:]]*v[.]qr_token[[:space:]]+is[[:space:]]+not[[:space:]]+null[[:space:]]+or[[:space:]]+v[.]qr_state[[:space:]]+is[[:space:]]+distinct[[:space:]]+from[[:space:]]*'Revocado'[[:space:]]*[)]$pattern$;
  v_matches integer;
  v_new text := $new$
v.state in ('Suspendido','Baja')
           and (
             v.qr_token is not null
             or v.qr_state = 'Activo'
           )$new$;
BEGIN
  SELECT pg_get_functiondef(v_function::oid) INTO v_sql;
  IF v_sql IS NULL THEN
    RAISE EXCEPTION 'Missing parking_consistency_report; no changes made';
  END IF;
  -- Fail closed on unexpected definitions; only spacing may vary.
  SELECT count(*) INTO v_matches FROM regexp_matches(v_sql, v_pattern, 'g');
  IF v_matches <> 1 THEN
    RAISE EXCEPTION
      'Installed F06-QR-01 Suspendido/Baja predicate differs (% matches); no changes made',
      v_matches;
  END IF;
  IF strpos(upper(v_sql), 'SECURITY DEFINER') = 0
     OR strpos(v_sql, 'private.is_root()') = 0
     OR strpos(v_sql, 'array[''ADMIN'']::text[]') = 0
     OR strpos(v_sql, 'NO_ACTIVO_CON_ACCESO') = 0
     OR strpos(v_sql, 'v.state = ''Desasignado''') = 0 THEN
    RAISE EXCEPTION 'Role, report or QR state contract differs; no changes made';
  END IF;

  -- Recreate ONLY the existing RPC with the smallest possible predicate change.
  EXECUTE regexp_replace(v_sql, v_pattern, v_new);

  IF strpos(pg_get_functiondef(v_function::oid), v_new) = 0 THEN
    RAISE EXCEPTION 'F06-QR-02 post-install predicate verification failed';
  END IF;
  RAISE NOTICE 'F06-QR-02 report predicate updated. Previously installed SHA/roles preserved by CREATE OR REPLACE.';
END;
$f06_qr02$;
