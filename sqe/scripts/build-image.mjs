import fs from 'node:fs';

// Reuse the upstream base, OS packages and hash-locked Python dependencies verbatim.
// Vite runs on the host, so a second frontend installation inside Docker is unnecessary.
const source = fs.readFileSync(new URL('../../contrib/container/Dockerfile', import.meta.url), 'utf8');
const marker = '# Install frontend build dependencies';
if (source.split(marker).length !== 2) throw new Error('Upstream Dockerfile changed; review the build recipe');
const backend = `${source.split(marker)[0]}\nFROM builder_stage AS sqe_backend\nENV PATH=/root/.local/bin:$PATH\nENV INVENTREE_DEBUG=True\nCMD ["python", "sqe/scripts/server.py"]\n`;
fs.mkdirSync(new URL('../.runtime/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../.runtime/Dockerfile.backend', import.meta.url), backend);
fs.writeFileSync(new URL('../.runtime/Dockerfile.backend.dockerignore', import.meta.url),
  '**/node_modules\n.git\nsqe/.runtime\nsqe/evidence\nproject-brief\ntmp\n');
console.log('Prepared .runtime/Dockerfile.backend from the upstream Dockerfile.');
