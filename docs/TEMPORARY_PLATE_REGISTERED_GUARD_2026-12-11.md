# Matrículas registradas no elegibles como temporales — 11/12/2026

**Estado:** cambio propuesto y versionado, NO aplicado al Supabase compartido PRE/PRO.

## Regla
Al crear, editar o prorrogar un período temporal activo, la matrícula normalizada no podrá coincidir con ninguna matrícula habitual registrada en la misma comunidad, cualquiera que sea el estado del otro vehículo: Activo, Desasignado, Suspendido o Baja. La propia matrícula habitual del vehículo destinatario permanece prohibida como antes. Los registros de otras comunidades no bloquean.

## Implementación
- Migración `20261211121500_temporary_plate_registered_any_state.sql`: sustituye únicamente la función `public.validate_temporary_period()`, sin redefinir el trigger ni actualizar datos. Elimina el filtro anterior `v.state='Activo'`; mantiene verificaciones de vehículo de destino activo, fecha, solapamientos, comunidad, anulaciones y permisos preexistentes.
- Test `supabase/tests/037_temporary_plate_registered_any_state.sql`: escenarios de cuatro estados, normalización, matrícula propia, otra comunidad, matrícula nueva de un día y solapamiento; transacción `ROLLBACK`.
- **Histórico**: no se anulan ni reescriben períodos ya guardados. La nueva regla se aplica a operaciones posteriores sobre períodos no anulados. Si es necesario auditar anomalías previas, realizar solo consultas de lectura antes de acordar una corrección de datos específica.

## Despliegue
No ejecutar `supabase db push` del directorio: existe una migración documental `20261209183000_official_document_event_seal.sql` que requiere autorización independiente. Antes de aplicar esta migración exacta, comparar `supabase migration list` local/remoto, leer el diff y validar su ejecución aislada con pgTAP; obtener aprobación específica para la base compartida.

**No cambia** correo Resend, Edge `parking-notifications`, secretos, flags, Cron, colas, recuperación, PDF ni migración Sheet→Supabase.

## Actualización de estado comunicada (11/12/2026)

Con posterioridad a la cabecera histórica de este documento, el operador verificó mediante `supabase migration list` que `20261211121500_temporary_plate_registered_any_state.sql` figura **aplicada remotamente**, y la migración documental `20261209183000_official_document_event_seal.sql` permanece **sin aplicar**. La regla remota no cambia: ningún vehículo registrado puede utilizarse como temporal, incluidos los Desasignados.

La propuesta posterior de QR permanente y cambios de Slot en [PR #126](https://github.com/floresderiviera/parking-comunidad/pull/126) **no modifica esta restricción**. Un coche propio ya registrado debe cambiar de plaza mediante el flujo de vehículos, nunca mediante `temporary_periods`. Véase [manual ES](user-manual/Manual_Usuario_Parking_Comunidad_ES.md) y [contrato QR](VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md).
