// Fail-closed Apps Script MailApp bridge. Copy with LegacyBridge.gs and
// OperationalEmailTemplates.preview.gs into the SAME Apps Script project.
// No autonomous trigger. Never install to the live deployment without review.
// Secrets and allowlists live ONLY in Script Properties, not in this file.
const PARKING_OPERATIONAL_MAIL_ACTION='mail.outbox.send';
const PARKING_OPERATIONAL_MAX_ATTACH_BYTES=12*1024*1024;
function parkingMailAppVerify_(body) {
  if (!body||body.action!==PARKING_OPERATIONAL_MAIL_ACTION)throw new Error('Unsupported mail action');
  var p=PropertiesService.getScriptProperties();
  var secret=p.getProperty('PARKING_MAILAPP_BRIDGE_SECRET')||'';
  if (secret.length<32)throw new Error('Mail bridge secret missing');
  var ts=String(body.ts||''),nonce=String(body.nonce||''),
      raw=String(body.payloadJson||''),sig=String(body.signature||'').toLowerCase();
  if (!/^\d{10}$/.test(ts)||Math.abs(Date.now()/1000-Number(ts))>300)throw new Error('Expired mail signature');
  if (!/^[a-zA-Z0-9-]{16,100}$/.test(nonce)||!/^[a-f0-9]{64}$/.test(sig))throw new Error('Invalid mail signature');
  var msg=[ts,nonce,PARKING_OPERATIONAL_MAIL_ACTION,raw].join('\n');
  var want=parkingBridgeHex_(Utilities.computeHmacSha256Signature(msg,secret));
  if(!parkingBridgeConstantTimeEq_(want,sig))throw new Error('Invalid mail signature');
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  try {
    var cache=CacheService.getScriptCache(),key='PARKING_MAIL_NONCE_'+nonce;
    if(cache.get(key))throw new Error('Replayed mail request');
    cache.put(key,'1',600);
  }finally{lock.releaseLock()}
  var payload=parkingBridgeParseJson_(raw,null);
  if(!payload||typeof payload!=='object'||Array.isArray(payload))throw new Error('Invalid payload');
  return payload;
}
function parkingMailAppValidate_(payload) {
  var props=PropertiesService.getScriptProperties();
  var id=String(payload.outboxId||''),to=String(payload.recipient||'').trim().toLowerCase();
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))throw new Error('Invalid outbox ID');
  if(!/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(to))throw new Error('Invalid recipient');
  var allow=String(props.getProperty('PARKING_MAILAPP_ALLOWED_EMAILS')||'')
    .toLowerCase().split(',').map(function(x){return x.trim()}).filter(Boolean);
  if(allow.indexOf(to)<0)throw new Error('Recipient not allowed');
  var event=payload.event||{};
  if(!event||typeof event!=='object'||Array.isArray(event))throw new Error('Invalid event');
  var name=String(event.eventType||'');
  if(['incident.created','incident.closed','request.created','request.resolved','weekly.report'].indexOf(name)<0)
    throw new Error('Invalid event type');
  var message=parkingMailTemplatePreview_(event);
  if(message.subject.length>200||message.textBody.length>200000||message.htmlBody.length>200000)
    throw new Error('Message size limit');
  var rawFiles=payload.attachments||[];
  if(!Array.isArray(rawFiles)||rawFiles.length>1)throw new Error('Invalid attachments');
  if(name==='incident.closed'||name==='weekly.report'){
    if(rawFiles.length!==1)throw new Error('Required attachment missing');
  } else if(rawFiles.length)throw new Error('Unexpected attachment');
  var total=0;
  var attachments=rawFiles.map(function(x){
    var filename=String(x&&x.filename||''),encoded=String(x&&x.content||'');
    var expected=name==='weekly.report'?'Informe_semanal.xlsx':'Informe_incidencia.pdf';
    if(filename!==expected||encoded.length%4!==0||!/^[a-zA-Z0-9+/]*={0,2}$/.test(encoded))
      throw new Error('Invalid attachment');
    var bytes=Utilities.base64Decode(encoded);total+=bytes.length;
    if(total>PARKING_OPERATIONAL_MAX_ATTACH_BYTES)throw new Error('Attachment size limit');
    if(name==='incident.closed'){
      if(bytes.length<8||String.fromCharCode.apply(null,bytes.slice(0,5))!=='%PDF-')
        throw new Error('PDF signature missing');
    }else if(name==='weekly.report'&&(bytes[0]!==80||bytes[1]!==75))
      throw new Error('XLSX signature missing');
    return Utilities.newBlob(bytes,filename.endsWith('.pdf')?'application/pdf':
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',filename);
  });
  return {id:id,to:to,message:message,attachments:attachments};
}
function parkingOperationalMailAppHandle_(body){
  var payload=parkingMailAppVerify_(body),mail=parkingMailAppValidate_(payload);
  var props=PropertiesService.getScriptProperties();
  if(props.getProperty('PARKING_MAILAPP_ENABLED')!=='true'||
     props.getProperty('PARKING_MAILAPP_LIVE_ENABLED')!=='true')
    return parkingBridgeJson_(200,{ok:true,accepted:false,simulated:true,deliveryConfirmed:false});
  if(MailApp.getRemainingDailyQuota()<1)throw new Error('MailApp quota exceeded');
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  var key='PARKING_MAILAPP_OUTBOX_'+mail.id.toLowerCase();
  try {
    if(props.getProperty(key)!==null)throw new Error('Already reserved: manual reconciliation required');
    // Durable reservation before any potentially ambiguous external send.
    props.setProperty(key,JSON.stringify({state:'reserved',at:new Date().toISOString()}));
  }finally{lock.releaseLock()}
  try {
    MailApp.sendEmail({to:mail.to,subject:mail.message.subject,
      body:mail.message.textBody,htmlBody:mail.message.htmlBody,
      attachments:mail.attachments,name:'Parking Comunidad · No responder'});
  }catch(_err){
    try{props.setProperty(key,JSON.stringify({state:'ambiguous',at:new Date().toISOString()}))}catch(_ignored){}
    throw new Error('MailApp result uncertain: no automatic retry');
  }
  try{props.setProperty(key,JSON.stringify({state:'accepted',at:new Date().toISOString()}))}catch(_ignored){}
  return parkingBridgeJson_(200,{ok:true,accepted:true,
    acceptanceId:'mailapp-accepted:'+mail.id,deliveryConfirmed:false});
}
