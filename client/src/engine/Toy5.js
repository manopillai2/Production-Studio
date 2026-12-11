// Episode 45 v5: version 4 plus the user's corrections: a real roof, the team flying down and walking into the yard,
// feeding and a present for everyone there, then away over the roof. Opt-in: shots with setting.toy5 (camera.toy).
// Versions 1 to 4 (Roof45*, Hill45*, Toy45*, Toy4*) are untouched.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { Actor, mouthTrack } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { buildToy5, TOP } from './Toy5Set.js';
import { Deer } from './Toy5Deer.js';
import { environmentWhite } from './Bells6White.js';
import DATA from './roof45-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bump = (t, times, before = 0.14, after = 0.22) => times.reduce((m, c) => max(m, t < c ? ease(1 - (c - t) / before) : ease(1 - (t - c) / after)), 0);
const T = TOP;
const HO = [8.18, 9.62, 9.92, 13.32, 13.56, 14.52, 45.08, 46.64, 46.78, 50.34, 50.6, 51.52];
const CLICK1 = [19.78, 20.22, 20.72]; const CLICK2 = [56.86, 57.32, 57.78]; const CLICK3 = [102.68, 103.12, 103.62]; const CLICK4 = [139.76, 140.22, 140.68];

// ------------------------------------------------------------------ the sleigh
const path = (keys) => (t) => {
  if (t <= keys[0][0]) return V(...keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    if (t >= keys[i][0]) continue;
    const u = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    const p0 = keys[max(0, i - 2)]; const p1 = keys[i - 1]; const p2 = keys[i]; const p3 = keys[min(keys.length - 1, i + 1)];
    const seg = p2[0] - p1[0];
    const tangent = (a, b) => V(...b[1]).sub(V(...a[1])).multiplyScalar(seg / max(0.01, b[0] - a[0]));
    const m1 = i === 1 ? V(...p2[1]).sub(V(...p1[1])) : tangent(p0, p2); const m2 = i === keys.length - 1 ? V(...p2[1]).sub(V(...p1[1])).multiplyScalar(0.3) : tangent(p1, p3);
    const u2 = u * u; const u3 = u2 * u;
    return V(...p1[1]).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m1, u3 - 2 * u2 + u).addScaledVector(V(...p2[1]), -2 * u3 + 3 * u2).addScaledVector(m2, u3 - u2);
  }
  return V(...keys[keys.length - 1][1]);
};
const ROOF = [-0.6, T, -1.6]; const YS = [1.75, 0, 10.6];
const ARRIVE = path([[6.0, [70, 22, 60]], [8.2, [26, 17.4, 52]], [12.7, [12, 10.7, 26]], [15.5, [6, 7.6, 8]], [17.6, [0.6, T, -0.6]], [18.8, ROOF]]);
const DOWN = path([[70.9, ROOF], [71.8, [-3.4, 5.7, -0.2]], [72.9, [-5.6, 7.2, 4.8]], [74.0, [-4.2, 6.4, 12.8]], [74.9, [-0.6, 3.9, 17]], [75.6, [1.9, 1.5, 17]], [76.3, [1.75, 0, 15.6]]]);
const LEAVE = path([[122.3, [1.75, 0, 9.6]], [122.9, [1.75, 0.7, 7.6]], [123.6, [1.4, 3.4, 4.2]], [124.4, [0.4, 7.2, 0]], [125.6, [-2, 9.4, -8]], [126.8, [-10, 10.2, 0]], [128.5, [-6, 9.5, 14]], [130.5, [8, 8.6, 18]], [133.5, [30, 14, 34]], [137.2, [55, 19, 66]], [141.5, [90, 26, 110]]]);
const turnH = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
export function sleighAt(t) {
  const fly = (fn) => { const p = fn(t); const a = fn(t - 0.12); const b = fn(t + 0.12); const d = b.sub(a); return [p, atan2(d.x, d.z), -atan2(d.y, max(0.01, hypot(d.x, d.z)))]; };
  let p; let heading = -PI / 2; let pitch = 0; let flying = false; const visible = t >= 6.0 && t < 141.5;
  if (t < 18.8) {
    const [q, h, pi] = fly(ARRIVE); p = q; const settle = ramp(t, 16.6, 18.7);
    heading = turnH(h, -PI / 2, settle); pitch = pi * 0.4 * (1 - settle); flying = t < 17.55;
  } else if (t < 70.9) p = V(...ROOF);
  else if (t < 76.3) {
    const [q, h, pi] = fly(DOWN); p = q; const inn = ramp(t, 70.9, 71.6); const out = ramp(t, 75.4, 76.3);
    heading = turnH(turnH(-PI / 2, h, inn), PI, out); pitch = pi * 0.4 * inn * (1 - out); flying = true;
  } else if (t < 122.3) {
    // walking pace into the yard, and two strides before leaving
    const a = clamp((t - 76.3) / 4.7); const e = 0.12; const k = a < e ? a * a / (2 * e * (1 - e)) : a > 1 - e ? 1 - (1 - a) ** 2 / (2 * e * (1 - e)) : (a - e / 2) / (1 - e);
    const g = clamp((t - 121.4) / 0.9);
    p = V(YS[0], 0, lerp(15.6, YS[2], k) - 1.0 * g * g); heading = PI;
  } else {
    const [q, h, pi] = fly(LEAVE); p = q; const start = ramp(t, 122.4, 123.8);
    heading = turnH(PI, h, start); pitch = pi * 0.45 * start; flying = true;
  }
  return { p, heading, pitch, flying, visible };
}
/** how far the team has walked in the current walk, and how much of the gait shows */
function walkAt(t) {
  for (const [a, b] of [[17.55, 18.8], [76.3, 81.0], [121.4, 122.3]]) {
    if (t <= a || t >= b) continue;
    const from = sleighAt(a + 0.001).p; return { dist: sleighAt(t).p.distanceTo(from), k: ramp(t, a, a + 0.25) * (1 - ramp(t, b - 0.3, b)) };
  }
  return null;
}
export const sleighLocal = (S, x, y, z) => V(x, y, z).applyEuler(new THREE.Euler(S.pitch, S.heading, 0, 'YXZ')).add(S.p);

// ------------------------------------------------------------------ the journeys: every change of place is walked
const SANTA = new Journey([0.55, T, -0.9], [
  { a: 33.75, b: 36.3, jump: [-0.67, T, -0.24], pts: [[0.6, T, -0.7], [1.75, T, -0.75], [2.3, T, -1.18]] },
  { a: 41.5, b: 42.6, jump: [2.3, 0.12, -2.68], pts: [[2.3, 0.1, -2.35], [2.3, 0, -1.85]] },
  { a: 43.1, b: 44.4, pts: [[2.72, 0, -0.8]] },
  { a: 49.44, b: 52.4, pts: [[2.25, 0, 0.1], [1.36, 0, 0.6]] },
  { a: 68.0, b: 69.5, pts: [[2.2, 0, 0.4], [2.6, 0, 0.1]] },
  { a: 70.5, b: 73.0, pts: [[1.3, 0, 1.3], [-0.8, 0, 1.85]] },
  { a: 73.2, b: 75.4, pts: [[-1.85, 0, 2.55], [-1.85, 0, 3.5]] },
  { a: 75.4, b: 83.2, pts: [[-0.5, 0, 4.8], [2.0, 0, 5.9], [4.3, 0, 6.2], [4.75, 0, 7.5], [4.25, 0, 8.75]] },
  { a: 96.0, b: 98.6, pts: [[4.2, 0, 9.7]] },
  { a: 115.2, b: 117.2, pts: [[3.6, 0, 10.55], [2.95, 0, 10.53]] },
], [[0, 0], [33.0, 0], [35.9, 180, 0.45], [41.0, 0, 0.01], [44.2, 20, 0.8], [45.0, -50, 1.1], [52.0, -62], [67.8, -60], [69.4, 127, 0.5], [73.0, 0, 0.5], [83.0, -75, 0.8], [98.4, 34, 0.8], [117.0, -90, 0.5]]);
const MORMOR = new Journey([-0.25, 0, 2.15], [
  { a: 45.4, b: 46.2, pts: [[-0.38, 0, 2.15]] },
  { a: 69.8, b: 71.2, pts: [[-0.55, 0, 2.2], [-1.18, 0, 2.62]] },
  { a: 72.0, b: 74.4, pts: [[-1.85, 0, 2.75], [-1.85, 0, 3.75]] },
  { a: 74.4, b: 81.8, pts: [[-1.2, 0, 5.3], [0.4, 0, 6.7], [2.2, 0, 6.95], [3.98, 0, 7.12]] },
  { a: 96.4, b: 100.4, pts: [[5.4, 0, 7.8], [6.5, 0, 9.1]] },
  { a: 111.0, b: 112.4, pts: [[4.88, 0, 9.7]] },
  { a: 126.2, b: 131.8, pts: [[3.2, 0, 7.4], [0.7, 0, 5.1]] },
  { a: 141.4, b: 147.6, pts: [[-0.8, 0, 4.2], [-2.75, 0, 4.35]] },
  { a: 151.6, b: 154.6, pts: [[-1.85, 0, 3.55], [-1.85, 0, 2.8], [-1.2, 0, 2.6]] },
  { a: 155.4, b: 158.4, pts: [[-0.95, 0, 1.85]] },
  { a: 163.0, b: 165.0, pts: [[-0.28, 0, 2.2]] },
], [[0, 0], [24.7, 150, 1.2], [44.9, 150, 1.3], [53, 160], [69.4, -50], [70.9, 0, 0.6], [81.3, -80, 0.8], [100.2, -50, 0.8], [112.2, -65, 0.5], [113.5, -5, 0.8], [121.4, -20], [131.6, 25], [148.0, -30], [153.9, 0], [158.2, 5]]);
const AKSEL = new Journey([5.3, 0, 3.4], [
  { a: 0.2, b: 6.5, pts: [[3.6, 0, 4.2], [1.7, 0, 4.22]] },
  { a: 22.0, b: 22.1, jump: [0.97, 0, 2.2], pts: [[0.98, 0, 2.2]] },
  { a: 45.3, b: 46.0, pts: [[1.5, 0, 2.65]] },
  { a: 66.6, b: 68.5, pts: [[0.7, 0, 1.45], [-0.4, 0, 1.75], [-0.98, 0, 2.45]] },
  { a: 69.6, b: 71.0, pts: [[-1.85, 0, 2.55], [-1.85, 0, 3.75]] },
  { a: 71.0, b: 79.4, pts: [[-0.4, 0, 4.9], [1.5, 0, 6.6], [3.35, 0, 8.2]] },
  { a: 99.8, b: 102.4, pts: [[4.5, 0, 7.5], [6.0, 0, 7.9], [5.95, 0, 8.8]] },
  { a: 108.7, b: 109.8, pts: [[4.82, 0, 9.72]] },
  { a: 110.8, b: 112.0, pts: [[6.55, 0, 10.2]] },
  { a: 126.8, b: 132.2, pts: [[3.4, 0, 7.8], [1.6, 0, 5.6]] },
  { a: 141.5, b: 148.0, pts: [[0.0, 0, 4.6], [-1.55, 0, 3.65]] },
  { a: 149.2, b: 151.0, pts: [[-1.85, 0, 2.6], [-0.9, 0, 2.1]] },
  { a: 154.0, b: 156.5, pts: [[0.5, 0, 1.55], [1.95, 0, 1.5]] },
  { a: 163.2, b: 164.8, pts: [[1.02, 0, 2.2]] },
], [[0, -90], [6.4, 180, 0.8], [21.9, 0], [24.8, 155, 1.2], [44.8, 160, 1.0], [66.4, -90], [68.3, -80], [79.3, -100, 0.6], [102.2, -50, 0.7], [109.6, -60, 0.4], [110.3, -5, 0.5], [112.0, -15], [121.4, -25], [132.0, 20], [148.2, 195], [149.2, 180], [151, 90], [156.3, 0]]);
const MIA = new Journey([0.66, 0, 2.66], [
  { a: 45.35, b: 46.3, pts: [[0.55, 0, 2.45]] },
  { a: 51.6, b: 54.4, pts: [[0.74, 0, 2.0], [0.72, 0, 1.5], [0.78, 0, 0.92]] },
  { a: 62.7, b: 64.1, pts: [[0.5, 0, 0.45], [0.46, 0, -0.04]] },
  { a: 66.8, b: 68.6, pts: [[0.15, 0, 0.9]] },
  { a: 69.2, b: 70.78, pts: [[-1.0, 0, 1.55]] },
  { a: 70.8, b: 80.4, jump: [-1.85, 0, 3.1], pts: [[-1.85, 0, 3.75], [-0.9, 0, 4.6], [0.9, 0, 6.2], [3.02, 0, 7.62]] },
  { a: 97.0, b: 99.8, pts: [[3.9, 0, 8.0], [4.75, 0, 8.7]] },
  { a: 104.1, b: 105.1, pts: [[4.82, 0, 9.72]] },
  { a: 106.4, b: 107.8, pts: [[5.3, 0, 10.55]] },
  { a: 126.4, b: 132.0, pts: [[3.2, 0, 8.2], [1.0, 0, 5.9]] },
  { a: 142.0, b: 148.4, pts: [[-0.6, 0, 4.7], [-1.85, 0, 3.8]] },
  { a: 150.4, b: 153.0, pts: [[-1.85, 0, 2.7], [-1.35, 0, 1.55]] },
  { a: 154.2, b: 157.9, pts: [[-0.95, 0, 0.75], [0.42, 0, 0.0]] },
  { a: 159.9, b: 163.4, pts: [[0.62, 0, 1.2], [0.68, 0, 2.68]] },
], [[0, 0], [24.6, 150, 1.1], [44.6, 180, 1.2], [53, 90], [54.5, 72, 0.6], [58.6, 80], [62.5, -150], [64.3, -125, 0.8], [66.5, -140], [69.4, -120], [80.3, -90, 0.7], [99.6, -45, 0.7], [105.0, -60, 0.4], [105.9, 0, 0.5], [107.8, -10, 0.6], [121.4, -25], [131.8, 20], [152.8, 130], [157.7, 180, 0.6], [159.7, 0, 0.8]]);

// the neighbour's boy Nils, always beside Mia
const NILS = new Journey([0.16, 0, 2.68], [
  { a: 45.35, b: 46.4, pts: [[0.05, 0, 2.5]] },
  { a: 51.6, b: 54.3, pts: [[0.28, 0, 1.95], [0.22, 0, 1.25]] },
  { a: 62.8, b: 64.5, pts: [[0.75, 0, 0.65], [1.02, 0, 0.1]] },
  { a: 66.9, b: 69.1, pts: [[0.8, 0, 1.1], [0.35, 0, 1.45], [-0.25, 0, 1.5]] },
  { a: 69.45, b: 70.75, pts: [[-0.6, 0, 1.85]] },
  { a: 70.8, b: 79.8, jump: [-1.85, 0, 2.35], pts: [[-1.85, 0, 3.6], [-1.6, 0, 4.3], [0.2, 0, 5.45], [2.2, 0, 6.05], [3.4, 0, 6.45]] },
  { a: 97.4, b: 100.2, pts: [[4.3, 0, 7.7], [5.35, 0, 8.6]] },
  { a: 106.6, b: 107.7, pts: [[4.82, 0, 9.72]] },
  { a: 108.5, b: 109.9, pts: [[5.95, 0, 10.5]] },
  { a: 127.9, b: 133.0, pts: [[5.0, 0, 8.0], [2.5, 0, 6.0]] },
  { a: 143.2, b: 149.8, pts: [[0.4, 0, 5.4], [-0.9, 0, 4.7]] },
  { a: 152.0, b: 155.0, jump: [-0.35, 0, 1.85], pts: [[-0.4, 0, 1.55], [-0.3, 0, 1.3]] },
  { a: 162.8, b: 165.0, pts: [[0.0, 0, 1.9], [0.14, 0, 2.68]] },
], [[0, 0], [24.7, 152, 1.2], [44.9, 168, 1.1], [53, 90], [54.4, 45, 0.6], [62.5, 180], [66.5, -110], [69.4, -60], [79.8, -80], [100.0, -45, 0.7], [107.5, -60, 0.4], [108.2, 0, 0.4], [109.9, -10], [121.4, -25], [132.8, 20], [150.7, 170], [155.1, 80, 0.8], [162.5, 0]]);

// the pets: Pepper the puppy follows the family; Snowdrop the kitten stays indoors
const PEPPER = new Journey([-0.05, 0, 1.55], [
  { a: 42.6, b: 44.6, pts: [[0.7, 0, 0.9], [1.85, 0, -0.25]] },
  { a: 49.6, b: 51.8, pts: [[2.0, 0, 0.9], [1.9, 0, 1.9]] },
  { a: 69.2, b: 70.75, pts: [[0.2, 0, 2.1], [-0.9, 0, 2.3]] },
  { a: 70.8, b: 79.5, jump: [-1.85, 0, 3.5], pts: [[-1.3, 0, 4.75], [0.8, 0, 5.95], [3.0, 0, 6.35], [4.2, 0, 8.1]] },
  { a: 99.0, b: 103.0, pts: [[5.6, 0, 8.0], [7.0, 0, 10.7]] },
  { a: 126.0, b: 131.8, pts: [[4.0, 0, 7.4], [1.5, 0, 6.35]] },
  { a: 142.0, b: 148.0, pts: [[-0.2, 0, 5.0]] },
  { a: 152.0, b: 155.5, jump: [-0.6, 0, 2.5], pts: [[0.7, 0, 2.0], [1.7, 0, 1.55]] },
], [[0, 70], [25.7, 150, 1.0], [44.6, 40, 0.7], [51.8, -90, 0.8], [80, -90], [103, -60], [121.4, -40], [134, 40], [155.5, -60, 0.8]]);
const SNOWDROP = new Journey([1.55, 0, 1.75], [
  { a: 152.0, b: 155.2, jump: [0.95, 0, 0.8], pts: [[0.35, 0, 1.05], [0.02, 0, 1.2]] },
  { a: 155.3, b: 155.35, pts: [[0.02, 0, 1.2]] },
], [[0, -40], [25.5, 140, 0.8], [40.59, 10, 0.01], [151.99, -80, 0.01], [155.2, -70, 0.6]]);

// ------------------------------------------------------------------ a present for everyone, before he goes
const G0 = [4.2, 0, 9.7]; const SACK_AT = V(3.78, 0, 9.9);
// receiver, beat start, hand-over height, half width of the box, place in the sack
export const GIFTS = [
  { who: 'mia', b: 104.06, y: 0.55, w: 0.115, slot: [-0.1, 0.63, 0.05] },
  { who: 'nils', b: 106.5, y: 0.64, w: 0.115, slot: [0.12, 0.64, -0.02] },
  { who: 'aksel', b: 108.6, y: 0.76, w: 0.18, slot: [0.0, 0.7, 0.1] },
  { who: 'mormor', b: 110.9, y: 0.88, w: 0.135, slot: [0.01, 0.62, -0.13] },
];
const H_AT = (g, dx, dy, dz) => V(G0[0] + 0.37 + dx, g.y + dy, G0[2] + 0.02 + dz);
const SACK_TOP = (dz) => () => SACK_AT.clone().add(V(0.02, 0.66, dz));

// ------------------------------------------------------------------ hand keys: [t, spec, dur]; spec null = relaxed, [x,y,z] own frame (fractions of height), fn(actor,t) world
const hands = (keys) => (A, t, relaxed) => {
  const at = (spec) => (spec == null ? relaxed : typeof spec === 'function' ? spec(A, t) : A.local(spec[0] * A.height / A.holder.scale.x * A.k, spec[1] * A.height / A.holder.scale.x * A.k, spec[2] * A.height / A.holder.scale.x * A.k));
  let cur = null; let prev = null;
  for (const [k, spec, dur = 0.6] of keys) { if (t < k) break; prev = cur; cur = [spec, k, dur]; }
  if (!cur) return relaxed.clone();
  const to = at(cur[0]).clone(); const w = ramp(t, cur[1], cur[1] + cur[2]);
  if (w >= 1) return to;
  const a0 = at(prev ? prev[0] : null).clone(); const lift = sin(PI * w) * min(0.07, a0.distanceTo(to) * 0.22);
  const out = a0.lerp(to, w); out.y += lift; return out.addScaledVector(A.dir(0, 0, 1), lift * 0.5);
};
const world = (x, y, z) => () => V(x, y, z);
/** a point in front of the body given as fractions of height, converted to the actor frame */
const frac = (x, y, z) => (A) => {
  // keys are written for long-legged proportions: map them onto this body, outside the belly and the big head
  const h = A.height; const hipF = A.hipY / h; const shF = A.shoulderY / h; const armK = A.arm / h / 0.33;
  const yy = hipF + (y - 0.52) * (shF - hipF) / 0.29;
  let xx = x * max(armK, A.shoulderX / h / 0.11); let zz = z * max(0.8, armK);
  if (yy > shF + 0.03 && abs(xx) < A.headHalf / h + 0.04) { const s = x >= 0 ? 1 : -1; if (abs(x) > 0.15) xx = s * (A.headHalf / h + 0.05); else zz = max(zz, A.headHalf / h + 0.03); }
  else if (abs(xx) < A.belly / h) zz = max(zz, A.belly / h + 0.015);
  return A.local(xx * h, yy * h, zz * h);
};

const WAVE = (s, y) => (A, t) => frac(s * (0.26 + 0.085 * sin(t * A.waveRate + A.waveRate)), y + 0.02 * sin(t * A.waveRate * 0.5), 0.1)(A);
const RAIL = (x, y, z) => (A, t) => sleighLocal(sleighAt(t), x, y, z);
const give = (side) => GIFTS.flatMap((g) => (side < 0
  ? [[g.b - 0.2, SACK_TOP(0), 0.55], [g.b + 0.55, () => H_AT(g, -0.07, -0.05, g.w), 0.7], [g.b + 1.95, frac(-0.13, 0.4, 0.2), 0.5]]
  : [[g.b + 0.55, () => H_AT(g, -0.07, -0.05, -g.w), 0.7], [g.b + 1.95, frac(0.13, 0.4, 0.2), 0.5]]));
const S_SEATRAIL = (side) => (A, t) => sleighLocal(sleighAt(t), side * 0.2, 1.03, -0.28);
const SANTA_L = hands([
  [6, S_SEATRAIL(1), 0.1], [21.3, world(2.3, T + 1.35, -2.6), 0.7], [24.1, frac(0.02, 0.62, 0.13), 0.5], [25.3, S_SEATRAIL(1), 0.7], [30.4, frac(0.1, 0.55, 0.22), 0.7], [33.0, frac(0.3, 0.66, 0.06), 0.3], [33.55, frac(0.16, 0.62, 0.14), 0.4], [36.4, world(2.62, T + 1.21, -2.2), 0.5], [37.3, frac(0.08, 0.6, 0.28), 0.4], [38.0, world(2.7, T + 1.22, -2.2), 0.4], [40.5, null, 0.4],
  [41.9, frac(0.2, 0.42, 0.12), 0.5], [44.6, null, 0.6], [45.1, frac(0.06, 0.55, 0.14), 0.6], [49.2, null, 0.7], [52.8, frac(0.1, 0.32, 0.16), 0.9], [53.9, frac(0.08, 0.38, 0.17), 0.5], [66.0, frac(0.1, 0.32, 0.17), 0.4], [68.0, null, 0.8],
  [69.4, frac(0.22, 0.42, 0.12), 0.5], [83.2, frac(0.2, 0.28, 0.2), 0.5], [83.9, null, 0.5], [87.6, frac(0.05, 0.84, 0.13), 0.6], [89.2, frac(0.09, 0.6, 0.11), 0.8], [95.5, frac(0.22, 0.42, 0.12), 0.5], [98.6, frac(0.2, 0.28, 0.2), 0.5], [99.4, null, 0.6],
  ...give(1),
  [114.8, frac(0.22, 0.42, 0.14), 0.5], [116.5, frac(0.1, 0.62, 0.3), 0.4], [117.0, RAIL(-0.98, 0.7, -0.25), 0.4], [118.5, RAIL(-0.8, 0.84, -0.25), 0.4], [120.0, RAIL(-0.6, 0.86, -0.25), 0.4], [120.6, null, 0.5], [121.45, S_SEATRAIL(1), 0.4],
]);
const SANTA_R = hands([
  [6, S_SEATRAIL(-1), 0.1], [8.0, frac(-0.13, 0.76, 0.2), 0.8], [11.6, S_SEATRAIL(-1), 0.7], [13.2, frac(-0.22, 0.92, 0.1), 0.7], [16.4, S_SEATRAIL(-1), 0.7], [19.4, frac(-0.2, 0.52, 0.25), 0.5], [21.0, null, 0.6],
  [26.4, S_SEATRAIL(-1), 0.8], [31.4, RAIL(0.62, 0.86, 0.39), 0.4], [32.35, RAIL(0.84, 0.84, 0.39), 0.35], [32.95, frac(-0.3, 0.68, 0.05), 0.3], [34.4, null, 0.6], [36.5, world(1.98, T + 1.21, -2.2), 0.5], [37.9, world(1.9, T + 1.22, -2.2), 0.3], [40.5, null, 0.4],
  [45.1, frac(-0.08, 0.58, 0.13), 0.6], [47.9, frac(-0.18, 0.66, 0.2), 0.7], [49.3, null, 0.7],
  // the carved reindeer: up, three taps on his knee, down into Mia's hands
  [53.6, frac(-0.09, 0.42, 0.12), 0.6], [54.28, frac(-0.12, 0.8, 0.18), 0.6], [55.6, (A) => A.local(-0.16, 0.7, 0.4), 0.8], [58.2, (A) => A.local(-0.06, 0.66, 0.62), 0.7], [59.7, frac(-0.12, 0.5, 0.2), 0.5], [59.9, frac(-0.1, 0.86, 0.16), 0.5], [60.9, frac(-0.07, 0.56, 0.12), 0.5], [62.4, null, 0.8],
  ...give(-1),
  [117.07, RAIL(-0.98, 0.7, 0.39), 0.4], [118.9, RAIL(-0.8, 0.84, 0.39), 0.4], [119.8, RAIL(-0.6, 0.86, 0.39), 0.4], [120.7, null, 0.5], [121.5, S_SEATRAIL(-1), 0.4], [123.6, frac(-0.3, 0.88, 0.08), 0.8], [126.6, S_SEATRAIL(-1), 0.8], [128.2, WAVE(-1, 0.88), 0.9], [135.8, S_SEATRAIL(-1), 0.9],
]);
const GM_HEART = frac(-0.03, 0.68, 0.11);
const TAKE = (g, s) => () => H_AT(g, 0.05, 0.0, s * g.w);
const SHOW = (s, x = 0.095) => frac(s * x, 0.72, 0.2);
const KEEP = (s, x = 0.09) => frac(s * x, 0.58, 0.17);
const [GMIA, GNILS, GAK, GMOR] = GIFTS;
const MOR_L = hands([[0, frac(0.04, 0.55, 0.12), 0.1], [23.0, world(0.52, 0.83, 2.68), 0.8], [25.2, frac(0.04, 0.55, 0.12), 0.8], [45.3, GM_HEART, 0.7], [49.5, frac(0.04, 0.55, 0.12), 0.9], [69.5, null, 0.8],
  [GMOR.b + 1.0, TAKE(GMOR, 1), 0.55], [GMOR.b + 1.9, frac(0.17, 0.66, 0.19), 0.6], [GMOR.b + 3.6, frac(0.2, 0.52, 0.13), 0.7], [145.36, frac(0.04, 0.55, 0.12), 0.05], [158.6, frac(0.04, 0.55, 0.12), 0.8], [165.2, (A, t) => V(0.5, 0.84, 2.66), 0.9]]);
const MOR_R = hands([[0, frac(-0.04, 0.55, 0.12), 0.1], [69.5, null, 0.8], [71.1, world(-1.2, 1.06, 3.02), 0.5], [71.6, frac(-0.12, 0.55, 0.2), 0.8], [82.0, frac(-0.15, 0.72, 0.2), 1.0], [94, frac(-0.12, 0.55, 0.2), 1.2], [121.8, frac(-0.18, 0.92, 0.14), 1.0], [126.5, frac(-0.12, 0.55, 0.2), 1.2], [141.0, frac(-0.16, 0.78, 0.2), 0.7], [142.6, frac(-0.12, 0.55, 0.2), 0.9],
  [154.1, world(-1.2, 1.06, 3.02), 0.7], [155.1, frac(-0.04, 0.55, 0.12), 0.7]]);
const POCKET = (s) => frac(s * 0.09, 0.5, 0.045);
const ARMLOAD = (s) => frac(s * 0.08, 0.64, 0.17);
const BOXUP = (s, x) => frac(s * x, 0.86, 0.2);
const SHAKE = (s, x) => (A, t) => { const k = CLICK4.reduce((v, c) => v + hit(t, c, 0.3) * sin((t - c) * 42), 0); return frac(s * x + 0.03 * k, 0.72, 0.2)(A); };
/** after the take: show it, hold it, lift it as the sleigh goes, shake it on the last clicks, set it down indoors */
const boxKeys = (g, s, x) => [[g.b + 1.0, TAKE(g, s), 0.5], [g.b + 1.9, SHOW(s, x), 0.55], [g.b + 3.5, KEEP(s, x), 0.7], [123.0, BOXUP(s, x), 0.8], [127.5, KEEP(s, x), 0.9], [139.5, SHAKE(s, x), 0.3], [141.0, KEEP(s, x), 0.7], [145.36, null, 0.05]];
const AK_L = hands([[0, ARMLOAD(1), 0.1], [6.5, frac(0.07, 0.4, 0.22), 0.5], [7.6, null, 0.5], [24, POCKET(1), 0.6], [45.2, null, 0.7], [68.55, world(-1.45, 1.02, 3.08), 0.3], [69.15, world(-1.7, 1.02, 2.4), 0.4], [69.7, null, 0.5], [87.6, frac(0.075, 0.33, 0.13), 0.8], [95.0, null, 0.7],
  [96.4, (A) => V(2.96, 1.0, 8.02), 0.7], [99.4, null, 0.6], ...boxKeys(GAK, 1, 0.15), [148.35, world(-1.45, 1.02, 3.28), 0.35], [149.4, null, 0.5], [159, frac(0.025, 0.58, 0.14), 0.8]]);
const AK_R = hands([[0, ARMLOAD(-1), 0.1], [6.5, frac(-0.07, 0.4, 0.22), 0.5], [7.6, null, 0.5], [24, POCKET(-1), 0.6], [45.2, null, 0.7], [63.8, frac(-0.18, 0.58, 0.1), 0.35], [64.7, null, 0.6], [87.6, frac(-0.075, 0.33, 0.13), 0.8], [95.0, null, 0.7],
  ...boxKeys(GAK, -1, 0.15), [159, frac(-0.025, 0.58, 0.14), 0.8]]);
const SILL = (s) => world(0.6 + s * 0.1, 0.58, 2.99);
const CARRY = (s) => frac(s * 0.045, 0.6, 0.17);
const CLAP = (s) => (A, t) => frac(s * (0.022 + 0.06 * (1 - bump(t, [91.89, 92.71, 93.52], 0.2, 0.2))), 0.6, 0.18)(A);
const CARROT_AT_RAIL = V(2.74, 0.62, 7.63);
const MIA_L = hands([[0, world(0.76, 0.58, 2.98), 0.1], [7.4, world(0.76, 0.98, 3.06), 0.4], [8.6, world(0.76, 0.58, 2.98), 0.8], [25.6, null, 0.7], [55.9, frac(0.07, 0.55, 0.19), 0.4], [58.9, CARRY(1), 0.5], [63.8, world(0.3, 0.76, -0.24), 0.4], [64.5, null, 0.5],
  [91.9, CLAP(1), 0.4], [94.2, null, 0.7], ...boxKeys(GMIA, 1, 0.095), [158.3, world(0.3, 0.78, -0.25), 0.5], [159.2, CARRY(1), 0.6], [163.6, SILL(1), 0.5], [164.5, null, 0.6], [165.7, WAVE(1, 0.74), 0.6], [168.6, null, 0.8]]);
const MIA_R = hands([[0, world(0.42, 0.58, 2.98), 0.1], [8.9, world(0.44, 0.58, 2.98), 0.5], [25.6, null, 0.4], [26.05, world(2.3, 0.7, -2.4), 0.45], [27.3, null, 0.6],
  [55.9, (A, t) => { const k = bump(t, CLICK2.map((c) => c + 0.15), 0.16, 0.16); return frac(-0.02, 0.55 + 0.05 * (1 - k), 0.2)(A); }, 0.4], [58.9, CARRY(-1), 0.5], [63.9, world(0.45, 0.8, -0.28), 0.35], [64.5, frac(-0.07, 0.58, 0.19), 0.7], [65.5, frac(-0.1, 0.76, 0.2), 0.6], [66.8, frac(-0.07, 0.56, 0.17), 0.7],
  [83.3, () => CARROT_AT_RAIL, 1.1], [91.3, frac(-0.08, 0.5, 0.15), 0.6], [91.9, CLAP(-1), 0.4], [94.2, null, 0.7], ...boxKeys(GMIA, -1, 0.095), [158.3, world(0.2, 0.78, -0.25), 0.5], [159.2, CARRY(-1), 0.6], [163.6, SILL(-1), 0.5], [164.5, null, 0.6]]);

const CLAP2 = (s) => (A, t) => CLAP(s)(A, t - 0.13);
const NILS_L = hands([[0, world(0.24, 0.6, 2.98), 0.1], [7.8, world(0.2, 0.95, 3.05), 0.5], [9.4, world(0.24, 0.6, 2.98), 0.8], [25.7, null, 0.6], [59.5, CLAP(1), 0.4], [61.4, null, 0.6], [92.0, CLAP2(1), 0.4], [94.6, null, 0.7], ...boxKeys(GNILS, 1, 0.1), [163.8, world(0.04, 0.6, 2.98), 0.6]]);
const NILS_R = hands([[0, world(0.04, 0.6, 2.98), 0.1], [21.4, world(0.6, 1.6, 1.6), 0.6], [23.6, null, 0.6], [59.5, CLAP(-1), 0.4], [61.4, null, 0.6], [64.4, world(1.0, 0.82, -0.5), 0.45], [65.1, frac(-0.05, 0.62, 0.17), 0.7], [69.3, null, 0.6], [92.0, CLAP2(-1), 0.4], [94.6, null, 0.7], ...boxKeys(GNILS, -1, 0.1),
  [156.4, (A, t) => V(0.02, 0.42 + 0.025 * sin(t * 3.4), 1.2 + 0.06 * sin(t * 1.7)), 0.7], [160.2, null, 0.7], [163.8, world(0.24, 0.6, 2.98), 0.6]]);

// what each one looks at: 'cam', a person, 'lyng', 'frost', 'sleigh' or a point
const LOOK = {
  nils: [[0, [12, 9, 25]], [5.4, 'mia'], [7.6, [25, 12, 35]], [17.9, [0.2, 3.4, 0.2]], [21.5, 'mia'], [23.4, [0.4, 3.3, 0.2]], [25.9, [2.3, 0.45, -2.6]], [28.5, [0.3, 3.2, -0.4]], [44.9, 'santa'], [52.4, 'mia'], [54, 'santa'], [59.3, 'mia'], [62.9, [1.0, 0.8, -0.5]], [66, 'santa'], [68.2, [-1.8, 1, 3.4]], [73, null], [81, 'lyng'], [93.8, 'mia'], [96, 'aksel'], [104, 'mia'], [106.6, 'santa'], [108.3, 'cam'], [110, 'aksel'], [112, 'mormor'], [114.6, 'santa'], [121.4, 'sleigh'], [139.8, null], [152, [0, 0.25, 1.2]], [160.4, 'mia'], [165.2, 'cam']],
  santa: [[0, 'cam'], [19.5, 'frost'], [21.3, [2.3, T + 1.2, -2.6]], [23.2, 'cam'], [27.5, [-0.4, T, -1.2]], [28.6, 'cam'], [32.3, [0.1, T, -0.8]], [33.8, 'cam'], [43.2, 'cam'], [44.7, 'mia'], [46.8, 'cam'], [47.8, 'mia'], [51, 'mia'], [54.2, [0.9, 1.5, 0.8]], [55.4, 'mia'], [59.9, [1.2, 2.6, 0.2]], [60.5, 'mia'], [61.4, 'cam'], [62.6, 'mia'], [67.7, [3.0, 0.8, -0.2]], [70.4, null], [81, 'mia'], [91, 'lyng'], [98.6, null], [101, 'mia'], [106.3, 'nils'], [108.4, 'aksel'], [110.8, 'mormor'], [114.8, null], [120.5, 'mia'], [123.6, [-1, 2, 4]], [128, [-8, 2, 6]], [133, [0, 2, 3]]],
  mormor: [[0, [8, 6, 20]], [5.0, 'mia'], [6.6, [20, 12, 40]], [14, [12, 8, 20]], [17.6, [0.3, 3.4, 0.4]], [25.9, [2.3, 0.45, -2.6]], [28.4, [0.3, 3.2, -0.6]], [45, 'santa'], [52.2, 'mia'], [55, 'santa'], [64, 'mia'], [69.4, null], [71, [-1.2, 1.45, 3.05]], [72, null], [81, 'mia'], [93.9, 'mia'], [95.5, 'aksel'], [101, 'mia'], [105, 'santa'], [113.3, 'cam'], [115.2, 'santa'], [121.4, 'sleigh'], [127, [20, 8, 40]], [141, 'mia'], [142.4, null], [158.5, [0.6, 1.2, 8]], [165.2, 'mia'], [167, [8, 6, 20]]],
  aksel: [[0, null], [6.6, 'mia'], [17.8, [0.4, 3.4, 0.2]], [25.9, [2.3, 0.45, -2.6]], [28.4, [0.3, 3.2, -0.6]], [44.8, 'santa'], [63.6, 'mia'], [65.6, 'santa'], [68, [-1.45, 1.0, 3.1]], [69.7, null], [81, 'lyng'], [99, 'mia'], [101, 'frost'], [104.2, 'mia'], [108.8, 'santa'], [110.4, 'cam'], [112.4, 'mormor'], [115, 'santa'], [121.4, 'sleigh'], [129, [30, 12, 45]], [141.2, null], [157, 'mia'], [162, [3, 3, 8]], [165, 'cam']],
  mia: [[0, [12, 9, 25]], [4.6, [30, 15, 50]], [7.9, [-1.5, 1.4, 2.2]], [9.2, [25, 12, 35]], [17.7, [0.5, 3.4, 0.2]], [25.8, [2.3, 0.45, -2.6]], [28.3, [0.5, 3.2, -0.4]], [44.7, 'santa'], [52, 'mormor'], [52.8, 'santa'], [54.3, [1.0, 1.3, 0.9]], [58.6, 'santa'], [59.4, [0.65, 0.6, 1.1]], [60.4, 'santa'], [62.7, [0.45, 0.76, -0.3]], [65.4, 'santa'], [68, [-1.8, 1, 3.4]], [73, null], [81, 'lyng'], [93.8, 'mormor'], [95.4, 'lyng'], [100.4, 'frost'], [104.2, 'santa'], [105.9, 'cam'], [108, 'nils'], [111, 'mormor'], [114.6, 'santa'], [121.4, 'sleigh'], [139.8, 'aksel'], [140.9, [30, 14, 45]], [142.4, null], [157.9, [0.25, 0.76, -0.25]], [159.4, null], [163.6, [0.6, 0.75, 3.0]], [164.8, 'cam'], [166.8, [0.6, 0.78, 3.0]], [168, [10, 8, 30]]],
};

const SMILE = {
  santa: track([[0, 0.55], [33.8, 0.6], [34.8, 0.75], [44.5, 0.4], [46.8, 0.7], [62, 0.8], [100, 0.65], [132, 0.85]]),
  mormor: track([[0, 0.3], [22, 0.4], [26, 0.5], [45.3, 0.2], [46, 0.65], [82, 0.5], [94, 0.8], [108, 0.35], [121, 0.55], [166, 0.7]]),
  aksel: track([[0, 0.12], [26, 0.2], [44.8, 0], [47.5, 0.1], [50.5, 0.4], [64, 0.55], [81, 0.25], [97, 0.25], [97.6, 0.85], [106.8, 0.65], [139, 0.55], [166, 0.55]]),
  nils: track([[0, 0.6], [200, 0.6]]),
  mia: track([[0, 0.15], [7.4, 0.55], [17, 0.35], [45, 0.1], [53.5, 0.25], [57, 0.65], [59.6, 0.85], [64, 0.5], [81, 0.15], [85.6, 0.65], [91.2, 0.9], [110, 0.35], [127, 0.45], [144.4, 0.3], [158, 0.55], [166, 0.65]]),
};

for (const [n, floor] of [['santa', 0.7], ['mormor', 0.62], ['aksel', 0.55], ['mia', 0.65], ['nils', 0.6]]) { const f = SMILE[n]; SMILE[n] = (t) => max(floor, f(t)); }

const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
/** a pose that is held, then changes smoothly: -1..1 */
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = Math.floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = Math.floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
/** calm, young faces: soft smile and cheeks, brows barely lifted, never stretched eyes */
function calm(t, seed, { smile = 0.6, joy = 0, surprise = 0, closed = 0, mouth = null } = {}) {
  const shut = max(closed, blinks(t, seed));
  const w = {
    eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: 0.08 + joy * 0.28, eyeSquintRight: 0.08 + joy * 0.28, cheekSquintLeft: 0.22 + joy * 0.25, cheekSquintRight: 0.22 + joy * 0.25,
    eyeWideLeft: surprise * 0.22, eyeWideRight: surprise * 0.22, browOuterUpLeft: 0.12 + surprise * 0.3, browOuterUpRight: 0.12 + surprise * 0.3, browInnerUp: 0.03 + surprise * 0.22,
  };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = min(1, smile + joy * 0.2) * (1 - talk * 0.55);
  w.mouthSmileLeft = sm; w.mouthSmileRight = sm;
  if (mouth) Object.assign(w, mouth);
  return w;
}
/** climbing by footfalls: moves = [start, end, side, [x,y,z], lift]; each foot stays put until it is its turn */
const climbFeet = (t, L0, R0, moves) => {
  const at = { Left: V(...L0), Right: V(...R0) };
  for (const [a, b, side, to, lift = 0.07] of moves) {
    if (t <= a) continue;
    const u = clamp((t - a) / (b - a));
    const from = at[side]; const dst = V(...to);
    const p = from.clone().lerp(dst, ease(u));
    p.y = lerp(from.y, dst.y, ease(clamp(dst.y > from.y ? u * 1.6 : u * 1.6 - 0.6))) + lift * sin(PI * u);
    at[side] = p;
  }
  return at;
};
const climbRoot = (t, L0, R0, moves) => {
  const acc = V(); let n = 0;
  for (let d = -0.18; d <= 0.181; d += 0.06) { const f = climbFeet(t + d, L0, R0, moves); const p = f.Left.clone().add(f.Right).multiplyScalar(0.5); p.y = min(f.Left.y, f.Right.y) + abs(f.Left.y - f.Right.y) * 0.25; acc.add(p); n++; }
  return acc.multiplyScalar(1 / n);
};
// positions while the sleigh stands parked: local (x, y, z) to world
const P0 = (x, y, z) => { const w = sleighLocal(sleighAt(60), x, y, z); return [w.x, w.y, w.z]; };
// getting out: stand up, walk to the doorway, down two steps, a little jump on "jumps"
const OUT_L0 = P0(0.11, 0.38, -0.68); const OUT_R0 = P0(-0.11, 0.38, -0.68);
const OUT_MOVES = [
  [31.2, 31.45, 'Right', P0(0.05, 0.38, -0.28)], [31.45, 31.7, 'Left', P0(0.3, 0.38, -0.03)], [31.72, 31.95, 'Right', P0(0.34, 0.38, 0.17)],
  [31.98, 32.22, 'Right', P0(0.73, 0.26, 0.17)], [32.24, 32.46, 'Left', P0(0.73, 0.26, -0.03)],
  [32.5, 32.72, 'Right', P0(0.95, 0.13, 0.17)], [32.74, 32.96, 'Left', P0(0.95, 0.13, -0.03)],
  [33.08, 33.4, 'Left', P0(1.36, 0, -0.03), 0.17], [33.08, 33.4, 'Right', P0(1.36, 0, 0.17), 0.17],
];
// getting in, in the yard: three low steps on the other side, one foot at a time, then back to the seat
const P1 = (x, y, z) => { const w = sleighLocal(sleighAt(100), x, y, z); return [w.x, w.y, w.z]; };
const IN_L0 = P1(-1.2, 0, -0.03); const IN_R0 = P1(-1.2, 0, 0.17);
const IN_MOVES = [
  [117.4, 117.8, 'Right', P1(-0.95, 0.13, 0.17)], [117.9, 118.3, 'Left', P1(-0.95, 0.13, -0.03)],
  [118.45, 118.85, 'Right', P1(-0.73, 0.26, 0.17)], [118.95, 119.35, 'Left', P1(-0.73, 0.26, -0.03)],
  [119.5, 119.9, 'Right', P1(-0.42, 0.38, 0.17)], [120.0, 120.4, 'Left', P1(-0.42, 0.38, -0.03)],
  [120.55, 120.8, 'Right', P1(-0.1, 0.38, -0.2)], [120.8, 121.05, 'Left', P1(0.17, 0.38, -0.52)], [121.05, 121.3, 'Right', P1(-0.08, 0.38, -0.56)],
];
// up two blocks to the chimney rim
const CH_L0 = [2.19, T, -1.18]; const CH_R0 = [2.41, T, -1.18];
const CH_MOVES = [[36.36, 36.64, 'Right', [2.4, T + 0.23, -1.45]], [36.68, 36.96, 'Left', [2.2, T + 0.23, -1.45]], [36.98, 37.26, 'Right', [2.4, T + 0.45, -1.8]], [37.28, 37.55, 'Left', [2.2, T + 0.45, -1.8]]];

export class Toy5Stage {
  static async create() {
    const url = (n) => `/media/episode-45-cast-v5/${n}.glb`;
    // name, height, head ratio, body build
    const specs = [['santa', 1.62, 0.31, 1.75], ['mormor', 1.42, 0.33, 1.3], ['aksel', 1.28, 0.36, 0.94], ['mia', 0.9, 0.43, 1.0], ['nils', 1.06, 0.38, 1.0]];
    const people = await Promise.all(specs.map(async ([n, h, hr, build]) => {
      const g = await loadGLTF(url(n));
      const a = new Person(clone(g.scene), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const R = a.restPos;
      a.ankle = R.LeftFoot.y; a.hipY = R.Hips.y; a.hipX = abs(R.LeftUpLeg.x); a.shoulderY = R.LeftArm.y; a.shoulderX = abs(R.LeftArm.x);
      a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand);
      const up = h * hr * 0.46;
      a.headPoint = function head() { const p = this.pos('Head'); p.y += up; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.metalness = /brass|iron|gold|buckle/i.test(m.name) ? 0.8 : 0; } });
      return a;
    }));
    const s = new Toy5Stage();
    s.set = buildToy5(); s.group = s.set.group;
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    people.forEach((a, i) => { a.waveRate = [8.4, 9.4, 11.5, 14.5, 12.8][i]; s.group.add(a.holder); });
    s.pets = { pepper: await Actor.load(url('puppy'), 'pepper'), snowdrop: await Actor.load(url('kitten'), 'snowdrop') };
    for (const a of Object.values(s.pets)) s.group.add(a.holder);
    s.deer = { frost: new Deer({ scale: 0.98, coat: '#7d6250', antlerSize: 1.05, collar: '#2f9a62', seed: 5 }), lyng: new Deer({ scale: 0.88, coat: '#b4895f', pale: '#f1e6d2', antler: '#d3bb96', antlerSize: 0.7, collar: '#d42b34', seed: 9 }) };
    for (const d of Object.values(s.deer)) s.group.add(d.group);
    s.mouth = mouthTrack(DATA.lines);
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {}; const t = (shot.start_override || 0) + u;
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.7 + clamp(u / D) * 0.3;
    const at = (a, b) => V(...a).lerp(V(...(b || a)), c.crane ? ease(clamp((u - c.crane) / (D - c.crane))) : k);
    let from = at(c.from, c.to); let look = at(c.look, c.look2);
    if (c.frame === 'sleigh') { const S = sleighAt(t); from = sleighLocal(S, from.x, from.y, from.z); look = sleighLocal(S, look.x, look.y, look.z); }
    else if (c.frame === 'pan') look = sleighAt(t).p.clone().add(V(...c.look));
    else if (c.frame === 'santa') { const p = SANTA.at(t).p; look.add(V(p.x, 0, p.z)); from.add(V((p.x - c.x0) * 0.5, 0, 0)); }
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    const fk = c.crane ? ease(clamp((u - c.crane) / (D - c.crane))) : k;
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, fk); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (v === 'sleigh') return sleighAt(t).p.clone().add(V(0, 0.9, 0));
    if (Array.isArray(v)) return V(...v);
    if (v === 'lyng') return this.deer.lyng.head.getWorldPosition(V());
    if (v === 'frost') return this.deer.frost.head.getWorldPosition(V());
    return this.actors[v].headPoint();
  }

  lookTarget(A, t, keys, cam) {
    const from = A.headPoint();
    const fallback = A.local(0, from.y - A.holder.position.y, 3 / A.holder.scale.x);
    const point = (v) => (v == null ? fallback : this.point(v, t, cam));
    const dur = A.name === 'mormor' ? 1.8 : 1.6;
    const a = point(keys[0][1]).clone().sub(from);
    for (let i = 1; i < keys.length; i++) {
      const [at, v] = keys[i]; if (t <= at) break;
      const w = ramp(t, at, at + dur); const b = point(v).clone().sub(from);
      if (w >= 1) { a.copy(b); continue; }
      const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
      const len = lerp(a.length(), b.length(), w); a.normalize().applyQuaternion(q).multiplyScalar(len);
    }
    return a.add(from);
  }

  /** one person at time t */
  person(A, J, t, cam, o) {
    const state = J.at(t);
    let root = state.p.clone(); let heading = state.heading; let pitch = 0; let walk = state.walk;
    const k = A.k; const h = A.height;
    if (o.root) { const r = o.root(t, root, heading); if (r) { root = r.p; heading = r.heading ?? heading; pitch = r.pitch || 0; walk = r.walk === undefined ? null : r.walk; } }
    A.place(root, heading, pitch, k);
    A.holder.updateMatrixWorld(true);
    const S = A.style = o.style;
    S.step = A.hipY * (S.reach || 0.82);
    const feet = walk ? Journey.feet(walk, S.step, S.width) : null;
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / (S.step * 0.8)) : 0;
    const phase = feet ? feet.phase : 0;
    
    const crouch = (o.crouch?.(t) || 0) * h; const kneel = o.kneel?.(t) || 0; const seat = o.seat?.(t) || 0;
    const lean = (o.lean?.(t) || 0) + S.lean + (walk ? 0.02 : 0);
    // weight: bob twice a stride, sway over the standing foot, hips turn with the step
    const shift = held(t, S.seed, 4.6) * 0.016; // weight rests on one leg, then moves to the other
    const bob = feet ? (abs(cos(phase)) - 0.5) * S.bob * moving - S.bob * 0.4 : 0;
    const sway = feet ? sin(phase) * S.sway * moving : shift * (1 - seat) * (1 - kneel);
    const breathe = sin(t * S.breath + S.seed);
    // the hips drop far enough for both legs to reach their prints
    let drop = crouch + kneel * A.hipY * 0.42 + seat * (A.hipY - 0.47);
    if (feet) for (const side of ['Left', 'Right']) { const f = feet[side]; const hip = A.local((side === 'Left' ? 1 : -1) * A.hipX / k, A.hipY / k, 0); const d = hypot(f.p.x - hip.x, f.p.z - hip.z); const L = (A.hipY - A.ankle) * 0.995; const need = (A.hipY - A.ankle) - Math.sqrt(max(0.01, L * L - d * d)); drop = max(drop, need - bob); }
    A.shift('Hips', (sway) / k, (bob - drop) / k, (-kneel * 0.06) / k);
    A.turn('Hips', 0, feet ? sin(phase) * S.hipYaw * moving : 0, feet ? cos(phase) * S.roll * moving : -shift * 1.2);
    A.turn('Spine', lean * 0.4, feet ? -sin(phase) * S.hipYaw * 0.8 * moving : 0, feet ? -cos(phase) * S.roll * 0.7 * moving : shift * 0.8);
    A.turn('Spine1', lean * 0.35 + breathe * 0.006, feet ? -sin(phase) * S.chest * moving : 0, 0);
    A.turn('Spine2', lean * 0.25 + breathe * 0.008 - (o.laugh?.(t) || 0) * 0.07, 0, 0);
    // legs
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let footPitch = 0; let toeOut = m * S.toeOut;
      if (feet) {
        const f = feet[side]; target = f.p.clone(); target.y += A.ankle + f.lift * S.clear;
        const rel = target.clone().sub(root); const ahead = rel.x * sin(heading) + rel.z * cos(heading);
        footPitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : ahead < -S.step * 0.2 ? 0.25 * moving : 0;
      } else {
        target = A.local(m * (A.hipX + 0.015 * (h / 1.6)) / k, A.ankle / k, 0);
        if (kneel > 0) target.lerp(m > 0 ? A.local(A.hipX, A.ankle, A.hipY * 0.42) : A.local(-A.hipX, A.ankle * 1.2, -A.hipY * 0.55), kneel);
        if (seat > 0) target.lerp(A.local(m * (A.hipX + 0.02), A.ankle, A.hipY * 0.7), seat);
      }
      const x = o.foot?.(t, side, target); if (x) target = x;
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * 0.1, seat * 0.6, 1));
      A.level(`${side}Foot`, footPitch + (m < 0 ? kneel * 1.1 : 0));
      A.turn(`${side}Foot`, 0, toeOut, 0);
    }
    // arms: swing against the legs, elbows soft; or reach for what the moment needs
    for (const [side, m, tr] of [['Left', 1, o.left], ['Right', -1, o.right]]) {
      const swing = feet ? -sin(phase + (m > 0 ? 0 : PI)) * S.swing * moving : 0;
      const sh = A.pos(`${side}Arm`);
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(h * S.out)).add(V(0, -A.arm * (0.95 - abs(swing) * 0.08), 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.06 + swing + seat * 0.35)));
      const target = tr(A, m < 0 ? t - 0.07 : t, relaxed);
      // never ask for more than the arm has
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, A.dir(m * 0.8, -0.45, -0.6));
      A.grip(side, o.grip?.(t, side) ?? 0.28);
    }
    A.gaze(o.gaze(A, t, cam), 0.9 * (o.gazeK?.(t) ?? 1));
    A.turn('Head', held(t, S.seed + 3, 2.9) * 0.03 + (o.nod?.(t) || 0), held(t, S.seed + 7, 2.3) * 0.05, o.tilt?.(t) ?? held(t, S.seed + 11, 3.7) * 0.07);
    return state;
  }

  pose(t, camera) {
    const A = this.actors; const set = this.set; const S = sleighAt(t); const cam = camera.position.clone();

    // ---------------- sleigh and team
    set.sleigh.visible = S.visible; set.sleigh.position.copy(S.p); set.sleigh.rotation.set(S.pitch, S.heading, 0, 'YXZ');
    set.sleigh.updateMatrixWorld(true);
    this.poseDeer(t, S);

    // ---------------- Santa
    const seated = t < 31.2 || t >= 121.7;
    const parked = S.heading;
    // he swings round in his seat to point at the chimney
    const swing = pulse(t, 20.9, 25.6, 0.8) * 90 * D2R;
    const seatRoot = () => ({ p: sleighLocal(S, 0, 0.38, -0.72), heading: S.heading + swing, pitch: S.pitch });
    const lerpV = (a, b, k) => V(...a).lerp(V(...b), k);
    const arc = (a, b, u, up) => { const p = lerpV(a, b, ease(u)); p.y += up * sin(PI * u); return p; };
    const stage = t >= 31.2 && t < 33.75 ? { L: OUT_L0, R: OUT_R0, moves: OUT_MOVES } : t >= 117.3 && t < 121.7 ? { L: IN_L0, R: IN_R0, moves: IN_MOVES } : t >= 36.34 && t < 37.6 ? { L: CH_L0, R: CH_R0, moves: CH_MOVES } : null;
    const turnTo = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
    const santaRoot = (tt) => {
      if (seated) return seatRoot();
      if (tt >= 31.2 && tt < 33.75) {
        const p = climbRoot(tt, OUT_L0, OUT_R0, OUT_MOVES);
        const sit = 1 - ramp(tt, 31.2, 31.7); if (sit > 0) p.lerp(seatRoot().p, sit);
        return { p, heading: turnTo(parked, 0, ramp(tt, 31.3, 32.0)) };
      }
      if (tt >= 36.34 && tt < 40.6) {
        if (tt < 37.6) return { p: climbRoot(tt, CH_L0, CH_R0, CH_MOVES), heading: 180 * D2R };
        const top = climbRoot(37.6, CH_L0, CH_R0, CH_MOVES);
        // one slow turn on the rim, legs over, then down the flue
        const heading = 180 * D2R + PI * ramp(tt, 37.6, 39.4);
        if (tt < 38.5) return { p: top.lerp(V(2.3, T + 0.76, -2.12), ramp(tt, 37.6, 38.5)), heading };
        if (tt < 39.6) return { p: lerpV([2.3, T + 0.76, -2.12], [2.3, T + 0.7, -2.55], ramp(tt, 38.5, 39.6)), heading };
        return { p: lerpV([2.3, T + 0.7, -2.55], [2.3, T - 1.45, -2.6], ramp(tt, 39.6, 40.58)), heading };
      }
      if (tt >= 40.6 && tt < 41.5) return { p: lerpV([2.3, 1.3, -2.7], [2.3, 0.12, -2.68], ramp(tt, 40.7, 41.4)), heading: 0 };
      if (tt >= 117.3) {
        const p = climbRoot(tt, IN_L0, IN_R0, IN_MOVES);
        const sit = ramp(tt, 121.2, 121.7); if (sit > 0) p.lerp(seatRoot().p, sit);
        return { p, heading: turnTo(-90 * D2R, parked, ramp(tt, 120.4, 121.2)) };
      }
      return null;
    };
    const kneelS = track([[52.4, 0], [53.8, 1], [66.4, 1], [67.6, 0], [102.8, 0], [103.8, 1], [110.2, 1], [111.2, 0]]);
    const crouchS = track([[32.85, 0], [33.06, 0.08], [33.2, 0.01], [33.36, 0.02], [33.48, 0.09], [33.85, 0], [40.7, 0], [41.0, 0.22], [41.9, 0.22], [42.6, 0], [64, 0]]);
    const leanS = track([[31.7, 0], [32.2, 0.14], [33.45, 0.18], [34.0, 0], [37.0, 0], [37.5, 0.45], [38.0, 0.1], [40.6, 0], [41.0, 0.55], [41.9, 0.6], [42.6, 0], [52.8, 0], [53.8, 0.1], [58.0, 0.1], [58.8, 0.32], [59.6, 0.1], [103.6, 0], [104.4, 0.24], [105.8, 0.12], [106.6, 0.24], [108.0, 0.12], [108.8, 0.24], [110.2, 0.12], [111.4, 0.06], [112.0, 0.26], [113.2, 0.05], [114.8, 0], [117.3, 0], [117.8, 0.16], [120.0, 0.14], [120.6, 0]]);
    const mouth = t > 8 && t < 62.6 ? this.mouth(t) : null;
    const ho = bump(t, HO, 0.14, 0.26);
    this.person(A.santa, SANTA, t, cam, {
      style: { reach: 0.76, width: 0.12, bob: 0.025, sway: 0.045, hipYaw: 0.07, roll: 0.07, chest: 0.05, swing: 0.2, out: 0.13, lean: 0.0, clear: 0.05, toeOut: 0.2, breath: 1.5, seed: 1 },
      root: santaRoot, kneel: kneelS, crouch: crouchS, lean: leanS, seat: () => (seated ? 1 : t >= 31.2 && t < 31.7 ? 1 - ramp(t, 31.2, 31.6) : t > 121.2 ? ramp(t, 121.2, 121.7) : ramp(t, 37.6, 38.4) * (1 - ramp(t, 39.6, 40.2))),
      foot: (tt, side, def) => {
        const m = side === 'Left' ? 1 : -1;
        if (stage) { const f = climbFeet(tt, stage.L, stage.R, stage.moves)[side].clone(); f.y += A.santa.ankle; return tt < 31.35 || tt > 121.35 ? null : f; }
        if (tt > 38.55 && tt < 39.75) { const u = clamp((tt - 38.55 - (m > 0 ? 0.25 : 0)) / 0.95); return def.clone().add(V(0, 0.4 * sin(PI * u), 0)); }
        return null;
      },
      left: SANTA_L, right: SANTA_R,
      grip: (tt, side) => (side === 'Right' && tt > 53.6 && tt < 59.4 ? 0.6 : seated || (tt > 36.4 && tt < 40.4) ? 0.55 : 0.25),
      laugh: (tt) => ho * 0.8 + pulse(tt, 65.5, 66.4) * abs(sin(tt * 11)) * 0.6 + pulse(tt, 91.4, 93) * abs(sin(tt * 11)) * 0.6 + pulse(tt, 112.9, 114.2) * abs(sin(tt * 11)) * 0.5,
      nod: (tt) => -ho * 0.08 + hit(tt, 67.7, 0.6) * 0.18,
      gazeK: (tt) => 1 - pulse(tt, 36.9, 40.1, 0.55),
      gaze: (P, tt) => {
        const target = this.lookTarget(P, tt, LOOK.santa, cam);
        // his face stays toward the lens while he sings
        const toCam = 0.45 * max(pulse(tt, 7.8, 25.4, 0.9), pulse(tt, 28.4, 44.2, 1.1), pulse(tt, 46.0, 62.8, 1.1));
        return target.lerp(cam, max(toCam, 0.34 * pulse(tt, 100.6, 115.2, 0.9)));
      },
    });
    A.santa.holder.visible = t >= 6.0 && t < 141.5;
    const wink = hit(t, 40.06, 0.4);
    const faceS = calm(t, 1, { smile: SMILE.santa(t), mouth, joy: max(ho * 0.8, pulse(t, 132.6, 137), pulse(t, 103.6, 115)), surprise: pulse(t, 44.7, 46.0, 0.4) });
    if (wink > 0) faceS.eyeBlinkLeft = max(faceS.eyeBlinkLeft, wink);
    if (mouth) { faceS.jawOpen = min(0.5, faceS.jawOpen || 0); faceS.mouthSmileLeft = faceS.mouthSmileRight = max(faceS.mouthSmileLeft || 0, 0.35); }
    A.santa.face(faceS);

    // ---------------- Mormor
    const bumpUp = (t0, t1, v) => (tt) => pulse(tt, t0, t1, 0.7) * v;
    this.person(A.mormor, MORMOR, t, cam, {
      style: { reach: 0.78, width: 0.085, bob: 0.018, sway: 0.028, hipYaw: 0.06, roll: 0.04, chest: 0.04, swing: 0.14, out: 0.09, lean: 0.05, clear: 0.04, toeOut: 0.18, breath: 1.75, seed: 2.4 },
      left: MOR_L, right: MOR_R, grip: (tt, side) => (side === 'Right' && tt > 71 && tt < 154.6 ? 0.75 : 0.3),
      lean: bumpUp(164.8, 170.2, 0.08),
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.mormor, cam),
      tilt: (tt) => pulse(tt, 87.4, 95, 1) * 0.1 + pulse(tt, 52, 58, 1) * 0.08,
    });
    A.mormor.face(calm(t, 2, { smile: SMILE.mormor(t), surprise: pulse(t, 45.1, 46.8) * 0.6, joy: pulse(t, 91.4, 94.5) + pulse(t, 132.6, 137) + pulse(t, 112.4, 115) }));

    // ---------------- Aksel
    this.person(A.aksel, AKSEL, t, cam, {
      style: { reach: 0.86, width: 0.07, bob: 0.03, sway: 0.018, hipYaw: 0.1, roll: 0.06, chest: 0.08, swing: 0.3, out: 0.08, lean: 0.03, clear: 0.055, toeOut: 0.1, breath: 2.15, seed: 4.1 },
      left: AK_L, right: AK_R,
      crouch: track([[6.4, 0], [7.0, 0.09], [7.5, 0.09], [8.1, 0], [87.6, 0], [88.4, 0.09], [95.0, 0.09], [95.8, 0]]),
      lean: track([[6.4, 0], [6.9, 0.35], [7.5, 0.35], [8.1, 0], [44.8, 0], [87.6, 0], [88.4, 0.28], [95.0, 0.28], [95.8, 0], [96.4, 0], [97.1, 0.25], [99.0, 0.25], [99.8, 0], [106.8, 0], [107.4, -0.05]]),
      grip: (tt) => (tt < 6.5 || (tt > 105.8 && tt < 141) ? 0.7 : 0.25),
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.aksel, cam),
      nod: (tt) => hit(tt, 63.8, 0.9) * -0.05,
    });
    A.aksel.face(calm(t, 4, { smile: SMILE.aksel(t), surprise: pulse(t, 44.8, 46.6), joy: pulse(t, 97.4, 99.5) + pulse(t, 132.6, 137) + pulse(t, 110, 112.5) }));
    if (t > 44.8 && t < 46.6) this.openMouth(A.aksel, pulse(t, 44.8, 46.6) * 0.18);

    // ---------------- Mia
    this.person(A.mia, MIA, t, cam, {
      style: { reach: 0.85, width: 0.055, bob: 0.025, sway: 0.024, hipYaw: 0.085, roll: 0.05, chest: 0.05, swing: 0.22, out: 0.11, lean: 0.01, clear: 0.04, toeOut: 0.14, breath: 2.7, seed: 6.3 },
      left: MIA_L, right: MIA_R,
      crouch: (tt) => pulse(tt, 91.1, 94.2, 0.3) * 0.012 * abs(sin((tt - 0.738) / 0.8127 * PI)),
      lean: track([[7.2, 0], [7.8, 0.06], [9, 0], [56.4, 0], [57, 0.12], [58.2, 0.12], [59, 0], [63.7, 0], [64.2, 0.2], [64.6, 0.2], [65.2, 0], [83.3, 0], [84.4, 0.12], [91.2, 0.12], [92, 0], [158.2, 0], [158.7, 0.2], [159.4, 0.05], [159.9, 0], [163.5, 0], [164, 0.15], [164.5, 0]]),
      foot: (tt, side, def) => { // three stamps: right, left, right
        const k = [[102.78, 103.0, 'Right'], [103.23, 103.45, 'Left'], [103.73, 103.95, 'Right']].find((x) => x[2] === side && tt > x[0] && tt < x[1]);
        return k ? def.clone().add(V(0, 0.08 * sin(PI * (tt - k[0]) / (k[1] - k[0])), 0)) : null;
      },
      grip: (tt, side) => (side === 'Right' && tt > 64.4 && tt < 91.2 ? 0.75 : 0.28),
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.mia, cam),
      tilt: (tt) => pulse(tt, 52, 56, 0.8) * 0.12 + pulse(tt, 164.8, 170.5, 1) * -0.08,
    });
    A.mia.face(calm(t, 6, { smile: SMILE.mia(t), surprise: max(pulse(t, 7.0, 8.2), pulse(t, 44.7, 45.9)), joy: max(pulse(t, 57.9, 58.6, 0.2), pulse(t, 91.2, 94), pulse(t, 105.4, 108)) }));
    this.openMouth(A.mia, pulse(t, 7.2, 9, 0.3) * 0.16 + pulse(t, 91.2, 94.4, 0.3) * 0.15 + pulse(t, 25.8, 27.6) * 0.14);

    // ---------------- Nils
    this.person(A.nils, NILS, t, cam, {
      style: { reach: 0.85, width: 0.062, bob: 0.032, sway: 0.022, hipYaw: 0.1, roll: 0.06, chest: 0.07, swing: 0.28, out: 0.1, lean: 0.015, clear: 0.05, toeOut: 0.12, breath: 2.5, seed: 8.7 },
      left: NILS_L, right: NILS_R,
      kneel: track([[155.2, 0], [156.4, 1], [160.0, 1], [161.2, 0]]),
      lean: track([[63.9, 0], [64.4, 0.2], [64.9, 0.2], [65.4, 0], [155.4, 0], [156.5, 0.22], [160.0, 0.22], [161.0, 0]]),
      crouch: (tt) => pulse(tt, 59.5, 61.4, 0.3) * 0.02 * abs(sin(tt * 7)),
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.nils, cam),
    });
    A.nils.face(calm(t, 9, { smile: SMILE.nils(t), surprise: max(pulse(t, 21.2, 22.6), pulse(t, 44.9, 46.2)), joy: max(pulse(t, 23.2, 24.8), pulse(t, 59.4, 61.6), pulse(t, 91.6, 94.6), pulse(t, 107.9, 110.4), pulse(t, 156.8, 160)) }));
    this.openMouth(A.nils, pulse(t, 23.2, 24.8, 0.3) * 0.18 + pulse(t, 59.6, 61.4, 0.3) * 0.2);

    // ---------------- the pets
    const santaHead = A.santa.headPoint(); const miaHead = A.mia.headPoint();
    this.pet(this.pets.pepper, PEPPER, t, {
      lie: t < 25.4 ? 1 : 1 - ramp(t, 25.4, 26.1) + ramp(t, 156.2, 157.4),
      sit: max(pulse(t, 44.8, 49.4, 0.7), pulse(t, 52.2, 68.9, 0.7), pulse(t, 81.4, 141.5, 0.8)),
      look: t < 25.4 ? null : t < 40.6 ? V(2.3, 0.5, -2.6) : t < 70 ? santaHead : t < 121.4 ? miaHead : t < 141 ? sleighAt(t).p.clone().add(V(0, 1, 0)) : miaHead,
      wag: max(pulse(t, 25.8, 28, 0.3), pulse(t, 44.5, 62, 0.5), pulse(t, 91.2, 96, 0.4), pulse(t, 132.4, 138, 0.4)) * 1 + 0.25,
    });
    const nap = t >= 40.6 && t < 151.9;
    this.pet(this.pets.snowdrop, SNOWDROP, t, {
      lie: nap ? 1 : t < 25.4 ? 1 - 0.3 * ramp(t, 17.6, 18.4) : t < 40.6 ? 0 : 0,
      sit: t >= 25.9 && t < 40.6 ? ramp(t, 25.9, 26.5) : t > 155.3 ? ramp(t, 155.3, 156) : 0,
      look: nap ? null : t < 40.6 ? V(2.3, 0.5, -2.6) : A.nils.headPoint(),
      wag: 0.35, sleep: t >= 46 && nap ? 1 : 0, perch: nap ? [0.72, 0.3, -2.68] : null,
    });

    this.group.updateMatrixWorld(true);
    this.props(t, S, cam);
  }

  /** one four-legged friend: diagonal pairs while walking; sitting and lying fold the legs */
  pet(A, J, t, { lie = 0, sit = 0, look = null, wag = 0.3, sleep = 0, perch = null }) {
    const state = J.at(t);
    const walking = !!state.walk && state.walk.w.len > 0.1;
    if (walking) { lie = 0; sit = 0; }
    const H = A.H; lie = clamp(lie); sit = clamp(sit) * (1 - lie);
    const root = perch ? V(...perch) : state.p.clone();
    const stride = H * 0.62; const ph = walking ? state.walk.s / stride * PI : 0;
    const k = walking ? clamp(min(state.walk.s, state.walk.w.len - state.walk.s) / 0.15) : 0;
    root.y += -lie * H * 0.2 + sit * H * 0.04 + (walking ? abs(sin(ph)) * 0.012 * k : 0);
    A.place(root, state.heading, -sit * 0.42, 1);
    for (const [side, m] of [['L', 0], ['R', PI]]) {
      const f = sin(ph + m) * k; const r = sin(ph + m + PI) * k;
      A.turn(`FrontLeg${side}`, -f * 0.45 - lie * 1.25 + sit * 0.42, 0, 0);
      A.turn(`FrontLwr${side}`, max(0, cos(ph + m)) * 0.5 * k - lie * 0.25, 0, 0);
      A.turn(`RearUpr${side}`, -r * 0.42 - lie * 1.3 - sit * 0.85, 0, 0);
      A.turn(`RearLwr${side}`, max(0, cos(ph + m + PI)) * 0.5 * k + lie * 0.5 + sit * 1.35, 0, 0);
      A.turn(`RearPaw${side}`, -sit * 0.1 - lie * 0.4, 0, 0);
    }
    A.turn('Chest', 0, walking ? sin(ph) * 0.05 * k : 0, 0);
    A.turn('Neck', sit * 0.3 + sleep * 0.5 + sin(t * 2.2 + H * 9) * 0.015, 0, 0);
    if (look && !sleep) A.look(look, 0.8);
    A.turn('Head', sleep * 0.25, held(t, H * 20, 2.6) * 0.12 * (1 - sleep), held(t, H * 33, 3.4) * 0.14 * (1 - sleep));
    for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, 0, sin(t * (4 + wag * 6) - i * 0.7) * 0.28 * wag * (1 - sleep), 0);
    const shut = max(sleep, blinks(t, H * 17));
    A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: !sleep && wag > 0.8 ? 0.2 : 0 });
  }

  openMouth(P, k) {
    if (k <= 0.001) return;
    for (const m of P.morphs) { const i = m.morphTargetDictionary.jawOpen; if (i != null) m.morphTargetInfluences[i] = max(m.morphTargetInfluences[i], k); }
  }

  poseDeer(t, S) {
    const { frost, lyng } = this.deer;
    const place = (d, x, ahead) => {
      const q = S.flying || t < 18.9 || t > 121.9 ? sleighAt(t + (S.flying ? 0.12 : 0)) : S;
      d.group.visible = S.visible;
      d.group.position.copy(sleighLocal(q, x, 0, ahead)); d.group.rotation.set(q.pitch, q.heading, 0, 'YXZ');
    };
    place(frost, 0.45, 2.45); place(lyng, -0.5, 2.5);
    const crouch = hit(t, 121.95, 0.5) * 0.09 + hit(t, 70.45, 0.55) * 0.09;
    const W = walkAt(t); const gait = (d) => (W ? { cycles: W.dist / (0.72 * d.scale), stride: 0.72, k: W.k } : null);
    const paw = (c) => (t < c && t > c - 0.34 ? sin(PI * (t - (c - 0.34)) / 0.34) : 0);
    const pawK = [...CLICK1, ...CLICK3].reduce((v, c) => max(v, paw(c)), 0);
    const skid = max(pulse(t, 17.2, 17.7, 0.2), pulse(t, 28.0, 29.3, 0.2));
    const up = pulse(t, 31.2, 33.4, 0.5) + pulse(t, 113.2, 121.4, 0.5);
    const flying = S.flying;
    const paws = hit(t, 31.15, 0.6);
    const alert = max(pulse(t, 31.1, 33.4, 0.4), pulse(t, 81.4, 91, 0.5), pulse(t, 113.2, 121.4, 0.5), pulse(t, 8.2, 12, 0.4));
    const rest = 0;
    frost.pose({ walk: gait(frost), t, phase: 0.3, flying, crouch, brace: skid, neck: rest * 0.3 - up * 0.18 + pulse(t, 19.5, 21.2) * 0.18 + pulse(t, 102.2, 104.2) * 0.2, turn: pulse(t, 88, 104, 1.2) * -0.35 + pulse(t, 33.6, 36, 0.8) * 0.5, paw: pawK || paws ? { name: 'FL', k: max(pawK, paws) } : null, jaw: 0, ear: alert * 0.8, roll: 0, headPitch: hit(t, 120.6, 0.7) * 0.3, wag: pulse(t, 102.4, 105, 0.3) });
    // Lyng: lifts her head to Mia in the silence, sniffs, takes the carrot, chews, is stroked
    const toRail = pulse(t, 81.4, 101.5, 1.3);
    const reach = track([[81.4, 0], [84.6, 0], [86.4, 0.55], [90.2, 0.55], [91.08, 0.78], [92.0, 0.45], [99.4, 0.3], [101, 0]])(t);
    const chew = t > 91.1 && t < 99 ? abs(sin(t * 7.5)) * 0.16 * (1 - ramp(t, 96.5, 99)) : 0;
    const sniff = pulse(t, 85, 90.6, 0.4) * max(0, sin(t * 9)) * 0.03;
    lyng.pose({ walk: gait(lyng), t, phase: 2.1, flying, crouch, brace: skid, neck: rest * 0.45 * (1 - ramp(t, 81.4, 82.6)) + reach * 1.22 - up * 0.2 + sniff, turn: toRail * -1.6, headPitch: reach * 0.42 + hit(t, 94.3, 0.6) * 0.22 + hit(t, 95.1, 0.6) * 0.22, jaw: chew + pulse(t, 90.7, 91.12, 0.2) * 0.3, paw: paws ? { name: 'FR', k: paws } : null, roll: pulse(t, 81.6, 83.4, 0.5) * 0.26 + pulse(t, 85.8, 87.4, 0.5) * -0.24, ear: alert - pulse(t, 96.5, 100, 0.6) * 0.7, lids: pulse(t, 96.8, 99.6, 0.5) * 0.55, wag: pulse(t, 91.4, 96, 0.4) });
    frost.group.updateMatrixWorld(true); lyng.group.updateMatrixWorld(true);
  }

  props(t, S, cam) {
    const A = this.actors; const set = this.set;
    const mid = (P) => P.pos('LeftHand').lerp(P.pos('RightHand'), 0.5);
    const palm = (P, side) => P.pos(`${side}Hand`).lerp(P.pos(`${side}HandIndex1`), 0.9);
    // harness: traces from the sleigh to the collars, reins to Santa's hands
    const link = (m, a, b) => { m.visible = S.visible; m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
        [['frost', 0.5, 'Left'], ['lyng', -0.5, 'Right']].forEach(([n, x, side], i) => {
      const d = this.deer[n];
      const collar = d.neck.localToWorld(V(x > 0 ? 0.13 : -0.13, -0.02, 0.04));
      link(set.lines[i], sleighLocal(S, x * 0.9, 0.5, 0.95), collar);
      const hold = sleighLocal(S, x * 0.5, 1.05, 0.92);
      link(set.lines[2 + i], hold, d.head.localToWorld(V(x > 0 ? 0.06 : -0.06, -0.06, 0.18)));
    });
    // armful of logs
    set.armful.visible = t < 7.1;
    if (t < 7.1) { set.armful.position.copy(mid(A.aksel)).add(V(0, -0.02, 0)); set.armful.rotation.y = A.aksel.holder.rotation.y; }
    // the sack, full of presents, goes where he goes
    const sack = set.sack; sack.rotation.set(0, 0, 0); sack.scale.setScalar(0.9);
    const carried = () => palm(A.santa, 'Left').add(V(0, -0.55, 0));
    const BYTREE = V(3.0, 0, -0.2); const BYTEAM = V(4.6, 0, 9.15);
    sack.visible = S.visible;
    const go = (a, b, t0, t1) => sack.position.copy(a).lerp(b, ramp(t, t0, t1));
    if (t < 30.6) sack.position.copy(sleighLocal(S, -0.3, 0.38, -0.05));
    else if (t < 31.4) go(sleighLocal(S, -0.3, 0.38, -0.05), carried(), 30.6, 31.4);
    else if (t < 37.0) sack.position.copy(carried());
    else if (t < 37.8) go(carried(), V(2.3, T + 0.65, -2.6), 37.0, 37.8);
    else if (t < 38.4) sack.position.set(2.3, lerp(T + 0.65, 2.4, ramp(t, 37.8, 38.4)), -2.6);
    else if (t < 40.6) sack.visible = false;
    else if (t < 41.9) sack.position.set(2.85, 0.12, -2.3);
    else if (t < 42.4) go(V(2.85, 0.12, -2.3), carried(), 41.9, 42.4);
    else if (t < 43.9) sack.position.copy(carried());
    else if (t < 44.5) go(carried(), BYTREE, 43.9, 44.5);
    else if (t < 69.8) sack.position.copy(BYTREE);
    else if (t < 70.4) go(BYTREE, carried(), 69.8, 70.4);
    else if (t < 83.2) sack.position.copy(carried());
    else if (t < 83.8) go(carried(), BYTEAM, 83.2, 83.8);
    else if (t < 95.6) sack.position.copy(BYTEAM);
    else if (t < 96.1) go(BYTEAM, carried(), 95.6, 96.1);
    else if (t < 98.6) sack.position.copy(carried());
    else if (t < 99.2) go(carried(), SACK_AT, 98.6, 99.2);
    else if (t < 114.9) sack.position.copy(SACK_AT);
    else if (t < 115.4) go(SACK_AT, carried(), 114.9, 115.4);
    else if (t < 116.6) sack.position.copy(carried());
    else if (t < 117.2) go(carried(), sleighLocal(S, 0.18, 0.4, -0.05), 116.6, 117.2);
    else sack.position.copy(sleighLocal(S, 0.18, 0.4, -0.05));
    sack.position.y = max(sack.position.y, t > 42 && t < 117 ? 0 : sack.position.y);
    sack.updateMatrixWorld(true);
    // the four presents: in the sack, lifted by Santa, taken by their owner, later under the tree
    const UNDER = [[3.0, 0, -0.75], [3.28, 0, -0.55], [3.75, 0.0, -0.42], [3.15, 0.2, -0.9]];
    GIFTS.forEach((g, i) => {
      const box = set.presents[i]; const P = A[g.who]; box.visible = true;
      const slot = sack.localToWorld(V(...g.slot));
      const santaMid = () => mid(A.santa).add(V(0.04, 0.0, 0));
      const own = () => (g.who === 'mormor' ? palm(P, 'Left').add(V(0, 0.07, 0)) : mid(P).add(V(0, 0.0, 0)));
      let yaw = 0.25 + i * 0.7;
      if (t < g.b + 0.05) { box.position.copy(slot); box.visible = sack.visible; }
      else if (t < g.b + 0.65) box.position.copy(slot).lerp(santaMid(), ramp(t, g.b + 0.05, g.b + 0.65));
      else if (t < g.b + 1.4) { box.position.copy(santaMid()); yaw = 0; }
      else if (t < g.b + 1.85) { box.position.copy(santaMid()).lerp(own(), ramp(t, g.b + 1.4, g.b + 1.85)); yaw = 0; }
      else if (t < 145.36) { box.position.copy(own()); yaw = P.holder.rotation.y; }
      else { box.position.set(...UNDER[i]); yaw = 0.3 * i; }
      box.rotation.set(0, yaw, 0);
      if (g.who === 'aksel') { const bell = set.bell; bell.visible = box.visible; bell.scale.setScalar(1.15); bell.position.copy(box.position).add(V(0, 0.12, 0)); bell.rotation.set(0, 0, CLICK4.reduce((v, c) => v + hit(t, c, 0.35) * 0.7 * sin((t - c) * 34), 0)); }
    });
    set.gifts.visible = false;
    // carved reindeer
    const toy = set.toyDeer; toy.rotation.set(0, 0, 0); toy.scale.setScalar(1.75); toy.visible = t >= 53.6;
    const onTable = V(0.25, 0.748, -0.25); const sill = V(0.62, 0.57, 3.02);
    const miaHold = () => mid(A.mia).add(V(0, -0.06, 0));
    if (t < 59.0) { toy.position.copy(palm(A.santa, 'Right')).add(V(0, -0.02, 0)); toy.rotation.y = A.santa.holder.rotation.y + 1.2; }
    else if (t < 59.4) { toy.position.copy(palm(A.santa, 'Right')).lerp(miaHold(), ramp(t, 59.0, 59.4)); toy.rotation.y = A.mia.holder.rotation.y + 0.5; }
    else if (t < 63.9) { toy.position.copy(miaHold()); toy.rotation.y = A.mia.holder.rotation.y + 1.3; }
    else if (t < 64.3) { toy.position.copy(miaHold()).lerp(onTable, ramp(t, 63.9, 64.3)); toy.rotation.y = 0.5; }
    else if (t < 158.7) { toy.position.copy(onTable); toy.rotation.y = 0.5; }
    else if (t < 159.3) { toy.position.copy(onTable).lerp(miaHold(), ramp(t, 158.7, 159.3)); toy.rotation.y = 0.5; }
    else if (t < 163.8) { toy.position.copy(miaHold()); toy.rotation.y = A.mia.holder.rotation.y + 1.3; }
    else { toy.position.copy(miaHold()).lerp(sill, ramp(t, 163.8, 164.4)); toy.rotation.y = 0.35; }
    // carrot
    const carrot = set.carrot; carrot.visible = t < 93.6; carrot.scale.setScalar(1.35);
    const onT = V(0.45, 0.765, -0.32);
    if (t < 64.35) { carrot.position.copy(onT); carrot.rotation.set(0, 1.9, 0); }
    else if (t < 91.08) {
      carrot.position.copy(palm(A.mia, 'Right'));
      const q = ramp(t, 83.3, 84.4);
      carrot.rotation.set(lerp(-1.35, 0, q), lerp(A.mia.holder.rotation.y, 0.12, q), 0, 'YXZ');
    } else {
      const mouth = this.deer.lyng.mouthPoint();
      carrot.position.copy(palm(A.mia, 'Right')).lerp(mouth, ramp(t, 91.0, 91.35));
      carrot.rotation.set(0.2, 0.12, 0); carrot.scale.setScalar(max(0.001, (1 - ramp(t, 91.8, 93.5)) * 1.35));
    }
    // storm lantern
    const lan = set.lantern; lan.rotation.set(0, 0, 0); lan.scale.setScalar(1.2);
    const hook = V(-1.2, 0.96, 3.0); const inHand = () => palm(A.mormor, 'Right').add(V(0, -0.15, 0));
    if (t < 71.4) lan.position.copy(hook); else if (t < 71.7) lan.position.copy(hook).lerp(inHand(), ramp(t, 71.4, 71.7)); else if (t < 154.8) { lan.position.copy(inHand()); lan.rotation.z = sin(t * 5.2) * 0.05; } else if (t < 155.2) lan.position.copy(inHand()).lerp(hook, ramp(t, 154.8, 155.2)); else lan.position.copy(hook);
    set.lights.hand.position.copy(lan.position);
    set.lights.window.intensity = max(pulse(t, -1, 8.2, 0.05), pulse(t, 25.4, 27.46, 0.02), pulse(t, 164.5, 200, 0.02)) * 1.5;
    set.lights.door.intensity = max(pulse(t, 66.4, 78, 0.5), pulse(t, 145.36, 152, 0.3)) * 1.1;

    // ---------------- snow, puffs, doors
    const puffs = [];
    const burst = (at, p, n, speed, life, size, up = 0.35) => {
      const u = (t - at) / life; if (u <= 0 || u >= 1) return;
      for (let i = 0; i < n; i++) { const a = i * 2.4 + at; const rr = speed * u * (0.4 + (i % 5) / 6); puffs.push({ p: V(p[0] + cos(a) * rr, p[1] + up * u * (1 - 0.7 * u) + 0.03 * sin(i * 5), p[2] + sin(a) * rr), k: (1 - u) * 0.55, s: size * (0.6 + u) }); }
    };
    for (const [a, p] of [[17.62, [0.5, T + 0.05, -0.7]], [18.0, [0.1, T + 0.05, -1.1]], [18.45, [-0.4, T + 0.05, -1.5]], [76.3, [1.75, 0.05, 15.6]], [76.5, [1.75, 0.05, 15.2]]]) burst(a, p, 10, 0.9, 1.0, 0.32);
    burst(33.4, [-0.67, T + 0.05, -0.24], 9, 0.45, 0.8, 0.22, 0.2); burst(40.55, [2.3, T + 1.15, -2.6], 6, 0.35, 0.8, 0.2, 0.4); burst(41.4, [2.3, 0.2, -2.45], 8, 0.5, 0.9, 0.18, 0.15);
    burst(25.9, [2.3, 0.3, -2.55], 14, 0.5, 1.5, 0.2, 0.25); burst(26.15, [2.3, 0.7, -2.62], 8, 0.25, 1.2, 0.14, -0.4);
    burst(122.35, [1.75, 0.1, 9.4], 12, 1.0, 1.2, 0.35); burst(70.9, [-0.6, T + 0.1, -1.6], 10, 0.9, 1.0, 0.3);
    // breath from the reindeer, and the lantern's trail as the sleigh leaves
    if (S.visible && !S.flying && t > 19) for (const [d, ph] of [[this.deer.frost, 0], [this.deer.lyng, 1.4]]) { const u = ((t + ph) % 3.1) / 1.1; if (u < 1) { const m = d.mouthPoint(); const f = V(0, 0, 1).applyEuler(d.group.rotation); puffs.push({ p: m.addScaledVector(f, 0.08 + u * 0.22), k: (1 - u) * 0.28, s: 0.1 + u * 0.18 }); } }
    if (S.flying && S.visible) for (let i = 1; i <= 7; i++) puffs.push({ p: sleighLocal(sleighAt(t - i * 0.1), 0.1 * sin(i * 2.4 + t * 6), 0.2, -1.3), k: (1 - i / 8) * 0.5, s: 0.14 });
    if (t >= 7.4 && t < 12 && cam.distanceTo(S.p) > 25) puffs.push({ p: sleighLocal(S, 0, 1.2, 1), k: 1 - ramp(t, 9, 12), s: 1.6 });
    if (t >= 139.5) puffs.push({ p: V(-50, 15, 68), k: pulse(t, 139.5, 141.4, 0.3), s: 1.6 }, { p: V(40, -0.3, 40), k: pulse(t, 165.5, 170.5, 1.2) * 0.9, s: 1.3 });
    const inRoom = cam.x > -2.4 && cam.x < 4.3 && cam.z > -3 && cam.z < 3.15 && cam.y < 2.4;
    set.lights.fill.intensity = inRoom ? 0.35 : 0;
    if (inRoom) set.lights.fill.position.copy(cam).add(V(0, -0.25, 0));
    set.update(t, {
      bulbs: track([[0, 0.9], [25.2, 0.9], [25.4, 0.5], [43.2, 0.5], [44.9, 1.15], [62, 1.0], [170, 1.0]])(t),
      eye: cam, puffs: puffs.slice(0, 48),
      snow: track([[0, 0.55], [27, 0.55], [29, 0.4], [62, 0.35], [70, 0.5], [140, 0.45], [150, 0.2], [162, 0.35]])(t),
      aurora: track([[0, 0.05], [78, 0.08], [83, 0.2], [127, 0.34], [138, 0.34], [150, 0.14], [170, 0.14]])(t),
      tracks: ramp(t, 17.55, 18.8) * 1.01 - 0.005,
      door: max(ramp(t, 68.6, 69.5) * (1 - ramp(t, 75.7, 76.5)), ramp(t, 148.5, 149.2) * (1 - ramp(t, 153.2, 154.1))),
      yard: t < 76.3 ? 99 : t < 81 ? sleighAt(t).p.z + 0.2 : 10.6,
    });
  }
}
