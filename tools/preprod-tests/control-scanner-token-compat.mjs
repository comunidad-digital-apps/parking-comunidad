// QR scanner accepts previously issued HTTPS links and future UUID-only codes.
// Entirely offline: no backend, camera, credentials or application changes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const script=fs.readFileSync('scanner/scanner.js','utf8');
const scannerHtml=fs.readFileSync('scanner/index.html','utf8');
const controlSource=fs.readFileSync('assets/js/control/control.js','utf8');
assert.match(controlSource,/function controlScannerUrl\(\)\{return EXTERNAL_SCANNER_URL\}/);
assert.doesNotMatch(scannerHtml,/requestedLanguage|searchParams\.get\('lang'\)/);
const uuid='12345678-1234-4abc-8def-123456789abc';
function scannerContext(prefix,search=''){
  const base='https://comunidad-digital-apps.github.io'+prefix;
  const nodes=new Map();
  const element=id=>{
    if(!nodes.has(id))nodes.set(id,{style:{},hidden:false,disabled:false,textContent:'',className:'',addEventListener(){},setAttribute(){}});
    return nodes.get(id);
  };
  const ctx=vm.createContext({
    location:new URL(base+'scanner/'+search),
    URL,URLSearchParams,
    window:{location:{href:''},addEventListener(){}},
    document:{getElementById:element},
    t:key=>key
  });
  vm.runInContext(script,ctx);
  return {ctx,base};
}
for(const prefix of ['/parking-comunidad/','/parking-comunidad/preproduccion/']){
  const base='https://comunidad-digital-apps.github.io'+prefix;
  for(const search of ['','?lang=es','?return='+encodeURIComponent('https://evil.example/steal')]){
    const {ctx}=scannerContext(prefix,search);
    const token=text=>vm.runInContext('parkingToken('+JSON.stringify(text)+')',ctx);
    const target=text=>vm.runInContext('scanTarget('+JSON.stringify(text)+')',ctx);
    const old='https://floresderiviera.github.io/parking-comunidad/?q='+uuid;
    assert.equal(token(uuid),uuid,'new UUID-only QR recognized');
    assert.equal(token('  '+uuid+'  '),uuid,'whitespace around token ignored');
    assert.equal(token(old),uuid,'old QR URL recognized');
    assert.equal(target(uuid),base+'?q='+uuid,'new token goes to current application');
    assert.equal(target(old),base+'?q='+uuid,'old URL goes to current application');
    assert.equal(target('https://other.example/?q='+uuid),base+'?q='+uuid,'QR URL is never followed');
    assert.equal(vm.runInContext('scannerReturnTarget().href',ctx),base,'scanner derives home from its own path');
    assert.equal(vm.runInContext('plateSearchTarget()',ctx),base+'#control-plate-search','plate search returns to same environment');
    for(const invalid of ['','not-a-uuid','http://example.test/?q='+uuid,'https://example.test/','javascript:alert(1)']){
      assert.equal(token(invalid),'','invalid QR rejected');
      assert.equal(target(invalid),'','invalid QR cannot navigate');
    }
  }
}
console.log('OK: old HTTPS QR and new UUID-only QR route to current PRE/PRO app without opening QR URL');
