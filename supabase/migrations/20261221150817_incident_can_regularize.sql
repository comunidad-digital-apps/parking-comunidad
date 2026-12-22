-- F10: RPC para verificar si una incidencia puede regularizarse
-- Esta RPC es usada por el frontend para decidir mostrar la opción "Regularización"
-- Autorización: ADMIN/ROOT sobre la comunidad de la incidencia
create or replace function public.incident_can_regularize(p_incident_ids uuid[])
returns table (
  incident_id uuid,
  can_regularize boolean,
  reason text
)
language plpgsql
stable
security invoker
set search_path as ''
as $$
declare
  v_incident public.incidents%rowtype;
  v_vehicle public.vehicles%rowtype;
  v_qr_count integer;
  v_vehicle_count integer;
  v_vehicle_state text;
  v_normalized_plate text;
  v_vehicle_match public.vehicles%rowtype;
begin
  for v_incident in select * from public.incidents where id = any(p_incident_ids) loop
    can_regularize := false;
    reason := '';

    -- F06.2 conservative gate: evidence in the existing query is insufficient
    -- to attribute the operation to the owner; never advertise this action.
    incident_id := v_incident.id;
    reason := 'Pendiente de verificar una regularización efectuada por el propietario';
    return next;
    continue;

    -- Verificar que la incidencia no esté cerrada o absorbida
    if v_incident.state <> 'Abierta' and v_incident.state <> 'Pendiente' then
      reason := 'Incidencia no está abierta para regularización';
      incident_id := v_incident.id;
      return next;
      continue;
    end if;

    -- Verificar tipo de incidencia
    if v_incident.type = 'QR no presentado' then
      -- Para QR no presentado: verificar escaneo QR posterior, mismo vehículo, AUTORIZADO
      select count(*) into v_qr_count
      from public.qr_controls qc
      where qc.vehicle_id = v_incident.vehicle_id
        and qc.community_id = v_incident.community_id
        and qc.occurred_at > v_incident.occurred_at
        and qc.result = 'AUTORIZADO';

      if v_qr_count > 0 then
        can_regularize := true;
        reason := 'QR presentado posteriormente con autorización';
      else
        reason := 'No existe escaneo QR autorizado posterior a la incidencia';
      end if;

    elsif v_incident.type = 'Matrícula no registrada' then
      -- Para Matrícula no registrada: verificar vehículo activo (regularización posterior)
      if v_incident.vehicle_id is not null then
        -- No usar plate_controls como evidencia de registro posterior
        -- Verificar si el vehículo existe y está activo directamente
        select state, coalesce(qr_state,'') into v_vehicle_state, v_vehicle.qr_state
        from public.vehicles where id = v_incident.vehicle_id;

        if v_vehicle_state = 'Activo' and coalesce(v_vehicle.qr_state,'') <> 'Revocado' then
          can_regularize := true;
          reason := 'Matrícula registrada posteriormente y vehículo activo';
        else
          if v_vehicle_state is null then
            reason := 'Vehículo no encontrado';
          elsif v_vehicle_state <> 'Activo' then
            reason := 'Vehículo no está autorizado actualmente';
          else
            reason := 'QR del vehículo está revocado';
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

              select state, coalesce(qr_state,'') into v_vehicle_state, v_vehicle.qr_state
              from public.vehicles where id = v_vehicle_match.id;

              if v_vehicle_state = 'Activo' and coalesce(v_vehicle.qr_state,'') <> 'Revocado' then
                can_regularize := true;
                reason := 'Matrícula registrada posteriormente y vehículo autorizado por coincidencia';
              else
                reason := 'Vehículo no está autorizado actualmente o QR revocado';
              end if;
            else
              reason := 'Coincidencia ambigua o no se encontró vehículo único';
            end if;
          else
            reason := 'No se pudo normalizar la matrícula';
          end if;
        else
          reason := 'No hay matrícula en la incidencia para buscar coincidencia';
        end if;
      end if;
    else
      reason := 'Tipo de incidencia no elegible para regularización';
    end if;

    incident_id := v_incident.id;
    return next;
  end loop;
end;
$$;

revoke all on function public.incident_can_regularize(uuid[]) from public, anon;
grant execute on function public.incident_can_regularize(uuid[]) to authenticated;
