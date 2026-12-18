// QR scanner accepts previously issued HTTPS links and future UUID-only codes.
// Entirely offline: no backend, camera, credentials or application changes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const script=fs.readFileSync('scanner/scanner.js','utf8');
const uuid='12345678-1234-4abc-8def-123456789abc';
function scannerContext(prefix,returnUrl=''){
  const base='https://floresderiviera.github.io'+prefix;
  const nodes=new Map();
  const element=id=>{
    if(!nodes.has(id))nodes.set(id,{style:{},hidden:false,disabled:false,textContent:'',className:'',addEventListener(){},setAttribute(){}});
    return nodes.get(id);
  };
  const ctx=vm.createContext({
    location:new URL(base+'scanner/'+(returnUrl?'?return='+encodeURIComponent(returnUrl):'')),
    URL,URLSearchParams,
    window:{location:{href:''},addEventListener(){}},
    document:{getElementById:element},
    t:key=>key
  });
  vm.runInContext(script,ctx);
  return {ctx,base};
}
for(const prefix of ['/parking-comunidad/','/parking-comunidad/preproduccion/']){
  const base='https://floresderiviera.github.io'+prefix;
  for(const returnUrl of [base,'']){
    const {ctx}=scannerContext(prefix,returnUrl);
    const token=text=>vm.runInContext('parkingToken('+JSON.stringify(text)+')',ctx);
    const target=text=>vm.runInContext('scanTarget('+JSON.stringify(text)+')',ctx);
    const old='https://floresderiviera.github.io/parking-comunidad/?q='+uuid;
    assert.equal(token(uuid),uuid,'new UUID-only QR recognized');
    assert.equal(token('  '+uuid+'  '),uuid,'whitespace around token ignored');
    assert.equal(token(old),uuid,'old QR URL recognized');
    assert.equal(token('https://script.google.com/macros/s/legacy/exec?q='+uuid),uuid,'legacy HTTPS URL recognized as token; no navigation to it');
    assert.equal(target(uuid),base+'?q='+uuid,'new token goes to current application');
    assert.equal(target(old),base+'?q='+uuid,'old URL goes to current application');
    assert.equal(target('https://other.example/?q='+uuid),base+'?q='+uuid,'QR URL is never followed');
    for(const invalid of ['','not-a-uuid','http://example.test/?q='+uuid,'https://example.test/','javascript:alert(1)']){
      assert.equal(token(invalid),'','invalid QR rejected');
      assert.equal(target(invalid),'','invalid QR cannot navigate');
    }
  }
  for(const external of ['https://evil.example/steal','https://floresderiviera.github.io/other-app/','javascript:alert(1)']){
    const {ctx}=scannerContext(prefix,external);
    assert.equal(vm.runInContext('scanTarget('+JSON.stringify(uuid)+')',ctx),base+'?q='+uuid,'untrusted return URL rejected');
    assert.equal(vm.runInContext('scannerReturnTarget().href',ctx),base,'back button also rejects untrusted return');
  }
  const {ctx:validCtx}=scannerContext(prefix,base);
  assert.equal(vm.runInContext('scannerReturnTarget().href',validCtx),base,'valid return URL preserved');
}
console.log('OK: old HTTPS QR and new UUID-only QR route to current PRE/PRO app without opening QR URL');
