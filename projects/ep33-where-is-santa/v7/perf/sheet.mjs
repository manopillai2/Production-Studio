// usage: node sheet.mjs out.jpg cols file1 file2 ...   (tiles stills, scaled to 640 wide)
import { spawnSync } from 'node:child_process';
const [out, cols, ...files] = process.argv.slice(2); const C = +cols; const n = files.length; const rows = Math.ceil(n / C);
const W = 640, H = 360;
const inputs = files.flatMap((f) => ['-i', f]);
const sc = files.map((_, i) => `[${i}:v]scale=${W}:${H}[s${i}]`).join(';');
const layout = files.map((_, i) => `${(i % C) * W}_${Math.floor(i / C) * H}`).join('|');
const fc = `${sc};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${n}:layout=${layout}[o]`;
const r = spawnSync('ffmpeg', ['-y', ...inputs, '-filter_complex', fc, '-map', '[o]', '-q:v', '3', out], { encoding: 'utf8' });
if (r.status) console.log(r.stderr.slice(-600));
