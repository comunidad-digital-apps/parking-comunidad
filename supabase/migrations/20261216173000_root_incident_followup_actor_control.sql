-- ROOT functional attribution for newly created parking incidents/follow-ups.
-- The operator already installed this function directly on the shared remote
-- Supabase database on 2026-12-16. Versioning ONLY: no historical UPDATE.
-- PRE and PRO point to the same remote database: do not automatically db push.
begin;

create or replace function private.parking_incident_actor(p_community_id uuid)
returns uuid
language plpgsql
stable
security definer
set search_path to ''
as $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_control_uid uuid;
  v_matches integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Sesión no autenticada.';
  END IF;

  IF p_community_id IS NULL THEN
    RAISE EXCEPTION 'Comunidad no especificada.';
  END IF;

  -- Resolve the matching functional CONTROL user; keep ROOT Auth separate.
  IF private.is_root() THEN
    SELECT
      count(*),
      min(p.user_id::text)::uuid
    INTO
      v_matches,
      v_control_uid
    FROM private.technical_root_accounts t
    JOIN public.profiles p
      ON lower(btrim(p.email)) =
         lower(btrim(t.login_email))
     AND p.is_root = false
    JOIN public.community_members cm
      ON cm.user_id = p.user_id
     AND cm.community_id = p_community_id
     AND cm.state = 'Activo'
    WHERE t.auth_user_id = v_uid
      AND 'CONTROL' = ANY(cm.roles::text[]);

    IF v_matches <> 1
       OR v_control_uid IS NULL THEN
      RAISE EXCEPTION
        'ROOT no tiene un perfil CONTROL único y activo en esta comunidad.';
    END IF;

    RETURN v_control_uid;
  END IF;

  -- For non-ROOT sessions retain the previous membership check and actor ID.
  IF EXISTS (
    SELECT 1
    FROM public.community_members cm
    WHERE cm.community_id = p_community_id
      AND cm.user_id = v_uid
      AND cm.state = 'Activo'
  ) THEN
    RETURN v_uid;
  END IF;

  RAISE EXCEPTION
    'El usuario autenticado no tiene una membresía activa en la comunidad.';
END;
$function$;

-- The existing private helper is not a public-facing RPC.
revoke all on function private.parking_incident_actor(uuid) from public, anon, authenticated;

commit;
