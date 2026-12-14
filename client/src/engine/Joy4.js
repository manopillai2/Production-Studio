// Episode 56 v4: Joy3.js with a "life" layer against the robot feel (idle arm poses, weight shifts, chest follows the eyes,
// springy gestures with bent elbows and an uneven second hand, a dance style per child) and child expressions, on the
// younger-faced v4 cast. Opt-in: shots with setting.joy4. Joy3.js stays as delivered (preview v3).
// One continuous stage; every pose is a pure function of song time.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, D2R } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { buildJoy2 } from './Joy2Set.js';
import { loadTextures } from './Joy2Nature.js';
import { Deer } from './Joy2Deer.js';
import { walkY } from './Joy1World.js';
import DATA from './joy1-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor } = Math;
const BEAT = 0.673; const BEAT0 = 0.084;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bumps = (t, times, len = 0.4) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);
const beat = (t) => abs(sin(PI * (t - BEAT0) / BEAT));
const span = (t, a, b, edge = 0.4) => pulse(t, a, b, edge);

// ------------------------------------------------------------------ journeys (plan headings: 0 north, 90 east)
const pt = (x, z) => [x, walkY(x, z), z];
const dense = (from, pts) => { const out = []; let p = from; for (const q of pts) { const n = max(1, Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.25)); for (let i = 1; i <= n; i++) out.push(pt(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)); p = q; } return out; };
/** start [x,z], walks [[a, b, [x,z]...]] or ['jump', a, b, [x,z] from, [x,z]...], faces [[t, planDeg, dur]] */
function journey(start, walks, faces) {
  let at = start; const list = [];
  for (const w of walks) {
    if (w[0] === 'jump') { const [, a, b, from, ...pts] = w; list.push({ a, b, jump: pt(...from), pts: dense(from, pts) }); at = pts.at(-1); }
    else { const [a, b, ...pts] = w; list.push({ a, b, pts: dense(at, pts) }); at = pts.at(-1); }
  }
  return new Journey(pt(...start), list, preTurn(list, pt(...start), faces).map(([t, d, dur]) => [t, 180 - d, dur]));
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
    const deg = atan2(ahead[0] - pts[0][0], -(ahead[2] - pts[0][2])) / D2R;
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
const PATHP = [[6.7, -7.8], [6.8, -11], [5.2, -13.8], [3.2, -15.6], [1.6, -16.6]];
const off = (dx) => PATHP.map(([x, z], i) => (i < 4 ? [x + dx, z] : [x + dx * 0.5, z]));
const CRADLE = V(0, 1.45, -20.4);

const J = {
  mira: journey([4.66, -14.29], [
    [0.2, 10.2, [3.2, -15.6], [2.0, -17.0], [0.9, -18.3]], [11.4, 14.3, [0, -19.25]],
    [28.0, 33.3, [0.4, -16.3]], 
    [95.9, 101.9, [0, -19.25]], [204.6, 205.5, [0.05, -19.22]], [211.8, 212.8, [0, -19.25]],
    [254.2, 261.8, [0, -16.1]],
  ], [[0, 320], [10.3, 340, 0.8], [25.8, 180, 2.1], [86, 180], [91, 120, 0.8], [96.8, 300], [101.9, 0, 0.8], [112.6, 180, 2.0], [129.0, 0, 2.0], [161.2, 180, 1.9], [192.6, 0, 2.1], [205.5, 345, 0.5], [213, 0], [261.2, 180, 1.0]]),
  kai: journey([2.0, 20.4], [
    [52.6, 56.8, [0, 20.2]], [56.8, 59.35, [0, 18.95]],
    ['jump', 59.46, 64.4, [6.6, -3.5], [6.6, -6.2]], [68.2, 96.0, ...off(0.3), [-0.3, -17.0]],
    [97.3, 102.3, [-0.575, -19.4]], [194.9, 196.0, [-0.45, -19.3]], [206.2, 206.7, [-0.3, -19.31]], [211.6, 212.6, [-0.575, -19.4]],
    [254.4, 261.6, [-0.7, -16.2]],
  ], [[0, 355], [43, 280, 0.8], [45, 0, 0.8], [58.9, 355], [59.45, 0, 0.01], [64.4, 180, 1.2], [96.4, 300], [102.4, 30, 0.8], [113, 180, 2.0], [128.9, 30, 2.0], [161.4, 180, 1.9], [192.8, 30, 2.1], [196, 15, 0.6], [197, 310, 0.8], [204.8, 15, 0.8], [213, 30], [249.6, 100, 1.2], [261.2, 180, 1.0]]),
  ren: journey([-2.5, 12.0], [
    [43.9, 57.3, [-0.6, 12.0], [0, 12.6], [0, 17.8]], [57.4, 59.35, [0, 18.35]],
    ['jump', 59.46, 64.2, [5.8, -3.6], [5.8, -6.1]], [69.8, 96.5, ...off(-0.45), [0.3, -17.8], [-0.9, -17.6]],
    [96.6, 102.0, [-1.0, -19.83]], [254.3, 261.4, [-1.4, -16.4]],
  ], [[0, 5], [33.3, 30, 0.8], [44.5, 180, 0.8], [59.45, 0, 0.01], [63.9, 180, 1.2], [96.4, 320], [101.8, 60, 0.8], [112.9, 180, 2.0], [128.95, 60, 2.0], [161.35, 180, 1.9], [192.7, 60, 2.1], [249.7, 110, 1.2], [261.2, 180, 1.0]]),
  anaya: journey([-9.0, 4.0], [
    ['jump', 59.46, 64.3, [3.6, -4.3], [5.0, -6.4]], [72.4, 96.4, ...off(0.35), [1.6, -17.1]],
    [97.2, 102.2, [1.0, -19.83]], [254.6, 261.2, [1.4, -16.4]],
  ], [[0, 20], [59.45, 0, 0.01], [64, 180, 1.2], [96.4, 340], [102.3, 300, 0.8], [113, 180, 2.0], [129.0, 300, 2.0], [161.45, 180, 1.9], [192.9, 300, 2.1], [249.8, 100, 1.2], [261.2, 180, 1.0]]),
  lumi: journey([10.8, 3.5], [
    ['jump', 59.46, 63.96, [9.9, -6.4], [7.4, -6.4]], [70.4, 96.6, ...off(-0.05), [0.9, -17.4]],
    [97.4, 102.4, [0.575, -19.4]], [254.8, 261.9, [0.7, -16.2]],
  ], [[0, 336], [59.45, 0, 0.01], [64, 180, 1.2], [96.5, 330], [102.5, 330, 0.8], [112.8, 180, 2.0], [128.9, 330, 2.0], [161.3, 180, 1.9], [175.4, 140, 0.8], [176.9, 180, 0.8], [192.6, 330, 2.1], [249.5, 110, 1.5], [261.2, 180, 1.0]]),
  mary: journey([-1.25, -20.9], [], [[0, 110]]),
  joseph: journey([1.35, -21.2], [], [[0, 240], [161.4, 225, 1], [247, 200, 1.5]]),
  pip: journey([5.5, -13.9], [
    [0.6, 10.6, [3.9, -15.4], [2.6, -17.0], [1.9, -18.5], [1.6, -18.9]], [29.0, 33.4, [1.35, -16.0]],
    [76.5, 82.5, [3.2, -15.6], [5.2, -13.8]], [84.0, 94.5, [3.2, -15.6], [1.9, -17.6]],
    [96.9, 101.5, [1.9, -20.2]], [190.0, 196.0, [2.2, -23.0], [1.5, -26.6]],
    [240.0, 246.0, [2.0, -23.0], [1.7, -20.0], [0.95, -19.05]], [255.0, 261.0, [2.2, -16.9]],
  ], [[0, 300], [33.4, 200], [82.5, 0, 0.6], [101.5, 240], [196, 180], [246, 300, 0.8], [261, 180, 0.8]]),
};
const KIDS = ['mira', 'kai', 'ren', 'anaya', 'lumi'];

// ------------------------------------------------------------------ hand targets, in arm lengths from the shoulder (x out to that side, y up, z forward)
const rel = (x, y, z) => (A, side, m) => {
  const sh = A.pos(`${side}Arm`); const p = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm));
  const head = A.headPoint(); // never through the big head: keep high hands outside it, low-front hands in front of the chest
  if (p.y > head.y - A.headHalf) { const lat = A.dir(m, 0, 0); const c = p.clone().sub(head).dot(lat); if (c < A.headHalf * 1.18) p.addScaledVector(lat, A.headHalf * 1.18 - c); }
  return p;
};
const fromHead = (x, y, z) => (A, side, m) => A.headPoint().add(A.dir(m, 0, 0).multiplyScalar(x * A.headHalf)).add(V(0, y * A.headHalf, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.headHalf));
const chest = (x, dy, z) => (A, side, m) => A.pos('Spine2').add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, dy, 0)).add(A.dir(0, 0, 1).multiplyScalar(z + A.belly));
const world = (p) => () => p.clone();
const G = {
  joy: rel(0.55, 0.78, 0.22),
  heart: chest(0.025, -0.01, 0.03),
  room: rel(0.82, 0.02, 0.42),
  nature: (A, side, m, t, u) => rel(lerp(0.4, 0.72, u) + 0.03 * sin(t * 4.6 + m), lerp(-0.55, 0.8, u), 0.34)(A, side, m),
  call: fromHead(0.55, -0.6, 1.02),
  listen: fromHead(1.16, -0.05, 0.1),
  point: rel(0.45, 0.4, 0.82),
  wave: (A, side, m, t) => rel(0.62 + 0.2 * sin(2 * PI * (t - BEAT0) / BEAT), 0.55, 0.18)(A, side, m),
  clap: (A, side, m, t) => chest(0.02 + 0.09 * beat(t * 2), 0.02, 0.1)(A, side, m),
  chin: fromHead(0.12, -1.15, 1.0),
  palms: rel(0.05, -0.35, 0.55),
  offer: rel(0.02, -0.12, 0.82),
  cheeks: fromHead(0.75, -0.55, 0.85),
  posy: chest(0.02, 0.02, 0.09),
  folded: (A, side, m) => chest(-0.07, -0.04 + (m > 0 ? 0.03 : 0), 0.04)(A, side, m),
  nose: fromHead(0.1, -0.55, 1.12),
  cap: fromHead(1.3, 0.2, 0.55),
};
// per character: [from, to, gesture, 'L' | 'R' | 'B' (both)]
const both = (a, b, g) => [a, b, g, 'B'];
const L = (a, b, g) => [a, b, g, 'L'];
const R = (a, b, g) => [a, b, g, 'R'];
const kids = (list, who = KIDS) => (n) => (who.includes(n) ? list : []);
const COMMON = [ // pass 2 and 3, the same words get the same gestures
  both(102.0, 102.1, G.heart), both(106.5, 109.4, G.heart),
  both(123.4, 126.4, G.call), [126.6, 127.8, G.listen, 'R'], both(127.7, 128.9, G.joy),
  both(155.9, 159.9, G.heart), both(160.35, 161.3, G.joy),
  both(162.85, 164.0, G.joy), both(164.4, 166.6, G.room), both(170.5, 171.9, G.heart), both(173.9, 175.1, G.room),
  both(183.8, 187.8, G.nature), both(187.9, 189.1, G.call), [189.2, 190.5, G.listen, 'R'], both(191.7, 192.6, G.joy),
  both(279.4, 283.6, G.joy),
];
const PASS2 = [both(115.3, 116.6, G.joy)];
const HANDS = {
  mira: [both(10.34, 11.6, G.joy), both(14.0, 16.2, G.chin), both(21.4, 23.2, G.heart), both(23.7, 24.8, G.room), both(24.85, 27.0, G.nature),
    both(37.2, 38.8, G.call), [38.9, 40.5, G.listen, 'R'], both(41.5, 42.8, G.joy), R(64.0, 69.6, G.wave), ...PASS2, ...COMMON,
    both(175.9, 177.0, G.nature), both(177.0, 178.4, G.joy), both(196.9, 204.4, G.folded), L(208.4, 210.6, 'hug'), R(208.4, 210.6, 'hug'),
    R(262.2, 268.0, G.wave)],
  kai: [R(46.4, 48.2, G.cap), R(55.3, 56.7, G.joy), R(64.8, 65.9, G.wave), R(65.9, 66.0, G.wave), ...PASS2, ...COMMON,
    both(176.0, 177.0, G.nature), both(177.0, 178.4, G.joy), both(197.0, 204.6, G.folded), L(208.4, 210.6, 'hug'), R(208.4, 210.6, 'hug'),
    R(262.4, 268.0, G.wave), R(33.0, 33.1, G.cap)],
  ren: [both(33.9, 35.0, G.joy), both(38.9, 40.3, G.call), R(57.5, 59.0, G.offer), R(64.9, 65.9, G.wave), ...PASS2, ...COMMON,
    both(176.0, 177.0, G.nature), both(177.0, 178.4, G.joy), R(262.5, 268.0, G.wave)],
  anaya: [both(33.25, 34.6, G.joy), R(41.0, 41.9, G.nose), R(64.7, 65.9, G.wave), both(115.3, 116.6, G.joy), ...COMMON,
    both(176.0, 177.0, G.nature), both(177.0, 178.4, G.joy), R(262.3, 268.0, G.wave)],
  lumi: [both(35.5, 36.6, G.joy), both(38.9, 40.3, G.call), both(41.5, 42.8, G.joy), R(64.9, 65.9, G.wave), both(110.8, 112.4, G.palms), ...PASS2, ...COMMON.filter((g) => g[0] !== 173.9),
    both(169.9, 170.9, G.clap), R(175.5, 177.0, G.point), both(177.0, 178.4, G.joy), both(208.9, 210.4, G.clap), both(241.0, 242.6, G.cheeks),
    R(251.2, 252.6, G.point), both(253.0, 254.0, G.clap), both(262.3, 268.0, G.wave)],
  mary: [both(170.5, 171.9, G.heart)],
  joseph: [both(170.5, 171.9, G.heart)],
};
// holding hands in the arc: everyone takes the point midway to each neighbour
const HOLD = [[149.6, 156.2], [214.0, 236.0], [268.4, 279.2]];
const ARC = ['ren', 'kai', 'mira', 'lumi', 'anaya']; // west to east along the arc
const holdK = (t) => HOLD.reduce((m, [a, b]) => max(m, span(t, a, b, 0.6)), 0);

// ------------------------------------------------------------------ posture
const down = (t, list, inT = 1.0, outT = 1.0) => list.reduce((m, [a, b]) => max(m, ramp(t, a, a + inT) * (1 - ramp(t, b, b + outT))), 0);
const KNEEL = {
  mira: [[16.36, 20.16], [102.6, 112.3], [131.3, 145.5], [205.6, 210.6], [236.0, 248.5]],
  kai: [[102.8, 112.3], [131.2, 145.5], [206.8, 210.6], [236.1, 248.6]],
  ren: [[102.46, 112.3], [131.1, 145.6], [194.9, 210.6], [236.2, 248.7]],
  anaya: [[102.95, 112.4], [131.4, 145.7], [195.0, 210.7], [236.3, 248.8]],
  lumi: [[103.1, 112.8], [131.6, 145.8], [195.1, 210.8], [236.4, 248.9]],
};
const CROUCH = { mira: [[28.0, 28.0, 0], [87.9, 88.8, 0.3]], ren: [[42.3, 43.2, 0.3]], anaya: [[39.1, 40.6, 0.32]] };

// ------------------------------------------------------------------ faces
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const blinks = (t, seed) => { const i = floor(t / 3.7); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.7 + noise(k, seed) * 2.4; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const SMILE = { mira: 0.62, kai: 0.52, ren: 0.46, anaya: 0.6, lumi: 0.72, mary: 0.52, joseph: 0.46 };
const WONDER = [[10.4, 12.6], [100.2, 102.2], [158.4, 163.0], [175.3, 177.2], [240.3, 243.2], [249.8, 253.0]];
/** a child's face: always doing something, open and big enough to read in a wide shot */
function faceOf(t, seed, n, { joy = 0, sad = 0, wonder = 0, tender = 0, hello = 0, cross = 0, voice = 0, mouth = null }) {
  const i = floor(t / 6.3); const twice = i * 6.3 + 1.5 + noise(i, seed + 9) * 3; // now and then a double blink
  const shut = max(blinks(t, seed), noise(i, seed + 4) > 0.55 ? max(hit(t, twice, 0.17), hit(t, twice + 0.24, 0.17)) : 0);
  const kid = KIDS.includes(n) ? 1 : 0.6;
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = clamp((SMILE[n] + held(t, seed + 5, 3.1) * 0.14 + joy * 0.45 + hello * 0.3 + tender * 0.05) * (1 - talk * 0.22) * (1 - sad) * (1 - cross * 0.8) * (1 - wonder * 0.45));
  const asym = held(t, seed + 8, 4.4) * 0.07;
  const lift = voice * (0.34 + 0.1 * held(t, seed + 6, 1.7)); // brows ride the voice
  const w = {
    eyeBlinkLeft: max(shut, sad * 0.24), eyeBlinkRight: max(shut, sad * 0.24),
    eyeSquintLeft: (0.05 + joy * 0.42 + tender * 0.12) * (1 - wonder), eyeSquintRight: (0.05 + joy * 0.42 + tender * 0.12) * (1 - wonder),
    cheekSquintLeft: (0.15 + joy * 0.55 + hello * 0.2) * (1 - sad), cheekSquintRight: (0.15 + joy * 0.55 + hello * 0.2) * (1 - sad),
    eyeWideLeft: clamp(wonder * 0.65 + hello * 0.22) * kid, eyeWideRight: clamp(wonder * 0.65 + hello * 0.22) * kid,
    browOuterUpLeft: clamp(0.12 + wonder * 0.6 + joy * 0.32 + hello * 0.45 + lift) * (1 - sad) * (1 - cross), browOuterUpRight: clamp(0.12 + wonder * 0.6 + joy * 0.32 + hello * 0.45 + lift + asym) * (1 - sad) * (1 - cross),
    browInnerUp: clamp(0.05 + wonder * 0.55 + tender * 0.26 + lift * 0.55 + sad * 0.9), browDownLeft: cross * 0.45, browDownRight: cross * 0.45,
    mouthSmileLeft: clamp(sm * (1 + asym)), mouthSmileRight: clamp(sm * (1 - asym)), mouthFrownLeft: clamp(sad * 0.65 + cross * 0.3), mouthFrownRight: clamp(sad * 0.65 + cross * 0.3),
    jawOpen: clamp(wonder * 0.12 * kid + joy * (0.05 + 0.05 * abs(sin(t * 10 + seed)))), viseme_O: wonder * 0.2 * kid, viseme_U: cross * 0.3,
  };
  if (mouth) { Object.assign(w, mouth); w.viseme_O = mouth.viseme_O || 0; w.viseme_U = mouth.viseme_U || 0; }
  return w;
}
const JOY = [10.9, 19.42, 33.6, 42.0, 55.9, 101.0, 110.9, 128.2, 144.9, 160.7, 163.4, 175.6, 208.9, 227.4, 252.5];
const SAD = { kai: [[45.0, 55.5, 0.75], [195.5, 204.8, 0.7]], mira: [[195.5, 204.2, 0.7]], lumi: [[110.6, 142.2, 0.7], [195.8, 208.5, 0.3]] };
const SURPRISE = [[10.6, 11.4], [100.4, 101.0], [160.5, 161.4]];
/** who is singing: windows from PLAN-B section 3 */
const SINGS = {
  mira: [[10.5, 43.2], [59.4, 75.6], [96.6, 228.2]], kai: [[35.3, 75.6], [96.6, 228.2]], ren: [[34.2, 75.6], [96.6, 228.2]],
  anaya: [[33.5, 43.2], [59.4, 75.6], [96.6, 228.2]], lumi: [[35.7, 43.2], [59.4, 75.6], [96.6, 228.2]], mary: [[161.4, 228.2]], joseph: [[161.4, 228.2]],
};

// ------------------------------------------------------------------ gaze: [from t, target] (a name = that character's head, an array = a point)
const knoll = [0, 2.6, -21];
const FIELD = [-9, 0.6, 4]; const WATER = [-2, 0, 15.5]; const ROCKS = [3.6, 1, 22]; const HILL = [17, 3, 6]; const PLAIN = [-1, 0.6, 40]; const SKY = [-18, 30, -90]; const CROWN = [0, 6.5, -23]; const BABY = [-0.15, 1.45, -20.4]; const VALLEY = [0, 1.4, 6];
const PLACE = (n) => [[119.6, FIELD], [120.4, WATER], [121.5, ROCKS], [122.1, HILL], [122.95, PLAIN], [123.4, n === 'lumi' || n === 'mira' ? VALLEY : VALLEY]];
const SWEEP = [[183.9, FIELD], [184.6, WATER], [185.8, ROCKS], [186.3, HILL], [187.2, PLAIN], [187.9, VALLEY]];
const LATE = [[96.7, BABY], [113.0, VALLEY], ...PLACE(''), [129.0, BABY], [152.0, CROWN], [156.6, BABY], [160.3, CROWN], [161.4, VALLEY], ...SWEEP, [190.6, CROWN], [192.6, BABY], [216.2, CROWN], [219.9, BABY]];
const GAZE = {
  mira: [[0, [2, 1, -17]], [4.0, 'pip'], [5.2, [0.5, 1.6, -20]], [10.6, 'mary'], [11.6, BABY], [18.8, 'mary'], [19.4, BABY], [24.0, 'mary'], [24.85, CROWN], [26.5, VALLEY], [33.58, FIELD], [34.3, WATER], [35.36, ROCKS], [35.85, HILL], [36.9, PLAIN], [38.9, VALLEY], [64, [5.8, 1, -6]], [69.6, 'ren'], [76, VALLEY], [86.2, [0.25, 1, -17.4]], [89.4, [5, 1, -12]], [96.9, BABY], [97.0, 'ren'], [98.2, BABY], ...LATE.slice(1).filter(([t]) => t < 195), [194.3, 'kai'], [196.8, [4, 1.5, -19]], [204.2, 'kai'], [211, BABY], [216.2, CROWN], [219.9, BABY], [228.2, 'anaya'], [231, BABY], [240.5, 'robin'], [246, 'pip'], [249.6, 'doe'], [255, VALLEY], [262, 'cam']],
  kai: [[0, knoll], [33.5, [0, 3, -20]], [42.2, 'ren'], [45.0, [0, 0.4, 19.2]], [50.2, 'ren'], [51.8, [0, 0.3, 19.2]], [52.9, 'ren'], [55.5, [0, 0.6, 19.2]], [57.6, 'ren'], [64, 'ren'], [66, [5, 1, -12]], [69.7, 'mira'], [72, [2, 1.5, -18]], ...LATE.filter(([t]) => t < 194), [194.5, 'mira'], [196.8, [-4, 1.5, -19]], [204.6, 'mira'], [211, BABY], [216.2, CROWN], [219.9, BABY], [228.2, 'mira'], [231, BABY], [240.5, 'robin'], [249.6, 'doe'], [255, VALLEY], [262, 'cam']],
  ren: [[0, knoll], [40.9, [-2, 0, 12.6]], [43.5, [0, 0.5, 17]], [47, 'kai'], [55.9, [0, 0.8, 19.2]], [57.4, 'kai'], [64, 'kai'], [64.6, 'mira'], [66, [5, 1, -12]], [69.7, 'mira'], [72, [2, 1.5, -18]], ...LATE, [228.2, 'kai'], [231, BABY], [240.5, 'robin'], [246, BABY], [249.6, 'doe'], [255, VALLEY], [262, 'cam']],
  anaya: [[0, [-9, 0.2, 4.4]], [33.5, knoll], [38.8, [-9, 0.1, 4.4]], [41.9, knoll], [64, 'ren'], [64.6, 'mira'], [66, [5, 1, -12]], [74.7, 'mira'], [77, [2, 1.5, -18]], ...LATE.filter(([t]) => t < 129), [129.0, BABY], [135.2, 'lumi'], [136.3, [1.0, 1.1, -19.6]], [138.0, 'lumi'], [141, 'lumi'], [143, BABY], ...LATE.filter(([t]) => t >= 152), [228.2, 'lumi'], [231, BABY], [240.5, 'robin'], [249.6, 'doe'], [255, VALLEY], [262, 'cam']],
  lumi: [[0, [12, 1, 2]], [35.7, knoll], [64, 'kai'], [64.6, 'mira'], [66, [5, 1, -12]], [69.7, 'mira'], [72, [2, 1.5, -18]], ...LATE.filter(([t]) => t < 110), [110.8, [0.57, 1.3, -19.2]], [113.2, VALLEY], ...PLACE('lumi'), [129.0, [-0.3, 1.0, -19.8]], [141.0, 'anaya'], [144, BABY], ...LATE.filter(([t]) => t >= 152 && t < 175), [175.4, SKY], [177.3, VALLEY], ...SWEEP, [190.6, CROWN], [192.6, BABY], [196, 'kai'], [209, 'mira'], [211, BABY], [216.2, CROWN], [219.9, BABY], [228.2, 'ren'], [231, BABY], [240.5, 'robin'], [246.5, 'pip'], [249.6, 'doe'], [255, VALLEY], [262, 'cam']],
  mary: [[0, BABY], [10.9, 'mira'], [14, BABY], [18.8, 'mira'], [21, BABY], [24, 'mira'], [30, BABY], [101, 'mira'], [105.8, 'ren'], [108, BABY], [144.7, 'lumi'], [147, BABY], [161.4, 'mira'], [164, BABY], [170, 'lumi'], [173, BABY], [208.8, 'mira'], [211, BABY], [240.5, 'robin'], [246, BABY], [250, 'doe'], [262, 'ren']],
  joseph: [[0, BABY], [9.0, 'mira'], [30, BABY], [93.4, 'ren'], [94.5, 'kai'], [95.6, 'anaya'], [96.5, 'lumi'], [100, BABY], [161.4, 'mira'], [175.3, SKY], [178, 'kai'], [184, BABY], [208.8, 'mira'], [212, BABY], [247, 'doe'], [262, 'mira']],
};

export class Joy4Stage {
  static async create() {
    const url = (n) => `/media/episode-56-cast-v4/${n}.glb`;
    const names = ['mira', 'kai', 'ren', 'anaya', 'lumi', 'mary', 'joseph'];
    const people = await Promise.all(names.map(async (n) => {
      const g = await loadGLTF(url(n));
      const info = await (await fetch(`/media/episode-56-cast-v4/${n}.head.json`)).json();
      const a = new Person(clone(g.scene), n);
      a.k = 1; a.height = info.modelHeight; a.headHalf = info.headHalfDepth * 1.12; a.belly = 0.072 * info.modelHeight * (n === 'joseph' || n === 'mary' ? 0.85 : 1);
      const P = a.restPos;
      a.thigh = P.LeftUpLeg.distanceTo(P.LeftLeg); a.shin = P.LeftLeg.distanceTo(P.LeftFoot); a.leg = a.thigh + a.shin; a.jointY = P.LeftUpLeg.y;
      a.palmSign = {};
      for (const [side, m] of [['Left', 1], ['Right', -1]]) {
        const across = P[`${side}HandPinky1`].clone().sub(P[`${side}HandIndex1`]); const along = P[`${side}HandMiddle1`].clone().sub(P[`${side}Hand`]);
        a.palmSign[side] = across.cross(along).dot(V(-m * 0.5, -1, 0)) > 0 ? 1 : -1;
      }
      a.ankle = P.LeftFoot.y; a.hipY = P.Hips.y; a.hipX = abs(P.LeftUpLeg.x); a.arm = P.LeftArm.distanceTo(P.LeftForeArm) + P.LeftForeArm.distanceTo(P.LeftHand);
      const top = info.headCentreY;
      a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => {
        if (!o.isMesh) return;
        for (const m of [].concat(o.material)) {
          m.metalness = 0; if (m.map) m.map.anisotropy = 8; m.envMapIntensity = 0.85;
          if (/body|young_|skin|middle/i.test(m.name)) { m.roughness = 0.62; m.emissive?.set('#2a0d06'); m.emissiveIntensity = 0.22; } // a little warmth under the skin
          if (/eye/i.test(m.name) && !/brow|lash/i.test(m.name)) { m.roughness = 0.08; m.envMapIntensity = 1.4; }
          else if (!/body|young_|skin|middle|hair|brow|lash|teeth|tongue/i.test(m.name)) { m.roughness = Math.max(m.roughness, 0.88); m.envMapIntensity = 0.55; } // cloth, not plastic
        }
      });
      return a;
    }));
    const s = new Joy4Stage();
    const [tex, babyGltf] = await Promise.all([loadTextures(), loadGLTF(url('baby'))]);
    s.hdr = tex.sky;
    s.set = buildJoy2({ tex, baby: babyGltf.scene }); s.group = s.set.group;
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    for (const a of people) s.group.add(a.holder);
    s.pets = { pip: await Actor.load(url('pip'), 'pip') }; s.group.add(s.pets.pip.holder); firmBelly(s.pets.pip);
    s.deer = { doe: new Deer({ scale: 0.9, coat: '#96704e', pale: '#eadfcb', seed: 5 }), fawn: new Deer({ scale: 0.58, coat: '#a8744a', pale: '#f3e8d4', seed: 9, spots: true }) };
    for (const d of Object.values(s.deer)) s.group.add(d.group);
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    return s;
  }

  environment(pmrem) { this.envMap = pmrem.fromEquirectangular(this.hdr).texture; }

  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {};
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.6 + clamp(u / D) * 0.4;
    const at = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = at(c.from, c.to); const look = at(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'pip') return this.pets.pip.holder.position.clone().add(V(0, 0.35, 0));
    if (v === 'robin') return this.set.robins[0].position.clone().add(V(0, 0.12, 0));
    if (v === 'doe') return this.deer.doe.group.position.clone().add(V(0, 0.9, 0));
    return this.actors[v].headPoint();
  }

  lookTarget(A, t, keys, cam) {
    const from = A.headPoint();
    let cur = this.point(keys[0][1], t, cam).clone().sub(from);
    for (let i = 1; i < keys.length; i++) {
      const [at, v] = keys[i]; if (t <= at) break;
      const w = ramp(t, at, at + 0.7); const b = this.point(v, t, cam).clone().sub(from);
      if (w >= 1) { cur = b; continue; }
      const q = new THREE.Quaternion().setFromUnitVectors(cur.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
      const len = lerp(cur.length(), b.length(), w); cur.normalize().applyQuaternion(q).multiplyScalar(len);
    }
    return cur.add(from);
  }

  hand(A, n, side, m, t, relaxed, info) {
    let target = relaxed.clone(); let grip = 0.28;
    const apply = (to, w) => { // the hand swings round the shoulder in an arc, never cuts through the chest
      if (w <= 0.001) return;
      const sh = A.pos(`${side}Arm`); const a = target.clone().sub(sh), b = to.clone().sub(sh); const la = a.length(), lb = b.length(); a.normalize(); b.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(a, b).slerp(new THREE.Quaternion(), 1 - w);
      a.applyQuaternion(q).multiplyScalar(lerp(la, lb, w) * (1 - 0.17 * sin(PI * clamp(w)))); target.copy(sh).add(a).addScaledVector(A.dir(0, 0, 1), sin(PI * clamp(w)) * A.arm * 0.14);
    };
    for (const [a, b, g, which] of HANDS[n]) {
      if (which !== 'B' && which !== side[0]) continue;
      const slow = n === 'mary' || n === 'joseph' ? 0.35 : 0; if (t < a - 0.3 || t > b + 0.95 + slow) continue;
      const tg = t - (LAG[n] || 0) - (which === 'B' && m < 0 ? 0.09 : 0); const w = spring((tg - (a - 0.3)) / (0.95 + slow)) * (1 - ramp(tg, b, b + 0.8 + slow));
      const own = seedOf(n, a, m); // nobody copies the pose exactly, and a held pose still breathes
      const vary = V((noise(own, 1) - 0.5) * 0.09 + held(t, own, 1.9) * 0.022, (noise(own, 2) - 0.5) * 0.11 + held(t, own + 3, 2.3) * 0.024, (noise(own, 3) - 0.5) * 0.07).multiplyScalar(A.arm);
      if (g === 'hug') { const o = this.actors[n === 'mira' ? 'kai' : 'mira']; apply(o.pos('Spine1').add(o.dir(0, 0, -1).multiplyScalar(o.belly)).add(A.dir(m, 0, 0).multiplyScalar(0.07)), w); }
      else { const at = g(A, side, m, t, clamp((t - a) / max(0.2, b - a))); if (g !== G.cap && g !== G.nose && g !== G.chin) at.add(vary); apply(at, w); } // face-near hands keep their exact spot
    }
    // holding hands along the arc: this side's neighbour (the children face north at the cradle, so their left is west)
    const hk = holdK(t); const i = ARC.indexOf(n);
    if (hk > 0 && i >= 0) {
      const me = A.holder.position; const west = this.actors[ARC[i - 1]], east = this.actors[ARC[i + 1]];
      for (const o of [west, east]) {
        if (!o) continue;
        const d = o.holder.position.clone().sub(me); const sideSign = d.dot(A.dir(1, 0, 0)) >= 0 ? 1 : -1;
        if (sideSign !== m || d.length() > 0.95) continue;
        const mid = me.clone().add(o.holder.position).multiplyScalar(0.5); const D = danceAt(t); // joined hands swing up and forward on the beat
        const b2 = 0.5 - 0.5 * cos(2 * PI * (t - BEAT0) / BEAT);
        mid.y += 0.4 + D * 0.2 * b2; mid.addScaledVector(A.dir(0, 0, 1), D * 0.11 * sin(PI * (t - BEAT0) / BEAT)); mid.addScaledVector(A.dir(1, 0, 0), D * 0.06 * sin(PI * (t - BEAT0) / BEAT));
        apply(mid, hk); grip = lerp(grip, 0.5, hk);
      }
    }
    // gifts in the hand
    const reach = info.reach[side]; if (reach) apply(reach.to, reach.w);
    const carry = info.carry[side]; if (carry > 0) { apply(chest(0.12, -0.13, 0.11)(A, side, m), carry); grip = lerp(grip, 0.55, carry); }
    return { target, grip };
  }

  /** one person at time t (the Nick12 walker) */
  person(n, t, cam, info) {
    const A = this.actors[n]; const Jn = J[n];
    const state = Jn.at(t); const root = state.p.clone(); const heading = headingAt(n, t); const walk = state.walk;
    const h = A.height; const seed = 3 + Object.keys(J).indexOf(n) * 7;
    A.place(root, heading, 0, 1);
    const seat = n === 'mary' ? 1 : 0;
    const kneel = down(t, KNEEL[n] || []);
    let crouch = 0; for (const [a, b, d] of CROUCH[n] || []) crouch = max(crouch, d * span(t, a - 0.2, b + 0.6, 0.75));
    // short, quick child steps sized to the real legs
    const gaitOf = (w) => { const sp = w.len / max(0.4, w.b - w.a); return { step: clamp(sp / 2.3, 0.07, 0.6 * A.leg), duty: 0.6 }; };
    const gait = walk ? gaitOf(walk.w) : null;
    const feet = walk ? stepFeet({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, A.hipX + 0.012, gait.duty) : null;
    let blend = null;
    if (!walk) for (const w of Jn.walks) { if (w.len < 0.2) continue; const g = gaitOf(w); if (t >= w.b && t < w.b + 0.45) blend = { f: stepFeet({ w, s: w.len - 1e-3 }, g.step, A.hipX + 0.012, g.duty), k: 1 - ease((t - w.b) / 0.45) }; else if (t < w.a && t >= w.a - 0.4) blend = { f: stepFeet({ w, s: 0 }, g.step, A.hipX + 0.012, g.duty), k: ease((t - (w.a - 0.4)) / 0.4) }; }
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / max(0.12, gait.step)) : 0;
    const phase = feet ? feet.phase : 0;
    const still = 1 - clamp(moving);
    const free = still * (1 - kneel) * (1 - seat);
    const sings = SINGS[n]?.some(([a, b]) => t >= a && t < b);
    const style = STYLE[n] || STYLE.mira;
    const beatP = PI * (t - BEAT0 - style.late) / BEAT;
    const D = danceAt(t) * (KIDS.includes(n) ? 1 : 0.25) * free; // the dance
    const easy = (sings ? 1 : 0.35) * free * (1 - D);         // nobody stands like a post while the song plays
    const turning = !walk && free > 0.95 && !(blend && blend.k > 0.001) ? turnFeet(n, t) : null;
    const bounce = D * (0.5 + 0.5 * cos(2 * beatP)) ** 1.7 * 0.15 * style.bounce * A.leg; // knees give sharply on the beat, rise slowly
    const weight = held(t, seed, 4.3) * free * (1 - D); // rest on one leg, then the other
    const swayX = D * sin(beatP) * h * 0.085 * style.sway + easy * sin(beatP / 2) * 0.018;
    const sway = feet ? sin(phase) * 0.018 * moving : weight * 0.024 * h;
    const bob = feet ? (sin(phase) ** 2 - 0.5) * (KIDS.includes(n) ? 0.028 : 0.018) * ease(moving) - 0.004 : 0;
    // the chest turns after the eyes: look at something and the shoulders follow
    const eye = this.lookTarget(A, t - 0.2, GAZE[n], cam).sub(A.holder.position); const off = atan2(sin(atan2(eye.x, eye.z) - heading), cos(atan2(eye.x, eye.z) - heading));
    const chestYaw = abs(off) < 2.3 ? clamp(off * 0.45, -0.5, 0.5) * (1 - moving * 0.8) * (1 - kneel * 0.5) : 0;
    // small jumps of joy: feet leave the ground with the body
    const jump = KIDS.includes(n) ? (bumps(t, JOY, 0.5) * (n === 'lumi' ? 0.065 : 0.04) + (n === 'mira' ? bumps(t, [33.58, 34.26, 35.36, 35.82, 93.5, 94.3, 95.5, 96.4], 0.4) * 0.045 : 0) + (n === 'lumi' ? D * max(0, sin(beatP * 2)) ** 2 * 0.02 : 0)) * free : 0;
    const dip = KIDS.includes(n) ? bumps(t + 0.22, JOY, 0.4) * 0.045 * free : 0; // bend before the jump
    const tall = max(0, A.leg * 0.997 - (A.jointY - A.ankle)) * (1 - kneel) * (1 - seat); // stand with straight knees
    let drop = -tall + crouch + kneel * (A.jointY - (A.thigh + 0.035)) + seat * (A.jointY - 0.4) + bounce + dip;
    if (feet) for (const side of ['Left', 'Right']) { const f = feet[side]; const hp = A.local((side === 'Left' ? 1 : -1) * A.hipX, A.jointY, 0); const d = hypot(f.p.x - hp.x, f.p.z - hp.z); const len = A.leg * 0.997; const need = (A.jointY - A.ankle) - Math.sqrt(max(0.01, len * len - d * d)); drop = max(drop, need + bob); }
    for (const [reach, k] of [[A.shin * 0.9, clamp(kneel * 1.6)], [A.thigh * 0.98, clamp(kneel * 1.6 - 0.4)]]) if (kneel > 0) { const dz = reach * k; const len = A.leg * 0.997; drop = max(drop, (A.jointY - A.ankle) - Math.sqrt(max(0.01, len * len - dz * dz))); }
    const lead = walk || turning ? clamp(atan2(sin(headingAt(n, t + 0.3) - heading), cos(headingAt(n, t + 0.3) - heading)), -0.6, 0.6) : 0;
    const bow = info.bow + (n === 'mira' || n === 'kai' ? span(t, 208.4, 210.9, 0.5) * 0.22 : 0);
    const nod = sin(beatP);
    A.shift('Hips', sway + swayX, bob - drop + jump + max(0, sin(t * 2.1 + seed)) * 0.0015, -kneel * 0.02);
    A.turn('Hips', 0, feet ? -cos(phase) * 0.1 * moving : D * sin(beatP) * 0.08 + chestYaw * 0.18, feet ? sin(phase) * 0.045 * moving : -weight * 0.055 - D * nod * 0.1);
    const twist = info.twist + chestYaw * 0.82;
    const lean = (walk ? 0.045 : 0.01) + crouch * 1.6 + bow + span(t, 14.0, 16.3) * (n === 'mira' ? 0.16 : 0) + (n === 'mary' ? 0.05 + span(t, 16.4, 18.8) * 0.32 + span(t, 236.5, 244) * 0.18 : 0);
    A.turn('Spine', lean * 0.4, twist * 0.35 + (feet ? cos(phase) * 0.05 * moving : 0), held(t, seed + 2, 3.9) * 0.015 + weight * 0.035 - D * nod * 0.07 - easy * sin(beatP / 2) * 0.02);
    A.turn('Spine1', lean * 0.35 + sin(t * 2.2 + seed) * 0.006, twist * 0.35, -D * nod * 0.04 + weight * 0.018);
    A.turn('Spine2', lean * 0.25 + sin(t * 2.2 + seed) * 0.008, twist * 0.3 + lead * 0.35, 0); // the chest leads a turn
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let pitch = 0; let yaw = m * 0.09;
      if (feet) {
        const f = feet[side]; target = f.p.clone(); target.y += A.ankle + f.lift * max(0.028, A.leg * 0.085);
        pitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : 0;
      } else {
        const out = D * max(0, -m * sin(beatP)); // the free foot steps out and taps
        target = A.local(m * (A.hipX + 0.012 * h + out * 0.045), A.ankle, 0);
        if (turning) { const f = turning[side]; const lat = m * (A.hipX + 0.012 * h); target.set(root.x + cos(f.h) * lat, 0, root.z - sin(f.h) * lat); const d = f.h - heading; yaw += atan2(sin(d), cos(d)); }
        target.y = walkY(target.x, target.z) + A.ankle + out * 0.04 + jump + (turning ? turning[side].lift * A.leg * 0.09 : 0);
        pitch = out * 0.35;
        if (kneel > 0) { // half kneel: one foot steps back first, then the other places forward as the body lowers
          const k = m < 0 ? clamp(kneel * 1.6) : clamp(kneel * 1.6 - 0.4);
          target.lerp(m > 0 ? A.local(A.hipX * 1.15, A.ankle, A.thigh * 0.98) : A.local(-A.hipX * 1.05, A.ankle * 1.3, -A.shin * 0.9), k);
          target.y += sin(PI * k) * 0.05;
        }
        if (seat > 0) target.lerp(A.local(m * (A.hipX + 0.035), A.ankle, A.thigh * 0.95 + 0.04), seat);
        if (blend && blend.k > 0.001) { const f = blend.f[side]; const tp = f.p.clone(); tp.y += A.ankle + f.lift * 0.03; target.lerp(tp, blend.k); }
      }
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * 0.1, seat * 0.6 - (m < 0 ? kneel * 0.6 : 0), 1));
      A.level(`${side}Foot`, pitch + (m < 0 ? kneel * 1.15 : 0));
      A.turn(`${side}Foot`, 0, yaw, 0);
    }
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI) - 0.3) * style.swing * moving : 0;
      const sh = A.pos(`${side}Arm`);
      const free1 = D * sin(beatP + (m > 0 ? 0 : PI)) * 0.14;
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.24 + 0.022 * h + D * 0.035)).add(V(0, -A.arm * (0.935 - abs(swing) * 0.1 - max(0, swing) * 0.2), 0))
        .add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.13 + swing + free1 + seat * 0.4 + kneel * 0.35) + sin(t * 2 * PI / (BEAT * 4) + seed + m) * 0.008));
      const still2 = free * (1 - D); if (still2 > 0.01) relaxed.lerp(idlePose(A, n, side, m, t, seed), still2);
      if (D > 0.01) relaxed.lerp(danceArm(A, n, side, m, t, beatP), clamp(D * 1.25));
      const { target, grip } = this.hand(A, n, side, m, t, relaxed, info);
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      // elbow: back when the arm hangs, out when it is high, down when it works in front of the body
      const rest = target.clone().sub(sh); const ky = rest.y / A.arm, kz = rest.dot(A.dir(0, 0, 1)) / A.arm;
      const high = ease(clamp((ky + 0.35) / 0.85)); const front = clamp((kz - 0.2) * 1.8) * (1 - high * 0.6); // a relaxed arm a little ahead is still hanging
      const pole = A.dir(m * 0.2, -0.15, -1).lerp(A.dir(m, -0.55, -0.25), high).lerp(A.dir(m * 0.75, -0.85, -0.3), front);
      A.turn(`${side}Shoulder`, 0, 0, m * (high * 0.16 + sin(t * 2.2 + seed) * 0.014 + bounce * 0.35)); // the shoulder rises with the arm and the breath
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole);
      naturalHand(A, side, m, { high, front, lat: rest.dot(A.dir(m, 0, 0)) / A.arm, grip });
    }
    A.gaze(this.lookTarget(A, t, GAZE[n], cam), 0.9);
    A.turn('Head', D * cos(2 * beatP) * 0.04 + held(t, seed + 3, 2.9) * 0.03 + bumps(t, [11.4, 19.42, 105.76, 93.5, 94.3, 95.5, 96.4], 0.55) * 0.12, held(t, seed + 7, 2.3) * 0.05, held(t, seed + 11, 3.1) * (KIDS.includes(n) ? 0.14 : 0.07) - weight * 0.05 + D * nod * 0.2 + easy * sin(beatP / 2) * 0.05 + span(t, 220.4, 228, 0.8) * 0.16);
    A.turn('Neck', 0, lead * 0.25, 0); A.turn('Head', 0, lead * 0.3, 0); // the head goes first
    // face and mouth
    let sad = 0; for (const [a, b, k] of SAD[n] || []) sad = max(sad, k * span(t, a, b, 0.6));
    const joy = KIDS.includes(n) ? JOY.reduce((v, at) => max(v, span(t, at - 0.2, at + 1.6, 0.35)), 0) * (1 - sad) : 0;
    const wonder = WONDER.reduce((v, [a, b]) => max(v, span(t, a, b, 0.3)), 0) * (1 - sad);
    let hello = 0, tender = 0; // eyebrows lift as the eyes find a friend; they soften on the baby
    for (let i = 0; i < GAZE[n].length; i++) { const [at, v] = GAZE[n][i]; const next = GAZE[n][i + 1]?.[0] ?? 1e9; if (typeof v === 'string' && v !== 'cam') hello = max(hello, hit(t, at + 0.25, 0.9)); if (v === BABY) tender = max(tender, span(t, at + 0.3, next, 0.5)); }
    const cross = (n === 'mira' || n === 'kai') ? span(t, 196.6, 204.2, 0.5) : 0;
    const x = t * 60, k = floor(x); const env = k >= 0 && k < DATA.env60.length - 1 ? lerp(DATA.env60[k], DATA.env60[k + 1], x - k) : 0;
    A.face(faceOf(t, seed, n, { joy, sad, wonder, tender, hello, cross, voice: sings ? clamp(env) : 0, mouth: sings ? this.mouth(t) : null }));
  }

  /** the five gifts: where each one is, and which hand holds or reaches for it */
  gifts(t) {
    const g = this.set.gifts; const info = Object.fromEntries(Object.keys(this.actors).map((n) => [n, { reach: {}, carry: {}, bow: 0, twist: 0 }]));
    const palm = (n, side) => this.actors[n].pos(`${side}Hand`).lerp(this.actors[n].pos(`${side}HandIndex1`), 0.9);
    const SLOT = [V(-0.61, 1.03, -20.06), V(-0.35, 1.03, -19.79), V(0, 1.03, -19.7), V(0.35, 1.03, -19.79), V(0.61, 1.03, -20.06)];
    const at = (x, z, dy = 0) => V(x, walkY(x, z) + dy, z);
    const move = [ // gift, owner, hand, rest before, pick time, lay time, slot
      ['pebble', 'ren', 'Right', at(-2.3, 11.65), 42.9, 110.56, SLOT[0]],
      ['pinecone', 'kai', 'Left', null, -1, 110.56, SLOT[1]],
      ['feather', 'mira', 'Right', at(0.3, -16.0, 0), 88.6, 110.56, SLOT[2]],
    ];
    for (const [name, n, side, rest, pick, lay, slot] of move) {
      const o = g[name]; o.visible = true; const I = info[n];
      if (rest && t < pick - 0.6) { o.position.copy(rest); continue; }
      if (rest && t < pick + 0.9) I.reach[side] = { to: rest.clone().add(V(0, 0.03, 0)), w: ramp(t, pick - 0.7, pick - 0.05) };
      if (rest && t < pick) { o.position.copy(rest); continue; }
      const lw = span(t, lay - 0.9, lay + 0.75, 0.6);
      if (lw > 0) { I.reach[side] = { to: slot.clone().add(V(0, 0.03, 0)), w: lw }; I.bow = max(I.bow, lw * 0.5); }
      if (t < lay) { I.carry[side] = (rest ? ramp(t, pick, pick + 0.9) : 1) * (1 - ramp(t, lay - 0.9, lay - 0.3)); o.userData.hold = [n, side]; o.position.copy(palm(n, side)); }
      else { o.userData.hold = null; o.position.copy(palm(n, side)).lerp(slot, ramp(t, lay, lay + 0.2)); if (t >= lay + 0.2) o.position.copy(slot); }
    }
    // Anaya's two flowers: picked in the field, one shared with Lumi, both laid on "found"
    const A1 = info.anaya, Lu = info.lumi;
    const field = [at(-8.85, 4.45, 0), at(-9.2, 4.5, 0)];
    for (const [i, name] of [[0, 'flowerA'], [1, 'flowerB']]) {
      const o = g[name]; o.visible = true; o.rotation.set(0, i * 1.3, 0);
      const pick = i ? 40.2 : 39.6; const slot = SLOT[i ? 3 : 4];
      if (i === 0 && t > pick - 0.7 && t < 40.9) A1.reach.Right = { to: field[i].clone().add(V(0, 0.16, 0)), w: ramp(t, pick - 0.7, pick - 0.05) };
      if (t < pick) { o.position.copy(field[i]); continue; }
      const inAnaya = () => { const hand = i && t >= 140.6 ? 'Left' : 'Right'; return palm('anaya', hand).add(V(i ? 0.015 : -0.015, -0.23, 0)); };
      if (i === 0) {
        const lw = span(t, 143.8, 145.4, 0.6);
        if (lw > 0) { A1.reach.Right = { to: slot.clone().add(V(0, 0.14, 0)), w: lw }; A1.bow = max(A1.bow, lw * 0.5); }
        if (t < 144.66) { A1.carry.Right = ramp(t, 40.2, 41.1) * (1 - ramp(t, 143.8, 144.4)); o.position.copy(inAnaya()); }
        else { o.position.copy(inAnaya()).lerp(slot, ramp(t, 144.66, 144.86)); if (t >= 144.86) o.position.copy(slot); }
      } else {
        const H = V(0.79, 1.3, -19.62);
        const give = span(t, 140.9, 142.7, 0.8); if (give > 0) { A1.reach.Left = { to: H, w: give }; Lu.reach.Right = { to: H, w: span(t, 141.2, 143.0, 0.7) }; A1.twist = give * 0.25; Lu.twist = -give * 0.25; }
        const lw = span(t, 143.8, 145.4, 0.6); if (lw > 0) { Lu.reach.Right = { to: slot.clone().add(V(0, 0.14, 0)), w: lw }; Lu.bow = lw * 0.5; }
        A1.carry.Left = ramp(t, 140.3, 140.9) * (1 - ramp(t, 142.3, 142.9));
        if (t < 142.3) o.position.copy(inAnaya());
        else if (t < 144.66) { Lu.carry.Right = ramp(t, 142.3, 142.9) * (1 - ramp(t, 143.8, 144.4)); o.position.copy(inAnaya()).lerp(palm('lumi', 'Right').add(V(0, -0.2, 0)), ramp(t, 142.3, 142.6)); }
        else { o.position.copy(palm('lumi', 'Right').add(V(0, -0.2, 0))).lerp(slot, ramp(t, 144.66, 144.86)); if (t >= 144.86) o.position.copy(slot); }
      }
    }
    // the quarrel and the hug
    info.mira.twist += span(t, 196.8, 204.2, 0.7) * -0.45 + span(t, 208.5, 210.6, 0.5) * 0.22;
    info.kai.twist += span(t, 196.8, 204.6, 0.7) * 0.45 + span(t, 208.5, 210.6, 0.5) * -0.22;
    if (t > 57.4 && t < 59.44) { const H = V(0, 0.67, 18.65); info.ren.reach.Right = { to: H, w: ramp(t, 57.6, 59.2) }; info.kai.reach.Right = { to: H, w: ramp(t, 58.4, 59.3) }; }
    const pat = span(t, 205.9, 207.4, 0.3); if (pat > 0) { info.mira.reach.Left = { to: V(-0.05, 1.06 + 0.07 * beat((t - 206.18) * 1.6), -19.1), w: pat }; info.mira.bow = max(info.mira.bow, pat * 0.3); }
    const rock = span(t, 236.6, 243.6, 0.8); if (rock > 0) info.mary.reach.Right = { to: V(-0.5, 1.42 + 0.03 * sin(t * 4.6), -20.6), w: rock };
    const petting = span(t, 246.6, 248.6, 0.5); if (petting > 0) { info.lumi.reach.Right = { to: this.pets.pip.holder.position.clone().add(V(0, 0.36 + 0.02 * sin(t * 9), 0)), w: petting }; info.lumi.bow = petting * 0.3; }
    const lay2 = span(t, 16.5, 18.6, 0.6); if (lay2 > 0) info.mary.reach.Right = { to: V(-0.36, 1.52, -20.42), w: lay2 };
    info.mary.reach.Left ||= { to: V(-0.5, 1.45, -20.55), w: span(t, 0, 16, 1) };
    return info;
  }

  posePip(t) {
    const A = this.pets.pip; const state = J.pip.at(t); const walk = state.walk && state.walk.w.len > 0.1 ? state.walk : null;
    const H = 0.46; const root = state.p.clone(); const k = walk ? clamp(min(walk.s, walk.w.len - walk.s) / 0.12) : 0;
    const sit = walk ? 0 : down(t, [[10.8, 28.6], [34, 75.8], [95, 96.5], [102, 189], [196.5, 239], [246.5, 254.5], [261.5, 290]], 0.5, 0.4);
    const u = walk ? walk.s / (H * 0.5) : 0;
    root.y += sit * H * 0.03 + (walk ? sin(PI * u * 2) ** 2 * H * 0.012 * k : 0);
    A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42, state.heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    for (const side of ['L', 'R']) { A.turn(`FrontLeg${side}`, sit * 0.42); A.turn(`RearUpr${side}`, -sit * 0.85); A.turn(`RearLwr${side}`, sit * 1.35); A.turn(`RearPaw${side}`, -sit * 0.1); }
    A.turn('Neck', sit * 0.3 + sin(t * 2.2) * 0.02);
    const look = t < 10.8 || walk ? null : t < 96 ? this.actors.mira.headPoint() : t > 240 && t < 250 ? this.actors.lumi.headPoint() : CRADLE;
    A.look(look, 0.8);
    A.turn('Head', 0, held(t, 4, 2.6) * 0.12, held(t, 9, 3.4) * 0.14);
    const flick = bumps(t, [7.3, 19.6, 48.2, 66.4, 92.5, 143.1, 160.4, 210, 244], 0.25); A.turn('EarL', 0, 0, flick * 0.35); A.turn('EarR', 0, 0, -flick * 0.2);
    const wag = 0.35 + 0.6 * max(span(t, 10.6, 13), span(t, 80, 86), span(t, 160.5, 166), span(t, 246, 256));
    for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, 0, sin(t * (4 + wag * 6) - i * 0.7) * 0.3 * wag);
    if (walk) {
      A.holder.updateMatrixWorld(true); const C = H * 0.5;
      for (const [leg, ph] of [['FrontL', 0], ['RearR', 0], ['FrontR', 0.5], ['RearL', 0.5]]) {
        const s = leg.slice(-1); const front = leg.startsWith('Front');
        const [up, lwr, paw] = front ? [`FrontLeg${s}`, `FrontLwr${s}`, `FrontPaw${s}`] : [`RearUpr${s}`, `RearLwr${s}`, `RearPaw${s}`];
        const rest = A.restPos[paw].clone(); const x = (((walk.s / C + ph) % 1) + 1) % 1; const beta = 0.58; let z; let lift = 0;
        if (x < beta) z = C * beta * 0.5 * (1 - 2 * x / beta); else { const q = (x - beta) / (1 - beta); z = -C * beta * 0.5 + C * beta * ease(q); lift = sin(PI * q) * H * 0.05; }
        rest.z += z * k; const w = A.holder.localToWorld(rest); w.y = walkY(w.x, w.z) + A.restPos[paw].y + lift * k;
        A.ik(up, lwr, paw, A.pos(paw).lerp(w, k), A.dir(0, 0, 1));
      }
    }
    const shut = blinks(t, 17);
    A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: wag > 0.7 ? 0.2 : 0 });
  }

  poseDeer(t) {
    const { doe, fawn } = this.deer;
    const route = [[6.8, -11], [5.2, -13.8], [3.9, -15.8], [3.6, -18.2]]; const cum = [0]; for (let i = 1; i < route.length; i++) cum.push(cum[i - 1] + hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]));
    const len = cum.at(-1);
    const along = (s) => { let i = 1; while (i < route.length - 1 && cum[i] < s) i++; const k = clamp((s - cum[i - 1]) / (cum[i] - cum[i - 1])); const x = lerp(route[i - 1][0], route[i][0], k), z = lerp(route[i - 1][1], route[i][1], k); return [x, z, atan2(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1])]; };
    const place = (d, lag, home, t0, scale, stop) => {
      d.group.visible = true;
      if (t < 200) { // grazing on the plain; the heads lift when "plains" is sung
        d.group.position.set(home[0], 0, home[1]); d.group.rotation.set(0, PI + 0.25 + lag, 0);
        const lift = span(t, 36.9 + lag * 0.3, 43, 0.6); d.pose({ t, phase: lag * 3, neck: lerp(0.9 + 0.12 * sin(t * 1.3 + lag * 4), -0.12, lift), turn: lift * -0.15 });
        d.group.visible = t > 30 && t < 60 || t > 118 && t < 130;
        return;
      }
      const u = clamp((t - t0) / 13.5); const e = u < 0.1 ? u * u / 0.18 : u > 0.9 ? 0.9 - (1 - u) ** 2 / 0.18 : u - 0.05; const s = e / 0.9 * (len - stop);
      const [x, z, h] = along(s); const heading = lerpAngle(h, -PI * 0.62, ramp(t, t0 + 13.2, t0 + 14.6));
      d.group.visible = t >= t0 - 0.1; d.group.position.set(x, walkY(x, z), z); d.group.rotation.set(0, heading, 0);
      const k = clamp(min(s, len - stop - s) / 0.3);
      d.pose({ t, phase: lag * 3, walk: k > 0 ? { cycles: s / (0.95 * scale), stride: 0.95, k } : null, neck: -0.05 + 0.35 * span(t, t0 + 16, t0 + 19, 1), turn: -0.2 * ramp(t, t0 + 14, t0 + 15) });
    };
    place(doe, 0, [-1.5, 40], 242, 0.86, 0); place(fawn, 0.9, [-0.4, 40.8], 243.6, 0.55, 0.9);
    doe.group.updateMatrixWorld(true); fawn.group.updateMatrixWorld(true);
  }

  pose(t, camera) {
    const cam = camera.position.clone();
    this.set.update(t);
    this.posePip(t);
    this.poseDeer(t);
    for (const n of Object.keys(this.actors)) this.actors[n].holder.position.copy(J[n].at(t).p);
    this.group.updateMatrixWorld(true);
    // carried gifts follow the hands: aim first with last frame's info, pose, then glue the items to the posed palms
    const info = this.gifts(t);
    for (const n of Object.keys(this.actors)) this.person(n, t, cam, info[n]);
    this.group.updateMatrixWorld(true);
    this.gifts(t);
    // a carried gift is not shown while its owner is off screen at the other end of the valley
    this.group.updateMatrixWorld(true);
  }
}

const lerpAngle = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
const HZ = 30; const TURNS = {};
/** the journey's heading, never faster than 92 deg/s (only the hidden re-mark at the 59.44 cut snaps) */
function headingAt(n, t) {
  let a = TURNS[n];
  if (!a) {
    a = TURNS[n] = new Float32Array(290 * HZ + 1); let h = J[n].at(0).heading; const most = 92 * D2R / HZ;
    for (let i = 0; i < a.length; i++) { const at = i / HZ; const want = J[n].at(at).heading; const d = atan2(sin(want - h), cos(want - h)); h += at > 59.42 && at < 59.52 ? d : max(-most, min(most, d)); a[i] = h; }
  }
  const x = clamp(t * HZ, 0, a.length - 1); const i = floor(x); return lerpAngle(a[i], a[min(a.length - 1, i + 1)], x - i);
}
/** footfalls: each foot plants for `duty` of its two-step cycle and swings the rest */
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

const LAG = { mira: 0, anaya: 0.07, kai: 0.11, lumi: 0.16, ren: 0.2, mary: 0.09, joseph: 0.18 };

// each child dances and walks in its own way
const STYLE = { mira: { bounce: 1, sway: 1, late: 0, swing: 0.34 }, kai: { bounce: 1.35, sway: 0.6, late: 0.03, swing: 0.38 }, ren: { bounce: 0.75, sway: 0.7, late: 0.08, swing: 0.24 },
  anaya: { bounce: 0.8, sway: 1.2, late: 0.055, swing: 0.3 }, lumi: { bounce: 1.2, sway: 1.1, late: -0.03, swing: 0.42 }, mary: { bounce: 0.6, sway: 0.6, late: 0.05, swing: 0.2 }, joseph: { bounce: 0.6, sway: 0.6, late: 0.07, swing: 0.24 } };
const seedOf = (n, a, m) => (n.charCodeAt(0) * 7 + n.length * 13 + floor(a * 10) + (m > 0 ? 0 : 41)) % 997;
const spring = (x) => (x <= 0 ? 0 : x >= 2 ? 1 : 1 - Math.exp(-5 * x) * (cos(4.6 * x) + 1.087 * sin(4.6 * x))); // arrives, goes a touch past, settles
/** resting habits, changed every few seconds: hands together, behind the back, on the clothes, loose */
const HABITS = { mira: ['clasp', 'loose', 'behind'], kai: ['behind', 'loose', 'pockets'], ren: ['loose', 'wrist', 'behind'], anaya: ['wrist', 'clasp', 'skirt'], lumi: ['skirt', 'clasp', 'loose'], mary: ['clasp', 'clasp', 'loose'], joseph: ['clasp', 'loose', 'wrist'] };
function habit(A, name, side, m) {
  const hips = A.pos('Hips'); const at = (x, y, z) => hips.clone().add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z));
  const sh = A.pos(`${side}Arm`); const loose = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.28 + 0.026 * A.height)).add(V(0, -A.arm * 0.925, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * 0.17));
  if (name === 'clasp') return at(0.012 + (m > 0 ? 0 : 0.008), 0.06 + (m > 0 ? 0.03 : 0), A.belly + 0.045);
  if (name === 'behind') return at(0.02, 0.04, -A.belly - 0.035);
  if (name === 'wrist') return m > 0 ? loose.lerp(at(0.02, 0.02, A.belly + 0.035), 0.65) : at(-0.03, 0.05, A.belly + 0.04);
  if (name === 'skirt') return at(A.belly + 0.05, -0.06, A.belly * 0.65);
  if (name === 'pockets') return at(A.belly * 0.85, 0.02, A.belly * 0.85);
  return loose;
}
function idlePose(A, n, side, m, t, seed) {
  const list = HABITS[n] || HABITS.mira; const every = 6.8 + (seed % 5) * 0.7; const x = (t + seed * 1.9) / every; const i = floor(x);
  const pick = (k) => list[(((k + seed) % list.length) + list.length) % list.length];
  const a = habit(A, pick(i - 1), side, m), b = habit(A, pick(i), side, m); const w = ease(clamp((x - i) * every / 1.0 - (m < 0 ? 0.12 : 0)));
  const out = a.distanceTo(b) * sin(PI * w) * 0.35; // swing clear of the body while changing
  return a.lerp(b, w).addScaledVector(A.dir(m, 0, 0), out);
}
/** what the arms do while dancing when no words ask for more */
function danceArm(A, n, side, m, t, p) {
  const sh = A.pos(`${side}Arm`); const q = (x, y, z) => sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm));
  const mid = () => A.pos('Spine2').add(A.dir(m, 0, 0).multiplyScalar(0.018 + 0.1 * abs(sin(p)))).add(V(0, -0.02, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.belly + 0.11));
  if (n === 'kai' || n === 'ren') return mid(); // claps on the beat
  if (n === 'lumi') return q(0.66, -0.34 + 0.22 * sin(2 * p), 0.2); // flaps like a bird
  if (n === 'anaya') return q(0.45 + 0.08 * sin(p) * m, -0.72, 0.16); // holds the skirt and swishes it
  if (n === 'mary' || n === 'joseph') return q(0.12, -0.92, 0.1);
  return q(0.3 + 0.32 * sin(p) * m, -0.55 + 0.1 * cos(2 * p), 0.45); // swings from side to side
}

/** how much everyone is dancing at this moment (the chorus spans and the hand-holding arcs) */
const DANCE = [[117.1, 119.2, 1], [149.6, 156.2, 0.9], [181.2, 183.8, 1], [214.0, 228.4, 0.7], [228.4, 236.0, 1], [262.5, 268.2, 0.6], [268.2, 280.5, 1]];
function danceAt(t) { return DANCE.reduce((m, [a, b, k]) => max(m, k * span(t, a, b, 0.7)), 0); }

/** straight wrist, palm turned the natural way, fingers curled or opened round the true palm */
function naturalHand(A, side, m, { high, front, lat, grip }) {
  const hand = A.b[`${side}Hand`], fore = A.b[`${side}ForeArm`], mid = A.b[`${side}HandMiddle1`];
  const H = A.pos(`${side}Hand`); const axis = H.clone().sub(A.pos(`${side}ForeArm`)).normalize();
  A.aim(hand, mid, H.clone().add(axis));
  const palm = () => A.pos(`${side}HandPinky1`).sub(A.pos(`${side}HandIndex1`)).cross(A.pos(`${side}HandMiddle1`).sub(A.pos(`${side}Hand`))).multiplyScalar(A.palmSign[side]).normalize();
  const want = A.dir(-m, 0, 0).lerp(A.dir(-m * 0.15, 0, 1), high);
  want.lerp(lat > 0.12 ? A.dir(-m * 0.3, 1, 0.45) : A.dir(-m * 0.4, 0.05, -1), front);
  const flat = (v) => v.addScaledVector(axis, -v.dot(axis)).normalize();
  const a = flat(palm()), b = flat(want);
  const ang = atan2(a.clone().cross(b).dot(axis), a.dot(b));
  const twist = clamp(ang, -1.9, 1.9); // a bigger twist pinches the wrist to a spike
  A.worldTurn(fore, new THREE.Quaternion().setFromAxisAngle(axis, twist * 0.72));
  A.worldTurn(hand, new THREE.Quaternion().setFromAxisAngle(axis, twist * 0.28));
  // open the hand for big gestures (the mesh already rests slightly curled), close it a little to hold
  const curl = grip > 0.3 ? (grip - 0.3) * 1.3 : -0.2 * max(high, front * 0.6, 0.3);
  if (abs(curl) < 0.005) return;
  const n = palm();
  for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let j = 1; j <= 3; j++) {
    const bone = A.b[`${side}Hand${f}${j}`], next = A.b[`${side}Hand${f}${j + 1}`];
    if (!bone || !next) continue;
    const dir = next.getWorldPosition(V()).sub(bone.getWorldPosition(V())).normalize();
    A.worldTurn(bone, new THREE.Quaternion().setFromAxisAngle(dir.cross(n).normalize(), curl * (j === 1 ? 0.75 : 0.9)));
  }
}

/** turning on the spot is done in steps: each foot lifts and lands, the other stays put */
const PIVOT = {};
function turnFeet(n, t) {
  headingAt(n, t);
  let segs = PIVOT[n];
  if (!segs) {
    segs = PIVOT[n] = []; const a = TURNS[n]; let cur = null;
    const close = () => { if (cur && cur.sum[cur.sum.length - 1] > 0.3) segs.push(cur); cur = null; };
    for (let i = 1; i < a.length; i++) {
      const d = atan2(sin(a[i] - a[i - 1]), cos(a[i] - a[i - 1])); const cut = i / HZ > 59.4 && i / HZ < 59.55;
      if (abs(d) > 0.0025 && !cut) { if (!cur) cur = { i0: i - 1, sum: [0], h: [a[i - 1]] }; cur.sum.push(cur.sum[cur.sum.length - 1] + abs(d)); cur.h.push(a[i]); } else close();
    }
    close();
  }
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

/** the pup's tummy was partly bound to its legs and sagged out as it trotted: keep leg weights on the legs only */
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
      for (let k = 0; k < 4; k++) {
        out[i * 4 + k] = sw.getComponent(i, k);
      }
      let moved = 0;
      for (let k = 0; k < 4; k++) {
        const bone = names[si.getComponent(i, k)] || ''; const w = out[i * 4 + k];
        if (!w || !/^(Front|Rear)/.test(bone) || v.y < 0.05) continue;
        const paw = A.restPos[`${bone.startsWith('Front') ? 'FrontPaw' : 'RearPaw'}${bone.slice(-1)}`];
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
