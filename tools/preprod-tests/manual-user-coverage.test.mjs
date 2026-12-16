// Public-facing user guide checks. Offline: no login, backend, email or file writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir=new URL('../../docs/user-manual/',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,dir),'utf8');
const texts=[
 {file:'Manual_Usuario_Parking_Comunidad_ES.md',lang:'es',keys:['Inicio','Mis viviendas','Mis vehículos','QR','Temporales','Mis solicitudes','Mis incidencias','Control','Administración','Informe semanal','contraseña','Auditoría']},
 {file:'Community_Parking_User_Manual_EN.md',lang:'en',keys:['Home','My properties','My vehicles','QR','temporary','My requests','My incidents','Control','Administration','weekly','password','Audit']}
];
const imageNames=['acceso','inicio','vehiculos','qr','plazas','temporales','solicitudes','control','administracion','incidencias'];

for(const {file,lang,keys} of texts){
 test(file+' has comprehensive task-oriented coverage',()=>{
   const src=read(file);
   const titles=src.match(/^## [^\n]+/gm)||[];
   assert.equal(titles.length,19,'all guide sections must be present');
   for(const key of keys)assert.ok(src.toLowerCase().includes(key.toLowerCase()),'missing coverage: '+key);
   assert.ok(src.split(/\s+/).length>1900,'guide must contain usable procedures rather than feature labels');
   for(const image of imageNames){
     const rel='media/'+image+'-es.svg';
     assert.ok(src.includes('('+rel+')'),'missing illustration: '+image+' '+lang);
     assert.ok(fs.existsSync(new URL(rel,dir)), 'illustration not found: '+rel);
     const svg=read(rel);
     assert.match(svg,/^<svg[\s\S]+<\/svg>$/,'malformed illustration: '+rel);
     assert.match(svg,/Imagen orientativa/,'image must be clearly disclosed as illustrative');
   }
   assert.equal((src.match(/!\[[^\]]+\]\(media\/[^\)]+\)/g)||[]).length,10,'every main workflow should have an image');
   for(const forbidden of [/\bROOT\b/i,/\bPR\b/,/\bPRE\b/,/\bPRO\b/,/\bversion(?:s|es)?\b/i,/\bversi[oó]n(?:es)?\b/i,/\bSupabase\b/i,/\bResend\b/i,/\bGitHub\b/i]){
     assert.doesNotMatch(src,forbidden,'do not include internal terminology in the user-facing guide');
   }
 });
}
test('website exposes a reader-friendly table of contents, illustrations and print',()=>{
 const html=read('manual.html');
 assert.match(html,/id="toc-list"/);
 assert.match(html,/querySelectorAll\('h2'\)/);
 assert.match(html,/id="print-guide"/);
 assert.match(html,/window\.print\(\)/);
 assert.match(html,/html:false/);
 assert.match(html,/querySelectorAll\('table'\)/);
 assert.match(html,/fetch\(new URL\(filename,location\.href\)/);
});
