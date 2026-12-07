// "Ring Your Little Bells" Version 3 (episode 41): "The Bells That Wake the Lights", refined from Version 2. One continuous performance on one
// winter street (Bells2Set.js): the friends hear the bells, take them from the stand, cross the bridge, pass the star
// arch and light the great tree. Opt-in: only shots with setting.bells5 use this file (Version 1 keeps Bells.js).
// Everything is a pure function of song time (preview = export). Timing: bells-data.json (measured on the untouched song).
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { mouthShape } from './FaceRig.js';
import { Performer, V, Q, clamp01, ease, ramp, chain, keyAt, mixN, mixA } from './Bells5Performer.js';
import { village, handbell, halo, shade, scarf, beanie, santaHat, environmentFor, BELLS, L as SET, STARS_AT } from './Bells5Set.js';
import { SHOP } from './Bells5Shop.js';
import DATA from './bells-data.json';
import { Kitten } from './Glow7Pet.js';

const { PI, sin, cos, min, max, abs, exp, atan2, hypot } = Math;
/** Who sings the single lead voice on screen. null = the lead stays off screen (fallback if the voice sounds adult). */
export const LEAD = 'girl';
const NAMES = ['leo', 'girl', 'boy'];
const CAST = {
  leo: { asset: 'Little Leo', height: 0.99, bell: 'high', seed: 2.9, react: 0.15, hook: -6.75, scarf: '#E0394E', speed: 1.0 },
  girl: { asset: 'Glow Girl', height: 1.02, bell: 'mid', seed: 1.3, react: 0.25, hook: -7.3, scarf: '#3A7BD5', speed: 1.0 },
  boy: { asset: 'Glow Boy', height: 0.96, bell: 'low', seed: 4.4, react: 0.5, hook: -7.85, scarf: '#3E9B5A', speed: 0.9, hat: true },
};
// V4 (6 Dec 2026): the Toymaker (an existing studio character in a Santa hat and a red scarf) gives the three gifts in the toy shop
const TOY = { asset: 'Glow Daddy', height: 1.62, seed: 7.7, scarf: '#C8203A' };
const BENCH = SHOP.bench; const BOXP = SHOP.box;
// each gift box slides from the Toymaker's side of the bench to its friend's side; the friend's free hand lifts the lid off and sets it on the bench
const SLIDE = { leo: [8.9, 9.4], girl: [10.7, 11.1], boy: [12.8, 13.2] }; const LIDT = { leo: [11.45, 12.1], girl: [11.95, 12.6], boy: [14.4, 15.05] };
const BX = [-8.38, -8.19];
export const boxPos = (n, t) => { const s = SLIDE[n]; return V(BX[0] + (BX[1] - BX[0]) * ease((t - s[0]) / (s[1] - s[0])), BENCH.top + 0.012, BOXP[n].z); };
export const lidPos = (n, t) => { const b = boxPos(n, t); const [a, c] = LIDT[n]; const m = (a + c) / 2; const closed = V(b.x, b.y + BOXP[n].h, b.z); const lifted = V(b.x + 0.1, b.y + BOXP[n].h + 0.16, b.z); const rest = V(BX[1], b.y, b.z + BOXP[n].w / 2 + 0.14); return closed.lerp(lifted, ease((t - a) / (m - a))).lerp(rest, ease((t - m) / (c - m))); };
const bellInBox = (n, t) => { const b = boxPos(n, t); return V(b.x, b.y + BOXP[n].h + 0.006 + BELLS[CAST[n].bell].h, b.z); };
const hookPoint = (n, t) => bellInBox(n, t);

// ---------- words ----------
const word = (li, re, fb) => { const w = DATA.lines[li].words.find(([s]) => re.test(s)); return w ? w[1] : fb ?? DATA.lines[li].start; };
const DING = (li) => word(li, /^ding/i); const LING = (li) => word(li, /ling|dong/i);

// ---------- strikes: every visible ring lands on a heard bell tone or a sung bell word ----------
const STR = { leo: [], girl: [], boy: [] };
const S = (who, t, a = 0.8) => { for (const w of who === 'all' ? NAMES : [].concat(who)) STR[w].push([t, a]); };
{ // instrumental and intro tones from the measured pitch bands: high → Leo, middle → Girl, low → Boy
  const map = { girl: 'leo', leo: 'girl', boy: 'boy' }; const W = [[16.8, 21.5], [27.9, 29.3], [57.9, 67.85], [103.3, 123.1], [134.3, 140]];
  for (const [v1, v2] of Object.entries(map)) for (const [t, a] of DATA.strikes[v1]) if (W.some(([x, y]) => t >= x && t < y)) S(v2, t, t < 6.4 ? a : t > 57.9 && t < 65.5 ? 0.5 : 0.7);
}
// chorus 1: the lead sings alone; the bells are picked up and tried for the first time
S('leo', DING(4), 0.55); S('leo', LING(4), 0.45); S('girl', LING(4) + 0.02, 0.5); S('boy', word(5, /bell/), 0.4); S('boy', word(5, /along/), 0.3);
// chorus 2: taking turns by pitch
S('leo', DING(8)); S('girl', LING(8)); S('boy', DING(9)); S('all', LING(9)); S('boy', DING(11)); S(['leo', 'girl'], LING(11)); S('boy', DING(12)); S('all', LING(12)); S('all', word(13, /ring/), 0.5); S('all', word(13, /bell/), 0.55);
// chorus 3: the first lamp, then down the lane
S('all', DING(16)); S('all', LING(16)); S('all', DING(17)); S('all', LING(17), 0.9); S('leo', DING(19)); S('all', LING(19)); S('leo', DING(20)); S('all', LING(20), 0.9); S('all', word(21, /bell/), 0.35);
// chorus 4: the parade, then each colour wakes on the tree
S('all', DING(24), 0.5); S('all', LING(24), 0.5); S('all', DING(25), 0.5); S('all', LING(25), 0.5); S('leo', DING(27), 0.9); S('girl', LING(27), 0.9); S('boy', DING(28), 0.9); S('all', LING(28), 0.7); S('all', word(29, /bell/), 0.35);
// chorus 5: the circle of friends; Leo and Boy answer each other
S('all', DING(32), 0.7); S('all', LING(32), 0.7); S('all', DING(33), 0.7); S('all', LING(33), 0.7); S('leo', DING(35)); S('boy', LING(35)); S('leo', DING(36)); S('boy', LING(36)); S('all', word(37, /ring/), 0.5); S('all', word(37, /bell/), 0.55);
// final chorus: the fullest rings
S('all', DING(38), 0.95); S('all', LING(38), 0.95); S('all', DING(39), 0.95); S('all', LING(39), 0.95); S('all', DING(41), 0.85); S('all', LING(41), 0.85); S('all', DING(42), 0.85); S('all', LING(42), 0.85); S('all', 133.85, 0.95);
// verses
S('girl', word(6, /bright/), 0.4); S('girl', 24.96, 0.3);
export const T = { high: word(14, /high/), low: word(14, /low/), left: word(22, /left/), right: word(22, /right/), softly: word(30, /softly/), smile: word(30, /smile/) };
S('all', T.high, 0.75); S('all', T.low, 0.75); S('all', T.left, 0.65); S('all', T.right, 0.65);
S('boy', 85.5, 0.25); S('leo', 85.9, 0.25); S('girl', 86.2, 0.25); S('all', T.softly, 0.25);
// individual performances (rework, 2 Dec 2026): pitch bands cannot say which friend a heard tone belongs to, so in each friend's solo
// window the friend on screen rings on EVERY heard bell onset of the window (rhythm-based), and the two listeners stay still.
export const SOLOS = [['boy', 107.0, 112.0], ['leo', 112.0, 116.0], ['girl', 116.0, 120.0]];
{
  const heard = Object.values(DATA.strikes).flat().map(([t]) => t).sort((a, b) => a - b);
  for (const [who, a, b] of SOLOS) {
    for (const n of NAMES) STR[n] = STR[n].filter(([t]) => t < a || t >= b);
    heard.filter((t) => t >= a && t < b).forEach((t, i, all) => STR[who].push([t, 0.55 + 0.25 * ((i * 7) % 3) / 2]));
  }
}
for (const w of NAMES) STR[w].sort((a, b) => a[0] - b[0]);
export const STRIKES = STR;

// ---------- light events: each light wakes just after the strike that caused it ----------
const after = (who, t0) => (STR[who].find(([t]) => t >= t0 - 0.02)?.[0] ?? t0) + 0.08;
export const EV = {
  lamp1: LING(17) + 0.1, lamp2: LING(20) + 0.1, arch: T.right + 0.3,
  red: after('leo', DING(27)), blue: after('girl', LING(27)), green: after('boy', DING(28)),
  ribbon: [[107.2, 111.8], [112.0, 115.9], [116.4, 120.0]], star: after('boy', 121.3),
};
// V4: intro tones ring the three iron-bracket bells on the shop sign; each toy in the shop wakes just after the ring that caused it
export const SIGN = [[], [], []];
for (const [v, k] of [['girl', 0], ['leo', 1], ['boy', 2]]) for (const [tt, a] of DATA.strikes[v]) if (tt < 6.4) SIGN[k].push([tt, a]);
Object.assign(EV, { train: DING(8) + 0.12, carousel: LING(8) + 0.12, horse: DING(9) + 0.12, fairy: LING(9) + 0.12,
  lt: [DING(24) + 0.1, LING(24) + 0.1, DING(25) + 0.1, LING(25) + 0.1] });

// ---------- where everyone walks (x east, z south; ry = facing, 0 = toward the opening camera / south) ----------
const E_ = PI / 2, N_ = PI, W_ = -PI / 2;
const START = { leo: [-7.0, -4.7], girl: [-7.9, -4.6], boy: [-6.3, -4.4] };
export const GIFT = { boy: [-7.97, -8.3], girl: [-7.97, -7.68], leo: [-7.97, -7.05] }; // facing west to the bench
const CORNER = { boy: [-7.5, -8.35], girl: [-7.35, -7.7], leo: [-7.5, -7.05] }; // the toy corner, facing east
const DOORM = { leo: [-7.2, -6.4], girl: [-7.55, -6.4], boy: [-7.8, -6.4] };
const PORCH = { boy: [-8.2, -5.2], girl: [-7.5, -5.05], leo: [-6.8, -5.2] };
export const MOVES = {
  leo: { at: START.leo, ry: 0.3, moves: [
    { t0: 2.7, t1: 3.0, to: START.leo, ry: N_ }, { t0: 3.0, t1: 6.6, to: DOORM.leo, ry: N_ }, { t0: 6.7, t1: 8.7, to: GIFT.leo, ry: W_ },
    { t0: 16.8, t1: 19.0, to: CORNER.leo, ry: E_ }, { t0: 32.1, t1: 33.5, to: DOORM.leo, ry: 0 }, { t0: 33.55, t1: 36.2, to: PORCH.leo, ry: 0 },
    { t0: 50.15, t1: 54.1, to: [-5.55, -3.6], ry: E_ }, { t0: 54.15, t1: 54.75, to: [-5.55, -3.6], ry: 0.9 },
    { t0: 55.4, t1: 61.4, to: [-2.6, -3.3], ry: E_ }, { t0: 61.4, t1: 63.6, to: [-1.5, -4.1], ry: E_ },
    { t0: 73.3, t1: 80.1, to: [0.7, -4.05], ry: E_ }, { t0: 80.1, t1: 80.5, to: [0.7, -4.05], ry: 2.3 },
    { t0: 83.25, t1: 85.3, to: [1.1, -4.1], ry: -0.6 },
    { t0: 90.75, t1: 93.2, to: [0.9, -3.85], ry: 0.7 }, { t0: 100.6, t1: 101.4, to: [0.9, -3.85], ry: 0.2 },
    { t0: 103.3, t1: 105.9, to: [0.75, -3.4], ry: 0.15 },
  ] },
  girl: { at: START.girl, ry: -0.4, moves: [
    { t0: 3.1, t1: 3.6, to: START.girl, ry: N_ }, { t0: 3.6, t1: 6.9, to: DOORM.girl, ry: N_ }, { t0: 7.0, t1: 10.0, to: GIFT.girl, ry: W_ },
    { t0: 16.8, t1: 19.0, to: CORNER.girl, ry: E_ }, { t0: 32.6, t1: 35.4, to: DOORM.girl, ry: 0 }, { t0: 35.45, t1: 38.2, to: PORCH.girl, ry: 0 },
    { t0: 50.2, t1: 54.6, to: [-6.15, -3.3], ry: E_ }, { t0: 54.7, t1: 55.3, to: [-6.15, -3.3], ry: 0.7 },
    { t0: 55.4, t1: 61.8, to: [-3.1, -3.3], ry: E_ }, { t0: 62.0, t1: 64.6, to: [-1.8, -3.3], ry: E_ },
    { t0: 73.3, t1: 80.2, to: [0.9, -3.3], ry: E_ }, { t0: 80.2, t1: 80.6, to: [0.9, -3.3], ry: 2.6 },
    { t0: 83.25, t1: 85.3, to: [1.6, -3.4], ry: -0.4 },
    { t0: 90.75, t1: 93.2, to: [1.6, -4.1], ry: 0.15 }, { t0: 100.2, t1: 102.8, to: [1.6, -4.1], ry: 0.02 },
    { t0: 103.3, t1: 105.9, to: [1.6, -3.2], ry: 0 },
  ] },
  boy: { at: START.boy, ry: -0.3, moves: [
    { t0: 3.9, t1: 4.3, to: START.boy, ry: N_ }, { t0: 4.3, t1: 9.0, to: DOORM.boy, ry: N_ }, { t0: 9.1, t1: 12.7, to: GIFT.boy, ry: W_ },
    { t0: 16.8, t1: 19.0, to: CORNER.boy, ry: E_ }, { t0: 32.9, t1: 36.9, to: DOORM.boy, ry: 0 }, { t0: 36.95, t1: 39.5, to: PORCH.boy, ry: 0 },
    { t0: 50.3, t1: 54.7, to: [-6.8, -3.5], ry: E_ }, { t0: 54.8, t1: 55.4, to: [-6.8, -3.5], ry: 0.6 },
    { t0: 56.0, t1: 61.6, to: [-3.75, -3.3], ry: E_ }, { t0: 61.65, t1: 62.1, to: [-3.75, -3.3], ry: E_ + 0.25 },
    { t0: 62.4, t1: 66.8, to: [-1.5, -2.5], ry: E_ },
    { t0: 73.3, t1: 80.3, to: [1.0, -2.6], ry: E_ }, { t0: 80.3, t1: 80.7, to: [1.0, -2.6], ry: 2.2 },
    { t0: 83.0, t1: 85.5, to: [2.05, -2.75], ry: -0.3 },
    { t0: 90.75, t1: 93.2, to: [2.3, -3.85], ry: -0.7 }, { t0: 100.6, t1: 101.5, to: [2.3, -3.85], ry: -0.2 },
    { t0: 103.3, t1: 105.9, to: [2.45, -3.4], ry: -0.15 },
  ] },
};
const head = (a, b) => atan2(b[0] - a[0], b[1] - a[1]);
// the grown-ups and the kitten (walk at 0.6 m/s); each one is shown only while the camera can see the part of the town they belong to
const TOY_MOVES = { at: [-8.85, -7.7], ry: E_, speed: 0.6, moves: [
  { t0: 17.0, t1: 19.5, to: [-9.55, -8.55], ry: 0.5 }, { t0: 32.4, t1: 35.2, to: [-9.3, -7.15], ry: 0 },
  { t0: 46.5, t1: 49.5, to: [-7.5, -6.5], ry: 0 }, { t0: 76.5, t1: 100, to: [-0.9, -2.5], ry: 1.3 }, { t0: 100.2, t1: 100.8, to: [-0.9, -2.5], ry: 0.9 } ] };
const MOM_MOVES = { at: [-1.4, -2.2], ry: W_, speed: 0.6, moves: [
  { t0: 0.3, t1: 14.5, to: [-9.9, -3.9], ry: W_ }, { t0: 14.6, t1: 15.8, to: [-9.9, -3.9], ry: 1.25 }, { t0: 50.3, t1: 58.5, to: [-5.35, -3.0], ry: E_ },
  { t0: 76.5, t1: 99, to: [3.95, -2.3], ry: -0.4 } ] };
export const AMBIENT = { toy: [[0, 76], [123.2, 140]], mom: [[0, 76], [90.75, 140]] };

// ---------- the bell hand: [out from the body, up, forward] in arm lengths from the shoulder ----------
const R = { empty: [0.2, -0.86, 0.14], carry: [0.2, -0.7, 0.47], ring: [0.24, -0.34, 0.74], show: [0.16, -0.2, 0.82], lift: [0.3, -0.6, 0.85], offer: [0.08, -0.2, 0.92],
  high: [0.95, 0.7, 0.18], low: [0.16, -0.98, 0.34], rest: [0.18, -0.64, 0.55], left: [-0.8, -0.05, 0.8], right: [0.85, -0.1, 0.7], soft: [0.02, -0.46, 0.62], toTree: [0.18, -0.12, 0.88] };
const Lh = { down: [0.26, -0.74, 0.14], hip: [0.36, -0.7, 0.05], open: [0.42, -0.42, 0.62], tummy: [-0.04, -0.66, 0.52], chest: [-0.1, -0.42, 0.55], ear: [0.5, 0.18, 0.42], balance: [0.5, -0.66, 0.18], thisway: [0.78, -0.22, 0.38], point: [0.22, 0.42, 0.82], wave: [0.52, 0.32, 0.5], reach: [0.36, -0.5, 0.7] };
const right = { leo: [], girl: [], boy: [] }; const left = { leo: [], girl: [], boy: [] };
const K = (map, who, t, pose, d = 0.6) => { for (const w of who === 'all' ? NAMES : [].concat(who)) map[w].push({ t: t + (who === 'all' ? CAST[w].react * 0.4 : 0), pose, d }); };
K(right, 'all', 0, 'empty', 0.01); K(left, 'all', 0, 'down', 0.01);
// picking up: reach to the bell, the fist closes on the handle, lift it toward the body
export const PICK = { leo: 12.75, girl: 13.15, boy: 15.3 };
// each friend: reach to the bell in the open box (right hand), fist closes at PICK, lift it toward the body; the free (left) hand takes the lid off first
for (const [who, ls, lc] of [['leo', 11.45, 12.1], ['girl', 11.95, 12.6], ['boy', 14.4, 15.05]]) {
  K(left, who, ls - 0.5, 'lid', 0.45); K(left, who, lc + 0.15, 'down', 0.6);
  K(right, who, PICK[who] - 0.6, 'hook', 0.5); K(right, who, PICK[who] + 0.3, 'lift', 0.5);
}
K(right, 'leo', 13.55, 'show', 0.5); K(right, 'leo', 14.3, 'ring', 0.6); K(right, 'girl', 14.0, 'ring', 0.6); K(right, 'boy', 15.9, 'ring', 0.5);
K(left, 'girl', 14.2, 'open', 0.6); K(left, 'girl', 15.6, 'down', 0.8); K(left, 'boy', 13.0, 'tummy', 0.8); K(left, 'boy', 14.0, 'down', 0.5);
K(right, 'all', 16.8, 'carry', 0.5); K(right, 'all', 18.5, 'ring', 0.6);
// verse 1: Girl's bell close to her, then held out toward Leo; it settles
K(right, 'girl', 21.25, 'show', 0.6); K(right, 'girl', 24.25, 'offer', 0.6); K(right, 'girl', 27.25, 'rest', 0.7); K(right, ['leo', 'boy'], 21.2, 'rest', 0.6); K(right, 'all', 28.0, 'ring', 0.6);
// chorus 2
K(right, 'all', 31.95, 'rest', 0.5); K(right, 'all', 34.4, 'ring', 0.4); K(right, 'all', 37.15, 'offer', 0.55); K(left, 'all', 37.25, 'open', 0.6); K(left, 'all', 39.4, 'down', 0.7);
// verse 2: high, low, be still (Girl leads, Boy follows late)
K(right, 'girl', 39.95, 'high', 0.5); K(right, 'leo', 40.1, 'high', 0.5); K(right, 'boy', 40.2, 'high', 0.5);
K(right, 'girl', 41.3, 'low', 0.55); K(right, 'leo', 41.42, 'low', 0.5); K(right, 'boy', 41.5, 'low', 0.48);
K(right, 'boy', 42.45, 'rest', 0.6); K(right, 'leo', 42.55, 'rest', 0.6); K(right, 'girl', 42.6, 'rest', 0.6);
// chorus 3: the first lamp, the lane
K(right, 'all', 47.15, 'ring', 0.5); K(right, 'all', 50.2, 'carry', 0.6); K(right, 'all', 53.1, 'ring', 0.5); K(right, 'all', 55.35, 'carry', 0.6);
// verse 3 under the star arch, facing the viewer: a mirrored follow-along ("left" goes to the left of the picture)
K(right, 'leo', 64.9, 'rest', 0.5); K(right, 'leo', 65.7, 'right', 0.6); K(right, 'leo', 66.6, 'left', 0.6); K(right, 'leo', 67.35, 'rest', 0.5);
K(right, ['girl', 'boy'], 66.9, 'rest', 0.5);
K(right, 'all', T.left - 0.42, 'right', 0.42); K(right, 'all', T.right - 0.55, 'left', 0.55); K(right, 'all', 70.75, 'carry', 0.8);
K(left, 'leo', 65.6, 'balance', 0.5); K(left, 'leo', 66.5, 'down', 0.5); K(left, 'all', T.left - 0.4, 'balance', 0.45); K(left, 'all', T.right - 0.45, 'down', 0.5);
K(left, 'leo', 71.0, 'point', 0.6); K(left, 'leo', 72.6, 'down', 0.8);
// chorus 4: the parade, then ring toward the tree
K(right, 'all', 74.9, 'ring', 0.5); K(right, 'all', 78.3, 'carry', 0.6); K(right, 'all', 80.1, 'toTree', 0.4); K(right, 'all', 83.2, 'carry', 0.6);
// verse 4: softly, close to the chest
K(right, 'boy', 85.25, 'soft', 0.6); K(right, 'leo', 85.6, 'soft', 0.6); K(right, 'girl', 85.9, 'soft', 0.6); K(left, 'all', 85.6, 'tummy', 0.8); K(left, 'all', 88.6, 'down', 0.8);
K(right, 'all', 88.4, 'rest', 0.8);
// chorus 5: the circle
K(right, 'all', 90.75, 'carry', 0.6); K(right, 'all', 93.15, 'offer', 0.5); K(right, 'all', 95.9, 'rest', 0.5); K(right, 'all', 98.45, 'ring', 0.5); K(right, 'all', 100.65, 'offer', 0.55); K(left, 'all', 100.75, 'open', 0.6); K(left, 'all', 103.2, 'down', 0.7);
// the gentle instrumental: the dark star, three solos, the star wakes
K(right, 'all', 103.3, 'carry', 0.6); K(right, 'all', 106.0, 'rest', 0.6); K(left, 'leo', 104.6, 'point', 0.6); K(left, 'leo', 106.4, 'down', 0.7);
K(right, 'boy', 107.0, 'ring', 0.5); K(right, 'boy', 111.9, 'rest', 0.6); K(right, 'leo', 111.8, 'ring', 0.5); K(right, 'leo', 115.9, 'rest', 0.6); K(right, 'girl', 116.2, 'ring', 0.5); K(right, 'girl', 119.9, 'rest', 0.5);
K(right, 'all', 120.4, 'ring', 0.5);
// final chorus: high rings, then each friend's own move, then all together
K(right, 'all', 122.9, 'high', 0.55); K(right, 'all', 125.45, 'ring', 0.55);
K(right, 'leo', 127.95, 'low', 0.5); K(right, 'leo', 129.6, 'high', 0.5); K(right, 'girl', 127.95, 'high', 0.5); K(right, 'girl', 129.7, 'ring', 0.5); K(right, 'boy', 127.95, 'soft', 0.5);
K(right, 'all', 130.6, 'offer', 0.6); K(left, 'all', 130.8, 'open', 0.6); K(right, 'all', 133.35, 'high', 0.45); K(left, 'all', 133.5, 'down', 0.6);
K(right, 'all', 134.6, 'rest', 0.9); K(left, 'leo', 135.9, 'wave', 0.5); K(left, 'girl', 136.1, 'wave', 0.5); K(left, 'boy', 136.4, 'wave', 0.6); K(left, 'all', 138.4, 'down', 0.9);
// verse 1: Girl's free hand to her heart as she shows the bell, Leo leans in with a curious hand, Boy relaxed
K(left, 'girl', 21.3, 'chest', 0.7); K(left, 'girl', 24.3, 'down', 0.8); K(left, 'leo', 24.5, 'chest', 0.8); K(left, 'leo', 27.4, 'down', 0.8); K(left, 'boy', 22.6, 'balance', 0.9); K(left, 'boy', 27.8, 'down', 0.8);
// chorus 2: whoever listens opens a hand to the friend who rings
K(left, 'girl', 29.5, 'open', 0.6); K(left, 'girl', 31.2, 'down', 0.7); K(left, 'leo', 32.2, 'balance', 0.7); K(left, 'leo', 34.2, 'down', 0.7);
// "be still and hear it go": a hand cupped by the ear
K(left, 'girl', 43.5, 'ear', 0.8); K(left, 'girl', 46.2, 'down', 0.8); K(left, 'leo', 44.3, 'chest', 0.9); K(left, 'leo', 46.6, 'down', 0.8);
// the first lamp: Leo points it out
K(left, 'leo', EV.lamp1 + 0.15, 'point', 0.5); K(left, 'leo', EV.lamp1 + 1.7, 'down', 0.8);
// chorus 5 listening, then the solos: the listeners stay alive
K(left, 'boy', 96.1, 'ear', 0.7); K(left, 'boy', 98.2, 'down', 0.7); K(left, 'girl', 108.2, 'chest', 0.9); K(left, 'girl', 111.6, 'down', 0.8); K(left, 'boy', 112.6, 'chest', 0.9); K(left, 'boy', 115.6, 'down', 0.8); K(left, 'leo', 116.8, 'balance', 0.9); K(left, 'leo', 119.6, 'down', 0.8);
// final celebration: three different free-hand gestures (wave, hand to heart, point at the star), not the chorus 5 repeat
K(left, 'leo', 123.4, 'wave', 0.5); K(left, 'leo', 125.4, 'down', 0.7); K(left, 'girl', 125.5, 'chest', 0.7); K(left, 'girl', 127.6, 'down', 0.7); K(left, 'boy', 128.3, 'point', 0.5); K(left, 'boy', 129.8, 'down', 0.7);
for (const m of [right, left]) for (const w of NAMES) m[w].sort((a, b) => a.t - b.t);
const WAVES = [[135.9, 138.4]];

// ---------- looks and moods ----------
const looks = { leo: [], girl: [], boy: [] }; const moods = { leo: [], girl: [], boy: [] };
const look = (who, t, at, d = 0.7) => { for (const w of who === 'all' ? NAMES : [].concat(who)) looks[w].push({ t: t + (who === 'all' && d > 0.05 ? CAST[w].react : 0), at, d }); };
const mood = (who, t, m, d = 0.5) => { for (const w of who === 'all' ? NAMES : [].concat(who)) moods[w].push({ t: t + (who === 'all' ? CAST[w].react : 0), m, d }); };
look('all', 0, 'sign', 0.01); mood('all', 0, 'smile', 0.01);
// the sign bells call; one after another the friends turn to the sound, then walk to the open door of the toy shop
look('leo', 1.0, 'sign', 0.5); mood('leo', 1.0, 'curious'); look('girl', 1.8, 'sign', 0.6); look('boy', 2.9, 'sign', 0.7); mood('girl', 3.0, 'joy'); mood('boy', 3.3, 'curious');
look('leo', 3.0, 'door', 0.5); look('girl', 3.7, 'leo'); look('girl', 5.2, 'door'); look('boy', 4.6, 'door');
// inside: the Toymaker waves them in; each box slides to its friend; Leo opens first, Girl copies, Boy hesitates and opens on "Come"
look('leo', 6.9, 'toymaker', 0.5); mood('leo', 7.0, 'wonder'); look('girl', 7.4, 'toymaker', 0.5); mood('girl', 7.4, 'joy'); look('boy', 8.3, 'paperstars', 0.7); mood('boy', 8.4, 'wonder');
look('leo', 8.95, 'box:leo', 0.4); mood('leo', 9.1, 'wonder'); look('leo', 9.7, 'toymaker', 0.5); mood('leo', 9.9, 'joy'); look('leo', 11.3, 'box:leo', 0.4);
look('girl', 10.0, 'leo', 0.5); look('girl', 10.75, 'box:girl', 0.4); mood('girl', 10.9, 'wonder'); look('girl', 11.4, 'toymaker', 0.5); mood('girl', 11.5, 'joy'); look('girl', 11.8, 'box:girl', 0.4);
look('boy', 12.0, 'toymaker', 0.6); look('boy', 12.85, 'box:boy', 0.4); mood('boy', 13.0, 'curious'); look('boy', 13.5, 'girl', 0.7); look('girl', 14.1, 'boy', 0.5); look('leo', 13.9, 'boy', 0.6);
look('boy', 14.2, 'box:boy', 0.5); mood('boy', 15.2, 'wonder'); look('boy', 15.7, 'girl'); mood('boy', 16.2, 'smile'); look('leo', 15.4, 'bell:boy'); look('girl', 14.9, 'boy', 0.5);
look('all', 16.9, 'ahead', 1.6); look('all', 18.9, 'cam', 1.2);
// the instrumental: whoever rings is watched (later reactions for Boy)
{ let last = -9; for (const [t, who] of NAMES.flatMap((w) => STR[w].filter(([t]) => t > 18.4 && t < 21.4).map(([t]) => [t, w])).sort((a, b) => a[0] - b[0])) { if (t - last < 1.2) continue; last = t; look(who, t - 0.15, `bell:${who}`, 0.5); for (const n of NAMES) if (n !== who) look(n, t + CAST[n].react * 0.6, `bell:${who}`, 0.6); mood(NAMES.filter((n) => n !== who), t + 0.2, 'joy'); } }
// verse 1
look('girl', 21.4, 'bell:girl', 0.6); mood('girl', 21.4, 'smile'); look('leo', 21.9, 'bell:girl'); look('boy', 22.3, 'bell:girl'); look('girl', 24.4, 'leo', 0.6);
mood('leo', 24.6, 'curious'); look('leo', 24.6, 'bell:girl'); mood('leo', 26.4, 'smile'); look('leo', 27.0, 'girl'); mood('boy', 25.3, 'smile');
look('girl', 28.05, 'leo', 0.5); look('girl', 28.6, 'boy', 0.5); look('all', 29.15, 'cam', 0.5);
// chorus 2: watch the bell that answers; "come and ring" to the viewer
look('girl', 29.4, 'bell:leo', 0.8); look('boy', 30.2, 'bell:girl', 0.8); look('leo', 30.9, 'bell:boy', 0.8); look('all', 32.2, 'cam', 0.8); look('leo', 33.0, 'girl', 0.5); look('boy', 33.4, 'leo', 0.6); look('all', 34.5, 'bell:boy', 0.9); mood('all', 34.9, 'joy'); look('all', 37.1, 'cam', 0.8); mood('all', 38.0, 'smile');
// verse 2: eyes follow the bell; then listening
look('all', T.high - 0.5, 'myBell', 0.45); look('all', 42.7, 'myBell', 0.5); mood('all', 43.0, 'calm', 0.8); look('leo', 44.0, 'bell:leo', 0.6); look('girl', 44.8, 'boy', 0.7); look('boy', 45.9, 'girl', 0.8); mood('boy', 45.9, 'smile'); look('all', 46.6, 'cam', 0.6); mood('all', 46.7, 'smile');
// chorus 3: the lamp wakes
look('all', 47.4, 'cam', 0.5); look('all', EV.lamp1 + 0.05, 'lamp1', 0.45); mood('all', EV.lamp1 + 0.05, 'wonder'); mood('all', EV.lamp1 + 1.2, 'joy');
look(['leo', 'boy'], 50.25, 'ahead', 0.9); look('girl', 50.25, 'ahead', 1.5); look('girl', 51.8, 'cam', 0.7); look('girl', 52.6, 'ahead', 0.6); look('all', 53.2, 'cam', 0.6); look('all', EV.lamp2 + 0.05, 'lamp2', 1.1); mood('all', EV.lamp2 + 0.1, 'wonder'); mood('all', 56.3, 'smile');
look(['leo', 'girl'], 55.5, 'ahead', 0.8); look('boy', 55.4, 'ahead', 1.7); look('girl', 56.6, 'cam', 0.5); look('girl', 57.5, 'ahead', 0.6); look('leo', 57.0, 'bridge', 0.6);
// the bridge: Boy stops to look at the ice; Girl looks back for him
look('boy', 61.6, 'ice', 0.5); mood('boy', 61.7, 'wonder'); look('boy', 62.3, 'ahead', 0.5); mood('boy', 62.6, 'smile'); look('girl', 61.9, 'boy', 0.6); look('girl', 63.0, 'ahead', 0.6);
// verse 3: Leo shows, the others watch; then all look where they ring
look('leo', 63.8, 'arch', 0.6); look('girl', 65.4, 'leo', 0.5); look('boy', 66.9, 'leo', 0.6); look('leo', 65.6, 'arch', 0.6);
look('all', 67.75, 'arch', 0.5); look('all', T.left - 0.5, 'myBell', 0.4); look('all', T.right - 0.6, 'myBell', 0.4); look('all', 70.5, 'stars', 0.9); mood('boy', 70.5, 'wonder'); mood('leo', 70.9, 'wonder'); mood('girl', 71.2, 'wonder');
look('boy', 70.45, 'stars', 0.6); look('leo', 70.9, 'stars', 0.6); look('girl', 71.2, 'stars', 0.6); mood('all', 73.0, 'joy'); look('all', 73.3, 'ahead', 0.6);
// chorus 4: parade; the tree
look('girl', 75.0, 'cam', 0.6); look('leo', 76.2, 'girl', 0.5); look('boy', 77.0, 'leo', 0.6); look('all', 78.3, 'tree', 0.7); mood('all', 78.6, 'wonder');
look('all', 80.2, 'tree', 0.4); mood('leo', EV.red, 'joy'); mood('girl', EV.blue, 'joy'); mood('boy', EV.green, 'joy'); look('girl', 83.3, 'leo', 1.2); look('leo', 83.4, 'ahead', 1.2);
// verse 4: softly; smiles one after another
look('boy', 85.7, 'myBell', 1.4); look('leo', 85.6, 'bell:boy', 1.2); look('girl', 85.9, 'myBell', 1.0); mood('all', 85.5, 'calm', 0.8);
look('girl', 86.95, 'leo', 0.6); mood('girl', 87.0, 'joy'); look('leo', 87.3, 'girl', 0.5); mood('leo', 87.4, 'joy'); look('boy', 87.7, 'girl', 0.6); mood('boy', 87.8, 'joy');
look('all', 88.4, 'tree', 0.9); mood('all', 88.9, 'smile'); look('girl', 89.4, 'cam', 0.8);
// chorus 5: circle
look('all', 90.9, 'center', 0.6); look('leo', 93.4, 'bell:boy', 0.5); look('boy', 93.6, 'bell:leo', 0.5); look('girl', 96.0, 'leo', 0.6); look('boy', 96.4, 'girl', 0.6); look('leo', 97.2, 'boy', 0.5);
look('leo', 98.6, 'bell:boy', 0.4); look('boy', 98.9, 'bell:leo', 0.4); look(['leo', 'boy'], 100.9, 'cam', 0.8); look('girl', 101.1, 'cam', 1.5); mood('all', 100.9, 'joy'); mood('all', 102.3, 'smile');
// the dark star; solos; the star
look('all', 104.2, 'top', 0.9); mood('leo', 104.6, 'curious'); mood('girl', 104.9, 'curious'); mood('boy', 105.2, 'calm');
look('leo', 107.2, 'bell:boy', 0.6); look('girl', 107.4, 'bell:boy', 0.6); look('boy', 107.0, 'myBell', 0.6); mood('girl', 110.0, 'joy'); look('boy', 111.0, 'tree', 0.7); mood('boy', 111.2, 'joy');
look('girl', 112.0, 'bell:leo', 0.6); look('boy', 112.4, 'bell:leo', 0.6); look('leo', 111.9, 'myBell', 1.2); look('leo', 115.0, 'tree', 0.6);
look('leo', 116.2, 'bell:girl', 0.6); look('boy', 116.6, 'bell:girl', 0.6); look('girl', 116.1, 'myBell', 0.5); look('girl', 119.0, 'leo', 0.5); look('girl', 119.5, 'boy', 0.5);
look('all', 120.5, 'top', 0.7); mood('all', EV.star, 'wonder'); mood('all', EV.star + 1.0, 'joy'); mood('all', 122.6, 'smile');
// final chorus
look('all', 123.0, 'cam', 0.5); mood('all', 123.2, 'joy'); mood('all', 124.4, 'smile'); look('girl', 125.6, 'leo', 0.5); look('leo', 125.9, 'girl', 0.5); look('boy', 126.4, 'girl', 0.6); look('all', 127.9, 'cam', 0.5);
look('all', 130.7, 'cam', 0.4); mood('all', 131.0, 'joy'); mood('all', 132.6, 'smile'); mood('all', 133.9, 'joy');
look('leo', 134.7, 'girl', 0.6); look('girl', 134.9, 'leo', 0.6); look('boy', 135.1, 'girl', 0.6); mood('all', 135.0, 'smile'); look('all', 135.9, 'cam', 0.6);
for (const m of [looks, moods]) for (const w of NAMES) m[w].sort((a, b) => a.t - b.t);

// teaching words: no blink near them
const NOBLINK = [T.high, T.low, T.left, T.right, T.softly].map((t) => [t - 0.35, t + 0.3]);
// listening: bells still, no sway
const STILL = [[43.05, 47.3]];
// scarf and hat placement (in head radii), tuned on preview close-ups
const SCARF = { k: 0.1, dy: -0.15, dz: 0.02 }; const HAT = { dy: 1.47, dz: -0.12 };
const SQUAT = (t) => ramp(t, 41.35, 41.9) * (1 - ramp(t, 42.45, 43.0));

/** A snowy pram: tub, hood, four wheels, a handle (origin on the ground under the middle of the tub; the front faces +z; the handle is at -z). */
function buildPram() {
  const g = new THREE.Group(); const body = new THREE.MeshStandardMaterial({ color: '#4F7FBF', roughness: 0.45 }), cream = new THREE.MeshStandardMaterial({ color: '#FFF1D6', roughness: 0.8 }), steel = new THREE.MeshStandardMaterial({ color: '#C9B07A', metalness: 0.8, roughness: 0.3 });
  const tub = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.78), body); tub.position.set(0, 0.44, 0); tub.castShadow = true; g.add(tub);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.82), cream); rim.position.set(0, 0.58, 0); g.add(rim);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 12, 0, PI * 2, 0, PI / 2), body); hood.scale.set(1.0, 0.9, 1.0); hood.rotation.x = -0.35; hood.position.set(0, 0.58, -0.22); hood.castShadow = true; g.add(hood);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.4), new THREE.MeshStandardMaterial({ color: '#F4C04A', roughness: 1 })); blanket.position.set(0, 0.58, 0.15); g.add(blanket);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 10), steel); handle.rotation.z = PI / 2; handle.position.set(0, 0.86, -0.5); g.add(handle);
  for (const s of [-1, 1]) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.5, 8), steel); bar.position.set(s * 0.22, 0.66, -0.46); bar.rotation.x = 0.3; g.add(bar); }
  const wheels = []; for (const [x, z, r] of [[-0.25, 0.28, 0.12], [0.25, 0.28, 0.12], [-0.25, -0.3, 0.14], [0.25, -0.3, 0.14]]) { const w = new THREE.Group(); const tyre = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 10, 24), new THREE.MeshStandardMaterial({ color: '#2B2B33', roughness: 0.9 })); tyre.rotation.y = PI / 2; const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), steel); hub.rotation.z = PI / 2; w.add(tyre, hub); for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.01, r * 1.9, 0.01), steel); sp.rotation.x = (i * PI) / 4; w.add(sp); } w.position.set(x, r, z); g.add(w); wheels.push({ w, r }); }
  const snow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial({ color: '#F7F3EE', roughness: 0.8 })); snow.scale.set(1.0, 0.18, 1.3); snow.position.set(0.0, 0.78, -0.22); g.add(snow);
  return { group: g, wheels };
}

export class Bells5Stage {
  static async create(assetsByName) {
    const s = new Bells5Stage();
    s.group = new THREE.Group(); s.set = village(); s.group.add(s.set.group);
    s.actors = {}; let seed = 5;
    for (const name of NAMES) {
      const spec = CAST[name]; const asset = assetsByName[spec.asset]; if (!asset) throw new Error(`Missing character ${spec.asset}`);
      const rig = asset.clips.find((x) => x.category === 'rig') || { url: asset.model_url };
      const P = new Performer(name, await loadGLTF(rig.url), spec.height, (seed += 11)); s.actors[name] = P; s.group.add(P.holder);
      P.blob = shade(spec.height * 0.6, spec.height * 0.5, 0.34); s.group.add(P.blob);
      P.bell = handbell(spec.bell); s.group.add(P.bell);
      P.glint = halo('#FFF3C8', 0.06, 0); s.group.add(P.glint);
      const R0 = P.m.headR; P.scarf = scarf(R0 * 0.52, spec.scarf); s.group.add(P.scarf);
      if (spec.hat) { P.hat = beanie(R0 * 1.04); s.group.add(P.hat); }
      // rest frames of the chest and head (for the scarf and hat): measured once, standing at the origin facing +z
      P.place(V(), 0); P.reset(); P.holder.updateMatrixWorld(true);
      P.m.chestRest = (P.b.spine2 || P.b.neck).getWorldQuaternion(Q()).invert(); P.m.headRestInv = P.b.head.getWorldQuaternion(Q()).invert();
    }
    const mk = async (assetName, height, scarfColour, hat, key) => { const asset = assetsByName[assetName]; if (!asset) return null; const rig = asset.clips.find((x) => x.category === 'rig') || { url: asset.model_url };
      const P = new Performer(key, await loadGLTF(rig.url), height, (seed += 11)); s.group.add(P.holder); P.blob = shade(height * 0.4, height * 0.3, 0.3); s.group.add(P.blob);
      const R0 = P.m.headR; if (scarfColour) { P.scarf = scarf(R0 * 0.52, scarfColour); s.group.add(P.scarf); } if (hat) { P.hat = santaHat(R0 * 1.04); s.group.add(P.hat); }
      P.place(V(), 0); P.reset(); P.holder.updateMatrixWorld(true); P.m.chestRest = (P.b.spine2 || P.b.neck).getWorldQuaternion(Q()).invert(); P.m.headRestInv = P.b.head.getWorldQuaternion(Q()).invert(); return P; };
    s.toy = await mk(TOY.asset, TOY.height, TOY.scarf, true, 'toymaker'); s.mom = await mk('Glow Mommy', 1.52, '#3A7BD5', false, 'mommy'); s.baby = await mk('Glow Baby', 0.5, null, false, 'baby');
    s.pram = buildPram(); s.group.add(s.pram.group);
    { const asset = assetsByName['Christmas Kitten']; if (asset) { const rig = asset.clips.find((x) => x.category === 'rig') || { url: asset.model_url }; s.kitten = new Kitten(await loadGLTF(rig.url)); s.group.add(s.kitten.holder, s.kitten.blob);
      s.kittenStory = { start: [-9.9, -9.4], startRy: 0.6, moves: [], modes: [{ t: 0, d: 0, m: 'lie' }, { t: 12.9, d: 0.9, m: 'sit' }, { t: 36.5, d: 1.6, m: 'lie' }], looks: [{ t: 0, at: [-9.5, 0.6, -8.0], d: 0 }, { t: 13.0, at: [-7.9, 0.7, -7.1], d: 0.6 }, { t: 30.0, at: [-9.3, 0.6, -6.8], d: 0.7 }, { t: 34.0, at: [-7.5, 0.6, -6.2], d: 0.7 }], hops: [], rub: null, sleep: 99999, purr: 99999, greet: { who: 'girl', t0: -20, t1: -19, ry: 0 } }; } }
    return s;
  }

  environment(pmrem) { this.envMap = environmentFor(pmrem); }

  line(t) { return DATA.lines.find((l) => t >= l.start - 0.02 && t < l.end); }

  /** Ringing at t: the hand flicks so the clapper meets the lip on the heard tone, then the bell sways and settles. */
  ringing(name, t, list = null, heavyK = null) {
    let swing = 0, energy = 0, since = 9, amp = 0; const heavy = heavyK ?? (CAST[name].bell === 'low' ? 0.85 : CAST[name].bell === 'high' ? 1.15 : 1);
    for (const [at, a] of list || STR[name]) {
      const age = t - (at - 0.075); if (age < 0) break; if (age > 1.8) continue;
      swing += a * exp(-4.6 * heavy * age) * sin(2 * PI * 2.8 * heavy * age) * ease(age / 0.05); energy = max(energy, a * exp(-3 * age));
      if (t - at >= -0.02 && t - at < since) { since = max(0, t - at); amp = a; }
    }
    return { swing: max(-1, min(1, swing)), energy, since, amp };
  }

  // ----- walking with planted feet (from the Little by Little engine) -----
  mark(spec, t) {
    const speed = spec.speed || 0.5;
    const evalPath = (path, x) => {
      let s = null; for (const q of path) { if (q.t0 > x) break; s = q; }
      if (!s) return { p: [...spec.at], ry: spec.ry || 0, walking: false };
      const k = clamp01((x - s.t0) / (s.t1 - s.t0)); const e = ease(k);
      const p = [s.from[0] + (s.to[0] - s.from[0]) * e, s.from[1] + (s.to[1] - s.from[1]) * e];
      if (k >= 1) return { p: s.to, ry: s.toRy, walking: false };
      return { from: s.from, to: s.to, k, D: s.D, fromRy: s.fromRy, toRy: s.toRy, p, ry: mixA(s.fromRy, s.toRy, e), walking: s.D > 0.04 };
    };
    if (!spec.path) {
      spec.path = [];
      for (const m of spec.moves) {
        const here = evalPath(spec.path, m.t0); const from = [...here.p]; const D = hypot(m.to[0] - from[0], m.to[1] - from[1]); if (here.walking) here.ry = shownRy(here);
        const turn = abs(atan2(sin((m.ry ?? here.ry) - here.ry), cos((m.ry ?? here.ry) - here.ry)));
        spec.path.push({ t0: m.t0, t1: max(m.t1, m.t0 + max(D / speed, turn / 1.6, 0.4)), from, to: m.to, D, fromRy: here.ry, toRy: m.ry ?? here.ry });
      }
    }
    return evalPath(spec.path, t);
  }
  /** The facing at t, averaged over a short window, so a turn never snaps (pure function of song time). */
  bodyRy(spec, t, half = 0.45) {
    let x = 0, y = 0;
    for (let i = -5; i <= 5; i++) { const M = this.mark(spec, t + (i / 5) * half); const w = 6 - abs(i); const r = M.walking ? shownRy(M) : M.ry ?? M.toRy; x += w * cos(r); y += w * sin(r); }
    return atan2(y, x);
  }
  gait(P, spec, t) {
    const M = this.mark(spec, t); const side = (s) => (s === 'l' ? 1 : -1);
    const stance = P.m.half * 0.55;
    const footAt = (x, z, ry, s, lift = 0, pitch = 0) => ({ p: V(x + cos(ry) * side(s) * stance + sin(ry) * P.m[s].foot.z, P.m[s].foot.y + lift, z - sin(ry) * side(s) * stance + cos(ry) * P.m[s].foot.z), pitch });
    if (!M.walking) { const ry = this.bodyRy(spec, t); const [x, z] = M.p; return { root: V(x, 0, z), ry, feet: { l: footAt(x, z, ry, 'l'), r: footAt(x, z, ry, 'r') }, bob: 0, walking: 0 }; }
    const turnW = clamp01(min(M.k / 0.22, (1 - M.k) / 0.25)); const ry = this.bodyRy(spec, t);
    const N = max(1, Math.round(M.D / (P.H * 0.2))); const e = ease(M.k); const steps = e * N;
    const at = (j) => { const w = clamp01(j / N); return [M.from[0] + (M.to[0] - M.from[0]) * w, M.from[1] + (M.to[1] - M.from[1]) * w]; };
    const n = Math.floor(steps + 0.5); const u = steps + 0.5 - n; const swing = n % 2 ? 'r' : 'l'; const other = swing === 'l' ? 'r' : 'l';
    const env = clamp01(min(steps, N - steps) * 2); const g = ease(u);
    const a = at(n - 1), b = at(n + 1), planted = at(n), here = at(steps);
    const mix2 = (x, w) => [here[0] + (x[0] - here[0]) * w, here[1] + (x[1] - here[1]) * w];
    const sw = mix2([a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g], env); const pl = mix2(planted, env);
    const lift = sin(PI * u) * P.H * 0.05 * env * min(1, M.D / (P.H * 0.3)); const feet = {};
    feet[swing] = footAt(sw[0], sw[1], ry, swing, lift, sin(PI * u) * 0.22 * env); feet[other] = footAt(pl[0], pl[1], ry, other);
    return { root: V(here[0], 0, here[1]), ry, feet, bob: -abs(sin(PI * u)) * P.H * 0.006 * env - P.H * 0.018 * turnW, walking: turnW, phase: steps };
  }
  /** Where a character stands at t (no posing): for cameras that follow. */
  rootAt(name, t) { const M = this.mark(MOVES[name], t); return V(M.p[0], 0, M.p[1]); }

  point(at, P, t) {
    if (at === 'cam') return this.camPos;
    if (at === 'stars') return STARS_AT;
    if (at === 'sign') return V(-7.5, 2.15, -5.42);
    if (at === 'door') return V(-7.5, 1.0, -6.1);
    if (at === 'paperstars') return V(-8.4, 2.1, -8.2);
    if (at === 'toymaker') return this.toy.headPoint();
    if (at.startsWith('box:')) { const b = boxPos(at.slice(4), this.tNow).add(V(0, 0.2, 0)); const h = P.headPoint(); const d = b.clone().sub(h); return d.length() < 1.2 ? h.addScaledVector(d.normalize(), 1.2) : b; }
    if (at === 'lamp1') return V(SET.lamps[0][0], 1.95, SET.lamps[0][1]);
    if (at === 'lamp2') return V(SET.lamps[1][0], 1.95, SET.lamps[1][1]);
    if (at === 'bridge') return V(-3.6, 0.3, -3.3);
    if (at === 'ice') return V(-3.6, -0.2, -2.85);
    if (at === 'arch') return V(SET.arch.x, 1.6, SET.arch.z);
    if (at === 'tree') return V(SET.tree.x, 1.6, SET.tree.z);
    if (at === 'top') return V(SET.tree.x, SET.tree.H, SET.tree.z);
    if (at === 'center') return V(1.6, 0.75, -3.6);
    if (at === 'ahead') { const f = V(0, 0, 1).applyQuaternion(P.q); return P.holder.position.clone().addScaledVector(f, 2).setY(0.6); }
    // a bell close to the face: look along the line to it (a near target would whip the head; see BellsPerformer.angles)
    if (at === 'myBell' || at.startsWith('bell:')) { const b = at === 'myBell' ? P.bell.position : this.actors[at.slice(5)].bell.position; const h = P.headPoint(); const d = b.clone().sub(h); return d.length() < 1.2 ? h.addScaledVector(d.normalize(), 1.2) : b.clone(); }
    return this.actors[at].headPoint();
  }

  /** Song-time state of the world: sky, lamps, arch, tree. */
  world(t) {
    const sky = 0.3 * ramp(t, 17, 46.5) + 0.7 * ramp(t, 47.0, 47.35) + 0.3 * ramp(t, 58, 72) + 0.7 * ramp(t, 74.9, 75.2);
    const rb = EV.ribbon.reduce((s, [a, b]) => s + ramp(t, a, b) / 3, 0);
    // once awake, the lamps and the arch answer every ring with a soft swell (cause and effect the child can follow)
    let pulse = 0; for (const n of NAMES) for (const [at, a] of STR[n]) { if (at > t) break; if (at >= EV.lamp1 - 0.2 && t - at < 1.2) pulse = max(pulse, a * exp(-5 * (t - at))); }
    const swell = (k) => min(1, k * (0.88 + 0.14 * pulse));
    return { sky, lamps: [swell(ramp(t, EV.lamp1, EV.lamp1 + 0.7)), swell(ramp(t, EV.lamp2, EV.lamp2 + 0.7))], arch: swell(clamp01((t - EV.arch) / 1.9)),
      tree: { red: ramp(t, EV.red, EV.red + 0.5), blue: ramp(t, EV.blue, EV.blue + 0.5), green: ramp(t, EV.green, EV.green + 0.5), ribbon: rb, star: ramp(t, EV.star, EV.star + 1.0) } };
  }

  pose(t, camera, solo = null) {
    this.tNow = t; this.camPos = camera.position.clone(); const A = this.actors;
    const sign = SIGN.map((l, i) => this.ringing('x', t, l, [1.15, 1, 0.85][i]).swing);
    const wake = { train: ramp(t, EV.train, EV.train + 0.5), trainT0: EV.train, carousel: ramp(t, EV.carousel, EV.carousel + 0.5), carouselT0: EV.carousel, horse: ramp(t, EV.horse, EV.horse + 0.5), horseT0: EV.horse, fairy: ramp(t, EV.fairy, EV.fairy + 0.8) };
    this.set.update(t, { ...this.world(t), cam: camera.position, wake, sign, lightK: EV.lt.map((e) => ramp(t, e, e + 0.8)), flockOn: t < 12 ? [2.4, 9.5] : t > 134 ? [134.28, 139.7] : null });
    const rings = {}; const calm = STILL.reduce((k, [a, b]) => min(k, 1 - ramp(t, a, a + 0.6) * (1 - ramp(t, b, b + 0.8))), 1);
    const soft = ramp(t, 85.2, 85.8) * (1 - ramp(t, 88.3, 88.9));
    const lr = ramp(t, 65.4, 65.9) * (1 - ramp(t, 70.7, 71.4)); // verse 3: turns, not tilts
    for (const name of NAMES) {
      const P = A[name]; const spec = CAST[name]; P.reset();
      const G = this.gait(P, MOVES[name], t);
      // verse 3: the hips turn toward the side being rung while the feet stay planted; the bell travels with the turn
      const [sd] = chain(right[name], t, (k) => (k.pose === 'left' ? 1 : k.pose === 'right' ? -1 : 0), mixN); const hipTurn = lr * sd * (sd > 0 ? 0.35 : 0.5);
      P.place(G.root, G.ry + hipTurn); P.walking = G.walking; P.lrYaw = lr * sd * (sd > 0 ? 0.8 : 0.6);
      const beat = ((t - DATA.beat.phase - spec.react * 0.3) / DATA.beat.period) * PI;
      const sway = sin(beat * 0.5) * calm * (1 - G.walking) * (this.line(t) ? 1 : 0.45) * (1 - soft * 0.6); const bob = (0.5 - 0.5 * cos(beat * 2)) * calm * (1 - G.walking) * 0.6;
      const [rp] = chain(right[name], t, (k) => (k.pose === 'hook' ? [0, -0.1, 0.9] : R[k.pose]), (a, b, w) => a.map((x, i) => mixN(x, b[i], w)));
      const sq = SQUAT(t) * (name === 'boy' ? 0.85 : 1); const reach = this.reachK(name, t);
      const hips = P.b.hips; const world = hips.getWorldPosition(V()).add(V(sway * 0.014, G.bob - bob * 0.007 - sq * 0.075 - reach * 0.02, -sq * 0.02).applyQuaternion(P.q)); hips.position.copy(hips.parent.worldToLocal(world)); hips.updateMatrixWorld(true);
      const breathe = sin(t * 1.7 + spec.seed);
      // the torso turns toward the side being rung in verse 3 and in the final-chorus callbacks
      const [side] = chain(right[name], t, (k) => (k.pose === 'left' ? 1 : k.pose === 'right' ? -1 : 0), mixN); // eased with the hand keys, so the turn is never a snap
      const yaw = lr * side * (side > 0 ? 0.8 : 0.6);
      const pitch = sq * 0.2 + reach * 0.08 + 0.012 * breathe;
      P.turn(P.b.spine, pitch * 0.45, yaw * 0.4, -sway * 0.03);
      P.turn(P.b.spine1, pitch * 0.35, yaw * 0.35, -sway * 0.02); P.turn(P.b.spine2, pitch * 0.2 - 0.012 * breathe, yaw * 0.25, 0);
      P.legs(G.feet);
      P.blob.position.set(G.root.x, 0.016, G.root.z);
      rings[name] = this.ringing(name, t);
    }
    for (const name of NAMES) {
      const P = A[name]; const ring = rings[name]; const held = t >= PICK[name];
      for (const s of ['l', 'r']) {
        const side = s === 'l' ? 1 : -1; const isBell = s === 'r'; const map = isBell ? right : left; const table = isBell ? R : Lh;
        const sh = P.b[`${s}Arm`].getWorldPosition(V()); const len = P.m[s].arm;
        const turnQ = Q().setFromAxisAngle(V(0, 1, 0), isBell ? P.lrYaw || 0 : (P.lrYaw || 0) * 0.6);
        const toWorld = (k) => (k.pose === 'hook' ? hookPoint(name, t) : k.pose === 'lid' ? lidPos(name, t).add(V(0, 0.045, 0)) : sh.clone().add(V(side * table[k.pose][0], table[k.pose][1], table[k.pose][2]).multiplyScalar(len).applyQuaternion(P.q).applyQuaternion(turnQ)));
        const [target, top] = chain(map[name], t, toWorld, (a, b, w) => a.clone().lerp(b, w));
        target.y += 0.01 * sin(t * 1.3 + CAST[name].seed + side) * calm;
        if (P.walking && (!isBell || top.pose === 'carry' || top.pose === 'empty')) target.add(V(0, 0, side * -sin((t * 7)) * 0.05 * P.walking * P.H * (isBell ? 0.3 : 1)).applyQuaternion(P.q));
        if (!isBell && WAVES.some(([a, b]) => t > a && t < b)) target.add(V(side * 0.05 * sin((t - 135.9) * 7) * ramp(t, 135.9, 136.4) * (1 - ramp(t, 137.8, 138.4)), 0, 0).applyQuaternion(P.q));
        if (!isBell && top.pose === 'down' && !P.walking) { const bt = ((t - DATA.beat.phase - CAST[name].react * 0.3) / DATA.beat.period) * PI; target.add(V(side * (0.022 * sin(bt * 0.5 + side) + 0.012 * sin(t * 0.7 + CAST[name].seed * 2)), 0.016 * sin(bt) + 0.008 * sin(t * 0.43 + CAST[name].seed), 0.024 * sin(bt * 0.5 + 1.3)).applyQuaternion(P.q)); }
        if (isBell && held) { const k = soft ? 0.35 : 1; target.add(V(side * ring.swing * 0.06 * k, abs(ring.swing) * 0.03 * k, 0).applyQuaternion(P.q)); }
        // a hand never goes into a face
        for (const other of Object.values(A)) { const c = other.headPoint(); if (other === P && target.y < c.y - other.m.headR * 0.6) continue; const need = other.m.headR + P.m[s].palm * 0.8 + (isBell ? 0.06 : 0); const d = target.distanceTo(c); if (d < need) target.copy(c).add(target.clone().sub(c).setLength(need)); }
        const pole = V(side * 0.5, -0.8, -0.35);
        if (isBell) {
          const grip = this.gripK(name, t);
          const aim = V(side * ring.swing * 0.5, 0.05, 1).normalize().applyQuaternion(P.q);
          P.arm(s, target, { palm: V(-side, 0, 0.1).applyQuaternion(P.q).normalize(), curl: 0.1 + 1.05 * grip, roll: 0.9, bend: 0.5, aim, pole });
        } else {
          const pz = top.pose; const open = pz === 'open' || pz === 'thisway' || pz === 'wave' || pz === 'point' || pz === 'ear' || pz === 'balance';
          const palm = (pz === 'wave' ? V(0, 0.2, 1) : pz === 'ear' ? V(-side * 0.4, 0, 1) : pz === 'chest' ? V(0, 0, -1) : pz === 'balance' ? V(-side * 0.7, -0.5, 0.3) : pz === 'point' ? V(-side * 0.6, -0.2, 0.4) : open ? V(-side * 0.25, 0.75, 0.6) : V(-side, 0, 0.15)).normalize().applyQuaternion(P.q);
          P.arm(s, target, { palm, curl: open ? 0.05 : pz === 'point' ? 0.5 : 0.2, roll: open ? 0.9 : 0.35, pole });
        }
      }
      this.holdBell(P, name, ring, held, t);
    }
    // heads, faces
    const line = this.line(t);
    for (const name of NAMES) {
      const P = A[name]; const spec = CAST[name];
      const [ang] = chain(looks[name], t, (k) => P.angles(this.point(k.at, P, t)), (a, b, w) => [mixN(a[0], b[0], w), mixN(a[1], b[1], w)]);
      const sings = !!line && (line.layered || LEAD === name); const into = sings ? clamp01(min(1, (t - line.start + 0.2) / 0.3, (line.end - t) / 0.3)) : 0;
      const k = Math.floor(t * 60); let loud = 0; for (let j = 0; j < 5; j++) loud += (DATA.env[k - j] || 0) / 5;
      const idle = sin(t * 0.5 + spec.seed) * 0.05; const beat = ((t - DATA.beat.phase - spec.react * 0.3) / DATA.beat.period) * PI;
      const tilt = (name === 'boy' ? 0.07 : 0.04) * sin(t * 0.37 + spec.seed) + sin(beat * 0.5 + 0.6) * 0.04 * calm * (1 - P.walking) + (calm < 1 ? (1 - calm) * (name === 'leo' ? 0.16 : name === 'boy' ? 0.1 : 0.05) : 0);
      P.look(ang[0] * 0.9, ang[1] * 0.85, tilt, into * (loud - 0.4) * 0.1 + idle * 0.3 + (name === 'leo' ? 0.02 * sin(t * 2.1) * (1 - calm) : 0));
      P.holder.updateMatrixWorld(true); this.dress(P); // 3 Dec: the hat and scarf follow the FINAL head and neck pose (they were placed before the head turned)
      if (!P.face) continue;
      const [m0, m1, mw] = keyAt(moods[name], t); const m = mw < 0.5 ? m0.m : m1.m; const age = t - (mw < 0.5 ? m0.t : m1.t);
      let shape = sings ? mouthShape({ rate: 60, env: DATA.env }, t, { start: line.start, end: line.end, text: line.text }) : null;
      if (shape && soft > 0.5 && !line.layered) shape = { ...shape, open: shape.open * 0.6 };
      const next = DATA.lines.find((l) => (l.layered || LEAD === name) && l.start > t && l.start - t < 0.22);
      if (!shape && next) shape = { open: 0.14 * ease(1 - (next.start - t) / 0.22), wide: 0.85, round: 0.5, teeth: 0 };
      let M = m === 'joy' && age > 0.15 && age < 0.9 ? { lids: name === 'girl' ? 0.9 : 0.75, happy: true, w: 1 } : m === 'wonder' || m === 'curious' ? { wide: true, w: 1 } : m === 'smile' ? { lids: name === 'girl' ? 0.18 : 0.1, w: 0.6 } : m === 'calm' ? { lids: name === 'boy' && t > 44.2 && t < 45.6 ? 0.55 : 0.2, w: 0.85 } : null;
      if (NOBLINK.some(([a, b]) => t > a && t < b) && !(M && M.lids > 0.5)) M = { ...(M || {}), wide: true, w: 1 };
      const feel = !shape && m === 'wonder' && age >= 0 && age < 1.0 && name === 'leo' ? { open: 0.2 * ease(min(age / 0.3, (1.0 - age) / 0.35)), wide: 0.8, round: 0.8, teeth: 0.05 } : null;
      P.face.pose(t, feel && feel.open > 0.08 ? feel : shape || { open: 0, wide: 0.9, round: 0, teeth: 0 }, null, this.renderer, M);
      const brow = { wonder: 0.9, curious: name === 'leo' ? 0.85 : 0.65, joy: 0.45, smile: 0.12, calm: 0 }[m] ?? 0.1;
      // real skin movement under the drawn lips: jaw with the vowel, rounding on "oo/oh", cheeks with smiles
      const open = shape ? shape.open : feel ? feel.open : 0;
      for (const b of P.brows) { const I = b.morphTargetInfluences; I[0] = brow + (sings ? 0.2 * (loud - 0.35) : 0) + (name === 'leo' ? 0.12 : 0); I[1] = min(1, open * 1.1); I[2] = shape ? (shape.round ?? 0) * min(1, open * 2.5) : 0; const ck = (k) => (k.m === 'joy' ? 0.85 : k.m === 'smile' ? 0.5 : k.m === 'wonder' ? 0.15 : 0.2); I[3] = min(1, mixN(ck(m0), ck(m1), mw) + (shape ? 0.15 * (shape.wide ?? 0) : 0)); }
    }
    this.poseExtras(t, solo);
    for (const name of NAMES) { const seen = !solo || solo.includes(name); const P = A[name]; for (const o of [P.holder, P.blob, P.bell, P.glint, P.scarf, P.hat]) if (o) o.visible = seen; }
  }

  /** 0..1: how far a character leans in to reach the hanging bell. */
  reachK(name, t) { const p = PICK[name]; const l = LIDT[name]; return max(ramp(t, p - 0.75, p - 0.25) * (1 - ramp(t, p + 0.15, p + 0.75)), 0.8 * ramp(t, l[0] - 0.5, l[0] - 0.1) * (1 - ramp(t, l[0] + 0.3, l[0] + 0.7))); }
  /** 0..1: the fist closing on the handle (open before the pick-up). */
  gripK(name, t) { return ramp(t, PICK[name] - 0.25, PICK[name]); }

  /** Before the pick-up the bell hangs from its hook and sways when its tone sounds; after it, the handle sits in the fist. */
  holdBell(P, name, ring, held, t) {
    const U = P.bell.userData;
    if (!held) {
      P.bell.position.copy(hookPoint(name, t)); P.bell.quaternion.identity();
      const breeze = 0.04 * sin(t * 1.1 + CAST[name].seed) + 0.6 * ring.swing;
      U.swing.quaternion.identity(); P.bell.rotation.set(0, 0, breeze * 0.35);
      U.clapper.rotation.set(0, 0, -ring.swing * 0.55);
    } else {
      const hand = P.b.rHand; const q = hand.getWorldQuaternion(Q()); const F = P.m.r.frame;
      const f = F.f.clone().applyQuaternion(q).normalize(); const n = F.n.clone().applyQuaternion(q).normalize();
      let up = f.clone().cross(n).normalize(); if (up.y < 0) up.negate();
      up.lerp(V(0, 1, 0), 0.7).normalize();
      const grip = P.palmOf('r').lerp(hand.getWorldPosition(V()), 0.2).addScaledVector(n, 0.017);
      const base = Q().setFromUnitVectors(V(0, 1, 0), up);
      P.bell.position.copy(grip); P.bell.quaternion.copy(base); U.swing.rotation.set(0, 0, 0);
      const forward = V(0, 0, 1).applyQuaternion(P.q); const axis = forward.applyQuaternion(base.clone().invert()).normalize();
      U.swing.quaternion.setFromAxisAngle(axis, ring.swing * 0.1);
      const still = STILL.some(([a, b]) => t > a + 0.6 && t < b);
      U.clapper.quaternion.setFromAxisAngle(axis, still ? 0 : -ring.swing * 0.55 + (P.walking ? 0.06 * sin(t * 7) * P.walking : 0));
    }
    // one tiny gleam at the lip for a moment when it rings
    P.bell.updateMatrixWorld(true); const k = ring.since / 0.22; const c = U.swing.localToWorld(V(U.r * 0.7, U.mouth + 0.01, U.r * 0.5));
    P.glint.position.copy(c); P.glint.material.opacity = 0; // no artificial sparkle: the polished brass has to show real reflections (rework, user item 53) P.glint.scale.setScalar(0.05 + 0.03 * (1 - min(1, k)));
  }

  /** Toymaker, Mommy with pram and Baby, and the kitten. Adults use the same planted-feet walk as the friends. */
  adult(P, spec, t, o = {}) {
    P.reset(); const G = this.gait(P, spec, t); P.place(G.root, G.ry); P.walking = G.walking; const crouch = o.crouch || 0;
    const hips = P.b.hips; const dy = G.bob - crouch * P.H * 0.3; const wp = hips.getWorldPosition(V()).add(V(0, dy, -crouch * P.H * 0.1).applyQuaternion(P.q)); hips.position.copy(hips.parent.worldToLocal(wp)); hips.updateMatrixWorld(true);
    const breathe = sin(t * 1.7 + 3); P.turn(P.b.spine, crouch * 0.38 + 0.012 * breathe, 0, 0.01 * sin(t * 0.6)); P.turn(P.b.spine1, crouch * 0.22, 0, 0); P.turn(P.b.spine2 || P.b.spine1, crouch * 0.08, 0, 0);
    P.legs(G.feet, V(0, 0.2, 1).applyQuaternion(P.q)); P.blob.position.set(G.root.x, 0.016, G.root.z);
    for (const s of ['l', 'r']) { const side = s === 'l' ? 1 : -1; const sh = P.b[s + 'Arm'].getWorldPosition(V()); const len = P.m[s].arm; const pole = V(side * 0.5, -0.8, -0.35);
      let target = o[s]; let palm = o[s + 'Palm'] || V(-side, 0, 0.15).applyQuaternion(P.q);
      if (!target) { let rel = [0.3, -0.62, 0.42]; if (o.wave && s === 'r') { const w = o.wave; const q2 = [0.55 + 0.12 * sin(t * 7), 0.15, 0.5]; rel = rel.map((x, i) => x + (q2[i] - x) * w); palm = V(0, 0.2, 1).applyQuaternion(P.q); } target = sh.clone().add(V(side * rel[0], rel[1], rel[2]).multiplyScalar(len).applyQuaternion(P.q)); }
      P.arm(s, target, { palm: palm.clone().normalize(), curl: o[s] ? 0.3 : 0.2, roll: 0.5, pole }); }
    const [yaw, pitch] = P.angles(o.look || V(P.holder.position.x + 1, 1.2, P.holder.position.z + 3)); P.look(yaw * 0.9, pitch * 0.85 - crouch * 0.55, 0.03 * sin(t * 0.4), 0); P.holder.updateMatrixWorld(true); if (P.scarf) this.dress(P);
    if (P.face) { P.face.pose(t, { open: 0.0, wide: 1.0, round: 0, teeth: 0 }, null, this.renderer, o.joy ? { lids: 0.5, happy: true, w: 1 } : { lids: 0.12, w: 0.7 }); for (const b of P.brows || []) { const I = b.morphTargetInfluences; I[0] = o.joy ? 0.5 : 0.15; I[1] = 0; I[2] = 0; I[3] = o.joy ? 0.9 : 0.6; } }
  }
  poseExtras(t, solo) {
    const A = this.actors; const inW = (w) => w.some(([a, b]) => t >= a && t < b);
    // ---- the gift boxes, lids and the Toymaker's hands ----
    const bx = this.set.shop.boxes; for (const n of NAMES) { const B = bx[n]; B.grp.position.copy(boxPos(n, t)); const lp = lidPos(n, t); B.lid.position.set(lp.x - B.grp.position.x, lp.y - B.grp.position.y, lp.z - B.grp.position.z); B.lid.rotation.z = -0.35 * clamp01((lp.y - (BENCH.top + 0.1 + BOXP[n].h)) / 0.06); }
    if (this.toy) { const P = this.toy; const crouch = ramp(t, 2.0, 3.2) * (1 - ramp(t, 16.8, 18.2)); const o = { crouch, joy: t > 8.7 && t < 17 };
      // slide: both palms on the two sides of the box that is moving
      for (const n of NAMES) { const [a, c] = SLIDE[n]; if (t > a - 0.7 && t < c + 0.5) { const b = boxPos(n, t); const w = BOXP[n].w, h = BOXP[n].h; const k = ramp(t, a - 0.7, a - 0.2) * (1 - ramp(t, c + 0.1, c + 0.5)); const sh = P.b.rArm.getWorldPosition(V()); const rest = (z) => V(BX[0] - 0.05, BENCH.top + 0.1, z);
          o.r = rest(b.z + w / 2 + 0.05).lerp(V(b.x, b.y + h * 0.55, b.z + w / 2 + 0.028), k); o.l = rest(b.z - w / 2 - 0.05).lerp(V(b.x, b.y + h * 0.55, b.z - w / 2 - 0.028), k); o.rPalm = V(0, 0, -1); o.lPalm = V(0, 0, 1); } }
      if (!o.r && t > 6.8 && t < 8.6) o.wave = ramp(t, 6.8, 7.2) * (1 - ramp(t, 8.2, 8.6));
      if (!o.r && t > 46.5 && t < 52) o.wave = ramp(t, 47.5, 48.0) * (1 - ramp(t, 51.0, 52.0));
      const who = t < 8 ? 'leo' : t < 12 ? 'girl' : t < 16.5 ? 'boy' : t < 33 ? 'girl' : t < 40 ? 'leo' : 'girl'; o.look = A[who].headPoint();
      this.adult(P, TOY_MOVES, t, o); P.holder.visible = P.blob.visible = inW(AMBIENT.toy); if (P.scarf) P.scarf.visible = P.holder.visible; if (P.hat) P.hat.visible = P.holder.visible; }
    if (this.mom) { const P = this.mom; const M = this.mark(MOM_MOVES, t); const pf = V(sin(M.ry ?? 0), 0, cos(M.ry ?? 0));
      const spec = MOM_MOVES; const G0 = this.gait(P, spec, t);
      // the pram rolls 0.62 m in front of her, wheels turning with the distance she has walked
      const ry = G0.ry; const f = V(sin(ry), 0, cos(ry)); const handle = G0.root.clone().addScaledVector(f, 0.62 - 0.5);
      const pp = G0.root.clone().addScaledVector(f, 0.62 + 0.5 - 0.0); this.pram.group.position.set(pp.x, 0, pp.z); this.pram.group.rotation.y = ry; const dist = this.walked(spec, t); for (const { w, r } of this.pram.wheels) w.rotation.x = dist / r;
      const hp = (s) => this.pram.group.localToWorld(V(s * 0.17, 0.86, -0.5));
      const o = { r: hp(-1), l: hp(1), rPalm: V(0, -1, 0), lPalm: V(0, -1, 0), look: t < 14.6 ? V(pp.x, 0.6, pp.z) : t < 50 ? V(-7.5, 1.0, -5.0) : V(-0.6, 1.1, -3.3), joy: t > 47 && t < 55 }; this.adult(P, spec, t, o);
      const vis = inW(AMBIENT.mom); P.holder.visible = P.blob.visible = vis; if (P.scarf) P.scarf.visible = vis; this.pram.group.visible = vis;
      if (this.baby) { const B = this.baby; B.reset(); B.place(this.pram.group.localToWorld(V(0, 0.47, 0.12)), ry + PI); const hh = B.b.hips; const w2 = hh.getWorldPosition(V()); B.holder.position.y += 0.0; B.holder.updateMatrixWorld(true);
        B.legs({ l: { p: this.pram.group.localToWorld(V(0.06, 0.62, 0.34)), pitch: 0 }, r: { p: this.pram.group.localToWorld(V(-0.06, 0.62, 0.34)), pitch: 0 } }); B.look(sin(t * 0.4) * 0.3, 0.1, 0.05 * sin(t * 0.7), 0); B.holder.updateMatrixWorld(true);
        if (B.face) { B.face.pose(t, { open: 0, wide: 1, round: 0, teeth: 0 }, null, this.renderer, t > 47.5 ? { lids: 0.4, happy: true, w: 1 } : { lids: 0.1, w: 0.7 }); }
        B.holder.visible = B.blob.visible = vis; B.blob.visible = false; } }
    if (this.kitten) { const K = this.kitten; K.pose(this.kittenStory, t, this); K.holder.position.y += 0.47; K.blob.visible = false; }
  }
  walked(spec, t) { this.mark(spec, t); let d = 0; for (const s of spec.path || []) { if (s.t0 >= t) break; d += s.D * ease(clamp01((t - s.t0) / (s.t1 - s.t0))); } return d; }

  /** Scarf on the neck, the tail lying on the left chest; Boy's beanie on his head. */
  dress(P) {
    const neck = P.b.neck || P.b.spine2; const headB = P.b.head;
    const hp = headB.getWorldPosition(V()); const np = neck.getWorldPosition(V()); const cq = (P.b.spine2 || neck).getWorldQuaternion(Q());
    const chest = cq.clone().multiply(P.m.chestRest); const hq = headB.getWorldQuaternion(Q()).multiply(P.m.headRestInv);
    P.scarf.position.copy(np.clone().lerp(hp, SCARF.k)).add(V(0, SCARF.dy * P.m.headR, SCARF.dz * P.m.headR).applyQuaternion(chest)); P.scarf.quaternion.copy(chest);
    P.scarf.updateMatrixWorld(true);
    if (P.hat) { P.hat.position.copy(hp).add(V(0, HAT.dy * P.m.headR, HAT.dz * P.m.headR).applyQuaternion(hq)); P.hat.quaternion.copy(hq); }
  }

  /** Shot camera: from → to (eye) looking look → look2. With `track` the points are offsets from a walking character (or the group). */
  camera(cam, shot, u, D) {
    const c = shot.camera?.bells5 || {}; const k = ease((u / max(0.1, D) - (c.hold || 0)) / (1 - (c.hold || 0))); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    let pos = mix(c.from || [0, 1.15, 4.4], c.to); let lk = mix(c.look || [0, 0.75, -0.4], c.look2);
    if (c.track) { const t = (shot.start_override ?? 0) + u; const o = c.track === 'group' ? NAMES.reduce((s, n) => s.add(this.rootAt(n, t)), V()).multiplyScalar(1 / 3) : this.rootAt(c.track, t); pos.add(o); lk.add(o); }
    cam.fov = (c.fov || 38) + ((c.fov2 || c.fov || 38) - (c.fov || 38)) * k; cam.near = 0.03; cam.updateProjectionMatrix();
    cam.position.copy(pos); cam.lookAt(lk); cam.updateMatrixWorld(true);
    return { look: lk, d: pos.distanceTo(lk) };
  }
}

/** Facing during a walk: on longer walks the body turns part of the way toward where it is going, never when that is behind. */
function shownRy(M) {
  const heading = atan2(M.to[0] - M.from[0], M.to[1] - M.from[1]); const turnW = clamp01(min(M.k / 0.22, (1 - M.k) / 0.25)); const turnBy = atan2(sin(heading - M.ry), cos(heading - M.ry));
  return M.ry + turnBy * 0.8 * ease(turnW) * clamp01((M.D - 0.3) / 0.4) * (1 - ease((abs(turnBy) - 1.6) / 0.8));
}
