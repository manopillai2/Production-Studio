// Episode 57 "We Wish You a Merry Christmas": the performance, a pure function of song time on one set (Xmas57Set.js).
// Walker, hands, gaze and faces follow Joy6.js; hands stay out of the clothes (Joy6Hands.js). Opt-in: shots with setting.xmas57.
// Marks, times and gestures: PLAN.md (wins) and PLAN-B-performance.md in projects/ep57-we-wish-you-a-merry-christmas.
// Coordinates: y up, +x east, +z south (camera side); heading degrees 0 = faces +z, 90 = +x.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, D2R } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { buildXmas57 } from './Xmas57Set.js';
import { measureBody } from './Joy6Hands.js';
import { clearTarget } from './Xmas57Hands.js';
import { environmentWhite } from './Bells6White.js';
import { Deer } from './Joy1Deer.js';
import { palmLevel } from './Nick12Hands.js';
import DATA from './xmas57-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor, exp, sqrt } = Math;
const END = 184.8;
const BEAT = 0.6966; const BEAT0 = 0.4122;
const CUT = 67.76; // the break: the walkers are re-marked onto the lane behind a cut
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bumps = (t, times, len = 0.4) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);
const span = (t, a, b, edge = 0.4) => pulse(t, a, b, edge);
const beat = (t) => abs(sin(PI * (t - BEAT0) / BEAT));
const lerpAngle = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;

// ------------------------------------------------------------------ the cast
// id, height, head ratio (chars/CAST.md)
const SPECS = [['pip', 1.0, 0.375], ['teo', 0.9, 0.40], ['ama', 1.15, 0.35], ['nico', 1.08, 0.36], ['granny', 1.45, 0.27], ['ono', 1.5, 0.26], ['bea', 1.6, 0.25], ['santa', 1.4, 0.29]];
const NAMES = SPECS.map((s) => s[0]);
const KIDS = ['pip', 'teo', 'ama', 'nico'];
const HOME = ['granny', 'pip', 'ama', 'teo'];
const BENCH = [-1.1, 3.4]; const STAND = [-1.235, 3.69]; // Santa's seat, and where his feet are planted when he rises

// ------------------------------------------------------------------ journeys
/** start [x,z], walks [a, b, [x,z]...] or ['cut', a, b, [x,z] from, [x,z]...], faces [[t, deg, dur]] */
function journey(ground, start, walks, faces) {
  const pt = (x, z) => [x, ground(x, z), z];
  const dense = (from, pts) => { const out = []; let p = from; for (const q of pts) { const n = max(1, Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.25)); for (let i = 1; i <= n; i++) out.push(pt(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)); p = q; } return out; };
  let at = start; const list = [];
  for (const w of walks) {
    if (w[0] === 'cut') { const [, a, b, from, ...pts] = w; list.push({ a, b, jump: pt(...from), pts: dense(from, pts) }); at = pts.at(-1); }
    else { const [a, b, ...pts] = w; list.push({ a, b, pts: dense(at, pts) }); at = pts.at(-1); }
  }
  return new Journey(pt(...start), list, preTurn(list, pt(...start), faces));
}
/** people turn to face their route before they set off (never walk backwards), then turn back unless a face key says otherwise */
function preTurn(list, start, faces) {
  let keys = faces.map((k) => [...k]); let from = start; let lastEnd = -9;
  for (const w of list) {
    if (w.jump) from = w.jump;
    const pts = [from, ...w.pts]; from = pts.at(-1);
    let len = 0, ahead = null;
    for (let i = 1; i < pts.length; i++) { len += hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); if (!ahead && len > 0.45) ahead = pts[i]; }
    ahead ||= pts.at(-1);
    const joined = w.a - lastEnd < 0.25; lastEnd = w.b;
    if (len < 0.45 || (joined && !w.jump)) continue;
    const deg = atan2(ahead[0] - pts[0][0], ahead[2] - pts[0][2]) / D2R;
    if (w.jump) { keys = keys.filter((k) => abs(k[0] - w.a) > 0.05); keys.push([w.a - 0.01, deg, 0.01]); keys.sort((a, b) => a[0] - b[0]); continue; }
    const before = keys.filter((k) => k[0] < w.a).at(-1)?.[1] ?? deg;
    const turn = abs(((deg - before + 540) % 360) - 180); const dur = max(0.3, turn / 85); const at = w.a - dur - 0.05;
    const own = keys.some((k) => k[0] >= w.a && k[0] <= w.b + 0.6);
    keys = keys.filter((k) => k[0] < at || k[0] > w.a);
    keys.push([at, deg, dur]); if (!own) keys.push([w.b + 0.05, before, 1.0]);
    keys.sort((a, b) => a[0] - b[0]);
  }
  return keys;
}

function journeys(ground) {
  const J = (...a) => journey(ground, ...a);
  return {
    granny: J([-1.6, -11.55], [
      [8.0, 9.9, [-1.5, -12.0], [-1.48, -12.42]], [36.0, 37.35, [-1.4, -12.95]], [43.2, 44.8, [-1.48, -12.42]],
      [62.9, 65.3, [-1.62, -11.45]], [66.0, CUT, [-1.25, -10.9]],
      ['cut', CUT, 81.5, [-0.25, -8.95], [-1.4, -7.2], [-3.6, -4.8], [-4.35, -4.95]],
      [91.2, 98.4, [-3.9, -3.6], [-2.5, -1.6]], [105.6, 117.0, [-3.55, -1.0], [-3.8, 0.5], [-3.8, 2.9], [-3.3, 3.65], [-2.8, 3.85]],
    ], [[0, -70], [10.0, 95, 0.6], [15.5, 60, 1], [17.0, 15, 0.8], [27.0, 40, 1], [32.0, 15, 0.8], [33.4, 62, 0.6], [36.8, -90, 0.8], [44.85, 60, 0.9], [51, 40, 1], [59.5, 45, 1],
      [81.6, -40, 1], [98.5, -60, 1], [117.1, 45, 1.0], [126, 40, 0.8], [134.4, 14, 1.2], [143, 12, 0.8], [159.0, 25, 0.9], [161.2, -35, 0.8], [164, 14, 0.8], [173.6, 55, 1.4]]),
    pip: J([0.85, -13.0], [
      [14.6, 16.9, [1.75, -13.5]], [25.7, 27.9, [0.85, -12.96]], [41.3, 43.3, [0.45, -12.84]],
      [65.85, CUT, [1.2, -12.82]],
      ['cut', CUT, 84.3, [0.6, -10.4], [0.0, -9.8], [-1.4, -7.2], [-3.6, -4.8], [-4.95, -4.12]],
      [89.9, 96.6, [-3.7, -3.2], [-3.2, -1.05]], [104.0, 114.0, [-3.75, -0.1], [-3.8, 2.7], [-3.25, 3.4], [-2.35, 4.05]],
      [127.0, 129.05, [-1.62, 3.95]], [129.25, 132.3, [-1.15, 4.4], [-0.95, 5.05]],
    ], [[0, 0], [16.85, 55, 0.6], [27.7, 0, 0.8], [65.0, 30, 0.6], [84.4, -65, 0.9], [97.4, -50, 0.8], [113.4, 55, 0.6], [115.4, 65, 0.8], [128.4, 75, 0.5], [132.35, 25, 0.8],
      [134.4, -2, 1], [142.6, -2, 0.8], [156.1, -2, 1], [171.5, 45, 1.2], [182.5, 25, 1]]),
    teo: J([0.05, -13.0], [
      [11.6, 13.0, [-0.48, -12.8]], [14.7, 16.2, [0.03, -12.95]], [42.0, 42.6, [0.03, -12.86]],
      [66.2, CUT, [0.55, -12.85]],
      ['cut', CUT, 88.0, [0.9, -11.2], [0.0, -9.8], [-1.4, -7.2], [-3.6, -4.8], [-4.45, -2.95]],
      [93.2, 100.2, [-3.35, -2.45], [-2.75, -0.75], [-3.05, 0.0]], [102.2, 112.4, [-3.55, 0.1], [-3.8, 1.0], [-3.8, 2.9], [-3.15, 3.45], [-2.0, 4.1]],
      [115.4, 116.8, [-1.52, 3.98]], [127.25, 130.4, [-1.0, 4.4], [-0.15, 4.55]],
      [157.6, 159.2, [-0.46, 4.3]], [162.6, 164.2, [-0.15, 4.55]],
    ], [[0, 0], [12.2, -35, 0.6], [13.6, 105, 0.8], [16.0, 0, 0.7], [85.1, -80, 0.9], [100.3, -70, 0.6], [101.0, -150, 0.8], [112.5, 95, 0.9], [114.45, 90, 1.0],
      [130.5, 10, 0.8], [134.4, -9, 1], [142.6, -7, 0.8], [156.2, -9, 0.7], [156.95, -70, 0.65], [159.25, -10, 0.6], [161.55, 66, 1.0], [164.25, -9, 0.9], [171.5, 50, 1.2], [182.5, 25, 1]]),
    ama: J([-0.7, -13.0], [
      [41.6, 43.0, [-0.42, -12.84]], [66.1, CUT, [0.1, -12.86]],
      ['cut', CUT, 82.4, [-0.9, -11.2], [-1.0, -9.4], [-1.4, -7.2], [-3.2, -4.62]],
      [89.0, 96.0, [-3.75, -3.0], [-3.55, -0.73]], [103.0, 114.4, [-3.78, 0.3], [-3.8, 3.1], [-3.35, 4.4], [-2.7, 4.55]],
      [128.2, 130.9, [-1.62, 3.98]], [131.0, 133.8, [-1.85, 5.15]],
    ], [[0, 0], [86.1, -70, 0.9], [96.05, 100, 0.8], [97.4, -62, 0.9], [99.6, -75, 0.8], [114.5, 60, 0.9], [133.35, 20, 0.8], [134.4, 8, 1], [142.6, 5, 0.8], [156.1, 6, 1], [171.5, 55, 1.2], [182.5, 25, 1]]),
    nico: J([-5.35, 0.95], [
      [93.3, 97.3, [-5.1, 0.3], [-4.6, 0.15], [-4.2, -0.42]],
      [112.8, 124.6, [-3.95, 0.4], [-3.8, 1.8], [-4.25, 3.4], [-4.2, 4.6], [-3.5, 5.05], [-3.1, 4.75]],
      [129.6, 133.0, [-1.68, 4.02]], [133.4, 136.6, [-2.75, 5.0]],
    ], [[0, 90], [97.4, 75, 0.6], [101.1, 80, 0.8], [125.0, 65, 0.9], [136.65, 18, 0.8], [142.6, 16, 0.8], [171.5, 60, 1.2], [182.5, 25, 1]]),
    ono: J([-5.9, -4.3], [
      [82.9, 83.7, [-5.6, -4.3]],
      [101.5, 121.2, [-4.7, -3.6], [-3.9, -2.0], [-3.55, -0.5], [-3.85, 1.0], [-3.85, 2.9], [-3.55, 4.2]],
    ], [[0, 60], [83.1, 55, 0.6], [87.9, 95, 0.9], [89.9, 50, 1.0], [121.4, 45, 1], [134.4, 20, 1.2], [142.6, 18, 0.8], [159.0, 35, 0.9], [161.2, 30, 0.6], [163.6, 18, 1], [171.5, 55, 1.4]]),
    bea: J([-5.15, -0.55], [
      [113.8, 126.0, [-5.25, 0.15], [-4.55, 0.2], [-3.95, 0.35], [-3.8, 1.8], [-3.6, 2.9], [-3.0, 3.15], [-2.15, 3.45]],
    ], [[0, 65], [23.4, 45, 0.6], [26.5, 65, 0.8], [97, 55, 0.8], [126.2, 35, 1], [134.4, 8, 1.2], [142.6, 7, 0.8], [171.5, 60, 1.4]]),
    santa: J(STAND, [
      [170.4, END + 1.6, [-1.0, 4.05], [-0.35, 4.05], [1.5, 4.2], [4.8, 3.7], [7.6, 3.85]],
    ], [[0, -25], [115.8, 5, 0.8], [132.4, -10, 1.2], [142.6, -3, 1], [156.2, 0, 1], [159.0, 25, 0.8], [161.9, 0, 1.2]]),
    pup: J([9.0, -9.0], [
      [6.0, 12.0, [5.5, -9.6], [2.6, -10.9], [2.2, -11.2]],
      ['cut', CUT + 4.3, 87.4, [1.3, -10.7], [0.3, -9.6], [-1.4, -7.2], [-3.0, -5.1], [-2.7, -4.2]],
      [93.5, 99.0, [-4.5, -3.2], [-4.6, -2.0], [-3.9, -1.55]],
      [111.0, 117.6, [-2.2, -0.5], [-1.9, 1.5], [-1.5, 2.5]], [118.4, 122.4, [0.0, 2.6], [0.1, 3.5], [0.25, 4.25]], [134.6, 138.6, [0.45, 5.35], [-0.4, 5.7], [-1.35, 5.75]],
    ], [[0, -60], [12.1, -40, 0.8], [98.5, -160, 0.6], [122.5, -90, 0.7], [137.7, -10, 1], [171, 60, 1]]),
    clover: J([1.55, 4.05], [
      [121.0, 123.2, [0.68, 3.65]], [169.8, END + 0.3, [1.7, 3.45], [4.8, 4.6], [8.6, 4.5]],
    ], [[0, -100], [161.0, -80, 1.5]]),
  };
}

// ------------------------------------------------------------------ heading (never faster than 92 deg/s) and footfalls
const HZ = 30;
function turnTable(Jn) {
  const a = new Float32Array(Math.ceil((END + 1) * HZ) + 1); let h = Jn.at(0).heading; const most = 92 * D2R / HZ;
  for (let i = 0; i < a.length; i++) { const at = i / HZ; const want = Jn.at(at).heading; const d = atan2(sin(want - h), cos(want - h)); h += at > CUT - 0.05 && at < CUT + 0.4 ? d : max(-most, min(most, d)); a[i] = h; }
  return a;
}
const sample = (a, t) => { const x = clamp(t * HZ, 0, a.length - 1); const i = floor(x); return lerpAngle(a[i], a[min(a.length - 1, i + 1)], x - i); };
/** each foot plants for `duty` of its two-step cycle and swings the rest */
function stepFeet(walk, step, lateral, duty) {
  const { w, s } = walk; const n = max(1, Math.round(w.len / step)); const Ls = w.len / n; const x = s / Ls; const out = {}; let u = 0;
  for (const [name, side, par] of [['Left', 1, 0], ['Right', -1, 1]]) {
    const q = (x - par) / 2; const m = floor(q); const ph = q - m;
    const at = (k) => { const d = clamp((2 * k + par + duty) * Ls, 0, w.len); const th = Journey.tangent(w, d); return Journey.along(w, d).add(V(cos(th) * side * lateral, 0, -sin(th) * side * lateral)); };
    if (ph < duty) out[name] = { p: at(m), lift: 0 };
    else { const k = (ph - duty) / (1 - duty); out[name] = { p: at(m).lerp(at(m + 1), ease(k)), lift: sin(PI * k) }; u = max(u, k); }
  }
  out.phase = x * PI; out.u = u; return out;
}
/** turning on the spot is done in steps: each foot lifts and lands, the other stays put */
function pivotSegments(a) {
  const segs = []; let cur = null;
  const close = () => { if (cur && cur.sum[cur.sum.length - 1] > 0.3) segs.push(cur); cur = null; };
  for (let i = 1; i < a.length; i++) {
    const d = atan2(sin(a[i] - a[i - 1]), cos(a[i] - a[i - 1])); const cut = i / HZ > CUT - 0.1 && i / HZ < CUT + 0.5;
    if (abs(d) > 0.0025 && !cut) { if (!cur) cur = { i0: i - 1, sum: [0], h: [a[i - 1]] }; cur.sum.push(cur.sum[cur.sum.length - 1] + abs(d)); cur.h.push(a[i]); } else close();
  }
  close(); return segs;
}
function turnFeet(segs, t) {
  const x = t * HZ; const g = segs.find((s) => x >= s.i0 && x <= s.i0 + s.sum.length - 1);
  if (!g) return null;
  const total = g.sum[g.sum.length - 1]; const steps = max(2, Math.ceil(total / 0.6));
  const k0 = floor(x - g.i0); const at = lerp(g.sum[k0], g.sum[min(g.sum.length - 1, k0 + 1)], x - g.i0 - k0) / total * steps;
  const print = (k) => { const want = clamp(k / steps) * total; let i = 0; while (i < g.sum.length - 1 && g.sum[i] < want) i++; return g.h[i]; };
  const i = min(steps, floor(at)); const u = clamp(at - i); const out = {};
  for (const [name, parity] of [['Left', 0], ['Right', 1]]) {
    if (i < steps && (i + 1) % 2 === parity) out[name] = { h: lerpAngle(print(max(0, i - 1)), print(i + 1), ease(u)), lift: sin(PI * u) };
    else out[name] = { h: print(i >= steps ? steps : i % 2 === parity ? i : min(steps, i + 1)), lift: 0 };
  }
  return out;
}

// ------------------------------------------------------------------ posture
const down = (t, list) => list.reduce((m, [a, b, d = 1, i = 0.8]) => max(m, d * ramp(t, a, a + i) * (1 - ramp(t, b, b + i))), 0);
// [from, to, metres]: bending to a child's height (knees), and [from, to, radians]: bowing the back
const CROUCH = {
  granny: [[9.9, 11.0, 0.2, 0.6], [34.6, 35.1, 0.08, 0.7], [36.8, 37.4, 0.2, 0.8], [40.9, 41.5, 0.2, 0.9], [65.4, 65.8, 0.08, 0.5], [116.7, 117.5, 0.2, 0.9], [153.2, 154.6, 0.12]],
  ono: [[84.8, 87.2, 0.2], [159.3, 160.3, 0.06]],
  santa: [[158.6, 161.2, 0.2, 0.9]],
  pip: [[121.8, 122.3, 0.14, 0.6]],
  ama: [[96.8, 97.15, 0.05, 0.5]],
};
const BOW = {
  granny: [[10.0, 11.1, 0.42, 0.6], [13.6, 14.6, 0.12], [34.3, 35.1, 0.32, 0.9], [36.8, 37.5, 0.3, 0.8], [40.9, 41.6, 0.3, 0.9], [65.4, 65.8, 0.22, 0.5], [116.7, 117.6, 0.52, 0.9]],
  teo: [[13.0, 14.0, 0.34, 0.5], [28.0, 28.3, 0.3, 0.4], [45.1, 46.6, 0.3, 0.4], [62.2, 63.4, 0.3, 0.4], [114.0, 114.5, 0.34, 0.6], [116.2, 116.9, 0.2, 0.6]],
  ama: [[25.7, 26.0, 0.32, 0.4], [26.6, 27.3, 0.24, 0.4], [43.1, 44.6, 0.3, 0.4], [60.0, 61.2, 0.3, 0.4], [96.8, 97.2, 0.2, 0.5]],
  pip: [[30.1, 30.4, 0.3, 0.4], [30.9, 31.6, 0.22, 0.4], [47.2, 48.8, 0.3, 0.4], [64.2, 65.8, 0.26, 0.4], [85.0, 86.1, 0.2, 0.5], [121.8, 122.4, 0.3, 0.6]],
  ono: [[84.9, 87.0, 0.44]],
  santa: [[112.9, 113.6, 0.18, 0.5], [116.0, 117.1, 0.32, 0.7], [126.5, 127.2, 0.3, 0.6], [128.6, 129.3, 0.3, 0.6], [130.5, 132.2, 0.3, 0.6], [132.4, 133.2, 0.34, 0.8], [158.7, 161.2, 0.16, 0.8]],
};
const seatK = (t) => 1 - ramp(t, 132.8, 134.3); // Santa: seated until he rises from the bench (lean, then stand)

// ------------------------------------------------------------------ who sings which line (PLAN-B 2.3; only on heard words)
function singersOf(i) {
  if (i === 8) return ['granny'];
  if (i === 9) return ['pip'];
  if (i === 15) return ['teo'];
  if (i === 16) return ['ama'];
  if (i === 18) return ['teo', 'granny'];
  const verse = [23, 27, 31, 39, 43, 47].findIndex((a) => i >= a && i < a + 4);
  if (verse >= 0) {
    const k = i - [23, 27, 31, 39, 43, 47][verse];
    if (k < 3) return [['pip'], ['ama'], ['teo']][k];
    return [HOME, [...HOME, 'ono'], [...HOME, 'nico', 'bea'], HOME, NAMES, NAMES][verse];
  }
  if (i === 51) return ['santa'];
  if (i === 60) return ['granny', 'ono'];
  if (i === 61) return KIDS;
  return i >= 52 ? NAMES : HOME;
}
const SINGS = Object.fromEntries(NAMES.map((n) => [n, DATA.lines.filter((l, i) => singersOf(l.i ?? i).includes(n)).map((l) => [l.start - 0.05, l.end + 0.1])]));
const singing = (n, t) => SINGS[n].some(([a, b]) => t >= a && t < b) && !(n === 'santa' && t > 170.3);
export const XMAS57_SINGERS = singersOf;

// ------------------------------------------------------------------ hand targets (x out to that side, y up, z forward)
const rel = (x, y, z) => (A, side, m) => { // in arm lengths from the shoulder
  const sh = A.pos(`${side}Arm`); const p = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm));
  const head = A.headPoint(); // never through the big head
  if (p.y > head.y - A.headHalf) { const lat = A.dir(m, 0, 0); const c = p.clone().sub(head).dot(lat); if (c < A.headHalf * 1.18) p.addScaledVector(lat, A.headHalf * 1.18 - c); }
  return p;
};
const fromHead = (x, y, z) => (A, side, m) => A.headPoint().add(A.dir(m, 0, 0).multiplyScalar(x * A.headHalf)).add(V(0, y * A.headHalf, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.headHalf));
const chest = (x, dy, z) => (A, side, m) => A.pos('Spine2').add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, dy, 0)).add(A.dir(0, 0, 1).multiplyScalar(z + A.belly));
const toward = (p, k = 0.86) => (A, side) => { const sh = A.pos(`${side}Arm`); return sh.clone().add((typeof p === 'function' ? p(A) : V(...p)).sub(sh).normalize().multiplyScalar(A.arm * k)); };
const spot = (p) => () => V(...p);
const G = {
  joy: rel(0.55, 0.62, 0.25),
  up: rel(0.45, 0.05, 0.45), // hands to shoulder height
  heart: chest(0.025, -0.01, 0.03),
  room: rel(0.82, -0.05, 0.42),
  open: rel(0.75, -0.2, 0.45),
  palms: rel(0.08, -0.34, 0.58),
  wish: (A, side, m, t, u) => chest(0.03, -0.01, 0.07)(A, side, m).lerp(rel(0.36, -0.3, 0.68)(A, side, m), ease(u * 1.7)),
  wave: (A, side, m, t) => rel(0.62 + 0.2 * sin(2 * PI * (t - BEAT0) / BEAT), 0.5, 0.2)(A, side, m),
  clap: (A, side, m, t) => chest(0.02 + 0.09 * beat(t * 2), 0.0, 0.1)(A, side, m),
  sweep: (A, side, m, t, u) => rel(lerp(-0.05, 0.85, ease(u)), -0.15, lerp(0.75, 0.3, u))(A, side, m),
  count: (A, side, m, t) => rel(0.14, -0.4 + 0.3 * bumps(t, [38.84, 39.76, 40.28], 0.55), 0.6)(A, side, m),
  mouth: fromHead(0.12, -0.75, 1.1),
  yawn: fromHead(0.1, -0.6, 1.15),
  cheeks: fromHead(0.8, -0.55, 0.82),
  belly: (A, side, m) => A.pos('Spine').add(A.dir(m, 0, 0).multiplyScalar(0.05)).add(A.dir(0, 0, 1).multiplyScalar(A.belly + 0.02)),
};
const both = (a, b, g) => [a, b, g, 'B'];
const L = (a, b, g) => [a, b, g, 'L'];
const R = (a, b, g) => [a, b, g, 'R'];
const HANDS = {
  granny: [both(36.0, 36.1, G.heart), both(55.0, 57.0, G.room), both(57.75, 59.2, G.heart), R(13.7, 14.9, G.up), both(14.9, 15.6, G.heart), R(52.45, 53.0, G.heart),
    both(134.4, 135.6, G.clap), both(143.4, 144.8, G.clap), both(147.5, 148.8, G.clap), both(157.5, 159.0, G.open), both(159.6, 161.1, G.heart),
    R(167.4, 170.4, G.wave), R(173.9, 178.0, G.wave), R(179.4, 182.2, G.wave)],
  pip: [both(10.7, 11.9, G.clap), L(19.0, 19.01, G.up), both(38.7, 40.7, G.count), both(51.4, 52.0, G.cheeks), both(52.5, 53.1, G.heart), R(56.2, 57.0, G.sweep), both(57.8, 59.1, G.heart),
    both(114.9, 116.0, G.cheeks), both(157.5, 159.0, G.open), both(159.2, 160.6, G.clap), both(164.45, 165.3, G.up), R(167.4, 170.4, G.wave), R(173.8, 178.2, G.wave), R(179.4, 182.2, G.wave)],
  teo: [both(10.75, 12.0, G.clap), R(14.0, 15.1, G.mouth), both(38.8, 40.75, G.count), R(47.1, 48.3, G.mouth), both(51.5, 52.1, G.belly), R(56.3, 57.05, G.sweep), R(57.82, 59.0, G.heart),
    R(101.15, 102.2, toward([-3.9, 0.05, -1.5])), both(157.55, 159.0, G.open), R(167.45, 170.4, G.wave), R(173.9, 178.0, G.wave), R(179.5, 182.3, G.wave)],
  ama: [both(10.8, 11.9, G.clap), both(38.75, 40.65, G.count), R(51.6, 52.3, G.mouth), R(53.1, 54.6, G.up), both(109.6, 109.7, G.cheeks),
    both(157.6, 159.0, G.open), both(161.6, 162.5, G.up), R(167.5, 170.4, G.wave), R(174.0, 178.0, G.wave), R(179.45, 182.2, G.wave)],
  nico: [R(23.8, 25.6, G.wave), both(157.55, 159.0, G.open), both(161.65, 162.6, G.up), R(167.45, 170.4, G.wave), R(173.85, 178.0, G.wave), R(179.5, 182.2, G.wave)],
  ono: [R(23.75, 25.7, G.wave), L(88.85, 90.15, spot([-5.7, 1.3, -4.9])), R(91.9, 92.9, G.wave), both(134.5, 135.5, G.clap), both(143.45, 144.8, G.clap), both(147.55, 148.9, G.clap),
    both(157.6, 159.0, G.open), R(159.6, 160.9, G.heart), R(167.5, 170.4, G.wave), R(174.0, 178.2, G.wave), R(179.5, 182.3, G.wave)],
  bea: [R(23.85, 25.8, G.wave), R(100.0, 100.75, spot([-4.9, 1.32, -0.36])), both(134.55, 135.6, G.clap), both(143.5, 144.85, G.clap), both(147.6, 150.1, G.clap),
    both(157.65, 159.0, G.open), R(167.55, 170.4, G.wave), R(173.95, 178.1, G.wave), R(179.55, 182.3, G.wave)],
  santa: [R(112.0, 113.0, G.yawn), L(113.05, 113.9, spot([-0.55, 0.3, 3.05])), R(118.45, 119.4, G.mouth), both(120.5, 121.7, G.belly), R(122.55, 123.9, spot([-0.45, 0.72, 3.7])),
    both(156.3, 157.4, G.belly), both(161.9, 163.3, G.belly), R(167.4, 168.2, G.wave)],
};
// refrains: hands open from the chest on every "wish"; hands to shoulder height on "year"
const REFRAIN_SWAY = []; const REFRAIN_BOUNCE = [];
for (const line of DATA.lines) {
  if (!/Refrain/.test(line.section)) continue;
  const who = singersOf(line.i);
  for (const w of line.words) {
    const word = w.w.toLowerCase().replace(/[^a-z]/g, '');
    if (word === 'wish') for (const n of (line.i === 51 ? ['santa'] : who)) HANDS[n].push(both(w.start - 0.15 + (n === 'teo' && line.i < 2 ? 0.5 : 0), w.start + 0.85, G.wish));
    if (word === 'year') for (const n of who) HANDS[n].push(both(w.start - 0.12, w.start + 0.45, G.up));
    if (word === 'christmas') REFRAIN_SWAY.push(w.start);
    if (word === 'happy') REFRAIN_BOUNCE.push(w.start);
  }
}

// ------------------------------------------------------------------ props: where each one is, and who holds it
const at = (x, y, z, more) => ({ at: V(x, y, z), ...more });
const hide = { hide: true };
const by = (who, hand, carry, more) => ({ by: who, hand, carry, ...more }); // carry: a hand target, or (t) => hand target
const on = (prop, x, y, z) => ({ on: prop, off: V(x, y, z) });
const TRAY0 = [-0.92, 0.46, -12.12]; const TRAYC = [0.02, 0.46, -12.38]; // beside the oven side, then in the middle for decorating
const onTray = (dx) => on('tray', dx, 0.014, -0.02);
const HOME_AT = { home: true };
const HOLD1 = rel(0.12, -0.48, 0.66); // one thing in one hand, in front of the belly
const HOLD2 = chest(0.075, -0.06, 0.11);
const BASKET = chest(0.19, -0.05, 0.13);
const BELLH = rel(0.22, -0.4, 0.62);
const mix = (a, b, k) => Object.assign((t) => (A, side, m) => a(A, side, m, t, 0).lerp(b(A, side, m, t, 0), k(t)), { timed: true });
const PALM = V(0, 0, 0);
const bellDown = V(0, -0.09, 0);
const bagDown = V(0, -0.085, 0); const packDown = V(0, -0.035, 0);
/** ringing: a quick swing on each strike that settles */
const RINGS = [136.0, 138.0, 140.02, 142.12, 143.1, 145.16, 147.22, 150.32, 163.3, 164.86, 174.56, 177.35, 180.13];
const ringAt = (t, lag) => RINGS.reduce((v, s) => { const u = t - s - lag + 0.06; return u > 0 && u < 0.9 ? v + sin(u * 2 * PI * 3.3) * exp(-u * 4) : v; }, 0);
const ringUp = (t) => RINGS.reduce((v, s) => max(v, span(t, s - 0.55, s + 0.95, 0.4)), 0);
const bellCarry = (lag) => Object.assign((t) => (A, side, m) => rel(0.2, -0.58, 0.45)(A, side, m).lerp(BELLH(A, side, m).add(V(0, 0.02 * A.arm, 0)), ringUp(t)).add(A.dir(1, 0, 0).multiplyScalar(ringAt(t, lag) * 0.07)), { timed: true });
const BELL = (who, lag) => by(who, 'R', bellCarry(lag), { off: bellDown });
const showK = 1.25; // pitch of a cookie held up to the lens
/** the set pulls the rope's knot down on 19.0, 21.1 and 23.3 */
const ropePull = (t) => [19.0, 21.1, 23.3].reduce((v, s) => max(v, sin(PI * clamp((t - s + 0.35) / 0.7))), 0) * 0.14;

const PROPS = {
  doughBowl: [[0, HOME_AT], [7.4, by('granny', 'B', chest(0.17, -0.16, 0.14), { off: V(0, -0.07, 0) })], [10.6, at(-0.86, 0.46, -12.4)]],
  tray: [[0, HOME_AT], [34.0, at(...TRAY0, { cut: true })], [34.6, by('granny', 'B', chest(0.23, -0.12, 0.17), { off: V(0, -0.012, 0.05) })], [37.2, at(-2.05, 0.66, -13.2, { blend: 0.45 })], [41.4, by('granny', 'B', chest(0.23, -0.1, 0.18), { off: V(0, -0.012, 0.05), blend: 0.45 })], [42.4, at(...TRAYC, { cut: true })], [59.26, at(...TRAY0, { cut: true })]],
  cookieHeart: [[0, hide], [27.1, at(-0.62, 0.462, -12.48)], [32.3, by('ama', 'R', mix(HOLD1, rel(0.34, -0.14, 0.66), (t) => span(t, 32.5, 33.95, 0.45)), { pitch: showK })], [34.0, { ...onTray(-0.13), cut: true }], [57.4, by('ama', 'B', chest(0.028, -0.02, 0.05), { pitch: showK })], [59.26, hide]],
  cookieTree: [[0, hide], [29.22, at(-0.26, 0.462, -12.48)], [32.35, by('teo', 'R', mix(HOLD1, rel(0.34, -0.12, 0.66), (t) => span(t, 32.6, 33.95, 0.45)), { pitch: showK })], [34.0, { ...onTray(0), cut: true }], [59.26, hide]],
  cookieStar: [[0, hide], [31.36, at(0.72, 0.462, -12.48)], [32.4, by('pip', 'R', mix(HOLD1, rel(0.34, -0.1, 0.66), (t) => span(t, 32.7, 33.95, 0.45)), { pitch: showK })], [34.0, { ...onTray(0.13), cut: true }],
    [52.9, by('pip', 'R', mix(HOLD1, rel(0.72, 0.42, 0.42), (t) => span(t, 53.25, 55.6, 0.5)), { pitch: showK })], [56.0, onTray(0.13)], [59.26, hide],
    [117.9, by('santa', 'R', rel(0.16, -0.42, 0.62), { pitch: showK })], [123.9, hide]],
  cutterHeart: [[0, at(-0.78, 0.46, -12.52)], [25.9, by('ama', 'R', HOLD1)], [27.1, at(-0.62, 0.466, -12.48)], [27.5, at(-0.78, 0.46, -12.52, { blend: 0.4 })], [34.0, hide]],
  cutterTree: [[0, at(-0.04, 0.46, -12.52)], [28.2, by('teo', 'R', HOLD1)], [29.22, at(-0.26, 0.466, -12.48)], [29.6, at(-0.04, 0.46, -12.52, { blend: 0.4 })], [34.0, hide]],
  cutterStar: [[0, at(0.92, 0.46, -12.53)], [30.3, by('pip', 'R', HOLD1)], [31.36, at(0.72, 0.466, -12.48)], [31.75, at(0.92, 0.46, -12.53, { blend: 0.4 })], [34.0, hide]],
  bagPink: [[0, HOME_AT], [42.4, at(-0.34, 0.46, -12.54)], [43.3, by('ama', 'R', mix(HOLD1, toward([-0.11, 0.6, -12.4], 0.92), (t) => span(t, 43.6, 44.9, 0.4)), { pitch: 0.4, off: bagDown })], [45.3, at(-0.34, 0.46, -12.54)]],
  bagGreen: [[0, HOME_AT], [42.4, at(0.27, 0.46, -12.55)], [45.3, by('teo', 'R', mix(HOLD1, toward([0.02, 0.6, -12.4], 0.92), (t) => span(t, 45.75, 46.95, 0.4)), { pitch: 0.4, off: bagDown })], [47.0, at(0.27, 0.46, -12.55)]],
  bagYellow: [[0, HOME_AT], [42.4, at(0.48, 0.46, -12.54)], [47.4, by('pip', 'R', mix(HOLD1, toward([0.15, 0.6, -12.4], 0.92), (t) => span(t, 47.85, 49.1, 0.4)), { pitch: 0.4, off: bagDown })], [49.6, at(0.48, 0.46, -12.54)]],
  basket: [[0, HOME_AT], [59.26, at(0.02, 0.46, -12.38)], [65.75, by('pip', 'B', BASKET, { off: V(0, -0.155, 0), lead: 1.6 })], [122.4, at(-2.0, 0, 4.6, { lead: 1.0 })]],
  bundleRed: [[0, hide], [59.26, at(-0.36, 0.46, -12.52)], [60.25, by('ama', 'B', HOLD2, { off: packDown })], [61.1, on('basket', -0.09, 0.09, 0)],
    [84.55, by('pip', 'R', mix(HOLD1, rel(0.02, -0.1, 0.85), (t) => ramp(t, 84.85, 85.2)), { off: packDown })], [86.05, by('ono', 'R', mix(HOLD1, fromHead(0.2, -0.95, 1.2), (t) => span(t, 86.7, 88.2, 0.5)), { off: packDown })], [101.2, hide]],
  bundleGreen: [[0, hide], [59.26, at(0.0, 0.46, -12.56)], [62.4, by('teo', 'B', HOLD2, { off: packDown })], [63.3, on('basket', 0, 0.11, 0)],
    [114.3, by('teo', 'B', HOLD2, { off: packDown })], [116.65, by('santa', 'B', chest(0.09, -0.14, 0.12), { off: packDown })], [117.8, at(-0.72, 0.4, 3.52)]],
  bundleYellow: [[0, hide], [59.26, at(0.36, 0.46, -12.52)], [64.4, by('pip', 'B', HOLD2, { off: packDown })], [65.3, on('basket', 0.09, 0.09, 0)],
    [97.0, by('ama', 'B', mix(HOLD2, chest(0.075, -0.04, 0.22), (t) => ramp(t, 97.2, 98.6)), { off: packDown, lead: 1.3 })], [98.3, by('nico', 'B', HOLD2, { off: packDown })], [101.3, hide]],
  lantern: [[0, HOME_AT], [65.7, by('granny', 'R', rel(0.42, -0.55, 0.45), { off: V(0, -0.265, 0) })], [117.35, at(-3.42, 0, 4.25)]],
  broom: [[0, { sweep: 'ono' }], [83.0, at(-6.15, 0, -4.85, { blend: 0.5 })]],
  wreath: [[0, by('bea', 'B', chest(0.15, -0.08, 0.18), { off: V(0, -0.21, 0) })], [9.0, { home: true, blend: 0.35 }]],
  bell1: [[0, hide], [126.4, by('santa', 'R', BELLH, { off: bellDown, from: 'belt' })], [127.05, BELL('teo', 0.0)]],
  bell2: [[0, hide], [128.55, by('santa', 'R', BELLH, { off: bellDown, from: 'belt' })], [129.12, BELL('pip', 0.05)]],
  bell3: [[0, hide], [130.3, by('santa', 'R', BELLH, { off: bellDown, from: 'belt' })], [130.95, BELL('ama', 0.09)]],
  bell4: [[0, hide], [132.4, by('santa', 'R', BELLH, { off: bellDown, from: 'belt' })], [133.0, BELL('nico', 0.03)]],
};
const JUMPS = [34.0, 42.4, 59.26, CUT];
const ICED = { cookieHeart: [43.95, 44.6], cookieTree: [46.1, 46.75], cookieStar: [48.2, 48.85] };

// ------------------------------------------------------------------ faces
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const blinks = (t, seed) => { const i = floor(t / 3.7); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.7 + noise(k, seed) * 2.4; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const SMILE = { pip: 0.66, teo: 0.56, ama: 0.4, nico: 0.3, granny: 0.6, ono: 0.3, bea: 0.55, santa: 0.45 };
const WONDER = [[41.6, 43.0], [53.5, 55.2], [70.5, 72.2], [109.6, 112.6], [126.5, 127.6], [136.0, 137.4], [140.0, 143.0], [150.9, 156.0], [166.4, 167.6]];
const JOY = [11.0, 19.0, 33.5, 41.9, 55.0, 86.9, 97.9, 116.9, 120.6, 127.1, 129.2, 131.4, 142.2, 160.6, 171.9];
const LAUGH = [51.4, 51.95, 120.5, 121.05, 158.55, 159.05];
function faceOf(t, seed, n, { joy = 0, sad = 0, wonder = 0, tender = 0, hello = 0, voice = 0, sleepy = 0, gape = 0, mouth = null }) {
  const i = floor(t / 6.3); const twice = i * 6.3 + 1.5 + noise(i, seed + 9) * 3;
  const shut = max(blinks(t, seed), noise(i, seed + 4) > 0.55 ? max(hit(t, twice, 0.17), hit(t, twice + 0.24, 0.17)) : 0, sleepy);
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = clamp((SMILE[n] + held(t, seed + 5, 3.1) * 0.14 + joy * 0.45 + hello * 0.3 + tender * 0.05) * (1 - talk * 0.22) * (1 - sad) * (1 - wonder * 0.45));
  const asym = held(t, seed + 8, 4.4) * 0.07;
  const lift = voice * (0.34 + 0.1 * held(t, seed + 6, 1.7)); // brows ride the voice
  const w = {
    eyeBlinkLeft: max(shut, sad * 0.2), eyeBlinkRight: max(shut, sad * 0.2),
    eyeSquintLeft: (0.05 + joy * 0.42 + tender * 0.12) * (1 - wonder), eyeSquintRight: (0.05 + joy * 0.42 + tender * 0.12) * (1 - wonder),
    cheekSquintLeft: (0.15 + joy * 0.55 + hello * 0.2) * (1 - sad), cheekSquintRight: (0.15 + joy * 0.55 + hello * 0.2) * (1 - sad),
    eyeWideLeft: wonder * 0.45, eyeWideRight: wonder * 0.45,
    browOuterUpLeft: clamp(0.12 + wonder * 0.6 + joy * 0.32 + hello * 0.45 + lift) * (1 - sad), browOuterUpRight: clamp(0.12 + wonder * 0.6 + joy * 0.32 + hello * 0.45 + lift + asym) * (1 - sad),
    browInnerUp: clamp(0.05 + wonder * 0.55 + tender * 0.26 + lift * 0.55 + sad * 0.8),
    mouthSmileLeft: clamp(sm * (1 + asym)), mouthSmileRight: clamp(sm * (1 - asym)), mouthFrownLeft: sad * 0.45, mouthFrownRight: sad * 0.45,
    jawOpen: clamp(wonder * 0.14 + joy * (0.05 + 0.05 * abs(sin(t * 10 + seed))) + gape), viseme_O: wonder * 0.2 + gape * 0.3,
  };
  if (mouth) { Object.assign(w, mouth); w.viseme_O = mouth.viseme_O || 0; w.viseme_U = mouth.viseme_U || 0; }
  return w;
}

// ------------------------------------------------------------------ gaze: [from t, target] (name = that head, '@prop', array = point, 'cam')
const SKY = [1.5, 5.5, -5]; const TREE = [0.8, 2.6, 1.6]; const STAR = [0.8, 4.75, 1.6]; const PRINTS = [-3.9, 0.05, -1.5]; const BELLCOTE = [0.8, 3.6, -12];
const EXIT = 'santa'; const HIGH = [-1.2, 5.5, 9]; // the glade's sky, over the lens side so a look up keeps the face in view
const GAZE = {
  granny: [[0, '@doughBowl'], [6.5, '@doughBowl'], [10.9, 'pip'], [11.8, 'ama'], [13.3, 'teo'], [15.6, 'cam'], [19.2, BELLCOTE], [21.0, 'cam'], [27.0, 'ama'], [29.0, 'teo'], [31.2, 'pip'], [32.4, 'cam'], [34.6, '@tray'], [36.5, [-1.9, 0.75, -13.2]], [37.6, 'pip'], [39.3, 'teo'], [41.0, [-1.9, 0.75, -13.2]], [42.6, 'ama'], [45.8, 'teo'], [47.6, 'pip'], [49.5, 'cam'], [51.2, 'teo'], [53.4, SKY], [55.0, 'cam'], [57.7, 'teo'], [59.4, 'ama'], [62, 'teo'], [64.6, 'pip'], [66, 'cam'], [68, [-1.4, 1.0, -7.2]], [70.4, [-1.4, 2.4, -7.2]], [72.4, 'pip'], [76, 'cam'], [82, 'ono'], [85, 'pip'], [87, 'ono'], [90, 'cam'], [93, 'ama'], [97.2, 'nico'], [100.2, 'bea'], [101.3, 'teo'], [105.6, [-3.7, 0.4, 1]], [110.4, 'santa'], [116, 'teo'], [118, 'santa'], [124.4, 'ono'], [126.8, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [145.5, 'cam'], [147.8, 'cam'], [151, HIGH], [153.2, 'teo'], [156.2, 'cam'], [159.2, 'ono'], [163.3, 'cam'], [166.4, HIGH], [167.4, 'cam'], [170.4, EXIT]],
  pip: [[0, 'pup'], [3, 'cam'], [7, 'granny'], [10.6, '@doughBowl'], [12.8, 'teo'], [15, '@rope'], [19.2, BELLCOTE], [20.2, 'cam'], [23.7, [-6, 1.2, -4.3]], [25.6, 'ama'], [28, 'teo'], [30, '@cutterStar'], [32.4, '@cookieStar'], [32.9, 'cam'], [34.5, 'granny'], [37.6, 'cam'], [40.9, [-1.9, 0.75, -13.2]], [42.8, 'ama'], [45.5, 'teo'], [47.6, '@cookieStar'], [49.3, 'cam'], [51.3, 'teo'], [52.6, 'ama'], [53.4, '@cookieStar'], [54.4, SKY], [55.1, 'granny'], [57.8, 'ama'], [59.4, 'ama'], [62, 'teo'], [64, '@basket'], [66, 'cam'], [68, 'granny'], [70.4, [-1.4, 2.4, -7.2]], [72.4, 'cam'], [78, 'teo'], [83.2, 'ono'], [89.5, [-5.75, 1.55, -5.05]], [90.6, 'ono'], [92.8, 'ama'], [97, 'nico'], [99.5, 'ama'], [101.3, PRINTS], [104, [-3.8, 0.2, 2]], [110, 'santa'], [114, 'teo'], [118, 'santa'], [122.6, 'clover'], [124.3, 'ono'], [126.9, 'santa'], [129.1, '@bell2'], [130.4, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [145.3, 'cam'], [147.4, 'cam'], [151, HIGH], [154.5, 'granny'], [156.2, 'cam'], [159.3, 'teo'], [163.3, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  teo: [[0, 'pip'], [6, 'pup'], [9, 'granny'], [10.8, '@doughBowl'], [13.9, 'granny'], [15.4, 'cam'], [19.2, BELLCOTE], [20.4, 'cam'], [25.6, 'pip'], [28.2, '@cutterTree'], [30.2, 'pip'], [32.4, '@cookieTree'], [33, 'cam'], [34.7, 'granny'], [38.6, 'cam'], [41.3, [-1.9, 0.75, -13.2]], [42.8, 'ama'], [45.4, '@cookieTree'], [47.2, 'cam'], [50.9, 'cam'], [52.6, 'pip'], [53.6, '@cookieStar'], [54.6, SKY], [55.3, 'granny'], [57.6, 'cam'], [59.5, 'ama'], [62.3, '@bundleGreen'], [65, 'pip'], [68, '@basket'], [70.4, [-1.4, 2.4, -7.2]], [73, '@basket'], [78, 'cam'], [84, 'ono'], [88, '@bundleGreen'], [92, 'ama'], [97.3, 'nico'], [99.7, 'pup'], [101.1, PRINTS], [102.3, [-3.8, 0, 3]], [109.6, 'santa'], [113.7, '@bundleGreen'], [116.3, 'santa'], [118, 'santa'], [122.6, 'clover'], [125, 'santa'], [127, '@bell1'], [128, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.3, 'cam'], [145.6, 'cam'], [151, HIGH], [155, 'santa'], [160.5, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  ama: [[0, 'teo'], [6.5, 'granny'], [10.8, '@doughBowl'], [13.2, 'teo'], [16, 'cam'], [19.2, BELLCOTE], [21.2, 'cam'], [25.6, '@cutterHeart'], [27.5, 'pip'], [30, 'pip'], [32.4, '@cookieHeart'], [33.1, 'cam'], [34.7, 'granny'], [38.6, 'teo'], [41.3, [-1.9, 0.75, -13.2]], [42.8, '@cookieHeart'], [45.4, 'teo'], [49.3, 'cam'], [51.3, 'teo'], [53.1, SKY], [55.3, 'granny'], [57.6, 'cam'], [59.4, '@bundleRed'], [61.6, 'teo'], [64.6, 'pip'], [68, 'pip'], [70.5, [-1.4, 2.4, -7.2]], [73, 'cam'], [80, 'teo'], [84.5, 'ono'], [90, 'pip'], [97, 'nico'], [99.8, 'bea'], [101.4, PRINTS], [104, [-3.8, 0.2, 2]], [110.4, 'santa'], [118, 'santa'], [122.6, 'clover'], [125, 'bea'], [127, 'teo'], [129.2, 'pip'], [130.5, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  nico: [[0, 'kitten'], [4, 'bea'], [9, 'kitten'], [18, [0.8, 1.4, -12]], [23.8, 'cam'], [26, 'kitten'], [34, 'bea'], [42, 'kitten'], [51, [0.5, 1.0, -12]], [60, 'kitten'], [76, 'ono'], [84, 'kitten'], [93.5, 'ama'], [97.8, '@bundleYellow'], [99, 'ama'], [101.3, 'teo'], [111, 'santa'], [123, 'santa'], [132.9, '@bell4'], [133, 'santa'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  ono: [[0, [-5.3, 0, -3.9]], [17.5, [0.8, 1.4, -12]], [23.72, 'cam'], [26.2, [-5.3, 0, -3.9]], [42, [-5.3, 0, -3.9]], [76, 'granny'], [83.2, 'pip'], [86.1, '@bundleRed'], [88.2, [-5.75, 1.55, -5.05]], [90.6, 'pip'], [93, 'granny'], [101.5, [-3.8, 0, -1]], [112, [-3.8, 0, 4]], [121, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [159.3, 'granny'], [163.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  bea: [[0, '@wreath'], [12, 'nico'], [16.9, [0.8, 1.4, -12]], [23.72, 'cam'], [26.2, '@wreath'], [34, 'nico'], [40, '@wreath'], [51, [0.5, 1.0, -12]], [60, 'nico'], [93, 'ama'], [97, 'nico'], [100, [-4.9, 1.35, -0.35]], [101, 'granny'], [112, [-3.8, 0, 3]], [125, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  santa: [[0, [-0.5, 0.1, 3.0]], [110.5, 'teo'], [111.9, [-0.5, 0.2, 3.0]], [114.4, 'teo'], [117.9, '@cookieStar'], [119.4, 'cam'], [121, 'teo'], [122.4, 'clover'], [124.4, 'ono'], [126.3, 'teo'], [128.4, 'pip'], [130.2, 'ama'], [131.9, 'nico'], [133.2, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [145.6, 'cam'], [151, HIGH], [156.2, 'cam'], [158.9, 'teo'], [161.8, 'cam'], [166.4, HIGH], [167.4, 'cam'], [170.6, [8, 1.0, 3.8]]],
};

// ------------------------------------------------------------------ dancing, habits
const DANCE = [[16.9, 25.5, 0.3], [25.5, 34, 0.2], [42.4, 50.9, 0.12], [55.0, 57.2, 0.3], [134.3, 142.6, 0.45], [142.6, 150.9, 1], [156.1, 167.4, 0.4], [167.4, 171.0, 0.6], [173.3, 182.0, 0.9]];
const danceAt = (t) => DANCE.reduce((m, [a, b, k]) => max(m, k * span(t, a, b, 0.7)), 0);
const STYLE = {
  pip: { bounce: 1, sway: 1, late: 0, swing: 0.34, lag: 0, arms: 'swing' }, teo: { bounce: 1.35, sway: 0.7, late: 0.04, swing: 0.4, lag: 0.16, arms: 'flap' },
  ama: { bounce: 0.8, sway: 1.2, late: 0.05, swing: 0.3, lag: 0.07, arms: 'skirt' }, nico: { bounce: 0.75, sway: 0.7, late: 0.08, swing: 0.26, lag: 0.2, arms: 'clap' },
  granny: { bounce: 0.6, sway: 1.1, late: 0.05, swing: 0.22, lag: 0.09, arms: 'clap' }, ono: { bounce: 0.4, sway: 0.8, late: 0.09, swing: 0.2, lag: 0.18, arms: 'low' },
  bea: { bounce: 0.65, sway: 0.9, late: 0.06, swing: 0.26, lag: 0.12, arms: 'swing' }, santa: { bounce: 1.1, sway: 0.9, late: 0.07, swing: 0.24, lag: 0.13, arms: 'belly' },
};
const seedOf = (n, a, m) => (n.charCodeAt(0) * 7 + n.length * 13 + floor(a * 10) + (m > 0 ? 0 : 41)) % 997;
const spring = (x) => (x <= 0 ? 0 : x >= 2 ? 1 : 1 - exp(-5 * x) * (cos(4.6 * x) + 1.087 * sin(4.6 * x)));
/** hands held near the middle point forward and a little up, side by side, so the fingers never cross */
function sideBySide(A, side, m) {
  const wrist = A.pos(`${side}Hand`); const own = wrist.clone().sub(A.pos('Hips')).dot(A.dir(1, 0, 0)) * m;
  const up = wrist.y - A.pos('Spine2').y;
  const front = wrist.clone().sub(A.pos('Spine2')).dot(A.dir(0, 0, 1));
  let k = clamp((0.11 - own) / 0.05) * clamp((front - A.belly * 0.6) / 0.05) * clamp((0.16 - up) / 0.08); k = k * k * (3 - 2 * k);
  if (k < 1e-3) return;
  const now = A.pos(`${side}HandIndex1`).sub(wrist).normalize(); const want = A.dir(-m * 0.06, 0.6, 0.8).normalize();
  const turn = new THREE.Quaternion().setFromUnitVectors(now, want);
  turn.slerp(new THREE.Quaternion(), 1 - k);
  A.worldTurn(A.b[`${side}Hand`], turn);
}
/** resting habits, changed every few seconds */
const HABITS = { pip: ['clasp', 'loose', 'hips'], teo: ['loose', 'clasp', 'hips'], ama: ['loose', 'clasp', 'loose'], nico: ['clasp', 'loose', 'loose'], granny: ['clasp', 'skirt', 'heart'], ono: ['pockets', 'loose', 'clasp'], bea: ['loose', 'hips', 'clasp'], santa: ['belly', 'loose', 'belt'] };
function habit(A, name, side, m) {
  const hips = A.pos('Hips'); const q = (x, y, z) => hips.clone().add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z));
  const sh = A.pos(`${side}Arm`); const loose = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.28 + 0.026 * A.height)).add(V(0, -A.arm * 0.925, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * 0.17));
  if (name === 'clasp') return q(0.042, 0.1, A.belly + 0.045);
  if (name === 'skirt') return q(A.belly + 0.05, -0.06, A.belly * 0.65);
  if (name === 'pockets') return q(A.belly * 0.85, 0.02, A.belly * 0.85);
  if (name === 'hips') return q(A.belly + 0.06, 0.14, 0.02);
  if (name === 'belt') return q(A.belly * 0.55, 0.1, A.belly + 0.03);
  if (name === 'belly') return m > 0 ? q(0.05, 0.3, A.belly + 0.04) : loose;
  if (name === 'heart') return m > 0 ? loose : chest(0.02, -0.02, 0.04)(A, side, m);
  return loose;
}
function idlePose(A, n, side, m, t, seed) {
  const list = HABITS[n]; const every = 6.8 + (seed % 5) * 0.7; const x = (t + seed * 1.9) / every; const i = floor(x);
  const pick = (k) => list[(((k + seed) % list.length) + list.length) % list.length];
  const a = habit(A, pick(i - 1), side, m), b = habit(A, pick(i), side, m); const w = ease(clamp((x - i) * every / 1.0 - (m < 0 ? 0.12 : 0)));
  const out = a.distanceTo(b) * sin(PI * w) * 0.35; // swing clear of the body while changing
  return a.lerp(b, w).addScaledVector(A.dir(m, 0, 0), out);
}
function danceArm(A, kind, side, m, t, p) {
  const sh = A.pos(`${side}Arm`); const q = (x, y, z) => sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm));
  if (kind === 'clap') return A.pos('Spine2').add(A.dir(m, 0, 0).multiplyScalar(0.018 + 0.1 * abs(sin(p)))).add(V(0, -0.02, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.belly + 0.11));
  if (kind === 'flap') return q(0.66, -0.34 + 0.22 * sin(2 * p), 0.2);
  if (kind === 'skirt') return q(0.45 + 0.08 * sin(p) * m, -0.72, 0.16);
  if (kind === 'low') return q(0.14, -0.9, 0.14 + 0.08 * sin(p));
  if (kind === 'belly') return q(0.1 + 0.05 * sin(2 * p), -0.62, 0.55);
  return q(0.3 + 0.32 * sin(p) * m, -0.55 + 0.1 * cos(2 * p), 0.45);
}
/** the pup's tummy was partly bound to its legs: keep leg weights on the legs only */
function firmBelly(A) {
  A.holder.updateMatrixWorld(true);
  const v = V();
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    o.geometry = o.geometry.clone();
    const g = o.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const names = o.skeleton.bones.map((b) => b.name); const torso = { front: names.indexOf('Chest'), rear: names.indexOf('Hips') };
    const out = new Float32Array(sw.count * 4);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); o.localToWorld(v);
      for (let k = 0; k < 4; k++) out[i * 4 + k] = sw.getComponent(i, k);
      let moved = 0;
      for (let k = 0; k < 4; k++) {
        const bone = names[si.getComponent(i, k)] || ''; const w = out[i * 4 + k];
        if (!w || !/^(Front|Rear)/.test(bone) || v.y < 0.05) continue;
        const paw = A.restPos[`${bone.startsWith('Front') ? 'FrontPaw' : 'RearPaw'}${bone.slice(-1)}`];
        if (!paw) continue;
        const d = hypot(v.x - paw.x, v.z - max(paw.z, min(paw.z + 0.04, v.z)));
        const keep = clamp(1 - (d - 0.04) / 0.025);
        out[i * 4 + k] = w * keep; moved += w * (1 - keep);
      }
      if (moved <= 0.001) continue;
      const to = v.z > 0 ? torso.front : torso.rear;
      let slot = -1; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === to) slot = k;
      if (slot < 0) for (let k = 0; k < 4; k++) if (out[i * 4 + k] < 0.001) { slot = k; si.setComponent(i, k, to); break; }
      if (slot < 0) { slot = 0; for (let k = 1; k < 4; k++) if (out[i * 4 + k] < out[i * 4 + slot]) slot = k; moved += out[i * 4 + slot]; out[i * 4 + slot] = 0; si.setComponent(i, slot, to); }
      out[i * 4 + slot] += moved;
    }
    g.setAttribute('skinWeight', new THREE.BufferAttribute(out, 4)); si.needsUpdate = true;
  });
}

// ------------------------------------------------------------------ the stage
export class Xmas57Stage {
  static async create() {
    const url = (n) => `/media/episode-57-cast/${n}.glb`;
    const people = await Promise.all(SPECS.map(async ([n, h, hr]) => {
      const g = await loadGLTF(url(n));
      const a = new Person(clone(g.scene), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53;
      const P = a.restPos;
      a.thigh = P.LeftUpLeg.distanceTo(P.LeftLeg); a.shin = P.LeftLeg.distanceTo(P.LeftFoot); a.leg = a.thigh + a.shin; a.jointY = P.LeftUpLeg.y;
      a.ankle = P.LeftFoot.y; a.hipY = P.Hips.y; a.hipX = abs(P.LeftUpLeg.x); a.shoulderX = abs(P.LeftArm.x); a.shoulderY = P.LeftArm.y; a.arm = P.LeftArm.distanceTo(P.LeftForeArm) + P.LeftForeArm.distanceTo(P.LeftHand);
      const top = h * hr * 0.46;
      a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.metalness = 0; });
      measureBody(a);
      // how far the front of the body really stands out, measured on the model
      const bands = a.body.band.filter((_, i) => { const y = (i + 0.5) / a.body.band.length * a.body.top; return y > a.hipY && y < a.shoulderY - 0.05; });
      a.belly = max(0.05, ...bands.map((q) => q.f));
      return a;
    }));
    const s = new Xmas57Stage();
    s.set = buildXmas57(); s.group = s.set.group;
    const ground = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    s.ground = ground;
    s.J = journeys(ground);
    s.turns = Object.fromEntries(Object.entries(s.J).map(([n, j]) => [n, turnTable(j)]));
    s.pivots = Object.fromEntries(Object.entries(s.turns).map(([n, a]) => [n, pivotSegments(a)]));
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    for (const a of people) s.group.add(a.holder);
    s.pets = { pup: await Actor.load(url('pup'), 'pup'), kitten: await Actor.load(url('kitten'), 'kitten') };
    for (const p of Object.values(s.pets)) s.group.add(p.holder);
    firmBelly(s.pets.pup);
    s.deer = new Deer({ scale: 0.8, coat: '#c98a52', pale: '#fdf0dc', seed: 7 }); s.group.add(s.deer.group); harness(s.deer);
    s.beltBells = []; s.actors.santa.obj.traverse((o) => { if (/bell/i.test(o.name) && !o.isBone && !/bells?_?belt$|string/i.test(o.name)) s.beltBells.push(o); });
    s.beltBells = s.beltBells.filter((o) => { for (let p = o.parent; p; p = p.parent) if (s.beltBells.includes(p)) return false; return true; }).sort((a, b) => a.name.localeCompare(b.name));
    s.nose = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: '#3fae5a', roughness: 0.6 })); s.nose.scale.set(0.024, 0.02, 0.016); s.group.add(s.nose);
    s.props = {};
    for (const name of [...Object.keys(PROPS), 'rope']) {
      let p = s.set.props?.[name];
      if (!p) { console.warn('xmas57: set has no prop', name); p = { group: new THREE.Group() }; s.group.add(p.group); }
      s.group.updateMatrixWorld(true);
      s.props[name] = { src: p, obj: p.group, home: p.group.getWorldPosition(V()), homeQ: p.group.getWorldQuaternion(new THREE.Quaternion()) };
    }
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {};
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.6 + clamp(u / D) * 0.4;
    const to = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = to(c.from, c.to); const look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  heading(n, t) { return sample(this.turns[n], t); }

  /** where a person stands at time t (Santa slides from the bench to his feet as he rises) */
  rootOf(n, t) {
    const p = this.J[n].at(t).p.clone();
    if (n === 'santa' && t < 170.4) { const k = seatK(t); p.x = lerp(STAND[0], BENCH[0], k); p.z = lerp(STAND[1], BENCH[1], k); }
    return p;
  }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'pup' || v === 'kitten') return this.pets[v].holder.position.clone().add(V(0, 0.3, 0));
    if (v === 'clover') return this.deer.group.position.clone().add(V(0, 0.85, 0));
    if (v[0] === '@') return this.props[v.slice(1)].obj.getWorldPosition(V());
    return this.actors[v].headPoint();
  }

  lookTarget(A, t, keys, cam) {
    const from = A.headPoint();
    let cur = this.point(keys[0][1], t, cam).clone().sub(from);
    for (let i = 1; i < keys.length; i++) {
      const [when, v] = keys[i]; if (t <= when) break;
      const w = ramp(t, when, when + 0.7); const b = this.point(v, t, cam).clone().sub(from);
      if (w >= 1) { cur = b; continue; }
      const q = new THREE.Quaternion().setFromUnitVectors(cur.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
      const len = lerp(cur.length(), b.length(), w); cur.normalize().applyQuaternion(q).multiplyScalar(len);
    }
    return cur.add(from);
  }

  // ---------------------------------------------------------------- props
  shoulderAt(n, t) { return this.actors[n].shoulderY - down(t, CROUCH[n] || []) - (n === 'santa' ? seatK(t) * (this.actors[n].jointY - 0.43) : 0) + this.rootOf(n, t).y; }

  /** the point two people meet at to pass something on, shared by their arm lengths */
  meet(a, b, t) {
    const A = this.actors[a], B = this.actors[b]; const pa = this.rootOf(a, t), pb = this.rootOf(b, t);
    const p = pa.lerp(pb, A.arm / (A.arm + B.arm));
    p.y = max(0.35, min(this.shoulderAt(a, t), this.shoulderAt(b, t)) - 0.07);
    return p;
  }

  /** where a resting prop sits at time t */
  restPos(name, spec, t) {
    if (spec.at) return spec.at.clone();
    if (spec.home) return this.props[name].home.clone();
    if (spec.on) { const base = this.basePose(spec.on, t); return spec.off.clone().applyQuaternion(base.q).add(base.p); }
    return null;
  }

  /** where the tray or basket is at time t: its drawn place while it rides along, else worked out from who holds it */
  basePose(name, t) {
    if (this.drawn === t) { const o = this.props[name].obj; return { p: o.getWorldPosition(V()), q: o.getWorldQuaternion(new THREE.Quaternion()) }; }
    const keys = PROPS[name]; let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
    const spec = keys[i][1];
    if (!spec.by) return { p: spec.home ? this.props[name].home.clone() : spec.at.clone(), q: new THREE.Quaternion() };
    const A = this.actors[spec.by]; const h = this.heading(spec.by, t); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), h);
    return { p: V(sin(h), 0, cos(h)).multiplyScalar(A.belly + 0.13).add(this.rootOf(spec.by, t)).add(V(0, A.shoulderY * 0.5, 0)), q };
  }

  /** which hands reach for, or carry, which thing */
  handsOf(t) {
    const info = Object.fromEntries(NAMES.map((n) => [n, { reach: {}, carry: {}, grip: {} }]));
    const sidesOf = (hand) => (hand === 'B' ? ['Left', 'Right'] : [hand === 'L' ? 'Left' : 'Right']);
    const addReach = (n, side, to, w) => {
      if (w <= 0.001) return;
      const r = (info[n].reach[side] ||= { to: V(), w: 0, sum: V(), k: 0 });
      r.sum.addScaledVector(to, w * w); r.k += w * w; r.to.copy(r.sum).multiplyScalar(1 / r.k); r.w = max(r.w, w);
    };
    const reach = (spec, pos, w) => {
      if (w <= 0.001) return;
      const A = this.actors[spec.by]; const h = this.heading(spec.by, t); const X = V(cos(h), 0, -sin(h));
      for (const side of sidesOf(spec.hand)) {
        const to = pos.clone().sub(spec.off || PALM);
        if (spec.hand === 'B') to.addScaledVector(X, (side === 'Left' ? 1 : -1) * min(0.12, A.shoulderX));
        addReach(spec.by, side, to, w);
      }
    };
    for (const [name, keys] of Object.entries(PROPS)) {
      for (let i = 0; i < keys.length; i++) {
        const [when, spec] = keys[i]; const next = keys[i + 1]; const end = next ? next[0] : 1e9;
        if (spec.by) {
          const w = ramp(t, when - 0.7, when) * (1 - ramp(t, end - 0.8, end));
          if (w > 0.001) for (const side of sidesOf(spec.hand)) { const g = spec.carry.timed ? spec.carry(t) : spec.carry; info[spec.by].carry[side] = { g, w }; }
        }
        if (!next) continue;
        const [T, to] = next; const lead = to.lead || 1.0;
        const w = ramp(t, T - lead, T - 0.06) * (1 - ramp(t, T + 0.04, T + 0.85));
        if (w <= 0.001 || to.cut) continue;
        const near = (n, p) => (t <= T ? p : p.clone().sub(this.rootOf(n, T)).applyAxisAngle(V(0, 1, 0), this.heading(n, t) - this.heading(n, T)).add(this.rootOf(n, t)));
        if (spec.by && to.by) {
          if (to.from === 'belt') continue;
          const M = this.meet(spec.by, to.by, T); reach(spec, near(spec.by, M), w); reach(to, near(to.by, M), w);
        } else if (to.by) {
          if (to.from === 'belt') { reach(to, this.beltPoint(t), w); continue; }
          const p = this.restPos(name, spec, T); if (p) reach(to, near(to.by, p), w);
        } else if (spec.by && !to.hide) { const p = this.restPos(name, to, T); if (p) reach(spec, near(spec.by, p), w); }
      }
    }
    // unhooking a bell: Santa's hand goes to his belt just before the bell appears in it
    for (const T of [126.4, 128.55, 130.3, 132.4]) { const w = ramp(t, T - 0.7, T - 0.05) * (1 - ramp(t, T + 0.02, T + 0.45)); addReach('santa', 'Right', this.beltPoint(t), w); }
    // the rope: two hands pull down as each "Christmas" lands
    const rope = span(t, 17.4, 25.2, 0.7);
    if (rope > 0.001) { const p = this.props.rope.home.clone(); p.y -= 0.04 + ropePull(t); addReach('pip', 'Left', p.clone().add(V(0, 0.05, 0)), rope); addReach('pip', 'Right', p.clone().add(V(0, -0.02, 0)), rope); }
    // Teo's pinch of dough
    addReach('teo', 'Right', V(-0.74, 0.6, -12.45), span(t, 12.9, 14.05, 0.45));
    // high five (159.6 to 161.0): Santa holds his left palm low, Teo slaps it on "full" and "cheer"
    const five = span(t, 159.4, 161.55, 0.5);
    if (five > 0.001) { const P = V(-0.8, 0.72, 4.16); addReach('santa', 'Left', P, five); const tap = bumps(t, [160.3, 160.86], 0.45); addReach('teo', 'Right', P.clone().add(V(0.11 - 0.08 * tap, 0.02, 0.02)), span(t, 159.9, 161.6, 0.8)); }
    return info;
  }

  /** the front of Santa's belt, from where he sits or stands (never from last frame's pose) */
  beltPoint(t) { const A = this.actors.santa; const h = this.heading('santa', t); const z = A.belly + 0.03; return this.rootOf('santa', t).add(V(sin(h) * z - cos(h) * 0.09, A.hipY + 0.04 - seatK(t) * (A.jointY - 0.43), cos(h) * z + sin(h) * 0.09)); }

  /** put every prop where it belongs after the people are posed */
  placeProps(t) {
    this.drawn = null;
    const palm = (n, side) => this.actors[n].pos(`${side}Hand`).lerp(this.actors[n].pos(`${side}HandIndex1`), 0.9);
    const yawQ = (h, pitch = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, h, 0, 'YXZ'));
    const stateAt = (name, spec) => {
      const P = this.props[name];
      if (spec.hide) return null;
      if (spec.by) {
        const p = spec.hand === 'B' ? palm(spec.by, 'Left').lerp(palm(spec.by, 'Right'), 0.5) : palm(spec.by, spec.hand === 'L' ? 'Left' : 'Right');
        const h = this.heading(spec.by, t); const off = (spec.off || PALM).clone().applyAxisAngle(V(0, 1, 0), h);
        return { p: p.add(off), q: yawQ(h, spec.pitch ?? 0) };
      }
      if (spec.sweep) {
        const A = this.actors[spec.sweep]; const swing = sin(PI * (t - BEAT0) / (BEAT * 2));
        const hands = palm(spec.sweep, 'Left').lerp(palm(spec.sweep, 'Right'), 0.5);
        const base = A.local(-0.04 + swing * 0.2, 0, 0.52); base.y = this.ground(base.x, base.z);
        return { p: base, q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), hands.sub(base).normalize()) };
      }
      if (spec.on) { this.drawn = t; return { p: this.restPos(name, spec, t), q: this.basePose(spec.on, t).q }; }
      return { p: this.restPos(name, spec, t), q: spec.home ? P.homeQ.clone() : new THREE.Quaternion() };
    };
    // carriers first, then things that ride on them
    const order = Object.keys(PROPS).sort((a, b) => (a === 'tray' || a === 'basket' ? -1 : 0) - (b === 'tray' || b === 'basket' ? -1 : 0));
    for (const name of order) {
      const keys = PROPS[name]; const P = this.props[name];
      let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
      const [when, spec] = keys[i];
      const now = stateAt(name, spec);
      P.obj.visible = !!now;
      if (!now) continue;
      const d = spec.blend ?? 0.2; const prev = i > 0 ? keys[i - 1][1] : null;
      if (prev && !prev.hide && t < when + d && !(when === 34.0 || when === 42.4 || when === 59.26)) {
        const was = stateAt(name, prev); const k = ease((t - when) / d);
        if (was) { now.p = was.p.lerp(now.p, k); now.q = was.q.slerp(now.q, k); }
      }
      const parent = P.obj.parent; parent.updateMatrixWorld(true);
      P.obj.position.copy(parent.worldToLocal(now.p)); P.obj.quaternion.copy(parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(now.q));
      P.obj.updateMatrixWorld(true);
    }
    this.drawn = null;
    for (const [name, [a, b]] of Object.entries(ICED)) this.props[name].src.iced?.(t < 59.3 ? ramp(t, a, b) : 1);
    const given = [126.4, 128.55, 130.3, 132.4].filter((x) => t >= x).length;
    this.beltBells.forEach((o, i) => { o.visible = i >= given; });
  }

  // ---------------------------------------------------------------- hands
  hand(A, n, side, m, t, relaxed, info, moving) {
    let target = relaxed.clone(); let grip = 0.26;
    const apply = (to, w) => { // the hand swings round the shoulder in an arc, never cuts through the chest
      if (w <= 0.001) return;
      const sh = A.pos(`${side}Arm`); const a = target.clone().sub(sh), b = to.clone().sub(sh); const la = a.length(), lb = b.length(); a.normalize(); b.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(a, b).slerp(new THREE.Quaternion(), 1 - w);
      a.applyQuaternion(q).multiplyScalar(lerp(la, lb, w) * (1 - 0.17 * sin(PI * clamp(w)))); target.copy(sh).add(a).addScaledVector(A.dir(0, 0, 1), sin(PI * clamp(w)) * A.arm * 0.14);
    };
    for (const [a, b, g, which] of HANDS[n]) {
      if (which !== 'B' && which !== side[0]) continue;
      const slow = KIDS.includes(n) ? 0 : 0.5; if (t < a - 0.45 || t > b + 1.4 + slow) continue;
      const tg = t - STYLE[n].lag * 0.5 - (which === 'B' && m < 0 ? 0.09 : 0); const w = spring((tg - (a - 0.45)) / (1.4 + slow)) * (1 - ramp(tg, b, b + 1.2 + slow));
      const own = seedOf(n, a, m); // nobody copies the pose exactly, and a held pose still breathes
      const vary = V((noise(own, 1) - 0.5) * 0.09 + held(t, own, 1.9) * 0.022, (noise(own, 2) - 0.5) * 0.11 + held(t, own + 3, 2.3) * 0.024, (noise(own, 3) - 0.5) * 0.07).multiplyScalar(A.arm);
      const pos = g(A, side, m, t, clamp((t - a) / max(0.2, b - a))); if (g !== G.mouth && g !== G.yawn) pos.add(vary);
      apply(pos, w * (1 - moving * 0.85)); // no arm business while walking
    }
    const carry = info.carry[side]; if (carry) { apply(carry.g(A, side, m, t, 0), carry.w); grip = lerp(grip, 0.55, carry.w); }
    const reach = info.reach[side]; if (reach) { apply(reach.to, reach.w); grip = lerp(grip, 0.4, reach.w); }
    return { target, grip };
  }

  // ---------------------------------------------------------------- one person at time t
  person(n, t, cam, info) {
    const A = this.actors[n]; const Jn = this.J[n];
    const state = Jn.at(t); const root = this.rootOf(n, t); const heading = this.heading(n, t);
    const walk = state.walk && state.walk.w.len > 0.05 ? state.walk : null;
    const h = A.height; const seed = 3 + NAMES.indexOf(n) * 7; const kid = KIDS.includes(n);
    A.place(root, heading, 0, 1);
    const seat = n === 'santa' ? seatK(t) : 0;
    const crouch = down(t, CROUCH[n] || []);
    const gaitOf = (w) => { const sp = w.len / max(0.4, w.b - w.a); return { step: clamp(sp / 2.3, 0.07, 0.6 * A.leg), duty: 0.6 }; };
    const gait = walk ? gaitOf(walk.w) : null;
    const feet = walk ? stepFeet({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, A.hipX + 0.012, gait.duty) : null;
    let blend = null;
    if (!walk) for (const w of Jn.walks) { if (w.len < 0.05) continue; const g = gaitOf(w); if (t >= w.b && t < w.b + 0.45) blend = { f: stepFeet({ w, s: w.len - 1e-3 }, g.step, A.hipX + 0.012, g.duty), k: 1 - ease((t - w.b) / 0.45) }; else if (!w.jump && t < w.a && t >= w.a - 0.4) blend = { f: stepFeet({ w, s: 0 }, g.step, A.hipX + 0.012, g.duty), k: ease((t - (w.a - 0.4)) / 0.4) }; }
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / max(0.12, gait.step)) : 0;
    const phase = feet ? feet.phase : 0;
    const still = 1 - clamp(moving);
    const free = still * (1 - seat);
    const sings = singing(n, t);
    const style = STYLE[n];
    const beatP = PI * (t - BEAT0 - style.late) / BEAT;
    const D = danceAt(t) * (kid ? 1 : n === 'santa' ? 0.7 : 0.4) * free * (1 - clamp(crouch * 5));
    const easy = (sings ? 1 : 0.35) * free * (1 - D);
    const turning = !walk && still > 0.95 && seat < 0.5 && !(blend && blend.k > 0.001) ? turnFeet(this.pivots[n], t) : null;
    const sway1 = bumps(t - style.lag, REFRAIN_SWAY, 0.75) * (sings ? 1 : 0) * free;
    const bounce = D * (0.5 + 0.5 * cos(2 * beatP)) ** 1.7 * 0.14 * style.bounce * A.leg + (sings ? bumps(t - style.lag * 0.5, REFRAIN_BOUNCE, 0.45) * 0.07 * A.leg : 0) * free;
    const laugh = LAUGH.reduce((v, s) => { const u = t - s - style.lag; const who = s < 100 ? ['pip', 'ama', 'teo', 'granny'].includes(n) : s < 140 ? n === 'santa' : n === 'santa'; return who && u > 0 && u < 0.6 ? v + abs(sin(u * PI / 0.2)) * (1 - u / 0.6) : v; }, 0);
    const weight = held(t, seed, 3.4) * free * (1 - D);
    const swayX = D * sin(beatP) * h * 0.075 * style.sway + easy * sin(beatP / 2) * 0.014 + sway1 * h * 0.045 * (noise(seed, 2) > 0.5 ? 1 : -1);
    const sway = feet ? sin(phase) * 0.018 * moving : weight * 0.022 * h;
    const bob = feet ? (sin(phase) ** 2 - 0.5) * (kid ? 0.028 : 0.018) * ease(moving) - 0.004 : 0;
    const eye = this.lookTarget(A, t - 0.2, GAZE[n], cam).sub(A.holder.position); const off = atan2(sin(atan2(eye.x, eye.z) - heading), cos(atan2(eye.x, eye.z) - heading));
    const chestYaw = abs(off) < 2.3 ? clamp(off * 0.45, -0.5, 0.5) * (1 - moving * 0.8) : 0;
    // small jumps of joy for the children, bent knees first
    const jump = kid ? bumps(t - style.lag, JOY, 0.45) * (n === 'teo' ? 0.045 : 0.03) * free * (1 - clamp(crouch * 8)) : 0;
    const dip = kid ? bumps(t - style.lag + 0.22, JOY, 0.4) * 0.035 * free : 0;
    const tall = max(0, A.leg * 0.997 - (A.jointY - A.ankle)) * (1 - seat);
    let drop = -tall + crouch + seat * (A.jointY - 0.43) + bounce + dip;
    if (feet) for (const side of ['Left', 'Right']) { const f = feet[side]; const hp = A.local((side === 'Left' ? 1 : -1) * A.hipX, A.jointY, 0); const d = hypot(f.p.x - hp.x, f.p.z - hp.z); const len = A.leg * 0.997; const need = (A.jointY - A.ankle) - sqrt(max(0.01, len * len - d * d)); drop = max(drop, need + bob); }
    const lead = walk || turning ? clamp(atan2(sin(this.heading(n, t + 0.3) - heading), cos(this.heading(n, t + 0.3) - heading)), -0.6, 0.6) : 0;
    const bow = down(t, BOW[n] || []);
    const nod = sin(beatP);
    A.shift('Hips', sway + swayX, bob - drop + jump + max(0, sin(t * 2.1 + seed)) * 0.0015 + laugh * 0.008, -crouch * 0.18);
    A.turn('Hips', 0, feet ? -cos(phase) * 0.1 * moving : D * sin(beatP) * 0.08 + chestYaw * 0.18, feet ? sin(phase) * 0.045 * moving : -weight * 0.055 - D * nod * 0.1);
    const lean = (walk ? 0.045 : 0.01) + crouch * 0.6 + bow - laugh * 0.05 + (n === 'ono' ? 0.12 : 0); // Mr Ono stoops a little
    A.turn('Spine', lean * 0.4, chestYaw * 0.29 + (feet ? cos(phase) * 0.05 * moving : 0), held(t, seed + 2, 3.9) * 0.015 + weight * 0.035 - D * nod * 0.07 - easy * sin(beatP / 2) * 0.02 - sway1 * 0.05);
    A.turn('Spine1', lean * 0.35 + sin(t * 2.2 + seed) * 0.006, chestYaw * 0.29, -D * nod * 0.04 + weight * 0.018);
    A.turn('Spine2', lean * 0.25 + sin(t * 2.2 + seed) * 0.008 + laugh * 0.03, chestYaw * 0.24 + lead * 0.35, 0); // the chest leads a turn
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let pitch = 0; let yaw = m * 0.09;
      if (feet) {
        const f = feet[side]; target = f.p.clone(); target.y += A.ankle + f.lift * max(0.028, A.leg * 0.085);
        pitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : 0;
      } else {
        const out = D * max(0, -m * sin(beatP)); // the free foot steps out and taps
        target = A.local(m * (A.hipX + 0.012 * h + out * 0.045), A.ankle, 0);
        if (turning) { const f = turning[side]; const lat = m * (A.hipX + 0.012 * h); target.set(root.x + cos(f.h) * lat, 0, root.z - sin(f.h) * lat); const d = f.h - heading; yaw += atan2(sin(d), cos(d)); }
        target.y = this.ground(target.x, target.z) + A.ankle + out * 0.04 + jump + (turning ? turning[side].lift * A.leg * 0.09 : 0);
        pitch = out * 0.35;
        if (n === 'santa' && t < 170.4) { // on the bench his short legs reach forward; rising, his boots come down and stay planted
          const hh = lerp(-20, -25, seat) * D2R; const lat = m * (A.hipX + 0.02); const fwd = lerp(0, A.thigh * 0.95 + 0.03, seat);
          const cx = lerp(STAND[0], BENCH[0], seat), cz = lerp(STAND[1], BENCH[1], seat);
          const fx = cx + cos(hh) * lat + sin(hh) * fwd, fz = cz - sin(hh) * lat + cos(hh) * fwd;
          const y = this.ground(fx, fz) + A.ankle + seat * max(0, 0.43 - A.shin - A.ankle);
          const k = 1 - ramp(t, 142.6, 143.6); target.lerp(V(fx, y, fz), k);
        }
        if (blend && blend.k > 0.001) { const f = blend.f[side]; const tp = f.p.clone(); tp.y += A.ankle + f.lift * 0.03; target.lerp(tp, blend.k); }
      }
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * (0.1 + seat * 0.15), seat * 0.6, 1));
      A.level(`${side}Foot`, pitch);
      A.turn(`${side}Foot`, 0, yaw, 0);
    }
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI) - 0.3) * style.swing * moving * 0.65 : 0;
      const sh = A.pos(`${side}Arm`);
      const free1 = D * sin(beatP + (m > 0 ? 0 : PI)) * 0.14;
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.24 + 0.022 * h + D * 0.035)).add(V(0, -A.arm * (0.935 - abs(swing) * 0.1 - max(0, swing) * 0.2), 0))
        .add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.13 + swing + free1 + seat * 0.45) + sin(t * 2 * PI / (BEAT * 4) + seed + m) * 0.008));
      const still2 = free * (1 - D); if (still2 > 0.01) relaxed.lerp(idlePose(A, n, side, m, t, seed), still2);
      if (seat > 0.01) relaxed.lerp(A.pos(`${side}UpLeg`).lerp(A.pos(`${side}Leg`), 0.7).add(V(0, 0.09, 0)), seat); // hands resting on his knees
      if (D > 0.01) relaxed.lerp(danceArm(A, style.arms, side, m, t, beatP), clamp(D * 1.25));
      // the wrist target is averaged over a fifth of a second, so a hand that has to go round its owner never pops
      const target = V(); let grip = 0;
      for (const { at: when, info: then, k } of info) {
        const h1 = this.hand(A, n, side, m, when, relaxed, then, moving); if (seat < 0.5) clearTarget(A, side, m, h1.target);
        target.addScaledVector(h1.target, k); grip += h1.grip * k;
      }
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      const rest = target.clone().sub(sh); const ky = rest.y / A.arm, kz = rest.dot(A.dir(0, 0, 1)) / A.arm;
      const high = ease(clamp((ky + 0.35) / 0.85)); const front = clamp((kz - 0.2) * 1.8) * (1 - high * 0.6);
      const pole = A.dir(m * 0.2, -0.15, -1).lerp(A.dir(m, -0.55, -0.25), high).lerp(A.dir(m * 0.75, -0.85, -0.3), front);
      A.turn(`${side}Shoulder`, 0, 0, m * (high * 0.16 + sin(t * 2.2 + seed) * 0.014 + bounce * 0.35 + laugh * 0.06));
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole);
      sideBySide(A, side, m); palmLevel(A, side, m, high > 0.6 ? V(-m * 0.15, 0, 1) : null); A.grip(side, grip);
    }
    A.gaze(this.lookTarget(A, t, GAZE[n], cam), 0.9);
    const sniff = n === 'ono' ? bumps(t, [87.1, 87.9], 0.6) : 0; const headBack = n === 'santa' ? span(t, 120.5, 121.7, 0.35) * 0.18 + span(t, 112.0, 113.0, 0.4) * 0.14 : 0;
    A.turn('Head', D * cos(2 * beatP) * 0.04 + held(t, seed + 3, 2.9) * 0.03 + sniff * 0.14 - headBack + (sings ? bumps(t - style.lag * 0.3, REFRAIN_SWAY, 0.5) * 0.09 : 0), held(t, seed + 7, 2.3) * 0.05, held(t, seed + 11, 3.1) * (kid ? 0.13 : 0.07) - weight * 0.05 + D * nod * 0.18 + easy * sin(beatP / 2) * 0.05);
    A.turn('Neck', 0, lead * 0.25, 0); A.turn('Head', 0, lead * 0.3, 0); // the head goes first
    // face and mouth
    let joy = JOY.reduce((v, s) => max(v, span(t, s + style.lag - 0.2, s + style.lag + 1.6, 0.35)), 0) * (kid ? 1 : 0.55);
    joy = max(joy, clamp(laugh), n === 'ono' ? span(t, 86.9, 88.9, 0.4) : 0, n === 'ama' ? span(t, 51.6, 53.2, 0.3) : 0, n === 'santa' ? span(t, 120.4, 122.2, 0.3) : 0);
    const wonder = WONDER.reduce((v, [a, b]) => max(v, span(t, a + style.lag, b + style.lag, 0.3)), 0);
    const sad = n === 'santa' ? span(t, 111.4, 116.8, 0.7) * 0.6 : n === 'teo' ? span(t, 113.9, 116.4, 0.5) * 0.3 : 0;
    const sleepy = n === 'santa' ? (1 - ramp(t, 109.8, 110.8)) * 0.85 + span(t, 110.8, 116.6, 0.6) * 0.3 + span(t, 112.0, 113.0, 0.3) * 0.6 : 0;
    const gape = (n === 'santa' ? span(t, 112.0, 113.0, 0.4) * 0.75 + span(t, 118.55, 119.4, 0.25) * 0.2 * abs(sin(t * 11)) : 0) + (n === 'teo' ? span(t, 14.2, 15.0, 0.2) * 0.25 * abs(sin(t * 11)) + span(t, 47.4, 48.2, 0.2) * 0.3 : 0) + laugh * 0.3;
    let hello = 0, tender = 0;
    for (let i = 0; i < GAZE[n].length; i++) { const [when, v] = GAZE[n][i]; if (typeof v === 'string' && v !== 'cam' && v[0] !== '@') hello = max(hello, hit(t, when + 0.25, 0.9)); }
    if (n === 'granny') tender = max(span(t, 13.4, 15.6, 0.4), span(t, 116.4, 118.4, 0.5));
    const x = t * 60, k = floor(x); const env = k >= 0 && k < DATA.env60.length - 1 ? lerp(DATA.env60[k], DATA.env60[k + 1], x - k) : 0;
    A.face(faceOf(t, seed, n, { joy: joy * (1 - sad), sad, wonder, tender, hello, voice: sings ? clamp(env) : 0, sleepy: clamp(sleepy), gape: sings ? 0 : gape, mouth: sings ? this.mouth(t) : null }));
    A.holder.visible = n !== 'santa' || t >= CUT;
  }

  // ---------------------------------------------------------------- pets
  posePet(name, t, cam) {
    const A = this.pets[name]; const H = name === 'pup' ? 0.46 : 0.34;
    let root, heading, walk = null;
    if (name === 'pup') { const state = this.J.pup.at(t); walk = state.walk && state.walk.w.len > 0.1 ? state.walk : null; root = state.p.clone(); heading = this.heading('pup', t); }
    else { root = V(-5.4, 0, 0.55); root.y = max(this.ground(-5.4, 0.55), 0.12); heading = 75 * D2R; }
    const k = walk ? clamp(min(walk.s, walk.w.len - walk.s) / 0.12) : 0;
    const settled = !walk && (name === 'kitten' || !this.J.pup.walks.some((w) => t > w.a - 0.6 && t < w.b + 0.3));
    const sit = name === 'kitten' ? 1 : settled ? down(t, [[12.6, 66.5, 1, 0.5], [85.2, 92.4, 1, 0.5], [123.2, 134.0, 1, 0.5], [138.2, 142.4, 1, 0.5], [151.0, 170.0, 1, 0.5]]) : 0;
    const sniff = name === 'pup' ? span(t, 98.5, 100.8, 0.4) : 0;
    const hop = name === 'pup' ? (span(t, 142.6, 150.8, 0.5) + span(t, 173.5, 182, 0.5)) * max(0, sin(PI * (t - BEAT0) / BEAT)) ** 2 : 0;
    const u = walk ? walk.s / (H * 0.5) : 0;
    root.y += sit * H * 0.03 + (walk ? sin(PI * u * 2) ** 2 * H * 0.012 * k : 0) + hop * 0.05;
    A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42, heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['L', 'R']) { A.turn(`FrontLeg${s}`, sit * 0.42); A.turn(`RearUpr${s}`, -sit * 0.85); A.turn(`RearLwr${s}`, sit * 1.35); A.turn(`RearPaw${s}`, -sit * 0.1); }
    A.turn('Neck', sit * 0.3 + sin(t * 2.2) * 0.02 + sniff * (0.75 + 0.08 * sin(t * 13)));
    const who = name === 'kitten' ? 'nico' : t < 68 ? 'pip' : t < 84 ? 'granny' : t < 112 ? 'teo' : 'santa';
    if (!sniff) A.look(walk ? null : this.actors[who].headPoint(), 0.8);
    A.turn('Head', sniff * 0.35, held(t, name === 'pup' ? 4 : 11, 2.6) * 0.12, held(t, name === 'pup' ? 9 : 13, 3.4) * 0.14);
    const flick = bumps(t + (name === 'pup' ? 0 : 1.3), [7.3, 19.6, 48.2, 66.4, 92.5, 99.3, 122.8, 143.1, 160.4, 176, 182], 0.25); A.turn('EarL', 0, 0, flick * 0.35); A.turn('EarR', 0, 0, -flick * 0.2);
    const wag = name === 'kitten' ? 0.15 : 0.35 + 0.6 * max(span(t, 11.5, 14), span(t, 83.2, 87), sniff, span(t, 122, 126), span(t, 142.6, 151));
    for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, 0, sin(t * (name === 'kitten' ? 1.7 : 4 + wag * 6) - i * 0.7) * 0.3 * (name === 'kitten' ? 0.7 : wag));
    if (walk) {
      A.holder.updateMatrixWorld(true); const C = H * 0.5;
      for (const [leg, ph] of [['FrontL', 0], ['RearR', 0], ['FrontR', 0.5], ['RearL', 0.5]]) {
        const s = leg.slice(-1); const front = leg.startsWith('Front');
        const [up, lwr, paw] = front ? [`FrontLeg${s}`, `FrontLwr${s}`, `FrontPaw${s}`] : [`RearUpr${s}`, `RearLwr${s}`, `RearPaw${s}`];
        const rest = A.restPos[paw].clone(); const x = (((walk.s / C + ph) % 1) + 1) % 1; const beta = 0.58; let z; let lift = 0;
        if (x < beta) z = C * beta * 0.5 * (1 - 2 * x / beta); else { const q = (x - beta) / (1 - beta); z = -C * beta * 0.5 + C * beta * ease(q); lift = sin(PI * q) * H * 0.05; }
        rest.z += z * k; const w = A.holder.localToWorld(rest); w.y = this.ground(w.x, w.z) + A.restPos[paw].y + lift * k;
        A.ik(up, lwr, paw, A.pos(paw).lerp(w, k), A.dir(0, 0, 1));
      }
    }
    const shut = blinks(t, name === 'pup' ? 17 : 23);
    A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: wag > 0.7 && name === 'pup' && !sniff ? 0.2 : 0 });
  }

  poseDeer(t) {
    const d = this.deer; d.group.visible = t >= CUT; const J = this.J.clover; const state = J.at(t); const walk = state.walk && state.walk.w.len > 0.1 ? state.walk : null;
    d.group.position.copy(state.p); d.group.rotation.set(0, this.heading('clover', t), 0);
    const total = J.walks.reduce((a, w) => (t >= w.b ? a + w.len : a), 0) + (walk ? walk.s : 0);
    const k = walk ? clamp(min(walk.s, walk.w.len - walk.s) / 0.3) : 0;
    const feed = span(t, 122.4, 124.6, 0.7); const sleepy = 1 - ramp(t, 109, 111);
    d.pose({ t, phase: 1.3, walk: k > 0 ? { cycles: total / (0.8 * 0.8), stride: 0.8, k } : null, neck: -0.05 + feed * 0.55 + sleepy * 0.45 - span(t, 140, 145, 0.8) * 0.2 + span(t, 151, 156, 0.8) * -0.25, turn: -feed * 0.25 + span(t, 156.5, 170, 1) * 0.2, jaw: feed * 0.18 * abs(sin(t * 9)), lids: sleepy * 0.8 });
  }

  pose(t, camera) {
    const cam = camera.position.clone();
    this.set.update(t);
    this.posePet('pup', t, cam); this.posePet('kitten', t, cam);
    this.poseDeer(t);
    for (const n of NAMES) { const A = this.actors[n]; A.holder.position.copy(this.rootOf(n, t)); A.holder.rotation.set(0, this.heading(n, t), 0); }
    this.group.updateMatrixWorld(true);
    // hands are read at five nearby moments, never across a cut
    const info = [[-0.1, 1], [-0.05, 2], [0, 3], [0.05, 2], [0.1, 1]].map(([d, k]) => { const at = JUMPS.some((c) => (t + d >= c) !== (t >= c)) ? t : t + d; return { at, info: this.handsOf(at), k: k / 9 }; });
    for (const n of NAMES) this.person(n, t, cam, info.map((x) => ({ at: x.at, info: x.info[n], k: x.k })));
    this.group.updateMatrixWorld(true);
    this.placeProps(t); // carried things are glued to the posed palms
    const teo = this.actors.teo; const on1 = t >= 50.9 && t < 59.26; this.nose.visible = on1; // icing on Teo's nose (chorus)
    if (on1) {
      const q = teo.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(teo.restQ.Head.clone().invert());
      this.nose.position.copy(teo.headPoint()).add(V(0, -0.12 * teo.headHalf, 1.04 * teo.headHalf).applyQuaternion(q)); this.nose.quaternion.copy(q);
    }
    this.group.updateMatrixWorld(true);
  }
}

/** Clover's green harness with one bell */
function harness(deer) {
  const green = new THREE.MeshStandardMaterial({ color: '#2f8f5b', roughness: 0.7 }); const gold = new THREE.MeshStandardMaterial({ color: '#e7b73e', roughness: 0.35, metalness: 0.5 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 10, 36), green); ring.position.set(0, 0.06, 0.03); ring.rotation.x = 1.0; ring.scale.y = 1.15; deer.neck.add(ring);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), gold); bell.position.set(0, -0.08, 0.17); bell.castShadow = true; deer.neck.add(bell);
}
