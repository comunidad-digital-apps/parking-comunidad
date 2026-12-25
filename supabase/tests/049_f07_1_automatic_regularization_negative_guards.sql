-- F07.1 negative E2E. Only run through supabase test db on isolated CI
-- PostgreSQL (never SQL Editor or the shared PRE/PRO Supabase database).
-- All people, vehicles, incidents and dispatches below are synthetic.
begin;
select plan(36);

insert into auth.users(
 id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
 raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
 confirmation_token,email_change,email_change_token_new,recovery_token
) values
('f0730000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f073-control@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
('f0730000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f073-owner@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),
('f0730000-0000-4000-8000-000000000016','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f073-admin@example.invalid','',now(),'{}','{}',now(),now(),'','','','');

insert into public.communities(id,slug,name)
values('f0730000-0000-4000-8000-000000000003','f073-negatives','F07.1 isolated negative cases');
insert into public.community_members(community_id,user_id,roles,state) values
('f0730000-0000-4000-8000-000000000003','f0730000-0000-4000-8000-000000000001',array['CONTROL'],'Activo'),
('f0730000-0000-4000-8000-000000000003','f0730000-0000-4000-8000-000000000002',array['PROPIETARIO'],'Activo'),
('f0730000-0000-4000-8000-000000000003','f0730000-0000-4000-8000-000000000016',array['ADMIN'],'Activo');
insert into public.dwellings(id,community_id,display_name,responsible_user_id)
values('f0730000-0000-4000-8000-000000000004',
'f0730000-0000-4000-8000-000000000003','F073-A',
'f0730000-0000-4000-8000-000000000002');

-- Vehicle pre-exists all the incidents: vehicle registration is not QR proof.
insert into public.vehicles(
 id,community_id,dwelling_id,habitual_plate,type,state,slot,qr_token,qr_state
) values(
 'f0730000-0000-4000-8000-000000000005',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'F073QR','Particular','Activo',1,'f073-qr-valid','Activo'
);

-- 006: sole eligible QR case, 007: unrelated vehicle (NULL),
-- 008: unsealed opening, 009: past 7-day window.
insert into public.incidents(
 id,community_id,dwelling_id,vehicle_id,type,observed_plate,
 infraction_plate,occurred_at,created_at
) values
('f0730000-0000-4000-8000-000000000006',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'f0730000-0000-4000-8000-000000000005',
 'QR no disponible','F073QR','F073QR',now()-interval '2 days',now()-interval '2 days'),
('f0730000-0000-4000-8000-000000000007',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 null,
 'QR no disponible','F073QR','F073QR',now()-interval '2 days',now()-interval '2 days'),
('f0730000-0000-4000-8000-000000000008',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'f0730000-0000-4000-8000-000000000005',
 'QR no disponible','F073QR','F073QR',now()-interval '2 days',now()-interval '2 days'),
('f0730000-0000-4000-8000-000000000009',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'f0730000-0000-4000-8000-000000000005',
 'QR no disponible','F073QR','F073QR',now()-interval '9 days',now()-interval '9 days');

-- Only 006, 007, 009 have synthetic officially sealed openings.
-- The absence of the seal on 008 is deliberately asserted.
update public.parking_notification_dispatch d
  set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
      '{official_document}','{"schema":"parking-official-document-v1"}'::jsonb,true)
 where d.community_id='f0730000-0000-4000-8000-000000000003'
   and d.event_type='incident.created'
   and d.entity_id in (
     'f0730000-0000-4000-8000-000000000006'::uuid,
     'f0730000-0000-4000-8000-000000000007'::uuid,
     'f0730000-0000-4000-8000-000000000009'::uuid
   );

select is((select count(*)::int from public.parking_notification_dispatch d
    where d.entity_id='f0730000-0000-4000-8000-000000000008'
      and d.event_type='incident.created'
      and d.event_snapshot->'official_document'->>'schema'='parking-official-document-v1'),
 0,'fixture: unsealed QR opening has no official document marker');

insert into public.community_settings(community_id,key,value) values
('f0730000-0000-4000-8000-000000000003','IncidenciaAutoRegularizacionQRActiva','"true"'::jsonb),
('f0730000-0000-4000-8000-000000000003','IncidenciaAutoRegularizacionVehiculoActiva','"true"'::jsonb),
('f0730000-0000-4000-8000-000000000003','IncidenciaPlazoPropuestaDias','7'::jsonb);

-- OWNER is explicitly rejected by the scanner, even when auto-close is ON.
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000002","role":"authenticated","iat":2000000000}',true);
do $owner_denied$
declare rejected boolean:=false;
begin
  begin
    perform public.resolve_parking_control('QR','f073-qr-valid');
  exception when others then
    if SQLERRM = 'No tienes permisos de control.' then
      rejected:=true;
    else
      raise;
    end if;
  end;
  if not rejected then
    raise exception 'F07.1 negative: OWNER scanner must be rejected';
  end if;
end
$owner_denied$;
reset role;
select pass('OWNER without CONTROL role cannot scan QR');
select is((select count(*)::int from public.qr_controls
  where community_id='f0730000-0000-4000-8000-000000000003'),
 0,'unauthorized OWNER created no QR-control evidence');
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000006'),
 'Abierta'::text,'unauthorized OWNER never closes QR case');

-- ADMIN without CONTROL is forbidden from both QR scan and plate lookup.
-- Check the genuine SECURITY DEFINER RPC, not merely the hidden UI menu.
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000016","role":"authenticated","iat":2000000000}',true);
do $admin_scanner_denied$
declare
  kinds text[] := array['QR','MATRICULA'];
  values text[] := array['f073-qr-valid','F073QR'];
  i integer;
  forbidden boolean;
begin
  for i in 1..2 loop
    forbidden:=false;
    begin
      perform public.resolve_parking_control(kinds[i],values[i]);
    exception when others then
      if SQLERRM='No tienes permisos de control.' then
        forbidden:=true;
      else
        raise;
      end if;
    end;
    if not forbidden then
      raise exception 'F07.1: ADMIN without CONTROL unexpectedly performed %', kinds[i];
    end if;
  end loop;
end
$admin_scanner_denied$;
reset role;
select pass('ADMIN without CONTROL is denied QR scanner and plate lookup');
select is((select count(*)::int from public.qr_controls
 where community_id='f0730000-0000-4000-8000-000000000003'
   and user_id='f0730000-0000-4000-8000-000000000016'),0,
 'denied ADMIN scan does not generate QR evidence');
select is((select count(*)::int from public.plate_controls
 where community_id='f0730000-0000-4000-8000-000000000003'
   and user_id='f0730000-0000-4000-8000-000000000016'),0,
 'denied ADMIN lookup does not generate plate evidence');
select is((select state from public.incidents
 where id='f0730000-0000-4000-8000-000000000006'),
 'Abierta'::text,'ADMIN without CONTROL cannot close a QR incident');
select is((select count(*)::int from public.audit_log
 where entity_id='f0730000-0000-4000-8000-000000000006'
   and action='INCIDENT_QR_AUTO_REGULARIZED'),0,
 'denied ADMIN attempts produce no QR auto-close audit');

-- QR revoked: CONTROL can record the rejection, but it is not valid evidence.
update public.vehicles set qr_state='Revocado'
where id='f0730000-0000-4000-8000-000000000005';
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select is((public.resolve_parking_control('QR','f073-qr-valid')->>'status'),
 'QR REVOCADO'::text,'revoked QR scan is not AUTHORIZED');
reset role;
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000006'),
 'Abierta'::text,'revoked QR never triggers automatic close');

-- Re-activating a revoked QR REQUIRES a newly issued token.
-- A previous CI attempt correctly failed when the old token was reused.
update public.vehicles set qr_state='Activo',qr_token='f073-qr-rotated'
where id='f0730000-0000-4000-8000-000000000005';
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select is((public.resolve_parking_control('QR','f073-qr-valid')->>'status'),
 'QR NO ENCONTRADO'::text,'old revoked token is never authorized after rotation');
select is((public.resolve_parking_control('QR','f073-qr-rotated')->>'status'),
 'AUTORIZADO'::text,'genuine CONTROL scan with newly issued QR is authorized');
reset role;
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000006'),
 'Cerrada'::text,'only eligible sealed QR case closes');
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000007'),
 'Abierta'::text,'same plate without matching vehicle is not sufficient');
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000008'),
 'Abierta'::text,'unsealed QR opening is not automatically closed');
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000009'),
 'Abierta'::text,'late QR scan after day 7 never closes');
select is((select count(*)::int from public.audit_log
  where entity_id='f0730000-0000-4000-8000-000000000006'
    and action='INCIDENT_QR_AUTO_REGULARIZED'),1,
 'exactly one QR automatic close audit entry');
select is((select count(*)::int from public.parking_notification_dispatch
  where entity_id='f0730000-0000-4000-8000-000000000006'
    and event_type='incident.closed'),1,
 'QR automatic close creates one grouped closing dispatch');

-- Two eligible open incidents for the same QR. Evidence is ambiguous.
insert into public.incidents(
 id,community_id,dwelling_id,vehicle_id,type,observed_plate,
 infraction_plate,occurred_at,created_at
) values
('f0730000-0000-4000-8000-000000000010',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'f0730000-0000-4000-8000-000000000005',
 'QR no disponible','F073QR','F073QR',now()-interval '2 days',now()-interval '2 days'),
('f0730000-0000-4000-8000-000000000011',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'f0730000-0000-4000-8000-000000000005',
 'QR no disponible','F073QR','F073QR',now()-interval '2 days',now()-interval '2 days');
update public.parking_notification_dispatch d
  set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
     '{official_document}','{"schema":"parking-official-document-v1"}'::jsonb,true)
 where d.community_id='f0730000-0000-4000-8000-000000000003'
   and d.event_type='incident.created'
   and d.entity_id in ('f0730000-0000-4000-8000-000000000010'::uuid,
                       'f0730000-0000-4000-8000-000000000011'::uuid);
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select is((public.resolve_parking_control('QR','f073-qr-rotated')->>'status'),
 'AUTORIZADO'::text,'CONTROL can scan QR even with two ambiguous cases');
reset role;
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000010'),
 'Abierta'::text,'ambiguous QR case A stays open');
select is((select state from public.incidents
  where id='f0730000-0000-4000-8000-000000000011'),
 'Abierta'::text,'ambiguous QR case B stays open');
select is((select count(*)::int from public.audit_log
 where entity_id in ('f0730000-0000-4000-8000-000000000010'::uuid,
                     'f0730000-0000-4000-8000-000000000011'::uuid)
 and action='INCIDENT_QR_AUTO_REGULARIZED'),0,
 'ambiguous QR events do not create auto-close audit');
select is((select count(*)::int from public.parking_notification_dispatch
 where entity_id in ('f0730000-0000-4000-8000-000000000010'::uuid,
                     'f0730000-0000-4000-8000-000000000011'::uuid)
 and event_type='incident.closed'),0,
 'ambiguous QR events do not create closing dispatch');

-- OWNER registration after 7 days is real evidence, but cannot auto-close.
insert into public.incidents(
 id,community_id,dwelling_id,type,observed_plate,infraction_plate,
 occurred_at,created_at
) values
('f0730000-0000-4000-8000-000000000012',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'Matrícula no registrada','F073OLD','F073OLD',
 now()-interval '9 days',now()-interval '9 days');
update public.parking_notification_dispatch d
  set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
     '{official_document}','{"schema":"parking-official-document-v1"}'::jsonb,true)
 where d.community_id='f0730000-0000-4000-8000-000000000003'
   and d.entity_id='f0730000-0000-4000-8000-000000000012'
   and d.event_type='incident.created';
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000002","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.save_parking_vehicle(
 '{"ID_Vivienda":"f0730000-0000-4000-8000-000000000004",
 "MatriculaHabitual":"F073OLD","Tipo":"Moto"}'::jsonb)$$,
 'OWNER can register a vehicle after the closure window');
reset role;
select is((select state from public.incidents
 where id='f0730000-0000-4000-8000-000000000012'),
 'Abierta'::text,'OWNER registration after day 7 does not auto-close');

-- Two incidents with the same registered plate: do not choose arbitrarily.
insert into public.incidents(
 id,community_id,dwelling_id,type,observed_plate,infraction_plate,
 occurred_at,created_at
) values
('f0730000-0000-4000-8000-000000000013',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'Matrícula no registrada','F073DUP','F073DUP',
 now()-interval '2 days',now()-interval '2 days'),
('f0730000-0000-4000-8000-000000000014',
 'f0730000-0000-4000-8000-000000000003',
 'f0730000-0000-4000-8000-000000000004',
 'Matrícula no registrada','F073DUP','F073DUP',
 now()-interval '2 days',now()-interval '2 days');
update public.parking_notification_dispatch d
  set event_snapshot=jsonb_set(coalesce(d.event_snapshot,'{}'::jsonb),
     '{official_document}','{"schema":"parking-official-document-v1"}'::jsonb,true)
 where d.community_id='f0730000-0000-4000-8000-000000000003'
   and d.entity_id in ('f0730000-0000-4000-8000-000000000013'::uuid,
                       'f0730000-0000-4000-8000-000000000014'::uuid)
   and d.event_type='incident.created';
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000002","role":"authenticated","iat":2000000000}',true);
select lives_ok(
 $$select public.save_parking_vehicle(
 '{"ID_Vivienda":"f0730000-0000-4000-8000-000000000004",
 "MatriculaHabitual":"F073DUP","Tipo":"Moto"}'::jsonb)$$,
 'OWNER can register a vehicle even when open cases are ambiguous');
reset role;
select is((select state from public.incidents
 where id='f0730000-0000-4000-8000-000000000013'),
 'Abierta'::text,'ambiguous registration case A remains open');
select is((select state from public.incidents
 where id='f0730000-0000-4000-8000-000000000014'),
 'Abierta'::text,'ambiguous registration case B remains open');
select is((select count(*)::int from public.audit_log
 where entity_id in ('f0730000-0000-4000-8000-000000000013'::uuid,
                     'f0730000-0000-4000-8000-000000000014'::uuid)
   and action='INCIDENT_VEHICLE_AUTO_REGULARIZED'),0,
 'ambiguous OWNER registration never emits auto-close audit');

-- Assigning housing manually is never owner registration evidence.
insert into public.incidents(
 id,community_id,dwelling_id,type,observed_plate,infraction_plate,
 occurred_at,created_at
) values(
 'f0730000-0000-4000-8000-000000000015',
 'f0730000-0000-4000-8000-000000000003',null,
 'Matrícula no registrada','F073MAN','F073MAN',
 now()-interval '2 days',now()-interval '2 days');
update public.incidents
  set dwelling_id='f0730000-0000-4000-8000-000000000004'
 where id='f0730000-0000-4000-8000-000000000015';
select is((select state from public.incidents
 where id='f0730000-0000-4000-8000-000000000015'),
 'Abierta'::text,'manual housing attribution is not regularization evidence');

-- An administrator explicitly granted CONTROL may use the scanner.
-- These ambiguous cases cannot close due to the one-candidate invariant.
update public.community_members set roles=array['ADMIN','CONTROL']::text[]
 where community_id='f0730000-0000-4000-8000-000000000003'
   and user_id='f0730000-0000-4000-8000-000000000016';
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f0730000-0000-4000-8000-000000000016","role":"authenticated","iat":2000000000}',true);
select is((public.resolve_parking_control('QR','f073-qr-rotated')->>'status'),
 'AUTORIZADO'::text,'ADMIN+CONTROL can scan a current valid QR');
select is((public.resolve_parking_control('MATRICULA','F073QR')->>'status'),
 'AUTORIZADO'::text,'ADMIN+CONTROL can look up a habitual plate');
reset role;
select is((select state from public.incidents
 where id='f0730000-0000-4000-8000-000000000010'),
 'Abierta'::text,'even with CONTROL the two ambiguous incidents remain open');

-- Assert both automatic pathways still explicitly block historically archived cases.
select ok(position('private.parking_f11_4_historical_close_archive' in
  pg_get_functiondef('public.resolve_parking_control(text,text)'::regprocedure))>0,
 'QR automatic closure excludes historical archive');
select ok(position('private.parking_f11_4_historical_close_archive' in
  pg_get_functiondef('private.parking_f07_auto_close_registration()'::regprocedure))>0,
 'vehicle automatic closure excludes historical archive');

select * from finish();
rollback;
