// Episode 65 "O Holy Night" (Star Hill): the plants. Flowers, short grass and far trees copied from Sheep63Flora.js (ep63), the branched-skeleton olives, date palms, almond,
// pomegranate, fig, cypresses and herb shrubs copied from Manger61Flora.js (ep61); both originals are never edited. PLAN.md 2.9 tree table.
// Everything that moves is a pure function of song time: leaves and grass follow windAt(t) (a cool breeze on "Long lay the world", still from "cease").
import { THREE, mergeGeometries, V, col, clamp, smooth, up, rad, rnd, group, mesh, paint, tubeGeo, bake, VCM, VCM2, leafCardTex, barkTex, lump } from './Holy65Tex.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp } = Math;
const WIND = { value: 0 }; const WINDK = { value: 0.3 }; // shared song-time uniforms of every leaf and grass material
/** breeze strength 0..1 */
export const windAt = (t) => 0.28 + 0.5 * up(t, 31.34, 2.0) * (1 - up(t, 39.98, 2.5)) - 0.22 * up(t, 242.64, 2.0);
export function setWind(t) { WIND.value = t; WINDK.value = windAt(t); }

// ------------------------------------------------------------------ flowers (heads are painted white-ish; the instance colour carries the species colour)
function headGeo(kind) {
  const parts = []; const add = (g, c, x = 0, y = 0, z = 0, sc = null) => { if (sc) g.scale(...sc); g.translate(x, y, z); parts.push(paint(g, c)); };
  if (kind === 'buttercup') { const cup = new THREE.SphereGeometry(0.03, 7, 4, 0, PI * 2, 0, PI / 2); cup.rotateX(PI); add(cup, '#ffffff', 0, 0.012, 0, [1, 0.7, 1]); add(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 6, 1), '#F4E7A0', 0, 0.011, 0); }
  else if (kind === 'daisy') { add(new THREE.CylinderGeometry(0.04, 0.036, 0.008, 10, 1), '#ffffff'); add(new THREE.SphereGeometry(0.013, 6, 4), '#F2D45C', 0, 0.006, 0); }
  else if (kind === 'clover') { add(new THREE.SphereGeometry(0.03, 7, 5), '#ffffff', 0, 0.01, 0, [1, 0.85, 1]); add(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 3, 1), '#5E9A4A', 0, -0.012, 0); }
  else if (kind === 'cornflower') { for (let k = 0; k < 7; k++) { const g = new THREE.ConeGeometry(0.011, 0.045, 4, 1); g.translate(0, 0.0225, 0); g.rotateZ(PI / 2 - 0.35); g.rotateY(k / 7 * PI * 2); add(g, '#ffffff', 0, 0.01, 0); } add(new THREE.SphereGeometry(0.013, 6, 4), '#6E56A8', 0, 0.012, 0); }
  else if (kind === 'lilac') { add(new THREE.CylinderGeometry(0.034, 0.03, 0.008, 4, 1), '#ffffff'); add(new THREE.SphereGeometry(0.01, 5, 4), '#F6F0FF', 0, 0.006, 0); }
  else if (kind === 'anemone') { add(new THREE.CylinderGeometry(0.05, 0.016, 0.022, 9, 1), '#ffffff'); add(new THREE.SphereGeometry(0.014, 6, 4), '#262040', 0, 0.012, 0); }
  else if (kind === 'cyclamen') { add(new THREE.ConeGeometry(0.034, 0.07, 6), '#ffffff'); parts[0].rotateX(PI); add(new THREE.SphereGeometry(0.012, 5, 4), '#f6e6a0', 0, 0.03, 0); }
  else if (kind === 'poppy') { const cup = new THREE.SphereGeometry(0.036, 7, 4, 0, PI * 2, 0, PI / 2); cup.rotateX(PI); add(cup, '#ffffff', 0, 0.02, 0, [1, 0.8, 1]); add(new THREE.SphereGeometry(0.012, 5, 4), '#3A3340', 0, 0.012, 0); }
  return mergeGeometries(parts);
}
const HEAD_H = { buttercup: 0.02, daisy: 0.01, clover: 0.01, cornflower: 0.02, lilac: 0.01, poppy: 0.03, anemone: 0.02, cyclamen: 0.0 };
const PALETTE = {
  buttercup: ['#F6D84A', '#F2D040', '#F8E070', '#F6D84A'], // PLAN-C colour script accent; kept in the south-west meadow, far from the hat scene
  daisy: ['#F8F6F0', '#FFFFFF', '#F8F6F0', '#F4F2FA'],
  clover: ['#F6F4F8', '#EE8FB8', '#F6F4F8', '#C9B8F0', '#FFFFFF'], // clover pink #EE8FB8
  cornflower: ['#4F7FE0', '#5A88E6', '#4573D6', '#6A92E8'], // cornflower #4F7FE0 (the middle band, far from the blue hats)
  lilac: ['#B48AE0', '#C09AE8', '#A87CD8', '#C8A6EE'],
  poppy: ['#D8484A', '#E0584E'], // a few, all far
  anemone: ['#E0474C', '#D46A8A', '#8A5BD0', '#F6F2F8'],
  cyclamen: ['#D46A8A', '#E88AB0', '#F6F2F8', '#C75C9A'],
};
/** Flora collector: add flowers anywhere, `finish(G)` builds the instanced meshes. ctx: { ground, free, laneDist, R, cap } (cap(x, z) = tallest allowed stem there) */
export function createFlora(ctx) {
  const { ground, free, laneDist, R } = ctx; const cap = ctx.cap || ((x, z) => (laneDist(x, z) < 0.9 ? 0.22 : 0.45));
  const lists = { buttercup: [], daisy: [], clover: [], cornflower: [], lilac: [], poppy: [], anemone: [], cyclamen: [] }; const stems = []; let count = 0;
  function addFlower(kind, x, z, h, hex, y = null) {
    const base = y ?? ground(x, z); const hh = max(0.05, h - HEAD_H[kind]); const lean = (R() - 0.5) * 0.3;
    stems.push({ x, y: base, z, h: hh, lean, ry: R() * 6.28 }); lists[kind].push({ x: x + sin(lean) * hh * 0.5, y: base + hh, z, c: col(hex), s: 0.85 + R() * 0.45, tilt: (R() - 0.5) * 0.7, ry: R() * 6.28 }); count++;
  }
  /** n flowers of one species in a rectangle, stem height hMin..hMax (never above cap(x, z)) */
  function scatter(kind, x0, z0, x1, z1, n, hMin, hMax, pal = PALETTE[kind], capFn = cap) {
    for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (!free(x, z, 0.08)) continue; addFlower(kind, x, z, min(capFn(x, z), hMin + R() * (hMax - hMin)), pal[floor(R() * pal.length)]); }
  }
  /** elliptic drift of one or more species; density tapers to the edge (sqrt) */
  function drift(cx, cz, rx, rz, n, kinds = ['daisy'], hMin = 0.1, hMax = 0.3) {
    for (let i = 0; i < n; i++) { const a = R() * PI * 2, d = sqrt(R()); const x = cx + cos(a) * d * rx, z = cz + sin(a) * d * rz; if (!free(x, z, 0.08)) continue; const k = kinds[floor(R() * kinds.length)]; const pal = PALETTE[k]; addFlower(k, x, z, min(cap(x, z), hMin + R() * (hMax - hMin)), pal[floor(R() * pal.length)]); }
  }
  function finish(G) {
    const q = new THREE.Object3D(); const out = { heads: {}, stems: null, materials: [] };
    const stemGeo = new THREE.CylinderGeometry(0.0042, 0.0055, 1, 3, 1); stemGeo.translate(0, 0.5, 0); stemGeo.deleteAttribute('uv'); stemGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(stemGeo.attributes.position.count * 2), 2));
    const sm = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), max(1, stems.length)); sm.count = stems.length; sm.castShadow = false; sm.receiveShadow = true; sm.name = 'holy65_stems';
    const greens = ['#5E9A4A', '#6FAF52', '#55904A'].map(col);
    stems.forEach((s, i) => { q.position.set(s.x, s.y, s.z); q.rotation.set(0, s.ry, s.lean); q.scale.set(1, s.h, 1); q.updateMatrix(); sm.setMatrixAt(i, q.matrix); sm.setColorAt(i, greens[i % 3]); }); if (stems.length) sm.instanceColor.needsUpdate = true; G.add(sm); out.stems = sm;
    for (const [kind, list] of Object.entries(lists)) {
      if (!list.length) continue;
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, emissive: '#C8D2FF', emissiveIntensity: 0 }); out.materials.push(m);
      const im = new THREE.InstancedMesh(headGeo(kind), m, list.length); im.count = list.length; im.castShadow = false; im.receiveShadow = true; im.name = `holy65_${kind}`;
      list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.tilt, f.ry, f.tilt * 0.5); q.scale.setScalar(f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); im.instanceColor.needsUpdate = true; G.add(im); out.heads[kind] = im;
    }
    out.count = count;
    return out;
  }
  return { addFlower, scatter, drift, finish, PALETTE, get count() { return count; } };
}

// ------------------------------------------------------------------ grass: crossed blades, mint-meadow greens, instanced (1 draw call), swayed by the wind in the vertex shader
/** n tufts inside the boxes `areas` = [[x0, z0, x1, z1, weight], ...]; keeps off every obstacle and path (ctx.free). scaleAt(x, z) -> [min, max] tuft scale: the play lawn is mown short (blades 0.08-0.17 m), the outer meadow taller. */
export function buildGrass(G, ctx, n = 12000, areas = [[-12, -12, 12, 8, 1]], scaleAt = () => [0.7, 1.15]) {
  const { ground, free, R } = ctx;
  const blade = []; for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + 0.3; const g = new THREE.ConeGeometry(0.012, 0.10 + (k % 3) * 0.025, 3, 1); g.translate(0, 0.05 + (k % 3) * 0.0125, 0); g.rotateZ((k % 2 ? 1 : -1) * 0.25); g.rotateY(a); blade.push(g.toNonIndexed()); }
  const geo = mergeGeometries(blade.map((g) => { g.deleteAttribute('uv'); return g; })); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const list = []; let tries = 0; const W = areas.reduce((s, a) => s + a[4] * (a[2] - a[0]) * (a[3] - a[1]), 0);
  while (list.length < n && tries++ < n * 8) { let r = R() * W, a = areas[0]; for (const b of areas) { r -= b[4] * (b[2] - b[0]) * (b[3] - b[1]); if (r <= 0) { a = b; break; } } const x = a[0] + R() * (a[2] - a[0]), z = a[1] + R() * (a[3] - a[1]); if (free(x, z, 0.04)) list.push([x, z]); }
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = WIND; sh.uniforms.uWindK = WINDK;
    sh.vertexShader = 'uniform float uTime; uniform float uWindK;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
    { vec3 ip = vec3(instanceMatrix[3]); float ph = ip.x * 1.3 + ip.z * 0.9; float k = 0.5 + 1.7 * uWindK;
      float w = sin(uTime * 1.9 + ph) * 0.6 + sin(uTime * 3.1 + ph * 1.7) * 0.4; transformed.x += w * 0.03 * k * position.y * 5.0; transformed.z += w * 0.018 * k * position.y * 5.0; }
#endif`); };
  mat.customProgramCacheKey = () => 'holy65grass';
  const im = new THREE.InstancedMesh(geo, mat, list.length); im.castShadow = false; im.receiveShadow = true; im.name = 'holy65_grass'; im.frustumCulled = false;
  const q = new THREE.Object3D(); const cs = ['#8DBE78', '#9CC488', '#7FB270', '#A6CC8C', '#76A86C'].map(col); // sage grass (PLAN 2.16)
  list.forEach(([x, z], i) => { const [s0, s1] = scaleAt(x, z); q.position.set(x, ground(x, z) - 0.01, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(s0 + R() * (s1 - s0)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, cs[floor(R() * cs.length)]); }); im.instanceColor.needsUpdate = true; G.add(im);
  return { mesh: im, count: list.length, blades: 6, update: setWind };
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
  m.customProgramCacheKey = () => 'holy65leaf'; LEAF_M.set(kind, m); return m;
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
const SWAY = { lime: 0.045, birch: 0.05, blossom: 0.04, rowan: 0.045, willow: 0.06 };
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

/** the named trees of PLAN.md 2.9; ob(name, x, z, r, h) registers each trunk */
export function buildTrees(G, ctx) {
  const { ground, ob } = ctx; const root = new THREE.Group(); const out = { names: [], leaves: {}, clumps: 0 };
  const place = (name, x, z) => { const g = group(root, x, ground(x, z), z); out.names.push(name); return g; };
  const finishTree = (g, name, x, z, r, h) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(name, x, z, r, h); };
  const CL = {}; const FRUIT = []; // CL[kind] = [{x,y,z,s,ry,rx,c}]
  // draft-10 crown reach (m from the trunk axis, above 1.2 m) and top (m above the ground), measured in node (flora-measure.mjs): the new crowns are fitted
  // inside them (+5 % / +0.15 m) so the doves' roof, the Star sky and every framed shot keep their draft-10 silhouettes and gaps
  // [crown reach from the trunk axis, top above the ground, crown base] per named tree (PLAN.md 2.9 table heights)
  const FIT = { O1: [2.6, 4.5, 1.6], O2: [1.7, 3.5, 1.3], O3: [2.3, 4.0, 1.5], O4: [2.6, 4.5, 1.5], O5: [2.0, 3.5, 1.3], AL: [1.9, 3.2, 1.45], PG: [1.35, 2.4, 0.9], FG: [2.1, 3.0, 1.4], CY1: [9, 7.0], CY2: [9, 6.5], CY3: [9, 7.0] };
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
  olive('O1', -8.0, -3.8, { seed: 11, H: 4.5, trunks: 2, lean: 0.8, twist: 1.4, az: 0.6, r0: 0.24, blobs: 5, spread: 1.3, cr: 1.05 });
  olive('O2', -2.6, -4.8, { seed: 12, H: 3.5, trunks: 3, lean: 0.45, twist: 2.0, az: 2.0, r0: 0.17, blobs: 4, spread: 0.9, cr: 0.8 });
  olive('O3', 9.0, -4.2, { seed: 13, H: 4.0, trunks: 1, lean: 0.8, twist: 1.0, az: 4.2, r0: 0.26, blobs: 6, spread: 1.3, cr: 1.0 });
  olive('O4', 12.5, 3.8, { seed: 14, H: 4.5, trunks: 2, lean: 1.0, twist: 2.4, az: 5.0, r0: 0.26, blobs: 6, spread: 1.4, cr: 1.1 });
  olive('O5', -7.0, 4.5, { seed: 15, H: 3.5, trunks: 2, lean: 0.8, twist: 1.6, az: 3.1, r0: 0.19, blobs: 4, spread: 1.1, cr: 0.9 });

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
  palm('PL1', 13.5, 5.0, { seed: 21, H: 6.3, lean: 0.9, sway: 0.35, az: 0.4, r0: 0.27, fronds: 13, L: 2.9, dates: true });
  palm('PL2', -10.5, 5.5, { seed: 22, H: 5.8, lean: 1.0, sway: -0.4, az: 2.7, r0: 0.25, fronds: 12, L: 2.7 });

  // broad-leaf trees: species skeletons (same names, places, heights and crown reach as draft-10)
  const SPEC = {
    AL: { kind: 'almond', S: { levels: 3, kids: [3, 3, 2], from: [0.7, 0.35, 0.4], ang: [0.62, 0.55, 0.5], lenF: [0.75, 0.6, 0.55], up: [0.02, 0.03, 0.02, 0.0], wig: 0.3 }, trunkC: ['#6E5E54', '#4E4440'], leaf: { size: 0.46, per: 4, jit: 0.35, base: '#FFFFFF', hi: '#FFE8F0' } },
    PG: { kind: 'pomegranate', stems: 3, S: { levels: 3, kids: [3, 3, 2], from: [0.8, 0.3, 0.4], ang: [0.5, 0.6, 0.55], lenF: [0.6, 0.55, 0.5], up: [0.04, 0.04, 0.0, -0.02], wig: 0.4 }, trunkC: ['#7A6A58', '#5C4E44'], leaf: { size: 0.36, per: 4, jit: 0.3, base: '#D8F0C8', hi: '#F0FFE0' },
      fruit: [26, 0.06, ['#C02A32', '#D23A3A', '#B02438']], flowers: [30, 0.03, ['#E0303A', '#D8283A']] },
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
  broad('AL', -7.6, 1.6, { seed: 31, H: 3.2, crownR: 0.62, spread: 1.2, r0: 0.13, lean: 0.2 });
  broad('PG', -1.2, 2.7, { seed: 32, H: 2.4, crownR: 0.45, spread: 0.7, r0: 0.08, lean: 0.1 });
  broad('FG', 10.6, -2.6, { seed: 34, H: 3.0, crownR: 0.7, spread: 1.3, r0: 0.15, lean: 0.2 });

  // cypresses: a dark flame-shaped core (no daylight through it) wrapped in many scale-leaf spray clumps, tallest at the tip; short visible trunk + roots
  const cypress = (name, x, z, H, seed, cA, cB) => { const g = place(name, x, z); const Rc = rnd(seed); const gy = ground(x, z); const prof = (u) => (H / 6) * 0.6 * (u < 0.08 ? 0.55 + u * 5.6 : (1 - u) ** 0.8 * (1 + 0.12 * sin(u * 9 + seed)));
    const cf = (c, u, a, i) => c.set('#6A5E52').lerp(col('#4A4038'), 0.5 + 0.5 * sin(a * 3 + i)).multiplyScalar(0.95);
    g.add(mesh(barkTube([V(0, -0.05, 0), V(0, 0.4, 0), V(0, 1.0, 0)], (u) => 0.16 * (1 - 0.3 * u), cf, 7, 1, 0.16), barkMat(), 0, 0, 0)); roots(g, Rc, 0.14, 4, cf);
    const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1); const r = prof(0.08 + u * 0.82) * 0.78; g.add(mesh(lump(max(0.05, r), 2, [1, 1.7, 1], seed + i, (c, nx, ny) => c.set(cA).lerp(col(cB), 0.5 + 0.5 * ny).multiplyScalar(0.55 + 0.15 * Rc()), 0.12), VCM, (Rc() - 0.5) * 0.06, 0.6 + u * (H - 1.4), (Rc() - 0.5) * 0.06)); }
    const ft = min(1, (FIT[name][1] + 0.1) / (H + 0.25)); g.scale.y = ft; out.fit = { ...(out.fit || {}), [name]: [1, +ft.toFixed(2)] }; const L = (CL.cypress ||= []); const nc = floor(H * 48);
    for (let k = 0; k < nc; k++) { const u = 0.07 + 0.93 * Rc() ** 0.9; const y = 0.35 + u * (H - 0.35); const a = Rc() * PI * 2; const rr = prof(u) * (0.8 + 0.3 * Rc());
      const c = tint('cypress', cB, '#7FA88E', (u - 0.4) * 1.2 + cos(a - 0.8) * 0.3, Rc); L.push({ x: x + cos(a) * rr, y: gy + y * ft, z: z + sin(a) * rr, s: (0.34 + 0.18 * Rc()) * (1 - 0.45 * u), ry: Rc() * PI * 2, rx: (Rc() - 0.5) * 0.4, c, up: true }); }
    finishTree(g, name, x, z, 0.4, H); };
  cypress('CY1', -9.5, -2.0, 7.0, 41, '#3F7A5E', '#5A9A72'); cypress('CY2', 11.5, -5.5, 6.5, 42, '#356E58', '#4E8C6C'); cypress('CY3', -12.0, -12.0, 7.0, 43, '#487F62', '#64A07A');

  bake(root, G);
  // instanced leaf clumps: one draw call per species (plus its shadow pass)
  const q = new THREE.Object3D(); const SW = { olive: 0.05, fig: 0.035, pomegranate: 0.05, almond: 0.045, cypress: 0.02 };
  const cg = clumpGeo(false), cgUp = clumpGeo(false);
  for (const [kind, list] of Object.entries(CL)) { const im = new THREE.InstancedMesh(kind === 'cypress' ? cgUp : cg, leafMat(kind, SW[kind] ?? 0.04), list.length); im.name = `holy65_leaves_${kind}`; im.castShadow = true; im.receiveShadow = true;
    list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.rx, f.ry, 0); q.scale.set(f.s, f.up ? f.s * 1.25 : f.s, f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); });
    im.instanceColor.needsUpdate = true; im.computeBoundingSphere?.(); G.add(im); out.leaves[kind] = im; out.clumps += list.length; }
  { const fg = new THREE.SphereGeometry(1, 8, 6); const im = new THREE.InstancedMesh(fg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0 }), max(1, FRUIT.length)); im.count = FRUIT.length; im.name = 'holy65_fruit'; im.castShadow = false; im.receiveShadow = true;
    FRUIT.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(0, 0, 0); q.scale.set(f.r * f.sc[0], f.r * f.sc[1], f.r * f.sc[2]); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); if (FRUIT.length) im.instanceColor.needsUpdate = true; G.add(im); out.fruit = im; out.fruitCount = FRUIT.length; }
  out.update = setWind;
  return out;
}

/** v2b-flora: low shrubs round the tree feet: lavender and rosemary mounds (upright alpha cards, instanced, 1 draw call each), off every lane and path */
export function buildShrubs(G, ctx, FEET) {
  const { ground, free, laneDist, pathDist } = ctx; const R = rnd(6161); const out = { counts: {} }; // own random stream: the grass, flowers and reeds keep their draft-10 places
  const L = { lavender: [], rosemary: [] }; const q = new THREE.Object3D();
  FEET.forEach(([tx, tz], j) => { for (let k = 0; k < 7; k++) { const a = R() * PI * 2, d = 0.75 + R() * 1.0; const x = tx + cos(a) * d, z = tz + sin(a) * d;
    if (!free(x, z, 0.12) || laneDist(x, z) < 1.3 || (pathDist && pathDist(x, z) < 1.1)) continue; const kind = (j + k) % 3 === 0 ? 'rosemary' : 'lavender';
    const n = 3 + floor(R() * 3); for (let m = 0; m < n; m++) L[kind].push([x + (R() - 0.5) * 0.35, z + (R() - 0.5) * 0.35, 0.28 + R() * 0.16]); } });
  const geo = clumpGeo(true);
  for (const [kind, list] of Object.entries(L)) { const im = new THREE.InstancedMesh(geo, leafMat(kind, 0.03), max(1, list.length)); im.count = list.length; im.name = `holy65_shrub_${kind}`; im.castShadow = false; im.receiveShadow = true;
    list.forEach(([x, z, h], i) => { q.position.set(x, ground(x, z) - 0.02, z); q.rotation.set(0, R() * PI * 2, 0); q.scale.set(h * 1.3, h, h * 1.3); q.updateMatrix(); im.setMatrixAt(i, q.matrix); const v = 0.85 + R() * 0.25; im.setColorAt(i, col('#ffffff').setRGB(v, v, v)); });
    if (list.length) im.instanceColor.needsUpdate = true; G.add(im); out.counts[kind] = list.length; out[kind] = im; }
  return out;
}

// ------------------------------------------------------------------ far trees on the patchwork hills (instanced; one trunk mesh + one crown mesh per variant)
/** kinds: lime (round), birch (slim, pale, two heights), apple (blossom, pink-white), rowan (small round), willow (wide, drooping). spots: [[x, z, scale, kind, variant]] */
export function buildFarTrees(G, ctx, spots) {
  const { ground, R } = ctx; const q = new THREE.Object3D(); const cg = clumpGeo(); const out = { counts: {}, meshes: [] };
  const trunk = (H, r0, c) => { const g = new THREE.CylinderGeometry(r0 * 0.6, r0, H, 6); g.translate(0, H / 2, 0); return paint(g.toNonIndexed(), c); };
  const cards = (list) => mergeGeometries(list.map(([cx, cy, cz, s, ry, sy = 1]) => { const g = cg.clone(); g.scale(s, s * sy, s); g.rotateY(ry); g.translate(cx, cy, cz); return g; }));
  const ring = (n, rad0, y, s, R2, jit = 0.3, sy = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2 + R2() * 0.6; return [cos(a) * rad0 + (R2() - 0.5) * jit, y + (R2() - 0.5) * 0.3, sin(a) * rad0 + (R2() - 0.5) * jit, s * (0.85 + 0.3 * R2()), R2() * 3, sy]; });
  const R2 = rnd(6363);
  const VAR = {
    lime: [{ t: trunk(1.8, 0.14, '#8A8274'), c: [[0, 2.6, 0, 1.9, 0], ...ring(7, 1.1, 2.4, 1.5, R2), ...ring(6, 0.8, 3.3, 1.4, R2), [0, 3.9, 0, 1.3, 1]], leaf: 'lime' }],
    birch: [{ t: trunk(3.6, 0.09, '#EDEAE4'), c: [[0, 3.8, 0, 1.1, 0], ...ring(5, 0.5, 3.2, 1.0, R2, 0.2), ...ring(5, 0.45, 4.4, 0.9, R2, 0.2), [0, 5.2, 0, 0.8, 2]], leaf: 'birch' },
      { t: trunk(2.6, 0.08, '#E6E2DA'), c: [[0, 3.0, 0, 1.0, 0], ...ring(5, 0.45, 2.6, 0.9, R2, 0.2), ...ring(4, 0.35, 3.5, 0.8, R2, 0.2)], leaf: 'birch' }],
    apple: [{ t: trunk(1.5, 0.11, '#716A66'), c: [[0, 2.1, 0, 1.3, 0], ...ring(7, 0.9, 2.0, 1.2, R2), ...ring(5, 0.6, 2.8, 1.1, R2)], leaf: 'blossom' },
      { t: trunk(1.2, 0.1, '#716A66'), c: [[0, 1.8, 0, 1.2, 0], ...ring(6, 0.8, 1.7, 1.1, R2), ...ring(4, 0.5, 2.4, 1.0, R2)], leaf: 'blossom' }],
    rowan: [{ t: trunk(2.0, 0.09, '#8C8678'), c: [[0, 2.8, 0, 1.2, 0], ...ring(6, 0.7, 2.6, 1.05, R2), ...ring(4, 0.45, 3.4, 0.9, R2)], leaf: 'rowan' }],
    willow: [{ t: trunk(1.6, 0.18, '#8E887A'), c: [[0, 3.0, 0, 1.6, 0, 1.3], ...ring(8, 1.5, 2.3, 1.3, R2, 0.4, 1.6), ...ring(7, 1.1, 3.1, 1.3, R2, 0.4, 1.5), ...ring(5, 0.5, 3.9, 1.1, R2)], leaf: 'willow' }],
  };
  const groups = {}; for (const sp of spots) { const k = sp[3] + ':' + (sp[4] || 0); (groups[k] ||= []).push(sp); }
  for (const [key, list] of Object.entries(groups)) { const [kind, vi] = key.split(':'); const v = VAR[kind][+vi]; const tg = v.t; const crown = cards(v.c);
    tg.deleteAttribute('uv'); tg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count * 2), 2));
    const ti = new THREE.InstancedMesh(tg, VCM, list.length), ci = new THREE.InstancedMesh(crown, leafMat(v.leaf, SWAY[v.leaf] ?? 0.03), list.length); ti.name = `holy65_far_${kind}${vi}_trunk`; ci.name = `holy65_far_${kind}${vi}`;
    for (const m of [ti, ci]) { m.castShadow = false; m.receiveShadow = true; }
    list.forEach(([x, z, s], i) => { q.position.set(x, ground(x, z) - 0.1, z); q.rotation.set(0, R() * 6, 0); const sy = s * (0.85 + 0.35 * R()); q.scale.set(s, sy, s * (0.9 + 0.2 * R())); q.updateMatrix(); ti.setMatrixAt(i, q.matrix); ci.setMatrixAt(i, q.matrix);
      const t = R(); ci.setColorAt(i, col('#ffffff').lerp(col(['#D8EEB8', '#C8E4A0', '#E8F4C8'][floor(t * 3)]), 0.5).multiplyScalar(0.85 + 0.2 * R())); ti.setColorAt(i, col('#ffffff')); });
    ci.instanceColor.needsUpdate = true; ti.instanceColor.needsUpdate = true; G.add(ti); G.add(ci); out.counts[key] = list.length; out.meshes.push(ti, ci); }
  return out;
}
