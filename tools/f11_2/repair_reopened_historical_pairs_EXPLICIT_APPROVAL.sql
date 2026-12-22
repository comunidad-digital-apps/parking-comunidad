-- F11.2: exactly three pre-reviewed historic pairs, shared PRE/PRO Supabase.
-- The primary incident is now Abierta yet retains its original closed_at and frozen points.
-- No new closure, PDF, dispatch, or compliance deduction is generated.
-- DO NOT use private.parking_repair_mixed_absorption: it requires primary Cerrada.
-- REVIEW REQUIRED. This file must not run with the default approval value.
-- To approve after review of the read-only preview and the code, deliberately set
-- v_approval below to: 'APPROVE_F11_2_EXACT_THREE_20261222'
-- One all-or-nothing transaction, with row locks and exact IDs.
begin;
do $f11_repair$
declare
  v_approval text := 'NOT_APPROVED';
  v_reason text := 'F11.2: deshacer absorción física de episodio abierto y conservar cierre histórico';
  e record;
  p public.incidents%rowtype;
  s public.incidents%rowtype;
  f public.incident_followups%rowtype;
  fo public.file_objects%rowtype;
  v_link_id uuid;
  v_attempts integer;
  v_restored integer;
  v_count integer := 0;
begin
  if v_approval <> 'APPROVE_F11_2_EXACT_THREE_20261222' then
    raise exception 'Reparación NO AUTORIZADA. Verificar plan y cambiar valor de aprobación de forma explícita.';
  end if;
  if to_regclass('private.parking_incident_dossier_links') is null then
    raise exception 'F11.2 no instalada';
  end if;
  for e in
    select * from (values
  ('3265NKS','82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,'130e67b0-a47f-4c77-b08e-7841479d2d82'::uuid,'ee21cb0a-caa1-49b2-b882-2a245bf55676'::uuid,'4c9dcae6-00fc-47b9-b109-5fade7035c90'::uuid,'2026-12-16 19:19:28.751815+00'::timestamptz,0,'0068edd8-0a83-4579-a9c1-1a3e099c8512/pending/ae37749d-fca9-4f3e-b991-cab95631f496.jpg'),
  ('7008MSC','2014a6da-6004-4356-ae14-49387033ef93'::uuid,'d2c36dd8-b677-456a-9bd3-d2878ea2e552'::uuid,'8fc0d673-4543-41f4-83d5-4b900bc47d03'::uuid,'ae8dd1ca-b7ec-4d4b-8ac6-d07929dd25da'::uuid,'2026-12-19 23:06:34.53017+00'::timestamptz,7,'0068edd8-0a83-4579-a9c1-1a3e099c8512/pending/b34b3f59-b91d-4f44-947a-ca28d544146c.jpg'),
  ('84MSTL','e4a07773-41f3-4c97-98bf-685db20057cf'::uuid,'1e8299e8-1d10-4fa4-9dd2-7c137cab87e5'::uuid,'d8391d64-e059-4835-8a44-63b077cace76'::uuid,'2233c57a-db54-4803-a136-2399d864fefd'::uuid,'2026-12-19 23:06:34.53017+00'::timestamptz,7,'0068edd8-0a83-4579-a9c1-1a3e099c8512/pending/414f06c6-bb67-4043-86fe-f7c41a494525.jpg')
    ) x(plate,primary_id,secondary_id,synthetic_id,file_id,closed_at,points,object_path)
    order by primary_id
  loop
    -- Fixed order prevents inter-case lock inversions; no row is shared across pairs.
    perform pg_advisory_xact_lock(hashtextextended(least(e.primary_id::text,e.secondary_id::text),0));
    perform pg_advisory_xact_lock(hashtextextended(greatest(e.primary_id::text,e.secondary_id::text),0));
    select * into p from public.incidents where id=e.primary_id for update;
    select * into s from public.incidents where id=e.secondary_id for update;
    if p.id is null or s.id is null or p.community_id is distinct from s.community_id
       or p.state <> 'Abierta' or s.state <> 'Abierta'
       or p.closed_at is distinct from e.closed_at
       or p.compliance_deduction is distinct from e.points
       or s.closed_at is not null
       or s.merged_into_incident_id is distinct from e.primary_id
       or s.merged_followup_id is distinct from e.synthetic_id then
      raise exception 'F11.2 pareja %: estados, fechas, puntos o absorción divergentes',e.plate;
    end if;
    if public.normalize_plate(coalesce(p.infraction_plate,p.observed_plate))
       is distinct from public.normalize_plate(coalesce(s.infraction_plate,s.observed_plate))
       or coalesce(public.normalize_plate(coalesce(p.infraction_plate,p.observed_plate)),'')='' then
      raise exception 'F11.2 pareja %: matrícula no coincide',e.plate;
    end if;
    if exists (select 1 from public.incidents i where i.merged_into_incident_id=e.secondary_id)
       or exists (select 1 from private.parking_incident_dossier_links l
         where l.secondary_id in (e.primary_id,e.secondary_id))
       or exists (select 1 from public.incident_followups x where x.incident_id=e.secondary_id
         or (x.incident_id=e.primary_id and x.relation_key like 'ROOT_MERGE:'||e.secondary_id::text||':%'))
       or (select count(*) from public.incident_followups x
           where x.incident_id=e.primary_id and x.relation_key='ROOT_MERGE:'||e.secondary_id::text)<>1 then
       raise exception 'F11.2 pareja %: relaciones previas o trazas ambiguas',e.plate;
    end if;
    select * into f from public.incident_followups
      where id=e.synthetic_id and incident_id=e.primary_id
      and relation_key='ROOT_MERGE:'||e.secondary_id::text
      and root_merge_retracted_at is null for update;
    select * into fo from public.file_objects
      where id=e.file_id and followup_id=e.synthetic_id for update;
    if f.id is null or fo.id is null
       or fo.incident_id is not null or fo.bucket_id<>'parking-private'
       or fo.object_path<>e.object_path
       or fo.metadata->>'root_merge_from_incident_id' is distinct from e.secondary_id::text
       or fo.metadata->>'root_merge_into_incident_id' is distinct from e.primary_id::text
       or fo.metadata->>'root_merge_evidence_kind'<>'absorbed-original'
       or fo.metadata->>'f11_2_repaired_at' is not null
       or (select count(*) from public.file_objects x where x.followup_id=e.synthetic_id)<>1 then
      raise exception 'F11.2 pareja %: traza o evidencia divergente',e.plate;
    end if;
    -- The evidence physical storage object remains unchanged.
    update public.file_objects
       set incident_id=e.secondary_id, followup_id=null,
           metadata=coalesce(metadata,'{}'::jsonb)||jsonb_build_object(
             'f11_2_repaired_at',now(),'f11_2_repair_reason',v_reason)
     where id=e.file_id and followup_id=e.synthetic_id;
    get diagnostics v_restored=row_count;
    if v_restored<>1 then raise exception 'F11.2 pareja %: evidencia no restaurada',e.plate; end if;
    update public.incident_followups set root_merge_retracted_at=now()
      where id=e.synthetic_id and root_merge_retracted_at is null;
    get diagnostics v_restored=row_count;
    if v_restored<>1 then raise exception 'F11.2 pareja %: traza no retractada',e.plate; end if;
    update public.incidents set
       merged_into_incident_id=null,merged_at=null,merged_by=null,
       merge_reason=null,merged_followup_id=null,updated_at=now()
      where id=e.secondary_id;
    get diagnostics v_restored=row_count;
    if v_restored<>1 then raise exception 'F11.2 pareja %: secundaria no recuperada',e.plate; end if;
    update public.incidents i set
      attempts=(select 1+count(*) from public.incident_followups x
        where x.incident_id=i.id and x.root_merge_retracted_at is null),
      last_followup_at=(select max(x.occurred_at) from public.incident_followups x
        where x.incident_id=i.id and x.root_merge_retracted_at is null),
      updated_at=now()
     where i.id=e.primary_id
    returning attempts into v_attempts;
    if (select state from public.incidents where id=e.primary_id) <> 'Abierta'
      or (select closed_at from public.incidents where id=e.primary_id) is distinct from e.closed_at
      or (select compliance_deduction from public.incidents where id=e.primary_id) is distinct from e.points then
      raise exception 'F11.2 pareja %: se alteraron datos históricos',e.plate;
    end if;
    insert into private.parking_incident_dossier_links(community_id,primary_id,secondary_id,reason)
       values (p.community_id,e.primary_id,e.secondary_id,v_reason) returning id into v_link_id;
    insert into public.audit_log(community_id,occurred_at,actor_email,action,entity,entity_id,observations,metadata,source)
       values(p.community_id,now(),'F11.2 SQL Editor',
         'ROOT_INCIDENT_MERGE_RETRACTED','INCIDENT',e.primary_id::text,
         'Reparación exacta de absorción histórica. '||v_reason,
         jsonb_build_object('secondaryIncidentId',e.secondary_id,'syntheticFollowupId',e.synthetic_id,
           'restoredFileId',e.file_id,'logicalDossierLinkId',v_link_id,
           'closedAtPreserved',e.closed_at,'frozenPointsPreserved',e.points,
           'primaryStatePreserved','Abierta','originalPdfUnchanged',true,
           'mailDispatchesTouched',0,'primaryAttemptsAfter',v_attempts),'APPLICATION');
    raise notice 'F11.2 repaired % -> logical link %',e.plate,v_link_id;
    v_count:=v_count+1;
  end loop;
  if v_count<>3 then raise exception 'F11.2: expected exactly three cases, got %',v_count; end if;
end;
$f11_repair$;
commit;
