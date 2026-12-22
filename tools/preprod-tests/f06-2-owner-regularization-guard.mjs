// F06.2/F11.4 safety contract. No remote services or side effects.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const close = fs.readFileSync('supabase/migrations/20261220014205_f10_incident_closure_mandatory_action_comment.sql', 'utf8');
const eligible = fs.readFileSync('supabase/migrations/20261221150817_incident_can_regularize.sql', 'utf8');
const client = fs.readFileSync('assets/js/supabase/incidents.js', 'utf8');
assert.match(close, /if v_incident\.closed_at is not null then[\s\S]*?segundo cierre bloqueado hasta F11\.4/);
assert.match(close, /if p_action='Regularización' then[\s\S]*?pendiente verificar actuación del propietario/);
assert.match(close, /El comentario de cierre es obligatorio/);
assert.match(eligible, /select i\.id,\s*false,/);
assert.match(eligible, /private\.has_community_role\(i\.community_id/);
const start = client.indexOf("} else if (type === 'QR no presentado')");
const end = client.indexOf("} else {", start);
assert.ok(start > 0 && end > start);
assert.doesNotMatch(client.slice(start, end), /add\('Regularización'\)/);
console.log('F06.2/F11.4 fail-closed regression: OK');
