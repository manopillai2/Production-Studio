// Episode 70: fork of Fable69Flora.js (never edited there): same plants, this film's tree places (the oak at (-4.5, 1.5) closes the south-west).
// Episode 63 "Baa Baa Black Sheep" (Six Little Hats): the plants of PLAN.md 2.5 set map: buttercup / daisy / clover / cornflower / lilac flowers and a few far poppies (instanced), short mown-lawn grass tufts
// (instanced, 1 draw call, wind-swayed), the big oak "the tree" (grown bark skeleton with alpha-cut leaf cards, crown base 2.8 m so no leaf hangs below 2.9 m), the hawthorn hedge in blossom, six named background trees
// and the far patchwork-hill trees (birch, apple in blossom, rowan, willow, lime: never one repeated cone). Copy patterns of Farm62Flora.js / Manger61Flora.js (never edited). Opt-in (setting.auld70).
// Everything that moves is a pure function of song time: leaves and grass follow windAt(t); the dream-flower glow follows dreamGlowAt(t). Draw calls: trees bake into 2-3 meshes, leaves 1 per species, grass 1, flowers 1 + 6.
import { THREE, mergeGeometries, V, col, clamp, smooth, rad, rnd, group, mesh, paint, tubeGeo, bake, VCM, leafCardTex, barkTex, lump } from './Sheep63Tex.js';
import { windAt, dreamGlowAt } from './Auld70Sky.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt } = Math;
const WIND = { value: 0 }; const WINDK = { value: 0.3 }; // shared song-time uniforms of every leaf and grass material

// ------------------------------------------------------------------ flowers (heads are painted white-ish; the instance colour carries the species colour)
function headGeo(kind) {
  const parts = []; const add = (g, c, x = 0, y = 0, z = 0, sc = null) => { if (sc) g.scale(...sc); g.translate(x, y, z); parts.push(paint(g.index ? g.toNonIndexed() : g, c)); };
  /** one petal lying along +z: rows of widths `wd`, raised by `up`, hanging by `droop`, sides folded by `cup`; `notch` cuts the tip */
  const pet = (L, w, up, droop, wd, cup = 0.12, notch = 0, r0 = 0.006) => { const p = [], N = wd.length - 1; const at = (i, s) => { const u = i / N; return [s * w * wd[i] * 0.5, up * L * u - droop * L * u * u * u + abs(s) * w * cup * wd[i], r0 + L * u * (i === N && s === 0 ? 1 - notch : 1)]; }; for (let i = 0; i < N; i++) for (const s of [-1, 0]) { const a = at(i, s), b = at(i, s + 1), c = at(i + 1, s), d = at(i + 1, s + 1); p.push(...a, ...c, ...b, ...b, ...c, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
  /** a ring of n petals; the colour runs from c0 at the heart to c1 at the tip */
  const ring = (n, L, w, up, droop, wd, off, c0, c1, cup, notch) => { for (let k = 0; k < n; k++) { const j = ((k * 7) % 5 - 2) / 2; const g = pet(L * (1 + 0.06 * j), w, up + 0.05 * j, droop, wd, cup, notch); const P = g.attributes.position; const z = []; for (let i = 0; i < P.count; i++) z.push(clamp(P.getZ(i) / L)); g.rotateY((off + k + 0.07 * j) / n * PI * 2); add(g, c1); const C = parts.at(-1).attributes.color, a = col(c0), b = col(c1), m = col('#fff'); for (let i = 0; i < z.length; i++) { m.copy(a).lerp(b, smooth(z[i] * 1.5)); C.setXYZ(i, m.r, m.g, m.b); } } };
  const cupG = (r, h, y) => add(new THREE.ConeGeometry(r, h, 7, 1, true).rotateX(PI), '#5E9A4A', 0, y, 0);
  if (kind === 'buttercup') { ring(5, 0.031, 0.034, 0.62, 0.12, [0.3, 0.85, 1, 0.8, 0.35], 0, '#D8C890', '#ffffff', 0.2); for (let k = 0; k < 9; k++) add(new THREE.SphereGeometry(0.0028, 5, 4), '#E6C23C', 0.0085 * cos(k * 0.7), 0.012, 0.0085 * sin(k * 0.7)); add(new THREE.SphereGeometry(0.0065, 6, 5), '#B9C95A', 0, 0.009, 0); cupG(0.010, 0.012, -0.003); }
  else if (kind === 'daisy') { // a real daisy: two rings of long, separate, slightly cupped petals with a rounded notch, a raised yellow button and a green cup underneath
    const petal = (L, w, up, droop) => { const p = []; const N = 4, rows = [0, 0.35, 0.72, 0.94, 1], wd = [0.34, 0.85, 1, 0.72, 0.28]; const at = (i, s) => { const u = rows[i]; return [s * w * wd[i] * 0.5, up * L * u - droop * L * u * u * u + Math.abs(s) * w * 0.12 * wd[i], 0.009 + L * u]; }; for (let i = 0; i < N; i++) for (const s of [-1, 0]) { const a = at(i, s), b = at(i, s + 1), c = at(i + 1, s), d = at(i + 1, s + 1); p.push(...a, ...c, ...b, ...b, ...c, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
    for (const [n, L, w, up, dr, o, c] of [[12, 0.037, 0.0145, 0.16, 0.16, 0, '#ffffff'], [9, 0.030, 0.0135, 0.42, 0.16, 0.26, '#F3F4FA']]) for (let k = 0; k < n; k++) { const g = petal(L, w, up + 0.05 * ((k * 7) % 3 - 1), dr); g.rotateY(o + (k + 0.12 * ((k * 5) % 3 - 1)) / n * PI * 2); add(g, c); }
    add(new THREE.SphereGeometry(0.0125, 9, 6), '#F5B921', 0, 0.007, 0, [1, 0.62, 1]); add(new THREE.SphereGeometry(0.0075, 7, 5), '#FFD85A', 0, 0.012, 0, [1, 0.55, 1]); add(new THREE.ConeGeometry(0.012, 0.012, 7, 1, true).rotateX(PI), '#5E9A4A', 0, -0.005, 0); }
  else if (kind === 'clover') { add(new THREE.SphereGeometry(0.03, 7, 5), '#ffffff', 0, 0.01, 0, [1, 0.85, 1]); add(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 3, 1), '#5E9A4A', 0, -0.012, 0); }
  else if (kind === 'cornflower') { ring(9, 0.032, 0.021, 0.42, 0.1, [0.22, 0.3, 0.6, 1, 0.75], 0, '#B8B4E0', '#ffffff', 0.25, 0.28); ring(7, 0.021, 0.014, 0.9, 0.05, [0.3, 0.45, 0.9, 0.6], 0.5, '#8C80C0', '#D8D4F4', 0.2, 0.25); for (let k = 0; k < 7; k++) add(new THREE.ConeGeometry(0.0018, 0.014, 4, 1), '#5A3F96', 0.005 * cos(k * 0.9), 0.016, 0.005 * sin(k * 0.9)); add(new THREE.SphereGeometry(0.0095, 8, 6), '#6E9A58', 0, -0.006, 0, [1, 1.35, 1]); }
  else if (kind === 'lilac') { ring(8, 0.034, 0.024, 0.24, 0.14, [0.3, 0.72, 1, 0.92, 0.5], 0, '#A890C0', '#ffffff', 0.13, 0.12); ring(5, 0.022, 0.017, 0.5, 0.1, [0.3, 0.8, 1, 0.5], 0.3, '#A890C0', '#F4EEFF', 0.15, 0.1); add(new THREE.SphereGeometry(0.0085, 8, 6), '#F0B62C', 0, 0.008, 0, [1, 0.7, 1]); for (let k = 0; k < 8; k++) add(new THREE.SphereGeometry(0.0022, 5, 4), '#FFDD6A', 0.0065 * cos(k * 0.785), 0.0125, 0.0065 * sin(k * 0.785)); cupG(0.010, 0.012, -0.004); }
  else if (kind === 'poppy') { ring(4, 0.042, 0.056, 0.6, 0.16, [0.25, 0.8, 1, 0.95, 0.6], 0, '#50323C', '#ffffff', 0.16, 0.06); ring(3, 0.034, 0.044, 0.85, 0.12, [0.25, 0.8, 1, 0.7], 0.4, '#50323C', '#F4E4E4', 0.16, 0.05); add(new THREE.SphereGeometry(0.0085, 8, 6), '#8FA05A', 0, 0.013, 0, [1, 1.1, 1]); for (let k = 0; k < 12; k++) add(new THREE.SphereGeometry(0.0024, 5, 4), '#2E2632', 0.0125 * cos(k * 0.524), 0.015 + 0.002 * (k % 2), 0.0125 * sin(k * 0.524)); cupG(0.009, 0.010, -0.004); }
  return mergeGeometries(parts);
}
/** how far each species turns its face to the lens side (rad) */
const FACE = { buttercup: 0.45, cornflower: 0.55, lilac: 0.72, poppy: 0.5 };
const HEAD_H = { buttercup: 0.02, daisy: 0.01, clover: 0.01, cornflower: 0.02, lilac: 0.01, poppy: 0.03 };
const PALETTE = {
  buttercup: ['#F6D84A', '#F2D040', '#F8E070', '#F6D84A'], // PLAN-C colour script accent; kept in the south-west meadow, far from the hat scene
  daisy: ['#F8F6F0', '#FFFFFF', '#F8F6F0', '#F4F2FA'],
  clover: ['#F6F4F8', '#EE8FB8', '#F6F4F8', '#C9B8F0', '#FFFFFF'], // clover pink #EE8FB8
  cornflower: ['#4F7FE0', '#5A88E6', '#4573D6', '#6A92E8'], // cornflower #4F7FE0 (the middle band, far from the blue hats)
  lilac: ['#B48AE0', '#C09AE8', '#A87CD8', '#C8A6EE'],
  poppy: ['#D8484A', '#E0584E'], // a few, all far
};
/** Flora collector: add flowers anywhere, `finish(G)` builds the instanced meshes. ctx: { ground, free, laneDist, R, cap } (cap(x, z) = tallest allowed stem there) */
export function createFlora(ctx) {
  const { ground, free, laneDist, R } = ctx; const cap = ctx.cap || ((x, z) => (laneDist(x, z) < 0.9 ? 0.22 : 0.45));
  const lists = { buttercup: [], daisy: [], clover: [], cornflower: [], lilac: [], poppy: [] }; const stems = []; let count = 0;
  function addFlower(kind, x, z, h, hex, y = null) {
    const base = y ?? ground(x, z); const hh = max(0.05, h - HEAD_H[kind]); const lean = (R() - 0.5) * 0.3;
    const ry = R() * 6.28; stems.push({ x, y: base, z, h: hh, lean, ry }); lists[kind].push({ x: x - sin(lean) * cos(ry) * hh, y: base + hh * cos(lean), z: z + sin(lean) * sin(ry) * hh, c: col(hex), s: 0.85 + R() * 0.45, tilt: (R() - 0.5) * 0.7, ry: R() * 6.28 }); count++;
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
    // a slender stem with a soft bend and three narrow leaves (user, 22 Dec 2026: all the flowers as natural as the daisies)
    const sg = new THREE.CylinderGeometry(0.0026, 0.0040, 1, 5, 4).toNonIndexed(); sg.translate(0, 0.5, 0); { const P = sg.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) + 0.012 * sin(PI * P.getY(i))); }
    const leaf = (y, a, L) => { const p = []; const q = [[0, 0.001, y], [0.35, 0.0065, y + 0.13], [0.7, 0.0055, y + 0.2], [1, 0.0004, y + 0.19]]; for (let i = 0; i < 3; i++) { const [u, w, h] = q[i], [u2, w2, h2] = q[i + 1]; const A = [-w, h, u * L], B = [w, h, u * L], C = [-w2, h2, u2 * L], D = [w2, h2, u2 * L]; p.push(...A, ...B, ...C, ...B, ...D, ...C); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.rotateY(a); return g; };
    sg.deleteAttribute('uv'); const stemGeo = mergeGeometries([sg, leaf(0.05, 0.4, 0.05), leaf(0.16, 2.6, 0.045), leaf(0.36, 4.5, 0.032)]); stemGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(stemGeo.attributes.position.count * 2), 2));
    const sm = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide }), max(1, stems.length)); sm.count = stems.length; sm.castShadow = false; sm.receiveShadow = true; sm.name = 'auld70_stems';
    const greens = ['#5E9A4A', '#6FAF52', '#55904A'].map(col);
    stems.forEach((s, i) => { q.position.set(s.x, s.y, s.z); q.rotation.set(0, s.ry, s.lean); q.scale.set(1, s.h, 1); q.updateMatrix(); sm.setMatrixAt(i, q.matrix); sm.setColorAt(i, greens[i % 3]); }); if (stems.length) sm.instanceColor.needsUpdate = true; G.add(sm); out.stems = sm;
    for (const [kind, list] of Object.entries(lists)) {
      if (!list.length) continue;
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, emissive: '#C8D2FF', emissiveIntensity: 0 }); out.materials.push(m);
      const im = new THREE.InstancedMesh(headGeo(kind), m, list.length); im.count = list.length; im.castShadow = false; im.receiveShadow = true; im.name = `auld70_${kind}`;
      list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); if (kind === 'daisy') { q.rotation.set(0.62 + f.tilt * 0.6, f.ry, 0, 'YXZ'); q.rotation.y = (f.ry - 3.14) * 0.32; } else q.rotation.set((FACE[kind] ?? 0.4) + f.tilt * 0.6, (f.ry - 3.14) * 0.4, 0, 'YXZ'); q.scale.setScalar(f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); im.instanceColor.needsUpdate = true; G.add(im); out.heads[kind] = im;
    }
    out.count = count; out.update = (t) => { const k = dreamGlowAt(t); for (const m of out.materials) m.emissiveIntensity = k; }; // the dream flowers glow faintly 160.78-164.94 (PLAN-C step 12)
    return out;
  }
  return { addFlower, scatter, drift, finish, PALETTE, get count() { return count; } };
}

// ------------------------------------------------------------------ grass: crossed blades, mint-meadow greens, instanced (1 draw call), swayed by the wind in the vertex shader
/** n tufts inside the boxes `areas` = [[x0, z0, x1, z1, weight], ...]; keeps off every obstacle and path (ctx.free). scaleAt(x, z) -> [min, max] tuft scale: the play lawn is mown short (blades 0.08-0.17 m), the outer meadow taller. */
export function buildGrass(G, ctx, n = 12000, areas = [[-12, -12, 12, 8, 1]], scaleAt = () => [0.7, 1.15], extra = []) {
  const { ground, free, R } = ctx;
  // real blades: thin, pointed, bent over, darker at the root and lighter at the tip; normals point up so a tuft takes the light like the lawn
  const pos = [], cl = [], nor = []; const c0 = col('#5F8F55'), c1 = col('#E9F2C4'), cm = col('#fff'); const NB = 9;
  for (let k = 0; k < NB; k++) { const a = k * 2.4 + 0.3, L = 0.085 + 0.075 * ((k * 5) % NB) / NB, w = 0.0036 + 0.0012 * (k % 3), bend = 0.25 + 0.55 * ((k * 4) % NB) / NB, r = 0.008 + 0.022 * (k / NB); const ca = cos(a), sa = sin(a), S = 3;
    const pt = (u, s) => { const out = r + bend * L * u * u, h = L * u * (1 - 0.22 * bend * u), ww = w * s * (1 - u * u * 0.95); return [ca * out - sa * ww, h, sa * out + ca * ww]; };
    const put = (u, s) => { pos.push(...pt(u, s)); cm.copy(c0).lerp(c1, u * 0.85); cl.push(cm.r, cm.g, cm.b); nor.push(ca * 0.25, 0.94, sa * 0.25 + 0.1); };
    for (let i = 0; i < S; i++) { const u = i / S, v = (i + 1) / S; put(u, -1); put(u, 1); put(v, -1); if (i < S - 1) { put(u, 1); put(v, 1); put(v, -1); } } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  const list = []; let tries = 0; const W = areas.reduce((s, a) => s + a[4] * (a[2] - a[0]) * (a[3] - a[1]), 0);
  while (list.length < n && tries++ < n * 8) { let r = R() * W, a = areas[0]; for (const b of areas) { r -= b[4] * (b[2] - b[0]) * (b[3] - b[1]); if (r <= 0) { a = b; break; } } const x = a[0] + R() * (a[2] - a[0]), z = a[1] + R() * (a[3] - a[1]); if (free(x, z, 0.04)) list.push([x, z]); } for (const e of extra) list.push(e);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide, vertexColors: true });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = WIND; sh.uniforms.uWindK = WINDK;
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/normal\s*\*=\s*faceDirection;/g, '').replace(/normal\s*=\s*normal\s*\*\s*faceDirection;/g, ''));
    sh.vertexShader = 'uniform float uTime; uniform float uWindK;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
    { vec3 ip = vec3(instanceMatrix[3]); float ph = ip.x * 1.3 + ip.z * 0.9; float k = 0.5 + 1.7 * uWindK;
      float w = sin(uTime * 1.9 + ph) * 0.6 + sin(uTime * 3.1 + ph * 1.7) * 0.4; transformed.x += w * 0.03 * k * position.y * 5.0; transformed.z += w * 0.018 * k * position.y * 5.0; }
#endif`); };
  mat.customProgramCacheKey = () => 'auld70grass';
  const im = new THREE.InstancedMesh(geo, mat, list.length); im.castShadow = false; im.receiveShadow = true; im.name = 'auld70_grass'; im.frustumCulled = false;
  const q = new THREE.Object3D(); const cs = ['#86D06A', '#8FD27C', '#7CC463', '#A2DC7C', '#74BA5C', '#B4DA78'].map(col); // fresh mint meadow #7CC46A (PLAN-C colour script)
  list.forEach(([x, z, fix], i) => { const [s0, s1] = fix ? [fix * 0.8, fix * 1.2] : scaleAt(x, z); q.position.set(x, ground(x, z) - 0.01, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(s0 + R() * (s1 - s0)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, cs[floor(R() * cs.length)]); }); im.instanceColor.needsUpdate = true; G.add(im);
  return { mesh: im, count: list.length, blades: NB, update(t) { WIND.value = t; WINDK.value = windAt(t); } };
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
  m.customProgramCacheKey = () => 'sheep63leaf'; LEAF_M.set(kind, m); return m;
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
const BARK = { oak: ['#807A70', '#58524A'], lime: ['#8A8274', '#665E52'], birch: ['#EDEAE4', '#B8B4AC'], blossom: ['#716A66', '#4E4846'], rowan: ['#8C8678', '#625C52'], willow: ['#8E887A', '#645E52'] }; // cool grey-olive barks (no orange browns)
const SWAY = { oak: 0.035, lime: 0.045, birch: 0.05, blossom: 0.04, rowan: 0.045, willow: 0.06, hawthorn: 0.03 };

/** the hero oak (shot 37 close-up): ridged bark with real furrows, a buttressed root flare that grows out of the trunk, smooth rounded roots, forked limbs, a rope-swing limb and a lantern limb */
function heroTrunk(g, R, s, cf, out) {
  const H = s.H, r0 = s.r0, sd = s.seed; const NR = 7; const ph = 0.4; const N = 26;
  const pts = []; for (let i = 0; i <= N; i++) { const y = H * Math.pow(i / N, 1.5) - 0.12 * (1 - i / N); const u = max(0, y) / H; pts.push(V(0.06 * sin(u * 5 + sd), y, 0.06 * cos(u * 4 + sd))); }
  const wA = (th) => PI / 2 - th; // tube angle of a world angle (the tube frame of a vertical trunk: x = sin a, z = cos a)
  const angD = (a, b) => { let d = (a - b) % (PI * 2); if (d < 0) d += PI * 2; return d > PI ? PI * 2 - d : d; };
  const radF = (u, a) => { const y = u * H; let lobe = 0; for (let k = 0; k < NR; k++) { const d = angD(a, wA(k / NR * PI * 2 + ph)); lobe = max(lobe, Math.pow(max(0, cos(d * NR * 0.5)), 1.6)); }
    const flare = 1 + (0.18 + 0.85 * lobe) * Math.exp(-y / 0.42); const ridge = 1 + 0.045 * (Math.abs(sin(a * 5.5 + 1.6 * sin(u * 5 + sd) + sd)) * 2 - 1) + 0.025 * sin(a * 13 + u * 21 + sd);
    return r0 * (1 - 0.4 * u + 0.06 * sin(u * 6)) * flare * ridge; };
  const cfH = (c, u, a, i) => { cf(c, u, a, i); const moss = max(0, sin(a * 2 + 0.7) * 0.5 + 0.5 - 0.55) * (1 - smooth(u / 0.38)); if (moss > 0) c.lerp(col('#6C8A56'), min(0.7, moss * 1.8)); c.multiplyScalar(1.25 + 0.3 * smooth(Math.abs(sin(a * 5.5 + 1.6 * sin(u * 5 + sd) + sd)))); };
  g.add(mesh(barkTube(pts, radF, cfH, 40, H, r0 * 1.4), barkMat(), 0, 0, 0));
  // buttress roots: smooth curves that leave the trunk at 0.6 m, bend to the ground and sink in (reach 1.0-1.45 m, flush with the ground beyond 1.1 m so no foot meets them)
  for (let k = 0; k < NR; k++) { const th = k / NR * PI * 2 + ph + (R() - 0.5) * 0.2; const Lr = 1.0 + R() * 0.45; const rp = []; const M = 11;
    for (let i = 0; i <= M; i++) { const u = i / M; const dist = r0 * 0.7 + Lr * u; rp.push(V(cos(th) * dist, 0.62 * Math.pow(1 - u, 2.4) + 0.015 - 0.07 * u, sin(th) * dist)); }
    g.add(mesh(barkTube(rp, (u) => 0.27 * Math.pow(1 - u, 1.5) * (1 + 0.1 * sin(u * 20 + k)) + 0.02, cfH, 8, Lr, 0.2), barkMat(), 0, 0, 0)); }
  // limbs: smooth CatmullRom tubes that fork once; the swing limb (east) and the lantern limb (south) are fixed, the rest fan round the crown
  const top = V(pts[N].x, H, pts[N].z); const tips = []; const lim = (ctrl, r1, r2, seg = 8) => { const cv = new THREE.CatmullRomCurve3(ctrl); const P = cv.getPoints(9); const len = cv.getLength(); g.add(mesh(barkTube(P, (u) => r1 + (r2 - r1) * u, cfH, seg, len, r1), barkMat(), 0, 0, 0)); return cv; };
  const fork = (cv, u0, tgt, r1, up2 = 0.4) => { const a = cv.getPoint(u0); const m = a.clone().lerp(tgt, 0.5); m.y += up2 * 0.4; lim([a, m, tgt], r1, r1 * 0.3, 6); tips.push(tgt); };
  const swing = lim([V(0.1, H - 0.3, 0), V(0.9, H + 0.35, -0.5), V(1.9, H + 0.5, -1.0), V(2.8, H + 0.38, -1.5)], 0.26, 0.085); out.swingAnchor = swing.getPoint(0.86); tips.push(V(2.8, H + 0.5, -1.5)); fork(swing, 0.45, V(1.4, H + 1.5, -2.3), 0.15); fork(swing, 0.6, V(2.5, H + 1.6, 0.2), 0.13);
  const lan = lim([V(-0.1, H - 0.3, 0.2), V(0.5, H + 0.15, 0.8), V(1.1, H + 0.3, 1.3), V(1.6, H + 0.4, 1.5)], 0.22, 0.07); out.lanternAnchor = lan.getPoint(0.8); tips.push(V(1.7, H + 0.55, 1.6)); fork(lan, 0.45, V(0.2, H + 1.7, 2.0), 0.13); fork(lan, 0.55, V(2.0, H + 1.5, 0.3), 0.12);
  const nl = s.limbs ?? 7; for (let k = 0; k < nl; k++) { const a = (k + 0.5) / nl * PI * 2 + R() * 0.5 + 1.1; const d = 0.55 + 0.35 * R(); const tgt = V(cos(a) * s.rx * d * 0.8, H + 0.8 + 3.2 * R(), sin(a) * s.rx * d * 0.8);
    const mid = top.clone().lerp(tgt, 0.45); mid.y += 0.3 + 0.3 * R(); const cv = lim([top.clone().add(V(0, -0.2, 0)), mid, tgt], 0.24 - 0.04 * R(), 0.06); tips.push(tgt);
    const t2 = tgt.clone().add(V((R() - 0.5) * 1.6, 0.5 + 0.6 * R(), (R() - 0.5) * 1.6)); fork(cv, 0.55, t2, 0.11); }
  out.heroTips = tips.map((p) => V(p.x, p.y, p.z));
}

/** the big oak "the tree" and the named background trees (trunks are registered with ob() for the clipping gate). Returns { names, update, leaves, clumps, crowns }.
 *  PLAN.md 2.5: OAK trunk (0, 0, -8.0) dia 1.0, root flares r 1.1, crown r 3.6 (x -3.6..3.6, z -11.6..-4.4), crown base 2.8, top 8.5; lowest leaf 2.9 m over every mark. */
export function buildTrees(G, ctx) {
  const { ground, ob } = ctx; const root = new THREE.Group(); const out = { names: [], leaves: {}, clumps: 0, crowns: {}, heroTips: [] }; const CL = {};
  const roots = (parent, R, r0, n, cf) => { for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + R() * 0.6; const L = r0 * (1.6 + R() * 1.0); const pts = [];
    for (let i = 0; i <= 4; i++) { const u = i / 4; pts.push(V(cos(a) * (r0 * 0.5 + L * u), 0.22 * r0 * 3 * (1 - u) ** 1.5 - 0.05 * u, sin(a) * (r0 * 0.5 + L * u))); }
    parent.add(mesh(barkTube(pts, (u) => r0 * 0.55 * (1 - 0.85 * u), cf, 5, L, r0 * 0.5), barkMat(), 0, 0, 0)); } };
  /** spec: kind, seed, H (trunk height above ground), r0, lean [dx, dz], y0 / y1 (crown, world y), rx / rz (crown reach), n (clumps), size, base / hi tints, limbs, bark, roots, droop (willow: clumps hang lower) */
  const tree = (name, x, z, s) => {
    const gy = ground(x, z); const g = group(root, x, gy, z); out.names.push(name); const R = rnd(s.seed); const kind = s.kind; const bk = BARK[s.bark || kind];
    const cf = (c, u, a, i) => c.set(bk[0]).lerp(col(bk[1]), 0.5 + 0.5 * sin(a * 3 + i * 0.9)).multiplyScalar(0.92 + 0.16 * u);
    const lean = s.lean || [0, 0]; const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(lean[0] * u * u + 0.06 * sin(u * 5 + s.seed), s.H * u, lean[1] * u * u + 0.06 * cos(u * 4 + s.seed))); }
    if (s.hero) heroTrunk(g, R, s, cf, out); else {
    g.add(mesh(barkTube(pts, (u, a) => s.r0 * (1 - 0.42 * u) * (1 + 0.06 * sin(a * 3 + u * 7 + s.seed)) * (u < 0.12 ? 1 + (0.12 - u) * 2.5 : 1), cf, s.big ? 14 : 10, s.H, s.r0), barkMat(), 0, 0, 0));
    roots(g, R, s.r0, s.roots ?? 5, cf);
    }
    const top = pts[8]; const yc = (s.y0 + s.y1) / 2 - gy, ry = (s.y1 - s.y0) / 2; const cx = top.x * 0.6, cz = top.z * 0.6; const rx = s.rx - s.size * 0.4, rz = (s.rz || s.rx) - s.size * 0.4; const ryy = ry - s.size * 0.35;
    // limbs: tapering tubes from the trunk top to points inside the lower crown, each with a side branch; leaf clumps also sit on every limb tip
    const tips = []; const nl = s.limbs ?? 5;
    if (s.hero) { for (const p of out.heroTips) tips.push(p); } else {
    for (let k = 0; k < nl; k++) { const a = k / nl * PI * 2 + R(); const d = 0.55 + 0.35 * R(); const tgt = V(cx + cos(a) * rx * d, yc + ryy * (0.1 + 0.5 * R()) - ryy * 0.2, cz + sin(a) * rz * d); const mid = top.clone().lerp(tgt, 0.5); mid.y += 0.25 + 0.2 * R();
      const lp = [top.clone(), top.clone().lerp(mid, 0.5), mid, mid.clone().lerp(tgt, 0.5), tgt]; const rr = s.r0 * (0.5 - 0.1 * R());
      g.add(mesh(barkTube(lp, (u) => rr * (1 - 0.8 * u), cf, 6, tgt.distanceTo(top), rr), barkMat(), 0, 0, 0)); tips.push(tgt);
      const sb = V(tgt.x + (R() - 0.5) * 1.0, tgt.y + 0.4 + 0.5 * R(), tgt.z + (R() - 0.5) * 1.0); g.add(mesh(barkTube([mid.clone(), mid.clone().lerp(sb, 0.5).add(V(0, 0.15, 0)), sb], (u) => rr * 0.5 * (1 - 0.8 * u), cf, 5, mid.distanceTo(sb), rr * 0.5), barkMat(), 0, 0, 0)); tips.push(sb); }
    }
    // clumps: random in the crown ellipsoid (denser toward the surface: r^0.55), flattened below, tinted lighter at the sunlit top and darker inside. The lowest card edge stays at or above y0.
    const L = (CL[kind] ||= []); const lo = s.y0 - gy; const floorY = lo + s.size * 0.8; const sy = s.droop ? 1.0 : 1;
    for (let i = 0; i < s.n; i++) { let ux, uy, uz, l2; do { ux = R() * 2 - 1; uy = R() * 2 - 1; uz = R() * 2 - 1; l2 = ux * ux + uy * uy + uz * uz; } while (l2 > 1 || l2 < 0.0004); const rr = Math.pow(sqrt(l2), 0.55) / sqrt(l2); ux *= rr; uy *= rr; uz *= rr; if (uy < 0) uy *= 0.75;
      const px = cx + ux * rx, py = max(floorY, yc + uy * ryy), pz = cz + uz * rz; const ny = clamp(uy * 0.6 + 0.5); const v = clamp((0.66 + 0.4 * ny + (R() - 0.5) * 0.14 - 0.1 * (1 - hypot(ux, uy, uz))) * (s.hero ? 0.9 + 0.1 * sin(uy * 11 + 1.3) : 1), 0.55, 1.12);
      const c = col('#ffffff').setRGB(v, v, v); if (s.base) c.lerp(col(s.base), 0.16 + R() * 0.12); if (s.hi && R() < 0.3) c.lerp(col(s.hi), 0.22);
      L.push({ x: x + px, y: gy + py, z: z + pz, s: s.size * (0.75 + 0.5 * R()) * sy, ry: R() * PI * 2, rx: (R() - 0.5) * 0.5, c }); }
    for (const p of tips) for (let k = 0; k < (s.hero ? 5 : 3); k++) { const v = 0.8 + R() * 0.25; L.push({ x: x + p.x + (R() - 0.5) * 0.5, y: gy + max(p.y, floorY) + (R() - 0.3) * 0.4, z: z + p.z + (R() - 0.5) * 0.5, s: s.size * (0.7 + 0.4 * R()), ry: R() * 6.28, rx: (R() - 0.5) * 0.5, c: col('#ffffff').setRGB(v, v, v) }); }
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(name, x, z, s.r0 * (s.obR ?? 1) + 0.08, s.H + 0.5);
    out.crowns[name] = { x, z, y0: s.y0, y1: s.y1, rx: s.rx, rz: s.rz || s.rx };
  };
  // OAK: PLAN.md 2.5. trunk dia 1.0 (r0 0.5; the flare at the foot reaches about 0.65), crown base 2.8, top 8.5, reach 3.6 round
  tree('OAK', -6.4, 2.6, { kind: 'oak', seed: 631, H: 2.95, r0: 0.45, y0: 2.8, y1: 8.0, rx: 3.3, rz: 3.3, n: 900, size: 1.0, base: '#9CC48C', hi: '#C8E0B0', limbs: 7, big: true, roots: 7, obR: 1.0, hero: true });
  tree('AP1', 13.4, -8.6, { kind: 'blossom', seed: 632, H: 1.9, r0: 0.14, lean: [0.1, 0.1], y0: 2.5 + ground(13.4, -8.6), y1: 4.9 + ground(13.4, -8.6), rx: 1.7, n: 140, size: 0.62, base: '#FFFFFF', hi: '#FFE4EE', limbs: 5 });
  tree('RW1', -10.6, -4.4, { kind: 'rowan', seed: 633, H: 2.3, r0: 0.12, lean: [-0.15, 0.1], y0: 2.6, y1: 5.0, rx: 1.5, n: 130, size: 0.6, base: '#BFE0A0', hi: '#E0F0C0', limbs: 5 });
  tree('BI1', 4.6, -11.0, { kind: 'birch', seed: 634, H: 3.3, r0: 0.1, lean: [0.2, 0.1], y0: 2.6, y1: 6.0, rx: 1.2, n: 120, size: 0.55, base: '#E4F4C0', hi: '#F4FADC', limbs: 4 });
  tree('AP2', -1.2, -10.4, { kind: 'blossom', seed: 638, H: 1.7, r0: 0.13, lean: [0.1, 0.0], y0: 2.2, y1: 4.5, rx: 1.6, n: 130, size: 0.6, base: '#FFFFFF', hi: '#FFE4EE', limbs: 5 });
  tree('WL1', 18.6, -3.4, { kind: 'willow', seed: 635, H: 2.0, r0: 0.2, lean: [-0.15, 0.1], y0: 2.2, y1: 5.8, rx: 2.4, n: 190, size: 0.85, base: '#D0E8B0', hi: '#EAF6CC', limbs: 6 });
  tree('BI2', 15.6, 4.6, { kind: 'birch', seed: 637, H: 3.2, r0: 0.09, lean: [-0.2, 0.0], y0: 2.5, y1: 5.7, rx: 1.1, n: 110, size: 0.52, base: '#D8EEB0', hi: '#F0F8D0', limbs: 4 });
  bake(root, G);
  const q = new THREE.Object3D(); const cg = clumpGeo();
  for (const [kind, list] of Object.entries(CL)) { const im = new THREE.InstancedMesh(cg, leafMat(kind, SWAY[kind] ?? 0.04), list.length); im.name = `auld70_leaves_${kind}`; im.castShadow = true; im.receiveShadow = true;
    list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.rx, f.ry, 0); q.scale.set(f.s, f.s, f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); });
    im.instanceColor.needsUpdate = true; im.computeBoundingSphere?.(); G.add(im); out.leaves[kind] = im; out.clumps += list.length; }
  out.update = (t) => { WIND.value = t; WINDK.value = windAt(t); };
  return out;
}

// ------------------------------------------------------------------ the hawthorn hedge in blossom (HB): green core lumps plus instanced blossom-leaf clumps
/** box = { x, z, w, d, h } centre and size (PLAN.md 2.5: 3.0 x 1.0 x 1.6; the builder may thin the depth). Returns { geoms: [mergeable core geometry], mesh }. */
export function buildHedge(G, box, R) {
  const { x, z, w, d, h } = box; const q = new THREE.Object3D(); const cg = clumpGeo(); const list = []; const n = 150;
  for (let i = 0; i < n; i++) { const u = R() * 2 - 1, v = R(), k = R() * 2 - 1; const px = x + u * (w / 2 - 0.1), py = 0.18 + v * (h - 0.25), pz = z + k * (d / 2 - 0.05); const val = 0.8 + R() * 0.3; list.push({ px, py, pz, s: 0.45 + R() * 0.3, val }); }
  const im = new THREE.InstancedMesh(cg, leafMat('hawthorn', SWAY.hawthorn), list.length); im.name = 'auld70_hedge'; im.castShadow = true; im.receiveShadow = true;
  list.forEach((f, i) => { q.position.set(f.px, f.py, f.pz); q.rotation.set((R() - 0.5) * 0.5, R() * 6, 0); q.scale.setScalar(f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, col('#ffffff').setRGB(f.val, f.val, f.val)); }); im.instanceColor.needsUpdate = true; im.computeBoundingSphere?.(); G.add(im);
  // the solid core (so the cards never show gaps): three lumpy green blobs along the hedge
  const cores = []; for (let k = 0; k < 3; k++) { const g = lump(0.5, 2, [w / 3 * 1.25, h * 0.9, d * 0.95], 640 + k, (c, nx, ny) => c.set('#4F8E46').lerp(col('#6CA85A'), clamp(0.3 + 0.5 * ny)), 0.1); g.translate(x + (k - 1) * w / 3, h * 0.45, z); cores.push(g); }
  return { mesh: im, cores };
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
    const ti = new THREE.InstancedMesh(tg, VCM, list.length), ci = new THREE.InstancedMesh(crown, leafMat(v.leaf, SWAY[v.leaf] ?? 0.03), list.length); ti.name = `auld70_far_${kind}${vi}_trunk`; ci.name = `auld70_far_${kind}${vi}`;
    for (const m of [ti, ci]) { m.castShadow = false; m.receiveShadow = true; }
    list.forEach(([x, z, s], i) => { q.position.set(x, ground(x, z) - 0.1, z); q.rotation.set(0, R() * 6, 0); const sy = s * (0.85 + 0.35 * R()); q.scale.set(s, sy, s * (0.9 + 0.2 * R())); q.updateMatrix(); ti.setMatrixAt(i, q.matrix); ci.setMatrixAt(i, q.matrix);
      const t = R(); ci.setColorAt(i, col('#ffffff').lerp(col(['#D8EEB8', '#C8E4A0', '#E8F4C8'][floor(t * 3)]), 0.5).multiplyScalar(0.85 + 0.2 * R())); ti.setColorAt(i, col('#ffffff')); });
    ci.instanceColor.needsUpdate = true; ti.instanceColor.needsUpdate = true; G.add(ti); G.add(ci); out.counts[key] = list.length; out.meshes.push(ti, ci); }
  return out;
}
