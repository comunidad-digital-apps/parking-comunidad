-- Disposable postgres:16 database ONLY. Minimal shape to compile actual staged RPC.
\set ON_ERROR_STOP on
CREATE SCHEMA private;
CREATE SCHEMA auth;
CREATE SCHEMA storage;
CREATE ROLE service_role NOLOGIN;
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE
 AS $$ SELECT nullif(current_setting('request.jwt.claim.role',true),'') $$;
CREATE TABLE public.incidents(
 id uuid PRIMARY KEY,community_id uuid NOT NULL,state text NOT NULL,
 closed_at timestamptz,merged_into_incident_id uuid
);
CREATE TABLE public.parking_notification_dispatch(
 id uuid PRIMARY KEY,community_id uuid NOT NULL,entity_id uuid NOT NULL,
 event_type text NOT NULL,event_at timestamptz NOT NULL,
 state text NOT NULL,release_state text NOT NULL,origin text NOT NULL,
 attachment_path text,event_snapshot jsonb NOT NULL,
 attempts integer NOT NULL DEFAULT 1,sent_at timestamptz
);
CREATE TABLE public.audit_log(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),community_id uuid NOT NULL,
 action text NOT NULL,entity text NOT NULL,entity_id text,
 field text,previous_value text,new_value text,observations text,
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE private.parking_f11_4_historical_close_archive(incident_id uuid PRIMARY KEY);
CREATE TABLE storage.objects(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),bucket_id text NOT NULL,
 name text NOT NULL,metadata jsonb NOT NULL,
 UNIQUE(bucket_id,name)
);
GRANT USAGE ON SCHEMA private TO service_role;
INSERT INTO public.incidents(id,community_id,state,closed_at)
VALUES ('bfbabee0-8795-410b-b934-af9264896cf3',
 '11111111-1111-4111-8111-111111111111','Cerrada',
 '2026-12-17T09:53:37.798291+00'::timestamptz);
INSERT INTO public.parking_notification_dispatch(
 id,community_id,entity_id,event_type,event_at,state,release_state,origin,event_snapshot,sent_at
) VALUES (
 'b55f9540-50a6-4278-89b1-ce69739b6164',
 '11111111-1111-4111-8111-111111111111',
 'bfbabee0-8795-410b-b934-af9264896cf3',
 'incident.closed','2026-12-17T09:53:37.798291+00'::timestamptz,
 'sent','approved','live',
 jsonb_build_object('official_document',jsonb_build_object(
   'schema','parking-official-document-v1',
   'community_id','11111111-1111-4111-8111-111111111111',
   'entity_id','bfbabee0-8795-410b-b934-af9264896cf3',
   'event_type','incident.closed',
   'event_at','2026-12-17T09:53:37.798291+00'
 )),'2026-12-17T09:54:01+00'::timestamptz
);
INSERT INTO storage.objects(bucket_id,name,metadata) VALUES
 ('parking-private-reports',
  '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/informe-oficial.pdf',
  '{"size":533548}'::jsonb),
 ('parking-private-reports',
  '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf',
  '{"size":533548}'::jsonb);
