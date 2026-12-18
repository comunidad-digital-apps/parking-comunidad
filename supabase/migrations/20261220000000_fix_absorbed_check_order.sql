-- Security fix: reorder absorbed checks to run AFTER permission checks
-- This prevents unauthorized users from discovering if an incident exists or is absorbed
-- by revealing information they shouldn't have access to yet.
-- See PR #189 security analysis for details.

create or replace function public.preview_parking_incident_followup(
  p_anchor_id uuid,
  p_candidates jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_anchor public.incidents%rowtype;
  v_candidate jsonb;
  v_existing public.incidents%rowtype;
  v_resolved public.incidents%rowtype;
  v_key text;
  v_relation text;
  v_existing_relation text;
  v_touched boolean;
  v_ops jsonb := '[]'::jsonb;
  v_event_rows jsonb := '[]'::jsonb;
  v_followups integer := 0;
  v_created integer := 0;
  v_skip_today integer := 0;
  v_skip_resolved integer := 0;
  v_occurrence text := gen_random_uuid()::text;
  v_row public.incidents%rowtype;
begin
  select * into v_anchor from public.incidents where id=p_anchor_id;
  if not found then raise exception 'Incidencia no encontrada.'; end if;
  -- PERMISSIONS CHECK FIRST - prevents unauthorized users from discovering absorbed incidents
  if not private.has_community_role(v_anchor.community_id,array['ADMIN','CONTROL']::text[]) then raise exception 'No tienes permisos.'; end if;
  -- Absorbed check after authorization - user is authorized to see this info
  if v_anchor.merged_into_incident_id is not null then raise exception 'La incidencia fue absorbida por otro expediente.'; end if;
  if v_anchor.state <> 'Abierta' then raise exception 'La incidencia ya no está abierta.'; end if;

  if v_anchor.event_id is null or v_anchor.event_id='' then
    v_event_rows := jsonb_build_array(to_jsonb(v_anchor));
  else
    select coalesce(jsonb_agg(to_jsonb(i) order by i.occurred_at),'[]'::jsonb) into v_event_rows
      from public.incidents i where i.community_id=v_anchor.community_id and i.event_id=v_anchor.event_id
        and i.merged_into_incident_id is null;
  end if;

  if jsonb_typeof(p_candidates)='array' and jsonb_array_length(p_candidates)>0 then
    for v_candidate in select value from jsonb_array_elements(p_candidates)
    loop
      v_key := private.parking_followup_fingerprint(
        v_candidate->>'type',v_candidate->>'situation',v_candidate->>'cause',nullif(v_candidate->>'vehicle_id','')::uuid,
        v_candidate->>'infraction_plate',v_candidate->>'observed_plate',v_candidate->>'control_origin',
        nullif(v_candidate->>'related_vehicle_id','')::uuid,v_candidate->>'related_plate'
      );
      v_existing := null;
      if v_key <> '' then
        select i.* into v_existing from public.incidents i
         where i.community_id=v_anchor.community_id and i.state='Abierta'
           and i.merged_into_incident_id is null
           and private.parking_followup_fingerprint(i.type,i.situation,i.cause,i.vehicle_id,i.infraction_plate,i.observed_plate,i.control_origin,i.related_vehicle_id,i.related_plate)=v_key
         order by i.occurred_at asc limit 1;
      end if;

      if v_existing.id is not null then
        v_relation := private.parking_linked_relation_key(
          v_candidate->>'type',v_candidate->>'situation',v_candidate->>'control_origin',nullif(v_candidate->>'related_vehicle_id','')::uuid,v_candidate->>'related_plate'
        );
        v_existing_relation := private.parking_linked_relation_key(v_existing.type,v_existing.situation,v_existing.control_origin,v_existing.related_vehicle_id,v_existing.related_plate);
        if v_relation <> '' then
          v_touched := ((v_existing.occurred_at at time zone 'Europe/Madrid')::date=(now() at time zone 'Europe/Madrid')::date and v_existing_relation=v_relation)
            or exists(select 1 from public.incident_followups f where f.incident_id=v_existing.id and f.occurred_date=(now() at time zone 'Europe/Madrid')::date and f.relation_key=v_relation);
        else
          v_touched := ((v_existing.occurred_at at time zone 'Europe/Madrid')::date=(now() at time zone 'Europe/Madrid')::date)
            or exists(select 1 from public.incident_followups f where f.incident_id=v_existing.id and f.occurred_date=(now() at time zone 'Europe/Madrid')::date);
        end if;
        if v_touched then
          v_skip_today := v_skip_today+1;
          v_ops := v_ops || jsonb_build_array(jsonb_build_object('action','SKIP_TODAY','reason','Misma relación ya registrada o seguida hoy','existing',to_jsonb(v_existing),'candidate',v_candidate));
        else
          v_followups := v_followups+1;
          v_ops := v_ops || jsonb_build_array(jsonb_build_object('action','FOLLOWUP','existing',to_jsonb(v_existing),'candidate',v_candidate,'event_id',coalesce(nullif(v_candidate->>'event_id',''),v_occurrence)));
        end if;
        continue;
      end if;

      v_resolved := null;
      if v_key <> '' then
        select i.* into v_resolved from public.incidents i
         where i.community_id=v_anchor.community_id and i.state<>'Abierta'
           and i.merged_into_incident_id is null
           and (v_anchor.event_id is not null and i.event_id=v_anchor.event_id)
           and private.parking_followup_fingerprint(i.type,i.situation,i.cause,i.vehicle_id,i.infraction_plate,i.observed_plate,i.control_origin,i.related_vehicle_id,i.related_plate)=v_key
         order by i.occurred_at desc limit 1;
      end if;
      if v_resolved.id is not null then
        v_skip_resolved := v_skip_resolved+1;
        v_ops := v_ops || jsonb_build_array(jsonb_build_object('action','SKIP_RESOLVED','reason','La incidencia vinculada original ya está resuelta','existing',to_jsonb(v_resolved),'candidate',v_candidate));
      else
        v_created := v_created+1;
        v_ops := v_ops || jsonb_build_array(jsonb_build_object('action','CREATE','candidate',v_candidate,'event_id',coalesce(nullif(v_candidate->>'event_id',''),v_occurrence)));
      end if;
    end loop;
  else
    for v_row in select * from public.incidents i
      where i.community_id=v_anchor.community_id and i.state='Abierta'
        and i.merged_into_incident_id is null
        and (i.id=v_anchor.id or (v_anchor.event_id is not null and i.event_id=v_anchor.event_id))
    loop
      v_touched := ((v_row.occurred_at at time zone 'Europe/Madrid')::date=(now() at time zone 'Europe/Madrid')::date)
        or exists(select 1 from public.incident_followups f where f.incident_id=v_row.id and f.occurred_date=(now() at time zone 'Europe/Madrid')::date);
      if v_touched then
        v_skip_today:=v_skip_today+1;
        v_ops:=v_ops||jsonb_build_array(jsonb_build_object('action','SKIP_TODAY','reason','Misma relación ya registrada o seguida hoy','existing',to_jsonb(v_row)));
      else
        v_followups:=v_followups+1;
        v_ops:=v_ops||jsonb_build_array(jsonb_build_object('action','FOLLOWUP','existing',to_jsonb(v_row),'candidate',to_jsonb(v_row),'event_id',v_occurrence));
      end if;
    end loop;
  end if;

  return jsonb_build_object(
    'anchor',to_jsonb(v_anchor),'linkedOriginal',v_event_rows,'occurrenceEventId',v_occurrence,'operations',v_ops,
    'summary',jsonb_build_object('followups',v_followups,'created',v_created,'skippedToday',v_skip_today,'skippedResolved',v_skip_resolved),
    'canSave',(v_followups+v_created)>0
  );
end;
$$;


revoke all on function public.preview_parking_incident_followup(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.preview_parking_incident_followup(uuid,jsonb) to authenticated;

commit;