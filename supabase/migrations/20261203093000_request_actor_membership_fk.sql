begin;

-- Requests use the same membership-safe actor rule as incidents: ROOT has no
-- community_members row, so it must resolve as NULL instead of auth.uid().
create or replace function private.parking_request_actor(p_community_id uuid)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Sesión no autenticada.';
  end if;

  if private.is_root() then
    return null;
  end if;

  if exists (
    select 1
      from public.community_members cm
     where cm.community_id = p_community_id
       and cm.user_id = v_uid
       and cm.state = 'Activo'
  ) then
    return v_uid;
  end if;

  raise exception 'El usuario autenticado no tiene una membresía activa en la comunidad.';
end;
$$;

revoke all on function private.parking_request_actor(uuid) from public, anon, authenticated;

create or replace function public.resolve_parking_request(
  p_request_id uuid, p_decision text, p_notes text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_request public.requests%rowtype;
  v_vehicle public.vehicles%rowtype;
  v_note text := btrim(coalesce(p_notes, ''));
begin
  select * into v_request from public.requests where id = p_request_id for update;
  if not found then raise exception 'Solicitud no encontrada.'; end if;
  if not private.has_community_role(v_request.community_id, array['ADMIN']::text[]) then
    raise exception 'No tienes permisos.';
  end if;
  if v_request.state <> 'Abierta' then raise exception 'La solicitud ya fue resuelta por otro usuario o proceso.'; end if;
  if p_decision not in ('Aprobada','Rechazada') then raise exception 'Resolución no válida.'; end if;

  if p_decision = 'Aprobada' then
    select * into v_vehicle from public.vehicles where id = v_request.vehicle_id for update;
    if not found then raise exception 'Vehículo no encontrado.'; end if;

    if v_request.type = 'REACTIVACION_VEHICULO' then
      if v_vehicle.state not in ('Suspendido','Baja') then
        raise exception 'El vehículo ya no está en un estado compatible con la activación. Actualiza la solicitud antes de continuar.';
      end if;
      perform public.reactivate_vehicle(v_vehicle.id);
      if v_note = '' then
        v_note := case when v_vehicle.type = 'Moto'
          then 'Activación aprobada. La moto queda activa y se controla por matrícula.'
          else 'Activación aprobada. El vehículo queda Desasignado hasta que se le asigne un slot.' end;
      end if;

    elsif v_request.type = 'RENOVACION_QR' then
      if v_vehicle.type = 'Moto' then raise exception 'Las motos no utilizan QR.'; end if;
      if v_vehicle.state <> 'Activo' then raise exception 'El vehículo ya no está activo. No se puede renovar el QR.'; end if;
      if v_vehicle.slot not in (1,2) then raise exception 'El vehículo ya no tiene slot asignado.'; end if;
      if v_vehicle.qr_state <> 'Revocado' then raise exception 'El QR ya no está revocado.'; end if;
      perform public.renew_vehicle_qr(v_vehicle.id);
      if v_note = '' then v_note := 'QR anterior invalidado y nuevo QR generado.'; end if;

    elsif v_request.type = 'PERMANENCIA_PROLONGADA' then
      if v_vehicle.state <> 'Activo' then raise exception 'El vehículo ya no está activo. No se puede aprobar la permanencia.'; end if;
      if v_request.start_date is null or v_request.end_date is null or v_request.end_date < v_request.start_date then
        raise exception 'Las fechas de la solicitud no son válidas.';
      end if;
      if exists (
        select 1 from public.requests r
         where r.id <> v_request.id
           and r.vehicle_id = v_request.vehicle_id
           and r.type = 'PERMANENCIA_PROLONGADA'
           and r.state = 'Aprobada'
           and r.start_date <= v_request.end_date
           and r.end_date >= v_request.start_date
      ) then
        raise exception 'Ya existe otra permanencia aprobada que se solapa con estas fechas.';
      end if;
      if v_note = '' then v_note := 'Permanencia prolongada autorizada para el período solicitado.'; end if;
    end if;
  end if;

  update public.requests
     set state = p_decision,
         resolved_at = now(),
         resolved_by = private.parking_request_actor(v_request.community_id),
         resolution_notes = v_note
   where id = v_request.id
   returning * into v_request;

  return to_jsonb(v_request);
end;
$$;

revoke all on function public.resolve_parking_request(uuid,text,text) from public, anon;
grant execute on function public.resolve_parking_request(uuid,text,text) to authenticated;

create or replace function public.renew_parking_qr(p_vehicle_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_result jsonb;
  v_community uuid;
begin
  select community_id into v_community
    from public.vehicles
   where id = p_vehicle_id;
  if not found then raise exception 'Vehículo no encontrado.'; end if;

  v_result := public.renew_vehicle_qr(p_vehicle_id);

  update public.requests
     set state = 'Aprobada',
         resolved_at = now(),
         resolved_by = private.parking_request_actor(v_community),
         resolution_notes = 'QR renovado por administración.'
   where vehicle_id = p_vehicle_id
     and type = 'RENOVACION_QR'
     and state = 'Abierta';

  return v_result;
end;
$$;

revoke all on function public.renew_parking_qr(uuid) from public, anon;
grant execute on function public.renew_parking_qr(uuid) to authenticated;

create or replace function public.replace_parking_vehicle(
  p_vehicle_id uuid,
  p_habitual_plate text,
  p_type text,
  p_make text default null,
  p_model text default null,
  p_observations text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_result jsonb;
  v_community uuid;
begin
  select community_id into v_community
    from public.vehicles
   where id = p_vehicle_id;
  if not found then raise exception 'Vehículo no encontrado.'; end if;

  v_result := public.replace_vehicle(
    p_vehicle_id,
    p_habitual_plate,
    p_type,
    p_make,
    p_model,
    p_observations
  );

  update public.requests
     set state = 'Rechazada',
         resolved_at = now(),
         resolved_by = private.parking_request_actor(v_community),
         resolution_notes = 'Vehículo reemplazado.'
   where vehicle_id = p_vehicle_id
     and type in ('RENOVACION_QR','REACTIVACION_VEHICULO')
     and state = 'Abierta';

  return v_result;
end;
$$;

revoke all on function public.replace_parking_vehicle(uuid,text,text,text,text,text) from public, anon;
grant execute on function public.replace_parking_vehicle(uuid,text,text,text,text,text) to authenticated;

commit;
