// Offline authorization and privacy contract checks. Never accesses Supabase or Gmail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const {transformSync}=require('esbuild');
const src=readFileSync('supabase/functions/parking-notifications/index.ts','utf8');
const start=src.indexOf('function outboxRecipientAuthorizationError(');
const end=src.indexOf('async function processOutbox(',start);
assert.ok(start>=0&&end>start,'Recipient authorization helper exists');
const ts=src.slice(start,end);
const context={fns:{}};
vm.runInNewContext(transformSync(ts+'\nglobalThis.fns.check=outboxRecipientAuthorizationError;',{
  loader:'ts',format:'iife',target:'es2022'
}).code,context,{timeout:1000});
const check=context.fns.check;
const base={recipient_user_id:'person-1',recipient_kind:'ADMIN',recipient_email:'admin@example.invalid'};
const profile={state:'Activo',email:'admin@example.invalid'};
const admin={state:'Activo',roles:['ADMIN']};
const owner={state:'Activo',roles:['PROPIETARIO']};
test('active ADMIN in current community with matching current email passes',()=>{
  assert.equal(check(base,profile,admin),null);
  assert.equal(check({...base,recipient_email:'ADMIN@EXAMPLE.INVALID'},profile,admin),null);
});
test('active owner with PROPIETARIO role and matching email passes',()=>{
  assert.equal(check({...base,recipient_kind:'OWNER'},profile,owner),null);
});
test('deleted or orphaned recipient always fails closed',()=>{
  assert.match(check({...base,recipient_user_id:null},profile,admin),/no linked user/);
  assert.match(check(base,null,admin),/profile/);
  assert.match(check(base,{state:'Baja',email:profile.email},admin),/not active/);
});
test('revoked or missing community membership always fails closed',()=>{
  assert.match(check(base,profile,null),/membership/);
  assert.match(check(base,profile,{state:'Inactivo',roles:['ADMIN']}),/membership/);
  assert.match(check(base,profile,owner),/admin role revoked/);
  assert.match(check({...base,recipient_kind:'OWNER'},profile,admin),/owner role revoked/);
  assert.match(check({...base,recipient_kind:'OWNER'},profile,{state:'Activo',roles:'PROPIETARIO'}),/owner role revoked/);
});
test('changed or empty destination is rejected for both audiences',()=>{
  assert.match(check(base,{...profile,email:'changed@example.invalid'},admin),/address/);
  assert.match(check({...base,recipient_email:''},profile,admin),/address/);
  assert.match(check({...base,recipient_kind:'OWNER'}, {...profile,email:'changed@example.invalid'},owner),/address/);
  assert.match(check({...base,recipient_kind:'OTHER'},profile,admin),/Unknown/);
});
test('worker validates every recipient after claim but before body and attachment',()=>{
  const process=src.slice(src.indexOf('async function processOutbox('),src.indexOf('async function authenticatedAdmin('));
  const guard=process.indexOf("if(OPERATIONAL_EMAILS_DISABLED)");
  const claim=process.indexOf("state:'sending'");
  const auth=process.indexOf("if(!row.recipient_user_id)");
  const checkLocation=process.indexOf('outboxRecipientAuthorizationError(row,p,m.error?null:m.data)');
  const body=process.indexOf('outboxBody(row,appUrl)');
  const download=process.indexOf('.download(row.attachment_path)');
  const send=process.indexOf('sendWithPrimaryFailover(');
  assert.ok(guard>=0&&guard<claim&&claim<auth&&auth<checkLocation&&checkLocation<body&&body<download&&download<send);
  assert.match(process,/select\('state,email'\)/);
  assert.match(process,/eq\('community_id',row.community_id\)/);
  assert.match(src,/const OPERATIONAL_EMAILS_DISABLED = Deno\.env\.get\('OPERATIONAL_EMAILS_DISABLED'\) !== 'false';/);
  assert.match(src,/if\(!cutoff\)return \{sent:0,failed:0,blocked:0,mode:'HISTORICAL_ISOLATION_NOT_CONFIGURED'\}/);
});
test('outbox body avoids private comments and vehicle plates',()=>{
  const body=src.slice(src.indexOf('async function outboxBody('),src.indexOf('function outboxSendNotBefore('));
  assert.match(body,/const body=\[text,'Identificador: '/);
  assert.doesNotMatch(body,/e\.close_comment|e\.observed_plate|e\.infraction_plate|e\.description/);
  assert.match(body,/Abrir expediente \(requiere iniciar sesi[oó]n\)/);
});
