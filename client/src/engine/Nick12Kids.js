// Episode 52 v2 "Jolly Old Saint Nicholas": the four children and the two pets, each with their own storyline (PLAN-V2.md, Characters + Routes).
// Exports poseChildren(t, cam) and posePets(t, cam) (call them with `this` = the Nick12Stage), kidAnchors(stage, t), doorAngle(t) and the route data
// (JOURNEYS, OBSTACLES, selfTest) so projects/ep52-jolly-old-saint-nicholas/v2/kids-selftest.mjs can check every route in plain node.
// Every pose is a pure function of song time. Written for v2 only: Nick6/Nick12 files are untouched.
import * as THREE from 'three';
import { Journey, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { palmLevel, armPole, legPole, armPush } from './Nick12Hands.js';
import { BEDS, outHeading, worldZ, uOf, buildBlanket } from './Nick12Bed.js';

const { PI, sin, cos, min, max, abs, atan2, hypot, sqrt, floor } = Math;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bumps = (t, times, len = 0.3) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);
const mix = (a, b, k) => { const o = { ...a }; for (const key of Object.keys(b)) if (typeof b[key] === 'number') o[key] = lerp(a[key] ?? 0, b[key], k); return o; };

// ------------------------------------------------------------------ layout (PLAN-V2, metres; x east, z south, heading 0 = facing south, +90 deg = east)
export const CHAIR = [0.85, 0, -1.88]; export const CHAIR_YAW = -20 * D2R;
export const STOOL = [1.5, 0, -1.6];
export const HINGE = [-1.375, 3.155]; // front door: hinge on the east jamb, leaf 0.95 long, opens inward (north)
/* v5: the row is an arc staggered in depth (Susy forward, Nelly on the hearth edge behind and between): from the west and south-west cameras nobody hides behind another (v4: Nelly stood exactly behind Susy at 1:12) */
/* v6: bearings from the south camera (2.3,1.0,0.8) and from the south-west camera (0.9,1.2,0.9) differ by >= 4 degrees between neighbours, so nobody hides behind another (v5: Nelly 0.34 m beside Susy, exactly behind her from the south) */
export const ROW = { posy: [1.9, 0, -1.45], susy: [2.45, 0, -1.78], nelly: [3.0, 0, -1.85], johnny: [3.5, 0, -1.7] };
export const HEARTH_SEAT = [3.0, 0, -2.15]; // Nelly sits on the hearth edge here (57-84 s)
export const POSY_FWD = [1.85, 0, -1.0]; // Posy's shy step forward at 73 s
export const PORCH = { johnny: [-1.8, 0, 4.15], nelly: [-2.25, 0, 4.15], susy: [-2.15, 0, 3.55], posy: [-1.7, 0, 3.55], pepper: [-1.0, 0, 5.3] };
export const WAIT = { susy: [-0.95, 0, 1.6], nelly: [-0.5, 0, 1.3], posy: [-0.45, 0, 0.65] }; // single-file queue in the hall while Johnny opens the door
export const BENCH = [-1.0, 0, 2.84]; // Johnny's seat on the hall bench (west end); the carrot lies at the east end
export const PAGE_LAND = [2.15, 0, -2.2]; // where the loose page of Nelly's old book flutters down (Snowdrop pounces here)
export const BED_SEAT = [-3.45, 0, -1.45]; export const BED_EDGE = [-3.62, 0.62, -1.45]; // Susy's first sitting spot on the east edge of her bed (0-22 s)
export const NEST_AT = [1.0, 0.14, 0.62]; // the living-room nest is a prop only since v4 (nobody sleeps there)
export const KITCHEN_FLOOR = [-2.85, 0, 2.1]; // Nelly's floor spot beside the arch (before bedtime)
/** front door leaf angle (rad, 0 closed, 1.38 open): Johnny pulls it open 16.3, pushes it shut 35.3; morning pull 167.9 */
/* doorAngle is defined below the morning exit (the morning pull follows Johnny's slow walk to the door) */
export const knobAt = (t) => { const a = doorAngle(t); return V(HINGE[0] - 0.85 * cos(a), 0.78, HINGE[1] - 0.85 * sin(a)); };
const pullStance = (phi, r = 1.1) => [HINGE[0] - r * cos(phi * D2R), 0, HINGE[1] - r * sin(phi * D2R)];

// ------------------------------------------------------------------ the journeys (centres on the floor)
const L = (a, b, ...pts) => ({ a, b, pts });
// door dance: Johnny stands ahead of the leaf (22 deg in front of its knob), pulls it open walking backwards on an arc outside its sweep
const D0 = pullStance(30); const D1 = pullStance(46); const D2 = pullStance(58);
const WEST_LANE = [[-0.4, 0, 0.0], [-0.6, 0, 1.4], [-1.4, 0, 2.3]]; // hall, west of the nest, to the front door
const RUN_ROUTE = (from) => [...from, [2.3, 0, -1.2], [1.0, 0, -0.45], ...WEST_LANE];

const plen = (from, pts) => { let l = 0; let p = from; for (const q of pts) { l += hypot(q[0] - p[0], q[2] - p[2]); p = q; } return l; };
/** a walk that starts at `a` from the point `from` and goes at `speed` m/s along pts (b follows from the length) */
const LS = (a, from, pts, speed) => L(a, +(a + plen(from, pts) / speed).toFixed(2), ...pts);
/** the same walk when it must END at b (a follows from the length) */
const LE = (b, from, pts, speed) => L(+(b - plen(from, pts) / speed).toFixed(2), b, ...pts);
// ---- v4: every child sleeps and wakes in their OWN bed (BEDS from Nick12Bed.js, marks of the house helper): out through the entry door in the north wall of the living room, along the corridor, in at their own bedroom door
export const STAND = {}; // where each child stands beside the bed (hips 0.27 m from the mattress edge), facing the bed
for (const n of Object.keys(BEDS)) { const b = BEDS[n]; STAND[n] = [b.edgeX + b.side * 0.27, 0, b.sideMark[1]]; }
const pt = (x, z) => [x, 0, z];
const ENT = [pt(-1.93, -2.4), pt(-1.93, -3.1), pt(-1.93, -3.88)];
const W_LANE = [pt(-0.5, -1.0), pt(-1.4, -1.7)];                   // living room, west lane toward the entry door
const BED_ROUTE = { // living room -> bed stand (the bedroom door x of the corridor, in, to the side of the bed)
  posy: [pt(0.6, -1.0), ...W_LANE, ...ENT, pt(2.4, -3.88), pt(2.4, -4.49), pt(2.4, -4.95), pt(2.15, -5.35), STAND.posy],
  johnny: [pt(2.5, 0.15), pt(2.4, 0.8), pt(0.9, 0.8), ...W_LANE, /* v8: leaves behind the shot-30 camera (z 0.8; the nest is invisible since v4), nobody crosses in front of Santa's face */ ...ENT, pt(-2.75, -3.88), pt(-2.75, -4.49), pt(-2.9, -4.95), pt(-3.08, -5.5), STAND.johnny],
  nelly: [pt(2.9, -1.55), pt(2.3, -0.65), pt(1.0, -0.45), ...W_LANE, ...ENT, pt(-0.25, -3.88), pt(-0.25, -4.49), pt(-0.25, -4.95), pt(-0.37, -5.6), STAND.nelly],
  susy: [pt(2.5, 0.15), pt(2.4, 0.8), pt(0.9, 0.8), pt(-1.5, -0.75), pt(-2.0, -1.3), pt(-2.5, -1.6), pt(-3.0, -1.55), STAND.susy],
};
/* v7 (user: every walk too fast for babies): the bedtime walks are slow and calm (0.45-0.5 m/s, 1.5-2.3 steps/s instead of 1.1-1.3 m/s running). They start earlier (Johnny and Susy leave while the last line is sung) and the way is the same, so everyone is beside the bed 10-20 s later than in v6 */
export const SLEEP_T = { posy: { leave: 86.0, speed: 0.5 }, johnny: { leave: 77.7, speed: 0.592 }, nelly: { leave: 82.2, speed: 0.5 }, susy: { leave: 80.2, speed: 0.566 } }; /* v7 pass 2: the part of the way behind the walls (corridor, bedroom) is walked at HID m/s (a normal walk, not a run); everything a camera can see stays <= 0.5 m/s */
const HID = 0.9;
const NL = SLEEP_T.nelly.leave - 0.2; /* Nelly stands up from the hearth edge (carrying Snowdrop) and leaves */
const FROM = { posy: pt(1.02, -1.15), johnny: pt(2.3, -1.1), nelly: pt(HEARTH_SEAT[0], HEARTH_SEAT[2]), susy: ROW.susy };
const bedWalk = {}; for (const n of Object.keys(BEDS)) { const r = BED_ROUTE[n]; const i = r.indexOf(ENT[1]); if (i < 0) { bedWalk[n] = [LS(SLEEP_T[n].leave, FROM[n], r, SLEEP_T[n].speed)]; continue; } const wa = LS(SLEEP_T[n].leave, FROM[n], r.slice(0, i + 1), SLEEP_T[n].speed); bedWalk[n] = [wa, LS(+(wa.b + 0.1).toFixed(2), r[i], r.slice(i + 1), HID)]; } /* A = living room, slow; B = corridor and bedroom, hidden */
/** when each child stands beside the bed (bedtime) */
export const TA = Object.fromEntries(Object.keys(BEDS).map((n) => [n, bedWalk[n][bedWalk[n].length - 1].b]));
// morning: from the bed back along the same way, then to the pick-up spot at the hearth (different depths: not a row)
export const PICK_SPOT = { posy: pt(1.95, -1.8), susy: pt(2.4, -1.8), nelly: pt(2.86, -1.8), johnny: pt(3.33, -1.8) };
const HEARTH_TAIL = { posy: [pt(0.9, -0.8), pt(1.95, -1.0), PICK_SPOT.posy], johnny: [pt(1.0, -0.8), pt(2.2, -0.95), pt(2.9, -1.2), pt(3.4, -1.45), PICK_SPOT.johnny], nelly: [pt(0.9, -0.8), pt(2.2, -0.95), pt(2.85, -1.3), PICK_SPOT.nelly], susy: [pt(0.0, -0.85), pt(1.4, -0.85), pt(2.3, -1.1), PICK_SPOT.susy] };
const OUT_CUT = { posy: 3, johnny: 3, nelly: 3, susy: 5 }; // how many of the living-room points of the way in to drop when coming back
const morningWay = (n) => { const way = BED_ROUTE[n].slice(0, -1).reverse(); return [...way.slice(0, way.length - OUT_CUT[n]), ...HEARTH_TAIL[n]]; };
/* v6 morning (user: shot 54 "all kids walk too fast"): a calm excited walk. Arrivals at the hearth are 1.0-1.1 s apart (susy, nelly, johnny, posy). The way is two walks: A = the corridor (hidden behind the walls, vA m/s) to the entry door of the living room, a short peek (0.45 s) there, B = the living room (vB: Posy 0.78, the others 0.9 m/s, no run, no stop). */
export const MORN = { posy: { enter: 147.8, vB: 0.5 }, johnny: { enter: 146.2, vB: 0.5 }, susy: { enter: 143.6, vB: 0.5 }, nelly: { enter: 144.4, vB: 0.5 } }; /* v7: `enter` = when the kid steps into the living room (Santa is up the chimney from 143.6 s), vB = the speed across it (v6 0.78-0.9); `arrive` (at the hearth) is computed below. Entries are 1.2 s apart so nobody catches up with the one in front. */
const MORN_VA = 0.8; /* hidden corridor and bedroom part of the morning walk (a normal walk, behind the walls) */
const DOOR_PT = pt(-1.93, -3.1); const PEEK = { posy: 0.3, johnny: 0.3, nelly: 0.3, susy: 0 }; // seconds each child waits at the entry door and looks into the room before stepping in
const mornWalk = {}; for (const n of Object.keys(BEDS)) {
  const way = morningWay(n); const i = way.findIndex((p) => p[0] === DOOR_PT[0] && p[2] === DOOR_PT[2]);
  if (i < 0) { const wl = plen(STAND[n], way); MORN[n].arrive = +(MORN[n].enter + wl / MORN[n].vB).toFixed(2); mornWalk[n] = [L(MORN[n].enter, MORN[n].arrive, ...way)]; continue; } /* Susy's room opens straight into the living room: one walk */
  const bLen = plen(DOOR_PT, way.slice(i + 1)); const bStart = +(MORN[n].enter + PEEK[n]).toFixed(2); MORN[n].arrive = +(bStart + bLen / MORN[n].vB).toFixed(2);
  const wB = L(bStart, MORN[n].arrive, ...way.slice(i + 1)); const wA = LE(MORN[n].enter, STAND[n], way.slice(0, i + 1), MORN_VA); mornWalk[n] = [wA, wB];
}
/** when each child's morning walk starts (they have climbed down and stand ready), and the moment they wake */
export const TM = Object.fromEntries(Object.keys(BEDS).map((n) => [n, mornWalk[n][0].a]));
export const WAKE_LEN = 6.0;
export const TW = Object.fromEntries(Object.keys(BEDS).map((n) => [n, +(mornWalk[n][0].a - WAKE_LEN).toFixed(2)]));
const PUSH = pt(0, 0); void PUSH;
const SNOW_BED = [BEDS.nelly.c[0] + 0.22, BEDS.nelly.top + 0.02, BEDS.nelly.c[1] + BEDS.nelly.halfL - 0.3]; // the cat curls up at the foot end of Nelly's bed
export const SNOW_RUG = [2.6, 0, -2.3];
const SNOW_TROT = LS(134.4, SNOW_BED, [pt(BEDS.nelly.c[0] + 0.7, BEDS.nelly.c[1] + BEDS.nelly.halfL - 0.35), ...morningWay('nelly'), SNOW_RUG], 0.8); /* v7: the cat jumps down first and walks ahead of the children to the hearth rug at 0.8 m/s (v6 trotted at 1.3); she passes the entry door about 1.4 s before Nelly */
export const SNOW_ARRIVE = SNOW_TROT.b;


// ---- v7 pass 2 ending (user: every visible walk slow; the hearth is 7.8 m from the door = 15 s at 0.5 m/s, so the ending uses two hard cuts). After the hug at the hearth the kids walk slowly toward the hall (0.5 m/s, seen from the living room, 162.2/166.0 s). EXIT_CUT1: the camera is in the hall, Johnny is at the door (D0) and pulls it open, the others wait behind him. EXIT_CUT2: the camera is on the porch side, the other three are placed in the doorway and walk out slowly into the line-up beside Johnny.
export const EXIT_CUT1 = 165.6; export const EXIT_CUT2 = 169.6;
const trim = (from, pts, len) => { const out = []; let p = from; let left = len; for (const q of pts) { const d = hypot(q[0] - p[0], q[2] - p[2]); if (d >= left) { const k = left / d; out.push([p[0] + (q[0] - p[0]) * k, 0, p[2] + (q[2] - p[2]) * k]); return out; } out.push(q); left -= d; p = q; } return out; };
const preCut = (from, pts, a) => L(a, +(EXIT_CUT1 - 0.1).toFixed(2), ...trim(from, pts, 0.41 * (EXIT_CUT1 - 0.1 - a)));
const QUEUE = { susy: [-1.6, 0, 1.8], nelly: [-1.2, 0, 1.55], posy: [-0.8, 0, 1.4] }; // hall, waiting behind Johnny while he opens the door
const SPAWN = { susy: [-2.1, 0, 2.9], nelly: [-1.65, 0, 3.15], posy: [-1.95, 0, 2.6] }; // doorway, where the porch shot places them
const jumpTo = (t, to) => ({ a: t, b: +(t + 0.05).toFixed(2), jump: to, pts: [to] });
const EX_J = preCut(PICK_SPOT.johnny, [[3.0, 0, -1.35], [2.6, 0, -0.95]], 163.3); /* Johnny walks toward the hall (R11) */
const EX_JD = EXIT_CUT1; const EX_JW2 = { ...L(EXIT_CUT1, +(EXIT_CUT1 + 1.3).toFixed(2), D1, D2), jump: D0 }; /* at the cut he stands at the door and pulls it open walking backwards (0.34 m/s) */
const EX_JW3 = LS(+(EXIT_CUT1 + 1.4).toFixed(2), D2, [[-1.85, 0, 2.9], [-1.8, 0, 3.6], PORCH.johnny], 0.5); /* out to the porch */
export const DOOR_T = +(EX_JW2.a + 0.15).toFixed(2); // morning door pull starts (v6 167.9)
const EX_S1 = [preCut(PICK_SPOT.susy, [[2.2, 0, -1.3], [1.8, 0, -0.85]], 162.7), jumpTo(EXIT_CUT1, QUEUE.susy)]; const EX_S2 = LS(+(EXIT_CUT2 + 0.1).toFixed(2), SPAWN.susy, [PORCH.susy], 0.45);
const EX_N1 = [preCut(PICK_SPOT.nelly, [[2.6, 0, -1.3], [2.2, 0, -0.85]], 162.5), jumpTo(EXIT_CUT1, QUEUE.nelly)]; const EX_N2 = LS(+(EXIT_CUT2 + 0.1).toFixed(2), SPAWN.nelly, [[-1.85, 0, 3.7], PORCH.nelly], 0.45);
const EX_P1 = [preCut(PICK_SPOT.posy, [[1.85, 0, -1.25], [1.35, 0, -0.7]], 162.0), jumpTo(EXIT_CUT1, QUEUE.posy)]; const EX_P2 = LS(+(EXIT_CUT2 + 0.8).toFixed(2), SPAWN.posy, [[-1.75, 0, 3.1], PORCH.posy], 0.45);
for (const [w, k] of [[EX_S2, 'susy'], [EX_N2, 'nelly'], [EX_P2, 'posy']]) w.jump = SPAWN[k];
export const doorAngle = track([[17.3, 0], [17.6, 0], [19.0, 1.38], [37.2, 1.38], [37.6, 1.38], [38.8, 0], [DOOR_T - 0.3, 0], [DOOR_T - 0.05, 0], [DOOR_T + 1.15, 1.38], [DOOR_T + 2.0, 1.38]].sort((a, b) => a[0] - b[0]));

// ---- v5: children turn like children. The Hill45Rig Journey turned the body toward each walk in 0.5-1.3 s (up to 1000 deg/s) while the root already moved, so a child walked sideways or
// backwards for a moment and the feet were dragged (the strange walks at 1:00 and 1:19). KidJourney keeps the same path and times but (1) holds the start of a walk until the body faces
// along the path (at most 1.2 s, never more than 40% of the walk, the rest of the walk is quicker), (2) turns the body with a rate-limited, smoothed follower (max about 90 deg/s, in place
// before a walk, along the path in it, to the next facing after it), (3) pre-turns toward the next walk when it begins within 1.2 s.
const wrapA = (a) => atan2(sin(a), cos(a));
const NOHOLD = [17.75, EX_JW2.a, EX_JW3.a, EX_S2.a, EX_N2.a, EX_P2.a, ...EX_S1.map((w) => w.a)]; // Johnny pulls the door open walking backwards: the body keeps facing the door (root override), no heading hold
/** v8 (user: the body "pushes" while walking): the polylines of the routes had sharp corners, so the root velocity turned in one frame (up to 0.9 m/s of sideways slip, 10-24 m/s2 spikes at the corners) while the smoothed
 * heading lagged. Every corner is now a quadratic curve (tangent length up to 0.5 m, never more than 45% of an adjoining segment): same start, same end, same times, the path is only rounded (at most about 0.2 m inside the old corner). */
export function roundWalks(start, walks, TAU = 0.5) {
  let from = start.slice();
  return walks.map((w) => {
    if (w.jump) from = w.jump.slice(); const P = [from.slice(), ...w.pts.map((p) => p.slice())]; from = P[P.length - 1].slice();
    if (P.length < 3) return w;
    const dist = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]); const out = [P[0]];
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], c = P[i], b = P[i + 1]; const l1 = dist(a, c), l2 = dist(c, b);
      if (l1 < 0.05 || l2 < 0.05) { out.push(c); continue; }
      const u1 = [(c[0] - a[0]) / l1, (c[2] - a[2]) / l1], u2 = [(b[0] - c[0]) / l2, (b[2] - c[2]) / l2];
      if (u1[0] * u2[0] + u1[1] * u2[1] > 0.99) { out.push(c); continue; }
      const t1 = Math.min(TAU, 0.45 * l1), t2 = Math.min(TAU, 0.45 * l2);
      const A0 = [c[0] - u1[0] * t1, c[1], c[2] - u1[1] * t1], B0 = [c[0] + u2[0] * t2, c[1], c[2] + u2[1] * t2];
      for (let k = 0; k <= 8; k++) { const s = k / 8, q = 1 - s; out.push([q * q * A0[0] + 2 * q * s * c[0] + s * s * B0[0], c[1], q * q * A0[2] + 2 * q * s * c[2] + s * s * B0[2]]); }
    }
    out.push(P[P.length - 1]);
    return { ...w, pts: out.slice(1) };
  });
}
class KidJourney extends Journey {
  constructor(start, walks, faces, force = []) { super(start, roundWalks(start, walks), faces); this.force = force; this.planHeading(); } // force: [[t0, t1, heading]] windows where a root override fixes the body heading (sat on the bench, on the stool, in bed): the planner keeps the same heading there and turns toward it beforehand
  planHeading() {
    const DT = 0.02; const N = Math.ceil(184 / DT); const tab = new Float32Array(N + 1); const RATE = 55 * D2R; const ACC = 220 * D2R; const K = 3.5; /* v7: slow turns (v6 90 deg/s, 420 deg/s2) */
    const W = this.walks.filter((w) => w.len >= 0.45); const orig = W.map((w) => w.a);
    let h = this.faceAt(0); let om = 0; let wi = 0; let hold = 0; let holding = false;
    for (let i = 0; i <= N; i++) {
      const t = i * DT; let target;
      while (wi < W.length && t > W[wi].b) { wi++; holding = false; hold = 0; }
      const w = W[wi];
      const fw = this.force.find((f) => t >= f[0] && t < f[1]); if (fw) { h = fw[2]; om = 0; tab[i] = h; continue; }
      if (w && !w.started && t >= orig[wi]) holding = true;
      if (w && holding) { // waiting for the body to face the way of the walk
        const th = Journey.tangent(w, 0.0); target = th; hold += DT; const err0 = Math.abs(wrapA(th - h));
        if (err0 < 30 * D2R || hold > 0.9 || hold > 0.2 * (w.b - orig[wi]) || NOHOLD.includes(orig[wi])) { holding = false; w.started = true; w.a = t; }
      }
      if (w && w.started && t >= w.a && t <= w.b) { const st = super.at(t); target = st.walk ? Journey.tangent(st.walk.w, st.walk.s) : h; }
      else if (!(w && holding)) {
        if (w && !w.started && orig[wi] - t < 1.4 && !NOHOLD.includes(orig[wi])) target = Journey.tangent(w, 0.0); // a walk is coming up: turn toward it first
        else { const fn = this.force.find((f) => f[0] > t && f[0] - t < 1.6); target = fn ? fn[2] : this.faceAt(t + 0.15); }
      }
      const RT = t >= 158 && t < 164 ? 85 * D2R : RATE; /* v8: the happy turn toward the camera with the gift (morning 158-164 s) is a little quicker */ const err = wrapA(target - h); const want = Math.max(-RT, Math.min(RT, K * err));
      om += Math.max(-ACC * DT, Math.min(ACC * DT, want - om)); h += om * DT; tab[i] = h;
    }
    this._hTab = tab; this._hDT = DT;
  }
  at(t) {
    const s = super.at(t); const x = Math.max(0, Math.min(this._hTab.length - 1.001, t / this._hDT)); const i = Math.floor(x);
    s.heading = wrapA(this._hTab[i] + (this._hTab[i + 1] - this._hTab[i]) * (x - i)); return s;
  }
}

export const JOURNEYS = {
  posy: new KidJourney([-0.9, 0, -0.9], [
    L(0.0, 7.5, [-0.2, 0, -0.5], [0.7, 0, -0.4], [1.5, 0, -0.5], [1.5, 0, -1.2]),            // R1 (v6): from the doorway straight across the room south of Santa's lane, one calm waddle (about 0.58 m/s, 3 steps/s), to the south of the stool
    L(50.6, 53.0, [1.75, 0, -1.05], [2.0, 0, -1.3], ROW.posy),                                            // down from the stool, to the row
    L(73.0, 74.4, POSY_FWD),                                                              // shy step forward
    L(78.0, 80.6, [2.05, 0, -1.2], [1.4, 0, -1.1]),                                                            // to Santa's mitten
    L(84.3, 85.7, [1.02, 0, -1.15]),                                                             // to his knee
    ...bedWalk.posy,                                                                                // v4: to her OWN cot
    ...mornWalk.posy,                                                                               // morning: out of her room, along the corridor, to the teddy
    ...EX_P1, EX_P2,
  ], [[0, 30], [7.0, -107, 1.2], [53.2, 0, 0.6], [74.5, 0, 0.5], [78.0, -75, 0.6], [80.7, -90, 0.5], [85.8, -135, 0.5], [MORN.posy.arrive + 0.1, 175, 0.35], [MORN.posy.arrive + 0.25, 23, 1.0], [EX_P1[0].b + 0.1, 0, 0.5]], [[8.9, 50.2, -1.88], [TA.posy + 1.4, TM.posy, outHeading('posy')]]),
  johnny: new KidJourney([-1.0, 0, 2.62], [
    L(14.9, 17.6, [-1.7, 0, 2.5], D0),                                                          // R2: bench -> in front of the door
    L(17.75, 19.2, D1, D2),                                                                     // pulls the door open walking backwards on an arc
    L(19.5, 23.6, [-1.85, 0, 2.9], [-1.85, 0, 3.6], [-1.75, 0, 4.05]),                          // out to the porch
    L(33.1, 36.9, [-1.85, 0, 3.6], [-1.85, 0, 2.9], [-2.05, 0, 2.2]),                           // back in, stamps boots (pushes the door shut)
    L(38.4, 47.6, [-1.4, 0, 2.3], [-0.6, 0, 1.4], [0.4, 0, 1.05], [1.5, 0, 0.55], [2.0, 0, -0.5]),                             // R3: creeps with his pretend pack
    L(47.8, 53.2, [2.3, 0, -1.2], [2.95, 0, -1.4], [3.35, 0, -1.5], ROW.johnny),                                 // R6: to the row
    L(58.0, 63.0, [3.3, 0, -1.45], [2.8, 0, -1.25], [2.0, 0, -0.7]),                           // R7: skate loop out (push-steps)
    L(63.6, 69.4, [2.0, 0, -0.45], [2.85, 0, -1.25], [3.35, 0, -1.4], ROW.johnny),                               // ... and back
    L(74.6, 77.6, [3.3, 0, -1.45], [2.8, 0, -1.15], [2.3, 0, -1.1]),                                            // to Posy's side, pats her shoulder
    ...bedWalk.johnny,                                                                              // v4: to his OWN bedroom
    ...mornWalk.johnny,                                                                             // morning: out of his room, to the skates on the mantel
    EX_J, EX_JW2, EX_JW3,                                                                          // v7 R11: to the front door at 0.55 m/s, pulls it open, out to the porch
  ], [[0, 180], [14.9, 0, 0.4], [18.2, 0, 0.3], [23.6, 0, 0.5], [33.0, 180, 0.4], [36.5, 0, 0.4], [53.4, 0, 0.5], [63.1, -100, 0.5], [69.5, 0, 0.5], [77.6, -70, 0.5], [MORN.johnny.arrive + 0.1, -160, 0.4], [MORN.johnny.arrive + 0.25, 17, 1.0], [EX_JD + 0.1, 0, 0.3], [EX_JW3.b + 0.1, 0, 0.5]], [[0, 14.4, PI], [TA.johnny + 1.4, TM.johnny, outHeading('johnny')]]),
  nelly: new KidJourney([-3.0, 0, 1.5], [
    L(5.6, 12.4, [-2.65, 0, 1.55], [-2.65, 0, 2.4], [-2.2, 0, 2.4], [-1.55, 0, 2.2], [-0.5, 0, 1.95], [-0.15, 0, 2.62]), // carrot to the hall bench
    L(18.0, 25.4, [-0.5, 0, 1.95], [-1.55, 0, 2.2], [-2.2, 0, 2.4], [-2.65, 0, 2.4], [-2.65, 0, 1.55], [-3.0, 0, 1.5]),
    L(28.6, 43.4, [-2.65, 0, 1.55], [-2.65, 0, 2.4], [-2.2, 0, 2.4], [-1.55, 0, 2.25], [-1.3, 0, 1.9], [-0.35, 0, -0.2], [1.6, 0, -0.6], [2.4, 0, -1.95]), // R4
    L(46.8, 49.0, ROW.nelly),
    L(56.2, 57.2, HEARTH_SEAT),                                             // to the hearth edge, sits
    ...bedWalk.nelly,                                                                               // v4: to her OWN bedroom (carrying Snowdrop)
    ...mornWalk.nelly,                                                                              // morning: out of her room, to the book
    ...EX_N1, EX_N2,
  ], [[0, -32], [7.0, 0, 0.5], [12.4, 180, 0.5], [19.4, 0, 0.5], [25.0, 0, 0.5], [29.8, 0, 0.5], [43.4, 0, 0.5], [51.3, 0, 0.5], [57.2, 0, 0.5], [MORN.nelly.arrive + 0.1, 195, 0.5], [MORN.nelly.arrive + 0.4, 26, 1.0], [EX_N2.b + 0.1, 0, 0.5]], [[57.2, NL, 0], [TA.nelly + 1.4, TM.nelly, outHeading('nelly')]]),
  susy: new KidJourney([BED_SEAT[0], 0, BED_SEAT[2]], [
    L(22.6, 27.4, [-3.05, 0, -0.9], [-3.0, 0, -0.35], [-3.5, 0, 0.1], [-3.98, 0, 0.05]),       // to the west window
    L(33.0, 38.4, [-3.05, 0, -0.4], [-2.7, 0, -1.3], [-2.45, 0, -1.6]),                         // to the bedroom doorway
    L(41.0, 48.0, [-1.2, 0, -0.95], [0.25, 0, -0.62]),                                          // R5: follows Johnny's creep
    L(48.6, 54.8, [1.5, 0, -0.35], [2.5, 0, -0.8], ROW.susy),
    ...bedWalk.susy,                                                                                // v4: to her bed (her own room, unchanged)
    ...mornWalk.susy,                                                                               // morning: out of her room, to the dolly
    ...EX_S1, EX_S2,
  ], [[0, 90], [22.4, 0, 0.5], [27.4, 90, 0.5], [33.0, 0, 0.5], [38.4, 90, 0.5], [48.0, 90, 0.6], [55.0, 0, 0.5], [MORN.susy.arrive + 0.1, 190, 0.35], [MORN.susy.arrive + 2.0, -20, 1.0], [EX_S2.b + 0.1, 0, 0.5]], [[0, 22.6, PI / 2], [TA.susy + 1.4, TM.susy, outHeading('susy')]]),
  pepper: new Journey([-0.3, 0, -2.5], [
    L(10.2, 14.6, [-0.5, 0, -1.85], [-0.4, 0, -1.2], [0.62, 0, -0.92]),                         // R12: basket -> Santa's boot
    L(17.6, 25.4, [-0.3, 0, -0.35], [-0.7, 0, 1.0], [-1.1, 0, 1.8], [-1.95, 0, 2.45], [-1.85, 0, 3.0], [-2.3, 0, 3.85]), // trots after Johnny
    L(31.6, 36.0, [-1.95, 0, 3.3], [-1.9, 0, 2.5], [-1.1, 0, 1.9], [-0.2, 0, 2.1]),                            // back in ahead of him, shakes snow
    L(37.4, 39.4, [0.7, 0, 2.3]),
    L(43.4, 52.0, [-0.5, 0, 1.0], [-0.45, 0, -1.0], [-0.3, 0, -2.1], [-0.3, 0, -2.45]),         // to the basket
    L(159.8, 166.7, [-0.5, 0, -1.5], [-0.45, 0, 0.5], [-0.3, 0, 1.5], [-0.2, 0, 2.25]),
    { ...LS(+(EXIT_CUT2 + 1.6).toFixed(2), [-1.5, 0, 2.4], [[-1.85, 0, 3.0], [-1.25, 0, 3.3], [-1.05, 0, 3.7], PORCH.pepper], 0.55), jump: [-1.5, 0, 2.4] },   /* out around the east end of the line-up, not through the children (hidden re-mark at the porch cut) */
  ], [[0, 0], [10.2, 180, 0.5], [14.6, 180, 0.5], [16.0, 90, 0.8], [25.4, 0, 0.6], [36.0, 90, 0.5], [39.4, 0, 0.6], [52.0, 0, 0.5], [166.8, 0, 0.5], [EXIT_CUT2 + 1.5, 0, 0.05], [EXIT_CUT2 + 8.0, 0, 0.5]]),
  snowdrop: new Journey([-3.95, 0.3, 2.05], [
    L(29.9, 30.5, [-3.95, 0, 1.62]),                                                            // hops off the chair
    L(31.0, 44.6, [-3.1, 0, 1.15], [-2.65, 0, 1.6], [-2.65, 0, 2.4], [-2.2, 0, 2.4], [-1.3, 0, 1.9], [-0.35, 0, -0.15], [1.6, 0, -0.55], [2.05, 0, -1.2], [2.0, 0, -1.9], [1.8, 0.12, -2.18]),
    L(71.6, 73.4, [2.77, 0.12, -2.18]),                                                         // to Nelly's feet, then up on her lap
    L(TA.nelly, TA.nelly + 0.05, SNOW_BED),                                                     // v4: jumps from her arms to the foot of Nelly's bed (carried / asleep there: overridden)
    SNOW_TROT,                                                                                  // morning: down from the bed, out of the room behind Nelly, to the hearth rug
  ], [[0, 90], [29.9, 0, 0.3], [44.6, 0, 0.6], [73.4, 0, 0.5], [TA.nelly + 0.1, 135, 0.2]]),
};
JOURNEYS.snowdrop.walks[0].jump = undefined;

// ------------------------------------------------------------------ obstacles for the clearance self-test (2D footprints on the floor)
// kind: 'box' {c:[x,z], h:[hx,hz], yaw}, 'circle' {c, r}; low obstacles (under about 0.5 m) need less room than tall ones
export const OBSTACLES = [
  { name: 'armchair', kind: 'box', c: [CHAIR[0], CHAIR[2]], h: [0.49, 0.46], yaw: CHAIR_YAW, tall: true },
  { name: 'stool', kind: 'box', c: [STOOL[0], STOOL[2]], h: [0.18, 0.14], yaw: 0, tall: false },
  { name: 'nest', kind: 'box', c: [1.0, 0.7], h: [0.9, 0.4], yaw: 0, tall: false },
  { name: 'tree', kind: 'circle', c: [3.55, -0.3], r: 0.78, tall: true, need: 0.3 },
  { name: 'hearth block', kind: 'box', c: [2.3, -2.72], h: [0.85, 0.28], yaw: 0, tall: true },
  { name: 'hearthstone', kind: 'box', c: [2.3, -2.54], h: [0.9, 0.46], yaw: 0, tall: false },
  { name: 'kitchen table', kind: 'circle', c: [-3.35, 2.05], r: 0.3, tall: true },
  { name: 'kitchen chair 2', kind: 'box', c: [-3.95, 2.05], h: [0.2, 0.2], yaw: 0, tall: false },
  { name: 'kitchen chair 1', kind: 'box', c: [-3.35, 1.45], h: [0.2, 0.2], yaw: 0, tall: false },
  { name: 'cupboard', kind: 'box', c: [-2.15, 1.3], h: [0.225, 0.5], yaw: 0, tall: true },
  { name: 'basket', kind: 'circle', c: [-0.3, -2.5], r: 0.32, tall: false },
  { name: 'hall bench', kind: 'box', c: [-0.7, 2.96], h: [0.45, 0.16], yaw: 0, tall: false },
  { name: 'bed', kind: 'box', c: [-3.9, -1.4], h: [0.4, 0.95], yaw: 0, tall: false },
  { name: 'stove', kind: 'box', c: [-4.05, 0.875], h: [0.25, 0.225], yaw: 0, tall: true },
  { name: 'dresser', kind: 'box', c: [-4.175, 2.8], h: [0.225, 0.35], yaw: 0, tall: true },
];
// walls as segments [x0,z0,x1,z1] with doorways left out; centre of a child must stay 0.25 m off these
export const WALLS = [
  [-2.45, -3.0, -2.45, -2.03], [-2.45, -1.18, -2.45, 1.97], [-2.45, 2.82, -2.45, 3.02], // west partition, bedroom door z -2.03..-1.18, kitchen arch z 1.97..2.82
  [-5.48, 0.55, -2.45, 0.55],                                                             // Susy's room (v5: grew west to x -5.48, z -3.02..0.55) / kitchen partition
  [-2.325, 3.02, -4.4, 3.02], [-1.375, 3.02, 8.4, 3.02],                                   // front wall (door x -2.325..-1.375)
  [-5.48, -3.02, -2.5, -3.02], [-1.5, -3.0, 8.4, -3.0],            // back wall with the entry door of the new wing (x -2.36..-1.50)
  [4.3, -3.0, 4.3, -1.2], [8.4, -3.0, 8.4, 3.07], [-5.48, -3.02, -5.48, 0.55], [-4.4, 0.6, -4.4, 3.02],               // back, east, west walls
];
// permitted contacts: [who, obstacle, t0, t1, why]: closer than the normal clearance on purpose (to the minimum in the last column)
export const CONTACTS = [
  ['posy', 'stool', 7.0, 53.5, 'climbs the stool and stands on it', -9], ['posy', 'armchair', 7.0, 53.5, 'on the stool beside Santa\'s arm', 0.2],
  ['posy', 'armchair', 77.5, 91.0, 'takes the mitten, hugs his knee', 0.15], ['posy', 'armchair', 6.4, 8, 'arrives at the stool', 0.3],
  ['posy', 'nest', 89.5, 163.0, 'sits and sleeps in the nest', -9], ['johnny', 'hall bench', 0, 15.5, 'sits on the bench', -9], ['johnny', 'hall bench', 91.0, 155.0, 'on guard on the bench', -9],
  ['nelly', 'hearthstone', 40, 93, 'stands/sits on the hearth edge', -9], ['nelly', 'hearth block', 56.5, 84.6, 'sits at the hearth', 0.3], ['nelly', 'hearthstone', 38, 41, 'passes the hearth edge to the row', 0.12], ['nelly', 'kitchen chair 1', 24.0, 31, 'sits on her chair', -9], ['nelly', 'kitchen chair 1', 0, 8, 'sets the plate beside her chair', 0.1],
  ['nelly', 'hall bench', 11.5, 21, 'leaves the carrot', 0.1], ['nelly', 'kitchen table', 0, 8, 'sets cookies on the table', 0.2], ['nelly', 'kitchen table', 24, 31, 'sits at the table', 0.1], ['nelly', 'kitchen table', 92.5, 180, 'asleep by the kitchen', 0.15],
  ['susy', 'bed', 0, 25, 'sits on the bed edge', -9], ['susy', 'bed', 88, 156, 'lies in the bed', -9], ['susy', 'bed', 20, 36, 'steps away from the bed', 0.2], ['susy', 'bed', 154, 157.2, 'gets out of bed', 0.15],
  ['johnny', 'cupboard', 33.5, 37.7, 'stamps in the hall corner', 0.35], ['pepper', 'basket', 0, 12, 'in the basket', -9], ['pepper', 'basket', 45, 180, 'back in the basket', -9],
  ['pepper', 'armchair', 12.5, 16, 'sniffs Santa\'s boot', 0.15], ['snowdrop', 'kitchen chair 2', 0, 32, 'on the chair', -9], ['snowdrop', 'hearthstone', 40, 180, 'by the hearth / on Nelly\'s lap', -9],
  ['snowdrop', 'hearth block', 40, 180, 'by the hearth', 0.1], ['snowdrop', 'kitchen table', 29, 34, 'hops down', 0.2], ['snowdrop', 'kitchen chair 1', 29, 36, 'passes Nelly\'s chair', -9],
];
export const WALKER_GAP = 0.6; export const ROW_GAP = 0.4; export const MOVING_STILL_GAP = 0.45; export const PET_PERSON_GAP = 0.38;

const dist2 = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
function boxDist(o, p) { const c = cos(o.yaw || 0), s = sin(o.yaw || 0); const dx = p[0] - o.c[0], dz = p[1] - o.c[1]; const lx = dx * c - dz * s, lz = dx * s + dz * c; const qx = abs(lx) - o.h[0], qz = abs(lz) - o.h[1]; return hypot(max(qx, 0), max(qz, 0)) + min(max(qx, qz), 0); }
const zoneOf = (x, z) => (x > -2.45 ? 'hall' : z > 0.6 ? 'kitchen' : 'bedroom');
const obstacleDist = (o, p) => (o.kind === 'circle' ? hypot(p[0] - o.c[0], p[1] - o.c[1]) - o.r : boxDist(o, p));
function segDist(p, a, b) { const abx = b[0] - a[0], abz = b[1] - a[1]; const l2 = abx * abx + abz * abz; const u = l2 ? clamp(((p[0] - a[0]) * abx + (p[1] - a[1]) * abz) / l2) : 0; return hypot(p[0] - (a[0] + abx * u), p[1] - (a[1] + abz * u)); }
const contactMin = (who, ob, t) => { for (const [w, o, t0, t1, , m] of CONTACTS) if (w === who && o === ob && t >= t0 && t <= t1) return m; return null; };

/** position of a child/pet at t for the self-test (root overrides that replace the journey are listed here) */
function rootAt(who, t) {
  const J = JOURNEYS[who]; const p = J.at(t).p;
  if (who === 'posy' && t >= 7.5 && t < 50.55) { const u = ramp(t, 7.7, 9.2); const d = ramp(t, 49.3, 50.5); return [lerp(1.5, STOOL[0], 1), lerp(-1.23, STOOL[2] + 0.0, u * (1 - d))]; }
  if (who === 'johnny' && t < 14.9) return [BENCH[0], BENCH[2]];
  if (who === 'nelly' && t >= 25.8 && t < 29.2) return [-3.35, 1.45];
  if (who === 'nelly' && t >= 57.2 && t < NL) return [HEARTH_SEAT[0], HEARTH_SEAT[2]];
  if (who === 'susy' && t < 22.6) return [BED_SEAT[0], BED_SEAT[2]];
  if (who === 'snowdrop' && t < 29.9) return [-3.95, 2.05];
  return [p.x, p.z];
}
export function routeStates(t) { const o = {}; for (const n of Object.keys(JOURNEYS)) { const s = JOURNEYS[n].at(t); const p = rootAt(n, t); o[n] = { p, moving: !!s.walk && s.walk.w.len > 0.1, v: 0 }; } return o; }

/** pure-JS clearance test: samples every 0.05 s; returns {violations, speeds, minima}. */
export function selfTest({ step = 0.05, from = 0, to = 179.6 } = {}) {
  const kids = ['posy', 'susy', 'nelly', 'johnny']; const pets = ['pepper', 'snowdrop']; const all = [...kids, ...pets];
  const viol = []; const seen = new Map(); const prev = {}; const speedMax = {}; const gapMin = {};
  const note = (key, t, text, depth) => { const k = seen.get(key); if (k && t - k.end <= step * 2.5) { k.end = t; k.n++; if (depth > k.depth) { k.depth = depth; k.text = text; } } else { const e = { key, start: t, end: t, n: 1, depth, text }; seen.set(key, e); viol.push(e); } };
  for (let t = from; t <= to + 1e-9; t += step) {
    const st = routeStates(t);
    for (const n of all) {
      const p = st[n].p; const isPet = pets.includes(n);
      if (prev[n]) { const v = dist2(p, prev[n]) / step; if (v < 6 && (!speedMax[n] || v > speedMax[n][0])) speedMax[n] = [v, t]; }
      for (const o of OBSTACLES) {
        if (zoneOf(o.c[0], o.c[1]) !== zoneOf(p[0], p[1]) && !(abs(p[0] + 2.45) < 0.5 && ((p[1] > -2.1 && p[1] < -1.1) || (p[1] > 2.15 && p[1] < 2.9)))) continue; const d = obstacleDist(o, p); const need0 = o.need ?? (isPet ? (o.tall ? 0.25 : 0.12) : (o.tall ? 0.4 : 0.25)); const cm = contactMin(n, o.name, t); const need = cm == null ? need0 : cm;
        if (d < need) note(`${n}|${o.name}`, t, `${n} ${d.toFixed(2)} m from ${o.name} at (${p[0].toFixed(2)},${p[1].toFixed(2)}), needs ${need.toFixed(2)}`, need - d);
      }
      if (!isPet) for (const w of WALLS) { const d = segDist(p, [w[0], w[1]], [w[2], w[3]]); if (d < 0.17 && !(n === 'johnny' && (t < 15 || (t > 92 && t < 155)))) note(`${n}|wall`, t, `${n} ${d.toFixed(2)} m from wall (${w.join(',')}) at (${p[0].toFixed(2)},${p[1].toFixed(2)})`, 0.2 - d); }
      prev[n] = p;
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j]; const d = dist2(st[a].p, st[b].p); const pet = pets.includes(a) || pets.includes(b);
      const mv = st[a].moving && st[b].moving; const key = `${a}-${b}`; if (!(key in gapMin) || d < gapMin[key][0]) gapMin[key] = [d, t];
      const near = (a === 'nelly' && b === 'snowdrop' && ((t > 72.5 && t < 160) || t > 154)) || (a === 'snowdrop' && b === 'nelly');
      if (near && t > 72.6) continue; // lap / carry / feet: Snowdrop is held or lies at Nelly's feet
      const need = pet ? (pets.includes(a) && pets.includes(b) ? 0.24 : (st[a].moving || st[b].moving) ? PET_PERSON_GAP : 0.28) : mv ? WALKER_GAP : MOVING_STILL_GAP;
      const contact = (a === 'posy' && b === 'johnny' && t > 76.5 && t < 79) || (a === 'posy' && (t > 8 && t < 50.5)); // pats her shoulder; she stands on the stool beside Santa
      if (contact) continue;
      if (d < need - 0.0001) note(`${a}-${b}`, t, `${a}/${b} ${d.toFixed(2)} m apart (${mv ? 'both moving' : 'one still'}), need ${need.toFixed(2)}`, need - d);
    }
  }
  return { violations: viol.sort((a, b) => a.start - b.start), speedMax, gapMin };
}

// ------------------------------------------------------------------ hand keys
let CTX = null; // the stage, set by poseChildren (hand keys that touch Santa or props read it)
const santa = () => CTX.actors.santa;
const hands = (keys) => (A, t, relaxed) => {
  const at = (spec) => (spec == null ? relaxed : typeof spec === 'function' ? (spec(A, t, relaxed) || relaxed) : A.local(spec[0] * A.height / A.holder.scale.x * A.k, spec[1] * A.height / A.holder.scale.x * A.k, spec[2] * A.height / A.holder.scale.x * A.k));
  let cur = null; let prev = null;
  for (const [k, spec, dur = 0.6] of keys) { if (t < k) break; prev = cur; cur = [spec, k, dur]; }
  if (!cur) return relaxed.clone();
  const to = at(cur[0]).clone(); const w = ramp(t, cur[1], cur[1] + cur[2]);
  if (w >= 1) return to;
  const a0 = at(prev ? prev[0] : null).clone(); const lift = sin(PI * w) * min(0.05, a0.distanceTo(to) * 0.2);
  const out = a0.lerp(to, w); out.y += lift; return out.addScaledVector(A.dir(0, 0, 1), lift * 0.4);
};
/** a point in front of the body given as fractions of height (adult proportions), pushed outside belly and head */
const frac = (x, y, z) => (A) => {
  const h = A.height; const hipF = A.hipY / h; const shF = A.shoulderY / h; const armK = A.arm / h / 0.33;
  const yy = hipF + (y - 0.52) * (shF - hipF) / 0.29;
  let xx = x * max(armK, A.shoulderX / h / 0.11); let zz = z * max(0.8, armK);
  if (yy > shF + 0.03 && abs(xx) < A.headHalf / h + 0.04) { const s = x >= 0 ? 1 : -1; if (abs(x) > 0.15) xx = s * (A.headHalf / h + 0.05); else zz = max(zz, A.headHalf / h + 0.03); }
  else if (abs(xx) < A.belly / h) zz = max(zz, A.belly / h + 0.015);
  return A.local(xx * h, yy * h, zz * h);
};
const sideOf = (A, p) => (p.clone().sub(A.holder.position).dot(A.dir(1, 0, 0)) >= 0 ? 1 : -1); // +1: the point is on the character's left
/** the hand on the side of the target takes it; the other hand keeps its previous pose */
const only = (side, f) => (A, t, relaxed) => { const p = f(A, t); return p && sideOf(A, p) === side ? p : null; };
const dlv = (A, x, y, z) => A.local(x, y, z).sub(A.local(0, 0, 0)); // a real offset in the body frame (A.dir normalises)
/** v4 whisper: a hand cupped beside her mouth (toward the listener), and the giggle: the hand pressed to the mouth */
const CUPM = (m) => (A) => A.headPoint().add(dlv(A, m * A.headHalf * 0.95, -A.headHalf * 0.5, A.headHalf * 1.0));
const GIGM = (m) => (A) => A.headPoint().add(dlv(A, m * A.headHalf * 0.35, -A.headHalf * 0.55, A.headHalf * 1.05));
export const WHISPER_A = 8.6; export const WHISPER_B = 31.0;
/** 0..1 how far she leans in to his ear (Santa's ear lean may follow this); bursts of whispering with pauses in between */
export const whisperLean = (t) => pulse(t, 8.8, 30.6, 0.7) * (0.75 + 0.25 * (0.5 + 0.5 * sin(t * 1.9)));
const WHISPER_BURSTS = [10.2, 12.6, 16.2, 19.4, 22.2, 25.6, 28.6];
export const tipToe = (t) => min(1, bumps(t, WHISPER_BURSTS, 1.5) * pulse(t, 9.6, 30.6, 0.4));
const SHH = (s) => frac(s * 0.035, 0.805, 0.15); const CUP = (s) => frac(s * 0.075, 0.78, 0.13); const HEART = (s) => frac(s * 0.04, 0.66, 0.13);
const POINT = (s, up = 0.95, side = 0.22, fwd = 0.28) => frac(s * side, up, fwd); const SIGN_ASLEEP = (s) => frac(s * 0.05, 0.72, 0.2); const ARMS_UP = (s) => frac(s * 0.12, 1.0, 0.1);
const PACK = (s) => frac(s * 0.08, 0.7, 0.16); const SMALL = (s) => frac(s * 0.035, 0.6, 0.2); const BIG = (s) => frac(s * 0.3, 0.68, 0.14); const HUG = (s) => frac(s * 0.09, 0.62, 0.15);
const GIFT_UP = (s, x = 0.07) => frac(s * x, 0.88, 0.16); const CRADLE = (s) => frac(s * 0.07, 0.58, 0.17); const SHRUG = (s) => frac(s * 0.2, 0.55, 0.12); const FOLDED = (s) => frac(s * 0.05, 0.6, 0.14);
const SHOULDER_ROCK = (s) => frac(s * 0.05, 0.74, 0.12); const WAVEH = (s, y = 0.9) => (A, t) => frac(s * (0.17 + 0.05 * sin(t * 6)), y + 0.02 * sin(t * 3), 0.1)(A);
const onSanta = (dx, dy, dz) => () => santa().local(dx, dy, dz);
const santaHand = () => santa().pos('LeftHand'); const santaKnee = () => santa().pos('LeftLeg');
/** a hand on Santa's knee from the child's side */
const KNEE = (s) => (A) => { const k = santaKnee(); const toward = A.holder.position.clone().sub(k).setY(0).normalize(); const lat = A.dir(1, 0, 0).multiplyScalar(s * 0.045); return k.clone().addScaledVector(toward, 0.09).add(lat).add(V(0, 0.04, 0)); };
const MITTEN = (s) => (A) => { const h = santaHand(); const lat = A.dir(1, 0, 0).multiplyScalar(s * 0.035); return h.clone().add(lat).add(V(0, 0.02, 0)); };
/** where Johnny pats Posy: her shoulder, a little toward him and down (never at her head) */
const patSpot = (A, bone) => { const P = CTX.actors.posy; const sh = P.pos(bone); const to = A.holder.position.clone().sub(P.holder.position).setY(0).normalize(); return sh.add(to.multiplyScalar(0.16)).add(V(0, -0.02, 0)); };
const chairPt = (lx, ly, lz) => V(CHAIR[0] + lx * cos(CHAIR_YAW) + lz * sin(CHAIR_YAW), ly, CHAIR[2] - lx * sin(CHAIR_YAW) + lz * cos(CHAIR_YAW));
const ARMREST = () => chairPt(0.43, 0.64, 0.04);
const KNOB = () => (A, t) => knobAt(t);

// a palm table: [[t, normal in the character frame (m = +1 left), dur]] blended; null = the default palm (inward, a little down and forward)
const palmTable = (keys) => (t, m) => {
  const D = V(-m, -0.35, 0.3); let cur = D.clone(); let prev = D.clone();
  for (const [k, v, dur = 0.5] of keys) { if (t < k) break; prev = cur; cur = v ? V(v[0] * (v[0] ? -m : 1) * -1, v[1], v[2]) : D.clone(); cur.x = v ? (v[0] === 'in' ? -m : v[0]) : cur.x; }
  return cur;
};
const PALM_FWD = V(0, 0.15, 1); const PALM_UP = V(0, 1, 0.25); const PALM_DOWN = V(0, -1, 0.2); const PALM_FACE = (m) => V(-m * 0.3, 0.2, -1); const PALM_IN = (m) => V(-m, 0, 0.1);
/** one blended palm direction per hand: keys [[t, 'fwd'|'up'|'down'|'face'|'in'|null, dur]] */
const palmKeys = (keys) => (t, side, m) => {
  const pick = (k) => (k === 'fwd' ? PALM_FWD : k === 'up' ? PALM_UP : k === 'down' ? PALM_DOWN : k === 'face' ? PALM_FACE(m) : k === 'in' ? PALM_IN(m) : V(-m, -0.35, 0.3));
  let cur = null; let prev = null; for (const [k, v, dur = 0.5] of keys) { if (t < k) break; prev = cur; cur = [v, k, Math.max(0.8, dur * 1.8)]; }   // a palm turn takes at least 0.8 s (no snaps)
  if (!cur) return pick(null);
  const to = pick(cur[0]); const w = ramp(t, cur[1], cur[1] + cur[2]); if (w >= 1) return to;
  return dirSlerp(pick(prev ? prev[0] : null), to, w);
};
void palmTable;
/** turn direction a into direction b by the fraction w about one steady axis (a plain lerp of opposite palm directions passes through zero and flips the hand) */
function dirSlerp(a, b, w) {
  const A0 = a.clone().normalize(); const B0 = b.clone().normalize(); const c = A0.dot(B0);
  let axis = A0.clone().cross(B0); if (axis.length() < 1e-3) { axis = V(0, 1, 0).cross(A0); if (axis.length() < 1e-3) axis = V(1, 0, 0); }
  axis.normalize(); const ang = Math.acos(clamp(c, -1, 1)); return A0.applyAxisAngle(axis, ang * w);
}

// v4 morning: when each child reaches their gift at the hearth, and when they pick it up (the props glue the gift to the hands at these times)
const PD = MORN.susy.arrive - 154.6; /* v7 shift of the morning pet scenes with the later arrivals */ const PA = MORN.posy.arrive; const JA = MORN.johnny.arrive; const SA = MORN.susy.arrive; const NA = MORN.nelly.arrive;
export const PICK_T = { teddy: PA + 1.6, skates: JA + 2.2, dolly: SA + 2.0, book: NA + 1.9 };
export const BOOK_OPEN = [NA + 4.0, NA + 5.2];
export const GIFT_AT = { teddy: [1.72, 0.12, -2.2], skates: [2.95, 1.12, -2.27], dolly: [1.97, 0.17, -2.2], book: [2.33, 0.13, -2.2] };
const CHEEK = (s) => frac(s * 0.17, 0.93, 0.07);                // both hands flat on the cheeks (gasp)
const MOUTHH = (s) => frac(s * 0.035, 0.82, 0.14);               // a hand to the mouth (quiet delight)
const WHOOP = (s) => frac(s * 0.3, 0.98, 0.04);                  // arms flung up and out
const FIST = (s) => frac(s * 0.1, 1.04, 0.08);                   // fist pump
const HOLDF = (s) => frac(s * 0.1, 0.74, 0.22);                  // holds something in front of the chest
const DOLLCHEEK = (s) => frac(s * 0.075, 0.8, 0.13);             // the dolly pressed to the cheek
/** a hand reaches down to a gift on the hearth (the leaning body brings it within reach) */
const REACH = (g, s) => () => V(GIFT_AT[g][0] + s * 0.06, GIFT_AT[g][1] + 0.07, GIFT_AT[g][2] + 0.1);
// Posy: stands on the stool beside Santa (own sidestep climb), whispers, mimes, takes his mitten, hugs his knee, goes to her own cot, wakes to a teddy
const POSY_L = hands([
  [0, null, 0.1], [8.5, ARMREST, 0.4], [9.6, onSanta(0.34, 1.12, 0.0), 0.5],
  [24.2, onSanta(0.0, 0.86, 0.34), 0.35], [25.0, onSanta(0.34, 1.12, 0.0), 0.4],
  [28.2, HEART(1), 0.4], [29.0, onSanta(0.34, 1.12, 0.0), 0.5], [31.0, SHH(1), 0.5], [32.6, null, 0.6],
  [34.4, POINT(1, 0.98, 0.1, 0.3), 0.4], [35.8, ARMS_UP(1), 0.4], [37.6, SIGN_ASLEEP(1), 0.5], [39.2, null, 0.6],
  [43.2, PACK(1), 0.5], [45.6, null, 0.5], [46.6, POINT(1, 0.95, 0.2, 0.3), 0.5], [47.8, null, 0.6], [49.0, ARMREST, 0.3], [50.3, null, 0.4],
  [52.4, HEART(1), 0.4], [54.4, SMALL(1), 0.4], [56.0, null, 0.6], [59.2, POINT(1, 0.8, 0.28, 0.2), 0.4], [60.4, null, 0.7],
  [73.9, HEART(1), 0.4], [74.6, frac(0.07, 0.99, 0.02), 0.35], [75.8, null, 0.5], [76.8, SHRUG(1), 0.4], [78.0, null, 0.5],
  [80.8, MITTEN(1), 0.5], [84.2, MITTEN(1), 0.3], [85.7, KNEE(1), 0.4], [87.6, null, 0.7],
  [100.0, null, 0.5],
  [PA + 0.1, CHEEK(1), 0.25], [PA + 1.0, REACH('teddy', 1), 0.35], [PICK_T.teddy, REACH('teddy', 1), 0.1], [PICK_T.teddy + 0.5, HUG(1), 0.45], [PA + 4.0, GIFT_UP(1, 0.12), 0.5], [PA + 5.2, HUG(1), 0.5],
]);
const POSY_R = hands([
  [0, null, 0.1], [8.2, onSanta(-0.2, 1.12, 0.05), 0.4], [9.6, (A) => santa().local(0.0, santa().headPoint().y - santa().holder.position.y - 0.12, 0.0), 0.5],
  [10.0, CUPM(-1), 0.4], [13.0, CUPM(-1), 0.3], [13.4, frac(-0.12, 0.7, 0.2), 0.3], [14.6, CUPM(-1), 0.3], [15.2, SHH(-1), 0.35], [17.8, CUPM(-1), 0.4], [23.4, CUPM(-1), 0.3],
  [24.0, onSanta(0.0, 0.86, 0.34), 0.35], [25.0, CUPM(-1), 0.4], [28.2, CUPM(-1), 0.3], [28.8, GIGM(-1), 0.3], [30.8, CUPM(-1), 0.4], [31.4, null, 0.5], [32.0, frac(-0.1, 0.65, 0.2), 0.5],
  [34.4, null, 0.5], [35.8, ARMS_UP(-1), 0.4], [37.6, SIGN_ASLEEP(-1), 0.5], [39.2, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.5],
  [49.0, onSanta(-0.2, 1.0, 0.1), 0.3], [50.3, null, 0.4],
  [52.4, POINT(-1, 0.95, 0.2, 0.3), 0.4], [54.4, SMALL(-1), 0.4], [56.0, null, 0.6], [74.2, HEART(-1), 0.4], [75.8, null, 0.5], [76.8, SHRUG(-1), 0.4], [78.0, null, 0.5],
  [80.6, MITTEN(-1), 0.5], [84.2, MITTEN(-1), 0.3], [85.7, KNEE(-1), 0.4], [87.6, null, 0.7],
  [100.0, null, 0.5],
  [PA + 0.1, CHEEK(-1), 0.25], [PA + 1.0, REACH('teddy', -1), 0.35], [PICK_T.teddy, REACH('teddy', -1), 0.1], [PICK_T.teddy + 0.5, HUG(-1), 0.45], [PA + 4.0, GIFT_UP(-1, 0.12), 0.5], [PA + 5.2, HUG(-1), 0.5], [172.4, WAVEH(-1, 0.95), 0.5],
]);
const POSY_PALM = { Left: palmKeys([[8.5, 'down', 0.4], [9.6, 'down', 0.5], [31.0, 'face', 0.5], [32.6, null], [35.8, 'fwd', 0.4], [37.6, 'face', 0.5], [39.2, null], [76.8, 'up', 0.4], [78.0, null], [80.8, 'in', 0.5], [85.7, 'in', 0.4], [87.6, null]]), Right: palmKeys([[8.2, 'down', 0.4], [10.4, 'face', 0.4], [13.6, 'face', 0.4], [18.0, null], [35.8, 'fwd', 0.4], [37.6, 'face', 0.5], [39.2, null], [76.8, 'up', 0.4], [78.0, null], [80.6, 'in', 0.5], [85.7, 'in', 0.4], [87.6, null], [172.4, 'fwd', 0.5]]) };

// Johnny: boots at the bench, door, porch with the carrot and the lantern, creeps, skates (pretend), pats Posy, guards the hall, runs
const JOHNNY_L = hands([
  [0, null, 0.1], [6.4, frac(0.1, 0.32, 0.22), 0.5], [9.6, frac(0.1, 0.28, 0.24), 0.5], [12.4, frac(0.08, 0.34, 0.2), 0.5], [14.3, null, 0.5],
  [17.4, only(1, KNOB()), 0.3], [18.9, null, 0.5], [19.7, frac(0.1, 0.5, 0.15), 0.5],                // lantern in the left hand while he walks out
  [31.6, null, 0.5], [32.3, WAVEH(1, 0.9), 0.4], [33.0, null, 0.5],
  [43.2, PACK(1), 0.5], [45.6, null, 0.6], [54.8, BIG(1), 0.4], [56.6, null, 0.6],
  [60.3, frac(0.14, 0.6, 0.18), 0.4], [62.0, frac(0.2, 0.55, 0.12), 0.4], [63.2, null, 0.6], [77.5, only(1, (A) => patSpot(A, 'LeftArm')), 0.3], [78.4, null, 0.5],
  [100.0, null, 0.5],
  [JA + 0.15, WHOOP(1), 0.25], [JA + 0.8, FIST(1), 0.2], [JA + 1.35, WHOOP(1), 0.25], [JA + 1.75, REACH('skates', 1), 0.4], [PICK_T.skates, REACH('skates', 1), 0.1], [PICK_T.skates + 0.5, HOLDF(1), 0.4], [160.7 + 1.4, frac(0.1, 0.85, 0.12), 0.3], [160.7 + 1.8, null, 0.4], [DOOR_T - 0.1, only(1, KNOB()), 0.3], [DOOR_T + 1.6, null, 0.5],
]);
const JOHNNY_R = hands([
  [0, null, 0.1], [6.2, frac(-0.1, 0.32, 0.22), 0.5], [9.8, frac(-0.1, 0.3, 0.24), 0.5], [12.6, frac(-0.08, 0.34, 0.2), 0.5], [14.2, frac(-0.12, 0.34, 0.12), 0.3], [14.85, (A) => CTX.carrotAt?.(A) || null, 0.3], [15.2, frac(-0.1, 0.55, 0.15), 0.4], // takes the carrot
  [17.4, only(-1, KNOB()), 0.3], [18.9, null, 0.5], [19.7, frac(-0.1, 0.55, 0.15), 0.5], [31.0, frac(-0.12, 0.45, 0.3), 0.5], [31.9, frac(-0.12, 0.55, 0.15), 0.5], [33.4, null, 0.6],
  [43.2, PACK(-1), 0.5], [45.6, null, 0.6], [54.8, BIG(-1), 0.4], [56.6, null, 0.6],
  [60.3, frac(-0.14, 0.6, 0.18), 0.4], [62.0, frac(-0.2, 0.55, 0.12), 0.4], [63.2, null, 0.6], [77.5, only(-1, (A) => patSpot(A, 'RightArm')), 0.3], [78.4, null, 0.5],
  [100.0, null, 0.5],
  [JA + 0.15, WHOOP(-1), 0.25], [JA + 0.8, FIST(-1), 0.2], [JA + 1.35, WHOOP(-1), 0.25], [JA + 1.75, REACH('skates', -1), 0.4], [PICK_T.skates, REACH('skates', -1), 0.1], [PICK_T.skates + 0.5, HOLDF(-1), 0.4], [160.7 + 1.4, frac(-0.1, 0.85, 0.12), 0.3], [160.7 + 1.8, null, 0.4], [DOOR_T - 0.1, only(-1, KNOB()), 0.3], [DOOR_T + 1.6, null, 0.5],
]);
const JOHNNY_PALM = { Left: palmKeys([[32.3, 'fwd', 0.4], [33.0, null], [54.8, 'up', 0.4], [56.6, null], [77.5, 'down', 0.3], [78.4, null]]), Right: palmKeys([[54.8, 'up', 0.4], [56.6, null], [77.5, 'down', 0.3], [78.4, null]]) };

// Susy: sock-doll on the bed, copying Rose at the window, doll asleep on her shoulder, follows Johnny, rocks the doll, hugs it, sleeps, runs, new dolly
const SUSY_L = hands([
  [0, frac(0.06, 0.5, 0.18), 0.1], [6.4, frac(0.07, 0.45, 0.2), 0.5], [10.0, frac(0.06, 0.48, 0.17), 0.5], [14.4, frac(0.08, 0.45, 0.2), 0.5], [20.0, frac(0.06, 0.5, 0.18), 0.5], [22.0, null, 0.4],
  [25.6, CRADLE(1), 0.5], [29.0, SHOULDER_ROCK(1), 0.6], [33.0, null, 0.5],
  [36.9, SHOULDER_ROCK(1), 0.5], [39.4, null, 0.6], [43.2, PACK(1), 0.5], [45.6, null, 0.6],
  [54.0, SMALL(1), 0.4], [56.0, null, 0.5], [63.2, CRADLE(1), 0.5], [65.4, null, 0.6], [70.8, HUG(1), 0.5], [73.4, null, 0.6], [91.0, null, 0.1],
  [100.0, null, 0.5],
  [SA + 0.1, CHEEK(1), 0.25], [SA + 1.6, REACH('dolly', 1), 0.35], [PICK_T.dolly, REACH('dolly', 1), 0.1], [PICK_T.dolly + 0.5, DOLLCHEEK(1), 0.4], [SA + 4.5, GIFT_UP(1, 0.1), 0.5], [165.4, CRADLE(1), 0.6], [171.0, WAVEH(1, 0.8), 0.4],
]);
const SUSY_R = hands([
  [0, frac(-0.06, 0.5, 0.18), 0.1], [6.2, frac(-0.07, 0.45, 0.2), 0.5], [10.2, frac(-0.06, 0.5, 0.17), 0.5], [14.6, frac(-0.08, 0.46, 0.2), 0.5], [20.0, frac(-0.06, 0.5, 0.18), 0.5], [22.0, null, 0.4],
  [25.6, CRADLE(-1), 0.5], [29.0, frac(-0.12, 0.7, 0.16), 0.6], [33.0, null, 0.5],
  [36.9, frac(-0.08, 0.5, 0.16), 0.5], [39.4, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.6],
  [54.0, SMALL(-1), 0.4], [56.0, null, 0.5], [63.2, CRADLE(-1), 0.5], [65.4, null, 0.6], [70.8, HUG(-1), 0.5], [73.4, null, 0.6], [91.0, null, 0.1],
  [100.0, null, 0.5],
  [SA + 0.1, CHEEK(-1), 0.25], [SA + 1.6, REACH('dolly', -1), 0.35], [PICK_T.dolly, REACH('dolly', -1), 0.1], [PICK_T.dolly + 0.5, DOLLCHEEK(-1), 0.4], [SA + 4.5, GIFT_UP(-1, 0.1), 0.5], [165.4, CRADLE(-1), 0.6],
]);
const SUSY_PALM = { Left: palmKeys([[171.0, 'fwd', 0.4]]), Right: palmKeys([]) };

// Nelly: cookies and milk, carries the carrot, folds her arms at him, reads to Snowdrop, peers up the flue, opens her old book, carries the cat to bed, wakes
const NELLY_L = hands([
  [0, null, 0.1], [6.2, frac(0.12, 0.45, 0.28), 0.5], [7.0, frac(0.1, 0.55, 0.2), 0.4],             // sets the plate, then takes the carrot
  [12.3, frac(0.12, 0.45, 0.3), 0.4], [13.2, null, 0.5], [14.4, FOLDED(1), 0.6], [17.9, null, 0.6],
  [26.0, frac(0.1, 0.45, 0.25), 0.5], [29.2, null, 0.5],
  [40.8, null, 0.3], [41.8, BIG(1), 0.4], [42.6, null, 0.5], [42.9, frac(0.04, 0.82, 0.2), 0.3], [43.4, null, 0.5],           // arms wide "broad", then wipes her glasses
  [44.6, null, 0.3], [66.7, frac(0.1, 0.5, 0.3), 0.5], [71.1, frac(0.1, 0.55, 0.18), 0.4], [73.2, null, 0.6], [73.4, CRADLE(1), 0.5],
  [84.0, CRADLE(1), 0.3], [TA.nelly - 1.0, CRADLE(1), 0.3], [100.0, null, 0.5],
  [NA + 0.2, MOUTHH(1), 0.5], [NA + 1.1, REACH('book', 1), 0.4], [PICK_T.book, REACH('book', 1), 0.1], [PICK_T.book + 0.5, HUG(1), 0.5], [NA + 4.6, frac(0.08, 0.4, 0.2), 0.5], [163.9, frac(0.05, 0.85, 0.12), 0.4], [165.4, null, 0.6],
]);
const NELLY_R = hands([
  [0, null, 0.1], [6.2, frac(-0.12, 0.45, 0.28), 0.5], [7.0, frac(-0.1, 0.55, 0.2), 0.4],
  [12.4, frac(-0.12, 0.45, 0.3), 0.4], [13.2, null, 0.5], [14.4, FOLDED(-1), 0.6], [17.9, null, 0.6],
  [26.0, frac(-0.1, 0.45, 0.25), 0.5], [29.2, null, 0.5],
  [40.8, null, 0.3], [41.8, BIG(-1), 0.4], [42.6, null, 0.5], [42.9, frac(-0.04, 0.82, 0.2), 0.3], [43.4, null, 0.5],
  [44.6, null, 0.3], [66.7, frac(-0.1, 0.5, 0.3), 0.5], [67.6, frac(-0.1, 0.52, 0.2), 0.5], [71.1, frac(-0.1, 0.55, 0.18), 0.4], [73.2, null, 0.6], [73.4, CRADLE(-1), 0.5],
  [84.0, CRADLE(-1), 0.3], [TA.nelly - 1.0, CRADLE(-1), 0.3], [100.0, null, 0.5],
  [NA + 0.2, MOUTHH(-1), 0.5], [NA + 1.1, REACH('book', -1), 0.4], [PICK_T.book, REACH('book', -1), 0.1], [PICK_T.book + 0.5, HUG(-1), 0.5], [NA + 4.6, frac(-0.08, 0.4, 0.2), 0.5], [163.9, frac(-0.05, 0.62, 0.2), 0.5], [165.4, null, 0.6],
]);
const NELLY_PALM = { Left: palmKeys([[41.8, 'up', 0.4], [42.6, null]]), Right: palmKeys([[41.8, 'up', 0.4], [42.6, null], [42.9, null]]) };

// ------------------------------------------------------------------ gaze
const LOOK = {
  posy: [[0, [-1.2, 0.5, -1.2]], [1.8, [-0.1, 0.46, -0.9]], [3.2, [1.0, 0.46, -0.7]], [4.6, [1.8, 0.5, -0.9]], [6.2, [1.5, 0.55, -1.6]], [7.5, [1.0, 0.3, -1.4]], [8.4, 'santa'], [12.4, 'santa'], [13.0, [2.6, 1.0, -0.2], 0.25], [13.6, [-0.4, 0.9, 0.9], 0.25], [14.3, 'santa'], [18.6, 'santa'], [19.2, 'cam', 0.25], [19.9, 'santa', 0.3], [24.4, 'santa'], [25.0, [2.6, 1.0, -0.2], 0.25], [25.6, 'santa', 0.3], [27.8, 'santa'], [28.6, 'cam', 0.3], [31.0, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [44.9, 'cam'], [46.6, [2.3, 1.55, -2.4]], [49.2, [1.7, 1.25, -2.4]], [50.3, 'cam'], [59.2, 'johnny'], [61.5, 'cam'], [78.5, 'santa'], [84.0, 'santa'], [86.0, 'santa'], [87.7, 'cam'], [89.0, null], [PA - 0.4, [1.85, 0.5, -2.2]], [PA + 2.2, 'cam'], [PA + 4.2, 'susy'], [PA + 5.4, 'cam'], [164.0, 'santa'], [166.0, [0.4, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  susy: [[0, [-3.0, 0.4, -1.4]], [6.4, [-3.4, 0.3, -1.3]], [22.0, [-4.5, 1.2, 0.0]], [25.6, [-6.4, 1.3, 0.0]], [33.0, [-3.2, 0.9, -1.4]], [36.8, 'cam'], [39.4, 'posy'], [41.0, [0.3, 0.9, -0.2]], [45.3, 'cam'], [46.4, 'cam'], [60.0, 'johnny'], [63.3, 'cam'], [66.0, 'nelly'], [69.8, 'cam'], [72.0, 'posy'], [86.0, [-0.5, 0.8, -0.5]], [93.5, null], [SA - 0.4, [2.1, 0.6, -2.2]], [SA + 2.2, 'hands:susy'], [SA + 3.4, 'cam'], [SA + 5.0, 'nelly'], [SA + 6.4, 'cam'], [165.0, 'santa'], [166.0, [0.85, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  nelly: [[0, [-3.35, 0.9, 2.0]], [6.2, [-3.35, 0.5, 2.1]], [12.2, [-0.5, 0.4, 2.9]], [14.0, 'johnny'], [18.0, [-2.5, 1.0, 2.4]], [26.0, 'snowdrop'], [29.4, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [41.0, [2.3, 1.0, -2.6]], [42.7, [2.3, 3.0, -2.9]], [43.6, 'cam'], [45.3, 'cam'], [46.4, 'cam'], [64.0, 'susy'], [66.0, [2.5, 0.2, -1.9]], [69.4, 'susy'], [71.2, 'cam'], [74.0, 'snowdrop'], [86.0, [-1.0, 0.8, 1.0]], [93.5, null], [NA - 0.4, [2.5, 0.4, -2.2]], [NA + 2.6, 'cam'], [NA + 3.4, 'susy'], [NA + 4.2, [2.6, 0.5, -1.5]], [NA + 6.2, 'cam'], [165.0, 'santa'], [166.0, [2.55, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  johnny: [[0, [-1.0, 0.35, 2.3]], [6.2, [-1.0, 0.25, 2.5]], [14.0, 'cam'], [15.0, [-0.5, 0.3, 2.9]], [16.0, [-2.2, 0.8, 3.1]], [18.0, [-1.8, 0.9, 5.0]], [31.0, [-1.35, 0.5, 4.1]], [32.2, [-1.0, 1.0, 15.6]], [33.4, [-1.85, 0.4, 3.0]], [35.0, 'cam'], [41.0, [2.3, 1.0, -2.6]], [43.2, 'cam'], [45.3, 'cam'], [46.4, 'cam'], [60.0, 'cam'], [62.6, 'posy'], [76.0, 'posy'], [86.0, null], [JA - 0.4, [2.9, 1.2, -2.2]], [JA + 2.6, 'cam'], [JA + 3.4, 'posy'], [JA + 4.6, 'cam'], [165.0, 'santa'], [166.0, [3.05, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  pepper: [[0, [-0.3, 0.2, -2.0]], [10.2, 'santa'], [14.6, [0.72, 0.15, -1.25]], [15.5, 'johnny'], [24.0, 'johnny'], [31.0, [-1.0, 0.8, 8.0]], [35.0, [-0.8, 0.2, 2.6]], [53.0, null], [153.0, 'posy']],
  snowdrop: [[0, [-3.35, 0.5, 2.0]], [26.0, 'nelly'], [60.0, 'nelly'], [70.0, [2.15, 0.1, -2.2]], [73.0, 'nelly']],
};
const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - floor(v); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
function pointOf(S, v, t, cam) {
  if (v === 'cam') return cam; if (Array.isArray(v)) return V(...v);
  if (typeof v === 'string' && v.startsWith('hands:')) { const Q = S.actors[v.slice(6)]; return Q.pos('LeftHand').lerp(Q.pos('RightHand'), 0.5); }
  if (v === 'sleigh') return S.sleighAt ? S.sleighAt(t) : V(0, 20, -60);
  if (S.actors[v]) return S.actors[v].headPoint();
  if (S.pets?.[v]) return S.pets[v].headPoint();
  return V(0, 0.5, 3);
}
/** gaze target as a head direction blended through the keys (slerped), so a change of target never snaps the head */
function gazeTarget(S, A, t, keys, cam) {
  const from = A.headPoint(); const fallback = A.local(0, from.y - A.holder.position.y, 3 / A.holder.scale.x);
  const point = (v) => (v == null ? fallback : pointOf(S, v, t, cam));
  const a = point(keys[0][1]).clone().sub(from);
  for (let i = 1; i < keys.length; i++) {
    const [at, v] = keys[i]; if (t <= at) break;
    const w = ramp(t, at, at + Math.max(0.8, keys[i][2] || 1.6)); /* v7: head turns take at least 0.8 s (babies are sensitive to quick movement) */ const b = point(v).clone().sub(from);
    if (w >= 1) { a.copy(b); continue; }
    const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
    const len = lerp(a.length(), b.length(), w); a.normalize().applyQuaternion(q).multiplyScalar(len);
  }
  return a.add(from);
}
/** calm, young faces: soft smile and cheeks, brows barely lifted, never stretched eyes */
function calm(t, seed, { smile = 0.6, joy = 0, surprise = 0, closed = 0, squint = 0, mouth = null } = {}) {
  const shut = max(closed, blinks(t, seed) * (closed > 0.5 ? 0 : 1));
  const w = { eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: 0.08 + joy * 0.28 + squint, eyeSquintRight: 0.08 + joy * 0.28 + squint, cheekSquintLeft: 0.22 + joy * 0.25 + squint * 0.5, cheekSquintRight: 0.22 + joy * 0.25 + squint * 0.5, eyeWideLeft: surprise * 0.22, eyeWideRight: surprise * 0.22, browOuterUpLeft: 0.12 + surprise * 0.3, browOuterUpRight: 0.12 + surprise * 0.3, browInnerUp: 0.03 + surprise * 0.22 };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = min(1, smile + joy * 0.2) * (1 - talk * 0.55); w.mouthSmileLeft = sm; w.mouthSmileRight = sm;
  if (mouth) Object.assign(w, mouth);
  return w;
}

// closed-mouth laughs: [time, length, Johnny, Susy, Nelly amplitudes]; reaction delays Johnny 0.15 s, Susy 0.25 s, Nelly 0.35 s (PLAN-V2)
const LAUGH = [[24.1, 1.4, 0.7, 0.9, 0.3], [31.0, 1.2, 0.8, 0.9, 0.4], [45.9, 1.6, 0.9, 1.0, 0.6], [57.5, 1.3, 0.8, 0.9, 0.5], [71.1, 1.4, 0.5, 1.0, 0.0], [77.6, 1.2, 0.8, 0.7, 0.5], [121.0, 0.0, 0, 0, 0], [161.7, 2.4, 1.0, 1.0, 0.6], [165.0, 1.8, 1.0, 1.0, 0.8]];
const DELAY = { johnny: 0.15, susy: 0.25, nelly: 0.35 };
const laughK = (n, t) => { const i = { johnny: 2, susy: 3, nelly: 4 }[n]; let m = 0; if (!i) return 0; for (const e of LAUGH) if (e[1] > 0) m = max(m, pulse(t, e[0] + DELAY[n], e[0] + DELAY[n] + e[1], 0.25) * e[i]); return m; };

// ------------------------------------------------------------------ styles
const BASE = { // one gait each (v4): Posy toddler waddle (small quick wide steps, arms held out, big sway), Susy light bouncy steps (bounce, head tilt), Nelly tidy (upright, small neat steps, arms close), Johnny brisk (longest stride, forward lean, big arm swing)
  posy: { reach: 0.64, width: 0.06, bob: 0.012, sway: 0.014, hipYaw: 0.05, roll: 0.04, chest: 0.035, swing: 0.1, out: 0.12, lean: 0.02, clear: 0.04, toeOut: 0.12, breath: 3.0, seed: 6.3, headP: 0.06, headR: 0.03 },
  susy: { reach: 0.8, width: 0.055, bob: 0.014, sway: 0.01, hipYaw: 0.07, roll: 0.035, chest: 0.06, swing: 0.14, out: 0.09, lean: -0.005, clear: 0.055, toeOut: 0.08, breath: 2.5, seed: 8.7, headP: 0.0, headR: 0.07 },
  nelly: { reach: 0.88, width: 0.048, bob: 0.011, sway: 0.008, hipYaw: 0.05, roll: 0.02, chest: 0.04, swing: 0.11, out: 0.065, lean: -0.02, clear: 0.032, toeOut: 0.04, breath: 2.2, seed: 4.1, headP: -0.04, headR: 0.0 },
  johnny: { reach: 0.86, width: 0.07, bob: 0.014, sway: 0.011, hipYaw: 0.07, roll: 0.035, chest: 0.055, swing: 0.15, out: 0.1, lean: 0.03, clear: 0.05, toeOut: 0.09, breath: 2.0, seed: 2.2, headP: 0.03, headR: -0.02 },
};
const RUN = { width: 0.05, bob: 0.03, sway: 0.02, hipYaw: 0.14, roll: 0.06, chest: 0.12, swing: 0.45, out: 0.12, lean: 0.1, clear: 0.085, toeOut: 0.05 };
const CREEP = { reach: 0.55, width: 0.045, bob: 0.012, sway: 0.015, hipYaw: 0.05, roll: 0.03, chest: 0.03, swing: 0.1, out: 0.09, lean: 0.04, clear: 0.05, toeOut: 0.04 };
const SKATE = { reach: 0.62, width: 0.1, bob: 0.01, sway: 0.06, hipYaw: 0.1, roll: 0.16, chest: 0.12, swing: 0.5, out: 0.15, lean: 0.08, clear: 0.03, toeOut: 0.5 };
const BOUNCE = { bob: 0.016, swing: 0.16, lean: 0.03, sway: 0.012, hipYaw: 0.07, headP: 0.02 }; /* v6: the morning walk is excited but calm: a springy step, arms swinging */
const MODES = {
  johnny: [[CREEP, 38.2, 47.8], [BOUNCE, MORN.johnny.arrive - 10.5, MORN.johnny.arrive + 0.2]], /* v5: the skate-push modes are gone (user: a normal walker at 1:00 and 2:40); the wish is shown by face and hands */
  susy: [[CREEP, 40.6, 48.2], [BOUNCE, MORN.susy.arrive - 9.5, MORN.susy.arrive + 0.2]], nelly: [[BOUNCE, MORN.nelly.arrive - 10.5, MORN.nelly.arrive + 0.2]], posy: [[BOUNCE, MORN.posy.arrive - 10.5, MORN.posy.arrive + 0.2]],
};
/** v4: a gait is chosen per walk from its speed. Cadence (steps per second) stays in a child's natural band; faster walks lengthen the step up to what the short legs
 * reach (walk: both feet touch for a moment, stance 62%; run: a flight phase, stance 32%) and never above: feet are planted for the whole stance, so no slide. */
const CADENCE = { posy: 3.9, susy: 3.3, nelly: 3.1, johnny: 3.0 }; // RUN cadence base (x1.45); the walking cadence comes out of walkStep()
const HH = { posy: 0.936, susy: 1.097, nelly: 1.145, johnny: 1.256 };
/** v5 natural walk (children are 0.8-0.9 m tall, leg length ell 0.16-0.24 m): the step grows with the speed and stays within about one leg length (the feet stay inside the reach of the leg:
 * the hip keeps its height, no crouch); cadence 3-4.5 steps/s. Above the child's walk-run limit (speed / sqrt(hip height), a Froude-like limit) the gait is a run (flight phase). */
export const walkStep = (ell, sp) => clamp(ell * (0.3 + 0.7 * sp / sqrt(ell / 0.235)), 0.45 * ell, 0.9 * ell);
export function gaitFor(n, A, w) {
  const sp = w.len / max(0.4, w.b - w.a); const ell = A.hipY - A.ankle; const run = ramp(sp / sqrt(A.hipY / 0.26), 0.92, 1.35);
  let stepW = walkStep(ell, sp); if (sp < 0.95) stepW = clamp(sp / 1.8, 0.4 * ell, 1.15 * ell); /* v7 (user: legs far too fast for babies): a slow walk is about 1.8 steps/s with a step of up to 1.15 leg lengths (v6: 3-4.5 steps/s for the walks, 5-6 for the runs) */ /* v6: the toddler's slow walk is 3 steps/s with a step of about one leg length (the v5 cap 0.9 x leg gave 6-7 steps/s at 1 m/s: a frantic patter) */
  const stepR = clamp(sp / (CADENCE[n] * 1.45), 0.9 * ell, 1.9 * ell);
  return { step: lerp(stepW, stepR, run), width: lerp(BASE[n].width, RUN.width, run * 0.6), duty: lerp(sp < 0.95 ? 0.58 : 0.62, 0.32, run), run }; /* v7 duty 0.58: a long, soft double support, the swinging foot moves at about 2.3 x the body speed (v6 2.6-3.3 x, runs more) */
}
const CTX_HIP = { posy: 0.202, susy: 0.235, nelly: 0.263, johnny: 0.291 }; // hip heights (m) of the four children (measured)
const runOf = (n, t) => { const w = JOURNEYS[n].at(t).walk; return w ? ramp(w.w.len / max(0.4, w.w.b - w.w.a) / sqrt(CTX_HIP[n] / 0.26), 0.92, 1.35) : 0; };
const styleFor = (n, t) => { let s = { ...BASE[n] }; for (const [m, a, b] of MODES[n] || []) s = mix(s, m, pulse(t, a, b, 0.5)); const r = runOf(n, t); if (r > 0.001) s = mix(s, RUN, r); return s; };

/** footfalls: each foot plants for `duty` of its cycle of two steps and swings the rest (a flight phase when duty < 0.5). The stance foot stays where it landed. */
function stepFeet(walk, step, lateral, duty = 0.62) {
  const { w, s } = walk; const n = max(1, Math.round(w.len / step)); const Ls = w.len / n; const x = s / Ls; const out = {}; let u = 0;
  for (const [name, side, par] of [['Left', 1, 0], ['Right', -1, 1]]) {
    const q = (x - par) / 2; const m = floor(q); const ph = q - m;
    const at = (k) => { const d = clamp((2 * k + par + duty) * Ls, 0, w.len); const th = Journey.tangent(w, d); return Journey.along(w, d).add(V(cos(th) * side * lateral, 0, -sin(th) * side * lateral)); };
    if (ph < duty) { const q2 = ph / duty; out[name] = { p: at(m), lift: 0, raise: step * 0.12 * (0.5 * (1 - q2) ** 4 + q2 ** 3) }; } /* v5: heel strike (toe up) and toe-off (heel up): the ankle is a little higher at both ends of the stance, so the hip does not have to sink to reach the foot */
    else { const k = (ph - duty) / (1 - duty); out[name] = { p: at(m).lerp(at(m + 1), ease(k)), lift: sin(PI * k), raise: step * 0.12 * (1 - 0.5 * ease(k)) }; u = max(u, k); } /* v8: the ankle height is continuous across toe-off and heel strike (v7 dropped the raised ankle by 2.6 cm in one frame at toe-off and the hips popped with it) */
  }
  out.phase = x * PI; out.swing = sin(x * PI); out.u = u; return out;
}

/** foot targets (world, ankle height included) of the walks around t, with weights: inside a walk the footfalls; in the 0.45 s after it the last print fading to the
 * standing pose; in the 0.4 s before the next one the standing pose fading to its first print; a short gap between two walks cross-fades one into the other */
function walkBlend(J, t, A, St, gaitOf) {
  const BIN = 0.4; const BOUT = 0.45; const items = [];
  const mk = (w, s, k, lift = 0, sides = null) => { const g = gaitOf(w); const fe = stepFeet({ w, s }, g.step, g.width, g.duty); const o = { k, feet: {} }; for (const side of ['Left', 'Right']) { const f = fe[side]; const p = f.p.clone(); p.y += A.ankle + (f.raise || 0) + f.lift * St.clear + (lift && (!sides || sides.includes(side)) ? lift * St.clear : 0); o.feet[side] = p; } return o; };
  const closing = (w) => { const g = gaitOf(w); const a = stepFeet({ w, s: w.len - 1e-3 }, g.step, g.width, g.duty); const b = stepFeet({ w, s: w.len }, g.step, g.width, g.duty); return ['Left', 'Right'].filter((sd) => a[sd].p.distanceTo(b[sd].p) > 0.02); }; // the foot that has not yet come in beside the other one
  const W = J.walks.filter((w) => w.len >= 0.3);
  for (const w of W) if (t >= w.a && t < w.b) { items.push(mk(w, min(J.at(t).walk?.s ?? 0, w.len - 1e-3), 1)); return items; }
  let prev = null; let next = null; for (const w of W) { if (w.b <= t) prev = w; else if (w.a > t && !next) next = w; }
  if (prev && next && next.a - prev.b < BIN + BOUT) { const x = (t - prev.b) / (next.a - prev.b); const u = ease(x); const lf = 1.2 * sin(PI * clamp(x)); items.push(mk(prev, prev.len - 1e-3, 1 - u, lf, closing(prev)), mk(next, 0, u, lf)); return items; }
  if (prev && t < prev.b + BOUT) { const x = (t - prev.b) / BOUT; items.push(mk(prev, prev.len - 1e-3, 1 - ease(x), 1.2 * sin(PI * clamp(x * 1.15)), closing(prev))); }
  if (next && t >= next.a - BIN) items.push(mk(next, 0, ease((t - (next.a - BIN)) / BIN)));
  return items;
}

// ------------------------------------------------------------------ resting on a surface: the lowest skinned vertex (clothes and hair included) of a lying child is put exactly on the surface
const LOWV = new WeakMap(); const _lv = new THREE.Vector3();
function meshLow(A) {
  let L = LOWV.get(A); if (!L) { L = []; A.obj.traverse((o) => { if (o.isSkinnedMesh) { const n = o.geometry.attributes.position.count; const idx = []; for (let i = 0; i < n; i += 9) idx.push(i); L.push([o, idx]); } }); LOWV.set(A, L); }
  let lo = 9;
  for (const [m, idx] of L) { m.skeleton.update(); for (const i of idx) { _lv.fromBufferAttribute(m.geometry.attributes.position, i); m.applyBoneTransform(i, _lv); _lv.applyMatrix4(m.matrixWorld); if (_lv.y < lo) lo = _lv.y; } }
  return lo;
}
function restOn(A, surface, k) { if (k <= 0.001) return; A.holder.updateMatrixWorld(true); const d = surface - meshLow(A); if (Math.abs(d) < 0.6) { A.holder.position.y += d * k; A.holder.updateMatrixWorld(true); } }

/** v8 (user: the body "jumps / pushes" while walking): the hip height used to follow the reach the legs needed from frame to frame (long slow steps: 5-7 cm of hip drop, with 3-6 cm jumps in two frames
 * where the foot target switches), so the pelvis popped at every foot change. Now the drop the legs need (needRaw, the same reach formula as before, evaluated at any time) is smoothed in time:
 * the highest need within +-F of a step is held (a plateau over every foot change), then averaged over the same width. The result is never below the need (width of the average <= width of the hold),
 * so the planted feet stay planted (tolerance TOL_REACH: the leg may be that much short of the target), and the hips glide instead of bouncing. needRaw is a pure function of time and cached on a 0.02 s grid. */
const NEED = new WeakMap(); const NG = 0.02; const SMOOTH = { F: 0.5, TOL: 0.01 }; export const SMOOTH_NEED = SMOOTH;
const _M = new THREE.Matrix4(); const _Q = new THREE.Quaternion(); const _E = new THREE.Euler(); const _Sc = new THREE.Vector3();
function needRaw(A, J, St, gaitOf, o, tt, k, h) {
  const st = J.at(tt); let rt = st.p.clone(); let hd = st.heading; let pt = 0;
  if (o.root) { const r = o.root(tt, rt, hd, st); if (r) { rt = r.p; hd = r.heading ?? hd; pt = r.pitch || 0; } }
  const wb = walkBlend(J, tt, A, St, gaitOf); if (!wb.length) return 0;
  const M = _M.compose(rt, _Q.setFromEuler(_E.set(pt, hd, 0, 'YXZ')), _Sc.set(k, k, k)).clone(); const loc = (x, y, z) => V(x, y, z).applyMatrix4(M);
  let worst = 0;
  for (const m of [1, -1]) {
    const side = m > 0 ? 'Left' : 'Right'; const stT = loc(m * (A.hipX + 0.015 * (h / 1.6)) / k, A.ankle / k, 0); let ws = 0; const acc = V();
    for (const it of wb) { acc.addScaledVector(it.feet[side], it.k); ws += it.k; }
    if (ws > 1) { acc.multiplyScalar(1 / ws); ws = 1; }
    const f = stT.multiplyScalar(1 - ws).add(acc); const hip = loc(m * A.hipX / k, A.hipY / k, 0);
    const lim = 0.8 * (A.hipY - A.ankle); const d = min(hypot(f.x - hip.x, f.z - hip.z), lim); const Ln = (A.hipY - A.ankle) * 0.995; const fy = max(0, f.y - rt.y - A.ankle);
    worst = max(worst, (A.hipY - A.ankle) - fy - sqrt(max(0.09 * Ln * Ln, Ln * Ln - d * d)));
  }
  return worst;
}
function smoothNeed(A, J, St, gaitOf, o, t, k, h) {
  let W = null; for (const w of J.walks) { if (w.len < 0.3) continue; if (t >= w.a - 0.9 && t <= w.b + 0.9 && (!W || (t >= w.a && t <= w.b))) W = w; }
  if (!W) return 0;
  const g = gaitOf(W); const n = max(1, Math.round(W.len / g.step)); const T = clamp((W.b - W.a) / n, 0.2, 1.2);
  const K = Math.max(1, Math.round(SMOOTH.F * T / NG)); const C = NEED.get(A) || (NEED.set(A, { raw: new Map(), mx: new Map(), sm: new Map() }), NEED.get(A));
  const raw = (gi) => { let v = C.raw.get(gi); if (v === undefined) { v = needRaw(A, J, St, gaitOf, o, gi * NG, k, h); C.raw.set(gi, v); } return v; };
  const mx = (gi) => { const key = gi * 64 + K; let v = C.mx.get(key); if (v === undefined) { v = 0; for (let j = -K; j <= K; j++) v = max(v, raw(gi + j)); C.mx.set(key, v); } return v; };
  const sm = (gi) => { const key = gi * 64 + K; let v = C.sm.get(key); if (v === undefined) { v = 0; for (let i = -K; i <= K; i++) v += mx(gi + i); v /= 2 * K + 1; C.sm.set(key, v); } return v; };
  const x = t / NG; const g0 = Math.floor(x); const u = x - g0;
  return max(0, sm(g0) * (1 - u) + sm(g0 + 1) * u - SMOOTH.TOL);
}

// ------------------------------------------------------------------ one child (copy of Nick12.person with: palm levelling, hand guards, roots that keep the journey's footfalls)
function kidPerson(S, A, J, t, cam, o) {
  const state = J.at(t);
  let root = state.p.clone(); let heading = state.heading; let pitch = 0; let walk = state.walk;
  const k = A.k; const h = A.height;
  if (o.root) { const r = o.root(t, root, heading, state); if (r) { root = r.p; heading = r.heading ?? heading; pitch = r.pitch || 0; walk = r.walk === undefined ? null : r.walk; } }
  A.place(root, heading, pitch, k); A.holder.updateMatrixWorld(true);
  const St = A.style = o.style; St.step = A.hipY * (St.reach || 0.82);
  const gaitOf = o.gait || ((w) => { const s2 = o.styleAt ? o.styleAt(w.a + 0.6) : St; return { step: A.hipY * (s2.reach || 0.82), width: s2.width, duty: 0.62 }; }); // footfall length and width are fixed for a whole walk (a changing step would re-print every footfall)
  const gait = walk ? gaitOf(walk.w) : null;
  const feet = walk ? stepFeet({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, gait.width, gait.duty) : null; if (gait) St.step = gait.step;
  const moving = walk ? ease(clamp(min(walk.s, walk.w.len - walk.s) / (gait.step * 0.8))) : 0; const phase = feet ? feet.phase : 0;
  const still = o.still?.(t) || 0; const lie = o.lie?.(t) || 0;
  const SEATV = typeof o.seatH === 'function' ? o.seatH(t) : o.seatH;
  const crouch = (o.crouch?.(t) || 0) * h; const kneel = o.kneel?.(t) || 0; const seat = o.seat?.(t) || 0;
  const lean = (o.lean?.(t) || 0) + St.lean + (walk ? 0.02 : 0);
  const shift = held(t, St.seed, 4.6) * 0.007 * (1 - still);
  const bob = 0; /* v8: no separate bounce term (v7: abs(cos) has a cusp at every step); the only vertical motion is the smoothed drop the legs need (smoothNeed) */
  const sway = feet ? sin(phase) * St.sway * moving : shift * (1 - seat) * (1 - kneel);
  const breathe = sin(t * St.breath + St.seed) * (1 - 0.6 * still) + (o.sigh?.(t) || 0);
  // the floor targets of the feet: the walk's footfalls, blended in and out over 0.4 s at the ends of every walk (no snap from the last print to the standing pose)
  const wbl = walkBlend(J, t, A, St, gaitOf);
  const standT = (side, m) => { let tg = A.local(m * (A.hipX + 0.015 * (h / 1.6)) / k, A.ankle / k, 0);
    if (kneel > 0) tg.lerp(m > 0 ? A.local(A.hipX, A.ankle, A.hipY * 0.42) : A.local(-A.hipX, A.ankle * 1.2, -A.hipY * 0.55), kneel);
    if (seat > 0) tg.lerp(A.local(m * (A.hipX + 0.02), A.ankle, A.hipY * (o.seatReach ?? 0.7)), seat);
    return tg; };
  const ft = {};
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    const st = standT(side, m); let ws = 0; const acc = V();
    for (const it of wbl) { acc.addScaledVector(it.feet[side], it.k); ws += it.k; }
    if (ws > 1) { acc.multiplyScalar(1 / ws); ws = 1; }
    ft[side] = st.multiplyScalar(1 - ws).add(acc);
    const hip = A.local(m * A.hipX / k, A.hipY / k, 0); const dx = ft[side].x - hip.x; const dz = ft[side].z - hip.z; const dd = hypot(dx, dz); const lim = 0.8 * (A.hipY - A.ankle);
    if (dd > lim) { ft[side].x = hip.x + dx * lim / dd; ft[side].z = hip.z + dz * lim / dd; }   // a foot never lands farther from the hip than the leg can reach (no horizontal legs)
  }
  let drop = crouch + kneel * A.hipY * 0.42 + seat * (A.hipY - (SEATV ?? 0.47));
  for (const [side, m] of [['Left', 1], ['Right', -1]]) { const f = ft[side]; const hip = A.local(m * A.hipX / k, A.hipY / k, 0); const d = hypot(f.x - hip.x, f.z - hip.z); const Ln = (A.hipY - A.ankle) * 0.995; const fy = max(0, f.y - A.holder.position.y - A.ankle); const need = (A.hipY - A.ankle) - fy - sqrt(max(0.09 * Ln * Ln, Ln * Ln - d * d)); if (wbl.length) drop = max(drop, (kneel > 0.02 || seat > 0.02 ? need : need - 0.012) - (feet ? bob : 0)); }
  if (wbl.length && !(kneel > 0.02 || seat > 0.02)) drop = max(drop, crouch + kneel * A.hipY * 0.42 + seat * (A.hipY - (SEATV ?? 0.47)), smoothNeed(A, J, St, gaitOf, o, t, k, h)); /* v8: the smooth drop (never below the need minus 8 mm); the per-frame need above is only a safety net 12 mm lower */
  A.shift('Hips', sway / k, (bob - drop) / k, (-kneel * 0.06) / k);
  A.turn('Hips', 0, feet ? sin(phase) * St.hipYaw * moving : 0, feet ? cos(phase) * St.roll * moving : -shift * 1.2);
  A.turn('Spine', lean * 0.4, feet ? -sin(phase) * St.hipYaw * 0.8 * moving : (o.twist?.(t) || 0) * 0.35, feet ? -cos(phase) * St.roll * 0.7 * moving : shift * 0.8);
  A.turn('Spine1', lean * 0.35 + breathe * 0.006, feet ? -sin(phase) * St.chest * moving : (o.twist?.(t) || 0) * 0.35, 0);
  A.turn('Spine2', lean * 0.25 + breathe * 0.008 - (o.laugh?.(t) || 0) * 0.07, (o.twist?.(t) || 0) * 0.3, 0);
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    let target = ft[side].clone(); let footPitch = 0; const toeOut = m * St.toeOut;
    if (feet) {
      const rel = target.clone().sub(root); const ahead = rel.x * sin(heading) + rel.z * cos(heading); const f = feet[side];
      footPitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : ahead < -St.step * 0.2 ? 0.25 * moving : 0;
    }
    const x = o.foot?.(t, side, target); if (x) { const fk = o.footK ? o.footK(t) : 1; target = fk >= 1 ? x : target.lerp(x, fk); }
    const hipW = A.pos(`${side}UpLeg`);
    A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, legPole(A, m, hipW, target, seat));
    A.level(`${side}Foot`, footPitch + (m < 0 ? kneel * 1.1 : 0) + (o.toe?.(t) || 0)); A.turn(`${side}Foot`, 0, toeOut, 0);
  }
  const fwd = A.dir(0, 0, 1);
  for (const [side, m, tr] of [['Left', 1, o.left], ['Right', -1, o.right]]) {
    const swing = feet ? -sin(phase + (m > 0 ? 0 : PI)) * St.swing * moving : 0;
    const sh = A.pos(`${side}Arm`);
    const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(h * St.out)).add(V(0, -A.arm * (0.95 - abs(swing) * 0.08), 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.06 + swing + seat * 0.35)));
    const target = tr(A, m < 0 ? t - 0.07 : t, relaxed);
    if (!o.noGuard?.(t, side)) guardHand(A, target, sh, fwd);
    const reachClamp = () => { const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985); };
    const solve = () => { reachClamp(); A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, armPole(A, m, sh, target)); palmLevel(A, side, m, o.palm?.(t, side, m)); };
    solve();
    for (let it = 0; it < 4; it++) { const push = armPush(A, side, o.armMargin ?? 0.0); if (!push) break; target.add(push); solve(); }
    A.grip(side, o.grip?.(t, side) ?? 0.28);
  }
  A.gaze(o.gaze(A, t, cam), 0.9 * (o.gazeK?.(t) ?? 1));
  A.turn('Head', held(t, St.seed + 3, 2.9) * 0.03 * (1 - still) + (o.nod?.(t) || 0) + (St.headP || 0) * (1 - 0.5 * still), held(t, St.seed + 7, 2.3) * 0.05 * (1 - still) + (o.yaw?.(t) || 0), (o.tilt?.(t) ?? held(t, St.seed + 11, 3.7) * 0.07) * (1 - 0.7 * still) + (St.headR || 0) + (feet ? sin(phase) * 0.03 * moving * (St.bob * 12) : 0));
  if (o.rest) { const r = o.rest(t); if (r) restOn(A, r[0], r[1]); }
  void lie; return state;
}
/** a hand never goes through the head or torso, never far behind the shoulder plane (the gate's hand-own-body and hand-behind measures) */
function guardHand(A, target, sh, fwd) {
  const arm = A.arm;
  const comp = target.clone().sub(sh).dot(fwd);
  if (comp < -0.12 * arm) target.addScaledVector(fwd, -0.12 * arm - comp);
  const hp = A.headPoint(); const R = A.headHalf * 0.95 + 0.035;
  const dh = target.clone().sub(hp); if (dh.length() < R) target.copy(hp).addScaledVector(dh.length() > 1e-4 ? dh.normalize() : fwd, R);
  const hips = A.pos('Hips'); const neck = A.pos('Neck'); const ax = neck.clone().sub(hips); const len2 = ax.lengthSq();
  const u = clamp(target.clone().sub(hips).dot(ax) / len2, 0.05, 1); const cp = hips.clone().addScaledVector(ax, u);
  const Rt = max(0.1, A.belly, A.shoulderX) * (u < 0.55 ? 1.05 : 0.9) + 0.03; const dt = target.clone().sub(cp); dt.y = 0;
  if (dt.length() < Rt) { const dir = dt.length() > 1e-4 ? dt.normalize() : fwd.clone(); target.x = cp.x + dir.x * Rt; target.z = cp.z + dir.z * Rt; }
}

// ------------------------------------------------------------------ climbs (copied from Nick12: the same moves run backwards are the climb down)
const climbFeet = (t, L0, R0, moves) => {
  const at = { Left: V(...L0), Right: V(...R0) };
  for (const [a, b, side, to, lift = 0.07] of moves) {
    if (t <= a) continue; const u = clamp((t - a) / (b - a)); const from = at[side]; const dst = V(...to);
    const p = from.clone().lerp(dst, ease(u)); p.y = lerp(from.y, dst.y, ease(clamp(dst.y > from.y ? u * 1.6 : u * 1.6 - 0.6))) + lift * sin(PI * u); at[side] = p;
  }
  return at;
};
const climbRoot = (t, L0, R0, moves) => {
  const acc = V(); let n = 0;
  for (let d = -0.18; d <= 0.181; d += 0.06) { const f = climbFeet(t + d, L0, R0, moves); const p = f.Left.clone().add(f.Right).multiplyScalar(0.5); p.y = min(f.Left.y, f.Right.y) + abs(f.Left.y - f.Right.y) * 0.25; acc.add(p); n++; }
  return acc.multiplyScalar(1 / n);
};
// Posy faces west (toward Santa's ear) and climbs the stool sideways from the south: right (north) foot first. Facing west her left is south.
const STOOL_TOP = 0.22;
const P_L0 = [1.5, 0, -1.15]; const P_R0 = [1.5, 0, -1.31];
const P_UP = [[7.9, 8.4, 'Right', [1.5, STOOL_TOP, -1.67], 0.12], [8.5, 9.0, 'Left', [1.5, STOOL_TOP, -1.53], 0.12]];
const P_L1 = [1.5, STOOL_TOP, -1.53]; const P_R1 = [1.5, STOOL_TOP, -1.67];
const P_DOWN = [[49.5, 50.0, 'Left', P_L0, 0.1], [50.0, 50.5, 'Right', P_R0, 0.1]]; // the same two steps backwards (south side again)
const posyFeet = (t) => (t < 49.4 ? climbFeet(t, P_L0, P_R0, P_UP) : climbFeet(t, P_L1, P_R1, P_DOWN));

// ------------------------------------------------------------------ bed sequences (v6): every child goes to their OWN bedroom, climbs in, lies down, pulls the blanket up and sleeps; the morning is the same sequence played backwards (6 s)
// phases (seconds after TA, the moment she stands at the bedside; the bed side of the room is "near"):
//  0-1.5 stands and turns her back to the bed | 1.3-2.1 knees bend | 1.9-3.0 she hoists her bottom up onto the mattress edge (hands press the mattress beside her hips from 2.4, feet leave the floor and dangle) | 3.0-4.3 sits on the edge, legs dangling, little kicks
//  4.2-5.4 left leg, then right leg (4.7-5.9) swing up onto the bed while she leans back | 4.4-5.8 lies back and turns to the pillow | 5.3-6.6 two wriggles back to the pillow (head in the dent) | 6.2-6.9 hands to the folded-down edge of the blanket (beside her hips)
//  6.9-8.9 both hands pull the edge up the body to the chin (the cloth rises smoothly over the legs from 4.8) | 8.9-9.4 tucks it under the chin | 9.0-9.8 a contented sigh, eyes close, hands rest on the blanket
const SEATH = { posy: 0.065, susy: 0.075, nelly: 0.08, johnny: 0.09 }; // hips above the mattress when sitting (the legs hang over the edge)
export const SLEEP_END = 9.8;
const bedPh = (n, tt) => (tt < TA[n] ? -1 : tt < TW[n] ? min((tt - TA[n]) * 1.5, SLEEP_END) : tt < TM[n] ? SLEEP_END * (1 - (tt - TW[n]) / (TM[n] - TW[n])) : -1);
const wrap = (a) => atan2(sin(a), cos(a));
const bedClosed = (n, tt) => { const ph = bedPh(n, tt); if (ph < 0) return 0; return tt < TW[n] ? ramp(ph, 8.9, 9.6) : (1 - ramp(tt, TW[n] + 0.2, TW[n] + 1.1)) * ramp(ph, 8.0, 9.0); };
const hang = (P) => 0.55 * (P.hipY - P.ankle); // how far the feet dangle below the mattress
const bedULie = (n) => (BEDS[n].pillow[2] - BEDS[n].c[1]) * BEDS[n].hz - 0.52 * HH[n]; // u (along the bed toward the pillow) of the lying child's hips
const bedUChin = (n) => (BEDS[n].pillow[2] - BEDS[n].c[1]) * BEDS[n].hz - 0.16 * HH[n];
const blanketEdge = (n, ph) => { const e0 = bedULie(n) - 0.03; return e0 + (bedUChin(n) - e0) * ramp(ph, 6.9, 8.9); }; // u of the blanket's free edge
const latOf = (n, m) => { const y = BEDS[n].yaw; return V(cos(y) * m, 0, -sin(y) * m); }; // world offset of the child's left (m = 1) / right hand sides while she lies on her back
/** root, heading, pitch, seat of the child on the sequence */
function bedRoot(n, A, ph, hd) {
  const b = BEDS[n]; const sh = SEATH[n]; const side = b.side; const out = outHeading(n); const st = STAND[n];
  const sitP = V(b.edgeX - side * 0.11, b.top + sh, st[2]);
  const uLie = bedULie(n); const lieP = V(b.c[0], b.top + 0.075, worldZ(n, uLie));
  const rise = ramp(ph, 1.9, 3.0); const hopX = ramp(ph, 2.3, 3.2);
  const seat = ph < 4.3 ? ramp(ph, 2.2, 3.2) : 1 - ramp(ph, 4.3, 5.5);
  const pitch = -PI / 2 * ramp(ph, 4.4, 5.8);
  const heading = ph < 4.0 ? hd : (ph < 4.1 ? hd : out + wrap(b.yaw - out) * ramp(ph, 4.0, 5.6)); /* hd (the journey) already turns to the bed's outward heading */
  let P;
  if (ph < 4.3) {
    const x = lerp(st[0], sitP.x, hopX); const arc = 0.03 * sin(PI * clamp((ph - 2.2) / 1.1)) * (ph > 2.2 && ph < 3.3 ? 1 : 0);
    const y = rise * b.top + arc;
    if (ph < 1.9) return { p: V(x, y, st[2]), heading, pitch: 0, seat: 0, hLoc: A.hipY };
    P = V(x, y + lerp(A.hipY, sh, seat), st[2]);
    if (ph < 3.0) P.y = lerp(A.hipY, sh, seat) + y; /* the hips rise with the push */
  } else {
    const kx = ramp(ph, 4.4, 5.6); const ky = ramp(ph, 4.4, 5.8); const kz = 0.5 * ramp(ph, 5.3, 5.9) + 0.5 * ramp(ph, 6.0, 6.6); const wig = pulse(ph, 5.3, 6.6, 0.12);
    P = V(lerp(sitP.x, lieP.x, kx) + 0.012 * sin((ph - 5.3) * 11) * wig, lerp(sitP.y, lieP.y, ky) + 0.04 * sin(PI * ky), lerp(sitP.z, lieP.z, kz));
  }
  const hLoc = lerp(A.hipY, sh, seat); const up = V(sin(pitch) * sin(heading), cos(pitch), sin(pitch) * cos(heading));
  return { p: P.clone().addScaledVector(up, -hLoc), heading: heading + 0.05 * sin((ph - 5.3) * 11) * pulse(ph, 5.3, 6.6, 0.12), pitch, seat };
}
/** hands: press the mattress beside the hips while she hoists and sits, rest at her sides while she lies, then take the folded-down edge of the blanket, pull it up to the chin, tuck, and settle on the chest */
const bedHands = (n, side, tr) => (A, tt, relaxed) => {
  const base = tr(A, tt, relaxed); const ph = bedPh(n, tt); if (ph < 0) return base;
  const m = side === 'Left' ? 1 : -1; const b = BEDS[n]; const lat = latOf(n, m);
  let p = base; let w = 0;
  const blend = (q, k) => { if (k <= 0.001) return; p = w > 0 ? p.clone().lerp(q, k) : q; w = max(w, k); };
  // 1. both hands press the mattress beside the hips (world points, 2.4-4.6)
  const press = ramp(ph, 2.2, 2.7) * (1 - ramp(ph, 4.2, 4.8));
  if (press > 0.01) { const zOff = -b.side * m * 0.17; const q = V(A.holder.position.x - b.side * 0.0, b.top + 0.03, A.holder.position.z + zOff); blend(q, press); }
  // 2. lying: hands beside the hips
  const lying = ramp(ph, 4.6, 5.6) * (1 - ramp(ph, 6.2, 6.8));
  if (lying > 0.01) blend(frac(m * 0.14, 0.5, 0.1)(A), lying);
  // 3. the free edge of the blanket: hands on it from 6.2 to 9.4 (held 14 cm either side of the midline), then at the chin, then on the chest
  const grab = ramp(ph, 6.2, 6.9) * (1 - ramp(ph, 9.3, 9.8));
  if (grab > 0.01) {
    const u = blanketEdge(n, ph); const x = b.c[0] + lat.x * 0.14; const hy = A.pos('Hips').y + 0.9 * A.belly + 0.03 + 0.01 * sin((ph - 8.9) * 10) * pulse(ph, 8.9, 9.4, 0.1); /* just above the covered body at the hips (the hips bone is where she lies) */
    blend(V(x, hy, worldZ(n, u)), grab);
  }
  const rest = ramp(ph, 9.3, 9.8); if (rest > 0.01) blend(frac(m * 0.07, 0.52, 0.14)(A), rest);
  const stw = tt >= TW[n] ? pulse(tt, TW[n] + 0.15, TW[n] + 1.15, 0.35) : 0; /* the morning stretch: both arms up before she pushes the covers off */
  if (stw > 0.01) { const q = frac(m * 0.12, 1.0, 0.1)(A); p = w > 0 ? p.clone().lerp(q, stw) : q; w = max(w, stw); }
  return w > 0 ? base.clone().lerp(p, min(1, w)) : base;
};
const BLANKET = { posy: ['#cfe0ff', '#fff4b8'], nelly: ['#d6c8f0', '#f2c4d8'], johnny: ['#3f6fa8', '#d6454d'], susy: ['#d6454d', '#fbf1c4'] };
function blanketPose(S, n, A, tt) {
  S._bl = S._bl || {}; let bl = S._bl[n];
  if (!bl) { bl = S._bl[n] = buildBlanket(n, ...BLANKET[n]); bl.ph = -9; S.group.add(bl.group); }
  const ph0 = bedPh(n, tt); const show = tt >= TA[n] - 1.0;
  if (!show) { bl.group.visible = false; return; }
  bl.group.visible = true; const b = BEDS[n]; const ph = ph0 < 0 ? 0 : ph0;
  const drape = ramp(ph, 4.8, 6.2);
  if (drape > 0.001 && ph0 >= 0 && abs(ph - bl.ph) > 0.03) { A.holder.updateMatrixWorld(true); bl.measure(A); bl.ph = ph; }
  if ((drape <= 0.001 || ph0 < 0) && bl.ph !== -9) { bl.clear(); bl.ph = -9; }
  const e = blanketEdge(n, ph); const prog = ramp(ph, 6.9, 8.9); const hands = [];
  if (ph0 >= 0 && ph >= 6.3 && ph <= 9.4) for (const sd of ['LeftHand', 'RightHand']) { const hp = A.pos(sd); hands.push([(hp.z - b.c[1]) * b.hz, hp.x, hp.y]); }
  bl.update({ edge: e, u0: -b.halfL + 0.05, fold: 1 - 0.85 * prog, roll: pulse(ph, 7.0, 8.9, 0.3), show: true, hands: hands.length ? hands : null, drape });
}

// ------------------------------------------------------------------ the morning at the hearth: a face for every feeling, quick glances (the 28 morphs)
function emote(w, e) {
  const add = (k, v, mx = 1) => { if (v > 0.001) w[k] = min(mx, (w[k] || 0) + v); };
  const { gasp = 0, glee = 0, squeal = 0, pride = 0, shy = 0, giggle = 0 } = e;
  const sm = clamp(gasp * 0.85); w.mouthSmileLeft *= 1 - sm; w.mouthSmileRight *= 1 - sm;
  add('browInnerUp', 0.5 * gasp + 0.2 * squeal + 0.3 * shy + 0.15 * pride, 0.6); add('browOuterUpLeft', 0.45 * gasp + 0.2 * squeal + 0.1 * pride, 0.55); add('browOuterUpRight', 0.45 * gasp + 0.2 * squeal + 0.1 * pride, 0.55);
  add('eyeWideLeft', 0.27 * gasp, 0.3); add('eyeWideRight', 0.27 * gasp, 0.3);
  add('jawOpen', 0.22 * gasp + 0.28 * glee + 0.3 * squeal + 0.12 * giggle, 0.22); add('viseme_O', 0.28 * gasp, 0.3); add('viseme_I', 0.2 * squeal, 0.25); add('viseme_aa', 0.12 * glee, 0.2);
  add('mouthSmileLeft', 0.5 * glee + 0.5 * squeal + 0.4 * pride + 0.25 * shy + 0.4 * giggle); add('mouthSmileRight', 0.5 * glee + 0.5 * squeal + 0.4 * pride + 0.25 * shy + 0.4 * giggle);
  add('cheekSquintLeft', 0.4 * glee + 0.3 * squeal + 0.3 * pride + 0.3 * giggle); add('cheekSquintRight', 0.4 * glee + 0.3 * squeal + 0.3 * pride + 0.3 * giggle);
  add('eyeSquintLeft', 0.25 * glee + 0.3 * squeal + 0.25 * pride + 0.3 * giggle, 0.5); add('eyeSquintRight', 0.25 * glee + 0.3 * squeal + 0.25 * pride + 0.3 * giggle, 0.5);
  return w;
}

// ------------------------------------------------------------------ the children
export function poseChildren(t, cam) {
  CTX = this; const A = this.actors; const mouth = t > 6.0 && t < 85.6 ? this.mouth(t) : null;
  const common = (n, J, L, R, extra = {}) => kidPerson(this, A[n], J, t, cam, {
    style: styleFor(n, t), styleAt: (tt) => styleFor(n, tt), gait: (w) => gaitFor(n, A[n], w), seatH: (tt) => (bedPh(n, tt) >= 0 ? SEATH[n] : n === 'susy' ? 0.12 : n === 'nelly' ? 0.16 : 0.1), seatReach: 0.8, grip: () => 0.28, gaze: (P, tt) => gazeTarget(this, P, tt, LOOK[n], cam),
    left: bedHands(n, 'Left', L), right: bedHands(n, 'Right', R),
    sigh: (tt) => { const ph = bedPh(n, tt); return ph >= 9.0 && tt < TW[n] ? 4 * sin(PI * clamp((ph - 9.0) / 0.8)) : 0; }, /* a contented sigh as she settles */
    palm: (tt, side, m) => ({ posy: POSY_PALM, johnny: JOHNNY_PALM, susy: SUSY_PALM, nelly: NELLY_PALM })[n][side](tt, side, m), ...extra,
  });
  // the pieces of the bed sequence every child shares (root override, seat, foot swing, crouch, lie rest) as functions of the phase
  const inBed = (n, tt) => bedPh(n, tt) >= 0;
  const bedOpts = (n) => ({
    bedRoot: (tt, hd) => { const ph = bedPh(n, tt); return ph < 0 ? null : bedRoot(n, A[n], ph, hd); },
    bedFoot: (tt, side, def) => {
      const ph = bedPh(n, tt); if (ph < 2.3) return null; const m = side === 'Left' ? 1 : -1; const P = A[n]; const b = BEDS[n];
      if (ph <= 4.2) { const kick = sin(ph * 4.3 + (m > 0 ? 0 : 1.9)) * 0.04 * pulse(ph, 3.1, 4.2, 0.3) + 0.012 * sin(ph * 9 + (m > 0 ? 0 : 2)) * pulse(ph, 2.2, 3.1, 0.3); return def.clone().add(P.dir(0, 0, 1).multiplyScalar(kick)).add(V(0, -hang(P) * ramp(ph, 2.3, 2.9) + abs(kick) * 0.3, 0)); }
      // the legs swing up onto the mattress one after the other while she leans back: from the dangling feet to straight legs along the bed (world targets that follow her hips)
      const r0 = bedRoot(n, P, 4.2, 0); const h = r0.heading; const lx = m * (P.hipX + 0.02); const lz = P.hipY * 0.8;
      const S = V(r0.p.x + lx * cos(h) + lz * sin(h), r0.p.y + P.ankle - hang(P), r0.p.z - lx * sin(h) + lz * cos(h));
      const yaw = b.yaw; const lat = V(cos(yaw), 0, -sin(yaw)).multiplyScalar(m * P.hipX); const head = V(-sin(yaw), 0, -cos(yaw));
      const rn = bedRoot(n, P, ph, 0); const hipsNow = rn.p.clone().addScaledVector(V(sin(rn.pitch) * sin(rn.heading), cos(rn.pitch), sin(rn.pitch) * cos(rn.heading)), lerp(P.hipY, SEATH[n], rn.seat));
      const F = V(hipsNow.x, 0, hipsNow.z).addScaledVector(head, -(P.hipY - P.ankle) * 0.93).add(lat); F.y = b.top + P.ankle * 0.55 + 0.01;
      const u = side === 'Left' ? ramp(ph, 4.2, 5.3) : ramp(ph, 4.7, 5.8); const q = S.clone().lerp(F, u); q.y += 0.11 * sin(PI * u); return q;
    },
    bedFootK: (tt) => { const ph = bedPh(n, tt); return ph < 2.3 ? 0 : ramp(ph, 2.3, 2.7); },
    bedRest: (tt) => { const ph = bedPh(n, tt); return ph < 4.9 ? null : [BEDS[n].top + 0.006, ramp(ph, 4.9, 5.9)]; },
  });
  const S_ = (n) => bedOpts(n);
  // ---- Posy
  const pj = JOURNEYS.posy; const bo = S_('posy');
  const PX = PA; const pHug = pulse(t, PICK_T.teddy + 0.3, PICK_T.teddy + 4.0, 0.4);
  common('posy', pj, POSY_L, POSY_R, {
    root: (tt, root, hd, st) => {
      if (tt >= 7.5 && tt < 50.6) { // the stool: feet are planted on the steps, the body follows the feet
        const f = posyFeet(tt); const c = climbRoot(tt, tt < 49.4 ? P_L0 : P_L1, tt < 49.4 ? P_R0 : P_R1, tt < 49.4 ? P_UP : P_DOWN);
        const base = tt < 49.4 ? V(1.5, 0, -1.23) : V(1.5, 0, -1.6); const ctr = f.Left.clone().add(f.Right).multiplyScalar(0.5);
        const p = V(ctr.x, c.y, lerp(base.z, ctr.z, 1)); p.y = c.y + tipToe(tt) * 0.028; p.lerp(root, 1 - ramp(tt, 7.5, 7.95) * (1 - ramp(tt, 50.2, 50.6)));
        const wr = (a) => atan2(sin(a), cos(a)); const hk = ramp(tt, 7.5, 8.9) * (tt < 50.2 ? 1 : 0); return { p, heading: hd + wr(-1.88 - hd) * hk, walk: null }; // the turn toward Santa takes 1.4 s (a faster one spins the arms)
      }
      const r = bo.bedRoot(tt, hd); if (r) return { ...r, walk: null };
      if (tt >= PX - 0.2 && tt < PX + 6.5) { const rk = pulse(tt, PX + 3.2, PX + 6.0, 0.5); const fc = 0; /* v5: the turn to the teddy is a rate-limited turn of the journey (face key), not a blend: ramp() already eases, ease(ramp()) turned 150 degrees in 0.6 s */ return { p: root.clone().add(V(0, 0.025 * hit(tt, PX + 0.35, 0.4), 0)), heading: hd + wrap(0.4 - hd) * fc + sin((tt - PX) * 2.6) * 0.3 * rk, walk: st.walk }; } // a little rocking hug of the teddy, a bounce of surprise
      return null;
    },
    foot: (tt, side, def) => { if (tt >= 7.5 && tt < 50.6) { const f = posyFeet(tt)[side]; return f.clone().add(V(0, A.posy.ankle + tipToe(tt) * 0.028, 0)); } return bo.bedFoot(tt, side, def); },
    footK: (tt) => (tt >= 7.5 && tt < 50.6 ? ramp(tt, 7.5, 8.0) * (1 - ramp(tt, 50.0, 50.6)) : bo.bedFootK(tt)),
    seat: (tt) => { const ph = bedPh('posy', tt); return ph < 0 ? 0 : bedRoot('posy', A.posy, ph, 0).seat ?? 0; }, rest: (tt) => bo.bedRest(tt),
    crouch: (tt) => { const ph = bedPh('posy', tt); return (ph >= 0 ? pulse(ph, 1.3, 2.2, 0.3) * 0.1 : 0) + pulse(tt, PX + 0.9, PX + 2.4, 0.35) * 0.14; },
    toe: (tt) => tipToe(tt) * 0.55,
    lean: (tt) => whisperLean(tt) * (0.3 + 0.12 * tipToe(tt)) + pulse(tt, PX + 1.0, PX + 2.2, 0.3) * 0.42 + pulse(tt, PX + 3.0, PX + 5, 0.4) * 0.1,
    twist: (tt) => 0.07 * whisperLean(tt) * sin(tt * 1.7), // a little rocking while she whispers
    tilt: (tt) => 0.12 * pulse(tt, 9.5, 30, 0.8) + (inBed('posy', tt) ? 0.35 * ramp(bedPh('posy', tt), 5.8, 6.8) : 0) - pulse(tt, 79.4, 84, 0.5) * 0.1 + 0.12 * pulse(tt, PX + 2.4, PX + 5, 0.4),
    still: (tt) => (inBed('posy', tt) ? 0.6 : 0.55), yaw: () => 0, gazeK: (tt) => 1 - 0.5 * bedClosed('posy', tt),
    noGuard: (tt) => (tt > 74.4 && tt < 75.6),
  });
  const sing = mouth; const lipsClosed = bedClosed('posy', t) > 0.3 || (t >= 85.6);
  const wlk = whisperLean(t); const wk = clamp(wlk / 0.7); // v5: the whisper keeps 85% of the sung mouth (v4 55%: it read as no lip sync) and adds rounded 'oo' lips
  const sing2 = sing && wk > 0.01 ? (() => { const o = Object.fromEntries(Object.entries(sing).map(([k, v]) => [k, v * (1 - 0.15 * wk)])); const L = (sing.jawOpen || 0) / 0.34; if (L > 0.05) o.viseme_U = min(0.24, (o.viseme_U || 0) + 0.2 * L * wk); return o; })() : sing;
  A.posy.face(emote(calm(t, 6.3, { smile: 0.65 + 0.2 * pulse(t, 0.2, 8.0, 1.0), mouth: lipsClosed ? null : sing2, joy: max(pulse(t, 84.0, 88, 0.4) * 0.8, pulse(t, 28.0, 29, 0.3) * 0.4, pulse(t, 0.4, 7.6, 1.0) * 0.3), surprise: 0, closed: max(bedClosed('posy', t), pulse(t, 37.9, 39.0, 0.3)) }),
    { shy: wlk * 0.8, giggle: max(pulse(t, 28.6, 30.9, 0.25) * (0.5 + 0.5 * abs(sin(t * 7.5))), pulse(t, PX + 3.4, PX + 5.4, 0.3) * abs(sin((t - PX) * 6.5))), gasp: pulse(t, PX - 0.5, PX + 1.1, 0.25), glee: pulse(t, PX + 0.9, PX + 7.5, 0.5) * 0.85 }));
  this.openMouth?.(A.posy, pulse(t, PX - 0.3, PX + 0.8, 0.2) * 0.12);
  // ---- Johnny (8): boots on at the bench, door, porch, creep, skate loop, guard; own bed; the skates
  const JX = JA; const jb = S_('johnny');
  common('johnny', JOURNEYS.johnny, JOHNNY_L, JOHNNY_R, {
    root: (tt, root, hd, st) => {
      const s = tt < 14.4 ? 1 : 1 - ramp(tt, 14.4, 15.0); const wr = (a) => atan2(sin(a), cos(a));
      if (tt < 15.0) return { p: V(BENCH[0], 0, lerp(2.62, BENCH[2], s)), heading: hd + wr(PI - hd) * (1 - ramp(tt, 14.4, 15.0)), walk: null };
      { const r = jb.bedRoot(tt, hd); if (r) return { ...r, walk: null }; }
      { const dk = ramp(tt, 17.2, 17.9) * (1 - ramp(tt, 18.8, 19.4)) + ramp(tt, EX_JW2.a - 0.02, EX_JW2.a + 0.12) * (1 - ramp(tt, EX_JW2.b - 0.2, EX_JW2.b + 0.4)); if (dk > 0.001) return { p: root, heading: lerp(hd, 0, dk), walk: st.walk }; } // backwards on the door arc: body keeps facing the door (blended in and out)
      if (tt >= JX - 0.2 && tt < JX + 4.4) { const hop = 0.06 * hit(tt, JX + 0.3, 1.0) + 0.07 * hit(tt, JX + 1.5, 1.0); /* v7: two soft little hops (1 s each, 6-7 cm; v6 0.5 s, 13-15 cm) */ const turn = 0; /* v5: one calm rate-limited turn to the family by the journey's face key */ return { p: root.clone().add(V(0, hop, 0)), heading: hd + turn, walk: st.walk }; }
      return null;
    },
    seat: (tt) => { const ph = bedPh('johnny', tt); return ph < 0 ? (tt < 14.4 ? 1 : tt < 15.0 ? 1 - ramp(tt, 14.4, 15.0) : 0) : bedRoot('johnny', A.johnny, ph, 0).seat ?? 0; }, seatH: (tt) => (bedPh('johnny', tt) >= 0 ? SEATH.johnny : 0.26), seatReach: 0.9, rest: (tt) => jb.bedRest(tt),
    lean: (tt) => pulse(tt, 6.4, 14.2, 0.5) * 0.3 + (tt > 14.4 && tt < 15.3 ? 0.18 : 0) + pulse(tt, 31.2, 31.9, 0.2) * 0.2 + pulse(tt, 76.4, 77.8, 0.3) * 0.1 + pulse(tt, JX + 1.5, JX + 2.6, 0.25) * 0.3 + pulse(tt, JX + 3.2, JX + 4.4, 0.3) * 0.2,
    tilt: (tt) => (inBed('johnny', tt) ? -0.35 * ramp(bedPh('johnny', tt), 5.8, 6.8) : 0.03 * sin(tt * 0.7 + 2.2)), still: (tt) => (inBed('johnny', tt) ? 0.6 : 0.55),
    laugh: (tt) => laughK('johnny', tt) * abs(sin(tt * 9)),
    crouch: (tt) => { const ph = bedPh('johnny', tt); return (ph >= 0 ? pulse(ph, 1.3, 2.2, 0.3) * 0.1 : 0) + pulse(tt, 43.6, 45.2, 0.3) * 0.06 + hit(tt, JX - 0.1, 0.4) * 0.08 + hit(tt, JX + 0.75, 0.4) * 0.08 + pulse(tt, JX + 3.0, JX + 4.2, 0.3) * 0.05; },
    foot: (tt, side, def) => { if (tt > 35.1 && tt < 35.9) return def.clone().add(V(0, 0.07 * max(0, sin((tt - 35.1) * 14) * (side === 'Left' ? 1 : -1)), 0)); const air = hit(tt, JX + 0.3, 0.5) + hit(tt, JX + 1.0, 0.5); if (air > 0.01) return def.clone().add(V(0, 0.03 * air, 0)).add(A.johnny.dir(0, 0, 1).multiplyScalar((side === 'Left' ? 0.03 : -0.02) * air)); return jb.bedFoot(tt, side, def); }, // two stamps; hops
    footK: (tt) => (tt > 35.1 && tt < 35.9 ? 1 : max(hit(tt, JX + 0.3, 0.5), hit(tt, JX + 1.0, 0.5), jb.bedFootK(tt))),
  });
  A.johnny.face(emote(calm(t, 2.2, { mouth: this.mouthKid?.johnny(t) ?? null, smile: 0.62, joy: max(laughK('johnny', t), pulse(t, 31.0, 33.0, 0.4) * 0.6, pulse(t, EX_JD + 1.0, EX_JD + 3.5, 0.4)), surprise: pulse(t, 45.2, 46.0, 0.2), closed: bedClosed('johnny', t) }),
    { gasp: pulse(t, JX - 0.4, JX + 0.5, 0.2), squeal: pulse(t, JX + 0.3, JX + 1.8, 0.2) * (0.6 + 0.4 * abs(sin((t - JX) * 8))), glee: pulse(t, JX + 1.5, JX + 8.0, 0.6) * 0.9, pride: pulse(t, JX + 2.6, JX + 4.5, 0.5) }));
  // ---- Susy (5): sock-doll on the bed (0-22 s), window, doorway, creep, row, rocks, hugs; own bed; the dolly
  const SX = SA; const sb = S_('susy');
  common('susy', JOURNEYS.susy, SUSY_L, SUSY_R, {
    root: (tt, root, hd, st) => {
      if (tt < 22.6) { const up = 1 - ramp(tt, 22.0, 22.6); return { p: V(BED_SEAT[0], 0, BED_SEAT[2]).lerp(V(BED_EDGE[0], BED_EDGE[1], BED_EDGE[2]), up), heading: PI / 2, walk: null }; }
      const r = sb.bedRoot(tt, hd); if (r) return { ...r, walk: null };
      if (tt >= SX - 0.2 && tt < SX + 8.0) { const hop = 0.025 * (hit(tt, SX + 0.35, 0.7) + hit(tt, SX + 1.2, 0.7)); const spin = ramp(tt, SX + 3.8, SX + 7.8) * 2 * PI * -1; /* a slow twirl of joy, 4 s (90 deg/s, v6 2.4 s) */ const fc = 0; return { p: root.clone().add(V(0, hop, 0)), heading: hd + wrap(-0.35 - hd) * fc + spin, walk: tt < SX + 5.2 ? st.walk : null }; }
      return null;
    },
    seat: (tt) => { if (tt < 22.6) return 1 - ramp(tt, 22.0, 22.6); const ph = bedPh('susy', tt); return ph < 0 ? 0 : bedRoot('susy', A.susy, ph, 0).seat ?? 0; }, seatH: (tt) => (bedPh('susy', tt) >= 0 ? SEATH.susy : 0.12), seatReach: 0.85, rest: (tt) => sb.bedRest(tt),
    lean: (tt) => pulse(tt, 6.4, 20.5, 0.8) * 0.25 + pulse(tt, SX + 1.2, SX + 2.6, 0.3) * 0.4 + pulse(tt, SX + 2.8, SX + 4.4, 0.3) * 0.12,
    tilt: (tt) => (inBed('susy', tt) ? 0.3 * ramp(bedPh('susy', tt), 5.8, 6.8) : 0) + 0.05 * sin(tt * 0.9) + pulse(tt, 36.9, 39.2, 0.5) * 0.12 + pulse(tt, SX + 2.6, SX + 5, 0.4) * 0.14,
    still: (tt) => (inBed('susy', tt) ? 0.6 : 0.55), laugh: (tt) => laughK('susy', tt) * abs(sin(tt * 9)), twist: (tt) => 0.08 * pulse(tt, 25.6, 33.0, 0.8) * sin(tt * 3.1),
    crouch: (tt) => { const ph = bedPh('susy', tt); return (ph >= 0 ? pulse(ph, 1.3, 2.2, 0.3) * 0.1 : 0) + pulse(tt, SX + 1.2, SX + 2.8, 0.3) * 0.13 + hit(tt, SX + 0.35, 0.3) * 0.03; },
    foot: (tt, side, def) => sb.bedFoot(tt, side, def), footK: (tt) => sb.bedFootK(tt),
  });
  A.susy.face(emote(calm(t, 8.7, { mouth: this.mouthKid?.susy(t) ?? null, smile: 0.62, joy: max(laughK('susy', t), pulse(t, 25.6, 33.0, 0.6) * 0.4, pulse(t, 71.2, 72.8, 0.4) * 0.5, pulse(t, EX_JD + 1.0, EX_JD + 3.5, 0.4)), surprise: pulse(t, 45.2, 46.0, 0.2), closed: bedClosed('susy', t) }),
    { gasp: pulse(t, SX - 0.4, SX + 0.3, 0.15), squeal: pulse(t, SX + 0.1, SX + 1.8, 0.15) * (0.7 + 0.3 * abs(sin((t - SX) * 9))), glee: pulse(t, SX + 1.6, SX + 8, 0.6) * 0.85, pride: pulse(t, SX + 3.5, SX + 5.5, 0.4) * 0.5 }));
  // ---- Nelly (6.5): kitchen, bench, kitchen, hearth; own bed; the book
  const NX = NA; const nb = S_('nelly');
  const nSeat = (tt) => (tt >= 24.5 && tt < 29.8 ? ramp(tt, 25.0, 25.8) * (1 - ramp(tt, 27.9, 28.6)) : tt >= 56.8 && tt < NL ? ramp(tt, 57.0, 57.6) * (1 - ramp(tt, NL - 0.4, NL)) : 0);
  const nFloor = ease(ramp(t, NX + 3.0, NX + 3.9)) * (1 - ease(ramp(t, NX + 6.2, NX + 6.9)));
  common('nelly', JOURNEYS.nelly, NELLY_L, NELLY_R, {
    root: (tt, root, hd, st) => {
      if (tt >= 25.0 && tt < 29.9) return { p: root.clone().lerp(V(-3.35, 0, 1.45), ramp(tt, 25.0, 25.8) * (1 - ramp(tt, 27.9, 28.6))), heading: hd, walk: null };
      if (tt >= 57.2 && tt < NL) return { p: V(HEARTH_SEAT[0], 0, HEARTH_SEAT[2]), heading: 0, walk: null };
      const r = nb.bedRoot(tt, hd); if (r) return { ...r, walk: null };
      if (tt >= NX - 0.2 && tt < NX + 7.4) { const turn = 0; return { p: root, heading: hd + turn, walk: null }; }
      return null;
    },
    seat: (tt) => { const ph = bedPh('nelly', tt); return ph < 0 ? max(nSeat(tt), nFloor) : bedRoot('nelly', A.nelly, ph, 0).seat ?? 0; }, seatH: (tt) => (bedPh('nelly', tt) >= 0 ? SEATH.nelly : 0.16), seatReach: 0.8, rest: (tt) => nb.bedRest(tt),
    lean: (tt) => pulse(tt, 26.0, 29.2, 0.5) * 0.12 + pulse(tt, 42.4, 43.2, 0.3) * 0.1 + pulse(tt, NX + 1.0, NX + 2.4, 0.3) * 0.38 + pulse(tt, NX + 4.0, NX + 6.0, 0.4) * 0.15,
    tilt: (tt) => (inBed('nelly', tt) ? 0.45 * ramp(bedPh('nelly', tt), 5.8, 6.8) : 0) + 0.03 * sin(tt * 0.6 + 4) + pulse(tt, NX + 5.0, NX + 7.5, 0.4) * 0.1,
    still: (tt) => (inBed('nelly', tt) ? 0.6 : 0.55), laugh: (tt) => laughK('nelly', tt) * abs(sin(tt * 9)), nod: (tt) => -0.18 * pulse(tt, 42.5, 43.4, 0.3) + 0.14 * pulse(tt, NX + 3.9, NX + 6.4, 0.4),
    crouch: (tt) => { const ph = bedPh('nelly', tt); return (ph >= 0 ? pulse(ph, 1.3, 2.2, 0.3) * 0.1 : 0) + pulse(tt, NX + 1.0, NX + 2.6, 0.35) * 0.13; },
    foot: (tt, side, def) => nb.bedFoot(tt, side, def), footK: (tt) => nb.bedFootK(tt),
  });
  A.nelly.face(emote(calm(t, 4.1, { mouth: this.mouthKid?.nelly(t) ?? null, smile: 0.5, joy: max(laughK('nelly', t), pulse(t, EX_JD + 1.0, EX_JD + 3.5, 0.4) * 0.8), surprise: max(pulse(t, 45.2, 46.0, 0.2), pulse(t, 42.4, 43.0, 0.2), pulse(t, 67.6, 68.4, 0.2)), squint: 0.12 * pulse(t, 14.4, 17.8, 0.5) + 0.1 * pulse(t, 69.4, 71.2, 0.4), closed: bedClosed('nelly', t) }),
    { gasp: pulse(t, NX - 0.3, NX + 0.8, 0.3) * 0.55, shy: pulse(t, NX + 0.4, NX + 3.6, 0.5), pride: pulse(t, NX + 3.9, NX + 5.2, 0.4) * 0.5, glee: pulse(t, NX + 5.0, NX + 9.0, 0.5) * 0.95 }));
  for (const n of ['posy', 'johnny', 'susy', 'nelly']) blanketPose(this, n, A[n], t);
}

// ------------------------------------------------------------------ pets
const PET_REST = new WeakMap();
function petSetup(A) {
  if (PET_REST.has(A)) return PET_REST.get(A);
  const R = A.restPos; const info = { H: A.H, paw: {}, stand: R.Hips.y };
  for (const [leg, up, lwr, paw] of [['FL', 'FrontLegL', 'FrontLwrL', 'FrontPawL'], ['FR', 'FrontLegR', 'FrontLwrR', 'FrontPawR'], ['RL', 'RearUprL', 'RearLwrL', 'RearPawL'], ['RR', 'RearUprR', 'RearLwrR', 'RearPawR']]) info.paw[leg] = { up, lwr, paw, rest: R[paw].clone() };
  PET_REST.set(A, info); return info;
}
const sniffPulse = (t, a, b) => pulse(t, a, b, 0.25);
/** a four-legged friend. o = { state (Journey state), root (override position), heading, lie, curl, sit, look, wag, sleep, extras... } */
function petPose(A, J, t, o) {
  const info = petSetup(A); const H = info.H; const state = J.at(t);
  const walkRaw = state.walk && state.walk.w.len > 0.1 ? state.walk : null;
  const walk = o.noWalk ? null : walkRaw; const s = walk ? walk.s : 0; const len = walk ? walk.w.len : 1;
  const kWalk = walk ? clamp(min(s, len - s) / 0.1) : 0; const speed = walk ? len / (walk.w.b - walk.w.a) : 0;
  const lie = clamp(o.lie || 0); const sit = clamp(o.sit || 0) * (1 - lie); const curl = clamp(o.curl || 0) * lie;
  const root = o.root ? o.root.clone() : state.p.clone(); const heading = o.heading ?? state.heading;
  const C = H * lerp(0.9, 1.3, clamp((speed - 0.3) / 0.9)); /* v7: a slow, long, relaxed pet stride (v6 0.5-0.85 H gave 3-4 leg cycles per second); */ // distance per leg cycle (stance paw moves back exactly as fast as the body goes forward)
  const u = walk ? s / C : 0; const beta = 0.58;
  const trot = clamp((speed - 0.5) / 0.6);
  const bob = walk ? sin(PI * u * 2) ** 2 * H * (0.008 + 0.012 * trot) * ease(kWalk) : 0; /* v8: sin^2 (v7 abs(sin) had a cusp at every paw change) */
  const breath = sin(t * (o.sleep ? 1.7 : 2.4) + H * 7) * (o.sleep ? 1 : 0.5);
  root.y += -lie * H * 0.19 + sit * H * 0.03 + bob + (o.hop || 0) + breath * 0.004 * (lie > 0.5 ? 1 : 0);
  const pitch = (o.pitch || 0) - sit * 0.42 + (o.tilt || 0);
  A.reset(); A.holder.position.copy(root); A.holder.rotation.set(pitch, heading + (o.shake ? o.shake * 0.12 : 0), o.roll || 0, 'YXZ'); A.holder.scale.setScalar(1); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
  const pawAnim = o.pawAnim || {};
  for (const [side, m] of [['L', 0], ['R', PI]]) {
    A.turn(`FrontLeg${side}`, -lie * 1.25 + sit * 0.42 + (pawAnim[`F${side}`] || 0), 0, 0); A.turn(`FrontLwr${side}`, -lie * 0.25 + (pawAnim[`FW${side}`] || 0), 0, 0);
    A.turn(`RearUpr${side}`, -lie * 1.3 - sit * 0.85 + (pawAnim[`R${side}`] || 0), 0, 0); A.turn(`RearLwr${side}`, lie * 0.5 + sit * 1.35, 0, 0); A.turn(`RearPaw${side}`, -sit * 0.1 - lie * 0.4, 0, 0); void m;
  }
  // spine: curl into a loaf, wiggle, shake, walk wave
  const cur = curl * 0.5; const wig = o.wiggle || 0; const shk = o.shake || 0;
  A.turn('Hips', (o.hipsPitch || 0) + breath * 0.004, wig * sin(t * 18) * 0.22 + shk * 0.3 * sin(t * 44) * 0.8 + cur * 0.3, 0);
  A.turn('Spine', (o.chestDown || 0) * 0.5, cur * 0.55 - shk * 0.35 * sin(t * 44 + 0.6) + (walk ? sin(PI * u * 2) * 0.05 * kWalk : 0), 0);
  A.turn('Chest', (o.chestDown || 0) * 0.6 + breath * 0.012, cur * 0.5 + shk * 0.35 * sin(t * 44 + 1.2) + (walk ? -sin(PI * u * 2) * 0.05 * kWalk : 0), 0);
  const dip = o.dip || 0; const sneeze = o.sneeze || 0;
  A.turn('Neck', sit * 0.3 + lie * 0.15 + dip * 0.55 + curl * 0.15 + sneeze * 0.0 + (o.sleep ? 0.25 : 0) + sin(t * 2.2 + H * 9) * 0.015, curl * 0.6 + shk * 0.2 * sin(t * 44 + 2), 0);
  if (o.look && !o.sleep) A.look(o.look, 0.8 * (1 - lie * 0.6) * (1 - dip * 0.5));
  A.turn('Head', (o.sleep ? 0.2 : 0) + dip * 0.35 + sneeze * 0.0 + (o.headNod || 0), (held(t, H * 20, 2.6) * 0.12 + (o.headYaw || 0)) * (o.sleep ? 0.2 : 1), held(t, H * 33, 3.4) * 0.12 * (o.sleep ? 0.2 : 1) + (o.headRoll || 0));
  const ear = (side, k) => A.turn(`Ear${side}`, 0, 0, k);
  const flick = bumps(t, [7.3, 19.6, 48.2, 66.4, 92.5, 143.1, 160.4].map((x) => x + H * 3), 0.25);
  ear('L', flick * 0.35 * (o.sleep ? 0.3 : 1) + dip * -0.2 + shk * 0.2 * sin(t * 44)); ear('R', -flick * 0.1 + dip * 0.2 - shk * 0.2 * sin(t * 44));
  const wag = o.wag ?? 0.3; const thump = o.thump || 0;
  for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, thump * 0.45 * max(0, sin(t * 11)) * (i === 1 ? 1 : 0.4), sin(t * (4 + wag * 6) - i * 0.7) * 0.28 * wag * (1 - (o.sleep ? 0.8 : 0)) + curl * 0.5 * (i / 3) + (o.tailTuck || 0) * 0.3, 0);
  // legs: planted paws while walking (diagonal pairs: FL+RR and FR+RL), stance paw moves back exactly as fast as the body goes forward
  if (kWalk > 0.001 || o.pawsPlanted) {
    A.holder.updateMatrixWorld(true);
    for (const [leg, ph] of [['FL', 0], ['RR', 0], ['FR', 0.5], ['RL', 0.5]]) {
      const p = info.paw[leg]; const x = (((u + ph) % 1) + 1) % 1; let z; let lift = 0;
      if (x < beta) z = C * beta * 0.5 * (1 - 2 * x / beta); else { const q = (x - beta) / (1 - beta); z = -C * beta * 0.5 + C * beta * ease(q); lift = sin(PI * q) * H * (0.055 + 0.025 * trot); }
      const stride = (leg[0] === 'F' ? 1 : 1) * (1 - 0.0);
      const local = p.rest.clone(); local.z += z * stride * kWalk; local.y += lift * kWalk;
      const w = A.holder.localToWorld(local.clone()); w.y = max(root.y - bob - breath * 0.004 * 0 + p.rest.y * 0 + 0, w.y);
      // the ground is where the holder stands: keep the paw on it, lifting only by `lift`
      w.y = (state.p.y + p.rest.y) + lift * kWalk + (o.footLift || 0);
      const cur = A.pos(p.paw); const target = cur.clone().lerp(w, kWalk);
      A.ik(p.up, p.lwr, p.paw, target, A.dir(0, 0, 1));
    }
  }
  // contact: whatever the pose (sit, lie, bow, roll, stand) the lowest vertex of the pet rests exactly on its surface; carried pets and walking paws (IK-planted) are left alone
  if (!o.carried) { const restW = (1 - kWalk) * (1 - clamp((o.hop || 0) / 0.03)); if (restW > 0.001) restOn(A, o.surface ?? 0, restW); }
  // face: eyes shut asleep, soft smile, jaw for panting
  const shut = max(o.sleep ? 1 : 0, blinks(t, H * 17), o.eyesShut || 0);
  A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2 + (o.sleep ? 0.2 : 0), cheekSquintRight: 0.2 + (o.sleep ? 0.2 : 0), jawOpen: (o.jaw || 0) + (!o.sleep && wag > 0.8 ? 0.2 : 0) });
  return { state, walk: walkRaw, kWalk };
}

/** the pets at t (call with `this` = the stage) */
export function posePets(t, cam) {
  CTX = this; const A = this.actors; const P = this.pets;
  const sk = this.mouth; void sk;
  // ---- Pepper: the dog. Asleep in the basket, up to Santa's boot, shushed, follows Johnny out and back in, snow shake, to the basket, asleep through the peak, morning play, last out of the door, rolls in the snow
  const J = JOURNEYS.pepper; const pst = J.at(t); const basket = V(-0.3, 0, -2.5);
  const outside = (t >= 25.4 && t < 31.6);
  const inBasket = t < 10.2 || t >= 52.0 && t < (154.8 + PD);
  const wakeSit = t >= (154.8 + PD) && t < (159.8 + PD);
  const pLie = inBasket ? (t < 2.2 ? 1 : t < 10.2 ? 1 - 0.0 * ramp(t, 2.2, 3) : t < 52 ? 1 : (t < (154.8 + PD) ? 1 : 0)) : 0;
  const lieHead = t >= 2.2 && t < 10.2 ? 0.55 : 1; // head up while Santa settles (the body still lies)
  const circle = pulse(t, 52.2, 55.2, 0.2);
  const sneezeAt = 32.6; const sneeze = hit(t, sneezeAt, 0.45); const shakeA = hit(t, 35.4, 0.8);
  const sniff = sniffPulse(t, 14.7, 15.3); const sitK = max(pulse(t, 15.3, 17.4, 0.4), pulse(t, 25.4, 31.6, 0.6) * 0.8, pulse(t, 39.6, 44.9, 0.6) * 0.9, pulse(t, 166.8, EX_JD + 3.8, 0.6), wakeSit ? 0.0 : 0);
  const PEP_X = JOURNEYS.pepper.walks[JOURNEYS.pepper.walks.length - 1].b; const rollK = pulse(t, PEP_X + 0.2, PEP_X + 2.4, 0.2); const rollAng = ramp(t, PEP_X + 0.4, PEP_X + 1.9) * 2 * PI; /* v7: rolls in the snow only once she has walked out (after 180 s: the film ends first) */
  let rootP = null; let heading = null; let hop = 0;
  if (inBasket) { rootP = basket.clone(); }
  if (t >= 52.0 && t < 55.8) { heading = pst.heading + circle * (t - 52.2) * 2.4; } // turns around twice before lying down
  const play = pulse(t, (154.8 + PD), (159.4 + PD), 0.4); const bowK = pulse(t, (155.2 + PD), (157.0 + PD), 0.4) * (0.5 + 0.5 * sin(t * 6)) * 0.5 + pulse(t, (158.0 + PD), (159.6 + PD), 0.3) * 0.3;
  if (t >= (154.8 + PD) && t < (159.8 + PD)) { rootP = V(-0.5, 0, -1.95); heading = -0.4 + 0.4 * sin(t * 1.4); hop = max(0, sin(t * 4)) * 0.05 * play; }
  const peakOut = t >= 80.7 && t < 85.5;
  const pepSleep = (t >= 56 && t < (153.4 + PD)) || t < 2.2 ? 1 : 0;
  const stillSit = sitK > 0.5 && !pst.walk;
  const look = t < 12 ? V(0.7, 0.3, -1.3) : t < 91 ? santaHeadOf(this) : V(2.5, 0.2, -1.2);
  petPose(P.pepper, J, t, {
    root: rootP, heading, hop, surface: inBasket ? 0.095 : 0,
    lie: pLie * (t >= (154.8 + PD) ? 0 : 1) * (1 - wakeSit * 0) * (t >= 56 && t < (153.4 + PD) ? 1 : lieHead), curl: pepSleep ? 1 : 0.3 * pLie, sit: stillSit ? sitK : 0, sleep: pepSleep && !peakOut ? 1 : pepSleep, look: pepSleep ? null : look,
    dip: sniff * 0.9 + (t >= 12.2 && t < 14.7 ? 0.25 : 0) * 0 + pulse(t, 38.9, 44.9, 0.6) * 0.0, wag: 0.3 + 0.5 * max(pulse(t, 14.6, 16.0, 0.3), pulse(t, (154 + PD), (163 + PD), 0.5), pulse(t, 133.4, 137, 0.4)) + 0.3 * pulse(t, 170, 178, 0.5),
    shake: shakeA, sneeze, thump: t >= 126.6 && t < 129 ? hit(t, 126.6, 2.2) : 0, chestDown: bowK * 0.9, tilt: sneeze * -0.05 + (rollK ? 0 : 0),
    headNod: sneeze * (t > sneezeAt ? 0.0 : 0) - (sneeze > 0 ? 0.35 * ramp(t, 32.2, 32.55) * (1 - ramp(t, 32.6, 32.9)) : 0) + sneeze * 0.5 * ramp(t, 32.6, 32.8) * (1 - ramp(t, 32.8, 33.2)),
    roll: rollK * rollAng, pawAnim: rollK ? { FL: sin(t * 12) * 0.5, FR: -sin(t * 12) * 0.5, RL: sin(t * 12 + 1) * 0.5, RR: -sin(t * 12 + 1) * 0.5 } : (t >= 126.0 && t < 126.6 ? {} : undefined),
    headYaw: pulse(t, 124.4, 126.8, 0.4) * 0.3, tailTuck: pepSleep ? 1 : 0, eyesShut: 0, jaw: pulse(t, (154.8 + PD), (160.0 + PD), 0.5) * 0.15 + pulse(t, 165, 173, 0.5) * 0.15,
  });
  P.pepper.holder.visible = true;
  void outside;
  // ---- Snowdrop: the kitten. Chair wash, listens, hops down, follows Nelly, hearth, pounce with a wiggle, kneads and curls in her lap, carried to bed, morning at her feet
  const SJ = JOURNEYS.snowdrop; const sst = SJ.at(t);
  const nelly = A.nelly; const off = (x, y, z) => nelly.dir(x, y, z).multiplyScalar(Math.hypot(x, y, z)); // (Actor.dir is a UNIT vector: v2 used it as a 1 m offset and the cat floated 0.9 m in front of Nelly)
  const lapGeo = () => { const h = nelly.pos('Hips'); const kn = nelly.pos('LeftLeg').lerp(nelly.pos('RightLeg'), 0.5); return { p: h.clone().lerp(kn, 0.5), top: max(h.y, kn.y) + 0.054 }; }; /* v5: the lap is her thighs: the cat's belly rests on them (thigh capsule radius 0.05) */
  const armTop = () => min(nelly.pos('LeftHand').y, nelly.pos('RightHand').y) + 0.026; /* the forearms under her */
  const arms = () => nelly.pos('LeftHand').lerp(nelly.pos('RightHand'), 0.5).add(off(0, 0.03, 0.02));
  const onChair = t < 29.9; const washK = onChair ? max(pulse(t, 6, 12.5, 0.8), pulse(t, 15.0, 19.4, 0.8)) : 0;
  const listen = pulse(t, 26.0, 29.4, 0.6);
  const hopDown = hit(t, 29.9, 0.6) * 0.12;
  const lapAt = 73.2; const toLap = ramp(t, 73.2, 74.0); const fromLap = 0;
  const TAn = TA.nelly; const carried = t >= 74.0 && t < TAn; const onBed = t >= TAn && t < SNOW_TROT.a; const bedB = BEDS.nelly;
  const wiggleK = pulse(t, 69.4, 70.4, 0.15); const pounce = hit(t, 70.4, 0.5);
  let sRoot = null; let sHeading = null; let sLie = 0; let sSit = 0; let sCurl = 0; let sSleep = 0; let sHop = 0; let sLook = null; let sPitch = 0;
  if (onChair) { sRoot = V(-3.95, 0.3, 2.05); sHeading = PI / 2; sSit = 1; sLook = t < 6 ? null : V(-3.4, 0.4, 1.6); }
  else if (t >= 30.5 && t < 41.5) { sLook = null; }
  else if (t >= 41.5 && t < 69.4) { sSit = 0.85 * (1 - pulse(t, 45, 47, 0.5) * 0.0); sRoot = V(1.8, 0.12, -2.18); sHeading = lerp(0, -0.6, ramp(t, 44, 46)); sLook = t > 60 ? V(2.6, 0.5, -1.9) : V(2.3, 0.6, -1.9); }
  else if (t >= 69.4 && t < 72.4) { const k = ramp(t, 70.4, 70.9); sRoot = V(1.8, 0.12, -2.18).lerp(V(PAGE_LAND[0], 0.12, PAGE_LAND[2] - 0.0), k).add(V(0, sin(PI * clamp((t - 70.4) / 0.5)) * 0.16, 0)); sHeading = -0.1 - 0.2 * k; sSit = 0.0; sLook = V(PAGE_LAND[0], 0.05, PAGE_LAND[2]); sPitch = pounce * 0.3; }
  if (t >= 70.9 && t < 72.4) { sRoot = V(PAGE_LAND[0], 0.12, PAGE_LAND[2]); sSit = 0.7; }
  let sSurf = null;
  if (t >= 73.2 && t < TAn) { // v5: the cat jumps from the hearthstone onto Nelly's lap (73.3-74.1), lies on her thighs, is lifted into her arms (83.4-84.4) and carried; her belly is pinned on a real support every frame
    const lg = lapGeo(); const F = V(2.45, 0.12, -2.18); const kJ = ease(ramp(t, 73.3, 74.1)); const kA = ease(ramp(t, NL - 1.2, NL - 0.4)); sHeading = lerp(0.0, nelly.holder.rotation.y, kJ);
    sLie = kJ; sCurl = kJ; sSleep = kJ > 0.95 ? 1 : 0; sSit = 0.7 * (1 - kJ); sLook = kJ < 0.95 ? V(3.0, 0.3, -2.0) : null;
    if (t < 74.1) { sRoot = F.clone().lerp(V(lg.p.x, 0, lg.p.z), kJ); sSurf = lerp(0.12, lg.top, kJ) + 0.1 * sin(PI * kJ); }
    else { const a2 = arms(); sRoot = V(lg.p.x, 0, lg.p.z).lerp(V(a2.x, 0, a2.z), kA); sSurf = lerp(lg.top, armTop(), kA); }
  }
  if (onBed) { // hops from Nelly's arms onto the foot of her bed, curls up and sleeps there until Nelly wakes
    const k = ramp(t, TAn, TAn + 0.9); const from = arms(); const to = V(...SNOW_BED); sRoot = from.lerp(to, ease(k)); sSurf = lerp(armTop(), bedB.top + 0.01, ease(k)) + 0.14 * sin(PI * k); sHeading = lerp(nelly.holder.rotation.y, 2.4, k); sLie = k > 0.9 ? 1 : 0; sCurl = 1; sSleep = k > 0.95 ? 1 : 0; sSit = k > 0.9 ? 0 : 0.4; sHop = 0;
  }
  if (t >= SNOW_ARRIVE) { const q = t - SNOW_ARRIVE; sRoot = V(...SNOW_RUG); sHeading = lerp(-0.6, -2.2, ramp(q, 0.6, 1.6)); sSit = (1 - ramp(q, 1.0, 2.4)) * 0.8; sLook = V(2.6, 0.3, -1.7); sLie = ramp(q, 1.0, 2.4); sCurl = 1; sSleep = 0; if (q > 0.4) sLook = V(-0.74, 0.1, -2.1); /* v7: she spots her yarn ball by the basket */ }
  // the walk of Journey and the lap/carry/morning overrides never overlap
  const moveOverride = !!sRoot && !(t >= 30.5 && t < 41.5) && !(t >= 72.4 && t < 73.2) && !onChair;
  void bedB;
  const sNoWalk = moveOverride || onChair;
  const sk2 = onChair ? 0 : 1; void sk2;
  petPose(P.snowdrop, SJ, t, {
    carried: false, surface: sSurf ?? (onChair ? 0.338 : onBed && t >= TAn + 0.9 ? bedB.top + 0.01 : (t >= 44.8 && t < 72.4) || (t >= 70.4 && t < 74.0) || t >= SNOW_ARRIVE ? 0.12 : 0),
    root: onChair || moveOverride ? sRoot : undefined, heading: onChair || moveOverride ? sHeading : undefined, noWalk: sNoWalk, hop: hopDown,
    lie: sLie || (listen * 0.9), curl: sCurl || listen * 0.4, sit: onChair ? (1 - listen * 0.7) : sSit, sleep: sSleep || (t < 2.2 ? 1 : 0), look: sSleep ? null : sLook, pitch: sPitch,
    dip: washK * 0.6 + wiggleK * 0.5, wag: 0.25 + 0.3 * pulse(t, 154.4, 164, 0.5), wiggle: wiggleK, chestDown: wiggleK * 0.7 + pounce * 0.3, headYaw: washK * 0.35, headNod: 0,
    pawAnim: washK > 0.05 ? { F: 0, FL: -washK * (0.9 + 0.25 * sin(t * 7)) } : (t >= 74.6 && t < NL - 0.3 ? { FL: 0.4 * sin(t * 5), FR: 0.4 * sin(t * 5 + PI) } : undefined),
    jaw: washK * 0.12, eyesShut: listen * 0.6 + (t >= 74.0 && t < 153 ? 1 : 0) * 0 + (washK > 0.2 ? 0.5 : 0) * 0,
  });
  P.snowdrop.holder.visible = true;
  void fromLap; void lapAt; void carried; void sLie; void sNoWalk; void toLap;
}
const santaHeadOf = (S) => S.actors.santa.headPoint();

// ------------------------------------------------------------------ anchors for the prop code (world positions, valid after poseChildren/posePets of the same frame)
export function kidAnchors(stage, t) {
  const A = stage.actors; const P = stage.pets;
  const mid = (Q) => Q.pos('LeftHand').lerp(Q.pos('RightHand'), 0.5);
  const palm = (Q, side) => Q.pos(`${side}Hand`).lerp(Q.pos(`${side}HandIndex1`), 0.9);
  const hands = (Q) => ({ left: palm(Q, 'Left'), right: palm(Q, 'Right'), mid: mid(Q) });
  const johnny = A.johnny; const knob = knobAt(t);
  return {
    posyHands: hands(A.posy), susyHands: hands(A.susy), nellyHands: hands(A.nelly), johnnyHands: hands(A.johnny),
    johnnyBootHand: palm(johnny, 'Right'),                     // reaches down to the boot while he pulls it on (6.2-14.5)
    nellyBookHand: palm(A.nelly, 'Left'),                      // holds the old book (reading 24.3-30.4, hearth 66.7-73.2, new book 159-165)
    nellyCookieHand: palm(A.nelly, 'Right'),                   // the bitten cookie (154.6-166)
    johnnyCarrotHand: palm(johnny, 'Right'),                   // carrot from the bench (14.85) to the bucket (31.6)
    johnnyLanternHand: palm(johnny, 'Left'),                   // lantern 16.2-33.4
    susyDollHands: hands(A.susy), posyTeddyHands: hands(A.posy), posyMittenHand: mid(A.posy),
    doorKnob: knob, doorAngle: doorAngle(t), doorHinge: V(HINGE[0], 0, HINGE[1]),
    carrotSpot: V(-0.5, 0.3, 2.95),                            // where Nelly leaves the carrot on the bench (12.5-13.5), Johnny takes it at 14.85
    bucketSlot: V(-1.35, 0.42, 4.1), pageLand: V(PAGE_LAND[0], 0.02, PAGE_LAND[2]),
    snowdropPos: P.snowdrop.holder.position.clone(), pepperPos: P.pepper.holder.position.clone(),
    flags: {
      johnnyHoldingCarrot: t >= 14.85 && t < 31.7, johnnyHoldingLantern: t >= 17.3 && t < 33.6, nellyHoldingCarrot: t >= 7.3 && t < 12.6,
      susyHoldingSockDoll: t >= 0 && t < TA.susy + 9.67 || t >= SA - 0.1 && t < SA + 1.4, susyDollOnBed: t >= TA.susy + 9.67 && t < SA - 0.1, susyDollOnShoulder: t >= 36.7 && t < 39.4,
      susyHoldingDolly: t >= SA + 4.9, posyHoldingTeddy: t >= PA - 5.6, nellyHoldingBook: (t >= 26.0 && t < 29.2) || (t >= 66.7 && t < 73.2) || t >= NA + 5.9,
      nellyHoldingCookie: t >= NA - 1.4 && t < 168, johnnyHoldingSkates: t >= JA + 2.1, posyHoldingMitten: t >= 80.6 && t < 85.7, nellyCarryingSnowdrop: t >= 74.0 && t < TA.nelly - 1.4,
      doorOpen: doorAngle(t) > 0.1, posyOnStool: t >= 8.6 && t < 49.6, posyLying: t >= TA.posy + 5.9 && t < TM.posy + 10.0, susyInBed: t >= TA.susy + 8.3 && t < TM.susy + 7.4, johnnyOnBench: t < 14.8 || (t >= TA.johnny + 1.55 && t < TM.johnny + 9.2),
    },
  };
}
