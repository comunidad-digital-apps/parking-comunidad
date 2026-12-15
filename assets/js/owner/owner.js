async function ownerData(force=false){
  if(!force&&state.cache.ownerHousing&&state.cache.ownerVehicles&&state.cache.ownerRequests&&state.cache.ownerIncidents)return {hs:state.cache.ownerHousing,vs:state.cache.ownerVehicles,reqs:state.cache.ownerRequests,incs:state.cache.ownerIncidents};
  const bundle=await call('ownerBundle');
  const hs=bundle.housing||[],vs=bundle.vehicles||[],reqs=bundle.requests||[],incs=bundle.incidents||[];
  state.cache.ownerHousing=hs;state.cache.ownerVehicles=vs;state.cache.ownerRequests=reqs;state.cache.ownerIncidents=incs;
  return {hs,vs,reqs,incs}
}
function ownerHousingMap(hs){const out={};(hs||[]).forEach(h=>out[h.ID_Vivienda]=h);return out}
function ownerHousingCard(h,vs){const own=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda),slots=own.filter(v=>v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))).length,motos=own.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto').length,canAdd=h.Estado==='Activa';return `<div class="owner-list-row"><div class="owner-list-main"><div class="owner-list-title">${esc(housingShort(h))}</div><div class="owner-list-meta"><span>${esc(h.Estado)}</span><span>${slots}/2 slots ocupados</span><span>${Math.max(0,2-slots)} libres</span><span>${own.length} vehículos</span><span>${motos} motos activas</span></div></div><div class="actions"><button class="secondary owner-housing-vehicles" data-id="${esc(h.ID_Vivienda)}">Ver vehículos</button>${canAdd?`<button class="owner-housing-add" data-id="${esc(h.ID_Vivienda)}">＋ Añadir vehículo</button>`:''}</div></div>`}
function ownerVehicle(v,i,h){const temporary=temporaryActive(v),pending=(state.cache.ownerRequests||[]).filter(r=>r.ID_Vehiculo===v.ID_Vehiculo&&r.Estado==='Abierta'),hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),hasQr=['Activo','Desasignado'].includes(v.Estado)&&v.QR_Estado==='Activo'&&!!v.QR_Token,canRenew=hasSlot&&v.Estado==='Activo'&&v.QR_Estado==='Revocado';return `<div class="owner-list-row"><div class="owner-list-main"><div class="owner-list-title"><span class="owner-plate">${esc(temporary?v.MatriculaTemporal:v.MatriculaHabitual)}</span><span class="status ${v.Estado==='Activo'?'':'bad'}">${esc(v.Estado)}</span></div><div class="owner-list-meta"><span>${esc(v.Tipo)}</span><span>${hasSlot?'Slot '+esc(v.Slot):(v.Tipo==='Moto'?'Sin slot (moto)':'Sin slot')}</span>${hasSlot?`<span>QR ${esc(v.QR_Estado||'—')}</span>`:''}${v.Marca||v.Modelo?`<span>${esc([v.Marca,v.Modelo].filter(Boolean).join(' '))}</span>`:''}</div>${temporary?`<div class="subtle">Temporal vigente hasta ${esc(dateEs(v.TemporalHasta))} · habitual ${esc(v.MatriculaHabitual)}</div>`:''}${pending.length?`<div class="subtle">Solicitud abierta: ${esc(pending.map(x=>requestTypeLabel(x.Tipo)).join(', '))}</div>`:''}</div><div class="actions owner-row-actions"><button class="secondary owner-edit" data-i="${i}">Editar</button>${v.Estado==='Activo'? `<button class="secondary owner-periods" data-i="${i}">Temporales</button>` : ''}${hasQr?`<button class="secondary owner-qr" data-i="${i}">QR</button>`:''}${v.Tipo!=='Moto'&&['Activo','Desasignado'].includes(v.Estado)?`<button class="secondary owner-slot" data-i="${i}">${hasSlot?'Cambiar slot':'Asignar slot'}</button>${hasSlot?`<button class="secondary owner-release-slot" data-i="${i}">Liberar slot</button>`:''}${v.Estado==='Activo'?`<button class="secondary owner-replace" data-i="${i}">Reemplazar</button>`:''}`:''}${v.Estado==='Activo'?`<button class="secondary owner-longstay" data-i="${i}">Avisar permanencia</button>${canRenew?`<button class="secondary owner-renew" data-i="${i}">Solicitar renovación QR</button>`:''}<button class="danger owner-low" data-i="${i}">Dar de baja</button>`:['Suspendido','Baja'].includes(v.Estado)?`<button class="secondary owner-reactivate" data-i="${i}">Solicitar activación</button>`:''}</div></div>`}
async function ownerQr(v){if(v.Tipo==='Moto'){toast('Las motos se controlan por matrícula y no utilizan QR.',true);return}const available=['Activo','Desasignado'].includes(v.Estado)&&v.QR_Estado==='Activo'&&!!v.QR_Token;$('#main').innerHTML=`<div class="head"><h1>QR de mi vehículo</h1><button class="secondary" id="owner-qr-back">Volver</button></div><div class="grid qr-print-layout" data-print-plate="${esc(v.MatriculaHabitual||'—')}"><div class="card result ${available?'':'bad'}"><span class="status ${available?'':'bad'}">${esc(v.Estado)} · QR ${esc(v.QR_Estado)}</span>${qrVehicleIdentityHtml(v)}<div class="details" style="margin-top:.8rem"><div><small>Estado vehículo</small>${esc(v.Estado)}</div><div><small>Slot</small>${esc(v.Slot||'Liberado')}</div></div></div><div class="card" style="text-align:center"><h2>Código QR</h2>${available?`<div id="owner-qr-code" style="display:inline-block"></div><p class="muted">Este QR identifica al vehículo; solo autoriza estacionar si está Activo con plaza asignada.</p><div class="actions" style="justify-content:center;margin-top:1rem"><button class="secondary" id="owner-qr-print">Imprimir</button></div>`:`<div class="message bad">Este QR no está disponible.</div>`}</div></div>`;$('#owner-qr-back').onclick=ownerVehicles;if(!available)return;$('#owner-qr-print').onclick=async()=>{
  const img=$('#owner-qr-code img');
  try{
    if(img&&!img.complete){
      await new Promise((resolve,reject)=>{
        img.addEventListener('load',resolve,{once:true});
        img.addEventListener('error',reject,{once:true});
      });
    }
    if(img?.decode){
      try{await img.decode()}catch(_){}
    }
  }finally{
    window.print();
  }
};try{const size=qrSize();const url=await qrPngDataUrl(v.QR_Token);$('#owner-qr-code').innerHTML=`<img src="${url}" alt="QR" style="width:${size}px;height:${size}px;max-width:100%">`}catch(e){$('#owner-qr-code').innerHTML=`<div class="message bad">${esc(e.message)}</div>`}}
function ownerEditor(v){const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-form"><h2 class="wide">Editar vehículo</h2>${[['MatriculaHabitual','Matrícula habitual','text'],['Marca','Marca','text'],['Modelo','Modelo','text']].map(f=>field(f,v)).join('')}<div class="field"><label>Tipo</label><input value="${esc(v.Tipo||'—')}" disabled></div><input type="hidden" name="Tipo" value="${esc(v.Tipo)}"><input type="hidden" name="Estado" value="${esc(v.Estado)}"><input type="hidden" name="Slot" value="${esc(v.Tipo==='Moto'?'':v.Slot)}"><div class="message wide">Los períodos de matrícula temporal se gestionan desde <b>Temporales</b>. Para cambiar entre moto y vehículo con slot, contacta con administración.</div><div class="wide actions"><button>Guardar</button><button type="button" class="secondary" id="owner-cancel">Cancelar</button></div></form>`;$('#owner-cancel').onclick=()=>host.innerHTML='';$('#owner-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));data.ID_Vehiculo=v.ID_Vehiculo;data.ModoPropietario='1';try{await call('saveVehicle',data);toast('Vehículo actualizado.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}
function ownerAddVehicle(preselectedHousing=''){
  const host=$('#owner-editor')||$('#main'),hs=(state.cache.ownerHousing||[]).filter(h=>h.Estado==='Activa');if(!hs.length){toast('No hay viviendas activas disponibles.',true);return}
  const selected=hs.some(h=>h.ID_Vivienda===preselectedHousing)?preselectedHousing:hs[0].ID_Vivienda,housingOptions=hs.map(h=>`<option value="${esc(h.ID_Vivienda)}" ${h.ID_Vivienda===selected?'selected':''}>${esc(housingShort(h))}</option>`).join('');
  host.innerHTML=`<form class="card form" id="owner-add-form"><h2 class="wide">Añadir vehículo</h2><div class="message wide"><b>El slot se asigna automáticamente.</b> Se utilizará el primer slot libre de la vivienda. Si los dos están ocupados, el vehículo quedará Desasignado. Las motos no ocupan slot.</div><div class="field wide"><label>Vivienda</label><select name="ID_Vivienda" id="owner-add-housing" required>${housingOptions}</select></div><div class="field"><label>Tipo</label><select name="Tipo" id="owner-add-type">${['Particular','Empresa','Alquiler','Moto','Otro'].map(x=>`<option>${x}</option>`).join('')}</select></div>${[['MatriculaHabitual','Matrícula habitual','text'],['Marca','Marca','text'],['Modelo','Modelo','text']].map(f=>field(f,{})).join('')}<div class="wide" id="owner-slot-preview"></div><div class="wide actions"><button>Crear vehículo</button><button type="button" class="secondary" id="owner-add-cancel">Cancelar</button></div></form>`;
  const refresh=()=>{const hid=$('#owner-add-housing').value,type=$('#owner-add-type').value,vs=state.cache.ownerVehicles||[],used=vs.filter(v=>v.ID_Vivienda===hid&&v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))).map(v=>String(v.Slot)),free=['1','2'].filter(x=>!used.includes(x)),preview=$('#owner-slot-preview');if(type==='Moto')preview.innerHTML='<div class="message">La moto quedará Activa y no ocupará slot.</div>';else if(free.length)preview.innerHTML=`<div class="message">Se asignará automáticamente el <b>Slot ${esc(free[0])}</b>.</div>`;else preview.innerHTML='<div class="message">Los dos slots están ocupados: el vehículo quedará <b>Desasignado</b>.</div>'};
  $('#owner-add-housing').onchange=refresh;$('#owner-add-type').onchange=refresh;refresh();$('#owner-add-cancel').onclick=()=>ownerVehicles();$('#owner-add-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));data.ModoPropietario='1';try{const out=await call('saveVehicle',data);toast(out.Tipo==='Moto'?'Moto registrada.':out.Slot?`Vehículo creado y asignado automáticamente al Slot ${out.Slot}.`:'Vehículo registrado sin slot disponible.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})
}

async function ownerGiveLow(v){const question=currentLanguage()==='en'
  ?`Deactivate ${v.MatriculaHabitual}? Its slot will be released where applicable and the vehicle will no longer have an assigned QR.`
  :`¿Dar de baja ${v.MatriculaHabitual}? Se liberará el slot si corresponde y el QR anterior quedará revocado permanentemente.`;
if(!confirm(question))return;try{await call('saveVehicle',{ID_Vehiculo:v.ID_Vehiculo,MatriculaHabitual:v.MatriculaHabitual,Marca:v.Marca,Modelo:v.Modelo,Tipo:v.Tipo,Estado:'Baja',ModoPropietario:'1'});toast('Vehículo dado de baja.');await ownerData(true);ownerVehicles()}catch(e){err(e)}}
async function ownerRequest(v,type){const existing=(state.cache.ownerRequests||[]).some(r=>r.ID_Vehiculo===v.ID_Vehiculo&&r.Tipo===type&&r.Estado==='Abierta');if(existing){toast('Ya existe una solicitud abierta de este tipo.',true);return}if(type==='REACTIVACION_VEHICULO'&&!['Suspendido','Baja'].includes(v.Estado)){toast('Este vehículo no está en un estado que permita solicitar activación.',true);return}if(type==='RENOVACION_QR'&&(v.Tipo==='Moto'||v.Estado!=='Activo'||!['1','2'].includes(String(v.Slot||''))||v.QR_Estado!=='Revocado')){toast(v.Tipo==='Moto'?'Las motos no utilizan QR.':!v.Slot?'El vehículo no tiene slot asignado.':'Solo se puede solicitar renovación cuando el QR está revocado.',true);return}const titulo=type==='REACTIVACION_VEHICULO'?'Solicitar activación':'Solicitar renovación QR',detalle=type==='REACTIVACION_VEHICULO'?(v.Tipo==='Moto'?'Al aprobar, la moto quedará Activa.':'Al aprobar, el vehículo recibirá un QR nuevo y quedará Desasignado hasta tener slot.'):'Al aprobar, el QR revocado será reemplazado por uno nuevo.';if(!confirm(`${titulo} para ${v.MatriculaHabitual}?\n\n${detalle}`))return;const motivo=prompt(type==='REACTIVACION_VEHICULO'?'Motivo de la activación (opcional):':'Motivo de la renovación QR (opcional):','');if(motivo===null)return;if(!motivo.trim()){toast('Indica el motivo de la solicitud.',true);return}try{await call('createRequest',{ID_Vehiculo:v.ID_Vehiculo,Tipo:type,Motivo:motivo});toast(type==='REACTIVACION_VEHICULO'?'Solicitud de activación registrada.':'Solicitud de renovación QR registrada.');await ownerData(true);ownerVehicles()}catch(e){err(e)}}

function ownerAssignSlot(v,allVehicles){if(v.Tipo==='Moto'||!['Activo','Desasignado'].includes(v.Estado)){toast('Este vehículo no puede ocupar un slot.',true);return}const same=(allVehicles||[]).filter(x=>x.ID_Vivienda===v.ID_Vivienda&&x.ID_Vehiculo!==v.ID_Vehiculo&&x.Estado==='Activo'&&x.Tipo!=='Moto'),bySlot={};same.forEach(x=>{if(['1','2'].includes(String(x.Slot||'')))bySlot[String(x.Slot)]=x});const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-slot-form"><h2 class="wide">${v.Slot?'Cambiar':'Asignar'} slot · ${esc(v.MatriculaHabitual)}</h2><div class="field wide"><label>Selecciona slot</label><select name="Slot" id="owner-slot-select"><option value="1" ${String(v.Slot)==='1'?'selected':''}>Slot 1${bySlot['1']?' · actualmente '+esc(bySlot['1'].MatriculaHabitual):' · libre'}</option><option value="2" ${String(v.Slot)==='2'?'selected':''}>Slot 2${bySlot['2']?' · actualmente '+esc(bySlot['2'].MatriculaHabitual):' · libre'}</option></select></div><div class="message wide" id="owner-slot-info"></div><div class="wide actions"><button>Confirmar asignación</button><button type="button" class="secondary" id="owner-slot-cancel">Cancelar</button></div></form>`;const select=$('#owner-slot-select'),info=$('#owner-slot-info');const refresh=()=>{const occ=bySlot[select.value];info.innerHTML=occ?`El Slot ${esc(select.value)} está asignado a <b>${esc(occ.MatriculaHabitual)}</b>. Al confirmar, ese vehículo quedará Desasignado y ${esc(v.MatriculaHabitual)} pasará a ocupar el slot con su propia credencial.`:`El Slot ${esc(select.value)} está libre. Se asociará a ${esc(v.MatriculaHabitual)}${v.Estado==='Desasignado'?' y conservará su QR original':''}.`};select.onchange=refresh;refresh();$('#owner-slot-cancel').onclick=()=>host.innerHTML='';$('#owner-slot-form').onsubmit=async e=>{e.preventDefault();const slot=select.value,occ=bySlot[slot];if(occ&&!confirm(`El Slot ${slot} está asignado a ${occ.MatriculaHabitual}.\n\n¿Liberarlo y asignarlo a ${v.MatriculaHabitual}?\n\nEl vehículo anterior quedará Desasignado y no se transferirá su QR.`))return;const b=e.submitter;busy(b);try{const fresh=await ownerData(true);const current=fresh.vs.find(x=>x.ID_Vehiculo===v.ID_Vehiculo);const actual=fresh.vs.find(x=>x.ID_Vivienda===v.ID_Vivienda&&x.ID_Vehiculo!==v.ID_Vehiculo&&x.Estado==='Activo'&&String(x.Slot||'')===String(slot));if(!current||current.Estado!==v.Estado||String(current.Slot||'')!==String(v.Slot||'')||(actual?.ID_Vehiculo||null)!==(occ?.ID_Vehiculo||null)){toast(t('ownerSwap.changed'),true);busy(b,false);ownerVehicles();return}const out=await call('assignVehicleSlot',{ID_Vehiculo:v.ID_Vehiculo,Slot:slot,confirmReplace:!!occ});toast(out.message||'Slot actualizado.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}

async function ownerReleaseSlot(v){if(!v.Slot)return;if(!confirm(`¿Liberar el Slot ${v.Slot} de ${v.MatriculaHabitual}?\n\nEl vehículo quedará en reserva y conservará su QR, sin autorización de estacionamiento.`))return;try{await call('releaseVehicleSlot',{ID_Vehiculo:v.ID_Vehiculo});toast('Slot liberado.');await ownerData(true);ownerVehicles()}catch(e){err(e)}}

function ownerReplaceVehicle(v){const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-replace-form"><h2 class="wide">Reemplazar vehículo · ${esc(v.MatriculaHabitual)}</h2><div class="message wide">El vehículo anterior quedará de baja con QR revocado. ${v.Slot?`El nuevo ocupará el Slot ${esc(v.Slot)} con su propio QR nuevo.`:'El nuevo quedará registrado sin slot, con su propio QR nuevo.'}</div><div class="field"><label>Matrícula nueva</label><input name="MatriculaHabitual" required></div><div class="field"><label>Tipo</label><select name="Tipo">${['Particular','Empresa','Alquiler','Moto','Otro'].map(x=>`<option ${x===v.Tipo?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Marca <span class="muted">(opcional)</span></label><input name="Marca"></div><div class="field"><label>Modelo <span class="muted">(opcional)</span></label><input name="Modelo"></div><div class="wide actions"><button>Reemplazar vehículo</button><button type="button" class="secondary" id="owner-replace-cancel">Cancelar</button></div></form>`;$('#owner-replace-cancel').onclick=()=>host.innerHTML='';$('#owner-replace-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(!confirm(`¿Confirmar el reemplazo de ${v.MatriculaHabitual} por ${data.MatriculaHabitual}?`))return;const b=e.submitter;busy(b);try{await call('replaceVehicle',Object.assign(data,{ID_Vehiculo:v.ID_Vehiculo}));toast('Vehículo reemplazado.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}
function ownerLongStayRequest(v){const existing=(state.cache.ownerRequests||[]).some(r=>r.ID_Vehiculo===v.ID_Vehiculo&&r.Tipo==='PERMANENCIA_PROLONGADA'&&r.Estado==='Abierta');if(existing){toast('Ya existe una solicitud de permanencia abierta para este vehículo.',true);return}const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-longstay-form"><h2 class="wide">Solicitar permanencia prolongada · ${esc(v.MatriculaHabitual)}</h2><div class="message wide">La solicitud debe ser aprobada por administración. Una vez aprobada, Control verá que la permanencia está autorizada durante el período indicado.</div><div class="field"><label>Fecha inicio</label><input type="date" name="FechaInicio" required></div><div class="field"><label>Fecha fin prevista</label><input type="date" name="FechaFin" required></div><div class="field"><label>Motivo de permanencia</label><select name="MotivoTipo" id="owner-longstay-type" required><option value="">Seleccionar…</option><option>Viaje prolongado</option><option>Vehículo inmovilizado</option><option>Otro</option></select></div><div class="field wide"><label id="owner-longstay-detail-label">Detalle del motivo <span class="muted">(opcional)</span></label><textarea name="MotivoDetalle" id="owner-longstay-detail" placeholder="Podés agregar un detalle si lo considerás necesario."></textarea></div><div class="wide actions"><button>Enviar solicitud</button><button type="button" class="secondary" id="owner-longstay-cancel">Cancelar</button></div></form>`;const type=$('#owner-longstay-type'),detail=$('#owner-longstay-detail'),label=$('#owner-longstay-detail-label');const refresh=()=>{const required=type.value==='Otro';detail.required=required;label.innerHTML=required?'Detalle del motivo <b>(obligatorio)</b>':'Detalle del motivo <span class="muted">(opcional)</span>';detail.placeholder=required?'Indica el motivo de la permanencia.':'Podés agregar un detalle si lo considerás necesario.'};type.onchange=refresh;refresh();$('#owner-longstay-cancel').onclick=()=>host.innerHTML='';$('#owner-longstay-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),motivoTipo=(data.MotivoTipo||'').trim(),motivoDetalle=(data.MotivoDetalle||'').trim();if(motivoTipo==='Otro'&&!motivoDetalle){toast('Para Otro tenés que indicar el detalle del motivo.',true);detail.focus();return}data.Motivo=`${motivoTipo}${motivoDetalle?' · '+motivoDetalle:''}`;delete data.MotivoTipo;delete data.MotivoDetalle;if(data.FechaFin<data.FechaInicio){toast('La fecha fin no puede ser anterior a la fecha inicio.',true);return}const b=e.submitter;busy(b);try{await call('createRequest',Object.assign(data,{ID_Vehiculo:v.ID_Vehiculo,Tipo:'PERMANENCIA_PROLONGADA'}));toast('Solicitud de permanencia enviada a administración.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}
function profile(){
  $('#main').innerHTML=`<form class="card form" id="profile-form"><h1 class="wide">Mis datos</h1><div class="field"><label>Email</label><input value="${esc(state.user.Email)}" disabled></div><div class="field"><label>Nombre</label><input name="Nombre" value="${esc(state.user.Nombre)}" required></div><div class="wide"><button>Guardar cambios</button></div></form><form class="card form" id="change-password-form" style="margin-top:1rem"><h2 class="wide">Cambiar contraseña</h2><div class="field"><label>Contraseña actual</label><input name="currentPassword" type="password" autocomplete="current-password" required></div><div class="field"><label>Nueva contraseña</label><input name="newPassword" type="password" minlength="8" autocomplete="new-password" required></div><div class="wide"><span class="muted" style="font-size:.8rem">Mínimo 8 caracteres, con una letra y un número.</span></div><div class="wide"><button>Cambiar contraseña</button></div></form>`;
  $('#profile-form').onsubmit=async e=>{e.preventDefault();try{state.user=await call('updateProfile',Object.fromEntries(new FormData(e.target)));toast('Datos actualizados.');shell();go('profile')}catch(x){err(x)}};
  $('#change-password-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);try{await call('changePassword',Object.fromEntries(new FormData(e.target)));e.target.reset();toast('Contraseña actualizada.')}catch(x){toast(x.message,true)}finally{busy(b,false)}}
}

// 1.2.11.2 UX overrides
function bindOwnerVehicleActions(vs){document.querySelectorAll('.owner-add').forEach(b=>b.onclick=()=>ownerAddVehicle(b.dataset.id));document.querySelectorAll('.owner-edit').forEach(b=>b.onclick=()=>ownerEditor(vs[b.dataset.i]));document.querySelectorAll('.owner-qr').forEach(b=>b.onclick=()=>ownerQr(vs[b.dataset.i]));document.querySelectorAll('.owner-periods').forEach(b=>b.onclick=()=>temporaryPeriodsPanel(vs[b.dataset.i],ownerVehicles));document.querySelectorAll('.owner-low').forEach(b=>b.onclick=()=>ownerGiveLow(vs[b.dataset.i]));document.querySelectorAll('.owner-reactivate').forEach(b=>b.onclick=()=>ownerRequest(vs[b.dataset.i],'REACTIVACION_VEHICULO'));document.querySelectorAll('.owner-renew').forEach(b=>b.onclick=()=>ownerRequest(vs[b.dataset.i],'RENOVACION_QR'));document.querySelectorAll('.owner-longstay').forEach(b=>b.onclick=()=>ownerLongStayRequest(vs[b.dataset.i]));document.querySelectorAll('.owner-slot').forEach(b=>b.onclick=()=>ownerAssignSlot(vs[b.dataset.i],vs));document.querySelectorAll('.owner-release-slot').forEach(b=>b.onclick=()=>ownerReleaseSlot(vs[b.dataset.i]));document.querySelectorAll('.owner-replace').forEach(b=>b.onclick=()=>ownerReplaceVehicle(vs[b.dataset.i]))}



// 1.2.11.4 - UX propietario alineada con ADMIN
async function ownerHousing(){try{const {hs,vs}=await ownerData();hs.sort((a,b)=>naturalSort(housingShort(a),housingShort(b)));const rows=hs.map(h=>{const cars=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda&&v.Tipo!=='Moto'),motos=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda&&v.Tipo==='Moto'),slots=cars.filter(v=>v.Estado==='Activo'&&['1','2'].includes(String(v.Slot||''))).length;return {h,cars,motos,slots}});$('#main').innerHTML=`<div class="head"><h1>Mis viviendas</h1></div><div class="filterbar"><div class="field filter-search"><label>Buscar</label><input id="oh-search" class="search" placeholder="Buscar vivienda..."></div><span class="count" id="oh-count"></span></div><div class="tablebox compact-table owner-admin-like"><table class="table responsive-data-table"><thead><tr><th>Vivienda</th><th>Estado</th><th>Slots</th><th>Vehículos</th><th>Motos</th><th>Acciones</th></tr></thead><tbody id="oh-body"></tbody></table></div>`;const render=()=>{const q=$('#oh-search').value.trim().toLowerCase(),shown=rows.filter(x=>housingShort(x.h).toLowerCase().includes(q));$('#oh-count').textContent=`Mostrando ${shown.length} de ${rows.length}`;$('#oh-body').innerHTML=shown.map(x=>`<tr><td data-label="Vivienda"><b>${esc(housingShort(x.h))}</b></td><td data-label="Estado">${esc(x.h.Estado||'Activa')}</td><td data-label="Slots">${x.slots}/2 ocupados · ${Math.max(0,2-x.slots)} libres</td><td data-label="Vehículos">${x.cars.length}</td><td data-label="Motos">${x.motos.length}</td><td data-label="Acciones">${actionMenuHtml(`<button class="secondary owner-housing-vehicles" data-id="${esc(x.h.ID_Vivienda)}">Ver vehículos</button>${x.h.Estado==='Activa'?`<button class="secondary owner-housing-add" data-id="${esc(x.h.ID_Vivienda)}">Añadir vehículo</button>`:''}`)}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">No tienes viviendas asignadas.</td></tr>';document.querySelectorAll('.owner-housing-vehicles').forEach(b=>b.onclick=()=>{state.cache.ownerHousingFilter=b.dataset.id;go('ownerVehicles')});document.querySelectorAll('.owner-housing-add').forEach(b=>b.onclick=()=>ownerAddVehicle(b.dataset.id))};$('#oh-search').oninput=render;render()}catch(e){err(e)}}



// 1.2.12 - navegación contextual, agrupación estable y detalle/resolución separados

function ownerVehicleActionBindings(vs){bindOwnerVehicleActions(vs);document.querySelectorAll('.owner-req-link').forEach(b=>b.onclick=()=>{state.cache.ownerNavPreset={view:'ownerRequests',filter:'pending',plate:b.dataset.plate};go('ownerRequests')});document.querySelectorAll('.owner-inc-link').forEach(b=>b.onclick=()=>{state.cache.ownerNavPreset={view:'ownerIncidents',filter:'open',plate:b.dataset.plate};go('ownerIncidents')})}
async function ownerVehicles(){try{const {hs,vs,reqs,incs}=await ownerData(),hm=Object.fromEntries(hs.map(h=>[h.ID_Vivienda,h])),ui=viewUiState('ownerVehiclesTable'),preset=state.cache.ownerNavPreset?.view==='ownerVehicles'?state.cache.ownerNavPreset:null;delete state.cache.ownerNavPreset;const activeH=state.cache.ownerHousingFilter||'';state.cache.ownerHousingFilter='';const vehiclePreset=state.cache.ownerVehiclePreset||{};delete state.cache.ownerVehiclePreset;const pendingReq=id=>reqs.some(r=>r.ID_Vehiculo===id&&r.Estado==='Abierta'),pendingInc=id=>incs.some(r=>r.ID_Vehiculo===id&&r.Estado!=='Cerrada'),houses=[...hs].sort((a,b)=>naturalSort(housingShort(a),housingShort(b)));$('#main').innerHTML=`<div class="head"><h1>Mis vehículos</h1><button id="ov-add-top">＋ Añadir vehículo</button></div><div class="filterbar"><div class="field filter-search"><label>Buscar</label><input id="ov-search" class="search" placeholder="Matrícula, temporal o vivienda..."></div>${houses.length>1?`<div class="field"><label>Vivienda</label><select id="ov-house"><option value="">Todas</option>${houses.map(h=>`<option value="${esc(h.ID_Vivienda)}">${esc(housingShort(h))}</option>`).join('')}</select></div>`:''}<div class="field"><label>Clase</label><select id="ov-class"><option value="">Todos</option><option>Vehículo</option><option>Moto</option></select></div><div class="field"><label>Slot</label><select id="ov-slot"><option value="">Todos</option><option>Con slot</option><option>Sin slot</option></select></div><div class="field"><label>Solicitudes</label><select id="ov-req"><option value="">Todas</option><option>Con abiertas</option><option>Sin abiertas</option></select></div><div class="field"><label>Incidencias</label><select id="ov-inc"><option value="">Todas</option><option>Con abiertas</option><option>Sin abiertas</option></select></div><button type="button" class="secondary" id="ov-clear">Limpiar</button><span class="count" id="ov-count"></span></div><div id="owner-editor"></div><div class="tablebox compact-table owner-admin-like"><table class="table responsive-data-table"><thead><tr><th>Matrícula habitual</th><th>Matrícula temporal</th><th>Vigencia temporal</th><th>Vivienda</th><th>Slot</th><th>Clase</th><th>Estado</th><th>QR</th><th>Solicitudes</th><th>Incidencias</th><th>Acciones</th></tr></thead><tbody id="ov-body"></tbody></table></div>`;const houseSel=$('#ov-house');if(houseSel)houseSel.value=activeH||ui.house||'';const addAfterNav=state.cache.ownerAddVehicleAfterNav||'';delete state.cache.ownerAddVehicleAfterNav;$('#ov-search').value=ui.q||'';$('#ov-class').value=vehiclePreset.vehicleClass||ui.cl||'';$('#ov-slot').value=vehiclePreset.slot||ui.slot||'';$('#ov-req').value=ui.req||'';$('#ov-inc').value=ui.inc||'';if(preset?.filter==='temporary')$('#ov-search').value='';const actions=(v,i)=>{const hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),canQr=v.Tipo!=='Moto'&&['Activo','Desasignado'].includes(v.Estado)&&v.QR_Estado==='Activo'&&!!v.QR_Token,renew=v.Tipo!=='Moto'&&v.Estado==='Activo'&&hasSlot&&v.QR_Estado==='Revocado';return actionMenuHtml(`<button class="secondary owner-edit" data-i="${i}">Editar</button>${v.Estado==='Activo'? `<button class="secondary owner-periods" data-i="${i}">Temporales</button>` : ''}${canQr?`<button class="secondary owner-qr" data-i="${i}">QR</button>`:''}${renew?`<button class="secondary owner-renew" data-i="${i}">Solicitar renovación QR</button>`:''}${v.Tipo!=='Moto'&&['Activo','Desasignado'].includes(v.Estado)?`<button class="secondary owner-slot" data-i="${i}">${hasSlot?'Cambiar slot':'Asignar slot'}</button>${hasSlot?`<button class="secondary owner-release-slot" data-i="${i}">Liberar slot</button>`:''}`:''}${v.Estado==='Activo'?`<button class="secondary owner-replace" data-i="${i}">Reemplazar</button><button class="secondary owner-longstay" data-i="${i}">Avisar permanencia</button><button class="danger owner-low" data-i="${i}">Dar de baja</button>`:['Suspendido','Baja'].includes(v.Estado)?`<button class="secondary owner-reactivate" data-i="${i}">Solicitar activación</button>`:''}`)};const render=()=>{const q=$('#ov-search').value.trim().toLowerCase(),house=houseSel?.value||'',cl=$('#ov-class').value,slot=$('#ov-slot').value,rq=$('#ov-req').value,ic=$('#ov-inc').value;saveViewUiState('ownerVehiclesTable',{q,house,cl,slot,req:rq,inc:ic,v:'1.2.12.2'});const rows=[...vs].sort((a,b)=>naturalSort(housingShort(hm[a.ID_Vivienda]),housingShort(hm[b.ID_Vivienda]))||naturalSort(a.MatriculaHabitual,b.MatriculaHabitual)).filter(v=>{const cls=v.Tipo==='Moto'?'Moto':'Vehículo',hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),blob=[v.MatriculaHabitual,v.PeriodoTemporalActual?.MatriculaTemporal,housingShort(hm[v.ID_Vivienda])].join(' ').toLowerCase();return blob.includes(q)&&(!house||v.ID_Vivienda===house)&&(!cl||cls===cl)&&(!slot||(slot==='Con slot'?hasSlot:!hasSlot))&&(!rq||(rq==='Con abiertas'?pendingReq(v.ID_Vehiculo):!pendingReq(v.ID_Vehiculo)))&&(!ic||(ic==='Con abiertas'?pendingInc(v.ID_Vehiculo):!pendingInc(v.ID_Vehiculo)))&&(!preset?.filter||preset.filter!=='temporary'||!!v.PeriodoTemporalActual)});$('#ov-count').textContent=`Mostrando ${rows.length} de ${vs.length}`;$('#ov-body').innerHTML=rows.map(v=>{const i=vs.indexOf(v),tmp=v.PeriodoTemporalActual,hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),plate=v.MatriculaHabitual||'';return `<tr><td data-label="Matrícula habitual"><b>${esc(plate||'—')}</b></td><td data-label="Matrícula temporal">${tmp?`<b class="temp-active">${esc(tmp.MatriculaTemporal)}</b>`:'—'}</td><td data-label="Vigencia temporal">${tmp?`${esc(dateEs(tmp.Desde))} → ${esc(dateEs(tmp.Hasta))}`:'—'}</td><td data-label="Vivienda">${esc(housingShort(hm[v.ID_Vivienda]))}</td><td data-label="Slot">${esc(v.Tipo==='Moto'?'No aplica':hasSlot?'Slot '+v.Slot:'Sin slot')}</td><td data-label="Clase">${v.Tipo==='Moto'?'Moto':'Vehículo'}</td><td data-label="Estado"><span class="status ${v.Estado==='Activo'?'':'bad'}">${esc(v.Estado)}</span></td><td data-label="QR">${esc(v.Tipo==='Moto'?'No aplica':(v.QR_Estado||'—'))}</td><td data-label="Solicitudes">${pendingReq(v.ID_Vehiculo)?`<button class="link-chip owner-req-link" data-plate="${esc(plate)}">Abierta</button>`:'—'}</td><td data-label="Incidencias">${pendingInc(v.ID_Vehiculo)?`<button class="link-chip owner-inc-link" data-plate="${esc(plate)}">Pendiente</button>`:'—'}</td><td data-label="Acciones">${actions(v,i)}</td></tr>`}).join('')||'<tr><td colspan="11" class="empty">No hay vehículos que coincidan con los filtros.</td></tr>';ownerVehicleActionBindings(vs)};$('#ov-add-top').onclick=()=>{if(houses.length===1)ownerAddVehicle(houses[0].ID_Vivienda);else if(houseSel&&houseSel.value)ownerAddVehicle(houseSel.value);else toast('Selecciona una vivienda para añadir el vehículo.',true)};$('#ov-search').oninput=render;['ov-house','ov-class','ov-slot','ov-req','ov-inc'].forEach(id=>{const el=$(`#${id}`);if(el)el.onchange=render});$('#ov-clear').onclick=()=>{['ov-search','ov-class','ov-slot','ov-req','ov-inc'].forEach(id=>{const el=$(`#${id}`);if(el)el.value=''});if(houseSel)houseSel.value='';render()};render();if(addAfterNav)ownerAddVehicle(addAfterNav)}catch(e){err(e)}}


// PRE: detail of an authorized ownerBundle incident; F07.1 owner replies can
// later attach to this view through a separately authorized, audited endpoint.
let ownerIncidentPdfPreviewUrl = '';
function ownerIncidentReleasePdfPreview(){
  if(!ownerIncidentPdfPreviewUrl)return;
  URL.revokeObjectURL(ownerIncidentPdfPreviewUrl);
  ownerIncidentPdfPreviewUrl='';
}

function ownerIncidentCaseText(key,params={}){
  return t('ownerIncidentCase.'+key,params);
}
function ownerIncidentPhotoLinks(row,label){
  const urls=incidentPhotoUrls(row).filter(url=>typeof url==='string' && /^https:\/\//i.test(url));
  if(!urls.length)return `<p class="muted">${esc(ownerIncidentCaseText('noPhotos'))}</p>`;
  return `<div class="actions owner-incident-evidence">${urls.map((url,i)=>
    `<a class="btn secondary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${i+1}</a>`
  ).join('')}</div>`;
}
function ownerIncidentDetailHtml(row,housingLabel){
  // ADMIN and PROPIETARIO use one case layout; only a scoped owner record is
  // rendered. Actor names, CONTROL operations and ADMIN controls are excluded.
  const text=ownerIncidentCaseText;
  const display=x=>esc(String(x===null||x===undefined||x===''?'—':x));
  const when=x=>display(x?shortDateTime(x):'—');
  const field=(label,value)=>`<div><small>${esc(label)}</small><b>${display(value)}</b></div>`;
  const plate=row.MatriculaObservada||row.MatriculaInfraccion||
    row.MatriculaHabitualOrigen||row.MatriculaHabitualVehiculo||text('plateMode');
  const followups=Array.isArray(row.Seguimientos)?row.Seguimientos:[];
  const closed=row.Estado==='Cerrada';
  const officialName=typeof appDisplayName==='function'?appDisplayName():'Parking Comunidad';
  const priorityClass=String(row.Prioridad||'Normal').toLowerCase().replace(/[^a-záéíóúñ]/g,'');
  const detailPhoto=ownerIncidentPhotoLinks(row,text('initialEvidence'));
  const timeline=followups.length?followups.map((item,i)=>`
    <article class="incident-followup">
      <div class="incident-followup-head"><div>
        <b>${esc(text('attempt'))} ${display(item.NumeroIntento||i+2)}</b>
        <span>${when(item.FechaHora)}</span>
      </div></div>
      <div class="incident-followup-meta">
        ${item.Situacion?field(text('situation'),item.Situacion):''}
        ${item.MatriculaObservada?field(text('observedPlate'),item.MatriculaObservada):''}
      </div>
      <div class="incident-narrative">${display(item.Observacion||text('noObservation'))}</div>
      ${ownerIncidentPhotoLinks(item,text('followupEvidence'))}
    </article>`).join(''):`<p class="muted">${esc(text('noFollowups'))}</p>`;
  const resolution=closed?`
    <div class="parking-case-resolution"><section class="parking-case-section">
      <section class="incident-resolution">
        <div class="incident-resolution-head">
          <div><span class="eyebrow">${esc(text('resolution'))}</span>
            <h4>${display(row.AccionCierre||text('noAction'))}</h4>
          </div><span class="status">${esc(text('closed'))}</span>
        </div>
        <div class="incident-resolution-meta">
          ${field(text('dateTime'),row.FechaCierre?shortDateTime(row.FechaCierre):'—')}
        </div>
        ${row.ComentarioCierre?`<div class="incident-narrative">${display(row.ComentarioCierre)}</div>`:''}
      </section>
    </section></div>`:'';
  return `
    <section class="card detail-panel incident-detail-v2 parking-official-case parking-case-v4 owner-incident-detail" aria-label="${esc(text('defaultType'))}">
      ${parkingIncidentCaseStyles()}
      <header class="parking-case-hero">
        <div class="parking-case-hero-title">
          <small>${display(officialName)} · ${esc(text('title'))}</small>
          <h3>${display(row.Tipo||text('defaultType'))} · ${display(plate)}</h3>
          <div class="incident-header-status">
            <span class="status ${closed?'':'bad'}">${display(row.Estado||'Abierta')}</span>
            <span class="incident-priority ${priorityClass}">${display(row.Prioridad||'Normal')}</span>
            <span>${display(row.Intentos||1)} ${esc(text('attempt'))}${Number(row.Intentos||1)===1?'':'s'}</span>
          </div>
          <div class="parking-case-hero-code" title="${display(row.ID_Incidencia)}">${display(row.ID_Incidencia?'INC-'+String(row.ID_Incidencia).slice(-8).toUpperCase():'')}</div>
        </div>
        <div class="actions parking-case-hero-actions">
          <button type="button" class="secondary" id="owner-incident-back">${esc(text('close'))}</button>
        </div>
      </header>
      <div class="parking-case-inner parking-case-compact">
        <div class="parking-case-overview">
          ${field(text('home'),housingLabel)}
          ${field(text('registeredAt'),row.FechaHora?shortDateTime(row.FechaHora):'—')}
          ${field(text('vehicle'),plate)}
        </div>
        <div class="parking-case-columns">
          <div class="parking-case-column parking-case-main">
            <details class="parking-case-section parking-case-extra">
              <summary>${esc(text('identityOrigin'))}</summary>
              <div class="incident-primary-grid">
                ${field(text('identification'),row.OrigenControl==='QR'?'QR':text('plateMode'))}
                ${field(text('origin'),row.OrigenControl||'Manual')}
                ${row.Situacion?field(text('situation'),row.Situacion):''}
              </div>
            </details>
            <section class="parking-case-section">
              <section class="incident-detail-section">
                <div class="incident-section-title">
                  <div><span class="eyebrow">${esc(text('factsEyebrow'))}</span>
                    <h4>${esc(text('facts'))}</h4>
                  </div>
                </div>
                <div class="incident-narrative">${display(row.Descripcion||text('noDescription'))}</div>
                <div class="incident-evidence-section">
                  <div class="incident-section-title compact"><h4>${esc(text('initialPhotos'))}</h4></div>
                  <div class="incident-main-evidence">${detailPhoto}</div>
                </div>
              </section>
            </section>
            <div class="parking-case-followups">
              <section class="parking-case-section incident-detail-section incident-timeline">
                <div class="incident-section-title">
                  <div><span class="eyebrow">${esc(text('evolution'))}</span>
                    <h4>${esc(text('followups'))}</h4>
                  </div>
                  <span class="count">${followups.length}</span>
                </div>
                ${timeline}
              </section>
            </div>
            ${resolution}
            <div class="parking-case-owner-replies" data-owner-incident-id="${display(row.ID_Incidencia)}"></div>
          </div>
          <aside class="parking-case-column parking-case-side">
            <section class="parking-case-section">
              <h4>${esc(text('currentVehicle'))}</h4>
              <div class="incident-primary-grid">
                ${field(text('vehicleType'),row.TipoVehiculo||row.TipoVehiculoOrigen||text('noInformation'))}
                ${field(text('currentState'),row.EstadoVehiculo||text('noInformation'))}
                ${row.QR_Estado?field(text('currentQr'),row.QR_Estado):''}
              </div>
            </section>
            <section class="parking-case-section">
              <h4>${esc(text('documents'))}</h4>
              <p class="muted">${esc(text('documentHelp'))}</p>
              <div class="actions">
                <button type="button" class="secondary" id="owner-incident-pdf">${esc(text(closed?'finalPdf':'previewPdf'))}</button>
              </div>
              <div id="owner-incident-pdf-viewer" aria-live="polite"></div>
            </section>
          </aside>
        </div>
      </div>
    </section>`;
}

function ownerIncidentOpenDetail(row,housingLabel){
  // The only caller obtains row by exact ID from the already RLS-scoped
  // ownerBundle. Never fetch an incident by an untrusted ID.
  ownerIncidentReleasePdfPreview();
  $('#main').innerHTML=ownerIncidentDetailHtml(row,housingLabel);
  $('#owner-incident-back').onclick=()=>{
    ownerIncidentReleasePdfPreview();
    ownerIncidents(); // List filters are retained in ownerIncidentsTable state.
  };
  const button=$('#owner-incident-pdf');
  button.onclick=async()=>{
    const viewer=$('#owner-incident-pdf-viewer');
    busy(button);
    try{
      if(row.Estado==='Cerrada'){
        await openIncidentPdfForRow(row,housingLabel);
        return;
      }
      ownerIncidentReleasePdfPreview();
      viewer.textContent=ownerIncidentCaseText('preparingPdf');
      const pdf=await generateIncidentPdf(row,housingLabel,{requireAllPhotos:true,asBlob:true});
      if(!pdf||!pdf.size)throw new Error(ownerIncidentCaseText('pdfMissing'));
      // Embed rather than opening a popup after an async image request: mobile
      // browsers may block window.open(), while download remains available.
      const blobUrl=URL.createObjectURL(pdf);
      ownerIncidentPdfPreviewUrl=blobUrl;
      viewer.innerHTML='<div class="actions" style="margin-top:1rem"><a class="btn secondary" href="'+
        esc(blobUrl)+'" download="'+esc(incidentPdfFilename(row))+'">'+esc(ownerIncidentCaseText('downloadPreview'))+'</a></div>'+ 
        '<iframe title="'+esc(ownerIncidentCaseText('previewTitle'))+'" src="'+esc(blobUrl)+
        '" style="width:100%;height:65vh;min-height:380px;border:1px solid #d5e0df;border-radius:8px;margin-top:.7rem"></iframe>';
    }catch(error){
      viewer.textContent='';
      toast(error?.message==='OFFICIAL_PDF_PHOTO_UNAVAILABLE'?
        ownerIncidentCaseText('photoError'):
        (error?.message||ownerIncidentCaseText('pdfError')),true);
    }finally{busy(button,false)}
  };
}

async function ownerIncidents(){try{const {hs,incs}=await ownerData(),hm=Object.fromEntries(hs.map(h=>[h.ID_Vivienda,h])),ui=viewUiState('ownerIncidentsTable'),preset=state.cache.ownerNavPreset?.view==='ownerIncidents'?state.cache.ownerNavPreset:null;delete state.cache.ownerNavPreset;let sortKey=ui.sortKey||'FechaHora',sortDir=ui.sortDir||'desc';const types=[...new Set(incs.map(r=>r.Tipo).filter(Boolean))].sort(),priorities=[...new Set(incs.map(r=>r.Prioridad||'Normal'))].sort(),origins=[...new Set(incs.map(r=>r.OrigenControl||'Manual'))].sort();$('#main').innerHTML=`<div class="head incidents-head"><h1>Mis incidencias</h1></div><div class="filterbar admin-record-filterbar admin-incident-filters"><div class="field filter-search"><label>Buscar</label><input id="oi-search" class="search" placeholder="Matrícula, vivienda, tipo o descripción..."></div>${periodFilterFields('oi')}<div class="field"><label>Estado</label><select id="oi-state"><option value="Abierta">Abiertas</option><option value="">Todas</option><option>Cerrada</option></select></div><div class="field"><label>Tipo</label><select id="oi-type"><option value="">Todos</option>${types.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Prioridad</label><select id="oi-priority"><option value="">Todas</option>${priorities.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Origen</label><select id="oi-origin"><option value="">Todos</option>${origins.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Agrupar por</label><select id="oi-group"><option value="none">Sin agrupar</option><option value="plate">Matrícula</option><option value="housing">Vivienda</option><option value="type">Tipo</option></select></div><span class="count" id="oi-count"></span></div><div class="tablebox compact-table owner-admin-like admin-record-tablebox"><table class="table responsive-data-table admin-record-table admin-incident-table"><thead><tr><th class="sortable-th" data-sort="FechaHora">Fecha</th><th class="sortable-th" data-sort="plate">Matrícula</th><th class="sortable-th" data-sort="housing">Vivienda</th><th class="sortable-th" data-sort="Tipo">Incidencia</th><th class="sortable-th" data-sort="Prioridad">Prioridad</th><th class="sortable-th" data-sort="Intentos">Intentos</th><th class="sortable-th" data-sort="Estado">Estado</th><th>Acciones</th><th>Resolución</th></tr></thead><tbody id="oi-body"></tbody></table></div>`;$('#oi-search').value=preset?.incidentId||preset?.plate||ui.q||'';$('#oi-state').value=preset?.incidentId?'':preset?.filter==='open'?'Abierta':(ui.st===undefined?'Abierta':ui.st);$('#oi-type').value=ui.tp||'';$('#oi-priority').value=ui.pr||'';$('#oi-origin').value=ui.origin||'';$('#oi-period').value=ui.period||'';$('#oi-from').value=ui.from||'';$('#oi-to').value=ui.to||'';$('#oi-group').value=ui.group||'none';bindPeriodVisibility('oi');const plate=r=>r.MatriculaObservada||r.MatriculaHabitualOrigen||r.MatriculaHabitualVehiculo||'SIN MATRÍCULA',house=r=>recordHousingLabel(r,hm[r.ID_Vivienda]),val=(r,k)=>k==='plate'?plate(r):k==='housing'?house(r):r[k]||'',cmp=(a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true});return sortDir==='asc'?c:-c};const rowHtml=r=>`<tr><td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Matrícula"><button type="button" class="link-chip owner-incident-open" data-incident-id="${esc(r.ID_Incidencia)}">${esc(plate(r))}</button></td><td data-label="Vivienda">${esc(house(r))}</td><td data-label="Incidencia"><b>${esc(r.Tipo)}</b>${r.Situacion?'<div class="subtle">'+esc(r.Situacion)+'</div>':''}</td><td data-label="Prioridad"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase().replace(/[^a-záéíóúñ]/g,'')}">${esc(r.Prioridad||'Normal')}</span></td><td data-label="Intentos"><b>${esc(r.Intentos||1)}</b>${r.UltimoSeguimiento?'<span class="subtle">'+esc(shortDateTime(r.UltimoSeguimiento))+'</span>':''}</td><td data-label="Estado"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span></td><td data-label="Acciones" class="detail-text"><button type="button" class="secondary owner-incident-open" data-incident-id="${esc(r.ID_Incidencia)}">Ver detalle</button><div>${esc(r.Descripcion||'—')}</div>${ownerIncidentPhotoLinks(r,'Ver fotografía')}</td><td data-label="Resolución" class="resolution-cell">${r.Estado==='Cerrada'?`<div class="message owner-resolution"><b>Acción realizada:</b> ${esc(r.AccionCierre||'—')}<br><b>Comentario:</b> ${esc(r.ComentarioCierre||'—')}<br><span class="subtle">Fecha de cierre: ${esc(r.FechaCierre?shortDateTime(r.FechaCierre):'—')}</span></div><button type="button" class="secondary owner-incident-pdf" data-incident-id="${esc(r.ID_Incidencia)}">Descargar PDF final</button>`:'<button type="button" class="secondary owner-incident-pdf" data-incident-id="${esc(r.ID_Incidencia)}">Ver PDF provisional</button>'}</td></tr>`;const render=()=>{const q=$('#oi-search').value.trim().toLowerCase(),st=$('#oi-state').value,tp=$('#oi-type').value,pr=$('#oi-priority').value,origin=$('#oi-origin').value,period=$('#oi-period').value,from=$('#oi-from').value,to=$('#oi-to').value,group=$('#oi-group').value;saveViewUiState('ownerIncidentsTable',{q,st,tp,pr,origin,period,from,to,group,sortKey,sortDir,v:'1.2.12.3'});const rows=incs.filter(r=>(!st||r.Estado===st)&&(!tp||r.Tipo===tp)&&(!pr||r.Prioridad===pr)&&(!origin||(r.OrigenControl||'Manual')===origin)&&periodMatches(r.FechaHora,period,from,to)&&[plate(r),house(r),r.Tipo,r.Situacion,r.Descripcion,r.Causa,r.Estado,r.AccionCierre,r.ComentarioCierre,...(r.Seguimientos||[]).flatMap(item=>[item.Situacion,item.Observacion,item.MatriculaObservada])].join(' ').toLowerCase().includes(q));$('#oi-count').textContent=`${rows.length} incidencia${rows.length===1?'':'s'}`;if(group==='none')$('#oi-body').innerHTML=[...rows].sort(cmp).map(rowHtml).join('')||'<tr><td colspan="9" class="empty">No tienes incidencias con estos filtros.</td></tr>';else{const keyFn=group==='plate'?plate:group==='housing'?house:r=>r.Tipo||'Sin tipo',entries=groupedRowsStable(rows,keyFn,cmp,(a,b)=>b[1].length-a[1].length||naturalSort(a[0],b[0]));$('#oi-body').innerHTML=entries.map(([key,list])=>`<tr class="table-group-row"><td colspan="9"><b>${esc(key)}</b> · ${list.length} incidencia(s)</td></tr>${list.map(rowHtml).join('')}`).join('')||'<tr><td colspan="9" class="empty">No tienes incidencias con estos filtros.</td></tr>'}};$('#oi-search').oninput=render;['oi-state','oi-type','oi-priority','oi-origin','oi-period','oi-from','oi-to','oi-group'].forEach(id=>$(`#${id}`).onchange=render);document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});$('#oi-body').addEventListener('click',async event=>{
  const openButton=event.target.closest('.owner-incident-open');
  if(openButton){
    const row=incs.find(r=>r.ID_Incidencia===openButton.dataset.incidentId);
    if(row)ownerIncidentOpenDetail(row,recordHousingLabel(row,hm[row.ID_Vivienda]));
    return;
  }
  const button=event.target.closest('.owner-incident-pdf');
  if(!button)return;
  const incident=incs.find(row=>row.ID_Incidencia===button.dataset.incidentId);
  if(!incident)return;
  if(incident.Estado!=='Cerrada'){
    ownerIncidentOpenDetail(incident,recordHousingLabel(incident,hm[incident.ID_Vivienda]));
    $('#owner-incident-pdf').click();
    return;
  }
  busy(button);
  try{await openIncidentPdfForRow(incident,recordHousingLabel(incident,hm[incident.ID_Vivienda]));}
  catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
  finally{busy(button,false)}
});render();
  if(preset?.incidentId&&consumeIncidentPdfDeepLink(preset.incidentId)){
    const incident=incs.find(row=>row.ID_Incidencia===preset.incidentId);
    if(incident){
      try{await openIncidentPdfForRow(incident,recordHousingLabel(incident,hm[incident.ID_Vivienda]));}
      catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
    }else toast('No tienes acceso a esta incidencia.',true);
  }
}catch(e){err(e)}}

async function ownerRequests(){try{const {reqs}=await ownerData(),ui=viewUiState('ownerRequestsTable'),preset=state.cache.ownerNavPreset?.view==='ownerRequests'?state.cache.ownerNavPreset:null;delete state.cache.ownerNavPreset;let sortKey=ui.sortKey||'FechaHora',sortDir=ui.sortDir||'desc';$('#main').innerHTML=`<div class="head"><h1>Mis solicitudes</h1></div><div class="filterbar"><div class="field filter-search"><label>Buscar</label><input id="or-search" class="search" placeholder="Matrícula, vivienda o tipo..."></div>${periodFilterFields('or')}<div class="field"><label>Estado</label><select id="or-state"><option value="Abierta">Abiertas</option><option value="">Todas</option><option>Aprobada</option><option>Rechazada</option></select></div><div class="field"><label>Tipo</label><select id="or-type"><option value="">Todos</option><option value="REACTIVACION_VEHICULO">Activación</option><option value="RENOVACION_QR">Renovación QR</option><option value="PERMANENCIA_PROLONGADA">Permanencia prolongada</option></select></div><div class="field"><label>Agrupar por</label><select id="or-group"><option value="none">Sin agrupar</option><option value="plate">Matrícula</option><option value="housing">Vivienda</option><option value="type">Tipo</option></select></div><span class="count" id="or-count"></span></div><div class="tablebox compact-table owner-admin-like"><table class="table responsive-data-table"><thead><tr><th class="sortable-th" data-sort="FechaHora">Fecha</th><th class="sortable-th" data-sort="plate">Matrícula</th><th class="sortable-th" data-sort="housing">Vivienda</th><th class="sortable-th" data-sort="Tipo">Tipo</th><th class="sortable-th" data-sort="Estado">Estado</th><th>Resolución</th></tr></thead><tbody id="or-body"></tbody></table></div>`;$('#or-search').value=preset?.requestId||preset?.plate||ui.q||'';$('#or-state').value=preset?.requestId?'':preset?.filter==='pending'?'Abierta':(ui.st===undefined?'Abierta':ui.st);$('#or-type').value=ui.tp||'';$('#or-period').value=ui.period||'';$('#or-from').value=ui.from||'';$('#or-to').value=ui.to||'';$('#or-group').value=ui.group||'none';bindPeriodVisibility('or');const plate=r=>r.MatriculaHabitual||r.MatriculaOrigen||'SIN MATRÍCULA',house=r=>`Bloque ${r.Bloque}, ${r.Planta} ${r.Apartamento}`,val=(r,k)=>k==='plate'?plate(r):k==='housing'?house(r):k==='Tipo'?requestTypeLabel(r.Tipo):r[k]||'',cmp=(a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true});return sortDir==='asc'?c:-c},rowHtml=r=>`<tr><td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Matrícula"><b>${esc(plate(r))}</b></td><td data-label="Vivienda">${esc(house(r))}</td><td data-label="Tipo">${esc(requestTypeLabel(r.Tipo))}</td><td data-label="Estado"><span class="status ${r.Estado==='Abierta'?'bad':''}">${esc(r.Estado)}</span></td><td data-label="Resolución" class="resolution-cell">${r.Estado==='Abierta'?'<span class="muted">Abierta</span>':`<div class="message owner-resolution"><b>Resolución:</b> ${esc(r.Estado)}<br><b>Comentario:</b> ${esc(r.ObservacionesResolucion||'—')}<br><span class="subtle">${esc(r.Estado==='Aprobada'?'Aprobada':'Rechazada')} por ${esc(r.NombreResolucion||r.UsuarioResolucion||'—')} · ${esc(shortDateTime(r.FechaResolucion))}</span></div>`}</td></tr>`;const render=()=>{const q=$('#or-search').value.trim().toLowerCase(),st=$('#or-state').value,tp=$('#or-type').value,period=$('#or-period').value,from=$('#or-from').value,to=$('#or-to').value,group=$('#or-group').value;saveViewUiState('ownerRequestsTable',{q,st,tp,period,from,to,group,sortKey,sortDir,v:'1.2.12.2'});const rows=reqs.filter(r=>(!st||r.Estado===st)&&(!tp||r.Tipo===tp)&&periodMatches(r.FechaHora,period,from,to)&&Object.values(r).join(' ').toLowerCase().includes(q));$('#or-count').textContent=`${rows.length} solicitud${rows.length===1?'':'es'}`;if(group==='none')$('#or-body').innerHTML=[...rows].sort(cmp).map(rowHtml).join('')||'<tr><td colspan="6" class="empty">No tienes solicitudes con estos filtros.</td></tr>';else{const keyFn=group==='plate'?plate:group==='housing'?house:r=>requestTypeLabel(r.Tipo),entries=groupedRowsStable(rows,keyFn,cmp,(a,b)=>naturalSort(a[0],b[0]));$('#or-body').innerHTML=entries.map(([key,list])=>`<tr class="table-group-row"><td colspan="6"><b>${esc(key)}</b> · ${list.length} solicitud(es)</td></tr>${list.map(rowHtml).join('')}`).join('')||'<tr><td colspan="6" class="empty">No tienes solicitudes con estos filtros.</td></tr>'}};$('#or-search').oninput=render;['or-state','or-type','or-period','or-from','or-to','or-group'].forEach(id=>$(`#${id}`).onchange=render);document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});render()}catch(e){err(e)}}


// 1.2.12.2 - Inicio propietario alineado visualmente con Resumen ADMIN
// Cambio de coche guiado dentro de Inicio. Solo escribe despues de aceptar el resumen.
function ownerHomeSwapWizard(house,vehicles){
  const panel=[...document.querySelectorAll('.owner-home-exchange-panel')]
    .find(el=>el.dataset.houseId===String(house.ID_Vivienda));
  if(!panel||house.Estado!=='Activa')return;
  const cars=vehicles.filter(v=>v.ID_Vivienda===house.ID_Vivienda&&v.Tipo!=='Moto');
  const reserve=cars.filter(v=>v.Estado==='Desasignado'&&!v.Slot&&v.QR_Estado==='Activo'&&!!v.QR_Token);
  if(!reserve.length){toast(t('ownerSwap.none'),true);return}
  const occupants={};
  for(const n of ['1','2']){
    const rows=cars.filter(v=>v.Estado==='Activo'&&String(v.Slot||'')===n);
    if(rows.length>1){toast(t('ownerSwap.changed'),true);return}
    occupants[n]=rows[0]||null;
  }
  document.querySelectorAll('.owner-home-exchange-panel').forEach(el=>{
    el.hidden=true;el.innerHTML='';
  });
  let incomingId='',slot='',saving=false;
  const plate=v=>v?.MatriculaHabitual||'—';
  const close=()=>{if(saving)return;panel.innerHTML='';panel.hidden=true};
  const render=()=>{
    panel.hidden=false;
    const incoming=reserve.find(v=>v.ID_Vehiculo===incomingId);
    const outgoing=occupants[slot]||null;
    const options=reserve.map(v=>`<label class="owner-swap-choice">
      <input type="radio" name="owner-home-incoming" value="${esc(v.ID_Vehiculo)}" ${incomingId===v.ID_Vehiculo?'checked':''}>
      <span><b>${esc(plate(v))}</b><small>${esc(t('ownerSwap.onReserve'))}</small></span>
    </label>`).join('');
    const slots=['1','2'].map(n=>`<label class="owner-swap-choice">
      <input type="radio" name="owner-home-slot" value="${n}" ${slot===n?'checked':''} ${incoming?'':'disabled'}>
      <span><b>Slot ${n}</b><small>${esc(occupants[n]?t('ownerSwap.occupied',{plate:plate(occupants[n])}):t('ownerSwap.free'))}</small></span>
    </label>`).join('');
    const slotText=(n,v)=>`Slot ${n}: ${v?plate(v):t('ownerSwap.free')}`;
    const summary=incoming&&slot?`<section class="owner-swap-preview" aria-live="polite">
      <h5>${esc(t('ownerSwap.review'))}</h5>
      <div class="owner-swap-preview-grid">
        <div><b>${esc(t('ownerSwap.before'))}</b>
          <p>${esc(slotText('1',occupants['1']))}</p><p>${esc(slotText('2',occupants['2']))}</p></div>
        <div><b>${esc(t('ownerSwap.after'))}</b>
          <p>${esc(slotText('1',slot==='1'?incoming:occupants['1']))}</p>
          <p>${esc(slotText('2',slot==='2'?incoming:occupants['2']))}</p></div>
      </div>
      <p class="owner-swap-consequence">${esc(outgoing?t('ownerSwap.outgoing',{plate:plate(outgoing)}):t('ownerSwap.noOutgoing'))}</p>
      <p>${esc(t('ownerSwap.qrUnchanged'))}</p>
      <label class="owner-swap-agreement"><input type="checkbox" id="owner-swap-agree">
        <span>${esc(t('ownerSwap.agree'))}</span></label>
    </section>`:`<p class="owner-swap-hint">${esc(t('ownerSwap.selectCarAndSlot'))}</p>`;
    panel.innerHTML=`<section class="card owner-swap-wizard" aria-label="${esc(t('ownerSwap.title'))}">
      <div class="owner-swap-top">
        <h4>${esc(t('ownerSwap.title'))} · ${esc(housingShort(house))}</h4>
        <button type="button" class="secondary owner-swap-cancel" aria-label="${esc(t('ownerSwap.close'))}">×</button>
      </div>
      <p>${esc(t('ownerSwap.help'))}</p>
      <fieldset class="owner-swap-choice-list"><legend>1. ${esc(t('ownerSwap.chooseCar'))}</legend>${options}</fieldset>
      <fieldset class="owner-swap-choice-list owner-swap-slots"><legend>2. ${esc(t('ownerSwap.chooseSlot'))}</legend>${slots}</fieldset>
      ${summary}
      <div class="owner-swap-buttons">
        <button type="button" class="secondary owner-swap-cancel">${esc(t('ownerSwap.close'))}</button>
        <button type="button" id="owner-swap-confirm" disabled>${esc(outgoing?t('ownerSwap.confirmExchange'):t('ownerSwap.confirmFree'))}</button>
      </div>
    </section>`;
    panel.querySelectorAll('.owner-swap-cancel').forEach(b=>b.onclick=close);
    panel.querySelectorAll('input[name="owner-home-incoming"]').forEach(r=>{
      r.onchange=()=>{incomingId=r.value;slot='';render()};
    });
    panel.querySelectorAll('input[name="owner-home-slot"]').forEach(r=>{
      r.onchange=()=>{slot=r.value;render()};
    });
    const checkbox=panel.querySelector('#owner-swap-agree');
    const commit=panel.querySelector('#owner-swap-confirm');
    if(checkbox)checkbox.onchange=()=>{commit.disabled=!checkbox.checked};
    commit.onclick=async()=>{
      if(saving||!incoming||!['1','2'].includes(slot)||!checkbox?.checked)return;
      saving=true;commit.disabled=true;commit.textContent=t('ownerSwap.saving');
      let attempted=false;
      try{
        const fresh=await ownerData(true);
        const home=fresh.hs.find(h=>h.ID_Vivienda===house.ID_Vivienda);
        const target=fresh.vs.find(v=>v.ID_Vehiculo===incoming.ID_Vehiculo);
        const same=fresh.vs.filter(v=>v.ID_Vivienda===house.ID_Vivienda&&v.Tipo!=='Moto');
        const match=(a,b)=>a?.ID_Vehiculo===b?.ID_Vehiculo&&(!a||a.QR_Token===b.QR_Token);
        const occupancySafe=['1','2'].every(n=>{
          const rows=same.filter(v=>v.Estado==='Activo'&&String(v.Slot||'')===n);
          return rows.length<=1&&match(occupants[n],rows[0]||null);
        });
        if(!home||home.Estado!=='Activa'||!target||target.ID_Vivienda!==house.ID_Vivienda||
           target.Tipo==='Moto'||target.Estado!=='Desasignado'||!!target.Slot||
           target.QR_Estado!=='Activo'||target.QR_Token!==incoming.QR_Token||!occupancySafe){
          toast(t('ownerSwap.changed'),true);await ownerHome();return;
        }
        attempted=true;
        await call('assignVehicleSlot',{ID_Vehiculo:target.ID_Vehiculo,Slot:slot,
          confirmReplace:!!occupants[slot]});
        await ownerData(true);await ownerHome();
        toast(t('ownerSwap.done',{plate:plate(target)}));
      }catch(e){
        toast(attempted?t('ownerSwap.uncertain'):String(e.message||e),true);
        if(attempted){try{await ownerData(true);await ownerHome()}catch(_){}}
        else{saving=false;render()}
      }
    };
  };
  render();
  panel.scrollIntoView({behavior:'smooth',block:'center'});
}

async function ownerHome(){
  try{
    const {hs,vs,reqs,incs}=await ownerData();

    const houses=[...hs].sort((a,b)=>naturalSort(housingShort(a),housingShort(b)));

    const activeCars=vs.filter(v=>v.Estado==='Activo'&&v.Tipo!=='Moto');
    const withSlot=activeCars.filter(v=>['1','2'].includes(String(v.Slot||'')));
    const motos=vs.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto');

    const pendingReq=reqs.filter(r=>r.Estado==='Abierta');
    const openInc=incs.filter(r=>(r.Estado||'Abierta')!=='Cerrada');
    const longstay=reqs.filter(r=>r.Tipo==='PERMANENCIA_PROLONGADA'&&r.Estado==='Aprobada');

    const available=Math.max(0,hs.length*2-withSlot.length);
    // Las acciones del inicio reutilizan los flujos existentes, sin escribir en Supabase.
    const activeForActions=vs.filter(v=>v.Estado==='Activo');
    const pendingFor=(v,type)=>reqs.some(r=>r.ID_Vehiculo===v.ID_Vehiculo
      &&r.Tipo===type&&r.Estado==='Abierta');
    const attention=vs.flatMap(v=>{
      if(v.Estado==='Baja'||v.Estado==='Suspendido'){
        return pendingFor(v,'REACTIVACION_VEHICULO')?[]:
          [{v,kind:'reactivate',title:v.MatriculaHabitual+' está '+(v.Estado==='Baja'?'dado de baja.':'suspendido.'),
            detail:v.Estado==='Baja'?'Si querés volver a utilizar este vehículo, solicitá su reactivación.':
              'Su reactivación requiere aprobación de Administración.',
            cta:'Solicitar reactivación'}];
      }
      if(v.Estado==='Desasignado'&&v.Tipo!=='Moto'){
        return [{v,kind:'manage',title:v.MatriculaHabitual+' está registrado pero no tiene slot asignado.',
          detail:'Gestioná el vehículo desde Mis vehículos.',cta:'Gestionar vehículo'}];
      }
      if(v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))
        &&v.QR_Estado==='Revocado'&&!pendingFor(v,'RENOVACION_QR')){
        return [{v,kind:'renew',title:'El QR de '+v.MatriculaHabitual+' está revocado.',
          detail:'Necesita aprobación para emitir uno nuevo.',cta:'Solicitar nuevo QR'}];
      }
      return [];
    });

    const card=(value,label,detail='',action='',alert=false)=>`
      <article
        class="summary-card ${action?'clickable':''} ${alert?'alert':''}"
        ${action?`data-owner-summary="${action}"`:''}>
        <b>${esc(value)}</b>
        <span>${esc(label)}</span>
        ${detail?`<small>${esc(detail)}</small>`:''}
      </article>`;

    const houseCards=houses.map(h=>{
      const own=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda);

      const cars=own.filter(v=>v.Tipo!=='Moto');
      const activeMotos=own.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto');

      const slot1=cars.find(v=>
        v.Estado==='Activo'&&String(v.Slot||'')==='1'
      );

      const slot2=cars.find(v=>
        v.Estado==='Activo'&&String(v.Slot||'')==='2'
      );

      const occupied=[slot1,slot2].filter(Boolean).length;
      const free=Math.max(0,2-occupied);
      const reserve=cars.filter(v=>v.Estado==='Desasignado'&&v.QR_Estado==='Activo'&&!!v.QR_Token&&!v.Slot);

      const slotHtml=(n,v)=>`
        <div class="owner-home-slot ${v?'occupied':'free'}">
          <span class="owner-home-slot-label">Slot ${n}</span>
          ${
            v
              ? `<b>${esc(v.MatriculaHabitual||'Sin matrícula')}</b>
                 <small>${esc([v.Marca,v.Modelo].filter(Boolean).join(' ')||'Vehículo activo')}</small>
                 <small>${esc(v.QR_Estado==='Revocado'?'QR revocado':v.QR_Estado==='Activo'?'QR activo':'Sin QR activo')}</small>
                 ${v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))
                    &&v.QR_Estado==='Activo'&&v.QR_Token
                      ? `<button type="button" class="secondary owner-home-slot-qr"
                           data-vehicle-id="${esc(v.ID_Vehiculo)}">Ver QR</button>` : ''}`
              : `<b>Libre</b>
                 <small>Disponible para asignar</small>`
          }
        </div>`;

      return `
        <article class="card owner-home-house">
          <div class="owner-home-house-head">
            <div>
              <h3>${esc(housingShort(h))}</h3>
              <div class="owner-home-house-meta">
                <span class="status ${h.Estado==='Activa'?'':'bad'}">${esc(h.Estado||'Activa')}</span>
                <span>${occupied}/2 slots ocupados</span>
                <span>${free} libre${free===1?'':'s'}</span>
              </div>
            </div>

            <div class="owner-home-house-actions">
              ${h.Estado==='Activa'
                ? `<button type="button" class="owner-home-house-exchange"
                    data-id="${esc(h.ID_Vivienda)}" ${reserve.length?'':'disabled'}
                    title="${esc(reserve.length?t('ownerSwap.action'):t('ownerSwap.none'))}">
                    ${esc(t('ownerSwap.action'))}</button>`
                : ''}
              <button
                class="secondary owner-home-house-vehicles"
                data-id="${esc(h.ID_Vivienda)}">
                Ver vehículos
              </button>

              ${
                h.Estado==='Activa'
                  ? `<button
                       class="owner-home-house-add"
                       data-id="${esc(h.ID_Vivienda)}">
                       ＋ Añadir vehículo
                     </button>`
                  : ''
              }
            </div>
          </div>

          <div class="owner-home-slots">
            ${slotHtml(1,slot1)}
            ${slotHtml(2,slot2)}
          </div>

          <div class="owner-home-house-footer">
            <span>
              <b>${cars.length}</b>
              vehículo${cars.length===1?'':'s'} registrado${cars.length===1?'':'s'}
            </span>

            <span>
              <b>${activeMotos.length}</b>
              moto${activeMotos.length===1?'':'s'} activa${activeMotos.length===1?'':'s'}
            </span>
            ${reserve.length? `<span>${esc(reserve.length===1?t('ownerSwap.reserveOne'):t('ownerSwap.reserveCount',{count:reserve.length}))}</span>`:''}
            ${h.Estado==='Activa'&&!reserve.length?`<span>${esc(t('ownerSwap.noReserveHelp'))}</span>`:''}
          </div>
          <div class="owner-home-exchange-panel" data-house-id="${esc(h.ID_Vivienda)}" hidden></div>
        </article>`;
    }).join('');

    $('#main').innerHTML=`
      <section class="hero">
        <h1>Inicio</h1>
        <p>Resumen de tus viviendas, vehículos y gestiones.</p>
      </section>

      <section class="summary-section owner-home-houses-section">
        <div class="head">
          <div>
            <h2>Mis viviendas</h2>
            <div class="muted">
              ${hs.length===1
                ? '1 vivienda asociada a tu usuario'
                : `${hs.length} viviendas asociadas a tu usuario`}
            </div>
          </div>
        </div>

        <div class="owner-home-houses">
          ${
            houseCards ||
            '<div class="card empty">No tienes viviendas asociadas.</div>'
          }
        </div>
      </section>

      <section class="summary-section">
        <div class="head">
          <h2>Estado general</h2>
        </div>

        <div class="summary-grid">
          ${card(
            hs.length,
            hs.length===1?'Vivienda asociada':'Viviendas asociadas',
            'Ver viviendas',
            'housing'
          )}

          ${card(
            vs.length,
            'Vehículos registrados',
            `${withSlot.length} con slot · ${motos.length} moto${motos.length===1?'':'s'}`,
            'vehicles'
          )}

          ${card(
            withSlot.length,
            'Vehículos con slot',
            `${available} slots libres`,
            'vehicles-slot'
          )}

          ${card(
            motos.length,
            'Motos activas',
            'Control por matrícula',
            'vehicles-moto'
          )}
        </div>
      </section>

      <section class="summary-section">
        <div class="head">
          <h2>Pendientes</h2>
        </div>

        <div class="summary-grid">
          ${card(
            pendingReq.length,
            'Solicitudes abiertas',
            `${reqs.length} solicitudes en total`,
            'requests',
            pendingReq.length>0
          )}

          ${card(
            openInc.length,
            'Incidencias abiertas',
            `${incs.length} incidencias asociadas`,
            'incidents',
            openInc.length>0
          )}

          ${card(
            longstay.length,
            'Permanencias autorizadas',
            'Solicitudes aprobadas',
            'longstay'
          )}
        </div>
      </section>


      <section class="summary-section owner-home-quick-section">
        <div class="head"><h2>Acciones rápidas</h2></div>
        <div class="owner-home-quick-grid">
          <article class="card owner-home-quick-card">
            <h3>Vehículo temporal</h3>
            <p>Usá otro vehículo temporalmente sin perder tu QR actual.</p>
            <button type="button" class="secondary owner-home-quick-action"
              data-action="temporary" ${activeForActions.length?'':'disabled'}>Asignar vehículo temporal</button>
          </article>
          <article class="card owner-home-quick-card">
            <h3>Reemplazar vehículo</h3>
            <p>Sustituí tu vehículo actual por uno nuevo. El vehículo anterior quedará de baja.</p>
            <button type="button" class="secondary owner-home-quick-action"
              data-action="replace" ${activeForActions.length?'':'disabled'}>Reemplazar vehículo</button>
          </article>
          <article class="card owner-home-quick-card">
            <h3>Avisar permanencia</h3>
            <p>¿Viaje o avería? Indicá las fechas previstas y solicitá autorización a Administración.</p>
            <button type="button" class="secondary owner-home-quick-action"
              data-action="longstay" ${activeForActions.length?'':'disabled'}>Avisar permanencia</button>
          </article>
        </div>
      </section>
      ${attention.length?`<section class="summary-section owner-home-attention-section">
        <div class="head"><h2>Requiere tu atención</h2></div>
        <div class="owner-home-attention-list">
          ${attention.map((item,i)=>`<article class="card owner-home-attention-item">
            <div><h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p></div>
            <button type="button" class="secondary owner-home-attention-action"
              data-attention-index="${i}">${esc(item.cta)}</button>
          </article>`).join('')}
        </div>
      </section>`:''}
      <div id="owner-editor"></div>
    `;

    document.querySelectorAll('[data-owner-summary]').forEach(el=>{
      el.onclick=()=>{
        const a=el.dataset.ownerSummary;

        if(a==='housing'){
          go('ownerHousing');
          return;
        }

        if(a==='vehicles'){
          delete state.cache.ownerHousingFilter;
          go('ownerVehicles');
          return;
        }

        if(a==='vehicles-slot'){
          state.cache.ownerVehiclePreset={slot:'Con slot'};
          go('ownerVehicles');
          return;
        }

        if(a==='vehicles-moto'){
          state.cache.ownerVehiclePreset={vehicleClass:'Moto'};
          go('ownerVehicles');
          return;
        }

        if(a==='requests'){
          state.cache.ownerNavPreset={
            view:'ownerRequests',
            filter:'pending'
          };
          go('ownerRequests');
          return;
        }

        if(a==='incidents'){
          state.cache.ownerNavPreset={
            view:'ownerIncidents',
            filter:'open'
          };
          go('ownerIncidents');
          return;
        }

        if(a==='longstay'){
          state.cache.ownerNavPreset={
            view:'ownerRequests',
            type:'PERMANENCIA_PROLONGADA'
          };
          go('ownerRequests');
        }
      };
    });

    document.querySelectorAll('.owner-home-house-vehicles').forEach(b=>{
      b.onclick=()=>{
        state.cache.ownerHousingFilter=b.dataset.id;
        go('ownerVehicles');
      };
    });

    document.querySelectorAll('.owner-home-house-add').forEach(b=>{
      b.onclick=()=>{
        state.cache.ownerHousingFilter=b.dataset.id;
        state.cache.ownerAddVehicleAfterNav=b.dataset.id;
        go('ownerVehicles');
      };
    });
    document.querySelectorAll('.owner-home-house-exchange').forEach(button=>{
      button.onclick=()=>{
        const house=houses.find(h=>h.ID_Vivienda===button.dataset.id);
        if(house)ownerHomeSwapWizard(house,vs);
      };
    });
    document.querySelectorAll('.owner-home-slot-qr').forEach(button=>{
      button.onclick=()=>{
        const vehicle=vs.find(v=>v.ID_Vehiculo===button.dataset.vehicleId);
        if(vehicle&&vehicle.Estado==='Activo'&&vehicle.Tipo!=='Moto'&&
           ['1','2'].includes(String(vehicle.Slot||''))&&
           vehicle.QR_Estado==='Activo'&&vehicle.QR_Token)ownerQr(vehicle);
      };
    });
    document.querySelectorAll('.owner-home-quick-action').forEach(button=>{
      button.onclick=()=>{
        const action=button.dataset.action,eligible=activeForActions;
        const editor=$('#owner-editor');
        const title=action==='temporary'?'Asignar vehículo temporal'
          :action==='replace'?'Reemplazar vehículo':'Avisar permanencia';
        editor.innerHTML=`<section class="card owner-home-action-picker">
          <div class="head"><h3>${title}</h3>
            <button type="button" class="secondary" id="owner-home-picker-close">Cerrar</button></div>
          <p>Seleccioná el vehículo activo sobre el que querés realizar la gestión.</p>
          <div class="actions">
          ${eligible.map(v=>`<button type="button" class="secondary owner-home-select-vehicle"
            data-vehicle-id="${esc(v.ID_Vehiculo)}" ${action==='longstay'&&pendingFor(v,'PERMANENCIA_PROLONGADA')?'disabled':''}>${esc(v.MatriculaHabitual)}${action==='longstay'&&pendingFor(v,'PERMANENCIA_PROLONGADA')?' · Solicitud abierta':''}</button>`).join('')}
          </div></section>`;
        $('#owner-home-picker-close').onclick=()=>editor.innerHTML='';
        document.querySelectorAll('.owner-home-select-vehicle').forEach(select=>{
          select.onclick=()=>{
            const v=eligible.find(item=>item.ID_Vehiculo===select.dataset.vehicleId);
            if(!v||v.Estado!=='Activo')return;
            if(action==='replace')ownerReplaceVehicle(v);
            else if(action==='longstay')ownerLongStayRequest(v);
            else temporaryPeriodsPanel(v,ownerVehicles);
          };
        });
        editor.scrollIntoView({behavior:'smooth',block:'start'});
      };
    });
    document.querySelectorAll('.owner-home-attention-action').forEach(button=>{
      button.onclick=()=>{
        const item=attention[Number(button.dataset.attentionIndex)];
        if(!item)return;
        if(item.kind==='reactivate')ownerRequest(item.v,'REACTIVACION_VEHICULO');
        else if(item.kind==='renew')ownerRequest(item.v,'RENOVACION_QR');
        else {
          state.cache.ownerHousingFilter=item.v.ID_Vivienda;
          go('ownerVehicles');
        }
      };
    });


  }catch(e){
    err(e);
  }
}
