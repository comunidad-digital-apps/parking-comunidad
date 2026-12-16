-- REVIEW ONLY. PRE and PRO share the SAME remote Supabase database.
-- Do not apply until explicitly approved and isolated-DB checks pass.
-- Scope: ONLY public.qr_controls and public.plate_controls.
-- No rewrite of incident/followup records, no historic DML in this migration.
begin;

create or replace function private.attribute_root_control_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $root_control_actor$
declare
  v_visible_email text;
  v_functional_users uuid[];
  v_auth_user_id uuid := (select auth.uid());
begin
  if tg_op <> 'INSERT'
     or tg_table_schema <> 'public'
     or tg_table_name not in ('qr_controls', 'plate_controls') then
    raise exception 'Trigger de atribución ROOT instalado fuera de las tablas de control.';
  end if;

  -- Normal CONTROL writes already contain their authentic membership ID.
  -- Never touch imported data, service_role writes, or other sources.
  if new.user_id is not null
     or coalesce(new.metadata->>'source','') <> 'SUPABASE'
     or coalesce(auth.role(),'') <> 'authenticated'
     or not private.is_root() then
    return new;
  end if;

  -- The technical ROOT Auth identity has a different INTERNAL Auth email.
  -- Resolve its VERIFIED visible login email, not the synthetic Auth address.
  select t.login_email into v_visible_email
    from private.technical_root_accounts t
   where t.auth_user_id = v_auth_user_id;

  if nullif(btrim(coalesce(v_visible_email,'')), '') is null then
    raise exception 'ROOT sin correo visible; no se puede atribuir el control.';
  end if;

  -- The controls have a composite membership FK (community_id,user_id).
  -- A ROOT auth UUID has no community_members row; use the single matching
  -- active functional CONTROL profile in THIS SAME community.
  select array_agg(distinct p.user_id) into v_functional_users
    from public.profiles p
    join public.community_members cm
      on cm.user_id = p.user_id
     and cm.community_id = new.community_id
     and cm.state = 'Activo'
     and cm.roles @> array['CONTROL']::text[]
   where lower(btrim(p.email)) = lower(btrim(v_visible_email))
     and p.state = 'Activo'
     and not p.is_root;

  if coalesce(cardinality(v_functional_users),0) <> 1 then
    raise exception 'ROOT sin un único perfil CONTROL activo para esta comunidad; control no registrado.';
  end if;

  new.user_id := v_functional_users[1];
  new.metadata := coalesce(new.metadata,'{}'::jsonb) ||
    jsonb_build_object(
      'actor_role','ROOT',
      'attribution_source','root_visible_login_email',
      'original_auth_actor_id',v_auth_user_id::text
    );

  return new;
end;
$root_control_actor$;

revoke all on function private.attribute_root_control_insert() from public, anon, authenticated;

drop trigger if exists qr_controls_attribute_root_actor on public.qr_controls;
create trigger qr_controls_attribute_root_actor
before insert on public.qr_controls
for each row execute function private.attribute_root_control_insert();

drop trigger if exists plate_controls_attribute_root_actor on public.plate_controls;
create trigger plate_controls_attribute_root_actor
before insert on public.plate_controls
for each row execute function private.attribute_root_control_insert();

commit;
