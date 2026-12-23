-- F07.1: guard patch for the EXISTING scanner RPC. Never apply without approval.
-- Shared PRE/PRO Supabase. Feature OFF by default; no backfill or cron.
begin;
do $f071$
declare
 v_def text;
 v_anchor text := E'\n  if v_vehicle.id is not null then\n';
 v_patch text := $body$
  -- F07_1_QR_VALID_CONTROL_AUTO_CLOSE: authenticated real QR scan only.
  if v_kind='QR' and v_status='AUTORIZADO'
     and v_vehicle.id is not null and v_vehicle.state='Activo'
     and v_vehicle.qr_state='Activo' and (select auth.uid()) is not null
     and exists (
       select 1 from public.community_members cm
       join public.profiles p on p.user_id=cm.user_id
       where cm.community_id=v_community and cm.user_id=(select auth.uid())
         and cm.state='Activo' and p.state='Activo'
         and 'CONTROL'=any(cm.roles)
     ) then
    declare
      v_switch text;
      v_days_text text;
      v_days integer;
      v_scan_time timestamptz;
      v_matches integer;
      v_target uuid;
      v_closed uuid;
    begin
      select cs.value #>> '{}' into v_switch from public.community_settings cs
        where cs.community_id=v_community and cs.key='IncidenciaAutoRegularizacionQRActiva';
      if v_switch='true' then
        select cs.value #>> '{}' into v_days_text from public.community_settings cs
          where cs.community_id=v_community and cs.key='IncidenciaPlazoPropuestaDias';
        v_days_text:=coalesce(v_days_text,'7');
        if v_days_text ~ '^[1-9][0-9]?$'
           and v_days_text::integer between 1 and 90 then
          v_days:=v_days_text::integer;
          select qc.occurred_at into v_scan_time from public.qr_controls qc
            where qc.id=v_control_id and qc.community_id=v_community
              and qc.vehicle_id=v_vehicle.id and qc.user_id=(select auth.uid())
              and qc.result='AUTORIZADO' and qc.scanned_code=v_value;
          if v_scan_time is not null then
            select count(*),min(i.id) into v_matches,v_target
              from public.incidents i
              where i.community_id=v_community and i.vehicle_id=v_vehicle.id
                and i.dwelling_id=v_vehicle.dwelling_id
                and i.type='QR no disponible' and i.state='Abierta'
                and i.closed_at is null and i.merged_into_incident_id is null
                and i.created_at < v_scan_time
                and v_scan_time <= i.created_at + make_interval(days=>v_days)
                and i.id not in (
                   '2014a6da-6004-4356-ae14-49387033ef93'::uuid,
                   '82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,
                   'e4a07773-41f3-4c97-98bf-685db20057cf'::uuid
                )
                and not exists (
                  select 1 from private.parking_f11_4_historical_close_archive a
                   where a.incident_id=i.id
                )
                and not exists (
                  select 1 from public.parking_notification_dispatch d
                   where d.community_id=i.community_id and d.entity_id=i.id
                     and d.event_type='incident.closed'
                )
                and exists (
                  select 1 from public.parking_notification_dispatch d
                   where d.community_id=i.community_id and d.entity_id=i.id
                     and d.event_type='incident.created'
                     and d.event_snapshot->'official_document'->>'schema'='parking-official-document-v1'
                );
            if v_matches=1 then
              begin
                update public.incidents i set
                   state='Cerrada',closed_at=v_scan_time,
                   closed_by=(select auth.uid()),
                   close_action='Regularización',
                   close_comment='Cierre automático por QR autorizado de CONTROL. Control '||
                     v_control_id::text||'; regularización acreditada dentro de '||v_days::text||
                     ' días desde la creación.'
                 where i.id=v_target and i.community_id=v_community
                   and i.vehicle_id=v_vehicle.id and i.state='Abierta'
                   and i.closed_at is null and i.merged_into_incident_id is null
                 returning i.id into v_closed;
                if v_closed is not null then
                  insert into public.audit_log(community_id,user_id,action,entity,entity_id,observations,metadata)
                  values(v_community,(select auth.uid()),'INCIDENT_QR_AUTO_REGULARIZED',
                    'INCIDENT',v_closed::text,'F07.1: QR autorizado dentro de plazo',
                    jsonb_build_object('qrControlId',v_control_id,
                      'scanAt',v_scan_time,'windowDays',v_days,'vehicleId',v_vehicle.id));
                end if;
              exception when others then
                raise warning 'F07.1 safe-close blocked: %, SQLSTATE %',SQLERRM,SQLSTATE;
              end;
            end if;
          end if;
        end if;
      end if;
    end;
  end if;
$body$;
begin
 select pg_get_functiondef('public.resolve_parking_control(text,text)'::regprocedure) into v_def;
 if v_def is null then raise exception 'F07.1 scanner function absent'; end if;
 if position('F07_1_QR_VALID_CONTROL_AUTO_CLOSE' in v_def)>0 then return; end if;
 if position('insert into public.qr_controls' in v_def)=0
    or position('insert into public.plate_controls' in v_def)=0
    or position('v_control_id' in v_def)=0
    or position(v_anchor in v_def)=0 then
    raise exception 'F07.1 scanner differs from the reviewed baseline: no patch applied';
 end if;
 if (length(v_def)-length(replace(v_def,v_anchor,'')))<>length(v_anchor) then
    raise exception 'F07.1 ambiguous insertion point: no patch applied';
 end if;
 execute replace(v_def,v_anchor,E'\n'||v_patch||v_anchor);
end
$f071$;
commit;
