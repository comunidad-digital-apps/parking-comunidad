-- DOC-01: immutable record of a NEW historical PDF issuance.
-- Not a closing snapshot. No updates to incidents, dispatches or scores.
-- Must not be applied to shared PRE/PRO Supabase without separate approval.
begin;

create table if not exists public.parking_historical_pdf_issuances (
  incident_id uuid primary key references public.incidents(id) on delete restrict,
  community_id uuid not null references public.communities(id) on delete restrict,
  object_path text not null unique,
  document_kind text not null default 'HISTORICAL_REISSUE'
    check(document_kind = 'HISTORICAL_REISSUE'),
  pdf_sha256 text not null check(pdf_sha256 ~ '^[0-9a-f]{64}$'),
  source_sha256 text not null check(source_sha256 ~ '^[0-9a-f]{64}$'),
  issued_at timestamptz not null default clock_timestamp(),
  issued_by uuid not null references public.profiles(user_id) on delete restrict,
  original_created_at timestamptz not null,
  original_closed_at timestamptz not null,
  evidence_count integer not null check(evidence_count >= 1),
  reason text not null check(btrim(reason) <> ''),
  constraint historical_pdf_path_scoped check (
    object_path = community_id::text || '/incidents/' || incident_id::text ||
      '/informe-historico-emision-posterior.pdf'
  )
);

alter table public.parking_historical_pdf_issuances enable row level security;
revoke all on public.parking_historical_pdf_issuances from public, anon, authenticated;
grant select,insert on public.parking_historical_pdf_issuances to service_role;

create or replace function private.parking_reject_historical_pdf_issuance_changes()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'Historical PDF issuance metadata is immutable';
end;
$$;
revoke all on function private.parking_reject_historical_pdf_issuance_changes()
  from public, anon, authenticated;
drop trigger if exists zz_historical_pdf_issuance_immutable
  on public.parking_historical_pdf_issuances;
create trigger zz_historical_pdf_issuance_immutable
before update or delete on public.parking_historical_pdf_issuances
for each row execute function private.parking_reject_historical_pdf_issuance_changes();

-- Accessed only by the authenticated Edge service role.
-- The cutoff remains the original authoritative value, never supplied by a client.
create or replace function public.parking_historical_pdf_cutover()
returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select enabled_since
  from private.parking_official_document_cutover
  where singleton = true;
$$;
revoke all on function public.parking_historical_pdf_cutover()
  from public, anon, authenticated;
grant execute on function public.parking_historical_pdf_cutover() to service_role;

comment on table public.parking_historical_pdf_issuances is
 'Immutable records for later historical PDF issuance; distinct from original sealed incident PDF and notifications.';
commit;
