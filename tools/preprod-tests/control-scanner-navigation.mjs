// F04/F05 frontend-only regression, no backend credentials.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const scan=fs.readFileSync('scanner/scanner.js','utf8');
const control=fs.readFileSync('assets/js/control/control.js','utf8');
const html=fs.readFileSync('scanner/index.html','utf8');
const css=fs.readFileSync('assets/css/app.css','utf8');
const scannerCss=fs.readFileSync('scanner/scanner.css','utf8');
const locale=fs.readFileSync('assets/js/i18n.js','utf8');
const bundle=fs.readFileSync('assets/js/app.bundle.js','utf8');
function mock(){return {style:{},hidden:false,innerHTML:'',textContent:'',addEventListener(event,fn){this[event]=fn},setAttribute(){}}}
for(const prefix of ['/parking-comunidad/','/parking-comunidad/preproduccion/']){
 const root='https://floresderiviera.github.io'+prefix;
 const nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,mock());return nodes.get(id)};
 const window={location:{href:''},addEventListener(){}};
 const ctx=vm.createContext({location:new URL(root+'scanner/?return='+encodeURIComponent(root)),URL,URLSearchParams,window,document:{getElementById:get},t:x=>x});
 vm.runInContext(scan,ctx);
 assert.equal(vm.runInContext('plateSearchTarget()',ctx),root+'#control-plate-search');
 await get('plate-search').click();assert.equal(window.location.href,root+'#control-plate-search');
}
const nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,mock());return nodes.get(id)};
const writes=[],calls=[];
const ctx=vm.createContext({location:new URL('https://floresderiviera.github.io/parking-comunidad/preproduccion/#control-plate-search'),history:{replaceState(...x){writes.push(x)}},document:{querySelectorAll:()=>[]},WEB_APP_URL:'https://floresderiviera.github.io/parking-comunidad/preproduccion/',EXTERNAL_SCANNER_URL:'https://floresderiviera.github.io/parking-comunidad/preproduccion/scanner/',currentLanguage:()=> 'es',t:x=>x,esc:x=>String(x??''),state:{},$:get,incidents:()=>{},call:(...x)=>{calls.push(x)}});
vm.runInContext(control,ctx);
await vm.runInContext('control()',ctx);assert.match(get('#control-body').innerHTML,/id="search-form"/);assert.equal(writes.length,1);assert.equal(calls.length,0);
vm.runInContext('resultCard({status:"AUTORIZADO",vehicle:{},housing:{},owner:{},openIncidents:[]})',ctx);
assert.match(get('#control-body').innerHTML,/id="scan-again"/);assert.match(get('#control-body').innerHTML,/id="plate-again"/);
assert.match(get('#control-body').innerHTML,/class="control-result-quick-actions"/);
get('#plate-again').onclick();assert.match(get('#control-body').innerHTML,/id="search-form"/);
assert.equal(calls.length,0);
assert.match(html,/id="plate-search"/);
assert.ok(html.indexOf('id="plate-search"')<html.indexOf('id="reader"'),'plate fallback must appear above camera');
assert.match(scannerCss,/\.scanner-plate-entry\{/);
assert.match(css,/\.control-result-quick-actions\{/);
assert.match(css,/body:has\(#mobile-nav\[data-role="CONTROL"\]\) #control-body \.control-result-quick-actions\{\s*position:fixed;/);
assert.match(css,/bottom:calc\(96px \+ env\(safe-area-inset-bottom\)\)/);
assert.match(css,/#control-body:has\(\.control-result-quick-actions\)/);
assert.match(locale,/searchPlate:'Search by plate'/);assert.match(locale,/searchPlate:'Buscar por matrícula'/);
assert.ok(bundle.includes(control.trimEnd())&&bundle.includes(locale.trimEnd()));
console.log('OK: F04/F05 fallback, result actions, PRE/PRO, ES/EN and no backend call');
