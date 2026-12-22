-- ROOT incident maintenance: isolated local pgTAP only.
begin;
select plan(46);

select has_column('public','incidents','merged_into_incident_id','merge target column exists');
select has_column('public','incidents','merged_followup_id','synthetic follow-up provenance exists');
select has_function('public','parking_root_incident_maintenance',
  array['uuid','uuid','uuid','jsonb','text','boolean','text'],
  'ROOT incident maintenance RPC exists');

insert into auth.users (
  id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
  confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('d1000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
  'authenticated','authenticated','root-maint@example.invalid','',now(),
  '{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
 ('d1000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000',
  'authenticated','authenticated','admin-maint@example.invalid','',now(),
  '{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');

insert into public.communities(id,slug,name)
values ('d2000000-0000-4000-8000-000000000001','root-maint-test','ROOT Maintenance Test');

-- ROOT is provisioned only from a backend-safe service-role context and deliberately
-- has no community_members row. Reproduce that invariant in the isolated fixture.
select set_config('request.jwt.claim.role','service_role',true);
select set_config('request.jwt.claims','{"role":"service_role"}',true);
update public.profiles set name='ROOT Test',state='Activo',is_root=true
 where user_id='d1000000-0000-4000-8000-000000000001';
select set_config('request.jwt.claim.role','',true);
select set_config('request.jwt.claims','{}',true);

update public.profiles set name='ADMIN Test',state='Activo',is_root=false
 where user_id='d1000000-0000-4000-8000-000000000002';

insert into public.community_members(community_id,user_id,roles,state) values
 ('d2000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002',array['ADMIN'],'Activo');

insert into public.incidents(
 id,community_id,occurred_at,created_by,observed_plate,infraction_plate,type,description,
 photo_url,state,event_id,attempts,priority
) values
 ('d3000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',
  now()-interval '2 hours','d1000000-0000-4000-8000-000000000002',
  'NH269WD','NH269WD','Matrícula no registrada','Matrícula escrita con error',
  'storage:d2000000-0000-4000-8000-000000000001/d3000000-0000-4000-8000-000000000001/primary.jpg',
  'Abierta','ROOT-EVENT-PRIMARY',1,'Normal'),
 ('d3000000-0000-4000-8000-000000000002','d2000000-0000-4000-8000-000000000001',
  now()-interval '1 hour','d1000000-0000-4000-8000-000000000002',
  'HM269WD','HM269WD','Matrícula no registrada','Segundo registro del mismo caso',
  'storage:d2000000-0000-4000-8000-000000000001/d3000000-0000-4000-8000-000000000002/secondary.jpg',
  'Abierta','ROOT-EVENT-SECONDARY',1,'Normal');

insert into public.file_objects(
 id,community_id,incident_id,bucket_id,object_path,original_name,mime_type,created_by
) values (
 'd4000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',
 'd3000000-0000-4000-8000-000000000002','parking-private',
 'd2000000-0000-4000-8000-000000000001/d3000000-0000-4000-8000-000000000002/secondary.jpg',
 'secondary.jpg','image/jpeg','d1000000-0000-4000-8000-000000000002'
);

delete from public.parking_notification_dispatch
 where entity_id in ('d3000000-0000-4000-8000-000000000001','d3000000-0000-4000-8000-000000000002');
insert into public.parking_notification_dispatch(
 id,community_id,event_type,entity_id,event_at,type_label,state,event_snapshot
) values
 ('d5000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',
  'incident.created','d3000000-0000-4000-8000-000000000002',now()-interval '1 hour',
  'Matrícula no registrada','pending','{"observed_plate":"HM269WD","sealed":"opening"}'::jsonb),
 ('d5000000-0000-4000-8000-000000000002','d2000000-0000-4000-8000-000000000001',
  'incident.closed','d3000000-0000-4000-8000-000000000002',now()-interval '30 minutes',
  'Matrícula no registrada','sent','{"observed_plate":"HM269WD","sealed":"closing"}'::jsonb);

delete from public.parking_notification_outbox
 where entity_id in ('d3000000-0000-4000-8000-000000000001','d3000000-0000-4000-8000-000000000002');
insert into public.parking_notification_outbox(
 id,community_id,event_type,entity_id,recipient_email,recipient_kind,state
) values
 ('d6000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',
  'incident.created','d3000000-0000-4000-8000-000000000002','held@example.invalid','ADMIN','pending'),
 ('d6000000-0000-4000-8000-000000000002','d2000000-0000-4000-8000-000000000001',
  'incident.closed','d3000000-0000-4000-8000-000000000002','sent@example.invalid','ADMIN','sent');

insert into public.incidents(
 id,community_id,occurred_at,created_by,observed_plate,infraction_plate,type,description,
 photo_url,state,event_id,attempts,priority
) values
 ('d3000000-0000-4000-8000-000000000003','d2000000-0000-4000-8000-000000000001',
  '2026-12-01 08:00:00+00','d1000000-0000-4000-8000-000000000002',
  'TRACE1','TRACE1','Matrícula no registrada','Caso principal con traza ROOT previa',
  'storage:trace-primary.jpg','Abierta','ROOT-TRACE-PRIMARY',2,'Normal'),
 ('d3000000-0000-4000-8000-000000000004','d2000000-0000-4000-8000-000000000001',
  '2026-12-02 09:00:00+00','d1000000-0000-4000-8000-000000000002',
  'TRACE1','TRACE1','Matrícula no registrada','Caso secundario con traza ROOT previa',
  'storage:trace-secondary.jpg','Abierta','ROOT-TRACE-SECONDARY',1,'Normal');

insert into public.incident_followups(
 community_id,incident_id,occurred_at,created_by,attempt_number,observed_plate,
 observation,relation_key
) values (
 'd2000000-0000-4000-8000-000000000001',
 'd3000000-0000-4000-8000-000000000003',
 '2026-12-02 08:30:00+00',
 'd1000000-0000-4000-8000-000000000002',
 2,'TRACE1','Traza ROOT previa simulada',
 'ROOT_MERGE:d3000000-0000-4000-8000-000000000004'
);

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"d1000000-0000-4000-8000-000000000002","role":"authenticated"}',true);

select throws_ok(
  $$select public.parking_root_incident_maintenance(
    'd2000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000002',
    '{"observed_plate":"HM269WD","infraction_plate":"HM269WD"}'::jsonb,
    'Corregir matrícula y unificar caso duplicado',false,null)$$,
  'ROOT required','ADMIN cannot preview ROOT maintenance'
);

select set_config('request.jwt.claims',
 '{"sub":"d1000000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);

select throws_ok(
  $$select public.parking_root_incident_maintenance(
    'd2000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000003',
    'd3000000-0000-4000-8000-000000000004',
    '{}'::jsonb,
    'Validar traza ROOT duplicada antes de unificar',false,null)$$,
  'La incidencia secundaria ya tiene trazas ROOT en el expediente principal.',
  'pre-existing ROOT merge trace fails closed before merge'
);

select is(
 (public.parking_root_incident_maintenance(
    'd2000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000002',
    '{"observed_plate":"HM269WD","infraction_plate":"HM269WD"}'::jsonb,
    'Corregir matrícula y unificar caso duplicado',false,null)->>'readOnly')::boolean,
 true,'ROOT preview is read-only'
);
select is(
 (select observed_plate from public.incidents where id='d3000000-0000-4000-8000-000000000001'),
 'NH269WD','preview does not mutate primary'
);

select ok(
 (public.parking_root_incident_maintenance(
    'd2000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000002',
    '{"observed_plate":"HM269WD","infraction_plate":"HM269WD"}'::jsonb,
    'Corregir matrícula y unificar caso duplicado',false,null)->>'fingerprint') ~ '^[0-9a-f]{32}$',
 'preview returns consistency fingerprint'
);

with preview as (
 select public.parking_root_incident_maintenance(
    'd2000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000002',
    '{"observed_plate":"HM269WD","infraction_plate":"HM269WD"}'::jsonb,
    'Corregir matrícula y unificar caso duplicado',false,null) as plan
)
select ok(
 (select (public.parking_root_incident_maintenance(
    'd2000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000001',
    'd3000000-0000-4000-8000-000000000002',
    '{"observed_plate":"HM269WD","infraction_plate":"HM269WD"}'::jsonb,
    'Corregir matrícula y unificar caso duplicado',true,plan->>'fingerprint')->>'applied')::boolean
  from preview),
 'ROOT apply succeeds only with reviewed fingerprint'
);

reset role;

select is((select observed_plate from public.incidents where id='d3000000-0000-4000-8000-000000000001'),
 'HM269WD','primary observed plate corrected');
select is((select infraction_plate from public.incidents where id='d3000000-0000-4000-8000-000000000001'),
 'HM269WD','primary infraction plate corrected');
select is((select merged_into_incident_id from public.incidents where id='d3000000-0000-4000-8000-000000000002'),
 'd3000000-0000-4000-8000-000000000001'::uuid,'secondary retained and marked absorbed');
select is((select attempts from public.incidents where id='d3000000-0000-4000-8000-000000000001'),
 2,'two original occurrences become two attempts');
select is((select count(*)::int from public.incident_followups
 where incident_id='d3000000-0000-4000-8000-000000000001'),1,
 'secondary occurrence preserved as one follow-up');
select is((select occurred_at from public.incident_followups
 where id=(select merged_followup_id from public.incidents
   where id='d3000000-0000-4000-8000-000000000002')),
 (select occurred_at from public.incidents where id='d3000000-0000-4000-8000-000000000002'),
 'absorbed occurrence keeps original timestamp');
select is((select followup_id from public.file_objects
 where id='d4000000-0000-4000-8000-000000000001'),
 (select merged_followup_id from public.incidents
   where id='d3000000-0000-4000-8000-000000000002'),
 'secondary evidence metadata reparented to synthetic follow-up');
select is((select state from public.parking_notification_dispatch
 where id='d5000000-0000-4000-8000-000000000001'),'obsolete',
 'unsent grouped notification becomes obsolete');
select is((select state from public.parking_notification_dispatch
 where id='d5000000-0000-4000-8000-000000000002'),'sent',
 'sent grouped notification is preserved');
select is((select event_snapshot->>'sealed' from public.parking_notification_dispatch
 where id='d5000000-0000-4000-8000-000000000002'),'closing',
 'sent immutable snapshot is preserved');
select is((select state from public.parking_notification_outbox
 where id='d6000000-0000-4000-8000-000000000001'),'obsolete',
 'unsent legacy outbox becomes obsolete');
select is((select state from public.parking_notification_outbox
 where id='d6000000-0000-4000-8000-000000000002'),'sent',
 'sent legacy outbox is preserved');
select is((select count(*)::int from public.audit_log
 where action in ('ROOT_INCIDENT_CORRECTION','ROOT_INCIDENT_MERGE','ROOT_INCIDENT_ABSORBED')
   and entity_id in (
    'd3000000-0000-4000-8000-000000000001'::uuid,
    'd3000000-0000-4000-8000-000000000002'::uuid
   )),3,'correction and merge are fully audited');


-- Once absorbed, the historical secondary cannot become active again through
-- normal incident RPCs or a direct follow-up insert.
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"d1000000-0000-4000-8000-000000000002","role":"authenticated"}',true);

select throws_ok(
  $$select public.preview_parking_incident_followup(
    'd3000000-0000-4000-8000-000000000002','[]'::jsonb)$$,
  'La incidencia fue absorbida por otro expediente.',
  'absorbed incident cannot be a follow-up anchor'
);

select throws_ok(
  $$select public.close_parking_incident(
    'd3000000-0000-4000-8000-000000000002','Sin actuación','No debe cerrarse de nuevo')$$,
  'La incidencia fue absorbida por otro expediente.',
  'absorbed incident cannot be closed again'
);

select throws_ok(
  $$insert into public.incident_followups(
      community_id,incident_id,occurred_at,created_by,attempt_number,observed_plate,observation,relation_key
    ) values (
      'd2000000-0000-4000-8000-000000000001',
      'd3000000-0000-4000-8000-000000000002',
      now(),'d1000000-0000-4000-8000-000000000002',2,'HM269WD',
      'Intento directo inválido','DIRECT-AFTER-MERGE'
    )$$,
  'No se pueden registrar seguimientos sobre una incidencia absorbida.',
  'direct insert cannot attach a follow-up to absorbed incident'
);

reset role;


-- F11.2 FINAL: mixed-state combinations create a dossier link, retaining
-- independent incident states and their own future close event IDs.
insert into public.incidents(
 id,community_id,occurred_at,created_by,observed_plate,infraction_plate,type,
 description,state,closed_at,close_action
) values
 ('d3000000-0000-4000-8000-000000000005','d2000000-0000-4000-8000-000000000001',
  now()-interval '10 days','d1000000-0000-4000-8000-000000000002',
  'MIXED1','MIXED1','Matrícula no registrada',
  'Older closed case to protect','Cerrada',now()-interval '9 days','Sin actuación'),
 ('d3000000-0000-4000-8000-000000000006','d2000000-0000-4000-8000-000000000001',
  now()-interval '1 day','d1000000-0000-4000-8000-000000000002',
  'MIXED1','MIXED1','Matrícula no registrada',
  'Newer open case that must remain visible','Abierta',null,null),
 ('d3000000-0000-4000-8000-000000000007','d2000000-0000-4000-8000-000000000001',
  now()-interval '10 days','d1000000-0000-4000-8000-000000000002',
  'MIXED2','MIXED2','Matrícula no registrada',
  'Older open case','Abierta',null,null),
 ('d3000000-0000-4000-8000-000000000008','d2000000-0000-4000-8000-000000000001',
  now()-interval '1 day','d1000000-0000-4000-8000-000000000002',
  'MIXED2','MIXED2','Matrícula no registrada',
  'Newer closed case','Cerrada',now(),'Sin actuación');

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"d1000000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);

select is(
 (public.parking_root_incident_maintenance(
  'd2000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000005',
  'd3000000-0000-4000-8000-000000000006',
  '{}'::jsonb,'Vincular nueva incidencia abierta al cierre previo',false,null)->>'mergeMode'),
 'linked_dossier','Closed+Open preview uses a logical link');
with preview as (
 select public.parking_root_incident_maintenance(
  'd2000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000005',
  'd3000000-0000-4000-8000-000000000006',
  '{}'::jsonb,'Vincular nueva incidencia abierta al cierre previo',false,null) as plan
)
select ok((select
 (public.parking_root_incident_maintenance(
  'd2000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000005',
  'd3000000-0000-4000-8000-000000000006',
  '{}'::jsonb,'Vincular nueva incidencia abierta al cierre previo',
  true,plan->>'fingerprint')->>'applied')::boolean from preview),
 'Closed+Open apply links without absorption');
select is(
 (public.parking_root_incident_maintenance(
  'd2000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000007',
  'd3000000-0000-4000-8000-000000000008',
  '{}'::jsonb,'Vincular incidencia cerrada al expediente abierto',false,null)->>'mergeMode'),
 'linked_dossier','Open+Closed preview uses a logical link');
with preview as (
 select public.parking_root_incident_maintenance(
  'd2000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000007',
  'd3000000-0000-4000-8000-000000000008',
  '{}'::jsonb,'Vincular incidencia cerrada al expediente abierto',false,null) as plan
)
select ok((select
 (public.parking_root_incident_maintenance(
  'd2000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000007',
  'd3000000-0000-4000-8000-000000000008',
  '{}'::jsonb,'Vincular incidencia cerrada al expediente abierto',
  true,plan->>'fingerprint')->>'applied')::boolean from preview),
 'Open+Closed apply links without absorption');
reset role;

select is((select state from public.incidents
 where id='d3000000-0000-4000-8000-000000000006'),
 'Abierta','newer incident remains open and follow-up eligible');
select is((select state from public.incidents
 where id='d3000000-0000-4000-8000-000000000008'),
 'Cerrada','newer closed incident keeps its historic closure');
select is((select state from public.incidents
 where id='d3000000-0000-4000-8000-000000000005'),
 'Cerrada','older primary closure is unchanged');
select is((select state from public.incidents
 where id='d3000000-0000-4000-8000-000000000007'),
 'Abierta','older primary open incident is unchanged');
select is((select count(*)::int from public.incidents
 where id in ('d3000000-0000-4000-8000-000000000006',
              'd3000000-0000-4000-8000-000000000008')
   and merged_into_incident_id is not null),0,
 'logical links do not absorb secondary incidents');
select is((select count(*)::int from private.parking_incident_dossier_links
 where secondary_id in ('d3000000-0000-4000-8000-000000000006',
                        'd3000000-0000-4000-8000-000000000008')),2,
 'both mixed-state links are durably recorded');
select is((select count(*)::int from public.audit_log
 where action in ('ROOT_INCIDENT_DOSSIER_LINKED','ROOT_INCIDENT_DOSSIER_MEMBER')
 and entity_id in ('d3000000-0000-4000-8000-000000000005',
                  'd3000000-0000-4000-8000-000000000006',
                  'd3000000-0000-4000-8000-000000000007',
                  'd3000000-0000-4000-8000-000000000008')),4,
 'links are audited on both incident IDs');
select is((select count(*)::int from public.incident_followups
 where incident_id in ('d3000000-0000-4000-8000-000000000005',
                       'd3000000-0000-4000-8000-000000000006',
                       'd3000000-0000-4000-8000-000000000007',
                       'd3000000-0000-4000-8000-000000000008')),0,
 'logical link never moves or synthesizes attempts');

-- Simulate one legacy incorrect physical merge and compensate it with the
-- explicit service-side repair function (no production rows involved).
insert into public.incidents(
 id,community_id,occurred_at,created_by,observed_plate,infraction_plate,
 type,description,state,closed_at,close_action,attempts
) values
 ('d3000000-0000-4000-8000-000000000009','d2000000-0000-4000-8000-000000000001',
  now()-interval '12 days','d1000000-0000-4000-8000-000000000002',
  'RESTORE1','RESTORE1','Matrícula no registrada','Original closed',
  'Cerrada',now()-interval '9 days','Sin actuación',1),
 ('d3000000-0000-4000-8000-000000000010','d2000000-0000-4000-8000-000000000001',
  now()-interval '1 day','d1000000-0000-4000-8000-000000000002',
  'RESTORE1','RESTORE1','Matrícula no registrada','New unclosed event',
  'Abierta',null,null,1);
insert into public.incident_followups(
 id,community_id,incident_id,occurred_at,attempt_number,observed_plate,
 observation,relation_key
) values (
 'd7000000-0000-4000-8000-000000000001',
 'd2000000-0000-4000-8000-000000000001',
 'd3000000-0000-4000-8000-000000000009',
 now()-interval '1 day',2,'RESTORE1','Incorrect synthetic merge',
 'ROOT_MERGE:d3000000-0000-4000-8000-000000000010'
);
update public.incidents set
 attempts=2,last_followup_at=now()-interval '1 day'
 where id='d3000000-0000-4000-8000-000000000009';
update public.incidents set
 merged_into_incident_id='d3000000-0000-4000-8000-000000000009',
 merged_followup_id='d7000000-0000-4000-8000-000000000001',
 merged_at=now(),merge_reason='Older incorrect merge'
 where id='d3000000-0000-4000-8000-000000000010';
insert into public.file_objects(
 id,community_id,followup_id,bucket_id,object_path,original_name,mime_type,
 created_by,metadata
) values (
 'd4000000-0000-4000-8000-000000000002','d2000000-0000-4000-8000-000000000001',
 'd7000000-0000-4000-8000-000000000001',
 'parking-private','d2000000-0000-4000-8000-000000000001/restore1.jpg',
 'restore1.jpg','image/jpeg','d1000000-0000-4000-8000-000000000002',
 '{"root_merge_from_incident_id":"d3000000-0000-4000-8000-000000000010",
   "root_merge_evidence_kind":"absorbed-original"}'::jsonb
);
select ok(
 (private.parking_repair_mixed_absorption(
  'd3000000-0000-4000-8000-000000000009',
  'd3000000-0000-4000-8000-000000000010',
  'd7000000-0000-4000-8000-000000000001',
  (select closed_at from public.incidents where id='d3000000-0000-4000-8000-000000000009'),
  (select compliance_deduction from public.incidents where id='d3000000-0000-4000-8000-000000000009'),
  'Reparación reproducible de unificación incorrecta de prueba')->>'ok')::boolean,
 'legacy mixed-state absorption is repaired in an audit-safe transaction');
select is((select state from public.incidents
 where id='d3000000-0000-4000-8000-000000000010'),
 'Abierta','repaired child remains open');
select is((select merged_into_incident_id from public.incidents
 where id='d3000000-0000-4000-8000-000000000010'),
 null::uuid,'repaired child is no longer hidden');
select is((select attempts from public.incidents
 where id='d3000000-0000-4000-8000-000000000009'),1,
 'historical closed attempt count removes retracted synthetic occurrence');
select is((select root_merge_retracted_at is not null from public.incident_followups
 where id='d7000000-0000-4000-8000-000000000001'),true,
 'synthetic follow-up is preserved but marked retracted for audit');
select is((select incident_id from public.file_objects
 where id='d4000000-0000-4000-8000-000000000002'),
 'd3000000-0000-4000-8000-000000000010'::uuid,
 'original evidence object is restored to the open incident');
select is((select followup_id from public.file_objects
 where id='d4000000-0000-4000-8000-000000000002'),
 null::uuid,'restored original evidence is not left on synthetic follow-up');
select is((select state from public.incidents
 where id='d3000000-0000-4000-8000-000000000009'),
 'Cerrada','old closure remains permanently closed');
select ok(
 (private.parking_repair_mixed_absorption(
  'd3000000-0000-4000-8000-000000000009',
  'd3000000-0000-4000-8000-000000000010',
  'd7000000-0000-4000-8000-000000000001',
  (select closed_at from public.incidents where id='d3000000-0000-4000-8000-000000000009'),
  (select compliance_deduction from public.incidents where id='d3000000-0000-4000-8000-000000000009'),
  'Reparación reproducible de unificación incorrecta de prueba')->>'alreadyRepaired')::boolean,
 'running the same repair again is idempotent');

select * from finish();
rollback;
