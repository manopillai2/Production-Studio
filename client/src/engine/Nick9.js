// Episode 52 "Jolly Old Saint Nicholas": Santa sits very still (a doll), a little girl whispers her secret into his ear.
// Opt-in: shots with setting.nick9 (camera.toy = the shot's camera spec). Every pose is a pure function of song time.
// Earlier stages (Toy5 etc.) are untouched; person()/hands/face helpers are copied from Toy5.js on purpose.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { buildNick9, TOP } from './Nick9Set.js';
import { buildProps } from './Nick9Props.js';
import { Deer } from './Toy5Deer.js';
import { environmentWhite } from './Bells6White.js';
import { mouthTrackVoice } from './Nick9Mouth.js';
import { palmLevel } from './Nick9Hands.js';
import { poseChildren as kidsPoseChildren, posePets as kidsPosePets, kidAnchors, doorAngle, PICK_T, BOOK_OPEN } from './Nick9Kids.js';
import { loadFolk, poseVillage } from './Nick9Village.js';
import DATA from './nick9-data.json';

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
// v3 Santa's seat: the armchair (centre 0.75,-1.95, turned 20 deg east) now has its seat top at 0.30 (Nick9Set lowered it 14 cm), arm rolls top 0.565.
// Santa (v3 model: hips 0.648, thigh 0.30, shin 0.28) sits with his hips 14 cm in front of the chair centre, thighs forward on the cushion, shins down, boots on the floor
// 50 cm in front of the chair centre (just past the seat front at 0.46), back against the backrest (leans back 0.2).
const CHAIR_YAW = -20 * D2R; const CHAIR_O = [0.75, -1.95];
const chairP = (x, y, z) => V(CHAIR_O[0] + x * cos(CHAIR_YAW) + z * sin(CHAIR_YAW), y, CHAIR_O[1] - x * sin(CHAIR_YAW) + z * cos(CHAIR_YAW));
const SEAT = { rootZ: 0.14, footZ: 0.5, hipH: 0.46, arm: 0.565, back: -0.2 };
const CH = chairP(0, 0, SEAT.rootZ); const SP = chairP(0, 0, SEAT.footZ);
const SEAT_FOOT = (m) => chairP(m * 0.178, 0, SEAT.footZ);
const T_SIT = [3.95, 4.75]; const T_RISE = [103.2, 104.4];
// the gift run (hearth): the sack waits at the west of Santa's working spot, every gift has a stand and a place
const KS = [2.5, -1.8]; const SACK_AT = V(2.05, 0, -2.0); const SACK_PICK = V(-0.45, 0, -1.55);
const GIFTS = [
  { id: 'skates', t0: 110.8, st: [2.85, -1.85], to: [2.9, 1.25, -2.15], hook: true },
  { id: 'dolly', t0: 115.0, st: [2.2, -1.8], to: [2.1, 0.17, -2.2] },
  { id: 'doll2', t0: 119.2, st: [2.35, -1.8], to: [2.3, 0.17, -2.2] },
  { id: 'book', t0: 123.4, st: [2.5, -1.8], to: [2.5, 0.13, -2.2] },
  { id: 'teddy', t0: 127.6, st: [2.0, -1.8], to: [1.85, 0.12, -2.2] },
];
// every gift: a side step from the sack spot to its stand (t0+1.9..2.5) and back (t0+3.6..4.2); short steps keep the body facing the hearth
const GIFT_WALKS = GIFTS.flatMap((g) => { const w = []; const d = Math.hypot(g.st[0] - KS[0], g.st[1] - KS[1]); if (d > 0.02) { w.push({ a: g.t0 + 1.9, b: g.t0 + 2.5, pts: [[g.st[0], 0, g.st[1]]] }); w.push({ a: g.t0 + 3.6, b: g.t0 + 4.2, pts: [[KS[0], 0, KS[1]]] }); } return w; });
const T_BIS = 131.8; const BISC = { st: [-0.5, -1.62], to: [-0.35, 0.02, -2.0] };
const ROW = { posy: [1.72, 0, -1.8], susy: [2.12, 0, -1.8], nelly: [2.52, 0, -1.82], johnny: [2.92, 0, -1.85] };
const NEST = { posy: [2.5, 0.14, -0.38], susy: [1.95, 0.14, -0.38], nelly: [1.4, 0.14, -0.38], johnny: [0.85, 0.14, -0.38] };
const WIN = { posy: [0.4, 0, 2.8], susy: [0.85, 0, 2.8], nelly: [2.55, 0, 2.78], johnny: [3.05, 0, 2.78] };
const STOOL = [1.5, 0, -1.6];

// ------------------------------------------------------------------ the journeys
const SANTA = new Journey([2.3, 0.12, -2.78], [
  { a: 1.8, b: 2.85, pts: [[2.3, 0.12, -2.12], [2.15, 0, -1.5]] },                    // out of the flue in a deep crouch, under the lintel, standing up in the room
  { a: 2.85, b: T_SIT[0], pts: [[2.0, 0, -1.1], [1.3, 0, -1.04], [SP.x, 0, SP.z]] },     // round the stool (south side) to the front of the armchair
  { a: 104.5, b: 105.6, pts: [[-0.02, 0, -1.28]] },                                  // to the sack
  { a: 106.4, b: 110.6, pts: [[0.3, 0, -0.98], [2.0, 0, -1.05], [2.25, 0, -1.5], [KS[0], 0, KS[1]]] },
...GIFT_WALKS,
    { a: 132.3, b: 135.3, pts: [[2.1, 0, -0.95], [1.3, 0, -0.85], [0.2, 0, -0.85], [-0.5, 0, -1.0], [BISC.st[0], 0, BISC.st[1]]] },
  { a: 137.1, b: 139.1, pts: [[-0.5, 0, -1.0], [0.2, 0, -0.85], [1.2, 0, -0.6], [1.5, 0, -0.1]] },
  { a: 140.9, b: 142.0, pts: [[2.0, 0, -0.7], [2.4, 0, -1.4], [2.3, 0.06, -1.97]] },
  { a: 142.6, b: 143.5, pts: [[2.3, 0.12, -2.78]] },                                  // back into the hearth in a crouch, then up the flue
], [[0, 0], [3.4, -20, 0.6], [104.5, -20], [105.0, -142, 0.6], [109.6, 180, 0.8], [135.0, 180, 0.6], [138.6, 0, 0.5], [140.3, 180, 0.6]]);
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

const dl = (A, x, y, z) => A.local(x, y, z).sub(A.local(0, 0, 0)); // a real offset in the body frame (A.dir normalises!)
const HUSH = (m) => (A) => A.headPoint().add(dl(A, m * 0.05, -0.12, 0.44)); // a finger to the lips, in front of the beard
const ARM_REST = (m) => () => chairP(m * 0.4, SEAT.arm + 0.06, 0.06);   // wrist on top of the arm roll (palm down)
const CARRY = (m) => (A) => A.pos('Spine1').add(dl(A, m * 0.2, -0.05, A.belly + 0.1)); // held in front of the belly, measured from the leaning chest (v3)
const HANG = (m) => (A) => A.pos(m > 0 ? 'LeftArm' : 'RightArm').add(dl(A, m * 0.1, -0.32, 0.22)); // arms hanging forward-down from the real shoulder                                   // an item held in both hands at chest height, outside the belly
const SK_MOUTH = (dy) => () => SACK_AT.clone().add(V(0, dy, 0));
const giftTo = (g) => V(...g.to);
const sideOf = (m) => (A) => dl(A, m, 0, 0);
const PLACE = (g, m) => (A) => giftTo(g).add(sideOf(m)(A).multiplyScalar(g.hook ? 0.11 : 0.26)).add(dl(A, 0, 0, -0.07)).add(V(0, g.hook ? -0.02 : 0.06, 0));
const PAT = (g, t0) => (A, t) => giftTo(g).add(V(0, 0.13 + 0.035 * abs(sin((t - t0) * 9)), 0)).add(dl(A, -0.18, 0, -0.07));
const SACK_HANDLE = () => SACK_PICK.clone().add(V(0.02, 0.6, 0));
// gift runs: left hand (the sack is at his left) dips into the sack mouth, lifts the item, the right hand joins, he looks at the tag, side-steps, bends, sets it down, pats it
const giftKeysL = GIFTS.flatMap((g) => { const r = g.t0; return [
  [r + 0.3, SK_MOUTH(0.62), 0.45], [r + 0.8, SK_MOUTH(0.4), 0.3], [r + 1.15, SK_MOUTH(0.72), 0.4], [r + 1.5, CARRY(1), 0.45],
  [r + 2.5, PLACE(g, 1), 0.45], [r + 3.1, HANG(1), 0.5]]; });
const giftKeysR = GIFTS.flatMap((g) => { const r = g.t0; return [
  [r + 1.3, CARRY(-1), 0.4], [r + 2.5, PLACE(g, -1), 0.45], [r + 3.0, PAT(g, r + 3.0), 0.12], [r + 3.3, HANG(-1), 0.5]]; });
const SANTA_L = hands([
  [0, null, 0.1], [3.3, frac(0.17, 0.45, 0.14), 0.4],
  [4.3, ARM_REST(1), 0.7],
  [22.1, frac(0.15, 0.55, 0.22), 0.5], [24.9, ARM_REST(1), 0.7],                  // a belly wobble: she pats, he jiggles
  [34.9, frac(0.18, 0.5, 0.2), 0.3], [36.1, ARM_REST(1), 0.4],                    // arms twitch at "twelve"
  [37.9, HUSH(1), 0.5], [39.0, ARM_REST(1), 0.5],
  [54.8, SMALL(1), 0.5], [56.4, ARM_REST(1), 0.5],                             // copies the small sign
  [102.6, frac(0.2, 0.5, 0.2), 0.4], [103.6, frac(0.28, 0.85, 0.05), 0.7], [104.8, null, 0.6],
  [105.3, SACK_HANDLE, 0.5], [106.3, null, 0.5],
  ...giftKeysL,
  [132.3, HANG(1), 0.5],
  [136.7, HANG(1), 0.5],
  [139.8, () => V(1.64, 0.4, 0.5), 0.5], [140.8, null, 0.4],
  [141.0, (A) => SACK_AT.clone().add(V(0, 0.6, 0)), 0.4], [141.7, HANG(1), 0.4],
]);
const SANTA_R = hands([
  [0, null, 0.1], [3.3, frac(-0.17, 0.45, 0.14), 0.4],
  [4.3, ARM_REST(-1), 0.7],
  [15.0, HUSH(-1), 0.4], [16.6, ARM_REST(-1), 0.5],  // a silent hush to Pepper at "soul"
  [22.1, frac(-0.15, 0.55, 0.22), 0.5], [24.9, ARM_REST(-1), 0.7],
  [34.9, frac(-0.18, 0.5, 0.2), 0.3], [36.1, ARM_REST(-1), 0.4],
  [37.9, HUSH(-1), 0.5], [39.0, ARM_REST(-1), 0.5],
  [54.8, SMALL(-1), 0.5], [56.4, ARM_REST(-1), 0.5],
  [81.0, frac(-0.1, 0.45, 0.28), 0.8], [83.7, frac(-0.1, 0.45, 0.3), 0.5],                // the mitten squeeze reaches her hands
  [88.0, ARM_REST(-1), 0.9], [102.6, frac(-0.2, 0.5, 0.2), 0.4], [103.6, frac(-0.28, 0.85, 0.05), 0.7], [104.8, null, 0.6],
  ...giftKeysR,
  [131.9, (A) => A.pos('Hips').add(dl(A, -0.3, 0.1, 0.12)), 0.4], [132.5, HANG(-1), 0.5], [135.9, HANG(-1), 0.4], [136.4, (A, t) => V(...BISC.to).add(V(0, 0.12 + 0.03 * abs(sin((t - 136.4) * 8)), 0)).add(dl(A, 0, 0, -0.06)), 0.2], [137.0, null, 0.5],
  [139.8, () => V(1.36, 0.4, 0.5), 0.5], [140.8, null, 0.4],
  [142.4, HANG(-1), 0.5],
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
  santa: [[0, null], [1.2, [2.3, 0.4, -2.0]], [2.6, [0.8, 0.6, -1.0]], [3.0, [-2.3, 0.6, -1.6]], [3.6, null], [10.3, 'posy'], [10.9, null], [14.8, [1.05, 0.2, -1.3]], [15.5, null], [27.2, 'posy'], [27.9, null], [82.0, 'posy'], [88.4, [1.7, 0.3, -0.5]], [99.0, [2.3, 0.4, -0.3]], [102.0, null], [102.8, [1.0, 0.5, -0.4]], [105.0, SACK_PICK.toArray().map((v, i) => (i === 1 ? 0.4 : v))], [106.4, [1.2, 0.5, -1.0]], [109.6, [2.4, 1.0, -2.2]],
  ...GIFTS.flatMap((g) => [[g.t0 + 0.3, [2.05, 0.6, -2.0]], [g.t0 + 1.2, 'chest'], [g.t0 + 2.0, [g.to[0], g.to[1] + 0.1, g.to[2]]], [g.t0 + 3.4, [g.to[0], 1.0, -2.3]]]),
  [132.4, [0.9, 0.2, -1.2]], [135.2, [-0.3, 0.1, -2.1]], [137.0, [2.2, 0.3, -0.5]], [139.6, 'posy'], [141.0, [2.3, 1.2, -2.4]]],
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

export class Nick9Stage {
  static async create() {
    const url = (n) => `/media/episode-52-cast-v2/${n}.glb`;
    // name, height, head ratio, body build
    const specs = [['santa', 1.62, 0.33, 1.75], ['posy', 0.86, 0.44, 1.12], ['susy', 1.0, 0.41, 1.05], ['nelly', 1.12, 0.39, 0.9], ['johnny', 1.24, 0.37, 0.92]];
    const people = await Promise.all(specs.map(async ([n, h, hr, build]) => {
      const g = await loadGLTF(n === 'santa' ? '/media/episode-52-cast-v4/santa.glb' : url(n)); // v4 Santa: the ep45 (Up on the Housetop) Santa rebuilt rounder (head 0.33, hips 0.648, beard forward of the coat)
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
    const s = new Nick9Stage();
    s.set = buildNick9(); s.group = s.set.group; s.props = buildProps();
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    people.forEach((a, i) => { a.waveRate = [8.4, 12.8, 11.5, 10.2, 9.4][i]; s.group.add(a.holder); });
    s.pets = { pepper: await Actor.load(url('pepper'), 'pepper'), snowdrop: await Actor.load(url('snowdrop'), 'snowdrop') };
    for (const a of Object.values(s.pets)) s.group.add(a.holder);
    s.village = await loadFolk(s, s);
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
    if (v === 'chest') return this.actors.santa.local(0, 0.78, 0.32); // the item in Santa's hands (read the tag)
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
    const breathe = sin(t * S.breath + S.seed) * (1 - (o.stillK ?? 0.6) * (o.still?.(t) || 0));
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
        if (o.footLift) target.y += max(0, footPitch) * 0.18 + max(0, -footPitch) * 0.1; // v3: toe-off / heel strike lift the ankle so the sole does not sink into the floor
      } else {
        target = A.local(m * (A.hipX + 0.015 * (h / 1.6)) / k, A.ankle / k, 0);
        if (kneel > 0) target.lerp(m > 0 ? A.local(A.hipX, A.ankle, A.hipY * 0.42) : A.local(-A.hipX, A.ankle * 1.2 + (o.footLift ? 0.16 : 0), -A.hipY * 0.55), kneel);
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
      palmLevel(A, side, m, o.palm?.(t, side, m));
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
    this.posePets(t, cam);
    this.group.updateMatrixWorld(true);
    this.poseProps(t, S, cam);
    poseVillage(t, cam, this);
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

  /** Santa: lands in the hearth, hurries to the chair, sits and freezes like a doll; later does it all for real (v3: measured seat, planted boots, frozen doll, gift run) */
  poseSanta(t, cam) {
    const A = this.actors;
    const eS = (u) => ease(clamp(u));
    const sitU = (tt) => eS((tt - T_SIT[0]) / (T_SIT[1] - T_SIT[0]));
    const riseU = (tt) => eS((tt - T_RISE[0]) / (T_RISE[1] - T_RISE[0]));
    const santaRoot = (tt) => {
      if (tt < 1.8) { // down the flue, hidden inside the chimney breast, landing on the hearthstone
        return { p: V(2.3, lerp(1.7, 0.12, ramp(tt, 1.1, 1.8)), -2.78), heading: 0 };
      }
      if (tt >= T_SIT[0] && tt < T_SIT[1] + 0.001) { const u = sitU(tt); return { p: SP.clone().lerp(CH, u), heading: CHAIR_YAW, walk: null }; }
      if (tt >= T_SIT[1] && tt < T_RISE[0]) return { p: CH.clone(), heading: CHAIR_YAW, walk: null };
      if (tt >= T_RISE[0] && tt < T_RISE[1] + 0.001) { const u = riseU(tt); return { p: CH.clone().lerp(SP, u), heading: CHAIR_YAW, walk: null }; }
      if (tt >= 142.0 && tt < 143.5) { const st = SANTA.at(tt); return { p: st.p, heading: PI * (1 - ramp(tt, 142.0, 142.6)), walk: st.walk }; } // backs into the hearth facing the room, waving, head down under the lintel
      if (tt >= 143.5) return this.santaExit(tt);
      return null;
    };
    // seated 0..1: hips drop from the standing height to 0.46 as the root moves back onto the cushion
    const seatK = (tt) => (tt < T_SIT[0] ? 0 : tt < T_SIT[1] ? sitU(tt) : tt < T_RISE[0] ? 1 : tt < T_RISE[1] ? 1 - riseU(tt) : 0);
    // the planted boots: from the end of the walk to the chair until the walk away, both feet stay on their marks 50 cm in front of the seat
    const planted = (tt) => ramp(tt, T_SIT[0] - 0.15, T_SIT[0] + 0.2) * (1 - ramp(tt, T_RISE[1] - 0.05, T_RISE[1] + 0.2));
    const foot = (tt, side, target) => { const w = planted(tt); if (w <= 0) return null; const F = SEAT_FOOT(side === 'Left' ? 1 : -1); return target.clone().lerp(V(F.x, A.santa.ankle, F.z), w); };
    // frozen doll: no sway, shift, breathing or head wander between 4.9 and 99.5 (only blinks); the planned reactions are the explicit lean/tilt/yaw/hand tracks below
    const still = (tt) => pulse(tt, 4.9, 99.5, 0.4);
    // crouch / lean / twist: flue exit, gift runs, biscuits, tucking, back into the hearth
    const cr = [[0, 0], [1.1, 0.06], [1.8, 0.28], [2.4, 0.28], [2.85, 0]]; const le = [[0, 0], [1.7, 0], [1.85, 0.85], [2.4, 0.85], [2.9, 0]]; const tw = [[0, 0]];
    const sitLean = [[T_SIT[0], 0], [T_SIT[0] + 0.35, 0.32], [T_SIT[1] + 0.2, SEAT.back], [T_RISE[0] - 0.01, SEAT.back], [T_RISE[0] + 0.5, 0.25], [T_RISE[1], 0]];
    cr.push([103, 0], [105.1, 0], [105.6, 0.2], [106.1, 0.2], [106.5, 0]); le.push([103, 0], [105.1, 0], [105.6, 0.55], [106.1, 0.55], [106.5, 0]); // picks up the sack
    for (const g of GIFTS) {
      const r = g.t0; cr.push([r - 0.05, 0], [r + 0.5, 0.17], [r + 1.35, 0.17], [r + 1.85, 0]); le.push([r - 0.05, 0], [r + 0.5, 0.35], [r + 1.35, 0.35], [r + 1.85, 0]); tw.push([r - 0.05, 0], [r + 0.5, 0.45], [r + 1.3, 0.45], [r + 1.8, 0]);
      if (g.take) continue;
      if (g.hook) { cr.push([r + 2.55, 0], [r + 3.8, 0]); le.push([r + 2.55, 0], [r + 3.0, -0.12], [r + 3.8, 0]); }
      else { cr.push([r + 2.5, 0], [r + 3.0, 0.17], [r + 3.3, 0.17], [r + 3.8, 0]); le.push([r + 2.5, 0], [r + 3.0, 0.75], [r + 3.3, 0.75], [r + 3.8, 0]); }
    }
    cr.push([135.3, 0], [135.8, 0.12], [136.8, 0.12], [137.2, 0]); le.push([135.3, 0], [135.8, 0.45], [136.8, 0.45], [137.2, 0]);  // biscuits for Pepper
    cr.push([139.6, 0], [139.9, 0.12], [140.6, 0.12], [140.9, 0]); le.push([139.6, 0], [139.9, 0.5], [140.6, 0.5], [140.9, 0]);    // tucking Posy in
    cr.push([142.5, 0], [142.8, 0.28], [143.5, 0.28], [144.5, 0.14]); le.push([142.5, 0], [142.8, 0.85], [143.5, 0.85], [144.5, 0.3]);  // back under the lintel into the flue
    const crouchS = track(cr); const leanDoll = track([[0, 0], [9.9, 0], [10.5, 0.28], [13.2, 0.28], [14.0, 0.1], [14.8, 0.15], [16.0, 0.0], [27.2, 0.0], [27.8, 0.18], [30.8, 0.18], [31.4, 0]]);
    const leanS = track(le); const sitLeanS = track(sitLean); const twistS = track(tw);
    const kneelS = track([[135.35, 0], [135.85, 1], [136.75, 1], [137.2, 0]]);
    const tiltS = track([[0, 0], [9.9, 0], [10.5, 0.42], [13.2, 0.42], [14.0, 0.05], [27.2, 0.05], [27.8, 0.3], [30.8, 0.3], [31.4, 0]]);
    this.person(A.santa, SANTA, t, cam, {
      style: { reach: 0.76, width: 0.12, bob: 0.025, sway: 0.045, hipYaw: 0.07, roll: 0.07, chest: 0.05, swing: 0.2, out: 0.13, lean: 0.0, clear: 0.05, toeOut: 0.2, breath: 1.5, seed: 1 },
      root: santaRoot, kneel: kneelS, crouch: crouchS, lean: (tt) => leanS(tt) + sitLeanS(tt) + leanDoll(tt), seat: seatK, seatH: SEAT.hipH, seatReach: (SEAT.footZ - SEAT.rootZ) / A.santa.hipY, still, stillK: 1, footLift: true,
      foot, twist: (tt) => twistS(tt) * 1.0, tilt: (tt) => (tt < 100 ? tiltS(tt) * 0.45 : undefined),
      left: SANTA_L, right: SANTA_R,
      palm: (tt, side, m) => { const rest = max(0, min(1, seatK(tt))) * (1 - ramp(tt, 102.4, 102.8)); return rest > 0.01 ? V(-m * (1 - rest) * 1.0, -0.35 - 0.65 * rest, 0.3 * (1 - rest) + 0.1 * rest) : null; },
      yaw: (tt) => -0.3 * pulse(tt, 10.0, 13.0, 0.4) - 0.3 * pulse(tt, 27.2, 30.8, 0.4),
      grip: () => 0.3,
      laugh: (tt) => pulse(tt, 56.8, 58.0, 0.2) * abs(sin(tt * 9)) * 0.6 + pulse(tt, 21.0, 22.6, 0.2) * abs(sin(tt * 8)) * 0.6,
      gazeK: () => 1,
      gaze: (P, tt) => this.lookTarget(P, tt, LOOK.santa, cam),
    });
    A.santa.holder.visible = t >= 1.2 && !(t >= 144.5);
    const asleep = pulse(t, 99.5, 102.6, 0.3);
    const face = calm(t, 1, { smile: 0.85, joy: 0.2 + 0.4 * max(pulse(t, 31.9, 32.6, 0.15), pulse(t, 56.8, 58.0, 0.2), pulse(t, 80.2, 85.5, 0.5)) + 0.4 * pulse(t, 121.5, 124.5, 0.5), squint: 0.25 * max(pulse(t, 31.9, 32.6, 0.15), pulse(t, 80.2, 85.5, 0.5)), surprise: max(pulse(t, 2.9, 3.6, 0.2), pulse(t, 55.0, 55.6, 0.2), pulse(t, 71.0, 71.6, 0.2), pulse(t, 102.4, 103.0, 0.15)), closed: asleep });
    A.santa.face(face);
  }

  santaExit(tt) {
    // after the crouch-walk back under the lintel (142.4-143.4): straight up the flue inside the chimney breast, hidden from 144.3. Plan: 142.4-150.4
    return { p: V(2.3, lerp(0.12, T - 0.6, ramp(tt, 143.6, 144.8)), -2.78), heading: 0, walk: null };
  }

  poseChildren(t, cam) { return kidsPoseChildren.call(this, t, cam); }

  posePets(t, cam) { return kidsPosePets.call(this, t, cam); }

  poseProps(t, S, cam) {
    const set = this.set; const P = this.props; const A = this.actors;
    const mid = (Q) => Q.pos('LeftHand').lerp(Q.pos('RightHand'), 0.5);
    const palm = (Q, side) => Q.pos(`${side}Hand`).lerp(Q.pos(`${side}HandIndex1`), 0.9);
    const santa = A.santa; const sv = santa.holder.visible;
    // ---------- the sack: carried down the flue, dropped by the chair, picked up, carried to the hearth, set down at his left, taken up the flue
    const sk = P.sack.group; sk.visible = true; sk.rotation.set(0, 0.4, 0);
    const carried = () => palm(santa, 'Left').add(V(0.02, -0.5, 0));
    const SACK1 = SACK_PICK; const SACK2 = SACK_AT;
    if (t < 1.1) sk.visible = false;
    else if (t < 3.3) sk.position.copy(carried());
    else if (t < 3.9) sk.position.copy(carried()).lerp(SACK1, ramp(t, 3.3, 3.9));
    else if (t < 105.8) sk.position.copy(SACK1);
    else if (t < 106.5) sk.position.copy(SACK1).lerp(carried(), ramp(t, 105.8, 106.5));
    else if (t < 110.2) sk.position.copy(carried());
    else if (t < 110.8) sk.position.copy(carried()).lerp(SACK2, ramp(t, 110.2, 110.8));
    else if (t < 141.4) sk.position.copy(SACK2);
    else if (t < 142.2) sk.position.copy(SACK2).lerp(carried(), ramp(t, 141.4, 142.2));
    else sk.position.copy(carried());
    sk.position.y = max(0, t > 3.8 && t < 141.4 ? 0 : sk.position.y);
    if (t < 106.5 || t > 110.8) sk.position.y = max(0, sk.position.y);
    if (t > 144.0) sk.visible = false;
    sk.updateMatrixWorld(true);
    // ---------- gifts: out of the sack mouth in his left hand, held in both hands at chest height, set down at their place and patted; in the morning into their owner's hands.
    // Rule: the item is glued to the palms every frame (carried at the middle of the two palms), never interpolated through the air.
    const palmMid = () => palm(santa, 'Left').lerp(palm(santa, 'Right'), 0.5);
    const owned = (Q, off) => (off ? mid(Q).add(off) : mid(Q));
    const run = (g, item, o = {}) => {
      const r = g.t0; const to = giftTo(g); let p; const settle = t > r + 3.0 ? 0.012 * Math.exp(-(t - r - 3.0) * 7) * sin((t - r - 3.0) * 20) : 0;
      item.visible = true;
      if (t < r + 0.95) { item.visible = false; return; }
      if (t < r + 1.5) p = palm(santa, 'Left').add(V(0, 0.03, 0));                                         // lifted out in the left hand
      else if (t < r + 3.0) p = palm(santa, 'Left').lerp(palm(santa, 'Right'), ramp(t, r + 1.3, r + 1.8)); // both hands, then the pair carries it down to its place
      else if (t < (o.pick ?? 1e9)) p = to.clone().add(V(0, settle, 0));
      else if (t < (o.pick ?? 1e9) + 0.8) p = to.clone().lerp(owned(o.owner, o.off), ramp(t, o.pick, o.pick + 0.8));
      else p = owned(o.owner, o.off);
      void palmMid;
      item.position.copy(p); item.rotation.set(o.rx || 0, o.ry ?? 0.2, 0);
    };
    { const it = P.skates.group; run(GIFTS[0], it, { ry: 0.05, owner: A.johnny, pick: PICK_T.skates, off: V(0, 0.18, 0.05) }); it.rotation.set(0, 0.05, sin(t * 2.0) * 0.03 * pulse(t, 113.0, 118, 1)); }
    run(GIFTS[1], P.dolly.group, { rx: -1.25, ry: 0, owner: A.susy, pick: PICK_T.dolly });
    run(GIFTS[2], P.doll2.group, { rx: -1.25, ry: 0.3, owner: null, pick: 1e9 });
    { const g = P.book.group; const open = ramp(t, BOOK_OPEN[0], BOOK_OPEN[1]); run(GIFTS[3], g, { rx: -PI / 2, ry: 0, owner: A.nelly, pick: PICK_T.book }); P.book.open(open); if (t > PICK_T.book + 0.5) g.rotation.set(0, 0.1, 0); }
    { const g = P.teddy.group; run(GIFTS[4], g, { ry: 0.1, owner: A.posy, pick: PICK_T.teddy }); P.teddy.sitPose(); if (t > 168) P.teddy.wave(((t - 168) * 1.6) % 1); }
    // biscuits for Pepper: out of the sack in the left hand, carried at his side, put down by the basket at 136.2
    { const g = P.biscuits.group; if (t < 132.4 || t > 137.4) g.visible = false; else { g.visible = true; const to = V(...BISC.to); let p;
        if (t < 136.2) p = palm(santa, 'Right').add(V(0, 0.02, 0)); else p = to.clone();
        g.position.copy(p); g.rotation.set(0, 0.2, 0); } }
    // the quilt over Posy's lap: pulled up by her, tucked by Santa
    { const Q = P.quilt; const posy = A.posy;
      if (t < 1e9) Q.hide(); // v4: nobody sleeps in the living room (own beds)
      else { const hip = posy.pos('Hips'); const lap = hip.clone().add(V(0, -0.06, 0)).add(posy.dir(0, 0, 0.22));
        const sh = (side) => posy.pos(`${side}Arm`);
        const wake = ramp(t, 152.0, 153.0);
        const chest = (side, k) => sh(side).clone().add(V(0, -0.1 - 0.02, 0)).add(posy.dir(0, 0, 0.1)).lerp(sh(side).clone().add(V(0, -0.5, 0.3)), k);
        let cl = chest('Left', wake); let cr = chest('Right', wake);
        const pull = pulse(t, 91.8, 94.6, 0.5);
        if (pull > 0) { const knee = (s) => lap.clone().add(posy.dir(s * 0.2, 0.06, 0.1)); cl = knee(1).lerp(cl, ramp(t, 92.2, 94.4)); cr = knee(-1).lerp(cr, ramp(t, 92.2, 94.4)); }
        const tuck = pulse(t, 139.8, 140.8, 0.4);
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
    const inRoom = cam.x > -2.4 && cam.x < 8.4 && cam.z > -3 && cam.z < 3.15 && cam.y < 2.4;
    set.lights.fill.intensity = inRoom ? 0.35 : 0;
    if (inRoom) set.lights.fill.position.copy(cam).add(V(0, -0.25, 0));
    set.lights.hand.intensity = 0;
    set.lights.window.intensity = (t > 150 ? 0.5 : 0.25) * (cam.z > 3.2 ? 1 : 0);
    set.update(t, {
      bulbs: t < 30 ? 0.85 : 0.7, eye: cam, puffs: puffs.slice(0, 48), shafts: 1,
      snow: t < 1 ? 0.45 : t < 150 ? 0.4 : t < 152 ? 0.2 : 0.3, aurora: t < 150 ? 0.08 : 0, tracks: 0, door: clamp(abs(doorAngle(t)) / 1.55), yard: 99,
    });
    void sv;
  }
}
