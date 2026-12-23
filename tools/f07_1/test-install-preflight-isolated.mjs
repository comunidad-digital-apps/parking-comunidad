// Run the exact F07.1 installation gate against disposable LOCAL PostgreSQL.
// No remote project connection, no secrets and no schema writes.
import {spawnSync} from 'node:child_process';
const file=new URL('./preflight_installation_READONLY.sql',import.meta.url);
const result=spawnSync('psql',[
 '-X','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p','54322',
 '-U','postgres','-d','postgres','-f',file.pathname
],{encoding:'utf8',env:{...process.env,PGPASSWORD:'postgres'},
   timeout:45_000,maxBuffer:2_000_000});
if(result.error)throw result.error;
if(result.status!==0){
 process.stderr.write((result.stderr||result.stdout||'isolated preflight failed').slice(0,6000));
 throw new Error('F07.1 installation gate SQL failed in isolated local Supabase');
}
if(!result.stdout.includes('ready_for_human_review')||
   !result.stdout.includes('three_historical_cases_protected'))
 throw new Error('F07.1 installation gate did not return expected report');
console.log('PASS F07.1 installation gate SQL executed in local READ ONLY transaction');
