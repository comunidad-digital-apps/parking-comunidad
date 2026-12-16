# Grouped operational notifications: stage 2 (non-sending)

## What is actually in this PR
- Additive table `public.parking_notification_dispatch`, unique per business event.
- Explicit service-role-only queue procedure; **no triggers changed yet**.
- A pure, tested resolver of owner/admin To/CC with active roles and email dedup.
- Strict five-template aliases and exact variables from user-provided HTML.
- No Resend or MailApp calls from the new resolver; no migration applied remotely.

## Why this is intentionally staged
Currently, incident/request triggers still insert *one row per recipient* in
`parking_notification_outbox`. Prematurely enabling that worker would send
duplicate or incomplete mail. A follow-up change must swap the event triggers
to the new grouped queue and add a fail-closed dispatch worker before enabling
emails. Weekly-report producer likewise remains legacy until the swap.

This migration is **additive only** and leaves existing history and email
delivery untouched even if applied. However, do not apply it yet: bundled
deployment should be reviewed together with the sending worker.

## Business contract
- incident.created / incident.closed: PDF must be stored privately and verified.
- request.created / request.resolved: no attachment.
- weekly.report: verified private XLSX.
- one outgoing email, owner in To / active admins in CC; no owner -> admin in To.
- historical owner ID, not current dwelling resident, controls case recipient.
- duplicate owner+admin address appears only once.
- no bogus fallbacks for required Resend template variables.
- no bulk catchup; isolate the 11 open cases created 2026-12-07 through
  2026-12-08T19:27:09Z in a separate reviewed, manual release.

## Deployment gates
- Do **not** merge/release by itself.
- Keep `OPERATIONAL_EMAILS_DISABLED=true`, Cron inactive, existing cutoff intact.
- No emailing residents until PDF + MailApp parity + delivery workflow CI green.
