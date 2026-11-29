// Merge append-only M2 disclosure text from fetched objects without changing Git state.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
for(const file of ['sqe/ai-use.md','sqe/docs/ai-prompts.md']){
 const read=ref=>execFileSync('git',['show',`${ref}:${file}`],{cwd:root,encoding:'utf8'}).replaceAll('\r\n','\n');
 const base=read('HEAD'),theirs=read('origin/m2/sqe-workflow-tests');
 if(!theirs.startsWith(base))throw Error(`Non-append change requires review: ${file}`);
 const addition=theirs.slice(base.length);let ours=fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n');
 if(!ours.startsWith(base))throw Error(`Local disclosure prefix changed: ${file}`);
 if(ours.includes(addition.trim())){console.log(`${file}: M2 additions already present`);continue;}
 const suffix=ours.slice(base.length);ours=base+addition+suffix;
 fs.writeFileSync(path.join(root,file),ours);console.log(`${file}: original M2 additions retained with local integration text`);
}
