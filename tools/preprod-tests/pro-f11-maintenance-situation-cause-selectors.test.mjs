import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const admin=read('assets/js/admin/incidents.js');
const bundle=read('assets/js/app.bundle.js');
for(const [name,source] of [['admin module',admin],['published bundle',bundle]]) {
  test(name+' uses situation/cause selectors in incident maintenance',()=>{
    assert.match(source, /<select name="Situation" id="root-maint-situation"><\/select>/);
    assert.match(source, /<select name="Cause" id="root-maint-cause"><\/select>/);
    assert.match(source, /id="root-maint-type"/);
    assert.doesNotMatch(source, /<input name="Situation"/);
    assert.doesNotMatch(source, /<input name="Cause"/);
  });
  test(name+' preserves historical choices and supports custom values',()=>{
    assert.match(source,/function incidentRootCorrectionOptionsClient\(type,field,records=\[\],current=''\)/);
    assert.match(source,/const historical=\(records\|\|\[\]\).filter\(row=>row.Tipo===type\)/);
    assert.match(source,/const rootCustomMarker='__root_custom__'/);
    assert.match(source,/rootType.addEventListener\('change',refreshRootChoices\)/);
    assert.match(source,/item.wrapper.hidden=!active/);
    assert.match(source,/if\(!value\)throw new Error/);
    assert.match(source,/const situation=correctionValue\(correctionFields\[0\]\)/);
    assert.match(source,/const cause=correctionValue\(correctionFields\[1\]\)/);
    assert.match(source,/form.addEventListener\('change',invalidateReview\)/);
  });
}
