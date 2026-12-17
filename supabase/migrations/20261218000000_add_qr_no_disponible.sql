begin;

-- Add QR no disponible as a new incident type with situation options
-- This migration preserves historical 'QR no presentado' records
-- and adds the new 'QR no disponible' type for explicit situation recording
-- when QR is scanned but not readable or not present on vehicle

alter table public.incidents drop constraint if exists incidents_type_check;

alter table public.incidents add constraint incidents_type_check check (type in (
  'Matrícula no registrada',
  'Acceso no autorizado',
  'QR no presentado',
  'QR no disponible',
  'QR no corresponde con matrícula',
  'Uso indebido',
  'Vehículo inmovilizado / posible abandono',
  'Estacionamiento o ubicación indebida',
  'Mal estacionado / bloqueo',
  'Zonas comunes',
  'Fuga / pérdida de líquidos',
  'Otro'
));

commit;