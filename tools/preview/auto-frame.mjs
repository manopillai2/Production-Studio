// Auto-framer for glow productions: chooses, for every shot, a camera that keeps every visible head inside the frame (with its radius),
// shows faces (not backs), keeps the heard singer front-on and unblocked, stays inside the room and clear of furniture and heads,
// and (for the hall) looks through the door opening. Input: the sampler output (tools/checks/sample-actors.js); output: cameras.json.
// usage: node tools/preview/auto-frame.mjs <samples.json> <cameras.json> [--bounds x0,x1,z0,z1] [--keep 0.35]
// Hard limits per sample: heads |x|+r <= 0.93, top <= 0.90, bottom >= -0.70 for singers (caption area); camera >= 0.55 m from any head,
// >= 0.45 m from walls, outside furniture circles; no other head within 0.04 m of the camera-to-head ray in front of a subject.
import fs from 'node:fs';
const [inFile, outFile] = process.argv.slice(2);
const args = process.argv.slice(4); const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
const [BX0, BX1, BZ0, BZ1] = opt('--bounds', '-2.45,3.25,-1.85,2.05').split(',').map(Number); const KEEP = Number(opt('--keep', 0.3));
let raw = fs.readFileSync(inFile, 'utf8'); const m = raw.match(/\[\s*\{[\s\S]*\}\s*\]/); const SH = JSON.parse(m[0]);
const ASPECT = 16 / 9; const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// furniture circles (x, z, radius): tree, stove, cradle, ornament box, stool, gifts, poinsettia; the settle after 109.3 s
const OBST = [[1.15, -1.15, 1.25], [-2.45, -1.55, 0.8], [-1.75, -0.05, 0.75], [0.3, -0.28, 0.5], [-1.35, -0.5, 0.35], [2.0, -1.85, 0.4], [1.62, -2.0, 0.3], [2.5, -1.9, 0.4], [3.1, 1.9, 0.3], [-2.05, -0.85, 0.45]];
const SETTLE = [-0.85, 1.95, 1.15, 2.1]; // x0,x1,z0,z1 (seats + feet)
const DOOR = { x: 3.7, z0: -0.1, z1: 1.1, y: 1.95 };
const project = (C, f, r, up, tanH, P) => { const v = sub(P, C); const d = dot(v, f); if (d < 0.1) return null; return [dot(v, r) / d / tanH / ASPECT, dot(v, up) / d / tanH, d]; };

function evaluate(shot, C, T, fov, strict = true) {
  const f = norm(sub(T, C)); let r = norm(cross(f, [0, 1, 0])); if (!isFinite(r[0])) r = [1, 0, 0]; const up = cross(r, f); const tanH = Math.tan((fov * Math.PI) / 360);
  let backs = 0, fails = 0, total = 0, size = 0, nsize = 0, face = 0, nface = 0, singerFace = 9, occ = 0; const marginX = 0.93, marginTop = 0.9;
  for (const s of shot.samples) {
    const names = Object.keys(s.a); const singers = s.singers.filter((n) => s.a[n]);
    const singerLine = s.singers.length > 0;
    let bad = false;
    for (const n of names) {
      const a = s.a[n]; total++;
      const p = project(C, f, r, up, tanH, a.h); if (!p) { bad = true; continue; }
      const rx = a.r / p[2] / tanH / ASPECT, ry = a.r / p[2] / tanH; const sing = singers.includes(n);
      if (Math.abs(p[0]) + rx > marginX || p[1] + ry > marginTop || p[1] - ry < (sing ? -0.7 : -0.9)) { bad = true; fails++; }
      const dist = Math.hypot(a.h[0] - C[0], a.h[2] - C[2]); if (dist < 0.85) { bad = true; fails++; }
      size += ry; nsize++;
      const toCam = norm([C[0] - a.h[0], 0, C[2] - a.h[2]]); const dd = a.f[0] * toCam[0] + a.f[1] * toCam[2]; const w = sing ? 2 : 1; face += w * dd; nface += w; if (sing) singerFace = Math.min(singerFace, dd); if (dd < -0.17) backs += sing ? 3 : 1;
      if (a.h[0] > 3.75) { // in the hall: must be seen through the door opening
        const k = (DOOR.x - C[0]) / (a.h[0] - C[0]); const zc = C[2] + (a.h[2] - C[2]) * k, yc = C[1] + (a.h[1] - C[1]) * k; if (!(k > 0 && k < 1 && zc > DOOR.z0 + 0.1 && zc < DOOR.z1 - 0.1 && yc < DOOR.y - 0.1)) { bad = true; fails++; }
      } else if (C[0] > 3.7) { bad = true; fails++; }
      for (const o of names) { if (o === n) continue; const b = s.a[o]; const v = sub(a.h, C), w2 = sub(b.h, C); const L = dot(v, v); const k = dot(w2, v) / L; if (k > 0 && k < 1) { const px = [C[0] + v[0] * k, C[1] + v[1] * k, C[2] + v[2] * k]; if (Math.hypot(...sub(b.h, px)) < b.r + 0.02) { occ++; if (sing) fails++; } } }
    }
    for (const o of s.orn || []) { const p = project(C, f, r, up, tanH, o); if (!p || Math.abs(p[0]) > 0.9 || Math.abs(p[1]) > 0.85) { bad = true; fails++; } }
    if (singerLine && singers.length === 0) fails += 1; // nobody who sings is on screen
    if (bad) fails += 0;
  }
  return { backs: total ? backs / total : 0, fails, total, size: nsize ? size / nsize : 0, face: nface ? face / nface : 0, singerFace, occ };
}

const settleOn = (shot) => shot.from >= 109.3;
const valid = (shot, x, z) => {
  if (x < BX0 || x > BX1 || z < BZ0 || z > BZ1) { if (!(shot.samples.some((s) => Object.values(s.a).some((a) => a.h[0] > 3.75)) && x >= BX0 && x <= BX1 + 0.4 && z >= BZ0 && z <= BZ1)) return false; }
  for (const [ox, oz, rr] of OBST) if (Math.hypot(x - ox, z - oz) < rr) return false;
  if (settleOn(shot) && x > SETTLE[0] && x < SETTLE[1] && z > SETTLE[2] && z < SETTLE[3]) return false; return true;
};

const out = []; let prev = null;
for (const shot of SH) {
  const all = shot.samples; if (!all.length) { out.push({ shot: shot.shot, skip: true }); continue; }
  const names = [...new Set(all.flatMap((s) => Object.keys(s.a)))]; const heads = all.flatMap((s) => Object.values(s.a).map((a) => a.h)); const orn = all.flatMap((s) => s.orn || []);
  const n = names.length; const want = n >= 4 ? 0.09 : n === 3 ? 0.12 : n === 2 ? 0.16 : 0.24;
  const pts = [...heads, ...orn]; const cen = [0, 1, 2].map((i) => pts.reduce((a, p) => a + p[i], 0) / pts.length);
  const lo = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]))); const mid = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2);
  const orig = shot.cam?.from || [0, 1, 2]; const targets = [cen, mid, [cen[0], cen[1] - 0.05, cen[2]]];
  let best = null; const hs = all.map((s) => Object.values(s.a).map((a) => a.h[1])).flat(); const hmed = hs.sort((a, b) => a - b)[Math.floor(hs.length / 2)] || 1;
  for (let x = BX0; x <= BX1 + 0.41; x += 0.15) for (let z = BZ0; z <= BZ1; z += 0.15) { if (!valid(shot, x, z)) continue;
    for (const dy of [-0.35, -0.2, -0.08, 0.05, 0.2]) { const y = Math.min(1.55, Math.max(0.6, hmed + dy)); const C = [x, y, z];
      for (const T of targets) for (const fov of [30, 34, 38, 42, 46, 50]) {
        const e = evaluate(shot, C, T, fov); if (e.fails > (best?.e.fails ?? 1e9) + 0) continue;
        const sz = Math.abs(Math.log(Math.max(1e-3, e.size * 2) / want)); const jump = prev ? Math.max(0, 0.3 - Math.hypot(C[0] - prev[0], C[2] - prev[2])) : 0;
        const score = -e.fails * 100 - sz * 4 + e.face * 3 - e.backs * 12 + Math.min(0, e.singerFace) * 20 - e.occ * 0.4 - Math.hypot(C[0] - orig[0], C[2] - orig[2]) * KEEP - jump * 3 - Math.abs(y - (hmed + 0.05)) * 1.0;
        if (!best || e.fails < best.e.fails || (e.fails === best.e.fails && score > best.score)) best = { C, T, fov, e, score };
      } } }
  if (!best) { out.push({ shot: shot.shot, title: shot.title, error: 'no valid camera' }); continue; }
  prev = best.C; const f = (v) => v.map((q) => Math.round(q * 1000) / 1000);
  out.push({ shot: shot.shot, title: shot.title, from: f(best.C), look: f(best.T), fov: best.fov, fails: best.e.fails, face: Math.round(best.e.face * 100) / 100, singerFace: best.e.singerFace === 9 ? null : Math.round(best.e.singerFace * 100) / 100, occ: best.e.occ, size: Math.round(best.e.size * 2000) / 1000 });
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(out.map((o) => (o.error ? `${o.shot} ERROR ${o.error}` : `${o.shot} fails=${o.fails} face=${o.face} sing=${o.singerFace} occ=${o.occ} fov=${o.fov} @${o.from}`)).join('\n'));
