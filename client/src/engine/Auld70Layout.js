// Episode 70 "Auld Lang Syne": the one map everything reads (PLAN.md section 3): places, furniture sizes from the measured cast, and the ground. Metres, y up, +x east, +z south (the lens side).
const { hypot, max, min, sin, cos, PI } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
export const TABLE = { x: -1.0, z: -2.6, r: 0.45, y: 0.47 }; // top = Isla's elbow (0.49) - 0.02
export const GATE = { x0: 0.8, x1: 2.4, z: -5.4, h: 0.68 };
export const HILL = { x: 8.5, z: -7.2, r: 4.6, h: 1.5 }; export const SHELF = { x: 7.45, z: -5.15, rx: 1.35, rz: 0.75, y: 0.5 }; // a level shelf under the two pick marks
export const STREAM = { half: 1.1, bed: 0.16, water: 0.09, line: [[42, -1.6], [22, -0.7], [16, -0.4], [8.6, -0.4], [7.8, 0.0], [7.35, 0.9], [7.1, 2.4], [6.6, 5.0], [5.6, 9.0], [2, 20], [-6, 40]] };
/** half widths of the paths: wide enough for two pairs side by side (user, 22 Dec 2026) */
export const PATHW = [0.72, 0.88, 0.85];
export const FENCE = { z: -5.13, h: 0.66 };
export const PATHS = [[[1.6, -7.0], [1.6, -4.6], [0.9, -3.5], [0.6, -2.7]], [[0.6, -2.7], [3.0, -2.35], [5.2, -2.2], [7.0, -2.35], [8.6, -2.6]], [[-12, -6.75], [2.6, -6.75], [3.7, -8.6], [4.4, -13], [6.2, -19.6]]];
export const TERRACE = { x: -0.95, z: -2.75, r: 1.75 };
export const COTTAGE = { x0: -9, x1: -3.4, z0: -9.4, z1: -6.0, h: 2.3 };
export const LAMPS = [[6.4, -4.25, 124.44], [6.2, -0.2, 125.32], [4.75, -4.25, 126.22], [4.9, -0.2, 126.22]];
export const POLES = [[-2.5, -3.9], [0.45, -3.9]]; export const STRING_ON = 132.7;
/** daisy cups: body radius, height, colour, rest spot on the table (x, z) */
export const CUPS = { red: { r: 0.062, h: 0.125, c: '#D8343A', at: [-1.27, -2.62] }, blue: { r: 0.062, h: 0.125, c: '#3F78D0', at: [-0.93, -2.72] }, yellow: { r: 0.052, h: 0.108, c: '#F2B92E', at: [-1.23, -2.37] }, green: { r: 0.052, h: 0.108, c: '#4FA35A', at: [-1.06, -2.22] }, orange: { r: 0.044, h: 0.086, c: '#F0862E', at: [-0.66, -2.82], two: true } };
export const POT = [-1.02, -2.90]; export const BOWL = [0.35, -2.2];
export const DAISY = { I: [6.90, -5.02], R: [7.80, -5.02] }; // the two pickable flowers, in front of the children
/** marks [x, z] */
export const M = {
  sideI: [-1.72, -2.55], maeT: [-0.98, -3.32], F_I: [-1.37, -1.94], F_R: [-0.57, -1.93], fernT: [-0.36, -3.12], pipT: [0.30, -2.78],
  pickI: [7.0, -5.36], pickR: [7.9, -5.36], padI: [9.55, -0.55], padR: [10.55, -0.6],
  arc: { mae: [-0.25, -2.75], fern: [0.50, -3.0], isla: [1.28, -3.10], pip: [1.94, -3.10], rafi: [2.62, -2.95] },
};
/** every lens position of the film: ground cover keeps 0.75 m away from these */
export const LENS = [[-1.55, -0.5], [1.3, -2.3], [-1.0, -0.1], [-1.5, -0.3], [0.62, -0.7], [7.45, -3.1], [10, 2.3], [2.4, -1.7], [1.2, 1.1]];
export function polyDist(x, z, L) { let d = 1e9; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i]; const vx = bx - ax, vz = bz - az; const u = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); d = min(d, hypot(x - ax - vx * u, z - az - vz * u)); } return d; }
export const streamD = (x, z) => (x > 4 || z > 5 ? polyDist(x, z, STREAM.line) : 9);
const hill = (x, z) => { const d = hypot(x - HILL.x, z - HILL.z); let h = d < HILL.r ? HILL.h * smooth(1 - d / HILL.r) : 0; const e = hypot((x - SHELF.x) / SHELF.rx, (z - SHELF.z) / SHELF.rz); if (e < 1.7) h += (SHELF.y - h) * (1 - smooth((e - 1) / 0.7)); return h; };
const farH = (x, z) => { const r = hypot(x - 4, z + 4); const s = smooth((r - 34) / 46); return s <= 0 ? 0 : s * (11 * (0.62 + 0.38 * sin(x * 0.021 + 1.3) * cos(z * 0.017 - 0.4)) + 3.2 * sin(x * 0.07 + z * 0.02) * sin(z * 0.06 - 0.5) + 2.0 * smooth((r - 100) / 80)); };
/** the one ground function (terrain mesh, feet, paws, plants): lawn 0, hill, stream bed */
export const ground70 = (x, z) => { const s = streamD(x, z); const bed = s < STREAM.half ? STREAM.bed * smooth((STREAM.half - s) / 0.38) : 0; return hill(x, z) + farH(x, z) - bed; };
void PI;
