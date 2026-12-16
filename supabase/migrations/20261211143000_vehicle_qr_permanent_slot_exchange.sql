-- Contrato: Desasignado conserva QR; Suspendido/Baja revocan.
-- Candidato PRE: no aplicar sin autorizacion de migracion compartida.
begin;

-- La migracion 20261028010300 creo una segunda normalizacion BEFORE
-- (`vehicles_normalize_state_fields`) que se ejecuta DESPUES de
-- trg_vehicle_authorization_rules y borra el QR de Desasignados.
-- Unificar el contrato en el trigger vigente para evitar reglas opuestas.
drop trigger if exists vehicles_normalize_state_fields on public.vehicles;

create or replace function public.apply_vehicle_authorization_rules()
returns trigger language plpgsql
set search_path = public, private, pg_temp
as $$
begin
  -- Un token revocado no puede rehabilitarse por simple edición del estado.
  -- La renovación debe usar token distinto y su RPC administrativa.
  if tg_op = 'UPDATE'
     and old.qr_state = 'Revocado'
     and new.qr_state = 'Activo'
     and new.qr_token is not distinct from old.qr_token then
    raise exception 'QR revocado: requiere emitir un token nuevo.';
  end if;
  if new.type = 'Moto' then
    new.slot := null;
    new.qr_token := null;
    new.qr_state := null;
    return new;
  end if;
  -- Suspender o dar de baja revoca el QR irreversible.
  if new.state in ('Suspendido', 'Baja') then
    new.slot := null;
    new.qr_token := null;
    new.qr_state := 'Revocado';
    return new;
  end if;
  -- Un desasignado tiene QR identificativo pero no autorizacion de estacionamiento.
  if new.state = 'Desasignado' or (new.state = 'Activo' and (new.slot is null or new.slot not in (1, 2))) then
    new.state := 'Desasignado';
    new.slot := null;
    if new.qr_state is distinct from 'Revocado' then
      if nullif(btrim(new.qr_token), '') is null then
        new.qr_token := gen_random_uuid()::text;
      end if;
      new.qr_state := 'Activo';
    end if;
    return new;
  end if;
  if new.state = 'Activo' and new.qr_state is distinct from 'Revocado' then
    if nullif(btrim(new.qr_token), '') is null then
      new.qr_token := gen_random_uuid()::text;
    end if;
    new.qr_state := 'Activo';
  end if;
  return new;
end;
$$;

create or replace function public.assign_vehicle_slot(
  p_vehicle_id uuid,
  p_slot integer,
  p_confirm_replace boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_target public.vehicles%rowtype;
  v_occupied public.vehicles%rowtype;
  v_has_occupied boolean := false;
  v_was_unassigned boolean := false;
  v_message text;
begin
  select *
    into v_target
    from public.vehicles
   where id = p_vehicle_id
   for update;

  if not found then
    raise exception 'Vehículo no encontrado.';
  end if;

  if not (
    private.has_community_role(
      v_target.community_id,
      array['ADMIN']::text[]
    )
    or private.owns_vehicle(v_target.id)
  ) then
    raise exception 'No tienes permisos para modificar este vehículo.';
  end if;

  if v_target.state not in ('Activo', 'Desasignado') then
    raise exception
      'Solo se puede asignar slot a un vehículo activo o desasignado.';
  end if;

  if v_target.type = 'Moto' then
    raise exception 'Las motos no ocupan slot.';
  end if;

  if v_target.qr_state = 'Revocado' then
    raise exception 'QR revocado: solicita renovacion antes de asignar plaza.';
  end if;
  if p_slot not in (1, 2) then
    raise exception 'Selecciona Slot 1 o Slot 2.';
  end if;

  if not exists (
    select 1
      from public.dwellings d
     where d.id = v_target.dwelling_id
       and d.state = 'Activo'
  ) then
    raise exception
      'La vivienda debe estar activa para asignar un slot.';
  end if;

  if v_target.slot = p_slot
     and v_target.state = 'Activo' then
    return jsonb_build_object(
      'vehicle', to_jsonb(v_target),
      'released', null,
      'message',
      'El vehículo ya tiene asignado el Slot ' || p_slot || '.'
    );
  end if;

  select *
    into v_occupied
    from public.vehicles
   where community_id = v_target.community_id
     and dwelling_id = v_target.dwelling_id
     and id <> v_target.id
     and state = 'Activo'
     and type <> 'Moto'
     and slot = p_slot
   limit 1
   for update;

  v_has_occupied := found;

  if v_has_occupied and not p_confirm_replace then
    raise exception
      'El Slot % está asignado a %. Confirma la liberación para continuar.',
      p_slot,
      v_occupied.habitual_plate;
  end if;

  v_was_unassigned :=
    v_target.state = 'Desasignado'
    or v_target.slot is null;

  if v_has_occupied then
    update public.vehicles
       set state = 'Desasignado',
           slot = null
     where id = v_occupied.id
     returning * into v_occupied;
  end if;

  update public.vehicles
     set state = 'Activo',
         slot = p_slot
   where id = v_target.id
   returning * into v_target;

  if v_has_occupied then
    v_message :=
      'Slot ' || p_slot ||
      ' reasignado desde ' ||
      v_occupied.habitual_plate ||
      ' a ' ||
      v_target.habitual_plate ||
      '.';

    if v_was_unassigned then
      v_message := v_message ||
        ' Se conserva el QR original del vehículo asignado.';
    else
      v_message := v_message ||
        ' Se conserva el QR propio del vehículo asignado.';
    end if;
  else
    v_message :=
      'Slot ' || p_slot ||
      ' asignado a ' ||
      v_target.habitual_plate ||
      '.';

    if v_was_unassigned then
      v_message := v_message ||
        ' Se conserva su QR original.';
    end if;
  end if;

  return jsonb_build_object(
    'vehicle', to_jsonb(v_target),
    'released',
      case
        when v_has_occupied then to_jsonb(v_occupied)
        else null
      end,
    'message', v_message
  );
end;
$$;

create or replace function public.release_vehicle_slot(
  p_vehicle_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_vehicle public.vehicles%rowtype;
begin
  select *
    into v_vehicle
    from public.vehicles
   where id = p_vehicle_id
   for update;

  if not found then
    raise exception 'Vehículo no encontrado.';
  end if;

  if not (
    private.has_community_role(
      v_vehicle.community_id,
      array['ADMIN']::text[]
    )
    or private.owns_vehicle(v_vehicle.id)
  ) then
    raise exception 'No tienes permisos para modificar este vehículo.';
  end if;

  if v_vehicle.type = 'Moto'
     or v_vehicle.slot is null then
    return jsonb_build_object(
      'vehicle', to_jsonb(v_vehicle),
      'message', 'El vehículo no tiene slot asignado.'
    );
  end if;

  update public.vehicles
     set state = 'Desasignado',
         slot = null
   where id = p_vehicle_id
   returning * into v_vehicle;

  return jsonb_build_object(
    'vehicle', to_jsonb(v_vehicle),
    'message', 'Slot liberado. El QR propio se conserva.'
  );
end;
$$;

create or replace function public.reactivate_vehicle(
  p_vehicle_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_vehicle public.vehicles%rowtype;
begin
  select *
    into v_vehicle
    from public.vehicles
   where id = p_vehicle_id
   for update;

  if not found then
    raise exception 'Vehículo no encontrado.';
  end if;

  if not private.has_community_role(
    v_vehicle.community_id,
    array['ADMIN']::text[]
  ) then
    raise exception
      'No tienes permisos para reactivar este vehículo.';
  end if;

  if v_vehicle.state not in ('Suspendido', 'Baja') then
    raise exception
      'El vehículo ya no está en un estado compatible con la activación.';
  end if;

  perform set_config(
    'app.allow_vehicle_reactivation',
    '1',
    true
  );

  update public.vehicles
     set state =
       case
         when v_vehicle.type = 'Moto'
           then 'Activo'
         else 'Desasignado'
       end,
       slot = null,
       qr_token = null,
       qr_state = null
   where id = p_vehicle_id
   returning * into v_vehicle;

  return jsonb_build_object(
    'ok', true,
    'vehicle', to_jsonb(v_vehicle),
    'message',
      case
        when v_vehicle.type = 'Moto'
          then 'Activación aprobada. La moto queda activa y se controla por matrícula.'
        else
          'Activación aprobada. El vehículo queda Desasignado con QR nuevo, sin autorización de estacionamiento.'
      end
  );
end;
$$;

create or replace function public.replace_vehicle(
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
  v_old public.vehicles%rowtype;
  v_new public.vehicles%rowtype;

  v_normalized_plate text;
  v_new_id uuid := gen_random_uuid();

  v_slot integer;
  v_qr_token text;
  v_qr_state text;
  v_state text;

  v_keep_authorization boolean := false;
begin
  select *
    into v_old
    from public.vehicles
   where id = p_vehicle_id
   for update;

  if not found then
    raise exception 'Vehículo a reemplazar no encontrado.';
  end if;

  if not (
    private.has_community_role(
      v_old.community_id,
      array['ADMIN']::text[]
    )
    or private.owns_vehicle(v_old.id)
  ) then
    raise exception
      'No tienes permisos para reemplazar este vehículo.';
  end if;

  if v_old.state <> 'Activo' then
    raise exception
      'Solo se puede reemplazar un vehículo activo.';
  end if;
  if v_old.qr_state = 'Revocado'
     and not private.has_community_role(v_old.community_id, array['ADMIN']::text[]) then
    raise exception 'QR revocado: solicita autorizacion administrativa antes de reemplazar.';
  end if;

  if p_type not in (
    'Particular',
    'Empresa',
    'Alquiler',
    'Moto',
    'Otro'
  ) then
    raise exception 'Tipo de vehículo no válido.';
  end if;

  v_normalized_plate :=
    regexp_replace(
      upper(coalesce(p_habitual_plate, '')),
      '[^A-Z0-9]',
      '',
      'g'
    );

  if v_normalized_plate = '' then
    raise exception
      'La matrícula del nuevo vehículo es obligatoria.';
  end if;

  if v_normalized_plate =
     v_old.normalized_habitual_plate then
    raise exception
      'La matrícula nueva coincide con la actual. Si es el mismo vehículo, utiliza Editar en lugar de Reemplazar.';
  end if;

  if exists (
    select 1
      from public.vehicles v
     where v.community_id = v_old.community_id
       and v.id <> v_old.id
       and v.normalized_habitual_plate =
           v_normalized_plate
  ) then
    raise exception
      'La matrícula del nuevo vehículo ya está registrada en otro vehículo.';
  end if;

  v_keep_authorization :=
    p_type <> 'Moto'
    and v_old.type <> 'Moto'
    and v_old.slot in (1, 2);

  if p_type = 'Moto' then

    v_state := 'Activo';
    v_slot := null;
    v_qr_token := null;
    v_qr_state := null;

  elsif v_keep_authorization then

    v_state := 'Activo';
    v_slot := v_old.slot;

    -- Nunca transferir la identidad QR del coche antiguo al nuevo.
    v_qr_token := gen_random_uuid()::text;
    v_qr_state := 'Activo';

  else

    select candidate.slot
      into v_slot
      from (
        values (1), (2)
      ) as candidate(slot)
     where not exists (
       select 1
         from public.vehicles v
        where v.dwelling_id = v_old.dwelling_id
          and v.id <> v_old.id
          and v.state = 'Activo'
          and v.type <> 'Moto'
          and v.slot = candidate.slot
     )
     order by candidate.slot
     limit 1;

    if v_slot is null then
      v_state := 'Desasignado';
      v_qr_token := gen_random_uuid()::text;
      v_qr_state := 'Activo';
    else
      v_state := 'Activo';
      v_qr_token := gen_random_uuid()::text;
      v_qr_state := 'Activo';
    end if;

  end if;

  update public.vehicles
     set state = 'Baja',
         slot = null,
         qr_token = null,
         qr_state = null
   where id = v_old.id;

  insert into public.vehicles (
    id,
    community_id,
    dwelling_id,
    slot,
    habitual_plate,
    make,
    model,
    type,
    state,
    qr_token,
    qr_state,
    observations
  )
  values (
    v_new_id,
    v_old.community_id,
    v_old.dwelling_id,
    v_slot,
    upper(btrim(p_habitual_plate)),

    -- Marca/Modelo son NOT NULL:
    coalesce(btrim(p_make), ''),
    coalesce(btrim(p_model), ''),

    p_type,
    v_state,
    v_qr_token,
    v_qr_state,

    coalesce(btrim(p_observations), '')
  )
  returning * into v_new;

  return jsonb_build_object(
    'ok', true,
    'oldVehicleId', v_old.id,
    'newVehicleId', v_new.id,
    'keptSlot', v_keep_authorization,
    'newState', v_new.state,
    'newSlot', v_new.slot
  );
end;
$$;

-- Los Desasignados legados sin QR obtienen un identificador nuevo.
-- Un QR manualmente revocado nunca se reanima con este backfill.
update public.vehicles
   set qr_token = gen_random_uuid()::text,
       qr_state = 'Activo'
 where type <> 'Moto'
   and state = 'Desasignado'
   and qr_state is distinct from 'Revocado'
   and (qr_token is null or btrim(qr_token) = '' or qr_state is null);

commit;
