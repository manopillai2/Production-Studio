// Episode 62 v2: Granny's minibus ("Gate to Gate"). Sky-blue body #8EC3E6, cream roof, hollow cabin, sliding door on the NORTH (farm) side, folding ramp, wheels that roll by distance.
// World placement (contract): centre (0.8, 7.75), heading 90 (nose toward +x), 3.4 x 1.55 x 1.75 m, floor top y 0.18, wheel radius 0.28.
// The model is built in WORLD-ALIGNED local axes (x = bus length, z = width, north side z = -0.775) inside a group at (0.8, 0, 7.75); it only ever moves along +x (drive).
// API (all pure functions of song time):
//   doorK(t)    0 closed .. 1 open (opens 2.7-3.5 with MacDonald's side-step, closes 205.3-206.1)
//   rampK(t)    0 stowed upright .. 1 laid to the ground (unfolds 4.0-4.6, folds 204.8-205.3)
//   doorGrip(t) world point of the door handle {x,y,z} (MacDonald's right hand grips it 2.5-3.5 and again when closing)
//   drive(t)    { dx, speed, wheel } bus displacement along +x since the start (m), speed (m/s), wheel angle (rad). Everything riding in the bus adds dx.
//   floorY      0.18 (cabin floor top);  support: boxes {name, x0, z0, x1, z1, top}  (world coordinates at t = 0) for ground()/obstacles
//   groundAt(x, z, t)  cabin floor and (when the ramp is down) the ramp surface, 0 elsewhere (fold dx in yourself if t > 206.6)
import { THREE, mergeGeometries, V, col, clamp, smooth, up, rad, rnd, paint, group, bake, VCM, VCM2, TEX } from './Farm62Tex.js';

const { PI, sin, cos, hypot, max, min } = Math;
export const BUS = { cx: 0.8, cz: 7.75, floorY: 0.18, wheelR: 0.28, L: 3.4, W: 1.55, H: 1.75, sill: 6.975, door: [0.55, 1.35], doorSlide: 0.8, ramp: { x0: 0.6, x1: 1.3, zFoot: 6.15, len: 0.825 }, handle: [1.30, 0.95, 6.96] };
const BLUE = '#8EC3E6', BLUED = '#78AED4', CREAM = '#F4EEDC', DARK = '#3C4048', GLASS = '#CFE6F2';

const doorK = (t) => clamp((t - 2.5) / 2.0) * (1 - up(t, 205.3, 0.8)); // opens linearly 2.5-4.5 (0.4 m/s), closes 205.3-206.1
const rampK = (t) => up(t, 4.0, 0.6) * (1 - up(t, 204.8, 0.5));
const T0 = 206.6, ACC = 0.9 / 1.72;
function drive(t) { const u = max(0, t - T0); const dx = u <= 1.72 ? 0.5 * ACC * u * u : 0.5 * ACC * 1.72 * 1.72 + 0.9 * (u - 1.72); const speed = u <= 0 ? 0 : u <= 1.72 ? ACC * u : 0.9; return { dx, speed, wheel: -dx / BUS.wheelR }; }
const doorGrip = (t) => ({ x: BUS.handle[0] - BUS.doorSlide * doorK(t) + drive(t).dx, y: BUS.handle[1], z: BUS.handle[2] });

const shape = (pts, holes = []) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); for (const h of holes) { const p = new THREE.Path(); h.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); s.holes.push(p); } return s; };
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** a wall panel in the x-y plane, thickness d starting at z0 (extruded along +z) */
function wall(x0, x1, y0, y1, win, z0, d, c) { const g = new THREE.ExtrudeGeometry(shape(rect(x0, y0, x1, y1), win.map((w) => rect(...w))), { depth: d, bevelEnabled: false }); g.translate(0, 0, z0); return paint(g.toNonIndexed(), c); }
const box = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g.toNonIndexed(), c); };
const withUV = (g) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; };

export function buildBus(G, { R = rnd(6270) } = {}) {
  const root = new THREE.Group(); root.name = 'farm62_bus'; root.position.set(BUS.cx, 0, BUS.cz); G?.add(root);
  const parts = []; const P = (g) => parts.push(withUV(g)); const Y0 = 0.2, Y1 = 1.62, WN = -0.775, WS = 0.725; // north / south wall start z (thickness .05)
  const gl = []; const G_ = (g) => gl.push(withUV(g));
  // ---- north wall: west piece, east piece (the doorway x -0.25..0.55 is local; world 0.55..1.35); both with windows y 0.85-1.45
  P(wall(-1.7, -0.25, Y0, Y1, [[-1.1, 0.85, -0.3, 1.45]], WN, 0.05, BLUE)); P(wall(0.55, 1.7, Y0, Y1, [[0.8, 0.85, 1.45, 1.45]], WN, 0.05, BLUE));
  P(wall(-1.7, 1.7, Y0, Y1, [[-1.35, 0.85, -0.55, 1.45], [-0.3, 0.85, 0.5, 1.45], [0.75, 0.85, 1.45, 1.45]], WS, 0.05, BLUE));
  // glass sheets in the windows (transparent), cream window frames
  for (const [x0, x1, z] of [[-1.1, -0.3, WN + 0.025], [0.8, 1.45, WN + 0.025], [-1.35, -0.55, WS + 0.025], [-0.3, 0.5, WS + 0.025], [0.75, 1.45, WS + 0.025]]) { G_(box(x1 - x0, 0.6, 0.012, (x0 + x1) / 2, 1.15, z, GLASS)); for (const y of [0.85, 1.45]) P(box(x1 - x0 + 0.06, 0.04, 0.07, (x0 + x1) / 2, y, z, CREAM)); for (const x of [x0, x1]) P(box(0.04, 0.64, 0.07, x, 1.15, z, CREAM)); }
  // cream belt stripe along both sides, dark skirt, bumpers, nose and tail
  P(box(3.4, 0.07, 0.02, 0, 0.74, WS + 0.054, CREAM)); /* draft-5: the north belt stripe stops at the doorway (it was a white bar across the open door); the door carries its own piece */ P(box(1.45, 0.07, 0.02, -0.975, 0.74, WN - 0.004, CREAM)); P(box(1.15, 0.07, 0.02, 1.125, 0.74, WN - 0.004, CREAM));
  // end walls: windscreen in the nose, small back window; a grille and lamps
  P(wall(-0.775, 0.775, Y0, Y1, [[-0.62, 0.85, 0.62, 1.5]], 1.65, 0.05, BLUE).rotateY(PI / 2)); P(wall(-0.775, 0.775, Y0, Y1, [[-0.5, 0.9, 0.5, 1.4]], -1.7, 0.05, BLUE).rotateY(PI / 2));
  G_(box(0.012, 0.65, 1.24, 1.675, 1.17, 0, GLASS)); G_(box(0.012, 0.5, 1.0, -1.675, 1.15, 0, GLASS));
  P(box(0.1, 0.22, 1.5, 1.75, 0.34, 0, DARK)); P(box(0.1, 0.22, 1.5, -1.75, 0.34, 0, DARK)); P(box(0.06, 0.3, 0.9, 1.72, 0.62, 0, '#2E3238'));
  for (const z of [-0.5, 0.5]) { const g = new THREE.SphereGeometry(0.09, 10, 8); g.scale(0.5, 1, 1); g.translate(1.72, 0.66, z); P(paint(g.toNonIndexed(), '#FFF1B8')); const t = box(0.04, 0.1, 0.16, -1.72, 0.7, z, '#D8342F'); P(t); }
  // roof: cream slab with a lip and a roof rack with a luggage bundle
  P(box(3.5, 0.08, 1.65, 0, 1.69, 0, CREAM)); P(box(3.3, 0.05, 1.5, 0, 1.745, 0, '#FBF6E8'));
  for (const z of [-0.6, 0.6]) P(box(2.4, 0.03, 0.03, -0.1, 1.82, z, '#8A8478')); for (const x of [-1.2, -0.1, 1.0]) { P(box(0.03, 0.03, 1.2, x, 1.82, 0, '#8A8478')); }
  // luggage on the roof: a striped carpet bag and a basket
  P(box(0.7, 0.28, 0.46, -0.6, 1.98, 0.1, '#C2702E')); P(box(0.72, 0.05, 0.48, -0.6, 2.14, 0.1, '#8A4A2A')); P(box(0.5, 0.2, 0.4, 0.6, 1.94, -0.1, '#B8892E'));
  // cabin: floor slab, a rear bench, driver's seat, steering wheel, dashboard (kept clear of the children's standing places)
  P(box(3.3, 0.04, 1.45, 0, 0.16, 0, '#6A7480')); P(box(3.3, 0.005, 1.45, 0, 0.184, 0, '#AEB4BC'));
  P(box(0.3, 0.2, 1.3, -1.5, 0.3, 0, '#C45A4A')); P(box(0.08, 0.5, 1.3, -1.62, 0.55, 0, '#C45A4A'));
  P(box(0.45, 0.12, 0.45, 1.2, 0.44, 0.2, '#B8452F')); P(box(0.1, 0.5, 0.45, 0.98, 0.7, 0.2, '#B8452F')); P(box(0.18, 0.28, 0.4, 1.0, 0.4, 0.2, '#6A6258'));
  P(box(0.3, 0.2, 1.3, 1.5, 0.55, 0, '#3E4650')); { const tw = new THREE.TorusGeometry(0.16, 0.014, 6, 16); tw.rotateY(PI / 2); tw.rotateZ(0.5); tw.translate(1.45, 0.78, 0.2); P(paint(tw.toNonIndexed(), '#2A2A2A')); }
  // mud splashes up the lower body (small flattened brown lumps, both sides)
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1; const g = new THREE.SphereGeometry(0.03 + R() * 0.05, 6, 4); g.scale(1, 0.6 + R() * 0.8, 0.25); g.translate(-1.6 + R() * 3.2, 0.26 + R() * 0.38, side * (side < 0 ? 0.797 : 0.797) + (side < 0 ? 0 : 0.03)); P(paint(g.toNonIndexed(), ['#6B5640', '#7A6248', '#5A4A38'][i % 3])); }
  // static merge (one body mesh, one glass mesh)
  const body = new THREE.Mesh(mergeGeometries(parts), VCM2); body.castShadow = true; body.receiveShadow = true; body.name = 'farm62_busBody'; root.add(body);
  const glass = new THREE.Mesh(mergeGeometries(gl), new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.26, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide })); glass.renderOrder = 4; glass.name = 'farm62_busGlass'; root.add(glass);
  // ---- sliding door: its own mesh outside the wall (z -0.82 .. -0.775), window, handle; slides 0.8 m west
  const doorG = new THREE.Group(); doorG.name = 'farm62_busDoor'; root.add(doorG);
  { const dp = [wall(-0.25, 0.55, Y0, Y1, [[-0.15, 0.85, 0.45, 1.45]], -0.83, 0.05, BLUED), box(0.6, 0.6, 0.012, 0.15, 1.15, -0.805, GLASS)]; const dm = new THREE.Mesh(withUV(dp[0]), VCM2); dm.castShadow = true; doorG.add(dm); const gm = new THREE.Mesh(withUV(dp[1]), glass.material.clone()); gm.renderOrder = 4; doorG.add(gm);
    const hd = [box(0.14, 0.035, 0.05, 0.48 - 0.15, 0.95, -0.865, '#C9C9CF'), box(0.04, 0.05, 0.06, 0.4 - 0.02, 0.95, -0.85, '#9A9AA2'), box(0.04, 0.05, 0.06, 0.52 - 0.02, 0.95, -0.85, '#9A9AA2'), box(0.8, 0.04, 0.06, 0.15, 1.5, -0.835, CREAM), box(0.8, 0.04, 0.06, 0.15, 0.3, -0.835, CREAM), box(0.8, 0.07, 0.02, 0.15, 0.74, -0.84, CREAM)]; const hm = new THREE.Mesh(mergeGeometries(hd.map(withUV)), VCM); hm.castShadow = true; doorG.add(hm); }
  // ---- folding ramp: two panels hinged at the sill (local z -0.775, x 0.6-0.8 -> 0.3..1.0 local), lies to the ground 13 deg
  const rampX = (BUS.ramp.x0 + BUS.ramp.x1) / 2 - BUS.cx, rampW = BUS.ramp.x1 - BUS.ramp.x0; const L1 = 0.5, L2 = BUS.ramp.len - L1;
  const pivot = new THREE.Group(); pivot.position.set(rampX, BUS.floorY, WN); root.add(pivot); pivot.name = 'farm62_busRamp';
  const seg = (L, c) => { const parts2 = [box(rampW, 0.04, L, 0, -0.02, -L / 2, c), box(0.04, 0.05, L, rampW / 2 - 0.02, 0.02, -L / 2, '#E8E4D8'), box(0.04, 0.05, L, -rampW / 2 + 0.02, 0.02, -L / 2, '#E8E4D8')]; for (let k = 1; k < 5; k++) parts2.push(box(rampW - 0.06, 0.012, 0.03, 0, 0.006, -L * k / 5, '#7A7468')); const m = new THREE.Mesh(mergeGeometries(parts2.map(withUV)), VCM); m.castShadow = true; m.receiveShadow = true; return m; };
  pivot.add(seg(L1, '#A8A296')); const pivot2 = new THREE.Group(); pivot2.position.set(0, 0, -L1); pivot.add(pivot2); pivot2.add(seg(L2, '#B4AE9F'));
  // ---- wheels: tyre, hub, cream hubcap; rotate about z by distance / radius; fender arcs
  const wheels = []; const wg = new THREE.CylinderGeometry(BUS.wheelR, BUS.wheelR, 0.18, 18); wg.rotateX(PI / 2); const tyre = paint(wg.toNonIndexed(), '#2A2C30');
  for (const [x, z] of [[1.05, -0.86], [1.05, 0.86], [-1.05, -0.86], [-1.05, 0.86]]) { const w = new THREE.Group(); w.position.set(x, BUS.wheelR, z); root.add(w); const hg = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 14); hg.rotateX(PI / 2); const sp = []; for (let k = 0; k < 5; k++) { const s = box(0.02, 0.26, 0.04, 0, 0, z < 0 ? -0.1 : 0.1, '#8A8E94'); s.rotateZ(k / 5 * PI); sp.push(s); } const wm = new THREE.Mesh(mergeGeometries([tyre.clone(), paint(hg.toNonIndexed(), '#C9CDD2'), ...sp].map(withUV)), VCM); wm.castShadow = true; wm.receiveShadow = true; w.add(wm); wheels.push(w);
    const fe = new THREE.TorusGeometry(BUS.wheelR + 0.05, 0.03, 6, 14, PI); fe.translate(x, BUS.wheelR, z); const fm = new THREE.Mesh(withUV(paint(fe.toNonIndexed(), CREAM)), VCM); fm.castShadow = true; root.add(fm); }
  // ---- exhaust puffs at the tail (0-0.6 settle, and again at the departure 206.6-208.3): soft sprites rising and fading
  const pm = new THREE.SpriteMaterial({ map: TEX.puffTex(), transparent: true, depthWrite: false, opacity: 0, color: '#E8EAEE', fog: true }); const puffs = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(pm.clone()); s.position.set(-1.8, 0.3, 0.45); root.add(s); s.visible = false; return s; });
  const floorBox = { name: 'busFloor', x0: BUS.cx - 1.7, z0: BUS.cz - 0.775, x1: BUS.cx + 1.7, z1: BUS.cz + 0.775, top: BUS.floorY };
  const support = [floorBox];
  // ground height: ramp surface is 0 at the foot z 6.15 and floorY at the sill z 6.975
  const rampH = (x, z) => { const r = BUS.ramp; if (x < r.x0 || x > r.x1 || z < r.zFoot || z > BUS.sill) return 0; return BUS.floorY * (z - r.zFoot) / (BUS.sill - r.zFoot); };
  function groundAt(x, z, t = 0) { const dx = drive(t).dx; const f = floorBox; let y = 0; if (x >= f.x0 + dx && x <= f.x1 + dx && z >= f.z0 && z <= f.z1) y = BUS.floorY; if (t < T0 && rampK(t) > 0.6) y = max(y, rampH(x, z)); return y; }
  function update(t) {
    const d = drive(t); root.position.x = BUS.cx + d.dx; for (const w of wheels) w.rotation.z = d.wheel;
    const dk = doorK(t); doorG.position.x = -BUS.doorSlide * dk;
    const rk = rampK(t); const e = smooth(rk); pivot.rotation.x = rad(90 - e * 103); pivot2.rotation.x = rad(168) * (1 - smooth(clamp(rk * 1.5)));
    const idle = 0.6 * (1 + 0.5 * sin(t * 2.0)); body.position.y = t < 0.6 ? 0.006 * sin(t * 40) * (1 - t / 0.6) : 0; void idle;
    const act = (u, i) => { const s = puffs[i]; if (u < 0 || u > 1) { s.visible = false; return; } s.visible = true; s.position.set(-1.8 - 0.5 * u, 0.3 + 0.35 * u, 0.45); s.scale.setScalar(0.14 + 0.5 * u); s.material.opacity = 0.5 * (1 - u) * smooth(u / 0.15); };
    for (let i = 0; i < 3; i++) act((t - 0.05 * i - 0.1) / 0.9, i); for (let i = 0; i < 3; i++) act((t - T0 - 0.25 * i) / 1.2, 3 + i);
  }
  update(0);
  return { group: root, BUS, doorK, rampK, doorGrip, drive, floorY: BUS.floorY, support, groundAt, rampH, update, wheels, door: doorG, ramp: pivot, handle: V(...BUS.handle) };
}
