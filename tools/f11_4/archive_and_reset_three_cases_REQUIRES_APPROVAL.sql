-- F11.4: ONE-TIME / EXACT THREE CASES / MANUAL EXECUTION ONLY.
-- Must NOT run until the archive+sealing migrations and updated Edge reader
-- have passed CI and been installed with explicit separate approval.
-- NEVER run if any old event was released/sent or new user activity occurred.
-- This does not close an incident or send any email.
begin;
do $f114$
declare
  v_approval text := 'NOT_APPROVED'; -- ONLY CHANGE TO 'APPROVED_F11_4_THREE_CASES'
  e record;
  i public.incidents%rowtype;
  d public.parking_notification_dispatch%rowtype;
  v_count int:=0;
  v_history int;
  v_absorbed int;
  v_outbox int;
begin
  if v_approval<>'APPROVED_F11_4_THREE_CASES' then
    raise exception 'F11.4 NOT APPROVED: no data changed';
  end if;
  -- Locks all three cases and their prior dispatches until COMMIT.
  for e in
    select * from (values
      ('3265NKS','82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,
       'cda9e730-77bd-4ad8-a3d4-b8c43b6bbbd2'::uuid,
       '2026-12-16 19:19:28.751815+00'::timestamptz,0,3,2),
      ('7008MSC','2014a6da-6004-4356-ae14-49387033ef93'::uuid,
       '7bc637f3-685a-43cf-90ec-e5e76c4d90fb'::uuid,
       '2026-12-19 23:06:34.53017+00'::timestamptz,7,2,1),
      ('84MSTL','e4a07773-41f3-4c97-98bf-685db20057cf'::uuid,
       '325bed72-0f8f-49fd-b7b5-4ed16c50371c'::uuid,
       '2026-12-19 23:06:34.53017+00'::timestamptz,7,1,1)
    ) v(plate,incident_id,dispatch_id,closed_at,points,followups,absorbed)
    order by v.incident_id
  loop
    perform pg_advisory_xact_lock(hashtextextended(e.incident_id::text,0));
    select * into i from public.incidents where id=e.incident_id for update;
    if not found or i.state<>'Abierta'
      or i.merged_into_incident_id is not null
      or i.closed_at is distinct from e.closed_at
      or i.compliance_deduction is distinct from e.points
      or public.normalize_plate(coalesce(i.infraction_plate,i.observed_plate))
         is distinct from e.plate then
      raise exception 'F11.4 %: unexpected incident/score/plate/state',e.plate;
    end if;
    select count(*) into v_history from public.incident_followups f
      where f.incident_id=i.id and f.root_merge_retracted_at is null;
    select count(*) into v_absorbed from public.incidents x
      where x.merged_into_incident_id=i.id;
    if v_history<>e.followups or v_absorbed<>e.absorbed then
      raise exception 'F11.4 %: followups or absorbed cases changed (%/%)',
        e.plate,v_history,v_absorbed;
    end if;
    if exists(select 1 from private.parking_f11_4_historical_close_archive a
      where a.incident_id=i.id) then
      raise exception 'F11.4 %: already archived. NEVER run twice',e.plate;
    end if;

    select * into d from public.parking_notification_dispatch
     where id=e.dispatch_id and entity_id=i.id and community_id=i.community_id
       and event_type='incident.closed' for update;
    if not found or d.state<>'pending' or d.release_state<>'held'
       or d.origin<>'live' or d.attempts<>0 or d.sent_at is not null
       or d.provider_message_id is not null or d.attachment_path is not null
       or coalesce(d.event_snapshot,'{}'::jsonb) ? 'official_document' then
      raise exception 'F11.4 %: previous event is not safe to archive',e.plate;
    end if;
    if (select count(*) from public.parking_notification_dispatch x
       where x.entity_id=i.id and x.event_type='incident.closed')<>1 then
      raise exception 'F11.4 %: ambiguous old closing events',e.plate;
    end if;
    select count(*) into v_outbox from public.parking_notification_outbox o
      where o.entity_id=i.id and o.event_type='incident.closed';
    if v_outbox<>0 then
      raise exception 'F11.4 %: legacy closing messages exist',e.plate;
    end if;
    -- The exception is deliberately self-documenting and durable. This stores
    -- all original fields, dispatch snapshot and score before changing anything.
    insert into private.parking_f11_4_historical_close_archive(
      incident_id,community_id,original_dispatch_id,original_closed_at,
      original_incident,original_dispatch,original_score,reason
    ) values (
      i.id,i.community_id,d.id,i.closed_at,to_jsonb(i),to_jsonb(d),
      jsonb_build_object(
        'deduction',i.compliance_deduction,
        'outcome',i.compliance_outcome,
        'ruleVersion',i.compliance_rule_version_id,
        'scoredAt',i.compliance_scored_at
      ),
      'One-time release of operational close after physical historical reunification'
    );
    -- No foreign keys point at the old grouped dispatch (operator preflight).
    delete from public.parking_notification_dispatch
      where id=d.id and state='pending' and release_state='held'
        and attempts=0 and sent_at is null and attachment_path is null;
    if not found then raise exception 'F11.4 %: old dispatch was not removed',e.plate; end if;
    -- Do not update "state": it already is Abierta. Closing triggers will
    -- fire once in the future when a real ADMIN closes it.
    update public.incidents set
      closed_at=null,closed_by=null,close_action=null,close_comment=null,
      compliance_deduction=null,compliance_outcome=null,
      compliance_rule_version_id=null,compliance_scored_at=null,
      updated_at=now()
    where id=i.id and state='Abierta' and closed_at=e.closed_at;
    if not found then raise exception 'F11.4 %: operational close not cleared',e.plate; end if;
    insert into public.audit_log(
      community_id,occurred_at,actor_email,action,entity,entity_id,
      observations,metadata,source
    ) values (
      i.community_id,now(),'F11.4 SQL Editor',
      'F11_4_SUPERSEDED_CLOSURE_ARCHIVED','INCIDENT',i.id,
      'Exceptional archived close, operational incident remains open and merged',
      jsonb_build_object(
        'previousDispatchId',d.id,'previousClosedAt',e.closed_at,
        'previousPoints',e.points,'followupsPreserved',v_history,
        'absorbedCasesPreserved',v_absorbed,'pdfHistoryNotDeleted',true
      ),'APPLICATION'
    );
    v_count:=v_count+1;
    raise notice 'F11.4 reset operational close for %',e.plate;
  end loop;
  if v_count<>3 then raise exception 'F11.4 expected exactly three cases'; end if;
end;
$f114$;
commit;

-- Verify AFTER the transaction; no mail sending here.
select i.id,i.infraction_plate,i.state,i.closed_at,i.close_action,
       i.compliance_deduction,
       exists(select 1 from private.parking_f11_4_historical_close_archive a
           where a.incident_id=i.id) as archived,
       (select count(*) from public.parking_notification_dispatch d
           where d.entity_id=i.id and d.event_type='incident.closed') as active_closing_dispatches
from public.incidents i
where i.id in (
 '82e98a03-9a8f-4a96-bb6f-b3233b769272',
 '2014a6da-6004-4356-ae14-49387033ef93',
 'e4a07773-41f3-4c97-98bf-685db20057cf'
);
