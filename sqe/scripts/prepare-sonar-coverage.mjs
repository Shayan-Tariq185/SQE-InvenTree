// Change only the coverage source root for a different host; preserve original XML.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Unit run label required');
const original=path.join(root,'sqe/evidence/member1',label,'coverage.xml');
const xml=fs.readFileSync(original,'utf8');
const host=path.join(root,'src/backend/InvenTree').replaceAll('\\','/').replaceAll('&','&amp;');
if(!xml.includes('<source>/home/inventree/src/backend/InvenTree</source>'))throw Error('Unexpected XML source root; review mapping');
const mapped=xml.replace('<source>/home/inventree/src/backend/InvenTree</source>',`<source>${host}</source>`);
fs.writeFileSync(path.join(root,'coverage-sonar.xml'),mapped);
fs.writeFileSync(path.join(root,'sqe/evidence/member1',label,'coverage-source-mapping.json'),JSON.stringify({
 originalSha256:crypto.createHash('sha256').update(xml).digest('hex'),
 mappedSha256:crypto.createHash('sha256').update(mapped).digest('hex'),
 change:'Only source-root relocation for Sonar import; execution counts are unchanged.'},null,2));
