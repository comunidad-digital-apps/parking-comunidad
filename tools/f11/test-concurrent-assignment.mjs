import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';

// Fixed local endpoint: this test must never accept a remote database URL.
const args=['-X','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p','54322','-U','postgres','-d','postgres','-At'];
const env={...process.env,PGPASSWORD:'postgres'};
const run=sql=>{
  const result=spawnSync('psql',args,{input:sql,encoding:'utf8',env,timeout:15000});
  if(result.error)throw result.error;
  assert.equal(result.status,0,result.stderr);
  return result.stdout.trim();
};
const fixture=fs.readFileSync(new URL('../../supabase/tests/043_f11_incident_dwelling_assignment.sql',import.meta.url),'utf8')
  .split('set local role authenticated;')[0]
  .replace(/^begin;\s*select plan\(\d+\);/i,'begin;');
run(fixture+'\ncommit;');

const community='f1100000-0000-4000-8000-000000000002';
const incident='f1100000-0000-4000-8000-000000000006';
const dwelling='f1100000-0000-4000-8000-000000000004';
const claims=`{"sub":"f1100000-0000-4000-8000-000000000008","role":"authenticated","iat":2000000000}`;
const auth=`set role authenticated; select set_config('request.jwt.claims','${claims}',false);`;
const assign=`select public.parking_assign_unregistered_incident_dwelling('${community}','${incident}','${dwelling}','Motivo válido');`;
const start=(name,sql,open=false)=>{
  const child=spawn('psql',args,{env:{...env,PGAPPNAME:name},stdio:['pipe','pipe','pipe']});
  let stdout='',stderr='';
  child.stdout.on('data',data=>{stdout+=data.toString();});
  child.stderr.on('data',data=>{stderr+=data.toString();});
  const done=new Promise((resolve,reject)=>{
    child.on('error',reject);
    child.on('close',code=>resolve({code,stdout,stderr}));
  });
  child.stdin.write(sql);
  if(!open)child.stdin.end();
  return {child,done,get output(){return stdout;}};
};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const first=start('f11-winner',`begin; ${auth} ${assign} select 'LOCK_HELD';\n`,true);
const deadline=Date.now()+10000;
while(!first.output.includes('LOCK_HELD')&&Date.now()<deadline)await pause(50);
assert.match(first.output,/LOCK_HELD/,'First assignment did not acquire the row lock');
const second=start('f11-contender',`${auth} ${assign}\n`);
let blocked=false;
const lockDeadline=Date.now()+10000;
while(Date.now()<lockDeadline){
  blocked=run("select count(*) from pg_stat_activity where application_name='f11-contender' and wait_event_type='Lock'")==='1';
  if(blocked)break;
  await pause(50);
}
first.child.stdin.end('commit;\n');
const [winner,loser]=await Promise.all([first.done,second.done]);
assert.ok(blocked,'Second session never waited for the first row lock');
assert.equal(winner.code,0,winner.stderr);
assert.notEqual(loser.code,0,'Second assignment unexpectedly succeeded');
assert.match(loser.stderr,/Solo se puede asignar una incidencia sin vivienda que no esté absorbida/);
run(`do $$ begin
  if (select count(*) from public.audit_log where entity_id='${incident}' and action='INCIDENT_DWELLING_ASSIGNMENT')<>1
    or (select dwelling_id from public.incidents where id='${incident}')<>'${dwelling}'::uuid
    or (select vehicle_id from public.incidents where id='${incident}') is not null
  then raise exception 'F11 concurrent assignment state invalid'; end if;
end $$;`);
console.log('PASS: two concurrent PostgreSQL sessions; one assignment and one audit event');
