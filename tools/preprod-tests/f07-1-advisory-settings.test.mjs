import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
test('F07.1 advisory settings use existing settings writer and default OFF',()=>{
 const s=read('assets/js/supabase/settings.js');
 const ui=read('assets/js/app.bundle.js');
 const source=read('assets/js/admin/advanced.js');
 assert.match(s,/IncidenciaPlazoPropuestaActiva/);
 assert.match(s,/IncidenciaPlazoPropuestaDias/);
 assert.match(s,/value < 1 \|\| value > 90/);
 assert.match(ui,/Desactivado inicialmente/);
 assert.match(source,/F07\.1 · Revisión por plazo/);
 assert.match(source,/IncidenciaPlazoPropuestaActiva/);
 assert.match(source,/IncidenciaPlazoPropuestaDias/);
 assert.match(ui,/Solo muestra propuestas orientativas/);
 assert.match(ui,/value="false"/);
});
test('F07.1 uses only read-only indication, never invokes a closer or email',()=>{
 const source=read('assets/js/admin/incidents.js');
 const block=source.split('// F07.1 pilot:')[1].split('const regularizationNote=')[0];
 assert.match(block,/proposalAge/);
 assert.match(block,/r.Estado==='Abierta'/);
 assert.match(block,/!protectedF114.includes/);
 assert.doesNotMatch(block,/closeIncident|sendEmail|await call\(/);
});
