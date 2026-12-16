# Resend Templates + CC: inert transport groundwork

This draft implements only the outbound **Resend transport** contract for one
email with an optional CC array and a published dashboard template. It does NOT
wire the new parameters into the notification worker or activate any mail.
The existing per-recipient flow remains untouched pending the separate,
reviewed migration and worker changes.

Resend requires `template: {id,variables}` **instead of** `html`/`text`.
The original template variables (all required, no fallback) are:

| Event | Variables |
|---|---|
| incident.created | REFERENCE, INCIDENT_TYPE, CREATED_AT, CASE_URL |
| incident.closed | REFERENCE, INCIDENT_TYPE, CLOSED_AT, CASE_URL |
| request.created | REFERENCE, REQUEST_TYPE, CREATED_AT, CASE_URL |
| request.resolved | REFERENCE, REQUEST_TYPE, RESOLVED_AT, RESULT, CASE_URL |
| weekly.report | WEEK_START, WEEK_END, APP_URL |

Original aliases visible in Resend dashboard: `incident-notification`,
`incidencia-cerrada`, `parking-request-notice`,
`solicitud-resuelta`, `weekly-incident-report`.
Verify they are *published* in Resend and match the variables before wiring.
The template call must pass real audited values (especially timestamps and state).

**Important:** The existing signed Apps Script backup supports a single
`recipient`; it cannot reliably preserve CC or the dashboard templates.
The new code therefore fails closed on a rejection if CC or template is present
until the GAS contract, verification, and parity tests are updated. An extra
message is never sent as a replacement.

**Required next tasks before enabling notifications:**

1. Versioned migration: one durable delivery row per event (historical per-user
   rows stay quarantined; no mass reopening). Snapshot owner at event time.
2. Worker: To=validated owner, CC=three active ADMIN; if owner missing,
   To=ADMIN; deduplicate identity/email, prevent cross-community disclosure.
3. Produce and validate PDF at incident creation and close with immutable
   private storage. Reject absent/malformed attachment.
4. Implement matching signed To/CC and content/attachments in Apps Script.
5. Weekly XLSX one delivery; preserve idempotency and manual hold for ambiguous
   Resend outcomes.
6. Isolated dry-run of 11 open incidents created since 2026-12-07 00:00 Madrid,
   before 2026-12-08T19:27:09Z; exclude closed/obsolete/sent.
7. Deploy *only* after CI, schema checks, explicit review; do not lower
   `PARKING_OUTBOX_SEND_NOT_BEFORE`, and do not reactivate cron or
   `OPERATIONAL_EMAILS_DISABLED` until ready.

Supabase Auth SMTP is separate, confirmed working, and must not be changed.
