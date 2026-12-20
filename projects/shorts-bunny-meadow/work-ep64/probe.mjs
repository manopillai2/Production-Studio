import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const cfg = JSON.parse(fs.readFileSync('shorts-ep64.json')); const times = JSON.parse(fs.readFileSync('work-ep64/times.json'));
const PW = 540, PH = 960; const src = fs.readFileSync('build-ep64.mjs', 'utf8'); const i = src.indexOf('const EVAL = '); const EVAL = eval('(' + src.slice(i + 13, src.indexOf('\n', i)).replace(/;\s*$/, '') + ')');
const ts = []; const tags = [];
for (const s of cfg.shorts) { const [a, b] = s.segments[0]; times.forEach(([x, y], k) => { const lo = Math.max(a, x), hi = Math.min(b, y); if (hi - lo > 1) { ts.push(+((lo + hi) / 2).toFixed(2)); tags.push(`${s.id}_${k}`); } }); }
fs.rmSync('work-ep64/probe', { recursive: true, force: true }); fs.mkdirSync('work-ep64/probe', { recursive: true });
execFileSync('node', ['../../tools/render/shorts-vertical.mjs', '64', '--eval', EVAL([0, 1e9]), '--probe', ts.join(','), '--out', 'work-ep64/probe', '--size', `${PW}x${PH}`], { stdio: 'inherit' });
ts.forEach((t, n) => fs.renameSync(`work-ep64/probe/probe-${String(t).replace('.', '_')}.jpg`, `work-ep64/probe/p${String(n).padStart(2, '0')}_${tags[n]}.jpg`));
const f = fs.readdirSync('work-ep64/probe').sort(); const n = f.length; const cols = 8;
execFileSync('ffmpeg', ['-v', 'error', '-y', ...f.flatMap((x) => ['-i', 'work-ep64/probe/' + x]), '-filter_complex', f.map((_, i) => `[${i}]scale=240:426,drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${f[i].slice(4, -4).replace('_', ' s')}':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black[v${i}]`).join(';') + ';' + f.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:fill=black:layout=${f.map((_, i) => `${(i % cols) * 240}_${Math.floor(i / cols) * 426}`).join('|')}`, 'work-ep64/probe-sheet.jpg']);
console.log('frames', n);
