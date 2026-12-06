// "Where Is Santa?" episode 4 (Peekaboo Valley): the whole code-built winter valley, in metres (+x east, +z toward the main
// camera, +y up). New opt-in module: nothing here is imported by older productions. No assets, no Meshy, no Math.random:
// every position is a hash of an index, every particle is a pure function of the song time t.
//   const v = valley();  scene.add(v.group);  per frame: v.update(t, ctx);
// ctx = { sun:{dir:[x,y,z] (toward the sun), color, elev (deg, optional)}, skyTop, skyHorizon, fog (colour or THREE.Fog) , windows 0..1,
//         windowTimes:[6 song seconds], bulbs 0..1, star 0..1, clouds 0..1, cloudColor, flakes 0..6000, flakeColor, flakeOpacity,
//         glints 0..2500, t }
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { boughFir } from './Santa3Set.js';
import { rnd, canvasTex, haloTex, snowNormal, iceNormal, iceMap, barkTex, endGrainTex, logBarkTex, strawCardTex, strawSkinTex, strawCapTex, windowTex, cloudTex } from './santa7-textures.js';

const { PI, sin, cos, min, max, abs, hypot, atan2, exp, sqrt } = Math;
export const GROUND_SNOW = '#E8EEF6';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const UP = V(0, 1, 0);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 0.45, sheenRoughness: 0.55, sheenColor: col(color).lerp(col('#ffffff'), 0.3), ...o });
const lacquer = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, clearcoat: 0.8, clearcoatRoughness: 0.18, ...o });
const mesh = (g, m, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.02) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m, sx = 1, sy = 1, sz = 1, seg = 20) => { const o = mesh(new THREE.SphereGeometry(r, seg, max(8, seg >> 1)), m); o.scale.set(sx, sy, sz); return o; };

/** Snow material: base colour never above #E8EEF6 (does not bloom), blue shadows, tiny sparkle normals. */
export const snowMaterial = (o = {}) => new THREE.MeshStandardMaterial({ color: GROUND_SNOW, roughness: 0.86, metalness: 0, normalMap: snowNormal(), normalScale: new THREE.Vector2(0.55, 0.55), emissive: col('#16203C'), emissiveIntensity: 0.3, ...o });
const worldUV = (geo, s = 3) => { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / s; uv[i * 2 + 1] = p.getZ(i) / s; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); };

/** Instanced mesh from [{ m: Matrix4, c?: Color }] entries. */
function instanced(geo, mat, list, { cast = false, recv = true } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, max(1, list.length)); im.count = list.length;
  list.forEach((e, i) => { im.setMatrixAt(i, e.m); if (e.c) im.setColorAt(i, e.c); });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = cast; im.receiveShadow = recv; im.frustumCulled = false; return im;
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = V(), P3 = V(), D3 = V();
const along = (pos, dir, sx, sy, sz) => new THREE.Matrix4().compose(pos, Q4.setFromUnitVectors(UP, D3.copy(dir).normalize()), S3.set(sx, sy, sz));

// ---------------------------------------------------------------------------------------------------------------------
// terrain: flat action area, sledge hill with a groove east, ring of low hills with a lower west (so the sun shows), north ridge
// ---------------------------------------------------------------------------------------------------------------------
const CEN = [0, -6];
const COTTAGES = [
  { x: 38.6, z: -27.0, w: 5.0, d: 3.6, rot: -0.55, wall: '#E9CFA3', roof: '#8D4E44', win: 3 },
  { x: 45.0, z: -29.8, w: 6.0, d: 4.0, rot: -0.72, wall: '#C98A6B', roof: '#6B4B5E', win: 3 },
  { x: 50.6, z: -26.4, w: 4.4, d: 3.4, rot: -0.60, wall: '#A9BFA4', roof: '#9A5545', win: 3 },
  { x: 39.8, z: -33.8, w: 4.2, d: 3.2, rot: -0.45, wall: '#9DB4D2', roof: '#7C4A3D', win: 3 },
  { x: 50.6, z: -33.4, w: 5.2, d: 3.6, rot: -0.70, wall: '#EBD18F', roof: '#85514A', win: 2 },
];
function baseY(x, z) {
  const dx = max(-26 - x, 0, x - 12), dz = max(-24 - z, 0, z - 6); const w = ss(0, 5, hypot(dx, dz));
  const und = w * (0.14 * sin(x * 0.31 + z * 0.17) + 0.10 * sin(x * 0.13 - z * 0.29 + 1.3) + 0.05 * sin(x * 0.77 + z * 0.61));
  const lat = (1 - 0.3 * ss(10, 40, abs(z + 8))) * (1 - 0.65 * ss(4, 14, z));
  const E = (ss(12, 26, x) * 5 + ss(26, 44, x) * 2.8) * lat;
  const r = hypot(x - CEN[0], z - CEN[1]), th = atan2(z - CEN[1], x - CEN[0]);
  const n = 0.5 + 0.5 * (0.6 * sin(3 * th + 0.7) + 0.4 * sin(5 * th + 2.1)), dirK = 0.35 + 0.65 * (0.5 + 0.5 * cos(th));
  const ring = ss(30, 42, r) * (2 + 5 * n) * dirK * (1 + 0.15 * sin(r * 0.2));
  const ridge = ss(24, 32, -z) * max(0, 3 + 1.2 * sin(x * 0.11 + 1) + 0.8 * sin(x * 0.27));
  const h = Math.cbrt(E ** 3 + ring ** 3 + ridge ** 3);
  const groove = -0.07 * exp(-(((z + 0.8 - 0.012 * (x - 12)) / 0.38) ** 2)) * ss(12, 17, x) * (1 - ss(30, 36, x));
  return und + h + groove;
}
const PADS = COTTAGES.map((c) => ({ ...c, h: baseY(c.x, c.z) }));
/** Height of the snow surface at world (x, z): 0 on the flat action area, rising on the hills; cottage pads are levelled. */
export function terrainY(x, z) {
  let h = baseY(x, z);
  if (x > 28 && z < -18) for (const p of PADS) { const k = 1 - ss(4.8, 8.2, hypot(x - p.x, z - p.z)); if (k > 0) h = h * (1 - k) + p.h * k; }
  return h;
}

function buildTerrain() {
  const X0 = -80, X1 = 100, Z0 = -90, Z1 = 50, step = 0.5;
  const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, (X1 - X0) / step, (Z1 - Z0) / step); g.rotateX(-PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = g.attributes.position, uv = g.attributes.uv, colr = new Float32Array(p.count * 3); const far = col('#C9D6EE'), near = col('#F6F8FC'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); p.setY(i, terrainY(x, z)); uv.setXY(i, x / 3, z / 3);
    const r = hypot(x - CEN[0], z - CEN[1]); const patch = 0.97 + 0.03 * sin(x * 0.9 + z * 0.4) * sin(z * 0.7 - x * 0.2);
    c.copy(near).lerp(far, ss(24, 56, r) * 0.8).multiplyScalar(patch); colr[i * 3] = c.r; colr[i * 3 + 1] = c.g; colr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.computeVertexNormals();
  const o = mesh(g, snowMaterial({ vertexColors: true }), false, true); o.name = 'terrain'; return o;
}

// ---------------------------------------------------------------------------------------------------------------------
// sky: camera-centred gradient dome with sun disc, first star, pink clouds, and a haze band that melts the hills
// ---------------------------------------------------------------------------------------------------------------------
function buildSky() {
  const u = { uTop: { value: col('#6FA9E8') }, uHor: { value: col('#CFE6F7') }, uSunDir: { value: V(-1, 0.3, -0.25).normalize() }, uSunCol: { value: col('#FFF1D6') }, uSunSize: { value: 0.055 }, uGlow: { value: 0.35 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * vDir * 50.0, 1.0); gl_Position = p; }',
    fragmentShader: `uniform vec3 uTop, uHor, uSunDir, uSunCol; uniform float uSunSize, uGlow; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = d.y; float t = smoothstep(-0.02, 0.8, h);
        vec3 c = mix(uHor, uTop, pow(t, 0.62)); c = mix(c, uHor * 0.94, smoothstep(0.0, -0.35, h));
        float s = max(dot(d, uSunDir), 0.0);
        c += uSunCol * (pow(s, 6.0) * 0.22 + pow(s, 40.0) * 0.30) * uGlow * (1.0 - smoothstep(0.1, 0.9, h));
        c += uSunCol * exp(-abs(h) * 9.0) * pow(s, 2.0) * 0.25 * uGlow;
        float disc = smoothstep(cos(uSunSize), cos(uSunSize * 0.82), s); c = mix(c, uSunCol * 0.98, disc);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 40, 24), m); dome.frustumCulled = false; dome.renderOrder = -100; dome.name = 'sky';
  return { dome, u };
}
function buildHaze() {
  const u = { uCol: { value: col('#CFE6F7') }, uK: { value: 0.9 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying float vY; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uCol; uniform float uK; varying float vY;
      void main(){ float a = (1.0 - smoothstep(9.0, 32.0, vY)) * uK; gl_FragColor = vec4(uCol, a);
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(new THREE.CylinderGeometry(78, 78, 34, 72, 1, true), m); o.position.set(CEN[0], 17 - 0.5, CEN[1]); o.renderOrder = -50; o.frustumCulled = false; o.name = 'haze';
  return { haze: o, u };
}

// ---------------------------------------------------------------------------------------------------------------------
// rock, drift, pond, firs on the hills
// ---------------------------------------------------------------------------------------------------------------------
function rockBlob(rx, ry, rz, seed) {
  let g = new THREE.IcosahedronGeometry(1, 5); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, cl = new Float32Array(p.count * 3); const rock = col('#7C8497'), rock2 = col('#9A96A6'), snow = col(GROUND_SNOW), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 0.11 * sin(x * 3.1 + seed) * cos(z * 2.7 + seed * 1.3) + 0.07 * sin(y * 4.3 + x * 2.0 + seed * 2) + 0.04 * sin(x * 8 + z * 7 + y * 6 + seed) + 0.025 * sin(x * 17 - z * 13 + seed);
    const r = 1 + n; const sn = ss(0.2, 0.55, y + 0.2 * sin(x * 5 + z * 4 + seed));
    p.setXYZ(i, x * r * rx * (1 + 0.04 * sn), y * r * ry + sn * 0.05, z * r * rz * (1 + 0.04 * sn));
    c.copy(rock).lerp(rock2, 0.5 + 0.5 * sin(x * 6 + z * 5 + y * 3)).lerp(snow, sn); cl[i * 3] = c.r; cl[i * 3 + 1] = c.g; cl[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.computeVertexNormals(); worldUV(g, 2.5);
  return mesh(g, snowMaterial({ vertexColors: true, color: '#FFFFFF', roughness: 0.9, normalScale: new THREE.Vector2(0.35, 0.35) }));
}
function driftMesh(len, depth, h, seed) {
  const g = new THREE.PlaneGeometry(len * 1.06, depth * 1.06, 120, 60); g.rotateX(-PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), u = x / (len / 2), v = z / (depth / 2), e = hypot(u, v), f = max(0, 1 - e * e);
    const wind = 1 + 0.10 * sin(u * 2.2 + seed) - 0.10 * v; const y = f > 0 ? h * 0.93 * f ** 0.85 * wind * (1 - 0.14 * ss(-0.3, 1, -u * 0.8)) + 0.022 * sin(x * 7 + z * 3 + seed) * f : -0.03;
    p.setY(i, max(-0.03, y));
  }
  g.computeVertexNormals(); worldUV(g, 3); return mesh(g, snowMaterial(), true, true);
}
function pondBank(cx, cz, a, b) {
  const D = [-0.12, -0.04, 0.04, 0.14, 0.28, 0.40, 0.52], H = [0.012, 0.10, 0.19, 0.25, 0.18, 0.07, 0.0]; const N = 160, R = D.length;
  const pos = new Float32Array(N * R * 3), idx = [];
  for (let i = 0; i < N; i++) {
    const th = (i / N) * PI * 2, lump = 1 + 0.18 * sin(5 * th + 1) + 0.12 * sin(11 * th + 2);
    for (let j = 0; j < R; j++) { const d = D[j] + (j > 2 ? 0.05 * sin(3 * th + j) : 0); const o = (i * R + j) * 3; pos[o] = cx + (a + d) * cos(th); pos[o + 1] = j === 0 || j === R - 1 ? H[j] : H[j] * lump; pos[o + 2] = cz + (b + d) * sin(th); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) { const a0 = i * R + j, a1 = ((i + 1) % N) * R + j; idx.push(a0, a1, a0 + 1, a1, a1 + 1, a0 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  worldUV(g, 3); return mesh(g, snowMaterial(), false, true);
}
function hillFirs() {
  const geo = new THREE.ConeGeometry(1, 1, 7, 1); geo.translate(0, 0.5, 0); const tiers = [[], [], []]; let n = 0;
  for (let k = 0; k < 400 && n < 78; k++) {
    const r = 32 + 46 * rnd(k, 1), th = rnd(k, 2) * PI * 2, x = CEN[0] + cos(th) * r, z = CEN[1] + sin(th) * r;
    if (z > -4 || (x > 33 && x < 58 && z > -40 && z < -20)) continue;
    const H = 3.2 + 3.4 * rnd(k, 3), y = terrainY(x, z) - 0.15, tint = col('#2C5C55').lerp(col('#3F6E5C'), rnd(k, 4)).lerp(col('#1F4A48'), rnd(k, 5) * 0.4), yaw = rnd(k, 6) * 7;
    for (let t = 0; t < 3; t++) { const rr = H * 0.21 * (1 - 0.27 * t), hh = H * 0.46; const c = tint.clone().lerp(col('#DDE6F4'), 0.22 + 0.12 * t); tiers[t].push({ m: new THREE.Matrix4().compose(V(x, y + H * (0.1 + 0.27 * t), z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), V(rr, hh, rr)), c }); }
    n++;
  }
  const g = new THREE.Group(); const mat = std('#ffffff', { roughness: 0.9 }); tiers.forEach((l) => g.add(instanced(geo, mat, l, { cast: false })));
  g.name = 'hillFirs'; return g;
}

// ---------------------------------------------------------------------------------------------------------------------
// birch: white bark with dark marks, bent trunk, branches, twigs and snow lumps (all instanced)
// ---------------------------------------------------------------------------------------------------------------------
let BARKMAT;
const barkMat = () => (BARKMAT ||= std('#FFFFFF', { map: barkTex(), roughness: 0.78, bumpMap: barkTex(), bumpScale: 0.35 }));
/** Raw birch data in world coordinates: { trunk: Mesh, branches, twigs, snow } (lists for instancing). */
export function birchParts({ x = 0, z = 0, h = 7, r = 0.24, seed = 1 } = {}) {
  const y0 = terrainY(x, z), a = rnd(seed, 1) * PI * 2, k = 0.22 + 0.26 * rnd(seed, 2);
  const bx = (y) => { const f = y / h; return sin(a) * k * f * f * 1.4 + sin(f * 5 + seed) * 0.05; }, bz = (y) => { const f = y / h; return cos(a) * k * f * f * 1.4 + cos(f * 4 + seed * 1.7) * 0.05; };
  const rad = (y) => r * (1.12 - 0.76 * (y / h)) * (1 + 0.45 * exp(-y * 5));
  const g = new THREE.CylinderGeometry(r * 0.38, r * 1.15, h, 14, 30, true); g.translate(0, h / 2, 0);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const s = rad(y) / (r * (1.15 - 0.77 * (y / h))); p.setXYZ(i, p.getX(i) * s + bx(y), y, p.getZ(i) * s + bz(y)); uv.setY(i, uv.getY(i) * h / 1.6); }
  g.computeVertexNormals(); g.translate(x, y0, z);
  const trunk = mesh(g, barkMat()); trunk.name = `birch-${seed}`;
  const branches = [], twigs = [], snow = [];
  const nb = 12 + (seed % 3), bark = col('#E6E1D4'), twig = col('#5A423F'), flake = col('#F3F7FF');
  const addCyl = (list, base, dir, len, rb, c) => list.push({ m: along(base, dir, rb, len, rb), c });
  const lump = (base, dir, len, rb, n) => { for (let q = 0; q < n; q++) { const s = (q + 0.5) / n; P3.copy(base).addScaledVector(dir, len * s); P3.y += rb * 0.9 + 0.006; snow.push({ m: along(P3.clone(), dir, rb * 2.4, len * 0.3 / n * 1.4, rb * 1.9), c: flake }); } };
  for (let b = 0; b < nb; b++) {
    const f = 0.40 + 0.58 * (b / (nb - 1)) + (rnd(b, seed + 5) - 0.5) * 0.04, y = h * f, az = b * 2.39996 + seed + rnd(b, seed + 6) * 0.5;
    const el = 0.35 + 0.55 * f + 0.25 * rnd(b, seed + 7), L = (0.9 + 2.2 * (1 - f)) * (0.7 + 0.5 * rnd(b, seed + 8)), rb = max(0.012, r * 0.30 * (1 - 0.55 * f));
    const base = V(x + bx(y), y0 + y, z + bz(y)); const dir = V(cos(el) * sin(az), sin(el), cos(el) * cos(az)).normalize();
    addCyl(branches, base, dir, L, rb, bark.clone().multiplyScalar(0.92 + 0.08 * rnd(b, seed + 9))); const end = base.clone().addScaledVector(dir, L);
    const dir2 = dir.clone().add(V(0, 0.42, 0)).normalize(); addCyl(branches, end, dir2, L * 0.55, rb * 0.55, bark); const end2 = end.clone().addScaledVector(dir2, L * 0.55);
    lump(base, dir, L, rb, 2); lump(end, dir2, L * 0.55, rb * 0.55, 1);
    for (let t = 0; t < 5; t++) {
      const s = 0.28 + 0.72 * (t / 4), tb = base.clone().addScaledVector(dir, L * s); const td = dir.clone().applyAxisAngle(UP, (t % 2 ? 1 : -1) * (0.5 + 0.5 * rnd(t, b + seed))).add(V(0, 0.3 + 0.3 * rnd(t, b), 0)).normalize(); const tl = (0.45 + 0.5 * rnd(t, b + 3)) * (1 - 0.4 * f);
      addCyl(twigs, tb, td, tl, 0.0105, twig); if (t % 2 === 0) lump(tb, td, tl, 0.0105, 1);
      for (let q = 0; q < 2; q++) { const fb = tb.clone().addScaledVector(td, tl * (0.5 + 0.4 * q)); const fd = td.clone().applyAxisAngle(UP, (q ? 1 : -1) * (0.7 + 0.4 * rnd(q, t + b))).add(V(0, 0.15, 0)).normalize(); addCyl(twigs, fb, fd, 0.3 + 0.2 * rnd(q, t + 9), 0.0055, twig); }
    }
    for (let t = 0; t < 2; t++) { const tb = end2.clone(); const td = dir2.clone().applyAxisAngle(UP, (t ? 1 : -1) * 0.6).add(V(0, 0.2, 0)).normalize(); addCyl(twigs, tb, td, 0.5, 0.008, twig); }
  }
  return { trunk, branches, twigs, snow };
}
const GEO_CYL = (() => { let g; return () => (g ||= (() => { const c = new THREE.CylinderGeometry(0.42, 1, 1, 5, 1); c.translate(0, 0.5, 0); return c; })()); })();
const GEO_LUMP = (() => { let g; return () => (g ||= new THREE.SphereGeometry(1, 8, 6)); })();
function birchGroup(partsList) {
  const g = new THREE.Group(); partsList.forEach((p) => g.add(p.trunk));
  const cat = (k) => partsList.flatMap((p) => p[k]);
  g.add(instanced(GEO_CYL(), std('#FFFFFF', { roughness: 0.8 }), cat('branches'), { cast: true }), instanced(GEO_CYL(), std('#FFFFFF', { roughness: 0.85 }), cat('twigs'), { cast: false }), instanced(GEO_LUMP(), snowMaterial({ color: '#F2F6FF', normalScale: new THREE.Vector2(0.3, 0.3) }), cat('snow'), { cast: false }));
  return g;
}
/** One birch (for tests or other shots): { group, trunk }. Positioned at (x, z) in world coordinates. */
export function birch(opts = {}) { const p = birchParts(opts); return { group: birchGroup([p]), trunk: p.trunk }; }

// ---------------------------------------------------------------------------------------------------------------------
// log pile, hay sled + round bale, red sledge, fence, presents
// ---------------------------------------------------------------------------------------------------------------------
function logPile() {
  const g = new THREE.Group(), list = []; const geo = new THREE.CylinderGeometry(1, 1, 1, 18, 1); geo.rotateX(PI / 2);
  const mats = [std('#FFFFFF', { map: logBarkTex(), roughness: 0.95 }), std('#FFFFFF', { map: endGrainTex(), roughness: 0.85 }), std('#FFFFFF', { map: endGrainTex(), roughness: 0.85 })];
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let row = 0; row < 3; row++) { const n = row % 2 ? 9 : 10; for (let i = 0; i < n; i++) {
    const s = row * 31 + i; const rr = 0.118 + 0.016 * rnd(s, 1), len = 1.4 * (0.95 + 0.05 * rnd(s, 2)); const x = -1.3 + 0.13 + i * 0.26 + (row % 2 ? 0.13 : 0) + (rnd(s, 3) - 0.5) * 0.01;
    e.set(0, (rnd(s, 4) - 0.5) * 0.05, (rnd(s, 5) - 0.5) * 0.3); q.setFromEuler(e);
    list.push({ m: new THREE.Matrix4().compose(V(x, 0.125 + row * 0.235, (rnd(s, 6) - 0.5) * 0.08), q.clone(), V(rr, rr, len)) });
  } }
  const logs = new THREE.InstancedMesh(geo, mats, list.length); list.forEach((l, i) => logs.setMatrixAt(i, l.m)); logs.castShadow = logs.receiveShadow = true; g.add(logs);
  const sn = snowMaterial({ normalScale: new THREE.Vector2(0.4, 0.4) });
  g.add(at(ball(1, sn, 1.3, 0.075, 0.72, 24), 0, 0.76, 0)); for (const [x, z, s] of [[-0.6, -0.3, 0.8], [0.4, 0.28, 0.7], [0.95, -0.1, 0.55], [-1.0, 0.25, 0.5]]) g.add(at(ball(0.2, sn, s * 1.2, 0.3, s * 0.9), x, 0.78, z));
  const proxy = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 1.3), new THREE.MeshBasicMaterial({ visible: false })); proxy.position.y = 0.4; proxy.name = 'logPileProxy'; g.add(proxy);
  g.name = 'logPile'; return g;
}
/** Hay sled (1.8 x 1.2 x 0.15) carrying a round bale (diameter 1.1, length 1.6 along x, centre height 0.70). Origin = ground below the bale centre. */
export function baleMesh({ cards = 900 } = {}) {
  const g = new THREE.Group(); const wood = std('#8B5E3C', { roughness: 0.9 });
  g.add(at(box(1.8, 0.06, 1.2, wood, 0.012), 0, 0.12, 0)); for (const z of [-0.5, 0.5]) g.add(at(box(1.84, 0.09, 0.07, std('#6E4A2E', { roughness: 0.9 }), 0.02), 0, 0.045, z));
  const R = 0.55, cy = 0.70; const cg = new THREE.CylinderGeometry(R, R, 1.6, 56, 1); cg.rotateZ(PI / 2);
  const bale = new THREE.Mesh(cg, [std('#FFFFFF', { map: strawSkinTex(), roughness: 0.95 }), std('#FFFFFF', { map: strawCapTex(), roughness: 0.95 }), std('#FFFFFF', { map: strawCapTex(), roughness: 0.95 })]); bale.position.y = cy; bale.castShadow = bale.receiveShadow = true; bale.name = 'bale'; g.add(bale);
  for (const x of [-0.52, 0, 0.52]) { const t = new THREE.CylinderGeometry(R + 0.006, R + 0.006, 0.03, 56, 1, true); t.rotateZ(PI / 2); g.add(at(mesh(t, std('#8A7236', { roughness: 0.9, side: THREE.DoubleSide }), false, true), x, cy, 0)); }
  const dust = snowMaterial({ normalScale: new THREE.Vector2(0.3, 0.3) }); g.add(at(ball(1, dust, 0.62, 0.028, 0.26, 20), 0.05, cy + R + 0.004, 0.02));
  // straw cards: blades standing out of the skin and the round faces
  const card = new THREE.PlaneGeometry(0.17, 0.13); card.translate(0, 0.065, 0); const list = []; const ax = V(1, 0, 0), B = new THREE.Matrix4();
  const place = (pos, n, tang, s, roll) => { const u = n.clone().multiplyScalar(0.72).addScaledVector(tang, 0.5).normalize(); const side = V().crossVectors(u, n).normalize(); if (side.lengthSq() < 1e-4) side.set(0, 0, 1); const fwd = V().crossVectors(side, u); B.makeBasis(side, u, fwd); const q = new THREE.Quaternion().setFromRotationMatrix(B); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, roll)); list.push({ m: new THREE.Matrix4().compose(pos, q, V(s, s, s)) }); };
  const nSkin = Math.round(cards * 0.72), nCap = Math.round(cards * 0.14);
  for (let i = 0; i < nSkin; i++) { const f = rnd(i, 51) * PI * 2 - PI; const phi = f * 0.75; const x = (rnd(i, 52) - 0.5) * 1.56; const n = V(0, cos(phi), sin(phi)); place(V(x, cy + R * cos(phi), R * sin(phi)).addScaledVector(n, -0.004), n, ax.clone().multiplyScalar(rnd(i, 53) - 0.5), 0.7 + 0.8 * rnd(i, 54), (rnd(i, 55) - 0.5) * 1.6); }
  for (const sgn of [-1, 1]) for (let i = 0; i < nCap; i++) { const rr = 0.5 * sqrt(rnd(i + sgn * 7, 61)), a = rnd(i + sgn * 7, 62) * PI * 2; const n = V(sgn, 0, 0); const rad = V(0, cos(a), sin(a)); place(V(sgn * 0.8, cy + rr * cos(a), rr * sin(a)), n, rad.multiplyScalar(0.6), 0.6 + 0.7 * rnd(i + sgn * 7, 63), (rnd(i, 64) - 0.5) * 1.6); }
  const cardMat = std('#FFFFFF', { map: strawCardTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95, emissive: col('#2a1d06'), emissiveIntensity: 0.4 });
  g.add(instanced(card, cardMat, list, { cast: false }));
  const loose = []; for (let i = 0; i < 44; i++) { const a = rnd(i, 71) * PI * 2, rr = 0.75 + 0.55 * rnd(i, 72); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, rnd(i, 73) * 7, 0, 'YXZ')); loose.push({ m: new THREE.Matrix4().compose(V(cos(a) * rr * 0.9, 0.006, sin(a) * rr * 0.6), q, V(0.8, 0.8, 0.8)) }); }
  g.add(instanced(card, cardMat, loose, { cast: false }));
  g.userData.bale = bale; return g;
}
function redSledge() {
  const g = new THREE.Group(); const red = lacquer('#C8232C', { roughness: 0.45 }), steel = new THREE.MeshStandardMaterial({ color: '#8C93A3', metalness: 0.8, roughness: 0.32 }), wood = std('#7A4A2C');
  for (const z of [-0.17, 0.17]) {
    const pts = [[-0.5, 0.03, z], [-0.2, 0.014, z], [0.3, 0.014, z], [0.5, 0.045, z], [0.58, 0.13, z], [0.54, 0.22, z], [0.46, 0.245, z]].map((p) => V(...p));
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.011, 8, false), steel));
    for (const x of [-0.38, 0.0, 0.34]) g.add(at(box(0.035, 0.15, 0.03, wood, 0.008), x, 0.09, z));
  }
  for (let i = 0; i < 5; i++) g.add(at(box(0.96, 0.03, 0.084, red, 0.01), 0, 0.185, -0.2 + i * 0.1));
  for (const x of [-0.3, 0.3]) g.add(at(box(0.05, 0.03, 0.5, wood, 0.01), x, 0.162, 0));
  g.add(at(box(0.04, 0.05, 0.48, red, 0.012), 0.5, 0.22, 0));
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.52, 0.22, 0), V(0.68, 0.12, 0.06), V(0.9, 0.012, 0.18), V(1.2, 0.01, 0.2)]), 30, 0.008, 6, false), std('#E6D2A0', { roughness: 0.95 })));
  g.name = 'sledge'; return g;
}
function splitRailFence(x0, x1, z) {
  const g = new THREE.Group(), wood = std('#8A6A4C', { roughness: 0.95 }), sn = snowMaterial({ normalScale: new THREE.Vector2(0.3, 0.3) }); const n = Math.round((x1 - x0) / 1.25);
  const postX = (i) => x0 + (i * (x1 - x0)) / n;
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.74, 8), wood); p.position.set(postX(i) + s * 0.025, 0.345, z); p.rotation.z = s * 0.12; p.rotation.x = (rnd(i, s + 3) - 0.5) * 0.04; g.add(p); }
  for (let i = 0; i < n; i++) for (const y of [0.2, 0.42, 0.62]) { const L = (x1 - x0) / n + 0.16; const r = mesh(new THREE.CylinderGeometry(0.036, 0.04, L, 8), wood); r.rotation.z = PI / 2 + (rnd(i, y * 9) - 0.5) * 0.03; r.position.set((postX(i) + postX(i + 1)) / 2, y + 0.04 * (rnd(i, y * 5) - 0.5), z + (rnd(i, y * 7) - 0.5) * 0.03); g.add(r); if (y > 0.6) g.add(at(ball(1, sn, L * 0.46, 0.035, 0.05, 12), r.position.x, 0.675, z)); }
  g.name = 'fence'; return g;
}
function present(w, h, d, boxCol, ribCol, metal) {
  const g = new THREE.Group(); const rb = new THREE.MeshStandardMaterial({ color: ribCol, metalness: metal ? 0.85 : 0.1, roughness: metal ? 0.28 : 0.6, emissive: metal ? '#2a2108' : '#000000' });
  g.add(at(box(w, h, d, lacquer(boxCol, { roughness: 0.5 }), 0.012), 0, h / 2, 0), at(box(w * 1.02, h * 1.02, w * 0.14, rb, 0.004), 0, h / 2, 0), at(box(w * 0.14, h * 1.02, d * 1.02, rb, 0.004), 0, h / 2, 0));
  for (const s of [-1, 1]) { const l = mesh(new THREE.TorusGeometry(w * 0.13, w * 0.04, 8, 20), rb); l.position.set(s * w * 0.12, h + w * 0.1, 0); l.rotation.y = s * 0.45; l.rotation.x = 0.2; g.add(l); }
  g.add(at(ball(w * 0.06, rb), 0, h + w * 0.06, 0)); return g;
}

// ---------------------------------------------------------------------------------------------------------------------
// decorated little fir: 40 individually switchable warm bulbs, gold star, 6 red bows
// ---------------------------------------------------------------------------------------------------------------------
function starGeo(R, r, depth) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5, k = i % 2 ? r : R; if (i) s.lineTo(cos(a) * k, sin(a) * k); else s.moveTo(cos(a) * k, sin(a) * k); } s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: R * 0.1, bevelThickness: R * 0.1, bevelSegments: 3 }); g.translate(0, 0, -depth / 2); return g;
}
function bow() {
  const g = new THREE.Group(), m = velvet('#C8202F');
  for (const s of [-1, 1]) { g.add(at(ball(0.036, m, 1.25, 0.8, 0.5, 12), s * 0.032, 0.006, 0)); const t = box(0.016, 0.07, 0.01, m, 0.004); t.position.set(s * 0.016, -0.04, 0); t.rotation.z = s * 0.28; g.add(t); }
  g.add(at(ball(0.015, m, 1, 1, 0.9, 10), 0, 0.006, 0.004)); return g;
}
function decoratedFir(H = 1.6) {
  const f = boughFir({ H, R: 0.62, y0: 0.2, tiers: 16, most: 14, least: 6, step: 0.08, leaf: 0.11, seed: 71, snow: 0.9 }); const g = f.group; const tips = f.tips;
  const N = 40, order = Array.from({ length: N }, (_, i) => rnd(i, 91)); const bpos = [];
  for (let i = 0; i < N; i++) { const t = tips[min(tips.length - 1, Math.floor(((i + 0.5) / N) * tips.length + (rnd(i, 92) - 0.5) * 1.5))]; bpos.push(t.p.clone().multiplyScalar(0.9).add(V(0, -0.02, 0))); }
  const warm = [col('#FFC46B'), col('#FFD98A'), col('#FFB45C'), col('#FFE2A8')]; const bcol = bpos.map((_, i) => warm[i % 4]);
  const bulbs = instanced(new THREE.SphereGeometry(0.026, 12, 9), new THREE.MeshBasicMaterial({ toneMapped: false }), bpos.map((p, i) => ({ m: new THREE.Matrix4().makeTranslation(p.x, p.y, p.z), c: col('#3A2A1C') })), { cast: false, recv: false });
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(bpos.flatMap((p) => [p.x, p.y, p.z]), 3)); gp.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  const glow = new THREE.Points(gp, new THREE.PointsMaterial({ size: 0.22, sizeAttenuation: true, map: haloTex(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); glow.frustumCulled = false;
  const star = mesh(starGeo(0.07, 0.034, 0.02), new THREE.MeshStandardMaterial({ color: '#F4C650', metalness: 0.8, roughness: 0.28, emissive: '#6B4A08', emissiveIntensity: 0.8 })); star.position.set(0, H + 0.075, 0); star.name = 'star';
  const bows = new THREE.Group(); for (let i = 0; i < 6; i++) { const t = tips[min(tips.length - 1, Math.floor((0.1 + 0.15 * i) * tips.length) + 1)]; const b = bow(); b.position.copy(t.p).multiplyScalar(0.94).add(V(0, 0.04, 0)); b.rotation.y = atan2(t.p.x, t.p.z); bows.add(b); }
  g.add(bulbs, glow, star, bows);
  const level = new Float32Array(N); const manual = new Float32Array(N).fill(-1);
  let lastT = 0; const apply = (T) => {
    lastT = T; let dirty = false;
    for (let i = 0; i < N; i++) {
      const L = manual[i] >= 0 ? manual[i] : clamp01(T * 1.6 - order[i] * 0.6);
      if (abs(L - level[i]) < 1e-4) continue; level[i] = L; dirty = true;
      const c = col('#3A2A1C').lerp(bcol[i].clone().multiplyScalar(1.25), L); bulbs.setColorAt(i, c);
      const gc = gp.attributes.color; const k = L * L * 0.55; gc.setXYZ(i, bcol[i].r * k, bcol[i].g * k, bcol[i].b * k);
    }
    if (dirty) { bulbs.instanceColor.needsUpdate = true; gp.attributes.color.needsUpdate = true; }
  };
  apply(0);
  return { group: g, tips, apply, again: () => apply(lastT), manual, count: N, level, star };
}

// ---------------------------------------------------------------------------------------------------------------------
// cottages on the far east hill; 14 emissive windows (instanced) with halos
// ---------------------------------------------------------------------------------------------------------------------
function cottage(c, h) {
  const g = new THREE.Group(); g.position.set(c.x, h, c.z); g.rotation.y = c.rot; g.updateMatrix();
  const { w, d } = c, wallH = 2.4, rise = 1.4, wall = std(c.wall, { roughness: 0.88 }), roofM = std(c.roof, { roughness: 0.8 }), sn = snowMaterial({ normalScale: new THREE.Vector2(0.3, 0.3) });
  g.add(at(box(w + 0.14, 1.4, d + 0.14, std('#8A8398', { roughness: 0.95 }), 0.03), 0, -0.4, 0));
  g.add(at(box(w, wallH, d, wall, 0.04), 0, wallH / 2, 0));
  const shp = new THREE.Shape(); shp.moveTo(-d / 2, 0); shp.lineTo(d / 2, 0); shp.lineTo(0, rise); shp.closePath(); const gg = new THREE.ExtrudeGeometry(shp, { depth: w, bevelEnabled: false }); gg.rotateY(-PI / 2); gg.translate(w / 2, wallH - 0.01, 0); g.add(mesh(gg, wall));
  const ov = 0.32, hz = d / 2 + ov, Ls = hypot(hz, rise), al = atan2(rise, hz);
  for (const s of [-1, 1]) {
    const slab = box(w + 0.5, 0.14, Ls + 0.02, roofM, 0.03); slab.position.set(0, wallH + rise / 2 + 0.06, s * hz / 2); slab.rotation.x = s * al; g.add(slab);
    const top = box(w + 0.46, 0.12, Ls - 0.06, sn, 0.05); top.position.set(0, wallH + rise / 2 + 0.06 + 0.11 * cos(al), s * (hz / 2 + 0.11 * sin(al) - 0.03)); top.rotation.x = s * al; g.add(top);
  }
  g.add(at(box(w + 0.55, 0.14, 0.34, sn, 0.07), 0, wallH + rise + 0.16, 0));
  g.add(at(box(0.5, 1.2, 0.5, std('#9A4A3A', { roughness: 0.9 }), 0.02), w * 0.24, wallH + rise * 0.7 + 0.5, -d * 0.12), at(ball(0.36, sn, 1, 0.34, 1, 14), w * 0.24, wallH + rise * 0.7 + 1.12, -d * 0.12));
  g.add(at(box(0.9, 1.7, 0.1, std('#7B4B2E', { roughness: 0.8 }), 0.02), 0, 0.85, d / 2 + 0.03), at(ball(0.014, std('#E0B050', { metalness: 0.8, roughness: 0.3 }), 1, 1, 1, 8), 0.28, 0.85, d / 2 + 0.1), at(ball(0.5, sn, 1.2, 0.18, 0.7, 14), 0, 0.08, d / 2 + 0.5));
  const win = []; const frame = std('#F4E8CF', { roughness: 0.8 });
  const addWin = (lx, ly, lz, ry) => { const nrm = V(sin(ry), 0, cos(ry)); const m = new THREE.Matrix4().compose(V(lx, ly, lz).addScaledVector(nrm, 0.042), new THREE.Quaternion().setFromAxisAngle(UP, ry), V(0.7, 0.88, 1)); win.push(m.premultiply(g.matrix)); const f = box(0.82, 1.0, 0.07, frame, 0.012); f.position.set(lx, ly, lz); f.rotation.y = ry; g.add(f); };
  addWin(-w * 0.3, 1.5, d / 2 + 0.034, 0); addWin(w * 0.3, 1.5, d / 2 + 0.034, 0);
  if (c.win === 3) addWin(-w / 2 - 0.034, 1.5, 0, -PI / 2);
  g.traverse((o) => { o.castShadow = o.isMesh; o.receiveShadow = true; }); return { group: g, win };
}

// ---------------------------------------------------------------------------------------------------------------------
// particles: soft round flakes and low glints (CPU positions, GPU round sprite + near-lens fade)
// ---------------------------------------------------------------------------------------------------------------------
function pointsMat({ color, opacity, additive, minPx, near }) {
  const u = { uColor: { value: col(color) }, uOpacity: { value: opacity }, uPx: { value: 540 }, uMinPx: { value: minPx }, uNear: { value: near } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: !additive, depthTest: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, toneMapped: false,
    vertexShader: `attribute float aSize; attribute float aLevel; uniform float uPx, uMinPx, uNear; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(-mv.z, 0.1);
        gl_PointSize = max(uMinPx, aSize * uPx * projectionMatrix[1][1] / d); gl_Position = projectionMatrix * mv;
        vA = aLevel * smoothstep(uNear, uNear + 0.7, length(mv.xyz)); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vA;
      void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.25, r) * vA * uOpacity; if (a < 0.015) discard;
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }`,
  });
  return { m, u };
}
function particles(cap, o) {
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(cap * 3), size = new Float32Array(cap), lvl = new Float32Array(cap).fill(1);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); g.setAttribute('aLevel', new THREE.BufferAttribute(lvl, 1));
  const { m, u } = pointsMat(o); const pts = new THREE.Points(g, m); pts.frustumCulled = false; const v2 = new THREE.Vector2();
  pts.onBeforeRender = (renderer) => { const rt = renderer.getRenderTarget(); if (rt) u.uPx.value = rt.height * 0.5; else { renderer.getDrawingBufferSize(v2); u.uPx.value = v2.y * 0.5; } };
  pts.geometry.setDrawRange(0, 0); return { pts, pos, size, lvl, u, g };
}
const FL = { x0: -28, x1: 12, z0: -14, z1: 12, H: 7.5 };
function flakeSystem(N = 6000) {
  const s = particles(N, { color: '#FFFFFF', opacity: 0.8, additive: false, minPx: 1.2, near: 0.8 });
  const seed = new Float32Array(N * 8);
  for (let i = 0; i < N; i++) { const o = i * 8; seed[o] = FL.x0 + (FL.x1 - FL.x0) * rnd(i, 1); seed[o + 1] = FL.H * rnd(i, 2); seed[o + 2] = FL.z0 + (FL.z1 - FL.z0) * rnd(i, 3); seed[o + 3] = 0.12 + 0.10 * rnd(i, 4); seed[o + 4] = 0.07 + 0.02 * rnd(i, 5); seed[o + 5] = 0.5 + 0.9 * rnd(i, 6); seed[o + 6] = rnd(i, 7) * PI * 2; seed[o + 7] = rnd(i, 8) * PI * 2; s.size[i] = 0.03 + 0.02 * rnd(i, 9); }
  s.g.attributes.aSize.needsUpdate = true;
  s.step = (t, count) => { const n = min(N, Math.floor(count)); s.pts.visible = n > 0; s.g.setDrawRange(0, n); if (!n) return; const p = s.pos;
    for (let i = 0; i < n; i++) { const o = i * 8; let y = (seed[o + 1] - seed[o + 3] * t) % FL.H; if (y < 0) y += FL.H; const w = seed[o + 5] * t + seed[o + 6]; p[i * 3] = seed[o] + seed[o + 4] * sin(w); p[i * 3 + 1] = y + 0.02; p[i * 3 + 2] = seed[o + 2] + seed[o + 4] * cos(w * 0.8 + seed[o + 7]); }
    s.g.attributes.position.needsUpdate = true; };
  return s;
}
const GL = { x0: -24, x1: 12, z0: -10, z1: 5 };
function glintSystem(N = 2500) {
  const s = particles(N, { color: '#FFF6E2', opacity: 0.35, additive: true, minPx: 1.6, near: 0.5 });
  for (let i = 0; i < N; i++) s.size[i] = 0.012 + 0.006 * rnd(i, 3); s.g.attributes.aSize.needsUpdate = true;
  s.step = (t, count) => { const n = min(N, Math.floor(count)); s.pts.visible = n > 0; s.g.setDrawRange(0, n); if (!n) return; const p = s.pos, l = s.lvl;
    for (let i = 0; i < n; i++) { const P = 2.2 + 1.6 * rnd(i, 1), ph = rnd(i, 2) * P, k = Math.floor((t + ph) / P), f = (t + ph) / P - k; const x = GL.x0 + (GL.x1 - GL.x0) * rnd(i, 10 + (k % 97)), z = GL.z0 + (GL.z1 - GL.z0) * rnd(i, 130 + (k % 89));
      const onIce = ((x / 4.3) ** 2 + ((z + 3) / 2.9) ** 2) < 1; p[i * 3] = x; p[i * 3 + 1] = 0.012 + 0.07 * rnd(i, 200 + (k % 83)); p[i * 3 + 2] = z; l[i] = onIce ? 0 : sin(PI * f) ** 4; }
    s.g.attributes.position.needsUpdate = true; s.g.attributes.aLevel.needsUpdate = true; };
  return s;
}

// ---------------------------------------------------------------------------------------------------------------------
// valley()
// ---------------------------------------------------------------------------------------------------------------------
const PRINT_PATH = [[4.9, 0.4], [0.4, 0.2], [-2.0, 0.1], [-3.8, -0.8], [-4.6, -2.0], [-5.4, -2.3], [-7.5, -2.7], [-7.7, -4.6], [-6.4, -5.4], [-4.2, -5.4], [-3.9, -6.4]];
export const BALE_S = 0.76; // bale group scale: diameter 0.77 m, top 0.875 m (his waist when risen; his crouched hat and the mitten arm reach decide it)
const POND = { cx: 0, cz: -3, a: 4.0, b: 2.6 };
const BIRCHES = [[-4.6, -6.0], [-6.8, -6.6], [-9.2, -6.4], [-11.8, -5.8], [-13.6, -4.6], [-13.2, -7.8], [-15.0, -6.0], [-3.8, -4.8], [-4.9, -1.0], [-17.5, -7.0]]; // last birch moved from (-17.5, 5.5): it stood on the camera side of the final chorus (plan rule: nothing tall south of z +3)
function footprints() {
  const pts = []; let k = 0, next = 0, run = 0;
  for (let s = 0; s < PRINT_PATH.length - 1; s++) {
    const [x0, z0] = PRINT_PATH[s], [x1, z1] = PRINT_PATH[s + 1], L = hypot(x1 - x0, z1 - z0), hx = (x1 - x0) / L, hz = (z1 - z0) / L;
    for (; next < run + L; next += 0.55) { const d = next - run, side = (k++ % 2 ? 1 : -1) * 0.12; const x = x0 + hx * d - hz * side, z = z0 + hz * d + hx * side; if ((x / 4.5) ** 2 + ((z + 3) / 3.05) ** 2 < 1) continue; pts.push({ x, z, hx, hz }); }
    run += L;
  }
  const g = new THREE.PlaneGeometry(0.46, 0.30, 30, 20); g.rotateX(-PI / 2); const p = g.attributes.position, cl = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), e = hypot(x / 0.225, z / 0.14), mound = 0.02 * ss(1, 0.5, e);
    const fore = hypot((x - 0.055) / 0.10, z / 0.058), heel = hypot((x + 0.105) / 0.038, z / 0.045), mask = max(ss(1.0, 0.72, fore), ss(1.0, 0.72, heel));
    p.setY(i, max(e < 1 ? 0.004 : 0.0005, 0.0005 + mound - mask * 0.028)); const sh = 1 - 0.12 * mask; cl[i * 3] = sh * 0.98; cl[i * 3 + 1] = sh * 0.99; cl[i * 3 + 2] = sh;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.computeVertexNormals(); worldUV(g, 0.9);
  const list = pts.map((q) => ({ m: new THREE.Matrix4().compose(V(q.x, terrainY(q.x, q.z), q.z), new THREE.Quaternion().setFromAxisAngle(UP, atan2(-q.hz, q.hx)), V(1, 1, 1)) }));
  const im = instanced(g, snowMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, normalScale: new THREE.Vector2(0.4, 0.4) }), list, { cast: false }); im.name = 'footprints';
  return { mesh: im, points: pts };
}

export function valley() {
  const group = new THREE.Group(); group.name = 'peekabooValley'; const occluders = [];
  const terrain = buildTerrain(), { dome, u: skyU } = buildSky(), { haze, u: hazeU } = buildHaze(); group.add(terrain, dome, haze, hillFirs());
  dome.position.set(0, 0, 0);

  // star, pink clouds (sprites far out, depth-tested so hills hide them)
  const starDir = V(cos(35 * PI / 180) * cos(22.5 * PI / 180), sin(35 * PI / 180), -cos(35 * PI / 180) * sin(22.5 * PI / 180)); const SC = V(0, 1.5, -6);
  const starMat = () => new THREE.SpriteMaterial({ map: haloTex(), color: '#FFF7E0', transparent: true, depthWrite: false, opacity: 0, toneMapped: false, fog: false });
  const star = new THREE.Sprite(starMat()); star.position.copy(SC).addScaledVector(starDir, 85); star.scale.setScalar(3.4); star.renderOrder = -90; group.add(star);
  const starCore = new THREE.Sprite(starMat()); starCore.position.copy(star.position); starCore.scale.setScalar(1.1); starCore.renderOrder = -89; group.add(starCore);
  const clouds = []; for (let i = 0; i < 8; i++) { const az = [-2.6, -3.0, -2.2, -3.4, 0.2, -1.2, 1.1, -1.9][i], el = (8 + 14 * rnd(i, 3)) * PI / 180; const d = V(cos(el) * cos(az), sin(el), cos(el) * sin(az)); const m = new THREE.SpriteMaterial({ map: cloudTex(), color: '#FFB8C6', transparent: true, depthWrite: false, opacity: 0, toneMapped: false, fog: false }); const s = new THREE.Sprite(m); s.position.copy(SC).addScaledVector(d, 88); s.scale.set(34 + 22 * rnd(i, 4), 7 + 4 * rnd(i, 5), 1); s.renderOrder = -88; group.add(s); clouds.push(s); }

  // Far Boulder B1 (8,0,-20): 1.5 h x 2.4 x 1.6
  const boulder = rockBlob(1.25, 0.60, 0.7, 3.1); boulder.position.set(8, 0.36, -20); boulder.rotation.y = 0.12; boulder.name = 'boulderB1'; group.add(boulder); occluders.push(boulder);

  // pond: ice + snowy rim bank
  const iceGeo = new THREE.CircleGeometry(1, 96); iceGeo.rotateX(-PI / 2); iceGeo.scale(POND.a, 1, POND.b);
  const ice = new THREE.Mesh(iceGeo, new THREE.MeshPhysicalMaterial({ color: '#C4DDF2', map: iceMap(), roughness: 0.10, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, normalMap: iceNormal(), normalScale: new THREE.Vector2(0.28, 0.28), envMapIntensity: 1.3, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  ice.position.set(POND.cx, 0.01, POND.cz); ice.receiveShadow = true; ice.name = 'ice'; group.add(ice, pondBank(POND.cx, POND.cz, POND.a, POND.b));

  // firs and drift
  const firs = [[-5.8, -8.0, 5], [4.6, -7.2, 9]].map(([x, z, s]) => { const f = boughFir({ H: 3.5, R: 1.15, y0: 0.5, tiers: 22, most: 18, least: 7, step: 0.11, leaf: 0.19, seed: s }); f.group.position.set(x, 0, z); f.group.rotation.y = s; group.add(f.group); return f; });
  const drift = driftMesh(3.2, 1.8, 1.05, 2.3); drift.position.set(-1.8, 0, -6.9); drift.name = 'driftD1'; group.add(drift); occluders.push(drift);

  // birch copse (one set of instanced branches for all ten)
  const parts = BIRCHES.map(([x, z], i) => birchParts({ x, z, h: 6 + 2 * rnd(i, 21), r: 0.122 + 0.081 * rnd(i, 22), seed: 3 + i * 5 }));
  const birchG = birchGroup(parts); birchG.name = 'birchCopse'; group.add(birchG); parts.forEach((p) => occluders.push(p.trunk));

  // log pile, hay sled + bale, family sledge, fence
  const pile = logPile(); pile.position.set(-5.4, 0, -3.6); pile.scale.y = 1.2; group.add(pile); occluders.push(pile);
  const bale = baleMesh(); bale.scale.setScalar(BALE_S); bale.position.set(-10.6, 0, -3.1); group.add(bale); occluders.push(bale.userData.bale);
  const sledge = redSledge(); sledge.position.set(7.6, 0, -0.8); sledge.rotation.y = 0.05; group.add(sledge);
  const fence = splitRailFence(6, 11, -3.2); group.add(fence);

  // little decorated fir and presents
  const little = decoratedFir(1.6); little.group.position.set(-14.5, 0, 3.2); little.group.rotation.y = 0.6; group.add(little.group);
  const presents = new THREE.Group(); const pr = present(0.26, 0.20, 0.24, '#C8202F', '#F2C250', true); pr.position.set(-14.0, 0, 3.9); pr.rotation.y = 0.4; const pt = present(0.22, 0.18, 0.22, '#1F9C95', '#D5DAE4', true); pt.position.set(-14.9, 0, 3.8); pt.rotation.y = -0.3; presents.add(pr, pt); presents.visible = false; group.add(presents);

  // village
  const village = new THREE.Group(); village.name = 'village'; const winM = []; COTTAGES.forEach((c, i) => { const q = cottage(c, PADS[i].h); village.add(q.group); winM.push(...q.win); });
  const winOn = col('#FFC873').multiplyScalar(1.15), winOff = col('#26324F');
  const winMesh = instanced(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: windowTex(), toneMapped: false, side: THREE.DoubleSide }), winM.map((m) => ({ m, c: winOff.clone() })), { cast: false, recv: false });
  const wgeo = new THREE.BufferGeometry(); const wp = []; winM.forEach((m) => { const p = V().setFromMatrixPosition(m); const n = V(0, 0, 1).transformDirection(m); wp.push(p.x + n.x * 0.5, p.y, p.z + n.z * 0.5); });
  wgeo.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wgeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(winM.length * 3), 3));
  const wglow = new THREE.Points(wgeo, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: true, map: haloTex(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); wglow.frustumCulled = false;
  village.add(winMesh, wglow); group.add(village);
  const winLevel = new Float32Array(winM.length).fill(-1);

  // footprints and particles
  const fp = footprints(); group.add(fp.mesh);
  const flakes = flakeSystem(6000), glints = glintSystem(2500); flakes.pts.renderOrder = 5; glints.pts.renderOrder = 4; group.add(flakes.pts, glints.pts);

  const sunDir = V(-1, 0.1, -0.25).normalize(), tmpC = new THREE.Color();
  const setC = (target, v) => { if (v === undefined || v === null) return; if (v.isColor) target.copy(v); else target.set(v); };
  const update = (t, ctx = {}) => {
    const T = ctx.t ?? t;
    if (ctx.skyTop) setC(skyU.uTop.value, ctx.skyTop);
    if (ctx.skyHorizon) setC(skyU.uHor.value, ctx.skyHorizon);
    const hz = ctx.fog ? (ctx.fog.color ?? ctx.fog) : (ctx.skyHorizon ?? null); if (hz) setC(hazeU.uCol.value, hz);
    if (ctx.sun) {
      if (ctx.sun.dir) { sunDir.set(...ctx.sun.dir); if (ctx.sun.elev !== undefined) { const hh = hypot(sunDir.x, sunDir.z) || 1; sunDir.set(sunDir.x / hh, Math.tan(ctx.sun.elev * PI / 180), sunDir.z / hh); } sunDir.normalize(); skyU.uSunDir.value.copy(sunDir); }
      if (ctx.sun.color) setC(skyU.uSunCol.value, ctx.sun.color);
      skyU.uGlow.value = ctx.sun.elev !== undefined ? 0.2 + 0.5 * clamp01(1 - ctx.sun.elev / 40) : 0.35;
    }
    const sv = clamp01(ctx.star ?? 0); star.material.opacity = sv * (0.85 + 0.15 * sin(T * 2.3)); starCore.material.opacity = sv; star.visible = starCore.visible = sv > 0;
    const cv = clamp01(ctx.clouds ?? 0); if (ctx.cloudColor) clouds.forEach((c) => c.material.color.set(ctx.cloudColor)); clouds.forEach((c, i) => { c.material.opacity = cv * (0.42 + 0.2 * rnd(i, 8)); c.visible = cv > 0; });
    // windows: first six on the song words (windowTimes), the rest ramp with ctx.windows
    const wv = clamp01(ctx.windows ?? 0), wt = ctx.windowTimes; let wd = false; const gc = wgeo.attributes.color;
    for (let i = 0; i < winLevel.length; i++) { let L = wv; if (i < 6 && wt && wt.length >= 6) L = clamp01((T - wt[i]) / 0.3) * (T < wt[i] ? 0 : 1); L = Math.round(L * 1000) / 1000; if (abs(L - winLevel[i]) < 1e-4) continue; winLevel[i] = L; wd = true; winMesh.setColorAt(i, tmpC.copy(winOff).lerp(winOn, L)); gc.setXYZ(i, 1.0 * L * 0.45, 0.72 * L * 0.45, 0.38 * L * 0.45); }
    if (wd) { winMesh.instanceColor.needsUpdate = true; gc.needsUpdate = true; }
    little.apply(clamp01(ctx.bulbs ?? 0));
    const pv = T >= (ctx.presentsAt ?? 131.0); presents.visible = pv; if (pv) { const k = clamp01((T - (ctx.presentsAt ?? 131.0)) / 0.4); presents.scale.setScalar(0.4 + 0.6 * (1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2)); }
    if (ctx.flakeColor) setC(flakes.u.uColor.value, ctx.flakeColor); flakes.u.uOpacity.value = min(0.8, ctx.flakeOpacity ?? 0.8);
    flakes.step(T, ctx.flakes ?? 0); glints.step(T, ctx.glints ?? 0);
  };

  const spots = {
    girlStart: [5.4, 0.8], boyStart: [6.3, 1.2], mommyStart: [7.2, 0.3], sledge: [7.6, -0.8], fence: { z: -3.2, x0: 6, x1: 11 },
    boulder: [8, -20], santaB1: [8, -21], drift: [-1.8, -6.9], santaD1: [-2.3, -7.85], santaD1out: [-3.8, -7.0],
    shoreGirl: [0.4, 1.0], shoreBoy: [1.2, 1.4], shoreMommy: [1.9, 0.6], pond: { cx: POND.cx, cz: POND.cz, a: POND.a, b: POND.b, y: 0.01 }, firs: [[-5.8, -8.0], [4.6, -7.2]],
    pile: [-5.4, -3.6], santaPile: [-5.4, -4.5], copseEntryGirl: [-3.6, -0.2], earsGirl: [-4.4, -1.1],
    sleigh: { x0: -8.0, x1: -6.2, z: -1.6 }, deer: [-9.4, -1.6], bale: [-10.6, -3.1], baleCentreY: 0.53, baleTopY: 0.95, santaBale: [-10.6, -3.8],
    c4Girl: [-8.9, -0.5], c4Boy: [-9.6, -0.3], c4Mommy: [-8.4, 0.5], patSpot: [-9.45, -2.95], foreheadTarget: [-9.85, 1.12, -2.75], hayCardHead: [-10.4, 0.8, -2.45],
    fir: [-14.5, 3.2], presentRed: [-14.0, 3.9], presentTeal: [-14.9, 3.8], watchGirl: [-13.4, 2.0], watchBoy: [-13.2, 3.0], watchMommy: [-12.4, 3.9],
    takeoff: [[-9.4, -1.6], [-12.5, -1.2], [-16, 0.2]], takeoffLift: [-22, 2.0],
    birches: BIRCHES.map((b) => [...b]), birchWrong: [-4.9, -1.0], village: COTTAGES.map((c, i) => [c.x, PADS[i].h, c.z]), starDir: starDir.toArray(),
    printPath: PRINT_PATH.map((p) => [...p]), prints: fp.points.map((p) => [p.x, p.z]),
  };
  return { group, update, spots, terrainY, occluders, ice, boulder, drift, pile, bale, sledge, fence, presents, firs, little, village, windows: { count: winLevel.length, level: winLevel }, setBulb: (i, v) => { little.manual[i] = v; little.again(); }, flakes, glints, birchParts: parts };
}
