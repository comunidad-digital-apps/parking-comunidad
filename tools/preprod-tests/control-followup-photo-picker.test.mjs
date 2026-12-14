import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync('assets/js/control/control.js','utf8');
for(const key of ['follow-camera','follow-photo-preview','followup-photo-remove','followupPhotos.length+pending.length>5','followupPhotoUploading','previewIncidentFollowup','saveIncidentFollowup'])assert.ok(src.includes(key),'Missing '+key);
const upload=src.slice(src.indexOf('async function addFollowupPhotos'),src.indexOf('followupPhotoInputs.forEach(input=>input.onchange'));
assert.ok(!upload.includes('saveIncidentFollowup'),'Photo uploading must never create followups');
assert.equal((src.match(/call\('saveIncidentFollowup',payload\)/g)||[]).length,1);
assert.ok(src.includes("if(!data.Fotos.length){toast('Debes adjuntar al menos una fotografía al seguimiento."));
console.log('Followup photo picker regression OK');
