-- Exclusivamente para base de datos local aislada. ROLLBACK garantiza cero registros permanentes.
begin;
select plan(19);
insert into public.communities(id,slug,name) values
 ('e4100000-0000-4000-8000-000000000001','qr-slot-retention-test','QR slot retention test');
insert into public.dwellings(id,community_id,display_name) values
 ('e4200000-0000-4000-8000-000000000001','e4100000-0000-4000-8000-000000000001','Test QR');
insert into public.vehicles(id,community_id,dwelling_id,habitual_plate,state,slot) values
 ('e4300000-0000-4000-8000-000000000001','e4100000-0000-4000-8000-000000000001','e4200000-0000-4000-8000-000000000001','QRA-111','Activo',1),
 ('e4300000-0000-4000-8000-000000000002','e4100000-0000-4000-8000-000000000001','e4200000-0000-4000-8000-000000000001','QRB-222','Activo',2),
 ('e4300000-0000-4000-8000-000000000003','e4100000-0000-4000-8000-000000000001','e4200000-0000-4000-8000-000000000001','QRC-333','Desasignado',null);
select ok(not exists (
  select 1 from pg_trigger
  where tgrelid = 'public.vehicles'::regclass
    and tgname = 'vehicles_normalize_state_fields'
    and not tgisinternal
), 'No queda el trigger antiguo que borra QR de Desasignados');
select ok((select count(*)=3 from public.vehicles where community_id='e4100000-0000-4000-8000-000000000001' and nullif(qr_token,'') is not null),'Cada vehículo, incluso el de reserva, recibe QR');
select is((select qr_state from public.vehicles where habitual_plate='QRC-333'),'Activo','QR disponible en reserva');
select is((select slot from public.vehicles where habitual_plate='QRC-333'),null,'Reserva no tiene slot');
update public.vehicles set state='Activo',slot=null where habitual_plate='QRC-333';
select is((select state from public.vehicles where habitual_plate='QRC-333'),'Desasignado','Activo sin slot se normaliza a Desasignado');
create temp table saved_qr as select id,qr_token from public.vehicles where community_id='e4100000-0000-4000-8000-000000000001';
update public.vehicles set state='Desasignado',slot=null where habitual_plate='QRA-111';
select is((select qr_token from public.vehicles where habitual_plate='QRA-111'),(select qr_token from saved_qr where id='e4300000-0000-4000-8000-000000000001'),'Liberar plaza conserva QR');
select is((select state from public.vehicles where habitual_plate='QRA-111'),'Desasignado','Sale a reserva');
update public.vehicles set state='Activo',slot=1 where habitual_plate='QRC-333';
select is((select qr_token from public.vehicles where habitual_plate='QRC-333'),(select qr_token from saved_qr where id='e4300000-0000-4000-8000-000000000003'),'Volver a plaza conserva QR');
select is((select slot from public.vehicles where habitual_plate='QRC-333'),1::smallint,'Ocupa plaza 1');
update public.vehicles set qr_state='Revocado' where habitual_plate='QRB-222';
select throws_ok($guard$update public.vehicles set qr_state='Activo' where habitual_plate='QRB-222'$guard$,'QR revocado: requiere emitir un token nuevo.','Revocar no permite restaurar el mismo QR por edicion');
update public.vehicles set state='Suspendido',slot=null where habitual_plate='QRB-222';
select is((select qr_token from public.vehicles where habitual_plate='QRB-222'),null,'Suspension destruye token QR');
select is((select qr_state from public.vehicles where habitual_plate='QRB-222'),'Revocado','Suspension marca revocacion');
select is((select slot from public.vehicles where habitual_plate='QRB-222'),null,'Suspension libera plaza');
select ok(not exists (select 1 from public.vehicles where qr_token=(select qr_token from saved_qr where id='e4300000-0000-4000-8000-000000000002')),'QR antiguo no funciona');
select throws_ok($$update public.vehicles set state='Desasignado' where habitual_plate='QRB-222'$$,'Para volver a habilitar un vehículo suspendido, debe aprobarse una solicitud de activación.','Sin aprobacion no se levanta suspension');
update public.vehicles set state='Baja' where habitual_plate='QRB-222';
select is((select qr_state from public.vehicles where habitual_plate='QRB-222'),'Revocado','Baja sigue revocada');
select throws_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e4100000-0000-4000-8000-000000000001','e4300000-0000-4000-8000-000000000003','QRB-222',date '2026-12-12',date '2026-12-12')$$,'La matrícula temporal coincide con un vehículo ya registrado en esta comunidad, independientemente de su estado.','Matricula registrada nunca es temporal');
select set_config('app.allow_vehicle_reactivation','1',true);
update public.vehicles set state='Desasignado',qr_token=null,qr_state=null where habitual_plate='QRB-222';
select ok((select qr_token from public.vehicles where habitual_plate='QRB-222') is not null
  and (select qr_token from public.vehicles where habitual_plate='QRB-222') is distinct from
  (select qr_token from saved_qr where id='e4300000-0000-4000-8000-000000000002'),
  'Tras aprobacion, la reactivacion emite QR nuevo y no recupera el viejo');
select is((select slot from public.vehicles where habitual_plate='QRB-222'),null,'Reactivacion deja coche sin plaza');
select * from finish();
rollback;
