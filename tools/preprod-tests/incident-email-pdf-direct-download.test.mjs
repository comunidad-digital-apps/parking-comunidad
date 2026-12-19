// PRE PDF_URL must initiate an authenticated, direct PDF download,
// without navigating to an incident page, changing backend permissions, or sending mail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const auth=fs.readFileSync(new URL('../../assets/js/auth-navigation.js',import.meta.url),'utf8');
const router=fs.readFileSync(new URL('../../assets/js/supabase/router.js',import.meta.url),'utf8');
const bundle=fs.readFileSync(new URL('../../assets/js/app.bundle.js',import.meta.url),'utf8');
const id='00000000-0000-4000-8000-000000000204';
const api='https://tefnzjvylcvffnorgzls.supabase.co';
const signed=api+'/storage/v1/object/sign/parking-private-reports/community/incidents/'+id+'/informe-oficial.pdf?token=test-token';
const appUrl='https://floresderiviera.github.io/parking-comunidad/index.html';
const pdf=new Blob([new TextEncoder().encode('%PDF-1.7\nexample\n%%EOF')],{type:'application/pdf'});
const html=new Blob(['<html>not a PDF</html>'],{type:'text/html'});

const start=admin.indexOf('function incidentPdfFilename(');
const finish=admin.indexOf('async function generateIncidentPdf(',start);
assert.ok(start>0&&finish>start,'Expected direct email download helper');
const isolated=admin.slice(start,finish);
const authStart=auth.indexOf('function officialPdfEmailLinkIncidentId(');
const authEnd=auth.indexOf('async function init()',authStart);
assert.ok(authStart>0&&authEnd>authStart,'Expected direct PDF auth handler');
const isolatedAuth=auth.slice(authStart,authEnd);

function fixture({url=signed,received=pdf,missing=false,status=200,query='?openIncident='+id+'&viewPdf=1',roles=['ADMIN'],caseState='Cerrada'}={}){
  const events=[];
  const row={ID_Incidencia:id,Estado:caseState,Bloque:'7',Planta:'1',Apartamento:'A',
    MatriculaObservada:'8638GVT'};
  class TestURL extends URL {
    static createObjectURL(){events.push('object-created');return 'blob:test-pdf';}
    static revokeObjectURL(){events.push('object-revoked');}
  }
  const link={href:'',download:'',click(){events.push('download:'+this.download);},
    remove(){events.push('removed');}};
  const app={
    innerHTML:'',
    querySelector(selector){
      if(selector==='#mail-pdf-status')return statusElement;
      if(selector==='#mail-pdf-retry')return retry;
      if(selector==='#mail-pdf-home')return home;
      throw new Error('Unknown DOM node '+selector);
    }
  };
  const statusElement={textContent:''},retry={hidden:true,disabled:true},
    home={};
  const location={href:appUrl+query,search:query,assign(p){events.push('navigate:'+p);}};
  const context=vm.createContext({
    URL:TestURL,URLSearchParams,location,
    window:{parkingSupabase:{supabaseUrl:api}},state:{user:{IsRoot:false}},userRoles:()=>roles,
    document:{body:{appendChild(){events.push('append');}},
      createElement(tag){assert.equal(tag,'a');return link;}},
    Blob,TextEncoder,setTimeout:()=>0,
    history:{state:null,replaceState(_state,_title,p){events.push('clean:'+p);}},
    $:(selector)=>{assert.equal(selector,'#app');return app;},
    t:(key)=>key,esc:(value)=>String(value),
    call:async(action,args)=>{
      events.push('call:'+action);
      if(action==='listIncidentsPayload')return {rows:[row]};
      if(action==='ownerBundle')return {incidents:[row]};
      assert.equal(action,'downloadIncidentPdf');
      assert.equal(args.id,id);
      return missing?{missing:true}:{url};
    },
    fetch:async(target)=>{
      events.push('fetch:'+target);
      return {ok:status===200,status,blob:async()=>received};
    }
  });
  vm.runInContext(isolated+'\nthis.download=downloadIncidentPdfFromEmailLink;',context);
  context.renderIncidentPdfDocument=async(_row,_housing,options)=>{
    events.push('render:strict='+String(options.requireAllPhotos===true));
    return {
      internal:{getNumberOfPages:()=>2},
      setPage(page){events.push('page:'+page);},
      setFont(){},setFontSize(){},setTextColor(){},
      text(value){events.push('stamp:'+value);},
      setProperties(properties){events.push('metadata:'+properties.subject);},
      save(name){events.push('download:'+name);}
    };
  };
  vm.runInContext(isolatedAuth+
    '\nthis.handle=handleOfficialPdfEmailDownload;this.linkId=officialPdfEmailLinkIncidentId;',context);
  return {context,events,app,statusElement,retry,home,link,location};
}

test('PDF_URL downloads the private authenticated PDF without incident navigation',async()=>{
  const f=fixture();
  assert.equal(await f.context.handle(),true);
  assert.ok(f.events.includes('call:downloadIncidentPdf'));
  assert.ok(f.events.includes('fetch:'+signed));
  assert.ok(f.events.includes('download:Informe_Bloque_7_1A_8638GVT_'+id.toUpperCase()+'.pdf'));
  assert.ok(f.events.some(x=>x.startsWith('clean:')&&!x.includes('viewPdf')&&!x.includes('openIncident')));
  assert.ok(f.app.innerHTML.includes('mailPdf.title'));
  assert.equal(f.statusElement.textContent,'mailPdf.started');
  assert.equal(f.retry.hidden,false,'manual fallback stays available if browser blocks automatic download');
  assert.equal(f.events.some(x=>x.startsWith('navigate:')),false);
});
test('owner uses same historical filename contract without ADMIN list',async()=>{
  const f=fixture({roles:['PROPIETARIO']});
  assert.equal(await f.context.handle(),true);
  assert.ok(f.events.includes('call:ownerBundle'));
  assert.ok(f.events.includes('download:Informe_Bloque_7_1A_8638GVT_'+id.toUpperCase()+'.pdf'));
  assert.equal(f.events.includes('call:listIncidentsPayload'),false);
});
test('CASE_URL and invalid PDF links do not initiate download',async()=>{
  for(const query of ['?openIncident='+id,
    '?openIncident='+id+'&viewPdf=0',
    '?openIncident=not-a-uuid&viewPdf=1']){
    const f=fixture({query});
    assert.equal(f.context.linkId(),'');
    assert.equal(await f.context.handle(),false);
    assert.deepEqual(f.events,[]);
  }
});
test('malformed PDF and foreign signed URL fail closed with retry',async()=>{
  for(const options of [
    {received:html},
    {url:'https://malicious.example/storage/v1/object/sign/parking-private-reports/test.pdf'},
    {url:api+'/storage/v1/object/public/parking-private-reports/test.pdf'},
    {url:api+'/storage/v1/object/sign/other-bucket/test.pdf'}
  ]){
    const f=fixture(options);
    assert.equal(await f.context.handle(),true);
    assert.equal(f.retry.hidden,false);
    assert.equal(f.retry.disabled,false);
    assert.ok(f.statusElement.textContent.startsWith('mailPdf.failed'));
    assert.equal(f.events.some(x=>x.startsWith('download:')),false);
    assert.equal(f.events.some(x=>x.startsWith('navigate:')),false);
  }
});
test('missing official PDF triggers independently authorized, clearly marked reconstruction for OWNER',async()=>{
  const f=fixture({missing:true,roles:['PROPIETARIO']});
  assert.equal(await f.context.handle(),true);
  assert.ok(f.events.includes('call:ownerBundle'));
  assert.ok(f.events.includes('render:strict=true'));
  assert.ok(f.events.includes('page:1')&&f.events.includes('page:2'));
  assert.equal(f.events.filter(x=>x.startsWith('stamp:')).length,2);
  assert.ok(f.events.some(x=>x.includes('NO ES EL PDF OFICIAL DEL CIERRE')));
  assert.ok(f.events.includes('download:Informe_Bloque_7_1A_8638GVT_'+id.toUpperCase()+'_RECONSTRUIDO.pdf'));
  assert.equal(f.statusElement.textContent,'mailPdf.reconstructed');
  assert.ok(f.events.some(x=>x.startsWith('clean:')));
  assert.equal(f.events.some(x=>x.startsWith('fetch:')),false);
  assert.equal(f.events.some(x=>x.includes('uploadIncidentPdf')),false);
});
test('reconstruction stays blocked without an authorized closed case',async()=>{
  for(const options of [
    {missing:true,roles:['CONTROL']},
    {missing:true,caseState:'Abierta'}
  ]){
    const f=fixture(options);
    assert.equal(await f.context.handle(),true);
    assert.ok(f.statusElement.textContent.startsWith('mailPdf.failed'));
    assert.equal(f.events.some(x=>x.startsWith('download:')),false);
    assert.equal(f.events.some(x=>x.startsWith('render:')),false);
  }
});
test('authenticated session and post-login call the direct handler before shell navigation',()=>{
  assert.equal((auth.match(/if\(await handleOfficialPdfEmailDownload\(\)\)return;/g)||[]).length,2);
  assert.match(auth,/if\(await handleOfficialPdfEmailDownload\(\)\)return;\s*state\.activeRole=activeUiRole\(\);shell\(\)/);
  assert.match(auth,/if\(await handleOfficialPdfEmailDownload\(\)\)return;\s*const roles=userRoles\(\)/);
  assert.match(router,/action:'download-official-pdf'/);
  assert.match(bundle,/async function downloadIncidentPdfFromEmailLink\(/);
  assert.match(bundle,/async function handleOfficialPdfEmailDownload\(/);
});
test('signed URL is requested through authorized route, not embedded in email or public HTML',()=>{
  assert.match(admin,/await call\('downloadIncidentPdf',\{id\}\)/);
  assert.match(admin,/return incidentPdfFilename\(row\)/);
  assert.match(admin,/anchor\.download=filename/);
  assert.match(admin,/signed\.origin!==new URL\(apiUrl\)\.origin/);
  assert.match(admin,/blob\.slice\(0,5\)\.text\(\)/);
  assert.doesNotMatch(isolated,/sendViaResend|processGroupedDispatch/);
});
