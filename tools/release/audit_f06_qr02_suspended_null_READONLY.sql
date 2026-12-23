-- F06-QR-02: strictly READ ONLY. No QR token is returned.
SELECT
 md5(pg_get_functiondef('public.parking_consistency_report()'::regprocedure)) AS huella_actual,
 strpos(pg_get_functiondef('public.parking_consistency_report()'::regprocedure),
    'v.qr_state is distinct from ''Revocado''') > 0 AS queda_regla_null_como_error,
 strpos(pg_get_functiondef('public.parking_consistency_report()'::regprocedure),
    'v.qr_state = ''Activo''') > 0 AS contiene_comprobacion_qr_activo;
SELECT habitual_plate AS matricula, type AS tipo, state AS estado, slot,
  (nullif(btrim(qr_token),'') IS NOT NULL) AS tiene_token_qr,
  qr_state AS estado_qr,
  CASE WHEN slot IS NOT NULL OR qr_token IS NOT NULL OR qr_state = 'Activo'
    THEN 'REVISAR: posible acceso o QR incoherente'
    ELSE 'CORRECTO: sin plaza ni QR operativo'
  END AS diagnostico_propuesto
FROM public.vehicles
WHERE upper(replace(habitual_plate,' ','')) IN
 ('0033HGC','5786JNL','8459HLR','1272HVX','7127NNN')
ORDER BY habitual_plate;
