// Apply repository-pinned formatting/import fixes to auxiliary Python code only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const label=process.argv[2];if(!label||!/^\w[\w-]*$/.test(label))throw Error('Fresh label required');
const output=path.join(root,'sqe/evidence/checks',label),backup=path.join(root,'sqe/.runtime/style-originals',label);
fs.mkdirSync(output);fs.mkdirSync(backup,{recursive:true});
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(path.join(dir,entry.name)):[path.join(dir,entry.name)]);}
const targets=['sqe/scripts','tools'];
const inputs=targets.flatMap(dir=>files(path.join(root,dir))).filter(file=>file.endsWith('.py'));
const before={};
for(const file of inputs){const relative=path.relative(root,file);const target=path.join(backup,relative);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);before[relative]=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');}
const prefix=['run','--rm','--volumes-from','sqe-member3-server-1:ro',
 '--mount',`type=bind,source=${root},target=/repo`,'--workdir','/repo',
 '--entrypoint','/sqe-data/team-lint-deps/bin/ruff','sqe-inventree:baseline'];
const commands=[['safe-fixes',['check','--no-cache','--force-exclude','--preview','--fix','--output-format','json',...targets]],
 ['docstring-layout',['check','--no-cache','--force-exclude','--preview','--fix','--unsafe-fixes','--select','D205,D212,D415',...targets]],
 ['format',['format','--no-cache','--force-exclude','--preview',...targets]]];
const results=[];
for(const [name,args] of commands){const result=spawnSync('docker',[...prefix,...args],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true});fs.writeFileSync(path.join(output,`${name}.stdout`),result.stdout??'');fs.writeFileSync(path.join(output,`${name}.stderr`),result.stderr??'');results.push({name,exitCode:result.status});console.log(JSON.stringify(results.at(-1)));}
const after=Object.fromEntries(inputs.map(file=>[path.relative(root,file),crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')]));
fs.writeFileSync(path.join(output,'changes.json'),JSON.stringify({scope:'Auxiliary Python scripts/tools only; backend model source untouched',before,after,results},null,2));
process.exitCode=results.at(-1).exitCode??1;
