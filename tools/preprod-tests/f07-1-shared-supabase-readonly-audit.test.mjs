// Safe static contract for a manually run read-only audit.
// Never connects to Supabase or claims it has inspected the remote database.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../f07_1/readonly_shared_supabase_audit.sql',import.meta.url),'utf8');
test('F07.1 remote audit is explicitly read-only with no writes, cron or sends',()=>{
  assert.match(sql,/BEGIN TRANSACTION READ ONLY;/);
  assert.match(sql,/SET LOCAL statement_timeout/);
  assert.match(sql,/COMMIT;/);
  const commands=sql.replace(/--[^\n]*$/gm,'').replace(/'([^']|'')*'/g,"''");
  assert.doesNotMatch(commands,/\b(insert|update|delete|alter|drop|create|truncate|grant|revoke|call|execute|perform|copy|vacuum)\b/i);
  assert.doesNotMatch(commands,/\b(?:sendViaResend|cron\.schedule|net\.http_post)\b/i);
});
test('F07.1 audit covers migrations, OFF switches and three historical safeguards',()=>{
  for(const s of ['20261223170000','20261223173000','20261223180000','20261223181000',
     'IncidenciaAutoRegularizacionQRActiva','IncidenciaAutoRegularizacionVehiculoActiva',
     '2014a6da-6004-4356-ae14-49387033ef93',
     'e4a07773-41f3-4c97-98bf-685db20057cf',
     '82e98a03-9a8f-4a96-bb6f-b3233b769272',
     'parking-official-document-v1','INCIDENT_QR_AUTO_REGULARIZED']){
    assert.ok(sql.includes(s),s);
  }
});

test('F11.4 archival is read from private append-only history, never an incidents.archived column',()=>{
  assert.match(sql,/LEFT JOIN private\.parking_f11_4_historical_close_archive a ON a\.incident_id=e\.id/);
  assert.match(sql,/'historical_close_archived',a\.incident_id IS NOT NULL/);
  assert.doesNotMatch(sql,/\bi\.archived\b/);
});
