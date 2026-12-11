// Episode 52 v3 (Nick8): the house extension. The living room grows 4.1 m to the EAST (inner east wall x 4.30 -> 8.40).
// Everything here is static scenery merged by material (few draw calls). World coordinates: x east, y up, z south; room/house groups have NO transform.
// Layout truth lives in LAY / EXT_OBSTACLES (pure data, importable without building); meshes are built from the same numbers.
// Notes: projects/ep52-jolly-old-saint-nicholas/v3/set-notes-v3.md
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, min, max, hypot, sqrt, exp } = Math;
export const EXT = 4.1; // metres the house grew to the east
export const XE = 8.4; // inner east wall face
const o = (name, type, cx, cz, a, b, y0, y1, yaw = 0, use = null) => { const r = type === 'box' ? { name, type, cx, cz, w: a, d: b, y0, y1, yaw } : { name, type, cx, cz, r: a, y0, y1 }; if (use) r.use = use; return r; };
const B = (name, cx, cz, w, d, y0, y1, yaw = 0, use = null) => o(name, 'box', cx, cz, w, d, y0, y1, yaw, use);
const C = (name, cx, cz, r, y0, y1, use = null) => o(name, 'cyl', cx, cz, r, 0, y0, y1, 0, use);

/** one table of positions: marks for choreographers AND the placement of every prop */
export const LAY = {
  sofa: { x: 7.95, z: -0.35, ry: -PI / 2, w: 2.0, d: 0.9, seatTop: 0.44, backTop: 0.92, armTop: 0.66 },     // faces west, back on the east wall
  table: { x: 6.6, z: -0.35, w: 1.0, d: 0.55, top: 0.40 },                                                  // coffee table, 1.0 along z
  armchair: { x: 6.7, z: 1.15, ry: PI, w: 0.78, d: 0.74, seatTop: 0.43, backTop: 0.9 },                     // small mustard chair, faces north
  pouf: { x: 7.25, z: -1.75, r: 0.26, top: 0.38 },
  rug: { x: 6.95, z: -0.35, w: 2.8, d: 2.4 },
  stove: { x: 6.51, z: -2.78, w: 0.6, d: 0.55, h: 0.78 }, mantel: { x: 6.51, z: -2.93, w: 1.5, d: 0.26, y: 1.4 },
  bookcase: { x: 7.93, z: -2.91, w: 0.85, d: 0.3, h: 1.8 },
  village: { x: 5.16, z: -2.78, w: 1.0, d: 0.5, top: 0.72 }, lanternShelf: { x: 5.16, z: -2.95, w: 1.0, d: 0.18, y: 1.5 },
  piano: { x: 8.15, z: 2.3, ry: -PI / 2, w: 1.4, d: 0.55 }, pianoStool: { x: 7.4, z: 2.3, r: 0.2, top: 0.46 },
  beanbag: { x: 6.65, z: 2.58, r: 0.4, top: 0.55 },
  toyBox: { x: 5.8, z: 2.85, w: 0.7, d: 0.4, h: 0.42 }, playRug: { x: 5.2, z: 1.75, r: 0.8 }, horse: { x: 5.0, z: 1.75, ry: PI / 2 },
  floorLamp: { x: 8.1, z: 1.1, r: 0.2, h: 1.55 }, smallTree: { x: 8.0, z: -2.15, r: 0.34, h: 1.55 }, presents: { x: 7.45, z: -2.33 },
  windowsEast: [[-1.4, -0.6], [-0.1, 0.7]], windowEastSill: 0.95, windowTop: 1.9, windowsSouth: [[4.55, 5.45], [6.2, 7.1]], windowSouthSill: 0.72, windowSouthTop: 1.77,
  openingZ: [-1.2, 3.07],
};

/** collision footprints of everything new (merged into OBSTACLES by Nick8Set; the old east wall is replaced by the pier) */
export const EXT_OBSTACLES = [
  B('wall.east.pier', 4.44, -2.13, 0.24, 1.9, 0, 2.6), B('wall.north.ext', 6.55, -3.14, 4.2, 0.2, 0, 2.6), B('wall.east.ext', 8.55, 0, 0.3, 6.5, 0, 2.6), B('wall.south.ext', 6.55, 3.18, 4.2, 0.22, 0, 2.6),
  B('header.east', 4.45, 0.935, 0.24, 4.27, 2.23, 2.43),
  B('sofa', 7.95, -0.33, 0.9, 2.04, 0, 0.92, 0, 'sit'), B('coffeeTable', 6.6, -0.35, 0.57, 1.0, 0, 0.52), B('armchair.small', 6.7, 1.15, 0.78, 0.74, 0, 0.9, PI, 'sit'), C('pouf', 7.25, -1.75, 0.29, 0, 0.4, 'sit'),
  B('stove.east', 6.51, -2.78, 0.6, 0.55, 0, 0.78), C('stove.pipe', 6.51, -2.93, 0.06, 0.78, 1.26), B('mantel.east', 6.51, -2.93, 1.58, 0.26, 1.28, 1.85),
  B('bookcase.tall', 7.93, -2.91, 0.9, 0.3, 0, 2.15), B('villageTable', 5.16, -2.78, 1.04, 0.5, 0, 1.05), B('lanternShelf', 5.16, -2.95, 1.0, 0.18, 1.4, 1.85),
  B('piano', 8.12, 2.3, 0.6, 1.46, 0, 1.4), C('pianoStool', 7.4, 2.3, 0.21, 0, 0.47, 'sit'), C('beanbag', 6.65, 2.58, 0.4, 0, 0.7, 'sit'),
  B('toyBox', 5.8, 2.85, 0.7, 0.4, 0, 0.6), B('rockingHorse.new', 5.03, 1.75, 0.3, 1.0, 0, 0.97, PI / 2, 'climb'),
  B('toyBlocks', 5.6, 1.08, 0.38, 0.42, 0, 0.26), C('toyTeddy', 4.67, 2.32, 0.17, 0, 0.34), B('toyTrain', 5.3, 2.35, 0.55, 0.16, 0, 0.2, 0.4),
  C('floorLamp.east', 8.1, 1.1, 0.2, 0, 1.57), C('tree.small', 8.0, -2.15, 0.34, 0, 1.62), B('presents.small', 7.45, -2.33, 0.36, 0.38, 0, 0.28),
  C('gardenLamp.e0', 9.4, -1.2, 0.06, 0, 1.25), C('gardenLamp.e1', 9.4, 1.3, 0.06, 0, 1.25), C('shrub.e0', 9.2, -2.3, 0.34, 0, 0.8), C('shrub.e1', 9.2, 2.4, 0.34, 0, 0.8),
];

export function buildHouseExt(c) {
  const { M, room, house, root, box, gmat, xm, canvas, courses, wreathAt, strip, TOP, FRONT, wallH } = c;
  const ext = new THREE.Group(); ext.name = 'houseExt'; root.add(ext);
  const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  // ------------------------------------------------------------------ batcher: every static piece is merged by material
  const mats = new Map(); const mt = (hex, rough = 0.85, extra = {}) => { const k = hex + '|' + rough + '|' + JSON.stringify(extra); let m = mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, roughness: rough, ...extra }); mats.set(k, m); } return m; };
  const batch = new Map(); let F = new THREE.Matrix4(); const stack = []; const MEAS = {}; let cur = null;
  const eul = new THREE.Euler(); const qq = new THREE.Quaternion();
  const mk = (p, r, s) => { const e = Array.isArray(r) ? r : [0, r || 0, 0]; return new THREE.Matrix4().compose(V3(...p), qq.clone().setFromEuler(eul.set(e[0], e[1], e[2], 'XYZ')), V3(...s)); };
  const at = (p, r, fn) => { stack.push(F); F = F.clone().multiply(mk(p, r, [1, 1, 1])); fn(); F = stack.pop(); };
  const add = (mat, geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.clearGroups(); g.deleteAttribute('uv1'); g.applyMatrix4(F.clone().multiply(mk(p, r, s)));
    let a = batch.get(mat); if (!a) { a = []; batch.set(mat, a); } a.push(g);
    if (cur) { g.computeBoundingBox(); cur.box.union(g.boundingBox); }
  };
  const prop = (name, fn) => { cur = { name, box: new THREE.Box3() }; fn(); MEAS[name] = { min: cur.box.min.toArray().map((v) => +v.toFixed(3)), max: cur.box.max.toArray().map((v) => +v.toFixed(3)) }; cur = null; };
  const rbG = new Map();
  const rb = (mat, [w, h, d], p, rad = 0.03, r = [0, 0, 0]) => { const rr = min(rad, w / 2.05, h / 2.05, d / 2.05); const k = [w, h, d, rr].map((v) => v.toFixed(3)).join(','); let g = rbG.get(k); if (!g) { g = rr < 0.012 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, rr); rbG.set(k, g); } add(mat, g, p, r); };
  const cy = (mat, r1, r2, h, p, sides = 14, r = [0, 0, 0], open = false) => add(mat, new THREE.CylinderGeometry(r1, r2, h, sides, 1, open), p, r);
  const spG = new Map();
  const sp = (mat, rad, p, s = [1, 1, 1], seg = [14, 9], r = [0, 0, 0]) => { const k = rad.toFixed(4) + seg; let g = spG.get(k); if (!g) { g = new THREE.SphereGeometry(rad, seg[0], seg[1]); spG.set(k, g); } add(mat, g, p, r, s); };
  const to = (mat, R, t, p, r = [0, 0, 0], arc = PI * 2, seg = [8, 24]) => add(mat, new THREE.TorusGeometry(R, t, seg[0], seg[1], arc), p, r);
  const cone = (mat, rad, h, p, sides = 12, r = [0, 0, 0]) => add(mat, new THREE.ConeGeometry(rad, h, sides), p, r);
  /** a rod between two points */
  const rod = (mat, rad, a, b, sides = 8) => { const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()); const e = new THREE.Euler().setFromQuaternion(q); add(mat, new THREE.CylinderGeometry(rad, rad, len, sides), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z]); };
  const starShape = (ro, ri) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5; const k = i % 2 ? ri : ro; s[i ? 'lineTo' : 'moveTo'](cos(a) * k, sin(a) * k); } s.closePath(); return s; };
  const extrude = (mat, shape, depth, p, r = [0, 0, 0], s = [1, 1, 1]) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); add(mat, g, p, r, s); };

  // ------------------------------------------------------------------ materials
  const wood = mt('#d7b58a', 0.6); const darkWood = mt('#6e4a32', 0.55); const oak = mt('#c9a066', 0.6); const creamM = mt('#f3ecdc', 0.7); const white = mt('#f6f1e8', 0.55); const black = mt('#25272b', 0.5); const brass = mt('#c9a764', 0.4, { metalness: 0.45 });
  const red = mt('#d6454d', 0.6); const redDeep = mt('#b83a44', 0.9); const green = mt('#2f9a62', 0.7); const blue = mt('#4f86c6', 0.7); const mint = mt('#8fd0b8', 0.85); const mustard = mt('#e8b64a', 0.85); const pink = mt('#f2a7c3', 0.85); const skyBlue = mt('#8ab4de', 0.6);
  const piping = mt('#f1e8d2', 0.8); const needle = mt('#237a4e', 0.95); const needle2 = mt('#2c8c58', 0.95); const snowM = mt('#eef1f8', 0.9, { emissive: '#0d1220' }); const paper = mt('#faf6ea', 0.9);
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe0ff', roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false });
  const bulbM = gmat('#fff0d8', 2.2); const lampWarm = gmat('#fff2dc', 1.3); const candleFlame = gmat('#ffe2a0', 2.6);
  const knitTex = canvas(128, 128, (g) => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#d6454d'; g.lineWidth = 4; for (let y = 0; y < 128; y += 16) { g.beginPath(); g.moveTo(0, y + 2); g.lineTo(128, y + 2); g.stroke(); } g.strokeStyle = 'rgba(120,100,80,0.45)'; g.lineWidth = 2; for (let y = 6; y < 128; y += 8) for (let x = 0; x < 128; x += 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 6); g.lineTo(x + 8, y); g.stroke(); } }, [1, 1]);
  const knit = new THREE.MeshStandardMaterial({ map: knitTex, roughness: 1 });
  const rugTex = canvas(256, 256, (g) => { g.fillStyle = '#f1e8d6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c2434c'; g.fillRect(8, 8, 240, 240); g.fillStyle = '#f1e8d6'; g.fillRect(20, 20, 216, 216); g.fillStyle = '#3f6fa8'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = 40 + i * 34; const y = 40 + j * 34; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.closePath(); if ((i + j) % 2 === 0) g.fill(); else { g.strokeStyle = '#3f6fa8'; g.lineWidth = 3; g.stroke(); } } g.strokeStyle = '#f1e8d6'; g.lineWidth = 3; for (let x = 0; x < 256; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 7); g.moveTo(x, 249); g.lineTo(x, 256); g.stroke(); } }, [1, 1]);
  const rugM = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1 });
  const playTex = canvas(256, 256, (g) => { g.fillStyle = '#9fd6c4'; g.beginPath(); g.arc(128, 128, 126, 0, PI * 2); g.fill(); g.strokeStyle = '#6fb39e'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 118, 0, PI * 2); g.stroke(); g.strokeStyle = '#f6f1e8'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 190); g.bezierCurveTo(90, 120, 40, 70, 128, 70); g.bezierCurveTo(200, 70, 150, 160, 216, 150); g.stroke(); g.strokeStyle = '#5a6068'; g.lineWidth = 12; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(40, 190); g.bezierCurveTo(90, 120, 40, 70, 128, 70); g.bezierCurveTo(200, 70, 150, 160, 216, 150); g.stroke(); g.setLineDash([]); for (const [x, y, col] of [[70, 60, '#e8b64a'], [190, 200, '#d6454d'], [200, 60, '#4f86c6'], [60, 205, '#f2a7c3']]) { g.fillStyle = col; g.fillRect(x - 14, y - 10, 28, 20); g.beginPath(); g.moveTo(x - 17, y - 10); g.lineTo(x, y - 24); g.lineTo(x + 17, y - 10); g.fill(); } }, [1, 1]);
  const playM = new THREE.MeshStandardMaterial({ map: playTex, roughness: 1 });

  // ================================================================== SHELL: walls, floor, ceiling, windows (shell pieces use the Set's own box so the textures tile like the old house)
  const wallRun = (parent, mat, axis, cc, t, a0, a1, y1, holes, cast = true) => {
    let cu = a0; const piece = (p0, p1, ya, yb) => { if (p1 - p0 < 1e-3 || yb - ya < 1e-3) return; const mid = (p0 + p1) / 2; const len = p1 - p0; if (axis === 'x') box(parent, mat, [t, yb - ya, len], [cc, (ya + yb) / 2, mid], cast); else box(parent, mat, [len, yb - ya, t], [mid, (ya + yb) / 2, cc], cast); };
    for (const [h0, h1, s, tp] of holes) { piece(cu, h0, 0, y1); piece(h0, h1, 0, s); piece(h0, h1, tp, y1); cu = h1; }
    piece(cu, a1, 0, y1);
  };
  const HS = LAY.windowsSouth.map(([a, b]) => [a, b, LAY.windowSouthSill, LAY.windowSouthTop]);
  const HE = LAY.windowsEast.map(([a, b]) => [a, b, LAY.windowEastSill, LAY.windowTop]);
  wallRun(house, M.tar, 'z', FRONT + 0.03, 0.12, 4.5, 8.67, wallH, HS); wallRun(house, M.limewash, 'z', FRONT - 0.08, 0.1, 4.5, XE, wallH, HS, false);
  box(house, M.tar, [4.17, 3.1, 0.1], [6.585, 1.55, -3.28]); box(house, M.limewash, [3.99, 2.4, 0.08], [6.445, 1.2, -3.06], false);
  wallRun(house, M.tar, 'x', 8.6, 0.14, -3.2, 3.2, 2.55, HE); wallRun(house, M.limewash, 'x', XE + 0.04, 0.08, -3.0, 3.0, 2.4, HE, false);
  for (const z of [-3.15, 3.2]) for (let y = 0.18; y < 2.6; y += 0.22) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 8), M.tar); l.rotation.z = PI / 2; l.position.set(8.6, y, z); l.castShadow = true; house.add(l); }
  box(room, M.floor, [4.2, 0.06, 6.2], [6.4, -0.025, 0], false);
  box(room, M.pale, [4.2, 0.06, 6.1], [6.35, 2.43, 0], false);
  for (const z of [-1.9, -0.2, 1.5]) box(room, M.beam, [4.3, 0.15, 0.16], [6.4, 2.33, z], false);
  for (const x of [5.2, 6.9, 8.3]) box(room, M.beam, [0.14, 0.13, 6.0], [x, 2.34, 0], false);
  // the opening where the old east wall stood: a header, trim on the pier end, and the pier dressed on its east face
  const trimW = mt('#f4f6f8', 0.6);
  box(room, M.beam, [0.24, 0.2, 4.27], [4.45, 2.33, 0.935], false);
  box(room, trimW, [0.26, 2.2, 0.08], [4.45, 1.1, -1.2], false);
  box(room, M.limewash, [0.04, 2.4, 1.8], [4.6, 1.2, -2.1], false);
  const sageE = new THREE.MeshStandardMaterial({ color: '#ffffff', map: courses('#9fd6c4', 'rgba(10,60,50,0.35)', 9, 73, true), roughness: 0.75 });
  const railE = mt('#f4f1ea', 0.6);
  box(room, sageE, [0.03, 0.86, 1.8], [4.62, 0.43, -2.1], false); box(room, railE, [0.06, 0.06, 1.8], [4.64, 0.89, -2.1], false);
  // sage panelling and rail: north wall, east wall, south wall between the windows
  box(room, sageE, [3.9, 0.86, 0.03], [6.45, 0.43, -3.0], false); box(room, railE, [3.9, 0.06, 0.06], [6.45, 0.89, -2.99], false);
  box(room, sageE, [0.03, 0.86, 6.0], [XE - 0.02, 0.43, 0], false); box(room, railE, [0.06, 0.06, 6.0], [XE - 0.03, 0.89, 0], false);
  for (const [x0, x1] of [[4.5, 4.55], [5.45, 6.2], [7.1, XE]]) { box(room, sageE, [x1 - x0, 0.86, 0.02], [(x0 + x1) / 2, 0.43, 3.062], false); box(room, M.red, [x1 - x0, 0.05, 0.035], [(x0 + x1) / 2, 0.885, 3.05], false); }
  strip(3.9, [6.45, 2.07, -3.015], 0); strip(6.0, [XE - 0.005, 2.07, 0], -PI / 2);
  // windows: inner trim, glass, sill boards, outer trim, shutters, snow sills (the east pair and the south pair)
  const win = (axis, cc, mid, w, sill, top, shutters) => {
    const wh = top - sill; const wy = sill + wh / 2;
    const S = (al, h, ou) => (axis === 'z' ? [al, h, ou] : [ou, h, al]);                       // size: along the wall, height, out of the wall
    const pos = (al, y, ou) => (axis === 'z' ? [mid + al, y, cc + ou] : [cc + ou, y, mid + al]); // out = + is the outside
    for (const [sa, sy, pa, py] of [[w + 0.16, 0.09, 0, top + 0.045], [w + 0.16, 0.09, 0, sill - 0.045], [0.08, wh + 0.15, -(w / 2 + 0.04), wy], [0.08, wh + 0.15, w / 2 + 0.04, wy], [0.035, wh, 0, wy]]) box(house, M.trim, S(sa, sy, 0.1), pos(pa, py, 0.08), true);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, wh), glass); gl.position.set(...pos(0, wy, 0.02)); gl.rotation.y = axis === 'z' ? 0 : PI / 2; house.add(gl);
    box(room, M.pale, S(w + 0.04, 0.05, 0.3), pos(0, sill - 0.02, -0.22), false);
    box(house, M.snow, S(w + 0.2, 0.05, 0.14), pos(0, sill - 0.01, 0.14), false);
    if (shutters) for (const sx of [-1, 1]) box(house, shutters, S(0.22, wh, 0.05), pos(sx * (w / 2 + 0.19), wy, 0.12), true);
  };
  const shutterM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: courses('#2f9a62', 'rgba(0,30,15,0.5)', 5, 74), roughness: 0.85 });
  for (const [a, b] of LAY.windowsSouth) win('z', FRONT, (a + b) / 2, b - a, LAY.windowSouthSill, LAY.windowSouthTop, shutterM);
  for (const [a, b] of LAY.windowsEast) win('x', 8.6, (a + b) / 2, b - a, LAY.windowEastSill, LAY.windowTop, shutterM);
  // exterior: a lit lantern and a shrub in the snow under the east windows, window boxes under the south windows (night view)
  // ---- curtains with tie-backs on every new window (inner side)
  const curtainGeo = (w, h, tie, outerSign) => {
    const g = new THREE.PlaneGeometry(w, h, 18, 14); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i); const y01 = p.getY(i) / h + 0.5; const k = 1 - 0.58 * exp(-(((y01 - tie) / 0.1) ** 2)); const xo = outerSign * w / 2;
      p.setX(i, xo + (x - xo) * k); p.setZ(i, 0.028 * sin(x * 44 + 1.0) * (0.35 + 0.65 * (1 - k * 0.0)) + 0.05 * (1 - k));
    }
    g.computeVertexNormals(); return g;
  };
  const curtainRed = new THREE.MeshStandardMaterial({ color: '#d4474f', roughness: 0.95, side: THREE.DoubleSide }); const curtainCream = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.95, side: THREE.DoubleSide });
  const curtains = (frameP, frameRy, w, rodY, bottom, mat) => at(frameP, frameRy, () => {
    const h = rodY - bottom - 0.04; const pw = 0.34;
    cy(darkWood, 0.012, 0.012, w + 0.9, [0, rodY, 0.09], 8, [0, 0, PI / 2]); for (const sx of [-1, 1]) sp(brass, 0.025, [sx * (w / 2 + 0.46), rodY, 0.09], [1, 1, 1], [8, 6]);
    for (const sx of [-1, 1]) {
      add(mat, curtainGeo(pw, h, 0.45, sx), [sx * (w / 2 + 0.06), bottom + h / 2, 0.075]);
      to(piping, 0.045, 0.01, [sx * (w / 2 + 0.06), bottom + h * 0.45, 0.095], [0, 0, 0], PI * 2, [5, 14]); sp(red, 0.03, [sx * (w / 2 + 0.06), bottom + h * 0.45 - 0.09, 0.1], [0.8, 1.6, 0.8], [8, 6]);
    }
  });
  for (const [a, b] of LAY.windowsEast) curtains([XE, 0, (a + b) / 2], -PI / 2, b - a, 2.0, 1.0, curtainRed);
  for (const [a, b] of LAY.windowsSouth) curtains([(a + b) / 2, 0, 3.07], PI, b - a, 1.98, 0.62, curtainCream);

  // ================================================================== PROPS
  // ---- big living rug (flat), then the sofa group
  { const r = LAY.rug; const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), rugM); m.rotation.x = -PI / 2; m.position.set(r.x, 0.011, r.z); m.receiveShadow = true; ext.add(m); }
  { const r = LAY.playRug; const m = new THREE.Mesh(new THREE.CircleGeometry(r.r, 48), playM); m.rotation.x = -PI / 2; m.position.set(r.x, 0.016, r.z); m.receiveShadow = true; ext.add(m); }
  const sofaM = mt('#c24a52', 1, { emissive: '#1a0709' });
  prop('sofa', () => at([LAY.sofa.x, 0, LAY.sofa.z], LAY.sofa.ry, () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cy(darkWood, 0.03, 0.022, 0.09, [sx * 0.88, 0.045, sz * 0.38], 10);
    rb(sofaM, [2.0, 0.26, 0.88], [0, 0.21, 0], 0.05);                                          // base 0.08..0.34
    for (const sx of [-1, 1]) rb(sofaM, [0.79, 0.1, 0.62], [sx * 0.4, 0.39, 0.085], 0.04);       // seat cushions, top 0.44
    rb(sofaM, [1.6, 0.48, 0.2], [0, 0.68, -0.34], 0.07);                                         // back 0.44..0.92
    for (const sx of [-1, 1]) { rb(sofaM, [0.76, 0.34, 0.15], [sx * 0.4, 0.63, -0.2], 0.06, [-0.2, 0, 0]); rb(sofaM, [0.2, 0.32, 0.86], [sx * 0.9, 0.5, 0], 0.09); } // back cushions, rolled arms top 0.66
    rb(piping, [2.0, 0.014, 0.014], [0, 0.335, 0.44], 0.005);
    for (let i = 0; i < 8; i++) sp(piping, 0.014, [-0.7 + (i % 4) * 0.46 + (i > 3 ? 0.0 : 0), 0.62 + (i > 3 ? 0.12 : -0.0), -0.215], [1, 1, 0.6], [8, 6]);
    rb(mint, [0.36, 0.36, 0.12], [-0.66, 0.64, -0.08], 0.05, [-0.25, 0.3, 0.2]); rb(mustard, [0.36, 0.34, 0.12], [-0.18, 0.62, -0.1], 0.05, [-0.22, -0.2, -0.1]);
    rb(blue, [0.36, 0.34, 0.12], [0.5, 0.62, -0.1], 0.05, [-0.2, 0.3, 0.1]); cy(pink, 0.17, 0.17, 0.1, [0.74, 0.6, -0.02], 18, [1.1, 0, 0.2]);
    rb(knit, [0.64, 0.05, 0.5], [0.4, 0.47, 0.14], 0.02, [0, 0.25, 0]); rb(knit, [0.24, 0.05, 0.6], [0.9, 0.685, 0.06], 0.02); rb(knit, [0.04, 0.4, 0.58], [1.015, 0.47, 0.06], 0.015);   // knitted blanket over the right cushion and arm
  }));
  prop('coffeeTable', () => at([LAY.table.x, 0, LAY.table.z], PI / 2, () => {
    rb(oak, [1.0, 0.05, 0.55], [0, 0.375, 0], 0.025); rb(wood, [0.88, 0.025, 0.43], [0, 0.12, 0], 0.01);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cy(darkWood, 0.032, 0.02, 0.35, [sx * 0.44, 0.175, sz * 0.22], 10);
    const t = 0.40; cy(white, 0.12, 0.1, 0.016, [-0.18, t + 0.008, 0.02], 22); to(red, 0.118, 0.007, [-0.18, t + 0.016, 0.02], [PI / 2, 0, 0], PI * 2, [5, 22]);
    for (let i = 0; i < 6; i++) { const a = i * PI / 3; const rr = i ? 0.06 : 0.0; cy(mt('#c98f52', 0.7), 0.034, 0.034, 0.014, [-0.18 + cos(a) * rr, t + 0.023, 0.02 + sin(a) * rr], 14); sp(white, 0.008, [-0.18 + cos(a) * rr, t + 0.032, 0.02 + sin(a) * rr], [1, 0.5, 1], [6, 4]); }
    for (const [x, z, m] of [[0.22, -0.1, red], [0.3, 0.12, mint]]) { cy(m, 0.04, 0.036, 0.09, [x, t + 0.045, z], 16); cy(mt('#5a3a2a', 0.5), 0.034, 0.034, 0.004, [x, t + 0.088, z], 14); for (const k of [-1, 1]) sp(white, 0.012, [x + k * 0.012, t + 0.095, z + k * 0.004], [1, 0.8, 1], [6, 4]); to(m, 0.025, 0.007, [x + 0.05, t + 0.05, z], [0, 0, 0], PI, [5, 10]); }
    cy(white, 0.026, 0.026, 0.08, [0.1, t + 0.04, 0.2], 12); sp(candleFlame, 0.011, [0.1, t + 0.092, 0.2], [0.7, 1.6, 0.7], [6, 5]);
    for (let i = 0; i < 5; i++) sp(i % 2 ? needle : needle2, 0.032, [0.1 + cos(i * 1.3) * 0.06, t + 0.02, 0.2 + sin(i * 1.3) * 0.06], [1.2, 0.7, 1], [8, 5]);
    sp(red, 0.014, [0.14, t + 0.04, 0.24], [1, 1, 1], [6, 5]);
  }));
  const armM = mt('#dca83e', 1, { emissive: '#1d1406' });
  prop('armchair.small', () => at([LAY.armchair.x, 0, LAY.armchair.z], LAY.armchair.ry, () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cy(darkWood, 0.028, 0.02, 0.08, [sx * 0.31, 0.04, sz * 0.29], 10);
    rb(armM, [0.76, 0.22, 0.72], [0, 0.19, 0], 0.05); rb(armM, [0.5, 0.1, 0.5], [0, 0.38, 0.08], 0.04);   // seat top 0.43
    rb(armM, [0.76, 0.54, 0.16], [0, 0.63, -0.28], 0.07);                                               // back top 0.90
    for (const sx of [-1, 1]) rb(armM, [0.13, 0.26, 0.7], [sx * 0.315, 0.44, 0], 0.06);                  // arms top 0.57
    rb(piping, [0.76, 0.012, 0.012], [0, 0.31, 0.36], 0.004); rb(knit, [0.3, 0.3, 0.1], [0.13, 0.58, -0.12], 0.04, [-0.25, 0.2, 0.15]);
  }));
  prop('pouf', () => at([LAY.pouf.x, 0, LAY.pouf.z], 0.4, () => {
    cy(mint, 0.26, 0.255, 0.36, [0, 0.18, 0], 28); cy(mint, 0.23, 0.26, 0.03, [0, 0.375, 0], 28);
    to(knit, 0.258, 0.03, [0, 0.2, 0], [PI / 2, 0, 0], PI * 2, [6, 28]); sp(piping, 0.025, [0, 0.39, 0], [1, 0.5, 1], [8, 6]);
  }));
  // ---- floor lamp and the second small tree with presents
  prop('floorLamp.east', () => at([LAY.floorLamp.x, 0, LAY.floorLamp.z], 0, () => {
    cy(darkWood, 0.15, 0.16, 0.03, [0, 0.015, 0], 20); cy(brass, 0.014, 0.014, 1.3, [0, 0.68, 0], 8); sp(brass, 0.03, [0, 0.05, 0], [1, 0.6, 1], [8, 6]);
    add(lampWarm, new THREE.CylinderGeometry(0.13, 0.2, 0.24, 24, 1, true), [0, 1.42, 0]); add(mt('#fff2dc', 0.9, { side: THREE.DoubleSide }), new THREE.CylinderGeometry(0.125, 0.195, 0.235, 24, 1, true), [0, 1.42, 0], [0, 0, 0], [0.99, 1, 0.99]);
    cy(brass, 0.04, 0.02, 0.03, [0, 1.555, 0], 10);
  }));
  prop('tree.small', () => at([LAY.smallTree.x, 0, LAY.smallTree.z], 0, () => {
    cy(red, 0.16, 0.13, 0.2, [0, 0.1, 0], 20); to(white, 0.155, 0.012, [0, 0.2, 0], [PI / 2, 0, 0], PI * 2, [5, 22]); cy(darkWood, 0.04, 0.05, 0.25, [0, 0.3, 0], 8);
    const tiers = [[0.2, 0.34, 0.42], [0.5, 0.28, 0.38], [0.78, 0.22, 0.34], [1.03, 0.16, 0.3], [1.24, 0.09, 0.24]];
    tiers.forEach(([y, rr, h], i) => cone(i % 2 ? needle2 : needle, rr, h, [0, y + h / 2, 0], 18));
    const q = rnd(88); const cols = [red, mustard, blue, pink, white];
    tiers.slice(0, 4).forEach(([y, rr, h], i) => { for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + i * 0.7; const f = 0.22 + q() * 0.2; const R = rr * (1 - f) + 0.012; sp(cols[(k + i) % 5], 0.028 - i * 0.003, [cos(a) * R, y + h * f, sin(a) * R], [1, 1, 1], [8, 6]); }
      for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + i * 0.4; const f = 0.45 + q() * 0.25; const R = rr * (1 - f) + 0.01; sp(xm[(k + i) % 5], 0.013, [cos(a) * R, y + h * f, sin(a) * R], [1, 1, 1], [6, 4]); } });
    extrude(gmat('#ffd84a', 1.2), starShape(0.1, 0.04), 0.02, [0, 1.52, 0]);
  }));
  prop('presents.small', () => at([LAY.presents.x, 0, LAY.presents.z], 0.3, () => {
    for (const [x, z, w, h, d, m, ribM, a] of [[-0.04, 0.0, 0.22, 0.2, 0.2, blue, white, 0.2], [0.05, 0.1, 0.16, 0.14, 0.16, red, mustard, -0.5], [0.07, -0.1, 0.12, 0.24, 0.12, green, pink, 0.9]]) at([x, 0, z], a, () => { rb(m, [w, h, d], [0, h / 2, 0], 0.01); rb(ribM, [w + 0.006, h + 0.006, 0.03], [0, h / 2, 0], 0.004); rb(ribM, [0.03, h + 0.008, d + 0.006], [0, h / 2, 0], 0.004); sp(ribM, 0.03, [0, h + 0.015, 0], [1.4, 0.6, 0.8], [8, 5]); });
  }));
  // ---- the reading nook: beanbag, book, pillow, hanging paper star
  const beanM = mt('#ee8a76', 1, { emissive: '#1d0d0a' });
  prop('beanbag', () => at([LAY.beanbag.x, 0, LAY.beanbag.z], PI + 0.3, () => {
    sp(beanM, 0.4, [0, 0.25, 0], [1, 0.62, 1], [20, 12]); sp(beanM, 0.29, [0, 0.4, -0.2], [1.05, 0.95, 0.8], [18, 12]);   // seat blob with a slouching back toward the south wall (group local -z = south)
    to(piping, 0.31, 0.012, [0, 0.33, 0.0], [PI / 2, 0, 0], PI * 2, [5, 24]);
    rb(knit, [0.3, 0.26, 0.1], [0.12, 0.58, -0.3], 0.04, [-0.5, 0.2, 0.1]);
    rb(red, [0.2, 0.03, 0.26], [-0.1, 0.5, 0.1], 0.008, [0.12, 0.3, 0.0]); rb(paper, [0.18, 0.02, 0.24], [-0.1, 0.52, 0.1], 0.004, [0.12, 0.3, 0.0]);
  }));
  prop('nookStar', () => { extrude(gmat('#fff4e0', 1.3), starShape(0.17, 0.07), 0.04, [LAY.beanbag.x, 1.95, LAY.beanbag.z - 0.1]); extrude(mt('#d6454d', 0.6), starShape(0.185, 0.08), 0.015, [LAY.beanbag.x, 1.95, LAY.beanbag.z - 0.1 + 0.03]); cy(darkWood, 0.004, 0.004, 0.5, [LAY.beanbag.x, 2.2, LAY.beanbag.z - 0.1], 5); });
  // ---- toy corner: rocking horse (dapple grey), toy box with the lid ajar, alphabet blocks, a wooden train, teddy, ball, drum
  const horseM = mt('#e5e3de', 0.5); const dapple = mt('#9fa4ad', 0.7); const mane = mt('#7a5a44', 1);
  prop('rockingHorse.new', () => at([LAY.horse.x, 0, LAY.horse.z], LAY.horse.ry, () => {
    const R = 0.7; const t = 0.022; const arc = 1.4;
    for (const sx of [-1, 1]) { const g = new THREE.TorusGeometry(R, t, 8, 26, arc); g.rotateZ(-PI / 2 - arc / 2); g.rotateY(PI / 2); add(oak, g, [sx * 0.11, R + t, 0]); }
    for (const z of [-0.2, 0.2]) rb(oak, [0.24, 0.025, 0.025], [0, 0.04 + (z > 0 ? 0 : 0.005), z], 0.01);
    for (const sx of [-1, 1]) { rod(oak, 0.02, [sx * 0.11, 0.045, 0.2], [sx * 0.08, 0.38, 0.2]); rod(oak, 0.02, [sx * 0.11, 0.045, -0.2], [sx * 0.08, 0.38, -0.2]); }
    sp(horseM, 0.14, [0, 0.5, -0.02], [0.95, 1, 1.85], [16, 12]); sp(dapple, 0.045, [0.08, 0.53, -0.08], [1, 1, 1], [8, 6]); sp(dapple, 0.04, [-0.07, 0.47, 0.05], [1, 1, 1], [8, 6]); sp(dapple, 0.035, [0.02, 0.56, 0.12], [1, 1, 1], [8, 6]);
    rod(horseM, 0.065, [0, 0.58, 0.18], [0, 0.8, 0.32], 10); sp(horseM, 0.085, [0, 0.82, 0.35], [0.85, 1, 1.5], [14, 10]); sp(horseM, 0.048, [0, 0.78, 0.47], [0.9, 0.9, 1.1], [10, 8]);
    sp(black, 0.012, [0.07, 0.85, 0.42], [1, 1, 1], [6, 5]); sp(black, 0.012, [-0.07, 0.85, 0.42], [1, 1, 1], [6, 5]); sp(pink, 0.012, [0.0, 0.76, 0.52], [1.6, 1, 1], [6, 5]);
    for (const sx of [-1, 1]) cone(horseM, 0.025, 0.07, [sx * 0.05, 0.93, 0.32], 6, [0.2, 0, -sx * 0.2]);
    for (let i = 0; i < 6; i++) sp(mane, 0.035, [0, 0.86 - i * 0.045, 0.27 - i * 0.03], [0.7, 1, 1], [8, 6]);
    for (let i = 0; i < 4; i++) sp(mane, 0.03, [0, 0.6 - i * 0.07, -0.27 - i * 0.02], [0.7, 1.4, 0.8], [8, 6]);
    rb(red, [0.2, 0.035, 0.22], [0, 0.635, 0.0], 0.015); rb(mustard, [0.22, 0.012, 0.03], [0, 0.65, 0.1], 0.004);
    for (const sx of [-1, 1]) { rod(brass, 0.008, [sx * 0.1, 0.72, 0.3], [sx * 0.11, 0.8, 0.3]); sp(red, 0.02, [sx * 0.11, 0.81, 0.3], [1, 1, 1], [8, 6]); }
  }));
  prop('toyBox', () => at([LAY.toyBox.x, 0, LAY.toyBox.z], PI, () => {      // local +z = front, back to the south wall
    rb(skyBlue, [0.7, 0.34, 0.4], [0, 0.17, 0], 0.03); rb(white, [0.72, 0.03, 0.42], [0, 0.015, 0], 0.01); rb(white, [0.72, 0.025, 0.42], [0, 0.33, 0], 0.01);
    extrude(mustard, starShape(0.09, 0.04), 0.01, [0, 0.18, 0.205]);
    at([0, 0.345, -0.2], [-0.5, 0, 0], () => { rb(skyBlue, [0.72, 0.04, 0.42], [0, 0.02, 0.21], 0.015); rb(white, [0.7, 0.012, 0.03], [0, 0.046, 0.4], 0.004); });
    sp(mt('#b8844f', 1), 0.07, [0.1, 0.4, 0.05], [1, 1.1, 0.9], [10, 8]); sp(mt('#b8844f', 1), 0.045, [0.1, 0.5, 0.05], [1, 1, 1], [10, 8]); for (const sx of [-1, 1]) sp(mt('#b8844f', 1), 0.02, [0.1 + sx * 0.035, 0.54, 0.05], [1, 1, 1], [6, 5]);
    sp(red, 0.06, [-0.18, 0.4, 0.0], [1, 1, 1], [12, 8]); to(white, 0.06, 0.008, [-0.18, 0.4, 0.0], [PI / 2, 0, 0], PI * 2, [4, 12]);
  }));
  prop('toyBlocks', () => at([5.6, 0, 1.08], 0.4, () => {
    const cols = [red, blue, mustard, green, pink, mint];
    for (const [x, y, z, a, i] of [[-0.06, 0, -0.06, 0.1, 0], [0.05, 0, -0.07, -0.2, 1], [-0.01, 0.08, -0.06, 0.3, 2], [0.1, 0, 0.07, 0.5, 3], [-0.09, 0, 0.08, 0.0, 4], [0.0, 0.16, -0.06, -0.1, 5]]) rb(cols[i], [0.075, 0.075, 0.075], [x, y + 0.0375, z], 0.008, [0, a, 0]);
    cy(mustard, 0.04, 0.04, 0.09, [0.09, 0.045, -0.1], 14); const tri = new THREE.Shape(); tri.moveTo(-0.05, 0); tri.lineTo(0.05, 0); tri.lineTo(0, 0.06); tri.closePath(); extrude(red, tri, 0.075, [-0.01, 0.2, -0.06], [0, 0, 0]);
    rb(mint, [0.28, 0.025, 0.1], [0.03, 0.0125, 0.16], 0.005); // a plank (a bridge)
  }));
  prop('toyTrain', () => at([5.3, 0, 2.35], 0.4, () => {
    // engine at +x, two wagons behind
    const eng = (x) => { rb(red, [0.12, 0.09, 0.1], [x - 0.02, 0.09, 0], 0.012); cy(blue, 0.045, 0.045, 0.12, [x + 0.03, 0.095, 0], 12, [0, 0, PI / 2]); cy(mustard, 0.018, 0.024, 0.05, [x + 0.07, 0.17, 0], 8); rb(red, [0.1, 0.06, 0.11], [x - 0.04, 0.17, 0], 0.01); for (const sx of [-0.045, 0.04]) for (const sz of [-1, 1]) cy(black, 0.03, 0.03, 0.02, [x + sx, 0.03, sz * 0.055], 10, [PI / 2, 0, 0]); };
    eng(0.2); for (const [x, m] of [[0.0, green], [-0.17, mustard]]) { rb(m, [0.14, 0.07, 0.1], [x, 0.075, 0], 0.01); for (const sx of [-0.04, 0.04]) for (const sz of [-1, 1]) cy(black, 0.028, 0.028, 0.02, [x + sx, 0.028, sz * 0.055], 10, [PI / 2, 0, 0]); rb(black, [0.04, 0.01, 0.01], [x + 0.09, 0.05, 0], 0.003); }
  }));
  prop('toyTeddy', () => at([4.65, 0, 2.3], 0.8, () => {
    const fur = mt('#b8844f', 1); const lt = mt('#e0b98a', 1);
    sp(fur, 0.09, [0, 0.12, 0], [1, 1.05, 0.95], [14, 10]); sp(lt, 0.055, [0, 0.12, 0.055], [1, 1, 0.5], [10, 8]); sp(fur, 0.07, [0, 0.25, 0.0], [1, 1, 1], [14, 10]); sp(lt, 0.03, [0, 0.235, 0.06], [1, 0.8, 0.8], [8, 6]);
    for (const sx of [-1, 1]) { sp(fur, 0.027, [sx * 0.055, 0.31, 0], [1, 1, 0.6], [8, 6]); sp(fur, 0.035, [sx * 0.1, 0.14, 0.02], [0.8, 1.5, 0.8], [8, 6], [0, 0, -sx * 0.3]); sp(fur, 0.04, [sx * 0.05, 0.035, 0.07], [1, 0.8, 1.6], [8, 6]); sp(black, 0.008, [sx * 0.025, 0.265, 0.062], [1, 1, 1], [6, 4]); }
    sp(black, 0.012, [0, 0.24, 0.07], [1, 0.8, 0.8], [6, 4]); to(red, 0.065, 0.014, [0, 0.185, 0.0], [PI / 2, 0, 0], PI * 2, [5, 16]);
  }));
  prop('toyBall', () => { sp(mt('#e24b4b', 0.5), 0.07, [6.0, 0.075, 2.05], [1, 1, 1], [16, 10]); to(white, 0.07, 0.01, [6.0, 0.075, 2.05], [0.4, 0, 0.6], PI * 2, [4, 18]); });
  // ---- bookcase (tall, north-east wall) with books and little things
  prop('bookcase.tall', () => at([LAY.bookcase.x, 0, LAY.bookcase.z], 0, () => {
    const W = 0.85; const D = 0.3;
    for (const sx of [-1, 1]) rb(skyBlue, [0.035, 1.75, D], [sx * (W / 2 - 0.0175), 0.875, 0], 0.01); rb(skyBlue, [W, 1.75, 0.02], [0, 0.875, -D / 2 + 0.01], 0.003);
    const ys = [0.045, 0.40, 0.76, 1.12, 1.48]; for (const y of ys) rb(creamM, [W - 0.07, 0.03, D - 0.02], [0, y, 0.0], 0.006);
    rb(skyBlue, [W + 0.05, 0.05, D + 0.03], [0, 1.775, 0.0], 0.015); rb(white, [W - 0.1, 0.02, 0.012], [0, 1.74, D / 2 - 0.006], 0.004);
    const q = rnd(31); const cols = ['#c9323a', '#2f78c4', '#2f8a5e', '#f6c84a', '#8a4fb5', '#e8703a', '#f2a7c3', '#6fb3e0', '#efe6d2'].map((h) => mt(h, 0.75));
    ys.slice(0, 4).forEach((y, si) => {
      let x = -W / 2 + 0.05; const top = ys[si + 1] - 0.03; const lim = W / 2 - 0.05; let n = 0;
      while (x < lim - 0.04 && n < 18) { const w = 0.028 + q() * 0.025; const h = Math.min(top - y - 0.02, 0.17 + q() * 0.12); if (si === 2 && x > 0.05 && x < 0.2) { x += 0.16; continue; } x += w / 2; const lean = (si === 1 && n === 9) ? -0.3 : 0; rb(cols[(si * 3 + n) % 9], [w, h, D - 0.08], [x + (lean ? h * 0.15 : 0), y + 0.015 + h / 2, 0.0], 0.004, [0, 0, lean]); if (n % 3 === 1) rb(white, [w + 0.001, 0.012, D - 0.07], [x, y + 0.015 + h * 0.7, 0.0], 0.002, [0, 0, lean]); x += w / 2 + (lean ? 0.06 : 0.002); n++; }
    });
    // little things on the shelves: a globe, a sailing boat, a plant, a brass bell, a nutcracker on top
    sp(mt('#4f86c6', 0.5), 0.07, [0.1, ys[2] + 0.015 + 0.075, 0], [1, 1, 1], [14, 10]); cy(brass, 0.04, 0.05, 0.02, [0.1, ys[2] + 0.025, 0], 12); to(brass, 0.078, 0.005, [0.1, ys[2] + 0.09, 0], [0, 0, 0.4], PI * 2, [4, 18]);
    const bx = -0.2; rb(wood, [0.16, 0.04, 0.07], [bx, ys[2] + 0.04, 0], 0.015); rb(paper, [0.01, 0.17, 0.09], [bx + 0.01, ys[2] + 0.14, 0], 0.003); rb(red, [0.1, 0.12, 0.004], [bx - 0.04, ys[2] + 0.13, 0], 0.001);
    cy(red, 0.04, 0.03, 0.06, [0.25, ys[3] + 0.045, 0], 12); for (let i = 0; i < 5; i++) sp(i % 2 ? needle : needle2, 0.035, [0.25 + cos(i * 1.3) * 0.03, ys[3] + 0.1 + (i % 3) * 0.025, sin(i * 1.3) * 0.03], [1, 1.2, 1], [8, 6]);
    sp(brass, 0.04, [-0.28, ys[3] + 0.06, 0], [1, 1.1, 1], [10, 8]); cy(black, 0.008, 0.008, 0.02, [-0.28, ys[3] + 0.12, 0], 6);
    rb(red, [0.07, 0.17, 0.07], [0.0, 1.88 + 0.0, 0.0], 0.02); sp(mt('#f2d2b0', 0.6), 0.04, [0.0, 2.01, 0.0], [1, 1, 1], [10, 8]); cy(black, 0.045, 0.045, 0.1, [0.0, 2.1, 0.0], 12); rb(white, [0.1, 0.012, 0.012], [0, 2.1, 0.0], 0.003);
    for (let i = 0; i < 8; i++) sp(i % 2 ? needle : needle2, 0.05, [-0.32 + i * 0.09, 1.82 + 0.0, 0.0], [1.2, 0.8, 1.6], [8, 6]);
  }));
  // ---- upright piano on the east wall (faces west), stool, music, candles
  const pianoM = mt('#35588f', 0.5); const keysM = mt('#faf7ee', 0.4);
  prop('piano', () => at([LAY.piano.x, 0, LAY.piano.z], LAY.piano.ry, () => {
    rb(pianoM, [1.4, 0.68, 0.5], [0, 0.34, 0], 0.02); rb(pianoM, [1.4, 0.44, 0.36], [0, 0.94, -0.07], 0.025); rb(mt('#2c4a7a', 0.5), [1.46, 0.045, 0.54], [0, 1.18, -0.0], 0.015);
    rb(darkWood, [1.34, 0.045, 0.38], [0, 0.69, 0.13], 0.01); rb(keysM, [1.2, 0.02, 0.2], [0, 0.735, 0.2], 0.004);
    const pat = [1, 1, 0, 1, 1, 1, 0]; for (let i = 0; i < 23; i++) if (pat[i % 7]) rb(black, [0.016, 0.022, 0.1], [-0.6 + 0.0522 * (i + 1), 0.748, 0.155], 0.002);
    for (const sx of [-1, 1]) rb(pianoM, [0.07, 0.68, 0.06], [sx * 0.66, 0.34, 0.21], 0.01);
    for (const sx of [-0.06, 0, 0.06]) rb(brass, [0.035, 0.012, 0.07], [sx, 0.03, 0.2], 0.004);
    at([0, 0.9, 0.12], [-0.3, 0, 0], () => { rb(white, [0.52, 0.3, 0.012], [0, 0.0, 0], 0.003); for (const y of [-0.08, -0.03, 0.02, 0.07]) rb(black, [0.46, 0.004, 0.003], [0, y, 0.007], 0.001); for (let i = 0; i < 8; i++) sp(black, 0.012, [-0.2 + i * 0.055, [-0.07, -0.04, -0.01, -0.05, 0.0, 0.03, 0.0, -0.03][i], 0.008], [1.3, 0.9, 0.4], [6, 4]); });
    for (const sx of [-1, 1]) { rod(brass, 0.007, [sx * 0.52, 0.94, 0.11], [sx * 0.52, 0.94, 0.2]); cy(white, 0.016, 0.016, 0.07, [sx * 0.52, 0.99, 0.2], 10); sp(candleFlame, 0.01, [sx * 0.52, 1.04, 0.2], [0.7, 1.6, 0.7], [6, 5]); }
    for (let i = 0; i <= 16; i++) { const x = -0.65 + i * 0.081; sp(i % 2 ? needle : needle2, 0.035, [x, 1.2, 0.2 + 0.0], [1.3, 0.9, 1.1], [8, 6]); if (i % 4 === 1) sp(red, 0.022, [x, 1.19, 0.25], [1, 1, 1], [6, 5]); else if (i % 4 === 3) sp(xm[i % 5], 0.014, [x, 1.2, 0.25], [1, 1, 1], [6, 4]); }
    cone(red, 0.05, 0.12, [0.4, 1.265, -0.1], 10); sp(mt('#f2d2b0', 0.6), 0.03, [0.4, 1.33, -0.1], [1, 1, 1], [8, 6]); sp(white, 0.02, [0.4, 1.38, -0.1], [1, 1, 1], [6, 5]);
    rb(wood, [0.16, 0.12, 0.012], [-0.35, 1.26, -0.1], 0.004, [-0.1, 0, 0]); rb(skyBlue, [0.13, 0.09, 0.004], [-0.35, 1.26, -0.092], 0.002, [-0.1, 0, 0]);
  }));
  prop('pianoStool', () => at([LAY.pianoStool.x, 0, LAY.pianoStool.z], PI / 2, () => {
    cy(red, 0.2, 0.2, 0.07, [0, 0.425, 0], 24); to(brass, 0.2, 0.008, [0, 0.39, 0], [PI / 2, 0, 0], PI * 2, [4, 24]);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; rod(darkWood, 0.022, [cos(a) * 0.12, 0.38, sin(a) * 0.12], [cos(a) * 0.17, 0.0, sin(a) * 0.17]); }
  }));
  // ---- hearth corner: a little red stove with a pipe, mantel with candles, nutcracker, mirror and garland
  const stoveRed = mt('#c9363f', 0.4, { emissive: '#1a0507' });
  prop('stove.east', () => at([LAY.stove.x, 0, LAY.stove.z], 0, () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cy(black, 0.03, 0.02, 0.08, [sx * 0.23, 0.04, sz * 0.19], 8);
    rb(stoveRed, [0.58, 0.62, 0.48], [0, 0.39, -0.02], 0.04); rb(black, [0.64, 0.04, 0.52], [0, 0.72, -0.02], 0.015);
    rb(black, [0.3, 0.3, 0.02], [0, 0.4, 0.225], 0.02); rb(gmat('#ffb868', 1.6), [0.2, 0.19, 0.01], [0, 0.4, 0.236], 0.01);
    rb(brass, [0.02, 0.1, 0.012], [0.19, 0.4, 0.24], 0.004); rb(black, [0.36, 0.012, 0.012], [0, 0.55, 0.24], 0.003); rb(black, [0.36, 0.012, 0.012], [0, 0.25, 0.24], 0.003);
    cy(black, 0.058, 0.058, 0.45, [0, 0.965, -0.15], 12); sp(black, 0.07, [0, 1.19, -0.15], [1, 1, 1], [10, 8]); cy(black, 0.058, 0.058, 0.13, [0, 1.19, -0.215], 12, [PI / 2, 0, 0]); cy(brass, 0.11, 0.11, 0.012, [0, 1.19, -0.274], 18, [PI / 2, 0, 0]); cy(brass, 0.07, 0.07, 0.04, [0, 0.9, -0.15], 12);   // stovepipe: up, elbow, into a flue plate in the north wall
  }));
  prop('mantel.east', () => at([LAY.mantel.x, 0, LAY.mantel.z], 0, () => {
    rb(oak, [1.5, 0.05, 0.26], [0, 1.425, 0], 0.012); rb(darkWood, [1.42, 0.07, 0.04], [0, 1.37, 0.09], 0.01);
    for (const sx of [-1, 1]) rb(darkWood, [0.05, 0.12, 0.2], [sx * 0.62, 1.34, 0.0], 0.01);
    to(mt('#cfd4dc', 0.3, { metalness: 0.4 }), 0.3, 0.025, [0, 1.93, 0.12 - 0.12], [0, 0, 0], PI * 2, [6, 32]); add(mt('#d9e2ee', 0.15, { metalness: 0.3 }), new THREE.CircleGeometry(0.29, 32), [0, 1.93, 0.016]);
    for (const [x, h] of [[-0.62, 0.2], [-0.48, 0.12], [0.5, 0.14], [0.64, 0.2]]) { cy(white, 0.03, 0.03, h, [x, 1.45 + h / 2, 0.0], 12); sp(candleFlame, 0.014, [x, 1.46 + h, 0.0], [0.7, 1.7, 0.7], [6, 5]); }
    rb(red, [0.11, 0.2, 0.09], [-0.32, 1.55, 0.0], 0.02); sp(mt('#f2d2b0', 0.6), 0.05, [-0.32, 1.7, 0.0], [1, 1, 1], [10, 8]); cy(black, 0.058, 0.058, 0.09, [-0.32, 1.79, 0.0], 12); rb(white, [0.12, 0.014, 0.012], [-0.32, 1.755, 0.05], 0.004); rb(mustard, [0.12, 0.014, 0.1], [-0.32, 1.51, 0.0], 0.004);
    cone(white, 0.07, 0.16, [0.3, 1.52, 0.0], 12); sp(white, 0.05, [0.3, 1.5, 0.0], [1, 0.9, 1], [10, 8]); sp(white, 0.035, [0.3, 1.61, 0.0], [1, 1, 1], [8, 6]); cone(mt('#f07d1e', 0.7), 0.01, 0.045, [0.3, 1.61, 0.04], 6, [PI / 2, 0, 0]);
    for (let i = 0; i <= 18; i++) { const u = i / 18; const x = -0.7 + u * 1.4; const y = 1.47 - 0.05 * sin(u * PI * 2) * 0; sp(i % 2 ? needle : needle2, 0.05, [x, y, 0.13], [1.3, 0.8, 1.0], [8, 6]); if (i % 3 === 1) sp(red, 0.028, [x, y - 0.02, 0.17], [1, 1, 1], [6, 5]); if (i % 3 === 2) sp(xm[i % 5], 0.016, [x, y - 0.02, 0.18], [1, 1, 1], [6, 4]); }
    for (const x of [-0.45, 0.1, 0.5]) sp(mt('#7a4f33', 0.9), 0.025, [x, 1.465, 0.15], [0.8, 1.2, 0.8], [6, 5]);
  }));
  // ---- village side table with a little Christmas village, and the lantern shelf above it
  const roofSnow = mt('#f0f3fa', 0.85, { emissive: '#0d1220' });
  prop('villageTable', () => at([LAY.village.x, 0, LAY.village.z], 0, () => {
    const T = LAY.village.top;
    rb(oak, [1.0, 0.04, 0.5], [0, T - 0.02, 0], 0.015); rb(wood, [0.92, 0.12, 0.42], [0, T - 0.1, 0], 0.01); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cy(darkWood, 0.03, 0.02, T - 0.08, [sx * 0.44, (T - 0.08) / 2, sz * 0.2], 10);
    rb(red, [0.9, 0.012, 0.44], [0, T + 0.005, 0.0], 0.004);   // red felt
    const q = rnd(55); for (let i = 0; i < 6; i++) sp(snowM, 0.18, [-0.34 + i * 0.136, T + 0.015, -0.02 + (q() - 0.5) * 0.12], [1, 0.22, 0.75], [10, 6]);
    const house = (x, z, w, d, h, wallC, roofC, ry, win) => at([x, T + 0.02, z], ry, () => { rb(mt(wallC, 0.8), [w, h, d], [0, h / 2, 0], 0.006); const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.012, 0); s.lineTo(w / 2 + 0.012, 0); s.lineTo(0, h * 0.55); s.closePath(); extrude(mt(roofC, 0.8), s, d + 0.024, [0, h, 0], [0, 0, 0]); extrude(roofSnow, (() => { const t2 = new THREE.Shape(); t2.moveTo(-w / 2 - 0.004, h * 0.07); t2.lineTo(w / 2 + 0.004, h * 0.07); t2.lineTo(0, h * 0.5); t2.closePath(); return t2; })(), d + 0.03, [0, h + h * 0.07, 0.0], [0, 0, 0], [1, 0.62, 1]); rb(bulbM, [0.026, 0.032, 0.004], [-w * 0.2, h * 0.55, d / 2 + 0.002], 0.001); rb(bulbM, [0.026, 0.032, 0.004], [w * 0.2, h * 0.55, d / 2 + 0.002], 0.001); rb(mt('#8a5a3a', 0.8), [0.03, 0.05, 0.004], [0, 0.025, d / 2 + 0.002], 0.001); if (win) rb(bulbM, [0.03, 0.03, 0.004], [0, h + 0.03, d / 2 + 0.002], 0.001); });
    house(-0.34, -0.05, 0.14, 0.12, 0.1, '#f3b6c6', '#6a3b34', 0.3, true); house(-0.12, -0.12, 0.12, 0.1, 0.085, '#fbe7a1', '#b83a44', -0.1, false); house(0.1, -0.02, 0.16, 0.13, 0.11, '#a9d8f0', '#40536a', 0.15, true); house(0.33, -0.12, 0.12, 0.11, 0.09, '#d8ecc8', '#8a5a3a', -0.3, false);
    at([0.02, T + 0.02, 0.14], -0.2, () => { rb(white, [0.1, 0.13, 0.1], [0, 0.065, 0], 0.005); const s = new THREE.Shape(); s.moveTo(-0.06, 0); s.lineTo(0.06, 0); s.lineTo(0, 0.14); s.closePath(); extrude(red, s, 0.1, [0, 0.13, 0]); rb(bulbM, [0.025, 0.04, 0.004], [0, 0.07, 0.052], 0.001); sp(brass, 0.012, [0, 0.29, 0], [1, 1, 1], [6, 5]); });  // the little church
    for (const [x, z, h] of [[-0.2, 0.12, 0.15], [-0.4, 0.14, 0.12], [0.3, 0.1, 0.13], [0.42, 0.04, 0.1], [-0.05, 0.18, 0.09], [0.2, 0.17, 0.1]]) { cone(needle, 0.045, h, [x, T + 0.02 + h / 2 + 0.01, z], 8); cone(snowM, 0.03, h * 0.5, [x, T + 0.02 + h * 0.78, z], 8); cy(darkWood, 0.006, 0.006, 0.02, [x, T + 0.02, z], 5); }
    cy(mt('#b9e0f2', 0.1, { metalness: 0.3 }), 0.07, 0.07, 0.006, [-0.2, T + 0.02, 0.05], 20);
    sp(white, 0.03, [0.46, T + 0.05, 0.18], [1, 1, 1], [8, 6]); sp(white, 0.022, [0.46, T + 0.1, 0.18], [1, 1, 1], [8, 6]); cone(mt('#f07d1e', 0.7), 0.005, 0.025, [0.46, T + 0.1, 0.2], 5, [PI / 2, 0, 0]);
    for (const x of [-0.46, 0.16]) { cy(black, 0.004, 0.004, 0.14, [x, T + 0.09, 0.19], 5); sp(bulbM, 0.012, [x, T + 0.17, 0.19], [1, 1, 1], [6, 5]); }
  }));
  prop('lanternShelf', () => at([LAY.lanternShelf.x, 0, LAY.lanternShelf.z], 0, () => {
    rb(oak, [1.0, 0.04, 0.18], [0, 1.52, 0], 0.01); for (const sx of [-1, 1]) { rb(darkWood, [0.025, 0.1, 0.12], [sx * 0.4, 1.45, -0.02], 0.005); }
    for (const [x, h] of [[-0.3, 0.17], [0.0, 0.2], [0.3, 0.15]]) { cy(black, 0.055, 0.06, 0.02, [x, 1.55, 0], 12); add(bulbM, new THREE.CylinderGeometry(0.045, 0.05, h - 0.04, 12), [x, 1.54 + 0.01 + (h - 0.04) / 2, 0]); for (let k = 0; k < 4; k++) rb(black, [0.006, h - 0.03, 0.006], [x + cos(k * PI / 2 + PI / 4) * 0.05, 1.54 + 0.01 + (h - 0.04) / 2, sin(k * PI / 2 + PI / 4) * 0.05], 0.002); cone(black, 0.065, 0.05, [x, 1.54 + h + 0.0, 0], 12); to(black, 0.03, 0.005, [x, 1.54 + h + 0.07, 0], [0, 0, 0], PI, [4, 10]); }
    for (let i = 0; i <= 10; i++) sp(i % 2 ? needle : needle2, 0.032, [-0.45 + i * 0.09, 1.55, 0.09], [1.3, 0.8, 0.9], [8, 6]);
  }));
  // ---- pictures, wreaths, wall clock
  const art = (kind) => canvas(128, 96, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 96); grd.addColorStop(0, '#2d3f7a'); grd.addColorStop(1, '#8aa6d8'); g.fillStyle = kind === 3 ? '#f6efe2' : grd; g.fillRect(0, 0, 128, 96);
    if (kind === 0) { g.fillStyle = '#f6f6fb'; g.beginPath(); g.moveTo(0, 96); g.lineTo(0, 70); g.bezierCurveTo(40, 58, 80, 78, 128, 62); g.lineTo(128, 96); g.fill(); g.fillStyle = '#7a4b34'; g.fillRect(48, 48, 34, 22); g.fillStyle = '#b83a44'; g.beginPath(); g.moveTo(44, 48); g.lineTo(65, 30); g.lineTo(86, 48); g.fill(); g.fillStyle = '#fff2c0'; g.fillRect(56, 54, 8, 8); g.fillStyle = '#fff'; g.beginPath(); g.arc(104, 22, 9, 0, 7); g.fill(); }
    else if (kind === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(98, 28, 14, 0, 7); g.fill(); g.fillStyle = '#17203f'; g.beginPath(); g.ellipse(52, 62, 22, 11, 0, 0, 7); g.fill(); g.fillRect(36, 62, 5, 20); g.fillRect(62, 62, 5, 20); g.beginPath(); g.arc(72, 46, 8, 0, 7); g.fill(); g.strokeStyle = '#17203f'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 40); g.lineTo(66, 28); g.lineTo(60, 24); g.moveTo(74, 40); g.lineTo(80, 28); g.lineTo(86, 26); g.stroke(); }
    else if (kind === 2) { g.fillStyle = '#eef3fb'; g.fillRect(0, 70, 128, 26); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 62, 17, 0, 7); g.fill(); g.beginPath(); g.arc(64, 38, 12, 0, 7); g.fill(); g.fillStyle = '#17203f'; g.fillRect(56, 32, 4, 4); g.fillRect(68, 32, 4, 4); g.fillStyle = '#f07d1e'; g.beginPath(); g.moveTo(64, 38); g.lineTo(80, 40); g.lineTo(64, 42); g.fill(); g.fillStyle = '#d6454d'; g.fillRect(52, 49, 24, 5); }
    else { g.fillStyle = '#2f8a5e'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(64, 10 + i * 18); g.lineTo(64 - 18 - i * 6, 40 + i * 18); g.lineTo(64 + 18 + i * 6, 40 + i * 18); g.fill(); } g.fillStyle = '#e8b64a'; g.beginPath(); g.arc(64, 10, 6, 0, 7); g.fill(); g.fillStyle = '#d6454d'; for (const [x, y] of [[56, 40], [74, 58], [52, 78], [78, 84]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }
  }, [1, 1]);
  const frame = (pos, ry, w, h, kind, frameM) => { at(pos, ry, () => { rb(frameM, [w + 0.07, h + 0.07, 0.03], [0, 0, 0.015], 0.008); rb(paper, [w + 0.01, h + 0.01, 0.004], [0, 0, 0.032], 0.002); const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), new THREE.MeshStandardMaterial({ map: art(kind), roughness: 0.8 })); m.position.set(...[0, 0, 0.036]); const mm = F.clone(); m.applyMatrix4(mm); ext.add(m); }); };
  const frames = mt('#7a5a3c', 0.6); const framesW = mt('#f4f1ea', 0.6);
  frame([4.62, 1.5, -2.5], PI / 2, 0.5, 0.36, 0, frames); frame([4.62, 1.45, -1.7], PI / 2, 0.3, 0.4, 3, framesW);
  frame([XE - 0.0, 1.72, 2.0], -PI / 2, 0.36, 0.26, 1, frames); frame([XE - 0.0, 1.72, 2.6], -PI / 2, 0.36, 0.26, 2, framesW); frame([7.75, 1.55, 3.07], PI, 0.42, 0.3, 0, framesW);
  wreathAt(room, [XE - 0.03, 1.55, -2.1], -PI / 2, 0.24); wreathAt(room, [5.83, 1.55, 3.04], PI, 0.2);
  // wall clock between the two east windows
  const dialTex = canvas(256, 256, (g) => { g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(128, 128, 126, 0, PI * 2); g.fill(); g.strokeStyle = '#3a2a20'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.lineWidth = i % 3 ? 5 : 11; const r0 = i % 3 ? 100 : 90; g.beginPath(); g.moveTo(128 + sin(a) * r0, 128 - cos(a) * r0); g.lineTo(128 + sin(a) * 116, 128 - cos(a) * 116); g.stroke(); } }, [1, 1]);
  const clock = new THREE.Group(); clock.position.set(XE - 0.01, 1.58, -0.35); clock.rotation.y = -PI / 2; ext.add(clock);
  { const f = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.022, 8, 32), mt('#8a3d30', 0.6)); f.position.z = 0.02; clock.add(f); const d = new THREE.Mesh(new THREE.CircleGeometry(0.168, 32), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.7 })); d.position.z = 0.01; clock.add(d);
    const hh = new THREE.Group(); hh.position.z = 0.03; const mh = new THREE.Group(); mh.position.z = 0.04; const hm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.085, 0.008), M.black); hm.position.y = 0.042; hh.add(hm); const mm = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.13, 0.008), M.black); mm.position.y = 0.065; mh.add(mm); clock.add(hh, mh);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), M.brass); pin.position.z = 0.05; clock.add(pin);
    clock.userData.setTime = (h, m) => { mh.rotation.z = -(m / 60) * PI * 2; hh.rotation.z = -(((h % 12) + m / 60) / 12) * PI * 2; }; clock.userData.setTime(11, 55); }
  // ---- garland swags on the beams, bulb strings under the ceiling
  for (const z of [1.5, -0.2, -1.9]) for (let i = 0; i <= 34; i++) { const u = i / 34; const x = 4.35 + u * 4.0; const y = 2.27 - 0.08 * abs(sin(u * PI * 4)); sp(i % 2 ? needle2 : needle, 0.055, [x, y, z + 0.09], [1.35, 0.8, 0.9], [8, 6]); if (i % 8 === 0) for (const sx of [-1, 1]) sp(red, 0.05, [x + sx * 0.05, y + 0.01, z + 0.15], [1.4, 0.8, 0.5], [8, 5]); else if (i % 3 === 1) sp(xm[i % 5], 0.022, [x, y - 0.045, z + 0.13], [1, 1, 1], [6, 4]); }
  for (let i = 0; i <= 36; i++) { const u = i / 36; sp(xm[i % 5], 0.022, [4.4 + u * 3.9, 2.27 - 0.12 * abs(sin(u * PI * 4)), -2.9], [1, 1, 1], [6, 4]); sp(xm[(i + 2) % 5], 0.022, [8.25, 2.27 - 0.12 * abs(sin(u * PI * 5)), -2.85 + u * 5.8], [1, 1, 1], [6, 4]); sp(xm[(i + 1) % 5], 0.022, [4.4 + u * 3.9, 2.28 - 0.1 * abs(sin(u * PI * 4)), 3.0], [1, 1, 1], [6, 4]); }
  // ---- outside: two lit garden lamps and two potted shrubs with lights by the east windows
  const lampG = gmat('#fff0d8', 2.2);
  for (const z of [-1.2, 1.3]) { cy(black, 0.025, 0.035, 1.0, [9.4, 0.5, z], 8); sp(lampG, 0.075, [9.4, 1.07, z], [1, 1.25, 1], [10, 8]); cy(red, 0.03, 0.11, 0.07, [9.4, 1.2, z], 12); sp(snowM, 0.06, [9.4, 1.255, z], [1.2, 0.3, 1.2], [8, 5]); }
  for (const z of [-2.3, 2.4]) { cy(mt('#8a5a3a', 0.7), 0.2, 0.15, 0.25, [9.2, 0.125, z], 14); [[0.25, 0.32], [0.5, 0.25], [0.7, 0.16]].forEach(([y, rr], i) => cone(i % 2 ? needle2 : needle, rr, 0.32, [9.2, y + 0.16, z], 12)); for (let k = 0; k < 10; k++) { const a = k * 2.1; sp(xm[k % 5], 0.02, [9.2 + cos(a) * (0.26 - (k % 3) * 0.06), 0.35 + (k % 4) * 0.12, z + sin(a) * (0.26 - (k % 3) * 0.06)], [1, 1, 1], [6, 4]); } sp(snowM, 0.1, [9.2, 0.18, z + 0.0], [1.9, 0.18, 1.9], [8, 5]); }

  // ------------------------------------------------------------------ flush: one mesh per material
  let tris = 0;
  for (const [mat, geos] of batch) { const g = mergeGeometries(geos, false); if (!g) continue; tris += g.attributes.position.count / 3; const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; ext.add(m); for (const x of geos) x.dispose(); }
  batch.clear();
  const light = new THREE.PointLight('#fff4e8', 0.9, 6.5, 1.6); light.position.set(6.9, 1.95, 0.4); ext.add(light);
  const marks = {
    sofaSeats: [V3(7.85, 0.44, -0.75), V3(7.85, 0.44, 0.05)], sofaSeatCentre: V3(7.85, 0.44, -0.35), sofaFacing: -PI / 2, sofaApproach: V3(7.1, 0, -1.2),
    armchairSeat: V3(6.7, 0.43, 1.15), armchairFacing: PI, poufSeat: V3(7.25, 0.38, -1.75), beanbagSeat: V3(6.65, 0.4, 2.58), pianoSeat: V3(7.4, 0.47, 2.3), pianoFacing: PI / 2,
    coffeeTableTop: V3(6.6, 0.4, -0.35), toyCorner: V3(5.2, 0, 1.75), toyRug: V3(5.2, 0.016, 1.75), horseSeat: V3(5.0, 0.52, 1.75), toyBox: V3(5.8, 0, 2.55), villageTable: V3(5.16, 0.72, -2.78), stove: V3(6.51, 0, -2.4), bookcaseFront: V3(7.93, 0, -2.5), smallTree: V3(8.0, 0, -2.15), floorLamp: V3(8.1, 0, 1.1),
    openingCentre: V3(4.4, 0, 0.9), eastDoorway: V3(4.4, 0, 1.9),
  };
  return { group: ext, light, clock, measured: MEAS, marks, triangles: tris, update(t, st, clockHM) { if (clockHM) clock.userData.setTime(clockHM.h, clockHM.m); } };
}
