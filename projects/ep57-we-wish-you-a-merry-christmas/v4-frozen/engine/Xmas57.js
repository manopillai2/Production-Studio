// Episode 57 "We Wish You a Merry Christmas": the performance, a pure function of song time on one set (Xmas57Set.js).
// v2 (v2/PLAN-B-performance.md, PLAN-C-camera.md section 7): object-master contacts (Xmas57Props.js), faces (Xmas57Face.js), finale (Xmas57Dance.js).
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
import { measureBody, inside } from './Joy6Hands.js';
import { clearTarget, rigHands, grip as curl, reachPalm, palmAt } from './Xmas57Hands.js';
import { environmentWhite } from './Bells6White.js';
import { Deer } from './Joy1Deer.js';
import { palmLevel } from './Nick12Hands.js';
import { buildPlay, broomPose, SOCKETS } from './Xmas57Props.js';
import { faceAt, NEW_KEYS } from './Xmas57Face.js';
import { obstaclesOf, floorRadius, solveJourneys, solveField, roomForHeads, clearHand, elbowOut, headR, handOnTop, outOfLap, rigTorso, insideBody, handOutOfHeads } from './Xmas57Space.js';
import { BAR1, barAt, danceK, danceOffset, danceBody, danceArm, DANCE_CUT, HOME57 } from './Xmas57Dance.js';
import DATA from './xmas57-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor, exp, sqrt } = Math;
const END = 184.8;
const BEAT = 0.6966; const BEAT0 = 0.4122;
const CUT = 67.98; // the break: the walkers are re-marked onto the lane behind a cut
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
const KITTEN = [-5.27, 0.55]; // v4: on Bea's step, clear of her cottage front (the v3 mark sat 12.8 cm inside it)
const BENCH = [-1.134, 3.4725]; /* v4b: 8 cm forward of the slat centre, his back off the backrest (gate: belt in the bench 16.7 cm) */ const STAND = [-1.425, 3.745]; /* v4: 0.45 m in front of the seat's centre line (v3's 0.32 stood his back in the seat front) */ // Santa's seat, and where his feet are planted when he rises
const PLAY = buildPlay();
// v4: surfaces a hand may rest on but never enter (table, counter, oven, hedge), world boxes
// v4: centre height above the pose point and half size of carried props (for the carrier's outline)
const CARRY = { lantern: [0.13, 0.08], bundleRed: [0.05, 0.08], bundleGreen: [0.05, 0.08], bundleYellow: [0.05, 0.08], tray: [0.02, 0.05] };
const HANDBOX = [{ x0: -1.22, x1: 1.22, y0: 0, y1: 0.465, z0: -12.62, z1: -11.78 }, { x0: -2.73, x1: -1.87, y0: 0, y1: 0.875, z0: -11.72, z1: -11.08 },
  { x0: -2.89, x1: -1.62, y0: 0, y1: 0.635, z0: -13.73, z1: -12.67 } /* v4e: the slab and the sill as built (x to -1.71 and -1.62) */, { x0: -3.26, x1: -2.54, y0: 0, y1: 1.15, z0: 0.14, z1: 2.86 },
  // v4b: Bea's picket fence and open gate leaf (pickets 0.76 high): a hand goes over them, never between the pickets
  { x0: -4.97, x1: -4.83, y0: 0, y1: 0.78, z0: -1.2, z1: -0.3 }, { x0: -4.97, x1: -4.83, y0: 0, y1: 0.78, z0: 0.7, z1: 1.6 }, { x0: -4.9, x1: -4.22, y0: 0, y1: 0.78, z0: 0.66, z1: 0.77 }];
// v4e: Mr Ono's front wall and the flower box under his window, 0.2 m proud of it (his hand rose into the box, 89-91 s)
HANDBOX.push({ x0: -8.15, x1: -4.65, y0: 0, y1: 2.2, z0: -8.15, z1: -5.04 }, { x0: -6.1, x1: -4.9, y0: 0.6, y1: 1.0, z0: -5.3, z1: -4.83 });
// v4e: the oven's arch columns stand 4-8 cm proud of its face (Granny's idle forearm 7.8 cm in the south column, 36-45 s)
HANDBOX.push({ x0: -1.78, x1: -1.68, y0: 0.55, y1: 1.0, z0: -13.48, z1: -13.39 }, { x0: -1.78, x1: -1.68, y0: 0.55, y1: 1.0, z0: -13.01, z1: -12.92 });
// v4c: Bea's gate post (a hand rested inside it, 0-6 s and 92-99 s)
HANDBOX.push({ x0: -4.99, x1: -4.81, y0: 0, y1: 1.29, z0: -0.39, z1: -0.21 });
// v4c: the door frame of Bea's round house (her head leaned 12 cm into it at 103-108 s) and Mr Ono's cottage front (heads only)
HANDBOX.push({ x0: -5.49, x1: -4.85, y0: 0.39, y1: 0.62, z0: -5.11, z1: -4.9 }, { x0: -5.78, x1: -5.52, y0: 0, y1: 1.9, z0: -0.27, z1: 0.67 }); // v4c: Ono's flower box, Bea's door frame
const HEADBOX = [...HANDBOX, { x0: -2.8, x1: -1.85, y0: 0.6, y1: 1.25, z0: -13.6, z1: -12.8 }, { x0: -5.78, x1: -5.52, y0: 0, y1: 1.9, z0: -0.27, z1: 0.67 },
  { x0: -8.15, x1: -4.65, y0: 0, y1: 2.6, z0: -8.15, z1: -5.11 }];
const STEP = 0.4644; // the finale's footfall period
const HELDBOX = { tray: { x0: -0.26, x1: 0.26, y0: -0.01, y1: 0.035, z0: -0.165, z1: 0.165 } }; // v4e: prop bodies a forearm goes round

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
  return { start: pt(...start), list, faces };
}
const buildJourney = (P) => new Journey(P.start, P.list, preTurn(P.list, P.start, P.faces));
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
  const J = (name, start, walks, faces) => {
    const home = HOME57[name];
    if (!home) return journey(ground, start, walks, faces);
    const later = walks.filter((w) => w[0] !== 'cut' && w[0] >= BAR1);
    const list = [...walks.filter((w) => !later.includes(w)), ['cut', DANCE_CUT, DANCE_CUT + 0.01, home, home], ...later];
    return journey(ground, start, list, [...faces.filter((f) => f[0] < BAR1 - 0.6), [DANCE_CUT, 0, 0.02]]);
  };
  const P = (...a) => journey(ground, ...a);
  return {
    granny: J('granny', [-1.78, -11.45], [ // v4c: 12 cm east, her idle hands were in the counter front
      [8.0, 9.9, [-1.5, -12.0], [-1.48, -12.42]], [32.7, 34.2, [-1.45, -11.99]], [35.15, 36.6, [-1.3, -12.8]], [43.2, 44.8, [-1.36, -12.56]], // v4e: back to the table by a side step (a longer walk turned her toward it 1.9 s early, swinging the tray into the oven's arch, 41.9 s); she stands south of the oven's mouth, facing north: the tray in her hands is already in line with the mouth and slides in on her left (v4d stood her east of it facing west, a turn she could not finish in time)
      [62.9, 65.0, [-1.72, -11.32]],
      // two by two down the lane (PLAN-C W1), then each to a place by the porch
      ['cut', CUT, 79.2, [-0.8, -9.02], [-1.49, -7.84], [-2.23, -6.89], [-3.89, -5.0], [-4.22, -4.82]],
      [91.2, 97.4, [-3.75, -3.6]], [103.3, 117.0, [-3.75, -1.7], [-3.75, 0.8], [-3.8, 2.9], [-3.3, 3.65], [-2.6, 3.45], [-2.02, 3.3]], [120.5, 122.3, [-2.8, 3.85]] /* v4e: after the lantern is down (at 118.45 the walk's automatic pre-turn began at 116.3 and turned her away while she set it on the bench: 15 cm, 117-118.6 s) */,
    ], [[0, -85], [10.0, 95, 0.6], [15.5, 60, 1], [17.0, 15, 0.8], [27.0, 40, 1], [32.0, 15, 0.8], [33.2, 90, 0.6], [36.6, 180, 0.5], [44.85, 60, 0.9], [51, 40, 1], [59.5, 45, 1], [65.1, -45, 0.6], [66.0, 20, 0.9],
      [79.3, -30, 1], [81.6, -40, 1], [98.5, -20, 1], [109.0, 20, 0.6], [116.0, 110, 0.9], [122.4, 45, 0.8], [126, 40, 0.8], [134.4, 14, 1.2], [143, 12, 0.8], [159.0, 14, 0.8]]),
    pip: J('pip', [0.55, -12.74], [
      [14.6, 16.9, [1.75, -13.5]], [25.0, 27.9, [0.55, -12.74]], [41.3, 43.3, [0.44, -12.74]],
      ['cut', CUT, 83.8, [0.58, -9.61], [-0.11, -8.42], [-0.76, -7.3], [-2.41, -5.36], [-4.95, -4.12]],
      [89.9, 96.6, [-3.7, -3.2], [-2.75, -1.85]], [103.4, 114.0, [-3.0, -0.6], [-3.3, 0.6], [-4.0, 1.8], [-3.8, 2.7], [-3.25, 3.4], [-2.35, 4.05]],
      [127.5, 129.0, [-1.6, 3.74]], [131.2, 132.9, [-1.95, 4.45], [-1.75, 4.9]] /* v4e: after the bell and the pre-turn (gate: right forearm 7.8 cm through her jumper at 129.7) */, [134.4, 137.2, [-0.95, 5.05]],
    ], [[0, 0], [16.85, 55, 0.6], [27.7, 0, 0.8], [65.0, 12, 0.6], [83.9, -65, 0.5], [97.4, -50, 0.8], [114.2, 55, 0.6], [115.4, 65, 0.8], [128.0, 125, 0.6] /* v4e: facing Santa to take the bell (see Teo) */, [133.5, 90, 0.5], [137.3, 0, 0.8], [142.6, -2, 0.8]]),
    teo: J('teo', [0.0, -12.74], [
      [10.7, 13.2, [-0.2, -13.08], [-0.65, -13.08], [-0.86, -12.72]], [14.6, 16.9, [-0.65, -13.08], [-0.2, -13.08], [0.0, -12.74]],
      ['cut', CUT, 82.0, [-0.19, -8.67], [-0.88, -7.49], [-1.71, -6.41], [-3.37, -4.61], [-4.4, -3.1]],
      [90.5, 96.3, [-3.0, -2.75], [-3.0, -2.0], [-3.35, -1.5]], [103.4, 113.2, [-3.72, 0.1], [-3.72, 2.6], [-3.72, 2.9], [-3.15, 3.45], [-2.0, 4.1]],
      [113.7, 115.3, [-1.28, 3.89]], [124.8, 125.9, [-1.6, 3.74]], [129.45, 131.2, [-1.65, 4.35], [-2.35, 5.2]] /* v4e: turns away only after the bell is in his hand (the walk's automatic pre-turn takes ~1.6 s before it) (v4c turned while taking it: the right forearm crossed his chest) */, [134.4, 140.8, [-1.5, 5.45], [-0.6, 5.5], [-0.15, 4.55]],
    ], [[0, 0], [12.2, -35, 0.6], [13.6, 80, 0.8], [16.0, 0, 0.7], [82.1, -60, 0.8], [96.4, 40, 0.8], [100.3, -70, 0.6], [101.6, -35, 0.6], [112.5, 95, 0.9], [113.1, 106, 0.5], [115.3, 120, 0.6], [126.0, 150, 0.6] /* v4e: facing Santa while taking the bell (at 72 the hand-over point lay 50 deg to his left: the right forearm crossed his chest, 125-128 s) */,
      [131.3, 100, 0.6], [140.9, -9, 0.8], [142.6, -7, 0.8], [156.2, -9, 0.7], [159.05, -82, 0.6], [161.3, -2, 0.45]]),
    ama: J('ama', [-0.5, -12.74], [
      [41.6, 43.0, [-0.42, -12.74]],
      ['cut', CUT, 81.0, [-0.19, -10.06], [-0.88, -8.88], [-1.54, -7.75], [-3.07, -5.97], [-3.75, -5.15]],
      [86.8, 94.8, [-3.75, -3.0], [-3.55, -0.73]], [99.3, 101.5, [-2.75, -0.55]], [103.4, 108.95, [-3.55, 0.2], [-3.5, 1.8]], [110.4, 116.2, [-3.45, 3.0], [-3.35, 4.4], [-2.7, 4.55]],
      [129.4, 131.1, [-2.25, 3.95], [-1.6, 3.74]], [131.65, 132.75, [-2.2, 3.4]],
    ], [[0, 0], [86.1, -70, 0.9], [96.05, -62, 0.8], [99.6, -75, 0.8], [114.5, 60, 0.9], [130.9, 72, 0.5], [136.7, 8, 0.8], [142.6, 5, 0.8]]),
    nico: J('nico', [-5.35, 0.95], [
      [92.6, 96.3, [-5.1, 0.3], [-4.6, 0.15], [-4.11, -0.46]], [99.9, 101.05, [-4.62, -0.5]], [103.9, 106.1, [-4.9, -0.1], [-5.2, 0.3]],
      [112.8, 124.6, [-3.95, 0.4], [-3.8, 1.8], [-4.25, 3.4], [-4.2, 4.6], [-3.5, 5.05], [-3.1, 4.75]],
      [130.3, 133.0, [-2.45, 4.2], [-2.15, 3.9], [-1.6, 3.74]], [135.4, 137.3, [-2.75, 5.0]] /* v4e: after the bell and the pre-turn (8.1 cm at 133.8) */,
    ], [[0, 90], [96.4, 55, 0.6], [99.6, -95, 0.55], [102.3, -100, 0.5], [106.2, 60, 0.6], [132.8, 125, 0.6] /* v4e: facing Santa to take the bell (see Teo) */, [137.0, 18, 0.8], [142.6, 16, 0.8]]),
    ono: J('ono', [-5.9, -4.3], [
      [80.45, 81.6, [-5.85, -4.62]], [83.85, 84.6, [-5.6, -4.3]], [88.55, 89.5, [-5.66, -4.7]],
      [101.5, 121.2, [-4.7, -3.6], [-3.9, -2.0], [-3.55, -0.5], [-3.85, 1.0], [-3.85, 2.9], [-3.55, 4.2]],
    ], [[0, 60], [80.4, 180, 1.4], [82.45, 55, 1.4], [87.9, 95, 0.6], [88.65, 168, 0.5], [89.9, 50, 1.0], [121.4, 45, 1], [134.4, 20, 1.2], [142.6, 18, 0.8]]),
    bea: J('bea', [-5.15, -0.55], [
      [102.6, 103.4, [-5.35, -0.3]],
      [113.8, 126.0, [-5.25, 0.15], [-4.55, 0.2], [-3.95, 0.35], [-3.8, 1.8], [-3.6, 2.9], [-3.0, 3.05]],
    ], [[0, 65], [23.4, 45, 0.6], [26.5, 65, 0.8], [97, 55, 0.8], [100.9, 70, 0.6], [102.1, -35, 0.45], [103.45, 60, 0.6], [126.2, 35, 1], [134.4, 8, 1.2], [142.6, 7, 0.8]]),
    santa: J('santa', STAND, [
      [169.75, END + 1.6, [0.0, 4.95], [1.2, 5.05], [2.6, 5.25], [4.8, 4.9], [7.6, 4.8]],
    ], [[0, -25], [113.3, -5, 0.8], [115.8, 20, 0.8], [124.2, -35, 1.0], [132.4, -35, 1.0], [134.8, -5, 0.8], [142.6, -3, 1], [156.2, 0, 1], [158.9, 32, 0.8], [161.25, 0, 0.5]]),
    pup: P([9.0, -9.0], [
      [6.0, 12.0, [5.5, -9.6], [2.6, -10.9], [2.2, -11.2]],
      ['cut', CUT + 4.3, 87.4, [1.3, -10.7], [0.3, -9.6], [-1.4, -7.2], [-3.0, -5.1], [-2.7, -4.2]],
      [93.5, 99.0, [-4.5, -3.2], [-4.6, -2.0], [-3.9, -1.55]],
      [111.0, 117.6, [-2.2, -0.5], [-1.9, 1.5], [-1.5, 2.5]], [118.4, 122.4, [-0.3, 2.9], [-0.25, 3.7], [0.15, 4.4]], [134.6, 138.6, [-0.1, 4.9], [-0.5, 5.7], [-1.35, 5.75]],
      ['cut', DANCE_CUT, DANCE_CUT + 0.01, [1.5, 6.1], [1.5, 6.1]],
    ], [[0, -60], [12.1, -40, 0.8], [98.5, -160, 0.6], [101.6, -20, 0.6], [122.45, -140, 0.5], [137.7, -10, 1], [171, 60, 1]]),
    clover: P([1.55, 4.05], [
      [121.0, 123.0, [0.95, 3.6]], ['cut', DANCE_CUT, DANCE_CUT + 0.01, [2.35, 3.9], [2.35, 3.9]], [169.8, END + 0.3, [3.4, 3.7], [5.2, 3.8], [8.6, 3.9]],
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
// v4e: a side step (a walk under 0.45 m keeps the body's heading) sets the feet apart across the BODY, not across the path: across the
// path put one foot in front of the other and the legs through each other (Granny 43-45 s, Teo 125-128 s)
function stepFeet(walk, step, lateral, duty, hd = null) {
  const { w, s } = walk; const n = max(1, Math.round(w.len / step)); const Ls = w.len / n; const x = s / Ls; const out = {}; let u = 0;
  for (const [name, side, par] of [['Left', 1, 0], ['Right', -1, 1]]) {
    const q = (x - par) / 2; const m = floor(q); const ph = q - m;
    const at = (k) => { const d = clamp((2 * k + par + duty) * Ls, 0, w.len); const th = hd ?? Journey.tangent(w, d); return Journey.along(w, d).add(V(cos(th) * side * lateral, 0, -sin(th) * side * lateral)); };
    if (ph < duty) out[name] = { p: at(m), lift: 0 };
    else { const k = (ph - duty) / (1 - duty); const a = at(m), b = at(m + 1); out[name] = { p: a.clone().lerp(b, ease(k)), lift: sin(PI * k), dy: abs(a.y - b.y) }; u = max(u, k); }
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
// [from, hold until, metres or radians, ease]
const CROUCH = {
  granny: [[6.8, 7.4, 0.08, 0.5], [9.8, 10.6, 0.16, 0.5], [34.0, 34.7, 0.16, 0.6], [36.5, 37.5, 0.12, 0.6], [40.6, 41.5, 0.2, 0.7], [65.0, 65.7, 0.06, 0.6], [117.2, 118.1, 0.12, 0.7], [153.2, 154.6, 0.08]],
  ono: [[85.2, 86.5, 0.12, 0.8]],
  santa: [[158.6, 163.2, 0.12, 0.9]],
  pip: [[121.8, 122.3, 0.03, 0.6]],
  ama: [[96.9, 98.0, 0.04, 0.5]],
  bea: [[100.8, 101.9, 0.15, 0.7]],
};
// v4e: at the oven Granny stands south of its mouth facing north, the tray already in line with the mouth: turning from the table to
// face west took 1.6 s at the walking turn rate, so v4d pushed the tray in across her own body while still turning (15 cm, 36-38 s)
const BOW = {
  granny: [[6.7, 7.45, 0.3, 0.6], [9.7, 10.7, 0.42, 0.6], [33.7, 34.75, 0.42, 0.8], [36.4, 37.55, 0.18, 0.8], [40.5, 41.5, 0.18, 0.8], [65.0, 65.75, 0.2, 0.6], [117.1, 118.1, 0.28, 0.8]],
  teo: [[13.0, 14.0, 0.34, 0.5], [28.0, 29.6, 0.12, 0.5], [45.1, 47.0, 0.12, 0.5], [61.8, 62.8, 0.3, 0.45]], // v4e: the table is at his chest: a small nod, not a bow (his head came down onto his own forearm, 28-30 s, 46 s)
  ama: [[25.4, 27.4, 0.32, 0.5], [43.1, 45.1, 0.32, 0.5], [63.9, 64.9, 0.28, 0.45], [96.8, 98.1, 0.2, 0.6]],
  pip: [[29.8, 32.4, 0.22, 0.45], [47.0, 49.3, 0.22, 0.5], [52.9, 56.7, 0.2, 0.5], /* v4e: less deep over the table (head onto forearm, 47-49 s) */ [59.6, 60.7, 0.28, 0.45], [85.0, 86.4, 0.2, 0.6], [121.8, 122.4, 0.2, 0.6]],
  nico: [[96.8, 98.1, 0.16, 0.6]],
  ono: [[84.9, 86.5, 0.4, 0.9]],
  bea: [[100.7, 101.9, 0.4, 0.9]],
  santa: [[112.9, 113.6, 0.18, 0.5], [115.6, 117.2, 0.45, 0.8], [122.1, 122.9, 0.42, 0.5], [126.0, 127.4, 0.45, 0.8], [128.2, 129.5, 0.45, 0.7], [130.2, 131.55, 0.45, 0.7], [132.3, 133.5, 0.45, 0.7], [158.7, 163.1, 0.1, 0.8]],
};
const SANTA_KICK = 40 * D2R; // v4e: seated Santa's shins, forward of straight down
const seatK = (t) => 1 - ramp(t, 135.1, 136.3); // Santa: seated until the bells are given, then he rises
// v4c: rising, he first slides forward to the edge (hips still at seat height), then comes down onto his feet: v4b lowered and slid
// together, so the back of his coat dipped into the seat front (gate: 5.8 cm at 134.5 s)
const slideK = (t) => 1 - ramp(t, 134.3, 135.6);
const SEAT_TOP = 0.36; // the bench slats (Xmas57Set.js)
/** v4: sizes the poses need, measured on the meshes at rest (holder frame): the thigh's radius below its bone (the seat carries the
 *  thigh's underside, not the joint), the lowest garment hem (a crouch never takes the hem into the snow), the beard's front */
function measureMore(a, n) {
  a.holder.updateMatrixWorld(true); const p = V(); const P = a.restPos; let thighR = 0, hem = 9, beard = 0;
  const A0 = P.LeftUpLeg, A1 = P.LeftLeg; const ax = A1.clone().sub(A0); const L2 = ax.lengthSq(); let lapR = 0;
  const F0 = P.LeftForeArm, F1 = P.LeftHand; const fx = F1.clone().sub(F0); const F2 = fx.lengthSq(); let sleeveR = 0;
  const H0 = P.LeftHand, hx = P.LeftHandIndex1.clone().sub(H0); const H2 = hx.lengthSq(); let handR = 0, handT = 0; const foot = { x0: 0, x1: 0, z0: 0, z1: 0 };
  a.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    const garment = /coat|skirt|dress|cardigan|jumper|blouse|apron|seat|bib/i.test(o.name); const isBeard = /beard|moust/i.test(o.name);
    for (let i = 0; i < g.attributes.position.count; i++) {
      o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); a.holder.worldToLocal(p);
      if (garment) hem = min(hem, p.y);
      if (isBeard) beard = max(beard, p.z);
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      const bn = names[si.getComponent(i, k)];
      if (/^LeftHand/.test(bn)) { const u = p.clone().sub(H0).dot(hx) / H2; const off = p.clone().sub(H0.clone().addScaledVector(hx, u)); handR = max(handR, off.length()); handT = max(handT, abs(off.x)); } // v4e: thickness across the palm (the palm faces x at rest)
      if (/^Left(Foot|ToeBase)$/.test(bn) && p.y < P.LeftFoot.y) { const dx = p.x - P.LeftFoot.x, dz = p.z - P.LeftFoot.z; foot.x0 = min(foot.x0, dx); foot.x1 = max(foot.x1, dx); foot.z0 = min(foot.z0, dz); foot.z1 = max(foot.z1, dz); }
      if (names[si.getComponent(i, k)] === 'LeftForeArm') { const u = clamp(p.clone().sub(F0).dot(fx) / F2); sleeveR = max(sleeveR, p.clone().sub(F0.clone().addScaledVector(fx, u)).length()); }
      if (names[si.getComponent(i, k)] !== 'LeftUpLeg' || p.x < 0) continue;
      const u = p.clone().sub(A0).dot(ax) / L2; if (u < 0.3 || u > 0.7) continue;
      thighR = max(thighR, A0.z + ax.z * u - p.z); // behind the bone: what a seat carries once the thigh lies forward
      lapR = max(lapR, p.clone().sub(A0.clone().addScaledVector(ax, u)).length()); // all round, coat included: the lap
    }
  });
  a.thighR = clamp(thighR, a.hipX, a.hipX * 2.2); a.lapR = lapR; a.sleeveR = clamp(sleeveR, 0.02, 0.09); // v4b: the forearm's real thickness (sleeve, cuff)
  a.handR = clamp(handR, 0.015, 0.05); a.handT = clamp(handT, 0.012, 0.035); a.foot = foot; // v4c: the hand's half width; the sole's outline round the ankle (rest frame)
  // v4: the real head (hair, buns, hat, glasses) as a box in the Head bone's frame round the head point: the v3 sphere of headHalf
  // was 0.19-0.21 m, the meshes reach 0.25-0.32 m toward a raised hand (measured), so hands sank into heads
  const H = a.b.Head; H.updateMatrixWorld(true); const c = H.worldToLocal(a.headPoint()); const lo = V(9, 9, 9), hi = V(-9, -9, -9); const q = V();
  a.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < g.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      if (!/Head|Hat|Hair|Bun|Glass/i.test(names[si.getComponent(i, k)])) continue;
      o.getVertexPosition(i, q).applyMatrix4(o.matrixWorld); H.worldToLocal(q).sub(c); lo.min(q); hi.max(q);
    }
  });
  a.headLo = lo; a.headHi = hi; a.headC = c; a.hem = hem < 9 ? hem : 0; a.beardFront = beard; a.headZ = P.Head.z;
  a.santaSide = max(...a.body.band.map((b) => b.x)) + 0.1;
}
const sweepK = (t) => 1 - ramp(t, 80.3, 81.3);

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
  // v4e: palms on the belly's two flanks (40 deg off the front), not on its peak: there his short forearms lay along the coat (120-124 s)
  belly: (A, side, m) => A.pos('Spine').add(A.dir(m, 0, 0).multiplyScalar(0.64 * (A.belly + 0.03) + A.sleeveR * 0.5)).add(A.dir(0, 0, 1).multiplyScalar(0.77 * (A.belly + 0.03) + A.sleeveR * 0.5)).add(V(0, -0.03, 0)), // v4c: palms on the coat, the thick sleeve outside it
};
const both = (a, b, g) => [a, b, g, 'B'];
const L = (a, b, g) => [a, b, g, 'L'];
const R = (a, b, g) => [a, b, g, 'R'];
const HANDS = {
  granny: [both(36.0, 36.1, G.heart), both(55.0, 57.0, G.room), both(57.75, 59.2, G.heart), R(13.7, 14.9, G.up), both(14.9, 15.6, G.heart), R(52.45, 53.0, G.heart), both(134.4, 135.6, G.clap)],
  pip: [both(10.7, 11.9, G.clap), L(19.0, 19.01, G.up), both(38.7, 40.7, G.count), both(51.4, 52.0, G.cheeks), R(56.6, 57.1, G.sweep), both(57.8, 59.1, G.heart), both(114.9, 116.0, G.cheeks)],
  teo: [both(10.75, 12.0, G.clap), R(14.0, 15.1, G.mouth), both(38.8, 40.75, G.count), R(47.1, 48.3, G.mouth), both(51.5, 52.1, G.belly), R(56.3, 57.05, G.sweep), R(57.82, 59.0, G.heart),
    R(101.7, 103.1, toward([-3.9, 0.35, -0.8], 1))],
  ama: [both(10.8, 11.9, G.clap), both(38.75, 40.65, G.count), R(51.6, 52.3, G.mouth), R(53.1, 54.6, G.up), both(109.6, 109.7, G.cheeks)],
  nico: [R(23.8, 25.6, G.wave)],
  ono: [R(23.75, 25.5, G.wave), R(91.9, 92.9, G.wave), both(134.5, 135.5, G.clap)],
  bea: [R(23.85, 25.8, G.wave), both(134.55, 135.6, G.clap)],
  santa: [R(112.0, 113.0, G.yawn), L(113.05, 113.9, spot([-0.67, 0.87, 3.30])), both(120.5, 121.7, G.belly)],
};
// refrains: hands open from the chest on every "wish"; hands to shoulder height on "year"
const REFRAIN_SWAY = []; const REFRAIN_BOUNCE = [];
for (const line of DATA.lines) {
  if (!/Refrain/.test(line.section)) continue;
  const who = singersOf(line.i);
  for (const w of line.words) {
    const word = w.w.toLowerCase().replace(/[^a-z]/g, '');
    if (w.start < BAR1 - 1 && word === 'wish') for (const n of (line.i === 51 ? ['santa'] : who)) HANDS[n].push(both(w.start - 0.15 + (n === 'teo' && line.i < 2 ? 0.5 : 0), w.start + 0.85, G.wish));
    if (w.start < BAR1 - 1 && word === 'year') for (const n of who) HANDS[n].push(both(w.start - 0.12, w.start + 0.45, G.up));
    if (word === 'christmas') REFRAIN_SWAY.push(w.start);
    if (word === 'happy') REFRAIN_BOUNCE.push(w.start);
  }
}

const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 3.7); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.7 + noise(k, seed) * 2.4; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
const ICED = { cookieHeart: [43.95, 44.6], cookieTree: [46.1, 46.75], cookieStar: [48.2, 48.85] };
/** the set pulls the rope's knot down on 19.0, 21.1 and 23.3 */
const ropePull = (t) => [19.0, 21.1, 23.3].reduce((v, s) => max(v, sin(PI * clamp((t - s + 0.35) / 0.7))), 0) * 0.14;
// little jumps of joy and laughing shoulders
const JOY = [11.0, 19.0, 33.5, 41.9, 55.0, 86.9, 97.9, 116.9, 120.6, 127.1, 129.2, 131.4];
const LAUGH = [51.4, 51.95, 120.5, 121.05];

// ------------------------------------------------------------------ gaze: [from t, target] (name = that head, '@prop', array = point, 'cam')
const SKY = [1.5, 5.5, -5]; const TREE = [0.8, 2.6, 1.6]; const STAR = [0.8, 4.75, 1.6]; const PRINTS = [-3.9, 0.05, -1.5]; const BELLCOTE = [0.8, 3.6, -12];
const EXIT = 'santa'; const HIGH = [-1.2, 5.5, 9]; // the glade's sky, over the lens side so a look up keeps the face in view
const GAZE = {
  granny: [[0, '@doughBowl'], [6.5, '@doughBowl'], [10.9, 'pip'], [11.8, 'ama'], [13.3, 'teo'], [15.6, 'cam'], [19.2, BELLCOTE], [21.0, 'cam'], [27.0, 'ama'], [29.0, 'teo'], [31.2, 'pip'], [32.4, 'cam'], [34.6, '@tray'], [36.5, [-1.9, 0.75, -13.2]], [37.25, 'cam'], [40.0, 'cam'], [42.6, 'ama'], [45.8, 'teo'], [47.6, 'pip'], [49.5, 'cam'], [51.2, 'teo'], [53.4, SKY], [55.0, 'cam'], [57.7, 'teo'], [59.4, 'ama'], [62, 'teo'], [64.6, 'pip'], [66, 'cam'], [68, [-1.4, 1.0, -7.2]], [70.4, [-1.4, 2.4, -7.2]], [72.4, 'pip'], [76, 'cam'], [82, 'ono'], [85, 'pip'], [87, 'ono'], [90, 'cam'], [93, 'ama'], [97.2, 'nico'], [100.2, 'bea'], [101.3, 'teo'], [105.6, [-3.7, 0.4, 1]], [110.4, 'santa'], [116, 'teo'], [118, 'santa'], [124.4, 'ono'], [126.8, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [145.5, 'cam'], [147.8, 'cam'], [151, HIGH], [153.2, 'teo'], [156.2, 'cam'], [159.2, 'ono'], [163.3, 'cam'], [166.4, HIGH], [167.4, 'cam'], [170.4, EXIT]],
  pip: [[0, 'pup'], [3, 'cam'], [7, 'granny'], [10.6, '@doughBowl'], [12.8, 'teo'], [15, '@rope'], [19.2, BELLCOTE], [20.2, 'cam'], [23.7, [-6, 1.2, -4.3]], [25.6, 'ama'], [28, 'teo'], [30, '@cutterStar'], [32.4, '@cookieStar'], [32.9, 'cam'], [34.5, 'granny'], [37.6, 'cam'], [40.9, [-1.9, 0.75, -13.2]], [42.8, 'ama'], [45.5, 'teo'], [47.6, '@cookieStar'], [49.3, 'cam'], [51.3, 'teo'], [52.6, 'ama'], [53.4, '@cookieStar'], [54.4, SKY], [55.1, 'granny'], [57.8, 'ama'], [59.4, 'ama'], [62, 'teo'], [64, 'granny'], [66, 'cam'], [68, 'granny'], [70.4, [-1.4, 2.4, -7.2]], [72.4, 'cam'], [78, 'teo'], [83.2, 'ono'], [89.5, [-5.75, 1.55, -5.05]], [90.6, 'ono'], [92.8, 'ama'], [97, 'nico'], [99.5, 'ama'], [101.3, PRINTS], [104, [-3.8, 0.2, 2]], [110, 'santa'], [114, 'teo'], [118, 'santa'], [122.6, 'clover'], [124.3, 'ono'], [126.9, 'santa'], [129.1, '@bell2'], [130.4, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [145.3, 'cam'], [147.4, 'cam'], [151, HIGH], [154.5, 'granny'], [156.2, 'cam'], [159.3, 'teo'], [163.3, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  teo: [[0, 'pip'], [6, 'pup'], [9, 'granny'], [10.8, '@doughBowl'], [13.9, 'granny'], [15.4, 'cam'], [19.2, BELLCOTE], [20.4, 'cam'], [25.6, 'pip'], [28.2, '@cutterTree'], [30.2, 'pip'], [32.4, '@cookieTree'], [33, 'cam'], [34.7, 'granny'], [38.6, 'cam'], [41.3, [-1.9, 0.75, -13.2]], [42.8, 'ama'], [45.4, '@cookieTree'], [47.2, 'cam'], [50.9, 'cam'], [52.6, 'pip'], [53.6, '@cookieStar'], [54.6, SKY], [55.3, 'granny'], [57.6, 'cam'], [59.5, 'ama'], [62.3, '@bundleGreen'], [65, 'pip'], [68, 'granny'], [70.4, [-1.4, 2.4, -7.2]], [73, 'granny'], [78, 'cam'], [84, 'ono'], [88, '@bundleGreen'], [92, 'ama'], [97.3, 'nico'], [99.7, 'pup'], [101.1, PRINTS], [102.3, [-3.8, 0, 3]], [109.6, 'santa'], [113.7, '@bundleGreen'], [116.3, 'santa'], [118, 'santa'], [122.6, 'clover'], [125, 'santa'], [127, '@bell1'], [128, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.3, 'cam'], [145.6, 'cam'], [151, HIGH], [155, 'santa'], [160.5, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  ama: [[0, 'teo'], [6.5, 'granny'], [10.8, '@doughBowl'], [13.2, 'teo'], [16, 'cam'], [19.2, BELLCOTE], [21.2, 'cam'], [25.6, '@cutterHeart'], [27.5, 'pip'], [30, 'pip'], [32.4, '@cookieHeart'], [33.1, 'cam'], [34.7, 'granny'], [38.6, 'teo'], [41.3, [-1.9, 0.75, -13.2]], [42.8, '@cookieHeart'], [45.4, 'teo'], [49.3, 'cam'], [51.3, 'teo'], [53.1, SKY], [55.3, 'granny'], [57.6, 'cam'], [59.4, '@bundleRed'], [61.6, 'teo'], [64.6, 'pip'], [68, 'pip'], [70.5, [-1.4, 2.4, -7.2]], [73, 'cam'], [80, 'teo'], [84.5, 'ono'], [90, 'pip'], [97, 'nico'], [99.8, 'bea'], [101.4, PRINTS], [104, [-3.8, 0.2, 2]], [110.4, 'santa'], [118, 'santa'], [122.6, 'clover'], [125, 'bea'], [127, 'teo'], [129.2, 'pip'], [130.5, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  nico: [[0, 'kitten'], [4, 'bea'], [9, 'kitten'], [18, [0.8, 1.4, -12]], [23.8, 'cam'], [26, 'kitten'], [34, 'bea'], [42, 'kitten'], [51, [0.5, 1.0, -12]], [60, 'kitten'], [76, 'ono'], [84, 'kitten'], [93.5, 'ama'], [97.8, '@bundleYellow'], [99, 'ama'], [101.3, 'teo'], [111, 'santa'], [123, 'santa'], [132.9, '@bell4'], [133, 'santa'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  ono: [[0, [-5.3, 0, -3.9]], [17.5, [0.8, 1.4, -12]], [23.72, 'cam'], [26.2, [-5.3, 0, -3.9]], [42, [-5.3, 0, -3.9]], [76, 'granny'], [83.2, 'pip'], [86.1, '@bundleRed'], [88.2, [-5.75, 1.55, -5.05]], [90.6, 'pip'], [93, 'granny'], [101.5, [-3.8, 0, -1]], [112, [-3.8, 0, 4]], [121, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [159.3, 'granny'], [163.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  bea: [[0, '@wreath'], [12, 'nico'], [16.9, [0.8, 1.4, -12]], [23.72, 'cam'], [26.2, '@wreath'], [34, 'nico'], [40, '@wreath'], [51, [0.5, 1.0, -12]], [60, 'nico'], [93, 'ama'], [97, 'nico'], [100, [-4.9, 1.35, -0.35]], [101, 'granny'], [112, [-3.8, 0, 3]], [125, 'santa'], [134.4, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [151, HIGH], [156.2, 'cam'], [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [171.6, EXIT]],
  santa: [[0, [-0.5, 0.1, 3.0]], [110.5, 'teo'], [111.9, [-0.5, 0.2, 3.0]], [114.4, 'teo'], [117.9, '@cookieStar'], [119.4, 'cam'], [121, 'teo'], [122.4, 'clover'], [124.4, 'ono'], [126.3, 'teo'], [128.4, 'pip'], [130.2, 'ama'], [131.9, 'nico'], [133.2, 'cam'], [136, 'cam'], [142.1, 'cam'], [143.2, 'cam'], [145.6, 'cam'], [151, HIGH], [156.2, 'cam'], [158.9, 'teo'], [161.8, 'cam'], [166.4, HIGH], [167.4, 'cam'], [170.6, [8, 1.0, 3.8]]],
};

// ------------------------------------------------------------------ dancing, habits
const DANCE = [[16.9, 25.5, 0.3], [25.5, 34, 0.2], [42.4, 50.9, 0.12], [55.0, 57.2, 0.3], [134.3, BAR1 - 0.2, 0.45]];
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
  if (name === 'skirt') { const k = q(A.belly + 0.05, -0.06, A.belly * 0.65); const d = k.distanceTo(sh); return d > A.arm * 0.95 ? sh.clone().addScaledVector(k.sub(sh).add(A.dir(m * 0.06, 0.12, 0)).normalize(), A.arm * 0.95) : k; } // v4e: within reach (Granny's arm stopped short, in her belly, 81 s)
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
function swayArm(A, kind, side, m, t, p) {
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
    const url = (n) => `/media/episode-57-cast-v3/${n}.glb`;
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
      a.spine2Y = P.Spine2.y;
      measureMore(a, n);
      rigTorso(a); // v4c: the outline follows the back
      rigHands(a);
      a.morphKeys = new Set(); a.obj.traverse((o) => { for (const k in o.morphTargetDictionary || {}) a.morphKeys.add(k); });
      a.missingKeys = NEW_KEYS.filter((k) => !a.morphKeys.has(k));
      // how far the front of the body really stands out, measured on the model
      const bands = a.body.band.filter((_, i) => { const y = (i + 0.5) / a.body.band.length * a.body.top; return y > a.hipY && y < a.shoulderY - 0.05; });
      a.belly = max(0.05, ...bands.map((q) => q.f));
      return a;
    }));
    const s = new Xmas57Stage();
    s.set = buildXmas57(); s.group = s.set.group;
    const ground = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    s.ground = ground;
    // v4: safe marks and a spacing solver (Xmas57Space.js) before the plans become journeys
    s.obs = obstaclesOf(s.set); s.obs.push({ name: 'kitten', x: KITTEN[0], z: KITTEN[1], r: 0.16, top: 0.3 });
    const plans = journeys(ground); const A = Object.fromEntries(people.map((p) => [p.name, p]));
    const who = {};
    // v4b: seated Santa's knees and resting hands reach ~0.15 m past his standing outline (Teo's head met his hand at 123-124 s)
    for (const n of NAMES) who[n] = { r: floorRadius(A[n]) + (n === 'santa' ? 0.15 : 0), rLow: max(...A[n].body.band.map((b) => max(b.x, b.f, b.b))) + 0.02, below: A[n].height - 2 * A[n].headHalf, mass: n === 'santa' ? 4 : KIDS.includes(n) ? 1 : 1.3, present: (t) => n !== 'santa' || t >= CUT,
      at: n === 'santa' ? (t) => (t < DANCE_CUT ? [lerp(STAND[0], BENCH[0], slideK(t)), lerp(STAND[1], BENCH[1], slideK(t))] : null) : null, skip: n === 'santa' ? (o) => /^(bench|sack)/.test(o.name) : (o) => false };
    who.pup = { r: 0.22, mass: 0.5, present: () => true, skip: () => false, gap: 0.04 };
    who.clover = { r: 0.48, mass: 6, present: (t) => t >= CUT, skip: () => false };
    s.space = solveJourneys(plans, who, buildJourney, s.obs, ground, DANCE_CUT);
    s.J = Object.fromEntries(Object.entries(plans).map(([n, P]) => [n, buildJourney(P)]));
    s.radius = Object.fromEntries(NAMES.map((n) => [n, who[n].r]));
    s.turns = Object.fromEntries(Object.entries(s.J).map(([n, j]) => [n, turnTable(j)]));
    s.pivots = Object.fromEntries(Object.entries(s.turns).map(([n, a]) => [n, pivotSegments(a)]));
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    // the finale's offset field: every dancer keeps its room, the steps are planted from the solved roots
    s.finale = null;
    const pets = [{ x: 1.5, z: 6.1, r: 0.24, from: DANCE_CUT, to: END + 2 }];
    for (let t = DANCE_CUT; t < END + 1; t += 0.25) { const c = s.J.clover.at(t).p; pets.push({ x: c.x, z: c.z, r: 0.5, from: t - 0.13, to: t + 0.13 }); }
    const bar = (t) => (t - BAR1) / 2.0898;
    const gapOf = (a, b, t) => { const k = [a, b].sort().join(); const x = bar(t); if (k === 'santa,teo' && x > 7.6 && x < 10.4) return -0.14; if (k === 'granny,ono' && x > 7.6 && x < 10.4) return -0.06; return 0; };
    s.finale = solveField(NAMES, (n, t) => { const r = s.rootOf(n, t); return { x: r.x, z: r.z }; }, (n) => s.radius[n], (n) => (n === 'santa' ? 1.4 : 1), DANCE_CUT, END + 0.5, pets, gapOf, s.space);
    console.log('xmas57 v4 space:', s.space.join(' | '));
    for (const a of people) s.group.add(a.holder);
    s.pets = { pup: await Actor.load(url('pup'), 'pup'), kitten: await Actor.load(url('kitten'), 'kitten') };
    for (const p of Object.values(s.pets)) s.group.add(p.holder);
    firmBelly(s.pets.pup);
    s.deer = new Deer({ scale: 0.8, coat: '#c98a52', pale: '#fdf0dc', seed: 7 }); s.group.add(s.deer.group); harness(s.deer);
    // Santa's four belt bells: where each hangs on his belt (in his hips' frame), and its node
    s.beltBells = [1, 2, 3, 4].map((i) => {
      const santa = s.actors.santa; const o = santa.obj.getObjectByName(`bell_belt${i}`);
      santa.holder.updateMatrixWorld(true);
      const c = o ? new THREE.Box3().setFromObject(o).getCenter(V()) : santa.pos('Hips');
      return { node: o, local: santa.b.Hips.worldToLocal(c) };
    });
    s.nose = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: '#3fae5a', roughness: 0.6 })); s.nose.scale.set(0.024, 0.02, 0.016); s.group.add(s.nose);
    // the two halves of Santa's cookie (copies of the star, smaller)
    for (const name of ['halfA', 'halfB']) {
      const g = new THREE.Group(); const c = s.set.props.cookieStar?.group.children[0]?.clone(true);
      if (c) { c.visible = true; c.scale.set(0.45, 0.8, 0.8); g.add(c); }
      s.group.add(g); s.set.props[name] = { group: g };
    }
    s.props = {};
    for (const name of [...Object.keys(PLAY.P), 'rope']) {
      let p = s.set.props?.[name];
      if (!p) { console.warn('xmas57: set has no prop', name); p = { group: new THREE.Group() }; s.group.add(p.group); }
      s.group.updateMatrixWorld(true);
      s.props[name] = { src: p, obj: p.group, home: p.group.getWorldPosition(V()), homeQ: p.group.getWorldQuaternion(new THREE.Quaternion()) };
    }
    // a puff of snow at the end of every broom stroke
    s.puff = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 6, 5), new THREE.MeshStandardMaterial({ color: '#f6f9ff', roughness: 0.8 }), 12); s.puff.frustumCulled = false; s.group.add(s.puff);
    s.play = PLAY;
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

  heading(n, t) {
    let h = sample(this.turns[n], t);
    // v4c: seated, Santa's pelvis stays square on the bench (heading -25); he turns to people with his chest and head. v4b turned his
    // whole body up to 45 deg on the seat while his feet stayed put, so the thighs twisted down into the slats (gate 14 Dec)
    if (n === 'santa' && t < DANCE_CUT) { const k = seatK(t); if (k > 0) h = lerpAngle(h, -25 * D2R, k); }
    if (!NAMES.includes(n) || t < BAR1 - 0.6) return h;
    return h + danceOffset(n, t, this.base(n, t)).dh * D2R;
  }

  /** the journey position, before the finale's steps (Santa slides from the bench to his feet as he rises) */
  base(n, t) {
    const p = this.J[n].at(t).p.clone();
    if (n === 'santa' && t < DANCE_CUT) { const k = slideK(t); p.x = lerp(STAND[0], BENCH[0], k); p.z = lerp(STAND[1], BENCH[1], k); }
    return { x: p.x, y: p.y, z: p.z, h: sample(this.turns[n], t) / D2R };
  }

  /** v4c: the ground under a whole sole (heel, toe, both edges), not only under the ankle: a toe on a drift or a doorstep edge
   *  no longer sinks into it (gate 14 Dec: Granny's boot 6 cm in a drift by the bench, Ono's at his doorstep) */
  sole(A, x, z, h) {
    let g = this.ground(x, z); const f = A.foot; if (!f) return g; const c = cos(h), s = sin(h);
    for (const [lx, lz] of [[f.x0, f.z0], [f.x1, f.z0], [f.x0, f.z1], [f.x1, f.z1], [0, f.z1], [0, f.z0], [f.x0, 0], [f.x1, 0]]) g = max(g, this.ground(x + c * lx + s * lz, z - s * lx + c * lz));
    return g;
  }

  /** where a person stands at time t */
  rootOf(n, t) {
    const b = this.base(n, t); const p = V(b.x, b.y, b.z);
    if (NAMES.includes(n) && t >= BAR1 - 0.6) { const o = danceOffset(n, t, b); p.x += o.dx; p.z += o.dz; }
    if (this.finale && t >= DANCE_CUT && NAMES.includes(n)) { const o = this.finale(n, t); p.x += o[0]; p.z += o[1]; }
    return p;
  }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'pup' || v === 'kitten') return this.pets[v].holder.position.clone().add(V(0, 0.3, 0));
    if (v === 'clover') return this.deer.group.position.clone().add(V(0, 0.85, 0));
    if (v[0] === '@') { const name = v.slice(1); return this.poses?.[name]?.p.clone() || this.props[name].home.clone(); }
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

  // ---------------------------------------------------------------- props: the object is the master
  /** what the prop timelines need to know about the posed cast */
  context(t) {
    return {
      t, actor: (n) => this.actors[n], root: (n, at) => this.rootOf(n, at), heading: (n, at) => this.heading(n, at),
      chest: (n) => this.actors[n].pos('Spine2'),
      chestYaw: (n, at) => { if (abs(at - t) > 1e-6) return this.heading(n, at); const A = this.actors[n]; const f = V(0, 0, 1).applyQuaternion(A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert())); return hypot(f.x, f.z) > 0.2 ? atan2(f.x, f.z) : this.heading(n, at); },
      bone: (n, b) => this.actors[n].pos(b), head: (n) => this.actors[n].headPoint(),
      pose: (name) => this.poses[name] || { p: this.props[name].home.clone(), q: this.props[name].homeQ.clone() },
      muzzle: () => this.deer.mouthAnchor.getWorldPosition(V()),
      /** v4: where someone's head, chest and shoulders will be at time `at` (for exchange points), from the measured rig */
      est: (n, at) => {
        const A = this.actors[n]; const r = this.rootOf(n, at); const h = this.heading(n, at); const sit = n === 'santa' && at < DANCE_CUT ? seatK(at) : 0;
        const dy = sit * (SEAT_TOP + A.thighR + 0.005 - A.jointY); const lean = KIDS.includes(n) ? 0.05 : n === 'santa' ? 0.08 : 0.14; // v4e: seated Santa's shoulders come only ~8 cm forward (0.2 put the green parcel 0.64 m from his shoulder, past his 0.47 m arm: his wrists stopped in his coat, 116 s)
        const fwd = V(sin(h), 0, cos(h)), left = V(cos(h), 0, -sin(h));
        return { front: A.belly, arm: A.arm, lean, headR: headR(n, A), chest: r.y + A.spine2Y + dy,
          head: V(r.x, r.y + A.height - A.headHalf + dy, r.z).addScaledVector(fwd, lean * 0.5),
          shoulder: (side) => V(r.x, r.y + A.shoulderY + dy, r.z).addScaledVector(left, side * A.shoulderX).addScaledVector(fwd, lean) };
      },
      petMouth: (n) => this.pets[n].pos('Head').add(this.pets[n].dir(0, 0, 1).multiplyScalar(0.08)),
      beltBell: (i) => this.actors.santa.b.Hips.localToWorld(this.beltBells[i - 1].local.clone()),
      /** in the finale the move says where the bell hand goes */
      bell: (n, at, p) => {
        const w = danceK(t); if (w <= 0) return;
        const rest = p.clone().add(V(0, 0.07, 0));
        const to = this.moveWrist(n, 'Right', -1, t, rest).add(V(0, -0.06, 0)).add(this.actors[n].dir(0, 0, 1).multiplyScalar(0.03));
        const A = this.actors[n]; const near = this.near(n, 1); clearHand(A, 'Right', -1, to, near.others, HANDBOX, { halves: near.halves, pad: 0.075 });
        p.lerp(to, w);
      },
    };
  }

  /** world pose of every prop at time t (null = not there) */
  posesAt(t) {
    this.poses = {}; this.world = {};
    const C = this.context(t);
    for (const name of ['tray', ...Object.keys(PLAY.P).filter((k) => k !== 'tray')]) {
      const keys = PLAY.P[name]; const P = this.props[name];
      let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
      // blend from the pose before; short keys may still be blending from the one before that
      const at = (k, depth) => {
        const now = keys[k][1] === 'home' ? { p: P.home.clone(), q: P.homeQ.clone() } : keys[k][1](C, t);
        const d = keys[k][2] ?? 0;
        if (!now || k === 0 || depth > 2 || d <= 0 || t >= keys[k][0] + d) return now;
        const was = at(k - 1, depth + 1); if (!was) return now;
        const u = ease((t - keys[k][0]) / d);
        return { p: was.p.lerp(now.p, u), q: was.q.slerp(now.q, u) };
      };
      this.poses[name] = at(i, 0);
      this.world[name] = keys[i][1] === 'home' || !!keys[i][1].world;
      // v4: a carried object stays out of its carrier's clothes and out of the furniture (v3 sank the lantern into Granny and the counter)
      const pose = this.poses[name]; const cf = keys[i][1].carry;
      if (pose && cf && !this.world[name]) {
        const A = this.actors[cf]; const out = V(); const c = pose.p.clone().add(V(0, CARRY[name]?.[0] ?? 0.05, 0)); const pad = CARRY[name]?.[1] ?? 0.06;
        if (insideBody(A, c, pad, out) > 0) { pose.p.add(out); c.add(out); }
        const ol = outOfLap(A, c, pad); if (ol) pose.p.add(ol);
        for (const B of HANDBOX) { if (pose.p.x > B.x0 - pad && pose.p.x < B.x1 + pad && pose.p.z > B.z0 - pad && pose.p.z < B.z1 + pad && pose.p.y < B.y1 + 0.005) pose.p.y = B.y1 + 0.005; }
      }
    }
  }

  /** the props a head must keep out of: a sphere each, and who carries it (a carried prop moves with its carrier's chest) */
  headProps(t) {
    const out = []; const add = (name, dy, r) => { const q = this.poses[name]; if (!q) return; out.push({ name, c: q.p.clone().add(V(0, dy, 0)), r, rider: this.world[name] ? null : this.rider(name, t, q.p) }); };
    add('doughBowl', 0.07, 0.17); add('lantern', 0.13, 0.09); add('basket', 0.08, 0.14); add('wreath', 0.21, 0.16);
    for (const k of ['Pink', 'Green', 'Yellow']) add(`bag${k}`, 0.08, 0.06);
    for (const k of ['Heart', 'Tree', 'Star']) add(`cutter${k}`, 0.02, 0.065);
    for (const k of ['Red', 'Green', 'Yellow']) add(`bundle${k}`, 0.05, 0.085);
    for (let i = 1; i <= 4; i++) add(`bell${i}`, 0.06, 0.065);
    out.push({ name: 'lamp2', c: V(-4.9, 1.35, -0.35), r: 0.13, rider: null }, { name: 'lamp1', c: V(-5.75, 1.55, -5.05), r: 0.13, rider: null });
    return out;
  }

  /** who carries a prop at t: an active grab, else the nearest chest within 0.5 m */
  rider(name, t, p) {
    const g = PLAY.G.find((x) => x.prop === name && t > x.a && t < x.e); if (g) return g.who;
    let best = null, bd = 0.5; for (const n of NAMES) { const d = this.actors[n].pos('Spine2').distanceTo(p); if (d < bd) { bd = d; best = n; } } return best;
  }

  /** put every prop where it belongs after the people are posed */
  placeProps(t) {
    // bells hang from a wrist loop while the hands are busy
    for (const [name, who] of [['bell1', 'teo'], ['bell2', 'pip'], ['bell3', 'ama'], ['bell4', 'nico']]) {
      const k = max(span(t, 157.0, 163.45, 0.3), span(t, 173.7, 182.2, 0.3));
      this.props[name].src.loop?.(k);
      if (k > 0 && this.poses[name]) {
        const sway = sin(t * 7 + who.length) * 0.012;
        // v4c: the bell hangs from the wrist loop on the outside of the arm: with the hand raised, straight down was along the
        // forearm (gate: forearm through the bell, 157-182 s); it now swings out just far enough to clear the sleeve and the hand
        const A = this.actors[who]; const w = A.pos('RightHand'); const ax = A.pos('RightForeArm').sub(w).normalize(); const outward = A.dir(-1, 0, 0);
        let d = V(sway * 4, -1, 0).normalize(); const R = max(A.sleeveR, A.handR) + 0.075, Lc = 0.115; /* the bell's own radius over the sleeve (0.055 left 2-4 cm) */ const ca = sqrt(max(0, 1 - min(1, R / Lc) ** 2));
        const along = d.dot(ax); if (abs(along) > ca) { const perp = d.clone().addScaledVector(ax, -along).addScaledVector(outward, 0.05).normalize(); d = perp.multiplyScalar(sqrt(1 - ca * ca)).addScaledVector(ax, Math.sign(along) * ca).normalize(); }
        const p = w.clone().addScaledVector(d, 0.175); const q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, this.heading(who, t), 0, 'YXZ')));
        this.poses[name] = { p: this.poses[name].p.lerp(p, k), q: this.poses[name].q.slerp(q, k) };
      }
    }
    for (const name of Object.keys(PLAY.P)) {
      const P = this.props[name]; const now = this.poses[name];
      P.obj.visible = !!now;
      if (!now) continue;
      const parent = P.obj.parent; parent.updateMatrixWorld(true);
      P.obj.position.copy(parent.worldToLocal(now.p.clone())); P.obj.quaternion.copy(parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(now.q));
      P.obj.updateMatrixWorld(true);
    }
    for (const [name, [a, b]] of Object.entries(ICED)) this.props[name].src.iced?.(t < 59.3 ? ramp(t, a, b) : 1);
    this.props.bundleGreen.src.open?.(t < 125.0 ? ramp(t, 117.5, 117.8) : 1 - ramp(t, 125.0, 125.4));
    this.props.bundleGreen.src.cookie?.(t < 117.8); // the mini star comes out of this bundle
    this.props.cookieStar.obj.scale.set(t >= 118.5 && t < 123 ? 0.82 : 1, 1, 1); // a bite
    for (const n of ['halfA', 'halfB']) this.props[n].obj.scale.setScalar(max(0.001, 1 - ramp(t, 123.45, 123.9)));
    this.beltBells.forEach((b, i) => { if (b.node) b.node.visible = t < [126.27, 128.35, 130.11, 132.09][i]; });
    // the puff of snow off the bristles at the end of each push
    const m = new THREE.Matrix4(); const B = t < 80.3 && !(t > 23.3 && t < 26) ? broomPose(this.context(t), t) : null;
    const h = this.heading('ono', t);
    for (let i = 0; i < 12; i++) {
      const k = B && !B.push ? (B.u - 0.61) / 0.39 : 0;
      if (k <= 0) { m.makeScale(0, 0, 0); this.puff.setMatrixAt(i, m); continue; }
      const a = noise(i, 3) * 2 - 1; const d = 0.05 + 0.16 * noise(i, 5) * k;
      const p = B.p.clone().add(V(cos(h) * (d + 0.05 * a) + sin(h) * a * 0.07, 0.02 + 0.1 * sin(PI * k) * noise(i, 7), -sin(h) * (d + 0.05 * a) + cos(h) * a * 0.07));
      m.makeScale(1 - k * 0.6, 1 - k * 0.6, 1 - k * 0.6).setPosition(p); this.puff.setMatrixAt(i, m);
    }
    this.puff.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- one person at time t: the body first
  body(n, t, cam) {
    const A = this.actors[n]; const Jn = this.J[n];
    const state = Jn.at(t); const root = this.rootOf(n, t); const heading = this.heading(n, t);
    const finale = t >= BAR1 - 0.4;
    const walk = !finale && state.walk && state.walk.w.len > 0.05 ? state.walk : null;
    const h = A.height; const seed = 3 + NAMES.indexOf(n) * 7; const kid = KIDS.includes(n);
    A.place(root, heading, 0, 1);
    const seat = n === 'santa' ? seatK(t) : 0;
    const crouch = min(down(t, CROUCH[n] || []) + (n === 'ono' ? 0.03 * sweepK(t) : 0), max(0.02, A.hem - 0.02)); // v4: the hem stays out of the snow
    const gaitOf = (w) => { const sp = w.len / max(0.4, w.b - w.a); return { step: clamp(sp / 2.3, 0.07, 0.6 * A.leg), duty: 0.6 }; };
    const gait = walk ? gaitOf(walk.w) : null;
    const side = (w) => (w.len < 0.45 ? heading : null);
    const feet = walk ? stepFeet({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, A.hipX + 0.012, gait.duty, side(walk.w)) : null;
    let blend = null;
    if (!walk && !finale) for (const w of Jn.walks) { if (w.len < 0.05) continue; const g = gaitOf(w); if (t >= w.b && t < w.b + 0.45) blend = { f: stepFeet({ w, s: w.len - 1e-3 }, g.step, A.hipX + 0.012, g.duty, side(w)), k: 1 - ease((t - w.b) / 0.45) }; else if (!w.jump && t < w.a && t >= w.a - 0.4) blend = { f: stepFeet({ w, s: 0 }, g.step, A.hipX + 0.012, g.duty, side(w)), k: ease((t - (w.a - 0.4)) / 0.4) }; }
    // the finale: every step is a real one, planted where the body will be while the foot stays down
    let dfeet = null; let speed = 0;
    if (finale) {
      dfeet = {};
      const raw = (side, phase, k) => { let at = (k + phase + 0.75) * STEP; if (t >= DANCE_CUT) at = max(at, DANCE_CUT + 0.02); else at = min(at, DANCE_CUT - 0.01); const r = this.rootOf(n, at); const a = this.heading(n, at); const lat = side * (A.hipX + 0.012 * h); return { p: V(r.x + cos(a) * lat, r.y, r.z - sin(a) * lat), h: a }; };
      // v4c: each foot lands on its own side of the other one: in a side slide the body travels ~0.45 m between two plants, so the
      // trailing foot landed across the leading one (gate: shins and thighs through each other in every SL bar, 147 s and 172 s)
      const sideNeed = 2 * max(-A.foot.x0, A.foot.x1) + 0.02;
      for (const [name, side, phase] of [['Left', 1, 0], ['Right', -1, 0.5]]) {
        const x = t / STEP - phase; const c = floor(x); const f = x - c;
        const plant = (k) => { const p = raw(side, phase, k); const o = raw(-side, phase ? 0 : 0.5, phase ? k : k - 1); const left = V(cos(p.h), 0, -sin(p.h)); const s0 = p.p.clone().sub(o.p).dot(left) * side; if (s0 < sideNeed) p.p.addScaledVector(left, side * (sideNeed - s0)); return p; };
        const to = plant(c);
        if (f >= 0.5) dfeet[name] = { p: to.p, h: to.h, lift: 0 };
        else { const from = plant(c - 1); const u = f / 0.5; const moved = from.p.distanceTo(to.p) + abs(atan2(sin(to.h - from.h), cos(to.h - from.h))) * 0.08; dfeet[name] = { p: from.p.lerp(to.p, ease(u)), h: lerpAngle(from.h, to.h, ease(u)), lift: sin(PI * u) * clamp(moved / 0.06), u }; }
      }
      // v4c: a swinging foot goes round the planted one: in spins and slides the straight path between two plants crossed the other
      // foot and shin (gate: feet, shins and thighs through each other in the finale, shots 56-68)
      const need = 2 * max(-A.foot.x0, A.foot.x1) + 0.035;
      for (const [sw, st] of [['Left', 'Right'], ['Right', 'Left']]) {
        const a = dfeet[sw], b = dfeet[st]; if (a.u === undefined) continue;
        const d = V(a.p.x - b.p.x, 0, a.p.z - b.p.z); const L0 = d.length(); if (L0 >= need) continue;
        if (L0 < 1e-3) d.copy(A.dir(sw === 'Left' ? 1 : -1, 0, 0)).setY(0); d.normalize();
        a.p.addScaledVector(d, (need - L0) * min(1, sin(PI * a.u) * 3));
      }
      const a = this.rootOf(n, t - 0.1), b = this.rootOf(n, t + 0.1); speed = (t - 0.1 < DANCE_CUT) === (t + 0.1 < DANCE_CUT) ? hypot(b.x - a.x, b.z - a.z) / 0.2 : 0;
    }
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / max(0.12, gait.step)) : finale ? clamp((speed - 0.15) / 0.2) : 0;
    const phase = feet ? feet.phase : 0;
    const still = 1 - clamp(moving);
    const free = still * (1 - seat);
    const sings = singing(n, t);
    const style = STYLE[n];
    const beatP = PI * (t - BEAT0 - style.late) / BEAT;
    const F = danceK(t); const move = finale ? danceBody(n, t, A) : null;
    const D = danceAt(t) * (kid ? 1 : n === 'santa' ? 0.7 : 0.4) * free * (1 - clamp(crouch * 5));
    const easy = (sings ? 1 : 0.35) * free * (1 - D) * (1 - F);
    const turning = !walk && !finale && still > 0.95 && seat < 0.5 && !(blend && blend.k > 0.001) ? turnFeet(this.pivots[n], t) : null;
    const sway1 = bumps(t - style.lag, REFRAIN_SWAY, 0.75) * (sings ? 1 : 0) * free * (1 - F);
    const bounce = D * (0.5 + 0.5 * cos(2 * beatP)) ** 1.7 * 0.14 * style.bounce * A.leg + (sings ? bumps(t - style.lag * 0.5, REFRAIN_BOUNCE, 0.45) * 0.07 * A.leg : 0) * free * (1 - F);
    const laugh = LAUGH.reduce((v, s) => { const u = t - s - style.lag; const who = s < 100 ? ['pip', 'ama', 'teo', 'granny'].includes(n) : n === 'santa'; return who && u > 0 && u < 0.6 ? v + abs(sin(u * PI / 0.2)) * (1 - u / 0.6) : v; }, 0);
    const weight = held(t, seed, 3.4) * free * (1 - D) * (1 - F);
    const swayX = D * sin(beatP) * h * 0.075 * style.sway + easy * sin(beatP / 2) * 0.014 + sway1 * h * 0.045 * (noise(seed, 2) > 0.5 ? 1 : -1) + (move ? move.sway * F : 0);
    const sway = feet ? sin(phase) * 0.018 * moving : weight * 0.022 * h;
    const bob = feet ? (sin(phase) ** 2 - 0.5) * (kid ? 0.028 : 0.018) * ease(moving) - 0.004 : 0;
    const eye = this.lookTarget(A, t - 0.2, GAZE[n], cam).sub(A.holder.position); const off = atan2(sin(atan2(eye.x, eye.z) - heading), cos(atan2(eye.x, eye.z) - heading));
    const chestYaw = abs(off) < 2.3 ? clamp(off * 0.45, -0.5, 0.5) * (1 - moving * 0.8) * (1 - F * 0.7) : 0;
    // small jumps of joy for the children, bent knees first
    const jump = (kid ? bumps(t - style.lag, JOY, 0.45) * (n === 'teo' ? 0.045 : 0.03) * free * (1 - clamp(crouch * 8)) : 0) + (move ? move.hop * F : 0);
    const dip = kid ? bumps(t - style.lag + 0.22, JOY, 0.4) * 0.03 * free : 0;
    const tall = max(0, A.leg * 0.997 - (A.jointY - A.ankle)) * (1 - seat);
    const hipSeat = SEAT_TOP + A.thighR + 0.005; // v4: the thighs rest on the slats (v3 put the hip joint at 0.43 and sank the thighs)
    let drop = -tall + crouch + seat * (A.jointY - hipSeat) + bounce + dip + (move ? move.drop * F : 0);
    const planted = feet || dfeet;
    if (planted && seat < 0.5) for (const side of ['Left', 'Right']) { const f = planted[side]; const hp = A.local((side === 'Left' ? 1 : -1) * A.hipX, A.jointY, 0); const d = hypot(f.p.x - hp.x, f.p.z - hp.z); const len = A.leg * 0.997; const need = (A.jointY - A.ankle) - sqrt(max(0.01, len * len - d * d)); drop = max(drop, need + bob); }
    const lead = walk || turning ? clamp(atan2(sin(this.heading(n, t + 0.3) - heading), cos(this.heading(n, t + 0.3) - heading)), -0.6, 0.6) : 0;
    const bow = down(t, BOW[n] || []);
    const nod = sin(beatP);
    A.shift('Hips', sway + swayX, bob - drop + jump + max(0, sin(t * 2.1 + seed)) * 0.0015 + laugh * 0.008, -crouch * 0.18);
    A.turn('Hips', 0, feet ? -cos(phase) * 0.1 * moving : D * sin(beatP) * 0.08 + chestYaw * 0.18 * (1 - seat), // v4c: a seated pelvis stays square on the seat (v4b turned it with the gaze and sank a thigh 6 cm into the slats)
      feet ? sin(phase) * 0.045 * moving : -weight * 0.055 - D * nod * 0.1 + (move ? move.roll * F * 0.35 : 0) + (n === 'bea' ? 0.05 * free * (1 - F) : 0));
    // Mr Ono stoops a little; while he sweeps the bow includes it
    const lean = (walk ? 0.045 : 0.01) + crouch * 0.6 + bow - laugh * 0.05 + (n === 'ono' ? lerp(0.12, 0.42, sweepK(t)) * (1 - span(t, 23.4, 25.9, 0.5) * 0.7 * sweepK(t)) * (1 - 0.7 * F) : 0);
    const stroke = n === 'ono' && sweepK(t) > 0 ? broomPose(this.context(t), t) : null;
    const reachYaw = stroke ? (stroke.side - 0.5) * 0.34 * sweepK(t) * (1 - stroke.wave) : 0;
    A.turn('Spine', lean * 0.4, chestYaw * 0.29 + (feet ? cos(phase) * 0.05 * moving : 0) + reachYaw * 0.5 + (move ? move.twist * F * 0.5 : 0), held(t, seed + 2, 3.9) * 0.015 + weight * 0.035 - D * nod * 0.07 - easy * sin(beatP / 2) * 0.02 - sway1 * 0.05 + (move ? move.roll * F * 0.4 : 0));
    A.turn('Spine1', lean * 0.35 + sin(t * 2.2 + seed) * 0.006, chestYaw * 0.29 + (move ? move.twist * F * 0.3 : 0), -D * nod * 0.04 + weight * 0.018 + (move ? move.roll * F * 0.3 : 0));
    A.turn('Spine2', lean * 0.25 + sin(t * 2.2 + seed) * 0.008 + laugh * 0.03, chestYaw * 0.24 + lead * 0.35 + reachYaw * 0.5 + (move ? move.twist * F * 0.2 : 0), 0); // the chest leads a turn
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let pitch = 0; let yaw = m * (n === 'teo' ? 0.24 : 0.09);
      if (feet) {
        const f = feet[side]; target = f.p.clone(); target.y += A.ankle + f.lift * (max(0.028, A.leg * 0.085) + (f.dy || 0) * 1.25);
        target.y = max(target.y, this.sole(A, target.x, target.z, heading) + A.ankle); // over a step edge, never through it
        pitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : 0;
      } else if (dfeet) {
        const f = dfeet[side]; target = f.p.clone(); target.y = this.sole(A, target.x, target.z, f.h) + A.ankle + f.lift * A.leg * 0.14 + jump;
        const d = f.h - heading; yaw += atan2(sin(d), cos(d));
        const { code, u, tb } = barAt(n, t);
        if (code === 'STEO') target.y += 0.04 * hit(t, tb + (side === 'Left' ? 0 : BEAT) + 0.02, 0.4);
        if (code === 'SGRAN' && floor(u * 6) % 2 === (side === 'Left' ? 0 : 1)) target.addScaledVector(A.dir(0, 0, 1), 0.08 * sin(PI * ((u * 6) % 1)));
      } else {
        const out = D * max(0, -m * sin(beatP)); // the free foot steps out and taps
        target = A.local(m * (A.hipX + 0.012 * h + out * 0.045), A.ankle, 0);
        if (turning) { const f = turning[side]; const lat = m * (A.hipX + 0.012 * h + out * 0.045); target.set(root.x + cos(f.h) * lat, 0, root.z - sin(f.h) * lat); const d = f.h - heading; yaw += atan2(sin(d), cos(d)); }
        target.y = this.sole(A, target.x, target.z, heading) + A.ankle + out * 0.04 + min(1, out * 8) * 0.008 + jump + (turning ? turning[side].lift * A.leg * 0.09 : 0);
        pitch = out * 0.35;
        if (blend && blend.k > 0.001) { const f = blend.f[side]; const tp = f.p.clone(); tp.y += A.ankle + f.lift * 0.03; target.lerp(tp, blend.k); }
      }
      if (n === 'santa' && seat > 0.001) { // on the bench his short legs reach forward; rising, his boots come down and stay planted
        // v4e: the shins reach forward ~40 deg from the knee (a short sitter's dangling legs), so the boots stand out in front of the
        // seat and he reads as sitting at a glance; v4d hung them straight down under his belly, which read as standing (draft 10)
        const kick = SANTA_KICK * seat; const hh = lerp(-20, -25, seat) * D2R; const lat = m * (A.hipX + 0.02); const fwd = lerp(0, A.thigh * 0.95 + 0.03 + A.shin * sin(kick), seat);
        const cx = lerp(STAND[0], BENCH[0], slideK(t)), cz = lerp(STAND[1], BENCH[1], slideK(t));
        const fx = cx + cos(hh) * lat + sin(hh) * fwd, fz = cz - sin(hh) * lat + cos(hh) * fwd;
        const y = this.ground(fx, fz) + A.ankle + seat * max(0, hipSeat - A.shin * cos(kick) - A.ankle);
        pitch -= kick * 0.5;
        target.lerp(V(fx, y, fz), ramp(seat, 0, 0.3));
      }
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * (0.1 + seat * 0.15), seat * 0.6, 1));
      A.level(`${side}Foot`, pitch);
      A.turn(`${side}Foot`, 0, yaw, 0);
    }
    return { feet, moving, seat, free, sings, D, F, move, easy, beatP, weight, lead, seed, kid, laugh, bounce, phase };
  }

  /** the people near n (for hand room) and, in the dance, the neighbours whose side a hand must not cross (partners excepted) */
  near(n, F) {
    const me = this.actors[n].holder.position; const others = []; const halves = [];
    const t = this.t;
    for (const o of NAMES) {
      if (o === n || (o === 'santa' && t < CUT)) continue; const A = this.actors[o]; const d = me.distanceTo(A.holder.position);
      if (d < 1.6) others.push({ n: o, A });
      // v4e: partners keep the rule too: a joined or high-fived hand is put on its point by the contact after this rule, and while
      // the contact fades the hand stays on its own side (v4c exempted partners, and Mr Ono's and Granny's arms crossed letting go,
      // 163.3 s); people standing close outside the dance keep it as well (Teo's and Pip's forearms at the table, 46-53 s)
      if ((F > 0.01 && d < 1.8) || d < 0.8) halves.push({ n: o, A });
    }
    return { others, halves: halves.length ? halves : null };
  }

  armContext(n, side, m, t) {
    return { A: this.actors[n], t, m, side, actor: (who) => this.actors[who], shoulder: (who) => this.actors[who].pos('Spine2').add(V(0, this.actors[who].shoulderY - this.actors[who].spine2Y, 0)) };
  }

  /** world point, palm direction and finger direction of a socket on a posed prop */
  socket(g, A, side) {
    const pose = this.poses[g.prop]; if (!pose) return null;
    if (g.prop === 'broom') { // a hand round the handle, from the holder's side of it
      const axis = V(0, 1, 0).applyQuaternion(pose.q); const sh = A.pos(`${side}Arm`);
      const along = g.socket === 'upper' ? lerp(0.9, 1.02, clamp(pose.p.distanceTo(V(-5.75, 0.004, -4.83)) / 0.3)) /* 0.9 when leaned on the wall (1.02 met the wall), 1.02 while sweeping */ : clamp(sh.clone().sub(pose.p).dot(axis), 0.8, 0.9);
      const c = pose.p.clone().addScaledVector(axis, along);
      const n = c.clone().sub(sh); n.addScaledVector(axis, -n.dot(axis)).normalize();
      const f = axis.clone().cross(n).normalize(); if (f.dot(A.dir(0, -0.3, 1)) < 0) f.negate();
      return { p: c.addScaledVector(n, -0.017), n, f, curl: 0.8 };
    }
    const kind = /^(bundle|bell|cutter|bag)/.exec(g.prop)?.[1] ?? (/^(cookie|half)/.test(g.prop) ? 'cookie' : g.prop === 'doughBowl' ? 'bowl' : g.prop);
    const s = SOCKETS[kind][g.socket];
    return { p: s.p.clone().applyQuaternion(pose.q).add(pose.p), n: s.n.clone().applyQuaternion(pose.q), f: s.f.clone().applyQuaternion(pose.q), curl: s.curl };
  }

  /** everything one palm has to touch at time t, with how strongly */
  contacts(n, side, m, t, A) {
    const out = [];
    const add = (p, nv, f, c, w, name) => { if (w > 0.001) out.push({ p, n: nv, f, curl: c, w, name }); };
    for (const g of PLAY.G) {
      if (g.who !== n || g.side !== side || t <= g.a || t >= g.e) continue;
      const w = ramp(t, g.a, g.c) * (1 - ramp(t, g.r, g.e)); if (!(w > 0.001)) continue; const s = this.socket(g, A, side); if (!s) continue;
      // hands come in open along the palm, and leave the same way
      const off = t < g.c ? (g.prop === 'lantern' ? 0.16 : 0.05) * (1 - ramp(t, g.c - 0.3, g.c)) : 0.06 * ramp(t, g.r, g.r + 0.3); // v4c: down onto the lantern ring from above
      add(s.p.addScaledVector(s.n, -off), s.n, s.f, lerp(0.1, s.curl, ramp(t, g.c - 0.3, g.c) * (1 - ramp(t, g.r - 0.05, g.r + 0.15))), w, g.prop);
    }
    const flat = (x) => V(...x).normalize();
    if (n === 'pip') { const p = this.props.rope.home.clone(); p.y -= 0.04 + ropePull(t) - (m > 0 ? 0.05 : -0.02); p.x -= m * 0.014; add(p, flat([m, 0, 0]), flat([0, 0, -1]), 0.8, span(t, 17.4, 25.2, 0.7), 'rope'); }
    if (n === 'teo' && m < 0) add(V(-0.95, 0.6, -12.42), flat([0, -1, 0]), flat([-0.6, -0.3, 0.6]), 0.5, span(t, 13.1, 14.2, 0.45), 'dough');
    if (n === 'ono' && m > 0) add(V(-5.62, 1.12, -5.062), flat([0, 0, -1]), flat([0, 1, 0.12]), 0.04, span(t, 88.85, 90.0, 0.5), 'switch1'); // v4c: flat fingers tilted off the wall (v4b curled them 12 cm into it)
    // v4e: on the lamp's switch face, not 3.5 cm inside the lamp housing (5.6 cm, 99-102 s)
    if (n === 'bea' && m < 0) add(V(-5.03, 1.29, -0.33), flat([1, 0, 0]), flat([0, 1, 0]), 0.3, span(t, 99.4, 100.55, 0.45), 'switch2');
    return out;
  }

  // ---------------------------------------------------------------- then the arms, the head and the face
  arms(n, t, cam, B) {
    const A = this.actors[n]; const h = A.height; const style = STYLE[n];
    const { feet, moving, seat, free, D, F, beatP, seed, laugh, bounce, phase } = B;
    this.used[n] = {};
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI) - 0.3) * style.swing * moving * 0.65 : 0;
      const sh = A.pos(`${side}Arm`);
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.24 + 0.022 * h + D * 0.035)).add(V(0, -A.arm * (0.935 - abs(swing) * 0.1 - max(0, swing) * 0.2), 0))
        .add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.13 + swing + D * sin(beatP + (m > 0 ? 0 : PI)) * 0.14 + seat * 0.45) + sin(t * 2 * PI / (BEAT * 4) + seed + m) * 0.008));
      const still2 = free * (1 - D) * (1 - F); if (still2 > 0.01) relaxed.lerp(idlePose(A, n, side, m, t, seed), still2);
      // seated, his hands rest on the front of his round belly (v3 aimed them at knees hidden under it, so they sank into the coat)
      // v4: on the flanks of the belly, where his short arms fall without crossing the coat's front
      if (seat > 0.01) relaxed.lerp(A.pos('Spine').addScaledVector(A.dir(0, 0, 1), A.belly * 0.95).addScaledVector(A.dir(m, 0, 0), (A.santaSide - 0.1) * 0.92 + 0.06).add(V(0, -0.07, 0)), seat); // v4e: on the belly's curve, not in it (0.72 of its depth put the resting forearm 4 cm into the coat, 120-123 s)
      if (D > 0.01) relaxed.lerp(swayArm(A, style.arms, side, m, t, beatP), clamp(D * 1.25));
      // v4c: standing close to a table or counter, a resting hand hangs at the side of the hip instead of in front of the body:
      // there is no room between the belly and the edge (v4b squeezed it, the clearances fought, and the hand ended 2 cm in the
      // table front or the forearm in the coat: Pip, Ama, Teo at the kids' table)
      { let deep = 0; const hr = A.handR + A.sleeveR; for (const B of HANDBOX) { const ex = min(relaxed.x + hr - B.x0, B.x1 - relaxed.x + hr, relaxed.z + hr - B.z0, B.z1 - relaxed.z + hr, B.y1 - relaxed.y); if (ex > 0 && relaxed.y > (B.y0 ?? 0)) deep = max(deep, ex); }
        if (deep > 0) { const side2 = A.pos('Hips').addScaledVector(A.dir(m, 0, 0), A.santaSide - 0.1 + A.handR + 0.015).add(V(0, A.arm * 0.12, 0)).addScaledVector(A.dir(0, 0, 1), 0.01); relaxed.lerp(side2, ease(clamp(deep / 0.04))); } }
      // the wrist target is averaged over a fifth of a second, so a hand that has to go round its owner never pops
      const target = V(); const near = this.near(n, F);
      const busy = new Set(PLAY.G.filter((g) => g.who === n && t > g.a - 0.5 && t < g.e + 0.5).map((g) => g.prop));
      const props = this.headPropList.filter((q) => q.rider !== n && !busy.has(q.name) && q.c.distanceTo(sh) < A.arm + q.r + 0.1);
      for (const [d, k] of [[-0.1, 1], [-0.05, 2], [0, 3], [0.05, 2], [0.1, 1]]) {
        const h1 = this.gesture(A, n, side, m, t + d, relaxed, moving);
        if (F > 0) h1.lerp(this.moveWrist(n, side, m, t + d, h1), F); // the finale's move
        const s0 = this.debug && d === 0 ? h1.clone() : null;
        clearTarget(A, side, m, h1);
        const s1 = s0 ? h1.clone() : null;
        clearHand(A, side, m, h1, near.others, HANDBOX, { halves: near.halves, props }); // v4: own head, others, neighbour's side, table tops
        if (s0) (this.dbgS ||= {})[n + side] = [s0, s1, h1.clone()];
        target.addScaledVector(h1, k / 9);
      }
      if (this.debug) (this.dbg ||= {})[n + side] = { relaxed: relaxed.clone(), target: target.clone() };
      const reachTo = target.clone().sub(sh); if (reachTo.length() > A.arm * 0.985) target.copy(sh).addScaledVector(reachTo.normalize(), A.arm * 0.985);
      // v4e: a rest pose out of reach stops short along the shoulder line, which can land inside the own coat (Granny's 'skirt' hand
      // 9 cm in her belly, 81 s): the shortened target swings out of the body, keeping the arm's length
      // (not when another person's head is within reach of the hand: the push swung Granny's forearm into Teo's head, 13 s)
      if (!near.others.some((q) => q.A.headPoint().distanceTo(target) < 0.6)) { const o = V(); for (let i = 0; i < 3; i++) { const d = insideBody(A, target, (A.sleeveR ?? 0.03) + 0.012, o); if (d <= 0) break; target.add(o); const r2 = target.clone().sub(sh); if (r2.length() > A.arm * 0.985) target.copy(sh).addScaledVector(r2.normalize(), A.arm * 0.985); } }
      const rest = target.clone().sub(sh); const ky = rest.y / A.arm, kz = rest.dot(A.dir(0, 0, 1)) / A.arm;
      const high = ease(clamp((ky + 0.35) / 0.85)); const front = clamp((kz - 0.2) * 1.8) * (1 - high * 0.6);
      const pole = A.dir(m * 0.2, -0.15, -1).lerp(A.dir(m, -0.55, -0.25), high).lerp(A.dir(m * 0.75, -0.85, -0.3), front);
      A.turn(`${side}Shoulder`, 0, 0, m * (high * 0.16 + sin(t * 2.2 + seed) * 0.014 + bounce * 0.35 + laugh * 0.06));
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole);
      elbowOut(A, side, m, target, pole, HANDBOX, near.others); // v4: the forearm never passes through the clothes (v4c: nor a table edge)
      sideBySide(A, side, m); palmLevel(A, side, m, high > 0.6 ? V(-m * 0.15, 0, 1) : null);
      let grip = 0.22;
      // then whatever the palm must touch: props (object-master), partners' hands
      const list = this.contacts(n, side, m, t, A);
      if (F > 0) { const dm = danceArm(n, side, this.armContext(n, side, m, t)); if (dm?.palm && F * this.moveEdge(n, t) > 0.002) list.push({ p: dm.palm, n: dm.n, f: dm.f, curl: dm.curl, w: F * this.moveEdge(n, t), name: 'partner' }); }
      if (list.length) {
        // v4e: a hand joined to a partner keeps its elbow down and back (the default pole put both inner elbows between the two)
        const pw = list.filter((x) => x.name === 'partner').reduce((a, x) => max(a, x.w), 0); if (pw > 0) pole.lerp(A.dir(m * 0.15, -1, -0.35).normalize(), pw).normalize();
        let sum = 0; let top = 0; const p = V(), nv = V(), f = V(); let c = 0;
        for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); nv.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += x.curl * k; }
        p.multiplyScalar(1 / sum); nv.normalize(); f.normalize(); c /= sum;
        reachPalm(A, side, m, p, nv, f, top, pole);
        elbowOut(A, side, m, A.pos(`${side}Hand`), pole, HANDBOX, near.others, this.heldBoxes(n, t));
        handOnTop(A, side, HANDBOX, palmAt, pole);
        handOutOfHeads(A, side, near.others, palmAt, pole); // v4e: a hand that leaves a contact never passes through someone's head
        grip = lerp(grip, c, top);
        const main = list.reduce((a, b) => (b.w > a.w ? b : a));
        this.used[n][side] = { name: main.name, p, n: nv, w: top, reach: p.distanceTo(A.pos(`${side}Arm`)) / A.arm };
      }
      curl(A, side, m, grip);
    }
  }

  /** v4e: the carried objects a forearm must go round (the tray's body inside its end handles, in its own frame) */
  heldBoxes(n, t) {
    const out = [];
    for (const g of PLAY.G) {
      if (g.who !== n || t <= g.a || t >= g.e || !HELDBOX[g.prop] || out.some((o) => o.prop === g.prop)) continue; const q = this.poses[g.prop]; if (!q) continue;
      out.push({ prop: g.prop, inv: new THREE.Matrix4().compose(q.p, q.q, V(1, 1, 1)).invert(), b: HELDBOX[g.prop] });
    }
    return out;
  }

  /** where the finale's move puts this wrist, cross-faded from the bar before (rest where a move asks for nothing) */
  moveWrist(n, side, m, t, rest) {
    const ctx = this.armContext(n, side, m, t); const cur = danceArm(n, side, ctx)?.wrist || rest.clone();
    const { u } = barAt(n, t); const k = ease(u * 2.09 / 0.55);
    if (k >= 1) return cur;
    const old = danceArm(n, side, { ...ctx, back: 1 })?.wrist || rest.clone();
    return old.lerp(cur, k);
  }

  /** joined hands come together over the first third of their bar and let go at its end */
  moveEdge(n, t) {
    const { code, u, tb } = barAt(n, t); if (!code) return 0;
    const same = (other) => barAt(n, other).code === code;
    return (same(tb - 0.3) && u < 0.5 ? 1 : ramp(u, 0, 0.28)) * (same(tb + 2.4) && u > 0.5 ? 1 : 1 - ramp(u, 0.8, 0.99));
  }

  gesture(A, n, side, m, t, relaxed, moving) {
    const target = relaxed.clone();
    for (const [a, b, g, which] of HANDS[n]) {
      if (which !== 'B' && which !== side[0]) continue;
      const slow = KIDS.includes(n) ? 0 : 0.5; if (t < a - 0.45 || t > b + 1.4 + slow) continue;
      const tg = t - STYLE[n].lag * 0.5 - (which === 'B' && m < 0 ? 0.09 : 0); const w = spring((tg - (a - 0.45)) / (1.4 + slow)) * (1 - ramp(tg, b, b + 1.2 + slow)) * (1 - moving * 0.85); // no arm business while walking
      if (w <= 0.001) continue;
      const own = seedOf(n, a, m); // nobody copies the pose exactly, and a held pose still breathes
      const vary = V((noise(own, 1) - 0.5) * 0.09 + held(t, own, 1.9) * 0.022, (noise(own, 2) - 0.5) * 0.11 + held(t, own + 3, 2.3) * 0.024, (noise(own, 3) - 0.5) * 0.07).multiplyScalar(A.arm);
      const pos = g(A, side, m, t, clamp((t - a) / max(0.2, b - a))); if (g !== G.mouth && g !== G.yawn) pos.add(vary);
      // the hand swings round the shoulder in an arc, never cuts through the chest
      const sh = A.pos(`${side}Arm`); const x = target.clone().sub(sh), y = pos.sub(sh); const lx = x.length(), ly = y.length(); x.normalize(); y.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(x, y).slerp(new THREE.Quaternion(), 1 - w);
      x.applyQuaternion(q).multiplyScalar(lerp(lx, ly, w) * (1 - 0.17 * sin(PI * clamp(w)))); target.copy(sh).add(x).addScaledVector(A.dir(0, 0, 1), sin(PI * clamp(w)) * A.arm * 0.14);
    }
    return target;
  }

  headAndFace(n, t, cam, B) {
    const A = this.actors[n]; const { seed, sings, D, F, move, easy, beatP, weight, lead, kid, laugh } = B;
    const style = STYLE[n];
    const look = this.lookTarget(A, t, GAZE[n], cam);
    A.gaze(look, 0.75);
    const nod = sin(beatP);
    const sniff = n === 'ono' ? bumps(t, [87.1, 87.9], 0.6) : 0; const headBack = n === 'santa' ? span(t, 120.5, 121.7, 0.35) * 0.18 + span(t, 112.0, 113.0, 0.4) * 0.14 : 0;
    // what is left for the eyes
    const hq = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
    const d = look.clone().sub(A.headPoint()).applyQuaternion(hq.invert());
    const front = clamp(d.z / max(0.01, d.length()) * 2);
    const eyeYaw = clamp(atan2(d.x, max(0.05, d.z)), -0.5, 0.5) * front, eyePitch = clamp(-atan2(d.y, hypot(d.x, d.z)), -0.45, 0.45) * front;
    const x = t * 60, k = floor(x); const env = k >= 0 && k < DATA.env60.length - 1 ? lerp(DATA.env60[k], DATA.env60[k + 1], x - k) : 0;
    const gape = (n === 'santa' ? span(t, 112.0, 113.0, 0.4) * 0.75 + span(t, 118.55, 119.6, 0.25) * 0.2 * abs(sin(t * 4 * PI)) : 0) + (n === 'teo' ? span(t, 14.2, 15.0, 0.2) * 0.25 * abs(sin(t * 11)) : 0);
    const face = faceAt(n, t, { seed, has: A.morphKeys, sings, voice: sings ? clamp(env) : 0, mouth: sings ? this.mouth(t) : null, eyeYaw, eyePitch, gape: sings ? 0 : gape, laugh: clamp(laugh) });
    A.face(face.w);
    A.turn('Head', D * cos(2 * beatP) * 0.04 + held(t, seed + 3, 2.9) * 0.025 + sniff * 0.14 - headBack + face.headPitch + (move ? move.pitch * F * 0.6 : 0) + (sings ? bumps(t - style.lag * 0.3, REFRAIN_SWAY, 0.5) * 0.09 : 0),
      held(t, seed + 7, 2.3) * 0.04, held(t, seed + 11, 3.1) * (kid ? 0.09 : 0.05) - weight * 0.05 + D * nod * 0.18 + easy * sin(beatP / 2) * 0.05 + face.headRoll + (move ? move.roll * F * 0.5 : 0));
    if (move) A.turn('Neck', move.pitch * F * 0.4, 0, 0);
    A.turn('Neck', 0, lead * 0.25, 0); A.turn('Head', 0, lead * 0.3, 0); // the head goes first
    A.holder.visible = n !== 'santa' || t >= CUT;
  }

  // ---------------------------------------------------------------- pets
  posePet(name, t, cam) {
    const A = this.pets[name]; const H = name === 'pup' ? 0.46 : 0.34;
    let root, heading, walk = null;
    if (name === 'pup') { const state = this.J.pup.at(t); walk = state.walk && state.walk.w.len > 0.1 ? state.walk : null; root = state.p.clone(); heading = this.heading('pup', t); }
    else { root = V(KITTEN[0], 0, KITTEN[1]); root.y = max(this.ground(KITTEN[0], KITTEN[1]), 0.12); heading = 75 * D2R; }
    const k = walk ? clamp(min(walk.s, walk.w.len - walk.s) / 0.12) : 0;
    const settled = !walk && (name === 'kitten' || !this.J.pup.walks.some((w) => t > w.a - 0.6 && t < w.b + 0.3));
    const sit = name === 'kitten' ? 1 : settled ? down(t, [[12.6, 66.5, 1, 0.5], [85.2, 92.4, 1, 0.5], [123.2, 134.0, 1, 0.5], [138.2, 142.4, 1, 0.5], [151.0, 170.0, 1, 0.5]]) : 0;
    const sniff = name === 'pup' ? span(t, 98.5, 103.3, 0.4) : 0;
    const hop = name === 'pup' ? (span(t, 142.6, 150.8, 0.5) + span(t, 173.5, 182, 0.5)) * max(0, sin(PI * (t - BEAT0) / BEAT)) ** 2 : 0;
    const u = walk ? walk.s / (H * 0.5) : 0;
    root.y += sit * H * 0.03 + (walk ? sin(PI * u * 2) ** 2 * H * 0.012 * k : 0) + hop * 0.05;
    A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42, heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['L', 'R']) { A.turn(`FrontLeg${s}`, sit * 0.42); A.turn(`RearUpr${s}`, -sit * 0.85); A.turn(`RearLwr${s}`, sit * 1.35); A.turn(`RearPaw${s}`, -sit * 0.1); }
    A.turn('Neck', sit * 0.3 + sin(t * 2.2) * 0.02 + sniff * (1.15 + 0.08 * sin(t * 13)));
    const who = name === 'kitten' ? 'nico' : t < 68 ? 'pip' : t < 84 ? 'granny' : t < 112 ? 'teo' : 'santa';
    if (!sniff) A.look(walk ? null : this.actors[who].headPoint(), 0.8);
    A.turn('Head', sniff * 0.5, held(t, name === 'pup' ? 4 : 11, 2.6) * 0.12, held(t, name === 'pup' ? 9 : 13, 3.4) * 0.14);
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
    this.deer.group.updateMatrixWorld(true);
    for (const n of NAMES) { const A = this.actors[n]; A.holder.position.copy(this.rootOf(n, t)); A.holder.rotation.set(0, this.heading(n, t), 0); }
    this.group.updateMatrixWorld(true);
    this.poses = {}; this.used = {};
    const B = {};
    this.t = t;
    for (const n of NAMES) B[n] = this.body(n, t, cam); // feet, hips, spine: everyone, before any prop is placed on anyone
    this.group.updateMatrixWorld(true);
    this.posesAt(t); // every object, from the posed chests
    // v4: heads and chests lean out of each other, out of furniture and out of props they do not carry, then the objects again
    roomForHeads(NAMES.filter((n) => n !== 'santa' || t >= CUT), this.actors, HEADBOX, this.headProps(t));
    this.group.updateMatrixWorld(true);
    this.posesAt(t);
    // v4c: the head takes its final turn (gaze, nod, tilt) before the hands are solved: v4b solved the hands against the head's
    // earlier pose and then turned the head down onto the forearm (Teo and Pip bowing over the table, gate 14 Dec)
    for (const n of NAMES) this.headAndFace(n, t, cam, B[n]);
    this.group.updateMatrixWorld(true);
    this.headPropList = this.headProps(t).filter((q) => !/^lamp/.test(q.name));
    for (const n of NAMES) this.arms(n, t, cam, B[n]); // every hand goes to the objects
    this.group.updateMatrixWorld(true);
    this.placeProps(t);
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
