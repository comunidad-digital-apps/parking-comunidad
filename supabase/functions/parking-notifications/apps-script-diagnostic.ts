// A read-only-in-business-terms health probe: this endpoint NEVER sends email.
// The Apps Script receiver rejects the intentionally invalid recipient BEFORE
// reading any delivery toggles, reserving an outbox ID, or calling MailApp.
// The only remote side effect is consuming a one-time nonce in CacheService.
import { makeSignedMailAppRequest } from './apps-script-mail.ts';

export type MailAppDiagnostic = {
  ok: true;
  endpointReachable: true;
  signatureVerified: true;
  invalidRecipientRejected: true;
  mailSent: false;
};

const INVALID_RECIPIENT = 'not-an-email'; // deliberately invalid for all allowlists

function requireAppsScriptEndpoint(value: string): string {
  const url = new URL(value);
  if (url.protocol !== 'https:' ||
      url.hostname !== 'script.google.com' ||
      !/^\/macros\/s\/[^/]+\/exec$/.test(url.pathname) ||
      url.search !== '' || url.hash !== '' ||
      url.username !== '' || url.password !== '')
    throw new Error('Configured Apps Script Web App URL is invalid');
  return url.toString();
}

export async function diagnoseMailAppConnection(
  config: { url: string; secret: string },
  fetchImpl: typeof fetch = fetch
): Promise<MailAppDiagnostic> {
  if (!config.secret || config.secret.length < 32)
    throw new Error('MailApp bridge signing key not configured');
  const endpoint = requireAppsScriptEndpoint(config.url);
  // No valid email can be delivered, regardless of what an administrator
  // has set in the live MailApp flags or recipient allowlist.
  const signed = await makeSignedMailAppRequest({
    outboxId: crypto.randomUUID(),
    recipient: INVALID_RECIPIENT,
    event: {
      eventType: 'incident.created',
      reference: 'MAIL-HEALTH-CHECK',
      type: 'Offline probe',
      status: 'Simulation',
    },
    attachments: [],
  }, config.secret);
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(signed),
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json().catch(() => null);
  // Apps Script ContentService usually responds HTTP 200 even for app-level 400.
  // This specific error happens AFTER HMAC validation, BEFORE MailApp.
  // Do not expose upstream raw error strings: Google may return private text.
  if (!response.ok || result?.status !== 400 ||
      result?.ok !== false || result?.error !== 'Invalid recipient' ||
      result?.accepted === true) {
    const httpStatus = Number.isInteger(response.status) && response.status >= 100 &&
      response.status <= 599 ? response.status : 0;
    const upstreamStatus = Number.isInteger(result?.status) && result.status >= 100 &&
      result.status <= 599 ? result.status : 0;
    const reason = !result || typeof result !== 'object' ? 'NON_JSON_RESPONSE' :
      result?.error === 'Invalid mail signature' ? 'HMAC_REJECTED' :
      result?.error === 'Expired mail signature' ? 'EXPIRED_SIGNATURE' :
      result?.error === 'Mail bridge secret missing' ? 'BRIDGE_SECRET_MISSING' :
      result?.error === 'Recipient not allowed' ? 'RECIPIENT_NOT_ALLOWED' :
      result?.error === 'Invalid recipient' ? 'INVALID_RECIPIENT_STATUS_MISMATCH' :
      result?.accepted === true ? 'UNEXPECTED_ACCEPTANCE' :
      'UNEXPECTED_BRIDGE_RESPONSE';
    // Classification only: NEVER log recipient, raw payload, HMAC, URL or secret.
    throw new Error('MailApp diagnostic ' + reason +
      ' (http=' + httpStatus + ', bridge=' + upstreamStatus + '); no delivery attempted by diagnostic');
  }
  return {
    ok: true,
    endpointReachable: true,
    signatureVerified: true,
    invalidRecipientRejected: true,
    mailSent: false,
  };
}
