-- F11.4 READ ONLY: photo manifest gate before letting an ADMIN close.
-- Each active followup, including those restored from physical merges,
-- must have 1..5 photos, valid expected_count and SHA256.
-- No data is updated or emailed.
with target(plate,incident_id) as (values
 ('3265NKS','82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid),
 ('7008MSC','2014a6da-6004-4356-ae14-49387033ef93'::uuid),
 ('84MSTL','e4a07773-41f3-4c97-98bf-685db20057cf'::uuid)
),pieces as (
 select t.plate,i.community_id,i.id as incident_id,
        null::uuid as followup_id,'ORIGINAL'::text as piece
 from target t join public.incidents i on i.id=t.incident_id
 union all
 select t.plate,i.community_id,i.id as incident_id,
        f.id as followup_id,'SEGUIMIENTO'::text as piece
 from target t join public.incidents i on i.id=t.incident_id
 join public.incident_followups f on f.incident_id=i.id
 where f.root_merge_retracted_at is null
)
select p.plate,p.piece,p.followup_id,
 count(fo.id) as fotografias,
 count(fo.id) filter(where fo.sha256 ~ '^[0-9a-f]{64}$'
  and fo.object_path like p.community_id::text || '/pending/%') as fotos_con_sha,
 min(case when coalesce(fo.metadata->>'expected_count','') ~ '^[1-5]$'
  then (fo.metadata->>'expected_count')::int else 0 end) as esperado_minimo,
 max(case when coalesce(fo.metadata->>'expected_count','') ~ '^[1-5]$'
  then (fo.metadata->>'expected_count')::int else 0 end) as esperado_maximo,
 (count(fo.id) between 1 and 5
  and count(fo.id)=count(fo.id) filter(where fo.sha256 ~ '^[0-9a-f]{64}$'
    and fo.object_path like p.community_id::text || '/pending/%')
  and min(case when coalesce(fo.metadata->>'expected_count','') ~ '^[1-5]$'
    then (fo.metadata->>'expected_count')::int else 0 end)=count(fo.id)
  and max(case when coalesce(fo.metadata->>'expected_count','') ~ '^[1-5]$'
    then (fo.metadata->>'expected_count')::int else 0 end)=count(fo.id)
 ) as manifest_listo
from pieces p
left join public.file_objects fo
  on fo.community_id=p.community_id and fo.bucket_id='parking-private'
 and (case when p.followup_id is null
        then fo.incident_id=p.incident_id and fo.followup_id is null
        else fo.followup_id=p.followup_id and fo.incident_id is null end)
group by p.plate,p.piece,p.followup_id
order by p.plate,p.piece,p.followup_id;
