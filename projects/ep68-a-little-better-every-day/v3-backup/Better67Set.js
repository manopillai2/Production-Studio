// Episode 68 v3 "A Little Better Every Day": the world. A big cut-away house (bedroom, bathroom, kitchen, living room: Better67House/Decor.js), the patio, a compound with a brick wall, picket fence and gate
// (Better67Garden.js), the ep 63-style lawn, oak, flower beds, far trees and houses (Better67Flora.js / Better67Sky.js are forks of the ep 63 modules; Sheep63Tex.js helpers are imported read-only).
// Metres, y up, +x east, +z south (camera side); heading 0 faces +z. The south side of every room is OPEN (dollhouse) unless a shot asks for the facade (view flags). Opt-in (setting.better67).
// ground(x, z): 0.012 on every room floor, the mattress top on the bed, the flush bevelled patio 0.03, 0 on the lawn: the stage, the paws and every check use THIS one function.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, rnd, tm, VCM, mesh, vmesh, bx, vbx, vcyl, vball, vrod, group, bake, paint, onBox, glowSprite } from './Sheep63Tex.js';
import { createFlora, buildGrass, buildTrees, buildHedge, buildFarTrees } from './Better67Flora.js';
import { buildSky, sunAt, moonAt, skyAt, presetAt, windAt, groundTintAt, GROUND_NIGHT, FLOWER_NIGHT, HEMI_GROUND, SHAFT_COLOR, MOTE_COLOR, FILL_COLOR } from './Better67Sky.js';
import { buildProps, texOf } from './Better67Props.js';
import { ROOMS, PATIO, DOOR, OAK, SAPLING, FLOOR, BED, inBed, YARD, WALL_H, Z0, Z1 } from './Better67Layout.js';
import { buildHouse } from './Better67House.js';
import { buildDecor } from './Better67Decor.js';
import { buildGarden } from './Better67Garden.js';

export { sunAt, moonAt, skyAt, presetAt, windAt, HEMI_GROUND, SHAFT_COLOR, MOTE_COLOR, FILL_COLOR, ROOMS, PATIO, DOOR, OAK, SAPLING, FLOOR };
const { PI, sin, cos, min, max, abs, hypot, floor } = Math;
const inRoom = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const patioH = (x, z) => { const dx = max(PATIO.x0 - x, 0, x - PATIO.x1), dz = max(PATIO.z0 - z, 0, z - PATIO.z1); const d = hypot(dx, dz); return d >= PATIO.bevel ? 0 : PATIO.top * (1 - d / PATIO.bevel); };
export const ground67 = (x, z) => { if (inBed(x, z)) return BED.top; for (const r of Object.values(ROOMS)) if (inRoom(r, x, z)) return FLOOR; return patioH(x, z); };
const farH = (x, z) => { const r = hypot(x - 4, z + 4); const s = smooth((r - 34) / 46); if (s <= 0) return 0; return s * (11 * (0.62 + 0.38 * sin(x * 0.021 + 1.3) * cos(z * 0.017 - 0.4)) + 3.2 * sin(x * 0.07 + z * 0.02) * sin(z * 0.06 - 0.5) + 2.0 * smooth((r - 100) / 80)); };
const terrainH = (x, z) => farH(x, z);

const mergeG = (list) => mergeGeometries(list.map((g) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.index ? g.toNonIndexed() : g; }));

export function buildBetter67() {
  const G = new THREE.Group(); G.name = 'better67'; const R = rnd(67); const ST = new THREE.Group();
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground67, terrainH, groundTerrain: terrainH, sunAt, moonAt, skyAt, presetAt, windAt, ROOMS, PATIO, DOOR, OAK, SAPLING, YARD };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });
  const KEEP_BOX = [[-17.4, -3.7, 2.9, 2.7], [2.6, -2.5, 5.9, 2.4], [-19.9, -9.0, 19.9, -7.6], [13.8, 1.5, 17.2, 3.6], [8.6, -4.2, 11.6, 0.9], [-2.3, 3.0, 0.8, 8.4]]; // house, patio, wall beds, vegetable bed, bench and bird house, the stone path // ground cover keeps off the house and the patio
  const free = (x, z, m = 0.3) => {
    for (const [a, b, c, d] of KEEP_BOX) if (onBox(x, z, a - m, b - m, c + m, d + m)) return false;
    if (hypot(x - SAPLING.x, z - SAPLING.z) < 0.7) return false; // the sapling's bed
    if (abs(z - 3.2) < 0.5 && x < 5.5) return false; // the mown footpath along the south of the house
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    return true;
  };
  const cap = (x, z) => (hypot(x - 8, z - 2) < 4 ? 0.22 : 0.45);
  const ctx = { ground: ground67, ob, obBox, free, laneDist: () => 9, R, cap };

  // ---------------------------------------------------------------- sky
  const skyObj = buildSky(G, R, { avoid: [] }); S.sky = skyObj;

  // ---------------------------------------------------------------- terrain: a lawn with soft colour variation; far patchwork hills (ep 63 level)
  const axis = (a, b, step) => { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };
  const merge = (...arrs) => [...new Set(arrs.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = merge(axis(-190, -60, 6), axis(-60, -24, 2), axis(-24, 40, 0.5), axis(40, 60, 2), axis(60, 190, 6));
  const ZS = merge(axis(-190, -60, 6), axis(-60, -24, 2), axis(-24, 22, 0.5), axis(22, 60, 2), axis(60, 190, 6));
  const LAWN = ['#7CC46A', '#86CC72', '#72BC62'].map(col), DEEP = col('#4E9A52'), PATH = col('#B4D49C'), HAZE = col('#C4D8EA');
  const FIELDS = ['#8FCB6A', '#A7D468', '#7FBF68', '#B9D870', '#6FB264', '#BFD79A', '#9AC878', '#B4D4A4', '#86C47E'].map(col);
  const hash2 = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
  const fieldCol = (x, z, out) => { const u = x / 22 + 0.4 * sin(z / 37), v = z / 22 + 0.4 * sin(x / 41); out.copy(FIELDS[floor(hash2(floor(u), floor(v)) * FIELDS.length)]); return out; };
  const tmpF = col('#000'); const tc = col('#000');
  const terrCol = (x, z, t) => {
    const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(LAWN[0]).lerp(LAWN[1], n * 0.7).lerp(LAWN[2], smooth(0.5 + 0.5 * sin(x * 0.13 + z * 0.09)) * 0.45);
    const r = hypot(x - 4, z + 4); if (r > 15) t.lerp(fieldCol(x, z, tmpF), smooth((r - 15) / 24));
    const oakD = hypot(x - OAK.x, z - OAK.z); if (oakD < 4.0) t.lerp(DEEP, 0.45 * (1 - smooth((oakD - 1.0) / 3.0)));
    if (abs(z - 3.2) < 0.7 && x < 5.5 && x > -12) t.lerp(PATH, (1 - smooth((abs(z - 3.2) - 0.35) / 0.35)) * 0.9);
    const f = smooth((r - 60) / 150); if (f > 0) t.lerp(HAZE, f * 0.55); return t;
  };
  const terr = (() => { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; pos[k * 3] = x; pos[k * 3 + 1] = terrainH(x, z) - (Object.values(ROOMS).some((r) => inRoom(r, x, z)) ? 0.02 : 0); pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3; terrCol(x, z, tc); cl[k * 3] = tc.r; cl[k * 3 + 1] = tc.g; cl[k * 3 + 2] = tc.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  { const m = new THREE.Mesh(terr, tm(TEX.groundTex(), { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'better67_terrain'; G.add(m); S.terrain = m; }
  const ridges = []; for (let L = 0; L < 3; L++) { const Rr = 232 + L * 30, base = [38, 48, 60][L]; const N = 200, pos = [], colr = [], idx = []; const c0 = col(['#A6C8B0', '#A9C0D8', '#B4C8E4'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = base + 0.4 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -4, z, x, h, z); colr.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `better67_ridge${L}`; G.add(m); ridges.push({ m, base: c0 }); }

  // ---------------------------------------------------------------- the house (Better67House.js), its furnishings (Better67Decor.js), the compound (Better67Garden.js)
  const HOUSE = buildHouse(G); S.house = HOUSE; const DEC = buildDecor(G); S.decor = DEC;
  for (const [id, r] of Object.entries(ROOMS)) { obBox(id + '_walls', r.x0 - 0.1, r.z0 - 0.1, r.x0, r.z1, r.h); obBox(id + '_wallE', r.x1, r.z0 - 0.1, r.x1 + 0.1, r.z1, r.h); }
  S.garden = buildGarden(G, { ground: ground67, R });
  // view flags per shot (setting.better67v): roof, facade, hide: [named wall/part], hideBox: [[x0, y0, z0, x1, y1, z1]] hides every house/decor mesh whose centre lies inside (a see-through for a mirror point of view)
  let _cache = null, _key = null, _hid = [];
  const meshes = () => { if (_cache) return _cache; _cache = []; G.updateMatrixWorld(true); const bb = new THREE.Box3(), sz = new THREE.Vector3(); for (const c of G.children) { if (!/^better67_(living|bedroom|bathroom|kitchen)/.test(c.name) && c !== HOUSE.group) continue; c.traverse((o) => { if (!o.isMesh) return; bb.setFromObject(o); bb.getSize(sz); if (Math.max(sz.x, sz.y, sz.z) > 6) return; _cache.push([o, bb.getCenter(new THREE.Vector3())]); }); } return _cache; };
  S.setView = (v = {}) => { const key = JSON.stringify(v); if (key === _key) return; _key = key; HOUSE.named.roof.visible = !!v.roof; HOUSE.named.facade.visible = !!v.facade; const hide = new Set(v.hide || []); for (const [n, o] of Object.entries(HOUSE.named)) if (n !== 'roof' && n !== 'facade') o.visible = !hide.has(n);
    for (const o of _hid) o.visible = true; _hid = []; if (v.hideBox) for (const [o, c] of meshes()) for (const [x0, y0, z0, x1, y1, z1] of v.hideBox) if (c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1 && c.z >= z0 && c.z <= z1 && o.visible) { o.visible = false; _hid.push(o); } };

  // ---------------------------------------------------------------- the props (Better67Props.js)
  S.P = buildProps({ G, ROOMS, PATIO, DOOR, SAPLING, ground: ground67, R, THREE, ob, obBox, house: HOUSE, decor: DEC });

  // ---------------------------------------------------------------- lawn: hedge ring, oak and trees, grass, flowers, far trees and houses
  S.trees = buildTrees(G, ctx); ob('oakRoots', OAK.x, OAK.z, 1.15, 0.3, { low: true });
  { const sg = group(ST, 0, 0, 0); void sg; }
  bake(ST, G, { lookX: 2, lookZ: 0, far: 30 });
  S.grass = buildGrass(G, ctx, 21000, [[-20, -9, 20, 8.2, 1], [-40, -40, 40, 30, 0.14]], (x, z) => (onBox(x, z, -20, -9, 20, 8.2) ? [0.7, 1.15] : [1.4, 2.6]));
  const flora = createFlora(ctx);
  flora.scatter('daisy', 5.6, -1.0, 11, 4.2, 520, 0.08, 0.15); flora.scatter('clover', 5.6, -1.0, 11, 4.2, 380, 0.08, 0.12); flora.scatter('buttercup', 6.0, 0.4, 10, 4.2, 360, 0.08, 0.15); // v2: low in front of the action (stems <= 0.15 m)
  flora.scatter('cornflower', 6.2, 2.0, 12, 4.4, 300, 0.1, 0.17); flora.scatter('lilac', 6.2, -3.4, 13, 3.4, 240, 0.12, 0.3); flora.scatter('daisy', -18, 3.8, 3, 7.4, 520, 0.08, 0.14); flora.scatter('buttercup', -18, 3.8, 3, 7.4, 360, 0.08, 0.14); flora.scatter('clover', -18, 3.8, 3, 7.4, 300, 0.06, 0.1);
  flora.scatter('lilac', -19.5, -7.6, 19.5, -6.2, 260, 0.3, 0.7); flora.scatter('poppy', -19.5, -7.6, 19.5, -6.2, 60, 0.3, 0.6); flora.scatter('daisy', 6.4, -7, 16, -5, 260, 0.1, 0.3); flora.scatter('poppy', 6.5, -6.4, 14, -4.6, 14, 0.2, 0.34);
  S.flowers = flora.finish(G);
  { const Rf = rnd(6767); const spots = []; const ok = (x, z) => hypot(x - 4, z + 4) > 27 && z < 28;
    const place = (n, kind, vari, rMin, rMax) => { let k = 0, tries = 0; while (k < n && tries++ < n * 30) { const a = Rf() * PI * 2, r = rMin + Rf() * (rMax - rMin); const x = 4 + cos(a) * r, z = -4 + sin(a) * r; if (!ok(x, z)) continue; spots.push([x, z, 0.8 + Rf() * 0.8, kind, vari(Rf)]); k++; } };
    place(50, 'lime', () => 0, 28, 110); place(50, 'birch', (r) => floor(r() * 2), 28, 100); place(56, 'apple', (r) => floor(r() * 2), 28, 90); place(40, 'rowan', () => 0, 28, 90); place(30, 'willow', () => 0, 28, 80);
    S.farTrees = buildFarTrees(G, { ground: terrainH, R: Rf }, spots); }
  // far pastel houses (50-95 m out)
  { const HZ = col('#C4D8EA'); const WALLS = ['#F1EBDD', '#D6E4EC', '#DCE8D6', '#EFD9D9', '#F0E8C4', '#E4E0EE'], ROOFS = ['#6E7F9A', '#7C9A7A', '#B98A92', '#8A7AA0', '#7A8C94', '#9AA7B4'];
    const HS = [[-48, -52, 0.5, 6.4, 4.6], [-26, -74, -0.2, 5.6, 4.2], [18, -66, 0.3, 7.2, 4.8], [46, -46, -0.5, 5.8, 4.4], [66, -18, 0.9, 6.0, 4.4], [60, 22, -0.8, 5.4, 4.0], [-66, -12, 1.2, 6.6, 4.6], [-58, 30, 0.2, 5.6, 4.2], [30, 56, 2.6, 6.2, 4.4], [-18, 64, 3.4, 5.8, 4.2]];
    HS.forEach(([hx, hz, yaw, w, d], hi) => { const hy = min(terrainH(hx - w / 2, hz - d / 2), terrainH(hx + w / 2, hz - d / 2), terrainH(hx - w / 2, hz + d / 2), terrainH(hx + w / 2, hz + d / 2)); const hz2 = 0.12 + 0.5 * smooth((hypot(hx - 4, hz + 4) - 40) / 70); const parts = []; const wc = col(WALLS[hi % WALLS.length]), rc = col(ROOFS[(hi * 3) % ROOFS.length]); const hh = 3.2;
      const put = (g, c) => { g.rotateY(yaw); g.translate(hx, hy, hz); paint(g, '#' + col('#000').copy(c).lerp(HZ, hz2).getHexString()); parts.push(g.toNonIndexed()); };
      const bodyG = new THREE.BoxGeometry(w, hh + 1.4, d); bodyG.translate(0, (hh - 1.4) / 2, 0); put(bodyG, wc);
      const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.45, 0); sh.lineTo(w / 2 + 0.45, 0); sh.lineTo(0, 2.0); sh.closePath(); const roofG = new THREE.ExtrudeGeometry(sh, { depth: d + 0.9, bevelEnabled: false }); roofG.translate(0, hh, -(d + 0.9) / 2); put(roofG, rc);
      const chG = new THREE.BoxGeometry(0.6, 1.5, 0.6); chG.translate(w * 0.28, hh + 1.4, 0.25 * d); put(chG, col('#B8B0A8'));
      const m = new THREE.Mesh(mergeG(parts), VCM); m.name = `better67_house${hi}`; m.castShadow = false; m.receiveShadow = false; G.add(m); });
  }

  // ---------------------------------------------------------------- marks (plan frame): [x, z, heading deg]
  S.marks = {};
  S.update = (t, camera, view) => { S.setView(view || {}); DEC.update(t); if (S.garden.update) S.garden.update(t);
    { const g = groundTintAt(t); const white = col('#FFFFFF'); const tcol = col('#000'); for (const [m, c, f] of [[S.terrain.material, GROUND_NIGHT, 0], [S.grass.mesh.material, GROUND_NIGHT, 0], [S.flowers.stems.material, GROUND_NIGHT, 0], ...S.flowers.materials.map((m) => [m, FLOWER_NIGHT, 1])]) m.color.copy(white).lerp(tcol.set(c), f ? g.flower : g.k); }
    skyObj.update(t); const sk = skyObj.state; S.trees.update(t); S.grass.update(t); S.flowers.update(t);
    const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; const mul = clamp(0.2 + lum(sk.horizon) * 0.78, 0.3, 0.97); ridges.forEach((r, i) => { r.m.material.color.setRGB(mul, mul, mul).lerp(sk.horizon, 0.1 + 0.12 * i); });
    S.P.update(t);
  };
  S.update(0);
  return S;
}
export { texOf };
