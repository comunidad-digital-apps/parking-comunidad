// Offline server authorization and UI contract for closed-owner PDF access.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {transformSync}=createRequire(import.meta.url)('esbuild');
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const edge=read('supabase/functions/parking-notifications/index.ts');
const router=read('assets/js/supabase/router.js');
const owner=read('assets/js/owner/owner.js');
const frontend=read('assets/js/admin/incidents.js');
const i18n=read('assets/js/i18n.js');
const from=edge.indexOf('async function authenticatedOfficialPdfReader('),to=edge.indexOf('Deno.serve(',from);
assert.ok(from>0&&to>from);
const code=edge.slice(from,to);
const route=edge.slice(edge.indexOf("if(action==='download-official-pdf')"),edge.indexOf("if(action==='upload-pdf')"));
assert.match(route,/authenticatedOfficialPdfReader\(req,incident\)/);
assert.match(route,/incident\.state!=='Cerrada'/);
assert.match(route,/\.select\('id,community_id,dwelling_id,state'\)/);
assert.match(code,/responsible_user_id/);
assert.match(code,/community_id/);
assert.match(code,/membership\.state!=='Activo'/);
assert.match(code,/profile\.state!=='Activo'/);
assert.match(router,/roles\.some\(role=>\['ADMIN','PROPIETARIO'\]/);
assert.match(owner,/return incidents\('',\{owner:true\}\)/);
assert.match(frontend,/id="owner-incident-pdf"/);
assert.match(frontend,/if\(!row\)return/);
assert.match(frontend,/await openIncidentPdfForRow\(r,/);
assert.match(frontend,/downloadIncidentPdfFile\(result\.url,row,result\.document_kind\|\|'SEALED_ORIGINAL'\)/);
assert.match(frontend,/documentKind==='HISTORICAL_REISSUE'/);
// Historical reports retain owner authorization but have a distinct filename.
assert.match(i18n,/"Descargar PDF final": "Download final PDF"/);
let profile={state:'Activo',is_root:false},membership={state:'Activo',roles:['PROPIETARIO']},own=true;
const calls=[];
function fromDb(table){
 const conditions=[];
 return {select(){return this},eq(k,v){conditions.push([k,v]);return this},
 single(){calls.push({table,conditions});return Promise.resolve({data:table==='profiles'?profile:membership,error:null})},
 limit(){calls.push({table,conditions});return Promise.resolve({data:own?[{id:'H1'}]:[],error:null})}};
}
const service={auth:{getUser:async()=>({data:{user:{id:'OWNER1'}},error:null})},from:fromDb};
const compiled=transformSync(code+'\nthis.readPdf=authenticatedOfficialPdfReader;', {loader:'ts',target:'es2022'}).code;
const context={service,assertData:r=>r.data};vm.runInNewContext(compiled,context);
const auth=context.readPdf,req={headers:{get:()=> 'Bearer test'}},incident={community_id:'C1',dwelling_id:'H1'};
await auth(req,incident);
assert.ok(calls.some(c=>c.table==='dwellings'&&c.conditions.some(([k,v])=>k==='responsible_user_id'&&v==='OWNER1')));
own=false;await assert.rejects(auth(req,incident),/not assigned/);own=true;
membership={state:'Inactivo',roles:['PROPIETARIO']};await assert.rejects(auth(req,incident),/Inactive membership/);
membership={state:'Activo',roles:['CONTROL']};await assert.rejects(auth(req,incident),/Not authorized/);
membership={state:'Activo',roles:['PROPIETARIO']};await assert.rejects(auth(req,{community_id:'C1',dwelling_id:null}),/no attributable dwelling/);
membership={state:'Activo',roles:['ADMIN']};assert.equal(await auth(req,incident),'OWNER1');
profile={state:'Inactivo',is_root:false};await assert.rejects(auth(req,incident),/Inactive profile/);
console.log('Closed owner PDF authorization: OK');
