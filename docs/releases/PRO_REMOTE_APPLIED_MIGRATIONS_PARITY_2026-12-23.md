# PRO: reposición de archivos de migraciones ya registrados en la base compartida

**Fecha:** 23/12/2026. **Base Git main:** `a89d2ddfe9d379ce37849542e985bd2dc7e7b0c5`. PRE = `supabase-poc`.

## Evidencia del historial remoto

La consulta del operador a `supabase_migrations.schema_migrations` devolvió **64 versiones** con registro de SQL. Al cruzarlas con los árboles Git se identificaron:

- 38 archivos de migración que ya estaban en `main`.
- **27 versiones registradas remotamente que carecían de archivo en `main`, aunque sí existían en PRE.** Este PR añade exactamente esos 27 archivos como referencias a sus blobs Git originales, sin edición de texto.
- **16 archivos exclusivos de PRE no registrados en el historial remoto** (enumerados abajo) que **no** se incluyen aquí.

El status `Supabase Preview` para el commit de PRO previo al PR #273 devolvió `Remote migration versions not found in local migrations directory.`. Reponer los 27 ficheros versionados en `main` debería eliminar esa causa concreta si el historial remoto consultado es el mismo; **es necesario confirmarlo mediante nueva ejecución de Preview**. La presencia en el historial significa *registrado*, no garantiza por sí sola el estado final de cada función/objeto.

## Archivos añadidos (registrados en remoto)

- `supabase/migrations/20261203093000_request_actor_membership_fk.sql` — blob Git PRE `a5fd9b2e14d85948ed7b9c5c72736b54170c839e`
- `supabase/migrations/20261203123000_optional_incident_comments.sql` — blob Git PRE `22b38251a3e7d46eb2f2c61343ae37d900a9ba26`
- `supabase/migrations/20261203223000_incident_root_actor_optional_comments_fix.sql` — blob Git PRE `101801e25c8320e3446207dd59a3c35b7b7dde2c`
- `supabase/migrations/20261203235000_unregistered_plate_dwelling_attribution.sql` — blob Git PRE `42c7bb79f8b2a1b668df0f38479e0b87ce01b99b`
- `supabase/migrations/20261204013000_request_creation_root_actor_fk.sql` — blob Git PRE `198fa4b90a5a71630f6fb961e884ab5bb23312b6`
- `supabase/migrations/20261204023000_request_actor_identity_reason.sql` — blob Git PRE `4d73c0e8430667410ac6ad08d35183c9465e0f7c`
- `supabase/migrations/20261207210000_notification_owner_role_dual_audience.sql` — blob Git PRE `c0281c733ca86c87c8cb5c5d8b0f2caf3306e7e2`
- `supabase/migrations/20261208140000_incident_last_scan_readonly.sql` — blob Git PRE `d58dbd54fb8094e604c678613bee90d1748a2c17`
- `supabase/migrations/20261208153000_incident_last_scan_bounded_rpc.sql` — blob Git PRE `8e82e5e2cd27380c284c851211290fc38260a0c1`
- `supabase/migrations/20261208164500_incident_last_scan_materialized_rls.sql` — blob Git PRE `07b3dffaa267b45bbd45fff6417b00add51b8738`
- `supabase/migrations/20261208180000_incident_last_control_sources.sql` — blob Git PRE `8f787564a46c9a33c4d554cd0365cc6b5a0f1995`
- `supabase/migrations/20261208215000_grouped_notification_dispatch.sql` — blob Git PRE `c5073b6a30f644ce2368d8a5e116805386e4bd78`
- `supabase/migrations/20261208230500_grouped_dispatch_event_snapshot.sql` — blob Git PRE `5f89a9450640fef398fd7156451f44e095e57cbe`
- `supabase/migrations/20261209003000_grouped_dispatch_producers_recovery.sql` — blob Git PRE `c3335d02243ca93757b13f866cf86ec5b0e49c6f`
- `supabase/migrations/20261209020500_disable_legacy_notification_producers.sql` — blob Git PRE `672f2417046b38d693f7f656517a79bbc31832ca`
- `supabase/migrations/20261210204000_root_incident_maintenance.sql` — blob Git PRE `6c06c9fcb9567dbd6cbe0940c1f6040d6d035ae2`
- `supabase/migrations/20261211121500_temporary_plate_registered_any_state.sql` — blob Git PRE `91c700e5cdb5c0eeaaa86a50b2a67a9877b95ba3`
- `supabase/migrations/20261211143000_vehicle_qr_permanent_slot_exchange.sql` — blob Git PRE `291eb8b1c50c26d4ad7235ef1e561e8ff0d43b24`
- `supabase/migrations/20261211200000_reviewed_open_legacy_backlog.sql` — blob Git PRE `f682c3dc1a4ba9d78d3d28e3a82e97835dcec1aa`
- `supabase/migrations/20261211223000_reviewed_incident_corrections.sql` — blob Git PRE `3ffae4c070dffe8d51a24713c36a2b307311becb`
- `supabase/migrations/20261222235000_f11_4_live_close_guard_reconciliation.sql` — blob Git PRE `aef8c34ed2acbec1159b0836bfcc9b285a73259c`
- `supabase/migrations/20261223001000_f11_4_historical_closure_archive.sql` — blob Git PRE `53ee7f72b752d5cb24f67b946299b7bb1a641422`
- `supabase/migrations/20261223002000_f11_4_seal_new_final_closure.sql` — blob Git PRE `7f7f90c72ee4ce738d4e8d5c42b14d0cf3c39a14`
- `supabase/migrations/20261223170000_f07_1_qr_control_auto_regularization_guarded.sql` — blob Git PRE `58b77f3018e0587739feb9a17a2941bb3a53ddc4`
- `supabase/migrations/20261223173000_f07_1_owner_admin_vehicle_auto_close.sql` — blob Git PRE `c20924fcb25bbc12766e94875b2bf5f5dc475d15`
- `supabase/migrations/20261223180000_f07_1_qr_unique_uuid_selection.sql` — blob Git PRE `f622396ba1bfbc5ca7b0a34eb7bd46d6d0746244`
- `supabase/migrations/20261223181000_f07_1_audit_uuid_type_fix.sql` — blob Git PRE `c88e603544cc032b66596c918d61f32a4449fa6a`

## Fuera de alcance: PRE sin registro remoto (16)

- `supabase/migrations/20261209183000_official_document_event_seal.sql`
- `supabase/migrations/20261215132000_followup_observation_optional_preserve_installed_rpc.sql`
- `supabase/migrations/20261216150000_root_control_actor_identity.sql`
- `supabase/migrations/20261217100000_official_document_prepare_independent_of_mail.sql`
- `supabase/migrations/20261218000000_add_qr_no_disponible.sql`
- `supabase/migrations/20261220014205_f10_incident_closure_mandatory_action_comment.sql`
- `supabase/migrations/20261221100000_historical_pdf_reissue.sql`
- `supabase/migrations/20261221123000_historical_pdf_visual_correction_v2.sql`
- `supabase/migrations/20261221150817_incident_can_regularize.sql`
- `supabase/migrations/20261222120000_f11_assign_unregistered_incident_dwelling.sql`
- `supabase/migrations/20261222173500_f11_assign_dwelling_any_incident_type.sql`
- `supabase/migrations/20261222200000_f11_2_block_mixed_state_root_merge.sql`
- `supabase/migrations/20261222213000_f11_2_logical_dossier_links.sql`
- `supabase/migrations/20261222231500_f11_3_incident_dwelling_assigned_notification.sql`
- `supabase/migrations/20261222233000_f06_2_owner_registration_candidates.sql`
- `supabase/migrations/20261222235900_f06_2_owner_habitual_temporary_manual_closure.sql`

Estas 16 versiones **no se deben ejecutar ni reparar en bloque**: algunas funcionalidades pueden estar instaladas manualmente y otras podrían ser obsoletas, incompatibles o pendientes.

## Seguridad de la promoción

- El PR **no** añade migraciones nuevas/no registradas, **no** ejecuta SQL y **no** llama `supabase db push` ni `supabase migration repair`.
- No modifica schema remoto, roles, RLS, triggers, datos, correos, secretos, Edge v160 ni switches F07.1 (OFF según última auditoría).
- En un nuevo entorno limpio, un proceso futuro de migraciones podría ejecutar estos SQL por no figurar allí como aplicados; esto **no** autoriza desplegarlos allí ni convertir `main` en la fuente de ejecución automática sin revisión.
- Validar `Supabase Preview` sobre el PR y tras merge; si sigue fallando, investigar el contexto remoto del preview, no instalar SQL como reacción automática.
- El smoke de aplicación autenticada por ROOT/ADMIN/CONTROL/PROPIETARIO y la auditoría remota final siguen siendo gates independientes.

## Reconciliación documental

Este PR recupera historial fuente faltante en PRO sin duplicar la instalación de F07.1 (cuatro versiones registradas). Conservar las 16 exclusivas de PRE fuera de main hasta clasificarlas.
