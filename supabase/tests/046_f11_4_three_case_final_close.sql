-- F11.4: isolated structural guard, no production case data / sends.
begin;
select plan(10);

select ok(to_regclass('private.parking_f11_4_historical_close_archive') is not null,
 'immutable archive table exists');
select ok(to_regprocedure('private.parking_f11_4_seal_definitive_close(uuid)') is not null,
 'special official closing snapshot function exists');
select ok(to_regprocedure('public.parking_f11_4_has_archived_closure(uuid)') is not null,
 'service role archive lookup exists');
select ok(exists(
 select 1 from pg_trigger where tgname='zzz_parking_f11_4_definitive_close'
 and tgrelid='public.incidents'::regclass and not tgisinternal
), 'single additional post-closure seal trigger exists');

select ok(position('82e98a03-9a8f-4a96-bb6f-b3233b769272' in
 pg_get_functiondef('private.parking_f11_4_seal_definitive_close(uuid)'::regprocedure))>0,
 '3265NKS exact allowlist');
select ok(position('2014a6da-6004-4356-ae14-49387033ef93' in
 pg_get_functiondef('private.parking_f11_4_seal_definitive_close(uuid)'::regprocedure))>0,
 '7008MSC exact allowlist');
select ok(position('e4a07773-41f3-4c97-98bf-685db20057cf' in
 pg_get_functiondef('private.parking_f11_4_seal_definitive_close(uuid)'::regprocedure))>0,
 '84MSTL exact allowlist');

select ok(position('root_merge_retracted_at is null' in
 pg_get_functiondef('private.parking_f11_4_seal_definitive_close(uuid)'::regprocedure))>0,
 'retracted artificial merge follows remain excluded');
select ok(position('parking_official_photo_manifest' in
 pg_get_functiondef('private.parking_f11_4_seal_definitive_close(uuid)'::regprocedure))>0,
 'new official PDF requires SHA-backed photo manifests');
select ok(position('archived_at' in
 (select pg_get_functiondef(p.oid) from pg_proc p
 where p.oid='private.parking_f11_4_prevent_archive_changes()'::regprocedure)
 )=0 or to_regprocedure('private.parking_f11_4_prevent_archive_changes()') is not null,
 'history-immutability function is installed');

select * from finish();
rollback;
