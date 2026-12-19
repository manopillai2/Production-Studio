// Episode 61 "Away in a Manger" (The Garden Children): the world of PLAN.md 2.5. Opt-in (setting.manger61). Copy patterns of Manger58Set.js / Xmas57Set.js (never edited).
// A flowering hillside garden with a well, a flowered yard behind a fence, a stream and a stone bridge, the re-dressed stable, a painted village on the terraces (the inn,
// nine sandstone houses with shutters), far Bethlehem and layered lavender hills. Colour comes from SURFACES; the set adds only small warm points (lamps) and no coloured lights.
// Everything that changes is a pure function of song time (update(t)); update() never moves, shows or hides a prop GROUP the stage owns (it changes materials, child nodes, lantern glass, shutters).
// Metres, y up, +x east, +z south (main camera side). Heading 0 faces +z, 90 = +x. PLAN.md 2.5 coordinates are exact; PLAN-C 4c budget: <= 600 draw calls, ~2.5 M triangles.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, M, tm, VCM, VCM2, mesh, vmesh, ball, cyl, vcyl, vball, vtorus, torus, rod, vrod, group, bx, vbx, bake, paint, strands, STRAW_M, onBox, segDist, tintGeo, lump, glowSprite } from './Manger61Tex.js';
import { buildSky, buildFireflies, CUES, STAR, skyAt } from './Manger61Sky.js';
import { buildHayBales, buildHayTop } from './Manger61HayBed.js'; // v2e-hay: the hay-bale bed (no wooden manger)
import { createFlora, buildGrass, buildStreamPlants, buildTrees, buildHillAlmonds, bougainvillea, buildShrubs } from './Manger61Flora.js'; // v2b-flora: buildShrubs

export { CUES, skyAt };
const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp, atan2 } = Math;

// ------------------------------------------------------------------ terrain: flat terrace, west terraces, north wheat and olive terraces, east hills, the stream channel
const TERRACE = { x0: -12, x1: 9, z0: -11, z1: 9 };
const taper = (d, k1, lim, k2) => (d <= lim ? k1 * d : k1 * lim + k2 * (d - lim));
const outside = (x, z) => hypot(max(0, TERRACE.x0 - x, x - TERRACE.x1), max(0, TERRACE.z0 - z, z - TERRACE.z1));
function baseH(x, z) {
  let h = 0;
  if (x < TERRACE.x0) h += taper(TERRACE.x0 - x, 0.25, 24, 0.1); // y = 0.25 (-12 - x): 3 at x -24
  if (z < -12) h += taper(-12 - z, 1 / 3, 18, 0.12); // 6 at z -30
  if (z > TERRACE.z1) h += taper(z - TERRACE.z1, 0.09, 30, 0.03); // the village rise to the south-west (SH3 y 3.2, V y 2.0 at z 20)
  if (x > TERRACE.x1) { const d = x - TERRACE.x1; h += smooth(d / 38) * 7.5 * (0.75 + 0.25 * sin(z * 0.045 + 1.1) * cos(x * 0.03)) + 0.03 * d; } // rolling green and gold hills
  const o = outside(x, z); if (o > 0) h += smooth((o - 24) / 40) * 1.2 * (sin(x * 0.11 + 0.4) * cos(z * 0.09 - 0.8) + 0.5 * sin(x * 0.23 - z * 0.17)); // soft rolling noise, never on the terrace
  return h;
}
// the stream (SR): Catmull-Rom through the PLAN.md 2.5 centreline (+ tails), dense polyline
const SR_KEYS = [[-5.9, -24], [-6.3, -18], [-6.6, -12], [-7.0, -4], [-7.3, 1.2], [-7.9, 8], [-8.6, 16], [-9.1, 22], [-9.6, 28]];
const SP = (() => { const out = []; const P = SR_KEYS; for (let i = 0; i < P.length - 1; i++) { const p0 = P[max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[min(P.length - 1, i + 2)]; const L = hypot(p2[0] - p1[0], p2[1] - p1[1]); const n = Math.ceil(L / 0.25);
  for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u; const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3); out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } } out.push(P[P.length - 1]); return out; })();
const streamDist = (x, z) => segDist(x, z, SP);
const STREAM = { pts: SP, dist: streamDist, samples(step, z0, z1) { const o = []; let acc = 0; for (let i = 1; i < SP.length; i++) { const [ax, az] = SP[i - 1], [bx2, bz] = SP[i]; const L = hypot(bx2 - ax, bz - az); acc += L; if (acc >= step && az >= z0 && az <= z1) { acc = 0; o.push([bx2, bz, -(bz - az) / L, (bx2 - ax) / L]); } } return o; } };
const carve = (x, z) => { const d = streamDist(x, z); if (d > 1.1) return 0; return 0.34 * (1 - smooth(d / 1.05)) * smooth((z + 15) / 1.6) * (1 - smooth((z - 24) / 1.6)); };
// the bridge (BR): centre (-7.3,1.2), axis heading 130, deck 2.2 wide x 2.4 long at y 0.12, 1.2 m ramps (10 %), kerbs 0.25
const BR = { x: -7.3, z: 1.2, h: 130, W: 2.2, L: 2.4, ramp: 1.2, top: 0.12, kerb: 0.25 };
const BAX = { a: [sin(rad(BR.h)), cos(rad(BR.h))], p: [cos(rad(BR.h)), -sin(rad(BR.h))] };
const bridgeUV = (x, z) => { const dx = x - BR.x, dz = z - BR.z; return [dx * BAX.a[0] + dz * BAX.a[1], dx * BAX.p[0] + dz * BAX.p[1]]; };
// fix (clipping gate 17 Dec, soles 2-2.9 cm into the ramp stone at its foot and at the deck edge): a rigid sole rests on the HIGHEST point under it,
// so the walkers' height on the ramps is the stone profile FOOT (0.10 m) nearer the deck (+1 cm on a 10 % ramp); deck and terrace unchanged.
const FOOT = 0.10;
function bridgeY(x, z) { const [u, v] = bridgeUV(x, z); const au = max(0, abs(u) - FOOT), av = abs(v); if (au > BR.L / 2 + BR.ramp || av > BR.W / 2 + 0.1) return 0; const hu = au <= BR.L / 2 ? BR.top : BR.top * (1 - (au - BR.L / 2) / BR.ramp); return hu * (1 - smooth((av - BR.W / 2) / 0.1)); }
// the stable floor dressing is part of the floor the feet stand on (same rectangles and heights as the stage's max() in Manger61.js, so nothing is added twice):
// rug RG (top 8.6 mm, woven pile) 14 mm, straw bed and loose straw (strands top 12 mm) 8 mm
const floorDress = (x, z) => (x > -1.6 && x < 1.8 && z > -7.6 && z < -5.2 ? 0.014 : x > -4.0 && x < 4.0 && z > -8.5 && z < -3.5 ? 0.008 : 0);
/** walkers' ground: the flat terrace is y 0; the stable straw/rug floor; the bridge deck +0.12 with 10 % ramps; terraces and hills outside (the stream channel is NOT carved here: nobody walks in it) */
export const ground61 = (x, z) => max(baseH(x, z), bridgeY(x, z), floorDress(x, z));

// ------------------------------------------------------------------ the set
export function buildManger61() {
  const G = new THREE.Group(); G.name = 'manger61'; const R = rnd(61);
  const ST = new THREE.Group(); // static kit, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground61, skyAt, STREAM, BRIDGE: BR, TERRACE };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });

  // ---------------------------------------------------------------- routes (PLAN.md 2.6 / 2.7): flowers keep off them, cap at 0.3 m near them, and the garden path is painted along them
  const BRP = [BR.x, BR.z];
  const LANES = [
    [[-8.6, 4.2], BRP, [-5.25, 0.05], [-0.10, -2.45], [1.65, -4.6], [1.65, -6.9], [0.95, -6.9]], [[-10.4, 2.95], BRP, [-4.95, -0.45], [-0.65, -2.6], [1.65, -4.6], [1.65, -5.9], [1.10, -6.2]],
    [[-9.2, 3.45], BRP, [-4.65, -0.95], [-1.2, -2.8], [-1.55, -4.7], [-1.05, -6.2]], [[0.35, -7.1], [1.55, -7.4], [1.65, -6.3], [1.65, -4.6], [0.5, -3.75]],
  ];
  const laneDist = (x, z) => { let d = 1e9; for (const l of LANES) d = min(d, segDist(x, z, l)); return d; };
  const PATHS = [[[-11.0, 4.4], [-9.2, 3.5], [-8.0, 2.4], BRP, [-6.4, 0.6], [-5.2, 0.0], [-4.4, -0.4]], [[-4.4, -0.4], [-2.2, -1.6], [-0.2, -2.8], [0.1, -3.7]], [[-10.0, 6.5], [-9.4, 4.6]]];
  const pathDist = (x, z) => { let d = 1e9; for (const p of PATHS) d = min(d, segDist(x, z, p)); return d; };
  const YARD = [-4.4, -3.2, 5.0, 2.0];
  const free = (x, z, m = 0.5) => {
    if (onBox(x, z, -4.9 - m, -9.2 - m, 4.9 + m, -3.0 + m)) return false; // the stable and its front apron
    if (onBox(x, z, YARD[0] - 0.02, YARD[1], YARD[2] + 0.02, YARD[3] + 0.02)) return false; // the yard (beds are outside the fence)
    if (streamDist(x, z) < 1.0 + m) return false;
    if (hypot(x + 10, z - 4.4) < 1.3 + m) return false; // the well
    if (onBox(x, z, -11.9, 1.4, -9.3, 3.0)) return false; // garden wall and basket stand
    if (onBox(x, z, -9.1, 4.55, -7.7, 5.25)) return false; // anemone bed AB (planted by hand)
    if (onBox(x, z, -18.0 - m, 4.5 - m, -12.0 + m, 10.0 + m)) return false; // the inn
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    return true;
  };
  const ctx = { ground: ground61, ob, obBox, free, laneDist, pathDist, stream: STREAM, R };

  // ---------------------------------------------------------------- textures and materials (one tile = 1 m)
  const T = { sand: TEX.sandstoneTex(), rough: TEX.roughStoneTex(), plaster: TEX.plasterTex(), wood: TEX.woodTex(41), woodD: TEX.woodTex(43, [96, 80, 64]), plank: TEX.plankTex(), thatch: TEX.thatchTex(), straw: TEX.strawTex(), ground: TEX.groundTex(), weave: TEX.weaveTex(91),
    hang: TEX.rugTex(95), ripple: TEX.rippleTex() };
  T.ripple.repeat.set(1, 1);
  const mat = { sand: tm(T.sand), rough: tm(T.rough), plaster: tm(T.plaster, { vertexColors: true }), wood: tm(T.wood), woodD: tm(T.woodD), plank: tm(T.plank), thatch: tm(T.thatch, { roughness: 1 }), straw: tm(T.straw, { roughness: 1 }), weave: tm(T.weave, { roughness: 0.95 }), hang: tm(T.hang, { roughness: 0.95, side: THREE.DoubleSide }) };
  const oak = mat.wood, oakD = mat.woodD, iron = M('#3A3A44', { roughness: 0.5, metalness: 0.5 });
  const winGlass = new THREE.MeshStandardMaterial({ color: '#e6dcc0', roughness: 0.3, emissive: '#ffd9a0', emissiveIntensity: 0.5 });
  const stoneC = '#D9CFBF', stoneD = '#BFB4A2';

  // ---------------------------------------------------------------- sky, stars, moon, sun, the Star, beam, sparkles, fireflies (Manger61Sky.js)
  const skyObj = buildSky(G, R); S.sky = skyObj; S.star = skyObj.star; S.STAR = STAR;
  const ff = buildFireflies(G); S.fireflies = ff;

  // ---------------------------------------------------------------- terrain: non-uniform grid (0.5 m where people are, coarser outside) painted with vertex colours
  const axis = (a, b, step, extra = []) => { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };
  const merge = (...arrs) => [...new Set(arrs.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = merge(axis(-190, -30, 4), axis(-30, -16, 1), axis(-16, 11, 0.5), axis(11, 30, 1), axis(30, 190, 4));
  const ZS = merge(axis(-190, -30, 4), axis(-30, -14, 1), axis(-14, 12, 0.5), axis(12, 30, 1), axis(30, 190, 4));
  const gold = col('#D5C46C'), greenE = col('#8FBF5A'), lawn = col('#7DBA5A'), lawn2 = col('#8FAE6A'), wheat = col('#A5CC6A'), oliveC = col('#8FAE6A'), earth = col('#D8CEBC'), pathC = col('#DDD2C2'), wallC = col('#C8BCAA'), sandy = col('#E0D2BC'), far = col('#A6A8D8'), mossC = col('#5E8A5A'), bedC = col('#B9BCA6');
  const terr = (() => { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); const t = col('#000'); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      const x = XS[i], z = ZS[j]; const y = baseH(x, z) - carve(x, z); pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3;
      const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(lawn).lerp(lawn2, n * 0.7);
      if (x > TERRACE.x1) t.copy(greenE).lerp(gold, clamp(0.25 + smooth((x - 9) / 60) * 0.7 + 0.3 * (n - 0.5), 0, 0.9)); // green and gold hills
      if (z < -12) { const band = floor((-12 - z) / 3.5) % 2; t.copy(band ? oliveC : wheat).lerp(wallC, exp(-pow2(((-12 - z) % 3.5) / 0.12)) * 0.7); } // olive and green-wheat terraces with stone lines
      if (x < TERRACE.x0) { const d = TERRACE.x0 - x, band = floor(d / 4) % 2; t.copy(band ? lawn2 : wheat).lerp(sandy, smooth((d - 3) / 6) * 0.55).lerp(wallC, exp(-pow2((d % 4) / 0.14)) * 0.6); } // terraces: green, sandy, stone-walled
      if (z > TERRACE.z1 && x > TERRACE.x0) t.lerp(greenE, 0.3);
      const dY = 1 - smooth((max(abs(x - 0.3) - 4.7, abs(z + 0.6) - 2.6) + 0.15) / 0.45); if (dY > 0) t.lerp(earth, dY * 0.95); // packed earth of the yard
      const ap = 1 - smooth((max(abs(x) - 4.6, abs(z + 3.6) - 0.5) + 0.2) / 0.5); if (ap > 0) t.lerp(earth, ap * 0.9); // the stable apron
      const pd = pathDist(x, z); if (pd < 1.3) t.lerp(pathC, (1 - smooth((pd - 0.5) / 0.7)) * 0.9); // the garden path
      const wd = hypot(x + 10, z - 4.4); if (wd < 1.9) t.lerp(pathC, (1 - smooth((wd - 1.1) / 0.8)) * 0.9); // cobbles round the well
      const sd = streamDist(x, z); if (sd < 1.9) t.lerp(mossC, (1 - smooth((sd - 0.7) / 1.2)) * 0.45); if (sd < 0.62) t.lerp(bedC, 0.8);
      const fr = smooth((hypot(x, z + 5) - 70) / 120); if (fr > 0) t.lerp(far, fr * 0.7); // aerial perspective toward the lavender hills
      cl[k * 3] = t.r; cl[k * 3 + 1] = t.g; cl[k * 3 + 2] = t.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  function pow2(v) { return v * v; }
  { const m = new THREE.Mesh(terr, tm(T.ground, { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'manger61_terrain'; G.add(m); S.terrainTris = terr.index.count / 3; }

  // layered hills: four lavender MeshBasic rings (aerial perspective in colour), tinted by the sky each frame
  const ridges = [];
  for (let L = 0; L < 4; L++) { const Rr = 215 + L * 32, base = [26, 36, 48, 60][L]; const N = 240, pos = [], colr = [], idx = []; const c0 = col(['#8FB09C', '#8FA4CE', '#9A9ED6', '#AAA6DE'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = base + 0.45 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -4, z, x, h, z); colr.push(c0.r * 0.9, c0.g * 0.9, c0.b * 0.9, c0.r, c0.g, c0.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `manger61_hills${L}`; G.add(m); ridges.push({ m, base: c0 }); }

  // ---------------------------------------------------------------- stream: teal water ribbon at y -0.15 (live reflections come from the direction's envAt), banks of pebbles and reeds
  // depth: vertex colours run light aqua at the banks to deep teal in the middle (3 verts per cross-section), ripples multiply on top (draft-1: flat saturated cyan band)
  const waterM = new THREE.MeshStandardMaterial({ map: T.ripple, color: '#FFFFFF', vertexColors: true, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.93, emissive: '#0B3F4A', emissiveIntensity: 0.12 });
  // fix (clipping gate 17 Dec: feet, shins and thighs on the bridge and the banks "25 cm under the water"): (1) the water level follows the TERRAIN (baseH), not the
  // walkers' ground, so it no longer rises to -0.03 under the bridge deck (it runs at -0.15 through the solid bridge, 27 cm under the deck top);
  // (2) the ribbon is cut into 2 m pieces (8 cross-sections; odd pieces 1 mm lower so the pieces never weld): one 38 m CURVED open sheet was closed by the
  // gate with a fan to its mean point, a false lid up to 0.4 m over the deck and both banks. Each piece is short and straight, so it reads as the thin sheet it is.
  { const pts = SP.filter((p) => p[1] >= -14 && p[1] <= 24); const pos = [], uv = [], idx = [], wc = []; const cBank = col('#8FD9D2'), cMid = col('#1B7F8C'), cc = col('#000000'); let acc = 0;
    const PIECE = 8; const sec = []; // per cross-section: [x, z, u, colour] x 3
    pts.forEach((p, i) => { const q = pts[min(i + 1, pts.length - 1)], o = pts[max(i - 1, 0)]; let tx = q[0] - o[0], tz = q[1] - o[1]; const l = hypot(tx, tz) || 1; tx /= l; tz /= l; if (i) acc += hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const row = []; for (const s of [-1, 0, 1]) { const x = p[0] + -tz * 0.62 * s, z = p[1] + tx * 0.62 * s; const k = abs(s) < 0.5 ? 0.9 + 0.1 * sin(acc * 1.7) : 0.35 + 0.12 * sin(acc * 2.3 + s); cc.copy(cMid).lerp(cBank, k * (s ? 1 : 0.35)); row.push([x, z, s < 0 ? 0 : s ? 1 : 0.5, acc / 2, cc.r, cc.g, cc.b]); } sec.push(row); });
    let nv = 0;
    for (let i0 = 0, piece = 0; i0 < sec.length - 1; i0 += PIECE, piece++) { const i1 = min(sec.length - 1, i0 + PIECE); const dy = piece % 2 ? -0.001 : 0; const base = nv;
      for (let i = i0; i <= i1; i++) for (const [x, z, uu, vv, r, g, b] of sec[i]) { pos.push(x, baseH(x, z) - 0.15 + dy, z); uv.push(uu, vv); wc.push(r, g, b); nv++; }
      for (let i = 0; i < i1 - i0; i++) for (let k = 0; k < 2; k++) { const a = base + i * 3 + k, b = a + 1, c = a + 3, d = b + 3; idx.push(a, b, c, b, d, c); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); g.setIndex(idx); g.computeVertexNormals();
    const w = new THREE.Mesh(g, waterM); w.receiveShadow = true; w.name = 'manger61_water'; w.renderOrder = 1; G.add(w); S.water = w; }

  // ---------------------------------------------------------------- trees first (their trunks go into OBSTACLES, so grass and flowers keep clear)
  S.trees = buildTrees(G, ctx);

  // ---------------------------------------------------------------- the stable (ST): ep 58 geometry, re-dressed. interior x -4..4, z -8.5..-3.5; walls 0.4; open front to the south
  bx(8.8, 2.3, 0.4, mat.rough, 0, 1.15, -8.7, ST, { off: [0.1, 0.2] }); bx(0.4, 2.3, 5.4, mat.rough, -4.2, 1.15, -6.2, ST, { off: [0.3, 0.1] }); bx(0.4, 2.3, 5.4, mat.rough, 4.2, 1.15, -6.2, ST, { off: [0.6, 0.5] });
  obBox('wallBack', -4.4, -8.9, 4.4, -8.5, 2.3); obBox('wallWest', -4.4, -8.9, -4.0, -3.5, 2.3); obBox('wallEast', 4.0, -8.9, 4.4, -3.5, 2.3);
  for (const sx of [-1, 1]) { const sh = new THREE.Shape(); [[-3.5, 2.28], [-6, 3.36], [-8.9, 2.28]].forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b))); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(sx > 0 ? 4.4 : -4.0, 0, 0); mesh(g, mat.rough, 0, 0, 0, ST); }
  for (let i = 0; i < 26; i++) { const t = i / 26; const side = i % 3; let x, z; if (side === 0) { x = -4.0 + t * 8; z = -8.45; } else if (side === 1) { x = -3.98; z = -8.3 + t * 4.7; } else { x = 3.98; z = -8.3 + t * 4.7; }
    const g = lump(0.2, 1, [1.5, 0.55, 0.8], 500 + i, (c, nx, ny) => c.set('#CFC4AE').multiplyScalar(0.88 + 0.18 * ny), 0.16); const pl = mesh(g, VCM, x, 0.08, z, ST); if (side) pl.rotation.y = PI / 2; } // side-wall stones run ALONG the wall (0.14 m into the room, not 0.3: the cow's rump and hooves) // plinth stones
  for (const x of [-3.9, 3.9]) { bx(0.22, 2.5, 0.22, oak, x, 1.25, -3.6, ST, { vertical: true, ry: x * 0.02 }); ob(`postFront${x < 0 ? 'W' : 'E'}`, x, -3.6, 0.16, 2.5); }
  bx(8.4, 0.22, 0.24, oak, 0, 2.41, -3.6, ST, { off: [0.2, 0.3] }); bx(8.4, 0.12, 0.12, oakD, 0, 2.28, -3.6, ST); // lintel (underside 2.3)
  for (const x of [-2.1, 2.1]) { bx(0.2, 2.3, 0.2, oak, x, 1.15, -7.6, ST, { vertical: true }); ob(`postBack${x < 0 ? 'W' : 'E'}`, x, -7.6, 0.14, 2.3); }
  bx(4.6, 0.18, 0.2, oak, 0, 2.3, -7.6, ST); for (const x of [-2.1, 0, 2.1]) bx(0.14, 0.16, 4.2, oakD, x, 2.3, -5.6, ST, { off: [x, 0] });
  bx(9.0, 0.16, 0.16, oak, 0, 3.22, -6.0, ST); // ridge beam (the ridge roll tops at y 3.6 along x at z -6.0)
  const sl = atan2(1.2, 2.8); const slabW = 3.25;
  for (const s of [1, -1]) { const mid = V(0, 3.0, -6.0 + s * 1.5 + s * 0.05).addScaledVector(V(0, cos(sl), s * sin(sl)), -0.14); const m = bx(9.6, 0.3, slabW, mat.thatch, 0, mid.y, mid.z, ST, { off: [s * 0.3, 0.1] }); m.rotation.x = s * sl; }
  { const g = new THREE.CylinderGeometry(0.2, 0.22, 9.7, 10); g.rotateZ(PI / 2); mesh(g, mat.thatch, 0, 3.64, -6.0, ST); }
  for (const s of [1, -1]) for (let i = 0; i < 46; i++) { const x = -4.7 + i * 0.205 + (R() - 0.5) * 0.04; const zE = -6.0 + s * (2.8 + 0.18 + R() * 0.1), yE = 2.4 - 0.22 - R() * 0.06; const m = bx(0.2, 0.08, 0.34, mat.thatch, x, yE, zE, ST, { off: [R(), R()] }); m.rotation.x = s * sl * 1.02; m.rotation.y = (R() - 0.5) * 0.1; }
  for (const s of [1, -1]) for (let i = 0; i < 10; i++) { const x = -4.2 + i * 0.93; const c = V(0, 3.0 - 0.14, -6.0 + s * 1.5).addScaledVector(V(0, cos(sl), s * sin(sl)), -0.2); bx(0.1, 0.12, 3.0, oakD, x, c.y, c.z, ST).rotation.x = s * sl; } // rafters
  { const wy = 1.78; bx(0.1, 0.46, 0.46, oakD, 3.97, wy, -5.2, ST); vbx(0.04, 0.34, 0.34, '#1C2238', 3.99, wy, -5.2, ST); for (const s of [-1, 1]) { const sh = vbx(0.04, 0.34, 0.17, '#2FA7A0', 3.92, wy, -5.2 + s * 0.2, ST); sh.rotation.y = s * 0.9; } } // small shuttered window (teal shutters), moved off the hay rack
  bougainvillea(ST); // magenta bougainvillea on the east post, lintel and eave
  // floor: pale straw bed (8 mm), loose straw, the rug (6 mm), hangings, the cow's stall, the lamb's nest, Pepper's basket, the hay stack
  bx(8.0, 0.004, 5.0, mat.straw, 0, 0.002, -6.0, ST, { texel: 1.0 }); // floor layers total <= 12 mm so soles (y 0) are never > 1.2 cm inside the stack (gate: feet vs floor at the rug marks)
   ST.children[ST.children.length - 1].castShadow = false;
  // loose straw keeps 0.3 m inside the straw bed (fix, clipping gate 17 Dec: a 0.5 m strand centred at z -3.6 reached z -3.41, past the bed and its 8 mm floor height, Teo's sole 1.6 cm in it at 92.1 s)
  { const g = strands(700, 7, (r) => { let x, z; do { x = -3.65 + r() * 7.3; z = -8.2 + r() * 4.4; } while (hypot(x + 2.4, z + 4.6) < 0.4 || hypot(x + 2.5, z + 6.9) < 0.5 || (x > -1.7 && x < 1.9 && z > -7.7 && z < -5.1)); return [x, 0.0075, z, 0.25 + r() * 0.2, PI / 2 + (r() - 0.5) * 0.12, r() * 6.28, (r() - 0.5) * 0.12]; }); mesh(g, STRAW_M, 0, 0, 0, ST).castShadow = false; }
  { const rug = bx(3.4, 0.0045, 2.4, mat.hang, 0.1, 0.0063, -6.4, ST, { texel: 0.7 }); rug.castShadow = false; } // RG: flat woven rug under the marks (0.1,0.005,-6.4)
  for (const x of [-2.6, 0.0, 2.6]) { const hp = bx(1.2, 1.5, 0.03, mat.hang, x, 1.45, -8.465, ST, { texel: 0.7, vertical: true }); hp.castShadow = false; bx(1.28, 0.05, 0.05, oakD, x, 2.22, -8.45, ST); } // woven hangings on the back wall
  // CS cow stall: rail along x 2.3 (z -8.4..-7.7, 0.7 high) with a striped cloth over it; hay rack at (3.85,1.2,-6.4)
  for (const z of [-8.4, -7.7]) bx(0.1, 0.7, 0.1, oak, 2.3, 0.35, z, ST, { vertical: true });
  for (const y of [0.34, 0.62]) bx(0.07, 0.07, 0.8, oakD, 2.3, y, -8.05, ST); bx(0.06, 0.22, 0.74, mat.hang, 2.3, 0.62 - 0.02, -8.05, ST, { texel: 0.5 }).castShadow = false;
  obBox('stallRail', 2.22, -8.45, 2.38, -7.65, 0.7);
  { bx(0.5, 0.06, 1.0, oakD, 3.74, 0.96, -6.4, ST); bx(0.04, 0.5, 1.0, oakD, 3.95, 1.2, -6.4, ST); for (let i = 0; i < 6; i++) bx(0.04, 0.46, 0.04, oak, 3.55, 1.2, -6.85 + i * 0.19, ST, { vertical: true }); bx(0.5, 0.05, 0.05, oakD, 3.74, 0.96, -5.9, ST); bx(0.5, 0.05, 0.05, oakD, 3.74, 0.96, -6.9, ST);
    for (const z of [-6.88, -5.92]) bx(0.5, 0.4, 0.04, oakD, 3.74, 1.18, z, ST); bx(0.4, 0.3, 0.9, vcSolid('#CDBE96'), 3.74, 1.12, -6.4, ST); obBox('hayRack', 3.45, -6.95, 4.0, -5.85, 0.55, 0.9); }
  function vcSolid(c) { return M(c); }
  { const st = group(ST, -3.25, 0, -7.95, 0.12); bx(0.82, 0.36, 0.42, mat.straw, 0, 0.18, 0, st, { texel: 0.6 }); bx(0.8, 0.34, 0.4, mat.straw, 0.05, 0.53, 0.01, st, { texel: 0.6 }).rotation.y = 0.08; obBox('hayStack', -3.7, -8.2, -2.8, -7.7, 0.7); }
  // LB: lamb's nest, r 0.45, rim 0.12. The rim is OPEN (100 deg) toward LT, the way the lamb walks out at 186-189 (fix, clipping gate 17 Dec: its legs and
  // belly went 6.2 cm through the closed rim at 187.1-187.8); world angle measured from +x toward +z, gap centred on the walk LB -> LT (49 deg)
  { const nest = group(ST, -2.5, 0, -6.9); const GAP = rad(100), GC = rad(49); const a0 = GC + GAP / 2, arc = PI * 2 - GAP;
    const rg = new THREE.TorusGeometry(0.42, 0.065, 8, 20, arc); rg.rotateZ(a0); const rim = mesh(rg, mat.straw, 0, 0.06, 0, nest); rim.rotation.x = PI / 2; rim.scale.set(1, 1, 1.4);
    for (const a of [a0, a0 + arc]) ball(0.065, mat.straw, cos(a) * 0.42, 0.06, sin(a) * 0.42, nest, [1, 1.4, 1], 10, 7); // rounded rim ends
    mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.04, 20), mat.straw, 0, 0.04, 0, nest);
    const inGap = (a) => { const d = Math.atan2(sin(a - GC), cos(a - GC)); return abs(d) < GAP / 2 + 0.05; };
    nest.add(mesh(strands(200, 17, (r) => { let a; do { a = r() * 6.28; } while (inGap(a)); const d = 0.43 + (r() - 0.5) * 0.08; return [cos(a) * d, 0.1 + r() * 0.04, sin(a) * d, 0.22, PI / 2 + (r() - 0.5) * 0.4, -a + PI / 2 + (r() - 0.5) * 0.8, 0]; }), STRAW_M, 0, 0, 0)).castShadow = false; ob('nest', -2.5, -6.9, 0.5, 0.12, { low: true }); }
  { const kb = group(ST, -2.4, 0, -4.6); const wick = '#C9B07A'; for (let i = 0; i < 5; i++) vtorus(0.225 - i * 0.004, 0.018, i % 2 ? '#BFA46A' : wick, 0, 0.03 + i * 0.045, 0, kb, PI * 2, 18).rotation.x = PI / 2; // KB: wicker basket dia 0.45, rim 0.22
    vcyl(0.2, 0.2, 0.03, '#B49C62', 0, 0.015, 0, kb, 18); kb.add(mesh(lump(0.19, 1, [1, 0.22, 1], 66, (c, nx, ny) => c.set('#D8CCA4').lerp(col('#EFE6C4'), 0.5 + 0.5 * ny), 0.12), VCM, 0, 0.07, 0)); ob('kittenBasket', -2.4, -4.6, 0.26, 0.22, { low: true }); } // hay bed thinned: top ~0.11 m (was 0.215; Pepper's whole body sat 8 cm inside it)
  // manger (M): ep 58 geometry, rim 0.628, hay top 0.70, long axis along x
  // v2e-hay (user 17 Dec: "a platform made of hay, WITHOUT any wood"): stacked straw bales (Manger61HayBed.js); M61_CRIB_OLD=1 (env / globalThis) keeps the ep 58 wooden box
  const HAYBED61 = !(globalThis.M61_CRIB_OLD || (typeof process !== 'undefined' && process.env?.M61_CRIB_OLD === '1'));
  if (HAYBED61) { const hb = buildHayBales(ST, { ground: ground61 }); obBox('manger', +hb.box.min.x.toFixed(3), +hb.box.min.z.toFixed(3), +hb.box.max.x.toFixed(3), +(hb.box.max.z + 0.012).toFixed(3), 0.62); } else // v2e-hay: the obstacle from the bales' bounds (+1.2 cm: the blanket over the front)
  { const m = group(ST, 0, 0, -6.3); const w = oak;
    bx(1.0, 0.04, 0.4, oakD, 0, 0.40, 0, m);
    for (const s of [-1, 1]) { const side = bx(1.1, 0.24, 0.045, w, 0, 0.51, s * 0.255, m, { off: [s * 0.2, 0] }); side.rotation.x = -s * 0.18; const rimb = bx(1.12, 0.05, 0.075, w, 0, 0.6, s * 0.275, m); rimb.rotation.x = -s * 0.06; }
    for (const s of [-1, 1]) { const end = bx(0.045, 0.24, 0.5, w, s * 0.535, 0.51, 0, m); end.rotation.z = s * 0.14; bx(0.075, 0.05, 0.52, w, s * 0.55, 0.6, 0, m); }
    for (const s of [-1, 1]) for (const z of [-1, 1]) { rod([s * 0.4, 0.48, z * 0.19], [s * 0.54, 0.0, z * 0.29], 0.032, oakD, m, 7); }
    for (const s of [-1, 1]) rod([s * 0.47, 0.22, -0.25], [s * 0.47, 0.22, 0.25], 0.02, oakD, m, 6);
    obBox('manger', -0.62, -6.61, 0.62, -5.99, 0.62); }
  // WSh / ESh: gift shelves at the ends of the manger (0.14 x 0.40 and 0.14 x 0.50, 3 cm plank at y 0.50), on two thin legs each
  // fix (clipping gate 17 Dec): the east shelf sits 0.05 m further north (z -6.60..-6.10: the loaf at -6.18 and the posy at -6.42 still on it), its south end was
  // in Pip's forearm as she set the loaf down (4 cm, 155 s); both shelves' legs stand 0.12 m in from the plank ends (Teo's hand met the west shelf's south leg under the toy)
  for (const [nm, x, len, zc] of [['shelfW', -0.69, 0.40, -6.3], ['shelfE', 0.69, 0.50, -6.35]]) { bx(0.14, 0.03, len, oakD, x, 0.485, zc, ST, { texel: 0.5 }); for (const z of [-len / 2 + 0.12, len / 2 - 0.12]) bx(0.03, 0.47, 0.03, oak, x, 0.235, zc + z, ST, { vertical: true }); obBox(nm, x - 0.08, zc - len / 2 - 0.02, x + 0.08, zc + len / 2 + 0.02, 0.5); }
  // LW: two clay lanterns on the back posts at (+-2.1, 1.65, -7.45), light reach <= 2.4 m; warmth on the object only
  const glowM = (c, o = 0) => new THREE.SpriteMaterial({ map: glowSprite.map || TEX.glowTex(), color: c, transparent: true, depthWrite: false, opacity: o, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
  const lanterns = []; // { glass, glow, group }
  const glassMats = {}; const glowMats = {};
  function lantern(x, y, z, { s = 1, color = '#ffd088', gk = 'warm', frame = '#4A4038', body = null } = {}) {
    const fg = group(ST, x, y, z); vcyl(0.075 * s, 0.08 * s, 0.03 * s, frame, 0, 0.015 * s, 0, fg, 12);
    for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; vrod([cos(a) * 0.062 * s, 0.03 * s, sin(a) * 0.062 * s], [cos(a) * 0.062 * s, 0.19 * s, sin(a) * 0.062 * s], 0.0065 * s, frame, fg, 5); }
    vmesh(new THREE.ConeGeometry(0.085 * s, 0.065 * s, 12), body || frame, 0, 0.2225 * s, 0, fg); vcyl(0.012 * s, 0.012 * s, 0.03 * s, frame, 0, 0.268 * s, 0, fg, 6); vtorus(0.03 * s, 0.0055 * s, frame, 0, 0.29 * s, 0, fg, PI * 2, 10);
    if (!glassMats[gk]) { glassMats[gk] = new THREE.MeshStandardMaterial({ color: '#f1e6c8', roughness: 0.25, emissive: color, emissiveIntensity: 0.2, transparent: true, opacity: 0.92 }); glowMats[gk] = glowM(color, 0); }
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * s, 0.056 * s, 0.16 * s, 12), glassMats[gk]); gl.position.set(x, y + 0.11 * s, z); gl.castShadow = false; G.add(gl);
    const sp = new THREE.Sprite(glowMats[gk]); sp.position.set(x, y + 0.12 * s, z); sp.scale.setScalar(0.7 * s); G.add(sp); lanterns.push({ gl, sp, gk }); return { gl, sp };
  }
  // v2-light (user 17 Dec item 7: "warm lantern lighting", "reduce excessive glow around the baby", "make the manger the emotional focal point"):
  // the stable lamps throw a small warm pool (0.45 -> 0.85, reach 2.4 -> 2.9 m: the back wall, Mary's and Joseph's shoulders); the manger light is a
  // small warm-white local light (reach 3.2 -> 2.3 m) with a steady base once the baby lies in the hay, so the manger reads a little brighter than the
  // room; the hay glow and the halo shrink (2.4 x 1.1 -> 1.5 x 0.55, halo 1.1 -> 0.62 m) and dim (update below): no bloom field over the people
  const lamps = [-2.1, 2.1].map((x) => { lantern(x, 1.51, -7.45, { gk: 'stable', color: '#ffd9a0', frame: '#6A5A4C', body: '#C9886A' }); vrod([x, 1.72, -7.52], [x, 1.72, -7.45], 0.01, '#3A3A44', ST); const pl = new THREE.PointLight('#ffe2bf', 0.85, 2.9, 2.0); pl.position.set(x, 1.62, -7.3); G.add(pl); return pl; });
  const mangerLight = new THREE.PointLight('#fff0dc', 0, 2.3, 1.8); mangerLight.position.set(-0.1, 1.15, -6.05); G.add(mangerLight);
  const hayGlow = glowSprite(G, 0, 0.8, -6.3, 1.5, '#fff1dc', 0); hayGlow.scale.set(1.5, 0.55, 1);
  const halo = glowSprite(G, -0.3, 0.86, -6.52, 0.62, '#fff1d8', 0); halo.name = 'manger61_halo'; S.halo = halo; S.hayGlow = hayGlow;
  // v2-light: one warm local light at the garden gate's lantern pair (lemon / violet glass, x -4.4, z -1.3 / 0.5): the children stop there (68-72 s)
  // and Biscuit keeps his station there; on with lantern group 3 (84.31). With the two lamps and the manger light: 4 point lights (PLAN-C 4c)
  const gateLight = new THREE.PointLight('#ffe6c4', 0, 2.6, 2.0); gateLight.position.set(-4.25, 1.2, -0.4); G.add(gateLight);
  // v2-light: warm light pools on the ground under the lanterns (additive decals, no light cost, never solid: userData.noCollide): the lantern's
  // own glass colour mixed half with warm white, so the colour stays on the lantern and its small pool, never over the frame (SCENE-02)
  const poolMats = {}; const pools = [];
  const lightPool = (x, z, r, gk, colour) => { if (!poolMats[gk]) poolMats[gk] = new THREE.MeshBasicMaterial({ map: glowSprite.map || TEX.glowTex(), color: col(colour).lerp(col('#ffe6c4'), 0.5), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), poolMats[gk]); m.rotation.x = -PI / 2; m.position.set(x, ground61(x, z) + 0.03, z); m.userData.noCollide = true; m.name = 'manger61_lightPool'; m.renderOrder = 2; G.add(m); pools.push(m); return m; };
  // props the stage places and the set drives: the hay in the manger, the woven cloth over the south rim, the open gate leaf
  const prop = (name, x, y, z, ry = 0) => { const g = group(G, x, y, z, ry); g.name = `manger61_${name}`; S.props[name] = { group: g }; return S.props[name]; };
  { const p = prop('hayManger', 0, 0.5, -6.3); const g = p.group;
    if (HAYBED61) p.bed = buildHayTop(g); else { // v2e-hay: straw layer with the nest hollow + blanket (the old hay below with M61_CRIB_OLD=1)
    mesh(lump(0.5, 3, [1.0, 0.42, 0.42], 91, (c, nx, ny) => c.set('#cdbf94').lerp(col('#ece2bc'), clamp(0.35 + 0.4 * ny + (R() - 0.5) * 0.3)), 0.12), VCM, 0, 0.03, 0, g);
    // 17 Dec (last 3): strand #451 (and its neighbours on her path) stood up through Mary's left palm as she reaches over the hay at
    // 21.96-22.04 s (gate 1.9 cm); they are laid flat on the hay bed at the same spot (same random draws, so every other strand stays
    // where it was; the bed stays full)
    const CRIB_NEW = !(globalThis.M61_CRIB_OLD || (typeof process !== 'undefined' && process.env?.M61_CRIB_OLD === '1')); // v2d-crib: soft layered hay, no spiky sticks (M61_CRIB_OLD=1: the old 650 strands)
    if (CRIB_NEW) { for (const [sx, sz, y, k, seed] of [[0.92, 0.36, 0.075, 0.46, 191], [0.7, 0.3, 0.11, 0.4, 192]]) mesh(lump(k, 3, [sx / k * 0.5, 0.18, sz / k * 0.5], seed, (c, nx, ny) => c.set('#d9c48a').lerp(col('#f1e4b4'), clamp(0.4 + 0.45 * ny + (R() - 0.5) * 0.15)), 0.05), VCM, 0, y, 0, g); // v2d-crib: two soft rounded layers
      g.add(mesh(strands(110, 94, (r) => { const u = r() * 6.28, d = sqrt(r()) * 0.9; const x = cos(u) * d * 0.46, z = sin(u) * d * 0.18; return [x, 0.2 * (1 - d * d * 0.7) - 0.006, z, 0.12 + r() * 0.06, PI / 2 + (r() - 0.5) * 0.12, r() * 6.28, (r() - 0.5) * 0.12]; }, 0.006), STRAW_M, 0, 0, 0)).castShadow = false; } // v2d-crib: a few flat-laid straws on top, none standing
    else {
    let hayI = -1; const HAY_FLAT = new Set([451, 628, 468, 230, 12, 617]); // the strands whose axis passes within 1.5 cm of her hand bones on that reach
    g.add(mesh(strands(650, 93, (r) => { hayI++; const u = r() * 6.28, d = sqrt(r()); const x = cos(u) * d * 0.5, z = sin(u) * d * 0.2; const y = 0.2 * (1 - d * d * 0.7); const s = [x, y - 0.03 + r() * 0.05, z, 0.22, (r() - 0.5) * 1.4 + (z > 0.1 ? 0.4 : 0), r() * 6.28, (r() - 0.5) * 1.4]; if (HAY_FLAT.has(hayI)) { s[1] = Math.min(s[1], 0.2); s[4] = PI / 2 - 0.08; s[6] = 0.1; } return s; }), STRAW_M, 0, 0, 0)).castShadow = false; } // v2d-crib end of the old hay
    } // v2e-hay end of the old hay
    p.level = (k) => { g.scale.y = 0.55 + 0.45 * clamp(k); }; p.level(1); }
  { const p = prop('linenCloth', 0, 0, -6.3); const g = p.group; const X = 0.30, W = 0.40; // woven cloth over the south rim only (rim top 0.625, hay top 0.70 stays clear)
    if (!HAYBED61) { bx(W, 0.008, 0.108, mat.hang, X, 0.634, 0.275, g, { texel: 0.3 }); const out = bx(W, 0.075, 0.008, mat.hang, X, 0.594, 0.3245, g, { texel: 0.3 }); out.rotation.x = 0.05; const inn = bx(W, 0.04, 0.008, mat.hang, X, 0.616, 0.2325, g, { texel: 0.3 }); inn.rotation.x = -0.05; } } // v2e-hay: no wooden rim to hang on (the bed's own blanket is in hayManger)
  const gate = prop('gateLeaf', -4.4, 0, 0.5); gate.openAngle = -rad(100); gate.group.rotation.y = gate.openAngle; // GATE leaf: STATIC, open into the yard (hinge on the south post), it never moves
  { const g = gate.group; for (const y of [0.2, 0.52, 0.84]) vbx(0.05, 0.07, 1.7, '#EFE8DC', 0, y, -0.9, g); for (const z of [-0.05, -1.75]) vbx(0.07, 0.95, 0.07, '#EFE8DC', 0, 0.475, z, g); rod([0, 0.2, -0.1], [0, 0.84, -1.7], 0.022, M('#EFE8DC'), g, 6); obBox('gateLeaf', -4.45, 0.45, -2.65, 0.85, 0.95); }

  // ---------------------------------------------------------------- the yard (Y): fence 0.9 m with gate opening z -1.3..0.5, hay piles, flowers keep outside; pots at (+-2.6,-3.1) with anemones
  { const post = (x, z, h = 0.92) => { vbx(0.11, h, 0.11, '#EFE8DC', x, h / 2, z, ST).rotation.z = (R() - 0.5) * 0.03; vbx(0.14, 0.04, 0.14, '#2FA7A0', x, h + 0.02, z, ST); };
    const run = (x0, z0, x1, z1) => { const L = hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.27); for (let i = 0; i <= n; i++) post(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n);
      for (const y of [0.44, 0.8]) { const r = vbx(abs(x1 - x0) > abs(z1 - z0) ? L : 0.05, 0.075, abs(x1 - x0) > abs(z1 - z0) ? 0.05 : L, '#E6DECF', (x0 + x1) / 2, y, (z0 + z1) / 2, ST); void r; } obBox(`fence${x0}_${z0}`, min(x0, x1) - 0.07, min(z0, z1) - 0.07, max(x0, x1) + 0.07, max(z0, z1) + 0.07, 0.98); };
    run(-4.4, -3.2, -4.4, -1.3); run(-4.4, 0.5, -4.4, 2.0); run(-4.4, 2.0, 5.0, 2.0); run(5.0, -3.2, 5.0, 2.0);
    for (const z of [-1.3, 0.5]) { vbx(0.16, 1.2, 0.16, '#EFE8DC', -4.4, 0.6, z, ST); vbx(0.2, 0.05, 0.2, '#D46A8A', -4.4, 1.22, z, ST); ob(`gatePost${z}`, -4.4, z, 0.1, 1.2); } }
  for (const [x, z, s, nm] of [[3.6, -3.0, 1, 'hayPileE'], [-3.6, -3.0, 0.9, 'hayPileW']]) { const hp = group(ST, x, 0, z, R() * 6); mesh(lump(0.5, 2, [1.1 * s, 0.4 * s, 0.9 * s], 700 + x, (c, nx, ny) => c.set('#cdbf94').lerp(col('#ece2bc'), 0.5 + 0.5 * ny + (R() - 0.5) * 0.2), 0.14), VCM, 0, 0.06, 0, hp); hp.add(mesh(strands(200, 800 + x, (r) => { const a = r() * 6.28, d = r() * 0.5 * s; return [cos(a) * d, 0.1 + r() * 0.08 - d * 0.1, sin(a) * d, 0.26, (r() - 0.5) * 1.5, r() * 6.28, (r() - 0.5) * 1.5]; }), STRAW_M, 0, 0, 0)); ob(nm, x, z, 0.55, 0.3, { low: true }); }
  const flora = createFlora(ctx);
  for (const sx of [-1, 1]) { const px = sx * 2.6, pz = -3.1; const pot = group(ST, px, 0, pz); vcyl(0.17, 0.12, 0.3, '#D9967A', 0, 0.15, 0, pot, 14); vtorus(0.17, 0.025, '#C9846A', 0, 0.3, 0, pot, PI * 2, 14).rotation.x = PI / 2; vcyl(0.15, 0.15, 0.02, '#4E7A3A', 0, 0.29, 0, pot, 14); ob(`pot${sx}`, px, pz, 0.25, 0.4, { low: true });
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, d = 0.04 + R() * 0.1; flora.addFlower('anemone', px + cos(a) * d, pz + sin(a) * d, 0.28 + R() * 0.2, i % 3 ? '#E0474C' : '#F6F2F8', 0.3); } }

  // ---------------------------------------------------------------- the bridge (BR): stone body, deck +0.12, 1.2 m ramps, kerbs 0.25 high (legs must read)
  { const prof = (u) => { const au = abs(u); return au <= BR.L / 2 ? BR.top : au >= BR.L / 2 + BR.ramp ? 0 : BR.top * (1 - (au - BR.L / 2) / BR.ramp); };
    const us = [-BR.L / 2 - BR.ramp, -BR.L / 2, BR.L / 2, BR.L / 2 + BR.ramp];
    // kerbs run along the deck and 0.2 m onto each ramp only (fix, clipping gate 17 Dec: full-length kerbs closed the ramp mouths, so a child coming at the
    // bridge from the side, Ama from A0, walked shins-deep through the kerb at u -2.4..-1.2; the ramps are now open-sided, the deck keeps its 0.25 m kerbs)
    const KU = BR.L / 2 + 0.2; const uk = [-KU, -BR.L / 2, BR.L / 2, KU];
    const mk = (v0, v1, y0, dy, c, U = us) => { const sh = new THREE.Shape(); sh.moveTo(U[0], y0); U.forEach((u) => sh.lineTo(u, prof(u) + dy)); sh.lineTo(U[3], y0); sh.closePath(); // profile in (u, y), extruded along v
      const g = new THREE.ExtrudeGeometry(sh, { depth: v1 - v0, bevelEnabled: false }); g.translate(0, 0, v0); const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) { const u = pos.getX(i), y = pos.getY(i), v = pos.getZ(i); pos.setXYZ(i, BR.x + u * BAX.a[0] + v * BAX.p[0], y, BR.z + u * BAX.a[1] + v * BAX.p[1]); }
      // the (u,y,v)->(x,y,z) map is a mirror (det -1): flip every triangle so faces point outward (else the solid renders inside-out: shard polygons at the kerbs, draft-1 shot 16)
      for (let i = 0; i < pos.count; i += 3) { const x = pos.getX(i + 1), y = pos.getY(i + 1), z = pos.getZ(i + 1); pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2)); pos.setXYZ(i + 2, x, y, z); }
      g.computeVertexNormals(); return paint(g, c); };
    ST.add(mesh(mk(-BR.W / 2, BR.W / 2, -0.32, 0, '#CFC6B6'), VCM, 0, 0, 0)); for (const s of [-1, 1]) { const v0 = s * (BR.W / 2 - 0.2), v1 = s * (BR.W / 2 + 0.02); ST.add(mesh(mk(min(v0, v1), max(v0, v1), 0, BR.kerb, stoneC, uk), VCM, 0, 0, 0)); } // kerbs 0.2 thick, 0.25 high, |u| <= 1.4
    for (const [u, v] of [[-1.3, 1.0], [-0.5, 1.0], [0.5, 1.0], [1.3, 1.0], [-1.3, -1.0], [-0.5, -1.0], [0.5, -1.0], [1.3, -1.0]]) ob('bridgeKerb', BR.x + u * BAX.a[0] + v * BAX.p[0], BR.z + u * BAX.a[1] + v * BAX.p[1], 0.14, 0.25 + 0.12, { low: true, kerb: true }); }
  // ---------------------------------------------------------------- the well (W), well step (WSt), garden wall (GW) with the bread basket stand, anemone bed (AB)
  { const w = group(ST, -10.0, 0, 4.4); mesh(new THREE.CylinderGeometry(0.6, 0.66, 0.75, 20, 1, true), mat.rough, 0, 0.375, 0, w).material = mat.rough; vmesh(new THREE.CylinderGeometry(0.58, 0.58, 0.04, 20), '#2E7C86', 0, 0.5, 0, w, VCM2);
    torus(0.62, 0.07, mat.sand, 0, 0.76, 0, w, PI * 2, 24).rotation.x = PI / 2; for (const s of [-1, 1]) { rod([s * 0.55, 0.7, 0], [s * 0.12, 1.9, 0], 0.045, oak, w); } bx(0.1, 0.1, 1.3, oakD, 0, 1.9, 0, w).rotation.y = PI / 2; cyl(0.06, 0.06, 0.5, oakD, 0, 1.7, 0, w, 8).rotation.z = PI / 2;
    vcyl(0.1, 0.08, 0.16, '#8A6A4A', 0.1, 1.2, 0.05, w, 10); vcyl(0.09, 0.12, 0.26, '#4FA7B8', 0.38, 0.88, 0.28, w, 12); ob('well', -10.0, 4.4, 0.7, 0.8); }
  bx(0.5, 0.12, 0.35, mat.sand, -9.45, 0.06, 3.85, ST, { texel: 0.5 }); // WSt: well step 0.5 x 0.35 x 0.12 (top y 0.12)
  { const a = [-11.5, 2.2], b = [-9.8, 1.6]; const L = hypot(b[0] - a[0], b[1] - a[1]); const m = bx(L, 0.5, 0.4, mat.rough, (a[0] + b[0]) / 2, 0.25, (a[1] + b[1]) / 2, ST, { texel: 1 }); m.rotation.y = -atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < 5; i++) vbx(0.5, 0.06, 0.46, stoneD, a[0] + (b[0] - a[0]) * (i + 0.5) / 5, 0.53, a[1] + (b[1] - a[1]) * (i + 0.5) / 5, ST).rotation.y = m.rotation.y; // GW: garden wall, top 0.5
    bx(0.55, 0.5, 0.55, mat.rough, -10.5, 0.25, 2.2, ST, { texel: 1 }); for (let i = 0; i < 6; i++) ob('gardenWall', a[0] + (b[0] - a[0]) * i / 5, a[1] + (b[1] - a[1]) * i / 5, 0.26, 0.5, { low: true }); ob('basketStand', -10.5, 2.2, 0.32, 0.5, { low: true }); // wall (0.5 high) as small circles along its line; pedestal under the bread basket (-10.5,0.55,2.4)
    // the bread basket: a SHALLOW wicker tray (fix, clipping gate 17 Dec: the old basket was four solid rings to y 0.72 with rolls to 0.75, and Pip's head went
    // 5-7.5 cm into its rim and rolls as she bent to lift the loaf, 0.3-16 s, her forearm 2.7 cm): woven base 0.50-0.55 (the loaf rests on it at y 0.55, as
    // Manger61.js BASKET), two open wicker coils r 0.2 (top 0.61), three small rolls on the NORTH half, away from Pip (she stands south of it)
    const bk = group(ST, -10.5, 0.5, 2.4); vcyl(0.2, 0.19, 0.05, '#B8985E', 0, 0.025, 0, bk, 18);
    for (let i = 0; i < 2; i++) vtorus(0.2, 0.018, i % 2 ? '#A8884E' : '#C9AC74', 0, 0.068 + i * 0.03, 0, bk, PI * 2, 18).rotation.x = PI / 2;
    for (const a of [-150, -90, -30]) vball(0.05, '#E2BE72', cos(rad(a)) * 0.135, 0.05 + 0.03, sin(rad(a)) * 0.135, bk, [1, 0.6, 1], 8, 5); }
  // AB edging 0.10 high (was 0.14: Ama's right hand 2.2 cm into the north edging as she picked the posy, 4.8 s)
  { const ab = group(ST, -8.4, 0, 4.9); for (const [x, z, sx, sz] of [[0, -0.31, 1.3, 0.1], [0, 0.31, 1.3, 0.1], [-0.65, 0, 0.1, 0.72], [0.65, 0, 0.1, 0.72]]) vbx(sx, 0.10, sz, stoneC, x, 0.05, z, ab); vbx(1.2, 0.04, 0.52, '#6B5A48', 0, 0.02, 0, ab); obBox('anemoneBed', -9.05, 4.55, -7.75, 5.25, 0.11, 0, { low: true }); }

  // ---------------------------------------------------------------- lantern groups (step 5, 80.41 / 82.36 / 84.31): rose, teal, lemon + violet glass; emissive + glow only
  const post = (x, z, h, c = '#7A6A58') => { vbx(0.07, h, 0.07, c, x, h / 2, z, ST); ob('lampPost', x, z, 0.08, h, { low: true }); };
  // v2-light: each lantern gets its small warm ground pool (radius 0.55 + 0.3 x hanging height; the inn door lamps' pools sit in front of the wall)
  const GR = [[], [], []]; const lg = (gi, x, y, z, o) => { const L = lantern(x, y, z, { s: 0.9, ...o }); GR[gi].push(L); lightPool(x < -11.7 ? x + 0.55 : x, z, 0.55 + 0.3 * y, o.gk, o.color); };
  for (const x of [-2.1, 2.1]) lightPool(x, -7.1, 0.8, 'stable', '#ffd9a0'); // the stable lamps' pools on the straw floor under them
  const roseC = '#F08AA8', tealC = '#4FD3C9', lemC = '#F4E27A', vioC = '#A58BE6';
  lg(0, -11.86, 2.0, 6.2, { gk: 'rose', color: roseC, frame: '#7A4A5A' }); lg(0, -11.86, 2.0, 8.8, { gk: 'rose', color: roseC, frame: '#7A4A5A' }); post(-11.5, 1.55, 1.3); lg(0, -11.5, 1.3, 1.55, { gk: 'rose', color: roseC, frame: '#7A4A5A' }); // inn door clay lamps and the garden-wall post
  { const bp = (u, v) => [BR.x + u * BAX.a[0] + v * BAX.p[0], BR.z + u * BAX.a[1] + v * BAX.p[1]]; for (const [u, v] of [[-1.35, 1.5], [1.35, -1.5]]) { const [px, pz] = bp(u, v); post(px, pz, 1.2); lg(1, px, 1.2, pz, { gk: 'teal', color: tealC, frame: '#2E5E62' }); } }
  vrod([-10.0, 1.74, 3.9], [-10.0, 1.62, 4.9], 0.01, '#3A3A44', ST); lg(1, -10.0, 1.46, 4.9, { gk: 'teal', color: tealC, frame: '#2E5E62' }); // hangs from the well beam
  lg(2, -4.4, 1.27, -1.3, { gk: 'lemon', color: lemC, frame: '#8A7A3A' }); lg(2, -4.4, 1.27, 0.5, { gk: 'violet', color: vioC, frame: '#5A4A8A' }); lg(2, 5.0, 0.98, 2.0, { gk: 'lemon', color: lemC, frame: '#8A7A3A' }); lg(2, -4.4, 0.98, 2.0, { gk: 'violet', color: vioC, frame: '#5A4A8A' });

  // ---------------------------------------------------------------- the inn (I) at (-15, 0.75, 7.5): 6 x 5, 5.5 high, door east (cobalt), green shutters, striped awning, roof terrace
  const winSpecs = []; const animShut = []; // animated shutters SH1-SH3: { pair: [leafL, leafR], t }
  const gAn = (x, y, z, ry) => group(G, x, y, z, ry);
  function shutterPair(parentStatic, parentAnim, lx, ly, ww, hh, color, anim) {
    const wg = parentStatic; vbx(ww + 0.16, hh + 0.16, 0.1, stoneC, lx, ly, 0.03, wg); vbx(ww, hh, 0.05, '#1C2238', lx, ly, 0.07, wg); const gp = new THREE.PlaneGeometry(ww * 0.86, hh * 0.86); const gm = mesh(gp, winGlass, lx, ly, 0.11, wg); gm.castShadow = false;
    vbx(0.04, hh, 0.04, stoneD, lx, ly, 0.12, wg); vbx(ww, 0.04, 0.04, stoneD, lx, ly, 0.12, wg); vbx(ww + 0.3, 0.06, 0.2, stoneC, lx, ly - hh / 2 - 0.1, 0.12, wg); // frame, glass, mullions, sill
    const lw = ww / 2 + 0.01; const leaves = [];
    for (const s of [-1, 1]) { const piv = anim ? group(parentAnim, lx + s * (ww / 2 + 0.03), ly, 0.14) : group(wg, lx + s * (ww / 2 + 0.03), ly, 0.14); const leaf = vbx(lw, hh + 0.04, 0.03, color, -s * lw / 2, 0, 0, piv); for (let k = 0; k < 3; k++) vbx(lw * 0.92, 0.012, 0.034, '#1E5A3A', -s * lw / 2, (k - 1) * hh * 0.3, 0.003, piv); piv.rotation.y = anim ? 0 : s * 1.1; leaves.push(piv); void leaf; }
    return leaves; }
  function house(hs, i) {
    const { x, z, w, d, h, hd, door, tint, shut, sh, stairs } = hs; const hr = rad(hd); const fx = x + sin(hr) * d / 2, fz = z + cos(hr) * d / 2; const yb = ground61(fx, fz) - 0.05; const g = group(ST, x, yb, z, hr); const ga = sh ? gAn(x, yb, z, hr) : null;
    bx(w, h + 1.0, d, mat.plaster, 0, (h - 1.0) / 2, 0, g, { texel: 1.6, off: [i * 0.3, 0], c: tint }); bx(w + 0.12, 0.5, d + 0.12, mat.rough, 0, 0.2, 0, g, { texel: 1.0 }); // body (1 m buried) and stone plinth
    bx(w + 0.3, 0.14, d + 0.3, mat.sand, 0, h + 0.07, 0, g, { texel: 1.0 }); for (const [px, pz, ww, dd] of [[0, d / 2 + 0.1, w + 0.3, 0.14], [0, -d / 2 - 0.1, w + 0.3, 0.14], [w / 2 + 0.1, 0, 0.14, d + 0.3], [-w / 2 - 0.1, 0, 0.14, d + 0.3]]) bx(ww, 0.22, dd, mat.plaster, px, h + 0.25, pz, g, { texel: 1.6, c: tint }); // roof slab and parapet
    // rooftop cloth: a tilted striped awning on two poles
    { const cc = [['#D46A8A', '#F6F2F8'], ['#2F9AA8', '#F2D45C'], ['#E8A92E', '#3E64C0'], ['#8A5BD0', '#F6F2F8']][i % 4]; for (const sx of [-1, 1]) vbx(0.05, 1.3, 0.05, '#7A6A58', sx * (w / 2 - 0.35), h + 0.8, -d / 4, g); for (let k = 0; k < 6; k++) { const st = vbx((w - 0.5) / 6, 0.02, d * 0.42, cc[k % 2], -(w - 0.5) / 2 + (k + 0.5) * (w - 0.5) / 6, h + 1.4, -d / 4 + 0.05, g); st.rotation.x = -0.12; } }
    // arched door: slab, stone arch ring, step
    const fg = group(g, 0, 0, d / 2); vbx(1.04, 1.4, 0.16, stoneC, -0.15, 0.7, 0.02, fg); vbx(0.92, 1.9, 0.07, door, -0.15, 0.95, 0.09, fg); vtorus(0.52, 0.07, stoneC, -0.15, 1.9, 0.07, fg, PI, 14); vbx(0.05, 0.2, 0.04, '#E8D8A8', 0.2, 0.95, 0.14, fg); vbx(1.0, 0.1, 0.5, stoneC, -0.15, 0.05, 0.3, fg);
    const wy = h > 3.6 ? 2.45 : 2.2; // upper window row; the lower window sits beside the door
    shutterPair(fg, null, 0.95, 1.55, 0.42, 0.62, hs.shutC, false); shutterPair(fg, null, -1.15 + (w > 3.2 ? 0 : 0.05), wy, 0.4, 0.58, hs.shutC, false);
    const sg = group(g, w / 2, 0, 0); sg.rotation.y = PI / 2; shutterPair(sg, null, 0.2, 1.7, 0.38, 0.55, hs.shutC, false);
    if (sh) { const lx = (sh.wx - x) * cos(hr) - (sh.wz - z) * sin(hr); const ly = sh.y - yb; const fga = group(ga, 0, 0, d / 2); const fgs = group(fg, 0, 0, 0); // SH: animated shutters (the glass and frame are in the static kit)
      vbx(0.5 + 0.16, 0.7 + 0.16, 0.1, stoneC, lx, ly, 0.03, fgs); vbx(0.5, 0.7, 0.05, '#1C2238', lx, ly, 0.07, fgs); mesh(new THREE.PlaneGeometry(0.43, 0.6), winGlass, lx, ly, 0.11, fgs).castShadow = false; vbx(0.04, 0.7, 0.04, stoneD, lx, ly, 0.12, fgs); vbx(0.5, 0.04, 0.04, stoneD, lx, ly, 0.12, fgs); vbx(0.8, 0.06, 0.2, stoneC, lx, ly - 0.45, 0.12, fgs);
      const pair = [-1, 1].map((s) => { const piv = group(fga, lx + s * 0.28, ly, 0.14); const lw = 0.26; const leaf = vmesh(new THREE.BoxGeometry(lw, 0.74, 0.03), hs.shutC, -s * lw / 2, 0, 0, piv); leaf.castShadow = true; for (let k = 0; k < 3; k++) { const sl2 = vmesh(new THREE.BoxGeometry(lw * 0.92, 0.012, 0.034), '#1E5A3A', -s * lw / 2, (k - 1) * 0.22, 0.003, piv); sl2.castShadow = false; } return { piv, s }; });
      animShut.push({ id: sh.id, pair, x: sh.wx, y: sh.y, z: sh.wz }); S.props[sh.id] = { group: fga, pivots: pair.map((p) => p.piv) }; }
    if (stairs) { const n = Math.round(h / 0.2); for (let k = 0; k < n; k++) bx(0.7, 0.2 * (k + 1), 0.28, mat.sand, w / 2 + 0.5, 0.1 * (k + 1) - 0.0, d / 2 - 0.2 - k * 0.27, g, { texel: 0.8 }); }
    const c = abs(sin(hr)), s2 = abs(cos(hr)); const ex = w / 2 * s2 + d / 2 * c + 0.2, ez = w / 2 * c + d / 2 * s2 + 0.2; obBox(`house${i + 1}`, x - ex, z - ez, x + ex, z + ez, h + 0.4, yb);
  }
  const SHUT = ['#3E9A5E', '#2F9AA8', '#3E64C0', '#D46A8A', '#3E9A5E', '#E8A92E', '#2F9AA8', '#3E64C0', '#3E9A5E'];
  const HOUSES = [
    { x: -19.3, z: 2.6, w: 3.0, d: 3.6, h: 3.9, hd: 90, door: '#2F9AA8', tint: '#EAD8CC', sh: { id: 'SH1', wx: -17.5, wz: 3.0, y: 2.8 }, stairs: true },
    { x: -21.8, z: 9.0, w: 3.2, d: 3.6, h: 4.0, hd: 90, door: '#3E64C0', tint: '#F0E4D2', sh: { id: 'SH2', wx: -20.0, wz: 9.0, y: 3.4 } },
    { x: -18.3, z: 16.0, w: 3.0, d: 3.6, h: 3.6, hd: 90, door: '#E8A92E', tint: '#E6D2CC', sh: { id: 'SH3', wx: -16.5, wz: 16.0, y: 3.2 }, stairs: true },
    { x: -19.8, z: -2.0, w: 3.2, d: 3.6, h: 3.4, hd: 90, door: '#C8403F', tint: '#E8DDE6' },
    { x: -27.8, z: 14.0, w: 3.4, d: 3.6, h: 3.8, hd: 95, door: '#3E9A5E', tint: '#DDE6E0', stairs: true },
    { x: -24.2, z: 4.2, w: 3.0, d: 3.6, h: 4.2, hd: 85, door: '#D46A8A', tint: '#EAD8CC' },
    { x: -26.4, z: 10.0, w: 3.2, d: 3.6, h: 3.5, hd: 90, door: '#3E64C0', tint: '#F2D8D8' },
    { x: -21.3, z: -6.0, w: 3.2, d: 3.6, h: 3.5, hd: 90, door: '#2F9AA8', tint: '#F0E4D2', stairs: true },
    { x: -17.8, z: 21.0, w: 3.2, d: 3.6, h: 3.7, hd: 90, door: '#C8403F', tint: '#E6D2CC' },
  ].map((h, i) => ({ ...h, shutC: SHUT[i] }));
  HOUSES.forEach(house);
  { // the inn: footprint 6 (x) x 5 (z), east face x -12.0, door east, two storeys, roof terrace
    const x = -15.0, z = 7.5, w = 5.0, d = 6.0, h = 5.5, yb = -0.05; const g = group(ST, x, yb, z, rad(90));
    bx(w, h + 1.6, d, mat.plaster, 0, (h - 1.6) / 2, 0, g, { texel: 1.6, c: '#F0E4D8' }); bx(w + 0.14, 0.6, d + 0.14, mat.rough, 0, 0.25, 0, g, { texel: 1.0 }); bx(w + 0.5, 0.2, d + 0.5, mat.sand, 0, h + 0.1, 0, g, { texel: 1.0 }); // upper floor band and roof slab
    bx(w + 0.5, 0.12, d + 0.5, mat.sand, 0, 2.75, 0, g, { texel: 1.0 });
    for (const [px, pz, ww, dd] of [[0, d / 2 + 0.15, w + 0.5, 0.16], [0, -d / 2 - 0.15, w + 0.5, 0.16], [w / 2 + 0.15, 0, 0.16, d + 0.5], [-w / 2 - 0.15, 0, 0.16, d + 0.5]]) bx(ww, 0.4, dd, mat.plaster, px, h + 0.4, pz, g, { texel: 1.6, c: '#F0E4D8' }); // terrace parapet 0.4 high
    const fg = group(g, 0, 0, d / 2); vbx(1.3, 1.7, 0.22, stoneC, 0, 0.85, 0.02, fg); vbx(1.16, 2.1, 0.08, '#3E64C0', 0, 1.1, 0.13, fg); vtorus(0.66, 0.09, stoneC, 0, 2.1, 0.1, fg, PI, 16); vbx(1.3, 0.1, 0.6, stoneC, 0, 0.05, 0.4, fg); // cobalt door with arch
    shutterPair(fg, null, -1.55, 1.5, 0.5, 0.8, '#3E9A5E', false); shutterPair(fg, null, 1.55, 1.5, 0.5, 0.8, '#3E9A5E', false); for (const lx of [-1.5, 0, 1.5]) shutterPair(fg, null, lx, 3.9, 0.5, 0.8, '#3E9A5E', false);
    for (let k = 0; k < 7; k++) { const aw = vbx(5.0 / 7, 0.03, 1.2, ['#D46A8A', '#F6F2F8'][k % 2], -2.5 + (k + 0.5) * 5 / 7 - 0.0, 2.55, 0.65, fg); aw.rotation.x = 0.28; } // striped awning over the door and lower windows
    const sg = group(g, w / 2, 0, 0); sg.rotation.y = PI / 2; shutterPair(sg, null, -1.2, 1.5, 0.5, 0.8, '#3E9A5E', false); shutterPair(sg, null, 1.2, 3.9, 0.5, 0.8, '#3E9A5E', false);
    obBox('inn', -18.1, 4.4, -11.9, 10.1, h + 0.4, 0); S.props.inn = { x, z }; }

  // ---------------------------------------------------------------- far Bethlehem (B) and layered hills: 33 houses on the rise round (-40, 8, 40), small warm windows, two towers
  const farWin = { list: [] }; let farHouses = null;
  { const R2 = rnd(1224); const cx = -40, cz = 40; const toward = atan2(-cx, -cz); const pal = ['#EAD8CC', '#F0E4D2', '#E6D2CC', '#E8DDE6', '#DDE6E0', '#F2D8D8', '#D8E4F0'].map(col); const list = [];
    for (const [rr, n] of [[15, 14], [11, 11], [7.2, 8]]) for (let i = 0; i < n; i++) { const a = toward + (i / (n - 1) - 0.5) * rad(150) + (R2() - 0.5) * 0.12; const x = cx + sin(a) * rr, z = cz + cos(a) * rr; const sx = 3 + R2() * 2.4, sz = 3 + R2() * 2.2, sh = 2.4 + R2() * 2.4 + (rr < 12 ? 0.6 : 0); list.push({ x, y: ground61(x, z), z, sx, sy: sh, sz, ry: atan2(-x + cx * 0, -z) + (R2() - 0.5) * 0.4, c: pal[floor(R2() * pal.length)].clone().multiplyScalar(0.92 + R2() * 0.12) }); }
    farHouses = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', map: T.plaster, roughness: 1, emissive: '#4A4C86', emissiveIntensity: 0.4 }), list.length); farHouses.name = 'manger61_farHouses'; const q = new THREE.Object3D();
    list.forEach((hh, i) => { q.position.set(hh.x, hh.y + hh.sy / 2 - 0.05, hh.z); q.rotation.set(0, hh.ry, 0); q.scale.set(hh.sx, hh.sy, hh.sz); q.updateMatrix(); farHouses.setMatrixAt(i, q.matrix); farHouses.setColorAt(i, hh.c);
      const nW = 1 + floor(R2() * 3); for (let k = 0; k < nW; k++) { const lx = (k - (nW - 1) / 2) * 1.1 + (R2() - 0.5) * 0.3, ly = hh.sy * (0.45 + R2() * 0.25); const p = V(lx, ly - hh.sy / 2, hh.sz / 2 + 0.03); p.applyMatrix4(new THREE.Matrix4().compose(V(hh.x, hh.y + hh.sy / 2 - 0.05, hh.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, hh.ry, 0)), V(1, 1, 1))); farWin.list.push({ p, ry: hh.ry }); } });
    farHouses.instanceColor.needsUpdate = true; G.add(farHouses); S.farHouseCount = list.length;
    const wm = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: THREE.DoubleSide }); farWin.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.46, 0.62), wm, farWin.list.length); farWin.mesh.frustumCulled = false; farWin.mesh.name = 'manger61_farWindows';
    farWin.list.forEach((f, i) => { q.position.copy(f.p); q.rotation.set(0, f.ry, 0); q.scale.setScalar(1); q.updateMatrix(); farWin.mesh.setMatrixAt(i, q.matrix); farWin.mesh.setColorAt(i, col(i % 3 ? '#9C7C48' : '#B08C50')); }); farWin.mesh.instanceColor.needsUpdate = true; G.add(farWin.mesh);
    for (const [x, z, r, hh] of [[cx + 2, cz - 1, 1.5, 9.5], [cx - 5, cz + 2, 1.1, 7.5]]) { const y = ground61(x, z); const tg = group(ST, x, y, z); vcyl(r, r * 1.08, hh, '#EAD8CC', 0, hh / 2, 0, tg, 18); vcyl(r * 1.25, r * 1.2, 0.5, stoneC, 0, hh + 0.1, 0, tg, 18); vmesh(new THREE.ConeGeometry(r * 1.2, r * 1.6, 18), '#6E7AC0', 0, hh + 1.05, 0, tg); } }
  { const spots = []; for (let i = 0; i < 18; i++) { const x = 16 + R() * 70, z = -40 + R() * 70; spots.push([x, z, 1.3 + R() * 1.0]); } S.hillAlmonds = buildHillAlmonds(G, ctx, spots); }

  // ---------------------------------------------------------------- bake the static kit; then ground cover (needs OBSTACLES complete): grass, flower beds and drifts, stream plants
  bake(ST, G);
  S.grass = buildGrass(G, ctx, 3000);
  S.shrubs = buildShrubs(G, ctx); // v2b-flora: lavender and rosemary at the tree feet (own random stream)
  // flower beds: 0.6 m strips outside the fence, the anemone bed AB, meadow drifts (<= 0.3 m near lanes, up to 0.5 elsewhere; never in the gate opening)
  flora.bed(-5.0, -3.2, -4.45, -1.5, 90, { anemone: 0.3, daisy: 0.25, lupin: 0.2, cyclamen: 0.25 }); flora.bed(-5.0, 0.8, -4.45, 2.6, 90); flora.bed(-4.4, 2.1, 5.0, 2.65, 95); flora.bed(5.05, -3.2, 5.6, 2.65, 90);
  for (let i = 0; i < 150; i++) flora.addFlower(i % 5 ? 'anemone' : 'daisy', -9.0 + R() * 1.2, 4.62 + R() * 0.56, 0.16 + R() * 0.14, ['#E0474C', '#D46A8A', '#8A5BD0', '#F6F2F8', '#E0474C'][i % 5], null); // AB: the anemone bed picked by Ama
  for (const [cx, cz, rx, rz, n] of [[-6.0, 7.0, 3.0, 1.6, 150], [-1.0, 6.0, 3.2, 1.8, 170], [4.5, 5.0, 2.4, 1.8, 120], [-10.5, -3.0, 2.2, 2.4, 130], [6.5, -5.0, 1.4, 2.4, 110], [-9.0, 8.0, 1.8, 1.4, 100], [-3.2, -10.0, 3.0, 1.0, 130], [3.2, -10.2, 2.4, 1.0, 100], [12.0, 0.0, 3.0, 4.0, 170], [-12.2, 12.0, 2.0, 2.0, 80], [-8.4, 11.0, 2.4, 1.6, 90]]) flora.drift(cx, cz, rx, rz, n);
  S.flowers = flora.finish(G);
  S.streamPlants = buildStreamPlants(G, ctx);
  // light props already added above; Joseph's lantern is not in this film (nobody carries a lamp), so no lanternJoseph prop is provided

  // ---------------------------------------------------------------- marks (PLAN.md 2.5 / 2.6) and anchors
  const mk = (x, z, h, extra = {}) => ({ x, z, h, y: ground61(x, z), ...extra });
  S.marks = {
    MM: mk(-0.45, -7.00, 10), JM: mk(0.35, -7.10, -10), JF: mk(0.50, -3.75, 0), AM: mk(0.95, -6.90, -40), PM: mk(1.10, -6.20, -60), TM: mk(-1.05, -6.20, 60),
    // D0 0.29 m south-east (was (-9.0, 3.1); fix, clipping gate 17 Dec: Biscuit sat 0.49 m in front of Teo, 26 deg off his facing, and Teo's carried toy and right
    // hand were 6-9 cm in the dog's head at 37-38 s and 50 s): now 0.54 m from Teo (T0 + shift = (-9.45, 3.30)), 58 deg to his right while he faces 140, the root 0.47 m
    // and the rump 0.31 m off Teo's straight walk line to LANE.teo; the toy (about (-9.08, 3.08) at 37/50 s) is 0.34 m from the root
    A0: mk(-8.6, 4.2, 20), P0: mk(-10.4, 2.95, 180), T0: mk(-9.2, 3.45, -30), D0: mk(-8.92, 3.38, 90),
    G_A: mk(-5.25, 0.05, 90), G_P: mk(-4.95, -0.45, 90), G_T: mk(-4.65, -0.95, 90), F_A: mk(-0.10, -2.45, 180), F_P: mk(-0.65, -2.60, 180), F_T: mk(-1.20, -2.80, 180),
    GA: mk(0.90, -6.62, -40), GP: mk(1.04, -6.15, -60), GT: mk(-0.92, -6.20, 60), DG: mk(-3.9, -0.6, 100), KB: mk(-2.4, -4.6, 60), LB: mk(-2.5, -6.9, 90), LT: mk(-1.85, -6.15, 90), C1: mk(2.85, -7.35, -60),
    BRIDGE: mk(BR.x, BR.z, BR.h), EAST_LANE_A: mk(1.65, -4.6, 0), EAST_LANE_B: mk(1.65, -6.9, 0), EAST_LANE_P: mk(1.65, -5.9, 0), WEST_LANE: mk(-1.55, -4.7, 0), JOSEPH_OUT1: mk(1.55, -7.4, 0), JOSEPH_OUT2: mk(1.65, -6.3, 0),
    BABY: { x: -0.045, y: 0.70, z: -6.3, h: 0 }, BABY_HEAD: { x: -0.30, y: 0.74, z: -6.3, h: 0 }, HALO: { x: -0.30, y: 0.9, z: -6.52, h: 0 }, COW_NOSE: { x: 2.38, y: 0.9, z: -7.0, h: 0 },
    // grips and gift spots (PLAN.md 2.5): toy lamb on the west shelf, loaf and posy on the east shelf, the toy lamb on the well step, the loaf basket, the anemone bed
    WSH_TOY: { x: -0.69, y: 0.53, z: -6.18, h: 0 }, ESH_LOAF: { x: 0.69, y: 0.55, z: -6.18, h: 0 }, ESH_POSY: { x: 0.69, y: 0.52, z: -6.42, h: 0 }, WELLSTEP_TOY: { x: -9.45, y: 0.12, z: 3.85, h: 0 }, BASKET_LOAF: { x: -10.5, y: 0.55, z: 2.4, h: 0 }, ANEMONE_BED: { x: -8.4, y: 0, z: 4.9, h: 0 },
  };
  S.marks.BRIDGE.y = BR.top;
  S.doveSpots = [{ id: 'D1', x: -1.4, y: 3.62, z: -6.0, h: 0 }, { id: 'D2', x: -0.9, y: 3.62, z: -6.0, h: 10 }, { id: 'D3', x: 1.2, y: 3.62, z: -6.0, h: -10 }];
  S.doveCircle = { cx: 0, cy: 4.2, cz: -2.0, r: 3, t0: CUES.doveCircle[0], t1: CUES.doveCircle[1], vmax: 2 };
  S.shutterTimes = { SH1: CUES.shutters[0], SH2: CUES.shutters[1], SH3: CUES.shutters[2] };
  S.lamps = lamps; S.lanterns = lanterns; S.mangerLight = mangerLight; S.gateLight = gateLight; S.lightPools = pools; /* v2-light */ S.hayGlow = hayGlow; S.LANES = LANES; S.PATHS = PATHS;

  // ---------------------------------------------------------------- song time: everything that changes
  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; const tmpC = col('#000'); const gk = (k) => glassMats[k]; const gkk = (k) => glowMats[k];
  S.update = (t) => {
    skyObj.update(t); ff.update(t); const sk = skyObj.state;
    S.trees.update?.(t); // v2b-flora: leaf flutter on song time
    // hills take the sky's brightness and a little of the horizon colour (aerial perspective)
    const mul = clamp(0.1 + lum(sk.horizon) * 1.0, 0.5, 0.95);
    ridges.forEach((r, i) => { r.m.material.color.setRGB(mul, mul, mul).lerp(sk.horizon, 0.08 + 0.1 * i); });
    // stable lamps (step 1 at 20.38), village lantern groups (step 5, 80.41 / 82.36 / 84.31), all out from 283.54 over 2 s
    const out = 1 - up(t, CUES.lanternsOut, 2.0); const lampK = (0.12 + 0.88 * up(t, CUES.lampsUp, 0.8));
    const fl = (i, a, b) => 1 + a * sin(t * (2 * PI * (2.2 + 0.4 * i))) + b * sin(t * 8.1 + i); // flicker +-6 % at 2-3 Hz on glass, +-3 % on the points
    // v2-light: the lamps' warm points 0.45 -> 0.85 (flicker on the points stays +-3 %, faces never flicker), their glow sprite 0.32 -> 0.36, and the floor pools
    glassMats.stable.emissiveIntensity = (0.3 + 1.2 * lampK) * fl(0, 0.04, 0.02) * (0.4 + 0.6 * out); glowMats.stable.opacity = 0.36 * lampK * fl(0, 0.04, 0.02) * out; lamps.forEach((pl, i) => { pl.intensity = 0.85 * lampK * (1 + 0.03 * sin(t * 5.3 + i * 2)) * out; });
    poolMats.stable.opacity = 0.2 * lampK * fl(0, 0.04, 0.02) * out;
    const grpOn = [CUES.villageLanterns[0], CUES.villageLanterns[1], CUES.villageLanterns[2]].map((a) => up(t, a, 0.9));
    [['rose', 0], ['teal', 1], ['lemon', 2], ['violet', 2]].forEach(([k, gi], j) => { const on = grpOn[gi]; const f = fl(j, 0.05, 0.02); gk(k).emissiveIntensity = (0.12 + 1.4 * on) * f * (0.2 + 0.8 * out); gkk(k).opacity = 0.34 * on * f * out; poolMats[k].opacity = 0.22 * on * f * out; });
    gateLight.intensity = 0.7 * grpOn[2] * out * (1 + 0.03 * sin(t * 4.7));
    // hay glow (step 3 at 47.0: soft .15 over 47-48.5; 203.6 -> .25; the beam adds), halo behind the baby's head (lying from 31.7)
    // v2-light: the hay glow sprite 0.9 x hay -> 0.32 x hay (max ~0.13), the halo .5-1.0 -> .16-.30 (peak at 240.72-242.2 kept as a small lift);
    // the manger light = a steady small base once he lies in the hay (0.35) + 1.4 x hay, reach 2.3 m: the focal warmth sits on the baby and the hay,
    // not a white bloom over Mary and the children (before: B shots 55/67/74 had 11-15 % of the manger region at luma >= 235)
    const hay = 0.15 * up(t, CUES.hayGlow, 1.5) + 0.10 * up(t, CUES.hayPulse, 1.5) + 0.10 * up(t, CUES.beam, 1.5) + 0.05 * up(t, CUES.haloPeak, 1.5) + 0.015 * sin(t * 2.3);
    const lying = up(t, 31.7, 1.2);
    hayGlow.material.opacity = 0.32 * hay; mangerLight.intensity = (0.35 * lying + 1.4 * hay) * (1 - 0.3 * up(t, 276, 8));
    halo.material.opacity = lying * clamp(0.16 + 0.06 * up(t, CUES.hayPulse, 1.5) + 0.08 * up(t, CUES.haloPeak, 1.48) - 0.08 * up(t, 250, 15) + 0.01 * sin(t * 1.9));
    // village windows stay warm and dim; they dim a little at dawn (275-285)
    const wk = 1 - 0.7 * up(t, 276, 9); winGlass.emissiveIntensity = 0.5 * wk; farWin.mesh.material.color.setScalar(0.35 + 0.65 * wk);
    // shutters SH1-SH3 open one by one (275.1 / 277.3 / 279.2), 0.9 s swing
    for (const a of animShut) { const k = up(t, S.shutterTimes[a.id], 0.9); for (const { piv, s } of a.pair) piv.rotation.y = s * 1.5 * k; }
    // water: slow ripple drift, pink-aqua tint at dawn
    T.ripple.offset.y = (t * 0.04) % 1; waterM.color.set('#FFFFFF').lerp(col('#F2DCEA'), up(t, 273, 10));
  };
  S.update(0);
  return S;
}
