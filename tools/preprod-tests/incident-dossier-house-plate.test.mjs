import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const admin=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');

test('housing dossiers show only assigned housing label; attribution remains in detail note',()=>{
  const match=admin.match(/const incidentHouse=r=>(\{[\s\S]*?\n    \});\n    let groupByHousing/);
  assert.ok(match,'incidentHouse formatter found');
  const label=vm.runInNewContext('(r)=>'+match[1],{
    housingMap:{home:{display:'Bloque 7, 1 B'}},
    recordHousingLabel:(_row,home)=>home?.display||'Sin vivienda identificada',
    uiText:value=>value
  });
  assert.equal(label({ID_Vivienda:'home',ViviendaAtribuidaManualmente:true}),'Bloque 7, 1 B');
  assert.equal(label({ID_Vivienda:'home',ViviendaAtribuidaPosteriormente:true}),'Bloque 7, 1 B');
  assert.equal(label({ID_Vivienda:'home'}),'Bloque 7, 1 B');
  assert.match(admin,/Vivienda atribuida manualmente con posterioridad/);
  assert.match(admin,/No identifica al responsable en la fecha del hecho/);
});

test('each open and resolved incident in the housing dossier displays its own plate',()=>{
  const match=admin.match(/const dossierIncidentItem=\(r,closed\)=>(\{[^\n]*\});\n    const showDossier/);
  assert.ok(match,'dossier item renderer found');
  const render=vm.runInNewContext('((r,closed)=>'+match[1]+')',{
    relationCount:()=>0,lastActivity:()=>'',incidentPlate:r=>r.MatriculaInfraccion||'SIN MATRÍCULA',
    shortDateTime:()=> '22/12/2026 10:00',
    esc:value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  });
  const a=render({ID_Incidencia:'id-open',Tipo:'Estacionamiento o ubicación indebida',MatriculaInfraccion:'7008MSC',Estado:'Abierta'},false);
  const b=render({ID_Incidencia:'id-closed',Tipo:'Matrícula no registrada',MatriculaInfraccion:'84MSTL',Estado:'Cerrada'},true);
  assert.match(a,/<b>7008MSC<\/b>/);
  assert.match(b,/<b>84MSTL<\/b>/);
  assert.match(a,/Estacionamiento o ubicación indebida/);
  assert.match(b,/Matrícula no registrada/);
  assert.match(b,/is-closed/);
  assert.doesNotMatch(a,/84MSTL/);
});

test('incident type is a readable standalone heading between plate and situation',()=>{
  const text=admin.match(/const dossierIncidentItem=\(r,closed\)=>(\{[^\n]*\});\n    const showDossier/)?.[1];
  assert.ok(text,'dossier item renderer found');
  const html=vm.runInNewContext('((r,closed)=>'+text+')',{
    relationCount:()=>0,lastActivity:()=>'',incidentPlate:row=>row.MatriculaInfraccion||'SIN MATRÍCULA',
    shortDateTime:()=> '22/12/2026 10:00',esc:v=>String(v??'')
  })({ID_Incidencia:'id',Tipo:'Estacionamiento o ubicación indebida',Situacion:'Bloquea acceso / vías',MatriculaInfraccion:'7027JWZ'},false);
  assert.match(html,/<b>7027JWZ<\/b><strong class="incident-dossier-item-type">Estacionamiento o ubicación indebida<\/strong><span>Bloquea acceso \/ vías<\/span>/);
  const css=fs.readFileSync(new URL('../../assets/css/app.css',import.meta.url),'utf8');
  assert.match(css,/\.incident-dossier-item-title\{[^}]*flex-direction:column/);
  assert.match(css,/\.incident-dossier-item-type\{[^}]*font-size:1rem/);
});
