// auto-candidate camera search for one shot, evaluated by the live browser gates. usage: node mine/auto.mjs <shot> [base.json] [--kind H|T|G]
// writes the best toy to mine/auto/<shot>.json  (variants + results in mine/auto/<shot>-all.json)
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import * as X from '../lib2.mjs';
X.loadCache('mine/cache.json'); X.setPlannedKids(false);
const [nS, base = 'mine/shotsC.json'] = process.argv.slice(2); const n = +nS; const S = JSON.parse(fs.readFileSync(base, 'utf8')); const p0 = S[n - 1]; const m = p0._meta; const D2R = Math.PI / 180;
if (process.env.SKIPDONE && fs.existsSync('mine/auto/' + n + '.json') && fs.statSync('mine/auto/' + n + '.json').mtimeMs > Number(process.env.SKIPDONE)) { console.log('skip', n); process.exit(0); }
const t0 = p0.start_override, t1 = p0.end_override; const need = m.need; const kind = m.kind;
const ts = []; for (let t = t0 + 0.15; t <= t1 - 0.05; t += 0.4) ts.push(t);
const has = (ty) => need.some((x) => x.type === ty); const gnums = [...new Set(need.filter((x) => x.type === 'group').map((x) => x.n))];
const mem = []; // sampled subject points
const circ = { x: 0, z: 0 }; const pts = [];
const fw = (a) => { circ.x += Math.sin(a); circ.z += Math.cos(a); };
const faceWin = need.filter((x) => x.faceOnly && (x.type === 'group' || x.type === 'kids'));
for (const t of ts) {
  if (has('kids')) for (const mm of X.visibleGroup('kids', t)) { if (kind === 'H' && mm.id === 'bo') continue; pts.push([mm.p[0], mm.p[1] + mm.h * 0.5, mm.p[2]]); }
  for (const g of gnums) for (const mm of X.visibleGroup(g, t)) pts.push([mm.p[0], mm.p[1] + mm.h * 0.5, mm.p[2]]);
}
for (const w of (faceWin.length ? faceWin : need.filter((x) => x.type === 'kids' || x.type === 'group'))) for (let t = w.a; t <= w.b + 1e-6; t += 0.2) { const ms = w.type === 'kids' ? X.visibleGroup('kids', t).filter((q) => q.id !== 'bo') : X.visibleGroup(w.n, t); for (const mm of ms) { const f = mm.body || mm.fwd; circ.x += f[0]; circ.z += f[2]; } }
const fz = Math.hypot(circ.x, circ.z) > 0.2 ? [circ.x, circ.z] : [0, 1]; const azf = Math.atan2(fz[0], fz[1]) / D2R;
if (!pts.length) { console.log('no points'); process.exit(1); }
const C = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length, s[2] + q[2] / pts.length], [0, 0, 0]);
let ext = 0; for (const a of pts) for (const b of pts) ext = Math.max(ext, Math.hypot(a[0] - b[0], a[2] - b[2])); ext = Math.max(ext, 0.8);
const eye = Number(process.env.EYE || (kind === 'H' ? 0.9 : kind === 'T' || kind === 'HT' ? 0.9 : (gnums[0] <= 2 ? 0.2 : gnums[0] === 3 ? 0.5 : gnums[0] === 4 ? 0.4 : gnums[0] === 5 ? 0.45 : gnums[0] <= 7 ? 0.6 : 1.0)));
const gy = X.surfY(C[0], C[2]); const base0 = Math.min(...pts.map((q) => q[1]));
const azOffs = (process.env.AZ || (kind === 'H' ? '-30,-15,0,15,30' : '-45,-30,-15,0,15,30,45')).split(',').map(Number);
const fovs = (process.env.FOV || (kind === 'H' ? '33,36' : '34,38')).split(',').map(Number);
const fill = Number(process.env.FILL || (kind === 'H' ? 0.55 : 0.6));
const V = [];
for (const ao of azOffs) for (const fov of fovs) for (const dk of (process.env.DK || '0.85,1.0,1.25,1.6').split(',').map(Number)) {
  const az = (azf + ao) * D2R; const dirv = [Math.sin(az), Math.cos(az)]; const wFrame = ext / fill; const d0 = Math.max(2.2, wFrame / (2 * Math.tan(fov / 2 * D2R) * 16 / 9)) * dk; const d = Math.min(14, d0);
  const fx = C[0] + dirv[0] * d, fz2 = C[2] + dirv[1] * d; const fy = X.surfY(fx, fz2) + eye + (kind === 'H' ? 0 : 0);
  const look = [C[0], Math.max(C[1] - 0.05, 0.3), C[2]]; V.push({ name: `a${Math.round(azf + ao)} d${d.toFixed(1)} f${fov}`, toy: { from: [fx, fy, fz2].map((x) => Math.round(x * 1000) / 1000), look: look.map((x) => Math.round(x * 1000) / 1000), fov } });
}
fs.mkdirSync('mine/auto', { recursive: true }); fs.writeFileSync('mine/auto/v' + n + '.json', JSON.stringify(V));
const r = spawnSync('node', ['mine/trial.mjs', String(n), 'mine/auto/v' + n + '.json', base], { encoding: 'utf8', env: process.env, maxBuffer: 1e8 });
const R = JSON.parse(fs.readFileSync(`mine/trial-res-${n}.json`, 'utf8')); const W = { FACE: 10, OCCLUDE: 10, ENTRY: 20, FG: 10, ENCLOSURE: 10, BOARD: 4, COUNT: 6, SIDE: 1, MOVE: 5, SAME: 0.2, CUT: 3 };
const sc = V.map((v, i) => { const d = R[i + 1]; const by = {}; for (const x of d.detail.filter((q) => !q.soft)) by[x.g.replace('G-', '')] = (by[x.g.replace('G-', '')] || 0) + 1; let s = 0; for (const [g, c] of Object.entries(by)) s += (W[g] ?? 3) * (1 + Math.min(c, 20) / 20); return { i, s, by, name: V[i].name }; }).sort((a, b) => a.s - b.s);
fs.writeFileSync('mine/auto/' + n + '-all.json', JSON.stringify(sc)); console.log('shot', n, kind, 'azf', Math.round(azf), 'ext', ext.toFixed(1)); for (const s of sc.slice(0, 4)) console.log(' ', s.name, s.s.toFixed(1), JSON.stringify(s.by));
fs.writeFileSync('mine/auto/' + n + '.json', JSON.stringify({ toy: V[sc[0].i].toy, by: sc[0].by, name: sc[0].name }));
