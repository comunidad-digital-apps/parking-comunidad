# Pre-production static tests

Run with Node.js only:

```bash
node tools/preprod-tests/request-actor-attribution.test.mjs
```

These tests verify that the latest request lifecycle functions attribute
`requests.resolved_by` through `private.parking_request_actor()` and preserve
the ROOT/ADMIN criterion used by `private.parking_incident_actor()`.

The pgTAP suite in `supabase/tests/009_request_actor_attribution.sql` is fully
prepared with 15 assertions but is pending PostgreSQL execution: local Docker,
OrbStack, Supabase local and remote databases are intentionally unavailable
for this change.

## QR permanente y swaps de plazas (PR #126)

- Contract test (Node): `node --test tools/preprod-tests/vehicle-qr-retention.test.mjs`.
- Integration regression (pgTAP, PostgreSQL local aislado): `supabase/tests/038_qr_retention_slot_exchange.sql`.
- Temporal-plate guard (PR #123): `supabase/tests/037_temporary_plate_registered_any_state.sql`; no se permite matrícula habitual ya registrada de la comunidad, con independencia de estado.
- E2E: intercambiar dos vehículos de una vivienda sin cambiar QR; scanner de Desasignado no autoriza; Suspendido/Baja revocan QR y reactivación aprobada emite otro; prueba de dos viviendas y perfiles sin permisos.
- Docs obligatorias: `docs/user-manual/Manual_Usuario_Parking_Comunidad_ES.md`, `docs/user-manual/Community_Parking_User_Manual_EN.md`, `docs/VEHICLE_QR_SLOT_EXCHANGE_2026-12-11.md`, `docs/DECISIONS.md`.

**Estado:** PR Draft; no ejecutar tests E2E contra base compartida sin autorización.
