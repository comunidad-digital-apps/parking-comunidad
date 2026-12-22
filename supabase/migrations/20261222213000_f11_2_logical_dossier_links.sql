-- F11.2 definitive logical linking for mixed-state incident dossiers.
-- The OPEN incident remains a normal independent incident with its own future
-- close event. Closed originals and their frozen scoring/PDF remain unchanged.
-- No data repair is performed by this migration.
-- Shared PRE/PRO Supabase: explicit deployment approval required.
begin;

create table if not exists private.parking_incident_dossier_links (
 id uuid primary key default gen_random_uuid(),
 community_id uuid not null references public.communities(id) on delete cascade,
 primary_id uuid not null references public.incidents(id) on delete restrict,
 secondary_id uuid not null references public.incidents(id) on delete restrict,
 linked_at timestamptz not null default now(),
 linked_by uuid references public.profiles(user_id) on delete set null,
 reason text not null,
 constraint parking_dossier_link_distinct check (primary_id<>secondary_id),
 constraint parking_dossier_secondary_unique unique(secondary_id)
);
create index if not exists parking_dossier_links_primary_idx
 on private.parking_incident_dossier_links(primary_id);
alter table private.parking_incident_dossier_links enable row level security;
revoke all on private.parking_incident_dossier_links from public,anon,authenticated;

-- A repaired synthetic ROOT follow-up remains stored for audit, but no longer
-- counts as a live attempt. Never delete its provenance or original evidence.
alter table public.incident_followups
 add column if not exists root_merge_retracted_at timestamptz;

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
  v_logical_link boolean := false;
  v_dossier_link_id uuid;
  v_before jsonb;
  v_after jsonb;
begin
  -- Maintenance belongs to ROOT or an active community ADMIN; CONTROL excluded.
  -- Never broaden private.is_root(), used elsewhere for ROOT-only operations.
  if not private.has_community_role(p_community_id, array['ADMIN']::text[]) then
    raise exception 'Se requiere ROOT o ADMIN activo de la comunidad.';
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
    -- Different states are not physically absorbed: each closure remains
    -- an independent episode with its own immutable mail/PDF event identity.
    v_logical_link := v_primary.state is distinct from v_secondary.state;
    if v_logical_link then
      if v_patch <> '{}'::jsonb then
        raise exception 'Corrige los campos antes de vincular una incidencia abierta con otra cerrada.';
      end if;
      if coalesce(public.normalize_plate(coalesce(v_primary.infraction_plate,v_primary.observed_plate)),'')
         = '' or
         public.normalize_plate(coalesce(v_primary.infraction_plate,v_primary.observed_plate))
           is distinct from
         public.normalize_plate(coalesce(v_secondary.infraction_plate,v_secondary.observed_plate)) then
        raise exception 'Las matrículas deben coincidir para vincular expedientes de distintos estados. Corrige primero la matrícula.';
      end if;
      if v_primary.dwelling_id is not null and v_secondary.dwelling_id is not null
         and v_primary.dwelling_id <> v_secondary.dwelling_id then
        raise exception 'No se pueden vincular incidencias de viviendas distintas.';
      end if;
      if exists (
        select 1 from private.parking_incident_dossier_links l
        where l.secondary_id=v_primary.id or l.secondary_id=v_secondary.id
           or l.primary_id=v_secondary.id
      ) then
        raise exception 'La incidencia ya pertenece a otro vínculo de expediente; revisa la agrupación.';
      end if;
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

  if v_logical_link then
    v_plan:=v_plan||jsonb_build_object(
      'mergeMode','linked_dossier',
      'stateAfter','Abierta',
      'groupedUnsentToObsolete',0,
      'legacyUnsentToObsolete',0,
      'sealedArtifactsPreserved',true,
      'warnings',jsonb_build_array(
        'Vinculación lógica: ambas incidencias y sus estados se conservan.',
        'El expediente agrupado queda Abierto mientras exista una incidencia abierta.',
        'Cada nuevo cierre utilizará el identificador original de su propia incidencia.',
        'No se mueven fotografías, seguimientos, puntos ni eventos de correo.'
      )
    );
  end if;
  if not p_apply then
    return v_plan;
  end if;

  if coalesce(p_expected_fingerprint,'')='' or p_expected_fingerprint<>v_fingerprint then
    raise exception 'La incidencia cambió después de la previsualización. Vuelve a revisar el plan.';
  end if;

  if v_logical_link then
    insert into private.parking_incident_dossier_links(
      community_id,primary_id,secondary_id,linked_by,reason
    ) values (
      p_community_id,v_primary.id,v_secondary.id,(select auth.uid()),v_reason
    ) returning id into v_dossier_link_id;
    select coalesce(p.email,'') into v_actor_email
      from public.profiles p where p.user_id=(select auth.uid());
    insert into public.audit_log(
      community_id,occurred_at,user_id,actor_user_id,actor_email,
      action,entity,entity_id,observations,metadata,source
    ) values
      (p_community_id,now(),(select auth.uid()),(select auth.uid()),v_actor_email,
       'ROOT_INCIDENT_DOSSIER_LINKED','INCIDENT',v_primary.id,
       'Vinculación de expediente sin absorber estados ni cierres históricos. '||v_reason,
       jsonb_build_object('linkId',v_dossier_link_id,'secondaryIncidentId',v_secondary.id,
         'primaryState',v_primary.state,'secondaryState',v_secondary.state,
         'fingerprint',v_fingerprint), 'APPLICATION'),
      (p_community_id,now(),(select auth.uid()),(select auth.uid()),v_actor_email,
       'ROOT_INCIDENT_DOSSIER_MEMBER','INCIDENT',v_secondary.id,
       'Incidencia vinculada sin perder su estado y seguimiento. '||v_reason,
       jsonb_build_object('linkId',v_dossier_link_id,'primaryIncidentId',v_primary.id,
         'fingerprint',v_fingerprint), 'APPLICATION');
    return v_plan||jsonb_build_object(
      'readOnly',false,'apply',true,'applied',true,
      'linkId',v_dossier_link_id,
      'stateAfter','Abierta','mergeMode','linked_dossier'
    );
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
 'ROOT preview/apply: same-state physical merge retained; mixed states become an audited logical dossier link, preserving independent closure episodes and documents.';

-- Separate, operator-invoked compensation for historical mixed-state ROOT
-- physical merges. Merely installing this function changes no existing rows.
create or replace function private.parking_repair_mixed_absorption(
 p_primary_id uuid,
 p_secondary_id uuid,
 p_expected_synthetic_id uuid,
 p_expected_closed_at timestamptz,
 p_expected_frozen_points integer,
 p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $repair$
declare
 v_primary public.incidents%rowtype;
 v_secondary public.incidents%rowtype;
 v_synthetic public.incident_followups%rowtype;
 v_link_id uuid;
 v_restored_files integer := 0;
 v_attempts integer;
 v_reason text := btrim(coalesce(p_reason,''));
 v_link private.parking_incident_dossier_links%rowtype;
begin
 if char_length(v_reason)<12 then
   raise exception 'Se requiere un motivo de reparación de al menos 12 caracteres.';
 end if;
 if p_primary_id is null or p_secondary_id is null
    or p_primary_id=p_secondary_id or p_expected_synthetic_id is null then
   raise exception 'Se requieren IDs válidos, distintos y verificables.';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(least(p_primary_id::text,p_secondary_id::text),0));
 perform pg_advisory_xact_lock(hashtextextended(greatest(p_primary_id::text,p_secondary_id::text),0));
 select * into v_primary from public.incidents where id=p_primary_id for update;
 if not found then raise exception 'Principal no encontrada.'; end if;
 select * into v_secondary from public.incidents where id=p_secondary_id for update;
 if not found or v_secondary.community_id<>v_primary.community_id then
   raise exception 'Secundaria ausente o de otra comunidad.';
 end if;
 -- An already repaired pair is an idempotent no-op, not a second mutation.
 select * into v_link from private.parking_incident_dossier_links
  where primary_id=p_primary_id and secondary_id=p_secondary_id;
 if v_secondary.merged_into_incident_id is null and v_link.id is not null then
   if exists(select 1 from public.incident_followups
     where id=p_expected_synthetic_id and incident_id=p_primary_id
       and root_merge_retracted_at is not null) then
     return jsonb_build_object('ok',true,'alreadyRepaired',true,
       'primaryId',p_primary_id,'secondaryId',p_secondary_id,
       'linkId',v_link.id);
   end if;
   raise exception 'La vinculación existe, pero la reparación no coincide con lo esperado.';
 end if;
 if v_primary.state<>'Cerrada' or v_secondary.state<>'Abierta'
    or v_secondary.merged_into_incident_id is distinct from v_primary.id
    or v_secondary.merged_followup_id is distinct from p_expected_synthetic_id
    or v_primary.closed_at is distinct from p_expected_closed_at
    or v_primary.compliance_deduction is distinct from p_expected_frozen_points then
   raise exception 'Estado, vínculo, cierre o puntuación divergente; no se repara.';
 end if;
 if v_link.id is not null or exists(select 1 from private.parking_incident_dossier_links l
   where l.secondary_id=p_secondary_id or l.secondary_id=p_primary_id) then
   raise exception 'La pareja ya tiene otra vinculación.';
 end if;
 if coalesce(public.normalize_plate(coalesce(v_primary.infraction_plate,v_primary.observed_plate)),'')=''
    or public.normalize_plate(coalesce(v_primary.infraction_plate,v_primary.observed_plate))
     is distinct from public.normalize_plate(coalesce(v_secondary.infraction_plate,v_secondary.observed_plate)) then
   raise exception 'Matrículas no coinciden: revisar antes de reparar.';
 end if;
 if exists(select 1 from public.incident_followups
   where incident_id=p_secondary_id) or exists(select 1 from public.incident_followups
   where incident_id=p_primary_id
     and relation_key like 'ROOT_MERGE:'||p_secondary_id::text||':%') then
   raise exception 'Hay seguimientos secundarios transferidos; requiere reparación ampliada.';
 end if;
 select * into v_synthetic from public.incident_followups
   where id=p_expected_synthetic_id and incident_id=p_primary_id
     and relation_key='ROOT_MERGE:'||p_secondary_id::text
     and root_merge_retracted_at is null
   for update;
 if not found then raise exception 'No se encontró la traza sintética original vigente.'; end if;
 if (select count(*) from public.incident_followups
    where incident_id=p_primary_id
      and relation_key='ROOT_MERGE:'||p_secondary_id::text)<>1 then
   raise exception 'Traza de ROOT duplicada o ambigua.';
 end if;
 if exists(select 1 from public.file_objects fo
    where fo.followup_id=v_synthetic.id
      and (coalesce(fo.metadata->>'root_merge_from_incident_id','')<>p_secondary_id::text
        or coalesce(fo.metadata->>'root_merge_evidence_kind','')<>'absorbed-original')) then
    raise exception 'Evidencias sintéticas incompatibles; abortar sin cambios.';
 end if;
 update public.file_objects fo set
   incident_id=v_secondary.id,followup_id=null,
   metadata=coalesce(fo.metadata,'{}'::jsonb)||jsonb_build_object(
     'f11_2_repaired_at',now(),'f11_2_repair_reason',v_reason)
   where fo.followup_id=v_synthetic.id;
 get diagnostics v_restored_files=row_count;
 update public.incident_followups
    set root_merge_retracted_at=now()
  where id=v_synthetic.id;
 update public.incidents
    set merged_into_incident_id=null,merged_at=null,merged_by=null,
        merge_reason=null,merged_followup_id=null,updated_at=now()
  where id=v_secondary.id;
 update public.incidents i set
    attempts=(select 1+count(*) from public.incident_followups f
      where f.incident_id=i.id and f.root_merge_retracted_at is null),
    last_followup_at=(select max(f.occurred_at) from public.incident_followups f
      where f.incident_id=i.id and f.root_merge_retracted_at is null),
    updated_at=now()
  where i.id=v_primary.id
  returning attempts into v_attempts;
 if (select compliance_deduction from public.incidents where id=v_primary.id)
      is distinct from p_expected_frozen_points
    or (select state from public.incidents where id=v_primary.id)<>'Cerrada' then
   raise exception 'Se alteró el cierre o puntuación históricos; rollback completo.';
 end if;
 insert into private.parking_incident_dossier_links(
   community_id,primary_id,secondary_id,reason
 ) values (
   v_primary.community_id,v_primary.id,v_secondary.id,v_reason
 ) returning id into v_link_id;
 insert into public.audit_log(
   community_id,occurred_at,actor_email,action,entity,entity_id,observations,metadata,source
 ) values (
   v_primary.community_id,now(),'F11.2 SQL Editor',
   'ROOT_INCIDENT_MERGE_RETRACTED','INCIDENT',v_primary.id::text,
   'Reparación auditable de unificación abierta/cerrada. '||v_reason,
   jsonb_build_object(
     'secondaryIncidentId',v_secondary.id,'syntheticFollowupId',v_synthetic.id,
     'originalMergedAt',v_secondary.merged_at,'originalMergeReason',v_secondary.merge_reason,
     'previousFrozenPoints',p_expected_frozen_points,
     'activePrimaryAttemptsAfter',v_attempts,'restoredEvidenceObjects',v_restored_files,
     'logicalDossierLinkId',v_link_id,'previousEventStateUnchanged',true,
     'originalPdfUnchanged',true), 'APPLICATION'
 );
 return jsonb_build_object(
   'ok',true,'alreadyRepaired',false,
   'primaryId',v_primary.id,'secondaryId',v_secondary.id,
   'stateAfter','Abierta','linkId',v_link_id,
   'restoredEvidenceObjects',v_restored_files,
   'primaryAttemptsAfter',v_attempts,
   'frozenPointsPreserved',p_expected_frozen_points,
   'mailDispatchesTouched',0
 );
end;
$repair$;
revoke all on function private.parking_repair_mixed_absorption(
 uuid,uuid,uuid,timestamptz,integer,text)
 from public,anon,authenticated;

commit;
