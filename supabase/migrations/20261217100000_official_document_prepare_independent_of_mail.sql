-- Forward-only: only new live post-cutover incidents with frozen, hashed
-- evidence may generate official PDFs independently from mail release.
-- NO remote application without explicit approval. No backfill or sends.
-- Existing triggers use these updated SECURITY DEFINER functions.
create or replace function private.parking_official_seal_opening(target_incident uuid)
returns void language plpgsql security definer set search_path='' as $$
declare
  incident public.incidents%rowtype;
  dispatch public.parking_notification_dispatch%rowtype;
  home public.dwellings%rowtype;
  label text;
  name text;
  photos jsonb;
  rule jsonb;
  priority_key text;
  points integer;
  frozen jsonb;
  cutoff timestamptz;
begin
  select enabled_since into cutoff from private.parking_official_document_cutover
    where singleton=true;
  select * into incident from public.incidents where id=target_incident for update;
  if incident.id is null or incident.state<>'Abierta'
     or incident.created_at<cutoff or now()-incident.created_at>interval '20 minutes'
     or exists(select 1 from public.incident_followups f where f.incident_id=incident.id)
    then return; end if;
  select * into dispatch from public.parking_notification_dispatch
   where community_id=incident.community_id and entity_id=incident.id
     and event_type='incident.created' and origin='live'
     and release_state in ('approved','held') and state='pending' for update;
  if dispatch.id is null or dispatch.event_at<>incident.created_at
     or dispatch.attachment_path is not null
     or coalesce(dispatch.event_snapshot,'{}'::jsonb) ? 'official_document'
    then return; end if;
  photos:=private.parking_official_photo_manifest(incident.id,null,incident.community_id);
  if photos is null or not exists(
      select 1 from jsonb_array_elements(photos) x
       where x->>'path'=replace(coalesce(incident.photo_url,''),'storage:',''))
    then return; end if;
  select * into home from public.dwellings where id=incident.dwelling_id;
  select c.name into name from public.communities c where c.id=incident.community_id;
  label:=case when home.id is null then 'Sin vivienda atribuida'
    else format('Bloque %s, %s %s',home.block,home.floor,home.apartment) end;
  select rules into rule from public.compliance_rule_versions
    where community_id=incident.community_id and active
    order by version desc limit 1;
  rule:=coalesce(rule,private.default_compliance_rules());
  priority_key:=case incident.initial_priority
    when 'Atención' then 'attention' when 'Alta' then 'high'
    when 'Crítica' then 'critical' else 'normal' end;
  points:=coalesce((rule->>('open_'||priority_key))::integer,3);
  frozen:=jsonb_build_object(
    'schema','parking-official-document-v1',
    'community_id',incident.community_id,
    'entity_id',incident.id,
    'event_type','incident.created',
    'event_at',dispatch.event_at,
    'community_name',coalesce(name,'Parking Comunidad'),
    'housing_label',label,
    'opening_estimated_points',points,
    'compliance_rules',rule,
    'case',jsonb_build_object(
      'ID_Incidencia',incident.id,'Estado','Abierta',
      'FechaHora',incident.occurred_at,
      'MatriculaObservada',coalesce(incident.observed_plate,''),
      'MatriculaInfraccion',coalesce(incident.infraction_plate,''),
      'MatriculaAutorizada',coalesce(incident.authorized_plate,''),
      'MatriculaRelacionada',coalesce(incident.related_plate,''),
      'Tipo',incident.type,'Descripcion',incident.description,
      'Bloque',home.block,'Planta',home.floor,'Apartamento',home.apartment,
      'ID_Vivienda',incident.dwelling_id,'ID_Evento',incident.event_id,
      'Prioridad',incident.priority,'PrioridadInicial',incident.initial_priority,
      'Intentos',incident.attempts,'Situacion',coalesce(incident.situation,''),
      'Causa',coalesce(incident.cause,''),
      'OrigenControl',coalesce(incident.control_origin,'Manual'),
      'EstadoVehiculoOrigen',coalesce(incident.origin_vehicle_state,''),
      'TipoVehiculoOrigen',coalesce(incident.origin_vehicle_type,''),
      'SlotOrigen',incident.origin_slot,
      'MatriculaHabitualOrigen',coalesce(incident.origin_habitual_plate,''),
      'FechaCierre',null,'AccionCierre',null,'ComentarioCierre',null,
      'CompliancePoints',null,'ComplianceOutcome',null,
      'ComplianceRuleVersion',null,'ComplianceScoredAt',null,
      'Fotos',photos,'Seguimientos','[]'::jsonb
    )
  );
  update public.parking_notification_dispatch d
     set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
       '{official_document}',frozen,true)
   where d.id=dispatch.id and d.state='pending' and d.release_state in ('approved','held')
     and d.origin='live' and d.attachment_path is null
     and not coalesce(d.event_snapshot,'{}'::jsonb) ? 'official_document';
end;
$$;

create or replace function private.parking_official_seal_closing(target_incident uuid)
returns void language plpgsql security definer set search_path='' as $$
declare
  incident public.incidents%rowtype;
  opening jsonb;
  first_event public.parking_notification_dispatch%rowtype;
  closing_event public.parking_notification_dispatch%rowtype;
  followup public.incident_followups%rowtype;
  images jsonb;
  entries jsonb:='[]'::jsonb;
  doc jsonb;
  cutoff timestamptz;
begin
  select enabled_since into cutoff from private.parking_official_document_cutover
    where singleton=true;
  select * into incident from public.incidents where id=target_incident for update;
  if incident.id is null or incident.state<>'Cerrada'
     or incident.created_at<cutoff or incident.closed_at is null
     or incident.closed_at<cutoff or coalesce(incident.close_action,'')=''
    then return; end if;
  select * into first_event from public.parking_notification_dispatch
   where community_id=incident.community_id and entity_id=incident.id
     and event_type='incident.created' and origin='live';
  opening:=first_event.event_snapshot->'official_document';
  if opening is null or opening->>'schema'<>'parking-official-document-v1'
    then return; end if;
  select * into closing_event from public.parking_notification_dispatch
   where community_id=incident.community_id and entity_id=incident.id
     and event_type='incident.closed' and origin='live'
     and release_state in ('approved','held') and state='pending' for update;
  if closing_event.id is null or closing_event.event_at<>incident.closed_at
     or closing_event.attachment_path is not null
     or coalesce(closing_event.event_snapshot,'{}'::jsonb) ? 'official_document'
    then return; end if;
  for followup in select * from public.incident_followups
    where incident_id=incident.id order by occurred_at,id
  loop
    if followup.occurred_at>incident.closed_at then return; end if;
    images:=private.parking_official_photo_manifest(null,followup.id,incident.community_id);
    if images is null then return; end if;
    entries:=entries || jsonb_build_array(jsonb_build_object(
      'ID_Seguimiento',followup.id,'FechaHora',followup.occurred_at,
      'NumeroIntento',followup.attempt_number,
      'Observacion',coalesce(followup.observation,''),
      'Situacion',coalesce(followup.situation,''),
      'MatriculaObservada',coalesce(followup.observed_plate,''),
      'MatriculaAutorizada',coalesce(followup.authorized_plate,''),
      'Fotos',images));
  end loop;
  doc:=opening || jsonb_build_object(
    'event_type','incident.closed',
    'event_at',closing_event.event_at,
    'case',(opening->'case') || jsonb_build_object(
      'Estado','Cerrada','FechaCierre',incident.closed_at,
      'AccionCierre',incident.close_action,
      'ComentarioCierre',coalesce(incident.close_comment,''),
      'CompliancePoints',incident.compliance_deduction,
      'ComplianceOutcome',coalesce(incident.compliance_outcome,''),
      'ComplianceRuleVersion',coalesce(incident.compliance_rule_version_id::text,''),
      'ComplianceScoredAt',incident.compliance_scored_at,
      'Prioridad',incident.priority,'Intentos',incident.attempts,
      'Seguimientos',entries
    )
  );
  update public.parking_notification_dispatch d
     set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
       '{official_document}',doc,true)
   where d.id=closing_event.id and d.state='pending'
     and d.origin='live' and d.release_state in ('approved','held')
     and d.attachment_path is null
     and not coalesce(d.event_snapshot,'{}'::jsonb) ? 'official_document';
end;
$$;

revoke all on function private.parking_official_seal_opening(uuid) from public,anon,authenticated;
revoke all on function private.parking_official_seal_closing(uuid) from public,anon,authenticated;
