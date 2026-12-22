// F11 Admin/ROOT maintenance parity (static regression guards).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const adapter=readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
test('ADMIN and ROOT share the maintenance editor; OWNER and CONTROL remain outside the gate',()=>{
 assert.match(ui,/if\(ownerMode\|\|!\(state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)\)return;/);
 assert.match(ui,/if\(state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)openRootMaintenance\(r\);/);
 assert.doesNotMatch(ui,/if\(state\.user\?\.IsRoot===true\)openRootMaintenance\(r\);/);
});
test('ADMIN and ROOT allowed in RPC adapter, no rootOnly preview constraint',()=>{
 assert.match(adapter,/boot\?\.user\?\.IsRoot !== true && !boot\?\.roles\?\.includes\('ADMIN'\)/);
 assert.match(readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8'),/boot\?\.user\?\.IsRoot !== true && !boot\?\.roles\?\.includes\('ADMIN'\)/);
 assert.match(ui,/plan\?\.readOnly!==true\|\|!\/\^\[0-9a-f\]\{32\}\$\/i/);
 assert.doesNotMatch(ui,/plan\?\.rootOnly!==true/);
});
test('dwelling attribution stays inside Corregir/Unificar and remains restricted to ADMIN or ROOT',()=>{
 assert.match(ui,/const canAssignDwelling=r=>!ownerMode&&\(state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)&&!r\.ID_Vivienda;/);
 assert.match(ui,/root-maint-result[^\n]*assignmentHtml\(r\);/);
 assert.match(ui,/bindAssignment\(r\);/);
});
