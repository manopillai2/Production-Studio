// Episode 52 "Jolly Old Saint Nicholas": Santa sits very still (a doll), a little girl whispers her secret into his ear.
// Opt-in: shots with setting.nick12 (camera.toy = the shot's camera spec). Every pose is a pure function of song time.
// Earlier stages (Toy5 etc.) are untouched; person()/hands/face helpers are copied from Toy5.js on purpose.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { buildNick12, TOP } from './Nick12Set.js';
import { buildProps } from './Nick12Props.js';
import { Deer } from './Toy5Deer.js';
import { environmentWhite } from './Bells6White.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { palmLevel } from './Nick12Hands.js';
import { poseChildren as kidsPoseChildren, posePets as kidsPosePets, kidAnchors, doorAngle, PICK_T, BOOK_OPEN, whisperLean } from './Nick12Kids.js';
import { loadFolk, poseVillage } from './Nick12Village.js';
import { houseDark, bedLamps } from './Nick12Dark.js';   /* v7: the dark house */
import DATA from './nick12-data.json';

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

// ------------------------------------------------------------------ v6 exit: up the flue, out of the open roof chimney, aboard the sleigh (see santaExit)
// Chimney stack (Nick12Set): centre (2.3, -2.6), walls 1.15 x 1.05 outside, hollow flue 0.75 x 0.65, wall top (snow) y = T + 1.26 = 5.56, step block A top y = T + 0.85, south face z -2.075
const FLUE = { x: 2.3, z: -2.66 }; const WT = T + 1.26; const EX_H = 0.3; const A_TOP = T + 0.86;
const T_CUT = 146.0; const T_OUT = 148.3; const T_SLEIGH = 149.6; /* 146.0: the roof shot starts; 148.3: he stands in the flue mouth and steps out; 149.6: the sleigh shot, he sits in the sleigh */
const EX_L0 = [FLUE.x + 0.11 * cos(EX_H), WT - 0.1, FLUE.z - 0.11 * sin(EX_H)]; const EX_R0 = [FLUE.x - 0.11 * cos(EX_H), WT - 0.1, FLUE.z + 0.11 * sin(EX_H)];
const EX_MOVES = [[T_OUT, T_OUT + 0.55, 'Right', [FLUE.x - 0.11, WT, -2.17], 0.1], [T_OUT + 0.62, T_OUT + 1.12, 'Left', [FLUE.x + 0.11, A_TOP, -1.93], 0.1], [T_OUT + 1.18, T_OUT + 1.3, 'Right', [FLUE.x - 0.11, A_TOP, -1.93], 0.05]];
const turnTo = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;

// ------------------------------------------------------------------ marks
// v3 Santa's seat: the armchair (centre 0.75,-1.95, turned 20 deg east) now has its seat top at 0.30 (Nick12Set lowered it 14 cm), arm rolls top 0.565.
// Santa (v3 model: hips 0.648, thigh 0.30, shin 0.28) sits with his hips 14 cm in front of the chair centre, thighs forward on the cushion, shins down, boots on the floor
// 50 cm in front of the chair centre (just past the seat front at 0.46), back against the backrest (leans back 0.2).
const CHAIR_YAW = -20 * D2R; const CHAIR_O = [0.75, -1.95];
const chairP = (x, y, z) => V(CHAIR_O[0] + x * cos(CHAIR_YAW) + z * sin(CHAIR_YAW), y, CHAIR_O[1] - x * sin(CHAIR_YAW) + z * cos(CHAIR_YAW));
const SEAT = { rootZ: 0.14, footZ: 0.5, hipH: 0.46, arm: 0.565, back: -0.2 };
const CH = chairP(0, 0, SEAT.rootZ); const SP = chairP(0, 0, SEAT.footZ);
const SEAT_FOOT = (m) => chairP(m * 0.178, 0, SEAT.footZ);
const T_SIT = [8.0, 10.8]; const T_RISE = [102.5, 104.6]; /* v5: slow walk in (2.7-7.7 s, <= 0.6 m/s), 2.6 s sit, 2.1 s rise */
// the gift run (hearth): the sack waits at the west of Santa's working spot, every gift has a stand and a place
const KS = [2.74, -1.52]; const SACK_AT = V(3.38, 0.3, -1.7); /* v8b: Santa takes from the sack from 0.28 m further south (z -1.52, v7 -1.8) so his belly and head stay clear of the skates on the hook (their south face z -1.95); the sack and its box moved 0.18 m south with him */ /* v6: the sack stands open on a low wooden box (top 0.30) east of the hearth, at his RIGHT: the mouth is at hip height and 0.6 m from his belly (v5: on the floor 0.45 m from him, the hand went through its side and the body into it) */ const SACK_PICK = V(0.85, 0, -0.95); /* v5: the sack is set down in front of and left of the chair (south-east), where the left hand reaches it once he faces the room */
const GIFTS = [
  { id: 'skates', t0: 110.8, st: [2.52, -1.9], to: [2.95, 1.12, -2.27], wx: 0.45, hook: true },
  { id: 'dolly', t0: 115.0, st: [1.97, -1.67], to: [1.97, 0.17, -2.2], hw: 0.075, fz: 0.14, wx: 0.5, rxC: -0.3, rxP: -1.25 },
  { id: 'doll2', t0: 119.2, st: [2.17, -1.67], to: [2.17, 0.17, -2.2], hw: 0.075, fz: 0.14, wx: 0.5, rxC: -0.3, rxP: -1.25 },
  { id: 'book', t0: 123.4, st: [2.33, -1.67], to: [2.33, 0.13, -2.2], hw: 0.07, fz: 0.11, wx: 0.48, rxC: -0.35, rxP: -PI / 2 },
  { id: 'teddy', t0: 127.6, st: [1.88, -1.62], to: [1.72, 0.12, -2.2], hw: 0.09, fz: 0.2, wx: 0.57, pat: 0.4, rxC: 0, rxP: 0 },
];
// every gift: a side step from the sack spot to its stand (t0+1.9..2.5) and back (t0+3.6..4.2); short steps keep the body facing the hearth
const GIFT_WALKS = GIFTS.flatMap((g) => { const w = []; const d = Math.hypot(g.st[0] - KS[0], g.st[1] - KS[1]); if (d > 0.02) { w.push({ a: g.t0 + (g.id === 'teddy' ? 1.25 : 1.35), b: g.t0 + 2.65, pts: [[g.st[0], 0, g.st[1]]] }); if (g.id !== 'teddy') w.push({ a: g.t0 + 3.15, b: g.t0 + 4.15, pts: [[KS[0], 0, KS[1]]] }); /* v7 pass 2: the side steps take 1.1-1.4 s (v6 0.9 s): <= 0.45 m/s */ } return w; });
const T_BIS = 131.8; const BISC = { st: [-0.5, -1.62], to: [-0.35, 0.02, -2.0] }; /* v7: Snowdrop's gift: a pink ball of yarn with a red bow, set on the floor 0.57 m west-south of her basket (clear of the basket rim, Pepper's biscuits 0.4 m east of it) */ const YARN = { to: [-0.95, 0.075, -2.1], t: 136.9 };
const ROW = { posy: [1.72, 0, -1.8], susy: [2.12, 0, -1.8], nelly: [2.52, 0, -1.82], johnny: [2.92, 0, -1.85] };
const NEST = { posy: [2.5, 0.14, -0.38], susy: [1.95, 0.14, -0.38], nelly: [1.4, 0.14, -0.38], johnny: [0.85, 0.14, -0.38] };
const WIN = { posy: [0.4, 0, 2.8], susy: [0.85, 0, 2.8], nelly: [2.55, 0, 2.78], johnny: [3.05, 0, 2.78] };
const STOOL = [1.5, 0, -1.6];

// ------------------------------------------------------------------ the journeys
const SANTA = new Journey([2.3, 0.12, -2.78], [
  { a: 2.3, b: 7.6, pts: [[2.3, 0.12, -2.15], [1.95, 0, -1.45], [1.5, 0, -1.15], [0.95, 0, -1.32], [SP.x, 0, SP.z]] }, // v5: out of the flue in a crouch, a calm walk round the stool (<= 0.6 m/s) to the front of the armchair
  { a: 104.5, b: 105.5, pts: [[0.5, 0, -1.3]] },                                  // to the sack
  { a: 105.6, b: 110.7, pts: [[2.0, 0, -1.05], [2.25, 0, -1.5], [KS[0], 0, KS[1]]] }, /* v7 pass 2: starts 0.5 s earlier (0.57 -> 0.52 m/s) */
...GIFT_WALKS,
    { a: 131.0, b: 135.6, pts: [[2.05, 0, -1.0], [0.6, 0, -0.98], [-0.4, 0, -1.05], [BISC.st[0], 0, BISC.st[1]]] },   /* v5: leaves straight after the last pat (no walk back to the sack), slow */
  { a: 137.5, b: 142.2, pts: [[0.6, 0, -0.98], [1.6, 0, -1.0], [2.3, 0, -1.4], [KS[0], 0, KS[1]]] }, /* v7 pass 2: lands at the hearth 0.4 s later (0.85 -> 0.77 m/s) */
  { a: 142.3, b: 143.6, pts: [[2.5, 0.12, -2.78]] },                                  // back into the hearth in a crouch, then up the flue
], [[0, 0], [7.6, -20, 1.0], [104.5, -20], [105.0, 45, 0.6], [109.6, 180, 0.8], [135.0, 180, 0.6], [140.3, 180, 0.6]]);
/** v6 bootprints: every footfall of Santa's two soot walks (out of the flue 2.7-8.0 s, creeping with the sack 106.1-110.7 s), the same plants stepFeetS gives the legs: time the foot lands, ankle x, z, yaw = body heading + toe-out, floor y */
let PRINTS = null;
function santaPrints() {
  if (PRINTS) return PRINTS; PRINTS = [];
  const width = 0.12; const toeOut = 0.12; const duty = 0.62;
  for (const w of SANTA.walks) {
    if (w.a > 111 || w.len < 0.5) continue;
    const step = clamp(w.len / max(0.4, w.b - w.a) / 1.3, 0.2, 0.5); const nn = max(1, Math.round(w.len / step)); const Ls = w.len / nn;
    const tAt = (s) => { let lo = w.a, hi = w.b; for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; const ss = SANTA.at(mid).walk?.s ?? 0; if (ss < s) lo = mid; else hi = mid; } return hi; };
    for (const [par, side] of [[0, 1], [1, -1]]) for (let m = par ? -1 : 0; (2 * m + par) * Ls <= w.len + 1e-6; m++) {
      const sl = max(0, (2 * m + par) * Ls); const tl = sl <= 0 ? w.a : tAt(sl);
      const d = clamp((2 * m + par + duty) * Ls, 0, w.len); const th = Journey.tangent(w, d); const p = Journey.along(w, d);
      PRINTS.push({ t: tl, x: p.x + cos(th) * side * width, z: p.z - sin(th) * side * width, yaw: SANTA.at(tAt(min(w.len, (max(0, (2 * m + par) * Ls) + (2 * m + par + 2 * duty) * Ls) / 2))).heading + side * toeOut, y: p.y + 0.012 }); /* yaw = the body heading in the middle of the foot's stance */
    }
  }
  PRINTS.sort((a, b) => a.t - b.t); return PRINTS;
}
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
/* v5 relaxed seated hand targets, measured from the bones (the seated chest is 19 cm lower than the standing 'frac' marks) */
const BS = (m, x, y, z) => (A) => A.pos('Spine1').add(dl(A, m * x, y, z));
const BELLY = (m) => (A, t) => A.pos('Spine1').add(dl(A, m * 0.13, -0.11 + 0.012 * sin(t * 1.45), A.belly + 0.07));   /* a hand resting on the round belly, rising with the breath */
const BELLYPAT = (m) => (A, t) => A.pos('Spine1').add(dl(A, m * 0.13, -0.08 + 0.05 * abs(sin(t * 8)), A.belly + 0.08));
const ARM_ON = (m) => (A, t) => chairP(m * 0.4 + 0.012 * sin(t * 0.6 + m), SEAT.arm + 0.06, 0.2 + 0.02 * sin(t * 0.45));
const BEARD = (m) => (A, t) => A.headPoint().add(dl(A, m * 0.06, -0.16 - 0.03 * (0.5 + 0.5 * sin(t * 4)), 0.46));  /* stroking the beard */
const STRETCH = (m) => (A, t) => A.headPoint().add(dl(A, m * (0.4 + 0.03 * sin(t * 3)), 0.24, -0.02));
const RUB = (m) => (A, t) => A.headPoint().add(dl(A, m * 0.09, 0.0, 0.3 + 0.02 * sin(t * 12)));
const WAVE_S = (m) => (A, t) => frac(m * (0.24 + 0.05 * sin(t * 6)), 0.9 + 0.015 * sin(t * 3), 0.1)(A);   /* a slow friendly wave (hand <= 0.5 m/s) */
const SWAVE = (m) => (A, t) => A.pos('Spine1').add(dl(A, m * (0.3 + 0.07 * sin(t * 9)), 0.32, 0.3));
const SK_MOUTH = (dy) => () => SACK_AT.clone().add(V(0, dy, 0));
const giftTo = (g) => V(...g.to);
const sideOf = (m) => (A) => dl(A, m, 0, 0);
const PLACE = (g, m) => (A) => giftTo(g).add(sideOf(m)(A).multiplyScalar(g.hook ? 0.11 : 0.26)).add(dl(A, 0, 0, -0.07)).add(V(0, g.hook ? -0.02 : 0.06, 0));
const PAT = (g, t0, m = -1) => (A, t) => giftTo(g).add(V(0, 0.13 + 0.035 * abs(sin((t - t0) * 9)), 0)).add(dl(A, m * 0.18, 0, -0.07));
/* v8b gift hands: the item is glued to the right palm (offset hw to the body's left, i.e. the palm grips its right edge) from the sack to the place; the left hand meets it at its left edge; both hands lower it together and it is set down at the place (hook gifts hang from the right palm by the laces) */
const GH = (g) => g.hw ?? 0.12; const FZ = (g) => g.fz ?? 0.1;
const HOLDC = (g, m) => (A) => (g.hook ? A.pos('Spine1').add(dl(A, -0.13, 0.12, A.belly + 0.2)) : A.pos('Spine1').add(dl(A, m * GH(g), -0.02, A.belly + 0.2 - FZ(g))));
const HOLDP = (g, m) => (A) => (g.hook ? giftTo(g).add(V(0, -0.015, 0.06)) : giftTo(g).add(dl(A, m * GH(g), 0, -FZ(g))).add(V(0, 0.04, 0)));
const HANG_SIDE = (m) => (A) => A.pos(m > 0 ? 'LeftArm' : 'RightArm').add(dl(A, m * 0.2, 0, 0.12)).add(V(0, -0.34, 0)); /* v8b: after letting go the arm swings out and down at his side, clear of the leaning belly (HANG_BODY drew the forearm through it) */
const WAYR = (g) => (A) => A.pos('Spine1').add(dl(A, -(g.wx ?? 0.5), g.hook ? 0.3 : -0.1, A.belly + 0.12)); /* the right hand brings the item out of the sack round the front of the belly (never straight through it) */
const PAT2 = (g, t0, m = 1) => (A, t) => giftTo(g).add(V(0, (g.pat ?? 0.17) + 0.03 * abs(sin((t - t0) * 9)), 0)).add(dl(A, m * 0.12, 0, -FZ(g)));
const FLY_LAUGH = (tt) => max(pulse(tt, 147.6, 149.0, 0.3), pulse(tt, 150.2, 154.8, 0.5), pulse(tt, 167.8, 172.2, 0.5), pulse(tt, 173.4, 177.6, 0.5)); /* v6: the laughing bursts of the happy Santa (on the roof and in the sleigh) */
const WAVE_HI = (m, ph = 0) => (A, t) => A.headPoint().add(dl(A, m * (0.34 + 0.08 * sin(t * 6.2 + ph)), 0.1 + 0.03 * sin(t * 3.1), 0.14)); /* v6: a big friendly wave beside his head */
const LAP = (m) => (A) => A.pos('Hips').add(dl(A, m * 0.2, 0.12, 0.28)); /* a hand resting on his knee */
const SHOW = (m) => (A) => A.pos('Spine1').add(dl(A, m * 0.17, 0.1, A.belly + 0.2)); /* v7: an item held up in front of the chest, clear of the belly, so the lens (and a toddler) can see it */
const HANG_BODY = (m) => (A) => A.pos(m > 0 ? 'LeftArm' : 'RightArm').add(dl(A, -m * 0.03, -0.36, 0.12)); /* v6: the free hand hangs straight down at his side, away from the sack */
const SACK_TOP = () => SACK_AT.clone().add(V(-0.02, 0.58, 0)); /* v6: the hand that holds / sets down the sack grips its rim */
const SACK_HANDLE = () => SACK_PICK.clone().add(V(0.02, 0.6, 0));
// gift runs (v6): the sack is at his RIGHT on its box: the right hand comes down over the rim into the mouth (the wrist stays level with the rim, only the fingers dip in), lifts the item, the left hand joins, he looks at the tag, side-steps, bends, sets it down, pats it with the left hand
const giftKeysR = GIFTS.flatMap((g) => { const r = g.t0; return [
  [r - 0.1, SK_MOUTH(0.82), 0.4], [r + 0.3, SK_MOUTH(0.66), 0.45], [r + 0.8, SK_MOUTH(0.54), 0.3], [r + 1.15, SK_MOUTH(0.68), 0.3], [r + 1.45, WAYR(g), 0.35], [r + 1.8, HOLDC(g, -1), 0.4],
  [r + 2.65, HOLDP(g, -1), 0.45], [r + 3.15, HANG_SIDE(-1), 0.3]]; });
const giftKeysL = GIFTS.flatMap((g) => { const r = g.t0; return [
  ...(g.hook ? [[r + 1.4, HANG(1), 0.4], [r + 2.65, HANG(1), 0.45], [r + 3.5, HANG(1), 0.5]] : [[r + 1.8, HOLDC(g, 1), 0.45], [r + 2.65, HOLDP(g, 1), 0.45], [r + 3.2, PAT2(g, r + 3.2, 1), 0.2], [r + 3.55, HANG(1), 0.5]])]; });
const SANTA_L = hands([
  [0, null, 0.1],
  [7.5, () => SACK_PICK.clone().add(V(0.02, 0.56, 0)), 0.8],                                        /* sets the sack down beside the chair */
  [8.5, BELLY(1), 1.2],                                                                           /* v5: relaxed seat: the left hand rests on the belly, rising with the breath */
  [22.0, BELLYPAT(1), 0.4], [24.8, BELLY(1), 0.6],                                                 /* a belly wobble: she pats, he jiggles */
  [78.5, BS(1, 0.5, -0.25, 0.3), 0.8], [88.3, BELLY(1), 0.9],                                      /* offers his mitten to Posy, then back to the belly */
  [99.6, STRETCH(1), 0.9], [101.4, RUB(1), 0.5], [102.3, ARM_ON(1), 0.4], [104.2, null, 0.6],     /* the cuckoo: a big stretch, rubs his eyes, pushes up from the arm roll */
  [106.6, HUSH(1), 0.5], [109.9, null, 0.5],                                                      /* creeping: a finger to the lips (v6: the right hand carries the sack) */
  ...giftKeysL,
  [132.5, (A) => A.pos('Hips').add(dl(A, 0.3, 0.1, 0.12)), 0.4], [132.9, HANG(1), 0.5],                   /* v7: pulls Snowdrop's yarn ball from his left coat pocket */
  [133.6, SHOW(1), 0.6], [134.9, HANG(1), 0.6], [135.3, (A) => A.pos('LeftArm').add(dl(A, 0.3, -0.3, 0.22)), 0.5], /* v8b: the free left hand goes wide of the thigh while he kneels */                                                  /* v7: shows it for a beat while he walks */
  [136.2, (A) => V(...YARN.to).add(V(0, 0.13, 0)).add(dl(A, 0, 0, -0.06)), 0.5], [136.9, (A, t) => V(...YARN.to).add(V(0, 0.13 + 0.03 * abs(sin((t - 136.9) * 8)), 0)).add(dl(A, 0, 0, -0.06)), 0.2], [137.4, HANG(1), 0.5],  /* v7: sets it down by Snowdrop's corner of the basket and pats it */
  [146.8, WAVE_HI(1), 0.8], [148.3, HANG(1), 0.5],                                                  /* v6: rising out of the chimney he waves at the lens with his left hand (the right holds the sack) */
  [149.7, WAVE_HI(1), 0.5], [151.6, LAP(1), 0.6], [153.4, WAVE_HI(1), 0.5], [155.0, LAP(1), 0.6],  /* in the sleigh: waves back at the house */
  [167.6, WAVE_HI(1), 0.5], [169.6, LAP(1), 0.6], [171.4, WAVE_HI(1), 0.5], [173.6, LAP(1), 0.6], [175.2, WAVE_HI(1), 0.5], [177.0, LAP(1), 0.6],
]);
const SANTA_R = hands([
  [0, null, 0.1], [3.8, WAVE_S(-1), 0.6], [5.4, null, 0.8],                                   /* a friendly wave hello to the camera while he walks */
  [8.0, ARM_ON(-1), 1.4],                                                                         /* elbow on the arm roll */
  [14.9, HUSH(-1), 0.5], [16.6, ARM_ON(-1), 0.7],                                                  /* a silent hush to Pepper at "soul" */
  [17.6, BEARD(-1), 0.7], [20.0, ARM_ON(-1), 0.8], [26.0, BEARD(-1), 0.7], [28.0, ARM_ON(-1), 0.8],  /* strokes his beard while listening */
  [31.4, HUSH(-1), 0.6], [33.6, BELLY(-1), 0.8],                                                   /* finger to the lips: our secret; then folds his hands for the pretend nap */
  [78.5, BS(-1, 0.12, -0.25, 0.45), 0.9], [88.3, BELLY(-1), 0.9],
  [88.9, SWAVE(-1), 0.5], [90.8, BELLY(-1), 0.8],                                                  /* waves the children off to bed */
  [99.6, STRETCH(-1), 0.9], [101.4, RUB(-1), 0.5], [102.3, ARM_ON(-1), 0.4], [104.2, null, 0.6],
  [105.2, SACK_HANDLE, 0.4], [106.0, null, 0.5], [109.5, SACK_TOP, 1.1],                           /* v6: right hand picks up the sack, carries it, sets it on its box */
  ...giftKeysR,
  [132.2, (A) => A.pos('Hips').add(dl(A, -0.3, 0.1, 0.12)), 0.4], [132.5, HANG(-1), 0.5], [133.6, SHOW(-1), 0.6], [134.9, HANG(-1), 0.6], [136.1, HANG(-1), 0.4], [136.6, (A, t) => V(...BISC.to).add(V(0, 0.12 + 0.03 * abs(sin((t - 136.6) * 8)), 0)).add(dl(A, 0, 0, -0.06)), 0.2], [137.3, null, 0.5],
  [140.6, HANG_BODY(-1), 0.5], [141.55, SK_MOUTH(0.82), 0.3], [141.9, SACK_TOP, 0.3], [142.25, (A) => A.pos('Spine1').add(dl(A, -0.3, -0.3, 0.2)), 0.4], [142.9, HANG(-1), 0.5], /* v8b: the sack hand comes in front of his body before he stoops into the firebox (it went across the east post) */ /* takes the sack up again; (no goodbye wave inside the hearth: the hand would meet the hearth posts) */
  [149.7, LAP(-1), 0.5], [151.0, WAVE_HI(-1, 1.6), 0.5], [152.8, LAP(-1), 0.6], [154.0, WAVE_HI(-1, 1.6), 0.5], [155.4, LAP(-1), 0.6],
  [168.3, WAVE_HI(-1, 1.6), 0.5], [170.2, LAP(-1), 0.6], [172.2, WAVE_HI(-1, 1.6), 0.5], [174.3, LAP(-1), 0.6], [175.9, WAVE_HI(-1, 1.6), 0.5], [177.3, LAP(-1), 0.6],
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
  santa: [[0, null], [2.2, [2.3, 0.5, -1.2]], [3.0, 'cam'], [5.2, [-2.3, 0.6, -1.6]], [6.0, 'posy'], [7.0, [0.6, 0.5, -1.3]], [8.4, 'posy'], [14.8, [1.05, 0.2, -1.3]], [15.5, 'posy'], [19.4, 'cam'], [20.2, 'posy'], [27.2, 'posy'], [29.8, 'cam'], [33.8, null], [59.4, 'johnny'], [60.8, null], [63.2, 'susy'], [64.6, null], [66.2, 'nelly'], [67.6, null], [76.4, 'posy'], [88.4, [1.7, 0.3, -0.5]], [99.0, [2.3, 0.4, -0.3]], [102.0, null], [102.8, [1.0, 0.5, -0.4]], [105.0, SACK_PICK.toArray().map((v, i) => (i === 1 ? 0.4 : v))], [106.4, [1.2, 0.5, -1.0]], [109.6, [2.4, 1.0, -2.2]],
  ...GIFTS.flatMap((g) => [[g.t0 + 0.3, [SACK_AT.x, SACK_AT.y + 0.5, SACK_AT.z]], [g.t0 + 1.2, 'chest'], [g.t0 + 2.0, [g.to[0], g.to[1] + 0.1, g.to[2]]], [g.t0 + 3.4, [g.to[0], 1.0, -2.3]]]),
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

/** footfalls (copy of Nick12Kids stepFeet): each foot plants for `duty` of its two-step cycle and swings the rest; the stance foot stays where it landed */
function stepFeetS(walk, step, lateral, duty = 0.62) {
  const { w, s } = walk; const n = max(1, Math.round(w.len / step)); const Ls = w.len / n; const x = s / Ls; const out = {}; let u = 0;
  for (const [name, side, par] of [['Left', 1, 0], ['Right', -1, 1]]) {
    const q = (x - par) / 2; const m = Math.floor(q); const ph = q - m;
    const at = (k) => { const d = clamp((2 * k + par + duty) * Ls, 0, w.len); const th = Journey.tangent(w, d); return Journey.along(w, d).add(V(cos(th) * side * lateral, 0, -sin(th) * side * lateral)); };
    if (ph < duty) out[name] = { p: at(m), lift: 0 };
    else { const k = (ph - duty) / (1 - duty); out[name] = { p: at(m).lerp(at(m + 1), ease(k)), lift: sin(PI * k) }; u = max(u, k); }
  }
  out.phase = x * PI; out.swing = sin(x * PI); out.u = u; return out;
}

export class Nick12Stage {
  static async create() {
    const url = (n) => `/media/episode-52-cast-v6/${n}.glb`; /* v6 cute cast */
    // name, height, head ratio, body build
    const specs = [['santa', 1.62, 0.35, 1.75], ['posy', 0.86, 0.47, 1.12], ['susy', 1.0, 0.44, 1.05], ['nelly', 1.12, 0.42, 0.9], ['johnny', 1.24, 0.40, 0.92]]; /* v6 cute: head ratios up (santa .33>.35, posy .44>.47, susy .41>.44, nelly .39>.42, johnny .37>.40) */
    const people = await Promise.all(specs.map(async ([n, h, hr, build]) => {
      const g = await loadGLTF(url(n)); // v4 Santa: the ep45 (Up on the Housetop) Santa rebuilt rounder (head 0.33, hips 0.648, beard forward of the coat)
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
    const s = new Nick12Stage();
    s.set = buildNick12(); s.group = s.set.group; s.props = buildProps();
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
    /* v5: the children say their own wishes with the voice (Johnny line 16, Susy 17, Nelly 18-19) and join the last two lines softly: mouths follow the same loudness envelope, closed when it is silent */
    { const ln = (...ix) => ix.map((i) => DATA.lines[i]); const mk = (own, g) => { const a = mouthTrackVoice(ln(...own), DATA.env60, { gain: 0.85 }); const b = mouthTrackVoice(ln(22, 23), DATA.env60, { gain: 0.6 }); return (t) => a(t) || b(t); };
      s.mouthKid = { johnny: mk([16]), susy: mk([17]), nelly: mk([18, 19]) }; }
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
    /* v5: a normal walker. Step length follows the speed (about 1.75 steps/s), each foot is planted for 62% of its cycle (heel-toe, no slide), arms swing opposite to the legs (a quarter cycle was wrong in v4), pelvis and chest counter-rotate */
    const gaitS = (w) => { const sp = w.len / max(0.4, w.b - w.a); return { step: clamp(sp / 1.3, 0.2, Math.min(0.5, 0.8 * (A.hipY - A.ankle) / A.k)), duty: 0.62 }; }; /* v7: about 1.3 steps/s (v6 1.75), a step never longer than 0.8 leg lengths (no deep bobbing) */
    const gait = walk ? gaitS(walk.w) : null;
    const feet = walk ? stepFeetS({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, S.width, gait.duty) : null;
    let blend = null; /* the last / first footfall fades to or from the standing pose over 0.45 s */
    if (!walk) for (const w of J.walks) { if (w.len < 0.2) continue; const g = gaitS(w); if (t >= w.b && t < w.b + 0.45) blend = { f: stepFeetS({ w, s: w.len - 1e-3 }, g.step, S.width, g.duty), k: 1 - ease((t - w.b) / 0.45) }; else if (t < w.a && t >= w.a - 0.4) blend = { f: stepFeetS({ w, s: 0 }, g.step, S.width, g.duty), k: ease((t - (w.a - 0.4)) / 0.4) }; }
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / (gait.step * 0.8)) : 0;
    const phase = feet ? feet.phase : 0;
    const crouch = (o.crouch?.(t) || 0) * h; const kneel = o.kneel?.(t) || 0; const seat = o.seat?.(t) || 0;
    const lean = (o.lean?.(t) || 0) + S.lean + (walk ? 0.02 : 0);
    const shift = held(t, S.seed, 4.6) * 0.016 * (1 - (o.still?.(t) || 0));
    const bob = feet ? (sin(phase) ** 2 - 0.5) * S.bob * ease(moving) - S.bob * 0.4 : 0; /* v8: sin^2 (abs(sin) has a cusp at every foot change) */
    const sway = feet ? sin(phase) * S.sway * moving : shift * (1 - seat) * (1 - kneel);
    const breathe = sin(t * S.breath + S.seed) * (1 - (o.stillK ?? 0.6) * (o.still?.(t) || 0));
    let drop = crouch + kneel * A.hipY * 0.42 + seat * (A.hipY - (o.seatH ?? 0.47));
    if (feet) for (const side of ['Left', 'Right']) { const f = feet[side]; const hip = A.local((side === 'Left' ? 1 : -1) * A.hipX / k, A.hipY / k, 0); const d = hypot(f.p.x - hip.x, f.p.z - hip.z); const L = (A.hipY - A.ankle) * 0.995; const need = (A.hipY - A.ankle) - Math.sqrt(max(0.01, L * L - d * d)); drop = max(drop, need - bob); }
    A.shift('Hips', (sway) / k, (bob - drop) / k, (-kneel * 0.06) / k);
    A.turn('Hips', 0, feet ? -cos(phase) * S.hipYaw * moving : 0, feet ? sin(phase) * S.roll * moving : -shift * 1.2);
    A.turn('Spine', lean * 0.4, feet ? cos(phase) * S.hipYaw * 0.8 * moving : (o.twist?.(t) || 0) * 0.35, feet ? -sin(phase) * S.roll * 0.7 * moving : shift * 0.8);
    A.turn('Spine1', lean * 0.35 + breathe * 0.006, feet ? cos(phase) * S.chest * moving : (o.twist?.(t) || 0) * 0.35, 0);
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
        if (blend && blend.k > 0.001) { const f = blend.f[side]; const tp = f.p.clone(); tp.y += A.ankle + f.lift * S.clear; target.lerp(tp, blend.k); }
      }
      const x = o.foot?.(t, side, target); if (x) target = x;
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * 0.1, seat * 0.6, 1));
      A.level(`${side}Foot`, footPitch + (m < 0 ? kneel * 1.1 : 0));
      A.turn(`${side}Foot`, 0, toeOut, 0);
    }
    for (const [side, m, tr] of [['Left', 1, o.left], ['Right', -1, o.right]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI)) * S.swing * moving : 0;
      const sh = A.pos(`${side}Arm`);
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(h * S.out)).add(V(0, -A.arm * (0.95 - abs(swing) * 0.08), 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.06 + swing + seat * 0.35)));
      const target = tr(A, m < 0 ? t - 0.07 : t, relaxed);
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, o.pole?.(t, m, A) ?? A.dir(m * 0.8, -0.45, -0.6)); /* v6: o.pole lifts the elbow when the hand reaches down into the sack from above */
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
    const A = this.actors; const SL = sleighAt(t);
    const eS = (u) => ease(clamp(u));
    const sitU = (tt) => eS((tt - T_SIT[0]) / (T_SIT[1] - T_SIT[0]));
    const riseU = (tt) => eS((tt - T_RISE[0]) / (T_RISE[1] - T_RISE[0]));
    const santaRoot = (tt) => {
      if (tt < 2.3) { /* v5: down the flue inside the chimney breast, slowly (<= 0.8 m/s where he can be seen), a soft landing on the hearthstone (v7: 2.2 s, the walk out starts at 2.3) */
        const u = clamp(tt / 2.2); const y = lerp(1.75, 0.12, 0.5 * u * u * (3 - 2 * u) + 0.5 * (1 - (1 - u) * (1 - u)));
        return { p: V(2.3, y, -2.78), heading: 0 };
      }
      if (tt >= T_SIT[0] && tt < T_SIT[1] + 0.001) { const u = sitU(tt); return { p: SP.clone().lerp(CH, u), heading: CHAIR_YAW, walk: null }; }
      if (tt >= T_SIT[1] && tt < T_RISE[0]) return { p: CH.clone(), heading: CHAIR_YAW, walk: null };
      if (tt >= T_RISE[0] && tt < T_RISE[1] + 0.001) { const u = riseU(tt); return { p: CH.clone().lerp(SP, u), heading: CHAIR_YAW, walk: null }; }
      if (tt >= 143.6) return this.santaExit(tt, sleighAt(tt), cam);   /* v6: he walks into the hearth (142.3-143.6) facing the back wall, rises up the flue, comes out of the roof chimney and sits in the sleigh */
      return null;
    };
    // seated 0..1: hips drop from the standing height to 0.46 as the root moves back onto the cushion
    const seatK = (tt) => (tt < T_SIT[0] ? 0 : tt < T_SIT[1] ? sitU(tt) : tt < T_RISE[0] ? 1 : tt < T_RISE[1] ? 1 - riseU(tt) : 0);
    // the planted boots: from the end of the walk to the chair until the walk away, both feet stay on their marks 50 cm in front of the seat
    const planted = (tt) => ramp(tt, T_SIT[0] - 0.15, T_SIT[0] + 0.2) * (1 - ramp(tt, T_RISE[1] - 0.05, T_RISE[1] + 0.2));
    const foot = (tt, side, target) => { const w = planted(tt); if (w <= 0) { if (tt >= T_OUT && tt < T_SLEIGH) { const f = climbFeet(tt, EX_L0, EX_R0, EX_MOVES)[side].clone(); f.y += A.santa.ankle; return f; } return null; } const F = SEAT_FOOT(side === 'Left' ? 1 : -1); return target.clone().lerp(V(F.x, A.santa.ankle, F.z), w); };
    /* v5 performance, all pure functions of t. The v4 frozen doll is gone: he breathes, sways, listens, chuckles and winks the whole time.
       6-31 s: relaxed listening. 31-99 s DIRECTED: after the whisper he winks and puts a finger to his lips (our secret), folds his hands on his belly and PRETENDS TO NAP in the armchair
       (head tilted, eyes shut, soft snore, one eye peeks at each child's wish) while the children, busy with their own business, do not notice him; he wakes for Posy's mitten (78-88) and waves them off. */
    const wl = (tt) => whisperLean(tt) * ramp(tt, 9.6, 10.8);
    const napA = (tt) => max(pulse(tt, 37.2, 77.4, 1.0), pulse(tt, 91.0, 99.4, 1.2));          // eyes shut, pretending (or really) asleep
    const PEEKS = [47.5, 59.6, 63.4, 66.4, 69.9, 76.6]; const peek = (tt) => bumps(tt, PEEKS, 1.3);
    const CHUCKLES = [[16.8, 17.9], [21.0, 22.6], [56.8, 58.0], [80.2, 82.0]];
    const chuckle = (tt) => CHUCKLES.reduce((m, [x, y]) => max(m, pulse(tt, x, y, 0.2)), 0);
    const cr = [[0, 0], [2.1, 0], [2.45, 0.12], [2.75, 0.28], [3.6, 0.28], [4.3, 0]]; const le = [[0, 0], [2.0, 0], [2.5, 0.4], [2.75, 0.85], [3.6, 0.85], [4.3, 0]]; const tw = [[0, 0]];
    cr.push([7.4, 0], [7.9, 0.17], [8.3, 0.17], [8.7, 0]); le.push([7.4, 0], [7.9, 0.4], [8.3, 0.4], [8.7, 0]);   // sets the sack down beside the chair
    const sitLean = [[T_SIT[0], 0], [T_SIT[0] + 0.6, 0.3], [T_SIT[0] + 1.7, 0.2], [T_SIT[1], -0.05], [T_SIT[1] + 0.6, SEAT.back], [T_RISE[0] - 0.01, SEAT.back], [T_RISE[0] + 0.6, 0.25], [T_RISE[1], 0]];
    cr.push([103, 0], [104.9, 0], [105.35, 0.2], [105.8, 0.2], [106.2, 0]); le.push([103, 0], [104.9, 0], [105.35, 0.55], [105.8, 0.55], [106.2, 0]); // picks up the sack
    for (const g of GIFTS) {
      const r = g.t0; cr.push([r - 0.05, 0], [r + 0.5, 0.06], [r + 1.35, 0.06], [r + 1.85, 0]); le.push([r - 0.05, 0], [r + 0.5, 0.14], [r + 1.35, 0.14], [r + 1.85, 0]); tw.push([r - 0.05, 0], [r + 0.5, -0.45], [r + 1.3, -0.45], [r + 1.8, 0]);
      if (g.take) continue;
      if (g.hook) { cr.push([r + 2.7, 0], [r + 3.95, 0]); le.push([r + 2.2, 0], [r + 2.8, 0.28], [r + 3.4, 0.28], [r + 3.95, 0]); }
      else { cr.push([r + 2.65, 0.05], [r + 3.1, 0.2], [r + 3.3, 0.2], [r + 3.8, 0]); le.push([r + 2.65, 0.1], [r + 3.1, 0.42], [r + 3.3, 0.42], [r + 3.8, 0]); }
    }
    cr.push([135.6, 0], [136.1, 0.12], [137.1, 0.12], [137.5, 0]); le.push([135.6, 0], [136.1, 0.45], [137.1, 0.45], [137.5, 0]);  // biscuits for Pepper
    cr.push([142.3, 0], [142.7, 0.28], [143.6, 0.28], [145.0, 0.14], [145.7, 0]); le.push([142.3, 0], [142.7, 0.85], [143.6, 0.85], [145.0, 0.3], [145.7, 0]);  // back under the lintel into the flue
    const crouchS = track(cr); const leanS = track(le); const sitLeanS = track(sitLean); const twistS = track(tw);
    const creep = (tt) => max(pulse(tt, 106.2, 110.8, 0.4), pulse(tt, 137.5, 141.8, 0.4));   // tiptoe / hunched creeping: a lean and a slight knee bend
    const kneelS = track([[135.65, 0], [136.15, 1], [137.05, 1], [137.5, 0]]);
    const breath = (tt) => { const n = napA(tt); return lerp(0.022 * sin(tt * 1.45), 0.034 * sin(tt * 1.05), n); };            // visible chest breathing: awake 0.23 Hz, napping slower and deeper
    const settle = (tt) => (tt > T_SIT[1] ? 0.05 * Math.exp(-(tt - T_SIT[1]) * 4.5) * sin((tt - T_SIT[1]) * 10) : 0);           // a soft settle into the cushion
    const seated = (tt) => (tt > T_SIT[0] + 1.0 && tt < T_RISE[0] ? 1 : 0);
    const leanLive = (tt) => seated(tt) * (0.26 * wl(tt) + breath(tt) - 0.04 * pulse(tt, 100.0, 101.8, 0.4) + 0.02 * sin(tt * 0.5)) + settle(tt) + 0.3 * creep(tt) + (tt > T_RISE[1] ? 0.02 * sin(tt * 1.45) : 0);
    const tiltF = (tt) => (tt < 9 || tt > 99.6 ? undefined : (0.4 * wl(tt) - 0.3 * ramp(tt, 33.6, 37.2) * (1 - ramp(tt, 77, 78.4)) - 0.3 * ramp(tt, 91.0, 92.5) * (1 - ramp(tt, 99.0, 99.6)) + 0.05 * sin(tt * 0.7)));
    this.person(A.santa, SANTA, t, cam, {
      style: { reach: 0.76, width: 0.12, bob: 0.03, sway: 0.05, hipYaw: 0.08, roll: 0.06, chest: 0.06, swing: 0.15, out: 0.13, lean: 0.0, clear: 0.05, toeOut: 0.12, breath: 1.5, seed: 1 },
      root: santaRoot, kneel: kneelS, crouch: (tt) => crouchS(tt) + 0.05 * creep(tt), lean: (tt) => leanS(tt) + sitLeanS(tt) + leanLive(tt), seat: (tt) => (tt >= T_SLEIGH ? 1 : seatK(tt)), seatH: t >= T_SLEIGH ? 0.5 : SEAT.hipH, seatReach: (SEAT.footZ - SEAT.rootZ) / A.santa.hipY, still: () => 0, stillK: 0, footLift: true,
      foot, twist: (tt) => twistS(tt) * 1.0 + 0.05 * wl(tt) * sin(tt * 0.8), tilt: (tt) => (tt >= T_CUT ? 0.1 * sin(tt * 1.9) * (tt >= T_SLEIGH ? 1.3 : 0.7) : tiltF(tt)),
      left: SANTA_L, right: SANTA_R,
      pole: (tt, m, Q) => { const k = m < 0 ? max(...GIFTS.map((g) => pulse(tt, g.t0 + 0.1, g.t0 + 1.75, 0.3))) : 0; return k > 0.001 ? Q.dir(m * 0.8, -0.45, -0.6).lerp(Q.dir(m * 0.15, 0.95, -0.25), k).normalize() : null; },
      palm: (tt, side, m) => { const rest = max(0, min(1, seatK(tt))) * (1 - ramp(tt, 102.4, 102.8)); return rest > 0.01 ? V(-m * (1 - rest) * 1.0, -0.35 - 0.65 * rest, 0.3 * (1 - rest) + 0.1 * rest) : null; },
      yaw: (tt) => -0.22 * wl(tt),
      nod: (tt) => 0.05 * wl(tt) * sin(tt * 1.7) + (tt >= T_CUT ? 0.09 * sin(tt * 2.6) + 0.07 * FLY_LAUGH(tt) * sin(tt * 7) : 0),
      grip: (tt, side) => 0.3 + 0.4 * max(...GIFTS.map((g) => (g.hook && side === 'Left' ? 0 : pulse(tt, g.t0 + 1.0, g.t0 + (g.hook ? 3.0 : 3.15), 0.25)))),
      laugh: (tt) => chuckle(tt) * abs(sin(tt * 8)) * 0.6 + FLY_LAUGH(tt) * abs(sin(tt * 6.5)) * 0.7,
      gazeK: (tt) => 1 - 0.55 * napA(tt) * (1 - peek(tt)),
      gaze: (P, tt) => (tt >= T_CUT ? cam.clone() : this.lookTarget(P, tt, LOOK.santa, cam)),
    });
    A.santa.holder.visible = t >= 0.8 && (t < T_SLEIGH || SL.visible);   /* v6: he stays visible in the sleigh (149.6-156 and 167.4-177.5); inside the flue the plaster hides him */
    /* the face: smile always, brows that move, a wink at the camera (30.4), snore, peeks, startle at the cuckoo, yawn, eye rub */
    const wink = pulse(t, 30.3, 31.0, 0.18); const yawn = pulse(t, 100.5, 101.9, 0.4);
    const nap = napA(t); const closedAll = max(nap, 0.9 * pulse(t, 100.3, 102.3, 0.3));
    const joy = 0.2 + 0.4 * max(wink, chuckle(t), pulse(t, 3.2, 4.8, 0.4), pulse(t, 80.2, 85.5, 0.5), pulse(t, 88.8, 91.0, 0.4)) + 0.4 * pulse(t, 121.5, 124.5, 0.5) + 0.45 * pulse(t, 146.4, 180, 0.6);
    const face = calm(t, 1, { smile: 0.85, joy, squint: 0.25 * max(wink, pulse(t, 80.2, 85.5, 0.5)) + 0.4 * yawn, surprise: max(pulse(t, 5.2, 5.8, 0.2), pulse(t, 55.0, 55.6, 0.2), pulse(t, 71.0, 71.6, 0.2), pulse(t, 99.5, 100.2, 0.15), pulse(t, 102.5, 103.0, 0.15)), closed: closedAll, mouth: yawn > 0.01 ? { jawOpen: 0.85 * yawn, mouthFunnel: 0.2 * yawn } : (nap > 0.5 ? { jawOpen: nap * (0.04 + 0.1 * max(0, sin(t * 1.05 + 1))) } : null) });
    const pk = peek(t) * nap; const shut = face.eyeBlinkRight;
    face.eyeBlinkLeft = max(shut * (1 - 0.85 * pk), wink);                                              /* one eye peeks open / a wink */
    const brow = bumps(t, [12.0, 17.0, 21.5, 26.0, 8.9], 0.9) * (1 - nap);                          /* eyebrows lift while he listens */
    face.browInnerUp += 0.22 * brow; face.browOuterUpLeft += 0.2 * brow; face.browOuterUpRight += 0.08 * brow + 0.06 * hit(t, 14.2, 1.0);
    if (nap > 0.5) face.cheekPuff = 0.25 * max(0, sin(t * 1.05 + 1));                                   /* soft snore */
    { const fl = FLY_LAUGH(t); if (fl > 0.01) { face.jawOpen = max(face.jawOpen || 0, fl * (0.1 + 0.3 * abs(sin(t * 6.5)))); face.eyeSquintLeft += 0.2 * fl; face.eyeSquintRight += 0.2 * fl; } }
    A.santa.face(face);
  }

  /** v6 exit. 143.6-146.0 (hearth shot): in the firebox he faces the BACK wall, so his face never meets the front plaster, and rises up the flue behind the breast (feet <= 0.75 m/s while the boots can still be seen through the opening).
   *  146.0 (cut to the roof): he is already inside the hollow chimney stack (hidden by its walls), slowly rises (<= 0.9 m/s) until hat, head, shoulders, arms and sack appear above the open rim, waves, steps over the rim onto the snowy wall top and down onto block A.
   *  149.6 (cut to the sleigh shot): he sits in the sleigh, turned toward the camera. */
  santaExit(tt, S, cam) {
    if (tt >= T_SLEIGH) {
      const seat = sleighLocal(S, 0, 0.38, -0.76); const to = cam.clone().sub(seat); const hc = atan2(to.x, to.z);
      return { p: seat, heading: turnTo(S.heading, hc, 0.8), pitch: S.pitch, walk: null };
    }
    if (tt < T_CUT) {
      const u = clamp((tt - 144.0) / 2.0); const y = 0.12 + 1.1 * u ** 1.5;   /* <= 0.77 m/s while the boots are in the opening (y < 1.0) */
      return { p: V(2.5, y, -2.78), heading: PI, walk: null };
    }
    const u = clamp((tt - T_CUT) / (T_OUT - T_CUT)); const e0 = 0.2; const e = u < e0 ? u * u / (2 * e0 * (1 - e0)) : u > 1 - e0 ? 1 - (1 - u) ** 2 / (2 * e0 * (1 - e0)) : (u - e0 / 2) / (1 - e0);   /* 20% ease in / out, constant speed between: peak 0.71 m/s */ const hd = EX_H * (1 - ramp(tt, T_OUT, T_SLEIGH));
    if (tt < T_OUT) return { p: V(FLUE.x, lerp(4.15, WT - 0.1, e), FLUE.z), heading: EX_H, walk: null };
    return { p: climbRoot(tt, EX_L0, EX_R0, EX_MOVES), heading: hd, walk: null };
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
    const carried = () => palm(santa, t > 100 ? 'Right' : 'Left').add(V(0.02, -0.5, 0)); /* v6: from 105 s the sack hangs from his RIGHT hand */
    const SACK1 = SACK_PICK; const SACK2 = SACK_AT;
    if (t < 1.6) sk.visible = false;
    else if (t < 7.7) sk.position.copy(carried());
    else if (t < 8.4) sk.position.copy(carried()).lerp(SACK1, ramp(t, 7.7, 8.4));
    else if (t < 105.5) sk.position.copy(SACK1);
    else if (t < 106.2) sk.position.copy(SACK1).lerp(carried(), ramp(t, 105.5, 106.2));
    else if (t < 110.2) sk.position.copy(carried());
    else if (t < 110.8) sk.position.copy(carried()).lerp(SACK2, ramp(t, 110.2, 110.8));
    else if (t < 142.05) sk.position.copy(SACK2);
    else if (t < 142.55) sk.position.copy(SACK2).lerp(carried(), ramp(t, 142.05, 142.55));
    else sk.position.copy(carried());
    sk.position.y = max(0, t > 8.3 && t < 105.5 ? 0 : sk.position.y);
    if (t < 106.2 || t > 110.8) sk.position.y = max(0, sk.position.y);
    if (t >= T_SLEIGH) { sk.visible = S.visible; sk.position.copy(sleighLocal(S, 0.36, 0.38, -0.12)); sk.rotation.set(S.pitch, S.heading + 0.5, 0, 'YXZ'); } /* v6: the sack rides in the sleigh beside him */
    sk.updateMatrixWorld(true);
    // ---------- gifts: out of the sack mouth in his left hand, held in both hands at chest height, set down at their place and patted; in the morning into their owner's hands.
    // Rule: the item is glued to the palms every frame (carried at the middle of the two palms), never interpolated through the air.
    const palmMid = () => palm(santa, 'Left').lerp(palm(santa, 'Right'), 0.5);
    const owned = (Q, off) => (off ? mid(Q).add(off) : mid(Q));
    const dlS = (x, y, z) => santa.local(x, y, z).sub(santa.local(0, 0, 0));
    const sst = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
    const run = (g, item, o = {}) => {
      const r = g.t0; const to = giftTo(g); let p; const TR = r + (g.hook ? 3.0 : 3.15);
      item.visible = true;
      if (t < r + 0.95) { item.visible = false; return; }
      const held = g.hook ? palm(santa, 'Right').add(V(0, 0.015, 0)) : palm(santa, 'Right').add(dlS(GH(g), 0, FZ(g)));
      let rx = o.rx || 0;
      if (t < TR) p = held;                                                                                 // v8b: glued to the right palm (grips its right edge) all the way to the place
      else if (t < TR + 0.3) p = held.lerp(to, sst((t - TR) / 0.3));                                         // the hands open: it eases from the palm onto its place (never a snap)
      else if (t < (o.pick ?? 1e9)) p = to.clone();
      else if (t < (o.pick ?? 1e9) + 0.8) p = to.clone().lerp(owned(o.owner, o.off), ramp(t, o.pick, o.pick + 0.8));
      else p = owned(o.owner, o.off);
      if (g.rxC != null && t < (o.pick ?? 1e9)) rx = g.rxC + (g.rxP - g.rxC) * sst((t - (r + 2.1)) / (TR - r - 2.1));
      void palmMid;
      item.position.copy(p); item.rotation.set(rx, o.ry ?? 0.2, 0);
    };
    { const it = P.skates.group; run(GIFTS[0], it, { ry: 0.05, owner: A.johnny, pick: PICK_T.skates, off: V(0, 0.18, 0.05) }); it.rotation.set(0, 0.05, sin(t * 2.0) * 0.03 * pulse(t, 113.0, 118, 1)); }
    run(GIFTS[1], P.dolly.group, { rx: -1.25, ry: 0, owner: A.susy, pick: PICK_T.dolly });
    run(GIFTS[2], P.doll2.group, { rx: -1.25, ry: 0.3, owner: null, pick: 1e9 });
    { const g = P.book.group; const open = ramp(t, BOOK_OPEN[0], BOOK_OPEN[1]); run(GIFTS[3], g, { rx: -PI / 2, ry: 0, owner: A.nelly, pick: PICK_T.book }); P.book.open(open); if (t > PICK_T.book + 0.5) g.rotation.set(0, 0.1, 0); }
    { const g = P.teddy.group; run(GIFTS[4], g, { ry: 0.1, owner: A.posy, pick: PICK_T.teddy }); P.teddy.sitPose(); if (t > 168) P.teddy.wave(((t - 168) * 1.6) % 1); }
    // biscuits for Pepper: out of the sack in the left hand, carried at his side, put down by the basket at 136.2
    { const g = P.biscuits.group; g.scale.setScalar(1.8); if (t < 132.4) g.visible = false; else { g.visible = true; const to = V(...BISC.to); let p;
        if (t < 136.7) p = palm(santa, 'Right').add(V(0, 0.02, 0)); else p = to.clone().add(V(0, -0.018, 0)); /* v7: the pair lies on the floor (x1.8, stays there until the end) */
        g.position.copy(p); g.rotation.set(0, 0.2, 0); } }
    // v7: Snowdrop's yarn ball: out of his left coat pocket, shown, set down on the floor by her corner of the basket, there until the end (never hidden)
    { const g = P.catGift.group; if (t < 132.9) g.visible = false; else { g.visible = true; const to = V(...YARN.to); const k = t - YARN.t; const p = t < YARN.t ? palm(santa, 'Left').add(V(0, 0.045, 0)) : to.clone().add(V(0, k > 0 ? 0.01 * Math.exp(-k * 7) * abs(sin(k * 18)) : 0, 0)); g.position.copy(p); g.rotation.set(0, 0.4, 0); } }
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
    // soot footprints: one print per real footfall of Santa's two soot walks (v6: computed from the same plants that drive his legs, shown the moment each foot lands)
    set.hidePrints?.();
    if (set.skatePin) set.skatePin.visible = t >= 109.5;
    if (set.sackBox) set.sackBox.visible = t >= 109.5 && t < 146.0;   /* v6: the sack's box east of the hearth, there while he unpacks */
    { let n = 0; for (const q of santaPrints()) { if (t >= q.t) set.placePrint?.(n, q.x, q.z, q.yaw, q.y); n++; } }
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
    burst(100.2, [0.85, 1.35, -1.75], 4, 0.15, 1.0, 0.1, 0.3); burst(143.0, [2.3, 0.3, -2.5], 8, 0.5, 1.0, 0.2, 0.2); burst(146.1, [2.3, T + 1.35, -2.6], 8, 0.4, 1.0, 0.22, 0.5); burst(150.0, [-0.6, T + 0.1, -1.6], 10, 0.9, 1.0, 0.3);
    const inRoom = cam.x > -2.4 && cam.x < 8.4 && cam.z > -3 && cam.z < 3.15 && cam.y < 2.4;
    const dark = houseDark(t); /* v7: 0 lit .. 1 dark; Santa's pool light follows his holder */
    set.lights.fill.intensity = inRoom ? 0.35 * (1 - 0.4 * dark) : 0;
    if (inRoom) set.lights.fill.position.copy(cam).add(V(0, -0.25, 0));
    set.lights.hand.intensity = 0;
    set.lights.window.intensity = (t > 150 ? 0.5 : 0.25) * (cam.z > 3.2 ? 1 : 0);
    set.update(t, {
      bulbs: (t < 30 ? 0.85 : 0.7) * (1 - 0.4 * dark), dark, bedK: bedLamps(t), santaAt: A.santa.holder.position, eye: cam, puffs: puffs.slice(0, 48), shafts: 1,
      snow: t < 1 ? 0.45 : t < 150 ? 0.4 : t < 152 ? 0.2 : 0.3, aurora: t < 150 ? 0.08 : 0, tracks: 0, door: clamp(abs(doorAngle(t)) / 1.55), yard: 99,
    });
    void sv;
  }
}
