// Resend dispatch grouping tests. Offline; no providers, database or credentials.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const result=buildSync({entryPoints:[new URL('../../supabase/functions/parking-notifications/grouped-mail.ts',import.meta.url).pathname],
  write:false,bundle:true,format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {makeGroupedEmail,resolveGroupedRecipients}=await import(
  'data:text/javascript;base64,'+Buffer.from(result).toString('base64')
);
const uuid=n=>String(n).padStart(8,'0')+'-0000-4000-8000-000000000001';
const base={id:uuid(10),community_id:uuid(11),entity_id:uuid(12),owner_user_id:uuid(1),
  event_type:'incident.created',event_at:'2026-12-07T10:30:00Z',
  type_label:'QR no presentado',state_label:'Abierta',
  period_start:null,period_end:null,attachment_path:null};
const member=(id,email,roles=['PROPIETARIO'])=>({
  user_id:uuid(id),community_id:uuid(11),email,roles,profile_state:'Activo',membership_state:'Activo'
});
const people=[
  member(1,'owner@example.net'),
  member(2,'z-admin@example.net',['ADMIN']),
  member(3,'a-admin@example.net',['ADMIN']),
  member(4,'b-admin@example.net',['ADMIN'])
];
const app='https://comunidad-digital-apps.github.io/parking-comunidad/index.html';
const DESIGNATED_ADMIN='a-admin@example.net';
const grouped=(row,members,url,fields)=>makeGroupedEmail(
  row,members,url,fields,DESIGNATED_ADMIN);
const recipients=(ownerId,members,cid)=>resolveGroupedRecipients(
  ownerId,members,cid,DESIGNATED_ADMIN);
const identity={plate:'1234ABC',dwelling:'Bloque 3 · Planta 2 · Puerta A',
  createdAt:'2026-12-07T10:30:00Z',observedPlate:'1234ABC',dwellingVerified:true};
test('one message with historical OWNER in To and designated ADMIN only in CC',()=>{
  const mail=grouped(base,people,app,identity);
  assert.equal(mail.recipient,'owner@example.net');
  assert.deepEqual(mail.cc,[DESIGNATED_ADMIN]);
  assert.equal(mail.template.id,'incident-notification');
  assert.deepEqual(Object.keys(mail.template.variables).sort(),
    ['CASE_URL','CREATED_AT','INCIDENT_TYPE','REFERENCE','PLATE','DWELLING'].sort());
  assert.equal(mail.template.variables.CREATED_AT,'07/12/2026, 11:30');
  assert.equal(mail.template.variables.PLATE,'1234ABC');
  assert.equal(mail.template.variables.DWELLING,'Bloque 3 · Planta 2 · Puerta A');
  assert.match(mail.template.variables.CASE_URL,/openIncident=/);
  assert.equal(mail.attachments.length,0);
});
test('unknown owner goes to ADMIN, no duplicate; revoked owner is never copied',()=>{
  const noOwner=grouped({...base,owner_user_id:null},people,app,identity);
  assert.equal(noOwner.recipient,'a-admin@example.net');
  assert.deepEqual(noOwner.cc,[]);
  const revoked=people.map(m=>m.user_id===uuid(1)?{...m,membership_state:'Suspendido'}:m);
  assert.equal(grouped(base,revoked,app,identity).recipient,'a-admin@example.net');
});
test('owner who is also ADMIN appears exactly once, in To',()=>{
  const people2=people.map(p=>p.user_id===uuid(1)?{...p,roles:['PROPIETARIO','ADMIN'],email:'ADMIN@EXAMPLE.NET'}:p);
  const mail=grouped(base,people2,app,identity);
  assert.equal(mail.recipient,'admin@example.net');
  assert.ok(!mail.cc.includes('admin@example.net'));
  assert.deepEqual(mail.cc,[DESIGNATED_ADMIN]);
});
test('dedupes admins by email, active role and membership; no administrators fails closed',()=>{
  const members=[...people,member(5,'a-admin@example.net',['ADMIN']),
    {...member(6,'inactive@example.net',['ADMIN']),profile_state:'Baja'}];
  assert.deepEqual(recipients(uuid(1),members,uuid(11)).cc,[DESIGNATED_ADMIN]);
  assert.throws(()=>recipients(uuid(1),people.filter(x=>!x.roles.includes('ADMIN')),uuid(11)));
});
test('incident.closed builds a grouped email',()=>{
  const row={...base,event_type:'incident.closed',state_label:'Aprobada',
    period_start:'2026-12-07',period_end:'2026-12-14'};
  const mail=grouped(row,people,app,identity);
  assert.ok(mail&&mail.template);
});
test('incident.closed variable names exactly match HTML',()=>{
  const row={...base,event_type:'incident.closed',state_label:'Aprobada',
    period_start:'2026-12-07',period_end:'2026-12-14'};
  const mail=grouped(row,people,app,identity);
  assert.deepEqual(Object.keys(mail.template.variables).sort(),
    ['CREATED_AT','CLOSED_AT','INCIDENT_TYPE','REFERENCE','CASE_URL','PDF_URL','PLATE','DWELLING'].sort());
  assert.equal(mail.template.variables.PDF_URL,mail.template.variables.CASE_URL+'&viewPdf=1');
  assert.equal(mail.template.variables.CREATED_AT,'07/12/2026, 11:30');
});
test('incident.closed alias is a valid published-template alias shape',()=>{
  const row={...base,event_type:'incident.closed',state_label:'Aprobada',
    period_start:'2026-12-07',period_end:'2026-12-14'};
  const mail=grouped(row,people,app,identity);
  assert.match(mail.template.id,/^[a-z-]+$/);
});
test('request.created exact Resend template variables',()=>{
  const row={...base,event_type:'request.created',state_label:'Aprobada'};
  const mail=grouped(row,people,app,identity);
  assert.deepEqual(Object.keys(mail.template.variables).sort(),
    ['CREATED_AT','REQUEST_TYPE','REFERENCE','CASE_URL','PLATE','DWELLING'].sort());
  assert.equal(mail.template.id,'parking-request-notice');
});
test('request.resolved exact Resend template variables',()=>{
  const row={...base,event_type:'request.resolved',state_label:'Aprobada'};
  const mail=grouped(row,people,app,identity);
  assert.deepEqual(Object.keys(mail.template.variables).sort(),
    ['CREATED_AT','RESOLVED_AT','REQUEST_TYPE','REFERENCE','CASE_URL','RESULT','PLATE','DWELLING'].sort());
  assert.equal(mail.template.variables.RESULT,'Aprobada');
  assert.equal(mail.template.variables.CREATED_AT,'07/12/2026, 11:30');
  assert.equal(mail.template.variables.PLATE,'1234ABC');
  assert.equal(mail.template.variables.DWELLING,'Bloque 3 · Planta 2 · Puerta A');
  assert.equal(mail.template.id,'solicitud-resuelta');
});
test('weekly.report exact Resend template variables',()=>{
  const row={...base,event_type:'weekly.report',state_label:'Aprobada',
    period_start:'2026-12-07',period_end:'2026-12-14'};
  const mail=grouped(row,people,app,identity);
  assert.deepEqual(Object.keys(mail.template.variables).sort(),
    ['WEEK_START','WEEK_END','APP_URL'].sort());
  assert.equal(mail.template.variables.WEEK_END,'13/12/2026');
  assert.equal(mail.template.id,'weekly-incident-report');
});
test('incident emails fail closed without verified identity fields',()=>{
  assert.throws(()=>grouped(base,people,app),/Verified incident email fields/);
  const close={...base,event_type:'incident.closed'};
  assert.throws(()=>grouped(close,people,app),/Verified incident email fields/);
  const fallback=grouped(base,people,app,{
    ...identity,plate:'No consta',dwelling:'No identificada',dwellingVerified:false
  });
  assert.equal(fallback.template.variables.DWELLING,'No identificada');
  assert.equal(fallback.template.variables.PLATE,'No consta');
});

test('request emails require identity fields',()=>{
  const created={...base,event_type:'request.created'};
  const resolved={...base,event_type:'request.resolved',state_label:'Aprobada'};
  assert.throws(()=>grouped(created,people,app),/Verified request email fields/);
  assert.throws(()=>grouped(resolved,people,app),/Verified request email fields/);
});

test('foreign-community members cannot receive incident data',()=>{
  const foreign=people.map(m=>({...m,community_id:uuid(99)}));
  assert.throws(()=>grouped(base,foreign,app,identity),/Designated operational admin/);
  const localAdmins=people.filter(p=>p.roles.includes('ADMIN'));
  const crossOwner={...people[0],community_id:uuid(99)};
  const result=grouped(base,[...localAdmins,crossOwner],app,identity);
  assert.equal(result.recipient,'a-admin@example.net');
});
test('invalid URL, case identity, state and weekly period fail closed',()=>{
  for(const bad of [
    'https://user:pass@evil.example/parking-comunidad/index.html',
    'https://comunidad-digital-apps.github.io/parking-comunidad/index.html?redirect=evil',
    'http://comunidad-digital-apps.github.io/parking-comunidad/'
  ])assert.throws(()=>grouped(base,people,bad,identity));
  assert.throws(()=>grouped({...base,entity_id:'bad'},people,app));
  assert.throws(()=>grouped({...base,event_type:'request.resolved',state_label:'Pendiente'},people,app));
  assert.throws(()=>grouped({...base,event_type:'weekly.report',period_start:'2026-12-07',period_end:'2026-12-17'},people,app));
  assert.throws(()=>grouped({...base,type_label:'<script>'},people,app));
});

test('other two active admins never get CC, but retain ADMIN role',()=>{
  const mail=grouped(base,people,app,identity);
  assert.deepEqual(mail.cc,[DESIGNATED_ADMIN]);
  assert.equal(people.filter(p=>p.roles.includes('ADMIN')).length,3);
  assert.ok(!JSON.stringify({to:mail.recipient,cc:mail.cc})
    .includes('z-admin@example.net'));
  assert.ok(!JSON.stringify({to:mail.recipient,cc:mail.cc})
    .includes('b-admin@example.net'));
});
test('sole designated ADMIN fails closed if suspended, missing, or foreign',()=>{
  for(const filtered of [
    people.filter(p=>p.email!==DESIGNATED_ADMIN),
    people.map(p=>p.email===DESIGNATED_ADMIN?{...p,profile_state:'Baja'}:p),
    people.map(p=>p.email===DESIGNATED_ADMIN?{...p,community_id:uuid(77)}:p),
    people.map(p=>p.email===DESIGNATED_ADMIN?{...p,roles:['PROPIETARIO']}:p)
  ])assert.throws(()=>grouped(base,filtered,app,identity),
    /Designated operational admin/);
  assert.throws(()=>makeGroupedEmail(base,people,app,identity,null),
    /Designated operational admin email not configured/);
});
test('owner with designated ADMIN address is never duplicated between To and CC',()=>{
  const same=people.map(p=>p.user_id===uuid(1)
    ?{...p,email:DESIGNATED_ADMIN}:p);
  const mail=grouped(base,same,app,identity);
  assert.equal(mail.recipient,DESIGNATED_ADMIN);
  assert.deepEqual(mail.cc,[]);
});
test('weekly report goes only to designated ADMIN despite accidental owner ID',()=>{
  const report={...base,event_type:'weekly.report',
    period_start:'2026-12-07',period_end:'2026-12-14'};
  const mail=grouped(report,people,app,identity);
  assert.equal(mail.recipient,DESIGNATED_ADMIN);
  assert.deepEqual(mail.cc,[]);
});

test('configured app URL works with trailing slash omitted and no domain constant',()=>{
  const configured='https://parking.example.org/parking-comunidad';
  const email=grouped(base,people,configured,identity);
  assert.match(email.template.variables.CASE_URL,
    /^https:\/\/parking\.example\.org\/parking-comunidad\/\?openIncident=/);
  assert.throws(()=>grouped(base,people,'https://parking.example.org/parking-comunidad/?redirect=evil',identity));
  assert.throws(()=>grouped(base,people,'https://user:pass@parking.example.org/parking-comunidad/',identity));
});
