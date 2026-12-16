> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# PRE: separar ultima lectura de QR y ultima busqueda de matricula

## Evidencia
La incidencia observada de matricula 2332KJR, sin vehiculo registrado, tiene ultimo QR nulo y ultima busqueda 08/12/2026 10:45:42 (Europe/Madrid). El PR #82 soluciono la consulta lenta mediante CTEs materializadas, pero devolvia `MAX` de `qr_controls` y `plate_controls` en la misma columna etiquetada como escaneo.

## Contrato de la correccion
- Una RPC nueva, `incident_last_control_times_for_ids(uuid[])`, devuelve `incident_id`, `last_qr_at` y `last_plate_lookup_at` independientes.
- Solo `qr_controls` alimenta «Ultimo QR», y solo `plate_controls` alimenta «Ultima busqueda». Un seguimiento de incidencia nunca se interpreta como control.
- Se conserva `SECURITY INVOKER` y RLS de las tres tablas, la revocacion de sesiones, maximo 100 IDs, permisos ROOT/ADMIN/CONTROL, aislamiento por comunidad y ventana desde una hora antes del hecho hasta cierre/ahora.
- Los controles accesibles se materializan una vez por llamada, con las tres rutas de vinculacion del PR #82. No se crean indices ni se editan registros.
- Ausencia de control: guion «—»; fallo de consulta: «No disponible», nunca se confunden.
- Ordenacion y exportacion CSV/XLSX de incidencias muestran fechas separadas en Europe/Madrid. Sin cambios en PDFs oficiales, informes semanales ni notificaciones.
- Se conserva la RPC antigua para compatibilidad y posible rollback de interfaz.

## Despliegue condicionado
**La base Supabase sirve PRE y PRO. No aplicar migraciones ni hacer merge sin autorizacion expresa.**

1. Validar frontend, npm test y pgTAP en Supabase aislado. Asegurar la sincronizacion del bundle versionado.
2. Comprobar `supabase migration list --remote` y `supabase db push --dry-run --remote`. Debe aparecer solo `20261208180000_incident_last_control_sources.sql`.
3. Tras autorizacion, aplicar solo esa migracion aditiva antes de activar la UI nueva en PRE; verificar firma de RPC, `prosecdef = false` y permisos.
4. Benchmark de la nueva RPC con JWT de sesion valida y rol `authenticated`, frente a #82, con `EXPLAIN (ANALYZE, BUFFERS)`. No elevar `statement_timeout` ni reducir RLS.
5. Validar fechas por origen, casos sin QR como 2332KJR, cierre, sin coincidencias, ADMIN, CONTROL, ROOT, PROPIETARIO, comunidad ajena, ordenacion, exportacion, HTTP 200 y ausencia de 57014.
6. Merge **solo** a `supabase-poc` con autorizacion, nunca `main`.

No modificar historicoss, correos, outbox, politicas RLS ni PDFs.
