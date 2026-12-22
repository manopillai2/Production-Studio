// Episode 67 "Five Little Stars" v2 (user direction 21 Dec 2026, DIRECTION-V2.md): the SCRIPT of the whole film as pure functions of song time.
// No three.js here (the shot compiler in Node imports this file too). World: metres, y up, +x = screen right (the route), +z = toward the lens.
// Route (one connected hillside, compressed so every walk is <= 0.6 m/s): cottages + tulips (x 0..3) -> garden gate (2.3) -> red garden (3.9)
// -> pond + footbridge (5.2..6.9) -> sunflower terrace (7..11) -> low gate under a pergola (11.05) -> blossom grove + picnic blanket (12.1) -> hill and gazebo (15.6).
const { sin, cos, atan2, hypot, PI, max, min, abs } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const sm = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
/** trapezoid easing: ramp r up, cruise, ramp r down (peak speed 1/(1-r) of the average) */
export const trap = (u, r = 0.2) => { const c = clamp(u); const v = 1 / (1 - r); if (c < r) return 0.5 * v * c * c / r; if (c > 1 - r) return 1 - 0.5 * v * (1 - c) * (1 - c) / r; return v * (c - r / 2); };
export const D2R = PI / 180;
export const NAMES = ['red', 'blue', 'yellow', 'green', 'pink'];
export const COLORS = ['#FF4B4B', '#3F8CFF', '#FFD93B', '#43D17A', '#FF7FB5'];
export const KIDS = ['teo', 'ama', 'nico'];
export const KH = { teo: 0.9, ama: 1.15, nico: 1.08 }; // heights; head point ~ 0.9 of it
export const END = 205.36;

// ------------------------------------------------------------------ ground: flat route, a gentle slope up to the gazebo hill
export const BRIDGE = { x0: 5.1, x1: 6.9, z0: -0.33, z1: 0.73, rise: 0.28 };
/** the terrain itself (no bridge, no blanket): what the terrain mesh, the path and every plant stand on */
export const terrainY = (x, z) => 0.36 * sm((x - 12.9) / 2.8) + 0.05 * sm((x - 15.5) / 1.2) + 0 * z;
/** the deck top of the footbridge (0 at both landings, one shallow arch) */
export const deckY = (x) => BRIDGE.rise * sin(PI * clamp((x - BRIDGE.x0) / (BRIDGE.x1 - BRIDGE.x0)));
/** the picnic blanket: one flat opaque sheet 3.5 cm above the path (the path ribbon sits 1.2 cm above the terrain) */
export const BLANKET_BOX = { x0: 11.35, x1: 12.85, z0: -0.475, z1: 0.675, y: 0.035 };
const blanketRise = (x, z) => BLANKET_BOX.y * sm((x - BLANKET_BOX.x0) / 0.1) * (1 - sm((x - BLANKET_BOX.x1) / 0.1 + 0.0)) * sm((z - BLANKET_BOX.z0) / 0.1) * (1 - sm((z - BLANKET_BOX.z1) / 0.1));
/** where feet, knees and carried things stand: terrain + bridge deck + blanket */
export const ground = (x, z) => terrainY(x, z) + (x > BRIDGE.x0 && x < BRIDGE.x1 && z > BRIDGE.z0 && z < BRIDGE.z1 ? deckY(x) : 0) + blanketRise(x, z);
export const pathZ = (x) => 0.0 * x;

// ------------------------------------------------------------------ the children's tracks: [from, to, x, z] moves, in time order, each from the previous place
const TRACKS = {
  teo: { at: [0.2, 0.25], mv: [[8.9, 11.6, 1.4, 0.3], [23.75, 28.4, 3.3, 0.3], [53.7, 58.8, 5.0, 0.3], [72.9, 77.8, 7.3, 0.3], [86.5, 89.3, 8.5, 0.8], [102.0, 108.2, 9.95, 0.82], [113.6, 118.0, 11.5, 0.82], [118.4, 119.6, 11.35, 0.95], [124.4, 128.6, 12.42, 0.1], [168.7, 172.6, 14.2, 0.3], [176.0, 176.7, 14.0, 0.3]] },
  ama: { at: [-0.75, 0.0], mv: [[8.9, 11.6, 0.45, 0.0], [23.75, 28.4, 2.55, 0.0], [53.7, 58.8, 4.25, 0.0], [72.9, 77.8, 6.55, 0.0], [86.5, 89.3, 7.75, 0.3], [100.5, 108.0, 10.85, 0.18], [109.5, 114.0, 10.15, 0.3], [124.4, 128.9, 11.78, 0.1], [169.0, 172.6, 12.9, 0.35], [176.0, 176.7, 13.05, 0.35]] },
  nico: { at: [1.15, 0.0], mv: [[8.9, 11.6, 2.35, 0.0], [23.75, 28.4, 4.05, 0.0], [53.7, 58.8, 5.75, 0.0], [72.9, 77.8, 8.0, 0.0], [86.5, 89.3, 9.25, -0.2], [106.0, 109.5, 9.3, 0.82], [116.0, 119.8, 10.55, 0.78], [122.4, 128.4, 12.95, -0.3], [169.2, 172.6, 13.5, -0.1], [176.0, 176.7, 13.45, -0.1]] },
};
/** kneeling: [from, to, target 0|1] */
const KNEEL = { teo: [[127.9, 129.0, 1], [167.6, 168.6, 0]], ama: [[129.2, 130.3, 1], [167.9, 168.9, 0]], nico: [[129.5, 130.6, 1], [168.2, 169.2, 0]] };
const seg = (list, init, t, f = trap) => { let v = init; for (const [a, b, ...to] of list) { if (t >= b) { v = to; continue; } if (t > a) { const k = f((t - a) / (b - a)); return v.map((q, i) => lerp(q, to[i], k)); } break; } return v; };
export const kneelAt = (n, t) => { let v = 0; for (const [a, b, to] of KNEEL[n]) { if (t >= b) { v = to; continue; } if (t > a) return lerp(v, to, mj((t - a) / (b - a))); break; } return v; };
export function posAt(n, t) { const T = TRACKS[n]; const p = seg(T.mv, T.at, t); return { x: p[0], z: p[1] }; }
/** speed (m/s) and travel direction (rad, 0 = +z, +x = pi/2) from a short central difference */
export function moveAt(n, t) { const a = posAt(n, t - 0.06), b = posAt(n, t + 0.06); const dx = (b.x - a.x) / 0.12, dz = (b.z - a.z) / 0.12; return { v: hypot(dx, dz), dir: atan2(dx, dz), dx, dz }; }
/** route distance walked by t (metres, cumulative path length), for the gait phase; table at 1/60 s */
const LEN = {}; { const N = Math.ceil(END * 60) + 2; for (const n of KIDS) { const a = new Float32Array(N); let L = 0, prev = posAt(n, 0); for (let i = 0; i < N; i++) { const p = posAt(n, i / 60); L += hypot(p.x - prev.x, p.z - prev.z); prev = p; a[i] = L; } LEN[n] = a; } }
export const walkedAt = (n, t) => { const a = LEN[n]; const u = clamp(t, 0, END) * 60; const i = Math.floor(u); return lerp(a[i], a[Math.min(a.length - 1, i + 1)], u - i); };
export const groupAt = (t) => { let x = 0, z = 0; for (const n of KIDS) { const p = posAt(n, t); x += p.x / 3; z += p.z / 3; } return { x, z }; };

// ------------------------------------------------------------------ where each child faces while standing: [time, mode, arg]; a turn takes |angle|/60 deg/s (at least 0.7 s)
// modes: 'cam' (to the lens, a few degrees off), 'deg' (absolute, + = toward screen right), 'to' (toward another child), 'pt' ([x, z] a world point), 'travel' (the walk's own direction)
const FACE = {
  teo: [[0, 'cam', 0], [3.0, 'deg', 20], [6.5, 'cam', 0], [11.75, 'cam', 0], [14.9, 'deg', 60], [18.0, 'deg', 35], [19.6, 'cam', 8], [21.0, 'cam', 0], [23.3, 'deg', 75], [28.4, 'cam', 0], [30.0, 'to', 'ama'], [32.5, 'cam', 0], [36.0, 'deg', 55], [39.0, 'deg', 40], [43.0, 'deg', 32], [47.0, 'cam', 0], [53.5, 'to', 'ama'], [58.9, 'deg', 25], [64.0, 'cam', 0], [71.0, 'cam', -10], [77.9, 'cam', 0], [80.3, 'deg', 25], [83.0, 'cam', 0], [86.2, 'deg', 60], [89.3, 'deg', 20], [92.5, 'deg', 22], [96.5, 'cam', 0], [100.5, 'to', 'ama'], [104.0, 'deg', 80], [108.3, 'pt', [11.05, 0.2]], [117.4, 'deg', 80], [118.0, 'to', 'ama'], [123.9, 'deg', 70], [128.4, 'to', 'ama'], [140.0, 'deg', 0], [147.0, 'to', 'ama'], [149.4, 'pt', [12.1, 0.0]], [154.6, 'cam', 0], [161.2, 'cam', 0], [164.2, 'deg', 40], [167.75, 'deg', 70], [172.4, 'cam', 0], [175.3, 'to', 'ama'], [178.4, 'cam', 0], [184.0, 'cam', 0], [186.9, 'cam', 0], [197.5, 'cam', 0]],
  ama: [[0, 'cam', 8], [6.5, 'cam', 8], [14.9, 'deg', 60], [17.9, 'cam', 0], [21.0, 'cam', 8], [23.3, 'deg', 75], [28.4, 'cam', 8], [30.0, 'to', 'teo'], [32.5, 'cam', 8], [36.0, 'deg', 55], [39.0, 'deg', 40], [47.0, 'cam', 8], [53.5, 'cam', 0], [58.9, 'deg', 20], [64.0, 'cam', 8], [71.0, 'cam', 15], [77.9, 'cam', 8], [80.3, 'deg', 20], [83.0, 'cam', 8], [86.2, 'deg', 60], [89.3, 'deg', 20], [96.5, 'cam', 8], [100.5, 'to', 'teo'], [103.5, 'deg', 80], [108.3, 'pt', [11.05, 0.4]], [123.0, 'deg', 80], [129.2, 'to', 'teo'], [147.0, 'to', 'teo'], [149.9, 'cam', 10], [164.2, 'deg', 40], [167.75, 'deg', 70], [172.4, 'cam', 8], [178.4, 'cam', 8], [184.0, 'cam', 8]],
  nico: [[0, 'cam', -8], [6.5, 'cam', -8], [14.9, 'deg', 60], [17.9, 'to', 'ama'], [21.0, 'cam', -8], [23.3, 'deg', 75], [28.4, 'cam', -8], [30.0, 'cam', -15], [36.0, 'deg', 55], [39.0, 'deg', 40], [47.0, 'cam', -8], [58.9, 'deg', 25], [60.5, 'pt', [5.4, -2.0]], [64.0, 'cam', -8], [71.0, 'cam', -10], [77.9, 'cam', -8], [86.2, 'deg', 60], [89.3, 'deg', 30], [96.5, 'cam', -8], [100.5, 'to', 'ama'], [104.5, 'deg', 80], [109.0, 'deg', 80], [118.7, 'to', 'teo'], [124.0, 'deg', 80], [130.6, 'pt', [12.1, 0.1]], [149.9, 'cam', -10], [164.2, 'deg', 40], [167.75, 'deg', 70], [172.4, 'cam', -8], [178.4, 'cam', -8], [184.0, 'cam', -8]],
};
const CAMH = { teo: 0, ama: 8, nico: -8 };
function targetDeg(n, key, t) {
  const [, mode, arg] = key;
  if (mode === 'cam') return arg;
  if (mode === 'deg') return arg;
  const me = posAt(n, t);
  if (mode === 'to') { const o = posAt(arg, t); return atan2(o.x - me.x, o.z - me.z + 0.001) / D2R; }
  if (mode === 'pt') return atan2(arg[0] - me.x, arg[1] - me.z) / D2R;
  return 0;
}
const wrap180 = (a) => ((a + 540) % 360) - 180;
/** the heading table with a rate limit (<= 80 deg/s): desired = the walk direction while moving, else the facing keys */
const HEAD = {}; { const DT = 1 / 48; const N = Math.ceil(END / DT) + 2; for (const n of KIDS) { const a = new Float32Array(N); let h = 0; const keys = FACE[n];
  for (let i = 0; i < N; i++) { const t = i * DT; let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; else break;
    const mv = moveAt(n, t); const free = FREEFACE(n, t); const want = mv.v > 0.07 && !free ? mv.dir / D2R : targetDeg(n, k, t);
    const d = wrap180(want - h); const lim = (mv.v > 0.07 ? 80 : 62) * DT; h += clamp(d, -lim, lim); a[i] = h; }
  HEAD[n] = a; } }
/** windows in which a child keeps facing a fixed point while stepping (Ama at the gate) instead of facing the travel direction */
function FREEFACE(n, t) { return (n === 'ama' && t > 109.0 && t < 114.5) || (n === 'teo' && t > 118.3 && t < 119.7) || (n === 'teo' && t > 175.9 && t < 176.8) || (n === 'ama' && t > 175.9 && t < 176.8) || (n === 'nico' && t > 175.9 && t < 176.8); }
export const headingAt = (n, t) => { const a = HEAD[n]; const u = clamp(t, 0, END) * 48; const i = Math.floor(u); return lerp(a[i], a[Math.min(a.length - 1, i + 1)], u - i); };

// ------------------------------------------------------------------ the world's script
export const GATE = { hinge: [11.05, -0.55], len: 0.95, close: [109.4, 114.0, 60] }; // the low gate under the pergola swings toward the children
export const gateAngle = (t) => 45 * mj((t - 109.5) / 4.5) * D2R;
export const gateHandle = (t) => { const a = gateAngle(t); return [GATE.hinge[0] - GATE.len * sin(a), 0.6, GATE.hinge[1] + GATE.len * cos(a)]; };
export const BED = { x: 3.9, z: -0.95, r: 0.7 }; // the bowl-shaped red flower bed
/** the hero tulip beside Teo (shot 16) opens at 43.3; three tulips on the bed's lower edge open on the three claps (51.6, 52.3, 52.9) */
export const TULIP_HERO = { x: 3.55, z: -0.4, open: [43.1, 44.1] };
export const TULIPS3 = [{ x: 3.2, z: -0.25, at: 51.6 }, { x: 3.55, z: -0.05, at: 52.3 }, { x: 3.95, z: 0.0, at: 52.9 }];
export const BLANKET = { x: 12.1, z: 0.1 };
export const BASE_SPOT = [12.1, 0.0]; // where the blue base is put down (shot 51)
// the sky: sunrise
export const DAWN2 = (t) => sm((t - 163.0) / 32);
export const HORIZON2 = (t) => sm((t - 165.0) / 5);
export const SUNUP = (t) => sm((t - 172) / 14);

// ------------------------------------------------------------------ the five stars
// A star's life is a list of events; each says where to go (a "spec") over dur seconds from t, with glow, size and roll.
// spec: {w:[x,y,z]} world | {g:[dx,y,dz]} from the group centre (y absolute) | {k:name, f, s, y} from a kid (f ahead, s to its left, y above ground) | {fn:(t)=>[x,y,z]}
const W = (x, y, z) => ({ w: [x, y, z] });
const G = (dx, y, dz) => ({ g: [dx, y, dz] });
const Kd = (k, f, s, y) => ({ k, f, s, y });
// the row above the garden wall (shot 3): red, blue, yellow, green, pink from left to right, as seen from the lens
const ROW = (i, cx = 0.9, y = 1.65, z = -1.15, sp = 0.62) => W(cx + (i - 2) * sp, y - 0.07 * (2 - Math.abs(i - 2)) ** 1 + 0.0, z);
const AHEAD = (i, k = 1.05) => G(k + 0.45 * i, 1.28 + 0.14 * (i % 2), -0.35);
const OVER = (i, y = 1.9, z = -0.8) => G(0.62 * (i - 2) + 0.2, y + 0.07 * Math.cos(i * 1.3), z);
const BEDROW = (i) => W(BED.x + 0.15 + (i - 2) * 0.52, 1.5 + 0.06 * Math.cos(i * 1.7), BED.z - 0.05);
const FARBANK = (i) => W(4.7 + (i - 1) * 0.72, 1.85 + 0.08 * (i % 2), -2.7); // i = 1..4
const SUNF = [[9.6, -0.95], [10.4, -0.95], [11.2, -0.95]]; // three sunflowers on the terrace
// the sky arc after each star has left: high over the distant hill (out of the counting shots); the arc curves up into a smile in shot 56
export const ARC = (i, t) => { const u = mj((t - 158.6) / 1.4); const cx = 11.5, x = cx + (i - 2) * 3.0; const nShape = 14.4 - 0.34 * (i - 2) ** 2; const uShape = 12.2 + 0.4 * (i - 2) ** 2; return [x, lerp(nShape, uShape, u), -22]; };
const ARCSPEC = (i) => ({ fn: (t) => ARC(i, t) });
const FINALARC = (i) => ({ g: [0.66 * (i - 2), 1.78 - 0.1 * (i - 2) ** 2, -0.5] });
const P = (t, who, spec, dur, o = {}) => ({ t, who: [].concat(who), spec, dur, ...o });
const ALL = [0, 1, 2, 3, 4];
export const EVENTS = [
  // opening (shots 1-5): Red peeks at Teo's cheek, rests over his palm, leaves to the row; the others wake in order
  P(0, 0, Kd('teo', 0.1, -0.34, 0.74), 0, { glow: 0.55, size: 0.3 }),
  P(0, [1, 2, 3, 4], null, 0, { spec0: true }),
  P(0.9, 0, null, 0.3, { glow: 1.0 }),
  P(1.9, 0, Kd('teo', 0.27, -0.14, 0.64), 0.9, { glow: 0.9, size: 0.3 }),
  P(2.96, 0, ROW(0), 1.4, { glow: 0.8, size: 0.4, hump: 0.4 }),
  P(0, [1, 2, 3, 4], ROW, 0, { glow: 0.14, size: 0.4 }),
  P(5.0, 1, null, 0.4, { glow: 0.95 }), P(5.4, 2, null, 0.4, { glow: 0.95 }), P(5.8, 3, null, 0.4, { glow: 0.95 }), P(6.2, 4, null, 0.4, { glow: 0.95 }),
  P(7.5, 0, W(0.9 - 1.24, 1.15, -0.55), 0.5, { glow: 0.95 }), P(8.05, 0, ROW(0), 0.6, { glow: 0.9 }),
  // shot 5: they lead the walk, a little ahead of the children
  P(8.9, ALL, AHEAD, 1.5, { glow: 0.85, size: 0.42 }),
  // shot 6-7: Yellow comes to Nico's glasses and opens like a small sun, then goes back
  P(14.3, 2, Kd('nico', 0.15, -0.42, 1.27), 0.9, { glow: 1.0, size: 0.34 }), P(16.2, 2, null, 0.8, { glow: 1.0, size: 0.36 }), P(17.3, 2, AHEAD(2), 1.0, { glow: 0.7, size: 0.42 }),
  // shot 9-10: Red slips through the open gate and winds ahead, the others follow
  P(22.6, 0, W(2.75, 1.0, 0.1), 1.1, { glow: 0.95 }),
  P(23.75, 0, G(1.9, 0.95, -0.2), 1.4, { glow: 0.95, wobble: 0.3 }), P(23.75, [1, 2, 3, 4], (i) => G(1.0 + 0.3 * (i - 1), 1.3 + 0.1 * (i % 2), -0.3), 1.4, { glow: 0.7 }),
  // shot 11-13 (the first refrain): they sway above the path
  P(27.5, ALL, (i) => OVER(i, 1.85 + 0.0, -0.6), 1.6, { glow: 0.65, size: 0.44 }), P(34.8, 0, null, 0.8, { glow: 1.0 }),
  // shot 14-20: over the red bowl-bed, Red comes down to Teo's tulip, claps with Ama, rises
  P(36.4, ALL, BEDROW, 1.6, { glow: 0.8, size: 0.44 }),
  P(39.4, 0, null, 0.4, { glow: 1.0, pulse: 1 }), P(39.9, 1, null, 0.4, { glow: 1.0 }), P(40.4, 2, null, 0.4, { glow: 1.0 }), P(40.9, 3, null, 0.4, { glow: 1.0 }), P(41.4, 4, null, 0.4, { glow: 1.0 }), P(42.0, [1, 2, 3, 4], null, 0.6, { glow: 0.65 }),
  P(42.0, 0, W(TULIP_HERO.x + 0.02, 0.66, TULIP_HERO.z - 0.02), 1.0, { glow: 0.95, size: 0.3, hump: 0.2 }), P(43.4, 0, null, 0.3, { nod: 1 }),
  P(45.0, 0, null, 0.6, { glow: 1.0 }), P(46.2, 0, null, 0.6, { glow: 0.8 }), P(47.4, 0, null, 0.5, { glow: 1.0, squash: 1 }),
  P(47.75, 0, Kd('teo', 0.28, -0.34, 0.95), 1.0, { glow: 0.9, size: 0.36 }),
  P(52.5, 0, W(TULIPS3[2].x + 0.05, 0.62, TULIPS3[2].z), 0.8, {}), P(53.5, 0, Kd('ama', 0.34, -0.1, 0.92), 0.5, { glow: 1.0 }), P(54.9, 0, ARCSPEC(0), 3.2, { glow: 0.95, size: 1.1 }),
  // shot 20-21: the others float to the garden pool (far bank)
  P(55.3, [1, 2, 3, 4], (i) => FARBANK(i), 2.4, { glow: 0.75, size: 0.46 }), P(57.7, 1, W(5.9, 1.2, -2.4), 0.9, {}),
  // shot 22-25: Blue dips to the water, rises to Nico's cheek, sways, waits at the lily pad
  P(59.3, 1, W(5.9, 0.5, -2.0), 0.9, { glow: 1.0, size: 0.4, hump: 0.15 }), P(61.7, 1, Kd('nico', 0.26, -0.25, 0.98), 0.7, { glow: 1.0 }),
  P(62.4, 1, null, 2.4, { sway: [0.24, 0, 0, 0.55, 2.4] }), P(64.8, 1, Kd('nico', 0.28, 0.3, 0.9), 0.5, {}),
  P(66.0, 1, G(0.1, 1.5, -0.2), 1.0, {}), P(68.0, 1, G(0.3, 2.1, -0.4), 1.4, { glow: 1.0 }), P(69.7, 1, W(5.55, 0.75, -1.9), 1.2, { glow: 0.9 }),
  P(71.0, 1, null, 0.8, { tip: 0.3 }), P(72.7, 1, ARCSPEC(1), 2.4, { glow: 0.95, size: 1.1, hump: 1.0 }),
  // shot 26-27: the three lead across the bridge and over the sunflowers
  P(72.9, [2, 3, 4], (i) => G(0.9 + 0.5 * (i - 2), 1.28 + 0.1 * (i % 2), -0.1), 1.8, { glow: 0.75, size: 0.44 }),
  P(77.6, [2, 3, 4], (i) => G(0.8 + 0.6 * (i - 2), 1.45 + 0.12 * (i % 2), -0.5), 1.6, {}),
  // shot 31-37: three over the three sunflowers; Yellow shy at Teo's cheek; then Yellow sails over the pergola
  P(86.5, [2, 3, 4], (i) => W(SUNF[i - 2][0], 1.58 + 0.05 * (i % 2), SUNF[i - 2][1] - 0.05), 2.6, { glow: 0.85, size: 0.44 }),
  P(90.3, 2, W(SUNF[0][0], 1.22, SUNF[0][1] - 0.03), 0.8, { glow: 0.9 }),
  P(92.0, 2, W(SUNF[0][0] + 0.12, 0.98, SUNF[0][1] + 0.18), 0.7, { glow: 0.7, size: 0.34 }),
  P(93.3, 2, Kd('teo', 0.2, 0.22, 0.8), 1.2, { glow: 1.0, size: 0.34 }), P(95.0, 2, null, 2.6, { sway: [0.2, 0, 0, 0.6, 2.7] }),
  P(97.8, 2, Kd('teo', 0.1, 0.36, 0.98), 0.8, { glow: 0.9 }), P(102.4, 2, null, 0.6, { glow: 1.0 }),
  P(103.4, 2, G(0.9, 1.95, -1.1), 1.4, { glow: 0.9, size: 0.42, hump: 0.3 }), P(105.0, 2, ARCSPEC(2), 3.0, { glow: 0.95, size: 1.1, hump: 1.0 }),
  P(105.0, [3, 4], (i) => W(10.6 + 0.62 * (i - 3), 1.25, 0.0), 1.8, { glow: 0.85 }),
  // shot 39-44: Green and Pink above the gate; Green lights the handle, nods, goes up; Pink goes to the blanket
  P(108.0, [3, 4], (i) => W(11.05 + 0.6 * (i - 3.5), 1.18 + 0.06 * (i - 3), 0.02), 1.2, { glow: 0.9, size: 0.4 }),
  P(112.0, 3, { fn: (t) => { const h = gateHandle(t); return [h[0] + 0.35, 1.45, h[2] - 0.1]; } }, 0.5, { glow: 1.0, size: 0.36 }),
  P(115.0, 3, null, 0.4, { nod: 1 }), P(116.0, 3, null, 0.4, { nod: 1 }), P(118.5, 3, G(0.3, 1.75, -0.6), 1.2, { glow: 0.8, size: 0.42 }),
  P(123.75, 3, G(0.6, 1.7, -0.5), 1.3, { glow: 1.0 }), P(125.2, 3, ARCSPEC(3), 3.0, { glow: 0.95, size: 1.1, hump: 1.0 }),
  P(124.0, 4, W(BLANKET.x + 0.55, 1.5, BLANKET.z - 0.85), 2.6, { glow: 0.8, size: 0.44 }),
  // shot 45-52: Pink waits, blushes, peeks above Ama, bobs above the basket, rises to the sky
  P(131.0, 4, null, 1.7, { glow: 1.0 }), P(132.75, 4, W(BLANKET.x + 0.05, 2.0, BLANKET.z - 1.0), 0.9, { glow: 0.95, size: 0.5 }), P(134.0, 4, null, 0.5, { tip: 0.45 }),
  P(135.6, 4, Kd('ama', 0.1, -0.25, 1.28), 0.7, { glow: 1.0, size: 0.34, tip: 0.0 }), P(138.4, 4, W(BLANKET.x + 0.05, 1.12, BLANKET.z - 0.1), 0.8, { glow: 0.9 }),
  P(139.0, 4, null, 0.6, { bob: 1 }), P(140.0, 4, null, 0.6, { bob: 1 }),
  P(144.0, 4, W(BLANKET.x + 0.05, 1.45, BLANKET.z - 0.35), 1.0, { glow: 0.85 }), P(148.1, 4, ARCSPEC(4), 1.4, { glow: 0.45, size: 2.0, hump: 1.0 }),
  // shots 53-56: the countdown and the colours: the five wait in the sky arc and lean forward on their names
  P(147.9, [0, 1, 2, 3], ARCSPEC, 0.6, { glow: 0.45, size: 2.0 }),
  // the countdown at the sung onsets (user reference 149.9, 150.6, 151.3, 151.7, 152.0): each star glows, pulses its size and tips, then settles; the last finishes before the cut at 152.75
  P(149.91, 0, null, 0.25, { glow: 1.0, size: 2.55, pulse: 1, tip: 0.3 }), P(150.35, 0, null, 0.35, { glow: 0.6, size: 2.0 }),
  P(150.63, 1, null, 0.25, { glow: 1.0, size: 2.55, pulse: 1, tip: 0.3 }), P(151.05, 1, null, 0.35, { glow: 0.6, size: 2.0 }),
  P(151.32, 2, null, 0.25, { glow: 1.0, size: 2.55, pulse: 1, tip: 0.3 }), P(151.75, 2, null, 0.35, { glow: 0.6, size: 2.0 }),
  P(151.66, 3, null, 0.25, { glow: 1.0, size: 2.55, pulse: 1, tip: 0.3 }), P(152.15, 3, null, 0.35, { glow: 0.6, size: 2.0 }),
  P(152.02, 4, null, 0.25, { glow: 1.0, size: 2.55, pulse: 1, tip: 0.3 }), P(152.45, 4, null, 0.35, { glow: 0.6, size: 2.0 }),
  P(156.1, 0, null, 0.3, { glow: 1.0, size: 2.8, lean: 1 }), P(156.6, 0, null, 0.6, { glow: 0.55, size: 2.0 }), P(157.0, 1, null, 0.3, { glow: 1.0, size: 2.8, lean: 1 }), P(157.5, 1, null, 0.6, { glow: 0.55, size: 2.0 }), P(157.9, 2, null, 0.3, { glow: 1.0, size: 2.8, lean: 1 }), P(158.4, 2, null, 0.6, { glow: 0.55, size: 2.0 }),
  P(158.9, 3, null, 0.3, { glow: 1.0, size: 2.8, lean: 1 }), P(159.4, 3, null, 0.6, { glow: 0.55, size: 2.0 }), P(160.0, 4, null, 0.3, { glow: 1.0, size: 2.8, lean: 1 }), P(160.5, 4, null, 0.6, { glow: 0.55, size: 2.0 }),
  // shot 57-60: Red and Blue echo above the shoulders; at dawn the five come down and arrive above the terrace
  P(161.6, [0, 1], (i) => Kd(i ? 'nico' : 'teo', 0.15, i ? -0.3 : 0.3, 1.5), 1.8, { glow: 0.9, size: 0.38, hump: 2.0 }),
  P(164.4, [0, 1], ARCSPEC, 2.0, { glow: 0.8, size: 1.8 }),
  P(168.2, ALL, (i) => G(0.8 * (i - 2), 2.6 + 0.2 * Math.cos(i), -1.0), 3.4, { glow: 0.9, size: 0.55, hump: 1.0 }),
  // shot 61-70: over the children; they come to shoulder level; gather; Red at Teo's cheek and his cupped hands; Red rejoins; each star tips
  P(172.5, ALL, (i) => OVER(i, 2.15), 1.2, { glow: 0.85, size: 0.5 }),
  P(178.4, ALL, (i) => G(1.15 * (i - 2) * (Math.abs(i - 2) === 2 ? 1.0 : 0.62), Math.abs(i - 2) === 2 ? 1.15 : 1.7, -0.5), 1.4, { glow: 0.9, size: 0.5 }),
  P(181.3, ALL, (i) => FINALARC(i), 1.6, { glow: 0.95, size: 0.62 }),
  P(183.7, 0, Kd('teo', 0.2, -0.15, 1.05), 1.0, { glow: 1.0 }), P(185.3, 0, Kd('teo', 0.1, -0.3, 0.8), 0.5, { glow: 1.0, size: 0.32 }),
  P(186.95, 0, Kd('teo', 0.3, 0.0, 0.62), 0.6, { glow: 0.9, size: 0.3 }), P(188.4, 0, Kd('teo', 0.3, 0.0, 1.55), 1.8, { glow: 0.9, size: 0.34, hump: 0.3 }),
  P(191.0, 0, W(14.1, 1.7, 0.9), 1.2, { glow: 0.8, size: 0.34 }), P(195.2, 0, Kd('teo', 0.34, 0.0, 0.62), 1.9, { glow: 0.9, size: 0.3 }), P(197.4, 0, null, 0.5, { glow: 0.6 }),
  P(198.3, 0, FINALARC(0), 1.4, { glow: 0.95, size: 0.62 }),
  P(203.2, 0, null, 0.5, { glow: 1.0, tip: 0.35 }), P(203.75, 1, null, 0.5, { glow: 1.0, tip: 0.35 }), P(204.3, 2, null, 0.5, { glow: 1.0, tip: 0.35 }), P(204.8, 3, null, 0.5, { glow: 1.0, tip: 0.35 }), P(205.3, 4, null, 0.5, { glow: 1.0, tip: 0.35 }),
].filter((e) => !e.spec0);

// resolve each star's events into carried-forward specs
const SPECS = [[], [], [], [], []];
for (const e of EVENTS) for (const i of e.who) { const L = SPECS[i]; const prev = L[L.length - 1]; const spec = typeof e.spec === 'function' ? e.spec(i) : e.spec; L.push({ t: e.t, dur: e.dur, spec: spec || prev?.spec, glow: e.glow ?? prev?.glow ?? 0.5, size: e.size ?? prev?.size ?? 0.4, hump: e.hump ?? 0, o: e }); }
for (const L of SPECS) L.sort((a, b) => a.t - b.t || a.dur - b.dur);
const headY = (k) => KH[k] * 0.9;
function resolve(spec, t) {
  if (spec.w) return spec.w;
  if (spec.fn) return spec.fn(t);
  if (spec.g) { const c = groupAt(t); return [c.x + spec.g[0], spec.g[1] + ground(c.x, c.z), c.z + spec.g[2]]; }
  if (spec.k) { const p = posAt(spec.k, t); const h = headingAt(spec.k, t) * D2R; const kn = kneelAt(spec.k, t); const y = spec.y - (kn > 0 ? kn * 0.38 * KH[spec.k] : 0) * (spec.y > 0.6 ? 1 : 0.2);
    return [p.x + sin(h) * spec.f + cos(h) * spec.s, y + ground(p.x, p.z), p.z + cos(h) * spec.f - sin(h) * spec.s]; }
  return [0, 1, 0];
}
/** star i at t: { p [x,y,z], glow, size, roll, tip } */
export function starAt(i, t) {
  const L = SPECS[i]; let k = -1; for (let j = 0; j < L.length; j++) { if (L[j].t <= t) k = j; else break; }
  if (k < 0) k = 0; const cur = L[k]; const prev = L[k - 1] || cur;
  const u = cur.dur > 0 ? mj((t - cur.t) / cur.dur) : 1;
  const a = resolve(prev.spec, t), b = resolve(cur.spec, t);
  const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; p[1] += (cur.hump || 0) * sin(PI * u) * (cur.spec === prev.spec ? 0 : 1);
  // the bob and the event extras
  p[1] += 0.035 * sin(1.7 * t + 2.1 * i); p[0] += 0.02 * cos(1.3 * t + i);
  let roll = 0.06 * sin(2.2 * t + i); let glow = lerp(prev.glow, cur.glow, u); let size = lerp(prev.size, cur.size, u);
  const o = cur.o || {}; const dt = t - cur.t;
  if (o.sway) { const [ax, ay, az, hz, d] = o.sway; const e = sm(dt / 0.5) * (1 - sm((dt - d + 0.5) / 0.5)); p[0] += ax * sin(2 * PI * hz * dt) * e; p[1] += ay * sin(2 * PI * hz * dt) * e; p[2] += az * sin(2 * PI * hz * dt) * e; roll += 0.2 * sin(2 * PI * hz * dt) * e; }
  if (o.wobble) { p[1] += o.wobble * sin(3.4 * t) * 0.5; p[2] += o.wobble * cos(2.3 * t) * 0.4; }
  if (o.nod) p[1] += -0.06 * sin(PI * clamp(dt / 0.35));
  if (o.bob) p[1] += 0.1 * sin(PI * clamp(dt / 0.55));
  if (o.lean) { const e = sin(PI * clamp(dt / 0.5)); p[2] += 1.8 * e; size *= 1 + 0.12 * e; }
  if (o.tip) roll += o.tip * sin(PI * clamp(dt / 0.6));
  if (o.pulse) size *= 1 + 0.2 * sin(PI * clamp(dt / 0.45));
  if (o.squash) size *= 1 - 0.07 * sin(PI * clamp(dt / 0.5));
  return { p, glow: clamp(glow + 0.12 * sin(2 * PI * 0.35 * t + i), 0, 1), size, roll };
}
/** the star's blink windows (Red blinks with Teo: 0.9 s and 197.46 s) */
export const BLINK_STAR = [[0.96, 0.22], [197.46, 0.5], [203.4, 0.5]];

// ------------------------------------------------------------------ the toy blocks of the sharing verse (positions are resolved from the children's hands in the stage; these are the phases)
export const BLOCK = { appear: 128.0, takeBase: 139.9, placeBase: 144.25, roofToTeo: 139.8, roofExtend: 142.6, roofPause: 143.5, roofToAma: 145.6, roofLift: 146.96, roofOn: 148.3, basketSlide: [130.8, 131.6] };
export const BY = BLANKET_BOX.y; // the blanket surface
export const HOUSE_YAW = 0.42; // the house faces the lens three-quarters, in every shot, through the whole handling
export const BASKET_SPOT = [11.5, -0.3];
const REST_BASE = [12.1, -0.2], REST_ROOF = [12.1, 0.36];
const Lp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const roofAnchor = (t) => { // world point of the roof piece (the palm point under it): a pure function of time
  const T = posAt('teo', t), A = posAt('ama', t); const gy = ground(T.x, T.z);
  const rest = [REST_ROOF[0], BY + 0.05, REST_ROOF[1]];
  const teoHold = [T.x - 0.2, gy + 0.36, T.z]; const mid = [(T.x + A.x) / 2, gy + 0.4, (T.z + A.z) / 2 + 0.02];
  const baseTop = [BASE_SPOT[0], BY + 0.172 + 0.05, BASE_SPOT[1]]; const aboveBase = [BASE_SPOT[0], BY + 0.36, BASE_SPOT[1]]; // v7: lifted only just over the base, so the roof stays in the hand-level frame
  const amaHold = [A.x + 0.2, gy + 0.36, A.z];
  if (t < BLOCK.roofToTeo) return rest;
  if (t < BLOCK.roofToTeo + 1.1) return Lp(rest, teoHold, mj((t - BLOCK.roofToTeo) / 1.1));
  if (t < BLOCK.roofExtend) return teoHold;
  if (t < BLOCK.roofPause) return Lp(teoHold, mid, mj((t - BLOCK.roofExtend) / (BLOCK.roofPause - BLOCK.roofExtend)));
  if (t < BLOCK.roofToAma) return mid;
  if (t < BLOCK.roofToAma + 0.9) return Lp(mid, amaHold, mj((t - BLOCK.roofToAma) / 0.9));
  if (t < BLOCK.roofLift) return amaHold;
  if (t < BLOCK.roofLift + 0.7) return Lp(amaHold, aboveBase, mj((t - BLOCK.roofLift) / 0.7));
  if (t < BLOCK.roofOn) return Lp(aboveBase, baseTop, mj((t - BLOCK.roofLift - 0.7) / (BLOCK.roofOn - BLOCK.roofLift - 0.7)));
  return baseTop;
};
export const baseAnchor = (t) => {
  const T = posAt('teo', t); const gy = ground(T.x, T.z);
  const rest = [REST_BASE[0], BY + 0.07, REST_BASE[1]]; const hold = [T.x - 0.22, gy + 0.34, T.z]; const put = [BASE_SPOT[0], BY + 0.07, BASE_SPOT[1]];
  if (t < BLOCK.takeBase) return rest;
  if (t < BLOCK.takeBase + 0.9) return Lp(rest, hold, mj((t - BLOCK.takeBase) / 0.9));
  if (t < BLOCK.placeBase - 0.6) return hold;
  if (t < BLOCK.placeBase) return Lp(hold, put, mj((t - BLOCK.placeBase + 0.6) / 0.6));
  return put;
};
/** the falling petal (shot 48): from Pink to the pink roof in the basket, 136.0-137.2; Teo brushes it away 138.9-139.5 */
export const petalAt = (t) => { if (t < 135.9 || t > 139.6) return null; const a = starAt(4, 135.9).p; const r = roofAnchor(137.2); const k = clamp((t - 135.9) / 1.3); const p = [lerp(a[0], r[0], k) + 0.08 * sin(7 * k), lerp(a[1], r[1] + 0.07, k * k), lerp(a[2], r[2], k)]; return { p, rot: 4 * k, gone: t > 139.2 ? mj((t - 139.2) / 0.4) : 0 }; };

// ------------------------------------------------------------------ light script (near white; the dome carries the colour): night, dawn at 163-195 s
export const lightAt = (t) => { const d = DAWN2(t); return { d, hor: HORIZON2(t), sun: SUNUP(t) }; };

// ------------------------------------------------------------------ v3: lamps (a script constant so the camera check can move them), the final camera
const LAMP_SHIFT = {}; // index -> dx, filled by projects/ep67-five-little-stars/lamps-v3.json (generated by direction-v2.mjs); none by default
export const LAMPS = (() => { const L = []; for (let k = 0; k < 11; k++) { const x = -3.0 + k * 1.95; if ((k % 2) || (x > BRIDGE.x0 - 0.3 && x < BRIDGE.x1 + 0.3)) continue; L.push([x, -0.95 - (k % 2) * 0.12, 0.55]); }
  for (let k = 0; k < 2; k++) L.push([12.4 + k * 1.2, -1.05 - (k % 2) * 0.3, 0.55]); L.push([BRIDGE.x0 - 0.1, -0.4, 0.6], [BRIDGE.x1 + 0.1, -0.4, 0.6]); return L.map(([x, z, h], i) => [x + (LAMP_SHIFT[i] || 0), z, h]); })();
export const FINALCAM = { from: [13.51, 0.98, 4.2], look: [13.51, 0.98, 0.18], fov: 34 };
