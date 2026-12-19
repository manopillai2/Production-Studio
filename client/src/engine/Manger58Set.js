// Episode 58 "Away in a Manger": the Bethlehem hillside, the stable and the night sky of PLAN.md 2.4. Opt-in (setting.manger58).
// Everything that changes is a pure function of song time (update(t)); update() never moves, shows or hides a prop GROUP the stage
// owns (it only changes materials, child nodes and the gate leaf, which the set owns).
// Metres, y up, +x east, +z south (main camera side). Heading 0 faces +z, 90 = +x. Copy patterns of Xmas57Set.js / Joy6Set.js, never edit them.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TEX } from './Manger58Tex.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const up = (t, a, len = 0.35) => smooth((t - a) / len);
const rad = (d) => d * PI / 180;
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

/** song-time cues (PLAN.md 2.7 / 3 acts) */
export const CUES = { starBlaze: 33.5, hayGlow: 36, hayPulse: 203.6, beam: 233.7, gateOpen: 10.5, gateDone: 11.5, windowsOut: [274.0, 275.6, 277.2, 278.8, 280.4, 282.0], babyUp: 152.0, babyDown: 212.0 };

// ------------------------------------------------------------------ sky states K1 0-60 / K2 60-215 / K3 215-289 (deep blue, readable)
const K = [
  { top: '#1f3f8f', mid: '#3a63ae', hor: '#8fb0dc', stars: 0.4, moon: 0.35 },
  { top: '#0e1e55', mid: '#1b3278', hor: '#3d58a0', stars: 0.95, moon: 0.95 },
  { top: '#15306f', mid: '#2444a0', hor: '#5d82c8', stars: 1.0, moon: 1.0 },
];
export function skyAt(t) {
  const a = smooth((t - 55) / 10), b = smooth((t - 210) / 10);
  const mix = (key) => col(K[0][key]).lerp(col(K[1][key]), a).lerp(col(K[2][key]), b);
  const num = (key) => K[0][key] + (K[1][key] - K[0][key]) * a + (K[2][key] - K[1][key]) * b;
  return { top: mix('top'), mid: mix('mid'), horizon: mix('hor'), stars: num('stars') * (0.55 + 0.45 * smooth(t / 40)), moon: num('moon') };
}

// ------------------------------------------------------------------ terrain: flat play area, rolling hills, the knoll, Bethlehem's rise
const FLAT = [-18, -14, 9, 16]; // x0, z0, x1, z1 (flat at y 0: play area x -10..8, z -10..8 plus the village edge)
const VILLAGE = { x: -40, z: 45 };
function hills(x, z) {
  const dx = max(0, FLAT[0] - x, x - FLAT[2]), dz = max(0, FLAT[1] - z, z - FLAT[3]); const d = hypot(dx, dz);
  if (d <= 0) return 0;
  const n = 0.55 + 0.3 * sin(x * 0.07 + 1.3) * cos(z * 0.06 - 0.7) + 0.15 * sin(x * 0.19 - z * 0.13);
  const k = z > FLAT[3] ? 0.35 : 1; // keep the camera (south) side low
  return smooth(d / 52) * 11 * n * k;
}
const bump = (x, z, cx, cz, h, s) => h * exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
const onBox = (x, z, x0, z0, x1, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const PATH = [[-11.0, 10.5], [-6.0, 7.0], [-2.8, 5.1], [0, 2.6], [0.2, -3.4]];
const LAMB_ROUTE = [[-9.5, -3.2], [-4.6, -3.0], [-2.9, -4.0], [-2.6, -4.6]];
function segDist(x, z, pts) {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const dx = bx - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); best = min(best, hypot(x - ax - dx * u, z - az - dz * u)); }
  return best;
}
const PATH_TOP = 0.012, FLOOR_TOP = 0.02;
/** walkers' ground: flat play area, the knoll (0.6 at (-9.5,-3.2)), the flat stones of the path (top 1.2 cm) and the straw floor of the stable (2 cm; a short ramp at the open front) */
export const ground58 = (x, z) => {
  let h = hills(x, z) + bump(x, z, VILLAGE.x, VILLAGE.z, 3.2, 13) + bump(x, z, -9.5, -3.2, 0.6, 1.7);
  if (z > -8.5 && z < -3.2 && x > -4 && x < 4) h = max(h, FLOOR_TOP * smooth((-3.2 - z) / 0.3));
  else if (z <= 8.4 && z >= -3.4 && segDist(x, z, PATH) < 0.85 && x > -9.2) h = max(h, PATH_TOP);
  return h;
};

// ------------------------------------------------------------------ materials and primitives
const MATS = new Map();
function M(color, o = {}) { const key = color + JSON.stringify(o); if (!MATS.has(key)) MATS.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o })); return MATS.get(key); }
const tm = (map, o = {}) => new THREE.MeshStandardMaterial({ map, color: '#ffffff', roughness: 0.92, metalness: 0, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m; };
const ball = (r, mat, x, y, z, parent, sc, ws = 12, hs = 8) => { const m = mesh(new THREE.SphereGeometry(r, ws, hs), mat, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
const cyl = (r0, r1, h, mat, x, y, z, parent, seg = 12) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent);
const torus = (r, tube, mat, x, y, z, parent, arc = PI * 2, seg = 20) => mesh(new THREE.TorusGeometry(r, tube, 6, seg, arc), mat, x, y, z, parent);
function rod(a, b, r, mat, parent, seg = 6) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A); const m = cyl(r, r, d.length(), mat, 0, 0, 0, parent, seg); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}
const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
/** box whose uvs follow its real size: one texture tile = `texel` metres; `vertical` runs the grain up the side faces */
function bx(w, h, d, mat, x, y, z, parent, { ry = 0, rx = 0, rz = 0, texel = 1, vertical = false, off = [0, 0] } = {}) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; const u = uv.getX(i), q = uv.getY(i); const [a, b] = dims[f];
    if (vertical && f !== 2 && f !== 3) uv.setXY(i, q * b / texel + off[0], u * a / texel + off[1]); else uv.setXY(i, u * a / texel + off[0], q * b / texel + off[1]); }
  const m = mesh(g, mat, x, y, z, parent); m.rotation.set(rx, ry, rz); return m;
}
function bake(root, parent) {
  root.updateMatrixWorld(true); const bins = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== 'uv' && !(n === 'color' && o.material.vertexColors)) g.deleteAttribute(n);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(o.matrixWorld);
    const key = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '');
    if (!bins.has(key)) bins.set(key, { mat: o.material, cast: o.castShadow, recv: o.receiveShadow, list: [] }); bins.get(key).list.push(g);
  });
  for (const b of bins.values()) { const m = new THREE.Mesh(mergeGeometries(b.list), b.mat); m.castShadow = b.cast; m.receiveShadow = b.recv; parent.add(m); }
}
const tintGeo = (geo, fn) => { const n = geo.attributes.position.count; const a = new Float32Array(n * 3); const P = geo.attributes.position; const c = new THREE.Color(); for (let i = 0; i < n; i++) { fn(c, P.getX(i), P.getY(i), P.getZ(i), i); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
const vcMat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...o });

/** a tube along `pts` (parallel transport frames); r(u, a) radius, c(color, u, a, i) per-vertex colour */
function tubeGeo(pts, r, c, seg = 8) {
  const N = pts.length - 1; const pos = [], nor = [], colr = [], idx = []; let n = null; const cc = new THREE.Color();
  for (let i = 0; i <= N; i++) {
    const T = (i === 0 ? pts[1].clone().sub(pts[0]) : i === N ? pts[N].clone().sub(pts[N - 1]) : pts[i + 1].clone().sub(pts[i - 1])).normalize();
    if (!n) n = abs(T.y) > 0.9 ? V(1, 0, 0).cross(T).normalize() : V(0, 1, 0).cross(T).normalize(); else n = n.clone().addScaledVector(T, -n.dot(T)).normalize();
    const b = T.clone().cross(n); const u = i / N;
    for (let k = 0; k <= seg; k++) { const a = k / seg * PI * 2; const d = n.clone().multiplyScalar(cos(a)).addScaledVector(b, sin(a)); const rr = r(u, a);
      pos.push(pts[i].x + d.x * rr, pts[i].y + d.y * rr, pts[i].z + d.z * rr); nor.push(d.x, d.y, d.z); c(cc, u, a, i); colr.push(cc.r, cc.g, cc.b); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); return g;
}
/** lumpy displaced ball with vertex colours (olive crowns, rocks, hay mounds) */
function lump(r, detail, sc, seed, colorFn, amp = 0.16) {
  let g = new THREE.IcosahedronGeometry(r, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const P = g.attributes.position; const R = rnd(seed); const ph = [R() * 9, R() * 9, R() * 9];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const q = 1 + amp * (sin(x / r * 3.1 + ph[0]) * sin(y / r * 2.7 + ph[1]) + 0.6 * sin(z / r * 4.3 + ph[2]) * cos(x / r * 2.3)); P.setXYZ(i, x * q * sc[0], y * q * sc[1], z * q * sc[2]); }
  g.computeVertexNormals(); const cc = new THREE.Color(); const P2 = g.attributes.position; const a = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { colorFn(cc, P2.getX(i) / (r * sc[0]), P2.getY(i) / (r * sc[1]), P2.getZ(i) / (r * sc[2]), i); a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.count * 2), 2)); return g;
}
const moved = (g, x, y, z, ry = 0) => { if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
/** thin straw/hay strands scattered by `place(R) -> [x,y,z,len,ax,ay,az]`, golden, vertex-coloured */
function strands(n, seed, place, r = 0.0045) {
  const R = rnd(seed); const list = []; const base = new THREE.CylinderGeometry(r, r * 0.6, 1, 3, 1); const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler(); const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const [x, y, z, len, rx, ry, rz] = place(R); const g = base.clone(); const t = R(); const c = col('#cab68a').lerp(col('#e8dab2'), t).lerp(col('#9a8660'), R() * 0.35);
    e.set(rx, ry, rz); q.setFromEuler(e); s.set(1, len * (0.7 + R() * 0.6), 1); p.set(x, y, z); m.compose(p, q, s); g.applyMatrix4(m);
    const cnt = g.attributes.position.count; const a = new Float32Array(cnt * 3); for (let k = 0; k < cnt; k++) a.set([c.r, c.g, c.b], k * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); list.push(g.toNonIndexed());
  }
  const out = mergeGeometries(list); return out;
}
const STRAW_M = vcMat({ roughness: 0.95, side: THREE.DoubleSide });

// ------------------------------------------------------------------ lights and glows
let GLOW = null;
function glow(parent, x, y, z, size, color = '#fff3d6', opacity = 0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, depthWrite: false, opacity, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  s.position.set(x, y, z); s.scale.setScalar(size); parent.add(s); return s;
}
/** a hand/post lantern, 0.16 x 0.28; origin at the bottom centre; returns { g, glass, glowS, lit(k) } (warm only on this small object) */
function lanternMesh(parent, x, y, z, { s = 1, lit = 1, handle = false } = {}) {
  const g = group(parent, x, y, z); const frame = M('#3a3226', { roughness: 0.5, metalness: 0.5 });
  cyl(0.075 * s, 0.08 * s, 0.03 * s, frame, 0, 0.015 * s, 0, g, 12);
  for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; rod([cos(a) * 0.062 * s, 0.03 * s, sin(a) * 0.062 * s], [cos(a) * 0.062 * s, 0.19 * s, sin(a) * 0.062 * s], 0.0065 * s, frame, g, 5); }
  const glass = new THREE.MeshStandardMaterial({ color: '#f1e6c8', roughness: 0.25, emissive: '#ffd088', emissiveIntensity: 0.2 + 1.4 * lit, transparent: true, opacity: 0.9 });
  cyl(0.052 * s, 0.056 * s, 0.16 * s, glass, 0, 0.11 * s, 0, g, 12).castShadow = false;
  const flame = mesh(new THREE.SphereGeometry(0.02 * s, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false }), 0, 0.075 * s, 0, g); flame.scale.set(1, 1.5, 1); flame.castShadow = false;
  mesh(new THREE.ConeGeometry(0.085 * s, 0.065 * s, 12), frame, 0, 0.2225 * s, 0, g); cyl(0.012 * s, 0.012 * s, 0.03 * s, frame, 0, 0.268 * s, 0, g, 6); torus(0.03 * s, 0.0055 * s, frame, 0, 0.29 * s, 0, g);
  if (handle) torus(0.07 * s, 0.006 * s, frame, 0, 0.215 * s, 0, g, PI, 12);
  const glowS = glow(g, 0, 0.12 * s, 0, 0.7 * s, '#ffd9a0', 0.32 * lit);
  return { g, glass, glowS, set: (k) => { glass.emissiveIntensity = 0.2 + 1.4 * k; glowS.material.opacity = 0.32 * k; } };
}

// ------------------------------------------------------------------ the set
export function buildManger58() {
  GLOW = TEX.glowTex();
  const G = new THREE.Group(); G.name = 'manger58'; const R = rnd(58);
  const ST = new THREE.Group(); // static parts, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground58, skyAt, PATH, LAMB_ROUTE };
  const ob = (name, x, z, r, h = 1.5) => S.OBSTACLES.push({ name, x, z, r, h });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0 });

  // textures and the materials made from them (one tile = 1 m)
  const T = { sand: TEX.sandstoneTex(), rough: TEX.roughStoneTex(), plaster: TEX.plasterTex(), wood: TEX.woodTex(41), woodD: TEX.woodTex(43, [88, 62, 40]), plank: TEX.plankTex(), thatch: TEX.thatchTex(), straw: TEX.strawTex(), ground: TEX.groundTex(), weave: TEX.weaveTex(91), blanket: TEX.weaveTex(93, [[0.12, 0.08, '#8c6a4a'], [0.3, 0.04, '#b8a27a'], [0.72, 0.08, '#8c6a4a'], [0.88, 0.04, '#b8a27a']]) };
  const mat = { sand: tm(T.sand), rough: tm(T.rough), plaster: tm(T.plaster), wood: tm(T.wood), woodD: tm(T.woodD), plank: tm(T.plank), thatch: tm(T.thatch, { roughness: 1 }), straw: tm(T.straw, { roughness: 1 }), weave: tm(T.weave, { roughness: 0.95 }), blanket: tm(T.blanket, { roughness: 0.95 }) };
  for (const t of [T.ground]) { t.repeat.set(1, 1); }
  const iron = M('#35302a', { roughness: 0.55, metalness: 0.5 }), dark = M('#141a28', { roughness: 0.6 });

  // ---------------------------------------------------------------- sky: dome, twinkling stars, quarter moon, thin clouds
  const skyU = { top: { value: col('#1f3f8f') }, mid: { value: col('#3a63ae') }, hor: { value: col('#8fb0dc') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float h = max(normalize(vP).y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, top, smoothstep(0.2, 0.7, h)); gl_FragColor = vec4(c, 1.0); }' }));
  sky.renderOrder = -10; sky.frustumCulled = false; G.add(sky);
  const starShape = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); const pts = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2 + PI / 2, q = i % 2 ? 0.3 : 1; return [cos(a) * q, sin(a) * q]; }); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; })());
  const NS = 700; const starU = { op: { value: 0 }, time: { value: 0 } };
  const starMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, uniforms: starU,
    vertexShader: 'attribute float aPh; attribute float aSp; varying float vA; uniform float time; uniform float op; void main(){ vA = op * (0.62 + 0.38 * sin(time * aSp + aPh)); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(1.0, 0.99, 0.94, vA); }' });
  const stars = new THREE.InstancedMesh(starShape, starMat, NS); stars.frustumCulled = false; G.add(stars);
  { const q = new THREE.Object3D(); const ph = new Float32Array(NS), sp = new Float32Array(NS);
    for (let i = 0; i < NS; i++) { const a = R() * PI * 2, h = 0.06 + R() ** 1.25 * 0.9; const rr = sqrt(1 - h * h); q.position.set(cos(a) * rr * 330, h * 330, sin(a) * rr * 330); q.lookAt(0, 0, 0); q.scale.setScalar(i % 23 === 0 ? 1.7 + R() * 0.5 : 0.6 + R() * 0.8); q.updateMatrix(); stars.setMatrixAt(i, q.matrix); ph[i] = R() * 20; sp[i] = 0.8 + R() * 2.2; }
    stars.geometry.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1)); stars.geometry.setAttribute('aSp', new THREE.InstancedBufferAttribute(sp, 1)); }
  // quarter moon low in the east: a lit half disc and a soft glow
  const moon = group(G, 285, 62, -70);
  const moonM = new THREE.MeshBasicMaterial({ color: '#fbf8ea', transparent: true, opacity: 0, fog: false, toneMapped: false, side: THREE.DoubleSide });
  { const sh = new THREE.Shape(); sh.absarc(0, 0, 11, -PI / 2, PI / 2, false); sh.closePath(); moon.add(new THREE.Mesh(new THREE.ShapeGeometry(sh, 40), moonM)); }
  const moonGlow = glow(moon, 0, 0, 0, 60, '#cfdcff'); moon.lookAt(0, 20, 0);
  // thin clouds (drift slowly), kept away from the Star's sky above the stable
  const puffM = new THREE.SpriteMaterial({ map: TEX.puffTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.5, color: '#b9c9ee' });
  const clouds = group(G); const cloudList = [];
  for (const [az, el, n, sz] of [[200, 0.2, 5, 38], [330, 0.27, 4, 30], [95, 0.17, 5, 34], [265, 0.34, 3, 26]]) {
    const cg = group(clouds); const a = rad(az); const rr = 300, y = rr * el;
    for (let k = 0; k < n; k++) { const s = new THREE.Sprite(puffM); s.position.set((k - n / 2) * sz * 0.8, (k % 2) * 3, (R() - 0.5) * 8); s.scale.set(sz * (1.3 + R() * 0.5), sz * 0.45, 1); cg.add(s); }
    cg.position.set(cos(a) * rr, y, sin(a) * rr); cg.lookAt(0, y, 0); cloudList.push({ g: cg, x: cg.position.x, z: cg.position.z, a });
  }

  // ---------------------------------------------------------------- the Star of Bethlehem: one bright star above the stable
  const STAR = V(0, 12.5, -7.0);
  const star = group(G, STAR.x, STAR.y, STAR.z); star.name = 'manger58_star';
  const raysS = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.raysTex(), color: '#fff8e8', transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, opacity: 0, fog: false, toneMapped: false }));
  const haloS = glow(star, 0, 0, 0, 4.5, '#cfdcff', 0), coreS = glow(star, 0, 0, 0, 1.6, '#fffdf2', 0);
  star.add(raysS);
  S.star = star;

  // ---------------------------------------------------------------- ground and distant hills
  { const geo = new THREE.PlaneGeometry(380, 380, 230, 230); geo.rotateX(-PI / 2); const P = geo.attributes.position; const uv = geo.attributes.uv; const c = new Float32Array(P.count * 3); const t = col('#000');
    const grass = col('#697c43'), grass2 = col('#7d8a4a'), tawny = col('#a08c58'), earth = col('#a08a62'), dry = col('#8d7c52');
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i); const h = hills(x, z) + bump(x, z, VILLAGE.x, VILLAGE.z, 3.2, 13) + bump(x, z, -9.5, -3.2, 0.6, 1.7); P.setY(i, h - 0.004); uv.setXY(i, x / 3, z / 3);
      const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); const far = smooth(hypot(x - 0, z + 5) / 90);
      t.copy(grass).lerp(grass2, n).lerp(dry, 0.25 + 0.4 * (0.5 + 0.5 * sin(x * 0.11 + z * 0.09))).lerp(tawny, far * 0.55 + 0.25 * n);
      // packed earth of the yard, the stable apron and the village edge
      const yard = 1 - smooth((hypot((x - 0) / 6.3, (z - (-0.6)) / 4.2) - 0.8) / 0.55); const apron = 1 - smooth((hypot(x / 6.6, (z + 6) / 4.2) - 0.75) / 0.5);
      t.lerp(earth, max(yard, apron) * 0.9); const dd = 1 - smooth(segDist(x, z, PATH) / 1.7); t.lerp(col('#b3a07e'), dd * 0.7);
      c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b;
    }
    geo.computeVertexNormals(); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: T.ground, vertexColors: true, roughness: 0.95, emissive: '#16213a', emissiveIntensity: 0.3 })); m.receiveShadow = true; G.add(m); }
  // one continuous far ridge (the horizon of the village rise and the hills), night-blue with a lighter lip
  const ridgeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
  { const N = 260, pos = [], colr = [], idx = []; const low = col('#1f3028'), cap = col('#34493f');
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = 26 + 13 * (0.55 * sin(a * 5 + 1) + 0.3 * sin(a * 11 + 2.2) + 0.15 * sin(a * 23 + 0.4)); const x = cos(a) * 270, z = sin(a) * 270;
      pos.push(x, -4, z, x, h, z); for (const k of [low, cap]) colr.push(k.r, k.g, k.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx); G.add(new THREE.Mesh(g, ridgeMat)); }

  // forbidden zones for plants and rocks
  const zones = [[-5.4, -9.4, 5.4, -3.0], [-2.4, -3.4, 2.8, 2.6]];
  const freeAt = (x, z, m = 0.6) => !(zones.some((q) => onBox(x, z, q[0] - m, q[1] - m, q[2] + m, q[3] + m)) || segDist(x, z, PATH) < 1.3 + m || segDist(x, z, LAMB_ROUTE) < 0.7 + m * 0.5 || onBox(x, z, -16.5, 6.6, -8.4, 15.6) || onBox(x, z, -5.4, 1.2, 5.4, 2.8));

  // ---------------------------------------------------------------- the rocky path (flat stones, grass edges), rocks, grass tufts
  { const pts = [[-8.4, 8.7], ...PATH.slice(1)]; const stones = []; const L = []; for (let i = 1; i < pts.length; i++) L.push(hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const sgeo = new THREE.CylinderGeometry(1, 1.05, 0.024, 9); const sm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 });
    const list = []; const q = new THREE.Object3D(); const colors = ['#a89a80', '#95896f', '#b4a584', '#877d68', '#a09273', '#bcab88'].map(col);
    for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const ux = (bx - ax) / L[i - 1], uz = (bz - az) / L[i - 1];
      for (let d = 0, r = 0; d < L[i - 1]; d += 0.27, r++) for (let k = 0; k < 7; k++) { const off = -0.84 + k * 0.28 + (r % 2) * 0.13 + (R() - 0.5) * 0.06; const edge = abs(off) > 0.75;
        const sz = edge ? 0.1 + R() * 0.07 : 0.08 + R() * 0.07; list.push({ x: ax + ux * d - uz * off, z: az + uz * d + ux * off, sx: sz * (1 + R() * 0.5), sz: sz * (1 + R() * 0.4), ry: R() * 6, c: colors[floor(R() * colors.length)] }); } }
    const im = new THREE.InstancedMesh(sgeo, sm, list.length); im.castShadow = false; im.receiveShadow = true;
    list.forEach((s, i) => { q.position.set(s.x, 0.0, s.z); q.rotation.set(0, s.ry, 0); q.scale.set(s.sx, 1, s.sz); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, s.c); }); G.add(im); }
  { // rocks: displaced lumps in sandstone greys, on the path edges and the knoll (none on a route)
    const rockPts = []; for (let i = 0; i < 70; i++) { let x, z; if (i < 26) { const k = R() * 3 + 1; const a = PATH[floor(k)], b = PATH[floor(k) + 1] || a; const u = k - floor(k); const px = a[0] + (b[0] - a[0]) * u, pz = a[1] + (b[1] - a[1]) * u; const s = R() < 0.5 ? -1 : 1; x = px + s * (1.25 + R() * 0.9); z = pz + (R() - 0.5) * 0.6; } else if (i < 40) { x = -9.5 + (R() - 0.5) * 5; z = -3.2 + (R() - 0.5) * 5; } else { x = -17 + R() * 26; z = -13 + R() * 28; }
      if (freeAt(x, z, 0.25) && !(segDist(x, z, PATH) < 1.2)) rockPts.push([x, z]); }
    const mats = ['#9b917e', '#ac9f86', '#8d8574'].map((c) => col(c));
    rockPts.forEach(([x, z], i) => { const r = 0.12 + R() ** 2 * 0.34; const c0 = mats[i % 3]; const g = lump(r, 1, [1 + R() * 0.5, 0.55 + R() * 0.3, 1 + R() * 0.4], 300 + i, (c, nx, ny) => c.copy(c0).multiplyScalar(0.85 + 0.2 * ny + R() * 0.06), 0.2);
      mesh(g, vcMat({ roughness: 1 }), x, ground58(x, z) + r * 0.2, z, G).rotation.y = R() * 6; if (r > 0.3) ob(`rock${i}`, x, z, r, 0.4); }); }
  { // grass tufts: crossed blades, olive greens, instanced
    const blade = []; for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + 0.3; const g = new THREE.ConeGeometry(0.012, 0.22 + (k % 3) * 0.05, 3, 1); g.translate(0, 0.11, 0); g.rotateZ((k % 2 ? 1 : -1) * 0.25); g.rotateY(a); blade.push(g.toNonIndexed()); }
    const tuftGeo = mergeGeometries(blade.map((g) => { g.deleteAttribute('uv'); return g; })); tuftGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tuftGeo.attributes.position.count * 2), 2));
    const list = []; for (let i = 0; i < 1500; i++) { const x = -22 + R() * 34, z = -16 + R() * 34; if (freeAt(x, z, 0.1) && !onBox(x, z, -5.5, -9.5, 5.5, -3.0)) list.push([x, z]); }
    const im = new THREE.InstancedMesh(tuftGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }), list.length); im.castShadow = false; const q = new THREE.Object3D(); const cs = ['#6f8a45', '#7c9150', '#5f7a3b', '#8d9a58', '#a6a062'].map(col);
    list.forEach(([x, z], i) => { q.position.set(x, ground58(x, z) - 0.01, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(0.7 + R() * 1.0); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, cs[floor(R() * cs.length)]); }); G.add(im); }

  // ---------------------------------------------------------------- the stable: rough sandstone walls, aged oak, thatch
  bx(8.8, 2.3, 0.4, mat.rough, 0, 1.15, -8.7, ST, { texel: 1, off: [0.1, 0.2] }); // back wall
  bx(0.4, 2.3, 5.4, mat.rough, -4.2, 1.15, -6.2, ST, { texel: 1, off: [0.3, 0.1] }); bx(0.4, 2.3, 5.4, mat.rough, 4.2, 1.15, -6.2, ST, { texel: 1, off: [0.6, 0.5] });
  obBox('wallBack', -4.4, -8.9, 4.4, -8.5, 2.3); obBox('wallWest', -4.4, -8.9, -4.0, -3.5, 2.3); obBox('wallEast', 4.0, -8.9, 4.4, -3.5, 2.3);
  // gables fill the side walls up to the thatch
  for (const sx of [-1, 1]) { const sh = new THREE.Shape(); [[-3.5, 2.28], [-6, 3.36], [-8.9, 2.28]].forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b))); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(sx > 0 ? 4.4 : -4.0, 0, 0); mesh(g, mat.rough, 0, 0, 0, ST); }
  // plinth stones along the wall feet (bigger stones, a little proud)
  for (let i = 0; i < 26; i++) { const t = i / 26; const side = i % 3; let x, z, rr; if (side === 0) { x = -4.0 + t * 8; z = -8.45; } else if (side === 1) { x = -3.98; z = -8.3 + t * 4.7; } else { x = 3.98; z = -8.3 + t * 4.7; }
    const g = lump(0.2, 1, [1.5, 0.55, 0.8], 500 + i, (c, nx, ny) => c.set('#a79877').multiplyScalar(0.85 + 0.2 * ny), 0.16); mesh(g, vcMat({ roughness: 1 }), x, 0.08, z, ST); }
  // beams: corner posts, lintel (underside 2.3), back posts and cross beam, ridge, rafters, collar ties
  const oak = mat.wood, oakD = mat.woodD;
  for (const x of [-3.9, 3.9]) { bx(0.22, 2.5, 0.22, oak, x, 1.25, -3.6, ST, { vertical: true, ry: x * 0.02 }); ob(`postFront${x < 0 ? 'W' : 'E'}`, x, -3.6, 0.16, 2.5); }
  bx(8.4, 0.22, 0.24, oak, 0, 2.41, -3.6, ST, { texel: 1.0, off: [0.2, 0.3] }); bx(8.4, 0.12, 0.12, oakD, 0, 2.28, -3.6, ST); // lintel and brace
  for (const x of [-2.1, 2.1]) { bx(0.2, 2.3, 0.2, oak, x, 1.15, -7.6, ST, { vertical: true }); ob(`postBack${x < 0 ? 'W' : 'E'}`, x, -7.6, 0.14, 2.3); }
  bx(4.6, 0.18, 0.2, oak, 0, 2.3, -7.6, ST, { texel: 1.0 }); // cross beam at 2.3
  for (const x of [-2.1, 0, 2.1]) bx(0.14, 0.16, 4.2, oakD, x, 2.3, -5.6, ST, { texel: 1.0, off: [x, 0] }); // ties back to the lintel
  bx(9.0, 0.16, 0.16, oak, 0, 3.22, -6.0, ST); // ridge beam, under the thatch
  // thatch: two thick slabs, ridge roll, fringe at the eaves, rafters seen from inside
  const sl = Math.atan2(1.2, 2.8), nrm = V(0, cos(sl), sin(sl)); const slabW = 3.25;
  for (const s of [1, -1]) { const mid = V(0, 3.0, -6.0 + s * 1.5 + s * 0.05).addScaledVector(V(0, cos(sl), s * sin(sl)), -0.14);
    const m = bx(9.6, 0.3, slabW, mat.thatch, 0, mid.y, mid.z, ST, { texel: 1.0, off: [s * 0.3, 0.1] }); m.rotation.x = s * sl; m.castShadow = true; }
  { const g = new THREE.CylinderGeometry(0.2, 0.22, 9.7, 10); g.rotateZ(PI / 2); mesh(g, mat.thatch, 0, 3.64, -6.0, ST); }
  for (const s of [1, -1]) for (let i = 0; i < 46; i++) { const x = -4.7 + i * 0.205 + (R() - 0.5) * 0.04; const zE = -6.0 + s * (2.8 + 0.18 + R() * 0.1), yE = 2.4 - 0.22 - R() * 0.06; const m = bx(0.2, 0.08, 0.34, mat.thatch, x, yE, zE, ST, { texel: 1.0, off: [R(), R()] }); m.rotation.x = s * sl * 1.02; m.rotation.y = (R() - 0.5) * 0.1; }
  for (const s of [1, -1]) for (let i = 0; i < 10; i++) { const x = -4.2 + i * 0.93; const c = V(0, 3.0 - 0.14, -6.0 + s * 1.5).addScaledVector(V(0, cos(sl), s * sin(sl)), -0.2); bx(0.1, 0.12, 3.0, oakD, x, c.y, c.z, ST, { texel: 1.0 }).rotation.x = s * sl; }
  // east wall: one small shuttered window (inner face x 4.0); the rack of the cow's stall sits below it
  { const wy = 1.78; bx(0.1, 0.46, 0.46, oakD, 3.97, wy, -6.0, ST); bx(0.04, 0.34, 0.34, dark, 3.99, wy, -6.0, ST);
    for (const s of [-1, 1]) { const sh = bx(0.04, 0.34, 0.17, mat.plank, 3.92, wy, -6.0 + s * 0.2, ST, { texel: 0.4 }); sh.rotation.y = s * 0.9; }
    bx(0.04, 0.34, 0.34, mat.plank, 4.45, wy, -6.0, ST, { texel: 0.4 }); }
  // the cow's stall: low rail (0.7 high) and the hay rack on the east wall
  for (const z of [-8.4, -7.6]) { bx(0.1, 0.7, 0.1, oak, 1.95, 0.35, z, ST, { vertical: true }); }
  for (const y of [0.34, 0.62]) bx(0.07, 0.07, 0.86, oakD, 1.95, y, -8.0, ST, { texel: 1.0 });
  obBox('stallRail', 1.88, -8.45, 2.02, -7.55, 0.7);
  { bx(0.5, 0.06, 1.0, oakD, 3.74, 1.0, -6.4, ST); bx(0.04, 0.5, 1.0, oakD, 3.5, 1.25, -6.4, ST); for (let i = 0; i < 6; i++) bx(0.04, 0.46, 0.04, oak, 3.5, 1.23, -6.85 + i * 0.19, ST, { vertical: true });
    bx(0.5, 0.05, 0.05, oakD, 3.74, 1.0, -5.9, ST); bx(0.5, 0.05, 0.05, oakD, 3.74, 1.0, -6.9, ST);
    for (const z of [-6.85, -5.95]) bx(0.5, 0.4, 0.04, oakD, 3.74, 1.2, z, ST); bx(0.5, 0.3, 0.9, M('#d8c79c'), 3.74, 1.12, -6.4, ST, { texel: 0.5 });
    S.obRack = obBox('hayRack', 3.45, -6.95, 4.0, -5.85, 0.5, 0.95); }

  // floor: straw bed (2 cm), loose straw, the hay stack, the lamb's nest
  bx(8.0, 0.02, 5.0, mat.straw, 0, 0.01, -6.0, ST, { texel: 1.0 });
  { const g = strands(900, 7, (r) => { let x, z; do { x = -3.9 + r() * 7.8; z = -8.4 + r() * 4.8; } while (hypot(x + 2.6, z + 4.6) < 0.5); return [x, 0.026, z, 0.25 + r() * 0.2, PI / 2 + (r() - 0.5) * 0.12, r() * 6.28, (r() - 0.5) * 0.12]; }); mesh(g, STRAW_M, 0, 0, 0, ST).castShadow = false; }
  { const st = group(ST, -3.25, 0, -7.95, 0.12); bx(0.82, 0.36, 0.42, mat.straw, 0, 0.18, 0, st, { texel: 0.6 }); bx(0.8, 0.34, 0.4, mat.straw, 0.05, 0.53, 0.01, st, { texel: 0.6 }).rotation.y = 0.08; for (const y of [0.19, 0.54]) for (const z of [-0.211, 0.211]) { bx(0.84, 0.012, 0.012, M('#6a5f48'), 0, y, z, st); }
    obBox('hayStack', -3.7, -8.2, -2.8, -7.7, 0.7); }
  { // lamb's nest at LB (-2.6,-4.6), moved by the amendments: a rim of straw (r 0.45, rim 0.12) and a soft bed
    const nest = group(ST, -2.6, 0, -4.6); const rim = mesh(new THREE.TorusGeometry(0.42, 0.065, 8, 24), mat.straw, 0, 0.06, 0, nest); rim.rotation.x = PI / 2; rim.scale.set(1, 1, 1.4);
    mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.04, 20), mat.straw, 0, 0.04, 0, nest); nest.add(mesh(strands(260, 17, (r) => { const a = r() * 6.28, d = 0.43 + (r() - 0.5) * 0.08; return [cos(a) * d, 0.1 + r() * 0.04, sin(a) * d, 0.22, PI / 2 + (r() - 0.5) * 0.4, -a + PI / 2 + (r() - 0.5) * 0.8, 0]; }), STRAW_M, 0, 0, 0)).castShadow = false;
    ob('nest', -2.6, -4.6, 0.5, 0.12); S.OBSTACLES[S.OBSTACLES.length - 1].low = true; }

  // Mary's straw bale with a woven blanket (MB, long axis along heading 75) and Joseph's three-legged stool (JS)
  { const bale = group(ST, -1.55, 0, -5.55, rad(75)); bx(0.45, 0.4, 0.75, mat.straw, 0, 0.2, 0, bale, { texel: 0.5 });
    for (const z of [-0.24, 0.24]) for (const [a, b] of [[0, 0.4]]) bx(0.462, 0.014, 0.014, M('#6f5a30'), 0, 0.2, z, bale);
    for (const x of [-0.2, 0.2]) bx(0.012, 0.402, 0.012, M('#6f5a30'), x, 0.2, 0, bale);
    bx(0.5, 0.022, 0.8, mat.blanket, 0, 0.411, 0, bale, { texel: 0.5 }); bx(0.012, 0.2, 0.8, mat.blanket, -0.255, 0.31, 0, bale, { texel: 0.5 }); bx(0.012, 0.2, 0.8, mat.blanket, 0.255, 0.31, 0, bale, { texel: 0.5 });
    ob('bale', -1.55, -5.55, 0.42, 0.42); }
  { const st = group(ST, 1.55, 0, -5.45); cyl(0.19, 0.19, 0.045, mat.wood, 0, 0.4275, 0, st, 20); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.4; rod([cos(a) * 0.1, 0.405, sin(a) * 0.1], [cos(a) * 0.19, 0, sin(a) * 0.19], 0.025, oakD, st, 8); }
    torus(0.15, 0.012, oakD, 0, 0.17, 0, st).rotation.x = PI / 2; ob('stool', 1.55, -5.45, 0.22, 0.45); }

  // ---------------------------------------------------------------- the manger (M): splayed legs, pegged joints, worn edges
  { const m = group(ST, 0, 0, -6.3); const w = oak;
    bx(1.0, 0.04, 0.4, oakD, 0, 0.40, 0, m);
    for (const s of [-1, 1]) { const side = bx(1.1, 0.24, 0.045, w, 0, 0.51, s * 0.255, m, { texel: 1.0, off: [s * 0.2, 0] }); side.rotation.x = -s * 0.18; // splayed side boards
      const rimb = bx(1.12, 0.05, 0.075, w, 0, 0.6, s * 0.275, m, { texel: 1.0 }); rimb.rotation.x = -s * 0.06; }
    for (const s of [-1, 1]) { const end = bx(0.045, 0.24, 0.5, w, s * 0.535, 0.51, 0, m, { texel: 1.0 }); end.rotation.z = s * 0.14; bx(0.075, 0.05, 0.52, w, s * 0.55, 0.6, 0, m, { texel: 1.0 }); }
    for (const s of [-1, 1]) for (const z of [-1, 1]) { rod([s * 0.4, 0.48, z * 0.19], [s * 0.54, 0.0, z * 0.29], 0.032, oakD, m, 7); // splayed legs
      ball(0.017, M('#5a4026'), s * 0.405, 0.46, z * 0.215, m); }
    for (const s of [-1, 1]) { rod([s * 0.47, 0.22, -0.25], [s * 0.47, 0.22, 0.25], 0.02, oakD, m, 6); } // stretchers
    for (let i = 0; i < 8; i++) ball(0.014, M('#4f3920'), -0.46 + i * 0.13, 0.6, (i % 2 ? 0.275 : -0.275), m); // pegs
    obBox('manger', -0.62, -6.61, 0.62, -5.99, 0.62); }

  // ---------------------------------------------------------------- the yard: scattered hay, two small piles, fence and gate, apron stones
  { const g = strands(700, 29, (r) => { let x, z; do { x = -5 + r() * 10; z = -3.6 + r() * 5.4; } while (abs(x - 0.9) < 1.3 && z > -3.0); return [x, 0.008 + r() * 0.01, z, 0.2 + r() * 0.2, PI / 2 + (r() - 0.5) * 0.15, r() * 6.28, (r() - 0.5) * 0.15]; }); mesh(g, STRAW_M, 0, 0, 0, ST).castShadow = false; }
  for (const [x, z, s, nm] of [[3.55, -2.7, 1, 'hayPileE'], [-5.0, -5.4, 0.9, 'hayPileW']]) { const hp = group(ST, x, 0, z, R() * 6); mesh(lump(0.5, 2, [1.1 * s, 0.5 * s, 0.9 * s], 700 + x, (c, nx, ny) => c.set('#c8b688').lerp(col('#e6d9b0'), 0.5 + 0.5 * ny + (R() - 0.5) * 0.2), 0.14), vcMat({ roughness: 1 }), 0, 0.08, 0, hp);
    hp.add(mesh(strands(280, 800 + x, (r) => { const a = r() * 6.28, d = r() * 0.5 * s; return [cos(a) * d, 0.12 + r() * 0.12 - d * 0.1, sin(a) * d, 0.28, (r() - 0.5) * 1.5, r() * 6.28, (r() - 0.5) * 1.5]; }), STRAW_M, 0, 0, 0)); ob(nm, x, z, 0.55, 0.3); }
  { const Z = 2.0; const post = (x, h = 0.98) => { bx(0.11, h, 0.11, oak, x, h / 2, Z, ST, { vertical: true, ry: R() * 0.4 }).rotation.z = (R() - 0.5) * 0.04; };
    for (const [a, b] of [[-5, -1.2], [1.2, 5]]) { const n = Math.round(abs(b - a) / 1.27); for (let i = 0; i <= n; i++) post(a + (b - a) * i / n); for (const y of [0.46, 0.84]) { const r = bx(b - a, 0.075, 0.05, oakD, (a + b) / 2, y, Z + 0.07, ST, { texel: 1.0, off: [R(), R()] }); r.rotation.z = (R() - 0.5) * 0.015; } obBox(`fence${a}`, a - 0.06, Z - 0.07, b + 0.06, Z + 0.1, 0.98); }
    ob('gatePostE', 1.2, Z, 0.08, 1); ob('gatePostW', -1.2, Z, 0.08, 1);
    const lw = lanternMesh(ST, -1.2, 1.16, Z + 0.17, { s: 0.85 }); lw.g.rotation.y = 0; rod([-1.2, 1.46, Z + 0.05], [-1.2, 1.46, Z + 0.17], 0.012, iron, ST); // a small lantern on the gate's west post
    S.gatePostLantern = lw; }

  // ---------------------------------------------------------------- lanterns: two fixed on the back posts, the hook on the lintel
  const LW = [-2.1, 2.1].map((x) => { const l = lanternMesh(G, x, 1.5, -7.45, { s: 1 }); rod([x, 1.72, -7.5], [x, 1.72, -7.45], 0.01, iron, G); const pl = new THREE.PointLight('#ffe8c8', 0.75, 2.4, 2.0); pl.position.set(x, 1.62, -7.3); G.add(pl); return { ...l, pl }; });
  { // lantern hook on the lintel: a short chain from the beam and an iron hook
    const hk = group(ST, 1.6, 0, -3.5); for (let i = 0; i < 6; i++) { const lk = torus(0.014, 0.0045, iron, 0, 2.26 - i * 0.085, 0, hk, PI * 2, 8); lk.rotation.y = i % 2 ? PI / 2 : 0; lk.scale.set(1, 1.5, 1); }
    torus(0.04, 0.007, iron, 0, 1.76, 0, hk, PI * 1.35, 12).rotation.z = PI * 0.15; rod([1.6, 1.8, -3.5], [1.6, 1.74, -3.5], 0.007, iron, ST); }

  // ---------------------------------------------------------------- light props and glows
  const fill = new THREE.PointLight('#ffffff', 0.55, 9, 1.4); fill.position.set(0, 2.0, -5.6); G.add(fill); // soft near-white fill so the interior reads at night
  const hayGlow = glow(G, 0, 0.84, -6.3, 2.2, '#fff4e0', 0); hayGlow.scale.set(2.4, 1.1, 1);
  const mangerLight = new THREE.PointLight('#fffaf0', 0, 3.2, 1.8); mangerLight.position.set(0, 1.1, -6.0); G.add(mangerLight);
  const halo = glow(G, -0.3, 0.9, -6.52, 1.1, '#fff6dc', 0); halo.name = 'manger58_halo'; S.halo = halo; // soft halo behind the baby's head (west end)

  // props the stage places and the set drives: Joseph's hand lantern, the manger hay, the linen cloth, the gate leaf
  const prop = (name, x, y, z, ry = 0) => { const g = group(G, x, y, z, ry); g.name = `manger58_${name}`; S.props[name] = { group: g }; return S.props[name]; };
  { const p = prop('lanternJoseph', 1.6, 1.70, -3.5); const l = lanternMesh(p.group, 0, -0.35, 0, { s: 1, handle: true, lit: 1 }); p.light = new THREE.PointLight('#ffe8c8', 0.7, 2.4, 2.0); p.light.position.set(0, -0.2, 0); p.group.add(p.light); p.group.light = p.light; p.lit = l.set; p.glass = l.glass; p.handleTop = 0; }
  { const p = prop('hayManger', 0, 0.5, -6.3); const g = p.group;
    mesh(lump(0.5, 3, [1.0, 0.42, 0.42], 91, (c, nx, ny, nz) => c.set('#cdb986').lerp(col('#ecdfb4'), clamp(0.35 + 0.4 * ny + (R() - 0.5) * 0.3)), 0.12), vcMat({ roughness: 1 }), 0, 0.03, 0, g);
    g.add(mesh(strands(650, 93, (r) => { const u = r() * 6.28, d = sqrt(r()); const x = cos(u) * d * 0.5, z = sin(u) * d * 0.2; const y = 0.2 * (1 - d * d * 0.7); return [x, y - 0.03 + r() * 0.05, z, 0.22, (r() - 0.5) * 1.4 + (z > 0.1 ? 0.4 : 0), r() * 6.28, (r() - 0.5) * 1.4]; }), STRAW_M, 0, 0, 0)).castShadow = false;
    p.level = (k) => { g.scale.y = 0.55 + 0.45 * clamp(k); }; p.level(1); }
  { const p = prop('linenCloth', 0, 0, -6.3); const g = p.group; // a small folded woven cloth over the south rim only: 8 mm thick, a few cm hang each side, rim top 0.625, hay top 0.70 stays clear (inner flap ends z 0.232, hay reaches z 0.2)
    const X = 0.30, W = 0.40; // clear of the baby's west end
    bx(W, 0.008, 0.108, mat.weave, X, 0.634, 0.275, g, { texel: 0.3 });                                   // over the rim top (rim top 0.625)
    const out = bx(W, 0.075, 0.008, mat.weave, X, 0.594, 0.3245, g, { texel: 0.3 }); out.rotation.x = 0.05; // outer hang, 7 cm
    const inn = bx(W, 0.04, 0.008, mat.weave, X, 0.616, 0.2325, g, { texel: 0.3 }); inn.rotation.x = -0.05;   // inner fold, 4 cm
    bx(W, 0.007, 0.009, M('#b49c70'), X, 0.620, 0.3255, g); bx(W, 0.007, 0.009, M('#b49c70'), X, 0.585, 0.3255, g);   // two woven stripes on the hang
    for (let i = 0; i < 6; i++) bx(0.006, 0.014, 0.004, M('#e4d6b4'), X - W / 2 + 0.012 + i * 0.015, 0.557, 0.3285, g); }  // fringe tassels
  const gate = prop('gateLeaf', 1.2, 0, 2.0); gate.closed = 0; gate.openAngle = -rad(105);
  { const g = gate.group; // local -x is the leaf: hinge at the origin, 2.3 m, 0.9 high, opening inward (north) to heading 165 (a leaf at 30 deg would block the path)
    for (const y of [0.18, 0.5, 0.82]) bx(2.3, 0.075, 0.05, oakD, -1.2, y, 0.07, g, { texel: 1.0, off: [y, 0] }); for (const x of [-0.1, -2.3]) bx(0.09, 0.95, 0.07, oak, x, 0.47, 0.07, g, { vertical: true });
    bx(0.05, 0.05, 2.5, oakD, -1.2, 0.5, 0.07, g, { texel: 1.0 }).rotation.set(0, 0, 0); rod([-2.3, 0.2, 0.1], [-0.1, 0.82, 0.1], 0.026, oakD, g, 6); for (const y of [0.25, 0.75]) bx(0.12, 0.04, 0.02, iron, -0.06, y, 0.11, g); }

  // ---------------------------------------------------------------- near village (V0): three sandstone houses with wooden doors, small warm windows, a door-post lantern
  const nearGlass = []; const dimGlass = new THREE.MeshStandardMaterial({ color: '#d8c9a0', roughness: 0.3, emissive: '#e0a860', emissiveIntensity: 0.3 });
  const houses = [{ x: -10.5, z: 11.5, w: 3.0, d: 3.0, h: 2.7, ry: 143 }, { x: -13.5, z: 8.5, w: 3.4, d: 3.0, h: 2.9, ry: 83 }, { x: -14.3, z: 13.6, w: 3.0, d: 3.0, h: 2.6, ry: 118 }];
  const door = (g, x, w, h, side = 0) => { bx(w + 0.18, h + 0.1, 0.16, oakD, x, (h + 0.1) / 2, 0.02, g, { vertical: true }); bx(w, h, 0.06, mat.plank, x, h / 2, 0.08, g, { texel: 1.0, vertical: true, off: [0, 0] }); bx(0.03, 0.2, 0.03, iron, x + w * 0.35, h * 0.5, 0.13, g); bx(0.9, 0.12, 0.5, mat.sand, x, 0.06, 0.3, g, { texel: 1.0 }); };
  const windowBox = (g, x, y, glassMat, w = 0.42, h = 0.56) => { bx(w + 0.14, h + 0.14, 0.1, oakD, x, y, 0.03, g); bx(w, h, 0.05, dark, x, y, 0.07, g); const p = mesh(new THREE.PlaneGeometry(w * 0.86, h * 0.86), glassMat, x, y, 0.1, g); p.castShadow = false; bx(0.04, h, 0.04, oakD, x, y, 0.11, g); bx(w, 0.04, 0.04, oakD, x, y, 0.11, g);
    for (const s of [-1, 1]) { const sh = bx(w * 0.5, h + 0.08, 0.03, mat.plank, x + s * (w * 0.5 + 0.12), y, 0.12, g, { texel: 0.5 }); sh.rotation.y = -s * 0.5; } };
  houses.forEach((hs, i) => {
    const g = group(ST, hs.x, 0, hs.z, rad(hs.ry)); bx(hs.w, hs.h, hs.d, mat.plaster, 0, hs.h / 2, 0, g, { texel: 1.6, off: [i * 0.3, 0] });
    bx(hs.w + 0.3, 0.16, hs.d + 0.3, mat.sand, 0, hs.h + 0.08, 0, g, { texel: 1.0 }); for (const [px, pz, w, d] of [[0, hs.d / 2 + 0.1, hs.w + 0.3, 0.14], [0, -hs.d / 2 - 0.1, hs.w + 0.3, 0.14], [hs.w / 2 + 0.1, 0, 0.14, hs.d + 0.3], [-hs.w / 2 - 0.1, 0, 0.14, hs.d + 0.3]]) bx(w, 0.22, d, mat.plaster, px, hs.h + 0.27, pz, g, { texel: 1.6 });
    const fg = group(g, 0, 0, hs.d / 2); door(fg, i === 1 ? -0.7 : -0.5, 0.86, 1.85);
    const w1 = new THREE.MeshStandardMaterial({ color: '#f3dfae', roughness: 0.3, emissive: '#ffc470', emissiveIntensity: 1.5 }); nearGlass.push(w1); windowBox(fg, i === 1 ? 0.75 : 0.85, 1.55, w1, 0.4, 0.5);
    windowBox(fg, 1.25 - i * 0.1, 1.5, dimGlass, 0.34, 0.44);
    const sg = group(g, hs.w / 2, 0, 0); sg.rotation.y = PI / 2; windowBox(sg, 0.4, 1.55, dimGlass, 0.34, 0.44);
    if (i === 0) { const pr = group(g, 0.9, 0, hs.d / 2 + 0.45); bx(0.09, 1.55, 0.09, oak, 0, 0.775, 0, pr, { vertical: true }); rod([0, 1.5, 0], [-0.3, 1.5, 0.0], 0.012, iron, pr); const l = lanternMesh(pr, -0.3, 1.18, 0, { s: 0.8 }); S.doorLantern = l; ob('doorPost', hs.x + 0.9 * cos(rad(hs.ry)) + (hs.d / 2 + 0.45) * sin(rad(hs.ry)), hs.z - 0.9 * sin(rad(hs.ry)) + (hs.d / 2 + 0.45) * cos(rad(hs.ry)), 0.1, 1.6); }
    if (i === 1) { cyl(0.2, 0.17, 0.5, M('#9c6a45', { roughness: 0.7 }), -0.6, hs.h + 0.5, hs.d / 2 - 0.35, g, 14); }
    if (i === 2) { bx(1.2, 0.9, 1.0, mat.plaster, 0.5, hs.h + 0.55, -0.4, g, { texel: 1.6 }); }
    const c = abs(sin(rad(hs.ry))), s2 = abs(cos(rad(hs.ry))); const ex = hs.w / 2 * c + hs.d / 2 * s2 + 0.2, ez = hs.w / 2 * s2 + hs.d / 2 * c + 0.2; // conservative axis-aligned box
    obBox(`house${i + 1}`, hs.x - ex, hs.z - ez, hs.x + ex, hs.z + ez, hs.h);
  });

  // ---------------------------------------------------------------- far Bethlehem (V1): 32 houses on the rise, 2 towers, lit windows; W4-W6 are the brightest three
  const farWin = { geo: new THREE.PlaneGeometry(0.46, 0.62), list: [] };
  let farHouses; const farBright = [];
  { const list = []; const R2 = rnd(1224); const toward = atan2(-VILLAGE.x, -VILLAGE.z); // heading from the village centre toward the origin
    const rows = [[15, 14, 0.5], [11, 11, 1.0], [7.2, 7, 1.5]]; let w = 0;
    for (const [rr, n, lift] of rows) for (let i = 0; i < n; i++) { const a = toward + (i / (n - 1) - 0.5) * rad(150) + (R2() - 0.5) * 0.12; const x = VILLAGE.x + sin(a) * rr, z = VILLAGE.z + cos(a) * rr;
      const sx = 3 + R2() * 2.4, sz = 3 + R2() * 2.2, sh = 2.4 + R2() * 2.4 + lift * 0.6; const y = ground58(x, z); const ry = atan2(-x, -z) + (R2() - 0.5) * 0.4; list.push({ x, y, z, sx, sy: sh, sz, ry, c: col('#cdb78e').lerp(col('#e2d1a8'), R2()).multiplyScalar(0.85 + R2() * 0.2) }); }
    farHouses = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', map: T.plaster, roughness: 1, emissive: '#33405e', emissiveIntensity: 0.55 }), list.length); const q = new THREE.Object3D();
    list.forEach((h, i) => { q.position.set(h.x, h.y + h.sy / 2 - 0.05, h.z); q.rotation.set(0, h.ry, 0); q.scale.set(h.sx, h.sy, h.sz); q.updateMatrix(); farHouses.setMatrixAt(i, q.matrix); farHouses.setColorAt(i, h.c);
      const nW = 1 + floor(R2() * 3); for (let k = 0; k < nW; k++) { const lx = (k - (nW - 1) / 2) * 1.1 + (R2() - 0.5) * 0.3, ly = h.sy * (0.45 + R2() * 0.25); const p = V(lx, ly - h.sy / 2, h.sz / 2 + 0.03); const m4 = new THREE.Matrix4().compose(V(h.x, h.y + h.sy / 2 - 0.05, h.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, h.ry, 0)), V(1, 1, 1)); p.applyMatrix4(m4);
        farWin.list.push({ p, ry: h.ry, big: 0, house: i }); } });
    G.add(farHouses);
    // towers: round, with a small cone cap
    for (const [x, z, r, h] of [[VILLAGE.x + 2, VILLAGE.z - 1, 1.5, 9.5], [VILLAGE.x - 5, VILLAGE.z + 2, 1.1, 7.5]]) { const y = ground58(x, z); const tg = group(G, x, y, z); const tw = cyl(r, r * 1.08, h, mat.plaster, 0, h / 2, 0, tg, 18); cyl(r * 1.25, r * 1.2, 0.5, mat.sand, 0, h + 0.1, 0, tg, 18); mesh(new THREE.ConeGeometry(r * 1.2, r * 1.6, 18), M('#8a6a4e', { roughness: 0.9 }), 0, h + 1.05, 0, tg); tw.castShadow = false; }
    // pick the three windows nearest the village centre as W4-W6 (the brightest), larger; others dim
    const order = farWin.list.map((f, i) => [hypot(f.p.x - VILLAGE.x, f.p.z - VILLAGE.z) + (f.p.y < 4 ? 40 : 0), i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((a) => a[1]); for (const i of order) { farWin.list[i].big = 1; farBright.push(i); }
    const wm = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: THREE.DoubleSide }); farWin.mesh = new THREE.InstancedMesh(farWin.geo, wm, farWin.list.length); farWin.mesh.frustumCulled = false;
    farWin.list.forEach((f, i) => { q.position.copy(f.p); q.rotation.set(0, f.ry, 0); q.scale.setScalar(f.big ? 2.0 : 1); q.updateMatrix(); farWin.mesh.setMatrixAt(i, q.matrix); farWin.mesh.setColorAt(i, col('#7a6038')); }); G.add(farWin.mesh);
    farWin.glows = farBright.map((i) => glow(G, farWin.list[i].p.x, farWin.list[i].p.y, farWin.list[i].p.z, 6, '#ffd9a0', 0.4)); }

  // ---------------------------------------------------------------- trees: four different olives, three different date palms
  const barkC = (c, u, a, i) => c.set('#76664f').lerp(col('#4f4232'), 0.5 + 0.5 * sin(a * 3 + i * 0.7)).multiplyScalar(0.9 + 0.2 * u);
  const barkM = vcMat({ roughness: 1 }); const treeG = group(G);
  const olive = (x, z, o) => { const og = group(treeG, x, ground58(x, z), z); const Ro = rnd(o.seed); const crown = [];
    for (let k = 0; k < o.trunks; k++) { const az = (k / o.trunks) * PI * 2 + o.az, lean = o.lean * (0.6 + 0.8 * Ro()), twist = o.twist * (k % 2 ? -1 : 1); const pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(V(cos(az) * lean * u * u * 1.4 + cos(u * 5 + k) * 0.12 * twist * u, o.H * 0.55 * u * (1 - 0.08 * u), sin(az) * lean * u * u * 1.4 + sin(u * 5 + k * 2) * 0.12 * twist * u)); }
      const r0 = o.r0 * (1 - k * 0.12); og.add(mesh(tubeGeo(pts, (u, a) => r0 * (1 - 0.62 * u) * (1 + 0.1 * sin(a * 3 + u * 9 + k) * (1 - u) + (u < 0.1 ? 0.5 * (0.1 - u) * 10 * 0.3 : 0)), barkC, 9), barkM, 0, 0, 0)); crown.push(pts[12].clone());
      if (o.hollow && k === 0) { const pts2 = pts.slice(4, 11).map((p, i) => p.clone().add(V(0.05 * i, 0, 0))); og.add(mesh(tubeGeo(pts2, () => 0.07, barkC, 6), barkM, 0, 0, 0)); } }
    const base = col('#9bb084'), alt = col('#7a9669'), lite = col('#c4d2ad');
    const blob = (cx, cy, cz, r, sc, s) => og.add(mesh(lump(r, 2, sc, s, (c, nx, ny, nz, i) => c.copy(base).lerp(alt, 0.5 + 0.5 * sin(nx * 4 + nz * 3 + s)).lerp(lite, clamp(0.25 + 0.5 * ny) * 0.55).multiplyScalar(0.85 + 0.2 * ((i * 7919) % 13) / 13), 0.2), vcMat({ roughness: 0.95, emissive: '#3a4d38', emissiveIntensity: 0.5 }), cx, cy, cz));
    crown.forEach((c, k) => { for (let j = 0; j < o.blobs; j++) { const a = Ro() * PI * 2, d = o.spread * (0.3 + 0.7 * Ro()); blob(c.x + cos(a) * d, o.H * (0.66 + 0.2 * Ro()) + (c.y - o.H * 0.55) * 0.5, c.z + sin(a) * d, o.cr * (0.7 + 0.5 * Ro()), [1 + Ro() * 0.3, 0.55 + Ro() * 0.2, 1 + Ro() * 0.3], o.seed + k * 30 + j); } });
    og.rotation.y = o.ry || 0; og.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(o.name, x, z, o.r0 + 0.1, 4);
  };
  olive(-6.0, 2.8, { name: 'olive1', seed: 11, H: 4.6, trunks: 2, lean: 0.9, twist: 1.4, az: 0.6, r0: 0.26, blobs: 5, spread: 1.4, cr: 1.15 });
  olive(6.0, 1.0, { name: 'olive2', seed: 12, H: 3.8, trunks: 3, lean: 0.7, twist: 2.0, az: 2.0, r0: 0.22, blobs: 4, spread: 1.2, cr: 1.0 });
  olive(-7.5, -9.5, { name: 'olive3', seed: 13, H: 5.0, trunks: 1, lean: 1.2, twist: 1.0, az: 4.2, r0: 0.34, blobs: 9, spread: 1.7, cr: 1.3, hollow: true });
  olive(7.5, -9.5, { name: 'olive4', seed: 14, H: 3.5, trunks: 2, lean: 1.4, twist: 2.4, az: 5.0, r0: 0.28, blobs: 6, spread: 1.6, cr: 1.1 });

  const palm = (x, z, o) => { const pg = group(treeG, x, ground58(x, z), z); const Rp = rnd(o.seed); const pts = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16; const lat = o.lean * u ** 1.7; pts.push(V(cos(o.az) * lat - sin(o.az) * o.sway * sin(u * PI * 1.2), o.H * u, sin(o.az) * lat + cos(o.az) * o.sway * sin(u * PI * 1.2))); }
    pg.add(mesh(tubeGeo(pts, (u, a) => o.r0 * (1 - 0.4 * u) * (1 + 0.35 * exp(-u * 18)) * (1 + 0.05 * cos(u * o.H * 14)), (c, u, a, i) => c.set('#8d7955').lerp(col('#5e5039'), 0.45 + 0.45 * sin(u * o.H * 14)).multiplyScalar(0.9 + 0.2 * sin(a * 2)), 10), barkM, 0, 0, 0));
    const top = pts[16].clone(); const pos = [], cl = [];
    const tri = (a, b, c, ca, cb, cc) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); cl.push(...ca, ...cb, ...cc); };
    const fronds = (n, L, pitch0, droop, skirt) => { for (let f = 0; f < n; f++) { const az = f / n * PI * 2 + Rp() * 0.5, Lf = L * (0.8 + 0.4 * Rp()), p0 = pitch0 + (Rp() - 0.5) * 0.35; const h = V(cos(az), 0, sin(az));
      const P = (s) => top.clone().addScaledVector(h, Lf * s * cos(p0)).add(V(0, Lf * (s * sin(p0) - droop * s * s), 0)); const g0 = skirt ? col('#7e6e3e') : col('#4d7433').lerp(col('#6f9a3e'), Rp() * 0.6), g1 = skirt ? col('#a08a50') : col('#8aaa4c'); const NL = 20;
      for (let k = 1; k < NL; k++) { const s = k / NL, s2 = (k + 1) / NL; const p = P(s), pn = P(s2), Tn = pn.clone().sub(p).normalize(); const Sd = Tn.clone().cross(V(0, 1, 0)).normalize(); const ll = Lf * 0.23 * sin(PI * (0.05 + 0.95 * s)) ** 0.7; const c0 = g0.clone().lerp(g1, s);
        for (const sg of [-1, 1]) { const a = 0.5 + 0.55 * s + (skirt ? 0.5 : 0); const v = Sd.clone().multiplyScalar(sg * cos(a) * ll).add(V(0, -sin(a) * ll, 0)).addScaledVector(Tn, ll * 0.42); const w = (s2 - s) * Lf * 0.8; tri(p.clone().addScaledVector(Tn, -w * 0.2), p.clone().addScaledVector(Tn, w), p.clone().add(v), [c0.r, c0.g, c0.b], [c0.r, c0.g, c0.b], [c0.r * 0.8, c0.g * 0.85, c0.b * 0.7]); }
        const mw = 0.018 * Lf / 3; const sdv = Sd.clone().multiplyScalar(mw); const mc = [0.62, 0.62, 0.4]; tri(p.clone().sub(sdv), p.clone().add(sdv), pn.clone().sub(sdv), mc, mc, mc); tri(p.clone().add(sdv), pn.clone().add(sdv), pn.clone().sub(sdv), mc, mc, mc); } } };
    fronds(o.fronds, o.L, 0.9, 1.2, false); fronds(Math.round(o.fronds * 0.55), o.L * 0.8, 0.18, 1.0, false); if (o.skirt) fronds(7, o.L * 0.9, -0.15, 0.7, true);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    pg.add(mesh(g, vcMat({ side: THREE.DoubleSide, roughness: 0.8 }), 0, 0, 0));
    if (o.dates) { const dm = M('#9b5d2e', { roughness: 0.6 }); for (let k = 0; k < 44; k++) { const a = k * 2.4, rr = 0.1 + (k % 5) * 0.035; ball(0.045, dm, top.x + cos(a) * rr, top.y - 0.15 - (k % 7) * 0.07, top.z + sin(a) * rr, pg, [1, 1.3, 1], 7, 5); } }
    pg.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(o.name, x, z, o.r0 + 0.08, 8);
  };
  palm(5.5, 6.5, { name: 'palm1', seed: 21, H: 7.2, lean: 1.6, sway: 0.35, az: 2.2, r0: 0.3, fronds: 14, L: 3.3, dates: true });
  palm(-11.5, 13.8, { name: 'palm2', seed: 22, H: 6.2, lean: 2.3, sway: -0.5, az: 0.4, r0: 0.27, fronds: 11, L: 2.9, skirt: false });
  palm(-16, 10, { name: 'palm3', seed: 23, H: 8.0, lean: 0.9, sway: 0.7, az: 5.1, r0: 0.31, fronds: 16, L: 3.6, dates: true, skirt: true });

  // ---------------------------------------------------------------- the path's stones are drawn; bake the static kit; Bethlehem's lamp glows
  bake(ST, G);

  // ---------------------------------------------------------------- the star beam, the pools of light, sparkles
  const beamU = { op: { value: 0 } };
  const A = STAR.clone().add(V(0, -0.3, 0)), B = V(0, 0.05, -1.4), dir = A.clone().sub(B); const len = dir.length();
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 3.6, len, 36, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, uniforms: beamU,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float op; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.4) * op * smoothstep(0.0, 0.5, vY) * (0.35 + 0.65 * vY); gl_FragColor = vec4(0.93, 0.96, 1.0, a * 0.5); }' }));
  beam.position.copy(B).addScaledVector(dir, 0.5); beam.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); beam.visible = false; beam.frustumCulled = false; G.add(beam);
  const poolM = new THREE.MeshBasicMaterial({ map: GLOW, color: '#eaf1ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
  const yardPool = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), poolM); yardPool.rotation.x = -PI / 2; yardPool.position.set(0, 0.035, -1.2); yardPool.visible = false; G.add(yardPool);
  const roofPool = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 2.8), poolM); roofPool.quaternion.setFromUnitVectors(V(0, 0, 1), nrm.clone()); roofPool.position.set(0, 3.0 + 0.2 * cos(sl) + 0.01, -4.6 + 0.2 * sin(sl) - 0.0); roofPool.visible = false; G.add(roofPool);
  const NSP = 70; const spPos = new Float32Array(NSP * 3), spCol = new Float32Array(NSP * 3), spSeed = [];
  for (let i = 0; i < NSP; i++) spSeed.push({ u: R(), a: R() * 6.28, r: 0.1 + R() * 0.9, ph: R() * 20, sp: 1 + R() * 2.5 });
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
  const sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ map: GLOW, size: 0.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false })); sparkles.frustumCulled = false; sparkles.visible = false; G.add(sparkles);

  // ---------------------------------------------------------------- marks (PLAN.md 2.5) and spare data
  const mk = (x, z, h, extra = {}) => ({ x, z, h, y: ground58(x, z), ...extra });
  S.marks = { MM: mk(-0.90, -6.05, 75), MB: mk(-1.55, -5.55, 75, { seat: 0.42 }), JS: mk(1.55, -5.45, -75, { seat: 0.45 }), JH: mk(1.6, -3.15, 170), JM: mk(0.95, -6.0, -75), JF: mk(1.2, -3.9, 0), LB: mk(-2.6, -4.6, 60), C1: mk(2.85, -7.15, -70), C2: mk(2.35, -6.9, -80),
    MARY0: mk(-2.7, 5.4, 130), JOSEPH0: mk(-2.2, 4.6, 130), LAMB0: mk(-9.5, -3.2, 90), GATE: mk(0, 2.6, 180), BABY: { x: -0.3, y: 0.74, z: -6.3, h: 0 }, HOOK: { x: 1.6, y: 1.70, z: -3.5, h: 0 } };

  // ---------------------------------------------------------------- song time: everything that changes
  const gold = col('#ffd9a0'); const winOut = CUES.windowsOut; const farTmp = col('#000'); let lastFar = '';
  S.update = (t) => {
    const sk = skyAt(t); skyU.top.value.copy(sk.top); skyU.mid.value.copy(sk.mid); skyU.hor.value.copy(sk.horizon);
    starU.op.value = sk.stars * 0.9; starU.time.value = t; moonM.opacity = 0.92 * sk.moon; moonGlow.material.opacity = 0.28 * sk.moon;
    ridgeMat.color.setScalar(1);
    cloudList.forEach((c, i) => { const d = t * (0.06 + i * 0.015); c.g.position.set(c.x - sin(c.a) * d, c.g.position.y, c.z + cos(c.a) * d); }); puffM.opacity = 0.34 + 0.16 * sk.moon * 0.5;
    // the Star: faint from the start, blazes at 33.5 (pop, then a steady slow breath), a longer ray fan once the beam comes
    const blaze = up(t, CUES.starBlaze, 0.6), pop = sin(PI * clamp((t - CUES.starBlaze) / 1.2)), joseph = up(t, 168.16, 0.8) * (1 - up(t, 176, 2)), burst = sin(PI * clamp((t - 102.56) / 1.5)), bm = up(t, CUES.beam, 2.0), breath = sin(t * 1.7) * 0.5 + 0.5;
    raysS.material.opacity = 0.2 + 0.8 * blaze * (0.9 + 0.1 * breath); raysS.scale.setScalar(2.2 + 7.8 * blaze * (1 + 0.1 * joseph) + 2.0 * pop + 3.0 * bm + 1.6 * burst + 0.25 * breath * blaze);
    haloS.material.opacity = 0.25 + 0.5 * blaze; haloS.scale.setScalar(2.2 + 3.2 * blaze + 1.4 * bm + 0.5 * pop); coreS.material.opacity = 0.7 + 0.3 * blaze; coreS.scale.setScalar(0.7 + 1.1 * blaze + 0.5 * pop + 0.5 * burst + 0.12 * joseph);
    // the beam, pools and sparkles from 233.7
    beam.visible = bm > 0.001; beamU.op.value = bm; poolM.opacity = 0.5 * bm; yardPool.visible = roofPool.visible = bm > 0.001; sparkles.visible = bm > 0.001;
    if (sparkles.visible) { for (let i = 0; i < NSP; i++) { const s = spSeed[i]; const u = (s.u + t * 0.015 * s.sp) % 1; // u 0 at the star, 1 at the yard
        const along = A.clone().lerp(B, u); const r2 = (0.18 + 3.42 * u) * s.r; spPos[i * 3] = along.x + cos(s.a + t * 0.2) * r2; spPos[i * 3 + 1] = along.y; spPos[i * 3 + 2] = along.z + sin(s.a + t * 0.2) * r2 * 0.8;
        const tw = max(0, sin(t * s.sp * 2 + s.ph)) ** 3 * bm * (u < 0.1 ? u * 10 : 1) * (u > 0.9 ? (1 - u) * 10 : 1); spCol[i * 3] = spCol[i * 3 + 1] = spCol[i * 3 + 2] = tw; }
      spGeo.attributes.position.needsUpdate = true; spGeo.attributes.color.needsUpdate = true; }
    // hay glow near the manger: soft from 36, stronger at 203.6, full at 233.7 (white light; warmth only on the hay)
    const hay = 0.35 * up(t, CUES.hayGlow, 2.0) + 0.3 * up(t, CUES.hayPulse, 1.5) + 0.12 * up(t, CUES.beam, 1.5) + 0.12 * up(t, 240.72, 1.5) + 0.04 * sin(t * 2.3);
    hayGlow.material.opacity = 0.3 * hay; mangerLight.intensity = 1.0 * hay;
    // halo behind the baby's head: when the baby lies in the manger (it is in Mary's arms 152-210), brighter in the blessing
    const lying = up(t, 31.7, 1.2) * (1 - up(t, CUES.babyUp - 1.5, 1.2)) + up(t, CUES.babyDown, 1.5);
    halo.material.opacity = clamp(lying) * (0.3 + 0.1 * up(t, CUES.hayPulse, 2) + 0.12 * bm + 0.5 * up(t, 240.72, 1.48) * (1 - up(t, 250, 15) * 0.4) + 0.02 * sin(t * 1.9));
    // fixed lanterns and Joseph's lantern: a slow breathing flame
    LW.forEach((l, i) => { const f = 1 + 0.04 * sin(t * 5.3 + i * 2) + 0.03 * sin(t * 8.1 + i); l.pl.intensity = 0.75 * f; l.glowS.material.opacity = 0.32 * f; l.glass.emissiveIntensity = 1.6 * f; });
    if (S.props.lanternJoseph) { const f = 1 + 0.04 * sin(t * 6.1) + 0.03 * sin(t * 9.3); S.props.lanternJoseph.light.intensity = 0.7 * f; S.props.lanternJoseph.glass.emissiveIntensity = 1.6 * f; }
    // gate leaf: closed until 10.5, open inward by 11.5 (heading 165), stays open
    gate.group.rotation.y = gate.openAngle * smooth((t - CUES.gateOpen) / (CUES.gateDone - CUES.gateOpen));
    // village windows: W1-W3 (near houses) and W4-W6 (far, brightest) go dark one by one; the rest stay dim
    nearGlass.forEach((g, i) => { const k = 1 - up(t, winOut[i], 0.5); g.emissiveIntensity = 1.5 * k; });
    const key = [3, 4, 5].map((i) => (t >= winOut[i] ? '0' : t >= winOut[i] - 0.5 ? '1' : '2')).join('');
    if (key !== lastFar) { lastFar = key; farBright.forEach((wi, j) => { const k = 1 - up(t, winOut[3 + j], 0.5); farTmp.set('#1a2133').lerp(gold.clone().lerp(col('#fff0c8'), 0.35), k); farWin.mesh.setColorAt(wi, farTmp); farWin.glows[j].material.opacity = 0.4 * k; }); farWin.mesh.instanceColor.needsUpdate = true; }
    if (!S.firstDim) { S.firstDim = true; farWin.list.forEach((f, i) => { if (!f.big) farWin.mesh.setColorAt(i, col(i % 3 ? '#6e5732' : '#5a4a2e')); }); farWin.mesh.instanceColor.needsUpdate = true; }
  };
  S.update(0);
  return S;
}
