begin;

-- F10: Exigir acción de resolución explícita y comentario no vacío
-- Esta migración reforza la validación en close_parking_incident
-- para exigir que:
-- 1. p_action no sea NULL, vacío o solo espacios (debe seleccionarse explícitamente)
-- 2. p_comment no sea vacío o solo espacios
-- 3. La acción seleccionada debe estar en el catálogo válido para el tipo de incidencia
-- "Sin actuación" es válida solo si se selecciona explícitamente
--
-- NOTA: Según PR #189, "Renovar QR" y "Dar de baja" NO están permitidas desde
-- resolución de incidencias. Deben hacerse mediante solicitud.
--
-- SEGURIDAD: El check de merge debe venir DESPUÉS de has_community_role para
-- no revelar información a usuarios no autorizados sobre incidencias absorbidas.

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
  v_action text;
begin
  select * into v_incident from public.incidents where id=p_incident_id for update;
  if not found then raise exception 'Incidencia no encontrada.'; end if;
  -- PERMISSIONS CHECK FIRST - prevents unauthorized users from discovering absorbed incidents
  if not private.has_community_role(v_incident.community_id,array['ADMIN']::text[]) then raise exception 'No tienes permisos.'; end if;
  -- Absorbed check after authorization - user is authorized to see this info
  if v_incident.merged_into_incident_id is not null then raise exception 'La incidencia fue absorbida por otro expediente.'; end if;
  if v_incident.state='Cerrada' then raise exception 'La incidencia ya fue cerrada por otro usuario o proceso.'; end if;

  -- F10: Validar que el comentario es obligatorio y no está vacío/solo espacios
  if btrim(coalesce(p_comment,'')) = '' then
    raise exception 'El comentario de cierre es obligatorio.';
  end if;

  if v_incident.vehicle_id is not null then
    select * into v_vehicle from public.vehicles where id=v_incident.vehicle_id for update;
    v_state := v_vehicle.state;
    v_moto := v_vehicle.type='Moto';
  end if;

  v_allowed := array['Sin actuación','Aviso al propietario']::text[];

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
    -- Renovar QR no está permitido: solo mediante solicitud (PR #189)
    if v_vehicle.id is not null and v_state='Suspendido' then v_allowed:=array_append(v_allowed,'Mantener suspensión'); end if;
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

  -- F10: Normalizar y validar acción explícitamente (NO permitir NULL o cadena vacía)
  v_action := btrim(coalesce(p_action,''));
  if v_action = '' then
    raise exception 'Debes seleccionar una acción de resolución.';
  end if;

  -- F10: Validar que la acción está en el catálogo permitido
  if not (v_action=any(v_allowed)) then
    raise exception 'La acción seleccionada no corresponde al tipo de incidencia ni al estado actual del vehículo.';
  end if;

  if v_action='Revocar QR' then
    if v_incident.type='QR no corresponde con matrícula' then
      if v_qr_vehicle.id is null then raise exception 'No se pudo identificar el vehículo propietario del QR presentado.'; end if;
      perform public.revoke_vehicle_qr(v_qr_vehicle.id);
    else
      if v_vehicle.id is null then raise exception 'Esta incidencia no está vinculada a un vehículo del sistema.'; end if;
      perform public.revoke_vehicle_qr(v_vehicle.id);
    end if;
  elsif v_action='Suspender vehículo' then
    if v_vehicle.id is null then raise exception 'Esta incidencia no está vinculada a un vehículo del sistema.'; end if;
    if v_vehicle.state<>'Activo' then raise exception 'Solo se puede suspender un vehículo activo.'; end if;
    update public.vehicles set state='Suspendido',slot=null,qr_token=null,qr_state=null where id=v_vehicle.id;
    update public.requests set
      state='Rechazada',resolved_at=now(),resolved_by=private.parking_incident_actor(v_incident.community_id),
      resolution_notes='El vehículo fue suspendido al resolver una incidencia.'
     where vehicle_id=v_vehicle.id and type='RENOVACION_QR' and state='Abierta';
  end if;

  -- F10: Usar la acción normalizada en lugar de coalesce
  -- Usar parking_incident_actor para manejar ROOT (retorna NULL) y ADMIN correctamente
  update public.incidents set
    state='Cerrada', closed_at=now(), closed_by=private.parking_incident_actor(v_incident.community_id),
    close_action=v_action, close_comment=p_comment
  where id=p_incident_id returning * into v_incident;
  return to_jsonb(v_incident);
end;
$$;

-- Mantener permisos existentes
revoke all on function public.close_parking_incident(uuid,text,text) from public,anon;
grant execute on function public.close_parking_incident(uuid,text,text) to authenticated;

commit;