// Episode 56 v2 "Joy to the World", level 5 realism: plants, trees, rocks and their materials. Opt-in (setting.joy2).
// Everything is code-built except the photo textures (Poly Haven, CC0; storage/media/episode-56-env/SOURCES.json).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const col = (c) => new THREE.Color(c);
export function rnd(seed) { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
export const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
export const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m; };

// ------------------------------------------------------------------ textures
export async function loadTextures() {
  const L = new THREE.TextureLoader(); const out = {};
  const one = async (name, kind) => { const t = await L.loadAsync(`/media/episode-56-env/${name}_${kind}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (kind === 'col') t.colorSpace = THREE.SRGBColorSpace; return t; };
  await Promise.all(['grass', 'soil', 'path', 'rock', 'bark', 'wood', 'snow', 'sand'].map(async (n) => { out[n] = { col: await one(n, 'col'), nor: await one(n, 'nor') }; }));
  const hdr = await new RGBELoader().loadAsync('/media/episode-56-env/sky.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping; out.sky = hdr;
  return out;
}
/** a textured surface with its own tiling */
export function textured(set, rep = 1, o = {}) {
  const map = set.col.clone(); const nor = set.nor.clone(); for (const t of [map, nor]) { t.repeat.set(rep, rep); t.needsUpdate = true; }
  return new THREE.MeshStandardMaterial({ map, normalMap: nor, roughness: 0.85, metalness: 0, ...o });
}

// ------------------------------------------------------------------ noise and rocks
const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
export function noise3(x, y, z) {
  const ix = floor(x), iy = floor(y), iz = floor(z); const f = (a) => a * a * (3 - 2 * a); const fx = f(x - ix), fy = f(y - iy), fz = f(z - iz);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(hash(ix, iy, iz), hash(ix + 1, iy, iz), fx), l(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), fx), fy), l(l(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), fx), l(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), fx), fy), fz);
}
export const fbm = (x, y, z, o = 4) => { let v = 0, a = 0.5; for (let i = 0; i < o; i++) { v += a * noise3(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return v; };
/** texture coordinates from the facing of each triangle, `k` tiles per metre */
export function boxUV(geo, k = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo; const p = g.attributes.position; const uv = new Float32Array(p.count * 2);
  const a = V(), b = V(), c = V(), n = V(), e = V();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.copy(c).sub(b).cross(e.copy(a).sub(b));
    const ax = abs(n.x), ay = abs(n.y), az = abs(n.z);
    [a, b, c].forEach((v, j) => { uv[(i + j) * 2] = (ax > ay && ax > az ? v.z : v.x) * k; uv[(i + j) * 2 + 1] = (ay >= ax && ay >= az ? v.z : v.y) * k; });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
export function rockGeo(r, seed, detail = 4, amp = 0.34) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const p = g.attributes.position; const v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const big = fbm(v.x * 1.4 + seed, v.y * 1.4, v.z * 1.4, 3) - 0.45; const fine = fbm(v.x * 5 + seed * 3, v.y * 5, v.z * 5, 3) - 0.45;
    const k = 1 + big * amp * 2 + fine * amp * 0.35; v.multiplyScalar(k * r); if (v.y < -r * 0.45) v.y = -r * 0.45 + (v.y + r * 0.45) * 0.2; p.setXYZ(i, v.x, v.y, v.z);
  }
  // smooth normals over the welded surface, then box texture coordinates
  const key = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  g.computeVertexNormals(); const nn = g.attributes.normal; const sum = new Map();
  for (let i = 0; i < p.count; i++) { const k = key(i); const s = sum.get(k) || V(); s.add(v.fromBufferAttribute(nn, i)); sum.set(k, s); }
  for (let i = 0; i < p.count; i++) { v.copy(sum.get(key(i))).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
  return boxUV(g, 0.8);
}

// ------------------------------------------------------------------ wind shared by grass, leaves and flowers
export const uTime = { value: 0 };
function sway(shader, amp, ref) {
  shader.uniforms.uTime = uTime;
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec3 ip = instanceMatrix[3].xyz;
      float wk = clamp(position.y / ${ref.toFixed(3)}, 0.0, 1.0);
      float wv = sin(uTime * 1.7 + ip.x * 0.9 + ip.z * 0.6) + 0.45 * sin(uTime * 3.1 + ip.x * 2.3 - ip.z * 1.7);
      transformed.x += wv * ${amp.toFixed(4)} * wk * wk; transformed.z += wv * ${(amp * 0.6).toFixed(4)} * wk * wk;
    #endif`);
}

// ------------------------------------------------------------------ grass
/** a clump of thin curved blades, darker at the root */
export function clumpGeo(seed, blades = 13, h = 0.17, spread = 0.11) {
  const R = rnd(seed); const pos = [], colr = [], nor = [], idx = [];
  const base = col('#33521c'), mid = col('#5f8a2a'), tip = col('#a9c558');
  for (let b = 0; b < blades; b++) {
    const a = R() * PI * 2, d = sqrt(R()) * spread; const ox = cos(a) * d, oz = sin(a) * d; const lean = a + (R() - 0.5) * 1.6;
    const H = h * (0.55 + R() * 0.75), w = 0.0055 + R() * 0.004, bend = H * (0.15 + R() * 0.55); const face = lean + PI / 2;
    const n0 = pos.length / 3; const SEG = 3;
    for (let s = 0; s <= SEG; s++) {
      const u = s / SEG; const x = ox + cos(lean) * bend * u * u, z = oz + sin(lean) * bend * u * u, y = H * (u - 0.18 * u * u); const ww = w * (1 - u * 0.92);
      const c = u < 0.5 ? base.clone().lerp(mid, u * 2) : mid.clone().lerp(tip, (u - 0.5) * 2);
      for (const q of [-1, 1]) { pos.push(x + cos(face) * ww * q, y, z + sin(face) * ww * q); colr.push(c.r, c.g, c.b); nor.push(cos(lean) * 0.35, 0.93, sin(lean) * 0.35); }
    }
    for (let s = 0; s < SEG; s++) { const i = n0 + s * 2; idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
const flipless = 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'; // thin leaves are lit the same from both sides
/** material for grass; uFrost 1 = flattened white frost */
export function grassMaterial() {
  const uFrost = { value: 1 };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    sway(s, 0.022, 0.16); s.uniforms.uFrost = uFrost;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFrost;').replace('#include <project_vertex>', 'transformed.y *= 1.0 - 0.55 * uFrost;\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFrost;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.79, 0.82), uFrost * 0.85);')
      .replace('#include <normal_fragment_begin>', flipless);
  };
  m.customProgramCacheKey = () => 'joy2-grass'; m.userData.uFrost = uFrost; return m;
}

// ------------------------------------------------------------------ leaves
const leafShape = (c, x, y, len, wid, ang, fill, vein) => {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = fill; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.4, -wid, len, 0); c.quadraticCurveTo(len * 0.4, wid, 0, 0); c.fill();
  c.strokeStyle = vein; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, 0); c.stroke(); c.restore();
};
export function leafTexture(kind, seed = 3) {
  const R = rnd(seed);
  return canvasTex(256, 256, (c) => {
    if (kind === 'needle') { // a drooping fir sprig
      c.strokeStyle = '#4a3524'; c.lineWidth = 4; c.beginPath(); c.moveTo(128, 250); c.lineTo(128, 14); c.stroke();
      for (let i = 0; i < 330; i++) { const u = R(); const y = 246 - u * 232; const s = i % 2 ? 1 : -1; const len = 86 * (1 - u * 0.82) * (0.6 + R() * 0.5); c.strokeStyle = `hsl(${128 + R() * 22},${34 + R() * 20}%,${20 + R() * 17}%)`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(128, y); c.quadraticCurveTo(128 + s * len * 0.6, y - 6, 128 + s * len, y - 14 - R() * 16); c.stroke(); }
      return;
    }
    if (kind === 'blossom') {
      for (let i = 0; i < 46; i++) leafShape(c, 40 + R() * 176, 40 + R() * 176, 24 + R() * 14, 10, R() * PI * 2, `hsl(${92 + R() * 20},45%,${36 + R() * 14}%)`, 'rgba(230,240,190,0.5)');
      for (let i = 0; i < 40; i++) { const x = 36 + R() * 184, y = 36 + R() * 184, r = 11 + R() * 9, a0 = R() * 6; const L = 82 + R() * 13; for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * PI * 2; c.fillStyle = `hsl(${336 + R() * 14},80%,${L}%)`; c.beginPath(); c.ellipse(x + cos(a) * r * 0.6, y + sin(a) * r * 0.6, r * 0.62, r * 0.46, a, 0, PI * 2); c.fill(); } c.fillStyle = '#e8b13c'; c.beginPath(); c.arc(x, y, r * 0.24, 0, PI * 2); c.fill(); }
      return;
    }
    const n = kind === 'birch' ? 62 : 54; const size = kind === 'birch' ? 30 : 46;
    c.strokeStyle = '#5a4630'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(128, 236); c.quadraticCurveTo(128 + (i - 2.5) * 26, 150, 128 + (i - 2.5) * 40, 40 + R() * 40); c.stroke(); }
    for (let i = 0; i < n; i++) { const a = R() * PI * 2, d = sqrt(R()) * 92; const x = 128 + cos(a) * d, y = 122 + sin(a) * d; leafShape(c, x, y, size * (0.7 + R() * 0.55), size * 0.34, Math.atan2(y - 150, x - 128) + (R() - 0.5) * 1.5, `hsl(${82 + R() * 30},${42 + R() * 22}%,${25 + R() * 22}%)`, 'rgba(205,225,140,0.55)'); }
  });
}
/** leaf cards, lit as one rounded crown; uFrost 1 = pale frosted leaves */
export function leafMaterial(tex, crown = [0, 0, 0]) {
  const uFrost = { value: 0 }; const uCrown = { value: V(...crown) };
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75, color: '#ffffff', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.09 });
  m.onBeforeCompile = (s) => {
    sway(s, 0.04, 0.3); s.uniforms.uFrost = uFrost; s.uniforms.uCrown = uCrown;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uCrown;').replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
      #ifdef USE_INSTANCING
        transformedNormal = normalize(normalMatrix * (normalize(instanceMatrix[3].xyz - uCrown) + vec3(0.0, 0.9, 0.0)));
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFrost;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.78, 0.80), uFrost * 0.75);').replace('#include <normal_fragment_begin>', flipless);
  };
  m.customProgramCacheKey = () => 'joy2-leaf'; m.userData.uFrost = uFrost; return m;
}
export function cards(mat, list, size, parent, cast = true) {
  const g = new THREE.PlaneGeometry(size, size); const im = new THREE.InstancedMesh(g, mat, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((l, i) => { q.setFromEuler(e.set(l.rx || 0, l.ry || 0, l.rz || 0, 'YXZ')); m.compose(l.p, q, V(l.s, l.s, l.s)); im.setMatrixAt(i, m); });
  im.castShadow = cast; im.receiveShadow = true;
  if (cast) im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.42 });
  parent?.add(im); return im;
}

// ------------------------------------------------------------------ wood: tapered tubes with bark
export function tube(points, sides = 10, rings = 6, vScale = 1) {
  const P = points.map((p) => V(p[0], p[1], p[2])); const curve = new THREE.CatmullRomCurve3(P); const n = (points.length - 1) * rings;
  const radius = (u) => { const x = u * (points.length - 1); const i = min(points.length - 2, floor(x)); const k = x - i; return points[i][3] * (1 - k) + points[i + 1][3] * k; };
  const pos = [], uv = [], idx = []; let side = V(1, 0, 0); let len = 0, prev = curve.getPoint(0);
  const r0 = points[0][3]; const around = max(1, Math.round(r0 * 2 * PI * vScale));
  for (let i = 0; i <= n; i++) {
    const u = i / n; const c = curve.getPoint(u); const t = curve.getTangent(u); len += c.distanceTo(prev); prev = c;
    side.addScaledVector(t, -side.dot(t)); if (side.lengthSq() < 1e-5) side.set(0, 0, 1).addScaledVector(t, -t.z); side.normalize();
    const bit = t.clone().cross(side).normalize(); const r = radius(u);
    for (let s = 0; s <= sides; s++) { const a = s / sides * PI * 2; const k = r * (1 + 0.09 * sin(a * 5 + u * 9) * (r > 0.08 ? 1 : 0)); const q = c.clone().addScaledVector(side, cos(a) * k).addScaledVector(bit, sin(a) * k); pos.push(q.x, q.y, q.z); uv.push(s / sides * around, len * vScale); }
  }
  for (let i = 0; i < n; i++) for (let s = 0; s < sides; s++) { const a = i * (sides + 1) + s, b = a + 1, c = a + sides + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a broadleaf or birch of height h: { wood: geometry, leaves: [cards] } */
export function broadleaf(seed, h, { birch = false } = {}) {
  const R = rnd(seed); const parts = []; const tips = [];
  const tr = h * (birch ? 0.028 : 0.05);
  const lean = (R() - 0.5) * h * 0.08;
  parts.push(tube([[0, 0, 0, tr * 1.5], [lean * 0.1, h * 0.12, 0, tr], [lean * 0.6, h * 0.45, 0, tr * 0.75], [lean, h * 0.78, 0, tr * 0.4], [lean, h * 0.93, 0, tr * 0.12]], 10, 5, 1.6));
  const branches = birch ? 11 : 10;
  for (let i = 0; i < branches; i++) {
    const u = 0.34 + i / branches * 0.55; const a = i * 2.39 + R(); const len = h * (birch ? 0.2 : 0.3) * (1 - (u - 0.34) * 0.75) * (0.75 + R() * 0.5);
    const y0 = h * u; const x0 = lean * u; const ex = x0 + cos(a) * len, ez = sin(a) * len, ey = y0 + len * (birch ? 0.75 : 0.55);
    const mx = x0 + cos(a) * len * 0.55, mz = sin(a) * len * 0.55, my = y0 + len * 0.22;
    parts.push(tube([[x0, y0, 0, tr * 0.45 * (1 - u * 0.5)], [mx, my, mz, tr * 0.26], [ex, ey, ez, tr * 0.06]], 6, 4, 1.6));
    tips.push([ex, ey, ez], [mx, my + h * 0.05, mz]);
    const a2 = a + (R() - 0.5) * 2.4; const tx = mx + cos(a2) * len * 0.5, tz = mz + sin(a2) * len * 0.5, ty = my + len * 0.42;
    parts.push(tube([[mx, my, mz, tr * 0.2], [tx, ty, tz, tr * 0.04]], 5, 3, 1.6)); tips.push([tx, ty, tz]);
  }
  tips.push([lean, h * 0.95, 0], [lean, h * 0.86, 0]);
  const leaves = []; const per = birch ? 10 : 13; const spread = h * (birch ? 0.085 : 0.12);
  for (const [x, y, z] of tips) for (let i = 0; i < per; i++) { let a, b, c, d; do { a = R() * 2 - 1; b = R() * 2 - 1; c = R() * 2 - 1; d = a * a + b * b + c * c; } while (d > 1); leaves.push({ p: V(x + a * spread, y + b * spread * 0.75, z + c * spread), rx: (R() - 0.5) * 1.6, ry: R() * PI * 2, rz: (R() - 0.5) * 1.2, s: 0.7 + R() * 0.6 }); }
  return { wood: mergeGeometries(parts), leaves, card: h * (birch ? 0.085 : 0.11), crown: [lean, h * 0.62, 0] };
}
export function fir(seed, h) {
  const R = rnd(seed); const wood = tube([[0, 0, 0, h * 0.042], [0, h * 0.5, 0, h * 0.022], [0, h * 0.97, 0, h * 0.004]], 8, 4, 1.6);
  const leaves = []; const whorls = 17;
  for (let i = 0; i < whorls; i++) {
    const u = i / (whorls - 1); const y = h * (0.13 + u * 0.83); const reach = h * 0.27 * (1 - u * 0.88); const n = 11 - floor(u * 4);
    for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + i * 0.7 + R() * 0.4; const s = (reach / (h * 0.27)) * (0.85 + R() * 0.3) + 0.12; const d = reach * 0.5; leaves.push({ p: V(cos(a) * d, y - reach * 0.12 + (R() - 0.5) * h * 0.02, sin(a) * d), rx: PI / 2 + 0.34 + R() * 0.2, ry: PI / 2 - a, rz: 0, s }); }
  }
  for (let k = 0; k < 4; k++) leaves.push({ p: V(0, h * 0.96, 0), rx: 0, ry: k * PI / 4, rz: 0, s: 0.3 });
  return { wood, leaves, card: h * 0.3, crown: [0, h * 0.42, 0] };
}
export function barkBirch() {
  const R = rnd(9);
  return canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#e7e3da'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${120 + R() * 90},${115 + R() * 90},${105 + R() * 80},0.16)`; c.fillRect(R() * w, R() * h, 2 + R() * 16, 1 + R() * 2); } for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(52,44,38,${0.45 + R() * 0.45})`; c.beginPath(); c.ellipse(R() * w, R() * h, 4 + R() * 22, 1 + R() * 3.5, 0, 0, PI * 2); c.fill(); } });
}

// ------------------------------------------------------------------ flowers
const tint = (g, c, c2, axis = 'y', a = 0, b = 1) => { const p = g.attributes.position; const out = new Float32Array(p.count * 3); const k = col(c), k2 = col(c2 || c); const t = col('#000'); for (let i = 0; i < p.count; i++) { const v = axis === 'r' ? hypot(p.getX(i), p.getZ(i)) : p.getY(i); t.copy(k).lerp(k2, max(0, min(1, (v - a) / (b - a)))); out.set([t.r, t.g, t.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(out, 3)); return g; };
function petal(len, wid, lift, cup = 0.3) {
  const pos = [], idx = []; const SEG = 5;
  for (let s = 0; s <= SEG; s++) { const u = s / SEG; const w = wid * sin(PI * min(0.97, 0.12 + u * 0.82)) ; const x = len * u; const y = lift * u * u; for (const q of [-1, 0, 1]) pos.push(x, y + abs(q) * w * cup, q * w); }
  for (let s = 0; s < SEG; s++) for (let j = 0; j < 2; j++) { const a = s * 3 + j; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
}
function leafBlade(len, wid, ang, y, bend) { const g = petal(len, wid, bend, 0.5); g.rotateY(ang); g.translate(0, y, 0); return tint(g, '#3f6b22', '#78a53a', 'r', 0, len); }
/** one flower plant; kind: daisy | butter | poppy | blue | lavender | snow | pink */
export function flowerGeo(kind, h = 0.16, seed = 1) {
  const R = rnd(seed); const parts = [];
  const lean = (R() - 0.5) * 0.04; const stem = tube([[0, 0, 0, 0.0035], [lean, h * 0.6, 0, 0.0028], [lean * 1.3, h, 0.004, 0.002]], 5, 3); const s = stem.toNonIndexed(); parts.push(tint(s, '#4d7d2c', '#6d9c3c', 'y', 0, h));
  for (let i = 0; i < 3; i++) parts.push(leafBlade(h * (0.34 + R() * 0.2), h * 0.07, i * 2.2 + R(), h * (0.02 + i * 0.1), h * 0.14));
  const head = [];
  const ring = (n, len, wid, lift, c, c2, off = 0, y = 0) => { for (let i = 0; i < n; i++) { const g = petal(len, wid, lift); g.rotateY(i / n * PI * 2 + off + (R() - 0.5) * 0.2); g.translate(0, y, 0); head.push(tint(g, c, c2, 'r', 0, len)); } };
  const dome = (r, c, y, sc = 0.6) => { const g = new THREE.SphereGeometry(r, 9, 6).toNonIndexed(); g.scale(1, sc, 1); g.translate(0, y, 0); head.push(tint(g, c, '#f7d24a', 'y', y - r, y + r)); };
  if (kind === 'daisy') { ring(17, 0.032, 0.0055, 0.006, '#f4f1e6', '#ffffff'); ring(13, 0.026, 0.005, 0.011, '#f4f1e6', '#fdfdfb', 0.2, 0.002); dome(0.01, '#e9a814', 0.004); }
  else if (kind === 'butter') { ring(5, 0.028, 0.016, 0.018, '#d89a00', '#ffd93a'); dome(0.007, '#c98a10', 0.005); }
  else if (kind === 'poppy') { ring(4, 0.042, 0.03, 0.026, '#7a1208', '#e0341c'); ring(3, 0.032, 0.022, 0.03, '#7a1208', '#ee5030', 0.8, 0.003); dome(0.009, '#24160e', 0.008, 0.9); }
  else if (kind === 'blue') { ring(11, 0.027, 0.0065, 0.011, '#3550b8', '#7f9cf0'); ring(7, 0.016, 0.005, 0.014, '#27306f', '#5a68c8', 0.3, 0.003); }
  else if (kind === 'lavender') { for (let i = 0; i < 26; i++) { const g = new THREE.SphereGeometry(0.0062, 6, 5).toNonIndexed(); g.scale(1, 1.6, 1); const a = i * 2.4; g.translate(cos(a) * 0.0075, -0.055 + i * 0.0026, sin(a) * 0.0075); head.push(tint(g, '#6b55b0', '#a58ce0', 'y', -0.06, 0.02)); } }
  else if (kind === 'snow') { for (let i = 0; i < 3; i++) { const g = petal(0.028, 0.011, 0.004); g.rotateZ(-1.15); g.rotateY(i * 2.1); g.translate(0.008, -0.004, 0); head.push(tint(g, '#f2f6ee', '#ffffff', 'r', 0, 0.028)); } }
  else { ring(5, 0.028, 0.015, 0.009, '#c4447e', '#f7a8c8'); dome(0.007, '#d9a21c', 0.003); }
  for (const g of head) { g.translate(lean * 1.3, h, 0.004); parts.push(g); }
  for (const g of parts) { g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals(); }
  return mergeGeometries(parts);
}
export const flowerMat = (() => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.02 }); m.onBeforeCompile = (s) => { sway(s, 0.016, 0.18); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', flipless); }; m.customProgramCacheKey = () => 'joy2-flower'; return m; })();
/** a rose: three turns of cupped petals */
export function roseGeo(c, c2) {
  const parts = [];
  for (const [n, len, wid, lift, off] of [[5, 0.036, 0.022, 0.014, 0], [5, 0.027, 0.018, 0.022, 0.62], [4, 0.017, 0.013, 0.022, 0.2], [3, 0.01, 0.009, 0.018, 1.1]]) for (let i = 0; i < n; i++) { const g = petal(len, wid, lift, 0.55); g.rotateY(i / n * PI * 2 + off); parts.push(tint(g, c, c2, 'r', 0.004, 0.036)); }
  for (let i = 0; i < 3; i++) parts.push(leafBlade(0.055, 0.017, i * 2.1 + 0.4, -0.004, -0.008));
  return mergeGeometries(parts);
}
