-- ROOT-only incident correction and non-destructive merge.
-- This migration defines the operation only. Applying it to the shared PRE/PRO
-- Supabase instance requires a separate explicit release authorization.

alter table public.incidents
  add column if not exists merged_into_incident_id uuid
    references public.incidents(id) on delete restrict,
  add column if not exists merged_at timestamptz,
  add column if not exists merged_by uuid
    references public.profiles(user_id) on delete set null,
  add column if not exists merge_reason text,
  add column if not exists merged_followup_id uuid
    references public.incident_followups(id) on delete restrict;

alter table public.incidents
  drop constraint if exists incidents_merge_not_self;
alter table public.incidents
  add constraint incidents_merge_not_self
  check (merged_into_incident_id is null or merged_into_incident_id <> id);

create index if not exists incidents_merged_into_idx
  on public.incidents(merged_into_incident_id)
  where merged_into_incident_id is not null;

comment on column public.incidents.merged_into_incident_id is
  'ROOT audit link. Absorbed incidents remain stored and immutable as historical records; active views exclude them.';
comment on column public.incidents.merged_followup_id is
  'Synthetic follow-up in the surviving incident that represents the absorbed incident original occurrence.';

create or replace function private.parking_root_incident_maintenance_fingerprint(
  p_primary uuid,
  p_secondary uuid,
  p_patch jsonb,
  p_reason text
)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select md5(jsonb_build_object(
    'primary', (select to_jsonb(i) from public.incidents i where i.id=p_primary),
    'secondary', (select to_jsonb(i) from public.incidents i where i.id=p_secondary),
    'followups', (
      select coalesce(jsonb_agg(to_jsonb(f) order by f.occurred_at,f.id),'[]'::jsonb)
        from public.incident_followups f
       where f.incident_id=p_primary or (p_secondary is not null and f.incident_id=p_secondary)
    ),
    'files', (
      select coalesce(jsonb_agg(to_jsonb(fo) order by fo.created_at,fo.id),'[]'::jsonb)
        from public.file_objects fo
       where fo.incident_id=p_primary
          or (p_secondary is not null and fo.incident_id=p_secondary)
          or fo.followup_id in (
            select f.id from public.incident_followups f
             where f.incident_id=p_primary or (p_secondary is not null and f.incident_id=p_secondary)
          )
    ),
    'grouped', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id',d.id,'event_type',d.event_type,'state',d.state,
        'release_state',d.release_state,'locked_until',d.locked_until,
        'sent_at',d.sent_at,'event_snapshot',d.event_snapshot
      ) order by d.id),'[]'::jsonb)
        from public.parking_notification_dispatch d
       where d.entity_id=p_primary or (p_secondary is not null and d.entity_id=p_secondary)
    ),
    'legacy', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id',o.id,'event_type',o.event_type,'state',o.state,
        'locked_until',o.locked_until,'sent_at',o.sent_at
      ) order by o.id),'[]'::jsonb)
        from public.parking_notification_outbox o
       where o.entity_id=p_primary or (p_secondary is not null and o.entity_id=p_secondary)
    ),
    'patch',coalesce(p_patch,'{}'::jsonb),
    'reason',coalesce(p_reason,'')
  )::text);
$$;

revoke all on function private.parking_root_incident_maintenance_fingerprint(uuid,uuid,jsonb,text)
  from public,anon,authenticated;
grant execute on function private.parking_root_incident_maintenance_fingerprint(uuid,uuid,jsonb,text)
  to service_role;

create or replace function public.parking_root_incident_maintenance(
  p_community_id uuid,
  p_primary_incident_id uuid,
  p_secondary_incident_id uuid default null,
  p_patch jsonb default '{}'::jsonb,
  p_reason text default '',
  p_apply boolean default false,
  p_expected_fingerprint text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_primary public.incidents%rowtype;
  v_secondary public.incidents%rowtype;
  v_patch jsonb := coalesce(p_patch,'{}'::jsonb);
  v_reason text := btrim(coalesce(p_reason,''));
  v_invalid_key text;
  v_fingerprint text;
  v_current_fingerprint text;
  v_actor_email text := '';
  v_synthetic public.incident_followups%rowtype;
  v_primary_followups integer := 0;
  v_secondary_followups integer := 0;
  v_secondary_files integer := 0;
  v_grouped_unsent integer := 0;
  v_grouped_sent integer := 0;
  v_legacy_unsent integer := 0;
  v_legacy_sent integer := 0;
  v_attempts_after integer := 1;
  v_plan jsonb;
  v_before jsonb;
  v_after jsonb;
begin
  if not private.is_root() then
    raise exception 'ROOT required';
  end if;
  if p_community_id is null or p_primary_incident_id is null then
    raise exception 'Comunidad e incidencia principal son obligatorias.';
  end if;
  if char_length(v_reason)<8 then
    raise exception 'El motivo ROOT debe tener al menos 8 caracteres.';
  end if;
  if jsonb_typeof(v_patch)<>'object' then
    raise exception 'El parche ROOT debe ser un objeto JSON.';
  end if;

  select k.key into v_invalid_key
    from jsonb_object_keys(v_patch) as k(key)
   where k.key not in (
     'observed_plate','infraction_plate','authorized_plate','related_plate',
     'type','situation','cause','description','priority'
   )
   limit 1;
  if v_invalid_key is not null then
    raise exception 'Campo no editable por ROOT: %',v_invalid_key;
  end if;

  if v_patch ? 'observed_plate' then
    v_patch:=jsonb_set(v_patch,'{observed_plate}',to_jsonb(coalesce(public.normalize_plate(v_patch->>'observed_plate'),'')),true);
  end if;
  if v_patch ? 'infraction_plate' then
    v_patch:=jsonb_set(v_patch,'{infraction_plate}',to_jsonb(coalesce(public.normalize_plate(v_patch->>'infraction_plate'),'')),true);
  end if;
  if v_patch ? 'authorized_plate' then
    v_patch:=jsonb_set(v_patch,'{authorized_plate}',to_jsonb(coalesce(public.normalize_plate(v_patch->>'authorized_plate'),'')),true);
  end if;
  if v_patch ? 'related_plate' then
    v_patch:=jsonb_set(v_patch,'{related_plate}',to_jsonb(coalesce(public.normalize_plate(v_patch->>'related_plate'),'')),true);
  end if;
  if v_patch ? 'type' and btrim(coalesce(v_patch->>'type',''))='' then
    raise exception 'El tipo no puede quedar vacío.';
  end if;
  if v_patch ? 'description' and btrim(coalesce(v_patch->>'description',''))='' then
    raise exception 'La descripción no puede quedar vacía.';
  end if;
  if v_patch ? 'priority' and coalesce(v_patch->>'priority','') not in ('Normal','Atención','Alta','Crítica') then
    raise exception 'Prioridad ROOT no válida.';
  end if;
  if p_secondary_incident_id is not null and v_patch ? 'priority' then
    raise exception 'La prioridad se deriva de intentos durante una unificación; corrígela en una operación separada.';
  end if;

  if p_apply then
    perform pg_advisory_xact_lock(hashtextextended(
      least(p_primary_incident_id::text,coalesce(p_secondary_incident_id::text,p_primary_incident_id::text)),0));
    if p_secondary_incident_id is not null then
      perform pg_advisory_xact_lock(hashtextextended(
        greatest(p_primary_incident_id::text,p_secondary_incident_id::text),0));
    end if;
    select * into v_primary from public.incidents
     where id=p_primary_incident_id and community_id=p_community_id for update;
  else
    select * into v_primary from public.incidents
     where id=p_primary_incident_id and community_id=p_community_id;
  end if;
  if not found then raise exception 'Incidencia principal no encontrada en la comunidad.'; end if;
  if v_primary.merged_into_incident_id is not null then
    raise exception 'La incidencia principal ya fue absorbida por otra.';
  end if;

  if p_secondary_incident_id is not null then
    if p_secondary_incident_id=p_primary_incident_id then
      raise exception 'Principal y secundaria deben ser diferentes.';
    end if;
    if p_apply then
      select * into v_secondary from public.incidents
       where id=p_secondary_incident_id and community_id=p_community_id for update;
    else
      select * into v_secondary from public.incidents
       where id=p_secondary_incident_id and community_id=p_community_id;
    end if;
    if not found then raise exception 'Incidencia secundaria no encontrada en la comunidad.'; end if;
    if v_secondary.merged_into_incident_id is not null then
      raise exception 'La incidencia secundaria ya fue absorbida.';
    end if;
    if v_secondary.occurred_at<v_primary.occurred_at then
      raise exception 'La incidencia principal debe ser la ocurrencia más antigua.';
    end if;
    if exists(select 1 from public.incidents i where i.merged_into_incident_id=v_secondary.id) then
      raise exception 'La secundaria ya contiene incidencias absorbidas; no se permiten cadenas de merge.';
    end if;
    if exists(select 1 from public.parking_notification_dispatch d
      where d.entity_id=v_secondary.id and d.event_type like 'incident.%' and d.state='sending')
      or exists(select 1 from public.parking_notification_outbox o
      where o.entity_id=v_secondary.id and o.event_type like 'incident.%' and o.state='sending') then
      raise exception 'La secundaria tiene una notificación en envío; conciliar antes de unificar.';
    end if;

    -- Follow-up uniqueness is (incident_id, occurred_date, relation_key):
    -- multiple different linked relations may legitimately occur on the same day.
    -- ROOT merge relation keys are UUID-derived and reserved; fail closed only if
    -- traces for this secondary already exist in the survivor.
    if exists (
      select 1
        from public.incident_followups f
       where f.incident_id=v_primary.id
         and (
           f.relation_key='ROOT_MERGE:'||v_secondary.id::text
           or f.relation_key like 'ROOT_MERGE:'||v_secondary.id::text||':%'
         )
    ) then
      raise exception 'La incidencia secundaria ya tiene trazas ROOT en el expediente principal.';
    end if;
  end if;

  if p_apply then
    perform 1 from public.parking_notification_dispatch d
      where d.entity_id in (p_primary_incident_id,p_secondary_incident_id) for update;
    perform 1 from public.parking_notification_outbox o
      where o.entity_id in (p_primary_incident_id,p_secondary_incident_id) for update;
  end if;

  v_fingerprint:=private.parking_root_incident_maintenance_fingerprint(
    p_primary_incident_id,p_secondary_incident_id,v_patch,v_reason);

  select count(*) into v_primary_followups from public.incident_followups
   where incident_id=v_primary.id;
  if p_secondary_incident_id is not null then
    select count(*) into v_secondary_followups from public.incident_followups
     where incident_id=v_secondary.id;
    select count(*) into v_secondary_files
      from public.file_objects fo
     where fo.incident_id=v_secondary.id
        or fo.followup_id in (
          select f.id from public.incident_followups f
           where f.incident_id=v_secondary.id
        );
    select count(*) filter(where state in ('pending','failed')),
           count(*) filter(where state='sent')
      into v_grouped_unsent,v_grouped_sent
      from public.parking_notification_dispatch
     where entity_id=v_secondary.id and event_type like 'incident.%';
    select count(*) filter(where state in ('pending','failed')),
           count(*) filter(where state='sent')
      into v_legacy_unsent,v_legacy_sent
      from public.parking_notification_outbox
     where entity_id=v_secondary.id and event_type like 'incident.%';
  end if;
  v_attempts_after:=1+v_primary_followups+
    case when p_secondary_incident_id is null then 0 else 1+v_secondary_followups end;

  v_before:=jsonb_build_object(
    'observed_plate',v_primary.observed_plate,
    'infraction_plate',v_primary.infraction_plate,
    'authorized_plate',v_primary.authorized_plate,
    'related_plate',v_primary.related_plate,
    'type',v_primary.type,'situation',v_primary.situation,'cause',v_primary.cause,
    'description',v_primary.description,'priority',v_primary.priority
  );
  v_after:=v_before||v_patch;

  v_plan:=jsonb_build_object(
    'ok',true,'readOnly',not p_apply,'rootOnly',true,
    'apply',p_apply,'fingerprint',v_fingerprint,
    'communityId',p_community_id,
    'primaryId',v_primary.id,'secondaryId',p_secondary_incident_id,
    'reason',v_reason,'before',v_before,'after',v_after,'patch',v_patch,
    'primaryState',v_primary.state,
    'secondaryState',case when p_secondary_incident_id is null then null else v_secondary.state end,
    'primaryFollowups',v_primary_followups,
    'secondaryFollowups',v_secondary_followups,
    'secondaryDirectEvidence',v_secondary_files,
    'attemptsAfter',v_attempts_after,
    'groupedUnsentToObsolete',v_grouped_unsent,
    'groupedSentPreserved',v_grouped_sent,
    'legacyUnsentToObsolete',v_legacy_unsent,
    'legacySentPreserved',v_legacy_sent,
    'sealedArtifactsPreserved',true,
    'historicalPdfRegenerated',false,
    'warnings',jsonb_build_array(
      'Los PDF y snapshots sellados existentes no se reescriben.',
      'Las notificaciones ya enviadas se conservan; las pendientes/fallidas de la secundaria quedan obsoletas.',
      'La secundaria permanece almacenada y auditada, pero deja de aparecer como expediente activo.'
    )
  );

  if not p_apply then
    return v_plan;
  end if;

  if coalesce(p_expected_fingerprint,'')='' or p_expected_fingerprint<>v_fingerprint then
    raise exception 'La incidencia cambió después de la previsualización. Vuelve a revisar el plan.';
  end if;

  update public.incidents i set
    observed_plate=case when v_patch?'observed_plate' then nullif(v_patch->>'observed_plate','') else i.observed_plate end,
    infraction_plate=case when v_patch?'infraction_plate' then nullif(v_patch->>'infraction_plate','') else i.infraction_plate end,
    authorized_plate=case when v_patch?'authorized_plate' then nullif(v_patch->>'authorized_plate','') else i.authorized_plate end,
    related_plate=case when v_patch?'related_plate' then nullif(v_patch->>'related_plate','') else i.related_plate end,
    type=case when v_patch?'type' then btrim(v_patch->>'type') else i.type end,
    situation=case when v_patch?'situation' then nullif(btrim(v_patch->>'situation'),'') else i.situation end,
    cause=case when v_patch?'cause' then nullif(btrim(v_patch->>'cause'),'') else i.cause end,
    description=case when v_patch?'description' then btrim(v_patch->>'description') else i.description end,
    priority=case when v_patch?'priority' then v_patch->>'priority' else i.priority end,
    updated_at=now()
   where i.id=v_primary.id
   returning * into v_primary;

  if p_secondary_incident_id is not null then
    insert into public.incident_followups(
      community_id,incident_id,event_id,followup_event_id,occurred_at,created_by,attempt_number,
      observed_plate,authorized_plate,control_origin,origin_state,situation,
      related_dwelling_id,related_vehicle_id,related_plate,observation,photo_url,created_at,relation_key
    ) values (
      v_primary.community_id,v_primary.id,v_primary.event_id,
      coalesce(nullif(v_secondary.event_id,''),'ROOT_MERGE:'||v_secondary.id::text),
      v_secondary.occurred_at,v_secondary.created_by,999999,
      v_secondary.observed_plate,v_secondary.authorized_plate,v_secondary.control_origin,
      v_secondary.origin_state,v_secondary.situation,v_secondary.related_dwelling_id,
      v_secondary.related_vehicle_id,v_secondary.related_plate,
      'Incidencia absorbida por ROOT ('||v_secondary.id::text||'). '||
        coalesce(v_secondary.description,'')||' · Motivo: '||v_reason,
      v_secondary.photo_url,v_secondary.created_at,
      'ROOT_MERGE:'||v_secondary.id::text
    ) returning * into v_synthetic;

    update public.file_objects fo set
      incident_id=null,
      followup_id=v_synthetic.id,
      metadata=coalesce(fo.metadata,'{}'::jsonb)||jsonb_build_object(
        'root_merge_from_incident_id',v_secondary.id::text,
        'root_merge_into_incident_id',v_primary.id::text,
        'root_merge_evidence_kind','absorbed-original'
      )
     where fo.incident_id=v_secondary.id and fo.followup_id is null;

    -- Existing evidence attached to secondary follow-ups keeps the same
    -- storage object and followup_id. If it also carried the secondary
    -- incident_id, re-point that redundant incident reference to the survivor.
    update public.file_objects fo set
      incident_id=case when fo.incident_id=v_secondary.id then v_primary.id else fo.incident_id end,
      metadata=coalesce(fo.metadata,'{}'::jsonb)||jsonb_build_object(
        'root_merge_from_incident_id',v_secondary.id::text,
        'root_merge_into_incident_id',v_primary.id::text,
        'root_merge_evidence_kind','absorbed-followup'
      )
     where fo.followup_id in (
       select f.id from public.incident_followups f
        where f.incident_id=v_secondary.id
     );

    update public.incident_followups f set
      incident_id=v_primary.id,
      relation_key='ROOT_MERGE:'||v_secondary.id::text||':'||f.id::text
     where f.incident_id=v_secondary.id;

    with ordered as (
      select f.id,row_number() over(order by f.occurred_at,f.id)+1 as n
        from public.incident_followups f
       where f.incident_id=v_primary.id
    )
    update public.incident_followups f
       set attempt_number=o.n
      from ordered o
     where f.id=o.id;

    update public.incidents i set
      attempts=(select 1+count(*) from public.incident_followups f where f.incident_id=i.id),
      last_followup_at=(select max(f.occurred_at) from public.incident_followups f where f.incident_id=i.id),
      priority=case when i.state='Abierta' then
        case
          when (select 1+count(*) from public.incident_followups f where f.incident_id=i.id)>=7 then 'Crítica'
          when (select 1+count(*) from public.incident_followups f where f.incident_id=i.id)>=5 then 'Alta'
          when (select 1+count(*) from public.incident_followups f where f.incident_id=i.id)>=3 then 'Atención'
          else 'Normal'
        end
        else i.priority
      end,
      updated_at=now()
     where i.id=v_primary.id
     returning * into v_primary;

    update public.incidents set
      merged_into_incident_id=v_primary.id,
      merged_at=now(),
      merged_by=(select auth.uid()),
      merge_reason=v_reason,
      merged_followup_id=v_synthetic.id,
      updated_at=now()
     where id=v_secondary.id;

    update public.parking_notification_dispatch set
      state='obsolete',locked_until=null,
      last_error='ROOT merge into incident '||v_primary.id::text||': '||left(v_reason,240)
     where entity_id=v_secondary.id and event_type like 'incident.%'
       and state in ('pending','failed');

    update public.parking_notification_outbox set
      state='obsolete',locked_until=null,
      last_error='ROOT merge into incident '||v_primary.id::text||': '||left(v_reason,240)
     where entity_id=v_secondary.id and event_type like 'incident.%'
       and state in ('pending','failed');
  end if;

  select coalesce(p.email,'') into v_actor_email
    from public.profiles p where p.user_id=(select auth.uid());

  if v_patch<>'{}'::jsonb then
    insert into public.audit_log(
      community_id,occurred_at,user_id,actor_user_id,actor_email,
      action,entity,entity_id,observations,metadata,source
    ) values (
      p_community_id,now(),(select auth.uid()),(select auth.uid()),v_actor_email,
      'ROOT_INCIDENT_CORRECTION','INCIDENT',v_primary.id,
      'Corrección ROOT auditada. '||v_reason,
      jsonb_build_object('before',v_before,'after',v_after,'patch',v_patch,
        'fingerprint',v_fingerprint),
      'APPLICATION'
    );
  end if;

  if p_secondary_incident_id is not null then
    insert into public.audit_log(
      community_id,occurred_at,user_id,actor_user_id,actor_email,
      action,entity,entity_id,observations,metadata,source
    ) values
    (
      p_community_id,now(),(select auth.uid()),(select auth.uid()),v_actor_email,
      'ROOT_INCIDENT_MERGE','INCIDENT',v_primary.id,
      'Unificación ROOT no destructiva. '||v_reason,
      jsonb_build_object(
        'secondaryIncidentId',v_secondary.id,'syntheticFollowupId',v_synthetic.id,
        'secondarySnapshot',to_jsonb(v_secondary),'attemptsAfter',v_primary.attempts,
        'groupedSentPreserved',v_grouped_sent,'legacySentPreserved',v_legacy_sent,
        'sealedArtifactsPreserved',true,'historicalPdfRegenerated',false,
        'fingerprint',v_fingerprint
      ),'APPLICATION'
    ),
    (
      p_community_id,now(),(select auth.uid()),(select auth.uid()),v_actor_email,
      'ROOT_INCIDENT_ABSORBED','INCIDENT',v_secondary.id,
      'Incidencia absorbida sin borrado físico por ROOT. '||v_reason,
      jsonb_build_object('mergedIntoIncidentId',v_primary.id,
        'syntheticFollowupId',v_synthetic.id,'fingerprint',v_fingerprint),
      'APPLICATION'
    );
  end if;

  v_current_fingerprint:=private.parking_root_incident_maintenance_fingerprint(
    p_primary_incident_id,null,'{}'::jsonb,v_reason);

  return v_plan||jsonb_build_object(
    'readOnly',false,'apply',true,'applied',true,
    'syntheticFollowupId',case when p_secondary_incident_id is null then null else v_synthetic.id end,
    'attemptsAfter',v_primary.attempts,
    'postApplyFingerprint',v_current_fingerprint
  );
end;
$$;

revoke all on function public.parking_root_incident_maintenance(uuid,uuid,uuid,jsonb,text,boolean,text)
  from public,anon;
grant execute on function public.parking_root_incident_maintenance(uuid,uuid,uuid,jsonb,text,boolean,text)
  to authenticated,service_role;

comment on function public.parking_root_incident_maintenance(uuid,uuid,uuid,jsonb,text,boolean,text) is
  'ROOT-only preview/apply correction and non-destructive incident merge. No state transition, no new email event, immutable sent snapshots/PDFs preserved.';


-- Absorbed-case backend guards.
-- Keep the existing business functions but make their "active incident" contract
-- aware of non-destructive ROOT merges. This prevents stale/direct RPC callers
-- from attaching new activity to an absorbed historical row.

create or replace function public.save_parking_incident_candidates(
  p_community_id uuid,
  p_candidates jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_candidate jsonb;
  v_existing public.incidents%rowtype;
  v_inserted public.incidents%rowtype;
  v_fp text;
  v_relation text;
  v_existing_relation text;
  v_touched boolean;
  v_matched jsonb := '[]'::jsonb;
  v_eligible jsonb := '[]'::jsonb;
  v_blocked jsonb := '[]'::jsonb;
  v_missing jsonb := '[]'::jsonb;
  v_created jsonb := '[]'::jsonb;
  v_reused jsonb := '[]'::jsonb;
  v_mode text;
begin
  if not private.has_community_role(p_community_id,array['ADMIN','CONTROL']::text[]) then raise exception 'No tienes permisos.'; end if;
  if jsonb_typeof(p_candidates) <> 'array' or jsonb_array_length(p_candidates)=0 then raise exception 'No hay incidencias para guardar.'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_community_id::text, 0));

  for v_candidate in select value from jsonb_array_elements(p_candidates)
  loop
    v_fp := private.parking_incident_fingerprint(
      v_candidate->>'type',v_candidate->>'situation',nullif(v_candidate->>'vehicle_id','')::uuid,
      v_candidate->>'infraction_plate',v_candidate->>'observed_plate'
    );
    v_existing := null;
    if v_fp <> '' then
      select i.* into v_existing
        from public.incidents i
       where i.community_id=p_community_id and i.state='Abierta'
         and i.merged_into_incident_id is null
         and private.parking_incident_fingerprint(i.type,i.situation,i.vehicle_id,i.infraction_plate,i.observed_plate)=v_fp
       order by i.occurred_at asc limit 1;
    end if;

    if v_existing.id is null then
      v_missing := v_missing || jsonb_build_array(v_candidate);
      continue;
    end if;

    v_relation := private.parking_linked_relation_key(
      v_candidate->>'type',v_candidate->>'situation',v_candidate->>'control_origin',
      nullif(v_candidate->>'related_vehicle_id','')::uuid,v_candidate->>'related_plate'
    );
    v_existing_relation := private.parking_linked_relation_key(
      v_existing.type,v_existing.situation,v_existing.control_origin,v_existing.related_vehicle_id,v_existing.related_plate
    );

    if v_relation <> '' then
      v_touched := ((v_existing.occurred_at at time zone 'Europe/Madrid')::date = (now() at time zone 'Europe/Madrid')::date and v_existing_relation=v_relation)
        or exists(select 1 from public.incident_followups f where f.incident_id=v_existing.id and f.occurred_date=(now() at time zone 'Europe/Madrid')::date and f.relation_key=v_relation);
    else
      v_touched := ((v_existing.occurred_at at time zone 'Europe/Madrid')::date = (now() at time zone 'Europe/Madrid')::date)
        or exists(select 1 from public.incident_followups f where f.incident_id=v_existing.id and f.occurred_date=(now() at time zone 'Europe/Madrid')::date);
    end if;

    v_matched := v_matched || jsonb_build_array(to_jsonb(v_existing));
    if v_touched then v_blocked := v_blocked || jsonb_build_array(to_jsonb(v_existing));
    else v_eligible := v_eligible || jsonb_build_array(to_jsonb(v_existing)); end if;
  end loop;

  if jsonb_array_length(v_matched)=0 then
    for v_candidate in select value from jsonb_array_elements(v_missing)
    loop
      v_inserted := private.insert_parking_incident_candidate(p_community_id,v_candidate);
      v_created := v_created || jsonb_build_array(to_jsonb(v_inserted));
    end loop;
    return jsonb_build_object('mode','CREATED','created',v_created,'reused','[]'::jsonb);
  end if;

  v_mode := case when jsonb_array_length(v_eligible)>0 then 'FOLLOWUP_REQUIRED' else 'BLOCKED' end;

  -- Stable parity: if every existing leg is blocked today but this event contains a genuinely
  -- new leg, create only that missing leg and reuse the existing ones.
  if v_mode='BLOCKED' and jsonb_array_length(v_missing)>0 then
    for v_candidate in select value from jsonb_array_elements(v_missing)
    loop
      v_inserted := private.insert_parking_incident_candidate(p_community_id,v_candidate);
      v_created := v_created || jsonb_build_array(to_jsonb(v_inserted));
    end loop;
    select coalesce(jsonb_agg(x->>'id'),'[]'::jsonb) into v_reused from jsonb_array_elements(v_matched) x;
    return jsonb_build_object('mode','CREATED','created',v_created,'reused',v_reused,'message','Se registraron las incidencias nuevas del evento y se reutilizaron las incidencias abiertas ya existentes.');
  end if;

  return jsonb_build_object(
    'mode',v_mode,
    'existing',case when v_mode='FOLLOWUP_REQUIRED' then v_eligible else v_matched end,
    'blocked',v_blocked,
    'message',case when v_mode='BLOCKED' then 'Ya existe una incidencia equivalente registrada o seguida hoy para la misma relación. No se puede registrar otro intento igual el mismo día.' else 'Ya existe una incidencia equivalente abierta. Puedes registrar el seguimiento de esta relación.' end
  );
end;
$$;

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
  if v_anchor.merged_into_incident_id is not null then raise exception 'La incidencia fue absorbida por otro expediente.'; end if;
  if v_anchor.state <> 'Abierta' then raise exception 'La incidencia ya no está abierta.'; end if;
  if not private.has_community_role(v_anchor.community_id,array['ADMIN','CONTROL']::text[]) then raise exception 'No tienes permisos.'; end if;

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

create or replace function public.save_parking_incident_followup(
  p_anchor_id uuid,
  p_candidates jsonb,
  p_observation text,
  p_photo_url text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan jsonb;
  v_op jsonb;
  v_existing public.incidents%rowtype;
  v_candidate jsonb;
  v_follow public.incident_followups%rowtype;
  v_created_row public.incidents%rowtype;
  v_attempt integer;
  v_relation text;
  v_updated jsonb := '[]'::jsonb;
  v_created jsonb := '[]'::jsonb;
  v_followup_ids jsonb := '[]'::jsonb;
  v_skipped jsonb := '[]'::jsonb;
begin
  if btrim(coalesce(p_observation,''))='' then raise exception 'La observación del seguimiento es obligatoria.'; end if;
  if btrim(coalesce(p_photo_url,''))='' then raise exception 'La fotografía del seguimiento es obligatoria.'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_anchor_id::text, 0));
  v_plan := public.preview_parking_incident_followup(p_anchor_id,coalesce(p_candidates,'[]'::jsonb));
  if not coalesce((v_plan->>'canSave')::boolean,false) then
    if coalesce((v_plan->'summary'->>'skippedToday')::integer,0)>0 then raise exception 'Las incidencias vinculadas ya fueron registradas o seguidas hoy.'; end if;
    raise exception 'No hay incidencias abiertas disponibles para registrar seguimiento.';
  end if;

  for v_op in select value from jsonb_array_elements(v_plan->'operations')
  loop
    if v_op->>'action'='FOLLOWUP' then
      select * into v_existing from public.incidents where id=(v_op->'existing'->>'id')::uuid for update;
      if not found or v_existing.state<>'Abierta' or v_existing.merged_into_incident_id is not null then
        raise exception 'La incidencia ya no está abierta o fue absorbida por otro expediente.';
      end if;
      v_candidate := coalesce(v_op->'candidate','{}'::jsonb);
      v_attempt := greatest(1,coalesce(v_existing.attempts,1))+1;
      v_relation := private.parking_linked_relation_key(
        coalesce(nullif(v_candidate->>'type',''),v_existing.type),coalesce(nullif(v_candidate->>'situation',''),v_existing.situation),
        coalesce(nullif(v_candidate->>'control_origin',''),v_existing.control_origin),
        coalesce(nullif(v_candidate->>'related_vehicle_id','')::uuid,v_existing.related_vehicle_id),
        coalesce(nullif(v_candidate->>'related_plate',''),v_existing.related_plate)
      );
      insert into public.incident_followups(
        community_id,incident_id,event_id,followup_event_id,created_by,attempt_number,
        observed_plate,authorized_plate,control_origin,origin_state,situation,
        related_dwelling_id,related_vehicle_id,related_plate,observation,photo_url,relation_key
      ) values (
        v_existing.community_id,v_existing.id,v_existing.event_id,coalesce(nullif(v_op->>'event_id',''),v_plan->>'occurrenceEventId'),private.parking_incident_actor(v_existing.community_id),v_attempt,
        public.normalize_plate(coalesce(nullif(v_candidate->>'observed_plate',''),v_existing.observed_plate)),
        public.normalize_plate(coalesce(nullif(v_candidate->>'authorized_plate',''),v_existing.authorized_plate)),
        coalesce(nullif(v_candidate->>'control_origin',''),v_existing.control_origin),
        coalesce(nullif(v_candidate->>'origin_state',''),v_existing.origin_state),
        coalesce(nullif(v_candidate->>'situation',''),v_existing.situation),
        coalesce(nullif(v_candidate->>'related_dwelling_id','')::uuid,v_existing.related_dwelling_id),
        coalesce(nullif(v_candidate->>'related_vehicle_id','')::uuid,v_existing.related_vehicle_id),
        public.normalize_plate(coalesce(nullif(v_candidate->>'related_plate',''),v_existing.related_plate)),
        p_observation,p_photo_url,v_relation
      ) returning * into v_follow;
      update public.incidents set attempts=v_attempt,
        priority=case when v_attempt>=7 then 'Crítica' when v_attempt>=5 then 'Alta' when v_attempt>=3 then 'Atención' else 'Normal' end,
        last_followup_at=v_follow.occurred_at
       where id=v_existing.id;
      v_updated := v_updated || jsonb_build_array(v_existing.id::text);
      v_followup_ids := v_followup_ids || jsonb_build_array(v_follow.id::text);
    elsif v_op->>'action'='CREATE' then
      v_candidate := v_op->'candidate';
      v_candidate := jsonb_set(v_candidate,'{description}',to_jsonb(p_observation),true);
      v_candidate := jsonb_set(v_candidate,'{photo_url}',to_jsonb(p_photo_url),true);
      v_candidate := jsonb_set(v_candidate,'{event_id}',to_jsonb(coalesce(nullif(v_op->>'event_id',''),v_plan->>'occurrenceEventId')),true);
      v_created_row := private.insert_parking_incident_candidate((v_plan->'anchor'->>'community_id')::uuid,v_candidate);
      v_created := v_created || jsonb_build_array(to_jsonb(v_created_row));
    else
      v_skipped := v_skipped || jsonb_build_array(v_op);
    end if;
  end loop;

  return jsonb_build_object('ok',true,'updated',v_updated,'created',v_created,'followupIds',v_followup_ids,'skipped',v_skipped,'plan',v_plan);
end;
$$;

create or replace function public.close_parking_incident(
  p_incident_id uuid, p_action text, p_comment text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_incident public.incidents%rowtype;
  v_vehicle public.vehicles%rowtype;
  v_qr_vehicle public.vehicles%rowtype;
  v_allowed text[] := array['Sin actuación','Aviso al propietario']::text[];
  v_state text;
  v_moto boolean := false;
begin
  select * into v_incident from public.incidents where id=p_incident_id for update;
  if not found then raise exception 'Incidencia no encontrada.'; end if;
  if v_incident.merged_into_incident_id is not null then raise exception 'La incidencia fue absorbida por otro expediente.'; end if;
  if not private.has_community_role(v_incident.community_id,array['ADMIN']::text[]) then raise exception 'No tienes permisos.'; end if;
  if v_incident.state='Cerrada' then raise exception 'La incidencia ya fue cerrada por otro usuario o proceso.'; end if;
  if btrim(coalesce(p_comment,''))='' then raise exception 'El comentario de cierre es obligatorio.'; end if;

  if v_incident.vehicle_id is not null then
    select * into v_vehicle from public.vehicles where id=v_incident.vehicle_id for update;
    v_state := v_vehicle.state;
    v_moto := v_vehicle.type='Moto';
  end if;

  if v_incident.type='Uso indebido' then
    if v_incident.situation='Cesión de QR' then
      if v_vehicle.id is not null and v_state='Activo' then
        if not v_moto and coalesce(v_vehicle.qr_state,'')<>'Revocado' then v_allowed:=array_append(v_allowed,'Revocar QR'); end if;
        v_allowed:=array_append(v_allowed,'Suspender vehículo');
      elsif v_vehicle.id is not null and v_state='Suspendido' then
        v_allowed:=array_append(v_allowed,'Mantener suspensión');
      end if;
      v_allowed:=array_append(v_allowed,'Otra');
    elsif v_incident.situation='Uso de QR ajeno' then
      if v_vehicle.id is not null and v_state='Activo' then v_allowed:=array_append(v_allowed,'Suspender vehículo');
      elsif v_vehicle.id is not null and v_state='Suspendido' then v_allowed:=array_append(v_allowed,'Mantener suspensión'); end if;
      v_allowed:=array_append(v_allowed,'Otra');
    else
      if v_vehicle.id is not null and v_state='Activo' then v_allowed:=array_append(v_allowed,'Suspender vehículo');
      elsif v_vehicle.id is not null and v_state='Suspendido' then v_allowed:=array_append(v_allowed,'Mantener suspensión'); end if;
      v_allowed:=array_append(v_allowed,'Otra');
    end if;
  elsif v_incident.type='QR no corresponde con matrícula' then
    if v_incident.related_vehicle_id is not null then
      select * into v_qr_vehicle from public.vehicles where id=v_incident.related_vehicle_id for update;
    else
      select * into v_qr_vehicle from public.vehicles
       where community_id=v_incident.community_id
         and normalized_habitual_plate=public.normalize_plate(coalesce(v_incident.authorized_plate,v_incident.related_plate))
       limit 1 for update;
    end if;
    if v_qr_vehicle.id is not null and v_qr_vehicle.type<>'Moto' and v_qr_vehicle.state='Activo' and coalesce(v_qr_vehicle.qr_state,'')<>'Revocado' then
      v_allowed:=array_append(v_allowed,'Revocar QR');
    end if;
    if v_vehicle.id is not null and v_state='Activo' then v_allowed:=array_append(v_allowed,'Suspender vehículo');
    elsif v_vehicle.id is not null and v_state='Suspendido' then v_allowed:=array_append(v_allowed,'Mantener suspensión'); end if;
    v_allowed:=array_append(v_allowed,'Otra');
  elsif v_incident.type='Acceso no autorizado' then
    if v_vehicle.id is not null and v_state='Suspendido' then v_allowed:=array_append(v_allowed,'Mantener suspensión'); end if;
    if v_vehicle.id is not null and v_state='Activo' and not v_moto and (v_incident.situation='QR revocado' or v_vehicle.qr_state='Revocado') then
      v_allowed:=array_append(v_allowed,'Renovar QR');
    end if;
    v_allowed:=array_append(v_allowed,'Datos corregidos');
    v_allowed:=array_append(v_allowed,'Otra');
  elsif v_incident.type='QR no presentado' then
    v_allowed:=array_append(v_allowed,'Otra');
  elsif v_incident.type='Matrícula no registrada' then
    v_allowed:=array_append(v_allowed,'Datos corregidos');
    v_allowed:=array_append(v_allowed,'Otra');
  else
    v_allowed:=array_append(v_allowed,'Datos corregidos');
    v_allowed:=array_append(v_allowed,'Otra');
  end if;

  if not (p_action=any(v_allowed)) then
    raise exception 'La acción seleccionada no corresponde al tipo de incidencia ni al estado actual del vehículo.';
  end if;

  if p_action='Revocar QR' then
    if v_incident.type='QR no corresponde con matrícula' then
      if v_qr_vehicle.id is null then raise exception 'No se pudo identificar el vehículo propietario del QR presentado.'; end if;
      perform public.revoke_vehicle_qr(v_qr_vehicle.id);
    else
      if v_vehicle.id is null then raise exception 'Esta incidencia no está vinculada a un vehículo del sistema.'; end if;
      perform public.revoke_vehicle_qr(v_vehicle.id);
    end if;
  elsif p_action='Renovar QR' then
    if v_vehicle.id is null then raise exception 'Esta incidencia no está vinculada a un vehículo del sistema.'; end if;
    perform public.renew_vehicle_qr(v_vehicle.id);
  elsif p_action='Suspender vehículo' then
    if v_vehicle.id is null then raise exception 'Esta incidencia no está vinculada a un vehículo del sistema.'; end if;
    if v_vehicle.state<>'Activo' then raise exception 'Solo se puede suspender un vehículo activo.'; end if;
    update public.vehicles set state='Suspendido' where id=v_vehicle.id;
    update public.requests set
      state='Rechazada',resolved_at=now(),resolved_by=private.parking_incident_actor(v_incident.community_id),
      resolution_notes='El vehículo fue suspendido al resolver una incidencia.'
     where vehicle_id=v_vehicle.id and type='RENOVACION_QR' and state='Abierta';
  end if;

  update public.incidents set
    state='Cerrada',closed_at=now(),closed_by=private.parking_incident_actor(v_incident.community_id),
    close_action=p_action,close_comment=p_comment
   where id=p_incident_id returning * into v_incident;
  return to_jsonb(v_incident);
end;
$$;

create or replace function private.parking_reject_followup_on_absorbed_incident()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.incidents i
     where i.id=new.incident_id
       and i.merged_into_incident_id is not null
  ) then
    raise exception 'No se pueden registrar seguimientos sobre una incidencia absorbida.';
  end if;
  return new;
end;
$$;

drop trigger if exists incident_followups_reject_absorbed_incident on public.incident_followups;
create trigger incident_followups_reject_absorbed_incident
before insert or update of incident_id on public.incident_followups
for each row execute function private.parking_reject_followup_on_absorbed_incident();

revoke all on function private.parking_reject_followup_on_absorbed_incident()
  from public,anon,authenticated;
