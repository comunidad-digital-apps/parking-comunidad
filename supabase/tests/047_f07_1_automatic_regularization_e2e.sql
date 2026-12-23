-- F07.1: actual PostgreSQL E2E, isolated database with final ROLLBACK.
-- NO remote database, mail, or production data. Uses genuine RPC and triggers.
begin;
select plan(15);

insert into auth.users(
 id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
 raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
 confirmation_token,email_change,email_change_token_new,recovery_token
) values
 ('f0710000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f071-control@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
 ('f0710000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f071-admin@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
 ('f0710000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f071-owner@example.invalid','',now(),'{}','{}',now(),now(),'','','','');

insert into public.communities(id,slug,name)
values ('f0710000-0000-4000-8000-000000000004','f071-e2e','F07.1 isolated E2E');

insert into public.community_members(community_id,user_id,roles,state) values
 ('f0710000-0000-4000-8000-000000000004','f0710000-0000-4000-8000-000000000001',array['CONTROL'],'Activo'),
 ('f0710000-0000-4000-8000-000000000004','f0710000-0000-4000-8000-000000000002',array['ADMIN'],'Activo'),
 ('f0710000-0000-4000-8000-000000000004','f0710000-0000-4000-8000-000000000003',array['PROPIETARIO'],'Activo');

insert into public.dwellings(id,community_id,display_name,responsible_user_id)
values('f0710000-0000-4000-8000-000000000005',
 'f0710000-0000-4000-8000-000000000004','F071-1A',
 'f0710000-0000-4000-8000-000000000003');

-- This vehicle is created BEFORE the monitored incident (not proof of
-- late registration). A genuine later QR scan is the only QR evidence.
insert into public.vehicles(
 id,community_id,dwelling_id,habitual_plate,type,state,slot,qr_token,qr_state
) values(
 'f0710000-0000-4000-8000-000000000006',
 'f0710000-0000-4000-8000-000000000004',
 'f0710000-0000-4000-8000-000000000005',
 'F071QR','Particular','Activo',1,'f071-qr-token','Activo'
);

insert into public.incidents(
 id,community_id,dwelling_id,vehicle_id,type,observed_plate,
 infraction_plate,occurred_at,created_at
) values
 ('f0710000-0000-4000-8000-000000000007',
 'f0710000-0000-4000-8000-000000000004',
 'f0710000-0000-4000-8000-000000000005',
 'f0710000-0000-4000-8000-000000000006',
 'QR no disponible','F071QR','F071QR',
 now()-interval '2 days',now()-interval '2 days'),
 ('f0710000-0000-4000-8000-000000000008',
 'f0710000-0000-4000-8000-000000000004',
 'f0710000-0000-4000-8000-000000000005',
 'f0710000-0000-4000-8000-000000000006',
 'QR no disponible','F071QR','F071QR',
 now()-interval '9 days',now()-interval '9 days');

-- Isolated-only diagnostic: surface the actual DB error instead of suppressing
-- a failed automatic close as a successful scan. Never make this change to
-- the deployed application RPC.
do $f071_diag_patch$
declare
  def text;
  previous text := 'raise warning ''F07.1 safe-close blocked: %, SQLSTATE %'',SQLERRM,SQLSTATE;';
  replacement text := 'raise exception ''F07.1 safe-close blocked: %, SQLSTATE %'',SQLERRM,SQLSTATE;';
begin
  select pg_get_functiondef('public.resolve_parking_control(text,text)'::regprocedure) into def;
  if position(previous in def)=0 then
    raise exception 'F07.1 isolated diagnostic cannot find QR error handler';
  end if;
  execute replace(def,previous,replacement);
end
$f071_diag_patch$;

-- Closing is permitted only for an opening event that was sealed.
-- Fixtures simulate the sealed opening marker; the actual closing snapshot
-- is still produced and checked by the installed SQL trigger.
update public.parking_notification_dispatch d
 set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
   '{official_document}','{"schema":"parking-official-document-v1"}'::jsonb,true)
 where d.community_id='f0710000-0000-4000-8000-000000000004'
   and d.event_type='incident.created'
   and d.entity_id in (
     'f0710000-0000-4000-8000-000000000007',
     'f0710000-0000-4000-8000-000000000008'
   );

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0710000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.resolve_parking_control('QR','f071-qr-token')$$,
 'CONTROL can scan QR before automation is enabled'
);
reset role;
select is((select state from public.incidents
 where id='f0710000-0000-4000-8000-000000000007'),
 'Abierta'::text,'OFF by default: QR scan does not close');

insert into public.community_settings(community_id,key,value) values
 ('f0710000-0000-4000-8000-000000000004','IncidenciaAutoRegularizacionQRActiva','"true"'::jsonb),
 ('f0710000-0000-4000-8000-000000000004','IncidenciaPlazoPropuestaDias','7'::jsonb),
 ('f0710000-0000-4000-8000-000000000004','IncidenciaAutoRegularizacionVehiculoActiva','"true"'::jsonb);

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0710000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.resolve_parking_control('MATRICULA','F071QR')$$,
 'CONTROL plate lookup is not QR regularization'
);
reset role;
select is((select state from public.incidents where id='f0710000-0000-4000-8000-000000000007'),
 'Abierta'::text,'MATRICULA does not close a QR case');

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0710000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
do $diagnose_f071_scan$
begin
  perform public.resolve_parking_control('QR','f071-qr-token');
exception when others then
  raise exception 'F07.1 CONTROL QR LIVE SCAN FAILED: SQLSTATE %, SQLERRM %',
    SQLSTATE,SQLERRM;
end;
$diagnose_f071_scan$;
select pass('CONTROL QR scan succeeds within seven-day window');
reset role;
do $f071_diag_state$
declare
 n integer;
 recent_result text;
 qr_user uuid;
 eligible integer;
 doc_count integer;
begin
  select state into recent_result from public.incidents where id='f0710000-0000-4000-8000-000000000007';
  if recent_result<>'Cerrada' then
    select count(*) into n from public.qr_controls
      where community_id='f0710000-0000-4000-8000-000000000004'
      and vehicle_id='f0710000-0000-4000-8000-000000000006'
      and result='AUTORIZADO';
    select user_id into qr_user from public.qr_controls
      where community_id='f0710000-0000-4000-8000-000000000004'
      order by occurred_at desc limit 1;
    select count(*) into eligible from public.incidents
      where community_id='f0710000-0000-4000-8000-000000000004'
      and vehicle_id='f0710000-0000-4000-8000-000000000006'
      and state='Abierta' and type='QR no disponible'
      and created_at<clock_timestamp()
      and clock_timestamp()<=created_at+interval '7 days';
    select count(*) into doc_count from public.parking_notification_dispatch
     where entity_id='f0710000-0000-4000-8000-000000000007'
       and event_type='incident.created'
       and event_snapshot->'official_document'->>'schema'='parking-official-document-v1';
    raise exception 'F07.1 missing closure: QR controls=%, last actor=%, eligible=%, sealed openings=%',
      n,qr_user,eligible,doc_count;
  end if;
end
$f071_diag_state$;
select is((select state from public.incidents where id='f0710000-0000-4000-8000-000000000007'),
 'Cerrada'::text,'QR valid within 7 days closes incident');
select is((select close_action from public.incidents where id='f0710000-0000-4000-8000-000000000007'),
 'Regularización'::text,'automatic QR close action recorded');
select is((select state from public.incidents where id='f0710000-0000-4000-8000-000000000008'),
 'Abierta'::text,'QR scan after day 7 cannot close historical incident');
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id='f0710000-0000-4000-8000-000000000007'
   and event_type='incident.closed'),1,'automatic QR close has one grouped closing dispatch');
select is((select count(*)::int from public.audit_log
 where entity_id='f0710000-0000-4000-8000-000000000007'
   and action='INCIDENT_QR_AUTO_REGULARIZED'),1,'automatic QR close audited once');

-- Owner and ADMIN genuine vehicle creations are checked with separate plates.
insert into public.incidents(
 id,community_id,dwelling_id,type,observed_plate,infraction_plate,
 occurred_at,created_at
) values
 ('f0710000-0000-4000-8000-000000000009',
 'f0710000-0000-4000-8000-000000000004',
 'f0710000-0000-4000-8000-000000000005',
 'Matrícula no registrada','F071OWN','F071OWN',
 now()-interval '2 days',now()-interval '2 days'),
 ('f0710000-0000-4000-8000-000000000010',
 'f0710000-0000-4000-8000-000000000004',
 'f0710000-0000-4000-8000-000000000005',
 'Matrícula no registrada','F071ADM','F071ADM',
 now()-interval '2 days',now()-interval '2 days'),
 ('f0710000-0000-4000-8000-000000000011',
 'f0710000-0000-4000-8000-000000000004',
 null,'Matrícula no registrada','F071NOH','F071NOH',
 now()-interval '2 days',now()-interval '2 days');

update public.parking_notification_dispatch d
 set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
   '{official_document}','{"schema":"parking-official-document-v1"}'::jsonb,true)
 where d.community_id='f0710000-0000-4000-8000-000000000004'
   and d.event_type='incident.created'
   and d.entity_id in (
     'f0710000-0000-4000-8000-000000000009',
     'f0710000-0000-4000-8000-000000000010'
   );

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0710000-0000-4000-8000-000000000003","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.save_parking_vehicle(
 '{"ID_Vivienda":"f0710000-0000-4000-8000-000000000005",
   "MatriculaHabitual":"F071OWN","Tipo":"Moto"}'::jsonb)$$,
 'OWNER registers a vehicle inside 7-day window'
);
reset role;
select is((select state from public.incidents where id='f0710000-0000-4000-8000-000000000009'),
 'Cerrada'::text,'OWNER registration closes matched incident in window');

set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0710000-0000-4000-8000-000000000002","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.save_parking_vehicle(
 '{"ID_Vivienda":"f0710000-0000-4000-8000-000000000005",
   "MatriculaHabitual":"F071ADM","Tipo":"Moto"}'::jsonb)$$,
 'ADMIN registers a vehicle inside 7-day window'
);
reset role;
select is((select state from public.incidents where id='f0710000-0000-4000-8000-000000000010'),
 'Cerrada'::text,'ADMIN registration closes matched incident in window');

-- Dwelling assignment by itself cannot create a registration candidate or close.
update public.incidents
 set dwelling_id='f0710000-0000-4000-8000-000000000005'
 where id='f0710000-0000-4000-8000-000000000011';
select is((select state from public.incidents where id='f0710000-0000-4000-8000-000000000011'),
 'Abierta'::text,'manual dwelling attribution never triggers automatic closing');

select * from finish();
rollback;
