// Episode 45 v3 "Storybook Hill": version 2's story told closer and brighter, a pure function of song time.
// Opt-in: shots with setting.toy (camera.toy). Versions 1 and 2 (Roof45*.js, Hill45*.js) are untouched.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { faceWeights, mouthTrack } from './Roof45Rig.js';
import { buildToy45 } from './Toy45Set.js';
import { TOP } from './Hill45Set.js';
import { Deer } from './Toy45Deer.js';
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
const ARRIVE = path([[6.0, [70, 22, 60]], [8.2, [26, 17, 52]], [12.7, [12, 10, 26]], [15.5, [6, 6.8, 8]], [17.6, [0.3, T, -0.9]], [18.8, [-0.6, T, -2.1]]]);
const LEAVE = path([[121.9, [-0.6, T, -2.1]], [122.5, [-1.9, T + 0.15, -2.0]], [123.6, [-5.0, 5.3, -0.4]], [125.0, [-6.2, 7.2, 7]], [127.98, [4, 8, 20]], [130.2, [10, 7.8, 16]], [132.34, [3.5, 6.6, 11.5]], [134.8, [-6, 6.8, 11]], [137.2, [-20, 9, 24]], [139.5, [-42, 13, 55]], [142, [-75, 20, 110]]]);
export function sleighAt(t) {
  const fly = (fn) => { const p = fn(t); const a = fn(t - 0.12); const b = fn(t + 0.12); const d = b.sub(a); return [p, atan2(d.x, d.z), -atan2(d.y, max(0.01, hypot(d.x, d.z))), hypot(d.x, d.z)]; };
  let p; let heading = -90 * D2R; let pitch = 0; let flying = false; const visible = t >= 6.0 && t < 141.5;
  if (t < 18.8) {
    const [q, h, pi] = fly(ARRIVE); p = q; const settle = ramp(t, 16.6, 18.7);
    heading = h + atan2(sin(-PI / 2 - h), cos(-PI / 2 - h)) * settle; pitch = pi * 0.4 * (1 - settle); flying = t < 17.55;
  } else if (t < 121.9) p = V(-0.6, T, -2.1);
  else {
    const [q, h, pi] = fly(LEAVE); p = q; const start = ramp(t, 122.0, 123.6);
    heading = -PI / 2 + atan2(sin(h + PI / 2), cos(h + PI / 2)) * start; pitch = pi * 0.45 * start; flying = t > 122.2;
  }
  return { p, heading, pitch, flying, visible };
}
export const sleighLocal = (S, x, y, z) => V(x, y, z).applyEuler(new THREE.Euler(S.pitch, S.heading, 0, 'YXZ')).add(S.p);

// ------------------------------------------------------------------ the journeys: every change of place is walked
const SANTA = new Journey([0.55, T, -0.9], [
  { a: 33.75, b: 36.3, jump: [0.1, T, -0.8], pts: [[1.5, T, -0.9], [2.3, T, -1.28]] },
  { a: 41.5, b: 42.6, jump: [2.3, 0.12, -2.68], pts: [[2.3, 0.1, -2.35], [2.3, 0, -1.85]] },
  { a: 43.1, b: 44.4, pts: [[2.72, 0, -0.8]] },
  { a: 49.44, b: 52.4, pts: [[2.25, 0, 0.1], [1.36, 0, 0.6]] },
  { a: 73.2, b: 75.4, jump: [-0.8, 0, 1.85], pts: [[-1.85, 0, 2.55], [-1.85, 0, 3.5]] },
  { a: 75.4, b: 77.98, pts: [[-1.85, 0, 4.25], [-3.5, 0, 4.3]] },
  { a: 78.0, b: 80.9, jump: [-4.3, T, -4.7], pts: [[-2.8, T, -4.45], [-1.6, T, -4.1]] },
  { a: 104.2, b: 105.0, pts: [[-2.12, T, -3.96]] },
  { a: 108.4, b: 112.0, pts: [[-0.4, T, -4.25], [1.2, T, -4.15]] },
  { a: 112.75, b: 113.9, pts: [[1.2, T, -2.8]] },
  { a: 115.0, b: 117.35, pts: [[0.2, T, -1.3], [-0.55, T, -1.02]] },
], [[0, 0], [33.0, 45], [35.9, 90, 0.5], [41.0, 0, 0.01], [44.2, 20, 0.8], [45.0, -50, 1.1], [52.0, -62], [67.8, -60], [71.4, -35], [75.4, -90], [77.99, 90, 0.01], [80.6, 0, 0.9], [104.0, -75], [108.1, 90], [111.6, 0, 0.5], [113.8, 180, 0.7], [114.7, -120, 0.5], [117.0, 180, 0.6]]);
const MORMOR = new Journey([0.25, 0, 2.25], [
  { a: 45.4, b: 46.2, pts: [[0.12, 0, 2.2]] },
  { a: 69.8, b: 71.2, pts: [[-0.55, 0, 2.2], [-1.18, 0, 2.62]] },
  { a: 72.0, b: 74.4, pts: [[-1.85, 0, 2.75], [-1.85, 0, 3.75]] },
  { a: 74.4, b: 77.98, pts: [[-2.8, 0, 4.2], [-4.7, 0, 4.15]] },
  { a: 78.0, b: 82.0, jump: [-6.0, T, -4.8], pts: [[-4.45, T, -4.15]] },
  { a: 141.8, b: 145.3, pts: [[-5.9, T, -4.35]] },
  { a: 145.36, b: 152.6, jump: [-5.7, 0, 3.9], pts: [[-2.6, 0, 4.15], [-1.85, 0, 3.8]] },
  { a: 152.6, b: 154.1, pts: [[-1.85, 0, 2.8], [-1.2, 0, 2.6]] },
  { a: 155.4, b: 158.4, pts: [[-0.95, 0, 1.85]] },
  { a: 163.0, b: 165.0, pts: [[0.18, 0, 2.22]] },
], [[0, 0], [25.8, 150, 1.9], [44.9, 150, 1.3], [53, 160], [69.4, -50], [70.9, 0, 0.6], [77.99, 90, 0.01], [81.8, 0], [141.0, -90], [145.35, 90, 0.01], [152.4, 180], [153.9, 0], [158.2, 5]]);
const AKSEL = new Journey([5.3, 0, 3.4], [
  { a: 0.2, b: 6.5, pts: [[3.6, 0, 4.2], [1.7, 0, 4.22]] },
  { a: 22.0, b: 22.1, jump: [0.97, 0, 2.2], pts: [[0.98, 0, 2.2]] },
  { a: 45.3, b: 46.0, pts: [[1.15, 0, 2.15]] },
  { a: 66.6, b: 68.5, pts: [[0.7, 0, 1.45], [-0.4, 0, 1.75], [-0.98, 0, 2.45]] },
  { a: 69.6, b: 71.0, pts: [[-1.85, 0, 2.55], [-1.85, 0, 3.75]] },
  { a: 71.0, b: 76.6, pts: [[-2.9, 0, 4.3], [-5.2, 0, 3.6], [-5.5, 0, 0.8]] },
  { a: 78.0, b: 81.0, jump: [-5.3, T, -4.6], pts: [[-3.4, T, -4.3], [-2.75, T, -3.76]] },
  { a: 141.5, b: 145.0, pts: [[-3.9, T, -5.0], [-7.1, T, -5.2]] },
  { a: 145.36, b: 148.3, jump: [-3.9, 0, 4.05], pts: [[-2.9, 0, 4.05], [-1.55, 0, 3.65]] },
  { a: 149.2, b: 151.0, pts: [[-1.85, 0, 2.6], [-0.9, 0, 2.1]] },
  { a: 154.0, b: 156.5, pts: [[0.5, 0, 1.55], [1.95, 0, 1.5]] },
  { a: 163.2, b: 164.8, pts: [[1.02, 0, 2.2]] },
], [[0, -90], [6.4, 180, 0.8], [21.9, 0], [25.7, 155, 1.8], [44.8, 160, 1.0], [66.4, -90], [68.3, -80], [77.99, 90, 0.01], [80.8, 0], [97, 25], [99.8, 0], [105.2, 65], [108.5, 70], [112, 90], [121.4, 55], [128, 30], [137, 15], [141.2, -90], [145.35, 90, 0.01], [148.2, 195], [149.2, 180], [151, 90], [156.3, 0]]);
const MIA = new Journey([0.6, 0, 2.66], [
  { a: 45.35, b: 46.3, pts: [[0.42, 0, 2.48]] },
  { a: 52.0, b: 55.8, pts: [[0.68, 0, 2.0], [0.6, 0, 1.5], [0.62, 0, 0.98]] },
  { a: 62.7, b: 64.1, pts: [[0.5, 0, 0.45], [0.46, 0, -0.04]] },
  { a: 66.8, b: 68.6, pts: [[0.15, 0, 0.9]] },
  { a: 69.2, b: 70.78, pts: [[-1.0, 0, 1.55]] },
  { a: 70.8, b: 73.0, jump: [-1.85, 0, 2.75], pts: [[-1.85, 0, 3.75]] },
  { a: 73.0, b: 77.98, pts: [[-2.7, 0, 4.25], [-5.1, 0, 3.2], [-5.4, 0, 2.2]] },
  { a: 78.0, b: 80.5, jump: [-5.0, T, -4.15], pts: [[-3.65, T, -3.63]] },
  { a: 142.2, b: 144.4, pts: [[-4.6, T, -4.1], [-5.0, T, -4.9]] },
  { a: 145.36, b: 150.4, jump: [-4.8, 0, 4.2], pts: [[-2.6, 0, 4.1], [-1.85, 0, 3.8]] },
  { a: 150.4, b: 153.0, pts: [[-1.85, 0, 2.7], [-1.35, 0, 1.55]] },
  { a: 154.2, b: 157.9, pts: [[-0.4, 0, 1.3], [0.42, 0, 0.0]] },
  { a: 159.9, b: 163.4, pts: [[0.55, 0, 1.2], [0.6, 0, 2.68]] },
], [[0, 0], [25.65, 150, 1.7], [44.6, 180, 1.2], [53, 165], [55.6, 150], [58.6, 140], [62.5, 180], [64.3, 130, 0.8], [66.5, -140], [69.4, -120], [77.99, 90, 0.01], [80.3, 0, 0.7], [141.3, -80], [144.3, 40, 0.8], [145.35, 90, 0.01], [152.8, 130], [157.7, 180, 0.6], [159.7, 0, 0.8]]);

// ------------------------------------------------------------------ hand keys: [t, spec, dur]; spec null = relaxed, [x,y,z] own frame (fractions of height), fn(actor,t) world
const hands = (keys) => (A, t, relaxed) => {
  const at = (spec) => (spec == null ? relaxed : typeof spec === 'function' ? spec(A, t) : A.local(spec[0] * A.height / A.holder.scale.x * A.k, spec[1] * A.height / A.holder.scale.x * A.k, spec[2] * A.height / A.holder.scale.x * A.k));
  let cur = null; let prev = null;
  for (const [k, spec, dur = 0.6] of keys) { if (t < k) break; prev = cur; cur = [spec, k, dur]; }
  if (!cur) return relaxed.clone();
  const to = at(cur[0]).clone(); const w = ramp(t, cur[1], cur[1] + cur[2]);
  return w >= 1 ? to : at(prev ? prev[0] : null).clone().lerp(to, w);
};
const world = (x, y, z) => () => V(x, y, z);
/** a point in front of the body given as fractions of height, converted to the actor frame */
const frac = (x, y, z) => (A) => { const h = A.height / A.k; return A.local(x * h, y * h, z * h); };

const WAVE = (s, y) => (A, t) => frac(s * (0.25 + 0.07 * sin(t * 6.6)), y, 0.11)(A);
const S_SEATRAIL = (side) => (A, t) => sleighLocal(sleighAt(t), side * 0.2, 1.03, -0.28);
const SANTA_L = hands([
  [6, S_SEATRAIL(1), 0.1], [21.3, world(2.3, T + 1.35, -2.6), 0.7], [24.1, frac(0.02, 0.62, 0.13), 0.5], [25.3, S_SEATRAIL(1), 0.7], [30.4, frac(0.1, 0.55, 0.22), 0.7], [33.0, frac(0.3, 0.66, 0.06), 0.3], [33.55, frac(0.16, 0.62, 0.14), 0.4], [36.4, world(2.62, 4.76, -2.2), 0.5], [37.3, frac(0.08, 0.6, 0.28), 0.4], [38.0, world(2.7, 4.77, -2.2), 0.4], [40.5, null, 0.4],
  [41.9, frac(0.2, 0.42, 0.12), 0.5], [44.6, null, 0.6], [45.1, frac(0.06, 0.55, 0.14), 0.6], [49.2, null, 0.7], [52.8, frac(0.1, 0.32, 0.16), 0.9], [53.9, frac(0.08, 0.38, 0.17), 0.5], [66.0, frac(0.1, 0.32, 0.17), 0.4], [68.0, null, 0.8],
  [87.6, frac(0.05, 0.84, 0.13), 0.6], [89.2, frac(0.09, 0.6, 0.11), 0.8], [104.2, frac(0.05, 0.575, 0.13), 0.5], [105.3, frac(0.08, 0.52, 0.28), 0.6], [106.6, null, 0.7],
  [112.0, world(1.55, T + 0.82, -3.55), 0.5], [112.9, null, 0.5], [114.0, world(1.5, T + 0.88, -3.45), 0.4], [114.8, null, 0.6], [117.35, world(-0.95, T + 0.96, -1.5), 0.5], [120.4, S_SEATRAIL(1), 0.7],
]);
const SANTA_R = hands([
  [6, S_SEATRAIL(-1), 0.1], [8.0, frac(-0.13, 0.76, 0.2), 0.8], [11.6, S_SEATRAIL(-1), 0.7], [13.2, frac(-0.22, 0.92, 0.1), 0.7], [16.4, S_SEATRAIL(-1), 0.7], [19.4, frac(-0.2, 0.52, 0.25), 0.5], [21.0, null, 0.6],
  [26.4, S_SEATRAIL(-1), 0.8], [32.1, S_SEATRAIL(-1), 0.2], [32.7, frac(-0.3, 0.68, 0.05), 0.35], [34.4, null, 0.6], [36.5, world(1.98, 4.76, -2.2), 0.5], [37.9, world(1.9, 4.77, -2.2), 0.3], [40.5, null, 0.4],
  [45.1, frac(-0.08, 0.58, 0.13), 0.6], [47.9, frac(-0.18, 0.66, 0.2), 0.7], [49.3, null, 0.7],
  // the carved reindeer: up, three taps on his knee, down into Mia's hands
  [53.6, frac(-0.09, 0.42, 0.12), 0.6], [54.28, frac(-0.12, 0.8, 0.18), 0.6], [55.6, (A) => A.local(-0.14 / A.k, 0.6 / A.k, 0.3 / A.k), 0.8], [58.2, (A) => A.local(-0.05 / A.k, 0.62 / A.k, 0.62 / A.k), 0.7], [59.7, frac(-0.12, 0.5, 0.2), 0.5], [59.9, frac(-0.1, 0.86, 0.16), 0.5], [60.9, frac(-0.07, 0.56, 0.12), 0.5], [62.4, null, 0.8],
  [104.2, frac(-0.0, 0.575, 0.13), 0.5], [105.2, (A) => V(-2.4, T + 0.98, -3.86), 0.6], [106.5, null, 0.8], [120.4, S_SEATRAIL(-1), 0.7], [123.6, frac(-0.3, 0.88, 0.08), 0.8], [126.6, S_SEATRAIL(-1), 0.8], [128.2, WAVE(-1, 0.88), 0.9], [135.8, S_SEATRAIL(-1), 0.9],
]);
const GM_HEART = frac(-0.03, 0.68, 0.11);
const MOR_L = hands([[0, frac(0.04, 0.55, 0.12), 0.1], [23.0, world(0.52, 0.83, 2.68), 0.8], [25.2, frac(0.04, 0.55, 0.12), 0.8], [45.3, GM_HEART, 0.7], [49.5, frac(0.04, 0.55, 0.12), 0.9], [69.5, null, 0.8], [132.4, WAVE(1, 0.84), 0.8], [137.0, null, 0.8], [158.6, frac(0.04, 0.55, 0.12), 0.8], [165.2, (A, t) => V(0.5, 0.84, 2.66), 0.9]].concat([]).sort((a, b) => a[0] - b[0]));
const MOR_R = hands([[0, frac(-0.04, 0.55, 0.12), 0.1], [69.5, null, 0.8], [71.1, world(-1.2, 1.46, 3.02), 0.5], [71.6, frac(-0.12, 0.55, 0.2), 0.8], [82.0, frac(-0.15, 0.72, 0.2), 1.0], [94, frac(-0.12, 0.55, 0.2), 1.2], [121.8, frac(-0.18, 0.92, 0.14), 1.0], [126.5, frac(-0.12, 0.55, 0.2), 1.2], [141.0, frac(-0.16, 0.78, 0.2), 0.7], [142.6, frac(-0.12, 0.55, 0.2), 0.9],
  [154.1, world(-1.2, 1.46, 3.02), 0.7], [155.1, frac(-0.04, 0.55, 0.12), 0.7]]);
const POCKET = (s) => frac(s * 0.09, 0.5, 0.045);
const ARMLOAD = (s) => frac(s * 0.08, 0.64, 0.17);
const AK_L = hands([[0, ARMLOAD(1), 0.1], [6.5, frac(0.07, 0.4, 0.22), 0.5], [7.6, null, 0.5], [24, POCKET(1), 0.6], [45.2, null, 0.7], [68.55, world(-1.45, 1.02, 3.08), 0.3], [69.15, world(-1.7, 1.02, 2.4), 0.4], [69.7, null, 0.5], [87.6, frac(0.075, 0.33, 0.13), 0.8], [95.0, null, 0.7],
  [96.4, (A) => V(-3.55, T + 1.02, -3.5), 0.7], [99.4, null, 0.8], [105.5, (A) => V(-2.43, T + 0.98, -3.84), 0.5], [106.5, frac(0.025, 0.66, 0.14), 0.6], [112, frac(0.03, 0.66, 0.14), 0.5], [141.3, null, 0.8], [148.35, world(-1.45, 1.02, 3.28), 0.35], [149.4, null, 0.5], [159, frac(0.025, 0.58, 0.14), 0.8]]);
const AK_R = hands([[0, ARMLOAD(-1), 0.1], [6.5, frac(-0.07, 0.4, 0.22), 0.5], [7.6, null, 0.5], [24, POCKET(-1), 0.6], [45.2, null, 0.7], [63.8, frac(-0.18, 0.58, 0.1), 0.35], [64.7, null, 0.6], [87.6, frac(-0.075, 0.33, 0.13), 0.8], [95.0, null, 0.7],
  [105.5, (A) => V(-2.37, T + 0.98, -3.9), 0.5], [106.5, frac(-0.025, 0.66, 0.14), 0.6], [137.4, frac(-0.16, 0.82, 0.18), 0.8], [141.3, frac(-0.03, 0.62, 0.14), 0.8], [159, frac(-0.025, 0.58, 0.14), 0.8]]);
const SILL = (s) => world(0.6 + s * 0.1, 0.58, 2.99);
const CARRY = (s) => frac(s * 0.045, 0.6, 0.17);
const CLAP = (s) => (A, t) => frac(s * (0.022 + 0.06 * (1 - bump(t, [91.89, 92.71, 93.52], 0.2, 0.2))), 0.6, 0.18)(A);
const CARROT_AT_RAIL = V(-3.62, T + 0.62, -3.36);
const MIA_L = hands([[0, world(0.76, 0.58, 2.98), 0.1], [7.4, world(0.76, 0.98, 3.06), 0.4], [8.6, world(0.76, 0.58, 2.98), 0.8], [25.6, null, 0.7], [55.9, frac(0.07, 0.55, 0.19), 0.4], [58.9, CARRY(1), 0.5], [63.8, world(0.3, 0.76, -0.24), 0.4], [64.5, null, 0.5],
  [91.9, CLAP(1), 0.4], [94.2, null, 0.7], [121.8, WAVE(1, 0.76), 0.7], [126, null, 0.9], [132.5, WAVE(1, 0.76), 0.7], [137.0, null, 0.8], [158.3, world(0.3, 0.78, -0.25), 0.5], [159.2, CARRY(1), 0.6], [163.6, SILL(1), 0.5], [164.5, null, 0.6], [165.7, WAVE(1, 0.74), 0.6], [168.6, null, 0.8]]);
const MIA_R = hands([[0, world(0.42, 0.58, 2.98), 0.1], [8.9, world(0.44, 0.58, 2.98), 0.5], [25.6, null, 0.4], [26.05, world(2.3, 0.7, -2.4), 0.45], [27.3, null, 0.6],
  [55.9, (A, t) => { const k = bump(t, CLICK2.map((c) => c + 0.15), 0.16, 0.16); return frac(-0.02, 0.55 + 0.05 * (1 - k), 0.2)(A); }, 0.4], [58.9, CARRY(-1), 0.5], [63.9, world(0.45, 0.8, -0.28), 0.35], [64.5, frac(-0.07, 0.58, 0.19), 0.7], [65.5, frac(-0.1, 0.76, 0.2), 0.6], [66.8, frac(-0.07, 0.56, 0.17), 0.7],
  [83.3, () => CARROT_AT_RAIL, 1.1], [91.3, frac(-0.08, 0.5, 0.15), 0.6], [91.9, CLAP(-1), 0.4], [94.2, null, 0.7], [121.8, frac(-0.16, 0.72, 0.12), 0.7], [126, null, 0.9], [158.3, world(0.2, 0.78, -0.25), 0.5], [159.2, CARRY(-1), 0.6], [163.6, SILL(-1), 0.5], [164.5, null, 0.6]]);

// what each one looks at: 'cam', a person, 'lyng', 'frost', 'sleigh' or a point
const LOOK = {
  santa: [[0, 'cam'], [19.5, 'frost'], [21.3, [2.3, T + 1.2, -2.6]], [23.2, 'cam'], [27.5, [-0.4, T, -1.2]], [28.6, 'cam'], [32.3, [0.1, T, -0.8]], [33.8, 'cam'], [43.2, 'cam'], [44.7, 'mia'], [46.8, 'cam'], [47.8, 'mia'], [51, 'mia'], [54.2, [0.9, 1.5, 0.8]], [55.4, 'mia'], [59.9, [1.2, 2.6, 0.2]], [60.5, 'mia'], [61.4, 'cam'], [62.6, 'mia'], [67.7, [-1.8, 1.3, 3.2]], [73, null], [81, 'mia'], [91, 'lyng'], [98, 'aksel'], [101, 'mia'], [104.2, [-2.15, T + 1.0, -3.9]], [105, 'aksel'], [108.4, null], [114, [1.2, T + 0.8, -3.45]], [115, null], [120.5, 'mia'], [123.6, [-1, 2, 4]], [128, [-8, 2, 6]], [133, [0, 2, 3]]],
  mormor: [[0, [8, 6, 20]], [5.0, 'mia'], [6.6, [20, 12, 40]], [14, [12, 8, 20]], [17.6, [0.3, 3.4, 0.4]], [25.9, [2.3, 0.45, -2.6]], [28.4, [0.3, 3.2, -0.6]], [45, 'santa'], [52.2, 'mia'], [55, 'santa'], [64, 'mia'], [69.4, null], [71, [-1.2, 1.45, 3.05]], [72, null], [81, 'mia'], [93.9, 'mia'], [95.5, 'aksel'], [104, 'santa'], [112, 'santa'], [121.4, 'sleigh'], [127, [20, 8, 40]], [141, 'mia'], [142.4, null], [158.5, [0.6, 1.2, 8]], [165.2, 'mia'], [167, [8, 6, 20]]],
  aksel: [[0, null], [6.6, 'mia'], [17.8, [0.4, 3.4, 0.2]], [25.9, [2.3, 0.45, -2.6]], [28.4, [0.3, 3.2, -0.6]], [44.8, 'santa'], [63.6, 'mia'], [65.6, 'santa'], [68, [-1.45, 1.0, 3.1]], [69.7, null], [81, 'lyng'], [99, 'mia'], [100.6, 'frost'], [105, [-2.4, T + 0.98, -3.86]], [106.8, 'santa'], [121.4, 'sleigh'], [129, [30, 12, 45]], [141.2, null], [157, 'mia'], [162, [3, 3, 8]], [165, 'cam']],
  mia: [[0, [12, 9, 25]], [4.6, [30, 15, 50]], [7.9, [-1.5, 1.4, 2.2]], [9.2, [25, 12, 35]], [17.7, [0.5, 3.4, 0.2]], [25.8, [2.3, 0.45, -2.6]], [28.3, [0.5, 3.2, -0.4]], [44.7, 'santa'], [52, 'mormor'], [52.8, 'santa'], [54.3, [1.0, 1.3, 0.9]], [58.6, 'santa'], [59.4, [0.65, 0.6, 1.1]], [60.4, 'santa'], [62.7, [0.45, 0.76, -0.3]], [65.4, 'santa'], [68, [-1.8, 1, 3.4]], [73, null], [81, 'lyng'], [93.8, 'mormor'], [95.4, 'lyng'], [100.4, 'frost'], [104.2, 'santa'], [105.8, 'aksel'], [108, 'santa'], [121.4, 'sleigh'], [139.8, 'aksel'], [140.9, [30, 14, 45]], [142.4, null], [144.3, [-0.6, T + 0.8, -2.1]], [145, null], [157.9, [0.25, 0.76, -0.25]], [159.4, null], [163.6, [0.6, 0.75, 3.0]], [164.8, 'cam'], [166.8, [0.6, 0.78, 3.0]], [168, [10, 8, 30]]],
};

const SMILE = {
  santa: track([[0, 0.55], [33.8, 0.6], [34.8, 0.75], [44.5, 0.4], [46.8, 0.7], [62, 0.8], [100, 0.65], [132, 0.85]]),
  mormor: track([[0, 0.3], [22, 0.4], [26, 0.5], [45.3, 0.2], [46, 0.65], [82, 0.5], [94, 0.8], [108, 0.35], [121, 0.55], [166, 0.7]]),
  aksel: track([[0, 0.12], [26, 0.2], [44.8, 0], [47.5, 0.1], [50.5, 0.4], [64, 0.55], [81, 0.25], [97, 0.25], [97.6, 0.85], [106.8, 0.65], [139, 0.55], [166, 0.55]]),
  mia: track([[0, 0.15], [7.4, 0.55], [17, 0.35], [45, 0.1], [53.5, 0.25], [57, 0.65], [59.6, 0.85], [64, 0.5], [81, 0.15], [85.6, 0.65], [91.2, 0.9], [110, 0.35], [127, 0.45], [144.4, 0.3], [158, 0.55], [166, 0.65]]),
};

for (const [n, floor] of [['santa', 0.65], ['mormor', 0.55], ['aksel', 0.45], ['mia', 0.6]]) { const f = SMILE[n]; SMILE[n] = (t) => max(floor, f(t)); }

export class Toy45Stage {
  static async create() {
    const url = (n) => `/media/episode-45-cast-v3/${n}.glb`;
    const specs = [['santa', 1.9], ['mormor', 1.56], ['aksel', 1.42], ['mia', 1.04]];
    const people = await Promise.all(specs.map(([n, h]) => Person.make(url(n), n, h)));
    const s = new Toy45Stage();
    s.set = buildToy45(); s.group = s.set.group;
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    for (const a of people) s.group.add(a.holder);
    // softer, rosier skin than the natural cast; lively eyes that never fall into shadow
    for (const a of people) a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (/high-poly/i.test(m.name) && m.map) { m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.32; m.roughness = 0.12; m.needsUpdate = true; } });
    s.actors.santa.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { if (/[.]body$/.test(m.name)) m.color.setRGB(1.0, 0.95, 0.99); } });
    s.deer = { frost: new Deer({ scale: 0.98, coat: '#7d6250', antlerSize: 1.05, collar: '#2f9a62', seed: 5 }), lyng: new Deer({ scale: 0.88, coat: '#b4895f', pale: '#f1e6d2', antler: '#d3bb96', antlerSize: 0.7, collar: '#d42b34', seed: 9 }) };
    for (const d of Object.values(s.deer)) s.group.add(d.group);
    s.mouth = mouthTrack(DATA.lines);
    s.beltBell = []; s.actors.santa.obj.traverse((o) => { if (o.isMesh && /^belt_bell/.test(o.name)) s.beltBell.push(o); });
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
    const dur = A.name === 'mormor' ? 1.6 : 1.25;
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
    const feet = walk ? Journey.feet(walk, S.step, S.width) : null;
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / (S.step * 0.8)) : 0;
    const phase = feet ? feet.phase : 0;
    const HS = { santa: 1.16, mormor: 1.18, aksel: 1.2, mia: 1.28 }[A.name];
    A.b.Head.scale.setScalar(HS);
    const crouch = (o.crouch?.(t) || 0) * h; const kneel = o.kneel?.(t) || 0; const seat = o.seat?.(t) || 0;
    const lean = (o.lean?.(t) || 0) + S.lean + (walk ? 0.02 : 0);
    // weight: bob twice a stride, sway over the standing foot, hips turn with the step
    const shift = sin(t * 0.55 + S.seed) ** 5 * 0.012 + sin(t * 0.23 + S.seed * 3) ** 3 * 0.01;
    const bob = feet ? (abs(cos(phase)) - 0.5) * S.bob * moving - S.bob * 0.4 : 0;
    const sway = feet ? sin(phase) * S.sway * moving : shift * (1 - seat) * (1 - kneel);
    const breathe = sin(t * S.breath + S.seed);
    // the hips drop far enough for both legs to reach their prints
    let drop = crouch + kneel * (A.hipY - 0.52 * (h / 1.9)) + seat * (A.hipY - 0.54);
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
        if (kneel > 0) target.lerp(m > 0 ? A.local(A.hipX / k, A.ankle / k, 0.3 * (h / 1.9) / k) : A.local(-A.hipX / k, 0.11 / k, -0.46 * (h / 1.9) / k), kneel);
        if (seat > 0) target.lerp(A.local(m * (A.hipX + 0.03) / k, A.ankle / k, 0.5 / k), seat);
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
      const target = tr(A, t, relaxed);
      // never ask for more than the arm has
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, A.dir(m * 0.8, -0.45, -0.6));
      A.grip(side, o.grip?.(t, side) ?? 0.28);
    }
    A.gaze(o.gaze(A, t, cam), 0.9 * (o.gazeK?.(t) ?? 1));
    A.turn('Head', sin(t * 0.9 + S.seed) * 0.025 + (o.nod?.(t) || 0), sin(t * 0.37 + S.seed * 2) * 0.03, o.tilt?.(t) ?? sin(t * 0.51 + S.seed) * 0.03);
    return state;
  }

  pose(t, camera) {
    const A = this.actors; const set = this.set; const S = sleighAt(t); const cam = camera.position.clone();
    const beltOn = t < 104.8; for (const o of this.beltBell) o.visible = beltOn;

    // ---------------- sleigh and team
    set.sleigh.visible = S.visible; set.sleigh.position.copy(S.p); set.sleigh.rotation.set(S.pitch, S.heading, 0, 'YXZ');
    set.sleigh.updateMatrixWorld(true);
    this.poseDeer(t, S);

    // ---------------- Santa
    const seated = t < 32.08 || t >= 120.4;
    // he swings round in his seat to point at the chimney
    const swing = pulse(t, 20.9, 25.6, 0.8) * 90 * D2R;
    const seatRoot = () => ({ p: sleighLocal(S, 0, 0.38, -0.72), heading: S.heading + swing, pitch: S.pitch });
    const lerpV = (a, b, k) => V(...a).lerp(V(...b), k);
    const arc = (a, b, u, up) => { const p = lerpV(a, b, ease(u)); p.y += up * sin(PI * u); return p; };
    const santaRoot = (tt) => {
      if (seated) return seatRoot();
      // out jumps: rise, foot on the side board, crouch, jump, land with bent knees
      if (tt >= 32.08 && tt < 33.75) {
        const board = [-0.6, T + 0.26, -1.5];
        if (tt < 32.95) { const u = ease(clamp((tt - 32.08) / 0.75)); const p = seatRoot().p.lerp(V(...board), u); p.y += 0.1 * sin(PI * u); const hh = -90 * D2R + 90 * D2R * ramp(tt, 32.2, 32.9); return { p, heading: hh }; }
        if (tt < 33.04) return { p: V(...board), heading: 20 * D2R * ramp(tt, 32.95, 33.04) };
        if (tt < 33.47) { const u = (tt - 33.04) / 0.43; const p = lerpV(board, [0.1, T, -0.8], u); p.y += 4 * 0.18 * u * (1 - u); return { p, heading: 30 * D2R }; }
        return { p: V(0.1, T, -0.8), heading: 35 * D2R };
      }
      // up onto the step block and into the flue, legs over the rim
      if (tt >= 36.34 && tt < 40.6) {
        if (tt < 37.1) return { p: arc([2.3, T, -1.28], [2.3, T + 0.45, -1.84], clamp((tt - 36.4) / 0.7), 0.08), heading: 90 * D2R + 90 * D2R * ramp(tt, 36.34, 37.1) };
        if (tt < 37.4) return { p: V(2.3, T + 0.45, -1.84), heading: 180 * D2R };
        if (tt < 38.5) return { p: lerpV([2.3, T + 0.45, -1.84], [2.3, T + 0.76, -2.12], ramp(tt, 37.4, 38.5)), heading: 180 * D2R + PI * ramp(tt, 37.4, 38.5) };
        if (tt < 39.6) return { p: lerpV([2.3, T + 0.76, -2.12], [2.3, T + 0.7, -2.55], ramp(tt, 38.5, 39.6)), heading: 360 * D2R + PI * ramp(tt, 38.5, 39.6) };
        return { p: lerpV([2.3, T + 0.7, -2.55], [2.3, T - 1.45, -2.6], ramp(tt, 39.6, 40.58)), heading: 180 * D2R };
      }
      // down into the hearth
      if (tt >= 40.6 && tt < 41.5) return { p: lerpV([2.3, 1.5, -2.7], [2.3, 0.12, -2.68], ramp(tt, 40.7, 41.4)), heading: 0 };
      // climb into the sleigh
      if (tt >= 117.35) {
        const g = [-0.55, T, -1.02]; const board = [-0.5, T + 0.24, -1.5]; const floor = [-0.3, T + 0.38, -2.02];
        if (tt < 118.4) return { p: arc(g, board, (tt - 117.5) / 0.9 < 0 ? 0 : clamp((tt - 117.5) / 0.9), 0.12), heading: 180 * D2R };
        if (tt < 119.5) return { p: arc(board, floor, clamp((tt - 118.4) / 1.1), 0.34), heading: 180 * D2R };
        const u = ramp(tt, 119.5, 120.4); return { p: V(...floor).lerp(seatRoot().p, u), heading: 180 * D2R + 90 * D2R * u };
      }
      return null;
    };
    const kneelS = track([[52.4, 0], [53.8, 1], [66.4, 1], [67.6, 0]]);
    const crouchS = track([[32.6, 0], [32.95, 0.02], [33.02, 0.1], [33.2, 0.02], [33.47, 0.04], [33.56, 0.11], [33.9, 0], [40.7, 0], [41.0, 0.22], [41.9, 0.22], [42.6, 0], [64, 0]]);
    const leanS = track([[32.5, 0], [32.9, 0.35], [33.5, 0.3], [34.0, 0], [37.0, 0], [37.5, 0.45], [38.0, 0.1], [40.6, 0], [41.0, 0.55], [41.9, 0.6], [42.6, 0], [52.8, 0], [53.8, 0.1], [58.0, 0.1], [58.8, 0.32], [59.6, 0.1], [104.4, 0], [105.4, 0.5], [106.3, 0.5], [107.2, 0], [117.3, 0], [118.0, 0.4], [119.2, 0.35], [120.4, 0]]);
    const mouth = t > 8 && t < 62.6 ? this.mouth(t) : null;
    const ho = bump(t, HO, 0.14, 0.26);
    this.person(A.santa, SANTA, t, cam, {
      style: { step: 0.65, width: 0.11, bob: 0.03, sway: 0.035, hipYaw: 0.085, roll: 0.06, chest: 0.07, swing: 0.2, out: 0.075, lean: 0.06, clear: 0.07, toeOut: 0.17, breath: 1.5, seed: 1 },
      root: santaRoot, kneel: kneelS, crouch: crouchS, lean: leanS, seat: () => (seated ? 1 : t > 119.9 ? ramp(t, 119.9, 120.4) : ramp(t, 37.6, 38.4) * (1 - ramp(t, 39.6, 40.2))),
      foot: (tt, side, def) => {
        const m = side === 'Left' ? 1 : -1;
        if (tt > 38.55 && tt < 39.75) { const u = clamp((tt - 38.55 - (m > 0 ? 0.25 : 0)) / 0.95); return def.clone().add(V(0, 0.62 * sin(PI * u), 0)); }
        if (tt > 33.04 && tt < 33.47) return def.clone().add(V(0, 0.14, 0));
        return null;
      },
      left: SANTA_L, right: SANTA_R,
      grip: (tt, side) => (side === 'Right' && tt > 53.6 && tt < 59.4 ? 0.6 : seated || (tt > 36.4 && tt < 40.4) ? 0.55 : 0.25),
      laugh: (tt) => ho * 0.8 + pulse(tt, 65.5, 66.4) * abs(sin(tt * 11)) * 0.6 + pulse(tt, 91.4, 93) * abs(sin(tt * 11)) * 0.6,
      nod: (tt) => -ho * 0.08 + hit(tt, 67.7, 0.6) * 0.18,
      gazeK: (tt) => 1 - pulse(tt, 36.9, 40.1, 0.55),
      gaze: (P, tt) => {
        const target = this.lookTarget(P, tt, LOOK.santa, cam);
        // his face stays toward the lens while he sings
        const toCam = 0.45 * max(pulse(tt, 7.8, 25.4, 0.9), pulse(tt, 28.4, 44.2, 1.1), pulse(tt, 46.0, 62.8, 1.1));
        return target.lerp(cam, toCam);
      },
    });
    A.santa.holder.visible = t >= 6.0 && t < 141.5;
    const wink = hit(t, 40.06, 0.4);
    const faceS = faceWeights(t, 1.3, { smile: SMILE.santa(t), mouth, brow: 0.28 + pulse(t, 44.7, 46.4, 0.25) * 0.5, wide: 0.2 + pulse(t, 44.7, 45.6, 0.2) * 0.4, squint: ho * 0.15 + pulse(t, 132.6, 137) * 0.25 });
    if (wink > 0) faceS.eyeBlinkLeft = max(faceS.eyeBlinkLeft, wink);
    if (mouth) { // shapes and jaw add up on this face: keep both modest so the tongue stays inside
      for (const key of Object.keys(faceS)) if (key.startsWith('viseme_')) faceS[key] *= 0.6;
      faceS.jawOpen = min(0.34, (faceS.jawOpen || 0) * 0.5 + 0.03);
      faceS.mouthSmileLeft = faceS.mouthSmileRight = max(faceS.mouthSmileLeft || 0, SMILE.santa(t) * 0.45);
    }
    A.santa.face(faceS);

    // ---------------- Mormor
    const bumpUp = (t0, t1, v) => (tt) => pulse(tt, t0, t1, 0.7) * v;
    this.person(A.mormor, MORMOR, t, cam, {
      style: { step: 0.36, width: 0.085, bob: 0.015, sway: 0.025, hipYaw: 0.05, roll: 0.035, chest: 0.035, swing: 0.08, out: 0.05, lean: 0.13, clear: 0.035, toeOut: 0.2, breath: 1.75, seed: 2.4 },
      left: MOR_L, right: MOR_R, grip: (tt, side) => (side === 'Right' && tt > 71 && tt < 154.6 ? 0.75 : 0.3),
      lean: bumpUp(164.8, 170.2, 0.08),
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.mormor, cam),
      tilt: (tt) => pulse(tt, 87.4, 95, 1) * 0.1 + pulse(tt, 52, 58, 1) * 0.08,
    });
    A.mormor.face(faceWeights(t, 0.4, { smile: SMILE.mormor(t), brow: pulse(t, 45.1, 47.5) * 0.5 + pulse(t, 25.8, 27.6) * 0.3 }));

    // ---------------- Aksel
    this.person(A.aksel, AKSEL, t, cam, {
      style: { step: 0.52, width: 0.065, bob: 0.04, sway: 0.018, hipYaw: 0.12, roll: 0.08, chest: 0.1, swing: 0.34, out: 0.045, lean: 0.03, clear: 0.07, toeOut: 0.1, breath: 2.15, seed: 4.1 },
      left: AK_L, right: AK_R,
      crouch: track([[6.4, 0], [7.0, 0.09], [7.5, 0.09], [8.1, 0], [87.6, 0], [88.4, 0.09], [95.0, 0.09], [95.8, 0]]),
      lean: track([[6.4, 0], [6.9, 0.35], [7.5, 0.35], [8.1, 0], [44.8, 0], [87.6, 0], [88.4, 0.28], [95.0, 0.28], [95.8, 0], [96.4, 0], [97.1, 0.25], [99.0, 0.25], [99.8, 0], [106.8, 0], [107.4, -0.05]]),
      grip: (tt) => (tt < 6.5 || (tt > 105.8 && tt < 141) ? 0.7 : 0.25),
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.aksel, cam),
      nod: (tt) => hit(tt, 63.8, 0.9) * -0.05,
    });
    A.aksel.face(faceWeights(t, 2.6, { smile: SMILE.aksel(t), brow: pulse(t, 44.8, 47.5) * 0.9 + pulse(t, 95.8, 97.4) * 0.4, wide: pulse(t, 44.8, 47.2) * 0.6 }));
    if (t > 44.8 && t < 47.4) this.openMouth(A.aksel, pulse(t, 44.8, 47.4) * 0.3);

    // ---------------- Mia
    this.person(A.mia, MIA, t, cam, {
      style: { step: 0.27, width: 0.062, bob: 0.025, sway: 0.028, hipYaw: 0.085, roll: 0.05, chest: 0.05, swing: 0.2, out: 0.09, lean: 0.015, clear: 0.05, toeOut: 0.14, breath: 2.7, seed: 6.3 },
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
    const closedGiggle = pulse(t, 57.9, 58.5, 0.2) * 0.4;
    A.mia.face(faceWeights(t, 0.2, { smile: SMILE.mia(t), brow: pulse(t, 6.8, 9.2) * 0.5 + pulse(t, 44.7, 47) * 0.6 + pulse(t, 62.9, 66.6) * 0.4 + pulse(t, 81, 85) * 0.5, wide: pulse(t, 7.0, 9) * 0.4 + pulse(t, 44.7, 46.6) * 0.6 + pulse(t, 85.4, 87.4) * 0.35, squint: closedGiggle + pulse(t, 91.2, 94) * 0.3 }));
    this.openMouth(A.mia, pulse(t, 7.2, 9, 0.3) * 0.2 + pulse(t, 91.2, 94.4, 0.3) * 0.15 + pulse(t, 25.8, 27.6) * 0.2);

    this.brighten(A.santa, 0.28); this.brighten(A.mormor, 0.25); this.brighten(A.aksel, 0.2); this.brighten(A.mia, 0.18);
    this.group.updateMatrixWorld(true);
    this.props(t, S, cam);
  }

  /** storybook faces: lids held open, brows lifted */
  brighten(P, wide) {
    for (const m of P.morphs) for (const [n, v] of [['eyeWideLeft', wide], ['eyeWideRight', wide], ['browInnerUp', 0.25]]) { const i = m.morphTargetDictionary[n]; if (i != null) m.morphTargetInfluences[i] = max(m.morphTargetInfluences[i], v); }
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
    place(frost, 0.5, 2.45); place(lyng, -0.5, 2.5);
    const crouch = hit(t, 121.45, 0.55) * 0.09;
    const paw = (c) => (t < c && t > c - 0.34 ? sin(PI * (t - (c - 0.34)) / 0.34) : 0);
    const pawK = [...CLICK1, ...CLICK3].reduce((v, c) => max(v, paw(c)), 0);
    const skid = max(pulse(t, 17.3, 18.6, 0.2), pulse(t, 28.0, 29.3, 0.2));
    const up = pulse(t, 31.2, 33.4, 0.5) + pulse(t, 113.2, 121.4, 0.5);
    const flying = S.flying;
    const paws = hit(t, 31.15, 0.6);
    const alert = max(pulse(t, 31.1, 33.4, 0.4), pulse(t, 81.4, 91, 0.5), pulse(t, 113.2, 121.4, 0.5), pulse(t, 8.2, 12, 0.4));
    const rest = pulse(t, 76, 81.8, 1.2);
    frost.pose({ t, phase: 0.3, flying, crouch, brace: skid, neck: rest * 0.3 - up * 0.18 + pulse(t, 19.5, 21.2) * 0.18 + pulse(t, 102.2, 104.2) * 0.2, turn: pulse(t, 88, 104, 1.2) * -0.35 + pulse(t, 33.6, 36, 0.8) * 0.5, paw: pawK || paws ? { name: 'FL', k: max(pawK, paws) } : null, jaw: 0, ear: alert * 0.8, roll: 0, headPitch: hit(t, 120.6, 0.7) * 0.3, wag: pulse(t, 102.4, 105, 0.3) });
    // Lyng: lifts her head to Mia in the silence, sniffs, takes the carrot, chews, is stroked
    const toRail = pulse(t, 81.4, 101.5, 1.3);
    const reach = track([[81.4, 0], [84.6, 0], [86.4, 0.55], [90.2, 0.55], [91.08, 0.78], [92.0, 0.45], [99.4, 0.3], [101, 0]])(t);
    const chew = t > 91.1 && t < 99 ? abs(sin(t * 7.5)) * 0.16 * (1 - ramp(t, 96.5, 99)) : 0;
    const sniff = pulse(t, 85, 90.6, 0.4) * max(0, sin(t * 9)) * 0.03;
    lyng.pose({ t, phase: 2.1, flying, crouch, brace: skid, neck: rest * 0.45 * (1 - ramp(t, 81.4, 82.6)) + reach * 1.22 - up * 0.2 + sniff, turn: toRail * -1.6, headPitch: reach * 0.42 + hit(t, 94.3, 0.6) * 0.22 + hit(t, 95.1, 0.6) * 0.22, jaw: chew + pulse(t, 90.7, 91.12, 0.2) * 0.3, paw: paws ? { name: 'FR', k: paws } : null, roll: pulse(t, 81.6, 83.4, 0.5) * 0.26 + pulse(t, 85.8, 87.4, 0.5) * -0.24, ear: alert - pulse(t, 96.5, 100, 0.6) * 0.7, lids: pulse(t, 96.8, 99.6, 0.5) * 0.55, wag: pulse(t, 91.4, 96, 0.4) });
    frost.group.updateMatrixWorld(true); lyng.group.updateMatrixWorld(true);
  }

  props(t, S, cam) {
    const A = this.actors; const set = this.set;
    const mid = (P) => P.pos('LeftHand').lerp(P.pos('RightHand'), 0.5);
    const palm = (P, side) => P.pos(`${side}Hand`).lerp(P.pos(`${side}HandMiddle1`), 0.7);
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
    // sack
    const sack = set.sack; sack.rotation.set(0, 0, 0); sack.scale.setScalar(1);
    const inSleigh = sleighLocal(S, 0.28, 0.38, -0.15);
    const carried = () => palm(A.santa, 'Left').add(V(0, -0.55, 0));
    sack.visible = S.visible;
    if (t < 30.6) sack.position.copy(inSleigh);
    else if (t < 31.4) sack.position.copy(inSleigh).lerp(carried(), ramp(t, 30.6, 31.4));
    else if (t < 37.0) sack.position.copy(carried());
    else if (t < 37.8) sack.position.copy(carried()).lerp(V(2.3, 4.2, -2.6), ramp(t, 37.0, 37.8));
    else if (t < 38.4) { sack.position.set(2.3, lerp(4.2, 2.4, ramp(t, 37.8, 38.4)), -2.6); }
    else if (t < 40.6) { sack.visible = false; }
    else if (t < 41.9) { sack.visible = true; sack.position.set(2.85, 0.12, -2.3); }
    else if (t < 42.4) { sack.visible = true; sack.position.set(2.85, 0.12, -2.3).lerp(carried(), ramp(t, 41.9, 42.4)); }
    else if (t < 43.9) { sack.visible = true; sack.position.copy(carried()); }
    else if (t < 44.5) { sack.visible = true; sack.position.copy(carried()).lerp(V(3.05, 0, -0.35), ramp(t, 43.9, 44.5)); }
    else { sack.visible = true; sack.position.set(3.05, 0, -0.35); sack.scale.setScalar(0.85); }
    set.gifts.visible = t >= 43.8; set.gifts.position.set(2.9, 0, 0.05); set.gifts.scale.setScalar(ramp(t, 43.8, 44.5) || 0.001); set.gifts.rotation.y = 0.4;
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
    // bell
    const bell = set.bell; bell.visible = t >= 104.8; bell.scale.setScalar(1.5);
    if (t >= 104.8) {
      if (t < 105.9) bell.position.copy(palm(A.santa, 'Right')).add(V(0, -0.07, 0));
      else if (t < 106.3) bell.position.copy(palm(A.santa, 'Right')).add(V(0, -0.07, 0)).lerp(mid(A.aksel), ramp(t, 105.9, 106.3));
      else if (t >= 137.6 && t < 141.4) { bell.position.copy(palm(A.aksel, 'Right')).add(V(0, -0.07, 0)); bell.position.x += CLICK4.reduce((v, c) => v + hit(t, c, 0.3) * 0.035 * sin((t - c) * 40), 0); }
      else bell.position.copy(mid(A.aksel)).add(V(0, -0.02, 0));
      bell.rotation.z = CLICK4.reduce((v, c) => v + hit(t, c, 0.35) * 0.7 * sin((t - c) * 34), 0);
    }
    // storm lantern
    const lan = set.lantern; lan.rotation.set(0, 0, 0); lan.scale.setScalar(1.2);
    const hook = V(-1.2, 1.36, 3.0); const inHand = () => palm(A.mormor, 'Right').add(V(0, -0.15, 0));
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
    for (const [a, p] of [[17.62, [0.4, T + 0.05, -0.8]], [18.0, [0.1, T + 0.05, -1.5]], [18.45, [-0.4, T + 0.05, -2.0]]]) burst(a, p, 10, 0.9, 1.0, 0.32);
    burst(33.47, [0.1, T + 0.05, -0.8], 9, 0.45, 0.8, 0.22, 0.2); burst(40.55, [2.3, 4.7, -2.6], 6, 0.35, 0.8, 0.2, 0.4); burst(41.4, [2.3, 0.2, -2.45], 8, 0.5, 0.9, 0.18, 0.15);
    burst(25.9, [2.3, 0.3, -2.55], 14, 0.5, 1.5, 0.2, 0.25); burst(26.15, [2.3, 0.7, -2.62], 8, 0.25, 1.2, 0.14, -0.4);
    burst(122.1, [-0.8, T + 0.1, -2.1], 12, 1.0, 1.2, 0.35);
    // breath from the reindeer, and the lantern's trail as the sleigh leaves
    if (S.visible && !S.flying && t > 19) for (const [d, ph] of [[this.deer.frost, 0], [this.deer.lyng, 1.4]]) { const u = ((t + ph) % 3.1) / 1.1; if (u < 1) { const m = d.mouthPoint(); const f = V(0, 0, 1).applyEuler(d.group.rotation); puffs.push({ p: m.addScaledVector(f, 0.08 + u * 0.22), k: (1 - u) * 0.28, s: 0.1 + u * 0.18 }); } }
    if (S.flying && S.visible) for (let i = 1; i <= 7; i++) puffs.push({ p: sleighLocal(sleighAt(t - i * 0.1), 0.1 * sin(i * 2.4 + t * 6), 0.2, -1.3), k: (1 - i / 8) * 0.5, s: 0.14 });
    if (t >= 7.4 && t < 12 && cam.distanceTo(S.p) > 25) puffs.push({ p: sleighLocal(S, 0, 1.2, 1), k: 1 - ramp(t, 9, 12), s: 1.6 });
    if (t >= 139.5) puffs.push({ p: V(-50, 15, 68), k: pulse(t, 139.5, 141.4, 0.3), s: 1.6 }, { p: V(40, -0.3, 40), k: pulse(t, 165.5, 170.5, 1.2) * 0.9, s: 1.3 });
    set.update(t, {
      eye: cam, puffs: puffs.slice(0, 48),
      snow: track([[0, 0.55], [27, 0.55], [29, 0.4], [62, 0.35], [70, 0.5], [140, 0.45], [150, 0.2], [162, 0.35]])(t),
      aurora: track([[0, 0.05], [78, 0.08], [83, 0.2], [127, 0.34], [138, 0.34], [150, 0.14], [170, 0.14]])(t),
      tracks: ramp(t, 17.55, 18.8) * 1.01 - 0.005,
      door: max(ramp(t, 68.6, 69.5) * (1 - ramp(t, 75.7, 76.5)), ramp(t, 148.5, 149.2) * (1 - ramp(t, 153.2, 154.1))),
      gate: ramp(t, 112.1, 112.75) * (1 - ramp(t, 114.0, 114.6)),
    });
  }
}
