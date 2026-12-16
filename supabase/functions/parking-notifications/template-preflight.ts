// Read-only Resend preflight. This module NEVER sends an email.
const CONTRACT=[
  {event:'incident.created',alias:'incident-notification',
    variables:['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL']},
  {event:'incident.closed',alias:'incidencia-cerrada',
    variables:['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CLOSED_AT','CASE_URL','PDF_URL']},
  {event:'request.created',alias:'parking-request-notice',
    variables:['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL']},
  {event:'request.resolved',alias:'solicitud-resuelta',
    variables:['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','RESOLVED_AT','RESULT','CASE_URL']},
  {event:'weekly.report',alias:'weekly-incident-report',
    variables:['WEEK_START','WEEK_END','APP_URL']}
] as const;
export type PreflightResult={
  ready:boolean;
  templates:Array<{
    event:string;alias:string;published:boolean;variablesMatch:boolean;
    senderMatches:boolean;expectedVariables:string[];actualVariables:string[];
    missingVariables:string[];extraVariables:string[];error?:string;
    htmlSha256?:string|null;htmlBytes?:number;
    unusedDeclaredVariables?:string[];currentVersionId?:string|null;
    hasUnpublishedVersions?:boolean|null
  }>
};
export async function inspectResendTemplates(
  apiKey:string,expectedSender='notificaciones@parking-comunidad.cloudns.ph',
  fetchImpl:typeof fetch=fetch
):Promise<PreflightResult>{
  if(!/^re_[a-z0-9_-]{8,}$/i.test(apiKey)){
    return {ready:false,templates:CONTRACT.map(x=>({
      event:x.event,alias:x.alias,published:false,variablesMatch:false,
      senderMatches:false,expectedVariables:[...x.variables],actualVariables:[],
      missingVariables:[...x.variables],extraVariables:[],
      error:'Resend preflight API key not configured'
    }))};
  }
  const checks=await Promise.all(CONTRACT.map(async item=>{
    try{
      const response=await fetchImpl('https://api.resend.com/templates/'+item.alias,{
        method:'GET',headers:{authorization:'Bearer '+apiKey},
        signal:AbortSignal.timeout(8000)
      });
      if(!response.ok){
        if(response.status===401||response.status===403)
          throw new Error('Resend metadata key unauthorized (HTTP '+response.status+')');
        throw new Error('Resend metadata request failed (HTTP '+response.status+')');
      }
      const document=await response.json();
      const published=document?.status==='published';
      const rawVariables=Array.isArray(document?.variables)?document.variables:[];
      const declared:string[]=rawVariables.map((value:unknown)=>{
        if(!value||typeof value!=='object')return '';
        const variable=value as Record<string,unknown>;
        return String(variable.key||'');
      });
      const actual=new Set<string>(declared);
      const variablesMatch=actual.size===item.variables.length &&
        item.variables.every(name=>actual.has(name));
      const senderMatches=String(document?.from||'').toLowerCase()
        .includes(expectedSender.toLowerCase());
      // Resend's GET template response includes HTML. Expose a fingerprint
      // and structural checks only; never return, log or persist the HTML.
      // No baseline is bundled, so a fingerprint is NOT proof of visual parity.
      const html=typeof document?.html==='string'?document.html:'';
      const text=typeof document?.text==='string'?document.text:'';
      const subject=typeof document?.subject==='string'?document.subject:'';
      const htmlBytes=html?new TextEncoder().encode(html):new Uint8Array();
      const htmlSha256=htmlBytes.length
        ?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',htmlBytes)))
          .map(value=>value.toString(16).padStart(2,'0')).join('')
        :null;
      const references=new Set<string>();
      for(const token of (html+'\n'+text+'\n'+subject)
        .matchAll(/\{\{\{?\s*([A-Z][A-Z0-9_]*)\s*\}\}\}?/g))
        references.add(token[1]);
      const unusedDeclaredVariables=htmlBytes.length
        ?[...item.variables].filter(name=>!references.has(name)):[];
      const currentVersionId=typeof document?.current_version_id==='string'
        ?document.current_version_id:null;
      const hasUnpublishedVersions=typeof document?.has_unpublished_versions==='boolean'
        ?document.has_unpublished_versions:null;
      const expectedVariables:string[]=[...item.variables];
      const actualVariables:string[]=[...actual].sort();
      const missingVariables=expectedVariables.filter(name=>!actual.has(name));
      const extraVariables=actualVariables.filter(name=>!expectedVariables.includes(name));
      return {event:item.event,alias:item.alias,published,variablesMatch,senderMatches,
        expectedVariables,actualVariables,missingVariables,extraVariables,
        htmlSha256,htmlBytes:htmlBytes.length,unusedDeclaredVariables,
        currentVersionId,hasUnpublishedVersions};
    }catch(error){
      return {event:item.event,alias:item.alias,
        published:false,variablesMatch:false,senderMatches:false,
        expectedVariables:[...item.variables],actualVariables:[],
        missingVariables:[...item.variables],extraVariables:[],
        error:String(error).slice(0,100)};
    }
  }));
  return {ready:checks.every(x=>x.published&&x.variablesMatch&&x.senderMatches),
    templates:checks};
}
