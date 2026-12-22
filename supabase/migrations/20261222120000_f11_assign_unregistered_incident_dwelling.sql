-- F11: explicit ADMIN/ROOT assignment; this file is not deployed by merge.
alter table public.incidents add column if not exists dwelling_attributed_manually boolean not null default false;

create or replace function private.capture_incident_responsible()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.dwelling_attributed_late or new.dwelling_attributed_manually then
    if tg_op = 'INSERT' then
      new.responsible_at_event_user_id := null;
    else
      new.responsible_at_event_user_id := old.responsible_at_event_user_id;
    end if;
  elsif tg_op = 'INSERT' or new.dwelling_id is distinct from old.dwelling_id then
    new.responsible_at_event_user_id := (
      select d.responsible_user_id from public.dwellings d
       where d.id = new.dwelling_id and d.community_id = new.community_id
    );
  else
    new.responsible_at_event_user_id := old.responsible_at_event_user_id;
  end if;
  return new;
end;
$$;
revoke all on function private.capture_incident_responsible() from public,anon,authenticated;

create or replace function public.parking_assign_unregistered_incident_dwelling(
  p_community_id uuid, p_incident_id uuid, p_dwelling_id uuid, p_reason text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_incident public.incidents%rowtype;
  v_dwelling public.dwellings%rowtype;
  v_reason text := btrim(coalesce(p_reason,''));
  v_actor_email text;
begin
  if not (private.is_root() or private.has_community_role(p_community_id,array['ADMIN']::text[])) then
    raise exception 'ADMIN or ROOT required';
  end if;
  if p_community_id is null or p_incident_id is null or p_dwelling_id is null then
    raise exception 'Comunidad, incidencia y vivienda obligatorias.';
  end if;
  if char_length(v_reason)<8 then raise exception 'El motivo debe tener al menos 8 caracteres.'; end if;

  select * into v_incident from public.incidents
   where id=p_incident_id and community_id=p_community_id for update;
  if not found then raise exception 'Incidencia no encontrada.'; end if;
  if v_incident.type <> 'Matrícula no registrada' or v_incident.dwelling_id is not null
     or v_incident.merged_into_incident_id is not null then
    raise exception 'Solo se puede asignar una matrícula no registrada sin vivienda.';
  end if;
  select * into v_dwelling from public.dwellings
   where id=p_dwelling_id and community_id=p_community_id;
  if not found then raise exception 'Vivienda no encontrada en la comunidad.'; end if;

  update public.incidents set dwelling_id=p_dwelling_id, dwelling_attributed_manually=true
   where id=p_incident_id and community_id=p_community_id and dwelling_id is null;
  select coalesce(email,'') into v_actor_email from public.profiles where user_id=auth.uid();
  insert into public.audit_log(
    community_id,occurred_at,user_id,actor_user_id,actor_email,
    action,entity,entity_id,observations,metadata,source
  ) values (
    p_community_id,now(),auth.uid(),auth.uid(),v_actor_email,
    'INCIDENT_DWELLING_ASSIGNMENT','INCIDENT',p_incident_id,
    'Asignación manual de vivienda. '||v_reason,
    jsonb_build_object('dwellingId',p_dwelling_id,'previousDwellingId',null,
      'vehicleRegistered',false,'reason',v_reason),
    'APPLICATION'
  );
  return jsonb_build_object('applied',true,'dwellingId',p_dwelling_id);
end;
$$;
revoke all on function public.parking_assign_unregistered_incident_dwelling(uuid,uuid,uuid,text)
  from public,anon,authenticated;
grant execute on function public.parking_assign_unregistered_incident_dwelling(uuid,uuid,uuid,text)
  to authenticated;
