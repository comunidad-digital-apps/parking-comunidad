// Offline, pure decision guard. Does not connect to Supabase or modify Storage.
// This module CANNOT approve production writes. It only classifies whether a
// separate immutable PDF-event link plan can be reviewed by a human.
export const INCIDENT_ID='bfbabee0-8795-410b-b934-af9264896cf3';
export const DISPATCH_ID='b55f9540-50a6-4278-89b1-ce69739b6164';
export function review1713MstRepair(snapshot) {
  const x=snapshot ?? {};
  const fail=(reason)=>({status:'STOP',reason,authorizedToWrite:false});
  if(x.incidentId!==INCIDENT_ID || x.dispatchId!==DISPATCH_ID)
    return fail('WRONG_TARGET');
  if(x.incidentState!=='Cerrada'||x.dispatchState!=='sent'||
     x.releaseState!=='approved'||x.origin!=='live')
    return fail('CLOSURE_STATE_CHANGED');
  for(const field of ['sameIncidentAndCommunity','eventMatchesCurrentClosure',
    'sealedSnapshotMatches','frozenPhotoHashesVerified','canonicalPdfSignatureValid']) {
    if(x[field]!==true)return fail('MISSING_OR_INVALID_EVIDENCE_'+field);
  }
  if(x.matchingCurrentClosureDispatches!==1||x.archivedF114RecordCount!==0)
    return fail('AMBIGUOUS_OR_ARCHIVED_HISTORY');
  if(x.canonicalExists!==true||x.canonicalBytes!==533548)
    return fail('CANONICAL_MISSING_OR_SIZE_CHANGED');
  if(x.canonicalSha256Verified!==true||!(/^[a-f0-9]{64}$/).test(x.canonicalSha256||''))
    return fail('CANONICAL_HASH_NOT_VERIFIED');
  if(x.eventExists!==false||x.attachmentPath!==null)
    return fail('EVENT_ALREADY_EXISTS_OR_BOUND');
  if(!['MATCH','METADATA_ONLY_MATCH'].includes(x.binaryComparison))
    return fail('BINARY_COMPARISON_INCONCLUSIVE');
  if(x.matchingPhotoEvidence!==true)return fail('PHOTO_EVIDENCE_MISMATCH');
  return {
    status:'MANUAL_DOCUMENTARY_REVIEW_CANDIDATE',
    reason:'CANONICAL_COPY_PROPOSAL_ONLY',
    authorizedToWrite:false,
    immutableCanonicalSha256:x.canonicalSha256,
    incidentId:INCIDENT_ID,
    dispatchId:DISPATCH_ID,
    nextAction:'Independent reviewer must approve an exact-byte, no-overwrite copy plan and separate conditional binding; this code must not execute it.'
  };
}
