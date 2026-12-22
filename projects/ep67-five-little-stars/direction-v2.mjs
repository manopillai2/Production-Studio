// PLAN: PLAN.md
// SCAFFOLD: ep67 v1 technical only (posture/contact skills, face and gaze machinery, music timing); the choreography, set and cameras are the user's DIRECTION-V2.md (70 shots, 24 fps, 4929 frames)
// Ep 67 "Five Little Stars" v2 shot compiler. direction-v2-shots.json (parsed from the user's document: frame ranges, titles, camera words, beats) + the per-shot framing table below
// -> shots.json -> the studio API (replaces episode 67's shots; Preview V1 stays on disk). Cameras are computed from the pure scripts (Stars67RScript.js): children and stars are framed by points.
//   DRY=1 node direction-v2.mjs   print the table, store nothing (writes shots.json)
//   node direction-v2.mjs         replace episode 67's shots through the studio API
import fs from 'node:fs';
import * as S from '../../client/src/engine/Stars67RScript.js';
const V2 = JSON.parse(fs.readFileSync(new URL('shots-v2.json', import.meta.url), 'utf8')); // preview V2 cameras (the benchmark shot 14 keeps its V2 camera)
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 67; const ASPECT = 16 / 9;
const DOC = JSON.parse(fs.readFileSync(new URL('direction-v2-shots.json', import.meta.url), 'utf8'));
const LINES = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url))).lines;
const r3 = (x) => Math.round(x * 1000) / 1000; const D = Math.PI / 180;
const V = (x, y, z) => ({ x, y, z });
const sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z); const add = (a, b) => V(a.x + b.x, a.y + b.y, a.z + b.z); const mul = (a, k) => V(a.x * k, a.y * k, a.z * k);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z; const nrm = (a) => mul(a, 1 / (Math.hypot(a.x, a.y, a.z) || 1)); const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const KN = { t: 'teo', a: 'ama', n: 'nico' };
// a point descriptor at time t: 'h:t' head, 'w:t' waist, 'f:t' feet, 's:0' star, 'g' gate handle, 'p:x,y,z' a world point, 'b' blanket
function P(d, t) {
  if (d === 'R') { const r = S.roofAnchor(t); return V(r[0], r[1], r[2]); } if (d === 'B') { const r = S.baseAnchor(t); return V(r[0], r[1], r[2]); }
  if (d === 'g') { const h = S.gateHandle(t); return V(h[0], h[1], h[2]); }
  if (d === 'b') return V(S.BLANKET.x, 0.2, S.BLANKET.z);
  const [k, v] = d.split(':');
  if (k === 'p') { const [x, y, z] = v.split(',').map(Number); return V(x, y, z); }
  if (k === 's') { const p = S.starAt(+v, t).p; return V(p[0], p[1], p[2]); }
  const n = KN[v]; const p = S.posAt(n, t); const gy = S.ground(p.x, p.z); const kn = S.kneelAt(n, t); const H = S.KH[n];
  if (k === 'T') return V(p.x, gy + H * (1.0 - 0.36 * kn), p.z); if (k === 'C') return V(p.x, gy + H * (0.77 - 0.36 * kn), p.z); if (k === 'h') return V(p.x, gy + H * (0.88 - 0.36 * kn), p.z); if (k === 'w') return V(p.x, gy + H * (0.5 - 0.2 * kn), p.z); return V(p.x, gy + 0.05, p.z);
}
const centre = (pts) => { const lo = V(1e9, 1e9, 1e9), hi = V(-1e9, -1e9, -1e9); for (const p of pts) { lo.x = Math.min(lo.x, p.x); lo.y = Math.min(lo.y, p.y); lo.z = Math.min(lo.z, p.z); hi.x = Math.max(hi.x, p.x); hi.y = Math.max(hi.y, p.y); hi.z = Math.max(hi.z, p.z); } return mul(add(lo, hi), 0.5); };
/** frame the points: camera on the circle (yaw 0 = +z, + toward +x) at elevation el, distance fitted to the field of view (pad = margin factor, lift raises the subject above the caption band) */
function frame(pts, { yaw = 0, el = 0, fov = 34, pad = 1.2, lift = 0.1, minD = 0.8 }) {
  const dir = V(Math.sin(yaw * D) * Math.cos(el * D), Math.sin(el * D), Math.cos(yaw * D) * Math.cos(el * D)); const f = mul(dir, -1);
  const right = nrm(cross(f, V(0, 1, 0))); const up = cross(right, f); const c0 = centre(pts);
  let lx = 1e9, hx = -1e9, ly = 1e9, hy = -1e9; for (const p of pts) { const q = sub(p, c0); const x = dot(q, right), y = dot(q, up); lx = Math.min(lx, x); hx = Math.max(hx, x); ly = Math.min(ly, y); hy = Math.max(hy, y); }
  const cx = (lx + hx) / 2, cy = (ly + hy) / 2; const hw = (hx - lx) / 2, hh = (hy - ly) / 2; const tn = Math.tan(fov * D / 2);
  let c = add(add(c0, mul(right, cx)), mul(up, cy)); let near = 0; for (const p of pts) near = Math.max(near, dot(sub(p, c), dir));
  const d = Math.max(minD, Math.max(hh / tn, hw / (tn * ASPECT)) * pad + near);
  c = add(c, mul(up, -lift * tn * d)); // the subject sits higher in the frame
  return { from: add(c, mul(dir, d)), look: c, fov };
}
/** v3: frame by TARGET: the subject (children, faces) takes `share` of the frame height; every other point must stay inside the 7% margins (the subject then shrinks if it has to) */
function frame2(all, subj, { yaw = 0, el = 0, fov = 34, share = 0.7, lift = 0.04, minD = 0.55, margin = 0.07 }) {
  const dir = V(Math.sin(yaw * D) * Math.cos(el * D), Math.sin(el * D), Math.cos(yaw * D) * Math.cos(el * D)); const f = mul(dir, -1);
  const right = nrm(cross(f, V(0, 1, 0))); const up = cross(right, f); const c0 = centre(all); const tn = Math.tan(fov * D / 2);
  const ext = (pts, ax) => { let lo = 1e9, hi = -1e9; for (const p of pts) { const v = dot(sub(p, c0), ax); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
  const [sl, sh] = ext(subj, up); let ns = -1e9; for (const p of subj) ns = Math.max(ns, dot(sub(p, c0), dir)); const dT = (sh - sl) / (share * 2 * tn) + Math.max(0, ns);
  const [ul, uh] = ext(all, up), [rl, rh] = ext(all, right); const hh = (uh - ul) / 2, hw = (rh - rl) / 2; let near = 0; for (const p of all) near = Math.max(near, dot(sub(p, c0), dir));
  const dF = Math.max(hh / (tn * (1 - margin)), hw / (tn * ASPECT * (1 - margin))) + near;
  const d = Math.max(minD, dT, dF); let c = add(add(c0, mul(right, (rl + rh) / 2)), mul(up, (ul + uh) / 2)); c = add(c, mul(up, -lift * tn * d));
  return { from: add(c, mul(dir, d)), look: c, fov, share: (sh - sl) / (2 * tn * d) };
}
/** a camera standing near the children looking up at the sky points, fov fitted */
function sky(pts, { at, pad = 1.18, dx = -0.4, h = 1.35, back = 3.0 }) {
  pts = pts.flatMap((p) => [V(p.x - 1.25, p.y - 1.25, p.z), V(p.x + 1.25, p.y + 1.25, p.z)]); // the outer stars at their largest pulse keep 5-8% margins
  const g = at; const from = V(g.x + dx, g.y + h, g.z + back); const cen = centre(pts); const f = nrm(sub(cen, from)); const right = nrm(cross(f, V(0, 1, 0))); const up = cross(right, f);
  let ty = 0, tx = 0; for (const p of pts) { const q = sub(p, from); const z = dot(q, f); ty = Math.max(ty, Math.abs(dot(q, up)) / z); tx = Math.max(tx, Math.abs(dot(q, right)) / z); }
  return { from, look: cen, fov: Math.min(60, Math.max(16, 2 * Math.atan(Math.max(ty, tx / ASPECT) * pad) / D)) };
}
const ALLH = ['h:t', 'h:a', 'h:n']; const ALLW = ['h:t', 'h:a', 'h:n', 'w:t', 'w:a', 'w:n']; const ALLF = ['f:t', 'f:a', 'f:n', 'h:t', 'h:a', 'h:n']; const STARS = [0, 1, 2, 3, 4].map((i) => `s:${i}`);
// per shot: { a: points at the start (default = pts), b: points at the end, kind, yaw, yaw2, el, el2, fov, fov2, pad, pad2, lift }
const T = {
  1: { pts: ['h:t', 's:0'], yaw: -8, fov: 26, pad: 1.7, minD: 0.55, lift: 0.04 }, 2: { pts: ['h:t', 's:0'], yaw: -42, fov: 30, pad: 1.7, minD: 0.7 },
  3: { pts: STARS, yaw: 0, fov: 34, pad: 1.3, lift: 0 }, 4: { pts: [...ALLH, 's:0'], yaw: -28, fov: 34, pad: 1.3 },
  5: { pts: ALLW, yaw: 42, yaw2: 8, el: 3, fov: 44, share: 0.45, pad: 1.25 }, 6: { pts: ALLW, yaw: 0, fov: 34, pad: 1.2 }, 7: { pts: ['h:n', 's:2'], yaw: 38, fov: 30, pad: 1.5, minD: 0.7 },
  8: { pts: ['h:t', 'h:a', 'w:t', 'w:a'], yaw: -14, fov: 32, pad: 1.25 }, 9: { pts: ALLF, yaw: 0, fov: 32, fov2: 40, pad: 1.25, pad2: 1.5 },
  10: { pts: ALLF, yaw: 38, fov: 40, share: 0.55, pad: 1.2, el: -3 }, 11: { pts: ALLW, yaw: 28, fov: 36, pad: 1.2 }, 12: { pts: ['h:t', 'h:a', 'h:n', 'w:t', 'w:a'], yaw: 24, el: 5, fov: 34, pad: 1.25 },
  13: { pts: ALLW, yaw: 0, fov: 34, pad: 1.2 }, 14: { pts: ['h:t', 'p:3.9,0.15,-0.95', ...STARS], yaw: 36, fov: 40, pad: 1.2 }, 15: { pts: [...STARS, 'p:3.9,0.1,-0.95'], yaw: 0, fov: 38, pad: 1.75 },
  16: { pts: ['h:t', 's:0', 'p:3.55,0.4,-0.4'], yaw: 22, yaw2: 8, fov: 30, pad: 1.35, pad2: 1.15 }, 17: { pts: ['h:t', 'w:t', 's:0'], yaw: 10, fov: 30, share: 0.46, pad: 1.4 },
  18: { pts: ALLW, yaw: 0, fov: 36, pad: 1.15 }, 19: { pts: [...ALLW, 'p:3.55,0.2,-0.1'], yaw: -12, el: 3, fov: 34, pad: 1.25 },
  20: { a: ['h:t', 'h:a', 'h:n', 's:0'], b: ['p:5.8,0.1,-2.4', 's:1', 's:2', 'h:t', 'h:a', 'h:n'], yaw: 0, yaw2: 10, fov: 40, fov2: 44, share: 0.5, pad: 1.2 },
  21: { pts: [...ALLH, 's:1', 's:2', 's:3', 's:4'], yaw: 0, fov: 40, pad: 1.1 }, 22: { pts: ['h:n', 'w:n', 's:1'], yaw: 22, el: 17, fov: 32, pad: 1.3 },
  23: { pts: ['h:n', 's:1', 'h:a'], yaw: 14, fov: 28, pad: 1.3 }, 24: { pts: ALLW, yaw: 0, fov: 34, pad: 1.2 }, 25: { pts: [...ALLH, ...ALLW, 's:1'], yaw: 0, fov: 40, pad: 1.15 },
  26: { pts: ALLW, yaw: 16, el: 26, fov: 36, share: 0.6, pad: 1.2 }, 27: { pts: ALLF, yaw: 4, el: -3, fov: 40, share: 0.55, pad: 1.22 }, 28: { pts: ALLW, yaw: 24, fov: 34, pad: 1.2 },
  29: { pts: ['h:t', 'h:a', 'p:7.0,0.9,-0.95'], yaw: 0, fov: 30, pad: 1.3 }, 30: { pts: ALLW, yaw: 0, fov: 34, pad: 1.2 },
  31: { a: ALLF, b: [...ALLH, 's:2', 's:3', 's:4'], yaw: 34, yaw2: 6, fov: 36, fov2: 40, pad: 1.2 }, 32: { pts: ['s:2', 's:3', 's:4', 'p:9.6,1.0,-0.95', 'p:11.2,1.0,-0.95', 'h:t'], yaw: 0, el: -7, fov: 36, pad: 1.1 },
  33: { pts: ['h:t', 's:2'], yaw: 16, el: -9, fov: 28, pad: 1.45, minD: 0.7 }, 34: { pts: ['h:t', 's:2'], yaw: 12, el: -7, fov: 28, pad: 1.45, minD: 0.7 }, 35: { pts: ['h:t', 'w:t'], yaw: 0, fov: 28, share: 0.4, pad: 1.3 },
  36: { pts: ALLH, yaw: 0, fov: 32, pad: 1.25 }, 37: { pts: [...ALLH, ...ALLW], yaw: 0, fov: 34, fov2: 38, pad: 1.2 },
  38: { pts: ['h:a', 'h:t', 'h:n', 'g'], yaw: 22, fov: 36, pad: 1.25 }, 39: { pts: ['s:3', 's:4', 'g', 'h:a'], yaw: 0, el: 4, fov: 38, pad: 1.2 },
  40: { pts: ['g', 'h:a', 'w:a', 'p:11.05,0.5,-0.55', 's:3'], subjK: ['a'], share: 0.6, yaw: 55, fov: 34, pad: 1.3 }, 41: { pts: [...ALLH, 's:3', 'g'], yaw: 24, fov: 36, pad: 1.2 },
  42: { pts: ['h:t', 'h:a'], yaw: -26, fov: 30, pad: 1.35 }, 43: { pts: ALLH, yaw: 0, fov: 30, pad: 1.3 },
  44: { a: [...ALLH, 's:3'], b: ['s:4', 'b', ...ALLH], yaw: 30, yaw2: 6, fov: 36, pad: 1.2 }, 45: { a: ['s:4', 'b'], b: ['p:12.15,0.2,0.3', ...ALLH], yaw: 14, el: 8, el2: 22, fov: 36, pad: 1.2 },
  46: { pts: ['h:t', 'h:a', 'p:12.1,0.1,0.1'], yaw: 0, el: 12, fov: 32, pad: 1.2 }, 47: { pts: ['s:4'], yaw: 0, el: -5, fov: 28, pad: 2.0, minD: 3 }, 48: { pts: ['s:4', 'h:a'], yaw: 14, fov: 28, pad: 1.3 },
  49: { pts: ['w:t', 'w:a', 'b', 'h:t'], yaw: 0, el: 18, fov: 32, pad: 1.2 }, 50: { pts: ['h:t', 'h:a', 'R', 'B', 'w:t', 'w:a'], yaw: 4, el: 14, fov: 32, pad: 1.1, lift: 0.02, noFit: true }, 51: { pts: ['h:t', 'h:a', 'R', 'B', 'w:t', 'w:a'], yaw: 12, el: 16, fov: 30, pad: 1.08, lift: 0.02, noFit: true },
  52: { a: [...ALLH, 'R', 'B', 'w:t', 'w:a'], b: [...ALLH, 'R', 'B', 'w:t', 'w:a'], yaw: 0, el: 16, fov: 34, pad: 1.1, noFit: true }, 53: { kind: 'sky', pts: STARS }, 54: { pts: ALLW, yaw: -20, fov: 36, share: 0.55, pad: 1.25, extra: ['b'] },
  55: { kind: 'sky', pts: STARS }, 56: { kind: 'sky', pts: STARS }, 57: { pts: ALLW, yaw: 0, fov: 40, share: 0.5, pad: 1.2 },
  58: { a: ['h:t', 'h:a', 'b'], b: [...ALLH, 'b'], yaw: 20, el: 6, fov: 34, fov2: 38, pad: 1.3, pad2: 1.25 }, 59: { pts: ALLF, yaw: 4, el: 4, fov: 42, share: 0.52, pad: 1.3 },
  60: { a: ALLH, b: ALLH, yaw: -30, el: 6, fov: 40, pad: 1.25 }, 61: { pts: ALLW, yaw: 0, fov: 34, pad: 1.2 }, 62: { pts: ALLF, yaw: 28, el: 13, fov: 34, pad: 1.3 },
  63: { pts: [...ALLW], yaw: 0, fov: 32, pad: 1.2 }, 64: { pts: [...ALLH, ...STARS], yaw: -18, el: 3, fov: 38, pad: 1.15 }, 65: { pts: [...ALLH, 's:0'], yaw: 0, fov: 30, pad: 1.3 },
  66: { pts: ['h:t', 'w:t', 's:0', 'h:a'], yaw: 0, fov: 30, pad: 1.25 }, 67: { a: ['h:t', 'p:10.0,0.3,-0.8'], b: ['h:t', 'w:t'], subjK: ['t'], share: 0.6, yaw: 30, yaw2: 0, fov: 38, fov2: 28, pad: 1.1, pad2: 1.35 },
  68: { pts: ['h:t', 'w:t', 's:0'], yaw: 0, fov: 28, pad: 1.4 }, 69: { pts: [...ALLH, 's:0'], yaw: 0, fov: 34, pad: 1.2, final: true }, 70: { pts: [...ALLH, ...STARS, 'p:13.45,0.3,-0.6'], yaw: 0, fov: 36, pad: 1.18 },
};
const CL = { close: [1, 2, 7, 17, 23, 29, 33, 34, 35, 48, 65, 68], face2: [8, 36, 42, 43, 66], med: [16, 22, 40, 67, 46, 49, 50, 51], grp: [4, 6, 9, 10, 11, 12, 13, 18, 19, 20, 24, 25, 27, 28, 30, 31, 37, 38, 41, 44, 54, 57, 59, 61, 62, 63, 64, 69] };
const SHARE = { close: 0.5, face2: 0.5, med: 0.72, grp: 0.64 };
const clsOf = (n) => Object.entries(CL).find(([, L]) => L.includes(n))?.[0];
const kidsIn = (pts) => [...new Set(pts.filter((d) => /^[hwf]:[tan]$/.test(d)).map((d) => d.slice(2)))];
const subjectOf = (cls, pts, c) => { const K = c.subjK || kidsIn(pts); if (!K.length) return null; return cls === 'close' || cls === 'face2' ? K.flatMap((k) => [`T:${k}`, `C:${k}`]) : K.flatMap((k) => [`T:${k}`, `f:${k}`]); };
const arr = (p) => [r3(p.x), r3(p.y), r3(p.z)];
const shots = [];
for (const s of DOC) {
  const c = T[s.n]; if (!c) throw new Error(`no framing for shot ${s.n}`);
  const t0 = s.a + 0.12, t1 = s.b - 0.12; const mk = (t, A, yawK, elK, fovK, padK, kind) => {
    const pts = (A || c.pts).map((d) => P(d, t)).concat((c.extra || []).map((d) => P(d, t)));
    if (kind === 'sky') { const g = centreOfKids(t); return sky(pts, { at: g, pad: c.pad || 1.18 }); }
    const cls = clsOf(s.n); const sj = cls ? subjectOf(cls, A || c.pts, c) : null;
    if (sj && !(c.noFit)) { const base0 = (A || c.pts).filter((d) => !((cls === 'close' || cls === 'face2') && /^w:/.test(d))); const all = [...new Set([...base0, ...(c.extra || []), ...sj])].map((d) => P(d, t)); return frame2(all, sj.map((d) => P(d, t)), { yaw: yawK, el: elK, fov: fovK, share: c.share ?? SHARE[cls], lift: c.lift ?? 0.04, minD: c.minD ?? 0.55 }); }
    return frame(pts, { yaw: yawK, el: elK, fov: fovK, pad: padK, lift: c.lift ?? 0.1, minD: c.minD ?? 0.8 });
  };
  const A = mk(t0, c.a, c.yaw ?? 0, c.el ?? 0, c.fov ?? 34, c.pad ?? 1.2, c.kind); const Bk = mk(t1, c.b, c.yaw2 ?? c.yaw ?? 0, c.el2 ?? c.el ?? 0, c.fov2 ?? c.fov ?? 34, c.pad2 ?? c.pad ?? 1.2, c.kindB || c.kind);
  const toy = { from: arr(A.from), look: arr(A.look), fov: r3(A.fov), to: arr(Bk.from), look2: arr(Bk.look), fov2: r3(Bk.fov), linear: true };
  const FC = S.FINALCAM; if (s.n === 70) Object.assign(toy, { from: FC.from, look: FC.look, fov: FC.fov, to: FC.from, look2: FC.look, fov2: FC.fov });
  if (s.n === 69) Object.assign(toy, { to: FC.from, look2: FC.look, fov2: FC.fov });
  if (s.n === 14) Object.assign(toy, V2[13].camera.toy); // the user's visual benchmark (00:37): unchanged from V2
  const li = (x) => { let k = 0; for (const l of LINES) if (x >= l.start - 0.05) k = l.i; return k; };
  const water = s.n >= 20 && s.n <= 26;
  shots.push({ title: `${String(s.n).padStart(2, '0')} ${s.title}: ${s.cam}`, line_from: li(s.a + 0.1), line_to: li(s.b - 0.1), start_override: r3(s.a), end_override: r3(s.b),
    setting: { stars67r: true, motionVersion: 'v2', motionKey: 'ep67-five-little-stars' }, actors: [],
    camera: { toy, dof: c.kind === 'sky' ? 0 : water ? 0.5 : 0.6, transition: 'cut' },
    lighting: { preset: 'day', cine: { hemi: { sky: '#DDE2FF', ground: '#9A9FC4', i: 0.64 }, sun: { color: '#F0F3FF', i: 1.0, pos: [0.35, 0.55, 0.8] }, rim: { color: '#C9D6FF', i: 0.8 }, env: 0.32, bg: '#6A68AC' },
      grade: { exposure: 1.02, sat: 1.12, contrast: 1.05, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: 0.2, bloom: 0.42, threshold: 0.72 }, hq: { ao: 0.5, aoR: 0.45, env: false } } });
}
function centreOfKids(t) { const g = S.groupAt(t); return V(g.x, S.ground(g.x, g.z), g.z); }
const dur = shots.at(-1).end_override; if (Math.abs(dur - 205.36) > 0.03 && Math.abs(dur - 205.375) > 0.03) throw new Error(`shot list ends at ${dur}`);
if (shots.length !== 70) throw new Error(`${shots.length} shots, expected 70`);
fs.writeFileSync(new URL('featured.json', import.meta.url), JSON.stringify(Object.fromEntries(DOC.map((d) => [d.n, [...new Set([...(T[d.n].subjK || []), ...kidsIn(T[d.n].a || T[d.n].pts || []), ...kidsIn(T[d.n].b || [])])]]))));
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
for (const s of shots) { const c = s.camera.toy; console.log(String(s.start_override).padStart(7), String(s.end_override).padStart(7), s.title.slice(0, 52).padEnd(52), c.from.join(','), '->', c.look.join(','), c.fov); }
console.log(`${shots.length} shots, min ${Math.min(...shots.map((s) => s.end_override - s.start_override)).toFixed(2)} s`);
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP || ep.title !== 'Five Little Stars') throw new Error(`refusing: got episode ${ep.id} ${ep.title}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== EP) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
{ const cues = JSON.parse(fs.readFileSync(new URL('label-cues.json', import.meta.url), 'utf8')); const cur = await call('GET', `/api/episodes/${EP}`); const look = typeof cur.look === 'string' ? JSON.parse(cur.look) : (cur.look || {}); look.number_cues = cues; await call('PUT', `/api/episodes/${EP}/look`, look); console.log('learning label cues stored:', cues.length); }
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots; console.log('stored', got.length, 'shots in episode', EP);
