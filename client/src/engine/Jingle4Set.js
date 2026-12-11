// Ep 44 "Jingle Bells" version 3: the version 2 valley in brighter colours and dressed for Christmas (v3/PLAN.md).
// +x east (travel), +z south (the lens side), metres. Everything is code-built; every frame is a function of song time.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, abs, max, min, floor, hypot, exp } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const rnd = (i, k = 0) => { const s = sin((i + 1) * 127.1 + (k + 1) * 311.7) * 43758.5453; return s - floor(s); };

// ------------------------------------------------------------ the road and the ground
const ROAD = [[-125, -2], [-104, -2], [-90, 0], [-78, 3], [-62, 1], [-41, 0], [-20, 0], [0, 0], [8.8, 1.8], [19.3, -1.8], [31.5, 1.8], [41, -1.8], [47, 0], [55, 0], [64, 0], [72, 0.1], [80, 0], [137, 0], [220, 0]];
export function roadZ(x) {
  if (x <= ROAD[0][0]) return ROAD[0][1];
  for (let i = 1; i < ROAD.length; i++) if (x <= ROAD[i][0]) { const [x0, z0] = ROAD[i - 1]; const [x1, z1] = ROAD[i]; return z0 + (z1 - z0) * ease((x - x0) / (x1 - x0)); }
  return ROAD[ROAD.length - 1][1];
}
/** height of the hill under the road: flat to x 80, up to the brow (137, 12), then falling away */
export function hillY(x) {
  if (x <= 78) return 0;
  if (x < 88) return (x - 78) * (x - 78) * 0.0107;
  if (x < 137) return 1.07 + (x - 88) * (12 - 1.07) / 49;
  if (x < 150) return 12 - (x - 137) * (x - 137) * 0.018;
  return max(0, 12 - 3.04 - (x - 150) * 0.28);
}
const CREEK = 64;
const noise2 = (x, z) => sin(x * 0.131 + sin(z * 0.077) * 2.1) * cos(z * 0.113 + sin(x * 0.041) * 1.7) + 0.5 * sin(x * 0.37 - z * 0.29) * sin(z * 0.23);
/** snow surface; the packed road is a little lower than the powder beside it */
export function groundY(x, z) {
  const d = abs(z - roadZ(x));
  const off = ease((d - 1.5) / 0.7);
  let y = hillY(x) * clamp(1 - max(0, abs(z) - 40) / 60);
  y += off * (0.17 + 0.16 * noise2(x, z)) + exp(-((d - 1.85) ** 2) / 0.12) * 0.13 - (1 - off) * 0.015 * (1 + sin(x * 3.1) * 0.3);
  const c = abs(x - CREEK);
  if (c < 2.4) y -= 0.62 * ease((2.4 - c) / 1.0);
  const bank = exp(-((x - 73.6) ** 2) / 3.2) * clamp((abs(z) - 3.2) / 1.5 + 0); // the drift bank beside the road gap
  y += bank * 0.95;
  const tongue = 1 - ((x - 75.2) / 2.6) ** 2 - ((z + 0.6) / 3.6) ** 2;
  if (tongue > 0) y += Math.sqrt(tongue) * 0.75;
  return y;
}

// ------------------------------------------------------------ textures drawn here
function canvasTex(size, draw, repeat = 1, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function bumpTex(seed, size, dots, rmin, rmax, repeat) {
  return canvasTex(size, (g, s) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < dots; i++) {
      const x = rnd(i, seed) * s, y = rnd(i, seed + 1) * s, r = rmin + rnd(i, seed + 2) * (rmax - rmin), v = rnd(i, seed + 3) > 0.5 ? 255 : 0;
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { const grd = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); grd.addColorStop(0, `rgba(${v},${v},${v},0.28)`); grd.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = grd; g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); }
    }
  }, repeat, false);
}
const woodTex = (base, dark, seed) => canvasTex(256, (g, s) => {
  g.fillStyle = base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) { g.strokeStyle = dark; g.globalAlpha = 0.08 + rnd(i, seed) * 0.2; g.lineWidth = 0.5 + rnd(i, seed + 1) * 2.5; const y = rnd(i, seed + 2) * s; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(s * 0.3, y + (rnd(i, 7) - 0.5) * 9, s * 0.6, y + (rnd(i, 8) - 0.5) * 9, s, y); g.stroke(); }
  g.globalAlpha = 0.65; g.fillStyle = dark; for (let k = 0; k < 8; k++) g.fillRect(0, k * s / 8, s, 2.2);
});
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
function add(parent, geo, material, p = [0, 0, 0], r = [0, 0, 0], cast = true) {
  const m = new THREE.Mesh(geo, material); m.position.set(...p); m.rotation.set(...r); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
function instanced(parent, geo, material, list, cast = true) {
  const m = new THREE.InstancedMesh(geo, material, list.length); const M = new THREE.Matrix4(); const q = new THREE.Quaternion();
  list.forEach((it, i) => { q.setFromAxisAngle(V(0, 1, 0), it.yaw || 0); M.compose(it.p, q, V(it.s * (it.w || 1), it.s, it.s * (it.w || 1))); m.setMatrixAt(i, M); });
  m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
}

// ------------------------------------------------------------ trees (unit height 1)
function spruceGeo(seed) {
  const green = [], white = [];
  const tiers = 11;
  for (let i = 0; i < tiers; i++) {
    const f = i / tiers; const y = 0.14 + f * 0.82; const r = 0.28 * (1 - f * 0.9) * (0.88 + rnd(i, seed) * 0.26);
    for (const [list, lift, shrink] of [[green, 0, 1], [white, 0.024, 0.86]]) {
      const g = new THREE.ConeGeometry(r * shrink, 0.15 * (1 - f * 0.45) * (shrink < 1 ? 0.7 : 1), 34, 3, true);
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)); const edge = clamp(-p.getY(k) * 14 + 0.5); const j = 1 + edge * (0.13 * sin(a * 11 + i * 2 + seed) + 0.1 * sin(a * 23 + i) + 0.07 * sin(a * 37 + seed)); p.setXYZ(k, p.getX(k) * j, p.getY(k) - edge * 0.012 * sin(a * 6 + i), p.getZ(k) * j); }
      g.translate((rnd(i, seed + 3) - 0.5) * 0.012, y + lift, 0); g.computeVertexNormals(); list.push(g);
    }
  }
  const trunk = new THREE.CylinderGeometry(0.018, 0.034, 0.3, 8); trunk.translate(0, 0.14, 0);
  return { green: mergeGeometries(green), white: mergeGeometries(white), trunk };
}
function birchGeo(seed) {
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.006, 0.02, 1, 9, 10);
  const p = trunk.attributes.position;
  for (let k = 0; k < p.count; k++) { const y = p.getY(k) + 0.5; p.setX(k, p.getX(k) + sin(y * 5 + seed) * 0.012 * y); p.setZ(k, p.getZ(k) + cos(y * 4 + seed * 2) * 0.01 * y); }
  trunk.translate(0, 0.5, 0); trunk.computeVertexNormals(); parts.push(trunk);
  const twigs = [];
  for (let i = 0; i < 34; i++) {
    const y = 0.42 + rnd(i, seed) * 0.54; const a = rnd(i, seed + 1) * PI * 2; const len = (1 - y) * 0.26 + 0.05;
    const dir = V(cos(a), 0.65 + rnd(i, seed + 2) * 0.6, sin(a)).normalize();
    const g = new THREE.CylinderGeometry(0.0008, 0.0042, len, 4); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)); g.translate(sin(y * 5 + seed) * 0.012 * y, y, cos(y * 4 + seed * 2) * 0.01 * y); twigs.push(g);
    for (let j = 0; j < 3; j++) { const t = 0.35 + j * 0.22; const d2 = V(cos(a + j * 2.1), 0.3 + rnd(i, j), sin(a + j * 2.1)).normalize(); const h = new THREE.CylinderGeometry(0.0004, 0.0017, len * 0.55, 3); h.translate(0, len * 0.275, 0); h.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d2)); h.translate(sin(y * 5 + seed) * 0.012 * y + dir.x * len * t, y + dir.y * len * t, cos(y * 4 + seed * 2) * 0.01 * y + dir.z * len * t); twigs.push(h); }
  }
  return { trunk: parts[0], twigs: mergeGeometries(twigs) };
}

// ------------------------------------------------------------ buildings
function house(parent, M, { x, z, w, d, eaves, ridge, walls, door, chimney }) {
  const g = new THREE.Group(); g.position.set(x, groundY(x, z) - 0.05, z); parent.add(g);
  const wall = mat('#ffffff', { map: woodTex(walls, '#10141a', 31), roughness: 0.9 });
  wall.map.repeat.set(2, 1.4);
  add(g, new THREE.BoxGeometry(w, eaves, d), wall, [0, eaves / 2, 0]);
  const rise = ridge - eaves; const slope = hypot(d / 2 + 0.35, rise); const ang = Math.atan2(rise, d / 2);
  for (const s of [-1, 1]) {
    add(g, new THREE.BoxGeometry(w + 0.6, 0.12, slope), M.slate, [0, eaves + rise / 2, s * d / 4 + s * 0.08], [s * ang, 0, 0]);
    add(g, new THREE.BoxGeometry(w + 0.7, 0.22, slope * 0.99), M.snowSoft, [0, eaves + rise / 2 + 0.17, s * d / 4 + s * 0.1], [s * ang, 0, 0]);
  }
  const gable = new THREE.Shape(); gable.moveTo(-d / 2, 0); gable.lineTo(d / 2, 0); gable.lineTo(0, rise); gable.closePath();
  for (const s of [-1, 1]) add(g, new THREE.ShapeGeometry(gable), wall, [s * w / 2, eaves, 0], [0, s * PI / 2, 0]);
  add(g, new THREE.BoxGeometry(1.0, 2.0, 0.12), M.trim, [0, 1.0, d / 2 + 0.02]);
  add(g, new THREE.BoxGeometry(0.82, 1.86, 0.14), mat(door, { roughness: 0.6 }), [0, 0.95, d / 2 + 0.03]);
  const windows = [];
  for (const wx of [-w * 0.32, w * 0.32]) {
    add(g, new THREE.BoxGeometry(1.15, 1.05, 0.1), M.trim, [wx, 1.55, d / 2 + 0.02]);
    windows.push(add(g, new THREE.BoxGeometry(0.95, 0.85, 0.1), M.window, [wx, 1.55, d / 2 + 0.045], [0, 0, 0], false));
    add(g, new THREE.BoxGeometry(0.05, 0.86, 0.12), M.trim, [wx, 1.55, d / 2 + 0.055]); add(g, new THREE.BoxGeometry(0.96, 0.05, 0.12), M.trim, [wx, 1.55, d / 2 + 0.055]);
    add(g, new THREE.BoxGeometry(1.3, 0.12, 0.24), M.snowSoft, [wx, 0.99, d / 2 + 0.1]);
  }
  if (chimney) add(g, new THREE.BoxGeometry(0.55, 1.5, 0.55), mat('#6b5750'), [w * 0.22, ridge - 0.1, 0]);
  return { group: g, windows, smokeAt: V(x + w * 0.22, groundY(x, z) + ridge + 0.65, z) };
}
function railFence(parent, M, from, to, h = 1.05, gate = null) {
  const a = V(from[0], 0, from[1]), b = V(to[0], 0, to[1]); const len = a.distanceTo(b); const n = max(2, Math.round(len / 2.2));
  const posts = [], rails = [];
  for (let i = 0; i <= n; i++) {
    const p = a.clone().lerp(b, i / n); const gy = groundY(p.x, p.z); const inGate = gate && gate(p);
    if (inGate) continue;
    const g = new THREE.CylinderGeometry(0.06, 0.075, h + 0.25, 7); g.translate(p.x, gy + h / 2 - 0.1, p.z); posts.push(g);
    const cap = new THREE.SphereGeometry(0.085, 8, 6); cap.scale(1, 0.6, 1); cap.translate(p.x, gy + h + 0.03, p.z); rails.push(cap);
    if (i === n) continue;
    const q = a.clone().lerp(b, (i + 1) / n); if (gate && gate(q)) continue;
    const gq = groundY(q.x, q.z);
    for (const k of [0.45, 0.85]) {
      const s = V(p.x, gy + h * k, p.z), e = V(q.x, gq + h * k, q.z); const l = s.distanceTo(e);
      const r = new THREE.CylinderGeometry(0.038, 0.045, l, 6); r.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().sub(s).normalize())); r.translate((s.x + e.x) / 2, (s.y + e.y) / 2, (s.z + e.z) / 2); posts.push(r);
      if (k > 0.6) { const sn = new THREE.CylinderGeometry(0.03, 0.03, l * 0.92, 5); sn.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().sub(s).normalize())); sn.translate((s.x + e.x) / 2, (s.y + e.y) / 2 + 0.045, (s.z + e.z) / 2); rails.push(sn); }
    }
  }
  add(parent, mergeGeometries(posts), M.fence); add(parent, mergeGeometries(rails), M.snowSoft);
}

export function buildValley() {
  const group = new THREE.Group();
  const snowBump = bumpTex(5, 256, 900, 2, 14, 1);
  const M = {
    snow: mat('#E9EEF4', { roughness: 0.82, bumpMap: snowBump, bumpScale: 1.2, vertexColors: true }),
    snowSoft: mat('#EEF2F7', { roughness: 0.9, bumpMap: bumpTex(11, 128, 250, 2, 10, 2), bumpScale: 0.8 }),
    slate: mat('#3f5a8c', { roughness: 0.7 }), trim: mat('#e8e6e0', { roughness: 0.6 }), fence: mat('#ffffff', { map: woodTex('#8a7a6a', '#2a2018', 3), roughness: 0.95 }),
    window: new THREE.MeshStandardMaterial({ color: '#33363c', emissive: '#FFE2C0', emissiveIntensity: 0.35, roughness: 0.15 }),
    needles: mat('#217048', { roughness: 0.95, side: THREE.DoubleSide }), needlesSnow: mat('#e6edf4', { roughness: 0.9, side: THREE.DoubleSide }),
    bark: mat('#4a3b30', { roughness: 1 }),
    birch: mat('#ffffff', { roughness: 0.8, map: canvasTex(256, (g, s) => { g.fillStyle = '#e4e1da'; g.fillRect(0, 0, s, s); for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(48,42,38,${0.35 + rnd(i, 61) * 0.55})`; g.fillRect(rnd(i, 62) * s, rnd(i, 63) * s, 6 + rnd(i, 64) * 38, 1 + rnd(i, 65) * 3.5); } }) }),
    twig: mat('#6a5a55', { roughness: 1 }),
    hay: mat('#dcae48', { roughness: 1, bumpMap: bumpTex(21, 128, 500, 1, 4, 6), bumpScale: 3 }),
  };

  // ground: a fine strip along the road, a coarse sheet around it
  const sheet = (x0, x1, z0, z1, nx, nz, drop) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position; const col = []; const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i); p.setY(i, groundY(x, z) - (drop ? drop(x, z) : 0)); uv.setXY(i, x / 3.2, z / 3.2);
      const d = abs(z - roadZ(x)); const rut = exp(-((d - 0.58) ** 2) / 0.012); const packed = 1 - ease((d - 1.4) / 0.6);
      const k = 1 - packed * 0.045 - rut * packed * 0.1 - 0.025 * (noise2(x * 2.3, z * 2.3) > 0.4 ? 1 : 0);
      col.push(k * 0.985, k * 0.992, k);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    add(group, g, M.snow, [0, 0, 0], [0, 0, 0], false);
  };
  sheet(-135, 165, -14, 14, 1200, 140);
  sheet(-220, 300, -230, 230, 260, 230, (x, z) => (x > -135 && x < 165 && abs(z) < 13.4 ? 0.35 : 0));

  // creek: dark clear ice, then the timber bridge
  const ice = new THREE.MeshPhysicalMaterial({ color: '#1d2b3a', roughness: 0.06, metalness: 0, clearcoat: 1 });
  add(group, new THREE.PlaneGeometry(3.4, 120), ice, [CREEK, -0.47, 0], [-PI / 2, 0, 0], false);
  const plank = mat('#ffffff', { map: woodTex('#76604c', '#1d140d', 41), roughness: 0.9 });
  for (let i = 0; i < 22; i++) add(group, new THREE.BoxGeometry(0.235, 0.1, 3.6), plank, [61.4 + i * 0.245, 0.045, 0], [0, (rnd(i, 9) - 0.5) * 0.02, 0]);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 5; k++) add(group, new THREE.BoxGeometry(0.13, 1.05, 0.13), plank, [61.5 + k * 1.25, 0.55, s * 1.72]);
    add(group, new THREE.BoxGeometry(5.2, 0.1, 0.12), plank, [64, 1.05, s * 1.72]); add(group, new THREE.BoxGeometry(5.2, 0.07, 0.14), M.snowSoft, [64, 1.13, s * 1.72]);
    add(group, new THREE.BoxGeometry(5.2, 0.3, 0.2), plank, [64, -0.12, s * 1.6]);
  }

  const farm = house(group, M, { x: -118, z: -16, w: 10, d: 7, eaves: 3.4, ridge: 6.6, walls: '#4f8fc4', door: '#c22431', chimney: true });
  const stable = house(group, M, { x: -99, z: -21, w: 8, d: 6, eaves: 3.0, ridge: 5.2, walls: '#a8402f', door: '#2f6b45', chimney: false });
  const cottage = house(group, M, { x: 51, z: -15, w: 6.5, d: 5, eaves: 2.6, ridge: 4.6, walls: '#c9823a', door: '#c22431', chimney: true });
  railFence(group, M, [-125, -6], [-92, -6], 1.1, (p) => p.x > -107.8 && p.x < -104.2);
  railFence(group, M, [44, -6.5], [60.4, -6.5], 1.0, (p) => p.x > 52.6 && p.x < 54.4);
  railFence(group, M, [-40, -18], [58, -18], 1.0);
  railFence(group, M, [72, -40], [72, 40], 0.95, (p) => p.z > -3.6 && p.z < 6.2);

  // woodpile, child's sled, rowan with red berries
  const log = new THREE.CylinderGeometry(0.11, 0.11, 0.8, 9);
  for (let i = 0; i < 34; i++) { const row = floor(i / 9); add(group, log, M.bark, [-96.3 + (i % 9) * 0.24 + (row % 2) * 0.12, 0.28 + row * 0.2, -18.2], [PI / 2, 0, 0]); }
  const rowan = new THREE.Group(); rowan.position.set(-84, groundY(-84, 9) - 0.1, 9); group.add(rowan);
  const br = birchGeo(8); add(rowan, br.trunk, M.bark).scale.setScalar(6); add(rowan, br.twigs, M.twig).scale.setScalar(6);
  const berry = new THREE.SphereGeometry(0.035, 8, 6); const berries = [];
  for (let c = 0; c < 46; c++) { const cx = (rnd(c, 1) - 0.5) * 2.4, cy = 3.2 + rnd(c, 2) * 2.4, cz = (rnd(c, 3) - 0.5) * 2.4; for (let k = 0; k < 7; k++) berries.push({ p: V(-84 + cx + (rnd(c, k) - 0.5) * 0.14, cy + (rnd(k, c) - 0.5) * 0.1, 9 + cz + (rnd(c + 5, k) - 0.5) * 0.14), s: 1 }); }
  instanced(group, berry, mat('#a51f2a', { roughness: 0.35 }), berries);

  // haystacks on their poles, snow caps
  for (const [x, z] of [[8.8, -2.6], [19.3, 2.6], [31.5, -2.6], [41, 2.6]]) {
    const gy = groundY(x, z) - 0.12; const pts = [[1.35, 0], [1.52, 0.55], [1.38, 1.35], [0.95, 2.05], [0.4, 2.5], [0.02, 2.65]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 40); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + (rnd(i, 71) - 0.5) * 0.09; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    g.computeVertexNormals(); add(group, g, M.hay, [x, gy, z]);
    add(group, new THREE.LatheGeometry([[1.02, 2.0], [0.82, 2.28], [0.42, 2.56], [0.02, 2.73]].map(([r, y]) => new THREE.Vector2(r, y)), 40), M.snowSoft, [x, gy, z]);
    add(group, new THREE.CylinderGeometry(0.05, 0.06, 0.95, 7), M.bark, [x, gy + 3.0, z]);
  }

  // forests
  const spruces = [0, 1, 2].map((k) => spruceGeo(k * 13 + 2));
  const spots = [[], [], []];
  const put = (x, z, h) => spots[floor(rnd(x, z) * 3)].push({ p: V(x, groundY(x, z) - 0.15, z), s: h, yaw: rnd(z, x) * 6, w: 0.85 + rnd(x + 3, z) * 0.35 });
  for (let i = 0; i < 340; i++) { const x = -170 + rnd(i, 101) * 400; const z = -30 - rnd(i, 102) ** 1.4 * 90; if ((abs(x + 108) < 18 && z > -30) || (abs(x - 51) < 8 && z > -26)) continue; put(x, z, 4 + rnd(i, 103) * 6); }
  for (let i = 0; i < 90; i++) { const x = -170 + rnd(i, 111) * 400; const z = 34 + rnd(i, 112) * 80; put(x, z, 3.5 + rnd(i, 113) * 5); }
  for (let i = 0; i < 14; i++) { const x = 84 + rnd(i, 121) * 70; const side = i % 2 && x < 108 ? 1 : -1; put(x, side * (8.5 + rnd(i, 122) * 14), 2.5 + rnd(i, 123) * 3.5); }
  for (let i = 0; i < 16; i++) put(-70 + rnd(i, 131) * 32, (i % 2 ? 1 : -1) * (7 + rnd(i, 132) * 14), 1.6 + rnd(i, 133) * 3);
  put(77, 5.5, 3);
  spots.forEach((list, k) => { instanced(group, spruces[k].green, M.needles, list); instanced(group, spruces[k].white, M.needlesSnow, list, false); instanced(group, spruces[k].trunk, M.bark, list, false); });
  const birches = [0, 1, 2, 3].map((k) => birchGeo(k * 7 + 1)); const bs = [[], [], [], []];
  for (let i = 0; i < 74; i++) { const x = -69 + (i % 37) * 0.82 + (rnd(i, 141) - 0.5) * 1.4; const side = i < 37 ? -1 : 1; const z = roadZ(x) + side * (3.4 + rnd(i, 142) ** 2 * (side > 0 ? 7 : 20)); bs[i % 4].push({ p: V(x, groundY(x, z) - 0.15, z), s: 8 + rnd(i, 143) * 6, yaw: rnd(i, 144) * 6 }); }
  bs.forEach((list, k) => { instanced(group, birches[k].trunk, M.birch, list); instanced(group, birches[k].twigs, M.twig, list, false); });

  // the goal: one great spruce on the brow
  const hero = spruceGeo(40); const hg = new THREE.Group(); hg.position.set(142, groundY(142, -10) - 0.4, -10); hg.scale.setScalar(16); group.add(hg);
  add(hg, hero.green, M.needles); add(hg, hero.white, M.needlesSnow, [0, 0, 0], [0, 0, 0], false); add(hg, hero.trunk, M.bark);
  add(hg, spruceGeo(52).white, M.needlesSnow, [0, -0.012, 0], [0, 1.4, 0], false);

  // ---------------------------------------------------- Christmas dressing along the road
  const gloss = (c, o = {}) => mat(c, { roughness: 0.32, ...o });
  const red = gloss('#d4202f'), white = gloss('#f6f3ee'), gold = gloss('#efc24a', { metalness: 0.85, roughness: 0.25 }), holly = mat('#1f7a3e', { roughness: 0.8 }), coal = mat('#20242c');
  const lamp = (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });
  const bulbs = ['#ff5a5a', '#ffd257', '#5ee08a', '#6fb8ff'].map((c) => lamp(c, 1.5));
  const ball = new THREE.SphereGeometry(1, 14, 10);
  const batch = (material, list, cast = false) => instanced(group, ball, material, list, cast);
  const lights4 = [[], [], [], []], baubles = [[], [], []], bowL = [], bowR = [], knots = [], leaves = [];
  const bow = (x, y, z, k = 1) => { bowL.push({ p: V(x - 0.09 * k, y, z), s: 0.1 * k, w: 0.9 }); bowR.push({ p: V(x + 0.09 * k, y, z), s: 0.1 * k, w: 0.9 }); knots.push({ p: V(x, y, z + 0.04), s: 0.05 * k }); };
  const swag = (ax, ay, az, bx, by, bz) => { for (let i = 0; i <= 14; i++) { const u = i / 14; leaves.push({ p: V(ax + (bx - ax) * u, ay + (by - ay) * u - sin(PI * u) * 0.22, az + (bz - az) * u), s: 0.085 + rnd(i, ax) * 0.025 }); if (i % 4 === 2) lights4[(i >> 2) % 4].push({ p: V(ax + (bx - ax) * u, ay + (by - ay) * u - sin(PI * u) * 0.22 + 0.04, az + (bz - az) * u + 0.09), s: 0.03 }); } };
  // candy-cane poles on both sides of the road
  const stripe = canvasTex(64, (g, s) => { g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, s, s); g.fillStyle = '#d4202f'; for (let k = -s; k < s * 2; k += 32) { g.beginPath(); g.moveTo(0, k); g.lineTo(s, k + 32); g.lineTo(s, k + 48); g.lineTo(0, k + 16); g.fill(); } });
  stripe.repeat.set(1, 3);
  const caneCurve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.6, 0), V(0, 1.05, 0), V(0.07, 1.24, 0), V(0.22, 1.28, 0), V(0.32, 1.16, 0)]);
  const caneGeo = new THREE.TubeGeometry(caneCurve, 40, 0.05, 10); const canes = [];
  for (let x = -112; x <= 136; x += 8) { if (x > 50 && x < 80) continue; for (const s of [-1, 1]) { const z = roadZ(x) + s * 3.4; canes.push({ p: V(x + s, groundY(x + s, z) - 0.05, z), s: 1, yaw: s > 0 ? 0 : PI }); } }
  instanced(group, caneGeo, mat('#ffffff', { map: stripe, roughness: 0.35 }), canes);
  for (let x = -108; x <= 56; x += 16) { const z = roadZ(x) - 4.1; const gy = groundY(x, z); add(group, new THREE.CylinderGeometry(0.045, 0.06, 2.3, 8), coal, [x, gy + 1.1, z]); add(group, new THREE.BoxGeometry(0.22, 0.3, 0.22), lamp('#ffe0a8', 1.4), [x, gy + 2.37, z], [0, 0, 0], false); add(group, new THREE.ConeGeometry(0.21, 0.16, 4), coal, [x, gy + 2.6, z], [0, PI / 4, 0]); bow(x, gy + 1.95, z + 0.07); }
  // decorated spruces
  const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, r = i % 2 ? 0.42 : 1; if (i) starShape.lineTo(cos(a) * r, sin(a) * r); else starShape.moveTo(cos(a) * r, sin(a) * r); }
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
  [[-90, -7, 4.2], [-72, 6.6, 3.2], [-20, -6.5, 4.8], [0, 6.4, 3.4], [25, -7, 4.4], [47, 6, 3.6], [60, -8.5, 5], [-112, 5.5, 3.8], [86, -6.5, 3.6]].forEach(([x, z, h], k) => {
    const g = new THREE.Group(); g.position.set(x, groundY(x, z) - 0.1, z); g.scale.setScalar(h); group.add(g);
    const tree = spruceGeo(60 + k * 7); add(g, tree.green, M.needles); add(g, tree.white, M.needlesSnow, [0, 0, 0], [0, 0, 0], false); add(g, tree.trunk, M.bark);
    for (let i = 0; i < 46; i++) { const f = i / 46; const y = (0.16 + f * 0.74) * h; const r = 0.27 * (1 - f * 0.88) * h; const a = i * 2.39 + k; const p = V(x + cos(a) * r, groundY(x, z) - 0.1 + y, z + sin(a) * r); if (i % 2) baubles[i % 3].push({ p, s: 0.07 + 0.012 * h }); else lights4[(i >> 1) % 4].push({ p, s: 0.045 }); }
    const star = new THREE.Mesh(starGeo, lamp('#ffd45a', 1.3)); star.position.set(x, groundY(x, z) - 0.1 + h * 1.0, z); star.scale.setScalar(h * 0.065); group.add(star);
  });
  // snowmen
  for (const [x, z, k, hat] of [[-108, -4.6, 1.0, 0], [56.4, -7.4, 1.18, 1]]) {
    const gy = groundY(x, z); const g = new THREE.Group(); g.position.set(x, gy, z); g.scale.setScalar(k); group.add(g);
    for (const [y, r] of [[0.36, 0.42], [0.92, 0.3], [1.34, 0.21]]) add(g, new THREE.SphereGeometry(r, 28, 20), M.snowSoft, [0, y, 0]);
    for (const dx of [-0.075, 0.075]) add(g, new THREE.SphereGeometry(0.028, 10, 8), coal, [dx, 1.40, 0.19]);
    add(g, new THREE.ConeGeometry(0.038, 0.19, 10), gloss('#f08a24'), [0, 1.34, 0.28], [PI / 2, 0, 0]);
    for (let i = 0; i < 5; i++) add(g, new THREE.SphereGeometry(0.018, 8, 6), coal, [-0.08 + i * 0.04, 1.255 - sin(PI * i / 4) * 0.022, 0.2]);
    for (let i = 0; i < 3; i++) add(g, new THREE.SphereGeometry(0.032, 10, 8), coal, [0, 0.78 + i * 0.15, 0.29 - i * 0.012]);
    add(g, new THREE.TorusGeometry(0.19, 0.055, 12, 28), red, [0, 1.16, 0], [PI / 2, 0, 0]); add(g, new THREE.BoxGeometry(0.11, 0.34, 0.05), red, [0.11, 0.99, 0.28]);
    add(g, new THREE.CylinderGeometry(hat ? 0.14 : 0.17, hat ? 0.14 : 0.2, hat ? 0.28 : 0.13, 20), hat ? coal : red, [0, hat ? 1.65 : 1.54, 0]); add(g, new THREE.CylinderGeometry(0.23, 0.23, 0.03, 20), hat ? coal : white, [0, 1.52, 0]);
    for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.016, 0.022, 0.55, 6), M.bark, [s * 0.45, 1.05, 0], [0, 0, -s * 1.1]);
  }
  // houses: coloured bulbs along the eaves and a wreath on each door
  for (const [x, z, w, d, eaves] of [[-118, -16, 10, 7, 3.4], [-99, -21, 8, 6, 3.0], [51, -15, 6.5, 5, 2.6]]) {
    const gy = groundY(x, z) - 0.05;
    for (let i = 0; i <= w * 3; i++) lights4[i % 4].push({ p: V(x - w / 2 + i / 3, gy + eaves - 0.05 - (i % 2) * 0.06, z + d / 2 + 0.38), s: 0.07 });
    add(group, new THREE.TorusGeometry(0.28, 0.085, 10, 26), holly, [x, gy + 1.5, z + d / 2 + 0.14]); bow(x, gy + 1.24, z + d / 2 + 0.24, 1.1);
  }
  // garlands on the fences, the bridge and the haystacks
  for (const [x0, x1, z, h] of [[-124, -108, -6, 1.0], [-104, -92, -6, 1.0], [44, 52.6, -6.5, 0.9], [54.4, 60.4, -6.5, 0.9]]) { const n = max(1, Math.round((x1 - x0) / 2.2)); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; swag(a, groundY(a, z) + h, z + 0.07, b, groundY(b, z) + h, z + 0.07); bow(a, groundY(a, z) + h, z + 0.16); } }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const a = 61.5 + k * 1.25; swag(a, 1.06, s * 1.8, a + 1.25, 1.06, s * 1.8); bow(a, 1.06, s * 1.88, 0.8); }
  for (const [x, z] of [[8.8, -2.6], [19.3, 2.6], [31.5, -2.6], [41, 2.6]]) bow(x, groundY(x, z) + 1.7, z + (z < 0 ? 1.4 : -1.4), 1.7);
  for (let i = 0; i < 26; i++) { const x = -68 + i * 1.15; const s = i % 2 ? 1 : -1; const st = new THREE.Mesh(starGeo, i % 3 ? lamp('#ffd45a', 1.0) : red); st.position.set(x, 2.35 + rnd(i, 7) * 0.5, roadZ(x) + s * 3.7); st.scale.setScalar(0.13); st.rotation.y = PI / 2; group.add(st); }
  // the goal spruce on the brow wears 150 bulbs and a gold star; they come on from the bottom up
  const goal = []; const gx = 142, gz = -10, gy0 = groundY(gx, gz) - 0.4;
  for (let i = 0; i < 150; i++) { const f = i / 150; const r = 0.285 * (1 - f * 0.9) * 16; const a = i * 2.39; const m = new THREE.Mesh(ball, bulbs[i % 4]); m.position.set(gx + cos(a) * r, gy0 + (0.14 + f * 0.8) * 16, gz + sin(a) * r); m.scale.setScalar(0.17); m.userData.on = 133.0 + f * 1.4; group.add(m); goal.push(m); }
  const topStar = new THREE.Mesh(starGeo, lamp('#ffd45a', 1.8)); topStar.position.set(gx, gy0 + 16.4, gz); topStar.scale.setScalar(0.9); topStar.rotation.y = -PI / 2; topStar.userData.on = 134.5; group.add(topStar); goal.push(topStar);
  const dressing = (t) => { for (const m of goal) m.visible = t >= m.userData.on; };
  bulbs.forEach((m, i) => batch(m, lights4[i]));
  batch(red, baubles[0], true); batch(gold, baubles[1], true); batch(gloss('#2f66d8'), baubles[2], true);
  batch(red, bowL, true); batch(red, bowR, true); batch(gold, knots); batch(holly, leaves, true);

  // ---------------------------------------------------- sky, mountains, moon, stars (outside the fog)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cloud: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 top, low; uniform float cloud; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){ float y = max(d.y, 0.0); vec3 c = mix(low, top, pow(y, 0.55));
        vec2 q = d.xz / (0.18 + y) * 1.6; float k = n(q) * 0.55 + n(q * 2.7) * 0.3 + n(q * 7.1) * 0.15;
        c = mix(c, mix(low, vec3(1.0), 0.35), smoothstep(0.52, 0.8, k) * (0.25 + cloud * 0.6) * smoothstep(0.0, 0.12, y));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  sky.frustumCulled = false; group.add(sky);
  const far = [];
  const ridge = (z, base, amp, seed, tone) => {
    const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, vertexColors: true });
    const nx = 220; const g = new THREE.PlaneGeometry(2600, 1, nx, 6); const p = g.attributes.position; const col = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i); const f = p.getY(i) + 0.5;
      const h = base + amp * (0.5 + 0.5 * sin(x * 0.0071 + seed) * cos(x * 0.0173 + seed * 2.3) + 0.22 * sin(x * 0.051 + seed) + 0.1 * rnd(i % (nx + 1), seed));
      p.setXYZ(i, x, f * (h + 60) - 64, 0);
      const snow = clamp((f * (h + 60) - 60 - h * 0.45) / (h * 0.5)) * (0.6 + 0.4 * sin(x * 0.09 + f * 20));
      col.push(...[0, 1, 2].map((k) => tone[k] + (0.97 - tone[k]) * max(0, snow)));
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(g, m); mesh.position.set(0, 0, z); group.add(mesh); far.push(m);
    return mesh;
  };
  ridge(-340, 30, 55, 2, [0.36, 0.45, 0.55]); ridge(-820, 90, 150, 5, [0.52, 0.62, 0.76]);
  ridge(420, 8, 26, 9, [0.45, 0.55, 0.66]).rotation.y = PI;
  const eastRidge = ridge(0, 14, 40, 12, [0.42, 0.51, 0.64]); eastRidge.rotation.y = -PI / 2; eastRidge.position.set(700, -22, 0);

  const moonTex = canvasTex(256, (g, s) => { g.fillStyle = '#f4f6fa'; g.beginPath(); g.arc(s / 2, s / 2, s / 2, 0, 7); g.fill(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 46; i++) { const x = s * (0.15 + rnd(i, 201) * 0.7), y = s * (0.15 + rnd(i, 202) * 0.7), r = s * (0.02 + rnd(i, 203) ** 2 * 0.15); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(150,162,185,0.5)'); gr.addColorStop(1, 'rgba(150,162,185,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const moon = new THREE.Group(); group.add(moon);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, toneMapped: false })); moon.add(disc);
  const haloTex = canvasTex(128, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, s * 0.1, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(226,236,255,0.55)'); gr.addColorStop(0.4, 'rgba(205,222,255,0.2)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, fog: false })); halo.position.z = -0.01; moon.add(halo);
  const starPos = []; for (let i = 0; i < 1400; i++) { const a = rnd(i, 301) * PI * 2, e = 0.05 + rnd(i, 302) ** 1.2 * 1.45; starPos.push(cos(a) * cos(e) * 1300, sin(e) * 1300, sin(a) * cos(e) * 1300); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); stars.frustumCulled = false; group.add(stars);
  // lit windows far down the valley, seen from the sky
  const lights = new THREE.Group(); group.add(lights);
  for (let i = 0; i < 40; i++) { const x = -80 + rnd(i, 401) * 160, z = (i % 2 ? 1 : -1) * (60 + rnd(i, 402) * 140); const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), M.window); m.position.set(x, groundY(x, z) + 1.2, z); lights.add(m); const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.5, 4), M.snowSoft); roof.position.set(x, groundY(x, z) + 2.4, z); roof.rotation.y = PI / 4; lights.add(roof); }

  // chimney smoke and falling snow
  const dot = canvasTex(64, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const smokes = [farm.smokeAt, cottage.smokeAt].map((at) => Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#dfe3ea', transparent: true, depthWrite: false })); s.userData.at = at; group.add(s); return s; }));
  const N = 4200; const flakeGeo = new THREE.BufferGeometry(); flakeGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  const flakes = new THREE.Points(flakeGeo, new THREE.PointsMaterial({ map: dot, color: '#ffffff', size: 0.045, transparent: true, opacity: 0.85, depthWrite: false })); flakes.frustumCulled = false; group.add(flakes);

  const col = (keys, t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, c0] = keys[i], [b, c1] = keys[i + 1]; return new THREE.Color(c0).lerp(new THREE.Color(c1), ease((t - a) / (b - a))); };
  const TOP = [[0, '#6DB4F0'], [64, '#6DB4F0'], [70, '#B9C6D6'], [93, '#B9C6D6'], [97, '#7FAFE0'], [106, '#7FAFE0'], [112, '#7A8FCB'], [116, '#7A8FCB'], [121, '#2B3F8C'], [131, '#22357A'], [148, '#1B2A5C']];
  const LOW = [[0, '#E8F0F8'], [64, '#E8F0F8'], [70, '#EEF1F4'], [93, '#EEF1F4'], [97, '#F0F2FA'], [106, '#F0F2FA'], [112, '#EEDCE6'], [116, '#EEDCE6'], [121, '#8E97C9'], [131, '#7a84b8'], [148, '#5d679c']];
  const TINT = [[0, '#ffffff'], [105, '#ffffff'], [121, '#97a3cc'], [148, '#7f8cbb']];

  function update(t, camera) {
    const eye = camera.position;
    sky.position.copy(eye); stars.position.copy(eye);
    sky.material.uniforms.top.value.copy(col(TOP, t)); sky.material.uniforms.low.value.copy(col(LOW, t));
    sky.material.uniforms.cloud.value = ease((t - 64) / 6) * (1 - ease((t - 93) / 4));
    const tint = col(TINT, t); far.forEach((m) => m.color.copy(tint));
    stars.material.opacity = 0.9 * ease((t - 117) / 8);
    M.window.emissiveIntensity = 0.8 + 1.4 * ease((t - 112) / 9);
    dressing(t);
    // moon: due east, a little north; its centre clears the brow line on "Now the ground is white"
    const el = (t < 105 ? 6 : t < 109 ? 6 + (t - 105) * 1.2 : t < 138 ? 10.8 + (t - 109) * 0.11 : 14) * PI / 180;
    const az = 0.195; const dist = 900;
    moon.visible = t > 104.5;
    moon.position.set(eye.x + cos(el) * cos(az) * dist, eye.y + sin(el) * dist, eye.z - cos(el) * sin(az) * dist);
    moon.scale.setScalar(dist * Math.tan(2.3 * PI / 180)); moon.lookAt(eye);
    lights.visible = t > 100;
    smokes.forEach((list, j) => list.forEach((s, i) => { const u = ((t * 0.16 + i / list.length + j * 0.37) % 1); s.position.copy(s.userData.at).add(V(u * 1.6 + sin(u * 7 + i) * 0.15, u * 3.1, -u * 0.5)); s.scale.setScalar(0.35 + u * 1.2); s.material.opacity = 0.5 * sin(PI * u); }));
    // snow around the lens, never closer than 2.6 m to it
    const p = flakeGeo.attributes.position; const R = 18;
    const amount = t < 64 ? 0.25 : t < 94 ? 0.9 : t < 107 ? 0.4 : 0.55;
    const fwd = camera.getWorldDirection(V());
    const centre = eye.clone().addScaledVector(fwd, 11);
    for (let i = 0; i < N; i++) {
      const wrap = (v, c) => c + ((((v - c) % (2 * R)) + 3 * R) % (2 * R)) - R;
      const x = wrap(rnd(i, 501) * 2 * R + t * 0.35 + sin(t * 0.7 + i) * 0.25, centre.x);
      const y = wrap(rnd(i, 502) * 2 * R - t * (0.45 + rnd(i, 503) * 0.35), centre.y);
      const z = wrap(rnd(i, 504) * 2 * R + sin(t * 0.5 + i * 1.7) * 0.2, centre.z);
      const near = hypot(x - eye.x, y - eye.y, z - eye.z) < 2.6;
      if (near || i > N * amount) p.setXYZ(i, 0, -500, 0); else p.setXYZ(i, x, y, z);
    }
    p.needsUpdate = true;
  }
  return { group, update, materials: M, tint: (t) => ({ top: col(TOP, t), low: col(LOW, t) }) };
}
