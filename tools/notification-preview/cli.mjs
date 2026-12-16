// Outputs a reviewable JSON fixture preview to stdout; no network, writes or sending.
import {buildNotificationPreview} from './generate.mjs';
const preview=await buildNotificationPreview();
if(!preview.production_emails_disabled)throw new Error('Production MANUAL_ONLY guard missing');
process.stdout.write(JSON.stringify(preview,null,2)+'\n');
