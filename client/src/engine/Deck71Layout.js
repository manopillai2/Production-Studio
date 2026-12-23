// Episode 71 "Deck the Halls (New Year Edition)": shared positions (metres; x east, z south, y up) from PLAN.md section 3. Built changes: projects/ep71-.../DEVIATIONS.md.
export const HALL = { x0: -5.5, x1: 5.5, z0: -7, z1: 0, h: 3.3 };
export const DOOR = { x0: -0.15, x1: 1.05, h: 1.95 };
export const WIN = { x0: 1.8, x1: 3.4, y0: 0.45, y1: 1.75 };
export const HEARTH = { x0: -3.4, x1: -1.0, zf: -6.4, fx0: -2.8, fx1: -1.6, fy1: 0.62, mantelY: 0.9, mantelZ: -6.25 };
export const PEGS = [[-3.45, 0.8, -6.2], [-2.6, 0.8, -6.2], [-1.8, 0.8, -6.2], [-0.95, 0.8, -6.2]];
export const CLOCK = { x: -2.2, y: 2.0, z: -6.36, r: 0.4, ring: 0.5 };
export const BANNER = { x0: -3.3, x1: -1.1, y0: 2.62, y1: 2.94, z: -6.34 };
export const BENCH = { x: -4.7, z: -4.2, h: 95, top: 0.27, w: 1.1 };
export const HARP = { c: [-4.30, 0.86, -4.50], u: [0.82, 0, -0.572] };
export const STOOL = { x: -1.35, z: -4.05, top: 0.16 };
export const RAIL = { z: -4.6, x0: 0.0, x1: 2.4, pegs: [[0.4, 0.40], [1.2, 0.56], [2.0, 0.50]] };
export const LECTERN = { x: 1.42, z: -6.45 }, LEVER = { x: -0.55, z: -6.45, y: 0.5 };
export const TABLE = { x0: 4.5, x1: 5.2, z0: -4.6, z1: -1.8 };
export const PORCH = { x0: -1.6, x1: 2.5, z0: -8.0, z1: -7.0 };
export const ARCH = { x0: -0.95, x1: 1.85, z: -9.7, h: 2.0, by0: 2.05, by1: 2.42 };
export const DEG = Math.PI / 180;
/** countdown: numeral n on its cue; midnight */
export const CUES = [[94.17, 5], [95.27, 4], [96.37, 3], [97.47, 2], [98.57, 1]], MIDNIGHT = 99.67;
