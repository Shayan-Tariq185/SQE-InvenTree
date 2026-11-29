import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label || !/^[\w-]+$/.test(label)) throw Error('Supply existing unit run label');
const output=path.join(root,'sqe/evidence/member1',label);
if(!fs.existsSync(path.join(output,'execution.json'))) throw Error('Run has not finished');
for(const format of ['json','xml','html']) {
 const target=`/sqe-data/${label}-coverage.${format}`;
 const command=['compose','-f','sqe/compose.yml','exec','-T','-e','PYTHONPATH=/sqe-data/team-test-deps',
 '-w','/home/inventree/src/backend/InvenTree','server','python','-m','coverage',format,
 `--data-file=/sqe-data/${label}.coverage`,...(format==='html'?['-d',target]:['-o',target])];
 execFileSync('docker',command,{cwd:root,stdio:'inherit'});
 execFileSync('docker',['compose','-f','sqe/compose.yml','cp',`server:${target}`,path.join(output,`coverage.${format}`)],{cwd:root,stdio:'inherit'});
}
