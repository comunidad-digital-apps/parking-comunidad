-- F10: Add vehicle_id and result columns to qr_controls and plate_controls
-- These columns are used by close_parking_incident for Regularización action calculation

begin;

-- Add vehicle_id and result columns to qr_controls
alter table public.qr_controls
  add column if not exists vehicle_id uuid references public.vehicles(id) on delete set null,
  add column if not exists result text check (result in ('AUTORIZADO', 'RECHAZADO', 'PENDIENTE')),
  add column if not exists metadata jsonb;

-- Add vehicle_id and result columns to plate_controls
alter table public.plate_controls
  add column if not exists vehicle_id uuid references public.vehicles(id) on delete set null,
  add column if not exists result text check (result in ('AUTORIZADO', 'RECHAZADO', 'PENDIENTE')),
  add column if not exists metadata jsonb;

-- Create indexes for better query performance
create index if not exists qr_controls_vehicle_community_time_idx on public.qr_controls(vehicle_id, community_id, occurred_at desc);
create index if not exists plate_controls_vehicle_community_time_idx on public.plate_controls(vehicle_id, community_id, occurred_at desc);

commit;
