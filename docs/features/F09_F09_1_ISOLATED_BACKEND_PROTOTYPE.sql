-- F09/F09.1 / POSTGRES ISOLATED PROTOTYPE ONLY
-- Deliberately OUTSIDE supabase/migrations. DO NOT apply to shared PRE/PRO database.
-- Based on the actual function definitions supplied on 19 December 2026.
-- This script deliberately ends in ROLLBACK. Promote only after isolated
-- integration tests, independent privilege review and explicit DB approval.
BEGIN;

CREATE TABLE public.incident_dwelling_references (
  incident_id uuid PRIMARY KEY REFERENCES public.incidents(id),
  community_id uuid NOT NULL REFERENCES public.communities(id),
  dwelling_id uuid,
  status text NOT NULL CHECK (status IN ('suggested','withdrawn')),
  revision bigint NOT NULL CHECK (revision > 0),
  initial_source text NOT NULL CHECK (initial_source IN ('CONTROL_CREATE','ROOT_CORRECTION')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  changed_by uuid NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT f09_reference_state CHECK (
    (status='suggested' AND dwelling_id IS NOT NULL)
    OR (status='withdrawn' AND dwelling_id IS NULL)
  )
);
CREATE INDEX incident_dwelling_references_community_idx
 ON public.incident_dwelling_references(community_id, dwelling_id);

CREATE TABLE public.incident_dwelling_reference_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.incidents(id),
  community_id uuid NOT NULL REFERENCES public.communities(id),
  operation text NOT NULL CHECK (operation IN ('ADD','REPLACE','WITHDRAW')),
  previous_dwelling_id uuid,
  new_dwelling_id uuid,
  reason text NOT NULL CHECK (char_length(btrim(reason))>=8),
  source text NOT NULL CHECK (source IN ('CONTROL_CREATE','ROOT_CORRECTION')),
  actor_id uuid NOT NULL,
  revision bigint NOT NULL CHECK (revision > 0),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (incident_id,revision),
  CONSTRAINT f09_event_shape CHECK (
    (operation='WITHDRAW' AND previous_dwelling_id IS NOT NULL AND new_dwelling_id IS NULL)
    OR (operation='ADD' AND previous_dwelling_id IS NULL AND new_dwelling_id IS NOT NULL)
    OR (operation='REPLACE' AND previous_dwelling_id IS NOT NULL AND new_dwelling_id IS NOT NULL
       AND previous_dwelling_id <> new_dwelling_id)
  )
);
CREATE INDEX incident_dwelling_reference_events_history_idx
 ON public.incident_dwelling_reference_events(community_id,incident_id,revision DESC);

ALTER TABLE public.incident_dwelling_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_dwelling_reference_events ENABLE ROW LEVEL SECURITY;
-- Deliberately NO FORCE RLS: the trusted SECURITY DEFINER function owner must
-- be able to access the tables after explicit role/community checks. Default
-- RLS deny + no direct grants for authenticated/anon; validate owner/BYPASSRLS.
REVOKE ALL ON TABLE public.incident_dwelling_references FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.incident_dwelling_reference_events FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.f09_reject_event_modification()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'F09 audit events are append-only';
END;
$$;
CREATE TRIGGER f09_events_no_update_or_delete
 BEFORE UPDATE OR DELETE ON public.incident_dwelling_reference_events
 FOR EACH ROW EXECUTE FUNCTION private.f09_reject_event_modification();

-- Wrapper preserves existing save_parking_incident_candidates behavior.
-- If no reference is supplied, delegate unchanged to the original RPC.
-- If one is supplied, require one candidate and link ONLY the newly created
-- unregistered incident. Existing/BLOCKED/FOLLOWUP_REQUIRED cause NO link.
-- The called RPC and F09 insert are part of the same PostgreSQL transaction.
CREATE OR REPLACE FUNCTION public.save_parking_incident_candidates_f09(
  p_community_id uuid, p_candidates jsonb, p_reference jsonb DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_result jsonb;
  v_candidate jsonb;
  v_reference_id uuid;
  v_reason text;
  v_created_id uuid;
  v_created public.incidents%rowtype;
  v_actor uuid := (SELECT auth.uid());
BEGIN
  IF NOT private.has_community_role(p_community_id,ARRAY['ADMIN','CONTROL']::text[]) THEN
    RAISE EXCEPTION 'No tienes permisos.';
  END IF;
  IF p_reference IS NULL OR p_reference='null'::jsonb THEN
    RETURN public.save_parking_incident_candidates(p_community_id,p_candidates);
  END IF;
  IF jsonb_typeof(p_reference)<>'object'
     OR jsonb_typeof(p_candidates)<>'array'
     OR jsonb_array_length(p_candidates)<>1 THEN
    RAISE EXCEPTION 'F09 requiere exactamente una incidencia candidata.';
  END IF;
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Sesión autenticada obligatoria.'; END IF;
  v_reference_id := NULLIF(btrim(p_reference->>'dwelling_id'),'')::uuid;
  v_reason := btrim(COALESCE(p_reference->>'reason',''));
  IF v_reference_id IS NULL OR char_length(v_reason)<8 THEN
    RAISE EXCEPTION 'Selecciona vivienda y motivo de ocho caracteres como mínimo.';
  END IF;
  v_candidate := p_candidates->0;
  IF v_candidate->>'type' <> 'Matrícula no registrada'
     OR NULLIF(v_candidate->>'vehicle_id','') IS NOT NULL
     OR NULLIF(v_candidate->>'dwelling_id','') IS NOT NULL THEN
    RAISE EXCEPTION 'F09 solo admite matrículas no registradas sin vehículo ni vivienda atribuida.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.dwellings d
    WHERE d.id=v_reference_id AND d.community_id=p_community_id
  ) THEN RAISE EXCEPTION 'La vivienda relacionada no pertenece a la comunidad.'; END IF;

  v_result := public.save_parking_incident_candidates(p_community_id,p_candidates);
  IF v_result->>'mode' <> 'CREATED' THEN
    RETURN v_result;
  END IF;
  IF jsonb_array_length(COALESCE(v_result->'created','[]'::jsonb))<>1 THEN
    RAISE EXCEPTION 'F09 esperaba una incidencia nueva única; transacción cancelada.';
  END IF;
  v_created_id := (v_result->'created'->0->>'id')::uuid;
  SELECT * INTO STRICT v_created FROM public.incidents i
   WHERE i.id=v_created_id AND i.community_id=p_community_id FOR UPDATE;
  IF v_created.type <> 'Matrícula no registrada'
     OR v_created.vehicle_id IS NOT NULL
     OR v_created.dwelling_id IS NOT NULL
     OR v_created.merged_into_incident_id IS NOT NULL THEN
    RAISE EXCEPTION 'La incidencia creada no admite referencia F09; transacción cancelada.';
  END IF;

  INSERT INTO public.incident_dwelling_references
    (incident_id,community_id,dwelling_id,status,revision,initial_source,created_by,changed_by)
    VALUES (v_created.id,p_community_id,v_reference_id,'suggested',1,'CONTROL_CREATE',v_actor,v_actor);
  INSERT INTO public.incident_dwelling_reference_events
    (incident_id,community_id,operation,previous_dwelling_id,new_dwelling_id,
     reason,source,actor_id,revision)
    VALUES (v_created.id,p_community_id,'ADD',NULL,v_reference_id,
            v_reason,'CONTROL_CREATE',v_actor,1);
  RETURN v_result || jsonb_build_object('f09ReferenceSaved',true);
END;
$$;

-- Separate ROOT preview/apply; does NOT modify the existing ROOT maintenance
-- function, incident, scoring, PDF or notification triggers.
CREATE OR REPLACE FUNCTION public.parking_root_incident_dwelling_reference(
  p_community_id uuid, p_incident_id uuid, p_next_dwelling_id uuid,
  p_reason text, p_apply boolean DEFAULT false, p_expected_revision bigint DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_incident public.incidents%rowtype;
  v_current public.incident_dwelling_references%rowtype;
  v_before uuid;
  v_revision bigint := 0;
  v_operation text;
  v_actor uuid := (SELECT auth.uid());
  v_reason text := btrim(COALESCE(p_reason,''));
  v_plan jsonb;
BEGIN
  IF NOT private.is_root() THEN RAISE EXCEPTION 'ROOT requerido.'; END IF;
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Sesión autenticada obligatoria.'; END IF;
  IF char_length(v_reason)<8 THEN RAISE EXCEPTION 'Motivo ROOT obligatorio: mínimo 8 caracteres.'; END IF;

  IF p_apply THEN
    SELECT * INTO v_incident FROM public.incidents i
      WHERE i.id=p_incident_id AND i.community_id=p_community_id FOR UPDATE;
  ELSE
    SELECT * INTO v_incident FROM public.incidents i
      WHERE i.id=p_incident_id AND i.community_id=p_community_id;
  END IF;
  IF NOT FOUND THEN RAISE EXCEPTION 'Incidencia no encontrada en la comunidad.'; END IF;
  IF v_incident.type <> 'Matrícula no registrada'
     OR v_incident.merged_into_incident_id IS NOT NULL THEN
    RAISE EXCEPTION 'F09.1 solo permite incidencias no registradas sin absorber.';
  END IF;
  IF p_next_dwelling_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.dwellings d
      WHERE d.id=p_next_dwelling_id AND d.community_id=p_community_id
  ) THEN RAISE EXCEPTION 'Vivienda no válida para la comunidad.'; END IF;

  IF p_apply THEN
    SELECT * INTO v_current FROM public.incident_dwelling_references r
      WHERE r.incident_id=p_incident_id FOR UPDATE;
  ELSE
    SELECT * INTO v_current FROM public.incident_dwelling_references r
      WHERE r.incident_id=p_incident_id;
  END IF;
  IF FOUND THEN
    IF v_current.community_id<>p_community_id THEN
      RAISE EXCEPTION 'Comunidad incoherente en relación F09.';
    END IF;
    v_revision := v_current.revision;
    IF v_current.status='suggested' THEN v_before := v_current.dwelling_id; END IF;
  END IF;
  IF v_before IS NOT DISTINCT FROM p_next_dwelling_id THEN
    RAISE EXCEPTION 'No existe un cambio en la vivienda relacionada.';
  END IF;
  v_operation := CASE WHEN p_next_dwelling_id IS NULL THEN 'WITHDRAW'
    WHEN v_before IS NULL THEN 'ADD' ELSE 'REPLACE' END;
  v_plan := jsonb_build_object(
    'ok',true,'readOnly',NOT p_apply,'rootOnly',true,
    'incidentId',p_incident_id,'communityId',p_community_id,
    'beforeDwellingId',v_before,'afterDwellingId',p_next_dwelling_id,
    'operation',v_operation,'reason',v_reason,
    'expectedRevision',v_revision,'affectsScoring',false,
    'historicalPdfRegenerated',false,'affectsOwnership',false
  );
  IF NOT p_apply THEN RETURN v_plan; END IF;
  IF p_expected_revision IS NULL OR p_expected_revision<>v_revision THEN
    RAISE EXCEPTION 'La asociación cambió después de la previsualización.';
  END IF;
  IF v_revision=0 THEN
    INSERT INTO public.incident_dwelling_references
      (incident_id,community_id,dwelling_id,status,revision,initial_source,created_by,changed_by)
    VALUES (p_incident_id,p_community_id,p_next_dwelling_id,'suggested',1,
            'ROOT_CORRECTION',v_actor,v_actor);
  ELSE
    UPDATE public.incident_dwelling_references
      SET dwelling_id=p_next_dwelling_id,
          status=CASE WHEN p_next_dwelling_id IS NULL THEN 'withdrawn' ELSE 'suggested' END,
          revision=v_revision+1,changed_by=v_actor,changed_at=now()
      WHERE incident_id=p_incident_id AND community_id=p_community_id;
  END IF;
  INSERT INTO public.incident_dwelling_reference_events
    (incident_id,community_id,operation,previous_dwelling_id,new_dwelling_id,
     reason,source,actor_id,revision)
  VALUES (p_incident_id,p_community_id,v_operation,v_before,p_next_dwelling_id,
          v_reason,'ROOT_CORRECTION',v_actor,v_revision+1);
  RETURN v_plan || jsonb_build_object(
    'readOnly',false,'applied',true,'revision',v_revision+1
  );
END;
$$;

REVOKE ALL ON FUNCTION public.save_parking_incident_candidates_f09(uuid,jsonb,jsonb)
 FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.parking_root_incident_dwelling_reference(uuid,uuid,uuid,text,boolean,bigint)
 FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_parking_incident_candidates_f09(uuid,jsonb,jsonb)
 TO authenticated;
GRANT EXECUTE ON FUNCTION public.parking_root_incident_dwelling_reference(uuid,uuid,uuid,text,boolean,bigint)
 TO authenticated;
-- RLS denies direct reads by owners. Staff read API must be designed separately.
-- Function owner/BYPASSRLS behavior and grants MUST be confirmed in isolated DB.
ROLLBACK;
