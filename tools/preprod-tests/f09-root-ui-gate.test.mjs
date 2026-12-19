import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const ui=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const bundle=fs.readFileSync(new URL('../../assets/js/app.bundle.js',import.meta.url),'utf8');
const i18n=fs.readFileSync(new URL('../../assets/js/i18n.js',import.meta.url),'utf8');
test('ROOT F09.1 remains disabled and is only scoped to unregistered plates',()=>{
 assert.match(ui,/const F09_ROOT_UI_ENABLED=false/);
 assert.match(ui,/F09_ROOT_UI_ENABLED&&r.Tipo==='Matrícula no registrada'/);
 assert.match(ui,/id="f09-root-preview" disabled/);
 assert.match(ui,/id="f09-root-apply" disabled/);
 assert.match(bundle,/F09_ROOT_UI_ENABLED&&r.Tipo==='Matrícula no registrada'/);
});
test('F09.1 labels have English translations',()=>{
 assert.match(i18n, /["']Vivienda relacionada \\(F09\\.1\\)["']\\s*:\\s*["']Related dwelling \\(F09\\.1\\)["']/);
 assert.match(i18n, /["']Asociación informativa: no asigna responsabilidad ni modifica puntos\\.["']\\s*:\\s*["']Informational association/);
});
