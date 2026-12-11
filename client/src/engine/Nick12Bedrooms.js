// Ep 52 v5 (Nick12): THE FOUR BEDROOMS, rebuilt. Johnny (racing car), Nelly (book bed with a crown canopy), Posy (cot-bed with a mobile) in a wing north of the house,
// and Susy (princess four-poster) in her enlarged room west of the living room. Every room is at least ~3.4 x 3.2 m inside.
// World coordinates (x east, y up, z south); no group transform. Data (BEDS, BED_ROOMS, BED_OBSTACLES) is importable without building.
// Notes: projects/ep52-jolly-old-saint-nicholas/v5/set-notes-v5-bedrooms.md, marks for the choreographers: v5/beds.json
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { quiltGeo, pillowGeo, clothGeo, scallopShape, ellipseShape, roundRectShape, headShape, bevelOpts } from './Nick12BedGeo.js';

const { PI, sin, cos, abs, min, max, hypot } = Math;
const o = (name, type, cx, cz, a, b, y0, y1, yaw = 0, use = null) => { const r = type === 'box' ? { name, type, cx, cz, w: a, d: b, y0, y1, yaw } : { name, type, cx, cz, r: a, y0, y1 }; if (use) r.use = use; return r; };
const B = (name, cx, cz, w, d, y0, y1, yaw = 0, use = null) => o(name, 'box', cx, cz, w, d, y0, y1, yaw, use);
const C = (name, cx, cz, r, y0, y1, use = null) => o(name, 'cyl', cx, cz, r, 0, y0, y1, 0, use);

export const BW = { corrZ: [-3.33, -4.43], corrWallZ: -4.49, roomZ: [-4.55, -7.75], northWallZ: -7.81, westX: -5.54, eastX: 5.02, innerX: [-5.48, 4.96], entry: [-2.36, -1.5], roofTop: [3.05, -3.4], roofSlope: 0.04, wallH: 2.78, ceil: 2.6, doorH: 2.0 };
export const BED_ROOMS = {
  johnny: { x: [-5.48, -2.08], z: [-7.75, -4.55], door: [-3.2, -2.3] },
  nelly: { x: [-1.96, 1.44], z: [-7.75, -4.55], door: [-0.7, 0.2] },
  posy: { x: [1.56, 4.96], z: [-7.75, -4.55], door: [1.95, 2.85] },
  susy: { x: [-5.48, -2.5], z: [-3.02, 0.55], door: [-2.03, -1.18] },
};
/** every bed in the house: bedTop = top of the bedding (the child lies here), headDir = from the bed centre to the pillow, sideMark = where to stand to climb in */
export const BEDS = {
  posy: { bedTop: 0.34, bedCentre: [3.0, -6.65], bedYaw: 0, pillowAt: [3.0, 0.39, -7.2], headDir: [0, -1], doorMark: [2.4, -4.49], insideMark: [2.4, -4.95], sideMark: [2.15, -6.25], roomBox: [1.56, -7.75, 4.96, -4.55], bedSize: [0.8, 1.55] },
  nelly: { bedTop: 0.5, bedCentre: [-1.2, -6.73], bedYaw: 0, pillowAt: [-1.2, 0.55, -7.35], headDir: [0, -1], doorMark: [-0.25, -4.49], insideMark: [-0.25, -4.95], sideMark: [-0.37, -6.5], roomBox: [-1.96, -7.75, 1.44, -4.55], bedSize: [0.8, 1.9] },
  johnny: { bedTop: 0.5, bedCentre: [-3.98, -6.7], bedYaw: 0, pillowAt: [-3.98, 0.55, -7.35], headDir: [0, -1], doorMark: [-2.75, -4.49], insideMark: [-2.9, -4.95], sideMark: [-3.08, -6.5], roomBox: [-5.48, -7.75, -2.08, -4.55], bedSize: [0.9, 1.9] },
  susy: { bedTop: 0.61, bedCentre: [-3.9, -1.4], bedYaw: PI, pillowAt: [-3.9, 0.62, -0.68], headDir: [0, 1], doorMark: [-2.45, -1.6], insideMark: [-3.0, -1.6], sideMark: [-3.05, -1.4], roomBox: [-5.48, -3.02, -2.5, 0.55], bedSize: [0.8, 1.9] },
};
export const BED_OBSTACLES = [
  // the living-room / Susy-room north wall now runs west to x -5.6 and has the entry door (x -2.36..-1.50); replaces 'wall.north' (v3)
  B('wall.north.w', -3.98, -3.14, 3.24, 0.2, 0, 2.6), B('wall.north.e', 1.5, -3.14, 6.0, 0.2, 0, 2.6), B('header.north.entry', -1.93, -3.14, 0.86, 0.2, 1.95, 2.6),
  // wing shell: outer walls, the two room partitions, the corridor wall with three door gaps
  B('wall.bed.west', -5.54, -5.58, 0.12, 4.58, 0, 2.6), B('wall.bed.east', 5.02, -5.58, 0.12, 4.58, 0, 2.6), B('wall.bed.north', -0.26, -7.81, 10.68, 0.12, 0, 2.6),
  B('wall.bed.part.jn', -2.02, -6.12, 0.12, 3.38, 0, 2.6), B('wall.bed.part.np', 1.5, -6.12, 0.12, 3.38, 0, 2.6),
  B('wall.bed.corr.a', -4.4, -4.49, 2.4, 0.12, 0, 2.6), B('wall.bed.corr.b', -1.5, -4.49, 1.6, 0.12, 0, 2.6), B('wall.bed.corr.c', 1.075, -4.49, 1.75, 0.12, 0, 2.6), B('wall.bed.corr.d', 3.965, -4.49, 2.23, 0.12, 0, 2.6),
  B('header.bed.johnny', -2.75, -4.49, 0.9, 0.12, 2.0, 2.6), B('header.bed.nelly', -0.25, -4.49, 0.9, 0.12, 2.0, 2.6), B('header.bed.posy', 2.4, -4.49, 0.9, 0.12, 2.0, 2.6),
  // Susy's enlarged room: the west wall of the old house between z -3.0 and 0.6 is gone; new west wall x -5.54, south wall (x -5.6..-4.44)
  B('wall.susy.west', -5.54, -1.31, 0.12, 3.94, 0, 2.6), B('wall.susy.south', -5.02, 0.6, 1.16, 0.1, 0, 2.6),
  // Johnny: racing-car bed (frame, thin mattress slab, hood, seat-back headboard), wardrobe, toy-chest bench under the window, tyre table
  B('bed.johnny.frame', -3.98, -6.7, 0.9, 1.9, 0, 0.38), B('bed.johnny.mattress', -3.98, -6.85, 0.74, 1.5, 0.38, 0.5, 0, 'lie'), B('bed.johnny.hood', -3.98, -5.92, 0.86, 0.4, 0.38, 0.58), B('bed.johnny.head', -3.98, -7.63, 0.9, 0.08, 0, 1.0),
  B('wardrobe.johnny', -2.33, -7.2, 0.5, 1.0, 0, 1.9), B('toyChest', -5.26, -6.0, 0.4, 1.1, 0, 0.45), C('tyreTable.johnny', -4.95, -7.45, 0.2, 0, 0.5),
  // Nelly: quilt bed with a crown canopy, round bedside table, tall bookshelf (east wall), window seat (north wall)
  B('bed.nelly.frame', -1.2, -6.73, 0.84, 1.92, 0, 0.34), B('bed.nelly.mattress', -1.2, -6.73, 0.8, 1.9, 0.34, 0.5, 0, 'lie'), B('bed.nelly.head', -1.2, -7.68, 0.86, 0.06, 0, 1.0), B('bed.nelly.foot', -1.2, -5.78, 0.84, 0.05, 0, 0.5),
  C('bedside.nelly', -0.5, -7.45, 0.2, 0, 0.55), B('bookshelf.nelly', 1.29, -6.95, 0.3, 1.2, 0, 1.9), B('windowSeat.nelly', 0.45, -7.52, 1.2, 0.46, 0, 0.45),
  // Posy: cot-bed (west rail on the head half only: the open gap z -6.65-0.0 .. +0.8 is the way in), toy shelf, rocking horse, soft toys
  B('bed.posy.frame', 3.0, -6.65, 0.84, 1.57, 0, 0.22), B('bed.posy.mattress', 3.0, -6.65, 0.78, 1.5, 0.22, 0.34, 0, 'lie'), B('bed.posy.rail', 2.58, -7.06, 0.05, 0.72, 0, 0.65), B('bed.posy.rail.e', 3.42, -6.65, 0.05, 1.5, 0, 0.65), B('bed.posy.head', 3.0, -7.43, 0.84, 0.05, 0, 0.85), B('bed.posy.foot', 3.0, -5.87, 0.84, 0.04, 0, 0.5),
  B('toyShelf.posy', 2.05, -7.55, 0.8, 0.36, 0, 0.9), B('rockingHorse', 4.3, -5.5, 0.28, 0.85, 0, 0.8, PI / 2 + 0.25), C('softToys.posy', 3.95, -5.0, 0.17, 0, 0.25), C('blocks.posy', 3.45, -5.2, 0.12, 0, 0.2),
  // Susy: wardrobe, vanity with stool, window seat (the bed 'bed' and 'bedside' stay in Nick12Set.js OBSTACLES)
  B('wardrobe.susy', -4.9, -2.78, 0.9, 0.5, 0, 1.9), B('vanity.susy', -5.28, -1.6, 0.4, 1.0, 0, 0.75), C('stool.susy', -4.8, -1.6, 0.17, 0, 0.42), B('windowSeat.susy', -5.27, 0.0, 0.42, 1.4, 0, 0.42),
];

export function buildBedrooms(c) {
  const { M, root, house, room, box, gmat, canvas } = c;
  const wing = new THREE.Group(); wing.name = 'bedroomWing'; root.add(wing);
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const mats = new Map(); const mt = (hex, rough = 0.85, extra = {}) => { const k = hex + '|' + rough + '|' + JSON.stringify(extra); let m = mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, roughness: rough, ...extra }); mats.set(k, m); } return m; };
  const mtx = (tex, rough = 0.9, extra = {}) => { const k = tex.uuid + '|' + rough + '|' + JSON.stringify(extra); let m = mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ map: tex, roughness: rough, ...extra }); mats.set(k, m); } return m; };
  const batch = new Map(); let F = new THREE.Matrix4(); const stack = [];
  const eul = new THREE.Euler(); const qq = new THREE.Quaternion();
  const mk = (p, r, s) => { const e = Array.isArray(r) ? r : [0, r || 0, 0]; return new THREE.Matrix4().compose(V3(...p), qq.clone().setFromEuler(eul.set(e[0], e[1], e[2], 'XYZ')), V3(...s)); };
  const at = (p, r, fn) => { stack.push(F); F = F.clone().multiply(mk(p, r, [1, 1, 1])); fn(); F = stack.pop(); };
  let curRoom = 'shell'; const triBy = {};
  const add = (mat, geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.clearGroups(); g.deleteAttribute('uv1'); g.applyMatrix4(F.clone().multiply(mk(p, r, s))); triBy[curRoom] = (triBy[curRoom] || 0) + g.attributes.position.count / 3; let a = batch.get(mat); if (!a) { a = []; batch.set(mat, a); } a.push(g); };
  const rbG = new Map();
  const rb = (mat, [w, h, d], p, rad = 0.03, r = [0, 0, 0]) => { const rr = min(rad, w / 2.05, h / 2.05, d / 2.05); const k = [w, h, d, rr].map((v) => v.toFixed(3)).join(','); let g = rbG.get(k); if (!g) { g = rr < 0.008 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, rr < 0.04 ? 2 : 3, rr); rbG.set(k, g); } add(mat, g, p, r); };
  const cy = (mat, r1, r2, h, p, sides = 14, r = [0, 0, 0]) => add(mat, new THREE.CylinderGeometry(r1, r2, h, sides, 1, false), p, r);
  const spG = new Map();
  const sp = (mat, rad, p, s = [1, 1, 1], seg = [14, 9]) => { const k = rad.toFixed(4) + seg; let g = spG.get(k); if (!g) { g = new THREE.SphereGeometry(rad, seg[0], seg[1]); spG.set(k, g); } add(mat, g, p, [0, 0, 0], s); };
  const to = (mat, R, t, p, r = [0, 0, 0], arc = PI * 2, seg = [8, 24]) => add(mat, new THREE.TorusGeometry(R, t, seg[0], seg[1], arc), p, r);
  const cone = (mat, rad, h, p, sides = 12, r = [0, 0, 0]) => add(mat, new THREE.ConeGeometry(rad, h, sides), p, r);
  const lathe = (mat, pts, p, seg = 16, r = [0, 0, 0], s = [1, 1, 1]) => add(mat, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), p, r, s);
  const starShape = (ro, ri) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5; const k = i % 2 ? ri : ro; s[i ? 'lineTo' : 'moveTo'](cos(a) * k, sin(a) * k); } s.closePath(); return s; };
  const heartShape = (s) => { const h = new THREE.Shape(); h.moveTo(0, -s); h.bezierCurveTo(-s * 1.3, -s * 0.1, -s * 0.7, s * 0.9, 0, s * 0.35); h.bezierCurveTo(s * 0.7, s * 0.9, s * 1.3, -s * 0.1, 0, -s); return h; };
  const moonShape = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0.9, PI * 2 - 0.9, false); s.absarc(r * 0.42, 0, r * 0.78, PI * 2 - 1.1, 1.1, true); return s; };
  const cloudShape = (r) => { const s = new THREE.Shape(); s.moveTo(-r * 1.3, -r * 0.5); s.lineTo(r * 1.3, -r * 0.5); s.absarc(r * 1.3, -r * 0.05, r * 0.45, -PI / 2, PI / 2, false); s.absarc(r * 0.5, r * 0.45, r * 0.62, -0.4, PI * 0.9, false); s.absarc(-r * 0.5, r * 0.25, r * 0.55, 0.9, PI * 1.3, false); s.absarc(-r * 1.3, -r * 0.05, r * 0.45, PI / 2, PI * 1.5, false); return s; };
  const extrude = (mat, shape, depth, p, r = [0, 0, 0], bevel = 0, s = [1, 1, 1]) => { const g = new THREE.ExtrudeGeometry(shape, bevel ? bevelOpts(depth, bevel) : { depth, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -depth / 2); add(mat, g, p, r, s); };
  /** a plane mesh in the current frame (not merged: transparent or decal) */
  const plane = (geo, mat, p, r = [0, 0, 0]) => { triBy[curRoom] = (triBy[curRoom] || 0) + (geo.index ? geo.index.count : geo.attributes.position.count) / 3; const m = new THREE.Mesh(geo, mat); m.applyMatrix4(F.clone().multiply(mk(p, r, [1, 1, 1]))); m.receiveShadow = true; wing.add(m); return m; };
  /** a textured box in WORLD coordinates (walls): uv in tiles of tw x th metres, anchored to the world so panels line up across pieces */
  const tbox = (mat, [w, h, d], p, tile = [1, 1]) => { const g = new THREE.BoxGeometry(w, h, d); const pa = g.attributes.position; const uv = g.attributes.uv; const nr = g.attributes.normal; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + p[0]; const y = pa.getY(i) + p[1]; const z = pa.getZ(i) + p[2]; const nx = abs(nr.getX(i)); const ny = abs(nr.getY(i)); let u; let v; if (nx > 0.5) { u = z; v = y; } else if (ny > 0.5) { u = x; v = z; } else { u = x; v = y; } uv.setXY(i, u / tile[0], v / tile[1]); } add(mat, g, p); };

  // ------------------------------------------------------------------ materials
  const white = mt('#f6f1e8', 0.55); const cream = mt('#fbf1dc', 0.7); const darkWood = mt('#6e4a32', 0.55); const oak = mt('#c9a066', 0.6); const black = mt('#25272b', 0.5); const gold = mt('#d9b45a', 0.35, { metalness: 0.5 }); const chrome = mt('#cfd4dc', 0.28, { metalness: 0.6 });
  const red = mt('#d6454d', 0.4); const redD = mt('#a63238', 0.6); const blue = mt('#3f6fa8', 0.7); const sky = mt('#9fcdf0', 0.8); const mustard = mt('#e8b64a', 0.7); const pink = mt('#f2a7c3', 0.85); const pinkD = mt('#e58bb0', 0.8); const mint = mt('#8fd0b8', 0.8); const green = mt('#2f9a62', 0.7); const lav = mt('#b7a6e0', 0.85); const lavD = mt('#7a68b8', 0.7);
  const butter = mt('#fde58a', 0.8); const trimW = mt('#f4f6f8', 0.6); const snowM = mt('#eef1f8', 0.9, { emissive: '#0d1220' }); const slate = mt('#46647a', 0.75);
  const lampWarm = gmat('#fff2dc', 1.3); const nightGlow = gmat('#fff6e0', 1.4); const starGlow = gmat('#fff0b8', 1.6); const bulbGlow = gmat('#fff3c8', 1.7); const redGlow = gmat('#ff6a5a', 1.2); const yelGlow = gmat('#ffd66a', 1.2); const grnGlow = gmat('#7fe0a0', 1.2);
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe0ff', roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false });
  const tulleM = (hex, op = 0.42) => mt(hex, 0.9, { transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false });
  const cloth = (hex, rough = 0.95) => mt(hex, rough, { side: THREE.DoubleSide });
  const woodM = M.floor;

  // ------------------------------------------------------------------ textures (canvas, repeat in metres through tbox)
  const cv = (w, h, fn) => canvas(w, h, fn, [1, 1]);
  const bead = (base, line) => cv(128, 128, (g) => { g.fillStyle = base; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) { g.fillStyle = line; g.fillRect(i * 16, 0, 2, 128); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(i * 16 + 2, 0, 2, 128); } });
  const spots = (g, pts, draw) => { for (const [x, y, s] of pts) draw(g, x, y, s); };
  const cloud = (g, x, y, s, col = '#ffffff') => { g.fillStyle = col; for (const [dx, dy, r] of [[-1, 0.3, 0.8], [0, 0, 1.1], [1.1, 0.3, 0.8], [0.3, 0.55, 0.9]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } };
  const star = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5; const k = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + cos(a) * k, y + sin(a) * k); } g.closePath(); g.fill(); };
  const heart = (g, x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.1, x, y - s * 0.4); g.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.5, y - s * 0.2, x, y + s * 0.9); g.fill(); };
  const T = {
    corr: { up: mtx(cv(256, 256, (g) => { g.fillStyle = '#f6edda'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(159,214,196,0.35)'; g.fillRect(i * 64 + 26, 0, 12, 256); } }), 0.9), low: mtx(bead('#a5dccb', 'rgba(60,110,95,0.35)'), 0.8), rail: mt('#f4f1ea', 0.6) },
    johnny: { up: mtx(cv(256, 256, (g) => { g.fillStyle = '#c3e0f4'; g.fillRect(0, 0, 256, 256); spots(g, [[60, 70, 16], [190, 170, 20]], (gg, x, y, s) => cloud(gg, x, y, s, 'rgba(255,255,255,0.85)')); g.fillStyle = 'rgba(255,255,255,0.5)'; for (const [x, y] of [[130, 30], [20, 200], [220, 60], [110, 130]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }), 0.9), low: mtx(bead('#4a7bb5', 'rgba(20,40,80,0.4)'), 0.8), rail: mt('#d6454d', 0.5) },
    nelly: { up: mtx(cv(256, 256, (g) => { g.fillStyle = '#e5def7'; g.fillRect(0, 0, 256, 256); for (const [x, y, r] of [[50, 50, 9], [170, 80, 11], [110, 190, 9], [230, 210, 7], [20, 150, 6]]) star(g, x, y, r, 'rgba(255,255,255,0.95)'); g.fillStyle = 'rgba(160,214,190,0.7)'; for (const [x, y] of [[100, 100], [210, 20], [40, 230], [170, 160]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }), 0.9), low: mtx(bead('#bfe6d6', 'rgba(60,120,100,0.35)'), 0.8), rail: mt('#ffffff', 0.5) },
    posy: { up: mtx(cv(256, 256, (g) => { g.fillStyle = '#fde9a2'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 5, 0, 7); g.fill(); } cloud(g, 190, 70, 14, 'rgba(190,225,250,0.85)'); cloud(g, 60, 190, 12, 'rgba(190,225,250,0.85)'); }), 0.9), low: mtx(bead('#fff8e4', 'rgba(190,160,90,0.3)'), 0.8), rail: mt('#8cc4ee', 0.5) },
    susy: { up: mtx(cv(256, 256, (g) => { g.fillStyle = '#fcefe3'; g.fillRect(0, 0, 256, 256); for (const [x, y] of [[40, 40], [168, 40], [104, 104], [232, 104], [40, 168], [168, 168], [104, 232], [232, 232]]) heart(g, x, y, 9, 'rgba(242,167,195,0.75)'); g.fillStyle = 'rgba(217,180,90,0.7)'; for (const [x, y] of [[104, 40], [232, 40], [40, 104], [168, 104], [104, 168], [232, 168], [40, 232], [168, 232]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }), 0.9), low: mtx(cv(128, 128, (g) => { g.fillStyle = '#f4b6cc'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(217,180,90,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 0); g.lineTo(128, 64); g.lineTo(64, 128); g.lineTo(0, 64); g.closePath(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(64, 14); g.lineTo(114, 64); g.lineTo(64, 114); g.lineTo(14, 64); g.closePath(); g.fill(); }), 0.8), rail: mt('#d9b45a', 0.4, { metalness: 0.4 }) },
  };
  const checkStrip = mtx(cv(32, 32, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#25272b'; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); }), 0.6);

  // ------------------------------------------------------------------ shell
  const { wallH: WALLH, ceil: CEIL, doorH: DOORH } = BW;
  const roofY = (z) => BW.roofTop[0] + (z - BW.roofTop[1]) * BW.roofSlope;   // roof TOP surface height at z
  const wallRun = (parent, mat, axis, cc, t, a0, a1, y1, holes, cast = true) => {
    let cu = a0; const piece = (p0, p1, ya, yb) => { if (p1 - p0 < 1e-3 || yb - ya < 1e-3) return; const mid = (p0 + p1) / 2; const len = p1 - p0; if (axis === 'x') box(parent, mat, [t, yb - ya, len], [cc, (ya + yb) / 2, mid], cast); else box(parent, mat, [len, yb - ya, t], [mid, (ya + yb) / 2, cc], cast); };
    for (const [h0, h1, s, tp] of holes) { piece(cu, h0, 0, y1); piece(h0, h1, 0, s); piece(h0, h1, tp, y1); cu = h1; }
    piece(cu, a1, 0, y1);
  };
  // flat or textured wall skins (merged): runT(mat, axis 'x' = wall runs along z | 'z' = runs along x, cc, thickness, a0, a1, y from, y to, holes, tile)
  const runT = (mat, axis, cc, t, a0, a1, ya, yb, holes = [], tile = [1, 1]) => {
    const piece = (p0, p1, lo, hi) => { lo = max(lo, ya); hi = min(hi, yb); if (p1 - p0 < 1e-3 || hi - lo < 1e-3) return; const mid = (p0 + p1) / 2; const len = p1 - p0; if (axis === 'x') tbox(mat, [t, hi - lo, len], [cc, (lo + hi) / 2, mid], tile); else tbox(mat, [len, hi - lo, t], [mid, (lo + hi) / 2, cc], tile); };
    let cu = a0; for (const [h0, h1, s, tp] of holes) { piece(cu, h0, 0, 9); piece(h0, h1, 0, s); piece(h0, h1, tp, 9); cu = h1; }
    piece(cu, a1, 0, 9);
  };
  const westJ = [[-6.55, -5.45, 0.95, 1.95]]; const eastP = [[-6.45, -5.55, 0.95, 1.9]]; const westS = [[-0.5, 0.5, 0.8, 1.8]];
  const northN = [[-0.1, 1.0, 1.05, 1.95]]; const northP = [[2.55, 3.45, 1.1, 1.95]];
  const corrDoors = Object.values(BED_ROOMS).filter((r) => r.z[0] === -7.75).map((r) => [r.door[0], r.door[1], 0, DOORH]).sort((a, b) => a[0] - b[0]);
  // structure: dark red wood outside like the house; limewash partitions inside
  wallRun(house, M.tar, 'x', BW.westX, 0.12, -7.87, -3.28, WALLH, westJ);
  wallRun(house, M.tar, 'x', BW.westX, 0.12, -3.28, 0.66, 2.5, westS);   // Susy's room: the new west wall (annex x -5.6 .. -4.5)
  wallRun(house, M.tar, 'x', BW.eastX, 0.12, -7.87, -3.28, WALLH, eastP);
  wallRun(house, M.tar, 'z', BW.northWallZ, 0.12, -5.6, 5.08, WALLH, [...northN, ...northP]);
  wallRun(house, M.tar, 'z', 0.6, 0.1, -5.6, -4.44, 2.5, []);            // Susy's annex south wall
  wallRun(room, M.limewash, 'z', BW.corrWallZ, 0.12, -5.6, 5.08, CEIL, corrDoors, false);
  for (const x of [-2.02, 1.5]) wallRun(room, M.limewash, 'x', x, 0.12, -7.75, -4.43, CEIL, [], false);
  box(room, M.limewash, [1.04, 2.4, 0.08], [-4.97, 1.2, -3.06], false);   // Susy's annex north wall (like the old limewash skin of the house back wall)
  // fill above the end walls under the sloping roof, and log ends at the corners
  for (const x of [BW.westX, BW.eastX]) {
    const sh = new THREE.Shape(); sh.moveTo(-7.87, WALLH - 0.02); sh.lineTo(-3.28, WALLH - 0.02); sh.lineTo(-3.28, roofY(-3.28) - 0.12); sh.lineTo(-7.87, roofY(-7.87) - 0.12); sh.closePath();
    const g = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), M.tar); g.rotation.y = -PI / 2; g.position.set(x + 0.06, 0, 0); g.castShadow = true; house.add(g);
  }
  const logEnds = (x, z, h) => { for (let y = 0.18; y < h; y += 0.22) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 8), M.tar); l.rotation.z = PI / 2; l.position.set(x, y, z); l.castShadow = true; house.add(l); } };
  for (const z of [-7.93, -3.28]) for (const x of [BW.westX, BW.eastX]) logEnds(x, z, 2.7);
  logEnds(BW.westX, 0.66, 2.45);
  // roof of the wing: a lean-to sloping gently north, slate under snow, white fascia, icicles
  { const zN = -7.99; const zS = -3.4; const dy = roofY(zS) - roofY(zN); const len = hypot(zS - zN, dy); const ang = -Math.atan2(dy, zS - zN); const zm = (zS + zN) / 2; const W = 11.1; const cx = -0.26;
    const roofM = new THREE.Mesh(new THREE.BoxGeometry(W, 0.14, len), slate); roofM.position.set(cx, roofY(zm) - 0.07, zm); roofM.rotation.x = ang; roofM.castShadow = true; roofM.receiveShadow = true; house.add(roofM);
    const snow = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.12, len), M.snow); snow.position.set(cx, roofY(zm) + 0.05, zm); snow.rotation.x = ang; snow.castShadow = true; house.add(snow);
    const fas = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.16, 0.08), M.trim); fas.position.set(cx, roofY(zN) - 0.1, zN); house.add(fas);
    for (const sx of [-1, 1]) { const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, len), M.trim); f2.position.set(cx + sx * (W / 2 + 0.02), roofY(zm) - 0.08, zm); f2.rotation.x = ang; house.add(f2); }
    for (let i = 0; i < 34; i++) { const x = cx - W / 2 + 0.2 + i * 0.32; const l = 0.08 + 0.16 * ((i * 7919) % 13) / 13; const ic = new THREE.Mesh(new THREE.ConeGeometry(0.022, l, 6), new THREE.MeshStandardMaterial({ color: '#dcebff', roughness: 0.1, transparent: true, opacity: 0.8 })); ic.position.set(x, roofY(zN) - 0.18 - l / 2, zN); ic.rotation.x = PI; house.add(ic); } }
  // roof of Susy's annex: a lean-to falling west from the gable wall of the house, snow on top
  { const x0 = -4.44; const x1 = -5.75; const y0 = 2.95; const y1 = 2.72; const len = hypot(x0 - x1, y0 - y1); const ang = Math.atan2(y0 - y1, x0 - x1); const xm = (x0 + x1) / 2; const zc = -1.4; const D = 4.3;
    const rm = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, D), slate); rm.position.set(xm, (y0 + y1) / 2 - 0.07, zc); rm.rotation.z = ang; rm.castShadow = true; house.add(rm);
    const sn = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.12, D + 0.04), M.snow); sn.position.set(xm, (y0 + y1) / 2 + 0.05, zc); sn.rotation.z = rm.rotation.z; sn.castShadow = true; house.add(sn);
    const fs = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, D + 0.1), M.trim); fs.position.set(x1 - 0.02, y1 - 0.1, zc); house.add(fs);
    for (const sz of [-1, 1]) { const f3 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.07), M.trim); f3.position.set(xm, (y0 + y1) / 2 - 0.08, zc + sz * (D / 2 + 0.02)); f3.rotation.z = rm.rotation.z; house.add(f3); }
    for (let i = 0; i < 12; i++) { const z = zc - D / 2 + 0.2 + i * 0.37; const l = 0.08 + 0.14 * ((i * 4973) % 11) / 11; const ic = new THREE.Mesh(new THREE.ConeGeometry(0.022, l, 6), new THREE.MeshStandardMaterial({ color: '#dcebff', roughness: 0.1, transparent: true, opacity: 0.8 })); ic.position.set(x1 - 0.02, y1 - 0.18 - l / 2, z); ic.rotation.x = PI; house.add(ic); } }
  // ceilings, beams, floors
  rb(mt('#f2ece0', 0.9), [10.56, 0.06, 4.55], [-0.26, CEIL + 0.03, -5.55], 0);
  for (const x of [-3.78, -0.26, 3.26]) rb(M.beam, [0.14, 0.12, 3.2], [x, CEIL - 0.06, -6.15], 0);
  rb(M.beam, [10.4, 0.12, 0.14], [-0.26, CEIL - 0.06, -3.88], 0);
  rb(mt('#f6e9ee', 0.9), [1.12, 0.06, 3.6], [-4.96, 2.43 + 0.03, -1.25], 0);          // Susy's annex ceiling (the old room ceiling is 2.43)
  box(room, woodM, [10.56, 0.06, 4.55], [-0.26, -0.025, -5.55], false);
  box(room, woodM, [1.12, 0.06, 3.975], [-5.0, -0.025, -1.2875], false);                  // Susy's annex floor
  // walls: skins. skin(theme, axis, cc = structural face, a0, a1, holes, sign = +1 when the room is on the +axis side of the face)
  const skin = (th, axis, cc, a0, a1, holes, sign, topY = CEIL) => {
    const off = (t, e = 0) => cc + sign * (t / 2 + e);
    runT(th.low, axis, off(0.02), 0.02, a0, a1, 0.1, 0.95, holes, [0.5, 0.5]); runT(th.rail, axis, off(0.05), 0.05, a0, a1, 0.93, 0.99, holes);
    runT(th.up, axis, off(0.02), 0.02, a0, a1, 0.99, topY, holes, [1, 1]);
    runT(white, axis, off(0.04), 0.04, a0, a1, 0, 0.1, holes); runT(white, axis, off(0.04), 0.04, a0, a1, topY - 0.08, topY, holes);
  };
  const inH = (hs, lo, hi) => hs.filter((h) => h[0] >= lo && h[1] <= hi);
  const [corrA, corrB] = BW.innerX;
  skin(T.corr, 'z', BW.corrZ[0], corrA, corrB, [[BW.entry[0], BW.entry[1], 0, DOORH]], -1);
  skin(T.corr, 'z', BW.corrWallZ + 0.06, corrA, corrB, corrDoors, +1);
  skin(T.corr, 'x', corrA, -4.43, -3.33, [], +1); skin(T.corr, 'x', corrB, -4.43, -3.33, [], -1);
  const RJ = BED_ROOMS.johnny; const RN = BED_ROOMS.nelly; const RP = BED_ROOMS.posy; const RS = BED_ROOMS.susy;
  skin(T.johnny, 'x', RJ.x[0], -7.75, -4.55, westJ, +1); skin(T.johnny, 'x', RJ.x[1], -7.75, -4.55, [], -1); skin(T.johnny, 'z', -7.75, RJ.x[0], RJ.x[1], [], +1); skin(T.johnny, 'z', -4.55, RJ.x[0], RJ.x[1], inH(corrDoors, RJ.x[0], RJ.x[1]), -1);
  skin(T.nelly, 'x', RN.x[0], -7.75, -4.55, [], +1); skin(T.nelly, 'x', RN.x[1], -7.75, -4.55, [], -1); skin(T.nelly, 'z', -7.75, RN.x[0], RN.x[1], northN, +1); skin(T.nelly, 'z', -4.55, RN.x[0], RN.x[1], inH(corrDoors, RN.x[0], RN.x[1]), -1);
  skin(T.posy, 'x', RP.x[0], -7.75, -4.55, [], +1); skin(T.posy, 'x', RP.x[1], -7.75, -4.55, eastP, -1); skin(T.posy, 'z', -7.75, RP.x[0], RP.x[1], northP, +1); skin(T.posy, 'z', -4.55, RP.x[0], RP.x[1], inH(corrDoors, RP.x[0], RP.x[1]), -1);
  { // Susy: the skins sit 8 mm proud of the old limewash faces (x -2.5, z -3.02, z 0.55) so nothing z-fights; the annex has its own faces
    const S2 = (axis, cc, a0, a1, holes, sign) => skin(T.susy, axis, cc + sign * 0.006, a0, a1, holes, sign, 2.43);
    S2('x', -5.48, -3.02, 0.55, westS, +1); S2('x', -2.5, -3.02, 0.55, [[-2.03, -1.18, 0, 1.9]], -1); S2('z', -3.02, -5.48, -2.5, [], +1); S2('z', 0.55, -5.48, -2.5, [], -1);
  }
  // door frames (white) on both faces: corridor side and room side, and the ENTRY frame on both faces of the living-room wall
  const doorFrame = (x0, x1, z, thick) => { const xm2 = (x0 + x1) / 2; for (const x of [x0 - 0.04, x1 + 0.04]) rb(trimW, [0.08, DOORH + 0.04, thick], [x, (DOORH + 0.04) / 2, z], 0.012); rb(trimW, [x1 - x0 + 0.2, 0.09, thick], [xm2, DOORH + 0.045, z], 0.015); };
  for (const r of [RJ, RN, RP]) doorFrame(r.door[0], r.door[1], BW.corrWallZ, 0.2);
  doorFrame(BW.entry[0], BW.entry[1], -3.08, 0.1); doorFrame(BW.entry[0], BW.entry[1], -3.4, 0.1);
  /** an open door leaf lying flat against the wall inside the room: hinge at (hx,z) swinging toward `dir` (+1 east, -1 west), colour mat, round plaque colour */
  const leafAlong = (hx, z, dir, mat, accent) => at([hx + dir * 0.43, 0, z - 0.095], 0, () => { rb(mat, [0.86, 1.98, 0.045], [0, 0.99, 0], 0.012); for (const y of [0.55, 1.45]) rb(accent, [0.6, 0.55, 0.012], [0, y, -0.026], 0.02); sp(gold, 0.03, [dir * 0.36, 0.98, -0.03], [1, 1, 0.8], [10, 8]); for (const y of [0.2, 1.0, 1.8]) rb(gold, [0.05, 0.1, 0.014], [dir * -0.41, y, 0.0], 0.004); });
  leafAlong(-3.2, -4.55, -1, mt('#d6454d', 0.5), mt('#f4f6f8', 0.5)); leafAlong(-0.7, -4.55, -1, mt('#b7a6e0', 0.5), mt('#f2f0fb', 0.5)); leafAlong(2.85, -4.55, 1, mt('#fde58a', 0.5), mt('#bfe0f5', 0.5));
  at([-2.6, 0, -2.03], 0, () => { rb(pink, [0.045, 1.9, 0.82], [0, 0.95, -0.43], 0.012); rb(mt('#fbe3ec', 0.5), [0.012, 0.55, 0.55], [0.03, 1.1, -0.43], 0.02); sp(gold, 0.03, [0.03, 0.95, -0.1], [0.8, 1, 1], [10, 8]); });
  // name plaques over the three bedroom doors (corridor side): the child's own picture
  const plaque = (x, bg, draw) => { const t = cv(128, 128, (g) => { g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); draw(g); }); at([x, 2.3, BW.corrWallZ + 0.1], 0, () => { cy(white, 0.22, 0.22, 0.03, [0, 0, 0.0], 28, [PI / 2, 0, 0]); plane(new THREE.CircleGeometry(0.2, 32), mtx(t, 0.6, { transparent: false }), [0, 0, 0.0155]); }); };
  plaque(-2.75, '#5b8fd0', (g) => { g.fillStyle = '#d6454d'; g.beginPath(); g.moveTo(22, 82); g.lineTo(34, 60); g.lineTo(84, 60); g.lineTo(106, 82); g.closePath(); g.fill(); g.fillStyle = '#bfe0ff'; g.fillRect(44, 66, 34, 12); g.fillStyle = '#25272b'; for (const x of [42, 88]) { g.beginPath(); g.arc(x, 86, 12, 0, 7); g.fill(); } g.fillStyle = '#e8b64a'; for (const x of [42, 88]) { g.beginPath(); g.arc(x, 86, 5, 0, 7); g.fill(); } });
  plaque(-0.25, '#b7a6e0', (g) => { g.fillStyle = '#ffffff'; g.fillRect(28, 34, 36, 60); g.fillRect(64, 34, 36, 60); g.fillStyle = '#8fd0b8'; g.fillRect(31, 38, 30, 52); g.fillStyle = '#f2c4d8'; g.fillRect(67, 38, 30, 52); g.fillStyle = '#7a68b8'; g.fillRect(62, 32, 4, 64); });
  plaque(2.4, '#fde58a', (g) => { star(g, 64, 66, 40, '#ffffff'); star(g, 64, 66, 26, '#8cc4ee'); });

  // ------------------------------------------------------------------ windows with night view: trims, glass, sills, snow, shutters, curtains. face N/W/E (+ 'SW' = Susy's west wall), c = centre along the wall
  const win = (face, cpos, w, sill, top, shutM, curtHex, o2 = {}) => {
    const wh = top - sill; const wy = sill + wh / 2;
    const p = face === 'N' ? [cpos, 0, BW.northWallZ] : face === 'E' ? [BW.eastX, 0, cpos] : [BW.westX, 0, cpos];
    const ry = face === 'N' ? PI : face === 'W' ? -PI / 2 : PI / 2;
    at(p, [0, ry, 0], () => {
      rb(trimW, [w + 0.22, 0.1, 0.1], [0, top + 0.05, 0.09], 0.01); rb(trimW, [w + 0.22, 0.07, 0.17], [0, sill - 0.035, 0.1], 0.01);
      for (const sx of [-1, 1]) rb(trimW, [0.09, wh + 0.1, 0.1], [sx * (w / 2 + 0.045), wy, 0.09], 0.01);
      if (!o2.open) { rb(trimW, [0.035, wh, 0.05], [0, wy, 0.0], 0.005); rb(trimW, [w, 0.035, 0.05], [0, wy + 0.1, 0.0], 0.005); } /* v6: o2.open = a single clear pane (no cross bars) */
      rb(snowM, [w + 0.26, 0.05, 0.2], [0, sill + 0.005, 0.12], 0.02);
      if (shutM) for (const sx of [-1, 1]) rb(shutM, [0.2, wh, 0.04], [sx * (w / 2 + 0.24), wy, 0.1], 0.01);
      rb(white, [w + 0.14, 0.04, 0.2], [0, sill - 0.02, -0.12], 0.01);
      for (const sx of [-1, 1]) rb(trimW, [0.07, wh + 0.1, 0.05], [sx * (w / 2 + 0.035), wy, -0.085], 0.008);
      rb(trimW, [w + 0.14, 0.07, 0.05], [0, top + 0.035, -0.085], 0.008);
      cy(gold, 0.012, 0.012, w + 0.8, [0, top + 0.2, -0.15], 8, [0, 0, PI / 2]);
      const cm = cloth(curtHex);
      for (const sx of [-1, 1]) { at([sx * (w / 2 + 0.2), top + 0.17, -0.16], [0, 0, 0], () => { add(cm, clothGeo(0.42, top - 0.04 + 0.17, 4, 0.03, 0.55, 14, 22, 0.55), [0, 0, 0], [0, 0, 0], [1, 1, 1]); }); sp(gold, 0.028, [sx * (w / 2 + 0.58), top + 0.2, -0.15], [1, 1, 1], [8, 6]); rb(gold, [0.05, 0.02, 0.05], [sx * (w / 2 + 0.04), sill + wh * 0.4, -0.12], 0.008); }
      const vm = cloth(o2.val || curtHex); add(vm, new THREE.PlaneGeometry(w + 0.7, 0.14, 12, 1), [0, top + 0.1, -0.165]);
      if (o2.scallop) for (let i = 0; i < 9; i++) sp(vm, 0.055, [-(w + 0.6) / 2 + i * (w + 0.6) / 8, top + 0.03, -0.17], [1, 0.7, 0.5], [8, 6]);
      plane(new THREE.PlaneGeometry(w, wh), glass, [0, wy, 0.02]);
    });
  };
  win('W', -6.0, 1.1, 0.95, 1.95, mt('#d6454d', 0.8), '#f6f1e8', { val: '#d6454d', scallop: true });
  win('N', 0.45, 1.1, 1.05, 1.95, mt('#7a68b8', 0.8), '#cdbdf0', { scallop: true });
  win('N', 3.0, 0.9, 1.1, 1.95, mt('#f2a7c3', 0.8), '#bfe0f5', { val: '#fff0a8', scallop: true });
  win('E', -6.0, 0.9, 0.95, 1.9, mt('#2f9a62', 0.8), '#fff0a8', { val: '#8cc4ee', scallop: true });
  win('W', 0.0, 1.0, 0.8, 1.8, mt('#f2a7c3', 0.8), '#f6c5d8', { scallop: true, open: true }); /* v6: Susy's west window is a single clear pane: the cross bars crossed Rose's face in shot 14 */

  // ------------------------------------------------------------------ canvases: rugs, posters, quilts
  const flatRug = (shape, w, h, tex, x, z, thick = 0.016, rot = 0) => { const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 1, curveSegments: 40 }); const pa = g.attributes.position; const uv = g.attributes.uv; for (let i = 0; i < pa.count; i++) uv.setXY(i, pa.getX(i) / w + 0.5, pa.getY(i) / h + 0.5); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.rotation.x = -PI / 2; m.rotation.z = rot; m.position.set(x, 0.001, z); m.receiveShadow = true; wing.add(m); return m; };
  const rugJ = cv(512, 512, (g) => { g.fillStyle = '#3f8a5a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#35774e'; g.fillRect(0, 0, 512, 40); g.fillRect(0, 472, 512, 40); g.strokeStyle = '#4d4f55'; g.lineWidth = 84; g.beginPath(); g.ellipse(256, 256, 150, 112, 0, 0, 7); g.stroke(); g.strokeStyle = '#f6f1e8'; g.lineWidth = 6; g.setLineDash([22, 18]); g.beginPath(); g.ellipse(256, 256, 150, 112, 0, 0, 7); g.stroke(); g.setLineDash([]); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#111'; g.fillRect(216 + i * 10, 138 + j * 10, 10, 10); } g.strokeStyle = '#f6f1e8'; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 256, 244, 244, 0, 0, 7); g.stroke(); g.fillStyle = '#e8b64a'; g.beginPath(); g.arc(256, 256, 34, 0, 7); g.fill(); g.fillStyle = '#d6454d'; g.beginPath(); g.arc(256, 256, 20, 0, 7); g.fill(); });
  const rugN = cv(512, 512, (g) => { g.fillStyle = '#e1d8f6'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#7a68b8'; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 238, 0, 7); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; const px = 256 + cos(a) * 150; const py = 256 + sin(a) * 150; for (let k = 0; k < 6; k++) { g.fillStyle = i % 2 ? '#f2c4d8' : '#bfe6d6'; g.beginPath(); g.arc(px + cos(k * PI / 3) * 30, py + sin(k * PI / 3) * 30, 22, 0, 7); g.fill(); } g.fillStyle = '#fbf1c4'; g.beginPath(); g.arc(px, py, 18, 0, 7); g.fill(); } g.fillStyle = '#7a68b8'; g.beginPath(); g.arc(256, 256, 62, 0, 7); g.fill(); g.fillStyle = '#fbf1c4'; g.beginPath(); g.arc(256, 256, 44, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { g.fillStyle = '#f2a7c3'; g.beginPath(); g.arc(256 + cos(k * PI / 3) * 24, 256 + sin(k * PI / 3) * 24, 14, 0, 7); g.fill(); } });
  const rugP = cv(512, 512, (g) => { g.fillStyle = '#bfe3f5'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#ffffff'; g.lineWidth = 18; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); for (const [x, y, s] of [[256, 256, 70], [130, 160, 36], [380, 150, 40], [150, 370, 40], [390, 372, 36], [256, 100, 26], [256, 412, 26]]) star(g, x, y, s, '#fff4b8'); cloud(g, 100, 270, 22, '#ffffff'); cloud(g, 410, 260, 22, '#ffffff'); });
  const rugS = cv(512, 512, (g) => { g.fillStyle = '#fbf1e6'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#f2a7c3'; g.lineWidth = 34; g.beginPath(); g.arc(256, 256, 226, 0, 7); g.stroke(); g.strokeStyle = '#d9b45a'; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.stroke(); g.beginPath(); g.arc(256, 256, 250, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * PI / 6; heart(g, 256 + cos(a) * 214, 256 + sin(a) * 214, 9, '#ffffff'); } for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.4; heart(g, 256 + cos(a) * 120, 256 + sin(a) * 120, 22, '#f6c5d8'); } heart(g, 256, 256, 42, '#f2a7c3'); heart(g, 256, 252, 22, '#fbf1e6'); });
  flatRug(ellipseShape(1.15, 0.7), 2.3, 1.4, rugJ, -4.0, -5.3);
  flatRug(ellipseShape(1.05, 1.05), 2.1, 2.1, rugN, 0.1, -5.65);
  flatRug(scallopShape(1.0, 1.0, 10, 0.05), 2.0, 2.0, rugP, 3.3, -5.5);
  flatRug(ellipseShape(1.3, 1.3), 2.6, 2.6, rugS, -3.9, -1.25);
  const runnerT = cv(128, 64, (g) => { g.fillStyle = '#c2434c'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#f1e8d6'; g.fillRect(0, 6, 128, 3); g.fillRect(0, 55, 128, 3); g.fillStyle = '#e8b64a'; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(j * 32 + 4, 32); g.lineTo(j * 32 + 16, 40); g.lineTo(j * 32 + 28, 32); g.lineTo(j * 32 + 16, 24); g.fill(); } });
  runnerT.repeat.set(9, 1);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 0.8), new THREE.MeshStandardMaterial({ map: runnerT, roughness: 1 })); m.rotation.x = -PI / 2; m.position.set(-0.26, 0.012, -3.88); m.receiveShadow = true; wing.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), new THREE.MeshStandardMaterial({ color: '#c2434c', roughness: 1 })); m.rotation.x = -PI / 2; m.position.set(-1.93, 0.012, -2.55); m.receiveShadow = true; wing.add(m); }
  const art = (draw, w = 96, h = 96) => cv(w, h, draw);
  const frame = (x, y, z, ry, w, h, tex, fmat = M.beam) => at([x, y, z], ry, () => { rb(fmat, [w + 0.06, h + 0.06, 0.03], [0, 0, 0], 0.01); plane(new THREE.PlaneGeometry(w, h), mtx(tex, 0.8), [0, 0, 0.0155]); });

  curRoom = 'corridor';
  // ------------------------------------------------------------------ CORRIDOR: a few frames, three lamps, nothing on the floor
  const portrait = (col) => art((g) => { g.fillStyle = col; g.fillRect(0, 0, 96, 96); g.fillStyle = '#d9a07a'; g.beginPath(); g.arc(36, 50, 15, 0, 7); g.fill(); g.fillStyle = '#4a3c30'; g.beginPath(); g.arc(62, 52, 16, 0, 7); g.fill(); g.fillStyle = '#e57a8a'; g.fillRect(24, 68, 24, 28); g.fillStyle = '#4a6fa8'; g.fillRect(50, 70, 26, 26); });
  for (const [x, y, col, w, h] of [[-2.0, 1.62, '#e9c9a0', 0.26, 0.32], [-1.72, 1.5, '#a9c9e8', 0.3, 0.24], [-1.4, 1.64, '#f2c4d8', 0.24, 0.3], [-1.66, 1.18, '#bfe3c8', 0.34, 0.24]]) frame(x, y, BW.corrZ[1] + 0.035, 0, w, h, portrait(col));
  for (const [x, col] of [[-4.3, '#cfe0ff'], [-3.7, '#fbf1c4']]) frame(x, 1.55, BW.corrZ[1] + 0.035, 0, 0.34, 0.44, art((g) => { g.fillStyle = col; g.fillRect(0, 0, 96, 96); g.fillStyle = '#ffffff'; cloud(g, 40, 40, 14); star(g, 70, 70, 12, '#f6c84a'); }));
  for (const x of [-4.3, -1.2, 1.9, 4.2]) at([x, 1.7, BW.corrZ[0] - 0.05], 0, () => { rb(gold, [0.12, 0.06, 0.06], [0, 0, 0], 0.01); add(lampWarm, new THREE.CylinderGeometry(0.058, 0.098, 0.14, 14, 1, true), [0, 0.12, 0]); cone(white, 0.1, 0.04, [0, 0.21, 0], 14); });
  frame(3.3, 1.5, BW.corrZ[1] + 0.035, 0, 0.5, 0.36, art((g) => { g.fillStyle = '#2f5aa0'; g.fillRect(0, 0, 96, 96); for (const [x, y, r] of [[20, 20, 7], [60, 34, 9], [38, 62, 6], [78, 72, 7]]) star(g, x, y, r, '#fff4b8'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(74, 20, 9, 0, 7); g.fill(); g.fillStyle = '#2f5aa0'; g.beginPath(); g.arc(78, 18, 8, 0, 7); g.fill(); }));

  // ------------------------------------------------------------------ SOFT GOODS used by every bed
  /** mattress + sheet + quilt (peaks 3 mm below the mark so the child's own blanket lies clean on top) + folded cuff */
  const bedding = ({ W, m0, m1, top, sheet, pipe, tex, cuffM, zc = -0.3, puff = 0.03, r = 0.055, drop = 0.2, roundness = 0.55, cell = 0.16, th = 0.17 }) => {
    const mz = (m0 + m1) / 2; rb(sheet, [W, th, m1 - m0], [0, top - 0.038 - th / 2, mz], 0.055); rb(pipe, [W + 0.008, 0.012, m1 - m0 + 0.008], [0, top - 0.1, mz], 0.006);
    add(mtx(tex, 1, { side: THREE.DoubleSide }), quiltGeo({ a: W / 2 - 0.012, zc, z1: m1 - 0.03, top, puff, r, drop, roundness, cell }));
    add(cuffM, new THREE.CapsuleGeometry(0.03, W - 0.14, 6, 12), [0, top - 0.022, zc + 0.012], [0, 0, PI / 2], [1, 0.8, 1]);
  };
  const pillow = (mat, w, d, t, p, r = [0, 0, 0]) => add(mat, pillowGeo(w, d, t), p, r);
  const plush = (kind, p, ry, k, body, belly, accent) => at(p, ry, () => {
    const S = (v) => v * k; sp(body, S(0.1), [0, S(0.1), 0], [1, 1.05, 0.95]); sp(belly, S(0.066), [0, S(0.1), S(0.075)], [1, 1.1, 0.5]); sp(body, S(0.078), [0, S(0.235), S(0.01)]);
    sp(belly, S(0.035), [0, S(0.22), S(0.075)], [1.2, 0.8, 0.8], [8, 6]); sp(black, S(0.014), [0, S(0.232), S(0.105)], [1.4, 1, 1], [6, 5]);
    for (const sx of [-1, 1]) { sp(black, S(0.012), [sx * S(0.03), S(0.255), S(0.07)], [1, 1, 0.6], [6, 5]); sp(body, S(0.035), [sx * S(0.1), S(0.085), S(0.02)], [0.8, 1.3, 0.8], [8, 6]); sp(body, S(0.04), [sx * S(0.055), S(0.015), S(0.05)], [1, 0.8, 1.3], [8, 6]); }
    if (kind === 'bear') for (const sx of [-1, 1]) { sp(body, S(0.03), [sx * S(0.06), S(0.3), 0], [1, 1, 0.7], [8, 6]); sp(belly, S(0.018), [sx * S(0.06), S(0.3), S(0.012)], [1, 1, 0.6], [6, 5]); }
    if (kind === 'bunny') for (const sx of [-1, 1]) { sp(body, S(0.03), [sx * S(0.04), S(0.37), 0], [0.7, 3.2, 0.5], [8, 8]); sp(accent, S(0.018), [sx * S(0.04), S(0.37), S(0.01)], [0.7, 2.6, 0.4], [6, 6]); }
    if (kind === 'owl') { for (const sx of [-1, 1]) { sp(white, S(0.032), [sx * S(0.035), S(0.255), S(0.065)], [1, 1, 0.5], [10, 8]); sp(black, S(0.014), [sx * S(0.035), S(0.255), S(0.085)], [1, 1, 0.6], [6, 5]); cone(body, S(0.03), S(0.07), [sx * S(0.06), S(0.325), 0], 4); } }
    if (accent && kind === 'bear') { cy(accent, S(0.07), S(0.075), S(0.04), [0, S(0.325), 0], 14); sp(accent, S(0.07), [0, S(0.34), 0], [1, 0.55, 1], [12, 6]); }
  });
  /** catenary string of lights between two points: cord + bulbs */
  const fairy = (a, b, sag, n, glowM, cordM = black) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(V3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); } add(cordM, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0035, 4, false)); for (let i = 1; i < n; i++) { const u = i / n; sp(glowM, 0.02, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u) - 0.02, a[2] + (b[2] - a[2]) * u], [1, 1.2, 1], [8, 6]); } };
  const toyCar = (col, p, ry) => at(p, ry, () => { rb(col, [0.11, 0.045, 0.06], [0, 0.04, 0], 0.02); rb(mt('#bfe0ff', 0.2), [0.05, 0.03, 0.05], [-0.01, 0.075, 0], 0.01); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cy(black, 0.016, 0.016, 0.012, [sx * 0.035, 0.016, sz * 0.032], 8, [PI / 2, 0, 0]); });
  const slippers = (col, p, ry) => at(p, ry, () => { for (const sx of [-1, 1]) { rb(col, [0.085, 0.045, 0.2], [sx * 0.07, 0.025, 0], 0.02); sp(col, 0.045, [sx * 0.07, 0.04, -0.07], [1, 0.6, 1], [8, 6]); rb(white, [0.09, 0.012, 0.21], [sx * 0.07, 0.006, 0], 0.005); } });
  const book = (col, p, ry, s = 1) => at(p, ry, () => { rb(col, [0.15 * s, 0.025 * s, 0.2 * s], [0, 0.0125 * s, 0], 0.005); rb(white, [0.14 * s, 0.016 * s, 0.19 * s], [0.004, 0.0125 * s, 0.003], 0.002); });
  const roomLamp = () => gmat('#fff2dc', 1.3, 'bed:' + curRoom); /* v7: each room's own lamp bulbs (mode bed:<room>) so a child can switch her lamps off alone */
  const lampShade = (hex, p, rt, rb2, h) => { add(mt(hex, 0.9, { side: THREE.DoubleSide, emissive: hex, emissiveIntensity: 0.15 }), new THREE.CylinderGeometry(rt, rb2, h, 20, 1, true), p); add(roomLamp(), new THREE.SphereGeometry(rt * 0.55, 10, 8), [p[0], p[1] - h * 0.1, p[2]]); };

  curRoom = 'johnny';
  // ================================================================== JOHNNY (cars / racing / skates): sky-blue room, racing-car bed
  const carSide = (() => { const s = new THREE.Shape(); s.moveTo(-0.95, 0.08); s.lineTo(-0.95, 0.56); s.quadraticCurveTo(-0.95, 0.66, -0.85, 0.66); s.lineTo(-0.72, 0.66); s.bezierCurveTo(-0.6, 0.66, -0.58, 0.55, -0.45, 0.55); s.lineTo(0.38, 0.55); s.bezierCurveTo(0.5, 0.55, 0.55, 0.47, 0.68, 0.47); s.lineTo(0.84, 0.47); s.quadraticCurveTo(0.95, 0.46, 0.95, 0.34); s.lineTo(0.95, 0.08);
    for (const zw of [0.6, -0.5]) { s.lineTo(zw + 0.19, 0.08); s.absarc(zw, 0.17, 0.21, -0.443, PI + 0.443, false); } s.lineTo(-0.95, 0.08);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -0.035); g.rotateY(-PI / 2); return g; })();
  const seatBack = (() => { const g = new THREE.ExtrudeGeometry(headShape(0.8, 0.1, 0.55, 0.95, 'seat'), bevelOpts(0.07, 0.016, 2, 8)); g.translate(0, 0, -0.035); return g; })();
  const bedJ = BEDS.johnny; const checkQ = cv(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#25272b' : '#f6f1e8'; g.fillRect(i * 64, j * 64, 64, 64); } });
  const plateT = cv(128, 56, (g) => { g.fillStyle = '#fff8d8'; g.fillRect(0, 0, 128, 56); g.strokeStyle = '#25272b'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 50); g.fillStyle = '#25272b'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('ZOOM', 64, 40); });
  const roundelT = cv(128, 128, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#25272b'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.fillStyle = '#25272b'; g.font = 'bold 76px sans-serif'; g.textAlign = 'center'; g.fillText('7', 64, 90); });
  at([bedJ.bedCentre[0], 0, bedJ.bedCentre[1]], 0, () => {
    const top = bedJ.bedTop;
    rb(redD, [0.74, 0.2, 1.84], [0, 0.17, 0], 0.04);                                                            // tub floor
    for (const sx of [-1, 1]) { add(red, carSide, [sx * 0.415, 0, 0]); rb(white, [0.004, 0.026, 1.5], [sx * 0.4665, 0.5, -0.06], 0.002); rb(white, [0.004, 0.012, 1.5], [sx * 0.4665, 0.465, -0.06], 0.002); }
    bedding({ W: 0.72, m0: -0.88, m1: 0.5, top, sheet: mt('#f1f5fb', 0.9), pipe: red, tex: checkQ, cuffM: mt('#d6454d', 0.8), zc: -0.3, puff: 0.026, r: 0.03, drop: 0.1, roundness: 0.5, th: 0.15 });
    // hood with a scoop, racing stripes, windscreen, lights, grille, bumper, plate
    rb(red, [0.76, 0.1, 0.46], [0, 0.42, 0.72], 0.05); sp(red, 0.13, [0, 0.47, 0.7], [1.3, 0.3, 1.6], [16, 8]); for (const sx of [-1, 1]) rb(white, [0.06, 0.004, 0.46], [sx * 0.07, 0.4745, 0.72], 0.002);
    rb(mt('#bfe0ff', 0.1, { transparent: true, opacity: 0.45, depthWrite: false }), [0.7, 0.2, 0.012], [0, 0.58, 0.5], 0.004, [-0.55, 0, 0]); rb(white, [0.76, 0.03, 0.03], [0, 0.682, 0.4], 0.01); for (const sx of [-1, 1]) rb(white, [0.03, 0.22, 0.03], [sx * 0.37, 0.58, 0.47], 0.01, [-0.55, 0, 0]);
    for (const sx of [-1, 1]) { sp(lampWarm, 0.055, [sx * 0.27, 0.37, 0.955], [1, 1, 0.55], [12, 8]); to(chrome, 0.058, 0.012, [sx * 0.27, 0.37, 0.955], [0, 0, 0], PI * 2, [6, 18]); sp(redGlow, 0.016, [sx * 0.36, 0.5, -0.99], [1, 1, 1], [6, 5]); }
    rb(black, [0.34, 0.1, 0.03], [0, 0.33, 0.96], 0.01); for (const y of [0.3, 0.33, 0.36]) rb(chrome, [0.3, 0.012, 0.012], [y * 0 + 0, y, 0.98], 0.004); rb(chrome, [0.7, 0.045, 0.06], [0, 0.145, 0.975], 0.02);
    plane(new THREE.PlaneGeometry(0.16, 0.07), mtx(plateT, 0.5), [0, 0.235, 0.969]);
    for (const sx of [-1, 1]) plane(new THREE.CircleGeometry(0.075, 24), mtx(roundelT, 0.5), [sx * 0.4685, 0.33, 0.1], [0, sx * PI / 2, 0]);
    // wheels: lathe tyres with hub caps
    for (const sx of [-1, 1]) for (const wz of [-0.5, 0.6]) { lathe(black, [[0, -0.05], [0.12, -0.05], [0.16, -0.04], [0.175, -0.02], [0.175, 0.02], [0.16, 0.04], [0.12, 0.05], [0, 0.05]], [sx * 0.465, 0.175, wz], 20, [0, 0, PI / 2]); lathe(mustard, [[0, 0.04], [0.09, 0.04], [0.09, 0.055], [0.06, 0.07], [0, 0.076]], [sx * 0.465, 0.175, wz], 16, [0, 0, -sx * PI / 2], [1, 1, 1]); }
    // seat-back headboard (racing seat) with harness, headrest and a wing behind
    add(red, seatBack, [0, 0, -0.9]); rb(black, [0.5, 0.5, 0.012], [0, 0.55, -0.84], 0.02); for (const sx of [-1, 1]) { rb(black, [0.055, 0.46, 0.01], [sx * 0.15, 0.58, -0.834], 0.004); rb(white, [0.012, 0.46, 0.011], [sx * 0.15, 0.58, -0.832], 0.002); } rb(chrome, [0.12, 0.07, 0.016], [0, 0.4, -0.828], 0.01);
    rb(black, [0.36, 0.2, 0.09], [0, 0.97, -0.91], 0.06); rb(black, [0.94, 0.04, 0.2], [0, 1.08, -1.0], 0.015); for (const sx of [-1, 1]) rb(black, [0.03, 0.2, 0.03], [sx * 0.38, 0.97, -0.98], 0.005);
    // pillows (the child's head rests on the first), plush bear driver with a cap
    pillow(white, 0.5, 0.32, 0.11, [0, top + 0.015, -0.62]); pillow(mt('#dfeaf6', 0.9), 0.36, 0.22, 0.09, [0, top + 0.15, -0.79], [-1.15, 0, 0]);
    plush('bear', [0.27, top + 0.0, -0.74], -0.5, 1.0, mt('#c99a6a', 1), mt('#ecd2a6', 1), red);
  });
  // wall: big racing poster over the bed, pennant bunting, a shelf with three things, skates board; wardrobe, toy chest bench, tyre table, slippers
  const poster = cv(128, 160, (g) => { const grd = g.createLinearGradient(0, 0, 0, 160); grd.addColorStop(0, '#2d3f7a'); grd.addColorStop(1, '#f6a24a'); g.fillStyle = grd; g.fillRect(0, 0, 128, 160); g.fillStyle = '#25272b'; g.fillRect(0, 118, 128, 42); g.strokeStyle = '#f6f1e8'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(0, 140); g.lineTo(128, 140); g.stroke(); g.setLineDash([]); g.fillStyle = '#d6454d'; g.beginPath(); g.moveTo(22, 112); g.lineTo(34, 92); g.lineTo(78, 92); g.lineTo(94, 112); g.closePath(); g.fill(); g.fillRect(14, 108, 92, 14); g.fillStyle = '#bfe0ff'; g.fillRect(40, 96, 34, 11); g.fillStyle = '#111'; for (const x of [34, 86]) { g.beginPath(); g.arc(x, 124, 11, 0, 7); g.fill(); } for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(8 + i * 8, 8, 8, 7); g.fillStyle = i % 2 ? '#fff' : '#111'; g.fillRect(8 + i * 8, 15, 8, 7); } g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('GO!', 64, 62); });
  frame(-3.98, 1.75, -7.715, 0, 0.7, 0.88, poster, mt('#d6454d', 0.5));
  for (let i = 0; i < 9; i++) { const u = i / 8; const col = [red, mustard, blue, green][i % 4]; at([-5.4 + u * 2.7, 2.38 - 0.12 * sin(u * PI), -7.72], 0, () => { cone(col, 0.075, 0.17, [0, -0.08, 0], 3, [0, 0, PI]); }); }
  at([-5.0, 1.3, -7.7], 0, () => { rb(M.beam, [0.9, 0.04, 0.18], [0, 0, 0], 0.01); cy(mustard, 0.045, 0.055, 0.14, [-0.28, 0.09, 0], 12); sp(white, 0.06, [0.0, 0.09, 0], [1, 1, 1], [12, 8]); rb(white, [0.04, 0.02, 0.04], [0, 0.03, 0], 0.005); toyCar(blue, [0.3, 0.02, 0], 0.3); });
  at([-5.44, 1.5, -4.95], PI / 2, () => { rb(darkWood, [0.5, 0.1, 0.04], [0, 0, 0], 0.01); for (const dx of [-0.14, 0.14]) { sp(gold, 0.02, [dx, -0.01, 0.03], [1, 1, 1], [6, 5]); at([dx, -0.28, 0.06], 0, () => { rb(white, [0.07, 0.18, 0.1], [0, 0, 0], 0.025); rb(red, [0.075, 0.03, 0.11], [0, 0.08, 0], 0.01); rb(mt('#9aa0a8', 0.4), [0.075, 0.02, 0.22], [0, -0.11, 0.02], 0.005); }); } });
  at([-2.33, 0, -7.2], -PI / 2, () => { rb(blue, [1.0, 1.9, 0.5], [0, 0.95, 0], 0.04); rb(red, [1.08, 0.07, 0.56], [0, 1.94, 0], 0.025); rb(white, [1.04, 0.05, 0.54], [0, 0.03, 0], 0.01); for (const sx of [-1, 1]) { rb(mt('#2d5a8e', 0.7), [0.46, 1.7, 0.02], [sx * 0.245, 0.97, 0.26], 0.012); rb(white, [0.34, 1.5, 0.012], [sx * 0.245, 0.97, 0.272], 0.01); sp(gold, 0.028, [sx * 0.06, 0.95, 0.29], [1, 1, 0.6], [8, 6]); } rb(red, [0.5, 0.06, 0.02], [0, 1.8, 0.27], 0.01); });
  at([-5.26, 0, -6.0], PI / 2, () => { rb(red, [1.1, 0.34, 0.4], [0, 0.17, 0], 0.05); rb(white, [1.12, 0.04, 0.42], [0, 0.34, 0], 0.015); rb(mt('#3f6fa8', 0.9), [1.0, 0.1, 0.36], [0, 0.4, 0], 0.045); for (const sx of [-1, 1]) sp(gold, 0.025, [sx * 0.12, 0.22, 0.205], [1, 1, 0.6], [8, 6]); sp(mt('#fbf6ea', 0.9), 0.1, [-0.35, 0.5, 0], [1, 0.6, 1]); });   // toy chest = window bench, cushion cap
  at([-4.95, 0, -7.45], 0, () => { for (const y of [0.075, 0.2]) lathe(black, [[0, -0.06], [0.15, -0.06], [0.2, -0.035], [0.2, 0.035], [0.15, 0.06], [0, 0.06]], [0, y, 0], 20); cy(white, 0.205, 0.205, 0.03, [0, 0.285, 0], 24); cy(mt('#8cc4ee', 0.2, { transparent: true, opacity: 0.6 }), 0.21, 0.21, 0.015, [0, 0.31, 0], 24);
    rb(black, [0.1, 0.24, 0.07], [0, 0.45, 0], 0.025); sp(redGlow, 0.022, [0, 0.52, 0.04], [1, 1, 0.6], [8, 6]); sp(yelGlow, 0.022, [0, 0.45, 0.04], [1, 1, 0.6], [8, 6]); sp(grnGlow, 0.022, [0, 0.38, 0.04], [1, 1, 0.6], [8, 6]); });
  slippers(mt('#d6454d', 0.9), [-3.4, 0.0, -6.1], 0.2); toyCar(red, [-2.75, 0.0, -5.2], 0.7); toyCar(mustard, [-2.62, 0.0, -5.0], 1.3);
  lampShade('#fdf3dc', [-3.78, 2.05, -6.0], 0.28, 0.28, 0.4); cy(black, 0.004, 0.004, 0.25, [-3.78, 2.35, -6.0], 4);

  curRoom = 'nelly';
  // ================================================================== NELLY (books / reading / Snowdrop): lavender room, book bed with a crown canopy
  const bedN = BEDS.nelly; const patchQ = cv(256, 256, (g) => { const cols = ['#f2c4d8', '#fbf1c4', '#cfe0ff', '#d6c8f0', '#bfe6d6']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = cols[(i * 3 + j * 2) % 5]; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; g.setLineDash([6, 5]); g.strokeRect(i * 64 + 6, j * 64 + 6, 52, 52); g.setLineDash([]); if ((i + j) % 2 === 0) star(g, i * 64 + 32, j * 64 + 32, 14, 'rgba(255,255,255,0.9)'); else { g.fillStyle = 'rgba(122,104,184,0.5)'; g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 8, 0, 7); g.fill(); } } });
  const throwT = cv(128, 128, (g) => { g.fillStyle = '#bfe6d6'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 32) { g.fillStyle = '#ffffff'; g.fillRect(0, i + 6, 128, 8); g.fillStyle = '#b7a6e0'; g.fillRect(0, i + 18, 128, 5); } g.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 128; i += 4) g.fillRect(i, 0, 1, 128); });
  const bookQ = cv(64, 64, (g) => { g.fillStyle = '#fff4f6'; g.fillRect(0, 0, 64, 64); });
  void bookQ;
  at([bedN.bedCentre[0], 0, bedN.bedCentre[1]], 0, () => {
    const top = bedN.bedTop; const wood = mt('#fbf7ee', 0.5); const woodL = mt('#c9bbf0', 0.5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) lathe(wood, [[0.02, 0], [0.034, 0.02], [0.026, 0.08], [0.04, 0.15], [0.028, 0.22], [0.036, 0.3], [0.03, 0.34]], [sx * 0.39, 0, sz * 0.93], 12);
    rb(wood, [0.84, 0.1, 1.92], [0, 0.29, 0], 0.03); rb(gold, [0.842, 0.012, 1.922], [0, 0.325, 0], 0.005);
    bedding({ W: 0.8, m0: -0.95, m1: 0.95, top, sheet: mt('#fbf3f8', 0.9), pipe: lavD, tex: patchQ, cuffM: mt('#f6f1ff', 0.8), zc: -0.3, puff: 0.032, roundness: 0.6 });
    // arched headboard: white wood, lavender padded inset with tufting; low scalloped footboard; finials
    add(wood, new THREE.ExtrudeGeometry(headShape(0.9, 0.2, 0.62, 1.08, 'arch'), bevelOpts(0.05, 0.014, 2, 10)), [0, 0, -0.97]); add(lav, new THREE.ExtrudeGeometry(headShape(0.68, 0.46, 0.7, 0.98, 'arch'), bevelOpts(0.03, 0.018, 2, 10)), [0, 0, -0.925]);
    for (const [x, y] of [[-0.2, 0.62], [0.0, 0.62], [0.2, 0.62], [-0.1, 0.8], [0.1, 0.8], [0, 0.95]]) sp(white, 0.018, [x, y, -0.865], [1, 1, 0.7], [8, 6]);
    for (const sx of [-1, 1]) { sp(gold, 0.04, [sx * 0.43, 0.7, -0.97], [1, 1, 1], [10, 8]); sp(gold, 0.04, [sx * 0.43, 0.48, 0.97], [1, 1, 1], [10, 8]); }
    add(wood, new THREE.ExtrudeGeometry(headShape(0.86, 0.2, 0.36, 0.5, 'scallop', 3), bevelOpts(0.035, 0.012, 2, 8)), [0, 0, 0.94]);
    // pillows: white sleeping pillow under the head, a mint reading wedge propped on the headboard, a throw at the foot, an owl
    pillow(white, 0.52, 0.34, 0.11, [0, top + 0.015, -0.62]); pillow(mint, 0.58, 0.4, 0.13, [0, top + 0.19, -0.8], [-1.05, 0, 0]);
    plane(new THREE.PlaneGeometry(0.62, 0.42), mtx(throwT, 1, { side: THREE.DoubleSide }), [0.04, top + 0.004, 0.52], [-PI / 2, 0, 0.14]);
    plush('owl', [-0.27, top + 0.0, -0.76], 0.4, 1.0, mt('#d8c9f0', 1), mt('#fbf1dc', 1), pink);
    // crown canopy: a half ring on the wall over the bed, two tied-back sheer drapes, fairy lights
    to(white, 0.55, 0.014, [0, 2.0, -1.0], [PI / 2, 0, 0], PI, [6, 28]); cy(white, 0.02, 0.02, 0.08, [0, 2.0, -1.0], 8, [0, 0, PI / 2]);
    for (const sx of [-1, 1]) at([sx * 0.5, 2.0, -0.72], [0, PI / 2, 0], () => { add(tulleM('#d9ccf5', 0.5), clothGeo(0.56, 1.85, 3, 0.04, 0.5, 14, 24, 0.5), [0, 0, 0]); rb(mt('#b7a6e0', 0.8), [0.12, 0.03, 0.03], [0, -0.92, 0.0], 0.01); });
    for (let i = 0; i <= 18; i++) { const a = PI * i / 18; sp(bulbGlow, 0.018, [cos(a) * 0.55, 1.97, -1.0 + sin(a) * 0.55], [1, 1.1, 1], [8, 6]); }
    fairy([-0.55, 1.98, -1.0], [0.55, 1.98, -1.0], 0.25, 9, bulbGlow, mt('#fbf7ee', 0.6));
  });
  // bedside (mint, round), lamp, books; bookshelf; window seat; wall frames; slippers; rug already; paper lantern
  at([-0.5, 0, -7.45], 0, () => { lathe(mint, [[0.0, 0.0], [0.17, 0.0], [0.15, 0.04], [0.06, 0.08], [0.06, 0.42], [0.2, 0.46], [0.2, 0.5], [0.0, 0.5]], [0, 0, 0], 22); cy(gold, 0.05, 0.06, 0.02, [0, 0.51, 0], 14); cy(gold, 0.008, 0.008, 0.2, [0, 0.62, 0.0], 6); lampShade('#c9f0de', [0, 0.82, 0], 0.07, 0.13, 0.15); for (let i = 0; i < 3; i++) rb([red, blue, mustard][i], [0.14, 0.03, 0.1], [0.07, 0.515 + i * 0.03, 0.1], 0.006, [0, 0.4 + i * 0.5, 0]); });
  at([1.29, 0, -6.95], -PI / 2, () => { rb(mt('#fbf7ee', 0.5), [1.2, 1.9, 0.3], [0, 0.95, 0], 0.02); rb(mt('#eaf6f0', 0.6), [1.12, 1.82, 0.01], [0, 0.95, 0.15], 0.005); const cols = ['#c9323a', '#2f78c4', '#2f8a5e', '#f6c84a', '#8a4fb5', '#e8703a', '#d96a9a', '#3aa6a6'];
    for (let s = 0; s < 5; s++) { rb(white, [1.14, 0.03, 0.27], [0, 0.12 + s * 0.37, 0.0], 0.005); let x = -0.52; let i = 0; while (x < 0.5) { const w = 0.04 + ((i * 7 + s * 3) % 4) * 0.012; const h = 0.22 + ((i * 5 + s) % 4) * 0.035; if (!(s === 4 && x > 0.1)) rb(mt(cols[(i + s * 2) % 8], 0.7), [w, h, 0.2], [x + w / 2, 0.14 + s * 0.37 + h / 2, 0.03], 0.004); x += w + 0.004; i++; } }
    sp(mt('#4f86c6', 0.5), 0.09, [0.34, 1.98, 0.02], [1, 1, 1], [12, 9]); cy(gold, 0.01, 0.01, 0.06, [0.34, 1.9, 0.02], 6); cy(mt('#8a5a3a', 0.7), 0.06, 0.05, 0.1, [-0.3, 1.95, 0.02], 12); for (let i = 0; i < 5; i++) sp(mt('#2f9a62', 0.8), 0.045, [-0.3 + cos(i * 1.3) * 0.04, 2.03 + (i % 2) * 0.03, 0.02 + sin(i * 1.3) * 0.04], [1, 1.4, 0.5], [6, 5]); });
  at([0.45, 0, -7.52], 0, () => { rb(mt('#fbf7ee', 0.5), [1.2, 0.4, 0.46], [0, 0.2, 0], 0.03); rb(mint, [1.16, 0.08, 0.44], [0, 0.44, 0.0], 0.04); pillow(lav, 0.4, 0.3, 0.1, [-0.38, 0.54, -0.03], [0.1, 0.4, 0]); pillow(pink, 0.36, 0.28, 0.1, [0.3, 0.53, -0.05], [0.1, -0.5, 0]); book(blue, [-0.05, 0.48, 0.05], 0.4, 1.1); book(mustard, [-0.05, 0.505, 0.05], 0.1, 1.0); });
  frame(-1.925, 1.55, -5.4, PI / 2, 0.34, 0.44, art((g) => { g.fillStyle = '#dff3ea'; g.fillRect(0, 0, 96, 96); g.fillStyle = '#7fc6a6'; g.beginPath(); g.moveTo(0, 96); g.lineTo(40, 40); g.lineTo(96, 96); g.fill(); g.fillStyle = '#fff4b8'; g.beginPath(); g.arc(70, 24, 12, 0, 7); g.fill(); }), mt('#b7a6e0', 0.6));
  frame(-1.925, 1.5, -6.2, PI / 2, 0.3, 0.3, art((g) => { g.fillStyle = '#fbe3ec'; g.fillRect(0, 0, 96, 96); heart(g, 48, 50, 26, '#f2a7c3'); }), mt('#b7a6e0', 0.6));
  frame(1.405, 1.6, -5.4, -PI / 2, 0.4, 0.3, art((g) => { g.fillStyle = '#1d2a5c'; g.fillRect(0, 0, 96, 96); for (const [x, y] of [[14, 14], [30, 34], [56, 18], [70, 44], [24, 66], [78, 12]]) star(g, x, y, 6, '#fff4b8'); g.strokeStyle = '#fff4b8'; g.beginPath(); g.moveTo(14, 14); g.lineTo(30, 34); g.lineTo(56, 18); g.stroke(); }), mt('#b7a6e0', 0.6));
  slippers(mt('#d9ccf5', 0.9), [-0.55, 0.0, -6.1], -0.15);
  lampShade('#e5def7', [-0.26, 2.0, -6.0], 0.3, 0.3, 0.42); cy(white, 0.004, 0.004, 0.3, [-0.26, 2.4, -6.0], 4);
  // a floor pouf by the bookshelf
  at([0.82, 0, -5.4], 0, () => { lathe(lav, [[0, 0], [0.2, 0], [0.23, 0.05], [0.23, 0.2], [0.18, 0.27], [0, 0.29]], [0, 0, 0], 20); sp(white, 0.03, [0, 0.29, 0], [1, 0.4, 1], [8, 6]); });

  curRoom = 'posy';
  // ================================================================== POSY (toddler): butter-yellow room, cot-bed with rounded bars, star mobile, night light
  const bedP = BEDS.posy; const starQ = cv(256, 256, (g) => { g.fillStyle = '#d6ebfa'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,0.45)' : 'rgba(190,225,250,0.5)'; g.fillRect(i * 64, j * 64, 64, 64); if ((i + j) % 2 === 0) star(g, i * 64 + 32, j * 64 + 33, 18, '#ffe27a'); else { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 10, 0, 7); g.fill(); } } });
  at([bedP.bedCentre[0], 0, bedP.bedCentre[1]], 0, () => {
    const top = bedP.bedTop; const wood = mt('#fffaf0', 0.5);
    rb(wood, [0.84, 0.1, 1.57], [0, 0.17, 0], 0.03);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) lathe(wood, [[0.02, 0], [0.03, 0.02], [0.026, 0.08], [0.034, 0.13]], [sx * 0.4, 0, sz * 0.74], 10);
    bedding({ W: 0.78, m0: -0.75, m1: 0.75, top, sheet: mt('#fff4f8', 0.9), pipe: sky, tex: starQ, cuffM: mt('#ffffff', 0.8), zc: -0.25, puff: 0.026, r: 0.045, drop: 0.16, th: 0.14 });
    // head and foot panels with an arched top, sky-blue inset, a moon and stars; corner posts with ball finials
    add(wood, new THREE.ExtrudeGeometry(headShape(0.86, 0.12, 0.5, 0.88, 'arch'), bevelOpts(0.045, 0.012, 2, 10)), [0, 0, -0.77]); add(sky, new THREE.ExtrudeGeometry(headShape(0.64, 0.28, 0.52, 0.76, 'arch'), bevelOpts(0.02, 0.012, 2, 10)), [0, 0, -0.73]);
    extrude(starGlow, moonShape(0.1), 0.012, [-0.12, 0.62, -0.713], [0, 0, 0.4]); extrude(mustard, starShape(0.05, 0.022), 0.012, [0.1, 0.56, -0.713]); extrude(mustard, starShape(0.035, 0.015), 0.012, [0.17, 0.69, -0.713]);
    add(wood, new THREE.ExtrudeGeometry(headShape(0.86, 0.12, 0.36, 0.5, 'round'), bevelOpts(0.04, 0.012, 2, 10)), [0, 0, 0.77]);
    for (const sx of [-1, 1]) { lathe(wood, [[0.0, 0.12], [0.026, 0.12], [0.026, 0.84]], [sx * 0.4, 0, -0.77], 10); sp(wood, 0.04, [sx * 0.4, 0.87, -0.77], [1, 1, 1], [10, 8]); lathe(wood, [[0.0, 0.12], [0.026, 0.12], [0.026, 0.52]], [sx * 0.4, 0, 0.77], 10); sp(wood, 0.034, [sx * 0.4, 0.54, 0.77], [1, 1, 1], [10, 8]); }
    // rails with rounded wooden bars: east side full length, west side only on the head half (the open gap is the way in)
    const bars = (sx, z0, z1) => { rb(wood, [0.04, 0.04, z1 - z0], [sx * 0.405, 0.62, (z0 + z1) / 2], 0.018); rb(wood, [0.035, 0.03, z1 - z0], [sx * 0.405, 0.15, (z0 + z1) / 2], 0.012); for (let z = z0 + 0.06; z < z1 - 0.03; z += 0.095) lathe(wood, [[0.009, 0.15], [0.016, 0.17], [0.011, 0.2], [0.011, 0.55], [0.016, 0.58], [0.011, 0.6]], [sx * 0.405, 0, z], 8); };
    bars(1, -0.75, 0.75); bars(-1, -0.75, -0.05);
    pillow(white, 0.42, 0.3, 0.1, [0, top + 0.012, -0.55]); pillow(sky, 0.36, 0.24, 0.09, [-0.12, top + 0.12, -0.66], [-1.0, 0, 0.2]);
    plush('bunny', [0.22, top + 0.0, -0.58], -0.3, 1.0, mt('#f4c9da', 1), mt('#fff4f8', 1), pink);
  });
  // mobile: a ring with felt stars, moons and clouds on ribbons; night light star; soft toys, blocks, shelf, rocking horse; cloud lamp
  at([3.0, 1.75, -6.75], 0, () => { cy(gold, 0.004, 0.004, 0.55, [0, 0.27, 0], 5); to(gold, 0.26, 0.008, [0, 0, 0], [PI / 2, 0, 0], PI * 2, [5, 22]); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const l = 0.2 + (i % 2) * 0.1; cy(black, 0.002, 0.002, l, [cos(a) * 0.26, -l / 2, sin(a) * 0.26], 4); const sh = i % 3 === 0 ? moonShape(0.06) : starShape(0.065, 0.03); extrude([starGlow, mustard, sky][i % 3], sh, 0.02, [cos(a) * 0.26, -l - 0.05, sin(a) * 0.26], [0, a + 0.5, 0]); } });
  at([2.12, 0.5, -7.74], 0, () => { rb(white, [0.1, 0.12, 0.03], [0, 0, 0], 0.012); extrude(starGlow, starShape(0.05, 0.022), 0.02, [0, 0.0, 0.025]); });
  at([2.05, 0, -7.55], 0, () => { rb(pink, [0.76, 0.9, 0.02], [0, 0.45, -0.16], 0.005); for (const sx of [-1, 1]) rb(pink, [0.03, 0.9, 0.36], [sx * 0.385, 0.45, 0], 0.012); rb(pink, [0.8, 0.03, 0.36], [0, 0.885, 0], 0.012); for (const y of [0.04, 0.32, 0.6]) rb(white, [0.74, 0.03, 0.34], [0, y, 0.0], 0.008);
    for (let i = 0; i < 3; i++) rb([red, blue, mustard][i], [0.1, 0.1, 0.1], [-0.2 + i * 0.12, 0.395, 0.0], 0.014, [0, i * 0.3, 0]); sp(white, 0.06, [-0.22, 0.675, 0.0], [1, 0.9, 0.9]); sp(white, 0.04, [-0.22, 0.75, 0.04]); rb(mint, [0.26, 0.1, 0.12], [0.16, 0.665, 0.0], 0.02); rb(mustard, [0.3, 0.12, 0.2], [0.0, 0.115, 0.02], 0.025); sp(red, 0.055, [-0.2, 0.1, 0.02], [1, 1, 1]); plush('bear', [0.2, 0.9, 0.0], 0.0, 0.8, mt('#d9b07a', 1), mt('#f2dcb0', 1), null); });
  at([3.95, 0, -5.0], 0.5, () => { plush('bunny', [0, 0, 0], 0, 1.8, mt('#fbf1f4', 1), mt('#ffe4ee', 1), pink); });
  at([3.45, 0, -5.2], 0.4, () => { const abc = (col, x, y, z, ry) => rb(col, [0.1, 0.1, 0.1], [x, y, z], 0.014, [0, ry, 0]); abc(red, 0, 0.05, 0, 0.1); abc(blue, 0.11, 0.05, 0.02, -0.2); abc(mustard, 0.05, 0.15, 0.01, 0.4); });
  for (const [x, y, z, ry] of [[1.58, 1.7, -6.5, PI / 2], [1.58, 1.95, -5.7, PI / 2], [3.9, 2.0, -7.72, 0]]) at([x, y, z], ry, () => extrude(starGlow, starShape(0.07, 0.03), 0.01, [0, 0, 0]));
  frame(1.595, 1.5, -5.2, PI / 2, 0.34, 0.44, art((g) => { g.fillStyle = '#c4e4f6'; g.fillRect(0, 0, 96, 96); cloud(g, 48, 56, 16, '#ffffff'); star(g, 70, 24, 10, '#ffd75a'); }), mt('#8cc4ee', 0.6));
  at([3.3, 2.05, -5.9], 0, () => { for (const [x, y, z, r] of [[-0.12, 0, 0, 0.14], [0.1, 0.02, 0.05, 0.16], [0.0, 0.0, -0.1, 0.13], [0.0, 0.07, 0.0, 0.14]]) sp(white, r, [x, y, z], [1, 0.8, 1], [14, 10]); sp(nightGlow, 0.1, [0, -0.08, 0.0], [1.5, 0.35, 1.5], [14, 8]); cy(black, 0.004, 0.004, 0.3, [0, 0.2, 0], 4); });
  slippers(mt('#ffd75a', 0.9), [2.9, 0.0, -6.0], 1.4);

  curRoom = 'susy';
  // ================================================================== SUSY (princess): cream and pink room with gold, four-poster bed with tulle
  const bedS = BEDS.susy; const heartQ = cv(256, 256, (g) => { g.fillStyle = '#f7c1d6'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f9cddf' : '#f3b0cb'; g.fillRect(i * 64, j * 64, 64, 64); heart(g, i * 64 + 32, j * 64 + 34, 15, (i + j) % 2 ? '#ffffff' : '#fde3ee'); g.strokeStyle = 'rgba(217,180,90,0.8)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(i * 64 + 4, j * 64 + 4, 56, 56); g.setLineDash([]); } });
  const furT = cv(128, 128, (g) => { g.fillStyle = '#fbf5ee'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${200 + (i % 40)},${190 + (i % 30)},${185},0.45)`; g.lineWidth = 2; const x = (i * 53) % 128; const y = (i * 91) % 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 3); g.stroke(); } });
  at([bedS.bedCentre[0], 0, bedS.bedCentre[1]], bedS.bedYaw, () => {
    const top = bedS.bedTop; const cr = mt('#fff8ee', 0.5); const post = [[0.0, 0.0], [0.03, 0.0], [0.04, 0.03], [0.03, 0.08], [0.05, 0.14], [0.03, 0.22], [0.05, 0.36]];
    rb(cr, [0.86, 0.14, 1.94], [0, 0.34, 0], 0.04); rb(gold, [0.862, 0.014, 1.942], [0, 0.4, 0], 0.005);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { lathe(cr, post, [sx * 0.43, 0, sz * 0.97], 12); lathe(cr, [[0.026, 0.36], [0.026, 1.9]], [sx * 0.43, 0, sz * 0.97], 12); sp(gold, 0.05, [sx * 0.43, 1.0, sz * 0.97], [1, 1.1, 1], [10, 8]); sp(gold, 0.045, [sx * 0.43, 1.93, sz * 0.97], [1, 1.2, 1], [10, 8]); cone(gold, 0.018, 0.08, [sx * 0.43, 2.0, sz * 0.97], 8); }
    for (const sx of [-1, 1]) rb(gold, [0.03, 0.03, 1.96], [sx * 0.43, 1.9, 0], 0.01); for (const sz of [-1, 1]) rb(gold, [0.9, 0.03, 0.03], [0, 1.9, sz * 0.97], 0.01);
    // pleated bed skirt, bedding with a pink heart quilt, throw, pillows
    for (const sx of [-1, 1]) at([sx * 0.442, 0.44, 0], [0, sx * PI / 2, 0], () => add(cloth('#f7b3cc'), clothGeo(1.94, 0.4, 16, 0.04, 0, 56, 3), [0, 0, 0]));
    at([0, 0.44, 0.985], 0, () => add(cloth('#f7b3cc'), clothGeo(0.9, 0.4, 5, 0.04, 0, 20, 3), [0, 0, 0]));
    bedding({ W: 0.8, m0: -0.95, m1: 0.95, top, sheet: mt('#fff6fa', 0.9), pipe: gold, tex: heartQ, cuffM: mt('#fff4f8', 0.8), zc: -0.3, puff: 0.034, roundness: 0.6, th: 0.2 });
    plane(new THREE.PlaneGeometry(0.64, 0.4), mtx(furT, 1, { side: THREE.DoubleSide }), [0.0, top + 0.004, 0.52], [-PI / 2, 0, -0.1]);
    // padded scalloped headboard with a gold edge and pearl tufting; low footboard
    add(pinkD, new THREE.ExtrudeGeometry(headShape(0.94, 0.25, 0.8, 1.32, 'scallop', 2), bevelOpts(0.03, 0.016, 2, 10)), [0, 0, -0.99]); add(gold, new THREE.ExtrudeGeometry(headShape(1.0, 0.24, 0.81, 1.35, 'scallop', 2), bevelOpts(0.012, 0.008, 2, 10)), [0, 0, -0.955]); add(pinkD, new THREE.ExtrudeGeometry(headShape(0.94, 0.25, 0.8, 1.32, 'scallop', 2), bevelOpts(0.03, 0.016, 2, 10)), [0, 0, -0.935]); add(pink, new THREE.ExtrudeGeometry(headShape(0.84, 0.3, 0.78, 1.24, 'scallop', 2), bevelOpts(0.03, 0.02, 2, 10)), [0, 0, -0.925]);
    for (const [x, y] of [[-0.25, 0.72], [0, 0.72], [0.25, 0.72], [-0.13, 0.95], [0.13, 0.95], [0, 1.15], [-0.3, 0.95], [0.3, 0.95]]) sp(white, 0.02, [x, y, -0.865], [1, 1, 0.7], [8, 6]);
    add(pink, new THREE.ExtrudeGeometry(headShape(0.86, 0.25, 0.4, 0.5, 'scallop', 2), bevelOpts(0.04, 0.014, 2, 8)), [0, 0, 0.95]);
    pillow(white, 0.52, 0.34, 0.11, [0, top + 0.015, -0.62]); pillow(pinkD, 0.56, 0.38, 0.12, [0, top + 0.19, -0.8], [-1.05, 0, 0]); extrude(pink, heartShape(0.08), 0.06, [0, top + 0.07, -0.62], [-PI / 2, 0, 0], 0.01);
    plush('bunny', [-0.28, top + 0.0, -0.74], 0.4, 1.0, mt('#fbf1f4', 1), mt('#ffe4ee', 1), pink); cone(gold, 0.04, 0.05, [-0.28, top + 0.33, -0.74], 5);
    // canopy: gold frame (above), pink valance with scalloped edge, sheer top, tulle drapes at the four posts (tied back)
    add(tulleM('#f9d5e3', 0.28), new THREE.PlaneGeometry(0.9, 1.96, 6, 12), [0, 1.93, 0], [-PI / 2, 0, 0]);
    for (const sx of [-1, 1]) { for (let i = 0; i < 9; i++) sp(cloth('#f6a9c6'), 0.065, [sx * 0.43, 1.83, -0.9 + i * 0.225], [0.5, 0.8, 1], [8, 6]); rb(cloth('#f6a9c6'), [0.012, 0.2, 1.96], [sx * 0.43, 1.84, 0], 0.004); }
    for (const sz of [-1, 1]) { for (let i = 0; i < 5; i++) sp(cloth('#f6a9c6'), 0.065, [-0.4 + i * 0.2, 1.83, sz * 0.97], [1, 0.8, 0.5], [8, 6]); rb(cloth('#f6a9c6'), [0.9, 0.2, 0.012], [0, 1.84, sz * 0.97], 0.004); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) at([sx * 0.46, 1.86, sz * 0.8], [0, PI / 2, 0], () => { add(tulleM('#f9cfe0', 0.45), clothGeo(0.44, 1.6, 3, 0.035, 0.6, 14, 24, 0.45), [0, 0, 0]); sp(pinkD, 0.03, [0, -0.72, 0.01], [1.6, 0.8, 0.8], [8, 6]); });
    fairy([-0.43, 1.87, -0.97], [0.43, 1.87, -0.97], 0.08, 6, bulbGlow, gold);
  });
  // vanity with an oval mirror and stool; wardrobe; window seat with cushions; bedside table with a pink lamp; wall shelf with three dolls; slippers; heart garland; chandelier
  at([-5.29, 0, -1.6], PI / 2, () => { rb(cr2(), [1.0, 0.06, 0.4], [0, 0.72, 0], 0.02); for (const sx of [-1, 1]) for (const sz of [-1, 1]) lathe(cr2(), [[0.016, 0], [0.026, 0.1], [0.018, 0.4], [0.02, 0.7]], [sx * 0.44, 0, sz * 0.15], 8); rb(pink, [0.92, 0.2, 0.3], [0, 0.55, 0.03], 0.03); for (const sx of [-0.2, 0.2]) sp(gold, 0.018, [sx, 0.55, 0.19], [1, 1, 1], [6, 5]);
    add(gold, new THREE.TorusGeometry(0.3, 0.025, 8, 36), [0, 1.3, -0.17], [0, 0, 0], [1, 1.35, 0.7]); add(mt('#dce9f2', 0.3, { emissive: '#8fa4b4', emissiveIntensity: 0.25 }), new THREE.CircleGeometry(0.29, 32), [0, 1.3, -0.15], [0, 0, 0], [1, 1.34, 1]);
    for (const [x, c2, r2] of [[-0.3, pinkD, 0.04], [-0.2, white, 0.03], [0.3, mint, 0.035]]) cy(c2, r2, r2, 0.1, [x, 0.8, 0.04], 10); sp(gold, 0.06, [0.05, 0.77, 0.06], [1, 0.5, 1], [10, 6]); });
  function cr2() { return mt('#fff8ee', 0.5); }
  at([-4.8, 0, -1.6], 0, () => { lathe(pink, [[0, 0], [0.16, 0.0], [0.17, 0.06], [0.14, 0.34], [0.16, 0.38], [0, 0.4]], [0, 0, 0], 20); cy(gold, 0.165, 0.165, 0.014, [0, 0.07, 0], 20); sp(white, 0.03, [0, 0.4, 0], [1, 0.4, 1], [8, 6]); });
  at([-4.9, 0, -2.78], 0, () => { rb(cr2(), [0.9, 1.9, 0.5], [0, 0.95, 0], 0.04); rb(pink, [0.9, 0.12, 0.56], [0, 1.94, 0.0], 0.04); rb(white, [0.94, 0.08, 0.54], [0, 0.04, 0], 0.01); for (const sx of [-1, 1]) { rb(mt('#f9d9e6', 0.6), [0.4, 1.66, 0.02], [sx * 0.215, 0.98, 0.26], 0.012); rb(gold, [0.3, 0.012, 0.004], [sx * 0.215, 1.2, 0.272], 0.002); heart3(sx * 0.215, 1.0, 0.272); sp(gold, 0.026, [sx * 0.05, 0.95, 0.285], [1, 1, 0.6], [8, 6]); } });
  function heart3(x, y, z) { extrude(pinkD, heartShape(0.06), 0.012, [x, y, z], [0, 0, 0]); }
  at([-5.27, 0, 0.0], PI / 2, () => { rb(cr2(), [1.4, 0.4, 0.42], [0, 0.2, 0], 0.03); rb(pink, [1.36, 0.08, 0.4], [0, 0.44, 0], 0.04); pillow(white, 0.36, 0.26, 0.1, [-0.45, 0.54, 0.0], [0.15, 0.3, 0]); pillow(pinkD, 0.34, 0.24, 0.1, [0.4, 0.54, 0.0], [0.15, -0.4, 0]); extrude(mt('#f6a9c6', 0.8), heartShape(0.07), 0.07, [0.05, 0.52, 0.0], [-PI / 2, 0, 0.3], 0.01); });
  at([-3.1, 0, 0.2], 0, () => { rb(cr2(), [0.4, 0.46, 0.36], [0, 0.26, 0], 0.03); rb(gold, [0.42, 0.02, 0.38], [0, 0.5, 0], 0.01); for (const sx of [-1, 1]) sp(gold, 0.016, [sx * 0.1, 0.3, 0.19], [1, 1, 0.7], [6, 5]); cy(gold, 0.04, 0.05, 0.02, [0, 0.52, 0], 14); cy(gold, 0.008, 0.008, 0.16, [0, 0.62, 0], 6); lampShade('#f9d0e0', [0, 0.82, 0], 0.07, 0.14, 0.17); book(mt('#f2a7c3', 0.7), [0.1, 0.52, 0.05], 0.5, 1.0); });
  at([-3.7, 1.35, -2.9], 0, () => { rb(white, [0.9, 0.035, 0.2], [0, 0, 0], 0.01); for (const sx of [-1, 1]) rb(gold, [0.04, 0.12, 0.05], [sx * 0.34, -0.07, -0.0], 0.01);
    plush('bear', [-0.3, 0.02, 0.0], 0.0, 0.7, mt('#e8c7a0', 1), mt('#f6e6cc', 1), pinkD); plush('bunny', [0.0, 0.02, 0.0], 0.0, 0.7, mt('#fbf1f4', 1), mt('#ffe4ee', 1), pink); at([0.3, 0.02, 0.0], 0, () => { rb(pinkD, [0.12, 0.14, 0.06], [0, 0.08, 0], 0.03); sp(mt('#f6d5b8', 1), 0.045, [0, 0.19, 0], [1, 1, 0.9], [10, 8]); cone(mt('#fff4a8', 1), 0.05, 0.05, [0, 0.26, 0], 5); }); });
  for (let i = 0; i <= 8; i++) { const u = i / 8; at([-5.0 + u * 2.3, 2.3 - 0.1 * sin(u * PI), -2.99], 0, () => { extrude(i % 2 ? pinkD : pink, heartShape(0.045), 0.012, [0, 0, 0]); }); }
  frame(-5.44, 1.95, -2.3, PI / 2, 0.4, 0.5, art((g) => { g.fillStyle = '#fde5ee'; g.fillRect(0, 0, 96, 96); g.fillStyle = '#f2a7c3'; g.beginPath(); g.arc(48, 56, 24, 0, 7); g.fill(); g.fillStyle = '#d9b45a'; g.beginPath(); g.moveTo(26, 40); g.lineTo(32, 18); g.lineTo(42, 32); g.lineTo(48, 14); g.lineTo(54, 32); g.lineTo(64, 18); g.lineTo(70, 40); g.closePath(); g.fill(); }), gold);
  slippers(mt('#f6a9c6', 0.9), [-3.35, 0.0, -1.0], 0.15);
  // chandelier: a gold ring with pearls and a glowing heart bulb
  at([-3.9, 2.12, -1.25], 0, () => { cy(gold, 0.004, 0.004, 0.3, [0, 0.2, 0], 4); to(gold, 0.17, 0.01, [0, 0, 0], [PI / 2, 0, 0], PI * 2, [5, 22]); for (let i = 0; i < 6; i++) { const a = i * PI / 3; cy(gold, 0.003, 0.003, 0.08, [cos(a) * 0.17, -0.04, sin(a) * 0.17], 4); sp(roomLamp(), 0.022, [cos(a) * 0.17, -0.09, sin(a) * 0.17], [1, 1.3, 1], [8, 6]); } sp(white, 0.03, [0, -0.03, 0], [1, 1, 1], [8, 6]); });

  // ------------------------------------------------------------------ flush: one mesh per material
  let tris = 0; let meshes = 0;
  for (const [mat, geos] of batch) { const g = mergeGeometries(geos, false); if (!g) { console.warn('merge failed', mat.color && mat.color.getHexString()); continue; } tris += g.attributes.position.count / 3; meshes++; const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; wing.add(m); for (const x of geos) x.dispose(); }
  batch.clear();
  // lights: warm near-white, dimmed in the morning
  const lamp = (inten, dist, pos) => { const l = new THREE.PointLight('#fff4e8', inten, dist, 1.6); l.position.set(...pos); wing.add(l); return l; };
  const lights = { corridor: lamp(0.55, 7.0, [-0.26, 2.2, -3.88]), johnny: lamp(0.85, 5.0, [-3.78, 2.0, -6.0]), nelly: lamp(0.85, 5.0, [-0.26, 2.0, -6.0]), posy: lamp(0.85, 5.0, [3.26, 2.0, -6.0]) };
  const base = Object.fromEntries(Object.entries(lights).map(([k, l]) => [k, l.intensity]));
  const marks = { entryDoor: V3(-1.93, 0, -3.0), entryLiving: V3(-1.93, 0, -2.4), corridorEntry: V3(-1.93, 0, -3.88), johnnyDoor: V3(-2.75, 0, -4.49), nellyDoor: V3(-0.25, 0, -4.49), posyDoor: V3(2.4, 0, -4.49) };
  console.info('BEDROOMS triangles', JSON.stringify(triBy), 'merged', tris, 'meshes', meshes);
  return { group: wing, lights, marks, beds: BEDS, rooms: BED_ROOMS, triangles: tris, triBy, meshes, susyPillow: V3(-3.9, 0.62, -0.68), update(ss, st) { const k = 1 - 0.8 * (ss && ss.morning ? ss.morning : 0); const bk = (st && st.bedK) || {}; const dk = (st && st.dark) || 0; for (const n of Object.keys(lights)) lights[n].intensity = base[n] * k * (n === 'corridor' ? 1 - 0.95 * dk : (bk[n] ?? 1)); } };
}
