// Episode 52 "Jolly Old Saint Nicholas": Santa sits very still (a doll), a little girl whispers her secret into his ear.
// Opt-in: shots with setting.nick6 (camera.toy = the shot's camera spec). Every pose is a pure function of song time.
// Earlier stages (Toy5 etc.) are untouched; person()/hands/face helpers are copied from Toy5.js on purpose.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { buildNick6, TOP } from './Nick6Set.js';
import { buildProps } from './Nick6Props.js';
import { Deer } from './Toy5Deer.js';
import { environmentWhite } from './Bells6White.js';
import { mouthTrackVoice } from './Nick6Mouth.js';
import DATA from './nick6-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
const T = TOP;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const wave = (t, a, b, hz) => pulse(t, a, b, 0.25) * sin((t - a) * hz * PI * 2);
const bumps = (t, times, len = 0.3) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);

// ------------------------------------------------------------------ the roof and the sleigh
const ROOF = [-0.6, T, -1.6];
const RISE = (t) => { // lifts off the roof at 149.6 and crosses the night sky past the moon
  const u = clamp((t - 149.6) / 6.0); const e = u * u;
  return V(ROOF[0] - 22 * e, ROOF[1] + 2 + 38 * e, ROOF[2] - 60 * e);
};
const CROSS = (t) => { const u = clamp((t - 167.5) / 9.0); return V(lerp(-70, 70, u), 26 + 10 * sin(u * 2.6), -110 + 24 * u); };
export function sleighAt(t) {
  let p = V(...ROOF); let heading = -PI / 2; let pitch = 0; let flying = false; let visible = true;
  if (t >= 149.6 && t < 156.0) { const a = RISE(t - 0.12); const b = RISE(t + 0.12); p = RISE(t); const d = b.sub(a); heading = atan2(d.x, d.z); pitch = -atan2(d.y, max(0.01, hypot(d.x, d.z))) * 0.5; flying = t > 150.3; }
  else if (t >= 156.0 && t < 167.4) visible = false;
  else if (t >= 167.4) { const a = CROSS(t - 0.12); const b = CROSS(t + 0.12); p = CROSS(t); const d = b.sub(a); heading = atan2(d.x, d.z); pitch = -atan2(d.y, max(0.01, hypot(d.x, d.z))) * 0.5; flying = true; visible = t < 177.5; }
  return { p, heading, pitch, flying, visible };
}
export const sleighLocal = (S, x, y, z) => V(x, y, z).applyEuler(new THREE.Euler(S.pitch, S.heading, 0, 'YXZ')).add(S.p);

// ------------------------------------------------------------------ reversed footfalls: a climb read backwards is the climb down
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
/** the same moves run backwards inside [t0, t1] */
function reverseMoves(L0, R0, moves, t0, t1) {
  const at = { Left: [...L0], Right: [...R0] }; const steps = [];
  for (const [a, b, side, to, lift] of moves) { steps.push({ side, from: [...at[side]], to, a, b, lift }); at[side] = [...to]; }
  const out = steps.slice().reverse().map((s) => [t0 + t1 - s.b, t0 + t1 - s.a, s.side, s.from, s.lift]);
  return { L0: at.Left, R0: at.Right, moves: out };
}
// up the chimney steps to the rim (Toy5 numbers: the steps are at z -1.45 and -1.8 in front of the flue)
const CH_L0 = [2.19, T, -1.18]; const CH_R0 = [2.41, T, -1.18];
const CH_MOVES = [[0, 0.28, 'Right', [2.4, T + 0.23, -1.45]], [0.32, 0.6, 'Left', [2.2, T + 0.23, -1.45]], [0.62, 0.9, 'Right', [2.4, T + 0.45, -1.8]], [0.92, 1.19, 'Left', [2.2, T + 0.45, -1.8]]];
// down from the seat of the sleigh to the roof (Toy5 numbers), run backwards = climbing aboard
const sleighP = (x, y, z) => { const w = sleighLocal({ p: V(...ROOF), heading: -PI / 2, pitch: 0 }, x, y, z); return [w.x, w.y, w.z]; };
const SL_L0 = sleighP(0.11, 0.38, -0.68); const SL_R0 = sleighP(-0.11, 0.38, -0.68);
const SL_MOVES = [
  [0, 0.25, 'Right', sleighP(0.05, 0.38, -0.28)], [0.25, 0.5, 'Left', sleighP(0.3, 0.38, -0.03)], [0.52, 0.75, 'Right', sleighP(0.34, 0.38, 0.17)],
  [0.78, 1.02, 'Right', sleighP(0.73, 0.26, 0.17)], [1.04, 1.26, 'Left', sleighP(0.73, 0.26, -0.03)],
  [1.3, 1.52, 'Right', sleighP(0.95, 0.13, 0.17)], [1.54, 1.76, 'Left', sleighP(0.95, 0.13, -0.03)],
  [1.88, 2.2, 'Left', sleighP(1.36, 0, -0.03), 0.17], [1.88, 2.2, 'Right', sleighP(1.36, 0, 0.17), 0.17],
];
const BOARD = reverseMoves(sleighP(0.11, 0.38, -0.68), sleighP(-0.11, 0.38, -0.68), SL_MOVES.map(([a, b, s, to, l]) => [a, b, s, to, l]), 0, 2.2);
// BOARD is expressed in reverse starting from the ground end: its L0/R0 are the feet where the climb ENDS in the forward direction

// ------------------------------------------------------------------ marks
const CHAIR = [0.85, 0, -1.88]; const CHAIR_YAW = -20 * D2R; // Santa's seat (the armchair turned 20 deg east)
const ROW = { posy: [1.72, 0, -1.8], susy: [2.12, 0, -1.8], nelly: [2.52, 0, -1.82], johnny: [2.92, 0, -1.85] };
const NEST = { posy: [2.5, 0.14, -0.38], susy: [1.95, 0.14, -0.38], nelly: [1.4, 0.14, -0.38], johnny: [0.85, 0.14, -0.38] };
const WIN = { posy: [0.4, 0, 2.8], susy: [0.85, 0, 2.8], nelly: [2.55, 0, 2.78], johnny: [3.05, 0, 2.78] };
const STOOL = [1.5, 0, -1.6];

// ------------------------------------------------------------------ the journeys
const SANTA = new Journey([2.3, 0.12, -2.45], [
  { a: 2.4, b: 3.7, pts: [[2.2, 0.06, -2.1], [1.85, 0, -1.8], [1.2, 0, -1.45], [0.95, 0, -1.4]] },
  { a: 104.5, b: 105.6, pts: [[0.8, 0, -1.3], [0.3, 0, -1.35]] },
  { a: 106.2, b: 110.6, pts: [[0.9, 0, -1.45], [1.6, 0, -1.58], [2.55, 0, -1.7]] },
  { a: 111.2, b: 112.4, pts: [[2.8, 0, -1.7]] },
  { a: 113.6, b: 114.8, pts: [[2.2, 0, -1.7]] },
  { a: 118.4, b: 119.6, pts: [[2.55, 0, -1.7]] },
  { a: 120.2, b: 121.4, pts: [[1.85, 0, -1.7]] },
  { a: 132.4, b: 135.0, pts: [[1.0, 0, -1.5], [0.2, 0, -1.55], [-0.15, 0, -1.7]] },
  { a: 137.0, b: 139.4, pts: [[0.8, 0, -1.4], [1.9, 0, -0.9], [2.5, 0, -0.78]] },
  { a: 140.6, b: 142.4, pts: [[2.3, 0, -1.6], [2.3, 0.06, -2.2]] },
], [[0, 0], [3.7, 0, 0.6], [104.5, 0, 0.6], [105.6, -80], [106.2, -80], [111.1, 180, 0.6], [112.4, 180], [113.6, 180], [114.8, 180], [118.4, 180], [119.6, 180], [120.2, 180], [121.4, 180], [132.4, 180], [135.0, 0, 0.8], [137, 0], [139.4, 0, 0.7], [140.5, 180, 0.8], [142.4, 180]]);
const POSY = new Journey([-3.4, 0, -1.6], [
  { a: 0.6, b: 6.0, pts: [[-2.3, 0, -1.62], [-0.6, 0, -1.35], [0.4, 0, -1.15], [0.82, 0, -1.12]] },
  { a: 6.7, b: 7.7, pts: [[1.2, 0, -1.1], [1.38, 0, -1.2]] },
  { a: 49.9, b: 50.7, jump: [1.38, 0, -1.25], pts: [[1.62, 0, -1.6], [ROW.posy[0], 0, ROW.posy[2]]] },
  { a: 85.6, b: 91.0, pts: [[2.5, 0, -1.35], [2.5, 0.14, -0.7], [NEST.posy[0], 0.14, NEST.posy[2]]] },
  { a: 153.4, b: 154.9, pts: [[2.3, 0, -0.7], [1.75, 0, -1.55]] },
  { a: 164.3, b: 167.0, pts: [[1.2, 0, -0.6], [WIN.posy[0] + 0.1, 0, 1.9], [WIN.posy[0], 0, WIN.posy[2]]] },
], [[0, 90], [6.0, 180, 0.7], [7.0, 90], [7.7, -90, 0.4], [50.7, 0], [85.5, 180, 0.5], [90.9, 180], [153.4, 160], [154.9, 0, 0.6], [162, 20], [167.0, 0, 0.5]]);
const SUSY = new Journey([-3.9, 0, -1.2], [
  { a: 10.8, b: 16.5, pts: [[-2.3, 0, -1.5], [-0.5, 0, -1.2], [1.3, 0, -0.95]] },
  { a: 31.5, b: 33.1, pts: [[1.7, 0, -1.4], [ROW.susy[0], 0, ROW.susy[2]]] },
  { a: 59.4, b: 60.0, pts: [[ROW.susy[0], 0, ROW.susy[2] + 0.5]] },
  { a: 66.1, b: 66.7, pts: [[ROW.susy[0], 0, ROW.susy[2]]] },
  { a: 86.0, b: 91.2, pts: [[2.3, 0, -1.2], [2.0, 0.14, -0.7], [NEST.susy[0], 0.14, NEST.susy[2]]] },
  { a: 157.0, b: 158.8, pts: [[2.1, 0, -0.6], [2.1, 0, -1.4]] },
  { a: 165.6, b: 168.3, pts: [[1.4, 0, -0.2], [0.9, 0, 1.8], [WIN.susy[0], 0, WIN.susy[2]]] },
], [[0, 90], [16.5, 0, 0.5], [31.5, 0], [33.1, 0, 0.4], [66.7, 0], [86.0, 180, 0.5], [91.1, 180], [157.0, 180], [158.8, 0, 0.6], [168.3, 0, 0.5]]);
const NELLY = new Journey([-3.9, 0, -1.9], [
  { a: 11.0, b: 16.7, pts: [[-2.3, 0, -1.75], [-0.4, 0, -1.4], [1.85, 0, -1.2]] },
  { a: 31.6, b: 33.2, pts: [[2.2, 0, -1.4], [ROW.nelly[0], 0, ROW.nelly[2]]] },
  { a: 65.0, b: 65.7, pts: [[ROW.nelly[0], 0, ROW.nelly[2] + 0.5]] },
  { a: 72.6, b: 73.2, pts: [[ROW.nelly[0], 0, ROW.nelly[2]]] },
  { a: 86.2, b: 91.3, pts: [[2.6, 0, -1.2], [1.6, 0.14, -0.7], [NEST.nelly[0], 0.14, NEST.nelly[2]]] },
  { a: 157.4, b: 159.2, pts: [[2.5, 0, -0.6], [ROW.nelly[0], 0, -1.4]] },
  { a: 165.8, b: 168.6, pts: [[2.0, 0, -0.1], [2.5, 0, 1.8], [WIN.nelly[0], 0, WIN.nelly[2]]] },
], [[0, 90], [16.7, 0, 0.5], [31.6, 0], [33.2, 0, 0.4], [73.2, 0], [86.2, 180, 0.5], [91.2, 180], [157.4, 180], [159.2, 0, 0.6], [168.6, 0, 0.5]]);
const JOHNNY = new Journey([-4.2, 0, -1.6], [
  { a: 11.2, b: 16.9, pts: [[-2.3, 0, -1.6], [0.2, 0, -1.6], [2.35, 0, -1.45]] },
  { a: 31.7, b: 33.3, pts: [[2.8, 0, -1.5], [ROW.johnny[0], 0, ROW.johnny[2]]] },
  { a: 59.3, b: 60.0, pts: [[ROW.johnny[0], 0, ROW.johnny[2] + 0.55]] },
  { a: 62.6, b: 63.3, pts: [[ROW.johnny[0], 0, ROW.johnny[2]]] },
  { a: 85.3, b: 91.0, pts: [[2.9, 0, -1.1], [1.2, 0.14, -0.7], [NEST.johnny[0], 0.14, NEST.johnny[2]]] },
  { a: 156.6, b: 158.6, pts: [[0.9, 0, -0.6], [2.5, 0, -1.4], [2.9, 0, -1.4]] },
  { a: 166.0, b: 168.8, pts: [[2.8, 0, 0.0], [3.0, 0, 1.8], [WIN.johnny[0], 0, WIN.johnny[2]]] },
], [[0, 90], [16.9, 0, 0.5], [31.7, 0], [33.3, 0, 0.4], [63.3, 0], [85.3, 180, 0.5], [91.0, 180], [156.6, 180], [158.6, 0, 0.6], [168.8, 0, 0.5]]);
const PEPPER = new Journey([1.05, 0, -1.3], [
  { a: 10.8, b: 12.0, jump: [-2.6, 0, -1.7], pts: [[-1.0, 0, -1.4], [0.9, 0, -1.2]] },
  { a: 91.5, b: 94.5, pts: [[0.6, 0, -1.8], [-0.1, 0, -2.2]] },
  { a: 153.0, b: 156.0, pts: [[0.6, 0, -1.5], [3.0, 0, -0.1]] },
], [[0, 180], [12, 150, 0.6], [91.5, -90], [94.5, 0, 0.8], [153, 90], [156, 20, 0.8]]);
const SNOWDROP = new Journey([-0.3, 0.3, -2.5], [
  { a: 154.0, b: 156.4, jump: [-0.3, 0, -2.2], pts: [[0.5, 0, -1.6], [2.9, 0, -0.7], [3.4, 0, -0.55]] },
], [[0, 150], [154.0, 90, 0.1], [156.4, -40, 0.6]]);

// ------------------------------------------------------------------ hand keys
const hands = (keys) => (A, t, relaxed) => {
  const at = (spec) => (spec == null ? relaxed : typeof spec === 'function' ? spec(A, t) : A.local(spec[0] * A.height / A.holder.scale.x * A.k, spec[1] * A.height / A.holder.scale.x * A.k, spec[2] * A.height / A.holder.scale.x * A.k));
  let cur = null; let prev = null;
  for (const [k, spec, dur = 0.6] of keys) { if (t < k) break; prev = cur; cur = [spec, k, dur]; }
  if (!cur) return relaxed.clone();
  const to = at(cur[0]).clone(); const w = ramp(t, cur[1], cur[1] + cur[2]);
  if (w >= 1) return to;
  const a0 = at(prev ? prev[0] : null).clone(); const lift = sin(PI * w) * min(0.06, a0.distanceTo(to) * 0.22);
  const out = a0.lerp(to, w); out.y += lift; return out.addScaledVector(A.dir(0, 0, 1), lift * 0.5);
};
const world = (x, y, z) => () => V(x, y, z);
/** a point in front of the body, given as fractions of height (keys written for adult proportions), pushed outside belly and head */
const frac = (x, y, z) => (A) => {
  const h = A.height; const hipF = A.hipY / h; const shF = A.shoulderY / h; const armK = A.arm / h / 0.33;
  const yy = hipF + (y - 0.52) * (shF - hipF) / 0.29;
  let xx = x * max(armK, A.shoulderX / h / 0.11); let zz = z * max(0.8, armK);
  if (yy > shF + 0.03 && abs(xx) < A.headHalf / h + 0.04) { const s = x >= 0 ? 1 : -1; if (abs(x) > 0.15) xx = s * (A.headHalf / h + 0.05); else zz = max(zz, A.headHalf / h + 0.03); }
  else if (abs(xx) < A.belly / h) zz = max(zz, A.belly / h + 0.015);
  return A.local(xx * h, yy * h, zz * h);
};
let ACTORS = null; // set by the stage, read by the hand keys that touch another body
const onSanta = (dx, dy, dz) => () => ACTORS.santa.local(dx, dy, dz);
const santaPalm = (side) => () => ACTORS.santa.pos(`${side}Hand`);
const SANTA_EAR = (side) => () => { const S = ACTORS.santa; const p = S.headPoint(); return S.local(side * (S.headHalf + 0.015), p.y - S.holder.position.y - 0.0, 0.0); };

// gestures, side s = +1 the character's left hand
const SHH = (s) => frac(s * 0.035, 0.805, 0.15);
const CUP = (s) => frac(s * 0.075, 0.78, 0.13);
const HEART = (s) => frac(s * 0.04, 0.66, 0.13);
const POINT = (s, up = 0.95, side = 0.22, fwd = 0.28) => frac(s * side, up, fwd);
const SIGN_ASLEEP = (s) => frac(s * 0.06, 0.8, 0.12);
const ARMS_UP = (s) => frac(s * 0.12, 1.0, 0.1);
const PACK = (s) => frac(s * 0.08, 0.7, 0.16);
const SMALL = (s) => frac(s * 0.035, 0.6, 0.2);
const BIG = (s) => frac(s * 0.3, 0.68, 0.14);
const HUG = (s) => frac(s * 0.09, 0.62, 0.15);
const GIFT_UP = (s, x = 0.07) => frac(s * x, 0.88, 0.16);
const CRADLE = (s) => frac(s * 0.06, 0.58, 0.17);
const WAVEH = (s, y = 0.9) => (A, t) => frac(s * (0.24 + 0.07 * sin(t * 9)), y + 0.02 * sin(t * 4.5), 0.1)(A);

const SANTA_LAP = (s) => (A) => A.local(s * 0.2, A.hipY * 1.05, A.hipY * 0.62 + 0.06);
const SANTA_L = hands([
  [0, frac(0.22, 0.45, 0.1), 0.1], [1.2, frac(0.3, 0.7, 0.05), 0.4], [2.6, frac(0.1, 0.5, 0.25), 0.4],
  [3.7, SANTA_LAP(1), 0.5],
  [10.4, SANTA_LAP(1), 0.4],                    // keeps still while she whispers; the mitten is squeezed later
  [16.8, SANTA_LAP(1), 0.4],
  [22.1, frac(0.15, 0.55, 0.22), 0.5], [24.9, SANTA_LAP(1), 0.7],                  // a belly wobble: she pats, he jiggles
  [30.6, SANTA_LAP(1), 0.4],
  [34.9, frac(0.18, 0.5, 0.2), 0.3], [36.1, SANTA_LAP(1), 0.4],                    // arms twitch at "twelve"
  [37.9, SIGN_ASLEEP(1), 0.5], [39.0, SANTA_LAP(1), 0.5],
  [54.8, SMALL(1), 0.5], [56.4, SANTA_LAP(1), 0.5],                             // copies the small sign
  [70.8, SANTA_LAP(1), 0.4], [102.6, frac(0.2, 0.5, 0.2), 0.4], [103.6, frac(0.28, 0.85, 0.05), 0.7], [104.8, null, 0.8],
  [105.6, (A) => ACTORS.props.sack.group.localToWorld(V(0.15, 0.62, 0)), 0.5], [106.4, frac(0.18, 0.5, 0.25), 0.6],
  [111.0, GIFT_UP(1, 0.1), 0.5], [112.6, frac(0.22, 0.45, 0.14), 0.7], [114.8, null, 0.7], [116.6, frac(0.2, 0.5, 0.25), 0.5], [118.0, frac(0.04, 0.95, 0.1), 0.35], [118.6, frac(0.2, 0.5, 0.2), 0.5],
  [120.6, frac(0.14, 0.58, 0.16), 0.6], [125.4, frac(0.1, 0.75, 0.15), 0.6], [127.4, frac(0.22, 0.6, 0.25), 0.6], [130.2, frac(0.12, 0.45, 0.2), 0.6], [133.3, null, 0.5],
  [135.0, frac(0.2, 0.42, 0.18), 0.5], [136.6, null, 0.6], [138.0, frac(0.15, 0.5, 0.24), 0.5], [139.6, null, 0.6], [141.2, frac(0.3, 0.7, 0.1), 0.6],
]);
const SANTA_R = hands([
  [0, frac(-0.22, 0.45, 0.1), 0.1], [1.2, frac(-0.3, 0.7, 0.05), 0.4], [2.6, frac(-0.1, 0.5, 0.25), 0.4],
  [3.7, SANTA_LAP(-1), 0.5],
  [10.3, SANTA_LAP(-1), 0.3], [15.0, frac(-0.03, 0.83, 0.15), 0.4], [16.6, SANTA_LAP(-1), 0.5],  // a silent hush to Pepper at "soul"
  [22.1, frac(-0.15, 0.55, 0.22), 0.5], [24.9, SANTA_LAP(-1), 0.7],
  [30.6, SANTA_LAP(-1), 0.4], [34.9, frac(-0.18, 0.5, 0.2), 0.3], [36.1, SANTA_LAP(-1), 0.4],
  [37.9, SIGN_ASLEEP(-1), 0.5], [39.0, SANTA_LAP(-1), 0.5],
  [54.8, SMALL(-1), 0.5], [56.4, SANTA_LAP(-1), 0.5],
  [78.6, SANTA_LAP(-1), 0.4], [81.0, frac(-0.1, 0.45, 0.28), 0.8], [83.7, frac(-0.1, 0.45, 0.3), 0.5],                // the mitten squeeze reaches her hands
  [88.0, SANTA_LAP(-1), 0.9], [102.6, frac(-0.2, 0.5, 0.2), 0.4], [103.6, frac(-0.28, 0.85, 0.05), 0.7], [104.8, null, 0.8],
  [106.4, frac(-0.18, 0.5, 0.25), 0.6],
  [111.0, GIFT_UP(-1, 0.1), 0.5], [112.6, frac(-0.12, 0.88, 0.14), 0.5], [114.0, null, 0.7], [114.9, frac(-0.12, 0.5, 0.2), 0.5], [116.6, frac(-0.16, 0.5, 0.22), 0.5], [119.0, frac(-0.12, 0.5, 0.2), 0.5],
  [120.6, frac(-0.08, 0.6, 0.18), 0.6], [122.0, frac(-0.12, 0.78, 0.22), 0.4], [125.4, null, 0.6],
  [127.4, frac(-0.22, 0.6, 0.25), 0.6], [130.2, frac(-0.12, 0.45, 0.2), 0.6], [133.3, null, 0.5],
  [134.4, frac(-0.12, 0.38, 0.22), 0.5], [136.6, null, 0.6], [138.0, frac(-0.15, 0.5, 0.24), 0.5], [139.6, null, 0.6], [141.2, frac(-0.3, 0.88, 0.1), 0.6],
]);

// Posy: whispers from the stool (hands on his shoulder and ear), mimes, takes his mitten, hugs, sleeps, wakes
const POSY_L = hands([
  [0, null, 0.1], [5.9, POINT(1, 0.95, 0.12, 0.3), 0.4], [7.0, null, 0.5],
  [8.0, (A) => ACTORS.set.armchair.localToWorld(V(-0.22, 0.66, 0.1)), 0.35], [9.3, onSanta(0.34, 1.12, 0.0), 0.5],        // a hand on his shoulder while she whispers
  [24.2, onSanta(0.0, 0.86, 0.34), 0.35], [25.0, onSanta(0.34, 1.12, 0.0), 0.4],                                    // pats the round belly at "man"
  [28.2, HEART(1), 0.4], [29.0, onSanta(0.34, 1.12, 0.0), 0.5], [31.0, SHH(1), 0.5], [32.6, null, 0.6],
  [34.4, POINT(1, 0.98, 0.1, 0.3), 0.4], [35.8, ARMS_UP(1), 0.4], [37.6, SIGN_ASLEEP(1), 0.5], [39.2, null, 0.6],
  [43.2, PACK(1), 0.5], [45.6, null, 0.5], [46.6, POINT(1, 0.95, 0.2, 0.3), 0.5], [47.8, null, 0.6],
  [52.0, HEART(1), 0.4], [54.4, SMALL(1), 0.4], [56.0, null, 0.6], [59.2, POINT(1, 0.8, 0.28, 0.2), 0.4], [60.4, null, 0.7],
  [73.2, HEART(1), 0.4], [74.6, frac(0.07, 0.99, 0.02), 0.35], [75.8, null, 0.5], [76.6, WAVEH(1, 0.62), 0.3], [78.0, null, 0.5],
  [78.7, santaPalm('Left'), 0.5], [88.3, null, 0.7],
  [153.5, (A) => A.local(0.1, A.height * 0.6, 0.2), 0.4], [155.6, HUG(1), 0.5], [161.5, GIFT_UP(1, 0.1), 0.5], [165.0, null, 0.5], [168.0, WAVEH(1, 0.9), 0.5],
]);
function A_MIT() { return 0.46; }
const POSY_R = hands([
  [0, null, 0.1], [8.0, onSanta(-0.2, 1.12, 0.05), 0.35], [9.3, (A) => ACTORS.santa.local(-0.0, ACTORS.santa.headPoint().y - ACTORS.santa.holder.position.y, 0.0).add(V(0, -0.12, 0)), 0.5],
  [10.0, CUP(-1), 0.4], [12.2, onSanta(-0.2, 1.1, 0.1), 0.5],
  [13.4, SHH(-1), 0.35], [18.0, null, 0.6], [24.0, onSanta(-0.0, 0.86, 0.34), 0.35], [25.0, CUP(-1), 0.4], [28.2, null, 0.5], [32.0, frac(-0.1, 0.65, 0.2), 0.5],
  [34.4, null, 0.5], [35.8, ARMS_UP(-1), 0.4], [37.6, SIGN_ASLEEP(-1), 0.5], [39.2, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.5],
  [52.2, POINT(-1, 0.95, 0.2, 0.3), 0.4], [54.4, SMALL(-1), 0.4], [56.0, null, 0.6], [74.2, HEART(-1), 0.4], [75.8, null, 0.5], [76.8, null, 0.5],
  [78.7, santaPalm('Right'), 0.5], [88.3, null, 0.7],
  [153.5, frac(-0.1, 0.62, 0.2), 0.4], [155.6, HUG(-1), 0.5], [161.5, GIFT_UP(-1, 0.1), 0.5], [165.0, null, 0.5],
]);
const SIB = (n, s, extra) => hands([[0, null, 0.1], ...extra]);
const SUSY_L = hands([[0, null, 0.1], [14.4, SHH(1), 0.4], [17.8, null, 0.5], [34.4, POINT(1, 0.98, 0.1, 0.3), 0.5], [35.8, ARMS_UP(1), 0.4], [37.5, SIGN_ASLEEP(1), 0.5], [39.2, null, 0.6], [43.2, PACK(1), 0.5], [45.6, null, 0.6],
  [63.7, CRADLE(1), 0.5], [65.4, null, 0.6], [95.0, null, 0.1], [159.0, CRADLE(1), 0.5], [162.0, GIFT_UP(1, 0.1), 0.4], [165.4, null, 0.6]]);
const SUSY_R = hands([[0, null, 0.1], [35.8, ARMS_UP(-1), 0.4], [37.5, SIGN_ASLEEP(-1), 0.5], [39.2, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.6],
  [63.7, CRADLE(-1), 0.5], [65.4, null, 0.6], [159.0, CRADLE(-1), 0.5], [162.0, GIFT_UP(-1, 0.1), 0.4], [165.4, null, 0.6]]);
const NELLY_L = hands([[0, null, 0.1], [14.6, SHH(1), 0.4], [17.8, null, 0.5], [35.8, ARMS_UP(1), 0.4], [37.5, SIGN_ASLEEP(1), 0.5], [39.2, null, 0.6], [43.2, PACK(1), 0.5], [45.6, null, 0.6],
  [66.9, frac(0.07, 0.62, 0.17), 0.5], [68.2, null, 0.6], [159.6, frac(0.07, 0.6, 0.17), 0.5], [165.4, null, 0.6]]);
const NELLY_R = hands([[0, null, 0.1], [35.8, ARMS_UP(-1), 0.4], [37.5, SIGN_ASLEEP(-1), 0.5], [39.2, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.6],
  [66.9, frac(-0.07, 0.62, 0.17), 0.5], [68.2, null, 0.6], [159.6, frac(-0.07, 0.6, 0.17), 0.5], [165.4, null, 0.6]]);
const JOHNNY_L = hands([[0, null, 0.1], [14.8, SHH(1), 0.4], [17.8, null, 0.5], [35.8, ARMS_UP(1), 0.4], [37.5, SIGN_ASLEEP(1), 0.5], [39.2, null, 0.6], [43.2, PACK(1), 0.5], [45.6, null, 0.6], [54.8, BIG(1), 0.4], [56.6, null, 0.6],
  [60.3, frac(0.14, 0.6, 0.18), 0.5], [62.8, null, 0.6], [76.6, frac(0.07, 0.75, 0.3), 0.5], [77.8, null, 0.6], [159.0, GIFT_UP(1, 0.1), 0.5], [165.4, null, 0.6]]);
const JOHNNY_R = hands([[0, null, 0.1], [35.8, ARMS_UP(-1), 0.4], [37.5, SIGN_ASLEEP(-1), 0.5], [39.2, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.6], [54.8, BIG(-1), 0.4], [56.6, null, 0.6],
  [60.3, frac(-0.14, 0.6, 0.18), 0.5], [62.8, null, 0.6], [159.0, GIFT_UP(-1, 0.1), 0.5], [165.4, null, 0.6]]);

// ------------------------------------------------------------------ what each one looks at
const LOOK = {
  santa: [[0, 'cam'], [1.2, [2.3, 0.4, -2.0]], [2.6, [0.8, 0.6, -1.0]], [3.0, [-2.3, 0.6, -1.6]], [3.5, 'cam'], [5.0, 'cam'], [10.3, 'posy'], [10.9, 'cam'], [13.0, 'cam'], [14.8, [1.05, 0.2, -1.3]], [15.5, 'cam'], [27.2, 'posy'], [27.9, 'cam'], [31.9, 'cam'], [33.0, 'cam'], [82.0, 'posy'], [88.4, [1.7, 0.3, -0.5]], [99.0, [2.3, 0.4, -0.3]], [102.0, 'cam'], [102.8, [1.0, 0.5, -0.4]], [106.0, [2.2, 0.8, -1.7]], [120.0, [1.7, 1.2, -2.3]], [121.4, 'posy'], [124.8, [1.7, 1.0, -2.2]], [128.4, [1.7, 0.5, -2.0]], [133.4, [0.0, 0.3, -2.5]], [137.4, 'posy'], [141.0, [2.3, 1.2, -2.4]]],
  posy: [[0, [-2.4, 0.5, -1.6]], [2.4, [0.6, 0.6, -1.2]], [6.0, 'santa'], [7.0, [1.5, 0.3, -1.3]], [8.0, 'santa'], [11.5, 'cam'], [14.5, 'cam'], [31.0, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [44.9, 'cam'], [46.6, [2.3, 1.55, -2.4]], [49.2, [1.7, 1.25, -2.4]], [50.3, 'cam'], [78.5, 'santa'], [84.0, 'santa'], [86.0, 'santa'], [89.0, 'cam'], [99.0, null], [153.0, [1.7, 0.1, -2.1]], [158.0, 'cam'], [164.0, 'santa'], [165.8, [0.4, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  susy: [[0, [-2, 0.5, -1.6]], [10.8, 'cam'], [13.5, 'cam'], [16.0, 'posy'], [17.8, 'santa'], [24.0, 'posy'], [31.0, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [44.9, 'cam'], [45.3, 'santa'], [46.4, 'cam'], [60.0, 'johnny'], [63.3, 'cam'], [66.0, 'nelly'], [69.8, 'cam'], [88.4, 'posy'], [95.0, null], [155.0, 'posy'], [158.8, 'cam'], [165.0, 'santa'], [165.8, [0.85, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  nelly: [[0, [-2, 0.5, -1.6]], [11.0, 'cam'], [16.0, 'posy'], [17.8, 'santa'], [24.0, 'posy'], [31.0, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [44.9, 'cam'], [45.3, 'santa'], [46.4, 'cam'], [64.0, 'susy'], [66.0, 'cam'], [69.4, 'santa'], [71.2, 'cam'], [88.4, 'posy'], [95.0, null], [157.4, 'posy'], [159.6, 'cam'], [165.0, 'santa'], [165.8, [2.55, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  johnny: [[0, [-2, 0.5, -1.6]], [11.2, 'cam'], [16.0, 'posy'], [17.8, 'santa'], [24.0, 'posy'], [31.0, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [41.0, [2.3, 1.0, -2.6]], [43.2, 'cam'], [45.3, 'santa'], [46.4, 'cam'], [60.0, 'cam'], [62.6, 'posy'], [76.0, 'posy'], [88.4, 'posy'], [95.0, null], [156.8, 'posy'], [158.6, 'cam'], [165.0, 'santa'], [165.8, [3.05, 1.4, 3.1]], [168.0, [3, 20, 60]]],
};

const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = Math.floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = Math.floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
/** calm, young faces: soft smile and cheeks, brows barely lifted, never stretched eyes */
function calm(t, seed, { smile = 0.6, joy = 0, surprise = 0, closed = 0, squint = 0, mouth = null } = {}) {
  const shut = max(closed, blinks(t, seed) * (closed > 0.5 ? 0 : 1));
  const w = {
    eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: 0.08 + joy * 0.28 + squint, eyeSquintRight: 0.08 + joy * 0.28 + squint, cheekSquintLeft: 0.22 + joy * 0.25 + squint * 0.5, cheekSquintRight: 0.22 + joy * 0.25 + squint * 0.5,
    eyeWideLeft: surprise * 0.22, eyeWideRight: surprise * 0.22, browOuterUpLeft: 0.12 + surprise * 0.3, browOuterUpRight: 0.12 + surprise * 0.3, browInnerUp: 0.03 + surprise * 0.22,
  };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = min(1, smile + joy * 0.2) * (1 - talk * 0.55);
  w.mouthSmileLeft = sm; w.mouthSmileRight = sm;
  if (mouth) Object.assign(w, mouth);
  return w;
}

export class Nick6Stage {
  static async create() {
    const url = (n) => `/media/episode-52-cast/${n}.glb`;
    // name, height, head ratio, body build
    const specs = [['santa', 1.62, 0.31, 1.75], ['posy', 0.86, 0.44, 1.12], ['susy', 1.0, 0.41, 1.05], ['nelly', 1.12, 0.39, 0.9], ['johnny', 1.24, 0.37, 0.92]];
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
    const s = new Nick6Stage();
    s.set = buildNick6(); s.group = s.set.group; s.props = buildProps();
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    people.forEach((a, i) => { a.waveRate = [8.4, 12.8, 11.5, 10.2, 9.4][i]; s.group.add(a.holder); });
    s.pets = { pepper: await Actor.load(url('puppy'), 'pepper'), snowdrop: await Actor.load(url('kitten'), 'snowdrop') };
    for (const a of Object.values(s.pets)) s.group.add(a.holder);
    s.deer = { frost: new Deer({ scale: 0.98, coat: '#7d6250', antlerSize: 1.05, collar: '#2f9a62', seed: 5 }), lyng: new Deer({ scale: 0.88, coat: '#b4895f', pale: '#f1e6d2', antler: '#d3bb96', antlerSize: 0.7, collar: '#d42b34', seed: 9 }) };
    for (const d of Object.values(s.deer)) s.group.add(d.group);
    for (const p of Object.values(s.props)) { const o = p?.group || (p?.isObject3D ? p : null); if (o) s.group.add(o); }
    if (s.props.quilt?.group) s.group.add(s.props.quilt.group);
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    ACTORS = s.actors; ACTORS.props = s.props; ACTORS.set = s.set;
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {}; const t = (shot.start_override || 0) + u;
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.7 + clamp(u / D) * 0.3;
    const at = (a, b) => V(...a).lerp(V(...(b || a)), c.crane ? ease(clamp((u - c.crane) / (D - c.crane))) : k);
    let from = at(c.from, c.to); let look = at(c.look, c.look2);
    if (c.orbit) { const o = c.orbit; const a = lerp(o.a0, o.a1, clamp(u / D)) * D2R; from = V(o.c[0] + o.r * sin(a), o.y, o.c[1] + o.r * cos(a)); look = V(...c.look); }
    if (c.frame === 'sleigh') { const S = sleighAt(t); from = sleighLocal(S, from.x, from.y, from.z); look = sleighLocal(S, look.x, look.y, look.z); }
    else if (c.frame === 'pan') look = sleighAt(t).p.clone().add(V(...c.look));
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    const fk = c.crane ? ease(clamp((u - c.crane) / (D - c.crane))) : k;
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, fk); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'sleigh') return sleighAt(t).p.clone().add(V(0, 0.9, 0));
    return this.actors[v].headPoint();
  }

  lookTarget(A, t, keys, cam) {
    const from = A.headPoint();
    const fallback = A.local(0, from.y - A.holder.position.y, 3 / A.holder.scale.x);
    const point = (v) => (v == null ? fallback : this.point(v, t, cam));
    const dur = A.name === 'santa' ? 1.2 : 1.6;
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

  /** one person at time t (copied from Toy5; o.seatH sets the hip height when seated) */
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
    const shift = held(t, S.seed, 4.6) * 0.016 * (1 - (o.still?.(t) || 0));
    const bob = feet ? (abs(cos(phase)) - 0.5) * S.bob * moving - S.bob * 0.4 : 0;
    const sway = feet ? sin(phase) * S.sway * moving : shift * (1 - seat) * (1 - kneel);
    const breathe = sin(t * S.breath + S.seed) * (1 - 0.6 * (o.still?.(t) || 0));
    let drop = crouch + kneel * A.hipY * 0.42 + seat * (A.hipY - (o.seatH ?? 0.47));
    if (feet) for (const side of ['Left', 'Right']) { const f = feet[side]; const hip = A.local((side === 'Left' ? 1 : -1) * A.hipX / k, A.hipY / k, 0); const d = hypot(f.p.x - hip.x, f.p.z - hip.z); const L = (A.hipY - A.ankle) * 0.995; const need = (A.hipY - A.ankle) - Math.sqrt(max(0.01, L * L - d * d)); drop = max(drop, need - bob); }
    A.shift('Hips', (sway) / k, (bob - drop) / k, (-kneel * 0.06) / k);
    A.turn('Hips', 0, feet ? sin(phase) * S.hipYaw * moving : 0, feet ? cos(phase) * S.roll * moving : -shift * 1.2);
    A.turn('Spine', lean * 0.4, feet ? -sin(phase) * S.hipYaw * 0.8 * moving : (o.twist?.(t) || 0) * 0.35, feet ? -cos(phase) * S.roll * 0.7 * moving : shift * 0.8);
    A.turn('Spine1', lean * 0.35 + breathe * 0.006, feet ? -sin(phase) * S.chest * moving : (o.twist?.(t) || 0) * 0.35, 0);
    A.turn('Spine2', lean * 0.25 + breathe * 0.008 - (o.laugh?.(t) || 0) * 0.07, (o.twist?.(t) || 0) * 0.3, 0);
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let footPitch = 0; let toeOut = m * S.toeOut;
      if (feet) {
        const f = feet[side]; target = f.p.clone(); target.y += A.ankle + f.lift * S.clear;
        const rel = target.clone().sub(root); const ahead = rel.x * sin(heading) + rel.z * cos(heading);
        footPitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : ahead < -S.step * 0.2 ? 0.25 * moving : 0;
      } else {
        target = A.local(m * (A.hipX + 0.015 * (h / 1.6)) / k, A.ankle / k, 0);
        if (kneel > 0) target.lerp(m > 0 ? A.local(A.hipX, A.ankle, A.hipY * 0.42) : A.local(-A.hipX, A.ankle * 1.2, -A.hipY * 0.55), kneel);
        if (seat > 0) target.lerp(A.local(m * (A.hipX + 0.02), A.ankle, A.hipY * (o.seatReach ?? 0.7)), seat);
      }
      const x = o.foot?.(t, side, target); if (x) target = x;
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * 0.1, seat * 0.6, 1));
      A.level(`${side}Foot`, footPitch + (m < 0 ? kneel * 1.1 : 0));
      A.turn(`${side}Foot`, 0, toeOut, 0);
    }
    for (const [side, m, tr] of [['Left', 1, o.left], ['Right', -1, o.right]]) {
      const swing = feet ? -sin(phase + (m > 0 ? 0 : PI)) * S.swing * moving : 0;
      const sh = A.pos(`${side}Arm`);
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(h * S.out)).add(V(0, -A.arm * (0.95 - abs(swing) * 0.08), 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.06 + swing + seat * 0.35)));
      const target = tr(A, m < 0 ? t - 0.07 : t, relaxed);
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, A.dir(m * 0.8, -0.45, -0.6));
      A.grip(side, o.grip?.(t, side) ?? 0.28);
    }
    A.gaze(o.gaze(A, t, cam), 0.9 * (o.gazeK?.(t) ?? 1));
    A.turn('Head', held(t, S.seed + 3, 2.9) * 0.03 * (1 - (o.still?.(t) || 0)) + (o.nod?.(t) || 0), held(t, S.seed + 7, 2.3) * 0.05 * (1 - (o.still?.(t) || 0)) + (o.yaw?.(t) || 0), (o.tilt?.(t) ?? held(t, S.seed + 11, 3.7) * 0.07) * (1 - 0.7 * (o.still?.(t) || 0)));
    return state;
  }

  openMouth(P, k) {
    if (k <= 0.001) return;
    for (const m of P.morphs) { const i = m.morphTargetDictionary.jawOpen; if (i != null) m.morphTargetInfluences[i] = max(m.morphTargetInfluences[i], k); }
  }

  pose(t, camera) {
    const A = this.actors; const set = this.set; const S = sleighAt(t); const cam = camera.position.clone();
    this.poseSleigh(t, S);
    this.poseSanta(t, cam);
    this.poseChildren(t, cam);
    this.posePets(t);
    this.group.updateMatrixWorld(true);
    this.poseProps(t, S, cam);
  }

  poseSleigh(t, S) {
    const set = this.set; set.sleigh.visible = S.visible; set.sleigh.position.copy(S.p); set.sleigh.rotation.set(S.pitch, S.heading, 0, 'YXZ'); set.sleigh.updateMatrixWorld(true);
    const { frost, lyng } = this.deer;
    const place = (d, x, ahead) => { d.group.visible = S.visible; d.group.position.copy(sleighLocal(S, x, 0, ahead)); d.group.rotation.set(S.pitch, S.heading, 0, 'YXZ'); };
    place(frost, 0.45, 2.45); place(lyng, -0.5, 2.5);
    const nibble = hit(t, 1.0, 1.4) * 0.5;
    const up = pulse(t, 148.4, 150.2, 0.5);
    frost.pose({ walk: null, t, phase: 0.3, flying: S.flying, crouch: hit(t, 149.4, 0.5) * 0.08, neck: nibble * 0.5 - up * 0.18, turn: 0, ear: 0.3 + up * 0.5, jaw: 0 });
    lyng.pose({ walk: null, t, phase: 2.1, flying: S.flying, crouch: hit(t, 149.4, 0.5) * 0.08, neck: -up * 0.2, turn: 0, ear: 0.3 + up * 0.5, jaw: nibble * 0.2 });
    frost.group.updateMatrixWorld(true); lyng.group.updateMatrixWorld(true);
  }

  /** Santa: lands in the hearth, hurries to the chair, sits and freezes like a doll; later does it all for real */
  poseSanta(t, cam) {
    const A = this.actors; const S = sleighAt(t);
    const seatedAt = (tt) => (tt >= 3.7 && tt < 103.2);
    const CH = V(...CHAIR);
    const boardL = null;
    const santaRoot = (tt, root) => {
      if (tt < 2.4) { // out of the flue: down the opening, crouching under the lintel
        const p = V(2.3, lerp(1.45, 0.12, ramp(tt, 1.1, 1.9)), lerp(-2.78, -2.5, ramp(tt, 1.5, 2.3)));
        return { p, heading: 0 };
      }
      if (tt >= 3.6 && tt < 4.4) { // backs into the chair and sits
        const u = ramp(tt, 3.7, 4.3);
        return { p: V(0.95, 0, -1.4).lerp(CH, u), heading: CHAIR_YAW * u, walk: null };
      }
      if (tt >= 4.4 && tt < 103.2) return { p: CH.clone(), heading: CHAIR_YAW };
      if (tt >= 103.2 && tt < 104.5) { const u = ramp(tt, 103.4, 104.4); return { p: CH.clone().lerp(V(0.95, 0, -1.4), u), heading: CHAIR_YAW * (1 - u), walk: null }; }
      if (tt >= 142.4) return this.santaExit(tt);
      return null;
    };
    const seatK = (tt) => (tt >= 3.7 && tt < 4.3 ? ramp(tt, 3.7, 4.3) : tt >= 4.3 && tt < 103.2 ? 1 : tt >= 103.2 && tt < 104.4 ? 1 - ramp(tt, 103.2, 104.2) : 0);
    // frozen windows: while he is a doll his breathing, sway and head movement fade out
    const still = (tt) => max(pulse(tt, 4.4, 99.5, 0.4), 0) * (1 - max(pulse(tt, 9.8, 12.8, 0.4), pulse(tt, 21.0, 24.8, 0.4), pulse(tt, 27.0, 31.0, 0.4), pulse(tt, 36.4, 39.6, 0.4), pulse(tt, 54.6, 58.4, 0.4), pulse(tt, 78.4, 85.4, 0.4), pulse(tt, 30.8, 33.0, 0.4)) * 0.7);
    const crouchS = track([[1.9, 0], [2.0, 0.2], [2.4, 0.2], [2.8, 0], [111, 0], [111.5, 0.05], [112.6, 0.0], [120.2, 0], [120.6, 0.09], [125.8, 0.09], [126.3, 0], [133.2, 0], [133.8, 0.12], [136.6, 0.12], [137.1, 0]]);
    const kneelS = track([[132.9, 0], [133.5, 1], [136.8, 1], [137.4, 0]]);
    const leanS = track([[1.9, 0], [2.0, 0.55], [2.4, 0.5], [2.9, 0], [9.9, 0], [10.5, 0.28], [13.2, 0.28], [14.0, 0.1], [14.8, 0.15], [16.0, 0.0], [27.2, 0.0], [27.8, 0.18], [30.8, 0.18], [31.4, 0], [136.6, 0], [137.4, 0.4], [139.0, 0.4], [139.8, 0], [141.4, 0], [142.2, 0.5]]);
    const tiltS = track([[0, 0], [9.9, 0], [10.5, 0.42], [13.2, 0.42], [14.0, 0.05], [27.2, 0.05], [27.8, 0.3], [30.8, 0.3], [31.4, 0]]);
    const ho = 0;
    const mit = t > 78.6 && t < 88.4 ? ramp(t, 82.8, 84.0) * (1 - ramp(t, 85.4, 88.0)) : 0;
    this.person(A.santa, SANTA, t, cam, {
      style: { reach: 0.76, width: 0.12, bob: 0.025, sway: 0.045, hipYaw: 0.07, roll: 0.07, chest: 0.05, swing: 0.2, out: 0.13, lean: 0.0, clear: 0.05, toeOut: 0.2, breath: 1.5, seed: 1 },
      root: santaRoot, kneel: kneelS, crouch: crouchS, lean: leanS, seat: seatK, seatH: 0.47, still, tilt: (tt) => (tt < 100 ? tiltS(tt) * 0.6 : undefined),
      left: SANTA_L, right: SANTA_R,
      yaw: (tt) => -0.3 * pulse(tt, 10.0, 13.0, 0.4) - 0.3 * pulse(tt, 27.2, 30.8, 0.4),
      grip: () => 0.3,
      laugh: (tt) => pulse(tt, 56.8, 58.0, 0.2) * abs(sin(tt * 9)) * 0.6 + pulse(tt, 21.0, 22.6, 0.2) * abs(sin(tt * 8)) * 0.6,
      gazeK: () => 1,
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.santa, cam),
    });
    A.santa.holder.visible = t >= 1.2 && !(t >= 143.6);
    const asleep = pulse(t, 99.5, 102.6, 0.3);
    const doll = pulse(t, 4.4, 99.0, 0.3) * (1 - pulse(t, 35.9, 36.3, 0.1));
    const face = calm(t, 1, { smile: 0.85, joy: 0.2 + 0.4 * max(pulse(t, 31.9, 32.6, 0.15), pulse(t, 56.8, 58.0, 0.2), pulse(t, 80.2, 85.5, 0.5)) + 0.4 * pulse(t, 121.5, 124.5, 0.5), squint: 0.25 * max(pulse(t, 31.9, 32.6, 0.15), pulse(t, 80.2, 85.5, 0.5)), surprise: max(pulse(t, 2.9, 3.6, 0.2), pulse(t, 55.0, 55.6, 0.2), pulse(t, 71.0, 71.6, 0.2), pulse(t, 102.4, 103.0, 0.15)), closed: max(asleep, pulse(t, 37.9, 39.0, 0.3) * 0.0) });
    A.santa.face(face);
  }

  santaExit(tt) {
    // hearth, up the flue (hidden), out over the rim, down the steps, along the roof, aboard the sleigh. Times follow the plan: 142.4-150.4
    const up = V(2.3, lerp(0.12, T - 0.6, ramp(tt, 143.0, 144.6)), lerp(-2.4, -2.6, ramp(tt, 142.6, 143.2)));
    return { p: up, heading: PI, walk: null };
  }

  poseChildren(t, cam) {
    const A = this.actors;
    const mouth = t > 6.0 && t < 85.6 ? this.mouth(t) : null;
    const nod = (n) => ({ posy: 99.0, susy: 96.5, nelly: 97.5, johnny: 95.5 })[n];
    const wake = (n) => ({ posy: 152.4, susy: 157.0, nelly: 157.4, johnny: 156.6 })[n];
    const sleepK = (n) => ramp(t, nod(n), nod(n) + 1.2) * (1 - ramp(t, wake(n) - 0.8, wake(n)));
    const sitK = (n) => ramp(t, 91.0, 92.0) * (1 - ramp(t, wake(n) + 0.2, wake(n) + 1.4));
    const common = (n, J, L, R, extra = {}) => this.person(A[n], J, t, cam, {
      style: { posy: { reach: 0.86, width: 0.055, bob: 0.025, sway: 0.024, hipYaw: 0.085, roll: 0.05, chest: 0.05, swing: 0.22, out: 0.11, lean: 0.01, clear: 0.04, toeOut: 0.14, breath: 2.7, seed: 6.3 }, susy: { reach: 0.86, width: 0.06, bob: 0.028, sway: 0.022, hipYaw: 0.09, roll: 0.05, chest: 0.06, swing: 0.24, out: 0.1, lean: 0.01, clear: 0.045, toeOut: 0.12, breath: 2.4, seed: 8.7 }, nelly: { reach: 0.85, width: 0.062, bob: 0.03, sway: 0.02, hipYaw: 0.09, roll: 0.05, chest: 0.06, swing: 0.25, out: 0.1, lean: 0.015, clear: 0.05, toeOut: 0.1, breath: 2.2, seed: 4.1 }, johnny: { reach: 0.86, width: 0.065, bob: 0.032, sway: 0.02, hipYaw: 0.1, roll: 0.06, chest: 0.07, swing: 0.28, out: 0.1, lean: 0.02, clear: 0.05, toeOut: 0.1, breath: 2.1, seed: 2.2 } }[n],
      left: L, right: R, gaze: (P, tt) => this.lookTarget(P, tt, LOOK[n], cam), seatH: 0.1, seatReach: 0.8, grip: () => 0.28, ...extra,
    });
    // Posy: climbing the stool is a staged climb with a hand on the armrest
    const stoolMoves = [[7.9, 8.3, 'Right', [STOOL[0] + 0.05, 0.22, STOOL[2] + 0.1]], [8.4, 8.8, 'Left', [STOOL[0] - 0.05, 0.22, STOOL[2] + 0.1]]];
    const posyOnStool = t >= 7.7 && t < 50.2;
    common('posy', POSY, POSY_L, POSY_R, {
      root: (tt, root) => (tt >= 7.8 && tt < 50.3 ? { p: V(STOOL[0], tt < 9.3 ? lerp(0, 0.22, ramp(tt, 8.1, 9.2)) : 0.22, STOOL[2] + 0.04), heading: -PI / 2 + 0.2, walk: null } : tt >= 50.3 && tt < 50.7 ? { p: V(STOOL[0], 0.22 * (1 - ramp(tt, 50.3, 50.7)), STOOL[2] + 0.04).lerp(root, ramp(tt, 50.3, 50.7)), heading: undefined, walk: undefined } : null),
      seat: (tt) => sitK('posy'), lean: (tt) => pulse(tt, 9.0, 31.0, 0.6) * 0.32 + sleepK('posy') * 0.25 + pulse(tt, 153.6, 156.0, 0.5) * 0.15,
      kneel: (tt) => pulse(tt, 154.4, 157.6, 0.4) * 0.0,
      foot: (tt, side, def) => { const m = stoolMoves.find((x) => x[2] === side && tt > x[0] && tt < x[1]); return null; },
      tilt: (tt) => 0.12 * pulse(tt, 9.5, 30, 0.8) + sleepK('posy') * 0.45 - pulse(tt, 79.4, 84, 0.5) * 0.1,
      still: (tt) => sleepK('posy') * 0.6,
      yaw: (tt) => 0, gazeK: (tt) => 1 - 0.5 * sleepK('posy'),
    });
    A.posy.holder.visible = true;
    const posyFace = calm(t, 6.3, { smile: 0.65, mouth, joy: max(pulse(t, 84.0, 88, 0.4) * 0.8, pulse(t, 153.4, 164, 0.6), pulse(t, 28.0, 29, 0.3) * 0.4), surprise: max(pulse(t, 2.9, 3.3, 0.1), pulse(t, 153.0, 154.0, 0.3), pulse(t, 164.5, 165.8, 0.3)), closed: max(sleepK('posy'), pulse(t, 37.9, 39.0, 0.3)) });
    A.posy.face(posyFace);
    this.openMouth(A.posy, pulse(t, 153.0, 154.0, 0.2) * 0.2 + pulse(t, 85.8, 86.2, 0.15) * 0.0);
    // the siblings
    const sib = (n, J, L, R, mimes, seed) => {
      common(n, J, L, R, {
        seat: () => sitK(n), lean: () => sleepK(n) * 0.28 + pulse(t, 85.3, 86.4, 0.3) * 0.0, still: () => sleepK(n) * 0.6,
        tilt: () => sleepK(n) * 0.4 * (n === 'johnny' ? -1 : 1) + 0.04 * sin(t * 0.7 + seed), crouch: (tt) => 0,
      });
      const closed = max(sleepK(n), pulse(t, 37.9, 39.0, 0.3) * 0);
      const talk = null;
      A[n].face(calm(t, seed, { smile: 0.62, joy: max(pulse(t, 31.0, 33.0, 0.4) * 0.6, pulse(t, 71.2, 72.8, 0.4) * 0.5, pulse(t, 159, 164.5, 0.5)), surprise: max(pulse(t, 45.2, 46.0, 0.2), pulse(t, 165.0, 166.4, 0.3)), closed, mouth: talk }));
    };
    sib('johnny', JOHNNY, JOHNNY_L, JOHNNY_R, null, 2.2);
    sib('susy', SUSY, SUSY_L, SUSY_R, null, 8.7);
    sib('nelly', NELLY, NELLY_L, NELLY_R, null, 4.1);
  }

  /** a four-legged friend: pairs of legs while walking; sitting and lying fold the legs */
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

  posePets(t) {
    const A = this.actors;
    // Pepper: asleep in the corner at first, up to sniff Santa's boot at "soul", sits, goes to his basket; Snowdrop in the basket until the morning
    const pepperLook = t < 12 ? V(1.05, 0.3, -1.4) : t < 91 ? A.santa.headPoint() : V(2.5, 0.2, -1.2);
    this.pet(this.pets.pepper, PEPPER, t, {
      lie: t < 10.8 ? 1 : t > 94.5 && t < 153 ? ramp(t, 94.5, 96.5) : 0,
      sit: max(pulse(t, 12.0, 91.0, 0.8), pulse(t, 132.4, 138.0, 0.8)),
      look: pepperLook, wag: 0.3 + 0.5 * max(pulse(t, 14.6, 16.0, 0.3), pulse(t, 133.4, 137, 0.4), pulse(t, 154, 163, 0.5)),
    });
    this.pet(this.pets.snowdrop, SNOWDROP, t, { lie: t < 154 ? 1 : 0, sit: t > 156.6 ? ramp(t, 156.6, 157.4) : 0, look: t < 154 ? null : V(2.5, 0.5, -0.4), wag: 0.3, sleep: t < 153.5 ? 1 : 0, perch: t < 154 ? [-0.3, 0.3, -2.5] : null });
  }

  poseProps(t, S, cam) {
    const set = this.set; const P = this.props; const A = this.actors;
    const mid = (Q) => Q.pos('LeftHand').lerp(Q.pos('RightHand'), 0.5);
    const palm = (Q, side) => Q.pos(`${side}Hand`).lerp(Q.pos(`${side}HandIndex1`), 0.9);
    const santa = A.santa; const sv = santa.holder.visible;
    // ---------- the sack: carried down the flue, dropped by the chair, carried again, put by the hearth, taken up the flue
    const sk = P.sack.group; sk.visible = true; sk.rotation.set(0, 0.4, 0);
    const carried = () => palm(santa, 'Left').add(V(0.02, -0.5, 0));
    const SACK1 = V(0.18, 0, -1.78); const SACK2 = V(2.05, 0, -1.45);
    if (t < 1.1) sk.visible = false;
    else if (t < 3.3) sk.position.copy(carried());
    else if (t < 3.9) sk.position.copy(carried()).lerp(SACK1, ramp(t, 3.3, 3.9));
    else if (t < 105.6) sk.position.copy(SACK1);
    else if (t < 106.4) sk.position.copy(SACK1).lerp(carried(), ramp(t, 105.6, 106.4));
    else if (t < 110.8) sk.position.copy(carried());
    else if (t < 111.4) sk.position.copy(carried()).lerp(SACK2, ramp(t, 110.8, 111.4));
    else if (t < 140.8) sk.position.copy(SACK2);
    else if (t < 141.6) sk.position.copy(SACK2).lerp(carried(), ramp(t, 140.8, 141.6));
    else sk.position.copy(carried());
    sk.position.y = max(0, t > 3.8 && t < 141 ? 0 : sk.position.y);
    if (t > 143.4) sk.visible = false;
    sk.updateMatrixWorld(true);
    const slot = () => sk.localToWorld(V(0, 0.52, 0));
    // ---------- gifts: out of the sack, into Santa's hands, to their place; in the morning into their owner's hands
    const hearthAt = (x, y = 0.12) => V(x, y, -2.2);
    const give = (g, owner, out, at, to, o = {}) => {
      const [t0, t1, t2] = at; g.visible = true;
      const hands = () => mid(santa).add(V(0, 0.02, 0.0));
      const ownerHands = () => (owner ? mid(owner) : V());
      if (t < t0) { g.visible = false; return; }
      let p;
      if (t < t1) p = slot().lerp(hands(), ramp(t, t0, t0 + 0.7));
      else if (t < t2) p = hands().lerp(to, ramp(t, t1, t2));
      else if (t < (o.pick ?? 1e9)) p = to.clone();
      else if (t < (o.pick ?? 1e9) + 0.8) p = to.clone().lerp(ownerHands(), ramp(t, o.pick, o.pick + 0.8));
      else p = ownerHands();
      g.position.copy(p); g.rotation.set(o.rx || 0, o.ry ?? 0.2, 0);
    };
    // skates: hang on Johnny's hook until the morning
    { const g = P.skates.group; const hook = V(2.9, 1.5, -2.2);
      if (t < 111.0) g.visible = false;
      else { g.visible = true; const handsP = mid(santa); let p;
        if (t < 112.4) p = slot().lerp(handsP.clone().add(V(0, 0.12, 0)), ramp(t, 111.0, 111.8));
        else if (t < 113.1) p = handsP.clone().add(V(0, 0.12, 0)).lerp(hook, ramp(t, 112.4, 113.1));
        else if (t < 158.8) p = hook.clone();
        else if (t < 159.8) p = hook.clone().lerp(mid(A.johnny).add(V(0, 0.28, 0.0)), ramp(t, 158.8, 159.8));
        else p = mid(A.johnny).add(V(0, 0.3, 0.0));
        g.position.copy(p); g.rotation.set(0, 0.05, sin(t * 2.0) * 0.03 * pulse(t, 113.0, 118, 1)); } }
    give(P.dolly.group, A.susy, null, [114.8, 116.0, 117.1], hearthAt(2.1, 0.17), { rx: -1.25, ry: 0, pick: 159.0 });
    { const g = P.doll2.group; if (t < 116.4) g.visible = false; else { g.visible = true; const toNelly = V(2.5, 0.95, -1.9); const handsP = mid(santa); let p;
        if (t < 117.4) p = slot().lerp(handsP, ramp(t, 116.4, 117.1));
        else if (t < 119.8) p = handsP;
        else if (t < 121.0) p = handsP.clone().lerp(hearthAt(2.3, 0.17), ramp(t, 119.8, 121.0));
        else p = hearthAt(2.3, 0.17);
        g.position.copy(p); g.rotation.set(t > 120.9 ? -1.25 : 0, 0.3, 0); void toNelly; } }
    { const g = P.book.group; const open = ramp(t, 161.9, 163.0);
      give(g, A.nelly, null, [119.0, 120.0, 121.0], hearthAt(2.5, 0.13), { rx: -PI / 2, ry: 0, pick: 159.4 });
      P.book.open(open); if (t > 159.9) g.rotation.set(0, 0.1, 0); }
    { const g = P.teddy.group; const hug = hit(t, 128.2, 0.6);
      give(g, A.posy, null, [127.4, 130.2, 131.8], hearthAt(1.7, 0.12), { ry: 0.1, pick: 156.0 });
      P.teddy.sitPose(); if (t > 168) P.teddy.wave(((t - 168) * 1.6) % 1); void hug; }
    // biscuits for Pepper
    { const g = P.biscuits.group; if (t < 133.4 || t > 137.4) g.visible = false; else { g.visible = true; g.position.copy(t < 134.4 ? palm(santa, 'Right') : V(-0.15, 0.02, -2.2)); } }
    // the quilt over Posy's lap: pulled up by her, tucked by Santa
    { const Q = P.quilt; const posy = A.posy;
      if (t < 91.6) Q.hide();
      else { const hip = posy.pos('Hips'); const lap = hip.clone().add(V(0, -0.06, 0)).add(posy.dir(0, 0, 0.22));
        const sh = (side) => posy.pos(`${side}Arm`);
        const wake = ramp(t, 152.0, 153.0);
        const chest = (side, k) => sh(side).clone().add(V(0, -0.1 - 0.02, 0)).add(posy.dir(0, 0, 0.1)).lerp(sh(side).clone().add(V(0, -0.5, 0.3)), k);
        let cl = chest('Left', wake); let cr = chest('Right', wake);
        const pull = pulse(t, 91.8, 94.6, 0.5);
        if (pull > 0) { const knee = (s) => lap.clone().add(posy.dir(s * 0.2, 0.06, 0.1)); cl = knee(1).lerp(cl, ramp(t, 92.2, 94.4)); cr = knee(-1).lerp(cr, ramp(t, 92.2, 94.4)); }
        const tuck = pulse(t, 137.2, 139.8, 0.4);
        if (tuck > 0) { cl.lerp(palm(santa, 'Left').add(V(0, 0, 0)), tuck * 0.8); cr.lerp(palm(santa, 'Right'), tuck * 0.8); }
        Q.update({ cornerL: cl, cornerR: cr, lapPoint: lap }); } }
    // ---------- the room: clock, stockings, sky
    set.clock.set(t);
    const sway = (i, c) => (t > c ? 0.06 * Math.exp(-(t - c) * 1.6) * sin((t - c) * 8) : 0);
    set.stockings.forEach((s, i) => { s.rotation.z = sway(i, [47.62, 48.46, 49.29, 50.13][i]) * 1 + 0.01 * sin(t * 0.9 + i) + sway(i, 70.8 + i * 0.1) * 0.5; });
    set.pawStocking.visible = false;
    // soot footprints along Santa's two walks
    set.hidePrints?.();
    const prints = [[2.5, [2.2, -2.1]], [2.7, [1.95, -1.85]], [2.95, [1.65, -1.65]], [3.2, [1.35, -1.5]], [3.45, [1.1, -1.43]], [106.6, [0.9, -1.45]], [107.6, [1.3, -1.52]], [108.6, [1.75, -1.6]], [109.6, [2.2, -1.66]], [110.4, [2.5, -1.7]]];
    let n = 0; for (const [tt, [x, z]] of prints) if (t > tt) set.placePrint?.(n++, x, z, tt < 100 ? -2.0 : 1.2);
    // ---------- harness lines are not used here
    for (const l of set.lines) l.visible = false;
    set.armful.visible = false; set.carrot.visible = false; set.bell.visible = false; set.toyDeer.visible = false; set.lantern.visible = false; set.sack.visible = false; set.gifts.visible = false; for (const p of set.presents) p.visible = false;
    // ---------- puffs of soot and snow
    const puffs = [];
    const burst = (at, p, nn, speed, life, size, up = 0.35) => {
      const u = (t - at) / life; if (u <= 0 || u >= 1) return;
      for (let i = 0; i < nn; i++) { const a = i * 2.4 + at; const rr = speed * u * (0.4 + (i % 5) / 6); puffs.push({ p: V(p[0] + cos(a) * rr, p[1] + up * u * (1 - 0.7 * u) + 0.03 * sin(i * 5), p[2] + sin(a) * rr), k: (1 - u) * 0.5, s: size * (0.6 + u) }); }
    };
    burst(1.1, [2.3, T + 1.3, -2.6], 8, 0.4, 1.0, 0.22, 0.5); burst(1.8, [2.3, 0.25, -2.5], 10, 0.5, 1.0, 0.2, 0.15); burst(41.0, [2.3, 0.3, -2.5], 5, 0.3, 0.9, 0.14, 0.2);
    burst(100.2, [0.85, 1.35, -1.75], 4, 0.15, 1.0, 0.1, 0.3); burst(143.0, [2.3, 0.3, -2.5], 8, 0.5, 1.0, 0.2, 0.2); burst(144.8, [2.3, T + 1.3, -2.6], 8, 0.4, 1.0, 0.22, 0.5); burst(150.0, [-0.6, T + 0.1, -1.6], 10, 0.9, 1.0, 0.3);
    const inRoom = cam.x > -2.4 && cam.x < 4.3 && cam.z > -3 && cam.z < 3.15 && cam.y < 2.4;
    set.lights.fill.intensity = inRoom ? 0.35 : 0;
    if (inRoom) set.lights.fill.position.copy(cam).add(V(0, -0.25, 0));
    set.lights.hand.intensity = 0;
    set.lights.window.intensity = (t > 150 ? 0.5 : 0.25) * (cam.z > 3.2 ? 1 : 0);
    set.update(t, {
      bulbs: t < 30 ? 0.85 : 0.7, eye: cam, puffs: puffs.slice(0, 48), shafts: 1,
      snow: t < 1 ? 0.45 : t < 150 ? 0.4 : t < 152 ? 0.2 : 0.3, aurora: t < 150 ? 0.08 : 0, tracks: 0, door: 0, yard: 99,
    });
    void sv;
  }
}
