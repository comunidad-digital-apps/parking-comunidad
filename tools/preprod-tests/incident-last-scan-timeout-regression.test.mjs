import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync(new URL('../../supabase/migrations/20261208153000_incident_last_scan_bounded_rpc.sql',import.meta.url),'utf8');
const adapter=readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
test('bounded server RPC: only selected incident IDs, explicit cap and invoker RLS',()=>{
  assert.match(sql,/incident_last_scan_times_for_ids\(p_incident_ids uuid\[\]\)/);
  assert.match(sql,/where cardinality\(p_incident_ids\) between 1 and 100/i);
  assert.match(sql,/i\.id = any\(p_incident_ids\)/);
  assert.match(sql,/language sql\s+stable\s+security invoker/i);
  assert.match(sql,/from public\.incidents i/);
  assert.match(sql,/private\.has_community_role\(i\.community_id,array\['ADMIN','CONTROL'\]/);
  assert.match(sql,/revoke all on function public\.incident_last_scan_times_for_ids\(uuid\[\]\) from public, anon/);
  assert.match(sql,/grant execute on function public\.incident_last_scan_times_for_ids\(uuid\[\]\) to authenticated/);
  assert.doesNotMatch(sql,/security definer|insert into|update public\.|delete from/i);
});
test('sargable QR/vehicle/plate paths preserve exact incident time window',()=>{
  assert.match(sql,/from public\.qr_controls qc/);
  assert.equal((sql.match(/from public\.plate_controls pc/g)||[]).length,2);
  assert.match(sql,/qc\.vehicle_id = i\.vehicle_id/);
  assert.match(sql,/pc\.vehicle_id = i\.vehicle_id/);
  assert.match(sql,/pc\.normalized_searched_plate = public\.normalize_plate\(i\.observed_plate\)/);
  assert.equal((sql.match(/occurred_at >= i\.occurred_at - interval '1 hour'/g)||[]).length,3);
  assert.equal((sql.match(/occurred_at <= coalesce\(i\.closed_at,now\(\)\)/g)||[]).length,3);
  assert.equal((sql.match(/order by (?:qc|pc)\.occurred_at desc\s+limit 1/g)||[]).length,3);
  assert.match(sql,/greatest\(q\.scanned_at,pv\.scanned_at,pp\.scanned_at\)/);
});
test('frontend queries separate sources by 100 IDs and reports errors',()=>{
  assert.match(adapter,/activeRows\.slice\(start, start \+ 100\)\.map\(row => row\.id\)/);
  assert.match(adapter,/sb\.rpc\('incident_last_control_times_for_ids', \{/);
  assert.match(adapter,/p_incident_ids: ids/);
  assert.match(adapter,/if \(lastControlLookupFailed\) lastControlRows = \[\]/);
  assert.match(adapter,/UltimoControlError: lastControlLookupFailed/);
});
