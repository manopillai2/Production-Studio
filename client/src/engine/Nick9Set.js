// Episode 52 "Jolly Old Saint Nicholas": the Christmas Eve room, copied from Toy5Set.js (which stays untouched). Repainted powder blue / mint / pale ash, new armchair, stool, cuckoo clock, graded stockings, nest, pet basket, bootprints, sky states. See projects/ep52-jolly-old-saint-nicholas/set-notes.md.
// Axes: x east, y up, z south. Room x -2.45..4.34, z -3.06..3.2. Plan: projects/ep52-jolly-old-saint-nicholas/PLAN.md.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { limb } from './Toy5Deer.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildHouseExt, EXT_OBSTACLES, EXT, buildBedrooms, BED_OBSTACLES, BEDS } from './Nick9House.js'; // v3: the living room grows 4.1 m east (inner east wall x 4.30 -> 8.40)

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
// ------------------------------------------------------------------ v2 collision footprints for the clearance gate (world metres: x east, y up, z south)
// box: centre (cx,cz), w along local x, d along local z, rotated by yaw about y (three.js rotation.y); cyl: centre (cx,cz), radius r. y0..y1 = vertical extent.
// `use` marks furniture a character may sit on / climb / lie in (gate: allow contact there only). The car lane, the front-door leaf and animated leaves are NOT included.
const B = (name, cx, cz, w, d, y0, y1, yaw = 0, use = null) => { const o = { name, type: 'box', cx, cz, w, d, y0, y1, yaw }; if (use) o.use = use; return o; };
const C = (name, cx, cz, r, y0, y1, use = null) => { const o = { name, type: 'cyl', cx, cz, r, y0, y1 }; if (use) o.use = use; return o; };
const PRES = [[3.3, -0.62, 0.26, 0.24, 0.3, 0.2], [3.72, -0.55, 0.34, 0.3, -0.4, 0.3], [4.05, -0.92, 0.22, 0.22, 0.6, 0.4], [3.98, -1.55, 0.36, 0.3, 0.2, 0.22], [3.55, -1.82, 0.28, 0.24, -0.3, 0.26], [3.12, -1.62, 0.18, 0.18, 0.5, 0.18], [3.58, -0.36, 0.18, 0.18, 0.9, 0.15], [4.08, -0.45, 0.2, 0.2, -0.7, 0.2], [3.08, -1.2, 0.2, 0.2, 0.1, 0.14]];
// v3 (Santa helper): the armchair is no longer one solid box (a seated person was 'inside' it): cushion, two arm rolls, back and wings, in the chair's own frame (seat top 0.30, arm top 0.57, back top 1.16 after the 14 cm lowering)
const armchairBoxes = () => { const yw = -20 * PI / 180; const P = (lx, lz, w, d, y0, y1, n) => B(n ? 'armchair.' + n : 'armchair', 0.75 + lx * Math.cos(yw) + lz * Math.sin(yw), -1.95 - lx * Math.sin(yw) + lz * Math.cos(yw), w, d, y0, y1, yw, 'sit'); return [P(0, 0, 0.98, 0.92, 0, 0.18, ''), P(0, 0.07, 0.6, 0.72, 0.18, 0.30, 'cushion'), P(-0.4, 0, 0.22, 0.86, 0, 0.57, 'armL'), P(0.4, 0, 0.22, 0.86, 0, 0.57, 'armR'), P(0, -0.37, 0.98, 0.2, 0, 1.16, 'back'), P(-0.43, -0.2, 0.14, 0.38, 0.4, 1.14, 'wingL'), P(0.43, -0.2, 0.14, 0.38, 0.4, 1.14, 'wingR')]; };
export const OBSTACLES = [
  // house shell and partitions
  B('wall.west', -4.5, 0, 0.16, 6.5, 0, 2.6),
  B('wall.south.west', -3.4375, 3.18, 2.125, 0.22, 0, 2.6), B('wall.south.east', 1.5625, 3.18, 5.875, 0.22, 0, 2.6),
  B('partition.a', -2.45, -2.515, 0.12, 0.97, 0, 2.4), B('partition.b', -2.45, 0.395, 0.12, 3.15, 0, 2.4), B('partition.c', -2.45, 2.945, 0.12, 0.25, 0, 2.4), B('partition.kitchenBedroom', -3.465, 0.6, 1.93, 0.12, 0, 2.4),
  // main room
  ...armchairBoxes(), B('stool', 1.5, -1.6, 0.36, 0.28, 0, 0.22, 0, 'climb'),
  B('hearth.post.west', 1.575, -2.72, 0.25, 0.56, 0, 1.55), B('hearth.post.east', 3.025, -2.72, 0.25, 0.56, 0, 1.55), B('hearth.lintel', 2.3, -2.72, 1.7, 0.56, 1.15, 1.55), B('hearth.mantel', 2.3, -2.5, 1.9, 0.24, 1.55, 1.66),
  C('basket', -0.3, -2.5, 0.32, 0, 0.2, 'pet'), /* v4: rockingHorse and toyChest moved into the new bedrooms (BED_OBSTACLES) to free the entry door */
  B('cupboard', -2.15, 1.3, 0.45, 1.0, 0, 1.93), C('logBasket', 3.6, -2.68, 0.23, 0, 0.5), C('tree', 3.55, -0.30, 0.80, 0, 2.4),
  ...PRES.map(([x, z, w, d, a, h], i) => B('present.' + i, x, z + 0.85, w, d, 0, h, a)),
  B('hallBench', -0.70, 2.91, 0.9, 0.32, 0, 0.45, 0, 'sit'), B('bookcase', 4.17, 2.35, 0.26, 1.0, 0, 1.05),
  // kitchen
  B('stove', -4.05, 0.875, 0.5, 0.45, 0, 0.92), C('kitchenTable', -3.35, 2.05, 0.30, 0, 0.5), B('chair.nelly', -3.35, 1.45, 0.34, 0.34, 0, 0.66, 0, 'sit'), B('chair.second', -3.95, 2.05, 0.34, 0.34, 0, 0.66, 0, 'sit'),
  B('dresser', -4.23, 2.76, 0.40, 0.63, 0, 1.75), B('appleCrate', -3.45, 2.9, 0.4, 0.3, 0, 0.3),
  // bedroom
  B('bed', -3.9, -1.4, 0.8, 1.9, 0, 0.62, 0, 'lie'), B('bedside', -3.55, -2.78, 0.4, 0.36, 0, 0.45),
  // porch and front yard
  C('porch.post.west', -2.5, 4.3, 0.06, 0, 2.3), C('porch.post.east', -1.2, 4.3, 0.06, 0, 2.3), C('porch.bucket', -1.35, 4.1, 0.17, 0.1, 0.4),
  B('logRack', 1.55, 3.7, 0.78, 0.4, 0, 0.9), B('sled', -3.1, 3.78, 0.5, 1.3, 0, 0.95, 0.05), C('sheaf', -3.0, 6.0, 0.12, 0, 1.9), B('woodshed', 12.0, 3.4, 3.1, 2.1, 0, 2.3, -0.5),
  C('snowman.ours', 6.7, 4.9, 0.38, 0, 1.45), C('well', 8.2, 8.2, 0.62, 0, 2.0), C('postBox', 7.6, 6.8, 0.2, 0, 1.0),
  C('pumpkin.1', -0.7, 3.62, 0.2, 0, 0.35), C('pumpkin.2', -0.4, 3.75, 0.14, 0, 0.25), C('pumpkin.3', -0.1, 3.55, 0.17, 0, 0.3),
  ...[-2.6, -3.4, -4.2].map((x, i) => C('candyCane.' + i, x, 5.0, 0.06, 0, 0.7)),
  ...[[-5.7, 2.4], [7.3, 11.2]].map(([x, z], i) => C('gardenLamp.' + i, x, z, 0.05, 0, 1.1)),
  ...[5.6, 7.6, 9.6, 11.2].flatMap((z) => [C('stake.w' + z, -2.5, z, 0.04, 0, 0.75), C('stake.e' + z, -1.2, z, 0.04, 0, 0.75)]),
  C('pond.a', 1.6, 8.6, 1.3, 0, 0.1), C('pond.b', 2.2, 8.6, 1.3, 0, 0.1), C('pond.c', 2.8, 8.6, 1.3, 0, 0.1),
  C('apple.trunk', 5.0, 5.6, 0.15, 0, 3), C('rowan.trunk', -4.4, 6.8, 0.15, 0, 4), C('blossom.1', -7.6, 7.4, 0.12, 0, 4), C('blossom.2', 8.2, 6.0, 0.12, 0, 3), C('blossom.3', -0.6, -8.4, 0.12, 0, 3),
  C('spruce.east', 11.4, -2.2, 0.5, 0, 9), C('juniper.north', 4.4, -6.6, 0.8, 0, 1.6), B('woods.north', 0, -8.8, 21, 2.6, 0, 7),
  // Rose Cottage
  B('roseCottage', -8.0, -0.2, 3.3, 4.5, 0, 3.6), C('rose.pot.w', -9.3, 2.25, 0.15, 0, 0.4), C('rose.pot.e', -7.9, 2.25, 0.15, 0, 0.4),
  // Holly Lane: fence runs (pickets .72), gate posts, open gate leaf, lamp posts, village tree, sign
  B('fence.west', -9.5, 12.0, 0.6, 0.1, 0, 0.72), B('fence.mid', -5.225, 12.0, 5.55, 0.1, 0, 0.72), B('fence.east', 4.375, 12.0, 11.25, 0.1, 0, 0.72),
  C('gatepost.rose.w', -9.26, 12.0, 0.08, 0, 1.0), C('gatepost.rose.e', -7.94, 12.0, 0.08, 0, 1.0), C('gatepost.ours.w', -2.51, 12.0, 0.08, 0, 1.0), C('gatepost.ours.e', -1.19, 12.0, 0.08, 0, 1.0),
  B('gate.rose.leaf', -8.63, 12.0, 1.14, 0.06, 0, 0.72), B('gate.ours.leaf.open', -2.38, 11.43, 1.14, 0.06, 0, 0.72, 1.45),
  ...[[-5.0, 12.3], [1.2, 12.3], [7.5, 12.3], [-1.5, 15.3], [4.5, 15.3]].map(([x, z], i) => C('lampPost.' + i, x, z, 0.09, 0, 2.9)),
  C('villageTree', -10.0, 13.8, 1.7, 0, 5.4), C('streetSign', -6.5, 15.3, 0.05, 0, 2.4),
  // south side of the lane
  B('tomsHouse', -1.8, 17.7, 3.7, 4.3, 0, 5.4), C('snowman.tom', 1.8, 16.4, 0.38, 0, 1.45), C('spruce.tom', 1.1, 18.2, 0.5, 0, 2.8),
  B('bakery', 5.8, 17.5, 3.7, 3.9, 0, 4.7), B('toyShop', 13.5, 18.2, 7.0, 5.2, 0, 5.6), B('toyShop.bay', 12.0, 15.4, 2.4, 0.45, 0, 2.2),
  B('boathouse', -9.5, 19.6, 3.6, 5.4, 0, 5.0), B('rowboat', -6.6, 20.6, 3.0, 1.1, 0.1, 0.9, 0.25), C('alder.2', -13.6, 21, 0.2, 0, 7), C('alder.3', -5.4, 21.2, 0.2, 0, 5.4),
  // v3 (Nick9): the east extension and its furniture (Nick9House.js; the old east wall is now the pier 'wall.east.pier')
  ...EXT_OBSTACLES,
  // v4 (Nick9): the bedroom wing north of the house (entry door in the north wall, corridor, three bedrooms; Nick9House.js buildBedrooms)
  ...BED_OBSTACLES,
];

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
const ballGeo = new Map();
const ball = (parent, mat, r, pos, scale = [1, 1, 1]) => { const sg = r < 0.03 ? [8, 6] : r < 0.06 ? [12, 8] : [18, 12]; const key = `${r.toFixed(4)}|${sg[0]}`; let g = ballGeo.get(key); if (!g) { g = new THREE.SphereGeometry(r, sg[0], sg[1]); ballGeo.set(key, g); } const m = put(parent, new THREE.Mesh(g, mat), pos); m.scale.set(...scale); return m; };
const group = (parent, pos = [0, 0, 0], ry = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; parent.add(g); return g; };

function lumpy(radius, seed, detail = 3) {
  const g = new THREE.IcosahedronGeometry(radius, detail); const p = g.attributes.position; const r = rnd(seed);
  const a = r() * 9; const b = r() * 9;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); const k = 1 + 0.16 * sin(v.x / radius * 3.1 + a) * sin(v.z / radius * 2.7 + b) + 0.07 * sin(v.y / radius * 5 + a + v.x / radius * 4); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); const sm = mergeVertices(g, 1e-4); sm.computeVertexNormals(); return sm;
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
// ------------------------------------------------------------------ v4 soft cartoon conifers (all merged into a few meshes per world, see flushForest)
// layered tiers with a rounded, drooping scalloped rim, a smooth snow cap on the upper side of every tier, a slim trunk. One style for every spruce/pine of the outdoors.
let FOREST = null;
const FC = { a: new THREE.Color('#2b7d50'), b: new THREE.Color('#37925e'), under: new THREE.Color('#164a33'), pine: new THREE.Color('#2f7a54'), pine2: new THREE.Color('#3f8f5e') };
/** a lathe-like grid: profile(a) returns [[r,y],...] for angle a; seg angles, closed around, outward normals */
function ringGrid(seg, profile, flip = false) {
  const pos = []; const idx = []; let nP = 0;
  for (let i = 0; i < seg; i++) { const a = i / seg * PI * 2; const pr = profile(a); nP = pr.length; for (const [r, y] of pr) pos.push(cos(a) * r, y, sin(a) * r); }
  for (let i = 0; i < seg; i++) for (let j = 0; j < nP - 1; j++) {
    const a = i * nP + j; const b = ((i + 1) % seg) * nP + j; const c = ((i + 1) % seg) * nP + j + 1; const d = i * nP + j + 1;
    if (flip) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.nP = nP; return g;
}
/** one tier, unit radius/height scaled by R, H: rim at y 0, apex at y H. returns { needle (with colours), snow } */
function tierParts(R, H, seg, n, ph, rq, load, col, far = false) {
  const topY = (r) => H * (1 - r) ** 1.3;
  const wr = (a, r) => r * (1 + 0.075 * sin(n * a + ph) * r + 0.03 * sin((n * 2 + 1) * a + ph * 2) * r);
  const dy = (a, r) => -0.05 * H * max(0, sin(n * a + ph + 0.5)) * r * r;
  const TOP = far ? [0.97, 0.8, 0.58, 0.36, 0.14, 0] : [0.97, 0.9, 0.8, 0.68, 0.55, 0.42, 0.3, 0.18, 0.08, 0];
  const needle = ringGrid(seg, (a) => {
    const p = far ? [[0.03, 0.16 * H], [0.7, -0.03 * H], [0.98, -0.07 * H], [1.0, 0.0]] : [[0.03, 0.16 * H], [0.42, 0.04 * H], [0.8, -0.05 * H], [0.95, -0.075 * H], [1.0, -0.04 * H], [0.995, 0.0]];
    for (const r of TOP.slice(1)) p.push([r, topY(r)]);
    return p.map(([r, y]) => [wr(a, r) * R, y + dy(a, r)]);
  });
  const nn = needle.attributes.normal; const cs = []; const base = col;
  for (let i = 0; i < nn.count; i++) { const j = i % needle.userData.nP; const under = nn.getY(i) < 0.05; const t = j / (needle.userData.nP - 1); const c = under ? FC.under.clone().lerp(base, 0.25 + 0.2 * t) : base.clone().multiplyScalar(0.82 + 0.3 * t); cs.push(c.r, c.g, c.b); }
  needle.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  // snow cap: same warped surface, lifted along y, ends in a rounded wavy lip before the rim
  const reN = 0.12 + 0.55 * min(1.15, load); const e1 = rq() * 6; const e2 = rq() * 6;
  const SN = far ? [1, 0.8, 0.55, 0.3, 0.1, 0] : [1, 0.86, 0.7, 0.55, 0.4, 0.26, 0.14, 0.06, 0];
  const snow = ringGrid(seg, (a) => {
    const re = reN * (1 + 0.1 * sin(3 * a + e1) + 0.05 * sin(5 * a + e2));
    return SN.map((f, k) => { const r = re * f; const t = (0.045 + 0.05 * (1 - r)) * H * (k === 0 ? 0.25 : 1); return [wr(a, r) * R * (k === 0 ? 1.03 : 1), topY(r) + dy(a, r) + t - (k === 0 ? 0.02 * H : 0)]; });
  });
  return { needle, snow };
}
function makeConifer(pos, h, seed, o = {}) {
  if (!FOREST) return;
  const r = rnd(seed + 7); const pine = o.kind === 'pine'; const load = o.load ?? 1; const seg = o.seg || 18; const far = !!o.far;
  const n = o.tiers || Math.max(4, Math.min(7, Math.round(h * 0.85) + 2 - (pine ? 1 : 0)));
  const lean = o.lean || 0; const M4 = new THREE.Matrix4();
  const root = new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6.3, lean)), V(1, 1, 1));
  const y0 = h * (pine ? 0.3 : 0.13); const yTop = h * 0.97; const R0 = h * (pine ? 0.2 : 0.265) * (0.92 + r() * 0.16);
  const colA = pine ? FC.pine : FC.a; const colB = pine ? FC.pine2 : FC.b;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1); const y = y0 + (yTop - y0) * 0.78 * f ** 1.05; const R = R0 * (1 - 0.74 * f ** 0.9) * (0.93 + r() * 0.14) * (pine ? 0.9 + 0.2 * (i % 2) : 1);
    const H2 = i === n - 1 ? yTop - y + h * 0.02 : h * (pine ? 0.3 : 0.27) * (1 - 0.3 * f) + h * 0.06;
    const { needle, snow } = tierParts(R, H2, seg, 5 + (i % 2), r() * 6.3, r, load * (0.8 + 0.3 * r()) * (1 - 0.55 * f ** 1.3), (i % 2 ? colB : colA).clone().offsetHSL((r() - 0.5) * 0.015, 0, (r() - 0.5) * 0.04), far);
    const off = pine ? 0.07 * h * (r() - 0.5) : 0.012 * h * (r() - 0.5);
    M4.compose(V(off, y, pine ? 0.07 * h * (r() - 0.5) : off), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.07, r() * 6.3, (r() - 0.5) * 0.07)), V(1, 1, 1)); M4.premultiply(root);
    needle.applyMatrix4(M4); FOREST.needle.push(needle); if (load > 0.15) { snow.applyMatrix4(M4); FOREST.snow.push(snow); }
  }
  const tr = new THREE.CylinderGeometry(h * 0.006, h * 0.028, h * 0.9, 7, 1, true); tr.deleteAttribute('uv'); tr.translate(0, h * 0.45, 0); tr.applyMatrix4(root); FOREST.bark.push(tr);
  if (o.mound) { const m = new THREE.SphereGeometry(h * 0.16, 14, 8, 0, PI * 2, 0, PI / 2); m.deleteAttribute('uv'); m.scale(1, 0.32, 1); m.applyMatrix4(root); FOREST.snow.push(m); }
}
function flushForest(parent, mats) {
  if (!FOREST) return null; const F = FOREST; FOREST = null; const out = {};
  const mk = (list, mat, cast, key) => { if (!list.length) return; const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = cast; m.receiveShadow = false; m.name = 'forest.' + key; m.frustumCulled = false; parent.add(m); out[key] = m; for (const g of list) g.dispose(); };
  mk(F.needle, new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.95 }), true, 'needle');
  mk(F.snow, new THREE.MeshPhysicalMaterial({ color: '#eef0f7', roughness: 0.9, clearcoat: 0.2, clearcoatRoughness: 0.35, emissive: '#0d1220' }), false, 'snow');
  mk(F.bark, mats.pineBark, false, 'bark'); return out;
}
function spruce(parent, mats, pos, h, seed, load = 1, o = {}) { makeConifer(pos, h, seed, { kind: 'spruce', load, ...o }); }
function trunkTree(parent, mats, pos, segs, mat) { const g = group(parent, pos); for (const s of segs) g.add(limb(s, mat, 8, 4)); return g; }
function pine(parent, mats, pos, h, lean, seed, o = {}) { makeConifer(pos, h, seed, { kind: 'pine', lean: lean * 0.16, load: 0.85, ...o }); }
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

export function buildNick9() {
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
  box(ground, M.snow, [60, 1, 25.2], [0, -0.5, 9.4], false);
  const mound = (pos, r, scale, seed, mat = M.snow) => { const m = put(ground, new THREE.Mesh(lumpy(r, seed, 4), mat), pos, false); m.scale.set(...scale); return m; };
  mound([-14, 0, -12], 7, [1.4, 0.85, 1.1], 41); mound([14, 0, -11], 7, [1.2, 0.62, 1.0], 42); mound([0, 1.2, -20], 10, [2.4, 0.85, 0.9], 43);
  mound([13.6, 0, -3.5], 4, [0.9, 0.72, 1.3], 44); // v3: moved 2.1 m east and narrowed so the hill no longer pokes into the extended house mound([-11, 0, -4], 3.6, [1.0, 0.8, 1.2], 45); mound([22, 0, 2], 6, [1.2, 0.7, 1.4], 46); mound([-22, 0, 0], 7, [1.2, 0.8, 1.4], 47);
  mound([0, -2, -34], 18, [2.6, 0.9, 1], 48);
  // rocks along the shore and the chapel headland
  const r = rnd(77);
  for (let i = 0; i < 38; i++) { const x = -28 + i * 1.55 + r(); const m = put(ground, new THREE.Mesh(lumpy(0.3 + r() * 0.7, 100 + i, 2), M.granite), [x, -0.35, 21.6 + r() * 1.2]); m.scale.y = 0.55; if (r() > 0.4) mound([x, -0.1, 21.5], 0.35, [1.3, 0.4, 1], 200 + i); }
  mound([44, -1, 32], 7, [1.3, 0.75, 1], 51, M.granite); mound([44, 1.2, 32], 5.6, [1.3, 0.6, 1], 52);
  // dark fjord water with the moon's broken path across it
  const water = put(root, new THREE.Mesh(new THREE.PlaneGeometry(900, 600), new THREE.MeshBasicMaterial({ color: '#2c4378' })), [0, -0.62, 318], false);
  water.rotation.x = -PI / 2;
  const gq = rnd(66); const glint = new THREE.MeshBasicMaterial({ color: '#b9c8f4', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
  const dash = new THREE.PlaneGeometry(1, 1); dash.rotateX(-PI / 2);
  for (let k = 0; k < 520; k++) {
    const d = 22 + gq() ** 1.3 * 230; const spread = (gq() - 0.5) * (3 + d * 0.16);
    const m = new THREE.Mesh(dash, glint); m.position.set(d * 0.707 + spread * 0.707, -0.6, d * 0.707 - spread * 0.707); if (m.position.z < 25) continue;
    m.scale.set(0.5 + gq() * (1 + d * 0.012), 1, 0.05 + gq() * 0.09); root.add(m);
  }
  const ice = put(root, new THREE.Mesh(new THREE.PlaneGeometry(60, 2.6), std('#c2d0dc', { roughness: 0.35, transparent: true, opacity: 0.85 })), [0, -0.56, 23.4], false); ice.rotation.x = -PI / 2;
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
  const spans = [[-4.5, -3.85, 0, wallH], [-3.85, -3.05, 0, 0.56], [-3.85, -3.05, 1.77, wallH], [-3.05, -2.325, 0, wallH], [-2.325, -1.375, 2.0, wallH], [-1.375, 0.15, 0, wallH], [0.15, 1.05, 0, 0.56], [0.15, 1.05, 1.77, wallH], [1.05, 2.35, 0, wallH], [2.35, 3.25, 0, 0.72], [2.35, 3.25, 1.77, wallH], [3.25, 4.5, 0, wallH]];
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
  // v2: the front door is hinged on the EAST jamb (x -1.375) and swings inward (north); local x runs from the hinge toward the west, 0 .. -0.95
  const door = group(house, [-1.375, 0, FRONT - 0.02]);
  box(door, std('#ffffff', { map: courses('#2f9a62', 'rgba(0,30,15,0.6)', 6, 15, true) }), [0.95, 2.0, 0.07], [-0.475, 1.0, 0]);
  ball(door, M.iron, 0.035, [-0.84, 1.02, 0.06]); ball(door, M.iron, 0.035, [-0.84, 1.02, -0.06]);
  put(door, new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.075, 10, 28), M.needle2), [-0.475, 1.5, 0.08]); for (let i = 0; i < 9; i++) ball(door, i % 3 ? M.red : M.brass, 0.032, [-0.475 + cos(i * 0.7) * 0.23, 1.5 + sin(i * 0.7) * 0.23, 0.15]); for (const sx of [-1, 1]) { ball(door, M.red, 0.06, [-0.475 + sx * 0.07, 1.27, 0.14], [1.4, 0.8, 0.5]); box(door, M.red, [0.05, 0.17, 0.02], [-0.475 + sx * 0.05, 1.15, 0.13]).rotation.z = sx * 0.3; }
  for (const y of [0.35, 1.65]) box(door, M.iron, [0.16, 0.05, 0.02], [-0.06, y, 0.045], false);
  // gables, back wall, corner logs
  for (const x of [-4.5, 4.5]) {
    if (x > 0) box(house, M.tar, [0.14, 2.55, 2.0], [x, 1.275, -2.2]); // v3: only the pier z -3.2..-1.2 is left of the old east wall, the room continues east
    else for (const [z0, z1, y0, y1] of [[-3.2, -0.35, 0, 2.55], [0.35, 3.2, 0, 2.55], [-0.35, 0.35, 0, 0.56], [-0.35, 0.35, 1.77, 2.55]]) box(house, M.tar, [0.14, y1 - y0, z1 - z0], [x, (y0 + y1) / 2, (z0 + z1) / 2]);
    for (const z of (x > 0 ? [] : [-3.15, 3.2])) for (let y = 0.18; y < 2.6; y += 0.22) cyl(house, M.tar, 0.1, 0.1, 0.36, [x, y, z], 8).rotation.z = PI / 2; }
  box(house, M.tar, [2.14, 3.1, 0.1], [-3.43, 1.55, -3.28]); box(house, M.tar, [6.0, 3.1, 0.1], [1.5, 1.55, -3.28]); box(house, M.tar, [0.86, 1.15, 0.1], [-1.93, 2.525, -3.28]); /* v4: entry door gap x -2.36..-1.50, height 1.95 */
  // v5 roof: a real pitched house roof. Slate slopes, snow on the ridge deck and upper slopes, white bargeboards, gable walls following the shape
  const slate = std('#ffffff', { map: courses('#46647a', 'rgba(14,28,42,0.85)', 9, 41), roughness: 0.75 });
  const EAVE_F = [3.62, 2.55]; const DECK_F = [-0.05, TOP]; const DECK_B = [-2.25, TOP]; const EAVE_B = [-3.62, 3.1]; // [z, y]
  const roofStrip = (a, b, thick, below, mat, width, from = 0, to = 1, x = 0, cast = true) => {
    const dz = b[0] - a[0]; const dy = b[1] - a[1]; const len = hypot(dz, dy); const ang = Math.atan2(dy, dz);
    const mid = (from + to) / 2; const nz = -dy / len; const ny = dz / len; const flip = ny < 0 ? -1 : 1;
    const m = box(house, mat, [width, thick, len * (to - from)], [x, a[1] + dy * mid - flip * ny * (below + thick / 2), a[0] + dz * mid - flip * nz * (below + thick / 2)], cast);
    m.rotation.x = -(dz < 0 ? Math.atan2(-dy, -dz) : ang); return m;
  };
  box(house, M.beam, [9.4 + EXT, 0.14, 2.2], [EXT / 2, TOP - 0.34, -1.15]);
  box(house, M.snow, [9.7 + EXT, 0.2, 2.2], [EXT / 2, TOP - 0.1, -1.15]);
  for (const [top, low, snowTo] of [[DECK_F, EAVE_F, 0.46], [DECK_B, EAVE_B, 0.6]]) {
    roofStrip(top, low, 0.14, 0.1, slate, 9.7 + EXT, 0, 1, EXT / 2);
    roofStrip(top, low, 0.13, -0.01, M.snow, 9.72 + EXT, 0, snowTo, EXT / 2);
    const q = rnd(top === DECK_F ? 61 : 62);
    for (let x = -4.7; x <= 4.7 + EXT; x += 0.34) {
      const u = snowTo + (q() - 0.5) * 0.07;
      ball(house, M.snow, 0.2 + q() * 0.05, [x, top[1] + (low[1] - top[1]) * u + 0.02, top[0] + (low[0] - top[0]) * u], [1.05, 0.34, 0.8]);
    }
  }
  for (const z of [-0.05, -2.25]) cyl(house, M.snow, 0.11, 0.11, 9.7 + EXT, [EXT / 2, TOP - 0.1, z], 12).rotation.z = PI / 2;
  for (const x of [-4.88, 4.88 + EXT]) {
    for (const [a, b] of [[EAVE_F, DECK_F], [DECK_F, DECK_B], [DECK_B, EAVE_B]]) roofStrip(a, b, 0.24, -0.03, M.trim, 0.1, 0, 1, x);
    // the gable wall follows the roof, so the outline of a house reads from the side
    const sh = new THREE.Shape();
    sh.moveTo(-3.2, 2.5); sh.lineTo(3.2, 2.5); sh.lineTo(3.2, EAVE_F[1] + (EAVE_F[0] - 3.2) * (TOP - EAVE_F[1]) / (EAVE_F[0] - DECK_F[0]) - 0.15); sh.lineTo(DECK_F[0], TOP - 0.18); sh.lineTo(DECK_B[0], TOP - 0.18); sh.lineTo(-3.2, 3.2); sh.closePath();
    const g = put(house, new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false }), M.tar), [x < 0 ? -4.43 : 4.57 + EXT, 0, 0]); g.rotation.y = -PI / 2;
    // a lit round window in each gable
    const wx = x < 0 ? -4.6 : 4.6 + EXT;
    cyl(house, glowMat('#fff0d8', 0.9), 0.28, 0.28, 0.02, [wx, 3.28, -0.6], 28).rotation.z = PI / 2;
    const ring = put(house, new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 10, 32), M.trim), [wx, 3.28, -0.6]); ring.rotation.y = PI / 2;
    box(house, M.trim, [0.04, 0.56, 0.035], [wx, 3.28, -0.6]); box(house, M.trim, [0.04, 0.035, 0.56], [wx, 3.28, -0.6]);
  }
  for (let i = 0; i < 28 + 12; i++) { const x = -4.7 + i * 0.35; const len = 0.08 + 0.18 * rnd(31 + i)(); const ic = put(house, new THREE.Mesh(new THREE.ConeGeometry(0.022, len, 6), std('#dcebff', { roughness: 0.1, transparent: true, opacity: 0.8 })), [x, 2.45 - len / 2, 3.65], false); ic.rotation.x = PI; }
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
  box(room, M.limewash, [2.09, 2.4, 0.08], [-3.405, 1.2, -3.06], false); box(room, M.limewash, [5.95, 2.4, 0.08], [1.475, 1.2, -3.06], false); box(room, M.limewash, [0.86, 0.45, 0.08], [-1.93, 2.175, -3.06], false); /* v4: entry door gap */
  box(room, M.limewash, [0.08, 2.4, 1.8], [4.34, 1.2, -2.1], false); // v3: pier only (the opening runs z -1.2..3.07)
  box(room, M.pale, [6.8, 0.06, 6.1], [0.95, 2.43, 0], false);
  for (const z of [-1.9, -0.2, 1.5]) box(room, M.beam, [6.8, 0.15, 0.16], [0.95, 2.33, z], false);
  // partition with a doorway into the dim side room
  for (const [z0, z1, y0] of [[-3.0, -2.03, 0], [-1.18, 1.97, 0], [2.82, 3.0, 0], [-2.03, -1.18, 1.9], [1.97, 2.82, 1.9]]) box(room, M.limewash, [0.1, 2.4 - y0, z1 - z0], [-2.45, y0 + (2.4 - y0) / 2, (z0 + z1) / 2]);
  box(room, M.blue, [0.8, 0.5, 1.9], [-3.9, 0.25, -1.4]); box(room, M.red, [0.7, 0.12, 1.3], [-3.9, 0.55, -1.6]);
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
  box(room, sage, [0.09, 0.86, 0.03], [-2.405, 0.43, -3.0], false); box(room, rail, [0.09, 0.06, 0.06], [-2.405, 0.89, -2.99], false); box(room, sage, [5.85, 0.86, 0.03], [1.425, 0.43, -3.0], false); box(room, rail, [5.85, 0.06, 0.06], [1.425, 0.89, -2.99], false); /* v4: entry door gap */
  box(room, sage, [0.03, 0.86, 1.8], [4.28, 0.43, -2.1], false); box(room, rail, [0.06, 0.06, 1.8], [4.27, 0.89, -2.1], false);
  // garland with bows over the hearth, wreaths on the walls, coloured bulbs under the beams
  const xmas = ['#ff4a3d', '#44d06a', '#4a8cff', '#ffd23f'].map((c) => glowMat(c, 1.5));
  const wreathAt = (parent, pos, ry, rr) => { const g = group(parent, pos, ry); put(g, new THREE.Mesh(new THREE.TorusGeometry(rr, rr * 0.3, 10, 28), M.needle2), [0, 0, 0]); for (let i = 0; i < 8; i++) ball(g, i % 2 ? M.red : M.brass, rr * 0.14, [cos(i * PI / 4) * rr, sin(i * PI / 4) * rr, rr * 0.3]); for (const sx of [-1, 1]) ball(g, M.red, rr * 0.25, [sx * rr * 0.28, -rr * 1.05, rr * 0.3], [1.4, 0.8, 0.5]); return g; };
  wreathAt(room, [-0.9, 2.0, -2.98], 0, 0.22); wreathAt(room, [4.27, 1.75, -1.55], -PI / 2, 0.24);
  for (let i = 0; i <= -1; i++) { const u = i / 28; const x = 1.35 + u * 1.9; const y = 1.6 - 0.09 * abs(sin(u * PI * 3)); ball(room, M.needle2, 0.055, [x, y, -2.38], [1.3, 0.9, 1]); if (i % 2) ball(room, xmas[i % 4], 0.018, [x, y - 0.02, -2.32]); }
  for (const x of [1.35, 2.3, 3.25]) { for (const sx of [-1, 1]) ball(room, M.red, 0.055, [x + sx * 0.06, 1.62, -2.31], [1.4, 0.8, 0.5]); }
  for (let i = 0; i < 0; i++) { const u = i / 33; ball(room, xmas[i % 4], 0.022, [-2.2 + u * 6.3, 2.2 - 0.07 * abs(sin(u * PI * 5)), -2.9]); }
  // the big tree: solid overlapping tiers; every ornament sits on a branch surface
  const tree = group(room, [3.55, 0, -0.30]);
  cyl(tree, M.beam, 0.1, 0.12, 0.42, [0, 0.21, 0], 12); cyl(tree, M.red, 0.2, 0.16, 0.2, [0, 0.1, 0], 24);
  const green = [std('#237a4e', { roughness: 0.95, side: THREE.DoubleSide }), std('#2c8c58', { roughness: 0.95, side: THREE.DoubleSide })];
  // [bottom y, radius, height] of each tier
  const TIERS = [[0.36, 0.72, 0.52], [0.66, 0.62, 0.5], [0.95, 0.52, 0.47], [1.23, 0.41, 0.44], [1.5, 0.31, 0.4], [1.75, 0.21, 0.4]];
  const scallop = (rr, a, n) => rr * (1 + 0.075 * sin(a * n) + 0.035 * sin(a * (n * 2 + 1)));
  { const tm0 = []; const tr0 = rnd(55);
    TIERS.forEach(([y, rr, h], t) => { const { needle, snow } = tierParts(rr * 1.02, h, 36, 5 + (t % 2), t * 0.7, tr0, 0, (t % 2 ? FC.b : FC.a).clone().multiplyScalar(0.95)); needle.translate(0, y, 0); tm0.push(needle); snow.dispose(); });
    put(tree, new THREE.Mesh(mergeGeometries(tm0), new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.95 })), [0, 0, 0]); }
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
  const PRESENTS = [];
  for (const [x, z, w, h, d, col, rib, a] of [[3.3, -0.62, 0.26, 0.2, 0.24, '#d42b34', '#ffd23f', 0.3], [3.72, -0.55, 0.34, 0.3, 0.3, '#2f9a62', '#f6f1e8', -0.4], [4.05, -0.92, 0.22, 0.4, 0.22, '#3f78c4', '#ff6fb0', 0.6], [3.98, -1.55, 0.36, 0.22, 0.3, '#ff6fb0', '#f6f1e8', 0.2], [3.55, -1.82, 0.28, 0.26, 0.24, '#ffd23f', '#d42b34', -0.3], [3.12, -1.62, 0.18, 0.18, 0.18, '#2f9a9a', '#ffd23f', 0.5], [3.58, -0.36, 0.18, 0.15, 0.18, '#7a4fb5', '#ffd23f', 0.9], [4.08, -0.45, 0.2, 0.2, 0.2, '#d42b34', '#f6f1e8', -0.7], [3.08, -1.2, 0.2, 0.14, 0.2, '#e6b94c', '#2f9a62', 0.1]]) { present(room, x, z + 0.85, w, h, d, col, rib, a); PRESENTS.push([x, z + 0.85, w, d, a, h]); }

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
  strip(6.75, [0.95, 2.07, -3.015], 0); strip(1.8, [4.295, 2.07, -2.1], -PI / 2); strip(6.75, [0.95, 2.07, 3.065], PI); strip(6.0, [-2.395, 2.07, 0], PI / 2);
  // sage panelling and red rail on the window wall too
  const sage4 = std('#ffffff', { map: courses('#9fd6c4', 'rgba(10,60,50,0.35)', 9, 72, true), roughness: 0.75 });
  for (const [x0, x1, h] of [[-1.3, 0.1, 0.86], [1.1, 2.3, 0.86], [3.3, 4.28, 0.86], [0.15, 1.05, 0.5], [2.35, 3.25, 0.66]]) { box(room, sage4, [x1 - x0, h, 0.02], [(x0 + x1) / 2, h / 2, 3.062], false); if (h > 0.8) box(room, M.red, [x1 - x0, 0.05, 0.035], [(x0 + x1) / 2, 0.885, 3.05], false); }
  // paper snowflakes on the panes
  const flake = (pos, rr) => { const g = group(room, pos); for (let k = 0; k < 3; k++) box(g, std('#ffffff', { emissive: '#8f98a8' }), [rr * 2, rr * 0.16, 0.004], [0, 0, 0], false).rotation.z = k * PI / 3; };
  for (const [x, y] of [[0.24, 1.69], [0.97, 1.66], [0.4, 1.58], [2.44, 1.69], [3.17, 1.66], [3.0, 1.58]]) flake([x, y, FRONT - 0.005], 0.055);
  // red paper star lanterns in both windows
  for (const x of [0.6, 2.8]) { const g = group(room, [x, 1.62, 3.02]); put(g, new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshStandardMaterial({ color: '#ff5a4a', emissive: '#e8372b', emissiveIntensity: 0.9, side: THREE.DoubleSide })), [0, 0, 0], false); put(g, new THREE.Mesh(new THREE.ShapeGeometry(star), glowMat('#fff2dc', 1.4)), [0, 0, -0.006], false).scale.setScalar(0.45); cyl(g, M.red, 0.003, 0.003, 0.2, [0, 0.25, 0], 5); }
  // greenery swags and bows along two beams, bulb strings across the ceiling
  for (const z of [1.5, -0.2]) for (let i = 0; i <= 52; i++) { const u = i / 52; const x = -2.35 + u * 6.55; const y = 2.27 - 0.09 * abs(sin(u * PI * 5)); ball(room, i % 2 ? M.needle2 : M.needle, 0.06, [x, y, z + 0.09], [1.35, 0.8, 0.9]); if (i % 10 === 0) for (const sx of [-1, 1]) ball(room, M.red, 0.055, [x + sx * 0.055, y + 0.01, z + 0.15], [1.4, 0.8, 0.5]); else if (i % 3 === 1) ball(room, xm[i % 5], 0.022, [x, y - 0.045, z + 0.13]); }
  for (let i = 0; i <= 40; i++) { const u = i / 40; ball(room, xm[i % 5], 0.022, [-2.2 + u * 6.35, 2.27 - 0.12 * abs(sin(u * PI * 4)), -2.9]); ball(room, xm[(i + 2) % 5], 0.022, [4.2, 2.27 - 0.12 * abs(sin(u * PI * 4)), -2.85 + u * 1.6]); ball(room, xm[(i + 1) % 5], 0.022, [-2.2 + u * 6.35, 2.28 - 0.1 * abs(sin(u * PI * 4)), 3.0]); }
  for (let i = 0; i < 9; i++) ball(room, xm[i % 5], 0.022, [-2.55, 1.82 - 0.05 * abs(sin(i * 1.2)), -2.0 + i * 0.1]);
  // wreath on the window wall, a rocking horse, a knitted blanket on the chair
  const horse = group(room, [1.45, 0, -6.6], PI / 2 + 0.25); /* v4: moved from (-1.85,-2.45) into Posy's bedroom */
  const hm = std('#c92f3a', { roughness: 0.45 });
  horse.add(limb([[0, 0.38, -0.2, 0.12], [0, 0.4, 0.14, 0.13]], hm, 14, 4)); horse.add(limb([[0, 0.44, 0.16, 0.075], [0, 0.66, 0.28, 0.062]], hm, 12, 4)); horse.add(limb([[0, 0.68, 0.26, 0.07], [0, 0.63, 0.44, 0.045]], hm, 12, 4));
  for (const x of [-0.07, 0.07]) { for (const z of [-0.18, 0.16]) cyl(horse, hm, 0.028, 0.022, 0.28, [x, 0.2, z], 10); const rk = put(horse, new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.022, 8, 28, 1.1), M.pale), [x, 0.66, 0]); rk.rotation.set(0, PI / 2, 0); rk.rotateZ(-PI / 2 - 0.55); ball(horse, hm, 0.025, [x * 0.55, 0.75, 0.25], [0.7, 1.5, 0.7]); }
  for (let i = 0; i < 6; i++) ball(horse, M.white, 0.04, [0, 0.72 - i * 0.045, 0.22 - i * 0.022]); ball(horse, M.white, 0.06, [0, 0.42, -0.33], [0.8, 1.4, 0.9]);
  // pendant lamp with a red shade, shelf with plates, a framed picture
  cyl(room, M.iron, 0.006, 0.006, 0.45, [0.6, 2.2, -0.6], 6); cyl(room, M.red, 0.05, 0.19, 0.13, [0.6, 1.99, -0.6]); ball(room, glowMat('#fff6ea', 1.8), 0.055, [0.6, 1.9, -0.6]);
  wreathAt(room, [1.7, 1.45, 3.04], PI, 0.2);
  box(room, M.pale, [1.4, 0.04, 0.2], [-0.76, 1.55, -2.92]); for (let i = 0; i < 4; i++) { const pl = cyl(room, i % 2 ? M.red : M.white, 0.13, 0.13, 0.02, [-1.26 + i * 0.34, 1.72, -2.97], 20); pl.rotation.x = PI / 2; }
  box(room, M.beam, [0.06, 0.62, 0.82], [4.28, 1.45, -2.45]); box(room, std('#7f9ab5'), [0.02, 0.5, 0.7], [4.25, 1.45, -2.45]); box(room, M.white, [0.02, 0.14, 0.7], [4.245, 1.3, -2.45]);
  box(room, M.iron, [0.03, 0.03, 0.18], [-1.2, 1.5, 3.04]);

  // ================================================================ EP 52 additions (Nick9): armchair, stool, cuckoo clock, graded stockings, nest, pet basket, bootprints, bedroom, shafts
  const velvet = std('#2f7f86', { roughness: 1, emissive: '#0a2326' });
  const piping = std('#f1e8d2', { roughness: 0.8 });
  const darkWood = std('#5a4030', { roughness: 0.55 });
  const ring = (parent, mat, r, tube, pos, rx = 0, ry = 0) => { const m = put(parent, new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 28), mat), pos, false); m.rotation.set(rx, ry, 0); return m; };

  // ---- wingback armchair: centre (0.75,0,-1.95), turned 20 deg east of facing south. Local +z = front. Seat top 0.44, back top 1.30, 0.98 w x 0.92 d
  const armchair = group(room, [0.75, -0.14, -1.95], -20 * PI / 180); // v3: seat lowered 14 cm (seat top 0.30) so a short-legged Santa sits ON it with his boots on the floor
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
  const pawStocking = makeStocking(room, [3.0, 0.8, -0.17], 0.14, 'paw', '#f6f1e8'); pawStocking.rotation.y = 0.35;
  ball(room, M.brass, 0.014, [3.0, 0.82, -0.17]);

  // ---- the nest: floor cushion centre (1.70,0,-0.25) 2.4 x 0.8, seat 0.14; striped bolster along the south edge, top 0.42
  const nest = group(room, [1.0, 0, 0.7]);
  const rr2 = new THREE.Shape(); { const w = 1.8; const d = 0.8; const r2 = 0.2; rr2.moveTo(-w / 2 + r2, -d / 2); rr2.lineTo(w / 2 - r2, -d / 2); rr2.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r2); rr2.lineTo(w / 2, d / 2 - r2); rr2.quadraticCurveTo(w / 2, d / 2, w / 2 - r2, d / 2); rr2.lineTo(-w / 2 + r2, d / 2); rr2.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r2); rr2.lineTo(-w / 2, -d / 2 + r2); rr2.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r2, -d / 2); }
  const cGeo = new THREE.ExtrudeGeometry(rr2, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 4, curveSegments: 10 }); cGeo.translate(0, 0, 0.02); cGeo.rotateX(-PI / 2);
  const quilt = canvas(128, 128, (g) => { g.fillStyle = '#e9e4f3'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#b6aad6'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 64); g.lineTo(64, 0); g.lineTo(128, 64); g.lineTo(64, 128); g.closePath(); g.stroke(); g.fillStyle = '#c5d9ef'; g.beginPath(); g.arc(64, 64, 10, 0, PI * 2); g.fill(); }, [5, 5]);
  put(nest, new THREE.Mesh(cGeo, std('#ffffff', { map: quilt, roughness: 1 })), [0, 0, 0]);
  const bTex = canvas(128, 128, (g) => { g.fillStyle = '#bcd7ee'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f6f1e8'; g.fillRect(0, 0, 64, 128); }, [5, 1]);
  const bolster = put(nest, new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 28), std('#ffffff', { map: bTex, roughness: 1 })), [0, 0.28, 0.24]); bolster.rotation.z = PI / 2;
  for (const sx of [-1, 1]) { ball(nest, std('#bcd7ee', { roughness: 1 }), 0.14, [sx * 0.8, 0.28, 0.24], [0.45, 1, 1]); ball(nest, M.red, 0.022, [sx * 0.85, 0.28, 0.24]); }
  nest.userData = { seatTop: 0.14, bolsterTop: 0.42, size: [1.8, 0.8] }; nest.visible = false; /* v4: nobody sleeps in the living room */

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
  box(room, std('#ffffff', { map: canvas(128, 128, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#bcd7ee' : '#f1ece4'; g.fillRect(i * 32, j * 32, 32, 32); } }, [1, 1.4]), roughness: 1 }), [0.72, 0.025, 0.95], [-3.9, 0.625, -1.7], false);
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
  const shed = group(root, [12.0, 0, 3.4], -0.5);
  for (const x of [-1.45, 1.45]) box(shed, M.weathered, [0.1, 2.0, 2.0], [x, 1.0, 0]);
  box(shed, M.weathered, [3.0, 1.8, 0.1], [0, 0.9, -1.0]);
  const sr = group(shed, [0, 2.15, 0]); sr.rotation.x = -0.16; box(sr, M.roofDark, [3.4, 0.08, 2.5], [0, 0, 0]); box(sr, M.snow, [3.3, 0.16, 2.4], [0, 0.12, 0]);
  for (let row = 0; row < 8; row++) for (let i = 0; i < 15; i++) log(shed, [-1.3 + i * 0.175, 0.09 + row * 0.14, -0.7], row * 31 + i);
  for (const x of [1.75, 1.95]) { const s = box(shed, M.red, [0.07, 1.8, 0.025], [x - 0.3, 0.9, 1.05]); s.rotation.z = 0.08; }

  // ---------------- Christmas colour on our house
  const string = (parent, x0, x1, y, z, sag, step, rr, skip) => { for (let x = x0, i = 0; x <= x1; x += step, i++) { if (skip && x > skip[0] && x < skip[1]) continue; const u = ((x - x0) % (step * 5)) / (step * 5); const yy = y - sag * sin(PI * u); ball(parent, M.black, rr * 0.45, [x, yy + rr * 0.9, z]); ball(parent, xmas[i % 4], rr, [x, yy, z], [1, 1.35, 1]); } };
  string(house, -4.75, 4.75 + EXT, 2.49, 3.72, 0.08, 0.24, 0.042);
  string(house, -4.75, 4.75 + EXT, TOP - 0.12, 0.08, 0.04, 0.3, 0.036);
  for (const x of [-4.95, 4.95 + EXT]) for (let i = 0; i <= 14; i++) { const u = i / 14; ball(house, xmas[i % 4], 0.045, [x, 2.55 + (TOP - 2.55) * u + 0.04, 3.62 - 3.67 * u], [1, 1.3, 1]); }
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
  const store = group(root, [13.5, 0, 18.2]);
  const rosa = std('#ffffff', { map: courses('#f3b6c6', 'rgba(130,60,90,0.4)', 7, 4) });
  box(store, rosa, [7, 5.6, 5.2], [0, 2.8, 0]);
  gable(store, wm(rosa, M.roofDark), 7, 5.2, 5.6, 6.4, 0.35);
  for (const x of [-2.2, 0, 2.2]) windowAt(store, M, [x, 4.2, -2.63], 0.9, 1.1, PI, x ? '#2b3444' : '#fff0d8', x ? 1 : 0.8);
  
  
  for (const z of [-1.4, 1.2]) windowAt(store, M, [-3.53, 4.2, z], 0.8, 1.0, -PI / 2, '#2b3444', 1);
  box(store, M.brick, [0.8, 1.7, 0.8], [1.5, 6.55, 0]); box(store, M.snow, [0.86, 0.09, 0.86], [1.5, 7.44, 0], false); box(store, M.black, [0.45, 0.02, 0.45], [1.5, 7.5, 0], false);
  // boathouse: red ochre boards, steep slate roof, doors to the water, jetty and rowboat
  const boat = group(root, [-9.5, 0, 19.6], PI / 2);
  box(boat, M.ochreRed, [5.4, 2.4, 3.6], [0, 1.2, 0]);
  gable(boat, wm(M.ochreRed, M.slate), 5.4, 3.6, 2.4, 5.0, 0.3);
  for (const z of [-0.62, 0.62]) { box(boat, M.weathered, [0.08, 2.0, 1.2], [-2.74, 1.0, z]); box(boat, M.trim, [0.1, 0.08, 1.2], [-2.76, 1.6, z]); }
  windowAt(boat, M, [0.6, 1.4, 1.83], 0.55, 0.55, 0, '#2b3444', 1);
  for (let i = 0; i < 10; i++) box(root, M.weathered, [1.3, 0.07, 0.38], [-9.5, -0.12, 22.6 + i * 0.42]);
  for (let i = 0; i < 4; i++) for (const x of [-10.1, -8.9]) cyl(root, M.bark, 0.07, 0.07, 0.8, [x, -0.45, 22.7 + i * 1.25], 8);
  const rowboat = group(root, [-6.6, 0.55, 20.6], 0.25);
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

  // ---------------- trees: every one its own (v4: soft layered conifers, merged into a few meshes by flushForest)
  FOREST = { needle: [], snow: [], bark: [] };
  spruce(root, M, [11.4, 2.0, -2.2], 9.0, 101, 1.15, { mound: true });
  bareTree(root, M, [5.0, 0, 5.6], 3.4, 102, { spread: 0.85, bark: M.appleBark, lean: 0.12, fruit: { mat: M.apple, r: 0.045 } });
  bareTree(root, M, [-4.4, 0, 6.8], 4.2, 103, { spread: 0.45, bark: M.rowanBark, fruit: { mat: M.berry, r: 0.03, cluster: 7 } });
  pine(root, M, [11.0, 1.7, -4.8], 10, 0.12, 104, { mound: true });
  const juniper = (pos, rr, seed) => { for (let i = 0; i < 7; i++) { const k = rnd(seed + i); const m = put(root, new THREE.Mesh(lumpy(rr * (0.35 + k() * 0.25), seed + i, 2), M.needle2), [pos[0] + (k() - 0.5) * rr, pos[1] + rr * 0.3 + k() * rr * 0.7, pos[2] + (k() - 0.5) * rr * 0.8]); m.scale.y = 1.5; } const s = put(root, new THREE.Mesh(lumpy(rr * 0.4, seed, 2), M.snow), [pos[0], pos[1] + rr * 1.4, pos[2]], false); s.scale.y = 0.35; };
  juniper([4.4, 0, -6.6], 0.8, 105); juniper([-9.5, 2.4, -7.5], 1.0, 130); juniper([13, 3.6, -4], 1.2, 140); // v4: 4 -> 3
  for (const [x, z, h, ln, s] of [[-13.6, 21, 7, 0.1, 107], [-5.4, 21.2, 5.4, 0.3, 108]]) bareTree(root, M, [x, -0.1, z], h, s, { spread: 0.3, bark: M.alderBark, lean: ln, load: false });
  const hillY = (x, z) => (z < -17 ? 7.8 : x < -9 ? 4.4 : x > 9 ? 3.4 : 3.4);
  const fq = rnd(200);
  for (let i = 0; i < 34; i++) { // v4: 46 -> 34 (-26 %)
    const side = fq(); let x; let z;
    if (side < 0.5) { x = -22 + fq() * 44; z = -13 - fq() * 14; } else if (side < 0.75) { x = -30 + fq() * 12; z = -10 + fq() * 18; } else { x = 14 + fq() * 14; z = -9 + fq() * 16; }
    if (x < -9 && x > -21 && z > -17) { z -= 8; }
    const h = 3 + fq() * 4.5;
    if (i % 3 === 2) spruce(root, M, [x, hillY(x, z) - 0.8, z], h * 0.8, 300 + i, 0.6 + fq() * 0.5, { seg: 11, far: true, lean: (fq() - 0.5) * 0.08 }); else pine(root, M, [x, hillY(x, z) - 0.9, z], h, (fq() - 0.5) * 0.7, 300 + i, { seg: 11, far: true });
  }

  // a dark spruce wood close behind the house, so the white roof stands out against it
  for (let i = 0; i < 17; i++) { if (i % 4 === 3) continue; /* v4: 17 -> 13 */ const k = rnd(900 + i); spruce(root, M, [-10.4 + i * 1.3 + (k() - 0.5) * 0.5, -0.1, -7.6 - (i % 3) * 0.9 - k() * 0.5 - (i * 1.3 - 10.4 > -6.5 && i * 1.3 - 10.4 < 4.6 ? 2.4 : 0)], 5.6 + k() * 2.2 + (i % 3) * 0.6, 900 + i, 0.8 + k() * 0.25, { seg: 14 }); }
  for (const [x0, x1, y, z] of [[10.2, 16.8, 5.5, 15.45]]) string(root, x0, x1, y, z, 0.2, 0.42, 0.07);
  // ---------------- v4 yard: nothing empty
  const flat = (mat, rx, rz, pos, y) => { const m = put(root, new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat), [pos[0], y, pos[1]], false); m.rotation.x = -PI / 2; m.scale.set(rx, rz, 1); return m; };
  flat(std('#a8d8ee', { roughness: 0.15, metalness: 0.2 }), 1.7, 1.1, [2.2, 8.6], 0.012);
  for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; const m = put(root, new THREE.Mesh(lumpy(0.17, 500 + i, 2), M.snow), [2.2 + cos(a) * 1.78, 0.02, 8.6 + sin(a) * 1.18]); m.scale.y = 0.5; }
  for (let i = 0; i < 9; i++) { const a = 2.2 + i * 0.14; const x = 2.2 + cos(a) * 1.85; const z = 8.6 + sin(a) * 1.25; cyl(root, M.straw, 0.008, 0.01, 0.5 + (i % 3) * 0.1, [x, 0.27, z], 6); cyl(root, M.leather, 0.025, 0.025, 0.13, [x, 0.5 + (i % 3) * 0.06, z], 8); }
  for (const [x, z, c] of [[2.7, 8.4, M.red]]) { // v4: 2 gnomes -> 1
 const d = group(root, [x, 0.02, z], x * 2); ball(d, c, 0.13, [0, 0.1, 0], [1, 0.8, 1.35]); ball(d, c, 0.08, [0, 0.22, 0.13]); ball(d, M.straw, 0.03, [0, 0.21, 0.21], [1.2, 0.6, 1.4]); for (const sx of [-1, 1]) ball(d, M.black, 0.012, [sx * 0.03, 0.245, 0.19]); }
  // v4: the red garden bench (-3.0,10.6) removed from the opening frame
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
  blossom([-7.6, 0, 7.4], 4.0, 1.3, 610, true); blossom([8.2, 0, 6.0], 3.0, 1.55, 640, false); blossom([-0.6, 0, -8.4], 3.1, 1.15, 670, true); // v4: the 4th blossom (-6.0,10.0) removed
  // autumn leaves still on the rowan and the apple tree, and fallen on the snow
  const leafC = ['#e88a2c', '#f2b632', '#d9552b'].map((c) => std(c, { roughness: 0.9, side: THREE.DoubleSide }));
  const lq = rnd(808); const disc = new THREE.CircleGeometry(0.075, 7);
  const leafM = new Map(); const leafAdd = (mat, pos, rot, sc) => { const m = new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(sc, sc, sc)); (leafM.get(mat) || leafM.set(mat, []).get(mat)).push(m); };
  // v4: 20 % fewer leaves, and every leaf is an instance (one draw call per colour)
  for (const [x, y, z, rx, ry, n] of [[-4.4, 2.7, 6.8, 1.0, 0.9, 120], [5.0, 2.3, 5.6, 1.0, 0.6, 72]]) for (let i = 0; i < n; i++) { const a = lq() * 6.3; const b = (lq() - 0.5) * 2; const rr = Math.sqrt(1 - b * b) * rx * lq() ** 0.3; leafAdd(leafC[i % 3], [x + cos(a) * rr, y + b * ry, z + sin(a) * rr], [lq() * 3, lq() * 3, lq() * 3], 1); }
  for (const [x, z, n, y] of [[-4.4, 6.8, 72, 0], [5.0, 5.6, 48, 0], [-7.6, 7.4, 32, 0], [8.2, 6.0, 32, 0], [-0.6, -8.4, 40, 0]]) for (let i = 0; i < n; i++) { const a = lq() * 6.3; const rr = lq() * 1.5; leafAdd(y || x < -7 || x > 8 ? pink[i % 3] : leafC[i % 3], [x + cos(a) * rr, y + 0.012 + lq() * 0.006, z + sin(a) * rr], [-PI / 2, 0, 0], 0.7); }
  for (const [mat, list] of leafM) { const im = new THREE.InstancedMesh(disc, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; root.add(im); }
  const pumpkin = (x, z, rr) => { const g = group(root, [x, 0, z]); const pm = std('#f08a1e', { roughness: 0.55 }); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; ball(g, pm, rr * 0.68, [cos(a) * rr * 0.4, rr * 0.7, sin(a) * rr * 0.4], [0.9, 1.05, 0.9]); } cyl(g, M.green, rr * 0.08, rr * 0.13, rr * 0.4, [0, rr * 1.45, 0], 7); const s = ball(g, M.snow, rr * 0.5, [0, rr * 1.35, 0], [1, 0.25, 1]); void s; };
  pumpkin(-0.7, 3.62, 0.18); pumpkin(-0.4, 3.75, 0.12); pumpkin(-0.1, 3.55, 0.15); // v4: the two at (4.4,4.6) removed
  const candy = (x, z, y = 0) => { const g = group(root, [x, y, z]); cyl(g, M.white, 0.035, 0.035, 0.6, [0, 0.3, 0], 10); for (let i = 0; i < 4; i++) cyl(g, M.red, 0.037, 0.037, 0.065, [0, 0.1 + i * 0.14, 0], 10); put(g, new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.035, 8, 18, PI), M.red), [0.09, 0.6, 0]); };
  for (const x of [-2.6, -3.4, -4.2]) candy(x, 5.0); // v4: 4 -> 3
  for (const [x, y, z] of [[-5.7, 0, 2.4], [7.3, 0, 11.2]]) { // v4: garden lamps 3 -> 2
 cyl(root, M.iron, 0.025, 0.035, 0.85, [x, y + 0.42, z], 8); ball(root, glowMat('#ffe9c4', 2.2), 0.075, [x, y + 0.93, z], [1, 1.25, 1]); cyl(root, M.red, 0.03, 0.11, 0.07, [x, y + 1.06, z], 12); }
  // a red post box and a little gift sledge by the pond
  const post = group(root, [7.6, 0, 6.8], 0.2); cyl(post, M.red, 0.18, 0.18, 0.85, [0, 0.42, 0], 20); ball(post, M.red, 0.19, [0, 0.86, 0], [1, 0.55, 1]); box(post, M.black, [0.16, 0.025, 0.02], [0, 0.66, 0.18]); ball(post, M.snow, 0.16, [0, 0.96, 0], [1, 0.3, 1]);

  const gate = group(root);
  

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

  // ================================================================ NICK7 v2: indoors made rich, kitchen, hall, porchG, Rose Cottage, Holly Lane, the village (see v2/set-notes-v2.md)
  const glows = []; // every lamp-like emissive: { m, base, mode } mode 'night' = on until the dawn dissolve, 'always'
  const gmatCache = new Map();
  const gmat = (color, base = 1.6, mode = 'night') => { const key = `${color}|${base}|${mode}`; let m = gmatCache.get(key); if (!m) { m = glowMat(color, base); gmatCache.set(key, m); glows.push({ m, base, mode }); } return m; };
  const rboxGeo = new Map();
  const rbox = (parent, mat, size, pos, rad = 0.02, cast = true) => { const r = Math.min(rad, size[0] / 2.05, size[1] / 2.05, size[2] / 2.05); const key = size.map((v) => v.toFixed(3)).join(',') + '|' + r.toFixed(3); let g = rboxGeo.get(key); if (!g) { g = r < 0.013 ? new THREE.BoxGeometry(size[0], size[1], size[2]) : new RoundedBoxGeometry(size[0], size[1], size[2], 2, r); rboxGeo.set(key, g); } return put(parent, new THREE.Mesh(g, mat), pos, cast); };
  const ging = (col, rep = 3) => canvas(64, 64, (g) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 64, 64); g.globalAlpha = 0.55; g.fillStyle = col; g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32); }, [rep, rep]);
  const check = (c1, c2, n, rep) => canvas(128, 128, (g) => { const s = 128 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? c1 : c2; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = 'rgba(70,90,120,0.25)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 128); g.moveTo(0, i * s); g.lineTo(128, i * s); g.stroke(); } }, rep);
  const butter = std('#ffffff', { map: courses('#f6e6a8', 'rgba(150,110,20,0.12)', 7, 91, true), emissive: '#15110a', roughness: 0.9 });
  const creamP = std('#f6efdc', { roughness: 0.55 });
  const oak = std('#b98a5c', { roughness: 0.6 });
  const mintPaint = std('#9fd6c4', { roughness: 0.55 });
  const bluePaint = std('#7fb0dc', { roughness: 0.55 });
  const pinkPaint = std('#f2a7c3', { roughness: 0.55 });
  const glassM = new THREE.MeshStandardMaterial({ color: '#cfe0ff', roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false });
  const kitchen = group(room); const bedroom = group(room); const hall = group(room);

  // ---------------- kitchen walls (butter), tiled floor, partition between bedroom and kitchen at z 0.60, window skins, arch trim
  box(kitchen, butter, [0.02, 2.4, 2.42], [-4.415, 1.2, 1.86], false);                       // west wall skin (z .65..3.07)
  for (const [x, w] of [[-4.14, 0.58], [-2.775, 0.55]]) box(kitchen, butter, [w, 2.4, 0.02], [x, 1.2, 3.06], false); // south skin either side of the window
  box(kitchen, butter, [0.8, 0.56, 0.02], [-3.45, 0.28, 3.06], false); box(kitchen, butter, [0.8, 0.63, 0.02], [-3.45, 2.085, 3.06], false);
  for (const [zc, w] of [[1.31, 1.32], [2.945, 0.25]]) box(kitchen, butter, [0.02, 2.4, w], [-2.51, 1.2, zc], false); // east skin (partition) either side of the arch
  box(kitchen, butter, [0.02, 0.57, 0.85], [-2.51, 2.115, 2.395], false);
  box(room, M.limewash, [1.93, 2.4, 0.1], [-3.465, 1.2, 0.6]); box(kitchen, butter, [1.93, 2.4, 0.02], [-3.465, 1.2, 0.66], false); // the partition
  box(kitchen, std('#ffffff', { map: check('#b8d3ec', '#f6f1e8', 4, [3.4, 4.2]), roughness: 0.5 }), [1.93, 0.012, 2.42], [-3.465, 0.011, 1.86], false);
  box(kitchen, M.red, [1.93, 0.07, 0.02], [-3.465, 0.04, 0.665], false); box(kitchen, M.red, [0.02, 0.07, 2.42], [-4.415, 0.04, 1.86], false);
  box(kitchen, M.red, [0.02, 0.07, 1.4], [-2.51, 0.04, 1.35], false);
  for (const z of [2.0, 2.79]) box(room, trimW, [0.14, 1.83, 0.05], [-2.45, 0.915, z], false);   // arch posts, like the bedroom doorway
  box(room, trimW, [0.14, 0.07, 0.9], [-2.45, 1.865, 2.395], false);                              // lintel underside 1.83
  ball(room, M.brass, 0.03, [-2.38, 1.7, 2.395], [1, 1, 0.5]);
  // south window x -3.85..-3.05, sill .56, top 1.77: frame, snow ledge, green shutters, gingham curtain
  const frontWindow = (x, w, sill, top, shutters = true) => {
    const wh = top - sill; const wy = sill + wh / 2;
    for (const [sx, sy, px, py] of [[w + 0.12, 0.09, 0, top + 0.045], [w + 0.12, 0.09, 0, sill - 0.045], [0.08, wh + 0.15, -w / 2 - 0.02, wy], [0.08, wh + 0.15, w / 2 + 0.02, wy], [0.035, wh, 0, wy]]) box(house, M.trim, [sx, sy, 0.1], [x + px, py, FRONT + 0.08]);
    box(house, M.pale, [w + 0.04, 0.05, 0.36], [x, sill - 0.02, FRONT - 0.22]);
    put(house, new THREE.Mesh(new THREE.PlaneGeometry(w, wh), glassM), [x, wy, FRONT + 0.02], false);
    box(house, M.snow, [w + 0.2, 0.05, 0.14], [x, sill - 0.01, FRONT + 0.14], false);
    if (shutters) for (const sx of [-1, 1]) { box(house, shutter, [0.22, wh, 0.05], [x + sx * (w / 2 + 0.17), wy, FRONT + 0.12]); ball(house, M.white, 0.035, [x + sx * (w / 2 + 0.17), wy, FRONT + 0.15], [1, 1, 0.3]); }
  };
  frontWindow(-3.45, 0.8, 0.56, 1.77);
  const gingRed = std('#ffffff', { map: ging('#d42b34'), roughness: 1, side: THREE.DoubleSide });
  cyl(kitchen, M.iron, 0.012, 0.012, 1.05, [-3.45, 1.86, 3.0], 8).rotation.z = PI / 2;
  for (const sx of [-1, 1]) { box(kitchen, gingRed, [0.26, 1.2, 0.02], [-3.45 + sx * 0.3, 1.24, 3.0], false).rotation.z = sx * 0.04; ball(kitchen, M.red, 0.04, [-3.45 + sx * 0.12, 1.22, 2.98], [1, 1.6, 0.6]); }
  box(kitchen, gingRed, [0.8, 0.12, 0.015], [-3.45, 1.78, 3.0], false);
  // plant on the sill
  cyl(kitchen, std('#c8663f'), 0.06, 0.045, 0.09, [-3.2, 0.61, 2.95], 14); for (let i = 0; i < 8; i++) ball(kitchen, i % 3 ? M.red : M.needle2, 0.045, [-3.2 + cos(i * 0.8) * 0.06, 0.74 + (i % 2) * 0.03, 2.95 + sin(i * 0.8) * 0.06], [1.3, 0.5, 1.3]);
  // ---------------- round table r .30 top .50 at (-3.35, 2.05), two kid chairs, cookies and milk
  const KT = group(kitchen, [-3.35, 0, 2.05]);
  cyl(KT, oak, 0.05, 0.06, 0.44, [0, 0.22, 0], 14); cyl(KT, oak, 0.2, 0.22, 0.03, [0, 0.015, 0], 24);
  for (let i = 0; i < 3; i++) { const l = rbox(KT, oak, [0.04, 0.06, 0.3], [cos(i * 2.094) * 0.12, 0.03, sin(i * 2.094) * 0.12], 0.015); l.rotation.y = -i * 2.094 + PI / 2; }
  cyl(KT, oak, 0.3, 0.3, 0.04, [0, 0.48, 0], 36); const cloth = std('#ffffff', { map: ging('#2f78c4', 2), roughness: 1, side: THREE.DoubleSide });
  cyl(KT, cloth, 0.285, 0.285, 0.006, [0, 0.503, 0], 36);
  put(KT, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.1, 36, 1, true), cloth), [0, 0.43, 0], false);
  const kidChair = (parent, pos, ry, col) => {
    const c = group(parent, pos, ry); const m = std(col, { roughness: 0.55 });
    rbox(c, m, [0.34, 0.04, 0.34], [0, 0.28, 0], 0.015); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(c, m, 0.018, 0.014, 0.27, [sx * 0.14, 0.135, sz * 0.14], 8);
    for (const sx of [-1, 1]) cyl(c, m, 0.016, 0.016, 0.36, [sx * 0.14, 0.48, -0.14], 8);
    rbox(c, m, [0.34, 0.05, 0.03], [0, 0.66, -0.14], 0.015); for (const x of [-0.07, 0.07]) rbox(c, m, [0.03, 0.2, 0.02], [x, 0.5, -0.14], 0.008);
    rbox(c, gingRed, [0.3, 0.04, 0.3], [0, 0.318, 0.0], 0.015);
    return c;
  };
  const chairN = kidChair(kitchen, [-3.35, 0, 1.45], 0, '#f0e6cf'); const chair2 = kidChair(kitchen, [-3.95, 0, 2.05], PI / 2, '#9fd6c4');
  const plate = group(kitchen, [-3.40, 0.503, 1.93]);
  cyl(plate, M.white, 0.095, 0.075, 0.014, [0, 0.007, 0], 24); put(plate, new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.008, 6, 24), std('#3f78c4')), [0, 0.014, 0], false).rotation.x = PI / 2;
  const cookieMat = std('#c58a4a', { roughness: 0.8 }); const cookies = [];
  for (let i = 0; i < 4; i++) { const ck = group(plate, [cos(i * 1.57 + 0.4) * 0.038, 0.022 + (i > 2 ? 0.018 : 0), sin(i * 1.57 + 0.4) * 0.038]); cyl(ck, cookieMat, 0.034, 0.033, 0.014, [0, 0, 0], 18); for (let k = 0; k < 3; k++) ball(ck, M.leather, 0.006, [cos(k * 2.1 + i) * 0.015, 0.008, sin(k * 2.1 + i) * 0.015]); cookies.push(ck); }
  const glassOb = group(kitchen, [-3.22, 0.503, 1.99]);
  put(glassOb, new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.024, 0.09, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#e6f0ff', transparent: true, opacity: 0.4, roughness: 0.05, side: THREE.DoubleSide })), [0, 0.045, 0], false);
  const milk = cyl(glassOb, M.white, 0.026, 0.0225, 0.07, [0, 0.037, 0], 16);
  // pendant lamp, near-white, bulb at y 2.0 over the table
  cyl(kitchen, M.iron, 0.004, 0.004, 0.36, [-3.35, 2.25, 2.05], 6);
  put(kitchen, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.17, 0.13, 28, 1, true), std('#f7f2e6', { roughness: 0.7, side: THREE.DoubleSide, emissive: '#6b6558' })), [-3.35, 2.08, 2.05], false);
  const kPendantBulb = gmat('#fff7ee', 2.0); ball(kitchen, kPendantBulb, 0.055, [-3.35, 1.99, 2.05]);
  // stove x -4.30..-3.80 z .65..1.10, kettle, chimney pipe
  const stove = group(kitchen, [-4.05, 0, 0.875]);
  rbox(stove, creamP, [0.5, 0.9, 0.45], [0, 0.45, 0], 0.03); rbox(stove, M.black, [0.5, 0.025, 0.45], [0, 0.9, 0], 0.01);
  rbox(stove, std('#1c1a18', { roughness: 0.4 }), [0.34, 0.3, 0.02], [0, 0.4, 0.23], 0.02); rbox(stove, M.iron, [0.38, 0.02, 0.03], [0, 0.57, 0.24], 0.008);
  put(stove, new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.17), gmat('#ffd9a0', 1.1)), [0, 0.4, 0.2415], false);
  for (let i = 0; i < 4; i++) cyl(stove, M.brass, 0.018, 0.018, 0.03, [-0.15 + i * 0.1, 0.72, 0.235], 10).rotation.x = PI / 2;
  for (const [x, z] of [[-0.12, -0.09], [0.12, -0.09], [-0.12, 0.1], [0.12, 0.1]]) put(stove, new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 20), M.iron), [x, 0.915, z], false).rotation.x = PI / 2;
  cyl(stove, M.iron, 0.045, 0.045, 1.5, [0, 1.65, -0.12], 14); cyl(stove, M.iron, 0.055, 0.055, 0.04, [0, 1.2, -0.12], 14);
  const kettle = group(stove, [-0.1, 0.915, -0.09]);
  ball(kettle, bluePaint, 0.09, [0, 0.085, 0], [1, 0.85, 1]); cyl(kettle, bluePaint, 0.04, 0.05, 0.03, [0, 0.16, 0], 14); ball(kettle, M.brass, 0.018, [0, 0.185, 0]);
  const spout = put(kettle, new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.1, 10), bluePaint), [0.1, 0.12, 0], false); spout.rotation.z = -1.0;
  put(kettle, new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 16, PI), M.iron), [0, 0.15, 0], false).rotation.y = PI / 2;
  // dresser with plates and the cookie jar, west wall z 2.45..3.07
  const dresser = group(kitchen, [-4.23, 0, 2.76], PI / 2);
  rbox(dresser, mintPaint, [0.63, 0.9, 0.4], [0, 0.45, 0], 0.025); rbox(dresser, creamP, [0.67, 0.04, 0.44], [0, 0.92, 0.01], 0.015);
  for (const sx of [-1, 1]) { rbox(dresser, creamP, [0.27, 0.7, 0.015], [sx * 0.15, 0.48, 0.205], 0.01); ball(dresser, M.brass, 0.014, [sx * 0.04, 0.48, 0.22]); }
  for (const sx of [-1, 1]) rbox(dresser, mintPaint, [0.03, 0.8, 0.2], [sx * 0.3, 1.34, -0.1], 0.01);
  rbox(dresser, mintPaint, [0.63, 0.78, 0.02], [0, 1.31, -0.19], 0.01); for (const y of [1.0, 1.32, 1.7]) rbox(dresser, creamP, [0.63, 0.025, 0.2], [0, y, -0.1], 0.01);
  const plateCols = ['#3f78c4', '#d42b34', '#2f9a62'];
  for (let i = 0; i < 6; i++) { const row = i < 3 ? 1.18 : 1.51; const pg = group(dresser, [-0.2 + (i % 3) * 0.2, row, -0.12]); pg.rotation.x = -0.12; cyl(pg, M.white, 0.085, 0.085, 0.012, [0, 0, 0], 22).rotation.x = PI / 2; put(pg, new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.007, 6, 22), std(plateCols[i % 3])), [0, 0, 0.008], false); }
  const jar = group(dresser, [0.17, 0.94, 0.0]); cyl(jar, std('#e9d3a8'), 0.06, 0.07, 0.11, [0, 0.055, 0], 16); ball(jar, std('#c8663f'), 0.055, [0, 0.12, 0], [1, 0.55, 1]); ball(jar, M.brass, 0.016, [0, 0.155, 0]);
  for (const x of [-0.18, -0.06]) { const mug = cyl(dresser, M.white, 0.03, 0.028, 0.06, [x, 0.97, 0.06], 12); void mug; }
  // calendar, the 24th circled in red, by the arch
  const calTex = canvas(256, 320, (g) => { g.fillStyle = '#f9f4e8'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#d42b34'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('DECEMBER', 128, 44); g.fillStyle = '#3a3030'; g.font = '20px sans-serif'; for (let d = 1; d <= 31; d++) { const c = (d + 1) % 7; const r = Math.floor((d + 1) / 7); g.fillText(String(d), 28 + c * 33, 100 + r * 44); } const cx = 28 + ((24 + 1) % 7) * 33; const cy = 100 + Math.floor(25 / 7) * 44 - 7; g.strokeStyle = '#d42b34'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, 17, 17, 0, 0, PI * 2); g.stroke(); });
  const calendar = group(kitchen, [-2.52, 1.35, 1.5], -PI / 2); box(calendar, M.beam, [0.28, 0.35, 0.015], [0, 0, -0.004], false); put(calendar, new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.32), std('#ffffff', { map: calTex, roughness: 0.9 })), [0, 0, 0.005], false);
  // shelf with jars and mugs on the partition (north wall of the kitchen), a row of hooks, apple crate
  rbox(kitchen, M.beam, [0.9, 0.035, 0.16], [-3.35, 1.4, 0.75], 0.01); for (let i = 0; i < 4; i++) { const jc = [M.red, M.green, M.blue, M.straw][i]; cyl(kitchen, jc, 0.045, 0.045, 0.1 + 0.02 * (i % 2), [-3.7 + i * 0.17, 1.46 + 0.01 * (i % 2), 0.75], 14); cyl(kitchen, M.white, 0.048, 0.048, 0.02, [-3.7 + i * 0.17, 1.52 + 0.02 * (i % 2), 0.75], 14); }
  for (let i = 0; i < 4; i++) { const mg = group(kitchen, [-3.65 + i * 0.22, 1.12, 0.7]); cyl(mg, [M.red, M.white, M.blue, M.green][i], 0.035, 0.032, 0.07, [0, 0, 0], 12); put(mg, new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 12, PI), M.iron), [0.04, 0, 0], false).rotation.z = -PI / 2; }
  rbox(kitchen, M.beam, [0.9, 0.025, 0.04], [-3.35, 1.2, 0.67], 0.01);
  const crate = group(kitchen, [-3.45, 0, 2.9]); rbox(crate, oak, [0.4, 0.25, 0.3], [0, 0.125, 0], 0.015); for (let i = 0; i < 7; i++) ball(crate, M.apple, 0.05, [-0.14 + (i % 4) * 0.095, 0.27, -0.06 + Math.floor(i / 4) * 0.12], [1, 0.9, 1]);
  // kitchen garland and a wreath on the shutters' wall, a small red bow on the stove pipe
  for (let i = 0; i <= 14; i++) { const u = i / 14; ball(kitchen, i % 2 ? M.needle2 : M.needle, 0.045, [-4.39, 2.12 - 0.1 * abs(sin(u * PI * 1.0)), 0.8 + u * 2.2], [0.8, 0.8, 1.3]); if (i % 3 === 1) ball(kitchen, xm[i % 5], 0.02, [-4.36, 2.06 - 0.1 * abs(sin(u * PI)), 0.8 + u * 2.2]); }
  wreathAt(kitchen, [-2.52, 1.7, 1.15], -PI / 2, 0.18);
  ball(kitchen, M.red, 0.06, [-3.93, 1.74, 0.72], [1.4, 0.8, 0.6]);
  const kLight = lamp('#fff6ec', 0.75, 4.2, [-3.35, 1.88, 2.05]); L.kitchen = kLight;

  // ---------------- bedroom: west window, turned bed (pillow at the south end), window curtains, toy shelf, mobile, pictures
  box(bedroom, M.limewash, [0.02, 2.4, 2.65], [-4.415, 1.2, -1.675], false);
  for (const [z0, z1, y0, y1] of [[0.35, 0.55, 0, 2.4], [-0.35, 0.35, 0, 0.56], [-0.35, 0.35, 1.77, 2.4]]) box(bedroom, M.limewash, [0.02, y1 - y0, z1 - z0], [-4.415, (y0 + y1) / 2, (z0 + z1) / 2], false);
  const bw = group(house, [-4.5, 0, 0], PI / 2);          // window group, local +z faces west (outside)
  put(bw, new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.21), glassM), [0, 1.165, 0.0], false);
  for (const [sx, sy, px, py] of [[0.82, 0.09, 0, 1.815], [0.82, 0.09, 0, 0.515], [0.08, 1.36, -0.39, 1.165], [0.08, 1.36, 0.39, 1.165], [0.035, 1.21, 0, 1.165], [0.7, 0.035, 0, 1.165]]) box(bw, M.trim, [sx, sy, 0.1], [px, py, 0.1]);
  box(bw, M.snow, [0.9, 0.05, 0.14], [0, 0.545, 0.17], false); for (const sx of [-1, 1]) { box(bw, shutter, [0.22, 1.21, 0.05], [sx * 0.56, 1.165, 0.15]); ball(bw, M.white, 0.035, [sx * 0.56, 1.165, 0.18], [1, 1, 0.3]); }
  box(bedroom, M.pale, [0.3, 0.05, 0.82], [-4.28, 0.535, 0], false);
  cyl(bedroom, M.iron, 0.012, 0.012, 1.05, [-4.38, 1.86, 0], 8).rotation.x = PI / 2;
  const curtM = std('#f2c4d8', { roughness: 1, side: THREE.DoubleSide });
  for (const sz of [-1, 1]) { const cu = box(bedroom, curtM, [0.03, 1.25, 0.26], [-4.37, 1.22, sz * 0.4], false); cu.rotation.x = sz * 0.05; ball(bedroom, M.red, 0.035, [-4.35, 1.2, sz * 0.2], [0.6, 1.5, 1]); }
  const bedPillow = rbox(room, M.white, [0.56, 0.12, 0.34], [-3.9, 0.62, -0.68], 0.05);
  rbox(room, M.beam, [0.86, 0.78, 0.05], [-3.9, 0.39, -0.42], 0.025); for (const sx of [-1, 1]) ball(room, M.brass, 0.03, [sx * 0.4 - 3.9, 0.8, -0.42]);
  rbox(room, M.beam, [0.84, 0.5, 0.05], [-3.9, 0.25, -2.38], 0.02);
  ball(room, std('#f2c4d8'), 0.11, [-3.7, 0.69, -1.1], [1.5, 0.5, 1.2]);   // a cushion on the quilt
  // toy shelf on the partition (bedroom face z .54), blocks, ball, train, a bear
  rbox(bedroom, M.beam, [0.95, 0.035, 0.2], [-3.0, 1.2, 0.44], 0.01); rbox(bedroom, M.beam, [0.95, 0.035, 0.2], [-3.0, 0.82, 0.44], 0.01);
  for (let i = 0; i < 4; i++) rbox(bedroom, [M.red, M.blue, M.green, M.straw][i], [0.08, 0.08, 0.08], [-3.3 + i * 0.1, 1.26, 0.45], 0.012).rotation.y = i * 0.4;
  ball(bedroom, M.red, 0.055, [-2.85, 1.275, 0.44]); ball(bedroom, std('#c9a066'), 0.07, [-2.65, 0.89, 0.44]); ball(bedroom, std('#c9a066'), 0.045, [-2.65, 0.99, 0.45]);
  for (let i = 0; i < 3; i++) rbox(bedroom, [M.blue, M.red, M.green][i], [0.12, 0.07, 0.07], [-3.3 + i * 0.14, 0.875, 0.44], 0.015);
  for (let i = 0; i < 6; i++) { const st2 = ball(bedroom, std(['#fff0b8', '#fbe3a0'][i % 2]), 0.035, [-3.75 + (i % 3) * 0.06 + 0.0, 1.9 - (i % 2) * 0.17 - Math.floor(i / 3) * 0.05, -1.1 + (i % 3) * 0.0], [1, 1, 0.4]); void st2; }   // little star mobile above the bed
  for (const z of [-2.05, -1.55, -1.05]) { const fr = group(bedroom, [-4.4, 1.5 + (z === -1.55 ? 0.08 : 0), z], PI / 2); rbox(fr, M.beam, [0.28, 0.34, 0.025], [0, 0, 0], 0.008, false); box(fr, [std('#a9c9e8'), std('#f2c4d8'), std('#bfe3c8')][Math.round(z * 2 + 4) % 3], [0.22, 0.28, 0.01], [0, 0, 0.012], false); }
  // ---------------- main room: ringed rug, hall hBench, coat pegs, boot tray, lantern hook, slippers, photo wall, shelves, chest, bookcase
  for (const [rr, col, dy] of [[0.75, '#c9323a', 0.0], [0.64, '#f4efe2', 0.002], [0.52, '#2f8a5e', 0.004], [0.4, '#f4efe2', 0.006], [0.27, '#c9323a', 0.008], [0.14, '#f6c84a', 0.01]]) { const rg = put(room, new THREE.Mesh(new THREE.CircleGeometry(rr, 48), std(col, { roughness: 1 })), [-0.6, 0.008 + dy, 1.4], false); rg.rotation.x = -PI / 2; }
  const hBench = group(room, [-0.70, 0, 2.91]);
  rbox(hBench, oak, [0.9, 0.05, 0.32], [0, 0.235, 0], 0.02); for (const sx of [-1, 1]) rbox(hBench, oak, [0.05, 0.24, 0.3], [sx * 0.4, 0.12, 0], 0.015); rbox(hBench, oak, [0.8, 0.02, 0.28], [0, 0.08, 0], 0.008);
  rbox(hBench, std('#d85a5a', { roughness: 1 }), [0.3, 0.06, 0.27], [-0.22, 0.29, 0], 0.025); rbox(hBench, std('#6fa3d6', { roughness: 1 }), [0.24, 0.05, 0.25], [0.2, 0.285, 0], 0.025);
  rbox(room, oak, [0.9, 0.07, 0.025], [-0.70, 1.25, 3.055], 0.01, false);
  const pegXs = [-1.0, -0.8, -0.6, -0.4];
  for (const x of pegXs) { cyl(room, oak, 0.011, 0.011, 0.08, [x, 1.25, 3.015], 8).rotation.x = PI / 2; ball(room, oak, 0.02, [x, 1.25, 2.975]); }
  const coat = (x, col, s, trimC) => { const g = group(room, [x, 1.19, 2.955]); const cm = std(col, { roughness: 1 }); rbox(g, cm, [0.26 * s, 0.5 * s, 0.07], [0, -0.25 * s, 0], 0.03, false); ball(g, cm, 0.09 * s, [0, -0.01, -0.02], [1.2, 0.8, 0.9]); for (const sx of [-1, 1]) { const sl = ball(g, cm, 0.05 * s, [sx * 0.15 * s, -0.27 * s, 0.01], [0.55, 2.2, 0.55]); sl.rotation.z = -sx * 0.1; } rbox(g, std(trimC, { roughness: 1 }), [0.27 * s, 0.05, 0.075], [0, -0.45 * s, 0], 0.02, false); for (let i = 0; i < 3; i++) ball(g, M.brass, 0.012, [0, -0.12 * s - i * 0.11 * s, 0.04]); return g; };
  coat(-1.0, '#3f78c4', 1.0, '#f4efe2'); coat(-0.4, '#f2a0c0', 0.82, '#ffffff');
  { const sc = group(room, [-0.8, 1.2, 2.96]); for (let i = 0; i < 6; i++) rbox(sc, i % 2 ? M.white : M.red, [0.07, 0.09, 0.035], [0, -0.05 - i * 0.085, 0], 0.012, false); rbox(sc, M.red, [0.07, 0.04, 0.05], [0.01, -0.57, 0.0], 0.015, false); }
  { const ht = group(room, [-0.6, 1.2, 2.96]); ball(ht, std('#6aa88a', { roughness: 1 }), 0.085, [0, -0.07, 0], [1, 0.95, 1]); put(ht, new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.025, 8, 20), M.white), [0, -0.13, 0], false).rotation.x = PI / 2; ball(ht, M.white, 0.03, [0, 0.02, 0]); }
  cyl(room, M.iron, 0.007, 0.007, 0.1, [-1.22, 1.5, 3.02], 6).rotation.x = PI / 2; put(room, new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 12, PI * 1.4), M.iron), [-1.22, 1.46, 2.965], false);
  const tray = group(room, [0.02, 0, 3.02]); rbox(tray, M.iron, [0.4, 0.03, 0.2], [0, 0.015, 0], 0.01); for (const [w, d, x, z] of [[0.4, 0.02, 0, 0.1], [0.4, 0.02, 0, -0.1], [0.02, 0.2, 0.2, 0], [0.02, 0.2, -0.2, 0]]) box(tray, M.iron, [w, 0.05, d], [x, 0.03, z], false);
  const bootM = std('#6a4a32', { roughness: 0.7 });
  for (const x of [-0.1, 0.08]) { const b = group(tray, [x, 0.03, 0]); ball(b, bootM, 0.05, [0, 0.04, 0.03], [0.9, 0.8, 1.7]); cyl(b, bootM, 0.04, 0.045, 0.14, [0, 0.11, -0.03], 12); put(b, new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 14), M.wool), [0, 0.185, -0.03], false).rotation.x = PI / 2; }
  for (const x of [-1.0, -0.9]) { const sl = group(room, [x, 0, 2.97]); rbox(sl, std('#f2a0c0', { roughness: 1 }), [0.07, 0.04, 0.17], [0, 0.03, 0], 0.02, false); ball(sl, M.white, 0.025, [0, 0.07, 0.07]); }
  // family photo wall on the north wall above the rocking horse, shelf with books and toys, candles, chest, bookcase
  const frames = [[-2.2, 1.62, '#e9c9a0', 0.26, 0.32], [-1.9, 1.5, '#a9c9e8', 0.3, 0.24], [-1.58, 1.64, '#f2c4d8', 0.24, 0.3], [-1.82, 1.18, '#bfe3c8', 0.34, 0.24], [-1.48, 1.25, '#e0c8f0', 0.2, 0.26], [-2.2, 1.2, '#f6e08a', 0.22, 0.26]];
  for (const [x, y, c, w, h] of []) { /* v4: the family photo wall moved to the new corridor (Nick9House.js) */ rbox(room, M.beam, [w + 0.05, h + 0.05, 0.025], [x, y, -3.02], 0.01, false); box(room, std(c), [w, h, 0.01], [x, y, -3.006], false); ball(room, std('#d9a07a'), h * 0.16, [x - w * 0.12, y, -3.0], [1, 1.1, 0.3]); ball(room, std('#4a3c30'), h * 0.17, [x + w * 0.12, y + h * 0.02, -3.0], [1, 1.1, 0.3]); }
  rbox(room, oak, [0.9, 0.04, 0.2], [-0.3, 1.1, -2.94], 0.012);
  { const bkc = ['#c9323a', '#2f78c4', '#2f8a5e', '#f6c84a', '#8a4fb5', '#e8703a']; for (let i = 0; i < 6; i++) { const bk = rbox(room, std(bkc[i], { roughness: 0.7 }), [0.04 + (i % 3) * 0.01, 0.16 + (i % 2) * 0.04, 0.12], [-0.68 + i * 0.055, 1.2 + (i % 2) * 0.02, -2.94], 0.006, false); void bk; } ball(room, M.red, 0.04, [-0.2, 1.16, -2.94]); rbox(room, M.blue, [0.1, 0.07, 0.06], [-0.05, 1.155, -2.94], 0.012, false); cyl(room, M.straw, 0.012, 0.012, 0.1, [0.06, 1.17, -2.94], 8); }
  for (const [x, y, z] of [[0.35, 0.61, 3.0], [0.85, 0.61, 3.0], [2.7, 0.77, 3.0], [3.0, 0.77, 3.0]]) { cyl(room, std('#f8efd8', { roughness: 0.6 }), 0.03, 0.03, 0.09, [x, y + 0.045, z], 12); ball(room, glowMat('#ffdf9a', 2.4), 0.014, [x, y + 0.11, z], [1, 1.8, 1]); }
  const chest = group(room, [-3.0, 0, -6.75]); /* v4: moved from (-1.05,-2.83) into Johnny's bedroom */ rbox(chest, std('#c9323a', { roughness: 0.6 }), [0.5, 0.3, 0.34], [0, 0.15, 0], 0.03); cyl(chest, std('#c9323a', { roughness: 0.6 }), 0.17, 0.17, 0.5, [0, 0.3, 0], 20).rotation.z = PI / 2; chest.children[chest.children.length - 1].scale.set(1, 1, 0.6);
  for (const x of [-0.17, 0.17]) rbox(chest, M.brass, [0.04, 0.34, 0.36], [x, 0.17, 0], 0.01, false); ball(chest, M.brass, 0.02, [0, 0.27, 0.18]);
  ball(chest, std('#c9a066'), 0.07, [0.1, 0.44, 0.02], [1, 0.9, 1]); ball(chest, std('#c9a066'), 0.045, [0.1, 0.52, 0.02]);
  const bookcase = group(room, [4.17, 0, 2.35], -PI / 2);
  rbox(bookcase, mintPaint, [1.0, 1.05, 0.03], [0, 0.525, -0.115], 0.01); for (const sx of [-1, 1]) rbox(bookcase, mintPaint, [0.035, 1.05, 0.26], [sx * 0.4825, 0.525, 0], 0.012); rbox(bookcase, mintPaint, [1.0, 0.035, 0.26], [0, 1.0325, 0], 0.012);
  for (const y of [0.02, 0.37, 0.72]) rbox(bookcase, creamP, [0.93, 0.03, 0.24], [0, y, 0.0], 0.008);
  { const bc = ['#c9323a', '#2f78c4', '#2f8a5e', '#f6c84a', '#8a4fb5', '#e8703a']; const qq = rnd(333);
    for (const [y, n] of [[0.035, 12], [0.385, 10]]) { let x = -0.43; for (let i = 0; i < n; i++) { const w = 0.04 + qq() * 0.03; const h = 0.2 + qq() * 0.1; x += w / 2; rbox(bookcase, std(bc[(i * 5 + (y > 0.2 ? 2 : 0)) % 6], { roughness: 0.7 }), [w, h, 0.16], [x, y + h / 2, 0.0], 0.006, false); x += w / 2 + 0.006; } }
    for (let i = 0; i < 3; i++) rbox(bookcase, [M.red, M.blue, M.green][i], [0.12, 0.12, 0.12], [-0.28 + i * 0.16, 0.735 + 0.06, 0.0], 0.02, false); ball(bookcase, std('#c9a066'), 0.07, [0.22, 0.835, 0.0]); ball(bookcase, std('#c9a066'), 0.045, [0.22, 0.93, 0.0]); cyl(bookcase, M.red, 0.07, 0.07, 0.14, [0.38, 0.81, 0.0], 14); }
  // cushions: on the armchair seat's arm roll and by the hearth
  rbox(room, std('#e8a0b0', { roughness: 1 }), [0.24, 0.22, 0.07], [-0.1, 0.5, -1.62], 0.03, false).rotation.set(-0.3, 0.3, 0.1);
  // ---------------- front porchG: flush boards x -2.6..-1.1, z 3.29..4.4 (deck top .10), posts, pent roof, lantern, reindeer bucket
  const deckM = std('#ffffff', { map: courses('#b8935f', 'rgba(40,25,10,0.5)', 8, 95), roughness: 0.8 });
  const porchG = group(root);
  box(porchG, deckM, [1.5, 0.1, 1.11], [-1.85, 0.05, 3.845]); box(porchG, M.snow, [1.3, 0.05, 0.2], [-1.85, 0.03, 4.5], false);
  const candyTex = canvas(64, 128, (g) => { g.fillStyle = '#f6f1e8'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#d42b34'; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(64, i * 32 - 40); g.lineTo(64, i * 32 - 12); g.lineTo(0, i * 32 + 28); g.closePath(); g.fill(); } }, [1, 2]);
  const candyM = std('#ffffff', { map: candyTex, roughness: 0.5 });
  for (const x of [-2.5, -1.2]) { cyl(porchG, candyM, 0.05, 0.05, 2.1, [x, 1.15, 4.3], 14); ball(porchG, M.snow, 0.07, [x, 2.19, 4.3], [1, 0.4, 1]); rbox(porchG, M.white, [0.14, 0.1, 0.14], [x, 0.15, 4.3], 0.03); }
  const proof = group(porchG, [-1.85, 2.4, 3.95]); proof.rotation.x = 0.185;
  rbox(proof, M.slate, [1.95, 0.07, 1.4], [0, 0, 0], 0.025); rbox(proof, M.snow, [1.9, 0.1, 1.38], [0, 0.085, 0.0], 0.04, false);
  for (let i = 0; i < 6; i++) ball(proof, M.snow, 0.09, [-0.8 + i * 0.32, 0.03, 0.72], [1.4, 0.7, 0.8]);
  box(porchG, M.trim, [1.9, 0.09, 0.05], [-1.85, 2.33, 4.62], false);
  for (let i = 0; i <= 12; i++) { const u = i / 12; ball(porchG, i % 2 ? M.needle2 : M.needle, 0.05, [-2.5 + u * 1.3, 2.2 - 0.12 * sin(u * PI), 4.52], [1.2, 0.8, 0.9]); if (i % 4 === 2) ball(porchG, M.red, 0.045, [-2.5 + u * 1.3, 2.17 - 0.12 * sin(u * PI), 4.56], [1.4, 0.8, 0.6]); else if (i % 2) ball(porchG, xm[i % 5], 0.02, [-2.5 + u * 1.3, 2.14 - 0.12 * sin(u * PI), 4.56]); }
  const pLanternBulb = gmat('#fff6e8', 2.2); { const g = group(porchG, [-1.85, 1.9, 3.55]); cyl(g, M.iron, 0.004, 0.004, 0.3, [0, 0.32, 0], 5); cyl(g, M.iron, 0.07, 0.05, 0.04, [0, 0.14, 0], 12); ball(g, pLanternBulb, 0.065, [0, 0.06, 0], [1, 1.2, 1]); cyl(g, M.iron, 0.02, 0.08, 0.05, [0, 0.0 + 0.1, 0], 12); cyl(g, M.iron, 0.055, 0.04, 0.025, [0, -0.06, 0], 12); }
  const matM = std('#c9323a', { roughness: 1 }); rbox(porchG, matM, [0.8, 0.012, 0.5], [-1.85, 0.106, 3.78], 0.005, false);
  // reindeer bucket (-1.35, 4.10) with a carrot slot; a card on its handle
  const bucket = group(porchG, [-1.35, 0.1, 4.1]);
  cyl(bucket, std('#8aa1b8', { roughness: 0.4, metalness: 0.6 }), 0.17, 0.14, 0.3, [0, 0.15, 0], 24); for (const y of [0.05, 0.25]) { put(bucket, new THREE.Mesh(new THREE.TorusGeometry(0.16 - (y < 0.1 ? 0.02 : 0), 0.008, 6, 24), M.iron), [0, y, 0], false).rotation.x = PI / 2; }
  put(bucket, new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.01, 6, 20, PI), M.iron), [0, 0.3, 0], false);
  ball(bucket, std('#d9bd6a', { roughness: 1 }), 0.15, [0, 0.29, 0], [1, 0.3, 1]);
  const slot = box(bucket, M.leather, [0.05, 0.018, 0.22], [0, 0.325, 0], false); void slot;
  const bucketCard = canvas(128, 64, (g) => { g.fillStyle = '#f6efdc'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#c9323a'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('FOR THE', 64, 26); g.fillText('REINDEER', 64, 50); });
  put(bucket, new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.075), std('#ffffff', { map: bucketCard })), [0, 0.13, 0.172], false);
  // ---------------- paths, light stakes
  const footTex = canvas(64, 128, (g) => { g.fillStyle = '#d3dcec'; g.fillRect(0, 0, 64, 128); g.fillStyle = 'rgba(70,86,120,0.25)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(i % 2 ? 20 : 44, 16 + i * 32, 6, 11, 0, 0, PI * 2); g.fill(); } }, [1, 1]);
  const pathMat = (len) => { const t = footTex.clone(); t.needsUpdate = true; t.repeat.set(1, len / 2); return std('#ffffff', { map: t, roughness: 1 }); };
  box(root, pathMat(7.6), [1.0, 0.012, 7.6], [-1.85, 0.006, 8.2], false);
  box(root, pathMat(10), [1.0, 0.012, 10.0], [-8.6, 0.006, 7.0], false);
  const stake = (x, z) => { cyl(root, M.iron, 0.012, 0.016, 0.6, [x, 0.3, z], 8); ball(root, gmat('#fff6ec', 1.9), 0.06, [x, 0.66, z], [1, 1.2, 1]); cyl(root, M.red, 0.015, 0.07, 0.05, [x, 0.74, z], 10); };
  for (const z of [5.6, 7.6, 9.6, 11.2]) { stake(-2.5, z); stake(-1.2, z); }
  // ---------------- HOLLY LANE: picket fence z 12.0 (pickets .72), gates, road, kerb and pavement
  const pkShape = new THREE.Shape(); { const pw = 0.034; pkShape.moveTo(-pw, 0); pkShape.lineTo(pw, 0); pkShape.lineTo(pw, 0.65); pkShape.absarc(0, 0.65, pw, 0, PI, false); pkShape.lineTo(-pw, 0); }
  const pkGeo = new THREE.ExtrudeGeometry(pkShape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 6 }); pkGeo.translate(0, 0, -0.01);
  const fenceMat = std('#f6f1e8', { roughness: 0.7 });
  const fenceRuns = [[-9.8, -9.2], [-8.0, -2.45], [-1.25, 10.0]];
  let nPk = 0; for (const [x0, x1] of fenceRuns) nPk += Math.floor((x1 - x0) / 0.12) + 1;
  const pickets = new THREE.InstancedMesh(pkGeo, fenceMat, nPk); pickets.castShadow = true; pickets.receiveShadow = true; { let ip = 0; const mm = new THREE.Matrix4(); const pr = rnd(404); for (const [x0, x1] of fenceRuns) for (let x = x0 + 0.04; x <= x1 - 0.02; x += 0.12) { if (ip >= nPk) break; mm.makeScale(1, 1 + (pr() - 0.5) * 0.05, 1); mm.setPosition(x, 0, 12.0); pickets.setMatrixAt(ip++, mm); } pickets.count = ip; pickets.instanceMatrix.needsUpdate = true; } root.add(pickets);
  for (const [x0, x1] of fenceRuns) {
    for (const y of [0.18, 0.5]) { box(root, fenceMat, [x1 - x0, 0.045, 0.03], [(x0 + x1) / 2, y, 11.97]); box(root, M.snow, [x1 - x0, 0.015, 0.04], [(x0 + x1) / 2, y + 0.03, 11.97], false); }
    const np = Math.max(2, Math.round((x1 - x0) / 2) + 1);
    for (let i = 0; i < np; i++) { const x = x0 + (x1 - x0) * i / (np - 1); rbox(root, fenceMat, [0.09, 0.82, 0.09], [x, 0.41, 11.95], 0.025); ball(root, M.snow, 0.065, [x, 0.84, 11.95], [1, 0.5, 1]); }
  }
  const makeGate = (hingeX, closed) => {
    const g = group(root, [hingeX, 0, 12.0]); const leaf = group(g);
    rbox(leaf, fenceMat, [1.14, 0.05, 0.04], [0.57, 0.18, 0], 0.01); rbox(leaf, fenceMat, [1.14, 0.05, 0.04], [0.57, 0.5, 0], 0.01); rbox(leaf, fenceMat, [0.07, 0.76, 0.04], [1.08, 0.38, 0], 0.01); rbox(leaf, fenceMat, [0.07, 0.76, 0.04], [0.04, 0.38, 0], 0.01);
    const dg = box(leaf, fenceMat, [1.2, 0.04, 0.03], [0.57, 0.34, 0.02]); dg.rotation.z = 0.5;
    for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(pkGeo, fenceMat); p.position.set(0.1 + i * 0.125, 0, 0.0); p.castShadow = true; leaf.add(p); }
    ball(leaf, M.brass, 0.022, [1.04, 0.45, 0.04]);
    const api = { group: g, leaf, setOpen(k) { leaf.rotation.y = k * 1.45; } }; api.setOpen(closed ? 0 : 1); return api;
  };
  const ourGate = makeGate(-2.45, false); const roseGate = makeGate(-9.2, true);
  for (const [x, y, z] of [[-2.51, 0, 12.0], [-1.19, 0, 12.0], [-9.26, 0, 12.0], [-7.94, 0, 12.0]]) { rbox(root, fenceMat, [0.12, 0.98, 0.12], [x, 0.49, z], 0.03); ball(root, M.snow, 0.085, [x, 1.0, z], [1, 0.5, 1]); }
  wreathAt(root, [-2.51, 0.7, 12.08], 0, 0.1); wreathAt(root, [-1.19, 0.7, 12.08], 0, 0.1);
  const mailbox = group(root, [-7.94, 0.98, 11.9]); rbox(mailbox, M.red, [0.2, 0.14, 0.14], [0, 0.07, 0], 0.04); ball(mailbox, M.red, 0.07, [0, 0.14, 0], [1.4, 0.7, 1]); box(mailbox, M.white, [0.08, 0.012, 0.01], [0, 0.07, 0.075], false);
  const roadTex = canvas(256, 64, (g, w, h) => { const q = rnd(55); g.fillStyle = '#c6cfe2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${q() > 0.5 ? '255,255,255' : '120,135,170'},${0.08 + 0.1 * q()})`; g.fillRect(q() * w, q() * h, 1 + q() * 3, 1 + q() * 2); } for (const [f, a, wd] of [[0.125, 0.42, 5], [0.375, 0.42, 5], [0.72, 0.18, 3], [0.8, 0.18, 3]]) { g.strokeStyle = `rgba(88,102,138,${a})`; g.lineWidth = wd; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, f * h + sin(x * 0.07 + f * 9) * 1.2); g.stroke(); } const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(236,240,248,0.85)'); gr.addColorStop(0.14, 'rgba(236,240,248,0)'); gr.addColorStop(0.86, 'rgba(236,240,248,0)'); gr.addColorStop(1, 'rgba(236,240,248,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [8, 1]);
  const road = put(root, new THREE.Mesh(new THREE.PlaneGeometry(30.7, 2.4), std('#ffffff', { map: roadTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), [7.15, 0.016, 13.8], false); road.rotation.x = -PI / 2;
  { const bq = rnd(606); const gA = lumpy(0.4, 61, 2); const gB = lumpy(0.3, 62, 2); for (let x = -8.2; x < 22.4; x += 0.7 + bq() * 0.5) { const m = put(root, new THREE.Mesh(bq() > 0.5 ? gA : gB, M.snow), [x, 0.02, 12.45 + bq() * 0.15], false); m.scale.set(1.1 + bq() * 0.9, 0.38 + bq() * 0.18, 0.5 + bq() * 0.2); } }
  box(root, M.granite, [30.7, 0.1, 0.08], [7.15, 0.05, 15.04], false); box(root, std('#dfe3ee', { roughness: 0.95 }), [30.7, 0.09, 0.56], [7.15, 0.045, 15.32], false); box(root, M.snow, [30.7, 0.03, 0.5], [7.15, 0.1, 15.32], false);
  // five lamp posts with wreaths and near-white lights; halos and light pools (night only)
  const lampFx = [];
  const lampPost = (x, z, toward) => {
    const g = group(root, [x, 0, z]);
    cyl(g, M.iron, 0.11, 0.15, 0.22, [0, 0.11, 0], 14); cyl(g, M.iron, 0.05, 0.068, 2.3, [0, 1.25, 0], 12); cyl(g, M.iron, 0.08, 0.08, 0.05, [0, 0.5, 0], 12); cyl(g, M.iron, 0.065, 0.065, 0.04, [0, 2.3, 0], 12);
    cyl(g, M.iron, 0.14, 0.11, 0.05, [0, 2.43, 0], 14); ball(g, gmat('#fff7ee', 2.4), 0.115, [0, 2.57, 0], [1, 1.2, 1]);
    for (let i = 0; i < 4; i++) box(g, M.iron, [0.012, 0.25, 0.012], [cos(i * PI / 2 + PI / 4) * 0.095, 2.57, sin(i * PI / 2 + PI / 4) * 0.095], false);
    put(g, new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.14, 14), M.iron), [0, 2.78, 0], false); ball(g, M.snow, 0.13, [0, 2.83, 0], [1, 0.4, 1]); ball(g, M.iron, 0.025, [0, 2.88, 0]);
    const w = group(g, [0, 1.75, toward * 0.2]); put(w, new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 28), M.needle2), [0, 0, 0]); for (let i = 0; i < 10; i++) ball(w, gmat(i % 2 ? '#ffdf9a' : '#fff4e6', 1.8), 0.014, [cos(i * 0.628) * 0.2, sin(i * 0.628) * 0.2, 0.06]); for (const sx of [-1, 1]) ball(w, M.red, 0.06, [sx * 0.06, -0.22, 0.04], [1.4, 0.8, 0.5]); ball(w, M.red, 0.04, [0, -0.2, 0.05]);
    const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#fff6ec', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, fog: false })); hs.scale.setScalar(1.5); hs.position.set(x, 2.57, z); root.add(hs);
    const pool = put(root, new THREE.Mesh(new THREE.CircleGeometry(2.1, 32), new THREE.MeshBasicMaterial({ map: puffTex, color: '#fff2e0', transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending })), [x, 0.03, z + toward * 0.3], false); pool.rotation.x = -PI / 2;
    lampFx.push({ hs, pool }); return g;
  };
  for (const [x, z, t] of [[-5.0, 12.3, 1], [1.2, 12.3, 1], [7.5, 12.3, 1], [-1.5, 15.3, -1], [4.5, 15.3, -1]]) lampPost(x, z, t);
  { const festoon = (x0, z0, x1, z1) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(V(x0 + (x1 - x0) * u, 2.85 - 0.4 * sin(u * PI), z0 + (z1 - z0) * u)); } put(root, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.006, 5), M.black), [0, 0, 0], false); for (let i = 1; i < 24; i++) ball(root, xm[i % 5], 0.028, [pts[i].x, pts[i].y - 0.03, pts[i].z], [1, 1.3, 1]); }; festoon(1.2, 12.3, 4.5, 15.3); festoon(-1.5, 15.3, -5.0, 12.3); festoon(7.5, 12.3, 4.5, 15.3); }
  const sign = group(root, [-6.5, 0, 15.3]); cyl(sign, M.iron, 0.03, 0.03, 2.3, [0, 1.15, 0], 10); ball(sign, M.iron, 0.05, [0, 2.32, 0]);
  { const stx = canvas(256, 64, (g) => { g.fillStyle = '#2f7a52'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#f6f1e8'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56); g.fillStyle = '#f6f1e8'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('HOLLY LANE', 128, 44); }); for (const s of [1, -1]) { const pl = rbox(sign, std('#ffffff', { map: stx }), [0.62, 0.16, 0.02], [0, 2.18, s * 0.04], 0.02); pl.rotation.y = s > 0 ? 0 : PI; } }
  // village tree with a star at the west end of the lane, on a little green
  const vg = put(root, new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), std('#dfe6f2', { roughness: 1 })), [-10.0, 0.02, 13.8], false); vg.rotation.x = -PI / 2;
  /** the soft tiered Christmas tree of the room, any size: scale s; dense = all baubles, lights and tinsel; lightMode = glow mode of the bulbs */
  const xmasTree = (parent, pos, s, dense, lightMode) => {
    const tg = group(parent, pos); tg.scale.setScalar(s);
    cyl(tg, M.beam, 0.1, 0.12, 0.42, [0, 0.21, 0], 12);
    // v4: soft layered tiers (same builder as the hill conifers): rounded drooping scalloped rim, smooth normals, no snow (it is decorated)
    const tm = []; const tr = rnd(77);
    TIERS.forEach(([y, rrb, h], t) => { const { needle, snow } = tierParts(rrb, h, dense ? 30 : 20, 5 + (t % 2), t * 0.7, tr, 0, (t % 2 ? FC.b : FC.a).clone().multiplyScalar(0.95)); needle.translate(0, y, 0); tm.push(needle); snow.dispose(); });
    put(tg, new THREE.Mesh(mergeGeometries(tm), new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.95 })), [0, 0, 0]);
    /** a point on the surface of tier t: angle a, height fraction f (0 rim .. 1 apex), pushed out by `out` */
    const surf = (t, a, f, out = 0) => { const [y, rr, h] = TIERS[t]; const n = 5 + (t % 2); const ph = t * 0.7; const r = 1 - f ** (1 / 1.3); const rw = r * (1 + 0.075 * sin(n * a + ph) * r + 0.03 * sin((n * 2 + 1) * a + ph * 2) * r); const yy = h * f - 0.05 * h * max(0, sin(n * a + ph + 0.5)) * r * r; return [cos(a) * (rw * rr + out), y + yy, sin(a) * (rw * rr + out)]; };
    // v4: every bauble, bulb and tinsel bead is an instance (one draw call per material and size)
    const acc = new Map(); const add = (mat, r, p) => { const k = mat.uuid + '|' + r; let e = acc.get(k); if (!e) acc.set(k, e = { mat, r, list: [] }); e.list.push(p); };
    TIERS.forEach(([, rrt], t) => {
      const nb = Math.max(4, Math.round(rrt * (dense ? 13 : 7))); for (let k = 0; k < nb; k++) add(shiny[(k + t) % 4], 0.062 - t * 0.006, surf(t, (k + t * 0.5) / nb * PI * 2, 0.16, 0.025));
      const nl = Math.round(rrt * (dense ? 24 : 16)); for (let k = 0; k < nl; k++) add(gmat(['#fff6ec', '#ffd28a', '#fff6ec', '#9fc8ff', '#ff9a8a'][k % 5], 2.0, lightMode), 0.022, surf(t, (k + 0.35) / nl * PI * 2, 0.34 + 0.08 * sin((k + 0.35) / nl * PI * 6), 0.012));
      if (dense) { const nt = Math.round(rrt * 60); for (let k = 0; k < nt; k++) { const u = k / nt; add(tinsel, 0.016, surf(t, u * PI * 2, 0.05 + 0.2 * abs(sin(u * PI * 5)), 0.008)); } }
    });
    for (const { mat, r, list } of acc.values()) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, r < 0.03 ? 8 : 14, r < 0.03 ? 6 : 10), mat, list.length); const m4 = new THREE.Matrix4(); list.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.frustumCulled = false; tg.add(im); }
    const st2 = put(tg, new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.04, bevelEnabled: false }), gmat('#fff6dd', 1.15, 'always')), [0, 2.27, -0.02], false); st2.scale.setScalar(1.25); // v4: star 2.2 -> 1.15 (it flared)
    put(tg, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.86, 0.06, 40, 1, true), std('#c92f3a', { roughness: 1, side: THREE.DoubleSide })), [0, 0.04, 0]);
    return { group: tg, star: st2 };
  };
  const VS = 2.3; const vt = xmasTree(root, [-10.0, 0, 13.8], VS, true, 'night'); const vtree = vt.group; const vstar = vt.star;
  { const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#fff6ec', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6, fog: false })); hs.scale.setScalar(1.6); hs.position.set(-10.0, 2.3 * VS, 13.8); root.add(hs); lampFx.push({ hs, pool: null }); }
  for (const [x, z, c] of [[-10.7, 14.9, '#3f78c4'], [-9.6, 15.1, '#d42b34'], [-10.1, 12.7, '#2f9a62']]) { const pr = group(root, [x, 0.02, z], x); box(pr, std(c, { roughness: 0.5 }), [0.3, 0.24, 0.26], [0, 0.12, 0]); box(pr, M.white, [0.31, 0.25, 0.04], [0, 0.12, 0], false); box(pr, M.white, [0.04, 0.25, 0.27], [0, 0.12, 0], false); }
  // ducks on the pond
  const ducks = [];
  { const dm = std('#f7f4ea', { roughness: 0.8 }); const dcol = std('#e8a02c', { roughness: 0.6 }); for (const [x, z, ry] of [[1.85, 8.4, 0.8], [2.55, 8.85, -0.4]]) { // v4: 3 -> 2 ducks
 const d = group(root, [x, 0.012, z], ry); ball(d, dm, 0.1, [0, 0.09, 0], [1, 0.8, 1.35]); ball(d, dm, 0.055, [0, 0.19, 0.09]); put(d, new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 8), dcol), [0, 0.185, 0.15], false).rotation.x = PI / 2; for (const sx of [-1, 1]) { ball(d, M.black, 0.009, [sx * 0.03, 0.2, 0.125]); ball(d, std('#e9e4d4'), 0.05, [sx * 0.09, 0.1, -0.02], [0.4, 0.8, 1.2]); } ball(d, dm, 0.04, [0, 0.12, -0.14], [0.7, 0.7, 1.1]); for (const sx of [-1, 1]) cyl(d, dcol, 0.008, 0.008, 0.05, [sx * 0.04, 0.03, 0.0], 5); ducks.push(d); } }
  // ---------------- ROSE COTTAGE (west neighbour): white plaster, blue shutters, rounded thatch, lit east window facing Susy's window, shallow lit interior
  const rose = group(root);
  const plaster = std('#ffffff', { map: canvas(128, 128, (g, w, h) => { const q = rnd(88); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${q() > 0.5 ? '255,255,255' : '150,140,120'},${0.05 + 0.08 * q()})`; g.beginPath(); g.arc(q() * w, q() * h, 1 + q() * 4, 0, PI * 2); g.fill(); } }), roughness: 0.95 });
  const lemon = std('#ffffff', { map: courses('#fbefc8', 'rgba(150,110,30,0.10)', 6, 141, true), emissive: '#1a160a', roughness: 0.9 });
  const roseBlue = std('#6fa8dc', { roughness: 0.55 });
  box(rose, plaster, [3.2, 2.3, 0.14], [-8.0, 1.15, -2.33]); box(rose, plaster, [0.14, 2.3, 4.4], [-9.53, 1.15, -0.2]); box(rose, plaster, [3.2, 2.3, 0.14], [-8.0, 1.15, 1.93]);
  for (const [z0, z1, y0, y1] of [[-2.4, -0.45, 0, 2.3], [0.45, 2.0, 0, 2.3], [-0.45, 0.45, 0, 0.8], [-0.45, 0.45, 1.8, 2.3]]) box(rose, plaster, [0.14, y1 - y0, z1 - z0], [-6.47, (y0 + y1) / 2, (z0 + z1) / 2]);
  box(rose, M.granite, [3.3, 0.06, 4.5], [-8.0, 0.03, -0.2], false);
  // the lit room box behind the east window: x -8.0 .. -6.54, z -1.1 .. 1.1, ceiling 2.2 (the rest of the cottage is shut)
  const rr = group(rose, [0, 0.03, 0]); const roseRoom = rr;
  box(rr, std('#c9a772', { roughness: 0.7 }), [1.46, 0.04, 2.2], [-7.27, 0.02, 0], false);
  box(rr, lemon, [0.06, 2.2, 2.2], [-8.0, 1.1, 0], false); for (const sz of [-1, 1]) box(rr, lemon, [1.46, 2.2, 0.06], [-7.27, 1.1, sz * 1.1], false);
  box(rr, lemon, [1.46, 0.05, 2.2], [-7.27, 2.22, 0], false);
  for (const [z0, z1, y0, y1] of [[-1.1, -0.45, 0, 2.2], [0.45, 1.1, 0, 2.2], [-0.45, 0.45, 0, 0.8], [-0.45, 0.45, 1.8, 2.2]]) box(rr, lemon, [0.02, y1 - y0, z1 - z0], [-6.55, (y0 + y1) / 2, (z0 + z1) / 2], false);
  box(rr, M.red, [0.02, 0.07, 2.2], [-6.55, 0.04, 0], false); for (const sz of [-1, 1]) box(rr, M.red, [1.46, 0.07, 0.02], [-7.27, 0.04, sz * 1.085], false);
  const rugR = put(rr, new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), std('#d9a0b8', { roughness: 1 })), [-7.2, 0.045, 0.0], false); rugR.rotation.x = -PI / 2;
  // crib
  const crib = group(rr, [-7.7, 0.04, -0.62]); const cribM = std('#fbf6ec', { roughness: 0.5 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(crib, cribM, 0.022, 0.02, 0.62, [sx * 0.26, 0.31, sz * 0.46], 8);
  for (const sx of [-1, 1]) { rbox(crib, cribM, [0.03, 0.03, 0.94], [sx * 0.26, 0.55, 0], 0.01); for (let i = 0; i < 10; i++) cyl(crib, cribM, 0.007, 0.007, 0.3, [sx * 0.26, 0.4, -0.4 + i * 0.089], 5); }
  for (const sz of [-1, 1]) { rbox(crib, cribM, [0.55, 0.05, 0.03], [0, 0.55, sz * 0.46], 0.01); for (let i = 0; i < 6; i++) cyl(crib, cribM, 0.007, 0.007, 0.3, [-0.2 + i * 0.08, 0.4, sz * 0.46], 5); }
  rbox(crib, std('#f2c4d8', { roughness: 1 }), [0.5, 0.1, 0.88], [0, 0.26, 0], 0.04); rbox(crib, std('#bcd7ee', { roughness: 1 }), [0.46, 0.04, 0.5], [0, 0.33, 0.15], 0.02);
  cyl(crib, M.iron, 0.004, 0.004, 0.4, [0, 0.8, 0], 5); for (let i = 0; i < 4; i++) ball(crib, [M.red, M.straw, M.blue, M.green][i], 0.03, [cos(i * 1.57) * 0.1, 0.6 - (i % 2) * 0.03, sin(i * 1.57) * 0.1]);
  // small lit tree
  const rtree = xmasTree(rr, [-7.55, 0.04, 0.72], 0.4, false, 'rose').group;
  box(rr, std('#b58a5a'), [0.02, 0.4, 0.5], [-7.97, 1.3, -0.1], false); box(rr, std('#a9c9e8'), [0.01, 0.32, 0.42], [-7.96, 1.3, -0.1], false);
  wreathAt(rr, [-7.96, 1.4, 0.6], PI / 2, 0.13);
  rbox(rr, oak, [0.2, 0.04, 0.5], [-7.88, 0.95, -0.9], 0.01); ball(rr, M.red, 0.05, [-7.88, 1.02, -0.8]); ball(rr, std('#c9a066'), 0.05, [-7.88, 1.02, -1.0]);
  // ceiling lamp (the "rose lamp"): near-white, dims at 96.2 s in update
  cyl(rr, M.iron, 0.004, 0.004, 0.2, [-7.2, 2.1, 0.0], 5); put(rr, new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.1, 18, 1, true), std('#f7f2e6', { side: THREE.DoubleSide, emissive: '#6b6558' })), [-7.2, 1.95, 0.0], false); const roseBulb = gmat('#fff7ee', 2.0, 'rose'); ball(rr, roseBulb, 0.04, [-7.2, 1.93, 0.0]);
  L.rose = lamp('#fff4e8', 0.9, 3.4, [-7.25, 1.8, 0.0]);
  // east window outside: frame, glass, snow ledge with a holly box, shutters, pink curtains inside
  for (const [sy, sz, py, pz] of [[0.09, 1.1, 1.845, 0], [0.09, 1.1, 0.755, 0], [1.1, 0.08, 1.3, -0.5], [1.1, 0.08, 1.3, 0.5]]) box(rose, M.trim, [0.1, sy, sz], [-6.36, py, pz], false);
  put(rose, new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), glassM), [-6.43, 1.3, 0], false).rotation.y = PI / 2;
  rbox(rose, oak, [0.18, 0.1, 1.15], [-6.3, 0.7, 0], 0.02); box(rose, M.snow, [0.16, 0.04, 1.05], [-6.3, 0.77, 0], false); for (let i = 0; i < 7; i++) { ball(rose, M.needle2, 0.06, [-6.3, 0.8, -0.45 + i * 0.15], [1, 0.8, 1]); if (i % 2) ball(rose, M.berry, 0.022, [-6.27, 0.86, -0.45 + i * 0.15]); }
  for (const sz of [-1, 1]) { rbox(rose, roseBlue, [0.05, 1.05, 0.24], [-6.33, 1.3, sz * 0.7], 0.012); ball(rose, M.white, 0.03, [-6.3, 1.3, sz * 0.7], [0.5, 1, 1]); const cu = box(rr, std('#f6dce6', { roughness: 1, side: THREE.DoubleSide }), [0.03, 1.0, 0.18], [-6.6, 1.3, sz * 0.5], false); void cu; }
  // south wall: blue door, lit round window, wreath, pots
  const rdoor = group(rose, [-8.6, 0, 2.0]); rbox(rdoor, roseBlue, [0.9, 1.9, 0.07], [0, 0.95, 0.04], 0.03); for (const s of [-1, 1]) rbox(rdoor, M.trim, [0.07, 1.98, 0.09], [s * 0.5, 0.99, 0.04], 0.02); rbox(rdoor, M.trim, [1.08, 0.08, 0.09], [0, 1.96, 0.04], 0.02); ball(rdoor, M.brass, 0.035, [0.32, 0.95, 0.1]); wreathAt(rdoor, [0, 1.45, 0.12], 0, 0.2);
  rdoor.rotation.y = 0; { const lw = group(rose, [-7.4, 1.3, 2.0]); cyl(lw, gmat('#fff6ea', 1.2), 0.26, 0.26, 0.03, [0, 0, 0.0], 24).rotation.x = PI / 2; put(lw, new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 28), M.trim), [0, 0, 0.02]); box(lw, M.trim, [0.04, 0.5, 0.03], [0, 0, 0.03], false); box(lw, M.trim, [0.5, 0.04, 0.03], [0, 0, 0.03], false); }
  const rlBulb = gmat('#fff6e8', 2.0); { const g = group(rose, [-9.35, 1.9, 2.1]); cyl(g, M.iron, 0.01, 0.01, 0.2, [0, 0.0, -0.05], 6).rotation.x = PI / 2; ball(g, rlBulb, 0.06, [0, -0.04, 0.05], [1, 1.2, 1]); cyl(g, M.iron, 0.045, 0.06, 0.04, [0, 0.07, 0.05], 12); }
  for (const x of [-9.3, -7.9]) { const pot = group(rose, [x, 0.22, 2.25]); cyl(pot, std('#c8663f'), 0.14, 0.1, 0.2, [0, 0.1, 0], 14); ball(pot, M.snow, 0.13, [0, 0.21, 0], [1, 0.35, 1]); for (let i = 0; i < 5; i++) ball(pot, M.needle2, 0.045, [cos(i * 1.3) * 0.06, 0.27 + (i % 2) * 0.03, sin(i * 1.3) * 0.06]); ball(pot, M.berry, 0.025, [0.03, 0.35, 0.02]); }
  // rounded thatch roof: an arch extruded along the ridge (north-south), plaster ends, snow cap, chimney
  const thatchM = std('#ffffff', { map: canvas(128, 128, (g, w, h) => { const q = rnd(77); g.fillStyle = '#c9a766'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${q() > 0.5 ? '255,235,170' : '110,80,30'},${0.12 + 0.2 * q()})`; g.lineWidth = 1; const x = q() * w; const y = q() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q() - 0.5) * 5, y + 8 + q() * 18); g.stroke(); } }, [1, 1]), roughness: 1 });
  { const hw = 2.0; const rise = 1.2; const sh = new THREE.Shape(); sh.moveTo(-hw, 0); sh.lineTo(hw, 0); for (let i = 0; i <= 28; i++) { const a = i / 28 * PI; sh.lineTo(cos(a) * hw, sin(a) * rise); } sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 4.76, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 3, curveSegments: 4 }); geo.translate(0, 0, -2.38);
    const th = put(rose, new THREE.Mesh(geo, [thatchM, thatchM]), [-8.0, 2.28, -0.2]);
    const sh2 = new THREE.Shape(); for (let i = 0; i <= 22; i++) { const a = (0.3 + i / 22 * 0.4) * PI; const x = cos(a) * (hw + 0.11); const y = sin(a) * (rise + 0.13); i ? sh2.lineTo(x, y) : sh2.moveTo(x, y); } for (let i = 22; i >= 0; i--) { const a = (0.3 + i / 22 * 0.4) * PI; sh2.lineTo(cos(a) * (hw - 0.1), sin(a) * (rise - 0.12)); } sh2.closePath();
    put(rose, new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, { depth: 4.5, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), M.snow), [-8.0, 2.28, -2.45], false); void th; }
  { const ch = group(rose, [-8.9, 0, -1.2]); rbox(ch, plaster, [0.55, 1.5, 0.55], [0, 3.65, 0], 0.05); rbox(ch, M.snow, [0.62, 0.1, 0.62], [0, 4.44, 0], 0.04); box(ch, M.black, [0.3, 0.02, 0.3], [0, 4.5, 0], false); }
  for (let i = 0; i < 16; i++) ball(rose, xm[i % 5], 0.022, [-9.5 + i * 0.2, 2.17 - 0.06 * abs(sin(i * 0.9)), 2.04]);
  // ---------------- SOUTH SIDE OF THE LANE (fronts at z 15.6): Grandpa Tom's house, Cocoa Corner bakery, Mr Bun's toy and book shop
  const litWin = (parent, pos, w, h, ry, color, mode = 'night', trim = M.trim, k = 1.5) => {
    const g = group(parent, pos, ry); const m = gmat(color, k, mode);
    box(g, m, [w, h, 0.03], [0, 0, 0], false);
    for (const x of [-w / 2, 0, w / 2]) box(g, trim, [x ? 0.07 : 0.035, h + 0.1, 0.06], [x, 0, 0.02], false);
    for (const y of [-h / 2, 0, h / 2]) box(g, trim, [w + 0.1, y ? 0.07 : 0.035, 0.06], [0, y, 0.02], false);
    return g;
  };
  const snowmanAt = (x, z, ry, scarfM, hatM, s = 1) => {
    const sm = group(root, [x, 0, z], ry); sm.scale.setScalar(s);
    ball(sm, M.snow, 0.36, [0, 0.32, 0]); ball(sm, M.snow, 0.26, [0, 0.76, 0]); ball(sm, M.snow, 0.19, [0, 1.1, 0]);
    for (const sx of [-1, 1]) ball(sm, M.black, 0.026, [sx * 0.07, 1.15, 0.17]);
    put(sm, new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 10), std('#f07d1e')), [0, 1.09, 0.24]).rotation.x = PI / 2;
    for (let i = -2; i <= 2; i++) ball(sm, M.black, 0.014, [i * 0.035, 1.03 + i * i * 0.007, 0.175]);
    put(sm, new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 24), scarfM), [0, 0.95, 0]).rotation.x = PI / 2; box(sm, scarfM, [0.09, 0.28, 0.04], [0.11, 0.8, 0.22]).rotation.z = 0.2;
    cyl(sm, hatM, 0.17, 0.17, 0.03, [0, 1.26, 0]); cyl(sm, hatM, 0.11, 0.12, 0.17, [0, 1.35, 0]); for (let i = 0; i < 3; i++) ball(sm, M.black, 0.022, [0, 0.68 + i * 0.09, 0.255]);
    for (const sx of [-1, 1]) cyl(sm, M.bark, 0.012, 0.012, 0.5, [sx * 0.34, 0.85, 0], 6).rotation.z = sx * -1.0;
    return sm;
  };
  // Grandpa Tom: green clapboard, steep gable end to the street with a lit attic window, red door, brick chimney, cedar-shingle roof
  const tom = group(root, [-1.8, 0, 17.7]);
  const clapG = std('#ffffff', { map: courses('#79b58a', 'rgba(20,60,30,0.45)', 9, 121), roughness: 0.85 });
  const shingle = std('#ffffff', { map: courses('#7b4a3a', 'rgba(20,8,4,0.7)', 9, 122, true), roughness: 0.8 });
  box(tom, clapG, [3.6, 2.7, 4.2], [0, 1.35, 0]); box(tom, M.granite, [3.7, 0.3, 4.3], [0, 0.15, 0]);
  { const rg = group(tom); rg.rotation.y = PI / 2; gable(rg, { wall: clapG, roof: shingle, snow: M.snow, trim: M.trim }, 4.2, 3.6, 2.7, 5.4, 0.3); }
  litWin(tom, [0, 3.7, -2.17], 0.55, 0.75, PI, '#fff4e4', 'tom', M.trim, 1.7); ball(tom, M.snow, 0.3, [0, 3.27, -2.2], [1.1, 0.25, 0.5]);
  { const d = group(tom, [-0.9, 0, -2.15]); rbox(d, M.red, [0.9, 1.9, 0.07], [0, 1.0, 0], 0.03); for (const s of [-1, 1]) rbox(d, M.trim, [0.08, 1.98, 0.1], [s * 0.5, 1.0, 0], 0.02); rbox(d, M.trim, [1.1, 0.08, 0.1], [0, 2.0, 0], 0.02); put(d, new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 18), M.brass), [0, 1.5, -0.05], false); ball(d, M.brass, 0.035, [0.3, 0.95, -0.05]); wreathAt(d, [0, 1.62, -0.07], PI, 0.2); rbox(d, M.granite, [1.2, 0.12, 0.22], [0, 0.06, -0.12], 0.03); box(d, M.snow, [1.1, 0.04, 0.18], [0, 0.14, -0.12], false); }
  litWin(tom, [0.85, 1.5, -2.14], 0.9, 1.0, PI, '#fff4e6', 'night', M.trim, 1.2);
  for (const sx of [-1, 1]) { rbox(tom, std('#c9323a', { roughness: 0.6 }), [0.22, 1.0, 0.05], [0.85 + sx * 0.66, 1.5, -2.15], 0.01); }
  rbox(tom, oak, [1.0, 0.16, 0.2], [0.85, 0.9, -2.25], 0.02); box(tom, M.snow, [0.96, 0.05, 0.16], [0.85, 1.0, -2.25], false); for (let i = 0; i < 6; i++) ball(tom, M.needle2, 0.055, [0.5 + i * 0.14, 1.03, -2.25], [1, 0.8, 1]);
  { const g = group(tom, [1.1, 0, 0.4]); rbox(g, M.xbrick, [0.5, 1.7, 0.5], [0, 4.2, 0], 0.03); rbox(g, M.snow, [0.58, 0.1, 0.58], [0, 5.07, 0], 0.04); box(g, M.black, [0.3, 0.02, 0.3], [0, 5.12, 0], false); }
  for (let i = 0; i <= 16; i++) ball(tom, xm[i % 5], 0.022, [-1.75 + i * 0.22, 2.62 - 0.06 * abs(sin(i * 0.8)), -2.2]);
  const tomSnowman = snowmanAt(1.8, 16.4, -0.3, M.red, M.black, 1.0);
  spruce(root, M, [1.1, 0, 18.2], 2.8, 515, 0.9, { mound: true, seg: 22 });
  // Cocoa Corner bakery: creamP render, scalloped parapet, striped awning over a lit bun window  (cut first if short of time)
  const bak = group(root, [5.8, 0, 17.5]);
  const renderM = std('#ffffff', { map: courses('#f3e3bf', 'rgba(120,90,50,0.16)', 3, 131), roughness: 0.9 });
  box(bak, renderM, [3.6, 3.0, 3.8], [0, 1.5, 0]); box(bak, M.granite, [3.7, 0.25, 3.9], [0, 0.125, 0]);
  { const sh = new THREE.Shape(); sh.moveTo(-1.8, 0); sh.lineTo(1.8, 0); sh.lineTo(1.8, 0.35); for (let i = 0; i < 4; i++) sh.absarc(1.35 - i * 0.9, 0.35, 0.45, 0, PI, false); sh.lineTo(-1.8, 0); const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10 }); put(bak, new THREE.Mesh(pg, renderM), [0, 3.0, -1.95]); put(bak, new THREE.Mesh(pg, M.snow), [0, 3.07, -1.95], false).scale.set(0.97, 0.3, 1.02); }
  box(bak, M.snow, [3.7, 0.16, 3.9], [0, 3.08, 0.05], false); box(bak, renderM, [3.7, 0.3, 0.2], [0, 3.15, 1.95]);
  { const g = group(bak, [1.2, 0, 0.8]); rbox(g, M.xbrick, [0.55, 1.5, 0.55], [0, 3.8, 0], 0.03); rbox(g, M.snow, [0.62, 0.1, 0.62], [0, 4.58, 0], 0.04); }
  const bakSign = canvas(256, 64, (g) => { g.fillStyle = '#6b3b2a'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#f4e4c0'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56); g.fillStyle = '#f9ecc8'; g.font = 'bold 27px sans-serif'; g.textAlign = 'center'; g.fillText('COCOA CORNER', 128, 41); });
  { const s = rbox(bak, std('#ffffff', { map: bakSign }), [2.4, 0.4, 0.05], [-0.1, 2.62, -1.95], 0.03); s.rotation.y = PI; }
  litWin(bak, [-0.5, 1.45, -1.92], 1.7, 1.0, PI, '#fff6ec', 'night', M.trim, 1.0);
  rbox(bak, oak, [1.9, 0.07, 0.3], [-0.5, 0.88, -2.07], 0.02);
  for (let i = 0; i < 7; i++) { ball(bak, std(['#c98a4a', '#a9672f', '#d9a35a'][i % 3], { roughness: 0.7 }), 0.075, [-1.25 + i * 0.25, 0.99, -2.06], [1, 0.8, 1]); if (i % 2) ball(bak, M.white, 0.03, [-1.25 + i * 0.25, 1.05, -2.06], [1.2, 0.4, 1.2]); }
  { const stripes = canvas(128, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f6f1e8' : '#d42b34'; g.fillRect(i * 16, 0, 16, 64); } }, [1, 1]); const aw = group(bak, [-0.5, 2.38, -1.95]); aw.rotation.x = -0.28; rbox(aw, std('#ffffff', { map: stripes, roughness: 0.8, side: THREE.DoubleSide }), [2.2, 0.04, 0.8], [0, 0, -0.4], 0.01); for (let i = 0; i < 8; i++) ball(aw, i % 2 ? M.white : M.red, 0.14, [-0.96 + i * 0.275, 0, -0.8], [1, 0.35, 0.6]); box(aw, M.snow, [2.15, 0.03, 0.7], [0, 0.04, -0.4], false); }
  { const d = group(bak, [1.2, 0, -1.94]); rbox(d, std('#7a4a30', { roughness: 0.6 }), [0.85, 1.95, 0.07], [0, 0.975, 0], 0.03); put(d, new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), gmat('#fff6ec', 1.1)), [0, 1.45, -0.04], false).rotation.y = PI; ball(d, M.brass, 0.035, [-0.3, 0.95, -0.06]); wreathAt(d, [0, 1.0, -0.06], PI, 0.17); rbox(d, M.granite, [1.1, 0.1, 0.24], [0, 0.05, -0.12], 0.03); }
  const bakerySteam = []; for (let i = 0; i < 3; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#f0f4ff', transparent: true, depthWrite: false, opacity: 0.4 })); root.add(sp); bakerySteam.push(sp); }
  // Mr Bun's toy and book shop: the pink store moved to (13.5,0,18.2), front at z 15.6 facing the lane, with a lit display bay, a flip sign and an opening door
  const shopSignTex = canvas(512, 96, (g) => { g.fillStyle = '#2f7a52'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#f6e9b8'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 84); g.fillStyle = '#f6e9b8'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.fillText("MR BUN'S TOYS & BOOKS", 256, 60); });
  { const s = rbox(store, std('#ffffff', { map: shopSignTex }), [3.6, 0.44, 0.1], [-1.5, 2.75, -2.72], 0.03); s.rotation.y = PI; }
  const shopBay = group(store, [-1.5, 0, -2.8]);               // local -z = toward the lane
  const bayGlow = gmat('#fff6ea', 1.0); put(shopBay, new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), bayGlow), [0, 1.35, 0.185], false).rotation.y = PI;
  for (const sx of [-1, 1]) rbox(shopBay, std('#f3b6c6', { roughness: 0.7, emissive: '#1a0e12' }), [0.05, 1.5, 0.4], [sx * 1.175, 1.4, 0], 0.01);
  rbox(shopBay, std('#f3b6c6', { roughness: 0.7 }), [2.4, 0.1, 0.4], [0, 0.65, 0], 0.02); rbox(shopBay, std('#f3b6c6', { roughness: 0.7 }), [2.4, 0.1, 0.44], [0, 2.1, 0], 0.02); box(shopBay, M.snow, [2.4, 0.07, 0.44], [0, 2.19, 0], false);
  put(shopBay, new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), glassM), [0, 1.35, -0.2], false);
  for (const [sx, sy, px, py] of [[2.4, 0.06, 0, 2.04], [2.4, 0.06, 0, 0.72], [0.05, 1.32, -1.18, 1.38], [0.05, 1.32, 1.18, 1.38], [0.04, 1.3, -0.4, 1.38], [0.04, 1.3, 0.4, 1.38]]) box(shopBay, M.trim, [sx, sy, 0.05], [px, py, -0.2], false);
  rbox(shopBay, std('#ffffff', { map: courses('#c9a066', 'rgba(60,40,10,0.4)', 6, 151), roughness: 0.7 }), [2.2, 0.05, 0.36], [0, 0.73, 0], 0.01);
  { const stand = (x, h, c) => cyl(shopBay, std(c, { roughness: 0.6 }), 0.14, 0.15, h, [x, 0.755 + h / 2, 0], 20); stand(-0.78, 0.07, '#f6efdc'); stand(-0.26, 0.07, '#f6efdc'); stand(0.26, 0.07, '#f6efdc'); stand(0.78, 0.07, '#f6efdc'); }
  for (let i = 0; i <= 12; i++) ball(shopBay, xm[i % 5], 0.025, [-1.1 + i * 0.183, 1.98 - 0.06 * sin(i / 12 * PI * 3), -0.15]);
  for (const [x, y, c] of [[-1.05, 0.83, '#d42b34'], [-1.05, 0.93, '#3f78c4'], [1.05, 0.83, '#f6c84a'], [1.05, 0.93, '#2f9a62']]) rbox(shopBay, std(c, { roughness: 0.5 }), [0.16, 0.1, 0.16], [x, y, 0], 0.02);
  put(shopBay, new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), new THREE.MeshBasicMaterial({ map: canvas(128, 64, (g) => { g.clearRect(0, 0, 128, 64); g.fillStyle = 'rgba(243,182,198,0.55)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const cx = 11 + i * 21 + (j % 2) * 10; const cy = 10 + j * 22; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5; const rr = k % 2 ? 3 : 7; g[k ? 'lineTo' : 'moveTo'](cx + cos(a) * rr, cy + sin(a) * rr); } g.fill(); } }), transparent: true, depthWrite: false })), [0, 1.35, 0.18], false).rotation.y = PI;
  rbox(shopBay, oak, [2.2, 0.04, 0.3], [0, 1.6, 0.04], 0.012);
  for (let i = 0; i < 9; i++) rbox(shopBay, std(['#c9323a', '#2f78c4', '#2f8a5e', '#f6c84a', '#8a4fb5', '#e8703a'][i % 6], { roughness: 0.7 }), [0.05 + (i % 3) * 0.01, 0.2 + (i % 2) * 0.04, 0.14], [0.45 + i * 0.06, 1.72 + (i % 2) * 0.02, 0.04], 0.006, false);
  { const tr = group(shopBay, [-0.85, 1.62, 0.04]); for (let i = 0; i < 3; i++) { rbox(tr, [M.red, M.blue, M.green][i], [0.2, 0.1, 0.1], [i * 0.23, 0.09, 0], 0.025, false); for (const sx of [-1, 1]) cyl(tr, M.black, 0.035, 0.035, 0.02, [i * 0.23 + sx * 0.07, 0.035, 0.055], 10).rotation.x = PI / 2; } rbox(tr, M.red, [0.1, 0.18, 0.1], [-0.23, 0.14, 0], 0.03, false); cyl(tr, M.black, 0.03, 0.03, 0.08, [-0.23, 0.27, 0], 10); }
  cyl(shopBay, M.red, 0.08, 0.08, 0.1, [1.0, 1.65, 0.0], 18); put(shopBay, new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 10), M.blue), [0.0 - 0.15, 1.7, 0.0], false);
  // display items (hidden until a shot asks): skates, dolly, storybook, teddy on their stands
  const shopItems = {};
  { const sk = group(shopBay, [-0.78, 0.83, 0]); for (const sx of [-1, 1]) { const b = group(sk, [sx * 0.06, 0, 0]); rbox(b, M.white, [0.075, 0.13, 0.18], [0, 0.07, 0], 0.03); ball(b, M.white, 0.05, [0, 0.05, 0.07], [1, 0.8, 1.3]); box(b, M.iron, [0.012, 0.025, 0.22], [0, -0.012, 0.01], false); box(b, M.red, [0.08, 0.02, 0.05], [0, 0.14, -0.02], false); } shopItems.skates = sk; }
  { const dl = group(shopBay, [-0.26, 0.83, 0]); ball(dl, std('#f2d2b0'), 0.045, [0, 0.27, 0]); ball(dl, std('#d9a05a'), 0.05, [0, 0.29, -0.01], [1, 0.8, 0.9]); put(dl, new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 14), std('#e56a8a')), [0, 0.15, 0], false); for (const sx of [-1, 1]) box(dl, std('#f2d2b0'), [0.02, 0.1, 0.02], [sx * 0.09, 0.19, 0], false).rotation.z = sx * 0.3; shopItems.dolly = dl; }
  { const bk = group(shopBay, [0.26, 0.83, 0]); const cov = std('#3f78c4'); rbox(bk, cov, [0.2, 0.025, 0.14], [0, 0.0125, 0], 0.004, false); const l = rbox(bk, cov, [0.1, 0.012, 0.14], [-0.05, 0.1, 0.0], 0.004, false); l.rotation.z = -0.9; const r2 = rbox(bk, std('#f6efdc'), [0.1, 0.012, 0.13], [0.05, 0.1, 0.0], 0.004, false); r2.rotation.z = 0.9; ball(bk, M.red, 0.02, [0, 0.14, 0]); shopItems.book = bk; }
  { const tb = group(shopBay, [0.78, 0.83, 0]); const fur = std('#b8844f', { roughness: 1 }); ball(tb, fur, 0.07, [0, 0.09, 0], [1, 1.1, 0.9]); ball(tb, fur, 0.05, [0, 0.2, 0]); for (const sx of [-1, 1]) { ball(tb, fur, 0.02, [sx * 0.04, 0.245, 0]); ball(tb, fur, 0.03, [sx * 0.085, 0.1, 0.02], [0.8, 1.3, 0.8]); ball(tb, fur, 0.03, [sx * 0.04, 0.025, 0.04], [0.9, 0.8, 1.3]); ball(tb, M.black, 0.007, [sx * 0.02, 0.21, 0.045]); } ball(tb, M.red, 0.04, [0, 0.145, 0.03], [1.5, 0.3, 0.8]); shopItems.teddy = tb; }
  for (const k of Object.keys(shopItems)) shopItems[k].visible = false;
  // flip sign hung on the door glass: rotation.y 0 shows OPEN to the street (-z), PI shows CLOSED
  const shopSign = group(store, [1.9, 1.55, -2.72]);
  { const face = (txt, col) => std('#ffffff', { map: canvas(128, 64, (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#f6efdc'; g.lineWidth = 5; g.strokeRect(4, 4, 120, 56); g.fillStyle = '#f6efdc'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText(txt, 64, 44); }), roughness: 0.7 }); const em = std('#8a6a50'); const sgeo = new RoundedBoxGeometry(0.3, 0.17, 0.025, 2, 0.01); const sg = new THREE.Mesh(sgeo, [em, em, em, em, face('CLOSED', '#b3252f'), face('OPEN', '#2f8a5e')]); shopSign.add(sg); cyl(shopSign, M.iron, 0.004, 0.004, 0.2, [0, 0.185, 0], 5); }
  const signApi = { setOpen(k) { shopSign.rotation.y = (1 - k) * PI; }, group: shopSign }; shopSign.userData.setOpen = signApi.setOpen; signApi.setOpen(1);
  // the green shop door on its own hinge (west edge x 1.4), lit hall behind it
  const shopDoor = group(store, [1.4, 0, -2.66]);
  put(store, new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.15), gmat('#fff4e6', 0.9)), [1.9, 1.08, -2.605], false).rotation.y = PI;
  rbox(shopDoor, M.green, [1.0, 2.15, 0.07], [0.5, 1.08, 0], 0.025); put(shopDoor, new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), glassM), [0.5, 1.5, -0.04], false).rotation.y = PI; ball(shopDoor, M.brass, 0.035, [0.85, 1.0, -0.05]); ball(shopDoor, M.brass, 0.035, [0.85, 1.0, 0.05]);
  wreathAt(shopDoor, [0.5, 1.9, -0.07], PI, 0.17);
  for (const sx of [0, 1]) rbox(store, M.trim, [0.07, 2.2, 0.1], [1.4 + sx * 1.0, 1.1, -2.68], 0.02);
  rbox(store, M.trim, [1.15, 0.08, 0.1], [1.9, 2.22, -2.68], 0.02); rbox(store, M.granite, [1.3, 0.1, 0.3], [1.9, 0.05, -2.75], 0.02); box(store, M.snow, [1.2, 0.04, 0.26], [1.9, 0.12, -2.75], false);
  const shopDoorApi = { group: shopDoor, setOpen(k) { shopDoor.rotation.y = k * 1.4; } };
  for (const x of [-2.2, 0, 2.2]) { for (const sx of [-1, 1]) rbox(store, roseBlue, [0.22, 1.1, 0.05], [x + sx * 0.66, 4.2, -2.66], 0.012); box(store, M.snow, [1.0, 0.04, 0.14], [x, 3.6, -2.7], false); }
  L.shop.position.set(12.0, 1.55, 14.55); L.shop.intensity = 1.1; L.shop.distance = 5.5;
  // ---------------- v2 lights and the per-frame extension (night-on, morning-off; near-white with small warm bulbs; lamps well above heads)
  const roseK = (t, ss, st) => (st && typeof st.roseLamp === 'number' ? st.roseLamp : ss.morning > 0.5 ? 0.1 : 1 - 0.82 * sstep(95.8, 97.2, t));
  const v2update = (t, st, ss) => {
    const nightK = (1 - 0.9 * ss.morning) * (typeof st.lamps === 'number' ? st.lamps : 1); const tomK = (1 - ss.morning) * (typeof st.lamps === 'number' ? st.lamps : 1); const rK = roseK(t, ss, st);
    for (const g of glows) g.m.emissiveIntensity = g.base * (g.mode === 'always' ? 1 : g.mode === 'rose' ? rK : g.mode === 'tom' ? tomK : nightK);
    L.east.intensity = 0.9 * (1 - 0.6 * ss.morning); houseExt.update(t, st, clockTime(t)); bedrooms.update(ss);
    L.kitchen.intensity = 0.75 * (1 - 0.8 * ss.morning); L.rose.intensity = 0.9 * rK; L.shop.intensity = 1.1 * (1 - 0.6 * ss.morning);
    for (const f of lampFx) { f.hs.material.opacity = (f.pool ? 0.55 : 0.3) * nightK; if (f.pool) f.pool.material.opacity = 0.2 * nightK; }
    const shopOpen = typeof st.shopSign === 'number' ? st.shopSign : t < 0.4 ? 1 : t < 164 ? 1 - sstep(0.4, 1.6, t) : sstep(164, 166.5, t);
    signApi.setOpen(shopOpen); shopDoorApi.setOpen(typeof st.shopDoor === 'number' ? st.shopDoor : sstep(166.0, 167.5, t));
    if (typeof st.gate === 'number') ourGate.setOpen(st.gate);
    bakerySteam.forEach((sp, i) => { const u = ((t * 0.12 + i / 3) % 1 + 1) % 1; sp.position.set(7.0 + u * 0.6, 4.75 + u * 1.5, 18.3); sp.scale.setScalar(0.3 + u * 0.7); sp.material.opacity = 0.4 * sin(u * PI) * (0.5 + 0.5 * nightK); });
  };
  const A = (x, y, z) => V(x, y, z);
  const v2 = {
    marks: { tree: A(3.55, 0, -0.30), nest: A(1.0, 0, 0.7), sack: A(-0.05, 0, -1.75), rug: A(-0.60, 0, 1.40), hBench: A(-0.70, 0, 2.91), door: A(-1.85, 0, 2.90), porchJohnny: A(-1.75, 0.1, 4.0), posyRow: A(1.95, 0, -1.8), susyRow: A(2.35, 0, -1.8), nellyRow: A(2.75, 0, -1.8), johnnyRow: A(3.15, 0, -1.8), nellyHearthSeat: A(2.6, 0, -2.15), susyWindow: A(-4.0, 0, 0.05), santaBedside: A(-3.15, 0, -1.2), santaKitchen: A(-2.7, 0, 2.15), pepperBoot: A(0.75, 0, -1.15), pepperBasket: A(-0.3, 0, -2.5), archCentre: A(-2.45, 0, 2.395), bedroomDoor: A(-2.45, 0, -1.6) },
  };
  const kitchenApi = { group: kitchen, table: KT, tableTop: 0.5, chairNelly: chairN, chair2, chairs: [chairN, chair2], plate, cookies, glass: glassOb, milk, glassAnchor: A(-3.22, 0.503, 1.99), plateAnchor: A(-3.40, 0.503, 1.93), stove, kettle, dresser, calendar, pendantBulb: kPendantBulb, light: kLight, arch: { x: -2.45, z0: 1.97, z1: 2.82, lintel: 1.83, centre: A(-2.45, 0, 2.395) }, window: { x0: -3.85, x1: -3.05, sill: 0.56, top: 1.77, z: 3.2, centre: A(-3.45, 1.17, 3.2) }, seatNelly: A(-3.35, 0.30, 1.45), seatSecond: A(-3.95, 0.30, 2.05) };
  const hallApi = { group: hall, bench: hBench, benchSeat: A(-0.70, 0.26, 2.91), pegs: pegXs.map((x) => A(x, 1.25, 3.0)), tray, lanternHook: A(-1.22, 1.5, 2.97), door, doorHinge: A(-1.375, 0, 3.2), doorCentre: A(-1.85, 0, 3.2), openDoor(k) { door.rotation.y = -k * 1.55; } };
  const porchApi = { group: porchG, bucket, anchor: A(-1.35, 0.42, 4.10), deckTop: 0.10, lantern: pLanternBulb, posts: [A(-2.5, 0, 4.3), A(-1.2, 0, 4.3)], mark: A(-1.75, 0.1, 4.0), roofY: 2.3 };
  const roseApi = { group: rose, room: roseRoom, window: { pos: A(-6.40, 1.30, 0.0), normal: A(1, 0, 0), w: 0.9, h: 1.0, sill: 0.8 }, floor: { y: 0.07, x0: -8.0, x1: -6.54, z0: -1.1, z1: 1.1 }, standAt: A(-7.05, 0.07, 0.05), babyAt: A(-7.05, 1.3, -0.1), crib, tree: rtree, lamp: { light: L.rose, bulb: roseBulb }, lampLevel: roseK, doorAt: A(-8.6, 0, 2.0), gate: A(-8.6, 0, 12.0), mailbox, centre: A(-8.0, 0, -0.2) };
  const shopApi = { group: store, sign: shopSign, signApi, door: shopDoorApi, doorAt: A(15.4, 0, 15.6), frontZ: 15.6, window: { group: shopBay, items: shopItems, anchors: { skates: A(11.22, 0.83, 15.4), dolly: A(11.74, 0.83, 15.4), book: A(12.26, 0.83, 15.4), teddy: A(12.78, 0.83, 15.4) }, floorY: 0.78, centre: A(12.0, 1.35, 15.4), glow: bayGlow } };
  flushForest(root, M);
  const laneApi = { fence: pickets, ourGate, roseGate, road, lampPosts: [A(-5.0, 0, 12.3), A(1.2, 0, 12.3), A(7.5, 0, 12.3), A(-1.5, 0, 15.3), A(4.5, 0, 15.3)], villageTree: vtree, villageStar: vstar, ducks, tom, tomSnowman, bakery: bak, store, carPark: A(-1.8, 0, 13.2), carLaneZ: 13.2, pipLaneZ: 14.4, roadZ: [12.6, 15.0], pavementZ: [15.0, 15.6], tomDoor: A(-2.7, 0, 15.6), tomWindowUp: A(-1.8, 3.7, 15.5), bakeryDoor: A(7.0, 0, 15.6), bakeryWindow: A(5.3, 1.45, 15.6), pond: A(2.2, 0, 8.6), pathOurs: { x: -1.85, z0: 4.4, z1: 12.0 }, pathRose: { x: -8.6, z0: 2.0, z1: 12.0 }, gateOurs: A(-1.85, 0, 12.0), alleyWestEnd: A(-8.8, 0, 13.8), eastEnd: A(22.0, 0, 13.8) };

  // ---------------- v3: the east extension (Nick9House.js): shell, windows, curtains, furniture, toys; see v3/set-notes-v3.md
  const bedrooms = buildBedrooms({ M, root, house, room, box, gmat, canvas });
  const houseExt = buildHouseExt({ M, room, house, root, box, gmat, xm, canvas, courses, wreathAt, strip, TOP, FRONT, wallH });
  L.east = houseExt.light;
  const waterNight = new THREE.Color('#2c4378'); const waterMorning = new THREE.Color('#79a6dc'); const snowNight = new THREE.Color('#0d1220'); const snowMorning = new THREE.Color('#2a2f3a');
  const m4 = new THREE.Matrix4(); const P = V();
  const indoors = (x, y, z) => (x > -4.8 && x < 4.8 + EXT && z > -3.5 && z < 3.7 && y < TOP + 0.05) || (x > -4.9 && x < 3.2 && z > -7.4 && z <= -3.5 && y < 3.2) || (x > -2.8 && x < -0.9 && z > 3.2 && z < 4.8 && y < 2.5) || (x > -9.7 && x < -6.3 && z > -2.6 && z < 2.2 && y < 3.7);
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
    door.rotation.y = -st.door * 1.55; void gate;
    for (const [m, z] of grooves) m.visible = z >= st.yard;
    v2update(t, st, ss);
  };

  gifts.visible = false; update(0, { aurora: 0, snow: 0, eye: null, puffs: [], tracks: 0, bulbs: 1, door: 0, yard: 0 });
  return {
    group: root, update, sleigh, sleighLantern, lantern, lines, sack, presents, gifts, toyDeer, carrot, bell, armful, lights: L,
    // ep 52 additions
    dawn, skyState, clockTime, cuckooAt, sky, sun, moon, stars: starMat, shafts, room,
    armchair, stool, clock, stockings, stockingToe, pawStocking, nest, basket, bootprints, placePrint, hidePrints, bedroomLight: L.bedroom,
    // ep 52 v2 (Nick9Set)
    OBSTACLES, ext: houseExt, bedrooms, layout4: { entry: bedrooms.marks, beds: BEDS, rooms: bedrooms.rooms, wing: { x: [-4.6, 3.08], z: [-7.35, -3.28], corridorZ: [-3.33, -4.43] } }, layout3: { ...houseExt.marks, measured: houseExt.measured, eastWallX: 8.4, roomX: [-2.4, 8.4], roomZ: [-3.0, 3.07] }, marks: v2.marks, kitchen: kitchenApi, hall: hallApi, porch: porchApi, rose: roseApi, shop: shopApi, lane: laneApi, bedroom: { group: bedroom, window: { pos: V(-4.5, 1.17, 0), normal: V(-1, 0, 0), sill: 0.56, top: 1.77, z0: -0.35, z1: 0.35 }, pillow: bedPillow },
    glows,
  };
}
