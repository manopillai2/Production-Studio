// Episode 58 "Away in a Manger": the performance, a pure function of song time on one set (Manger58Set.js).
// Two people (Mary the singer, Joseph who hums), the swaddled baby (Manger58Baby.js), a lamb and a cow (Manger58Beast.js).
// Walker, seat, hands, gaze and faces follow Xmas57.js / Joy6.js (copied, never edited); hands are Manger58Hands.js. Opt-in: setting.manger58.
// Marks, times and gestures: PLAN.md (wins), PLAN-B-performance.md and the BUILD-CONTRACT amendments in projects/ep58-away-in-a-manger.
// Coordinates: y up, +x east, +z south (camera side); heading degrees 0 = faces +z, 90 = +x (the rotation.y of the holder).
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, D2R } from './Hill45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { environmentWhite } from './Bells6White.js';
import { palmLevel } from './Nick12Hands.js';
import { measureBody, clearTarget, depthIn, rigHands, reachPalm, palmAt, grip as curl, measureMore, forearmClear } from './Manger58Hands.js';
import { buildManger58 } from './Manger58Set.js';
import { Manger58Baby } from './Manger58Baby.js';
import { Manger58Beast } from './Manger58Beast.js';
import DATA from './manger58-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor, sqrt } = Math;
const END = 289;
const BEAT = 0.6502; const BEAT0 = 0.4334;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bumps = (t, times, len = 0.4) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);
const span = (t, a, b, edge = 0.4) => pulse(t, a, b, edge);
const lerpAngle = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const blinks = (t, seed) => { const i = floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const spring = (x) => (x <= 0 ? 0 : x >= 2 ? 1 : 1 - Math.exp(-5 * x) * (cos(4.6 * x) + 1.087 * sin(4.6 * x)));
const seedOf = (n, a, m) => (n.charCodeAt(0) * 7 + n.length * 13 + floor(a * 10) + (m > 0 ? 0 : 41)) % 997;
const win = (t, list, ei = 0.6, eo = 0.6) => list.reduce((m, [a, b]) => max(m, ramp(t, a, a + ei) * (1 - ramp(t, b - eo, b))), 0);

// ------------------------------------------------------------------ the cast and the marks (the set's marks win; these are PLAN.md 2.4/2.5 and the amendments)
const SPECS = [['mary', 1.5, 0.255, 0.86], ['joseph', 1.66, 0.245, 1.04]];
const NAMES = SPECS.map((s) => s[0]);
export const MARKS = {
  MM: [-0.90, -6.05, 75], MB: [-1.55, -5.55, 75], JS: [1.55, -5.45, -75], JH: [1.6, -3.15, 170], JM: [0.95, -6.0, -75], JF: [1.2, -3.9, 0], LB: [-2.6, -4.6, 60], C1: [2.85, -7.15, -70], C2: [2.35, -6.9, -80],
  MARY0: [-2.7, 5.4, 130], JOSEPH0: [-2.2, 4.6, 130], LAMB0: [-9.5, -3.2, 90],
};
// Mary lays and lifts the baby from the south side of the manger (her arm is 0.50 m: the plan's MM is 0.95 m from the far grip), facing north-ish
export const ML = [-0.20, -5.70, 175];
export const JBESIDE = [0.15, -5.34]; const JCLIMAX = [-0.05, -5.38]; // amendment 4: Joseph beside Mary (>= 0.6 m from MM); he faces the baby (-75) or the manger (147)
const GATE_STAND = [0.15, 4.1]; const JHOOK = [1.05, -3.3];
const STAR = [0, 12.5, -7];
const MANGER_BABY = { x: -0.045, y: 0.70, z: -6.3 }; // origin of the swaddle when laid (creatures-NOTES)
const SWADDLE_TOP = 0.215; const RIM_Y = 0.705; const HOOK = [1.6, 1.70, -3.5];
const SEATS = { // sit [a, b], stand [c, d]; walks end at the FRONT point of the seat (a thigh ahead): the pelvis slides back onto the seat while the feet stay planted
  mary: [{ a: 72.6, b: 74.6, c: 134.4, d: 136.2 }, { a: 159.0, b: 161.0, c: 205.6, d: 207.2 }, { a: 219.1, b: 221.1, c: 224.6, d: 226.4 }, { a: 241.2, b: 243.2, c: 259.0, d: 260.8 }, { a: 277.3, b: 279.3, c: 9999, d: 10000 }],
  joseph: [{ a: 74.8, b: 76.8, c: 86.0, d: 88.0 }, { a: 141.0, b: 143.0, c: 157.2, d: 158.9 }, { a: 182.2, b: 184.2, c: 189.0, d: 190.8 }, { a: 208.9, b: 210.9, c: 257.2, d: 259.0 }, { a: 280.3, b: 282.3, c: 9999, d: 10000 }],
};
const SEAT_AT = { mary: 'MB', joseph: 'JS' }; const SEAT_TOP = { mary: 0.415, joseph: 0.45 };
const SIT = false; // a robe is a rigid hull in this rig: a seated figure cannot clear a solid bale/stool without cloth clipping, so the pair STAND at the seats' side (see report)
const STAND = { mary: [-0.87, -5.37, 120], joseph: [1.05, -5.31, -100] };
const seatK = (n, t) => !SIT ? 0 : SEATS[n].reduce((m, s) => max(m, ramp(t, s.a, s.b) * (1 - ramp(t, s.c, s.d))), 0);

// ------------------------------------------------------------------ journeys
/** start [x,z], walks [a, b, [x,z]...] (a may be before 0: a walk already under way), faces [[t, deg, dur]]; ground(x,z) -> y */
function journey(ground, start, walks, faces) {
  const pt = (x, z) => [x, ground(x, z), z];
  const dense = (from, pts) => { const out = []; let p = from; for (const q of pts) { const n = max(1, Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.25)); for (let i = 1; i <= n; i++) out.push(pt(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)); p = q; } return out; };
  let at = start; const list = [];
  for (const w of walks) { const [a, b, ...pts] = w; list.push({ a, b, pts: dense(at, pts) }); at = pts.at(-1); }
  const fixed = faces.map((k) => [...k]); for (let i = 1; i < fixed.length; i++) { const d = abs(((fixed[i][1] - fixed[i - 1][1] + 540) % 360) - 180); const dur = fixed[i][2] ?? 1.0; fixed[i][2] = max(dur, d / 90); }
  return new Journey(pt(...start), list, preTurn(list, pt(...start), fixed));
}
/** people turn to face their route before they set off (never walk backwards); a face key right after a walk keeps the turn it asks for */
function preTurn(list, start, faces) {
  let keys = faces.map((k) => [...k]); let from = start; let lastEnd = -9;
  for (const w of list) {
    const pts = [from, ...w.pts]; from = pts.at(-1);
    let len = 0, ahead = null;
    for (let i = 1; i < pts.length; i++) { len += hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); if (!ahead && len > 0.45) ahead = pts[i]; }
    ahead ||= pts.at(-1);
    const joined = w.a - lastEnd < 0.25; lastEnd = w.b;
    if (len < 0.45 || joined) continue;
    const deg = atan2(ahead[0] - pts[0][0], ahead[2] - pts[0][2]) / D2R;
    const before = keys.filter((k) => k[0] < w.a).at(-1)?.[1] ?? deg;
    const turn = abs(((deg - before + 540) % 360) - 180); const dur = max(0.3, turn / (w.a < 30 ? 50 : 80)); const at = w.a - dur - 0.05;
    const own = keys.some((k) => k[0] >= w.a && k[0] <= w.b + 0.6);
    keys = keys.filter((k) => k[0] < at || k[0] > w.a);
    keys.push([at, deg, dur]); if (!own) keys.push([w.b + 0.05, before, 1.0]);
    keys.sort((a, b) => a[0] - b[0]);
  }
  return keys;
}
const HZ = 30;
function turnTable(Jn) {
  const a = new Float32Array(Math.ceil((END + 1) * HZ) + 1); let h = Jn.at(0).heading; const most = 92 * D2R / HZ;
  for (let i = 0; i < a.length; i++) { const at = i / HZ; const want = Jn.at(at).heading; const d = atan2(sin(want - h), cos(want - h)); h += max(-most, min(most, d)); a[i] = h; }
  return a;
}
const sample = (a, t) => { const x = clamp(t * HZ, 0, a.length - 1); const i = floor(x); return lerpAngle(a[i], a[min(a.length - 1, i + 1)], x - i); };
function pivotSegments(a) {
  const segs = []; let cur = null;
  const close = () => { if (cur && cur.sum[cur.sum.length - 1] > 0.3) segs.push(cur); cur = null; };
  for (let i = 1; i < a.length; i++) {
    const d = atan2(sin(a[i] - a[i - 1]), cos(a[i] - a[i - 1]));
    if (abs(d) > 0.0025) { if (!cur) cur = { i0: i - 1, sum: [0], h: [a[i - 1]] }; cur.sum.push(cur.sum[cur.sum.length - 1] + abs(d)); cur.h.push(a[i]); } else close();
  }
  close(); return segs;
}
/** turning on the spot is done in steps: each foot lifts and lands, the other stays put */
function turnFeet(segs, t) {
  const x = t * HZ; const g = segs.find((s) => x >= s.i0 && x <= s.i0 + s.sum.length - 1);
  if (!g) return null;
  const total = g.sum[g.sum.length - 1]; const steps = max(2, Math.ceil(total / (PI / 3)));
  const k0 = floor(x - g.i0); const at = lerp(g.sum[k0], g.sum[min(g.sum.length - 1, k0 + 1)], x - g.i0 - k0) / total * steps;
  const print = (k) => { const want = clamp(k / steps) * total; let i = 0; while (i < g.sum.length - 1 && g.sum[i] < want) i++; return g.h[i]; };
  const i = min(steps, floor(at)); const u = clamp(at - i); const out = {};
  for (const [name, parity] of [['Left', 0], ['Right', 1]]) {
    if (i < steps && (i + 1) % 2 === parity) out[name] = { h: lerpAngle(print(max(0, i - 1)), print(i + 1), ease(u)), lift: sin(PI * u) };
    else out[name] = { h: print(i >= steps ? steps : i % 2 === parity ? i : min(steps, i + 1)), lift: 0 };
  }
  return out;
}
/** each foot plants for `duty` of its two-step cycle and swings the rest */
function stepFeet(walk, step, lateral, duty) {
  const { w, s } = walk; const n = max(1, Math.round(w.len / step)); const Ls = w.len / n; const x = s / Ls; const out = {}; let u = 0;
  for (const [name, side, par] of [['Left', 1, 0], ['Right', -1, 1]]) {
    const q = (x - par) / 2; const m = floor(q); const ph = q - m;
    const at = (k) => { const d = clamp((2 * k + par + duty) * Ls, 0, w.len); const th = Journey.tangent(w, d); return Journey.along(w, d).add(V(cos(th) * side * lateral, 0, -sin(th) * side * lateral)); };
    if (ph < duty) out[name] = { p: at(m), lift: 0 };
    else { const k = (ph - duty) / (1 - duty); const a = at(m), b = at(m + 1); out[name] = { p: a.clone().lerp(b, ease(k)), lift: sin(PI * k), dy: abs(a.y - b.y) }; u = max(u, k); }
  }
  out.phase = x * PI; out.u = u; return out;
}

/** the front point of a seat: where the walker stands before the pelvis slides back onto it (`d` = thigh length ahead of the seat centre) */
export function seatFront(M, key, d) { if (!SIT) return STAND[key === 'MB' ? 'mary' : 'joseph'].slice(0, 2); const [x, z, h] = M[key]; return [x + sin(h * D2R) * d, z + cos(h * D2R) * d]; }

/** the routes of both people (PLAN.md 2.5/2.6 + amendments 2-4). Average speed of every walk <= 0.55 m/s (the checks measure the peak). */
export function routes(ground, M, front) {
  const MBf = front.mary, JSf = front.joseph; const MM = [M.MM[0], M.MM[1]]; const JH = JHOOK; const JM = [M.JM[0], M.JM[1]]; const JF = [M.JF[0], M.JF[1]];
  const mary = journey(ground, [-3.30, 6.05], [
    [-2.5, 9.6, [-0.6, 3.85]],
    [10.8, 27.5, [-0.75, 2.0], [-0.9, 0.9], [-0.9, -1.0], [-0.4, -3.0], [ML[0], ML[1]]],
    [69.3, 71.9, MBf],
    [136.2, 138.0, MM],
    [148.2, 150.8, [-0.88, -5.62], [ML[0], ML[1]]],
    [154.4, 156.9, MBf],
    [207.2, 209.8, [ML[0], ML[1]]],
    [215.8, 218.4, MBf],
    [226.4, 229.1, [ML[0], ML[1]]],
    [236.4, 239.1, MBf],
    [260.8, 262.6, MM],
    [273.4, 275.2, MBf],
  ], [[0, 136], [9.7, 178, 0.6], [27.5, ML[2], 0.6], [72.0, STAND.mary[2], 1.2], [138.1, STAND.mary[2], 0.8], [150.2, ML[2], 0.6], [157.0, STAND.mary[2], 1.9], [209.9, ML[2], 1.0], [218.5, STAND.mary[2], 1.2],
    [229.2, ML[2], 1.0], [239.2, STAND.mary[2], 1.9], [262.7, STAND.mary[2], 0.8], [275.3, STAND.mary[2], 1.9]]);
  const joseph = journey(ground, [-2.82, 5.25], [
    [-2.5, 9.8, GATE_STAND],
    [11.0, 24.4, [-0.12, 2.2], [-0.05, 0.5], [0.45, -1.0], [1.0, -2.6], JH],
    [27.0, 36.0, [1.1, -4.5], JM],
    [71.4, 73.2, JSf],
    [88.6, 92.6, JF],
    [135.4, 139.4, JSf],
    [158.9, 166.7, [1.1, -4.0], [1.0, -1.6]],
    [172.8, 180.6, [1.1, -4.0], JSf],
    [190.8, 195.6, [0.4, -5.2], JBESIDE],
    [202.2, 206.8, [0.4, -5.2], JSf],
    [259.0, 264.8, [0.4, -5.2], JCLIMAX],
    [273.6, 278.6, [0.4, -5.2], JSf],
  ], [[0, 128], [9.9, 174, 0.6], [24.5, 150, 0.5], [36.1, M.JM[2], 1.0], [73.3, STAND.joseph[2], 1.45], [92.7, M.JF[2], 0.8], [139.5, STAND.joseph[2], 1.4], [166.8, 180, 2.0], [180.7, STAND.joseph[2], 1.4], [195.7, -112, 0.8],
    [206.9, STAND.joseph[2], 1.9], [264.9, 147, 1.4], [278.1, STAND.joseph[2], 1.4]]);
  return { mary, joseph };
}
/** the lamb's walk (knoll -> LB) with a stop at 101.2-105.0 to look up at the star, and the cow's three steps C1 -> C2 */
export function beastRoutes(ground, M) {
  const lamb = journey(ground, [M.LAMB0[0], M.LAMB0[1]], [[84.0, 101.2, [-5.0, -2.6], [-3.0, -3.0]], [105.0, 112.5, [-2.6, -3.9], [M.LB[0], M.LB[1]]]], [[0, 90], [112.6, M.LB[2], 1.0]]);
  const cow = journey(ground, [M.C1[0], M.C1[1]], [[119.5, 122.0, [M.C2[0], M.C2[1] - 0.1]]], [[0, M.C1[2]], [122.1, M.C2[2], 0.8]]);
  return { lamb, cow };
}

// ------------------------------------------------------------------ hand targets, in arm lengths from the shoulder (x out to that side, y up, z forward)
const rel = (x, y, z) => (A, side, m) => {
  const sh = A.pos(`${side}Arm`); const p = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm));
  const head = A.headPoint(); // never through the big head: keep high hands outside it
  if (p.y > head.y - A.headHalf) { const lat = A.dir(m, 0, 0); const c = p.clone().sub(head).dot(lat); if (c < A.headHalf * 1.18) p.addScaledVector(lat, A.headHalf * 1.18 - c); }
  return p;
};
const chest = (x, dy, z) => (A, side, m) => A.pos('Spine2').add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, dy, 0)).add(A.dir(0, 0, 1).multiplyScalar(z + A.belly));
const G = {
  stars: rel(0.6, 0.3, 0.3), // open hand lifts out and a little up, never above shoulder + 0.15 m (PLAN-B copyable core)
  heart: chest(0.03, -0.01, 0.03),
  welcome: rel(0.62, -0.52, 0.5), // open low hand, palm up, for the lamb
  hush: rel(0.2, -0.55, 0.55),
};
const L = (a, b, g) => [a, b, g, 'L'];
const R = (a, b, g) => [a, b, g, 'R'];
const HANDS = {
  mary: [R(33.5, 36.2, G.stars), R(233.5, 236.0, G.stars), L(69.2, 71.7, G.heart), R(69.2, 71.7, G.stars), R(139.0, 141.0, G.stars)],
  joseph: [R(33.5, 36.2, G.stars), R(102.5, 105.2, G.stars), R(107.6, 111.0, G.welcome), R(139.0, 141.0, G.stars), R(167.9, 171.2, G.stars), R(233.5, 236.0, G.stars), L(69.2, 71.7, G.heart)],
};
const LAG = { mary: 0.25, joseph: 0.3 };
const STYLE = { mary: { swing: 0.2, late: 0.05 }, joseph: { swing: 0.24, late: 0.12 } };
// resting hands change every few seconds (clasp, loose, on the clothes), never the same twice in a row
const HABITS = { mary: ['clasp', 'loose', 'clasp'], joseph: ['loose', 'belt', 'loose'] };
function habit(A, name, side, m, extra) {
  const hips = A.pos('Hips'); const at = (x, y, z) => hips.clone().add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z));
  const sh = A.pos(`${side}Arm`); const loose = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.28 + 0.026 * A.height + 0.07 + (extra || 0))).add(V(0, -A.arm * 0.925, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * 0.17));
  if (name === 'clasp') return at(0.085, 0.08, A.belly + 0.05);
  if (name === 'belt') return at(A.belly * 0.55, 0.06, A.belly + 0.04);
  return loose;
}
function idlePose(A, n, side, m, t, seed) {
  const base = idleBase(A, n, side, m, t, seed); const k = win(t, [[264.0, 273.4]], 0.6, 0.6);
  if (k < 0.001 || !((n === 'joseph' && side === 'Left') || (n === 'mary' && side === 'Right'))) return base;
  const sp = habit(A, 'loose', side, m); if (n === 'joseph') sp.addScaledVector(A.dir(0, 0, 1), -0.28).addScaledVector(A.dir(m, 0, 0), -0.12); else sp.addScaledVector(A.dir(m, 0, 0), -0.17); // the hands nearest each other hang behind the hip / close to the side, well apart
  return base.lerp(sp, k);
}
function idleBase(A, n, side, m, t, seed) {
  const extra = 0.05 * win(t, [[256, 276]], 1, 1) + (n === 'joseph' ? 0.15 * win(t, [[198, 204]], 0.8, 0.8) + 0.21 * win(t, [[34, 38]], 0.8, 0.8) + 0.14 * win(t, [[264.5, 268.0]], 0.4, 0.8) - 0.12 * win(t, [[70.8, 73.2]], 0.5, 0.5) : 0);
  if (n === 'mary' && ((t > 29 && t < 36) || (t > 212.5 && t < 219) || (t > 258 && t < 276) || (t > 64 && t < 74) || (t > 142 && t < 148))) return habit(A, 'loose', side, m, extra); // after the baby is laid: hands come down to her sides, never crossed
  if (n === 'joseph' && ((t > 34.0 && t < 38.0) || (t > 258.0 && t < 276.0) || (t > 190.0 && t < 206.0) || (t > 62.0 && t < 74.0))) return habit(A, 'loose', side, m, extra); // his free hand hangs while the other rests on the rim: never crossed
  const list = HABITS[n]; const every = 6.8 + (seed % 5) * 0.7; const x = (t + seed * 1.9) / every; const i = floor(x);
  const pick = (k) => list[(((k + seed) % list.length) + list.length) % list.length];
  const a = habit(A, pick(i - 1), side, m), b = habit(A, pick(i), side, m); const w = ease(clamp((x - i) * every / 1.0 - (m < 0 ? 0.12 : 0)));
  const out = a.distanceTo(b) * sin(PI * w) * 0.35;
  return a.lerp(b, w).addScaledVector(A.dir(m, 0, 0), out);
}
/** hands closed side by side in front stay side by side, never crossed (copied from Joy6) */
function sideBySide(A, side, m) {
  const wrist = A.pos(`${side}Hand`); const own = wrist.clone().sub(A.pos('Hips')).dot(A.dir(1, 0, 0)) * m;
  const up = wrist.y - A.pos('Spine2').y; const front = wrist.clone().sub(A.pos('Spine2')).dot(A.dir(0, 0, 1));
  let k = max(0, min(1, (0.11 - own) / 0.05)) * max(0, min(1, (front - A.belly * 0.6) / 0.05)) * max(0, min(1, (0.16 - up) / 0.08)); k = k * k * (3 - 2 * k);
  if (k < 1e-3) return;
  const now = A.pos(`${side}HandIndex1`).sub(wrist).normalize(); const want = A.dir(-m * 0.06, 0.6, 0.8).normalize();
  const turn = new THREE.Quaternion().setFromUnitVectors(now, want); turn.slerp(new THREE.Quaternion(), 1 - k);
  A.worldTurn(A.b[`${side}Hand`], turn);
}

// ------------------------------------------------------------------ the baby: where he is, how he is held, how the hands carry him
/** 0 held on Mary's forearms .. 1 laid in the manger: lay 28.2-29.7, lift 152.0-153.6, lay 211.4-213.0 */
export function laidK(t) { return t < 100 ? ramp(t, 28.2, 29.7) : t < 200 ? 1 - ramp(t, 152.0, 153.6) : ramp(t, 211.4, 213.0); }
/** Mary's hands on the baby: weight (1 = both under him) and slide (0 under, 1 slid out toward her over the hay) */
export function carryOf(t) {
  if (t < 100) return { w: 1 - ramp(t, 30.8, 31.4), slide: ramp(t, 29.8, 31.0) };
  if (t < 200) return { w: ramp(t, 150.95, 151.6), slide: 1 - ramp(t, 150.95, 152.0) };
  return { w: 1 - ramp(t, 214.0, 214.6), slide: ramp(t, 213.0, 214.2) };
}
const BABY_OPEN = [[56.3, 78.2], [125.4, 147.5], [152.0, 214.0], [256.9, 265.0]]; // eyes open (a wake, a smile, a settle)
const BABY_SMILE = [[61.7, 64.0], [130.8, 132.9], [152.0, 156.0], [196.6, 201.0], [262.7, 264.5]];
const BABY_HAND = [[56.3, 66.0], [125.4, 135.0], [150.7, 205.0], [256.9, 265.5]]; // the tiny hand out of the swaddle
const BABY_YAWN = [[132.2, 133.4], [262.9, 264.0]];
const FINGER = [196.8, 200.8]; // Joseph's hand at the tiny hand; the baby's fingers close on it 196.6-199.8

// ------------------------------------------------------------------ gaze: [from t, target]; a name = that character's head, an array = a point
const GAZE = {
  mary: [[0, 'baby'], [19.6, 'manger'], [22.6, 'joseph'], [24.6, 'baby'], [33.3, 'star'], [36.2, 'baby'], [59.0, 'baby'], [69.0, 'star'], [71.7, 'baby'], [83.0, 'star'], [85.5, 'baby'], [102.3, 'star'], [105.2, 'baby'], [107.8, 'lamb'], [110.5, 'baby'],
    [121.0, 'cow'], [123.5, 'baby'], [139.0, 'star'], [141.2, 'baby'], [168.3, 'star'], [170.0, 'baby'], [203.6, 'star'], [206.2, 'baby'], [233.4, 'star'], [236.2, 'baby'], [270.2, 'star'], [273.0, 'baby']],
  joseph: [[0, 'ahead'], [6.0, 'mary'], [8.8, 'gate'], [11.4, 'ahead'], [22.5, 'hook'], [27.0, 'ahead'], [36.0, 'baby'], [33.3, 'star'], [36.4, 'baby'], [55.5, 'cow'], [57.0, 'baby'], [69.0, 'star'], [71.7, 'baby'], [86.2, 'ahead'], [93.0, 'lamb'], [102.4, 'star'], [105.4, 'lamb'],
    [111.0, 'baby'], [121.0, 'cow'], [123.5, 'baby'], [134.0, 'ahead'], [139.0, 'star'], [141.2, 'baby'], [158.0, 'ahead'], [167.6, 'star'], [172.6, 'ahead'], [181.0, 'baby'], [190.0, 'baby'], [203.0, 'ahead'], [209.0, 'baby'], [233.4, 'star'], [236.2, 'baby'],
    [270.2, 'star'], [273.2, 'baby']],
};

// ------------------------------------------------------------------ faces (drawn face, CAST-08: the mood is in the eyes, brows and cheeks; the voice owns the mouth)
const SINGERS = ['mary']; // PLAN.md: one voice is heard; Joseph hums with a closed mouth
const LINES = DATA.lines.map((l) => [l.start - 0.05, l.end + 0.1]);
const singing = (n, t) => SINGERS.includes(n) && LINES.some(([a, b]) => t >= a && t < b);
const humming = (n, t) => !SINGERS.includes(n) && LINES.some(([a, b]) => t >= a && t < b);
function faceOf(n, t, o) {
  const seed = n === 'mary' ? 3 : 10; const mary = n === 'mary';
  const shut = blinks(t, seed); const talk = o.mouth ? Object.values(o.mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = clamp(((mary ? 0.5 : 0.36) + held(t, seed + 5, 3.3) * 0.08 + o.tender * (mary ? 0.28 : 0.22) + (o.hum ? 0.06 : 0)) * (1 - talk * 0.22) * (1 - o.wonder * 0.3));
  const lid = (mary ? 0.06 : 0.04) + o.tender * 0.2 + o.soft * 0.3;
  const w = {
    eyeBlinkLeft: max(shut, o.soft * 0.3), eyeBlinkRight: max(shut, o.soft * 0.3),
    eyeSquintLeft: lid, eyeSquintRight: lid, cheekSquintLeft: 0.12 + sm * 0.3, cheekSquintRight: 0.12 + sm * 0.3,
    browInnerUp: clamp(0.06 + o.tender * 0.24 + o.wonder * 0.4 + o.voice * 0.18), browOuterUpLeft: clamp(0.1 + o.wonder * 0.4 + o.voice * 0.3), browOuterUpRight: clamp(0.1 + o.wonder * 0.4 + o.voice * 0.3 + held(t, seed + 8, 4.4) * 0.04),
    mouthSmileLeft: clamp(sm * 1.03), mouthSmileRight: clamp(sm * 0.97), jawOpen: o.wonder * 0.05, viseme_O: 0,
  };
  if (o.eyeYaw > 0.02) w.eyeLookLeft = 0.6 * min(1, o.eyeYaw / 0.45); if (o.eyeYaw < -0.02) w.eyeLookRight = 0.6 * min(1, -o.eyeYaw / 0.45);
  if (o.eyePitch > 0.02) w.eyeLookDown = 0.5 * min(1, o.eyePitch / 0.3); if (o.eyePitch < -0.02) w.eyeLookUp = 0.6 * min(1, -o.eyePitch / 0.4);
  if (o.mouth) { w.jawOpen = 0; delete w.viseme_O; for (const [k, v] of Object.entries(o.mouth)) w[k] = max(w[k] || 0, v); }
  for (const k of Object.keys(w)) w[k] = clamp(w[k]);
  for (const side of ['Left', 'Right']) { const b = w[`eyeBlink${side}`]; if (b) w[`eyeSquint${side}`] *= 1 - b; }
  return w;
}

export class Manger58Stage {
  /** opts (tests): { load(name) -> Promise<scene>, set, baby, lamb, cow } */
  static async create(opts = {}) {
    const url = (n) => `/media/episode-58-cast/${n}.glb`;
    const load = opts.load || (async (n) => (await loadGLTF(url(n))).scene);
    const people = await Promise.all(SPECS.map(async ([n, h, hr, build]) => {
      const scene = await load(n);
      const a = new Person(opts.load ? scene : clone(scene), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const P = a.restPos;
      a.thigh = P.LeftUpLeg.distanceTo(P.LeftLeg); a.shin = P.LeftLeg.distanceTo(P.LeftFoot); a.leg = a.thigh + a.shin; a.jointY = P.LeftUpLeg.y;
      a.ankle = P.LeftFoot.y; a.hipY = P.Hips.y; a.hipX = abs(P.LeftUpLeg.x); a.shoulderX = abs(P.LeftArm.x); a.shoulderY = P.LeftArm.y; a.arm = P.LeftArm.distanceTo(P.LeftForeArm) + P.LeftForeArm.distanceTo(P.LeftHand);
      const top = h * hr * 0.46;
      a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m) m.metalness = 0; });
      measureBody(a); measureMore(a); rigHands(a);
      a.morphKeys = new Set(); a.obj.traverse((o) => { for (const k in o.morphTargetDictionary || {}) a.morphKeys.add(k); });
      a.seatD = a.thigh * 0.95 + 0.04; // the pelvis stands this far ahead of its seat, then slides back onto it
      return a;
    }));
    const s = new Manger58Stage();
    s.set = opts.set || buildManger58(); s.group = s.set.group;
    s.marks = {}; for (const [k, v] of Object.entries(MARKS)) { const m = s.set.marks?.[k]; s.marks[k] = m ? [m.x, m.z, m.h] : v; }
    const base = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    const patch = (x, z, x0, x1, z0, z1, e = 0.3) => clamp((x - x0) / e + 1) * clamp((x1 - x) / e + 1) * clamp((z - z0) / e + 1) * clamp((z1 - z) / e + 1);
    const ground = (x, z) => base(x, z) + max(0.03 * patch(x, z, 0.7, 1.6, -6.0, -3.2), 0.02 * patch(x, z, -1.0, 0.25, -6.0, -5.1)); // set straw patches stand 2-3 cm proud of the floor: the feet stand on them
    s.ground = ground;
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    const A = s.actors;
    s.front = { mary: seatFront(s.marks, 'MB', A.mary.seatD), joseph: seatFront(s.marks, 'JS', A.joseph.seatD) };
    s.J = { ...routes(ground, s.marks, s.front), ...beastRoutes(ground, s.marks) };
    s.turns = { mary: turnTable(s.J.mary), joseph: turnTable(s.J.joseph) };
    s.pivots = { mary: pivotSegments(s.turns.mary), joseph: pivotSegments(s.turns.joseph) };
    for (const a of people) s.group.add(a.holder);
    s.baby = opts.baby || new Manger58Baby(); s.group.add(s.baby.group);
    s.lamb = opts.lamb || await Manger58Beast.create('lamb'); s.cow = opts.cow || await Manger58Beast.create('cow');
    s.turns.lamb = turnTable(s.J.lamb); s.turns.cow = turnTable(s.J.cow); s.group.add(s.lamb.group); s.group.add(s.cow.group);
    s.lantern = s.set.props?.lanternJoseph?.group || new THREE.Group(); if (!s.lantern.parent) s.group.add(s.lantern);
    s.hayProp = s.set.props?.hayManger; s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    s.bp = { pos: V(), quat: new THREE.Quaternion() };
    return s;
  }

  /** declared contacts for the clipping gate: the hands that hold or lay the baby, rest on the manger rim, take the lantern or give a finger (a hand may enter hay, linen and the baby's wrap by up to 4 cm in those windows only) */
  collision() {
    const contacts = []; const arm = (who, side) => (side ? `${side} hand|${side} forearm` : 'hand|forearm');
    const add = (who, side, from, to, b, reason) => contacts.push({ a: who, aPart: arm(who, side), b, from, to, maxDepthCm: 4, reason });
    for (const [from, to] of [[27.2, 32.4], [44.2, 47.8], [142.8, 147.6], [150.0, 154.4], [210.4, 215.2], [229.8, 233.0]]) for (const b of ['set:manger58Baby', 'set:hayManger', 'set:linenCloth', 'set:manger58']) add('mary', '', from, to, b, 'Mary lays, lifts, strokes or steadies the baby over the hay');
    add('joseph', 'right', 0, 29, 'set:lanternJoseph', 'Joseph carries and hangs his lantern');
    return { contacts };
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
  /** light hook per shot (PLAN-C): the set drives the sky and the glows from song time; a shot's own light is the engine's `lighting` block */
  light(shot, t) { return shot?.lighting || null; }

  heading(n, t) { return sample(this.turns[n], t); }
  seatWindow(n, t) { if (!SIT) return null; return SEATS[n].find((s) => t >= s.a - 0.01 && t <= s.d + 0.01) || null; }
  /** where a person's pelvis is: the journey point, slid back onto the seat while sitting */
  rootOf(n, t) {
    const p = this.J[n].at(t).p.clone(); const k = seatK(n, t);
    if (k > 0) { const m = this.marks[n === 'mary' ? 'MB' : 'JS']; const f = this.front[n]; p.x += (m[0] - f[0]) * k; p.z += (m[1] - f[1]) * k; }
    return p;
  }
  /** the journey point (where the feet are planted) */
  anchorOf(n, t) { return this.J[n].at(t).p.clone(); }

  point(v, t, cam, n) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'star') return V(...STAR);
    if (v === 'manger') return V(0, 0.8, -6.3);
    if (v === 'baby') return this.babyHead();
    if (v === 'lamb') return this.lamb.headPoint.clone();
    if (v === 'cow') return this.cow.headPoint.clone();
    if (v === 'gate') return V(0.3, 1.0, 2.0);
    if (v === 'hook') return V(...HOOK);
    if (v === 'ahead') { const A = this.actors[n]; const h = this.heading(n, t); return A.holder.position.clone().add(V(sin(h) * 3, 1.4, cos(h) * 3)); }
    return this.actors[v].headPoint();
  }
  babyHead() { return this.baby.headCenter.getWorldPosition(V()); }

  lookTarget(A, t, keys, cam) {
    const from = A.headPoint();
    let cur = this.point(keys[0][1], t, cam, A.name).clone().sub(from);
    for (let i = 1; i < keys.length; i++) {
      const [at, v] = keys[i]; if (t <= at) break;
      const w = ramp(t, at, at + 0.7); const b = this.point(v, t, cam, A.name).clone().sub(from);
      if (w >= 1) { cur = b; continue; }
      const q = new THREE.Quaternion().setFromUnitVectors(cur.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
      const len = lerp(cur.length(), b.length(), w); cur.normalize().applyQuaternion(q).multiplyScalar(len);
    }
    return cur.add(from);
  }

  // ---------------------------------------------------------------- the pose of one person: feet, pelvis, spine (arms come after the baby is placed)
  body(n, t, cam) {
    const A = this.actors[n]; const Jn = this.J[n];
    const state = Jn.at(t); const anchor = state.p.clone(); const root = this.rootOf(n, t); const heading = this.heading(n, t);
    const walk = state.walk && state.walk.w.len > 0.05 ? state.walk : null;
    const h = A.height; const seed = 3 + NAMES.indexOf(n) * 7; const seat = seatK(n, t);
    A.place(root, heading, 0, 1);
    const crouch = min(max(win(t, CROUCH[n] || [], 0.7, 0.7) * (CROUCH_M[n] || 0.15), 0), max(0.02, A.hem - 0.03));
    const bow = win(t, BOW[n] || [], 0.7, 0.7) * (BOW_M[n] || 0.3) * (n === 'joseph' && ((t > 194 && t < 202) || (t > 65 && t < 69.5)) ? 0.45 : 1);
    const gaitOf = (w) => { const sp = w.len / max(0.4, w.b - w.a); return { step: clamp(sp / 2.3, 0.07, 0.6 * A.leg) * (n === 'mary' ? 0.8 : 1), duty: 0.6 }; };
    const gait = walk ? gaitOf(walk.w) : null;
    const feet = walk ? stepFeet({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, A.hipX + 0.012, gait.duty) : null;
    let blend = null;
    if (!walk) for (const w of Jn.walks) { if (w.len < 0.05) continue; const g = gaitOf(w); if (t >= w.b && t < w.b + 0.45) blend = { f: stepFeet({ w, s: w.len - 1e-3 }, g.step, A.hipX + 0.012, g.duty), k: 1 - ease((t - w.b) / 0.45) }; else if (t < w.a && t >= w.a - 0.4) blend = { f: stepFeet({ w, s: 0 }, g.step, A.hipX + 0.012, g.duty), k: ease((t - (w.a - 0.4)) / 0.4) }; }
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / max(0.12, gait.step)) : 0;
    const phase = feet ? feet.phase : 0;
    const free = (1 - clamp(moving)) * (1 - seat);
    const sings = singing(n, t);
    const style = STYLE[n]; const beatP = PI * (t - BEAT0 - style.late) / BEAT;
    const easy = (sings ? 1 : 0.5) * free;
    const turning = !walk && seat < 0.01 && !(blend && blend.k > 0.001) ? turnFeet(this.pivots[n], t) : null;
    const weight = held(t, seed, 4.1) * free; // rest on one leg, then the other (3-4.5 s, slower than a dance)
    const swayX = easy * sin(beatP / 2) * 0.012 * (n === 'mary' ? 1 : 0.6);
    const sway = feet ? sin(phase) * 0.018 * moving : weight * 0.022 * h;
    const bob = feet ? (sin(phase) ** 2 - 0.5) * 0.018 * ease(moving) - 0.004 : 0;
    const eye = this.lookTarget(A, t - 0.2, GAZE[n], cam).sub(A.holder.position); const off = atan2(sin(atan2(eye.x, eye.z) - heading), cos(atan2(eye.x, eye.z) - heading));
    const chestYaw = abs(off) < 2.3 ? clamp(off * 0.4, -0.45, 0.45) * (1 - moving * 0.8) * (1 - seat * 0.45) : 0;
    const hipSeat = SEAT_TOP[n] + A.thighR + 0.005;
    const tall = max(0, A.leg * 0.997 - (A.jointY - A.ankle)) * (1 - seat);
    let drop = -tall + crouch + seat * (A.jointY - hipSeat);
    const planted = feet; // walking feet reach: the pelvis sinks if a foot would be over-stretched
    if (planted && seat < 0.5) for (const side of ['Left', 'Right']) { const f = planted[side]; const hp = A.local((side === 'Left' ? 1 : -1) * A.hipX, A.jointY, 0); const d = hypot(f.p.x - hp.x, f.p.z - hp.z); const len = A.leg * 0.997; const need = (A.jointY - A.ankle) - sqrt(max(0.01, len * len - d * d)); drop = max(drop, need + bob); }
    // while the pelvis slides back onto the seat the planted feet stay where they were: keep the legs from over-stretching
    if (seat > 0 && seat < 0.999) for (const side of ['Left', 'Right']) { const fx = anchor.x + cos(heading) * (side === 'Left' ? 1 : -1) * (A.hipX + 0.012 * h); const fz = anchor.z - sin(heading) * (side === 'Left' ? 1 : -1) * (A.hipX + 0.012 * h); const hp = A.local((side === 'Left' ? 1 : -1) * A.hipX, A.jointY, 0); const d = hypot(fx - hp.x, fz - hp.z); const len = A.leg * 0.997; drop = max(drop, (A.jointY - A.ankle) - sqrt(max(0.01, len * len - d * d))); }
    const ahead = (dt) => { const d = this.heading(n, t + dt) - heading; return clamp(atan2(sin(d), cos(d)), -0.6, 0.6) * (1 - seat); };
    const lead = ahead(0.06), leadH = ahead(0.12);
    const lookUp = n === 'mary' ? 0 : 0;
    const lean = (walk ? 0.045 : 0.01) + bow * 1.0 + lookUp;
    A.shift('Hips', sway + swayX, bob - drop + max(0, sin(t * 2.1 + seed)) * 0.0015, -crouch * 0.18 - bow * 0.04);
    A.turn('Hips', bow * 0.3, feet ? -cos(phase) * 0.087 * moving : chestYaw * 0.18 * (1 - seat), feet ? sin(phase) * 0.045 * moving : -weight * 0.055);
    const rock = ROCK[n] ? win(t, ROCK[n], 0.8, 0.8) * sin(2 * PI * (t - BEAT0 - style.late) / (BEAT * 3)) * (n === 'mary' ? 0.07 : 0.045) : 0; // one slow side rock per 3-beat bar
    const up = this.lookUp(n, t); // head back on a star word
    A.turn('Spine', lean * 0.4 - up * 0.12, chestYaw * 0.34 + (feet ? cos(phase) * 0.087 * moving : 0), held(t, seed + 2, 3.9) * 0.012 + weight * 0.035 + rock * 0.5);
    A.turn('Spine1', lean * 0.35 + sin(t * 2.2 + seed) * 0.006 - up * 0.08, chestYaw * 0.33 + (feet ? cos(phase) * 0.07 * moving : 0), weight * 0.018 + rock * 0.3);
    A.turn('Spine2', lean * 0.25 + sin(t * 2.2 + seed) * 0.008 - up * 0.06, chestYaw * 0.3 + lead, rock * 0.2);
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let pitch = 0; let yaw = m * 0.09;
      if (feet) {
        const f = feet[side]; target = f.p.clone(); target.y += A.ankle + f.lift * max(0.028, A.leg * 0.085) + (f.dy || 0) * 0.5;
        target.y = max(target.y, this.ground(target.x, target.z) + A.ankle);
        pitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : 0;
      } else {
        // standing, pivoting, or sitting: the feet stand at the walker's anchor point (the front point of the seat), hip-wide in its own frame
        const lat = m * (A.hipX + 0.012 * h); let hd = heading; let lift = 0;
        if (turning) { hd = turning[side].h; lift = turning[side].lift; }
        else if (seat > 0.001 || this.seatWindow(n, t)) hd = this.seatHeading(n, t, heading);
        target = V(anchor.x + cos(hd) * lat, 0, anchor.z - sin(hd) * lat); const d = hd - heading; yaw += atan2(sin(d), cos(d));
        target.y = this.ground(target.x, target.z) + A.ankle + lift * A.leg * 0.09;
        if (blend && blend.k > 0.001 && !turning) { const f = blend.f[side]; const tp = f.p.clone(); tp.y += A.ankle + f.lift * 0.03; target.lerp(tp, blend.k); }
      }
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * (0.1 + seat * 0.15), seat * 0.6, 1));
      A.level(`${side}Foot`, pitch);
      A.turn(`${side}Foot`, 0, yaw, 0);
    }
    return { feet, moving, seat, free, sings, easy, beatP, weight, lead, leadH, seed, phase, bow, crouch, rock, up };
  }
  seatHeading(n, t, fallback) { const s = this.seatWindow(n, t); if (!s) return fallback; return STAND[n][2] * D2R; }
  /** head back and eyes up while looking at the star (head pitch >= 20 deg, chest follows a little) */
  lookUp(n, t) { return (GAZE[n].reduce((v, [at, g], i) => (g === 'star' ? max(v, ramp(t, at, at + 0.8) * (1 - ramp(t, (GAZE[n][i + 1]?.[0] ?? 1e9) - 0.3, (GAZE[n][i + 1]?.[0] ?? 1e9) + 0.5))) : v), 0)) * (n === 'mary' && this.holding(t) ? 0.4 : 1); }
  holding(t) { return t < 29.7 || (t > 152 && t < 213.6) ? 1 : 0; }

  // ---------------------------------------------------------------- the baby: a primary object, Mary's hands go to his grip points
  babyPose(t) {
    const M = this.actors.mary; const k = laidK(t);
    const laid = { pos: V(MANGER_BABY.x, MANGER_BABY.y, MANGER_BABY.z), quat: new THREE.Quaternion() };
    const bump = t < 100 ? 0.055 * (1 - ramp(t, 31.8, 32.5)) : t < 200 ? 0.055 * ramp(t, 151.6, 152.1) : 0.055 * (1 - ramp(t, 214.4, 215.1)); laid.pos.y += bump; // the hands are under him over the hay: he is carried 5.5 cm above it until they slide out
    if (k >= 0.9999) return laid;
    // held: across her body below her chin; head toward her left, face rolled toward her (his frame is hers turned 180 deg about the vertical)
    const sp = M.pos('Spine2'); const q = M.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(M.restQ.Spine2.clone().invert());
    const fw = V(0, 0, 1).applyQuaternion(q); const yaw = atan2(fw.x, fw.z);
    const fwd = V(sin(yaw), 0, cos(yaw));
    const hold = { pos: sp.clone().addScaledVector(fwd, M.belly + HOLD.fwd + (win(t, [[190.8, 203.0]], 1.2, 1.2) * 0.19 + win(t, [[152.6, 157.0]], 0.6, 0.8) * 0.05)).add(V(0, HOLD.dy, 0)), quat: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw + PI) };
    if (k <= 0) return hold;
    const kk = this.babyEase ? this.babyEase(k) : k; // along the path: first across (while still high), then down onto the hay
    const pH = ease(clamp(kk / 0.55)); const pV = ease(clamp((kk - 0.3) / 0.7));
    const pos = V(lerp(hold.pos.x, laid.pos.x, pH), max(laid.pos.y + 0.03, lerp(hold.pos.y, laid.pos.y, pV)) + 0.1 * sin(PI * k), lerp(hold.pos.z, laid.pos.z, pH));
    return { pos, quat: hold.quat.clone().slerp(laid.quat, ease(kk)) };
  }
  /** the baby's expression and the tiny hand, from the song time */
  babyState(t, finger) {
    const open = win(t, BABY_OPEN, 0.5, 0.7); const smile = max(0.3 * (1 - open), win(t, BABY_SMILE, 0.7, 0.7)); const yawn = win(t, BABY_YAWN, 0.4, 0.4) * 0.9;
    const hand = win(t, BABY_HAND, 0.8, 0.8); const g = 0; // the finger offer is cut: the tiny hand only waves toward the parents
    const turn = (t > 125.4 && t < 131) ? ramp(t, 125.4, 126.6) * 0.9 : t > 183.5 && t < 190 ? ramp(t, 187.3, 188.6) * 0.8 : 0; // toward the animals, toward the cow's low
    return { eyes: open * (1 - yawn * 0.7), smile, yawn, handOut: hand, grip: g, headTurn: turn, breathe: t };
  }

  // ---------------------------------------------------------------- the hands
  /** everything one palm has to touch at time t, with how strongly: the baby, the manger rim, the swaddle, the lantern, the gate */
  contacts(n, side, m, t, A, baby) {
    const out = []; const add = (p, nv, f, c, w, name) => { if (w > 0.001) out.push({ p, n: nv, f, curl: c, w, name }); };
    const O = V(MANGER_BABY.x, MANGER_BABY.y, MANGER_BABY.z);
    if (n === 'mary') {
      const c = carryOf(t);
      if (c.w > 0.001) {
        const q = baby.quat; const zb = V(0, 0, 1).applyQuaternion(q); const grip = side === 'Left' ? this.baby.gripBack : this.baby.gripBottom;
        const g = grip.getWorldPosition(V()); const xb = V(1, 0, 0).applyQuaternion(q);
        const sh = min(1, 2 * c.slide), su = max(0, 2 * c.slide - 1); const p = g.clone().addScaledVector(zb, 0.05 + 0.20 * sh).add(V(0, -0.006 - 0.03 * win(t, [[190.8, 203.0]], 1.2, 1.2) - (t > 150 && t < 153 ? 0.05 * (1 - ramp(t, 152.0, 152.8)) : 0) + 0.22 * su, 0)); // the hands slide out sideways over the hay first (past the swaddle), then rise; the lift is the same path reversed
        if (!(t > 150 && t < 153)) p.addScaledVector(A.dir(m, 0, 0), 0.21 * (1 - c.w)).addScaledVector(A.dir(0, 0, 1), 0.08 * (1 - c.w)); // (the lift comes in from the side of the swaddle, no sideways pull toward it) // on the way off the baby the hand goes outward, not across her body
        add(p, V(0, 1, 0), zb.clone().negate().setY(0).normalize(), 0.12 + 0.2 * c.slide, c.w, 'baby');
        void xb;
      }
      const rim = (x, z = -6.03) => ({ p: V(x, RIM_Y, z), n: V(0, -1, 0), f: V(0, 0, -1), curl: 0.1 });
      for (const [sd, a, b, fn] of MARY_TOUCH) {
        if (sd !== side || t < a - 0.3 || t > b + 1.0) continue;
        const u = clamp((t - a) / (b - a)); const w = ramp(t, a - 0.3, a + 0.3) * (1 - ramp(t, b - 0.2, b + 0.9)); const r = fn(u, t, O, rim); { const rl = ramp(t, b, b + 0.9); r.p.z += 0.12 * rl; r.p.y += 0.1 * rl; } // letting go: the hand backs away and up, never down through the hay
        add(r.p, r.n, r.f, r.curl, w, r.name || 'touch');
      }
    }
    if (n === 'joseph') {
      if (side === 'Right') { // the hand lantern, carried out to the side in his right hand, hung on the hook with the hand that is away from his head (24.6-26.6), then left there
        const w = (1 - ramp(t, 27.2, 28.6));
        if (t < 28.6) {
          const hang = ramp(t, 24.6, 25.8) * (1 - ramp(t, 26.65, 27.75)); // the hand leaves by the way it came
          const p0 = A.pos('Hips').add(A.dir(-1, 0, 0).multiplyScalar(0.43 + 0.05 * win(t, [[23.8, 25.2]], 0.5, 0.5))).add(V(0, A.arm * 0.26, 0)).add(A.dir(0, 0, 1).multiplyScalar(0.08));
          const p = p0.lerp(V(HOOK[0], HOOK[1] - 0.05, HOOK[2]), hang); p.y += (0.06 * ramp(t, 25.2, 25.8) + 0.18 * ramp(t, 26.3, 26.65)) * (1 - ramp(t, 27.2, 27.9)); // the grip is the handle ring 6 cm above the body; the hand lets go straight upward first  // lets go and the hand leaves to the side, away from the lantern
          add(p, V(0, 1, 0).lerp(V(0, 0, -1), 0.1).normalize(), A.dir(0, 0, 1), 0.85, w, 'lantern');
        }
      }
      for (const [sd, a, b, fn] of JOSEPH_TOUCH) {
        if (sd !== side || t < a - 0.3 || t > b + 1.0) continue;
        const u = clamp((t - a) / (b - a)); const w = ramp(t, a - 0.3, a + 0.3) * (1 - ramp(t, b - 0.2, b + 0.9)); const r = fn(u, t); { const rl = ramp(t, b, b + 0.9); r.p.z += 0.12 * rl; r.p.y += 0.1 * rl; if (sd === 'Right') r.p.addScaledVector(A.dir(m, 0, 0), 0.12 * rl); }
        add(r.p, r.n, r.f, r.curl, w, r.name || 'touch');
      }
    }
    return out;
  }

  /** a free wrist target stays out of the manger (box, 4 cm margin plus the hand's length) and out of the other person's body */
  avoid(A, p, n) {
    const lifting = this.t > 149.8 && this.t < 151.6 && p.x > -0.45 && p.x < 0.3; const top = lifting ? 1.0 : 0.86; // the laid baby's wrap tops out near 0.92: the hand waits above it until the reach-in
    if (p.x > -0.7 && p.x < 0.7 && p.z < -5.62 && p.y < top) { const dz = -5.62 - p.z, dy = top - p.y, dw = p.x < -0.5 ? p.x + 0.7 : 9, de = p.x > 0.5 ? 0.7 - p.x : 9; const m = min(dz, dy, dw, de); const k = A.pos('Hips').x > 0.8 && p.y > 0.3 ? win(this.t, [[71.3, 73.0]], 0.5, 0.5) : 0; const z0 = p.z; if (m === dw) p.x -= dw; else if (m === de) p.x += de; else if (m === dz) p.z += dz; else p.y += dy; if (k > 0) p.z = lerp(p.z, -5.62, k) + (m === dz ? 0 : 0) * z0; } // Joseph beside the manger's end at 71-73: the hand leaves by the front face, blended in and out (no flipping between faces)
    return this.avoidPerson(A, p, n);
  }
  avoidPerson(A, p, n) {
    const o = this.actors[n === 'mary' ? 'joseph' : 'mary']; const hp = o.pos('Hips'); const d = depthIn(o, p, 0.07 + 0.2 * win(this.t, [[9.7, 10.7]], 0.3, 0.5));
    if (d > 0) { const dir = V(p.x - hp.x, 0, p.z - hp.z); if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1); dir.normalize(); p.addScaledVector(dir, d + 0.03 * clamp(d / 0.02)); }
    return p;
  }

  gesture(A, n, side, m, t, relaxed) {
    const target = relaxed.clone();
    for (const [a, b, g, which] of HANDS[n]) {
      if (which !== 'B' && which !== side[0]) continue;
      if (t < a - 0.45 || t > b + 1.6) continue;
      const tg = t - LAG[n] * 0.5; const w = spring((tg - (a - 0.45)) / 1.5) * (1 - ramp(tg, b, b + 1.3));
      if (w <= 0.001) continue;
      const own = seedOf(n, a, m);
      const vary = V((noise(own, 1) - 0.5) * 0.09 + held(t, own, 1.9) * 0.022, (noise(own, 2) - 0.5) * 0.11 + held(t, own + 3, 2.3) * 0.024, (noise(own, 3) - 0.5) * 0.07).multiplyScalar(A.arm);
      const pos = g(A, side, m, t).add(vary);
      const sh = A.pos(`${side}Arm`); const x = target.clone().sub(sh), y = pos.sub(sh); const lx = x.length(), ly = y.length(); x.normalize(); y.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(x, y).slerp(new THREE.Quaternion(), 1 - w);
      x.applyQuaternion(q).multiplyScalar(lerp(lx, ly, w) * (1 - 0.17 * sin(PI * clamp(w)))); target.copy(sh).add(x).addScaledVector(A.dir(0, 0, 1), sin(PI * clamp(w)) * A.arm * 0.14);
    }
    return target;
  }

  arms(n, t, cam, B, baby) {
    const A = this.actors[n]; const h = A.height; const { feet, moving, seat, free, phase, seed } = B;
    A.padExtra = ((t > 62 && t < 76) || (t > 140 && t < 157) || (t > 190 && t < 206) || (t > 228 && t < 233.5) || (t > 256 && t < 276) || (t > 22 && t < 38) || (n === 'joseph' && (t < 29.5 || (t > 70.5 && t < 73.5)))) ? 0.035 : 0; // leaning in over the rim: the sleeves stay further off the torso
    this.used[n] = {};
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI) - 0.3) * STYLE[n].swing * moving : 0;
      const sh = A.pos(`${side}Arm`);
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.24 + 0.022 * h + (n === 'joseph' ? 0.25 * win(t, [[33.5, 38.5]], 0.5, 0.5) - 0.12 * win(t, [[70.8, 73.2]], 0.5, 0.5) : 0))).add(V(0, -A.arm * (0.935 - abs(swing) * 0.1 - max(0, swing) * 0.2), 0))
        .add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.13 + swing + seat * 0.4) + sin(t * 2 * PI / (BEAT * 4) + seed + m) * 0.008));
      const still2 = free * (1 - 0.3 * seat); if (still2 > 0.01) relaxed.lerp(idlePose(A, n, side, m, t, seed), still2);
      if (seat > 0.01) relaxed.lerp(A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(0.07 + A.belly * 0.5)).add(V(0, A.arm * 0.2, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.belly + 0.08)), seat * 0.8); // seated: hands rest in the lap
      const target = V();
      for (const [d, k] of [[-0.1, 1], [-0.05, 2], [0, 3], [0.05, 2], [0.1, 1]]) {
        const h1 = this.gesture(A, n, side, m, t + d, relaxed);
        clearTarget(A, side, m, h1); this.avoid(A, h1, n);
        target.addScaledVector(h1, k / 9);
      }
      const reachTo = target.clone().sub(sh); if (reachTo.length() > A.arm * 0.985) target.copy(sh).addScaledVector(reachTo.normalize(), A.arm * 0.985);
      const rest = target.clone().sub(sh); const ky = rest.y / A.arm, kz = rest.dot(A.dir(0, 0, 1)) / A.arm;
      const high = ease(clamp((ky + 0.35) / 0.85)); const front = clamp((kz - 0.2) * 1.8) * (1 - high * 0.6);
      const pole = A.dir(m * 0.2, -0.15, -1).lerp(A.dir(m, -0.55, -0.25), high).lerp(A.dir(m * 0.75, -0.85, -0.3), front);
      A.turn(`${side}Shoulder`, 0, 0, m * (high * 0.16 + sin(t * 2.2 + seed) * 0.014));
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole);
      for (let it = 0; it < 3; it++) { const fc = forearmClear(A, side, m); const kk = min(1, fc.pen / 0.012); kk * kk; target.add(fc.move.multiplyScalar(1.1 * kk * kk * (3 - 2 * kk))); this.avoid(A, target, n); pole.addScaledVector(A.dir(m, 0, 0), 0.2 * kk); A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole); }
      sideBySide(A, side, m); palmLevel(A, side, m, high > 0.6 ? V(-m * 0.15, 0, 1) : null);
      let gripV = 0.22;
      const list = this.contacts(n, side, m, t, A, baby);
      if (list.length) {
        let sum = 0; let top = 0; const p = V(), nv = V(), f = V(); let c = 0;
        for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); nv.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += x.curl * k; }
        p.multiplyScalar(1 / sum); nv.normalize(); f.normalize(); c /= sum;
        const pole2 = list.some((x) => x.name === 'baby') ? A.dir(m * 1.0, -1, -0.45) : pole;
        reachPalm(A, side, m, p, nv, f, top, pole2);
        for (let it = 0; it < 4 && top > 0.2; it++) { const fc = forearmClear(A, side, m); pole2.addScaledVector(A.dir(m, 0, 0), 2.0 * min(1, fc.pen / 0.012)); reachPalm(A, side, m, p, nv, f, top, pole2); }
        gripV = lerp(gripV, c, top);
        const main = list.reduce((a, b) => (b.w > a.w ? b : a));
        this.used[n][side] = { name: main.name, p, n: nv, w: top, reach: p.distanceTo(A.pos(`${side}Arm`)) / A.arm, miss: palmAt(A, side).distanceTo(p) };
      }
      curl(A, side, m, gripV);
    }
  }

  headAndFace(n, t, cam, B) {
    const A = this.actors[n]; const { seed, sings, beatP, weight, lead, leadH, feet, moving, phase, up } = B; const style = STYLE[n];
    const look = this.lookTarget(A, t, GAZE[n], cam);
    { const hp = A.headPoint(); const d = look.clone().sub(hp); const hz = hypot(d.x, d.z); const most = Math.tan(24 * D2R) * hz;
      A.gaze(-d.y > most && hz > 0.05 ? hp.clone().add(V(d.x, -most, d.z)) : look, 0.8); }
    const hq = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
    const d = look.clone().sub(A.headPoint()).applyQuaternion(hq.invert());
    const front = clamp(d.z / max(0.01, d.length()) * 2);
    const eyeYaw = clamp(atan2(d.x, max(0.05, d.z)), -0.5, 0.5) * front, eyePitch = clamp(-atan2(d.y, hypot(d.x, d.z)), -0.45, 0.45) * front;
    const x = t * 60, k = floor(x); const env = k >= 0 && k < DATA.env60.length - 1 ? lerp(DATA.env60[k], DATA.env60[k + 1], x - k) : 0;
    let tender = 0; const keys = GAZE[n];
    for (let i = 0; i < keys.length; i++) { const [at, v] = keys[i]; const next = keys[i + 1]?.[0] ?? 1e9; if (v === 'baby' || v === 'lamb' || v === 'mary' || v === 'joseph') tender = max(tender, span(t, at + 0.3, next, 0.5)); }
    const wonder = max(up * 0.5, 0);
    const soft = n === 'mary' && t > 283.5 ? ramp(t, 283.5, 286.0) * 0.8 : 0; // the outro: her eyes soften (never closed)
    const w = faceOf(n, t, { tender, wonder, soft, voice: sings ? clamp(env) : 0, mouth: sings ? this.mouth(t) : null, eyeYaw, eyePitch, hum: humming(n, t) });
    A.face(w);
    A.turn('Head', held(t, seed + 3, 2.9) * 0.025 + easeBeat(t, beatP, sings) * 0.03 - up * 0.1, held(t, seed + 7, 2.3) * 0.04, held(t, seed + 11, 3.1) * 0.05 - weight * 0.05 + (sings ? sin(beatP / 2) * 0.04 : 0));
    A.turn('Neck', 0, (leadH - lead) * 0.5 - (feet ? cos(phase) * 0.07 * moving : 0), 0); A.turn('Head', 0, (leadH - lead) * 0.5, 0);
  }

  // ---------------------------------------------------------------- the animals
  poseLamb(t) {
    const L = this.lamb; const state = this.J.lamb.at(t); const walk = state.walk && state.walk.w.len > 0.1 ? state.walk : null;
    const prev = this.J.lamb.at(t - 0.1).p, nxt = this.J.lamb.at(t + 0.1).p; const speed = hypot(nxt.x - prev.x, nxt.z - prev.z) / 0.2;
    const done = this.J.lamb.walks.reduce((a, w) => (t >= w.b ? a + w.len : a), 0) + (walk ? walk.s : 0);
    const star = t > 83.0 && t < 108 ? V(...STAR) : null; const heading = this.heading('lamb', t);
    let look = null; let weight = 0.9;
    if (t < 83.0) look = V(state.p.x + 2, 0.15, state.p.z); // grazing
    else if (t < 86.4 || (t > 101.4 && t < 104.6)) look = star;
    else if (walk) look = null;
    else look = this.babyHead();
    const rest = ramp(t, 143.0, 145.5); const dn = hypot(state.p.x - this.marks.LB[0], state.p.z - this.marks.LB[1]); const over = 0.02 * win(t, [[109.7, 110.3]], 0.2, 0.2) + 0.11 * clamp((0.56 - dn) / 0.12) + 0.10 * clamp((0.9 - dn) / 0.2) * clamp((dn - 0.3) / 0.12); // the nest's straw stands 7.5 cm proud of the floor, its rim another 6 cm: the lamb stands on the straw and steps over the rim
    const sleepy = t > 262.0 ? ramp(t, 262.0, 264.0) : 0;
    L.setState({ x: state.p.x, z: state.p.z, heading, speed: walk ? speed : 0, walk: done, ground: over > 0.001 ? (x, z) => this.ground(x, z) + over : this.ground, look, lookWeight: weight, headDip: t < 83.0 ? 0.55 : (t > 214.6 && t < 217 ? 0.5 : null), rest, eyes: 1 - sleepy, flickAt: bumpsAt(t, [48.2, 66.4, 92.5, 111, 131.8, 143.1, 160.4, 210, 244]) });
    L.pose(t);
  }
  poseCow(t) {
    const C = this.cow; const state = this.J.cow.at(t); const walk = state.walk && state.walk.w.len > 0.05 ? state.walk : null;
    const done = this.J.cow.walks.reduce((a, w) => (t >= w.b ? a + w.len : a), 0) + (walk ? walk.s : 0);
    const prev = this.J.cow.at(t - 0.1).p, nxt = this.J.cow.at(t + 0.1).p; const speed = hypot(nxt.x - prev.x, nxt.z - prev.z) / 0.2;
    const low = max(...COW_LOW.map(([a, k]) => hit(t, a - 0.6, 3.6) * k));
    const chew = win(t, [[58, 78], [88, 118], [135, 148], [160, 184], [196, 213], [222, 250]], 0.6, 0.6) * (1 - low);
    const lookBaby = win(t, [[47.8, 52.0], [119.5, 124], [184, 190], [250, 255]], 0.6, 0.6);
    const eyes = 1 - ramp(t, 254.6, 256.6);
    const dip = win(t, [[214.6, 217.0]], 0.5, 0.5) * 0.6;
    C.setState({ x: state.p.x, z: state.p.z, heading: this.heading('cow', t), speed: walk ? speed : 0, walk: done, ground: this.ground, look: lookBaby > 0.01 ? this.babyHead() : null, lookWeight: lookBaby, headDip: dip > 0.01 ? dip : null, low, chew, eyes, lift: 0.15 * low, flickAt: bumpsAt(t, [60, 140, 190, 230]) });
    C.pose(t);
  }

  pose(t, camera) {
    const cam = camera.position.clone();
    this.set.update(t);
    this.t = t;
    for (const n of NAMES) { const A = this.actors[n]; A.holder.position.copy(this.rootOf(n, t)); A.holder.rotation.set(0, this.heading(n, t), 0); }
    this.group.updateMatrixWorld(true);
    this.used = {};
    const B = {};
    for (const n of NAMES) B[n] = this.body(n, t, cam); // feet, hips, spine: both people before the baby is placed on anyone
    this.group.updateMatrixWorld(true);
    // the baby is placed from Mary's posed chest and the keyed lay/lift path, then his face and tiny hand; her hands go to his grip points
    const bp = this.babyPose(t); this.bp = bp;
    this.baby.group.position.copy(bp.pos); this.baby.group.quaternion.copy(bp.quat);
    this.baby.set(this.babyState(t)); this.baby.group.updateMatrixWorld(true);
    if (this.hayProp?.level) this.hayProp.level(1);
    this.poseLamb(t); this.poseCow(t);
    this.group.updateMatrixWorld(true);
    for (const n of NAMES) this.headAndFace(n, t, cam, B[n]);
    this.group.updateMatrixWorld(true);
    for (const n of NAMES) this.arms(n, t, cam, B[n], bp);
    this.group.updateMatrixWorld(true);
    this.placeLantern(t);
    this.group.updateMatrixWorld(true);
  }
  /** Joseph's lantern: in his left hand until it hangs on the hook (24.8), then on the hook */
  placeLantern(t) {
    const J = this.actors.joseph;
    if (t < 26.8) { const p = palmAt(J, 'Right'); this.lantern.position.copy(p).add(V(0, 0.012, 0)).lerp(V(...HOOK), ramp(t, 25.6, 26.6)); this.lantern.rotation.set(0, 0, 0.04 * sin(t * 2.2) * (1 - ramp(t, 25.6, 26.6))); }
    else { this.lantern.position.set(...HOOK); this.lantern.rotation.set(0, 0, 0); }
  }
}
const easeBeat = (t, beatP, sings) => (sings ? sin(beatP) : 0);
const bumpsAt = (t, list) => { let best = -99; for (const a of list) if (t >= a && a > best) best = a; return best; };

// crouch (metres) and bow (radians) windows: [from, to] each eased over 0.7 s; amounts per person below
const CROUCH_M = { mary: 0.15, joseph: 0.12 }; const BOW_M = { mary: 0.3, joseph: 0.3 };
const CROUCH = { mary: [[27.6, 32.6], [150.3, 153.9], [210.9, 215.6]], joseph: [] };
const BOW = { mary: [[27.6, 32.6], [44.4, 46.9], [142.8, 146.6], [150.3, 153.9], [210.9, 215.6], [229.9, 232.2]], joseph: [] };
const ROCK = { mary: [[78.2, 80.7], [147.5, 149.8], [162.0, 207.0], [213.0, 215.0], [273.7, 283.5]], joseph: [[78.7, 80.7], [147.9, 149.8], [274.0, 283.5]] };
// Mary's touches: [side, from, to, fn(u, t, O, rim) -> {p, n, f, curl}]  O = the laid baby's origin
const MARY_TOUCH = [
  ['Right', 44.6, 46.9, (u, t, O) => ({ p: V(O.x + lerp(-0.02, 0.10, u), O.y + SWADDLE_TOP, O.z + 0.02), n: V(0, -1, 0), f: V(0, 0, -1), curl: 0.08, name: 'hush' })],
  ['Right', 143.0, 146.6, (u, t, O) => ({ p: V(-0.57, RIM_Y, -6.2 + 0.012 * sin(t * 2 * PI / 1.95)), n: V(0, -1, 0), f: V(1, 0, 0), curl: 0.1, name: 'rock' })],
  ['Left', 230.2, 232.0, (u, t, O) => ({ p: V(O.x + lerp(-0.1, 0.12, u), O.y + 0.145, O.z + 0.075), n: V(0, -0.6, -0.8).normalize(), f: V(1, 0, 0), curl: 0.1, name: 'tuck' })],
];
const JOSEPH_TOUCH = [
];
const HOLD = { fwd: 0.2, dy: -0.2 };
export const HOLD_FWD_FINGER = [[189.0, 205.0, 0.12]];
// cow lows: [time of the word, strength]
const COW_LOW = [[52.7, 1], [121.7, 0.8], [187.3, 1], [253.2, 0.5]];
export { SEATS, laidK as babyLaid, STAR, HOOK, MANGER_BABY, SWADDLE_TOP, RIM_Y };
