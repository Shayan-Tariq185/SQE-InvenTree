import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Fresh check label required');
const output=path.join(root,'sqe/evidence/checks',label);fs.mkdirSync(output);
const prefix=['compose','-f','sqe/compose.yml','exec','-T','server','/sqe-data/team-lint-deps/bin/ruff'];
const targets=['sqe/scripts','tools','tests/team/m1','src/backend/InvenTree/order/models.py'];
const checks=[['ruff-check',['check','--no-cache','--force-exclude','--preview','--output-format','json',...targets]],
 ['ruff-format',['format','--no-cache','--check','--force-exclude','--preview',...targets]]];
const results=[];
for(const [name,args] of checks){
 const started=new Date().toISOString();
 const result=spawnSync('docker',[...prefix,...args],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true});
 fs.writeFileSync(path.join(output,`${name}.stdout`),result.stdout??'');
 fs.writeFileSync(path.join(output,`${name}.stderr`),result.stderr??'');
 const record={name,started,finished:new Date().toISOString(),exitCode:result.status,command:['docker',...prefix,...args]};
 if(name==='ruff-check'){
  try{const issues=JSON.parse(result.stdout);record.issueCount=issues.length;record.rules=Object.fromEntries([...new Set(issues.map(x=>x.code))].map(code=>[code,issues.filter(x=>x.code===code).length]));}catch{}
 }
 results.push(record);console.log(JSON.stringify(record));
}
fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify({kind:'Read-only checks; no source formatting changed',results},null,2));
process.exitCode=results.every(result=>result.exitCode===0)?0:1;
