// Episode 67 "A Little Better Every Day": the world of PLAN.md 2.5. Opt-in (setting.better67). A cut-away cottage (kids' room hub, bathroom, kitchen) with a flush patio and the
// ep 63-style lawn, oak, flower beds, hedge ring and far trees (Better67Flora.js / Better67Sky.js are forks of the ep 63 modules; Sheep63Tex.js helpers are imported read-only).
// Metres, y up, +x east, +z south (camera side); heading 0 faces +z, 90 = +x. The south wall of every room is OPEN (dollhouse): lenses stand outside it.
// The north walls are single-sided planes facing +z (a lens behind one, e.g. the bathroom mirror POV, sees through it).
// ground(x, z): 0.012 on every room floor (a 12 mm slab), the flush bevelled patio 0.03, 0 on the lawn: the stage, the paws and every check use THIS one function.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, rnd, tm, VCM, mesh, vmesh, bx, vbx, vcyl, vball, vrod, group, bake, paint, onBox, glowSprite } from './Sheep63Tex.js';
import { createFlora, buildGrass, buildTrees, buildHedge, buildFarTrees } from './Better67Flora.js';
import { buildSky, sunAt, moonAt, skyAt, presetAt, windAt, groundTintAt, GROUND_NIGHT, FLOWER_NIGHT, HEMI_GROUND, SHAFT_COLOR, MOTE_COLOR, FILL_COLOR } from './Better67Sky.js';
import { buildProps, texOf } from './Better67Props.js';

export { sunAt, moonAt, skyAt, presetAt, windAt, HEMI_GROUND, SHAFT_COLOR, MOTE_COLOR, FILL_COLOR };
const { PI, sin, cos, min, max, abs, hypot, floor } = Math;

// ------------------------------------------------------------------ layout (PLAN.md 2.5)
export const ROOMS = {
  KR: { x0: -2.6, x1: 2.6, z0: -2.2, z1: 2.0, h: 2.6, wall: '#F8EBC8', floor: 'plank', name: "kids' room" },
  BA: { x0: -10.6, x1: -7.1, z0: -2.2, z1: 1.2, h: 2.6, wall: '#CFEDEA', floor: 'tile', name: 'bathroom' },
  KI: { x0: -7.0, x1: -2.7, z0: -2.2, z1: 1.6, h: 2.6, wall: '#FBE0C6', floor: 'plank2', name: 'kitchen' },
};
export const PATIO = { x0: 2.7, x1: 5.6, z0: -2.2, z1: 2.0, top: 0.03, bevel: 0.12 };
export const FLOOR = 0.012;
export const WINDOW = { cx: 0.6, w: 1.3, sill: 1.15, top: 2.2 }; // the arched moon window in the kids' room north wall
export const DOOR = { z0: 0.0, z1: 1.2, x: 2.6 }; // the French door in the kids' room east wall
export const OAK = { x: 12.0, z: -4.0 };
export const SAPLING = { x: 9.2, z: -2.4 };
const inRoom = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const patioH = (x, z) => { const dx = max(PATIO.x0 - x, 0, x - PATIO.x1), dz = max(PATIO.z0 - z, 0, z - PATIO.z1); const d = hypot(dx, dz); return d >= PATIO.bevel ? 0 : PATIO.top * (1 - d / PATIO.bevel); };
export const ground67 = (x, z) => { for (const r of Object.values(ROOMS)) if (inRoom(r, x, z)) return FLOOR; return patioH(x, z); };
const farH = (x, z) => { const r = hypot(x - 4, z + 4); const s = smooth((r - 34) / 46); if (s <= 0) return 0; return s * (11 * (0.62 + 0.38 * sin(x * 0.021 + 1.3) * cos(z * 0.017 - 0.4)) + 3.2 * sin(x * 0.07 + z * 0.02) * sin(z * 0.06 - 0.5) + 2.0 * smooth((r - 100) / 80)); };
const terrainH = (x, z) => farH(x, z);

const mergeG = (list) => mergeGeometries(list.map((g) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.index ? g.toNonIndexed() : g; }));

/** canvas textures for the rooms (kept tiny: 128-256 px) */
function canvasTex(w, h, draw, repeat = null) {
  if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (repeat) t.repeat.set(...repeat); return t;
}
const tileTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#F4F6F4'; g.fillRect(0, 0, w, h); g.fillStyle = '#BFE3EA'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.strokeStyle = '#DDE6E8'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
const stripeTex = (a, b) => canvasTex(128, 64, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let x = 0; x < w; x += 32) g.fillRect(x + 4, 0, 14, h); });

export function buildBetter67() {
  const G = new THREE.Group(); G.name = 'better67'; const R = rnd(67); const ST = new THREE.Group();
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground67, terrainH, groundTerrain: terrainH, sunAt, moonAt, skyAt, presetAt, windAt, ROOMS, PATIO, WINDOW, DOOR, OAK, SAPLING };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });
  const KEEP_BOX = [[-10.9, -2.5, 2.9, 2.4], [2.6, -2.5, 5.9, 2.4]]; // ground cover keeps off the house and the patio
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
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; pos[k * 3] = x; pos[k * 3 + 1] = terrainH(x, z) - (inRoom(ROOMS.KR, x, z) || inRoom(ROOMS.BA, x, z) || inRoom(ROOMS.KI, x, z) ? 0.02 : 0); pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3; terrCol(x, z, tc); cl[k * 3] = tc.r; cl[k * 3 + 1] = tc.g; cl[k * 3 + 2] = tc.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  { const m = new THREE.Mesh(terr, tm(TEX.groundTex(), { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'better67_terrain'; G.add(m); S.terrain = m; }
  const ridges = []; for (let L = 0; L < 3; L++) { const Rr = 232 + L * 30, base = [38, 48, 60][L]; const N = 200, pos = [], colr = [], idx = []; const c0 = col(['#A6C8B0', '#A9C0D8', '#B4C8E4'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = base + 0.4 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -4, z, x, h, z); colr.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `better67_ridge${L}`; G.add(m); ridges.push({ m, base: c0 }); }

  // ---------------------------------------------------------------- the house: floors, walls (dollhouse: south side open), the flush patio
  const wallMat = (c, tex = null, side = THREE.DoubleSide) => new THREE.MeshStandardMaterial({ color: c, map: tex, roughness: 0.92, metalness: 0, side });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.6 });
  const floorTex = { plank: TEX.plankTex(53), plank2: TEX.plankTex(57), tile: tileTex() }; for (const t of Object.values(floorTex)) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  if (floorTex.tile) floorTex.tile.repeat.set(5, 5); if (floorTex.plank) floorTex.plank.repeat.set(3, 3); if (floorTex.plank2) floorTex.plank2.repeat.set(3, 3);
  const T = 0.1; // wall thickness
  for (const [id, r] of Object.entries(ROOMS)) {
    const W = r.x1 - r.x0, D = r.z1 - r.z0;
    // floor slab (top at FLOOR)
    { const m = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.06, D + 0.2), new THREE.MeshStandardMaterial({ map: floorTex[r.floor], color: id === 'KR' ? '#F4E4C8' : '#FFFFFF', roughness: 0.8 })); m.position.set((r.x0 + r.x1) / 2, FLOOR - 0.03, (r.z0 + r.z1) / 2); m.receiveShadow = true; m.name = `better67_${id}_floor`; G.add(m); }
    // north wall: ONE single-sided plane facing +z (the lens behind it sees through), with the arched window in the kids' room
    { const sh = new THREE.Shape(); sh.moveTo(r.x0, 0); sh.lineTo(r.x1, 0); sh.lineTo(r.x1, r.h); sh.lineTo(r.x0, r.h); sh.closePath();
      if (id === 'KR') { const { cx, w, sill, top } = WINDOW; const hole = new THREE.Path(); const rr = w / 2; hole.moveTo(cx - rr, sill); hole.lineTo(cx + rr, sill); hole.lineTo(cx + rr, top - rr); hole.absarc(cx, top - rr, rr, 0, PI, false); hole.closePath(); sh.holes.push(hole); }
      const g = new THREE.ShapeGeometry(sh, 12); const m = new THREE.Mesh(g, wallMat(r.wall, null, THREE.FrontSide)); m.position.set(0, 0, r.z0); m.receiveShadow = true; m.name = `better67_${id}_north`; G.add(m); S.props[`${id}_north`] = m;
      // a darker baseboard strip and a chair rail
      const bb = new THREE.Mesh(new THREE.BoxGeometry(W, 0.1, 0.03), trimMat); bb.position.set((r.x0 + r.x1) / 2, 0.06, r.z0 + 0.015); G.add(bb); }
    // side walls (double-sided boxes), the east of the kids' room has the French door opening
    const side = (x, z0, z1, hole = null) => { const L = z1 - z0; const mk = (a, b, h0, h1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(T, h1 - h0, b - a), wallMat(r.wall)); m.position.set(x, (h0 + h1) / 2, (a + b) / 2); m.receiveShadow = true; m.castShadow = true; G.add(m); return m; };
      if (!hole) mk(z0, z1, 0, r.h); else { mk(z0, hole[0], 0, r.h); mk(hole[1], z1, 0, r.h); mk(hole[0], hole[1], 2.1, r.h); } void L; };
    side(r.x0 - T / 2, r.z0, r.z1); side(r.x1 + T / 2, r.z0, r.z1, id === 'KR' ? [DOOR.z0, DOOR.z1] : null);
    obBox(`${id}_walls`, r.x0 - T, r.z0 - T, r.x0, r.z1, r.h); obBox(`${id}_wallE`, r.x1, r.z0 - T, r.x1 + T, r.z1, r.h);
  }
  // the roof edge of the south facade is open; a thin top plate along the north walls (eave) reads as a house from the lawn
  { const eave = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.14, 0.5), wallMat('#8FA6C8')); eave.position.set(-4.0, 2.67, -2.35); G.add(eave); }
  // the patio: a flush 3 cm slab with a 12 cm bevel
  { const b = PATIO.bevel, h = PATIO.top; const pts = (e, y) => [[PATIO.x0 - e, y, PATIO.z0 - e], [PATIO.x1 + e, y, PATIO.z0 - e], [PATIO.x1 + e, y, PATIO.z1 + e], [PATIO.x0 - e, y, PATIO.z1 + e]];
    const top = pts(0, h), bot = pts(b, 0); const P = [], U = []; const tri = (a, c, d) => { for (const v of [a, c, d]) { P.push(...v); U.push(v[0], v[2]); } };
    tri(top[0], top[3], top[2]); tri(top[0], top[2], top[1]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri(top[i], bot[i], bot[j]); tri(top[i], bot[j], top[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, tm(TEX.flagTex(301), { side: THREE.DoubleSide, color: '#E6EAF0' })); m.receiveShadow = true; m.name = 'better67_patio'; G.add(m); }

  // ---------------------------------------------------------------- the props (Better67Props.js)
  S.P = buildProps({ G, ROOMS, PATIO, WINDOW, DOOR, SAPLING, ground: ground67, R, THREE, canvasTex, stripeTex, ob, obBox });

  // ---------------------------------------------------------------- lawn: hedge ring, oak and trees, grass, flowers, far trees and houses
  S.trees = buildTrees(G, ctx); ob('oakRoots', OAK.x, OAK.z, 1.15, 0.3, { low: true });
  for (const [x, z, w] of [[-4, 4.6, 5], [3, 4.8, 4]]) { const hd = buildHedge(G, { x, z, w, d: 0.8, h: 1.1 }, R); for (const c of hd.cores) mesh(c, VCM, 0, 0, 0, ST); obBox('hedge', x - w / 2, z - 0.4, x + w / 2, z + 0.4, 1.1); }
  { const sg = group(ST, 0, 0, 0); void sg; }
  bake(ST, G, { lookX: 2, lookZ: 0, far: 30 });
  S.grass = buildGrass(G, ctx, 15000, [[-12, -8, 26, 6, 1], [-40, -40, 40, 30, 0.14]], (x, z) => (onBox(x, z, -12, -8, 26, 6) ? [0.7, 1.15] : [1.4, 2.6]));
  const flora = createFlora(ctx);
  flora.scatter('daisy', 5.6, -1.0, 11, 4.2, 520, 0.08, 0.15); flora.scatter('clover', 5.6, -1.0, 11, 4.2, 380, 0.08, 0.12); flora.scatter('buttercup', 6.0, 0.4, 10, 4.2, 360, 0.08, 0.15); // v2: low in front of the action (stems <= 0.15 m)
  flora.scatter('cornflower', 6.2, 2.0, 12, 4.4, 300, 0.1, 0.17); flora.scatter('lilac', 6.2, -3.4, 13, 3.4, 240, 0.12, 0.3); flora.scatter('daisy', -12, 3.6, 3, 5.6, 380, 0.1, 0.3); flora.scatter('buttercup', -12, 3.6, 3, 5.6, 260, 0.12, 0.3);
  flora.scatter('lilac', -12, -4.0, -3, -2.6, 140, 0.12, 0.3); flora.scatter('daisy', 6.4, -7, 16, -5, 260, 0.1, 0.3); flora.scatter('poppy', 6.5, -6.4, 14, -4.6, 14, 0.2, 0.34);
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
  S.update = (t) => {
    { const g = groundTintAt(t); const white = col('#FFFFFF'); const tcol = col('#000'); for (const [m, c, f] of [[S.terrain.material, GROUND_NIGHT, 0], [S.grass.mesh.material, GROUND_NIGHT, 0], [S.flowers.stems.material, GROUND_NIGHT, 0], ...S.flowers.materials.map((m) => [m, FLOWER_NIGHT, 1])]) m.color.copy(white).lerp(tcol.set(c), f ? g.flower : g.k); }
    skyObj.update(t); const sk = skyObj.state; S.trees.update(t); S.grass.update(t); S.flowers.update(t);
    const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; const mul = clamp(0.2 + lum(sk.horizon) * 0.78, 0.3, 0.97); ridges.forEach((r, i) => { r.m.material.color.setRGB(mul, mul, mul).lerp(sk.horizon, 0.1 + 0.12 * i); });
    S.P.update(t);
  };
  S.update(0);
  return S;
}
export { texOf };
