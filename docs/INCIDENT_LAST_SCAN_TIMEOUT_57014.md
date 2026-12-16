> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Incidencias / Último escaneo — corrección de timeout 57014

## Evidencia

- 90 QR y 495 controles de matrícula almacenados; 55 de 58 incidencias abiertas tienen controles relacionados por los criterios de fecha y matrícula/vehículo.
- En Chrome, `POST /rest/v1/rpc/incident_last_scan_times` devuelve HTTP 500 con `{"code":"57014","message":"canceling statement due to statement timeout"}`.
- El frontend ocultaba el error devolviendo `[]`, por lo que todas las filas mostraban `—`.

## Cambio técnico

- Nueva función **de solo lectura** `public.incident_last_scan_times_for_ids(uuid[])`, `SECURITY INVOKER` y máximo 100 IDs por ejecución.
- La consulta devuelve exclusivamente IDs de incidencia que el usuario ya puede leer (RLS aplicado de nuevo en SQL), acotados por los IDs facilitados; no recorre toda la base.
- Divide QR por vehículo, matrícula por vehículo y matrícula observada normalizada en tres búsquedas sin `OR`, cada una con `ORDER BY occurred_at DESC LIMIT 1`.
- Mantiene la ventana original: desde `occurred_at - interval '1 hour'` hasta `closed_at` (o ahora para abiertas).
- No altera escaneos, incidencias, autorizaciones, adjuntos ni notificaciones.
- Si la RPC falla, en PRE se muestra **No disponible** y un aviso de consola con el **código**, no datos privados. El símbolo `—` queda reservado a filas realmente sin coincidencias cuando la consulta tuvo éxito.

## Secuencia de despliegue (instancia Supabase compartida PRE/PRO)

1. Verificar CI completo del PR. No mergear todavía.
2. En Mac, checkout `supabase-poc`, `supabase migration list --linked` y `supabase db push --linked --dry-run` contra `tefnzjvylcvffnorgzls`. Si la única pendiente es `20261208153000_incident_last_scan_bounded_rpc.sql`, aplicar `supabase db push --linked`. **La migración se publicará en la rama PRE al mergear**; para instalarla antes, usar un checkout revisado de la rama del PR exclusivamente para la migración, sin cambiar `main`.
3. Confirmar firma y seguridad con consulta de lectura:
   ```sql
   select p.oid::regprocedure::text as signature,p.prosecdef as security_definer
   from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='public' and p.proname='incident_last_scan_times_for_ids';
   ```
   Se espera `public.incident_last_scan_times_for_ids(uuid[])` y `false`.
4. Solo una vez instalada la nueva función, mergear este PR a `supabase-poc`. **No mergear a `main`**. Confirmar Smoke Pages + regresión PRE autenticada.
5. Con ADMIN y CONTROL, comprobar `POST /rest/v1/rpc/incident_last_scan_times_for_ids` HTTP 200, duraciones y fechas reales en varias de las 55 incidencias relacionadas; comprobar las 3 sin coincidencias (`—`). Revisar también ROOT. Si hay timeouts, capturar el código y consultar un plan `EXPLAIN (ANALYZE, BUFFERS)` en entorno aislado/seguro, sin subir `statement_timeout` como solución.
6. Si falla PRE, revertir el cambio de frontend; la nueva función SQL es independiente, no ejecuta escrituras ni sustituye la función anterior.

No usar `db reset`, no forzar otras migraciones ni activar envío automático de Resend/MailApp.
