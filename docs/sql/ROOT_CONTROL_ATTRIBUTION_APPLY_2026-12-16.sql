-- MANUAL ONE-TIME SCRIPT, NOT a migration.
-- ONLY public.qr_controls and public.plate_controls; never incidences/followups.
-- PRE and PRO share one remote DB. Require explicit permission, backup, and
-- successful read-only preview. By default THIS SCRIPT ABORTS WITHOUT WRITING.
--
-- To APPLY after review: change v_approved from false to true below.
-- Expected BASELINE counts: 115 QR + 317 plate searches, Dec 1..16 Madrid.
-- The transaction aborts atomically if the actual counts, target, or ROOT
-- visible identity differ. Do not execute if counts have drifted.
begin;
set local lock_timeout = '4s';
set local statement_timeout = '30s';

do $one_time_root_controls$
declare
  v_approved boolean := false;
  v_person_id uuid;
  v_community_id uuid;
  v_root_links integer;
  v_memberships integer;
  v_qr integer;
  v_plate integer;
  v_updated_qr integer;
  v_updated_plate integer;
  v_start timestamptz :=
      timestamp '2026-12-01 00:00:00' at time zone 'Europe/Madrid';
  v_end timestamptz :=
      timestamp '2026-12-17 00:00:00' at time zone 'Europe/Madrid';
begin
  if not v_approved then
    raise exception 'DRY RUN ONLY: no changes made. Review and explicitly approve before APPLY.';
  end if;

  -- Require exactly one active CONTROL account for this email in exactly one
  -- community. Never infer user_id from the technical ROOT auth identifier.
  select count(*),min(cm.community_id::text)::uuid,min(p.user_id::text)::uuid
    into v_memberships,v_community_id,v_person_id
    from public.profiles p
    join public.community_members cm on cm.user_id=p.user_id
   where lower(btrim(p.email))='alanmulloa@gmail.com'
     and p.state='Activo' and not p.is_root
     and cm.state='Activo'
     and cm.roles @> array['CONTROL']::text[];
  if v_memberships <> 1 then
    raise exception 'Se requiere exactamente una membresía CONTROL activa, encontradas %.',v_memberships;
  end if;

  select count(*) into v_root_links
    from private.technical_root_accounts t
    join public.profiles rp on rp.user_id=t.auth_user_id
   where lower(btrim(t.login_email))='alanmulloa@gmail.com'
     and rp.is_root and rp.state='Activo';
  if v_root_links <> 1 then
    raise exception 'Se requiere exactamente una identidad ROOT técnica con el correo confirmado.';
  end if;

  select count(*) into v_qr
  from public.qr_controls q
  where q.community_id=v_community_id and q.user_id is null
    and q.occurred_at>=v_start and q.occurred_at<v_end
    and q.metadata->>'source'='SUPABASE'
    and not (q.metadata ? 'actor_role');

  select count(*) into v_plate
  from public.plate_controls p
  where p.community_id=v_community_id and p.user_id is null
    and p.occurred_at>=v_start and p.occurred_at<v_end
    and p.metadata->>'source'='SUPABASE'
    and not (p.metadata ? 'actor_role');

  if v_qr <> 115 or v_plate <> 317 then
    raise exception 'ABORT: expected 115 QR and 317 plate controls, found % and %.',v_qr,v_plate;
  end if;

  update public.qr_controls q
     set user_id=v_person_id,
         metadata=coalesce(q.metadata,'{}'::jsonb) ||
           jsonb_build_object(
             'actor_role','ROOT',
             'attribution_source','operator_confirmed_historical',
             'original_user_id_was_null',true,
             'attributed_at',now(),
             'attribution_period','2026-12-01/2026-12-16'
           )
   where q.community_id=v_community_id and q.user_id is null
     and q.occurred_at>=v_start and q.occurred_at<v_end
     and q.metadata->>'source'='SUPABASE'
     and not (q.metadata ? 'actor_role');
  get diagnostics v_updated_qr = row_count;

  update public.plate_controls p
     set user_id=v_person_id,
         metadata=coalesce(p.metadata,'{}'::jsonb) ||
           jsonb_build_object(
             'actor_role','ROOT',
             'attribution_source','operator_confirmed_historical',
             'original_user_id_was_null',true,
             'attributed_at',now(),
             'attribution_period','2026-12-01/2026-12-16'
           )
   where p.community_id=v_community_id and p.user_id is null
     and p.occurred_at>=v_start and p.occurred_at<v_end
     and p.metadata->>'source'='SUPABASE'
     and not (p.metadata ? 'actor_role');
  get diagnostics v_updated_plate = row_count;

  if v_updated_qr <> 115 or v_updated_plate <> 317 then
    raise exception 'ABORT after write: unexpected rows (% QR, % plates).',v_updated_qr,v_updated_plate;
  end if;
  raise notice 'Attribution applied: 115 QR, 317 plates; functional user ID: %; community %.',
    v_person_id,v_community_id;
end;
$one_time_root_controls$;

commit;
