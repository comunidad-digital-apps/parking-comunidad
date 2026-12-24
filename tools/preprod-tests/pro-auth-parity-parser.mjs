// Parse only whitelisted, content-free Playwright diagnostics. Never publish raw logs.
const FORMAT=/PARKING_AUTH_PARITY_DIAG=\{"env":"(?:PRE|PRO)","role":"(ROOT|ADMIN|CONTROL|PROPIETARIO|UNKNOWN)","stage":"(LOGIN_[A-Z_]+|NAV_[A-Za-z]+|F062_REVIEW_PANEL|ROOT_SYSTEM|PROFILE|LOGOUT|NOT_STARTED)","kind":"(TIMEOUT|ASSERTION|OTHER)"/;
export function parseAuthParity(log,exitCode,environment){
  const env=environment==='PRE'?'PRE':'PRO',ok=String(exitCode)==='0';
  const raw=String(log||'');
  const match=raw.match(FORMAT);
  let role=match?.[1]||'RUNNER',stage=match?.[2]||'NO_MARKER',kind=match?.[3]||'OTHER';
  // The hook may never run (test discovery, import error, browser crash).
  if(!ok&&!match){
    stage=/No tests found/i.test(raw)?'NO_TESTS':
      /Cannot find module|ERR_MODULE_NOT_FOUND|SyntaxError|Failed to load config/i.test(raw)?'MODULE_LOAD':
      /browserType\.launch|Executable doesn't exist|Failed to launch chromium/i.test(raw)?'BROWSER_LAUNCH':
      /Worker process exited unexpectedly|Test timeout/i.test(raw)?'WORKER_FAILURE':'RUNNER_FAILURE';
  }
  return {state:ok?'success':'failure',description:(ok?env+' authenticated navigation passed':env+' '+role+' '+stage+' '+kind).slice(0,140),context:'parking-auth-parity-'+env.toLowerCase()};
}
