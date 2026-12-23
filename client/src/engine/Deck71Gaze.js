// Episode 71 "Deck the Halls (New Year Edition)": gaze (fork of Fable69Gaze.js, never edited): head turns, eyes, tilts, nods.
// At this film's camera distance an iris shift is under a pixel, so the HEAD carries the gaze (>= 50 % of every shift) and the eyes lead
// it by ~70 ms. The head is set absolutely from the target (the captured idle's head toss is replaced, not added to), the chest takes
// 20 % of the yaw, the tilt (roll) comes from the expression and turns toward the subject. Pure in song time.
import * as THREE from 'three';
import { GAZE2 } from './Deck71Score.js';
import { TIMELINE, TYPE, PEOPLE, mj, onSungLine } from './Deck71Face.js';

const { PI, sin, max, min, abs, atan2, hypot, floor } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

// Gaze script: [time, target for all | { wren, otto, posy, gus }]; a person not named keeps the previous target. Targets: a person, 'camera', 'puppy', 'holly', 'pegO', 'clock', 'bell', 'strings', 'harp',
// a world point [x, y, z], {y, p} (deg relative to the body: yaw left+, pitch down+) or null (ahead).
const G = [
  [-2, { wren: [-0.9, 1.0, -4.0], otto: [0.0, 0.8, -4.0], posy: 'puppy', gus: 'wren' }], [1.1, { posy: 'camera', otto: 'puppy' }], [1.55, { wren: 'camera' }], [2.1, { otto: 'camera' }],
  [2.6, 'clock'], [5.4, { wren: 'otto', otto: 'wren', posy: 'wren', gus: 'wren' }], [8.0, { wren: 'pegW', otto: 'pegO', posy: 'wren' }], [8.75, { wren: 'camera' }], [9.75, { otto: 'wren', posy: 'holly' }], [10.35, { otto: 'camera', posy: 'camera' }],
  [10.9, { wren: { y: 20, p: 22 }, otto: 'wren' }], [11.95, { wren: 'camera' }], [12.9, { wren: { y: 14, p: 18 } }], [13.5, 'camera'],
  [44.3, 'gus'], [64.6, { wren: 'camera', gus: { y: -14, p: 13 }, otto: 'gus', posy: 'gus' }], [66.35, { gus: 'camera' }], [66.95, { wren: { y: -30, p: 0 } }], [67.55, { wren: 'camera' }], [70.16, 'camera'],
  [89.8, { wren: { y: 0, p: 8 }, otto: 'bell', posy: 'bell', gus: 'posy' }], [90.75, { wren: { y: 18, p: 10 }, posy: { y: -30, p: 8 }, otto: 'posy' }], [91.75, { posy: 'bell', wren: { y: 14, p: 6 } }], [92.1, { otto: 'cue', wren: 'cue', posy: 'cue' }],
  [93.6, { wren: 'camera', otto: 'camera', posy: 'camera' }], [94.75, { posy: { y: -26, p: -8 } }], [95.27, { wren: { y: 24, p: 4 }, posy: 'camera' }], [96.0, { wren: 'camera', otto: { y: -26, p: -4 } }], [97.0, { otto: 'camera', posy: 'bell' }], [97.9, { posy: 'camera' }], [98.95, { wren: { y: 0, p: -16 }, otto: { y: 0, p: -16 }, posy: { y: 0, p: -14 } }], [99.67, 'camera'],
  [109.2, 'camera'], [112.0, { gus: { y: 14, p: 14 }, posy: { y: 28, p: 0 }, wren: { y: 26, p: 4 }, otto: 'camera' }], [112.6, { posy: 'camera', wren: 'camera' }], [113.1, { gus: { y: 0, p: 18 } }],
  [113.8, 'puppy'], [117.1, 'camera'], [118.7, { gus: { y: 14, p: 14 }, otto: { y: 24, p: 0 } }], [119.4, { gus: 'camera', otto: 'camera', wren: { y: 10, p: 4 }, posy: { y: 34, p: -14 } }], [120.1, { wren: 'camera' }], [120.7, { posy: 'camera' }],
  [126, 'camera'], [132.6, { otto: { y: 16, p: 0 }, wren: 'camera' }], [133.3, { otto: 'camera', gus: { y: -14, p: 14 }, wren: { y: 6, p: 5 } }], [134.0, 'camera'],
];
G.push(...GAZE2); G.sort((a, b) => a[0] - b[0]);
export const LOOK = Object.fromEntries(['wren', 'otto', 'posy', 'gus'].map((n) => { let cur = null; const out = []; for (const [t, spec] of G) { const v = spec && spec.constructor === Object && !('y' in spec && 'p' in spec) ? spec[n] : spec; if (v === undefined) continue; cur = v; out.push([t, cur]); } return [n, out]; }));
/** nods [time, degrees] */
export const NODS = { gus: [[22.0, 5], [50.0, 5], [57.2, 6], [66.4, 5], [70.8, 5], [71.8, 5], [72.9, 5], [67.6, 6], [113.0, 8], [119.8, 5]], wren: [[7.5, 7], [91.3, 6], [118.2, 4]], otto: [[7.7, 7], [8.6, 5], [118.6, 5]], posy: [[91.9, 6]] };
const DOZE = {};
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

const sway = () => 0;

/** turn head (and a little chest) to this person's target at t, with tilt and nods. resolve(name|point) -> Vector3. Returns the head
 *  angles and the eye angles for the face (deg) */
export function applyGaze(A, n, t, X, resolve) {
  const K = LOOK[n]; const i = at(K, t); const T = TYPE[PEOPLE[n]];
  A.holder.updateMatrixWorld(true);
  const origin = A.pos('Neck'); origin.y += (A.eyeH || 0.12);
  const cur = K[i], prv = K[i - 1] || cur;
  const c = angles(A, origin, cur[1], resolve), p = angles(A, origin, prv[1], resolve);
  const amp = hypot(c.y - p.y, c.p - p.p) / D; const dur = clamp(0.35 + 0.011 * amp, 0.4, 1.2) * (n === 'gus' ? 1.25 : 1);
  const k = i ? mj((t - cur[0] - 0.07) / dur) : 1;
  const wc = (cur[2] ?? 1) * c.w, wp = (prv[2] ?? 1) * p.w;
  let yaw = lerp(p.y * wp, c.y * wc, k), pitch = lerp(p.p * wp, c.p * wc, k);
  yaw = clamp(yaw, -68 * D, 68 * D); pitch = clamp(pitch, -30 * D, 34 * D);
  // tilt: toward the subject (top of the head toward it); straight ahead = the person's own side
  const habit = hash(n) % 2 ? 1 : -1; const side = clamp(yaw / (12 * D), -1, 1); const sgn = -(side + habit * (1 - abs(side)));
  let roll = sgn * min(X.roll, T.roll) * D + sway(n, t, A) * D;
  let extra = X.pitch * D;
  for (const [a, deg] of NODS[n] || []) { const u = (t - a) / (n === 'gus' ? 1.1 : 0.85); if (u > 0 && u < 1) extra += sin(PI * u) * deg * D * 1.15; }
  for (const [a, b, deg] of DOZE[n] || []) extra += deg * D * win(t, a, b, 1.5, 0.9);
  for (const [a, b, pp, rr] of LEAN[n] || []) { const w = win(t, a, b, 1.4, 1.2); extra += pp * D * w; roll = lerp(roll, -sgn * habit * rr * D || rr * D, w); }
  // while she sings the chin never tips away from the lens and the head stays nearly level (the mouth must read)
  const sung = onSungLine(t);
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
const DARTS = {};
void TIMELINE; void V;
