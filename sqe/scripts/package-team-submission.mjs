// Build a source/history ZIP without dependencies or private runtime data.
// Run only after final evidence and report review; never edits Git state.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const label = process.argv[2];
if (!label || !/^[\w-]+$/.test(label)) throw Error('Fresh package label required');
const details = JSON.parse(fs.readFileSync(path.join(root, 'sqe/docs/submission-details.json')));
const destination = path.resolve(root, '..', 'submission-handoff', label);
fs.mkdirSync(destination, { recursive: true });
const zip = path.join(destination, details.submissionStem + '.zip');
if (fs.existsSync(zip)) throw Error('Never overwrite a package');
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  { cwd: root, maxBuffer: 64 * 1024 * 1024 }).toString().split('\0').filter(Boolean);
function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : entry.isFile() ? [path.relative(root, file).replaceAll('\\', '/')] : [];
  });
}
const selected = [...new Set([...files, ...walk(path.join(root, '.git'))])].filter(file =>
  !/^(?:output|node_modules)\//.test(file) && !/(?:^|\/)(?:\.runtime|node_modules|__pycache__)\//.test(file)
);
// Preserve package/yarn lockfiles; exclude only transient Git lock files.
const manifest = selected.filter(file => !file.startsWith('.git/') || !file.endsWith('.lock'))
  .filter(file => fs.existsSync(path.join(root, file)) && fs.lstatSync(path.join(root, file)).isFile()).sort();
if (!manifest.includes('.git/HEAD') || !manifest.some(file => file.startsWith('.git/objects/'))) throw Error('Git history absent');
const changed=execFileSync('git',['diff','--name-only','-z','HEAD'],{cwd:root}).toString().split('\0');
const untracked=execFileSync('git',['ls-files','--others','--exclude-standard','-z'],{cwd:root,maxBuffer:16*1024*1024}).toString().split('\0');
const dirtyPaths=[...new Set([...changed,...untracked])].filter(file=>manifest.includes(file));
if(dirtyPaths.length&&!process.argv.includes('--allow-working-source')&&!process.argv.includes('--plan-only')){
  throw Error(`${dirtyPaths.length} included source/evidence paths are uncommitted. User must review/commit first, or explicitly select --allow-working-source for a review snapshot.`);
}
const accounts = JSON.parse(fs.readFileSync(path.join(root, 'sqe/.runtime/accounts.json')));
const secrets = Object.values(accounts).flatMap(account => account.password ? [account.password,
  encodeURIComponent(account.password), Buffer.from(`${account.username}:${account.password}`).toString('base64')] : []);
const zapKeyFile=path.join(root,'sqe/.runtime/zap/api-key.txt');
if(fs.existsSync(zapKeyFile))secrets.push(fs.readFileSync(zapKeyFile,'utf8').trim());
const gitConfig=fs.readFileSync(path.join(root,'.git/config'),'utf8');
const embeddedGitAuthentication=/url\s*=\s*https?:\/\/[^/\s]*@/i.test(gitConfig)
 ||/extraheader\s*=.*(?:authorization|basic|bearer)/i.test(gitConfig);
if(embeddedGitAuthentication)throw Error('Embedded Git HTTP authentication detected; user must remove it before archiving. No credentials printed.');
for (const file of manifest.filter(file => !file.startsWith('.git/objects/'))) {
  const data = fs.readFileSync(path.join(root, file));
  if (secrets.some(secret => secret && data.includes(Buffer.from(secret)))) throw Error(`Private value detected in ${file}`);
}
const list = path.join(destination, 'archive-files.txt');
fs.writeFileSync(list, manifest.join('\n') + '\n');
if(process.argv.includes('--plan-only')){
  const plan={prepared:new Date().toISOString(),status:'Archive preflight only; ZIP not yet generated',
    files:manifest.length,sourceBytes:manifest.reduce((total,file)=>total+fs.statSync(path.join(root,file)).size,0),
    includesGitHistory:true,embeddedGitAuthentication:false,uncommittedIncludedPaths:dirtyPaths.length,knownPrivateValuesFoundOutsideCompressedGitObjects:false};
  fs.writeFileSync(path.join(destination,'package-plan.json'),JSON.stringify(plan,null,2));
  console.log(JSON.stringify(plan,null,2));
  process.exit(0);
}
execFileSync('tar.exe', ['--format', 'zip', '-cf', zip, '-T', list], { cwd: root, stdio: 'inherit', windowsHide: true });
const entries = execFileSync('tar.exe', ['-tf', zip], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);
const missing = manifest.filter(file => !entries.includes(file));
if (missing.length) throw Error(`ZIP misses ${missing.length} files`);
// Decompress every member to discarded stdout: no extraction into the workspace.
execFileSync('tar.exe',['-xOf',zip],{stdio:'ignore',windowsHide:true});
const digest=crypto.createHash('sha256');
for await(const chunk of fs.createReadStream(zip))digest.update(chunk);
const report = { created: new Date().toISOString(), zip, files: entries.length,
  status:dirtyPaths.length?'WORKING SOURCE REVIEW SNAPSHOT; NOT A CLEAN COMMITTED SUBMISSION':'COMMITTED SOURCE ARCHIVE; VERIFY REMOTE CI AND REPORT STATUS SEPARATELY',
  bytes: fs.statSync(zip).size, includesGitHistory: entries.includes('.git/HEAD'),
  sha256: digest.digest('hex'),allMembersDecompressedSuccessfully:true,
  sourceRevision: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  sourceStatus: execFileSync('git', ['status', '--short'], { cwd: root, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }),
  knownPrivateValuesFoundOutsideCompressedGitObjects: false,
  warning: 'Working source can include uncommitted integration changes; read sourceStatus. This is a packaging receipt, not proof of merged GitHub CI or complete assignment acceptance.' };
fs.writeFileSync(path.join(destination, 'package-receipt.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ zip, files: report.files, bytes: report.bytes, sha256: report.sha256 }, null, 2));
