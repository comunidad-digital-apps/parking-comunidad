// The live release switch remains off unless Supabase explicitly sets the literal "false".
// No provider, network or database access in this test.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
const declaration=source.match(/^const OPERATIONAL_EMAILS_DISABLED = [^\n]+;$/m)?.[0];
assert.ok(declaration,'Operational release switch declaration must be present');

function disabled(value) {
  const scope={Deno:{env:{get:(key)=>{
    assert.equal(key,'OPERATIONAL_EMAILS_DISABLED');
    return value;
  }}}};
  return vm.runInNewContext(declaration+'\nOPERATIONAL_EMAILS_DISABLED',scope);
}
for(const [raw,want] of [[undefined,true],['',true],['true',true],['FALSE',true],['0',true],['false',false]]){
  assert.equal(disabled(raw),want,`Switch for ${String(raw)} must be ${want}`);
}
assert.match(source,/if\(OPERATIONAL_EMAILS_DISABLED\) return \{sent:0,failed:0,blocked:0,mode:'MANUAL_ONLY'\}/);
assert.match(source,/if\(!cutoff\)return \{sent:0,failed:0,blocked:0,mode:'HISTORICAL_ISOLATION_NOT_CONFIGURED'\}/);
assert.match(source,/if\(Deno\.env\.get\('PARKING_EMAIL_DRY_RUN'\)!=='false'\)/);
assert.match(source,/PARKING_EMAIL_TRANSPORT'\)!=='resend-with-mailapp-fallback'/);
console.log('OK: notification release is opt-in and historical/dry-run/transport gates remain active');
