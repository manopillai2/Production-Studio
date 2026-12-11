// Episode 52 "Jolly Old Saint Nicholas": the Christmas Eve room, copied from Toy5Set.js (which stays untouched). Repainted powder blue / mint / pale ash, new armchair, stool, cuckoo clock, graded stockings, nest, pet basket, bootprints, sky states. See projects/ep52-jolly-old-saint-nicholas/set-notes.md.
// Axes: x east, y up, z south. Room x -2.45..4.34, z -3.06..3.2. Plan: projects/ep52-jolly-old-saint-nicholas/PLAN.md.
import * as THREE from 'three';
import { limb } from './Toy5Deer.js';

const { PI, sin, cos, min, max, abs, floor, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TOP = 4.3;

// ------------------------------------------------------------------ pure functions of song time (no scene needed)
const sstep = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** dawn dissolve window (song seconds): night until 151.5, morning from 152.2 */
export const DAWN = [151.5, 152.2];
/** 0 = night, 1 = morning */
export const dawn = (t) => sstep(DAWN[0], DAWN[1], t);
/** sky state weights, always dusk + night + morning = 1: dusk lavender at 0 s, night from about 6 s, morning from 152.2 s */
export function skyState(t) { const morning = dawn(t); const n = sstep(1.0, 6.0, t); return { night: n * (1 - morning), dusk: (1 - n) * (1 - morning), morning }; }
/** what the clock face shows: 11:55 until 33 s, creeping to 12:00 at 101.1 s (the cuckoo), a little past twelve after, 7:10 in the morning */
export function clockTime(t) {
  if (t >= 151.85) return { h: 7, m: 10 };
  if (t < 33) return { h: 11, m: 55 };
  if (t < 101.1) return { h: 11, m: 55 + 5 * (t - 33) / (101.1 - 33) };
  return { h: 12, m: min(1.5, (t - 101.1) * 0.03) };
}
/** cuckoo bird: out 100.9-101.15, nods at 101.5 / 101.9 / 102.3 (0.3 s each), back in by 102.75 */
export function cuckooAt(t) {
  const k = sstep(100.85, 101.15, t) * (1 - sstep(102.45, 102.75, t));
  const nod = (c) => { const u = (t - c) / 0.3; return u > 0 && u < 1 ? sin(u * PI) : 0; };
  return { k, bow: max(nod(101.5), nod(101.9), nod(102.3)) };
}
const raw = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];
const SKY = { dusk: [raw(0xb8a8d9), raw(0x7d92d4), raw(0x33458f)], night: [raw(0x3d5596), raw(0x2b3d7c), raw(0x1e2c5e)], morning: [raw(0xd6e6f8), raw(0x9dc0ef), raw(0x6fa4e8)] };
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

// ------------------------------------------------------------------ procedural textures
function canvas(w, h, draw, repeat = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const grain = (g, w, h, n, r, a) => { for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${a * r()})`; const x = r() * w; const y = r() * h; g.lineWidth = 0.5 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 60, y + (r() - 0.5) * 2); g.stroke(); } };
/** courses of boards, logs or stones: horizontal (or vertical) with shaded joints */
const courses = (base, joint, rows, seed, vertical = false) => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const d = w / rows;
  for (let i = 0; i < rows; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.07 * r()})`;
    if (vertical) g.fillRect(i * d, 0, d, h); else g.fillRect(0, i * d, w, d);
    const grd = vertical ? g.createLinearGradient(i * d, 0, i * d + d, 0) : g.createLinearGradient(0, i * d, 0, i * d + d);
    grd.addColorStop(0, joint); grd.addColorStop(0.18, 'rgba(0,0,0,0)'); grd.addColorStop(0.45, 'rgba(255,255,255,0.07)'); grd.addColorStop(0.9, 'rgba(0,0,0,0.12)'); grd.addColorStop(1, joint);
    g.fillStyle = grd; if (vertical) g.fillRect(i * d, 0, d, h); else g.fillRect(0, i * d, w, d);
  }
  if (!vertical) grain(g, w, h, 240, r, 0.14);
});
const stones = (base, seed) => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = '#4b4a47'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) {
    const px = x * 48 + (y % 2) * 24 + r() * 6; const py = y * 32 + r() * 4;
    g.fillStyle = base; g.beginPath(); g.roundRect(px, py, 38 + r() * 10, 24 + r() * 6, 10); g.fill();
    g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.18 * r()})`; g.fill();
  }
});
const speckle = (seed, a) => canvas(256, 256, (g, w, h) => { const r = rnd(seed); g.fillStyle = '#8080ff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${108 + r() * 40},${108 + r() * 40},255,${a})`; g.beginPath(); g.arc(r() * w, r() * h, 0.6 + r() * 2.4, 0, PI * 2); g.fill(); } }, [1, 1], false);

// ------------------------------------------------------------------ small builders
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const glowMat = (color, intensity = 1.5) => new THREE.MeshStandardMaterial({ color: '#222', emissive: color, emissiveIntensity: intensity });
function put(parent, mesh, pos, cast = true) { mesh.position.set(...pos); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
const box = (parent, mat, size, pos, cast) => {
  const g = new THREE.BoxGeometry(...size);
  // textures in metres: one tile per metre on every face
  const uv = g.attributes.uv; const dims = [[size[2], size[1]], [size[2], size[1]], [size[0], size[2]], [size[0], size[2]], [size[0], size[1]], [size[0], size[1]]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]); }
  return put(parent, new THREE.Mesh(g, mat), pos, cast);
};
const cyl = (parent, mat, r1, r2, h, pos, sides = 16) => put(parent, new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sides), mat), pos);
const ball = (parent, mat, r, pos, scale = [1, 1, 1]) => { const m = put(parent, new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat), pos); m.scale.set(...scale); return m; };
const group = (parent, pos = [0, 0, 0], ry = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; parent.add(g); return g; };

function lumpy(radius, seed, detail = 3) {
  const g = new THREE.IcosahedronGeometry(radius, detail); const p = g.attributes.position; const r = rnd(seed);
  const a = r() * 9; const b = r() * 9;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); const k = 1 + 0.16 * sin(v.x / radius * 3.1 + a) * sin(v.z / radius * 2.7 + b) + 0.07 * sin(v.y / radius * 5 + a + v.x / radius * 4); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}

/** gable roof along the local x axis, with snow */
function gable(parent, mats, w, d, eave, ridge, over = 0.4, snow = true) {
  const half = d / 2 + over; const rise = ridge - eave; const len = hypot(half, rise); const ang = Math.atan2(rise, d / 2);
  for (const s of [1, -1]) {
    const slope = group(parent, [0, ridge, 0]); slope.rotation.x = s * ang;
    box(slope, mats.roof, [w + over * 2, 0.09, len + 0.1], [0, 0, s * (len / 2)]);
    if (snow) box(slope, mats.snow, [w + over * 2 - 0.12, 0.13, len - 0.05], [0, 0.11, s * (len / 2 - 0.05)]);
  }
  const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise - 0.04); tri.closePath();
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) { const m = put(parent, new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), mats.wall), [x - 0.05, eave, 0]); m.rotation.y = PI / 2; }
  if (snow) cyl(parent, mats.snow, 0.13, 0.13, w + over * 2 - 0.2, [0, ridge + 0.1, 0], 10).rotation.z = PI / 2;
}
function windowAt(parent, mats, pos, w, h, ry = 0, lit = '#fff0d8', k = 0.9) {
  const g = group(parent, pos, ry);
  box(g, glowMat(lit, k), [w, h, 0.02], [0, 0, 0], false);
  for (const x of [-w / 2, 0, w / 2]) box(g, mats.trim, [x ? 0.08 : 0.04, h + 0.1, 0.06], [x, 0, 0.02], false);
  for (const y of [-h / 2, 0, h / 2]) box(g, mats.trim, [w + 0.1, y ? 0.08 : 0.04, 0.06], [0, y, 0.02], false);
  return g;
}

// ------------------------------------------------------------------ trees, each its own
function spruce(parent, mats, pos, h, seed, load = 1) {
  const g = group(parent, pos); const r = rnd(seed);
  cyl(g, mats.bark, 0.04 * h / 5, 0.1 * h / 5, h * 0.3, [0, h * 0.15, 0], 8);
  const tiers = Math.round(h * 1.6);
  for (let i = 0; i < tiers; i++) {
    const f = i / tiers; const rr = h * 0.24 * (1 - f * 0.86) * (0.85 + r() * 0.3); const y = h * (0.16 + 0.82 * f);
    const cone = new THREE.ConeGeometry(rr, h * 0.2 * (1 - f * 0.4), 11, 2, true);
    const p = cone.attributes.position;
    for (let k = 0; k < p.count; k++) { const v = V().fromBufferAttribute(p, k); if (v.y < 0) { const j = 0.72 + 0.5 * r(); p.setXYZ(k, v.x * j, v.y - r() * h * 0.03, v.z * j); } }
    cone.computeVertexNormals();
    const m = put(g, new THREE.Mesh(cone, mats.needle), [(r() - 0.5) * 0.06, y, (r() - 0.5) * 0.06]); m.rotation.y = r() * 6;
    if (load > 0.2) { const s = put(g, new THREE.Mesh(new THREE.ConeGeometry(rr * 0.7 * load, h * 0.09, 11, 1, true), mats.snow), [m.position.x, y + h * 0.055, m.position.z], false); s.rotation.y = r() * 6; }
  }
  return g;
}
function trunkTree(parent, mats, pos, segs, mat) { const g = group(parent, pos); for (const s of segs) g.add(limb(s, mat, 8, 4)); return g; }
function pine(parent, mats, pos, h, lean, seed) {
  const g = group(parent, pos); const r = rnd(seed);
  const tip = [lean * h * 0.25, h * 0.82, (r() - 0.5) * h * 0.1];
  g.add(limb([[0, 0, 0, h * 0.025], [tip[0] * 0.3, h * 0.42, tip[2] * 0.2, h * 0.018], [...tip, h * 0.009]], mats.pineBark, 8, 6));
  for (let i = 0; i < 5; i++) {
    const a = r() * 6.3; const rr = h * (0.07 + r() * 0.07);
    const c = [tip[0] + cos(a) * h * 0.11 * r(), tip[1] + (r() - 0.35) * h * 0.18, tip[2] + sin(a) * h * 0.11 * r()];
    const m = put(g, new THREE.Mesh(lumpy(rr, seed + i, 3), mats.needle), c); m.scale.set(1.15, 0.68, 1.05); m.rotation.set(r() * 0.5, r() * 6, r() * 0.5);
    const s = put(g, new THREE.Mesh(lumpy(rr * 0.8, seed + i, 2), mats.snow), [c[0], c[1] + rr * 0.34, c[2]], false); s.scale.set(1.1, 0.2, 1.0);
    g.add(limb([[tip[0] * 0.8, c[1] - h * 0.06, tip[2] * 0.8, h * 0.006], [...c, h * 0.003]], mats.pineBark, 5, 2));
  }
  return g;
}
function bareTree(parent, mats, pos, h, seed, { spread = 0.5, stems = 1, bark, lean = 0, fruit = null, load = true } = {}) {
  const g = group(parent, pos); const r = rnd(seed);
  const branch = (p, dir, len, rad, depth) => {
    const mid = p.clone().addScaledVector(dir, len * 0.5).add(V((r() - 0.5) * len * 0.22, (r() - 0.3) * len * 0.12, (r() - 0.5) * len * 0.22));
    const end = p.clone().addScaledVector(dir, len).add(V((r() - 0.5) * len * 0.25, 0, (r() - 0.5) * len * 0.25));
    g.add(limb([[p.x, p.y, p.z, rad], [mid.x, mid.y, mid.z, rad * 0.8], [end.x, end.y, end.z, rad * 0.55]], bark, 6, 3));
    if (load && depth < 3 && abs(dir.y) < 0.8) { const s = put(g, new THREE.Mesh(lumpy(rad * 1.5, seed, 1), mats.snow), [mid.x, mid.y + rad, mid.z], false); s.scale.set(2.2, 0.45, 1.4); s.rotation.y = -Math.atan2(dir.z, dir.x); }
    if (depth <= 0) {
      if (fruit && r() > 0.45) for (let i = 0; i < (fruit.cluster || 1); i++) ball(g, fruit.mat, fruit.r, [end.x + (r() - 0.5) * 0.09, end.y - 0.04 + (r() - 0.5) * 0.06, end.z + (r() - 0.5) * 0.09]);
      return;
    }
    const n = 2 + (r() > 0.6 ? 1 : 0);
    for (let i = 0; i < n; i++) branch(end, dir.clone().add(V((r() - 0.5) * 2 * spread, 0.25 + r() * 0.4, (r() - 0.5) * 2 * spread)).normalize(), len * (0.65 + r() * 0.2), rad * 0.55, depth - 1);
  };
  for (let s = 0; s < stems; s++) branch(V((r() - 0.5) * 0.2 * (stems - 1), 0, (r() - 0.5) * 0.2 * (stems - 1)), V(lean + (s - (stems - 1) / 2) * 0.22, 1, (r() - 0.5) * 0.2).normalize(), h * 0.38, h * 0.028, 3);
  return g;
}

export function buildNick6() {
  const root = new THREE.Group();
  const snowN = speckle(11, 0.55); snowN.repeat.set(3, 3);
  const M = {
    snow: new THREE.MeshPhysicalMaterial({ color: '#e6e8f1', roughness: 0.88, clearcoat: 0.25, clearcoatRoughness: 0.3, normalMap: snowN, normalScale: new THREE.Vector2(0.35, 0.35), emissive: '#0d1220' }),
    tar: new THREE.MeshPhysicalMaterial({ map: courses('#a8392f', 'rgba(40,0,0,0.55)', 6, 3), roughness: 0.75, clearcoat: 0.18, clearcoatRoughness: 0.5 }),
    trim: std('#edeff0', { roughness: 0.65 }),
    granite: std('#8a8984', { map: stones('#8a8984', 21), roughness: 0.9 }),
    dry: std('#ffffff', { map: stones('#918e86', 33), roughness: 0.95 }),
    clap: std('#ffffff', { map: courses('#eef2f6', 'rgba(70,90,120,0.45)', 7, 4) }),
    ochreRed: std('#ffffff', { map: courses('#2f8a86', 'rgba(0,30,30,0.55)', 8, 5, true) }),
    ochre: std('#ffffff', { map: courses('#e0aa42', 'rgba(90,55,5,0.5)', 5, 6) }),
    weathered: std('#ffffff', { map: courses('#8b8983', 'rgba(20,20,20,0.6)', 8, 7, true) }),
    brick: std('#7a3e34', { map: stones('#a96a5c', 9) }), xbrick: std('#ffffff', { map: stones('#d0705a', 27), roughness: 0.9 }),
    slate: std('#3b3f45', { roughness: 0.6 }), roofDark: std('#262c31', { roughness: 0.7 }),
    limewash: std('#ffffff', { map: courses('#dde9f4', 'rgba(60,90,130,0.05)', 3, 8), emissive: '#0c1117', side: THREE.FrontSide }),
    floor: std('#ffffff', { map: courses('#cdbfae', 'rgba(80,66,52,0.40)', 8, 12), roughness: 0.62 }),
    pale: std('#ffffff', { map: courses('#d6cbbb', 'rgba(80,66,52,0.30)', 3, 13), roughness: 0.75 }),
    beam: std('#8a6a50'), rail: std('#a5764e'), iron: std('#555a60', { roughness: 0.45, metalness: 1 }),
    brass: std('#c9a764', { roughness: 0.3, metalness: 1 }),
    bark: std('#4a3c30'), pineBark: std('#7a5a48'), appleBark: std('#55493e'), rowanBark: std('#77706a'), alderBark: std('#4f4943'),
    needle: std('#256048', { roughness: 0.95, side: THREE.DoubleSide }), needle2: std('#2f7a55', { roughness: 0.95, side: THREE.DoubleSide }),
    berry: std('#e0332c', { roughness: 0.5 }), apple: std('#c8362c', { roughness: 0.5 }),
    straw: std('#c9ae6c'), green: std('#2f9a62'), blue: std('#3f78c4'), red: std('#d42b34'), white: std('#eae7df'), wool: std('#d8d2c4', { roughness: 1 }),
    leather: std('#5a3e2e', { roughness: 0.55 }), black: std('#161412'), sack: std('#a0522d', { roughness: 1 }),
  };
  const S = { warm: [] };

  // ================================================================ ground, hill, fjord, mountains
  const ground = group(root);
  box(ground, M.snow, [60, 1, 21.2], [0, -0.5, 7.4], false);
  const mound = (pos, r, scale, seed, mat = M.snow) => { const m = put(ground, new THREE.Mesh(lumpy(r, seed, 4), mat), pos, false); m.scale.set(...scale); return m; };
  mound([-14, 0, -12], 7, [1.4, 0.85, 1.1], 41); mound([14, 0, -11], 7, [1.2, 0.62, 1.0], 42); mound([0, 1.2, -20], 10, [2.4, 0.85, 0.9], 43);
  mound([11.5, 0, -3.5], 4, [1.2, 0.72, 1.3], 44); mound([-11, 0, -4], 3.6, [1.0, 0.8, 1.2], 45); mound([22, 0, 2], 6, [1.2, 0.7, 1.4], 46); mound([-22, 0, 0], 7, [1.2, 0.8, 1.4], 47);
  mound([0, -2, -34], 18, [2.6, 0.9, 1], 48);
  // rocks along the shore and the chapel headland
  const r = rnd(77);
  for (let i = 0; i < 38; i++) { const x = -28 + i * 1.55 + r(); const m = put(ground, new THREE.Mesh(lumpy(0.3 + r() * 0.7, 100 + i, 2), M.granite), [x, -0.35, 17.6 + r() * 1.2]); m.scale.y = 0.55; if (r() > 0.4) mound([x, -0.1, 17.5], 0.35, [1.3, 0.4, 1], 200 + i); }
  mound([44, -1, 32], 7, [1.3, 0.75, 1], 51, M.granite); mound([44, 1.2, 32], 5.6, [1.3, 0.6, 1], 52);
  // dark fjord water with the moon's broken path across it
  const water = put(root, new THREE.Mesh(new THREE.PlaneGeometry(900, 600), new THREE.MeshBasicMaterial({ color: '#2c4378' })), [0, -0.62, 318], false);
  water.rotation.x = -PI / 2;
  const gq = rnd(66); const glint = new THREE.MeshBasicMaterial({ color: '#b9c8f4', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
  const dash = new THREE.PlaneGeometry(1, 1); dash.rotateX(-PI / 2);
  for (let k = 0; k < 520; k++) {
    const d = 22 + gq() ** 1.3 * 230; const spread = (gq() - 0.5) * (3 + d * 0.16);
    const m = new THREE.Mesh(dash, glint); m.position.set(d * 0.707 + spread * 0.707, -0.6, d * 0.707 - spread * 0.707); if (m.position.z < 21) continue;
    m.scale.set(0.5 + gq() * (1 + d * 0.012), 1, 0.05 + gq() * 0.09); root.add(m);
  }
  const ice = put(root, new THREE.Mesh(new THREE.PlaneGeometry(60, 2.6), std('#c2d0dc', { roughness: 0.35, transparent: true, opacity: 0.85 })), [0, -0.56, 19.4], false); ice.rotation.x = -PI / 2;
  // distant ridges: one continuous craggy wall each, snow above a ragged line, haze at the foot
  const ridgeMeshes = [];
  const ridge = (z, x0, x1, hMin, hMax, seed) => {
    const q = rnd(seed); const a = q() * 9; const b = q() * 9; const c = q() * 9;
    const noise = (x, k) => 0.5 + 0.26 * sin(x * 0.043 * k + a) + 0.16 * sin(x * 0.111 * k + b) + 0.08 * sin(x * 0.29 * k + c);
    const NX = floor((x1 - x0) / 3.2); const NY = 14; const pos = []; const col = []; const idx = [];
    const haze = new THREE.Color('#7684bc'); const dark = new THREE.Color('#4a5a94'); const lit = new THREE.Color('#6d7cb4'); const snowHi = new THREE.Color('#e4e8fa'); const snowLo = new THREE.Color('#aab6e0');
    const toward = z > 0 ? -1 : 1;
    for (let i = 0; i <= NX; i++) {
      const x = x0 + (x1 - x0) * i / NX; const edge = min(1, i / 8, (NX - i) / 8);
      const H = (hMin + (hMax - hMin) * noise(x, 1) + 3.5 * abs(sin(x * 0.17 + b))) * (0.25 + 0.75 * edge);
      for (let j = 0; j <= NY; j++) {
        const v = j / NY; const crag = sin(x * 0.21 + j * 1.7 + a) * sin(x * 0.067 - j * 0.9 + c);
        pos.push(x + crag * 2.2, -2 + H * v ** 1.15 + crag * 2.4 * v * (1 - v), z + toward * ((1 - v) * H * 0.9 + crag * 6 * (1 - v)));
        const gully = sin(x * 0.38 + sin(j * 0.8 + a) * 2.1);
        const line = 0.5 + 0.2 * sin(x * 0.09 + c) + 0.12 * gully;
        const k = new THREE.Color().copy(v > line ? snowLo.clone().lerp(snowHi, max(0, min(1, 0.5 + crag + 0.4 * gully))) : dark.clone().lerp(lit, max(0, min(1, 0.5 + crag))));
        k.lerp(haze, max(0, 0.75 - v * 1.6));
        col.push(k.r, k.g, k.b);
      }
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const p = i * (NY + 1) + j; const r2 = p + NY + 1; idx.push(p, r2, p + 1, r2, r2 + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); root.add(mesh); ridgeMeshes.push(mesh); return mesh;
  };
  ridge(285, -300, 320, 22, 58, 3); ridge(-185, -280, 290, 36, 66, 8); ridge(70, -300, -150, 18, 48, 12); ridge(70, 160, 310, 18, 48, 14);
  ridge(305, -310, 310, 20, 46, 21).rotation.y = PI / 2; ridge(-305, -310, 310, 20, 46, 33).rotation.y = PI / 2;

  // ================================================================ sky (states: dusk lavender -> night -> morning; driven by skyState(t))
  const sky = put(root, new THREE.Mesh(new THREE.SphereGeometry(430, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uHor: { value: new THREE.Color('#b8a8d8') }, uMid: { value: new THREE.Color('#8094d6') }, uZen: { value: new THREE.Color('#4d669f') }, uNight: { value: 0 }, uMorning: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; uniform float uT; uniform float uA; uniform vec3 uHor; uniform vec3 uMid; uniform vec3 uZen; uniform float uNight; uniform float uMorning;
      vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        float h = max(d.y, 0.0);
        vec3 c = mix(lin(uHor), lin(uMid), smoothstep(0.0, 0.16, h));
        c = mix(c, lin(uZen), smoothstep(0.16, 0.8, h));
        // a faint aurora in the north-west, night only
        float a = atan(d.x, -d.z);
        float wave = 0.24 + 0.06 * sin(a * 4.0 + uT * 0.11) + 0.025 * sin(a * 11.0 - uT * 0.17);
        float band = exp(-pow((d.y - wave) / 0.055, 2.0)) * smoothstep(1.5, 0.3, abs(a + 0.55));
        float rays = 0.65 + 0.35 * sin(a * 55.0 + sin(a * 13.0 + uT * 0.4) * 3.0);
        c += lin(vec3(.50,.85,.69)) * band * rays * uA * uNight * (1.0 - uMorning);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })), [0, 0, 0], false);
  sky.renderOrder = -10;
  const starGeo = new THREE.BufferGeometry(); const sp = []; const q = rnd(9);
  for (let i = 0; i < 300; i++) { const a = q() * PI * 2; const e = 0.3 + q() * 1.2; sp.push(cos(e) * cos(a) * 410, sin(e) * 410, cos(e) * sin(a) * 410); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ color: '#e6eeff', size: 1.5, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false });
  root.add(new THREE.Points(starGeo, starMat));
  const halo = (color, size, pos, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvas(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), color, transparent: true, depthWrite: false, opacity: op, fog: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); s.position.set(...pos); root.add(s); return s; };
  const moonDir = V(0.58, 0.45, 0.58).normalize().multiplyScalar(380);
  const moon = put(root, new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), new THREE.MeshBasicMaterial({ color: '#f6f8ff', fog: false })), moonDir.toArray(), false);
  const moonHalo = halo('#dbe2fb', 76, moon.position.toArray(), 0.5);
  // the morning sun: white, low in the south-east, in view of the front windows
  const sunDir = V(-0.42, 0.4, 0.8).normalize().multiplyScalar(380);
  const sun = put(root, new THREE.Mesh(new THREE.SphereGeometry(11, 32, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })), sunDir.toArray(), false);
  const sunHalo = halo('#ffffff', 120, sun.position.toArray(), 0.5);
  sun.visible = sunHalo.visible = false;

  // ================================================================ Mormor's house
  const house = group(root);
  const FRONT = 3.2; const wallH = 2.62;
  // front wall pieces around the door and two windows (outer tar, inner limewash)
  const spans = [[-4.5, -2.325, 0, wallH], [-2.325, -1.375, 2.0, wallH], [-1.375, 0.15, 0, wallH], [0.15, 1.05, 0, 0.56], [0.15, 1.05, 1.77, wallH], [1.05, 2.35, 0, wallH], [2.35, 3.25, 0, 0.72], [2.35, 3.25, 1.77, wallH], [3.25, 4.5, 0, wallH]];
  for (const [x0, x1, y0, y1] of spans) {
    box(house, M.tar, [x1 - x0, y1 - y0, 0.12], [(x0 + x1) / 2, (y0 + y1) / 2, FRONT + 0.03]);
    box(house, M.limewash, [x1 - x0, y1 - y0, 0.1], [(x0 + x1) / 2, (y0 + y1) / 2, FRONT - 0.08]);
  }
  for (const [x, sill] of [[0.6, 0.56], [2.8, 0.72]]) {
    const wh = 1.77 - sill; const wy = sill + wh / 2;
    for (const [sx, sy, px, py] of [[1.06, 0.09, 0, 1.815], [1.06, 0.09, 0, sill - 0.045], [0.08, wh + 0.15, -0.49, wy], [0.08, wh + 0.15, 0.49, wy], [0.035, wh, x < 1 ? 0.2 : 0, wy]]) box(house, M.trim, [sx, sy, 0.1], [x + px, py, FRONT + 0.08]);
    box(house, M.pale, [0.94, 0.05, 0.36], [x, sill - 0.02, FRONT - 0.22]);
    const glass = put(house, new THREE.Mesh(new THREE.PlaneGeometry(0.9, wh), new THREE.MeshStandardMaterial({ color: '#cfe0ff', roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false })), [x, wy, FRONT + 0.02], false); glass.castShadow = false;
    box(house, M.snow, [1.1, 0.05, 0.14], [x, sill - 0.01, FRONT + 0.14], false);
  }
  for (const [x, w] of [[-2.38, 0.11], [-1.32, 0.11]]) box(house, M.trim, [w, 2.1, 0.14], [x, 1.05, FRONT + 0.05]);
  box(house, M.trim, [1.18, 0.12, 0.14], [-1.85, 2.07, FRONT + 0.05]);
  const door = group(house, [-2.325, 0, FRONT - 0.02]);
  box(door, std('#ffffff', { map: courses('#2f9a62', 'rgba(0,30,15,0.6)', 6, 15, true) }), [0.95, 2.0, 0.07], [0.475, 1.0, 0]);
  ball(door, M.iron, 0.035, [0.84, 1.02, 0.06]); ball(door, M.iron, 0.035, [0.84, 1.02, -0.06]);
  put(door, new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.075, 10, 28), M.needle2), [0.475, 1.5, 0.08]); for (let i = 0; i < 9; i++) ball(door, i % 3 ? M.red : M.brass, 0.032, [0.475 + cos(i * 0.7) * 0.23, 1.5 + sin(i * 0.7) * 0.23, 0.15]); for (const sx of [-1, 1]) { ball(door, M.red, 0.06, [0.475 + sx * 0.07, 1.27, 0.14], [1.4, 0.8, 0.5]); box(door, M.red, [0.05, 0.17, 0.02], [0.475 + sx * 0.05, 1.15, 0.13]).rotation.z = sx * 0.3; }
  box(house, M.granite, [1.3, 0.1, 0.5], [-1.85, 0.05, FRONT + 0.3], false);
  // gables, back wall, corner logs
  for (const x of [-4.5, 4.5]) { box(house, M.tar, [0.14, 2.55, 6.4], [x, 1.275, 0]); for (const z of [-3.15, 3.2]) for (let y = 0.18; y < 2.6; y += 0.22) cyl(house, M.tar, 0.1, 0.1, 0.36, [x, y, z], 8).rotation.z = PI / 2; }
  box(house, M.tar, [9, 3.1, 0.1], [0, 1.55, -3.28]);
  // v5 roof: a real pitched house roof. Slate slopes, snow on the ridge deck and upper slopes, white bargeboards, gable walls following the shape
  const slate = std('#ffffff', { map: courses('#46647a', 'rgba(14,28,42,0.85)', 9, 41), roughness: 0.75 });
  const EAVE_F = [3.62, 2.55]; const DECK_F = [-0.05, TOP]; const DECK_B = [-2.25, TOP]; const EAVE_B = [-3.62, 3.1]; // [z, y]
  const roofStrip = (a, b, thick, below, mat, width, from = 0, to = 1, x = 0, cast = true) => {
    const dz = b[0] - a[0]; const dy = b[1] - a[1]; const len = hypot(dz, dy); const ang = Math.atan2(dy, dz);
    const mid = (from + to) / 2; const nz = -dy / len; const ny = dz / len; const flip = ny < 0 ? -1 : 1;
    const m = box(house, mat, [width, thick, len * (to - from)], [x, a[1] + dy * mid - flip * ny * (below + thick / 2), a[0] + dz * mid - flip * nz * (below + thick / 2)], cast);
    m.rotation.x = -(dz < 0 ? Math.atan2(-dy, -dz) : ang); return m;
  };
  box(house, M.beam, [9.4, 0.14, 2.2], [0, TOP - 0.34, -1.15]);
  box(house, M.snow, [9.7, 0.2, 2.2], [0, TOP - 0.1, -1.15]);
  for (const [top, low, snowTo] of [[DECK_F, EAVE_F, 0.46], [DECK_B, EAVE_B, 0.6]]) {
    roofStrip(top, low, 0.14, 0.1, slate, 9.7);
    roofStrip(top, low, 0.13, -0.01, M.snow, 9.72, 0, snowTo);
    const q = rnd(top === DECK_F ? 61 : 62);
    for (let x = -4.7; x <= 4.7; x += 0.34) {
      const u = snowTo + (q() - 0.5) * 0.07;
      ball(house, M.snow, 0.2 + q() * 0.05, [x, top[1] + (low[1] - top[1]) * u + 0.02, top[0] + (low[0] - top[0]) * u], [1.05, 0.34, 0.8]);
    }
  }
  for (const z of [-0.05, -2.25]) cyl(house, M.snow, 0.11, 0.11, 9.7, [0, TOP - 0.1, z], 12).rotation.z = PI / 2;
  for (const x of [-4.88, 4.88]) {
    for (const [a, b] of [[EAVE_F, DECK_F], [DECK_F, DECK_B], [DECK_B, EAVE_B]]) roofStrip(a, b, 0.24, -0.03, M.trim, 0.1, 0, 1, x);
    // the gable wall follows the roof, so the outline of a house reads from the side
    const sh = new THREE.Shape();
    sh.moveTo(-3.2, 2.5); sh.lineTo(3.2, 2.5); sh.lineTo(3.2, EAVE_F[1] + (EAVE_F[0] - 3.2) * (TOP - EAVE_F[1]) / (EAVE_F[0] - DECK_F[0]) - 0.15); sh.lineTo(DECK_F[0], TOP - 0.18); sh.lineTo(DECK_B[0], TOP - 0.18); sh.lineTo(-3.2, 3.2); sh.closePath();
    const g = put(house, new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false }), M.tar), [x < 0 ? -4.43 : 4.57, 0, 0]); g.rotation.y = -PI / 2;
    // a lit round window in each gable
    const wx = x < 0 ? -4.6 : 4.6;
    cyl(house, glowMat('#fff0d8', 0.9), 0.28, 0.28, 0.02, [wx, 3.28, -0.6], 28).rotation.z = PI / 2;
    const ring = put(house, new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 10, 32), M.trim), [wx, 3.28, -0.6]); ring.rotation.y = PI / 2;
    box(house, M.trim, [0.04, 0.56, 0.035], [wx, 3.28, -0.6]); box(house, M.trim, [0.04, 0.035, 0.56], [wx, 3.28, -0.6]);
  }
  for (let i = 0; i < 28; i++) { const x = -4.7 + i * 0.35; const len = 0.08 + 0.18 * rnd(31 + i)(); const ic = put(house, new THREE.Mesh(new THREE.ConeGeometry(0.022, len, 6), std('#dcebff', { roughness: 0.1, transparent: true, opacity: 0.8 })), [x, 2.45 - len / 2, 3.65], false); ic.rotation.x = PI; }
  // chimney: rough granite round a real flue, with a step block on the south face
  const ch = group(house, [2.3, 0, -2.6]);
  for (const [w, d, x, z] of [[1.15, 0.2, 0, 0.425], [1.15, 0.2, 0, -0.425], [0.2, 0.65, 0.475, 0], [0.2, 0.65, -0.475, 0]]) {
    box(ch, M.xbrick, [w, 1.85, d], [x, TOP + 0.275, z]); box(ch, M.snow, [w + 0.04, 0.07, d + 0.02], [x, TOP + 1.22, z], false);
  }
  box(ch, M.black, [0.75, 0.02, 0.65], [0, TOP + 0.02, 0], false);
  box(ch, M.xbrick, [0.6, 0.23, 0.3], [0, TOP + 0.115, 1.16]); box(ch, M.snow, [0.56, 0.02, 0.28], [0, TOP + 0.23, 1.16], false);
  box(ch, M.xbrick, [0.6, 0.45, 0.5], [0, TOP + 0.225, 0.78]); box(ch, M.snow, [0.56, 0.03, 0.46], [0, TOP + 0.455, 0.78], false);

  // ---------------- the room
  const room = group(house);
  box(room, M.floor, [8.9, 0.06, 6.2], [0, -0.025, 0], false);
  box(room, M.limewash, [8.9, 2.4, 0.08], [0, 1.2, -3.06], false);
  box(room, M.limewash, [0.08, 2.4, 6.0], [4.34, 1.2, 0], false);
  box(room, M.pale, [6.8, 0.06, 6.1], [0.95, 2.43, 0], false);
  for (const z of [-1.9, -0.2, 1.5]) box(room, M.beam, [6.8, 0.15, 0.16], [0.95, 2.33, z], false);
  // partition with a doorway into the dim side room
  for (const [z0, z1, y0] of [[-3.0, -2.03, 0], [-1.18, 3.0, 0], [-2.03, -1.18, 1.9]]) box(room, M.limewash, [0.1, 2.4 - y0, z1 - z0], [-2.45, y0 + (2.4 - y0) / 2, (z0 + z1) / 2]);
  box(room, M.blue, [0.8, 0.5, 1.9], [-3.9, 0.25, -1.4]); box(room, M.red, [0.7, 0.12, 1.2], [-3.9, 0.55, -1.1]); box(room, M.white, [0.6, 0.14, 0.4], [-3.9, 0.57, -2.1]);
  // open hearth
  const hearth = group(room, [2.3, 0, -3.0]);
  const stoneLight = std('#ffffff', { map: stones('#d9d3c6', 21), roughness: 0.9, emissive: '#1a1814' });
  for (const x of [-0.725, 0.725]) box(hearth, stoneLight, [0.25, 1.55, 0.55], [x, 0.775, 0.28]);
  box(hearth, stoneLight, [1.7, 0.4, 0.55], [0, 1.35, 0.28]);
  box(hearth, M.limewash, [1.45, 0.9, 0.5], [0, 2.0, 0.25]);
  box(hearth, std('#ffffff', { map: stones('#e07a58', 19), roughness: 0.95, emissive: '#3a1a12' }), [1.2, 1.15, 0.04], [0, 0.575, 0.01], false);
  box(hearth, stoneLight, [1.75, 0.12, 0.92], [0, 0.06, 0.46], false);
  for (let i = 0; i < 3; i++) cyl(hearth, M.bark, 0.06, 0.06, 0.4, [-0.38, 0.18 + (i === 2 ? 0.11 : 0), 0.18 + (i === 1 ? 0.14 : i === 2 ? 0.07 : 0)], 10).rotation.z = PI / 2;
  box(hearth, M.pale, [1.9, 0.07, 0.24], [0, 1.59, 0.5]);
  for (const [x, m] of []) { hearth.add(limb([[x, 1.5, 0.62, 0.085, 0.04], [x, 1.27, 0.62, 0.075, 0.042], [x + 0.05, 1.17, 0.62, 0.08, 0.045], [x + 0.14, 1.16, 0.62, 0.05, 0.035]], m, 14, 4)); box(hearth, m === M.white ? M.red : M.white, [0.2, 0.07, 0.1], [x, 1.52, 0.62]); }
  // painted cupboard with rose painting
  const cup = group(room, [-2.15, 0, 1.3], PI / 2);
  box(cup, M.blue, [1.0, 1.9, 0.45], [0, 0.95, 0]); box(cup, M.red, [1.08, 0.1, 0.52], [0, 1.93, 0]);
  for (const x of [-0.23, 0.23]) { box(cup, M.green, [0.38, 0.72, 0.02], [x, 1.32, 0.23]); box(cup, M.green, [0.38, 0.6, 0.02], [x, 0.48, 0.23]); for (let k = 0; k < 6; k++) { ball(cup, k % 2 ? M.red : M.white, 0.035 - k * 0.003, [x + cos(k * 1.1) * 0.09 * (k ? 1 : 0), 1.32 + sin(k * 1.1) * 0.13 * (k ? 1 : 0), 0.245], [1, 1, 0.3]); } ball(cup, M.brass, 0.022, [x * 0.3, 1.0, 0.25]); }
  // sage panelling under cream walls
  const sage = std('#ffffff', { map: courses('#9fd6c4', 'rgba(10,60,50,0.35)', 9, 71, true), roughness: 0.75 });
  const rail = std('#f4f1ea', { roughness: 0.6 });
  box(room, sage, [6.8, 0.86, 0.03], [0.95, 0.43, -3.0], false); box(room, rail, [6.8, 0.06, 0.06], [0.95, 0.89, -2.99], false);
  box(room, sage, [0.03, 0.86, 6.0], [4.28, 0.43, 0], false); box(room, rail, [0.06, 0.06, 6.0], [4.27, 0.89, 0], false);
  // garland with bows over the hearth, wreaths on the walls, coloured bulbs under the beams
  const xmas = ['#ff4a3d', '#44d06a', '#4a8cff', '#ffd23f'].map((c) => glowMat(c, 1.5));
  const wreathAt = (parent, pos, ry, rr) => { const g = group(parent, pos, ry); put(g, new THREE.Mesh(new THREE.TorusGeometry(rr, rr * 0.3, 10, 28), M.needle2), [0, 0, 0]); for (let i = 0; i < 8; i++) ball(g, i % 2 ? M.red : M.brass, rr * 0.14, [cos(i * PI / 4) * rr, sin(i * PI / 4) * rr, rr * 0.3]); for (const sx of [-1, 1]) ball(g, M.red, rr * 0.25, [sx * rr * 0.28, -rr * 1.05, rr * 0.3], [1.4, 0.8, 0.5]); return g; };
  wreathAt(room, [-0.9, 2.0, -2.98], 0, 0.22); wreathAt(room, [4.27, 1.75, 1.7], -PI / 2, 0.24);
  for (let i = 0; i <= -1; i++) { const u = i / 28; const x = 1.35 + u * 1.9; const y = 1.6 - 0.09 * abs(sin(u * PI * 3)); ball(room, M.needle2, 0.055, [x, y, -2.38], [1.3, 0.9, 1]); if (i % 2) ball(room, xmas[i % 4], 0.018, [x, y - 0.02, -2.32]); }
  for (const x of [1.35, 2.3, 3.25]) { for (const sx of [-1, 1]) ball(room, M.red, 0.055, [x + sx * 0.06, 1.62, -2.31], [1.4, 0.8, 0.5]); }
  for (let i = 0; i < 0; i++) { const u = i / 33; ball(room, xmas[i % 4], 0.022, [-2.2 + u * 6.3, 2.2 - 0.07 * abs(sin(u * PI * 5)), -2.9]); }
  // the big tree: solid overlapping tiers; every ornament sits on a branch surface
  const tree = group(room, [3.55, 0, -1.15]);
  cyl(tree, M.beam, 0.1, 0.12, 0.42, [0, 0.21, 0], 12); cyl(tree, M.red, 0.2, 0.16, 0.2, [0, 0.1, 0], 24);
  const green = [std('#237a4e', { roughness: 0.95, side: THREE.DoubleSide }), std('#2c8c58', { roughness: 0.95, side: THREE.DoubleSide })];
  // [bottom y, radius, height] of each tier
  const TIERS = [[0.36, 0.72, 0.52], [0.66, 0.62, 0.5], [0.95, 0.52, 0.47], [1.23, 0.41, 0.44], [1.5, 0.31, 0.4], [1.75, 0.21, 0.4]];
  const scallop = (rr, a, n) => rr * (1 + 0.075 * sin(a * n) + 0.035 * sin(a * (n * 2 + 1)));
  TIERS.forEach(([y, rr, h], t) => {
    const n = 9 + (t % 2) * 2;
    const g = new THREE.ConeGeometry(rr, h, 66, 6, false); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const v = V().fromBufferAttribute(p, k); const r0 = Math.hypot(v.x, v.z); if (r0 < 1e-5) continue;
      const a = Math.atan2(v.z, v.x); const down = Math.min(1, r0 / rr);
      const r1 = scallop(r0, a, n);
      p.setXYZ(k, cos(a) * r1, v.y - 0.045 * down * down * Math.max(0, sin(a * n)), sin(a) * r1);
    }
    g.computeVertexNormals();
    put(tree, new THREE.Mesh(g, green[t % 2]), [0, y + h / 2, 0]).rotation.y = t * 0.7;
  });
  /** a point just proud of tier t, at angle a and a fraction f of the way up it */
  const onTier = (t, a, f, out = 0.0) => { const [y, rr, h] = TIERS[t]; const r1 = scallop(rr * (1 - f), a + t * 0.7, 9 + (t % 2) * 2) + out; return [cos(a) * r1, y + h * f, sin(a) * r1]; };
  const bulbMats = ['#ff3b3b', '#2fd06a', '#3a7bff', '#ffcc33', '#ff6fb0'].map((c) => glowMat(c, 2.0));
  const shiny = ['#e0332c', '#e6b94c', '#2f9a9a', '#e76fae'].map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.14, metalness: 0.45, clearcoat: 1 }));
  const tinsel = std('#f3d675', { roughness: 0.25, metalness: 0.8 });
  let n4 = 0;
  TIERS.forEach(([, rr], t) => {
    const baubles = Math.max(4, Math.round(rr * 13));
    for (let k = 0; k < baubles; k++) { const a = (k + t * 0.5) / baubles * PI * 2; ball(tree, shiny[(k + t) % 4], 0.062 - t * 0.006, onTier(t, a, 0.16, 0.025)); cyl(tree, tinsel, 0.008, 0.008, 0.025, onTier(t, a, 0.28, 0.02), 6); }
    const lights = Math.round(rr * 24);
    for (let k = 0; k < lights; k++) { const a = (k + 0.35) / lights * PI * 2; ball(tree, bulbMats[n4++ % 5], 0.02, onTier(t, a, 0.34 + 0.08 * sin(a * 3), 0.012)); }
    const beads = Math.round(rr * 60);
    for (let k = 0; k < beads; k++) { const u = k / beads; const a = u * PI * 2; ball(tree, tinsel, 0.016, onTier(t, a, 0.05 + 0.2 * abs(sin(u * PI * 5)), 0.008)); }
  });
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5; const k = i % 2 ? 0.065 : 0.17; star[i ? 'lineTo' : 'moveTo'](cos(a) * k, sin(a) * k); } star.closePath();
  const topStar = put(tree, new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshStandardMaterial({ color: '#ffd84a', side: THREE.DoubleSide, metalness: 0.3, roughness: 0.4, emissive: '#ffd84a', emissiveIntensity: 0.6 })), [0, 2.25, 0]); topStar.scale.setScalar(1.1); topStar.rotation.y = -0.9;
  const skirtG = put(tree, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.86, 0.06, 40, 1, true), std('#c92f3a', { roughness: 1, side: THREE.DoubleSide })), [0, 0.04, 0]); void skirtG;
  const trimRing = put(tree, new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.028, 8, 56), M.white), [0, 0.02, 0]); trimRing.rotation.x = PI / 2;
  const present = (parent, x, z, w, h, d, col, rib, a) => { const g = group(parent, [x, 0, z], a); const m = std(col, { roughness: 0.5 }); const rm = std(rib, { roughness: 0.4 }); box(g, m, [w, h, d], [0, h / 2, 0]); box(g, rm, [w + 0.008, h + 0.008, 0.035], [0, h / 2, 0]); box(g, rm, [0.035, h + 0.01, d + 0.008], [0, h / 2, 0]); for (const sx of [-1, 1]) ball(g, rm, 0.045, [sx * 0.04, h + 0.025, 0], [1.2, 0.65, 0.7]); return g; };
  for (const [x, z, w, h, d, col, rib, a] of [[3.3, -0.62, 0.26, 0.2, 0.24, '#d42b34', '#ffd23f', 0.3], [3.72, -0.55, 0.34, 0.3, 0.3, '#2f9a62', '#f6f1e8', -0.4], [4.05, -0.92, 0.22, 0.4, 0.22, '#3f78c4', '#ff6fb0', 0.6], [3.98, -1.55, 0.36, 0.22, 0.3, '#ff6fb0', '#f6f1e8', 0.2], [3.55, -1.82, 0.28, 0.26, 0.24, '#ffd23f', '#d42b34', -0.3], [3.12, -1.62, 0.18, 0.18, 0.18, '#2f9a9a', '#ffd23f', 0.5], [3.58, -0.36, 0.18, 0.15, 0.18, '#7a4fb5', '#ffd23f', 0.9], [4.08, -0.45, 0.2, 0.2, 0.2, '#d42b34', '#f6f1e8', -0.7], [3.08, -1.2, 0.2, 0.14, 0.2, '#e6b94c', '#2f9a62', 0.1]]) present(room, x, z, w, h, d, col, rib, a);

  // ---------------- all the room's Christmas
  // hearth: little bulbs round the opening, candles on the mantel, a thick garland, five stockings
  const small = glowMat('#fff0dc', 2.2);
  for (let i = 0; i < 7; i++) for (const x of [1.575, 3.025]) ball(room, small, 0.019, [x, 0.22 + i * 0.17, -2.43]);
  for (let i = 0; i < 6; i++) ball(room, small, 0.019, [1.72 + i * 0.23, 1.2, -2.43]);
  for (const [x, h] of [[1.6, 0.2], [1.95, 0.12], [2.65, 0.14], [3.0, 0.2], [3.2, 0.13]]) { cyl(room, std('#f8efd8', { roughness: 0.6 }), 0.035, 0.035, h, [x, 1.625 + h / 2, -2.44], 14); ball(room, glowMat('#ffdf9a', 2.6), 0.018, [x, 1.66 + h, -2.44], [1, 1.8, 1]); }
  const xm = ['#ff4a3d', '#44d06a', '#4a8cff', '#ffd23f', '#ff6fb0'].map((c) => glowMat(c, 1.7));
  for (let i = 0; i <= 34; i++) { const u = i / 34; const x = 1.35 + u * 1.9; const y = 1.7 - 0.03 * abs(sin(u * PI * 3)); ball(room, i % 2 ? M.needle2 : M.needle, 0.07, [x, y, -2.56], [1.2, 0.85, 0.9]); if (i % 2) ball(room, xm[(i >> 1) % 5], 0.022, [x, y + 0.01, -2.49]); if (i % 9 === 4) ball(room, M.leather, 0.04, [x, y - 0.03, -2.5], [0.8, 1.3, 0.8]); }
  // log basket with birch logs
  cyl(room, M.straw, 0.23, 0.18, 0.3, [3.6, 0.15, -2.68]); for (let i = 0; i < 4; i++) { const l = cyl(room, std('#d9d6cd'), 0.055, 0.055, 0.34, [3.5 + i * 0.07, 0.36 + (i % 2) * 0.05, -2.68], 9); l.rotation.x = PI / 2 - 0.35; }
  // frieze of hearts and sprigs round the walls
  const frieze = canvas(512, 64, (g) => { g.fillStyle = '#f6efe2'; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 8; i++) { const x = 32 + i * 64; g.fillStyle = '#d42b34'; g.beginPath(); g.moveTo(x, 50); g.bezierCurveTo(x - 30, 30, x - 14, 6, x, 22); g.bezierCurveTo(x + 14, 6, x + 30, 30, x, 50); g.fill(); g.strokeStyle = '#2f8a5e'; g.lineWidth = 5; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + 32, 32); g.lineTo(x + 32 + d * 13, 18); g.moveTo(x + 32, 32); g.lineTo(x + 32 + d * 13, 46); g.stroke(); } } g.fillStyle = '#2f8a5e'; g.fillRect(0, 0, 512, 5); g.fillRect(0, 59, 512, 5); });
  const fm = (len) => { const t = frieze.clone(); t.needsUpdate = true; t.repeat.set(len / 1.4, 1); return std('#ffffff', { map: t, roughness: 1 }); };
  const strip = (len, pos, ry) => { const m = put(room, new THREE.Mesh(new THREE.PlaneGeometry(len, 0.17), fm(len)), pos, false); m.rotation.y = ry; };
  strip(6.75, [0.95, 2.07, -3.015], 0); strip(6.0, [4.295, 2.07, 0], -PI / 2); strip(6.75, [0.95, 2.07, 3.065], PI); strip(6.0, [-2.395, 2.07, 0], PI / 2);
  // sage panelling and red rail on the window wall too
  const sage4 = std('#ffffff', { map: courses('#9fd6c4', 'rgba(10,60,50,0.35)', 9, 72, true), roughness: 0.75 });
  for (const [x0, x1, h] of [[-1.3, 0.1, 0.86], [1.1, 2.3, 0.86], [3.3, 4.28, 0.86], [0.15, 1.05, 0.5], [2.35, 3.25, 0.66]]) { box(room, sage4, [x1 - x0, h, 0.02], [(x0 + x1) / 2, h / 2, 3.062], false); if (h > 0.8) box(room, M.red, [x1 - x0, 0.05, 0.035], [(x0 + x1) / 2, 0.885, 3.05], false); }
  // paper snowflakes on the panes
  const flake = (pos, rr) => { const g = group(room, pos); for (let k = 0; k < 3; k++) box(g, std('#ffffff', { emissive: '#8f98a8' }), [rr * 2, rr * 0.16, 0.004], [0, 0, 0], false).rotation.z = k * PI / 3; };
  for (const [x, y] of [[0.28, 1.6], [0.9, 1.45], [0.34, 0.82], [0.92, 0.9], [2.5, 1.55], [3.1, 0.95], [2.55, 0.9], [3.08, 1.6]]) flake([x, y, FRONT - 0.005], 0.055);
  // red paper star lanterns in both windows
  for (const x of [0.6, 2.8]) { const g = group(room, [x, 1.62, 3.02]); put(g, new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshStandardMaterial({ color: '#ff5a4a', emissive: '#e8372b', emissiveIntensity: 0.9, side: THREE.DoubleSide })), [0, 0, 0], false); put(g, new THREE.Mesh(new THREE.ShapeGeometry(star), glowMat('#fff2dc', 1.4)), [0, 0, -0.006], false).scale.setScalar(0.45); cyl(g, M.red, 0.003, 0.003, 0.2, [0, 0.25, 0], 5); }
  // greenery swags and bows along two beams, bulb strings across the ceiling
  for (const z of [1.5, -0.2]) for (let i = 0; i <= 52; i++) { const u = i / 52; const x = -2.35 + u * 6.55; const y = 2.27 - 0.09 * abs(sin(u * PI * 5)); ball(room, i % 2 ? M.needle2 : M.needle, 0.06, [x, y, z + 0.09], [1.35, 0.8, 0.9]); if (i % 10 === 0) for (const sx of [-1, 1]) ball(room, M.red, 0.055, [x + sx * 0.055, y + 0.01, z + 0.15], [1.4, 0.8, 0.5]); else if (i % 3 === 1) ball(room, xm[i % 5], 0.022, [x, y - 0.045, z + 0.13]); }
  for (let i = 0; i <= 40; i++) { const u = i / 40; ball(room, xm[i % 5], 0.022, [-2.2 + u * 6.35, 2.27 - 0.12 * abs(sin(u * PI * 4)), -2.9]); ball(room, xm[(i + 2) % 5], 0.022, [4.2, 2.27 - 0.12 * abs(sin(u * PI * 4)), -2.85 + u * 5.8]); ball(room, xm[(i + 1) % 5], 0.022, [-2.2 + u * 6.35, 2.28 - 0.1 * abs(sin(u * PI * 4)), 3.0]); }
  for (let i = 0; i < 9; i++) ball(room, xm[i % 5], 0.022, [-2.55, 1.82 - 0.05 * abs(sin(i * 1.2)), -2.0 + i * 0.1]);
  // wreath on the window wall, a rocking horse, a knitted blanket on the chair
  const horse = group(room, [-1.85, 0, -2.45], PI / 2 + 0.25);
  const hm = std('#c92f3a', { roughness: 0.45 });
  horse.add(limb([[0, 0.38, -0.2, 0.12], [0, 0.4, 0.14, 0.13]], hm, 14, 4)); horse.add(limb([[0, 0.44, 0.16, 0.075], [0, 0.66, 0.28, 0.062]], hm, 12, 4)); horse.add(limb([[0, 0.68, 0.26, 0.07], [0, 0.63, 0.44, 0.045]], hm, 12, 4));
  for (const x of [-0.07, 0.07]) { for (const z of [-0.18, 0.16]) cyl(horse, hm, 0.028, 0.022, 0.28, [x, 0.2, z], 10); const rk = put(horse, new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.022, 8, 28, 1.1), M.pale), [x, 0.66, 0]); rk.rotation.set(0, PI / 2, 0); rk.rotateZ(-PI / 2 - 0.55); ball(horse, hm, 0.025, [x * 0.55, 0.75, 0.25], [0.7, 1.5, 0.7]); }
  for (let i = 0; i < 6; i++) ball(horse, M.white, 0.04, [0, 0.72 - i * 0.045, 0.22 - i * 0.022]); ball(horse, M.white, 0.06, [0, 0.42, -0.33], [0.8, 1.4, 0.9]);
  // pendant lamp with a red shade, shelf with plates, a framed picture
  cyl(room, M.iron, 0.006, 0.006, 0.45, [0.6, 2.2, -0.6], 6); cyl(room, M.red, 0.05, 0.19, 0.13, [0.6, 1.99, -0.6]); ball(room, glowMat('#fff6ea', 1.8), 0.055, [0.6, 1.9, -0.6]);
  wreathAt(room, [1.7, 1.45, 3.04], PI, 0.2);
  box(room, M.pale, [1.4, 0.04, 0.2], [-0.9, 1.55, -2.92]); for (let i = 0; i < 4; i++) { const pl = cyl(room, i % 2 ? M.red : M.white, 0.13, 0.13, 0.02, [-1.4 + i * 0.34, 1.72, -2.97], 20); pl.rotation.x = PI / 2; }
  box(room, M.beam, [0.06, 0.62, 0.82], [4.28, 1.45, 0.6]); box(room, std('#7f9ab5'), [0.02, 0.5, 0.7], [4.25, 1.45, 0.6]); box(room, M.white, [0.02, 0.14, 0.7], [4.245, 1.3, 0.6]);
  box(room, M.iron, [0.03, 0.03, 0.18], [-1.2, 1.5, 3.04]);

  // ================================================================ EP 52 additions (Nick6): armchair, stool, cuckoo clock, graded stockings, nest, pet basket, bootprints, bedroom, shafts
  const velvet = std('#2f7f86', { roughness: 1, emissive: '#0a2326' });
  const piping = std('#f1e8d2', { roughness: 0.8 });
  const darkWood = std('#5a4030', { roughness: 0.55 });
  const ring = (parent, mat, r, tube, pos, rx = 0, ry = 0) => { const m = put(parent, new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 28), mat), pos, false); m.rotation.set(rx, ry, 0); return m; };

  // ---- wingback armchair: centre (0.75,0,-1.95), turned 20 deg east of facing south. Local +z = front. Seat top 0.44, back top 1.30, 0.98 w x 0.92 d
  const armchair = group(room, [0.75, 0, -1.95], -20 * PI / 180);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(armchair, darkWood, 0.045, 0.03, 0.1, [sx * 0.42, 0.05, sz * 0.37], 10);
  box(armchair, velvet, [0.98, 0.22, 0.92], [0, 0.21, 0]);
  box(armchair, velvet, [0.6, 0.12, 0.72], [0, 0.38, 0.07]);
  ball(armchair, velvet, 0.07, [0, 0.43, 0.07], [4.2, 0.28, 5.0]);
  box(armchair, piping, [0.98, 0.014, 0.014], [0, 0.325, 0.46], false); box(armchair, piping, [0.6, 0.014, 0.014], [0, 0.445, 0.43], false);
  for (const sx of [-1, 1]) {
    box(armchair, velvet, [0.18, 0.30, 0.82], [sx * 0.4, 0.45, 0]);
    const roll = cyl(armchair, velvet, 0.105, 0.105, 0.86, [sx * 0.4, 0.6, 0], 18); roll.rotation.x = PI / 2;
    const scroll = cyl(armchair, velvet, 0.108, 0.108, 0.03, [sx * 0.4, 0.6, 0.43], 18); scroll.rotation.x = PI / 2;
    ring(armchair, piping, 0.108, 0.011, [sx * 0.4, 0.6, 0.447]);
    const wing = box(armchair, velvet, [0.12, 0.6, 0.36], [sx * 0.43, 0.98, -0.2]); wing.rotation.y = sx * 0.18;
    const cap = ball(armchair, velvet, 0.075, [sx * 0.435, 1.27, -0.2], [0.8, 0.7, 2.4]); cap.rotation.y = sx * 0.18;
    box(armchair, piping, [0.012, 0.6, 0.012], [sx * 0.49, 0.98, -0.02], false).rotation.y = sx * 0.18;
  }
  const bk = box(armchair, velvet, [0.98, 1.0, 0.18], [0, 0.8, -0.37]); bk.rotation.x = -0.08;
  const bkRoll = cyl(armchair, velvet, 0.09, 0.09, 0.98, [0, 1.25, -0.42], 16); bkRoll.rotation.z = PI / 2;
  for (const y of [0.74, 0.94, 1.1]) for (const x of [-0.2, 0, 0.2]) ball(armchair, piping, 0.017, [x, y, -0.275 - (y - 0.7) * 0.0], [1, 1, 0.6]);
  box(armchair, piping, [0.6, 0.014, 0.014], [0, 0.5, -0.28], false);
  armchair.userData = { seatTop: 0.44, backTop: 1.3, armTop: 0.71 };

  // ---- Posy's red step stool at (1.40,0,-1.50), 0.36 x 0.28 x 0.22; local +z = front (south)
  const stool = group(room, [1.5, 0, -1.6]);
  const stoolRed = std('#d83a40', { roughness: 0.55 });
  box(stool, stoolRed, [0.36, 0.04, 0.28], [0, 0.2, 0]); box(stool, piping, [0.37, 0.01, 0.29], [0, 0.222, 0], false);
  for (const sx of [-1, 1]) { box(stool, stoolRed, [0.03, 0.18, 0.26], [sx * 0.14, 0.09, 0]); box(stool, piping, [0.034, 0.02, 0.27], [sx * 0.14, 0.01, 0], false); }
  box(stool, stoolRed, [0.26, 0.03, 0.03], [0, 0.07, 0.0]);
  for (const sx of [-1, 1]) ball(stool, piping, 0.02, [sx * 0.158, 0.1, 0.0], [0.4, 1, 1]);
  stool.userData = { top: 0.22 };

  // ---- cuckoo clock, centre (0.15,1.62,-2.99), 0.40 x 0.55, faces south (+z). local y 0 = centre, wall at local z -0.03
  const clock = group(room, [0.15, 1.62, -2.99]);
  const clockWood = std('#6e4a32', { roughness: 0.6 }); const clockRoof = std('#8a3d30', { roughness: 0.6 });
  box(clock, darkWood, [0.3, 0.3, 0.03], [0, 0.03, -0.015], false);
  box(clock, clockWood, [0.34, 0.27, 0.14], [0, 0.035, 0.07]);
  const rShape = new THREE.Shape(); rShape.moveTo(-0.2, 0); rShape.lineTo(0.2, 0); rShape.lineTo(0, 0.115); rShape.closePath();
  const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 0.19, bevelEnabled: false }); const roofMesh = put(clock, new THREE.Mesh(rGeo, clockRoof), [0, 0.17, -0.01]);
  box(clock, std('#f6f1e8', { roughness: 0.9 }), [0.34, 0.025, 0.2], [0, 0.178, 0.09], false);
  ball(clock, M.brass, 0.014, [0, 0.29, 0.1]);
  const dialTex = canvas(256, 256, (g) => { g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(128, 128, 126, 0, PI * 2); g.fill(); g.strokeStyle = '#3a2a20'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.lineWidth = i % 3 ? 5 : 11; const r0 = i % 3 ? 100 : 90; g.beginPath(); g.moveTo(128 + sin(a) * r0, 128 - cos(a) * r0); g.lineTo(128 + sin(a) * 116, 128 - cos(a) * 116); g.stroke(); } }, [1, 1]);
  const dial = put(clock, new THREE.Mesh(new THREE.CircleGeometry(0.07, 36), std('#ffffff', { map: dialTex, roughness: 0.7 })), [0, -0.015, 0.1405], false);
  ring(clock, M.brass, 0.072, 0.007, [0, -0.015, 0.142]);
  const hourHand = group(clock, [0, -0.015, 0.145]); box(hourHand, M.black, [0.011, 0.04, 0.004], [0, 0.02, 0], false);
  const minHand = group(clock, [0, -0.015, 0.149]); box(minHand, M.black, [0.007, 0.062, 0.004], [0, 0.031, 0], false);
  ball(clock, M.brass, 0.008, [0, -0.015, 0.152]);
  box(clock, M.black, [0.075, 0.085, 0.01], [0, 0.11, 0.139], false);
  const doorL = group(clock, [-0.0375, 0.11, 0.144]); box(doorL, clockWood, [0.0375, 0.085, 0.008], [0.019, 0, 0], false);
  const doorR = group(clock, [0.0375, 0.11, 0.144]); box(doorR, clockWood, [0.0375, 0.085, 0.008], [-0.019, 0, 0], false);
  const bird = group(clock, [0, 0.0675, 0.05]);
  const yel = std('#f2b632', { roughness: 0.6 });
  box(bird, clockWood, [0.04, 0.006, 0.12], [0, -0.003, -0.02], false);
  ball(bird, yel, 0.02, [0, 0.022, 0], [1, 1.1, 1.6]); ball(bird, yel, 0.014, [0, 0.043, 0.02]);
  put(bird, new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.02, 8), std('#e5791f')), [0, 0.042, 0.04], false).rotation.x = PI / 2;
  box(bird, std('#d9902a'), [0.018, 0.004, 0.034], [0, 0.026, -0.04], false).rotation.x = 0.35;
  for (const sx of [-1, 1]) { ball(bird, M.black, 0.003, [sx * 0.009, 0.047, 0.03]); ball(bird, std('#d9902a'), 0.012, [sx * 0.018, 0.024, -0.005], [0.35, 0.8, 1.4]); }
  bird.visible = false;
  for (const sx of [-1, 1]) { cyl(clock, M.brass, 0.0018, 0.0018, 0.13, [sx * 0.09, -0.17, 0.05], 5); const w = ball(clock, std('#7a5a3a', { roughness: 0.8 }), 0.026, [sx * 0.09, -0.245, 0.05], [0.7, 1.5, 0.7]); void w; }
  const pend = group(clock, [0, -0.105, 0.06]); box(pend, M.brass, [0.004, 0.12, 0.003], [0, -0.06, 0], false); cyl(pend, M.brass, 0.03, 0.03, 0.006, [0, -0.145, 0], 24).rotation.x = PI / 2;
  const clockApi = {
    /** hour 0-12, minute 0-60 (fractions fine); hands are clockwise as seen from the south */
    setTime(h, m) { minHand.rotation.z = -(m / 60) * PI * 2; hourHand.rotation.z = -(((h % 12) + m / 60) / 12) * PI * 2; },
    /** pendulum swing as a function of song time (period 1.2 s, +-0.3 rad) */
    pendulum(t) { pend.rotation.z = 0.3 * sin(t * PI * 2 / 1.2); },
    /** k 0..1 how far the bird is out (0 = hidden, doors shut), bow 0..1 nods the bird forward */
    bird(k, bow = 0) { const open = min(1, k * 6); doorL.rotation.y = -open * 1.7; doorR.rotation.y = open * 1.7; bird.visible = k > 0.02; bird.position.z = 0.05 + 0.165 * k; bird.rotation.x = bow * 0.7; },
    /** everything in one call: `cuckoo` undefined = cuckooAt(t); a number = bird k; {k, bow} = explicit */
    set(t, cuckoo) { const c = cuckoo === undefined ? cuckooAt(t) : typeof cuckoo === 'number' ? { k: cuckoo, bow: 0 } : cuckoo; const ct = clockTime(t); this.setTime(ct.h, ct.m); this.pendulum(t); this.bird(c.k, c.bow || 0); },
  };
  Object.assign(clock, clockApi);
  clock.userData = { birdWorldHint: 'clock.bird group is clock.children; use clock.localToWorld' };
  clockApi.setTime.call(clock, 11, 55); clock.bird(0);
  void roofMesh; void dial;

  // ---- four graded stockings on the mantel hooks (y 1.62, z -2.34); toe points east (+x); each group's origin IS the hook, rotation.z swings it
  const STOCK = [
    { name: 'posy', x: 1.7, len: 0.18, kind: 'snow', base: '#8cc6f2' },
    { name: 'susy', x: 2.1, len: 0.3, kind: 'heart', base: '#f58ab8' },
    { name: 'nelly', x: 2.5, len: 0.38, kind: 'star', base: '#b79be6' },
    { name: 'johnny', x: 2.9, len: 0.46, kind: 'stripe', base: '#35a56a' },
  ];
  const motif = (g, kind, base, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s); g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; const c = s / 2;
    if (kind === 'snow') { g.lineWidth = s * 0.05; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * PI / 3; g.beginPath(); g.moveTo(c + cos(a) * s * 0.34, c + sin(a) * s * 0.34); g.lineTo(c - cos(a) * s * 0.34, c - sin(a) * s * 0.34); g.stroke(); } g.lineWidth = s * 0.03; for (let i = 0; i < 6; i++) { const a = i * PI / 3; const bx = c + cos(a) * s * 0.2; const by = c + sin(a) * s * 0.2; for (const d of [-0.7, 0.7]) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + cos(a + d) * s * 0.1, by + sin(a + d) * s * 0.1); g.stroke(); } } }
    else if (kind === 'heart') { g.beginPath(); g.moveTo(c, c + s * 0.3); g.bezierCurveTo(c - s * 0.42, c + s * 0.02, c - s * 0.22, c - s * 0.3, c, c - s * 0.1); g.bezierCurveTo(c + s * 0.22, c - s * 0.3, c + s * 0.42, c + s * 0.02, c, c + s * 0.3); g.fill(); }
    else if (kind === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5; const k = i % 2 ? s * 0.12 : s * 0.3; g[i ? 'lineTo' : 'moveTo'](c + cos(a) * k, c + sin(a) * k); } g.closePath(); g.fill(); }
    else if (kind === 'stripe') { g.fillStyle = '#f6f1e8'; g.fillRect(0, 0, s, s * 0.45); }
    else if (kind === 'paw') { g.fillStyle = '#f6f1e8'; g.fillRect(0, 0, s, s); g.fillStyle = '#e48aa6'; g.beginPath(); g.ellipse(c, c + s * 0.12, s * 0.2, s * 0.16, 0, 0, PI * 2); g.fill(); for (const [dx, dy] of [[-0.22, -0.12], [-0.08, -0.26], [0.08, -0.26], [0.22, -0.12]]) { g.beginPath(); g.ellipse(c + dx * s, c + dy * s + s * 0.05, s * 0.07, s * 0.09, 0, 0, PI * 2); g.fill(); } }
  };
  const makeStocking = (parent, pos, len, kind, base) => {
    const w = 0.045 + 0.27 * len; const hw = w / 2; const fh = 0.62 * w; const fl = 0.55 * w + 0.03 + 0.1 * len; const a = len - fh; const th = 0.04 + 0.07 * len;
    const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, -a); s.bezierCurveTo(hw + fl * 0.55, -a, hw + fl, -a - fh * 0.12, hw + fl, -a - fh * 0.55); s.bezierCurveTo(hw + fl, -len, hw + fl * 0.5, -len, hw - fh * 0.2, -len); s.quadraticCurveTo(-hw, -len, -hw, -len + fh * 0.5); s.lineTo(-hw, 0);
    const bt = th * 0.3; const geo = new THREE.ExtrudeGeometry(s, { depth: th * 0.4, bevelEnabled: true, bevelThickness: bt, bevelSize: bt * 0.8, bevelSegments: 3, curveSegments: 16 }); geo.translate(0, 0, -th * 0.2);
    const tile = w * 0.8; const tex = canvas(128, 128, (g) => motif(g, kind, base, 128), [1 / tile, 1 / tile]);
    const g = group(parent, pos); const body = put(g, new THREE.Mesh(geo, std('#ffffff', { map: tex, roughness: 1 })), [0, 0, 0]); void body;
    const cuffH = 0.04 + 0.06 * len; const fur = std('#f7f3ea', { roughness: 1 });
    put(g, new THREE.Mesh(new THREE.BoxGeometry(w + 0.024, cuffH, th + 0.03), fur), [0, -cuffH / 2 + 0.004, 0]);
    for (let i = 0; i < 5; i++) ball(g, fur, cuffH * 0.46, [-hw - 0.004 + i * (w + 0.008) / 4, 0.004, 0], [1, 0.8, (th + 0.03) / (cuffH * 0.92)]);
    const toeR = fh * 0.42; ball(g, fur, toeR, [hw + fl - toeR * 0.55, -len + fh * 0.5, 0], [1, 1, (th * 1.1) / (toeR * 2)]);
    ball(g, fur, toeR * 0.9, [-hw + toeR * 0.6, -len + toeR * 0.8, 0], [1, 0.9, (th * 1.1) / (toeR * 1.8)]);
    const lp = put(g, new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 14), std('#c8323a', { roughness: 0.7 })), [-hw * 0.7, 0.02, 0], false); lp.rotation.y = PI / 2;
    g.userData = { len, width: w, toeLocal: V(hw + fl, -len + fh * 0.5, 0) };
    return g;
  };
  const stockings = STOCK.map((d) => { const g = makeStocking(room, [d.x, 1.62, -2.34], d.len, d.kind, d.base); g.userData.name = d.name; return g; });
  for (const d of STOCK) { box(room, M.brass, [0.012, 0.012, 0.05], [d.x - 0.063, 1.628, -2.365], false); ball(room, M.brass, 0.014, [d.x - 0.063, 1.64, -2.34]); }
  const stockingToe = (i, out = V()) => { const g = stockings[i]; g.updateWorldMatrix(true, false); return g.localToWorld(out.copy(g.userData.toeLocal)); };
  // paw stocking low on the tree (optional, cut first)
  const pawStocking = makeStocking(room, [3.0, 0.8, -1.02], 0.14, 'paw', '#f6f1e8'); pawStocking.rotation.y = 0.35;
  ball(room, M.brass, 0.014, [3.0, 0.82, -1.02]);

  // ---- the nest: floor cushion centre (1.70,0,-0.25) 2.4 x 0.8, seat 0.14; striped bolster along the south edge, top 0.42
  const nest = group(room, [1.7, 0, -0.25]);
  const rr2 = new THREE.Shape(); { const w = 2.4; const d = 0.8; const r2 = 0.2; rr2.moveTo(-w / 2 + r2, -d / 2); rr2.lineTo(w / 2 - r2, -d / 2); rr2.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r2); rr2.lineTo(w / 2, d / 2 - r2); rr2.quadraticCurveTo(w / 2, d / 2, w / 2 - r2, d / 2); rr2.lineTo(-w / 2 + r2, d / 2); rr2.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r2); rr2.lineTo(-w / 2, -d / 2 + r2); rr2.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r2, -d / 2); }
  const cGeo = new THREE.ExtrudeGeometry(rr2, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 4, curveSegments: 10 }); cGeo.translate(0, 0, 0.02); cGeo.rotateX(-PI / 2);
  const quilt = canvas(128, 128, (g) => { g.fillStyle = '#e9e4f3'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#b6aad6'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 64); g.lineTo(64, 0); g.lineTo(128, 64); g.lineTo(64, 128); g.closePath(); g.stroke(); g.fillStyle = '#c5d9ef'; g.beginPath(); g.arc(64, 64, 10, 0, PI * 2); g.fill(); }, [5, 5]);
  put(nest, new THREE.Mesh(cGeo, std('#ffffff', { map: quilt, roughness: 1 })), [0, 0, 0]);
  const bTex = canvas(128, 128, (g) => { g.fillStyle = '#bcd7ee'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f6f1e8'; g.fillRect(0, 0, 64, 128); }, [5, 1]);
  const bolster = put(nest, new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 28), std('#ffffff', { map: bTex, roughness: 1 })), [0, 0.28, 0.24]); bolster.rotation.z = PI / 2;
  for (const sx of [-1, 1]) { ball(nest, std('#bcd7ee', { roughness: 1 }), 0.14, [sx * 1.1, 0.28, 0.24], [0.45, 1, 1]); ball(nest, M.red, 0.022, [sx * 1.15, 0.28, 0.24]); }
  nest.userData = { seatTop: 0.14, bolsterTop: 0.42, size: [2.4, 0.8] };

  // ---- pet basket (-0.30,0,-2.50) r 0.32 with a red cushion; the pets lie inside it
  const basket = group(room, [-0.3, 0, -2.5]);
  const weave = canvas(128, 64, (g) => { g.fillStyle = '#d6b87a'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#a98a4e'; g.lineWidth = 3; for (let y = 0; y < 64; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); for (let x = (y / 8 % 2) * 8; x < 128; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8); g.stroke(); } } }, [6, 1.4]);
  put(basket, new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.2, 36, 1, true), std('#ffffff', { map: weave, roughness: 0.9, side: THREE.DoubleSide })), [0, 0.1, 0]);
  cyl(basket, std('#c9a766', { roughness: 0.9 }), 0.27, 0.27, 0.02, [0, 0.01, 0], 30);
  ring(basket, std('#c9a766', { roughness: 0.8 }), 0.32, 0.022, [0, 0.2, 0], PI / 2);
  const cushion = cyl(basket, std('#d6333b', { roughness: 1 }), 0.26, 0.255, 0.07, [0, 0.06, 0], 30); void cushion;
  ball(basket, std('#d6333b', { roughness: 1 }), 0.25, [0, 0.095, 0], [1, 0.16, 1]); ring(basket, piping, 0.255, 0.008, [0, 0.082, 0], PI / 2);
  ball(basket, piping, 0.014, [0, 0.112, 0], [1, 0.5, 1]);
  basket.userData = { radius: 0.32, cushionTop: 0.11 };

  // ---- sooty bootprints: flat dark boot soles, hidden until placed. placePrint(i, x, z, heading[, y]); heading is the walking direction as rotation.y (+z forward)
  const sootMat = new THREE.MeshBasicMaterial({ color: '#15110f', transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const sole = new THREE.ShapeGeometry((() => { const sh = new THREE.Shape(); sh.absellipse(0, -0.075, 0.06, 0.105, 0, PI * 2, false, 0); return sh; })(), 20); sole.rotateX(-PI / 2);
  const heelG = new THREE.ShapeGeometry((() => { const sh = new THREE.Shape(); sh.absellipse(0, 0.115, 0.05, 0.05, 0, PI * 2, false, 0); return sh; })(), 16); heelG.rotateX(-PI / 2);
  const bootprints = Array.from({ length: 40 }, () => { const g = new THREE.Group(); const a = new THREE.Mesh(sole, sootMat); const b = new THREE.Mesh(heelG, sootMat); a.renderOrder = b.renderOrder = 3; g.add(a, b); g.visible = false; room.add(g); return g; });
  const placePrint = (i, x, z, heading, y = 0.012) => { const p = bootprints[i]; if (!p) return null; p.position.set(x, y, z); p.rotation.set(0, heading, 0); p.visible = true; return p; };
  const hidePrints = () => { for (const p of bootprints) p.visible = false; };

  // ---- the bedroom behind the doorway at (-2.45,-1.6): framed opening, ceiling, lit by a bedside lamp and a pale light
  const trimW = std('#f4f6f8', { roughness: 0.6 });
  for (const z of [-2.03, -1.18]) box(room, trimW, [0.14, 1.9, 0.06], [-2.45, 0.95, z + (z < -1.5 ? 0.03 : -0.03)], false);
  box(room, trimW, [0.14, 0.07, 0.97], [-2.45, 1.865, -1.605], false);
  box(room, M.pale, [1.95, 0.06, 6.0], [-3.425, 2.43, 0], false);
  box(room, std('#ffffff', { map: canvas(128, 128, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#bcd7ee' : '#f1ece4'; g.fillRect(i * 32, j * 32, 32, 32); } }, [1, 1.4]), roughness: 1 }), [0.72, 0.025, 0.95], [-3.9, 0.625, -1.0], false);
  const bedside = group(room, [-3.55, 0, -2.78]); box(bedside, M.pale, [0.4, 0.42, 0.36], [0, 0.21, 0]); box(bedside, M.red, [0.42, 0.03, 0.38], [0, 0.435, 0], false);
  cyl(bedside, M.brass, 0.012, 0.02, 0.1, [0, 0.5, 0], 8); put(bedside, new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 20, 1, true), std('#fff4dc', { roughness: 0.9, emissive: '#6a5a3c', side: THREE.DoubleSide })), [0, 0.6, 0], false); ball(bedside, glowMat('#fff0d0', 2.4), 0.03, [0, 0.57, 0]);
  const bedRug = put(room, new THREE.Mesh(new THREE.CircleGeometry(0.55, 40), std('#9fd6c4', { roughness: 1 })), [-3.2, 0.012, -0.3], false); bedRug.rotation.x = -PI / 2;
  box(room, M.beam, [0.5, 0.4, 0.04], [-3.4, 1.55, -3.01], false); box(room, std('#a9c9e8'), [0.42, 0.32, 0.01], [-3.4, 1.55, -2.985], false);
  ball(room, glowMat('#fff0d0', 2.4), 0.03, [-3.55, 0.57 + 0.0, -2.78]);

  // ---- moon / sun light shafts through the two front windows (additive, fade to the floor); st.shafts scales them (0 = off)
  const shafts = [];
  const shaftDir = V(0.58, 0.45, 0.58).normalize().negate();
  for (const [x, sill] of [[0.6, 0.56], [2.8, 0.72]]) {
    const pts = []; const col = [];
    const corners = [[x - 0.43, 1.75], [x + 0.43, 1.75], [x - 0.43, sill + 0.03], [x + 0.43, sill + 0.03]];
    const hit = ([cx, cy]) => { const s = cy / -shaftDir.y; return [cx + shaftDir.x * s, 0.01, 3.0 + shaftDir.z * s]; };
    const A0 = [corners[0][0], corners[0][1], 3.0]; const A1 = [corners[1][0], corners[1][1], 3.0]; const B0 = hit(corners[0]); const B1 = hit(corners[1]); const C0 = [corners[2][0], corners[2][1], 3.0]; const C1 = [corners[3][0], corners[3][1], 3.0]; const D0 = hit(corners[2]); const D1 = hit(corners[3]);
    const quad = (p, q, r, s, cp, cr) => { pts.push(...p, ...q, ...r, ...q, ...s, ...r); col.push(cp, cp, cp, cp, cp, cp, cp, cp, cp, cp, cp, cp, cr, cr, cr, cp, cp, cp, cr, cr, cr, cr, cr, cr); };
    void quad;
    // sheet 1: window top edge to the floor where the top ray lands; sheet 2: the floor pool between the top and bottom rays
    const push = (v, k) => { pts.push(...v); col.push(k, k, k); };
    for (const [a, b, c, d] of [[A0, A1, B0, B1]]) { push(a, 1); push(b, 1); push(c, 0); push(b, 1); push(d, 0); push(c, 0); }
    for (const [a, b, c, d] of [[D0, D1, B0, B1]]) { push(a, 0.8); push(b, 0.8); push(c, 0.8); push(b, 0.8); push(d, 0.8); push(c, 0.8); }
    void C0; void C1;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#e8eeff', vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.frustumCulled = false; m.renderOrder = 5; m.visible = false; room.add(m); shafts.push(m);
  }

  // ---------------- front yard
  const rack = group(root, [1.55, 0, 3.7]);
  for (const x of [-0.36, 0.36]) box(rack, M.beam, [0.06, 0.9, 0.4], [x, 0.45, 0]);
  const log = (parent, pos, seed) => { const g = group(parent, pos); const rr = 0.055 + rnd(seed)() * 0.02; cyl(g, std('#d9d6cd'), rr, rr, 0.38, [0, 0, 0], 9).rotation.x = PI / 2; for (const s of [-1, 1]) cyl(g, M.pale, rr * 0.86, rr * 0.86, 0.012, [0, 0, s * 0.19], 9).rotation.x = PI / 2; return g; };
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) log(rack, [-0.27 + i * 0.135 + (row % 2) * 0.03, 0.08 + row * 0.115, 0], row * 9 + i);
  const armful = group(root); for (let i = 0; i < 4; i++) { const l = log(armful, [0, (i > 1 ? 0.1 : 0), (i % 2) * 0.11], i + 3); l.rotation.y = PI / 2; }
  const sled = group(root, [-3.1, 0, 3.58], 0.05); for (const x of [-0.2, 0.2]) { box(sled, M.iron, [0.025, 0.02, 1.3], [x, 0.02, 0.2]); box(sled, M.beam, [0.045, 0.95, 0.045], [x, 0.47, -0.15]).rotation.x = -0.1; } box(sled, M.beam, [0.46, 0.04, 0.3], [0, 0.42, 0.1]); box(sled, M.beam, [0.5, 0.04, 0.04], [0, 0.93, -0.2]);
  const sheaf = group(root, [-3.0, 0, 6.0]); cyl(sheaf, M.beam, 0.03, 0.04, 1.8, [0, 0.9, 0], 8); const sq = rnd(5);
  for (let i = 0; i < 120; i++) { const a = sq() * 6.3; const s = box(sheaf, M.straw, [0.008, 0.42, 0.008], [cos(a) * 0.06, 1.8 + sq() * 0.1, sin(a) * 0.06]); s.rotation.set(sin(a) * (0.35 + sq() * 0.5), 0, -cos(a) * (0.35 + sq() * 0.5)); }
  cyl(sheaf, M.red, 0.07, 0.07, 0.06, [0, 1.72, 0], 12);
  // woodshed, open at the front
  const shed = group(root, [6.2, 0, 1.5], -0.5);
  for (const x of [-1.45, 1.45]) box(shed, M.weathered, [0.1, 2.0, 2.0], [x, 1.0, 0]);
  box(shed, M.weathered, [3.0, 1.8, 0.1], [0, 0.9, -1.0]);
  const sr = group(shed, [0, 2.15, 0]); sr.rotation.x = -0.16; box(sr, M.roofDark, [3.4, 0.08, 2.5], [0, 0, 0]); box(sr, M.snow, [3.3, 0.16, 2.4], [0, 0.12, 0]);
  for (let row = 0; row < 8; row++) for (let i = 0; i < 15; i++) log(shed, [-1.3 + i * 0.175, 0.09 + row * 0.14, -0.7], row * 31 + i);
  for (const x of [1.75, 1.95]) { const s = box(shed, M.red, [0.07, 1.8, 0.025], [x - 0.3, 0.9, 1.05]); s.rotation.z = 0.08; }

  // ---------------- Christmas colour on our house
  const string = (parent, x0, x1, y, z, sag, step, rr, skip) => { for (let x = x0, i = 0; x <= x1; x += step, i++) { if (skip && x > skip[0] && x < skip[1]) continue; const u = ((x - x0) % (step * 5)) / (step * 5); const yy = y - sag * sin(PI * u); ball(parent, M.black, rr * 0.45, [x, yy + rr * 0.9, z]); ball(parent, xmas[i % 4], rr, [x, yy, z], [1, 1.35, 1]); } };
  string(house, -4.75, 4.75, 2.49, 3.72, 0.08, 0.24, 0.042);
  string(house, -4.75, 4.75, TOP - 0.12, 0.08, 0.04, 0.3, 0.036);
  for (const x of [-4.95, 4.95]) for (let i = 0; i <= 14; i++) { const u = i / 14; ball(house, xmas[i % 4], 0.045, [x, 2.55 + (TOP - 2.55) * u + 0.04, 3.62 - 3.67 * u], [1, 1.3, 1]); }
  const shutter = std('#ffffff', { map: courses('#2f9a62', 'rgba(0,30,15,0.5)', 5, 72) });
  for (const [x, y0, y1] of [[0.6, 0.56, 1.77], [2.8, 0.72, 1.77]]) for (const sx of [-1, 1]) { box(house, shutter, [0.24, y1 - y0, 0.05], [x + sx * 0.66, (y0 + y1) / 2, FRONT + 0.12]); ball(house, M.white, 0.04, [x + sx * 0.66, (y0 + y1) / 2, FRONT + 0.15], [1, 1, 0.3]); }
  const snowman = group(root, [6.7, 0, 4.9], -0.35);
  ball(snowman, M.snow, 0.36, [0, 0.32, 0]); ball(snowman, M.snow, 0.26, [0, 0.76, 0]); ball(snowman, M.snow, 0.19, [0, 1.1, 0]);
  for (const sx of [-1, 1]) ball(snowman, M.black, 0.026, [sx * 0.07, 1.15, 0.17]);
  const nose = put(snowman, new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 10), std('#f07d1e')), [0, 1.09, 0.24]); nose.rotation.x = PI / 2;
  for (let i = -2; i <= 2; i++) ball(snowman, M.black, 0.014, [i * 0.035, 1.03 + i * i * 0.007, 0.175]);
  const muffler = put(snowman, new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 24), M.red), [0, 0.95, 0]); muffler.rotation.x = PI / 2;
  box(snowman, M.red, [0.09, 0.28, 0.04], [0.11, 0.8, 0.22]).rotation.z = 0.2;
  cyl(snowman, M.green, 0.17, 0.17, 0.03, [0, 1.26, 0]); cyl(snowman, M.green, 0.11, 0.12, 0.17, [0, 1.35, 0]);
  for (let i = 0; i < 3; i++) ball(snowman, M.black, 0.022, [0, 0.68 + i * 0.09, 0.255]);

  // ---------------- the hamlet: six more buildings, none alike
  const wm = (wall, roof) => ({ wall, roof, snow: M.snow, trim: M.trim });
  // store house: two storeys of white clapboard, low roof, brick chimney, shop window
  const store = group(root, [13.5, 0, 15.5]);
  const rosa = std('#ffffff', { map: courses('#f3b6c6', 'rgba(130,60,90,0.4)', 7, 4) });
  box(store, rosa, [7, 5.6, 5.2], [0, 2.8, 0]);
  gable(store, wm(rosa, M.roofDark), 7, 5.2, 5.6, 6.4, 0.35);
  for (const x of [-2.2, 0, 2.2]) windowAt(store, M, [x, 4.2, -2.63], 0.9, 1.1, PI, x ? '#2b3444' : '#fff0d8', x ? 1 : 0.8);
  windowAt(store, M, [-1.5, 1.35, -2.63], 2.3, 1.3, PI); for (let i = 0; i < 5; i++) ball(store, std('#c79a62'), 0.14, [-2.4 + i * 0.45, 0.85, -2.72], [1.4, 0.8, 0.8]);
  box(store, M.green, [1.0, 2.15, 0.08], [1.9, 1.08, -2.64]); box(store, M.green, [2.6, 0.34, 0.1], [-1.5, 2.35, -2.68]);
  for (const z of [-1.4, 1.2]) windowAt(store, M, [-3.53, 4.2, z], 0.8, 1.0, -PI / 2, '#2b3444', 1);
  box(store, M.brick, [0.8, 1.7, 0.8], [1.5, 6.55, 0]); box(store, M.snow, [0.86, 0.09, 0.86], [1.5, 7.44, 0], false); box(store, M.black, [0.45, 0.02, 0.45], [1.5, 7.5, 0], false);
  // boathouse: red ochre boards, steep slate roof, doors to the water, jetty and rowboat
  const boat = group(root, [-9.5, 0, 15.6], PI / 2);
  box(boat, M.ochreRed, [5.4, 2.4, 3.6], [0, 1.2, 0]);
  gable(boat, wm(M.ochreRed, M.slate), 5.4, 3.6, 2.4, 5.0, 0.3);
  for (const z of [-0.62, 0.62]) { box(boat, M.weathered, [0.08, 2.0, 1.2], [-2.74, 1.0, z]); box(boat, M.trim, [0.1, 0.08, 1.2], [-2.76, 1.6, z]); }
  windowAt(boat, M, [0.6, 1.4, 1.83], 0.55, 0.55, 0, '#2b3444', 1);
  for (let i = 0; i < 10; i++) box(root, M.weathered, [1.3, 0.07, 0.38], [-9.5, -0.12, 18.6 + i * 0.42]);
  for (let i = 0; i < 4; i++) for (const x of [-10.1, -8.9]) cyl(root, M.bark, 0.07, 0.07, 0.8, [x, -0.45, 18.7 + i * 1.25], 8);
  const rowboat = group(root, [-6.6, 0.55, 16.6], 0.25);
  const hull = put(rowboat, new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12, 0, PI * 2, 0, PI / 2), std('#ffffff', { map: courses('#3c5e57', 'rgba(0,0,0,0.6)', 6, 22) })), [0, 0, 0]); hull.scale.set(3.0, 0.75, 1.1);
  box(rowboat, M.trim, [2.8, 0.05, 0.07], [0, 0.38, 0]); for (const x of [-0.8, 0.8]) box(rowboat, M.beam, [0.08, 0.55, 1.1], [x, -0.28, 0]);
  // farmhouse up the hill: ochre logs, tiled roof, glassed porch
  const farm = group(root, [-15, 5.5, -11], 0.35);
  box(farm, M.ochre, [9, 4.6, 5.6], [0, 1.9, 0]);
  gable(farm, wm(M.ochre, std('#6a3b34')), 9, 5.6, 4.2, 6.6, 0.45);
  for (const x of [-3.2, -1.2, 1.2, 3.2]) for (const y of [1.1, 3.1]) windowAt(farm, M, [x, y, 2.83], 0.8, 1.0, 0, (x < 0) === (y > 2) ? '#fff0d8' : '#2b3444', 0.9);
  const porch = group(farm, [0.2, 0, 3.55]); box(porch, M.trim, [2.0, 0.5, 1.4], [0, 0.25, 0]); windowAt(porch, M, [0, 1.25, 0.7], 1.85, 1.5); for (const s of [-1, 1]) windowAt(porch, M, [s, 1.25, 0], 1.3, 1.5, s * PI / 2); box(porch, M.roofDark, [2.4, 0.1, 1.8], [0, 2.12, 0]).rotation.x = 0.14; box(porch, M.snow, [2.3, 0.12, 1.7], [0, 2.22, 0], false).rotation.x = 0.14;
  box(farm, M.brick, [0.6, 1.2, 0.6], [-2, 6.6, 0]);
  // goat barn: dry stone and turf
  const barn = group(root, [9.5, 3.2, -7.5], -0.4);
  box(barn, M.dry, [5, 2.4, 3.6], [0, 0.9, 0]);
  gable(barn, wm(M.dry, std('#4a3a26', { roughness: 1 })), 5, 3.6, 2.1, 3.0, 0.3);
  box(barn, M.weathered, [0.9, 1.5, 0.08], [-1.2, 0.75, 1.84]); box(barn, M.black, [0.4, 0.4, 0.06], [1.3, 1.2, 1.83], false);
  // chapel on the headland: white wood, dark roof, steep tower
  const chapel = group(root, [43, 4, 31], -0.7);
  box(chapel, M.clap, [7, 4, 4.4], [0, 2, 0]); gable(chapel, wm(M.clap, M.roofDark), 7, 4.4, 4, 6.4, 0.3);
  box(chapel, M.clap, [2.2, 7.4, 2.2], [-4.2, 3.7, 0]); put(chapel, new THREE.Mesh(new THREE.ConeGeometry(1.7, 6.2, 4), M.roofDark), [-4.2, 10.5, 0]).rotation.y = PI / 4; ball(chapel, M.brass, 0.18, [-4.2, 13.8, 0]);
  for (const x of [-1.8, 0.2, 2.2]) windowAt(chapel, M, [x, 2.0, 2.23], 0.7, 1.8, 0, '#fff0d8', 1.4);
  windowAt(chapel, M, [-5.33, 5.6, 0], 0.7, 1.2, -PI / 2, '#fff0d8', 1.8); windowAt(chapel, M, [-4.2, 5.6, 1.13], 0.7, 1.2, 0, '#fff0d8', 1.8);

  // ---------------- trees: every one its own
  spruce(root, M, [7.4, 1.7, -1.6], 9.0, 101, 1.15);
  bareTree(root, M, [5.0, 0, 5.6], 3.4, 102, { spread: 0.85, bark: M.appleBark, lean: 0.12, fruit: { mat: M.apple, r: 0.045 } });
  bareTree(root, M, [-4.4, 0, 6.8], 4.2, 103, { spread: 0.45, bark: M.rowanBark, fruit: { mat: M.berry, r: 0.03, cluster: 7 } });
  pine(root, M, [10.2, 3.2, -4.8], 10, 0.12, 104);
  const juniper = (pos, rr, seed) => { for (let i = 0; i < 7; i++) { const k = rnd(seed + i); const m = put(root, new THREE.Mesh(lumpy(rr * (0.35 + k() * 0.25), seed + i, 2), M.needle2), [pos[0] + (k() - 0.5) * rr, pos[1] + rr * 0.3 + k() * rr * 0.7, pos[2] + (k() - 0.5) * rr * 0.8]); m.scale.y = 1.5; } const s = put(root, new THREE.Mesh(lumpy(rr * 0.4, seed, 2), M.snow), [pos[0], pos[1] + rr * 1.4, pos[2]], false); s.scale.y = 0.35; };
  juniper([4.4, 0, -6.6], 0.8, 105); juniper([-9.5, 2.4, -7.5], 1.0, 130); juniper([13, 3.6, -4], 1.2, 140); juniper([-17, 4.5, -4], 1.4, 150);
  for (const [x, z, h, ln, s] of [[-18, 16.4, 6, -0.25, 106], [-13.6, 17, 7, 0.1, 107], [-5.4, 17.2, 5.4, 0.3, 108]]) bareTree(root, M, [x, -0.1, z], h, s, { spread: 0.3, bark: M.alderBark, lean: ln, load: false });
  const hillY = (x, z) => (z < -17 ? 7.8 : x < -9 ? 4.4 : x > 9 ? 3.4 : 3.4);
  const fq = rnd(200);
  for (let i = 0; i < 46; i++) {
    const side = fq(); let x; let z;
    if (side < 0.5) { x = -22 + fq() * 44; z = -13 - fq() * 14; } else if (side < 0.75) { x = -30 + fq() * 12; z = -10 + fq() * 18; } else { x = 14 + fq() * 14; z = -9 + fq() * 16; }
    if (x < -9 && x > -21 && z > -17) { z -= 8; }
    const h = 3 + fq() * 4.5;
    if (i % 3 === 2) spruce(root, M, [x, hillY(x, z) - 0.8, z], h * 0.8, 300 + i, 0.6 + fq() * 0.5).rotation.z = (fq() - 0.5) * 0.08; else pine(root, M, [x, hillY(x, z) - 0.9, z], h, (fq() - 0.5) * 0.7, 300 + i);
  }

  // a dark spruce wood close behind the house, so the white roof stands out against it
  for (let i = 0; i < 17; i++) { const k = rnd(900 + i); spruce(root, M, [-10.4 + i * 1.3 + (k() - 0.5) * 0.5, -0.1, -7.6 - (i % 3) * 0.9 - k() * 0.5], 5.6 + k() * 2.2 + (i % 3) * 0.6, 900 + i, 0.8 + k() * 0.25); }
  for (const [x0, x1, y, z] of [[10.2, 16.8, 5.5, 12.7]]) string(root, x0, x1, y, z, 0.2, 0.42, 0.07);
  // ---------------- v4 yard: nothing empty
  const flat = (mat, rx, rz, pos, y) => { const m = put(root, new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat), [pos[0], y, pos[1]], false); m.rotation.x = -PI / 2; m.scale.set(rx, rz, 1); return m; };
  flat(std('#a8d8ee', { roughness: 0.15, metalness: 0.2 }), 1.7, 1.1, [-1.0, 10.0], 0.012);
  for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2; const m = put(root, new THREE.Mesh(lumpy(0.17, 500 + i, 2), M.snow), [-1.0 + cos(a) * 1.78, 0.02, 10.0 + sin(a) * 1.18]); m.scale.y = 0.5; }
  for (let i = 0; i < 12; i++) { const a = 2.2 + i * 0.11; const x = -1.0 + cos(a) * 1.85; const z = 10.0 + sin(a) * 1.25; cyl(root, M.straw, 0.008, 0.01, 0.5 + (i % 3) * 0.1, [x, 0.27, z], 6); cyl(root, M.leather, 0.025, 0.025, 0.13, [x, 0.5 + (i % 3) * 0.06, z], 8); }
  for (const [x, z, c] of [[-0.5, 9.8, M.red], [-1.45, 10.3, M.green]]) { const d = group(root, [x, 0.02, z], x * 2); ball(d, c, 0.13, [0, 0.1, 0], [1, 0.8, 1.35]); ball(d, c, 0.08, [0, 0.22, 0.13]); ball(d, M.straw, 0.03, [0, 0.21, 0.21], [1.2, 0.6, 1.4]); for (const sx of [-1, 1]) ball(d, M.black, 0.012, [sx * 0.03, 0.245, 0.19]); }
  const bench = group(root, [-3.0, 0, 10.6], 1.2); box(bench, M.red, [1.1, 0.06, 0.34], [0, 0.4, 0]); box(bench, M.red, [1.1, 0.22, 0.05], [0, 0.66, -0.17]); for (const x of [-0.45, 0.45]) { box(bench, M.beam, [0.06, 0.4, 0.3], [x, 0.2, 0]); box(bench, M.beam, [0.05, 0.38, 0.05], [x, 0.6, -0.18]); } box(bench, M.snow, [1.05, 0.04, 0.14], [0, 0.78, -0.17]);
  const well = group(root, [8.2, 0, 8.2], -0.4);
  put(well, new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.7, 28, 1, true), std('#ffffff', { map: stones('#9a968e', 51), side: THREE.DoubleSide, roughness: 0.95 })), [0, 0.35, 0]);
  const rim = put(well, new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 32), M.snow), [0, 0.71, 0]); rim.rotation.x = PI / 2;
  flat(std('#2c4378'), 0.5, 0.5, [8.2, 8.2], 0.45);
  for (const x of [-0.55, 0.55]) box(well, M.beam, [0.09, 1.6, 0.09], [x, 0.8, 0]);
  gable(group(well, [0, 0, 0]), { wall: M.red, roof: M.red, snow: M.snow, trim: M.trim }, 1.2, 0.9, 1.55, 2.0, 0.15);
  cyl(well, M.beam, 0.04, 0.04, 1.1, [0, 1.35, 0], 8).rotation.z = PI / 2; cyl(well, M.straw, 0.006, 0.006, 0.4, [0, 1.12, 0], 5); cyl(well, M.pale, 0.12, 0.09, 0.17, [0, 0.86, 0], 14);
  wreathAt(well, [0, 1.55, 0.5], 0, 0.14);
  // pink blossom trees, each its own shape, snow resting on the blossom
  const pink = ['#f6a3c8', '#fbc3da', '#ee86b6'].map((c) => std(c, { roughness: 0.9, emissive: new THREE.Color(c).multiplyScalar(0.12) }));
  const blossom = (pos, h, wide, seed, tall) => {
    const g = group(root, pos); const k = rnd(seed);
    g.add(limb([[0, 0, 0, h * 0.045], [h * 0.03, h * 0.32, 0, h * 0.03], [-h * 0.02, h * 0.55, h * 0.02, h * 0.016]], M.appleBark, 9, 6));
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + k(); g.add(limb([[h * 0.01, h * (0.34 + i * 0.04), 0, h * 0.014], [cos(a) * wide * 0.65, h * (0.62 + k() * 0.1), sin(a) * wide * 0.65, h * 0.005]], M.appleBark, 6, 3)); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4; const f = (i + 0.5) / 26; const rr = wide * Math.sqrt(f) * (0.9 + k() * 0.2); const y = h * (0.68 + (1 - f) * (tall ? 0.28 : 0.2) + (k() - 0.5) * 0.12); const m = put(g, new THREE.Mesh(lumpy(wide * (0.26 + k() * 0.1), seed + i, 2), pink[i % 3]), [cos(a) * rr, y, sin(a) * rr]); m.scale.y = 0.78; if (i % 4 === 0) { const s = put(g, new THREE.Mesh(lumpy(wide * 0.17, seed + i, 2), M.snow), [cos(a) * rr, y + wide * 0.22, sin(a) * rr], false); s.scale.y = 0.4; } }
  };
  blossom([-7.6, 0, 7.4], 4.0, 1.3, 610, true); blossom([8.2, 0, 6.0], 3.0, 1.55, 640, false); blossom([-0.6, 0, -7.0], 3.1, 1.15, 670, true); blossom([-6.0, 0, 10.0], 2.6, 1.0, 690, false);
  // autumn leaves still on the rowan and the apple tree, and fallen on the snow
  const leafC = ['#e88a2c', '#f2b632', '#d9552b'].map((c) => std(c, { roughness: 0.9, side: THREE.DoubleSide }));
  const lq = rnd(808); const disc = new THREE.CircleGeometry(0.075, 7);
  for (const [x, y, z, rx, ry, n] of [[-4.4, 2.7, 6.8, 1.0, 0.9, 150], [5.0, 2.3, 5.6, 1.0, 0.6, 90]]) for (let i = 0; i < n; i++) { const a = lq() * 6.3; const b = (lq() - 0.5) * 2; const rr = Math.sqrt(1 - b * b) * rx * lq() ** 0.3; const m = put(root, new THREE.Mesh(disc, leafC[i % 3]), [x + cos(a) * rr, y + b * ry, z + sin(a) * rr], false); m.rotation.set(lq() * 3, lq() * 3, lq() * 3); }
  for (const [x, z, n, y] of [[-4.4, 6.8, 90, 0], [5.0, 5.6, 60, 0], [-7.6, 7.4, 40, 0], [8.2, 6.0, 40, 0], [-0.6, -7.0, 50, 0]]) for (let i = 0; i < n; i++) { const a = lq() * 6.3; const rr = lq() * 1.5; const m = put(root, new THREE.Mesh(disc, y || x < -7 || x > 8 ? pink[i % 3] : leafC[i % 3]), [x + cos(a) * rr, y + 0.012 + lq() * 0.006, z + sin(a) * rr], false); m.rotation.x = -PI / 2; m.scale.setScalar(0.7); }
  const pumpkin = (x, z, rr) => { const g = group(root, [x, 0, z]); const pm = std('#f08a1e', { roughness: 0.55 }); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; ball(g, pm, rr * 0.68, [cos(a) * rr * 0.4, rr * 0.7, sin(a) * rr * 0.4], [0.9, 1.05, 0.9]); } cyl(g, M.green, rr * 0.08, rr * 0.13, rr * 0.4, [0, rr * 1.45, 0], 7); const s = ball(g, M.snow, rr * 0.5, [0, rr * 1.35, 0], [1, 0.25, 1]); void s; };
  pumpkin(-1.0, 3.5, 0.18); pumpkin(-0.7, 3.62, 0.12); pumpkin(-0.45, 3.45, 0.15); pumpkin(4.4, 4.6, 0.2); pumpkin(4.75, 4.45, 0.13);
  const candy = (x, z, y = 0) => { const g = group(root, [x, y, z]); cyl(g, M.white, 0.035, 0.035, 0.6, [0, 0.3, 0], 10); for (let i = 0; i < 4; i++) cyl(g, M.red, 0.037, 0.037, 0.065, [0, 0.1 + i * 0.14, 0], 10); put(g, new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.035, 8, 18, PI), M.red), [0.09, 0.6, 0]); };
  for (const x of [-2.6, -3.4, -4.2, -5.0]) candy(x, 5.0);
  for (const [x, y, z] of [[-5.7, 0, 2.4], [-4.6, 0, 9.2], [7.3, 0, 11.2]]) { cyl(root, M.iron, 0.025, 0.035, 0.85, [x, y + 0.42, z], 8); ball(root, glowMat('#ffe9c4', 2.2), 0.075, [x, y + 0.93, z], [1, 1.25, 1]); cyl(root, M.red, 0.03, 0.11, 0.07, [x, y + 1.06, z], 12); }
  // a red post box and a little gift sledge by the pond
  const post = group(root, [7.6, 0, 6.8], 0.2); cyl(post, M.red, 0.18, 0.18, 0.85, [0, 0.42, 0], 20); ball(post, M.red, 0.19, [0, 0.86, 0], [1, 0.55, 1]); box(post, M.black, [0.16, 0.025, 0.02], [0, 0.66, 0.18]); ball(post, M.snow, 0.16, [0, 0.96, 0], [1, 0.3, 1]);

  const gate = group(root);
  box(root, M.snow, [3.4, 0.04, 1.2], [-3.6, 0.01, 4.0], false);

  // sleigh tracks that stay on the roof after the landing
  const tracks = group(root);
  const trackMat = std('#b9c4d6', { roughness: 0.95 });
  const skid = new THREE.CatmullRomCurve3([V(1.4, TOP, -0.4), V(0.7, TOP, -1.0), V(0.0, TOP, -1.45), V(-0.6, TOP, -1.6)]);
  const marks = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40; const p = skid.getPoint(u); const t = skid.getTangent(u); const side = V(-t.z, 0, t.x).normalize();
    for (const s of [-0.46, 0.46]) { const m = box(tracks, trackMat, [0.07, 0.006, 0.1], [p.x + side.x * s, TOP + 0.004, p.z + side.z * s], false); m.rotation.y = Math.atan2(t.x, t.z); marks.push([m, u]); }
    if (i % 4 === 1) { const h = ball(tracks, trackMat, 0.055, [p.x + t.x * 1.6 + side.x * 0.2 * (i % 8 === 1 ? 1 : -1), TOP + 0.003, p.z + t.z * 1.6 + side.z * 0.2], [1, 0.08, 1.2]); marks.push([h, u]); }
  }

  const grooves = [];
  for (let z = 15.6; z >= 10.6; z -= 0.1) for (const x of [1.29, 2.21]) { const m = box(root, trackMat, [0.07, 0.006, 0.11], [x, 0.008, z], false); grooves.push([m, z]); }
  // ================================================================ the sleigh (local: +z forward, floor 0.38)
  const sleigh = group(root);
  const paint = new THREE.MeshPhysicalMaterial({ color: '#d2232e', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const cream = std('#e6b94c', { roughness: 0.3, metalness: 0.8 }); const scrollBlue = std('#e6b94c', { roughness: 0.3, metalness: 0.8 });
  box(sleigh, paint, [1.1, 0.07, 1.9], [0, 0.345, -0.1]);
  const side = new THREE.Shape(); side.moveTo(-1.1, 0); side.lineTo(0.75, 0); side.quadraticCurveTo(1.08, 0.05, 1.12, 0.58); side.quadraticCurveTo(1.0, 0.42, 0.72, 0.3); side.quadraticCurveTo(0.2, 0.18, -0.2, 0.26); side.quadraticCurveTo(-0.62, 0.34, -0.72, 0.66); side.quadraticCurveTo(-0.86, 0.9, -1.12, 0.86); side.quadraticCurveTo(-1.0, 0.5, -1.1, 0);
  const door4 = new THREE.Shape(); door4.moveTo(-1.1, 0); door4.lineTo(0.75, 0); door4.quadraticCurveTo(1.08, 0.05, 1.12, 0.58); door4.quadraticCurveTo(1.0, 0.42, 0.72, 0.3); door4.lineTo(0.44, 0.24); door4.quadraticCurveTo(0.38, 0.02, 0.3, 0.02); door4.lineTo(-0.18, 0.02); door4.quadraticCurveTo(-0.26, 0.02, -0.3, 0.26); door4.quadraticCurveTo(-0.62, 0.34, -0.72, 0.66); door4.quadraticCurveTo(-0.86, 0.9, -1.12, 0.86); door4.quadraticCurveTo(-1.0, 0.5, -1.1, 0);
  for (const s of [-1, 1]) {
    const w = put(sleigh, new THREE.Mesh(new THREE.ExtrudeGeometry(door4, { depth: 0.055, bevelEnabled: false, curveSegments: 20 }), paint), [s * 0.55 + 0.028, 0.36, 0]); w.rotation.y = -PI / 2;
    for (const [z, y, rr, m] of [[-0.8, 0.72, 0.13, cream], [-0.45, 0.55, 0.08, scrollBlue], [0.8, 0.52, 0.1, cream]]) { const sc = put(sleigh, new THREE.Mesh(new THREE.TorusGeometry(rr, 0.014, 6, 28, PI * 1.55), m), [s * 0.585, y, z]); sc.rotation.y = PI / 2; sc.rotation.z = 0.6; }
    // iron runner with its bentwood curl
    sleigh.add(limb([[s * 0.5, 0.035, -1.2, 0.022], [s * 0.5, 0.03, 0.6, 0.022], [s * 0.5, 0.12, 1.12, 0.022], [s * 0.5, 0.42, 1.28, 0.022], [s * 0.5, 0.58, 1.1, 0.018], [s * 0.5, 0.47, 0.98, 0.014]], M.iron, 8, 8));
    for (const z of [-0.75, 0.0, 0.65]) cyl(sleigh, M.iron, 0.018, 0.018, 0.33, [s * 0.5, 0.19, z], 8);
  }
  box(sleigh, paint, [1.1, 0.5, 0.055], [0, 0.62, -1.08]).rotation.x = -0.12;
  box(sleigh, paint, [1.1, 0.3, 0.055], [0, 0.53, 0.85]).rotation.x = 0.3;
  box(sleigh, paint, [1.1, 0.045, 0.045], [0, 1.05, 0.92]);
  for (const x of [-0.5, 0.5]) box(sleigh, paint, [0.04, 0.4, 0.04], [x, 0.85, 0.92]);
  box(sleigh, paint, [1.02, 0.34, 0.46], [0, 0.55, -0.78]);
  box(sleigh, M.wool, [0.96, 0.09, 0.44], [0, 0.755, -0.76]); box(sleigh, M.wool, [0.9, 0.42, 0.07], [0, 1.0, -1.02]).rotation.x = -0.14;
  box(sleigh, std('#41527a', { roughness: 1 }), [0.5, 0.2, 0.4], [-0.25, 0.5, -0.3]);
  // steps: tread tops 0.13 and 0.26, the floor 0.38; both sides
  for (const m of [1, -1]) {
    for (const [x, top] of [[0.95, 0.13], [0.73, 0.26]]) { box(sleigh, paint, [0.22, 0.045, 0.62], [m * x, top - 0.022, 0.07]); box(sleigh, cream, [0.025, 0.018, 0.62], [m * (x + 0.105), top - 0.005, 0.07]); cyl(sleigh, M.iron, 0.014, 0.014, 0.26, [m * (x - 0.08), top + 0.04, -0.22], 6).rotation.z = m * 0.7; }
    for (const z of [-0.25, 0.39]) sleigh.add(limb([[m * 1.04, 0.1, z, 0.018], [m * 1.02, 0.62, z, 0.018], [m * 0.78, 0.82, z, 0.018], [m * 0.58, 0.86, z, 0.018], [m * 0.57, 0.45, z, 0.018]], scrollBlue, 8, 8));
  }
  const lanternAt = (parent) => { const g = group(parent); cyl(g, M.iron, 0.05, 0.06, 0.02, [0, -0.07, 0]); cyl(g, M.iron, 0.02, 0.065, 0.045, [0, 0.085, 0]); ball(g, glowMat('#ffe9c9', 2.6), 0.042, [0, 0, 0], [1, 1.3, 1]); for (let i = 0; i < 4; i++) box(g, M.iron, [0.008, 0.15, 0.008], [cos(i * PI / 2) * 0.052, 0.005, sin(i * PI / 2) * 0.052], false); const h = put(g, new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.006, 6, 16, PI), M.iron), [0, 0.11, 0]); void h; return g; };
  const sleighLantern = lanternAt(sleigh); sleighLantern.position.set(-0.45, 1.17, 0.92);
  const lantern = lanternAt(root);
  // reins and traces
  const rope = (len, rr, mat) => { const m = put(root, new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 1, 6), mat), [0, 0, 0], false); return m; };
  const lines = [rope(1, 0.012, M.leather), rope(1, 0.012, M.leather), rope(1, 0.012, M.leather), rope(1, 0.012, M.leather)];

  // ================================================================ hand props
  // an open sack of red cloth, brimming with presents
  const sack = group(root);
  const sackCloth = std('#b3252f', { roughness: 1, side: THREE.DoubleSide });
  const sg = lumpy(0.29, 81, 3); const body = put(sack, new THREE.Mesh(sg, sackCloth), [0, 0.28, 0]); body.scale.set(1.0, 1.02, 0.95);
  put(sack, new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.17, 0.17, 24, 1, true), sackCloth), [0, 0.53, 0]);
  const lip = put(sack, new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.032, 10, 32), M.white), [0, 0.615, 0]); lip.rotation.x = PI / 2;
  const wrap = (parent, w, h, d, color, ribbon) => {
    const m = std(color, { roughness: 0.45 }); const rib = std(ribbon, { roughness: 0.35 });
    box(parent, m, [w, h, d], [0, 0, 0]); box(parent, rib, [w + 0.008, h + 0.008, 0.032], [0, 0, 0]); box(parent, rib, [0.032, h + 0.01, d + 0.008], [0, 0, 0]);
    for (const sx of [-1, 1]) { const loop = put(parent, new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 8, 18), rib), [sx * 0.03, h / 2 + 0.025, 0]); loop.rotation.z = sx * 0.8; }
    ball(parent, rib, 0.018, [0, h / 2 + 0.012, 0]);
  };
  for (const [x, y, z, w, h, d, c, r, a, b] of [[-0.13, 0.6, -0.08, 0.13, 0.15, 0.13, '#3a6fd8', '#ffd23f', 0.5, 0.3], [0.12, 0.6, 0.11, 0.12, 0.17, 0.12, '#f3c13a', '#d42b34', -0.4, -0.25], [0.02, 0.56, 0.02, 0.2, 0.14, 0.18, '#7a4fc0', '#ffffff', 0.9, 0.1]]) { const p = group(sack, [x, y, z], a); p.rotation.z = b; wrap(p, w, h, d, c, r); }
  // the four presents with a name on them, each in its owner's colour
  const presents = [[0.21, 0.17, 0.2, '#f2645a', '#ffffff'], [0.2, 0.19, 0.18, '#2f9a62', '#ffd23f'], [0.34, 0.13, 0.16, '#2d7f96', '#f6ecd2']].map(([w, h, d, c, r]) => { const p = group(root); wrap(p, w, h, d, c, r); return p; });
  const hat = group(root); const hatRed = std('#c92f3a', { roughness: 0.45 }); const hatRib = std('#2f7a52', { roughness: 0.4 });
  cyl(hat, hatRed, 0.125, 0.125, 0.13, [0, 0, 0], 32); cyl(hat, hatRed, 0.134, 0.134, 0.035, [0, 0.07, 0], 32); box(hat, hatRib, [0.272, 0.012, 0.036], [0, 0.092, 0]); box(hat, hatRib, [0.036, 0.012, 0.272], [0, 0.092, 0]);
  for (const sx of [-1, 1]) { const loop = put(hat, new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 18), hatRib), [sx * 0.033, 0.12, 0]); loop.rotation.z = sx * 0.8; }
  presents.push(hat);
  const gifts = group(root);
  for (const [x, z, w, h, d, m, rib, a] of [[0, 0, 0.28, 0.2, 0.24, M.blue, M.white, 0.2], [0.3, 0.12, 0.18, 0.3, 0.18, M.red, M.straw, -0.4], [-0.28, 0.16, 0.22, 0.13, 0.3, M.green, M.red, 0.7]]) { const g = group(gifts, [x, 0, z], a); box(g, m, [w, h, d], [0, h / 2, 0]); box(g, rib, [w + 0.006, h + 0.006, 0.035], [0, h / 2, 0]); box(g, rib, [0.035, h + 0.008, d + 0.006], [0, h / 2, 0]); }
  const toySled = group(gifts, [0.05, 0, 0.42], 0.6); for (const x of [-0.08, 0.08]) box(toySled, M.red, [0.018, 0.03, 0.34], [x, 0.02, 0]); box(toySled, M.pale, [0.2, 0.02, 0.26], [0, 0.07, 0]);
  const toyDeer = group(root);

  const wood = std('#b9926a', { roughness: 0.6 });
  toyDeer.add(limb([[0, 0.075, -0.05, 0.026], [0, 0.078, 0.045, 0.03]], wood, 10, 3));
  for (const x of [-0.018, 0.018]) for (const z of [-0.045, 0.04]) cyl(toyDeer, wood, 0.008, 0.008, 0.065, [x, 0.032, z], 8);
  toyDeer.add(limb([[0, 0.09, 0.045, 0.016], [0, 0.135, 0.07, 0.013]], wood, 8, 3)); toyDeer.add(limb([[0, 0.14, 0.065, 0.018], [0, 0.132, 0.11, 0.01]], wood, 8, 3));
  for (const s of [-1, 1]) toyDeer.add(limb([[s * 0.008, 0.155, 0.065, 0.004], [s * 0.032, 0.185, 0.05, 0.004], [s * 0.034, 0.21, 0.072, 0.003]], M.beam, 6, 3));
  const scarf = put(toyDeer, new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 16), M.red), [0, 0.108, 0.055], false); scarf.rotation.x = PI / 2 - 0.4;
  const carrot = group(root);
  const cr = put(carrot, new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.19, 12), std('#d9701f', { roughness: 0.6 })), [0, 0, 0.095]); cr.rotation.x = PI / 2;
  for (let i = 0; i < 5; i++) { const l = box(carrot, std('#4f7a35'), [0.007, 0.007, 0.09], [(i - 2) * 0.009, 0.008 * (i % 2), -0.04]); l.rotation.set(0.12 * (i % 3), (i - 2) * 0.2, 0); }
  const bell = group(root); const bb = put(bell, new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), M.brass), [0, 0, 0]); void bb; const loop = put(bell, new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 18), M.leather), [0, 0.065, 0]); box(bell, M.black, [0.06, 0.007, 0.008], [0, -0.02, 0.042], false); void loop;

  // ================================================================ light, snow, puffs
  const lamp = (color, intensity, dist, pos, parent = root) => { const l = new THREE.PointLight(color, intensity, dist, 1.6); l.position.set(...pos); parent.add(l); return l; };
  const L = {
    pendant: lamp('#fff4e8', 0.9, 4.5, [0.6, 1.82, -0.6]), tree: lamp('#fff6ec', 0.4, 2.6, [3.0, 1.75, -0.15]), star: lamp('#fff8f0', 0.55, 2.2, [0.6, 1.75, 2.75]), fill: lamp('#ffffff', 0, 3.0, [0, 1, 0]),
    bedroom: lamp('#f4f6ff', 0.7, 3.4, [-3.4, 1.5, -1.2]), window: lamp('#f2f2f0', 0, 3.4, [0.2, 1.55, 1.7]), door: lamp('#f0eeea', 0, 4.0, [-1.85, 1.5, 2.2]), shop: lamp('#f2eee6', 2.0, 7, [7.5, 1.6, 10.6]),
    hand: lamp('#fff4e8', 0.8, 3.5, [0, 0, 0]), sleigh: lamp('#fff4e8', 0.7, 3.5, [-0.45, 1.2, 1.0], sleigh),
  };
  const N = 2200; const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 6, 5), new THREE.MeshBasicMaterial({ color: '#e4ecfb', transparent: true, opacity: 0.85 }), N);
  flakes.frustumCulled = false; root.add(flakes);
  const seeds = Array.from({ length: N }, (_, i) => { const k = rnd(1000 + i * 13); k(); return [k() * 26 - 13, k() * 11, k() * 26 - 11, k() * 6.3]; });
  const puffTex = canvas(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const puffs = Array.from({ length: 48 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#e8f0ff', transparent: true, depthWrite: false })); s.visible = false; root.add(s); return s; });

  const waterNight = new THREE.Color('#2c4378'); const waterMorning = new THREE.Color('#79a6dc'); const snowNight = new THREE.Color('#0d1220'); const snowMorning = new THREE.Color('#2a2f3a');
  const m4 = new THREE.Matrix4(); const P = V();
  const indoors = (x, y, z) => x > -4.8 && x < 4.8 && z > -3.5 && z < 3.7 && y < TOP + 0.05;
  const update = (t, st) => {
    const ss = skyState(t); const U = sky.material.uniforms;
    U.uT.value = t; U.uA.value = st.aurora; U.uNight.value = ss.night; U.uMorning.value = ss.morning;
    [U.uHor, U.uMid, U.uZen].forEach((c, k) => c.value.setRGB(...[0, 1, 2].map((j) => SKY.dusk[k][j] * ss.dusk + SKY.night[k][j] * ss.night + SKY.morning[k][j] * ss.morning)));
    starMat.opacity = 0.85 * ss.night; moon.visible = moonHalo.visible = ss.night > 0.02; moonHalo.material.opacity = 0.5 * ss.night;
    sun.visible = sunHalo.visible = ss.morning > 0.01; sunHalo.material.opacity = 0.5 * ss.morning;
    water.material.color.lerpColors(waterNight, waterMorning, ss.morning);
    for (const r of ridgeMeshes) r.material.color.setRGB(1 + 0.3 * ss.morning, 1 + 0.35 * ss.morning, 1 + 0.5 * ss.morning);
    M.snow.emissive.lerpColors(snowNight, snowMorning, ss.morning);
    const shk = st.shafts === undefined ? 1 : st.shafts; const shO = shk * (0.16 * ss.night + 0.2 * ss.morning);
    for (const m of shafts) { m.visible = shO > 0.002; m.material.opacity = shO; m.material.color.set(ss.morning > 0.5 ? '#f4f6ff' : '#e8eeff'); }
    const n = floor(st.snow * N * (1 - 0.7 * ss.morning));
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      const x = s[0] + sin(t * 0.5 + s[3]) * 0.25 + 0.15 * sin(t * 0.11 + s[3] * 3); const y = ((s[1] - t * 0.42) % 11 + 11) % 11; const z = s[2] + cos(t * 0.4 + s[3]) * 0.2;
      const hide = i >= n || indoors(x, y, z) || (st.eye && st.eye.distanceToSquared(P.set(x, y, z)) < 7);
      m4.makeScale(hide ? 0 : 1, hide ? 0 : 1, hide ? 0 : 1); m4.setPosition(x, y, z); flakes.setMatrixAt(i, m4);
    }
    flakes.instanceMatrix.needsUpdate = true;
    puffs.forEach((s, i) => { const p = st.puffs[i]; s.visible = !!p; if (p) { s.position.copy(p.p); s.scale.setScalar(p.s); s.material.opacity = p.k; } });
    for (const [m, u] of marks) m.visible = u <= st.tracks;
    for (const m of [...bulbMats, ...xm]) m.emissiveIntensity = 2.0 * st.bulbs;
    door.rotation.y = st.door * 1.55; void gate;
    for (const [m, z] of grooves) m.visible = z >= st.yard;
  };

  gifts.visible = false; update(0, { aurora: 0, snow: 0, eye: null, puffs: [], tracks: 0, bulbs: 1, door: 0, yard: 0 });
  return {
    group: root, update, sleigh, sleighLantern, lantern, lines, sack, presents, gifts, toyDeer, carrot, bell, armful, lights: L,
    // ep 52 additions
    dawn, skyState, clockTime, cuckooAt, sky, sun, moon, stars: starMat, shafts, room,
    armchair, stool, clock, stockings, stockingToe, pawStocking, nest, basket, bootprints, placePrint, hidePrints, bedroomLight: L.bedroom,
  };
}
