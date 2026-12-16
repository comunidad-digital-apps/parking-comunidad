-- Local pgTAP contract tests. Never run against shared PRE/PRO.
-- Authenticated end-to-end ROOT/CONTROL scenario remains a manual acceptance gate.
begin;
select plan(13);
select has_function('private','parking_incident_actor',array['uuid'],'ROOT incident actor helper exists');
select ok((select prosecdef from pg_proc where oid='private.parking_incident_actor(uuid)'::regprocedure),'helper retains SECURITY DEFINER');
select is((select provolatile::text from pg_proc where oid='private.parking_incident_actor(uuid)'::regprocedure),'s','helper remains STABLE');
select ok((select exists(select 1 from unnest(p.proconfig) as cfg(kv)
 where split_part(kv,'=',1)='search_path' and btrim(split_part(kv,'=',2),' "')='')
 from pg_proc p where p.oid='private.parking_incident_actor(uuid)'::regprocedure),'empty search_path');
select ok(not has_function_privilege('anon','private.parking_incident_actor(uuid)','EXECUTE'),'anon cannot call private helper');
select ok(not has_function_privilege('authenticated','private.parking_incident_actor(uuid)','EXECUTE'),'authenticated cannot call private helper directly');
select ok(position('private.is_root()' in pg_get_functiondef('private.parking_incident_actor(uuid)'::regprocedure))>0,'ROOT branch remains explicit');
select ok(position('private.technical_root_accounts' in pg_get_functiondef('private.parking_incident_actor(uuid)'::regprocedure))>0,'ROOT matches trusted technical table');
select ok(position('lower(btrim(t.login_email))' in pg_get_functiondef('private.parking_incident_actor(uuid)'::regprocedure))>0,'visible ROOT login email used');
select ok(position('cm.community_id = p_community_id' in pg_get_functiondef('private.parking_incident_actor(uuid)'::regprocedure))>0,'CONTROL membership restricted to same community');
select ok(position('v_matches <> 1' in pg_get_functiondef('private.parking_incident_actor(uuid)'::regprocedure))>0,'ambiguous or missing ROOT match fails closed');
select ok(position('RETURN v_control_uid' in pg_get_functiondef('private.parking_incident_actor(uuid)'::regprocedure))>0,'ROOT returns functional CONTROL author');
select ok(position('RETURN v_uid' in pg_get_functiondef('private.parking_incident_actor(uuid)'::regprocedure))>0,'non-ROOT returns authenticated member');
select * from finish();
rollback;
