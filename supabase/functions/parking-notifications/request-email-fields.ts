// Request context for published Resend templates. Read-only and conservative.
// Uses captured request origin_plate; never queries today's vehicle registration.
export type RequestEmailFields={
  plate:string; dwelling:string; createdAt:string;
  observedPlate:null;dwellingVerified:boolean
};
type Row=Record<string,any>;
type Member={user_id:string;community_id:string;email:string;
  profile_state:string;membership_state:string;roles:string[]};
function data<T>(response:{data:T|null;error:any},label:string):T{
  if(response.error)throw new Error(label+': '+String(response.error.message||response.error));
  return response.data as T;
}
export async function resolveRequestEmailFields(service:any,row:Row,members:Member[],
  originalTo:string):Promise<RequestEmailFields>{
  if(!['request.created','request.resolved'].includes(row.event_type))
    throw new Error('Unsupported request notification identity');
  const req=data<Row|null>(await service.from('requests').select(
    'id,community_id,dwelling_id,responsible_at_request_user_id,origin_plate,created_at,requested_at'
  ).eq('community_id',row.community_id).eq('id',row.entity_id).maybeSingle(),
  'request identity');
  if(!req)throw new Error('Request missing for email identity');
  const createdAt=String(row.event_type==='request.created'?row.event_at:req.requested_at||'');
  if(!createdAt||!Number.isFinite(Date.parse(createdAt)))throw new Error('Missing request creation time');
  if(row.event_type==='request.resolved'&&Date.parse(createdAt)>Date.parse(row.event_at))
    throw new Error('Request resolution precedes creation');

  // Every request is created from a registered vehicle and a required dwelling.
  // Never substitute missing source data with a benign-looking label: block
  // only this event for manual review instead.
  const plateSource=String(req.origin_plate||'').trim().toUpperCase();
  if(/[<>\r\n]/.test(plateSource))throw new Error('REQUEST_EMAIL_HISTORIC_PLATE_MISSING');
  const raw=plateSource.replace(/[^A-Z0-9]/g,'');
  if(!/^[A-Z0-9]{2,12}$/.test(raw))
    throw new Error('REQUEST_EMAIL_HISTORIC_PLATE_MISSING');
  if(!req.dwelling_id)
    throw new Error('REQUEST_EMAIL_HISTORIC_DWELLING_MISSING');
  const target=data<Row|null>(await service.from('dwellings').select(
    'id,community_id,display_name,block,floor,apartment'
  ).eq('community_id',row.community_id).eq('id',req.dwelling_id).maybeSingle(),
  'request dwelling');
  if(!target||target.community_id!==row.community_id)
    throw new Error('REQUEST_EMAIL_HISTORIC_DWELLING_MISSING');
  const block=String(target.block||'').trim().replace(/^Bloque\s*/i,'');
  const floor=String(target.floor||'').trim();
  const apartment=String(target.apartment||'').trim();
  const dwelling=block&&floor&&apartment
    ?'Bloque '+block+', '+floor+' '+apartment
    :String(target.display_name||'').trim();
  if(!dwelling||dwelling.length>160||/[<>\r\n]/.test(dwelling))
    throw new Error('REQUEST_EMAIL_HISTORIC_DWELLING_INVALID');
  return {plate:raw,dwelling,createdAt,observedPlate:null,dwellingVerified:true};
}
