// Real HTTP/JWT/PostgREST integration against disposable LOCAL Supabase only.
// Reuses the existing rollback-only PgTAP fixture; no production endpoints.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';

if(process.env.GITHUB_ACTIONS!=='true'||process.env.CI!=='true')
  throw Error('Run only in ephemeral GitHub Actions CI');
const status=execFileSync('supabase',['status','-o','env'],{encoding:'utf8'});
const cfg=Object.fromEntries(status.split(/\r?\n/).flatMap(s=>{
  const m=s.match(/^([A-Z_]+)=(.*)$/);
  return m?[[m[1],m[2].trim().replace(/^["']|["']$/g,'')]]:[];
}));
const url=new URL(cfg.API_URL||'');
if(url.protocol!=='http:' || !['localhost','127.0.0.1'].includes(url.hostname) ||
   url.port!=='54321' || url.pathname!=='/' || !cfg.ANON_KEY || !cfg.JWT_SECRET)
  throw Error('Refusing non-local Supabase or missing LOCAL JWT config');
const endpoint=url.origin+'/rest/v1';
const ID={
  owner:'f0630000-0000-4000-8000-000000000001',
  admin:'f0630000-0000-4000-8000-000000000002',
  community:'f0630000-0000-4000-8000-000000000003',
  dwelling:'f0630000-0000-4000-8000-000000000004',
  temp:'f0630000-0000-4000-8000-000000000005',
  none:'f0630000-0000-4000-8000-000000000006',
  root:'f0640000-0000-4000-8000-000000000001',
  control:'f0640000-0000-4000-8000-000000000002',
  habit:'f0640000-0000-4000-8000-000000000003'
};
function sql(query){
  try {
    execFileSync('psql',['-X','-v','ON_ERROR_STOP=1','-h','127.0.0.1',
      '-p','54322','-U','postgres','-d','postgres'],{input:query,
      env:{...process.env,PGPASSWORD:'postgres'},timeout:30000,
      stdio:['pipe','pipe','pipe']});
  } catch (error) {
    const stderr=String(error.stderr||'');
    const diagnostic=stderr.split(/\r?\n/)
      .filter(line=>/ERROR:|DETAIL:|HINT:|FATAL:|psql:/i.test(line))
      .join(' ').slice(0,330);
    throw Error('ISOLATED_PSQL '+(diagnostic||'local SQL fixture rejected'));
  }
}
function token(id){
  const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
  const now=Math.floor(Date.now()/1000);
  const unsigned=encode({alg:'HS256',typ:'JWT'})+'.'+encode({
    iss:'supabase',sub:id,role:'authenticated',aud:'authenticated',
    iat:now,exp:now+1200
  });
  return unsigned+'.'+createHmac('sha256',cfg.JWT_SECRET)
    .update(unsigned).digest('base64url');
}
const tokens={owner:token(ID.owner),admin:token(ID.admin),
  root:token(ID.root),control:token(ID.control)};
async function call(role,path,body,method='POST'){
  const response=await fetch(endpoint+path,{
    method,headers:{apikey:cfg.ANON_KEY,
      authorization:'Bearer '+(role==='anon'?cfg.ANON_KEY:tokens[role]),
      'content-type':'application/json',
      ...(path.startsWith('/rpc/')?{}:{prefer:'return=minimal'})},
    ...(body===undefined?{}:{body:JSON.stringify(body)}),
    redirect:'error',signal:AbortSignal.timeout(12000)
  });
  const raw=await response.text();
  let payload=null;
  try {payload=raw?JSON.parse(raw):null}
  catch {throw Error('Non JSON local API '+response.status)}
  return {status:response.status,data:payload};
}
const ids=[ID.temp,ID.none,ID.habit];
async function eligibility(role){return call(role,'/rpc/incident_can_regularize',
  {p_incident_ids:ids})}
function eligible(rows,id){return rows.find(r=>r.incident_id===id)?.can_regularize}
async function rpc(role,name,payload){
  const r=await call(role,'/rpc/'+name,payload);
  assert.equal(r.status,200,name+': '+JSON.stringify(r.data));
  return r.data;
}
before(()=>{
  const original=readFileSync('supabase/tests/046_owner_regularization_manual_close.sql','utf8');
  const start=original.indexOf('insert into auth.users(');
  const end=original.indexOf('select is((select count(*)');
  if(start<0||end<=start||!original.includes('rollback;'))
    throw Error('PgTAP fixture changed; refuse to seed');
  const setup=original.slice(start,end);
  // Only database installed on THIS ephemeral GitHub runner.
  sql('BEGIN;\n'+setup+"\n"+
    "INSERT INTO auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,email_change,email_change_token_new,recovery_token) VALUES "+
    "('"+ID.root+"','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f064-root@example.invalid','',now(),'{}','{}',now(),now(),'','','',''),"+
    "('"+ID.control+"','00000000-0000-0000-0000-000000000000','authenticated','authenticated','f064-control@example.invalid','',now(),'{}','{}',now(),now(),'','','','');\n"+
    // Only the disposable PostgreSQL seed may bypass the ROOT flag update guard.
    "SET LOCAL session_replication_role=replica;\n"+
    // app_bootstrap() chooses the oldest active community for ROOT. Order
    // this disposable fixture first so ROOT selects the same local tenant.
    "UPDATE public.communities SET created_at='2000-01-01 00:00:00+00' WHERE id='"+ID.community+"';\n"+
    "UPDATE public.profiles SET is_root=true WHERE user_id='"+ID.root+"';\n"+
    "SET LOCAL session_replication_role=origin;\n"+
    "INSERT INTO public.community_members(community_id,user_id,roles,state) VALUES ('"+ID.community+"','"+ID.control+"',ARRAY['CONTROL'],'Activo');\n"+
    "INSERT INTO public.incidents(id,community_id,dwelling_id,type,observed_plate,infraction_plate,occurred_at) VALUES ('"+ID.habit+"','"+ID.community+"','"+ID.dwelling+"','Matrícula no registrada','F064HAB','F064HAB',now()-interval '2 days');\n"+
    // False flags in a synthetic community: seed bypasses application audit trigger.
    "SET LOCAL session_replication_role=replica;\n"+
    "INSERT INTO public.community_settings(community_id,key,value) VALUES ('"+ID.community+"','IncidenciaPlazoPropuestaActiva','\"true\"'::jsonb), ('"+ID.community+"','IncidenciaAutoRegularizacionQRActiva','\"false\"'::jsonb), ('"+ID.community+"','IncidenciaAutoRegularizacionVehiculoActiva','\"false\"'::jsonb) ON CONFLICT (community_id,key) DO NOTHING;\n"+
    "SET LOCAL session_replication_role=origin;\nCOMMIT;");
});
test('ADMIN baseline returns no accredited candidates',async()=>{
  const r=await eligibility('admin');
  assert.equal(r.status,200,JSON.stringify(r.data));
  assert.equal(r.data.length,3);
  assert.ok(r.data.every(x=>x.can_regularize===false));
});
test('owner habitual registration creates accreditation for ADMIN and ROOT',async()=>{
  await rpc('owner','save_parking_vehicle',{p_payload:{
    ID_Vivienda:ID.dwelling,MatriculaHabitual:'F064HAB',Tipo:'Moto'}});
  for(const role of ['admin','root']){
    const r=await eligibility(role);
    assert.equal(r.status,200,JSON.stringify(r.data));
    assert.equal(eligible(r.data,ID.habit),true);
    assert.equal(eligible(r.data,ID.none),false);
  }
});
test('owner temporary registration is verified through real PostgreSQL',async()=>{
  await rpc('owner','save_parking_vehicle',{p_payload:{
    ID_Vivienda:ID.dwelling,MatriculaHabitual:'F063CAR',Tipo:'Moto'}});
  const owned=await call('owner','/vehicles?select=id&habitual_plate=eq.F063CAR',undefined,'GET');
  assert.equal(owned.status,200,JSON.stringify(owned.data));
  assert.equal(owned.data.length,1);
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',
    year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const r=await call('owner','/temporary_periods',{community_id:ID.community,
    vehicle_id:owned.data[0].id,temporary_plate:'F063TMP',starts_at:date,
    ends_at:date,state:'Activo',created_by:ID.owner});
  assert.ok([201,204].includes(r.status),JSON.stringify(r.data));
  const result=await eligibility('admin');
  assert.equal(result.status,200,JSON.stringify(result.data));
  assert.equal(eligible(result.data,ID.temp),true);
  assert.equal(eligible(result.data,ID.habit),true);
});
test('CONTROL, owner and anonymous cannot query staff-only eligibility',async()=>{
  for(const role of ['owner','control','anon']){
    const r=await eligibility(role);
    if(r.status===200)assert.equal(r.data.length,0,role+' leaked proposals');
    else assert.ok([401,403,404].includes(r.status),role+': '+r.status);
  }
});
test('no automatic close and both flags remain disabled',async()=>{
  const incidents=await call('admin','/incidents?select=state,closed_at&community_id=eq.'+
    ID.community,undefined,'GET');
  assert.equal(incidents.status,200,JSON.stringify(incidents.data));
  assert.equal(incidents.data.length,3);
  assert.ok(incidents.data.every(r=>r.state==='Abierta'&&r.closed_at===null));
  const flags=await call('admin','/community_settings?select=key,value&community_id=eq.'+
    ID.community+'&key=in.(IncidenciaAutoRegularizacionQRActiva,IncidenciaAutoRegularizacionVehiculoActiva)',undefined,'GET');
  assert.equal(flags.status,200,JSON.stringify(flags.data));
  assert.equal(flags.data.length,2);
  assert.ok(flags.data.every(r=>r.value==='false'));
});
