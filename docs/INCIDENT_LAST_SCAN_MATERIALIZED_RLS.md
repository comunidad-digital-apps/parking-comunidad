> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# PRE: diagnostico y despliegue controlado de «Último escaneo»

## Hallazgo reproducido

La RPC `incident_last_scan_times_for_ids(uuid[])` instalada en PRE devuelve PostgreSQL `57014` (`statement timeout`). Con JWT valido + rol `authenticated` y RLS real:

- Funcion completa: **4051.603 ms** para 20 incidencias, **80.833** accesos `shared hit`.
- Una sola busqueda `LATERAL` sobre matriculas: **213.381 ms**, **4.171** buffers; plan `Seq Scan on plate_controls` con `private.has_community_role`, 495 filas examinadas.
- Lectura simple de `plate_controls`: **0.226 ms** para 495 filas.
- Sin `request.jwt.claims.iat` la sesion no pasa `private.session_is_current()` y las pruebas producen **cero incidencias** de manera enganosa.

## Correccion propuesta

La migracion `20261208164500_incident_last_scan_materialized_rls.sql` reemplaza la definicion de la **misma firma** RPC:

- `SECURITY INVOKER` inalterado: se respetan RLS y revocacion de sesion en `incidents`, `qr_controls` y `plate_controls`.
- Incidencias solicitadas, validadas por permisos y limitadas a 100 IDs, en una CTE `MATERIALIZED`.
- QR visible y matriculas visibles materializados cada uno **una sola vez por llamada**, en lugar de consultar controles hasta tres veces **por incidencia**.
- Tres asociaciones por `UNION ALL` (vehiculo QR, vehiculo matricula, placa observada normalizada); `MAX(occurred_at)` por incidencia.
- Se preservan comunidad, `occurred_at - interval '1 hour'`, `coalesce(closed_at,now())`, y `NULL` cuando no existen controles.
- Sin nuevo indice, sin modificaciones de datos, sin cambios de frontend y sin activar notificaciones.

## Validacion y criterios de aceptacion

1. CI frontend y DB (Supabase aislado) verdes. `supabase/tests/034_incident_last_scan_materialized_rls.sql` comprueba permisos ADMIN / CONTROL / ROOT, prohibicion PROPIETARIO y anonimo, aislamiento, limite 100 IDs, duplicados, fechas QR/matricula, exclusiones por cierre, ausencia de dato y revocacion de sesion. No hay umbrales de tiempo artificiales en pgTAP.
2. **No aplicar la migracion ni mergear el PR** hasta revisar el CI. Despues hacer `supabase migration list --linked` y `supabase db push --linked --dry-run` en la rama del PR. Se permite solo esta migracion pendiente.
3. En Supabase SQL Editor, antes y despues de instalar la migracion, medir desde la **misma comunidad, mismo JWT simulado con `iat` reciente** y rol `authenticated`; usar `BEGIN`, establecer `request.jwt.claims`, `SET LOCAL ROLE authenticated`, ejecutar el SQL de abajo y `ROLLBACK`.
4. Comprobar `EXPLAIN (ANALYZE, BUFFERS)`, `rows = 20`, y tiempo del plan. Objetivo: mejora sustancial frente a 4052 ms y 80.833 buffers. Si el rendimiento sigue siendo inadecuado, **no promover**. No ocultar fallos aumentando `statement_timeout`.
5. Revisar paridad de fechas con controles reales bajo ADMIN y CONTROL, comprobar PROPIETARIO y comunidad ajena, y ROOT. Aceptacion funcional: las incidencias asociadas dejan de aparecer `No disponible` y muestran fecha real; `—` solo cuando no hay escaneo.
6. Merge **solo** a `supabase-poc`, nunca a `main`, despues de aplicar migracion y validar. PRE/PRO usan el mismo proyecto Supabase. Los correos automáticos siguen desactivados.

### Medicion SQL (uso exclusivo con una identidad autorizada y transaccion local)

```sql
begin;
select set_config('request.jwt.claims', jsonb_build_object(
 'sub', cm.user_id::text, 'role', 'authenticated',
 'iat', floor(extract(epoch from now()))::bigint
)::text, true)
from public.community_members cm
join public.incidents i on i.community_id = cm.community_id
where cm.state = 'Activo' and cm.roles && array['ADMIN','CONTROL']::text[]
  and i.state = 'Abierta'
limit 1;
set local role authenticated;
select auth.uid() is not null as authenticated,
       private.session_is_current() as session_valid,
       (select count(*) from public.incidents) as incidents_visible;
explain (analyze,buffers,verbose)
select * from public.incident_last_scan_times_for_ids(
 array(select id from public.incidents where state='Abierta' limit 20)
);
rollback;
```

La seleccion no debe divulgar identificadores personales ni JWTs reales. Si el SQL Editor devuelve `Unable to reach the server`, comprobar primero `SELECT NOW()` en una pestaña independiente y no repetir simultaneamente ejecuciones largas.

## Rollback

La migracion no modifica registros. Si es necesario revertir su definicion, publicar una migracion posterior que restaure `20261208153000_incident_last_scan_bounded_rpc.sql`. Evitar `db reset` o restablecer el proyecto compartido.
