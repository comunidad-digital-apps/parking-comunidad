import test from 'node:test';
import assert from 'node:assert/strict';
import {previewCreateDwellingReference, previewRootDwellingCorrection,isUnregisteredIncident} from '../f09/reference-intent.mjs';

const community='11111111-1111-4111-8111-111111111111';
const foreign='22222222-2222-4222-8222-222222222222';
const dwelling='33333333-3333-4333-8333-333333333333';
const other='44444444-4444-4444-8444-444444444444';
const incident='55555555-5555-4555-8555-555555555555';
const availableDwellings=[{id:dwelling,community_id:community},{id:other,community_id:community},{id:foreign,community_id:foreign}];
const create={type:'Matrícula no registrada',communityId:community,vehicleId:'',dwellingId:dwelling,reason:'Información aportada por conductor',availableDwellings};
test('F09 accepts optional relation without assigning incident ownership',()=>{
 assert.deepEqual(previewCreateDwellingReference({...create,dwellingId:''}),{kind:'NONE',reference:null});
 const intent=previewCreateDwellingReference(create);
 assert.equal(intent.kind,'SUGGEST');
 assert.equal(intent.reference.dwellingId,dwelling);
 for (const k of ['dwelling_id','responsible_at_event_user_id','points','score','ID_Vivienda','related_dwelling_id']) {
   assert.equal(Object.hasOwn(intent.reference,k),false,k);
 }
});
test('F09 is restricted to correct incident type and unregistered vehicles',()=>{
 assert.equal(isUnregisteredIncident('Matrícula no registrada'),true);
 assert.throws(()=>previewCreateDwellingReference({...create,type:'QR no presentado'}),/solo admite/);
 assert.throws(()=>previewCreateDwellingReference({...create,vehicleId:incident}),/vehículo registrado/);
});
test('F09 validates community, dwelling and minimum provenance',()=>{
 assert.throws(()=>previewCreateDwellingReference({...create,dwellingId:foreign}),/ajena/);
 assert.throws(()=>previewCreateDwellingReference({...create,dwellingId:'some-dwelling'}),/inválidos/);
 assert.throws(()=>previewCreateDwellingReference({...create,reason:'visita'}),/mínimo 8/);
});
test('F09.1 ROOT can add, replace and withdraw, with before/after',()=>{
 const common={isRoot:true,incidentType:'Matrícula no registrada',incidentId:incident,communityId:community,reason:'Corrección tras comprobación',availableDwellings};
 assert.deepEqual(previewRootDwellingCorrection({...common,nextDwellingId:dwelling}).operation,'ADD');
 const replace=previewRootDwellingCorrection({...common,existingDwellingId:dwelling,nextDwellingId:other});
 assert.equal(replace.operation,'REPLACE');
 assert.equal(replace.beforeDwellingId,dwelling);
 assert.equal(replace.afterDwellingId,other);
 const withdraw=previewRootDwellingCorrection({...common,existingDwellingId:dwelling});
 assert.equal(withdraw.operation,'WITHDRAW');
 assert.equal(withdraw.afterDwellingId,null);
 for(const k of ['dwelling_id','points','score','responsible_at_event_user_id','related_dwelling_id']) {
   assert.equal(Object.hasOwn(replace,k),false,k);
 }
});
test('F09.1 rejects unauthorized, invalid and no-op corrections',()=>{
 const common={isRoot:true,incidentType:'Matrícula no registrada',incidentId:incident,communityId:community,reason:'Corrección tras comprobación',availableDwellings};
 assert.throws(()=>previewRootDwellingCorrection({...common,isRoot:false,nextDwellingId:dwelling}),/Solo ROOT/);
 assert.throws(()=>previewRootDwellingCorrection({...common,incidentType:'QR no presentado',nextDwellingId:dwelling}),/solo admite/);
 assert.throws(()=>previewRootDwellingCorrection({...common,incidentType:'Acceso no autorizado',nextDwellingId:dwelling}),/solo admite/);
 assert.throws(()=>previewRootDwellingCorrection({...common,nextDwellingId:foreign}),/ajena/);
 assert.throws(()=>previewRootDwellingCorrection({...common,existingDwellingId:dwelling,nextDwellingId:dwelling}),/no cambia/);
 assert.throws(()=>previewRootDwellingCorrection({...common,existingDwellingId:dwelling,reason:'corta'}),/mínimo 8/);
});
