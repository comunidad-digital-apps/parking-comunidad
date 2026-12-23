import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const sql=r('supabase/migrations/20261223173000_f07_1_owner_admin_vehicle_auto_close.sql');
test('F07.1 covers OWNER evidence and ADMIN ROOT INSERT without dwelling correction',()=>{
 for(const token of ["tg_op<>'INSERT'","'ADMIN_VEHICLE_CREATED'","private.parking_owner_regularization_valid(i.id)","i.dwelling_id=new.dwelling_id","i.dwelling_id is distinct from new.dwelling_id","new.recorded_at<=o.created_at+make_interval(days=>days_limit)","matches<>1","INCIDENT_VEHICLE_AUTO_REGULARIZED","private.parking_f11_4_historical_close_archive"])assert.ok(sql.includes(token),token);
 assert.doesNotMatch(sql,/after update on public.incidents/i);
});
test('independent default OFF switch, sealed opening required',()=>{
 assert.match(sql,/IncidenciaAutoRegularizacionVehiculoActiva/);
 assert.match(sql,/enabled is distinct from 'true'/);
 assert.match(sql,/event_snapshot->'official_document'/);
 assert.match(r('assets/js/supabase/settings.js'),/IncidenciaAutoRegularizacionVehiculoActiva/);
});
