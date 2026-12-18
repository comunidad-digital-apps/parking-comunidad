let scanner=null,done=false,starting=false;
const status=document.getElementById('status');
const fallback=document.getElementById('fallback');
const back=document.getElementById('back');
const plateSearchButton=document.getElementById('plate-search');
const torchButton=document.getElementById('torch');
let torchOn=false,torchAvailable=false;
function updateTorchButton(){
  torchButton.hidden=!torchAvailable;
  torchButton.disabled=!torchAvailable||!scanner;
  torchButton.textContent=t(torchOn?'scanner.torchOff':'scanner.torchOn');
  torchButton.setAttribute('aria-pressed',String(torchOn));
}
async function setTorch(enabled){
  if(!scanner||!torchAvailable)return false;
  try{
    await scanner.applyVideoConstraints({advanced:[{torch:enabled}]});
    torchOn=enabled;updateTorchButton();return true;
  }catch(_err){
    // Unsupported or denied on this browser: keep QR scanning usable.
    if(enabled){torchAvailable=false;torchOn=false;updateTorchButton()}
    return false;
  }
}
async function initializeTorch(){
  torchOn=false;torchAvailable=false;
  try{torchAvailable=Boolean(scanner?.getRunningTrackCapabilities()?.torch)}catch(_err){}
  updateTorchButton();
  if(torchAvailable)await setTorch(true); // Attempt automatic illumination when camera starts.
}

const returnUrl=new URLSearchParams(location.search).get('return')||'';
function renderScannerLanguage(){
  document.title=t('scanner.title');
  document.getElementById('scanner-title').textContent=t('scanner.title');
  document.getElementById('scanner-intro').textContent=t('scanner.intro');
  fallback.textContent=t('scanner.openCamera');
  back.textContent=t('scanner.back');
  plateSearchButton.textContent=t('scanner.searchPlate');
  updateTorchButton();
  bindLanguageSelectors(document);
}
function show(msg,bad=false){status.textContent=msg;status.className='message'+(bad?' bad':'')}
// Existing QR stickers encode an HTTPS URL with ?q=; future stickers encode
// only the UUID token. Never navigate to an arbitrary URL read from a QR.
function parkingToken(text){
  const raw=String(text||'').trim();
  if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw))return raw;
  try{
    const url=new URL(raw);
    return url.protocol==='https:'?(url.searchParams.get('q')||''):'';
  }catch(_err){return ''}
}
function validParkingUrl(text){return !!parkingToken(text)}
function scanTarget(text){
  const token=parkingToken(text);if(!token)return '';
  const base=new URL('../',location.href);
  let target;
  try{target=new URL(returnUrl||base.href,location.href)}catch(_err){target=base}
  if(target.origin!==base.origin||![base.pathname,base.pathname+'index.html'].includes(target.pathname))target=base;
  target.searchParams.set('q',token);
  target.hash='';
  return target.href;
}
function plateSearchTarget(){
  const base=new URL('../',location.href);
  let target;try{target=new URL(returnUrl||base.href,location.href)}catch(_err){target=base}
  if(target.origin!==base.origin||![base.pathname,base.pathname+'index.html'].includes(target.pathname))target=base;
  target.searchParams.delete('q');target.hash='control-plate-search';return target.href;
}
async function stop(){if(scanner){if(torchOn)await setTorch(false);try{await scanner.stop()}catch(e){}try{scanner.clear()}catch(e){}scanner=null}torchAvailable=false;torchOn=false;updateTorchButton()}
async function start(){
  if(done||starting)return;
  starting=true;fallback.style.display='none';show(t('scanner.requesting'));
  try{
    if(typeof Html5Qrcode==='undefined')throw new Error(t('scanner.libraryError'));
    scanner=new Html5Qrcode('reader');
    await scanner.start({facingMode:'environment'},{fps:12,qrbox:(w,h)=>{const s=Math.floor(Math.min(w,h)*.72);return{width:s,height:s}},aspectRatio:1.333},async text=>{
      if(done)return;
      if(!validParkingUrl(text)){show(t('scanner.invalidQr'),true);return}
      done=true;navigator.vibrate?.(100);show(t('scanner.detected'));await stop();window.location.href=scanTarget(text);
    },()=>{});
    await initializeTorch();
    show(t('scanner.aiming'));
  }catch(e){
    await stop();
    show(t('scanner.cameraError'),true);
    fallback.style.display='block';
  }finally{starting=false}
}
torchButton.addEventListener('click',()=>setTorch(!torchOn));
fallback.addEventListener('click',start);
plateSearchButton.addEventListener('click',async()=>{if(done)return;done=true;await stop();window.location.href=plateSearchTarget()});
back.addEventListener('click',async()=>{done=true;await stop();if(returnUrl){window.location.href=returnUrl}else if(history.length>1){history.back()}else{window.location.href=new URL('../',location.href).href}});
window.addEventListener('pagehide',()=>{stop()});
async function publicState(){
  try{
    const cfg=window.SUPABASE_CONFIG;if(!cfg?.url||!cfg?.publishableKey)return null;
    const response=await fetch(`${cfg.url}/rest/v1/rpc/parking_public_state`,{method:'POST',headers:{apikey:cfg.publishableKey,authorization:`Bearer ${cfg.publishableKey}`,'content-type':'application/json'},body:'{}',cache:'no-store'});
    if(!response.ok)return null;return await response.json();
  }catch(_e){return null}
}
async function bootScanner(){
  renderScannerLanguage();
  const state=await publicState();
  const settings=state?.settings||{},logo=String(settings.LogoUrl||'').trim();
  if(settings.NombreOficial)document.title=`${t('scanner.title')} · ${settings.NombreOficial}`;
  if(logo){let icon=document.querySelector('link[rel="icon"]');if(!icon){icon=document.createElement('link');icon.rel='icon';document.head.appendChild(icon)}icon.href=logo}
  if(state?.maintenance?.enabled){
    done=true;show(state.maintenance.message||t('scanner.maintenance'),true);
    document.getElementById('reader').style.display='none';fallback.style.display='none';plateSearchButton.hidden=true;
    return;
  }
  setTimeout(start,150);
}
window.addEventListener('parking:languagechange',()=>{
  renderScannerLanguage();
  if(!done)show(t('scanner.aiming'));
});
window.addEventListener('load',bootScanner);
