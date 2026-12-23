// Resend FIRST. MailApp is a strictly conditional emergency provider,
// NEVER an additional send or a retry after ambiguous Resend acceptance.
import {sendViaResend,ResendDefinitelyRejectedError} from './resend-mail.ts';
export {ResendDefinitelyRejectedError} from './resend-mail.ts';
import {sendViaAppsScript} from './apps-script-mail.ts';
import type {MailAppEvent} from './apps-script-mail.ts';
import type {ResendMail,ResendConfig} from './resend-mail.ts';

export type MailAppBackupConfig={url:string;secret:string};
export type TransportDependencies={
  resend:typeof sendViaResend;
  mailapp:typeof sendViaAppsScript;
};
export async function sendWithPrimaryFailover(
  mail:ResendMail,
  settings:{resend:ResendConfig;mailapp:MailAppBackupConfig},
  deps:TransportDependencies={resend:sendViaResend,mailapp:sendViaAppsScript}
):Promise<string>{
  try{
    return await deps.resend(mail,settings.resend);
  }catch(err){
    if(!(err instanceof ResendDefinitelyRejectedError))throw err;
    // Corrected notices are a sixth event not implemented in the legacy
    // MailApp bridge. Never downgrade them to an opening or silently remove
    // the correction label, CC or inline CID photo.
    const eventType=mail.event.eventType;
    if(eventType==='incident.corrected'||mail.cc?.length||mail.template)
      throw new Error('MailApp bridge lacks correction/CC/template parity; manual reconciliation required');
    // Preserve the exact request object for legacy provider idempotency and
    // transport contract. Narrowing is safe ONLY after excluding correction.
    return await deps.mailapp(
      mail as ResendMail & {event:MailAppEvent},settings.mailapp
    );
  }
}
