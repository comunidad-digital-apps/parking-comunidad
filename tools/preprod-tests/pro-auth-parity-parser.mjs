// Report only fixed failure classifications; never publish Playwright JSON or errors.
const HOOK=/PARKING_AUTH_PARITY_DIAG=\{"env":"(?:PRE|PRO)","role":"(ROOT|ADMIN|CONTROL|PROPIETARIO|UNKNOWN)","stage":"(LOGIN_[A-Z_]+|NAV_[A-Za-z]+|F062_REVIEW_PANEL|ROOT_SYSTEM|PROFILE|LOGOUT|NOT_STARTED)","kind":"(TIMEOUT|ASSERTION|OTHER)"/;
function firstFailed(suites,parents=[]){
  for(const suite of suites||[]){
    const titles=[...parents,String(suite.title||'')];
    for(const spec of suite.specs||[]){
      for(const test of spec.tests||[]){
        if(test.status==='unexpected'||(test.results||[]).some(x=>['failed','timedOut','interrupted'].includes(x.status))){
          return {titles:[...titles,String(spec.title||'')],test};
        }
      }
    }
    const nested=firstFailed(suite.suites,titles);
    if(nested)return nested;
  }
  return null;
}
// Only these stable view keys may appear in public commit statuses.
const NAV_CODES=new Set([
  'dashboard','dataReview','users','housing','vehicles','incidents',
  'requests','audit','config','control','ownerHome','ownerHousing',
  'ownerVehicles','ownerIncidents','ownerRequests'
]);
function failedNavStep(steps,parent=''){
  for(const step of steps||[]){
    const title=String(step.title||'');
    const match=/^NAV_ITEM_([A-Za-z]+)$/.exec(title);
    const stage=title==='NAV_MENU_COUNT'?'NAV_MENU_COUNT':
      match&&NAV_CODES.has(match[1])?'NAV_ITEM_'+match[1]:parent;
    const child=failedNavStep(step.steps,stage);
    if(child)return child;
    if(step.error&&stage)return stage;
  }
  return '';
}
// Fallback when Playwright does not attach step.error.
function navAssertionFromError(details){
  if(!/#nav button|assertDesktopNavigation/.test(details))return '';
  const verb=/toHaveText/i.test(details)?'TEXT':
    /toBeVisible/i.test(details)?'VISIBLE':
    /toHaveCount/i.test(details)?'COUNT':'CHECK';
  for(const id of NAV_CODES){
    if(details.includes('data-view="'+id+'"') ||
       details.includes("data-view='"+id+"'") ||
       details.includes('data-view=\\"'+id+'\\"')){
      return 'NAV_ITEM_'+id+'_'+verb;
    }
  }
  if(verb==='COUNT')return 'NAV_MENU_COUNT';
  return '';
}
function failureLine(failure){
  const bad=failure.test.results?.find(x=>['failed','timedOut','interrupted'].includes(x.status))||
    failure.test.results?.at(-1)||{};
  const all=[bad.error?.stack,...(bad.errors||[]).map(x=>x.stack)].filter(Boolean).join('\n');
  const match=all.match(/regression-pre\.spec\.js:(\d{1,4}):\d{1,4}/);
  const line=match?Number(match[1]):0;
  return line>0&&line<=2000?'L'+line:'';
}
function classify(f){
  const name=f.titles.join(' ');
  const role=['ROOT','ADMIN','CONTROL','PROPIETARIO'].find(r=>new RegExp('(?:^|\\W)'+r+'(?:$|\\W)').test(name))||'UNKNOWN';
  const bad=f.test.results?.find(x=>['failed','timedOut','interrupted'].includes(x.status))||f.test.results?.at(-1)||{};
  const details=[bad.error?.message,bad.error?.stack,...(bad.errors||[]).map(x=>x.message)].filter(Boolean).join(' ');
  const stage=/Login no completado|#logout/i.test(details)?'LOGIN':
    /#login-form|#email|#password|Entrar/i.test(details)?'LOGIN_FORM':
    /selectOption|#role-switch/i.test(details)?'ROLE_SWITCH':
    /#review-regularization|dataReview/i.test(details)?'F062_REVIEW':
    /Sistema|data-config-tab.*system/i.test(details)?'ROOT_SYSTEM':
    /#nav button|assertDesktopNavigation|navigateAll/i.test(details)?'NAVIGATION':
    /#main|retry-state|loading-state/i.test(details)?'VIEW_READY':
    /profile-link/i.test(details)?'PROFILE':
    /auth\/v1|401|Unauthorized/i.test(details)?'AUTH_HTTP':
    /429|rate.limit/i.test(details)?'RATE_LIMIT':'TEST_FAILURE';
  const navStep=failedNavStep(bad.steps||[]);
  // Prefer structured test-step IDs to broad regexes over private error stacks.
  // Do not return actual labels, user content, URLs or incident identifiers.
  const preciseStage=navStep==='NAV_MENU_COUNT'?'NAV_MENU_COUNT':
    navStep.startsWith('NAV_ITEM_')?
      navStep+(/toHaveText/i.test(details)?'_TEXT':/toBeVisible/i.test(details)?'_VISIBLE':'_CHECK'):'';
  const retry=details.match(/E2E_VIEW_RETRY_(dashboard|dataReview|users|housing|vehicles|incidents|requests|audit|config|control|profile|UNKNOWN)_(RPC_SCHEMA|DB_SCHEMA|PERMISSION|AUTH|NOT_FOUND|RATE_LIMIT|NETWORK|TIMEOUT|JAVASCRIPT|SERVER|OTHER)\b/);
  const evidenceStage=retry?'VIEW_'+retry[1]+'_RETRY_'+retry[2]:navAssertionFromError(details);
  // Source coordinates are public code positions, never private record data.
  const line=failureLine(f);
  const candidateStage=retry?evidenceStage:(preciseStage||evidenceStage||stage);
  const resolvedStage=line&&candidateStage==='NAVIGATION'?
    'NAVIGATION_'+line:
    line&&candidateStage.startsWith('NAV_')?
      candidateStage+'_'+line:candidateStage;
  const kind=bad.status==='timedOut'||/TimeoutError|Timeout .* exceeded/i.test(details)?'TIMEOUT':
    /AssertionError|expect\(|Expected:|Received:/i.test(details)?'ASSERTION':
    /net::ERR_|requestfailed:/i.test(details)?'NETWORK':'OTHER';
  return {role,stage:resolvedStage,kind};
}
export function parseAuthParity(log,exitCode,environment,report=null){
  const env=environment==='PRE'?'PRE':'PRO',ok=String(exitCode)==='0';
  let role='RUNNER',stage='NO_MARKER',kind='OTHER';
  const found=report&&typeof report==='object'?firstFailed(report.suites):null;
  if(!ok&&found){({role,stage,kind}=classify(found));}
  else if(!ok){
    const raw=String(log||''),match=raw.match(HOOK);
    if(match){role=match[1];stage=match[2];kind=match[3];}
    else stage=/No tests found/i.test(raw)?'NO_TESTS':
      /Cannot find module|ERR_MODULE_NOT_FOUND|SyntaxError|Failed to load config/i.test(raw)?'MODULE_LOAD':
      /browserType\.launch|Executable doesn't exist|Failed to launch chromium/i.test(raw)?'BROWSER_LAUNCH':
      /Worker process exited unexpectedly|Test timeout/i.test(raw)?'WORKER_FAILURE':
      report?.stats?.unexpected?'UNCLASSIFIED_TEST_FAILURE':'RUNNER_FAILURE';
  }
  return {state:ok?'success':'failure',description:(ok?env+' authenticated navigation passed':env+' '+role+' '+stage+' '+kind).slice(0,140),context:'parking-auth-parity-'+env.toLowerCase()};
}
