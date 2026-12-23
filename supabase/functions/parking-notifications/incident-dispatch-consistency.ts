// Fail-closed eligibility guard for pending historical incident mail.
// A dispatch is immutable audit evidence; correcting the live incident does
// NOT rewrite the original event, and it must not be sent as current truth.
type RecordRow=Record<string,unknown>;
export type IncidentDispatchConsistency={
  consistent:boolean;
  reason:string|null;
};
const ok:IncidentDispatchConsistency={consistent:true,reason:null};
const reject=(reason:string):IncidentDispatchConsistency=>({consistent:false,reason});
const plate=(value:unknown):string=>
  typeof value==='string'?value.toUpperCase().replace(/[^A-Z0-9]/g,''):'';
const label=(value:unknown):string=>
  typeof value==='string'?value.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es'):'';

export function incidentDispatchConsistency(
  dispatch:RecordRow,incident:RecordRow|null|undefined
):IncidentDispatchConsistency{
  const kind=String(dispatch.event_type||'');
  if(kind!=='incident.created'&&kind!=='incident.closed'&&kind!=='incident.corrected'&&
     kind!=='incident.dwelling_assigned')return ok;
  if(!incident)return reject('INCIDENT_MISSING');
  if(incident.merged_into_incident_id)return reject('INCIDENT_MERGED');
  if(incident.community_id!==dispatch.community_id||
     incident.id!==dispatch.entity_id)return reject('INCIDENT_IDENTITY_CHANGED');
  const originalType=label(dispatch.type_label);
  const currentType=label(incident.type);
  if(!originalType||!currentType)return reject('INCIDENT_TYPE_UNVERIFIABLE');
  if(originalType!==currentType)return reject('INCIDENT_TYPE_CHANGED');
  const snapshot=dispatch.event_snapshot;
  if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))
    return reject('INCIDENT_PLATE_SNAPSHOT_MISSING');
  const frozen=snapshot as RecordRow;
  if(kind==='incident.dwelling_assigned'){
    if(incident.dwelling_attributed_manually!==true||
       incident.dwelling_id!==frozen.dwelling_id||
       !dispatch.owner_user_id||
       dispatch.owner_user_id!==frozen.assigned_owner_user_id||
       !frozen.original_created_at||
       Date.parse(String(incident.created_at||''))!==
         Date.parse(String(frozen.original_created_at))||
       String(incident.photo_url||'')!==String(frozen.original_photo_url||''))
      return reject('F11_3_ATTRIBUTION_OR_ORIGINAL_CHANGED');
  }
  // Compare only immutable fields actually recorded at the event. Missing
  // primary identity cannot be guessed from an edited vehicle or incident.
  if(!plate(frozen.infraction_plate)&&!plate(frozen.observed_plate))
    return reject('INCIDENT_PLATE_SNAPSHOT_MISSING');
  for(const key of ['infraction_plate','observed_plate']){
    const original=plate(frozen[key]),current=plate(incident[key]);
    if(original!==current)return reject('INCIDENT_'+key.toUpperCase()+'_CHANGED');
  }
  return ok;
}
