#!/usr/bin/env bash
# Disposable PostgreSQL instance only. Test row-lock contention on the real RPC.
set -euo pipefail
export PGCONNECT_TIMEOUT=5
lockfile="$(mktemp)"
errorfile="$(mktemp)"
trap 'rm -f "$lockfile" "$errorfile"' EXIT
(
  psql -X -v ON_ERROR_STOP=1 -At <<'SQL'
BEGIN;
SELECT 1 FROM public.parking_notification_dispatch
WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164'::uuid
FOR UPDATE;
SELECT 'LOCKED';
SELECT pg_sleep(4);
ROLLBACK;
SQL
) > "$lockfile" 2>&1 &
locker=$!
ready=0
for i in $(seq 1 40); do
  if grep -q '^LOCKED$' "$lockfile"; then ready=1; break; fi
  if ! kill -0 "$locker" 2>/dev/null; then break; fi
  sleep 0.1
done
if [[ "$ready" != "1" ]]; then
  cat "$lockfile"
  wait "$locker" || true
  echo "Could not establish row lock" >&2
  exit 1
fi
# The session must fail closed instead of binding a currently locked dispatch.
if psql -X -v ON_ERROR_STOP=1 -c "
  SET lock_timeout = '350ms';
  SELECT set_config('request.jwt.claim.role','service_role',false);
  SELECT private.parking_doc01_bind_1713mst_event(
   '11111111-1111-4111-8111-111111111111'::uuid,
   '11111111-1111-4111-8111-111111111111/incidents/bfbabee0-8795-410b-b934-af9264896cf3/closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf',
   'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
   'independent-dossier-review-2026-12-23');
" > "$errorfile" 2>&1; then
  echo "Concurrent binding unexpectedly succeeded" >&2
  exit 1
fi
if ! grep -qi 'lock timeout' "$errorfile"; then
  cat "$errorfile"
  echo "Expected PostgreSQL lock-timeout, found another failure" >&2
  exit 1
fi
wait "$locker"
psql -X -v ON_ERROR_STOP=1 -c "
 SELECT public.test_ok(
  (SELECT attachment_path IS NULL FROM public.parking_notification_dispatch
    WHERE id='b55f9540-50a6-4278-89b1-ce69739b6164'::uuid)
  AND (SELECT count(*)=0 FROM public.audit_log),
  'Concurrent lock causes no partial bind or audit');
"
echo "DOC01_POSTGRES_LOCK_CONTENTION_OK"
