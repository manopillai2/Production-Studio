// Episode 56 "Joy to the World": the ground and the "wake" (bloom) timing shared by the set and the performance.
// Opt-in (setting.joy1). Pure functions only; earlier stages never import this file.
const { min, max, cos, abs, hypot, PI } = Math;
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const up = (t, a, len) => smooth((t - a) / len);

export const KNOLL = [0, -21];
export const PATH = [[5.0, 0, -2.0], [6.8, 0.15, -7.5], [6.8, 0.47, -11.0], [5.2, 0.76, -13.8], [3.2, 1.0, -15.6]];
export const RIVER = [[-60, 18], [-20, 16], [-8, 15], [0, 15.5], [8, 16.3], [20, 17], [60, 19]];
export const HILL = [17, 6];

export function riverZ(x) {
  if (x <= RIVER[0][0]) return RIVER[0][1];
  for (let i = 1; i < RIVER.length; i++) if (x <= RIVER[i][0]) { const [ax, az] = RIVER[i - 1]; const [bx, bz] = RIVER[i]; return az + (bz - az) * (x - ax) / (bx - ax); }
  return RIVER[RIVER.length - 1][1];
}

function segInfo(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[2] - a[2]; const u = clamp(((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz));
  return { d: hypot(x - a[0] - dx * u, z - a[2] - dz * u), y: a[1] + (b[1] - a[1]) * u };
}
export function pathDist(x, z) { let best = { d: 1e9, y: 0 }; for (let i = 1; i < PATH.length; i++) { const s = segInfo(x, z, PATH[i - 1], PATH[i]); if (s.d < best.d) best = s; } return best; }

/** ground height (the river bed is carved; the bridge deck is not ground, see walkY) */
export function groundY(x, z) {
  const d = hypot(x - KNOLL[0], z - KNOLL[1]);
  let y = d <= 6.5 ? 1 : d < 18 ? 0.5 * (1 + cos(PI * (d - 6.5) / 11.5)) : 0;
  const h = hypot(x - HILL[0], z - HILL[1]); if (h < 7) y += 1.0 * (1 + cos(PI * h / 7));
  // the path and the terrace cut and fill the slope
  const p = pathDist(x, z); if (p.d < 2.4) y = y + (p.y - y) * (1 - smooth((p.d - 0.9) / 1.5));
  const tx = max(4.0 - x, 0, x - 9.5), tz = max(-8.5 - z, 0, z + 5.0), td = hypot(tx, tz); if (td < 1.5) y = y + (0.15 - y) * (1 - smooth(td / 1.5));
  const r = abs(z - riverZ(x)); if (r < 2.9) y -= 0.6 * (1 - smooth((r - 1.9) / 1.0));
  return y;
}
/** what a foot stands on: the ground, or the footbridge deck with its two ramps */
export function walkY(x, z) {
  if (abs(x) <= 0.75 && z >= 12.4 && z <= 18.6) return 0.15 * min(clamp((z - 12.4) / 1.5), clamp((18.6 - z) / 1.5));
  return groundY(x, z);
}

// ------------------------------------------------------------------ the wake: 0 frost, 1 green + snowdrops, 2 colour, 3 full bloom
const KEYS = {
  knoll: [[24.84, 2.0], [96.66, 2.3], [160.58, 1.2]],
  field: [[33.58, 0.6], [119.82, 0.6], [184.04, 0.6]],
  river: [[34.26, 0.6], [120.5, 0.6], [184.72, 0.6]],
  rocks: [[35.36, 0.6], [121.7, 0.6], [185.88, 0.6]],
  hill: [[35.82, 0.6], [122.18, 0.6], [186.36, 0.6]],
  plain: [[36.9, 0.6], [123.04, 0.6], [187.26, 0.6]],
  land: [[37.7, 2.5], [128.2, 1.5], [192.2, 1.5]],
};
export const ZONES = Object.keys(KEYS);
export function zoneAt(x, z) {
  if (abs(z - riverZ(x)) < 3.6) return 'river';
  if (x > -1 && x < 9 && z > 18.5 && z < 27) return 'rocks';
  if (hypot(x - HILL[0], z - HILL[1]) < 8) return 'hill';
  if (x > -18 && x < -3.5 && z > -3 && z < 10) return 'field';
  if (z > 22) return 'plain';
  if (hypot(x - KNOLL[0], z - KNOLL[1]) < 17) return 'knoll';
  return 'land';
}
/** wake level of a zone at time t (0..3). `spread` delays the change (seconds), used to roll the knoll outward. */
export function wake(zone, t, spread = 0) {
  let v = 0; for (const [at, len] of KEYS[zone]) v += up(t - spread, at, len);
  return v;
}
/** the moments a zone pops (for sparkle bursts) */
export const POPS = [
  [24.84, 0, -23], [33.58, -9, 4], [34.26, -2, 15.4], [35.36, 3.6, 22], [35.82, 16, 6], [36.9, -1, 40], [55.88, 0, 19.2],
  [119.82, -9, 4], [120.5, -2, 15.4], [121.7, 3.6, 22], [122.18, 16, 6], [160.58, 0, -22],
  [184.04, -9, 4], [184.72, -2, 15.4], [185.88, 3.6, 22], [186.36, 16, 6],
];
