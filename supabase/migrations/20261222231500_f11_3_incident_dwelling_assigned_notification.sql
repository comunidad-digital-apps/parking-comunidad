-- F11.3 - New notification EVENT for a later manual dwelling attribution.
-- Same Resend template as incident.created. A separate dispatch identity allows
-- a new OWNER + ADMIN copy even if ADMIN received the original opening.
-- This migration queues but NEVER sends email, deploys Edge, or enables Cron.
-- PRE and PRO use the SAME Supabase database: manual approval before applying.
begin;

do $guard$
begin
  if to_regprocedure('public.parking_assign_unregistered_incident_dwelling(uuid,uuid,uuid,text)') is null then
    raise exception 'F11.1 assignment RPC is required before F11.3.';
  end if;
  if to_regclass('public.parking_notification_dispatch') is null then
    raise exception 'Grouped notification dispatch schema is required before F11.3.';
  end if;
end;
$guard$;

alter table public.parking_notification_dispatch
 drop constraint if exists parking_notification_dispatch_event_type_check;
alter table public.parking_notification_dispatch
 add constraint parking_notification_dispatch_event_type_check
 check (event_type in (
   'incident.created','incident.closed','incident.corrected',
   'incident.dwelling_assigned','request.created','request.resolved','weekly.report'
 ));

create or replace function private.parking_emit_incident_dwelling_assigned()
returns trigger language plpgsql security definer set search_path = '' as $emit$
declare
 v_home public.dwellings%rowtype;
 v_owner uuid;
 v_valid_owner boolean := false;
 v_label text;
 v_photo text;
 v_release text;
begin
 -- This is only the first explicit manual assignment. No historical replay
 -- or bulk notification is generated from installing this trigger.
 if old.dwelling_id is not null or new.dwelling_id is null
    or new.dwelling_attributed_manually is distinct from true
    or new.merged_into_incident_id is not null then
   return null;
 end if;
 select * into v_home from public.dwellings
  where id=new.dwelling_id and community_id=new.community_id;
 if not found then raise exception 'F11.3: attributed dwelling not in incident community'; end if;
 v_owner:=v_home.responsible_user_id;
 select exists (
    select 1 from public.profiles p
    join public.community_members cm
      on cm.user_id=p.user_id and cm.community_id=new.community_id
    where p.user_id=v_owner and p.state='Activo' and cm.state='Activo'
      and cm.roles @> array['PROPIETARIO']::text[]
      and p.email is not null and length(btrim(p.email))>4
 ) into v_valid_owner;
 v_release:=case when v_valid_owner then 'approved' else 'held' end;
 v_label:=case
   when nullif(btrim(coalesce(v_home.block,'')),'') is not null
    and nullif(btrim(coalesce(v_home.floor,'')),'') is not null
    and nullif(btrim(coalesce(v_home.apartment,'')),'') is not null
   then 'Bloque '||regexp_replace(btrim(v_home.block),'^Bloque\s+','','i')||
     ', '||btrim(v_home.floor)||' '||upper(btrim(v_home.apartment))
   else btrim(coalesce(v_home.display_name,''))
 end;
 if v_label='' or v_label ~ '[<>\r\n]' or length(v_label)>160 then
   raise exception 'F11.3: invalid attributed dwelling label';
 end if;
 v_photo:=coalesce(new.photo_url,'');
 -- The event is independent of incident.created. Freeze the original date,
 -- identity, original photo and *current* dwelling, without attributing
 -- historical responsibility to the later current owner.
 insert into public.parking_notification_dispatch(
   community_id,event_type,entity_id,owner_user_id,event_at,type_label,
   state_label,event_snapshot,origin,release_state,last_error
 ) values (
   new.community_id,'incident.dwelling_assigned',new.id,v_owner,now(),new.type,
   new.state,
   jsonb_build_object(
     'original_created_at',new.created_at,
     'observed_plate',new.observed_plate,
     'infraction_plate',new.infraction_plate,
     'original_photo_url',v_photo,
     'dwelling_id',new.dwelling_id,
     'dwelling_label',v_label,
     'assigned_owner_user_id',v_owner,
     'attributed_at',now(),
     'historical_owner_unchanged',true
   ),
   'live',v_release,
   case when v_valid_owner then null else 'F11_3_OWNER_NOT_ACTIVE_OR_UNASSIGNED' end
 ) on conflict(community_id,event_type,entity_id) do nothing;
 return null;
end;
$emit$;

revoke all on function private.parking_emit_incident_dwelling_assigned()
 from public,anon,authenticated;
drop trigger if exists parking_incident_dwelling_assigned_notification on public.incidents;
create trigger parking_incident_dwelling_assigned_notification
after update of dwelling_id on public.incidents
for each row
when (old.dwelling_id is null and new.dwelling_id is not null
      and new.dwelling_attributed_manually is true)
execute function private.parking_emit_incident_dwelling_assigned();

comment on function private.parking_emit_incident_dwelling_assigned() is
 'F11.3: queue independent owner+designated ADMIN opening-template notice after first manual dwelling attribution. Held if no active owner. No historical backfill or sends.';

commit;
