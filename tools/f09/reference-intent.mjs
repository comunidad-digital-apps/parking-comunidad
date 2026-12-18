/**
 * F09/F09.1: pure validation of a proposed informational dwelling link.
 * No database access; caller MUST repeat permissions, membership and identity
 * checks in a SECURITY DEFINER RPC. Nothing here changes incident ownership.
 * Do not wire into production until the isolated backend is approved and tested.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const value = x => String(x ?? '').trim();
const equal = (a,b) => value(a).toLowerCase()===value(b).toLowerCase();

export function isUnregisteredIncident(type) {
  return value(type)==='Matrícula no registrada';
}

export function previewCreateDwellingReference({type, vehicleId, dwellingId, reason, communityId, availableDwellings=[]}={}) {
  if (!isUnregisteredIncident(type)) throw new Error('F09 solo admite matrícula no registrada.');
  if (value(vehicleId)) throw new Error('F09 no debe vincular un vehículo registrado.');
  if (!value(dwellingId)) return {kind:'NONE',reference:null};
  if (!UUID.test(value(communityId))||!UUID.test(value(dwellingId))) throw new Error('Identificadores inválidos.');
  const matches=availableDwellings.filter(d=>equal(d.id,dwellingId)&&equal(d.community_id,communityId));
  if (matches.length!==1) throw new Error('Vivienda inexistente o ajena a la comunidad.');
  if (value(reason).length<8) throw new Error('Indica el origen de la relación (mínimo 8 caracteres).');
  return {kind:'SUGGEST',reference:Object.freeze({communityId:value(communityId),dwellingId:value(dwellingId),reason:value(reason),source:'CONTROL_CREATE'})};
}

export function previewRootDwellingCorrection({isRoot, incidentType, incidentId, communityId, existingDwellingId=null, nextDwellingId=null, reason, availableDwellings=[]}={}) {
  if (isRoot!==true) throw new Error('Solo ROOT puede corregir relaciones existentes.');
  if (!isUnregisteredIncident(incidentType)) throw new Error('F09.1 solo admite incidencias de matrícula no registrada.');
  if (!UUID.test(value(incidentId))||!UUID.test(value(communityId))) throw new Error('Incidencia/comunidad inválida.');
  if (value(reason).length<8) throw new Error('Motivo ROOT obligatorio (mínimo 8 caracteres).');
  if (value(nextDwellingId)) {
    if (!UUID.test(value(nextDwellingId))) throw new Error('Vivienda inválida.');
    const matches=availableDwellings.filter(d=>equal(d.id,nextDwellingId)&&equal(d.community_id,communityId));
    if(matches.length!==1) throw new Error('Vivienda inexistente o ajena a la comunidad.');
  }
  if(equal(existingDwellingId,nextDwellingId)) throw new Error('La corrección no cambia la vivienda relacionada.');
  const operation=value(nextDwellingId)?(value(existingDwellingId)?'REPLACE':'ADD'):'WITHDRAW';
  return Object.freeze({operation,incidentId:value(incidentId),communityId:value(communityId),
    beforeDwellingId:value(existingDwellingId)||null,afterDwellingId:value(nextDwellingId)||null,
    reason:value(reason),source:'ROOT_CORRECTION',
    // No incident.dwelling_id, scoring, ownership, PDFs or notifications.
  });
}
