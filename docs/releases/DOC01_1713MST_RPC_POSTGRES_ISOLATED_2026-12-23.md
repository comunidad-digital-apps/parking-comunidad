# DOC-01 1713MST — PostgreSQL isolated tests (NOT PRO deployment)
Runs the real staged SQL definition exclusively in a disposable `postgres:16` GitHub Actions service. The test job creates an isolated minimal contract fixture and removes the outer `BEGIN`/`ROLLBACK` only inside that disposable database. **No Supabase project ref, token, secrets or production network access is required.** Test database expires with the CI job.

Checks: actual SQL compilation; service-role-only authorization; NULL and malformed SHA fail-closed; wrong event path, stale closure and snapshot, F11.4 archive and duplicate closing prevent updates; missing Storage metadata blocks; successful attachment binding with exactly one audit row; idempotent retry preserves audit count; an already linked but *unaudited* event fails; forced audit trigger exception rolls back attachment; a second SQL client holding the dispatch row lock yields a lock timeout and no partial writes.

The staged function was fixed after PR #283: the SHA regex literal was truncated (syntax defect), and idempotent retry previously claimed audit success without checking any existing audit record. These fixes do not touch PRE/PRO.

**Scope limit**: storage.objects contains metadata fixtures only, not PDF bytes. The external adapter, if ever written and separately authorized, still needs true SHA-256 verification before and after no-overwrite copy. The SQL function itself cannot cryptographically certify the file. No production installation or repair is authorized by this PR.
