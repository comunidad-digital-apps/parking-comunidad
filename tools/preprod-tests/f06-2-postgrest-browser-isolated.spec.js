// Real PRE bundle + real incidents adapter + real LOCAL PostgREST/JWT.
// Fixtures are seeded by tools/f06_2/postgrest-isolated.test.mjs in the same CI job.
// No remote host is permitted and no incident is ever closed.
const {test,expect}=require('@playwright/test');
const {readFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {createHmac}=require('node:crypto');
if(process.env.GITHUB_ACTIONS!=='true'||process.env.CI!=='true')
  throw Error('Disposable GitHub Actions only');
const status=execFileSync('supabase',['status','-o','env'],{encoding:'utf8'});
const cfg=Object.fromEntries(status.split(/\r?\n/).flatMap(s=>{
  const m=s.match(/^([A-Z_]+)=(.*)$/);
  return m?[[m[1],m[2].trim().replace(/^["']|["']$/g,'')]]:[];
}));
const url=new URL(cfg.API_URL||'');
if(url.protocol!=='http:'||!['localhost','127.0.0.1'].includes(url.hostname)||
   url.port!=='54321'||!cfg.JWT_SECRET||!cfg.ANON_KEY)throw Error('External API forbidden');
const BUNDLE=readFileSync('assets/js/app.bundle.js','utf8');
const INCIDENTS=readFileSync('assets/js/supabase/incidents.js','utf8');
const USERS={
  ADMIN:'f0630000-0000-4000-8000-000000000002',
  ROOT:'f0640000-0000-4000-8000-000000000001',
  CONTROL:'f0640000-0000-4000-8000-000000000002',
  PROPIETARIO:'f0630000-0000-4000-8000-000000000001'
};
function makeToken(id){
  const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
  const now=Math.floor(Date.now()/1000);
  const unsigned=encode({alg:'HS256',typ:'JWT'})+'.'+encode({
    iss:'supabase',sub:id,role:'authenticated',aud:'authenticated',iat:now,exp:now+1200
  });
  return unsigned+'.'+createHmac('sha256',cfg.JWT_SECRET).update(unsigned).digest('base64url');
}
async function mount(page,role){
  // Serve the synthetic document under the SAME strictly-local origin as
  // PostgREST: browser CORS/private-network policies stay enabled.
  const localDocument=url.origin+'/__f062_browser_harness__';
  await page.route('**/*',route=>{
    const location=new URL(route.request().url());
    if(location.href===localDocument)return route.fulfill({
      status:200,contentType:'text/html',
      body:'<!doctype html><html lang="es"><body><div id="app"><main id="main"></main></div></body></html>'
    });
    if(location.origin===url.origin)return route.continue();
    return route.abort('blockedbyclient');
  });
  await page.goto(localDocument,{waitUntil:'domcontentloaded'});
  await page.evaluate(async ({bundle,incidents,token,apikey,apiRoot})=>{
    window.WEB_APP_URL='http://parking.test/';
    window.EXTERNAL_SCANNER_URL='http://parking.test/scanner/';
    localStorage.setItem('parking_language','es');
    const mountIsolatedF062Fixture=async function(args){
      const {token,apikey,apiRoot}=args;
      const rest=async(method,path,payload)=>{
        const response=await fetch(apiRoot+path,{
          method,headers:{apikey,authorization:'Bearer '+token,'content-type':'application/json'},
          ...(payload===undefined?{}:{body:JSON.stringify(payload)})
        });
        const body=await response.json().catch(()=>null);
        return response.ok?{data:body,error:null}:{data:null,error:body||{message:'HTTP '+response.status}};
      };
      const boot=await rest('POST','/rpc/app_bootstrap',{});
      if(boot.error)throw Error('Local app_bootstrap failed: '+JSON.stringify(boot.error));
      const info=boot.data;
      const roles=(info.memberships||[]).flatMap(m=>m.roles||[]);
      const role=info.profile?.is_root?'ADMIN':roles.includes('ADMIN')?'ADMIN':
        roles.includes('CONTROL')?'CONTROL':'PROPIETARIO';
      state.token=token;
      state.user={Rol:role,IsRoot:!!info.profile?.is_root};
      state.cache.bootstrap={settings:info.settings||{}};
      const sb={
        rpc(name,params){return rest('POST','/rpc/'+name,params)},
        from(table){
          let columns='*',order='';
          return {
            select(value){columns=value;return this;},
            order(column,{ascending=true}={}){
              order=column+'.'+(ascending?'asc':'desc');return this;
            },
            then(resolve,reject){
              const query=new URLSearchParams({select:columns});
              if(order)query.set('order',order);
              return rest('GET','/'+table+'?'+query.toString()).then(resolve,reject);
            }
          };
        }
      };
      const incidentsApi=window.ParkingSupabaseIncidents({
        sb,unwrap:r=>{if(r.error)throw Error(JSON.stringify(r.error));return r.data;},
        invalidate:()=>{},asDate:v=>String(v||'').slice(0,10),
        normalizePlate:v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,''),
        joinedReferenceData:async()=>({
          housingById:new Map(),vehicleById:new Map(),profiles:new Map(),vehicles:[]
        }),
        evidenceUrl:async()=>'',evidenceUrls:async()=>new Map(),
        registerEvidence:async()=>{throw Error('Writes forbidden')},
        appBootstrap:async()=>info
      });
      window.__f062={calls:[],nav:[],errors:[],fail:false,activeRole:role,
        async render(){return consistencyReviewView();}};
      call=async action=>{
        window.__f062.calls.push(action);
        if(action==='consistencyReport')return {errors:0,warnings:0,items:[]};
        if(action==='listIncidentsPayload'){
          if(window.__f062.fail)throw Error('Synthetic local connection outage');
          return {rows:await incidentsApi.listIncidents()};
        }
        throw Error('Unexpected non-read-only action: '+action);
      };
      go=view=>window.__f062.nav.push({view,focused:state.cache.incidentFocus});
      err=e=>window.__f062.errors.push(String(e?.message||e));
    };
    await eval(bundle+'\n'+incidents+'\n('+mountIsolatedF062Fixture.toString()+')('+
      JSON.stringify({token,apikey,apiRoot})+');');
  },{
    bundle:BUNDLE,incidents:INCIDENTS,token:makeToken(USERS[role]),
    apikey:cfg.ANON_KEY,apiRoot:url.origin+'/rest/v1'
  });
}
test.afterEach(async({page},info)=>{
  if(info.status===info.expectedStatus)return;
  try{
    const details=await page.evaluate(()=>({
      role:window.__f062?.activeRole||'none',
      calls:window.__f062?.calls||[],
      errors:window.__f062?.errors||[],
      message:document.querySelector('#review-regularization-status')?.textContent||'',
      buttons:document.querySelectorAll('.review-regularization-case').length,
      section:!!document.querySelector('#review-regularization'),
      settings:String(window.__f062?.activeRole||'')
    }));
    console.log('F062_BROWSER_DIAG='+JSON.stringify({test:info.title,...details}).slice(0,750));
  }catch(e){console.log('F062_BROWSER_DIAG='+JSON.stringify({test:info.title,error:String(e)}))}
});
test('ADMIN receives two accredited OWNER cases from real PostgREST',async({page})=>{
  await mount(page,'ADMIN');
  await page.evaluate(()=>window.__f062.render());
  const review=page.locator('#review-regularization');
  await expect(review.locator('.review-regularization-case')).toHaveCount(2);
  await expect(review).toContainText('F063TMP');
  await expect(review).toContainText('F064HAB');
  await expect(review).not.toContainText('F063NONE');
  await review.locator('.review-regularization-case').first().click();
  const result=await page.evaluate(()=>({
    calls:window.__f062.calls,nav:window.__f062.nav
  }));
  expect(result.calls).toEqual(['consistencyReport','listIncidentsPayload']);
  expect(result.nav).toHaveLength(1);
  expect(result.nav[0].view).toBe('incidents');
  expect([
    'f0630000-0000-4000-8000-000000000005',
    'f0640000-0000-4000-8000-000000000003'
  ]).toContain(result.nav[0].focused);
});
test('ROOT in ADMIN UI role sees same proposals',async({page})=>{
  await mount(page,'ROOT');
  await page.evaluate(()=>window.__f062.render());
  await expect(page.locator('.review-regularization-case')).toHaveCount(2);
});
for(const role of ['CONTROL','PROPIETARIO']){
  test(role+' is blocked before calling incident list',async({page})=>{
    await mount(page,role);
    await page.evaluate(()=>window.__f062.render());
    const result=await page.evaluate(()=>({
      calls:window.__f062.calls,errors:window.__f062.errors
    }));
    expect(result.calls).toEqual([]);
    expect(result.errors.join(' ')).toMatch(/ADMIN|ROOT/);
    await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  });
}
test('RPC unavailable never reveals a proposal or executes a close',async({page})=>{
  await mount(page,'ADMIN');
  await page.evaluate(async()=>{
    window.__f062.fail=true;
    await window.__f062.render();
  });
  await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  await expect(page.locator('#review-regularization-status'))
    .toContainText(/No se pudo consultar/i);
  expect(await page.evaluate(()=>window.__f062.nav)).toEqual([]);
});
