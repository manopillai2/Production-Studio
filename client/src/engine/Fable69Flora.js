// Episode 63 "Baa Baa Black Sheep" (Six Little Hats): the plants of PLAN.md 2.5 set map: buttercup / daisy / clover / cornflower / lilac flowers and a few far poppies (instanced), short mown-lawn grass tufts
// (instanced, 1 draw call, wind-swayed), the big oak "the tree" (grown bark skeleton with alpha-cut leaf cards, crown base 2.8 m so no leaf hangs below 2.9 m), the hawthorn hedge in blossom, six named background trees
// and the far patchwork-hill trees (birch, apple in blossom, rowan, willow, lime: never one repeated cone). Copy patterns of Farm62Flora.js / Manger61Flora.js (never edited). Opt-in (setting.sheep63).
// Everything that moves is a pure function of song time: leaves and grass follow windAt(t); the dream-flower glow follows dreamGlowAt(t). Draw calls: trees bake into 2-3 meshes, leaves 1 per species, grass 1, flowers 1 + 6.
import { THREE, mergeGeometries, V, col, clamp, smooth, rad, rnd, group, mesh, paint, tubeGeo, bake, VCM, leafCardTex, barkTex, lump } from './Sheep63Tex.js';
import { windAt, dreamGlowAt } from './Fable69Sky.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt } = Math;
const WIND = { value: 0 }; const WINDK = { value: 0.3 }; // shared song-time uniforms of every leaf and grass material

// ------------------------------------------------------------------ flowers (heads are painted white-ish; the instance colour carries the species colour)
function headGeo(kind) {
  const parts = []; const add = (g, c, x = 0, y = 0, z = 0, sc = null) => { if (sc) g.scale(...sc); g.translate(x, y, z); parts.push(paint(g, c)); };
  if (kind === 'buttercup') { const cup = new THREE.SphereGeometry(0.03, 7, 4, 0, PI * 2, 0, PI / 2); cup.rotateX(PI); add(cup, '#ffffff', 0, 0.012, 0, [1, 0.7, 1]); add(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 6, 1), '#F4E7A0', 0, 0.011, 0); }
  else if (kind === 'daisy') { add(new THREE.CylinderGeometry(0.04, 0.036, 0.008, 10, 1), '#ffffff'); add(new THREE.SphereGeometry(0.013, 6, 4), '#F2D45C', 0, 0.006, 0); }
  else if (kind === 'clover') { add(new THREE.SphereGeometry(0.03, 7, 5), '#ffffff', 0, 0.01, 0, [1, 0.85, 1]); add(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 3, 1), '#5E9A4A', 0, -0.012, 0); }
  else if (kind === 'cornflower') { for (let k = 0; k < 7; k++) { const g = new THREE.ConeGeometry(0.011, 0.045, 4, 1); g.translate(0, 0.0225, 0); g.rotateZ(PI / 2 - 0.35); g.rotateY(k / 7 * PI * 2); add(g, '#ffffff', 0, 0.01, 0); } add(new THREE.SphereGeometry(0.013, 6, 4), '#6E56A8', 0, 0.012, 0); }
  else if (kind === 'lilac') { add(new THREE.CylinderGeometry(0.034, 0.03, 0.008, 4, 1), '#ffffff'); add(new THREE.SphereGeometry(0.01, 5, 4), '#F6F0FF', 0, 0.006, 0); }
  else if (kind === 'poppy') { const cup = new THREE.SphereGeometry(0.036, 7, 4, 0, PI * 2, 0, PI / 2); cup.rotateX(PI); add(cup, '#ffffff', 0, 0.02, 0, [1, 0.8, 1]); add(new THREE.SphereGeometry(0.012, 5, 4), '#3A3340', 0, 0.012, 0); }
  return mergeGeometries(parts);
}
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
    const sm = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), max(1, stems.length)); sm.count = stems.length; sm.castShadow = false; sm.receiveShadow = true; sm.name = 'fable69_stems';
    const greens = ['#5E9A4A', '#6FAF52', '#55904A'].map(col);
    stems.forEach((s, i) => { q.position.set(s.x, s.y, s.z); q.rotation.set(0, s.ry, s.lean); q.scale.set(1, s.h, 1); q.updateMatrix(); sm.setMatrixAt(i, q.matrix); sm.setColorAt(i, greens[i % 3]); }); if (stems.length) sm.instanceColor.needsUpdate = true; G.add(sm); out.stems = sm;
    for (const [kind, list] of Object.entries(lists)) {
      if (!list.length) continue;
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, emissive: '#C8D2FF', emissiveIntensity: 0 }); out.materials.push(m);
      const im = new THREE.InstancedMesh(headGeo(kind), m, list.length); im.count = list.length; im.castShadow = false; im.receiveShadow = true; im.name = `fable69_${kind}`;
      list.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.tilt, f.ry, f.tilt * 0.5); q.scale.setScalar(f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); im.instanceColor.needsUpdate = true; G.add(im); out.heads[kind] = im;
    }
    out.count = count; out.update = (t) => { const k = dreamGlowAt(t); for (const m of out.materials) m.emissiveIntensity = k; }; // the dream flowers glow faintly 160.78-164.94 (PLAN-C step 12)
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
  mat.customProgramCacheKey = () => 'sheep63grass';
  const im = new THREE.InstancedMesh(geo, mat, list.length); im.castShadow = false; im.receiveShadow = true; im.name = 'fable69_grass'; im.frustumCulled = false;
  const q = new THREE.Object3D(); const cs = ['#79C760', '#7CC46A', '#6FB85A', '#8ACD6E', '#68AE54'].map(col); // fresh mint meadow #7CC46A (PLAN-C colour script)
  list.forEach(([x, z], i) => { const [s0, s1] = scaleAt(x, z); q.position.set(x, ground(x, z) - 0.01, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(s0 + R() * (s1 - s0)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, cs[floor(R() * cs.length)]); }); im.instanceColor.needsUpdate = true; G.add(im);
  return { mesh: im, count: list.length, blades: 6, update(t) { WIND.value = t; WINDK.value = windAt(t); } };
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
  tree('OAK', 12.0, -4.0, { kind: 'oak', seed: 631, H: 2.95, r0: 0.5, y0: 2.8, y1: 8.5, rx: 3.6, rz: 3.6, n: 1050, size: 1.0, base: '#9CC48C', hi: '#C8E0B0', limbs: 7, big: true, roots: 7, obR: 1.0, hero: true });
  // the named background trees (away from every mark; varied kinds, never one repeated cone)
  tree('AP1', 6.5, -9.5, { kind: 'blossom', seed: 632, H: 1.9, r0: 0.14, lean: [0.1, 0.1], y0: 2.5, y1: 4.9, rx: 1.7, n: 140, size: 0.62, base: '#FFFFFF', hi: '#FFE4EE', limbs: 5 }); // apple in blossom
  tree('RW1', -9.8, -6.6, { kind: 'rowan', seed: 633, H: 2.3, r0: 0.12, lean: [-0.15, 0.1], y0: 2.6, y1: 5.0, rx: 1.5, n: 130, size: 0.6, base: '#BFE0A0', hi: '#E0F0C0', limbs: 5 });
  tree('BI1', -11.0, -10.4, { kind: 'birch', seed: 634, H: 3.3, r0: 0.1, lean: [0.2, 0.1], y0: 2.6, y1: 6.0, rx: 1.2, n: 120, size: 0.55, base: '#E4F4C0', hi: '#F4FADC', limbs: 4 });
  tree('WL1', 10.8, -10.6, { kind: 'willow', seed: 635, H: 2.0, r0: 0.2, lean: [-0.15, 0.1], y0: 2.2, y1: 5.8, rx: 2.4, n: 190, size: 0.85, base: '#D0E8B0', hi: '#EAF6CC', limbs: 6 });
  tree('LM1', 18.0, -9.0, { kind: 'lime', seed: 636, H: 2.2, r0: 0.17, y0: 2.3, y1: 5.3, rx: 1.9, n: 150, size: 0.78, base: '#D0EAAA', hi: '#E8F6C8', limbs: 5 });
  tree('BI2', -14.5, -3.0, { kind: 'birch', seed: 637, H: 3.2, r0: 0.09, lean: [-0.2, 0.0], y0: 2.5, y1: 5.7, rx: 1.1, n: 110, size: 0.52, base: '#D8EEB0', hi: '#F0F8D0', limbs: 4 });
  // v2 (user feedback V1 section 2): the little tree by the wash stand is a real young blossom tree (trunk, three limbs, leaf cards), not a green ball
  tree('SAP', 6.3, 5.8, { kind: 'blossom', seed: 699, H: 0.85, r0: 0.05, lean: [0.05, 0.0], y0: 0.95, y1: 2.05, rx: 0.65, n: 70, size: 0.34, base: '#FFFFFF', hi: '#FFE4EE', limbs: 3 });
  bake(root, G);
  const q = new THREE.Object3D(); const cg = clumpGeo();
  for (const [kind, list] of Object.entries(CL)) { const im = new THREE.InstancedMesh(cg, leafMat(kind, SWAY[kind] ?? 0.04), list.length); im.name = `fable69_leaves_${kind}`; im.castShadow = true; im.receiveShadow = true;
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
  const im = new THREE.InstancedMesh(cg, leafMat('hawthorn', SWAY.hawthorn), list.length); im.name = 'fable69_hedge'; im.castShadow = true; im.receiveShadow = true;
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
    const ti = new THREE.InstancedMesh(tg, VCM, list.length), ci = new THREE.InstancedMesh(crown, leafMat(v.leaf, SWAY[v.leaf] ?? 0.03), list.length); ti.name = `fable69_far_${kind}${vi}_trunk`; ci.name = `fable69_far_${kind}${vi}`;
    for (const m of [ti, ci]) { m.castShadow = false; m.receiveShadow = true; }
    list.forEach(([x, z, s], i) => { q.position.set(x, ground(x, z) - 0.1, z); q.rotation.set(0, R() * 6, 0); const sy = s * (0.85 + 0.35 * R()); q.scale.set(s, sy, s * (0.9 + 0.2 * R())); q.updateMatrix(); ti.setMatrixAt(i, q.matrix); ci.setMatrixAt(i, q.matrix);
      const t = R(); ci.setColorAt(i, col('#ffffff').lerp(col(['#D8EEB8', '#C8E4A0', '#E8F4C8'][floor(t * 3)]), 0.5).multiplyScalar(0.85 + 0.2 * R())); ti.setColorAt(i, col('#ffffff')); });
    ci.instanceColor.needsUpdate = true; ti.instanceColor.needsUpdate = true; G.add(ti); G.add(ci); out.counts[key] = list.length; out.meshes.push(ti, ci); }
  return out;
}
