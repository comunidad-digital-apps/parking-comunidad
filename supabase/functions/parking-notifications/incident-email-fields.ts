// Event-grounded incident identity for operational mail and read-only previews.
// Current vehicle links are not evidence of historical ownership; if used, they
// must be explicitly labelled current and recipient-authorized.
import {resolveCurrentIncidentDwellingPreview} from './admin-current-dwelling.ts';
export type IncidentEmailFields={
  plate:string; observedPlate:string|null; dwelling:string;
  createdAt:string; dwellingVerified:boolean;
  dwellingSource:'sealed'|'corroborated'|'current'|'unknown'
};
type Row=Record<string,any>;
type Member={user_id:string;community_id:string;email:string;
  profile_state:string;membership_state:string;roles:string[]};
function value<T>(res:{data:T|null;error:any},label:string):T{
  if(res.error)throw new Error(label+': '+String(res.error.message||res.error));
  return res.data as T;
}
export function eventSnapshotPlate(snapshot:unknown,kind:'infraction_plate'|'observed_plate'):string|null{
  if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))return null;
  const raw=(snapshot as Record<string,unknown>)[kind];
  if(typeof raw!=='string')return null;
  const plate=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');
  return /^[A-Z0-9]{2,12}$/.test(plate)?plate:null;
}
export function eventMainPlate(snapshot:unknown):string|null{
  return eventSnapshotPlate(snapshot,'infraction_plate')||
    eventSnapshotPlate(snapshot,'observed_plate');
}
type DwellingSource='sealed'|'corroborated'|'current'|'unknown';
type DwellingResolution={label:string;verified:boolean;source:DwellingSource};
function activeAdminRecipient(row:Row,members:Member[],originalTo:string):boolean{
  return members.some(m=>m.community_id===row.community_id&&
    m.profile_state==='Activo'&&m.membership_state==='Activo'&&
    Array.isArray(m.roles)&&m.roles.includes('ADMIN')&&
    String(m.email||'').trim().toLowerCase()===originalTo.toLowerCase());
}
function originalRecipient(row:Row,members:Member[],originalTo:string):boolean{
  return Boolean(row.owner_user_id)&&members.some(m=>
    m.community_id===row.community_id&&m.user_id===row.owner_user_id&&
    m.profile_state==='Activo'&&m.membership_state==='Activo'&&
    Array.isArray(m.roles)&&m.roles.includes('PROPIETARIO')&&
    String(m.email||'').trim().toLowerCase()===originalTo.toLowerCase());
}
function dwellingLabel(blockValue:unknown,floorValue:unknown,apartmentValue:unknown,
  fallback:unknown):string|null{
  const block=String(blockValue||'').trim().replace(/^Bloque\s*/i,'');
  const floor=String(floorValue||'').trim();
  const apartment=String(apartmentValue||'').trim();
  const label=block&&floor&&apartment
    ?'Bloque '+block+', '+floor+' '+apartment
    :String(fallback||'').trim();
  return !label||label.length>160||/[<>\r\n]/.test(label)||
    /^(sin vivienda atribuida|no identificada)$/i.test(label)?null:label;
}
export function historicalDwellingLabel(row:Row,members:Member[],originalTo:string,
  incident:Row|null=null,home:Row|null=null):DwellingResolution{
  const missing:DwellingResolution={label:'No identificada',verified:false,source:'unknown'};
  if(!originalRecipient(row,members,originalTo))return missing;
  const snapshot=row.event_snapshot;
  const frozen=snapshot&&typeof snapshot==='object'&&!Array.isArray(snapshot)
    ?snapshot.official_document:null;
  if(frozen!==null&&frozen!==undefined){
    // A present but invalid seal blocks any mutable-data fallback.
    if(typeof frozen!=='object'||Array.isArray(frozen)||
       frozen.schema!=='parking-official-document-v1'||
       frozen.community_id!==row.community_id||
       frozen.entity_id!==row.entity_id||
       frozen.event_type!==row.event_type||
       !Number.isFinite(Date.parse(String(frozen.event_at||'')))||
       Date.parse(String(frozen.event_at))!==Date.parse(String(row.event_at))||
       !frozen.case||typeof frozen.case!=='object'||
       !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
         String(frozen.case.ID_Vivienda||'')))return missing;
    const label=dwellingLabel(frozen.case.Bloque,frozen.case.Planta,
      frozen.case.Apartamento,frozen.housing_label);
    return label?{label,verified:true,source:'sealed'}:missing;
  }
  // Legacy dispatch rows froze owner and plates but no housing ID.
  // This is a conservative corroboration, NOT an immutable historical seal:
  // enforce owner at event, no late attribution, same dwelling/community,
  // current owner still matching, and dwelling predating the incident.
  if(!incident||!home||incident.dwelling_attributed_late!==false||
     incident.dwelling_attributed_at!=null||
     !incident.dwelling_id||incident.responsible_at_event_user_id!==row.owner_user_id||
     incident.community_id!==row.community_id||home.id!==incident.dwelling_id||
     home.community_id!==row.community_id||
     home.responsible_user_id!==row.owner_user_id||
     !Number.isFinite(Date.parse(String(incident.created_at||'')))||
     !Number.isFinite(Date.parse(String(home.created_at||'')))||
     Date.parse(String(home.created_at))>Date.parse(String(incident.created_at)))return missing;
  const label=dwellingLabel(home.block,home.floor,home.apartment,home.display_name);
  return label?{label,verified:false,source:'corroborated'}:missing;
}
export async function resolveIncidentEmailFields(service:any,row:Row,members:Member[],
  originalTo:string):Promise<IncidentEmailFields>{
  if(!['incident.created','incident.closed','incident.corrected','incident.dwelling_assigned'].includes(row.event_type))
    throw new Error('Not an incident email event');
  const incident=value<Row|null>(await service.from('incidents')
    .select('id,community_id,dwelling_id,vehicle_id,dwelling_attributed_late,dwelling_attributed_at,dwelling_attributed_manually,responsible_at_event_user_id,created_at,photo_url')
    .eq('community_id',row.community_id).eq('id',row.entity_id).maybeSingle(),
    'incident identity');
  if(!incident)throw new Error('Incident not found for email identity');
  if(row.event_type==='incident.dwelling_assigned'){
    // Frozen CURRENT dwelling at attribution; this is never the historic
    // actor recorded when the parking incident originally occurred.
    const snapshot=row.event_snapshot;
    if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot)||
      incident.dwelling_attributed_manually!==true||
      incident.dwelling_id!==snapshot.dwelling_id||
      row.owner_user_id!==snapshot.assigned_owner_user_id||
      !row.owner_user_id||
      String(incident.photo_url||'')!==String(snapshot.original_photo_url||'')||
      Date.parse(String(incident.created_at||''))!==
        Date.parse(String(snapshot.original_created_at||'')))
      throw new Error('F11_3_FROZEN_ATTRIBUTION_MISMATCH');
    const label=String(snapshot.dwelling_label||'').trim();
    if(!label||label.length>160||/[<>\r\n]/.test(label))
      throw new Error('F11_3_DWELLING_LABEL_INVALID');
    const activeOwner=members.some(m=>
      m.user_id===row.owner_user_id&&m.community_id===row.community_id&&
      m.profile_state==='Activo'&&m.membership_state==='Activo'&&
      Array.isArray(m.roles)&&m.roles.includes('PROPIETARIO')&&
      String(m.email||'').trim().toLowerCase()===originalTo.toLowerCase());
    if(!activeOwner)throw new Error('F11_3_OWNER_RECIPIENT_INVALID');
    const originalCreatedAt=String(snapshot.original_created_at||'');
    if(!Number.isFinite(Date.parse(originalCreatedAt))||
       Date.parse(originalCreatedAt)>Date.parse(String(row.event_at)))
       throw new Error('F11_3_ORIGINAL_DATE_INVALID');
    return {plate:eventMainPlate(snapshot)||'No consta',
      observedPlate:eventSnapshotPlate(snapshot,'observed_plate'),
      dwelling:label,createdAt:originalCreatedAt,
      dwellingVerified:false,dwellingSource:'current'};
  }
  const createdAt=String(row.event_type!=='incident.closed'?row.event_at:incident.created_at||'');
  if(!createdAt||!Number.isFinite(Date.parse(createdAt)))throw new Error('Missing original registration time');
  if(row.event_type==='incident.closed'&&Date.parse(createdAt)>Date.parse(row.event_at))
    throw new Error('Closing time precedes original registration');
  let home:Row|null=null;
  const frozen=row.event_snapshot&&typeof row.event_snapshot==='object'
    ?row.event_snapshot.official_document:null;
  const candidate=row.owner_user_id&&incident.dwelling_id&&
    incident.dwelling_attributed_late===false&&incident.dwelling_attributed_at==null&&
    incident.responsible_at_event_user_id===row.owner_user_id&&
    (frozen===null||frozen===undefined);
  if(candidate){
    // Creation dispatch timestamps and owner are captured at INSERT.
    // For closure, require a matching creation dispatch before considering
    // mutable housing information as corroborating (not sealing) evidence.
    let originalMatch=['incident.created','incident.corrected'].includes(row.event_type)&&
      Date.parse(String(row.event_at))===Date.parse(String(incident.created_at));
    if(row.event_type==='incident.closed'){
      const opening=value<Row|null>(await service.from('parking_notification_dispatch')
        .select('owner_user_id,event_at')
        .eq('community_id',row.community_id).eq('entity_id',row.entity_id)
        .eq('event_type','incident.created').eq('origin','live').maybeSingle(),
        'opening event identity');
      originalMatch=Boolean(opening&&opening.owner_user_id===row.owner_user_id&&
        Number.isFinite(Date.parse(String(opening.event_at)))&&
        Date.parse(String(opening.event_at))===Date.parse(String(incident.created_at)));
    }
    if(originalMatch){
      home=value<Row|null>(await service.from('dwellings')
        .select('id,community_id,display_name,block,floor,apartment,responsible_user_id,created_at')
        .eq('community_id',row.community_id).eq('id',incident.dwelling_id).maybeSingle(),
        'corroborated incident dwelling');
    }
  }
  let residence=historicalDwellingLabel(row,members,originalTo,incident,home);
  // A reliable original seal is always preferred. Reject damaged/forged seals;
  // never fill their gaps from editable present-day relationships.
  const sealedIsPresent=frozen!==null&&frozen!==undefined;
  if(residence.source==='unknown'&&!sealedIsPresent){
    const current=await resolveCurrentIncidentDwellingPreview(service,row,incident);
    // A named original OWNER must still own the dwelling today and be the
    // real active original recipient. A case with no original owner only
    // exposes current housing to authorized ADMIN recipients, never a later owner.
    const originalOwner=row.owner_user_id||null;
    const ownerAllowed=originalOwner&&originalRecipient(row,members,originalTo)&&
      current.ownerId===originalOwner;
    const adminOnlyAllowed=!originalOwner&&
      activeAdminRecipient(row,members,originalTo);
    const conflict=Boolean(incident.responsible_at_event_user_id&&originalOwner&&
      incident.responsible_at_event_user_id!==originalOwner);
    let inconsistentOpening=false;
    if(current.label&&originalOwner&&row.event_type==='incident.closed'){
      const original=value<Row|null>(await service.from('parking_notification_dispatch')
        .select('owner_user_id').eq('community_id',row.community_id)
        .eq('entity_id',row.entity_id).eq('event_type','incident.created')
        .eq('origin','live').maybeSingle(),'original opening recipient');
      inconsistentOpening=Boolean(original&&original.owner_user_id!==originalOwner);
    }
    if(current.label&&!conflict&&!inconsistentOpening&&(ownerAllowed||adminOnlyAllowed)){
      residence={
        label:current.label,
        source:'current',verified:false
      };
    }
  }
  return {
    plate:eventMainPlate(row.event_snapshot)||'No consta',
    observedPlate:eventSnapshotPlate(row.event_snapshot,'observed_plate'),
    dwelling:residence.label,createdAt,dwellingVerified:residence.verified,
    dwellingSource:residence.source
  };
}
