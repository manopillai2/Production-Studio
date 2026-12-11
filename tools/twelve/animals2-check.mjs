globalThis.__A2_NO_CAST = true;
// Numeric self-check of client/src/engine/TwelveAnimals2.js (no browser): node tools/twelve/animals2-check.mjs [t0 t1 dt]
// reports: errors, flying speed, walking speed, foot slip (stance foot speed vs body speed), swan separation, solids penetration for ground animals
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href); const D = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveData2.js')).href);
const a = process.argv.slice(2).map(Number); const t0 = a[0] ?? 0, t1 = a[1] ?? 304.8, dt = a[2] ?? 0.1;
const m = A.buildAnimals({}); await m.ready;
const prev = {}; const maxSp = {}; const issues = []; const slip = {}; let minSw = 9, swAt = 0; const sol = D.solidsAt;
const inBox = (s, x, y, z, r) => { if (s.kind === 'box') { const c = Math.cos(s.yaw), n = Math.sin(s.yaw); const dx = x - s.centre[0], dz = z - s.centre[2]; const lx = dx * c - dz * n, lz = dx * n + dz * c; return Math.abs(lx) < s.size[0] / 2 + r && Math.abs(lz) < s.size[2] / 2 + r && y < s.centre[1] + s.size[1] / 2 - 0.03 && y > s.centre[1] - s.size[1] / 2 - 0.2; } if (s.kind === 'cyl') return Math.hypot(x - s.centre[0], z - s.centre[2]) < s.size[0] + r && y < s.centre[1] + s.size[1] / 2 - 0.03; return false; };
const R = { hen: 0.12, goose: 0.2, biscuit: 0.12, cow: 0.0 };
const pen = {};
for (let t = t0; t <= t1; t += dt) {
  let p; try { p = m.probe(t); } catch (e) { console.log('ERROR at', t, e.stack.split('\n').slice(0, 3).join(' | ')); process.exit(1); }
  const sw = []; for (const mem of p.members) {
    if (!mem.visible && mem.kind !== 'cow') continue; const id = mem.id; const pp = prev[id]; const pos = mem.pos;
    if (pp && Math.abs(t - pp.t - dt) < 1e-6) { const sp = Math.hypot(pos[0] - pp.pos[0], pos[1] - pp.pos[1], pos[2] - pp.pos[2]) / dt; const fly = mem.contacts?.fly; const k = fly ? 'fly' : mem.kind; if (!maxSp[k] || sp > maxSp[k].v) maxSp[k] = { v: sp, id, t }; if (!fly && mem.kind !== 'ring' && mem.kind !== 'egg') { const kk = id + (fly ? 'F' : ''); void kk; }
      if (mem.feet && pp.feet && mem.kind !== 'cow') { mem.feet.forEach((f, q) => { const pf = pp.feet[q]; const fs = Math.hypot(f[0] - pf[0], f[2] - pf[2]) / dt; const planted = f[1] < pf[1] + 0.004 && f[1] < 0.03 + (mem.pos[1]); if (f[1] - mem.pos[1] < 0.012 && !fly) { (slip[mem.kind] = slip[mem.kind] || []).push(Math.abs(fs - sp)); } void planted; }); } }
    prev[id] = { t, pos, feet: mem.feet }; if (mem.kind === 'swan') sw.push(pos);
    if (mem.kind === 'hen' || mem.kind === 'goose' || mem.kind === 'puppy') { const r = mem.kind === 'puppy' ? R.biscuit : R[mem.kind]; for (const s of sol(t)) { if (s.tags.includes('low')) continue; if (['cow-', 'manger'].some((q) => s.id.startsWith(q)) && mem.kind !== 'puppy') continue; if (inBox(s, pos[0], pos[1] + 0.1, pos[2], r)) { const k = id + '~' + s.id; pen[k] = pen[k] || { n: 0, t }; pen[k].n++; } } }
  }
  for (let i = 0; i < sw.length; i++) for (let j = i + 1; j < sw.length; j++) { const d = Math.hypot(sw[i][0] - sw[j][0], sw[i][2] - sw[j][2]); if (d < minSw) { minSw = d; swAt = t; } }
}
const med = (a) => { if (!a || !a.length) return null; const s = [...a].sort((x, y) => x - y); return +s[Math.floor(s.length / 2)].toFixed(3); };
console.log('max speeds (m/s):', Object.fromEntries(Object.entries(maxSp).map(([k, v]) => [k, `${v.v.toFixed(2)} ${v.id}@${v.t.toFixed(1)}`])));
console.log('foot-vs-body speed difference median (planted stance, m/s):', Object.fromEntries(Object.entries(slip).map(([k, v]) => [k, med(v)])));
console.log('min swan distance', minSw.toFixed(2), 'at', swAt.toFixed(1)); console.log('penetrations (samples):', JSON.stringify(pen));
