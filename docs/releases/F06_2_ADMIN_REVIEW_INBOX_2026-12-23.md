# F06.2 — Bandeja de propuestas de regularización acreditadas (PRO)

Se reutiliza `incident_can_regularize(uuid[])` que ya calcula **PostgreSQL**: no hay nueva tabla/RPC, automatización ni scoring. La lista se calcula únicamente en el payload de incidencias de staff y se presenta dentro de **Administración → Incidencias**.

- Acceso visual limitado a ADMIN/ROOT; no se incorpora en `ownerSharedIncidents` y la vista de PROPIETARIO sigue RLS-scoped.
- Desactivada inicialmente mediante el **interruptor existente** `IncidenciaPlazoPropuestaActiva` (Configuración → Identidad). No se activa ni se cambia ninguna configuración en el PR.
- Si está ON, muestra únicamente incidencias **abiertas**, de tipo **Matrícula no registrada**, sin cierre ni absorción, para las cuales la RPC ya devolvió `can_regularize:true`. Acompaña el motivo devuelto por backend y un botón «Revisar expediente» que abre la vista original.
- El botón **no cierra**: ADMIN/ROOT todavía debe abrir «Cerrar», elegir `Regularización` entre las acciones respaldadas por la RPC, aportar comentario obligatorio y confirmar, con los controles de permisos, scoring y PDF existentes.
- Si la RPC falla, el payload marca `RegularizacionEstadoConsulta='NO_DISPONIBLE'` y fuerza `RegularizacionDisponible=false`. Jamás interpreta coincidencia de matrícula, alta actual o QR mostrado como una propuesta válida.
- Los **avisos QR dentro de plazo son informativos** y siguen fuera de la bandeja acreditada: sin escaneo QR acreditado y reglas propias no se debe proponer «regularización».
- Los cierres F07.1 por QR/vehículo tienen interruptores independientes que siguen OFF; no se modifican ni se activan correos.
- Mantiene la protección histórica F11.4 por el backend actual; ningún expediente se altera por visitar la bandeja.

**Alcance:** mejora segura de revisión por ADMIN/ROOT sin backend nuevo. No constituye una nueva bandeja de decisiones persistidas o workflow de aprobación; el expediente y el cierre manual existente son los puntos auditados.

**Validación:** tests de elegibilidad con falsos positivos/adversariales, privilegios visuales, fail-closed RPC y presencia en bundle PRO. Tras fusionar, smoke manual en PRO: confirmar OFF, habilitar en revisión separada si se aprueba, ver propuestas solo cuando haya evidencia backend, abrir detalle, sin cerrar casos de prueba ni enviar correos.
