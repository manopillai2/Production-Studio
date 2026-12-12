// Camera solver for ep 54 (learnings CAM-01/CAM-03/framing): for every shot, search static cameras in the room (and through the door gap) so that both heads are
// inside the frame, the faces look at the lens (singers weigh double), nothing solid blocks the heads and the face is a sensible size. Input: the 0.1 s actor samples
// written by tools/checks/home54-check.mjs (storage/tmp/ep54-check/samples.json). Output: cams-solved.json (read by direction.mjs).
import fs from 'node:fs';
const D = JSON.parse(fs.readFileSync('storage/tmp/ep54-check/samples.json', 'utf8'));
const L = JSON.parse(fs.readFileSync(new URL('./music/timing.json', import.meta.url), 'utf8')).lines;
const SING = { mommy: new Set([2, 5, 8, 11, 14, 17, 4, 7, 10, 13, 16, 19, 23, 24]), leo: new Set([0, 1, 3, 6, 9, 12, 15, 18, 20, 21, 22, 4, 7, 10, 13, 16, 19, 23, 24]) };
const BOX = [[-2.6, -0.9, -2.5, -1.9, 0.95], [1.35, 2.65, -2.46, -2.04, 1.5], [-4.4, -3.7, -2.5, -1.85, 1.8], [-0.9, 0.9, -2.5, -1.525, 0.9], [2.85, 4.35, -1.775, -0.825, 0.45], [-3.2, -2.6, -1.5, -0.9, 0.5], [-4.35, -3.85, 0.7, 1.3, 1.0], [-4.5, -3.2, 1.7, 2.4, 0.8], [-1.0, -0.7, 2.4, 2.65, 2.3], [0.7, 1.0, 2.4, 2.65, 2.3], [-2.1, -0.7, 2.5, 3.0, 2.2], [0.7, 2.1, 2.5, 3.0, 2.2], [-4.6, -1.0, 2.4, 2.6, 2.6], [1.0, 4.6, 2.4, 2.6, 2.6], [-2.75, -1.65, 2.25, 2.5, 1.6], [1.3, 2.1, 2.1, 2.5, 0.3], [-4.6, -4.3, 0.7, 2.5, 1.0]];
const inBox = (x, y, z, m = 0) => BOX.some(([x0, x1, z0, z1, h]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m && y < h + m);
const WALLS = new Set([12, 13]);   /* the south walls are single-sided: from outside they are invisible */
const inBoxW = (x, y, z, m, skipWalls) => BOX.some(([x0, x1, z0, z1, h], i) => !(skipWalls && WALLS.has(i)) && x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m && y < h + m);
const blocked = (c, h) => { const sk = c[2] > 2.7; for (let i = 1; i < 26; i++) { const k = i / 26; if (inBoxW(c[0] + (h[0] - c[0]) * k, c[1] + (h[1] - c[1]) * k, c[2] + (h[2] - c[2]) * k, 0, sk)) return true; } return false; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a) => { const m = Math.hypot(...a) || 1; return a.map((v) => v / m); }; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const orig = JSON.parse(fs.readFileSync(new URL('./cams-orig.json', import.meta.url), 'utf8')); // written by direction.mjs (design cameras, not the solved ones)
const out = {}; let prev = null;
const HEAD = { mommy: 1.58 * 0.36, leo: 0.92 * 0.46 };   /* real head heights (m), v5: the solver used 0.3 m for both and framed faces at 45-50% */
const CLOSE = new Set([16, 17, 37, 43, 44]);              /* 0-based shots allowed to be close-ups: Soft and sweet, Sip, Hooray, hug */
D.shots.forEach((sh, k) => {
  const S = D.samples.filter((r) => r.t >= sh.s + 0.1 && r.t <= sh.e - 0.1 && Math.round(r.t * 10) % 3 === 0);
  if (!S.length) return;
  const NEAR = [10, 11, 14, 15, 16];
  const intrudes = (c, f, r, u, th) => { let n = 0; for (const bi of NEAR) { const [x0, x1, z0, z1, h] = BOX[bi]; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) for (let q = 0; q <= 2; q++) { const p = [x0 + (x1 - x0) * i / 4, h * (q + 0.5) / 3, z0 + (z1 - z0) * j / 2]; const d = sub(p, c); const z = dot(d, f); if (z < 0.3) continue; const sx = dot(d, r) / (z * th * 16 / 9), sy = dot(d, u) / (z * th); if (Math.abs(sx) < 1 && Math.abs(sy) < 1 && z < 3.5) n++; } } return n; };
  const score = (c, look, fov) => {
    const f = nrm(sub(look, c)); const r = nrm(cross(f, [0, 1, 0])); const u = cross(r, f); const th = Math.tan(fov * Math.PI / 360);
    let tot = 0, worst = 0;
    for (const s of S) {
      let pen = 0; const li = L.findIndex((l) => s.t >= l.start - 0.1 && s.t <= l.end + 0.1);
      for (const n of ['mommy', 'leo']) {
        const a = s.a[n]; const d = sub(a.head, c); const z = dot(d, f); if (z < 0.5) { pen += 40; continue; }
        const x = dot(d, r) / (z * th * 16 / 9), y = dot(d, u) / (z * th), yt = (dot(d, u) + 0.1) / (z * th); const hp = a.J?.Hips ? sub(a.J.Hips, c) : null; const yh = hp ? dot(hp, u) / (dot(hp, f) * th) : -0.5;
        const ex = Math.max(0, Math.abs(x) - 0.82), ey = Math.max(0, yt - 0.90, -y - 0.85, -yh - 0.88); pen += 30 * (ex + ey);
        const dist = Math.hypot(...d); const to = nrm(sub(c, a.head)); const ang = Math.acos(Math.max(-1, Math.min(1, dot(to, nrm(a.f))))) * 57.3;
        const w = li >= 0 && SING[n].has(li) ? 2 : 1; const tol = (k >= 28 && k <= 33) ? 100 : 65; if (ang > tol) pen += w * (ang - tol) / 2.2;
        const cl = CLOSE.has(k); if (dist < (cl ? 1.3 : 2.2)) pen += 8 * ((cl ? 1.3 : 2.2) - dist); const frac = HEAD[n] / (2 * dist * th); if (frac < 0.05) pen += (0.05 - frac) * 80; if (frac > (cl ? 0.30 : 0.17)) pen += (frac - (cl ? 0.30 : 0.17)) * 90;
        if (blocked(c, a.head) || blocked(c, [a.head[0], a.head[1] - 0.3, a.head[2]])) pen += 6;
      }
      tot += pen; worst = Math.max(worst, pen);
    }
    return tot / S.length + 0.3 * worst + Math.min(24, 0.6 * intrudes(c, f, r, u, th));
  };
  const mid = (s) => ['mommy', 'leo'].map((n) => s.a[n].head).reduce((p, h) => p.map((v, i) => v + h[i] / 2), [0, 0, 0]);
  const m = S.reduce((p, s) => p.map((v, i) => v + mid(s)[i] / S.length), [0, 0, 0]); const look = [m[0], m[1] - 0.12, m[2]];
  const o = orig[k]; const o0 = score(o.from, o.look, o.fov || 40);
  let best = { s: 1e9 };
  const cands = []; for (let x = -3.9; x <= 3.91; x += 0.3) for (let z = -1.95; z <= 2.1; z += 0.3) cands.push([x, z]); for (let x = -3.6; x <= 3.61; x += 0.6) for (let z = 2.9; z <= 4.7; z += 0.6) cands.push([x, z]); for (let x = -0.25; x <= 0.26; x += 0.25) for (let z = 3.3; z <= 5.0; z += 0.4) cands.push([x, z]);
  for (const [x, z] of cands) for (const y of [0.7, 1.0, 1.3, 1.6]) { if (inBox(x, y, z, 0.35)) continue; for (const fov of [32, 36, 40, 44]) {
    const dist = Math.hypot(look[0] - x, look[2] - z); if (dist < 1.0) continue;
    const sc = score([x, y, z], look, fov) + 0.07 * Math.hypot(x - o.from[0], z - o.from[2]) + 0.01 * Math.abs(fov - (o.fov || 40)) + (prev && Math.hypot(x - prev.from[0], z - prev.from[2]) < 1.1 && Math.abs(fov - prev.fov) < 7 ? 2.5 : 0) + (prev && Math.abs(y - prev.from[1]) < 0.2 && Math.hypot(x - prev.from[0], z - prev.from[2]) < 1.6 ? 0.8 : 0);
    if (sc < best.s) best = { s: sc, from: [+x.toFixed(2), y, +z.toFixed(2)], look: look.map((v) => +v.toFixed(2)), fov }; } }
  const keep = (o0 < 0.6 && !(prev && Math.hypot(o.from[0] - prev.from[0], o.from[2] - prev.from[2]) < 1.1 && Math.abs((o.fov || 40) - prev.fov) < 7)) || o0 <= best.s;
  prev = keep ? { from: o.from, fov: o.fov || 40 } : best;
  const mEnd = mid(S[S.length - 1]); const mStart = mid(S[0]);
  if (!keep) { best.look = [mStart[0], mStart[1] - 0.12, mStart[2]].map((v) => +v.toFixed(2)); best.look2 = [mEnd[0], mEnd[1] - 0.12, mEnd[2]].map((v) => +v.toFixed(2)); best.to = best.from.map((v, i) => +(v + (best.look[i] - v) * 0.06).toFixed(2)); }   /* v5: a slow push-in that follows the pair */
  out[k + 1] = keep ? { keep: true, was: +o0.toFixed(2) } : { ...best, s: +best.s.toFixed(2), was: +o0.toFixed(2) };
  console.log(String(k + 1).padStart(2), sh.title.slice(0, 34).padEnd(34), 'was', o0.toFixed(2), keep ? 'KEEP' : `-> ${best.s.toFixed(2)} from ${best.from} fov ${best.fov}`);
});
fs.writeFileSync(new URL('./cams-solved.json', import.meta.url), JSON.stringify(out, null, 1));
