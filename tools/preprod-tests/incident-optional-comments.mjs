import {readFileSync} from 'fs';
import * as assert from 'node:assert';

const fs = {readFileSync};

const ui=fs.readFileSync('assets/js/admin/incidents.js','utf8');
const ctrl=fs.readFileSync('assets/js/control/control.js','utf8');
const client=fs.readFileSync('assets/js/supabase/incidents.js','utf8');
const sql=fs.readFileSync('supabase/migrations/20261203123000_optional_incident_comments.sql','utf8');

// Comentario de cierre es obligatorio (no opcional) - F10
assert.match(ui,/Comentario de cierre \(obligatorio\)/);
assert.match(ui,/textarea name="ComentarioCierre" id="incident-close-comment" required/);
assert.match(ui,/Observación \(opcional\)/);
assert.match(ctrl,/Observación \(opcional\)/);
assert.doesNotMatch(client,/Completa la observación \/ descripción/);

assert.match(sql,/create or replace function public.close_parking_incident/);
assert.match(sql,/La fotografía del seguimiento es obligatoria/);
assert.doesNotMatch(sql,/El comentario de cierre es obligatorio/);
assert.match(ui,/function unregisteredCollageItems/);
assert.match(ui,/downloadUnregisteredCollage/);
assert.match(ui,/id="incident-unregistered-collage"/);
assert.match(client,/ID_VehiculoRegularizado/);
assert.match(client,/registeredLater/);
assert.match(client,/query && normalizePlate\(row.MatriculaObservada \|\| row.MatriculaInfraccion\) === query/);
console.log('Incident comments, collage and late-registration association: OK');
