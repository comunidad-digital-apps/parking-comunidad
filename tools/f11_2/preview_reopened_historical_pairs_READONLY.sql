-- F11.2: exactly three pre-reviewed historic pairs, shared PRE/PRO Supabase.
-- The primary incident is now Abierta yet retains its original closed_at and frozen points.
-- No new closure, PDF, dispatch, or compliance deduction is generated.
-- DO NOT use private.parking_repair_mixed_absorption: it requires primary Cerrada.
with expected(plate,primary_id,secondary_id,synthetic_id,file_id,closed_at,points,object_path) as (
 values
  ('3265NKS','82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,'130e67b0-a47f-4c77-b08e-7841479d2d82'::uuid,'ee21cb0a-caa1-49b2-b882-2a245bf55676'::uuid,'4c9dcae6-00fc-47b9-b109-5fade7035c90'::uuid,'2026-12-16 19:19:28.751815+00'::timestamptz,0,'0068edd8-0a83-4579-a9c1-1a3e099c8512/pending/ae37749d-fca9-4f3e-b991-cab95631f496.jpg'),
  ('7008MSC','2014a6da-6004-4356-ae14-49387033ef93'::uuid,'d2c36dd8-b677-456a-9bd3-d2878ea2e552'::uuid,'8fc0d673-4543-41f4-83d5-4b900bc47d03'::uuid,'ae8dd1ca-b7ec-4d4b-8ac6-d07929dd25da'::uuid,'2026-12-19 23:06:34.53017+00'::timestamptz,7,'0068edd8-0a83-4579-a9c1-1a3e099c8512/pending/b34b3f59-b91d-4f44-947a-ca28d544146c.jpg'),
  ('84MSTL','e4a07773-41f3-4c97-98bf-685db20057cf'::uuid,'1e8299e8-1d10-4fa4-9dd2-7c137cab87e5'::uuid,'d8391d64-e059-4835-8a44-63b077cace76'::uuid,'2233c57a-db54-4803-a136-2399d864fefd'::uuid,'2026-12-19 23:06:34.53017+00'::timestamptz,7,'0068edd8-0a83-4579-a9c1-1a3e099c8512/pending/414f06c6-bb67-4043-86fe-f7c41a494525.jpg')
)
select e.plate,
 p.state as primary_state, s.state as secondary_state,
 p.closed_at=e.closed_at as closed_at_matches,
 p.compliance_deduction is not distinct from e.points as points_match,
 p.community_id=s.community_id as same_community,
 s.merged_into_incident_id=e.primary_id as absorbed_into_expected,
 s.merged_followup_id=e.synthetic_id as synthetic_id_matches,
 f.incident_id=e.primary_id and f.relation_key='ROOT_MERGE:'||e.secondary_id::text
   and f.root_merge_retracted_at is null as synthetic_live_and_exact,
 fo.id=e.file_id and fo.followup_id=e.synthetic_id
   and fo.incident_id is null and fo.bucket_id='parking-private'
   and fo.object_path=e.object_path
   and fo.metadata->>'root_merge_from_incident_id'=e.secondary_id::text
   and fo.metadata->>'root_merge_into_incident_id'=e.primary_id::text
   and fo.metadata->>'root_merge_evidence_kind'='absorbed-original'
   and fo.metadata->>'f11_2_repaired_at' is null as file_exact,
 (select count(*) from public.file_objects x where x.followup_id=e.synthetic_id) as synthetic_file_count,
 (select count(*) from public.incident_followups x where x.incident_id=e.secondary_id) as secondary_followups,
 (select count(*) from public.incident_followups x where x.incident_id=e.primary_id and
     x.relation_key like 'ROOT_MERGE:'||e.secondary_id::text||':%') as transferred_followups,
 (select count(*) from private.parking_incident_dossier_links l where l.secondary_id=e.secondary_id or l.secondary_id=e.primary_id) as existing_secondary_links,
 (select count(*) from public.incidents x where x.merged_into_incident_id=e.secondary_id) as nested_absorptions,
 (select count(*) from public.incident_followups x where x.incident_id=e.primary_id and x.relation_key='ROOT_MERGE:'||e.secondary_id::text) as synthetic_traces
from expected e
left join public.incidents p on p.id=e.primary_id
left join public.incidents s on s.id=e.secondary_id
left join public.incident_followups f on f.id=e.synthetic_id
left join public.file_objects fo on fo.id=e.file_id
order by e.plate;
