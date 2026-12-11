// usage: node mine/fx.mjs <spec.json> <out dir> n1,n2,...   renders stills of those shots with the spec cameras (one browser)
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const [specF, out, list] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync('work/shots-int1.json', 'utf8')); const spec = JSON.parse(fs.readFileSync(specF, 'utf8'));
for (const [n, toy] of Object.entries(spec)) S[+n - 1].camera.toy = toy;
const ns = list.split(',').map(Number); const sub = ns.map((n) => S[n - 1]); const tmp = out + '/_t'; fs.mkdirSync(tmp, { recursive: true }); fs.writeFileSync(tmp + '/shots.json', JSON.stringify(sub));
const r = spawnSync('node', ['checks/sweep.mjs', '--json', tmp + '/shots.json', '--out', tmp, '--per', '4'], { encoding: 'utf8', env: { ...process.env, VITE_URL: 'http://localhost:5271' }, maxBuffer: 1e8 }); if (r.status) console.log('ERR', (r.stderr || r.stdout).slice(-400));
ns.forEach((n, i) => { for (const c of 'abc') { const f = `${tmp}/s${String(i + 1).padStart(3, '0')}-${c}.jpg`; if (fs.existsSync(f)) fs.copyFileSync(f, `${out}/s${String(n).padStart(3, '0')}-${c}.jpg`); } });
// contact sheet per shot via ffmpeg hstack
for (const n of ns) { const p = (c) => `${out}/s${String(n).padStart(3, '0')}-${c}.jpg`; spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', p('a'), '-i', p('b'), '-i', p('c'), '-filter_complex', 'hstack=3', `${out}/z${String(n).padStart(3, '0')}.jpg`]); }
console.log('done');
