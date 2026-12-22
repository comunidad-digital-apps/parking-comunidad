-- F10/F06.2 after PR #225 merge: READ ONLY production compatibility inventory.
-- Does NOT install migrations, send mail, change flags or touch incident state.
select
  to_regclass('private.parking_owner_regularization_candidates') is not null
    as owner_candidate_table_installed,
  to_regprocedure('private.parking_capture_owner_vehicle_regularization()') is not null
    as owner_candidate_trigger_function_installed,
  exists (
    select 1 from pg_trigger t
    join pg_class c on c.oid=t.tgrelid
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='vehicles'
      and t.tgname='zz_parking_owner_vehicle_regularization'
      and not t.tgisinternal and t.tgenabled <> 'D'
  ) as owner_candidate_trigger_enabled,
  to_regprocedure('public.incident_can_regularize(uuid[])') is not null
    as eligibility_rpc_installed,
  to_regprocedure('public.close_parking_incident(uuid,text,text)') is not null
    as closure_rpc_installed;

-- Migration versions may remain unregistered when SQL Editor was used.
select
  v.version,
  exists (select 1 from supabase_migrations.schema_migrations sm
          where sm.version=v.version) as registered_in_cli_history
from (values
 ('20261220014205'),
 ('20261221150817'),
 ('20261222233000')
) v(version)
order by v.version;
