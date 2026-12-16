// Episode 57 "We Wish You a Merry Christmas": the snowy village of PLAN.md 2.4. Opt-in (setting.xmas57).
// Everything that changes is a pure function of song time (update(t)). update() never moves, shows or hides a prop GROUP
// (the stage owns those); it only changes materials and child nodes.
// Heading 0 faces +z (south, the main camera side), 90 = +x. Play area is flat at y 0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const up = (t, a, len = 0.35) => smooth((t - a) / len);
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

/** song-time light layers (PLAN.md wins over PLAN-C where they differ); value 0..1 */
export const LIGHTS = { window: 41.92, houseBulbs: 67.2, street: 67.98, arch: 70.5, lamp1: 89.5, lamp2: 100.3, door: 101.72, big: 135.94, tier1: 136.0, tier2: 138.0, tier3: 140.0, star: 142.1, topStar: 158.52, shine: 166.44 };
export const lit = (layer, t) => up(t, LIGHTS[layer], 0.35);
/** v5: Santa's footstool, in the bench's frame (bench at -1.1, 3.4, heading -25; +z = in front of the seat): top height, front-back
 *  extent and width. Sized from his legs: hip joint 0.48 m when seated, thigh 0.174, shin 0.141, sole 0.19 m long */
export const FOOTSTOOL = { top: 0.285, z0: 0.205, z1: 0.40, w: 0.56 }; // toes overhang the front a little: a 0.46 front met his standing coat hem (139.9 s)
const RINGS = [19.0, 21.1, 23.3, 136.0, 138.0, 140.0, 142.1];

/** sky states S1..S4: [time, top, middle, horizon] */
const SKY = [
  [0, '#5b98ee', '#9cc9fb', '#eaf2ff'], [34.0, '#5b98ee', '#9cc9fb', '#eaf2ff'],
  [42.4, '#5468c8', '#a9a3ea', '#f2dceb'], [50.9, '#3a4aa8', '#8f86d8', '#e9d2ee'],
  [67.8, '#2e3a90', '#545bbb', '#a39be0'], [134.3, '#2a3688', '#4c55b4', '#968fda'],
  [137.0, '#202d72', '#3d479e', '#8079c8'], [185, '#202d72', '#3d479e', '#8079c8'],
];
export function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1]; const k = smooth((t - a[0]) / (b[0] - a[0]));
  const mix = (j) => col(a[j]).lerp(col(b[j]), k);
  return { top: mix(1), mid: mix(2), horizon: mix(3), firstStar: up(t, 53.1, 0.35), stars: up(t, 67.8, 3), moon: up(t, 134.3, 2.5), dusk: up(t, 34, 30) };
}

const LANE = [[0, -9.6], [-1.4, -7.2], [-3.6, -4.8], [-3.8, -2.0], [-3.9, 2.9], [-3.3, 4.2]];
/** every walked line, for keeping trees and decor clear */
export const ROUTES = [
  LANE, [[0.85, -13], [1.7, -13], [1.7, -11.3], [0, -9.6]], [[0.85, -13], [1.55, -13.15]], [[-5.6, -3.9], [-3.8, -2.8]], [[-5.4, 0.6], [-4.9, 0.2], [-4.2, -0.45], [-3.9, 0]],
  [[-3.3, 4.2], [-2.4, 3.5], [-1.1, 3.8], [-2.6, 5.6]], [[-1.1, 3.8], [1.2, 4.2], [5.5, 3.6], [12, 4]], [[9, -9], [2.2, -11.2]],
];
function segDist(x, z, pts) {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const dx = bx - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); best = min(best, hypot(x - ax - dx * u, z - az - dz * u)); }
  return best;
}
const routeDist = (x, z) => min(...ROUTES.map((r) => segDist(x, z, r)));

/** terrain: flat play area, soft snow hills beyond it */
function terrain(x, z) {
  const dx = max(0, -13 - x, x - 13), dz = max(0, -18 - z, z - 12); const d = hypot(dx, dz);
  if (d <= 0) return 0;
  const n = sin(x * 0.11 + 1.3) * cos(z * 0.09 - 0.7) + 0.5 * sin(x * 0.23 - z * 0.17);
  const k = z > 12 ? 0.3 : 1; // keep the camera side low
  return smooth(d / 34) * (4.2 + 2.6 * n) * k;
}
const onBox = (x, z, x0, z0, x1, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const STEP1 = [-6.9, -5.1, -5.9, -4.65], STEP2 = [-5.6, -0.35, -5.15, 1.15];
// v4b: the snow verges and drifts are solid underfoot (v4a walked the feet through them: up to 8 cm, clipping gate): their
// ellipsoid tops, registered as they are placed, raise the ground the feet are planted on
const BUMPS = new Map(); const bkey = (i, k) => i * 4096 + k;
function addBump(x, y0, z, sx, sy, sz, ry) { const b = { x, y0, z, sx, sy, sz, c: Math.cos(ry), s: Math.sin(ry) }; const r = Math.max(sx, sz);
  for (let i = Math.floor((x - r) / 0.5); i <= Math.floor((x + r) / 0.5); i++) for (let k = Math.floor((z - r) / 0.5); k <= Math.floor((z + r) / 0.5); k++) { const key = bkey(i, k); (BUMPS.get(key) || BUMPS.set(key, []).get(key)).push(b); } }
function bumpAt(x, z) { const L = BUMPS.get(bkey(Math.floor(x / 0.5), Math.floor(z / 0.5))); if (!L) return -1; let h = -1;
  for (const b of L) { const dx = x - b.x, dz = z - b.z; const lx = (dx * b.c - dz * b.s) / b.sx, lz = (dx * b.s + dz * b.c) / b.sz; const q = 1 - lx * lx - lz * lz; if (q > 0) h = Math.max(h, b.y0 + b.sy * Math.sqrt(q)); }
  return h; }
// v5 gate: the lane's cobbles stand 1.3 cm proud (y -0.002, 3 cm thick): feet planted on the terrain sank 2 cm into them all along
// the lane (67-125 s); the cobbled strip (6 rows, offsets -0.56..0.64 + stone radius) is ground at their top
const COBBLE_TOP = 0.014;
export const ground57 = (x, z) => (onBox(x, z, ...STEP1) || onBox(x, z, ...STEP2) ? 0.12 : Math.max(terrain(x, z), bumpAt(x, z), segDist(x, z, LANE) < 0.78 ? COBBLE_TOP : -1));

// ------------------------------------------------------------------ materials and primitives
const MATS = new Map();
/** shared, cached standard material (same look = same draw call after merging) */
function M(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!MATS.has(key)) MATS.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o }));
  return MATS.get(key);
}
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m; };
const ball = (r, mat, x, y, z, parent, sc, ws = 12, hs = 8) => { const m = mesh(new THREE.SphereGeometry(r, ws, hs), mat, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
const cyl = (r0, r1, h, mat, x, y, z, parent, seg = 12) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent);
const box = (w, h, d, mat, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
const torus = (r, tube, mat, x, y, z, parent, arc = PI * 2, seg = 24) => mesh(new THREE.TorusGeometry(r, tube, 8, seg, arc), mat, x, y, z, parent);
/** a bar from point a to point b */
function rod(a, b, r, mat, parent, seg = 8) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A);
  const m = cyl(r, r, d.length(), mat, 0, 0, 0, parent, seg); m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}
const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const tex = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, metalness: 0, ...o });
const tint = (geo, c) => { const n = geo.attributes.position.count; const a = new Float32Array(n * 3); const k = col(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
const shapeOf = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const starPts = (r, inner = 0.48, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * PI * 2 + PI / 2; const q = i % 2 ? r * inner : r; return [cos(a) * q, sin(a) * q]; });
const heartPts = (r) => Array.from({ length: 30 }, (_, i) => { const a = i / 30 * PI * 2; return [r * sin(a) ** 3, r * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16 + r * 0.12]; });
const treePts = (r) => [[0, r * 1.1], [r * 0.55, r * 0.35], [r * 0.3, r * 0.35], [r * 0.8, -r * 0.3], [r * 0.45, -r * 0.3], [r, -r * 0.8], [r * 0.2, -r * 0.8], [r * 0.2, -r * 1.05], [-r * 0.2, -r * 1.05], [-r * 0.2, -r * 0.8], [-r, -r * 0.8], [-r * 0.45, -r * 0.3], [-r * 0.8, -r * 0.3], [-r * 0.3, r * 0.35], [-r * 0.55, r * 0.35]];
const extrude = (pts, depth, bevel = 0) => new THREE.ExtrudeGeometry(shapeOf(pts), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });

/** merge every mesh under `root` by material: hundreds of small parts, few draw calls */
function bake(root, parent) {
  root.updateMatrixWorld(true);
  const bins = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== 'uv' && !(n === 'color' && o.material.vertexColors)) g.deleteAttribute(n);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(o.matrixWorld);
    const key = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '');
    if (!bins.has(key)) bins.set(key, { mat: o.material, cast: o.castShadow, recv: o.receiveShadow, list: [] });
    bins.get(key).list.push(g);
  });
  for (const b of bins.values()) { const m = new THREE.Mesh(mergeGeometries(b.list), b.mat); m.castShadow = b.cast; m.receiveShadow = b.recv; parent.add(m); }
}

// ------------------------------------------------------------------ lights: bulbs and glows
const BULB = ['#ff4a5a', '#3fd27a', '#4a8cff', '#ffe45a', '#ff8ad0', '#5fd8ff'];
function glowTexture() {
  return canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
}
let GLOW = null;
function glow(parent, x, y, z, size, color = '#fff3d6', opacity = 0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, depthWrite: false, opacity, blending: THREE.AdditiveBlending, fog: false }));
  s.position.set(x, y, z); s.scale.setScalar(size); parent.add(s); return s;
}
/** instanced bulbs: pale glass when off, bright colour when on; returns set(k(i), t) */
function bulbs(parent, pts, r, colors = BULB) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 7), new THREE.MeshBasicMaterial({ toneMapped: false }), pts.length);
  const m = new THREE.Matrix4(); pts.forEach((p, i) => { m.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m); });
  const on = pts.map((_, i) => col(colors[i % colors.length]));
  const off = on.map((c) => c.clone().lerp(col('#dfe4ee'), 0.72).multiplyScalar(0.78));
  const tmp = col('#000'); let last = '';
  const set = (k, t) => {
    const shine = t >= LIGHTS.shine - 0.02;
    const key = typeof k === 'number' && (k === 0 || (k === 1 && !shine)) ? String(k) : '';
    if (key && key === last) return; last = key;
    for (let i = 0; i < pts.length; i++) {
      const v = typeof k === 'number' ? k : k(i);
      const tw = 1.12 + (shine ? 0.45 * max(0, sin(t * 9 + i * 2.4)) : 0);
      tmp.copy(off[i]).lerp(on[i], v).multiplyScalar(1 + (tw - 1) * v); im.setColorAt(i, tmp);
    }
    im.instanceColor.needsUpdate = true;
  };
  set(0, 0); im.computeBoundingSphere(); parent.add(im); return set;
}
/** points of a sagging string between two anchors, plus its wire */
function swag(parent, a, b, sag, n, wire = M('#3f6a52')) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]); }
  for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], 0.007, wire, parent, 4).castShadow = false;
  return pts.slice(1, -1).map(([x, y, z]) => [x, y - 0.03, z]);
}

// ------------------------------------------------------------------ village pieces (static, baked)
const snowM = () => M('#eef3fa', { roughness: 0.75, emissive: '#1a2030', emissiveIntensity: 0.25 });
function wreathParts(g, r, berries = '#e8333f') {
  const leaf = [M('#2f8f4e'), M('#46a85a'), M('#23755a')];
  for (let i = 0; i < 42; i++) { const a = i / 42 * PI * 2; const q = r + (i % 3 - 1) * r * 0.13; const l = ball(r * 0.24, leaf[i % 3], cos(a) * q, sin(a) * q, (i % 2) * r * 0.1, g, [1.35, 0.6, 0.6], 8, 5); l.rotation.z = a + 1.9; }
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.3; ball(r * 0.1, M(i % 3 === 2 ? '#ffd23f' : berries, { roughness: 0.4 }), cos(a) * r, sin(a) * r, r * 0.26, g, null, 8, 6); }
  const red = M('#e8333f');
  for (const s of [-1, 1]) { const b = ball(r * 0.22, red, s * r * 0.2, -r, r * 0.28, g, [1.5, 0.85, 0.5]); b.rotation.z = s * 0.4; const tail = box(r * 0.14, r * 0.55, r * 0.06, red, s * r * 0.18, -r * 1.35, r * 0.24, g); tail.rotation.z = s * 0.3; }
  ball(r * 0.12, red, 0, -r, r * 0.34, g);
}
/** a window on a wall facing local +z: frame, mullions, shutters, sill with snow, optional flower box */
function windowUnit(g, x, y, z, w, h, glass, { shutter, flowers, frame = '#ffffff' } = {}) {
  const f = M(frame);
  box(w, h, 0.03, glass, x, y, z, g).castShadow = false;
  for (const s of [-1, 1]) { box(0.06, h + 0.12, 0.09, f, x + s * (w / 2 + 0.02), y, z + 0.02, g); box(w + 0.1, 0.06, 0.09, f, x, y + s * (h / 2 + 0.02), z + 0.02, g); }
  box(0.03, h, 0.05, f, x, y, z + 0.02, g); box(w, 0.03, 0.05, f, x, y, z + 0.02, g);
  box(w + 0.2, 0.05, 0.16, f, x, y - h / 2 - 0.07, z + 0.06, g);
  ball(0.05, snowM(), x, y + h / 2 + 0.07, z + 0.06, g, [w * 11, 0.55, 1.1]);
  if (shutter) for (const s of [-1, 1]) { const sx = x + s * (w / 2 + 0.17); box(0.22, h + 0.06, 0.05, M(shutter), sx, y, z + 0.02, g); for (let i = 0; i < 4; i++) box(0.17, 0.03, 0.07, f, sx, y - h * 0.33 + i * h * 0.22, z + 0.02, g); }
  if (flowers) {
    box(w + 0.14, 0.13, 0.16, M(flowers), x, y - h / 2 - 0.16, z + 0.1, g);
    for (let i = 0; i < 9; i++) { const px = x - w / 2 + (i + 0.5) * w / 9; ball(0.055, M('#2f8f4e'), px, y - h / 2 - 0.08, z + 0.12, g, [1, 0.8, 1], 8, 5); ball(0.032, M(['#ff4a5a', '#ffd23f', '#ff8ad0', '#ffffff'][i % 4]), px + 0.01, y - h / 2 - 0.035 + (i % 2) * 0.02, z + 0.16, g, null, 8, 5); }
  }
}
function door(g, x, z, w, h, color, wreath = true) {
  const d = M(color), trim = M('#ffffff');
  box(w, h - w / 2, 0.06, d, x, (h - w / 2) / 2, z, g);
  const arch = mesh(new THREE.CircleGeometry(w / 2, 24, 0, PI), d, x, h - w / 2, z + 0.031, g); arch.castShadow = false;
  torus(w / 2 + 0.035, 0.045, trim, x, h - w / 2, z + 0.02, g, PI);
  for (const s of [-1, 1]) { box(0.08, h - w / 2, 0.09, trim, x + s * (w / 2 + 0.035), (h - w / 2) / 2, z + 0.02, g); for (const y of [0.35, 0.95]) box(w * 0.3, 0.42, 0.025, M(color, { roughness: 0.55 }), x + s * w * 0.2, y, z + 0.04, g); }
  ball(0.04, M('#ffd23f', { roughness: 0.3, metalness: 0.4 }), x + w * 0.32, h * 0.45, z + 0.08, g);
  if (wreath) wreathParts(group(g, x, h * 0.73, z + 0.07), 0.15);
}
/** gable cottage, door on local +z; ridge along local x. o: {w,d,eave,ridge,wall,roof,door,shutter} */
function cottage(root, x, z, ry, o, glass) {
  const g = group(root, x, terrain(x, z), z, ry);
  const { w = 3.4, d = 3, eave = 2.2, ridge = 3.5, wall, roof } = o;
  const wm = M(wall), white = M('#ffffff'), rm = M(roof), rm2 = M(col(roof).multiplyScalar(0.8).getStyle());
  box(w, eave + 0.6, d, wm, 0, eave / 2 - 0.3, 0, g);
  box(w + 0.1, 0.22, d + 0.1, M('#b9b4c8'), 0, 0.1, 0, g).castShadow = false;
  const gable = extrude([[-d / 2, 0], [d / 2, 0], [0, ridge - eave]], w - 0.02); const gm = mesh(gable, wm, -w / 2 + 0.01, eave, 0, g); gm.rotation.y = PI / 2;
  for (const s of [-1, 1]) for (const e of [-1, 1]) box(0.1, eave, 0.1, white, s * w / 2, eave / 2, e * d / 2, g);
  const rise = ridge - eave, half = d / 2 + 0.28, len = hypot(rise, half), pitch = atan2(rise, half);
  for (const s of [-1, 1]) {
    const slope = group(g, 0, ridge + 0.04, 0); slope.rotation.x = s * pitch;
    box(w + 0.45, 0.07, len, rm, 0, 0, s * len / 2, slope);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) { const t = ball(0.5, (r + i) % 3 ? rm : rm2, -(w + 0.3) / 2 + (i + 0.5 + (r % 2) * 0.35) * (w + 0.3) / 12.4, 0.04, s * (len * (r + 0.9) / 6.2), slope, [(w + 0.3) / 12.5, 0.055, len / 6], 8, 5); t.castShadow = false; }
    for (let i = 0; i < 9; i++) ball(0.25, snowM(), -w / 2 - 0.1 + i * (w + 0.2) / 8, 0.07, s * (0.22 + 0.08 * sin(i * 2.3)), slope, [1.15, 0.3, 1.3 + 0.35 * sin(i * 1.7)]);
    box(w + 0.5, 0.09, 0.09, white, 0, -0.02, s * len, slope);
    for (let i = 0; i < 17; i++) { const c = mesh(new THREE.ConeGeometry(0.025, 0.09 + 0.08 * abs(sin(i * 3.1)), 6), M('#dcecfa', { roughness: 0.25 }), -w / 2 - 0.1 + i * (w + 0.2) / 16, -0.11, s * (len - 0.02), slope); c.rotation.x = PI; c.castShadow = false; }
  }
  rod([-w / 2 - 0.25, ridge + 0.09, 0], [w / 2 + 0.25, ridge + 0.09, 0], 0.085, snowM(), g);
  const brick = M('#c2554a'); box(0.34, 0.9, 0.34, brick, -w * 0.28, ridge - 0.02, -d * 0.18, g); box(0.42, 0.09, 0.42, white, -w * 0.28, ridge + 0.45, -d * 0.18, g); ball(0.2, snowM(), -w * 0.28, ridge + 0.52, -d * 0.18, g, [1.05, 0.35, 1.05]);
  door(g, 0, d / 2 + 0.02, 0.9, 1.9, o.door);
  windowUnit(g, -w * 0.31, 0.98, d / 2 + 0.02, min(0.8, w * 0.22), 0.72, glass, { shutter: o.shutter, flowers: '#d9485a' });
  windowUnit(g, w * 0.352, 0.98, d / 2 + 0.02, 0.5, 0.72, glass, { flowers: '#d9485a' });
  for (const s of [-1, 1]) { const side = group(g, s * (w / 2 + 0.02), 0, 0, s * PI / 2); windowUnit(side, 0, 1.15, 0, 0.7, 0.7, glass, { shutter: o.shutter }); const a = mesh(new THREE.CircleGeometry(0.22, 20), glass, 0, eave + 0.42, 0.02, side); a.castShadow = false; torus(0.23, 0.035, white, 0, eave + 0.42, 0.03, side); }
  return { g, eaveY: eave - 0.06, front: d / 2 + 0.3, w };
}

/** prototype trees as one vertex-coloured geometry each */
function treeGeo(kind, a, b, seed) {
  const R = rnd(seed); const parts = [];
  const add = (geo, c, x = 0, y = 0, z = 0, s) => { const g = geo.index ? geo.toNonIndexed() : geo; if (s) g.scale(...s); g.translate(x, y, z); g.deleteAttribute('uv'); parts.push(tint(g, c)); };
  const sph = (r) => new THREE.SphereGeometry(r, 10, 7);
  if (kind === 'round') {
    add(new THREE.CylinderGeometry(0.07, 0.13, 1.7, 7), '#8a6250', 0, 0.85, 0);
    for (const s of [-1, 1]) { const br = new THREE.CylinderGeometry(0.035, 0.06, 0.8, 6); br.rotateZ(s * -0.75); add(br, '#8a6250', s * 0.28, 1.6, 0); }
    add(sph(0.78), a, 0, 2.45, 0);
    for (let i = 0; i < 13; i++) { const q = 1 - (i + 0.5) / 8; const rr = sqrt(max(0, 1 - q * q)); const an = i * 2.399963 + seed; add(sph(0.34 + (i % 3) * 0.07), i % 4 === 0 ? b : a, cos(an) * rr * 0.72, 2.45 + q * 0.66, sin(an) * rr * 0.72); }
    for (let i = 0; i < 9; i++) add(sph(0.24), '#f4f8fd', (R() - 0.5) * 1.0, 3.12 + R() * 0.16, (R() - 0.5) * 1.0, [1.3, 0.45, 1.3]);
    for (let i = 0; i < 22; i++) { const q = 0.85 - i / 13; const rr = sqrt(max(0, 1 - q * q)); const an = i * 2.399963 + seed * 2; add(new THREE.SphereGeometry(0.065, 6, 5), i % 2 ? '#ffffff' : b, cos(an) * rr * 1.03, 2.45 + q * 0.98, sin(an) * rr * 1.03); }
  } else if (kind === 'pine') {
    add(new THREE.CylinderGeometry(0.1, 0.16, 0.8, 7), '#7c5946', 0, 0.4, 0);
    for (let i = 0; i < 5; i++) { const r = 1.05 - i * 0.18, y = 0.95 + i * 0.52; add(new THREE.ConeGeometry(r, 0.95, 14), i % 2 ? b : a, 0, y, 0); add(new THREE.ConeGeometry(r * 0.56, 0.4, 14), '#f4f8fd', 0, y + 0.3, 0); for (let k = 0; k < 9; k++) { const an = k / 9 * PI * 2 + i; add(new THREE.SphereGeometry(0.09, 6, 4), '#eef5fd', cos(an) * r * 0.86, y - 0.4, sin(an) * r * 0.86, [1.2, 0.6, 1.2]); } }
  } else { // birch
    add(new THREE.CylinderGeometry(0.05, 0.1, 2.6, 7), '#eae7e0', 0, 1.3, 0);
    for (let i = 0; i < 7; i++) add(sph(0.05), '#5d5660', (i % 2 ? 0.05 : -0.05), 0.35 + i * 0.3, 0.04, [1.3, 0.35, 1]);
    for (let i = 0; i < 16; i++) { const an = i * 2.4 + seed; const rr = 0.55 * (1 - i / 22); add(sph(0.28 + (i % 3) * 0.05), i % 3 ? a : b, cos(an) * rr, 1.9 + (i % 7) * 0.24, sin(an) * rr); }
    add(sph(0.26), '#f4f8fd', 0, 3.55, 0, [1.2, 0.6, 1.2]);
  }
  return mergeGeometries(parts);
}

/** v4 kitchen layout shared with the props (Xmas57Props.js): dough patches under the cuts, the oven's floor */
export const CUT_Z = -12.5, DOUGH_TOP = 0.474, OVEN_FLOOR = 0.64;
const DOUGH = [[-0.5, 0.2], [-0.12, -0.3], [0.46, 0.1]];

/** v5 (register 5, 16): each child packs their own box at the table, west to east singers' order. L: their iced cookie is laid in
 *  (it lands at F), F: the two flaps fold (0.4 s), K: the ribbon is tied (bow grows under the hands), E: tied, lifted to the hug.
 *  Every box holds two plain cookies plus its owner's iced cookie (v4: every box held star, heart and tree). */
export const PACK = {
  bundleRed: { who: 'pip', cookie: 'cookieStar', kind: 'Star', x: 0.70, L: 59.3, F: 59.7, K: 60.1, E: 60.5 },
  bundleGreen: { who: 'teo', cookie: 'cookieTree', kind: 'Tree', x: -0.70, L: 61.4, F: 61.8, K: 62.2, E: 62.6 },
  bundleYellow: { who: 'ama', cookie: 'cookieHeart', kind: 'Heart', x: 0.0, L: 63.1, F: 63.6, K: 64.1, E: 64.6 },
};
export const BOX_Z = -12.45; /** the boxes' places on the cloth (open, in front of each child) */
/** Santa opens Teo's green box on the bench and takes the tree cookie out; he ties it again before hooking it on his belt */
const GREEN_OPEN = [117.3, 117.5, 117.8, 125.0, 125.4];
/** box state at t: open 0..1 (flaps), tie 0..1 (ribbon and bow), hero (the owner's iced cookie lies in the box) */
export function boxAt(name, t) {
  const B = PACK[name]; if (!B) return { open: 0, tie: 1, hero: false };
  let open = t < B.F ? 1 : 1 - up(t, B.F, 0.4); let tie = up(t, B.K, 0.4); let hero = t >= B.F;
  if (name === 'bundleGreen' && t >= GREEN_OPEN[0]) {
    const [u0, o0, out, c0, c1] = GREEN_OPEN;
    tie = t < c0 ? 1 - up(t, u0, o0 - u0) : up(t, c0 + 0.1, c1 - c0 - 0.1); open = t < c0 ? up(t, o0, out - o0) : 1 - up(t, c0, c1 - c0 - 0.15); hero = t < out;
  }
  return { open: clamp(open), tie: clamp(tie), hero };
}
/** v5 (register 9): eating, step by step. stage 0..3 (cookieTree: whole, bite 1, bite 2, broken in two; a half: whole, 0.6, 0.25,
 *  eaten), crumbs 0..1: a little fall of crumbs after each bite, fading. Nothing scales to zero in one move. */
const EAT = { cookieTree: [118.4, 119.8, 122.6], halfA: [123.2, 123.6, 124.0], halfB: [123.35, 123.7, 124.0] };
export function eatAt(name, t) {
  const s = EAT[name]; if (!s) return { stage: 0, crumbs: 0 };
  let stage = 0, crumbs = 0;
  s.forEach((b, i) => { if (t >= b) stage = i + 1; if (t >= b && t < b + 0.7 && (i < 2 || name !== 'cookieTree')) crumbs = max(crumbs, 1 - (t - b) / 0.7); });
  return { stage, crumbs };
}
/** Bea's lamp switch on the south face of her gate post (palm onto it toward -z), for her left hand at 100.3 */
export const SWITCH2 = { p: [-4.875, 0.72, -0.195], n: [0, 0, -1] }; // v5 gate: below the wreath (at 1.1 the switch sat inside the wreath's ring: her forearm went through it, 98.7-100.3 s)
/** where Santa's right hand lets halfB fall on the footstool's right end for Biscuit (bench frame x -0.18, z 0.32, on the top) */
export const STOOL_HALF = [-1.398, 0.285, 3.614];

// ---- bitten and broken cookie outlines (2-D, the shape's own x/y; a bite is a circle whose centre lies outside the outline)
const densify = (pts, step = 0.0015) => { const out = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; const n = max(1, Math.ceil(hypot(bx - ax, by - ay) / step)); for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); } return out; };
/** the outline minus a union of circles: outline points inside a circle move onto its rim along the ray from its centre */
function biteOutline(pts, circles) {
  let P = densify(pts);
  for (let it = 0; it < 3; it++) P = P.map(([x, y]) => { for (const [cx, cy, r] of circles) { const d = hypot(x - cx, y - cy); if (d < r) { const k = r / max(1e-6, d); x = cx + (x - cx) * k; y = cy + (y - cy) * k; } } return [x, y]; });
  // drop points that bunched up on a rim
  const out = []; for (const p of P) { const q = out[out.length - 1]; if (!q || hypot(p[0] - q[0], p[1] - q[1]) > 0.0007) out.push(p); } return out;
}
/** keep the side n.p >= d of a polygon (Sutherland-Hodgman, one half-plane); the cut edge gets a jagged break line */
function breakOutline(pts, nx, ny, d, jag = 0) {
  const P = densify(pts, 0.003); const f = ([x, y]) => x * nx + y * ny - d; const out = []; let cut = -1;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; const fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) { const u = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); if (fa >= 0) cut = out.length - 1; } }
  if (!jag || cut < 0) return out;
  // the edge from out[cut] (leaving) to the next point (entering) runs along the line: zig-zag it slightly into the kept side
  const a = out[cut], b = out[(cut + 1) % out.length]; const n = 7; const zz = [];
  for (let k = 1; k < n; k++) { const u = k / n; const s = (k % 2 ? 1 : 0.35) * jag; zz.push([a[0] + (b[0] - a[0]) * u + nx * s, a[1] + (b[1] - a[1]) * u + ny * s]); }
  out.splice(cut + 1, 0, ...zz); return out;
}
const centroid = (pts) => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };
const shrinkAbout = (pts, c, k) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]);
/** Santa's two bites out of the tree cookie (shape units, r 0.056): the tip, then the upper right tier */
const BITE1 = [[0, 0.078, 0.03], [-0.02, 0.07, 0.019], [0.02, 0.069, 0.019]];
const BITE2 = [[0.058, 0.004, 0.032], [0.05, 0.026, 0.019], [0.06, -0.022, 0.017]];
/** the break line between the halves (shape units): halfA keeps n.p >= d (the holder's left), halfB the rest */
const BREAK = [0.988, 0.153, -0.004];
/** the halves' own bites while Clover and Biscuit eat them (on their outer sides) */
const HALF_BITES = { A: [[[0.045, -0.05, 0.026]], [[0.045, -0.05, 0.04], [0.02, 0.05, 0.03]]], B: [[[-0.064, -0.05, 0.026]], [[-0.064, -0.05, 0.04], [-0.03, 0.05, 0.03]]] };

// ==================================================================
export function buildXmas57() {
  GLOW = glowTexture();
  const G = new THREE.Group(); G.name = 'xmas57'; const R = rnd(57);
  const ST = new THREE.Group(); // static parts, merged at the end
  const S = { group: G, props: {}, OBSTACLES: [], ground: ground57, ROUTES, lit, skyAt, lantern: null };
  const ticks = []; // per-frame functions of t
  const ob = (name, x, z, r) => S.OBSTACLES.push({ name, x, z, r });
  const obBox = (name, x0, z0, x1, z1) => S.OBSTACLES.push({ name, x0, z0, x1, z1 });
  const white = M('#ffffff'), wood = M('#b06f4c'), woodD = M('#8a5340'), teal = M('#2fb3a6'), red = M('#e8434f'), gold = M('#f7c844', { roughness: 0.35, metalness: 0.45 }), iron = M('#4a5270', { roughness: 0.5, metalness: 0.4 }), snow = snowM();
  // window glass, lit by layer: each group of windows has its own material
  const glassMat = () => new THREE.MeshStandardMaterial({ color: '#9fc6ee', roughness: 0.2, emissive: '#fff0cc', emissiveIntensity: 0 });
  const G1 = glassMat(), G2 = glassMat(), GF = glassMat();

  // ---------------------------------------------------------------- sky, stars, moon
  const skyU = { top: { value: col('#5b98ee') }, mid: { value: col('#9cc9fb') }, hor: { value: col('#eaf2ff') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float h = max(normalize(vP).y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.02, 0.2, h)); c = mix(c, top, smoothstep(0.18, 0.62, h)); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' }));
  sky.renderOrder = -10; sky.frustumCulled = false; G.add(sky);
  const starShape = new THREE.ShapeGeometry(shapeOf(starPts(1, 0.28, 4)));
  const starM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });
  const stars = new THREE.InstancedMesh(starShape, starM, 620); stars.frustumCulled = false; G.add(stars);
  { const q = new THREE.Object3D(); for (let i = 0; i < 620; i++) { const a = R() * PI * 2, h = 0.07 + R() ** 1.3 * 0.86; const rr = sqrt(1 - h * h); q.position.set(cos(a) * rr * 330, h * 330, sin(a) * rr * 330); q.lookAt(0, 0, 0); q.scale.setScalar(i % 17 === 0 ? 1.8 : 0.45 + R() * 0.55); q.updateMatrix(); stars.setMatrixAt(i, q.matrix); } }
  // the first star (PLAN-C v2 F6): low in the north-north-east, seen out of the open back of the pavilion, under the valance
  S.firstStar = V(41.3, 25.3, -107.5);
  const first = group(G, S.firstStar.x, S.firstStar.y, S.firstStar.z);
  const firstM = new THREE.MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });
  const firstCore = new THREE.Mesh(starShape, firstM); firstCore.scale.setScalar(4); first.add(firstCore);
  const firstGlow = glow(first, 0, 0, 0, 20, '#dfe8ff');
  const moon = group(G, -70, 62, -150);
  const moonM = new THREE.MeshBasicMaterial({ color: '#fbfbff', transparent: true, opacity: 0, fog: false, toneMapped: false });
  moon.add(new THREE.Mesh(new THREE.SphereGeometry(6, 32, 20), moonM));
  const craterM = new THREE.MeshBasicMaterial({ color: '#dcdff2', transparent: true, opacity: 0, fog: false, toneMapped: false });
  for (const [x, y, r] of [[-1.8, 1.6, 1.2], [1.6, -0.8, 1.6], [-0.6, -2.6, 0.8], [2.2, 2.3, 0.6]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 20), craterM); c.position.set(x, y, sqrt(36 - x * x - y * y) + 0.12); c.lookAt(c.position.clone().multiplyScalar(2)); moon.add(c); }
  const moonGlow = glow(moon, 0, 0, 0, 34, '#cdd8ff'); moon.lookAt(0, 1, 0);
  // soft day clouds
  const puffTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.96)'); g.addColorStop(0.55, 'rgba(245,240,255,0.6)'); g.addColorStop(1, 'rgba(225,220,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const cloudM = new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, fog: false, opacity: 0.9 });
  const clouds = group(G);
  for (let c = 0; c < 14; c++) { const a = c / 14 * PI * 2 + 0.25; for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(cloudM); s.position.set(cos(a) * 250 + (k - 2.5) * 8, 42 + (c % 4) * 17 + sin(k * 2.1) * 3, sin(a) * 250); const z = 17 + (k % 3) * 7; s.scale.set(z * 1.5, z * 0.9, 1); clouds.add(s); } }

  // ---------------------------------------------------------------- ground, far ridge
  { const geo = new THREE.PlaneGeometry(260, 260, 200, 200); geo.rotateX(-PI / 2);
    const P = geo.attributes.position; const c = new Float32Array(P.count * 3); const a = col('#eef3fb'), b = col('#cfdcf4'), l = col('#e6e0f6'), t = col('#000');
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, terrain(x, z) - 0.004); const n = 0.5 + 0.5 * sin(x * 0.55 + sin(z * 0.4) * 2) * sin(z * 0.5 - x * 0.21); t.copy(a).lerp(b, n * 0.65).lerp(l, 0.5 + 0.5 * sin(x * 0.13 - z * 0.17)); c.set([t.r, t.g, t.b], i * 3); }
    geo.computeVertexNormals(); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: '#171d30', emissiveIntensity: 0.22 })); m.receiveShadow = true; G.add(m);
  }
  const ridge = (rad, base, amp, color, seed) => {
    const N = 220, pos = [], colr = [], idx = []; const low = col(color), cap = col('#f2f6ff'), mid = low.clone().lerp(cap, 0.3);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = base + amp * (0.55 * sin(a * 7 + seed) + 0.3 * sin(a * 13 + seed * 2) + 0.15 * sin(a * 29 + seed * 3)); const x = cos(a) * rad, z = sin(a) * rad;
      pos.push(x, -2, z, x, h * 0.66, z, x, h, z); for (const k of [low, mid, cap]) colr.push(k.r, k.g, k.b);
      if (i < N) { const q = i * 3; for (const j of [0, 1]) idx.push(q + j, q + 3 + j, q + 1 + j, q + 1 + j, q + 3 + j, q + 4 + j); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); G.add(m); return m;
  };
  const ridges = [ridge(118, 13, 6, '#8fb3e4', 1), ridge(152, 25, 10, '#a9a3e6', 4)];

  // ---------------------------------------------------------------- lane: cobbles, snowy verges
  { const stone = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.11, 0.03, 9), new THREE.MeshStandardMaterial({ roughness: 0.9 }), 1500); stone.receiveShadow = true;
    const verge = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), snow, 420); verge.receiveShadow = true;
    const tones = ['#b9b3d0', '#c9b9c4', '#a9b6d2', '#d3c7d8', '#b7c4cc', '#c4a9b4'].map(col);
    const q = new THREE.Object3D(); let n = 0, v = 0;
    for (let i = 1; i < LANE.length; i++) { const [ax, az] = LANE[i - 1], [bx, bz] = LANE[i]; const L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let d = 0, r = 0; d < L; d += 0.19, r++) for (let k = 0; k < 6; k++) { const off = -0.56 + k * 0.22 + (r % 2) * 0.09; q.position.set(ax + ux * d - uz * off + (R() - 0.5) * 0.03, -0.002, az + uz * d + ux * off + (R() - 0.5) * 0.03); q.rotation.set(0, R() * PI, 0); q.scale.set(0.85 + R() * 0.3, 1, 0.8 + R() * 0.3); q.updateMatrix(); if (n < 1500) { stone.setMatrixAt(n, q.matrix); stone.setColorAt(n++, tones[floor(R() * tones.length)]); } }
      for (let d = 0.05; d < L; d += 0.17) for (const s of [-1, 1]) { const off = s * (0.74 + R() * 0.05); const x = ax + ux * d - uz * off, z = az + uz * d + ux * off; if (segDist(x, z, LANE) < 0.68 || v >= 420) continue; q.position.set(x, 0, z); q.rotation.set(0, R() * PI, 0); q.scale.set(0.7 + R() * 0.6, 0.28 + R() * 0.18, 0.7 + R() * 0.6); q.updateMatrix(); verge.setMatrixAt(v++, q.matrix); addBump(x, 0, z, 0.11 * q.scale.x, 0.11 * q.scale.y, 0.11 * q.scale.z, q.rotation.y); } }
    stone.count = n; verge.count = v; G.add(stone, verge); }

  // ---------------------------------------------------------------- the bake pavilion
  { const flag = ['#d9d3e8', '#c9d5e6', '#e6d6dc', '#d3e0da'];
    for (let i = 0; i < 12; i++) for (let k = 0; k < 8; k++) box(0.485, 0.02, 0.485, M(flag[(i * 3 + k * 5) % 4]), -2.75 + i * 0.5, -0.006, -13.75 + k * 0.5, ST).castShadow = false;
    for (const x of [-2.9, 2.9]) for (const z of [-10.1, -13.9]) {
      cyl(0.08, 0.085, 2.56, white, x, 1.28, z, ST, 14); box(0.24, 0.16, 0.24, teal, x, 0.08, z, ST); box(0.22, 0.09, 0.22, teal, x, 2.45, z, ST); ball(0.07, gold, x, 2.62, z, ST);
      for (let i = 0; i < 56; i++) { const u = i / 56, a = u * PI * 10; ball(0.028, red, x + cos(a) * 0.075, 0.2 + u * 2.15, z + sin(a) * 0.075, ST, [1, 1.7, 1], 6, 5); }
      for (const s of [-1, 1]) rod([x, 2.1, z], [x - Math.sign(x) * 0.42, 2.5, z], 0.028, teal, ST);
      ob(`post_${x < 0 ? 'W' : 'E'}${z < -12 ? 'N' : 'S'}`, x, z, 0.1);
    }
    for (const z of [-10.1, -13.9]) box(5.95, 0.11, 0.11, teal, 0, 2.53, z, ST);
    for (const x of [-2.9, 2.9]) box(0.11, 0.11, 3.9, teal, x, 2.53, -12, ST);
    // striped canopy roof, two slopes and gables
    const stripes = canvasTex(512, 32, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fdfbff' : '#ea4a57'; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } });
    const canvasM = tex(stripes, { side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: stripes, emissiveIntensity: 0.22 });
    const quad = (pts, uvs) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs.flat(), 2)); g.setIndex(pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]); g.computeVertexNormals(); return g; };
    const noShade = (m) => { m.castShadow = false; m.receiveShadow = false; };
    for (const ze of [-9.75, -14.25]) noShade(mesh(quad([[-3.2, 2.56, ze], [3.2, 2.56, ze], [3.2, 3.4, -12], [-3.2, 3.4, -12]], [[0, 0], [1, 0], [1, 1], [0, 1]]), canvasM, 0, 0, 0, ST));
    for (const x of [-3.2, 3.2]) noShade(mesh(quad([[x, 2.56, -9.75], [x, 2.56, -14.25], [x, 3.4, -12]], [[0, 0], [1, 0], [0.5, 1]]), canvasM, 0, 0, 0, ST));
    rod([-3.26, 3.42, -12], [3.26, 3.42, -12], 0.055, teal, ST).castShadow = false;
    for (const x of [-3.24, 3.24]) ball(0.11, gold, x, 3.45, -12, ST);
    for (let i = 0; i < 12; i++) { const x = -3 + i * 0.545; if (abs(x - 0.8) > 0.5) ball(0.2, snow, x, 3.43, -12, ST, [1.6, 0.35, 0.9 + 0.3 * sin(i * 2)]).castShadow = false; }
    // scalloped valance with gold drops
    const scallop = (x, z, ry, i) => { const g = group(ST, x, 2.56, z, ry); const m = M(i % 2 ? '#ffffff' : '#ea4a57', { side: THREE.DoubleSide, emissive: i % 2 ? '#44444c' : '#3a0c10' }); box(0.4, 0.07, 0.015, m, 0, -0.03, 0, g).castShadow = false; const c = mesh(new THREE.CircleGeometry(0.2, 16, PI, PI), m, 0, -0.06, 0, g); c.scale.y = 0.75; c.castShadow = false; ball(0.026, gold, 0, -0.235, 0, g); };
    for (let i = 0; i < 16; i++) { scallop(-3 + i * 0.4, -9.74, 0, i); scallop(-3 + i * 0.4, -14.26, 0, i); }
    for (let i = 0; i < 11; i++) for (const x of [-3.21, 3.21]) scallop(x, -10 - i * 0.4, PI / 2, i);
    // back half-wall with wallpaper, rail and shelf
    const paper = canvasTex(1024, 192, (c, w, h) => { c.fillStyle = '#bfe4ef'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { c.fillStyle = '#d6eff6'; c.fillRect(x, 0, 24, h); } for (let i = 0; i < 60; i++) { const x = (i % 20) * 52 + 14 + (floor(i / 20) % 2) * 26, y = 34 + floor(i / 20) * 60; c.fillStyle = ['#ff6f8f', '#ffffff', '#f7b733'][i % 3]; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; c.beginPath(); c.arc(x + cos(a) * 8, y + sin(a) * 8, 6, 0, PI * 2); c.fill(); } c.fillStyle = '#2f9e7a'; c.beginPath(); c.arc(x, y, 5, 0, PI * 2); c.fill(); } });
    box(5.8, 1.1, 0.08, tex(paper), 0, 0.55, -14.02, ST);
    box(5.86, 0.08, 0.16, teal, 0, 1.13, -14, ST); box(5.84, 0.12, 0.1, teal, 0, 0.06, -13.98, ST);
    obBox('backWall', -2.9, -14.1, 2.9, -13.98);
    // cooling shelf
    for (const y of [0.6, 0.9]) { box(1.2, 0.04, 0.25, white, -0.4, y, -13.85, ST); for (const x of [-0.92, 0.12]) { rod([x, y - 0.02, -13.96], [x, y - 0.16, -13.96], 0.015, teal, ST); rod([x, y - 0.16, -13.96], [x, y - 0.03, -13.78], 0.015, teal, ST); } }
    const jar = (x, y, z, h, c) => { cyl(0.065, 0.065, h, M(c, { roughness: 0.25 }), x, y + h / 2, z, ST, 14); cyl(0.05, 0.07, 0.035, red, x, y + h + 0.012, z, ST, 14); box(0.07, h * 0.4, 0.008, white, x, y + h * 0.5, z + 0.066, ST); };
    [['#8fd8c0', 0.16], ['#ff9fc0', 0.2], ['#ffe27a', 0.13], ['#9fc8ff', 0.18]].forEach(([c, h], i) => jar(-0.85 + i * 0.17, 0.92, -13.86, h, c));
    for (let i = 0; i < 5; i++) { const x = -0.82 + i * 0.2; cyl(0.045, 0.036, 0.08, M(['#e8434f', '#3f8fe0', '#f7b733', '#2fb3a6', '#a878e0'][i]), x, 0.66, -13.85, ST); torus(0.025, 0.007, white, x + 0.05, 0.66, -13.85, ST); }
    for (let i = 0; i < 3; i++) { const p = cyl(0.09, 0.09, 0.012, M(['#bfe4ff', '#ffffff', '#ffd0dd'][i]), -0.05 + i * 0.09, 1.02, -13.93, ST, 24); p.rotation.x = PI / 2 - 0.25; }
    obBox('shelf', -1.0, -13.98, 0.2, -13.73);
    // pegs with aprons and a garland on the wall
    for (let i = 0; i < 40; i++) { const u = i / 39, x = 0.5 + u * 2.2; ball(0.05, M(i % 2 ? '#2f8f4e' : '#46a85a'), x, 1.14 - 0.13 * abs(sin(u * PI * 3)), -13.94, ST, [1.3, 0.8, 0.8], 7, 5); if (i % 4 === 2) ball(0.028, red, x, 1.1 - 0.13 * abs(sin(u * PI * 3)), -13.89, ST); }
  }

  // ---------------------------------------------------------------- kids' table, top 0.46
  { const ging = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fff6f7'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(226,48,66,0.5)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 16, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 16); });
    const cloth = tex(ging, { side: THREE.DoubleSide, roughness: 0.95 });
    for (const x of [-1.08, 1.08]) for (const z of [-12.5, -11.9]) { cyl(0.035, 0.028, 0.42, white, x, 0.21, z, ST); for (const [y, r] of [[0.36, 0.05], [0.24, 0.042], [0.05, 0.045]]) ball(r, teal, x, y, z, ST, [1, 0.6, 1]); }
    box(2.4, 0.04, 0.8, white, 0, 0.428, -12.2, ST);
    box(2.42, 0.012, 0.82, cloth, 0, 0.453, -12.2, ST).castShadow = false;
    const skirt = (len, x, z, ry) => { const g = new THREE.PlaneGeometry(len, 0.19, 60, 3); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i), v = 0.5 - q.getY(i) / 0.19; q.setXYZ(i, u, q.getY(i) - 0.02 * v * abs(sin(u * 11)), v * (0.012 + 0.018 * sin(u * 23))); } g.computeVertexNormals(); const m = mesh(g, cloth, x, 0.36, z, ST); m.rotation.y = ry; return m; };
    skirt(2.42, 0, -11.787, 0); skirt(2.42, 0, -12.613, PI); skirt(0.82, -1.213, -12.2, -PI / 2); skirt(0.82, 1.213, -12.2, PI / 2);
    for (let i = 0; i < 17; i++) { const x = -1.16 + i * 0.145; ball(0.016, white, x, 0.262 - 0.02 * abs(sin(x * 11)), -11.77 + 0.018 * sin(x * 23), ST); }
    obBox('table', -1.22, -12.62, 1.22, -11.78);
    // each child's rolled dough patch, a flour dusting and a rolling pin
    // v4: each patch lies under its child's cut (v3 cut beside the patches, so the cookies sat half in the dough edge); the patches
    // are gathered with the cutters at 34.0, so the tray later rests on the bare cloth (v3 put it on Teo's patch)
    S.dough = group(G); for (const [x, ry] of DOUGH) { const d = cyl(0.13, 0.135, 0.016, M('#f6dfae'), x, 0.466, CUT_Z, S.dough, 24); d.scale.z = 0.8; d.rotation.y = ry; for (let i = 0; i < 14; i++) ball(0.008 + R() * 0.008, white, x + (R() - 0.5) * 0.36, 0.46, CUT_Z + (R() - 0.5) * 0.24, S.dough, [1.4, 0.3, 1.4], 6, 4); }
    const pin = group(ST, 0.95, 0.485, -12.3, 0.05); const roll = cyl(0.028, 0.028, 0.22, M('#e9c9a0'), 0, 0, 0, pin); roll.rotation.z = PI / 2; for (const s of [-1, 1]) { const h = cyl(0.012, 0.012, 0.07, red, s * 0.14, 0, 0, pin); h.rotation.z = PI / 2; ball(0.017, red, s * 0.175, 0, 0, pin); }
    // sprinkle pots and a milk jug at the ends
    // v5: the pink pot stands at the east end (at -1.1, -12.45 it was under the dough bowl's rim: 2.4 cm, 10-185 s)
    [['#ff6fae', 1.0, -11.87], ['#5fc4ff', 1.12, -11.95]].forEach(([c, x, z]) => { cyl(0.035, 0.03, 0.06, white, x, 0.49, z, ST); for (let i = 0; i < 14; i++) ball(0.009, M(i % 3 ? c : '#ffe45a'), x + (R() - 0.5) * 0.045, 0.523, z + (R() - 0.5) * 0.045, ST, null, 6, 4); });
    // v4d: the milk jug stands at the east end (at the west end it stood where Granny picks up the tray)
    cyl(0.045, 0.06, 0.13, M('#8fc6ff', { roughness: 0.3 }), 1.1, 0.525, -12.08, ST); torus(0.032, 0.009, M('#8fc6ff'), 1.04, 0.53, -12.08, ST);
    // two painted stools beside the table
    for (const [x, c] of [[-2.55, '#f7b733'], [2.55, '#a878e0']]) { cyl(0.17, 0.17, 0.05, M(c), x, 0.3, -12.7, ST, 20); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; rod([x + cos(a) * 0.09, 0.29, -12.7 + sin(a) * 0.09], [x + cos(a) * 0.15, 0, -12.7 + sin(a) * 0.15], 0.022, white, ST); } ob(`stool${x < 0 ? 'W' : 'E'}`, x, -12.7, 0.18); }
  }

  // ---------------------------------------------------------------- Granny's side counter K, top 0.85
  { const g = group(ST, -2.3, 0, -11.4);
    box(0.76, 0.76, 0.56, M('#8fd0c4'), 0, 0.42, 0, g); box(0.86, 0.05, 0.64, white, 0, 0.825, 0, g); box(0.7, 0.07, 0.5, woodD, 0, 0.035, 0, g);
    for (const x of [-0.19, 0.19]) { box(0.33, 0.16, 0.02, M('#a8e0d6'), x, 0.66, 0.285, g); ball(0.022, gold, x, 0.66, 0.31, g); box(0.33, 0.4, 0.02, M('#a8e0d6'), x, 0.33, 0.285, g); box(0.23, 0.3, 0.012, M('#8fd0c4'), x, 0.33, 0.3, g); ball(0.02, gold, x - Math.sign(x) * 0.12, 0.36, 0.315, g); }
    // the same detail on the east face, seen from the table
    for (const z of [-0.13, 0.13]) { box(0.02, 0.4, 0.22, M('#a8e0d6'), 0.385, 0.33, z, g); ball(0.018, gold, 0.4, 0.36, z, g); }
    const bowl = (x, z, c, r) => { const pts = [[0, 0], [r * 0.5, 0], [r * 0.9, r * 0.35], [r, r * 0.7], [r * 0.9, r * 0.72]].map(([a, b]) => new THREE.Vector2(a, b)); mesh(new THREE.LatheGeometry(pts, 20), M(c, { side: THREE.DoubleSide, roughness: 0.35 }), x, 0.85, z, g); };
    // v4d: Granny works the dough bowl from the east end, so that end stays clear of decor (v4c had the pink bowl in her right
    // forearm's path); the yellow bowl and the two canisters stood inside the basket's footprint (clipping gate: basket 3.8 cm in
    // them), so the canisters move to the front-west corner and the eggs sit in the pink bowl at the west end
    // v5: Granny's lantern waits at the counter's front-west (-2.55, -11.25), away from the dough-bowl pick-up (v4 stood it at the
    // east end, in her forearm's path: 7.3 cm at 6.7-8.7 s and 7.5 cm at 64.5 s); the egg bowl moves over for it
    bowl(-0.36, 0.02, '#ff8ad0', 0.085);
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.4; ball(0.03, M('#fbf0e2', { roughness: 0.5 }), -0.36 + cos(a) * 0.026, 0.885, 0.02 + sin(a) * 0.026, g, [0.85, 1.15, 0.85]); }
    // (the two canisters are gone: one stood in her forearm's path taking the lantern, 6.7 cm at 66 s)
    obBox('counter', -2.73, -11.72, -1.87, -11.08); }

  // ---------------------------------------------------------------- brick oven, mouth facing +x at x -1.75
  const brick = canvasTex(256, 128, (c) => { c.fillStyle = '#f0e2da'; c.fillRect(0, 0, 256, 128); for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) { c.fillStyle = ['#cf5a48', '#d96b52', '#c24c42', '#e07a5c'][(r * 3 + i + 9) % 4]; c.fillRect(i * 32 + (r % 2) * 16 + 2, r * 16 + 2, 29, 13); } });
  const brickM = tex(brick);
  { const g = group(ST, -2.3, 0, -13.2);
    box(1.1, 0.6, 1.0, brickM, 0, 0.3, 0, g); box(1.18, 0.07, 1.06, M('#e8e2ee'), 0, 0.6, 0, g);
    // v4: the dome's lower band leaves a slot over the mouth (hidden by the arch face) so the chamber is open to the front
    const th = 0.87; const dome = mesh(new THREE.SphereGeometry(0.55, 32, 16, 0, PI * 2, 0, th), brickM, -0.02, 0.62, 0, g); dome.scale.set(0.98, 1.42, 0.9);
    const band = mesh(new THREE.SphereGeometry(0.55, 32, 6, PI + 0.5, PI * 2 - 1.0, th, PI / 2 - th), brickM, -0.02, 0.62, 0, g); band.scale.set(0.98, 1.42, 0.9);
    // front arch face with a real opening (z +-0.205, y 0.635-0.87) and a dark chamber behind it, deep enough for the whole tray
    box(0.1, 0.255, 0.62, brickM, 0.5, 0.9975, 0, g); box(0.1, 0.06, 0.62, brickM, 0.5, 0.605, 0, g);
    for (const s of [-1, 1]) box(0.1, 0.235, 0.105, brickM, 0.5, 0.7525, s * 0.2575, g);
    const dark = M('#5a3046'); box(0.02, 0.235, 0.41, dark, 0.0, 0.7525, 0, g); box(0.46, 0.02, 0.41, dark, 0.23, 0.88, 0, g); box(0.46, 0.004, 0.41, dark, 0.23, 0.637, 0, g);
    for (const s of [-1, 1]) box(0.46, 0.235, 0.02, dark, 0.23, 0.7525, s * 0.215, g);
    const hole = mesh(new THREE.CircleGeometry(0.2, 24, 0, PI), M('#5a3046'), 0.567, 0.79, 0, g); hole.rotation.y = PI / 2; hole.scale.y = 0.55;
    for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; const s = box(0.08, 0.075, 0.075, M(i % 2 ? '#f2ecf4' : '#ddd6e6'), 0.57, 0.79 + sin(a) * 0.15, cos(a) * 0.245, g); s.rotation.x = a - PI / 2; }
    for (const s of [-1, 1]) box(0.08, 0.2, 0.07, M('#f2ecf4'), 0.57, 0.69, s * 0.245, g);
    box(0.16, 0.05, 0.6, M('#f2ecf4'), 0.6, 0.575, 0, g);
    cyl(0.085, 0.085, 2.6, M('#8f9ac8'), -0.28, 2.5, -0.15, g); cyl(0.13, 0.13, 0.06, iron, -0.28, 3.82, -0.15, g); cyl(0.02, 0.15, 0.1, iron, -0.28, 3.92, -0.15, g);
    for (let i = 0; i < 5; i++) { const l = cyl(0.04, 0.04, 0.45, i % 2 ? woodD : wood, -0.15 + (i % 3) * 0.11, 0.06 + floor(i / 3) * 0.08, 0.56, g); l.rotation.z = PI / 2; }
    wreathParts(group(g, 0.1, 1.12, 0.4), 0.11);
    obBox('oven', -2.86, -13.72, -1.66, -12.68); }
  const ovenM = new THREE.MeshBasicMaterial({ color: '#ffb45a', toneMapped: false, transparent: true, opacity: 0.2 });
  const ovenMouth = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24, 0, PI), ovenM); ovenMouth.position.set(-1.722, 0.72, -13.2); ovenMouth.rotation.y = PI / 2; ovenMouth.scale.set(1, 0.9, 1); G.add(ovenMouth);
  const ovenGlow = glow(G, -1.66, 0.77, -13.2, 0.6, '#ffc476', 0.1);
  const ovenLight = new THREE.PointLight('#ffcf8a', 0, 2.2, 1.8); ovenLight.position.set(-1.45, 0.8, -13.1); G.add(ovenLight);

  // ---------------------------------------------------------------- bell-cote, bell, rope
  { for (const x of [0.54, 1.06]) { box(0.06, 0.64, 0.08, white, x, 3.64, -12, ST); box(0.1, 0.05, 0.12, teal, x, 3.34, -12, ST); }
    box(0.6, 0.06, 0.1, teal, 0.8, 3.93, -12, ST);
    for (const s of [-1, 1]) { const r = box(0.44, 0.05, 0.36, red, 0.8 + s * 0.17, 4.1, -12, ST); r.rotation.z = -s * 0.62; const sn = box(0.4, 0.035, 0.38, snow, 0.8 + s * 0.17, 4.145, -12, ST); sn.rotation.z = -s * 0.62; }
    ball(0.055, gold, 0.8, 4.27, -12, ST); }
  const bell = group(G, 0.8, 3.86, -12);
  { const pts = [[0, 0], [0.05, -0.01], [0.085, -0.05], [0.095, -0.16], [0.12, -0.22], [0.155, -0.27], [0.14, -0.28]].map(([a, b]) => new THREE.Vector2(a, b)); mesh(new THREE.LatheGeometry(pts, 28), M('#ffcf45', { roughness: 0.28, metalness: 0.55, side: THREE.DoubleSide, emissive: '#5a3c00', emissiveIntensity: 0.35 }), 0, 0, 0, bell); torus(0.11, 0.009, gold, 0, -0.2, 0, bell).rotation.x = PI / 2; }
  const clapper = group(bell, 0, -0.06, 0); cyl(0.008, 0.008, 0.2, iron, 0, -0.1, 0, clapper); ball(0.032, iron, 0, -0.22, 0, clapper);

  // ---------------------------------------------------------------- lantern arch over the lane (posts square to the lane)
  const archBulbPts = [];
  { const c = [-1.4, -7.2], ax = cos(PI / 6), az = sin(PI / 6);
    const at = (s, y, w = 0) => [c[0] + ax * s - az * w, y, c[1] + az * s + ax * w];
    for (const s of [-1, 1]) { rod(at(s, 0), at(s, 1.45), 0.055, teal, ST, 10); ball(0.14, snow, ...at(s, 0.02), ST, [1.3, 0.5, 1.3]); ob(`arch${s < 0 ? 'W' : 'E'}`, at(s, 0)[0], at(s, 0)[2], 0.12); }
    const P = (i, n, w = 0, lift = 0) => { const a = i / n * PI; return at(-cos(a) * (1 + lift), 1.45 + sin(a) * (0.95 + lift), w); };
    for (let i = 0; i < 24; i++) rod(P(i, 24), P(i + 1, 24), 0.045, teal, ST);
    for (let i = 0; i <= 70; i++) { const w = 0.05 * sin(i * 2.6); ball(0.06, M(i % 3 ? '#2f8f4e' : '#46a85a'), ...P(i, 70, w, 0.02 * cos(i * 1.9)), ST, [1.2, 0.8, 1.1], 7, 5); if (i % 6 === 3) ball(0.035, red, ...P(i, 70, 0.07, 0.05), ST); if (i % 9 === 0) ball(0.07, snow, ...P(i, 70, 0, 0.08), ST, [1.2, 0.4, 1.2]); }
    for (let i = 1; i < 13; i++) { const p = P(i, 13, 0.06, -0.09); archBulbPts.push(p); cyl(0.022, 0.028, 0.035, iron, p[0], p[1] + 0.05, p[2], ST, 8); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) archBulbPts.push(at(s * 1.0, 0.45 + i * 0.3, s * 0 + 0.08));
    for (const s of [-1, 1]) { const b = group(ST, ...P(12 + s * 5, 24, 0.11), -PI / 6); for (const e of [-1, 1]) ball(0.07, red, e * 0.065, 0, 0, b, [1.3, 0.8, 0.5]).rotation.z = e * 0.4; ball(0.04, gold, 0, 0, 0.02, b); } }
  const archSet = bulbs(G, archBulbPts, 0.052);
  const archGlows = [2, 6, 10].map((i) => glow(G, ...archBulbPts[i], 0.7));

  // ---------------------------------------------------------------- H1: Mr Ono's teal cottage
  const h1 = cottage(ST, -6.4, -6.6, 0, { wall: '#2fb3ae', roof: '#5a6798', door: '#e8434f', shutter: '#f7b733' }, G1);
  obBox('H1', -8.15, -8.15, -4.65, -5.05);
  { // step, mailbox, bench of logs, path of light by the door
    box(1.0, 0.12, 0.45, M('#d9d3e8'), -6.4, 0.06, -4.875, ST); ball(0.06, snow, -6.86, 0.12, -4.7, ST, [1.4, 0.5, 1]);
    for (let i = 0; i < 7; i++) { const l = cyl(0.08, 0.08, 0.5, i % 2 ? wood : woodD, -7.95 + (i % 4) * 0.18, 0.09 + floor(i / 4) * 0.14, -4.85, ST); l.rotation.x = PI / 2; }
    ball(0.3, snow, -7.68, 0.34, -4.85, ST, [1.4, 0.25, 0.9]);
    cyl(0.03, 0.035, 0.75, white, -4.55, 0.38, -5.4, ST); box(0.26, 0.2, 0.18, red, -4.55, 0.83, -5.4, ST); ball(0.14, snow, -4.55, 0.94, -5.4, ST, [1.1, 0.4, 0.75]); ob('mailbox', -4.55, -5.4, 0.14); }
  /** a wall or post lantern; returns set(k) */
  const lampUnit = (x, y, z, size = 1) => {
    const g = group(ST, x, y, z); const h = 0.3 * size, w = 0.18 * size;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.016, h * 0.68, 0.016, iron, sx * w / 2.2, 0, sz * w / 2.2, g);
    box(w * 1.1, 0.025, w * 1.1, iron, 0, -h * 0.36, 0, g); const cap = mesh(new THREE.ConeGeometry(w * 0.85, h * 0.28, 4), iron, 0, h * 0.48, 0, g); cap.rotation.y = PI / 4; ball(0.022, gold, 0, h * 0.66, 0, g);
    const gm = new THREE.MeshStandardMaterial({ color: '#e4ecf8', roughness: 0.2, emissive: '#fff0c8', emissiveIntensity: 0, transparent: true, opacity: 0.93 });
    box(w * 0.82, h * 0.66, w * 0.82, gm, x, y, z, G).castShadow = false;
    const gl = glow(G, x, y, z + w * 0.6, 0.85 * size, '#fff0cc');
    return (k) => { gm.emissiveIntensity = 1.5 * k; gl.material.opacity = 0.6 * k; };
  };
  const L1 = lampUnit(-5.75, 1.55, -4.98); rod([-5.75, 1.78, -5.1], [-5.75, 1.74, -4.98], 0.014, iron, ST);
  const L1light = new THREE.PointLight('#fff0d4', 0, 3.2, 1.6); L1light.position.set(-5.7, 1.55, -4.6); G.add(L1light);

  // ---------------------------------------------------------------- H2: Auntie Bea's round butter-yellow house
  { const g = group(ST, -7.2, 0, 0.2); const wall = M('#ffe27c');
    cyl(1.6, 1.6, 2.0, wall, 0, 1.0, 0, g, 48); cyl(1.64, 1.66, 0.22, M('#b9b4c8'), 0, 0.11, 0, g, 48); torus(1.61, 0.05, white, 0, 1.97, 0, g, PI * 2, 48).rotation.x = PI / 2;
    const apex = 3.6, eave = 2.0, Re = 1.95;
    for (let i = 0; i < 6; i++) { const u0 = i / 6, u1 = (i + 1) / 6; const r0 = Re * (1 - u0), r1 = Re * (1 - u1), h = (apex - eave) / 6; const c = M(i % 2 ? '#3f7fd8' : '#5a9cf0'); cyl(r1, r0 + 0.05, h, c, 0, eave + u0 * (apex - eave) + h / 2, 0, g, 40); const n = max(6, floor(r0 * 16)); for (let k = 0; k < n; k++) { const a = (k + (i % 2) * 0.5) / n * PI * 2; ball(0.11, c, cos(a) * (r0 + 0.02), eave + u0 * (apex - eave) + 0.01, sin(a) * (r0 + 0.02), g, [1, 0.6, 1], 8, 5).castShadow = false; } }
    for (let k = 0; k < 22; k++) { const a = k / 22 * PI * 2; ball(0.17, snow, cos(a) * 1.62, 2.27 + 0.05 * sin(k * 2.7), sin(a) * 1.62, g, [1.3, 0.45, 1.3]); }
    ball(0.28, snow, 0, apex - 0.08, 0, g, [1, 0.75, 1]); ball(0.09, gold, 0, apex + 0.2, 0, g); cyl(0.012, 0.012, 0.2, gold, 0, apex + 0.1, 0, g);
    for (let k = 0; k < 30; k++) { const a = k / 30 * PI * 2; const c = mesh(new THREE.ConeGeometry(0.025, 0.1 + 0.07 * abs(sin(k * 3.7)), 6), M('#dcecfa', { roughness: 0.25 }), cos(a) * 1.9, 1.94, sin(a) * 1.9, g); c.rotation.x = PI; c.castShadow = false; }
    box(0.28, 0.8, 0.28, M('#c2554a'), -0.6, 3.0, -0.6, g); box(0.36, 0.08, 0.36, white, -0.6, 3.42, -0.6, g); ball(0.17, snow, -0.6, 3.48, -0.6, g, [1.05, 0.35, 1.05]);
    door(group(g, 0, 0, 0, PI / 2), 0, 1.6, 0.8, 1.7, '#a35bd0');
    for (const h of [0.62, -0.62, PI / 2 + PI / 2 + 0.35, -PI / 2 - PI / 2 - 1.2]) { const w = group(g, 0, 0, 0, PI / 2 + h); windowUnit(w, 0, 1.1, 1.58, 0.42, 0.52, G2, { flowers: '#3f7fd8' }); }
    ob('H2', -7.2, 0.2, 1.65);
    box(0.45, 0.12, 1.5, M('#d9d3e8'), -5.375, 0.06, 0.4, ST); }
  const doorLamp = lampUnit(-5.66, 1.5, -0.42, 0.75);
  // picket fence, gate (swung open towards the lane), wreath post
  const picket = (x, z, ry) => { const g = group(ST, x, 0, z, ry); box(0.07, 0.68, 0.035, white, 0, 0.34, 0, g); const tip = mesh(new THREE.ConeGeometry(0.05, 0.08, 4), white, 0, 0.72, 0, g); tip.rotation.y = PI / 4; tip.scale.z = 0.5; };
  for (const [z0, z1] of [[-1.2, -0.3], [0.7, 1.6]]) { for (let z = z0 + 0.06; z < z1 - 0.02; z += 0.14) picket(-4.9, z, PI / 2); for (const y of [0.22, 0.52]) box(0.035, 0.06, z1 - z0, white, -4.93, y, (z0 + z1) / 2, ST); for (let z = z0 + 0.15; z < z1; z += 0.3) ball(0.06, snow, -4.9, 0.73, z, ST, [0.9, 0.35, 1.4]); obBox(`fence${z0 < 0 ? 'N' : 'S'}`, -4.97, z0, -4.83, z1); }
  { for (let i = 0; i < 5; i++) picket(-4.82 + i * 0.14, 0.73, 0); for (const y of [0.22, 0.52]) box(0.68, 0.06, 0.035, white, -4.55, y, 0.7, ST); obBox('gateLeaf', -4.9, 0.66, -4.22, 0.77);
    for (const z of [-0.3, 0.7]) { box(0.11, z < 0 ? 1.2 : 0.86, 0.11, white, -4.9, z < 0 ? 0.6 : 0.43, z, ST); ball(0.07, snow, -4.9, z < 0 ? 1.22 : 0.9, z, ST, [1, 0.6, 1]); }
    ob('gatePost', -4.9, -0.3, 0.09); ob('gatePostS', -4.9, 0.7, 0.09); }
  const L2 = lampUnit(-4.9, 1.35, -0.35);
  // v5: Bea's lamp switch on the gate post's south face, toward her gate opening (SWITCH2; v4 put her palm on the lamp housing)
  box(0.06, 0.09, 0.016, white, SWITCH2.p[0], SWITCH2.p[1], -0.3 + 0.055 + 0.008, ST); box(0.018, 0.036, 0.012, red, SWITCH2.p[0], SWITCH2.p[1], -0.3 + 0.055 + 0.019, ST);
  const L2light = new THREE.PointLight('#fff0d4', 0, 3.2, 1.6); L2light.position.set(-4.5, 1.45, -0.2); G.add(L2light);

  // ---------------------------------------------------------------- hedge (the reveal occluder), 0.6 x 2.6, 1.2 high
  { const greens = [M('#1f7a52'), M('#2a9160'), M('#17685a')];
    box(0.44, 0.95, 2.44, greens[0], -2.9, 0.48, 1.5, ST);
    for (let i = 0; i < 420; i++) { const side = i % 3; const z = 0.3 + R() * 2.4, y = 0.08 + R() * 0.98; const x = side === 0 ? -3.09 : side === 1 ? -2.71 : -3.09 + R() * 0.38; ball(0.1 + R() * 0.04, greens[floor(R() * 3)], x, side === 2 ? 1.02 + R() * 0.08 : y, z, ST, null, 10, 8); }
    for (let i = 0; i < 46; i++) ball(0.1, snow, -2.9 + (R() - 0.5) * 0.34, 1.14 + R() * 0.03, 0.34 + i / 46 * 2.32, ST, [1.3, 0.55, 1.2]);
    for (let i = 0; i < 40; i++) ball(0.025, red, R() < 0.5 ? -3.2 : -2.6, 0.2 + R() * 0.8, 0.3 + R() * 2.4, ST, null, 7, 5);
    obBox('hedge', -3.2, 0.2, -2.6, 2.8); }

  // ---------------------------------------------------------------- Santa's bench, seat 0.36, faces heading -25
  { const ry = -25 * PI / 180; const g = group(ST, -1.1, 0, 3.4, ry); const slat = M('#2f9e8f'), slat2 = M('#37b3a0');
    for (let i = 0; i < 4; i++) box(1.3, 0.035, 0.09, i % 2 ? slat : slat2, 0, 0.342, -0.15 + i * 0.1, g);
    for (let i = 0; i < 3; i++) { const b = box(1.3, 0.085, 0.03, i % 2 ? slat : slat2, 0, 0.49 + i * 0.11, -0.22 - i * 0.022, g); b.rotation.x = -0.19; }
    for (const s of [-1, 1]) { rod([s * 0.6, 0, 0.16], [s * 0.6, 0.34, 0.16], 0.028, iron, g); rod([s * 0.6, 0, -0.17], [s * 0.6, 0.36, -0.19], 0.028, iron, g); rod([s * 0.6, 0.34, -0.19], [s * 0.6, 0.77, -0.28], 0.026, iron, g);
      rod([s * 0.62, 0.35, 0.16], [s * 0.62, 0.52, 0.14], 0.02, iron, g); rod([s * 0.62, 0.53, 0.19], [s * 0.62, 0.53, -0.22], 0.03, wood, g); torus(0.05, 0.016, iron, s * 0.62, 0.47, 0.19, g, PI * 1.5).rotation.y = PI / 2; ball(0.033, gold, s * 0.6, 0.79, -0.285, g); }
    wreathParts(group(g, 0, 0.6, -0.215), 0.085);
    for (let i = 0; i < 7; i++) ball(0.05, snow, -0.55 + i * 0.18, 0.775, -0.27, g, [1.5, 0.45, 0.8]);
    for (const s of [-0.45, 0, 0.45]) ob(`bench${s}`, -1.1 + cos(ry) * s, 3.4 - sin(ry) * s, 0.22);
    // v5: a low footstool in front of the seat, in the bench's colours (two teal slats on wooden ends with a red heart), so seated
    // Santa's boots rest on something: his hip joint is 0.38 m high and the seat 0.36 m, his boots cannot reach the snow
    { const F = FOOTSTOOL; const zc = (F.z0 + F.z1) / 2, d = F.z1 - F.z0;
      for (let i = 0; i < 2; i++) box(F.w, 0.03, d / 2 - 0.008, i ? slat : slat2, 0, F.top - 0.015, F.z0 + d / 4 + i * d / 2, g);
      for (const s of [-1, 1]) { box(0.035, F.top - 0.03, d - 0.03, wood, s * (F.w / 2 - 0.05), (F.top - 0.03) / 2, zc, g); const h = new THREE.Shape(); h.moveTo(0, -0.025); h.bezierCurveTo(-0.045, 0.005, -0.02, 0.04, 0, 0.018); h.bezierCurveTo(0.02, 0.04, 0.045, 0.005, 0, -0.025);
        const hm = mesh(new THREE.ExtrudeGeometry(h, { depth: 0.006, bevelEnabled: false }), red, s * (F.w / 2 - 0.05) + s * 0.0185, (F.top - 0.03) * 0.55, zc, g); hm.rotation.y = s * PI / 2; }
      box(F.w - 0.12, 0.025, 0.02, wood, 0, 0.07, zc, g); // stretcher between the ends
      for (const s of [-1, 1]) { const lx = s * F.w / 4; ob(`benchStool${s < 0 ? 'A' : 'B'}`, -1.1 + cos(ry) * lx + sin(ry) * zc, 3.4 - sin(ry) * lx + cos(ry) * zc, 0.16); } } }
  ob('sack', -0.5, 3.0, 0.24);

  // ---------------------------------------------------------------- frozen pond, snowmen
  { const ice = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#aebcf4'); g.addColorStop(1, '#8b8fe0'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineCap = 'round'; for (const [x, y, r, a, w] of [[90, 100, 45, 3.4, 7], [150, 150, 70, 0.4, 4], [128, 128, 95, 4.3, 3], [170, 80, 25, 5.2, 5], [80, 180, 30, 1.6, 3]]) { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, a + 0.9); c.stroke(); } });
    const p = mesh(new THREE.CircleGeometry(1, 48), tex(ice, { roughness: 0.5 }), 4.8, 0.012, 0.6, ST); p.rotation.x = -PI / 2; p.scale.set(2.2, 1.4, 1); p.castShadow = false;
    for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2; const x = 4.8 + cos(a) * 2.27, z = 0.6 + sin(a) * 1.47; ball(0.11 + R() * 0.07, M(['#b7aec8', '#9fb0c8', '#c9bcc0'][i % 3]), x, 0.02, z, ST, [1.2, 0.65, 1]); if (i % 3 === 0) ball(0.09, snow, x, 0.09, z, ST, [1.2, 0.45, 1]); }
    for (let i = 0; i < 9; i++) { const x = 6.6 + R() * 0.6, z = -0.5 + R() * 0.8; rod([x, 0, z], [x + (R() - 0.5) * 0.15, 0.45 + R() * 0.25, z], 0.012, M('#c9a24a'), ST, 5); ball(0.028, woodD, x, 0.55, z, ST, [1, 2.4, 1]); }
    ob('pondC', 4.8, 0.6, 1.45); ob('pondW', 3.6, 0.6, 1.1); ob('pondE', 6.0, 0.6, 1.1);
    const man = (x, z, h, scarf, hat) => { const g = group(ST, x, 0, z, -0.25); const r = h * 0.29; ball(r, snow, 0, r * 0.85, 0, g, null, 24, 16); ball(r * 0.72, snow, 0, r * 2.15, 0, g, null, 24, 16); const hy = r * 3.12; ball(r * 0.52, snow, 0, hy, 0, g, null, 24, 16);
      for (const s of [-1, 1]) { ball(r * 0.07, iron, s * r * 0.19, hy + r * 0.1, r * 0.47, g); rod([s * r * 0.6, r * 2.2, 0], [s * r * 1.45, r * 2.65, 0.05], r * 0.045, woodD, g); rod([s * r * 1.15, r * 2.48, 0.03], [s * r * 1.3, r * 2.85, 0.1], r * 0.03, woodD, g); }
      const nose = mesh(new THREE.ConeGeometry(r * 0.09, r * 0.45, 10), M('#ff8a2a'), 0, hy, r * 0.68, g); nose.rotation.x = PI / 2;
      for (let i = 0; i < 5; i++) ball(r * 0.035, iron, (i - 2) * r * 0.1, hy - r * 0.19 - (i % 4 ? r * 0.05 : 0), r * 0.47, g);
      for (let i = 0; i < 3; i++) ball(r * 0.08, M(scarf), 0, r * (1.85 + i * 0.27), r * 0.71, g);
      torus(r * 0.45, r * 0.13, M(scarf), 0, r * 2.7, 0, g).rotation.x = PI / 2; const tail = box(r * 0.28, r * 0.85, r * 0.1, M(scarf), r * 0.3, r * 2.3, r * 0.66, g); tail.rotation.z = 0.15;
      cyl(r * 0.33, r * 0.36, r * 0.45, M(hat), 0, hy + r * 0.66, 0, g, 20); cyl(r * 0.55, r * 0.55, r * 0.07, M(hat), 0, hy + r * 0.44, 0, g, 24); cyl(r * 0.365, r * 0.368, r * 0.1, gold, 0, hy + r * 0.52, 0, g, 20); };
    man(3.15, 5.8, 1.1, '#e8434f', '#3a4aa8'); man(3.9, 5.7, 0.8, '#2fb36a', '#e8434f'); ob('snowman1', 3.15, 5.8, 0.34); ob('snowman2', 3.9, 5.7, 0.25); }

  // ---------------------------------------------------------------- the village tree (0.8, 1.6): 4.6 high, base radius 1.4
  const TX = 0.8, TZ = 1.6;
  const radiusAt = (y) => 1.4 * clamp(1 - (y - 0.35) / 4.45, 0.06, 1);
  { const g = group(ST, TX, 0, TZ);
    cyl(0.14, 0.2, 0.7, woodD, 0, 0.35, 0, g);
    cyl(0.5, 0.42, 0.28, M('#e8434f'), 0, 0.14, 0, g, 24); torus(0.5, 0.035, gold, 0, 0.27, 0, g).rotation.x = PI / 2;
    const layers = 8;
    for (let i = 0; i < layers; i++) {
      const y = 0.38 + i * 0.49, r = radiusAt(y), h = min(1.0, 4.6 - y); const n = 72;
      const geo = new THREE.CylinderGeometry(0.004, r, h, n, 4, true); const q = geo.attributes.position; // (a ConeGeometry with height segments has holes)
      for (let k = 0; k < q.count; k++) { const x = q.getX(k), yy = q.getY(k), z = q.getZ(k); const d = clamp((h / 2 - yy) / h); const a = atan2(z, x); const w = abs(sin(a * 6 + i * 1.3)); q.setXYZ(k, x * (1 + 0.2 * d * (w - 0.5)), yy - 0.16 * d * d * w, z * (1 + 0.2 * d * (w - 0.5))); }
      geo.computeVertexNormals();
      mesh(geo, M(['#14805c', '#1d9566', '#16876a'][i % 3]), 0, y + h / 2, 0, g).receiveShadow = false;
      // tufts of needles over the bough and hanging from its hem: a fluffy, layered fir
      const tuft = [M('#0f6e50'), M('#24a873'), M('#3bbd7c')];
      for (let j = 0; j < 4; j++) { const d = 0.34 + j * 0.22; const rd = r * d; const nk = floor(rd * 30) + 6;
        for (let k = 0; k < nk; k++) { const a = (k + (j % 2) * 0.5 + i * 0.3) / nk * PI * 2; const rr = rd * (1 + 0.2 * d * (abs(sin(a * 6 + i * 1.3)) - 0.5)) + 0.012; const c = mesh(new THREE.ConeGeometry(0.05, 0.2, 5), tuft[(k + j + i) % 3], cos(a) * rr, y + h * (1 - d) - 0.16 * d * d * abs(sin(a * 6 + i * 1.3)), sin(a) * rr, g); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(cos(a) * r, -h * 0.8, sin(a) * r).normalize()); c.scale.set(1.2, 1, 1.2); c.castShadow = false; } }
      const m = floor(r * 26) + 5;
      for (let k = 0; k < m; k++) { const a = k / m * PI * 2 + i; const rr = r * (1.01 + 0.04 * sin(k * 2.1)); ball(0.055 + 0.02 * (k % 2), snow, cos(a) * rr, y - 0.04 - 0.05 * abs(sin(a * 6 + i * 1.3)), sin(a) * rr, g, [1.4, 0.55, 1.4], 8, 5).castShadow = false; }
    }
    // baubles, candy canes, bows and a bead garland
    const shiny = BULB.map((c) => M(c, { roughness: 0.22, metalness: 0.35, emissive: c, emissiveIntensity: 0.14 }));
    for (let i = 0; i < 90; i++) { const u = (i + 0.5) / 90; const y = 0.5 + (1 - sqrt(1 - u * 0.96)) * 3.8; const a = i * 2.399963; const r = radiusAt(y) * 0.98 + 0.03; const s = 0.05 + (i % 3) * 0.012; ball(s, shiny[(i * 5) % 6], cos(a) * r, y - 0.05, sin(a) * r, g, null, 12, 9); cyl(s * 0.25, s * 0.25, s * 0.4, gold, cos(a) * r, y - 0.05 + s, sin(a) * r, g, 6); }
    for (let i = 0; i < 260; i++) { const u = i / 260; const y = 0.62 + u * 3.5; const a = u * PI * 2 * 4.5; const r = radiusAt(y) + 0.045; ball(0.022, gold, cos(a) * r, y - 0.07 * abs(sin(u * PI * 36)), sin(a) * r, g, null, 7, 5).castShadow = false; }
    for (let i = 0; i < 14; i++) { const y = 0.75 + (i % 7) * 0.45, a = i * 1.7 + 0.6; const r = radiusAt(y) + 0.05; const b = group(g, cos(a) * r, y, sin(a) * r, PI / 2 - a); for (const s of [-1, 1]) ball(0.055, red, s * 0.05, 0, 0, b, [1.3, 0.75, 0.5]).rotation.z = s * 0.5; ball(0.028, gold, 0, 0, 0.02, b); }
    // parcels under the branches
    const parcel = (a, rr, s, c, rib) => { const p = group(g, cos(a) * rr, 0, sin(a) * rr, a); box(s, s * 0.8, s, M(c), 0, s * 0.4, 0, p); box(s * 1.04, s * 0.82, s * 0.16, M(rib), 0, s * 0.4, 0, p); box(s * 0.16, s * 0.82, s * 1.04, M(rib), 0, s * 0.4, 0, p); for (const e of [-1, 1]) torus(s * 0.14, s * 0.05, M(rib), e * s * 0.13, s * 0.88, 0, p).rotation.y = e * 0.5; };
    [['#4a8cff', '#ffe45a'], ['#ff8ad0', '#ffffff'], ['#3fd27a', '#e8434f'], ['#a878e0', '#ffe45a'], ['#ffb43f', '#ffffff'], ['#e8434f', '#ffffff'], ['#5fd8ff', '#ff4a8a'], ['#ffffff', '#3fd27a']].forEach(([c, r], i) => parcel(i * PI / 4 + 0.2, 1.03 + (i % 3) * 0.09, 0.2 + (i % 2) * 0.09, c, r));
    ob('villageTree', TX, TZ, 1.4); }
  // three light tiers
  const tierSets = [[0.55, 1.75], [1.75, 3.0], [3.0, 4.3]].map(([y0, y1], k) => {
    const pts = []; const n = [90, 66, 42][k]; const turns = [2.6, 2.6, 2.4][k];
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const y = y0 + u * (y1 - y0); const a = u * PI * 2 * turns + k * 2; const r = radiusAt(y) + 0.075; pts.push([TX + cos(a) * r, y - 0.05 * abs(sin(u * 40)), TZ + sin(a) * r]); }
    const set = bulbs(G, pts, 0.036, ['#fff4d8', '#ff4a5a', '#4a8cff', '#fff4d8', '#3fd27a', '#ffe45a', '#ff8ad0']);
    const halo = glow(G, TX, (y0 + y1) / 2, TZ + radiusAt((y0 + y1) / 2) + 0.2, 2.6 - k * 0.5, '#fff6e2');
    return { set, halo };
  });
  const treeLight = new THREE.PointLight('#fff2dc', 0, 7, 1.4); treeLight.position.set(TX - 0.6, 2.2, TZ + 2.2); G.add(treeLight);
  const topStarM = new THREE.MeshStandardMaterial({ color: '#ffe9a6', roughness: 0.3, metalness: 0.3, emissive: '#fff4cc', emissiveIntensity: 0.08 });
  const topStar = mesh(extrude(starPts(0.27), 0.05, 0.02), topStarM, TX, 4.77, TZ - 0.025, G);
  const topGlow = glow(G, TX, 4.77, TZ + 0.1, 1.6, '#fff6d8');
  const rayM = new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  const rays = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(starPts(0.95, 0.09, 8))), rayM); rays.position.set(TX, 4.77, TZ - 0.04); G.add(rays);

  // ---------------------------------------------------------------- lane lamps, posts, decor
  const streetPts = [], streetOrder = [];
  const lampPost = (x, z, i) => {
    const g = group(ST, x, terrain(x, z), z); cyl(0.04, 0.06, 2.3, iron, 0, 1.15, 0, g); cyl(0.11, 0.14, 0.16, iron, 0, 0.08, 0, g); for (let k = 0; k < 22; k++) { const u = k / 22; ball(0.04, red, cos(u * 22) * 0.055, 0.4 + u * 1.5, sin(u * 22) * 0.055, g, [1, 0.9, 1], 6, 4).castShadow = false; }
    for (const s of [-1, 1]) ball(0.08, red, s * 0.085, 2.02, 0.07, g, [1.3, 0.75, 0.5]).rotation.z = s * 0.45;
    cyl(0.09, 0.05, 0.07, iron, 0, 2.33, 0, g); mesh(new THREE.ConeGeometry(0.19, 0.14, 8), iron, 0, 2.68, 0, g); ball(0.12, snow, 0, 2.73, 0, g, [1.2, 0.4, 1.2]);
    streetPts.push([x, terrain(x, z) + 2.49, z]); streetOrder.push(i); ob(`lampPost${i}`, x, z, 0.14);
  };
  [[3.9, -8.9], [-0.1, -3.9], [2.9, -2.0], [5.2, -6.0], [-9.6, -2.9], [6.6, -4.4], [-7.6, 5.6], [7.4, 4.9]].forEach(([x, z], i) => lampPost(x, z, i));
  const lanternBulbs = bulbs(G, streetPts, 0.13, ['#fff2cc']);
  const streetGlows = streetPts.map((p) => glow(G, ...p, 1.15, '#fff0cc'));
  // candy canes along the lane edges
  for (const [x, z] of [[-0.3, -8.3], [-2.55, -7.95], [-4.66, -2.7], [-2.95, -3.1], [-4.75, 3.2], [-4.5, 4.2], [-0.75, -9.0]]) {
    for (let i = 0; i < 9; i++) cyl(0.028, 0.028, 0.05, i % 2 ? red : white, x, 0.03 + i * 0.05, z, ST, 8);
    for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; ball(0.03, i % 2 ? red : white, x + 0.07 - cos(a) * 0.07, 0.46 + sin(a) * 0.07, z, ST, null, 7, 5); }
    ob('cane', x, z, 0.08);
  }
  // signpost, sled, berry bushes and snow drifts
  { cyl(0.04, 0.05, 1.1, woodD, 1.9, 0.55, -7.5, ST); [['#e8434f', 0.98, 0.35], ['#2fb3a6', 0.77, -0.45]].forEach(([c, y, ry]) => { const g = group(ST, 1.9, y, -7.5, ry); box(0.5, 0.15, 0.04, M(c), 0.12, 0, 0, g); const tip = mesh(new THREE.ConeGeometry(0.106, 0.12, 4), M(c), 0.43, 0, 0, g); tip.rotation.z = -PI / 2; tip.scale.z = 0.2; for (let i = 0; i < 3; i++) ball(0.022, white, 0.0 + i * 0.12, 0, 0.03, g); }); ball(0.08, snow, 1.9, 1.14, -7.5, ST, [1.2, 0.5, 1.2]); ob('signpost', 1.9, -7.5, 0.12);
    const sl = group(ST, 4.6, 0, -12.8, -0.5); for (const s of [-1, 1]) { rod([s * 0.2, 0.04, -0.4], [s * 0.2, 0.04, 0.35], 0.022, red, sl); torus(0.09, 0.022, red, s * 0.2, 0.13, 0.35, sl, PI * 0.75).rotation.set(0, -PI / 2, -PI / 2); for (const z of [-0.25, 0.2]) rod([s * 0.2, 0.04, z], [s * 0.18, 0.18, z], 0.018, red, sl); } for (let i = 0; i < 5; i++) box(0.46, 0.028, 0.11, i % 2 ? wood : M('#d08a5c'), 0, 0.19, -0.27 + i * 0.13, sl);
    box(0.24, 0.2, 0.24, M('#4a8cff'), 0, 0.31, -0.05, sl); box(0.25, 0.21, 0.05, M('#ffe45a'), 0, 0.31, -0.05, sl); ob('sled', 4.6, -12.8, 0.45); }
  const bushSpots = [[3.6, -13.6], [-3.6, -14.3], [3.5, -9.7], [-4.4, -9.2], [-8.8, -4.6], [-5.6, -8.9], [3.0, -3.8], [5.6, -6.4], [8.2, -1.4], [7.4, 2.4], [2.6, -1.4], [-9.0, 2.6], [-6.6, 3.2], [1.9, 7.4], [-6.8, 7.0], [8.8, -8.2], [9.4, 6.6], [-9.8, -10.4], [5.8, -12.6], [-6.4, -12.4]];
  bushSpots.forEach(([x, z], i) => { if (routeDist(x, z) < 1.2) return; const leaf = M(['#1f8a5a', '#2f9e6a', '#177a70'][i % 3]); for (let k = 0; k < 9; k++) { const a = k * 2.4 + i; const rr = k ? 0.24 : 0; ball(0.2 + (k % 3) * 0.04, leaf, x + cos(a) * rr, 0.16 + (k % 2) * 0.09, z + sin(a) * rr, ST, null, 9, 6); } for (let k = 0; k < 5; k++) ball(0.12, snow, x + (R() - 0.5) * 0.42, 0.42 + R() * 0.05, z + (R() - 0.5) * 0.42, ST, [1.3, 0.45, 1.3]); for (let k = 0; k < 16; k++) { const a = k * 2.4; ball(0.028, M(['#ff4a5a', '#ffd23f', '#ff8ad0', '#5fb4ff'][i % 4]), x + cos(a) * (0.36 + (k % 3) * 0.06), 0.14 + (k % 5) * 0.065, z + sin(a) * (0.36 + (k % 3) * 0.06), ST, null, 7, 5); } ob(`bush${i}`, x, z, 0.4); });
  { const drift = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), snow, 420); drift.receiveShadow = true; const q = new THREE.Object3D(); let n = 0;
    for (let i = 0; i < 3000 && n < 420; i++) { const x = -20 + R() * 40, z = -24 + R() * 40; if (routeDist(x, z) < 1.3 || onBox(x, z, -3.4, -14.6, 3.4, -9.4) || onBox(x, z, -8.4, -8.4, -4.4, -4.4) || onBox(x, z, 2.4, -1, 7.2, 2.2) || hypot(x + 7.2, z - 0.2) < 2) continue; q.position.set(x, terrain(x, z) - 0.015, z); const s = 0.1 + R() * R() * 0.5; q.scale.set(s, s * 0.16, s * (0.7 + R() * 0.6)); q.rotation.y = R() * PI; q.updateMatrix(); drift.setMatrixAt(n++, q.matrix); addBump(x, q.position.y, z, s, s * 0.16, q.scale.z, q.rotation.y); }
    drift.count = n; G.add(drift); }
  // sparkles in the snow
  const glintM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const glints = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.014), glintM, 320); G.add(glints);
  const glintSeed = Array.from({ length: 320 }, () => ({ x: -11 + R() * 22, z: -15 + R() * 24, ph: R() * 6, v: 1 + R() * 2 }));

  // ---------------------------------------------------------------- the village beyond the play area
  const farStrings = [];
  const FAR = [
    [-12.6, -20.5, 0.35, '#ff9fb8', '#8a5ac8', '#3f7fd8'], [-6.2, -22.5, 0.12, '#b79cf0', '#e8434f', '#2fb36a'], [2.6, -23.5, -0.05, '#ffd45c', '#2f8f9e', '#e8434f'], [10.2, -21.5, -0.3, '#8fd8a8', '#c2486a', '#4a8cff'],
    [-17.5, -8, 1.2, '#ff8a6a', '#3f6fb8', '#ffe45a'], [-17.0, 4.5, 1.6, '#7fc4f0', '#e05a7a', '#a35bd0'], [16.5, -11, -1.15, '#ff9fd0', '#4a7a5a', '#4a8cff'], [17.5, 2.5, -1.6, '#ffb870', '#6a5ab8', '#2fb36a'],
    [-24, -27, 0.5, '#9fe0d8', '#d95a48', '#e8434f'], [18, -27, -0.55, '#c8b0ff', '#3a6ab0', '#ffb43f'], [-28, 14, 1.9, '#ffe27c', '#8a5ac8', '#e8434f'], [27, 13, -1.95, '#9fd0ff', '#c8506a', '#3fd27a'],
  ];
  FAR.forEach(([x, z, ry, wall, roof, dr], i) => {
    const h = cottage(ST, x, z, ry, { w: 3.6 + (i % 3) * 0.5, d: 3.0, eave: 2.1 + (i % 2) * 0.7, ridge: 3.6 + (i % 3) * 0.45, wall, roof, door: dr, shutter: ['#ffffff', '#f7b733', '#3fbf8f'][i % 3] }, GF);
    const c = cos(ry), s = sin(ry), y = terrain(x, z) + h.eaveY;
    const at = (lx, ly) => [x + c * lx + s * h.front, ly, z - s * lx + c * h.front];
    for (let k = 0; k < 3; k++) farStrings.push(...swag(ST, at(-h.w / 2 + k * h.w / 3, y), at(-h.w / 2 + (k + 1) * h.w / 3, y), 0.14, 6));
  });
  // a little church with a spire behind the pavilion
  { const x = -1.5, z = -33, y = terrain(x, z) - 0.2; const g = group(ST, x, y, z);
    box(5, 3.4, 4, M('#f4e6f0'), 2.6, 1.7, 0, g); for (const s of [-1, 1]) { const r = box(5.4, 0.18, 2.7, M('#7a5ac0'), 2.6, 4.1, s * 1.05, g); r.rotation.x = s * 0.66; const sn = box(5.4, 0.09, 1.1, snow, 2.6, 4.66, s * 0.38, g); sn.rotation.x = s * 0.66; }
    box(2.4, 6, 2.4, M('#ffd9e6'), -1, 3, 0.3, g); const sp = mesh(new THREE.ConeGeometry(1.9, 4.6, 4), M('#4a7ad0'), -1, 8.3, 0.3, g); sp.rotation.y = PI / 4; const cap = mesh(new THREE.ConeGeometry(0.8, 1.8, 4), snow, -1, 9.75, 0.3, g); cap.rotation.y = PI / 4;
    cyl(0.04, 0.04, 0.8, gold, -1, 10.9, 0.3, g); ball(0.16, gold, -1, 11.2, 0.3, g);
    const face = mesh(new THREE.CircleGeometry(0.62, 32), white, -1, 4.9, 1.52, g); face.castShadow = false; torus(0.63, 0.08, gold, -1, 4.9, 1.52, g, PI * 2, 32); rod([-1, 4.9, 1.56], [-1, 5.35, 1.56], 0.035, iron, g); rod([-1, 4.9, 1.56], [-0.68, 4.9, 1.56], 0.045, iron, g);
    door(g, -1, 1.53, 1.1, 2.3, '#7a5ac0');
    for (const wx of [1.0, 2.6, 4.2]) { const w = mesh(new THREE.CircleGeometry(0.42, 20), GF, wx, 2.3, 2.02, g); w.castShadow = false; box(0.84, 0.9, 0.03, GF, wx, 1.85, 2.02, g); torus(0.45, 0.07, white, wx, 2.3, 2.03, g, PI); } }
  const farSet = bulbs(G, farStrings, 0.09);
  // H1 eave bulbs (layer 2), pavilion eave bulbs (layer 3)
  const h1Pts = []; for (let k = 0; k < 4; k++) h1Pts.push(...swag(ST, [-8.25 + k * 0.92, 2.04, -4.72], [-8.25 + (k + 1) * 0.92, 2.04, -4.72], 0.11, 6));
  h1Pts.push(...swag(ST, [-7.3, 2.0, -5.0], [-5.5, 2.0, -5.0], 0.08, 10));
  const h1Set = bulbs(G, h1Pts, 0.035);
  const pavPts = []; for (let k = 0; k < 4; k++) pavPts.push(...swag(ST, [-3 + k * 1.5, 2.5, -9.68], [-3 + (k + 1) * 1.5, 2.5, -9.68], 0.13, 8));
  const pavSet = bulbs(G, pavPts, 0.032);

  // ---------------------------------------------------------------- forest: instanced, many colours, >= 3 m from every route
  { const kinds = [
      ['round', '#ff8fbe', '#ffc4dc'], ['round', '#a98cf0', '#d6c4ff'], ['round', '#ffc93c', '#ffe58a'], ['round', '#ff7a5c', '#ffb08a'], ['round', '#2fc4b0', '#8ae8d8'], ['round', '#5cc85a', '#a6e070'], ['round', '#e8567a', '#ff9ab0'], ['round', '#4fa8f0', '#a8d8ff'],
      ['pine', '#1f8f5a', '#2aa76a'], ['pine', '#1a7f78', '#269a90'], ['pine', '#3f7fc0', '#5a98d0'], ['birch', '#ffb43f', '#ff8a5c'], ['birch', '#8fd04a', '#c8e86a'], ['birch', '#e890e0', '#ffc0f0'],
    ];
    const lists = kinds.map(() => []); const placed = [];
    const keep = (x, z) => routeDist(x, z) >= 3 && !onBox(x, z, -10.5, -16.8, 8.6, 9.5) && !onBox(x, z, -9, 9, 8, 22) && !onBox(x, z, -5, -38, 4, -28) && FAR.every(([hx, hz]) => hypot(x - hx, z - hz) > 3.6) && placed.every(([px, pz]) => hypot(x - px, z - pz) > 2.3);
    const plant = (x, z, s, k) => { if (!keep(x, z)) return; placed.push([x, z]); lists[k].push({ x, z, s, rot: R() * PI * 2 }); };
    // near ring picked by hand, then the woods
    [[-11, -13], [-10, -17.5], [-4.5, -18], [1, -18.5], [6.5, -18], [10.5, -15], [11, -7], [10, -2.5], [11.5, 8.5], [-11.5, -5], [-11, 2], [-10.5, 8], [-12.5, -10], [12.5, -13], [9.6, -11.8], [-13, 11], [12, 12]].forEach(([x, z], i) => plant(x, z, 0.85 + (i % 3) * 0.14, [0, 8, 2, 11, 1, 9, 4, 6, 3, 10, 5, 12, 7, 13][i % 14]));
    for (let i = 0; i < 2600 && placed.length < 250; i++) { const x = -48 + R() * 96, z = -50 + R() * 90; plant(x, z, 0.8 + R() * 0.75, floor(R() * kinds.length)); }
    const leafM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: '#10142a', emissiveIntensity: 0.3 });
    const q = new THREE.Object3D();
    kinds.forEach(([kind, a, b], k) => { if (!lists[k].length) return; const im = new THREE.InstancedMesh(treeGeo(kind, a, b, k + 3), leafM, lists[k].length); im.castShadow = true; im.receiveShadow = true;
      lists[k].forEach((t, i) => { q.position.set(t.x, terrain(t.x, t.z) - 0.06, t.z); q.rotation.set(0, t.rot, 0); q.scale.setScalar(t.s * 1.05); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); G.add(im); });
    S.trees = placed;
  }

  // ---------------------------------------------------------------- village life: windmill, sledders, robins, bunting, smoke
  const mill = new THREE.Group(); { const x = 24, z = -34, y = terrain(x, z) - 0.2; const g = group(ST, x, y, z, -0.45); cyl(1.0, 1.6, 6, M('#ff9a8a'), 0, 3, 0, g, 16); mesh(new THREE.ConeGeometry(1.35, 1.6, 16), M('#3f6fb8'), 0, 6.8, 0, g); ball(0.55, snow, 0, 7.5, 0, g, [1, 0.6, 1]); door(g, 0, 1.55, 0.9, 1.7, '#7a5ac0', false);
    mill.position.set(x - sin(0.45) * 1.45, y + 5.4, z + cos(0.45) * 1.45); mill.rotation.order = 'YXZ'; mill.rotation.y = -0.45; G.add(mill);
    for (let i = 0; i < 4; i++) { const b = group(mill); b.rotation.z = i * PI / 2; box(0.1, 3.6, 0.1, woodD, 0, 1.8, 0, b); box(0.75, 2.6, 0.04, M(i % 2 ? '#ffffff' : '#ffd45c'), 0.4, 2.2, 0, b); } ball(0.28, gold, 0, 0, 0.1, mill); }
  const sledders = [0, 1].map((i) => { const g = new THREE.Group(); G.add(g); const c = ['#e8434f', '#3fd27a'][i]; box(0.5, 0.08, 1.0, M('#8a5340'), 0, 0.1, 0, g); cyl(0.18, 0.24, 0.5, M(c), 0, 0.42, -0.1, g); ball(0.19, M('#f2bf98'), 0, 0.84, -0.1, g); ball(0.2, M(i ? '#a878e0' : '#ffd23f'), 0, 0.93, -0.11, g, [1, 0.75, 1]); ball(0.07, white, 0, 1.11, -0.11, g); return g; });
  const bird = (k) => { const g = new THREE.Group(); const body = M('#9a5f3c'), breast = M('#f2503c'); ball(0.075, body, 0, 0.07, 0, g, [1, 0.92, 1.25]); ball(0.058, breast, 0, 0.062, 0.042, g); ball(0.052, body, 0, 0.14, 0.066, g); const b = mesh(new THREE.ConeGeometry(0.015, 0.04, 8), gold, 0, 0.137, 0.13, g); b.rotation.x = PI / 2; for (const s of [-1, 1]) ball(0.009, iron, s * 0.03, 0.158, 0.105, g); const tail = box(0.045, 0.01, 0.1, body, 0, 0.085, -0.115, g); tail.rotation.x = 0.35; const wings = [-1, 1].map((s) => { const w = group(g, s * 0.06, 0.088, 0); ball(0.062, body, s * 0.03, 0, -0.01, w, [0.9, 0.18, 1.1]); return w; }); g.scale.setScalar(k); G.add(g); return { g, wings }; };
  const robins = [[-4.9, 0.9, 1.15, 0.5], [1.9, 1.18, -7.5, -0.6], [-2.9, 1.2, 2.3, 0.9], [-4.55, 0.99, -5.4, 0.2]].map(([x, y, z, ry]) => ({ ...bird(0.85), x, y, z, ry }));
  const flyers = Array.from({ length: 7 }, () => bird(2.4));
  const flags = [];
  const bunting = (a, b, sag, n) => { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]); } for (let i = 0; i < n; i++) { rod(pts[i], pts[i + 1], 0.008, white, ST, 4); const g = group(G, (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, (pts[i][2] + pts[i + 1][2]) / 2, atan2(-(b[2] - a[2]), b[0] - a[0])); const f = mesh(new THREE.ShapeGeometry(shapeOf([[-0.11, 0], [0.11, 0], [0, -0.22]])), M(BULB[i % 6], { side: THREE.DoubleSide, emissive: BULB[i % 6], emissiveIntensity: 0.15 }), 0, 0, 0, g); f.castShadow = false; flags.push(f); } };
  // behind the pavilion and between far trees only, never between the lens and a face
  bunting([-9.8, 2.9, -15.5], [-2.9, 2.6, -14.0], 0.35, 20); bunting([2.9, 2.6, -14.0], [9.6, 2.9, -15.8], 0.35, 20);
  for (const x of [-9.8, 9.6]) { const z = x < 0 ? -15.5 : -15.8; cyl(0.05, 0.07, 3.0, white, x, 1.5, z, ST); ball(0.1, gold, x, 3.05, z, ST); ob(`pole${x < 0 ? 'W' : 'E'}`, x, z, 0.1); }
  const smoke = [];
  const smokeTex = puffTex;
  const chimneys = [[-2.58, 4.0, -13.35], [-7.35, 4.05, -7.14], [-7.8, 3.55, -0.4], ...FAR.slice(0, 8).map(([x, z, ry], i) => { const w = 3.6 + (i % 3) * 0.5, ridgeY = 3.6 + (i % 3) * 0.45; const lx = -w * 0.28, lz = -0.54; return [x + cos(ry) * lx + sin(ry) * lz, terrain(x, z) + ridgeY + 0.6, z - sin(ry) * lx + cos(ry) * lz]; })];
  chimneys.forEach(([x, y, z], c) => { for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#eef0ff', transparent: true, depthWrite: false, opacity: 0 })); G.add(s); smoke.push({ s, x, y, z, ph: i / 6 + c * 0.13, big: c > 2 ? 1.6 : 1 }); } });

  // ---------------------------------------------------------------- footprints: boots and hooves, round the hedge to the bench
  const printTex = (hoof) => canvasTex(64, 64, (c) => { c.fillStyle = '#3d4598'; if (hoof) { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(32 + s * 10, 30, 8, 18, s * 0.22, 0, PI * 2); c.fill(); } } else { c.beginPath(); c.ellipse(32, 22, 15, 19, 0, 0, PI * 2); c.fill(); c.beginPath(); c.ellipse(32, 51, 11, 10, 0, 0, PI * 2); c.fill(); } });
  const printM = [false, true].map((h) => new THREE.MeshBasicMaterial({ map: printTex(h), transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  const prints = [[], []];
  { const path = [[-6.0, -2.6], [-4.9, -2.15], [-3.9, -1.6], [-3.75, 0], [-3.72, 2.5], [-3.5, 3.45], [-2.9, 3.72], [-2.2, 3.82], [-1.55, 3.95]];
    let side = 1, hoofD = 0.12;
    for (let i = 1; i < path.length; i++) { const [ax, az] = path[i - 1], [bx, bz] = path[i]; const L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, a = atan2(ux, uz);
      for (let d = 0.05; d < L; d += 0.3) { side = -side; prints[0].push([ax + ux * d - uz * side * 0.09, az + uz * d + ux * side * 0.09, a, 0.17, 0.29]); }
      for (; hoofD < L; hoofD += 0.25) { side = -side; prints[1].push([ax + ux * hoofD + uz * (0.33 + side * 0.05), az + uz * hoofD - ux * (0.33 + side * 0.05), a, 0.16, 0.17]); } hoofD -= L; } }
  const printMeshes = prints.map((list, k) => { const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-PI / 2); geo.rotateY(PI); const im = new THREE.InstancedMesh(geo, printM[k], list.length); const q = new THREE.Object3D(); list.forEach(([x, z, a, w, l], i) => { q.position.set(x, 0.022, z); q.rotation.y = a; q.scale.set(w, 1, l); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.renderOrder = 1; G.add(im); return im; });
  S.prints = prints;

  // ---------------------------------------------------------------- falling snow (from 150.9)
  const flakeM = new THREE.MeshBasicMaterial({ color: '#f6f8ff', transparent: true, opacity: 0.92, depthWrite: false });
  const flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), flakeM, 2800); flakes.frustumCulled = false; flakes.visible = false; G.add(flakes);
  const flakeSeed = Array.from({ length: 2800 }, () => ({ x: -16 + R() * 30, z: -20 + R() * 36, h: R() * 9, v: 0.35 + R() * 0.35, ph: R() * 6, s: 0.009 + R() * R() * 0.022, late: R() }));

  // ================================================================ props (origin = centre of base)
  const prop = (name, x, y, z, ry = 0) => { const g = group(G, x, y, z, ry); g.name = `xmas57_${name}`; S.props[name] = { group: g }; return S.props[name]; };

  // cookies: star, heart, tree; lying flat, 0.12 across, 0.02 thick
  const doughRaw = col('#f8e4b4'), doughBaked = col('#e8ac5c');
  const doughM = new THREE.MeshStandardMaterial({ color: doughRaw.clone(), roughness: 0.75, emissive: '#5a3410', emissiveIntensity: 0.12 });
  const COOKIE = { Star: { pts: (r) => starPts(r, 0.52), icing: '#ffd21f' }, Heart: { pts: heartPts, icing: '#ff5fa8' }, Tree: { pts: treePts, icing: '#35c46a' } };
  /** a cookie lying flat, origin at the centre of its underside. cut(pts, inset) reshapes an outline (bites, a break); icing dots
   *  that fall outside the reshaped icing are left off */
  const icingM = {}; const dotM = ['#ffffff', '#ff4a5a', '#4a8cff', '#ffe45a'].map((c) => M(c, { roughness: 0.3 }));
  const inside = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const cookieBody = (parent, kind, cut = null, bevel = 0.004) => {
    const def = COOKIE[kind]; const flat = (geo, mat, y, par) => { geo.rotateX(-PI / 2); return mesh(geo, mat, 0, y, 0, par); };
    const body = group(parent);
    const outer = cut ? cut(def.pts(0.056), 0) : def.pts(0.056); const inner = cut ? cut(def.pts(0.044), 0.006) : def.pts(0.044);
    flat(extrude(outer, 0.012, bevel), doughM, 0.004, body);
    const ice = group(body);
    icingM[kind] ||= M(def.icing, { roughness: 0.3, emissive: def.icing, emissiveIntensity: 0.18 });
    flat(extrude(inner, 0.004, 0.001), icingM[kind], 0.0195, ice);
    const dots = kind === 'Heart' ? [[0, 0.004], [-0.022, -0.012], [0.022, -0.012], [-0.012, 0.018], [0.012, 0.018]] : kind === 'Star' ? [[0, 0], [0, -0.028], [-0.027, -0.009], [0.027, -0.009], [-0.017, 0.023], [0.017, 0.023]] : [[0, -0.032], [-0.01, -0.012], [0.012, -0.004], [-0.014, 0.016], [0.016, 0.024], [0, 0.032]];
    // a dot at (x, z) sits over the shape point (x, -z) (the outline is turned flat with +y to -z)
    dots.forEach(([x, z], i) => { if (cut && !inside(inner, x, -z)) return; ball(0.0055, dotM[kind === 'Star' ? i % 3 : (i + 1) % 4], x, 0.026, z, ice, null, 8, 6); });
    const iced = (k) => { const v = clamp(k); ice.visible = v > 0.01; ice.scale.set(0.25 + 0.75 * v, 1, 0.25 + 0.75 * v); };
    iced(0); return { body, iced, outer };
  };
  /** crumbs: 12 little spheres at a bite's edge that fall and fade (k 1 -> 0); they fall along the world's down in the cookie's frame */
  const crumbM = new THREE.MeshStandardMaterial({ color: '#e3a45a', roughness: 0.8 });
  const crumbsOn = (p, edge) => {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0022, 6, 4), crumbM, 12); im.frustumCulled = false; im.visible = false; p.group.add(im);
    const seed = Array.from({ length: 12 }, (_, i) => ({ a: i * 2.4, r: 0.004 + (i % 4) * 0.004, v: 0.7 + (i % 5) * 0.12, s: 0.8 + (i % 3) * 0.25 }));
    const q = new THREE.Quaternion(), m = new THREE.Matrix4(), down = V(), pos = V(), sc = V();
    return (k) => {
      im.visible = k > 0.02; if (!im.visible) return;
      p.group.getWorldQuaternion(q); down.set(0, -1, 0).applyQuaternion(q.invert()); const ws = p.group.getWorldScale(sc).x || 1;
      const f = 1 - k; const [ex, ez] = edge();
      seed.forEach((c, i) => { pos.set(ex + cos(c.a) * c.r, 0.012, ez + sin(c.a) * c.r).addScaledVector(down, (0.02 + 0.16 * f * f * c.v) / ws); const s = c.s * min(1, k * 3); m.makeScale(s, s, s).setPosition(pos); im.setMatrixAt(i, m); });
      im.instanceMatrix.needsUpdate = true;
    };
  };
  const TRAY = [-0.05, 0.46, -12.02];
  // v5: Teo cuts the tree first (27.1), Ama the heart (29.2), Pip the star (31.4), west to east
  const cookieNodes = [['cookieStar', 'Star', 0.12, 0, 31.4], ['cookieHeart', 'Heart', -0.12, 0, 29.2], ['cookieTree', 'Tree', 0, 0, 27.1]].map(([name, kind, dx, dz, at]) => { const p = prop(name, TRAY[0] + dx, TRAY[1] + 0.014, TRAY[2] + dz); const c = cookieBody(p.group, kind); p.iced = c.iced; return { body: c.body, at, p }; });
  // v5 (register 9): Teo's tree cookie, which Santa eats: bite 1 (the tip), bite 2 (the upper right tier), then broken in two halves.
  // Each stage is its own outline (bitten edge, crumbs), never a scale; bite(stage, crumbs) shows one and hides the rest
  { const p = S.props.cookieTree; const whole = cookieNodes.find((c) => c.p === p).body;
    const b1 = cookieBody(p.group, 'Tree', (pts) => biteOutline(pts, BITE1), 0.003), b2 = cookieBody(p.group, 'Tree', (pts) => biteOutline(pts, [...BITE1, ...BITE2]), 0.003);
    const stages = [whole, b1.body, b2.body]; const icers = [p.iced, b1.iced, b2.iced]; p.iced = (k) => icers.forEach((f) => f(k));
    const crumbs = crumbsOn(p, () => (p.stage === 2 ? [0.045, -0.006] : [0, -0.05]));
    p.stage = 0; p.bite = (stage, c = 0) => { p.stage = stage; stages.forEach((b, i) => { b.visible = i === min(2, stage) && stage < 3; }); crumbs(stage < 3 ? c : 0); };
    p.crumbs = (c) => crumbs(c); p.bite(0); }
  // the two bitten halves (Santa breaks the rest at 122.6): same frame as the whole cookie, so at the break they lie exactly where it
  // was; each then shrinks in three steps (1, 0.6, 0.25, gone) with its own bites, round its own middle, as Clover or Biscuit eat it
  // (kept here as well: the stage may swap S.props entries for its own objects until it switches to these)
  const HALVES = {};
  for (const [name, side] of [['halfA', 'A'], ['halfB', 'B']]) {
    const p = prop(name, 0, 0, 0); p.group.visible = false; HALVES[name] = p; const sgn = side === 'A' ? 1 : -1;
    const half = (pts, inset) => { const bitten = biteOutline(pts, [...BITE1, ...BITE2]); return breakOutline(bitten, sgn * BREAK[0], sgn * BREAK[1], sgn * BREAK[2] + inset, inset ? 0 : 0.0035); };
    const c0 = centroid(half(COOKIE.Tree.pts(0.056), 0));
    const stage = (k, bites) => cookieBody(p.group, 'Tree', (pts, inset) => { let o = half(pts, inset); if (bites) o = biteOutline(o, bites); return shrinkAbout(o, c0, k); }, 0.002);
    const st = [stage(1, null), stage(0.82, HALF_BITES[side][0]), stage(0.62, HALF_BITES[side][1])];
    st.forEach((s) => s.iced(1));
    const crumbs = crumbsOn(p, () => [c0[0], -c0[1]]);
    p.bite = (stage, c = 0) => { st.forEach((s, i) => { s.body.visible = i === stage; }); crumbs(stage < 3 ? c : 0); };
    p.crumbs = (c) => crumbs(c); p.bite(0);
  }
  { const p = prop('tray', ...TRAY); const m = M('#8fb8f0', { roughness: 0.35, metalness: 0.4 }); box(0.45, 0.012, 0.32, m, 0, 0.006, 0, p.group); for (const s of [-1, 1]) { box(0.47, 0.022, 0.014, m, 0, 0.012, s * 0.16, p.group); box(0.014, 0.022, 0.32, m, s * 0.228, 0.012, 0, p.group); torus(0.035, 0.008, red, s * 0.245, 0.016, 0, p.group, PI).rotation.set(-PI / 2, 0, -s * PI / 2); }
    // the other six cookies ride with the tray
    p.more = group(p.group, 0, 0.014, 0);
    // v4: rows at z -0.1 / +0.1, staggered against the middle row, 0.8 size: no cookie touches another or the rails (v3 overlapped)
    [['Star', -0.06, -0.1], ['Heart', 0.06, -0.1], ['Tree', 0.17, -0.1], ['Tree', -0.17, 0.1], ['Star', -0.06, 0.1], ['Heart', 0.06, 0.1]].forEach(([k, x, z]) => { const c = cookieBody(p.group, k); c.body.position.set(x, 0, z); c.body.scale.setScalar(0.8); p.more.add(c.body); (p.icers ||= []).push(c.iced); });
    p.iced = (k) => p.icers.forEach((f) => f(k)); }
  // cutters: open metal outlines with a coloured rim
  [['cutterStar', 'Star', 0.81, '#ffc21f'], ['cutterHeart', 'Heart', -1.05, '#ff4f8a'], ['cutterTree', 'Tree', -0.3, '#2fb36a']].forEach(([name, kind, x, c]) => {
    // v4d: the hole is wider than the cookie it cuts (cookie outline 0.056 + 0.004 bevel; v4c's 0.05 hole cut into the cookie's rim)
    const p = prop(name, x + 0.17, 0.46, name === 'cutterStar' ? -12.53 : -12.42); const outer = COOKIE[kind].pts(0.074), inner = COOKIE[kind].pts(0.063);
    const s = shapeOf(outer); s.holes.push(new THREE.Path(inner.map(([a, b]) => new THREE.Vector2(a, b)).reverse()));
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); geo.rotateX(-PI / 2); mesh(geo, M(c, { roughness: 0.3, metalness: 0.45 }), 0, 0, 0, p.group);
  });
  // icing bags with a twisted top and nozzle
  // v5: where they stand until the 42.4 cut (Xmas57Props places them after it); off the three dough patches (v4 stood green on Pip's)
  [['bagPink', -0.4, -12.28, '#ff6fb4'], ['bagGreen', 0.25, -12.33, '#3fcf72'], ['bagYellow', 1.1, -12.22, '#ffd93a']].forEach(([name, x, z, c]) => {
    const p = prop(name, x, 0.46, z); const g = p.group; const cm = M(c, { roughness: 0.4 });
    const nozzle = mesh(new THREE.ConeGeometry(0.014, 0.035, 10), M('#c8d0e0', { metalness: 0.6, roughness: 0.3 }), 0, 0.0175, 0, g); nozzle.rotation.x = PI;
    cyl(0.038, 0.012, 0.09, cm, 0, 0.078, 0, g); ball(0.038, cm, 0, 0.123, 0, g, [1, 0.6, 1]); torus(0.014, 0.005, white, 0, 0.146, 0, g).rotation.x = PI / 2; cyl(0.022, 0.008, 0.03, cm, 0, 0.158, 0, g);
  });
  // v5 cookie boxes (register 5, 16): an open white paper box (0.15 x 0.06 x 0.136; deeper than v4's 0.092 so the owner's full-size
  // iced cookie lies flat inside), two little plain cookies on the bottom, a hero slot on top of them for the owner's iced cookie,
  // two flaps that fold over it, and a ribbon in the owner's colour whose top bands and bow grow under the hands as it is tied.
  // State: open(k), tie(k), hero(on) (and v4's cookie(on), the stage's gate on the hero); update() applies boxAt() each frame and a
  // stage call after it in the same frame wins (open: the larger of the two)
  // open flaps hang down outside the side walls (v4's 2.2 rad stood the near one up toward the child: forearms 3.4 cm in it, 59-63 s)
  const BOXW = 0.15, BOXH = 0.06, BOXD = 0.136, PAPER = 0.003, FLAP_OPEN = 4.0;
  const bundles = [['bundleRed', '#e8303f'], ['bundleYellow', '#ffd21f'], ['bundleGreen', '#1fae58']].map(([name, c]) => {
    const B = PACK[name]; const p = prop(name, B.x, 0.46, BOX_Z); const body = group(p.group); const rib = M(c, { roughness: 0.35, emissive: c, emissiveIntensity: 0.2 });
    const paper = M('#f4f7ff', { roughness: 0.5 }); const paperD = M('#f4f7ff', { roughness: 0.5, side: THREE.DoubleSide });
    box(BOXW, PAPER, BOXD, paper, 0, PAPER / 2, 0, body);
    for (const s of [-1, 1]) { box(BOXW, BOXH, PAPER, paperD, 0, BOXH / 2, s * (BOXD / 2 - PAPER / 2), body); box(PAPER, BOXH, BOXD - 2 * PAPER, paperD, s * (BOXW / 2 - PAPER / 2), BOXH / 2, 0, body); }
    // the ribbon up the four walls (always there), the bands over the lid and the bow (tied)
    for (const s of [-1, 1]) { box(0.024, BOXH, 0.002, rib, 0, BOXH / 2, s * (BOXD / 2 + 0.001), body); box(0.002, BOXH, 0.022, rib, s * (BOXW / 2 + 0.001), BOXH / 2, 0, body); }
    const plain = [['Star', -0.034, 0.012, 0.3], ['Heart', 0.036, -0.01, -0.4]].map(([k, x, z, ry]) => { const ck = cookieBody(body, k); ck.body.scale.setScalar(0.6); ck.body.position.set(x, PAPER, z); ck.body.rotation.y = ry; return ck.body; });
    const hero = cookieBody(body, B.kind); hero.body.position.set(0, PAPER + 0.012, 0); hero.iced(1); hero.body.visible = false;
    // v5: the flaps hinge on the left and right walls (the child folds them in from the sides): front/back flaps swung the near one up
    // through the child's forearms as it closed (4.3 cm, 59.9 s)
    const flaps = [-1, 1].map((s) => { const hinge = group(body, s * (BOXW / 2 - PAPER / 2), BOXH, 0); box(BOXW / 2 - 0.003, PAPER, BOXD - 0.006, paperD, -s * (BOXW / 4 - 0.0015), PAPER / 2, 0, hinge); return { hinge, s }; });
    const lidBands = group(body, 0, BOXH + PAPER, 0); const bandZ = box(0.024, 0.003, BOXD + 0.006, rib, 0, 0.0015, 0, lidBands); const bandX = box(BOXW + 0.006, 0.003, 0.022, rib, 0, 0.0015, 0, lidBands);
    const bow = group(body, 0, BOXH + PAPER + 0.002, 0);
    for (const s of [-1, 1]) { const l = torus(0.02, 0.007, rib, s * 0.02, 0.026, 0, bow); l.rotation.y = s * 0.35; }
    ball(0.011, rib, 0, 0.012, 0, bow); for (const s of [-1, 1]) { const tl = box(0.012, 0.003, 0.04, rib, s * 0.012, 0.002, 0.02, bow); tl.rotation.y = s * 0.4; }
    const st = { open: 1, tie: 0, hero: false, stageOpen: 0, stageHero: true };
    const apply = () => {
      const k = max(st.open, st.stageOpen); flaps.forEach(({ hinge, s }) => { hinge.rotation.z = -s * FLAP_OPEN * k; });
      const tie = k > 0.05 ? 0 : st.tie; lidBands.visible = tie > 0.02; bandZ.scale.set(1, 1, max(0.02, tie)); bandX.scale.set(max(0.02, tie), 1, 1);
      bow.visible = tie > 0.02; bow.scale.setScalar(0.15 + 0.85 * tie);
      hero.body.visible = st.hero && st.stageHero;
    };
    p.open = (k) => { st.stageOpen = clamp(k); apply(); };
    p.tie = (k) => { st.tie = clamp(k); apply(); };
    p.hero = (on) => { st.hero = !!on; apply(); };
    p.cookie = (on) => { st.stageHero = !!on; apply(); };
    p.state = (b) => { st.open = b.open; st.tie = b.tie; st.hero = b.hero; st.stageOpen = 0; st.stageHero = true; apply(); };
    p.plain = plain; p.heroBody = hero.body; p.size = [BOXW, BOXH, BOXD];
    return { name, body, p };
  });
  // basket with one handle and a gingham lining
  { const p = prop('basket', 0.5, 0.46, -12.12); const g = group(p.group); g.scale.set(1, 1, 0.72);
    const w1 = M('#c98a4a'), w2 = M('#a96c38');
    mesh(new THREE.CylinderGeometry(0.175, 0.14, 0.02, 24), w2, 0, 0.01, 0, g);
    for (let i = 0; i < 6; i++) { const r = 0.145 + i * 0.007; torus(r, 0.014, i % 2 ? w1 : w2, 0, 0.022 + i * 0.024, 0, g, PI * 2, 32).rotation.x = PI / 2; }
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; rod([cos(a) * 0.148, 0.01, sin(a) * 0.148], [cos(a) * 0.183, 0.15, sin(a) * 0.183], 0.008, w1, g, 5); }
    torus(0.182, 0.018, red, 0, 0.158, 0, g, PI * 2, 32).rotation.x = PI / 2;
    for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; ball(0.028, M(i % 2 ? '#ffffff' : '#e8434f'), cos(a) * 0.185, 0.15, sin(a) * 0.185, g, [1, 0.8, 1], 8, 6); }
    torus(0.175, 0.016, w1, 0, 0.16, 0, p.group, PI, 32); torus(0.175, 0.008, red, 0, 0.16, 0.012, p.group, PI, 32);
    p.handleTop = 0.335; }
  // dough bowl on the counter
  { const p = prop('doughBowl', -2.3, 0.85, -11.4); const pts = [[0, 0], [0.085, 0], [0.14, 0.05], [0.165, 0.11], [0.172, 0.125], [0.155, 0.125], [0.13, 0.06], [0, 0.025]].map(([a, b]) => new THREE.Vector2(a, b));
    mesh(new THREE.LatheGeometry(pts, 28), M('#4aa6f0', { roughness: 0.3, side: THREE.DoubleSide }), 0, 0, 0, p.group); torus(0.152, 0.008, white, 0, 0.082, 0, p.group, PI * 2, 32).rotation.x = PI / 2;
    ball(0.12, M('#f8e4b4'), 0, 0.085, 0, p.group, [1, 0.6, 1], 20, 14); ball(0.06, M('#f8e4b4'), 0.035, 0.14, 0.02, p.group, [1, 0.7, 1]);
    rod([-0.05, 0.1, -0.02], [-0.2, 0.27, -0.06], 0.012, wood, p.group); }
  // Granny's lantern, 0.14 x 0.26, waiting on the counter
  { const p = prop('lantern', -2.55, 0.85, -11.25); const g = p.group; const frame = M('#3a5a9a', { roughness: 0.4, metalness: 0.45 });
    cyl(0.07, 0.075, 0.03, frame, 0, 0.015, 0, g, 16); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; rod([cos(a) * 0.058, 0.03, sin(a) * 0.058], [cos(a) * 0.058, 0.17, sin(a) * 0.058], 0.006, frame, g, 6); }
    const gm = new THREE.MeshStandardMaterial({ color: '#f0f4ff', roughness: 0.15, emissive: '#ffe6a8', emissiveIntensity: 0.15, transparent: true, opacity: 0.88 });
    cyl(0.048, 0.048, 0.135, gm, 0, 0.1, 0, g, 16).castShadow = false;
    mesh(new THREE.ConeGeometry(0.078, 0.055, 16), frame, 0, 0.198, 0, g); ball(0.012, gold, 0, 0.23, 0, g); torus(0.035, 0.005, frame, 0, 0.235, 0, g, PI);
    const gl = glow(g, 0, 0.1, 0, 0.42, '#ffdc96', 0.1);
    p.lit = (k) => { gm.emissiveIntensity = 0.15 + 1.35 * k; gl.material.opacity = 0.1 + 0.45 * k; };
    p.handleTop = 0.27; S.lantern = p; }
  // Santa's empty sack, flat, leaning on the bench end
  const sackBody = (() => { const p = prop('sack', -0.5, 0, 3.0, -0.44); const b = group(p.group); const cloth = M('#c23a4a', { roughness: 0.95 }), fold = M('#a82e44', { roughness: 0.95 });
    ball(0.24, cloth, 0, 0.065, 0.03, b, [1.25, 0.34, 0.85], 24, 14); ball(0.17, fold, -0.07, 0.13, 0.05, b, [1.3, 0.3, 0.7]); ball(0.13, cloth, 0.12, 0.14, -0.04, b, [1, 0.55, 0.9]);
    for (const s of [-1, 1]) ball(0.07, fold, s * 0.27, 0.035, 0.12, b, [1.4, 0.5, 0.8]).rotation.y = s * 0.6;
    cyl(0.055, 0.09, 0.16, cloth, -0.02, 0.17, -0.12, b).rotation.x = -0.55; torus(0.058, 0.014, gold, -0.02, 0.22, -0.152, b).rotation.x = PI / 2 - 0.55; ball(0.07, fold, -0.02, 0.27, -0.185, b, [1.4, 0.5, 1]);
    box(0.09, 0.01, 0.09, M('#4a8cff'), 0.08, 0.122, 0.08, b).rotation.y = 0.4; return b; })();
  // hand bells on Santa's belt (the stage places them; hidden until then)
  [['bell1', '#e8434f'], ['bell2', '#3f8fe0'], ['bell3', '#2fb36a'], ['bell4', '#a35bd0']].forEach(([name, c], i) => {
    const p = prop(name, -1.3 + i * 0.13, 0.36, 3.42); const g = p.group; const brass = M('#ffd04a', { roughness: 0.25, metalness: 0.55, emissive: '#6a4600', emissiveIntensity: 0.35 });
    mesh(new THREE.LatheGeometry([[0, 0.056], [0.014, 0.054], [0.022, 0.04], [0.025, 0.02], [0.036, 0.002], [0.032, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 18), brass, 0, 0, 0, g).material.side = THREE.DoubleSide;
    ball(0.009, iron, 0, 0.004, 0, g); torus(0.027, 0.0035, brass, 0, 0.018, 0, g).rotation.x = PI / 2;
    // v5: the handle 2 cm longer, so a child's fist sits 2 cm higher, clear of the brass (v4: hands 1.5-2.2 cm in the bell, 156-182 s)
    cyl(0.009, 0.011, 0.08, M(c, { roughness: 0.4 }), 0, 0.096, 0, g); ball(0.013, M(c), 0, 0.14, 0, g);
    g.visible = false;
    // a ribbon wrist loop, shown while the bell hangs from a wrist
    const loop = torus(0.028, 0.004, M(c, { roughness: 0.4 }), 0, 0.172, 0, g); loop.visible = false;
    p.loop = (k) => { loop.visible = k > 0.5; };
  });
  // the porch-lamp switch Mr Ono reaches, on the wall beside him
  box(0.07, 0.1, 0.03, white, -5.62, 1.12, -5.1, ST); box(0.02, 0.04, 0.02, red, -5.62, 1.12, -5.078, ST);
  // Mr Ono's broom, standing
  { const p = prop('broom', -5.62, 0, -4.12); const g = p.group; rod([0, 0.24, 0], [0, 1.18, 0], 0.016, M('#d99a5c'), g); ball(0.022, red, 0, 1.19, 0, g);
    cyl(0.035, 0.035, 0.07, red, 0, 0.245, 0, g); for (let i = 0; i < 46; i++) { const u = (i / 45 - 0.5), s = (i % 3 - 1); rod([u * 0.05, 0.22, s * 0.012], [u * 0.24, 0.005, s * 0.045], 0.006, M(i % 2 ? '#e8c25a' : '#c99a3a'), g, 4); } box(0.11, 0.022, 0.07, teal, 0, 0.17, 0, g); }
  // the wreath on Bea's gate post
  { const p = prop('wreath', -4.81, 0.8, -0.3, PI / 4); wreathParts(group(p.group, 0, 0.21, 0.03), 0.14); }
  // the bell rope: bottom knot at RC (2.0, 0.85, -13.3)
  const ropeM = M('#f0e2c4');
  const rope = prop('rope', 2.0, 0.85, -13.3);
  const sally = group(rope.group);
  const ropeLine = group(rope.group);
  rod([0, 0, 0], [0, 2.44, 0], 0.013, ropeM, ropeLine);
  ball(0.03, ropeM, 0, 0, 0, sally);
  for (let i = 0; i < 7; i++) cyl(0.03, 0.03, 0.038, i % 2 ? white : red, 0, 0.09 + i * 0.038, 0, sally, 10);
  rod([1.14, 3.6, -12.02], [2.0, 3.13, -13.3], 0.011, ropeM, ST, 6); torus(0.045, 0.012, iron, 2.0, 3.13, -13.3, ST); rod([2.0, 3.14, -13.3], [2.0, 3.42, -13.0], 0.015, iron, ST, 6);
  box(0.06, 0.06, 0.5, woodD, 2.0, 0.55, -13.62, ST); // cleat on a short peg rail
  rod([2.0, 0.55, -13.4], [2.0, 0, -13.4], 0.025, woodD, ST); box(0.14, 0.03, 0.03, iron, 2.0, 0.58, -13.4, ST); ob('cleat', 2.0, -13.4, 0.07);

  bake(ST, G);

  // ================================================================ per frame: a pure function of song time
  const dummy = new THREE.Object3D(); const tmpC = col('#fff');
  S.update = (t) => {
    const sk = skyAt(t);
    skyU.top.value.copy(sk.top); skyU.mid.value.copy(sk.mid); skyU.hor.value.copy(sk.horizon);
    // the far things follow the hour (they ignore scene lights)
    cloudM.color.set('#ffffff').lerp(col('#8f86d8'), sk.dusk); cloudM.opacity = 0.9 - 0.62 * sk.dusk; clouds.rotation.y = t * 0.0016;
    ridges[0].material.color.set('#ffffff').lerp(col('#5a5eb0'), sk.dusk); ridges[1].material.color.set('#ffffff').lerp(col('#6a62b4'), sk.dusk);
    starM.opacity = sk.stars * (0.85 + 0.15 * up(t, 134.3, 2)); stars.visible = sk.stars > 0.01;
    if (stars.visible) { const shine = t >= LIGHTS.shine; for (let i = 0; i < 620; i += 1) { const b = 0.75 + 0.25 * sin(t * (1.3 + (i % 5) * 0.4) + i) + (shine && i % 3 === 0 ? 0.5 * max(0, sin(t * 8 + i)) : 0); tmpC.setRGB(b, b, min(1.4, b * 1.08)); stars.setColorAt(i, tmpC); } stars.instanceColor.needsUpdate = true; }
    first.visible = sk.firstStar > 0.01; firstM.opacity = sk.firstStar; const tw = 1 + 0.16 * sin(t * 4.2);
    firstCore.scale.setScalar(3.8 * tw * (1 + 0.55 * sin(PI * clamp((t - 53.6) / 0.8)))); firstCore.lookAt(0, 1, -8); firstGlow.material.opacity = 0.75 * sk.firstStar;
    moon.visible = sk.moon > 0.01; moonM.opacity = sk.moon; craterM.opacity = sk.moon; moonGlow.material.opacity = 0.5 * sk.moon;

    // windows: one by one
    G2.emissiveIntensity = 0.95 * lit('window', t); G1.emissiveIntensity = 0.95 * lit('houseBulbs', t);
    GF.emissiveIntensity = 0.35 * lit('window', t) + 0.6 * lit('street', t);
    for (const gm of [G1, G2, GF]) gm.color.set('#a8ccf0').lerp(col('#5a68a8'), sk.dusk);

    h1Set(lit('houseBulbs', t), t);
    // street lamps one per beat from 67.98, then far strings and the pavilion eave
    const beat = (i) => up(t, LIGHTS.street + streetOrder[i] * 0.39, 0.3);
    lanternBulbs(beat, t); streetGlows.forEach((g, i) => { g.material.opacity = 0.55 * beat(i); });
    farSet((i) => up(t, LIGHTS.street + floor(i / 30) * 0.23, 0.35), t);
    pavSet((i) => up(t, LIGHTS.street + floor(i / 7) * 0.7, 0.35), t);
    const arch = lit('arch', t);
    archSet(arch === 0 || arch === 1 ? arch : (i) => up(t, LIGHTS.arch + (i % 6) * 0.06, 0.3), t); archGlows.forEach((g) => { g.material.opacity = 0.35 * arch; });

    const k1 = lit('lamp1', t), k2 = lit('lamp2', t);
    L1(k1); L2(k2); doorLamp(lit('door', t)); L1light.intensity = 2.2 * k1; L2light.intensity = 2.2 * k2;

    // village tree: big light at 135.94, a tier per ring, then the star
    const big = lit('big', t);
    tierSets.forEach((q, i) => { const k = up(t, LIGHTS[`tier${i + 1}`], 0.35); q.set(k, t); q.halo.material.opacity = (0.2 + 0.05 * sin(t * 2 + i)) * k; });
    treeLight.intensity = 1.2 * big + 1.4 * up(t, LIGHTS.tier1, 4.4);
    const st = lit('star', t), st2 = lit('topStar', t), pop = sin(PI * clamp((t - LIGHTS.star) / 0.8)) + sin(PI * clamp((t - LIGHTS.topStar) / 0.8));
    topStarM.emissiveIntensity = 0.08 + 1.3 * st + 0.5 * st2;
    topStar.scale.setScalar(1 + 0.22 * pop + 0.12 * st2 + (t >= LIGHTS.shine ? 0.06 * sin(t * 9) : 0));
    topGlow.material.opacity = 0.75 * st; topGlow.scale.setScalar(1.6 + 1.0 * st2 + 0.3 * pop);
    rayM.opacity = 0.22 * st + 0.4 * st2; rays.visible = st > 0.01; rays.rotation.z = t * 0.18; rays.scale.setScalar(0.7 + 0.45 * st2 + 0.05 * sin(t * 3));

    // oven: embers, then the cheer glow at 36.7 and "shine bright" at 41.6
    const bake1 = up(t, 36.7, 0.5) * (1 - up(t, 46, 3)); const shine = up(t, 41.6, 0.3) * (1 - up(t, 44, 2));
    const fl = 1 + 0.08 * sin(t * 11) + 0.05 * sin(t * 17.3);
    ovenM.opacity = 0.35 + 0.65 * max(bake1, shine); ovenGlow.material.opacity = (0.1 + 0.22 * bake1 + 0.3 * shine) * fl; ovenGlow.scale.setScalar(0.55 + 0.35 * shine); ovenLight.intensity = (0.2 + 0.55 * bake1 + 0.45 * shine) * fl;

    // cookies appear as they are cut, turn golden in the oven; bundles are wrapped before packing; the sack arrives with Santa
    // v5: the six extra cookies ride on the tray from the start (v4 popped them in at 33.0); the dough patches stay until the 42.4 cut
    // (v4 hid them at 34.0, mid-shot); each eating stage is its own bitten outline (eatAt), never a scale
    for (const c of cookieNodes) c.body.visible = t >= c.at;
    { const e = eatAt('cookieTree', t); cookieNodes[2].p.bite(e.stage, e.crumbs); if (t < 27.1) cookieNodes[2].body.visible = false; }
    for (const n of ['halfA', 'halfB']) { const e = eatAt(n, t); HALVES[n].bite(e.stage, e.crumbs); }
    S.dough.visible = t < 42.4;
    doughM.color.copy(doughRaw).lerp(doughBaked, up(t, 38.0, 2.5));
    for (const b of bundles) { b.body.visible = t >= 59.2; b.p.state(boxAt(b.name, t)); }
    sackBody.visible = t >= 67.8;
    S.props.lantern.lit(up(t, 64.0, 0.6));

    // the roof bell and its rope
    let swing = 0, pull = 0;
    for (const s of RINGS) { const u = t - s + 0.17; if (u > 0 && u < 2.4) swing += 0.62 * exp(-u * 1.7) * sin(u * 9); if (s < 30) pull = max(pull, sin(PI * clamp((t - s + 0.35) / 0.7))); }
    bell.rotation.z = swing; clapper.rotation.z = -swing * 0.8;
    sally.position.y = -0.14 * pull; ropeLine.position.y = -0.14 * pull;

    const pm = up(t, 67.8, 0.4); for (const m of printM) m.opacity = 0.92 * pm; for (const m of printMeshes) m.visible = pm > 0.01;

    // life
    mill.rotation.z = t * 0.45;
    sledders.forEach((g, i) => { const u = (t / 13 + i * 0.5) % 1; const x = -30 + i * 3 + u * 9, z = -40 + u * 15; g.position.set(x, terrain(x, z), z); g.rotation.y = atan2(9, 15); g.visible = u > 0.02 && u < 0.98; });
    robins.forEach((b, i) => { const c = floor(t / 1.9 + i * 0.37); const hop = clamp((t / 1.9 + i * 0.37 - c) / 0.2); b.g.position.set(b.x, b.y + 0.05 * sin(PI * hop) * (c % 3 === 0 ? 1 : 0), b.z); b.g.rotation.y = b.ry + sin(c * 2.7 + i) * 0.8; });
    flyers.forEach((b, i) => { const a = t * 0.16 + i * 0.22; b.g.visible = t < 62; b.g.position.set(cos(a) * 30 + i * 0.7, 13 + (i % 3) * 0.8 + sin(a * 3 + i) * 0.6, -20 + sin(a) * 16); b.g.rotation.y = -a; const f = sin(t * 11 + i * 1.3) * 0.8; b.wings[0].rotation.z = f; b.wings[1].rotation.z = -f; });
    flags.forEach((f, i) => { f.rotation.x = sin(t * 2.4 + i * 0.7) * 0.22; });
    for (const q of smoke) { const u = (t * 0.17 + q.ph) % 1; q.s.position.set(q.x + u * u * 0.9 + sin(t * 0.8 + q.ph * 9) * 0.07, q.y + u * 1.6 * q.big, q.z - u * 0.2); q.s.scale.setScalar((0.2 + u * 0.7) * q.big); q.s.material.opacity = 0.62 * sin(PI * u) * (1 - 0.35 * sk.dusk); }
    glintSeed.forEach((g, i) => { const s = max(0, sin(t * g.v + g.ph)) ** 8; dummy.position.set(g.x, 0.028, g.z); dummy.scale.setScalar(routeFree[i] ? s * 1.3 : 0); dummy.rotation.set(0, g.ph, 0); dummy.updateMatrix(); glints.setMatrixAt(i, dummy.matrix); }); glints.instanceMatrix.needsUpdate = true;

    // snowfall from 150.9, thicker in the outro
    flakes.visible = t >= 150.9;
    if (flakes.visible) {
      const thick = 0.6 + 0.4 * up(t, 167.4, 6); flakeM.opacity = 0.92 * up(t, 150.9, 1.5);
      flakeSeed.forEach((f, i) => {
        const age = t - 150.9 - f.late * 4; const fall = 9 - f.h - age * f.v; const y = ((fall % 9) + 9) % 9;
        const x = f.x + sin(t * 0.9 + f.ph) * 0.25, z = f.z + cos(t * 0.7 + f.ph) * 0.2;
        const under = y < 3.4 && onBox(x, z, -3.3, -14.3, 3.3, -9.7);
        dummy.position.set(x, y, z); dummy.scale.setScalar(under || f.late > thick || (age < 0) || (fall > 9) ? 0 : f.s); dummy.rotation.set(f.ph, t + f.ph, 0); dummy.updateMatrix(); flakes.setMatrixAt(i, dummy.matrix);
      });
      flakes.instanceMatrix.needsUpdate = true;
    }
  };
  const routeFree = glintSeed.map((g) => !onBox(g.x, g.z, -3.2, -14.4, 3.2, -9.6) && segDist(g.x, g.z, LANE) > 0.8 && hypot(g.x - TX, g.z - TZ) > 1.5);
  S.update(0);
  return S;
}
