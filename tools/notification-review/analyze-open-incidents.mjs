// LOCAL ONLY: reads exported JSON; never calls Supabase, Edge or Resend.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const labels=['BLOCKED_NO_DISPATCH','HELD_INDIVIDUAL_APPROVAL','REVIEW_LIVE_PENDING',
  'EXCLUDE_LEGACY_SENT','BLOCKED_PHOTO_REFERENCE_MISSING','REVIEW_OTHER_DISPATCH_STATE'];
function classify(r){
  if(r.enviado_legacy)return 'EXCLUDE_LEGACY_SENT';
  if(!r.tiene_foto)return 'BLOCKED_PHOTO_REFERENCE_MISSING';
  if(!r.dispatch_id)return 'BLOCKED_NO_DISPATCH';
  if(r.origin==='recovery'&&r.release_state==='held'&&r.estado_correo==='pending')
    return 'HELD_INDIVIDUAL_APPROVAL';
  if(r.origin==='live'&&r.release_state==='approved'&&r.estado_correo==='pending')
    return 'REVIEW_LIVE_PENDING';
  return 'REVIEW_OTHER_DISPATCH_STATE';
}
export function triageOpenIncidents(data){
  if(!Array.isArray(data)||data.length>5000)throw new Error('Expected array of max 5000 incidents');
  const ids=new Set(),dispatches=new Set();
  const items=data.map((r,i)=>{
    if(!r||typeof r!=='object'||Array.isArray(r))throw new Error('Invalid record '+i);
    for(const k of ['incidencia_id','matricula','motivo','fecha_incidencia',
      'estado_incidencia','dispatch_id','origin','release_state','estado_correo',
      'tiene_foto','propietario_historico_referenciado','enviado_legacy'])
      if(!Object.prototype.hasOwnProperty.call(r,k))throw new Error('Missing '+k+' in record '+i);
    if(!UUID.test(String(r.incidencia_id))||ids.has(r.incidencia_id))
      throw new Error('Invalid or repeated incident ID');
    ids.add(r.incidencia_id);
    if(r.estado_incidencia!=='Abierta')throw new Error('Non-open incident');
    if([r.enviado_legacy,r.tiene_foto,r.propietario_historico_referenciado]
      .some(x=>typeof x!=='boolean'))throw new Error('Invalid boolean');
    if(typeof r.fecha_incidencia!=='string'||
       !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(r.fecha_incidencia))
      throw new Error('Invalid timestamp');
    if(typeof r.matricula!=='string'||r.matricula.length>30||
       typeof r.motivo!=='string'||r.motivo.length>250)
      throw new Error('Invalid incident text');
    if(r.dispatch_id!==null){
      if(!UUID.test(String(r.dispatch_id))||dispatches.has(r.dispatch_id))
        throw new Error('Invalid or repeated dispatch');
      dispatches.add(r.dispatch_id);
    }else if([r.origin,r.release_state,r.estado_correo].some(x=>x!==null))
      throw new Error('Dispatch metadata without ID');
    return {
      incidencia_id:r.incidencia_id,matricula:r.matricula,motivo:r.motivo,
      fecha_incidencia:r.fecha_incidencia,dispatch_id:r.dispatch_id,
      origin:r.origin,release_state:r.release_state,estado_correo:r.estado_correo,
      clasificacion:classify(r),
      propietario_historico_referenciado:r.propietario_historico_referenciado,
      tiene_foto:r.tiene_foto,enviado_legacy:r.enviado_legacy,
      destinatario_historico_verificado:false,
      evidencia_fotografica_verificada:false,
      entregas_externas_conciliadas:false,
      autorizado_para_enviar:false,notas:''
    };
  });
  items.sort((a,b)=>a.fecha_incidencia.localeCompare(b.fecha_incidencia)||
    a.incidencia_id.localeCompare(b.incidencia_id));
  const counts=Object.fromEntries(labels.map(x=>[x,0]));
  for(const x of items)counts[x.clasificacion]++;
  return {total:items.length,counts,items};
}
function field(x){
  let s=x==null?'':String(x);
  if(/^\s*[=+@-]/.test(s))s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
export function triageCsv(result){
  const keys=['incidencia_id','matricula','motivo','fecha_incidencia','dispatch_id',
    'origin','release_state','estado_correo','clasificacion',
    'propietario_historico_referenciado','tiene_foto','enviado_legacy',
    'destinatario_historico_verificado','evidencia_fotografica_verificada',
    'entregas_externas_conciliadas','autorizado_para_enviar','notas'];
  return keys.join(',')+'\n'+result.items.map(x=>keys.map(k=>field(x[k])).join(',')).join('\n')+'\n';
}
export function triageMarkdown(r){
  const lines=[
    '# Incidencias abiertas - inventario para revision (sin envios)',
    '',
    '**NINGUN registro esta autorizado para enviar.** El JSON se analizo offline.',
    'No publicar este informe con matriculas en un repositorio.',
    '',
    'Incidencias Abiertas: '+r.total,
    '',
    '| Grupo | Cantidad |',
    '|---|---:|',
    '| Sin dispatch | '+r.counts.BLOCKED_NO_DISPATCH+' |',
    '| Recovery/held | '+r.counts.HELD_INDIVIDUAL_APPROVAL+' |',
    '| Live aprobado/pending - REVISAR | '+r.counts.REVIEW_LIVE_PENDING+' |',
    '| Legacy sent - excluir | '+r.counts.EXCLUDE_LEGACY_SENT+' |',
    '| Sin referencia de foto | '+r.counts.BLOCKED_PHOTO_REFERENCE_MISSING+' |',
    '| Otro estado | '+r.counts.REVIEW_OTHER_DISPATCH_STATE+' |',
    '',
    'Pendiente por CADA ID: verificar que sigue Abierta; identidad original; vivienda',
    'y destinatarios autorizados; foto en bytes; entregas y reservas previas de',
    'todos los proveedores; consistencia del motivo; autorizacion explicita.',
    'No retroceder el cutoff automatico ni cambiar estados held en bloque.',
    ''
  ];
  return lines.join('\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{
    const args=process.argv.slice(2);
    if(args.length!==4||args[0]!=='--input'||args[2]!=='--output')
      throw new Error('Usage: node tools/notification-review/analyze-open-incidents.mjs --input file.json --output directory');
    const r=triageOpenIncidents(JSON.parse(fs.readFileSync(args[1],'utf8')));
    fs.mkdirSync(args[3],{recursive:true});
    fs.writeFileSync(path.join(args[3],'inventario_revision.csv'),triageCsv(r));
    fs.writeFileSync(path.join(args[3],'resumen_revision.md'),triageMarkdown(r));
    fs.writeFileSync(path.join(args[3],'resumen_revision.json'),
      JSON.stringify({total:r.total,counts:r.counts},null,2)+'\n');
    console.log(JSON.stringify({total:r.total,counts:r.counts}));
  }catch(e){console.error(String(e?.message||e));process.exitCode=1;}
}
