import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const sqe = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(sqe, '..');
const latest = JSON.parse(fs.readFileSync(path.join(sqe, '.runtime/latest-team-report.json'), 'utf8'));
if (!/^[a-zA-Z0-9_-]+$/.test(latest.stem)) throw new Error('Unsafe draft identifier');
const directory = path.join(sqe, '.runtime/report-render', latest.stem + '-evidence-final');
fs.mkdirSync(directory, { recursive: true });
const input = '/repo/' + path.relative(root, latest.pdf).replaceAll('\\', '/');
const mounts = ['-v', `${root}:/repo:ro`, '-v', `${directory}:/render`];
function docker(entrypoint, ...args) {
  return execFileSync('docker', ['run', '--rm', '--entrypoint', entrypoint,
    ...mounts, 'sqe-inventree:baseline', ...args], { encoding: 'utf8', timeout: 180000,
    maxBuffer: 4 * 1024 * 1024, windowsHide: true });
}
const info = docker('pdfinfo', input);
fs.writeFileSync(path.join(directory, 'pdfinfo.txt'), info);
console.log(info);
docker('pdftoppm', '-r', '90', '-png', input, '/render/page');
const script = `from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
files = sorted(Path('/render').glob('page-*.png'))
for start in range(0, len(files), 4):
    batch = files[start:start+4]
    sheet = Image.new('RGB', (1560, 2080), '#dfe3e8')
    draw = ImageDraw.Draw(sheet)
    for index, file in enumerate(batch):
        im = Image.open(file).convert('RGB')
        im.thumbnail((750, 990))
        x = 15 + (index % 2) * 780
        y = 25 + (index // 2) * 1040
        sheet.paste(im, (x, y))
        draw.text((x, y-17), file.stem, fill='black')
    sheet.save('/render/sheet-%02d.png' % (start//4+1))
print('Rendered %d pages' % len(files))
`;
fs.writeFileSync(path.join(directory, 'make_sheets.py'), script);
console.log(docker('python', '/render/make_sheets.py'));
console.log('Page images:', directory);
