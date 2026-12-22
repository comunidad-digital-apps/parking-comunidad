-- READ ONLY. No repairs, no email release, no historical mutations.
-- Current shared PRE/PRO Supabase; run in SQL Editor before approving a repair.
WITH cases(plate, primary_id, absorbed_id, expected_frozen_points) AS (
  VALUES
    ('7008MSC', '2014a6da-6004-4356-ae14-49387033ef93'::uuid, 'd2c36dd8-b677-456a-9bd3-d2878ea2e552'::uuid, 7),
    ('3265NKS', '82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid, '130e67b0-a47f-4c77-b08e-7841479d2d82'::uuid, 0),
    ('84MSTL', 'e4a07773-41f3-4c97-98bf-685db20057cf'::uuid, '1e8299e8-1d10-4fa4-9dd2-7c137cab87e5'::uuid, 7)
)
SELECT
  c.plate, p.id AS primary_id, p.state AS primary_state,
  s.id AS absorbed_id, s.state AS absorbed_state,
  s.merged_into_incident_id = p.id AS merged_as_expected,
  p.attempts AS primary_attempts,
  p.closed_at AS previous_closed_at,
  s.occurred_at AS absorbed_occurred_at,
  s.occurred_at > p.closed_at AS occurred_after_previous_closure,
  p.compliance_deduction AS frozen_points,
  p.compliance_deduction = c.expected_frozen_points AS points_as_expected,
  (SELECT count(*) FROM public.incident_followups f WHERE f.incident_id = p.id) AS primary_followups,
  (SELECT count(*) FROM public.incident_followups f
     WHERE f.incident_id=p.id
       AND (f.relation_key='ROOT_MERGE:'||s.id::text
         OR f.relation_key LIKE 'ROOT_MERGE:'||s.id::text||':%')) AS merge_followups,
  (SELECT count(*) FROM public.parking_notification_dispatch d
    WHERE d.entity_id=p.id AND d.event_type='incident.closed') AS grouped_closure_events,
  (SELECT count(*) FROM public.parking_notification_outbox o
    WHERE o.entity_id=p.id AND o.event_type='incident.closed') AS legacy_closure_events
FROM cases c
JOIN public.incidents p ON p.id=c.primary_id
JOIN public.incidents s ON s.id=c.absorbed_id
ORDER BY c.plate;
