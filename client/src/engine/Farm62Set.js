// Episode 62 "Old MacDonald Had a Farm" (Gate to Gate) v2: the world of V2-CONTRACT.md. Opt-in (setting.farm62). Autumn, closed rustic compound, Granny's minibus on the forecourt, ice-cream stall, village.
// Coordinates: metres, y up, +x east, +z south (gate, forecourt, village), heading 0 faces +z, 90 = +x. Compound x -9.5..12.8, z -10.5..5.6; gate on z 5.6. Colour comes from SURFACES; the set adds NO lights.
// Everything that changes is a pure function of song time (update(t)); update() never moves, shows or hides a prop GROUP the stage owns (it turns gate letters, the duck door, the windpump, water, rings, wind, the bus doors/ramp/wheels, smoke, falling leaves).
// Budget: <= 700 draw calls, <= 3 M triangles in the heaviest shot. Modules: Farm62Flora (trees, grass, leaves), Farm62Props (yard props, cone, stall), Farm62Bus, Farm62Village, Farm62Water, Farm62Sky, Farm62Tex.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, M, tm, VCM, VCM2, mesh, vmesh, ball, cyl, vcyl, vball, vtorus, rod, vrod, group, bx, vbx, bake, paint, lump, glowSprite, strands, onBox, segDist } from './Farm62Tex.js';
import { buildSky, sunAt, skyAt, presetAt, windAt, PRESETS, HEMI_GROUND, SHAFT_COLOR, pumpRevs, pumpRate, GUST_WINDOW } from './Farm62Sky.js';
import { createFlora, buildGrass, buildPondPlants, buildTrees, buildFarTrees, buildFallingLeaves, buildLeafLitter } from './Farm62Flora.js';
import { buildYardProps, iceCreamStall, grassHeap, hayHeap, pumpkin } from './Farm62Props.js';
import { buildBus } from './Farm62Bus.js';
import { buildVillage } from './Farm62Village.js';
import { createWater } from './Farm62Water.js';

export { sunAt, skyAt, presetAt, windAt, PRESETS, HEMI_GROUND, SHAFT_COLOR };
const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp, atan2, ceil } = Math;

// ------------------------------------------------------------------ the shared ground: y 0 except the hill, the pond basin, the duck ramp and registered support boxes (stage, IK and every check use this one function)
export const HILL = { x: 3.1, z: -3.3, top: 1.1, flat: 1.1, foot: 3.4 };
export const POND = { cx: -4.6, cz: 1.3, rx: 1.9, rz: 1.25, y: -0.08, depth: 0.35 };
const DH = { x: -5.7, z: -0.3, h: 50, w: 1.0, d: 1.0 }; // duck house: door toward the water (heading 50 so the ramp passes the contract ramp mark (-5.05, 0.25))
const dhF = [sin(rad(DH.h)), cos(rad(DH.h))]; // facing (x, z)
export const RAMP = { x: DH.x + dhF[0] * DH.d / 2, z: DH.z + dhF[1] * DH.d / 2, fx: dhF[0], fz: dhF[1], len: 0.9, half: 0.27, y0: 0.05, drop: 0.254 }; // y(s) = y0 - drop * s; reaches the water (y -0.08) at s = 0.51
const hillH = (x, z) => { const d = hypot(x - HILL.x, z - HILL.z); if (d <= HILL.flat) return HILL.top; if (d >= HILL.foot) return 0; return HILL.top * 0.5 * (1 + cos(PI * (d - HILL.flat) / (HILL.foot - HILL.flat))); };
const pondE = (x, z) => hypot((x - POND.cx) / POND.rx, (z - POND.cz) / POND.rz);
const pondH = (x, z) => { const e = pondE(x, z); if (e >= 1) return 0; if (e <= 0.6) return -POND.depth; return -POND.depth * (1 - smooth((e - 0.6) / 0.4)); };
const rampH = (x, z) => { const dx = x - RAMP.x, dz = z - RAMP.z; const s = dx * RAMP.fx + dz * RAMP.fz; if (s < 0 || s > RAMP.len) return -1e9; const v = dx * RAMP.fz - dz * RAMP.fx; if (abs(v) > RAMP.half) return -1e9; return RAMP.y0 - RAMP.drop * s; };
/** support boxes {name, x0, z0, x1, z1, top}: every solid that is walked on registers here (bus floor, pig-hut floor); ground62 returns the box top inside it */
export const SUPPORTS = [];
const supportH = (x, z) => { let y = -1e9; for (const b of SUPPORTS) if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.top > y) y = b.top; return y; };
export const ground62 = (x, z) => max(hillH(x, z) + pondH(x, z), rampH(x, z), supportH(x, z));
/** terrain mesh height: the shared ground plus far rolling hills (flat inside 34 m of the farm, so nothing the stage touches differs) */
const farH = (x, z) => { const r = hypot(x - 6, z - 6); const s = smooth((r - 34) / 46); if (s <= 0) return 0; return s * (11 * (0.62 + 0.38 * sin(x * 0.021 + 1.3) * cos(z * 0.017 - 0.4)) + 3.2 * sin(x * 0.07 + z * 0.02) * sin(z * 0.06 - 0.5) + 2.0 * smooth((r - 110) / 60)); };
const terrainH = (x, z) => hillH(x, z) + pondH(x, z) + farH(x, z);
const inPond = (x, z) => pondE(x, z) < 0.86;


// ------------------------------------------------------------------ layout data
const LANE = [[0, 5.6], [0, 9.6]]; // gravel from the gate down to the street
const ROUTE = [[0, 5.0], [0, 3.4], [-1.9, 4.0], [-2.5, 4.1], [-1.9, 4.0], [0, 3.4], [-2.0, 1.9], [0, 3.4], [-0.9, 0.0], [0, 3.4], [2.4, 3.9], [0, 3.4], [3.4, 2.1]]; // gravel paths 1.2 m wide between the marks
// letter syllables E-I-E-I-O: start times of the 21 sung groups (music/words.json); the last group is the slowed one (195.36-198.88)
const LET_T = [[16.14, 16.52, 16.88, 17.3, 17.72], [22.52, 22.92, 23.24, 23.72, 24.06], [35.22, 35.74, 36.02, 36.5, 36.92], [41.68, 42.1, 42.44, 42.9, 43.28], [48.12, 48.52, 48.9, 49.3, 49.68], [60.92, 61.34, 61.66, 62.1, 62.52], [67.36, 67.66, 68.12, 68.48, 68.92], [73.72, 74.1, 74.5, 74.88, 75.3], [86.34, 86.94, 87.3, 87.68, 88.14], [99.4, 99.72, 100.12, 100.5, 100.88], [105.72, 106.16, 106.52, 106.92, 107.32], [118.36, 118.92, 119.26, 119.7, 119.96], [124.92, 125.28, 125.7, 126.1, 126.5], [131.12, 131.74, 132.12, 132.54, 132.92], [144.16, 144.52, 144.9, 145.32, 145.62], [150.56, 150.88, 151.24, 151.68, 152.04], [156.86, 157.34, 157.68, 158.1, 158.54], [169.8, 170.14, 170.5, 170.88, 171.22], [176.04, 176.52, 176.86, 177.34, 177.64], [182.12, 182.94, 183.32, 183.76, 184.14], [195.36, 195.9, 196.7, 197.5, 198.16]];
const LET_E = [[16.52, 16.88, 17.3, 17.72, 18.3], [22.92, 23.24, 23.72, 24.06, 24.9], [35.74, 36.02, 36.5, 36.92, 37.34], [42.1, 42.44, 42.9, 43.28, 43.94], [48.52, 48.9, 49.3, 49.68, 50.48], [61.34, 61.66, 62.1, 62.52, 62.96], [67.66, 68.12, 68.48, 68.92, 69.68], [74.1, 74.5, 74.88, 75.3, 75.92], [86.94, 87.3, 87.68, 88.14, 88.58], [99.72, 100.12, 100.5, 100.88, 101.56], [106.16, 106.52, 106.92, 107.32, 107.73], [118.92, 119.26, 119.7, 119.96, 120.62], [125.28, 125.7, 126.1, 126.5, 127.26], [131.74, 132.12, 132.54, 132.92, 133.32], [144.52, 144.9, 145.32, 145.62, 146.18], [150.88, 151.24, 151.68, 152.04, 152.7], [157.34, 157.68, 158.1, 158.54, 159.22], [170.14, 170.5, 170.88, 171.22, 171.96], [176.52, 176.86, 177.34, 177.64, 178.3], [182.94, 183.32, 183.76, 184.14, 184.88], [195.9, 196.7, 197.5, 198.16, 198.88]];
export const LETTER_TIMES = LET_T;
const LETTERS = [['E', '#D8343F'], ['I', '#F2C23A'], ['E', '#3A6FD0'], ['I', '#3FA85A'], ['O', '#8A55C8']]; // red, yellow, blue, green, purple
const bump = (t, s, dur) => { const u = (t - s) / dur; return u <= 0 || u >= 1 ? 0 : sin(PI * u) ** 0.8; };

// ------------------------------------------------------------------ small merged-geometry helper (animated parts stay ONE mesh each)
const boxG = (w, h, d, x, y, z, c, { rx = 0, ry = 0, rz = 0 } = {}) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); paint(g, c); return g.toNonIndexed(); };
const mergeG = (list) => mergeGeometries(list.map((g) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.index ? g.toNonIndexed() : g; }));

// ------------------------------------------------------------------ the set
export function buildFarm62() {
  const G = new THREE.Group(); G.name = 'farm62'; const R = rnd(62); const ST = new THREE.Group(); // ST: static kit, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground62, terrainH, groundTerrain: terrainH, inPond, pond: POND, ramp: RAMP, hill: HILL, sunAt, skyAt, presetAt, windAt, PRESETS, HEMI_GROUND, SHAFT_COLOR, letterTimes: LET_T };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });
  const pathDist = (x, z) => segDist(x, z, ROUTE);
  const laneD = (x, z) => segDist(x, z, LANE);
  const laneDist = (x, z) => min(pathDist(x, z) - 0.0, laneD(x, z) - 0.4); // distance to gravel (the lane is 2.0 wide, the paths 1.2)
  // round 3: ground cover keeps a 0.8 m disc clear round every spot an animal (or a dog) stands or walks (cells of 0.6 m sampled from the baked stage)
  // ground cover keeps a 0.8 m disc clear round every spot an animal (or a dog) stands or walks: regenerate with projects/ep62-old-macdonald-farm/clear-cells62.mjs after a layout change
  const ANIMAL_CLEAR = [[-6.6,4.8],[-6,5.4],[0,0],[2.4,-1.8],[3,-1.2],[3,-2.4],[10.8,2.4],[6,1.2],[1.2,7.2],[3,4.8],[1.8,6.6],[1.2,7.8],[0.6,7.8],[0.6,7.2],[1.2,6.6],[0.6,6.6],[1.2,6],[0.6,6],[0,6.6],[0,5.4],[0,6],[0,4.8],[-0.6,4.8],[0.6,5.4],[-0.6,5.4],[-1.2,5.4],[-1.2,4.8],[-1.8,4.8],[-1.8,4.2],[-6,4.8],[-6,4.2],[-5.4,5.4],[-5.4,4.2],[-5.4,4.8],[-4.8,4.8],[-4.8,4.2],[-4.2,4.8],[-0.6,4.2],[-4.2,4.2],[-3.6,4.8],[0,4.2],[-1.2,4.2],[-1.8,3.6],[-1.2,3.6],[-1.8,3],[-4.2,3.6],[-1.8,2.4],[-4.8,3.6],[-1.8,1.8],[-3.6,4.2],[-0.6,3.6],[-1.8,1.2],[-0.6,3],[-2.4,3],[-1.2,3],[-0.6,2.4],[-2.4,2.4],[-4.8,0.6],[-4.8,1.2],[-1.2,1.2],[-1.2,0.6],[-4.2,1.2],[-1.2,1.8],[-0.6,0.6],[-4.2,1.8],[-1.8,0.6],[-1.2,2.4],[-5.4,3.6],[-1.8,-3],[-0.6,-3],[-0.6,1.2],[-1.2,-3],[-2.4,0.6],[-1.8,-2.4],[0,0.6],[-1.2,-2.4],[-1.2,-1.8],[-0.6,-2.4],[-4.2,2.4],[-4.8,2.4],[-0.6,-1.8],[0,-1.2],[0.6,0.6],[-4.8,1.8],[-1.2,-1.2],[-0.6,-0.6],[0,-0.6],[0.6,-0.6],[-5.4,1.8],[-0.6,-1.2],[-1.8,-1.2],[-6,1.8],[-6,1.2],[1.2,0.6],[-0.6,1.8],[0.6,0],[0,1.8],[-5.4,1.2],[1.8,1.2],[1.2,0],[2.4,-2.4],[3,-1.8],[-1.8,-1.8],[3.6,-1.2],[2.4,-3],[2.4,-0.6],[0,-2.4],[1.8,-0.6],[1.2,1.2],[3,-0.6],[2.4,-1.2],[3.6,-0.6],[-4.2,0.6],[1.2,1.8],[-3.6,0.6],[3.6,-2.4],[1.8,1.8],[4.2,-1.2],[3.6,-1.8],[4.2,-0.6],[4.2,-1.8],[1.8,0.6],[1.8,2.4],[4.8,-1.2],[1.8,3],[3,0],[2.4,1.8],[2.4,3],[2.4,2.4],[-3.6,1.2],[2.4,0],[0.6,1.8],[2.4,1.2],[3,0.6],[3,1.2],[3,1.8],[-3.6,1.8],[10.8,1.8],[10.2,1.8],[6,1.8],[3,-3],[6.6,1.8],[9.6,2.4],[9,2.4],[8.4,2.4],[7.2,1.8],[7.8,2.4],[7.2,2.4],[6,2.4],[5.4,1.8],[3.6,-3],[4.8,1.8],[4.8,0.6],[6,0.6],[6.6,0.6],[7.2,0.6],[8.4,0.6],[9,0.6],[9.6,0.6],[10.2,1.2],[7.8,1.8],[8.4,1.8],[9,1.8],[9.6,1.2],[6.6,2.4],[9,1.2],[8.4,1.2],[7.8,0.6],[2.4,3.6],[6.6,1.2],[1.8,3.6],[4.8,1.2],[1.8,4.2],[4.2,1.8],[5.4,0.6],[4.8,0],[1.8,4.8],[0.6,2.4],[0.6,3],[3,4.2],[0,-1.8],[2.4,4.2],[4.2,2.4],[1.2,2.4],[4.8,2.4],[5.4,2.4],[1.2,3.6],[5.4,1.2],[-5.4,0.6],[0.6,3.6],[0.6,4.2],[7.2,1.2],[1.2,4.2],[4.2,-2.4],[1.2,4.8],[0.6,4.8],[-0.6,6],[-1.2,6],[-3.6,3.6],[-0.6,6.6],[1.8,7.8],[1.8,7.2]];
  const free = (x, z, m = 0.5) => { // flowers, grass and trees keep off every built thing, path, pond and puddle
    for (const [ax, az] of ANIMAL_CLEAR) if (hypot(x - ax, z - az) < 0.8) return false;
    if (hypot(x, z - 2.5) < 3.0 + m) return false; // the yard
    if (pondE(x, z) < 1.12 + m / 2.0) return false; // the pond and its mud bank
    if (onBox(x, z, -2.9 - m, -3.6 - m, 0.5 + m, -0.45 + m)) return false; // the pig pen
    if (hypot(x - 0.55, z + 0.05) < 0.6 + m) return false; // Teo's puddle
    if (onBox(x, z, -5.1 - m, -10.4 - m, -0.9 + m, -6.0 + m)) return false; // the barn
    if (onBox(x, z, 5.8 - m, 3.0 - m, 11.9 + m, 5.5 + m)) return false; // the farmhouse
    if (onBox(x, z, 2.4 - m, 3.4 - m, 5.2 + m, 5.5 + m)) return false; // the garden
    if (onBox(x, z, -3.2 - m, 5.6 - m, 4.2 + m, 11.4)) return false; // forecourt, bus, stall and street
    if (onBox(x, z, -17, 9.4, 25, 11.4)) return false; // the village street
    if (onBox(x, z, -9.0, -3.7, -6.9, -0.8)) return false; // pumpkin and corn patch
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    return true;
  };
  const freeF = (x, z, m = 0.5) => { if (onBox(x, z, 2.4, 3.4, 5.2, 5.5)) { for (const [ax, az] of ANIMAL_CLEAR) if (hypot(x - ax, z - az) < 0.8) return false; for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; } return !onBox(x, z, 2.4, 4.1, 5.2, 5.5) && !onBox(x, z, 2.4, 3.5, 5.2, 3.9); } return free(x, z, m); }; // flowers may stand in the garden beds
  const ctx = { ground: ground62, ob, obBox, free, laneDist, pathDist, R, pond: POND };

  // ---------------------------------------------------------------- textures and materials (one tile = 1 m)
  const T = { wood: TEX.woodTex(47, [176, 172, 164]), woodD: TEX.woodTex(48, [136, 132, 124]), board: TEX.woodTex(49, [226, 224, 220]), plaster: TEX.plasterTex(33), hay: TEX.hayTex(), ground: TEX.groundTex(), ripple: TEX.rippleTex(), ripple2: TEX.rippleTex(), rings: TEX.ringTex() };
  T.ripple.repeat.set(1, 1); T.ripple2.repeat.set(0.8, 0.8);
  const mat = { wood: tm(T.wood), woodD: tm(T.woodD), board: tm(T.board, { vertexColors: true }), plaster: tm(T.plaster, { vertexColors: true }), hay: tm(T.hay, { roughness: 1 }) };

  // ---------------------------------------------------------------- sky, sun, clouds, birds (Farm62Sky.js)
  const skyObj = buildSky(G, R); S.sky = skyObj;

  // ---------------------------------------------------------------- terrain: non-uniform grid, painted with vertex colours; the field patchwork rolls into hills 40-110 m out
  const axis = (a, b, step) => { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };
  const merge = (...arrs) => [...new Set(arrs.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = merge(axis(-190, -60, 6), axis(-60, -24, 2), axis(-24, 28, 0.5), axis(-8.5, -1.8, 0.25), axis(-0.5, 6.8, 0.25), axis(28, 60, 2), axis(60, 190, 6));
  const ZS = merge(axis(-190, -60, 6), axis(-60, -24, 2), axis(-24, 18, 0.5), axis(-3.4, 3.0, 0.25), axis(-6.9, 0.3, 0.25), axis(18, 60, 2), axis(60, 190, 6));
  // autumn ground (contract): sage, olive, straw, dry; packed earth and gravel; fields of gold stubble, russet plough and late green
  const LAWN = ['#9DBA5A', '#B3B95E', '#8FAE52', '#C2B866', '#7FA24E'].map(col), EARTH = col('#CBBF9E'), GRAVEL = col('#C9C4B6'), PEN = col('#6B5D55'), PENL = col('#8A7A68'), BANK = col('#9C8E70'), BED = col('#6E7A62'), SOIL = col('#7A6A50'), PADDOCK = col('#B9B060'), HILLC = col('#B3B95E'), HAZE = col('#D8CDB0'), STREET = col('#A6A296');
  const FIELDS = ['#CDB45A', '#8A6A48', '#9DBA5A', '#B8863A', '#C2B866', '#7A5A3C', '#A8B058', '#D8C070', '#8FAE52'].map(col); const HEDGE = col('#7A7A38');
  const hash2 = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
  const fieldCol = (x, z, out) => { const u = x / 22 + 0.4 * sin(z / 37), v = z / 22 + 0.4 * sin(x / 41); const iu = floor(u), iv = floor(v); out.copy(FIELDS[floor(hash2(iu, iv) * FIELDS.length)]); const eu = min(u - iu, 1 - (u - iu)), ev = min(v - iv, 1 - (v - iv)); const e = min(eu, ev); if (e < 0.05) out.lerp(HEDGE, 1 - e / 0.05); return out; };
  const tmpF = col('#000'); const tc = col('#000');
  function terrCol(x, z, t) {
    const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(LAWN[0]).lerp(LAWN[1], n * 0.7).lerp(LAWN[2], smooth(0.5 + 0.5 * sin(x * 0.13 + z * 0.09)) * 0.45).lerp(LAWN[3], smooth(0.5 + 0.5 * sin(x * 0.31 - z * 0.23 + 1)) * 0.4);
    const r = hypot(x - 6, z - 6); if (r > 15) t.lerp(fieldCol(x, z, tmpF), smooth((r - 15) / 24));
    if (onBox(x, z, 3.4, -0.2, 11.8, 3.0)) t.lerp(PADDOCK, 0.5 * (1 - smooth((max(3.4 - x, x - 11.8, -0.2 - z, z - 3.0) + 0.3) / 0.6)));
    const hh = hillH(x, z); if (hh > 0) t.lerp(HILLC, 0.6 * smooth(hh));
    const dY = 1 - smooth((hypot(x, z - 2.5) - 2.6) / 1.2); if (dY > 0) t.lerp(EARTH, dY * (0.5 + 0.35 * n)); // packed earth of the yard
    const pd = pathDist(x, z); if (pd < 0.85) t.lerp(GRAVEL, (1 - smooth((pd - 0.4) / 0.45)) * 0.8); // gravel paths 1.2 m wide
    if (z > 5.0 && z < 9.9 && x > -3.2 && x < 4.4) t.lerp(GRAVEL, 0.92 * (1 - smooth((max(-3.2 - x, x - 4.4, 5.0 - z, z - 9.9) + 0.2) / 0.6))); // the forecourt
    if (z > 9.4 && z < 11.2) t.lerp(STREET, 0.9 * smooth((z - 9.3) / 0.3) * (1 - smooth((z - 11.0) / 0.3))); // the village street
    // pig pen: wet clay-sand #6B5D55..#8A7A68, trodden, with a darker wallow
    const pp = 1 - smooth((max(abs(x + 1.2) - 1.7, abs(z + 2.0) - 1.57) + 0.05) / 0.35); if (pp > 0) { t.lerp(PEN, pp * 0.95).lerp(PENL, pp * (0.5 + 0.5 * sin(x * 3.1 + z * 2.3) * sin(z * 2.7 - x * 1.7)) * 0.55); }
    const wl = hypot((x + 1.0) / 0.9, (z + 1.8) / 0.65); if (wl < 1.3) t.lerp(col('#554A44'), (1 - smooth((wl - 0.6) / 0.7)) * 0.9);
    const e = pondE(x, z); if (e < 1.3) { t.lerp(BANK, (1 - smooth((e - 0.82) / 0.48)) * 0.85); if (e < 0.95) t.lerp(BED, 1 - smooth((e - 0.45) / 0.5)); }
    if (onBox(x, z, 2.4, 3.4, 5.2, 5.5)) for (const [zz, w] of [[4.15, 0.3], [4.95, 0.3]]) { const dd = abs(z - zz); if (dd < w) t.lerp(SOIL, 1 - smooth((dd - w * 0.5) / (w * 0.5))); } // garden rows
    if (onBox(x, z, -9.0, -3.7, -6.9, -0.8)) t.lerp(SOIL, 0.55); // pumpkin and corn patch
    { const rt = Math.min(abs((z + 5.3) - 0.3 * (x + 0.6)) , 9); if (x > -3.4 && x < 3.6 && rt < 0.9) t.lerp(SOIL, 0.35 * (1 - smooth(rt / 0.9))); } // trodden mud by the tractor
    const f = smooth((r - 60) / 150); if (f > 0) t.lerp(HAZE, f * 0.55); // aerial perspective
    return t;
  }
  const terr = (() => { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; pos[k * 3] = x; pos[k * 3 + 1] = terrainH(x, z); pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3; terrCol(x, z, tc); cl[k * 3] = tc.r; cl[k * 3 + 1] = tc.g; cl[k * 3 + 2] = tc.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  { const m = new THREE.Mesh(terr, tm(T.ground, { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'farm62_terrain'; G.add(m); S.terrainTris = terr.index.count / 3; S.terrain = m; }
  // three hazy ridge rings behind the far hills (cool blue-green; tinted by the sky each frame)
  const ridges = []; for (let L = 0; L < 3; L++) { const Rr = 232 + L * 30, base = [38, 48, 60][L]; const N = 200, pos = [], colr = [], idx = []; const c0 = col(['#B8B088', '#C0B8A0', '#C8C4B8'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = base + 0.4 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -4, z, x, h, z); colr.push(c0.r * 0.92, c0.g * 0.92, c0.b * 0.92, c0.r, c0.g, c0.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `farm62_ridge${L}`; G.add(m); ridges.push({ m, base: c0 }); }

  // ---------------------------------------------------------------- rustic fences: round log posts 0.62-0.74 m (+-3 deg lean, bark top, moss foot), split rails irregular, top rail 0.55 m; posts and rails follow the ground
  const BARKC = ['#7A5E46', '#6A5040', '#8A6C50', '#5E4838']; const logPost = (x, z, h, lean, ry, parent = ST) => { const y = ground62(x, z); const g = group(parent, x, y, z, ry); g.rotation.z = lean[0]; g.rotation.x = lean[1]; const c = BARKC[floor(R() * 4)]; vcyl(0.052, 0.06, h, c, 0, h / 2 - 0.02, 0, g, 7); vcyl(0.042, 0.05, 0.03, '#C8A878', 0, h - 0.015, 0, g, 7); vball(0.075, '#6F8A42', 0, 0.05, 0, g, [1.0, 0.45, 1.0], 6, 4); return g; };
  const fence = (x0, z0, x1, z1, { name = 'fence', low = false, rails = null } = {}) => {
    const L = hypot(x1 - x0, z1 - z0); const n = max(1, ceil(L / 1.4)); const pts = []; for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n + (i > 0 && i < n ? (R() - 0.5) * 0.12 : 0), z0 + (z1 - z0) * i / n + (i > 0 && i < n ? (R() - 0.5) * 0.12 : 0)]);
    const hts = pts.map(() => (low ? 0.5 : 0.62 + R() * 0.12)); pts.forEach(([x, z], i) => logPost(x, z, hts[i], [(R() - 0.5) * 0.1, (R() - 0.5) * 0.1], R() * 6));
    for (let i = 0; i < n; i++) { const [ax, az] = pts[i], [bx2, bz] = pts[i + 1]; const ay = ground62(ax, az), by = ground62(bx2, bz); for (const yy of (rails || (low ? [0.2, 0.45] : [0.27, 0.55]))) { const j = (R() - 0.5) * 0.05; const c = ['#9A7C58', '#8A6C4A', '#A88A62'][floor(R() * 3)]; vrod([ax, ay + yy + j, az], [bx2, by + yy - j, bz], 0.028 + R() * 0.008, c, ST, 5); } }
    for (let i = 0; i < n; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, mz = (pts[i][1] + pts[i + 1][1]) / 2; litter.push([mx, mz, 0.45, 5]); }
    obBox(name, min(x0, x1) - 0.06, min(z0, z1) - 0.06, max(x0, x1) + 0.06, max(z0, z1) + 0.06, 0.62, 0, { low: true });
  };
  const litter = [];
  // compound (CLOSED): x -9.5..12.8, z -10.5..5.6; gate opening x -0.75..0.75 on z 5.6 (arch posts at +-0.8)
  fence(-9.5, 5.6, -0.8, 5.6, { name: 'fenceS_W' }); fence(0.8, 5.6, 12.8, 5.6, { name: 'fenceS_E' });
  fence(12.8, 5.6, 12.8, -10.5, { name: 'fenceE' }); fence(12.8, -10.5, -9.5, -10.5, { name: 'fenceN' }); fence(-9.5, -10.5, -9.5, 5.6, { name: 'fenceW' });
  // cow meadow x -9.5..-2.35, z 3.0..5.6: north fence and east fence with the gap z 3.3..5.0
  fence(-9.5, 3.0, -2.35, 3.0, { name: 'fenceCM_N' }); fence(-2.35, 3.0, -2.35, 3.3, { name: 'fenceCM_E1' }); fence(-2.35, 5.0, -2.35, 5.6, { name: 'fenceCM_E2' });
  // pig pen x -2.9..0.5, z -3.6..-0.45: south rail top 0.45 m with the opening x -1.4..-0.4
  fence(-2.9, -3.6, 0.5, -3.6, { name: 'fenceSP_N' }); fence(-2.9, -3.6, -2.9, -0.45, { name: 'fenceSP_W' }); fence(0.5, -3.6, 0.5, -0.45, { name: 'fenceSP_E', low: true }); fence(-2.9, -0.45, -1.4, -0.45, { name: 'fenceSP_S1', low: true }); fence(-0.4, -0.45, 0.5, -0.45, { name: 'fenceSP_S2', low: true });
  // paddock x 3.4..11.8, z -0.2..3.0
  fence(3.4, -0.2, 11.8, -0.2, { name: 'fencePK_N' }); fence(3.4, 3.0, 11.8, 3.0, { name: 'fencePK_S' }); fence(3.4, -0.2, 3.4, 3.0, { name: 'fencePK_W' }); fence(11.8, -0.2, 11.8, 3.0, { name: 'fencePK_E' });
  // GD garden x 2.4..5.2, z 3.4..5.5: white pickets 0.55 m; the gate GG (x 2.4, z 3.6..4.3, hinged at z 3.6) is a prop
  { const pick = (x, z, ry = 0) => { const p = vbx(0.05, 0.55, 0.02, '#F6F4EE', x, 0.275, z, ST); p.rotation.y = ry; };
    const run = (x0, z0, x1, z1) => { const L = hypot(x1 - x0, z1 - z0); const n = floor(L / 0.13); for (let i = 0; i <= n; i++) pick(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, abs(x1 - x0) < 0.01 ? PI / 2 : 0);
      for (const y of [0.18, 0.4]) vbx(abs(x1 - x0) > 0.01 ? L : 0.04, 0.04, abs(x1 - x0) > 0.01 ? 0.03 : L, '#F0EEE6', (x0 + x1) / 2, y, (z0 + z1) / 2, ST); obBox(`picket${x0}_${z0}`, min(x0, x1) - 0.04, min(z0, z1) - 0.04, max(x0, x1) + 0.04, max(z0, z1) + 0.04, 0.55, 0, { low: true }); };
    run(2.4, 3.4, 5.2, 3.4); run(5.2, 3.4, 5.2, 5.5); run(2.4, 3.4, 2.4, 3.6); run(2.4, 4.3, 2.4, 5.5); run(2.4, 5.5, 5.2, 5.5);
    for (const z of [3.6, 4.3]) vbx(0.07, 0.62, 0.07, '#EAE6DA', 2.4, 0.31, z, ST); }

  // ---------------------------------------------------------------- GT gate arch: posts (+-0.8, 5.6) 0.15 x 2.3, board 2.9 x 0.5 x 0.08 at y 2.25, letters painted on BOTH faces; the two leaves lie folded flat on the OUTSIDE of the fence and never move
  const GZ = 5.6; const gate = { open: [0, 0], close: [0, 0], hingeE: V(0.8, 0, GZ + 0.12), hingeW: V(-0.8, 0, GZ + 0.12), leafLen: 1.2, leafTop: 0.6 };
  for (const sx of [-1, 1]) { bx(0.15, 2.3, 0.15, mat.wood, sx * 0.8, 1.15, GZ, ST, { vertical: true, texel: 0.8 }); vbx(0.2, 0.05, 0.2, '#8A8478', sx * 0.8, 2.325, GZ, ST); obBox(`gatePost${sx > 0 ? 'E' : 'W'}`, sx * 0.8 - 0.08, GZ - 0.08, sx * 0.8 + 0.08, GZ + 0.08, 2.3); }
  vbx(2.9, 0.5, 0.08, '#F5F2E8', 0, 2.25, GZ, ST); for (const [y, h] of [[2.52, 0.04], [1.98, 0.04]]) vbx(2.9, h, 0.1, '#8A7E70', 0, y, GZ, ST); for (const sx of [-1, 1]) vbx(0.05, 0.5, 0.1, '#8A7E70', sx * 1.45, 2.25, GZ, ST); // painted cream board, frame
  obBox('gateBoard', -1.45, GZ - 0.05, 1.45, GZ + 0.05, 0.55, 2.0);
  const letterMat = (ch, c) => { const map = TEX.letterTex(ch, c); return new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.3, roughness: 0.6, emissive: '#FFFFFF', emissiveMap: map, emissiveIntensity: 0.28, side: THREE.FrontSide }); };
  const glowMap = TEX.glowTex(); const letters = []; const LX = [-1.0, -0.5, 0, 0.5, 1.0];
  for (let j = 0; j < 5; j++) { const [ch, c] = LETTERS[j]; const lm = letterMat(ch, c); // lane face (z+): reads left to right at x_j; yard face (z-): letter j sits at x_{4-j}, so it reads left to right from the yard
    for (const side of ['lane', 'yard']) { const xx = side === 'lane' ? LX[j] : LX[4 - j]; const zz = side === 'lane' ? GZ + 0.05 : GZ - 0.05; const g = group(G, xx, 2.25, zz, side === 'lane' ? 0 : PI);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.57, 0.57), lm); pl.castShadow = false; pl.receiveShadow = false; pl.name = `farm62_letter_${j}_${side}`; g.add(pl);
      const gl = glowSprite(G, xx, 2.25, GZ + (side === 'lane' ? 0.1 : -0.1), 0.95, '#FFFFFF', 0, glowMap); letters.push({ j, side, g, gl, x: xx }); } }
  S.props.gateLetters = { letters, group: G };
  const leafGeo = (ext) => { const L = gate.leafLen; const bars = [0.08, 0.2, 0.32, 0.44, 0.56].map((y) => boxG(L, 0.05, 0.04, ext * L / 2, y, 0, '#EDE9DD')); bars.push(boxG(0.06, 0.62, 0.05, ext * 0.03, 0.31, 0, '#EDE9DD'), boxG(0.06, 0.62, 0.05, ext * (L - 0.03), 0.31, 0, '#EDE9DD'), boxG(1.26, 0.05, 0.035, ext * L / 2, 0.32, 0, '#E4DFD0', { rz: -ext * 0.41 })); return mergeG(bars); };
  for (const side of ['E', 'W']) { const ext = side === 'E' ? 1 : -1; const hinge = side === 'E' ? gate.hingeE : gate.hingeW; const piv = group(G, hinge.x, 0, hinge.z); const m = new THREE.Mesh(leafGeo(ext), VCM); m.castShadow = true; m.receiveShadow = true; m.name = `farm62_gateLeaf${side}`; piv.add(m);
    gate['piv' + side] = piv; gate['ext' + side] = ext; obBox(`gateLeaf${side}`, min(hinge.x, hinge.x + ext * 1.2) - 0.05, hinge.z - 0.05, max(hinge.x, hinge.x + ext * 1.2) + 0.05, hinge.z + 0.05, 0.62, 0, { low: true }); }
  gate.k = () => 0; // the leaves never move
  /** the top-rail point a hand could hold (fraction f of the leaf from the hinge), world coordinates (static) */
  gate.grip = (side, t, f = 0.7) => { const ext = side === 'E' ? 1 : -1; const hinge = side === 'E' ? gate.hingeE : gate.hingeW; return V(hinge.x + ext * gate.leafLen * f, 0.56, hinge.z); };
  S.gate = gate; S.props.gateLeafE = { group: gate.pivE }; S.props.gateLeafW = { group: gate.pivW };
  // WELCOME TO THE FARM board on two log posts at (-2.9, 5.95) facing south: cream letters on dark green, FARM red, pumpkins at the foot
  { const g = group(ST, -2.9, 0, 5.95, 0); for (const sx of [-0.78, 0.78]) { vcyl(0.07, 0.08, 1.7, '#6A5040', sx, 0.85, 0, g, 8); vcyl(0.055, 0.07, 0.03, '#C8A878', sx, 1.7, 0, g, 8); vball(0.1, '#6F8A42', sx, 0.04, 0, g, [1.2, 0.4, 1.2], 6, 4); }
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2F5A3A'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#C9B88A'; x.lineWidth = 10; x.strokeRect(8, 8, 496, 240); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#F4EEDC'; x.font = 'bold 54px "Arial Black", Impact, Arial, sans-serif'; x.fillText('WELCOME TO THE', 256, 78); x.fillStyle = '#D8342F'; x.strokeStyle = '#F4EEDC'; x.lineWidth = 6; x.font = 'bold 104px "Arial Black", Impact, Arial, sans-serif'; x.strokeText('FARM', 256, 176); x.fillText('FARM', 256, 176);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const bd = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 0.07), [VCM, VCM, VCM, VCM, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), VCM]); paint(bd.geometry, '#3E2E22'); bd.position.set(0, 1.2, 0); bd.castShadow = true; g.add(bd); const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.82), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); bm.position.set(0, 1.2, 0.037); g.add(bm);
    vbx(1.76, 0.05, 0.1, '#6A5040', 0, 1.65, 0, g); vbx(1.76, 0.05, 0.1, '#6A5040', 0, 0.76, 0, g); for (const [dx, r, cc] of [[-0.55, 0.15, '#E8832A'], [0.3, 0.18, '#D86A1E'], [0.62, 0.12, '#F09A38'], [-0.2, 0.1, '#E8B04A']]) { const pg = pumpkin(g, dx, 0.2 + (dx > 0 ? 0.0 : 0.05), r, cc); void pg; }
    obBox('welcomeBoard', -3.75, 5.8, -2.05, 6.1, 1.8); }

  // ---------------------------------------------------------------- generic painted gable house (hollow: front wall with an optional door hole, back wall, side walls, floor, roof panels)
  const polyShape = (pts, hole) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); if (hole) { const h = new THREE.Path(); hole.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); s.holes.push(h); } return s; };
  function gableHouse(parent, { w, d, hw, hr, door = null, wall, roof, trim = null, floorC = null, thick = 0.04, wmat = mat.board, texel = 1 }) {
    const pent = hw > 0.02 ? [[-w / 2, 0], [w / 2, 0], [w / 2, hw], [0, hr], [-w / 2, hw]] : [[-w / 2, 0], [w / 2, 0], [0, hr]]; const hole = door ? [[-door.w / 2, door.y0], [door.w / 2, door.y0], [door.w / 2, door.y0 + door.h], [-door.w / 2, door.y0 + door.h]] : null;
    const ext = (shape, z) => { const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }); g.translate(0, 0, z); paint(g, wall); return mesh(g, wmat, 0, 0, 0, parent); };
    ext(polyShape(pent, hole), d / 2 - thick); ext(polyShape(pent, null), -d / 2);
    if (hw > 0.02) for (const s of [-1, 1]) { const m = bx(thick, hw, d - 2 * thick, wmat, s * (w / 2 - thick / 2), hw / 2, 0, parent, { c: wall, texel }); void m; }
    bx(w - 2 * thick, 0.03, d, wmat, 0, 0.015, 0, parent, { c: floorC || wall, texel });
    const a = atan2(hr - hw, w / 2), Lp = hypot(w / 2, hr - hw) + 0.1;
    for (const s of [-1, 1]) { const p = vbx(Lp, 0.035, d + 0.12, roof, s * (w / 4) + s * 0.0, (hw + hr) / 2 + 0.03, 0, parent); p.rotation.z = -s * a; }
    vbx(0.08, 0.06, d + 0.14, trim || roof, 0, hr + 0.06, 0, parent);
  }

  // ---------------------------------------------------------------- BN barn: centre (-3.0, -15.0) [moved 1.0 m north: the windpump WP (-0.2, -11.2) would stand inside the corner], 7.0 w x 6.0 d, eaves 3.2, gambrel ridge 6.0, cool crimson (scaled 0.6 x 0.8 x 0.73 to 4.2 x 4.4 m), white trim
  { const bg = group(ST, -3.0, 0, -8.2); bg.scale.set(0.6, 0.8, 0.73); const CR = '#B8323F', CRD = '#9C2A36', WH = '#F4F1E8';
    const prof = [[-3.5, 0], [3.5, 0], [3.5, 3.2], [2.4, 4.9], [0, 6.0], [-2.4, 4.9], [-3.5, 3.2]];
    const body = new THREE.ExtrudeGeometry(polyShape(prof), { depth: 6.0, bevelEnabled: false }); body.translate(0, 0, -3.0); paint(body, CR); mesh(body, mat.board, 0, 0, 0, bg);
    for (const s of [-1, 1]) { for (const [a, b] of [[[3.5, 3.2], [2.4, 4.9]], [[2.4, 4.9], [0, 6.0]]]) { const ax = s * a[0], bxx = s * b[0]; const L = hypot(bxx - ax, b[1] - a[1]) + 0.1; const p = vbx(L, 0.06, 6.7, '#76828F', (ax + bxx) / 2, (a[1] + b[1]) / 2 + 0.05, 0, bg); p.rotation.z = atan2(b[1] - a[1], bxx - ax); } }
    vbx(0.12, 0.1, 6.7, '#5E6A78', 0, 6.07, 0, bg);
    for (const sx of [-3.5, 3.5]) for (const sz of [-3.0, 3.0]) vbx(0.16, 3.2, 0.16, WH, sx, 1.6, sz, bg); // corner boards
    for (const sz of [-3.0, 3.0]) { vbx(7.1, 0.14, 0.06, WH, 0, 0.07, sz, bg); } for (const sx of [-3.5, 3.5]) vbx(0.06, 0.14, 6.1, WH, sx, 0.07, 0, bg);
    const fz = 3.03; // south face (z = -12): the closed double doors 2.6 x 3.0, white trim and X braces, the hayloft door at 4.2
    vbx(2.8, 3.1, 0.06, WH, 0, 1.55, fz, bg); for (const sx of [-1, 1]) vbx(1.28, 2.96, 0.07, CRD, sx * 0.65, 1.48, fz + 0.01, bg);
    for (const sx of [-1, 1]) for (const sg of [-1, 1]) { const br = vbx(1.45, 0.07, 0.04, WH, sx * 0.65, 1.48, fz + 0.06, bg); br.rotation.z = sg * atan2(2.7, 1.2); }
    vbx(0.07, 3.0, 0.05, WH, 0, 1.5, fz + 0.05, bg); vbx(1.2, 1.3, 0.06, WH, 0, 4.2, fz, bg); vbx(1.0, 1.1, 0.07, CRD, 0, 4.2, fz + 0.01, bg); vbx(1.1, 0.07, 0.05, WH, 0, 4.2, fz + 0.06, bg); vbx(0.07, 1.1, 0.05, WH, 0, 4.2, fz + 0.06, bg);
    vbx(0.08, 0.8, 0.08, '#4C5560', 0, 6.5, 0, bg); vball(0.07, '#4C5560', 0, 6.95, 0, bg); { const rt = group(bg, 0, 6.95, 0); vball(0.07, '#3E4450', 0.1, 0.08, 0, rt, [1.4, 0.9, 0.7], 8, 6); vball(0.045, '#3E4450', 0.2, 0.15, 0, rt); vbx(0.02, 0.1, 0.012, '#B8323F', 0.2, 0.22, 0, rt); vbx(0.18, 0.12, 0.012, '#3E4450', -0.1, 0.16, 0, rt).rotation.z = 0.5; vbx(0.5, 0.025, 0.025, '#4C5560', 0, 0, 0, rt); } // rooster weathervane
    obBox('barn', -5.1, -10.4, -0.9, -6.0, 4.8); S.props.barn = { x: -3.0, z: -8.2 }; }

  // ---------------------------------------------------------------- WP windpump (-0.2, 0, -11.2): tower 5.0, wheel radius 0.9 facing south, 0.4 rev/s (1.2 in the gust 136.9-139.5)
  { const wp = group(ST, 6.6, 0, -7.6); const SC = '#7D8791';
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const a = V(sx * 0.45, 0, sz * 0.45), b = V(sx * 0.17, 5.0, sz * 0.17); vrod([a.x, a.y, a.z], [b.x, b.y, b.z], 0.032, SC, wp, 5); }
    for (let k = 1; k <= 4; k++) { const y = k * 1.0, hf = 0.45 - 0.28 * y / 5.0; vbx(hf * 2, 0.025, 0.025, SC, 0, y, hf, wp); vbx(hf * 2, 0.025, 0.025, SC, 0, y, -hf, wp); vbx(0.025, 0.025, hf * 2, SC, hf, y, 0, wp); vbx(0.025, 0.025, hf * 2, SC, -hf, y, 0, wp); const dg = vbx(0.02, 1.15, 0.02, SC, 0, y - 0.5, hf, wp); dg.rotation.z = 0.35 * (k % 2 ? 1 : -1); }
    vbx(0.5, 0.06, 0.5, '#6A737D', 0, 5.03, 0, wp); vbx(0.16, 0.2, 0.3, '#5E6A78', 0, 5.15, 0.05, wp);
    vbx(0.04, 0.04, 1.5, SC, 0, 5.2, -0.9, wp); const tail = vbx(0.02, 0.5, 0.7, '#B8323F', 0, 5.2, -1.55, wp); void tail;
    obBox('windpump', 6.1, -8.1, 7.1, -7.1, 5.0); S.props.windpumpTower = { x: 6.6, z: -7.6 }; }
  { const wg = group(G, 6.6, 5.2, -7.6 + 0.28); const parts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; const b = boxG(0.07, 0.34, 0.012, 0, 0.72, 0, '#D6DCE2', { ry: 0.55 }); b.rotateZ(-a); parts.push(b); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const s = boxG(0.018, 0.8, 0.018, 0, 0.45, 0, '#8D949C'); s.rotateZ(-a); parts.push(s); }
    const rim = new THREE.TorusGeometry(0.88, 0.014, 5, 40); paint(rim, '#8D949C'); parts.push(rim.toNonIndexed()); const rim2 = new THREE.TorusGeometry(0.42, 0.012, 5, 28); paint(rim2, '#8D949C'); parts.push(rim2.toNonIndexed()); const hub = new THREE.SphereGeometry(0.09, 8, 6); paint(hub, '#5E6A78'); parts.push(hub.toNonIndexed());
    const wm = new THREE.Mesh(mergeG(parts), VCM2); wm.castShadow = true; wm.receiveShadow = true; wm.name = 'farm62_windpumpWheel'; wg.add(wm); S.windpump = { group: wg, wheel: wg, tower: S.props.windpumpTower, hub: V(6.6, 5.2, -7.32), radius: 0.9, revs: pumpRevs, rate: pumpRate, gust: GUST_WINDOW }; S.props.windpump = { group: wg }; }

  // ---------------------------------------------------------------- DH duck house (-4.2, -2.4) h-32: 0.8 x 0.7 x 0.75, blue walls, red roof, slide-up door 0.30 x 0.32, ramp to the water
  /** a small boxy hut: front wall with a door hole (optional arch), back, sides, floor, and a rounded (half-cylinder) or flat roof. Local +z is the front. */
  const boxHut = (parent, { w, d, h, door, wall, roof, round = false, floorC = '#9A8A72' }) => { const th = 0.03; const arch = []; const dw = door.w, dh = door.h, y0 = door.y0;
    if (door.arch) { arch.push([-dw / 2, y0], [dw / 2, y0]); const cy = y0 + dh - dw / 2; for (let k = 0; k <= 8; k++) { const a = k / 8 * PI; arch.push([cos(a) * dw / 2, cy + sin(a) * dw / 2]); } } else arch.push([-dw / 2, y0], [dw / 2, y0], [dw / 2, y0 + dh], [-dw / 2, y0 + dh]);
    const rectP = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]; const ext = (shape, z) => { const g = new THREE.ExtrudeGeometry(shape, { depth: th, bevelEnabled: false }); g.translate(0, 0, z); paint(g, wall); return mesh(g, mat.board, 0, 0, 0, parent); };
    ext(polyShape(rectP, arch), d / 2 - th); ext(polyShape(rectP, null), -d / 2);
    for (const s2 of [-1, 1]) bx(th, h, d - 2 * th, mat.board, s2 * (w / 2 - th / 2), h / 2, 0, parent, { c: wall }); bx(w - 2 * th, 0.03, d, mat.board, 0, 0.015, 0, parent, { c: floorC });
    if (round) { const g = new THREE.CylinderGeometry(w / 2 + 0.05, w / 2 + 0.05, d + 0.12, 18, 1, false, 0, PI); g.rotateX(PI / 2); g.rotateZ(PI / 2); g.scale(1, 0.6, 1); g.translate(0, h, 0); paint(g, roof); mesh(g.toNonIndexed(), VCM2, 0, 0, 0, parent); } else { const r = vbx(w + 0.16, 0.05, d + 0.16, roof, 0, h + 0.03, 0, parent); r.rotation.x = 0.05; vbx(w + 0.18, 0.03, 0.04, '#3A2E26', 0, h + 0.08, -d / 2 - 0.06, parent); } };
  { const dg = group(ST, DH.x, 0, DH.z, rad(DH.h));
    boxHut(dg, { w: DH.w, d: DH.d, h: 0.5, door: { w: 0.46, h: 0.44, y0: 0.04 }, wall: '#A9825A', roof: '#7A5A3C', round: true }); // low rounded wooden coop (not an A-frame); door position unchanged
    const ra = new THREE.Group(); ra.position.set(0, 0, 0); // ramp plank: from the sill (y 0.05) down to the water (-0.08 at s = 0.51), 0.34 wide, 0.9 long, drawn along the facing axis
    const sl = atan2(RAMP.drop, 1); const rl = RAMP.len / cos(sl); const rp = vbx(RAMP.half * 2, 0.03, rl, '#B4B0A6', 0, RAMP.y0 - RAMP.drop * RAMP.len / 2 - 0.015, DH.d / 2 + RAMP.len / 2, dg); rp.rotation.x = sl; // lathes across the ramp
    for (let k = 1; k < 8; k++) { const s = k / 8 * RAMP.len; vbx(RAMP.half * 2 + 0.02, 0.012, 0.025, '#8A8478', 0, RAMP.y0 - RAMP.drop * s + 0.002, DH.d / 2 + s, dg); }
    for (const sx of [-1, 1]) vbx(0.02, 0.07, RAMP.len * 0.95, '#B4B0A6', sx * (RAMP.half + 0.01), RAMP.y0 - RAMP.drop * RAMP.len / 2 + 0.03, DH.d / 2 + RAMP.len / 2, dg).rotation.x = sl;
    obBox('duckHouse', DH.x - 0.42, DH.z - 0.42, DH.x + 0.42, DH.z + 0.42, 0.75); S.props.duckHouse = { x: DH.x, z: DH.z, h: DH.h }; }
  { const dd = group(G, DH.x, 0, DH.z); dd.rotation.y = rad(DH.h); const door = new THREE.Mesh(mergeG([boxG(0.52, 0.48, 0.02, 0, 0.28, 0, '#8A6A46'), boxG(0.05, 0.05, 0.03, 0.14, 0.27, 0.012, '#F4F1E8')]), VCM); door.position.set(0, 0, DH.d / 2 + 0.012); door.castShadow = true; dd.add(door); S.props.duckDoor = { group: dd, panel: door, y0: 0, lift: 0.5, slide: [41.2, 41.6] }; }

  // ---------------------------------------------------------------- PH pig hut (-2.3, -3.0) h30: A-frame 1.2 w x 1.0 d x 0.9 h, door facing south; its floor is a registered support box
  // (v2 round 3: the pig hut is removed; the pen has hay, the trough and the wallow only)
  hayHeap(ST, -2.35, -1.2, 0.5, 0, 623); ob('hayPile', -2.35, -1.2, 0.55, 0.3, { low: true }); // the pig-pen hay heap
  // trough (0.15, -1.4): a hollowed log on two stumps
  { const tg = group(ST, 0.15, 0, -1.4, 0); vbx(0.9, 0.08, 0.3, '#7A5E42', 0, 0.2, 0, tg); for (const s of [-1, 1]) { vbx(0.9, 0.2, 0.04, '#8A6C4A', 0, 0.3, s * 0.15, tg); vbx(0.04, 0.2, 0.3, '#8A6C4A', s * 0.45, 0.3, 0, tg); vbx(0.08, 0.2, 0.3, '#5E4838', s * 0.3, 0.1, 0, tg); } vbx(0.8, 0.02, 0.22, '#9A8A5A', 0, 0.26, 0, tg); ob('trough', 0.15, -1.4, 0.5, 0.35, { low: true }); }
  // wet clay-sand pen floor features: glossy wallow (-1.0, -1.8) 1.3 x 0.9, puddles, ruts, bumps, Teo's puddle outside the pen (0.55, -0.05)
  const PO = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
  const mudM = new THREE.MeshStandardMaterial({ color: '#554A44', roughness: 0.08, metalness: 0.12, ...PO }); const dampM = new THREE.MeshStandardMaterial({ color: '#6B5D55', roughness: 0.6, ...PO }); const lightM = new THREE.MeshStandardMaterial({ color: '#8A7A68', roughness: 0.75, ...PO });
  const decal = (cx, cz, rx, rz, m, dy, name, ry = 0) => { const g = new THREE.CircleGeometry(1, 36); g.rotateX(-PI / 2); const mm = new THREE.Mesh(g, m); mm.scale.set(rx, 1, rz); mm.rotation.y = ry; mm.position.set(cx, ground62(cx, cz) + dy, cz); mm.receiveShadow = true; mm.name = name; mm.renderOrder = 1; G.add(mm); return mm; };
  decal(-1.0, -1.8, 0.95, 0.7, dampM, 0.002, 'farm62_mudDamp'); S.props.mud = { group: decal(-1.0, -1.8, 0.65, 0.45, mudM, 0.004, 'farm62_mud'), x: -1.0, z: -1.8, rx: 0.65, rz: 0.45 };
  decal(0.55, -0.05, 0.62, 0.62, dampM, 0.002, 'farm62_puddleDamp'); S.props.puddle = { group: decal(0.55, -0.05, 0.5, 0.5, mudM, 0.004, 'farm62_puddle'), x: 0.55, z: -0.05, r: 0.5 };
  for (const [x, z, rx, rz, ry] of [[-2.0, -2.6, 0.32, 0.2, 0.4], [-0.2, -3.0, 0.4, 0.22, -0.3], [-1.7, -0.9, 0.3, 0.2, 0.2], [0.0, -2.2, 0.28, 0.2, 0.0]]) decal(x, z, rx, rz, mudM, 0.004, 'farm62_penPuddle', ry);
  for (const [x, z, rx, rz, ry] of [[-1.6, -2.8, 0.9, 0.12, 0.3], [-0.6, -1.1, 0.8, 0.12, -0.25], [-2.3, -1.9, 0.12, 0.7, 0.1], [-0.5, -2.8, 0.7, 0.1, 0.1]]) decal(x, z, rx, rz, dampM, 0.003, 'farm62_penRut', ry); // ruts: long dark clay strips
  for (const [x, z, r] of [[-2.2, -2.2, 0.2], [-0.1, -1.0, 0.16], [-1.3, -3.2, 0.18], [0.1, -3.3, 0.14], [-1.9, -0.7, 0.13]]) { const b = vball(r, '#8A7A68', x, ground62(x, z) + 0.01, z, ST, [1, 0.28, 1], 8, 5); void b; } // low clay bumps and hoof-trampled lumps
  decal(-1.5, -1.2, 0.6, 0.35, lightM, 0.0025, 'farm62_penDry', 0.5);
  const ringMats = []; const ringM = (op = 0) => { const m = new THREE.MeshBasicMaterial({ map: T.rings, color: '#E8EEF4', transparent: true, opacity: op, depthWrite: false, fog: false, ...PO }); ringMats.push(m); return m; };
  const rings = []; const ringAt = (x, z, y, size, kind) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringM(0)); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.renderOrder = 3; m.visible = false; m.name = 'farm62_ring'; G.add(m); const r = { m, x, z, size, kind }; rings.push(r); return r; };
  for (let i = 0; i < 3; i++) ringAt(-1.0 + (i - 1) * 0.28, -1.8 + (i % 2 ? 0.1 : -0.1), 0.012, 0.75, { loop: true, ph: i / 3, period: 2.4 }); // wallow: three slow rings
  for (const [i, ts] of [[0, [68.92, 69.3, 70.7, 71.6]], [1, [75.92, 78.1]]]) for (const t0 of ts) ringAt(i ? 0.55 : -1.0 + (t0 % 1 > 0.5 ? 0.2 : -0.2), i ? -0.05 : -1.8, 0.012, i ? 0.55 : 0.8, { burst: t0, dur: 1.0 }); // plops and Teo's two stomps
  for (const t0 of [43.28, 43.6, 54.7]) ringAt(-4.9 + (t0 - 43.28) * 0.1, 0.75, POND.y + 0.005, 0.9, { burst: t0, dur: 1.4 }); // ducklings plop into the water; the splash that spatters Biscuit

  // ---------------------------------------------------------------- DUCK POND PD (-4.6, -0.08, 1.3): water ellipse 1.9 x 1.25 over the basin, scrolling ripples, reeds on the west bank, autumn pads and floating leaves (Farm62Water)
  const waterM = new THREE.MeshStandardMaterial({ map: T.ripple, color: '#FFFFFF', vertexColors: true, roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.9, emissive: '#0B4A58', emissiveIntensity: 0.12 });
  { const NR = 7, NS = 56; const pos = [], uv = [], cc = [], idx = []; const cE = col('#8FE0DC'), cM = col('#3FB8C8'), cD = col('#2A93A8'), t0 = col('#000');
    pos.push(POND.cx, POND.y, POND.cz); uv.push(POND.cx / 2, POND.cz / 2); cc.push(cD.r, cD.g, cD.b);
    for (let r = 1; r <= NR; r++) { const u = r / NR; for (let s = 0; s <= NS; s++) { const a = s / NS * PI * 2; const x = POND.cx + cos(a) * POND.rx * 0.93 * u, z = POND.cz + sin(a) * POND.rz * 0.93 * u; pos.push(x, POND.y, z); uv.push(x / 2, z / 2); t0.copy(cD).lerp(cM, smooth(u / 0.55)).lerp(cE, smooth((u - 0.7) / 0.3) * 0.7); cc.push(t0.r, t0.g, t0.b); } }
    for (let s = 0; s < NS; s++) idx.push(0, 1 + 0 * (NS + 1) + s + 1, 1 + s); for (let r = 1; r < NR; r++) for (let s = 0; s < NS; s++) { const a = 1 + (r - 1) * (NS + 1) + s, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.setIndex(idx); g.computeVertexNormals();
    const w = new THREE.Mesh(g, waterM); w.receiveShadow = true; w.name = 'farm62_water'; w.renderOrder = 1; G.add(w); S.water = w;
    const glM = new THREE.MeshBasicMaterial({ map: T.ripple2, color: '#FFFFFF', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); const g2 = g.clone(); const w2 = new THREE.Mesh(g2, glM); w2.position.y = 0.004; w2.renderOrder = 2; w2.name = 'farm62_waterGlint'; G.add(w2); S.waterGlint = w2; S.waterGlintM = glM; }
  S.waterY = POND.y; { const lp = group(G, POND.cx, POND.y, POND.cz); const padG = []; const pads = [[0.2, 0.1, 0.2], [0.5, 0.2, 0.16], [-0.1, 0.35, 0.15]];
    for (const [x, z, r] of pads) { const g = new THREE.CircleGeometry(r, 18, 0.35, PI * 2 - 0.7); g.rotateX(-PI / 2); g.translate(x, 0.004, z); paint(g, ['#7A8A3A', '#9A8A3A', '#6F8A42'][padG.length % 3]); padG.push(g.toNonIndexed()); }
    const pm = new THREE.Mesh(mergeG(padG), VCM2); pm.castShadow = false; pm.receiveShadow = true; pm.name = 'farm62_lilyPads'; lp.add(pm); S.props.lilyPads = { group: lp, x: POND.cx, z: POND.cz, r: 0.2, y: POND.y }; }
  S.waterFx = createWater(G, POND); // wakes, ring ripples and floating leaves: S.waterFx.addWake(pos, speed, heading, id), S.waterFx.ripple(t, pos, size)
  S.pondPlants = buildPondPlants(G, ctx); for (const [x, z] of S.pondPlants.reedSpots) ob('reedClump', x, z, 0.3, 0.7, { low: true });

  { const wg = group(ST, -6.4, 0, -2.7, rad(30)); const BL = '#3E7CA8';
    const tub = new THREE.BoxGeometry(0.6, 0.3, 1.0); { const P = tub.attributes.position; for (let i = 0; i < P.count; i++) { if (P.getY(i) > 0) { P.setX(i, P.getX(i) * 1.0); P.setZ(i, P.getZ(i) * 1.0); } else { P.setX(i, P.getX(i) * 0.55); P.setZ(i, P.getZ(i) * 0.6); } } tub.computeVertexNormals(); } vmesh(tub, BL, 0, 0.37, 0.1, wg);
    const wh = vcyl(0.17, 0.17, 0.05, '#4A5258', 0, 0.17, 0.62, wg, 14); wh.rotation.z = PI / 2; vrod([-0.2, 0.28, -0.4], [-0.16, 0.5, 0.85], 0.018, '#9A7E5E', wg, 6); vrod([0.2, 0.28, -0.4], [0.16, 0.5, 0.85], 0.018, '#9A7E5E', wg, 6); for (const sx of [-1, 1]) vrod([sx * 0.2, 0.28, -0.3], [sx * 0.2, 0.0, -0.36], 0.018, '#6A6258', wg, 5);
    for (const [x, z, r] of [[-0.12, -0.08, 0.15], [0.14, 0.12, 0.14], [-0.05, 0.3, 0.13]]) { vball(r, '#E8833A', x, 0.55, z, wg, [1, 0.8, 1], 10, 7); vbx(0.025, 0.06, 0.025, '#5E8A3A', x, 0.55 + r * 0.8, z, wg); } // three small pumpkins: the only warm accent here
    ob('wheelbarrow', -6.4, -2.7, 0.75, 0.6, { low: true }); S.props.wheelbarrow = { x: -6.4, z: -2.7, h: 30 }; }
  // the cut-grass heap TG (-2.0, 4.75) r 0.3 with the hay fork on its post (the bunch the girl lifts is hidden in this heap by the stage)
  grassHeap(ST, -2.0, 4.75); S.props.tallGrass = { x: -2.0, z: 4.75, r: 0.3, h: 0.15 }; ob('cutGrass', -2.0, 4.75, 0.3, 0.2, { low: true }); ob('hayFork', -1.5, 4.85, 0.12, 0.6, { low: true });
  { const rk = group(ST, 3.9, ground62(3.9, -4.1), -4.1, rad(80)); rk.add(mesh(lump(0.5, 2, [0.7, 0.5, 0.5], 63, (c, nx, ny) => c.set('#A8AAB0').lerp(col('#C8CAD0'), clamp(0.4 + 0.5 * ny)).multiplyScalar(0.92 + R() * 0.1), 0.07), VCM, 0, 0.0, 0)); ob('rockSeat', 3.9, -4.1, 0.42, 0.25, { low: true }); S.props.rock = { x: 3.9, y: ground62(3.9, -4.1), z: -4.1, top: ground62(3.9, -4.1) + 0.25 }; }
  { const kg = group(ST, 3.3, 0, 4.6, rad(-90)); boxHut(kg, { w: 0.7, d: 0.7, h: 0.5, door: { w: 0.32, h: 0.38, y0: 0.03, arch: true }, wall: '#E8DEC8', roof: '#8A3A2A', round: false }); obBox('kennel', 2.92, 4.22, 3.68, 4.98, 0.8); S.props.kennel = { x: 3.3, z: 4.6, h: -90 }; }
  // GD garden: sunflowers along the north fence (z 3.55), a cabbage row (z 4.15), carrot tops (z 4.95), three pumpkins; the kennel stands at the west end
  { const gd = group(ST, 0, 0, 0); for (const x of [3.9, 4.2, 4.5, 4.8, 5.05]) { vball(0.17, '#7E9A5A', x, 0.1, 4.15, gd, [1, 0.8, 1], 10, 7); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; vball(0.12, k % 2 ? '#8AA864' : '#6F8A4A', x + cos(a) * 0.13, 0.07, 4.15 + sin(a) * 0.13, gd, [1, 0.45, 1], 8, 5); } }
    for (let i = 0; i < 9; i++) { const x = 3.9 + i * 0.14; for (let k = 0; k < 4; k++) { const cn = new THREE.ConeGeometry(0.012, 0.2, 3, 1); cn.translate(0, 0.1, 0); cn.rotateZ((k - 1.5) * 0.28); cn.rotateY(i * 1.7); cn.translate(x, 0, 4.95); paint(cn, '#8FA84A'); mesh(cn, VCM, 0, 0, 0, gd).castShadow = false; } }
    { const SUN = V(0.62, 0.18, 0.62).normalize(); const flower = (x, z, hgt, seed) => { const rr = rnd(seed); const lean = 0.18 + 0.12 * rr(); const pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push([x + SUN.x * lean * u * u * hgt * 0.9, hgt * u, z + SUN.z * lean * u * u * hgt * 0.9]); }
        for (let k = 0; k < 6; k++) vrod(pts[k], pts[k + 1], 0.034 - 0.016 * (k / 6), k % 2 ? '#6E7A38' : '#7A8A3E', gd, 6); // thick, slightly mottled stalk
        for (let k = 0; k < 6; k++) { const u = 0.12 + k * 0.13; const p = pts[Math.min(5, Math.floor(u * 6))]; const side = k % 2 ? 1 : -1; const lg = group(gd, p[0], p[1], p[2], k * 1.9 + seed); const lf = vball(0.1 + 0.05 * (1 - u), k % 3 ? '#5E7A32' : '#6E8A3A', side * 0.13, 0, 0, lg, [1.5, 0.12, 1.0], 8, 5); lf.rotation.z = -side * 0.5; }
        const top = pts[6]; const hd = group(gd, top[0], top[1], top[2], 0); hd.rotation.order = 'YXZ'; hd.rotation.y = atan2(SUN.x, SUN.z); hd.rotation.x = -0.3 - 0.2 * rr();
        vcyl(0.1, 0.1, 0.05, '#4A3220', 0, 0, 0.01, hd, 16).rotation.x = PI / 2; vcyl(0.065, 0.065, 0.058, '#33220F', 0, 0, 0.012, hd, 12).rotation.x = PI / 2; vcyl(0.12, 0.12, 0.03, '#6E7A38', 0, 0, -0.03, hd, 14).rotation.x = PI / 2; // dark centre, green back
        for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 18; k++) { const a = k / 18 * PI * 2 + ring * 0.17; const R0 = ring ? 0.135 : 0.115; const pet = vbx(0.045 - ring * 0.006, 0.12 - ring * 0.012, 0.008, ring ? '#E89A10' : '#F2B820', cos(a) * R0, sin(a) * R0, ring ? -0.004 : 0.004, hd); pet.rotation.z = a + PI / 2; }
        ob('sunflower' + seed, x, z, 0.12, hgt, { low: false }); };
      for (const [x, z, h, sd] of [[4.4, 3.65, 1.9, 11], [3.8, 3.65, 1.45, 12], [5.0, 4.4, 1.15, 13], [4.8, 3.75, 1.7, 14], [5.05, 3.85, 2.05, 15], [4.62, 3.95, 1.35, 16], [3.3, 3.7, 1.35, 17], [4.1, 3.8, 1.6, 18]]) flower(x, z, h, sd); }
    for (const [x, z, r, c] of [[4.4, 5.25, 0.15, '#E8832A'], [4.8, 5.3, 0.12, '#D86A1E'], [3.5, 3.9, 0.13, '#F09A38']]) pumpkin(gd, x, z, r, c); }
  const flora = createFlora({ ...ctx, free: freeF });

  // ---------------------------------------------------------------- the north yard (round bales, haystacks, tractor, sacks, cart, scarecrow, pumpkin patch, silo), the ice-cream stall, Granny's minibus, the village
  buildYardProps(G, ST, { ground: ground62, ob, obBox, R });
  iceCreamStall(ST, G, { ob, obBox }); S.props.stall = { x: -1.6, z: 6.45, h: 90, counterTop: 0.62, rack: V(-1.45, 0.62, 6.2) };
  const bus = buildBus(G, { R }); S.bus = bus; for (const b of bus.support) SUPPORTS.push(b); obBox('bus', -0.9, 6.975, 2.5, 8.525, 1.8, 0, { low: false, door: [0.55, 1.35] });
  const village = buildVillage(ST, G, { ground: ground62, ob, obBox, R, extra: [{ id: 'FH', x: 8.8, z: 4.5, w: 5.8, d: 2.0, wall: 2.5, ridge: 4.1, wallC: '#F1ECE0', roof: 'tile', roofC: '#A8362A', door: '#A8362A', shut: '#A8362A', hd: 180, bare: true }] }); S.village = village;
  // the farmhouse porch (north front, paddock side): deck, two posts, a red shed roof, rail
  { const pg = group(ST, 8.8, 0, 3.3, 0); vbx(2.6, 0.15, 0.42, '#CFCBC0', 0, 0.075, 0, pg); for (const sx of [-1.2, 1.2]) vbx(0.1, 2.15, 0.1, '#F6F2E6', sx, 1.2, -0.12, pg); vbx(2.4, 0.05, 0.05, '#F6F2E6', 0, 0.7, -0.2, pg); const pr = vbx(2.9, 0.06, 0.62, '#A8362A', 0, 2.3, -0.12, pg); pr.rotation.x = -0.12; }
  ob('farmhousePorch', 8.8, 3.1, 1.3, 2.2, { low: true });

  // ---------------------------------------------------------------- trees (their trunks go into OBSTACLES first, so grass and flowers keep clear)
  S.trees = buildTrees(G, ctx);
  S.leafLitter = buildLeafLitter(G, ctx, [[3.4, -3.7, 2.4, 70], [9.8, -1.6, 3.4, 120], [12.9, 2.2, 3.2, 110], [-11.4, 2.0, 2.6, 80], [15.0, -6.5, 1.8, 50], [-8.4, 4.2, 2.4, 70], [14.6, 7.6, 2.4, 60], [-7.0, -13.6, 3.6, 90], ...litter]);
  S.falling = buildFallingLeaves(G, 60, [-14, -12, 16, 12]);

  // ---------------------------------------------------------------- bake the static kit; then ground cover (needs OBSTACLES complete): grass, flowers, far trees
  bake(ST, G, { lookX: 1, lookZ: 2, far: 30 });
  S.grass = buildGrass(G, ctx, 7000, [[-26, -24, 30, 8, 1], [-22, 8, 30, 40, 0.15]]);
  flora.drift(-6.0, 4.3, 3.2, 1.2, 70, ['daisy', 'daisy', 'clover']); flora.drift(3.1, -3.3, 3.0, 3.0, 60, ['clover', 'clover', 'daisy']); flora.drift(-4.6, 1.3, 3.4, 2.6, 40, ['daisy', 'cosmos']); flora.drift(7.6, 1.4, 3.5, 1.2, 25, ['daisy', 'clover']);
  flora.bed(2.5, 3.5, 5.1, 3.9, 10, { cosmos: 0.4, daisy: 0.2, lupin: 0.2, clover: 0.2 });
  S.flowers = flora.finish(G);
  { const Rf = rnd(6262); const spots = []; const ok = (x, z) => hypot(x - 6, z - 6) > 30 && !(x > -10 && x < 30 && z > 8 && z < 42) && laneD(x, z) > 4;
    const place = (n, kind, vari, rMin, rMax) => { let k = 0, tries = 0; while (k < n && tries++ < n * 30) { const a = Rf() * PI * 2, r = rMin + Rf() * (rMax - rMin); const x = 6 + cos(a) * r, z = 6 + sin(a) * r; if (!ok(x, z)) continue; spots.push([x, z, 0.8 + Rf() * 0.8, kind, vari(Rf)]); k++; } };
    place(46, 'maple_fire', () => 0, 32, 110); place(30, 'maple_red', () => 0, 32, 100); place(40, 'oak_fall', () => 0, 32, 100); place(34, 'beech_copper', () => 0, 32, 100); place(34, 'birch_gold', () => 0, 32, 100); place(40, 'lime', () => 0, 32, 90);
    for (let c = 0; c < 22; c++) { const a = Rf() * PI * 2, r = 40 + Rf() * 70; const cx = 6 + cos(a) * r, cz = 6 + sin(a) * r; if (!ok(cx, cz)) continue; const n = 3 + floor(Rf() * 4); for (let k = 0; k < n; k++) { const x = cx + (Rf() - 0.5) * 6, z = cz + (Rf() - 0.5) * 6; if (ok(x, z)) spots.push([x, z, 0.7 + Rf() * 1.1, 'pine', floor(Rf() * 3)]); } } // dark pine clusters of three different shapes
    S.farTrees = buildFarTrees(G, { ground: terrainH, R: Rf }, spots); S.farTreeCount = spots.length; }

  // ---------------------------------------------------------------- marks and anchors (V2-CONTRACT layout)
  const mk = (x, z, h = 0, extra = {}) => ({ x, z, h, y: ground62(x, z), ...extra });
  S.marks = {
    G0: mk(0, 5.0, 180), GT: mk(0, 5.6, 0), LN: mk(0, 9.5, 0), YD: mk(0, 2.5, 0), VL: mk(0, 13, 0), BUS: mk(0.8, 7.75, 90, { y: 0.18 }), STALL: mk(-1.6, 6.45, 90), CONE_HANDOVER: { x: -0.75, y: 0.7, z: 6.25, h: 0 }, RAMP_FOOT: mk(0.95, 6.1, 0), DOOR_HANDLE: { x: 1.3, y: 0.95, z: 6.96, h: 0 },
    CM: mk(-6.0, 4.3, 0), TG: mk(-2.0, 4.75, 0), DAISY_FEED: mk(-2.55, 4.05, 0), COW_GAP: mk(-2.35, 4.15, 90), PD: { x: POND.cx, z: POND.cz, y: POND.y, h: 0 },
    DH: mk(DH.x, DH.z, DH.h), DH_DOOR: mk(RAMP.x, RAMP.z, DH.h, { y: 0.05 }), RAMP_TOP: mk(RAMP.x, RAMP.z, DH.h, { y: RAMP.y0 }), RAMP_END: mk(-5.05, 0.25, DH.h), RAMP_WATER: { x: -4.93, z: 0.35, y: POND.y, h: DH.h }, LP: { x: -4.4, z: 1.0, y: POND.y, h: 0 },
    SP: mk(-1.2, -2.0, 0), MD: mk(-1.0, -1.8, 0), PH: mk(-2.3, -3.0, 30), PH_DOOR: mk(-2.3 + sin(rad(30)) * 0.5, -3.0 + cos(rad(30)) * 0.5, 30), HY: mk(-2.35, -1.2, 0), TP: mk(0.55, -0.05, 0), TROUGH: mk(0.15, -1.4, 0),
    HL: mk(3.1, -3.3, 0), T1: mk(3.4, -3.7, 0), R1: mk(3.9, -4.1, 80, { seat: ground62(3.9, -4.1) + 0.25 }),
    PK: mk(7.6, 1.4, 0), FOAL_LOOP: { x: 7.6, z: 1.4, y: 0, h: 0, rx: 2.9, rz: 1.1 }, O1: mk(9.8, -1.6, 0), O2: mk(12.9, 2.2, 0), FR: { x: 3.45, z: 2.1, y: 0.62, h: 90 },
    GD: mk(3.8, 4.5, 0), GG: mk(2.4, 3.6, 0, { openAt: 150.6, shutAt: 153.6 }), KN: mk(3.3, 4.6, -90), KN_DOOR: mk(2.92, 4.6, -90), FH: mk(8.8, 4.5, 180), FH_DOOR: mk(8.8, 3.5, 180),
    BN: mk(-3.0, -8.2, 0), SILO: mk(0.4, -8.8, 0), WP: mk(6.6, -7.6, 0), TRACTOR: mk(-0.6, -5.3, -70), LS: { x: 6, z: 6, y: 0, h: 0 },
    GATE_E: { x: 0.8, z: GZ, y: 0, h: 0 }, GATE_W: { x: -0.8, z: GZ, y: 0, h: 0 },
  };
  S.stations = { // child group centres [x, z, heading deg] (slots 0.55 m apart, contract layout)
    S1: [-1.75, 4.0, -75], S2: [-2.1, 1.9, -100], S3: [-0.95, 0.4, 180], S4: [1.2, 0.55, 150], S5: [2.3, 2.3, 90], S6: [1.75, 4.0, 75], S7: [0.1, 4.6, 0], S8: [-0.3, 6.35, -70],
  };
  S.doorways = { duckHouse: S.marks.DH_DOOR, kennel: S.marks.KN_DOOR }; S.draw = { note: 'budget <= 700 draw calls, <= 3 M triangles' };
  // the stage's ground: the pure terrain + supports (bus floor, hut floor), plus the minibus ramp surface while it lies on the ground (needs set.update(t) before the pose reads ground)
  S.curT = 0; S.ground = (x, z) => { let y = ground62(x, z); if (S.curT < 206.6 && S.bus.rampK(S.curT) > 0.6) y = max(y, S.bus.rampH(x, z)); return y; };
  S.supports = SUPPORTS; S.ground62 = ground62; S.rampH = (x, z) => S.bus.rampH(x, z);

  // ---------------------------------------------------------------- song time: everything that changes
  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  S.update = (t) => {
    S.curT = t; skyObj.update(t); const sk = skyObj.state; S.trees.update(t); S.grass.update(t); S.falling.update(t); S.bus.update(t); S.village.update(t, windAt(t)); S.waterFx.update(t);
    const mul = clamp(0.2 + lum(sk.horizon) * 0.78, 0.5, 0.97); ridges.forEach((r, i) => { r.m.material.color.setRGB(mul, mul, mul).lerp(sk.horizon, 0.1 + 0.12 * i); });
    // letters bounce (scale 1.25) on every E-I-E-I-O syllable; the slowed last group (195.36-198.88) swells one by one and its glow holds to the end of the line

    for (const L of letters) { let b = 0, gl = 0; for (let g = 0; g < LET_T.length; g++) { const s0 = LET_T[g][L.j]; if (t < s0 - 0.05 || t > LET_E[g][4] + 3) continue; if (g === LET_T.length - 1) { const e0 = LET_E[g][L.j]; b = max(b, bump(t, s0, e0 - s0)); gl = max(gl, up(t, s0, 0.2) * (1 - up(t, 198.9, 1.6))); } else { b = max(b, bump(t, s0, 0.34)); gl = max(gl, 0.55 * bump(t, s0, 0.55)); } }
      L.g.scale.setScalar(1 + 0.25 * b); L.gl.material.opacity = 0.7 * gl; L.gl.visible = gl > 0.002; }
    const gg = up(t, 150.6, 0.8); if (S.props.gardenGate) S.props.gardenGate.group.rotation.y = -(PI / 2) + (PI / 2) * gg; // the garden gate swings inward (east) 150.6-151.4, before Patch leaves (user: "coming out when the fence is closed")

    const dk = S.props.duckDoor; dk.panel.position.y = dk.lift * up(t, dk.slide[0], dk.slide[1] - dk.slide[0]);
    // windpump: 0.4 rev/s, 1.2 rev/s in the gust 136.9-139.5 (continuous angle)
    S.windpump.wheel.rotation.z = -pumpRevs(t) * PI * 2;
    // water: slow ripple drift, glints +-30 % at 1.2 Hz; lily pads bob; mud and puddle rings

    T.ripple.offset.set((t * 0.018) % 1, (t * 0.03) % 1); T.ripple2.offset.set((-t * 0.02) % 1, (t * 0.015) % 1); S.waterGlintM.opacity = 0.16 * (1 + 0.3 * sin(t * PI * 2 * 1.2)); waterM.emissiveIntensity = 0.12 + 0.03 * sin(t * 0.7);
    S.props.lilyPads.group.position.y = POND.y + 0.004 * sin(t * 1.3); S.props.lilyPads.group.rotation.y = 0.04 * sin(t * 0.4);
    for (const r of rings) { const k = r.kind; let ph = -1, op = 0; if (k.loop) { ph = ((t / k.period + k.ph) % 1 + 1) % 1; op = 0.4 * (1 - ph) * smooth(ph / 0.1); } else { const u = (t - k.burst) / k.dur; if (u >= 0 && u <= 1) { ph = u; op = 0.55 * (1 - u) * smooth(u / 0.08); } }
      r.m.visible = ph >= 0 && op > 0.002; if (r.m.visible) { r.m.scale.setScalar(r.size * (0.18 + 0.82 * ph)); r.m.material.opacity = op; } }
  };
  { const gp = new THREE.Group(); gp.position.set(2.4, 0, 3.6); gp.rotation.y = -PI / 2; G.add(gp); const m = new THREE.Mesh(mergeG([...[0.1, 0.22, 0.34, 0.46].map((y) => boxG(0.7, 0.035, 0.03, 0.35, y, 0, '#F2EFE6')), ...Array.from({ length: 6 }, (_, i) => boxG(0.05, 0.5, 0.02, 0.05 + i * 0.12, 0.27, 0.02, '#F6F4EE'))]), VCM); m.castShadow = true; gp.add(m); S.props.gardenGate = { group: gp, hinge: V(2.4, 0, 3.6), openAt: 150.6, shutAt: 153.6 }; }
  S.update(0);
  return S;
}
