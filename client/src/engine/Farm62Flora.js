// Episode 62 "Old MacDonald Had a Farm" (Gate to Gate): the plants of PLAN.md SET MAP: daisy / clover / cosmos / lupin flowers (instanced), wind-swayed grass tufts (instanced, 1 draw call),
// pond reeds and pebbles, the named trees (T1 blossom on the hill, O1 and O2 the paddock oaks, lime, birches, back oak and blossoms) as branched bark skeletons carrying alpha-cut leaf-clump cards,
// and the far trees on the patchwork hills (lime, birch, blossom, three different dark pines; never one repeated cone). Copy patterns of Manger61Flora.js (never edited). Opt-in (setting.farm62).
// Everything that moves is a pure function of song time: leaves and grass follow windAt(t) (breeze 115-127, gust 136.86-139.5). Draw calls: trees bake into 2-3 meshes, leaves 1 per species, grass 1, flowers 1 + 4.
import { THREE, mergeGeometries, V, col, clamp, smooth, rad, rnd, group, mesh, paint, tubeGeo, bake, VCM, leafCardTex, barkTex } from './Farm62Tex.js';
import { windAt } from './Farm62Sky.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt } = Math;
const WIND = { value: 0 }; const WINDK = { value: 0.3 }; // shared song-time uniforms of every leaf and grass material

// ------------------------------------------------------------------ flowers
function headGeo(kind) {
  const parts = []; const add = (g, c, x = 0, y = 0, z = 0, sc = null) => { if (sc) g.scale(...sc); g.translate(x, y, z); parts.push(paint(g, c)); };
  if (kind === 'daisy') { add(new THREE.CylinderGeometry(0.04, 0.036, 0.008, 10, 1), '#ffffff'); add(new THREE.SphereGeometry(0.013, 6, 4), '#F2D45C', 0, 0.006, 0); }
  else if (kind === 'clover') { add(new THREE.SphereGeometry(0.03, 7, 5), '#ffffff', 0, 0.01, 0, [1, 0.85, 1]); add(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 3, 1), '#5E9A4A', 0, -0.012, 0); }
  else if (kind === 'cosmos') { add(new THREE.CylinderGeometry(0.052, 0.046, 0.008, 8, 1), '#ffffff'); add(new THREE.SphereGeometry(0.014, 6, 4), '#F2D45C', 0, 0.006, 0); }
  else if (kind === 'lupin') { for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.03 - i * 0.0035, 6, 4), i % 2 ? '#ffffff' : '#f4f0ff', 0, 0.02 + i * 0.034, 0); }
  return mergeGeometries(parts);
}
const HEAD_H = { daisy: 0.01, clover: 0.01, cosmos: 0.01, lupin: 0.2 };
const PALETTE = {
  daisy: ['#F8F6F0', '#FFFFFF', '#F8F6F0', '#F2D45C', '#F8F6F0'],
  clover: ['#F6F4F8', '#B9A2E0', '#F6F4F8', '#C9B8F0', '#FFFFFF'],
  cosmos: ['#F2A6C0', '#E889B0', '#C9A8E8', '#F8F6F0', '#F2A6C0'],
  lupin: ['#9A7ED0', '#E889B0', '#F0F0F8', '#B79AE0'],
};
/** Flora collector: add flowers anywhere, `finish(G)` builds the instanced meshes. ctx: { ground, free, laneDist, R } */
export function createFlora(ctx) {
  const { ground, free, laneDist, R } = ctx; const lists = { daisy: [], clover: [], cosmos: [], lupin: [] }; const stems = []; let count = 0;
  function addFlower(kind, x, z, h, hex, y = null) {
    const base = y ?? ground(x, z); const hh = max(0.05, h - HEAD_H[kind]); const lean = (R() - 0.5) * 0.3;
    stems.push({ x, y: base, z, h: hh, lean, ry: R() * 6.28 }); lists[kind].push({ x: x + sin(lean) * hh * 0.5, y: base + hh, z, c: col(hex), s: 0.85 + R() * 0.45, tilt: (R() - 0.5) * 0.7, ry: R() * 6.28 }); count++;
  }
  const cap = (x, z) => (laneDist(x, z) < 1.2 ? 0.2 : 0.34); // low near the gravel paths
  function scatter(kind, x0, z0, x1, z1, n, hMin, hMax) {
    for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (!free(x, z, 0.08) || laneDist(x, z) < 0.5) continue; const pal = PALETTE[kind]; addFlower(kind, x, z, min(cap(x, z), hMin + R() * (hMax - hMin)), pal[floor(R() * pal.length)]); }
  }
  function bed(x0, z0, x1, z1, dens, mix = { cosmos: 0.35, daisy: 0.25, lupin: 0.2, clover: 0.2 }) { const n = floor((x1 - x0) * (z1 - z0) * dens); for (const [k, w] of Object.entries(mix)) scatter(k, x0, z0, x1, z1, floor(n * w), k === 'lupin' ? 0.24 : 0.14, k === 'lupin' ? 0.46 : 0.3); }
  /** elliptic drift of one or two species (meadow daisies, hill clover) */
  function drift(cx, cz, rx, rz, n, kinds = ['daisy']) {
    for (let i = 0; i < n; i++) { const a = R() * PI * 2, d = sqrt(R()); const x = cx + cos(a) * d * rx, z = cz + sin(a) * d * rz; if (!free(x, z, 0.08) || laneDist(x, z) < 0.5) continue; const k = kinds[floor(R() * kinds.length)]; const pal = PALETTE[k]; addFlower(k, x, z, min(cap(x, z), 0.12 + R() * 0.2), pal[floor(R() * pal.length)]); }
  }
  function finish(G) {
    const q = new THREE.Object3D(); const out = { heads: {}, stems: null };
    const stemGeo = new THREE.CylinderGeometry(0.0042, 0.0055, 1, 3, 1); stemGeo.translate(0, 0.5, 0); stemGeo.deleteAttribute('uv'); stemGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(stemGeo.attributes.position.count * 2), 2));
    const sm = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), max(1, stems.length)); sm.count = stems.length; sm.castShadow = false; sm.receiveShadow = true; sm.name = 'farm62_stems';
    const greens = ['#5E9A4A', '#6FAF52', '#55904A'].map(col);
    stems.forEach((s, i) => { q.position.set(s.x, s.y, s.z); q.rotation.set(0, s.ry, s.lean); q.scale.set(1, s.h, 1); q.updateMatrix(); sm.setMatrixAt(i, q.matrix); sm.setColorAt(i, greens[i % 3]); }); if (stems.length) sm.instanceColor.needsUpdate = true; G.add(sm); out.stems = sm;
    for (const [kind, list] of Object.entries(lists)) {
      const im = new THREE.InstancedMesh(headGeo(kind), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), max(1, list.length)); im.count = list.length; im.castShadow = false; im.receiveShadow = true; im.name = `farm62_${kind}`;
      list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.tilt, f.ry, f.tilt * 0.5); q.scale.setScalar(f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); if (list.length) im.instanceColor.needsUpdate = true; G.add(im); out.heads[kind] = im;
    }
    out.count = count; return out;
  }
  return { addFlower, scatter, bed, drift, finish, get count() { return count; } };
}

// ------------------------------------------------------------------ grass: crossed blades, mint-meadow greens, instanced (1 draw call), swayed by the wind in the vertex shader
/** n tufts inside the boxes `areas` = [[x0, z0, x1, z1, weight], ...]; keeps off every obstacle, path and puddle (ctx.free) */
export function buildGrass(G, ctx, n = 6000, areas = [[-22, -20, 24, 16, 1]]) {
  const { ground, free, laneDist, R } = ctx;
  const blade = []; for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + 0.3; const g = new THREE.ConeGeometry(0.012, 0.17 + (k % 3) * 0.035, 3, 1); g.translate(0, 0.085, 0); g.rotateZ((k % 2 ? 1 : -1) * 0.25); g.rotateY(a); blade.push(g.toNonIndexed()); }
  const geo = mergeGeometries(blade.map((g) => { g.deleteAttribute('uv'); return g; })); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const list = []; let tries = 0; const W = areas.reduce((s, a) => s + a[4] * (a[2] - a[0]) * (a[3] - a[1]), 0);
  while (list.length < n && tries++ < n * 8) { let r = R() * W, a = areas[0]; for (const b of areas) { r -= b[4] * (b[2] - b[0]) * (b[3] - b[1]); if (r <= 0) { a = b; break; } } const x = a[0] + R() * (a[2] - a[0]), z = a[1] + R() * (a[3] - a[1]); if (free(x, z, 0.04) && laneDist(x, z) > 0.8) list.push([x, z]); }
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = WIND; sh.uniforms.uWindK = WINDK;
    sh.vertexShader = 'uniform float uTime; uniform float uWindK;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
    { vec3 ip = vec3(instanceMatrix[3]); float ph = ip.x * 1.3 + ip.z * 0.9; float k = 0.5 + 1.7 * uWindK;
      float w = sin(uTime * 1.9 + ph) * 0.6 + sin(uTime * 3.1 + ph * 1.7) * 0.4; transformed.x += w * 0.03 * k * position.y * 5.0; transformed.z += w * 0.018 * k * position.y * 5.0; }
#endif`); };
  mat.customProgramCacheKey = () => 'farm62grass';
  const im = new THREE.InstancedMesh(geo, mat, list.length); im.castShadow = false; im.receiveShadow = true; im.name = 'farm62_grass'; im.frustumCulled = false;
  const q = new THREE.Object3D(); const cs = ['#9DBA5A', '#B3B95E', '#8FAE52', '#C2B866', '#7FA24E', '#C9B260'].map(col); // autumn meadow (v2 contract): sage, olive, straw and dry tufts
  list.forEach(([x, z], i) => { q.position.set(x, ground(x, z) - 0.01, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(0.7 + R() * 0.8); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, cs[floor(R() * cs.length)]); }); im.instanceColor.needsUpdate = true; G.add(im);
  return { mesh: im, count: list.length, blades: 6, update(t) { WIND.value = t; WINDK.value = windAt(t); } };
}

// ------------------------------------------------------------------ pond reeds (lilac plumes), pebbles on the banks
/** reeds on the west bank of the pond and pebbles round it. ctx.pond = { cx, cz, rx, rz } */
export function buildPondPlants(G, ctx) {
  const { ground, R, pond } = ctx; const q = new THREE.Object3D(); const eAt = (x, z) => hypot((x - pond.cx) / pond.rx, (z - pond.cz) / pond.rz);
  // EP62 set rules: reeds <= 0.7 m, a few sparse clumps only (never a wall); cattail heads 0.18 x 0.035 m with round ends; clear of the lenses, the east bank and the ramp
  const CL = [[-6.3, 2.3], [-5.4, 2.75], [-2.9, 0.1]]; // clump centres: north-west bank (>= 1.7 m from every pond lens) and one beside the duck house, away from the ramp
  const spots = CL.map((c) => c.slice());
  const blades = []; const addG = (g, c) => { g.deleteAttribute('uv'); blades.push(paint(g.toNonIndexed(), c)); };
  for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; const h = 0.38 + (k % 3) * 0.1; const d = 0.05 + (k % 2) * 0.04; const lean = 0.12 + 0.05 * (k % 3);
    const g = new THREE.ConeGeometry(0.009, h, 3, 1); g.translate(0, h / 2, 0); g.rotateZ(lean); g.rotateY(a); g.translate(cos(a) * d, 0, sin(a) * d); addG(g, k % 3 === 0 ? '#5E9A4A' : '#6AAE56');
    if (k % 2 === 0) { const c = new THREE.CapsuleGeometry(0.0175, 0.145, 2, 6); c.translate(0, h - 0.02, 0); c.rotateZ(lean); c.rotateY(a); c.translate(cos(a) * d, 0, sin(a) * d); addG(c, '#8E78B8'); } } // tallest tip ~0.64 m
  const rg = mergeGeometries(blades); rg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rg.attributes.position.count * 2), 2));
  const reeds = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), spots.length); reeds.castShadow = false; reeds.name = 'farm62_reeds';
  spots.forEach(([x, z], i) => { q.position.set(x, max(ground(x, z), -0.2) - 0.02, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(0.9 + R() * 0.1); q.updateMatrix(); reeds.setMatrixAt(i, q.matrix); reeds.setColorAt(i, col('#ffffff').multiplyScalar(0.92 + R() * 0.08)); }); reeds.instanceColor.needsUpdate = true; G.add(reeds);
  const pg = new THREE.DodecahedronGeometry(0.06, 0); pg.deleteAttribute('uv'); pg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pg.attributes.position.count * 2), 2));
  const peb = []; for (let i = 0; i < 90; i++) { const a = R() * PI * 2, e = 0.9 + R() * 0.18; const x = pond.cx + cos(a) * pond.rx * e, z = pond.cz + sin(a) * pond.rz * e; if (eAt(x, z) < 1.2 && hypot(x + 5.2, z - 0.2) > 1.1) peb.push([x, z, 0.6 + R() * 1.1]); }
  const pm = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), peb.length); pm.castShadow = false; pm.name = 'farm62_pebbles'; const pc = ['#CFC8D4', '#B9C4D0', '#D8D4CC', '#A8B0BC', '#E0DCD6'].map(col);
  peb.forEach(([x, z, s], i) => { q.position.set(x, ground(x, z) + 0.01, z); q.rotation.set(R() * 3, R() * 3, R() * 3); q.scale.set(s, s * 0.6, s * (0.8 + R() * 0.4)); q.updateMatrix(); pm.setMatrixAt(i, q.matrix); pm.setColorAt(i, pc[i % 5]); }); pm.instanceColor.needsUpdate = true; G.add(pm);
  return { reeds, pebbles: pm, reedCount: spots.length, reedSpots: spots, pebbleCount: peb.length };
}

// ------------------------------------------------------------------ trees
let BARK_M = null; const LEAF_M = new Map();
function barkMat() { if (!BARK_M) { const map = barkTex(); map.wrapS = map.wrapT = THREE.RepeatWrapping; BARK_M = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95, metalness: 0 }); } return BARK_M; }
function leafMat(kind, sway) {
  if (LEAF_M.has(kind)) return LEAF_M.get(kind);
  const m = new THREE.MeshStandardMaterial({ map: leafCardTex(kind), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.7, metalness: 0 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = WIND; sh.uniforms.uSway = { value: sway }; sh.uniforms.uWindK = WINDK;
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/normal\s*\*=\s*faceDirection;/g, '').replace(/normal\s*=\s*normal\s*\*\s*faceDirection;/g, ''));
    sh.vertexShader = 'uniform float uTime; uniform float uSway; uniform float uWindK;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
    { vec3 ip = vec3(instanceMatrix[3]); float ph = ip.x * 0.9 + ip.z * 0.7 + ip.y * 0.35; float k = 0.5 + 1.7 * uWindK;
      float w = sin(uTime * 1.6 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.4;
      transformed += vec3(w, 0.3 * sin(uTime * 2.2 + ph * 1.3), w * 0.55) * uSway * k * (0.6 + position.y); }
#endif`); };
  m.customProgramCacheKey = () => 'farm62leaf'; LEAF_M.set(kind, m); return m;
}
/** a leaf clump: 3 crossed vertical cards and 1 tilted card (8 triangles), normals bent outward from the clump centre so the clump shades as a soft ball */
function clumpGeo() {
  const parts = []; for (let k = 0; k < 4; k++) { const g = new THREE.PlaneGeometry(1, 1); if (k === 3) g.rotateX(-PI / 2 + 0.35); else g.rotateY(k / 3 * PI); parts.push(g); }
  const g = mergeGeometries(parts); const P = g.attributes.position, N = g.attributes.normal; const v = V();
  for (let i = 0; i < P.count; i++) { v.set(P.getX(i), P.getY(i) + 0.25, P.getZ(i)).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return g;
}
/** bark tube with a real u/v (around, along) so the bark map tiles at about 1 m */
function barkTube(pts, rf, cf, seg, len, r0) { const g = tubeGeo(pts, rf, cf, seg); const N = pts.length - 1; const uv = g.attributes.uv; const around = max(1, Math.round(2 * PI * r0 / 0.35));
  for (let i = 0; i <= N; i++) for (let k = 0; k <= seg; k++) uv.setXY(i * (seg + 1) + k, k / seg * around, i / N * len / 0.8); return g; }
const BARK = { maple: ['#7A6A5C', '#54463C'], beech: ['#8E8A84', '#6A665E'], oak: ['#7A6E62', '#54483E'], lime: ['#8A8072', '#665C50'], birch: ['#EDEAE4', '#B8B4AC'], blossom: ['#6E5E54', '#4E4440'], pine: ['#6A5E52', '#443A32'] };
const SWAY = { maple_fire: 0.045, maple_red: 0.045, oak_fall: 0.04, birch_gold: 0.05, beech_copper: 0.04, oak: 0.04, lime: 0.045, birch: 0.05, blossom: 0.04, pine: 0.02 };

/** the named trees of PLAN.md (T1, O1, O2) and the farm's own: crown extents exact in world metres (y absolute). Returns { names, update, leaves, clumps }.
 *  ob(name,x,z,r,h) registers each trunk for the clipping gate. */
export function buildTrees(G, ctx) {
  const { ground, ob } = ctx; const root = new THREE.Group(); const out = { names: [], leaves: {}, clumps: 0, crowns: {} }; const CL = {};
  const roots = (parent, R, r0, n, cf) => { for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + R() * 0.6; const L = r0 * (1.6 + R() * 1.0); const pts = [];
    for (let i = 0; i <= 4; i++) { const u = i / 4; pts.push(V(cos(a) * (r0 * 0.5 + L * u), 0.22 * r0 * 3 * (1 - u) ** 1.5 - 0.05 * u, sin(a) * (r0 * 0.5 + L * u))); }
    parent.add(mesh(barkTube(pts, (u) => r0 * 0.55 * (1 - 0.85 * u), cf, 5, L, r0 * 0.5), barkMat(), 0, 0, 0)); } };
  /** spec: kind, seed, H (trunk height above ground), r0, lean [dx, dz], y0 / y1 (crown, world y), rx / rz (crown reach), n (clumps), size, base / hi tints, limbs */
  const tree = (name, x, z, s) => {
    const gy = ground(x, z); const g = group(root, x, gy, z); out.names.push(name); const R = rnd(s.seed); const kind = s.kind; const bk = BARK[s.bark || kind] || BARK.oak;
    const cf = (c, u, a, i) => c.set(bk[0]).lerp(col(bk[1]), 0.5 + 0.5 * sin(a * 3 + i * 0.9)).multiplyScalar(0.92 + 0.16 * u);
    const lean = s.lean || [0, 0]; const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(lean[0] * u * u + 0.06 * sin(u * 5 + s.seed), s.H * u, lean[1] * u * u + 0.06 * cos(u * 4 + s.seed))); }
    g.add(mesh(barkTube(pts, (u, a) => s.r0 * (1 - 0.42 * u) * (1 + 0.06 * sin(a * 3 + u * 7 + s.seed)) * (u < 0.12 ? 1 + (0.12 - u) * 2.5 : 1), cf, 10, s.H, s.r0), barkMat(), 0, 0, 0));
    roots(g, R, s.r0, 5, cf);
    const top = pts[8]; const yc = (s.y0 + s.y1) / 2 - gy, ry = (s.y1 - s.y0) / 2; const cx = top.x * 0.6, cz = top.z * 0.6; const rx = s.rx - s.size * 0.4, rz = (s.rz || s.rx) - s.size * 0.4; const ryy = ry - s.size * 0.35;
    // limbs: tapering tubes from the trunk top to points inside the lower crown, each with a side branch; leaf clumps also sit on every limb tip
    const tips = []; const nl = s.limbs ?? 5;
    for (let k = 0; k < nl; k++) { const a = k / nl * PI * 2 + R(); const d = 0.55 + 0.35 * R(); const tgt = V(cx + cos(a) * rx * d, yc + ryy * (0.1 + 0.5 * R()) - ryy * 0.2, cz + sin(a) * rz * d); const mid = top.clone().lerp(tgt, 0.5); mid.y += 0.25 + 0.2 * R();
      const lp = [top.clone(), top.clone().lerp(mid, 0.5), mid, mid.clone().lerp(tgt, 0.5), tgt]; const rr = s.r0 * (0.5 - 0.1 * R());
      g.add(mesh(barkTube(lp, (u) => rr * (1 - 0.8 * u), cf, 6, tgt.distanceTo(top), rr), barkMat(), 0, 0, 0)); tips.push(tgt);
      const sb = V(tgt.x + (R() - 0.5) * 1.0, tgt.y + 0.4 + 0.5 * R(), tgt.z + (R() - 0.5) * 1.0); g.add(mesh(barkTube([mid.clone(), mid.clone().lerp(sb, 0.5).add(V(0, 0.15, 0)), sb], (u) => rr * 0.5 * (1 - 0.8 * u), cf, 5, mid.distanceTo(sb), rr * 0.5), barkMat(), 0, 0, 0)); tips.push(sb); for (let q2 = 0; q2 < 2; q2++) { const tw = V(sb.x + (R() - 0.5) * 0.9, sb.y + 0.2 + 0.4 * R(), sb.z + (R() - 0.5) * 0.9); g.add(mesh(barkTube([sb.clone(), sb.clone().lerp(tw, 0.5).add(V(0, 0.08, 0)), tw], (u) => rr * 0.26 * (1 - 0.8 * u) + 0.004, cf, 4, sb.distanceTo(tw), rr * 0.26), barkMat(), 0, 0, 0)); tips.push(tw); } }
    // clumps: random in the crown ellipsoid (denser toward the surface: r^0.55), flattened below, tinted lighter at the sunlit top and darker inside
    const L = (CL[kind] ||= []); const lo = s.y0 - gy;
    for (let i = 0; i < s.n; i++) { let ux, uy, uz, l2; do { ux = R() * 2 - 1; uy = R() * 2 - 1; uz = R() * 2 - 1; l2 = ux * ux + uy * uy + uz * uz; } while (l2 > 1 || l2 < 0.0004); const rr = Math.pow(sqrt(l2), 0.55) / sqrt(l2); ux *= rr; uy *= rr; uz *= rr; if (uy < 0) uy *= 0.75;
      const px = cx + ux * rx, py = max(lo + s.size * 0.3, yc + uy * ryy), pz = cz + uz * rz; const ny = clamp(uy * 0.6 + 0.5); const v = clamp(0.66 + 0.4 * ny + (R() - 0.5) * 0.14 - 0.1 * (1 - hypot(ux, uy, uz)), 0.55, 1.12);
      const c = col('#ffffff').setRGB(v, v, v); if (s.base) c.lerp(col(s.base), 0.16 + R() * 0.12); if (s.hi && R() < 0.3) c.lerp(col(s.hi), 0.22);
      L.push({ x: x + px, y: gy + py, z: z + pz, s: s.size * (0.75 + 0.5 * R()), ry: R() * PI * 2, rx: (R() - 0.5) * 0.5, c }); }
    for (const p of tips) for (let k = 0; k < 3; k++) { const v = 0.8 + R() * 0.25; L.push({ x: x + p.x + (R() - 0.5) * 0.5, y: gy + max(p.y, lo + s.size * 0.3) + (R() - 0.3) * 0.4, z: z + p.z + (R() - 0.5) * 0.5, s: s.size * (0.7 + 0.4 * R()), ry: R() * 6.28, rx: (R() - 0.5) * 0.5, c: col('#ffffff').setRGB(v, v, v) }); }
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(name, x, z, s.r0 + 0.08, s.H + 0.5);
    out.crowns[name] = { x, z, y0: s.y0, y1: s.y1, rx: s.rx };
  };
  // v2 autumn contract: T1 maple on the hill top, O1 russet oak, O2 copper beech; ~66 more in groups 14-40 m out (full skeleton: trunk, limbs, side branches, twigs, root flares)
  tree('T1', 3.4, -3.7, { kind: 'maple_fire', bark: 'maple', seed: 71, H: 2.0, r0: 0.16, lean: [0.1, -0.15], y0: 3.6, y1: 6.4, rx: 2.0, n: 330, size: 0.62, limbs: 5 });
  tree('O1', 9.8, -1.6, { kind: 'oak_fall', bark: 'oak', seed: 72, H: 2.65, r0: 0.3, lean: [0.2, 0.1], y0: 2.8, y1: 7.2, rx: 3.0, n: 420, size: 1.0, limbs: 6 });
  tree('O2', 12.9, 2.2, { kind: 'beech_copper', bark: 'beech', seed: 73, H: 2.4, r0: 0.25, lean: [-0.15, 0.1], y0: 2.6, y1: 6.8, rx: 2.7, n: 380, size: 0.95, limbs: 6 });
  tree('MR1', -11.4, 2.0, { kind: 'maple_red', bark: 'maple', seed: 74, H: 2.2, r0: 0.17, y0: 3.0, y1: 5.9, rx: 2.2, n: 300, size: 0.8, limbs: 5 });
  tree('BR1', 15.0, -6.5, { kind: 'birch_gold', bark: 'birch', seed: 75, H: 3.2, r0: 0.1, lean: [0.25, 0.1], y0: 3.0, y1: 6.4, rx: 1.4, n: 260, size: 0.55, limbs: 4 });
  tree('BR2', -12.4, -8.4, { kind: 'birch_gold', bark: 'birch', seed: 76, H: 3.0, r0: 0.09, lean: [-0.2, 0.0], y0: 2.8, y1: 6.0, rx: 1.3, n: 250, size: 0.52, limbs: 4 });
  tree('OB1', -7.0, -13.6, { kind: 'oak_fall', bark: 'oak', seed: 77, H: 3.0, r0: 0.34, y0: 3.2, y1: 8.4, rx: 3.4, n: 450, size: 1.05, limbs: 6 });
  tree('WL1', -8.4, 4.2, { kind: 'lime', bark: 'oak', seed: 78, H: 1.9, r0: 0.18, y0: 2.2, y1: 4.8, rx: 1.9, n: 260, size: 0.8, limbs: 5 });
  tree('BL3', 14.6, 7.6, { kind: 'maple_fire', bark: 'maple', seed: 79, H: 2.0, r0: 0.16, y0: 2.8, y1: 5.6, rx: 2.0, n: 300, size: 0.7, limbs: 5 });
  // groups: [cx, cz, count, radius, kinds]
  const KS = ['maple_fire', 'maple_red', 'oak_fall', 'birch_gold', 'beech_copper', 'lime', 'maple_fire', 'oak_fall'];
  const R3 = rnd(6200); const placed = [[3.4, -3.7], [9.8, -1.6], [12.9, 2.2], [-11.4, 2.0], [15.0, -6.5], [-12.4, -8.4], [-7.0, -13.6], [-8.4, 4.2], [14.6, 7.6]];
  const HOUSES = [[-16, 17.5], [27, 22], [18.5, 18], [-12.5, 20]];
  const okTree = (x, z) => { if (x > -11.4 && x < 14.0 && z > -12.0 && z < 6.8) return false; if (x > -17 && x < 21 && z > 5.0 && z < 12.2) return false; for (const [hx, hz] of HOUSES) if (hypot(x - hx, z - hz) < 5.2) return false; for (const [px, pz] of placed) if (hypot(x - px, z - pz) < 3.4) return false; return true; };
  const GROUPS = [[-17, -14, 7, 6.5], [-3, -20, 7, 7], [9, -17, 6, 6], [19, -10, 7, 6], [22, 2, 6, 6], [-18, 2, 6, 6], [-20, 13, 6, 5], [24, 12, 5, 5], [-8, 22, 6, 6], [3, 25, 6, 6], [14, 24, 5, 5], [-25, -4, 5, 5], [28, -4, 5, 4.5]];
  let nt = 0; for (const [gx, gz, cnt, rr] of GROUPS) { let k = 0, tr = 0; while (k < cnt && tr++ < 60) { const a2 = R3() * PI * 2, d = Math.sqrt(R3()) * rr; const x = gx + cos(a2) * d, z = gz + sin(a2) * d; if (!okTree(x, z)) continue; const kind = KS[floor(R3() * KS.length)]; const big = R3(); const sc = 0.85 + 0.55 * big; const bark = kind === 'birch_gold' ? 'birch' : kind.startsWith('maple') ? 'maple' : kind === 'beech_copper' ? 'beech' : 'oak';
      const H = (kind === 'birch_gold' ? 3.0 : 2.3) * (0.9 + 0.3 * R3()); const crownH = (kind === 'birch_gold' ? 3.2 : 3.6) * sc; tree('F' + (nt++), x, z, { kind, bark, seed: 100 + nt, H, r0: (kind === 'birch_gold' ? 0.1 : 0.2) * sc, lean: [(R3() - 0.5) * 0.4, (R3() - 0.5) * 0.4], y0: H + 0.3, y1: H + 0.3 + crownH, rx: (kind === 'birch_gold' ? 1.3 : 2.3) * sc, n: 190 + floor(R3() * 70), size: (kind === 'birch_gold' ? 0.55 : 0.85) * (0.9 + 0.2 * sc), limbs: 4 }); placed.push([x, z]); k++; } }
  out.treeCount = nt + 9;
  bake(root, G);
  const q = new THREE.Object3D(); const cg = clumpGeo();
  for (const [kind, list] of Object.entries(CL)) { const im = new THREE.InstancedMesh(cg, leafMat(kind, SWAY[kind] ?? 0.04), list.length); im.name = `farm62_leaves_${kind}`; im.castShadow = true; im.receiveShadow = true;
    list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.rx, f.ry, 0); q.scale.set(f.s, f.s, f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); });
    im.instanceColor.needsUpdate = true; im.computeBoundingSphere?.(); G.add(im); out.leaves[kind] = im; out.clumps += list.length; }
  out.update = (t) => { WIND.value = t; WINDK.value = windAt(t); };
  return out;
}

// ------------------------------------------------------------------ far trees on the patchwork hills (instanced; one trunk mesh + one crown mesh per variant)
/** kinds: lime (round), birch (slim, pale), blossom (pink-white), pine: THREE different dark variants (tall narrow, squat wide, double leader). spots: [[x, z, scale, kind, variant]] */
export function buildFarTrees(G, ctx, spots) {
  const { ground, R } = ctx; const q = new THREE.Object3D(); const cg = clumpGeo(); const out = { counts: {}, meshes: [] };
  const trunk = (H, r0, c) => { const g = new THREE.CylinderGeometry(r0 * 0.6, r0, H, 6); g.translate(0, H / 2, 0); return paint(g.toNonIndexed(), c); };
  const cards = (list) => mergeGeometries(list.map(([cx, cy, cz, s, ry]) => { const g = cg.clone(); g.scale(s, s, s); g.rotateY(ry); g.translate(cx, cy, cz); return g; }));
  const ring = (n, rad0, y, s, R2, jit = 0.3) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2 + R2() * 0.6; return [cos(a) * rad0 + (R2() - 0.5) * jit, y + (R2() - 0.5) * 0.3, sin(a) * rad0 + (R2() - 0.5) * jit, s * (0.85 + 0.3 * R2()), R2() * 3]; });
  const R2 = rnd(6262);
  const VAR = {
    lime: [{ t: trunk(1.8, 0.14, '#8A8072'), c: [[0, 2.6, 0, 1.9, 0], ...ring(7, 1.1, 2.4, 1.5, R2), ...ring(6, 0.8, 3.3, 1.4, R2), [0, 3.9, 0, 1.3, 1]] }],
    birch: [{ t: trunk(3.6, 0.09, '#EDEAE4'), c: [[0, 3.8, 0, 1.1, 0], ...ring(5, 0.5, 3.2, 1.0, R2, 0.2), ...ring(5, 0.45, 4.4, 0.9, R2, 0.2), [0, 5.2, 0, 0.8, 2]] }],
    blossom: [{ t: trunk(1.9, 0.11, '#6E5E54'), c: [[0, 2.5, 0, 1.4, 0], ...ring(7, 0.9, 2.4, 1.2, R2), ...ring(5, 0.6, 3.2, 1.1, R2)] }],
    pine: [
      { t: trunk(1.4, 0.14, '#5A4E42'), c: [...[0, 1, 2, 3, 4].flatMap((i) => ring(Math.max(3, 7 - i), 0.95 - i * 0.17, 1.7 + i * 1.0, 1.0 - i * 0.1, R2, 0.12)), [0, 7.2, 0, 0.7, 1]] }, // tall and narrow, five tiers
      { t: trunk(1.0, 0.18, '#5A4E42'), c: [...[0, 1, 2, 3].flatMap((i) => ring(8 - i, 1.7 - i * 0.4, 1.2 + i * 0.85, 1.35 - i * 0.18, R2, 0.3)), [0, 4.5, 0, 0.8, 2]] }, // squat and wide, four tiers
      { t: mergeGeometries([trunk(1.2, 0.13, '#5A4E42'), trunk(3.4, 0.09, '#5A4E42').translate(0.35, 0, 0.1)]), c: [...ring(6, 0.8, 2.2, 1.2, R2), ...ring(5, 0.55, 3.4, 1.0, R2), ...ring(4, 0.4, 4.5, 0.85, R2), [0.2, 5.3, 0.1, 0.8, 1], [-0.9, 3.8, 0.4, 1.0, 2], [-0.8, 4.6, 0.4, 0.8, 0]] }, // two leaders
    ],
  };
  VAR.maple_fire = VAR.lime; VAR.oak_fall = VAR.lime; VAR.beech_copper = VAR.lime; VAR.birch_gold = VAR.birch; VAR.maple_red = VAR.blossom;
  const AUT = new Set(['maple_fire', 'oak_fall', 'beech_copper', 'birch_gold', 'maple_red']);
  const groups = {}; for (const sp of spots) { const k = sp[3] + ':' + (sp[4] || 0); (groups[k] ||= []).push(sp); }
  for (const [key, list] of Object.entries(groups)) { const [kind, vi] = key.split(':'); const v = VAR[kind][+vi]; const tg = v.t; const crown = cards(v.c);
    tg.deleteAttribute('uv'); tg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count * 2), 2));
    const ti = new THREE.InstancedMesh(tg, VCM, list.length), ci = new THREE.InstancedMesh(crown, leafMat(kind, SWAY[kind] ?? 0.03), list.length); ti.name = `farm62_far_${kind}${vi}_trunk`; ci.name = `farm62_far_${kind}${vi}`;
    for (const m of [ti, ci]) { m.castShadow = false; m.receiveShadow = true; }
    list.forEach(([x, z, s], i) => { q.position.set(x, ground(x, z) - 0.1, z); q.rotation.set(0, R() * 6, 0); const sy = s * (0.85 + 0.35 * R()); q.scale.set(s, sy, s * (0.9 + 0.2 * R())); q.updateMatrix(); ti.setMatrixAt(i, q.matrix); ci.setMatrixAt(i, q.matrix);
      const t = R(); ci.setColorAt(i, kind === 'pine' || AUT.has(kind) ? col('#ffffff').multiplyScalar(0.82 + 0.3 * R()) : col('#ffffff').lerp(col(['#D8EEB8', '#C8E4A0', '#E8F4C8'][floor(t * 3)]), 0.5).multiplyScalar(0.85 + 0.2 * R())); ti.setColorAt(i, col('#ffffff')); });
    ci.instanceColor.needsUpdate = true; ti.instanceColor.needsUpdate = true; G.add(ti); G.add(ci); out.counts[key] = list.length; out.meshes.push(ti, ci); }
  return out;
}

// ------------------------------------------------------------------ autumn extras: falling leaves (pure function of song time) and leaf litter
const FALL_COLS = ['#C8321E', '#E0521C', '#F07A1E', '#F4A12A', '#B8262E', '#C2702E', '#F2C232', '#D8892E', '#9DB04A'];
/** ~n leaves drifting down with the wind over the farm: pos(t) is a pure function (period 9-16 s); returns { mesh, update(t) } */
export function buildFallingLeaves(G, n = 100, area = [-14, -12, 16, 12]) {
  const R = rnd(6211); const g = new THREE.CircleGeometry(0.055, 6); g.scale(1, 1.5, 1); g.deleteAttribute('uv'); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide }), n); im.frustumCulled = false; im.castShadow = false; im.name = 'farm62_fallingLeaves';
  const L = Array.from({ length: n }, () => ({ x: area[0] + R() * (area[2] - area[0]), z: area[1] + R() * (area[3] - area[1]), per: 9 + R() * 8, ph: R(), h: 5.5 + R() * 3, sw: 0.5 + R() * 0.8, sp: 1.4 + R() * 1.4, s: 0.8 + R() * 0.7, c: col(FALL_COLS[floor(R() * FALL_COLS.length)]) }));
  const q = new THREE.Object3D(); L.forEach((l, i) => im.setColorAt(i, l.c)); im.instanceColor.needsUpdate = true;
  function update(t) { const wk = 0.4 + 0.9 * windAt(t); for (let i = 0; i < n; i++) { const l = L[i]; const u = (((t / l.per + l.ph) % 1) + 1) % 1; const y = l.h * (1 - u) + 0.03; const drift = u * 4.5 * wk;
      q.position.set(l.x + drift + l.sw * sin(t * l.sp + i), y, l.z + 0.4 * drift + l.sw * 0.6 * cos(t * l.sp * 0.8 + i)); q.rotation.set(1.1 * sin(t * l.sp + i * 2) + 0.4, t * l.sp * 0.7 + i, 0.8 * cos(t * l.sp * 1.2 + i)); q.scale.setScalar(l.s * Math.min(1, u * 25) * (u > 0.97 ? 0 : 1)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.instanceMatrix.needsUpdate = true; }
  G.add(im); update(0); return { mesh: im, count: n, update };
}
/** flat leaf litter under the named crowns and along the fences: spots [[x, z, radius, count]] (ctx.free keeps it off the animal lanes, ctx.ground follows terrain) */
export function buildLeafLitter(G, ctx, spots) {
  const { ground, free, R } = ctx; const g = new THREE.CircleGeometry(0.06, 6); g.rotateX(-PI / 2); g.scale(1, 1, 1.4); g.deleteAttribute('uv'); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const list = []; for (const [cx, cz, r, n] of spots) for (let i = 0; i < n; i++) { const a = R() * PI * 2, d = Math.sqrt(R()) * r; const x = cx + cos(a) * d, z = cz + sin(a) * d; if (free && !free(x, z, 0.02)) continue; list.push([x, z]); }
  const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide }), max(1, list.length)); im.count = list.length; im.castShadow = false; im.receiveShadow = true; im.name = 'farm62_leafLitter';
  const q = new THREE.Object3D(); list.forEach(([x, z], i) => { q.position.set(x, ground(x, z) + 0.012 + 0.01 * R(), z); q.rotation.set((R() - 0.5) * 0.3, R() * 6.28, (R() - 0.5) * 0.3); q.scale.setScalar(0.7 + R() * 0.9); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, col(FALL_COLS[floor(R() * FALL_COLS.length)]).multiplyScalar(0.8 + 0.25 * R())); });
  if (list.length) im.instanceColor.needsUpdate = true; G.add(im); return { mesh: im, count: list.length };
}
