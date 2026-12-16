// Guard against enabling an unapplied read-only SQL function in production.
// This file does not reach the network or access Supabase credentials.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const adapter=readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
const segment=source.match(/window\.PARKING_LAST_SCAN_RPC_ENABLED\s*=\s*([\s\S]*?);/);
test('last-scan RPC enabled exclusively under PRE route',()=>{
  assert.ok(segment,'PRE startup flag missing');
  for(const [pathname,expected] of [
    ['/parking-comunidad/preproduccion/',true],
    ['/parking-comunidad/preproduccion/index.html',true],
    ['/parking-comunidad/',false],
    ['/parking-comunidad/index.html',false],
    ['/parking-comunidad/preproduccion/scanner/',false],
    ['/parking-comunidad/preproduccion-evil/',false]
  ]){
    const window={};
    vm.runInNewContext(segment[0],{window,location:{pathname}});
    assert.equal(window.PARKING_LAST_SCAN_RPC_ENABLED,expected,pathname);
  }
  assert.match(adapter,/globalThis\.PARKING_LAST_SCAN_RPC_ENABLED === true/);
  assert.match(adapter,/if \(globalThis\.PARKING_LAST_SCAN_RPC_ENABLED === true && activeRows\.length\)/);
  assert.match(adapter,/let lastControlRows = \[\];/);
  assert.match(adapter,/incident_last_control_times_for_ids/);
  assert.doesNotMatch(adapter,/sb\.rpc\('incident_last_scan_times'\)/);
});
