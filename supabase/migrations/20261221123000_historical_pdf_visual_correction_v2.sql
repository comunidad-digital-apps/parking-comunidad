-- DOC-01 V2: a second, immutable edition correcting a PRESENTATION defect.
-- The original issued PDF and its immutable metadata remain untouched.
-- APPLY TO SHARED PRE/PRO SUPABASE ONLY AFTER EXPLICIT REVIEW/APPROVAL.
begin;

create table if not exists public.parking_historical_pdf_corrections (
  incident_id uuid primary key
    references public.parking_historical_pdf_issuances(incident_id) on delete restrict,
  community_id uuid not null references public.communities(id) on delete restrict,
  original_object_path text not null,
  original_pdf_sha256 text not null check(original_pdf_sha256 ~ '^[0-9a-f]{64}$'),
  object_path text not null unique,
  document_kind text not null default 'HISTORICAL_REISSUE_CORRECTED_V2'
    check(document_kind = 'HISTORICAL_REISSUE_CORRECTED_V2'),
  pdf_sha256 text not null check(pdf_sha256 ~ '^[0-9a-f]{64}$'),
  source_sha256 text not null check(source_sha256 ~ '^[0-9a-f]{64}$'),
  issued_at timestamptz not null default clock_timestamp(),
  issued_by uuid not null references public.profiles(user_id) on delete restrict,
  correction_reason text not null default 'PRESENTATION_HEADER_OVERLAP'
    check(correction_reason = 'PRESENTATION_HEADER_OVERLAP'),
  constraint historical_pdf_correction_original_path_check check (
    original_object_path = community_id::text || '/incidents/' ||
       incident_id::text || '/informe-historico-emision-posterior.pdf'
  ),
  constraint historical_pdf_correction_path_check check (
    object_path = community_id::text || '/incidents/' ||
       incident_id::text || '/informe-historico-emision-posterior-v2.pdf'
  ),
  constraint historical_pdf_correction_new_hash check (
    pdf_sha256 <> original_pdf_sha256
  )
);

alter table public.parking_historical_pdf_corrections enable row level security;
revoke all on public.parking_historical_pdf_corrections
  from public, anon, authenticated;
grant select,insert on public.parking_historical_pdf_corrections to service_role;

-- The existing private immutable trigger function was introduced by DOC-01.
drop trigger if exists zz_historical_pdf_correction_immutable
  on public.parking_historical_pdf_corrections;
create trigger zz_historical_pdf_correction_immutable
before update or delete on public.parking_historical_pdf_corrections
for each row execute function private.parking_reject_historical_pdf_issuance_changes();

comment on table public.parking_historical_pdf_corrections is
  'Immutable independent V2 visual corrections of historical reports. Original V1 is never overwritten, deleted or reclassified.';

commit;
