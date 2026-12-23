-- F06-QR-01 READ-ONLY preflight / postflight. No token values are returned.
-- Run on shared Supabase before requesting separate permission to apply DDL.
SELECT
  md5(pg_get_functiondef('public.parking_consistency_report()'::regprocedure)) AS function_md5,
  strpos(
    pg_get_functiondef('public.parking_consistency_report()'::regprocedure),
    'and (v.slot is not null or v.qr_token is not null or v.qr_state is not null)'
  ) > 0 AS old_predicate_present;

-- Specific observed vehicles: all results are expected to be OK.
WITH candidate AS (
  SELECT habitual_plate AS plate, state, slot,
         nullif(btrim(qr_token), '') IS NOT NULL AS token_exists,
         qr_state,
         (
           slot IS NOT NULL
           OR (
             state IN ('Suspendido','Baja')
             AND (
               qr_token IS NOT NULL
               OR qr_state IS DISTINCT FROM 'Revocado'
             )
           )
           OR (
             state = 'Desasignado'
             AND (
               (qr_state = 'Activo' AND nullif(btrim(qr_token), '') IS NULL)
               OR (qr_state = 'Revocado' AND qr_token IS NOT NULL)
               OR qr_state IS NULL
             )
           )
         ) AS would_raise_no_activo_con_acceso
  FROM public.vehicles
  WHERE upper(replace(habitual_plate, ' ', '')) IN ('1272HVX','7127NNN')
)
SELECT plate, state, slot, token_exists, qr_state,
       CASE
         WHEN would_raise_no_activo_con_acceso THEN 'REVIEW_ANOMALY'
         ELSE 'OK'
       END AS proposed_diagnostic
FROM candidate
ORDER BY plate;

-- Cross-community overview: read-only, aggregates only.
SELECT
  state,
  count(*) FILTER (WHERE slot IS NOT NULL) AS with_slot,
  count(*) FILTER (WHERE qr_token IS NOT NULL) AS with_qr_token,
  count(*) FILTER (WHERE qr_state = 'Revocado') AS qr_revoked,
  count(*) FILTER (WHERE qr_state = 'Activo') AS qr_active
FROM public.vehicles
WHERE state IN ('Desasignado','Suspendido','Baja')
GROUP BY state
ORDER BY state;
