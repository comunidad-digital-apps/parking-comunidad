import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';

const {buildSync}=createRequire(import.meta.url)('esbuild');
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const archive=read('supabase/migrations/20261223001000_f11_4_historical_closure_archive.sql');
const seal=read('supabase/migrations/20261223002000_f11_4_seal_new_final_closure.sql');
const oneShot=read('tools/f11_4/archive_and_reset_three_cases_REQUIRES_APPROVAL.sql');
const edge=read('supabase/functions/parking-notifications/index.ts');
const three=[
 '82e98a03-9a8f-4a96-bb6f-b3233b769272',
 '2014a6da-6004-4356-ae14-49387033ef93',
 'e4a07773-41f3-4c97-98bf-685db20057cf'
];

test('archival, reset and new seal are restricted to the same exact three cases',()=>{
  for(const id of three){
    assert.ok(archive.includes(id),'archive allowlist '+id);
    assert.ok(seal.includes(id),'sealing allowlist '+id);
    assert.ok(oneShot.includes(id),'one-time reset allowlist '+id);
    assert.ok(edge.includes(id),'PDF reader allowlist '+id);
  }
  assert.match(oneShot,/NOT_APPROVED/);
  assert.match(oneShot,/APPROVED_F11_4_THREE_CASES/);
  assert.match(oneShot,/begin;[\s\S]*commit;/);
  assert.match(oneShot,/rollback|raise exception/i);
  assert.match(oneShot,/state='pending'/);
  assert.match(oneShot,/release_state='held'/);
  assert.match(oneShot,/attempts=0/);
});

test('historic point, event and full-incident snapshots are archived before clearing',()=>{
  assert.match(oneShot,/to_jsonb\(i\),to_jsonb\(d\)/);
  assert.ok(oneShot.indexOf('insert into private.parking_f11_4_historical_close_archive')<
    oneShot.indexOf('delete from public.parking_notification_dispatch'));
  assert.ok(oneShot.indexOf('delete from public.parking_notification_dispatch')<
    oneShot.indexOf('update public.incidents set'));
  assert.match(oneShot,/compliance_deduction=null/);
  assert.match(oneShot,/closed_at=null,closed_by=null,close_action=null,close_comment=null/);
  assert.doesNotMatch(oneShot,/delete from public\.incident_followups|delete from public\.file_objects/i);
  assert.match(archive,/before update or delete/);
});

test('new closing snapshot requires the real event and verified evidence',()=>{
  assert.match(seal,/parking_official_photo_manifest/);
  assert.match(seal,/root_merge_retracted_at is null/);
  assert.match(seal,/event_type='incident.closed'/);
  assert.match(seal,/d\.event_at is distinct from i\.closed_at/);
  assert.match(seal,/event_snapshot=jsonb_set/);
  assert.match(seal,/zzz_parking_f11_4_definitive_close/);
  assert.doesNotMatch(seal,/insert into public\.parking_notification_dispatch/);
});

test('archived V1 and V2 are not offered instead of the definitive current PDF',()=>{
  assert.match(edge,/f114ArchivedClosure\(service,incident\.id\)/);
  assert.match(edge,/PDF del cierre definitivo todavía no está preparado/);
  assert.match(edge,/superseded PDF is not the current incident report/);
  assert.match(edge,/parking_f11_4_has_archived_closure/);
});

test('new post-cutover closure of an old incident is a valid event-time PDF',async()=>{
  const entry=new URL('../../supabase/functions/parking-notifications/official-event-document-contract.ts',
    import.meta.url);
  const bytes=buildSync({entryPoints:[entry.pathname],bundle:true,format:'esm',
    platform:'neutral',write:false}).outputFiles[0].text;
  const {assertOfficialEventDocumentSnapshot}=await import('data:text/javascript;base64,'+
    Buffer.from(bytes).toString('base64'));
  const community='11111111-1111-4111-8111-111111111111';
  const incident='22222222-2222-4222-8222-222222222222';
  const old='2026-12-02T10:00:00Z';
  const now='2026-12-23T12:00:00Z';
  const photo={path:community+'/pending/example.jpg',sha256:'a'.repeat(64)};
  const snapshot={
    schema:'parking-official-document-v1',
    community_id:community,entity_id:incident,event_type:'incident.closed',
    event_at:now,housing_label:'Bloque 7, 1 B',
    case:{
      ID_Incidencia:incident,Estado:'Cerrada',
      FechaHora:old,MatriculaObservada:'3265NKS',
      Tipo:'Matrícula no registrada',Descripcion:'',
      Bloque:'7',Planta:'1',Apartamento:'B',
      FechaCierre:now,AccionCierre:'Sin actuación',ComentarioCierre:'Cierre final',
      Fotos:[photo],
      Seguimientos:[{
        ID_Seguimiento:'33333333-3333-4333-8333-333333333333',
        FechaHora:'2026-12-22T22:32:04Z',Observacion:'',
        NumeroIntento:2,Fotos:[photo]
      }]
    }
  };
  assert.equal(assertOfficialEventDocumentSnapshot(snapshot),snapshot);
});
