// Episode 65 "O Holy Night" (Star Hill): the world of PLAN.md 2.9 "Set map". Opt-in (setting.holy65). Copy patterns of Manger61Set.js / Sheep63Set.js (never edited).
// A hill shelf with the travellers' camp, a terrace and east road, a pale limestone grotto with the hay-bale crib, a flat-roofed hill village (NW) whose windows light at 279.0, a valley to the south,
// olive / cypress / palm / almond / pomegranate / fig trees, ep63 grass and flowers, white star-flowers that open on "born", a path that glows on the way down.
// Colour comes from SURFACES. No key / hemisphere / rim lights here (the direction uses Holy65Lights.lightAt); only the two star-lamps and the baby glow are small point lights.
// Everything that changes is a pure function of song time (update(t)); update() never moves, shows or hides a prop GROUP the stage owns.
// Metres, y up, +x east, +z south (main camera side), heading 0 faces +z, 90 = +x.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, M, tm, VCM, VCM2, mesh, vmesh, vball, vcyl, vrod, group, vbx, bx, bake, paint, lump, segDist, onBox, tubeGeo, strands, STRAW_M } from './Holy65Tex.js';
import { createFlora, buildGrass, buildTrees, buildShrubs, buildFarTrees, setWind, windAt } from './Holy65Flora.js';
import { buildSky, STAR, starDir } from './Holy65Sky.js';
import { lightAt, STATES, HQ, SHAFT_WINDOWS, SHAFT_COLOR, SPARKLE_CUES, windowK, bloomK, buildLamp, buildHalo, buildBabyFill, buildPathGlow } from './Holy65Lights.js';
import { CRIB, cribSurface, FLOWER_M, starHeadGeo, buildCrib, buildStepBale, buildGiftBench, buildMarySeat, buildCowBed, buildStaff, buildHangings, buildDrape, buildRug, buildSaddleSeat, buildTent, buildBundlesJar, buildTobiRock, buildStrawStar, buildStarFlower, buildBundle, buildGiftGold, buildGiftFrank, buildGiftMyrrh, buildCamelLantern, buildPackSaddle } from './Holy65Props.js';

export { lightAt, STATES, HQ, SHAFT_WINDOWS, SHAFT_COLOR, SPARKLE_CUES, STAR, starDir, windAt };
const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, atan2 } = Math;
const lerp = (a, b, k) => a + (b - a) * k;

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
/** walkers' and animals' ground (the shelf, the terrace and the grotto floor are exactly y 0) */
export const ground65 = (x, z) => (z <= 7 && z >= -7 && x >= -9 && x <= 15 ? 0 : terrainH(x, z));

// ------------------------------------------------------------------ layout data (PLAN.md 2.9 - 2.11)
export const PATH = [[-2.7, 0.85], [-1.8, 0.85], [0.3, 0.1], [1.4, -1.4]];
export const LANES = {
  camp: [[-3.9, 0.3], [-1.8, 0.85], [0.3, 0.1], [1.7, -2.0]],
  campKai: [[-3.9, 0.87], [-1.8, 1.42], [0.3, 0.67], [2.2, -1.6]],
  mira: [[-3.2, 0.3], [-1.8, 0.85], [0.3, 0.1], [1.05, -2.35]],
  pita: [[-5.9, 2.0], [-2.6, 1.5], [-1.9, -0.6], [-1.3, -2.4]],
  tobi: [[14.6, 0.6], [6.4, 0.5], [3.3, 0.2], [0.9, -0.6], [-0.25, -1.75]],
  melchior: [[14.6, -0.3], [8.0, -0.3], [5.6, -2.2], [5.0, -3.95]],
  caspar: [[14.6, -1.2], [8.0, -1.4], [6.1, -2.75], [4.95, -4.6]],
  balthazar: [[14.6, -2.1], [8.5, -2.1], [6.7, -2.6], [6.5, -3.3], [4.85, -5.25]],
  mamaIn: [[1.7, -2.0], [1.65, -4.2]], kaiIn: [[2.2, -1.6], [2.3, -3.95]], miraIn: [[1.05, -2.35], [2.0, -4.6]],
  miraOut: [[1.85, -5.25], [1.2, -3.6], [0.5, -2.4]], kaiOut: [[2.3, -3.95], [0.6, -1.05]], mamaOut: [[1.85, -4.35], [1.1, -2.9]],
};
/** lines the lens looks along: nothing taller than 0.35 m within 1.5 m (PLAN.md 2.9, lens corridor x 2.6..4.0) */
const CORRIDOR = [[3.3, -4.4], [3.3, 5.0]];
const laneD = (x, z) => { let d = segDist(x, z, CORRIDOR) - 0.7; for (const l of Object.values(LANES)) d = min(d, segDist(x, z, l)); return max(0, d); };
const pathD = (x, z) => segDist(x, z, PATH);
const inGrottoRock = (x, z) => onBox(x, z, -1.65, -7.45, 8.95, -2.95);
const inTerrace = (x, z) => onBox(x, z, -1.0, -3.0, 10.5, 1.8);
const inRoad = (x, z) => x > 6.6 && x < 20 && abs(z + 1.2) < 1.4;

// ------------------------------------------------------------------ marks (every one of PLAN.md 2.9 / 2.10 / CH3)
const mk = (x, z, h = 0, y = 0, extra = {}) => ({ x, y, z, h, ...extra });
export const MARKS = {
  MSe: mk(-4.2, -0.45, 10, 0, { seat: 'motherSeat' }), mamaStand: mk(-4.1, -0.05, 40), miraStart: mk(-3.35, 0.55, -25), miraA1: mk(-3.2, 0.3, 0), kaiStart: mk(-3.9, 0.35, -20), pipStart: mk(-3.1, 1.45, 0), pitaStart: mk(-5.9, 2.0, 70),
  kaiPick: mk(-3.6, 1.3, 5), mamaA2: mk(-1.5, 0.8, 90), miraA2: mk(-0.6, 0.5, 90), kaiA2: mk(-1.5, 1.4, 90), pipA1: mk(-3.0, 1.2, 0),
  TH_M: mk(1.7, -2.0, 20), TH_K: mk(2.2, -1.6, 30), TH_Mi: mk(1.05, -2.35, 30),
  TR: mk(-0.25, -1.75, 80, 0, { seat: 'tobiRock' }), BN: mk(-0.75, -2.05, 0), DW: mk(-1.3, -2.4, 70), pipA3: mk(-0.1, -1.15, 0),
  V3_Mi: mk(0.5, -2.4, -120), V3_K: mk(0.6, -1.05, -80), V3_M: mk(1.1, -2.9, -100), liftSpot: mk(-0.45, -2.6, -110),
  G_Me: mk(5.6, -2.2, -60), G_Ca: mk(6.1, -2.75, -60), G_Ba: mk(6.5, -3.3, -60), CA1: mk(7.6, 0.3, -95), CA2: mk(8.9, -0.7, -95), CA3: mk(10.1, -1.7, -95), roadIn: mk(14.6, 0.6, -90),
  SB: mk(2.3, -4.75, 75, 0.14, { seat: 'stepBale' }), W_M: mk(1.65, -4.2, 65), W_K: mk(2.3, -3.95, 20), W_Mi2: mk(1.85, -5.25, 75), MS: mk(3.3, -6.05, 0, 0, { seat: 'marySeat' }), J: mk(2.35, -5.95, 20),
  K_Ba: mk(4.85, -5.25, -80), K_Ca: mk(4.95, -4.6, -70), K_Me: mk(5.0, -3.95, -60), CB: mk(5.95, -6.55, -90, 0, { seat: 'cowBed' }),
  hugMama: mk(1.85, -4.35, 70), CH3_M: mk(1.2, -3.6, 55), CH3_K: mk(1.8, -4.15, 60), CH3_Mary: mk(3.3, -5.75, 0),
  BABY: mk(3.25, -4.9, -90, 0.62), BABY_HEAD: mk(2.95, -4.9, -90, 0.68), HALO: mk(2.9, -5.1, 0, 0.9), L1: mk(0.7, -6.85, 0, 1.45), L2: mk(6.3, -6.85, 0, 1.55),
};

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
    const m = new THREE.Mesh(g, rockM); m.castShadow = true; m.receiveShadow = true; m.name = name; G.add(m); return m; };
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
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.48, 0.56), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), wins.length); im.name = 'holy65_villageWindows'; im.frustumCulled = false;
  wins.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, col('#3C4468')); }); G.add(im);
  const order = Array.from({ length: wins.length }, (_, i) => i).sort((a, b) => ((a * 7) % wins.length) - ((b * 7) % wins.length));
  const off = col('#3C4468'), on = col('#FFF1D4'), tc = col('#000000'); let last = '';
  return { houses: spots, count: wins.length, windows: im, update(t) { const key = order.map((_, i) => windowK(i, wins.length, t).toFixed(2)).join(); if (key === last) return; last = key; order.forEach((w, i) => im.setColorAt(w, tc.copy(off).lerp(on, windowK(i, wins.length, t)))); im.instanceColor.needsUpdate = true; } };
}

// ------------------------------------------------------------------ white star-flowers: about 60 bloom-morph flowers, opening in a wave from the grotto to the camp
function buildBloom(G) {
  const R = rnd(657); const list = [];
  const add = (x, z, h) => { if (hypot(x + 3.6, z - 1.56) < 0.11) return; list.push({ x, z, h, ry: R() * 6.28, s: 0.8 + R() * 0.45, tilt: (R() - 0.5) * 0.5, k: clamp((1.3 - x) / 5.3) }); };
  for (let i = 0; i < 22; i++) add(-4.05 + R() * 1.0, 1.53 + R() * 0.45, 0.07 + R() * 0.1);       // SF1 patch
  for (let i = 0; i < 22; i++) add(-2.4 + (i + R()) * 0.109, 1.25 + R() * 0.3, 0.06 + R() * 0.1); // SF2 strip
  for (let i = 0; i < 11; i++) add(0.2 + R() * 1.0, -2.9 + R() * 0.3, 0.06 + R() * 0.1);          // SF3 grotto foot
  for (let i = 0; i < 8; i++) { const u = i / 7; const x = lerp(1.6, -2.3, u); const z = x > 0.3 ? lerp(0.1, -1.4, (x - 0.3) / 1.1) : x > -1.8 ? lerp(0.85, 0.1, (x + 1.8) / 2.1) : 0.85; add(x, z - 0.62, 0.06 + R() * 0.06); }
  const n = list.length; const head = new THREE.InstancedMesh(starHeadGeo(0.036), FLOWER_M, n); head.name = 'holy65_bloomHeads'; head.castShadow = false; head.receiveShadow = true;
  const sg = new THREE.CylinderGeometry(0.0035, 0.0045, 1, 4, 1); sg.translate(0, 0.5, 0); const stem = new THREE.InstancedMesh(sg, M('#6E9C58'), n); stem.name = 'holy65_bloomStems'; stem.castShadow = false;
  const q = new THREE.Object3D(); list.forEach((f, i) => { q.position.set(f.x, 0, f.z); q.rotation.set(0, f.ry, 0); q.scale.set(1, f.h, 1); q.updateMatrix(); stem.setMatrixAt(i, q.matrix); });
  let last = -1;
  const update = (t) => { const sig = t < 92.9 ? 0 : t > 95.8 ? 1 : t; if (sig === last) return; last = sig; list.forEach((f, i) => { const k = bloomK(f.k, t); const w = f.s * (0.3 + 0.7 * k); q.position.set(f.x, f.h, f.z); q.rotation.set(f.tilt, f.ry, f.tilt * 0.4); q.scale.set(w, f.s * (1 + 1.6 * (1 - k)), w); q.updateMatrix(); head.setMatrixAt(i, q.matrix); }); head.instanceMatrix.needsUpdate = true; };
  update(0); G.add(stem, head); return { list, head, stem, update };
}

// ------------------------------------------------------------------ the set
export function buildHoly65() {
  const G = new THREE.Group(); G.name = 'holy65'; const R = rnd(65); const ST = new THREE.Group(); // ST: static kit, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: MARKS, ground: ground65, terrainH, lanes: LANES, path: PATH, lightAt };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });

  const sky = buildSky(G, rnd(6501)); S.sky = sky;

  // ---------------------------------------------------------------- terrain, painted with vertex colours
  const axis = (a, b, step) => { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };
  const merge = (...arrs) => [...new Set(arrs.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = merge(axis(-200, -56, 6), axis(-56, -20, 2), axis(-20, 22, 0.5), axis(22, 56, 2), axis(56, 200, 6));
  const ZS = merge(axis(-200, -60, 6), axis(-60, -20, 2), axis(-20, 14, 0.5), [-7.0, -7.15], axis(14, 80, 2), axis(80, 200, 6));
  const GR = ['#94BE7C', '#A4C88A', '#84B272'].map(col), EARTH = col('#D2C9B6'), ROADC = col('#C9BFAC'), HAZE = col('#A9B4DA'), FIELDS = ['#8DB878', '#A9C884', '#7CAC74', '#BCCB8E', '#9ABE92'].map(col), HEDGE = col('#5F8A5C'), CAVE = col('#C6BEAA');
  const hash2 = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
  const tf = col('#000000'), tc = col('#000000');
  const terrCol = (x, z, t) => {
    const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(GR[0]).lerp(GR[1], n * 0.8).lerp(GR[2], smooth(0.5 + 0.5 * sin(x * 0.13 + z * 0.09)) * 0.5);
    const r = hypot(x, z); if (r > 18) { const u = x / 14 + 0.4 * sin(z / 23), v = z / 14 + 0.4 * sin(x / 29); const iu = floor(u), iv = floor(v); tf.copy(FIELDS[floor(hash2(iu, iv) * FIELDS.length)]); const e = min(u - iu, 1 - (u - iu), v - iv, 1 - (v - iv)); if (e < 0.05) tf.lerp(HEDGE, 1 - e / 0.05); t.lerp(tf, smooth((r - 18) / 14)); }
    { const dx = max(-1.0 - x, 0, x - 10.5), dz = max(-3.0 - z, 0, z - 1.8); const d = hypot(dx, dz); if (d < 0.7) t.lerp(EARTH, 1 - smooth(d / 0.7)); }
    { const d = abs(z + 1.2); if (x > 9 && x < 60 && d < 1.9) t.lerp(ROADC, (1 - smooth((d - 1.2) / 0.7)) * smooth((x - 9) / 1.5)); }
    { const d = pathD(x, z); if (d < 0.9) t.lerp(EARTH, 0.75 * (1 - smooth((d - 0.45) / 0.45))); }
    if (onBox(x, z, -0.3, -7.05, 7.05, -2.9)) t.copy(CAVE);
    const f = smooth((r - 60) / 150); if (f > 0) t.lerp(HAZE, f * 0.6);
    return t;
  };
  const terr = (() => { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; pos[k * 3] = x; pos[k * 3 + 1] = terrainH(x, z); pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3; terrCol(x, z, tc); cl[k * 3] = tc.r; cl[k * 3 + 1] = tc.g; cl[k * 3 + 2] = tc.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  { const m = new THREE.Mesh(terr, tm(TEX.groundTex(), { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'holy65_terrain'; G.add(m); S.terrain = m; }

  // hazy ridge rings (the far hills; they take the sky's colour, and the "new morn" glow over the valley)
  const ridges = []; for (let L = 0; L < 3; L++) { const Rr = 235 + L * 32, base = [20, 30, 40][L]; const N = 200, pos = [], colr = [], idx = []; const c0 = col(['#7FA296', '#8A9CC0', '#98A6D0'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; let h = base + 0.45 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); h *= 1 - 0.45 * max(0, -sin(a)) ** 6; const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -16, z, x, h, z); colr.push(c0.r * 0.9, c0.g * 0.9, c0.b * 0.9, c0.r, c0.g, c0.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `holy65_ridge${L}`; G.add(m); ridges.push(m); }

  // ---------------------------------------------------------------- terrace flagstones (flush, top 8 mm) and the path (top 10 mm) that glows
  const stone = (x, z, r, top, c, parent) => { const g = new THREE.CylinderGeometry(r, r * 1.04, 0.02, 7 + floor(R() * 3)); g.scale(1, 1, 0.75 + R() * 0.35); g.rotateY(R() * 6.3); paint(g, c); const m = mesh(g, VCM, x, top - 0.01, z, parent); m.castShadow = false; return m; };
  for (let x = -0.6; x <= 10.2; x += 0.66) for (let z = -2.75; z <= 1.6; z += 0.6) { const px = x + (R() - 0.5) * 0.2, pz = z + (R() - 0.5) * 0.2; if (pathD(px, pz) < 0.6 || R() < 0.12) continue; stone(px, pz, 0.21 + R() * 0.09, 0.008, ['#CFCBC2', '#C3C2BE', '#D8D3C6'][floor(R() * 3)], ST); }
  const glowStones = [];
  { const seg = []; let tot = 0; for (let i = 1; i < PATH.length; i++) { const L = hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]); seg.push(L); tot += L; }
    for (let s = 0.1; s < tot; s += 0.4) { let k = 0, a = s; while (k < seg.length - 1 && a > seg[k]) { a -= seg[k]; k++; } const u = a / seg[k]; const [ax, az] = PATH[k], [b0, b1] = PATH[k + 1]; const tx = (b0 - ax) / seg[k], tz = (b1 - az) / seg[k];
      for (const side of [-1, 1]) { const off = side * (0.21 + R() * 0.04) + (floor(s / 0.4) % 2 ? 0.05 : -0.05); const x = lerp(ax, b0, u) - tz * off, z = lerp(az, b1, u) + tx * off; const r = 0.17 + R() * 0.05; stone(x, z, r, 0.01, ['#E2DED2', '#D2D2D4', '#E8E2D4'][floor(R() * 3)], ST); glowStones.push({ x, z, r, s: s / tot }); } } }
  for (let x = 9.5; x < 22; x += 0.55) stone(x, -1.2 + (R() - 0.5) * 2.2, 0.08 + R() * 0.08, max(0.008, terrainH(x, -1.2) + 0.01), '#BDB6A6', ST);
  const pathGlow = buildPathGlow(G, glowStones); S.props.pathStones = glowStones;

  // ---------------------------------------------------------------- the grotto, its lamps, floor straw, hangings, drapes
  const grotto = buildGrotto(G, ST); S.grotto = { mouth: { z: -3.0, x0: 0, x1: 6.6 }, archY, inner: grotto.inner, outer: grotto.outer };
  obBox('grottoWest', -1.55, -7.3, -0.05, -3.0, 3.4); obBox('grottoEastFront', 6.9, -5.0, 8.85, -3.0, 3.4); obBox('grottoEast', 7.0, -7.3, 8.85, -5.0, 3.4); obBox('grottoBack', -0.2, -7.35, 7.0, -7.0, 2.1);
  for (const [x, y, z] of [[0.7, 1.45, -6.85], [6.3, 1.55, -6.85]]) { vbx(0.3, 0.07, 0.24, '#C4BEB2', x, y - 0.035, z - 0.06, ST); vbx(0.16, 0.1, 0.14, '#B4AEA2', x, y - 0.11, z - 0.11, ST); }
  const lampW = buildLamp(G, 0.7, 1.45, -6.85), lampE = buildLamp(G, 6.3, 1.55, -6.85); S.props.lampW = lampW.group; S.props.lampE = lampE.group;
  { const rr = rnd(658); const g = strands(1100, 659, () => { let x, z; do { x = -0.1 + rr() * 7.0; z = -6.95 + rr() * 4.0; } while (hypot(x - 3.3, z + 4.9) < 0.5 && rr() < 0.7); return [x, 0.0065, z, 0.1 + rr() * 0.16, PI / 2 + (rr() - 0.5) * 0.08, rr() * 6.28, (rr() - 0.5) * 0.08]; }, 0.0036); const m = mesh(g, STRAW_M, 0, 0, 0, G); m.castShadow = false; m.name = 'holy65_floorStraw'; }
  S.props.hangings = buildHangings(G); S.props.drapeW = buildDrape(G, -1); S.props.drapeE = buildDrape(G, 1);

  // ---------------------------------------------------------------- the crib and the interior furniture
  S.props.crib = buildCrib(G); obBox('crib', 2.65, -5.325, 3.95, -4.475, 0.70);
  S.props.stepBale = buildStepBale(G); obBox('stepBale', 2.1, -5.0, 2.5, -4.5, 0.14, 0, { low: true, step: true });
  S.props.giftBench = buildGiftBench(G); obBox('giftBench', 4.075, -5.35, 4.425, -4.15, 0.28, 0, { low: true });
  S.props.marySeat = buildMarySeat(G); obBox('marySeat', 2.9, -6.25, 3.7, -5.85, 0.43, 0, { low: true, seat: true });
  S.props.cowBed = buildCowBed(G); obBox('cowBed', 4.95, -7.0, 6.95, -6.1, 0.08, 0, { low: true, sit: true });
  S.props.staff = buildStaff(G); ob('staff', 1.75, -6.8, 0.1, 1.6);
  const halo = buildHalo(G); S.props.halo = halo.sprite; const fill = buildBabyFill(G); S.lights = { lampW: lampW.light, lampE: lampE.light, babyFill: fill.light };

  // ---------------------------------------------------------------- camp
  S.props.rug = buildRug(G);
  S.props.motherSeat = buildSaddleSeat(G); obBox('motherSeat', -4.5, -0.66, -3.9, -0.26, 0.44, 0, { low: true, seat: true });
  S.props.tent = buildTent(G); ob('tent', -6.4, -1.5, 1.45, 1.7);
  S.props.bundlesJar = buildBundlesJar(G); ob('jar', -5.6, 0.3, 0.16, 0.4, { low: true }); ob('bundles', -5.88, 0.34, 0.27, 0.3, { low: true });
  S.props.tobiRock = buildTobiRock(G); ob('tobiRock', -0.25, -1.75, 0.27, 0.27, { low: true, seat: true });

  // ---------------------------------------------------------------- movable / hand-held props (the stage owns them). Arriving things start hidden.
  S.props.strawStar = buildStrawStar(G, -3.35, 0.62, 0.55);
  S.props.starFlower = buildStarFlower(G);
  S.props.bundle = buildBundle(G);
  S.props.giftGold = buildGiftGold(G); S.props.giftFrank = buildGiftFrank(G); S.props.giftMyrrh = buildGiftMyrrh(G);
  S.props.packSaddle = buildPackSaddle(G);
  for (let i = 0; i < 3; i++) { const l = buildCamelLantern(G, i); l.position.set(7.6 + i * 1.25, 1.2, 0.3 - i); S.props[`camelLantern${i}`] = l; }
  for (const k of ['bundle', 'giftGold', 'giftFrank', 'giftMyrrh', 'packSaddle', 'camelLantern0', 'camelLantern1', 'camelLantern2']) S.props[k].visible = false;

  // ---------------------------------------------------------------- trees (their trunks go into OBSTACLES), then ground cover
  const clear = [[-6.4, -1.5, 1.6], [-5.75, 0.3, 0.55], [-4.2, -0.45, 0.45], [-3.6, 1.3, 0.3], [-3.6, 1.56, 0.12], [-1.3, -2.4, 0.75], [-0.75, -2.05, 0.4], [-0.25, -1.75, 0.45], [-5.9, 2.0, 0.6], [7.6, 0.3, 0.9], [8.9, -0.7, 0.9], [10.1, -1.7, 0.9]];
  const free = (x, z, m = 0.1) => {
    if (inGrottoRock(x, z) || inTerrace(x, z) || inRoad(x, z)) return false;
    if (onBox(x, z, -5.45 - m, -0.2 - m, -2.55 + m, 2.0 + m)) return false; // the rug
    if (pathD(x, z) < 0.5) return false;
    for (const [ax, az, ar] of clear) if (hypot(x - ax, z - az) < ar) return false;
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    return true;
  };
  const cap = (x, z) => { const d = laneD(x, z); return d < 0.45 ? 0.14 : d < 1.5 ? 0.3 : 0.42; };
  const ctx = { ground: (x, z) => (z <= 7 && z >= -7 ? 0 : terrainH(x, z)), ob, free, laneDist: laneD, pathDist: pathD, R, cap };
  S.trees = buildTrees(G, ctx);
  S.grass = buildGrass(G, ctx, 15000, [[-12, -7.5, 16, 7.2, 1], [-30, -30, 30, 20, 0.14]], (x, z) => (onBox(x, z, -12, -7.5, 16, 7.2) ? [0.55, 0.95] : [1.2, 2.3]));
  S.shrubs = buildShrubs(G, ctx, [[-8.0, -3.8], [-2.6, -4.8], [9.0, -4.2], [12.5, 3.8], [-7.0, 4.5], [-7.6, 1.6], [10.6, -2.6], [-9.5, -2.0], [11.5, -5.5], [-5.2, -3.6], [-2.6, 3.4], [1.4, 4.2], [6.2, 3.4], [-8.4, -0.6], [12.0, -3.8]]);
  const flora = createFlora(ctx);
  flora.scatter('daisy', -9, 2.0, -3.2, 6.6, 260, 0.1, 0.3); flora.scatter('cornflower', -9, 2.6, -2.0, 6.8, 190, 0.12, 0.34); flora.scatter('anemone', -7, 2.2, -1.0, 6.2, 150, 0.1, 0.28);   // south-west foreground
  flora.scatter('lilac', -3, 2.2, 2.6, 6.6, 260, 0.1, 0.26); flora.scatter('clover', -3, 2.0, 2.6, 6.8, 220, 0.08, 0.22); flora.scatter('daisy', 4.0, 2.2, 12, 6.8, 320, 0.1, 0.3); flora.scatter('buttercup', 4.0, 2.4, 13, 6.8, 280, 0.12, 0.3); // south and south-east
  flora.scatter('anemone', 6, 1.9, 13, 4.6, 120, 0.1, 0.26); flora.scatter('clover', -11, -6.8, -1.7, -2.9, 260, 0.08, 0.24); flora.scatter('daisy', -10, -6.5, -2.0, -2.6, 220, 0.1, 0.3); flora.scatter('cornflower', -9, -7, -3, -4.2, 120, 0.14, 0.38); // behind the camp
  flora.scatter('buttercup', -11, -3, -7.2, 1.4, 170, 0.14, 0.34); flora.scatter('lilac', 9.2, -6.8, 15, -2.8, 150, 0.1, 0.34); flora.scatter('daisy', 9.2, -7, 15, -2.8, 150, 0.1, 0.34); flora.scatter('poppy', -10, -7, -6, -4, 40, 0.18, 0.34); flora.scatter('poppy', 11, 1.6, 15, 4, 30, 0.18, 0.34);
  flora.scatter('buttercup', -3.2, 1.9, 1.0, 2.3, 60, 0.2, 0.3, ['#F6D84A', '#F8E070']); // low yellow broom along the path's south edge
  for (const [x0, x1] of [[0.02, 0.6], [6.95, 7.5]]) for (let i = 0; i < 40; i++) { const x = x0 + R() * (x1 - x0), z = -2.9 + R() * 0.5; if (pathD(x, z) > 0.4) flora.addFlower(i % 2 ? 'cyclamen' : 'anemone', x, z, 0.07 + R() * 0.12, ['#D46A8A', '#E88AB0', '#8A5BD0', '#F6F2F8'][floor(R() * 4)]); } // beds at the grotto foot
  flora.scatter('daisy', -0.8, -9.5, 8, -7.6, 1, 0.1, 0.2);
  for (let i = 0; i < 260; i++) { const x = -3 + R() * 12, z = -16 + R() * 8.4; flora.addFlower(['daisy', 'lilac', 'buttercup'][floor(R() * 3)], x, z, 0.1 + R() * 0.2, ['#F8F6F0', '#C9B8F0', '#F6D84A'][floor(R() * 3)], terrainH(x, z)); } // the hill behind the grotto
  S.flowers = flora.finish(G);
  const bloom = buildBloom(G); S.props.bloom = bloom;

  // ---------------------------------------------------------------- the village, far trees (never in the star sector)
  const village = buildVillage(G); S.props.village = village;
  { const Rf = rnd(6502); const spots = []; const ok = (x, z) => { if (hypot(x, z) < 24) return false; const az = atan2(x, -z) * 180 / PI; if (az > -48 && az < 40) return false; /* the star and village sector */ return !village.houses.some(([a, b]) => hypot(x - a, z - b) < 4.5); };
    const place = (n, kind, vari, rMin, rMax) => { let k = 0, tries = 0; while (k < n && tries++ < n * 30) { const a = Rf() * PI * 2, r = rMin + Rf() * (rMax - rMin); const x = cos(a) * r, z = sin(a) * r; if (!ok(x, z)) continue; spots.push([x, z, 0.7 + Rf() * 0.7, kind, vari(Rf)]); k++; } };
    place(34, 'lime', () => 0, 24, 90); place(34, 'apple', (r) => floor(r() * 2), 24, 80); place(30, 'rowan', () => 0, 24, 90); place(20, 'birch', (r) => floor(r() * 2), 26, 90);
    S.farTrees = buildFarTrees(G, { ground: terrainH, R: Rf }, spots); }

  bake(ST, G, { lookX: 0, lookZ: -3, far: 26 });

  // ---------------------------------------------------------------- song time: everything that changes
  const white = col('#FFFFFF');
  S.update = (t) => {
    sky.update(t); setWind(t); lampW.update(t); lampE.update(t); halo.update(t); fill.update(t); pathGlow.update(t); bloom.update(t); village.update(t);
    S.props.starFlower.userData.setBloom(bloomK(0.92, t));
    const sk = sky.state; ridges.forEach((m, i) => { m.material.color.copy(white).lerp(sk.horizon, 0.25 + 0.14 * i).multiplyScalar(0.88 + 0.12 * sk.dawn + 0.15 * sk.valley); });
  };
  S.update(0);
  return S;
}
