// Episode 51 VERSION 2 "The Twelve Days of Christmas": THE SHARED POSITION CONTRACT of the v2 modules (opt-in setting.twelve2).
// Pure data and pure functions (no three.js), so the engine modules, the Node check scripts and the direction file read the same numbers.
// It re-exports EVERY v1 export of TwelveData.js unchanged (v1 renders stay identical) and adds the v2 data of
// projects/ep51-twelve-days/v2/PLAN-V2-A.md (sections C, D, F). Axes: x east, y up, z south (toward the default camera).
// Heading h: facing = (sin h, 0, cos h); h = 0 faces south (+z), 90 east, 180 north (uphill), -90 west. Every schedule is a pure function of song time t.
// Owners: stage agent (this file). Conflicts found against v1 are listed in CONFLICTS2 at the bottom (each says what was changed).
export * from './TwelveData.js';
import { PLACES, SIGNS, K, MARKS, POND, ORD, GIFT, groundY, clamp, smooth, lerp, ramp, D2R, RIDE, rideAt, kidsAt, G3 } from './TwelveData.js';
const { PI, sin, cos, atan2, hypot, min, max, abs, sqrt } = Math;
export const V2 = true;
const r2 = (v) => Math.round(v * 100) / 100;
const P3 = (x, z, up = 0) => [x, groundY(x, z) + up, z];
const unit = (x, z) => { const l = hypot(x, z) || 1; return [x / l, z / l]; };
export const hOf = (dx, dz) => atan2(dx, dz); // heading of a direction (x,z)
const angDiff = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

// ================================================================ paths (smooth, ground-following, arc-length parametrised)
/** Chaikin corner cutting that keeps the end points (so a straight final run keeps its exact heading) */
export function chaikin(pts, n = 2) {
  let P = pts.map((p) => [p[0], p[1]]);
  for (let it = 0; it < n; it++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } Q.push(P[P.length - 1]); P = Q; }
  return P;
}
/** a path of [x,z] points, optionally rounded. at(s) -> { x, z, y, h, tx, tz } with s metres from the start (clamped; the ends extend straight for the heading). */
export function makePath(pts, round = 2) {
  const P = round ? chaikin(pts, round) : pts.map((p) => [p[0], p[1]]); const cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = cum[cum.length - 1];
  const pos = (s) => { // may extend past the ends along the end tangent
    if (s <= 0) { const [tx, tz] = unit(P[1][0] - P[0][0], P[1][1] - P[0][1]); return [P[0][0] + tx * s, P[0][1] + tz * s]; }
    if (s >= total) { const n = P.length; const [tx, tz] = unit(P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]); return [P[n - 1][0] + tx * (s - total), P[n - 1][1] + tz * (s - total)]; }
    let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    const u = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1); return [lerp(P[lo][0], P[hi][0], u), lerp(P[lo][1], P[hi][1], u)];
  };
  const at = (s, look = 0.6) => { const a = pos(s - look), b = pos(s + look), c = pos(s); const [tx, tz] = unit(b[0] - a[0], b[1] - a[1]); return { x: c[0], z: c[1], y: groundY(c[0], c[1]), h: atan2(tx, tz), tx, tz }; };
  return { pts: P, cum, total, at, pos };
}
/** trapezoid speed profile: progress 0..1 of a move that starts at t0 and ends at t1 with a ramp of `a` seconds at each end (peak speed = len / (T - a)) */
export function trap(t, t0, t1, a = 1.2) {
  const T = t1 - t0; if (t <= t0) return 0; if (t >= t1) return 1; a = min(a, T / 2); const v = 1 / (T - a); const x = t - t0;
  if (x < a) return v * x * x / (2 * a); if (x > T - a) return 1 - v * (T - x) * (T - x) / (2 * a); return v * (a / 2 + (x - a));
}
/** piecewise-linear waypoint timeline [[t, x, z, ...extra]] -> { p: [x, y, z], h, speed, i } (stand still before the first and after the last). Heading = direction of travel (kept while still) */
export function wayAt(W, t, hStill = 0) {
  if (t <= W[0][0]) return { p: P3(W[0][1], W[0][2]), h: W[0][3] ?? hStill, speed: 0, i: 0, moving: false };
  const n = W.length; if (t >= W[n - 1][0]) { const a = W[max(0, n - 2)], b = W[n - 1]; return { p: P3(b[1], b[2]), h: a[1] === b[1] && a[2] === b[2] ? (b[3] ?? hStill) : hOf(b[1] - a[1], b[2] - a[2]), speed: 0, i: n - 1, moving: false }; }
  let i = 0; while (i < n - 2 && W[i + 1][0] <= t) i++; const a = W[i], b = W[i + 1]; const dt = b[0] - a[0] || 1; const u = (t - a[0]) / dt; const d = hypot(b[1] - a[1], b[2] - a[2]);
  const x = lerp(a[1], b[1], u), z = lerp(a[2], b[2], u);
  return { p: P3(x, z), h: d > 1e-6 ? hOf(b[1] - a[1], b[2] - a[2]) : (a[3] ?? hStill), speed: d / dt, i, moving: d > 1e-6 };
}

// ================================================================ A. STATION FRAMES (PLAN-V2-A section F rule 2): "beside the sign, open to the lens"
/** F = unit vector sign -> that day's K mark (the sign front, given in the plan); the numbers are the plan's, our code recomputes only S, stands and cameras */
export const SIGN_F = { 1: [0.80, 0.60], 2: [-0.61, 0.79], 3: [-0.64, -0.77], 4: [-0.71, 0.71], 5: [0.71, 0.71], 6: [0.55, 0.83], 7: [-0.83, 0.55], 8: [0.50, 0.87], 9: [-0.38, 0.92], 10: [0.37, 0.93], 11: [-0.89, 0.45], 12: [0.96, 0.29] };
const groupXZ = (n) => MARKS[n].map((m) => (m.p ? [m.p[0], m.p[2]] : [m.cow[0], m.cow[2]]));
const meanXZ = (a) => [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length];
export const STATION = {};
for (let n = 1; n <= 12; n++) {
  const sg = SIGNS[n - 1]; const sx = sg.p[0], sz = sg.p[2]; const [fx, fz] = unit(...SIGN_F[n]); const g = meanXZ(groupXZ(n));
  let Sx = -fz, Sz = fx; if ((g[0] - sx) * Sx + (g[1] - sz) * Sz > 0) { Sx = -Sx; Sz = -Sz; } // S = perpendicular to F, pointing AWAY from the gift group
  const pop = [sx + 0.35 * fx + 0.25 * Sx, sz + 0.35 * fz + 0.25 * Sz]; const jun = [pop[0] + 0.75 * Sx, pop[1] + 0.75 * Sz];
  // body heading: F rotated 25 degrees toward the group
  const hF = hOf(fx, fz); const hG = hOf(g[0] - sx, g[1] - sz); const hBody = hF + max(-25 * D2R, min(25 * D2R, angDiff(hF, hG)));
  const tob = [jun[0] + 0.7 * Sx, jun[1] + 0.7 * Sz]; // toboggan parked beside Juno on the S side, its front toward the lens (heading hF)
  STATION[n] = {
    n, sign: P3(sx, sz), F: [fx, fz], S: [Sx, Sz], hF, hBody, group: g,
    poppy: P3(pop[0], pop[1]), juno: P3(jun[0], jun[1]), toboggan: P3(tob[0], tob[1]), tobH: hF,
    bo: P3(tob[0] + 0.0, tob[1] + 0.0, 0.12), // Bo sits on the toboggan (seat top y .12)
    cam: P3(sx + 3.0 * fx, sz + 3.0 * fz, 0.85), camLook: P3(sx + 0.0, sz + 0.0, 0.9), camFov: 34, // station camera: sign + 3F, eye .75-.95, within 40 deg of F
    apron: { c: P3(sx + 4 * fx, sz + 4 * fz), f: [fx, fz], depth: 8, halfAngle: 45 * D2R }, // open ground in front of the sign: nothing > 0.4 m inside (world agent keeps it clear)
    button: P3(sx + 0.052 * fx, sz + 0.052 * fz, 0.62), // the real press point: post centre + F * 0.052, 0.62 above the ground (the post radius is 0.042 plus the button disc)
  };
}
/** kids at day n (n = 1..12) while they stand at the station: Poppy, Juno, toboggan (Bo aboard until the summit step-off) */
export const kidsStand = (n) => { const s = STATION[n]; return { poppy: s.poppy, juno: s.juno, toboggan: s.toboggan, tobH: s.tobH, bodyH: s.hBody }; };

// ================================================================ B. GROUP MARKS (v2 additions)
export const MARKS2 = { ...MARKS }; // every v1 mark list unchanged (index = day); ladies move to LADIES_BAND for V12 (see below)
/** the ladies' new band-shell marks (225-238 they walk 7.5 m north to them), facing S (h 0): front row 5, back row 4 */
export const LADIES_BAND = [
  ...[7.2, 8.2, 9.2, 10.2, 11.2].map((x) => ({ p: G3(x, -28.4), h: 0, row: 'front' })),
  ...[7.7, 8.7, 9.7, 10.7].map((x) => ({ p: G3(x, -29.3), h: 0, row: 'back' })),
];
export const LADIES_MOVE = { t0: 225.0, t1: 238.0 };
/** the ladies' hand-holding circle on the deck: R 1.55 (arms cannot reach at 2.0), 148-238 s, forearm-on-forearm 3-5 cm; centre = the deck centre */
export const LADIES_CIRCLE = { c: [7.5, -21.0], R: 1.55, t0: 148.0, t1: 238.0 };
/** the 10 deck poles (R 4.0 round the deck centre, 2.5 m tall) and the 10 gaps between them (2.4 m wide): the ladies enter from the north (148) and leave north (225-238) THROUGH a gap, never through a pole: heads clear every pole by >= 1.1 m */
export const DECK_POLES = Array.from({ length: 10 }, (_, k) => { const a = k / 10 * 2 * PI + 0.31; return { k, a, p: P3(7.5 + cos(a) * 4.0, -21.0 + sin(a) * 4.0) }; });
export const DECK_GAPS = DECK_POLES.map((q, k) => { const a = q.a + PI / 10; return { k, a, p: P3(7.5 + cos(a) * 4.0, -21.0 + sin(a) * 4.0), width: 2 * 4.0 * sin(PI / 10) - 0.12 }; });
export const DECK_NORTH_GAPS = DECK_GAPS.filter((g) => sin(g.a) < -0.5).map((g) => g.k); // gaps facing north: use these for the entrance and the walk to the band shell
/** lord lantern posts: 2.0 m post 0.65 m west of each lord on the field (10 lords); the pole (1.3 m, left hand) meets the lantern at the top of the leap */
// NOTE: the lord holds the 1.3 m lighting pole in the RIGHT hand (the lantern post stands 0.65 m WEST of him; he faces south, so his right hand is the west side)
export const LORD_POSTS = MARKS[10].map((m, i) => ({ i, p: P3(m.p[0] - 0.65, m.p[2]), height: 2.0, top: P3(m.p[0] - 0.65, m.p[2], 2.0), lord: m.p }));
export const LORD_LIGHT_T0 = 183.02; // the leap ripple lights 10 lanterns in counting order from here
export const LORD_LOOP = { t0: 221.6, t1: 256.0, x0: -13.6, x1: -3.4, z0: -29.4, z1: -26.0, speed: 0.66 }; // follow-the-leader inside the field, single file
/** the pipers' unloading from the bus at E6 (staged steps 0.5 s... see PIPER_UNLOAD) */
export const PIPER_MARKS = MARKS[11];
/** the drummers' rank marches in from behind the crest (PLAN-V2-A section C): start rank at z -46, 0.7 m/s, crest (z -40) near 245.8, halt in the v1 row near 254.4 */
export const DRUMMER_MARCH = { t0: 237.4, t1: 254.4, startZ: -45.9, crestZ: -40.0, crestT: 245.8 };
export function drummerAt(i, t) { // i = 0..11 -> { p, h, walking }
  const m = MARKS[12][i].p; const sx = m[0]; const sp = 0.7; const z0 = m[2] - sp * (DRUMMER_MARCH.t1 - DRUMMER_MARCH.t0); const u = clamp((t - DRUMMER_MARCH.t0) / (DRUMMER_MARCH.t1 - DRUMMER_MARCH.t0)); const z = lerp(z0, m[2], u);
  return { p: P3(sx, z), h: 0, walking: u > 0 && u < 1, visible: t >= DRUMMER_MARCH.t0 - 0.01, speed: sp, startZ: z0 }; // every drummer walks 0.70 m/s from 11.9 m behind his mark; he crests z -40 about 245.5-246.3
}

// ================================================================ C. ROADS, STREET, SHOPS, HOUSES (PLAN-V2-A section D)
export const HOLLY_LANE = { x0: -16, x1: 16, z0: 20.4, z1: 22.4, zc: 21.4, pavement: [22.4, 23.0], pavementLane: 22.7, pavementHalf: 0.15, verge: [17.6, 20.4] };
export const BACK_ROAD_PTS = [[-10.6, 15.6], [-15.4, 15.6], [-17.4, 14.8], [-18, 13.2], [-18, 0], [-18, -30], [-18, -42.4], [-16.6, -44.4], [-4.5, -45]]; // centre line of the truck route, 2.4 wide
export const BACK_ROAD = { width: 2.4, pts: BACK_ROAD_PTS };
export const EAST_ROAD_PTS = { E0: [9.3, 19.5], E1: [12.2, 18.0], E2: [12.6, 0], E3: [12.6, -16], E4: [12.6, -24], E5: [13.6, -29], E6: [15.6, -33.0] };
export const EAST_ROAD = { width: 2.2, pts: EAST_ROAD_PTS };
export const ROAD_BRIDGE = { c: [12.6, -9.1], width: 2.4, length: 4.6, hump: 0.18 }; // timber road bridge over the stream (stream centre z ~ -9.1 at x 12.6)
export const BRIDGE_LANE = { x0: 3.4, x1: 5.0, xc: 4.2, z0: 22.4, z1: 36.2 }; // from the road, through the shop gap (S2 ends 2.8, S3 starts 5.6), over the v1 bridge
export const V1_BRIDGE = { x: 4.2, zc: 29 + 2.4 * sin(4.2 * 0.13 + 0.5), halfLen: 4.05, width: 1.7 };
/** deck height (centre line) of the v1 bridge at z (planks rise 0.35 in the middle: the car's pitch follows it) */
export const bridgeDeckY = (z) => { const z0 = V1_BRIDGE.zc - V1_BRIDGE.halfLen; const u = clamp((z - z0) / (2 * V1_BRIDGE.halfLen)); return u <= 0 || u >= 1 ? 0 : 0.12 + 0.06 + 0.35 * sin(PI * u); };
/** shops: front wall at z 23.0 facing north (h 180), depth 2.2 to z 25.2, walls 2.4 high. door = x range of the door in the front wall */
export const SHOPS = [
  { id: 'S1', name: 'Pear Drop Bakery', x0: -3.4, x1: -0.6, door: [-1.6, -0.9], window: [-3.1, -2.0], windowMid: -2.55, awning: { y0: 1.45, y1: 1.75, depth: 0.7, rail: { y: 1.80, z: 22.15, x: [-2.6, -2.15, -1.7, -1.25] } } },
  { id: 'S2', name: 'Tick-Tock Toys', x0: -0.2, x1: 2.8, door: [0.7, 1.5], window: [1.7, 2.7], windowMid: 2.2 },
  { id: 'S3', name: "Piper's Corner", x0: 5.6, x1: 8.2, door: [6.5, 7.3], doorMid: 6.9, window: [7.4, 8.1] },
  { id: 'S4', name: 'Golden Pears', x0: 8.8, x1: 11.6, door: [9.2, 10.0], awning: { y0: 1.45, y1: 1.75, depth: 0.7 }, crates: { z0: 22.62, z1: 22.98, h: 0.7, x0: 9.3, x1: 10.9 } },
  { id: 'S5', name: 'Post Office', x0: 12.2, x1: 15.0, door: [13.2, 14.0], pillarBox: [14.55, 22.7, 0.22, 1.0] }, // [x, z, radius, height]
].map((s) => ({ ...s, z0: 23.0, z1: 25.2, h: 2.4, hDeg: 180, centre: P3((s.x0 + s.x1) / 2, 24.1) }));
export const SHOP_DOOR = (id) => { const s = SHOPS.find((q) => q.id === id); return P3(s.doorMid ?? (s.door[0] + s.door[1]) / 2, 23.0); };
export const HOUSES = [
  { id: 'H1', name: 'blue slate-roof house', x0: -14.5, x1: -11.5, z0: 18.0, z1: 20.0, h: 2.3, roof: 'slate', yard: { stump: [-12.0, 16.95, 0.22], tedAt: [-12.0, 17.55], logBasket: [-10.9, 17.2] } },
  { id: 'H2', name: 'yellow red-tile house', x0: -8.7, x1: -5.7, z0: 18.0, z1: 20.0, h: 2.3, roof: 'tile', yard: { lineA: [-8.4, 17.2], lineB: [-6.0, 17.2], lineY: 1.45, basket: [-7.2, 17.6] }, letterbox: [-6.0, 20.2] },
].map((s) => ({ ...s, centre: P3((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2) }));
export const LAYBY = { x0: 5.5, x1: 9.5, z0: 18.6, z1: 20.4 };
export const BUS_PARK = P3(7.5, 19.5); export const BUS_PARK_H = 90 * D2R; export const BUS_SIZE = [3.6, 1.9, 1.6]; // length, height, width
export const BUS_DOOR_LAYBY = { x: 8.2, zOut: 20.3, steps: [[8.2, 20.47, 0.32], [8.2, 20.77, 0.16]], side: 'right' }; // right (south) door at the lay-by; the step NEARER the body is 0.32 high, the outer one 0.16: [x, z, top height]
export const SHELTER = { c: P3(7.5, 17.9), size: [1.6, 2.3, 0.8] };
export const STREET_LAMPS = [-15, -10, -2.5, 10.6, 15.5].map((x) => ({ p: P3(x, 20.2), height: 2.6, litFrom: 96 }));
export const BUS_E6 = { park: P3(15.6, -33.0), h: 180 * D2R, door: P3(14.75, -33.0), side: 'left', steps: [[14.5, -33.0, 0.32], [14.22, -33.0, 0.16]], /* left (west) door at E6 */ box: { x: [14.8, 16.4], z: [-34.8, -31.2] } };

// ================================================================ D. COTTAGE GARDEN G1-G9, Nana's board, kitchen nook, door
export const COTTAGE = { c: [-10.5, 11.0], w: 5.5, d: 6.0, hgt: 2.5, eastWallX: -7.75, southWallZ: 14.0 };
export const G1_STONES = [[-6.9, 11.75], [-6.1, 11.95], [-5.3, 12.15], [-4.5, 12.35], [-3.7, 12.5], [-2.9, 12.6], [-2.1, 12.7], [-1.3, 12.75], [-0.6, 12.7]].map(([x, z]) => ({ p: P3(x, z), r: 0.22 }));
export const G1_LANTERNS = [[-6.5, 12.55], [-4.9, 12.75], [-3.3, 13.1], [-1.7, 12.35]].map(([x, z]) => ({ p: P3(x, z), stake: 0.35 }));
export const G2_BED = { c: P3(-5.6, 7.6), size: [1.6, 0.25, 0.7], cabbages: 4, kale: 3 };
export const G3_WOODPILE = { x0: -12.4, x1: -9.4, z0: 14.15, z1: 14.7, h: 0.8 };
export const G5_PEAR = { c: P3(-3.2, 9.6), trunkR: 0.3, mistletoe: P3(-3.6, 9.2, 3.1), feeder: P3(-4.3, 9.4, 2.05), flowerRing: [0.9, 1.2], fallen: [[-2.6, 9.1], [-3.9, 9.3], [-3.4, 8.8]].map(([x, z]) => P3(x, z)) };
export const G6_WINDOW = { c: [-7.70, 1.15, 13.0], size: [1.1, 0.9], sill: 0.7 };
export const G6_NOOK = { x0: -9.6, x1: -7.8, z0: 11.9, z1: 14.0, h: 2.3, counterH: 0.75, nana: [-8.45, 0, 13.0], nanaH: 90 * D2R }; // Nana faces east to the window; hearts "shh" 9.0-9.8 hand >= 3 cm from the lips
/** the real door (CONFLICT FIX: hinge moved from the north jamb z 11.1 to the SOUTH jamb z 12.1, see CONFLICTS2 #1). Leaf 1.0 wide, swings outward (east) to 100 deg */
export const DOOR2 = { hinge: [-7.75, 12.1], width: 1.0, jamb: [11.1, 12.1], openDeg: 100, openT: [[7.0, 100], [38.0, 100]], mat: [-7.2, 0, 11.6], landing: P3(-6.9, 11.6) };
export const doorOpenAt = (t) => { // 0..1 of the leaf swing (opens for Nana's appearances); the world agent drives the hinge
  const W = [[11.2, 12.6], [20.0, 24.0], [28.5, 32.0], [36.0, 40.0], [46.0, 50.0], [62.0, 66.0], [88.0, 92.0], [106.0, 112.0], [136.0, 141.0], [150.0, 158.0]];
  let k = 0; for (const [a, b] of W) k = max(k, smooth(ramp(t, a, a + 0.8)) * (1 - smooth(ramp(t, b - 0.8, b)))); return k;
};
/** Nana's Day Board on the east wall: 4 columns x 3 rows of numbered hooks, hook n = (row, col) in reading order (hook 1 top-left looking at the board from the east, north on the left) */
export const BOARD = { c: [-7.68, 0.98, 10.3], size: [0.7, 0.62], facing: 90 * D2R, rowsY: [1.08, 0.90, 0.72], colsZ: [0.24, 0.08, -0.08, -0.24] };
export const hookPos = (n) => { const i = n - 1; return [BOARD.c[0] + 0.03, BOARD.rowsY[Math.floor(i / 4)], BOARD.c[2] + BOARD.colsZ[i % 4]]; };
export const NANA_BOARD_SPOT = { p: [-7.15, 0, 10.25], h: -90 * D2R }; // she stands east of the board, within her measured reach of every hook (y .78-1.18)
export const HEART_BASKET = P3(-7.25, 10.85); export const BATON_POT = P3(-7.45, 9.45); // CONFLICT FIX: pot moved from (-7.45,12.35) to the north end, see CONFLICTS2 #2
export const BISCUIT_BED = P3(-7.0, 13.0); export const G9_BARROW = { c: P3(-5.4, 13.9), h: 30 * D2R };
export const TRUCK_PARK = { p: P3(-10.6, 15.6), h: -90 * D2R, size: [2.6, 1.5, 1.3], step: { side: 'south', c: [-10.45, 16.42], h: 0.18, door: [-10.45, 16.22], stand: [-10.45, 16.75] }, seat: { p: [-10.45, 0.88, 15.6], u: -0.15, v: 0.10, floor: 0.16, note: 'u forward along the truck (toward the nose), v to the LEFT of the driver; floor 0.16 above the ground' }, exitSide: 'left' };
/** the v1 snowman (PLACES.snowman (-4.5,15.5)): kept by the v2 world unless the world agent removes it; Biscuit's routes keep 1.2 m clear of it either way */
export const V1_SNOWMAN = { p: [-4.5, 15.5], r: 0.5 };

// ================================================================ E. VEHICLES AND VILLAGERS (pure functions of t)
/** the 77 counted lines (every line that is not a header 'The Nth day' / 'My true love'): [start, end] in song seconds. The village's lifeScale (40 % idle) reads this; same list as music/timing.json. */
export const COUNTED = [[6.8, 10.7], [16.36, 18.94], [19.02, 22.1], [28.5, 31.62], [31.7, 33.54], [33.62, 37.1], [43.32, 46.1], [46.18, 48.76], [48.84, 50.48], [50.56, 54.4], [60.68, 63.28], [63.36, 65.46], [65.54, 67.96], [68.04, 69.9], [69.98, 73], [79, 82.52], [82.6, 85.1], [85.18, 87.1], [87.18, 89.68], [89.76, 91.64], [91.72, 95.8], [101.94, 104.24], [104.32, 106.62], [106.7, 109.4], [109.48, 111.46], [111.54, 113.98], [114.06, 116], [116.08, 120.3], [126.52, 128.86], [128.94, 131.24], [131.32, 133.02], [133.1, 136.48], [136.56, 138], [138.08, 141.2], [141.28, 143.2], [143.28, 147.5], [153.08, 156.02], [156.1, 157.88], [157.96, 160.94], [161.02, 162.58], [162.66, 165.98], [166.06, 168.08], [168.16, 170.66], [170.74, 172.64], [172.72, 176.9], [183.02, 185.34], [185.42, 187.74], [187.82, 190.2], [190.28, 191.94], [192.02, 195.4], [195.48, 197.66], [197.74, 200], [200.08, 202.56], [202.64, 204.52], [204.6, 211.1], [216.84, 219.96], [220.04, 221.5], [221.58, 224.76], [224.84, 226.52], [226.6, 229.54], [229.62, 231.34], [231.42, 234.7], [234.78, 236.26], [236.34, 239.66], [239.74, 241.44], [241.52, 248.9], [254.76, 257.14], [257.22, 260.22], [260.3, 262.36], [262.44, 265.18], [265.26, 267.32], [267.4, 269.82], [269.9, 273.38], [273.46, 275.68], [275.76, 278.64], [278.72, 280.46], [280.54, 287.6]];
export const COUNT_WINDOWS = COUNTED;
export const TRAFFIC = {
  // the road is clear (nothing but the listed event) in these windows; the bus uses it 7-20, the W2/W4 crossing 22-36, the pipers cross 166-180
  quiet: [[7, 36], [167, 182]],
  car: [{ t: 40, leg: 'out' }, { t: 66, leg: 'back' }, { t: 124, leg: 'out' }, { t: 146, leg: 'back' }, { t: 218, leg: 'out' }, { t: 240, leg: 'back' }],
  bike: [94, 186, 264], // Postie trip starts (28 s each): never inside the quiet windows or while the car is out
};
// ---- the bus
export const BUS_IN_PTS = [[-16.5, 21.4], [-6.0, 21.4], [0.0, 21.0], [3.6, 20.2], [5.5, 19.5], [7.5, 19.5]];
export const BUS_IN_PATH = makePath(BUS_IN_PTS, 2); // last 2 m straight, heading east
export const BUS_IN = { t0: 7.0, t1: 20.0, ramp: 1.5 };
export const BUS_OUT_PATH = makePath([[7.5, 19.5], [9.3, 19.5], [10.6, 19.0], [12.2, 18.0], [12.6, 14], [12.6, 0], [12.6, -16], [12.6, -24], [13.6, -29], [15.6, -31.0], [15.6, -33.0]], 2);
export const BUS_OUT = { t0: 178.5, t1: 205.6, ramp: 1.5 }; // parks at E6 (15.6,-33) facing north; length/(T-ramp) = speed (checked below)
export const BUS_WHEEL_R = 0.3; export const BUS_WHEELBASE = 2.3;
function vehicleAt(path, t0, t1, ramp, t, wb, flip = false) {
  const u = trap(t, t0, t1, ramp); const s = u * path.total; const a = path.at(s); const f = path.at(min(path.total, s + wb / 2)); const b = path.at(max(0, s - wb / 2));
  const pitch = Math.atan2(f.y - b.y, wb); return { p: [a.x, a.y, a.z], h: a.h, pitch, s, wheel: s / BUS_WHEEL_R, speed: (path.total / (t1 - t0 - ramp)) * (u > 0 && u < 1 ? 1 : 0), moving: u > 0 && u < 1 };
}
/** bus state at t: { vis, phase, p, h, pitch, wheel (rad), moving, doorOpen 0..1 (the side door), engine (exhaust puff on) } */
export function busAt(t) {
  if (t < BUS_IN.t0) return { vis: false, phase: 'away' };
  if (t < BUS_OUT.t0) {
    const v = vehicleAt(BUS_IN_PATH, BUS_IN.t0, BUS_IN.t1, BUS_IN.ramp, t, BUS_WHEELBASE);
    const door = max(smooth(ramp(t, 20.4, 21.2)) * (1 - smooth(ramp(t, 27.0, 28.0))), smooth(ramp(t, 166.5, 167.5)) * (1 - smooth(ramp(t, 178.0, 178.4))));
    return { vis: true, phase: t < BUS_IN.t1 ? 'arrive' : 'parked', doorSide: 'right', ...v, doorOpen: door, engine: t < BUS_IN.t1 + 0.5 || (t > 168 && t < 178.5) };
  }
  const v = vehicleAt(BUS_OUT_PATH, BUS_OUT.t0, BUS_OUT.t1, BUS_OUT.ramp, t, BUS_WHEELBASE);
  const door = smooth(ramp(t, BUS_OUT.t1 + 0.2, BUS_OUT.t1 + 0.9)) * (1 - smooth(ramp(t, 211.2, 212.0)));
  return { vis: true, phase: t < BUS_OUT.t1 ? 'depart' : 'parkedE6', doorSide: 'left', ...v, doorOpen: door, engine: t < BUS_OUT.t1 + 0.5 };
}
// ---- Nana's truck
export const TRUCK_PATH = makePath(BACK_ROAD_PTS.map((p) => [...p]), 2);
export const TRUCK_RUN = { t0: 174.5, t1: 207.0, ramp: 1.0 };
export const TRUCK_SIZE = [2.6, 1.5, 1.3]; export const TRUCK_WHEEL_R = 0.28; export const TRUCK_WHEELBASE = 1.7;
/** truck at t: { p, h, pitch, wheel, moving, phase: 'parked'|'boarding'|'driving'|'parkedFar', doorOpen, engine } */
export function truckAt(t) {
  if (t < TRUCK_RUN.t0) return { p: TRUCK_PARK.p, h: TRUCK_PARK.h, pitch: 0, wheel: 0, moving: false, phase: t > 173.0 ? 'boarding' : 'parked', doorOpen: smooth(ramp(t, 172.8, 173.4)), engine: t > 173.8 };
  const v = vehicleAt(TRUCK_PATH, TRUCK_RUN.t0, TRUCK_RUN.t1, TRUCK_RUN.ramp, t, TRUCK_WHEELBASE);
  { let sx = 0, sz = 0; for (let k = -6; k <= 6; k++) { const hh = vehicleAt(TRUCK_PATH, TRUCK_RUN.t0, TRUCK_RUN.t1, TRUCK_RUN.ramp, Math.min(TRUCK_RUN.t1, Math.max(TRUCK_RUN.t0, t + k * 0.25)), TRUCK_WHEELBASE).h; sx += Math.cos(hh); sz += Math.sin(hh); } v.h = Math.atan2(sz, sx); } // heading low-pass +-1.5 s (cast saw 86-116 deg/s turns)
  return { ...v, phase: t < TRUCK_RUN.t1 ? 'driving' : 'parkedFar', doorOpen: t < TRUCK_RUN.t0 + 0.6 ? 1 : 0, engine: t < TRUCK_RUN.t1 + 0.4 };
}
/** the staged climb into the truck: Nana walks from the board to the south door and up the 0.18 m step (feet planted, side-on); visible 173.0-174.5 */
export const NANA_TRUCK = { from: [-7.15, 10.25], stand: P3(-10.45, 16.75), door: P3(-10.45, 16.22), step: P3(-10.45, 16.42, 0.18), doorSide: 'south', seat: [-10.45, 0.88, 15.6], seatLocal: TRUCK_PARK.seat, exit: P3(-4.5, -46.2), exitSide: 'left (north, the truck faces east at the far end)', t: { walk0: 145.0, loaded: 173.0, up0: 173.4, seated: 174.2, out0: 207.2, onGround: 209.0 } }; // village agent's values (they win): she climbs on the SOUTH side, side-on to the lay-by cameras
// ---- the blue car (2.2 x 1.1), Holly Lane lane z 21.55 both ways, bridge lane, village street z 36.2 offstage to the east
export const CAR_SIZE = [2.2, 1.1]; export const CAR_WHEEL_R = 0.22; export const CAR_WHEELBASE = 1.4;
export const CAR_OUT_PTS = [[19.5, 21.4], [7.0, 21.4], [5.4, 21.8], [4.4, 22.9], [4.2, 24.5], [4.2, 34.4], [4.7, 35.9], [6.4, 36.3], [20, 36.3]];
export const CAR_BACK_PTS = [[20, 36.3], [6.6, 36.3], [4.9, 35.6], [4.2, 34.0], [4.2, 24.5], [4.5, 22.6], [6.2, 21.6], [9.0, 21.4], [19.5, 21.4]];
export const CAR_OUT_PATH = makePath(CAR_OUT_PTS, 2); export const CAR_BACK_PATH = makePath(CAR_BACK_PTS, 2);
export const CAR_SPEED = 2.4; // gentle
export function carAt(t) { // -> { vis, p, h, pitch, wheel, moving } (pitch includes the arch of the bridge)
  for (const e of TRAFFIC.car) {
    const path = e.leg === 'out' ? CAR_OUT_PATH : CAR_BACK_PATH; const dur = path.total / CAR_SPEED + 2; // 1 s ramps each side
    if (t >= e.t && t <= e.t + dur) {
      const u = trap(t, e.t, e.t + dur, 1.0); const s = u * path.total; const a = path.at(s); const ya = (z) => groundY(4.2, z) + bridgeDeckY(z);
      const onBridge = abs(a.x - V1_BRIDGE.x) < 0.9 && a.z > V1_BRIDGE.zc - 4.2 && a.z < V1_BRIDGE.zc + 4.2; const dir = a.tz >= 0 ? 1 : -1; const f = path.at(min(path.total, s + 0.7)); const b = path.at(max(0, s - 0.7));
      const yy = (q) => (abs(q.x - V1_BRIDGE.x) < 0.9 ? ya(q.z) : q.y); const y = onBridge ? ya(a.z) : a.y; const pitch = Math.atan2(yy(f) - yy(b), hypot(f.x - b.x, f.z - b.z));
      return { vis: true, p: [a.x, y, a.z], h: a.h, pitch, wheel: s / CAR_WHEEL_R, moving: u > 0 && u < 1, leg: e.leg, dir, onBridge };
    }
  }
  return { vis: false };
}
// ---- Postie Kit on the bike: lane z 20.75 (north lane), letterbox post (-6.0, 20.2)
export const BIKE_LEN = 1.6; export const BIKE_WHEEL_R = 0.3;
export const BIKE_OUT = makePath([[13.4, 22.5], [12.2, 22.5], [11.0, 21.85], [9.5, 20.75], [-2.0, 20.75], [-4.4, 20.75], [-5.4, 20.8]], 2); // stops with the right (north) foot down 0.5 m from the post
export const BIKE_BACK = makePath([[-5.4, 20.8], [-6.5, 21.1], [-7.2, 21.45], [-6.6, 21.6], [-5.4, 21.6], [9.0, 21.6], [12.2, 22.2], [13.4, 22.5]], 2);
export const BIKE_TRIP = { ride: 10.5, post: 4.0, turn: 1.0, back: 12.0, mount: 0.5 }; // out 0.5-11, posts 11-15 (foot down, hand in satchel), U-turn 15-16, back 16-28
export const BIKE_PARK = { p: [13.4, 22.5], hEast: 1.326, hWest: BIKE_OUT.at(0).h };
export function bikeAt(t) { // -> { vis (always), parked, p, h, pitch, wheel, crank, moving, posting, leg }. Between trips the bike stands parked at the post office (13.4, 22.5) heading hEast; it turns in place to hWest 3.0 -> 1.0 s before a trip.
  const park = (h) => ({ vis: true, parked: true, p: P3(13.4, 22.5), h, pitch: 0, wheel: 0, crank: 0, moving: false, posting: 0, leg: 'park' });
  const wrap = (d) => { d = (d + PI) % (2 * PI); if (d < 0) d += 2 * PI; return d - PI; };
  for (const t0 of TRAFFIC.bike) {
    const T = BIKE_TRIP; const tEnd = t0 + T.mount + T.ride + T.post + T.turn + T.back;
    if (t < t0 - 3 || t > tEnd + 0.5) continue;
    if (t < t0) { const k = smooth(ramp(t, t0 - 3.0, t0 - 1.0)); return { ...park(BIKE_PARK.hEast + wrap(BIKE_PARK.hWest - BIKE_PARK.hEast) * k), leg: 'turn' }; }
    const a0 = t0 + T.mount; const a1 = a0 + T.ride; const b1 = a1 + T.post; const c1 = b1 + T.turn; const d1 = c1 + T.back;
    if (t < a0) return { ...park(BIKE_PARK.hWest), leg: 'mount' };
    let path, u, leg; if (t <= a1) { path = BIKE_OUT; u = trap(t, a0, a1, 1.2); leg = 'out'; } else if (t <= b1) { path = BIKE_OUT; u = 1; leg = 'post'; } else { path = BIKE_BACK; u = trap(t, b1, d1, 1.2); leg = 'back'; }
    const s = u * path.total; const a = path.at(s); const f = path.at(min(path.total, s + 0.8)); const b = path.at(max(0, s - 0.8));
    const sw = leg === 'back' ? BIKE_OUT.total : 0; const posting = leg === 'post' ? smooth(ramp(t, a1, a1 + 0.5)) * (1 - smooth(ramp(t, b1 - 0.5, b1))) : 0;
    return { vis: true, parked: false, p: [a.x, a.y, a.z], h: a.h, pitch: Math.atan2(f.y - b.y, 1.6), wheel: (sw + s) / BIKE_WHEEL_R, crank: ((sw + s) / BIKE_WHEEL_R) * 0.55, moving: leg !== 'post' && u > 0 && u < 1, posting, leg, post: [-6.0, groundY(-6, 20.2), 20.2] };
  }
  return park(BIKE_PARK.hEast);
}
// ---- walkers on the south pavement (lane z 22.7, 0.3 m wide: only one at a time per stretch). [t, x, z] waypoints; speeds are printed by tools/twelve/check-data2.mjs
const PZ = 22.7;
export const PEDS = {
  // W4 shopper: off the bus (door x 8.6) 22-28, across to the grocer crates (curb side z 22.5), browses; gets the pear from Mr Plum at 140; leaves WEST along the pavement 157-205 (the crates stand in front of the grocer door)
  W4: { id: 'W4', kind: 'shopper', speedCap: 0.55, W: [[22.0, 8.6, 20.75], [28.0, 8.6, 20.75], [32.0, 8.9, 22.2], [34.0, 9.6, 22.36], [38.0, 10.6, 22.36], [146.0, 10.6, 22.36], [149.0, 10.0, 22.36], [155.0, 8.8, 22.36], [157.0, 8.5, PZ], [205.0, -16.5, PZ]], board: [22.0, 28.0] },
  // W2 old man with the dachshund: off the bus (door x 7.7) 24-30, across, west to the bakery window (-2.55) 55-62, back west and out by 93 at 0.45 m/s
  W2: { id: 'W2', kind: 'oldman+dog', speedCap: 0.45, W: [[24.0, 7.7, 20.75], [30.0, 7.7, 20.75], [34.0, 7.4, 22.4], [36.0, 7.0, PZ], [58.0, -2.55, PZ], [64.0, -2.55, PZ], [95.5, -16.5, PZ]], board: [24.0, 30.0], leadLen: 1.0 },
  // W3 two kids carrying a small tree: enter from the west end, walk east, in through the toy-shop door (x 1.1) at 0.5 m/s
  W3: { id: 'W3', kind: 'kids+tree', speedCap: 0.5, W: [[96.0, -16.5, PZ], [131.0, 0.9, PZ], [133.0, 1.1, 23.3], [135.0, 1.1, 23.9]], enters: 'S2' },
  // W1 mum with the pram: from the west end to the bakery window, 5 s stop, back west (she never passes anyone on the 0.6 m pavement)
  W1: { id: 'W1', kind: 'mum+pram', speedCap: 0.55, W: [[212.0, -16.5, PZ], [238.0, -2.2, PZ], [243.0, -2.2, PZ], [269.0, -16.5, PZ]] },
};
export const pedAt = (id, t) => { const P = PEDS[id]; const r = wayAt(P.W, t, 180 * D2R); return { ...r, vis: t >= P.W[0][0] && t <= P.W[P.W.length - 1][0] + 0.001, id }; };
// ---- pipers: board 168-178 from the music shop door, unload 205.6+ at the E6 bus door
export const PIPER_BOARD = { t0: 168.0, step: 0.5, door: SHOP_DOOR('S3'), busDoorY: BUS_DOOR_LAYBY, crossZ: [22.4, 20.8], t1: 178.0 };
export const PIPER_UNLOAD = { t0: 205.8, step: 0.4, door: BUS_E6.door, order: 'west marks first', speed: 0.7 };
/** piper i (0..10, i = mark index west to east): out the shop door, across the road, up the bus steps (boarding) or down the E6 steps and on to its mark (unloading) */
export function piperPlan(i) {
  const m = MARKS[11][i].p; const board0 = PIPER_BOARD.t0 + i * PIPER_BOARD.step; const un0 = PIPER_UNLOAD.t0 + i * PIPER_UNLOAD.step;
  const d = hypot(m[0] - BUS_E6.door[0], m[2] - BUS_E6.door[2]); const arrive = un0 + 0.6 + d / PIPER_UNLOAD.speed;
  return { board: { shopDoor: PIPER_BOARD.door, t: board0, onBus: board0 + 7.0 }, unload: { t: un0, from: BUS_E6.door, to: m, arrive, h: MARKS[11][i].h }, mark: m };
}
// ---- Nana's summit march (237-253.4): out of the kids' sight until the crest; speeds checked in CONFLICTS2 #5
export const NANA_SUMMIT = { wait: P3(0, -43.0), crest: P3(0, -40.0), halt: P3(0, -32.0), t: { walk0: 237.0, crest: 242.0, halt: 253.4, hug: 254.3, hearts: [285.0, 287.0] }, truckStop: P3(-4.5, -45), truckStopH: 90 * D2R };
export const NANA_MARCH = [[207.0, -4.5, -45.0], [214.0, -2.0, -43.8], [219.0, 0, -43.0], [237.0, 0, -43.0], [242.0, 0, -40.0], [253.4, 0, -32.0]];
export const nanaSummitAt = (t) => wayAt(NANA_MARCH, t, 180 * D2R);
// ---- Biscuit's route table (PLAN-V2-A section C). [t, x, z, act]; the act applies from that waypoint until the next one. Gaits: sleep/lie/sit/walk/trot/run/bow
export const BISCUIT_ROUTE = [
  [0.0, -7.0, 13.0, 'sleep'], [23.0, -7.0, 13.0, 'wake'], [26.0, -7.0, 13.0, 'watch'], [56.5, -7.0, 13.0, 'rise'],
  [57.5, -7.0, 13.0, 'trot'], [58.2, -6.4, 13.0, 'trot'], [59.4, -5.9, 12.2, 'trot'], [65.0, 3.3, 11.4, 'bow'], [69.6, 3.3, 11.4, 'retreat'], // play-bows at the hens 1.5 m away, hens march at him
  [70.0, 3.3, 11.4, 'trot'], [76.0, -5.6, 12.1, 'trot'], [77.2, -6.4, 13.0, 'trot'], [78.2, -7.0, 13.0, 'lie'],
  [90.4, -7.0, 13.0, 'rise'], [91.0, -7.0, 13.0, 'trot'], [91.6, -6.4, 13.0, 'trot'], [92.4, -5.5, 12.1, 'pickup'], [93.0, -5.5, 12.1, 'carry'], [94.0, -6.4, 11.6, 'carry'], [94.8, -7.1, 11.4, 'give'], [97.5, -7.1, 11.4, 'sit'], [99.0, -7.1, 11.4, 'trot'], [100.6, -6.2, 11.7, 'trot'], [102.2, -6.0, 13.0, 'trot'], [103.4, -7.0, 13.0, 'lie'],
  [118.6, -7.0, 13.0, 'rise'], [119.4, -7.0, 13.0, 'trot'], [121.8, -6.0, 14.9, 'trot'], [124.5, -3.6, 17.7, 'sit'], // street verge: fetch with the snowman kids (they stand at x -2.3..-1.6)
  [126.0, -3.6, 17.7, 'run'], [127.6, -5.2, 16.8, 'pickup'], [128.2, -5.2, 16.8, 'carry'], [130.6, -3.6, 17.7, 'give'], [135.0, -3.6, 17.7, 'sit'],
  [138.0, -3.6, 17.7, 'run'], [139.6, -5.4, 16.6, 'pickup'], [140.2, -5.4, 16.6, 'carry'], [142.6, -3.6, 17.7, 'give'], [147.0, -3.6, 17.7, 'sit'],
  [150.0, -3.6, 17.7, 'run'], [151.6, -4.6, 17.8, 'pickup'], [152.2, -4.6, 17.8, 'carry'], [154.4, -3.6, 17.7, 'give'], [159.0, -3.6, 17.7, 'sit'],
  [162.0, -3.6, 17.7, 'run'], [163.6, -5.2, 17.0, 'pickup'], [164.2, -5.2, 17.0, 'carry'], [166.4, -3.6, 17.7, 'give'], [172.0, -3.6, 17.7, 'sit'],
  [173.0, -3.6, 17.7, 'trot'], [175.0, -6.8, 16.2, 'trot'], [177.5, -9.0, 14.6, 'sit'], [203.0, -9.0, 14.6, 'sit'], // trots after the truck, sits, ears droop (sad)
  [204.0, -9.0, 14.6, 'trot'], [205.5, -7.4, 14.8, 'trot'], [206.8, -7.0, 13.0, 'sad'], [209.0, -7.0, 13.0, 'rise'], [209.6, -7.0, 13.0, 'run'], [210.6, -7.2, 14.8, 'run'], [211.8, -5.7, 16.3, 'run'], [213.8, -3.0, 16.3, 'run'], [216.5, 2.2, 15.8, 'sit'], // the kids whistle, he runs to the canes
  [297.0, 2.2, 15.8, 'sit'], [297.6, 2.2, 15.8, 'run'], [299.5, 3.55, 12.3, 'rail'], [304.8, 3.55, 12.3, 'rail'],
];
export const biscuitAt = (t) => { const r = wayAt(BISCUIT_ROUTE, t, 0); const a = BISCUIT_ROUTE[r.i]; let act = a[3]; if (r.moving && (act === 'sit' || act === 'sleep' || act === 'lie' || act === 'watch' || act === 'wake' || act === 'sad' || act === 'rail' || act === 'give')) act = 'trot'; const fix = !r.moving ? stillHeading(r.i) : r.h; return { ...r, h: fix, act, atRest: !r.moving }; };
function stillHeading(i) { const a = BISCUIT_ROUTE[i]; const key = a[3]; if (key === 'rail') return -90 * D2R; if (key === 'sit' && a[1] === 2.2) return 180 * D2R; if (key === 'sad' || key === 'lie' || key === 'sleep' || key === 'wake' || key === 'watch') return 90 * D2R; if (key === 'bow') return 60 * D2R; let j = i; while (j > 0 && BISCUIT_ROUTE[j][1] === BISCUIT_ROUTE[j - 1][1] && BISCUIT_ROUTE[j][2] === BISCUIT_ROUTE[j - 1][2]) j--; if (j > 0) return hOf(BISCUIT_ROUTE[j][1] - BISCUIT_ROUTE[j - 1][1], BISCUIT_ROUTE[j][2] - BISCUIT_ROUTE[j - 1][2]); return 0; }
export const WOOL_BALL = { r: 0.06, roll: [[84.0, -7.45, 11.7], [90.2, -5.5, 12.0]], jawT: [93.0, 94.8], gives: [-7.1, 11.4] }; // rolls off the porch (door open 88-92), rests at (-5.5,12.0), carried 93.0-94.8
// ---- the snowman kids (girl 1.0 m, boy 1.08 m) on the street verge; ball path and the build timeline
export const SNOW_SPOT = { x: [-4.4, -1.2], z: [18.0, 19.8], base: [-2.8, 18.9] };
export const SNOW_BALL_PATH = makePath([[-4.0, 18.3], [-3.2, 19.3], [-2.4, 18.4], [-1.9, 19.2], [-2.8, 18.9]], 2);
export const SNOW_MID_PATH = makePath([[-4.4, 18.4], [-4.2, 19.7], [-3.4, 20.5], [-2.7, 20.4], [-2.0, 19.9]], 2); // the middle ball is rolled round the SOUTH side, then lifted in an arc onto the base
export const SNOW_R = { base: 0.45, mid: 0.33, head: 0.24 }; export const SNOW_KID_SPOT = { girl: [-3.3, 19.8], boy: [-2.3, 19.8] }; // working spots south of the snowman, facing north
const sRamp = (t, a, b) => clamp((t - a) / (b - a));
/** snowman state at t (mirrors TwelveVillage2Walkers.ballAt): base rolled 2-54 (r .15 -> .45), mid rolled 62.4-80 (r .12 -> .33) then lifted 86-95 in an arc (up to 1.35 m, over, down), head lifted 100-108, carrot 113, hat 126, scarf 134, buttons 138-142 */
export function snowmanAt(t) {
  const BASE = SNOW_SPOT.base; const BR = SNOW_R.base, MR = SNOW_R.mid, HR = SNOW_R.head; const MY = 1.18, HY = 1.71; // the village agent's values: the mid ball slides to the base top y 1.18; the head centre y 1.71
  const rr = lerp(0.15, BR, smooth(sRamp(t, 2, 54))); const q = SNOW_BALL_PATH.at(trap(t, 2, 54, 6) * SNOW_BALL_PATH.total);
  const base = { p: t < 54 ? [q.x, rr, q.z] : [BASE[0], BR, BASE[1]], r: t < 54 ? rr : BR };
  const mr = lerp(0.12, MR, smooth(sRamp(t, 62.4, 80))); const mq = SNOW_MID_PATH.at(trap(t, 62.4, 80, 4) * SNOW_MID_PATH.total); let mp = [mq.x, mr, mq.z]; const lk = smooth(sRamp(t, 86, 95));
  if (t >= 80) { const e = SNOW_MID_PATH.at(SNOW_MID_PATH.total); const hi = 1.35; const up = smooth(clamp(lk * 2)), over = smooth(clamp(lk * 2 - 0.7)); mp = [lerp(e.x, BASE[0], over), lk < 0.5 ? lerp(MR, hi, up) : lerp(hi, MY, smooth(clamp(lk * 2 - 1))), lerp(e.z, BASE[1], over)]; if (lk >= 1) mp = [BASE[0], MY, BASE[1]]; }
  const hl = smooth(sRamp(t, 100, 108)); const head = { p: [lerp(-3.7, BASE[0], hl), hl < 0.5 ? lerp(HR, 1.55, hl * 2) : lerp(1.55, HY, (hl - 0.5) * 2), lerp(20.0, BASE[1], hl)], r: HR, visible: t >= 98, on: hl };
  return { base, mid: { p: mp, r: mr, lifted: lk }, head, carrotT: 113.0, hatT: 126.0, scarfT: 134.0, buttonsT: 138.0, done: t >= 142.0 };
}
export const SNOW_KIDS_PHASES = [[0, 54.4, 'roll base'], [54.4, 96.3, 'roll + lift mid ball'], [96.3, 120.8, 'head + carrot'], [120.8, 148.0, 'hat + scarf'], [148.0, 211.6, 'fetch with Biscuit (stick throws 3 m)'], [211.6, 287.6, 'sit by the snowman, watch the summit'], [287.6, 304.8, 'wave']];
/** where each snowman kid stands at t: the village agent's own path (rolling behind the ball, south-side working spots, no jump at 148: eased 148-152) */
export function snowKidsAt(t) {
  const out = {}; const sm4 = (a, b, x) => smooth(sRamp(x, a, b));
  for (const who of ['girl', 'boy']) {
    const side = who === 'girl' ? 0.28 : -0.28;
    const roll = (x) => { const q = SNOW_BALL_PATH.at(trap(x, 2, 54, 6) * SNOW_BALL_PATH.total); const back = 0.55 + lerp(0.15, SNOW_R.base, smooth(sRamp(x, 2, 54))); return [q.x - q.tx * back + -q.tz * side, q.z - q.tz * back + q.tx * side]; };
    const midp = (x) => { const q = SNOW_MID_PATH.at(trap(x, 62.4, 80, 4) * SNOW_MID_PATH.total); const back = 0.55 + SNOW_R.mid; return [q.x - q.tx * back + -q.tz * side, q.z - q.tz * back + q.tx * side]; };
    const spot = SNOW_KID_SPOT[who]; const play = who === 'girl' ? [-1.6, 19.0] : [-2.3, 19.2]; const sit = who === 'girl' ? [-3.45, 20.2] : [-2.15, 20.2];
    const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; let p;
    if (t < 54.4) p = roll(t); else if (t < 62.4) p = mix(roll(54.4), midp(62.4), sm4(54.4, 62.4, t)); else if (t < 80.5) p = midp(t); else if (t < 84) p = mix(midp(80.5), spot, sm4(80.5, 84, t));
    else if (t < 148) p = spot; else if (t < 152) p = mix(spot, play, sm4(148, 152, t)); else if (t < 208) p = play; else if (t < 213) p = mix(play, sit, sm4(208, 213, t)); else if (t < 287) p = sit; else p = mix(sit, spot, sm4(287, 291, t));
    out[who] = { p: P3(p[0], p[1]), act: SNOW_KIDS_PHASES.find((x) => t >= x[0] && t < x[1])?.[2] };
  }
  out.snow = snowmanAt(t); return out;
}
/** the static villagers (their working spots; the village agent animates the jobs). p = [x, z], h = heading, area = what they use */
export const VILLAGERS = {
  bea: { name: 'Baker Bea', p: [-1.25, 22.55], h: 180 * D2R, hgt: 1.25, skin: '#c68863', job: 'sweeps her step to 60 s; crumb cloth every 18 s from 120 s at the awning rail', step: [-1.25, 23.0] },
  ottoline: { name: 'Mr Ottoline', p: [1.1, 22.7], h: 180 * D2R, hgt: 1.5, skin: '#6f4631', job: 'winds the toy soldier at the door; waves at the bus' },
  melody: { name: 'Mrs Melody', p: [7.7, 22.65], h: 180 * D2R, hgt: 1.35, skin: '#e2a679', job: 'accordion 8 s on / 8 s off; waves the pipers off at 178' },
  plum: { name: 'Mr Plum', p: [11.18, 22.6], h: -90 * D2R, hgt: 1.2, skin: '#f6c29f', job: 'stacks pears on the crates; hands a pear to W4 at 140', crates: SHOPS[3].crates },
  rosa: { name: 'Rosa', p: [-6.62, 17.5], h: 180 * D2R, lineY: 1.28, hgt: 1.4, skin: '#9a6747', job: 'pegs clothes on the line (6 s cycle; 2 -> 8 items over the film); waves at 174' },
  ted: { name: 'Grandpa Ted', p: [-12.0, 17.55], h: 180 * D2R, hgt: 1.45, skin: '#e0b090', job: 'chops logs at the stump (-12.0, 16.95); pauses 173-176' },
};
export const BAKER_CAT = { p: [-2.5, 0.85, 24.6], note: 'tabby on the bakery inside sill' };
export const ROBINS = [[7.0, 2.3, 17.9], [8.0, 2.3, 17.9]]; // bus shelter roof

// ================================================================ F. THE COLLISION MAP
// Every solid thing a body can hit, in ONE list. kind: 'box' size [w, h, d] (local x, y, local z), 'cyl' size [r, h], 'ell' size [rx, h, rz] (water / no-walk).
// centre = [x, y, z] (y = vertical middle). yaw = three.js rotation.y (local +z -> (sin yaw, 0, cos yaw)). owner = the module that builds the object.
// tags: 'low' = <= 0.3 m, people may step over (not for wheels); 'water'; 'thin' (rail/posts); 'door'. t0/t1 = only solid in that window.
export const SOLIDS = [];
const add = (id, owner, kind, centre, size, yaw = 0, tags = [], extra = {}) => SOLIDS.push({ id, owner, kind, centre, size, yaw, tags, ...extra });
const gy = (x, z) => groundY(x, z);
const box = (id, owner, x, z, w, h, d, yaw = 0, tags = [], base = null, extra = {}) => add(id, owner, 'box', [x, (base ?? gy(x, z)) + h / 2, z], [w, h, d], yaw, tags, extra);
const cyl = (id, owner, x, z, r, h, tags = [], base = null, extra = {}) => add(id, owner, 'cyl', [x, (base ?? gy(x, z)) + h / 2, z], [r, h], 0, tags, extra);
const wall = (id, owner, a, b, h, th, tags = ['thin']) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; const l = hypot(b[0] - a[0], b[1] - a[1]); box(id, owner, x, z, th, h, l, atan2(b[0] - a[0], b[1] - a[1]), tags); };
// ---- the cottage, garden, fence
box('cottage', 'world', -10.5, 11.0, 5.7, 2.6, 6.2);
box('woodpile', 'world', (G3_WOODPILE.x0 + G3_WOODPILE.x1) / 2, (G3_WOODPILE.z0 + G3_WOODPILE.z1) / 2, G3_WOODPILE.x1 - G3_WOODPILE.x0, G3_WOODPILE.h, G3_WOODPILE.z1 - G3_WOODPILE.z0);
box('raised-bed', 'world', G2_BED.c[0], G2_BED.c[2], 1.6, 0.25 + 0.35, 0.7, 0, ['low']);
cyl('pear-trunk', 'world', -3.2, 9.6, 0.32, 3.0);
box('wheelbarrow', 'world', G9_BARROW.c[0], G9_BARROW.c[2], 0.6, 0.55, 1.3, G9_BARROW.h);
box('heart-basket', 'world', HEART_BASKET[0], HEART_BASKET[2], 0.34, 0.3, 0.34, 0, ['low']);
cyl('baton-pot', 'world', BATON_POT[0], BATON_POT[2], 0.12, 0.45, ['low']);
box('biscuit-bed', 'world', BISCUIT_BED[0], BISCUIT_BED[2], 0.8, 0.18, 0.6, 0, ['low']);
box('day-board', 'world', -7.66, 10.3, 0.06, 0.62, 0.7, 0, ['thin'], 0.98 - 0.31);
for (const [i, x] of [-3.2, -1.6, 0, 1.6, 3.0].entries()) cyl(`candy-cane-${i}`, 'world', x, 17, 0.06, 1.25, ['thin']);
for (const [i, p] of G1_LANTERNS.entries()) cyl(`path-lantern-${i}`, 'world', p.p[0], p.p[2], 0.03, 0.35, ['thin', 'low']);
// the cottage door leaf while it is open (swung to 100 deg about the south jamb)
add('door-leaf', 'world', 'box', [-7.2, 1.0, 12.17], [1.0, 2.0, 0.06], PI / 2 - 0.2, ['door', 'thin'], { t0: 11.6, t1: 160 });
// ---- fence: ellipse centre (0.5,10) rx 8.5 rz 6.5, phi 150..400 deg; v2 removes the north span phi 235..300 and the cottage part
{
  const fp = (phi) => [0.5 + 8.5 * cos(phi), 10 + 6.5 * sin(phi)]; const inCot = (p) => p[0] < -6.5 && p[0] > -14 && p[1] > 7.4 && p[1] < 14.6;
  const spans = [[150, 235], [300, 400]];
  for (const [a, b] of spans) { const n = Math.round((b - a) / 5); for (let i = 0; i < n; i++) { const p0 = fp((a + (b - a) * i / n) * D2R), p1 = fp((a + (b - a) * (i + 1) / n) * D2R); if (inCot(p0) || inCot(p1)) continue; wall(`fence-${a}-${i}`, 'world', p0, p1, 0.72, 0.08); } }
  for (const phi of [235, 300]) { const p = fp(phi * D2R); cyl(`hedge-post-${phi}`, 'world', p[0], p[1], 0.1, 0.9, ['thin']); }
  const ang = Math.atan2(0.306, 0.952); for (const sx of [-1, 1]) cyl(`gate-post-${sx}`, 'world', 3.8 + sx * 0.95 * cos(ang), 4.0 + sx * 0.95 * sin(ang), 0.08, 1.3, ['thin']);
}
// ---- the 12 signs (post + board, board faces F) and the lane features
for (let n = 1; n <= 12; n++) { const st = STATION[n]; cyl(`sign-post-${n}`, 'world', st.sign[0], st.sign[2], 0.05, 1.7, ['thin']); box(`sign-board-${n}`, 'world', st.sign[0], st.sign[2], 0.8, 0.88, 0.06, st.hF, ['thin'], st.sign[1] + 0.65); }
// ---- stations 2-5
box('dovecote-ledge', 'world', 0.2, 8.36, 0.96, 0.05, 0.72, 0, ['thin'], 1.42); cyl('dovecote-pole', 'world', 0.2, 8.1, 0.07, 1.45, ['thin']); box('dovecote-house', 'world', 0.2, 8.0, 0.7, 0.55, 0.45, 0, [], 1.5);
{ const cx = 7.0, cz = 11.4, wt = 0.06; // hollow hen coop: floor, roof, east/north/south walls, west wall with the pop-door opening (z 11.61-11.95, y 0.30-0.70)
  box('coop-floor', 'world', cx, cz, 1.4, 0.06, 1.6, 0, ['low'], 0.22); box('coop-roof', 'world', cx, cz, 1.5, 0.12, 1.7, 0, ['thin'], 0.86); box('coop-east', 'world', cx + 0.7 - wt / 2, cz, wt, 0.64, 1.6, 0, [], 0.22);
  box('coop-north', 'world', cx, cz - 0.8 + wt / 2, 1.4, 0.64, wt, 0, [], 0.22); box('coop-south', 'world', cx, cz + 0.8 - wt / 2, 1.4, 0.64, wt, 0, [], 0.22);
  box('coop-west-a', 'world', cx - 0.7 + wt / 2, (cz - 0.8 + 11.61) / 2, wt, 0.64, 11.61 - (cz - 0.8), 0, [], 0.22); box('coop-west-b', 'world', cx - 0.7 + wt / 2, (11.95 + cz + 0.8) / 2, wt, 0.64, (cz + 0.8) - 11.95, 0, [], 0.22);
  box('coop-west-sill', 'world', cx - 0.7 + wt / 2, 11.78, wt, 0.08, 0.34, 0, ['low'], 0.22); box('coop-west-lintel', 'world', cx - 0.7 + wt / 2, 11.78, wt, 0.16, 0.34, 0, ['thin'], 0.70); }
box('coop-ramp', 'world', 5.98, 11.78, 0.98, 0.3, 0.34, 0, ['low']);
box('bird-table-top', 'world', 5.63, 6.57, 1.14, 0.05, 0.49, atan2(-0.6, 0.8), ['thin'], 0.705); cyl('bird-table-pole', 'world', 5.63, 6.57, 0.07, 0.75, ['thin']);
box('ring-stand', 'world', 0.4, 1.6, 2.46, 0.31, 0.62, 0, ['low'], 0.22);
// ---- stations 6-12
box('barn', 'world', -9.5, -20.0, 9.2, 4.8, 4.5, 0, [], 4.3);
box('manger', 'world', -10.1, -14.3, 11.0, 0.45, 0.4, 0, ['low'], 3.55); box('hay-bale', 'world', -3.75, -14.35, 0.8, 0.5, 0.5, 0, ['low'], 3.55);
box('maid-cart', 'crowd', -10.45, -17.05, 1.1, 0.5, 0.6, 0, [], 3.55 + 0.1); for (const [i, c] of [[-10.7, -17.05], [-10.2, -17.05]].entries()) cyl(`maid-churn-${i}`, 'crowd', c[0], c[1], 0.2, 0.6, [], 3.55 + 0.6);
for (let i = 0; i < 8; i++) { const m = MARKS[8][i]; box(`cow-${i}`, 'animals', m.cow[0], m.cow[2], 0.62, 1.0, 1.3, 0, [], m.cow[1]); }
add('pond', 'world', 'ell', [POND.cx, POND.water, POND.cz], [POND.rx, 0.4, POND.rz], 0, ['water']);
for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI + 0.31; cyl(`deck-pole-${k}`, 'world', 7.5 + cos(a) * 4.0, -21.0 + sin(a) * 4.0, 0.06, 2.5, ['thin']); }
for (const [i, [x, z]] of [[-14.4, -25.6], [-3.5, -24.8], [-14.4, -30.0], [-2.6, -30.0]].entries()) cyl(`field-pole-${i}`, 'world', x, z, 0.06, 2.8, ['thin']);
for (const lp of LORD_POSTS) cyl(`lord-lantern-post-${lp.i}`, 'world', lp.p[0], lp.p[2], 0.05, lp.height, ['thin']);
for (const sx of [-1, 1]) cyl(`band-shell-pillar-${sx}`, 'world', 9.5 + sx * 4.8, -35.5, 0.14, 0.5, ['low'], gy(9.5, -35.5));
for (let i = 0; i < 12; i++) { const a0 = PI + 0.12 + i * (PI - 0.24) / 12, a1 = PI + 0.12 + (i + 1) * (PI - 0.24) / 12; wall(`band-shell-wall-${i}`, 'world', [9.5 + cos(a0) * 4.8, -35.5 + sin(a0) * 4.8], [9.5 + cos(a1) * 4.8, -35.5 + sin(a1) * 4.8], 4.8, 0.2, []); }
for (const sx of [-1, 1]) cyl(`star-arch-post-${sx}`, 'world', sx * 2.0, -38, 0.14, 2.1, ['thin']);
for (const sx of [-1, 1]) wall(`road-bridge-rail-${sx}`, 'world', [12.6 + sx * 1.15, -9.1 - 2.3], [12.6 + sx * 1.15, -9.1 + 2.3], 0.9, 0.08);
// ---- village (street, shops, houses, lamps, props)
{ const WT = 0.14; // the village's real hollow walls: front wall segments around the door (0-1.85 m) and the window (0.8-1.75 m), sides, back
  for (const s of SHOPS) {
    const holes = [{ x0: s.door[0], x1: s.door[1], y0: 0, y1: 1.85 }]; if (s.window) holes.push({ x0: s.window[0], x1: s.window[1], y0: 0.8, y1: 1.75 });
    const xs = [s.x0, s.x1, ...holes.flatMap((q) => [q.x0, q.x1])].sort((a, b) => a - b); let n = 0;
    for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], xm = (a + b) / 2; if (b - a < 1e-6) continue; const hole = holes.find((q) => xm > q.x0 && xm < q.x1); const seg = (y0, y1, thin) => add(`shop-${s.id}-front-${n++}`, 'village', 'box', [xm, gy(xm, s.z0) + (y0 + y1) / 2, s.z0 + WT / 2], [b - a, y1 - y0, WT], 0, thin ? ['thin'] : []);
      if (!hole) seg(0, s.h); else { if (hole.y0 > 0) seg(0, hole.y0); if (hole.y1 < s.h) seg(hole.y1, s.h, true); } }
    box(`shop-${s.id}-west`, 'village', s.x0 + WT / 2, (s.z0 + s.z1) / 2, WT, s.h, s.z1 - s.z0); box(`shop-${s.id}-east`, 'village', s.x1 - WT / 2, (s.z0 + s.z1) / 2, WT, s.h, s.z1 - s.z0); box(`shop-${s.id}-back`, 'village', (s.x0 + s.x1) / 2, s.z1 - WT / 2, s.x1 - s.x0, s.h, WT);
  } }
for (const h of HOUSES) box(`house-${h.id}`, 'village', (h.x0 + h.x1) / 2, (h.z0 + h.z1) / 2, h.x1 - h.x0, h.h, h.z1 - h.z0);
box('shop-crates', 'village', 10.1, 22.8, 1.6, 0.7, 0.36, 0, ['low']); cyl('pillar-box', 'village', 14.55, 22.7, 0.22, 1.0);
for (const [i, l] of STREET_LAMPS.entries()) cyl(`street-lamp-${i}`, 'village', l.p[0], l.p[2], 0.06, l.height, ['thin']);
cyl('letterbox-post', 'village', -6.0, 20.2, 0.05, 1.2, ['thin']);
cyl('wash-post-a', 'village', -8.4, 17.2, 0.05, 1.5, ['thin']); cyl('wash-post-b', 'village', -6.0, 17.2, 0.05, 1.5, ['thin']); cyl('wash-basket', 'village', -7.2, 17.6, 0.22, 0.3, ['low']);
cyl('stump', 'village', -12.0, 16.95, 0.22, 0.45, ['low']); cyl('log-basket', 'village', -10.9, 17.2, 0.25, 0.4, ['low']);
box('bus-shelter', 'village', 7.5, 17.9, 1.6, 2.3, 0.8, 0, ['thin']);
// ---- the v1 snowman (kept unless the world agent removes it) and the new snowman on the verge
cyl('v1-snowman', 'world', V1_SNOWMAN.p[0], V1_SNOWMAN.p[1], 0.5, 2.0, ['low-top']);
cyl('verge-snowman-base', 'village', SNOW_SPOT.base[0], SNOW_SPOT.base[1], 0.45, 1.4, [], null, { t0: 54.0, t1: 400 });
// ---- station cameras: keep each lens >= 0.6 m from every solid (day 3 sat inside sign 2's board): try d = 3.0, then nearer and farther along F
{ const d2 = (sh, x, z) => { if (sh.kind === 'cyl') return hypot(x - sh.centre[0], z - sh.centre[2]) - sh.size[0]; if (sh.kind === 'ell') return 9; const dx = x - sh.centre[0], dz = z - sh.centre[2]; const lx = dx * cos(sh.yaw) - dz * sin(sh.yaw), lz = dx * sin(sh.yaw) + dz * cos(sh.yaw); const ox = max(abs(lx) - sh.size[0] / 2, 0), oz = max(abs(lz) - sh.size[2] / 2, 0); return hypot(ox, oz); };
  for (let n = 1; n <= 12; n++) { const st = STATION[n]; for (const d of [3.0, 2.7, 3.3, 2.4, 3.6, 2.1, 3.9]) { const x = st.sign[0] + d * st.F[0], z = st.sign[2] + d * st.F[1]; const y = gy(x, z) + 0.85; if (!SOLIDS.some((q) => q.id !== `sign-post-${n}` && q.id !== `sign-board-${n}` && y - 0.3 < q.centre[1] + (q.kind === 'ell' ? 0 : q.size[1] / 2) && y + 0.3 > q.centre[1] - (q.kind === 'ell' ? 0 : q.size[1] / 2) && d2(q, x, z) < 0.6)) { st.cam = [x, y, z]; st.camD = d; st.apron.c = P3(st.sign[0] + 4 * st.F[0], st.sign[2] + 4 * st.F[1]); break; } } } }
// ---- time windows: dynamic solids at t ----------------------------------------------------------------
/** solids that move: vehicles, the toboggan stays with the cast (it hands its own box). Returns the same shape as SOLIDS */
export function dynamicSolids(t) {
  const out = []; const b = busAt(t);
  if (b.vis) out.push({ id: 'bus', owner: 'village', kind: 'box', centre: [b.p[0], b.p[1] + 0.95, b.p[2]], size: [BUS_SIZE[2], BUS_SIZE[1], BUS_SIZE[0]], yaw: b.h, tags: ['vehicle'] });
  const tr = truckAt(t); out.push({ id: 'truck', owner: 'village', kind: 'box', centre: [tr.p[0], tr.p[1] + 0.75, tr.p[2]], size: [TRUCK_SIZE[2], TRUCK_SIZE[1], TRUCK_SIZE[0]], yaw: tr.h, tags: ['vehicle'] });
  const c = carAt(t); if (c.vis) out.push({ id: 'car', owner: 'village', kind: 'box', centre: [c.p[0], c.p[1] + 0.45, c.p[2]], size: [CAR_SIZE[1], 0.9, CAR_SIZE[0]], yaw: c.h, tags: ['vehicle'] });
  const k = bikeAt(t); if (k.vis) out.push({ id: 'bike', owner: 'village', kind: 'box', centre: [k.p[0], k.p[1] + 0.5, k.p[2]], size: [0.5, 1.0, BIKE_LEN], yaw: k.h, tags: ['vehicle'] });
  return out;
}
/** all solids live at t (static with a window honoured + dynamic) */
export const solidsAt = (t) => [...SOLIDS.filter((s) => (s.t0 === undefined || t >= s.t0) && (s.t1 === undefined || t <= s.t1)), ...dynamicSolids(t)];
/** body radius per role (people and animals) used by TwelveNav2 and the clearance gate; capsule height in HEIGHT2 */
export const RADIUS2 = { juno: 0.16, poppy: 0.2, bo: 0.2, nana: 0.23, tobog: 0.3, biscuit: 0.17, maid: 0.19, lady: 0.2, lord: 0.22, piper: 0.2, drummer: 0.2, villager: 0.2, kid: 0.17, pram: 0.3, dachshund: 0.12 };
/** declared ALLOWED CONTACTS (PLAN-V2-A section G): [who, with, from, to, why]. "with" is a solid id or an actor id. The gate ignores a contact listed here. */
export const ALLOW2 = [
  ['biscuit', 'biscuit-bed', 0, 400, 'Biscuit sleeps in / steps into his bed'], ['hen*', 'coop-ramp', 0, 400, 'the hens walk up the coop ramp'], ['maid*', 'maid-churn-*', 159.0, 176.0, 'the maids lean over the cart edge to pour into the churns'],
  ['poppy', 'sign-post-*', 0, 305, 'presses the side button (hand on the post button)'], ['poppy', 'sign-board-*', 0, 305, 'sign boards over her head are at 0.65+ m; she stands 0.35 m in front'],
  ['juno', 'cow-7', 126.0, 130.0, 'strokes the nose from the side'], ['maid*', 'cow-*', 125.8, 211.6, 'milking: hands at the udder, 0-2 cm from the palm'], ['maid*', 'manger', 118.6, 305, 'hay in the manger'],
  ['hen*', 'coop-ramp', 0, 305, 'hens stand on the ramp surface (the gate treats the ramp as a full box)'], ['biscuit', 'biscuit-bed', 0, 305, 'Biscuit lies in his bed (the gate treats the bed as solid)'], ['juno', 'cow*', 126.0, 129.6, 'Juno strokes the cow nose (intended contact)'],
  ['lady*', 'lady*', 148.0, 305.0, 'holding hands in the circle R 1.55: forearm on forearm 3-5 cm'], ['lord*', 'lord-lantern-post-*', 183.0, 186.0, 'pole tip touches its lantern'],
  ['nana', 'day-board', 11.0, 150.0, 'hook contact when pinning hearts'], ['nana', 'heart-basket', 11.0, 150.0, 'takes a heart from the basket'], ['nana', 'baton-pot', 100.0, 120.0, 'takes the baton'], ['nana', 'door-leaf', 11.0, 160.0, 'steps through the open door'],
  ['nana', 'truck', 172.5, 175.0, 'truck step and seat'], ['nana', 'juno', 254.0, 260.0, 'hug'], ['nana', 'poppy', 254.0, 260.0, 'hug'], ['nana', 'bo', 254.0, 260.0, 'hug'], ['nana', 'juno', 285.0, 287.6, 'gives the heart'], ['nana', 'poppy', 285.0, 287.6, 'gives the heart'], ['nana', 'bo', 285.0, 287.6, 'gives the heart'],
  ['bo', 'nana', 256.0, 290.0, 'Bo holds Nana\'s hand (Nana leads him; sled contacts none)'], ['nana', 'toboggan', 285.0, 305, 'Nana sits on the sled, legs inside the walls'], ['juno', 'toboggan', 288, 305, 'seated rider'], ['poppy', 'toboggan', 288, 305, 'seated rider'], ['bo', 'toboggan', 288, 305, 'seated rider'],
  ['bo', 'toboggan', 0, 256.0, 'rides seated (legs inside the walls)'], ['bo', 'drum', 0, 305, 'sticks on the drum head, within 1 cm'],
  ['juno', 'toboggan', 0, 305, 'pulls the rope / sits'], ['poppy', 'toboggan', 288, 305, 'staged sit'], ['nana', 'toboggan', 288, 305, 'staged sit'],
  ['biscuit', 'wool-ball', 92.4, 94.8, 'ball held in the mouth'], ['biscuit', 'toboggan', 299.0, 305, 'front paws on the side rail'],
  ['piper*', 'bus', 168.0, 178.0, 'steps of the bus'], ['piper*', 'bus', 205.6, 212.0, 'steps of the bus'], ['w2', 'bus', 22.0, 28.0, 'steps'], ['w4', 'bus', 22.0, 28.0, 'steps'],
  ['snowkid*', 'verge-snowman-base', 2.0, 148.0, 'hands on the snowballs'], ['postie', 'letterbox-post', 11.0, 15.5, 'foot down, hand on the post'], ['w2', 'dachshund', 0, 305, 'the lead is a curve hand -> collar'],
  ['rosa', 'wash-post-*', 0, 305, 'pegs on the line'], ['ted', 'stump', 0, 305, 'chops logs at the stump'],
];
/** every ALLOWED contact applied to (a, b, t) */
export const allowed = (a, b, t) => ALLOW2.some(([w, o, t0, t1]) => t >= t0 && t <= t1 && matchId(w, a) && matchId(o, b) || (t >= t0 && t <= t1 && matchId(w, b) && matchId(o, a)));
const matchId = (pat, id) => pat === id || (pat.endsWith('*') && id.startsWith(pat.slice(0, -1)));

// ================================================================ G. decor moves the world agent applies (PLAN-V2-A table; the data is here so the check script reads the same)
export const DECOR_MOVES = {
  accentTreesWest: { from: [[-15.8, 17.5], [-17.2, 6], [-17.3, -1], [-16.5, -8], [-16.8, -14.5], [-17.2, -27], [-16.5, -35], [-17.5, 12]], toX: -21.5 },
  accentTreesRemoved: [[9.5, 20.5], [11.8, 16.6]],
  accentTreesEast: [[[13.8, 9.6], [15.6, 9.6]], [[14.5, 3.2], [15.4, 3.2]], [[14.2, -28], [16.8, -27]], [[16.6, -31], [19.0, -30]]],
  snowmen: [[[12.2, 5.6], [14.8, 5.6]], [[12.6, -3.6], [15.0, -3.6]], [[13.6, -13.5], [15.4, -12.6]]],
  driftsRemoved: [[-12.5, 15], [-8, 15]],
  fenceNorthSpanRemoved: { phi: [235, 300], from: [-4.38, 4.68], to: [4.75, 4.37] },
  fieldPole: { from: [-2.6, -25.6], to: [-3.5, -24.8], why: 'sign 10 stands 0.4 m from the v1 banner pole and Poppy stands in it' },
  signButtons: 'on the post side facing the kids approach (STATION[n].button), 0.62 above groundY',
};
/** woods: nothing may be planted in these corridors (roads, lay-by, bus parking, truck bay) */
export const WOODS_EXCLUDE = [
  { kind: 'strip', pts: BACK_ROAD_PTS, halfWidth: 3.2 }, { kind: 'strip', pts: Object.values(EAST_ROAD_PTS), halfWidth: 2.6 },
  { kind: 'rect', x0: 5.0, x1: 10.5, z0: 17.0, z1: 20.6 }, { kind: 'rect', x0: 14.0, x1: 17.2, z0: -35.4, z1: -30.8 }, { kind: 'rect', x0: -13.2, x1: -8.6, z0: 14.4, z1: 16.8 },
];

// ================================================================ H. COORDINATE CONFLICTS found against v1 (and what this file decided). Gate: tools/twelve/check-data2.mjs
export const CONFLICTS2 = [
  '#1 DOOR vs HEART BASKET: plan hinge at the north jamb z 11.1 swings the open leaf over z 10.93-11.1 where the heart basket (-7.25,10.85) stands. FIX: hinge on the SOUTH jamb z 12.1 (DOOR2.hinge), leaf tip ends z 12.27.',
  '#2 BATON POT vs DOOR/BED: plan pot (-7.45,12.35) sits 0.09 m from the swung leaf and 0.53 m from Biscuits bed (-7.0,13.0). FIX: pot moved to (-7.45,9.45), north of the day board (BATON_POT).',
  '#3 BUS DIRECTION: plan says the bus "arrives from the east" but is parked h=90 (facing east) and leaves by the East Road to the east. FIX: it arrives along Holly Lane from the WEST end (x -16.5) heading east, final 2 m straight, 25 m at 2.0 m/s (BUS_IN_PATH).',
  '#4 PIPERS UNLOAD: plan unloads 206.0-211.5 then marches into the v1 arc by 216.6, but mark 1 (6.40,-34.37) is 8.5 m from the bus door (14.75,-33.0): 8.5/0.7 = 12 s. FIX: bus parks at 205.6, unload steps start 205.8 every 0.4 s west marks first; piper 0 arrives about 217.4 (PIPER_UNLOAD). Marks 5-10 are on time. Direction: do not cut to piper 0 before 218.',
  '#5 NANA SPEED: plan walks Nana (0,-40) at 242.0 -> (0,-32) at 253.4 = 0.70 m/s but her cap is 0.60 (contract). Kept the plan numbers in NANA_MARCH; her crest could move to 240.1 (8 m / 13.3 s = 0.60) if the direction agrees. Also her wait spot is (0,-43.0) so the 237.0-242.0 walk is 3 m = 0.60 m/s.',
  '#6 DRUMMERS: march start z -46 at 237.4 -> 12 m to the row at 254.4 = 0.70 m/s (cap respected). Crest (z -40) at 245.8 exactly as planned.',
  '#7 BAND SHELL vs EAST ROAD BUS: v1 shell pillar snow mound (R 4.8 + 0.7 at x 14.3) reaches x 15.0, z -35.5 +-0.7 = overlaps the parked bus box (x 14.8-16.4, z -34.8). The world agent must shrink or move the east pillar snow (< 14.55) or the bus parks at z -32.6.',
  '#8 v1 SNOWMAN (-4.5,15.5) vs Biscuits verge route and the new snowman at x -4.4..-1.2: kept in SOLIDS as v1-snowman; BISCUIT_ROUTE stays 1.2 m clear; the world agent should delete it (the kids build theirs).',
  '#9 SIGN FACES: v1 buildSign yaw uses faceDir() with a +0.75 z bias; v2 faces are exactly SIGN_F (the plan numbers). The world agent must rotate the boards to STATION[n].hF.',
  '#10 TRUCK BAY: truck 2.6 x 1.3 at (-10.6,15.6) spans z 14.95-16.25; woodpile z 14.15-14.7 (0.25 m), Ted at (-12.0,17.55) 1.3 m from the truck: ok but Biscuits sit spot (-9.0,14.6) is 0.4 m from the woodpile corner (-9.4,14.7).',
  '#11 PAVEMENT: z 22.4-23.0 is 0.6 m wide so two walkers cannot pass; PEDS are time-slotted so no two share a stretch (checked by the script).',
  '#13 STATION CAMERAS: STATION[3].cam (sign 3 + 3F) lands inside sign 2 board; the direction agent must pick another d (2.0-3.0) for day 3; check-data2 lists every camera vs solids.',
  '#14 FIELD POLE: v1 banner pole (-2.6,-25.6) is 0.4 m from sign 10 (-3.0,-25.6) and inside Poppy stand. FIX: world moves it to (-3.5,-24.8) (DECOR_MOVES.fieldPole, SOLIDS follows).',
  '#12 BRIDGE LANE: lane 1.6 m wide x 3.4-5.0 passes the shop gap 2.8-5.6 (ok) but the v1 bridge is 1.7 wide planks (x 3.35-5.05): the car (1.1) fits with 0.3 m each side.',
];

// ================================================================ I. THE SKY AND LIGHT SCRIPT (PLAN-V2-C "Light and colour script"); pure, the world agent and the direction agent read the same table
// The sky changes only inside H (header) shots over >= 3 s: each stage fades in over SKY2_FADE seconds from its verse start.
export const SKY2_FADE = 3.6;
export const SKY2_STAGES = [
  { t: 0.0, top: '#9CC2EE', hor: '#EEF3FA', sun: '#FFFAF5', sunI: 2.4, elev: 35, hemi: 1.0, fill: 0.0, windows: 0.0, lamps: 0, stars: 0, moon: 0, bloom: 0.0 },       // V1-3 morning
  { t: 37.6, top: '#8FB4E8', hor: '#EDEFF8', sun: '#FFFAF5', sunI: 2.3, elev: 32, hemi: 0.95, fill: 0.0, windows: 0.0, lamps: 0, stars: 0, moon: 0, bloom: 0.0 },     // V4-5 first light on snow
  { t: 73.5, top: '#7FA3DE', hor: '#E8E4F2', sun: '#FFFAF5', sunI: 2.2, elev: 25, hemi: 0.9, fill: 0.0, windows: 0.2, lamps: 0, stars: 0, moon: 0, bloom: 0.0 },      // V6-7 afternoon (windows light from 96 s: SKY2 keeps 0.2, lampsAt96 below)
  { t: 120.8, top: '#6E86CC', hor: '#D9D2EE', sun: '#F4F2FF', sunI: 1.8, elev: 15, hemi: 0.8, fill: 0.4, windows: 0.4, lamps: 1, stars: 0, moon: 0, bloom: 0.1 },     // V8-9 lilac hour
  { t: 177.4, top: '#3F57A8', hor: '#A9AEDD', sun: '#EEF2FF', sunI: 1.8, elev: 40, hemi: 0.7, fill: 0.5, windows: 0.8, lamps: 1, stars: 0.6, moon: 1, bloom: 0.3 },    // V10-11 blue hour, first stars, moon from the camera side
  { t: 249.4, top: '#2A3A86', hor: '#7D86C6', sun: '#EEF2FF', sunI: 1.4, elev: 40, hemi: 0.65, fill: 0.5, windows: 1.0, lamps: 1, stars: 1, moon: 1, bloom: 0.55 },     // V12 + outro lantern night
];
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbHex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, k) => { const A = hexRGB(a), B = hexRGB(b); return rgbHex(A.map((v, i) => lerp(v, B[i], k))); };
/** sky and light at song time t: { top, hor, sun, sunI, elev, hemi, fill, windows, lamps, stars, moon, bloom, stage }. Street lamps and lit windows start at 96 s (PLAN-V2-A). */
export function skyAt2(t) {
  let i = SKY2_STAGES.length - 1; while (i > 0 && t < SKY2_STAGES[i].t) i--; const c = SKY2_STAGES[i]; const a = SKY2_STAGES[max(0, i - 1)]; const k = i > 0 ? smooth((t - c.t) / SKY2_FADE) : 1;
  const m = (key) => lerp(a[key], c[key], k); const lamps = t >= 96 ? 1 : 0; const win = t < 96 ? 0 : max(m('windows'), 0.3 * smooth(ramp(t, 96, 100)));
  return { stage: i, top: mixHex(a.top, c.top, k), hor: mixHex(a.hor, c.hor, k), sun: mixHex(a.sun, c.sun, k), sunI: m('sunI'), elev: m('elev'), hemi: m('hemi'), fill: m('fill'), windows: win, lamps, stars: m('stars'), moon: m('moon'), bloom: m('bloom'), lanternsAll: t >= 249.4 };
}
/** lighting keys for a header shot [t0, t1]: one key per second with the sky/light state (the direction file copies the fields it needs) */
export const skyKeys2 = (t0, t1, step = 1) => { const out = []; for (let t = t0; t < t1 - 1e-6; t += step) out.push({ t: r2(t), ...skyAt2(t) }); out.push({ t: r2(t1), ...skyAt2(t1) }); return out; };
/** the lantern of sign n: world position of its bulb (the 4-light pool and the world glow read it) and how lit it is (0..1: 0.2 s after its ordinal word) */
export const signLantern = (n) => { const s = STATION[n]; return [s.sign[0], s.sign[1] + 1.7, s.sign[2]]; };
export const signLit = (n, t) => smooth(ramp(t, ORD[n - 1], ORD[n - 1] + 0.2));
export const lordLantern = (i) => LORD_POSTS[i].top;
export const lordLit = (i, t) => smooth(ramp(t, LORD_LIGHT_T0 + i * 0.6037, LORD_LIGHT_T0 + i * 0.6037 + 0.2)); // lit in counting order, one per beat
