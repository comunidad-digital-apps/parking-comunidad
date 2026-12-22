begin;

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
  v_qr_evidence_count integer;
  v_plate_after_incident boolean;
  v_vehicle_count integer;
  v_vehicle_state text;
  v_normalized_plate text;
  v_vehicle_match public.vehicles%rowtype;
  v_infraction_plate text;
begin
  select * into v_incident from public.incidents where id=p_incident_id for update;
  if not found then raise exception 'Incidencia no encontrada.'; end if;
  -- Maintain the existing absorbed-case error contract before actor checks.
  -- An absorbed secondary can never be closed through this RPC.
  if v_incident.merged_into_incident_id is not null then
    raise exception 'La incidencia fue absorbida por otro expediente.';
  end if;
  if not private.has_community_role(v_incident.community_id,array['ADMIN']::text[]) then raise exception 'No tienes permisos.'; end if;
  if v_incident.state='Cerrada' then raise exception 'La incidencia ya fue cerrada por otro usuario o proceso.'; end if;
  -- F11.4: a previous closure already owns the unique incident.closed dispatch.
  -- Never overwrite that episode until independent closure events and PDFs exist.
  if v_incident.closed_at is not null then
    raise exception 'Incidencia con cierre histórico: segundo cierre bloqueado hasta F11.4.';
  end if;
  -- F06.2: an active vehicle or a CONTROL QR scan does not prove OWNER regularization.
  -- Keep manual close actions available; fail closed only for Regularización.
  if p_action='Regularización' then
    raise exception 'Regularización no disponible: pendiente verificar actuación del propietario.';
  end if;
  if btrim(coalesce(p_comment,'')) = '' then raise exception 'El comentario de cierre es obligatorio.'; end if;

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
    elsif v_incident.situation='Uso de QR ajeno' then
      if v_vehicle.id is not null and v_state='Activo' then v_allowed:=array_append(v_allowed,'Suspender vehículo');
      elsif v_vehicle.id is not null and v_state='Suspendido' then v_allowed:=array_append(v_allowed,'Mantener suspensión'); end if;
    else
      if v_vehicle.id is not null and v_state='Activo' then v_allowed:=array_append(v_allowed,'Suspender vehículo');
      elsif v_vehicle.id is not null and v_state='Suspendido' then v_allowed:=array_append(v_allowed,'Mantener suspensión'); end if;
    end if;
    v_allowed:=array_append(v_allowed,'Otra');
  elsif v_incident.type='QR no corresponde con matrícula' then
    if v_incident.related_vehicle_id is not null then
      select * into v_qr_vehicle from public.vehicles where id=v_incident.related_vehicle_id for update;
    else
      select * into v_qr_vehicle from public.vehicles
       where community_id=v_incident.community_id
         and normalized_habitual_plate=public.normalize_plate(coalesce(v_incident.authorized_plate,v_incident.related_plate))
       and (select count(*) from public.vehicles v2 where v2.id=v_incident.vehicle_id and v2.community_id=v_incident.community_id)=1 for update;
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
      -- Renovar QR forbidden from resolution - do not add to v_allowed
    end if;
    v_allowed:=array_append(v_allowed,'Datos corregidos');
    v_allowed:=array_append(v_allowed,'Otra');
  elsif v_incident.type='QR no presentado' then
    -- Regularización: QR presentado posteriormente con evidencia válida Y AUTORIZADO
    -- Unificación: exige result = 'AUTORIZADO' (no IS NULL)
    select count(*) into v_qr_evidence_count
    from public.qr_controls qc
    where qc.vehicle_id = v_incident.vehicle_id
      and qc.community_id = v_incident.community_id
      and qc.occurred_at > v_incident.occurred_at
      and qc.result = 'AUTORIZADO';
    if v_qr_evidence_count > 0 then
      v_allowed:=array_append(v_allowed,'Regularización');
    end if;
    -- Dar de baja y Renovar QR NO permitidos desde cierre
    v_allowed:=array_append(v_allowed,'Otra');
  elsif v_incident.type='Matrícula no registrada' then
    -- Regularización: matrícula registrada posteriormente y vehículo autorizado
    if v_incident.vehicle_id is not null then
      -- No usar plate_controls como evidencia de registro posterior
      -- Verificar si el vehículo existe y está activo
      if v_incident.vehicle_id is not null then
        select state, coalesce(qr_state,'') into v_vehicle_state, v_vehicle.qr_state
        from public.vehicles where id = v_incident.vehicle_id;

        if v_vehicle_state = 'Activo' and coalesce(v_vehicle.qr_state,'') <> 'Revocado' then
          v_allowed:=array_append(v_allowed,'Regularización');
        end if;
      end if;
    else
      -- vehicle_id es NULL: intentar coincidencia por matrícula normalizada
      if v_incident.infraction_plate is not null then
        v_normalized_plate := public.normalize_plate(v_incident.infraction_plate);
        if v_normalized_plate is not null then
          -- Primero contar coincidencias para verificar unicidad
          select count(*) into v_vehicle_count
          from public.vehicles v
          where v.community_id = v_incident.community_id
            and (normalize_plate(v.habitual_plate) = v_normalized_plate
                 or normalize_plate(v.temporary_plate) = v_normalized_plate);

          if v_vehicle_count = 1 then
            -- Encontrar el vehículo único coincidente
            select * into v_vehicle_match
            from public.vehicles v
            where v.community_id = v_incident.community_id
              and (normalize_plate(v.habitual_plate) = v_normalized_plate
                   or normalize_plate(v.temporary_plate) = v_normalized_plate);

            select state into v_vehicle_state
            from public.vehicles where id = v_vehicle_match.id;

            if v_vehicle_state = 'Activo' then
              v_allowed:=array_append(v_allowed,'Regularización');
            end if;
          end if;
        end if;
      end if;
    end if;
    -- Dar de baja y Renovar QR NO permitidos desde cierre
    v_allowed:=array_append(v_allowed,'Otra');
  else
    v_allowed:=array_append(v_allowed,'Datos corregidos');
    v_allowed:=array_append(v_allowed,'Otra');
  end if;

  -- No permitir "Dar de baja" ni "Renovar QR" desde la resolución
  v_allowed := array_remove(v_allowed, 'Dar de baja');
  v_allowed := array_remove(v_allowed, 'Renovar QR');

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

revoke all on function public.close_parking_incident(uuid,text,text) from public,anon,authenticated;
grant execute on function public.close_parking_incident(uuid,text,text) to authenticated;

commit;
