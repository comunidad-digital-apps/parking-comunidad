-- ONLY public.qr_controls / public.plate_controls. READ ONLY.
-- 2026-12-01..2026-12-16 inclusive, Europe/Madrid.
-- Does not reveal QR tokens or searched plate values.
with bounds as (
 select timestamp '2026-12-01 00:00:00' at time zone 'Europe/Madrid' as starts_at,
        timestamp '2026-12-17 00:00:00' at time zone 'Europe/Madrid' as ends_at
),
controls as (
 select 'QR' as kind,q.community_id,q.occurred_at,q.user_id,q.metadata
 from public.qr_controls q,bounds b
 where q.occurred_at>=b.starts_at and q.occurred_at<b.ends_at
 union all
 select 'MATRICULA',p.community_id,p.occurred_at,p.user_id,p.metadata
 from public.plate_controls p,bounds b
 where p.occurred_at>=b.starts_at and p.occurred_at<b.ends_at
),
target as (
 select p.user_id,cm.community_id,p.email
 from public.profiles p
 join public.community_members cm on cm.user_id=p.user_id
 where lower(btrim(p.email))='alanmulloa@gmail.com'
   and p.state='Activo' and not p.is_root
   and cm.state='Activo' and cm.roles @> array['CONTROL']::text[]
),
root_accounts as (
 select t.auth_user_id,t.login_email
 from private.technical_root_accounts t
 where lower(btrim(t.login_email))='alanmulloa@gmail.com'
)
select c.kind,
       (c.occurred_at at time zone 'Europe/Madrid')::date as dia_madrid,
       count(*) as total,
       count(*) filter (where c.user_id is null) as sin_usuario,
       count(*) filter (where c.user_id is null and c.metadata->>'source'='SUPABASE') as candidatos,
       count(distinct c.community_id) filter (where c.user_id is null and c.metadata->>'source'='SUPABASE') as comunidades_candidatas,
       (select count(*) from target) as perfiles_control_coincidentes,
       (select count(*) from root_accounts) as cuentas_root_visibles
from controls c
group by c.kind,(c.occurred_at at time zone 'Europe/Madrid')::date
order by dia_madrid,c.kind;
