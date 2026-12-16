// Browser interaction smoke for five synthetic ADMIN mail previews.
// Uses the actual admin/mail-test.js UI with an in-memory Edge stub; no network.
const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const SOURCE=fs.readFileSync(path.join(process.cwd(),'assets/js/admin/mail-test.js'),'utf8');

async function mount(page,unsafe=false,failList=false){
  await page.setContent('<!doctype html><html lang="es"><body><main id="mount"></main></body></html>');
  await page.evaluate(async({source,unsafe,failList})=>{
    const ref='00000000-0000-4000-8000-000000000104';
    const app='https://floresderiviera.github.io/parking-comunidad/index.html';
    window.__calls=[];
    window.uiText=text=>text;
    window.esc=text=>String(text).replace(/[&<>"']/g,ch=>({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[ch]));
    window.busy=()=>{};
    window.call=async(action,payload={})=>{
      window.__calls.push({action,payload});
      if(action!=='adminMailTest')throw Error('Network operation not allowed');
      if(payload.command==='list'){
        if(failList)throw Error('Live queue unavailable');
        return {readOnly:true,candidates:[]};
      }
      if(payload.command!=='preview-synthetic')throw Error('SEND is forbidden in UI smoke');
      const scenario=payload.scenario;
      const isRequest=!scenario.startsWith('incident-');
      const created=scenario==='created'||scenario==='incident-created';
      const eventType=isRequest
        ?created?'request.created':'request.resolved'
        :created?'incident.created':'incident.closed';
      const alias={
        'incident.created':'incident-notification',
        'incident.closed':'incidencia-cerrada',
        'request.created':'parking-request-notice',
        'request.resolved':'solicitud-resuelta'
      }[eventType];
      const vars={
        REFERENCE:ref,
        ...(isRequest?{REQUEST_TYPE:'Alta de vehículo'}:{INCIDENT_TYPE:'QR no presentado'}),
        PLATE:'1234ABC',DWELLING:'Bloque 3, 2 A',
        CREATED_AT:'09/12/2026, 13:30',
        CASE_URL:app+'?'+(isRequest?'openRequest':'openIncident')+'='+ref
      };
      if(eventType==='request.resolved'){
        vars.RESOLVED_AT='10/12/2026, 10:00';
        vars.RESULT=scenario==='approved'?'Aprobada':'Rechazada';
      }
      if(eventType==='incident.closed'){
        vars.CLOSED_AT='10/12/2026, 10:00';
        vars.PDF_URL=vars.CASE_URL+'&viewPdf=1';
      }
      return {
        readOnly:true,synthetic:true,previewOnly:true,
        sendEnabled:unsafe,eligible:false,fingerprint:null,
        contractVersion:'mail-release-e1-v1',
        edgeCapabilities:{compactDwelling:true,requestPreview:true},
        dispatchId:'synthetic:'+scenario,eventType,
        plate:'1234ABC',dwellingLabel:'Bloque 3, 2 A',
        dwellingVerified:true,registrationAt:'2026-12-09T12:30:00Z',
        dwellingSource:isRequest?'request-original':'sealed',
        currentDwellingLabel:null,
        currentState:created?isRequest?'Pendiente':'Abierta'
          :isRequest?scenario==='approved'?'Aprobada':'Rechazada':'Cerrada',
        reason:isRequest?'Alta de vehículo':'QR no presentado',
        photoDataUrl:null,photoFilename:null,closedPdfReady:false,
        originalTo:'owner@example.invalid',originalCc:['admin@example.invalid'],
        testTo:null,template:{id:alias,variables:vars}
      };
    };
    eval(source+'\nwindow.__mountAdminMailTest=adminMailTestView;');
    await window.__mountAdminMailTest(document.getElementById('mount'));
  },{source:SOURCE,unsafe,failList});
}

test('five synthetic mail previews render from empty live queue with SEND disabled',async({page})=>{
  await mount(page);
  const select=page.locator('#mail-test-select');
  await expect(select.locator('option')).toHaveCount(6);
  for(const [scenario,alias,expected] of [
    ['created','parking-request-notice','Solicitud creada'],
    ['approved','solicitud-resuelta','Aprobada'],
    ['rejected','solicitud-resuelta','Rechazada'],
    ['incident-created','incident-notification','Creación'],
    ['incident-closed','incidencia-cerrada','Cierre']
  ]){
    await select.selectOption('synthetic:'+scenario);
    await page.locator('#mail-test-preview').click();
    const result=page.locator('#mail-test-result');
    await expect(result).toContainText('EJEMPLO SINTÉTICO');
    await expect(result).toContainText(alias);
    await expect(result).toContainText(expected);
    await expect(result).toContainText('1234ABC');
    await expect(result).toContainText('Bloque 3, 2 A');
    await expect(result).toContainText('09/12/2026, 13:30');
    await expect(result.locator('#mail-test-send')).toBeDisabled();
    await expect(result).toContainText('nunca se puede enviar');
    if(scenario==='incident-closed')await expect(result).toContainText('PDF oficial de cierre');
    if(scenario==='approved'||scenario==='rejected')
      await expect(result).toContainText('10/12/2026, 10:00');
  }
  const commands=await page.evaluate(()=>window.__calls.map(entry=>entry.payload.command));
  expect(commands).toEqual(['list',...Array(5).fill('preview-synthetic')]);
});
test('a forged synthetic reply advertising SEND is rejected before rendering send control',async({page})=>{
  await mount(page,true);
  await page.locator('#mail-test-select').selectOption('synthetic:created');
  await page.locator('#mail-test-preview').click();
  await expect(page.locator('#mail-test-result')).toContainText('La previsualización no pasó la validación.');
  await expect(page.locator('#mail-test-send')).toHaveCount(0);
  const commands=await page.evaluate(()=>window.__calls.map(x=>x.payload.command));
  expect(commands).toEqual(['list','preview-synthetic']);
});

test('synthetic previews stay available if the live dispatch list cannot be loaded',async({page})=>{
  await mount(page,false,true);
  await expect(page.locator('#mail-test-select option')).toHaveCount(6);
  await page.locator('#mail-test-select').selectOption('synthetic:approved');
  await page.locator('#mail-test-preview').click();
  await expect(page.locator('#mail-test-result')).toContainText('EJEMPLO SINTÉTICO');
  await expect(page.locator('#mail-test-result')).toContainText('Aprobada');
  await expect(page.locator('#mail-test-send')).toBeDisabled();
  const commands=await page.evaluate(()=>window.__calls.map(x=>x.payload.command));
  expect(commands).toEqual(['list','preview-synthetic']);
});
