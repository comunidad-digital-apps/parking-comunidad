# F09 / F09.1 — Asociación informativa de vivienda a incidencias de matrícula no registrada

**Fecha:** 19/12/2026. **Entorno de diseño:** `supabase-poc`. **Estado:** FASE 0 — contrato y barreras de seguridad; **no habilitado**.

## Decisión funcional (responsable)

- **F09 — CONTROL al crear incidencia:** permite indicar **opcionalmente una vivienda relacionada** con una matrícula no registrada y consignar la procedencia/motivo de la información. No supone identificar al responsable ni registrar el vehículo.
- **F09.1 — ROOT después del alta:** puede añadir, cambiar o retirar esa relación con motivo de corrección, identificación del actor, fecha y registro de valores anteriores/nuevos. Requiere previsualización, confirmación y auditoría.
- ADMIN puede **revisar** la sugerencia y, si en el futuro se diseña la atribución formal, confirmar una responsabilidad mediante una operación **distinta**, no como efecto secundario de F09.
- F08 podrá mostrar esa relación en filtros operativos, pero no la considerará prueba de pertenencia ni permitirá cierres por propiedad basados solamente en vínculos informativos.

## Auditoría de código: hechos verificados

1. `assets/js/admin/incidents.js::incidentForm` genera alta sin selector de vivienda; la entrada se ensambla desde `FormData` y luego añade `ID_Vivienda: v.ID_Vivienda||''`. No introducir una selección informativa en ese campo.
2. `assets/js/supabase/incidents.js::incidentBaseCandidate` transforma `payload.ID_Vivienda` en `dwelling_id`. Ese campo forma parte del modelo de atribución existente y se utiliza para lecturas y puntuación: **NO reutilizarlo**.
3. `incidentBaseCandidate` inicializa `related_dwelling_id:null`. Ese mismo campo es utilizado por `buildIncidentCandidates` para relacionar las viviendas de participantes en incidencias de cesión/uso de un QR ajeno. **NO sobrescribirlo** para F09.
4. `mapIncident` expone `ID_Vivienda`, `ID_ViviendaRelacionada` y otros datos derivados, pero este último ya tiene significado operativo de QR. La asociación informativa F09 debe tener un nombre propio, sin falsear `ID_Vivienda`.
5. `parking_root_incident_maintenance` (migración versionada `20261210204000_root_incident_maintenance.sql`) permite solo `observed_plate`, `infraction_plate`, `authorized_plate`, `related_plate`, `type`, `situation`, `cause`, `description`, `priority`. Rechaza nuevas claves; no intentar `patch.dwelling_id` ni `patch.related_dwelling_id`.
6. El backend Supabase es **compartido por PRE y PRO**. Esta rama no aplica migraciones, no cambia RLS/RPC/Edge, no envía correos y no altera datos reales.
7. Estado de Supabase remoto no certificado: contrastar el esquema y definición SQL instalados mediante consultas **solo lectura** antes de redactar migración ejecutable. El contrato versionado no demuestra que esa misma migración exista en remoto.

## Modelo propuesto (NO desplegado)

Crear una entidad separada para la relación informativa, sin cambiar `incidents.dwelling_id` ni `incidents.related_dwelling_id`. Nombre provisional: `incident_dwelling_references`.

Campos sugeridos:
- `id`, `community_id`, `incident_id` (FK), `dwelling_id` (FK); `created_at`, `created_by`.
- `status` (`suggested`, `reviewed`, `withdrawn`). No usar el nombre `confirmed` si puede confundirse con responsabilidad formal.
- `reason` (texto breve de procedencia), `source` (`CONTROL_CREATE`, `ROOT_CORRECTION`, `ADMIN_REVIEW`).
- `supersedes_id`, `withdrawn_at`, `withdrawn_by`; historial de eventos con actor/fecha, sin borrado ni sustitución destructiva.
- Comunidad y vivienda verificadas servidor-side; las operaciones no aceptarán IDs arbitrarios sin comprobar comunidad y rol.
- Usar UTC en DB y formato Madrid al presentar fechas.

**Alternativa de esquema:** tabla de estado actual + tabla de eventos inmutables. Elegir tras auditar constraints, RLS y auditoría existentes. No reescribir snapshots ni PDFs históricos.

### Operaciones propuestas

**Alta:** la creación de la incidencia sigue por el RPC actual, pero la vivienda opcional requiere un contrato atómico, seguro frente a duplicados y `FOLLOWUP_REQUIRED`. Se debe impedir que una elección informativa genere una asociación en un expediente de tercero cuando se rechaza o reutiliza el alta. No habilitar el selector con persistencia hasta resolver esta transacción.

**ROOT:** `preview_incident_dwelling_reference` y `apply_incident_dwelling_reference` (nombres provisionales) o una ampliación aislada del RPC ROOT después de comparar la definición remota. Deben validar `IsRoot` **en SQL**, comparar versión/fingerprint, bloquear edición obsoleta y registrar `before/after` con motivo de longitud mínima. Retirar vínculo significa nuevo evento `withdrawn`, no borrar la prueba histórica. No utilizar el parche general de campos de incidencia sin aprobación.

**ADMIN:** revisión informativa independiente. Si más adelante existe atribución confirmada, requiere proceso y política propios. No convertir una relación informativa en `responsible_at_event_user_id`, `dwelling_id` o puntos automáticamente.

### Autorización

| Rol | Crear relación al alta | Ver relación operativa | Modificar relación después | Ver por mera relación |
|---|---|---|---|---|
| CONTROL | Sí, solo durante alta elegible | Solo dentro del flujo autorizado | No | No |
| ADMIN | No por atajo de CONTROL; futura revisión | Sí, por comunidad | Solo revisión definida | No |
| ROOT | Mediante corrección protegida | Sí | Sí, con preview/fingerprint/auditoría | No |
| PROPIETARIO | No | No por defecto | No | **Nunca** |

El propietario solo puede acceder por los criterios actuales autorizados en `ownerBundle`. No añadir `incident_dwelling_references` al filtro del propietario, puntaje, envío de notificaciones ni PDF oficial.

## Casos de prueba de aceptación

1. CONTROL crea un caso de matrícula no registrada **sin vivienda**: flujo actual intacto.
2. CONTROL conoce vivienda A: selecciona vivienda con motivo; verificar existencia y comunidad. La incidencia mantiene `dwelling_id=null`, puntos y propietario sin cambios.
3. Rechazar vivienda de otra comunidad y UUID ficticio **en backend**, no solo con JS.
4. Cambio de tipo a otro distinto de matrícula no registrada elimina selección y no persiste dato provisional.
5. Alta bloqueada, incidente del día reutilizado o seguimiento obligatorio: no vincular arbitrariamente una vivienda a registros previos.
6. ROOT propone A→B y previsualiza: mostrar anterior/nueva, motivo, usuario, impacto nulo en score/PDF/visibilidad. Rechazar aplicar con fingerprint obsoleto.
7. ROOT retira A: estado histórico visible para auditoría, pero no hay vivienda relacionada vigente.
8. Intentos de CONTROL, ADMIN o PROPIETARIO de aplicar corrección ROOT se deniegan en SQL.
9. PROPIETARIO de vivienda A o B no recibe incidencia únicamente por relación informativa; acceso a incidencias auténticamente propias sigue intacto.
10. No reemitir PDF oficial, no alterar snapshots, envío de correo, programación, puntuación, contadores ni reglas F06.
11. Incluir pruebas de concurrencia de correcciones, dos relaciones simultáneas y asignación a vivienda errónea.
12. Pruebas contra Postgres/Supabase **aislado**, con identidades sintéticas; no crear incidencias de prueba en backend compartido.

## Entregas y gates

- **Fase 0 (este PR Draft):** auditoría y contrato de seguridad + test offline que detecta atribuciones y campos incompatibles.
- **Fase 1:** definición de RPC/tabla/RLS **propuesta y revisada**, test SQL en DB aislada; ninguna aplicación al Supabase compartido sin aprobación expresa.
- **Fase 2:** UI F09 de alta y F09.1 ROOT con selector de viviendas del ámbito autorizado, motivos, preview, confirmación, pruebas y versión ES/EN. Feature flag OFF mientras RPC no esté aprobada y desplegada.
- **Fase 3:** pruebas operativas reales autorizadas en PRE usando datos preexistentes y sin modificar expedientes históricos inadvertidamente; promoción selectiva frontend a PRO en un PR separado.
- **Fase 4:** integración futura con F06, F07 y F08 solo tras contrato confirmado.

## No hacer

No reutilizar `incidents.dwelling_id`, `related_dwelling_id`, `responsible_at_event_user_id` ni `ID_Vivienda` para relaciones informativas. No dar acceso al propietario por vivienda sugerida. No corregir automáticamente PDFs históricos, ni cerrar casos, puntuar, mandar mails o promover PRE entera a PRO.
