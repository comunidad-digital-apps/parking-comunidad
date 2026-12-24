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
  const kind=bad.status==='timedOut'||/TimeoutError|Timeout .* exceeded/i.test(details)?'TIMEOUT':
    /AssertionError|expect\(|Expected:|Received:/i.test(details)?'ASSERTION':
    /net::ERR_|requestfailed:/i.test(details)?'NETWORK':'OTHER';
  return {role,stage,kind};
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
