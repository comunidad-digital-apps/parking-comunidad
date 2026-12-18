// One shared manual for PRE and PRO. Offline regression only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');

test('button has one shared Pages URL in source and compiled bundle',()=>{
  const src=read('assets/js/auth-navigation.js');
  const compiled=read('assets/js/app.bundle.js');
  const fn=src.match(/function userManualUrl\(\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(fn);
  assert.match(fn,/https:\/\/comunidad-digital-apps\.github\.io\/parking-comunidad\/docs\/user-manual\/manual\.html\?lang=/);
  assert.match(fn,/currentLanguage\(\)==='en'/);
  assert.doesNotMatch(fn,/preproduccion|\.pdf/);
  assert.ok(compiled.includes(fn));
});
test('Pages copies shared docs to the root, never separately per environment',()=>{
  const y=read('.github/workflows/deploy-pages.yml');
  for(const name of ['manual.html','Manual_Usuario_Parking_Comunidad_ES.md','Community_Parking_User_Manual_EN.md']){
    assert.ok(y.includes('pre-src/docs/user-manual/'+name),'Missing manual source: '+name);
  }
  assert.ok(y.includes('publish_public_manual _site'),'Manual must be in shared Pages root');
  assert.ok(!y.includes('publish_public_manual _site/preproduccion'),'Manual must not be duplicated');
  assert.ok(y.includes('Reject unexpected public files and broken local references'));
  assert.ok(!y.includes('rsync -a'),'Never publish the repository as a whole');
});
test('viewer reads same-origin Markdown with HTML disabled',()=>{
  const html=read('docs/user-manual/manual.html');
  assert.match(html,/fetch\(new URL\(filename,location\.href\),\{credentials:'omit',cache:'no-store'\}\)/);
  assert.match(html,/html:false/);
  assert.match(html,/Community_Parking_User_Manual_EN\.md/);
  assert.match(html,/Manual_Usuario_Parking_Comunidad_ES\.md/);
  assert.doesNotMatch(html,/api\.github\.com|SERVICE_ROLE|GITHUB_TOKEN/);
});
test('the shared guides are useful to residents, Control and Administration without internal references',()=>{
  const es=read('docs/user-manual/Manual_Usuario_Parking_Comunidad_ES.md');
  const en=read('docs/user-manual/Community_Parking_User_Manual_EN.md');
  const pairs=[['Mis viviendas','My properties'],['Mis vehículos','My vehicles'],['Mis solicitudes','My requests'],['Mis incidencias','My incidents'],['Control','Control'],['Administración','Administration']];
  for(const [a,b] of pairs){
    assert.ok(es.includes(a),'Missing Spanish topic: '+a);
    assert.ok(en.includes(b),'Missing English topic: '+b);
  }
  assert.equal((es.match(/^## /gm)||[]).length,19,'Spanish guide chapters');
  assert.equal((en.match(/^## /gm)||[]).length,19,'English guide chapters');
  assert.equal((es.match(/!\[[^\]]+\]\(media\//g)||[]).length,10,'Spanish illustrations');
  assert.equal((en.match(/!\[[^\]]+\]\(media\//g)||[]).length,10,'English illustrations');
  for(const doc of [es,en]){
    assert.doesNotMatch(doc,/\bROOT\b|\bPR\b|\bPRE\b|\bPRO\b|\bSupabase\b|\bResend\b|\bGitHub\b/i);
  }
});
