// Preserve an exact function slice for the official analyzer, dedenting only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const source=fs.readFileSync(path.join(root,'src/backend/InvenTree/order/models.py'),'utf8');
const start=source.indexOf('    def check_can_complete(');
const end=source.indexOf('    @transaction.atomic',start);
if(start<0||end<0)throw Error('Readiness function boundary changed; review extraction');
const original=source.slice(start,end),extracted=original.replace(/^    /gm,'');
const directory=path.join(root,'sqe/.runtime/sonar-function-tool');fs.mkdirSync(directory,{recursive:true});
fs.writeFileSync(path.join(directory,'exact-function.py'),extracted);
fs.writeFileSync(path.join(directory,'extraction.json'),JSON.stringify({function:'SalesOrderShipment.check_can_complete',file:'src/backend/InvenTree/order/models.py',startLine:source.slice(0,start).split('\n').length,method:'Exact source slice; four-space dedent only; business logic not rewritten',originalSliceSha256:crypto.createHash('sha256').update(original).digest('hex'),extractedSha256:crypto.createHash('sha256').update(extracted).digest('hex')},null,2));
console.log('Extracted current original readiness function; no application source changed.');
