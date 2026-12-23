-- Immutable incident state at the event boundary. Never derive from the
-- current dwelling assignment, whose responsible owner may change later.
alter table public.parking_notification_dispatch
  add column if not exists event_snapshot jsonb;

comment on column public.parking_notification_dispatch.event_snapshot is
  'Frozen incident data (short description, plate, closure note) from the event trigger. No live owner lookup.';

-- Keep this migration additive, without replay or cron changes.
-- The next trigger migration will populate event_snapshot atomically.
