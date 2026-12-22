import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const api=fs.readFileSync(new URL('../../assets/js/supabase/incidents.js',import.meta.url),'utf8');
const router=fs.readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8');
const edge=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/index.ts',import.meta.url),'utf8');
const mail=fs.readFileSync(new URL('../../supabase/functions/parking-notifications/admin-mail-test.ts',import.meta.url),'utf8');
const migration=fs.readFileSync(new URL('../../supabase/migrations/20261210204000_root_incident_maintenance.sql',import.meta.url),'utf8');
const f112=fs.readFileSync(new URL('../../supabase/migrations/20261222200000_f11_2_block_mixed_state_root_merge.sql',import.meta.url),'utf8');

test('ROOT incident maintenance is gated at UI, router and PostgreSQL',()=>{
  assert.match(admin,/state\.user\?\.IsRoot===true/);
  assert.match(admin,/id="inc-root-maintenance"/);
  assert.match(router,/case 'rootIncidentMaintenancePreview'/);
  assert.match(router,/case 'rootIncidentMaintenanceApply'/);
  assert.match(router,/boot\\?\\.user\\?\\.IsRoot !== true && !boot\\?\\.roles\\?\\.includes\\('ADMIN'\\)/);
  assert.match(api,/boot\\?\\.user\\?\\.IsRoot !== true && !boot\\?\\.roles\\?\\.includes\\('ADMIN'\\)/);
  assert.match(migration,/if not private\.is_root\(\) then/);
  assert.match(migration,/raise exception 'ROOT required'/);
});

test('ROOT maintenance is preview-first and concurrency protected',()=>{
  assert.match(admin,/rootIncidentMaintenancePreview/);
  assert.match(admin,/reviewed\.plan\.fingerprint/);
  assert.match(api,/p_expected_fingerprint/);
  assert.match(migration,/p_expected_fingerprint<>v_fingerprint/);
  assert.match(migration,/cambió después de la previsualización/);
  assert.match(migration,/pg_advisory_xact_lock/);
});

test('merge is non-destructive and preserves sent/sealed history',()=>{
  assert.doesNotMatch(migration,/delete\s+from\s+public\.incidents/i);
  assert.match(migration,/merged_into_incident_id=v_primary\.id/);
  assert.match(migration,/state in \('pending','failed'\)/);
  assert.match(migration,/state='obsolete'/);
  assert.match(migration,/sealedArtifactsPreserved/);
  assert.match(migration,/historicalPdfRegenerated/);
  assert.match(migration,/ya tiene trazas ROOT en el expediente principal/);
  assert.match(migration,/root_merge_evidence_kind/);
  assert.match(migration,/ROOT_INCIDENT_MERGE/);
  assert.match(migration,/ROOT_INCIDENT_ABSORBED/);
  assert.match(migration,/merged_into_incident_id is null/);
  assert.match(migration,/reject_followup_on_absorbed_incident/);
});

test('absorbed cases leave user reports and mail test lanes',()=>{
  assert.match(api,/activeRows = rows\.filter\(\(row\) => !row\.merged_into_incident_id\)/);
  assert.match(edge,/!r\.merged_into_incident_id/);
  assert.match(mail,/x\.state!=='obsolete'/);
  assert.match(mail,/\.neq\('state','obsolete'\)/);
});


test('ROOT correction preserves historical choices and uses type-specific situation and cause lists',()=>{
  const start=admin.indexOf('function incidentSituationOptionsClient(');
  const end=admin.indexOf('function incidentTypesForContext(',start);
  assert.ok(start>0&&end>start,'Shared correction categories exist');
  const scope={};
  vm.runInNewContext(admin.slice(start,end)+'\nglobalThis.choices=incidentRootCorrectionOptionsClient;',scope);
  const rows=[
    {Tipo:'Acceso no autorizado',Situacion:'Situación histórica',Causa:'Causa histórica'},
    {Tipo:'Estacionamiento o ubicación indebida',Situacion:'Zona común',Causa:'Ocupación de plaza'}
  ];
  const situations=Array.from(scope.choices('Acceso no autorizado','Situation',rows,'Situación antigua'));
  const causes=Array.from(scope.choices('Acceso no autorizado','Cause',rows,'Causa antigua'));
  for(const item of ['QR revocado','Vehículo suspendido','Situación histórica','Situación antigua'])
    assert.ok(situations.includes(item),item);
  for(const item of ['Vehículo sin slot autorizado','Causa histórica','Causa antigua'])
    assert.ok(causes.includes(item),item);
  assert.ok(!causes.includes('Ocupación de plaza'),'Options must be scoped by type');
  assert.ok(Array.from(scope.choices('Estacionamiento o ubicación indebida','Situation',rows))
    .includes('Plaza incorrecta'));
});

test('ROOT form has linked selectors, optional custom inputs and audited preview-only payload',()=>{
  const start=admin.indexOf('const openRootMaintenance=(r)=>');
  const end=admin.indexOf('const detail=r=>',start);
  assert.ok(start>0&&end>start);
  const form=admin.slice(start,end);
  for(const label of ['id="root-maint-type"','id="root-maint-situation"','id="root-maint-cause"',
    'root-maint-situation-custom','root-maint-cause-custom','refreshRootChoices()',
    "rootType.addEventListener('change',refreshRootChoices)",
    'correctionValue(correctionFields[0])','correctionValue(correctionFields[1])',
    'rootIncidentMaintenancePreview','rootIncidentMaintenanceApply','reviewed.plan.fingerprint']){
    assert.ok(form.includes(label),'Missing ROOT correction behavior: '+label);
  }
  assert.doesNotMatch(form,/<input name="Situation"|<input name="Cause"/);
  assert.match(form,/if\(!value\)throw new Error/);
  assert.match(form,/form\.addEventListener\('change',invalidateReview\)/);
  assert.match(form,/form\.addEventListener\('input',invalidateReview\)/);
  assert.match(form,/if\(ownerMode\|\|!\(state\.user\?\.IsRoot===true\|\|hasUiRole\('ADMIN'\)\)\)return/);
});

const dossierMigration=fs.readFileSync(new URL('../../supabase/migrations/20261222213000_f11_2_logical_dossier_links.sql',import.meta.url),'utf8');

test('F11.2 links mixed states without absorbing or reopening historic closures',()=>{
  assert.match(admin,/const candidates=rows\.filter\(x=>x\.ID_Incidencia!==r\.ID_Incidencia&&\s*\(!principalDate/);
  assert.match(admin,/Abierta \+ Cerrada se vinculan en un único expediente/);
  assert.match(admin,/plan\.mergeMode==='linked_dossier'/);
  assert.match(dossierMigration,/v_logical_link := v_primary\.state is distinct from v_secondary\.state/);
  assert.match(dossierMigration,/insert into private\.parking_incident_dossier_links/);
  assert.match(dossierMigration,/if v_logical_link then[\s\S]*?return v_plan\|\|jsonb_build_object/);
  assert.match(dossierMigration,/'stateAfter','Abierta'/);
  assert.match(dossierMigration,/ROOT_INCIDENT_DOSSIER_LINKED/);
  assert.match(dossierMigration,/root_merge_retracted_at/);
  assert.doesNotMatch(dossierMigration,/update\s+public\.incidents\s+set\s+state='Abierta'/i);
  assert.match(api,/if \(row\.root_merge_retracted_at\) return;/);
});
