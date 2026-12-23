-- DOC-01 1713MST POST-INSTALL VERIFICATION - READ ONLY
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout='10s';
SELECT to_regprocedure('private.parking_doc01_bind_1713mst_event(uuid,text,text,text)') IS NOT NULL AS rpc_exists,
       coalesce((SELECT prosecdef FROM pg_proc
          WHERE oid=to_regprocedure('private.parking_doc01_bind_1713mst_event(uuid,text,text,text)')),false) AS security_definer,
       has_function_privilege('service_role','private.parking_doc01_bind_1713mst_event(uuid,text,text,text)','EXECUTE') AS service_role_can_execute,
       has_function_privilege('anon','private.parking_doc01_bind_1713mst_event(uuid,text,text,text)','EXECUTE') AS anon_can_execute,
       has_function_privilege('authenticated','private.parking_doc01_bind_1713mst_event(uuid,text,text,text)','EXECUTE') AS authenticated_can_execute,
       (SELECT data_type FROM information_schema.columns WHERE table_schema='public'
         AND table_name='audit_log' AND column_name='entity_id') AS audit_entity_id_type;
ROLLBACK;
