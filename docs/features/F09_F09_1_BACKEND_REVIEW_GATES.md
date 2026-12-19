# F09/F09.1 — Contrato de operaciones de backend pendiente de aprobación

**Tipo:** especificación técnica NO ejecutable. **Nunca aplicar en la base compartida como parte de este PR.**

## Estado confirmado

- PR #212: pruebas de frontend y database CI correctas para la primera versión.
- El alta real usa `save_parking_incident_candidates`; las correcciones reales usan `parking_root_incident_maintenance`.
- **No está verificado el contenido SQL instalado en el Supabase remoto** ni el conjunto completo de políticas y triggers. Hacer inspección read-only antes de elegir DDL/RPC final.
- Los módulos `tools/f09/reference-intent.mjs` y `tools/preprod-tests/f09-reference-intent.test.mjs` modelan validaciones **locales y puras**. No son controles de seguridad suficientes, no están conectados a la UI y no persisten nada.

## Contrato de creación deseado

La propuesta F09 debe guardarse **únicamente si se crea una nueva incidencia elegible**. No vincular por inferencia si el RPC responde `BLOCKED`, `FOLLOWUP_REQUIRED`, `REUSED` o devuelve una incidencia ya existente.

Una alternativa segura es extender el RPC de alta para recibir `p_f09_reference` como objeto opcional y, bajo la MISMA transacción:

1. Validar comunidad, usuario autenticado, rol CONTROL/ADMIN habilitado, ID de vivienda de la comunidad, tipo exacto `Matrícula no registrada`, ausencia de vehículo registrado y motivo mínimo. En CONTROL, el selector F09 solo se muestra con ese tipo; al cambiar de tipo, se borra la elección previa. Verificarlo también en SQL, no solo en la UI.
2. Ejecutar la lógica de alta existente; identificar qué filas fueron **realmente creadas**.
3. Insertar relación informativa únicamente para esos IDs nuevos; si el alta se bloquea, no persistir la propuesta.
4. Insertar registro de auditoría con actor, fecha, `source=CONTROL_CREATE`, vivienda, motivo.
5. Confirmar todo o revertir todo. No modificar `incidents.dwelling_id`, `related_dwelling_id`, `responsible_at_event_user_id`, puntuación ni visibilidad.

Esto NO debe implementarse con `saveIncident` seguido de una segunda llamada independiente que pueda fallar a mitad de camino.

## Contrato de corrección ROOT deseado

Operaciones `ADD`, `REPLACE`, `WITHDRAW` mediante RPC especializado con permisos comprobados en SQL; argumentos: comunidad, incidencia, nueva vivienda nullable, motivo, `expected_revision` o fingerprint y `p_apply` false/true.

- La incidencia debe ser de tipo **`Matrícula no registrada`**. ROOT no puede usar F09.1 para alterar asociaciones de otros tipos; una rectificación del tipo de incidencia debe utilizar el flujo de corrección ya autorizado y reevaluar por separado cualquier vínculo informativo.
- Previsualización read-only devuelve estado previo, siguiente, operación, actor y token anti-stale.
- Aplicación toma bloqueo de fila/registro, revisa token y permisos, comprueba vivienda/comunidad y deja auditoría before/after inmutable.
- Retirar es desactivar el vínculo vigente, no borrar el historial.
- No se permite corregir una incidencia absorbida sin resolver explícitamente el expediente superviviente.
- Proteger cambios concurrentes, reintentos, dobles clics y solicitudes no autorizadas.
- No se confunde una relación informativa con responsabilidad confirmada. La confirmación futura, si se autoriza, exige política separada.

## RLS, roles y salida de datos

- Denegar acceso directo de escritura al usuario final a la nueva tabla; exponer solamente operaciones autorizadas mediante RPC revisado.
- No mostrar relaciones informativas ni sugerencias en `ownerBundle`, informes del propietario, puntuaciones, PDFs oficiales o destinatarios de Resend por el hecho de estar asociadas a vivienda.
- Auditar invocaciones, especialmente funciones SECURITY DEFINER: `SET search_path=''`, nombres de tablas calificados, autorización y pertenencia a comunidad en cada rama.
- Verificar revocación por defecto de EXECUTE de RPC nuevas a `PUBLIC`, y grants mínimos y explícitos.
- No ampliar `dwelling_id` ni los significados de `related_dwelling_id`.

## Evidencias exigibles para implementar

1. SQL remoto: tablas actuales, constraints, RLS, permisos, triggers y RPC de alta/ROOT, en **solo lectura**.
2. Diseño DDL/RPC versionado con test contra Postgres aislado: alta limpia, no-op, bloqueado, seguimiento, ROOT ADD/REPLACE/WITHDRAW, idempotencia/concurrencia, aislamiento por comunidad, propietario sin lectura, score/PDF intactos.
3. Revisión de resultados y autorización explícita de cualquier instalación sobre Supabase compartido PRE/PRO.
4. Activar selector F09 y corrector F09.1 únicamente cuando backend sea compatible; pruebas de UI y smoke sin escrituras productivas.
