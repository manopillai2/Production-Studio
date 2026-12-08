// Episode 45 "Up on the Housetop": one continuous performance on one set, a pure function of song time.
// Opt-in: shots with setting.roof. Shots only choose cameras (camera.roof). Plan: projects/ep45-up-on-the-housetop/PLAN.md.
import * as THREE from 'three';
import { Actor, V, faceWeights, mouthTrack } from './Roof45Rig.js';
import { buildRoof45, DECK } from './Roof45Set.js';
import { environmentWhite } from './Bells6White.js';
import DATA from './roof45-data.json';

const { PI, sin, cos, min, max, abs, floor, atan2, hypot } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const ease = (x) => { const c = clamp(x); return c * c * c * (c * (c * 6 - 15) + 10); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const pulse = (t, a, b, edge = 0.25) => ramp(t, a, a + edge) * (1 - ramp(t, b - edge, b));
const lerp = (a, b, k) => a + (b - a) * k;
const D2R = PI / 180;
export const BEAT = (n) => 0.738 + n * 0.8127;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bump = (t, times, before = 0.14, after = 0.2) => times.reduce((m, c) => max(m, t < c ? ease(1 - (c - t) / before) : ease(1 - (t - c) / after)), 0);

// ------------------------------------------------------------------ timing of the story
const HO = [8.18, 9.62, 9.92, 13.32, 13.56, 14.52, 45.08, 46.64, 46.78, 50.34, 50.6, 51.52];
const CLICK1 = [19.78, 20.22, 20.72]; const CLICK2 = [56.86, 57.32, 57.78];
const WIND = [81.22, 81.66, 82.1];
const HO3 = [BEAT(111), BEAT(113), BEAT(113.5)]; const HO3B = [BEAT(118), BEAT(118.5), BEAT(119)];
const CLICK3 = [BEAT(126), BEAT(126.5), BEAT(127)]; const HO4 = [BEAT(163), BEAT(163.5), BEAT(164)];
const CLICK4 = [BEAT(171), BEAT(171.5), BEAT(172)]; const CLICK4B = [BEAT(173), BEAT(173.5), BEAT(174)];
const JUMP_ALL = BEAT(142);

// ------------------------------------------------------------------ keyed tracks
/** [[t, value], ...]: holds, and eases between neighbouring keys */
const track = (keys) => (t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ramp(t, keys[i - 1][0], keys[i][0]));
  return keys[keys.length - 1][1];
};

/** moves: [{a, b, to:[x,y,z], hop?}] from a start point; kind walk unless hop/ride is given */
const mover = (start, moves) => (t) => {
  let p = V(...start);
  for (const m of moves) {
    const to = V(...m.to);
    if (t >= m.b) { p = to; continue; }
    if (t <= m.a) break;
    const u = (t - m.a) / (m.b - m.a);
    if (m.hop != null) { const q = p.clone().lerp(to, u); q.y += 4 * m.hop * u * (1 - u); return { p: q, air: sin(PI * u), walk: null }; }
    if (m.glide) return { p: p.clone().lerp(to, ease(u)), air: 0, walk: null };
    const k = u * u * (3 - 2 * u) * 0.55 + u * 0.45; // nearly even pace with a soft start and stop
    return { p: p.clone().lerp(to, k), air: 0, walk: { from: p.clone(), to, s: p.distanceTo(to) * k, len: p.distanceTo(to) } };
  }
  return { p: p.clone(), air: 0, walk: null };
};

/** planted-foot walking: where each foot is along the current walk */
function steps(walk, L, lateral, ankle) {
  const d = walk.to.clone().sub(walk.from).setY(0).normalize(); const right = V(-d.z, 0, d.x);
  const foot = (side, off) => {
    const ph = walk.s / (2 * L) + off; const n = floor(ph); const u = ph - n;
    const at = (k) => (k - off) * 2 * L + L * 0.5;
    let s; let lift = 0;
    if (u < 0.5) s = at(n); else { const w = (u - 0.5) * 2; s = lerp(at(n), at(n + 1), ease(w)); lift = sin(PI * w); }
    const cs = clamp(s, 0, walk.len);
    if (cs !== s) lift *= 0.2;
    const k = walk.len ? cs / walk.len : 1;
    const p = walk.from.clone().lerp(walk.to, k).addScaledVector(right, -side * lateral);
    p.y += ankle + lift * ankle * 1.7;
    return { p, lift };
  };
  return { l: foot(1, 0), r: foot(-1, 0.5), bob: sin(walk.s / L * PI) ** 2 };
}

/** turning keys [[t, degrees]]: each new heading is reached over `dur` seconds from its key time */
const turner = (keys) => (t) => {
  let h = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    let [at, deg, dur = 0.8] = keys[i];
    if (t <= at) break;
    let d = ((deg - h + 540) % 360) - 180;
    if (dur > 0.05) dur = max(dur, abs(d) / 105); // never faster than a person turns
    h += d * ramp(t, at, at + dur);
  }
  return h * D2R;
};

/** hand keys [[t, spec, dur]]; spec: null = relaxed, [x,y,z] in the character's frame, or fn(actor, t) => world point */
const hands = (keys) => (A, t, relaxed) => {
  const at = (spec) => (spec == null ? relaxed : typeof spec === 'function' ? spec(A, t) : A.local(...spec));
  let cur = keys.length && t >= keys[0][0] ? null : null; let prev = null;
  for (const [k, spec, dur = 0.6] of keys) {
    if (t < k) break;
    prev = cur; cur = [spec, k, dur];
  }
  if (!cur) return relaxed.clone();
  const to = at(cur[0]).clone(); const w = ramp(t, cur[1], cur[1] + cur[2]);
  if (w >= 1) return to;
  const from = at(prev ? prev[0] : null).clone();
  return from.lerp(to, w);
};
const world = (x, y, z) => () => V(x, y, z);

// ------------------------------------------------------------------ snow, key and light clocks
const table = (rate, end = 171, dt = 0.05) => { const a = [0]; for (let i = 1; i <= end / dt; i++) a.push(a[i - 1] + rate((i - 0.5) * dt) * dt); return (t) => { const x = clamp(t / dt, 0, a.length - 1); const i = floor(x); return lerp(a[i], a[min(i + 1, a.length - 1)], x - i); }; };
const musicOn = (t) => (t < 0.74 ? 0 : t < 79.4 ? ramp(t, 0.74, 1.6) : t < 82.4 ? 1 - ramp(t, 79.4, 81.0) : t < 165 ? ramp(t, 82.4, 83.0) : 1 - ramp(t, 165, 170));
const stutter = (t) => (t > 75.0 && t < 76.1 ? 0.5 + 0.5 * sin((t - 75) * 28) : 1);
const snowClock = table((t) => musicOn(t) * stutter(t));
const keyBase = table((t) => musicOn(t) * stutter(t) * (t > 82.4 && t < 165 ? 2.4 : 1.5));
const keyAngle = (t) => keyBase(t) + WIND.reduce((a, w) => a + ramp(t, w, w + 0.3) * (2 * PI / 5), 0);
const lightLevel = track([[0, 0.35], [0.74, 0.35], [2.36, 0.6], [4.0, 0.8], [5.6, 1], [74.9, 1], [75.15, 0.6], [75.45, 1], [75.75, 0.7], [76.1, 1], [79.5, 1], [81.0, 0.45], [82.5, 0.45], [83.6, 0.75], [84.4, 0.95], [86.1, 1.2], [120, 1.2], [122, 1.35], [126, 1.2], [156, 1.1], [170, 0.8]]);

// ------------------------------------------------------------------ the sleigh
const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'catmullrom', 0.5);
const ARRIVE = new THREE.CubicBezierCurve3(V(-14, 9, 6), V(-6, 7.6, 8), V(-0.6, 6.7, -3.0), V(0.2, DECK, -3.0));
const HOPDOWN = new THREE.CubicBezierCurve3(V(0.2, DECK, -3.0), V(0.7, 6.4, -2.0), V(-3.4, 5.2, 2.6), V(-4.0, 0, 2.6));
const LEAVE_T = [142.6, 143.8, 146, 148, 150, 152, 154, 155.6];
const LEAVE = curve([[-4.0, 0, 2.6], [-3.0, 1.7, 3.0], [2.6, 3.8, 6.2], [9, 5.6, 4], [9, 7.4, -5], [0, 8.8, -10], [-9, 13, -22], [-14, 15, -34]]);
const leaveU = (t) => { for (let i = 1; i < LEAVE_T.length; i++) if (t < LEAVE_T[i]) return (i - 1 + clamp((t - LEAVE_T[i - 1]) / (LEAVE_T[i] - LEAVE_T[i - 1]))) / (LEAVE_T.length - 1); return 1; };
export function sleighAt(t) {
  let p; let heading = 90 * D2R; let pitch = 0; let scale = 1; let flying = false;
  const along = (c, u) => { const d = c.getTangent(clamp(u, 0.001, 0.999)); return [c.getPoint(clamp(u)), atan2(d.x, d.z), -atan2(d.y, hypot(d.x, d.z))]; };
  if (t < 16.6) {
    const u = ramp(t, 7.6, 16.6) * 0.6 + clamp((t - 7.6) / 9) * 0.4;
    [p, heading, pitch] = along(ARRIVE, u);
    const settle = ramp(t, 14.8, 16.6);
    heading = lerp(heading, 90 * D2R, settle); pitch *= 0.5 * (1 - settle);
    scale = ramp(t, 6.0, 8.4); flying = t < 16.3;
  } else if (t < 70.0) p = V(0.2, DECK, -3.0);
  else if (t < 74.6) { p = HOPDOWN.getPoint(ramp(t, 70, 74.6)); pitch = -0.22 * sin(PI * 2 * ramp(t, 70, 74.6)); flying = t < 74.3; }
  else if (t < 142.6) p = V(-4.0, 0, 2.6);
  else {
    const u = leaveU(t); [p, heading, pitch] = along(LEAVE, u);
    const start = ramp(t, 142.6, 144.2); heading = 90 * D2R + (((heading - 90 * D2R + 3 * PI) % (2 * PI)) - PI) * start; pitch *= 0.45 * start;
    scale = 1 - 0.94 * ramp(t, 153.2, 155.5); flying = true;
  }
  return { p, heading, pitch, scale, flying, visible: t >= 6.0 && t < 155.5 };
}
const sleighLocal = (S, x, y, z) => V(x, y, z).multiplyScalar(S.scale).applyEuler(new THREE.Euler(S.pitch, S.heading, 0, 'YXZ')).add(S.p);
const riding = (t) => t < 16.6 || (t >= 70 && t < 74.6) || t >= 142.6;

// ------------------------------------------------------------------ Santa
const S_POS = mover([0.2, DECK + 0.16, -3.15], [
  { a: 33.04, b: 33.55, to: [-0.4, DECK, -2.15], hop: 0.62 },
  { a: 35.0, b: 36.7, to: [-1.8, DECK, -1.95] },
  { a: 37.44, b: 38.0, to: [-1.8, DECK + 0.25, -3.0], hop: 1.15 },
  { a: 39.8, b: 39.81, to: [-1.8, 0, -3.0], glide: true },
  { a: 39.9, b: 40.75, to: [-0.6, 0, -3.0] },
  { a: 40.9, b: 42.1, to: [0.55, 0, -2.5] },
  { a: 49.5, b: 50.3, to: [0.08, 0, -2.08] },
  { a: 64.2, b: 65.2, to: [-0.8, 0, -2.25] },
  { a: 65.2, b: 66.2, to: [-1.6, 0, -1.5] },
  { a: 66.7, b: 68.5, to: [-1.6, 0, 0.15] },
  { a: 68.5, b: 70.2, to: [-1.0, 0, 1.25] },
  { a: 87.2, b: 89.4, to: [-0.9, 0, 2.3] },
  { a: 128.8, b: 130.6, to: [-1.0, 0, 3.55] },
  { a: 130.6, b: 132.3, to: [-3.9, 0, 3.45] },
  { a: 132.4, b: 133.0, to: [-4.1, 0.16, 2.6], hop: 0.55 },
]);
const plateY = (t) => (t < 37.9 ? DECK + 0.22 : t < 39.8 ? lerp(DECK + 0.22, 0.0, ramp(t, 37.9, 39.8)) : t < 52 ? 0.0 : DECK + 0.22);
const S_HEAD = turner([[0, 90], [17.0, 40], [19.4, 75], [21.4, -40], [26, 30], [32.2, -35, 0.6], [34.4, 10], [35.0, -55, 0.6], [36.6, 0, 0.5], [38.5, 90, 0.5], [40.9, 55], [42.1, -10], [44.2, 40], [47.0, 45, 1.2], [49.5, -35], [50.3, 40, 0.7],
  [64.2, -100], [65.2, -48], [66.1, 0], [68.5, 28], [70.4, 195, 1.2], [75.4, 70], [87.2, -10], [89.4, 0], [128.8, -5], [130.6, -88], [132.3, 150, 0.5], [133.0, 55], [143.4, 70], [146, 40]]);
const S_CROUCH = track([[32.4, 0], [32.9, 0.16], [33.1, 0], [33.5, 0], [33.62, 0.15], [34.0, 0], [36.9, 0], [37.35, 0.17], [37.5, 0], [37.95, 0], [38.1, 0.1], [38.4, 0], [42.2, 0], [42.7, 0.2], [43.9, 0.2], [44.4, 0],
  [59.2, 0], [59.7, 0.06], [62.5, 0.06], [63.4, 0], [104.2, 0], [BEAT(129), 0.17], [BEAT(131), 0.17], [BEAT(132), 0], [JUMP_ALL - 0.5, 0], [JUMP_ALL - 0.12, 0.13], [JUMP_ALL + 0.05, 0], [JUMP_ALL + 0.5, 0], [JUMP_ALL + 0.62, 0.1], [JUMP_ALL + 1.0, 0], [132.3, 0], [132.5, 0.12], [132.6, 0]]);
const S_KNEEL = track([[50.2, 0], [51.0, 1], [63.0, 1], [64.1, 0], [117.2, 0], [118.5, 0.62], [126.8, 0.62], [127.9, 0]]);
const S_LEAN = track([[32.4, 0], [32.9, 0.2], [33.2, 0], [34.6, 0], [35.0, 0.22], [35.6, 0], [41.9, 0], [42.7, 0.5], [43.8, 0.5], [44.5, 0.05], [50.4, 0.05], [51.0, 0.12], [60.0, 0.12], [61.2, 0.34], [62.2, 0.34], [63.0, 0], [118.5, 0], [119.4, 0.08], [121.2, 0.18], [126.4, 0.18], [127.4, 0]]);
const S_HOP = (t) => hit(t, JUMP_ALL, 0.45) * 0.14;
const BELLY_L = [0.1, 0.69, 0.31]; const BELLY_R = [-0.1, 0.69, 0.31];
const SACK_HAND = [0.4, 0.78, 0.02];
const patKeys = (a, b, side) => [[a, side > 0 ? BELLY_L : BELLY_R, 0.45], [b, null, 0.6]];
const S_L = hands([
  [31.0, SACK_HAND, 0.9], [41.9, [0.32, 0.5, 0.18], 0.5], [44.4, null, 0.6],
  ...patKeys(45.0, 49.0, 1), ...patKeys(50.2, 53.9, 1), [60.0, [0.2, 0.55, 0.28], 0.6], [62.3, null, 0.7],
  [83.4, [0.14, 0.86, 0.36], 0.5], [86.2, [0.1, 0.9, 0.34], 0.4], [87.0, null, 0.5],
  ...patKeys(90.4, 95.4, 1), ...patKeys(96.2, 100.2, 1), [101.6, [0.5, 1.12, 0.12], 0.7], [104.0, null, 0.7],
  [117.9, [0.46, 0.8, 0.38], 0.8], [121.2, world(-0.5, 0.42, 2.8), 1.0], [126.4, null, 0.9],
  ...patKeys(133.0, 137.4, 1),
]);
const S_R = hands([
  ...patKeys(8.0, 11.6, -1), [11.7, [-0.44, 0.82, 0.3], 0.35], [12.7, null, 0.4], ...patKeys(13.1, 16.0, -1), [16.1, null, 0.4],
  [17.5, [-0.45, 1.16, 0.12], 0.6], [19.0, [-0.36, 0.82, 0.36], 0.5], [21.0, null, 0.4], [22.5, [-0.46, 0.92, 0.2], 0.5], [24.4, null, 0.6],
  [34.4, [-0.52, 0.9, 0.22], 0.35], [35.4, null, 0.5], [37.7, [-0.46, 1.1, 0.14], 0.3], [38.3, null, 0.35],
  [42.1, (A) => A.local(-0.16, 0.34, 0.42), 0.6], [43.9, null, 0.4], [44.2, [-0.06, 0.8, 0.31], 0.45], [45.1, ...[BELLY_R, 0.4]], [49.0, null, 0.6],
  ...patKeys(50.2, 53.9, -1), [55.3, [-0.46, 1.12, 0.14], 0.5], [56.8, null, 0.6],
  [59.9, [0.12, 0.55, 0.28], 0.45], [60.6, [-0.08, 0.7, 0.4], 0.6], [61.3, world(-0.14, 0.63, -1.64), 0.7], [62.35, null, 0.7],
  [63.2, [-0.42, 0.85, 0.3], 0.4], [64.2, null, 0.5], [66.0, world(-1.28, 0.95, -0.9), 0.4], [66.9, null, 0.5],
  [83.4, [-0.14, 0.86, 0.36], 0.5], [86.2, [-0.1, 0.9, 0.34], 0.4], [87.0, null, 0.5],
  ...patKeys(90.4, 95.4, -1), ...patKeys(96.2, 100.2, -1), [101.6, [-0.5, 1.12, 0.12], 0.7], [104.0, null, 0.7],
  [117.9, [-0.46, 0.8, 0.38], 0.8], [121.2, world(-0.84, 0.44, 2.76), 1.0], [126.4, [-0.06, 0.8, 0.31], 0.8], [128.4, null, 0.6],
  ...patKeys(133.0, 137.4, -1), [143.0, [-0.48, 1.14, 0.1], 0.6], [153.0, null, 0.8],
]);
const S_SMILE = track([[0, 0.5], [33.8, 0.5], [34.6, 0.9], [36, 0.6], [48.2, 0.5], [49.0, 0.9], [75, 0.6], [79.5, 0.1], [83, 0.2], [84, 0.9], [170, 0.8]]);

// ------------------------------------------------------------------ Pip
const BED = [-0.28, 0.215, -1.38];
const P_POS = mover([1.4, 0, -1.22], [
  { a: 21.6, b: 22.9, to: [0.9, 0, -2.2] }, { a: 22.9, b: 24.9, to: [-0.2, 0, -2.08] },
  { a: 25.6, b: 26.3, to: BED, hop: 0.42 },
  { a: 64.3, b: 65.0, to: [-0.2, 0, -2.12], hop: 0.4 },
  { a: 65.2, b: 66.6, to: [-0.82, 0, -2.22] }, { a: 66.6, b: 68.0, to: [-1.6, 0, -1.5] }, { a: 68.0, b: 69.6, to: [-1.6, 0, 0.2] }, { a: 69.6, b: 70.9, to: [-0.25, 0, 0.9] },
  { a: 76.2, b: 79.9, to: [1.1, 0, 1.52] },
  { a: 86.2, b: 86.75, to: [1.1, 0, 1.52], hop: 0.16 },
  { a: 87.6, b: 90.2, to: [0.4, 0, 2.6] },
  { a: 108.6, b: 110.0, to: [0.4, 0, 3.4] }, { a: 110.4, b: 113.15, to: [-0.55, 0, 3.4] },
  { a: JUMP_ALL, b: JUMP_ALL + 0.5, to: [-0.55, 0, 3.4], hop: 0.2 },
  { a: 117.5, b: 119.0, to: [-0.66, 0, 3.4] }, { a: 119.4, b: 120.5, to: [-0.66, 0, 2.82] },
  { a: 127.6, b: 130.6, to: [-1.75, 0, 4.05] },
  { a: 156.2, b: 160.6, to: [-1.6, 0, 0.2] }, { a: 160.6, b: 160.61, to: [-0.82, 0, -2.22], glide: true }, { a: 160.8, b: 162.8, to: [-0.2, 0, -2.12] },
  { a: 163.4, b: 164.1, to: BED, hop: 0.4 },
]);
const P_SIT = track([[25.9, 0], [26.4, 1], [64.2, 1], [64.5, 0], [163.8, 0], [164.3, 1]]);
const P_HEAD = turner([[0, 0], [21.5, -140, 0.4], [22.9, -90], [25.0, 0], [25.7, 90, 0.5], [64.3, -165, 0.4], [65.2, -100], [66.6, -48], [68.0, 0], [69.6, 55], [71.2, -40], [76.2, 70], [79.9, 42], [87.6, -35], [90.2, 0], [108.6, 0], [110.2, -90, 0.5], [113.6, 0], [117.5, -60], [119.2, 180, 0.4], [120.5, 0, 0.7], [127.6, -35], [130.6, -45], [144.0, -75], [146, 40, 1.5], [148, 100, 1.5], [150, 160, 1.5],
  [151.4, 70], [156.2, 178, 0.4], [160.6, 100, 0.01], [162.8, 20, 0.3], [163.5, 90, 0.5]]);
const P_TWIST = track([[47.6, 0], [48.4, 58], [55.8, 58], [56.4, 12], [58.0, 12], [58.8, 58], [62.4, 58], [63.0, 20], [64.2, 0]]);
const P_CROUCH = track([[32.0, 0], [76, 0], [80.2, 0], [80.8, 0.02], [82.4, 0.02], [83, 0], [104.2, 0], [BEAT(129), 0.07], [BEAT(131), 0.07], [BEAT(132), 0], [JUMP_ALL - 0.4, 0], [JUMP_ALL - 0.1, 0.05], [JUMP_ALL + 0.05, 0]]);
const P_LEAN = track([[44.6, 0], [80.2, 0], [80.9, 0.2], [82.4, 0.2], [83.0, 0]]);
const P_TIPTOE = (t) => max(bump(t, [13.4, 13.8, 14.7], 0.2, 0.25) * 0.045, pulse(t, 101.6, 104.0, 0.5) * 0.04);
const P_BL = [0.065, 0.36, 0.15]; const P_BR = [-0.065, 0.36, 0.15];
const pPat = (a, b, side) => [[a, side > 0 ? P_BL : P_BR, 0.4], [b, null, 0.6]];
const grip = (side) => (A, t) => { const w = WIND.find((x) => t < x + 0.34); const k = w == null ? 1 : t < w ? 0 : ramp(t, w, w + 0.3); return V(1.28 + side * 0.012, 0.52 - 0.11 * k * (w == null ? 0 : 1) + (side > 0 ? 0.035 : -0.035), 1.46); };
const P_L = hands([
  [1.0, world(1.5, 0.53, -0.9), 0.8], [6.8, world(1.52, 0.55, -0.9), 0.3], [17.8, [0.31, 0.58, 0.06], 0.6], [20.9, null, 0.6],
  ...pPat(50.7, 54.0, 1), [60.9, [0.06, 0.42, 0.17], 0.8], [62.3, [0.04, 0.4, 0.13], 0.4], [63.0, null, 0.8],
  [74.7, [0.05, 0.4, 0.17], 0.35], [76.0, null, 0.5], [80.6, grip(-1), 0.5], [82.5, [0.3, 0.55, 0.06], 0.4], [86.9, null, 0.6],
  ...pPat(90.7, 95.4, 1), ...pPat(96.2, 100.2, 1), [101.8, [0.31, 0.57, 0.06], 0.5], [103.9, null, 0.6],
  [JUMP_ALL - 0.1, [0.31, 0.56, 0.08], 0.3], [JUMP_ALL + 0.8, null, 0.6],
  [121.4, [0.07, 0.38, 0.15], 0.8], [126.4, null, 0.7], ...pPat(133.3, 137.4, 1),
  [165.0, [0.05, 0.36, 0.15], 0.5],
]);
const P_R = hands([
  [1.0, world(1.3, 0.53, -0.9), 0.8], [6.8, world(1.28, 0.55, -0.9), 0.3], [17.8, [-0.31, 0.58, 0.06], 0.6], [20.9, null, 0.6],
  ...pPat(50.7, 54.0, -1),
  [56.4, world(-0.22, 0.65, -1.12), 0.35], [58.2, null, 0.6], [60.9, [-0.06, 0.42, 0.17], 0.8], [62.3, [-0.04, 0.4, 0.13], 0.4], [63.0, world(-0.46, 0.5, -1.36), 0.5], [63.8, null, 0.45],
  [74.7, [-0.05, 0.4, 0.17], 0.35], [76.0, null, 0.5], [80.6, grip(1), 0.5], [82.5, [-0.3, 0.55, 0.06], 0.4], [86.9, null, 0.6],
  ...pPat(90.7, 95.4, -1), ...pPat(96.2, 100.2, -1), [101.8, [-0.31, 0.57, 0.06], 0.5], [103.9, null, 0.6],
  [JUMP_ALL - 0.1, [-0.31, 0.56, 0.08], 0.3], [JUMP_ALL + 0.8, null, 0.6],
  [121.4, [-0.07, 0.38, 0.15], 0.8], [126.4, null, 0.7], ...pPat(133.3, 137.4, -1),
  [143.4, [-0.31, 0.62, 0.08], 0.5], [151.2, null, 0.6], [164.4, world(-0.44, 0.52, -1.36), 0.4], [165.0, [-0.05, 0.36, 0.15], 0.5],
]);
const P_CLOSED = (t) => max(pulse(t, 26.6, 44.6, 0.35), ramp(t, 167.2, 168.0));
const P_SMILE = track([[0, 0.5], [6.5, 0.8], [26.4, 0.9], [47.6, 0.4], [49.4, 0.9], [60, 0.7], [61.5, 1], [75, 0.5], [79.5, 0], [82.4, 0.2], [83.4, 1], [150, 0.7], [165, 0.8]]);

// ------------------------------------------------------------------ the reindeer
const CLOVER_AHEAD = 1.92;
const clover = (t) => {
  const S = sleighAt(t);
  const p = riding(t) ? sleighLocal(S, 0, 0, CLOVER_AHEAD) : t < 70 ? V(2.12, DECK, -3.05) : V(-2.08, 0, 2.6);
  const heading = riding(t) ? S.heading : 90 * D2R;
  return { p, heading, pitch: riding(t) ? S.pitch : 0, scale: riding(t) ? S.scale : 1, flying: S.flying && riding(t) };
};
const B_POS = mover([1.85, DECK, -2.4], [
  { a: 70.5, b: 73.2, to: [-1.5, 0, 3.5], hop: 2.6 },
  { a: 74.8, b: 75.8, to: [-1.62, 0, 3.05] },
  { a: 87.4, b: 90.2, to: [1.3, 0, 3.0] },
  { a: 108.8, b: 110.0, to: [1.35, 0, 3.55] }, { a: 110.4, b: 113.15, to: [0.35, 0, 3.55] },
  { a: JUMP_ALL, b: JUMP_ALL + 0.55, to: [0.35, 0, 3.55], hop: 0.32 },
  { a: 117.0, b: 118.4, to: [1.5, 0, 3.3] },
  { a: 128.0, b: 129.6, to: [0.0, 0, 2.7] }, { a: 129.6, b: 131.4, to: [-1.05, 0, 2.25] },
]);
const B_HEAD = turner([[0, 90], [17.0, 55], [34, 20], [70.4, -70], [73.4, 0], [74.8, -10], [75.9, 80], [87.4, 90], [90.2, 0], [108.8, 10], [110.2, -90, 0.5], [113.6, -15], [117.0, 90], [118.5, -40], [128.0, -100], [129.6, -75], [131.4, 10], [133, -80]]);
const button = (t) => {
  const S = sleighAt(t);
  if (t < 16.6) { const k = ramp(t, 14.6, 16.6); const p = sleighLocal(S, lerp(1.1, -0.65, k), lerp(0.25, 0, k), lerp(1.2, 1.65, k)); return { p, heading: S.heading, pitch: S.pitch, scale: S.scale, flying: S.flying, air: 0, walk: null }; }
  if (t >= 142.6) {
    const k = ramp(t, 142.8, 145.0); const p = V(-1.05, 0, 2.25).lerp(sleighLocal(S, 0.9, 0.25, 1.1), k); p.y += 0.8 * sin(PI * k);
    return { p, heading: lerp(80 * D2R, S.heading, k), pitch: S.pitch * k, scale: lerp(1, S.scale, k), flying: t > 142.9, air: 0, walk: null };
  }
  const m = B_POS(t);
  return { ...m, heading: B_HEAD(t), pitch: 0, scale: 1, flying: t > 70.5 && t < 73.2 };
};
const B_SIT = track([[31.0, 0], [31.45, 1], [36.2, 1], [36.8, 0]]);
const NODS = [...HO3, ...HO3B, ...HO4, ...HO.slice(6)];

export class Roof45Stage {
  static async create() {
    const url = (n) => `/media/episode-45-cast/${n}.glb`;
    const [santa, pip, deer, calf] = await Promise.all(['santa', 'pip', 'clover', 'button'].map((n) => Actor.load(url(n), n)));
    const s = new Roof45Stage();
    s.set = buildRoof45(); s.group = s.set.group;
    s.actors = { santa, pip, clover: deer, button: calf };
    for (const a of Object.values(s.actors)) s.group.add(a.holder);
    s.mouth = mouthTrack(DATA.lines);
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    const c = shot.camera?.roof || {}; const t = (shot.start_override || 0) + u;
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.7 + clamp(u / D) * 0.3;
    const at = (a, b) => V(...a).lerp(V(...(b || a)), k);
    let from; let look;
    if (c.follow) {
      const S = sleighAt(t); const o = c.frame === 'world' ? new THREE.Euler() : new THREE.Euler(0, S.heading, 0);
      from = at(c.from, c.to).multiplyScalar(max(0.35, S.scale)).applyEuler(o).add(S.p);
      look = at(c.look, c.look2).multiplyScalar(S.scale).applyEuler(o).add(S.p);
    } else if (c.path) {
      const pts = c.path.map((p) => V(...p)); from = curve(c.path).getPoint(ease(clamp(u / D))); look = at(c.look, c.look2); void pts;
    } else { from = at(c.from, c.to); look = at(c.look, c.look2); }
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  pose(t, camera) {
    const A = this.actors; const set = this.set; const S = sleighAt(t);
    const cam = camera.position.clone();
    this.t = t;

    // -------- sleigh
    set.sleigh.position.copy(S.p); set.sleigh.rotation.set(S.pitch, S.heading, 0, 'YXZ'); set.sleigh.scale.setScalar(max(0.001, S.scale)); set.sleigh.visible = S.visible;

    this.poseSanta(t, S, cam);
    this.posePip(t, S, cam);
    this.poseDeer(A.clover, t, clover(t), cam, false);
    this.poseDeer(A.button, t, button(t), cam, true);
    A.santa.holder.visible = S.visible || t < 6 ? t >= 6.0 && t < 155.5 : false;
    A.clover.holder.visible = t >= 6.0 && t < 155.5;
    A.button.holder.visible = t >= 6.0 && t < 155.5;
    this.group.updateMatrixWorld(true);

    // -------- harness lines
    set.lines.forEach((line, i) => {
      const side = i ? 1 : -1; const show = S.visible && (riding(t) || abs(t - 100) < 100);
      line.visible = show;
      if (!show) return;
      const a = sleighLocal(S, side * 0.4, 0.34, 0.68); const C = clover(t);
      const b = V(side * 0.2, 0.58, -0.02).multiplyScalar(C.scale).applyEuler(new THREE.Euler(C.pitch, C.heading, 0, 'YXZ')).add(C.p);
      line.position.copy(a).lerp(b, 0.5); line.scale.set(S.scale, a.distanceTo(b), S.scale);
      line.quaternion.setFromUnitVectors(V(0, 1, 0), b.sub(a).normalize());
    });

    // -------- sack and toys
    const san = A.santa; const sack = set.sack;
    sack.visible = t >= 6 && t < 155.5; sack.scale.setScalar(S.scale && riding(t) ? S.scale : 1);
    const inSleighSpot = () => sleighLocal(S, 0.2, 0.17, -0.42);
    const carried = () => san.pos('LeftHand').add(V(0, -0.42, 0));
    const floorSpot = V(0.34, 0, -2.42);
    if (t < 31.0 || t >= 142.6) sack.position.copy(inSleighSpot());
    else if (t < 31.9) sack.position.copy(inSleighSpot()).lerp(carried(), ramp(t, 31.0, 31.9));
    else if (t < 41.9) sack.position.copy(carried());
    else if (t < 42.4) sack.position.copy(carried()).lerp(V(1.0, 0, -2.85), ramp(t, 41.9, 42.4));
    else if (t < 49.4) sack.position.set(1.0, 0, -2.85);
    else if (t < 50.4) sack.position.set(1.0, 0, -2.85).lerp(floorSpot, ramp(t, 49.4, 50.4));
    else if (t < 63.6) sack.position.copy(floorSpot);
    else if (t < 64.3) sack.position.copy(floorSpot).lerp(carried(), ramp(t, 63.6, 64.3));
    else if (t < 75.0) sack.position.copy(carried());
    else if (t < 76.2) sack.position.copy(carried()).lerp(inSleighSpot(), ramp(t, 75, 76.2));
    else sack.position.copy(inSleighSpot());

    // train and teddy come out of the sack with his hand and are set down on the rug
    const toy = (o, a, b, spot) => {
      o.visible = t >= a;
      if (t < a) return;
      const k = ramp(t, a, b); const from = sack.position.clone().add(V(0, 0.35, 0));
      o.position.set(...spot);
      if (t < b) { o.position.lerpVectors(from, V(...spot), k); o.position.y += 0.25 * sin(PI * k); }
      o.scale.setScalar(0.4 + 0.6 * ramp(t, a, a + 0.3));
    };
    toy(set.train, 42.25, 42.95, [1.05, 0.0, -2.18]); set.train.rotation.y = -0.5;
    toy(set.teddy, 43.1, 43.75, [1.2, 0.0, -2.62]); set.teddy.rotation.y = 0.9;
    // the wooden toy reindeer: from the sack, into Santa's hand, to Pip, onto the pillow, back into her arms at bedtime
    const deerToy = set.toyDeer; deerToy.visible = t >= 59.9;
    if (t >= 59.9) {
      const sh = () => san.pos('RightHand').add(V(0, 0.07, 0));
      const hug = () => A.pip.local(0, 0.4, 0.17);
      const pillow = V(-0.5, 0.5, -1.3);
      if (t < 60.5) deerToy.position.copy(sack.position).add(V(0, 0.4, 0)).lerp(sh(), ramp(t, 59.9, 60.5));
      else if (t < 61.4) deerToy.position.copy(sh());
      else if (t < 62.2) deerToy.position.copy(sh()).lerp(hug(), ramp(t, 61.4, 62.2));
      else if (t < 63.1) deerToy.position.copy(hug());
      else if (t < 63.7) deerToy.position.copy(hug()).lerp(pillow, ramp(t, 63.1, 63.7));
      else if (t < 164.4) deerToy.position.copy(pillow);
      else deerToy.position.copy(pillow).lerp(hug(), ramp(t, 164.4, 165.4));
      deerToy.rotation.set(0, t < 62.2 ? 0.6 : t < 63.7 || t >= 165 ? A.pip.holder.rotation.y : 1.2, 0);
    }

    // -------- the set: key, door, chimney plate, tiles, particles
    const tiles = { roof: [0, 0, 0], pip: [0, 0, 0], clover: [0, 0, 0] };
    const light3 = (id, times, hold = 1.6) => times.forEach((c, i) => { if (t >= c && t < c + hold) tiles[id][i] = max(tiles[id][i], ramp(t, c, c + 0.08) * (1 - ramp(t, c + hold - 0.5, c + hold))); });
    light3('roof', CLICK1, 3); light3('pip', CLICK3, 2.4); light3('clover', CLICK4, 1.8); light3('pip', CLICK4B, 1.8);
    const puffs = []; const sparks = [];
    const burst = (list, at, p, n, speed, life, size, up = 0.5) => {
      const u = (t - at) / life; if (u <= 0 || u >= 1) return;
      for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + at; list.push({ p: V(p[0] + cos(a) * speed * u, p[1] + up * u * (1 - 0.6 * u) + 0.05 * sin(i * 3), p[2] + sin(a) * speed * u), k: (1 - u) * 0.9, s: size }); }
    };
    burst(puffs, 16.5, [0.2, DECK + 0.1, -2.7], 10, 1.0, 0.9, 0.5, 0.3);
    burst(puffs, 33.55, [-0.4, DECK + 0.05, -2.15], 9, 0.55, 0.8, 0.34, 0.2);
    burst(puffs, 74.5, [-4.0, 0.1, 2.6], 12, 1.3, 1.0, 0.6, 0.3);
    CLICK1.forEach((c) => burst(sparks, c, [2.33, DECK + 0.1, -2.93], 8, 0.3, 0.45, 0.15, 0.25));
    CLICK2.forEach((c) => burst(sparks, c, [-0.22, 0.6, -1.1], 7, 0.17, 0.4, 0.09, 0.18));
    WIND.forEach((c) => burst(sparks, c + 0.12, [1.46, 0.55, 1.45], 9, 0.35, 0.5, 0.13, 0.3));
    burst(sparks, 83.0, [1.46, 0.6, 1.45], 22, 1.8, 1.6, 0.24, 1.2);
    CLICK3.forEach((c) => burst(sparks, c, [0.4, 0.08, 2.72], 8, 0.4, 0.45, 0.13, 0.2));
    CLICK4B.forEach((c) => burst(sparks, c, [-1.75, 0.08, 4.05], 8, 0.35, 0.45, 0.13, 0.2));
    burst(sparks, 121.8, [-0.75, 1.0, 2.7], 18, 0.9, 2.2, 0.12, 0.8);
    burst(sparks, 155.4, [-14, 15, -34], 20, 5, 1.4, 1.2, 1.0);
    if (S.flying && S.visible) for (let i = 1; i <= 8; i++) { const q = sleighAt(t - i * 0.09); sparks.push({ p: sleighLocal(q, 0.12 * sin(i * 2.4 + t * 7), 0.15 + 0.08 * cos(i * 3 + t * 5), -0.8), k: (1 - i / 9) * 0.8 * S.scale, s: 0.2 * S.scale }); }
    if (t >= 6 && t < 8.6) sparks.push({ p: S.p.clone().add(V(0, 0.6, 0)), k: 1 - ramp(t, 7.4, 8.6), s: 0.5 + 1.4 * ramp(t, 6, 7.4) });
    set.update(t, {
      eye: cam, snowClock: snowClock(t), light: lightLevel(t), keyAngle: keyAngle(t), keyGlow: ramp(t, 82.6, 83.4) * (1 - ramp(t, 165, 170)) + hit(t, 0.7, 0.8),
      keySpark: max(...WIND.map((w) => hit(t, w + 0.08, 0.35)), hit(t, 0.74, 0.8)),
      door: ramp(t, 66.05, 66.8), plateY: plateY(t), tiles, bye: ramp(t, 155.3, 156.0), puffs: puffs.slice(0, 14), sparks: sparks.slice(0, 24),
    });
  }

  lookTarget(t, keys, camera, fallback, from) {
    let cur = null; let prev = null; let at = 0;
    for (const [k, v] of keys) { if (t < k) break; prev = cur; cur = v; at = k; }
    const point = (v) => {
      if (v == null) return fallback;
      if (v === 'cam') return camera;
      if (Array.isArray(v)) return V(...v);
      if (v === 'sleigh') return sleighAt(t).p.clone().add(V(0, 0.8, 0));
      return this.actors[v].headPoint();
    };
    const to = point(cur).clone(); const w = ramp(t, at, at + 1.15);
    if (w >= 1) return to;
    // turn the gaze as an angle from the head, never through it
    const a = point(prev).clone().sub(from); const b = to.sub(from);
    const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
    return a.clone().normalize().applyQuaternion(q).multiplyScalar(lerp(a.length(), b.length(), w)).add(from);
  }

  poseSanta(t, S, cam) {
    const A = this.actors.santa;
    const seated = t < 16.6 || t >= 143.0; const standingInSleigh = (t >= 16.6 && t < 33.04) || (t >= 133.0 && t < 143.0);
    let root; let heading = S_HEAD(t); let pitch = 0; let scale = 1; let walk = null; let air = 0;
    if (riding(t) && t < 16.6) { root = sleighLocal(S, 0, 0.17, -0.18); heading = S.heading; pitch = S.pitch; scale = S.scale; }
    else if (t >= 70 && t < 70.2) { const m = S_POS(t); root = m.p; walk = m.walk; }
    else if (t >= 142.6) { root = sleighLocal(S, 0, 0.17, -0.12); heading = S.heading + 0.55 * ramp(t, 143.5, 145); pitch = S.pitch; scale = S.scale; }
    else {
      const m = S_POS(t); root = m.p; walk = m.walk; air = m.air;
      if (t >= 38.0 && t < 39.9) root = V(-1.8, plateY(t), -3.0);
      else if (t >= 39.9 && t < 40.75 && !walk) root = V(-1.8, 0, -3.0);
    }
    root = root.clone(); root.y += S_HOP(t);
    A.place(root, heading, pitch, max(0.001, scale));
    const kneel = S_KNEEL(t);
    const beat = (t - 0.738) / 0.8127;
    const ho = bump(t, [...HO, ...HO3, ...HO3B, ...HO4], 0.12, 0.24);
    const dance = pulse(t, 91, 100.4, 0.8) + pulse(t, 126.8, 128.6) * 0.4;
    const rock = (1 - kneel) * (seated ? 0 : 1);
    let feet = null; let bob = 0;
    if (walk && walk.len > 0.05) { feet = steps(walk, 0.27, 0.12, 0.068); bob = feet.bob * 0.022; }
    const crouch = S_CROUCH(t) + kneel * 0.24 + (seated ? 0.13 : 0) + ho * 0.03 + rock * abs(sin(beat * PI)) * 0.012;
    A.shift('Hips', dance * 0.05 * sin(beat * PI), bob - crouch, -kneel * 0.03);
    const lean = S_LEAN(t);
    A.turn('Spine', lean * 0.55 - ho * 0.05, 0, dance * 0.07 * sin(beat * PI));
    A.turn('Spine1', lean * 0.3, 0, 0); A.turn('Spine2', lean * 0.15 - ho * 0.04, 0, 0);
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let footPitch = 0;
      if (feet) { const f = m > 0 ? feet.l : feet.r; target = f.p; footPitch = f.lift * 0.25; } else {
        const tuck = air * 0.14;
        target = A.local(m * 0.115, 0.068 + tuck, 0.0);
        if (kneel > 0) target.lerp(A.local(m * 0.15, 0.1, -0.3), kneel);
        if (seated) target = A.local(m * 0.13, 0.08, 0.26);
      }
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * 0.15, 0, 1));
      A.level(`${side}Foot`, footPitch + kneel * 0.9);
    }
    // arms
    const breathe = sin(t * 1.9) * 0.008;
    const swing = walk ? sin(walk.s / 0.27 * PI) * 0.09 : 0;
    for (const [side, m, tr] of [['Left', 1, S_L], ['Right', -1, S_R]]) {
      const relaxed = A.local(m * 0.4, 0.6 + breathe - crouch, 0.04 - m * swing);
      const target = tr(A, t, relaxed);
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, A.dir(m * 1.0, -0.35, -0.55));
    }
    const singing = t > 8 && t < 63;
    const mouth = singing ? this.mouth(t) : null;
    const look = this.lookTarget(t, [
      [0, 'cam'], [17.5, [0.6, 5.4, -2.0]], [19.2, 'clover'], [21.4, 'cam'], [22.4, [-1.8, 4.1, -3.0]], [24.2, 'cam'], [31.0, [0.2, 3.6, -2.6]], [33.0, 'cam'], [37.9, 'cam'], [40.0, 'cam'],
      [42.0, [1.05, 0.1, -2.2]], [42.9, 'cam'], [47.9, 'pip'], [50.4, 'pip'], [52.0, 'cam'], [54.2, [0.4, 3.0, -0.8]], [55.4, [-0.2, 3.0, -1.2]], [56.6, 'pip'], [59.9, [0.3, 0.4, -2.2]], [60.8, 'pip'], [63.2, 'pip'], [64.4, null], [70.6, 'sleigh'], [75.2, [1.44, 0.55, 1.4]], [81.0, 'pip'], [83.2, 'cam'], [86.0, 'pip'], [90.4, 'cam'], [96.2, 'pip'], [101.2, 'cam'], [110.4, 'pip'], [113.6, 'cam'], [117.6, 'pip'], [121.2, 'cam'], [126.6, 'pip'], [128.8, null], [133.2, 'pip'], [135.0, 'cam'], [139.4, 'clover'], [141.2, 'pip'], [145.5, 'pip'],
    ], cam, A.local(0, 1.1, 3), A.headPoint());
    // while he sings his face stays mostly to the lens
    const toCam = 0.35 * max(pulse(t, 7.8, 25.8, 0.8), pulse(t, 27.2, 63.0, 0.8));
    A.look(look.clone().lerp(cam, toCam), 0.85);
    A.turn('Head', 0.05 * hit(t % 0.8127, 0, 0.4) * (singing ? 1 : 0) - ho * 0.07, 0, 0.06 * sin(t * 1.1) * (singing ? 1 : 0.4));
    const surprise = pulse(t, 48.25, 49.6, 0.2);
    const worry = pulse(t, 79.6, 82.6, 0.5);
    A.face(faceWeights(t, 1.3, { smile: S_SMILE(t), mouth, brow: surprise, wide: surprise * 0.7, worry: worry * 0.8, squint: pulse(t, 121.4, 126.2, 0.6) * 0.45 + ho * 0.35 }));
    void standingInSleigh;
  }

  posePip(t, S, cam) {
    const A = this.actors.pip;
    const m = P_POS(t); const sit = P_SIT(t);
    const root = m.p.clone(); const heading = P_HEAD(t);
    root.y += hit(t, 86.2, 0.55) * 0.02 + bump(t, [13.4, 13.8, 14.7], 0.2, 0.2) * 0.02;
    const tip = P_TIPTOE(t); root.y += tip;
    A.place(root, heading);
    const beat = (t - 0.738) / 0.8127;
    const ho = bump(t, [...HO.slice(7).map((x) => x + 0.35), ...HO3.map((x) => x + 0.25), ...HO3B, ...HO4.map((x) => x + 0.3)], 0.12, 0.24);
    const walk = m.walk; let feet = null; let bob = 0;
    if (walk && walk.len > 0.05) { feet = steps(walk, 0.12, 0.055, 0.042); bob = feet.bob * 0.014; }
    const dance = pulse(t, 91, 100.4, 0.8);
    const giggle = pulse(t, 50.8, 54.0) + pulse(t, 83.4, 86.0) + pulse(t, 122, 126);
    const crouch = P_CROUCH(t) + ho * 0.016 + giggle * 0.006 * (1 + sin(t * 14));
    A.shift('Hips', dance * 0.025 * sin(beat * PI), bob - crouch, 0);
    const twist = P_TWIST(t) * D2R;
    A.turn('Spine', P_LEAN(t) * 0.6 - ho * 0.06, twist * 0.45, dance * 0.1 * sin(beat * PI));
    A.turn('Spine1', P_LEAN(t) * 0.25, twist * 0.35, 0); A.turn('Spine2', 0, twist * 0.2, 0);
    // stamps: the right foot lifts and lands on each word
    const stampT = [...CLICK3, ...CLICK4B];
    const stamp = stampT.reduce((v, c) => max(v, t < c && t > c - 0.3 ? sin(PI * (t - (c - 0.3)) / 0.3) : 0), 0);
    for (const [side, mm] of [['Left', 1], ['Right', -1]]) {
      let target; let footPitch = 0;
      if (feet) { const f = mm > 0 ? feet.l : feet.r; target = f.p; footPitch = f.lift * 0.3; } else {
        target = A.local(mm * 0.055, 0.042 + m.air * 0.07 - tip + (mm < 0 ? stamp * 0.09 : 0), 0);
        if (sit > 0) target.lerp(A.local(mm * 0.065, 0.225, 0.2), sit);
      }
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(mm * 0.12, sit, 1 - sit * 0.6));
      A.level(`${side}Foot`, footPitch + tip * 8 - sit * 1.1);
    }
    const swing = walk ? sin(walk.s / 0.12 * PI) * 0.045 : 0;
    for (const [side, mm, tr] of [['Left', 1, P_L], ['Right', -1, P_R]]) {
      const relaxed = A.local(mm * 0.2, 0.3 - crouch + sit * 0.02, 0.025 - mm * swing + sit * 0.05);
      const target = tr(A, t, relaxed);
      // the knock on the bed rail: a quick up-and-down with the right fist
      if (mm < 0) target.y += CLICK2.reduce((v, c) => max(v, t > c - 0.22 && t < c ? sin(PI * (t - (c - 0.22)) / 0.22) : 0), 0) * 0.07;
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, A.dir(mm * 1.0, -0.5, -0.4));
    }
    const look = this.lookTarget(t, [
      [0, 'cam'], [2.0, [3, 2.5, 4]], [6.0, 'sleigh'], [9, 'sleigh'], [17.6, [1.4, 3.4, -1.0]], [21.6, null], [23.4, [-1.8, 1.8, -3.0]], [26.4, 'cam'], [47.7, 'santa'], [55.5, [-0.2, 3, -1.4]], [56.4, [-0.2, 0.55, -1.0]], [58.6, 'santa'], [61.5, 'cam'], [62.6, 'santa'], [63.2, [-0.5, 0.45, -1.38]], [64.0, null], [69.8, [0.2, 3.8, -3]], [71, 'sleigh'], [75.1, [1.46, 0.5, 1.38]], [80.9, 'cam'], [87.6, null], [90.4, 'cam'], [93.4, 'santa'], [95.8, 'cam'], [100.6, 'santa'], [102.4, [0.4, 0, 2.9]], [104.2, 'cam'], [108.6, 'button'], [110.4, null], [113.4, 'cam'], [117.4, 'santa'], [120.6, 'cam'], [126.6, 'santa'], [128.2, null], [130.8, 'santa'], [136.6, 'button'], [138.6, 'cam'], [143, 'sleigh'], [151.8, [-14, 15, -34]], [156.2, null], [161.4, null], [165.2, 'cam'],
    ], cam, A.local(0, 0.7, 3), A.headPoint());
    A.look(look, 0.9);
    A.turn('Head', giggle * 0.03 * sin(t * 13) - ho * 0.06, 0, dance * 0.1 * sin(beat * PI) + sit * ramp(t, 166, 168) * 0.18);
    const surprise = pulse(t, 48.25, 49.8, 0.2) + pulse(t, 6.4, 8.6, 0.3);
    const worry = pulse(t, 78.0, 81.0, 0.6);
    A.face(faceWeights(t, 0.2, { smile: P_SMILE(t), closed: P_CLOSED(t), brow: surprise, wide: surprise * 0.8, worry, squint: giggle * 0.4 }));
  }

  poseDeer(A, t, st, cam, calf) {
    const H = calf ? 0.7 : 1.15;
    const flying = st.flying;
    const root = st.p.clone();
    const beat = (t - 0.738) / 0.8127;
    const jump = hit(t, JUMP_ALL, 0.5);
    if (!calf) root.y += jump * 0.1;
    A.place(root, st.heading, st.pitch || 0, max(0.001, st.scale || 1));
    const sit = calf ? B_SIT(t) : 0;
    const walk = st.walk; const bounce = calf ? hit(t, 86.2, 0.5) * 0.12 + [92, 95].reduce((v, c) => v + hit(t, c, 0.4) * 0.05, 0) : 0;
    const dip = flying ? 0 : abs(sin(beat * PI)) * 0.006 * H;
    A.shift('Hips', 0, -sit * 0.15 * H - dip + bounce, sit * 0.02);
    if (sit) A.turn('Hips', -sit * 0.42, 0, 0);
    const taps = !calf ? [...CLICK1, ...CLICK4] : [];
    const tap = taps.reduce((v, c) => max(v, t < c && t > c - 0.32 ? sin(PI * (t - (c - 0.32)) / 0.32) : 0), 0);
    const fz = H * 0.29 * 0.62; const px = H * 0.165 * (calf ? 0.95 : 0.9) * 0.66; const py = 0.045 * H;
    const stepLen = calf ? 0.11 : 0.18;
    for (const [kind, z] of [['front', fz], ['rear', -fz]]) {
      for (const [s, m] of [['L', 1], ['R', -1]]) {
        const names = kind === 'front' ? [`FrontLeg${s}`, `FrontLwr${s}`, `FrontPaw${s}`] : [`RearUpr${s}`, `RearLwr${s}`, `RearPaw${s}`];
        let x = m * px; let y = py + bounce; let zz = z;
        if (flying) {
          const ph = t * 6.2 + (kind === 'front' ? 0 : 2.4) + (m > 0 ? 0 : 0.5);
          zz = z + sin(ph) * 0.13 * H + (kind === 'front' ? 0.05 : -0.05) * H; y = py + 0.1 * H + max(0, cos(ph)) * 0.09 * H;
        } else if (walk && walk.len > 0.05) {
          const diag = (kind === 'front') === (m > 0) ? 0 : 0.5;
          const ph = walk.s / (2 * stepLen) + diag; const u = ph - floor(ph);
          const edge = clamp(min(walk.s, walk.len - walk.s) / 0.15);
          if (u < 0.5) zz = z + (stepLen * 0.5 - u * 2 * stepLen) * edge; else { const w = (u - 0.5) * 2; zz = z + (-stepLen * 0.5 + ease(w) * stepLen) * edge; y += sin(PI * w) * 0.06 * H * edge; }
        } else if (sit && kind === 'front') y += 0;
        else if (sit && kind === 'rear') { zz = z + sit * 0.1 * H; x = m * px * (1 + sit * 0.5); }
        if (!calf && kind === 'front' && m < 0) { y += tap * 0.13; zz += tap * 0.06; }
        if (jump && !calf) y += jump * 0.06;
        A.ik(names[0], names[1], names[2], A.local(x, y, zz), A.dir(0, 0, kind === 'front' ? 1 : -1));
        A.level(names[2], flying ? 0.5 : 0);
      }
    }
    const nod = bump(t, NODS, 0.1, 0.3) + bump(t, taps, 0.1, 0.2) * 0.5;
    A.turn('Neck', nod * 0.14 + (calf ? 0 : pulse(t, 31.3, 33.0, 0.3) * 0.28) - jump * 0.2, 0, 0);
    A.turn('Head', 0, calf ? 0 : jump * 0.3 * sin(t * 20), sin(t * 0.8 + (calf ? 2 : 0)) * 0.05);
    for (const [name, ph] of [['EarL', 0], ['EarR', 1.4]]) A.turn(name, max(0, sin(t * 1.7 + ph + (calf ? 3 : 0))) ** 14 * 0.5, 0, 0);
    A.turn('Tail1', 0, sin(t * (calf ? 7 : 3)) * 0.3, 0);
    const keys = calf
      ? [[0, 'cam'], [18.8, 'clover'], [21.4, 'cam'], [32.6, 'santa'], [40, null], [70.4, 'sleigh'], [73.6, 'pip'], [75.1, [1.44, 0.55, 1.4]], [83.2, 'pip'], [90.4, 'cam'], [108.8, 'pip'], [110.4, null], [113.4, 'cam'], [117.4, 'santa'], [128.2, null], [136.4, 'pip'], [141, 'santa']]
      : [[0, 'cam'], [19.0, [2.4, 3.4, -2.6]], [21.4, 'santa'], [27.4, 'cam'], [33.2, 'santa'], [40, 'cam'], [75.1, [1.44, 0.55, 1.4]], [83.2, 'cam'], [101, 'pip'], [110, 'pip'], [117.4, 'santa'], [130.5, 'santa'], [139.4, [-1.9, 0, 2.9]], [141.2, 'pip'], [142.6, null]];
    if (!flying) A.look(this.lookTarget(t, keys, cam, A.local(0, H * 0.7, 2), A.headPoint()), 0.65);
    const worry = pulse(t, 79.6, 82.6, 0.5);
    A.face(faceWeights(t, calf ? 2.4 : 0.8, { smile: 0.7 * (1 - worry), worry: worry * 0.8 }));
  }
}
