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
import { buildXmas57, FOOTSTOOL } from './Xmas57Set.js';
import { measureBody, inside } from './Joy6Hands.js';
import { clearTarget, rigHands, grip as curl, reachPalm, palmAt } from './Xmas57Hands.js';
import { environmentWhite } from './Bells6White.js';
import { Deer } from './Joy1Deer.js';
import { palmLevel } from './Nick12Hands.js';
import { buildPlay, broomPose, SOCKETS, BELL_ORDER } from './Xmas57Props.js';
import { SWITCH2 } from './Xmas57Set.js';
import { faceAt, NEW_KEYS } from './Xmas57Face.js';
import { obstaclesOf, floorRadius, solveJourneys, solveField, roomForHeads, clearHand, elbowOut, headR, handOnTop, outOfLap, rigTorso, insideBody, handOutOfHeads } from './Xmas57Space.js';
import { BAR1, barAt, danceK, danceOffset, danceBody, danceArm, danceFeet, HOME57 } from './Xmas57Dance.js';
import DATA from './xmas57-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor, exp, sqrt } = Math;
const END = 184.8;
const BEAT = 0.6966; const BEAT0 = 0.4122;
const CUT = 67.98; // the break: the walkers are re-marked onto the lane behind a cut
const SNAP = [42.4, CUT]; // v5: cuts where a re-mark may also turn a person at once (Granny back at the table, the children's faces, 42.4)
const snapped = (t, a = -0.05, b = 0.4) => SNAP.some((c) => t > c + a && t < c + b);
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
const KITTEN = [-5.21, 0.55]; /* v5 gate: 6 cm east, its tail off the door frame (3 cm, 23-185 s) */ // v4: on Bea's step, clear of her cottage front (the v3 mark sat 12.8 cm inside it)
const BENCH = [-1.134, 3.4725]; /* v4b: 8 cm forward of the slat centre, his back off the backrest (gate: belt in the bench 16.7 cm) */ const STAND = [-1.530, 3.971]; /* v5: 0.70 m in front of the seat's centre line, so his heels land in front of the footstool (v4: 0.45; v3's 0.32 stood his back in the seat front) */ // Santa's seat, and where his feet are planted when he rises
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
/** start [x,z], walks [a, b, [x,z]..., opts?] or ['cut', a, b, [x,z] from, [x,z]..., opts?], faces [[t, deg, dur]]
 *  v5: opts {own: true} = no automatic pre-turn: the face keys given turn the walker (a walk after a hand task, learnings) */
function journey(ground, start, walks, faces) {
  const pt = (x, z) => [x, ground(x, z), z];
  const dense = (from, pts) => { const out = []; let p = from; for (const q of pts) { const n = max(1, Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.25)); for (let i = 1; i <= n; i++) out.push(pt(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)); p = q; } return out; };
  let at = start; const list = [];
  for (const w0 of walks) {
    const opts = !Array.isArray(w0.at(-1)) && typeof w0.at(-1) === 'object' ? w0.at(-1) : null; const w = opts ? w0.slice(0, -1) : w0;
    if (w[0] === 'cut') { const [, a, b, from, ...pts] = w; list.push({ a, b, jump: pt(...from), pts: dense(from, pts), own: !!opts?.own }); at = pts.at(-1); }
    else { const [a, b, ...pts] = w; list.push({ a, b, pts: dense(at, pts), own: !!opts?.own }); at = pts.at(-1); }
  }
  // v5 (register 13): a face key never turns faster than 90 deg/s (Teo's 161.3 key of 0.45 s for 80 deg became 0.9 s)
  const fixed = faces.map((k) => [...k]); for (let i = 1; i < fixed.length; i++) { const d = abs(((fixed[i][1] - fixed[i - 1][1] + 540) % 360) - 180); const dur = fixed[i][2] ?? 1.0; if (dur >= 0.05) fixed[i][2] = max(dur, d / 90); }
  return { start: pt(...start), list, faces: fixed };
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
    if (len < 0.45 || (joined && !w.jump) || (w.own && !w.jump)) continue;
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

// v5 (v5/PLAN.md items 4-8, 10): bench frame of Santa's seat: x = his left, z = forward (heading -25)
const BF = (x, z) => [-1.1 + 0.906 * x - 0.423 * z, 3.4 + 0.423 * x + 0.906 * z];
const SPOT = { GL: BF(0.41, 0.78), GR: BF(-0.41, 0.78), teoWatch: BF(0.30, 1.10), waitL: BF(1.00, 1.45), waitR: BF(-1.00, 1.45), doneL: BF(1.60, 0.50), doneL2: BF(1.40, 1.30), doneR: BF(-1.70, 0.60) };
const hdg = (a, b) => atan2(b[0] - a[0], b[1] - a[1]) / D2R; // heading (deg) from floor point a to b
const wrapD = (d) => ((d + 540) % 360) - 180;
/** v5 item 8: one bell per child at T, from its waiting spot to the hand-over spot and away. Walk in T-1.6..T-0.5, take at T,
 *  thanks T+0.1..0.6 (BOW), show to the lens (gaze), then turn after Santa lets go (T+0.75) and walk off (no automatic pre-turn:
 *  learnings "walk after a hand task starts at release + turn time") */
function bellTurn(T, spot, done) {
  const face = hdg(spot, BENCH); const out = hdg(spot, done); const turn = abs(wrapD(out - face)) / 90;
  const t0 = T + 0.8; const len = hypot(done[0] - spot[0], done[1] - spot[1]);
  return { walks: [[T - 1.75, T - 0.5, spot], [t0 + turn - 0.25, t0 + turn - 0.25 + max(1.2, len / 0.6), done, { own: true }]], faces: [[T - 0.55, face, 0.45], [t0, out, turn]], face };
}

function journeys(ground) {
  // v5 item 10: the walk to the dance places is seen (no hidden re-mark at DANCE_CUT): each walks from where it is, staggered
  const GO = { teo: 139.8, santa: 140.0, pip: 140.2, ama: 140.35, nico: 140.5, bea: 140.6, granny: 140.7, ono: 140.8 };
  const IN = 142.3; // everyone stands on the dance place before the first bar's steps begin (BAR1 142.518)
  const J = (name, start, walks, faces) => {
    const home = HOME57[name];
    if (!home) return journey(ground, start, walks, faces);
    const later = walks.filter((w) => w[0] !== 'cut' && w[0] >= BAR1);
    const list = [...walks.filter((w) => !later.includes(w)), [GO[name], IN, home], ...later];
    return journey(ground, start, list, [...faces.filter((f) => f[0] < GO[name] - 0.6 || f[0] >= IN), ...faces.filter((f) => f[0] >= IN).length ? [] : [[IN + 0.05, 0, 0.6]]]);
  };
  const P = (...a) => journey(ground, ...a);
  const tb = bellTurn(127.02, SPOT.GL, SPOT.doneL), pb = bellTurn(129.10, SPOT.GR, SPOT.doneR), ab = bellTurn(131.16, SPOT.GL, SPOT.doneL2);
  const nicoFace = hdg(SPOT.GR, BENCH); const out = [SPOT.GR[0] - 0.825 * 0.44, SPOT.GR[1] + 0.565 * 0.44]; // Nico: a 0.44 m side step outward, clear of STAND
  return {
    granny: J('granny', [-1.66, -11.45], [ // v4c: 12 cm east, her idle hands were in the counter front; v5: 12 cm more (left forearm in the counter 7.1-8.7)
      [8.0, 9.9, [-1.5, -12.0], [-1.48, -12.42]], [32.7, 34.2, [-1.45, -11.99]], [35.15, 36.6, [-1.2, -12.8]], // v5 gate: back on the v4 mark the Props tray keys are built for (west of it her forearms went into the oven) of v4 (Teo now stands at -0.74), the mouth 0.4 m ahead-left
      // v5 (open fault 37.6-39.1, forearm in the oven): after the slide-in a side step south, back to the mouth for the tray out
      [37.7, 38.3, [-1.2, -12.65]], [39.55, 40.1, [-1.3, -12.8]], // v5 gate: 10 cm east for the slide-in, the handle in line with her left shoulder (at -1.3 her left forearm folded into her front, 7.9 cm, 34.3-36.9 s); back on -1.3 to draw it out (at -1.2 the tray rode 17 cm left of her centre and her right forearm crossed her front, 9.7 cm, 41-42.5 s)
      // v5 item 16: on the 42.4 cut she is back at the table with the tray (v4 left her at the oven while it lay on the table);
      // her table mark keeps 0.81 m from Teo's new place (-0.74)
      // v5 gate: at the table's west end beside the cloth, north of the dough bowl (at z -12.42 the bowl, 0.43 m ahead, took her left
      // hand: 5.3 cm, 42.5 and 46.8 s)
      ['cut', 42.4, 42.41, [-1.5, -11.98], [-1.5, -11.98]],
      [62.0, 64.8, [-1.55, -11.45], [-1.75, -10.75], [-2.4, -10.66]], // v5: to the lantern on the counter (WP-B rest -2.55, -11.25), within her reach
      // two by two down the lane (PLAN-C W1), then each to a place by the porch
      ['cut', CUT, 79.2, [-0.8, -9.02], [-1.49, -7.84], [-2.23, -6.89], [-3.89, -5.0], [-4.22, -4.82]],
      [92.4, 96.6, [-4.0, -3.6], [-3.75, -2.6]], // v5 item 7: onlooker north of the giving, out of the lens line
      [106.0, 111.0, [-3.65, -1.4], [-3.65, 1.0], [-3.8, 2.0], [-4.05, 2.4]], // last along the hedge, with the lantern
      [114.4, 116.8, [-3.1, 3.3], [-2.15, 3.33]], // sets the lantern on the bench at bench (-0.55, 0)
      [120.6, 123.0, [-2.7, 3.2], [-3.55, 3.75]], // after the release (118.35) and the turn; keeps 0.8 m from Pip at Wait_R
    ], [[0, -85], [10.0, 95, 0.6], [15.5, 60, 1], [17.0, 15, 0.8], [27.0, 40, 1], [32.0, 15, 0.8], [33.2, 90, 0.6], [36.6, 180, 0.5], [42.4, 100, 0.01], [51, 70, 1], [59.5, 45, 1], [64.75, -167, 0.8], [66.2, 90, 1.2],
      [79.3, -30, 1], [81.6, -40, 1], [96.7, 0, 0.8], [110.7, 75, 0.8], [116.85, 106, 0.6], [123.1, 102, 0.8], [134.4, 110, 1.0], [IN + 0.05, 12, 0.6], [159.0, 14, 0.8]]),
    pip: J('pip', [0.74, -12.74], [ // v5 item 4: west to east Teo -0.74, Ama 0, Pip +0.74 (v4: 0.41-0.45 m apart)
      [14.6, 16.9, [1.75, -13.5]], [25.3, 27.6, [0.74, -12.74]] /* after the rope's last pull (25.2) */,
      [66.6, 67.97, [1.48, -12.74]], // v5 item 5: the three turn and leave east behind the table; the lane continues it
      ['cut', CUT, 83.8, [0.58, -9.61], [-0.11, -8.42], [-0.76, -7.3], [-2.41, -5.36], [-3.5, -4.2], [-4.85, -4.0]], // v5 item 6: 0.81 m from Mr Ono; v5 gate: round Granny's south side, 0.7 m off (past her at 0.45 m her hand was pushed into her own coat, 81-83 s)
      [91.2, 96.6, [-4.2, -3.9], [-3.3, -3.5], [-2.6, -1.55]], // v5 item 7: onlooker (east of Teo, who is nearest the prints)
      [105.2, 110.9, [-3.5, -1.1], [-3.72, 0.2], [-3.72, 1.6], [-3.85, 2.6], [-3.75, 3.3]],
      [112.0, 114.0, SPOT.waitR], ...pb.walks,
      // v5 item 10: after the bells, one at a time, so the dance walks (140.2-142.3) are short and never cross: Bea, Nico, Ama, then
      // Pip round the front of standing Santa to her side of the dance (HOME57)
      [137.0, 140.15, [-2.6, 3.9], [-2.15, 4.6], [-1.05, 5.0]],
    ], [[0, 0], [16.85, 55, 0.6], [27.7, 0, 0.8], [38.3, -40, 0.8], [42.4, 0, 0.01], [83.9, -112, 0.6], [96.7, -49, 0.8], [110.5, 75, 0.6], [114.1, 119, 0.6], ...pb.faces, [133.2, 80, 1.0], [IN + 0.05, -2, 0.6]]),
    teo: J('teo', [-0.74, -12.74], [ // v5 item 4: next to the dough bowl, he pinches from his own place (the v4 sneak walk behind Ama is gone)
      [66.6, 67.97, [0.0, -12.74]],
      ['cut', CUT, 82.0, [-0.19, -8.67], [-0.88, -7.49], [-1.71, -6.41], [-3.37, -4.61], [-4.4, -3.1]],
      [90.5, 96.3, [-3.95, -2.55], [-3.35, -1.75]], // v5 item 7: onlooker, by the prints he and Biscuit find
      [103.4, 110.0, [-3.7, -1.0], [-3.72, 0.6], [-3.72, 2.6], [-3.3, 3.3], [-2.45, 3.5]], // first after the prints, behind Biscuit
      [111.0, 114.8, [-2.0, 4.35], SPOT.GL], // v5 item 8: to the hand-over spot G_L for the parcel (116.58)
      [117.3, 117.9, SPOT.teoWatch], [125.3, 126.4, SPOT.GL], // side steps (0.33 m): out of the spot while Santa eats, back for his bell
      [tb.walks[1][0], tb.walks[1][1], SPOT.doneL, { own: true }],
    ], [[0, 0], [12.6, -25, 0.6], [14.6, 0, 0.8], [38.3, -40, 0.8], [42.4, 0, 0.01], [82.1, -60, 0.8], [96.4, -17, 0.8], [100.6, -66, 0.6], [110.1, 93, 0.6], [114.85, tb.face, 0.6], tb.faces[1], [131.0, -130, 1.0],
      [IN + 0.05, -9, 0.6], [156.2, -9, 0.7], [159.05, -82, 0.9], [161.3, -2, 0.9]]),
    ama: J('ama', [0.0, -12.74], [
      [66.6, 67.97, [0.74, -12.74]],
      ['cut', CUT, 81.0, [-0.19, -10.06], [-0.88, -8.88], [-1.54, -7.75], [-3.07, -5.97], [-3.6, -5.35]], // v5: 0.82 m from Granny (v4 0.57)
      [86.6, 92.6, [-3.3, -4.6], [-3.6, -3.0], [-3.3, -0.6]], // v5 item 7: on the open lane, facing Nico 0.8 m west
      [99.4, 100.4, [-2.9, -0.75]], // a step back once given (side step), out of the line along the hedge
      [104.4, 110.6, [-3.65, -0.2], [-3.72, 1.6], [-3.65, 2.9], [-3.2, 4.0]],
      [110.8, 114.6, [-2.5, 4.75], [-1.6, 5.2], SPOT.waitL], ...ab.walks,
      [136.6, 139.7, [-1.3, 6.5], [-2.45, 6.2]],
    ], [[0, 0], [38.3, -40, 0.8], [42.4, 0, 0.01], [86.1, -70, 0.9], [94.9, -90, 0.8], [100.5, -73, 0.6], [110.3, 100, 0.6], [114.65, -169, 0.8], ...ab.faces, [135.3, -130, 1.0], [138.1, 10, 0.8], [IN + 0.05, 5, 0.6]]),
    nico: J('nico', [-5.35, 0.95], [
      [92.6, 96.0, [-5.1, 0.3], [-4.6, 0.2], [-4.1, -0.6]], // v5 item 7: 0.8 m west of Ama, facing her
      [103.9, 106.1, [-4.75, -0.45], [-5.2, -0.05]], // v5: 0.57 m from the kitten (v4 0.26: his hand in it)
      [113.4, 125.0, [-4.55, 0.2], [-3.9, 0.55], [-3.9, 1.15], [-4.2, 1.7], [-4.4, 3.0], [-4.4, 3.9], [-3.45, 5.0]], // behind Bea, round her open gate leaf, then x <= -4.2
      [129.6, 130.9, SPOT.waitR], [131.39, 132.64, SPOT.GR], [133.7, 134.45, out], // walks in once Pip is on her way out
      [136.1, 137.9, [-2.75, 4.35], [-3.2, 5.3]], // after the release (133.9) and a 170 deg turn, once Bea has passed
    ], [[0, 90], [96.1, 90, 0.6], [98.3, -43, 1.6], [106.2, 60, 0.6], [125.1, 123, 0.8], [130.95, 119, 0.6], [132.75, nicoFace, 0.4], [137.7, 20, 0.8], [IN + 0.05, 16, 0.6]]),
    ono: J('ono', [-5.9, -4.3], [
      [80.45, 81.6, [-5.85, -4.62]], [83.85, 84.6, [-5.6, -4.3]], [88.55, 89.5, [-5.66, -4.7]],
      [111.5, 126.0, [-4.7, -3.6], [-4.25, -2.0], [-3.95, -0.4], [-3.9, 0.55], [-3.9, 1.15], [-4.2, 1.7], [-4.3, 3.0], [-4.3, 3.9], [-4.2, 4.6]], // last of the three
    ], [[0, 60], [80.4, 180, 1.4], [82.45, 68, 1.4], [88.1, 168, 0.5] /* v5 gate: turned to the wall before his hand goes to the switch (turning while reaching took it through the window frame, 89.1 s) */, [89.9, 50, 1.0], [126.1, 110, 1], [134.4, 60, 1.2], [IN + 0.05, 18, 0.6]]),
    // v5 gate: her waiting mark 0.45 m off the fence and gate post (at -5.15, -0.55 the post was 0.27 m from her centre: her left hand
    // went into the post and, pushed out of it, her forearm into her own coat, 23-25 and 92-99 s); at -5.42, -0.8 her waving right hand went into the door lamp (-5.66, 1.5, -0.42; 14.7 cm, 24-25.5 s): 0.38 m further south and east
    bea: J('bea', [-5.28, -1.15], [
      [64.0, 65.0, [-5.3, -0.6]], // v5 gate: north to wait beside her gate once the wave is over (walking from -5.28, -1.15 to the gate, her left hand went into her coat, 11.3 cm, 97.5-100.3 s); behind shot 18's camera (-5.4, 1.3, -1.05), whose lens her head filled at -5.42, -0.8 (75.9-78 s)
      [97.9, 99.3, [-5.28, -0.4], [-5.2, 0.1], [-4.95, 0.15]], // between her door lamp (x -5.66) and the gate post (x -4.9) // v5 item 7: into her gate opening round the post; lights the lamp with her left hand at 100.3
      [100.6, 101.0, [-4.7, 0.05]], [102.7, 103.5, [-4.45, 0.4]], // takes Nico's parcel through the opening, then makes room
      [113.5, 124.0, [-3.9, 0.55], [-3.9, 1.15], [-4.2, 1.7], [-4.25, 3.0], [-4.15, 4.4], [-3.95, 5.7]], // first of the three, along x <= -4.2; out of the bench-axis frame
      [133.9, 136.6, [-3.0, 5.25], [-1.75, 5.6]], // v5: east before Nico comes back west (clear of the sack), 0.95 m from her dance place, which standing Santa leaves at 140.0
    ], [[0, 65], [23.4, 45, 0.6], [26.5, 65, 0.8], [97, 55, 0.8], [99.4, 90, 0.6], [100.55, 137, 0.5], [103.6, 100, 0.8], [124.1, 130, 0.8], [136.6, 60, 0.8], [IN + 0.05, 7, 0.6]]),
    santa: J('santa', STAND, [
      [169.75, END + 1.6, [0.0, 4.95], [1.2, 5.05], [2.6, 5.25], [4.8, 4.9], [7.6, 4.8]],
    ], [[0, -25], [113.3, -5, 0.8], [115.8, 20, 0.8], [124.2, -35, 1.0], [132.4, -35, 1.0], [134.8, -5, 0.8], [IN + 0.05, -3, 1], [156.2, 0, 1], [158.9, 32, 0.8], [161.25, 0, 0.5]]),
    pup: P([9.0, -9.0], [
      [6.0, 12.0, [5.5, -9.6], [2.6, -10.9], [2.2, -11.2]],
      ['cut', CUT + 4.3, 87.4, [1.3, -10.7], [0.3, -9.6], [-1.4, -7.2], [-3.0, -5.1], [-2.7, -4.2]],
      [93.5, 99.0, [-4.5, -3.2], [-4.6, -2.0], [-3.9, -1.55]],
      [102.6, 107.6, [-3.95, 0.4], [-3.95, 2.6], [-3.9, 3.45], [-3.3, 3.25]], [114.0, 115.2, [-3.3, 4.1], [-3.0, 4.75]],
      // v5 item 9: trots in for its half at the footstool's right end, eats, trots back
      [121.7, 122.9, [-2.4, 4.95], [-1.95, 4.45], [-1.59, 3.86]], [124.0, 125.4, [-1.95, 4.45], [-2.4, 4.95], [-3.0, 4.75]],
      [134.5, 137.0, [-2.9, 6.3], [-0.5, 6.6], [0.9, 6.3]], [139.4, 140.4, [1.5, 6.1]],
    ], [[0, -60], [12.1, -40, 0.8], [98.5, -160, 0.6], [101.6, -20, 0.6], [109.1, 90, 0.6], [115.1, 124, 0.6], [125.5, 124, 0.6], [137.1, -30, 0.8], [140.5, -60, 0.8], [171, 60, 1]]),
    clover: P([0.67, 3.8], [ // v5 item 9: 0.6 m west on its own heading, its nose at Santa's left hand (-0.47, 3.70)
      [121.0, 122.4, [0.3, 3.85]], [140.2, 142.7, [2.35, 3.9]], [169.8, END + 0.3, [3.4, 3.7], [5.2, 3.8], [8.6, 3.9]],
    ], [[0, -100], [122.5, -100, 0.6], [142.8, -100, 2.0], [161.0, -80, 1.5]]),
  };
}

// ------------------------------------------------------------------ heading (never faster than 92 deg/s) and footfalls
const HZ = 30;
function turnTable(Jn) {
  const a = new Float32Array(Math.ceil((END + 1) * HZ) + 1); let h = Jn.at(0).heading; const most = 92 * D2R / HZ;
  for (let i = 0; i < a.length; i++) { const at = i / HZ; const want = Jn.at(at).heading; const d = atan2(sin(want - h), cos(want - h)); h += snapped(at) ? d : max(-most, min(most, d)); a[i] = h; }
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
    const d = atan2(sin(a[i] - a[i - 1]), cos(a[i] - a[i - 1])); const cut = snapped(i / HZ, -0.1, 0.5);
    if (abs(d) > 0.0025 && !cut) { if (!cur) cur = { i0: i - 1, sum: [0], h: [a[i - 1]] }; cur.sum.push(cur.sum[cur.sum.length - 1] + abs(d)); cur.h.push(a[i]); } else close();
  }
  close(); return segs;
}
function turnFeet(segs, t) {
  const x = t * HZ; const g = segs.find((s) => x >= s.i0 && x <= s.i0 + s.sum.length - 1);
  if (!g) return null;
  const total = g.sum[g.sum.length - 1]; const steps = max(2, Math.ceil(total / (PI / 3))); // v5 item 13: six plants per full turn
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
  ono: [[85.2, 86.5, 0.08, 0.8]], // v5 item 6: 0.12 -> 0.08
  santa: [[158.6, 163.2, 0.06, 0.9]], // v5 gate: 0.12 put his thigh into the boot fur
  pip: [[121.8, 122.3, 0.03, 0.6]],
  ama: [[96.9, 98.0, 0.04, 0.5]],
  bea: [[100.8, 101.9, 0.15, 0.7]],
};
// v4e: at the oven Granny stands south of its mouth facing north, the tray already in line with the mouth: turning from the table to
// face west took 1.6 s at the walking turn rate, so v4d pushed the tray in across her own body while still turning (15 cm, 36-38 s)
// v5 (plan section 0): no bow over 0.25 rad while another head is within 0.9 m (the head moves ~0.55 x bow forward); the children's
// tasks follow the new west-to-east order (cut 27.1 / 29.2 / 31.4, ice 43.3 / 45.3 / 47.4, pack 61.0 / 63.1 / 58.9: Teo / Ama / Pip)
const nod = (T) => [T + 0.1, T + 0.35, 0.15, 0.25]; // "thank you": a nod from T+0.1 to T+0.6
const BOW = {
  granny: [[6.7, 7.45, 0.25, 0.6], [9.7, 10.7, 0.25, 0.6], [33.7, 34.75, 0.1, 0.8] /* v5 gate: a shallow bend to lift the tray (0.25 folded her round front onto the forearm holding it, 4.9 cm, 34.3-36.9 s) */, [36.4, 37.55, 0.18, 0.8], [40.5, 41.5, 0.18, 0.8], [65.0, 65.75, 0.2, 0.6], [117.1, 118.1, 0.25, 0.8]],
  teo: [[13.0, 14.0, 0.12, 0.5], [61.0, 62.6, 0.08, 0.45], nod(127.02)], // v5 gate: no bow while his hand works at the table (forearm in his head 26-28, 42-45)
  ama: [[28.5, 29.6, 0.22, 0.5], [45.4, 47.2, 0.22, 0.5], [63.1, 64.6, 0.22, 0.45], [96.8, 98.1, 0.2, 0.6], nod(131.16)],
  pip: [[30.7, 31.8, 0.22, 0.45], [47.5, 49.4, 0.22, 0.5], [58.9, 60.4, 0.22, 0.45], [85.0, 86.4, 0.2, 0.6], [121.8, 122.4, 0.2, 0.6], nod(129.10)],
  nico: [[96.8, 98.1, 0.16, 0.6], [100.9, 101.8, 0.16, 0.5], nod(133.14)],
  ono: [[84.9, 86.0, 0.25, 0.6], [86.2, 86.45, 0.15, 0.25]], // v5 item 6: 0.4 -> 0.25 at the take, then a nod of thanks
  bea: [[100.7, 101.9, 0.3, 0.9]], // v5 item 7: 0.4 -> 0.3
  // v5 item 8: 0.15 at each give (0.45 brought his head within 3 cm of the child's); 0.42 only for Biscuit's half (nobody near)
  santa: [[112.9, 113.6, 0.18, 0.5], [115.6, 117.2, 0.15, 0.8] /* v5 gate: 0.25 pressed the arms onto the coat */, [122.1, 122.9, 0.42, 0.5], ...[127.02, 129.10, 131.16, 133.14].map((T) => [T - 0.65, T + 0.25, 0.15, 0.4]), [158.7, 163.1, 0.1, 0.8]],
};
// v5: seated Santa's boots rest flat on the footstool (Xmas57Set FOOTSTOOL); the shin angle follows from its top (about 20 deg forward).
// v4e dangled them 40 deg forward in the air: his hip joint (0.38 m) is higher than the seat (0.36 m), no boot could reach the snow
const seatK = (t) => 1 - ramp(t, 135.1, 136.3); // Santa: seated until the bells are given, then he rises
// v4c: rising, he first slides forward to the edge (hips still at seat height), then comes down onto his feet: v4b lowered and slid
// together, so the back of his coat dipped into the seat front (gate: 5.8 cm at 134.5 s)
const slideK = (t) => 1 - ramp(t, 134.3, 135.6);
const SEAT_TOP = 0.36; // the bench slats (Xmas57Set.js)
const SANTA_GO = 140.0; // v5 item 10: standing Santa leaves his place in front of the bench for the dance (was the hidden DANCE_CUT re-mark)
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
  // v5 item 4: in R2 (cutting) and R3 (icing) each line is sung by the child doing it, west to east: Teo, Ama, Pip
  if (i === 4 || i === 11) return ['teo'];
  if (i === 5 || i === 12) return ['ama'];
  if (i === 6 || i === 13) return ['pip'];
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
/** v5 item 13: a gesture target never lies farther than 0.88 of the arm from the shoulder, so the elbow always bends ~30 deg */
const REACH = 0.88;
const inReach = (A, sh, p) => { const d = p.clone().sub(sh); if (d.length() > A.arm * REACH) p.copy(sh).addScaledVector(d.normalize(), A.arm * REACH); return p; };
const rel = (x, y, z) => (A, side, m) => { // in arm lengths from the shoulder
  const sh = A.pos(`${side}Arm`); const p = inReach(A, sh, sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm)));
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
  clap12: (A, side, m, t) => chest(0.02 + 0.08 * beat(t * 2), 0.0, 0.12)(A, side, m), // v5: adults' claps held 0.12 m off the chest (forearms in the torso, 132-136 s)
  softClap: (A, side, m, t) => chest(0.015 + 0.05 * beat(t * 2), 0.01, 0.1)(A, side, m), // v5: Teo's soft clap for Ama's dots
  edge: rel(0.22, -0.5, 0.55),
  side: rel(0.45, -0.72, 0.18), // v5 gate: a hand hanging at the side, out of the other arm's way // v5: hands resting on the table's edge (Ama leaning to watch Pip's star)
  wipe: (A, side, m, t, u) => fromHead(lerp(0.5, -0.3, ease(u)), -0.55, 1.2)(A, side, m), // v5: a sleeve across the nose (Teo's icing)
  beckon: (A, side, m, t) => rel(0.45, 0.05 + 0.1 * sin(2 * PI * t / 0.45), 0.55)(A, side, m), // v5 item 10: "come on!"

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
  // v5 gate: at the oven her free hands rest on her chest (a relaxed hand on the oven side was lifted over the arch's boxes to
  // shoulder height, 37.6-42.4 s: forearm in the oven, hand in her own head)
  granny: [L(33.6, 35.2, G.side) /* v5 gate: her free hand out to her side while she bends to lift the tray (hanging straight down it went into her bent front, 6 cm, 34.3-36.9 s) */, R(36.0, 40.9, G.side) /* down and out to her side once she lets go of the tray (up to her chest, the forearm crossed the tray and her left arm) */, L(37.85, 40.0, G.heart), both(55.0, 57.0, G.room), both(57.75, 58.7, G.heart), R(13.7, 14.9, G.up), both(14.9, 15.6, G.heart), R(52.45, 53.0, G.heart), L(26.3, 29.3, G.heart), L(51.7, 52.6, G.heart) /* v5 gate: her left hand at her chest while she watches the cutting beside the bowl (hanging loose it met a child's head and was pushed into the bowl, 5.4 cm, 26.6-29.1, 52 s) */, both(134.4, 135.6, G.clap12)],
  // v5 item 1: the three wave at the lens at once, staggered 0.15 s
  pip: [R(0.3, 1.9, G.wave), both(10.7, 11.9, G.clap), both(38.7, 40.7, G.count), both(51.4, 52.0, G.cheeks), R(56.6, 57.1, G.sweep), both(114.9, 116.0, G.cheeks)],
  teo: [R(0.45, 2.05, G.wave), both(10.75, 12.0, G.clap), R(14.0, 15.1, G.mouth), both(38.8, 40.75, G.count), R(45.0, 45.6, G.mouth) /* v5 item 4: licks his finger (the squeeze ends 44.85) */, both(46.2, 46.9, G.softClap),
    R(51.0, 52.0, G.wipe), R(56.3, 57.05, G.sweep), R(101.7, 103.1, toward([-3.9, 0.3, -1.3], 1))],
  // v5 gate: her LEFT hand works the heart cutter (it rests on her left, x 0.1); the right hangs at her side meanwhile (the right hand
  // reaching across to it crossed the left forearm, 4.9 cm, 27.9 s)
  ama: [R(0.6, 2.2, G.wave), R(27.45, 30.1, G.side), both(10.8, 11.9, G.clap), both(38.75, 40.65, G.count), both(47.6, 49.4, G.edge), R(51.6, 52.3, G.mouth), R(53.1, 54.6, G.up), both(109.6, 109.7, G.cheeks)],
  nico: [R(23.8, 25.6, G.wave)],
  ono: [R(23.75, 25.5, G.wave), L(87.6, 88.4, G.heart) /* v5 item 6: thanks, a hand on his heart */, R(91.9, 92.9, G.wave), both(134.5, 135.5, G.clap12)],
  bea: [R(23.85, 25.8, G.wave), both(134.55, 135.6, G.clap12)],
  santa: [R(112.0, 113.0, G.yawn), L(113.05, 113.9, spot([-0.67, 0.87, 3.30])), both(120.5, 121.7, G.belly), both(134.7, 136.0, G.open) /* v5 item 10: rises with open arms */, R(139.4, 140.1, G.beckon)],
};
// refrains: hands open from the chest on every "wish"; hands to shoulder height on "year"
const REFRAIN_SWAY = []; const REFRAIN_BOUNCE = [];
for (const line of DATA.lines) {
  if (!/Refrain/.test(line.section)) continue;
  const who = singersOf(line.i);
  // v5 gate: no refrain gesture for a singer whose hands are busy with an object (Granny's 'year' hands rose while she lifted the
  // tray, 33.4-35.7 s: forearm in her own coat)
  const busy = (n, a, b) => PLAY.G.some((g) => g.who === n && g.a < b + 1.5 && g.e > a - 0.6);
  for (const w of line.words) {
    const word = w.w.toLowerCase().replace(/[^a-z]/g, '');
    if (w.start < BAR1 - 1 && word === 'wish') for (const n of (line.i === 51 ? ['santa'] : who)) if (!busy(n, w.start - 0.15, w.start + 0.85)) HANDS[n].push(both(w.start - 0.15 + (n === 'teo' && line.i < 2 ? 0.5 : 0), w.start + 0.85, G.wish));
    if (w.start < BAR1 - 1 && word === 'year') for (const n of who) if (!busy(n, w.start - 0.12, w.start + 0.45)) HANDS[n].push(both(w.start - 0.12, w.start + 0.45, G.up));
    if (word === 'christmas') REFRAIN_SWAY.push(w.start);
    if (word === 'happy') REFRAIN_BOUNCE.push(w.start);
  }
}

const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 3.7); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.7 + noise(k, seed) * 2.4; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
/** v5 item 8: which child carries which hand bell (Props BELL_ORDER: bell3 green Teo, bell1 red Pip, bell4 purple Ama, bell2 blue Nico) */
const BELLS_OF = BELL_ORDER.map(([b, who]) => [b, who]);
const ICED = { cookieTree: [43.95, 44.6], cookieHeart: [46.1, 46.75], cookieStar: [48.2, 48.85] }; // v5: Teo green, Ama pink, Pip yellow
/** the set pulls the rope's knot down on 19.0, 21.1 and 23.3 */
const ropePull = (t) => [19.0, 21.1, 23.3].reduce((v, s) => max(v, sin(PI * clamp((t - s + 0.35) / 0.7))), 0) * 0.14;
// little jumps of joy and laughing shoulders
const JOY = [11.0, 19.0, 33.5, 41.9, 55.0, 86.3, 97.9, 116.9, 120.6, 127.1, 129.2, 131.4];
const LAUGH = [51.4, 51.95, 120.5, 121.05];
const HOPS = { pip: [44.0, 44.7, 45.4, 46.1, 46.8] }; // v5 item 4: Pip holds her bag ready and bounces while the others ice
/** v5 item 13: an arm gesture moves the whole body: the chest follows the hand 30 %, a knee dip of 2.5 cm as it starts, a 5 deg head tilt */
function gestureBody(n, t, moving) {
  let yaw = 0, roll = 0, dip = 0;
  for (const [a, b, g, which] of HANDS[n] || []) {
    if (t < a - 0.45 || t > b + 1.4) continue;
    const w = spring((t - (a - 0.45)) / 1.4) * (1 - ramp(t, b, b + 1.2)) * (1 - moving * 0.85); if (w <= 0.001) continue;
    const m = which === 'L' ? 1 : which === 'R' ? -1 : 0;
    yaw += m * 0.3 * 0.6 * w; roll += (m || 0.5) * 0.087 * w; dip = max(dip, 0.025 * hit(t, a - 0.2, 0.5));
  }
  return { yaw: clamp(yaw, -0.25, 0.25), roll: clamp(roll, -0.1, 0.1), dip };
}

// ------------------------------------------------------------------ gaze: [from t, target] (name = that head, '@prop', array = point, 'cam')
const SKY = [1.5, 5.5, -5]; const TREE = [0.8, 2.6, 1.6]; const STAR = [0.8, 4.75, 1.6]; const PRINTS = [-3.9, 0.05, -1.5]; const BELLCOTE = [0.8, 3.6, -12];
const EXIT = 'santa'; const HIGH = [-1.2, 5.5, 9]; // the glade's sky, over the lens side so a look up keeps the face in view
// v5 item 3: people look at what they do and at whom they sing to; the lens only on "Merry Christmas everyone" (55.0, 167.6), the
// opening wave and the bells shown to it. A hand-over: eyes meet, both glance at the object for the grip, eyes back on each other.
const OVEN = [-1.9, 0.75, -13.2]; const LANTERN_C = [-2.55, 1.1, -11.25];
/** a bell taker at T: glance at the bell, eyes on Santa through the take, the bell shown to the lens */
const takeGaze = (T, bell) => [[T - 1.1, `@${bell}`], [T - 0.35, 'santa'], [T + 0.5, 'cam']];
const DANCE_GAZE = [[142.1, 'cam'], [143.2, 'cam'], [145.5, 'cam'], [147.8, 'cam'], [151, HIGH], [156.2, 'cam']];
const GAZE = {
  granny: [[0, 'pip'], [2.6, '@doughBowl'], [9.4, 'pup'], [10.9, 'pip'], [11.8, 'ama'], [13.3, 'teo'], [15.6, 'teo'], [16.3, 'pip'], [17.2, 'teo'], [19.2, BELLCOTE], [20.4, 'teo'], [21.6, 'ama'], [23.3, BELLCOTE],
    [25.6, 'teo'], [28.2, 'ama'], [30.3, 'pip'], [32.4, 'cam'], [34.6, '@tray'], [36.2, OVEN], [37.7, 'ama'], [38.8, 'teo'], [39.9, OVEN], [41.6, 'cam'], [42.6, 'teo'], [45.3, 'ama'], [47.4, 'pip'], [49.5, 'cam'],
    [51.2, 'teo'], [53.4, SKY], [55.0, 'cam'], [57.2, 'ama'], [58.9, '@bundleRed'], [61.0, '@bundleGreen'], [63.1, '@bundleYellow'], [64.4, LANTERN_C], [66.2, 'pip'], [68, [-1.4, 1.0, -7.2]], [70.4, [-1.4, 2.4, -7.2]], [72.4, 'pip'],
    [76, 'ono'], [80.6, 'pip'], [87.6, 'ono'], [89.4, [-5.75, 1.55, -5.05]], [90.8, 'teo'], [93, 'ama'], [97.2, 'nico'], [99.9, 'bea'], [101.3, 'teo'], [103.8, [-3.7, 0.4, 1]], [109.5, 'santa'], [113.5, 'teo'],
    [116.0, [-1.6, 0.45, 3.17]], [118.6, 'santa'], [123.2, 'santa'], [124.4, 'ono'], [125.5, 'teo'], [127.6, 'pip'], [129.7, 'ama'], [131.7, 'nico'], [134.4, 'santa'], [136.0, 'ono'], [138.6, 'cam'], ...DANCE_GAZE,
    [153.2, 'teo'], [156.2, 'cam'], [159.2, 'ono'], [163.3, 'cam'], [166.4, HIGH], [167.4, 'cam'], [169.9, EXIT]],
  pip: [[0, 'cam'], [2.6, 'granny'], [6.6, '@doughBowl'], [9.4, 'pup'], [11.0, '@doughBowl'], [12.8, 'teo'], [14.4, '@rope'], [16.22, 'granny'], [18.7, '@rope'], [19.2, BELLCOTE], [20.2, '@rope'], [21.0, BELLCOTE], [22.9, '@rope'], [23.5, BELLCOTE],
    [25.6, '@cutterTree'], [27.7, 'teo'], [28.2, '@cutterHeart'], [29.8, 'ama'], [30.2, '@cutterStar'], [31.8, 'teo'], [32.4, '@cookieStar'], [32.9, 'cam'], [34.5, 'granny'], [38.4, OVEN], [41.6, 'cam'],
    [42.4, '@bagGreen'], [45.3, '@bagPink'], [47.3, '@cookieStar'], [49.6, 'cam'], [51.3, 'teo'], [52.6, 'ama'], [53.1, '@cookieStar'], [54.0, SKY], [55.0, 'cam'], [57.1, 'ama'], [58.8, '@bundleRed'], [61.0, '@bundleGreen'], [63.1, '@bundleYellow'],
    [65.2, 'granny'], [66.6, [2.5, 0.9, -12.0]], [68, 'granny'], [70.4, [-1.4, 2.4, -7.2]], [72.4, 'cam'], [78, 'teo'], [83.2, 'ono'], [85.3, '@bundleRed'], [86.1, 'ono'], [89.4, [-5.75, 1.55, -5.05]], [90.6, 'ono'], [92.8, 'ama'],
    [96.9, '@bundleYellow'], [97.3, 'nico'], [99.5, 'bea'], [101.3, PRINTS], [104, [-3.8, 0.2, 2]], [109.5, 'santa'], [112.0, [-2.62, 0.3, 4.29]], [114.1, 'santa'], [114.9, 'teo'], [116.0, '@bundleGreen'], [117.0, 'santa'],
    [122.6, 'clover'], [123.0, 'pup'], [124.3, 'ono'], [125.5, 'teo'], ...takeGaze(129.10, 'bell1'), [130.4, 'ama'], [131.9, 'nico'], [134.4, 'cam'], ...DANCE_GAZE,
    [154.5, 'granny'], [156.2, 'cam'], [159.3, 'teo'], [163.3, 'cam'], [166.4, HIGH], [167.4, 'cam'], [169.9, EXIT]],
  teo: [[0, 'cam'], [2.6, 'granny'], [6.6, '@doughBowl'], [9.4, 'pup'], [10.8, '@doughBowl'], [13.9, 'granny'], [16.22, 'granny'], [19.2, BELLCOTE], [20.4, 'ama'], [23.3, BELLCOTE],
    [25.6, '@cutterTree'], [27.6, 'ama'], [28.3, '@cutterHeart'], [30.2, '@cutterStar'], [31.8, 'pip'], [32.4, '@cookieTree'], [33, 'cam'], [34.7, 'granny'], [38.4, OVEN], [41.6, 'cam'],
    [42.4, '@cookieTree'], [45.0, 'cam'], [45.7, '@bagPink'], [47.5, '@bagYellow'], [49.6, 'cam'], [50.9, 'pip'], [52.0, 'ama'], [53.6, '@cookieStar'], [54.4, SKY], [55.0, 'cam'], [57.1, 'granny'],
    [58.8, '@bundleRed'], [61.0, '@bundleGreen'], [63.1, '@bundleYellow'], [65.2, 'granny'], [66.6, [2.5, 0.9, -12.0]], [68, 'granny'], [70.4, [-1.4, 2.4, -7.2]], [73, 'granny'], [78, 'cam'], [84, 'ono'], [88.9, '@bundleGreen'],
    [92, 'ama'], [97.3, 'nico'], [99.7, 'pup'], [101.1, PRINTS], [102.3, [-3.8, 0, 3]], [109.5, 'santa'], [111.0, [-1.06, 0.3, 4.28]], [113.7, '@bundleGreen'], [114.6, 'santa'], [115.9, '@bundleGreen'], [116.3, 'santa'],
    [122.6, 'clover'], [123.2, 'pup'], [124.6, 'santa'], ...takeGaze(127.02, 'bell3'), [128.3, 'pip'], [130.4, 'ama'], [132.2, 'nico'], [134.4, 'cam'], ...DANCE_GAZE,
    [155, 'santa'], [160.5, 'cam'], [166.4, HIGH], [167.4, 'cam'], [169.9, EXIT]],
  ama: [[0, 'cam'], [2.6, 'granny'], [6.6, '@doughBowl'], [9.4, 'pup'], [10.8, '@doughBowl'], [13.2, 'teo'], [16, 'granny'], [19.2, BELLCOTE], [21.0, 'teo'], [23.3, BELLCOTE],
    [25.6, '@cutterTree'], [27.7, 'teo'], [28.2, '@cutterHeart'], [29.7, 'pip'], [30.3, '@cutterStar'], [32.4, '@cookieHeart'], [33.1, 'cam'], [34.7, 'granny'], [38.4, OVEN], [41.6, 'cam'],
    [42.4, '@bagGreen'], [45.2, '@cookieHeart'], [47.5, '@cookieStar'], [49.6, 'cam'], [51.3, 'teo'], [53.1, SKY], [55.0, 'cam'], [57.3, '@cookieHeart'], [58.0, 'granny'],
    [58.9, '@bundleRed'], [61.0, '@bundleGreen'], [63.1, '@bundleYellow'], [65.2, 'granny'], [66.6, 'pip'], [68, 'pip'], [70.5, [-1.4, 2.4, -7.2]], [73, 'cam'], [80, 'teo'], [84.5, 'ono'], [87.6, 'ono'], [90, 'pip'], [92.8, 'nico'],
    [96.9, '@bundleYellow'], [97.3, 'nico'], [99.8, 'bea'], [101.4, PRINTS], [104, [-3.8, 0.2, 2]], [109.5, 'santa'], [111.0, [-0.81, 0.3, 5.14]], [114.7, 'santa'], [115.5, 'teo'], [117.0, 'santa'],
    [122.6, 'clover'], [124.4, 'bea'], [126.3, 'teo'], [128.3, 'pip'], ...takeGaze(131.16, 'bell4'), [132.5, 'nico'], [134.4, 'cam'], ...DANCE_GAZE,
    [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [169.9, EXIT]],
  nico: [[0, 'kitten'], [4, 'bea'], [9, 'kitten'], [18, [0.8, 1.4, -12]], [23.8, 'cam'], [26, 'kitten'], [34, 'bea'], [42, 'kitten'], [51, [0.5, 1.0, -12]], [60, 'kitten'], [76, 'ono'], [84, 'kitten'], [92.0, 'bea'], [93.5, 'ama'],
    [96.9, '@bundleYellow'], [97.3, 'ama'], [98.3, 'bea'], [101.0, '@bundleYellow'], [101.4, 'bea'], [102.4, 'teo'], [104.0, 'kitten'], [111, 'santa'], [123, 'santa'], [126.3, 'teo'], [128.3, 'pip'], [130.4, 'ama'],
    ...takeGaze(133.14, 'bell2'), [136, 'cam'], ...DANCE_GAZE, [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [169.9, EXIT]],
  ono: [[0, [-5.3, 0, -3.9]], [17.5, [0.8, 1.4, -12]], [23.72, 'cam'], [26.2, [-5.3, 0, -3.9]], [76, 'granny'], [83.2, 'pip'], [85.3, '@bundleRed'], [86.1, 'pip'], [86.8, '@bundleRed'], [87.6, 'pip'], [88.6, [-5.75, 1.55, -5.05]],
    [90.6, 'pip'], [93, 'granny'], [101.5, [-3.8, 0, -1]], [112, [-3.8, 0, 4]], [121, 'santa'], [126.3, 'teo'], [128.3, 'pip'], [130.4, 'ama'], [132.3, 'nico'], [134.4, 'santa'], [136.3, 'cam'], ...DANCE_GAZE,
    [159.3, 'granny'], [163.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [169.9, EXIT]],
  bea: [[0, '@wreath'], [12, 'nico'], [16.9, [0.8, 1.4, -12]], [23.72, 'cam'], [26.2, '@wreath'], [34, 'nico'], [40, '@wreath'], [51, [0.5, 1.0, -12]], [60, 'nico'], [93, 'ama'], [97, 'nico'],
    [99.4, [-5.03, 1.29, -0.33]], [100.6, 'nico'], [101.1, '@bundleYellow'], [101.4, 'nico'], [102.2, 'granny'], [112, [-3.8, 0, 3]], [124.2, 'santa'], [126.3, 'teo'], [128.3, 'pip'], [130.4, 'ama'], [132.3, 'nico'],
    [134.4, 'santa'], [136, 'ono'], [138.6, 'cam'], ...DANCE_GAZE, [161.4, 'cam'], [166.4, HIGH], [167.4, 'cam'], [169.9, EXIT]],
  santa: [[0, [-0.5, 0.1, 3.0]], [110.5, 'teo'], [111.9, [-0.5, 0.2, 3.0]], [114.4, 'teo'], [117.9, '@cookieTree'], [120.5, 'cam'], [121.8, '@cookieTree'], [122.6, 'clover'], [122.85, 'pup'], [124.4, 'ono'],
    [125.8, 'teo'], [127.9, 'pip'], [130.0, 'ama'], [131.9, 'nico'], [133.6, 'cam'], [139.3, 'teo'], ...DANCE_GAZE, [158.9, 'teo'], [161.8, 'cam'], [166.4, HIGH], [167.4, 'cam'], [170.6, [8, 1.0, 3.8]]],
};
for (const k of Object.keys(GAZE)) GAZE[k].sort((a, b) => a[0] - b[0]);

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
const HABITS = { pip: ['clasp', 'loose', 'hips'], teo: ['loose', 'clasp', 'hips'], ama: ['loose', 'clasp', 'loose'], nico: ['clasp', 'loose', 'loose'], granny: ['loose', 'heart', 'loose'] /* v5 gate: no 'skirt' (out of reach, pushed out of the body it swung her hand into her head, 81 s), no clasp (her short forearm across her round front, 7.9 cm, 81-83 s) */, ono: ['pockets', 'loose', 'loose'] /* v5 gate: no clasp (raised within reach it brought his hands to his face, 89 s) */, bea: ['loose', 'hips', 'clasp'], santa: ['belly', 'loose', 'belt'] };
function habit(A, name, side, m) {
  const hips = A.pos('Hips'); const q = (x, y, z) => hips.clone().add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z));
  const sh = A.pos(`${side}Arm`); const loose = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.28 + 0.026 * A.height)).add(V(0, -A.arm * 0.925, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * 0.17));
  // v5 gate: a forearm's room off the front (belly + 0.045 laid the forearms along round coats: Bea, Nico, Ama, Granny 95-121 s)
  // v5 gate: and within reach: a clasp below the reach of long-bodied short-armed Bea (hips 0.5 m, arm 0.47) stretched both arms
  // straight down the coat front (5.9 cm, 92-100 s); the hands rise until the elbow can bend
  if (name === 'clasp') { const p = q(0.042, 0.1, A.belly + 0.08); for (let i = 0; i < 8 && p.distanceTo(sh) > A.arm * 0.85; i++) p.y += 0.015; return p; } // at most 12 cm (more lifted Mr Ono's hands to his face, 89 s)
  if (name === 'skirt') { const k = q(A.belly + 0.05, -0.06, A.belly * 0.65); const d = k.distanceTo(sh); return d > A.arm * 0.95 ? sh.clone().addScaledVector(k.sub(sh).add(A.dir(m * 0.06, 0.12, 0)).normalize(), A.arm * 0.95) : k; } // v4e: within reach (Granny's arm stopped short, in her belly, 81 s)
  if (name === 'pockets') return q(A.belly * 0.85, 0.02, A.belly * 0.85);
  if (name === 'hips') return q(A.belly + 0.1, 0.14, 0.02); // v5 gate: +0.06 folded Bea's forearm into her coat (5.9 cm, 92-97 s)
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
    const url = (n) => `/media/episode-57-cast-v4/${n}.glb`; // v5: v4 cast = v3 + Santa's bells on the belt's sides, snug short sleeves on Granny and Ono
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
      at: n === 'santa' ? (t) => (t < SANTA_GO ? [lerp(STAND[0], BENCH[0], slideK(t)), lerp(STAND[1], BENCH[1], slideK(t))] : null) : null, skip: n === 'santa' ? (o) => /^(bench|sack)/.test(o.name) : (o) => false };
    who.pup = { r: 0.22, mass: 0.5, present: () => true, skip: () => false, gap: 0.04, allow: (o, t) => (o === 'santa' && t > 121.6 && t < 125.6 ? 0.5 : 0) }; // v5: eats at the footstool's end, by his boots
    who.clover = { r: 0.48, mass: 6, present: (t) => t >= CUT, skip: () => false };
    s.space = solveJourneys(plans, who, buildJourney, s.obs, ground, BAR1);
    s.J = Object.fromEntries(Object.entries(plans).map(([n, P]) => [n, buildJourney(P)]));
    s.radius = Object.fromEntries(NAMES.map((n) => [n, who[n].r]));
    s.turns = Object.fromEntries(Object.entries(s.J).map(([n, j]) => [n, turnTable(j)]));
    s.pivots = Object.fromEntries(Object.entries(s.turns).map(([n, a]) => [n, pivotSegments(a)]));
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    // the finale's offset field: every dancer keeps its room, the steps are planted from the solved roots
    s.finale = null;
    const pets = [{ x: 1.5, z: 6.1, r: 0.24, from: BAR1, to: END + 2 }];
    for (let t = BAR1; t < END + 1; t += 0.25) { const c = s.J.clover.at(t).p; pets.push({ x: c.x, z: c.z, r: 0.5, from: t - 0.13, to: t + 0.13 }); }
    const bar = (t) => (t - BAR1) / 2.0898;
    const gapOf = (a, b, t) => { const k = [a, b].sort().join(); const x = bar(t); if (k === 'santa,teo' && x > 7.6 && x < 10.4) return -0.14; if (k === 'granny,ono' && x > 7.6 && x < 10.4) return -0.06; return 0; };
    s.finale = solveField(NAMES, (n, t) => { const r = s.rootOf(n, t); return { x: r.x, z: r.z }; }, (n) => s.radius[n], (n) => (n === 'santa' ? 1.4 : 1), BAR1, END + 0.5, pets, gapOf, s.space);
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
    // the two halves of Santa's cookie are the set's bitten tree halves (Xmas57Set halfA/halfB, eaten by eatAt in the set's update)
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

  /** v5 (WP-C): this person's turns as [[start time, degrees]] for the blink that starts a turn over 45 deg */
  turnList(n) {
    this._turnList ||= {}; if (this._turnList[n]) return this._turnList[n];
    const out = []; let start = null, from = 0, prev = this.heading(n, 0);
    for (let i = 1; i <= 1848; i++) {
      const t = i / 10; const h = this.heading(n, t); const d = atan2(sin(h - prev), cos(h - prev)); prev = h;
      if (abs(d) > 0.02) { if (start === null) { start = t - 0.1; from = this.heading(n, start); } }
      else if (start !== null) { const tot = atan2(sin(h - from), cos(h - from)) / D2R; out.push([+start.toFixed(2), +tot.toFixed(1)]); start = null; }
    }
    return (this._turnList[n] = out);
  }

  heading(n, t) {
    let h = sample(this.turns[n], t);
    // v4c: seated, Santa's pelvis stays square on the bench (heading -25); he turns to people with his chest and head. v4b turned his
    // whole body up to 45 deg on the seat while his feet stayed put, so the thighs twisted down into the slats (gate 14 Dec)
    if (n === 'santa' && t < SANTA_GO) { const k = seatK(t); if (k > 0) h = lerpAngle(h, -25 * D2R, k); }
    if (!NAMES.includes(n) || t < BAR1 - 0.6) return h;
    return h + danceOffset(n, t, this.base(n, t)).dh * D2R;
  }

  /** the journey position, before the finale's steps (Santa slides from the bench to his feet as he rises) */
  base(n, t) {
    const p = this.J[n].at(t).p.clone();
    if (n === 'santa' && t < SANTA_GO) { const k = slideK(t); p.x = lerp(STAND[0], BENCH[0], k); p.z = lerp(STAND[1], BENCH[1], k); }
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
    if (this.finale && t >= BAR1 && NAMES.includes(n)) { const o = this.finale(n, t); p.x += o[0]; p.z += o[1]; }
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
        const A = this.actors[n]; const r = this.rootOf(n, at); const h = this.heading(n, at); const sit = n === 'santa' && at < SANTA_GO ? seatK(at) : 0;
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
        for (const B of HANDBOX) { if (B.y1 < 1.3 && pose.p.x > B.x0 - pad && pose.p.x < B.x1 + pad && pose.p.z > B.z0 - pad && pose.p.z < B.z1 + pad && pose.p.y < B.y1 + 0.005) pose.p.y = B.y1 + 0.005; } // v5 gate: onto tables and counters only (Ono's parcel went onto his 2.2 m wall's top, 89 s)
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
    // bells hang from a wrist loop while the hands are busy; v5 item 8: each child keeps the bell of its own colour (BELL_ORDER)
    for (const [name, who] of BELLS_OF) {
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
    // v5 items 5 and 9: the boxes (boxAt) and the eating (eatAt) are applied by the set itself (Xmas57Set update)
    // a belt bell is on the belt until its hand bell exists (exact for any unhook time in Xmas57Props)
    this.beltBells.forEach((b, i) => { if (b.node) b.node.visible = !this.poses[`bell${i + 1}`]; });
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
    const finale = t >= BAR1 - 0.2; // v5: the walks to the dance places end at 142.3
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
    const DF = finale && NAMES.includes(n) ? danceFeet(n, t, this.base(n, t)) : null;
    if (DF) { // v5: the dance's own footfalls (Xmas57Dance danceFeet): each foot beside its point, the hip's half width along its own left
      dfeet = {}; const b = this.base(n, t); const fo = this.finale && t >= BAR1 ? this.finale(n, t) : [0, 0];
      for (const [name, side] of [['Left', 1], ['Right', -1]]) {
        const f = DF[name]; const a = (b.h + f.h) * D2R; const lat = side * (A.hipX + 0.012 * h);
        dfeet[name] = { p: V(b.x + f.dx + fo[0] + cos(a) * lat, root.y, b.z + f.dz + fo[1] - sin(a) * lat), h: a, lift: f.lift };
      }
      const a = this.rootOf(n, t - 0.1), c = this.rootOf(n, t + 0.1); speed = hypot(c.x - a.x, c.z - a.z) / 0.2;
    } else if (finale) {
      dfeet = {};
      const raw = (side, phase, k) => { const at = (k + phase + 0.75) * STEP; const r = this.rootOf(n, at); const a = this.heading(n, at); const lat = side * (A.hipX + 0.012 * h); return { p: V(r.x + cos(a) * lat, r.y, r.z - sin(a) * lat), h: a }; };
      // v4c: each foot lands on its own side of the other one: in a side slide the body travels ~0.45 m between two plants, so the
      // trailing foot landed across the leading one (gate: shins and thighs through each other in every SL bar, 147 s and 172 s)
      const sideNeed = 2 * max(-A.foot.x0, A.foot.x1) + 0.02;
      for (const [name, side, phase] of [['Left', 1, 0], ['Right', -1, 0.5]]) {
        const x = t / STEP - phase; const c = floor(x); const f = x - c;
        const plant = (k) => { const p = raw(side, phase, k); const o = raw(-side, phase ? 0 : 0.5, phase ? k : k - 1); const left = V(cos(p.h), 0, -sin(p.h)); const s0 = p.p.clone().sub(o.p).dot(left) * side; if (s0 < sideNeed) p.p.addScaledVector(left, side * (sideNeed - s0)); return p; };
        const to = plant(c);
        if (f >= 0.5) dfeet[name] = { p: to.p, h: to.h, lift: 0 };
        else { const from = plant(c - 1); const u = f / 0.5; const moved = from.p.distanceTo(to.p) + abs(atan2(sin(to.h - from.h), cos(to.h - from.h))) * 0.08; dfeet[name] = { p: from.p.lerp(to.p, ease(u)), h: lerpAngle(from.h, to.h, ease(u)), lift: sin(PI * u) * clamp(moved / 0.015), u }; } // v5 item 13: any move over 1.5 cm is a real step (feet never slide)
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
      const a = this.rootOf(n, t - 0.1), b = this.rootOf(n, t + 0.1); speed = hypot(b.x - a.x, b.z - a.z) / 0.2;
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
    // v5 item 13: a 1.5 cm dip as each heel strikes (a foot lands at 0.2 of every step in stepFeet's duty cycle)
    const strike = feet ? (() => { const d = (((phase / PI - 0.2) % 1) + 1) % 1; return d < 0.25 ? sin(PI * d / 0.25) : 0; })() : 0;
    const bob = feet ? (sin(phase) ** 2 - 0.5) * (kid ? 0.028 : 0.018) * ease(moving) - 0.004 - 0.015 * strike * moving : 0;
    const eye = this.lookTarget(A, t - 0.2, GAZE[n], cam).sub(A.holder.position); const off = atan2(sin(atan2(eye.x, eye.z) - heading), cos(atan2(eye.x, eye.z) - heading));
    let chestYaw = abs(off) < 2.3 ? clamp(off * 0.45, -0.5, 0.5) * (1 - moving * 0.8) * (1 - F * 0.7) : 0;
    if (seat > 0) chestYaw = clamp(chestYaw, -0.426 * seat - 0.5 * (1 - seat), 0.426 * seat + 0.5 * (1 - seat)); // v5 item 8: seated Santa's chest turns at most 20 deg toward a taker
    const GB = gestureBody(n, t, moving); // v5 item 13: an arm gesture moves the whole body
    // small jumps of joy for the children, bent knees first
    const jump = (kid ? bumps(t - style.lag, JOY, 0.45) * (n === 'teo' ? 0.045 : 0.03) * free * (1 - clamp(crouch * 8)) : 0) + bumps(t, HOPS[n] || [], 0.4) * 0.025 * free + (move ? move.hop * F : 0);
    const dip = kid ? bumps(t - style.lag + 0.22, JOY, 0.4) * 0.03 * free : 0;
    const tall = max(0, A.leg * 0.997 - (A.jointY - A.ankle)) * (1 - seat);
    const hipSeat = SEAT_TOP + A.thighR + 0.005; // v4: the thighs rest on the slats (v3 put the hip joint at 0.43 and sank the thighs)
    let drop = -tall + crouch + seat * (A.jointY - hipSeat) + bounce + dip + GB.dip * free + (move ? move.drop * F : 0);
    const planted = feet || dfeet;
    if (planted && seat < 0.5) for (const side of ['Left', 'Right']) { const f = planted[side]; const hp = A.local((side === 'Left' ? 1 : -1) * A.hipX, A.jointY, 0); const d = hypot(f.p.x - hp.x, f.p.z - hp.z); const len = A.leg * 0.997; const need = (A.jointY - A.ankle) - sqrt(max(0.01, len * len - d * d)); drop = max(drop, need + bob); }
    // v5 item 13: in a turn the head leads by 0.12 s and the chest by 0.06 s, then the hips
    const ahead = (dt) => { const d = this.heading(n, t + dt) - heading; return clamp(atan2(sin(d), cos(d)), -0.6, 0.6) * (1 - seat); };
    const lead = ahead(0.06), leadH = ahead(0.12);
    const bow = down(t, BOW[n] || []);
    const nod = sin(beatP);
    A.shift('Hips', sway + swayX, bob - drop + jump + max(0, sin(t * 2.1 + seed)) * 0.0015 + laugh * 0.008, -crouch * 0.18);
    A.turn('Hips', 0, feet ? -cos(phase) * 0.087 * moving : D * sin(beatP) * 0.08 + chestYaw * 0.18 * (1 - seat), // v4c: a seated pelvis stays square on the seat (v4b turned it with the gaze and sank a thigh 6 cm into the slats)
      feet ? sin(phase) * 0.045 * moving : -weight * 0.055 - D * nod * 0.1 + (move ? move.roll * F * 0.35 : 0) + (n === 'bea' ? 0.05 * free * (1 - F) : 0));
    // Mr Ono stoops a little; while he sweeps the bow includes it
    const lean = (walk ? 0.045 : 0.01) + crouch * 0.6 + bow - laugh * 0.05 + (n === 'ono' ? lerp(0.12, 0.42, sweepK(t)) * (1 - span(t, 23.4, 25.9, 0.5) * 0.7 * sweepK(t)) * (1 - 0.7 * F) : 0);
    const stroke = n === 'ono' && sweepK(t) > 0 ? broomPose(this.context(t), t) : null;
    const reachYaw = stroke ? (stroke.side - 0.5) * 0.34 * sweepK(t) * (1 - stroke.wave) : 0;
    A.turn('Spine', lean * 0.4, chestYaw * 0.29 + GB.yaw * 0.5 + (feet ? cos(phase) * 0.087 * moving : 0) /* undoes the pelvis */ + reachYaw * 0.5 + (move ? move.twist * F * 0.5 : 0), held(t, seed + 2, 3.9) * 0.015 + weight * 0.035 - D * nod * 0.07 - easy * sin(beatP / 2) * 0.02 - sway1 * 0.05 + (move ? move.roll * F * 0.4 : 0));
    A.turn('Spine1', lean * 0.35 + sin(t * 2.2 + seed) * 0.006, chestYaw * 0.29 + GB.yaw * 0.3 + (feet ? cos(phase) * 0.07 * moving : 0) /* v5: chest counter +-4 deg */ + (move ? move.twist * F * 0.3 : 0), -D * nod * 0.04 + weight * 0.018 + (move ? move.roll * F * 0.3 : 0));
    A.turn('Spine2', lean * 0.25 + sin(t * 2.2 + seed) * 0.008 + laugh * 0.03, chestYaw * 0.24 + GB.yaw * 0.2 + lead + reachYaw * 0.5 + (move ? move.twist * F * 0.2 : 0), 0); // the chest leads a turn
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
        // v5: the boots stand flat on the footstool; rising, he slides forward over it and comes down in front of it (STAND)
        const kick = Math.acos(clamp((hipSeat - FOOTSTOOL.top - A.ankle) / A.shin, 0, 1)) * seat; const hh = lerp(-20, -25, seat) * D2R; const lat = m * (A.hipX + 0.02); const fwd = lerp(0, A.thigh * 0.95 + 0.03 + A.shin * sin(kick), seat);
        const cx = lerp(STAND[0], BENCH[0], slideK(t)), cz = lerp(STAND[1], BENCH[1], slideK(t));
        const fx = cx + cos(hh) * lat + sin(hh) * fwd, fz = cz - sin(hh) * lat + cos(hh) * fwd;
        const y = this.ground(fx, fz) + A.ankle + seat * FOOTSTOOL.top;
        pitch *= 1 - seat;
        target.lerp(V(fx, y, fz), ramp(seat, 0, 0.3));
      }
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * (0.1 + seat * 0.15), seat * 0.6, 1));
      A.level(`${side}Foot`, pitch);
      A.turn(`${side}Foot`, 0, yaw, 0);
    }
    return { feet, moving, seat, free, sings, D, F, move, easy, beatP, weight, lead, leadH, seed, kid, laugh, bounce, phase, GB };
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
      const along = g.socket === 'upper' ? lerp(0.9, 1.02, clamp(pose.p.distanceTo(V(-5.8, 0.004, -4.70)) / 0.3)) /* 0.9 when leaned on the wall (1.02 met the wall), 1.02 while sweeping */ : clamp(sh.clone().sub(pose.p).dot(axis), 0.8, 0.9);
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
    if (n === 'teo' && m < 0) add(V(-0.93, 0.58, -12.47), /* v5: the bowl's near rim, from his own place */ flat([0, -1, 0]), flat([-0.6, -0.3, 0.6]), 0.5, span(t, 13.1, 14.2, 0.45), 'dough');
    if (n === 'ono' && m > 0) add(V(-5.62, 1.12, -5.062), flat([0, 0, -1]), flat([0, 1, 0.12]), 0.04, span(t, 89.05, 90.0, 0.45), 'switch1'); // v4c: flat fingers tilted off the wall (v4b curled them 12 cm into it)
    // v4e: on the lamp's switch face, not 3.5 cm inside the lamp housing (5.6 cm, 99-102 s)
    if (n === 'bea' && m > 0) add(V(...SWITCH2.p), flat(SWITCH2.n), flat([0, 1, 0]), 0.3, span(t, 99.6, 100.55, 0.4), 'switch2'); // v5 item 7: her left hand, from the gate opening
    return out;
  }

  // ---------------------------------------------------------------- then the arms, the head and the face
  arms(n, t, cam, B) {
    const A = this.actors[n]; const h = A.height; const style = STYLE[n];
    const { feet, moving, seat, free, D, F, beatP, seed, laugh, bounce, phase } = B;
    this.used[n] = {};
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI) - 0.3) * 0.31 * moving : 0; // v5 item 13: 18 deg each way, opposite the legs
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
    const A = this.actors[n]; const { seed, sings, D, F, move, easy, beatP, weight, lead, leadH, kid, laugh, feet, moving, phase, GB } = B;
    const style = STYLE[n];
    const look = this.lookTarget(A, t, GAZE[n], cam);
    // v5 item 3: the head bows at most 15 deg toward something below it (faces were hidden under hats at the table); the eyes look the
    // rest of the way down (eyePitch below is taken from the real target, Xmas57Face maps it to eyeLookDown)
    { const hp = A.headPoint(); const d = look.clone().sub(hp); const hz = hypot(d.x, d.z); const most = Math.tan(20 * D2R) * hz; // 0.75 x 20 = 15 deg of head
      A.gaze(-d.y > most && hz > 0.05 ? hp.clone().add(V(d.x, -most, d.z)) : look, 0.75); }
    const nod = sin(beatP);
    const sniff = n === 'ono' ? bumps(t, [86.8], 0.6) : 0; /* v5 item 6: one sniff at 86.8 */ const headBack = n === 'santa' ? span(t, 120.5, 121.7, 0.35) * 0.18 + span(t, 112.0, 113.0, 0.4) * 0.14 : 0;
    // what is left for the eyes
    const hq = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
    const d = look.clone().sub(A.headPoint()).applyQuaternion(hq.invert());
    const front = clamp(d.z / max(0.01, d.length()) * 2);
    const eyeYaw = clamp(atan2(d.x, max(0.05, d.z)), -0.5, 0.5) * front, eyePitch = clamp(-atan2(d.y, hypot(d.x, d.z)), -0.45, 0.45) * front;
    const x = t * 60, k = floor(x); const env = k >= 0 && k < DATA.env60.length - 1 ? lerp(DATA.env60[k], DATA.env60[k + 1], x - k) : 0;
    const gape = (n === 'santa' ? span(t, 112.0, 113.0, 0.4) * 0.75 + span(t, 118.55, 119.6, 0.25) * 0.2 * abs(sin(t * 4 * PI)) : 0) + (n === 'teo' ? span(t, 14.2, 15.0, 0.2) * 0.25 * abs(sin(t * 11)) : 0);
    const face = faceAt(n, t, { turns: this.turnList(n), seed, has: A.morphKeys, sings, voice: sings ? clamp(env) : 0, mouth: sings ? this.mouth(t) : null, eyeYaw, eyePitch, gape: sings ? 0 : gape, laugh: clamp(laugh) });
    A.face(face.w);
    A.turn('Head', D * cos(2 * beatP) * 0.04 + held(t, seed + 3, 2.9) * 0.025 + sniff * 0.14 - headBack + face.headPitch + (move ? move.pitch * F * 0.6 : 0) + (sings ? bumps(t - style.lag * 0.3, REFRAIN_SWAY, 0.5) * 0.09 : 0),
      held(t, seed + 7, 2.3) * 0.04, held(t, seed + 11, 3.1) * (kid ? 0.09 : 0.05) - weight * 0.05 + D * nod * 0.18 + easy * sin(beatP / 2) * 0.05 + face.headRoll + (move ? move.roll * F * 0.5 : 0));
    if (move) A.turn('Neck', move.pitch * F * 0.4, 0, 0);
    A.turn('Neck', 0, (leadH - lead) * 0.5 - (feet ? cos(phase) * 0.07 * moving : 0) /* v5: the head stays steady while walking */, 0); A.turn('Head', 0, (leadH - lead) * 0.5, GB.roll); // the head goes first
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
    const sit = name === 'kitten' ? 1 : settled ? down(t, [[12.6, 66.5, 1, 0.5], [85.2, 92.4, 1, 0.5], [115.4, 121.2, 1, 0.5], [125.8, 134.0, 1, 0.5], [137.4, 139.0, 1, 0.5], [140.8, 142.4, 1, 0.5], [151.0, 170.0, 1, 0.5]]) : 0;
    const eat = name === 'pup' ? span(t, 123.0, 124.0, 0.2) : 0; // v5 item 9: Biscuit eats its half at the footstool, head bobbing at 2 Hz
    const sniff = name === 'pup' ? span(t, 98.5, 103.3, 0.4) : 0;
    const hop = name === 'pup' ? (span(t, 142.6, 150.8, 0.5) + span(t, 173.5, 182, 0.5)) * max(0, sin(PI * (t - BEAT0) / BEAT)) ** 2 : 0;
    const u = walk ? walk.s / (H * 0.5) : 0;
    root.y += sit * H * 0.03 + (walk ? sin(PI * u * 2) ** 2 * H * 0.012 * k : 0) + hop * 0.05;
    A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42, heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['L', 'R']) { A.turn(`FrontLeg${s}`, sit * 0.42); A.turn(`RearUpr${s}`, -sit * 0.85); A.turn(`RearLwr${s}`, sit * 1.35); A.turn(`RearPaw${s}`, -sit * 0.1); }
    A.turn('Neck', sit * 0.3 + sin(t * 2.2) * 0.02 + sniff * (1.15 + 0.08 * sin(t * 13)) + eat * (0.55 + 0.12 * sin(2 * PI * 2 * (t - 123.0))));
    const who = name === 'kitten' ? 'nico' : t < 68 ? 'pip' : t < 84 ? 'granny' : t < 112 ? 'teo' : 'santa';
    if (!sniff && !eat) A.look(walk ? null : this.actors[who].headPoint(), 0.8);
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
    A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: eat > 0.01 ? eat * 0.25 * abs(sin(2 * PI * 2 * (t - 123.0))) : wag > 0.7 && name === 'pup' && !sniff ? 0.2 : 0 });
  }

  poseDeer(t) {
    const d = this.deer; d.group.visible = t >= CUT; const J = this.J.clover; const state = J.at(t); const walk = state.walk && state.walk.w.len > 0.1 ? state.walk : null;
    d.group.position.copy(state.p); d.group.rotation.set(0, this.heading('clover', t), 0);
    const total = J.walks.reduce((a, w) => (t >= w.b ? a + w.len : a), 0) + (walk ? walk.s : 0);
    const k = walk ? clamp(min(walk.s, walk.w.len - walk.s) / 0.3) : 0;
    const feed = span(t, 122.4, 124.6, 0.7); const chew = span(t, 122.8, 124.0, 0.2); const sleepy = 1 - ramp(t, 109, 111); // v5 item 9: Clover chews 122.8-124.0, head bobbing at 2 Hz
    d.pose({ t, phase: 1.3, walk: k > 0 ? { cycles: total / (0.8 * 0.8), stride: 0.8, k } : null, neck: -0.05 + feed * 0.55 + chew * 0.07 * sin(2 * PI * 2 * (t - 122.8)) + sleepy * 0.45 - span(t, 140, 145, 0.8) * 0.2 + span(t, 151, 156, 0.8) * -0.25, turn: -feed * 0.25 + span(t, 156.5, 170, 1) * 0.2, jaw: feed * 0.18 * abs(sin(t * 9)), lids: sleepy * 0.8 });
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
    const teo = this.actors.teo; const on1 = t >= 50.9 && t < 51.95; this.nose.visible = on1; // icing on Teo's nose; v5: he wipes it off with his sleeve (51.0-52.0)
    if (on1) {
      const q = teo.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(teo.restQ.Head.clone().invert());
      this.nose.position.copy(teo.headPoint()).add(V(0, -0.12 * teo.headHalf, 1.04 * teo.headHalf).applyQuaternion(q)); this.nose.quaternion.copy(q); this.nose.scale.set(0.024, 0.02, 0.016).multiplyScalar(max(0.001, 1 - ramp(t, 51.55, 51.95)));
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
