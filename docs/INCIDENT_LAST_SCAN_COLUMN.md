> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Columna «Último escaneo» en Incidencias

## Funcionalidad
- En **Incidencias → Lista de incidencias**, añadir **Último escaneo** después de Fecha, antes de Matrícula.
- Fecha/hora de Madrid, sortable, exportada a Excel/CSV.
- Mostrar **—** si no hay eventos de escaneo/control identificables, sin presentar último seguimiento como último escaneo.
- Los controles de origen son `qr_controls` (por vehículo) y `plate_controls` (por vehículo o matrícula observada normalizada), siempre restringidos a la comunidad y a la ventana desde una hora antes de la fecha de incidencia hasta su cierre (o ahora para abiertas).
- El campo es una fecha de **último control asociado**, no una confirmación de responsabilidad del conductor y no se utiliza para modificar incidencias. Ninguna identidad de operador se expone.
- Si no está aplicada la migración de solo lectura, se muestra **—**, pero la lista no debe dejar de cargar.

## Despliegue en dos fases — no tocar la base compartida sin autorización
1. Revisar CI en PR. **Aplicar solo la migración** `20261208140000_incident_last_scan_readonly.sql` cuando se autorice, a la instancia compartida PRE/PRO `tefnzjvylcvffnorgzls`. Es una función `SECURITY INVOKER` que respeta el RLS existente; no altera tablas ni escribe datos, y restringe su ejecución a usuarios autenticados.
2. Una vez aplicada la migración, mergear en `supabase-poc` y comprobar en PRE con un usuario ADMIN que la columna aparece, que una incidencia con controles reales muestra fecha, y que una sin controles muestra —. Validar formato en móvil, paginación, CSV y Excel.
3. No hacer merge a `main` ni desplegar PRO en este cambio.

**Importante:** una búsqueda de matrícula registrada como control cuenta como evento de control; no solo una lectura de QR. Si el producto debe mostrar estrictamente el último escaneo **QR**, se debe ajustar el origen eliminando `plate_controls` antes de aplicar la migración.

## Validación
`node --test tools/preprod-tests/incident-last-scan-column.test.mjs`

Ninguna modificación al envío Resend/Apps Script, outbox, histórico, permisos de envío, PDFs oficiales ni Excel semanal de notificaciones.
