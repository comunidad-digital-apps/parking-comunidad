function controlScannerUrl(){const returnUrl=WEB_APP_URL||location.href.split('?')[0];return EXTERNAL_SCANNER_URL+'?return='+encodeURIComponent(returnUrl)+'&lang='+encodeURIComponent(currentLanguage())}
async function control(token=''){
  if(token){
    $('#main').innerHTML=`<section class="hero"><h1>Control de acceso</h1><p>Comprobando el código escaneado.</p></section><div id="control-body"><section class="card loading-state"><div class="spinner"></div><h2>Comprobando QR…</h2><p class="muted">Validando vehículo y autorización de acceso.</p></section></div>`;
    await lookupQr(token);
    return;
  }
  const scannerUrl=controlScannerUrl();
  $('#main').innerHTML=`<section class="hero"><h1>Control de acceso</h1><p>Escanea, comprueba y registra en pocos segundos.</p></section><div id="control-body" class="grid"><a class="btn big" id="scan" href="${esc(scannerUrl)}" target="_top">▣ ESCANEAR QR</a><button class="big" id="plate">⌕ BUSCAR MATRÍCULA</button><button class="big secondary" id="open-inc">! INCIDENCIAS ABIERTAS</button><button class="big secondary" id="new-inc">＋ REGISTRAR INCIDENCIA</button></div>`;
  $('#plate').onclick=plateSearch;$('#open-inc').onclick=incidents;$('#new-inc').onclick=()=>{state.scanResult=null;incidentForm({source:'Manual',status:'Registro manual',manualEntry:true})};
  if(location.hash==='#control-plate-search'){history.replaceState(null,'',location.pathname+location.search);plateSearch()}
}
async function startScanner(){
  $('#control-body').innerHTML=`<div class="card wide"><div class="head"><h2>Escanear QR</h2><button class="secondary" id="cback">Volver</button></div><div id="qr-reader" style="width:100%;min-height:260px"></div><div id="qr-file-reader" class="hide"></div><div id="camera-error"><div class="spinner"></div></div><div class="actions" style="margin-top:1rem"><button class="secondary" id="retry-camera" type="button">Reintentar cámara</button><label class="btn secondary" for="qr-file">Leer desde una foto</label><input id="qr-file" type="file" accept="image/*" capture="environment" class="hide"><button class="secondary" id="manual-code" type="button">Introducir código</button></div></div>`;
  $('#cback').onclick=()=>control();$('#retry-camera').onclick=startScanner;$('#manual-code').onclick=manualQr;
  $('#qr-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;stopScanner();$('#camera-error').innerHTML='<div class="spinner"></div>';try{await ensureScanner();const fileReader=new Html5Qrcode('qr-file-reader');const text=await fileReader.scanFile(file,true);lookupQr(text)}catch(x){$('#camera-error').innerHTML=`<div class="message bad">${esc(x.message.includes('componente')?x.message:'No se pudo leer el QR de la imagen. Acércate más, evita reflejos y vuelve a intentarlo.')}</div>`}};
  try{
    await ensureScanner();state.scanner=new Html5Qrcode('qr-reader');
    await state.scanner.start({facingMode:'environment'},{fps:12,qrbox:(w,h)=>{const size=Math.floor(Math.min(w,h)*.72);return {width:size,height:size}},aspectRatio:1.333},text=>{const scanner=state.scanner;state.scanner=null;if(scanner)scanner.stop().catch(()=>{});navigator.vibrate?.(120);lookupQr(text)},()=>{});
    $('#camera-error').innerHTML='<div class="message">Apunta al QR y mantenlo dentro del recuadro.</div>';
  }catch(e){state.scanner=null;$('#camera-error').innerHTML=`<div class="message bad">No se pudo iniciar la cámara en directo. Revisa el permiso del navegador o usa “Leer desde una foto”.</div>`}
}
function manualQr(){const value=uiPrompt('Pega la URL del QR o escribe su token:');if(value&&value.trim())lookupQr(value.trim())}
async function lookupQr(value){try{const r=await call('scanQr',{token:value});resultCard(r)}catch(e){err(e)}}
function plateSearch(){$('#control-body').innerHTML=`<div class="card wide"><div class="head"><h2>Buscar matrícula</h2><button class="secondary" id="cback">Volver</button></div><form id="search-form" class="actions"><input class="search" name="plate" placeholder="1234 ABC" required><button>Buscar</button></form></div>`;$('#cback').onclick=()=>control();$('#search-form').onsubmit=async e=>{e.preventDefault();try{resultCard(await call('searchPlate',{plate:new FormData(e.target).get('plate')}))}catch(x){err(x)}}}



// 1.2.12 - resultado de Control centrado en la decisión operativa

// 1.2.13.14 ESTABLE - sincronizado con la implementación efectiva del bundle.
// 1.2.13.6 - Control: incidencias abiertas, seguimiento diario y contexto habitual/temporal

function controlOpenIncidentsMarkup(r){
  const rows=r.openIncidents||[];if(!rows.length)return '';
  return `<section class="control-open-incidents"><h3>Incidencias abiertas (${rows.length})</h3>${rows.map(x=>`<div class="control-open-incident"><div><b>${esc(x.Tipo)}</b>${x.Situacion?`<span class="subtle"> · ${esc(x.Situacion)}</span>`:''}${Number(x.linkedCount||0)>1?`<span class="subtle"> · Evento vinculado (${esc(x.linkedCount)})</span>`:''}</div><div class="subtle">Abierta ${esc(shortDateTime(x.FechaHora))} · Intentos ${esc(x.Intentos||1)} · Prioridad ${esc(x.Prioridad||'Normal')}</div><div class="actions"><button type="button" class="secondary control-view-incident" data-id="${esc(x.ID_Incidencia)}">Ver incidencia</button>${x.canFollowup?`<button type="button" class="control-follow-incident" data-id="${esc(x.ID_Incidencia)}">Registrar seguimiento</button>`:`<span class="subtle">${x.createdToday?'Creada hoy: seguimiento disponible mañana':x.followedToday?'Seguimiento de hoy ya registrado':''}</span>`}</div></div>`).join('')}</section>`;
}

function controlFollowupPlanText(plan){
  const ops=plan?.operations||[],lines=[];
  ops.forEach(op=>{
    const detail=[op.Tipo,op.Situacion].filter(Boolean).join(' · '),plate=op.Matricula?` · ${op.Matricula}`:'';
    if(op.action==='FOLLOWUP')lines.push(`• Seguimiento · ${op.ID_Incidencia} · ${detail}${plate}`);
    else if(op.action==='CREATE')lines.push(`• Nueva incidencia · ${detail}${plate}`);
    else if(op.action==='SKIP_TODAY')lines.push(`• Sin cambios · ${op.ID_Incidencia} · ya registrada/seguida hoy`);
    else if(op.action==='SKIP_RESOLVED')lines.push(`• Sin cambios · ${op.ID_Incidencia} · incidencia vinculada resuelta`);
  });
  const s=plan?.summary||{};
  return `Se registrará el evento de la siguiente forma:\n\n${lines.join('\n')}\n\nSeguimientos: ${s.followups||0} · Nuevas incidencias: ${s.created||0}${(s.skippedToday||s.skippedResolved)?` · Sin cambios: ${(s.skippedToday||0)+(s.skippedResolved||0)}`:''}\n\n¿Continuar?`;
}

function controlFollowupForm(r,incident){
  const host=$('#control-body'),v=r.vehicle||{},linked=incident.linkedOpenIncidents||[],plate=incident.MatriculaObservada||r.query||r.currentPlate||v.MatriculaHabitual||'';
  const linkedInfo=linked.length>1?`<div class="message wide"><b>Evento vinculado · ${esc(linked.length)} incidencias abiertas</b><br><span class="subtle">Al registrar el seguimiento se reevaluará el evento completo. Si la matrícula observada corresponde a otro vehículo, las incidencias existentes recibirán seguimiento y las patas nuevas se crearán como incidencias nuevas.</span><ul>${linked.map(x=>`<li>${esc(x.ID_Incidencia)} · ${esc(x.Tipo)}${x.Situacion?` · ${esc(x.Situacion)}`:''}${x.MatriculaInfraccion?` · ${esc(x.MatriculaInfraccion)}`:''}</li>`).join('')}</ul></div>`:'';
  document.body.classList.add('incident-entry-mode');
  host.innerHTML=`<form class="card form incident-create-form" id="control-followup-form"><h2 class="wide">Registrar seguimiento</h2><div class="message wide"><b>${esc(incident.Tipo)}</b>${incident.Situacion?` · ${esc(incident.Situacion)}`:''}<br><span class="subtle">Incidencia ${esc(incident.ID_Incidencia)} · intento actual ${esc(incident.Intentos||1)}</span></div>${linkedInfo}<div class="field"><label>Matrícula observada</label><input name="MatriculaObservada" value="${esc(plate)}" required></div><div class="field wide"><label>Observación (opcional)</label><textarea name="Observacion" placeholder="Describe lo observado en este nuevo intento..."></textarea></div><div class="field wide"><label>Fotos / evidencias * <span class="muted">(máx. 5)</span></label><div class="actions"><label class="btn secondary" for="follow-camera">Sacar foto</label><label class="btn secondary" for="follow-photo">Elegir de galería</label></div><input id="follow-camera" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Sacar foto"><input id="follow-photo" type="file" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Elegir de galería"><span class="subtle">Puedes sacar varias fotos seguidas. Se acumulan hasta 5 fotografías y puedes quitar cualquiera antes de registrar.</span><div id="follow-photo-status" class="subtle" role="status" aria-live="polite"></div><div id="follow-photo-preview" class="incident-photo-preview" style="display:flex;flex-wrap:wrap;gap:12px" aria-label="Fotos seleccionadas"></div></div><input type="hidden" name="Foto"><input type="hidden" name="FotosJson"><div class="wide actions"><button type="submit">REGISTRAR SEGUIMIENTO</button><button type="button" class="secondary" id="cancel-followup">Cancelar</button></div></form>`;
  $('#cancel-followup').onclick=()=>{document.body.classList.remove('incident-entry-mode');resultCard(r)};
  const followupPhotos=[];
  let followupPhotoUploading=false;
  const followupPhotoInputs=[$('#follow-camera'),$('#follow-photo')];
  const photoStatus=$('#follow-photo-status');
  const photoPreview=$('#follow-photo-preview');
  const submitButton=$('#control-followup-form button[type=submit]');
  const photoKey=file=>[file.name,file.size,file.lastModified].join(':');
  function refreshPhotos(){
    const urls=followupPhotos.map(photo=>photo.url);
    $('#control-followup-form [name=Foto]').value=urls[0]||'';
    $('#control-followup-form [name=FotosJson]').value=JSON.stringify(urls);
    photoPreview.innerHTML=followupPhotos.map((photo,index)=>`<div class="incident-photo-item" style="width:118px;max-width:100%;display:flex;flex-direction:column;gap:5px"><img src="${esc(photo.preview)}" alt="Foto ${index+1}" style="width:118px;height:96px;object-fit:cover;border-radius:6px"><button type="button" class="secondary compact followup-photo-remove" data-index="${index}" aria-label="Quitar foto ${index+1}">Quitar</button></div>`).join('');
    photoStatus.textContent=followupPhotoUploading?'Subiendo fotografías…':`${urls.length} de 5 fotografías listas para registrar.`;
    followupPhotoInputs.forEach(input=>{input.disabled=followupPhotoUploading||urls.length>=5});
  }
  photoPreview.addEventListener('click',event=>{
    const button=event.target.closest('.followup-photo-remove');
    if(!button||followupPhotoUploading)return;
    const index=Number(button.dataset.index);
    if(!Number.isInteger(index)||index<0||index>=followupPhotos.length)return;
    followupPhotos.splice(index,1);
    refreshPhotos();
  });
  async function addFollowupPhotos(event){
    const input=event.target;
    const selected=[...(input.files||[])];
    input.value=''; // Allow selecting/capturing the same filename again.
    if(!selected.length||followupPhotoUploading)return;
    const pending=selected.filter(file=>!followupPhotos.some(photo=>photo.key===photoKey(file)));
    if(!pending.length){toast('Las fotografías seleccionadas ya están añadidas.');return}
    if(followupPhotos.length+pending.length>5){toast('Puedes adjuntar un máximo de 5 fotografías.',true);return}
    if(pending.some(file=>file.size>12*1024*1024||!file.type.startsWith('image/'))){
      toast('Cada foto debe ser una imagen de 12 MB como máximo.',true);return;
    }
    followupPhotoUploading=true;
    busy(submitButton);
    refreshPhotos();
    try{
      for(const file of pending){
        const preview=await optimizedImageData(file);
        const result=await call('uploadPhoto',{dataUrl:preview});
        if(!result?.url)throw new Error('No se pudo guardar la fotografía.');
        followupPhotos.push({url:result.url,preview,key:photoKey(file)});
      }
    }catch(error){
      // Keep successful uploads already added if a later image fails.
      err(error);
    }finally{
      followupPhotoUploading=false;
      busy(submitButton,false);
      refreshPhotos();
    }
  }
  followupPhotoInputs.forEach(input=>input.onchange=addFollowupPhotos);
  refreshPhotos();
  $('#control-followup-form').onsubmit=async e=>{
    e.preventDefault();if(followupPhotoUploading){toast('Termina de subir las fotografías antes de registrar.',true);return}const b=e.submitter,data=Object.fromEntries(new FormData(e.target));try{data.Fotos=JSON.parse(data.FotosJson||'[]')}catch(_){data.Fotos=[]}if(!data.Fotos.length){toast('Debes adjuntar al menos una fotografía al seguimiento.',true);return}data.Foto=data.Fotos[0];
    const payload={anchorId:incident.ID_Incidencia,autoEvent:true,Observacion:data.Observacion,Foto:data.Foto,Fotos:data.Fotos,MatriculaObservada:data.MatriculaObservada,OrigenControl:incident.OrigenControl||r.source||'MATRICULA',EstadoOrigen:incident.EstadoOrigen||r.status||''};
    busy(b);try{
      const plan=await call('previewIncidentFollowup',payload);
      if(!plan.canSave){toast(plan.summary?.skippedToday?'Las incidencias vinculadas ya fueron registradas o seguidas hoy.':'No hay incidencias abiertas disponibles para seguimiento.',true);busy(b,false);return}
      if(!confirm(controlFollowupPlanText(plan))){busy(b,false);return}
      const out=await call('saveIncidentFollowup',payload),u=(out.updated||[]).length,c=(out.created||[]).length;
      toast(c?`Evento registrado: ${u} seguimiento${u===1?'':'s'} y ${c} incidencia${c===1?' nueva':'s nuevas'}.`:`Seguimiento registrado en ${u} incidencia${u===1?'':'s'} vinculada${u===1?'':'s'}.`);
      document.body.classList.remove('incident-entry-mode');
      if(r.source==='QR'&&r.vehicle?.QR_Token)lookupQr(r.vehicle.QR_Token);else if(data.MatriculaObservada)resultCard(await call('searchPlate',{plate:data.MatriculaObservada}));else control();
    }catch(x){toast(x.message,true);busy(b,false)}
  };
}

function resultCard(r){
  state.scanResult=r;const v=r.vehicle||{},h=r.housing||{},o=r.owner||{},good=r.status==='AUTORIZADO',query=r.query||'',temp=v.MatriculaTemporal&&v.Estado==='Activo'&&r.isTemporary,habitualNotCurrent=r.status==='MATRICULA HABITUAL NO VIGENTE'&&v.MatriculaTemporal,validPlate=temp?v.MatriculaTemporal:habitualNotCurrent?v.MatriculaTemporal:(r.currentPlate||query||v.MatriculaHabitual||''),title=good?'ACCESO AUTORIZADO':r.status;
  $('#control-body').innerHTML=`<article class="card result wide ${good?'':'bad'}"><h2 class="control-result-title">${esc(title)}</h2>${validPlate?`<div class="control-current-label">${habitualNotCurrent?'Matrícula válida actualmente':'Matrícula comprobada'}</div><div class="plate ${good||habitualNotCurrent?'control-valid-plate':''}">${esc(validPlate)}</div>`:''}${habitualNotCurrent?`<div class="message bad"><b>La matrícula habitual ${esc(v.MatriculaHabitual||query)} no está vigente para el acceso.</b><br>Temporal vigente: <b>${esc(v.MatriculaTemporal)}</b>${v.TemporalHasta?` hasta ${esc(dateEs(v.TemporalHasta))}`:''}.</div>`:''}${v.ID_Vehiculo?`<div class="details control-secondary-info"><div><small>Vivienda</small>${esc(housingShort(h))}</div><div><small>Slot</small>${esc(v.Tipo==='Moto'?'No aplica':v.Slot||'Sin slot')}</div><div><small>Tipo</small>${esc(v.Tipo==='Moto'?'Moto':'Vehículo')}</div><div><small>Estado</small>${esc(v.Estado||'—')}</div>${v.MatriculaHabitual?`<div><small>Matrícula habitual</small>${esc(v.MatriculaHabitual)}</div>`:''}${v.MatriculaTemporal?`<div><small>Matrícula temporal</small>${esc(v.MatriculaTemporal)}${v.TemporalHasta?`<span class="subtle ${temp||habitualNotCurrent?'temp-active':''}">Vigente hasta ${esc(dateEs(v.TemporalHasta))}</span>`:''}</div>`:''}${v.Marca||v.Modelo?`<div><small>Marca / modelo</small>${esc([v.Marca,v.Modelo].filter(Boolean).join(' '))}</div>`:''}<div><small>Propietario</small>${esc(o.Nombre||h.Responsable||'—')}</div>${v.Tipo==='Moto'?'':`<div><small>QR</small>${esc(v.QR_Estado||'—')}</div>`}${r.longStay?`<div><small>Permanencia autorizada</small>${esc(dateEs(r.longStay.FechaInicio))} → ${esc(dateEs(r.longStay.FechaFin))}</div>`:''}</div>`:''}${controlOpenIncidentsMarkup(r)}<div class="actions" style="justify-content:center;margin-top:1rem"><button id="incident-result">Registrar nueva incidencia</button></div><div class="control-result-quick-actions"><a class="btn secondary" id="scan-again" href="${esc(controlScannerUrl())}" target="_top">${esc(t('scanner.title'))}</a><button type="button" class="secondary" id="plate-again">${esc(t('scanner.searchPlate'))}</button></div></article>`;
  $('#plate-again').onclick=plateSearch;$('#incident-result').onclick=()=>incidentForm(Object.assign({},r,{query:query||validPlate}));
  document.querySelectorAll('.control-view-incident').forEach(b=>b.onclick=()=>incidents(b.dataset.id));
  document.querySelectorAll('.control-follow-incident').forEach(b=>b.onclick=()=>{const i=(r.openIncidents||[]).find(x=>x.ID_Incidencia===b.dataset.id);if(i)controlFollowupForm(r,i)});
}
