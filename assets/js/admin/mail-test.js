// Review only declared template metadata; HTML design and CID rendering still
// require a separate visual inspection inside Resend or an authorized test.
function verifyResendPreflightContract(result){
  const events=['incident.created','incident.closed','request.created','request.resolved','weekly.report'];
  const list=result?.templates?.templates;
  if(result?.readOnly!==true||result?.preflightSendsNoMail!==true||
     result?.contractVersion!=='mail-release-e1-v1'||
     result?.edgeCapabilities?.compactDwelling!==true||
     result?.edgeCapabilities?.detailedTemplateDiff!==true||
     result?.edgeCapabilities?.requestPreview!==true||
     !Array.isArray(list)||list.length!==events.length)return false;
  return events.every(event=>list.filter(t=>
    t?.event===event&&typeof t.alias==='string'&&
    typeof t.published==='boolean'&&typeof t.variablesMatch==='boolean'&&
    typeof t.senderMatches==='boolean'&&Array.isArray(t.expectedVariables)&&
    Array.isArray(t.actualVariables)&&Array.isArray(t.missingVariables)&&
    Array.isArray(t.extraVariables)).length===1);
}
function formatResendPreflight(result){
  if(!verifyResendPreflightContract(result))
    throw new Error('Respuesta de Resend incompleta o no verificada como solo lectura.');
  const render=t=>{
    const ready=t.published&&t.variablesMatch&&t.senderMatches;
    const label=ready?'Correcta':'Revisar';
    const flags=[
      t.published?'Publicada':'Sin publicar',
      t.variablesMatch?'Variables correctas':'Variables incorrectas',
      t.senderMatches?'Remitente correcto':'Remitente incorrecto'
    ];
    const diff=[t.missingVariables?.length?'Faltan: '+t.missingVariables.join(', '):'',
      t.extraVariables?.length?'Sobran: '+t.extraVariables.join(', '):''].filter(Boolean).join(' · ');
    const htmlHash=typeof t.htmlSha256==='string'&&/^[a-f0-9]{64}$/.test(t.htmlSha256)
      ?'HTML SHA-256: '+t.htmlSha256:uiText('HTML SHA-256: no disponible');
    const unused=Array.isArray(t.unusedDeclaredVariables)&&t.unusedDeclaredVariables.length
      ?uiText('Variables declaradas sin uso:')+' '+t.unusedDeclaredVariables.join(', '):'';
    const draft=t.hasUnpublishedVersions===true
      ?uiText('Hay cambios en borrador no publicados'):'';

    return '<div class="diagnostic-row"><b>'+esc(t.alias)+'</b>'+
      '<small>'+esc(t.event)+' · '+esc(label)+' · '+esc(flags.join(' · '))+
      (diff?' · '+esc(diff):'')+' · '+esc(htmlHash)+
      (unused?' · '+esc(unused):'')+(draft?' · '+esc(draft):'')+
      (t.error?' · '+esc(t.error):'')+'</small></div>';
  };
  const gates=result.gates||{};
  const safe=gates.killSwitchDisabled===false&&
    gates.groupedEnabled===false&&gates.dryRun===true&&gates.testMailEnabled===false;
  const counts=result.counts||{};
  const gateDetails=[
    'OPERATIONAL_EMAILS_DISABLED='+String(gates.killSwitchDisabled===false),
    'PARKING_GROUPED_EMAIL_ENABLED='+String(gates.groupedEnabled===true),
    'PARKING_EMAIL_DRY_RUN='+String(gates.dryRun===true),
    'PARKING_TEST_MAIL_ENABLED='+String(gates.testMailEnabled===true)
  ].join(' · ');
  return '<p><b>Contrato Edge:</b> '+esc(result.contractVersion)+'</p>'+
    '<p><b>Plantillas Resend:</b> '+(result.templates.ready?'5/5 listas':'Requieren revisión')+'</p>'+
    result.templates.templates.map(render).join('')+
    '<p><b>Seguridad operativa:</b> '+(safe?'Envíos bloqueados según flags consultados':
      'Revisar flags: la configuración no coincide con el modo seguro')+'</p>'+
    '<p class="muted">'+esc(gateDetails)+'</p>'+
    '<p class="muted">Cola (solo lectura): '+esc(result.queueAvailable?
      String(Number(counts.pending||0))+' pendientes · '+
      String(Number(counts.held||0))+' retenidos':'No disponible')+'</p>'+
    '<p class="muted">Esto verifica publicación, variables, remitente y huella SHA-256 del HTML disponible. NO valida el diseño HTML frente al original, la fotografía CID, los enlaces finales ni autoriza enviar.</p>';
}
// Manual Resend test UX: ADMIN/Sistema only. Loading and preview are read-only.
// Sending is separately gated in the Edge; disabled until explicit approval.
// Guard against older Edge responses before exposing a preview or test-send action.
function verifyAdminEmailPreviewContract(result){
  const contracts={
    'incident.created':{id:'incident-notification',keys:['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL']},
    'incident.closed':{id:'incidencia-cerrada',keys:['REFERENCE','INCIDENT_TYPE','PLATE','DWELLING','CREATED_AT','CLOSED_AT','CASE_URL','PDF_URL']},
    'request.created':{id:'parking-request-notice',keys:['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','CASE_URL']},
    'request.resolved':{id:'solicitud-resuelta',keys:['REFERENCE','REQUEST_TYPE','PLATE','DWELLING','CREATED_AT','RESOLVED_AT','RESULT','CASE_URL']}
  };
  const c=contracts[result?.eventType],vars=result?.template?.variables;
  if(!c||result?.readOnly!==true||
     result?.contractVersion!=='mail-release-e1-v1'||
     result?.edgeCapabilities?.compactDwelling!==true||
     result?.edgeCapabilities?.requestPreview!==true||!vars)return false;
  const text=v=>typeof v==='string'&&v.trim().length>0;
  const clock=v=>text(v)&&/^\d{2}\/\d{2}\/\d{4},\s\d{2}:\d{2}$/.test(v);
  return result.template.id===c.id&&Object.keys(vars).length===c.keys.length&&c.keys.every(k=>text(vars[k]))&&
    text(result.plate)&&text(result.dwellingLabel)&&typeof result.dwellingVerified==='boolean'&&
    text(result.registrationAt)&&Number.isFinite(Date.parse(result.registrationAt))&&
    vars.PLATE===result.plate&&vars.DWELLING===result.dwellingLabel&&clock(vars.CREATED_AT)&&
    (result.eventType!=='incident.closed'||clock(vars.CLOSED_AT))&&
    (result.eventType!=='request.resolved'||(clock(vars.RESOLVED_AT)&&['Aprobada','Rechazada'].includes(vars.RESULT)));
}
async function adminMailTestView(panel){
  const copy={
    previewTitle:esc(uiText('Previsualización de correos operativos')),
    previewIntro:esc(uiText('Consulta eventos reales sin alterar su cola o utiliza ejemplos sintéticos de incidencias y solicitudes, sin escribir registros ni enviar correos.')),
    previewMessage:esc(uiText('Incidencias: la creación muestra foto y el cierre permite verificar el PDF. Solicitudes: se comprueban matrícula, vivienda, fechas y resultado. Los enlaces apuntan a la aplicación principal, NO a PRE.')),
    eventLabel:esc(uiText('Evento que quieres comprobar')),
    loadingEvents:esc(uiText('Cargando eventos…')),
    selectEvent:esc(uiText('Selecciona un evento…'))
  };
  panel.innerHTML=
    '<section class="card" id="mail-preflight-panel">'+
    '<div class="eyebrow">RESEND · COMPROBACIÓN SEGURA</div>'+
    '<h2>Plantillas publicadas (5 correos)</h2>'+
    '<p class="muted">Consulta en Resend publicación, remitente y variables sin enviar ni modificar la cola.</p>'+
    '<button type="button" class="secondary" id="mail-preflight-check">Comprobar plantillas sin enviar</button>'+
    '<div id="mail-preflight-result" aria-live="polite" class="system-legacy-note">Comprobación pendiente.</div>'+
    '</section>'+
    '<section class="card">'+
    '<div class="eyebrow">ROOT · PRUEBAS CONTROLADAS</div>'+
    '<h2>'+copy.previewTitle+'</h2>'+
    '<p class="muted">'+copy.previewIntro+'</p>'+
    '<div class="message">'+copy.previewMessage+'</div>'+
    '<div class="field"><label for="mail-test-select">'+copy.eventLabel+'</label>'+
    '<select id="mail-test-select"><option value="">'+copy.loadingEvents+'</option></select></div>'+
    '<div class="actions"><button type="button" class="secondary" id="mail-test-refresh">Actualizar selección</button>'+
    '<button type="button" id="mail-test-preview" disabled>Previsualizar sin enviar</button></div>'+
    '<div id="mail-test-result" aria-live="polite" class="system-legacy-note">La prueba todavía no se ha iniciado. No se envían correos al previsualizar.</div>'+
    '</section>';
  const checkButton=panel.querySelector('#mail-preflight-check');
  const checkResult=panel.querySelector('#mail-preflight-result');
  checkButton.onclick=async()=>{
    checkButton.disabled=true;
    checkResult.textContent='Comprobando metadatos publicados en Resend, sin enviar correos…';
    try{
      const data=await call('adminMailPreflight');
      checkResult.innerHTML=formatResendPreflight(data);
    }catch(error){
      checkResult.innerHTML='<div class="message bad">'+esc(error.message||String(error))+'</div>';
    }finally{checkButton.disabled=false}
  };
  const select=panel.querySelector('#mail-test-select');
  const box=panel.querySelector('#mail-test-result');
  const previewButton=panel.querySelector('#mail-test-preview');
  const refreshButton=panel.querySelector('#mail-test-refresh');
  let reviewed=null;
  const clear=()=>{reviewed=null;previewButton.disabled=!select.value;
    box.textContent=uiText('Selecciona un evento y pulsa «Previsualizar sin enviar».');};
  // Always offer offline examples, even if the live dispatch list cannot load.
  // The actual preview still requires the Edge to authorize the caller.
  const syntheticOptions=[
    ['synthetic:created','Ejemplo sintético · Solicitud creada'],
    ['synthetic:approved','Ejemplo sintético · Solicitud aprobada'],
    ['synthetic:rejected','Ejemplo sintético · Solicitud rechazada'],
    ['synthetic:incident-created','Ejemplo sintético · Incidencia creada'],
    ['synthetic:incident-closed','Ejemplo sintético · Incidencia cerrada']
  ].map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('');
  async function load(){
    previewButton.disabled=true;refreshButton.disabled=true;reviewed=null;
    select.innerHTML='<option value="">Cargando…</option>';
    box.textContent=uiText('Consultando eventos operativos en modo solo lectura…');
    try{
      const data=await call('adminMailTest',{command:'list'});
      if(!data?.readOnly)throw new Error('Respuesta no confirmada como solo lectura.');
      const rows=Array.isArray(data.candidates)?data.candidates:[];
      const optionsHtml=rows.map(item=>{
        const kinds={'incident.created':uiText('Creación'),'incident.closed':uiText('Cierre'),
          'request.created':uiText('Solicitud creada'),'request.resolved':uiText('Solicitud resuelta')};
        const entity=item.entityId||item.incidentId||item.requestId||'';
        const label=(kinds[item.eventType]||item.eventType)+' · '+String(item.date||'').slice(0,16)+' · '+
          (item.plate?String(item.plate)+' · ':'')+String(item.reason||'')+' · '+String(entity).slice(0,8);
        return '<option value="'+esc(item.dispatchId)+'">'+esc(label)+'</option>';
      }).join('');
      select.innerHTML='<option value="">'+copy.selectEvent+'</option>'+syntheticOptions+optionsHtml;
      box.textContent=rows.length
        ?'Encontrados '+rows.length+' eventos. Elegir uno NO libera notificaciones pendientes.'
        :'No hay eventos live disponibles. Puedes probar los cinco ejemplos sintéticos.';
    }catch(error){
      box.innerHTML='<div class="message bad">'+esc(error.message||String(error))+'</div>';
      select.innerHTML='<option value="">No se pudieron cargar las incidencias</option>'+syntheticOptions;
    }finally{refreshButton.disabled=false}
  }
  select.onchange=clear;
  refreshButton.onclick=load;
  previewButton.onclick=async()=>{
    if(!select.value)return;
    const synthetic=select.value.startsWith('synthetic:');
    previewButton.disabled=true;
    box.textContent='Preparando vista previa privada. No se enviará correo…';
    try{
      const result=synthetic
        ?await call('adminMailTest',{command:'preview-synthetic',
          scenario:select.value.slice('synthetic:'.length)})
        :await call('adminMailTest',{command:'preview',dispatchId:select.value});
      if(!result?.readOnly||result.dispatchId!==select.value||
        (synthetic
          ?result.synthetic!==true||result.previewOnly!==true||
            result.sendEnabled!==false||result.eligible!==false||result.fingerprint!==null
          :!result.fingerprint||result.synthetic===true))
        throw new Error('La previsualización no pasó la validación.');
      if(!verifyAdminEmailPreviewContract(result))
        throw new Error(uiText('Backend de correo desactualizado o contrato incompleto. La previsualización y el envío permanecen bloqueados.'));
      reviewed=synthetic?null:result;
      const vars=result.template.variables;
      const photoFileLabel=esc(result.photoFilename||uiText('Fotografía original'));
      const photo=typeof result.photoDataUrl==='string'&&
        /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(result.photoDataUrl)
        ?'<figure><img alt="Fotografía inicial de la incidencia" src="'+esc(result.photoDataUrl)+'" style="max-width:100%;max-height:360px;object-fit:contain"><figcaption>'+photoFileLabel+'</figcaption></figure>'
        :'<p class="muted">Sin imagen incrustada para este evento.</p>';
      const varsHtml=Object.entries(vars).map(([key,value])=>
        '<div class="diagnostic-row"><b>'+esc(key)+'</b><small>'+esc(String(value))+'</small></div>').join('');
      const eligible=!synthetic&&!!result.eligible,enabled=!synthetic&&!!result.sendEnabled;
      const sendNote=synthetic
        ?uiText('Ejemplo ficticio: nunca se puede enviar ni convertir en expediente real.')
        :result.previewOnly
        ?uiText('Solo previsualización: los correos de solicitudes no pueden enviarse desde esta entrega.')
        :uiText(enabled&&eligible?
          'Solo después de tu confirmación, sin modificar la cola real.':
          'Envío deshabilitado: requiere lista de eventos, autorización independiente y validación de enlaces.');
      const eventLabel=({'incident.created':uiText('Creación'),'incident.closed':uiText('Cierre'),
        'request.created':uiText('Solicitud creada'),'request.resolved':uiText('Solicitud resuelta')})[result.eventType]||result.eventType;
      const isRequest=result.eventType.startsWith('request.');
      const plateLabel=esc(uiText(isRequest?'Matrícula de la solicitud:':'Matrícula de la incidencia:'));
      const dwellingLabel=esc(uiText('Vivienda incluida en el correo:'));
      const originalReasonLabel=esc(uiText(isRequest?'Tipo de solicitud:':'Motivo registrado al ocurrir el hecho:'));
      const currentDwellingHeading=esc(uiText('Vivienda vinculada actualmente (referencia):'));
      const registrationLabel=esc(uiText('Fecha y hora de registro:'));
      const closingLabel=esc(uiText('Fecha y hora de cierre:'));
      const resolvedAtLabel=esc(uiText('Fecha y hora de resolución:'));
      const resultLabel=esc(uiText('Resultado:'));
      const currentDwelling=typeof result.currentDwellingLabel==='string'?
        result.currentDwellingLabel.trim():'';
      const historicalNote=esc(uiText(result.dwellingSource==='corroborated'
        ?'La vivienda está corroborada con el responsable original y la asociación actual; NO existe sello histórico inmutable. Puede haber cambios posteriores no registrados.'
        :result.dwellingSource==='current'
          ?'El correo muestra la vivienda asociada actualmente. No se ha verificado que esta asociación existiera en la fecha del hecho; la distinción se conserva en los datos y no se modifica el destinatario original.'
          :currentDwelling&&result.dwellingLabel==='No identificada'
            ?'Existe una vivienda vinculada actualmente, pero no se cumplen las condiciones para incluirla en el correo original. No se atribuye al propietario del hecho.'
            :'La matrícula procede del evento original; la vivienda solo se identifica con vinculación histórica verificada.'
      ));
      box.innerHTML='<div class="card" style="margin-top:1rem">'+
        '<h3>Vista previa: '+eventLabel+' (sin envío)</h3>'+ 
        (synthetic?'<div class="message">EJEMPLO SINTÉTICO — sin datos ni destinatarios reales. No existe un expediente en Supabase; las fotos y PDFs no son pruebas reales.</div>':'')+
        '<p><b>'+originalReasonLabel+'</b> '+esc(result.reason||'')+'</p>'+
        '<p><b>'+plateLabel+'</b> '+esc(result.plate||'No consta')+'</p>'+
        '<p><b>'+dwellingLabel+'</b> '+esc(result.dwellingLabel||'No identificada')+'</p>'+ 
        (currentDwelling?'<p><b>'+currentDwellingHeading+'</b> '+esc(currentDwelling)+'</p>':'')+
        '<p><b>'+registrationLabel+'</b> '+esc(vars.CREATED_AT||'—')+'</p>'+
        (result.eventType==='incident.closed'?
          '<p><b>'+closingLabel+'</b> '+esc(vars.CLOSED_AT||'—')+'</p>':'')+
        (result.eventType==='request.resolved'?
          '<p><b>'+resolvedAtLabel+'</b> '+esc(vars.RESOLVED_AT||'—')+'</p>'+
          '<p><b>'+resultLabel+'</b> '+esc(vars.RESULT||'—')+'</p>':'')+
        '<p><b>Estado actual:</b> '+esc(result.currentState||'')+'</p>'+(result.currentState==='Cerrada'&&result.reason==='Matrícula no registrada'?'<p class="muted">La matrícula figura como no registrada en el motivo original; el vehículo puede tener una vivienda vinculada actualmente. Esto no confirma su situación en la fecha del hecho ni habilita enviar una creación ya cerrada.</p>':'')+
        '<p><b>Destinatario original:</b> '+esc(result.originalTo||'—')+'</p>'+
        '<p><b>CC originales:</b> '+esc((result.originalCc||[]).join(', ')||'—')+'</p>'+
        '<p><b>Destino del posible correo de prueba:</b> '+esc(result.testTo||'—')+' (sin CC)</p>'+
        '<p><b>Plantilla:</b> '+esc(result.template?.id||'')+'</p>'+
        '<div class="incident-dossier-section">'+varsHtml+'</div>'+
        (result.eventType==='incident.created'?photo:
          result.eventType==='incident.closed'
            ?'<p><b>'+esc(uiText('PDF oficial de cierre:'))+'</b> '+esc(uiText(result.closedPdfReady?'Disponible':'No disponible o no verificado'))+'</p>'
            :'<p><b>'+esc(uiText('Adjuntos:'))+'</b> '+esc(uiText('No requiere adjunto.'))+'</p>')+
        '<p class="muted">'+esc(result.prodLinkWarning||'')+'</p>'+
        (isRequest?'':'<p class="muted">'+historicalNote+'</p>')+
        '<p class="muted">La vista previa utiliza las mismas variables y evidencia del envío; no confirma que la aplicación principal esté actualizada.</p>'+
        '<button type="button" class="secondary" id="mail-test-send" '+
        (eligible&&enabled&&!result.previewOnly?'':'disabled')+'>'+esc(uiText('Enviar UNA prueba al destinatario autorizado'))+'</button>'+
        '<p class="muted">'+esc(sendNote)+'</p>'+
        '<div id="mail-test-send-result" aria-live="polite"></div></div>';
      const send=box.querySelector('#mail-test-send');
      send.onclick=async()=>{
        if(!reviewed||reviewed.synthetic||!reviewed.sendEnabled||!reviewed.eligible||reviewed.dispatchId!==select.value)return;
        const to=reviewed.testTo;
        if(!confirm('Revisa el correo de prueba: '+to+' (sin CC), incidencia '+reviewed.dispatchId+
          '. Se enviará exactamente UN intento. ¿Continuar?'))return;
        const confirmation=prompt('Para confirmar escribe exactamente ENVIAR PRUEBA');
        if(confirmation!=='ENVIAR PRUEBA')return;
        busy(send,true);
        const sendResult=box.querySelector('#mail-test-send-result');
        try{
          const answer=await call('adminMailTest',{command:'send',
            dispatchId:reviewed.dispatchId,reviewedFingerprint:reviewed.fingerprint,
            confirmedRecipient:to,confirmation});
          if(!answer?.ok||answer.mailSentToOwner!==false||answer.queueUntouched!==true)
            throw new Error('No se pudo confirmar el aislamiento del envío.');
          sendResult.textContent='Resend aceptó el mensaje de prueba para '+to+
            '. La entrega en el buzón debe verificarse por separado.';
          send.disabled=true;
        }catch(error){
          sendResult.innerHTML='<div class="message bad">'+esc(error.message||String(error))+
            '</div><p class="muted">No reintentar: una respuesta incierta exige conciliación manual.</p>';
          send.disabled=true;
        }finally{busy(send,false);send.disabled=true}
      };
    }catch(error){reviewed=null;box.innerHTML='<div class="message bad">'+
      esc(error.message||String(error))+'</div>'}
    finally{previewButton.disabled=false}
  };
  await load();
}
