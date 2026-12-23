// Verify the exact read-only audit against a disposable local Supabase from CI.
// Never accepts external hosts, project refs, tokens or DATABASE_URL.
import {spawnSync} from 'node:child_process';
const file=new URL('./readonly_shared_supabase_audit.sql',import.meta.url);
const result=spawnSync('psql',[
  '-X','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p','54322',
  '-U','postgres','-d','postgres','-f',file.pathname
],{encoding:'utf8',env:{...process.env,PGPASSWORD:'postgres'},
   timeout:45_000,maxBuffer:2_000_000});
if(result.error)throw result.error;
if(result.status!==0){
  process.stderr.write((result.stderr||result.stdout||'isolated audit failed').slice(0,6000));
  throw new Error('F07.1 audit SQL failed to execute on isolated Supabase');
}
if(!result.stdout.includes('migration_versions')||
   !result.stdout.includes('protected_historical_incidents')||
   !result.stdout.includes('document_counts'))
  throw new Error('F07.1 isolated audit did not return the full report');
console.log('PASS F07.1 audit: SQL executed under READ ONLY transaction on isolated localhost Supabase');
