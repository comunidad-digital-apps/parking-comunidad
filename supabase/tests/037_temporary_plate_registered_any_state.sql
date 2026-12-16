-- Solo fixtures locales y transacción con ROLLBACK; no ejecutar en proyecto compartido.
begin;
select plan(8);

insert into public.communities(id,slug,name) values
 ('e1000000-0000-4000-8000-000000000001','temp-plate-guard-test-a','Temporal plate guard A'),
 ('e1000000-0000-4000-8000-000000000002','temp-plate-guard-test-b','Temporal plate guard B');

insert into public.dwellings(id,community_id,legacy_id,display_name) values
 ('e2000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','TEMP-GUARD-A1','A1'),
 ('e2000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000001','TEMP-GUARD-A2','A2'),
 ('e2000000-0000-4000-8000-000000000003','e1000000-0000-4000-8000-000000000002','TEMP-GUARD-B1','B1');

insert into public.vehicles(id,community_id,dwelling_id,habitual_plate,state,slot) values
 ('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e2000000-0000-4000-8000-000000000001','BASE-001','Activo',1),
 ('e3000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000001','e2000000-0000-4000-8000-000000000002','AB123','Activo',1),
 ('e3000000-0000-4000-8000-000000000003','e1000000-0000-4000-8000-000000000002','e2000000-0000-4000-8000-000000000003','OUT-001','Activo',1);

-- Una matrícula habitual de otra ficha de la misma comunidad se bloquea
-- también si se escribe con guiones/espacios o cambia de estado.
select throws_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','ab-123',date '2026-12-12',date '2026-12-12')$$, 'La matrícula temporal coincide con un vehículo ya registrado en esta comunidad, independientemente de su estado.', 'Activo: matrícula temporal duplicada bloqueada');
update public.vehicles set state='Desasignado' where id='e3000000-0000-4000-8000-000000000002';
select throws_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','AB 123',date '2026-12-12',date '2026-12-12')$$, 'La matrícula temporal coincide con un vehículo ya registrado en esta comunidad, independientemente de su estado.', 'Desasignado: matrícula temporal duplicada bloqueada');
update public.vehicles set state='Suspendido' where id='e3000000-0000-4000-8000-000000000002';
select throws_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','ab-123',date '2026-12-12',date '2026-12-12')$$, 'La matrícula temporal coincide con un vehículo ya registrado en esta comunidad, independientemente de su estado.', 'Suspendido: matrícula temporal duplicada bloqueada');
update public.vehicles set state='Baja' where id='e3000000-0000-4000-8000-000000000002';
select throws_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','AB123',date '2026-12-12',date '2026-12-12')$$, 'La matrícula temporal coincide con un vehículo ya registrado en esta comunidad, independientemente de su estado.', 'Baja: matrícula temporal duplicada bloqueada');

-- La habitual propia continúa prohibida.
select throws_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','base001',date '2026-12-14',date '2026-12-14')$$, 'La matrícula temporal debe ser distinta de la habitual.', 'No permite la habitual del vehículo destinatario');

-- Una matrícula registrada solo en otra comunidad no bloquea.
select lives_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','OUT-001',date '2026-12-12',date '2026-12-12')$$, 'Matrícula de otra comunidad permitida');
select lives_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','VISITOR-778',date '2026-12-13',date '2026-12-13')$$, 'Matrícula nueva permitida, incluso por un día');
select throws_ok($$insert into public.temporary_periods(community_id,vehicle_id,temporary_plate,starts_at,ends_at) values ('e1000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','VISITOR-779',date '2026-12-12',date '2026-12-12')$$, 'Este período se solapa con otro período temporal del mismo vehículo.', 'Se conserva bloqueo de solapamiento');

select * from finish();
rollback;
