// Read fetched Git objects only. Preserve existing local/shared integration edits.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const head=execFileSync('git',['rev-parse','origin/m2/sqe-workflow-tests'],{cwd:root,encoding:'utf8'}).trim();
const paths=['sqe/tests/member2','sqe/docs/member2','sqe/evidence/member2','sqe/evidence/browser'];
const files=execFileSync('git',['ls-tree','-r','--name-only',head,...paths],{cwd:root,encoding:'utf8'}).trim().split('\n').filter(Boolean);
const added=[];
for(const file of files){
 if(file.startsWith('sqe/evidence/browser/')&&!file.startsWith('sqe/evidence/browser/m2-'))continue;
 const target=path.resolve(root,file);
 if(!target.startsWith(root)||fs.existsSync(target))continue;
 const data=execFileSync('git',['show',`${head}:${file}`],{cwd:root,maxBuffer:64*1024*1024});
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data,{flag:'wx'});added.push(file);
}
fs.writeFileSync(path.join(root,'sqe/evidence/member1/integration/staged-member2.json'),JSON.stringify({head,added,
 recordedAt:new Date().toISOString(),sharedChanges:'scenario reference/link fields and environment timeout applied separately; no Git mutation'},null,2));
console.log(`Materialized ${added.length} new Member 2 files from ${head}`);
