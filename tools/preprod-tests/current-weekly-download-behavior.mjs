// Behavioral, credential-free acceptance of current-week Excel in PRE.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const AsyncFunction = (async function(){}).constructor;
const router=fs.readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8');
const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const from=router.indexOf("case 'downloadCurrentWeeklyReport': {");
const to=router.indexOf("case 'weeklyManualReport':",from);
assert.ok(from>=0&&to>from,'Current weekly routing action must exist');
const action=router.slice(from,to).replace("case 'downloadCurrentWeeklyReport':", '');
const invoke=new AsyncFunction('appBootstrap','sb','edgeFunctionError','Blob',action);

const calls=[];
const bytes=new Uint8Array([0x50,0x4b,0x03,0x04,0x01]); // XLSX/ZIP signature
const excel=new Blob([bytes],{type:'application/octet-stream'});
let response={data:excel,error:null};
const sb={functions:{invoke:async(name,body)=>{calls.push({name,body});return response;}}};
const bootstrap=async(role,root=false)=>({user:{IsRoot:root},roles:[role],communityId:'community-fixture'});
const execute=async(role,root=false)=>invoke(()=>bootstrap(role,root),sb,async e=>e.message,Blob);
const before=calls.length;
await assert.rejects(execute('CONTROL'),/ADMIN requerido/);
await assert.rejects(execute('PROPIETARIO'),/ADMIN requerido/);
assert.equal(calls.length,before,'Unauthorized roles must not invoke the Edge Function');
for(const [role,root] of [['ADMIN',false],['CONTROL',true]]){
  const result=await execute(role,root);
  assert.strictEqual(result.blob,excel,'Must preserve binary Blob without JSON conversion');
  assert.equal(result.blob.size,bytes.length);
  assert.equal(calls.at(-1).name,'parking-notifications');
  assert.deepEqual(calls.at(-1).body,{body:{action:'download-current-weekly-report',community_id:'community-fixture'}});
}
response={data:new Blob([]),error:null};
await assert.rejects(execute('ADMIN'),/Excel válido/);
response={data:{url:'https://example.invalid'},error:null};
await assert.rejects(execute('ADMIN'),/Excel válido/);
response={data:null,error:{message:'Endpoint no disponible'}};
await assert.rejects(execute('ADMIN'),/Endpoint no disponible/);

const weekStart=admin.indexOf('function currentWeekMadrid() {');
const weekEnd=admin.indexOf('function previousWeekMadrid() {',weekStart);
assert.ok(weekStart>=0&&weekEnd>weekStart);
const weekCode=admin.slice(weekStart,weekEnd);
const dateAt=iso=>{
  const Frozen=class extends Date {constructor(...args){super(...(args.length?args:[iso]));}};
  return new Function('Date','Intl',weekCode+'return currentWeekMadrid();')(Frozen,Intl);
};
assert.deepEqual(dateAt('2026-12-03T11:00:00Z'),{start:'2026-11-30',end:'2026-12-07'});
assert.deepEqual(dateAt('2027-01-03T23:30:00Z'),{start:'2027-01-04',end:'2027-01-11'});
assert.deepEqual(dateAt('2026-03-29T21:59:00Z'),{start:'2026-03-23',end:'2026-03-30'});
assert.deepEqual(dateAt('2026-10-25T23:15:00Z'),{start:'2026-10-26',end:'2026-11-02'});
console.log('Current weekly XLSX: ADMIN/ROOT authorized, CONTROL/OWNER denied, binary response, error handling, Madrid week/DST OK');
