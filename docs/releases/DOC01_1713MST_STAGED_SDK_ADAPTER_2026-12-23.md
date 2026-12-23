# DOC-01 1713MST — Supabase SDK adapter staged, not executable in production

Post PR #284, the 1713MST private RPC was compiled and tested on disposable PostgreSQL16. This branch adds a **client-injected adapter contract** under `tools/doc01`. It never constructs a Supabase client, fetches credentials, deploys Edge, exposes an HTTP handler or registers commands. It is not referenced by production entrypoints.

The adapter converts Storage SDK `download` to exact bytes, requests `upload` with `upsert:false`, and calls one private `schema('private').rpc('parking_doc01_bind_1713mst_event',...)` for the event path and audit **inside the one RPC transaction**. Its `getEvidence` requires a separately supplied **read-only, independently reviewed preflight**. It does NOT fabricate or automatically assert authorization, the frozen snapshot, F11.4 exclusion, email invariants or image SHA status.

This is *not operationally ready* for production. A future adapter must derive the preflight fields from source-of-truth SQL + independently signed off review, not user-supplied flags. The staged orchestrator also requires explicit `approved:true` and an expected SHA from an operator. Passing these arguments in an isolated test is not a permission grant for production.

The private RPC has **not** been installed in the shared Supabase database. It cannot safely be called until a separate reviewed installation. Storage and PostgreSQL are not one distributed transaction: if the private copy succeeds but RPC fails, an orphan may remain and must be classified before retry. The original PDF must never be changed.

Test coverage: no changes without approval, exact-byte copy, SHA readback, duplicate event object conflict, failed atomic RPC, exact target/path and reviewer reference validation, no secrets and no production entrypoint. Tests use an in-memory client.

No external action, cron, mail or F07.1 setting is affected by merging this PR. A separate explicit deployment+production write approval is mandatory.
