// Read-only current housing reference, usable by authorized previews and
// recipient-isolated mail identity checks. It is never proof of past ownership.
// Recipients must NEVER be inferred from this current vehicle mapping.

type Row=Record<string,any>;
export type CurrentDwellingReference={
  label:string|null;ownerId:string|null;
  source:'incident-link'|'vehicle-link'|'unique-current-plate'|'none';
};
function eventMainPlate(snapshot:unknown):string|null{
  if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))return null;
  const s=snapshot as Record<string,unknown>;
  for(const key of ['infraction_plate','observed_plate']){
    const raw=s[key];
    if(typeof raw!=='string')continue;
    const plate=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(/^[A-Z0-9]{2,12}$/.test(plate))return plate;
  }
  return null;
}
function read<T>(response:{data:T|null;error:any},label:string):T{
  if(response.error)throw new Error(label+': '+String(response.error.message||response.error));
  return response.data as T;
}
function safeLabel(home:Row|null):string|null{
  if(!home)return null;
  const block=String(home.block||'').trim().replace(/^Bloque\s*/i,'');
  const floor=String(home.floor||'').trim();
  const apartment=String(home.apartment||'').trim();
  const full=block&&floor&&apartment
    ?'Bloque '+block+', '+floor+' '+apartment
    :String(home.display_name||'').trim();
  return full&&full.length<=160&&!/[<>\r\n]/.test(full)?full:null;
}
export async function resolveCurrentIncidentDwellingPreview(
  service:any, dispatch:Row, incident:Row
):Promise<CurrentDwellingReference>{
  const missing:CurrentDwellingReference={label:null,ownerId:null,source:'none'};
  const community=String(dispatch.community_id||'');
  if(!community||incident.community_id!==community)return missing;
  const lookupHome=async(id:unknown):Promise<{label:string;ownerId:string|null}|null>=>{
    if(!id)return null;
    const home=read<Row|null>(await service.from('dwellings')
      .select('id,community_id,display_name,block,floor,apartment,responsible_user_id')
      .eq('community_id',community).eq('id',id).maybeSingle(),'current dwelling');
    if(!home||home.community_id!==community)return null;
    const label=safeLabel(home);
    return label?{label,ownerId:typeof home.responsible_user_id==='string'?
      home.responsible_user_id:null}:null;
  };
  // Explicit case link takes precedence, whether the case is open or closed.
  const caseHome=await lookupHome(incident.dwelling_id);
  if(caseHome)return {...caseHome,source:'incident-link'};

  let vehicle:Row|null=null;
  let source:CurrentDwellingReference['source']='none';
  if(incident.vehicle_id){
    vehicle=read<Row|null>(await service.from('vehicles')
      .select('id,community_id,dwelling_id')
      .eq('community_id',community).eq('id',incident.vehicle_id).maybeSingle(),
      'current linked vehicle');
    if(vehicle)source='vehicle-link';
  } else {
    // Match only the original event plate, never the editable case plate.
    const plate=eventMainPlate(dispatch.event_snapshot);
    if(plate){
      const matches=read<Row[]>(await service.from('vehicles')
        .select('id,community_id,dwelling_id,normalized_habitual_plate')
        .eq('community_id',community).eq('normalized_habitual_plate',plate)
        .limit(2),'current registered plate');
      if(matches.length===1){vehicle=matches[0];source='unique-current-plate';}
    }
  }
  if(!vehicle||vehicle.community_id!==community)return missing;
  const home=await lookupHome(vehicle.dwelling_id);
  return home?{...home,source}:missing;
}
