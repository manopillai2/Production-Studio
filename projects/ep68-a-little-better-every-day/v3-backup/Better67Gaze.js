// Episode 67 "A Little Better Every Day": gaze (fork of Silent66Gaze.js, never edited), head turns, head tilts and nods (PLAN-B 2.8, H15/H16; singer map 2.9; ripple delays 2.4).
// At this film's camera distance an iris shift is under a pixel, so the HEAD carries the gaze (>= 50 % of every shift) and the eyes lead
// it by ~70 ms. The head is set absolutely from the target (the captured idle's head toss is replaced, not added to), the chest takes
// 20 % of the yaw, the tilt (roll) comes from the expression and turns toward the subject. Pure in song time.
import * as THREE from 'three';
import { TIMELINE, TYPE, PEOPLE, mj, onSungLine, LINES } from './Better67Face.js';

const { PI, sin, max, min, abs, atan2, hypot, floor } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

// Gaze script: [time, target for all | { teo, ama, nico }]; a child not named keeps the previous target. Targets: a child, 'camera', 'handStar', 'board', 'bunny', 'ball', 'water', 'moon', 'sky',
// 'oak', 'sapling', 'blossom', 'finger', 'toybox', 'teddy', 'apple', 'cup', 'basin', a world point [x, y, z], {y, p} (deg relative to the body: yaw left+, pitch down+) or null (ahead).
const G = [
  [0, 'handStar'], [2.6, { teo: 'camera', ama: 'handStar', nico: 'handStar' }], [3.4, 'bunny'], [5.8, { teo: 'bunny', ama: 'bunny', nico: 'board' }], [6.6, 'board'], [10.18, 'camera'], [14.2, 'board'], [15.4, { teo: 'board', ama: 'camera', nico: 'camera' }],
  [16.0, { teo: { y: 0, p: 40 }, ama: 'teo', nico: 'teo' }], [17.6, { teo: 'bunny', ama: 'teo', nico: 'teo' }], [18.2, { teo: 'sky', ama: 'teo', nico: 'sky' }], [21.0, { ama: 'teo', teo: 'ama' }], [22.9, { teo: 'ama', ama: 'teo', nico: 'ama' }], [26.0, 'camera'], [27.98, 'camera'],
  [31.0, { teo: 'bunny', ama: 'nico', nico: 'ama' }], [33.0, 'camera'], [33.8, 'mirror'], [38.62, { teo: 'mirror', ama: 'mirror', nico: 'mirror' }], [40.4, { teo: 'ama', ama: 'teo', nico: 'mirror' }], [41.58, { teo: 'mirror', ama: 'mirror', nico: 'mirror' }], [44.22, 'mirror'], [45.0, 'camera'],
  [46.96, 'handStar'], [47.7, 'camera'], [49.32, { teo: 'nico', ama: 'bunny', nico: 'teo' }], [51.5, 'water'], [54.52, 'water'], [58.8, 'bunny'], [59.82, 'board'], [60.7, 'camera'], [62.24, 'camera'], [64.0, 'sky'], [67.0, { y: 0, p: -8 }], [67.56, 'toes'], [70.16, 'camera'],
  [73.16, 'board'], [74.0, 'camera'], [74.68, { teo: 'star1', ama: 'teo', nico: 'star1' }], [75.56, 'star1'], [76.78, 'star2'], [78.22, 'star3'], [79.84, { teo: 'camera', ama: 'teo', nico: 'teo' }], [82.9, 'camera'], [83.14, { teo: 'bunny', ama: 'nico', nico: 'ama' }], [84.6, 'board'],
  [85.48, { teo: 'bunny', ama: 'bunny', nico: 'bunny', mom: 'nico' }], [88.0, 'apple'], [90.5, { mom: 'cup' }], [91.0, 'apple'], [93.8, { mom: 'ama' }], [93.5, { teo: 'camera', ama: 'camera', nico: 'camera' }], [95.0, { teo: 'apple', ama: 'teo', nico: 'teo' }], [96.0, { teo: 'nico', ama: 'nico', nico: 'cup' }], [98.2, 'camera'], [98.7, 'board'], [99.6, 'camera'],
  [101.06, 'camera'], [102.64, 'oak'], [103.72, 'oak'], [105.94, 'treetop'], [106.34, { teo: 'ballB', ama: 'ballB', nico: 'ballB' }], [107.94, { teo: 'ball', ama: 'ball', nico: 'ball' }], [110.8, 'camera'], [112.06, 'board'], [113.0, 'camera'], [113.44, { teo: 'mess', ama: 'nico', nico: 'blocks' }],
  [115.88, 'teddy'], [117.2, 'teo'], [118.58, 'blocks'], [121.5, 'ama'], [122.9, 'board'], [123.86, 'camera'], [125.82, 'moon'], [127.0, 'camera'], [127.14, { teo: 'teddy', ama: 'teo', nico: 'teddy', mom: 'ama' }], [131.2, { mom: 'teo' }], [133.6, { mom: 'ama' }], [128.76, 'bunny'], [129.62, { teo: 'ama', ama: 'teo', nico: 'ama' }], [132.0, { teo: null, ama: 'teo', nico: null }],
  [134.68, null], [135.4, 'window'], [136.2, 'bird'], [137.14, 'board'], [141.4, { nico: 'camera', teo: 'board', ama: 'board' }], [142.42, 'board'], [144.98, 'bigstar'], [146.8, 'camera'], [147.54, 'camera'], [150.26, { teo: 'ama', ama: 'nico', nico: 'teo' }], [152.94, 'camera'], [153.2, { mom: 'teo' }],
  [157.3, 'blossom'], [159.78, 'camera'], [165.26, 'camera'], [168.6, 'finger'], [170.86, 'sky'], [174.9, 'camera'], [177.2, { teo: 'camera', ama: 'camera', nico: 'camera' }], [179.3, 'camera'],
];
export const LOOK = Object.fromEntries(['teo', 'ama', 'nico', 'mom'].map((n) => { let cur = null; const out = []; for (const [t, spec] of G) { const v = spec && spec.constructor === Object && !('y' in spec && 'p' in spec) ? spec[n] : spec; if (v === undefined) continue; cur = v; out.push([t, cur]); } return [n, out]; }));
/** nods [time, degrees] */
export const NODS = { ama: [[26.0, 6], [81.9, 6], [134.6, 5]], teo: [[40.3, 5], [125.0, 4]], nico: [[40.5, 5]] };
const DOZE = { teo: [[132.0, 135.6, 12]], nico: [[133.0, 135.6, 12]], ama: [[135.0, 135.6, 6]] };
const LEAN = {};
const at = (K, t) => { let lo = 0, hi = K.length - 1; if (t < K[0][0]) return 0; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (K[m][0] <= t) lo = m; else hi = m - 1; } return lo; };

/** yaw (left +) and pitch (down +), radians, of a target from the head, in the body frame */
function angles(A, origin, target, resolve) {
  if (target == null) return { y: 0, p: 0.05, w: 0.55 };
  if (target.y != null && !Array.isArray(target) && !target.isVector3) return { y: target.y * D, p: target.p * D, w: 1 };
  const P = resolve(target, A); if (!P) return { y: 0, p: 0.05, w: 0.55 };
  const d = P.clone().sub(origin).applyQuaternion(A.hq.clone().invert()); const h = hypot(d.x, d.z);
  const yaw = atan2(d.x, d.z);
  return { y: yaw, p: atan2(-d.y, max(0.02, h)), w: 1 - mj((abs(yaw) - 100 * D) / (50 * D)) };
}

/** v3 lullaby sway (PLAN-V3 8, lullaby-sway): on every sung line Glory and the seated listeners roll +-3 deg on the 3-beat (one sway per
 *  3 s, inside the 5 deg cap); the listeners follow her a beat later. Off the lines Glory keeps her small lull sway; the hosts sway on
 *  their slope for the whole verse */
const sungW = (t) => { let w = 0; for (const l of LINES) w = max(w, win(t, l.start - 0.4, l.end + 0.2, 0.8, 0.9)); return w; };
const LISTEN = { mary: 0.35, joseph: 0.6, ama: 0.5, teo: 0.75, grandpa: 0.9 };
const sway = (n, t, A) => { if (n) return 0;
  if (n === 'glory') { const w = sungW(t); return 3 * sin(2 * PI * t / 3) * w + 1.2 * sin(2 * PI * t / 3) * (1 - w) * (win(t, 12.3, 18, 1, 1) + win(t, 36.1, 45.4, 1, 1) + win(t, 106.7, 113, 1, 1) + 0.6 * win(t, 138.8, 142.6, 1, 1)); }
  if (n.startsWith('host')) return 2.5 * sin(2 * PI * (t - n.charCodeAt(4) * 0.2) / 3) * win(t, 72.0, 84.4, 0.8, 0.6);
  if (LISTEN[n] != null && A?._seated) return 3 * sin(2 * PI * (t - LISTEN[n]) / 3) * sungW(t);
  return 0;
};

/** turn head (and a little chest) to this person's target at t, with tilt and nods. resolve(name|point) -> Vector3. Returns the head
 *  angles and the eye angles for the face (deg) */
export function applyGaze(A, n, t, X, resolve) {
  const K = LOOK[n]; const i = at(K, t); const T = TYPE[PEOPLE[n]];
  A.holder.updateMatrixWorld(true);
  const origin = A.pos('Neck'); origin.y += (A.eyeH || 0.12);
  const cur = K[i], prv = K[i - 1] || cur;
  const c = angles(A, origin, cur[1], resolve), p = angles(A, origin, prv[1], resolve);
  const amp = hypot(c.y - p.y, c.p - p.p) / D; const dur = clamp(0.35 + 0.011 * amp, 0.4, 1.2) * (n === 'grandpa' ? 1.25 : 1);
  const k = i ? mj((t - cur[0] - 0.07) / dur) : 1;
  const wc = (cur[2] ?? 1) * c.w, wp = (prv[2] ?? 1) * p.w;
  let yaw = lerp(p.y * wp, c.y * wc, k), pitch = lerp(p.p * wp, c.p * wc, k);
  yaw = clamp(yaw, -68 * D, 68 * D); pitch = clamp(pitch, -30 * D, 34 * D);
  // tilt: toward the subject (top of the head toward it); straight ahead = the person's own side
  const habit = hash(n) % 2 ? 1 : -1; const side = clamp(yaw / (12 * D), -1, 1); const sgn = -(side + habit * (1 - abs(side)));
  let roll = sgn * min(X.roll, T.roll) * D + sway(n, t, A) * D;
  let extra = X.pitch * D;
  for (const [a, deg] of NODS[n] || []) { const u = (t - a) / (n === 'grandpa' ? 1.1 : 0.85); if (u > 0 && u < 1) extra += sin(PI * u) * deg * D * 1.15; }
  for (const [a, b, deg] of DOZE[n] || []) extra += deg * D * win(t, a, b, 1.5, 0.9);
  for (const [a, b, pp, rr] of LEAN[n] || []) { const w = win(t, a, b, 1.4, 1.2); extra += pp * D * w; roll = lerp(roll, -sgn * habit * rr * D || rr * D, w); }
  // while she sings the chin never tips away from the lens and the head stays nearly level (the mouth must read)
  const sung = n === 'glory' && onSungLine(t);
  if (sung) roll = clamp(roll, -5 * D, 5 * D);
  const hp = clamp(pitch + (sung ? clamp(extra, -6 * D, 6 * D) : extra), -32 * D, 38 * D);
  // chest share, then neck half way, then the head exactly
  A.turn('Spine2', 0, yaw * 0.2, 0); A.holder.updateMatrixWorld(true);
  const want = (a, b, c2) => A.hq.clone().multiply(Q().setFromEuler(new THREE.Euler(a, b, c2, 'YXZ')));
  const set = (name, q, w) => { const bone = A.b[name]; const now = bone.getWorldQuaternion(Q()); now.slerp(q, w); bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(now)); bone.updateMatrixWorld(true); };
  set('Neck', want(hp * 0.45, yaw * 0.6, roll * 0.4).multiply(A.restQ.Neck), 0.9);
  set('Head', want(hp, yaw, roll).multiply(A.restQ.Head), 0.94);
  A.holder.updateMatrixWorld(true);
  return { yaw: yaw / D, pitch: hp / D, roll: roll / D, i };
}

/** eye morph weights (after the head is posed): the eyes saccade to the target first and take what the head leaves; short darts for the
 *  children's shy / proud beats (with a small head yaw) */
export function eyesAt(A, n, t, resolve) {
  const K = LOOK[n]; const i = at(K, t); const cur = K[i], prv = K[i - 1] || cur;
  const head = A.b.Head.getWorldQuaternion(Q()).multiply(A.restQ.Head.clone().invert()).invert(); const e = A.pos('Neck'); e.y += (A.eyeH || 0.12);
  const dir = (tg) => {
    if (tg == null || (tg.y != null && !Array.isArray(tg) && !tg.isVector3)) return { y: 0, p: 0 };
    const P = resolve(tg, A); if (!P) return { y: 0, p: 0 }; const d = P.sub(e).applyQuaternion(head); if (d.z < 0) return { y: 0, p: 0 };
    return { y: atan2(d.x, d.z) / D, p: atan2(-d.y, hypot(d.x, d.z)) / D };
  };
  const a = dir(prv[1]), b = dir(cur[1]); const amp = hypot(a.y - b.y, a.p - b.p); const k = i ? mj((t - cur[0]) / (0.035 + 0.0022 * amp + 0.03)) : 1;
  let y = lerp(a.y, b.y, k), p = lerp(a.p, b.p, k);
  // fixational drift
  const j = floor(t / 1.1 + hash(n) % 7); const jit = (s) => (((Math.sin(j * s) * 43758.5453) % 1) + 1) % 1 - 0.5; y += 2 * jit(12.9898); p += 1.2 * jit(78.233);
  for (const [a0, z] of DARTS[n] || []) if (t > a0 && t < z) { const s = floor((t - a0) / 0.5) % 2 ? -1 : 1; y += s * 9 * win(t, a0, z - 0.12, 0.08, 0.12); }
  let yw = y / 13.5, pw = p / 10; const r = hypot(yw / 1.3, pw / 1.3); if (r > 1) { yw /= r; pw /= r; }
  const o = {}; if (yw > 0) o.eyeLookLeft = yw; else o.eyeLookRight = -yw; if (pw > 0) o.eyeLookDown = pw; else o.eyeLookUp = -pw;
  return o;
}
const DARTS = { teo: [[60.9, 62.3], [115.4, 116.4]], ama: [[93.6, 94.6]], glory: [] };
void TIMELINE; void V;
