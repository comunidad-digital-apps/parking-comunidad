/* Canonical incident report layout, with injected dependencies. */
async function renderOfficialIncidentPdf(row,housingLabel='',deps={}){
  const {JsPDF,appDisplayName,incidentPdfImage,strictPhotos=false,shortDateTime,parkingScore,
    parkingComplianceActiveRules,parkingMadridDateTime,incidentPhotoUrls}=deps;
  if(typeof JsPDF!=='function')throw new Error('jsPDF constructor required');
  const doc=new JsPDF({unit:'mm',format:'a4',orientation:'portrait'});
  // A later historical issue needs its own printable footer band. Existing
  // sealed/original reports retain their exact prior pagination and layout.
  const historicalReissue=deps.historicalReissue===true;
  const historicalCorrection=deps.historicalCorrection===true;
  const pageW=210,pageH=297,left=16,right=16,contentW=178;
  const bottom=historicalReissue?25:17;
  const green=[31,103,84],dark=[25,38,48],muted=[100,116,139],line=[226,232,240],soft=[246,248,250],softGreen=[240,248,244];
  const incidentUuid=String(row.ID_Incidencia||'').trim().toUpperCase();
  const shortId=/^[0-9A-F]{8}-[0-9A-F-]{27,}$/.test(incidentUuid)?`${incidentUuid.slice(0,8)}-${incidentUuid.slice(-8)}`:(incidentUuid||'SIN-ID');
  const officialName=String(appDisplayName()||'Parking Comunidad').replace(/^Urbanizacion\b/i,'Urbanización');
  const clean=v=>String(v??'').trim();
  const formatOrigin=v=>{
    const x=clean(v);
    if(x.toUpperCase()==='MATRICULA')return 'Matrícula';
    if(x.toUpperCase()==='QR')return 'QR';
    return x||'Manual';
  };
  let y=16;

  const newPage=(title='')=>{
    doc.addPage();y=16;
    if(title){
      doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...green);
      doc.text(`INC-${shortId} · ${clean(row.MatriculaObservada||row.MatriculaInfraccion||'')}`,left,10);
      doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
      doc.text(title,pageW-right,10,{align:'right'});
      doc.setDrawColor(...line);doc.line(left,13,pageW-right,13);
      y=21;
    }
  };
  const need=h=>{if(y+h>pageH-bottom)newPage('Continuación del expediente')};

  const heading=(title,subtitle='')=>{
    need(13);
    doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...dark);
    doc.text(String(title).toUpperCase(),left,y);
    if(subtitle){
      doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(...muted);
      doc.text(subtitle,pageW-right,y,{align:'right'});
    }
    y+=3;doc.setDrawColor(...line);doc.line(left,y,pageW-right,y);y+=6;
  };

  const metricCards=items=>{
    const gap=4,w=(contentW-gap*3)/4,h=18;
    need(h+5);
    items.slice(0,4).forEach((item,i)=>{
      const x=left+i*(w+gap);
      doc.setFillColor(...soft);doc.setDrawColor(...line);
      doc.roundedRect(x,y,w,h,2,2,'FD');
      doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
      doc.text(String(item[0]),x+3,y+5);
      doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...dark);
      doc.text(doc.splitTextToSize(String(item[1]||''),w-6).slice(0,2),x+3,y+11);
    });
    y+=h+6;
  };

  const fields=(pairs,{cols=2,gap=8}={})=>{
    const colW=(contentW-gap*(cols-1))/cols;
    for(let i=0;i<pairs.length;i+=cols){
      const group=pairs.slice(i,i+cols);
      if(!group.some(p=>clean(p?.[1])))continue;
      const heights=group.map(p=>{
        if(!p||!clean(p[1]))return 0;
        return 6+Math.max(1,doc.splitTextToSize(clean(p[1]),colW-2).length)*4;
      });
      const rowH=Math.max(12,...heights);need(rowH);
      group.forEach((p,j)=>{
        if(!p||!clean(p[1]))return;
        const x=left+j*(colW+gap);
        doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
        doc.text(String(p[0]),x,y);
        doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...dark);
        doc.text(doc.splitTextToSize(clean(p[1]),colW-2),x,y+4.5);
      });
      y+=rowH;
    }
  };

  const paragraph=(text,{size=9,space=5,maxWidth=contentW}={})=>{
    const value=clean(text);if(!value)return;
    const lines=doc.splitTextToSize(value,maxWidth);
    need(lines.length*4+space);
    doc.setFont('helvetica','normal');doc.setFontSize(size);doc.setTextColor(...dark);
    doc.text(lines,left,y);y+=lines.length*4+space;
  };

  const narrativeInset=7; // mm: sangría a ambos lados, sin recuadro
  const narrativeLineH=4.3;
  const narrativeBox=(text,{size=8.8,space=5}={})=>{
    const value=clean(text);if(!value)return;
    doc.setFont('helvetica','normal');doc.setFontSize(size);
    const lines=doc.splitTextToSize(value,contentW-2*narrativeInset);
    const h=lines.length*narrativeLineH+3.5
    need(h+space);
    doc.setFont('helvetica','normal');doc.setFontSize(size);doc.setTextColor(...dark);
    doc.text(lines,left+narrativeInset,y+3.3);
    y+=h+space;
  };

  const photoGrid=async(urls,captionPrefix,{height=50}={})=>{
    const list=[...new Set((urls||[]).filter(Boolean))];
    if(!list.length)return;
    const gap=7,w=(contentW-gap)/2,cap=5;
    for(let i=0;i<list.length;i+=2){
      const pair=list.slice(i,i+2),rowH=height+cap+4;
      need(rowH);
      const loaded=await Promise.all(pair.map(incidentPdfImage));
      loaded.forEach((data,j)=>{
        if(strictPhotos&&!data)throw new Error('OFFICIAL_PDF_PHOTO_UNAVAILABLE');
        const x=left+j*(w+gap);
        doc.setFillColor(250,251,252);doc.setDrawColor(...line);
        doc.roundedRect(x,y,w,height,2,2,'FD');
        let rendered=false;
        if(data){
          try{
            const prop=doc.getImageProperties(data);
            const scale=Math.min((w-2)/prop.width,(height-2)/prop.height);
            const rw=prop.width*scale,rh=prop.height*scale;
            doc.addImage(data,prop.fileType||'JPEG',x+(w-rw)/2,y+(height-rh)/2,rw,rh,undefined,'FAST');
            rendered=true;
          }catch(error){if(strictPhotos)throw error;}
        }
        if(!rendered){doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...muted);doc.text('Imagen no disponible',x+w/2,y+height/2,{align:'center'});}
        doc.setFont('helvetica','bold');doc.setFontSize(7);doc.setTextColor(...muted);
        doc.text(`${captionPrefix} ${i+j+1}`,x,y+height+4);
      });
      y+=rowH;
    }
  };

  const auditLine=(label,date)=>{
    doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(...dark);
    doc.text(label,left+4,y);
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...muted);
    doc.text(shortDateTime(date),pageW-right-4,y,{align:'right'});
    y+=6;
  };

  const followupBlockHeight=(f,photoCount)=>{
    const obs=clean(f?.Observacion||'');
    doc.setFont('helvetica','normal');doc.setFontSize(8.4);
    const obsH=(obs?doc.splitTextToSize(obs,contentW-2*narrativeInset).length*narrativeLineH+3.5:0)+4;
    return 12+18+obsH+(photoCount?55:0)+7;
  };

  const resolutionBox=()=>{
    const comment=clean(row.ComentarioCierre)||'Sin comentario de cierre.';
    doc.setFont('helvetica','normal');doc.setFontSize(8.5);
    const lines=doc.splitTextToSize(comment,contentW-2*narrativeInset);
    const h=25+lines.length*narrativeLineH;
    need(h+2);
    let yy=y+4;
    doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(...green);
    doc.text('RESOLUCIÓN',left,yy);
    if(row.Estado==='Cerrada'){
      doc.setFillColor(...green);doc.roundedRect(pageW-right-32,y+1,26,7,3.5,3.5,'F');
      doc.setTextColor(255,255,255);doc.setFontSize(8);
      doc.text('CERRADA',pageW-right-19,y+5.7,{align:'center'});
    }
    yy+=7;
    doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
    doc.text('Acción realizada',left,yy);
    doc.text('Fecha y hora',left+100,yy);
    yy+=4.5;
    doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...dark);
    doc.text(clean(row.AccionCierre)||'Sin actuación',left,yy);
    doc.text(shortDateTime(row.FechaCierre),left+100,yy);
    yy+=7;
    doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...dark);
    doc.text(lines,left+narrativeInset,yy+2);
    y+=h+2;
  };

  doc.setFillColor(...green);doc.rect(0,0,pageW,29,'F');
  doc.setFont('helvetica','bold');doc.setFontSize(16);doc.setTextColor(255,255,255);
  doc.text('INFORME DE INCIDENCIA',left,11);
  doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(228,244,238);
  doc.text(officialName,left,18);
  doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(255,255,255);
  doc.text(`INC-${shortId}`,pageW-right,11,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(7.5);
  doc.text(row.Estado==='Cerrada'?'INFORME FINAL':'INFORME PROVISIONAL',pageW-right,18,{align:'right'});
  y=36;

  metricCards([
    ['Matrícula',row.MatriculaObservada||row.MatriculaInfraccion||'—'],
    ['Estado',row.Estado||'Abierta'],
    ['Prioridad',row.Prioridad||'Normal'],
    ['Intentos',row.Intentos||1]
  ]);

  heading('Datos del expediente');
  fields([
    ['Fecha y hora de apertura',shortDateTime(row.FechaHora)],
    ['Vivienda',housingLabel||''],
    ['Tipo',row.Tipo||''],
    ['Situación',row.Situacion||''],
    ['Causa',row.Causa||''],
    ['Origen',formatOrigin(row.OrigenControl)],
    ['Matrícula habitual',row.MatriculaHabitualOrigen||row.MatriculaHabitualVehiculo||''],
    ['Tipo de vehículo',row.TipoVehiculoOrigen||row.TipoVehiculo||''],
    ['Estado al crear',row.EstadoVehiculoOrigen||''],
    ['Slot origen',row.SlotOrigen||'']
  ]);

  heading('Hechos registrados',shortDateTime(row.FechaHora));
  narrativeBox(row.Descripcion||'Sin descripción.',{size:8.8,textWidth:158,space:6});

  if(row.MatriculaAutorizada||row.MatriculaRelacionada){
    heading('Identificación y vehículos relacionados');
    fields([['Matrícula asociada al QR',row.MatriculaAutorizada||''],['Matrícula relacionada',row.MatriculaRelacionada||'']]);
  }
  const initial=incidentPhotoUrls(row);
  if(initial.length){
    heading('Evidencias iniciales',`${initial.length} archivo${initial.length===1?'':'s'}`);
    await photoGrid(initial,'Evidencia',{height:54});
  }

  const followups=Array.isArray(row.Seguimientos)?row.Seguimientos:[];
  if(followups.length){
    newPage('Cronología del expediente');
    heading('Seguimientos',`${followups.length} seguimiento${followups.length===1?'':'s'}`);

    for(const f of followups){
      const fp=incidentPhotoUrls(f);
      const estimated=followupBlockHeight(f,fp.length);
      if(y+estimated>pageH-bottom)newPage('Cronología del expediente');

      auditLine(`Seguimiento · intento ${f.NumeroIntento||''}`,f.FechaHora);
      fields([
        ['Situación',f.Situacion||''],
        ['Matrícula observada',f.MatriculaObservada||''],
        ['Matrícula QR',f.MatriculaAutorizada||'']
      ],{cols:3,gap:6});
      narrativeBox(f.Observacion||'',{size:8.4,textWidth:158,space:4});

      if(fp.length){
        await photoGrid(fp,`Intento ${f.NumeroIntento||''} · Evidencia`,{height:46});
      }
      y+=1.5;
    }
  }else{
    newPage('Resolución del expediente');
  }

  heading('Impacto en el índice de cumplimiento');
  const persistedPoints=Number(row.CompliancePoints);
  if(row.Estado==='Cerrada'&&row.CompliancePoints!==null&&row.CompliancePoints!==undefined&&row.CompliancePoints!==''&&Number.isFinite(persistedPoints)){
    fields([['Resultado registrado',row.ComplianceOutcome||'Cierre registrado'],
      ['Descuento del expediente',`${persistedPoints} puntos`],
      ['Versión de reglas',row.ComplianceRuleVersion||'No informada'],
      ['Fecha del cálculo',row.ComplianceScoredAt?shortDateTime(row.ComplianceScoredAt):'No informada']]);
  }else if(row.Estado!=='Cerrada'){
    const preview=parkingScore([row],{rules:parkingComplianceActiveRules()});
    fields([['Descuento estimado del expediente',`${preview.raw} puntos`],
      ['Estado del cálculo','Provisional · no consolidado']]);
  }else{paragraph('No consta un resultado de cumplimiento consolidado para este cierre.');}
  if(row.Estado==='Cerrada'){
    resolutionBox();
  }else{
    need(20);
    doc.setFillColor(255,248,235);doc.setDrawColor(245,215,160);
    doc.roundedRect(left,y,contentW,17,3,3,'FD');
    doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(180,83,9);
    doc.text('INCIDENCIA ABIERTA',left+6,y+6);
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...dark);
    doc.text('Pendiente de resolución.',left+6,y+12);
    y+=23;
  }

  const traceRows=[
    ['Incidencia registrada',row.FechaHora],
    ...followups.map(f=>[`Seguimiento · intento ${f.NumeroIntento||''}`,f.FechaHora]),
    ...(row.Estado==='Cerrada'&&row.FechaCierre?[['Resolución',row.FechaCierre]]:[])
  ];
  const traceRowH=4.1;
  const traceHeight=8+traceRows.length*traceRowH+2;
  if(y+traceHeight>pageH-bottom)newPage('Trazabilidad del expediente');
  doc.setFont('helvetica','bold');doc.setFontSize(8.6);doc.setTextColor(...dark);
  doc.text('TRAZABILIDAD DEL EXPEDIENTE',left,y);
  y+=2.5;doc.setDrawColor(...line);doc.line(left,y,pageW-right,y);y+=4.2;
  traceRows.forEach(([label,date])=>{
    doc.setFont('helvetica','normal');doc.setFontSize(7.4);doc.setTextColor(...dark);
    doc.text(label,left+2,y);
    doc.setTextColor(...muted);
    doc.text(shortDateTime(date),pageW-right-2,y,{align:'right'});
    y+=traceRowH;
  });
  y+=1.5;

  const total=doc.getNumberOfPages();
  const generated=parkingMadridDateTime(deps.generatedAt||new Date());
  for(let p=1;p<=total;p++){
    doc.setPage(p);
    if(historicalReissue){
      // These two lines occupy the reserved 272..285mm band and cannot
      // overlap the green cover header, the continuation header or body.
      const historicLabel=historicalCorrection
        ? 'INFORME HISTORICO RECTIFICADO V2 - NO ES SELLO ORIGINAL'
        : 'INFORME HISTORICO - EMISION POSTERIOR - NO ES SELLO ORIGINAL';
      doc.setFont('helvetica','bold');doc.setFontSize(7.2);
      doc.setTextColor(142,70,26);
      doc.text(historicLabel,pageW/2,pageH-20,{align:'center'});
      doc.setFont('helvetica','normal');doc.setFontSize(6.7);
      doc.text('Fecha real de emision: '+generated,pageW/2,pageH-16,{align:'center'});
    }
    doc.setDrawColor(...line);doc.line(left,pageH-12,pageW-right,pageH-12);
    doc.setFont('helvetica','normal');doc.setFontSize(6.7);doc.setTextColor(...muted);
    doc.text(`${officialName} · INC-${shortId} · ${generated}`,left,pageH-7);
    doc.text(`Página ${p} de ${total}`,pageW-right,pageH-7,{align:'right'});
  }

  return doc;
}

// Same classic-renderer implementation is imported by Deno without cloning it.
globalThis.ParkingOfficialRenderer=renderOfficialIncidentPdf;
