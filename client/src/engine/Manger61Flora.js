// Episode 61 "Away in a Manger" (The Garden Children): the plants of PLAN.md 2.5: olives, date palms, almond (and instanced almond blossom trees on the east hills),
// pomegranate, lemon, fig, cypresses; flower beds and meadow drifts (instanced), grass tufts (instanced), stream reeds and pebbles (instanced).
// Copy patterns of Manger58Set.js (olive, palm); never edit it. Opt-in (setting.manger61). Colour comes from the surfaces: spring greens, silver olive, blossom pink.
// Draw calls: all trees bake into 2-4 meshes (shared vertex-colour materials); flowers = 1 stem mesh + 4 head meshes; grass 1; reeds 1; pebbles 1; hill almonds 1.
import { THREE, mergeGeometries, V, col, clamp, smooth, rad, rnd, segDist, group, mesh, vmesh, vball, paint, tubeGeo, lump, bake, VCM, VCM2, M, vcMat, leafCardTex, barkTex } from './Manger61Tex.js'; // v2b-flora: leafCardTex, barkTex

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
  anemone: ['#E0474C', '#D46A8A', '#8A5BD0', '#F6F2F8', '#E0474C', '#D46A8A'],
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
    const pal = ['#8A5BD0', '#F8F6F0', '#F2D45C', '#8A5BD0', '#F8F6F0', '#F2D45C', '#E0474C'];
    for (let i = 0; i < n; i++) { const a = R() * PI * 2, d = sqrt(R()); const x = cx + cos(a) * d * rx, z = cz + sin(a) * d * rz; if (!free(x, z, 0.1) || laneDist(x, z) < 0.6) continue; const k = R() < 0.55 ? 'daisy' : 'anemone';
      addFlower(k, x, z, min(capAt(x, z), 0.16 + R() * 0.26), pal[floor(R() * pal.length)]); }
  }
  function finish(G) {
    const q = new THREE.Object3D(); const out = { heads: {}, stems: null };
    const stemGeo = new THREE.CylinderGeometry(0.0042, 0.0055, 1, 3, 1); stemGeo.translate(0, 0.5, 0); stemGeo.deleteAttribute('uv'); stemGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(stemGeo.attributes.position.count * 2), 2));
    const sm = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), max(1, stems.length)); sm.count = stems.length; sm.castShadow = false; sm.receiveShadow = true; sm.name = 'manger61_stems';
    const greens = ['#5E9A4A', '#6FAF52', '#55904A'].map(col);
    stems.forEach((s, i) => { q.position.set(s.x, s.y, s.z); q.rotation.set(0, s.ry, s.lean); q.scale.set(1, s.h, 1); q.updateMatrix(); sm.setMatrixAt(i, q.matrix); sm.setColorAt(i, greens[i % 3]); }); if (stems.length) sm.instanceColor.needsUpdate = true; G.add(sm); out.stems = sm;
    for (const [kind, list] of Object.entries(lists)) {
      const im = new THREE.InstancedMesh(headGeo(kind), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), max(1, list.length)); im.count = list.length; im.castShadow = false; im.receiveShadow = true; im.name = `manger61_${kind}`;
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
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }), list.length); im.castShadow = false; im.receiveShadow = true; im.name = 'manger61_grass';
  const q = new THREE.Object3D(); const cs = ['#6FAE48', '#7DBA5A', '#8FAE6A', '#6AA554', '#9CC468'].map(col);
  list.forEach(([x, z], i) => { q.position.set(x, ground(x, z) - 0.01, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(0.7 + R() * 1.0); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, cs[floor(R() * cs.length)]); }); im.instanceColor.needsUpdate = true; G.add(im);
  return { mesh: im, count: list.length, blades: 6 };
}

// ------------------------------------------------------------------ stream reeds (with a few cattails) and pebbles on both banks, instanced
export function buildStreamPlants(G, ctx) {
  const { stream, ground, R } = ctx; const q = new THREE.Object3D();
  const blades = []; for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; const g = new THREE.ConeGeometry(0.011, 0.55 + (k % 4) * 0.12, 3, 1); g.translate(0, 0.3, 0); g.rotateZ((R() - 0.5) * 0.5); g.rotateY(a); g.translate(cos(a) * 0.04, 0, sin(a) * 0.04); blades.push(paint(g.toNonIndexed(), k === 3 ? '#8a7048' : '#ffffff')); }
  { const g = new THREE.CylinderGeometry(0.013, 0.013, 0.1, 5); g.translate(0.01, 0.88, 0); blades.push(paint(g.toNonIndexed(), '#6A4A32')); }
  const rg = mergeGeometries(blades.map((g) => { g.deleteAttribute('uv'); return g; })); rg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rg.attributes.position.count * 2), 2));
  const spots = []; for (const [x, z, nx, nz] of stream.samples(0.85, -16, 22)) for (const s of [-1, 1]) { const off = 0.78 + R() * 0.35; const px = x + nx * off * s, pz = z + nz * off * s; const keep = Math.hypot(px + 7.3, pz - 1.2) > 2.4 && !(ctx.laneDist && ctx.laneDist(px, pz) < 0.9) && !(ctx.pathDist && ctx.pathDist(px, pz) < 0.9); if (keep) spots.push([px, pz]); } // gap at the bridge and the walking routes (reeds hid the children's legs)
  const reeds = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), spots.length); reeds.castShadow = false; reeds.name = 'manger61_reeds';
  const gr = ['#6AA554', '#79B35A', '#5E9A4A', '#86B866'].map(col);
  spots.forEach(([x, z], i) => { q.position.set(x, ground(x, z) - 0.2, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(0.7 + R() * 0.6); q.updateMatrix(); reeds.setMatrixAt(i, q.matrix); reeds.setColorAt(i, gr[i % 4]); }); reeds.instanceColor.needsUpdate = true; G.add(reeds);
  const pg = new THREE.DodecahedronGeometry(0.06, 0); pg.deleteAttribute('uv'); pg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pg.attributes.position.count * 2), 2));
  const peb = []; for (const [x, z, nx, nz] of stream.samples(0.42, -16, 22)) for (let k = 0; k < 2; k++) { const s = R() < 0.5 ? -1 : 1; const off = (0.45 + R() * 0.25) * s; peb.push([x + nx * off, z + nz * off, 0.7 + R() * 1.2]); }
  const pm = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), peb.length); pm.castShadow = false; pm.name = 'manger61_pebbles'; const pc = ['#CFC8D4', '#B9C4D0', '#D8CFC0', '#A8B0C0', '#E0D8D0'].map(col);
  peb.forEach(([x, z, s], i) => { q.position.set(x, -0.17 + R() * 0.05, z); q.rotation.set(R() * 3, R() * 3, R() * 3); q.scale.set(s, s * 0.6, s * (0.8 + R() * 0.4)); q.updateMatrix(); pm.setMatrixAt(i, q.matrix); pm.setColorAt(i, pc[i % 5]); }); pm.instanceColor.needsUpdate = true; G.add(pm);
  return { reeds, pebbles: pm, reedCount: spots.length, pebbleCount: peb.length };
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
function leafMat(kind, sway) {
  if (LEAF_M.has(kind)) return LEAF_M.get(kind);
  const m = new THREE.MeshStandardMaterial({ map: leafCardTex(kind), alphaTest: 0.42, side: THREE.DoubleSide, roughness: kind === 'olive' ? 0.82 : 0.68, metalness: 0 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = WIND; sh.uniforms.uSway = { value: sway };
    // the clump normals point out of the clump centre: do not flip them on the back of a card (DoubleSide would turn half the cards dark)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/normal\s*\*=\s*faceDirection;/g, '').replace(/normal\s*=\s*normal\s*\*\s*faceDirection;/g, ''));
    sh.vertexShader = 'uniform float uTime; uniform float uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
    { vec3 ip = vec3(instanceMatrix[3]); float ph = ip.x * 0.9 + ip.z * 0.7 + ip.y * 0.35;
      float w = sin(uTime * 1.6 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.4;
      transformed += vec3(w, 0.3 * sin(uTime * 2.2 + ph * 1.3), w * 0.55) * uSway * (0.6 + position.y); }
#endif`); };
  m.customProgramCacheKey = () => 'manger61leaf'; LEAF_M.set(kind, m); return m;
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

/** all trees of PLAN.md 2.5 (named); skeletons baked into a few shared-material meshes, leaves/fruit instanced. ob(name,x,z,r,h) registers each trunk for the clipping gate */
export function buildTrees(G, ctx) {
  if (!FLORA_V2B) return buildTreesV1(G, ctx);
  const { ground, ob } = ctx; const root = new THREE.Group(); const out = { names: [], leaves: {}, clumps: 0 };
  const place = (name, x, z) => { const g = group(root, x, ground(x, z), z); out.names.push(name); return g; };
  const finishTree = (g, name, x, z, r, h) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(name, x, z, r, h); };
  const CL = {}; const FRUIT = []; // CL[kind] = [{x,y,z,s,ry,rx,c}]
  // draft-10 crown reach (m from the trunk axis, above 1.2 m) and top (m above the ground), measured in node (flora-measure.mjs): the new crowns are fitted
  // inside them (+5 % / +0.15 m) so the doves' roof, the Star sky and every framed shot keep their draft-10 silhouettes and gaps
  const FIT = { O1: [3.31, 4.94, 1.65], O2: [2.4, 3.79, 1.4], O3: [4.46, 5.17, 1.6], O4: [3.66, 3.6, 0.9], AL: [2.61, 3.9, 1.6], PG: [2.42, 3.38, 1.35], LM: [1.6, 3.16, 1.5], FG: [2.95, 3.6, 1.72], CY1: [9, 8.96], CY2: [9, 7.1], CY3: [9, 5.0] };
  const fit = (g, name, lp, size, jit) => { let reach = 0, top = 0; for (const p of lp) { reach = max(reach, hypot(p.x, p.z)); top = max(top, p.y); } reach += size * 0.8 + jit * 0.5; top += size * 0.8 + jit * 0.35; // card corners + clump jitter
    const fr = min(1, (FIT[name][0] * 1.05) / max(0.1, reach)); const ft = min(1, (FIT[name][1] + 0.15 - (size * 0.8 + jit * 0.35)) / max(0.1, top - (size * 0.8 + jit * 0.35))); g.scale.set(fr, ft, fr); const lo = FIT[name][2] + size * 0.8 + jit * 0.35; for (const p of lp) { p.x *= fr; p.y *= ft; p.z *= fr; if (p.y < lo) p.y = lo + (lo - p.y) * 0.12; } out.fit = { ...(out.fit || {}), [name]: [+fr.toFixed(2), +ft.toFixed(2)] }; };
  const tint = (kind, base, hi, ny, R) => { const c = col('#ffffff'); const v = clamp(0.7 + 0.38 * ny + (R() - 0.5) * 0.16, 0.55, 1.12); // value: lighter at the sunlit top, darker underneath/inside
    c.setRGB(v, v, v); if (base) c.lerp(col(base), 0.18 + R() * 0.12); if (hi && R() < 0.3) c.lerp(col(hi), 0.25); return c; };
  /** clumps round leaf points of one tree. o: kind, size, per, jit, base/hi hue tints, crown centre (for the inside/outside shade) */
  const leaves = (kind, gx, gy, gz, pts, o, R) => { const L = (CL[kind] ||= []); let cy = 0, ymin = 1e9, ymax = -1e9; for (const p of pts) { cy += p.y; ymin = min(ymin, p.y); ymax = max(ymax, p.y); } cy /= max(1, pts.length);
    for (const p of pts) for (let k = 0; k < o.per; k++) { const x = p.x + (R() - 0.5) * o.jit, y = p.y + (R() - 0.5) * o.jit * 0.7, z = p.z + (R() - 0.5) * o.jit; const ny = clamp((y - ymin) / max(0.3, ymax - ymin)) * 2 - 1;
      L.push({ x: gx + x, y: gy + y, z: gz + z, s: o.size * (0.75 + 0.5 * R()), ry: R() * PI * 2, rx: (R() - 0.5) * 0.5, c: tint(kind, o.base, o.hi, ny, R) }); } };
  const fruit = (gx, gy, gz, pts, n, r, cols, R, sc = [1, 1, 1], hang = 0.06) => { for (let k = 0; k < n && pts.length; k++) { const p = pts[floor(R() * pts.length)]; FRUIT.push({ x: gx + p.x + (R() - 0.5) * 0.3, y: gy + p.y - hang - R() * 0.1, z: gz + p.z + (R() - 0.5) * 0.3, r: r * (0.85 + 0.3 * R()), sc, c: col(cols[floor(R() * cols.length)]) }); } };

  // olives: the draft-10 gnarled multi-stem trunks (kept: they read well), now carrying limbs -> branches -> twigs and ~silver-green leaf clumps
  const olive = (name, x, z, o) => { const og = place(name, x, z); const Ro = rnd(o.seed); const lp = []; const gy = ground(x, z); const ocf = (c, u, a, i) => c.set('#8E877C').lerp(col('#6A6258'), 0.5 + 0.5 * sin(a * 3 + i * 0.7 + u * 6)).multiplyScalar(0.92 + 0.16 * u);
    const S = { levels: 3, kids: [0, 3, 3], from: [0, 0.35, 0.3], ang: [0, 0.75, 0.6], lenF: [0, 0.62, 0.55], up: [0, -0.02, 0.0, -0.03], wig: 0.35 };
    for (let k = 0; k < o.trunks; k++) { const az = (k / o.trunks) * PI * 2 + o.az, lean = o.lean * (0.6 + 0.8 * Ro()), twist = o.twist * (k % 2 ? -1 : 1); const pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(V(cos(az) * lean * u * u * 1.4 + cos(u * 5 + k) * 0.12 * twist * u, o.H * 0.55 * u * (1 - 0.08 * u), sin(az) * lean * u * u * 1.4 + sin(u * 5 + k * 2) * 0.12 * twist * u)); }
      const r0 = o.r0 * (1 - k * 0.12); og.add(mesh(barkTube(pts, (u, a) => r0 * (1 - 0.62 * u) * (1 + 0.16 * sin(a * 3 + u * 9 + k) * (1 - u) + (u < 0.1 ? 0.15 * (0.1 - u) * 10 : 0)), ocf, 10, o.H * 0.6, r0), barkMat(), 0, 0, 0));
      const top = pts[12], dTop = pts[12].clone().sub(pts[10]).normalize(); const nl = 2 + floor(o.blobs / 3);
      for (let j = 0; j < nl; j++) { const a = j / nl * PI * 2 + Ro(); const d = V(cos(a) * 0.9 + dTop.x, 0.75 + Ro() * 0.3, sin(a) * 0.9 + dTop.z); grow(og, S, Ro, j % 2 ? top : pts[10], d, o.spread * 0.95 + o.cr * 0.35, r0 * 0.42, 1, lp, ocf); } }
    roots(og, Ro, o.r0, 5, ocf); fit(og, name, lp, 0.5, 0.45); leaves('olive', x, gy, z, lp, { size: 0.5, per: 2, jit: 0.45, base: '#B8C8B0', hi: '#E8EEDC' }, Ro);
    finishTree(og, name, x, z, o.r0 + 0.1, 4); };
  olive('O1', -9.0, -8.5, { seed: 11, H: 4.6, trunks: 2, lean: 0.9, twist: 1.4, az: 0.6, r0: 0.26, blobs: 5, spread: 1.4, cr: 1.15 });
  olive('O2', 7.0, 1.5, { seed: 12, H: 3.8, trunks: 3, lean: 0.7, twist: 2.0, az: 2.0, r0: 0.22, blobs: 4, spread: 1.2, cr: 1.0, leaf: '#9CBC8C' });
  olive('O3', -7.5, -11.0, { seed: 13, H: 5.0, trunks: 1, lean: 1.2, twist: 1.0, az: 4.2, r0: 0.34, blobs: 9, spread: 1.7, cr: 1.3 });
  olive('O4', 7.5, -9.5, { seed: 14, H: 3.5, trunks: 2, lean: 1.4, twist: 2.4, az: 5.0, r0: 0.28, blobs: 6, spread: 1.6, cr: 1.1, leaf: '#8DB07E' });

  const palm = (name, x, z, o) => { const pg = place(name, x, z); const Rp = rnd(o.seed); const pts = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16; const lat = o.lean * u ** 1.7; pts.push(V(cos(o.az) * lat - sin(o.az) * o.sway * sin(u * PI * 1.2), o.H * u, sin(o.az) * lat + cos(o.az) * o.sway * sin(u * PI * 1.2))); }
    pg.add(mesh(barkTube(pts, (u, a) => o.r0 * (1 - 0.4 * u) * (1 + 0.35 * exp(-u * 18)) * (1 + 0.05 * cos(u * o.H * 14)), (c, u, a) => c.set('#9A8C74').lerp(col('#6E6252'), 0.45 + 0.45 * sin(u * o.H * 14)).multiplyScalar(0.9 + 0.2 * sin(a * 2)), 10, o.H, o.r0), barkMat(), 0, 0, 0)); // v2b-flora: bark map on the palm trunk
    const top = pts[16].clone(); const pos = [], cl = [];
    const tri = (a, b, c, ca, cb, cc) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); cl.push(...ca, ...cb, ...cc); };
    const fronds = (n, L, pitch0, droop, skirt) => { for (let f = 0; f < n; f++) { const az = f / n * PI * 2 + Rp() * 0.5, Lf = L * (0.8 + 0.4 * Rp()), p0 = pitch0 + (Rp() - 0.5) * 0.35; const h = V(cos(az), 0, sin(az));
      const P = (s) => top.clone().addScaledVector(h, Lf * s * cos(p0)).add(V(0, Lf * (s * sin(p0) - droop * s * s), 0)); const g0 = skirt ? col('#8E8450') : col('#4E8A3A').lerp(col('#78AC44'), Rp() * 0.6), g1 = skirt ? col('#B0A460') : col('#94BC52'); const NL = 20;
      for (let k = 1; k < NL; k++) { const s = k / NL, s2 = (k + 1) / NL; const p = P(s), pn = P(s2), Tn = pn.clone().sub(p).normalize(); const Sd = Tn.clone().cross(V(0, 1, 0)).normalize(); const ll = Lf * 0.23 * sin(PI * (0.05 + 0.95 * s)) ** 0.7; const c0 = g0.clone().lerp(g1, s);
        for (const sg of [-1, 1]) { const a = 0.5 + 0.55 * s + (skirt ? 0.5 : 0); const v = Sd.clone().multiplyScalar(sg * cos(a) * ll).add(V(0, -sin(a) * ll, 0)).addScaledVector(Tn, ll * 0.42); const w = (s2 - s) * Lf * 0.8; tri(p.clone().addScaledVector(Tn, -w * 0.2), p.clone().addScaledVector(Tn, w), p.clone().add(v), [c0.r, c0.g, c0.b], [c0.r, c0.g, c0.b], [c0.r * 0.8, c0.g * 0.85, c0.b * 0.7]); }
        const mw = 0.018 * Lf / 3; const sdv = Sd.clone().multiplyScalar(mw); const mc = [0.66, 0.68, 0.46]; tri(p.clone().sub(sdv), p.clone().add(sdv), pn.clone().sub(sdv), mc, mc, mc); tri(p.clone().add(sdv), pn.clone().add(sdv), pn.clone().sub(sdv), mc, mc, mc); } } };
    fronds(o.fronds, o.L, 0.9, 1.2, false); fronds(Math.round(o.fronds * 0.55), o.L * 0.8, 0.18, 1.0, false); if (o.skirt) fronds(7, o.L * 0.9, -0.15, 0.7, true);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    pg.add(mesh(g, VCM2, 0, 0, 0));
    if (o.dates) { const gy = ground(x, z); for (let k = 0; k < 44; k++) { const a = k * 2.4, rr = 0.1 + (k % 5) * 0.035; FRUIT.push({ x: x + top.x + cos(a) * rr, y: gy + top.y - 0.15 - (k % 7) * 0.07, z: z + top.z + sin(a) * rr, r: 0.045, sc: [1, 1.3, 1], c: col('#B8742E') }); } }
    finishTree(pg, name, x, z, o.r0 + 0.08, 8); };
  palm('PL1', 6.5, 6.5, { seed: 21, H: 7.2, lean: 1.6, sway: 0.35, az: 2.2, r0: 0.3, fronds: 14, L: 3.3, dates: true });
  palm('PL2', -13.5, 10.5, { seed: 22, H: 6.2, lean: 2.3, sway: -0.5, az: 0.4, r0: 0.27, fronds: 11, L: 2.9 });
  palm('PL3', -18.0, 6.0, { seed: 23, H: 8.0, lean: 0.9, sway: 0.7, az: 5.1, r0: 0.31, fronds: 16, L: 3.6, dates: true, skirt: true });

  // broad-leaf trees: species skeletons (same names, places, heights and crown reach as draft-10)
  const SPEC = {
    AL: { kind: 'almond', S: { levels: 3, kids: [3, 3, 2], from: [0.7, 0.35, 0.4], ang: [0.62, 0.55, 0.5], lenF: [0.75, 0.6, 0.55], up: [0.02, 0.03, 0.02, 0.0], wig: 0.3 }, trunkC: ['#6E5E54', '#4E4440'], leaf: { size: 0.46, per: 4, jit: 0.35, base: '#FFFFFF', hi: '#FFE8F0' } },
    PG: { kind: 'pomegranate', stems: 3, S: { levels: 3, kids: [3, 3, 2], from: [0.8, 0.3, 0.4], ang: [0.5, 0.6, 0.55], lenF: [0.6, 0.55, 0.5], up: [0.04, 0.04, 0.0, -0.02], wig: 0.4 }, trunkC: ['#7A6A58', '#5C4E44'], leaf: { size: 0.36, per: 4, jit: 0.3, base: '#D8F0C8', hi: '#F0FFE0' },
      fruit: [26, 0.06, ['#C02A32', '#D23A3A', '#B02438']], flowers: [30, 0.03, ['#E0303A', '#D8283A']] },
    LM: { kind: 'lemon', S: { levels: 3, kids: [3, 3, 2], from: [0.65, 0.3, 0.35], ang: [0.65, 0.6, 0.6], lenF: [0.6, 0.55, 0.5], up: [0.03, 0.0, -0.02, -0.02], wig: 0.35 }, trunkC: ['#7A6E60', '#5A5046'], leaf: { size: 0.42, per: 4, jit: 0.32, base: '#D0E8C0', hi: '#E8F6D8' },
      fruit: [22, 0.06, ['#F2DE55', '#EED24A', '#F6E670'], [1, 1.3, 1]] },
    FG: { kind: 'fig', S: { levels: 3, kids: [4, 3, 2], from: [0.85, 0.35, 0.4], ang: [0.85, 0.6, 0.55], lenF: [0.85, 0.55, 0.5], up: [0.0, 0.04, 0.0, -0.02], wig: 0.3 }, trunkC: ['#9A9488', '#7A7468'], leaf: { size: 0.62, per: 4, jit: 0.4, base: '#E0F0C8', hi: '#F4FFE0' },
      fruit: [30, 0.045, ['#6E4A6A', '#7E5A72', '#8E9A50', '#5E3E5A'], [1, 1.2, 1]] },
  };
  const broad = (name, x, z, { seed, H, crownR, spread, r0, lean, nBlobs }) => { const sp = SPEC[name]; const g = place(name, x, z); const Rs = rnd(seed + 500); const gy = ground(x, z); const lp = [];
    const cf = (c, u, a, i) => c.set(sp.trunkC[0]).lerp(col(sp.trunkC[1]), 0.5 + 0.5 * sin(a * 3 + i * 0.9)).multiplyScalar(0.92 + 0.16 * u);
    const trunkLen = H * 0.5; const reach = spread + crownR; // draft-10 crown reach from the trunk axis
    const stems = sp.stems || 1; for (let s = 0; s < stems; s++) { const a = s / stems * PI * 2 + seed; const off = stems > 1 ? 0.06 : 0; const d = V(lean * 0.3 + (stems > 1 ? cos(a) * 0.22 : 0), 1, lean * 0.12 * sin(seed) + (stems > 1 ? sin(a) * 0.22 : 0));
      const S = { ...sp.S, lenF: [sp.S.lenF[0] * reach / 1.6, sp.S.lenF[1], sp.S.lenF[2]] }; grow(g, S, Rs, V(cos(a) * off, 0, sin(a) * off), d, trunkLen, r0 * (stems > 1 ? 0.7 : 1), 0, lp, cf); }
    roots(g, Rs, r0, 4, cf);
    // crowns of draft-10 sat at H*0.62..0.92: lift any leaf point below the crown base a little so the canopy does not sag to head height
    for (const p of lp) if (p.y < H * 0.5) p.y = H * 0.5 + (p.y - H * 0.5) * 0.3;
    fit(g, name, lp, sp.leaf.size, sp.leaf.jit); leaves(sp.kind, x, gy, z, lp, sp.leaf, Rs);
    if (sp.fruit) fruit(x, gy, z, lp, sp.fruit[0], sp.fruit[1], sp.fruit[2], Rs, sp.fruit[3] || [1, 1, 1]);
    if (sp.flowers) fruit(x, gy, z, lp, sp.flowers[0], sp.flowers[1], sp.flowers[2], Rs, [1.3, 0.8, 1.3], 0.0);
    finishTree(g, name, x, z, r0 + 0.1, 3); };
  broad('AL', -5.9, -4.8, { seed: 31, H: 3.2, crownR: 0.62, nBlobs: 12, spread: 1.35, r0: 0.13, lean: 0.35 });
  broad('PG', 3.9, 1.2, { seed: 32, H: 2.6, crownR: 0.55, nBlobs: 8, spread: 0.9, r0: 0.1, lean: 0.2 });
  broad('LM', -12.3, 2.0, { seed: 33, H: 3.0, crownR: 0.6, nBlobs: 9, spread: 1.0, r0: 0.11, lean: 0.2 });
  broad('FG', 6.5, -3.0, { seed: 34, H: 3.4, crownR: 0.8, nBlobs: 8, spread: 1.7, r0: 0.16, lean: 0.5 });

  // cypresses: a dark flame-shaped core (no daylight through it) wrapped in many scale-leaf spray clumps, tallest at the tip; short visible trunk + roots
  const cypress = (name, x, z, H, seed, cA, cB) => { const g = place(name, x, z); const Rc = rnd(seed); const gy = ground(x, z); const prof = (u) => (H / 6) * 0.6 * (u < 0.08 ? 0.55 + u * 5.6 : (1 - u) ** 0.8 * (1 + 0.12 * sin(u * 9 + seed)));
    const cf = (c, u, a, i) => c.set('#6A5E52').lerp(col('#4A4038'), 0.5 + 0.5 * sin(a * 3 + i)).multiplyScalar(0.95);
    g.add(mesh(barkTube([V(0, -0.05, 0), V(0, 0.4, 0), V(0, 1.0, 0)], (u) => 0.16 * (1 - 0.3 * u), cf, 7, 1, 0.16), barkMat(), 0, 0, 0)); roots(g, Rc, 0.14, 4, cf);
    const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1); const r = prof(0.08 + u * 0.82) * 0.78; g.add(mesh(lump(max(0.05, r), 2, [1, 1.7, 1], seed + i, (c, nx, ny) => c.set(cA).lerp(col(cB), 0.5 + 0.5 * ny).multiplyScalar(0.55 + 0.15 * Rc()), 0.12), VCM, (Rc() - 0.5) * 0.06, 0.6 + u * (H - 1.4), (Rc() - 0.5) * 0.06)); }
    const ft = min(1, (FIT[name][1] + 0.1) / (H + 0.25)); g.scale.y = ft; out.fit = { ...(out.fit || {}), [name]: [1, +ft.toFixed(2)] }; const L = (CL.cypress ||= []); const nc = floor(H * 48);
    for (let k = 0; k < nc; k++) { const u = 0.07 + 0.93 * Rc() ** 0.9; const y = 0.35 + u * (H - 0.35); const a = Rc() * PI * 2; const rr = prof(u) * (0.8 + 0.3 * Rc());
      const c = tint('cypress', cB, '#7FA88E', (u - 0.4) * 1.2 + cos(a - 0.8) * 0.3, Rc); L.push({ x: x + cos(a) * rr, y: gy + y * ft, z: z + sin(a) * rr, s: (0.34 + 0.18 * Rc()) * (1 - 0.45 * u), ry: Rc() * PI * 2, rx: (Rc() - 0.5) * 0.4, c, up: true }); }
    finishTree(g, name, x, z, 0.4, H); };
  cypress('CY1', -15.5, 4.0, 6.5, 41, '#3F7A5E', '#5A9A72'); cypress('CY2', 9.0, -11.0, 7.5, 42, '#356E58', '#4E8C6C'); cypress('CY3', -13.0, -6.0, 5.5, 43, '#487F62', '#64A07A');

  bake(root, G);
  // instanced leaf clumps: one draw call per species (plus its shadow pass)
  const q = new THREE.Object3D(); const SWAY = { olive: 0.05, fig: 0.035, pomegranate: 0.05, lemon: 0.04, almond: 0.045, cypress: 0.02 };
  const cg = clumpGeo(false), cgUp = clumpGeo(false);
  for (const [kind, list] of Object.entries(CL)) { const im = new THREE.InstancedMesh(kind === 'cypress' ? cgUp : cg, leafMat(kind, SWAY[kind] ?? 0.04), list.length); im.name = `manger61_leaves_${kind}`; im.castShadow = true; im.receiveShadow = true;
    list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.rx, f.ry, 0); q.scale.set(f.s, f.up ? f.s * 1.25 : f.s, f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); });
    im.instanceColor.needsUpdate = true; im.computeBoundingSphere?.(); G.add(im); out.leaves[kind] = im; out.clumps += list.length; }
  { const fg = new THREE.SphereGeometry(1, 8, 6); const im = new THREE.InstancedMesh(fg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0 }), max(1, FRUIT.length)); im.count = FRUIT.length; im.name = 'manger61_fruit'; im.castShadow = false; im.receiveShadow = true;
    FRUIT.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(0, 0, 0); q.scale.set(f.r * f.sc[0], f.r * f.sc[1], f.r * f.sc[2]); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); if (FRUIT.length) im.instanceColor.needsUpdate = true; G.add(im); out.fruit = im; out.fruitCount = FRUIT.length; }
  out.update = (t) => { WIND.value = t; };
  return out;
}

/** v2b-flora: low shrubs round the tree feet: lavender and rosemary mounds (upright alpha cards, instanced, 1 draw call each), off every lane and path */
export function buildShrubs(G, ctx) {
  const { ground, free, laneDist, pathDist } = ctx; const R = rnd(6161); const out = { counts: {} }; // own random stream: the grass, flowers and reeds keep their draft-10 places
  const FEET = [[-9.0, -8.5], [7.0, 1.5], [-7.5, -11.0], [7.5, -9.5], [-5.9, -4.8], [3.9, 1.2], [-12.3, 2.0], [6.5, -3.0], [-15.5, 4.0], [9.0, -11.0], [-13.0, -6.0]];
  const L = { lavender: [], rosemary: [] }; const q = new THREE.Object3D();
  FEET.forEach(([tx, tz], j) => { for (let k = 0; k < 7; k++) { const a = R() * PI * 2, d = 0.75 + R() * 1.0; const x = tx + cos(a) * d, z = tz + sin(a) * d;
    if (!free(x, z, 0.12) || laneDist(x, z) < 1.3 || (pathDist && pathDist(x, z) < 1.1)) continue; const kind = (j + k) % 3 === 0 ? 'rosemary' : 'lavender';
    const n = 3 + floor(R() * 3); for (let m = 0; m < n; m++) L[kind].push([x + (R() - 0.5) * 0.35, z + (R() - 0.5) * 0.35, 0.28 + R() * 0.16]); } });
  const geo = clumpGeo(true);
  for (const [kind, list] of Object.entries(L)) { const im = new THREE.InstancedMesh(geo, leafMat(kind, 0.03), max(1, list.length)); im.count = list.length; im.name = `manger61_shrub_${kind}`; im.castShadow = false; im.receiveShadow = true;
    list.forEach(([x, z, h], i) => { q.position.set(x, ground(x, z) - 0.02, z); q.rotation.set(0, R() * PI * 2, 0); q.scale.set(h * 1.3, h, h * 1.3); q.updateMatrix(); im.setMatrixAt(i, q.matrix); const v = 0.85 + R() * 0.25; im.setColorAt(i, col('#ffffff').setRGB(v, v, v)); });
    if (list.length) im.instanceColor.needsUpdate = true; G.add(im); out.counts[kind] = list.length; out[kind] = im; }
  return out;
}

// ------------------------------------------------------------------ draft-10 trees (kept behind FLORA_V2B = false)
const barkC = (c, u, a, i) => c.set('#7C6E60').lerp(col('#5A4E44'), 0.5 + 0.5 * sin(a * 3 + i * 0.7)).multiplyScalar(0.9 + 0.2 * u);

/** all trees of PLAN.md 2.5 (named); baked into a few shared-material meshes. ob(name,x,z,r,h) registers each trunk for the clipping gate */
export function buildTreesV1(G, ctx) {
  const { ground, ob } = ctx; const root = new THREE.Group(); const out = { names: [] };
  const place = (name, x, z, o = {}) => { const g = group(root, x, ground(x, z), z); out.names.push(name); return g; };
  const finishTree = (g, name, x, z, r, h) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(name, x, z, r, h); };

  const olive = (name, x, z, o) => { const og = place(name, x, z); const Ro = rnd(o.seed); const crown = [];
    for (let k = 0; k < o.trunks; k++) { const az = (k / o.trunks) * PI * 2 + o.az, lean = o.lean * (0.6 + 0.8 * Ro()), twist = o.twist * (k % 2 ? -1 : 1); const pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(V(cos(az) * lean * u * u * 1.4 + cos(u * 5 + k) * 0.12 * twist * u, o.H * 0.55 * u * (1 - 0.08 * u), sin(az) * lean * u * u * 1.4 + sin(u * 5 + k * 2) * 0.12 * twist * u)); }
      const r0 = o.r0 * (1 - k * 0.12); og.add(mesh(tubeGeo(pts, (u, a) => r0 * (1 - 0.62 * u) * (1 + 0.1 * sin(a * 3 + u * 9 + k) * (1 - u) + (u < 0.1 ? 0.15 * (0.1 - u) * 10 : 0)), barkC, 9), VCM, 0, 0, 0)); crown.push(pts[12].clone()); }
    const base = col(o.leaf || '#93B488'), alt = col('#6FA070'), lite = col('#C6DCB4');
    const blob = (cx, cy, cz, r, sc, s) => og.add(mesh(lump(r, 2, sc, s, (c, nx, ny, nz, i) => c.copy(base).lerp(alt, 0.5 + 0.5 * sin(nx * 4 + nz * 3 + s)).lerp(lite, clamp(0.25 + 0.5 * ny) * 0.55).multiplyScalar(0.88 + 0.2 * ((i * 7919) % 13) / 13), 0.2), VCM, cx, cy, cz));
    crown.forEach((c, k) => { for (let j = 0; j < o.blobs; j++) { const a = Ro() * PI * 2, d = o.spread * (0.3 + 0.7 * Ro()); blob(c.x + cos(a) * d, o.H * (0.66 + 0.2 * Ro()) + (c.y - o.H * 0.55) * 0.5, c.z + sin(a) * d, o.cr * (0.7 + 0.5 * Ro()), [1 + Ro() * 0.3, 0.55 + Ro() * 0.2, 1 + Ro() * 0.3], o.seed + k * 30 + j); } });
    og.rotation.y = o.ry || 0; finishTree(og, name, x, z, o.r0 + 0.1, 4); };
  olive('O1', -9.0, -8.5, { seed: 11, H: 4.6, trunks: 2, lean: 0.9, twist: 1.4, az: 0.6, r0: 0.26, blobs: 5, spread: 1.4, cr: 1.15 });
  olive('O2', 7.0, 1.5, { seed: 12, H: 3.8, trunks: 3, lean: 0.7, twist: 2.0, az: 2.0, r0: 0.22, blobs: 4, spread: 1.2, cr: 1.0, leaf: '#9CBC8C' });
  olive('O3', -7.5, -11.0, { seed: 13, H: 5.0, trunks: 1, lean: 1.2, twist: 1.0, az: 4.2, r0: 0.34, blobs: 9, spread: 1.7, cr: 1.3 });
  olive('O4', 7.5, -9.5, { seed: 14, H: 3.5, trunks: 2, lean: 1.4, twist: 2.4, az: 5.0, r0: 0.28, blobs: 6, spread: 1.6, cr: 1.1, leaf: '#8DB07E' });

  const palm = (name, x, z, o) => { const pg = place(name, x, z); const Rp = rnd(o.seed); const pts = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16; const lat = o.lean * u ** 1.7; pts.push(V(cos(o.az) * lat - sin(o.az) * o.sway * sin(u * PI * 1.2), o.H * u, sin(o.az) * lat + cos(o.az) * o.sway * sin(u * PI * 1.2))); }
    pg.add(mesh(tubeGeo(pts, (u, a) => o.r0 * (1 - 0.4 * u) * (1 + 0.35 * exp(-u * 18)) * (1 + 0.05 * cos(u * o.H * 14)), (c, u, a, i) => c.set('#9A8C74').lerp(col('#6E6252'), 0.45 + 0.45 * sin(u * o.H * 14)).multiplyScalar(0.9 + 0.2 * sin(a * 2)), 10), VCM, 0, 0, 0));
    const top = pts[16].clone(); const pos = [], cl = [];
    const tri = (a, b, c, ca, cb, cc) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); cl.push(...ca, ...cb, ...cc); };
    const fronds = (n, L, pitch0, droop, skirt) => { for (let f = 0; f < n; f++) { const az = f / n * PI * 2 + Rp() * 0.5, Lf = L * (0.8 + 0.4 * Rp()), p0 = pitch0 + (Rp() - 0.5) * 0.35; const h = V(cos(az), 0, sin(az));
      const P = (s) => top.clone().addScaledVector(h, Lf * s * cos(p0)).add(V(0, Lf * (s * sin(p0) - droop * s * s), 0)); const g0 = skirt ? col('#8E8450') : col('#4E8A3A').lerp(col('#78AC44'), Rp() * 0.6), g1 = skirt ? col('#B0A460') : col('#94BC52'); const NL = 20;
      for (let k = 1; k < NL; k++) { const s = k / NL, s2 = (k + 1) / NL; const p = P(s), pn = P(s2), Tn = pn.clone().sub(p).normalize(); const Sd = Tn.clone().cross(V(0, 1, 0)).normalize(); const ll = Lf * 0.23 * sin(PI * (0.05 + 0.95 * s)) ** 0.7; const c0 = g0.clone().lerp(g1, s);
        for (const sg of [-1, 1]) { const a = 0.5 + 0.55 * s + (skirt ? 0.5 : 0); const v = Sd.clone().multiplyScalar(sg * cos(a) * ll).add(V(0, -sin(a) * ll, 0)).addScaledVector(Tn, ll * 0.42); const w = (s2 - s) * Lf * 0.8; tri(p.clone().addScaledVector(Tn, -w * 0.2), p.clone().addScaledVector(Tn, w), p.clone().add(v), [c0.r, c0.g, c0.b], [c0.r, c0.g, c0.b], [c0.r * 0.8, c0.g * 0.85, c0.b * 0.7]); }
        const mw = 0.018 * Lf / 3; const sdv = Sd.clone().multiplyScalar(mw); const mc = [0.66, 0.68, 0.46]; tri(p.clone().sub(sdv), p.clone().add(sdv), pn.clone().sub(sdv), mc, mc, mc); tri(p.clone().add(sdv), pn.clone().add(sdv), pn.clone().sub(sdv), mc, mc, mc); } } };
    fronds(o.fronds, o.L, 0.9, 1.2, false); fronds(Math.round(o.fronds * 0.55), o.L * 0.8, 0.18, 1.0, false); if (o.skirt) fronds(7, o.L * 0.9, -0.15, 0.7, true);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    pg.add(mesh(g, VCM2, 0, 0, 0));
    if (o.dates) for (let k = 0; k < 44; k++) { const a = k * 2.4, rr = 0.1 + (k % 5) * 0.035; vball(0.045, '#B8742E', top.x + cos(a) * rr, top.y - 0.15 - (k % 7) * 0.07, top.z + sin(a) * rr, pg, [1, 1.3, 1], 7, 5); }
    finishTree(pg, name, x, z, o.r0 + 0.08, 8); };
  palm('PL1', 6.5, 6.5, { seed: 21, H: 7.2, lean: 1.6, sway: 0.35, az: 2.2, r0: 0.3, fronds: 14, L: 3.3, dates: true });
  palm('PL2', -13.5, 10.5, { seed: 22, H: 6.2, lean: 2.3, sway: -0.5, az: 0.4, r0: 0.27, fronds: 11, L: 2.9 });
  palm('PL3', -18.0, 6.0, { seed: 23, H: 8.0, lean: 0.9, sway: 0.7, az: 5.1, r0: 0.31, fronds: 16, L: 3.6, dates: true, skirt: true });

  // small broad-leaf trees: trunk, a few leaf blobs, then fruit or blossom balls
  const small = (name, x, z, { seed, H, trunkC = '#7A6A58', leaf, leaf2, crownR, nBlobs, spread, fruit = null, nFruit = 0, fruitR = 0.05, fruitSc = [1, 1, 1], flat = 0.7, r0 = 0.12, lean = 0.2 }) => {
    const g = place(name, x, z); const Rs = rnd(seed); const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(lean * u * u, H * 0.55 * u, lean * 0.4 * u * u * sin(seed))); }
    g.add(mesh(tubeGeo(pts, (u) => r0 * (1 - 0.55 * u), (c, u) => c.set(trunkC).multiplyScalar(0.9 + 0.2 * u), 7), VCM, 0, 0, 0));
    const c1 = col(leaf), c2 = col(leaf2 || leaf); const top = pts[8];
    for (let j = 0; j < nBlobs; j++) { const a = Rs() * PI * 2, d = spread * sqrt(Rs()); const bx2 = top.x + cos(a) * d, bz2 = top.z + sin(a) * d, by = H * (0.62 + 0.3 * Rs()); const r = crownR * (0.7 + 0.5 * Rs());
      g.add(mesh(lump(r, 2, [1, flat, 1], seed + j, (c, nx, ny, nz) => c.copy(c1).lerp(c2, 0.5 + 0.5 * sin(nx * 3 + nz * 2 + j)).multiplyScalar(0.86 + 0.22 * clamp(0.3 + ny)), 0.18), VCM, bx2, by, bz2));
      if (fruit) for (let k = 0; k < nFruit / nBlobs; k++) { const fa = Rs() * PI * 2, fe = Rs() * 1.2 - 0.2; vball(fruitR, Array.isArray(fruit) ? fruit[floor(Rs() * fruit.length)] : fruit, bx2 + cos(fa) * cos(fe) * r * 0.95, by + sin(fe) * r * flat * 0.95, bz2 + sin(fa) * cos(fe) * r * 0.95, g, fruitSc, 6, 4); } }
    finishTree(g, name, x, z, r0 + 0.1, 3); };
  small('AL', -5.9, -4.8, { seed: 31, H: 3.2, leaf: '#F4B8D0', leaf2: '#FAD8E6', crownR: 0.62, nBlobs: 12, spread: 1.35, flat: 0.8, r0: 0.13, lean: 0.35, trunkC: '#6E5E54' });
  small('PG', 3.9, 1.2, { seed: 32, H: 2.6, leaf: '#6FAE56', leaf2: '#8CC064', crownR: 0.55, nBlobs: 8, spread: 0.9, fruit: ['#C93A3A', '#D9483E'], nFruit: 24, fruitR: 0.055, r0: 0.1 });
  small('LM', -12.3, 2.0, { seed: 33, H: 3.0, leaf: '#4F9A4A', leaf2: '#6FB05A', crownR: 0.6, nBlobs: 9, spread: 1.0, fruit: '#F2DE55', nFruit: 20, fruitR: 0.06, fruitSc: [1, 1.3, 1], r0: 0.11 });
  small('FG', 6.5, -3.0, { seed: 34, H: 3.4, leaf: '#86B65A', leaf2: '#A8CE70', crownR: 0.8, nBlobs: 8, spread: 1.7, flat: 0.45, r0: 0.16, lean: 0.5, trunkC: '#8A7C6C' });
  // cypresses: three slender stacks, varied height and teal-greens
  const cypress = (name, x, z, H, seed, cA, cB) => { const g = place(name, x, z); const Rc = rnd(seed); const n = 7;
    for (let i = 0; i < n; i++) { const u = i / (n - 1); const r = (0.55 - 0.42 * u ** 1.2) * (H / 6); g.add(mesh(lump(r, 2, [1, 1.7, 1], seed + i, (c, nx, ny) => c.set(cA).lerp(col(cB), 0.5 + 0.5 * ny).multiplyScalar(0.85 + 0.25 * Rc()), 0.12), VCM, (Rc() - 0.5) * 0.08, 0.5 + u * (H - 1.2), (Rc() - 0.5) * 0.08)); }
    finishTree(g, name, x, z, 0.4, H); };
  cypress('CY1', -15.5, 4.0, 6.5, 41, '#3F7A5E', '#5A9A72'); cypress('CY2', 9.0, -11.0, 7.5, 42, '#356E58', '#4E8C6C'); cypress('CY3', -13.0, -6.0, 5.5, 43, '#487F62', '#64A07A');

  bake(root, G); return out;
}

/** far almond trees on the east hills (instanced, one geometry: trunk + blossom crown; tinted per instance); returns the InstancedMesh */
export function buildHillAlmonds(G, ctx, spots) {
  if (FLORA_V2B) { // v2b-flora: forked trunk (instanced, bark colour) + a crown of 16 blossom cards (instanced, the almond leaf-card material): 2 draw calls
    const { ground, R } = ctx; const q = new THREE.Object3D(); const Rh = rnd(7707); const tp = [];
    const tr = new THREE.CylinderGeometry(0.08, 0.15, 1.8, 6); tr.translate(0, 0.9, 0); tp.push(paint(tr.toNonIndexed(), '#6E5E54'));
    for (const [a, l] of [[0.5, 1.0], [-0.6, 0.9], [2.6, 0.8]]) { const b = new THREE.CylinderGeometry(0.035, 0.07, l, 5); b.translate(0, l / 2, 0); b.rotateZ(0.6); b.rotateY(a); b.translate(0, 1.6, 0); tp.push(paint(b.toNonIndexed(), '#5E5048')); }
    const crown = []; const cg = clumpGeo(false); for (let k = 0; k < 16; k++) { const a = Rh() * PI * 2, d = sqrt(Rh()); const g = cg.clone(); const s = 0.8 + Rh() * 0.4; g.scale(s, s, s); g.rotateY(Rh() * 3); g.translate(cos(a) * d * 1.25, 2.3 + (Rh() - 0.5) * 0.8, sin(a) * d * 1.25); crown.push(g); }
    const tg = mergeGeometries(tp.map((g) => { g.deleteAttribute('uv'); return g; })); tg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count * 2), 2));
    const ti = new THREE.InstancedMesh(tg, VCM, spots.length), ci = new THREE.InstancedMesh(mergeGeometries(crown), leafMat('almond', 0.02), spots.length); ti.name = 'manger61_hillAlmondTrunks'; ci.name = 'manger61_hillAlmonds';
    for (const m of [ti, ci]) { m.castShadow = false; m.receiveShadow = true; }
    spots.forEach(([x, z, s], i) => { q.position.set(x, ground(x, z) - 0.1, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(s); q.updateMatrix(); ti.setMatrixAt(i, q.matrix); ci.setMatrixAt(i, q.matrix); ci.setColorAt(i, col('#ffffff').lerp(col('#f2e4ee'), R())); ti.setColorAt(i, col('#ffffff')); });
    ci.instanceColor.needsUpdate = true; ti.instanceColor.needsUpdate = true; G.add(ti); G.add(ci); return ci; }
  const { ground, R } = ctx; const parts = [];
  const tr = new THREE.CylinderGeometry(0.1, 0.16, 1.8, 6); tr.translate(0, 0.9, 0); parts.push(paint(tr, '#6E5E54'));
  const crown = lump(1.0, 1, [1.3, 0.8, 1.3], 77, (c, nx, ny) => c.set('#F4B8D0').lerp(col('#FAD8E6'), clamp(0.5 + 0.5 * ny)), 0.18); crown.translate(0, 2.3, 0); parts.push(crown);
  const c2 = lump(0.7, 1, [1, 0.8, 1], 78, (c, nx, ny) => c.set('#EFA3C0').lerp(col('#F8D0E0'), clamp(0.5 + 0.5 * ny)), 0.18); c2.translate(0.8, 1.9, 0.3); parts.push(c2);
  const geo = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
  const im = new THREE.InstancedMesh(geo, VCM, spots.length); im.castShadow = false; im.receiveShadow = true; im.name = 'manger61_hillAlmonds'; const q = new THREE.Object3D();
  spots.forEach(([x, z, s], i) => { q.position.set(x, ground(x, z) - 0.1, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, col('#ffffff').lerp(col('#f2e4ee'), R())); }); im.instanceColor.needsUpdate = true; G.add(im);
  return im;
}

/** bougainvillea: magenta blossom blobs on the stable's east front post and eave (painted lumps; returns the group to bake with the static kit) */
export function bougainvillea(parent) {
  const R = rnd(808); const mags = ['#C93C8C', '#D8509C', '#B8307E', '#E06AAE'];
  const place = (x, y, z, r) => parent.add(mesh(lump(r, 1, [1, 0.8, 1], floor(R() * 900), (c, nx, ny) => c.set(mags[floor(R() * 4)]).multiplyScalar(0.9 + 0.2 * ny), 0.25), VCM, x, y, z));
  for (let i = 0; i < 9; i++) place(3.9 + (R() - 0.5) * 0.3, 0.7 + i * 0.22, -3.5 + (R() - 0.5) * 0.25, 0.14 + R() * 0.1); // up the east post
  for (let i = 0; i < 8; i++) place(3.7 - i * 0.28, 2.42 + (R() - 0.5) * 0.12, -3.5 + (R() - 0.5) * 0.3, 0.13 + R() * 0.09); // along the lintel
  for (let i = 0; i < 6; i++) place(4.15 + (R() - 0.5) * 0.2, 2.35 + R() * 0.3, -3.8 - i * 0.5, 0.14 + R() * 0.08); // along the east eave
  for (let i = 0; i < 6; i++) parent.add(mesh(lump(0.12, 1, [1, 0.6, 1], 900 + i, (c) => c.set('#5E9A4A'), 0.2), VCM, 3.95 + (R() - 0.5) * 0.2, 0.9 + i * 0.28, -3.45)); // leaves
}
