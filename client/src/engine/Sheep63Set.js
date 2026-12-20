// Episode 63 "Baa Baa Black Sheep" (Six Little Hats): the world of PLAN.md 2.5 "Set map". Opt-in (setting.sheep63). Copy patterns of Farm62Set.js / Manger61Set.js (never edited).
// Granny's shepherd's hut on iron wheels with its awning and stone-flag patio, the big oak ("the tree"), the hat rail (pegs on the north face), Teddy's log bench, the bunny's burrow in a root mound, the flower
// corridor and the meadow in colour bands, the mown footpath with stepping stones, the hawthorn hedge in blossom, white post-and-rail fences, dry-stone walls, the north-west hill, patchwork hills, far trees.
// Colour comes from SURFACES; the set adds NO lights (the direction supplies the PLAN-C presets; Sheep63Sky.js exports them; the lantern and the round window glow by emissive material only).
// Everything that changes is a pure function of song time (update(t)); update() never moves, shows or hides a prop GROUP the stage owns (it drives the sky, the leaves and grass, the window and lantern glow).
// Metres, y up, +x east, +z south (main camera side), heading 0 faces +z, 90 = +x. Budget: <= 700 draw calls (about 250 here), <= 3 M triangles in the heaviest shot (about 1.6 M here).
// Not built here (other builders own them): the six hats and the blanket (CHARACTERS), Teddy, Berry, Clover and all people. This file gives their marks and supports (peg positions, basket top, bench seat, burrow mouth).
import { tubeGeo } from './Sheep63Tex.js';
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, M, tm, VCM, VCM2, mesh, vmesh, ball, cyl, vcyl, vball, vtorus, vrod, group, bx, vbx, bake, paint, lump, glowSprite, onBox, segDist, barkTex } from './Sheep63Tex.js';
import { buildSky, sunAt, moonAt, skyAt, presetAt, windAt, PRESETS, HEMI_GROUND, HEMI_GROUND_NIGHT, SHAFT_COLOR, SHAFT_COLOR_NIGHT, MOTE_COLOR, FILL_COLOR, SHAFT_WINDOWS, shaftAt, dappleAt, fadeAt, starsAt, heroStarK, fireflyK, dreamGlowAt, SPARKLE_BURSTS, groundTintAt, GROUND_NIGHT, FLOWER_NIGHT, LEAF_NIGHT } from './Sheep63Sky.js';
import { CLEAR_PTS, CLEAR_R } from './Sheep63Clear.js';
import { createFlora, buildGrass, buildTrees, buildHedge, buildFarTrees } from './Sheep63Flora.js';

export { groundTintAt, sunAt, moonAt, skyAt, presetAt, windAt, PRESETS, HEMI_GROUND, HEMI_GROUND_NIGHT, SHAFT_COLOR, SHAFT_COLOR_NIGHT, MOTE_COLOR, FILL_COLOR, SHAFT_WINDOWS, shaftAt, dappleAt, fadeAt, starsAt, heroStarK, fireflyK, dreamGlowAt, SPARKLE_BURSTS };
const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, atan2, ceil } = Math;

// ------------------------------------------------------------------ the shared ground: y 0 on the play meadow (x -12..12, z -12..8), the 3 cm stone patio with its bevel, the burrow's root mound, the north-west hills.
// The stage, the animals' paw IK and every check use THIS one function.
export const PATIO = { x0: -7.0, x1: -1.6, z0: -7.2, z1: -4.6, top: 0.03, bevel: 0.12 }; // flush, bevelled: no step anywhere (MOVE-03)
export const MOUND = { x: 1.859, z: -7.121, r: 0.52, top: 0.11, Ru: 0.52, Rv: 0.46, H: 0.5 }; // WORLD: a flat 11 cm platform under the hollow dome (Clover's peek body sits at y 0.11), ramping down over 0.3 m in front (the porch) // root mound 0.8 x 0.6 x 0.38 (drawn a little rounder); the burrow mouth sits at e = 0.64 -> y 0.11
export const BURROW = { x: 1.75, z: -6.82, y: 0.11, h: -20, r: 0.11 }; // opening dia 0.22 facing heading -20; the bunny's out-mark BR (1.6, 0, -6.3)
const bdir = [sin(rad(BURROW.h)), cos(rad(BURROW.h))];
const mndE = (x, z) => { const dx = x - MOUND.x, dz = z - MOUND.z; return hypot((dx * bdir[0] + dz * bdir[1]) / MOUND.Ru, (dx * bdir[1] - dz * bdir[0]) / MOUND.Rv); };
const moundH = (x, z) => MOUND.top * (1 - smooth((mndE(x, z) - 1.0) / 0.5));
const patioH = (x, z) => { const dx = max(PATIO.x0 - x, 0, x - PATIO.x1), dz = max(PATIO.z0 - z, 0, z - PATIO.z1); const d = hypot(dx, dz); return d >= PATIO.bevel ? 0 : PATIO.top * (1 - d / PATIO.bevel); };
const hillH = (x, z) => { const n = smooth((-12.5 - z) / 14); if (n <= 0) return 0; return n * (3.2 + 1.6 * sin(x * 0.07 + 0.9) + 0.9 * sin(x * 0.19 + z * 0.05)); }; // the north-west hill rises beyond z -12.5 (flock y 0.9-1.6 at z -17..-21)
export const ground63 = (x, z) => hillH(x, z) + moundH(x, z) + patioH(x, z);
/** terrain mesh height: the shared ground without the patio (it is its own slab) plus far rolling hills (flat inside 34 m of (0, -4), so nothing the stage touches differs) */
const farH = (x, z) => { const r = hypot(x, z + 4); const s = smooth((r - 34) / 46); if (s <= 0) return 0; return s * (11 * (0.62 + 0.38 * sin(x * 0.021 + 1.3) * cos(z * 0.017 - 0.4)) + 3.2 * sin(x * 0.07 + z * 0.02) * sin(z * 0.06 - 0.5) + 2.0 * smooth((r - 110) / 60)); };
const terrainH = (x, z) => hillH(x, z) + moundH(x, z) + farH(x, z);

// ------------------------------------------------------------------ layout data
/** walked lanes (PLAN.md 2.7 and the SHOTS-INDEX rulings): flowers stay <= 0.22 m on them, no plant stands taller than 0.3 m within 1.5 m of one */
const LANES = [
  [[-0.6, -1.4], [-3.0, -2.6]], [[-3.0, -2.6], [-3.6, -3.7], [-3.95, -4.85], [-3.3, -5.5]], [[-3.25, -5.35], [-3.3, -3.9], [-2.4, -4.5], [-1.4, -4.28]],
  [[-1.4, -4.28], [-0.3, -4.4], [0.7, -2.15]], [[0.3, 2.6], [0.05, -1.25]], [[1.0, 2.6], [1.35, -1.25]],
  [[0.7, -1.85], [0.35, -5.95]], [[0.05, -1.55], [-0.1, -4.3], [-0.6, -5.0]], [[1.35, -1.55], [1.35, -5.45]],
  [[0.35, -5.95], [-0.2, -3.4], [-2.4, -3.7], [-3.25, -5.35]], [[-7.0, 2.8], [7.0, 2.8]], [[-7.0, 3.3], [7.0, 3.3]], [[1.35, -5.45], [3.0, -3.2], [3.0, 2.8]],
];
const laneD = (x, z) => { let b = 1e9; for (const l of LANES) b = min(b, segDist(x, z, l)); return b; };
const LAWN_BOX = [-12.5, -12.5, 12.5, 8.5]; // the mown play meadow (blades <= 0.17 m inside)
const inPlay = (x, z) => onBox(x, z, ...LAWN_BOX);

// ------------------------------------------------------------------ small geometry helpers
const mergeG = (list) => mergeGeometries(list.map((g) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.index ? g.toNonIndexed() : g; }));
const boxG = (w, h, d, x, y, z, c, { rx = 0, ry = 0, rz = 0 } = {}) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); paint(g, c); return g.toNonIndexed(); };
const polyShape = (pts, holes = []) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); for (const hole of holes) { const h = new THREE.Path(); hole.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); s.holes.push(h); } return s; };
/** a lathe (surface of revolution) with vertex colours: colorFn(c, i, j, n) where i = segment around, j = profile point; `uvScale` tiles the weave */
function lathe(profile, seg, colorFn, uvScale = [1, 1]) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg); const n = profile.length; const P = g.attributes.position; const a = new Float32Array(P.count * 3); const c = new THREE.Color(); const uv = g.attributes.uv;
  for (let i = 0; i <= seg; i++) for (let j = 0; j < n; j++) { const k = i * n + j; colorFn(c, i, j, n); a[k * 3] = c.r; a[k * 3 + 1] = c.g; a[k * 3 + 2] = c.b; uv.setXY(k, uv.getX(k) * uvScale[0], uv.getY(k) * uvScale[1]); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}

// ------------------------------------------------------------------ the set
export function buildSheep63() {
  const G = new THREE.Group(); G.name = 'sheep63'; const R = rnd(63); const ST = new THREE.Group(); // ST: static kit, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground63, terrainH, groundTerrain: terrainH, sunAt, moonAt, skyAt, presetAt, windAt, PRESETS, HEMI_GROUND, HEMI_GROUND_NIGHT, SHAFT_COLOR, SHAFT_COLOR_NIGHT, MOTE_COLOR, FILL_COLOR, SHAFT_WINDOWS, shaftAt, patio: PATIO, mound: MOUND, burrow: BURROW, lanes: LANES, fadeAt };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });
  // ground cover keeps off every built thing; the marks where animals lie, stand or hop keep a clear disc
  const CLEAR = [[1.6, -6.3, 0.5], [-2.4, -5.95, 0.6], [-2.1, -5.95, 0.6], [-2.95, -5.95, 0.5], [1.9, -7.1, 0.75], [0.45, -6.65, 0.5], [-2.45, -4.55, 0.3], [5.4, -6.2, 0.7], [8.7, -5.5, 1.1], [9.0, -4.9, 0.6]]; // CLIP63-3 sheep graze (s8 daisy, s13 stems); bunny BR, mat BM (old and new), cushion FC, burrow mound, Teddy, Berry at the rail
  // CLIP round 2: ground cover keeps OUT of every walking corridor (0.45 m half-width round the tracked positions of Teo, Ama, Nico, Berry, Clover and every mark); a thinning band to 0.8 m leaves clumps beside the lanes
  const KEEP = new Set(), BAND = new Set(); { const q = 0.1, rc = ceil(CLEAR_R / q), rb = ceil(0.8 / q); for (let i = 0; i < CLEAR_PTS.length; i += 2) { const cx = Math.round(CLEAR_PTS[i] / q), cz = Math.round(CLEAR_PTS[i + 1] / q); for (let dx = -rb; dx <= rb; dx++) for (let dz = -rb; dz <= rb; dz++) { const d = hypot(dx, dz) * q; const k = (cx + dx) + ',' + (cz + dz); if (d <= CLEAR_R) KEEP.add(k); else if (d <= 0.8) BAND.add(k); } } void rc; }
  const freeLane = (x, z) => { const k = Math.round(x / 0.1) + ',' + Math.round(z / 0.1); if (KEEP.has(k)) return false; if (BAND.has(k) && R() < 0.55) return false; return true; };
  const free = (x, z, m = 0.3) => {
    if (!freeLane(x, z)) return false;
    for (const [ax, az, ar] of CLEAR) if (hypot(x - ax, z - az) < ar) return false;
    if (onBox(x, z, PATIO.x0 - 0.2, PATIO.z0 - 0.2, PATIO.x1 + 0.2, PATIO.z1 + 0.2)) return false; // the stone patio
    if (abs(z - 3.0) < 0.55 && abs(x) < 30) return false; // the mown footpath with its stepping stones
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    return true;
  };
  const cap = (x, z) => { const d = laneD(x, z); return d < 0.45 ? 0.22 : d < 1.5 ? 0.3 : 0.45; }; // flowers at most 0.22 m on the lanes (PLAN.md 2.5), 0.45 m elsewhere
  const ctx = { ground: ground63, ob, obBox, free, laneDist: laneD, R, cap };

  // ---------------------------------------------------------------- textures and materials (one tile = 1 m)
  const T = { wood: TEX.woodTex(47, [200, 198, 192]), board: TEX.woodTex(49, [226, 224, 220]), ground: TEX.groundTex(), flag: TEX.flagTex(301), weave: TEX.weaveTex(91), weaveB: TEX.weaveTex(97), canvas: TEX.weaveTex(93), bark: barkTex() };
  T.bark.wrapS = T.bark.wrapT = THREE.RepeatWrapping; T.weaveB.repeat.set(5, 1.6);
  const mat = { wood: tm(T.wood, { vertexColors: true }), board: tm(T.board, { vertexColors: true }), flag: tm(T.flag, { vertexColors: true }), weave: tm(T.weave, { vertexColors: true }), basket: tm(T.weaveB, { color: '#DCD6C8', side: THREE.DoubleSide }), canvas: tm(T.canvas, { vertexColors: true, side: THREE.DoubleSide }), bark: tm(T.bark, { vertexColors: true }) };

  // ---------------------------------------------------------------- sky, sun, moon, stars, clouds, birds (Sheep63Sky.js); fireflies keep off the nest, Granny and the chair
  const skyObj = buildSky(G, R, { avoid: [[-2.95, -5.95, 1.3], [-3.9, -6.2, 1.1], [-2.4, -5.95, 1.0], [-3.25, -5.35, 0.8]] }); S.sky = skyObj;

  // ---------------------------------------------------------------- terrain: non-uniform grid, painted with vertex colours; fields roll into patchwork hills 40-110 m out
  const axis = (a, b, step) => { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };
  const merge = (...arrs) => [...new Set(arrs.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = merge(axis(-190, -60, 6), axis(-60, -24, 2), axis(-24, 28, 0.5), axis(1.2, 2.6, 0.1), axis(28, 60, 2), axis(60, 190, 6));
  const ZS = merge(axis(-190, -60, 6), axis(-60, -24, 2), axis(-24, 18, 0.5), axis(-7.9, -6.3, 0.1), axis(18, 60, 2), axis(60, 190, 6));
  const LAWN = ['#7CC46A', '#86CC72', '#72BC62'].map(col), DEEP = col('#4E9A52'), PATH = col('#B4D49C'), ROOT = col('#A4B898'), HILLC = col('#8CD276'), HAZE = col('#C4D8EA'), DARKF = col('#2C3238'), PORCH = col('#A9B69C');
  const FIELDS = ['#8FCB6A', '#A7D468', '#7FBF68', '#B9D870', '#6FB264', '#BFD79A', '#9AC878', '#B4D4A4', '#86C47E'].map(col); const HEDGE = col('#5E9A4C');
  const hash2 = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
  const fieldCol = (x, z, out) => { const u = x / 22 + 0.4 * sin(z / 37), v = z / 22 + 0.4 * sin(x / 41); const iu = floor(u), iv = floor(v); out.copy(FIELDS[floor(hash2(iu, iv) * FIELDS.length)]); const eu = min(u - iu, 1 - (u - iu)), ev = min(v - iv, 1 - (v - iv)); const e = min(eu, ev); if (e < 0.05) out.lerp(HEDGE, 1 - e / 0.05); return out; };
  const tmpF = col('#000'); const tc = col('#000');
  function terrCol(x, z, t) {
    const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(LAWN[0]).lerp(LAWN[1], n * 0.7).lerp(LAWN[2], smooth(0.5 + 0.5 * sin(x * 0.13 + z * 0.09)) * 0.45);
    const r = hypot(x, z + 4); if (r > 15) t.lerp(fieldCol(x, z, tmpF), smooth((r - 15) / 24));
    const hh = hillH(x, z); if (hh > 0) t.lerp(HILLC, 0.6 * smooth(hh));
    { const e = mndE(x, z); if (e < 1.02) t.lerp(DARKF, 0.92); else if (e < 1.45) t.lerp(PORCH, 0.65 * (1 - smooth((e - 1.02) / 0.43))); } // burrow: dark floor under the dome, a pale cool doorstep in front
    const oakD = hypot(x, z + 8); if (oakD < 4.0) t.lerp(DEEP, 0.45 * (1 - smooth((oakD - 1.0) / 3.0))); // the oak's cool shade under the crown
    if (oakD < 1.5) t.lerp(ROOT, 0.7 * (1 - smooth((oakD - 0.6) / 0.9))); // pale trodden root zone (grey-green, never brown)
    const fl = onBox(x, z, -0.6, -4.5, 1.8, -2.1); if (fl) t.lerp(DEEP, 0.18); // the flower corridor: a deeper green bed
    const pd = abs(z - 3.0); if (pd < 0.85 && abs(x) < 40) t.lerp(PATH, (1 - smooth((pd - 0.45) / 0.4)) * 0.9); // mown footpath 1.2 m wide
    const f = smooth((r - 60) / 150); if (f > 0) t.lerp(HAZE, f * 0.55); // aerial perspective
    return t;
  }
  const terr = (() => { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; pos[k * 3] = x; pos[k * 3 + 1] = terrainH(x, z); pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3; terrCol(x, z, tc); cl[k * 3] = tc.r; cl[k * 3 + 1] = tc.g; cl[k * 3 + 2] = tc.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  { const m = new THREE.Mesh(terr, tm(T.ground, { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'sheep63_terrain'; G.add(m); S.terrainTris = terr.index.count / 3; S.terrain = m; }
  // three hazy ridge rings behind the far hills (cool blue-green; tinted by the sky each frame)
  const ridges = []; for (let L = 0; L < 3; L++) { const Rr = 232 + L * 30, base = [38, 48, 60][L]; const N = 200, pos = [], colr = [], idx = []; const c0 = col(['#A6C8B0', '#A9C0D8', '#B4C8E4'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = base + 0.4 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -4, z, x, h, z); colr.push(c0.r * 0.92, c0.g * 0.92, c0.b * 0.92, c0.r, c0.g, c0.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `sheep63_ridge${L}`; G.add(m); ridges.push({ m, base: c0 }); }

  // ---------------------------------------------------------------- PA stone patio: a flush 3 cm slab with a 12 cm bevel (the ground function matches it: no step anywhere); cool grey flagstones
  { const b = PATIO.bevel, h = PATIO.top; const pts = (e, y) => [[PATIO.x0 - e, y, PATIO.z0 - e], [PATIO.x1 + e, y, PATIO.z0 - e], [PATIO.x1 + e, y, PATIO.z1 + e], [PATIO.x0 - e, y, PATIO.z1 + e]];
    const top = pts(0, h), bot = pts(b, 0); const P = [], U = []; const tri = (a, c, d) => { for (const v of [a, c, d]) { P.push(...v); U.push(v[0], v[2]); } };
    tri(top[0], top[3], top[2]); tri(top[0], top[2], top[1]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri(top[i], bot[i], bot[j]); tri(top[i], bot[j], top[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, tm(T.flag, { side: THREE.DoubleSide, color: '#E6EAF0' })); m.receiveShadow = true; m.castShadow = false; m.name = 'sheep63_patio'; G.add(m); S.props.patio = { group: m, ...PATIO }; }

  // ---------------------------------------------------------------- HUT shepherd's hut on iron wheels: world x -6.4..-2.4, z -9.5..-7.2, floor 0.6, curved roof top 3.1, faces south; duck-egg blue boards, cream trim, sage Dutch door at x -3.45 (closed, nobody enters),
  // round window (-5.2, 1.65) dia 0.45 (glows from 136.4)
  const winM = new THREE.MeshStandardMaterial({ color: '#A9C0CC', roughness: 0.15, metalness: 0, emissive: '#FFE9C2', emissiveIntensity: 0 });
  const lanM = new THREE.MeshStandardMaterial({ color: '#E8E2D0', roughness: 0.2, transparent: true, opacity: 0.92, emissive: '#FFE6B4', emissiveIntensity: 0 });
  { const hg = group(ST, -4.4, 0, -8.35); const BLUE = '#9CC8CC', CREAM = '#F4F1E8', SAGE = '#9DB89B', IRON = '#3E4248', ROOF = '#9FB0B4'; const th = 0.06, W2 = 1.10, X0 = 2.0, WALLTOP = 1.95, FL = 0.6;
    bx(2 * X0, 0.1, 2 * W2, mat.wood, 0, FL - 0.05, 0, hg, { c: '#C9D0CC', texel: 1 }); // floor slab
    const wallShape = (holes) => polyShape([[-X0, FL], [X0, FL], [X0, WALLTOP], [-X0, WALLTOP]], holes);
    const ext = (shape, z, d = th) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }); g.translate(0, 0, z); paint(g, BLUE); return mesh(g, mat.board, 0, 0, 0, hg); };
    const circle = (cx, cy, r, n = 24) => Array.from({ length: n }, (_, i) => [cx + r * cos(i / n * PI * 2), cy + r * sin(i / n * PI * 2)]);
    const DX = 0.95; ext(wallShape([[[DX - 0.35, FL + 0.03], [DX + 0.35, FL + 0.03], [DX + 0.35, 1.85], [DX - 0.35, 1.85]], circle(-0.8, 1.65, 0.225)]), W2 - th); // south wall (door and round window)
    ext(wallShape([]), -W2); // north wall
    for (const sx of [-1, 1]) { const arch = new THREE.Shape(); arch.moveTo(-W2, FL); arch.lineTo(W2, FL); arch.lineTo(W2, WALLTOP); arch.absarc(0, WALLTOP, W2, 0, PI, false); arch.closePath(); const g = new THREE.ExtrudeGeometry(arch, { depth: th, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(sx > 0 ? X0 - th : -X0, 0, 0); paint(g, BLUE); mesh(g, mat.board, 0, 0, 0, hg); } // end walls
    { const seg = 56; const rg = new THREE.CylinderGeometry(1.15, 1.15, 2 * X0 + 0.12, seg, 1, true, 0, PI); rg.rotateZ(PI / 2); const P = rg.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i); const a = atan2(y, z); const k = 1 + 0.012 * (sin(a * 28) > 0 ? 1 : -1) * 0.5; P.setY(i, y * k); P.setZ(i, z * k); } rg.computeVertexNormals(); rg.translate(0, WALLTOP, 0); paint(rg, ROOF); const rm = mesh(rg, VCM2, 0, 0, 0, hg); void rm; } // corrugated curved roof (ridges every 6.4 deg)
    for (const sz of [-1, 1]) { vbx(2 * X0 + 0.14, 0.06, 0.08, CREAM, 0, WALLTOP, sz * (W2 + 0.04), hg); vbx(2 * X0, 0.07, 0.07, CREAM, 0, FL + 0.035, sz * (W2 + 0.03), hg); } // eave and sill boards
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) vbx(0.08, WALLTOP - FL, 0.08, CREAM, sx * (X0 - 0.03), (WALLTOP + FL) / 2, sz * (W2 + 0.03), hg); // corner boards
    // the Dutch door: two sage leaves with a cream ledge, a dark latch, a cream frame; a small round window with a cream ring, cross bars and a glass disc that glows at night
    { const zf = W2 + 0.012; vbx(0.76, 1.30, 0.03, CREAM, DX, FL + 0.03 + 0.62, zf, hg); vbx(0.64, 0.58, 0.035, SAGE, DX, FL + 0.03 + 0.30, zf + 0.012, hg); vbx(0.64, 0.58, 0.035, SAGE, DX, FL + 0.03 + 0.93, zf + 0.012, hg); vbx(0.7, 0.04, 0.05, CREAM, DX, FL + 0.03 + 0.62, zf + 0.03, hg); vball(0.025, IRON, DX + 0.24, FL + 0.03 + 0.62, zf + 0.05, hg);
      const ring = vtorus(0.235, 0.022, CREAM, -0.8, 1.65, W2 + 0.02, hg, PI * 2, 24); void ring; const gl = new THREE.Mesh(new THREE.CircleGeometry(0.215, 24), winM); gl.position.set(-0.8, 1.65, W2 + 0.012); gl.name = 'sheep63_windowGlass'; hg.add(gl); S.props.windowGlass = gl;
      vbx(0.43, 0.02, 0.02, CREAM, -0.8, 1.65, W2 + 0.025, hg); vbx(0.02, 0.43, 0.02, CREAM, -0.8, 1.65, W2 + 0.025, hg); }
    // two steps at the door (a 0.3 m tread and the 0.6 m sill step), iron stove pipe with a cap, drawbar and jockey wheel
    vbx(0.84, 0.30, 0.30, CREAM, DX, 0.15, W2 + 0.15, hg); vbx(0.84, 0.60, 0.16, '#E6E2D4', DX, 0.30, W2 + 0.08, hg); vcyl(0.055, 0.055, 0.7, IRON, -1.3, 3.3, 0.2, hg, 10); vcyl(0.09, 0.07, 0.05, IRON, -1.3, 3.66, 0.2, hg, 10);
    { const pl = vrod([-X0 - 0.05, 0.42, 0], [-X0 - 1.0, 0.24, 0], 0.045, IRON, hg, 6); void pl; vcyl(0.11, 0.11, 0.05, IRON, -X0 - 1.0, 0.11, 0, hg, 12).rotation.x = PI / 2; vrod([-X0 - 1.0, 0.24, 0], [-X0 - 1.0, 0.11, 0], 0.02, IRON, hg, 5); }
    // iron wheels (r 0.5) on all four corners: ring, hub, eight spokes, axle
    const wheel = (lx, sz) => { const wg = group(hg, lx, 0.5, sz * (W2 + 0.06)); vtorus(0.5, 0.03, IRON, 0, 0, 0, wg, PI * 2, 32); vcyl(0.07, 0.07, 0.07, IRON, 0, 0, 0, wg, 10).rotation.x = PI / 2; for (let k = 0; k < 8; k++) { const a = k / 8 * PI; vbx(0.97, 0.025, 0.025, IRON, 0, 0, 0, wg).rotation.z = a; } };
    for (const lx of [-1.5, 1.8]) for (const sz of [-1, 1]) wheel(lx, sz);
    for (const lx of [-1.5, 1.8]) vbx(0.06, 0.06, 2 * (W2 + 0.06), IRON, lx, 0.5, 0, hg);
    obBox('hut', -6.5, -9.55, -2.3, -7.2, 3.1); obBox('hutWheelW', -6.45, -7.2, -5.55, -7.1, 1.0, 0, { low: true }); obBox('hutWheelE', -3.15, -7.2, -2.25, -7.1, 1.0, 0, { low: true }); obBox('hutSteps', -3.85, -7.2, -3.05, -6.92, 0.6, 0, { low: true }); obBox('hutDrawbar', -7.5, -8.45, -6.4, -8.25, 0.5, 0, { low: true });
    S.props.hut = { x: -4.4, z: -8.35, floor: FL, door: { x: -4.4 + DX, z: -7.25, h: 0 }, window: { x: -5.2, y: 1.65, z: -7.2, dia: 0.45 } }; }

  // ---------------------------------------------------------------- AW striped awning (cornflower and cream), x -6.8..-1.7, eave 2.5 at the hut to a front bar at 2.15 over z -4.9, scalloped hem; poles at (-6.6, -4.9) and (-1.9, -4.9)
  { const P = [], C = [], U = []; const NS = 14, x0 = -6.8, x1 = -1.7, w = (x1 - x0) / NS; const BL = col('#7C98D6'), CR = col('#F6F2E6'); const bz = -7.4, by = 2.52, fz = -4.9, fy = 2.15;
    const push = (v, c) => { P.push(...v); C.push(c.r, c.g, c.b); U.push(v[0], v[2]); };
    for (let i = 0; i < NS; i++) { const xa = x0 + i * w, xb = xa + w, c = i % 2 ? CR : BL; push([xa, by, bz], c); push([xb, by, bz], c); push([xb, fy, fz], c); push([xa, by, bz], c); push([xb, fy, fz], c); push([xa, fy, fz], c);
      const xm = (xa + xb) / 2; const arc = 7; for (let k = 0; k < arc; k++) { const a0 = k / arc * PI, a1 = (k + 1) / arc * PI; push([xm, fy, fz], c); push([xm + w / 2 * cos(a0), fy - 0.18 * sin(a0), fz], c); push([xm + w / 2 * cos(a1), fy - 0.18 * sin(a1), fz], c); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    const am = new THREE.Mesh(g, mat.canvas); am.castShadow = true; am.receiveShadow = true; am.name = 'sheep63_awning'; ST.add(am);
    vbx(x1 - x0, 0.04, 0.04, '#F4F1E8', (x0 + x1) / 2, fy, fz, ST); for (const px of [-6.6, -1.9]) { vcyl(0.035, 0.04, fy, '#F4F1E8', px, fy / 2 + 0.03, fz, ST, 10); ob(`awningPole${px}`, px, fz, 0.07, 2.2); }
    S.props.awning = { x0, x1, eaveY: 2.5, frontY: fy, frontZ: fz, hemY: fy - 0.18 }; }

  // ---------------------------------------------------------------- GC Granny's woven-seat chair (-3.9, 0.03, -6.2) heading 40: seat 0.44 (patchwork cushion on top), arms 0.62, back 0.95; ST side table (-4.45, -6.65) 0.4 x 0.4 x 0.5 with the lantern; YB yarn basket (-4.55, -5.8) dia 0.46 rim 0.32
  { const cg = group(ST, -3.9, 0.03, -6.2, rad(40)); const FR = '#CFD6C4'; const hw = 0.29;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) vbx(0.045, 0.15, 0.045, FR, sx * hw, 0.075, sz > 0 ? 0.13 : -hw, cg); /* v5seat: seat 17 cm lower (cushion top world 0.22: her knee stands 0.27 above the porch) so her soles stand on the porch */ // KNIT63: the front legs stand 12 cm under the seat (the seat's front edge is 0.28 m): Granny's shins hang in FRONT of them (left shin 5 cm in a leg)
    const BK = -0.345; bx(2 * hw + 0.06, 0.04, 2 * hw + 0.06 + 0.09 - 0.08, mat.weave, 0, 0.15, -0.045 - 0.04, cg, { c: '#E6EAE4', texel: 0.5 }); // woven seat (deeper behind: the back stands 0.345 m behind the seat centre, 1.5 cm clear of Granny's torso)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const pc = ['#B7C9B0', '#C8B8D6', '#F0E8D8', '#D9B8C0', '#A9C4CF', '#E4DCC8', '#B8C4D8', '#CFC8BC', '#C4D4B8'][i * 3 + j]; vbx(0.17, 0.04, 0.17, pc, (i - 1) * 0.165, 0.17, (j - 1) * 0.165 - 0.05, cg, { ry: ((i * 3 + j) % 3 - 1) * 0.02 }); } // patchwork cushion (top 0.44)
    for (const sx of [-1, 1]) { vbx(0.045, 0.5, 0.045, FR, sx * hw, 0.45, -hw - 0.1, cg); vbx(0.05, 0.03, 0.56, FR, sx * (hw + 0.03), 0.36, -0.07, cg); vbx(0.04, 0.17, 0.04, FR, sx * (hw + 0.03), 0.265, 0.10, cg); } // back posts, arms (top 0.62), arm supports
    vbx(2 * hw + 0.1, 0.05, 0.045, FR, 0, 0.69, -hw - 0.1, cg); bx(2 * hw - 0.04, 0.3, 0.025, mat.weave, 0, 0.52, -hw - 0.1, cg, { c: '#E6EAE4', texel: 0.5 }); vbx(2 * hw, 0.04, 0.04, FR, 0, 0.33, -hw - 0.1, cg); /* clip63b: back 10 cm further back (Granny's torso 7.5 cm in it) */
    ob('GC', -3.9, -6.2, 0.42, 0.7, { seat: true, seatY: 0.47, heading: 40 }); S.props.chair = { x: -3.9, z: -6.2, y: 0.03, h: 40, seatTop: 0.22, // CLIP63c: cushion top lowered 7.5 cm (world 0.395) so Granny's thighs (stage seatTop 0.44, unchanged) clear it by 1.5 cm; the GC mark is unchanged
      seatTopStage: 0.44, armTop: 0.36 + 0.03, backTop: 0.715 }; }
  { const tg = group(ST, -4.45, 0.03, -6.65); const FR = '#D9DDD0'; for (const sx of [-1, 1]) for (const sz of [-1, 1]) vbx(0.04, 0.46, 0.04, FR, sx * 0.16, 0.23, sz * 0.16, tg); vbx(0.4, 0.04, 0.4, FR, 0, 0.48, 0, tg); vbx(0.32, 0.02, 0.32, '#C4D2C0', 0, 0.28, 0, tg); obBox('sideTable', -4.65, -6.85, -4.25, -6.45, 0.5, 0.03, { low: true }); S.props.table = { x: -4.45, z: -6.65, y: 0.03, top: 0.5 + 0.03 }; }
  { const lg = group(G, -4.45, 0.53, -6.65); const frame = '#2F3438'; vcyl(0.065, 0.07, 0.02, frame, 0, 0.01, 0, lg, 10); for (const sx of [-1, 1]) for (const sz of [-1, 1]) vbx(0.012, 0.19, 0.012, frame, sx * 0.055, 0.115, sz * 0.055, lg);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.17, 0.1), lanM); glass.position.y = 0.115; glass.name = 'sheep63_lanternGlass'; lg.add(glass); vcyl(0.0, 0.075, 0.05, frame, 0, 0.235, 0, lg, 8); { const hd = vtorus(0.05, 0.006, frame, 0, 0.27, 0, lg, PI, 12); void hd; }
    const halo = glowSprite(lg, 0, 0.115, 0, 0.55, '#FFF0D6', 0, null); S.props.lantern = { group: lg, x: -4.45, y: 0.53, z: -6.65, glass, halo, reach: 2.0, intensityAt: (t) => 0.9 * up(t, 136.4, 2.5) }; S.lanternLight = new THREE.PointLight('#FFF1DC', 0, 2.0, 2); S.lanternLight.position.set(-4.45, 0.7, -6.65); S.lanternLight.name = 'sheep63_lanternLight'; /* not added to the scene: the stage may add it (by day the light count is 0) */ }
  { const bg = group(ST, -4.55, 0.03, -5.8); const prof = [[0.0, 0.0], [0.17, 0.0], [0.205, 0.1], [0.23, 0.32], [0.215, 0.325], [0.195, 0.1], [0.0, 0.025]]; const g = lathe(prof, 36, (c) => c.set('#ffffff'), [5, 1.6]); mesh(g, mat.basket, 0, 0, 0, bg);
    vtorus(0.222, 0.014, '#CFC8B8', 0, 0.322, 0, bg, PI * 2, 24).rotation.x = PI / 2; for (const [a, rr, c] of [[0.5, 0.15, '#3A3B42'], [2.3, 0.15, '#E8E4DA'], [4.1, 0.15, '#34363E']]) vball(0.06, c, cos(a) * rr, 0.27, sin(a) * rr, bg, null, 10, 7);
    ob('yarnBasket', -4.55, -5.8, 0.25, 0.32, { low: true }); S.props.basket = { x: -4.55, y: 0.03, z: -5.8, r: 0.23, rim: 0.32, top: 0.03 + 0.32 }; }

  // ---------------------------------------------------------------- FC floor cushion (corduroy, dia 0.70, h 0.16) at (-2.95, 0.03, -5.95), BM braided mat dia 0.85 (SHOTS-INDEX ruling 12: 0.3 m west, at (-2.4, -5.95); A's (-2.1) kept as BM_PLAN)
  { const g = lathe([[0, 0], [0.33, 0], [0.35, 0.03], [0.355, 0.1], [0.32, 0.15], [0.26, 0.16], [0, 0.16]], 54, (c, i) => c.set(floor(i / 1) % 2 ? '#9FB4CC' : '#92A9C4')); const m = mesh(g, VCM, -2.95, 0.03, -5.95); m.scale.y = 0.15; /* clip63b fix B: the lying Teo's torso / shin sank 8 cm into the 0.16 m cushion: a flatter floor cushion (0.064 m) */ G.add(m); m.name = 'sheep63_cushion';
    vtorus(0.27, 0.012, '#8DA3BE', -2.95, 0.03 + 0.022, -5.95, ST, PI * 2, 30).rotation.x = PI / 2; ob('FC', -2.95, -5.95, 0.36, 0.024, { low: true, sit: true }); S.props.cushion = { x: -2.95, y: 0.03, z: -5.95, r: 0.35, top: 0.03 + 0.024, group: m }; }
  { const mg = group(G, -2.4, 0.03, -5.95); mg.name = 'sheep63_mat'; const pal = [['#EDE6D6', '#E0D9C8'], ['#D9A5B0', '#CB97A3'], ['#A9C2A4', '#9CB698']]; const parts = [];
    const disc = new THREE.CircleGeometry(0.075, 20); disc.rotateX(-PI / 2); disc.translate(0, 0.02, 0); paint(disc, '#E0D9C8'); parts.push(disc.toNonIndexed());
    for (let k = 0; k < 7; k++) { const rr = 0.09 + k * 0.047; const g = new THREE.TorusGeometry(rr, 0.027, 6, 64); g.rotateX(PI / 2); g.scale(1, 0.4, 1); g.translate(0, 0.011, 0); const n = g.attributes.position.count; const a = new Float32Array(n * 3); const c = new THREE.Color(); const pr = pal[k % 3]; for (let i = 0; i < n; i++) { const tub = floor((i % 65) / 2); c.set(pr[tub % 2]); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g.toNonIndexed()); } // braided: seven rings of cream, rose, sage plaits
    const mm = new THREE.Mesh(mergeG(parts), VCM); mm.castShadow = false; mm.receiveShadow = true; mg.add(mm); S.props.mat = { group: mg, x: -2.4, y: 0.03, z: -5.95, r: 0.425, top: 0.03 + 0.022 }; }

  // ---------------------------------------------------------------- HR the HAT STAND (feedback 2, item 6, 18 Dec 2026: "no hat stand in the world would look like that": the white fence is gone).
  // A wooden toddler-height hat stand in the style of a hall hat rack: two turned oak posts (tapered, with a collar ring and a ball finial) on cross feet with braces and a low
  // stretcher (stable), a carved top beam at 0.62 m (a toddler-sized stand: Teo is 0.90 m, a higher beam crossed his face in the counting shot), and five black iron hooks hanging from the beam on the NORTH side at STAGGERED heights (pegs y 0.50 / 0.44 / 0.50 / 0.44 / 0.50:
  // B1 -2.0, B2 -1.72, Y1 -1.32, Y2 -1.04, Y3 -0.76); a hat hangs from its pom in the eye of its hook. Open under the beam, so the hats show through from the south camera.
  { const rg = group(ST, 0, 0, -4.04); const OAK = '#B98456', OAKD = '#8F5F3A', OAKL = '#D2A06E', IR = '#2E2E32';
    for (const px of [-2.25, -0.50]) { // a turned post: foot, taper, collar, neck, ball finial
      vbx(0.06, 0.04, 0.28, OAKD, px, 0.02, 0, rg); vbx(0.06, 0.03, 0.2, OAKD, px, 0.055, 0, rg); // the cross foot (short: clear of the child's shoes)
      for (const sz of [-1, 1]) vrod([px, 0.05, sz * 0.12], [px, 0.3, sz * 0.015], 0.012, OAK, rg, 6); // two braces foot -> post
      vcyl(0.026, 0.034, 0.52, OAK, px, 0.32, 0, rg, 14); vcyl(0.036, 0.036, 0.022, OAKD, px, 0.12, 0, rg, 14); vtorus(0.033, 0.009, OAKD, px, 0.52, 0, rg, PI * 2, 18).rotation.x = PI / 2; vcyl(0.02, 0.026, 0.1, OAK, px, 0.63, 0, rg, 12); vball(0.038, OAKL, px, 0.71, 0, rg, null, 14, 10); }
    vrod([-2.25, 0.13, 0.0], [-0.50, 0.13, 0.0], 0.014, OAK, rg, 8); // the low round stretcher
    vbx(2.0, 0.05, 0.05, OAKL, -1.375, 0.62, 0, rg); vbx(1.88, 0.03, 0.065, OAK, -1.375, 0.662, 0, rg); // the top beam and its cap strip
    for (let k = 0; k < 6; k++) vball(0.02, OAKD, -2.2 + k * 0.35, 0.695, 0, rg, [1, 0.8, 1], 8, 6); // a row of small turned knobs on the cap
    const PEGY = { R2: 0.50, B1: 0.44, B2: 0.50, Y1: 0.44, Y2: 0.50, Y3: 0.44 }; const PEGX = { R2: -2.05, B1: -1.78, B2: -1.51, Y1: -1.24, Y2: -0.97, Y3: -0.70 }; const pegs = {};
    for (const k of Object.keys(PEGX)) { const px = PEGX[k], py = PEGY[k]; vrod([px, 0.60, -0.025], [px, 0.60, -0.075], 0.006, IR, rg, 6); vrod([px, 0.60, -0.075], [px, py + 0.03, -0.075], 0.0055, IR, rg, 6); vtorus(0.013, 0.0045, IR, px, py + 0.014, -0.075, rg, PI * 2, 14); vball(0.011, IR, px, 0.60, -0.025, rg, null, 6, 5); pegs[k] = V(px, py, -4.115); }
    obBox('hatRail', -2.40, -4.09, -0.36, -3.99, 0.74, 0, { low: true }); S.props.hatRail = { x: -1.375, z: -4.04, barY: 0.62, pegY: 0.50, hangY: 0.43, pegs, northFaceZ: -4.065, hatDia: 0.2 }; }

  // ---------------------------------------------------------------- RB Teddy's log bench (0.6, 0, -6.6) 1.0 x 0.3, seat 0.28; BB the burrow mound (ground function) with its dark mouth; the roots and tufts round it
  { const lg = new THREE.CylinderGeometry(0.14, 0.14, 1.0, 20, 1); lg.rotateZ(PI / 2); { const uv = lg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.4, uv.getY(i) * 3); } lg.scale(1, 1, 1.07); paint(lg, '#948F84'); const lm = mesh(lg, mat.bark, 0.6, 0.14, -6.6, ST); lm.name = 'sheep63_log'; void lm;
    for (const sx of [-1, 1]) { const d = new THREE.CircleGeometry(0.135, 20); d.scale(1.07, 1, 1); d.rotateY(sx * PI / 2); d.translate(0.6 + sx * 0.501, 0.14, -6.6); paint(d, '#D2CCBE'); mesh(d, VCM2, 0, 0, 0, ST); }
    vbx(0.9, 0.04, 0.12, '#8A857A', 0.6, 0.02, -6.6, ST); obBox('logBench', 0.08, -6.76, 1.12, -6.44, 0.28, 0, { low: true, seat: true }); S.props.bench = { x: 0.6, z: -6.6, seat: 0.28, x0: 0.1, x1: 1.1, teddy: V(0.45, 0.31, -6.65) }; }
  { const mg = group(ST, 0, 0, 0); const mouth = group(mg, BURROW.x, BURROW.y, BURROW.z, rad(BURROW.h));
    // WORLD burrow (feedback 1): a hollow grass dome on a flat 11 cm platform (the platform is the shared ground: Clover's peek body sits at y 0.11 in the dark), an arched mouth 44 cm wide and 34 cm high cut into the front,
    // a rounded stone-and-moss lip round the arch, a dark inner lining, a pale doorstep that ramps down to the meadow in front (the porch), so the head and ears never meet the hill
    const { Ru, Rv, H: Hd } = MOUND, Wa = 0.21, Ha = 0.4; const cx = MOUND.x, cz = MOUND.z, by = MOUND.top; const AZ = 96, EL = 24; const Rn = rnd(6464);
    const lp = (az, el) => { const u = Ru * cos(el) * cos(az), v = Rv * cos(el) * sin(az), h = Hd * sin(el); const k = 1 + 0.008 * sin(az * 5 + el * 4 + 1.2) * cos(el); return [u * k, v * k, h * (1 + 0.01 * sin(az * 3 + 0.5))]; };
    const toW = (u, v, h) => [cx + u * bdir[0] + v * bdir[1], by + h, cz + u * bdir[1] - v * bdir[0]];
    const inArch = (u, v, h) => u > 0.05 && h < Ha && abs(v) < Wa * sqrt(max(0, 1 - (h / Ha) ** 2));
    const Po = [], Pi = [], Co = [], Ci = [], idx = []; for (let j = 0; j <= EL; j++) for (let i = 0; i < AZ; i++) { const az = i / AZ * PI * 2, el = j / EL * PI / 2; const [u, v, h] = lp(az, el); const w = toW(u, v, h); Po.push(...w); const wi = toW(u * 0.975, v * 0.975, h * 0.96); Pi.push(...wi);
      const c = col('#68AA5A').lerp(col('#7DBB68'), 0.5 + 0.5 * sin(az * 3 + el * 5)).lerp(col('#4A8C4E'), 0.55 * (1 - el / (PI / 2))); Co.push(c.r, c.g, c.b); const d = col('#1B1F24').lerp(col('#3A424A'), clamp(u / Ru * 0.5 + h / Hd * 0.2)); Ci.push(d.r, d.g, d.b); }
    for (let j = 0; j < EL; j++) for (let i = 0; i < AZ; i++) { const a = j * AZ + i, b = j * AZ + (i + 1) % AZ, c = (j + 1) * AZ + i, d2 = (j + 1) * AZ + (i + 1) % AZ; const mu_ = (az, el) => lp(az, el); const [u, v, h] = mu_((i + 0.5) / AZ * PI * 2, (j + 0.5) / EL * PI / 2); if (inArch(u, v, h)) continue; idx.push(a, b, c, b, d2, c); }
    const mk = (P, C, side, name) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, side ? vcMatBack : VCM); m.name = name; m.castShadow = !side; m.receiveShadow = true; G.add(m); return m; };
    const vcMatBack = VCM2.clone(); vcMatBack.side = THREE.BackSide; mk(Po, Co, false, 'sheep63_burrowDome'); mk(Pi, Ci, true, 'sheep63_burrowLining');
    { const pts = []; for (let k = 0; k <= 22; k++) { const s = PI * k / 22; const v = (Wa - 0.02) * cos(s), h = (Ha - 0.02) * sin(s); const e2 = 1 - (v / Rv) ** 2 - (h / Hd) ** 2; const u = Ru * sqrt(max(0.05, e2)); const nl = V(u / (Ru * Ru), v / (Rv * Rv), h / (Hd * Hd)).normalize().multiplyScalar(0.03); const w = toW(u + nl.x, v + nl.y, h + nl.z); pts.push(V(w[0], w[1], w[2])); }
      const lipC = (c, u, a) => c.set('#7F9472').lerp(col('#667F5E'), 0.5 + 0.5 * sin(a * 3 + u * 40)).lerp(col('#9CAA90'), 0.2 * (0.5 + 0.5 * sin(u * 25 + 1)));
      const lg = tubeGeo(pts, () => 0.065, lipC, 10); lg.deleteAttribute('uv'); lg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(lg.attributes.position.count * 2), 2)); mesh(lg, VCM, 0, 0, 0, ST);
      for (let k = 0; k < 9; k++) { const s = PI * (k + 0.5) / 9; const v = (Wa + 0.04) * cos(s), h = Ha * sin(s) + 0.03; const e2 = 1 - (v / Rv) ** 2 - (h / Hd) ** 2; const u = Ru * sqrt(max(0.05, e2)) * 0.99; const w = toW(u, v, h); vball(0.02 + 0.008 * Rn(), ['#9AA890', '#8A9C80', '#A8B49C'][k % 3], w[0], w[1], w[2], ST, [1.2, 0.8, 1], 7, 5); } } // the lip, with a few pebbles
    ob('burrowMound', MOUND.x, MOUND.z, 0.5, MOUND.top + MOUND.H * 0.6, { low: true }); S.props.burrow = { ...BURROW, group: mouth, dir: bdir, mound: MOUND, outMark: V(1.6, 0, -6.3), mouthWorld: V(BURROW.x, BURROW.y, BURROW.z), normal: V(bdir[0], 0.3, bdir[1]).normalize(), approach: [[1.70, -6.62], [1.64, -6.42], [1.6, -6.3]], arch: { w: 2 * Wa, h: Ha } }; }

  // ---------------------------------------------------------------- the big oak (Sheep63Flora: grown skeleton, leaf cards) and the named background trees (their trunks go into OBSTACLES first, so grass and flowers keep clear)
  S.trees = buildTrees(G, ctx); ob('oakRoots', 0, -8, 1.15, 0.3, { low: true });
  // the hawthorn hedge in blossom HB (-5.4, 2.15): 3.0 x 0.8 x 1.6 (depth thinned 0.2 m so the children's line z 2.8 never touches it)
  { const hd = buildHedge(G, { x: -5.4, z: 2.15, w: 3.0, d: 0.8, h: 1.6 }, R); for (const c of hd.cores) mesh(c, VCM, 0, 0, 0, ST); obBox('hedgeHB', -6.9, 1.75, -3.9, 2.55, 1.6); S.props.hedge = { x: -5.4, z: 2.15, w: 3.0, d: 0.8, h: 1.6 }; }

  // ---------------------------------------------------------------- fences (white post-and-rail, light behind the black sheep), the dry-stone walls, stepping stones
  const fenLanM = new THREE.MeshStandardMaterial({ color: '#EDE6D2', roughness: 0.2, emissive: '#FFE6B4', emissiveIntensity: 0 }); const fenHalos = [];
  // WORLD (feedback 1): the decorated fence: bunting in the film palette, a flower vine woven along the top rail, flowers pushed between the rails, wool tufts caught on the rails (white and charcoal), painted signs, lanterns that glow at dusk
  const FPAL = ['#7C98D6', '#F6D84A', '#E8707A', '#F6F2E6', '#9DB89B', '#B48AE0'], FLW = ['#F8F6F0', '#FFFFFF', '#4F7FE0', '#F6D84A', '#EE8FB8', '#B48AE0', '#F8E070'];
  const fenGlass = [], fenLamps = []; let flagN = 0;
  const signTex = (txt, sub) => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#F6F2E6'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#7C98D6'; x.lineWidth = 9; x.strokeRect(7, 7, 242, 114);
    x.fillStyle = '#3F4A66'; x.font = 'bold 46px "Trebuchet MS", Verdana, sans-serif'; x.textAlign = 'center'; x.fillText(txt, 128, 62); x.fillStyle = '#E8707A'; x.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif'; x.fillText(sub, 128, 104);
    x.fillStyle = '#FFFFFF'; x.strokeStyle = '#3A3B42'; x.lineWidth = 2.5; for (const [cx, cy] of [[34, 88], [46, 80], [58, 90], [46, 96]]) { x.beginPath(); x.arc(cx, cy, 10, 0, PI * 2); x.fill(); x.stroke(); } x.fillStyle = '#3A3B42'; x.beginPath(); x.arc(24, 90, 7, 0, PI * 2); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const SIGNS = { fenceW: [[5, 'BAA BAA', 'black sheep']], fenceE: [[4, 'WOOL', 'and hats']], fenceSE: [[2, 'MEADOW', 'hello!']], fenceSW: [[3, 'SIX HATS', 'one by one']] };
  const fenceDecor = (pts, name) => {
    const [nx, nz] = { fenceE: [-1, 0], fenceW: [1, 0], fenceSW: [0, -1], fenceSE: [0, -1] }[name]; const Rd = rnd(6300 + pts.length * 31 + floor(abs(pts[0][0]) * 7 + abs(pts[0][1]))); const ry = atan2(nx, nz);
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx2, bz] = pts[i + 1]; const gA = ground63(ax, az), gB = ground63(bx2, bz); const dx = bx2 - ax, dz = bz - az; const yaw = -atan2(dz, dx);
      const Q = (t, yy, off) => [ax + dx * t + nx * off, gA + (gB - gA) * t + yy, az + dz * t + nz * off];
      const B = (t, off = 0.05) => Q(t, 0.95 - 0.15 * 4 * t * (1 - t), off); // bunting rope: sags 15 cm between the post tops
      for (let k = 0; k < 6; k++) vrod(B(k / 6), B((k + 1) / 6), 0.0045, '#E8E2D0', ST, 4);
      for (let k = 0; k < 5; k++) { const t = (k + 0.5) / 5; const p = B(t, 0.052); const sh = new THREE.Shape(); sh.moveTo(-0.07, 0); sh.lineTo(0.07, 0); sh.lineTo(0, -0.16); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false }); paint(g, FPAL[flagN++ % FPAL.length]); const m = mesh(g, VCM, p[0], p[1] - 0.004, p[2], ST); m.rotation.y = yaw; m.rotation.z = (Rd() - 0.5) * 0.14; m.castShadow = false; }
      // woven flower vine on the top rail (a zig-zag of green rods with flowers and leaves) on about half the spans
      if (Rd() < 0.55) { const vp = []; for (let k = 0; k <= 8; k++) { const t = k / 8; vp.push(Q(t, 0.78 + 0.05 + 0.022 * sin(k * 1.9 + i), 0.04 + 0.022 * (k % 2 ? 1 : -1))); } for (let k = 0; k < 8; k++) vrod(vp[k], vp[k + 1], 0.011, '#5E9A4A', ST, 4);
        for (let k = 0; k <= 8; k++) { if (k % 2) continue; const [fx, fy, fz] = vp[k]; vball(0.024, FLW[floor(Rd() * FLW.length)], fx + nx * 0.02, fy + 0.012, fz + nz * 0.02, ST, null, 7, 5); vball(0.01, '#F2D45C', fx + nx * 0.043, fy + 0.012, fz + nz * 0.043, ST, null, 5, 4); vball(0.02, '#6EA854', fx, fy - 0.014, fz, ST, [1.7, 0.45, 1], 5, 4); } }
      // flowers pushed between the rails
      for (let k = 0; k < 4; k++) { const t = 0.1 + 0.8 * Rd(); const yy = Rd() < 0.5 ? 0.4 + 0.045 : 0.78 + 0.045; const [fx, fy, fz] = Q(t, yy, 0.05); vball(0.025, FLW[floor(Rd() * FLW.length)], fx, fy + 0.02, fz, ST, [1, 0.8, 1], 7, 5); vball(0.01, '#F2D45C', fx + nx * 0.02, fy + 0.02, fz + nz * 0.02, ST, null, 5, 4); vball(0.02, '#6EA854', fx - dx * 0.01, fy - 0.005, fz - dz * 0.01, ST, [1.6, 0.4, 1], 5, 4); }
      // wool tufts caught on the rails: white and now and then charcoal (Berry's)
      if (Rd() < 0.55) { const t = 0.15 + 0.7 * Rd(); const yy = Rd() < 0.5 ? 0.4 : 0.78; const cc = Rd() < 0.25 ? '#4A4C54' : '#F6F2EA'; for (let k = 0; k < 4; k++) { const [fx, fy, fz] = Q(t + (Rd() - 0.5) * 0.04, yy + 0.02 + (Rd() - 0.3) * 0.05, 0.045 + Rd() * 0.03); vball(0.022 + 0.02 * Rd(), cc, fx, fy, fz, ST, [1, 0.8, 1], 6, 4); }
        for (let k = 0; k < 3; k++) { const [fx, fy, fz] = Q(t, yy + 0.02, 0.06); vrod([fx, fy, fz], [fx + dx * (Rd() - 0.3) * 0.1 + nx * 0.03, fy - 0.07 - 0.05 * Rd(), fz + dz * (Rd() - 0.3) * 0.1 + nz * 0.03], 0.004, cc, ST, 3); } }
      // painted sign hung on the middle of the span
      for (const [si, txt, sub] of SIGNS[name] || []) if (si === i) { const [sx, sy, sz] = Q(0.5, 0.59, 0.03); vbx(0.6, 0.3, 0.02, '#E8E2D0', sx, sy, sz, ST, { ry }); const tex = signTex(txt, sub); if (tex) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.27), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })); pm.position.set(sx + nx * 0.0125, sy, sz + nz * 0.0125); pm.rotation.y = ry; pm.name = 'sheep63_fenceSign'; G.add(pm); } }
      // lantern on every third post (the post at the start of this span)
      if (i % 3 === 1) { const gy = gA; const horiz = nx !== 0; vbx(0.035, 0.16, 0.035, '#2F3438', ax, gy + 1.03, az, ST); vbx(horiz ? 0.22 : 0.03, 0.03, horiz ? 0.03 : 0.22, '#2F3438', ax + nx * 0.11, gy + 1.1, az + nz * 0.11, ST); const lx = ax + nx * 0.2, lz = az + nz * 0.2, cy = gy + 0.97;
        vbx(0.012, 0.03, 0.012, '#2F3438', lx, gy + 1.07, lz, ST); vbx(0.075, 0.012, 0.075, '#2F3438', lx, cy - 0.05, lz, ST); vcyl(0.0, 0.052, 0.045, '#2F3438', lx, cy + 0.065, lz, ST, 8); for (const sx of [-1, 1]) for (const sz of [-1, 1]) vbx(0.01, 0.1, 0.01, '#2F3438', lx + sx * 0.03, cy, lz + sz * 0.03, ST);
        const gg = new THREE.BoxGeometry(0.056, 0.088, 0.056); gg.translate(lx, cy, lz); fenGlass.push(gg); fenLamps.push([lx, cy, lz]); }
    }
  };
  const fence = (x0, z0, x1, z1, name) => { const L = hypot(x1 - x0, z1 - z0); const n = max(1, ceil(L / 1.4)); const pts = []; for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); const pc = '#F4F2EC';
    for (const [x, z] of pts) { const y = ground63(x, z); vbx(0.08, 0.95, 0.08, pc, x, y + 0.475, z, ST); }
    for (let i = 0; i < n; i++) { const [ax, az] = pts[i], [bx2, bz] = pts[i + 1]; const ay = ground63(ax, az), by = ground63(bx2, bz); const dx = bx2 - ax, dz = bz - az, lh = hypot(dx, dz); const len = hypot(lh, by - ay); for (const yy of [0.4, 0.78]) { const r = vbx(len, 0.07, 0.04, pc, (ax + bx2) / 2, (ay + by) / 2 + yy, (az + bz) / 2, ST); r.rotation.order = 'YZX'; r.rotation.set(0, -atan2(dz, dx), atan2(by - ay, lh)); } }
    obBox(name, min(x0, x1) - 0.06, min(z0, z1) - 0.06, max(x0, x1) + 0.06, max(z0, z1) + 0.06, 0.95, 0, { low: true }); fenceDecor(pts, name); };
  fence(12.5, -12.0, 12.5, 7.0, 'fenceE'); fence(-12.5, -12.0, -12.5, 7.0, 'fenceW'); fence(-12.5, 7.0, -3.0, 7.0, 'fenceSW'); fence(3.0, 7.0, 12.5, 7.0, 'fenceSE'); // east and west boundary fences, the south fence with a wide gap
  { const wall = (pts, name, sc = 1) => { for (let k = 1; k < pts.length; k++) { const [ax, az] = pts[k - 1], [bx2, bz] = pts[k]; const L = hypot(bx2 - ax, bz - az); const n = max(1, ceil(L / 1.1)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const x = ax + (bx2 - ax) * u, z = az + (bz - az) * u; const y = terrainH(x, z); const hh = (0.78 + 0.18 * R()) * sc; const b = bx(1.14, hh, 0.46 * sc, mat.flag, x, y + hh / 2 - 0.04, z, ST, { texel: 0.8, c: ['#E2E6EA', '#D2D8DE', '#EAEDF0'][i % 3], ry: -atan2(bz - az, bx2 - ax) + (R() - 0.5) * 0.06 }); b.name = `sheep63_wall_${name}`; }
      obBox(`${name}${k}`, min(ax, bx2) - 0.25, min(az, bz) - 0.25, max(ax, bx2) + 0.25, max(az, bz) + 0.25, 0.95, 0, { low: true }); } };
    wall([[-12.5, -13.4], [-4, -13.1], [4, -13.3], [12.5, -13.6]], 'wallN'); wall([[-30, -16.5], [-18, -17.8], [-12.5, -17.2], [-4, -19.4]], 'wallHill1'); wall([[6, -19], [14, -17.5], [24, -19.5], [34, -18]], 'wallHill2'); wall([[12.5, -13.6], [22, -12.5], [31, -14.2]], 'wallE'); wall([[-12.5, -13.4], [-22, -12.2], [-31, -13.8]], 'wallW'); }
  { const st = []; for (let x = -14; x <= 14; x += 0.58) { const z = 3.0 + (floor(x / 0.58) % 2 ? 0.14 : -0.14) + (R() - 0.5) * 0.06; st.push([x + (R() - 0.5) * 0.05, z, 0.26 + R() * 0.1, 0.2 + R() * 0.06, (R() - 0.5) * 0.5]); }
    for (const [x, z, w, d, ry] of st) vbx(w, 0.03, d, ['#B6BCC2', '#A8B0B8', '#C0C5CA'][floor(R() * 3)], x, 0.006, z, ST, { ry }); S.props.steppingStones = { count: st.length, z: 3.0 }; } // flush stones (top 0.02): no step

  const farSpots = []; // house footprints: far trees keep clear
  // ---------------------------------------------------------------- WORLD (feedback 1): a few small houses, very far on the distant hills (50-95 m out, behind the tree line): pastel walls, gabled roofs, chimneys, doors, warm lit windows at dusk; hazed by distance; nothing near any walked place
  const houseWinM = new THREE.MeshStandardMaterial({ color: '#8FA6B8', roughness: 0.3, metalness: 0, emissive: '#FFD58E', emissiveIntensity: 0 });
  { const HZ = col('#C4D8EA'); const WALLS = ['#F1EBDD', '#D6E4EC', '#DCE8D6', '#EFD9D9', '#F0E8C4', '#E4E0EE'], ROOFS = ['#6E7F9A', '#7C9A7A', '#B98A92', '#8A7AA0', '#7A8C94', '#9AA7B4'];
    const HS = [[-48, -52, 0.5, 6.4, 4.6], [-26, -74, -0.2, 5.6, 4.2], [18, -66, 0.3, 7.2, 4.8], [46, -46, -0.5, 5.8, 4.4], [66, -18, 0.9, 6.0, 4.4], [60, 22, -0.8, 5.4, 4.0], [-66, -12, 1.2, 6.6, 4.6], [-58, 30, 0.2, 5.6, 4.2], [30, 56, 2.6, 6.2, 4.4], [-18, 64, 3.4, 5.8, 4.2], [88, -62, 0.6, 7.0, 5.0], [-90, -46, -0.3, 6.4, 4.6]];
    HS.forEach(([hx, hz, yaw, w, d], hi) => { const Rh = rnd(7100 + hi); const hy = min(terrainH(hx - w / 2, hz - d / 2), terrainH(hx + w / 2, hz - d / 2), terrainH(hx - w / 2, hz + d / 2), terrainH(hx + w / 2, hz + d / 2)); const dist = hypot(hx, hz + 4); const hz2 = 0.12 + 0.5 * smooth((dist - 40) / 70); const parts = [], wins = []; const wc = col(WALLS[hi % WALLS.length]), rc = col(ROOFS[(hi * 5) % ROOFS.length]); const hh = 3.0 + 0.5 * Rh();
      const tint = (g, c) => { const k = col('#000').copy(c).lerp(HZ, hz2); paint(g, '#' + k.getHexString()); return g; };
      const put = (g, c) => { g.rotateY(yaw); g.translate(hx, hy, hz); parts.push(tint(g, c).toNonIndexed()); };
      const bodyG = new THREE.BoxGeometry(w, hh + 1.4, d); bodyG.translate(0, (hh - 1.4) / 2, 0); put(bodyG, wc); // walls (sunk 1.4 m so the hill never shows a gap)
      const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.45, 0); sh.lineTo(w / 2 + 0.45, 0); sh.lineTo(0, 1.9 + 0.3 * Rh()); sh.closePath(); const roofG = new THREE.ExtrudeGeometry(sh, { depth: d + 0.9, bevelEnabled: false }); roofG.translate(0, hh, -(d + 0.9) / 2); put(roofG, rc);
      const chG = new THREE.BoxGeometry(0.6, 1.5, 0.6); chG.translate(w * 0.28, hh + 1.4, 0.25 * d); put(chG, col('#B8B0A8')); const capG = new THREE.BoxGeometry(0.8, 0.14, 0.8); capG.translate(w * 0.28, hh + 2.2, 0.25 * d); put(capG, col('#8E8A86'));
      const doorG = new THREE.BoxGeometry(0.9, 1.9, 0.12); doorG.translate(-w * 0.12, 0.95, d / 2 + 0.02); put(doorG, col(ROOFS[(hi * 5 + 1) % ROOFS.length]));
      const win = (lx, ly, lz, ww, hhw, side) => { const g = new THREE.PlaneGeometry(ww, hhw); if (side) g.rotateY(PI / 2 * side); g.translate(lx, ly, lz); g.rotateY(yaw); g.translate(hx, hy, hz); wins.push(g.toNonIndexed()); const fr = new THREE.BoxGeometry(side ? 0.1 : ww + 0.25, hhw + 0.25, side ? ww + 0.25 : 0.1); fr.translate(lx - (side ? 0.07 * side : 0), ly, lz - (side ? 0 : 0.07)); put(fr, col('#F4F1E8')); };
      win(w * 0.22, 1.5, d / 2 + 0.07, 0.8, 0.9, 0); win(-w * 0.34, 1.5, d / 2 + 0.07, 0.8, 0.9, 0); win(w / 2 + 0.07, 1.5, 0, 0.8, 0.9, 1); win(-w / 2 - 0.07, 1.5, 0, 0.8, 0.9, -1);
      const m = new THREE.Mesh(mergeG(parts), VCM); m.name = `sheep63_house${hi}`; m.castShadow = false; m.receiveShadow = false; G.add(m); const wm = new THREE.Mesh(mergeG(wins), houseWinM); wm.name = `sheep63_houseWin${hi}`; G.add(wm); farSpots.push([hx, hz, 9]); });
    S.props.houses = { count: HS.length, minDist: 50 }; }
  // ---------------------------------------------------------------- WORLD: the oak's rope swing (east limb) and its hanging lantern (south limb); both glass pieces share the fence lantern glow
  { const tr = S.trees; const wg = (a) => [a.x, a.y, -8 + a.z]; const [sx, sy, sz] = wg(tr.swingAnchor); const px = 0.49, pz = 0.87; // swing: two ropes from the limb to a plank seat 0.52 m off the grass
    for (const sg of [-1, 1]) { const ax = sx + sg * 0.2 * px, az = sz + sg * 0.2 * pz; vrod([ax, sy - 0.04, az], [ax, 0.56, az], 0.011, '#E4DCC8', ST, 5); vball(0.022, '#E4DCC8', ax, sy - 0.05, az, ST, null, 6, 4); vball(0.02, '#E4DCC8', ax, 0.56, az, ST, null, 6, 4); }
    vbx(0.46, 0.035, 0.17, '#CBBFA4', sx, 0.52, sz, ST, { ry: -1.057 }); vbx(0.46, 0.012, 0.19, '#8DA3BE', sx, 0.538, sz, ST, { ry: -1.057 }); ob('swing', sx, sz, 0.4, 0.6, { low: true }); S.props.swing = { x: sx, z: sz, seatY: 0.52 };
    const [lx, ly, lz] = wg(tr.lanternAnchor); const cy = ly - 0.62; vrod([lx, ly - 0.03, lz], [lx, cy + 0.12, lz], 0.006, '#2F3438', ST, 4); vcyl(0.0, 0.09, 0.08, '#2F3438', lx, cy + 0.105, lz, ST, 8); vcyl(0.075, 0.085, 0.02, '#2F3438', lx, cy - 0.1, lz, ST, 8); for (const a of [0, 1, 2, 3]) vbx(0.014, 0.19, 0.014, '#2F3438', lx + cos(a * PI / 2 + 0.78) * 0.062, cy, lz + sin(a * PI / 2 + 0.78) * 0.062, ST);
    const gg = new THREE.BoxGeometry(0.1, 0.17, 0.1); gg.translate(lx, cy, lz); fenGlass.push(gg); fenLamps.push([lx, cy, lz]); S.props.oakLantern = { x: lx, y: cy, z: lz }; }
  { const fm = new THREE.Mesh(mergeG(fenGlass), fenLanM); fm.name = 'sheep63_fenceLanterns'; fm.castShadow = false; G.add(fm); S.props.fenceLanterns = { count: fenLamps.length };
    for (const [x, y, z] of fenLamps) fenHalos.push(glowSprite(G, x, y, z, 0.7, '#FFF0D6', 0, null)); }

  // ---------------------------------------------------------------- bake the static kit; then ground cover (needs OBSTACLES complete): grass, flowers, far trees
  bake(ST, G, { lookX: 0, lookZ: -5, far: 30 });
  S.grass = buildGrass(G, ctx, 16000, [[-12, -12.5, 12, 8.4, 1], [-34, -34, 34, 22, 0.14]], (x, z) => (inPlay(x, z) ? [0.7, 1.15] : [1.4, 2.6]));
  const flora = createFlora(ctx); const cornTall = (x, z) => (laneD(x, z) < 0.6 ? 0.22 : 0.45);
  flora.scatter('buttercup', -10, -1.0, -3.6, 2.4, 760, 0.12, 0.3); flora.scatter('daisy', -10, -3.4, -3.6, -1.0, 260, 0.1, 0.28); flora.scatter('clover', -10, -3.4, -3.6, 0.6, 200, 0.1, 0.24); // south-west buttercups
  flora.scatter('cornflower', -3.6, 0.0, 3.6, 2.4, 560, 0.14, 0.42); flora.scatter('lilac', -3.6, -1.0, 3.6, 0.6, 300, 0.12, 0.3); flora.scatter('clover', -3.6, -3.4, 3.6, 0.2, 220, 0.1, 0.24); flora.scatter('daisy', -3.6, -3.4, 3.6, 0.2, 160, 0.1, 0.24); // the cornflower middle band
  flora.scatter('daisy', 3.6, -3.4, 10, 2.4, 620, 0.1, 0.3); flora.scatter('clover', 3.6, -3.4, 10, 2.4, 420, 0.1, 0.26); flora.scatter('lilac', 3.6, 0.4, 10, 2.4, 160, 0.12, 0.3); // daisies and clover east
  flora.scatter('daisy', -0.4, -4.3, 1.6, -2.2, 220, 0.1, 0.22); flora.scatter('clover', -0.4, -4.3, 1.6, -2.2, 190, 0.1, 0.22); flora.scatter('buttercup', -0.4, -4.3, 1.6, -2.2, 110, 0.1, 0.22, ['#F8E070', '#F6E58C']); // FL flower corridor: low, pale (no strong primaries by the hats)
  flora.scatter('cornflower', 1.85, -4.3, 2.6, -2.2, 90, 0.35, 0.45, undefined, cornTall); // the taller cornflowers beside the corridor
  flora.scatter('poppy', 6.5, -3.4, 10, -1.6, 14, 0.2, 0.34); flora.scatter('poppy', -10, -3.4, -8, -1.4, 10, 0.2, 0.34); // a few poppies, all far
  flora.scatter('daisy', -9.5, -6.2, -7.4, -4.4, 60, 0.1, 0.3); flora.scatter('clover', 3.2, -6.4, 9.5, -4.4, 120, 0.1, 0.28); flora.scatter('daisy', 3.2, -6.4, 9.5, -4.4, 120, 0.1, 0.28); // under and beside the trees
  S.flowers = flora.finish(G);
  { const Rf = rnd(6363); const spots = []; const ok = (x, z) => hypot(x, z + 4) > 27 && z < 18 && !onBox(x, z, -16, -14.4, 16, 18) && !farSpots.some(([a, b, r]) => hypot(x - a, z - b) < r);
    const place = (n, kind, vari, rMin, rMax) => { let k = 0, tries = 0; while (k < n && tries++ < n * 30) { const a = Rf() * PI * 2, r = rMin + Rf() * (rMax - rMin); const x = cos(a) * r, z = -4 + sin(a) * r; if (!ok(x, z)) continue; spots.push([x, z, 0.8 + Rf() * 0.8, kind, vari(Rf)]); k++; } };
    place(50, 'lime', () => 0, 28, 110); place(50, 'birch', (r) => floor(r() * 2), 28, 100); place(56, 'apple', (r) => floor(r() * 2), 28, 90); place(40, 'rowan', () => 0, 28, 90); place(30, 'willow', () => 0, 28, 80);
    S.farTrees = buildFarTrees(G, { ground: terrainH, R: Rf }, spots); S.farTreeCount = spots.length; }

  // ---------------------------------------------------------------- marks (PLAN.md 2.6 and the SHOTS-INDEX rulings) and anchors; heading 0 faces +z, 90 = +x
  const mk = (x, z, h = 0, extra = {}) => ({ x, z, h, y: ground63(x, z), ...extra });
  S.marks = {
    // Teo
    T0: mk(-0.6, -1.4, -120), D1: mk(-3.0, -2.6, 0), TG: mk(-3.5, -5.72, 15) /* v3 granny: 0.4 m nearer her chair (arm reach 0.46 m) */, TG2: mk(-3.3, -5.5, 135), W1: mk(-3.6, -3.7, 0), W2: mk(-3.95, -4.85, 0), D2: mk(-3.3, -3.9, 0), BD: mk(-2.75, -4.35, 0), WRAIL: mk(-2.4, -4.5, 0),
    TC: mk(-1.4, -4.45, 0), TCX: mk(-1.40, -4.28, 0), TB: mk(-1.72, -4.28, 0), TY: mk(-1.20, -4.28, 0), TY2: mk(-0.92, -4.28, 0), WBRAVE: mk(-0.3, -4.4, 0),
    MP_T: mk(0.7, -2.15, 0), MP_A: mk(0.05, -1.25, 0), MP_N: mk(1.35, -1.25, 0), RG_A: mk(0.05, -1.55, 0), RG_T: mk(0.7, -1.85, 0), RG_N: mk(1.35, -1.55, 0),
    UT_T: mk(0.35, -5.95, 0), UT_A: mk(-0.6, -5.0, 20), UT_N: mk(1.35, -5.45, -15), TD: mk(0.70, -6.20, 0), NC: mk(2.00, -5.90, 0), SSTAR: mk(-0.2, -3.4, 0), WHOME: mk(-2.4, -3.7, 0), FC: mk(-2.95, -5.95, 10),
    // Berry
    B0: mk(0.1, -1.0, 0), BW: mk(-3.6, -4.95, 0), BW2: mk(-2.6, -4.85, 0), BM: mk(-2.4, -5.95, 180), BM_PLAN: mk(-2.1, -5.95, 180), BR2: mk(-2.45, -4.55, 0), BG: mk(-2.6, -3.2, 0), BV: mk(1.25, -1.15, -45), UT_B: mk(-0.15, -6.2, -120), BERRY_Y2: mk(-1.15, -5.3, 0),
    // the children (footpath z 3.0, 1.2 m wide; they enter from behind the hedge, west)
    PATH_A: mk(-7.0, 2.8, 90), PATH_N: mk(-7.0, 3.3, 90), A2: mk(0.3, 2.6, -30), N2: mk(1.0, 2.6, -150), EXIT_W: mk(-12.0, 3.0, 270),
    // places
    GC: mk(-3.9, -6.2, 40), ST_TABLE: mk(-4.45, -6.65, 0), YB: mk(-4.55, -5.8, 0), RB: mk(0.6, -6.6, 0), TEDDY: { x: 0.45, y: 0.31, z: -6.65, h: 0 }, BR: mk(1.6, -6.3, 0), BURROW: { x: BURROW.x, y: BURROW.y, z: BURROW.z, h: BURROW.h }, HR: mk(-1.4, -4.0, 0), OAK: mk(0, -8, 0), HUT: mk(-4.4, -8.35, 0), HEDGE: mk(-5.4, 2.15, 0),
    FLOCK: [[-9, -18], [-6, -17], [-11, -21], [-4, -19]].map(([x, z]) => ({ x, z, y: ground63(x, z), h: 90 })),
  };
  S.draw = { note: 'budget <= 700 draw calls, <= 3 M triangles in the heaviest shot' };

  // ---------------------------------------------------------------- song time: everything that changes
  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  const glowCol = col('#FFE9C2');
  const tintMats = [[S.terrain.material, GROUND_NIGHT, 0], [S.grass.mesh.material, GROUND_NIGHT, 0], [S.flowers.stems.material, GROUND_NIGHT, 0], ...S.flowers.materials.map((m) => [m, FLOWER_NIGHT, 1]), ...Object.values(S.trees.leaves).map((l) => [l.material, LEAF_NIGHT, 0])];
  const white = col('#FFFFFF'); const tcol = col('#000');
  S.update = (t) => {
    { const g = groundTintAt(t); for (const [m, c, f] of tintMats) m.color.copy(white).lerp(tcol.set(c), f ? g.flower : g.k); } // night: surfaces dim and cool (grass deep green-teal, flowers dim); the light stays near-white
    skyObj.update(t); const sk = skyObj.state; S.trees.update(t); S.grass.update(t); S.flowers.update(t);
    const mul = clamp(0.2 + lum(sk.horizon) * 0.78, 0.3, 0.97); ridges.forEach((r, i) => { r.m.material.color.setRGB(mul, mul, mul).lerp(sk.horizon, 0.1 + 0.12 * i); });
    // the lantern and the round window glow from 136.4 (warmth only on small objects); an additive halo around the lantern, no scene light
    const gk = up(t, 136.4, 2.5); winM.emissiveIntensity = 1.3 * gk; winM.emissive.copy(glowCol); lanM.emissiveIntensity = 1.6 * gk; S.props.lantern.halo.material.opacity = 0.5 * gk * (0.93 + 0.07 * sin(t * 5.3 + 1.1)); S.lanternLight.intensity = S.props.lantern.intensityAt(t);
    { const fk = up(t, 128, 8); fenLanM.emissiveIntensity = 1.7 * fk; for (const h of fenHalos) h.material.opacity = 0.42 * fk * (0.94 + 0.06 * sin(t * 4.1 + h.position.x)); houseWinM.emissiveIntensity = 1.5 * up(t, 124, 14); } // fence and oak lanterns, far windows: warm only on small things
  };
  S.update(0);
  return S;
}
