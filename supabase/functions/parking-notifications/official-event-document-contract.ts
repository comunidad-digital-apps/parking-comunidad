// Contract for a frozen official incident document at the EVENT boundary.
// Pure validation only. No Supabase access, document generation, Storage or mail.
// Event snapshots emitted by the current grouped SQL trigger are insufficient:
// do not synthesize missing photographs, follow-ups or historical housing fields.
export type OfficialEventType='incident.created'|'incident.closed';
export type EvidenceRef={path:string;sha256:string};
export type OfficialCaseSnapshot={
  ID_Incidencia:string;Estado:'Abierta'|'Cerrada';
  FechaHora:string;MatriculaObservada:string;Tipo:string;Descripcion:string;
  Bloque:string|null;Planta:string|null;Apartamento:string|null;
  Seguimientos:Array<{
    ID_Seguimiento:string;FechaHora:string;Observacion:string;
    NumeroIntento:number;Fotos:EvidenceRef[];
  }>;
  Fotos:EvidenceRef[];
  FechaCierre?:string|null;AccionCierre?:string|null;ComentarioCierre?:string|null;
  CompliancePoints?:number|null;ComplianceOutcome?:string|null;
  ComplianceRuleVersion?:string|null;ComplianceScoredAt?:string|null;
};
export type OfficialEventDocumentSnapshot={
  schema:'parking-official-document-v1';
  community_id:string;entity_id:string;
  event_type:OfficialEventType;event_at:string;
  housing_label:string;case:OfficialCaseSnapshot;
};
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HEX64=/^[0-9a-f]{64}$/i;
function object(value:unknown):value is Record<string,unknown>{
  return !!value&&typeof value==='object'&&!Array.isArray(value);
}
function timestamp(v:unknown):v is string{
  return typeof v==='string'&&v.trim()!==''&&Number.isFinite(Date.parse(v))&&
    /(?:Z|[+-]\d\d:\d\d)$/.test(v);
}
function required(v:unknown):v is string{return typeof v==='string'&&v.trim().length>0;}
function evidence(ref:unknown,communityId:string):boolean{
  if(!object(ref)||!required(ref.path)||typeof ref.sha256!=='string'||!HEX64.test(ref.sha256))
    return false;
  const path=ref.path;
  // Paths must be opaque private object keys, never public/signed URLs or
  // cross-community references. The upload/access policy is checked separately.
  return path.startsWith(communityId+'/')&&
    !path.includes('..')&&!/[?#\\]/.test(path)&&!/^https?:/i.test(path);
}
export function assertOfficialEventDocumentSnapshot(input:unknown):OfficialEventDocumentSnapshot{
  const fail=(reason:string):never=>{throw new Error('OFFICIAL_EVENT_SNAPSHOT_INCOMPLETE: '+reason);};
  if(!object(input)||input.schema!=='parking-official-document-v1')
    return fail('schema');
  const event=input.event_type;
  if(event!=='incident.created'&&event!=='incident.closed')return fail('event type');
  if(typeof input.community_id!=='string'||!UUID.test(input.community_id)||
     typeof input.entity_id!=='string'||!UUID.test(input.entity_id))
    return fail('event identity');
  if(!timestamp(input.event_at))return fail('event timestamp');
  if(!required(input.housing_label))return fail('historical housing label');
  if(!object(input.case))return fail('case snapshot');
  const row=input.case;
  if(row.ID_Incidencia!==input.entity_id||!timestamp(row.FechaHora)||
     !required(row.MatriculaObservada)||!required(row.Tipo)||typeof row.Descripcion!=='string')
    return fail('case identity/fields');
  // Explicit null is allowed for missing historical housing components;
  // absent keys are not: they must have been frozen at the event boundary.
  for(const key of ['Bloque','Planta','Apartamento']){
    if(!(key in row)||!(row[key]===null||typeof row[key]==='string'))
      return fail('historical housing component '+key);
  }
  if(!Array.isArray(row.Fotos)||!row.Fotos.every(r=>evidence(r,input.community_id as string)))
    return fail('initial evidence manifest');
  if(!Array.isArray(row.Seguimientos))return fail('follow-up manifest');
  if(row.Seguimientos.length>200||row.Fotos.length>100)return fail('manifest limits');
  for(const f of row.Seguimientos){
    if(!object(f)||!required(f.ID_Seguimiento)||!timestamp(f.FechaHora)||
       typeof f.Observacion!=='string'||!Number.isInteger(f.NumeroIntento)||
       !Array.isArray(f.Fotos)||f.Fotos.length>100||
       !f.Fotos.every(r=>evidence(r,input.community_id as string)))
      return fail('follow-up integrity');
    if(Date.parse(f.FechaHora as string)>Date.parse(input.event_at as string))
      return fail('future follow-up');
  }
  if(event==='incident.created'){
    if(row.Estado!=='Abierta'||row.Seguimientos.length!==0||
       row.FechaCierre||row.AccionCierre||row.ComentarioCierre)
      return fail('opening contains later case history');
  }else if(row.Estado!=='Cerrada'||!timestamp(row.FechaCierre)||
     !required(row.AccionCierre)||typeof row.ComentarioCierre!=='string'){
    return fail('closed case resolution');
  }
  if(Date.parse(row.FechaHora as string)>Date.parse(input.event_at as string))
    return fail('event precedes opening');
  if(event==='incident.closed'&&Date.parse(row.FechaCierre as string)>Date.parse(input.event_at as string))
    return fail('closure after event');
  return input as unknown as OfficialEventDocumentSnapshot;
}
