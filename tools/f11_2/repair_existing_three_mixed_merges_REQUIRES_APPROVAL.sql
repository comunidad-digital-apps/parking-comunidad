-- F11.2 - APPLY ONLY WITH EXPLICIT APPROVAL ON SHARED PRE/PRO DATABASE.
-- Exact one-time targeted repair for 7008MSC / 3265NKS / 84MSTL.
-- Requires preceding F11.2 logical-link migration and a read-only preflight.
-- Procedure is idempotent, locks rows, validates frozen points + closure
-- timestamps + synthetic followup IDs, and rolls back if any case drifts.
-- Does NOT send email or alter dispatches, snapshots, official PDFs or scoring.
begin;
select private.parking_repair_mixed_absorption(
 '2014a6da-6004-4356-ae14-49387033ef93'::uuid,
 'd2c36dd8-b677-456a-9bd3-d2878ea2e552'::uuid,
 '8fc0d673-4543-41f4-83d5-4b900bc47d03'::uuid,
 '2026-12-19 23:06:34.53017+00'::timestamptz,
 7,
 'F11.2: mantener historial 7008MSC cerrado y reactivar hecho nuevo'
) as caso_7008MSC;
select private.parking_repair_mixed_absorption(
 '82e98a03-9a8f-4a96-bb6f-b3233b769272'::uuid,
 '130e67b0-a47f-4c77-b08e-7841479d2d82'::uuid,
 'ee21cb0a-caa1-49b2-b882-2a245bf55676'::uuid,
 '2026-12-16 19:19:28.751815+00'::timestamptz,
 0,
 'F11.2: mantener historial 3265NKS cerrado y reactivar hecho nuevo'
) as caso_3265NKS;
select private.parking_repair_mixed_absorption(
 'e4a07773-41f3-4c97-98bf-685db20057cf'::uuid,
 '1e8299e8-1d10-4fa4-9dd2-7c137cab87e5'::uuid,
 'd8391d64-e059-4835-8a44-63b077cace76'::uuid,
 '2026-12-19 23:06:34.53017+00'::timestamptz,
 7,
 'F11.2: mantener historial 84MSTL cerrado y reactivar hecho previo no resuelto'
) as caso_84MSTL;
commit;

-- The original incident.closed dispatches stay held; no replay, resend or
-- automatic reissue is requested here. Verify photos and future close/PDF
-- explicitly in PRE before considering rollout.
