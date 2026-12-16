import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const src=new URL('../../supabase/functions/parking-notifications/resend-quota.ts',import.meta.url);
const bundle=buildSync({entryPoints:[src.pathname],write:false,bundle:true,
  format:'esm',platform:'neutral',target:'es2022'}).outputFiles[0].text;
const {ResendQuotaBudget}=await import('data:text/javascript;base64,'+
  Buffer.from(bundle).toString('base64'));
const key='re_123456789012345';
const t='2026-12-11T19:00:00.000Z';
const day='2026-12-12T00:00:00.000Z',month='2027-01-01T00:00:00.000Z';
const shape=(dailyUsed=95,monthlyUsed=104)=>({
  object:'usage', // exact public Resend usage contract: no generated_at field
  emails:{daily:{used:dailyUsed,limit:100,sent:dailyUsed,received:0,resets_at:day},
    monthly:{used:monthlyUsed,limit:3000,sent:monthlyUsed,received:0,resets_at:month}}
});
function mockUsage(value){
  const calls=[];
  const fetcher=async(url,request)=>{
    calls.push({url,request});
    assert.equal(url,'https://api.resend.com/usage');
    assert.equal(request.method,'GET');
    assert.equal(request.headers.authorization,'Bearer '+key);
    return {ok:true,json:async()=>structuredClone(value)};
  };
  return {fetcher,calls};
}
test('historical backlog conservatively defers at 95/100, reserves 10 for live',async()=>{
  const {fetcher,calls}=mockUsage(shape());
  const budget=new ResendQuotaBudget(key,10,fetcher,()=>Date.parse(t));
  const result=await budget.reserve(2,'historical');
  assert.deepEqual(result,{allowed:false,reason:'RESEND_DAILY_QUOTA',retryAt:day});
  assert.equal(calls.length,1);
});
test('new operational mail can use remaining quota while historical is deferred',async()=>{
  const {fetcher}=mockUsage(shape());
  const budget=new ResendQuotaBudget(key,10,fetcher,()=>Date.parse(t));
  for(let i=0;i<5;i++){
    const r=await budget.reserve(1,'operational');
    assert.equal(r.allowed,true);
  }
  assert.equal((await budget.reserve(1,'operational')).reason,'RESEND_DAILY_QUOTA');
});
test('local tally prevents oversending while provider usage snapshot is stale',async()=>{
  const {fetcher}=mockUsage(shape(0,0));
  const budget=new ResendQuotaBudget(key,10,fetcher,()=>Date.parse(t));
  for(let i=0;i<9;i++)assert.equal((await budget.reserve(10,'historical')).allowed,true);
  assert.equal((await budget.reserve(1,'historical')).reason,'RESEND_DAILY_QUOTA');
});
test('monthly exhausted also blocks even when day has room',async()=>{
  const {fetcher}=mockUsage(shape(1,2999));
  const budget=new ResendQuotaBudget(key,10,fetcher,()=>Date.parse(t));
  assert.deepEqual(await budget.reserve(2,'operational'),
    {allowed:false,reason:'RESEND_MONTHLY_QUOTA',retryAt:month});
});
test('after reset fresh API usage automatically allows deferred backlog',async()=>{
  let now=Date.parse(t);
  const old=shape(99,200);
  const fresh={...shape(0,220),
    emails:{daily:{...old.emails.daily,used:0,resets_at:'2026-12-13T00:00:00.000Z'},
      monthly:{...old.emails.monthly,used:220}}};
  const fetcher=async()=>({ok:true,json:async()=>structuredClone(
    now>Date.parse(day)?fresh:old)});
  const budget=new ResendQuotaBudget(key,10,fetcher,()=>now);
  assert.equal((await budget.reserve(2,'historical')).allowed,false);
  now=Date.parse('2026-12-12T00:01:00.000Z');
  assert.equal((await budget.reserve(2,'historical')).allowed,true);
});
test('missing key, 403, malformed or expired usage windows never authorize a send',async()=>{
  let calls=0;
  const absent=new ResendQuotaBudget('',10,async()=>{calls++;throw Error('network');},
    ()=>Date.parse(t));
  assert.equal((await absent.reserve(1,'historical')).reason,'RESEND_USAGE_KEY_MISSING');
  assert.equal(calls,0);
  const unauthorized=new ResendQuotaBudget(key,10,
    async()=>({ok:false,status:403}),()=>Date.parse(t));
  assert.equal((await unauthorized.reserve(1,'operational')).reason,'RESEND_USAGE_HTTP_403');
  const stale={...shape(),emails:{...shape().emails,
    daily:{...shape().emails.daily,resets_at:'2026-12-10T00:00:00.000Z'}}};
  const malformed={...shape(),emails:{...shape().emails,daily:{used:'95',limit:100,resets_at:day}}};
  for(const payload of [{},stale,malformed]){
    const budget=new ResendQuotaBudget(key,10,
      async()=>({ok:true,json:async()=>payload}),()=>Date.parse('2026-12-11T20:00:00.000Z'));
    const r=await budget.reserve(1,'operational');
    assert.equal(r.allowed,false);
  }
});

test('real documented GET /usage shape (no generated_at) is usable',async()=>{
  const publicContract={
    object:'usage',
    emails:{
      daily:{used:95,limit:100,sent:95,received:0,resets_at:day},
      monthly:{used:104,limit:3000,sent:104,received:0,resets_at:month}
    },
    contacts:{used:0,limit:1000},
    rate_limit:{limit:10,duration:'1s'}
  };
  assert.equal(Object.hasOwn(publicContract,'generated_at'),false);
  const {fetcher,calls}=mockUsage(publicContract);
  const b=new ResendQuotaBudget(key,10,fetcher,()=>Date.parse(t));
  assert.equal((await b.reserve(1,'operational')).allowed,true);
  assert.equal(calls[0].request.cache,'no-store');
});
