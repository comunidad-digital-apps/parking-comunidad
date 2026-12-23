-- F11.4: exceptional official PDF sealing at the NEW closure boundary ONLY.
-- Existing historic V1/V2 PDFs remain immutable. No producer, dispatch, or
-- incident is changed by installing this migration.
-- Shared PRE/PRO database: independent operator approval required.
begin;

-- Edge service-role reader: legacy V1/V2 must not be used as the current
-- document once the old closing was archived for these three incidents.
create or replace function public.parking_f11_4_has_archived_closure(target_incident uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists (
   select 1 from private.parking_f11_4_historical_close_archive a
   where a.incident_id=target_incident
 );
$$;
revoke all on function public.parking_f11_4_has_archived_closure(uuid)
 from public,anon,authenticated;
grant execute on function public.parking_f11_4_has_archived_closure(uuid)
 to service_role;

-- The strict original manifest helper is reused. It freezes and checks all
-- storage paths and their SHA256 at the NEW closure boundary. The Deno
-- renderer independently verifies each SHA against the downloaded bytes.
create or replace function private.parking_f11_4_seal_definitive_close(target_incident uuid)
returns void language plpgsql security definer set search_path='' as $$
declare
  i public.incidents%rowtype;
  d public.parking_notification_dispatch%rowtype;
  f public.incident_followups%rowtype;
  home public.dwellings%rowtype;
  name text;
  label text;
  photos jsonb;
  images jsonb;
  history jsonb:='[]'::jsonb;
  doc jsonb;
  archive private.parking_f11_4_historical_close_archive%rowtype;
begin
  if target_incident not in (
    '82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,
    '2014a6da-6004-4356-ae14-49387033ef93'::uuid,
    'e4a07773-41f3-4c97-98bf-685db20057cf'::uuid
  ) then return; end if;
  select * into archive from private.parking_f11_4_historical_close_archive a
    where a.incident_id=target_incident;
  if not found then return; end if;
  select * into i from public.incidents where id=target_incident for update;
  if not found or i.community_id<>archive.community_id or
    i.merged_into_incident_id is not null or i.state<>'Cerrada' or
    i.closed_at is null or i.closed_at<=archive.original_closed_at or
    i.close_action is null or btrim(coalesce(i.close_comment,''))='' then
    raise exception 'F11.4: invalid definitive closing boundary';
  end if;
  select * into d from public.parking_notification_dispatch
    where entity_id=i.id and community_id=i.community_id
      and event_type='incident.closed' and origin='live'
      and release_state in ('approved','held')
      and state='pending' for update;
  if not found or d.id=archive.original_dispatch_id or
     d.event_at is distinct from i.closed_at or
     d.attachment_path is not null or
     coalesce(d.event_snapshot,'{}'::jsonb) ? 'official_document' then
    raise exception 'F11.4: definitive close dispatch missing or conflicting';
  end if;

  photos:=private.parking_official_photo_manifest(i.id,null,i.community_id);
  if photos is null then
    raise exception 'F11.4: initial evidence not fully SHA sealed';
  end if;
  for f in select * from public.incident_followups
    where incident_id=i.id and root_merge_retracted_at is null
    order by occurred_at,id
  loop
    if f.occurred_at>i.closed_at then
      raise exception 'F11.4: follow-up after closure boundary';
    end if;
    images:=private.parking_official_photo_manifest(null,f.id,i.community_id);
    if images is null then
      raise exception 'F11.4: follow-up % evidence not fully SHA sealed',f.id;
    end if;
    history:=history || jsonb_build_array(jsonb_build_object(
      'ID_Seguimiento',f.id,'FechaHora',f.occurred_at,
      'NumeroIntento',f.attempt_number,
      'Observacion',coalesce(f.observation,''),
      'Situacion',coalesce(f.situation,''),
      'MatriculaObservada',coalesce(f.observed_plate,''),
      'MatriculaAutorizada',coalesce(f.authorized_plate,''),
      'Fotos',images));
  end loop;

  select * into home from public.dwellings where id=i.dwelling_id;
  select c.name into name from public.communities c where c.id=i.community_id;
  label:=case when home.id is null then 'Sin vivienda atribuida'
    else format('Bloque %s, %s %s',home.block,home.floor,home.apartment) end;
  -- This is a new closing-time snapshot, NEVER a retroactive opening seal.
  doc:=jsonb_build_object(
    'schema','parking-official-document-v1',
    'community_id',i.community_id,'entity_id',i.id,
    'event_type','incident.closed','event_at',d.event_at,
    'community_name',coalesce(name,'Parking Comunidad'),
    'housing_label',label,
    'case',jsonb_build_object(
       'ID_Incidencia',i.id,'Estado','Cerrada',
       'FechaHora',i.occurred_at,
       'MatriculaObservada',coalesce(i.observed_plate,''),
       'MatriculaInfraccion',coalesce(i.infraction_plate,''),
       'MatriculaAutorizada',coalesce(i.authorized_plate,''),
       'MatriculaRelacionada',coalesce(i.related_plate,''),
       'Tipo',i.type,'Descripcion',i.description,
       'Bloque',home.block,'Planta',home.floor,'Apartamento',home.apartment,
       'ID_Vivienda',i.dwelling_id,'ID_Evento',i.event_id,
       'Prioridad',i.priority,'PrioridadInicial',i.initial_priority,
       'Intentos',i.attempts,'Situacion',coalesce(i.situation,''),
       'Causa',coalesce(i.cause,''),
       'OrigenControl',coalesce(i.control_origin,'Manual'),
       'EstadoVehiculoOrigen',coalesce(i.origin_vehicle_state,''),
       'TipoVehiculoOrigen',coalesce(i.origin_vehicle_type,''),
       'SlotOrigen',i.origin_slot,
       'MatriculaHabitualOrigen',coalesce(i.origin_habitual_plate,''),
       'FechaCierre',i.closed_at,'AccionCierre',i.close_action,
       'ComentarioCierre',i.close_comment,
       'CompliancePoints',i.compliance_deduction,
       'ComplianceOutcome',coalesce(i.compliance_outcome,''),
       'ComplianceRuleVersion',coalesce(i.compliance_rule_version_id::text,''),
       'ComplianceScoredAt',i.compliance_scored_at,
       'Fotos',photos,'Seguimientos',history
    )
  );
  update public.parking_notification_dispatch x
    set event_snapshot=jsonb_set(coalesce(x.event_snapshot,'{}'::jsonb),
       '{official_document}',doc,true)
    where x.id=d.id and x.attachment_path is null and x.state='pending'
      and not coalesce(x.event_snapshot,'{}'::jsonb) ? 'official_document';
  if not found then
    raise exception 'F11.4: definitive snapshot could not be sealed';
  end if;
end;
$$;
revoke all on function private.parking_f11_4_seal_definitive_close(uuid)
 from public,anon,authenticated;

create or replace function private.parking_f11_4_on_definitive_close()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if old.state is distinct from new.state and new.state='Cerrada' then
    perform private.parking_f11_4_seal_definitive_close(new.id);
  end if;
  return null;
end;
$$;
revoke all on function private.parking_f11_4_on_definitive_close()
 from public,anon,authenticated;

drop trigger if exists zzz_parking_f11_4_definitive_close on public.incidents;
-- AFTER the existing parking_grouped_incident_events event producer;
-- after zz_parking_official_closure_snapshot (the latter returns for old cases).
create trigger zzz_parking_f11_4_definitive_close
after update of state on public.incidents
for each row execute function private.parking_f11_4_on_definitive_close();

commit;
