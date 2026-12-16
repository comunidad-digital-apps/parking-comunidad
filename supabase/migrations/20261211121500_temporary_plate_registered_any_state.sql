-- Restricción prospectiva de matrícula temporal: vehículo habitual registrado,
-- con independencia de estado (Activo/Desasignado/Suspendido/Baja).
-- No altera filas históricas ni añade triggers de correo.
-- La validación sigue comprobando fechas, solapamientos, vehículo activo y comunidad.
-- No ejecutar remotamente hasta revisar migraciones pendientes y autorizar apply.

create or replace function public.validate_temporary_period()
returns trigger
language plpgsql
set search_path = public, private, pg_temp
as $$
declare
  v_vehicle public.vehicles%rowtype;
begin
  if tg_op = 'UPDATE'
     and old.vehicle_id is distinct from new.vehicle_id then
    raise exception 'Período no válido.';
  end if;

  -- Un período anulado puede actualizarse para su anulación
  -- aunque el vehículo ya no esté activo.
  if new.state = 'Anulado' then
    return new;
  end if;

  select *
    into v_vehicle
    from public.vehicles
   where id = new.vehicle_id;

  if not found then
    raise exception 'Vehículo no encontrado.';
  end if;

  new.community_id := v_vehicle.community_id;

  new.temporary_plate := upper(btrim(coalesce(new.temporary_plate, '')));

  new.normalized_temporary_plate :=
    regexp_replace(
      upper(coalesce(new.temporary_plate, '')),
      '[^A-Z0-9]',
      '',
      'g'
    );

  if new.normalized_temporary_plate = '' then
    raise exception 'Completa la matrícula temporal.';
  end if;

  if new.starts_at is null or new.ends_at is null then
    raise exception 'Completa matrícula temporal, desde y hasta.';
  end if;

  if new.ends_at < new.starts_at then
    raise exception 'La fecha hasta no puede ser anterior a la fecha desde.';
  end if;

  -- Crear / editar / prorrogar únicamente con vehículo activo.
  if v_vehicle.state <> 'Activo' then
    raise exception
      'Solo se pueden crear o modificar períodos mientras el vehículo está activo.';
  end if;

  -- Temporal distinta a la habitual del propio vehículo.
  if new.normalized_temporary_plate =
     v_vehicle.normalized_habitual_plate then
    raise exception
      'La matrícula temporal debe ser distinta de la habitual.';
  end if;

  -- No solapar períodos del mismo vehículo.
  if exists (
    select 1
      from public.temporary_periods tp
     where tp.id <> coalesce(new.id, gen_random_uuid())
       and tp.vehicle_id = new.vehicle_id
       and tp.state <> 'Anulado'
       and daterange(tp.starts_at, tp.ends_at, '[]')
           && daterange(new.starts_at, new.ends_at, '[]')
  ) then
    raise exception
      'Este período se solapa con otro período temporal del mismo vehículo.';
  end if;

  -- Una matrícula habitual registrada reserva su identidad en la comunidad,
  -- incluso si el vehículo está desasignado, suspendido o de baja.
  if exists (
    select 1
      from public.vehicles v
     where v.community_id = new.community_id
       and v.id <> new.vehicle_id
       and v.normalized_habitual_plate =
           new.normalized_temporary_plate
  ) then
    raise exception
      'La matrícula temporal coincide con un vehículo ya registrado en esta comunidad, independientemente de su estado.';
  end if;

  -- Una misma matrícula temporal no puede estar simultáneamente
  -- asignada a dos períodos coincidentes.
  if exists (
    select 1
      from public.temporary_periods tp
     where tp.id <> coalesce(new.id, gen_random_uuid())
       and tp.community_id = new.community_id
       and tp.state <> 'Anulado'
       and tp.normalized_temporary_plate =
           new.normalized_temporary_plate
       and daterange(tp.starts_at, tp.ends_at, '[]')
           && daterange(new.starts_at, new.ends_at, '[]')
  ) then
    raise exception
      'La matrícula temporal ya está asignada en un período coincidente.';
  end if;

  return new;
end;
$$;
