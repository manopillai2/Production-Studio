// Episode 55 "We Three Kings": the performance. Opt-in: shots with setting.kings1 (camera.kings = the shot's camera spec).
// One continuous stage, every pose a pure function of song time. Plan: projects/ep55-we-three-kings/PLAN-B-performance.md.
// person() / face helpers are copied from Nick6.js on purpose; no earlier stage is changed.
import * as THREE from 'three';
import { Person, Journey, clamp, ramp, lerp, track } from './Hill45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { environmentWhite } from './Bells6White.js';
import { mouthTrackVoice } from './Nick6Mouth.js';
import { palmLevel, armPole, armPush } from './Nick12Hands.js';
import { buildCine } from './Cine.js';
import { buildKings1 } from './Kings1Set.js';
import { Beast } from './Kings1Beast.js';
import { Beast as RealBeast, SoftBeast, ToonBeast } from './Kings2Beast.js';
import { expression } from './Kings3Face.js'; // opt-in: setting.kings1Cast === 'real'
import { V, rot, wrap, PEOPLE, ANIMALS, Route, AnimalRoute } from './Kings1Moves.js';
import DATA from './kings1-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
export const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
export const hits = (t, times, len = 0.3) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);
/** ramps up from a (over i seconds), starts to release at b (over o seconds) */
export const E = (t, a, b, i = 0.6, o = 0.6) => ramp(t, a, a + i) * (1 - ramp(t, b, b + o));
export const Es = (t, list) => list.reduce((s, [a, b, v = 1, i, o]) => s + v * E(t, a, b, i, o), 0);

// name: height, head ratio, body build (chars/make.py), walk style
// v8 people (setting kings1Kids 'cute'): the preview-1 face builder, heads a little smaller (chars/make_cute_v5.py); the baby too
const CUTE_HEAD = { tobi: 0.37, lila: 0.385, melchior: 0.27, caspar: 0.245, balthazar: 0.255, mary: 0.255, joseph: 0.245 };
export const SPECS = {
  melchior: [1.55, 0.30, 1.28, { reach: 0.74, width: 0.1, bob: 0.02, sway: 0.035, hipYaw: 0.06, roll: 0.055, chest: 0.04, swing: 0.16, out: 0.12, lean: 0.02, clear: 0.045, toeOut: 0.18, breath: 1.6, seed: 1.0 }],
  caspar: [1.68, 0.27, 0.84, { reach: 0.8, width: 0.08, bob: 0.028, sway: 0.022, hipYaw: 0.08, roll: 0.05, chest: 0.06, swing: 0.24, out: 0.09, lean: 0.015, clear: 0.05, toeOut: 0.1, breath: 2.0, seed: 4.1 }],
  balthazar: [1.62, 0.28, 1.14, { reach: 0.78, width: 0.095, bob: 0.022, sway: 0.028, hipYaw: 0.07, roll: 0.05, chest: 0.05, swing: 0.18, out: 0.11, lean: 0.0, clear: 0.045, toeOut: 0.12, breath: 1.7, seed: 2.6 }],
  tobi: [1.0, 0.43, 1.06, { reach: 0.86, width: 0.06, bob: 0.028, sway: 0.022, hipYaw: 0.09, roll: 0.05, chest: 0.06, swing: 0.24, out: 0.1, lean: 0.01, clear: 0.045, toeOut: 0.12, breath: 2.5, seed: 6.3 }],
  lila: [0.92, 0.45, 1.0, { reach: 0.86, width: 0.055, bob: 0.025, sway: 0.024, hipYaw: 0.085, roll: 0.05, chest: 0.05, swing: 0.2, out: 0.12, lean: 0.01, clear: 0.04, toeOut: 0.12, breath: 2.7, seed: 8.7 }],
  mary: [1.5, 0.28, 0.86, { reach: 0.7, width: 0.075, bob: 0.015, sway: 0.02, hipYaw: 0.05, roll: 0.035, chest: 0.03, swing: 0.14, out: 0.1, lean: 0.01, clear: 0.035, toeOut: 0.08, breath: 1.5, seed: 3.3 }],
  joseph: [1.64, 0.27, 1.04, { reach: 0.8, width: 0.09, bob: 0.025, sway: 0.025, hipYaw: 0.07, roll: 0.05, chest: 0.05, swing: 0.2, out: 0.1, lean: 0.02, clear: 0.05, toeOut: 0.12, breath: 1.8, seed: 5.2 }],
};
const NAMES = Object.keys(SPECS);
// opt-in realism cast (chars in storage/media/episode-55-cast-v2, built by projects/ep55-we-three-kings/v2/chars). Same names, stage
// heights and walk styles; the head is smaller and the legs longer, so a few reaches differ (REAL_* below, real mode only).
// extra crouch (share of height) and lean (rad) on top of the v1 windows where a hand has to reach a bench, a slot or the straw:
// [from, release, crouch, lean, in, out]
const PICKUP = [27.5, 28.55, 0.1, 0.12, 0.9, 0.9];
export const REAL_REACH = {
  melchior: [PICKUP, [75.4, 76.5, 0.11, 0.08, 0.7, 0.8]],
  caspar: [PICKUP, [111.9, 113.0, 0.09, 0.08, 0.9, 0.9]],
  balthazar: [PICKUP, [152.2, 153.5, 0.07, 0.08, 0.9, 0.9]],
  tobi: [[123.5, 124.4, 0.08, 0.1, 0.6, 0.7], [188.5, 189.3, 0.08, 0.1, 0.6, 0.6], [209.3, 210.1, 0.12, 0.15, 0.6, 0.6], [238.5, 239.3, 0.1, 0.1, 0.6, 0.6]],
  mary: [[157.2, 158.75, 0, 0.6, 0.9, 0.9]],
};
export const KINGS = ['melchior', 'caspar', 'balthazar'];

// ------------------------------------------------------------------ who sings (PLAN-B section 3); mouths only on heard words
const ALL = NAMES;
export const SINGERS = [
  [21.4, 40.6, KINGS], [41.4, 62.4, [...KINGS, 'tobi']], [62.7, 81.8, ['melchior']],
  [81.8, 96.2, [...KINGS, 'tobi', 'mary', 'joseph']], [96.2, 103.2, [...KINGS, 'tobi', 'mary', 'joseph', 'lila']],
  [106.2, 124.3, ['caspar']], [124.3, 146.0, ALL], [147.8, 166.5, ['balthazar']], [166.5, 187.6, ALL], [210.4, 237.2, ALL],
];
export const sings = (name, t) => SINGERS.some(([a, b, who]) => t >= a && t < b && who.includes(name));

// ------------------------------------------------------------------ hands: targets relative to the posed body (arm lengths), so no key asks too much
const FWD = [0, 0, 1]; const UP = [0, 1, 0];
const side = (A, m) => (m > 0 ? 'Left' : 'Right');
const chestAt = (A) => A.pos('LeftArm').add(A.pos('RightArm')).multiplyScalar(0.5);
const offset = (A, x, y, z) => A.dir(1, 0, 0).multiplyScalar(x).add(V(0, y, 0)).add(A.dir(0, 0, 1).multiplyScalar(z));
/** from the shoulder, in arm lengths: out to the hand's own side, up, forward */
const rel = (out, up, fwd, palm = null, grip) => (c) => ({ p: c.A.pos(`${side(c.A, c.m)}Arm`).add(offset(c.A, c.m * out * c.A.arm, up * c.A.arm, fwd * c.A.arm)), palm: typeof palm === 'function' ? palm(c) : palm, grip });
/** from the middle of the chest: half = metres to the hand's own side of centre, drop/fwd in arm lengths, never inside the belly */
const chest = (half, drop, fwd, palm = null, grip) => (c) => ({ p: chestAt(c.A).add(offset(c.A, c.m * half, drop * c.A.arm, max(fwd * c.A.arm, c.A.belly + 0.02))), palm: typeof palm === 'function' ? palm(c) : palm, grip });
const world = (fn, palm = null, grip) => (c) => ({ p: fn(c), palm, grip });
const inward = (c) => [-c.m, 0.1, 0.1];

// half = half width of the prop between the palms; dy = from the palms down to the prop's base
const GIFT = {
  gold: { who: 'melchior', half: 0.12, dy: 0.09, slot: [-39.15, 0.01, -3.0], rest: 76.4, down: 75.5 },
  frank: { who: 'caspar', half: 0.135, dy: 0.09, slot: [-38.8, 0.01, -3.0], rest: 113.0, down: 111.9 },
  myrrh: { who: 'balthazar', half: 0.092, dy: 0.12, slot: [-38.45, 0.01, -3.0], rest: 153.4, down: 152.4 },
};
const PICK = 28.55;
const hold = (g, drop = -0.55, fwd = 0.55) => chest(GIFT[g].half + 0.015, drop, fwd, inward, 0.25);
/** the same, but lower for the v8 drawn faces: their bigger heads would be hidden behind a gift held up to the chin */
const belowFace = (g, drop, fwd) => { const a = hold(g, drop, fwd); const b = hold(g, drop - 0.22, fwd); return (c) => (c.S.cute ? b : a)(c); };
const toBench = (g) => world((c) => c.S.home[g].p.clone().add(offset(c.A, c.m * (GIFT[g].half + 0.015), GIFT[g].dy + 0.01, 0)), null, 0.2);
const toSlot = (g) => world((c) => V(...GIFT[g].slot).add(offset(c.A, c.m * (GIFT[g].half + 0.015), GIFT[g].dy + 0.01, 0)), null, 0.25);
/** the free right hand over the middle of a held gift (lid, stopper) */
const lidAt = (up, drop = -0.3, fwd = 0.6) => chest(0.02, drop + up, fwd, [0.2, -1, 0], 0.45);

const HEART = chest(0.035, -0.12, 0.2, [0, 0.1, -1], 0.1);
const OPEN = rel(0.25, -0.45, 0.75, UP, 0.05);             // an open palm toward a gift
const RAISE = rel(0.25, -0.5, 0.65, UP, 0.05);             // "prayer and praising": palms up and forward
const starAdult = rel(0.35, 0.45, 0.4, (c) => [0.35 * sin(c.t * 15), 0, 1], 0.0);
const starKid = rel(0.35, 0.1, 0.45, (c) => [0.35 * sin((c.t + 0.12) * 15), 0, 1], 0.0);
const halAdult = rel(0.55, 0.55, 0.3, FWD, 0.02);
const halKid = rel(0.6, 0.08, 0.35, FWD, 0.02);
const waveUp = rel(0.82, 0.36, 0.3, FWD, 0.02); // out to the side, clear of the face in a side view
const wave = (c) => { const r = waveUp(c); r.p.add(offset(c.A, c.m * 0.22 * c.A.arm * sin(c.t * PI * 2.2), 0, 0)); return r; };
const belly = (c) => { const r = chest(0.06, -0.55, 0.3, [0, 0.2, -1], 0.1)(c); r.p.add(offset(c.A, 0, 0, 0.035 * max(0, sin(c.t * PI * 4.4)))); return r; };
const clapKid = (times) => (c) => { const k = hits(c.t + 0.17, times, 0.34); return chest(lerp(0.11, 0.028, k), -0.2, 0.55, inward, 0.02)(c); };
const point = (target) => (c) => { const sh = c.A.pos(`${side(c.A, c.m)}Arm`); const d = V(...target).sub(sh).normalize(); return { p: sh.addScaledVector(d, c.A.arm * 0.95), palm: [0, -1, 0], grip: 0.1 }; };

// the Star Gesture on every "star" of the three choruses (C1: the kings carry gifts, Tobi lifts the lantern)
export const STARS = { c1: [41.96, 45.24, 48.0], c2: [83.34, 86.1, 87.86], c3: [125.64, 128.52, 130.26] };
const HAL = [179.46, 181.58, 183.52];
const HAL2 = [222.04, 224.44, 226.34, 227.78, 231.44, 236.02];
const beat = (n) => 0.2682 + n * 0.418;
const beatsIn = (a, b, every) => { const out = []; for (let n = 0; beat(n) < b; n += every) if (beat(n) >= a) out.push(beat(n)); return out; };
const CLAPS_KID = [185.6, 186.28, ...beatsIn(228, 231.2, 2), ...beatsIn(233, 235.8, 2)];
const stars = (list, spec, lag = 0) => list.map((s) => [s - 0.34 + lag, s + 0.62 + lag, spec, 0.6, 0.55]);
const up = (list, spec, len = 1.2) => list.map((s) => [s - 0.3, s + len - 0.3, spec, 0.5, 0.6]);
const BOTH = (list) => [list, list];

// base: [[t, spec|null, blend seconds]] per side [left, right]; over: transient gestures [from, release, spec, in, out] laid on top
const LANTERN_LOW = rel(0.3, -0.62, 0.42, inward, 0.85);
const LANTERN_UP = rel(0.22, 0.2, 0.6, inward, 0.85);
const lanternSpot = (spot) => world(() => V(spot[0], 0.262, spot[1]), null, 0.8);
const LANTERN_SPOT = [-40.72, -2.18]; const LANTERN_SPOT2 = [-41.74, 1.02];
const kingBase = (g, extra = [], heart = []) => [...heart, [27.55, toBench(g), 0.9], [28.62, hold(g), 0.8], ...extra];
export const HANDS = {
  melchior: {
    base: BOTH(kingBase('gold', [[67.75, hold('gold', -0.3, 0.68), 0.7], [70.6, hold('gold', -0.42, 0.62), 0.5], [74.7, hold('gold', -0.55, 0.6), 0.6], [GIFT.gold.down - 0.1, toSlot('gold'), 0.75], [76.55, null, 0.8]])),
    over: [
      // left
      [[15.2, 16.0, rel(0.75, 0.35, 0.1, null, 0), 0.6, 0.6], ...up(HAL, halAdult), ...up(HAL2, halAdult), [172.5, 173.6, OPEN, 0.5, 0.6], [115.7, 121.2, RAISE, 1.2, 0.8], [215.04, 216.4, OPEN, 0.5, 0.6], [257.6, 271, rel(0.3, -0.55, 0.45, null, 0.7), 0.6, 0.6]],
      // right
      [[15.2, 16.0, rel(0.75, 0.35, 0.1, null, 0), 0.6, 0.6], [19.0, 20.0, belly, 0.35, 0.4], [22.82, 23.6, HEART, 0.55, 0.55], [70.6, 71.0, lidAt(0.0, -0.22), 0.25, 0.2], [70.9, 71.45, lidAt(0.3, -0.25, 0.72), 0.35, 0.45],
        [76.6, 77.3, OPEN, 0.45, 0.6], [80.7, 81.7, belly, 0.35, 0.45], ...stars(STARS.c2, starAdult), [115.7, 121.2, RAISE, 1.2, 0.8], ...up(HAL, halAdult), ...up(HAL2, halAdult), [206.0, 207.0, belly, 0.4, 0.4], [237.6, 239.2, HEART, 0.6, 0.6]],
    ],
  },
  caspar: {
    base: BOTH(kingBase('frank', [[105.7, belowFace('frank', 0.02, 0.8), 0.8], [107.3, belowFace('frank', -0.28, 0.75), 0.8], [GIFT.frank.down, toSlot('frank'), 0.95], [113.15, null, 0.8]])),
    over: [
      [...stars(STARS.c2, hold('frank', -0.42, 0.55)), [115.7, 121.2, RAISE, 1.2, 0.8], [174.4, 175.4, OPEN, 0.45, 0.6], ...up(HAL, halAdult), ...up(HAL2, halAdult), [217.04, 218.1, OPEN, 0.45, 0.6], [259.4, 271, rel(0.3, -0.55, 0.45, null, 0.7), 0.6, 0.6]],
      [[23.64, 24.4, HEART, 0.55, 0.55], ...stars(STARS.c2, hold('frank', -0.42, 0.55)), [108.0, 108.35, lidAt(0.05, -0.15, 0.7), 0.3, 0.15], [108.3, 108.9, lidAt(0.34, -0.15, 0.78), 0.35, 0.5],
        [113.15, 114.4, OPEN, 0.5, 0.6], [115.7, 121.2, RAISE, 1.2, 0.8], ...up(HAL, halAdult), ...up(HAL2, halAdult), [237.6, 239.2, HEART, 0.6, 0.6]],
    ],
  },
  balthazar: {
    base: BOTH(kingBase('myrrh', [[147.6, hold('myrrh', -0.05, 0.75), 0.9], [152.0, toSlot('myrrh'), 1.2], [153.55, null, 0.8]])),
    over: [
      [...stars(STARS.c2, hold('myrrh', -0.42, 0.55)), [115.7, 121.2, hold('myrrh', -0.42, 0.55), 1.2, 0.8], [175.6, 176.8, OPEN, 0.45, 0.6], ...up(HAL, halAdult), ...up(HAL2, halAdult), [218.26, 219.4, OPEN, 0.45, 0.6], [261.4, 271, rel(0.3, -0.55, 0.45, null, 0.7), 0.6, 0.6]],
      [[9.2, 10.6, HEART, 0.6, 0.6], [24.4, 25.2, HEART, 0.55, 0.55], ...stars(STARS.c2, hold('myrrh', -0.42, 0.55)), [150.3, 150.7, lidAt(0.2, -0.05, 0.75), 0.35, 0.15], [150.72, 151.5, lidAt(0.29, -0.05, 0.78), 0.3, 0.3], [151.45, 151.7, lidAt(0.2, -0.05, 0.75), 0.25, 0.3],
        [154.0, 155.4, HEART, 0.6, 0.8], ...up(HAL, halAdult), ...up(HAL2, halAdult), [237.6, 239.2, HEART, 0.6, 0.6]],
    ],
  },
  tobi: {
    base: [
      [[0, LANTERN_LOW, 0.1], [123.6, lanternSpot(LANTERN_SPOT), 0.75], [124.55, null, 0.7], [188.5, lanternSpot(LANTERN_SPOT), 0.8], [189.45, LANTERN_LOW, 0.7], [209.3, lanternSpot(LANTERN_SPOT2), 0.8], [210.35, null, 0.6], [238.5, lanternSpot(LANTERN_SPOT2), 0.8], [239.55, LANTERN_LOW, 0.7]],
      [[0, null, 0.1]],
    ],
    over: [
      [...stars(STARS.c1, LANTERN_UP), ...stars(STARS.c2, LANTERN_UP), [39.6, 40.9, LANTERN_UP, 0.6, 0.7], ...stars(STARS.c3.map((s) => s + 0.12), starKid), [140.5, 145.6, chest(0.03, -0.3, 0.45, inward, 0.1), 0.8, 0.8], [115.7, 121.2, RAISE, 1.2, 0.8],
        ...up(HAL, halKid), [185.3, 186.6, clapKid([185.6, 186.28]), 0.25, 0.3], [196.6, 203.6, rel(0.85, -0.15, 0.1, [0, -1, 0], 0.1), 0.9, 0.9], ...stars([220.0, 221.2], starKid), ...up(HAL2, halKid), [227.9, 230.9, clapKid(CLAPS_KID), 0.3, 0.3], [233.0, 235.6, clapKid(CLAPS_KID), 0.3, 0.3], [247.9, 250.1, LANTERN_UP, 0.6, 0.6], [255.9, 258.1, LANTERN_UP, 0.6, 0.6]],
      [[9.3, 10.2, point([-150, 45, -40]), 0.45, 0.5], [10.5, 11.4, rel(0.2, 0.1, 0.75, UP, 0.2), 0.35, 0.4], [14.5, 15.4, rel(0.2, 0.1, 0.75, UP, 0.2), 0.35, 0.4], [35.2, 36.0, rel(0.75, -0.3, 0.5, UP, 0.1), 0.35, 0.3], [36.1, 36.9, rel(0.3, 0.2, 0.75, UP, 0.1), 0.35, 0.4],
        [51.75, 53.4, point([-60, 2, 1]), 0.5, 0.6], [98.0, 100.2, rel(0.2, -0.45, 0.8, UP, 0.0), 0.5, 0.6], ...stars(STARS.c3.map((s) => s + 0.12), starKid), [140.5, 145.6, chest(0.03, -0.3, 0.45, inward, 0.1), 0.8, 0.8], [115.7, 121.2, RAISE, 1.2, 0.8],
        ...up(HAL, halKid), [185.3, 186.6, clapKid([185.6, 186.28]), 0.25, 0.3], [196.6, 203.6, rel(0.85, -0.15, 0.1, [0, -1, 0], 0.1), 0.9, 0.9], ...stars([220.0, 221.2], starKid), ...up(HAL2, halKid), [227.9, 230.9, clapKid(CLAPS_KID), 0.3, 0.3], [233.0, 235.6, clapKid(CLAPS_KID), 0.3, 0.3], [248.0, 250.0, wave, 0.5, 0.5], [256.0, 258.0, wave, 0.5, 0.5]],
    ],
  },
  lila: {
    base: BOTH([[0, chest(0.025, -0.45, 0.4, inward, 0.35), 0.1], [124.2, null, 0.8]]),
    over: ((() => {
      const peek = [[98.6, 99.2, chest(0.05, 0.42, 0.62, [0, 0, -1], 0.05), 0.5, 0.5], [104.0, 104.6, chest(0.05, 0.42, 0.62, [0, 0, -1], 0.05), 0.5, 0.5]];
      const both = [...peek, [115.7, 121.2, RAISE, 1.2, 0.8], ...stars(STARS.c3, starKid), [140.5, 145.6, chest(0.03, -0.3, 0.45, inward, 0.1), 0.8, 0.8], ...up(HAL, halKid), [185.3, 186.6, clapKid([185.6, 186.28]), 0.25, 0.3], [196.6, 203.6, rel(0.85, -0.15, 0.1, [0, -1, 0], 0.1), 0.9, 0.9], ...stars([220.0, 221.2], starKid), ...up(HAL2, halKid), [227.9, 230.9, clapKid(CLAPS_KID), 0.3, 0.3], [233.0, 235.6, clapKid(CLAPS_KID), 0.3, 0.3]];
      return [both, [...both, [250.0, 253.5, wave, 0.6, 0.6], [258.0, 262.0, wave, 0.6, 0.6]]];
    })()),
  },
  mary: {
    base: ((() => {
      // hands folded in the lap, then the baby: [left under the head, right under the body]
      const lap = chest(0.05, -0.75, 0.55, UP, 0.3);
      const inManger = (x) => world((c) => c.S.home.baby.p.clone().add(offset(c.A, x, 0.035, 0)), UP, 0.15);
      const cradle = (x, lift) => (c) => { const r = chest(abs(x), -0.55 + (c.A.real ? min(lift + 0.11, 0.13) : lift) / c.A.arm, 0.5, UP, 0.2)(c); r.p.add(offset(c.A, 0.012 * sin(c.t * PI * 0.5) * E(c.t, 161, 165.5, 1, 1), 0, 0)); return r; };
      const at = (x) => [[0, lap, 0.1], [157.55, inManger(x), 1.1], [158.75, cradle(x, 0), 1.0], [170.6, cradle(x, 0.22), 1.1], [176.0, cradle(x, 0), 1.6], [210.4, cradle(x, 0.15), 1.2], [215.0, cradle(x, 0), 1.2], [251.0, cradle(x, 0.11), 0.8], [252.4, cradle(x, 0), 0.9], [259.0, cradle(x, 0.11), 0.8], [260.4, cradle(x, 0), 0.9]];
      return [at(0.13), at(0.09)];
    })()),
    over: [[], [...stars(STARS.c2, starAdult)]],
  },
  joseph: {
    base: BOTH([[0, chest(0.03, -0.62, 0.45, inward, 0.45), 0.1]]),
    over: [
      [[115.7, 121.2, RAISE, 1.2, 0.8], ...up(HAL, halAdult), ...up(HAL2, halAdult)],
      [...stars(STARS.c2, starAdult), [115.7, 121.2, RAISE, 1.2, 0.8],
        [160.6, 167.0, (c) => { const M = c.S.actors.mary; const a = M.pos('LeftArm'); const b = M.pos('RightArm'); const h = c.A.pos('RightArm'); const s = a.distanceTo(h) < b.distanceTo(h) ? a : b; if (c.S.toon) s.add(s.clone().sub(M.pos('Neck')).setY(0).normalize().multiplyScalar(0.1)); // bigger head: rest further out
          return { p: s.add(V(0, 0.07, 0)), palm: [0, -1, 0], grip: 0.3 }; }, 0.75, 0.9],
        ...up(HAL, halAdult), ...up(HAL2, halAdult), [250.0, 253.5, wave, 0.6, 0.6], [258.0, 262.0, wave, 0.6, 0.6]],
    ],
  },
};
// ------------------------------------------------------------------ where everyone looks
const PLACE = { barley: [31.5, 0.4, 5], fountain: [42, 0.9, -2], west: [-20, 1.5, 2], manger: [-40, 0.65, -3.6], lilaDoor: [-48, 0.8, 1.5], east: [-12, 1.4, 1.2] };
const kingLook = (own, rest) => [[0, null], ...own, [33.2, 'barley'], [34.3, 'fountain'], [35.4, null], [39.6, 'star'], [41.4, null], [47.9, 'star'], [50.0, null], [60.9, 'star'], ...rest];
export const LOOK = {
  melchior: kingLook([[19, 'cam'], [28.0, 'gold'], [29.4, 'cam']], [[62.5, 'mary'], [66.6, 'cam'], [70.6, 'gold'], [72.2, 'cam'], [75.4, 'gold'], [77.2, 'manger'], [82, 'cam'], [93, 'lila'], [101, 'manger'], [106.2, 'caspar'], [122.1, 'star'], [124.2, 'tobi'], [146, 'balthazar'], [150, 'manger'], [168, 'mary'], [172.4, 'cam'], [177.4, 'star'], [179.4, 'cam'], [185.6, 'tobi'], [187.6, null], [206, 'cam'], [237.2, 'mary'], [240, null], [257.6, 'camelG'], [262, null]]),
  caspar: kingLook([[11.6, 'tobi'], [13, null], [28.0, 'frank'], [29.4, 'cam']], [[62.5, 'mary'], [66, 'melchior'], [77, 'manger'], [82, 'cam'], [93, 'lila'], [97.5, 'mary'], [99, 'manger'], [106.0, 'cam'], [108.2, 'frank'], [111.9, 'manger'], [115.7, 'cam'], [122.1, 'star'], [124.2, 'tobi'], [146, 'balthazar'], [150, 'manger'], [168, 'mary'], [174.4, 'cam'], [177.4, 'star'], [179.4, 'cam'], [187.6, null], [205, 'cam'], [237.2, 'mary'], [240, null], [259.4, 'camelT'], [264, null]]),
  balthazar: kingLook([[7.4, 'star'], [11, null], [28.0, 'myrrh'], [29.4, 'cam']], [[62.5, 'mary'], [66, 'melchior'], [77, 'manger'], [82, 'cam'], [93, 'lila'], [101, 'manger'], [106.2, 'caspar'], [122.1, 'star'], [124.2, 'tobi'], [135, 'cam'], [146, 'manger'], [150.3, 'myrrh'], [152, 'manger'], [168, 'mary'], [175.6, 'cam'], [177.4, 'star'], [179.4, 'cam'], [187.6, null], [207.4, 'cam'], [237.2, 'mary'], [240, null], [261.4, 'camelP'], [265, null]]),
  tobi: [[0, 'fountain'], [8.9, 'star'], [10.4, 'caspar'], [12.2, 'star'], [14.4, 'melchior'], [16, 'cam'], [21.4, 'melchior'], [23.7, 'caspar'], [24.4, 'balthazar'], [26, 'cam'], [33.2, 'barley'], [34.3, 'fountain'], [35.3, null], [39.6, 'star'], [41.4, 'cam'], [51.8, 'west'], [53.6, 'cam'], [57, null], [60.8, 'star'], [63.0, 'mary'], [67, 'melchior'], [70.9, 'gold'], [73, 'melchior'], [82, 'cam'], [88, null], [93, 'lila'], [101.9, 'manger'], [106.2, 'caspar'], [108.5, 'frank'], [111, 'caspar'], [115.7, 'cam'], [122.1, 'star'], [124.3, 'manger'], [130, 'cam'], [131.5, 'manger'], [137, 'cam'], [146.2, 'balthazar'], [150.9, 'myrrh'], [154.5, 'mary'], [168, 'mary'], [172.5, 'cam'], [177.4, 'star'], [179.4, 'cam'], [187.6, null], [197, 'lila'], [204, null], [209, 'cam'], [215, 'melchior'], [218.2, 'balthazar'], [220, 'star'], [222, 'cam'], [237.2, 'mary'], [240, null]],
  lila: [[0, null], [78, 'lamb'], [84, null], [90, 'tobi'], [96, 'manger'], [98, 'tobi'], [99.3, 'cam'], [101.9, 'manger'], [106.2, 'caspar'], [108.6, 'frank'], [111, 'manger'], [122.1, 'star'], [123.8, 'manger'], [127, 'cam'], [128.4, 'manger'], [137, 'tobi'], [140.4, 'manger'], [146.2, 'balthazar'], [151, 'myrrh'], [154.5, 'mary'], [172, 'mary'], [177.4, 'star'], [179.4, 'cam'], [187.6, null], [197, 'tobi'], [204, null], [209, 'cam'], [220, 'star'], [222, 'cam'], [240, 'melchior'], [250, 'tobi'], [262, 'melchior']],
  mary: [[0, 'baby'], [62.9, 'cam'], [63.6, 'melchior'], [65.4, 'baby'], [68, 'melchior'], [70.8, 'gold'], [73, 'baby'], [76.6, 'gold'], [78.6, 'melchior'], [81, 'baby'], [83.3, 'cam'], [85, 'baby'], [96.4, 'lila'], [99.4, 'baby'], [105.6, 'caspar'], [108.6, 'frank'], [110.4, 'caspar'], [112.9, 'frank'], [114.6, 'baby'], [119, 'cam'], [122.2, 'star'], [124.4, 'tobi'], [127.5, 'baby'], [129.5, 'lila'], [131.5, 'baby'], [147.9, 'balthazar'], [149.8, 'baby'], [150.9, 'myrrh'], [152, 'baby'], [153.6, 'myrrh'], [155, 'baby'], [170.6, 'baby'], [177.4, 'star'], [179.4, 'cam'], [184, 'baby'], [185.6, 'tobi'], [187.6, 'baby'], [210.4, 'cam'], [213, 'baby'], [220, 'cam'], [223, 'baby'], [226, 'cam'], [237.3, 'melchior'], [240, 'baby'], [250.4, 'melchior'], [253.6, 'baby'], [258.4, 'tobi'], [262, 'baby']],
  joseph: [[0, 'baby'], [63.4, 'melchior'], [65.6, 'mary'], [68.4, 'gold'], [72, 'mary'], [76.6, 'gold'], [79, 'baby'], [83, 'cam'], [88, 'baby'], [96.6, 'lila'], [99, 'baby'], [108.4, 'frank'], [111, 'baby'], [115.7, 'cam'], [122.1, 'star'], [124.6, 'tobi'], [128, 'baby'], [150.9, 'myrrh'], [153.6, 'myrrh'], [155, 'mary'], [161, 'baby'], [168, 'mary'], [177.4, 'star'], [179.4, 'cam'], [187.6, null], [208, 'cam'], [213, 'mary'], [220, 'cam'], [237.3, 'caspar'], [240, 'mary'], [247, 'melchior'], [262, 'mary']],
};
// the gift reactions: everyone in the stable turns to the gift (Mary first, Joseph 0.3 s later, then the children and kings)
export const REACT = [[70.8, 'gold', 72.6], [76.4, 'gold', 78.4], [108.4, 'frank', 110.6], [113.0, 'frank', 114.8], [150.8, 'myrrh', 152.2], [153.4, 'myrrh', 155.0]];
export const LAG = { mary: 0, joseph: 0.3, tobi: 0.5, lila: 0.6, melchior: 0.4, caspar: 0.55, balthazar: 0.65 };

// ------------------------------------------------------------------ faces
const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = Math.floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ramp(clamp((x - i) * period / 0.7), 0, 1)) * 2 - 1; };
const blinks = (t, seed) => { const i = Math.floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
/** calm, young faces: soft smile and cheeks, brows barely lifted, never stretched eyes */
function calm(t, seed, { smile = 0.6, joy = 0, surprise = 0, closed = 0, mouth = null, soft = false } = {}) {
  const shut = max(closed, blinks(t, seed) * (closed > 0.5 ? 0 : 1));
  const w = {
    eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: soft ? joy * 0.1 : 0.08 + joy * 0.28, eyeSquintRight: soft ? joy * 0.1 : 0.08 + joy * 0.28, cheekSquintLeft: 0.22 + joy * 0.25, cheekSquintRight: 0.22 + joy * 0.25,
    eyeWideLeft: surprise * 0.22 + (soft ? 0.2 : 0), eyeWideRight: surprise * 0.22 + (soft ? 0.2 : 0), browOuterUpLeft: 0.12 + surprise * 0.3, browOuterUpRight: 0.12 + surprise * 0.3, browInnerUp: 0.03 + surprise * 0.22,
  };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = min(1, smile + joy * 0.2 + (soft ? 0.1 : 0)) * (1 - talk * 0.55);
  w.mouthSmileLeft = sm; w.mouthSmileRight = sm;
  if (mouth) Object.assign(w, mouth);
  return w;
}
const SMILE = {
  melchior: track([[15, 0.3], [21, 0.55], [68, 0.75], [76, 0.65], [146, 0.6], [150, 0.35], [167, 0.4], [172, 0.8]]),
  caspar: track([[11, 0.6], [34, 0.7], [105, 0.65], [108.4, 0.4], [113, 0.6], [146, 0.6], [150, 0.35], [167, 0.45], [172, 0.85]]),
  balthazar: track([[5, 0.35], [9, 0.65], [146, 0.55], [150, 0.4], [167, 0.45], [172, 0.85]]),
  tobi: track([[0, 0.6], [146, 0.6], [150, 0.35], [167, 0.45], [172, 0.85]]),
  lila: track([[96, 0.25], [125, 0.3], [125.8, 0.85], [146, 0.6], [150, 0.4], [167, 0.45], [172, 0.85]]),
  mary: track([[0, 0.45], [62.8, 0.45], [63.6, 0.75], [146, 0.65], [158, 0.45], [167, 0.5], [171, 0.85]]),
  joseph: track([[0, 0.4], [63.6, 0.6], [146, 0.55], [158, 0.3], [167, 0.45], [172, 0.7], [206, 0.75]]),
};

// ------------------------------------------------------------------ body channels
export const KNEEL = { melchior: [[74.6, 80.0, 1, 1.0, 1.4]], caspar: [[105.4, 121.0, 1, 1.2, 1.2]], balthazar: [[146.4, 165.0, 1, 1.1, 1.5]], tobi: [[123.4, 170.6, 1, 1.0, 1.2]], lila: [[124.6, 170.6, 1, 1.2, 1.2]], joseph: [[157.6, 167.0, 1, 1.2, 1.3]] };
export const SEAT = (t) => (1 - E(t, 156.2, 160.1, 1.4, 1.1)) * (1 - ramp(t, 168.0, 169.5));
export const CROUCH = {
  melchior: [[27.5, 28.55, 0.13, 0.9, 0.9], [75.4, 76.5, 0.07, 0.7, 0.8]],
  caspar: [[27.5, 28.55, 0.15, 0.9, 0.9], [111.9, 113.0, 0.07, 0.7, 0.8]],
  balthazar: [[27.5, 28.55, 0.14, 0.9, 0.9], [152.2, 153.5, 0.07, 0.8, 0.9]],
  tobi: [[-2, 9.0, 0.22, 0.1, 1.2], [188.4, 189.2, 0.2, 0.6, 0.7], [209.2, 209.9, 0.2, 0.6, 0.6], [238.4, 239.2, 0.2, 0.6, 0.6], [17.0, 17.15, 0.04, 0.12, 0.2]],
};
export const LEAN = {
  melchior: [[27.5, 28.55, 0.55, 0.9, 1.0], [68.0, 69.8, 0.06, 0.6, 0.6], [75.4, 76.4, 1.05, 0.8, 0.8], [77.2, 79.4, 0.45, 0.7, 0.8], [237.4, 238.6, 0.5, 0.7, 0.8]],
  caspar: [[27.5, 28.55, 0.55, 0.9, 1.0], [106, 121, 0.04], [111.8, 113.0, 1.05, 0.9, 0.9], [237.4, 238.6, 0.5, 0.7, 0.8]],
  balthazar: [[27.5, 28.55, 0.5, 0.9, 1.0], [152.3, 153.4, 1.05, 1.0, 1.0], [237.4, 238.6, 0.5, 0.7, 0.8]],
  tobi: [[-2, 9.0, 0.25, 0.1, 1.2], [123.5, 124.4, 0.4, 0.6, 0.7], [188.5, 189.3, 0.35, 0.6, 0.6], [209.3, 210.1, 0.35, 0.6, 0.6], [238.5, 239.3, 0.35, 0.6, 0.6]],
  mary: [[157.0, 158.7, 0.55, 0.9, 1.0]],
  joseph: [[0, 62, 0.04], [160.8, 167.0, 0.12, 0.8, 0.8], [237.4, 238.6, 0.12, 0.6, 0.6]],
};
/** nods and bows of the head (+ down) */
export const NODS = { balthazar: [9.3, 154.3, 237.8], joseph: [63.6, 68.6, 96.8, 108.6, 151.0, 237.9, 250.9], mary: [96.6, 237.8, 251, 259], tobi: [172.6, 174.5, 175.68], melchior: [172.6], caspar: [174.5] };
export const HOP = { tobi: [17.0, 96.6, 185.7, 200.4], caspar: [11.4, 96.6, 179.46, 225.08] };
export const COUNT = { melchior: 22.86, caspar: 23.68, balthazar: 24.44 };

export class Kings1Stage {
  /** opts.real: the v2 realism cast, beasts and baby (shot setting kings1Cast: 'real'); default: exactly the v1 film */
  static async create({ real = false, soft = false, lively = false, toon = false, colour = false, cute = false } = {}) {
    const kid = (n) => cute && n in CUTE_HEAD;
    const url = (n) => kid(n) ? `/media/episode-55-cast-v5/${n}.glb` : `/media/episode-55-cast${toon ? '-v4' : soft ? '-v3' : real ? '-v2' : ''}/${n}.glb`; // soft (kings1Cast 'soft'): the younger, gentler faces
    const people = await Promise.all(NAMES.map(async (n) => {
      const g = await loadGLTF(url(n));
      const [h, own, build, style] = SPECS[n]; const hr = kid(n) ? CUTE_HEAD[n] : own;
      const a = new Person(clone(g.scene), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.style = style;
      // v2: head size and centre are measured on the model (glTF extras written by the builder)
      let meta = null; if (real) a.obj.traverse((o) => { if (o.userData?.headH) meta = o.userData; });
      if (meta) { a.headHalf = meta.headH * 0.53; a.belly = meta.torsoR + 0.012; a.real = true; }
      const R = a.restPos;
      a.ankle = R.LeftFoot.y; a.hipY = R.Hips.y; a.hipX = abs(R.LeftUpLeg.x); a.shoulderY = R.LeftArm.y; a.shoulderX = abs(R.LeftArm.x);
      a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand);
      a.thigh = R.LeftUpLeg.distanceTo(R.LeftLeg); a.shin = R.LeftLeg.distanceTo(R.LeftFoot);
      const rise = meta ? meta.headC : h * hr * 0.46;
      a.headPoint = function head() { const p = this.pos('Head'); p.y += rise; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.metalness = /brass|iron|gold|buckle|crownYellow|silver/i.test(m.name) ? 0.7 : /gem|turban|veil/i.test(m.name) ? m.metalness : 0; } });
      return a;
    }));
    const s = new this(); s.real = real; s.soft = soft; s.lively = lively; s.toon = toon; s.cute = cute; s.hands = HANDS;
    s.set = buildKings1(real ? { real, colour, babyHead: cute ? null : await loadGLTF('/media/episode-55-cast-v2/baby.glb') } : { colour }); s.group = s.set.group; s.ground = s.set.ground;
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    for (const a of people) s.group.add(a.holder);
    s.routes = Object.fromEntries(NAMES.map((n) => [n, new Route(PEOPLE[n])]));
    s.beasts = {};
    for (const [n, spec] of Object.entries(ANIMALS)) { const b = new (toon ? ToonBeast : soft ? SoftBeast : real ? RealBeast : Beast)(spec.kind, spec.variant); s.beasts[n] = { beast: b, route: new AnimalRoute(spec) }; s.group.add(b.group); }
    const P = s.set.props; s.home = {};
    for (const [n, p] of Object.entries(P)) s.home[n] = { p: p.group.position.clone(), q: p.group.quaternion.clone() };
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1.15 });
    // little effects of our own: glints on the gifts, motes in the star's beam, the star's last sparkle
    const fx = (spec, from = 0, to = 1e9) => { const c = buildCine(spec); s.group.add(c.group); return { c, from, to }; };
    s.set.update(39.76); const west = s.set.star.position.toArray(); // where the star stands on the oasis side
    const spark = (at, times) => fx({ type: 'sparkles', at, times, radius: 0.24, n: 22, size: 0.035, color: '#fff6d8', color2: '#dfeaff' });
    s.fx = [
      fx({ type: 'sparkles', at: west, radius: 1.2, n: 18, size: 0.22, rate: 0.35, color: '#fff8e8' }, 6.4, 8.6),
      fx({ type: 'sparkles', at: west, times: [39.76], radius: 1.4, n: 22, size: 0.25, color: '#fff8e8' }, 39.5, 41.4),
      spark([-38.0, 1.0, -1.45], [70.82]), spark([-39.15, 0.22, -3.0], [76.4, 172.6]), spark([-38.8, 0.24, -3.0], [113.0, 174.5]), spark([-38.45, 0.3, -3.0], [153.4, 175.68]),
      fx({ type: 'motes', at: [-40, 1.6, -3.8], box: [0.7, 2.6, 0.7], n: 60, size: 0.02, color: '#FFF6EA', opacity: 0.5 }, 62.8, 166.5),
      fx({ type: 'sparkles', at: [-40, 16, -4], radius: 1.6, n: 18, size: 0.25, rate: 0.35, color: '#fff8e8' }, 263, 1e9),
    ];
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  /** where a person stands at time t (for camera follow) */
  rootAt(name, t) { return this.routes[name].state(t).p; }

  camera(cam, shot, u, D) {
    const c = shot.camera?.kings || shot.camera?.toy || { from: [-40, 2, 7], look: [-40, 1, -3] }; const t = (shot.start_override || 0) + u;
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.7 + clamp(u / D) * 0.3;
    const at = (a, b) => V(...a).lerp(V(...(b || a)), k);
    let from; let look;
    if (c.follow && this.routes[c.follow]) { // the whole displacement of the actor since the shot began, on eye and look point
      const t0 = shot.start_override || 0; const d = this.rootAt(c.follow, t).clone().sub(this.rootAt(c.follow, t0));
      from = V(...c.from).add(d); look = V(...c.look).add(d);
    } else { from = at(c.from, c.to); look = at(c.look, c.look2); }
    if (c.rel) { from.y += this.ground(from.x, from.z); look.y += this.ground(look.x, look.z); }
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  point(v, t, cam, A) {
    if (v == null) return A.local(0, A.headPoint().y - A.holder.position.y, 3);
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (PLACE[v]) return V(...PLACE[v]);
    if (v === 'star') return this.set.star.position.clone();
    if (v === 'camelG' || v === 'camelT' || v === 'camelP' || v === 'lamb') return this.beasts[v].beast.group.position.clone().add(V(0, v === 'lamb' ? 0.35 : 1.6, 0));
    if (this.set.props[v]) return this.set.props[v].group.position.clone().add(V(0, 0.1, 0));
    return this.actors[v].headPoint();
  }

  /** cross-faded as yaw (from the body's heading) and pitch: a quaternion fade between "up behind" and "ahead" spins about an unstable axis */
  lookTarget(A, t, cam) {
    const keys = LOOK[A.name]; const from = A.headPoint(); const heading = A.holder.rotation.y;
    const dir = (v) => {
      const d = this.point(v, t, cam, A).clone().sub(from); const y = wrap(atan2(d.x, d.z) - heading);
      return [y * (1 - clamp((abs(y) - 1.8) / 1.0)), atan2(d.y, hypot(d.x, d.z))]; // behind: eyes ahead, keeping the lift
    };
    const blend = (p, q, w) => [lerp(p[0], q[0], w), lerp(p[1], q[1], w)];
    let i = 0; while (i + 1 < keys.length && t > keys[i + 1][0]) i++;
    // cross-fade through the last few keys, so a key that lands before the previous turn has finished never jumps
    const j0 = max(0, i - 3); let a = dir(keys[j0][1]); let starry = keys[j0][1] === 'star' ? 1 : 0;
    for (let j = j0 + 1; j <= i; j++) { const w = ramp(t, keys[j][0], keys[j][0] + 1.1); a = blend(a, dir(keys[j][1]), w); starry = lerp(starry, keys[j][1] === 'star' ? 1 : 0, w); }
    for (const [at, what, to] of REACT) { if (t < 62) break; const w = E(t, at + LAG[A.name], to + LAG[A.name], 0.8, 1.0); if (w > 0) a = blend(a, dir(what), w); }
    // singers give their face to the lens on their lines
    const sing = SINGERS.reduce((m, [p, q, who]) => (who.includes(A.name) ? max(m, E(t, p - 0.3, q - 0.6, 0.8, 0.8)) : m), 0);
    // (eased out while the eyes are on the star)
    if (sing > 0) a = blend(a, dir('cam'), 0.3 * sing * (1 - starry));
    const yaw = heading + a[0];
    return from.add(V(sin(yaw) * cos(a[1]), sin(a[1]), cos(yaw) * cos(a[1])).multiplyScalar(3));
  }

  /** hand target of one side at time t: the held base keys, then the transient gestures over them */
  hand(A, i, t, relaxed) {
    const m = i ? -1 : 1; const H = HANDS[A.name]; const c = { A, S: this, t, m };
    const rest = { p: relaxed, palm: null, grip: 0.28 };
    const at = (spec) => { if (!spec) return rest; const r = spec(c); return { p: r.p, palm: r.palm, grip: r.grip ?? 0.28 }; };
    const mixTo = (a, b, w, arc = true) => {
      if (w >= 1) return b; if (w <= 0) return a;
      const p = a.p.clone().lerp(b.p, w); if (arc) { const lift = sin(PI * w) * min(0.05, a.p.distanceTo(b.p) * 0.18); p.y += lift * 0.6; p.addScaledVector(A.dir(0, 0, 1), lift); }
      const palm = (x) => V(...(x.palm || [-m, -0.35, 0.3]));
      return { p, palm: palm(a).lerp(palm(b), w).toArray(), grip: lerp(a.grip, b.grip, w) };
    };
    const keys = H.base[i]; let k = -1; while (k + 1 < keys.length && t >= keys[k + 1][0]) k++;
    let cur = rest;
    if (k >= 0) { const [s, spec, dur = 0.6] = keys[k]; const w = ramp(t, s, s + dur); cur = w >= 1 ? at(spec) : mixTo(at(k > 0 ? keys[k - 1][1] : null), at(spec), w); }
    for (const [a, b, spec, din, dout] of H.over[i]) { const w = E(t, a, b, din, dout); if (w > 0.001) cur = mixTo(cur, at(spec), w); }
    return cur;
  }

  /** one person at time t */
  person(A, t, cam) {
    const n = A.name; const route = this.routes[n]; const state = route.state(t); const S = A.style; const G = this.ground;
    const h = A.height; const R = A.restPos;
    let heading = route.heading(t);
    const walk = state.walk; const w = walk?.w;
    const bw = w ? ramp(t, w.a, w.a + 0.35) * (1 - ramp(t, w.b - 0.35, w.b)) : 0;
    const root = state.p;
    const hop = (HOP[n] || []).reduce((m, c) => max(m, hit(t, c, 0.5)), 0) * 0.035;
    root.y = G(root.x, root.z) + hop;
    A.place(root, heading, 0, 1);
    A.holder.updateMatrixWorld(true);
    S.step = A.hipY * (S.reach || 0.8);
    const feet = walk ? Journey.feet(walk, S.step, S.width) : null;
    const moving = walk ? clamp(min(walk.s, w.len - walk.s) / (S.step * 0.8)) : 0;
    const phase = feet ? feet.phase : 0;
    const kneel = min(1, Es(t, KNEEL[n] || [])); const seat = n === 'mary' ? SEAT(t) : 0;
    let crouch = Es(t, CROUCH[n] || []) * h; let lean = Es(t, LEAN[n] || []) + S.lean + 0.02 * bw;
    if (A.real) for (const [a, b, dc, dl, i, o] of REAL_REACH[n] || []) { const k = E(t, a, b, i, o); crouch += k * dc * h; lean += k * dl; }
    const hush = E(t, 146, 167, 2, 2);
    const still = max(0.6 * hush, n === 'caspar' ? E(t, 108.6, 111.6, 0.4, 0.6) : 0);
    const shift = held(t, S.seed, 4.6) * 0.012 * (1 - still);
    const bob = feet ? ((abs(cos(phase)) - 0.5) * S.bob * moving - S.bob * 0.4) * bw : 0;
    const sway = feet ? sin(phase) * S.sway * moving * bw : shift * (1 - seat) * (1 - kneel);
    const breathe = sin(t * S.breath + S.seed) * (1 - 0.5 * still);
    let drop = crouch * (1 - 0.4 * kneel) + kneel * max(0, A.hipY - A.thigh - (A.real ? (A.name === 'tobi' || A.name === 'lila' ? 0.065 : 0.07) : 0.045) * h) + seat * max(0, A.hipY - 0.28);
    const footTarget = (sgn, sname) => {
      const stance = A.local(sgn * (A.hipX + 0.015), 0, 0); stance.y = G(stance.x, stance.z) + A.ankle + hop;
      if (!feet) return { p: stance, pitch: 0 };
      const f = feet[sname]; const p = f.p.clone(); p.y = G(p.x, p.z) + A.ankle + f.lift * S.clear;
      const ahead = (p.x - root.x) * sin(heading) + (p.z - root.z) * cos(heading);
      const pitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : ahead < -S.step * 0.2 ? 0.25 * moving : 0;
      // starting and stopping: a foot that has to move to or from its footfall steps there (lifted), it never skates
      const settle = sin(PI * bw) * clamp(Math.hypot(p.x - stance.x, p.z - stance.z) / 0.08) * S.clear * 0.9;
      const at = stance.lerp(p, bw); at.y += settle;
      return { p: at, pitch: pitch * bw };
    };
    const legs = [['Left', 1, footTarget(1, 'Left')], ['Right', -1, footTarget(-1, 'Right')]];
    if (feet) for (const [sname, sgn, f] of legs) {
      const hip = A.local(sgn * A.hipX, A.hipY, 0); const d = hypot(f.p.x - hip.x, f.p.z - hip.z); const L = (A.hipY - A.ankle) * 0.995;
      drop = max(drop, (A.hipY - A.ankle) - Math.sqrt(max(0.01, L * L - d * d)) - bob);
    }
    // counting the kings: each leans in on his word, feet planted
    const count = COUNT[n] ? E(t, COUNT[n] - 0.15, COUNT[n] + 0.7, 0.45, 0.5) : 0;
    A.shift('Hips', sway, bob - drop - count * 0.012, -kneel * 0.04 - seat * 0.02 + count * 0.07);
    A.turn('Hips', 0, feet ? sin(phase) * S.hipYaw * moving * bw : 0, feet ? cos(phase) * S.roll * moving * bw : -shift * 1.2);
    A.turn('Spine', lean * 0.4, feet ? -sin(phase) * S.hipYaw * 0.8 * moving * bw : 0, feet ? -cos(phase) * S.roll * 0.7 * moving * bw : shift * 0.8 + this.sway(n, t));
    A.turn('Spine1', lean * 0.35 + breathe * 0.006, feet ? -sin(phase) * S.chest * moving * bw : 0, 0);
    A.turn('Spine2', lean * 0.25 + breathe * 0.008, 0, 0);
    for (const [sname, sgn, f] of legs) {
      const target = f.p;
      if (kneel > 0) { // one knee: the left foot planted in front, the right knee on the ground with the foot behind
        const to = sgn > 0 ? A.local(A.hipX + 0.01, 0, A.thigh * 0.92) : A.local(-A.hipX - 0.01, 0, -A.shin * 0.92);
        to.y = G(to.x, to.z) + (sgn > 0 ? A.ankle : A.ankle + 0.035 * h);
        target.lerp(to, kneel); if (sgn > 0) target.y += sin(PI * kneel) * 0.05;
      }
      if (seat > 0) { const to = A.local(sgn * (A.hipX + 0.02), 0, A.thigh * 0.92); to.y = G(to.x, to.z) + A.ankle; target.lerp(to, seat); }
      A.ik(`${sname}UpLeg`, `${sname}Leg`, `${sname}Foot`, target, A.dir(sgn * 0.1, seat * 0.6, 1));
      A.level(`${sname}Foot`, f.pitch + (sgn < 0 ? kneel * 1.05 : 0));
      A.turn(`${sname}Foot`, 0, sgn * S.toeOut, 0);
    }
    A.gaze(this.lookTarget(A, t, cam), 0.9);
    const bowHead = 0.25 * E(t, 161.1, 167.6, 1.2, 1.2) + hits(t, NODS[n] || [], 0.8) * 0.17 - (KINGS.includes(n) ? 0.2 * hits(t, STARS.c1, 1.4) : 0);
    const yawBack = n === 'tobi' ? -1.9 * (E(t, 248.0, 249.8, 0.8, 0.8) + E(t, 256.0, 257.8, 0.8, 0.8)) : 0;
    const calmK = 1 - 0.7 * still;
    A.turn('Head', held(t, S.seed + 3, 2.9) * 0.025 * calmK + bowHead, held(t, S.seed + 7, 2.3) * 0.04 * calmK + yawBack * 0.7, held(t, S.seed + 11, 3.7) * 0.05 * calmK + (n === 'mary' ? 0.1 * E(t, 158.6, 186, 1.2, 1.2) : 0));
    if (yawBack) A.turn('Spine2', 0, yawBack * 0.3, 0);
    for (const [i, sname, sgn] of [[0, 'Left', 1], [1, 'Right', -1]]) {
      const swing = feet ? -sin(phase + (sgn > 0 ? 0 : PI)) * S.swing * moving * bw : 0;
      const sh = A.pos(`${sname}Arm`);
      const relaxed = sh.clone().add(A.dir(sgn, 0, 0).multiplyScalar(h * S.out)).add(V(0, -A.arm * (0.95 - abs(swing) * 0.08), 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.06 + swing + seat * 0.35 + kneel * 0.2)));
      const spec = this.hand(A, i, i ? t - 0.07 : t, relaxed);
      const target = spec.p.clone();
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      A.ik(`${sname}Arm`, `${sname}ForeArm`, `${sname}Hand`, target, armPole(A, sgn, sh, target));
      const free = spec.p === relaxed;
      if (free) { const push = armPush(A, sname); if (push) { target.add(push); A.ik(`${sname}Arm`, `${sname}ForeArm`, `${sname}Hand`, target, armPole(A, sgn, sh, target)); } }
      palmLevel(A, sname, sgn, spec.palm ? V(...spec.palm) : null);
      A.grip(sname, spec.grip);
    }
  }

  /** standing sways on the slow pulse while the others sing */
  sway(n, t) {
    const adult = n !== 'tobi' && n !== 'lila';
    const k = E(t, 127.0, 140.0, 1, 1) * (adult ? 1 : 0) + E(t, 210.4, 236.0, 1, 1);
    return k * 0.035 * sin((t - 0.2682) * PI / (adult ? 1.672 : 0.836));
  }

  face(n, A, t) {
    const mouth = sings(n, t) ? this.mouth(t) : null;
    const closed = max(0.88 * E(t, 161.2, 167.6, 0.8, 0.9), n === 'melchior' ? 0.45 * E(t, 14.6, 17.6, 0.1, 1.4) : 0, n === 'mary' ? 0.35 * E(t, 159, 166.6, 1, 1) : 0);
    const joyAll = Es(t, [[179.4, 186.5, 0.7], [224.8, 237.0, 0.7]]);
    const joy = joyAll + (n === 'tobi' ? Es(t, [[16.8, 18, 0.8], [96.4, 100, 0.6], [186, 205, 0.6]]) : n === 'lila' ? Es(t, [[125.6, 135, 0.7], [196, 205, 0.8]]) : n === 'caspar' ? Es(t, [[11.2, 13, 0.6], [96.4, 98, 0.6]]) : n === 'melchior' ? Es(t, [[19, 20.6, 0.6], [80.8, 82, 0.5], [185.6, 188, 0.8]]) : 0);
    const surprise = n === 'tobi' ? Es(t, [[9.0, 10.0, 1, 0.2, 0.5], [60.9, 62.6, 0.8, 0.5, 0.5]]) : n === 'balthazar' ? Es(t, [[7.6, 9.6, 0.6]]) : n === 'lila' ? Es(t, [[96, 98, 0.5]]) : 0;
    // lively (setting.kings1Face): expressions that follow the song, in Kings3Face.js
    if (this.lively) { A.face(expression(n, t, SPECS[n][3].seed, { mouth, closed, cute: this.cute && n in CUTE_HEAD })); return; }
    const w = calm(t, SPECS[n][3].seed, { smile: SMILE[n](t), mouth, joy: min(1, joy), surprise: min(1, surprise), closed, soft: this.soft });
    if (n === 'tobi' && !mouth) w.jawOpen = 0.12 * E(t, 61.0, 62.5, 0.3, 0.3) + 0.14 * E(t, 9.0, 9.7, 0.2, 0.4);
    A.face(w);
  }

  pose(t, camera) {
    const A = this.actors; const cam = camera.position.clone();
    this.set.update(t);
    this.poseBeastsFirst(t);
    // Mary is posed before Joseph (his hand rests on her shoulder); the props follow the finished hands
    for (const n of NAMES) { this.person(A[n], t, cam); this.face(n, A[n], t); }
    A.lila.holder.visible = t >= 76.0;
    this.group.updateMatrixWorld(true);
    this.poseProps(t);
    this.poseBeasts(t, cam);
    for (const f of this.fx) { const on = t >= f.from && t < f.to; f.c.group.visible = on; if (on) f.c.pose(t); }
  }

  /** the animals' places first, so that people can look at them this frame */
  poseBeastsFirst(t) {
    for (const { beast, route } of Object.values(this.beasts)) { const s = route.at(t); beast.group.position.set(s.pos.x, this.ground(s.pos.x, s.pos.z), s.pos.z); }
  }

  poseBeasts(t, cam) {
    const G = this.ground; const A = this.actors;
    const yawTo = (s, p) => clamp(wrap(atan2(p.x - s.pos.x, p.z - s.pos.z) - s.heading), -0.9, 0.9);
    const palm = (Q, sname) => Q.pos(`${sname}Hand`).lerp(Q.pos(`${sname}HandIndex1`), 0.9);
    const KING = { camelG: ['melchior', 257.6], camelT: ['caspar', 259.4], camelP: ['balthazar', 261.4] };
    for (const [n, { beast, route }] of Object.entries(this.beasts)) {
      const s = route.at(t);
      const pos = V(s.pos.x, G(s.pos.x, s.pos.z), s.pos.z);
      let headYaw = 0; let headDip = 0; let rope;
      if (n === 'donkey') { // a slow head turn to each new guest
        headYaw = [[63.0, 66.5, [-37.7, -1.6]], [96.0, 99.0, [-41.6, -1.2]], [99.0, 103.5, [-37.0, -1.4]]].reduce((v, [a, b, p]) => v + yawTo(s, V(p[0], 0, p[1])) * E(t, a, b, 1.4, 1.4), 0);
      } else if (n === 'lamb') {
        headDip = 0.8 * Es(t, [[99, 104, 1, 0.8, 0.8], [112, 118, 1, 0.8, 0.8], [160, 180, 1, 1, 1]]);
        pos.y += 0.03 * abs(sin((t - 196) * PI * 1.2)) * E(t, 196.4, 203.6, 0.5, 0.5);
      } else {
        const [king, took] = KING[n];
        const near = A[king].holder.position;
        headYaw = yawTo(s, near) * (E(t, 27, 34, 1.5, 1.5) + E(t, took - 1.5, took + 2.5, 1.5, 1.5));
        if (n === 'camelT') { headYaw += yawTo(s, cam) * (E(t, 64.8, 66.4, 1.0, 1.0) + E(t, 204.4, 207.2, 1.0, 1.0)); headDip += 0.55 * E(t, 130, 138, 1.6, 1.6); }
        if (n === 'camelG') headDip += 0.6 * E(t, 202, 208, 1.6, 1.6) - 0.08;
        if (n === 'camelP') headDip += 0.25 * E(t, 112, 196, 3, 3);
        if (t >= took) rope = palm(A[king], 'Left').lerp(V(s.pos.x, pos.y + 0.6, s.pos.z), 1 - ramp(t, took, took + 0.8));
      }
      beast.pose({ pos, heading: s.heading, walk: s.walk, walkK: s.walkK, t, headYaw, headDip, path: s.path || undefined, ground: G, rope });
      beast.group.visible = n === 'lamb' ? t >= 76.0 : true;
    }
  }

  poseProps(t) {
    const P = this.set.props; const A = this.actors; const H = this.home;
    const palm = (Q, sname) => Q.pos(`${sname}Hand`).lerp(Q.pos(`${sname}HandIndex1`), 0.9);
    const qy = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
    const heading = (n) => this.routes[n].heading(t);
    for (const [g, G] of Object.entries(GIFT)) {
      const Q = A[G.who]; const p = P[g].group; const w = ramp(t, PICK - 0.05, PICK + 0.35); const down = ramp(t, G.rest - 0.35, G.rest);
      const inHand = palm(Q, 'Left').sub(offset(Q, G.half + 0.015, 0, 0)); inHand.y -= G.dy;
      p.position.copy(H[g].p).lerp(inHand, w).lerp(V(...G.slot), down);
      // carried with the hinge to one side, so the open lid swings away from the face and the lens sees inside
      const face = g === 'myrrh' ? qy(heading(G.who)) : qy(heading(G.who) + PI / 2);
      p.quaternion.copy(H[g].q).slerp(face, w);
      if (down > 0) p.quaternion.slerp(qy(g === 'myrrh' ? 0 : rot(230) + PI / 2), down);
    }
    P.gold.open(ramp(t, 70.85, 71.45));
    P.gold.glow(E(t, 68, 81, 1, 2) * 0.6 + hit(t, 70.82, 1.2) * 0.6 + hit(t, 172.6, 1.2) + 0.3 * E(t, 172, 190));
    P.frank.open(ramp(t, 108.36, 108.95));
    P.frank.glow(E(t, 106, 116, 1, 2) * 0.6 + hit(t, 174.5, 1.2) + 0.3 * E(t, 174, 190));
    P.frank.smoke(t, E(t, 109.0, 122, 3, 4) * 1.0 + 0.5 * E(t, 122, 143.5, 4, 2.5) + 0.7 * E(t, 174.5, 184, 1.5, 3));
    P.myrrh.open(E(t, 150.76, 151.55, 0.4, 0.35) * 0.75);
    P.myrrh.glow(E(t, 147.9, 156, 1, 2) * 0.55 + hit(t, 175.68, 1.2) + 0.3 * E(t, 175.5, 190));
    // Tobi's lantern hangs by its ring from his left hand, except while it rests on the straw
    {
      const L = P.lantern.group; const T = A.tobi;
      const hand = palm(T, 'Left'); hand.y = max(this.ground(hand.x, hand.z), hand.y - 0.255);
      const s1 = V(LANTERN_SPOT[0], 0.008, LANTERN_SPOT[1]); const s2 = V(LANTERN_SPOT2[0], 0.008, LANTERN_SPOT2[1]);
      const rest1 = E(t, 124.25, 189.25, 0.2, 0.25); const rest2 = E(t, 210.0, 239.25, 0.2, 0.25);
      L.position.copy(hand).lerp(s1, rest1).lerp(s2, rest2);
      L.quaternion.copy(qy(heading('tobi') * (1 - rest1) * (1 - rest2)));
      P.lantern.glow(1 - 0.6 * ramp(t, 170, 200));
    }
    // the baby: in the manger until Mary lifts him; then in her two hands, head to her left, face tipped outward
    {
      const b = P.baby.group; const M = A.mary; const w = ramp(t, 158.55, this.real ? 159.15 : 158.95);
      const mid = palm(M, 'Left').lerp(palm(M, 'Right'), 0.5); mid.y -= 0.012;
      const yaw = heading('mary');
      const q = qy(yaw + PI).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.9))
        .premultiply(new THREE.Quaternion().setFromAxisAngle(V(sin(yaw), 0, cos(yaw)), -0.14 - 0.07 * sin(t * PI * 0.5) * E(t, 161, 165.5, 1, 1)));
      b.position.copy(H.baby.p).lerp(mid, w);
      b.quaternion.copy(H.baby.q).slerp(q, w);
    }
  }
}
