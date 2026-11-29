import fs from 'node:fs';
import path from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const [mode,label]=process.argv.slice(2);
if(!['prepare','execute'].includes(mode)||!label||!/^\w[\w-]*$/.test(label))throw Error('Mode and safe label required');
const output=path.join(root,'sqe/evidence/member1',label);
if(mode==='prepare')fs.mkdirSync(output);
const receipt=path.join(output,`${mode}-execution.json`);
if(fs.existsSync(receipt))throw Error('Execution evidence already exists');
const args=['compose','-f','sqe/compose.yml','exec','-T','-e','PYTHONPATH=/sqe-data/team-standard-tools',
 'server','python','sqe/scripts/cosmic-member1.py',mode,label];
const started=new Date().toISOString();
const log=fs.createWriteStream(path.join(output,`${mode}.log`));
const child=spawn('docker',args,{cwd:root,windowsHide:true});
for(const stream of [child.stdout,child.stderr])stream.on('data',data=>{log.write(data);process.stdout.write(data);});
child.on('close',code=>{
 log.end();fs.writeFileSync(receipt,JSON.stringify({started,finished:new Date().toISOString(),command:['docker',...args],exitCode:code},null,2));
 try{
  execFileSync('docker',['compose','-f','sqe/compose.yml','exec','-T','server','python','sqe/scripts/export-cosmic-reports.py',label,mode],{cwd:root,stdio:'inherit'});
  const archive=path.join(output,`${mode}-reports.tar.gz`);
  execFileSync('docker',['compose','-f','sqe/compose.yml','cp',`server:/sqe-data/${label}-${mode}-reports.tar.gz`,archive],{cwd:root,stdio:'inherit'});
  const reports=path.join(output,mode);fs.mkdirSync(reports);
  execFileSync('tar',['-xf',archive,'-C',reports],{cwd:root,stdio:'inherit'});
 }catch{process.exitCode=1;return;}
 process.exitCode=code??1;
});
