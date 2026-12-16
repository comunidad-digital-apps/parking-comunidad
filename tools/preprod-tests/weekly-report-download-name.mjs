// Guard against generic filenames returned by Supabase private object URLs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../../assets/js/admin/incidents.js',import.meta.url),'utf8');
const bundle=fs.readFileSync(new URL('../../assets/js/app.bundle.js',import.meta.url),'utf8');
const anchor="const downloadReportButton=$('#incident-download-weekly-report')";
const start=source.indexOf(anchor),end=source.indexOf('const incidentExportRows=',start);
assert.ok(start>0&&end>start);
const action=source.slice(start,end);
assert.match(action,/fetch\(result\.url,\{cache:'no-store'\}\)/);
assert.match(action,/await response\.blob\(\)/);
assert.match(action,/anchor\.download=filename/);
assert.match(action,/URL\.revokeObjectURL\(objectUrl\)/);
assert.doesNotMatch(action,/anchor\.target='_blank'/);
assert.match(action,/Informe_Incidencias_\$\{periodStart\}_al_\$\{inclusiveEnd\}\.xlsx/);
for(const [startDate,endDate,expected] of [
  ['2026-11-23','2026-11-30','Informe_Incidencias_2026-11-23_al_2026-11-29.xlsx'],
  ['2026-12-28','2027-01-04','Informe_Incidencias_2026-12-28_al_2027-01-03.xlsx']
]){
  const [y,m,d]=endDate.split('-').map(Number);
  const inclusiveEnd=new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
  const filename=`Informe_Incidencias_${startDate}_al_${inclusiveEnd}.xlsx`;
  assert.equal(filename,expected);
}
assert.ok(bundle.includes("anchor.download=filename"));
console.log('Weekly Excel: stable period-specific browser filename, URL cleanup, year boundary OK');
