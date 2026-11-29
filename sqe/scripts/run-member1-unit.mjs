import fs from 'node:fs';
import path from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
const pytest=process.argv.includes('--pytest');
if(!label || !/^[\w-]+$/.test(label)) throw Error('Supply a fresh label');
const output=path.join(root,'sqe/evidence/member1',label);
fs.mkdirSync(output); // Preserve previous executions.
const args=['compose','-f','sqe/compose.yml','exec','-T',
 '-e',`PYTHONPATH=${pytest?'/sqe-data/team-standard-tools:':''}/sqe-data/team-test-deps:/home/inventree:/home/inventree/src/backend/InvenTree`,
 '-e',`COVERAGE_FILE=/sqe-data/${label}.coverage`,
 '-w','/home/inventree/src/backend/InvenTree','server',
 'python','-m','coverage','run','--branch','--source=order,stock',
 ...(pytest?['-m','pytest','/home/inventree/tests/team/m1/unit','--ds=InvenTree.settings',
 '--reuse-db','-p','no:cacheprovider','--rootdir=/home/inventree','-v','--tb=short',
 `--junitxml=/sqe-data/${label}-junit.xml`]:['manage.py','test',
 'tests.team.m1.unit','--noinput','--verbosity','2',
 '--testrunner=django.test.runner.DiscoverRunner','--keepdb'])];
const started=new Date().toISOString();
function inputs(directory) {
 return fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()
   ? inputs(path.join(directory,entry.name)) : [path.join(directory,entry.name)]);
}
const sources=[...inputs(path.join(root,'tests/team/m1')),
 path.join(root,'src/backend/InvenTree/order/models.py'),path.join(root,'src/backend/InvenTree/stock/models.py')];
fs.writeFileSync(path.join(output,'source-hashes.json'),JSON.stringify(Object.fromEntries(sources.map(file=>[
 path.relative(root,file).replaceAll('\\','/'),crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')])),null,2));
const log=fs.createWriteStream(path.join(output,'execution.log'));
const child=spawn('docker',args,{cwd:root,windowsHide:true});
for(const stream of [child.stdout,child.stderr]) stream.on('data',data=>{log.write(data);process.stdout.write(data);});
child.on('close',code=>{
 log.end();
 fs.writeFileSync(path.join(output,'execution.json'),JSON.stringify({started,finished:new Date().toISOString(),command:['docker',...args],exitCode:code,runner:pytest?'pytest':'Django DiscoverRunner',scope:'AI-assisted team integration; exact source-hashes.json; isolated Django test database, no application database reset'},null,2));
 if(pytest){try{execFileSync('docker',['compose','-f','sqe/compose.yml','cp',`server:/sqe-data/${label}-junit.xml`,path.join(output,'junit.xml')],{cwd:root,stdio:'inherit'});}catch{process.exitCode=1;return;}}
 process.exitCode=code??1;
});
