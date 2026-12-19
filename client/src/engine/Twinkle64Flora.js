// Episode 64 "Twinkle Twinkle: Goodnight, Meadow": the plants of PLAN.md section 5: birches BI1/BI2, weeping willow WL, pink plum CH, oak OK, apple AP (branched bark skeletons + alpha-cut
// leaf-clump cards, SCENE-07 method of ep 61), the hydrangea HY, the eleven closing cup-flowers FB (one instanced petal mesh, closing on song time 88.5-92.4), the Firefly Hollow FH (tall soft grass,
// lupins, cow parsley, NO water), lawn grass tufts, clover/daisy drifts. Copy patterns of Manger61Flora.js (never edited). Opt-in (setting.twinkle64).
// Draw calls: trees bake into 2-3 meshes + 1 instanced leaf mesh per species; closing flowers 3; hollow 3; lawn grass 1; flower beds 5.
import { THREE, mergeGeometries, V, col, clamp, smooth, up, rad, rnd, group, mesh, vmesh, vball, paint, tubeGeo, lump, bake, VCM, VCM2, M, vcMat, leafCardTex, barkTex } from './Twinkle64Tex.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp } = Math;

/** per-species flower head geometries (vertex colours: petals white so the instance colour sets the hue; centres keep their own colour) */
function headGeo(kind) {
  const parts = [];
  const add = (g, c, x = 0, y = 0, z = 0, sc = null) => { if (sc) g.scale(...sc); g.translate(x, y, z); parts.push(paint(g, c)); };
  if (kind === 'anemone') { add(new THREE.CylinderGeometry(0.05, 0.016, 0.022, 9, 1), '#ffffff', 0, 0, 0); add(new THREE.SphereGeometry(0.014, 6, 4), '#262040', 0, 0.012, 0); }
  else if (kind === 'daisy') { add(new THREE.CylinderGeometry(0.038, 0.034, 0.008, 10, 1), '#ffffff'); add(new THREE.SphereGeometry(0.013, 6, 4), '#F2D45C', 0, 0.006, 0); }
  else if (kind === 'lupin') { for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.03 - i * 0.0035, 6, 4), i % 2 ? '#ffffff' : '#f4f0ff', 0, 0.02 + i * 0.034, 0); }
  else if (kind === 'cyclamen') { add(new THREE.ConeGeometry(0.034, 0.07, 6), '#ffffff', 0, 0, 0, [1, 1, 1]); parts[0].rotateX(PI); add(new THREE.SphereGeometry(0.012, 5, 4), '#f6e6a0', 0, 0.03, 0); }
  return mergeGeometries(parts);
}
const HEAD_H = { anemone: 0.02, daisy: 0.01, lupin: 0.2, cyclamen: 0.0 };
const PALETTE = {
  anemone: ['#F4A8BE', '#E88AA8', '#C9B8F0', '#F6F2F8', '#F6E08A', '#BFD8F6'],
  daisy: ['#F8F6F0', '#F2D45C', '#F6C6D8', '#F8F6F0', '#C9B8F0'],
  lupin: ['#8A5BD0', '#D46A8A', '#3E64C0', '#E8E0F0', '#F0A0C0'],
  cyclamen: ['#D46A8A', '#E88AB0', '#F6F2F8', '#C75C9A'],
  poppy: ['#E0474C'],
};

/** Flora collector: add flowers anywhere, `finish(G)` builds the instanced meshes */
export function createFlora(ctx) {
  const { ground, ob, free, laneDist, R } = ctx;
  const lists = { anemone: [], daisy: [], lupin: [], cyclamen: [] }; const stems = []; let count = 0;
  /** one flower: kind, ground position, total height (m), colour hex; tilt for a natural lean */
  function addFlower(kind, x, z, h, hex, y = null) {
    const k = kind === 'poppy' ? 'anemone' : kind; const base = y ?? ground(x, z); const hh = max(0.06, h - HEAD_H[k]); const lean = (R() - 0.5) * 0.3;
    stems.push({ x, y: base, z, h: hh, lean, ry: R() * 6.28 }); lists[k].push({ x: x + sin(lean) * hh * 0.5, y: base + hh, z, c: col(hex), s: kind === 'cyclamen' ? 0.9 + R() * 0.3 : 0.85 + R() * 0.45, tilt: (R() - 0.5) * 0.7, ry: R() * 6.28 }); count++;
  }
  const capAt = (x, z) => (laneDist(x, z) < 1.5 ? 0.3 : 0.5); // PLAN 2.5 FB: <= 0.3 m within 1.5 m of a lane, up to 0.5 elsewhere
  function scatter(kind, x0, z0, x1, z1, n, hMin, hMax) {
    for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (!free(x, z, 0.1) || laneDist(x, z) < 0.55) continue; const cap = capAt(x, z); const pal = PALETTE[kind];
      addFlower(kind, x, z, min(cap, hMin + R() * (hMax - hMin)), pal[floor(R() * pal.length)]); }
  }
  /** a bed: a mix of species over a rectangle, density per m2 */
  function bed(x0, z0, x1, z1, dens, mix = { anemone: 0.3, daisy: 0.3, lupin: 0.2, cyclamen: 0.2 }) {
    const area = (x1 - x0) * (z1 - z0); const n = floor(area * dens);
    for (const [kind, w] of Object.entries(mix)) scatter(kind, x0, z0, x1, z1, floor(n * w), kind === 'lupin' ? 0.22 : 0.14, kind === 'lupin' ? 0.46 : 0.3);
  }
  /** wildflower drifts: elliptic clusters of daisies, anemones and a few poppy reds in violet / white / lemon / poppy */
  function drift(cx, cz, rx, rz, n) {
    const pal = ['#FFFFFF', '#F8F6F0', '#F2D45C', '#F6C6D8', '#C9B8F0', '#FFFFFF', '#F2D45C'];
    for (let i = 0; i < n; i++) { const a = R() * PI * 2, d = sqrt(R()); const x = cx + cos(a) * d * rx, z = cz + sin(a) * d * rz; if (!free(x, z, 0.1) || laneDist(x, z) < 0.6) continue; const k = R() < 0.55 ? 'daisy' : 'anemone';
      addFlower(k, x, z, min(capAt(x, z), 0.16 + R() * 0.26), pal[floor(R() * pal.length)]); }
  }
  function finish(G) {
    const q = new THREE.Object3D(); const out = { heads: {}, stems: null };
    const stemGeo = new THREE.CylinderGeometry(0.0042, 0.0055, 1, 3, 1); stemGeo.translate(0, 0.5, 0); stemGeo.deleteAttribute('uv'); stemGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(stemGeo.attributes.position.count * 2), 2));
    const sm = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), max(1, stems.length)); sm.count = stems.length; sm.castShadow = false; sm.receiveShadow = true; sm.name = 'twinkle64_stems';
    const greens = ['#5E9A4A', '#6FAF52', '#55904A'].map(col);
    stems.forEach((s, i) => { q.position.set(s.x, s.y, s.z); q.rotation.set(0, s.ry, s.lean); q.scale.set(1, s.h, 1); q.updateMatrix(); sm.setMatrixAt(i, q.matrix); sm.setColorAt(i, greens[i % 3]); }); if (stems.length) sm.instanceColor.needsUpdate = true; G.add(sm); out.stems = sm;
    for (const [kind, list] of Object.entries(lists)) {
      if (!list.length) continue; // an empty instanced mesh sits at the origin for the clipping gate (a phantom lupin under Teo's foot at 158.25)
      const im = new THREE.InstancedMesh(headGeo(kind), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), max(1, list.length)); im.count = list.length; im.castShadow = false; im.receiveShadow = true; im.name = `twinkle64_${kind}`;
      list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.tilt, f.ry, f.tilt * 0.5); q.scale.setScalar(f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); if (list.length) im.instanceColor.needsUpdate = true; G.add(im); out.heads[kind] = im;
    }
    out.count = count; return out;
  }
  return { addFlower, scatter, bed, drift, finish, get count() { return count; } };
}

// ------------------------------------------------------------------ grass tufts: crossed blades, spring greens, instanced (1 draw call)
export function buildGrass(G, ctx, n = 3000) {
  const { ground, free, laneDist, R } = ctx;
  const blade = []; for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + 0.3; const g = new THREE.ConeGeometry(0.012, 0.2 + (k % 3) * 0.04, 3, 1); g.translate(0, 0.1, 0); g.rotateZ((k % 2 ? 1 : -1) * 0.25); g.rotateY(a); blade.push(g.toNonIndexed()); }
  const geo = mergeGeometries(blade.map((g) => { g.deleteAttribute('uv'); return g; })); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const list = []; let tries = 0;
  while (list.length < n && tries++ < n * 6) { const x = -30 + R() * 56, z = -26 + R() * 52; if (free(x, z, 0.05) && laneDist(x, z) > 0.8) list.push([x, z]); }
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }), list.length); im.castShadow = false; im.receiveShadow = true; im.name = 'twinkle64_grass';
  const q = new THREE.Object3D(); const cs = ['#6FAE48', '#7DBA5A', '#8FAE6A', '#6AA554', '#9CC468'].map(col);
  list.forEach(([x, z], i) => { q.position.set(x, ground(x, z) - 0.01, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(0.7 + R() * 1.0); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, cs[floor(R() * cs.length)]); }); im.instanceColor.needsUpdate = true; G.add(im);
  return { mesh: im, count: list.length, blades: 6 };
}

// ------------------------------------------------------------------ trees
// v2b-flora (draft-11, 17 Dec): the user found the trees poor ("smooth blobby green balls on stick trunks"). Every broad-leaf tree and cypress is now
// a branched bark-textured skeleton (trunk -> limbs -> branches -> twigs, tapering tubes, root flares into the ground) carrying many alpha-cut leaf-clump
// cards (one InstancedMesh per species, canvas-drawn leaves in true colours, per-clump value/hue variation, lighter at the sunlit top, darker inside),
// fruit and flowers as one instanced mesh, and a slight leaf flutter in the vertex shader driven by song time (S.trees.update(t)). Same names, same
// places, same obstacle radii as draft-10. FLORA_V2B = false brings back the draft-10 blob trees.
export const FLORA_V2B = true;
const WIND = { value: 0 }; // shared song-time uniform of every leaf material
let BARK_M = null; const LEAF_M = new Map();
function barkMat() { if (!BARK_M) { const map = barkTex(); map.wrapS = map.wrapT = THREE.RepeatWrapping; BARK_M = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95, metalness: 0 }); } return BARK_M; }
function leafMat(kind, sway, swayU = null) {
  const key = kind + (swayU ? '#b' : ''); if (LEAF_M.has(key)) return LEAF_M.get(key);
  const m = new THREE.MeshStandardMaterial({ map: leafCardTex(kind), alphaTest: 0.42, side: THREE.DoubleSide, roughness: kind === 'olive' ? 0.82 : 0.68, metalness: 0 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = WIND; sh.uniforms.uSway = swayU || { value: sway };
    // the clump normals point out of the clump centre: do not flip them on the back of a card (DoubleSide would turn half the cards dark)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/normal\s*\*=\s*faceDirection;/g, '').replace(/normal\s*=\s*normal\s*\*\s*faceDirection;/g, ''));
    sh.vertexShader = 'uniform float uTime; uniform float uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
    { vec3 ip = vec3(instanceMatrix[3]); float ph = ip.x * 0.9 + ip.z * 0.7 + ip.y * 0.35;
      float w = sin(uTime * 1.6 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.4;
      transformed += vec3(w, 0.3 * sin(uTime * 2.2 + ph * 1.3), w * 0.55) * uSway * (0.6 + position.y); }
#endif`); };
  m.customProgramCacheKey = () => 'twinkle64leaf'; LEAF_M.set(key, m); return m;
}
/** a leaf clump: 3 crossed vertical cards and 1 tilted card (8 triangles), normals bent outward from the clump centre so the clump shades as a soft ball */
function clumpGeo(upright = false) {
  const parts = []; for (let k = 0; k < 4; k++) { const g = new THREE.PlaneGeometry(1, 1); if (upright) g.translate(0, 0.5, 0); if (k === 3) { if (upright) continue; g.rotateX(-PI / 2 + 0.35); } else g.rotateY(k / 3 * PI); parts.push(g); }
  const g = mergeGeometries(parts); const P = g.attributes.position, N = g.attributes.normal; const v = V();
  for (let i = 0; i < P.count; i++) { v.set(P.getX(i), P.getY(i) - (upright ? 0.2 : -0.25), P.getZ(i)).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return g;
}
/** bark tube with a real u/v (around, along) so the bark map tiles at ~1 m */
function barkTube(pts, rf, cf, seg, len, r0) { const g = tubeGeo(pts, rf, cf, seg); const N = pts.length - 1; const uv = g.attributes.uv; const around = max(1, Math.round(2 * PI * r0 / 0.35));
  for (let i = 0; i <= N; i++) for (let k = 0; k <= seg; k++) uv.setXY(i * (seg + 1) + k, k / seg * around, i / N * len / 0.8); return g; }
/** recursive tapering branches: returns leaf points (world-local to the tree) */
function grow(parent, o, R, p0, dir, len, r0, lvl, leafPts, cf) {
  const N = lvl === 0 ? 7 : lvl === 1 ? 5 : 4; const pts = [p0.clone()]; const d = dir.clone().normalize(); const p = p0.clone();
  for (let i = 1; i <= N; i++) { d.x += (R() - 0.5) * o.wig; d.z += (R() - 0.5) * o.wig; d.y += o.up[lvl] ?? o.up[o.up.length - 1]; d.normalize(); p.addScaledVector(d, len / N); pts.push(p.clone()); }
  const seg = [9, 7, 5, 4][min(lvl, 3)]; const tip = lvl >= o.levels ? 0.15 : 0.55;
  const rf = (u, a) => r0 * (1 - (1 - tip) * u) * (1 + 0.07 * sin(a * 3 + u * 7 + lvl)) * (lvl === 0 && u < 0.15 ? 1 + (0.15 - u) * 3 : 1);
  if (r0 > 0.012) parent.add(mesh(barkTube(pts, rf, cf, seg, len, r0), barkMat(), 0, 0, 0));
  if (lvl >= o.levels) { for (let i = 1; i <= N; i++) leafPts.push(pts[i]); return pts; }
  const nk = o.kids[lvl]; const tmp = V(), e1 = V(), e2 = V();
  for (let k = 0; k < nk; k++) { const u = o.from[lvl] + (1 - o.from[lvl]) * (nk === 1 ? 1 : (k + R() * 0.6) / nk); const i = min(N, max(1, Math.round(u * N)));
    const az = (k / nk) * PI * 2 + R() * 1.2; tmp.set(abs(d.y) < 0.9 ? 0 : 1, abs(d.y) < 0.9 ? 1 : 0, 0); e1.crossVectors(d, tmp).normalize(); e2.crossVectors(d, e1).normalize();
    const ang = o.ang[lvl] * (0.75 + 0.5 * R()); const cd = d.clone().multiplyScalar(cos(ang)).addScaledVector(e1, sin(ang) * cos(az)).addScaledVector(e2, sin(ang) * sin(az));
    grow(parent, o, R, pts[i], cd, len * o.lenF[lvl] * (0.8 + 0.4 * R()), rf(u, 0) * 0.68, lvl + 1, leafPts, cf); }
  if (lvl >= o.levels - 1) for (let i = 2; i <= N; i++) leafPts.push(pts[i]); // the parent of the twigs carries leaves too
  return pts;
}
/** root flares: short tapering tubes from the trunk foot out and down into the ground (ground contact) */
function roots(parent, R, r0, n, cf) { for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + R() * 0.6; const L = r0 * (1.6 + R() * 1.0); const pts = [];
  for (let i = 0; i <= 4; i++) { const u = i / 4; pts.push(V(cos(a) * (r0 * 0.5 + L * u), 0.22 * r0 * 3 * (1 - u) ** 1.5 - 0.05 * u, sin(a) * (r0 * 0.5 + L * u))); }
  parent.add(mesh(barkTube(pts, (u) => r0 * 0.55 * (1 - 0.85 * u), cf, 5, L, r0 * 0.5), barkMat(), 0, 0, 0)); } }

// ================================================================== ep 64 plants
const lerp = (a, b, k) => a + (b - a) * k;
const bump = (t, a, b, e = 1.0) => smooth((t - a) / e) * (1 - smooth((t - b) / e));
/** the garden trees (PLAN.md section 5): BI1/BI2 birch, WL weeping willow, CH pink plum, OK oak, AP apple. Skeletons baked, leaf clumps instanced per species; ob() registers each trunk. */
export function buildTrees(G, ctx) {
  const { ground, ob } = ctx; const root = new THREE.Group(); const out = { names: [], leaves: {}, clumps: 0 };
  const CL = {}; const FRUIT = [];
  const place = (name, x, z) => { const g = group(root, x, ground(x, z), z); out.names.push(name); return g; };
  const tint = (base, hi, ny, R) => { const c = col('#ffffff'); const v = clamp(0.72 + 0.36 * ny + (R() - 0.5) * 0.16, 0.56, 1.1); c.setRGB(v, v, v); if (base) c.lerp(col(base), 0.18 + R() * 0.12); if (hi && R() < 0.3) c.lerp(col(hi), 0.25); return c; };
  const leaves = (kind, gx, gy, gz, pts, o, R) => { const L = (CL[kind] ||= []); let ymin = 1e9, ymax = -1e9; for (const p of pts) { ymin = min(ymin, p.y); ymax = max(ymax, p.y); }
    for (const p of pts) for (let k = 0; k < o.per; k++) { const x = p.x + (R() - 0.5) * o.jit, y = p.y + (R() - 0.5) * o.jit * 0.7, z = p.z + (R() - 0.5) * o.jit; const ny = clamp((y - ymin) / max(0.3, ymax - ymin)) * 2 - 1;
      L.push({ x: gx + x, y: gy + y, z: gz + z, s: o.size * (0.75 + 0.5 * R()), ry: R() * PI * 2, rx: (R() - 0.5) * 0.5, c: tint(o.base, o.hi, ny, R) }); } };
  const species = (name, x, z, o) => { const g = place(name, x, z); const Rs = rnd(o.seed); const gy = ground(x, z); const lp = [];
    const cf = o.cf || ((c, u, a, i) => c.set(o.trunkC[0]).lerp(col(o.trunkC[1]), 0.5 + 0.5 * sin(a * 3 + i * 0.9)).multiplyScalar(0.92 + 0.16 * u));
    const stems = o.stems || 1;
    for (let s = 0; s < stems; s++) { const a = s / stems * PI * 2 + o.seed; const off = stems > 1 ? 0.06 : 0; const d = V(o.lean * 0.3 + (stems > 1 ? cos(a) * 0.25 : 0), 1, o.lean * 0.12 * sin(o.seed) + (stems > 1 ? sin(a) * 0.25 : 0));
      grow(g, o.S, Rs, V(cos(a) * off, 0, sin(a) * off), d, o.H * (o.trunkF || 0.5), o.r0 * (stems > 1 ? 0.72 : 1), 0, lp, cf); }
    roots(g, Rs, o.r0, 4, cf);
    for (const p of lp) if (p.y < o.H * o.crownLow) p.y = o.H * o.crownLow + (p.y - o.H * o.crownLow) * 0.3; // no leaves sagging to head height
    leaves(o.kind, x, gy, z, lp, o.leaf, Rs);
    if (o.fruit) for (let k = 0; k < o.fruit[0]; k++) { const p = lp[floor(Rs() * lp.length)]; FRUIT.push({ x: x + p.x + (Rs() - 0.5) * 0.3, y: gy + p.y - 0.08 - Rs() * 0.1, z: z + p.z + (Rs() - 0.5) * 0.3, r: o.fruit[1] * (0.85 + 0.3 * Rs()), c: col(o.fruit[2][floor(Rs() * o.fruit[2].length)]) }); }
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(name, x, z, o.r0 + 0.08, o.H); out.tops = { ...(out.tops || {}), [name]: lp.reduce((m, p) => max(m, p.y), 0) + gy }; };
  // birch: white trunk with dark lenticel bands, slender, light-green fluttering leaves
  const birchCf = (c, u, a, i) => c.set('#F6F3EC').lerp(col('#34322F'), (sin(u * 52 + a * 5 + i) > 0.82 ? 0.85 : 0) + (sin(a * 7 + u * 3) > 0.9 ? 0.3 : 0)).multiplyScalar(0.96);
  const BS = { levels: 3, kids: [5, 3, 2], from: [0.4, 0.3, 0.4], ang: [0.5, 0.55, 0.5], lenF: [0.66, 0.62, 0.55], up: [0.025, 0.02, -0.01, -0.05], wig: 0.22 };
  species('BI1', -6.0, -2.5, { seed: 641, H: 6.5, kind: 'birch', S: BS, r0: 0.1, lean: 0.25, crownLow: 0.4, cf: birchCf, trunkC: ['#F2EFE8', '#34322F'], leaf: { size: 0.42, per: 4, jit: 0.38, base: '#E8F8D0', hi: '#FFFFF0' } });
  species('BI2', -6.8, -1.6, { seed: 642, H: 6.0, kind: 'birch', S: BS, r0: 0.09, lean: -0.3, crownLow: 0.4, cf: birchCf, trunkC: ['#F2EFE8', '#34322F'], leaf: { size: 0.4, per: 4, jit: 0.38, base: '#E0F4C8', hi: '#FFFFF0' } });
  // weeping willow: thick short trunk, branches that arch and droop to 1 m, long hanging strands
  species('WL', 8.6, -2.9, { seed: 643, H: 5.0, kind: 'willow', trunkF: 0.46, S: { levels: 3, kids: [6, 4, 3], from: [0.55, 0.25, 0.3], ang: [0.95, 0.7, 0.5], lenF: [0.9, 0.7, 0.6], up: [0.05, -0.05, -0.12, -0.2], wig: 0.25 }, r0: 0.17, lean: 0.2, crownLow: 0.2, trunkC: ['#8A806A', '#5E5648'], leaf: { size: 0.62, per: 4, jit: 0.45, base: '#E4F4C8', hi: '#F6FFE0' } });
  // pink plum: two stems, a rounded crown of blossom
  species('CH', 8.2, 1.3, { seed: 644, H: 4.0, kind: 'plum', stems: 2, S: { levels: 3, kids: [3, 3, 2], from: [0.7, 0.3, 0.4], ang: [0.6, 0.6, 0.55], lenF: [0.75, 0.6, 0.55], up: [0.03, 0.03, 0.0, -0.02], wig: 0.3 }, r0: 0.11, lean: 0.2, crownLow: 0.5, trunkC: ['#6E5A54', '#4A3C3A'], leaf: { size: 0.5, per: 4, jit: 0.35, base: '#FFFFFF', hi: '#FFE4F0' } });
  // oak: broad, big limbs
  species('OK', -9.5, 6.5, { seed: 645, H: 8.0, kind: 'oak', trunkF: 0.42, S: { levels: 3, kids: [4, 4, 3], from: [0.5, 0.3, 0.4], ang: [0.85, 0.65, 0.55], lenF: [0.85, 0.62, 0.55], up: [0.01, 0.02, 0.0, -0.02], wig: 0.3 }, r0: 0.3, lean: 0.4, crownLow: 0.4, trunkC: ['#7A6C5A', '#4E443A'], leaf: { size: 0.8, per: 4, jit: 0.55, base: '#D8F0C0', hi: '#F0FFD8' } });
  // apple: small rounded tree with red apples
  species('AP', 3.8, 4.2, { seed: 646, H: 3.5, kind: 'apple', stems: 1, S: { levels: 3, kids: [4, 3, 2], from: [0.65, 0.3, 0.4], ang: [0.7, 0.6, 0.55], lenF: [0.78, 0.6, 0.55], up: [0.03, 0.03, 0.0, -0.02], wig: 0.3 }, r0: 0.12, lean: 0.3, crownLow: 0.5, trunkC: ['#7A6A5C', '#54483E'], leaf: { size: 0.42, per: 4, jit: 0.35, base: '#E0F4D0', hi: '#F4FFE4' }, fruit: [16, 0.045, ['#D8404A', '#E8665A', '#C8343E']] });
  bake(root, G);
  const q = new THREE.Object3D(); const SWAY = { birch: 0.07, willow: 0.09, plum: 0.04, oak: 0.04, apple: 0.045 }; const cg = clumpGeo(false);
  for (const [kind, list] of Object.entries(CL)) { const im = new THREE.InstancedMesh(cg, leafMat(kind, SWAY[kind] ?? 0.04), list.length); im.name = `twinkle64_leaves_${kind}`; im.castShadow = true; im.receiveShadow = true;
    list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.rx, f.ry, 0); q.scale.set(f.s, f.s * (kind === 'willow' ? 1.6 : 1), f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); });
    im.instanceColor.needsUpdate = true; im.computeBoundingSphere?.(); G.add(im); out.leaves[kind] = im; out.clumps += list.length; }
  { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0 }), max(1, FRUIT.length)); im.count = FRUIT.length; im.name = 'twinkle64_fruit'; im.castShadow = false; im.receiveShadow = true;
    FRUIT.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(0, 0, 0); q.scale.setScalar(f.r); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); if (FRUIT.length) im.instanceColor.needsUpdate = true; G.add(im); out.fruit = im; }
  out.update = (t) => { WIND.value = t; };
  return out;
}

/** HY hydrangea (-1.05, -4.62) r 0.40 h 0.70: floret clusters in sky blue, lilac and white over green leaves; painted lumps added to the static kit `parent` */
export function buildHydrangea(parent, x, z, gy = 0) {
  const R = rnd(6411); const blues = ['#9CC4F0', '#B4A8EC', '#CFE0FA', '#8EB6EC', '#E6ECFA', '#B8C8F4'];
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + R(), d = 0.14 + R() * 0.2; parent.add(mesh(lump(0.16, 1, [1.2, 0.5, 1.2], 70 + i, (c, nx, ny) => c.set('#4E8A3C').lerp(col('#6EAA52'), 0.5 + 0.5 * ny), 0.2), VCM, x + cos(a) * d, gy + 0.2 + R() * 0.15, z + sin(a) * d)); }
  for (let i = 0; i < 17; i++) { const a = R() * PI * 2, d = sqrt(R()) * 0.3; const hy = 0.42 + 0.2 * (1 - d / 0.3) + R() * 0.06; const base = blues[floor(R() * blues.length)];
    parent.add(mesh(lump(0.1 + R() * 0.04, 1, [1, 0.85, 1], 100 + i, (c, nx, ny) => c.set(base).lerp(col('#FFFFFF'), 0.25 + 0.3 * clamp(ny)), 0.28), VCM, x + cos(a) * d, gy + hy, z + sin(a) * d)); }
}

/** FB: the eleven closing cup-flowers on an arc (-0.55,-4.45) - (0.45,-4.70) - (1.45,-4.45), 0.28-0.45 tall, cups dia 0.12-0.18: rose, butter, lilac, white, coral, sky.
 *  Flower i (west to east) starts closing at 88.5 + 0.3 i and takes 0.9 s (all shut at 92.4; the 1.2 s pause 89.42-90.62 sits in the middle of the fold). One instanced petal mesh, driven by song time. */
export const FB = { t0: 88.5, step: 0.3, dur: 0.9, N: 11 };
export function buildClosingFlowers(G, ctx) {
  const { ground } = ctx; const N = FB.N; const P0 = [-0.55, -4.45], P1 = [0.45, -4.70], P2 = [1.45, -4.45];
  const cols = ['#F07C94', '#F6DC72', '#BBA0E6', '#FFFFFF', '#F4906E', '#8EC4F0', '#F07C94', '#F6DC72', '#BBA0E6', '#F4906E', '#8EC4F0'];
  const fl = []; for (let i = 0; i < N; i++) { const u = i / (N - 1); const x = (1 - u) ** 2 * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * P2[0], z = (1 - u) ** 2 * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * P2[1];
    const h = 0.28 + 0.17 * (0.5 + 0.5 * sin(i * 2.1 + 0.7)); const dia = 0.12 + 0.06 * (0.5 + 0.5 * sin(i * 1.7 + 2.0)); fl.push({ x, z, y: ground(x, z), h, dia, c: col(cols[i]), ry: i * 0.9 }); }
  const pg = new THREE.SphereGeometry(0.5, 8, 6); pg.scale(0.55, 1, 0.22); pg.translate(0, 0.5, 0); pg.deleteAttribute('uv'); pg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pg.attributes.position.count * 2), 2));
  const petals = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, side: THREE.DoubleSide }), N * 6); petals.name = 'twinkle64_closing_petals'; petals.castShadow = false; petals.receiveShadow = true; petals.frustumCulled = false;
  fl.forEach((f, i) => { for (let k = 0; k < 6; k++) petals.setColorAt(i * 6 + k, f.c.clone().multiplyScalar(0.92 + 0.08 * (k % 2))); }); petals.instanceColor.needsUpdate = true; G.add(petals);
  const sg = new THREE.CylinderGeometry(0.0045, 0.006, 1, 4, 1); sg.translate(0, 0.5, 0); sg.deleteAttribute('uv'); sg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(sg.attributes.position.count * 2), 2));
  const stems = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ color: '#5E9A4A', roughness: 0.9 }), N); stems.name = 'twinkle64_closing_stems'; stems.castShadow = false; const q = new THREE.Object3D();
  fl.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(0, f.ry, 0); q.scale.set(1, f.h, 1); q.updateMatrix(); stems.setMatrixAt(i, q.matrix); }); G.add(stems);
  const cg = new THREE.SphereGeometry(1, 8, 6); cg.deleteAttribute('uv'); cg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(cg.attributes.position.count * 2), 2));
  const centres = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: '#F2D45C', roughness: 0.8 }), N); centres.name = 'twinkle64_closing_centres'; centres.castShadow = false;
  fl.forEach((f, i) => { q.position.set(f.x, f.y + f.h + 0.004, f.z); q.rotation.set(0, 0, 0); q.scale.setScalar(f.dia * 0.14); q.updateMatrix(); centres.setMatrixAt(i, q.matrix); }); G.add(centres);
  const Y = V(0, 1, 0), Z = V(0, 0, 1), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qq = new THREE.Quaternion(), pos = V(), sc = V();
  const closeK = (i, t) => smooth((t - (FB.t0 + FB.step * i)) / FB.dur);
  let last = -1;
  const update = (t) => { const key = Math.round(t * 20); if (key === last) return; last = key; // 50 ms steps are enough for a 0.9 s fold
    fl.forEach((f, i) => { const k = closeK(i, t); const tilt = lerp(1.0, 0.11, k); const L = f.dia * 0.95; const rb = f.dia * lerp(0.2, 0.09, k);
      for (let p = 0; p < 6; p++) { const a = p / 6 * PI * 2 + f.ry; qa.setFromAxisAngle(Y, -a); qb.setFromAxisAngle(Z, -tilt); qq.copy(qa).multiply(qb);
        pos.set(f.x + cos(a) * rb, f.y + f.h, f.z + sin(a) * rb); sc.set(f.dia * 0.78, L * lerp(1, 1.06, k), f.dia * 0.55); q.position.copy(pos); q.quaternion.copy(qq); q.scale.copy(sc); q.updateMatrix(); petals.setMatrixAt(i * 6 + p, q.matrix); } });
    petals.instanceMatrix.needsUpdate = true; };
  update(0);
  const tops = fl.map((f) => V(f.x, f.y + f.h + 0.02, f.z));
  return { petals, stems, centres, update, tops, flowers: fl, closeK, count: N };
}

/** FH Firefly Hollow (2.95, -3.30), ellipse 1.10 x 0.80: tall soft grass 0.35-0.55, lupins 0.5-0.7, cow parsley, no water. The grass answers the breeze 120.96-127. */
export const HOLLOW = { x: 3.10, z: -3.30, a: 0.95, b: 0.80 };
export function buildHollow(G, ctx) {
  const { ground } = ctx; const R = rnd(6464); const swayU = { value: 0.03 }; const q = new THREE.Object3D(); const out = { counts: {} };
  const inside = (k) => { const a = R() * PI * 2, d = sqrt(R()) * k; return [HOLLOW.x + cos(a) * d * HOLLOW.a, HOLLOW.z + sin(a) * d * HOLLOW.b]; };
  const kinds = [['tallgrass', 74, 0.35, 0.55, 1.15, 0.97], ['lupin', 24, 0.5, 0.7, 0.62, 0.85], ['parsley', 22, 0.4, 0.6, 0.8, 0.9]]; const geo = clumpGeo(true);
  for (const [kind, n, h0, h1, wk, rk] of kinds) { const im = new THREE.InstancedMesh(geo, leafMat(kind, 0.03, swayU), n); im.name = `twinkle64_hollow_${kind}`; im.castShadow = false; im.receiveShadow = true;
    for (let i = 0; i < n; i++) { const [x, z] = inside(rk); const h = h0 + R() * (h1 - h0); q.position.set(x, ground(x, z) - 0.02, z); q.rotation.set(0, R() * PI * 2, 0); q.scale.set(h * wk, h, h * wk); q.updateMatrix(); im.setMatrixAt(i, q.matrix); const v = 0.84 + R() * 0.24; im.setColorAt(i, col('#ffffff').setRGB(v, v, v)); }
    im.instanceColor.needsUpdate = true; G.add(im); out[kind] = im; out.counts[kind] = n; }
  out.update = (t) => { swayU.value = 0.03 * (1 + 2.4 * bump(t, 121.0, 127.0, 1.0)); };
  return out;
}

/** the meadow north of the fence (z < -5.6): tall soft grass clumps, lupin and cow-parsley drifts; instanced, off the sky sector's set-piece rule (low plants only) */
export function buildMeadow(G, ctx) {
  const { ground } = ctx; const R = rnd(6465); const q = new THREE.Object3D(); const out = { counts: {} }; const geo = clumpGeo(true);
  for (const [kind, n, h0, h1, wk] of [['tallgrass', 520, 0.45, 0.95, 1.2], ['lupin', 60, 0.5, 0.8, 0.62], ['parsley', 70, 0.5, 0.85, 0.8]]) { const im = new THREE.InstancedMesh(geo, leafMat(kind, 0.03), n); im.name = `twinkle64_meadow_${kind}`; im.castShadow = false; im.receiveShadow = true;
    for (let i = 0; i < n; i++) { const x = -22 + R() * 44, z = -6.2 - R() * 22; const h = h0 + R() * (h1 - h0); q.position.set(x, ground(x, z) - 0.02, z); q.rotation.set(0, R() * PI * 2, 0); q.scale.set(h * wk, h, h * wk); q.updateMatrix(); im.setMatrixAt(i, q.matrix); const v = 0.8 + R() * 0.3; im.setColorAt(i, col('#ffffff').setRGB(v, v, v)); }
    im.instanceColor.needsUpdate = true; G.add(im); out[kind] = im; out.counts[kind] = n; }
  return out;
}
