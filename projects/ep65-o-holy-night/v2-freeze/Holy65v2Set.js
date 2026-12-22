// Episode 65 v2 "The Goodnight Walk": the world of v2/PLAN.md 2.5 (set map) and 2.11. Opt-in (setting.holy65v2). Copy of Holy65Set.js (v1, never edited) with the camp and every bale removed.
// New: the lane with farmhouse FH, sheepfold S1, well WL under fig FG2, hay corner S3; the cradle, stool, benches, trough, sheepskin, lantern; loose hay; ground mist and fireflies.
// Colour comes from SURFACES. No key / hemisphere / rim lights here (the direction uses lightAt); only the two star-lamps, the lantern and the baby glow are small point lights.
// Everything that changes is a pure function of song time (update(t)); update() never moves, shows or hides a prop GROUP the stage owns (the hero firefly is the set's own).
// Metres, y up, +x east, +z south (main camera side), heading 0 faces +z, 90 = +x.
import { THREE, TEX, V, col, clamp, smooth, up, rad, rnd, M, tm, VCM, VCM2, mesh, vball, vcyl, group, vbx, bx, bake, paint, lump, segDist, onBox, tubeGeo, glowSprite, mistTex } from './Holy65v2Tex.js';
import { createFlora, buildGrass, buildTrees, buildShrubs, buildFarTrees, setWind, windAt } from './Holy65v2Flora.js';
import { buildSky, STAR, starDir } from './Holy65v2Sky.js';
import { lightAt, fogAt, STATES, HQ, SHAFT_WINDOWS, SHAFT_COLOR, SPARKLE_CUES, windowK, bloomK, buildLamp, buildHalo, buildFill, buildPathGlow } from './Holy65v2Lights.js';
import * as P from './Holy65v2Props.js';

export { lightAt, fogAt, STATES, HQ, SHAFT_WINDOWS, SHAFT_COLOR, SPARKLE_CUES, STAR, starDir, windAt };
const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, atan2 } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const starHeadGeo = P.starHeadGeo;

// ------------------------------------------------------------------ terrain
const pw = (z, pts) => { if (z >= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (z >= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (a - z) / (a - b); } return pts[pts.length - 1][1]; };
const northH = (z) => pw(z, [[-6, 0], [-12, 1], [-30, 4], [-55, 8], [-90, 10], [-200, 12]]);
const hillH = (z) => (z > -7.0 ? 0 : z > -7.15 ? 3.35 * (-7.0 - z) / 0.15 : pw(z, [[-7.15, 3.35], [-20, 6], [-45, 10], [-90, 11], [-200, 12]]));
/** the shelf is y 0; valley to the south (y = -0.3 (z - 7)), far hills beyond z 60, the hill behind the grotto, the village ridge NW, the road descending east */
export function terrainH(x, z) {
  const w = smooth((x + 4) / 3) * (1 - smooth((x - 8) / 3));
  let h = z < -6 ? lerp(northH(z), hillH(z), w) : 0;
  if (z > 7) { h -= min(12, 0.3 * (z - 7)) * smooth((z - 7) / 1.0 + 0.0); const f = smooth((z - 60) / 60); h += f * (9 + 4 * sin(x * 0.035 + 1) * cos(z * 0.022) + 2 * sin(x * 0.09 + z * 0.05)); }
  if (x > 15) h -= min(6, 0.25 * (x - 15)) * smooth((x - 15) / 1.5) * (1 - smooth((abs(z) - 30) / 30));
  const r = hypot(x, z); if (r > 45) h += smooth((r - 45) / 40) * 2.2 * sin(x * 0.05 + 0.7) * sin(z * 0.045 - 0.3);
  return h;
}
/** walkers' and animals' ground: the lane shelf (west to x -20), the terrace and the grotto floor are exactly y 0 */
export const ground65v2 = (x, z) => (z <= 7 && z >= -7 && x >= -20 && x <= 15 ? 0 : terrainH(x, z));

// ------------------------------------------------------------------ layout data (v2/PLAN.md 2.5)
export const PATH = [[-2.7, 0.85], [-1.8, 0.85], [0.3, 0.1], [1.4, -1.4]];
export const LANE = [[-15.0, 1.0], [-7.0, 0.85], [-5.45, 0.55], [-3.9, 0.3]];
export const LANES = {
  lane: LANE, laneKai: [[-14.3, 1.57], [-10.75, 1.4], [-6.5, 1.45], [-4.95, 0.75]],
  mira: [[-13.1, 0.8], [-10.1, 0.55], [-6.2, 0.6], [-4.35, 0.6], [-3.2, 0.3]],
  camp: [[-3.9, 0.3], [-1.8, 0.85], [0.3, 0.1], [1.7, -2.0]],
  campKai: [[-3.9, 0.87], [-1.8, 1.42], [0.3, 0.67], [2.2, -1.6]],
  pita: [[-16.75, 0.85], [-12.9, 0.9], [-9.0, 0.5], [-7.9, 0.22], [-6.8, -0.45], [-6.0, 1.0], [-2.6, 1.5], [-1.9, -0.6], [-1.3, -2.4]],
  tobi: [[14.6, 0.6], [6.4, 0.5], [3.3, 0.2], [0.9, -0.6], [-0.25, -1.75]],
  melchior: [[14.6, -0.3], [8.0, -0.3], [5.6, -2.2], [5.15, -3.95]],
  caspar: [[14.6, -1.2], [8.0, -1.4], [6.1, -2.75], [5.1, -4.55]],
  balthazar: [[14.6, -2.1], [8.5, -2.1], [6.7, -2.6], [6.5, -3.3], [5.0, -5.15]],
  mamaIn: [[1.7, -2.0], [1.5, -4.6]], kaiIn: [[2.2, -1.6], [2.55, -3.75]], miraIn: [[1.05, -2.35], [2.15, -4.15]],
  Lout: [[2.55, -3.75], [1.9, -3.05], [0.8, -2.35]],
};

const mk = (x, z, h = 0, y = 0, extra = {}) => ({ x, y, z, h, ...extra });
export const MARKS = {
  // the lane: start (walking), stop S1 (11.5-28.4), stop S2 (40.5-59.4), kneel S3 (64.8), path start (102.6)
  mamaStart: mk(-14.3, 1.0, 90), kaiStart: mk(-14.3, 1.57, 90), miraStart: mk(-13.1, 0.8, 90), pipStart: mk(-12.3, 1.2, 90), pitaStart: mk(-16.75, 0.85, 90),
  S1_M: mk(-10.8, 0.85, 170), S1_K: mk(-10.75, 1.4, 175), S1_Mi: mk(-10.1, 0.55, 190), S1_pip: mk(-9.9, 0.1, 180), S1_pita: mk(-12.9, 0.9, 90),
  S2_M: mk(-6.9, 0.95), S2_K: mk(-6.5, 1.45), S2_Mi: mk(-6.2, 0.6), S2_pip: mk(-5.6, 1.0), S2_pita: mk(-9.0, 0.5, 60),
  S3_M: mk(-5.55, 0.5, 15), S3_K: mk(-4.95, 0.75, 10), S3_Mi: mk(-4.35, 0.6, -5), S3_pip: mk(-3.8, 1.4), S3_pita: mk(-6.8, -0.45, 60), kaiPick: mk(-4.95, 0.95, 0),
  path_M: mk(-3.9, 0.3, 90), path_K: mk(-3.9, 0.87, 90), path_Mi: mk(-3.2, 0.3, 90),
  lamb1: mk(-9.7, -0.65, 180), lamb2: mk(-4.4, 1.6, 90), sheep1: mk(-11.8, -1.5, 30), sheep2: mk(-11.3, -2.7, -40), sheep3: mk(-9.6, -1.1, 120),
  // threshold, terrace, road
  TH_M: mk(1.7, -2.0, 20), TH_K: mk(2.2, -1.6, 30), TH_Mi: mk(1.05, -2.35, 30), Jlip: mk(2.6, -3.2, 20),
  TR: mk(-0.25, -1.75, 80, 0, { seat: 'tobiRock' }), BN: mk(-0.75, -2.05, 0), DW: mk(-1.3, -2.4, 70), pipA3: mk(-0.1, -1.15, 0),
  V3_Mi: mk(0.5, -2.4, -120), V3_K: mk(0.6, -1.05, -80), V3_M: mk(1.1, -2.9, -100), liftSpot: mk(-0.45, -2.6, -110),
  G_Me: mk(5.6, -2.2, -60), G_Ca: mk(6.1, -2.75, -60), G_Ba: mk(6.5, -3.3, -60), CA1: mk(7.6, 0.3, -95), CA2: mk(8.9, -0.7, -95), CA3: mk(10.1, -1.7, -95), roadIn: mk(14.6, 0.6, -90),
  // inside
  WM: mk(1.5, -4.6, 65), MC: mk(2.15, -4.15, 40), KW: mk(2.55, -3.75, 20), KC: mk(2.75, -4.42, 25), TC: mk(3.85, -4.42, -25),
  K_Ba: mk(5.0, -5.15, -80), K_Ca: mk(5.1, -4.55, -70), K_Me: mk(5.15, -3.95, -60),
  MS: mk(3.3, -5.85, 0, 0, { seat: 'marySeat' }), J: mk(2.15, -5.75, 30), Jside: mk(2.55, -5.6, 30),
  WB: mk(1.05, -4.1, 70, 0, { seat: 'momBench' }), endKai: mk(1.95, -3.85, 0, 0, { seat: 'sheepskin' }), endMira: mk(1.55, -3.55, 0), endTobi: mk(4.0, -3.8, -40),
  SK: mk(2.2, -3.75, 0), CB: mk(6.1, -6.2, -100, 0, { seat: 'hay' }),
  CRADLE: mk(3.3, -5.0, 0), BABY: mk(3.2, -5.0, -90, 0.33), BABY_HEAD: mk(2.95, -5.0, -90, 0.40), HALO: mk(2.9, -5.2, 0, 0.62), L1: mk(0.7, -6.85, 0, 1.45), L2: mk(6.3, -6.85, 0, 1.55),
};
/** floor disks kept free of hay at every standing / kneeling mark inside */
export const FOOT_MARKS = ['WM', 'MC', 'KW', 'KC', 'TC', 'K_Ba', 'K_Ca', 'K_Me', 'J', 'Jside', 'Jlip', 'MS', 'WB', 'endMira', 'endTobi', 'TH_M', 'TH_K', 'TH_Mi', 'V3_M'];
/** loose-hay drifts (no blocks) */
export const DRIFTS = {
  S3: { cx: -4.4, cz: 1.75, rx: 0.8, rz: 0.5, h: 0.35, gain: 1.7, seed: 11, density: 1500, low: (x, z) => 1 - 0.76 * smooth((z - 1.62) / 0.22), carve: [{ x: -4.4, z: 1.6, rx: 0.32, rz: 0.2, to: 0.025 }, { x: -4.95, z: 1.2, rx: 0.24, rz: 0.22, to: 0.04 }] },
  H1: { cx: 1.05, cz: -6.3, rx: 0.55, rz: 0.5, h: 0.55, seed: 23, carve: [{ x: 1.0, z: -6.6, rx: 0.48, rz: 0.24, to: 0.02 }, { x: 1.35, z: -5.95, rx: 0.2, rz: 0.16, to: 0.13 }] },
  H2: { cx: 6.0, cz: -6.25, rx: 0.6, rz: 0.65, h: 0.32, seed: 37, carve: [{ x: 6.1, z: -6.2, rx: 0.55, rz: 0.34, to: 0.035 }, { x: 5.6, z: -6.68, rx: 0.5, rz: 0.2, to: 0.08 }] },
  fold: { cx: -11.9, cz: -2.95, rx: 0.3, rz: 0.3, h: 0.22, seed: 41 },
};
/** lines the lens looks along: nothing tall within 1.5 m */
const CORRIDOR = [[3.3, -4.4], [3.3, 5.0]];
const laneD = (x, z) => { let d = segDist(x, z, CORRIDOR) - 0.7; for (const l of Object.values(LANES)) d = min(d, segDist(x, z, l)); return max(0, d); };
const pathD = (x, z) => min(segDist(x, z, PATH), segDist(x, z, LANE));
const inGrottoRock = (x, z) => onBox(x, z, -1.65, -7.45, 8.95, -2.95);
const inTerrace = (x, z) => onBox(x, z, -1.0, -3.0, 10.5, 1.8);
const inRoad = (x, z) => x > 6.6 && x < 20 && abs(z + 1.2) < 1.4;

// ------------------------------------------------------------------ the grotto
/** arclength resample of a polyline [[x, y]] into n points */
function resample(pts, n) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1]; const out = []; let k = 0;
  for (let i = 0; i < n; i++) { const s = tot * i / (n - 1); while (k < pts.length - 2 && L[k + 1] < s) k++; const u = (s - L[k]) / (L[k + 1] - L[k] || 1); out.push([lerp(pts[k][0], pts[k + 1][0], u), lerp(pts[k][1], pts[k + 1][1], u)]); } return out; }
export const archY = (x) => 2.5 + 0.4 * max(0, 1 - ((x - 3.3) / 3.3) ** 2);
const NPROF = 72;
const INNER = (() => { const p = [[0, -0.05], [0, 2.2], [0.06, 2.4], [0.2, archY(0.2)]]; for (let x = 0.6; x <= 6.21; x += 0.4) p.push([x, archY(x)]); p.push([6.4, archY(6.4)], [6.62, 2.42], [6.85, 2.05], [6.92, 1.2], [6.9, -0.05]); return resample(p, NPROF); })(); // the east jamb is undercut to x 6.9 below 2 m: Balthazar's greeting mark (6.5, -3.3) needs the room
const OUTER = resample([[-1.55, -0.05], [-1.4, 1.5], [-1.0, 2.75], [0.1, 3.3], [1.6, 3.48], [3.3, 3.6], [5.4, 3.5], [6.8, 3.3], [7.9, 2.65], [8.5, 1.55], [8.85, -0.05]], NPROF);
function buildGrotto(G, ST) {
  const lime = TEX.limeTex(); const rockM = tm(lime, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.95 });
  const BASE = col('#D8D2C4'), ROSE = col('#CDB0AC'), GREY = col('#AFAEB0'), PALE = col('#ECE8DC'), MOSS = col('#7E9A6A'), IN = col('#CBC6BC');
  const n3 = (x, y, z) => sin(x * 2.3 + sin(y * 3.1)) * 0.5 + sin(y * 4.2 + z * 2.6 + 1.3) * 0.3 + sin(z * 5.1 + x * 3.7) * 0.2;
  const paintRock = (p, out, inner) => { const [x, y, z] = p; const a = n3(x * 1.3, y * 1.1, z * 1.2), b = n3(z * 0.9 + 4, x * 0.8, y * 1.7); out.copy(inner ? IN : BASE); if (a > 0.25) out.lerp(PALE, min(1, (a - 0.25) * 1.6)); if (b > 0.35) out.lerp(ROSE, min(1, (b - 0.35) * 2)); if (b < -0.45) out.lerp(GREY, min(1, (-b - 0.45) * 2)); if (!inner && y > 2.6) { const m = n3(x * 2.7 + 9, y, z * 2.9); if (m > 0.3) out.lerp(MOSS, min(0.8, (m - 0.3) * 2)); } return out; };
  const tmp = new THREE.Color();
  /** a surface from rows of points (all rows the same length) */
  const surf = (rows, inner, name) => { const nr = rows.length, n = rows[0].length; const pos = [], cl = [], uv = [], idx = [];
    for (let j = 0; j < nr; j++) for (let i = 0; i < n; i++) { const p = rows[j][i]; pos.push(...p); paintRock(p, tmp, inner); cl.push(tmp.r, tmp.g, tmp.b); uv.push((p[0] + p[2] * 0.6) / 1.6, (p[1] + p[2] * 0.4) / 1.6); }
    for (let j = 0; j < nr - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, rockM); m.castShadow = true; m.receiveShadow = true; m.name = name.replace('holy65_', 'holy65v2_'); G.add(m); return m; };
  // noise that only pushes rock AWAY from the opening (the marks and the lip stay exact)
  const bumpy = (p, amp) => abs(n3(p[0] * 2.1, p[1] * 2.4, p[2] * 2.2)) * amp;
  const inner = []; for (let j = 0; j <= 16; j++) { const s = j / 16; inner.push(INNER.map(([x, y], i) => { const X = lerp(x, 3.4 + (x - 3.3) * 7.2 / 6.6, s), Y = y * lerp(1, 2.1 / 2.9, s), z = -3.0 - 4.0 * s; const dx = X - 3.3, L = hypot(dx, Y) || 1; const a = j === 0 ? 0 : bumpy([X, Y, z], 0.09); return [X + dx / L * a, Y < 0 ? Y : Y + Y / L * a, z]; })); }
  surf(inner, true, 'holy65_grottoInner');
  // the front face: from the arch to the outer silhouette, a little rounded (bulging south) above the lip
  const face = []; for (let k = 0; k <= 10; k++) { const u = k / 10; face.push(INNER.map(([x, y], i) => { const [ox, oy] = OUTER[i]; const X = lerp(x, ox, u), Y = lerp(y, oy * 0.9, u); const z = -3.0 + (k && k < 10 ? sin(PI * u) * 0.05 + bumpy([X, Y, -3], 0.09) : 0); return [X, Y, z]; })); }
  surf(face, false, 'holy65_grottoFace');
  const outer = []; for (let j = 0; j <= 18; j++) { const s = j / 18; const z = -3.0 - 4.35 * s; outer.push(OUTER.map(([x, y], i) => { const Y = y * lerp(0.9, 1.0, smooth(s / 0.7)) * (s > 0.93 ? 0.96 : 1); const a = j ? bumpy([x, Y, z], 0.12) : 0; return [x + (x < 1 ? -a : x > 6 ? a : 0), Y - (j && Y > 1 ? a * 0.5 : 0), z]; })); }
  surf(outer, false, 'holy65_grottoOuter');
  // back wall
  { const rows = []; const top = inner[16]; for (let k = 0; k <= 8; k++) { const u = k / 8; rows.push(top.map(([x, y]) => [x, max(-0.05, y) * u - 0.05 * (1 - u), -7.0 - (k && k < 8 ? bumpy([x, y * u, -7], 0.05) : 0)])); } surf(rows, true, 'holy65_grottoBack'); }
  // boulders at the feet of the jambs, ferns and moss on the rock, the trailing caper with small white flowers at the lip
  const R = rnd(655);
  for (const [x, z, r, s] of [[-1.25, -2.95, 0.34, 1], [-1.75, -3.6, 0.5, 2], [8.45, -2.95, 0.3, 3], [9.0, -3.7, 0.55, 4], [-1.7, -5.6, 0.7, 5], [9.0, -5.8, 0.75, 6]]) { const g = lump(r, 3, [1.1, 0.8, 0.95], 660 + s, (c, nx, ny) => c.set('#B8B2A6').lerp(col('#E4DFD2'), clamp(0.5 + 0.5 * ny)), 0.14); g.translate(x, r * 0.42, z); mesh(g, VCM, 0, 0, 0, ST); }
  const fern = (x, y, z, s) => { for (let f = 0; f < 7; f++) { const az = -PI / 2.2 + f * PI / 7 + (R() - 0.5) * 0.3; const pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push(V(x + sin(az) * s * u, y + s * (0.9 * u - 0.95 * u * u), z + cos(az) * s * u * 0.6)); } mesh(tubeGeo(pts, (u) => 0.022 * s * 2 * sin(PI * (0.08 + 0.9 * u)) + 0.002, (c, u) => c.set('#5E8C4E').lerp(col('#9CC480'), u), 4), VCM, 0, 0, 0, ST); } };
  for (const [x, y, z, s] of [[-0.55, 2.55, -2.9, 0.42], [-1.15, 1.3, -2.9, 0.34], [2.0, 3.12, -2.9, 0.3], [5.0, 3.16, -2.9, 0.34], [7.55, 2.3, -2.9, 0.4], [-1.35, 0.3, -2.75, 0.3], [8.55, 0.3, -2.8, 0.32]]) fern(x, y, z, s);
  const caper = []; for (let i = 0; i < 34; i++) { const x = 0.3 + i * 0.185 + (R() - 0.5) * 0.1; if (x > 2.6 && x < 4.0 && i % 3) continue; const top = archY(min(6.6, max(0, x))) + 0.22; const len = 0.18 + R() * 0.28; const pts = [V(x, top, -2.93), V(x + (R() - 0.5) * 0.1, top - len * 0.5, -2.86), V(x + (R() - 0.5) * 0.16, top - len, -2.88)]; mesh(tubeGeo(pts, () => 0.006, (c) => c.set('#6E8E58'), 4), VCM, 0, 0, 0, ST); caper.push(...pts, pts[1].clone().lerp(pts[2], 0.5)); }
  for (const p of caper) { vball(0.03, R() < 0.5 ? '#7FA866' : '#96BA7A', p.x + (R() - 0.5) * 0.08, p.y, p.z + 0.02, ST, [1.3, 0.6, 0.8], 6, 4).castShadow = false; if (R() < 0.3) { const f = mesh(starHeadGeo(0.028), VCM2, p.x + (R() - 0.5) * 0.06, p.y + 0.02, p.z + 0.05, ST); f.rotation.x = PI / 2 - 0.3; } }
  return { inner: INNER, outer: OUTER, rockM };
}

// ------------------------------------------------------------------ the village on the NW ridge: 20 flat-roofed sandstone houses, 24 windows that light one by one from 279.0
function buildVillage(G) {
  const R = rnd(656); const plaster = tm(TEX.plasterTex(), { vertexColors: true }); const ST = new THREE.Group(); const spots = [];
  for (let k = 0, tries = 0; k < 20 && tries < 900; tries++) { const x = -39 + R() * 26, z = -54 + R() * 23; if (spots.some((s) => hypot(x - s[0], z - s[1]) < 4.0)) continue; spots.push([x, z]); k++; }
  spots.sort((a, b) => b[0] - a[0]);
  const tints = ['#EFE2CE', '#E8D6CC', '#F2E8D4', '#DCE4E0', '#E6DCE8', '#EADFC4'], doors = ['#3E8E9A', '#4A66B0', '#B85A66', '#5E9A62', '#C49A48'];
  const wins = []; const yaw = rad(32);
  spots.forEach(([x, z], i) => { const w = 2.6 + R() * 1.6, d = 2.6 + R() * 1.0, h = 2.1 + R() * 1.3; const y = min(terrainH(x - w / 2, z - d / 2), terrainH(x + w / 2, z + d / 2), terrainH(x, z)); const g = group(ST, x, y, z, yaw + (R() - 0.5) * 0.4);
    bx(w, h + 1.2, d, plaster, 0, (h - 1.2) / 2, 0, g, { texel: 1.6, c: tints[i % 6], off: [i * 0.37, 0] }); bx(w + 0.2, 0.12, d + 0.2, plaster, 0, h + 0.06, 0, g, { c: '#D8CCBA' });
    for (const [px, pz, ww, dd] of [[0, d / 2 + 0.05, w + 0.2, 0.12], [0, -d / 2 - 0.05, w + 0.2, 0.12], [w / 2 + 0.05, 0, 0.12, d], [-w / 2 - 0.05, 0, 0.12, d]]) bx(ww, 0.24, dd, plaster, px, h + 0.22, pz, g, { c: tints[i % 6], texel: 1.6 });
    if (i % 4 === 0) { const uh = 1.3; bx(w * 0.5, uh, d * 0.6, plaster, -w * 0.2, h + uh / 2, -d * 0.15, g, { c: tints[(i + 2) % 6], texel: 1.6 }); }
    vbx(0.6, 1.15, 0.08, doors[i % 5], -w * 0.18, 0.57, d / 2 + 0.02, g);
    const nW = i < 4 ? 2 : 1; g.updateMatrixWorld(true); // 4 x 2 + 16 x 1 = 24 windows
    for (let k = 0; k < nW; k++) { const lx = k ? -w * 0.22 : w * 0.24, ly = k ? h * 0.74 : h * 0.55; vbx(0.62, 0.7, 0.06, '#C9BCA8', lx, ly, d / 2 + 0.01, g); wins.push(new THREE.Matrix4().multiplyMatrices(g.matrixWorld, new THREE.Matrix4().makeTranslation(lx, ly, d / 2 + 0.06))); }
  });
  bake(ST, G, { lookX: 0, lookZ: 0, far: 1 });
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.48, 0.56), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), wins.length); im.name = 'holy65v2_villageWindows'; im.frustumCulled = false;
  wins.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, col('#3C4468')); }); G.add(im);
  const order = Array.from({ length: wins.length }, (_, i) => i).sort((a, b) => ((a * 7) % wins.length) - ((b * 7) % wins.length));
  const off = col('#3C4468'), on = col('#FFF1D4'), tc = col('#000000'); let last = '';
  return { houses: spots, count: wins.length, windows: im, update(t) { const key = order.map((_, i) => windowK(i, wins.length, t).toFixed(2)).join(); if (key === last) return; last = key; order.forEach((w, i) => im.setColorAt(w, tc.copy(off).lerp(on, windowK(i, wins.length, t)))); im.instanceColor.needsUpdate = true; } };
}

// ------------------------------------------------------------------ white star-flowers: the bloom wave from the grotto west along the lane's south verge (reaches S3 at 94.0)
function buildBloom(G) {
  const R = rnd(657); const list = [];
  const add = (x, z, h) => { if (hypot(x + 4.95, z - 1.2) < 0.16 || hypot((x + 4.4) / 0.95, (z - 1.75) / 0.62) < 1) return; list.push({ x, z, h, ry: R() * 6.28, s: 0.8 + R() * 0.45, tilt: (R() - 0.5) * 0.5, k: clamp((1.3 - x) / 13) }); };
  for (let i = 0; i < 62; i++) { const x = -6.5 + (i + R()) * 0.105; add(x, 1.22 + R() * 0.4 + (x > -3.9 ? 0.05 : 0), 0.07 + R() * 0.1); }
  for (let i = 0; i < 11; i++) add(0.2 + R() * 1.0, -2.9 + R() * 0.3, 0.06 + R() * 0.1);          // grotto foot
  for (let i = 0; i < 8; i++) { const u = i / 7; const x = lerp(1.6, -2.3, u); const z = x > 0.3 ? lerp(0.1, -1.4, (x - 0.3) / 1.1) : x > -1.8 ? lerp(0.85, 0.1, (x + 1.8) / 2.1) : 0.85; add(x, z - 0.62, 0.06 + R() * 0.06); }
  const n = list.length; const head = new THREE.InstancedMesh(P.starHeadGeo(0.036), P.FLOWER_M, n); head.name = 'holy65v2_bloomHeads'; head.castShadow = false; head.receiveShadow = true;
  const sg = new THREE.CylinderGeometry(0.0035, 0.0045, 1, 4, 1); sg.translate(0, 0.5, 0); const stem = new THREE.InstancedMesh(sg, M('#6E9C58'), n); stem.name = 'holy65v2_bloomStems'; stem.castShadow = false;
  const q = new THREE.Object3D(); list.forEach((f, i) => { q.position.set(f.x, 0, f.z); q.rotation.set(0, f.ry, 0); q.scale.set(1, f.h, 1); q.updateMatrix(); stem.setMatrixAt(i, q.matrix); });
  let last = -1;
  const update = (t) => { const sig = t < 92.9 ? 0 : t > 95.8 ? 1 : t; if (sig === last) return; last = sig; list.forEach((f, i) => { const k = bloomK(f.k, t); const w = f.s * (0.3 + 0.7 * k); q.position.set(f.x, f.h, f.z); q.rotation.set(f.tilt, f.ry, f.tilt * 0.4); q.scale.set(w, f.s * (1 + 1.6 * (1 - k)), w); q.updateMatrix(); head.setMatrixAt(i, q.matrix); }); head.instanceMatrix.needsUpdate = true; };
  update(0); G.add(stem, head); return { list, head, stem, update };
}

// ------------------------------------------------------------------ low ground mist: two instanced layers of soft cards, top <= 0.45 m, none within 3 m of the lens, never inside the cave
export const MIST = { top: 0.45, near: 3.0, speed: [0.03, 0.08] };
function buildMist(G) {
  const R = rnd(6601); const map = mistTex(); const layers = []; const cards = [];
  for (let L = 0; L < 2; L++) {
    const n = 12; const off = new Float32Array(n * 3), size = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = -19 + (i + R()) * (27 / n), z = (L ? 2.3 : -0.9) + (R() - 0.5) * (L ? 3.4 : 1.4) - (L === 0 && x > -1 ? 1.2 : 0); const h = 0.2 + R() * 0.16, y = h / 2 + 0.015 + R() * (MIST.top - h - 0.015), w = 1.6 + R() * 1.6, v = MIST.speed[0] + R() * (MIST.speed[1] - MIST.speed[0]);
      off.set([x, y, max(-2.6, z)], i * 3); size.set([w, h, v], i * 3); cards.push({ x, y, z: max(-2.6, z), w, h, v });
    }
    const q = new THREE.PlaneGeometry(1, 1); const geo = new THREE.InstancedBufferGeometry(); geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv);
    geo.setAttribute('off', new THREE.InstancedBufferAttribute(off, 3)); geo.setAttribute('size', new THREE.InstancedBufferAttribute(size, 3)); geo.instanceCount = n;
    const U = { map: { value: map }, time: { value: 0 }, op: { value: 0.1 }, tint: { value: col('#C3CBEA') } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec3 off; attribute vec3 size; uniform float time; varying vec2 vUv; varying float vA;'
        + ' void main(){ vUv = uv; vec3 c = off; float s = mod(c.x + 20.0 + time * size.z, 29.0); c.x = s - 20.0; vec3 d = cameraPosition - c; d.y = 0.0; vec3 f = normalize(d + vec3(0.0, 0.0, 1e-4)); vec3 r = vec3(f.z, 0.0, -f.x);'
        + ' vec3 p = c + r * position.x * size.x + vec3(0.0, position.y * size.y, 0.0);'
        + ' vA = smoothstep(3.0, 5.0, length(cameraPosition - p)) * smoothstep(0.0, 2.0, s) * (1.0 - smoothstep(27.0, 29.0, s));'
        + ' gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform float op; uniform vec3 tint; varying vec2 vUv; varying float vA; void main(){ float a = texture2D(map, vUv).a * op * vA * smoothstep(0.0, 0.25, vUv.y); if (a < 0.002) discard; gl_FragColor = vec4(tint, a); }' });
    const m = new THREE.Mesh(geo, mat); m.name = `holy65v2_mist${L}`; m.frustumCulled = false; m.renderOrder = 3; m.userData.noCollide = true; G.add(m); layers.push({ m, U });
  }
  return { layers, cards, update(t) { const k = lightAt(t).mist; for (const l of layers) { l.U.time.value = t; l.U.op.value = k; } } };
}

// ------------------------------------------------------------------ fireflies: warm points along the lane verges, and the one hero firefly (to Mama's palm 15.9 - 20.3)
function buildFireflies(G) {
  const R = rnd(6602); const list = [];
  for (let i = 0; i < 16; i++) { const x = -15.5 + (i + R()) * 0.8, north = i % 2 === 0; list.push({ x, y: 0.35 + R() * 0.8, z: north ? -0.15 - R() * 0.9 : 2.15 + R() * 0.7, p: R() * 6.3, s: 0.6 + R() * 0.5 }); }
  for (const f of list) f.sp = glowSprite(G, f.x, f.y, f.z, 0.07, '#FFEBB4', 0.8);
  // hero: a small bright bead with its own glow; userData.palm (world) is where it lands, set it from Mama's measured palm
  const hero = group(G, -10.3, 0.05, 1.15); hero.name = 'holy65v2_heroFirefly'; hero.userData.grips = { base: [0, 0, 0] };
  vball(0.009, '#FFF2C4', 0, 0, 0, hero).castShadow = false; const glow = glowSprite(hero, 0, 0, 0, 0.14, '#FFEBB4', 0.9);
  hero.userData.palm = V(-10.72, 0.72, 0.62); hero.userData.window = [15.9, 17.9, 20.3, 30];
  const from = V(-10.3, 0.05, 1.15), away = V(-9.2, 1.25, 0.2), a = V(), b = V();
  const update = (t) => {
    for (const f of list) { f.sp.position.set(f.x + 0.12 * sin(t * 0.37 * f.s + f.p), f.y + 0.09 * sin(t * 0.61 * f.s + f.p * 2), f.z + 0.1 * cos(t * 0.29 * f.s + f.p)); f.sp.material.opacity = 0.75 * smooth(0.5 + 0.9 * sin(t * 1.3 * f.s + f.p * 3)); }
    const [t0, t1, t2, t3] = hero.userData.window; const palm = a.copy(hero.userData.palm); palm.y += 0.014;
    if (t < t1) { const u = smooth((t - t0) / (t1 - t0)); hero.position.copy(from).lerp(palm, u); hero.position.x += 0.12 * sin(u * PI * 2); hero.position.y += 0.15 * sin(u * PI); }
    else if (t < t2) hero.position.copy(palm);
    else { const u = smooth((t - t2) / (t3 - t2)); hero.position.copy(palm).lerp(b.copy(away), u); hero.position.x += 0.2 * sin(u * PI * 3); hero.position.y += 0.2 * sin(u * PI); }
    glow.material.opacity = 0.9 * up(t, t0 - 1.0, 1.0) * (1 - up(t, t3 - 2, 2)); hero.children[0].visible = t > t0 - 1.0 && t < t3;
  };
  update(0);
  return { list, hero, update };
}

// ------------------------------------------------------------------ the set
export function buildHoly65v2() {
  const G = new THREE.Group(); G.name = 'holy65v2'; const R = rnd(65); const ST = new THREE.Group(); // ST: static kit, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: MARKS, ground: ground65v2, terrainH, lanes: LANES, path: PATH, drifts: DRIFTS, lightAt, fogAt };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });

  const sky = buildSky(G, rnd(6501)); S.sky = sky;

  // ---------------------------------------------------------------- terrain, painted with vertex colours
  const axis = (a, b, step) => { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };
  const merge = (...arrs) => [...new Set(arrs.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = merge(axis(-200, -56, 6), axis(-56, -22, 2), axis(-22, 22, 0.5), axis(22, 56, 2), axis(56, 200, 6));
  const ZS = merge(axis(-200, -60, 6), axis(-60, -20, 2), axis(-20, 14, 0.5), [-7.0, -7.15], axis(14, 80, 2), axis(80, 200, 6));
  const GR = ['#94BE7C', '#A4C88A', '#84B272'].map(col), EARTH = col('#D2C9B6'), ROADC = col('#C9BFAC'), HAZE = col('#A9B4DA'), FIELDS = ['#8DB878', '#A9C884', '#7CAC74', '#BCCB8E', '#9ABE92'].map(col), HEDGE = col('#5F8A5C'), CAVE = col('#C6BEAA');
  const hash2 = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
  const tf = col('#000000'), tc = col('#000000');
  const terrCol = (x, z, t) => {
    const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(GR[0]).lerp(GR[1], n * 0.8).lerp(GR[2], smooth(0.5 + 0.5 * sin(x * 0.13 + z * 0.09)) * 0.5);
    const r = hypot(x, z); if (r > 24) { const u = x / 14 + 0.4 * sin(z / 23), v = z / 14 + 0.4 * sin(x / 29); const iu = floor(u), iv = floor(v); tf.copy(FIELDS[floor(hash2(iu, iv) * FIELDS.length)]); const e = min(u - iu, 1 - (u - iu), v - iv, 1 - (v - iv)); if (e < 0.05) tf.lerp(HEDGE, 1 - e / 0.05); t.lerp(tf, smooth((r - 24) / 14)); }
    { const dx = max(-1.0 - x, 0, x - 10.5), dz = max(-3.0 - z, 0, z - 1.8); const d = hypot(dx, dz); if (d < 0.7) t.lerp(EARTH, 1 - smooth(d / 0.7)); }
    { const d = abs(z + 1.2); if (x > 9 && x < 60 && d < 1.9) t.lerp(ROADC, (1 - smooth((d - 1.2) / 0.7)) * smooth((x - 9) / 1.5)); }
    { const d = segDist(x, z, PATH); if (d < 0.9) t.lerp(EARTH, 0.75 * (1 - smooth((d - 0.45) / 0.45))); }
    { const d = segDist(x, z, LANE); if (d < 1.1) t.lerp(EARTH, 0.85 * (1 - smooth((d - 0.62) / 0.4))); } // the packed-earth lane, 1.6 m wide
    if (onBox(x, z, -12.2, -3.2, -9.0, -0.4)) t.lerp(EARTH, 0.55);
    if (onBox(x, z, -0.3, -7.05, 7.05, -2.9)) t.copy(CAVE);
    const f = smooth((r - 60) / 150); if (f > 0) t.lerp(HAZE, f * 0.6);
    return t;
  };
  const terr = (() => { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; pos[k * 3] = x; pos[k * 3 + 1] = ground65v2(x, z); pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3; terrCol(x, z, tc); cl[k * 3] = tc.r; cl[k * 3 + 1] = tc.g; cl[k * 3 + 2] = tc.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  { const m = new THREE.Mesh(terr, tm(TEX.groundTex(), { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'holy65v2_terrain'; G.add(m); S.terrain = m; }

  // hazy ridge rings (the far hills; they take the sky's colour, and the "new morn" glow over the valley)
  const ridges = []; for (let L = 0; L < 3; L++) { const Rr = 235 + L * 32, base = [20, 30, 40][L]; const N = 200, pos = [], colr = [], idx = []; const c0 = col(['#7FA296', '#8A9CC0', '#98A6D0'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; let h = base + 0.45 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); h *= 1 - 0.45 * max(0, -sin(a)) ** 6; const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -16, z, x, h, z); colr.push(c0.r * 0.9, c0.g * 0.9, c0.b * 0.9, c0.r, c0.g, c0.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `holy65v2_ridge${L}`; G.add(m); ridges.push(m); }

  // ---------------------------------------------------------------- terrace flagstones, the glowing path (as v1) and pebbles along the lane verges
  const stone = (x, z, r, top, c, parent) => { const g = new THREE.CylinderGeometry(r, r * 1.04, 0.02, 7 + floor(R() * 3)); g.scale(1, 1, 0.75 + R() * 0.35); g.rotateY(R() * 6.3); paint(g, c); const m = mesh(g, VCM, x, top - 0.01, z, parent); m.castShadow = false; return m; };
  for (let x = -0.6; x <= 10.2; x += 0.66) for (let z = -2.75; z <= 1.6; z += 0.6) { const px = x + (R() - 0.5) * 0.2, pz = z + (R() - 0.5) * 0.2; if (segDist(px, pz, PATH) < 0.6 || R() < 0.12) continue; stone(px, pz, 0.21 + R() * 0.09, 0.008, ['#CFCBC2', '#C3C2BE', '#D8D3C6'][floor(R() * 3)], ST); }
  const glowStones = [];
  { const seg = []; let tot = 0; for (let i = 1; i < PATH.length; i++) { const L = hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]); seg.push(L); tot += L; }
    for (let s = 0.1; s < tot; s += 0.4) { let k = 0, a = s; while (k < seg.length - 1 && a > seg[k]) { a -= seg[k]; k++; } const u = a / seg[k]; const [ax, az] = PATH[k], [b0, b1] = PATH[k + 1]; const tx = (b0 - ax) / seg[k], tz = (b1 - az) / seg[k];
      for (const side of [-1, 1]) { const off = side * (0.21 + R() * 0.04) + (floor(s / 0.4) % 2 ? 0.05 : -0.05); const x = lerp(ax, b0, u) - tz * off, z = lerp(az, b1, u) + tx * off; const r = 0.17 + R() * 0.05; stone(x, z, r, 0.01, ['#E2DED2', '#D2D2D4', '#E8E2D4'][floor(R() * 3)], ST); glowStones.push({ x, z, r, s: s / tot }); } } }
  for (let x = 9.5; x < 22; x += 0.55) stone(x, -1.2 + (R() - 0.5) * 2.2, 0.08 + R() * 0.08, max(0.008, terrainH(x, -1.2) + 0.01), '#BDB6A6', ST);
  for (let i = 0; i < 260; i++) { const x = -15.2 + R() * 11.3, z = 1.0 - 0.7 * smooth((x + 7) / 3.1) + (R() < 0.5 ? -1 : 1) * (0.55 + R() * 0.35); stone(x, z, 0.025 + R() * 0.045, 0.008 + R() * 0.006, ['#C3C0B6', '#B2AEA4', '#D0CCC0'][floor(R() * 3)], ST); }
  const pathGlow = buildPathGlow(G, glowStones); S.props.pathStones = glowStones;

  // ---------------------------------------------------------------- the grotto (kept), its lamps, hangings, drapes, niche
  const grotto = buildGrotto(G, ST); S.grotto = { mouth: { z: -3.0, x0: 0, x1: 6.6 }, archY, inner: grotto.inner, outer: grotto.outer };
  obBox('grottoWest', -1.55, -7.3, -0.05, -3.0, 3.4); obBox('grottoEastFront', 6.9, -5.0, 8.85, -3.0, 3.4); obBox('grottoEast', 7.0, -7.3, 8.85, -5.0, 3.4); obBox('grottoBack', -0.2, -7.35, 7.0, -7.0, 2.1);
  for (const [x, y, z] of [[0.7, 1.45, -6.85], [6.3, 1.55, -6.85]]) { vbx(0.3, 0.07, 0.24, '#C4BEB2', x, y - 0.035, z - 0.06, ST); vbx(0.16, 0.1, 0.14, '#B4AEA2', x, y - 0.11, z - 0.11, ST); }
  const lampW = buildLamp(G, 0.7, 1.45, -6.85), lampE = buildLamp(G, 6.3, 1.55, -6.85); S.props.lampW = lampW.group; S.props.lampE = lampE.group;
  S.props.hangings = P.buildHangings(G); S.props.drapeW = P.buildDrape(G, -1); S.props.drapeE = P.buildDrape(G, 1);
  S.props.niche = P.buildNiche(G, 0.55, 0.85, -6.97);
  { const haze = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 2.0), new THREE.MeshBasicMaterial({ map: TEX.glowTex(), color: '#C9D2F0', transparent: true, depthWrite: false, opacity: 0.07, fog: false })); haze.position.set(3.3, 0.85, -6.78); haze.name = 'holy65v2_caveHaze'; haze.userData.noCollide = true; G.add(haze); S.props.caveHaze = haze; }

  // ---------------------------------------------------------------- the cradle corner and the cave furniture (no bales)
  S.props.cradle = P.buildCradle(G); obBox('cradle', 2.78, -5.38, 3.9, -4.62, 0.72);
  S.props.marySeat = P.buildStool(G, 3.3, -5.85, 0.36); ob('marySeat', 3.3, -5.85, 0.2, 0.36, { low: true, seat: true });
  S.props.momBench = P.buildMomBench(G, 1.05, -4.1, 70); ob('momBench', 1.05, -4.1, 0.3, 0.27, { low: true, seat: true });
  S.props.giftBench = P.buildGiftBench(G, 4.35, -4.65); obBox('giftBench', 4.19, -5.2, 4.51, -4.1, 0.28, 0, { low: true });
  S.props.toolBench = P.buildToolBench(G, 1.0, -6.6); obBox('toolBench', 0.6, -6.76, 1.4, -6.44, 0.45, 0, { low: true });
  S.props.waterJar = P.buildJar(G, 0.28, -5.6); ob('waterJar', 0.28, -5.6, 0.15, 0.38, { low: true });
  S.props.mangerTrough = P.buildTrough(G, 5.6, -6.68); obBox('mangerTrough', 5.15, -6.85, 6.05, -6.5, 0.42, 0, { low: true });
  const halo = buildHalo(G, V(2.9, 0.46, -5.0)); S.props.halo = halo.sprite; const fill = buildFill(G); S.lights = { lampW: lampW.light, lampE: lampE.light, babyFill: fill.light };

  // ---------------------------------------------------------------- loose hay: drifts, the floor scatter, the fold's bedding
  { const clear = [...FOOT_MARKS.map((k) => [MARKS[k].x, MARKS[k].z, 0.25]), [3.0, -5.0, 0.4], [3.35, -5.0, 0.42], [3.7, -5.0, 0.38], [1.0, -6.6, 0.3], [4.35, -4.3, 0.2], [4.35, -4.95, 0.2]];
    S.props.hay = P.buildHay(G, { seed: 659, drifts: Object.values(DRIFTS), floors: [{ x0: 0.1, z0: -6.95, x1: 6.7, z1: -3.15, density: 200, cover: 0.42, clear }, { x0: -12.1, z0: -3.1, x1: -9.1, z1: -0.5, density: 130, cover: 0.45 }, { x0: -5.5, z0: 1.3, x1: -3.3, z1: 2.5, density: 110, cover: 0.45, clear: [[-4.4, 1.6, 0.2]] }] }); }
  obBox('hayS3', -5.1, 1.45, -3.7, 2.2, 0.35, 0, { low: true, hay: true }); ob('hayH1', 1.05, -6.3, 0.45, 0.55, { low: true, hay: true }); ob('hayH2', 6.0, -6.25, 0.55, 0.32, { low: true, hay: true });
  S.props.cowBed = group(G, 6.1, 0, -6.2); S.props.cowBed.name = 'holy65v2_cowBed'; S.props.cowBed.userData.grips = {}; // the hay the cow lies in (H2)

  // ---------------------------------------------------------------- the farm: house, sheepfold, well
  S.props.farmhouse = P.buildFarmhouse(G, -17.3, -2.1, 60); obBox('farmhouse', -19.9, -4.75, -14.7, 0.55, 3.3);
  S.props.sheepfold = P.buildFold(G);
  { const F = P.FOLD; for (const [n, x0, z0, x1, z1] of [['foldN', F.x0, F.z0, F.x1, F.z0], ['foldW', F.x0, F.z0, F.x0, F.z1], ['foldE', F.x1, F.z0, F.x1, F.z1], ['foldSW', F.x0, F.z1, F.gate[0], F.z1], ['foldSE', F.gate[1], F.z1, F.x1, F.z1]]) obBox(n, x0 - 0.12, z0 - 0.12, x1 + 0.12, z1 + 0.12, 0.5, 0, { low: true }); }
  obBox('hurdle', -11.85, -0.25, -11.05, -0.05, 0.48, 0, { low: true });
  S.props.well = P.buildWell(G, -7.9, -0.8); ob('well', -7.9, -0.8, 0.55, 0.72);
  S.props.tobiRock = P.buildTobiRock(G); ob('tobiRock', -0.25, -1.75, 0.27, 0.27, { low: true, seat: true });

  // ---------------------------------------------------------------- movable / hand-held props (the stage owns them). Arriving things start hidden.
  S.props.strawStar = P.buildStrawStar(G, -13.1, 0.6, 0.8);
  S.props.starFlower = P.buildTallFlower(G, -4.95, 1.2);
  S.props.bundle = P.buildBundle(G);
  { const slot = S.props.giftBench.userData.slots; for (const [key, fn, who] of [['giftGold', P.buildGiftGold, 'melchior'], ['giftFrank', P.buildGiftFrank, 'caspar'], ['giftMyrrh', P.buildGiftMyrrh, 'balthazar']]) { const g = fn(G); g.position.set(4.35 + slot[who][0], slot[who][1], -4.65 + slot[who][2]); S.props[key] = g; } }
  S.props.sheepskin = P.buildSheepskin(G, 1.35, P.driftHeight(DRIFTS.H1, 1.35, -5.95) * 0.82, -5.95);
  S.props.lantern = P.buildLantern(G, -16.2, 1.16, 1.4); S.props.pitaLantern = S.props.lantern; // Holy65v2Animals hangs it on Pita (ctx.props.pitaLantern)
  S.props.packSaddle = P.buildPackSaddle(G); S.props.packSaddle.userData.lanternSlot = [-0.215, -0.07, -0.14];
  for (let i = 0; i < 3; i++) { const l = P.buildCamelLantern(G, i); l.position.set(7.6 + i * 1.25, 1.2, 0.3 - i); S.props[`camelLantern${i}`] = l; }
  for (const k of ['bundle', 'giftGold', 'giftFrank', 'giftMyrrh', 'packSaddle', 'camelLantern0', 'camelLantern1', 'camelLantern2']) S.props[k].visible = false;

  // ---------------------------------------------------------------- trees (their trunks go into OBSTACLES), then ground cover
  const clear = [[-4.4, 1.6, 0.3], [-4.95, 1.2, 0.14], [-7.9, -0.8, 0.65], [-1.3, -2.4, 0.75], [-0.75, -2.05, 0.4], [-0.25, -1.75, 0.45], [7.6, 0.3, 0.9], [8.9, -0.7, 0.9], [10.1, -1.7, 0.9]];
  const free = (x, z, m = 0.1) => {
    if (inGrottoRock(x, z) || inTerrace(x, z) || inRoad(x, z)) return false;
    if (onBox(x, z, -12.3 - m, -3.3 - m, -8.9 + m, -0.3 + m) || onBox(x, z, -19.9, -4.75, -14.7, 0.55) || onBox(x, z, -5.2, 1.3, -3.6, 2.3)) return false; // fold, house, hay corner
    if (pathD(x, z) < 0.75) return false;
    for (const [ax, az, ar] of clear) if (hypot(x - ax, z - az) < ar) return false;
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    return true;
  };
  const cap = (x, z) => { const d = laneD(x, z); const c = d < 0.45 ? 0.14 : d < 1.5 ? 0.3 : 0.42; return onBox(x, z, -16, -0.6, -3, 4.6) ? min(c, 0.2) : c; }; // nothing tall between the lane and its lenses
  const ctx = { ground: ground65v2, ob, free, laneDist: laneD, pathDist: pathD, R, cap };
  S.trees = buildTrees(G, ctx);
  S.grass = buildGrass(G, ctx, 18000, [[-20, -7.5, 16, 7.2, 1], [-32, -30, 30, 20, 0.14]], (x, z) => (onBox(x, z, -20, -7.5, 16, 7.2) ? [0.55, 0.95] : [1.2, 2.3]));
  S.shrubs = buildShrubs(G, ctx, [[-13.6, -3.4], [-2.6, -4.8], [9.0, -4.2], [12.5, 3.8], [-7.0, 4.8], [10.6, -2.6], [11.5, -5.5], [-5.2, -3.6], [-2.6, 3.4], [1.4, 4.2], [6.2, 3.4], [-12.6, 4.4], [12.0, -3.8], [-18.0, 3.4]]);
  const flora = createFlora(ctx);
  flora.scatter('daisy', -15, 2.0, -3.2, 6.6, 380, 0.1, 0.3); flora.scatter('cornflower', -15, 2.6, -2.0, 6.8, 260, 0.12, 0.34); flora.scatter('anemone', -14, 2.0, -1.0, 6.2, 220, 0.1, 0.28);   // along the lane, south
  flora.scatter('lilac', -3, 2.2, 2.6, 6.6, 260, 0.1, 0.26); flora.scatter('clover', -3, 2.0, 2.6, 6.8, 220, 0.08, 0.22); flora.scatter('daisy', 4.0, 2.2, 12, 6.8, 320, 0.1, 0.3); flora.scatter('buttercup', 4.0, 2.4, 13, 6.8, 280, 0.12, 0.3); // south and south-east
  flora.scatter('anemone', 6, 1.9, 13, 4.6, 120, 0.1, 0.26); flora.scatter('clover', -16, -6.8, -1.7, -1.0, 420, 0.08, 0.24); flora.scatter('daisy', -16, -6.5, -2.0, -0.8, 320, 0.1, 0.3); flora.scatter('cornflower', -15, -7, -3, -3.6, 180, 0.14, 0.38); // north of the lane
  flora.scatter('lilac', 9.2, -6.8, 15, -2.8, 150, 0.1, 0.34); flora.scatter('daisy', 9.2, -7, 15, -2.8, 150, 0.1, 0.34); flora.scatter('poppy', -15, -7, -6, -4, 60, 0.18, 0.34); flora.scatter('poppy', 11, 1.6, 15, 4, 30, 0.18, 0.34);
  for (const [x0, x1] of [[0.02, 0.6], [6.95, 7.5]]) for (let i = 0; i < 40; i++) { const x = x0 + R() * (x1 - x0), z = -2.9 + R() * 0.5; if (pathD(x, z) > 0.4) flora.addFlower(i % 2 ? 'cyclamen' : 'anemone', x, z, 0.07 + R() * 0.12, ['#D46A8A', '#E88AB0', '#8A5BD0', '#F6F2F8'][floor(R() * 4)]); } // beds at the grotto foot
  for (let i = 0; i < 260; i++) { const x = -3 + R() * 12, z = -16 + R() * 8.4; flora.addFlower(['daisy', 'lilac', 'buttercup'][floor(R() * 3)], x, z, 0.1 + R() * 0.2, ['#F8F6F0', '#C9B8F0', '#F6D84A'][floor(R() * 3)], terrainH(x, z)); } // the hill behind the grotto
  S.flowers = flora.finish(G);
  const bloom = buildBloom(G); S.props.bloom = bloom;
  const mist = buildMist(G); S.props.mist = mist;
  const flies = buildFireflies(G); S.props.fireflies = flies; S.props.heroFirefly = flies.hero;

  // ---------------------------------------------------------------- the village, far trees (never in the star sector)
  const village = buildVillage(G); S.props.village = village;
  { const Rf = rnd(6502); const spots = []; const ok = (x, z) => { if (hypot(x, z) < 24) return false; const az = atan2(x, -z) * 180 / PI; if (az > -48 && az < 40) return false; /* the star and village sector */ return !village.houses.some(([a, b]) => hypot(x - a, z - b) < 4.5); };
    const place = (n, kind, vari, rMin, rMax) => { let k = 0, tries = 0; while (k < n && tries++ < n * 30) { const a = Rf() * PI * 2, r = rMin + Rf() * (rMax - rMin); const x = cos(a) * r, z = sin(a) * r; if (!ok(x, z)) continue; spots.push([x, z, 0.7 + Rf() * 0.7, kind, vari(Rf)]); k++; } };
    place(34, 'lime', () => 0, 24, 90); place(34, 'apple', (r) => floor(r() * 2), 24, 80); place(30, 'rowan', () => 0, 24, 90); place(20, 'birch', (r) => floor(r() * 2), 26, 90);
    S.farTrees = buildFarTrees(G, { ground: terrainH, R: Rf }, spots); }

  bake(ST, G, { lookX: -3, lookZ: -2, far: 30 });

  // ---------------------------------------------------------------- song time: everything that changes
  const white = col('#FFFFFF');
  S.update = (t) => {
    sky.update(t); setWind(t); lampW.update(t); lampE.update(t); halo.update(t); fill.update(t); pathGlow.update(t); bloom.update(t); village.update(t); mist.update(t); flies.update(t);
    S.props.starFlower.userData.setBloom(bloomK(0.48, t));
    const sk = sky.state; ridges.forEach((m, i) => { m.material.color.copy(white).lerp(sk.horizon, 0.25 + 0.14 * i).multiplyScalar(0.88 + 0.15 * sk.valley); });
  };
  S.update(0);
  return S;
}
