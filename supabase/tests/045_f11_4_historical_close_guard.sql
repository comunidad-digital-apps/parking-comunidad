-- Verify F11.4 historical reclosure prevention under the existing ADMIN role.
-- Isolated PostgreSQL only. No live migrations or messages.
begin;
select plan(5);
insert into auth.users (
 id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
 raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
 confirmation_token,email_change,email_change_token_new,recovery_token
) values (
 'f1140000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated','f114-admin@example.invalid','',now(),
 '{}','{}',now(),now(),'','','',''
);
insert into public.communities(id,slug,name)
 values ('f1140000-0000-4000-8000-000000000002','f114-guard-test','F11.4 closure guard');
insert into public.community_members(community_id,user_id,roles,state) values
 ('f1140000-0000-4000-8000-000000000002',
  'f1140000-0000-4000-8000-000000000001',array['ADMIN'],'Activo');
insert into public.incidents(
 id,community_id,type,observed_plate,infraction_plate,state,closed_at,close_action,close_comment
) values (
 'f1140000-0000-4000-8000-000000000003',
 'f1140000-0000-4000-8000-000000000002',
 'Matrícula no registrada','F114GUA','F114GUA','Abierta',
 now()-interval '3 days','Sin actuación','Cierre histórico'
);
select is((select state from public.incidents where id='f1140000-0000-4000-8000-000000000003'),
 'Abierta'::text,'historical incident can remain open');
set local role authenticated;
select set_config('request.jwt.claims',
 '{"sub":"f1140000-0000-4000-8000-000000000001","role":"authenticated","iat":2000000000}',true);
select throws_ok(
 $$select public.close_parking_incident(
 'f1140000-0000-4000-8000-000000000003','Sin actuación','Segundo cierre no permitido')$$,
 'Incidencia con cierre histórico: segundo cierre bloqueado hasta F11.4.',
 'ADMIN cannot overwrite original closure episode'
);
select throws_ok(
 $$select public.close_parking_incident(
 'f1140000-0000-4000-8000-000000000003','Regularización','Cierre no permitido')$$,
 'Incidencia con cierre histórico: segundo cierre bloqueado hasta F11.4.',
 'regularization cannot bypass historical closure guard'
);
reset role;
select is((select state from public.incidents where id='f1140000-0000-4000-8000-000000000003'),
 'Abierta'::text,'historical incident remains open');
select is((select close_action from public.incidents where id='f1140000-0000-4000-8000-000000000003'),
 'Sin actuación'::text,'historical closure action unchanged');
select * from finish();
rollback;
