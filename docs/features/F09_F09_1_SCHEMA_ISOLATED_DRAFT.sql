-- F09/F09.1 / BORRADOR DE MODELO SQL — NO EJECUTAR EN SUPABASE COMPARTIDO
-- Este archivo se guarda en docs/features, fuera de supabase/migrations.
-- Solo sirve de propuesta para revisión y pruebas en una BD aislada.
-- Basado en metadatos de RLS/triggers aportados el 19/12/2026.
--
-- Riesgo: incident.dwelling_id concede lectura al propietario y se usa en
-- atribución/puntuación. incident.related_dwelling_id se usa en eventos QR.
-- La relación informativa NO debe alterar ninguno de ellos.
--
-- Las políticas de usuario final para nuevas tablas serán DENY, sin SELECT
-- para propietarios. La escritura será exclusiva de RPC AUTHENTICATED con
-- autorización servidor-side, tras aprobar firmas y contratos.

BEGIN;

CREATE TABLE public.incident_dwelling_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL REFERENCES public.communities(id),
  incident_id uuid NOT NULL UNIQUE REFERENCES public.incidents(id),
  dwelling_id uuid REFERENCES public.dwellings(id),
  state text NOT NULL CHECK (state IN ('suggested','withdrawn')),
  revision bigint NOT NULL DEFAULT 1 CHECK (revision >= 1),
  original_source text NOT NULL CHECK (original_source IN ('CONTROL_CREATE','ROOT_CORRECTION')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  changed_by uuid NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((state = 'suggested' AND dwelling_id IS NOT NULL)
    OR (state = 'withdrawn' AND dwelling_id IS NULL))
);
COMMENT ON TABLE public.incident_dwelling_references IS
  'F09: informational relationship only; never evidence of ownership or basis for owner access / score.';

CREATE TABLE public.incident_dwelling_reference_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id uuid NOT NULL REFERENCES public.incident_dwelling_references(id),
  community_id uuid NOT NULL REFERENCES public.communities(id),
  incident_id uuid NOT NULL REFERENCES public.incidents(id),
  operation text NOT NULL CHECK (operation IN ('ADD','REPLACE','WITHDRAW')),
  previous_dwelling_id uuid REFERENCES public.dwellings(id),
  new_dwelling_id uuid REFERENCES public.dwellings(id),
  reason text NOT NULL CHECK (char_length(btrim(reason)) >= 8),
  source text NOT NULL CHECK (source IN ('CONTROL_CREATE','ROOT_CORRECTION')),
  actor_id uuid NOT NULL,
  revision bigint NOT NULL CHECK (revision >= 1),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (reference_id,revision),
  CHECK ((operation = 'WITHDRAW' AND new_dwelling_id IS NULL)
    OR (operation IN ('ADD','REPLACE') AND new_dwelling_id IS NOT NULL))
);
COMMENT ON TABLE public.incident_dwelling_reference_events IS
  'Append-only audit events of F09 relation changes; do not delete or rewrite.';

CREATE INDEX incident_dwelling_references_community_idx
  ON public.incident_dwelling_references(community_id, dwelling_id)
  WHERE state='suggested';
CREATE INDEX incident_dwelling_reference_events_incident_idx
  ON public.incident_dwelling_reference_events(incident_id,occurred_at DESC);

ALTER TABLE public.incident_dwelling_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_dwelling_reference_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_dwelling_references FORCE ROW LEVEL SECURITY;
ALTER TABLE public.incident_dwelling_reference_events FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.incident_dwelling_references FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.incident_dwelling_reference_events FROM PUBLIC, anon, authenticated;

-- Importante: CREATE TABLE / RLS por sí solos NO garantizan seguridad.
-- Se requieren RPC, revocación explícita de EXECUTE por defecto,
-- validación de comunidad en INCIDENT y DWELLING, transacción atómica,
-- y permiso restringido para leer la relación SOLO desde paneles staff.
--
-- No añadir POLICIES SELECT para PROPIETARIO. Tampoco dar grants directos
-- a authenticated; introducir acceso staff únicamente tras auditoría.
--
-- La RPC de alta F09 debe llamar save_parking_incident_candidates en su
-- misma transacción; solo insertar referencias para filas NUEVAS tipo
-- 'Matrícula no registrada'. Rechazar BLOCKED/FOLLOWUP_REQUIRED/REUSED.
-- Verificar listas multievento donde algunas filas se crean y otras no.
--
-- La RPC ROOT debe implementar preview/apply con ROW LOCK, revision
-- comprobada, actor IsRoot en SQL, before/after y fuente. Nunca UPDATE
-- en incidents ni vehículos, ni llamadas a close_parking_incident.
--
-- Este borrador presupone public.communities(id) existente; comprobar
-- nombres/FK y tipos en esquema aislado antes de convertirlo en migración.
--
-- Intencionadamente se hace ROLLBACK para que incluso una ejecución
-- accidental de este borrador no persista ninguna tabla.
ROLLBACK;
