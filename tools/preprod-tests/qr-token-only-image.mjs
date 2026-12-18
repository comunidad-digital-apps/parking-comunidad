// New QR images encode only the existing opaque UUID; previously printed URL QR
// remains compatible with CONTROL's reader. No database or browser required.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const core=fs.readFileSync('assets/js/core.js','utf8');
const bundle=fs.readFileSync('assets/js/app.bundle.js','utf8');
const scanner=fs.readFileSync('scanner/scanner.js','utf8');
const owner=fs.readFileSync('assets/js/owner/owner.js','utf8');
const uuid='12dfcc3c-d239-4e2f-8f1f-274678403238';

const match=core.match(/^function qrTarget\(token\)\{[^\n]*\}/m);
assert.ok(match,'QR payload helper must exist');
assert.ok(bundle.includes(match[0]),'bundle must match modular source');
const target=vm.runInNewContext('('+match[0]+')',{});
assert.equal(target(uuid),uuid,'QR image encodes UUID only');
assert.equal(target('  '+uuid+'  '),uuid,'whitespace is ignored');
assert.ok(!target(uuid).includes('http'),'QR image does not contain URL');
assert.ok(!target(uuid).includes('?q='),'QR image does not contain query parameters');
assert.match(core,/const target=qrTarget\(token\)/,'PNG generator uses encoded target');
assert.match(core,/new QRCode\(host,\{\s*text:target,/,'QRCode renders target exactly');
assert.match(owner,/qrPngDataUrl\(v\.QR_Token\)/,'owner QR image uses unchanged backend token');
assert.match(scanner,/function parkingToken\(text\)/,'CONTROL scanner retains compatible parser');
assert.match(scanner,/url\.searchParams\.get\('q'\)/,'CONTROL still reads legacy URLs');
assert.match(scanner,/\[0-9a-f\]\{8\}/,'CONTROL still reads UUID-only QR');
console.log('OK: QR image emits token only; existing QR links remain readable by CONTROL');
