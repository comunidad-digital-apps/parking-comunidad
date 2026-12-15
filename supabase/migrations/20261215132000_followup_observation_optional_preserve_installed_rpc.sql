-- Follow-up observations are OPTIONAL; a photo remains mandatory.
-- PRE and PRO share Supabase: this file is REVIEW ONLY until deployment is
-- explicitly approved. Do not run `db push` after merging its PR.
--
-- Context: 20261203223000 made observations optional, but the newer
-- 20261210204000 ROOT maintenance migration recreated this RPC with the old
-- mandatory-observation guard. The remote read-only preflight on 15/12 showed:
-- security_definer=true, observation_required=true, photo_required=true,
-- absorbed-incident protection=true.
--
-- Fail closed on drift. Patch the installed definition rather than replaying
-- either earlier function body: keep ROOT/absorbed-case protections, permissions,
-- creation of related incidents, priority increments and audit integrations.
do $followup_optional_patch$
declare
  v_oid oid := to_regprocedure('public.save_parking_incident_followup(uuid,jsonb,text,text)');
  v_definition text;
  v_modified text;
  v_is_security_definer boolean;
  v_guard text := $guard$if btrim(coalesce(p_observation,''))='' then raise exception 'La observación del seguimiento es obligatoria.'; end if;$guard$;
  v_occurrences integer;
begin
  if v_oid is null then
    raise exception 'Follow-up RPC signature not found. No changes were made.';
  end if;

  select pg_get_functiondef(p.oid), p.prosecdef
    into v_definition, v_is_security_definer
  from pg_proc p where p.oid = v_oid;

  if not coalesce(v_is_security_definer, false) then
    raise exception 'Follow-up RPC is no longer SECURITY DEFINER. No changes were made.';
  end if;

  -- Identify the currently installed protected function, not an earlier copy.
  if position('La fotografía del seguimiento es obligatoria.' in v_definition) = 0
     or position('La incidencia ya no está abierta o fue absorbida por otro expediente.' in v_definition) = 0
     or position('preview_parking_incident_followup' in v_definition) = 0
     or position('pg_advisory_xact_lock' in v_definition) = 0
     or position('private.parking_incident_actor' in v_definition) = 0
  then
    raise exception 'Follow-up RPC differs from required protected version. No changes were made.';
  end if;

  if not has_function_privilege('authenticated', v_oid, 'EXECUTE')
     or has_function_privilege('anon', v_oid, 'EXECUTE')
  then
    raise exception 'Unexpected RPC EXECUTE privileges. No changes were made.';
  end if;

  v_occurrences :=
    (length(v_definition) - length(replace(v_definition, v_guard, '')))
      / length(v_guard);

  if v_occurrences = 1 then
    v_modified := replace(v_definition, v_guard, '');
    -- CREATE OR REPLACE preserves the current function OID, owner and grants.
    execute v_modified;
  elsif v_occurrences = 0
    and position('La observación del seguimiento es obligatoria.' in v_definition) = 0
  then
    -- Idempotency: a compatible version was already patched.
    raise notice 'Follow-up observation guard already absent; no rewrite needed.';
  else
    raise exception 'Unexpected observation guard text or duplicates; inspect RPC before modifying.';
  end if;

  -- Verification is part of the same transaction. On failure it rolls back.
  select pg_get_functiondef(v_oid) into v_modified;
  if position('La observación del seguimiento es obligatoria.' in v_modified) <> 0
     or position('La fotografía del seguimiento es obligatoria.' in v_modified) = 0
     or position('La incidencia ya no está abierta o fue absorbida por otro expediente.' in v_modified) = 0
     or not (select prosecdef from pg_proc where oid = v_oid)
     or not has_function_privilege('authenticated', v_oid, 'EXECUTE')
     or has_function_privilege('anon', v_oid, 'EXECUTE')
  then
    raise exception 'Follow-up contract verification failed; function replacement rolled back.';
  end if;
end;
$followup_optional_patch$;
