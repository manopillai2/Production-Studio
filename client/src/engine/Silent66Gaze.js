// Episode 66 "Silent Night": gaze, head turns, head tilts and nods (PLAN-B 2.8, H15/H16; singer map 2.9; ripple delays 2.4).
// At this film's camera distance an iris shift is under a pixel, so the HEAD carries the gaze (>= 50 % of every shift) and the eyes lead
// it by ~70 ms. The head is set absolutely from the target (the captured idle's head toss is replaced, not added to), the chest takes
// 20 % of the yaw, the tilt (roll) comes from the expression and turns toward the subject. Pure in song time.
import * as THREE from 'three';
import { TIMELINE, TYPE, PEOPLE, mj } from './Silent66Face.js';

const { PI, sin, max, min, abs, atan2, hypot, floor } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

const hosts = (d) => [[0, null], [71.3 + d, 'glory'], [75.6 + d, { y: 0, p: 6 }], [78 + d, 'shelter'], [84 + d, null]];
/** per person [time, target, weight]. target: a person, 'baby', 'camera', 'sky', 'dawn', 'star', 'shelter', 'lantern', 'gift', 'lamb',
 *  'donkey', 'doves', a world point [x, y, z], {y, p} (deg, relative to the body: yaw left+, pitch down+) or null (ahead) */
export const LOOK = {
  // Glory holds every named thing on its word (SCENE-08); listeners follow her with the ripple delays
  glory: [[0, 'camera'], [2.6, 'doves'], [4.6, 'camera'], [8.2, 'baby'], [11.9, 'camera'], [13.72, 'sky'], [15.7, 'camera'], [16.4, 'baby'], [18.0, 'camera'], [20.6, { y: -8, p: 0 }], [22.88, 'lantern'],
    [24.4, 'mary'], [27.2, 'mary'], [28.84, 'baby'], [31.8, 'baby'], [36.0, 'baby'], [37.88, 'sky'], [39.18, 'baby'], [45.6, 'baby'], [46.6, { y: 0, p: 8 }], [48.7, { y: 125, p: 2 }], [49.6, null],
    [51.54, 'camera'], [52.94, 'sky'], [55.5, 'grandpa'], [57.58, 'ama'], [58.5, 'teo'], [59.3, 'camera'], [60.9, 'grandpa'], [62.3, 'camera'], [66.3, 'sky'], [67.98, 'ama'], [69.6, 'teo'],
    [71.24, 'hostB'], [73.02, 'camera'], [75.18, 'shelter'], [77.9, 'camera'], [79.6, 'ama'], [81.4, 'ama'], [82.4, 'shelter'], [85.32, 'shelter'], [86.04, null], [89.5, 'camera'], [90.6, null],
    [95.4, 'teo'], [97.6, null], [103.2, 'joseph'], [104.4, 'baby'], [106.74, 'teo'], [108.14, 'sky'], [109.2, 'camera'], [110.56, 'baby'], [113.2, 'camera'], [114.3, 'baby'], [117.26, 'baby'],
    [119.6, 'teo'], [121.6, 'camera'], [123.0, 'baby'], [124.6, 'camera'], [126.32, 'dawn'], [128.2, 'baby'], [130.2, 'ama'], [131.14, 'camera'], [133.2, 'mary'], [134.4, 'baby'], [135.44, 'camera'],
    [138.74, 'baby'], [142.8, 'baby'], [147.0, null]],
  // Mary: the baby, and everyone who comes to love him
  mary: [[0, 'baby'], [11.4, 'donkey'], [12.9, 'baby'], [23.13, 'sky', 0.3], [24.15, 'baby'], [27.2, 'glory'], [28.84, 'baby'], [38.13, 'sky', 0.35], [39.15, 'baby'], [99.0, 'baby'], [100.5, 'joseph'], [102.4, 'baby'],
    [103.6, 'glory'], [106.74, 'teo'], [108.4, 'sky', 0.4], [109.4, 'baby'], [113.0, 'baby'], [119.8, 'teo'], [121.6, 'baby'], [126.55, 'dawn', 0.4], [128.0, 'baby'], [130.6, 'ama'], [132.0, 'baby'],
    [133.6, 'baby'], [134.0, 'ama'], [135.7, 'glory'], [136.3, 'grandpa'], [137.4, 'baby'], [145.5, 'baby']],
  joseph: [[0, 'lantern'], [4.5, { y: 0, p: 10 }], [8.6, 'lantern'], [11.2, 'mary'], [12.6, null], [20.0, 'donkey'], [27.3, 'glory'], [28.6, 'mary'], [31.0, 'donkey'], [36.0, null], [39.9, 'mary'], [43.0, { y: 0, p: 22 }],
    [99.0, null], [101.6, 'glory'], [103.4, 'glory'], [105.8, 'grandpa'], [108.0, { y: 0, p: 8 }], [112.6, 'baby'], [116.0, 'baby'], [126.65, 'dawn'], [128.4, 'baby'], [135.7, 'glory'], [137.6, 'baby'], [140.34, 'mary'], [141.6, 'baby']],
  ama: [[0, 'lamb'], [55.6, 'glory'], [59.6, 'glory'], [63.5, 'sky'], [67.0, 'sky'], [69.4, 'hostA'], [73.02, 'hostB'], [76.3, 'glory'], [76.9, 'shelter'], [79.3, 'grandpa'], [80.4, 'basket'], [81.4, 'glory'], [82.6, 'basket'],
    [83.4, 'lamb'], [85.3, 'shelter'], [86.04, null], [88.4, 'teo'], [89.4, null], [92.0, 'basket'], [93.1, null], [95.3, 'teo'], [96.2, 'glory'], [99.0, null], [103.5, 'joseph'], [105.0, 'baby'],
    [107.8, 'teo'], [108.34, 'sky'], [109.4, 'baby'], [115.4, 'baby'], [117.7, 'baby'], [119.0, 'baby'], [126.52, 'dawn'], [128.1, 'baby'], [133.4, 'mary'], [134.8, 'baby'], [135.6, 'teo'], [136.6, 'glory'], [138.74, 'baby'], [145.0, 'teo'], [147.0, 'baby']],
  // Teo: head tilts and darts; once he has seen the baby he hardly looks anywhere else
  teo: [[0, null], [58.8, 'glory'], [60.9, 'grandpa'], [62.35, 'glory'], [62.9, 'grandpa', 0.9], [63.4, 'glory'], [65.5, 'sky'], [68.8, 'ama'], [69.6, 'hostD'], [73.02, 'hostC'], [75.8, 'ama'], [76.5, 'shelter'], [80.6, 'grandpa'],
    [82.6, 'glory'], [83.5, 'grandpa'], [84.6, 'shelter'], [86.04, null], [89.0, 'ama'], [90.2, null], [95.0, { y: 0, p: -8 }], [97.3, 'grandpa'], [98.6, null], [103.6, 'baby'],
    [107.3, 'mary'], [108.2, 'glory'], [109.1, 'joseph'], [110.2, 'baby'], [115.4, 'ama'], [115.95, 'baby'], [125.4, 'dawn'], [127.9, 'baby'], [132.3, 'mary'], [133.35, 'baby'], [135.8, 'ama'], [136.4, 'baby'],
    [138.6, { y: -35, p: 30 }], [139.4, 'baby'], [142.9, 'baby'], [144.4, 'grandpa', 0.7], [146.0, null]],
  grandpa: [[0, null], [58.0, 'glory'], [63.6, 'sky'], [67.98, 'sky'], [69.9, 'hostB'], [73.02, 'hostC'], [74.1, 'glory'], [75.6, 'shelter'], [79.6, 'ama'], [81.2, 'glory'], [81.8, 'teo'], [84.6, 'shelter'], [86.04, null], [87.6, 'teo'],
    [88.8, null], [94.9, 'teo'], [98.8, null], [103.6, 'joseph'], [105.2, 'mary'], [108.0, 'teo'], [108.44, 'sky'], [109.5, 'baby'], [126.55, 'dawn'], [128.0, 'baby'], [136.0, 'mary'], [138.2, 'baby'], [143.6, 'teo'], [145.2, 'baby']],
  hostA: hosts(0), hostB: hosts(0.2), hostC: hosts(0.4), hostD: hosts(0.6),
};
/** nods [time, degrees] (a double nod = two entries) */
export const NODS = {
  mary: [[27.9, 8], [98.6, 7], [127.44, 5], [134.0, 8]], joseph: [[11.4, 6], [27.6, 9], [96.2, 7], [102.6, 7], [103.2, 6]], grandpa: [[55.0, 4], [68.3, 7], [73.02, 6], [74.1, 6], [80.4, 8], [81.2, 7], [97.4, 7], [123.3, 7], [144.0, 6]],
  glory: [[25.6, 4], [83.5, 5]], ama: [[81.9, 6], [134.6, 5]], teo: [[125.0, 4]],
};
/** dozing head drops [from, to, degrees]; the head on a shoulder [from, to, pitch, roll] */
const DOZE = { joseph: [[43.5, 49.9, 20]], grandpa: [[0, 57.7, 18]], teo: [[0, 58.6, 14], [146.0, 160, 8]], ama: [[0, 55.2, 9], [148, 160, 8]], glory: [[148.5, 160, 16]] };
const LEAN = { teo: [[143.8, 160, 4, 17]], mary: [[44.3, 49.9, 9, 7]], glory: [[37.0, 45.2, 0, 0]] };

const at = (K, t) => { let lo = 0, hi = K.length - 1; if (t < K[0][0]) return 0; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (K[m][0] <= t) lo = m; else hi = m - 1; } return lo; };

/** yaw (left +) and pitch (down +), radians, of a target from the head, in the body frame */
function angles(A, origin, target, resolve) {
  if (target == null) return { y: 0, p: 0.05, w: 0.55 };
  if (target.y != null && !Array.isArray(target) && !target.isVector3) return { y: target.y * D, p: target.p * D, w: 1 };
  const P = resolve(target); if (!P) return { y: 0, p: 0.05, w: 0.55 };
  const d = P.clone().sub(origin).applyQuaternion(A.hq.clone().invert()); const h = hypot(d.x, d.z);
  const yaw = atan2(d.x, d.z);
  return { y: yaw, p: atan2(-d.y, max(0.02, h)), w: 1 - mj((abs(yaw) - 100 * D) / (50 * D)) };
}

/** the sway of a listening singer: child only, on a 3 s cycle, on the lull lines */
const sway = (n, t) => (n === 'glory' ? 3.2 * sin(2 * PI * t / 3) * (win(t, 12.3, 18, 1, 1) + win(t, 36.1, 45.4, 1, 1) + win(t, 106.7, 113, 1, 1) + 0.6 * win(t, 138.8, 142.6, 1, 1))
  : n.startsWith('host') ? 3 * sin(2 * PI * (t - n.charCodeAt(4) * 0.2) / 2) * win(t, 72.4, 75.2, 0.6, 0.8) : 0);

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
  let roll = sgn * min(X.roll, T.roll) * D + sway(n, t) * D;
  let extra = X.pitch * D;
  for (const [a, deg] of NODS[n] || []) { const u = (t - a) / (n === 'grandpa' ? 1.1 : 0.85); if (u > 0 && u < 1) extra += sin(PI * u) * deg * D * 1.15; }
  for (const [a, b, deg] of DOZE[n] || []) extra += deg * D * win(t, a, b, 1.5, 0.9);
  for (const [a, b, pp, rr] of LEAN[n] || []) { const w = win(t, a, b, 1.4, 1.2); extra += pp * D * w; roll = lerp(roll, -sgn * habit * rr * D || rr * D, w); }
  const hp = clamp(pitch + extra, -32 * D, 38 * D);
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
    const P = resolve(tg); if (!P) return { y: 0, p: 0 }; const d = P.sub(e).applyQuaternion(head); if (d.z < 0) return { y: 0, p: 0 };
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
