-- Transition grouped operational notifications away from legacy outbox producers.
-- Apply strictly after 20261209003000_grouped_dispatch_producers_recovery.sql.
-- Existing outbox rows remain intact for audit/recovery checks.
-- Do not remove parking_request_owner_snapshot: it captures the responsible owner.
-- This migration does not send email or enable a worker/cron.
--
-- These two legacy AFTER triggers also insert events into
-- public.parking_notification_outbox. Keeping them beside the grouped AFTER
-- triggers could create duplicate notifications if a legacy worker resumes.
drop trigger if exists parking_incident_event_outbox on public.incidents;
drop trigger if exists parking_request_event_outbox on public.requests;

-- Deliberately retain:
--   parking_request_owner_snapshot (BEFORE; ownership provenance)
--   incidents_capture_responsible, audit and compliance triggers
--   private.parking_emit_incident_event and private.parking_emit_request_event
--   public.parking_notification_outbox and all historical records.
