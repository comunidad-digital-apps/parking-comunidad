-- F11.3 - QUEUE ONLY (NEVER SEND) exact audited assignments from
-- 22 Dec 2026, Europe/Madrid. NO blanket historic backfill.
--
-- MUST first run preview_assigned_2026_12_22_READONLY.sql.
-- Paste the EXACT incident UUIDs approved after reviewing current recipients.
-- Adjust v_expected below to match the unique IDs. Script deliberately
-- FAILS CLOSED as checked in Git; NEVER run unchanged.
-- Requires migration 20261222231500_f11_3_incident_dwelling_assigned_notification.sql
-- applied separately and an Edge worker compatible with incident.dwelling_assigned.
-- No email secrets or Cron modified by this script.
begin;
set local statement_timeout = '30s';
do $replay$
declare
 v_ids uuid[] := array[]::uuid[];  -- REPLACE only after reviewing the preview.
 v_expected integer := -1;        -- REPLACE with exact number approved.
 v_id uuid;
 v_i public.incidents%rowtype;
 v_h public.dwellings%rowtype;
 v_attributed_at timestamptz;
 v_metadata jsonb;
 v_audit_count integer;
 v_valid_owner boolean;
 v_label text;
 v_release text;
 v_created_id uuid;
 v_inserted integer := 0;
 v_existing integer := 0;
begin
 if v_expected<1 or v_expected>100 or v_ids is null
    or cardinality(v_ids)<>v_expected
    or (select count(distinct x.id) from unnest(v_ids) x(id))<>v_expected then
   raise exception 'F11.3: explicit reviewed allowlist and expected count are required.';
 end if;
 if to_regclass('public.parking_notification_dispatch') is null
    or to_regprocedure('private.parking_emit_incident_dwelling_assigned()') is null then
   raise exception 'F11.3 migration must already be applied; no partial backfill.';
 end if;
 foreach v_id in array v_ids loop
   select * into v_i from public.incidents where id=v_id for update;
   if not found or v_i.dwelling_id is null
      or v_i.dwelling_attributed_manually is distinct from true
      or v_i.merged_into_incident_id is not null then
     raise exception 'F11.3: incident % missing, absorbed, or no longer attributed.',v_id;
   end if;
   select count(*),min(a.occurred_at)
     into v_audit_count,v_attributed_at
   from public.audit_log a
   where a.community_id=v_i.community_id
     and a.action='INCIDENT_DWELLING_ASSIGNMENT'
     and a.entity='INCIDENT' and a.entity_id=v_i.id::text
     and a.occurred_at>=timestamptz '2026-12-21 23:00:00+00'
     and a.occurred_at<timestamptz '2026-12-22 23:00:00+00';
   if v_audit_count<>1 then
     raise exception 'F11.3: expected exactly one Dec 22 assignment audit for %.',v_id;
   end if;
   select a.metadata into v_metadata
   from public.audit_log a
   where a.community_id=v_i.community_id
     and a.action='INCIDENT_DWELLING_ASSIGNMENT'
     and a.entity='INCIDENT' and a.entity_id=v_i.id::text
     and a.occurred_at>=timestamptz '2026-12-21 23:00:00+00'
     and a.occurred_at<timestamptz '2026-12-22 23:00:00+00';
   if v_metadata->>'dwellingId' is distinct from v_i.dwelling_id::text
      or v_attributed_at<v_i.created_at then
     raise exception 'F11.3: no unique valid Dec 22 assignment audit for %.',v_id;
   end if;
   select * into v_h from public.dwellings
    where id=v_i.dwelling_id and community_id=v_i.community_id;
   if not found then raise exception 'F11.3: dwelling changed for incident %.',v_id; end if;
   if nullif(v_i.photo_url,'') is null then
     raise exception 'F11.3: incident % lacks original photograph; review before emailing.',v_id;
   end if;
   select exists (
    select 1 from public.profiles p
    join public.community_members cm
      on cm.user_id=p.user_id and cm.community_id=v_i.community_id
    where p.user_id=v_h.responsible_user_id and p.state='Activo'
      and cm.state='Activo' and cm.roles @> array['PROPIETARIO']::text[]
      and p.email is not null and length(btrim(p.email))>4
   ) into v_valid_owner;
   v_release:=case when v_valid_owner then 'approved' else 'held' end;
   v_label:=case
    when nullif(btrim(coalesce(v_h.block,'')),'') is not null
     and nullif(btrim(coalesce(v_h.floor,'')),'') is not null
     and nullif(btrim(coalesce(v_h.apartment,'')),'') is not null
    then 'Bloque '||regexp_replace(btrim(v_h.block),'^Bloque\s+','','i')||
      ', '||btrim(v_h.floor)||' '||upper(btrim(v_h.apartment))
    else btrim(coalesce(v_h.display_name,''))
   end;
   if v_label='' or v_label ~ '[<>\r\n]' or length(v_label)>160 then
     raise exception 'F11.3: invalid dwelling label for incident %.',v_id;
   end if;
   v_created_id:=null;
   insert into public.parking_notification_dispatch(
     community_id,event_type,entity_id,owner_user_id,event_at,type_label,
     state_label,event_snapshot,origin,release_state,last_error
   ) values (
     v_i.community_id,'incident.dwelling_assigned',v_i.id,
     v_h.responsible_user_id,v_attributed_at,v_i.type,v_i.state,
     jsonb_build_object(
       'original_created_at',v_i.created_at,
       'observed_plate',v_i.observed_plate,
       'infraction_plate',v_i.infraction_plate,
       'original_photo_url',v_i.photo_url,
       'dwelling_id',v_i.dwelling_id,'dwelling_label',v_label,
       'assigned_owner_user_id',v_h.responsible_user_id,
       'attributed_at',v_attributed_at,
       'historical_owner_unchanged',true,
       'replay_source','audited_manual_assignment_2026_12_22'
     ),'live',v_release,
     case when v_valid_owner then null else 'F11_3_OWNER_NOT_ACTIVE_OR_UNASSIGNED' end
   ) on conflict(community_id,event_type,entity_id) do nothing
   returning id into v_created_id;
   if v_created_id is null then
     v_existing:=v_existing+1;
   else
     v_inserted:=v_inserted+1;
     insert into public.audit_log(
       community_id,occurred_at,actor_email,action,entity,entity_id,
       observations,metadata
     ) values (
       v_i.community_id,now(),'F11.3 one-day reviewed replay',
       'INCIDENT_DWELLING_NOTICE_REPLAY_QUEUED','INCIDENT',v_i.id::text,
       'Cola excepcional del aviso por atribución auditada del 22/12/2026; sin envío SQL.',
       jsonb_build_object('dispatchId',v_created_id,'assignedAt',v_attributed_at,
         'dwellingId',v_i.dwelling_id,'ownerUserId',v_h.responsible_user_id,
         'releaseState',v_release,'approvedExactIds',v_expected)
     );
   end if;
 end loop;
 raise notice 'F11.3 22/12: revisados %, nuevos en cola %, existentes %, CORREOS ENVIADOS POR SQL 0',
   v_expected,v_inserted,v_existing;
end;
$replay$;
commit;

-- After applying, re-run the read-only preview; obtain exact dispatch IDs.
-- Separately validate the gated worker in dry-run and explicitly release only
-- reviewed IDs to the provider when deployment and sending have been approved.
