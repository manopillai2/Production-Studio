// Episode 60 "Ringa Ringa Little Roses": Granny Rose's garden of PLAN.md "Set" (lawn disc, six rose bushes, bench with apron, hedge ring with an open gate,
// cottage, varied blossom trees, patchwork hills, blue-white sky). Opt-in (setting.rose60). Copy patterns of Xmas57Set.js / Manger58Set.js; never edit them.
// Everything that changes is a pure function of song time (update(t)); update() never moves, shows or hides a prop GROUP the stage owns.
// Metres, y up, +x east, +z south (main camera side), heading 0 faces +z, 90 = +x. Ring centre C = (-0.60, 0, -0.70). Light stays white (SCENE-02):
// colour lives in the surfaces only; the set adds no lights (the direction supplies the D1 presets of PLAN-C).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TEX } from './Rose60Tex.js';
import { buildButterflies, ROSE, REST, SUN as SUN_DIR } from './Rose60Butterfly.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const up = (t, a, len = 0.35) => smooth((t - a) / len);
const rad = (d) => d * PI / 180;
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

export const SUN = SUN_DIR;
export const C = { x: -0.60, z: -0.70 };
/** song-time cues (PLAN-C 4c / hooks) */
export const CUES = { dew: [11.12, 94.32], rainbowIn: [0.5, 1.5], rainbowOut: [300, 301], rainbowMax: 0.55, colours: 76.14 }; // the rainbow stays in the sky for the whole film

// ------------------------------------------------------------------ sky: blue-white, top #7FB0EE horizon #EAF2FF; the same all film
const SKY = { top: '#7FB0EE', mid: '#B9D4F4', hor: '#EAF2FF' };
export function skyAt() { return { top: col(SKY.top), mid: col(SKY.mid), horizon: col(SKY.hor) }; }

// ------------------------------------------------------------------ terrain: flat garden (r < 16), patchwork hills beyond
const hillN = (x, z) => 0.5 + 0.3 * sin(x * 0.021 + 1.1) * cos(z * 0.026 - 0.4) + 0.2 * sin(x * 0.052 - z * 0.041 + 0.7);
export function ground60(x, z) {
  const d = hypot(x, z); if (d <= 16) return 0;
  return smooth((d - 16) / 80) * 14 * hillN(x, z);
}

// ------------------------------------------------------------------ primitives (copies of the Manger58Set helpers)
const MATS = new Map();
function M(color, o = {}) { const key = color + JSON.stringify(o); if (!MATS.has(key)) MATS.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o })); return MATS.get(key); }
const tm = (map, o = {}) => new THREE.MeshStandardMaterial({ map, color: '#ffffff', roughness: 0.92, metalness: 0, ...o });
const vcMat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m; };
const ball = (r, mat, x, y, z, parent, sc, ws = 12, hs = 8) => { const m = mesh(new THREE.SphereGeometry(r, ws, hs), mat, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
const cyl = (r0, r1, h, mat, x, y, z, parent, seg = 12) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent);
const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
function rod(a, b, r, mat, parent, seg = 6) { const A = V(...a), B = V(...b), d = B.clone().sub(A); const m = cyl(r, r, d.length(), mat, 0, 0, 0, parent, seg); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
/** box whose uvs follow its real size: one texture tile = `texel` metres */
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
/** lumpy displaced ball with vertex colours (tree crowns, hedge blobs, foliage domes) */
function lump(r, detail, sc, seed, colorFn, amp = 0.16) {
  let g = new THREE.IcosahedronGeometry(r, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const P = g.attributes.position; const R = rnd(seed); const ph = [R() * 9, R() * 9, R() * 9];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const q = 1 + amp * (sin(x / r * 3.1 + ph[0]) * sin(y / r * 2.7 + ph[1]) + 0.6 * sin(z / r * 4.3 + ph[2]) * cos(x / r * 2.3)); P.setXYZ(i, x * q * sc[0], y * q * sc[1], z * q * sc[2]); }
  g.computeVertexNormals(); const cc = new THREE.Color(); const P2 = g.attributes.position; const a = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { colorFn(cc, P2.getX(i) / (r * sc[0]), P2.getY(i) / (r * sc[1]), P2.getZ(i) / (r * sc[2]), i); a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.count * 2), 2)); return g;
}
const withColor = (g, shadeV) => { const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = typeof shadeV === 'function' ? shadeV(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)) : shadeV; a[i * 3] = a[i * 3 + 1] = a[i * 3 + 2] = s; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

// ------------------------------------------------------------------ rose parts (shared geometry, instanced per bush)
/** a rose bloom of radius 1 (grey-shaded, tinted per instance): outer cup, two inner cups, a core; 5-lobed petals */
function bloomGeo() {
  const parts = []; const cup = (r, sy, y, shadeV, lobes, ph, thStart) => {
    const g = new THREE.SphereGeometry(r, 14, 6, 0, PI * 2, thStart, PI - thStart); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); const a = atan2(z, x); const k = 1 + 0.07 * cos(lobes * a + ph); P.setXYZ(i, x * k, P.getY(i) * sy + y, z * k); }
    g.computeVertexNormals(); withColor(g, (px, py) => shadeV * (0.9 + 0.1 * clamp((py - y) / r + 0.6))); parts.push(g);
  };
  cup(1.0, 0.72, 0.0, 0.97, 5, 0.0, PI * 0.30); cup(0.76, 0.82, 0.14, 0.86, 5, 0.6, PI * 0.25); cup(0.54, 0.9, 0.26, 0.74, 4, 1.2, PI * 0.20); cup(0.32, 0.9, 0.36, 0.6, 3, 0.3, PI * 0.15);
  return mergeGeometries(parts);
}
function budGeo() { const g = new THREE.SphereGeometry(1, 10, 8); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setXYZ(i, P.getX(i) * (0.6 - 0.18 * max(0, y)), y * 1.25, P.getZ(i) * (0.6 - 0.18 * max(0, y))); } g.computeVertexNormals(); return withColor(g, (px, py) => 0.82 + 0.18 * clamp(py)); }
function sepalGeo() { const parts = []; for (let k = 0; k < 4; k++) { const g = new THREE.ConeGeometry(0.28, 0.9, 4); g.translate(0, 0.45, 0); g.rotateZ(0.5); g.rotateY(k * PI / 2); g.translate(0, -0.55, 0); parts.push(g.toNonIndexed()); } const m = mergeGeometries(parts); return m; }
function leafGeo() {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.45, 0.18, 0.5, 0.62, 0, 1); sh.bezierCurveTo(-0.5, 0.62, -0.45, 0.18, 0, 0);
  const g = new THREE.ShapeGeometry(sh, 6); g.rotateX(-PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, abs(P.getX(i)) * -0.35 + 0.0); g.computeVertexNormals(); g.scale(0.085, 0.085, 0.085);
  return withColor(g, (px, py, pz) => 0.75 + 0.25 * clamp(-pz / 0.085));
}

/** the six bushes (PLAN.md "Set"): position, radius, height, rose colour, blooms, buds */
const BUSHES = [
  { id: 'B1', x: -3.03, z: 2.12, r: 0.55, h: 0.95, n: 22, buds: 9, seed: 101 },
  { id: 'B2', x: -2.12, z: -3.03, r: 0.62, h: 1.15, n: 26, buds: 10, seed: 102 },
  { id: 'B3', x: 0.0, z: -3.70, r: 0.72, h: 0.72, n: 18, buds: 8, seed: 103 }, // LOW, the discovery bush
  { id: 'B4', x: 2.12, z: -3.03, r: 0.60, h: 1.00, n: 24, buds: 9, seed: 104 },
  { id: 'B5', x: 3.48, z: -1.27, r: 0.62, h: 0.95, n: 22, buds: 9, seed: 105 },
  { id: 'B6', x: 3.48, z: 1.27, r: 0.62, h: 1.15, n: 30, buds: 12, seed: 106 },
];

// ------------------------------------------------------------------ the set
export function buildRose60() {
  const G = new THREE.Group(); G.name = 'rose60'; const R = rnd(60);
  const ST = new THREE.Group(); // static solid parts, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground60, skyAt, SUN };
  const ob = (name, x, z, r) => S.OBSTACLES.push({ name, x, z, r });
  const obBox = (name, x0, z0, x1, z1) => S.OBSTACLES.push({ name, x0, z0, x1, z1 });
  const T = { lawn: TEX.lawnTex(), ground: TEX.groundTex(), wood: TEX.sageWoodTex(), plaster: TEX.plasterTex(), slate: TEX.slateTex(), stone: TEX.stoneTex(), puff: TEX.puffTex(), glow: TEX.glowTex() };
  T.lawn.repeat.set(3.3, 3.3); T.ground.repeat.set(1, 1);
  const mat = { wood: tm(T.wood), plaster: tm(T.plaster, { roughness: 0.95 }), slate: tm(T.slate, { roughness: 0.85 }), stone: tm(T.stone, { roughness: 0.95 }) };
  const white = M('#F4F7FA', { roughness: 0.7 }), soil = M('#6E5E4C', { roughness: 1 }), brown = M('#6A4C36'), terracotta = M('#C9795A', { roughness: 0.8 }), green = M('#4F8A48');

  // ---------------------------------------------------------------- sky dome, soft clouds, optional rainbow
  const skyU = { top: { value: col(SKY.top) }, mid: { value: col(SKY.mid) }, hor: { value: col(SKY.hor) } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float h = max(normalize(vP).y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, top, smoothstep(0.18, 0.7, h)); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' }));
  sky.renderOrder = -10; sky.frustumCulled = false; G.add(sky);
  // a few soft clouds: each drifts around the sky at 0.05-0.19 deg/s (<= 0.2), a pure function of t
  const puffM = new THREE.SpriteMaterial({ map: T.puff, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.9, color: '#ffffff' });
  const clouds = []; const cloudRoot = group(G);
  for (const [az, el, n, sz, rate] of [[20, 0.20, 5, 46, 0.07], [75, 0.30, 4, 38, 0.12], [140, 0.17, 5, 50, 0.05], [200, 0.27, 4, 40, 0.15], [255, 0.22, 5, 44, 0.09], [315, 0.33, 3, 34, 0.18], [345, 0.16, 4, 42, 0.06], [105, 0.40, 3, 30, 0.1]]) {
    const cg = group(cloudRoot); for (let k = 0; k < n; k++) { const s = new THREE.Sprite(puffM); s.position.set((k - n / 2) * sz * 0.75, (k % 2) * 4 - 2, (R() - 0.5) * 10); s.scale.set(sz * (1.3 + R() * 0.5), sz * 0.55, 1); cg.add(s); }
    clouds.push({ g: cg, az0: rad(az), rate: rad(rate), y: 300 * el });
  }
  const placeClouds = (t) => { for (const c of clouds) { const a = c.az0 + c.rate * t; c.g.position.set(cos(a) * 300, c.y, sin(a) * 300); c.g.lookAt(0, c.y, 0); } };
  // rainbow low in the NW sky (opacity <= .35): fades in 75.6-76.6, out 84-87; bearing about -32 deg from north, 28 deg high
  const bow = group(G); const bowMats = ['#F26B6B', '#F5A25A', '#F6E27A', '#8ED79A', '#7FC3F2', '#A99BEA'].map((c, i) => {
    const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }); const rr = 122 - i * 2.4;
    const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 1.15, 6, 100, PI), m); bow.add(t); t.frustumCulled = false; return m; });
  { const b = rad(-32), D = 260; bow.position.set(D * sin(b), -4, -D * cos(b)); bow.lookAt(0, -4, 0); bow.visible = false; }
  S.rainbow = (t) => clamp(up(t, CUES.rainbowIn[0], CUES.rainbowIn[1] - CUES.rainbowIn[0]) * (1 - up(t, CUES.rainbowOut[0], CUES.rainbowOut[1] - CUES.rainbowOut[0]))) * CUES.rainbowMax;

  // ---------------------------------------------------------------- ground: patchwork hills, one far ridge line, the garden lawn
  { const geo = new THREE.PlaneGeometry(720, 720, 240, 240); geo.rotateX(-PI / 2); const P = geo.attributes.position; const uv = geo.attributes.uv; const c = new Float32Array(P.count * 3); const t = col('#000');
    const patch = ['#7FB45F', '#8FBF63', '#6AA559', '#A5C468', '#C4CF86', '#74B070', '#98C59B', '#B3C783', '#86B25B', '#8FBB75'].map(col);
    const garden = col('#68AB5E');
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i); const d = hypot(x, z); P.setY(i, ground60(x, z) - 0.006); uv.setXY(i, x / 3, z / 3);
      const cx = floor((x + z * 0.35) / 34), cz = floor((z - x * 0.25) / 29); const hsh = abs(sin(cx * 91.7 + cz * 47.3 + 3.1) * 4375.5453) % 1; const hsh2 = abs(sin(cx * 12.9 + cz * 78.2) * 9437.1) % 1;
      t.copy(patch[floor(hsh * patch.length)]).lerp(patch[floor(hsh2 * patch.length)], 0.25).multiplyScalar(0.94 + 0.1 * hsh2);
      t.lerp(garden, 1 - smooth((d - 14) / 36)); // the garden's own meadow green near the hedge, patchwork farther out
      c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b;
    }
    geo.computeVertexNormals(); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: T.ground, vertexColors: true, roughness: 0.96 })); m.receiveShadow = true; G.add(m); }
  { const N = 260, pos = [], colr = [], idx = []; const low = col('#7FA7A8'), cap = col('#A9C8C6');
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = 30 + 16 * (0.55 * sin(a * 4 + 1) + 0.3 * sin(a * 9 + 2.2) + 0.15 * sin(a * 21 + 0.4)); const x = cos(a) * 300, z = sin(a) * 300;
      pos.push(x, -6, z, x, h, z); for (const k of [low, cap]) colr.push(k.r, k.g, k.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }))); }
  // the lawn disc r 3.3 (#5A9E58, red/blue ~1.02) and a mown meadow ring between lawn and hedge
  { const lawn = new THREE.Mesh(new THREE.CircleGeometry(3.3, 72), new THREE.MeshStandardMaterial({ map: T.lawn, color: '#ffffff', roughness: 0.95 })); lawn.rotation.x = -PI / 2; lawn.position.y = 0.003; lawn.receiveShadow = true; G.add(lawn);
    const rim = new THREE.Mesh(new THREE.RingGeometry(3.3, 5.6, 72, 1), new THREE.MeshStandardMaterial({ map: T.lawn, color: '#EEF6E9', roughness: 0.96 })); rim.rotation.x = -PI / 2; rim.position.y = 0.001;
    const uv = rim.geometry.attributes.uv, P = rim.geometry.attributes.position; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 2, P.getY(i) / 2); rim.receiveShadow = true; G.add(rim); }

  // ---------------------------------------------------------------- hedge ring r 5.5 (0.6 high) with the open gate GT (-5.42, 0.95)
  const HR = 5.5; const gateA = atan2(0.95, -5.42); const gapHalf = 0.80 / HR;
  const inGap = (a) => abs(atan2(sin(a - gateA), cos(a - gateA))) < gapHalf + 0.03;
  { const geo = lump(0.5, 2, [1, 1, 1], 71, (c, nx, ny, nz, i) => { c.set('#3F7A4A').lerp(col('#58935A'), clamp(0.3 + 0.5 * ny)).multiplyScalar(0.86 + 0.14 * sin(i * 12.9898 + nx * 7)); }, 0.2);
    const list = []; const N = 118; for (let i = 0; i < N; i++) { const a = i / N * PI * 2; if (inGap(a)) continue; for (const [dr, dy, k] of [[-0.12, 0.0, 0.72], [0.14, -0.02, 0.66]]) { const rr = HR + dr + (R() - 0.5) * 0.06; list.push({ x: cos(a) * rr, z: sin(a) * rr, y: 0.27 + dy + R() * 0.03, s: k * (0.92 + R() * 0.2), a: R() * 6 }); } }
    const im = new THREE.InstancedMesh(geo, vcMat({ roughness: 0.95 }), list.length); const q = new THREE.Object3D(); const cc = col('#fff');
    list.forEach((b, i) => { q.position.set(b.x, b.y, b.z); q.rotation.set(0, b.a, 0); q.scale.set(b.s, b.s * 0.64, b.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); cc.setScalar(0.92 + 0.14 * R()); im.setColorAt(i, cc); });
    im.castShadow = true; im.receiveShadow = true; G.add(im);
    // small blossoms dotted on the hedge (white, pale pink, butter yellow): near-white light, colour only in the surfaces
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 4), M('#ffffff', { roughness: 0.6 }), 190); const fc = ['#FFFFFF', '#FBD3DF', '#F8E27A', '#E9D6F6'].map(col);
    for (let i = 0; i < 190; i++) { let a; do { a = R() * PI * 2; } while (inGap(a)); const rr = HR + (R() - 0.5) * 0.55; const y = 0.5 + R() * 0.12; q.position.set(cos(a) * rr, y, sin(a) * rr); q.rotation.set(0, 0, 0); q.scale.setScalar(0.8 + R() * 0.7); q.updateMatrix(); fl.setMatrixAt(i, q.matrix); fl.setColorAt(i, fc[i % 4]); }
    fl.castShadow = false; G.add(fl);
    // obstacles: a circle every 0.7 m except the gate
    for (let i = 0; i < 49; i++) { const a = i / 49 * PI * 2; if (inGap(a)) continue; ob(`hedge${i}`, cos(a) * HR, sin(a) * HR, 0.42); } }
  // gate posts and the open leaf (swung outward), picket detail
  { const gp = (s) => { const a = gateA + s * (gapHalf + 0.03); return [cos(a) * HR, sin(a) * HR, a]; };
    for (const s of [-1, 1]) { const [x, z, a] = gp(s); bx(0.13, 0.95, 0.13, mat.wood, x, 0.475, z, ST, { vertical: true, ry: -a }); ball(0.075, mat.wood, x, 0.99, z, ST); ob(`gatePost${s < 0 ? 'A' : 'B'}`, x, z, 0.12); }
    const [hx, hz, ha] = gp(1); const lg = group(ST, hx, 0, hz); const out = V(cos(ha), 0, sin(ha)); const tan = V(-sin(ha), 0, cos(ha));
    const dir = out.clone().multiplyScalar(0.94).addScaledVector(tan, 0.34).normalize(); lg.rotation.y = atan2(-dir.z, dir.x);
    const Lw = 1.55; for (let i = 0; i < 9; i++) { const x = 0.12 + i * (Lw - 0.14) / 8; const p = bx(0.09, 0.78 + (i % 2 ? 0 : 0.0), 0.03, mat.wood, x, 0.43, 0, lg, { vertical: true }); p.rotation.z = 0; const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.07, 4), mat.wood); tip.position.set(x, 0.86, 0); tip.rotation.y = PI / 4; tip.castShadow = true; lg.add(tip); }
    for (const y of [0.22, 0.62]) bx(Lw, 0.07, 0.04, mat.wood, Lw / 2, y, -0.02, lg, { texel: 1 });
    S.props.GT = { group: group(G, hx, 0, hz, lg.rotation.y) }; }
  // stepping stones from the gate to (-2.75, -0.05), a few more outside the hedge
  { const pts = [[-9.6, 1.35], [-8.4, 1.25], [-7.2, 1.15], [-6.2, 1.05], [-5.42, 0.95], [-4.95, 0.76], [-4.45, 0.6], [-3.95, 0.45], [-3.5, 0.28], [-3.1, 0.1], [-2.75, -0.05]];
    const sg = new THREE.CylinderGeometry(1, 1.06, 0.03, 9); sg.translate(0, -0.006, 0);
    pts.forEach(([x, z], i) => { const m = mesh(sg, mat.stone, x, 0.003 + 0.0, z, ST); m.scale.set(0.2 + R() * 0.05, 0.1, 0.16 + R() * 0.05); m.rotation.y = R() * 6; m.receiveShadow = true; m.castShadow = false; }); }

  // ---------------------------------------------------------------- bench BN (-3.38, -0.91) heading 75: sage wood, solid front apron; seats at 0.45
  { const bn = group(ST, -3.38, -0.33, -0.91, rad(75)); // lowered 0.33 m: the seat top is 0.12 so the adults' feet reach the grass // local +z = in front of the seat, local x = along the bench (1.7 m)
    bx(1.7, 0.05, 0.65, mat.wood, 0, 0.425, -0.095, bn, { texel: 0.5 }); // seat top at 0.45
    bx(1.7, 0.26, 0.04, mat.wood, 0, 0.30, -0.40, bn, { texel: 0.5 });
    for (const x of [-0.8, 0.8]) { bx(0.07, 0.45, 0.69, mat.wood, x, 0.2, -0.095, bn, { vertical: true, texel: 0.5 }); bx(0.07, 0.42, 0.07, mat.wood, x, 0.66, -0.42, bn, { vertical: true }); bx(0.07, 0.1, 0.58, mat.wood, x, 0.55, -0.095, bn, { texel: 0.5 }); }
    const back = bx(1.7, 0.3, 0.04, mat.wood, 0, 0.78, -0.44, bn, { texel: 0.5 }); back.rotation.x = -0.12; bx(1.7, 0.05, 0.05, mat.wood, 0, 0.93, -0.455, bn);
    for (const x of [-0.55, 0, 0.55]) bx(0.05, 0.2, 0.025, mat.wood, x, 0.66, -0.435, bn);
    obBox('bench', -3.38 - 0.46, -0.91 - 0.89, -3.38 + 0.46, -0.91 + 0.89); }
  S.props.BN = { group: group(G, -3.38, 0, -0.91, rad(75)), seats: { GRANNY: { x: -3.24, y: 0.51, z: -1.44, h: 75 }, PEPPER: { x: -3.38, y: 0.51, z: -0.91, h: 75 }, BEA: { x: -3.52, y: 0.51, z: -0.38, h: 75 } } };

  // ---------------------------------------------------------------- the six rose bushes (blooms 0.10-0.14 m, dark leaves, buds; B3 low and yellow)
  const bloomG = bloomGeo(), budG = budGeo(), sepG = sepalGeo(), leafG = leafGeo();
  const bloomM = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffffff', roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
  const budM = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffffff', roughness: 0.55 });
  const sepM = new THREE.MeshStandardMaterial({ color: '#3F7A3E', roughness: 0.8, side: THREE.DoubleSide });
  const leafM = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffffff', roughness: 0.6, side: THREE.DoubleSide });
  const dewCand = []; // candidate dew points in world coords
  const restOf = {}; for (const id of Object.keys(REST)) { const b = { BF1: 'B3', BF7: 'B3', BF3: 'B2', BF4: 'B4', BF5: 'B5', BF6: 'B6', BF2: 'B1' }[id]; (restOf[b] ||= []).push(id); }
  for (const B of BUSHES) {
    const Rb = rnd(B.seed); const bg = group(G, B.x, 0, B.z); bg.name = `rose60_${B.id}`; const base = col(ROSE[B.id]);
    const y0 = B.h * 0.40, vy = B.h * 0.60; const surf = (az, el, k = 1) => V(cos(el) * cos(az) * B.r * k, y0 + sin(el) * vy * k, cos(el) * sin(az) * B.r * k);
    const nrm = (p) => V(p.x / (B.r * B.r), (p.y - y0) / (vy * vy), p.z / (B.r * B.r)).normalize();
    // mulch bed and the dark foliage dome
    mesh(new THREE.CylinderGeometry(B.r + 0.32, B.r + 0.36, 0.02, 28), soil, 0, 0.01, 0, bg).castShadow = false;
    mesh(lump(1, 3, [B.r * 0.97, vy * 1.0, B.r * 0.97], B.seed, (c, nx, ny, nz, i) => { c.set('#2B5C36').lerp(col('#3F7B42'), clamp(0.2 + 0.5 * ny + 0.15 * sin(i * 0.7))).multiplyScalar(0.9 + 0.1 * sin(i * 3.1)); }, 0.1), vcMat({ roughness: 0.95 }), 0, y0, 0, bg);
    // leaves
    const NL = 230; const lim = new THREE.InstancedMesh(leafG, leafM, NL); const q = new THREE.Object3D(); const lc = col('#fff'); const qq = new THREE.Quaternion(); const m4 = new THREE.Matrix4();
    for (let i = 0; i < NL; i++) { const az = Rb() * PI * 2, el = rad(-8 + Rb() * 98); const p = surf(az, el, 1.0 + 0.04 * Rb()); const n = nrm(p);
      q.position.copy(p); q.quaternion.setFromUnitVectors(V(0, 1, 0), n); q.rotateY(Rb() * 6.28); q.rotateX((Rb() - 0.3) * 0.7); q.scale.setScalar(0.8 + Rb() * 0.7); q.updateMatrix(); lim.setMatrixAt(i, q.matrix);
      lc.set(['#2D6A3A', '#356F3B', '#2A5E34', '#3C7A41'][i % 4]).multiplyScalar(0.9 + 0.2 * Rb()); lim.setColorAt(i, lc); }
    lim.castShadow = true; lim.receiveShadow = true; bg.add(lim);
    // blooms on the dome surface (rejection for spacing), buds, sepals
    const placed = []; const blooms = []; const budsL = [];
    const tryPlace = (n, minD, out, rMin, rMax, elMin, elMax) => { let tries = 0; while (out.length < n && tries++ < 4000) { const az = Rb() * PI * 2, el = rad(elMin + Rb() * (elMax - elMin)); const p = surf(az, el, 1.02); if (placed.some((o) => o.distanceTo(p) < minD)) continue; placed.push(p); out.push({ p, n: nrm(p), r: rMin + Rb() * (rMax - rMin) }); } };
    tryPlace(B.n, 0.13, blooms, 0.05, 0.07, 14, 86); tryPlace(B.buds, 0.09, budsL, 0.016, 0.022, -2, 80);
    const restIds = restOf[B.id] || [];
    const bim = new THREE.InstancedMesh(bloomG, bloomM, blooms.length + restIds.length); bim.castShadow = true; bim.receiveShadow = true;
    const bc = col('#fff'); const hsl = {};
    const putBloom = (i, p, n, r, tilt = 0) => { q.position.copy(p).addScaledVector(n, 0.012); q.quaternion.setFromUnitVectors(V(0, 1, 0), n); q.rotateY(Rb() * 6.28); q.rotateX(tilt * (Rb() - 0.5)); q.scale.set(r, r * (0.95 + 0.2 * Rb()), r); q.updateMatrix(); bim.setMatrixAt(i, q.matrix); base.getHSL(hsl); bc.setHSL(hsl.h + (Rb() - 0.5) * 0.012, clamp(hsl.s * (0.92 + 0.16 * Rb())), clamp(hsl.l * (0.94 + 0.1 * Rb()), 0, 0.97)); bim.setColorAt(i, bc); };
    blooms.forEach((b, i) => { putBloom(i, b.p, b.n, b.r, 0.5); if (i % 2 === 0 && dewCand.length < 400) dewCand.push(V(B.x + b.p.x, b.p.y + 0.3 * b.r * 0.9 + 0.012 + b.r * 0.7, B.z + b.p.z)); });
    // the rest blooms: a tall cane lifts a bloom whose top is exactly the butterfly's rest mark (PLAN.md rest marks)
    restIds.forEach((id, k) => { const [rx, ry, rz] = REST[id]; const r = 0.06; const cen = V(rx - B.x, ry - r * 0.78, rz - B.z); putBloom(blooms.length + k, cen, V(0, 1, 0), r, 0.1);
      const from = V(cen.x * 0.35, y0 + vy * 0.6, cen.z * 0.35); const pts = [from, V(lerp3(from.x, cen.x, 0.5) + 0.02, lerp3(from.y, cen.y, 0.55), lerp3(from.z, cen.z, 0.5)), V(cen.x, cen.y - 0.03, cen.z)];
      mesh(tubeGeo(pts, (u) => 0.0085 * (1 - 0.3 * u), (c) => c.set('#4B7A3A'), 5), vcMat({ roughness: 0.8 }), 0, 0, 0, bg);
      const lf = new THREE.Mesh(leafG, leafM); lf.scale.setScalar(1.4); lf.position.set(lerp3(from.x, cen.x, 0.6), lerp3(from.y, cen.y, 0.6), lerp3(from.z, cen.z, 0.6)); lf.rotation.set(0.3, k * 2 + 1, 0.4); bg.add(lf); });
    bg.add(bim);
    const budIm = new THREE.InstancedMesh(budG, budM, budsL.length), sepIm = new THREE.InstancedMesh(sepG, sepM, budsL.length);
    budsL.forEach((b, i) => { q.position.copy(b.p); q.quaternion.setFromUnitVectors(V(0, 1, 0), b.n); q.rotateY(Rb() * 6); q.scale.setScalar(b.r); q.updateMatrix(); budIm.setMatrixAt(i, q.matrix); sepIm.setMatrixAt(i, q.matrix); base.getHSL(hsl); bc.setHSL(hsl.h, clamp(hsl.s * 1.05), clamp(hsl.l * 0.93, 0, 0.9)); budIm.setColorAt(i, bc); });
    budIm.castShadow = true; sepIm.castShadow = false; bg.add(budIm, sepIm);
    S.props[B.id] = { group: bg, color: ROSE[B.id], r: B.r, h: B.h, blooms: blooms.length + restIds.length, buds: budsL.length };
    ob(B.id, B.x, B.z, B.r * 0.92);
  }

  // ---------------------------------------------------------------- cottage background (-7.5, -9), facing the garden
  { const ck = group(ST, -7.5, 0, -9, atan2(7.5, 9)); const W = 5.6, D = 4.2, Hh = 2.7;
    bx(W, Hh, D, mat.plaster, 0, Hh / 2, 0, ck, { texel: 1.6 });
    bx(W + 0.12, 0.22, D + 0.12, mat.stone, 0, 0.11, 0, ck, { texel: 0.6 }); // plinth
    // gable roof: two slate slabs, ridge along the width
    const pitch = rad(38), rw = D / 2 / cos(pitch) + 0.45; const rise = (D / 2) * Math.tan(pitch);
    for (const s of [-1, 1]) { const sl = bx(W + 0.7, 0.14, rw, mat.slate, 0, Hh + rise / 2 + 0.05, s * (D / 4 + 0.06), ck, { texel: 1.0 }); sl.rotation.x = s * pitch; }
    bx(W + 0.74, 0.12, 0.22, mat.slate, 0, Hh + rise + 0.12, 0, ck);
    { const gs = new THREE.Shape(); gs.moveTo(-D / 2, 0); gs.lineTo(D / 2, 0); gs.lineTo(0, rise); gs.closePath(); for (const sx of [-1, 1]) { const g = new THREE.ExtrudeGeometry(gs, { depth: 0.12, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(sx * (W / 2) - (sx > 0 ? 0.12 : 0), Hh, 0); mesh(g, mat.plaster, 0, 0, 0, ck); } }
    bx(0.5, 1.2, 0.5, M('#B9B2A8'), 1.5, Hh + 0.95, -0.5, ck); bx(0.62, 0.1, 0.62, M('#8D8A86'), 1.5, Hh + 1.6, -0.5, ck); // chimney
    const fz = D / 2 + 0.03; // front face
    bx(0.95, 1.9, 0.1, M('#7FA98A'), -0.9, 0.95, fz + 0.02, ck, { vertical: true }); ball(0.04, M('#C9A24A', { metalness: 0.5 }), -0.65, 0.95, fz + 0.1, ck); bx(1.2, 0.08, 0.5, mat.stone, -0.9, 0.04, fz + 0.28, ck);
    const win = (x, y, w, h) => { bx(w + 0.16, h + 0.16, 0.08, white, x, y, fz, ck); bx(w, h, 0.05, M('#9FC0DA', { roughness: 0.2 }), x, y, fz + 0.03, ck); bx(0.04, h, 0.04, white, x, y, fz + 0.05, ck); bx(w, 0.04, 0.04, white, x, y, fz + 0.05, ck);
      for (const s of [-1, 1]) bx(w * 0.5, h + 0.1, 0.04, M('#8FB59A'), x + s * (w * 0.5 + 0.34), y, fz + 0.01, ck); bx(w + 0.2, 0.16, 0.2, M('#8E6A4C'), x, y - h / 2 - 0.14, fz + 0.12, ck); };
    win(1.2, 1.35, 0.8, 0.9); win(-2.0, 1.35, 0.7, 0.9); win(2.1, 1.35, 0.5, 0.7); const gw = bx(0.7, 0.6, 0.1, white, -0.9, Hh + 0.55, fz + 0.06, ck); gw.rotation.set(0, 0, 0);
    for (let i = 0; i < 16; i++) { const fx = -1.35 + R() * 0.9 + (i % 2) * 0.1, fy = 1.4 + R() * 0.7; ball(0.05 + R() * 0.03, M(['#F49AC0', '#F6F4F0', '#F6D85A'][i % 3]), fx, fy, fz + 0.16, ck); } // climbing roses at the door
    obBox('cottage', -7.5 - 3.4, -9 - 3.0, -7.5 + 3.4, -9 + 3.0);

  // ---------------------------------------------------------------- ice-cream shop beside the cottage (-1.2, -10.2), facing the garden
  { const sh = group(ST, -1.2, 0, -10.2, rad(10)); const C = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
    const cream = C(0xfff1d6), pink = C(0xf6a6c0), mint = C(0x9fe0c8), brown = C(0xb9814f), red = C(0xe0526a);
    bx(3.0, 2.0, 2.2, cream, 0, 1.0, 0, sh); bx(3.3, 0.18, 2.5, pink, 0, 2.05, 0, sh);
    bx(3.1, 0.06, 1.1, pink, 0, 1.78, 1.45, sh, { rx: 0.35 }); for (const x of [-1.2, -0.4, 0.4, 1.2]) bx(0.4, 0.07, 1.12, mint, x, 1.785, 1.45, sh, { rx: 0.35 });
    bx(1.5, 0.9, 0.05, C(0xcfe8f5), 0, 1.15, 1.11, sh); bx(1.7, 0.08, 0.5, brown, 0, 0.72, 1.3, sh); bx(0.7, 0.9, 0.05, brown, -1.1, 0.45, 1.11, sh);
    bx(1.6, 0.45, 0.08, red, 0, 2.5, 1.0, sh);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 14), C(0xe2b46c)); cone.rotation.x = Math.PI; cone.position.set(1.0, 2.55, 0.6); sh.add(cone);
    for (const [y, r, c] of [[2.98, 0.3, pink], [3.2, 0.24, cream]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), c); b.position.set(1.0, y, 0.6); sh.add(b); }
    obBox('icecream', -1.2 - 1.7, -10.2 - 1.3, -1.2 + 1.7, -10.2 + 1.3); }
  // ---------------------------------------------------------------- the rose basket at the centre of the ring C (-0.60, -0.70): the children take their roses from it and toss them back
  { const bk = group(ST, -0.60, 0, -0.70, 0); const wickerM = new THREE.MeshStandardMaterial({ color: 0xc9964f, roughness: 0.9 });
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.14, 18, 1, true), wickerM); bowl.position.y = 0.07; bowl.material.side = THREE.DoubleSide; bk.add(bowl);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 18), wickerM); bot.position.y = 0.01; bk.add(bot);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 24), wickerM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.14; bk.add(rim);
    const greenM = new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 0.8 }); for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), greenM); const a2 = i / 7 * 2 * Math.PI; lf.position.set(Math.cos(a2) * 0.075, 0.15, Math.sin(a2) * 0.075); lf.scale.set(1, 0.45, 1); bk.add(lf); }
    obBox('rosebasket', -0.60 - 0.17, -0.70 - 0.17, -0.60 + 0.17, -0.70 + 0.17); }
  // ---------------------------------------------------------------- flower stall next to the ice-cream shop (2.4, -10.0), facing the garden
  { const fs2 = group(ST, 2.4, 0, -10.0, rad(-8)); const C = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
    const wood = mat.wood, yel = C(0xffd966), wht = C(0xfff8e8), green = C(0x4aa65a);
    for (const x of [-1.1, 1.1]) bx(0.08, 1.9, 0.08, wood, x, 0.95, -0.5, fs2, { vertical: true });
    bx(2.5, 0.9, 0.9, wood, 0, 0.45, 0, fs2, { texel: 0.5 }); bx(2.7, 0.06, 1.0, wood, 0, 0.93, 0, fs2, { texel: 0.5 });
    bx(2.7, 1.6, 0.05, wht, 0, 1.15, -0.55, fs2);
    for (let i = 0; i < 6; i++) bx(0.45, 0.05, 1.5, i % 2 ? yel : wht, -1.12 + i * 0.45, 2.0 - 0.0, 0.1, fs2, { rx: 0.18 });
    const cols = [0xe0526a, 0xf6a6c0, 0xffd34d, 0xc59be0, 0xff8a5c];
    for (let i = 0; i < 5; i++) { const x = -1.0 + i * 0.5; bx(0.34, 0.24, 0.34, wood, x, 1.07, 0.1, fs2); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), C(cols[i])); bl.position.set(x, 1.32, 0.1); bl.scale.y = 0.7; fs2.add(bl); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), green); lf.position.set(x, 1.22, 0.1); lf.scale.y = 0.5; fs2.add(lf); }
    obBox('flowerstall', 2.4 - 1.5, -10.0 - 1.0, 2.4 + 1.5, -10.0 + 1.0); }
    // low front garden fence, white pickets
    for (let i = 0; i < 34; i++) { const x = -3.4 + i * 0.2; bx(0.07, 0.62, 0.025, white, x, 0.31, D / 2 + 2.4, ck); } bx(6.8, 0.05, 0.03, white, 0, 0.5, D / 2 + 2.4, ck); bx(6.8, 0.05, 0.03, white, 0, 0.2, D / 2 + 2.4, ck); }

  // ---------------------------------------------------------------- varied blossom trees outside the hedge (>= 3 m from any route; none repeated)
  const barkM = vcMat({ roughness: 1 }); const treeG = group(G);
  const trunk = (parent, pts, r0, tone = '#6B5444', birch = false) => parent.add(mesh(tubeGeo(pts, (u) => r0 * (1 - 0.7 * u) * (1 + 0.5 * exp(-u * 14)), (c, u, a, i) => { c.set(tone).multiplyScalar(0.85 + 0.2 * sin(a * 3 + i)); if (birch) { c.set('#ECE8DE'); if (sin(u * 60 + a * 2) > 0.82) c.set('#2B2622'); } }, 8), barkM, 0, 0, 0));
  const crownBlob = (parent, x, y, z, r, sc, seed, palette, amp = 0.2) => parent.add(mesh(lump(r, 2, sc, seed, (c, nx, ny, nz, i) => { const k = 0.5 + 0.5 * sin(nx * 4 + nz * 3 + seed); c.copy(palette[0]).lerp(palette[1], k).lerp(palette[2], clamp(0.2 + 0.45 * ny) * 0.5).multiplyScalar(0.9 + 0.14 * sin(i * 2.7)); }, amp), vcMat({ roughness: 0.95 }), x, y, z));
  const P3 = (a, b, c) => [col(a), col(b), col(c)];
  const treeSpec = {
    cherry: (g, o, Rt) => { const n = o.leaders; for (let k = 0; k < n; k++) { const az = k / n * PI * 2 + o.az, lean = o.spread * (0.6 + 0.5 * Rt());
      trunk(g, [V(0, 0, 0), V(0.05 * cos(az), o.H * 0.28, 0.05 * sin(az)), V(cos(az) * lean * 0.45, o.H * 0.52, sin(az) * lean * 0.45), V(cos(az) * lean, o.H * 0.74, sin(az) * lean)], 0.17 - k * 0.012);
      for (let j = 0; j < 4; j++) { const a = az + (Rt() - 0.5) * 1.2, d = lean * (0.6 + 0.9 * Rt()); crownBlob(g, cos(a) * d, o.H * (0.72 + 0.22 * Rt()), sin(a) * d, o.cr * (0.75 + 0.5 * Rt()), [1.15, 0.62 + 0.15 * Rt(), 1.15], o.seed + k * 9 + j, P3('#F6B9D0', '#FCE3EC', '#FFFFFF')); } } },
    apple: (g, o, Rt) => { trunk(g, [V(0, 0, 0), V(0.1, o.H * 0.3, 0), V(-0.05, o.H * 0.6, 0.1), V(0, o.H * 0.8, 0)], 0.2, '#5E4A3A');
      for (let j = 0; j < o.blobs; j++) { const a = Rt() * PI * 2, d = o.spread * Rt(); const pal = j % 4 === 3 ? P3('#86B864', '#9CC673', '#C4DE9E') : P3('#FBF5F4', '#F6D3DC', '#FFFFFF'); crownBlob(g, cos(a) * d, o.H * (0.82 + 0.3 * Rt()), sin(a) * d, o.cr * (0.7 + 0.5 * Rt()), [1.0, 0.75, 1.0], o.seed + j, pal); } },
    lilac: (g, o, Rt) => { const n = o.stems; for (let k = 0; k < n; k++) { const az = k / n * PI * 2 + o.az, lean = 0.35 + 0.5 * Rt(); const top = V(cos(az) * lean, o.H * (0.8 + 0.2 * Rt()), sin(az) * lean);
        trunk(g, [V(0, 0, 0), V(cos(az) * lean * 0.3, o.H * 0.35, sin(az) * lean * 0.3), V(cos(az) * lean * 0.7, o.H * 0.65, sin(az) * lean * 0.7), top], 0.07, '#6E5848');
        for (let j = 0; j < 3; j++) crownBlob(g, top.x + (Rt() - 0.5) * 0.5, top.y - j * 0.4 - 0.1, top.z + (Rt() - 0.5) * 0.5, 0.5 + 0.3 * Rt(), [0.7, 1.3, 0.7], o.seed + k * 5 + j, P3('#C6A3E0', '#B28BD8', '#E6D6F3'), 0.25); }
      for (let j = 0; j < 4; j++) crownBlob(g, (Rt() - 0.5) * 1.1, o.H * 0.38, (Rt() - 0.5) * 1.1, 0.5, [1.2, 0.8, 1.2], o.seed + 40 + j, P3('#5C9F4E', '#6FAE5A', '#8FC878')); },
    oak: (g, o, Rt) => { trunk(g, [V(0, 0, 0), V(0.08, o.H * 0.25, 0), V(-0.05, o.H * 0.5, 0.05), V(0.05, o.H * 0.62, 0)], 0.34, '#5A4636');
      for (let k = 0; k < 3; k++) { const az = k / 3 * PI * 2 + o.az; trunk(g, [V(0, o.H * 0.5, 0), V(cos(az) * 0.5, o.H * 0.7, sin(az) * 0.5), V(cos(az) * o.spread * 0.8, o.H * 0.88, sin(az) * o.spread * 0.8)], 0.13, '#5A4636'); }
      for (let j = 0; j < o.blobs; j++) { const a = Rt() * PI * 2, d = o.spread * sqrt(Rt()); crownBlob(g, cos(a) * d, o.H * (0.82 + 0.28 * Rt()) + (1 - d / o.spread) * 0.5, sin(a) * d, o.cr * (0.75 + 0.5 * Rt()), [1, 0.85, 1], o.seed + j, P3('#4B8A44', '#3B7539', '#6AA55A'), 0.18); } },
    birch: (g, o, Rt) => { for (let k = 0; k < o.stems; k++) { const az = k * 2.4 + o.az, lean = 0.5 + 0.5 * Rt(); const top = V(cos(az) * lean, o.H, sin(az) * lean);
        trunk(g, [V(k * 0.12, 0, 0), V(cos(az) * lean * 0.2 + k * 0.1, o.H * 0.35, sin(az) * lean * 0.2), V(cos(az) * lean * 0.6, o.H * 0.7, sin(az) * lean * 0.6), top], 0.1 - k * 0.02, '#ECE8DE', true);
        for (let j = 0; j < 5; j++) { const a = Rt() * 6.28, d = 0.3 + 0.7 * Rt(); crownBlob(g, top.x + cos(a) * d, o.H * (0.66 + 0.34 * Rt()), top.z + sin(a) * d, 0.45 + 0.25 * Rt(), [0.8, 1.25, 0.8], o.seed + k * 13 + j, P3('#A9CB5C', '#C3DA70', '#DDEBA0'), 0.25); } } },
  };
  const treeObst = [];
  const tree = (name, kind, x, z, o) => { const g = group(treeG, x, ground60(x, z), z); treeSpec[kind](g, { az: 0.5, ...o }, rnd(o.seed)); g.rotation.y = o.ry || 0; g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); ob(name, x, z, kind === 'oak' ? 0.5 : 0.32); treeObst.push([x, z]); S.props[name] = { group: g, kind }; };
  tree('treeCherryA', 'cherry', 3.2, -9.4, { seed: 11, H: 4.1, leaders: 4, spread: 1.6, cr: 1.15, az: 0.4 });
  tree('treeOakA', 'oak', 9.0, -8.6, { seed: 12, H: 5.6, spread: 2.2, blobs: 13, cr: 1.7, az: 1.2 });
  tree('treeBirchA', 'birch', -2.2, -10.8, { seed: 13, H: 5.2, stems: 3, az: 0.9 });
  tree('treeAppleA', 'apple', -12.6, -3.6, { seed: 14, H: 3.2, spread: 1.6, blobs: 12, cr: 1.0 });
  tree('treeLilacA', 'lilac', 10.6, 1.9, { seed: 15, H: 3.4, stems: 5, az: 0.2 });
  tree('treeCherryB', 'cherry', 7.4, 6.8, { seed: 16, H: 3.5, leaders: 3, spread: 1.9, cr: 1.3, az: 2.1 });
  tree('treeAppleB', 'apple', -8.2, 7.8, { seed: 17, H: 2.9, spread: 1.9, blobs: 10, cr: 1.15 });
  tree('treeOakB', 'oak', 1.8, 10.8, { seed: 18, H: 4.8, spread: 1.9, blobs: 10, cr: 1.5, az: 0.3 });
  tree('treeBirchB', 'birch', -7.0, -3.0, { seed: 19, H: 4.4, stems: 2, az: 2.0 });
  tree('treeLilacB', 'lilac', 5.4, 10.4, { seed: 20, H: 2.9, stems: 4, az: 1.1 });
  tree('treeCherryC', 'cherry', 13.2, -3.4, { seed: 21, H: 4.6, leaders: 5, spread: 1.3, cr: 1.0, az: 0.9 });
  tree('treeBirchC', 'birch', -13.2, 4.6, { seed: 22, H: 5.8, stems: 3, az: 1.7 });
  { // far trees on the hills: small instanced round crowns of every tint (cheap, varied)
    const farG = lump(1, 1, [1, 1.1, 1], 5, (c, nx, ny) => { c.set('#ffffff').multiplyScalar(0.86 + 0.14 * clamp(0.5 + ny)); }, 0.18); const list = [];
    for (let i = 0; i < 160; i++) { const a = R() * PI * 2, d = 24 + R() * 130; const x = cos(a) * d, z = sin(a) * d; if (hypot(x + 7.5, z + 9) < 8) continue; list.push({ x, z, s: 1.4 + R() * 2.6 }); }
    const fim = new THREE.InstancedMesh(farG, vcMat({ roughness: 1 }), list.length); const q = new THREE.Object3D(); const fcs = ['#5E9A55', '#6FAC62', '#4F8C4C', '#9CC25E', '#E9B7CD', '#F7F2F0', '#C7A8DE', '#7DB468'].map(col);
    list.forEach((b, i) => { q.position.set(b.x, ground60(b.x, b.z) + b.s * 0.9, b.z); q.rotation.set(0, R() * 6, 0); q.scale.set(b.s, b.s * (0.8 + 0.5 * R()), b.s); q.updateMatrix(); fim.setMatrixAt(i, q.matrix); fim.setColorAt(i, fcs[floor(R() * fcs.length)]); });
    fim.castShadow = false; fim.receiveShadow = false; G.add(fim); }

  // ---------------------------------------------------------------- garden dressing: pots, can, bird bath, wheelbarrow, flower border, daisies
  { const pot = (x, z, s, c1) => { const g = group(ST, x, 0, z); cyl(0.16 * s, 0.11 * s, 0.26 * s, terracotta, 0, 0.13 * s, 0, g, 14); cyl(0.175 * s, 0.175 * s, 0.045 * s, terracotta, 0, 0.275 * s, 0, g, 14); mesh(new THREE.SphereGeometry(0.2 * s, 10, 6, 0, PI * 2, 0, PI / 2), M('#3E7D44'), 0, 0.29 * s, 0, g).scale.set(1, 0.7, 1);
      for (let i = 0; i < 6; i++) { const a = i * 1.1; ball(0.045 * s, M(c1), cos(a) * 0.1 * s, 0.4 * s + (i % 2) * 0.03, sin(a) * 0.1 * s, g, null, 8, 6); } ob(`pot${x}`, x, z, 0.2 * s); };
    pot(-4.25, -1.78, 1.0, '#F27C6A'); pot(-4.45, -0.62, 0.9, '#F6F4F0'); pot(4.5, -2.5, 1.1, '#F49AC0'); pot(4.45, 2.6, 0.95, '#E9D6F6');
    { const g = group(ST, -4.0, 0, -3.35); cyl(0.2, 0.26, 0.08, mat.stone, 0, 0.04, 0, g, 18); cyl(0.07, 0.09, 0.62, mat.stone, 0, 0.39, 0, g, 12); cyl(0.3, 0.1, 0.1, mat.stone, 0, 0.74, 0, g, 18); mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 18), M('#A9CDE8', { roughness: 0.2 }), 0, 0.8, 0, g).castShadow = false; ob('birdbath', -4.0, -3.35, 0.3); }
    { const g = group(ST, -4.55, 0, 1.8, 0.7); cyl(0.09, 0.075, 0.2, M('#4F8FB8', { metalness: 0.2, roughness: 0.5 }), 0, 0.1, 0, g, 14); rod([0.08, 0.14, 0], [0.26, 0.2, 0], 0.014, M('#4F8FB8'), g); const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 14, PI), M('#4F8FB8')); h.position.set(-0.04, 0.2, 0); h.castShadow = true; g.add(h); ob('wateringCan', -4.55, 1.8, 0.18); }
    { const g = group(ST, 3.95, 0, 3.0, -0.6); bx(0.62, 0.05, 0.42, mat.wood, 0, 0.24, 0, g, { texel: 0.5 }); for (const s of [-1, 1]) bx(0.62, 0.2, 0.03, mat.wood, 0, 0.34, s * 0.21, g, { texel: 0.5 }); bx(0.03, 0.2, 0.42, mat.wood, 0.31, 0.34, 0, g); bx(0.03, 0.2, 0.42, mat.wood, -0.31, 0.34, 0, g);
      cyl(0.11, 0.11, 0.05, M('#2D2D2D'), 0.38, 0.11, 0, g, 12).rotation.x = PI / 2; mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), soil, 0, 0.4, 0, g); for (let i = 0; i < 7; i++) ball(0.045, M(['#F49AC0', '#F6F4F0', '#F6D85A'][i % 3]), (R() - 0.5) * 0.4, 0.46, (R() - 0.5) * 0.26, g); rod([-0.28, 0.24, -0.15], [-0.62, 0.45, -0.15], 0.012, mat.wood, g); rod([-0.28, 0.24, 0.15], [-0.62, 0.45, 0.15], 0.012, mat.wood, g);
      obBox('wheelbarrow', 3.4, 2.5, 4.5, 3.5); }
    // flower border along the inside of the hedge (gaps at the gate and the cottage-side lens zone), tulip-like stems and daisies
    const fgeo = new THREE.SphereGeometry(0.035, 7, 5); fgeo.scale(1, 1.25, 1); const stemG = new THREE.CylinderGeometry(0.004, 0.004, 1, 4); stemG.translate(0, 0.5, 0);
    const NF = 360; const fim = new THREE.InstancedMesh(fgeo, M('#ffffff', { roughness: 0.6 }), NF), sim = new THREE.InstancedMesh(stemG, M('#4F8F48'), NF); const q = new THREE.Object3D(); const fcs = ['#F49AC0', '#F6F4F0', '#F6D85A', '#D8A0D8', '#F27C6A', '#FFFFFF', '#9FC4F2'].map(col); let k = 0;
    while (k < NF) { const a = R() * PI * 2; if (abs(atan2(sin(a - gateA), cos(a - gateA))) < 0.3) continue; const rr = 4.55 + R() * 0.7; const x = cos(a) * rr, z = sin(a) * rr; if (BUSHES.some((b) => hypot(x - b.x, z - b.z) < b.r + 0.4)) continue; if (hypot(x + 4.0, z + 3.35) < 0.7 || hypot(x - 3.95, z - 3.0) < 0.9 || hypot(x + 4.25, z + 1.78) < 0.4 || hypot(x + 4.2, z - 0.28) < 0.4 || hypot(x - 4.5, z + 2.5) < 0.4 || hypot(x - 4.45, z - 2.6) < 0.4 || hypot(x + 4.55, z - 1.8) < 0.4) continue;
      const hgt = 0.12 + R() * 0.2; q.position.set(x, hgt, z); q.rotation.set(0, 0, 0); q.scale.setScalar(0.9 + R() * 0.9); q.updateMatrix(); fim.setMatrixAt(k, q.matrix); fim.setColorAt(k, fcs[floor(R() * fcs.length)]); q.position.set(x, 0, z); q.scale.set(1, hgt, 1); q.updateMatrix(); sim.setMatrixAt(k, q.matrix); k++; }
    fim.castShadow = false; sim.castShadow = false; G.add(fim, sim);
    // clover/grass tufts on the meadow ring and lawn edge
    const blade = []; for (let b = 0; b < 6; b++) { const g = new THREE.ConeGeometry(0.012, 0.16 + (b % 3) * 0.04, 3, 1); g.translate(0, 0.08, 0); g.rotateZ((b % 2 ? 1 : -1) * 0.25); g.rotateY(b / 6 * PI * 2 + 0.3); blade.push(g.toNonIndexed()); }
    const tuftGeo = mergeGeometries(blade.map((g) => { g.deleteAttribute('uv'); return g; })); tuftGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tuftGeo.attributes.position.count * 2), 2));
    // tufts stay out of the walking corridors (gate -> marks, Biscuit's trot, the bench): feet through grass blades are a clipping fault the gate cannot tell from a rock
    const WALKS = [[[-5.2, 0.7], [-4.0, 0.45]], [[-4.0, 0.45], [-2.55, -0.02]], [[-4.9, 0.8], [-3.6, 0.4]], [[-5.6, 1.5], [-3.6, 1.2]], [[-3.6, 1.2], [-1.85, 1.3]], [[-5.6, 0.7], [-4.1, 0.6]], [[-4.1, 0.6], [-2.55, -0.02]], [[-5.3, 0.95], [-2.88, 0.84]], [[-2.88, 0.84], [-2.88, 0.26]], [[-3.6, 1.2], [-3.2, 0.4]], [[-2.55, -0.02], [-2.7, 0.2]], [[-3.2, 0.4], [-2.6, 0.1]]];
    const segD = (x, z, p0, p1) => { const dx = p1[0] - p0[0], dz = p1[1] - p0[1]; const t = Math.max(0, Math.min(1, ((x - p0[0]) * dx + (z - p0[1]) * dz) / (dx * dx + dz * dz))); return hypot(x - p0[0] - t * dx, z - p0[1] - t * dz); };
    const list = []; for (let i = 0; i < 880; i++) { const a = R() * PI * 2, d = 2.5 + R() * 3.0; const x = cos(a) * d, z = sin(a) * d; if (hypot(x - C.x, z - C.z) < 1.9) continue; if (BUSHES.some((b) => hypot(x - b.x, z - b.z) < b.r + 0.3)) continue; if (WALKS.some(([p0, p1]) => segD(x, z, p0, p1) < 0.55) || hypot(x + 3.4, z + 0.9) < 1.5 || hypot(x - 0.2, z + 2.6) < 2.2) continue; list.push([x, z]); }
    const tim = new THREE.InstancedMesh(tuftGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }), list.length); tim.castShadow = false; const tcs = ['#5E9A55', '#6FAC62', '#4F8C4C', '#86BB6A'].map(col);
    list.forEach(([x, z], i) => { q.position.set(x, 0, z); q.rotation.set(0, R() * 6, 0); q.scale.setScalar(0.7 + R() * 0.9); q.updateMatrix(); tim.setMatrixAt(i, q.matrix); tim.setColorAt(i, tcs[floor(R() * tcs.length)]); }); G.add(tim); }

  bake(ST, G);

  // ---------------------------------------------------------------- dew glints: 24 near-white points on the blooms, 12 at each of 11.12 and 94.32 (PLAN-C 4c; <= 12 at a time)
  const NDEW = 24; const dewPos = new Float32Array(NDEW * 3), dewCol = new Float32Array(NDEW * 3); const dewSeed = [];
  { const pool = dewCand.slice(); for (let i = 0; i < NDEW; i++) { const j = floor(R() * pool.length); const p = pool.splice(j, 1)[0] || V(0, 1, 0); dewPos.set([p.x, p.y, p.z], i * 3); dewSeed.push(R() * 20); } }
  const dewGeo = new THREE.BufferGeometry(); dewGeo.setAttribute('position', new THREE.BufferAttribute(dewPos, 3)); dewGeo.setAttribute('color', new THREE.BufferAttribute(dewCol, 3));
  const dew = new THREE.Points(dewGeo, new THREE.PointsMaterial({ map: T.glow, size: 0.07, vertexColors: true, color: '#FFFDF8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false })); dew.frustumCulled = false; dew.renderOrder = 5; G.add(dew);
  /** glint('dew', t): the envelope 0..1 of the dew sparkle (peaks at 11.12 and 94.32, gone after ~2.5 s) */
  S.glint = (id, t) => { if (id !== 'dew') return S.butterflies.glint(id, t); let v = 0; for (const e of CUES.dew) { const a = t - e; if (a >= 0) v = max(v, smooth(a / 0.15) * exp(-a / 0.9)); } return v < 0.01 ? 0 : v; };
  S.glintDew = dew;

  // ---------------------------------------------------------------- the butterflies
  S.butterflies = buildButterflies(); G.add(S.butterflies.group);

  // ---------------------------------------------------------------- marks (PLAN.md "Set"; x, z, heading in degrees, y = ground)
  const mk = (x, z, h, extra = {}) => ({ x, z, h, y: 0, ...extra });
  const face = (x, z, tx, tz) => atan2(tx - x, tz - z) * 180 / PI;
  const V1 = { Teo: mk(-1.20, -1.30, 25), Pip: mk(-0.60, -1.55, 0), Ama: mk(0, -1.30, -25) };
  const V2 = { Teo: mk(-1.39, -1.03, 35), Nico: mk(-0.93, -1.49, 12), Pip: mk(-0.27, -1.49, -12), Ama: mk(0.19, -1.03, -35) };
  const ringM = {}; for (const [n, x, z] of [['Teo', -0.93, -0.38], ['Nico', -0.93, -1.03], ['Pip', -0.27, -1.03], ['Ama', -0.27, -0.38]]) ringM[n] = mk(x, z, face(x, z, C.x, C.z));
  const bush3 = [0, -3.70]; const BV = {}; for (const [n, x, z] of [['Teo', -0.85, -2.30], ['Nico', -0.25, -2.60], ['Pip', 0.30, -2.55], ['Ama', 0.85, -2.25]]) BV[n] = mk(x, z, face(x, z, bush3[0], bush3[1]));
  const GATE = mk(-5.42, 0.95, 90), P2 = mk(-2.45, 0.55, face(-2.45, 0.55, -2.88, 0.26));
  const NICO_N1 = mk(-2.88, 0.26, face(-2.88, 0.26, C.x, C.z)), BEA_B1 = mk(-2.55, -0.02, face(-2.55, -0.02, C.x, C.z));
  S.marks = {
    C: mk(C.x, C.z, 0), V1, V2, RING: ringM, BREAK2_V: BV, GATE, GT: GATE, P2, N1: NICO_N1, B1: BEA_B1, NICO_N1, BEA_B1,
    D1: mk(-1.85, 1.30, face(-1.85, 1.30, C.x, C.z)), // Biscuit's mark after the 3.6 m trot from the gate (0.5-5.5)
    D2: mk(-2.45, -1.75, 90), // Biscuit at Granny's feet (111-115)
    GRANNY: mk(-3.24, -1.44, 75, { seat: 0.45, y: 0.45 }), PEPPER: mk(-3.38, -0.91, 75, { seat: 0.45, y: 0.45 }), BEA: mk(-3.52, -0.38, 75, { seat: 0.45, y: 0.45 }),
    BENCH: mk(-3.38, -0.91, 75), B3: mk(0, -3.70, 0),
  };
  for (const [n, m] of Object.entries(V1)) S.marks[`V1_${n}`] = m; for (const [n, m] of Object.entries(V2)) S.marks[`V2_${n}`] = m;
  for (const [n, m] of Object.entries(ringM)) S.marks[`RING_${n}`] = m; for (const [n, m] of Object.entries(BV)) S.marks[`BV_${n}`] = m;
  for (const id of Object.keys(REST)) S.marks[id] = { x: REST[id][0], y: REST[id][1], z: REST[id][2], h: 0 };
  S.marks.NOSE = { x: -0.93, y: 0.955, z: -1.49, h: 12 };

  // ---------------------------------------------------------------- song time: everything that changes
  S.update = (t) => {
    placeClouds(t);
    const rb = S.rainbow(t); bow.visible = rb > 0.002; for (const m of bowMats) m.opacity = rb;
    // dew: 12 sparkling points per event (events 0 and 1), each twinkling; near-white, a pure function of t
    const e = S.glint('dew', t);
    for (let i = 0; i < NDEW; i++) { const ev = i < 12 ? 0 : 1; const a = t - CUES.dew[ev]; const env = a >= 0 ? smooth(a / 0.15) * exp(-a / 0.9) : 0; const tw = 0.5 + 0.5 * sin(t * 9 + dewSeed[i]); const v = env > 0.01 ? env * (0.4 + 0.6 * tw) : 0; dewCol[i * 3] = dewCol[i * 3 + 1] = dewCol[i * 3 + 2] = v; }
    dewGeo.attributes.color.needsUpdate = true; dew.visible = e > 0;
    S.butterflies.update(t);
  };
  S.update(0);
  return S;
}
function lerp3(a, b, k) { return a + (b - a) * k; }
