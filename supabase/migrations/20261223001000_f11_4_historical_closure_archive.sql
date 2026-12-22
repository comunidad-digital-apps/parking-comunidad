-- F11.4: append-only archival storage for superseded historical closures.
-- ADDITIVE ONLY. Does not reopen incidents, delete dispatches, emit emails,
-- change PDFs, or modify compliance points. Shared PRE/PRO runtime: no remote
-- application without explicit operator approval.
begin;

create table if not exists private.parking_f11_4_historical_close_archive (
  incident_id uuid primary key references public.incidents(id) on delete restrict,
  community_id uuid not null references public.communities(id) on delete restrict,
  original_dispatch_id uuid not null unique,
  original_closed_at timestamptz not null,
  original_incident jsonb not null,
  original_dispatch jsonb not null,
  original_score jsonb not null,
  archived_at timestamptz not null default clock_timestamp(),
  reason text not null check (length(btrim(reason))>=20),
  constraint parking_f11_4_archived_only_three check (
    incident_id in (
      '82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,
      '2014a6da-6004-4356-ae14-49387033ef93'::uuid,
      'e4a07773-41f3-4c97-98bf-685db20057cf'::uuid
    )
  )
);

create or replace function private.parking_f11_4_prevent_archive_changes()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  raise exception 'F11.4: historical close archive is immutable';
end;
$$;

drop trigger if exists zz_parking_f11_4_archive_immutable
  on private.parking_f11_4_historical_close_archive;
create trigger zz_parking_f11_4_archive_immutable
  before update or delete on private.parking_f11_4_historical_close_archive
  for each row execute function private.parking_f11_4_prevent_archive_changes();

revoke all on private.parking_f11_4_historical_close_archive
  from public, anon, authenticated;
revoke all on function private.parking_f11_4_prevent_archive_changes()
  from public, anon, authenticated;

comment on table private.parking_f11_4_historical_close_archive is
 'Immutable history of three superseded closure attempts. Never a source for sending old email or displaying a current PDF.';

commit;
