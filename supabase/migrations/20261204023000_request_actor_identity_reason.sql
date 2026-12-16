-- Preserve actual requester/resolver for technical ROOT without weakening membership FKs.
-- Only new writes populate actor snapshots; unknown historical authors stay unknown.
-- Shared PRE/PRO database: apply only after explicit approval and backup.
begin;

alter table public.requests
  add column if not exists requested_actor_user_id uuid references public.profiles(user_id) on delete set null,
  add column if not exists resolved_actor_user_id uuid references public.profiles(user_id) on delete set null;

comment on column public.requests.requested_actor_user_id is 'Actual authenticated requester (ROOT included), independent of membership-constrained requested_by';
comment on column public.requests.resolved_actor_user_id is 'Actual authenticated resolver (ROOT included), independent of membership-constrained resolved_by';

create or replace function public.create_parking_request(
  p_vehicle_id uuid,
  p_type text,
  p_reason text default '',
  p_start_date date default null,
  p_end_date date default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_vehicle public.vehicles%rowtype;
  v_request public.requests%rowtype;
  v_is_admin boolean;
  v_reason text := btrim(coalesce(p_reason, ''));
begin
  select * into v_vehicle
    from public.vehicles
   where id = p_vehicle_id;
  if not found then raise exception 'Vehículo no encontrado.'; end if;

  v_is_admin := private.has_community_role(v_vehicle.community_id, array['ADMIN']::text[]);
  if not (v_is_admin or private.owns_vehicle(v_vehicle.id)) then
    raise exception 'No tienes permisos para solicitar acciones sobre este vehículo.';
  end if;

  if p_type not in ('REACTIVACION_VEHICULO','RENOVACION_QR','PERMANENCIA_PROLONGADA') then
    raise exception 'Tipo de solicitud no válido.';
  end if;

  if p_type in ('REACTIVACION_VEHICULO', 'RENOVACION_QR') and v_reason = '' then
    raise exception 'Indica el motivo de la solicitud.';
  end if;

  if p_type = 'REACTIVACION_VEHICULO' and v_vehicle.state not in ('Suspendido','Baja') then
    raise exception 'La activación solo puede solicitarse para un vehículo suspendido o dado de baja.';
  end if;

  if p_type = 'RENOVACION_QR' then
    if v_vehicle.type = 'Moto' then raise exception 'Las motos se controlan por matrícula y no utilizan QR.'; end if;
    if v_vehicle.state <> 'Activo' then raise exception 'La renovación de QR solo puede solicitarse para un vehículo activo.'; end if;
    if v_vehicle.slot not in (1,2) then raise exception 'El vehículo debe tener un slot asignado para renovar el QR.'; end if;
    if v_vehicle.qr_state <> 'Revocado' then raise exception 'Solo se puede solicitar la renovación de un QR revocado.'; end if;
  end if;

  if p_type = 'PERMANENCIA_PROLONGADA' then
    if v_vehicle.state <> 'Activo' then raise exception 'La permanencia prolongada solo puede solicitarse para un vehículo activo.'; end if;
    if p_start_date is null or p_end_date is null then raise exception 'Indica fecha de inicio y fecha de fin prevista.'; end if;
    if p_end_date < p_start_date then raise exception 'La fecha fin no puede ser anterior a la fecha inicio.'; end if;
    if not (
      v_reason = 'Viaje prolongado'
      or v_reason like 'Viaje prolongado · %'
      or v_reason = 'Vehículo inmovilizado'
      or v_reason like 'Vehículo inmovilizado · %'
      or v_reason like 'Otro · %'
    ) then
      raise exception 'Selecciona un motivo válido. Para Otro, el detalle es obligatorio.';
    end if;
    if exists (
      select 1 from public.requests r
       where r.vehicle_id = v_vehicle.id
         and r.type = 'PERMANENCIA_PROLONGADA'
         and r.state = 'Aprobada'
         and r.start_date <= p_end_date
         and r.end_date >= p_start_date
    ) then
      raise exception 'Ya existe una permanencia aprobada que se solapa con esas fechas.';
    end if;
  end if;

  if exists (
    select 1 from public.requests r
     where r.vehicle_id = v_vehicle.id
       and r.type = p_type
       and r.state = 'Abierta'
  ) then
    raise exception 'Ya existe una solicitud abierta de este tipo para el vehículo.';
  end if;

  insert into public.requests (
    community_id, requested_by, requested_actor_user_id, dwelling_id, vehicle_id, type, state, reason,
    origin_vehicle_state, origin_qr_state, origin_vehicle_type, origin_slot,
    origin_plate, start_date, end_date
  ) values (
    v_vehicle.community_id, private.parking_request_actor(v_vehicle.community_id), (select auth.uid()), v_vehicle.dwelling_id, v_vehicle.id,
    p_type, 'Abierta', v_reason, v_vehicle.state,
    case when v_vehicle.type = 'Moto' then 'No aplica' else v_vehicle.qr_state end,
    v_vehicle.type, case when v_vehicle.type = 'Moto' then null else v_vehicle.slot end,
    v_vehicle.habitual_plate,
    case when p_type = 'PERMANENCIA_PROLONGADA' then p_start_date else null end,
    case when p_type = 'PERMANENCIA_PROLONGADA' then p_end_date else null end
  ) returning * into v_request;

  return to_jsonb(v_request);
end;
$$;

revoke all on function public.create_parking_request(uuid,text,text,date,date) from public, anon;
grant execute on function public.create_parking_request(uuid,text,text,date,date) to authenticated;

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
         resolved_actor_user_id = (select auth.uid()),
         resolution_notes = v_note
   where id = v_request.id
   returning * into v_request;

  return to_jsonb(v_request);
end;
$$;

revoke all on function public.resolve_parking_request(uuid,text,text) from public, anon;
grant execute on function public.resolve_parking_request(uuid,text,text) to authenticated;

commit;
