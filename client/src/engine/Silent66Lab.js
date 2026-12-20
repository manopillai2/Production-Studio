// Episode 66 "Silent Night": where everyone is and how the body is posed. Walking and standing come from the shared motion package v2
// (MotionCast: captured gait, foot lock); sitting, kneeling and getting up are pure posture functions on the package's posture skill
// (planted feet, hips over the seat). Every person has a timeline of tracks; a short cross-fade joins two tracks (never across a cut).
// New movement in this film: untested; v1 is its first review.
import * as THREE from 'three';
import { MotionCast, posture } from './motion/v2/index.js';
import { peek } from './motion/v2/skills/peek66.js';

const { max, min, sin, cos, PI } = Math; export const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const span = (t, a, b) => mj((t - a) / (b - a));

export const PROFILE = { glory: 'child', mary: 'adult', joseph: 'adult', ama: 'child', teo: 'toddler', grandpa: 'elderly', hostA: 'child', hostB: 'child', hostC: 'child', hostD: 'child' };

/** marks [x, z, headingDeg] (PLAN 1.5 with the lead rulings) */
export const MARKS = {
  SS: [3.2, 1.6, -110], G1: [1.0, 0.92, -95], GS: [-1.7, -0.8, -42], MB: [-2.65, -0.15, 90], JL: [-1.1, -2.45, 0], J1: [1.40, -1.85, 170], J2: [-2.35, -2.42, -25],
  GC: [12.6, -22.8, 60], TC: [12.5, -22.46, 62], AC: [15.2, -23.0, -50], G2: [13.9, -19.7, 180], HA: [22.4, -25, -90], HB: [22.7, -23, -90], HC: [22.7, -21, -90], HD: [22.4, -19, -90],
  AK: [-2.62, 0.68, 90], TK: [-2.55, 1.12, 95], GK: [-3.05, 1.0, 90], G4: [-2.75, 1.95, 75], JK: [-2.6, -1.1, 100],
};

/** walking caps m/s (BUILD-CONTRACT G8) */
export const CAP = { child: 0.4, toddler: 0.35, adult: 0.45, elderly: 0.42 };

// ------------------------------------------------------------------ walking tracks (MotionCast events; `arrive` sets the walking pace)
const W = (walk, to, arrive, face, o = {}) => ({ walk, to, arrive, face, short: true, ...o });
const T = (turn, to) => ({ turn, to });
export const WALKS = {
  // Act 1: from the Star Stone into the lamp glow, then to the stool
  glory_a: { who: 'glory', start: [3.05, 1.545, -110], end: 31, events: [W(19.5, [[1.0, 0.92]], 23.2, -95), W(26.9, [[0.2, 0.62]], 29.8, -130)] },
  // (cut at 29.94, she is out of frame) the last steps to the stool
  glory_a2: { who: 'glory', start: [-1.45, -0.3, -128], end: 34, events: [W(30.0, [[-1.807, -0.681]], 31.35, -42)] },
  // tiptoes out, looks back (head only, gaze), gone by the south side of the mouth
  glory_b: { who: 'glory', start: [-1.807, -0.681, -42], end: 52, events: [W(46.45, [[-0.7, 0.45], [0.2, 1.55]], 51.4, undefined, { clip: 'm61_tiptoe_walk' })] },
  // Act 2: enters from outside the frame, then turns to the valley
  glory_c: { who: 'glory', start: [11.2, -17.9, 121], end: 87, events: [W(51.6, [[13.9, -19.7]], 56.5), T(56.6, 172), T(75.4, -72), T(81.3, 165), T(84.0, -62)] },
  // Act 3: leads the way down, stops to wait, goes in first
  glory_d: { who: 'glory', start: [12.7, -19.5, -55], end: 92, events: [W(86.1, [[11.3, -18.5]], 91.0)] },
  glory_e: { who: 'glory', start: [7.6, -13.9, -40], end: 95, events: [W(91.0, [[6.4, -10.9]], 94.1)] },
  glory_f: { who: 'glory', start: [5.0, -7.6, -30], end: 100, events: [W(94.1, [[4.4, -5.8]], 96.4), T(97.0, 140)] },
  glory_g: { who: 'glory', start: [1.75, -0.1, -65], end: 106.9, events: [W(103.1, [[1.1, 0.35], [0.4, 0.65]], 105.6, -80)] },
  glory_h: { who: 'glory', start: [-0.2, 1.3, -90], end: 147, events: [W(106.9, [[-1.2, 1.9], [-2.75, 1.95]], 110.4, 75), W(142.2, [[-2.484, 1.281]], 143.8, 75)] },

  joseph_a: { who: 'joseph', start: [-1.3, -2.3, 160], end: 101, events: [T(3.3, 92), W(4.6, [[0.3, -2.0], [1.4, -1.85]], 8.8, 150), W(17.6, [[0.2, -2.0], [-1.0, -2.0], [-2.35, -2.42]], 27.0, -25),
    W(34.8, [[-1.6, -2.1], [-1.1, -2.2]], 38.4, 0)] },
  joseph_b: { who: 'joseph', start: [-0.4, 0.9, 80], end: 151, events: [W(99.1, [[0.6, 1.5], [1.37, 2.14]], 102.3), T(102.5, 48), W(107.4, [[0.9, 1.0]], 112.3)] },
  // (cut at 112.42) on to his mark beside Mary
  joseph_c: { who: 'joseph', start: [-1.65, -0.95, -100], end: 151, events: [W(112.45, [[-2.6, -1.1]], 115.4, 100)] },

  grandpa_d: { who: 'grandpa', start: [12.75, -22.1, -55], end: 92, events: [W(86.3, [[11.35, -21.1]], 91.0)] },
  grandpa_e: { who: 'grandpa', start: [8.4, -15.2, -38], end: 95, events: [W(91.0, [[7.4, -12.9]], 94.1)] },
  grandpa_f: { who: 'grandpa', start: [6.0, -10.2, -20], end: 100, events: [W(94.1, [[5.35, -8.4]], 99.0)] },
  grandpa_g: { who: 'grandpa', start: [2.55, -0.55, -50], end: 106.9, events: [W(103.1, [[1.2, 0.35]], 106.0, -75)] },
  grandpa_h: { who: 'grandpa', start: [-0.5, 1.75, -90], end: 111, events: [W(106.9, [[-1.7, 1.75], [-3.05, 1.0]], 109.9, 90)] },

  teo_d: { who: 'teo', start: [13.05, -21.75, -55], end: 92, events: [W(86.3, [[11.65, -20.75]], 91.0)] },
  teo_e: { who: 'teo', start: [8.7, -14.85, -38], end: 95, events: [W(91.0, [[7.7, -12.55]], 94.1)] },
  teo_f: { who: 'teo', start: [6.38, -10.05, -20], end: 100, events: [W(94.1, [[5.73, -8.25]], 99.0)] },
  teo_g: { who: 'teo', start: [2.8, -0.2, -50], end: 106.9, events: [W(103.1, [[1.4, 0.75]], 106.0, -75)] },
  teo_h: { who: 'teo', start: [-0.4, 1.4, -90], end: 151, events: [W(106.85, [[-1.5, 1.5], [-2.55, 1.12]], 109.5, 95, { clip: 'm61_tiptoe_walk' })] },

  ama_d: { who: 'ama', start: [12.3, -22.7, -55], end: 92, events: [W(86.3, [[10.85, -21.65]], 91.0)] },
  ama_e: { who: 'ama', start: [7.8, -15.65, -38], end: 95, events: [W(91.0, [[6.8, -13.35]], 94.1)] },
  ama_f: { who: 'ama', start: [5.35, -10.45, -20], end: 100, events: [W(94.1, [[4.7, -8.65]], 99.0)] },
  ama_g: { who: 'ama', start: [2.1, -1.0, -50], end: 106.9, events: [W(103.1, [[1.05, -0.25]], 106.0, -75)] },
  ama_h: { who: 'ama', start: [-0.2, 1.55, -90], end: 130.7, events: [W(106.9, [[-1.6, 1.62], [-2.3, 1.5], [-2.62, 0.68]], 109.9, 90)] },
  // a small step in to the west rim of the basket with the fleece (behind it, facing the mouth and the lenses), and back
  ama_i: { who: 'ama', start: [-2.62, 0.68, 90], end: 151, events: [W(129.4, [[-2.43, 0.72]], 130.6, 90), W(135.6, [[-2.62, 0.68]], 137.0, 90)] },

  ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k, i) => { const [x, z] = MARKS[`H${k}`]; return [`host${k}_a`, { who: `host${k}`, start: [x + 2.6, z, -90], end: 93,
    events: [W(67.9 + 0.1 * i, [[x, z]], 71.1 + 0.05 * i, -90), T(84.9 + 0.15 * i, 90), W(86.9 + 0.1 * i, [[x + 1.4, z]], 90.4, undefined)] }]; })),
};

// ------------------------------------------------------------------ sitting, floor sitting, kneeling
const snapshot = (A) => ({ p: A.holder.position.clone(), h: A.holder.quaternion.clone(), b: A.rest.map(([o]) => [o.quaternion.clone(), o.position.clone()]) });
function blendFrom(A, S, w) { // A currently holds the new pose; w = its weight over the snapshot S
  A.holder.position.lerpVectors(S.p, A.holder.position, w); A.holder.quaternion.copy(S.h.clone().slerp(A.holder.quaternion, w));
  A.rest.forEach(([o], i) => { const [q, p] = S.b[i]; o.quaternion.copy(q.slerp(o.quaternion, w)); o.position.lerpVectors(p, o.position, w); });
  A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
}

/**
 * The one seated / floor-seated posture: s 0 = standing over the feet, 1 = seated with the hips over the mark.
 * o: { at: [x, z], h (deg), seat (m above the ground, 0 = floor), feetZ (m ahead of the hips), s, lean (deg), side (deg, + = to own left),
 *      clip, cross, t }
 */
export function sitPose(A, C, o) {
  const { S, lib, ground } = C; const h = o.h * D; const [x, z] = o.at; const s = clamp(o.s ?? 1);
  A.place(V(x, ground(x, z), z), h);
  const floor = !o.seat; const hipSit = floor ? S.thighR * 0.95 : o.seat + S.thighR * 0.7;
  const feetZ = o.feetZ ?? (o.cross ? S.thighLen * 0.45 : floor ? (S.thighLen + S.shinLen) * 0.55 : S.thighLen * 0.9);
  const u = o.u ?? 0.4 + ((o.t || 0) * 0.35) % 2.4; // the captured idle breathes on, slowly (or is held: o.u)
  posture.capture(A, lib, [['idle_stand_a', u, 1 - s], [o.clip || 'sit_stool_idle', u, s]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const stand = posture.standHips(S); const k = mj(s);
  const hy = lerp(stand, hipSit, k); const hz = lerp(feetZ, 0, k); // hips travel back and down from over the feet
  posture.setBone(A, 'Hips', A.local(0, hy, hz));
  const bend = sin(PI * s) * 24 + (o.lean || 0) * s; // the trunk tips forward over the feet on the way
  A.turn('Spine', bend * D * 0.4, 0, -(o.side || 0) * D * 0.4); A.turn('Spine1', bend * D * 0.35, 0, -(o.side || 0) * D * 0.35); A.turn('Spine2', bend * D * 0.25, 0, -(o.side || 0) * D * 0.25);
  const feet = [['Left', 1], ['Right', -1]].map(([side, m]) => {
    let fx = m * S.footX * 1.2, fz = feetZ, fy = S.ankleY, out = 0.15;
    if (o.cross) { fx = lerp(m * S.footX * 1.2, -m * S.footX * 0.9, k); fz = lerp(feetZ, S.thighLen * (m > 0 ? 0.55 : 0.4), k); fy = S.ankleY + (m > 0 ? 0.012 : 0) * k; out = lerp(0.15, 1.6, k); }
    if (o.kick) { fz += 0.03 * o.kick * sin((o.t || 0) * 2 * PI * 0.9 + m); fy += max(0, 0.02 * o.kick * sin((o.t || 0) * 2 * PI * 0.9 + m + 1)); }
    return [side, A.local(fx, fy, fz), out];
  });
  posture.reachHips(A, feet.map(([side, p]) => [side, p]));
  for (const [side, p, out] of feet) posture.leg(A, side, p, h, 0, out, 0, floor ? 1.2 * s : 0.05);
  return { hy, feetZ };
}

/** one knee down (the right), the left foot planted ahead; k 0 standing .. 1 kneeling */
export function kneelPose(A, C, o) {
  const { S, lib, ground } = C; const h = o.h * D; const [x, z] = o.at; const k = clamp(o.k ?? 1);
  A.place(V(x, ground(x, z), z), h);
  posture.capture(A, lib, [['idle_stand_a', 0.4 + ((o.t || 0) * 0.35) % 2.4, 1]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const top = posture.standHips(S); const low = S.thighR * 0.75 + S.thighLen * 0.985 + (S.hipY - A.restPos.RightUpLeg.y);
  posture.setBone(A, 'Hips', A.local(0, lerp(top, low, mj(k)), 0));
  const bend = sin(PI * k) * 18 + (o.lean || 0) * k; A.turn('Spine', bend * D * 0.4); A.turn('Spine1', bend * D * 0.35); A.turn('Spine2', bend * D * 0.25);
  const fu = mj(k / 0.45), bu = mj((k - 0.15) / 0.75);
  posture.leg(A, 'Left', A.local(S.footX, S.ankleY + sin(PI * fu) * S.ankleY * 1.6, S.thighLen * 0.85 * fu), h);
  posture.leg(A, 'Right', A.local(-S.footX, S.ankleY + sin(PI * bu) * S.ankleY * 0.9, -S.shinLen * 0.92 * bu), h, 1.1 * bu);
}

// ------------------------------------------------------------------ the timeline of each person
/** [from, fade, kind, args(t)] - kind 'walk' (args = track name), 'sit', 'kneel', 'stand' */
export function tracksFor(seats) {
  const sit = (at, h, seat, fn) => (t) => ({ kind: 'sit', at, h, seat, t, ...fn(t) });
  const walk = (name) => () => ({ kind: 'walk', name });
  const camp = (n) => { const [x, z, h] = MARKS[n]; return [[x, z], h]; };
  const back = (n, d) => { const [x, z, h] = MARKS[n]; return [x + sin(h * D) * d, z + cos(h * D) * d]; };
  const g4 = [-2.6, 1.25];
  return {
    glory: [
      // Act 1: on the Star Stone, heels swinging, still by 2.6, up 18.2-19.6
      [0, 0, sit([MARKS.SS[0], MARKS.SS[1]], -110, seats.SS, (t) => ({ s: 1 - span(t, 18.2, 19.5), kick: 1 - span(t, 2.2, 2.6), feetZ: 0.16 }))],
      [19.5, 0.35, walk('glory_a')],
      [29.94, 0, walk('glory_a2')],
      [31.4, 0.3, sit([MARKS.GS[0], MARKS.GS[1]], -42, seats.GS, (t) => ({ feetZ: 0.16, s: span(t, 31.4, 32.9) * (1 - span(t, 45.5, 46.4)), lean: 9 * span(t, 33.3, 34.3) * (1 - span(t, 36, 37)) }))],
      [46.4, 0.35, walk('glory_b')],
      [51.45, 0, walk('glory_c')], [86.04, 0, walk('glory_d')], [91.0, 0, walk('glory_e')], [94.1, 0, walk('glory_f')], [99.0, 0, walk('glory_g')], [106.74, 0, walk('glory_h')],
      // she sits cross-legged on the rug by the basket (144.0-147.5)
      [144.25, 0.4, sit(g4, 75, 0, (t) => ({ s: span(t, 144.5, 147.6), cross: true, feetZ: 0.12 }))],
    ],
    mary: [[0, 0, sit([MARKS.MB[0], MARKS.MB[1]], 90, seats.MB, (t) => ({ s: 1, clip: 'sit_chair_idle',
      u: 1.0, side: 1.6 * sin(2 * PI * 0.25 * t) * (t < 86 ? 1 : 0.15), lean: -5 + 5 * span(t, 39, 40.2) * (1 - span(t, 45.6, 47)) + 4 * span(t, 113.6, 115) * (1 - span(t, 128, 130)) + 9 * span(t, 132.9, 133.5) * (1 - span(t, 133.9, 134.7)) }))]],
    joseph: [
      [0, 0, walk('joseph_a')],
      [38.35, 0.4, sit([MARKS.JL[0], MARKS.JL[1]], 0, seats.JL, (t) => ({ s: span(t, 38.4, 39.9), clip: 'sit_chair_idle', feetZ: 0.25 }))],
      [99.0, 0, walk('joseph_b')], [112.42, 0, walk('joseph_c')],
    ],
    teo: [
      // Act 2: asleep against Grandpa; slips behind his arm (60.0-62.6); up 80.6-82.4
      [0, 0, sit(back('TC', 0), MARKS.TC[2], 0, (t) => ({ s: 1 - span(t, 80.6, 82.4), side: 11 * (1 - span(t, 58.8, 59.8)) + peek(t, 60.0, { side: 1, deg: 16 }).lean, lean: -6 * (1 - span(t, 59, 60)) }))],
      [86.04, 0, walk('teo_d')], [91.0, 0, walk('teo_e')], [94.1, 0, walk('teo_f')], [99.0, 0, walk('teo_g')], [106.74, 0, walk('teo_h')],
    ],
    grandpa: [
      [0, 0, sit(...camp('GC'), 0, (t) => ({ s: 1 - span(t, 76.5, 80.5), clip: 'sit_floor_idle', lean: -9 * (1 - span(t, 57.9, 59.5)) }))],
      [86.04, 0, walk('grandpa_d')], [91.0, 0, walk('grandpa_e')], [94.1, 0, walk('grandpa_f')], [99.0, 0, walk('grandpa_g')], [106.74, 0, walk('grandpa_h')],
      [109.95, 0.35, (t) => ({ kind: 'kneel', at: [MARKS.GK[0], MARKS.GK[1]], h: 90, k: span(t, 110.0, 112.4), t, lean: 5 * span(t, 113.6, 115) })],
    ],
    ama: [
      [0, 0, sit(...camp('AC'), 0, (t) => ({ s: 1 - span(t, 80.3, 82.0), clip: 'sit_floor_idle', lean: 6 * span(t, 55.4, 56.6) }))],
      [86.04, 0, walk('ama_d')], [91.0, 0, walk('ama_e')], [94.1, 0, walk('ama_f')], [99.0, 0, walk('ama_g')], [106.74, 0, walk('ama_h')], [129.3, 0.25, walk('ama_i')],
    ],
    ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k) => [`host${k}`, [[0, 0, walk(`host${k}_a`)]]])),
  };
}

/** build and bake. actors: name -> Person. seats: { MB, GS, JL, SS } */
export function buildBody({ actors, lib, ground, seats }) {
  const S = {}; for (const [n, A] of Object.entries(actors)) S[n] = posture.sizes(A);
  const people = Object.entries(WALKS).filter(([, w]) => actors[w.who]).map(([name, w]) => ({ name, who: w.who, profile: PROFILE[w.who], actor: actors[w.who], start: w.start, events: w.events.map((e) => ({ ...e })), fullBodyLock: true }));
  // tracks that begin on a cut: start as close to the mark as a calm walk allows (never a hurried walk)
  for (const p of people) {
    const e = p.events[0]; if (!e?.walk || /^(glory_a|glory_b|joseph_a|joseph_b|ama_i)$/.test(p.name)) continue;
    const cap = CAP[p.profile] * (/_[def]$/.test(p.name) ? 0.85 : 1); const room = cap * max(0.6, e.arrive - e.walk - 0.35);
    const pts = [[p.start[0], p.start[1]], ...e.to]; const len = (i) => Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let have = 0, i = pts.length - 1; while (i > 1 && have + len(i) < room) { have += len(i); i--; }
    const k = min(1, max(0, room - have) / max(1e-6, len(i))); const from = [lerp(pts[i][0], pts[i - 1][0], k), lerp(pts[i][1], pts[i - 1][1], k)];
    e.to = pts.slice(i); let ahead = e.to[0]; { let x = from[0], z = from[1], left = 0.45; for (const q of e.to) { const d = Math.hypot(q[0] - x, q[1] - z); if (d >= left) { ahead = [x + (q[0] - x) * left / d, z + (q[1] - z) * left / d]; break; } left -= d; x = q[0]; z = q[1]; ahead = q; } }
    const h = Math.atan2(ahead[0] - from[0], ahead[1] - from[1]) / D; p.start = [from[0], from[1], h];
  }
  const cast = new MotionCast({ lib, ground, end: 151, people });
  for (const p of cast.people) {
    p.spec.end = WALKS[p.name].end; p.spec.events = p.events;
    // pace each walk to arrive on its cue (the captured cruise is retimed; the foot lock keeps the plant)
    for (let it = 0; it < 4; it++) {
      const plan = cast.lab.compile(p.name, p.spec); const E = p.events.filter((e) => e.walk != null);
      plan.walks.forEach((w, i) => { const e = E[i]; if (!e?.arrive) return; const have = w.to - w.from - 0.35, want = max(0.5, e.arrive - w.from - 0.35); e.vk = clamp((e.vk ?? 1) * (have / want), 0.15, 3.5); });
    }
  }
  cast.bake({});
  const C = {}; for (const n of Object.keys(actors)) C[n] = { S: S[n], lib, ground };
  const tracks = tracksFor(seats);

  // ground contact only (the open v2 toe-under-floor defect): a toe that would go into the floor tips the foot up about the ankle
  function toesUp(A) {
    for (const side of ['Left', 'Right']) {
      const toe = A.pos(`${side}ToeBase`); const low = ground(toe.x, toe.z) + A.restPos[`${side}ToeBase`].y - 0.004; if (toe.y >= low) continue;
      const ank = A.pos(`${side}Foot`); const len = toe.distanceTo(ank); const dy = clamp(low - ank.y, -len * 0.99, len * 0.99);
      const flat = toe.clone().sub(ank).setY(0).normalize().multiplyScalar(Math.sqrt(len * len - dy * dy));
      A.aim(A.b[`${side}Foot`], A.b[`${side}ToeBase`], ank.add(flat).add(V(0, dy, 0))); A.holder.updateMatrixWorld(true);
    }
  }
  function raw(n, fn, t) {
    const A = actors[n]; const a = fn(t);
    A.reset(); // nothing carries over from the last frame (shoulder lifts, fingers): the pose is a pure function of t
    if (a.kind === 'walk') { const lab = cast.lab; const [f, k] = lab.frameOf(t); lab.applyFrame(A, lab.B[a.name], f, k, cast.P[a.name], true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion()); toesUp(A); }
    else if (a.kind === 'kneel') kneelPose(A, C[n], a);
    else sitPose(A, C[n], a);
    return a;
  }
  function pose(n, t) {
    const L = tracks[n]; let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++;
    const [from, fade, fn] = L[i];
    if (fade > 0 && i > 0 && t < from + fade) { raw(n, L[i - 1][2], t); const snap = snapshot(actors[n]); const a = raw(n, fn, t); blendFrom(actors[n], snap, mj((t - from) / fade)); return a; }
    return raw(n, fn, t);
  }
  return { cast, pose, tracks, S, C };
}
