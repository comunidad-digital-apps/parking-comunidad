# F09/F09.1 — Prototipo de backend transaccional aislado

**Fuente:** definiciones SQL vigentes aportadas por el responsable el 19/12/2026, posteriores al PR #214. **Estado:** propuesta NO desplegada.

## Comprobaciones contra SQL real

1. `private.insert_parking_incident_candidate` inserta la vivienda atribuida en `incidents.dwelling_id` y la vivienda QR secundaria en `incidents.related_dwelling_id`. F09 no debe escribir en esos campos.
2. `public.save_parking_incident_candidates` crea incidencias cuando no hay coincidencias previas; también puede crear una nueva parte de un evento cuando otras se reutilizan. Devuelve `mode=CREATED` con `created[]`, pero `FOLLOWUP_REQUIRED` y `BLOCKED` no deben crear referencias.
3. `parking_root_incident_maintenance` valida ROOT, calcula un fingerprint y soporta correcciones/merges; su whitelist no admite vivienda. No lo extendemos: F09.1 tendrá su propia operación.
4. Trigger `incidents_select` permite propietarios según `private.owns_dwelling(dwelling_id)`; la tabla nueva no concede SELECT a propietario.
5. Triggers actuales actúan en `incidents` y `vehicles`, no en tablas F09. El prototipo no hace UPDATE de esas tablas.

## Diseño backend aislado

Archivo `docs/features/F09_F09_1_ISOLATED_BACKEND_PROTOTYPE.sql`, **fuera de migrations** y terminado en `ROLLBACK`.

- Dos tablas privadas por RLS: estado actual de vivienda sugerida y eventos auditados inmutables.
- **No FORCE RLS**: a diferencia del diseño preliminar del PR #214, el propietario de una RPC `SECURITY DEFINER` puede necesitar acceso de propietario de tabla para escribir. Con `FORCE RLS` y sin policies incluso esa RPC puede quedar bloqueada. Confirmar roles/propiedad efectivos en una BD aislada.
- La función de alta `save_parking_incident_candidates_f09` envuelve la RPC actual **en una sola transacción**, sin redefinir la original. Solo admite una candidatura cuando se propone vivienda, y asocia únicamente un incidente nuevo, tipo `Matrícula no registrada`, sin vehículo ni vivienda atribuida. Un `BLOCKED` o `FOLLOWUP_REQUIRED` no crea la asociación.
- La RPC separada `parking_root_incident_dwelling_reference` implementa previsualización y aplicación `ADD/REPLACE/WITHDRAW` con revisión de versión, bloqueo de incidencia, tipo, comunidad y rol ROOT comprobados en SQL; incluye auditoría.
- El formato es **prototipo**, no diseño aprobado para aplicar. Falta API staff de consulta, límites de acceso, índices/FK compuestas para asegurar integridad de comunidad, y tests aislados de concurrencia.

## Requisitos para pasar a migración instalable

- Confirmar mediante `pg_get_functiondef` los cuerpos más recientes antes del deploy: en este caso se compararon las definiciones facilitadas por el usuario; no se consultó automáticamente SQL remoto.
- Probar el SQL en Postgres aislado con roles `anon`, `authenticated`, `CONTROL`, `ADMIN`, `ROOT`, `PROPIETARIO`, y funciones de Supabase simuladas según entorno.
- Verificar alta normal, alta con vivienda, rechazo de matrícula registrada, `BLOCKED`, `FOLLOWUP_REQUIRED`, alta parcial de evento y rollback total ante error.
- Probar ROOT `ADD`, `REPLACE`, `WITHDRAW`, no-op, edición concurrente, token obsoleto, inciso absorbido y comunidad ajena.
- Verificar que usuarios propietarios no pueden leer asociaciones ni incidencias adicionales, tampoco por RPC `SECURITY DEFINER`; no se altera score/PDF/notificaciones.
- No ejecutar este archivo en SQL Editor de PRE/PRO ni automatizarlo en CI conectado al proyecto compartido. **Aprobación explícita de backend** antes de crear migración final y habilitar UI.
