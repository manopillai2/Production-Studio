// Episode 50 VERSION 2: the walks of the cast, planned around everything solid (Hall50Nav.js) and built from the roles plan
// (Auntie Lu organiser/storyteller, Teddy strong helper, Pia decorator/harp, Bo toddler explorer, Noor newcomer). Pure data and helpers, so
// tools/checks/hall50-nav.mjs can test them in node. Headings: 0 = south (toward the lens), 90 east, 180 north, -90 west.
import { Journey, D2R } from './Hill45Rig.js';
import { RADIUS, free, plan, hit, person, resolve, PLAN_FAILS } from './Hall50Nav12.js';
const { sin, cos, hypot, PI } = Math;
const WARN = [];
const VMAX = { auntie: 1.0, teddy: 0.85, pia: 0.8, bo: 0.7, noor: 0.7, biscuit: 1.8, mitten: 1.8 }; // metres per second, a calm walk

export const RIB_C = [3.4, -1.4]; export const RIB_R = 1.35; export const RIB_W = 0.4;
export const ring = (c, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D2R; return [c[0] + r * sin(a), c[1] + r * cos(a)]; });
export const ribBearing = (t, a0) => a0 - RIB_W * Math.max(0, Math.min(t - 141.2, 10.6)) / D2R; // degrees

/** nearest free spot to p for a body of radius r (a station dropped into a solid is nudged out, never left inside) */
function snap(p, r, t, touch, extra) {
  if (free(p[0], p[1], r, t, touch, extra)) return p;
  for (let d = 0.05; d < 1.2; d += 0.05) for (let a = 0; a < 360; a += 15) { const q = [p[0] + d * sin(a * D2R), p[1] + d * cos(a * D2R)]; if (free(q[0], q[1], r, t, touch, extra)) return q; }
  return p;
}
/** circles for what the others do between t0 and t1 (their swept positions), skipping those who are out of sight */
function others(me, world, t0, t1) {
  const out = []; if (!world) return out;
  for (const [id, J] of Object.entries(world)) {
    if (id === me || !J) continue;
    for (let t = t0 - 0.4; t <= t1 + 0.4; t += 0.4) { if (HIDDEN(id, t)) continue; const p = J.at(t).p; out.push({ ...person(p.x, p.z, RADIUS[id] + 0.04, t - 0.45, t + 0.45), id }); }
  }
  return out;
}

/**
 * stations: { t: arrive, p: [x, z], h: heading deg, go: leave time (default arrive), touch: [solid names it may stand against], via: [[x,z]] hints,
 *             pts: [[x,z]...] an exact path (dance rings, loops: not planned), turn: [[t, deg, dur]] }
 * Between stations the planner walks around everything solid; the Journey is the result.
 */
export function route(id, start, h0, stations, world = null, extraFaces = []) {
  const r = RADIUS[id]; const walks = []; const faces = [[0, h0]];
  let prev = { p: start, go: 0, t: 0 };
  for (const s of stations) {
    const touch = s.touch || [];
    const tp = s.t - 0.01; // snapped goals: the time of arrival
    const goal = s.pts ? s.pts[s.pts.length - 1] : snap(s.p, r, tp, touch, others(id, world, s.t, s.go ?? s.t).map((c) => ({ ...c, t0: undefined, t1: undefined })));
    let pts = [];
    if (s.pts) pts = s.pts.slice();
    else {
      let at = s.jump || prev.p;
      const ex = others(id, world, prev.go, s.t);
      for (const v of [...(s.via || []), goal]) { for (const q of plan(at, v, r, s.depart ?? prev.go, [...touch, ...(prev.touch || [])], ex, VMAX[id] || 0.8)) pts.push(q); at = v; }
    }
    // leave early enough to keep to the character's walking speed (the later hand keys at the previous station may then end a little before they leave)
    let len = 0; { let q = prev.p; for (const x of pts) { len += hypot(x[0] - q[0], x[1] - q[1]); q = x; } }
    const a0 = s.depart ?? prev.go; { const v = len / Math.max(0.01, s.t - a0); if (!s.jump && v > (VMAX[id] || 1) * 1.1) WARN.push(`${id} -> ${s.t}: ${len.toFixed(1)} m from ${a0.toFixed(1)} s = ${v.toFixed(2)} m/s (limit ${VMAX[id]})`); }
    walks.push({ a: a0, b: s.t, pts: pts.map(([x, z]) => [x, 0, z]), jump: s.jump ? [s.jump[0], 0, s.jump[1]] : undefined });
    faces.push([s.t - 0.01, s.h, 0.9]); for (const f of s.turn || []) faces.push(f);
    prev = { p: goal, go: s.go ?? s.t, t: s.t, touch };
  }
  for (const f of extraFaces) faces.push(f);
  faces.sort((a, b) => a[0] - b[0]);
  const J = new Journey([start[0], 0, start[1]], walks, faces);
  J.id = id; return J;
}

// ------------------------------------------------------------------ the log: from the yard into the hearth gap (clear of the bench and the box)
export const LOG_P0 = [-0.8, -2.5]; export const LOG_P1 = [-0.2, -0.85]; // v9: 0.35 m east so the west pusher is clear of the bench
const LD = (() => { const dx = LOG_P1[0] - LOG_P0[0]; const dz = LOG_P1[1] - LOG_P0[1]; const L = hypot(dx, dz); return { x: dx / L, z: dz / L, L }; })();
export const LOG_DIR = [LD.x, LD.z]; export const LOG_AX = [LD.z, -LD.x]; export const LOG_LEN = LD.L;
export const logS = (t) => { const k = Math.max(0, Math.min(1, (t - 51.4) / 3.6)); const e = k * k * k * (k * (k * 6 - 15) + 10); return LD.L * e; };
const behind = (s, back, lat) => [LOG_P0[0] + LD.x * (s - back) + LOG_AX[0] * lat, LOG_P0[1] + LD.z * (s - back) + LOG_AX[1] * lat];

// ------------------------------------------------------------------ follow-the-leader loop (Bo leads at 78.84, the rest 0.8 s apart) and the star-hook
export const LOOP_C = [-2.9, 0.15]; export const LOOP_R = 0.9; export const LOOP_T = 4.2; export const LOOP_LAG = 1.1; export const LOOP_START = 78.84;
const loopPts = (a0, n = 28) => ring(LOOP_C, LOOP_R, a0, a0 - 360, n); // clockwise seen from above
const LOOP_A0 = 135; // starts at the north-east point (nearest the treasure box): bearing 135 from the centre
const loopStart = ring(LOOP_C, LOOP_R, LOOP_A0, LOOP_A0, 1)[0];

// ------------------------------------------------------------------ the cast
const ST = {};
export const NOOR_OUT = 102.4; export const MITTEN_OUT = 96.4;
export const BENCH_FRONT = 37; // seated people face the south-east side of the bench
const RIBW = RIB_W / D2R; // deg per second
const ribPts = (a0, n = 24) => ring(RIB_C, RIB_R, a0, a0 - RIBW * 9.0, n); // 141.2 -> 150.2
const ribA = { teddy: 270, pia: 0, bo: 90, noor: 180 };
const ribStart = (n) => ribPts(ribA[n], 1)[0];
const ribEnd = (n) => ribPts(ribA[n], 1)[1];
const CH = (s) => { const c = [-1.6, -7.4]; return [c[0] + 0.467 + 0.707 * s, c[1] + 0.467 - 0.707 * s]; }; // chest front slots

ST.teddy = { start: [-7.0, 5.0], h0: 300, list: [
  { t: 9.2, p: [-2.0, -3.05], h: -123, go: 11.6 }, // v11: each of the four walks in from a different direction and distance, one by one (v10: all four appeared as one bunch)
  { t: 13.4, p: [-1.85, -4.6], h: 180, go: 14.4 },                          // the door is his job: he rolls it
  { t: 15.9, p: [-0.96, -4.6], h: 180, go: 17.5 },
  { t: 20.6, p: [-1.45, -5.7], h: 180, go: 27.4, turn: [[27.5, 0, 0.6]] }, // v10: he stays at his place for the whole refrain (v9 took a 0.4 m shuffle at 25.2-25.7 s = the odd walk the user saw at 24-26 s)
  { t: 28.8, p: [-2.1, -5.5], h: 0, go: 33.4 },
  { t: 36.2, p: CH(0), h: -135, go: 44.2 },                                 // he lifts the chest lid
  { t: 49.6, p: behind(0, 1.05, 0.4), h: 20, go: 51.4 },
  { t: 55.0, p: behind(LD.L, 1.05, 0.4), h: 20, go: 55.9 },
  { t: 60.0, p: [-2.2, -2.7], h: 90, go: 66.0 },
  { t: 74.0, p: [-1.5, -0.5], h: 28, go: 76.4 },                           // v11: he stands at the west end where the camera sees his face and faces the harp (v10: east of the bench with his back to the lens)
  { t: 78.84 + LOOP_LAG, p: loopStart, h: 90, go: 78.84 + LOOP_LAG },
  { t: 78.84 + LOOP_LAG + LOOP_T, p: loopStart, h: 180, pts: loopPts(LOOP_A0), go: 78.84 + LOOP_LAG + LOOP_T },
  { t: 88.0, p: [-2.9, -1.35], h: 20, go: 92.4 },
  { t: 98.0, p: [2.92, -1.4], h: 90, touch: ['star-pole'], go: 105.2 }, // v10: leaves late and walks 2.4 m at a normal pace (v9 crept 0.3 m/s in a deep-knee stride at 1:42)
  { t: 109.0, p: [2.95, 1.0], h: 0, go: 118.0 },                            // v6 refrain 7: Teddy and Pia dance side by side in one row, facing the lens
  { t: 119.8, p: [4.3, 0.45], h: 90, go: 124.4 },
  { t: 127.0, p: [3.2, 1.15], h: 0, go: 137.4 },
  { t: 141.2, p: ribStart('teddy'), h: 0, go: 141.2 },
  { t: 150.2, p: ribEnd('teddy'), pts: ribPts(ribA.teddy).slice(1), h: 40, go: 151.2 },
  { t: 155.0, p: [4.7, -2.05], h: 90, go: 163.0 },                         // holds the rope tail
  { t: 166.0, p: [5.8, 0.05], h: 0 },                                       // v7 goodbye arc around the pole, facing the lens (thumbnail frame)
] };

ST.pia = { start: [-6.5, -10.0], h0: 300, list: [
  { t: 10.6, p: [-3.95, -3.0], h: 126, go: 11.0 },
  { t: 16.8, p: [-1.45, -3.6], h: 180, go: 17.6 },
  { t: 20.9, p: [-2.28, -5.5], h: 180, go: 22.0 },                          // she hangs the first sprig on "holly"
  { t: 23.4, p: [-1.5, -5.45], h: 0, go: 33.0 },
  { t: 36.4, p: CH(-0.62), h: 180, go: 45.6 },                              // she hands out the dress-up things
  { t: 51.1, p: behind(0, 1.05, -0.05), h: 20, go: 51.4 },
  { t: 55.0, p: behind(LD.L, 1.05, -0.05), h: 20, go: 55.9 },
  { t: 62.0, p: [-1.35, -2.2], h: 130, go: 65.6 },
  { t: 69.4, p: [-2.66, -1.31], h: BENCH_FRONT, touch: ['bench'], go: 78.0 }, // she plays the harp on the bench
  { t: 78.84 + 2 * LOOP_LAG, p: loopStart, h: 90, go: 78.84 + 2 * LOOP_LAG },
  { t: 78.84 + 2 * LOOP_LAG + LOOP_T, p: loopStart, h: 180, pts: loopPts(LOOP_A0), go: 78.84 + 2 * LOOP_LAG + LOOP_T },
  { t: 89.2, p: [-2.15, -2.75], h: 0, go: 92.4 },
  { t: 100.0, p: [3.05, 0.2], h: 150, go: 104.0 },
  { t: 107.0, p: [3.65, 1.0], h: 0, go: 118.0 },
  { t: 121.4, p: [5.2, 1.5], h: 90, go: 124.8 },                           // face to face with Noor: lifts her crown off and sets it on Noor
  { t: 127.0, p: [3.8, 1.15], h: 0, go: 139.0 },
  { t: 141.2, p: ribStart('pia'), h: 0, go: 141.2 },
  { t: 150.2, p: ribEnd('pia'), pts: ribPts(ribA.pia).slice(1), h: 90, go: 150.7 },
  { t: 155.0, p: [3.3, 0.45], h: 0, go: 163.0 },                            // "shh" to the lens
  { t: 165.4, p: [2.2, 0.05], h: 0 },
] };

ST.bo = { start: [-5.0, 6.5], h0: 300, list: [
  { t: 12.0, p: [-2.6, -2.72], h: -159, go: 12.1 },
  { t: 12.8, p: [-2.25, -3.0], h: 90, go: 17.5 },
  { t: 22.0, p: [0.55, -5.6], h: 0, go: 28.4 },
  { t: 29.3, p: [0.1, -5.76], h: 180, go: 31.4, turn: [[31.0, 0, 0.7]] },   // lays his sprig on the bale
  { t: 36.6, p: CH(0.62), h: -150, go: 46.8 },
  { t: 51.3, p: behind(0, 1.05, -0.5), h: 20, go: 51.4 },
  { t: 55.0, p: behind(LD.L, 1.05, -0.5), h: 20, go: 55.9 },
  { t: 61.0, p: [-1.65, 1.1], h: 140, go: 66.6 },                           // holds Auntie's hand at the ring
  { t: 74.0, p: [-2.9, -0.2], h: 60, go: 77.9 },
  { t: LOOP_START, p: loopStart, h: 90, go: LOOP_START },
  { t: LOOP_START + LOOP_T, p: loopStart, h: 180, pts: loopPts(LOOP_A0), go: LOOP_START + LOOP_T },
  { t: 85.4, p: [-1.55, -1.5], h: 40, go: 92.2 },                           // opens the treasure box
  { t: 103.0, p: [3.75, -0.5], h: 90, go: 104.0 },
  { t: 108.4, p: [6.5, 0.45], h: 90, go: 116.4 },                           // inside the gate, Noor outside
  { t: 121.0, p: [5.0, 0.5], h: 180, go: 125.2, turn: [[122.2, 0, 0.7]] },
  { t: 127.0, p: [4.95, 1.15], h: 0, go: 137.4 },
  { t: 141.2, p: ribStart('bo'), h: 0, go: 141.2 },
  { t: 150.2, p: ribEnd('bo'), pts: ribPts(ribA.bo).slice(1), h: 130, go: 151.2 },
  { t: 155.4, p: [4.05, -0.5], h: 180, go: 163.0 },                         // pulls the rope
  { t: 165.2, p: [3.1, 0.05], h: 0 },
] };

ST.auntie = { start: [-9.6, 0.6], h0: 300, list: [
  { t: 7.0, p: [-3.4, -2.58], h: 160, go: 14.0 },
  { t: 20.1, p: [-0.35, -5.55], h: 180, go: 26.0, turn: [[21.45, 0, 0.6]] },
  { t: 33.6, p: [-0.7, -6.9], h: -127, go: 47.8 },                        // she dresses Bo's antlers, hairband
  { t: 52.0, p: [-2.2, -4.55], h: 168, go: 52.8 },                          // the lantern on the jamb
  { t: 58.4, p: [1.38, 1.5], h: -140, touch: ['hearth'], go: 60.8, turn: [[59.0, -118, 1.5]] }, // kneels outside the stone ring, leans in
  { t: 62.4, p: [-0.95, 1.55], h: 140, go: 65.2 },
  { t: 70.2, p: [-2.28, -1.6], h: BENCH_FRONT, touch: ['bench'], go: 79.2 },
  { t: 80.8, p: [-1.42, -2.1], h: -32, go: 87.0, turn: [[86.5, 20, 1.2]] },                          // by the box: she tells of the Christmas treasure and lifts the star out
  { t: 88.4, p: [-1.3, -2.55], h: 0, go: 92.4 },
  { t: 98.4, p: [3.0, -0.45], h: 180, go: 114.8 },
  { t: 119.4, p: [5.2, -0.25], h: 90, go: 125.0 },
  { t: 127.0, p: [6.15, 1.55], h: 0, go: 140.0 },
  { t: 143.5, p: [5.3, 0.3], h: 180, go: 151.0 },                           // claps while they dance
  { t: 154.6, p: [2.8, -0.4], h: 90, go: 163.6 },                           // kneels by Pia, then opens her arms
  { t: 165.6, p: [4.0, 0.15], h: 0 },
] };

ST.noor = { start: [9.85, -1.88], h0: -90, list: [
  { t: 105.6, p: [7.05, 0.45], h: -90, go: 118.6, jump: [9.6, 0.6], depart: NOOR_OUT },
  { t: 122.0, p: [5.55, 1.5], h: -90, go: 124.4, turn: [[124.5, 0, 0.7]] },
  { t: 127.0, p: [4.4, 1.15], h: 0, go: 135.8 },
  { t: 141.2, p: ribStart('noor'), h: 0, go: 141.2 },
  { t: 150.2, p: ribEnd('noor'), pts: ribPts(ribA.noor).slice(1), h: -60, go: 151.2 },
  { t: 154.4, p: [4.0, -1.0], h: 180, go: 163.0 },                          // pulls the rope
  { t: 165.6, p: [4.9, 0.05], h: 0 },
] };
// she is on the other side of the window until the cottage door opens

ST.biscuit = { start: [0.9, -4.55], h0: 150, list: [
  { t: 7.8, p: [-2.4, -2.1], h: 150, go: 9.0 },
  { t: 14.4, p: [-1.0, -3.0], h: 80, go: 17.5 },
  { t: 22.0, p: [-0.9, -4.6], h: 0, go: 28.0 },
  { t: 34.0, p: [0.4, -5.0], h: 160, go: 44.5 },
  { t: 51.0, p: [-0.4, -3.9], h: 60, go: 52.0 },
  { t: 56.5, p: [2.0, -1.6], h: -100, go: 72.0 },
  { t: 77.0, p: [-1.0, 1.9], h: 40, go: 91.0 },
  { t: 101.6, p: [5.2, 0.6], h: 90, go: 120.0 },                           // nose to nose with Mitten
  { t: 126.4, p: [3.0, 2.0], h: 0, go: 140.0 },
  { t: 150.0, p: [0.75, -4.55], h: 30 },
] };
ST.mitten = { start: [9.58, -1.45], h0: -90, list: [
  { t: 101.8, p: [5.7, 0.6], h: -90, go: 120.0, jump: [9.6, 0.6], depart: MITTEN_OUT }, // comes out of the cottage, through the gate, to meet Biscuit
  { t: 150.0, p: [1.1, -4.5], h: 20 },
] };

/** nobody is looking at a person who is still inside the cottage (the checker skips them) */
export const HIDDEN = (id, t) => (id === 'noor' && t > 47 && t < NOOR_OUT) || (id === 'mitten' && t > 47 && t < MITTEN_OUT);
/** deliberate contact: [who or "a+b", from, to, solids ignored] */
export const ALLOW = [
  ['auntie', 54, 62.8, ['hearth', 'fire-zone']], ['auntie', 67, 82, ['bench']], ['pia', 66, 80.8, ['bench']], ['teddy', 97, 102, ['star-pole']], ['mitten', 96.3, 97.4, ['cottage']], ['mitten', 101, 102.6, ['fence-post', 'fence-south']],
  ['auntie+bo', 121.5, 124.5], ['auntie+noor', 121.5, 124.5], ['pia+noor', 120.5, 125.5], ['bo+noor', 112.5, 119.5], ['auntie+teddy', 87.2, 88.4],
  ['auntie+bo', 164.2, 172], ['auntie+noor', 164.2, 172], ['auntie+pia', 164.2, 172], ['auntie+teddy', 164.2, 172],
  ['noor', 0, 102.4, ['cottage']], ['mitten', 0, 96.4, ['cottage']],
];
const ORDER = ['auntie', 'teddy', 'pia', 'bo', 'noor', 'mitten', 'biscuit']; // earlier ones keep their line, later ones walk around them
function build() {
  const world = {};
  for (let pass = 0; pass < 3; pass++) for (const id of ORDER) { const st = ST[id]; world[id] = route(id, st.start, st.h0, st.list, world); }
  return world;
}
// v11: no creeping. A walk of more than 0.45 m that would take longer than distance/pace is shortened: the person waits at the previous station and then walks at a natural pace (a slow creep plays the whole stride cycle and reads as a deep-knee, robotic walk)
{ const PACE = { teddy: 0.9, pia: 0.85, bo: 0.62, auntie: 0.95, noor: 0.85 }; // m/s, a relaxed walk (Bo is the smallest: the shortest stride)
  for (const [n, r] of Object.entries(ST)) { const pace = PACE[n]; if (!pace) continue; let prev = { p: r.start, t: 0, go: 0 };
    r.list.forEach((e) => { const d = Math.hypot(e.p[0] - prev.p[0], e.p[1] - prev.p[1]); const dur = e.t - (prev.go ?? prev.t); const cur = 1.2 * d / Math.max(dur, 0.1);
      if (d > 0.45 && !e.pts && !prev.pts && dur > 0) { const g = e.t - 1.2 * d / pace;
        if (cur < pace * 0.65 && g > (prev.go ?? prev.t)) prev.go = Math.min(g, e.t - 0.3); // creeping: wait, then walk
        else if (cur > pace * 1.15 && g < (prev.go ?? prev.t) && prev.t > 0.01) prev.go = Math.max(prev.t, g); } // hurrying: leave earlier
      prev = e; }); } }
const W = build(); { const seen = [...new Set(WARN)]; if (seen.length) console.warn('[routes2] too fast:\n  ' + seen.join('\n  ')); } if (PLAN_FAILS.length) console.warn(`[routes2] ${PLAN_FAILS.length} leg(s) had no free way`, JSON.stringify(PLAN_FAILS.slice(0, 6)));
export const AUNTIE = W.auntie; export const TEDDY = W.teddy; export const PIA = W.pia; export const BO = W.bo; export const NOOR = W.noor; export const BISCUIT = W.biscuit; export const MITTEN = W.mitten;
export const LOG_POS = (t) => { const s = logS(t); return [LOG_P0[0] + LD.x * s, LOG_P0[1] + LD.z * s]; };
export { loopStart as LOOP_START_P, loopPts, ribPts, ribA };

// ------------------------------------------------------------------ the guarantee: nobody passes through anything or anyone
const MASS = { auntie: 3, teddy: 2, pia: 1.5, bo: 1.2, noor: 1.4, biscuit: 0.5, mitten: 0.4 };
const SOFT = 0.95; // bodies may touch shoulders but not overlap
const CAST = { auntie: AUNTIE, teddy: TEDDY, pia: PIA, bo: BO, noor: NOOR, biscuit: BISCUIT, mitten: MITTEN };
const ignoreFor = (id, t) => ALLOW.filter((a) => a[0] === id && t >= a[1] && t <= a[2]).flatMap((a) => a[3] || []);
const pairOff = (a, b, t) => ALLOW.some((x) => (x[0] === `${a}+${b}` || x[0] === `${b}+${a}`) && t >= x[1] && t <= x[2]);
/** the planned positions at t, pushed apart wherever bodies or solids would overlap: { id: { p: [x, z], q: [x, z] } } (hidden people left out) */
export function placed(t) {
  const ids = Object.keys(CAST).filter((id) => !HIDDEN(id, t));
  const P = {}; const Q = {};
  for (const id of ids) { const p = CAST[id].at(t).p; P[id] = [p.x, p.z]; Q[id] = [p.x, p.z]; }
  for (let it = 0; it < 30; it++) {
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i]; const b = ids[j]; if (pairOff(a, b, t)) continue;
      const dx = Q[b][0] - Q[a][0]; const dz = Q[b][1] - Q[a][1]; const d = Math.hypot(dx, dz); const need = (RADIUS[a] + RADIUS[b]) * SOFT;
      if (d < need) { const ux = d < 1e-6 ? 1 : dx / d; const uz = d < 1e-6 ? 0 : dz / d; const push = need - d; const wa = MASS[b] / (MASS[a] + MASS[b]); const wb = 1 - wa; Q[a][0] -= ux * push * wa; Q[a][1] -= uz * push * wa; Q[b][0] += ux * push * wb; Q[b][1] += uz * push * wb; }
    }
    for (const id of ids) { const q = resolve(Q[id][0], Q[id][1], RADIUS[id], t, ignoreFor(id, t)); Q[id] = q; }
  }
  const out = {}; for (const id of ids) out[id] = { p: P[id], q: Q[id] };
  return out;
}
export { ST };
