# F06.2 — Propuestas acreditadas en Administración → Revisión de datos

La sección correcta es **Administración → Revisión de datos**, junto a las comprobaciones de integridad existentes. Se reutiliza `incident_can_regularize(uuid[])` en el payload de incidencias del personal; no se crea tabla, RPC ni pantalla separada.

- Bandeja limitada a **ADMIN/ROOT**, independiente del listado de Incidencias y del propietario.
- Control de visibilidad mediante la configuración existente `IncidenciaPlazoPropuestaActiva`, desactivada por defecto. No modificarla desde este PR.
- Muestra únicamente expedientes abiertos «Matrícula no registrada» cuyo `can_regularize` fue verificado por PostgreSQL. Requiere el estado de consulta `VERIFICADO`; errores de RPC se excluyen y anuncian sin proponer cierres.
- Botón «Revisar expediente» lleva al detalle original de Administración → Incidencias, que conserva cierre manual, acción obligatoria, comentario obligatorio, auditoría y PDF.
- Si no hay propuestas, la sección indica cero. Los avisos temporales de QR no son evidencia de regularización y quedan separados.
- Los automatismos F07.1 (QR y registro) siguen OFF y no se modifica ningún correo.
- La revisión de inconsistencias de datos existente permanece intacta. Si falla la consulta a incidencias, se conserva la revisión de integridad y se informa de la indisponibilidad de propuestas.

Tests: listado acreditado, casos de falsa elegibilidad, no exposición OWNER, ausencia de cierres directos y paridad del bundle PRO. Smoke tras merge: comprobar sección en Revisión de datos, OFF por defecto, sin cerrar incidencias durante la comprobación.
