import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const expected=[
  "supabase/migrations/20261203093000_request_actor_membership_fk.sql",
  "supabase/migrations/20261203123000_optional_incident_comments.sql",
  "supabase/migrations/20261203223000_incident_root_actor_optional_comments_fix.sql",
  "supabase/migrations/20261203235000_unregistered_plate_dwelling_attribution.sql",
  "supabase/migrations/20261204013000_request_creation_root_actor_fk.sql",
  "supabase/migrations/20261204023000_request_actor_identity_reason.sql",
  "supabase/migrations/20261207210000_notification_owner_role_dual_audience.sql",
  "supabase/migrations/20261208140000_incident_last_scan_readonly.sql",
  "supabase/migrations/20261208153000_incident_last_scan_bounded_rpc.sql",
  "supabase/migrations/20261208164500_incident_last_scan_materialized_rls.sql",
  "supabase/migrations/20261208180000_incident_last_control_sources.sql",
  "supabase/migrations/20261208215000_grouped_notification_dispatch.sql",
  "supabase/migrations/20261208230500_grouped_dispatch_event_snapshot.sql",
  "supabase/migrations/20261209003000_grouped_dispatch_producers_recovery.sql",
  "supabase/migrations/20261209020500_disable_legacy_notification_producers.sql",
  "supabase/migrations/20261210204000_root_incident_maintenance.sql",
  "supabase/migrations/20261211121500_temporary_plate_registered_any_state.sql",
  "supabase/migrations/20261211143000_vehicle_qr_permanent_slot_exchange.sql",
  "supabase/migrations/20261211200000_reviewed_open_legacy_backlog.sql",
  "supabase/migrations/20261211223000_reviewed_incident_corrections.sql",
  "supabase/migrations/20261222235000_f11_4_live_close_guard_reconciliation.sql",
  "supabase/migrations/20261223001000_f11_4_historical_closure_archive.sql",
  "supabase/migrations/20261223002000_f11_4_seal_new_final_closure.sql",
  "supabase/migrations/20261223170000_f07_1_qr_control_auto_regularization_guarded.sql",
  "supabase/migrations/20261223173000_f07_1_owner_admin_vehicle_auto_close.sql",
  "supabase/migrations/20261223180000_f07_1_qr_unique_uuid_selection.sql",
  "supabase/migrations/20261223181000_f07_1_audit_uuid_type_fix.sql"
];
const unrecorded=[
  "supabase/migrations/20261209183000_official_document_event_seal.sql",
  "supabase/migrations/20261215132000_followup_observation_optional_preserve_installed_rpc.sql",
  "supabase/migrations/20261216150000_root_control_actor_identity.sql",
  "supabase/migrations/20261217100000_official_document_prepare_independent_of_mail.sql",
  "supabase/migrations/20261218000000_add_qr_no_disponible.sql",
  "supabase/migrations/20261220014205_f10_incident_closure_mandatory_action_comment.sql",
  "supabase/migrations/20261221100000_historical_pdf_reissue.sql",
  "supabase/migrations/20261221123000_historical_pdf_visual_correction_v2.sql",
  "supabase/migrations/20261221150817_incident_can_regularize.sql",
  "supabase/migrations/20261222120000_f11_assign_unregistered_incident_dwelling.sql",
  "supabase/migrations/20261222173500_f11_assign_dwelling_any_incident_type.sql",
  "supabase/migrations/20261222200000_f11_2_block_mixed_state_root_merge.sql",
  "supabase/migrations/20261222213000_f11_2_logical_dossier_links.sql",
  "supabase/migrations/20261222231500_f11_3_incident_dwelling_assigned_notification.sql",
  "supabase/migrations/20261222233000_f06_2_owner_registration_candidates.sql",
  "supabase/migrations/20261222235900_f06_2_owner_habitual_temporary_manual_closure.sql"
];
test('PRO includes 27 migration source files already registered in shared remote history',()=>{
 assert.equal(expected.length,27);
 for(const path of expected){
  assert.ok(existsSync(path),'Missing already-registered migration source: '+path);
  assert.ok(readFileSync(path,'utf8').trim().length>20,'Empty migration: '+path);
 }
});
test('Unregistered PRE-only migrations are not silently promoted',()=>{
 assert.equal(unrecorded.length,16);
 for(const path of unrecorded)
  assert.ok(!existsSync(path),'Do not add unrecorded SQL without separate audit: '+path);
});
