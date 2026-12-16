-- READ ONLY. Run AFTER an explicitly approved historical attribution.
-- Only QR scans and plate searches; never exposes scanned tokens or searched plates.
-- Period: 2026-12-01..2026-12-16 (inclusive, Europe/Madrid).
WITH bound AS (
 SELECT timestamp '2026-12-01 00:00:00' AT TIME ZONE 'Europe/Madrid' AS start_at,
        timestamp '2026-12-17 00:00:00' AT TIME ZONE 'Europe/Madrid' AS end_at
),
target AS (
 SELECT p.user_id, cm.community_id
 FROM public.profiles p
 JOIN public.community_members cm ON cm.user_id=p.user_id
 WHERE lower(btrim(p.email))='alanmulloa@gmail.com'
   AND p.state='Activo' AND NOT p.is_root
   AND cm.state='Activo'
   AND cm.roles @> ARRAY['CONTROL']::text[]
),
controls AS (
 SELECT 'QR'::text AS kind,q.user_id,q.community_id,q.metadata
 FROM public.qr_controls q,bound b
 WHERE q.occurred_at>=b.start_at AND q.occurred_at<b.end_at
 UNION ALL
 SELECT 'MATRICULA',p.user_id,p.community_id,p.metadata
 FROM public.plate_controls p,bound b
 WHERE p.occurred_at>=b.start_at AND p.occurred_at<b.end_at
)
SELECT c.kind,
       count(*) AS total_controles_periodo,
       count(*) FILTER (WHERE c.metadata->>'source'='SUPABASE'
         AND c.user_id IS NULL) AS todavia_sin_usuario_supabase,
       count(*) FILTER (WHERE c.metadata->>'attribution_source'='operator_confirmed_historical'
         AND c.metadata->>'actor_role'='ROOT'
         AND EXISTS (SELECT 1 FROM target t
           WHERE t.user_id=c.user_id AND t.community_id=c.community_id))
         AS regularizados_a_control_alan,
       count(*) FILTER (WHERE c.metadata->>'attribution_source'='operator_confirmed_historical'
         AND (c.user_id IS NULL OR NOT EXISTS (SELECT 1 FROM target t
           WHERE t.user_id=c.user_id AND t.community_id=c.community_id)))
         AS marcados_a_usuario_incorrecto,
       (SELECT count(*) FROM target) AS cantidad_perfiles_control_objetivo
FROM controls c
GROUP BY c.kind
ORDER BY c.kind;
