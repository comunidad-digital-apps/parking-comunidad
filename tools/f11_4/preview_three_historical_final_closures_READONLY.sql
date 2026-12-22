-- F11.4 / PREPARATORY RUNBOOK. SHARED PRE/PRO DATABASE.
-- NOT A MIGRATION. DO NOT RUN WITHOUT AN INDEPENDENTLY APPROVED RELEASE.
-- The old official PDF integration has an age/cutover gate; this script does
-- NOT enable PDF generation. It is intentionally blocked until that is solved.
--
-- The following READ ONLY section is safe to run for review.
with expected(plate,incident_id,old_dispatch_id,closed_at,points,followups) as (
 values
 ('3265NKS','82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,
  'cda9e730-77bd-4ad8-a3d4-b8c43b6bbbd2'::uuid,
  '2026-12-16 19:19:28.751815+00'::timestamptz,0,3),
 ('7008MSC','2014a6da-6004-4356-ae14-49387033ef93'::uuid,
  '7bc637f3-685a-43cf-90ec-e5e76c4d90fb'::uuid,
  '2026-12-19 23:06:34.53017+00'::timestamptz,7,2),
 ('84MSTL','e4a07773-41f3-4c97-98bf-685db20057cf'::uuid,
  '325bed72-0f8f-49fd-b7b5-4ed16c50371c'::uuid,
  '2026-12-19 23:06:34.53017+00'::timestamptz,7,1)
)
select e.plate,i.state,i.closed_at,i.close_action,i.compliance_deduction,
 d.id as old_dispatch_id,d.state as dispatch_state,d.release_state,
 d.attempts,d.sent_at,d.provider_message_id,d.attachment_path,
 coalesce(d.event_snapshot,'{}'::jsonb) ? 'official_document' as officially_sealed,
 (select count(*) from public.incident_followups f
  where f.incident_id=e.incident_id and f.root_merge_retracted_at is null) as active_followups,
 (select count(*) from public.incidents c where c.merged_into_incident_id=e.incident_id) as absorbed_members,
 (select count(*) from public.parking_notification_outbox o
  where o.entity_id=e.incident_id and o.event_type='incident.closed') as legacy_close_events,
 (select count(*) from public.parking_historical_pdf_issuances h
  where h.incident_id=e.incident_id) as historical_v1,
 (select count(*) from public.parking_historical_pdf_corrections h
  where h.incident_id=e.incident_id) as historical_v2,
 (select coalesce(x.event_snapshot,'{}'::jsonb) ? 'official_document'
  from public.parking_notification_dispatch x
  where x.entity_id=e.incident_id and x.event_type='incident.created'
  limit 1) as official_opening_exists
from expected e
join public.incidents i on i.id=e.incident_id
left join public.parking_notification_dispatch d on d.id=e.old_dispatch_id
order by e.plate;

-- Approval-gated transaction to be built AFTER PDF delivery and archive
-- design have been reviewed. Do not copy a partial UPDATE into SQL Editor.
-- Acceptance criteria:
-- 1) Preserve prior closure and pending dispatch as immutable audited history.
-- 2) Preserve merged secondary records, photos and follow-ups, no duplicate points.
-- 3) Release exactly one new incident.closed dispatch per incident on next close.
-- 4) Ensure one official downloadable PDF (all evidence) on next close.
-- 5) V1/V2 remain immutable but are not surfaced as current PDF.
-- 6) No cross-incident effects, mail, deploy or historical backfill.
