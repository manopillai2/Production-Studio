// cam3 designer: specs.mjs (table) -> ../../shotfix2/cam3.json + merged.json (shots1 + toys) + node-tier gate report
import fs from 'node:fs'; import * as X from '../../lib2.mjs'; import * as G from '../../gates.mjs';
import { SPECS } from './specs.mjs';
X.loadCache(X.here('./work/cam3/cache.json')); X.setPlannedKids(false);
const { L } = X; const r2 = X.r2; const D2R = Math.PI / 180;
const base = JSON.parse(fs.readFileSync(X.here('./work/cam3/shots1.json'), 'utf8'));
const times = (a, b, st) => { const o = []; for (let t = a; t <= b + 1e-9; t += st) o.push(t); return o; };
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const fix = {}; const merged = JSON.parse(JSON.stringify(base)); const report = [];
function ptsOf(keys, win) {
  const o = []; const ts = times(win[0], win[1], 0.5); let fx = 0, fz = 0, cnt = 0;
  for (const k of keys) for (const t of ts) { let ms = X.visibleGroup(k, t); if (k === 8) ms = ms.filter((m) => m.kind === 'maid' || m.kind === 'cow'); for (const m of ms) { o.push(m.p, [m.p[0], m.p[1] + m.h * 0.5, m.p[2]], [m.p[0], m.p[1] + m.h * 1.0, m.p[2]]); if (k === keys[0]) { fx += m.fwd[0]; fz += m.fwd[2]; cnt++; } } }
  return { pts: o, az: Math.atan2(fx, fz) / D2R, cnt };
}
for (const [noS, sp] of Object.entries(SPECS)) {
  const no = +noS; if (only && !only.includes(no)) continue; const sh = base[no - 1]; const t0 = sh.start_override, t1 = sh.end_override;
  const win = sp.win || [t0 + 0.3, t1 - 0.1]; const keys = sp.n || [];
  let toy;
  if (sp.toy) toy = sp.toy; else {
    let { pts, az } = ptsOf(keys, win); if (sp.extra) pts = pts.concat(sp.extra); if (sp.onlyPts) pts = sp.onlyPts;
    const azz = sp.az != null ? sp.az : az + (sp.th || 0); let fov2 = null; const fov = sp.fov || 34; const eyeBase = sp.baseY ?? (pts.length ? pts.reduce((s, p) => s + p[1], 0) / pts.length - 0.4 : 0);
    const mkf = (th2, m2) => L.fit(pts, { az: sp.az != null ? sp.az : az + th2, eye: sp.eye, baseY: sp.baseYabs ?? undefined, fov, m: m2 ?? (sp.m || 0.9), look: sp.look || null });
    let f = mkf(sp.th || 0);
    if (sp.search) { // grid search with the node-tier gates
      const stub = { id: no, title: sh.title, t0, t1, need: sh._meta.need, meta: { kind: sh._meta.kind, v: sh._meta.v, family: 'K', entry: sh._meta.entry, exceptShort: sh._meta.exceptShort, continues: sh._meta.continues, noBackTest: sh._meta.noBackTest, pullback: sh._meta.pullback, faceAz: sh._meta.faceAz, focus: sh._meta.focus } };
      let best = null; const ths = sp.ths || [0, 10, -10, 20, -20, 30, -30, 40, -40, 50, -50]; const eyes = sp.eyes || [sp.eye, sp.eye + 0.15, sp.eye - 0.1]; const fovs = sp.fovs || [fov, fov + 3];
      for (const th2 of ths) for (const e2 of eyes) for (const fv of fovs) for (const m2 of sp.ms || [0.9, 0.78, 0.66]) for (const dm of (sp.dmins || [0, 3.5, 5])) {
        const ff = L.fit(pts, { az: (sp.az != null ? sp.az : az) + th2, eye: e2, baseY: sp.baseYabs, fov: fv, m: m2, look: sp.look || null }); let from = ff.from; let dd = ff.dist;
        if (dd < dm) { const dir = [from[0] - ff.look[0], from[2] - ff.look[2]]; const l = Math.hypot(...dir); const k = dm / l; const x = ff.look[0] + dir[0] * k, z = ff.look[2] + dir[1] * k; from = [x, (sp.baseYabs ?? X.surfY(x, z)) + e2, z]; dd = dm; }
        if (sp.dmax && dd > sp.dmax) continue;
        const toy2 = { from: from.map(r2), look: ff.look.map(r2), fov: fv }; const ev = G.evaluate({ ...stub, toy: toy2 }, null, G.cacheProvider, { level: 0 });
        const score = ev.fails.reduce((s2, x) => s2 + x.w * (x.soft ? 0.15 : 1), 0) + Math.abs(th2) * 0.05 + Math.abs(fv - fov) * 0.1;
        if (!best || score < best.score) best = { score, f: { from, look: ff.look, dist: dd }, fv, th2 };
      }
      if (best) { f = best.f; fov2 = best.fv; }
    }
    if (sp.d) { const dir = [f.from[0] - f.look[0], f.from[2] - f.look[2]]; const l = Math.hypot(...dir); const k = sp.d / l; const x = f.look[0] + dir[0] * k, z = f.look[2] + dir[1] * k; f = { from: [x, sp.eye != null ? (sp.baseYabs ?? X.surfY(x, z)) + sp.eye : f.from[1], z], look: f.look, dist: sp.d }; }
    if (sp.dmin && f.dist < sp.dmin) { const dir = [f.from[0] - f.look[0], f.from[2] - f.look[2]]; const l = Math.hypot(...dir); const k = sp.dmin / l; const x = f.look[0] + dir[0] * k, z = f.look[2] + dir[1] * k; f = { from: [x, sp.eye != null ? X.surfY(x, z) + sp.eye : f.from[1], z], look: f.look, dist: sp.dmin }; }
    const lk = sp.lookAdd ? f.look.map((v, i) => v + sp.lookAdd[i]) : f.look; const fr = f.from;
    toy = { from: fr, look: lk, fov: fov2 ?? fov };
    const mv = sp.mv; if (mv) {
      const dv = X.sub(fr, lk);
      if (mv.push) toy = { from: X.add(lk, X.mul(dv, 1 + mv.push)), look: lk, fov, to: fr };
      else if (mv.pull) toy = { from: fr, look: lk, fov, to: X.add(lk, X.mul(dv, 1 + mv.pull)) };
      else if (mv.dolly) { const c = L.mkCam(fr, lk, fov); const sh2 = X.mul(c.r, mv.dolly / 2); toy = { from: X.sub(fr, sh2), look: X.sub(lk, sh2), fov, to: X.add(fr, sh2), look2: X.add(lk, sh2) }; }
      else if (mv.crane) toy = { from: fr, look: lk, fov, to: [fr[0], fr[1] + mv.crane, fr[2]] };
    }
    const rr = (a) => a.map((v) => r2(v)); toy = { ...toy, from: rr(toy.from), look: rr(toy.look), ...(toy.to ? { to: rr(toy.to) } : {}), ...(toy.look2 ? { look2: rr(toy.look2) } : {}) };
  }
  fix[no] = { toy }; merged[no - 1].camera.toy = toy;
  const shot = { id: no, title: sh.title, t0, t1, toy, need: sh._meta.need, meta: { kind: sh._meta.kind, v: sh._meta.v, family: sh._meta.family, entry: sh._meta.entry, lead: sh._meta.lead, leadMax: sh._meta.leadMax, exceptShort: sh._meta.exceptShort, continues: sh._meta.continues, noBackTest: sh._meta.noBackTest, pullback: sh._meta.pullback, faceAz: sh._meta.faceAz, focus: sh._meta.focus } };
  const ev = G.evaluate(shot, null, G.cacheProvider, { level: 2 }); const seen = new Set();
  const fl = ev.fails.filter((f) => { const k = f.g + f.msg.slice(0, 40); if (seen.has(k)) return false; seen.add(k); return true; });
  report.push(`#${no} from ${toy.from} look ${toy.look} fov ${toy.fov} ${toy.to ? 'MOVE' : ''}\n` + fl.slice(0, 8).map((f) => `    ${f.soft ? 's' : 'F'} ${f.g} ${f.msg.slice(0, 150)}`).join('\n'));
}
const out = X.here('./shotfix2/cam3.json'); let prevF = {}; if (fs.existsSync(out) && only) prevF = JSON.parse(fs.readFileSync(out, 'utf8'));
Object.assign(prevF, fix); fs.writeFileSync(out, JSON.stringify(prevF)); 
// merged = base + ALL fixes in cam3
for (const [k, v] of Object.entries(prevF)) merged[+k - 1].camera.toy = v.toy;
fs.writeFileSync(X.here('./work/cam3/merged.json'), JSON.stringify(merged)); console.log(report.join('\n'));
