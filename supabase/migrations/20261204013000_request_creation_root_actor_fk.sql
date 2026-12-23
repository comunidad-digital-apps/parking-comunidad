-- Fix the ROOT request-creation membership FK without changing the existing
-- authorization, vehicle-state, duplicate-request, or request-type contracts.
-- Depends on 20261203093000_request_actor_membership_fk.sql.
-- Shared PRE/PRO Supabase database: DO NOT APPLY without explicit approval.
begin;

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
    community_id, requested_by, dwelling_id, vehicle_id, type, state, reason,
    origin_vehicle_state, origin_qr_state, origin_vehicle_type, origin_slot,
    origin_plate, start_date, end_date
  ) values (
    v_vehicle.community_id, private.parking_request_actor(v_vehicle.community_id), v_vehicle.dwelling_id, v_vehicle.id,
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

commit;
