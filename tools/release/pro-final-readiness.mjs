import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';

function migrations(ref) {
  const text=execFileSync('git',['ls-tree','-r','--name-only',ref,'--','supabase/migrations'],{
    encoding:'utf8',timeout:20000
  });
  return new Map(text.split(/\r?\n/).filter(path=>
    /^supabase\/migrations\/\d{14}_[^/]+\.sql$/.test(path)
  ).map(path=>[path.slice('supabase/migrations/'.length, 'supabase/migrations/'.length+14),path]));
}
const [main,pre]=[migrations('origin/main'),migrations('origin/supabase-poc')];
const onlyPre=[...pre].filter(([version])=>!main.has(version));
const onlyMain=[...main].filter(([version])=>!pre.has(version));
const f07=['20261223170000','20261223173000','20261223180000','20261223181000'];
for(const version of f07){
  assert.ok(pre.has(version),'Missing PRE F07.1 migration '+version);
}
const lines=[
 '# PRO / PRE migration source inventory — READ ONLY',
 '',
 '| Property | Value |',
 '|---|---:|',
 '| main migration files | '+main.size+' |',
 '| PRE migration files | '+pre.size+' |',
 '| PRE-only versions | '+onlyPre.length+' |',
 '| main-only versions | '+onlyMain.length+' |',
 '',
 '## F07.1 versions (database state requires separate remote verification)',
 ...f07.map(version=>'- '+version+': main='+main.has(version)+', PRE='+pre.has(version)),
 '',
 '## Present in PRE but absent from main',
 ...onlyPre.map(([version,path])=>'- '+version+' — '+path),
 '',
 '## Present in main but absent from PRE',
 ...(onlyMain.length?onlyMain.map(([version,path])=>'- '+version+' — '+path):['None']),
 '',
 'This is a Git-file inventory only. DO NOT run db push or repair from this report.'
];
const markdown=lines.join('\n')+'\n';
console.log(markdown);
if(process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,markdown);
