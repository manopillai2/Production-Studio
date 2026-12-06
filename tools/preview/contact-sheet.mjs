// Contact sheets from a folder of stills: node tools/preview/contact-sheet.mjs <dir> [perSheet=12] [cols=4] [w=640] [h=360]
// Reads every t<sec>-on.png (or -off.png) in the folder in time order and writes sheet-1.jpg, sheet-2.jpg ... with the time on each tile.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [dir, per = '12', cols = '4', W = '640', H = '360'] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => /^t[\d.]+-(on|off)\.png$/.test(f)).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
for (let s = 0; s * +per < files.length; s++) {
  const part = files.slice(s * +per, (s + 1) * +per); const rows = Math.ceil(part.length / +cols);
  const inputs = part.flatMap((f) => ['-i', path.join(dir, f)]);
  const chains = part.map((f, i) => `[${i}:v]scale=${W}:${H}[s${i}]`).join(';');
  const layout = part.map((_, i) => `${(i % +cols) * +W}_${Math.floor(i / +cols) * +H}`).join('|');
  const fc = `${chains};${part.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${part.length}:layout=${layout}`;
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc, '-frames:v', '1', '-q:v', '3', path.join(dir, `sheet-${s + 1}.jpg`)], { encoding: 'utf8' });
  console.log(`sheet-${s + 1}.jpg`, part.length, 'frames', r.status === 0 ? 'ok' : r.stderr.slice(0, 300));
}
