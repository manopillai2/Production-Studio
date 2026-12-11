// Episode 51 v2 VILLAGE: the vehicles (bus, Nana's sled-truck, blue car, Postie's bike). Bodies are merged vertex-colour meshes; wheels are separate groups that turn by DISTANCE (angle = distance / radius,
// the angle comes from TwelveData2 busAt/truckAt/carAt/bikeAt). Body pitch = averaged over the wheelbase (data), heading smoothed (data). Front wheels steer by the path curvature (measured here, from the heading change).
import * as THREE from 'three';
import * as D from './TwelveData2.js';
import { Parts, std, rodMesh, setRod, V3, clamp, smooth, lerp, PI, sin, cos, abs, hypot, atan2, wrapPi, groundY } from './TwelveVillage2Kit.js';

const MAT = std({ roughness: 0.62 }); const MAT_GLASS = new THREE.MeshStandardMaterial({ color: '#cfe6f6', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false });
const MAT_LAMP = new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: new THREE.Color('#fff1d0'), emissiveIntensity: 0.0, roughness: 0.3, metalness: 0 });
const TYRE = '#33363f', HUB = '#eef0f5', RIM = '#c9ced9';

/** a wheel group (axis = local x): tyre, hub, spokes (so the turning is visible); radius r, width w, optional cleats */
function wheelGroup(r, w, o = {}) {
  const P = new Parts(); const g = new THREE.Group(); const rot = [0, 0, PI / 2];
  P.cyl(o.tyre || TYRE, r, r, w, [0, 0, 0], rot, 28); P.cyl(o.rim || RIM, r * 0.66, r * 0.66, w * 1.04, [0, 0, 0], rot, 24); P.cyl(o.hub || HUB, r * 0.22, r * 0.22, w * 1.12, [0, 0, 0], rot, 14);
  for (let i = 0; i < (o.spokes ?? 6); i++) { const a = i / (o.spokes ?? 6) * PI * 2; P.box(o.hub || HUB, w * 1.08, r * 0.12, r * 0.62, [0, sin(a) * r * 0.42, cos(a) * r * 0.42], [-a, 0, 0]); } // spokes seen as bars: they make the rotation readable
  if (o.cleats) for (let i = 0; i < o.cleats; i++) { const a = i / o.cleats * PI * 2; P.box(o.tyre || TYRE, w * 1.05, r * 0.1, r * 0.16, [0, sin(a) * r * 0.97, cos(a) * r * 0.97], [-a, 0, 0]); }
  g.add(P.mesh(MAT)); return g;
}
const mk = (P) => P.mesh(MAT);
const lamp = (P, color, pos, r) => P.sph(color, r, pos, [1, 1, 0.7]);

// ============================================================================ BUS: 3.6 x 1.9 x 1.6 (length, height, width); wheelbase 2.3, wheel r 0.3. Doors on BOTH sides: right (at +0.7 forward, the lay-by door) and left (at the middle, the E6 door).
export function makeBus() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); const L = 3.6, Wd = 1.6, Ht = 1.9, hw = Wd / 2 - 0.03; const P = new Parts(); const teal = '#4fb3ad', cream = '#f5efdf', red = '#e24b57', dark = '#2f3d54';
  // lower body and skirt, roof, upper band, window frames (glass is a separate transparent mesh)
  P.rbox(teal, 1.5, 0.78, L, 0.1, [0, 0.62, 0]); P.rbox(cream, 1.5, 0.78, L - 0.04, 0.12, [0, 1.38, 0]); P.rbox(cream, 1.56, 0.1, L + 0.02, 0.05, [0, 1.84, 0]); P.box(red, 1.52, 0.06, L + 0.01, [0, 1.0, 0]); P.rbox(dark, 1.46, 0.22, L - 0.1, 0.06, [0, 0.3, 0]);
  // pillars between windows on each side + front/back windscreen frames
  const winZ = [-1.28, -0.5, 0.28, 1.06]; for (const sx of [-1, 1]) { for (let i = 0; i <= 4; i++) { const z = -1.68 + i * 0.84 - 0.0; P.box(cream, 0.04, 0.72, 0.07, [sx * 0.77, 1.38, z * 1.0], [0, 0, 0]); } P.box(cream, 0.04, 0.06, L - 0.1, [sx * 0.77, 1.74, 0], [0, 0, 0]); P.box(cream, 0.04, 0.05, L - 0.1, [sx * 0.77, 1.03, 0]); }
  P.box(cream, 1.46, 0.07, 0.05, [0, 1.74, L / 2 - 0.01]); P.box(cream, 0.05, 0.72, 0.05, [0, 1.38, L / 2 - 0.01]); P.box(cream, 0.05, 0.72, 0.05, [0, 1.38, -L / 2 + 0.01]);
  // front: bumper, lamps, grille, destination board; back: bumper, lamps
  P.rbox('#ffffff', 1.52, 0.1, 0.08, 0.04, [0, 0.36, L / 2 + 0.01]); lamp(P, '#fff6dc', [-0.5, 0.62, L / 2 + 0.01], 0.1); lamp(P, '#fff6dc', [0.5, 0.62, L / 2 + 0.01], 0.1); P.rbox('#d9dee8', 0.5, 0.18, 0.04, 0.03, [0, 0.62, L / 2 + 0.012]); P.rbox(dark, 0.7, 0.18, 0.04, 0.03, [0, 1.78, L / 2 + 0.03]); P.rbox('#ffffff', 1.52, 0.1, 0.08, 0.04, [0, 0.36, -L / 2 - 0.01]); lamp(P, '#e85860', [-0.55, 0.7, -L / 2 - 0.01], 0.07); lamp(P, '#e85860', [0.55, 0.7, -L / 2 - 0.01], 0.07);
  // roof details: a little vent and a luggage-less rail; fender arches over the wheels (dark half-discs)
  P.rbox('#e8ecf3', 0.5, 0.06, 0.8, 0.03, [0, 1.92, -0.3]); for (const sx of [-1, 1]) for (const z of [-1.15, 1.15]) P.cyl(dark, 0.37, 0.37, 0.05, [sx * (hw - 0.0), 0.3, z], [0, 0, PI / 2], 24);
  // interior: floor, driver seat, steering wheel, dash, two bench seats (seen through the glass)
  const inner = new Parts(); inner.box('#d9dee8', 1.4, 0.05, L - 0.2, [0, 0.46, 0]); inner.rbox('#d86a78', 0.4, 0.34, 0.34, 0.05, [0.3, 0.7, 1.05]); inner.rbox('#d86a78', 0.4, 0.1, 0.34, 0.03, [0.3, 0.52, 1.05]);
  for (const z of [0.1, -0.7]) for (const sx of [-1, 1]) { inner.rbox('#9fcfe3', 0.38, 0.1, 0.42, 0.03, [sx * 0.5, 0.58, z]); inner.rbox('#9fcfe3', 0.38, 0.36, 0.08, 0.03, [sx * 0.5, 0.8, z - 0.2]); }
  inner.rbox(dark, 1.3, 0.28, 0.12, 0.04, [0, 0.82, 1.5]); body.add(mk(P)); body.add(mk(inner));
  const glass = new Parts(); for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -1.26 + i * 0.84 + 0.04; glass.box('#ffffff', 0.02, 0.62, 0.7, [sx * 0.74, 1.38, z]); } glass.box('#ffffff', 1.4, 0.62, 0.02, [0, 1.38, L / 2 - 0.02]); glass.box('#ffffff', 1.4, 0.62, 0.02, [0, 1.38, -L / 2 + 0.02]); const gm = new THREE.Mesh(glass.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, color: '#cfe6f6', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.3, depthWrite: false })); gm.renderOrder = 2; body.add(gm);
  // the two doors (sliding panels in front of the wall) and the fold-down steps
  const door = (sx, zc) => { const g = new THREE.Group(); const D1 = new Parts(); D1.rbox(teal, 0.04, 1.34, 0.72, 0.03, [0, 0.0, 0]); D1.box('#d9eef6', 0.05, 0.62, 0.58, [0, 0.38, 0]); D1.box(cream, 0.06, 0.06, 0.74, [0, 0.69, 0]); const m = mk(D1); g.add(m); g.position.set(sx * (hw + 0.02), 1.0, zc); return g; };
  const doorR = door(-1, 0.7); const doorL = door(1, 0.0); // right side of a bus heading +z is local -x
  body.add(doorR, doorL); const steps = [];
for (const [side, zc] of [[-1, 0.7], [1, 0.0]]) { const s2 = []; for (let k = 0; k < 2; k++) { const sp = new Parts(); sp.rbox('#c9ced9', 0.3, 0.05, 0.62, 0.02, [0, 0, 0]); sp.box('#eef0f5', 0.3, 0.012, 0.6, [0, 0.03, 0]); const m = mk(sp); m.castShadow = true; body.add(m); s2.push(m); } steps.push({ side, zc, m: s2 }); }
  // wheels: 4, axles at +-1.15 (wheelbase 2.3), r 0.3; front pair steers
  const wheels = []; for (const z of [1.15, -1.15]) for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * (hw - 0.04), 0.3, z); const w = wheelGroup(0.3, 0.14, { spokes: 6 }); piv.add(w); body.add(piv); wheels.push({ piv, w, front: z > 0, sx }); }
  // driver cab figure slot and door positions in bus-local coordinates
  const seat = [0.3, 0.7, 1.05]; const wheel = [0.3, 1.0, 1.28];
  const sw = new Parts(); sw.tor('#2f3d54', 0.13, 0.018, [0, 0, 0], [0, 0, 0]); const swm = mk(sw); swm.position.set(...wheel); swm.rotation.x = -0.7; body.add(swm);
  const lampGlow = []; // none: lamps are static colours
  root.userData = { seat, wheelPos: wheel, hw };
  return { root, body, wheels, doors: { R: doorR, L: doorL }, steps, seat, wheelPos: wheel, hw, L, Wd, Ht };
}
/** local door and step layout of the bus (z forward, x LEFT of the heading): right door at z +0.7 on the right (-x) side, left door at z 0.0 on the left (+x) side. Steps: nearest the body highest (0.32), outer 0.16 */
export const BUS_LOCAL = { R: { side: -1, z: 0.7 }, L: { side: 1, z: 0.0 }, hw: 0.77, floor: 0.48, step1: { out: 0.2, top: 0.32 }, step2: { out: 0.5, top: 0.16 } };
/** world position of a bus-local point (x left, y up, z forward) for a bus state b (heading h, pitch) */
export function busToWorld(b, lx, ly, lz) { const c = cos(b.h), s = sin(b.h); const cp = cos(-b.pitch), sp = sin(-b.pitch); const y1 = ly * cp - lz * sp, z1 = ly * sp + lz * cp; return [b.p[0] + lx * c + z1 * s, b.p[1] + y1, b.p[2] - lx * s + z1 * c]; }

export function updateBus(V, b, t) {
  const r = V.root; r.visible = !!b.vis; if (!b.vis) return;
  r.position.set(...b.p); r.rotation.set(0, b.h, 0, 'YXZ'); V.body.rotation.x = -b.pitch;
  const steer = steerOf((tt) => { const q = D.busAt(tt); return q.vis ? q.h : 0; }, (tt) => D.busAt(tt).speed || 0, t, D.BUS_WHEELBASE);
  for (const w of V.wheels) { w.w.rotation.x = b.wheel; w.piv.rotation.y = w.front ? steer : 0; }
  // doors: right door during the lay-by phases, left door at E6; the panel slides forward along the body 0.7 m
  const side = b.phase === 'parkedE6' ? 'L' : 'R'; const k = b.doorOpen || 0; for (const s of ['R', 'L']) { const d = V.doors[s]; const open = s === side ? k : 0; d.position.z = (s === 'R' ? 0.7 : 0.0) + 0.74 * open; }
  for (const st of V.steps) { const open = (st.side === -1 ? 'R' : 'L') === side ? k : 0; st.m.forEach((m, i) => { const out = i === 0 ? BUS_LOCAL.step1.out : BUS_LOCAL.step2.out; const top = i === 0 ? BUS_LOCAL.step1.top : BUS_LOCAL.step2.top; m.visible = open > 0.02; m.position.set(st.side * (BUS_LOCAL.hw + 0.14 + out * smooth(open) * 0.55 - (1 - smooth(open)) * 0.4), top - 0.03, st.zc); }); }
}
/** steering angle from the heading change per metre (finite difference of the data heading) */
export function steerOf(hFn, vFn, t, wb) { const d = 0.15; const h0 = hFn(t - d), h1 = hFn(t + d); const v = vFn(t); if (v < 0.05) return 0; const dh = wrapPi(h1 - h0) / (2 * d); return clamp(atan2(wb * dh, v), -0.55, 0.55); }

// ============================================================================ NANA'S SLED-TRUCK: 2.6 x 1.5 x 1.3 (length, height, width), red, ski front, cleated tyres, south door step 0.18
export function makeTruck() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); const L = 2.6, Wd = 1.3; const P = new Parts(); const red = '#e2505a', dark = '#3a3f4e', cream = '#f5efdf', wood = '#d9c29a';
  // chassis, cab (rear), bed (front half is the hood), ski front
  P.rbox('#59606e', 1.0, 0.16, L - 0.1, 0.05, [0, 0.4, 0]); P.rbox(red, 1.2, 0.5, 0.86, 0.1, [0, 0.72, -0.62]); P.rbox(red, 1.16, 0.6, 0.92, 0.12, [0, 1.0, 0.5]); P.rbox(red, 1.18, 0.34, 0.9, 0.1, [0, 0.65, 0.55]);
  P.rbox(cream, 1.1, 0.1, 0.84, 0.04, [0, 1.35, 0.52]); P.rbox('#c9373f', 1.2, 0.08, 0.9, 0.03, [0, 0.99, -0.6]);
  // cab windows frame (glass separate), rear cab wall, a bed floor and slatted sides at the back
  P.rbox(wood, 1.12, 0.05, 0.84, 0.02, [0, 0.76, -0.64]); for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) P.rbox(wood, 0.04, 0.14, 0.84, 0.01, [sx * 0.58, 0.82 + i * 0.1, -0.64]); P.rbox(wood, 1.16, 0.4, 0.04, 0.01, [0, 0.96, -1.06]);
  // roof lamp bar, headlights, radiator grille, mudguards
  for (const sx of [-1, 1]) { P.sph('#fff6dc', 0.09, [sx * 0.42, 0.72, 1.01], [1, 1, 0.55]); P.rbox('#e8ecf3', 0.22, 0.14, 0.04, 0.02, [sx * 0.36, 0.86, 1.0]); P.rbox(red, 0.26, 0.06, 0.4, 0.03, [sx * 0.55, 0.62, 0.9]); P.rbox(red, 0.26, 0.06, 0.4, 0.03, [sx * 0.55, 0.62, -0.6]); }
  P.rbox('#d9dee8', 0.5, 0.2, 0.04, 0.03, [0, 0.7, 1.02]); for (const y of [0.64, 0.7, 0.76]) P.box('#9aa3b4', 0.46, 0.012, 0.01, [0, y, 1.045]); P.rbox(dark, 0.7, 0.08, 0.05, 0.02, [0, 0.45, 1.15]);
  // skis at the front (two curved runners) and a tow hook
  for (const sx of [-1, 1]) { P.rbox('#aeb6c6', 0.1, 0.05, 0.95, 0.02, [sx * 0.46, 0.16, 1.15]); P.link('#aeb6c6', 0.03, [sx * 0.46, 0.17, 1.58], [sx * 0.46, 0.3, 1.5]); P.rbox('#aeb6c6', 0.04, 0.2, 0.05, 0.01, [sx * 0.46, 0.27, 0.95]); }
  const m = mk(P); body.add(m);
  const gl = new Parts(); gl.box('#ffffff', 1.0, 0.38, 0.02, [0, 1.12, 0.62 + 0.0]); const cabGlass = new Parts(); for (const sx of [-1, 1]) cabGlass.box('#ffffff', 0.02, 0.36, 0.7, [sx * 0.585, 1.18, -0.62]); cabGlass.box('#ffffff', 1.0, 0.36, 0.02, [0, 1.18, -0.2]); cabGlass.box('#ffffff', 1.0, 0.36, 0.02, [0, 1.18, -1.05]);
  const gm = new THREE.Mesh(cabGlass.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, color: '#cfe6f6', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.3, depthWrite: false })); gm.renderOrder = 2; body.add(gm);
  // cab interior: bench, wheel, dash (the seat is where Nana sits)
  const inn = new Parts(); inn.rbox('#e8d2a0', 0.9, 0.12, 0.5, 0.04, [0, 0.82, -0.62]); inn.rbox('#e8d2a0', 0.9, 0.42, 0.1, 0.04, [0, 1.02, -0.9]); inn.rbox(dark, 0.9, 0.2, 0.1, 0.03, [0, 1.0, -0.22]); body.add(mk(inn));
  // door on the SOUTH side (the left of a truck heading west = +x local): a panel with a handle and the 0.18 m step
  const doorP = new Parts(); doorP.rbox(red, 0.04, 0.56, 0.72, 0.03, [0, 0, 0]); doorP.rbox(cream, 0.05, 0.02, 0.1, 0.01, [0.0, 0.12, -0.24]); const doorM = mk(doorP); const door = new THREE.Group(); door.add(doorM); door.position.set(0.61, 0.96, -0.62); body.add(door);
  const stepP = new Parts(); stepP.rbox('#bfc6d4', 0.26, 0.05, 0.55, 0.02, [0, 0, 0]); const stepM = mk(stepP); stepM.position.set(0.82, 0.18, -0.62); body.add(stepM);
  const wheels = []; for (const z of [0.78, -0.74]) for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.55, 0.28, z); const w = wheelGroup(0.28, 0.2, { cleats: 12, spokes: 5 }); piv.add(w); body.add(piv); wheels.push({ piv, w, front: z > 0, sx }); }
  // a heart on the door and a scarf-coloured bobble on the cab roof
  body.position.z = 0.47; /* seat lands at local z -0.15 = NANA_TRUCK.seat x -10.45 */ return { root, body, wheels, door, stepM, L, Wd, seat: [0.0, 0.86, -0.15], doorLocal: { side: 1, z: -0.15, x: 0.62 } };
}
export const TRUCK_LOCAL = { door: { x: 0.62, z: -0.15 }, step: { x: 0.82, z: -0.15, top: 0.18 }, seat: [0.0, 0.88, -0.15] };
export function updateTruck(V, tr, t) {
  const r = V.root; r.position.set(...tr.p); r.rotation.set(0, tr.h, 0, 'YXZ'); V.body.rotation.x = -(tr.pitch || 0);
  const steer = steerOf((tt) => D.truckAt(tt).h, (tt) => D.truckAt(tt).speed || 0, t, D.TRUCK_WHEELBASE); for (const w of V.wheels) { w.w.rotation.x = tr.wheel || 0; w.piv.rotation.y = w.front ? steer : 0; }
  const k = tr.doorOpen || 0; V.door.rotation.y = -smooth(k) * 1.15; V.door.position.x = 0.61 + 0.2 * smooth(k) * 0.0;
}

// ============================================================================ THE BLUE CAR: 2.2 long x 1.1 wide x 0.9 high, wheels r 0.22, wheelbase 1.4
export function makeCar() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); const P = new Parts(); const blue = '#6fa8e8', cream = '#f5efdf', dark = '#3a4660';
  P.rbox(blue, 1.0, 0.36, 2.2, 0.14, [0, 0.4, 0]); P.rbox(blue, 0.92, 0.3, 1.1, 0.14, [0, 0.72, -0.1]); P.rbox('#ffffff', 1.02, 0.05, 2.0, 0.02, [0, 0.52, 0]); P.rbox(cream, 0.84, 0.05, 1.0, 0.02, [0, 0.89, -0.1]);
  for (const sx of [-1, 1]) for (const z of [1.1, -1.1]) P.cyl(dark, 0.26, 0.26, 0.05, [sx * 0.5, 0.24, z * 0.64], [0, 0, PI / 2], 22);
  P.rbox('#e8ecf3', 1.04, 0.08, 0.06, 0.03, [0, 0.27, 1.1]); P.rbox('#e8ecf3', 1.04, 0.08, 0.06, 0.03, [0, 0.27, -1.1]); for (const sx of [-1, 1]) { P.sph('#fff6dc', 0.075, [sx * 0.34, 0.45, 1.1], [1, 1, 0.55]); P.sph('#e85860', 0.055, [sx * 0.38, 0.46, -1.1], [1, 1, 0.55]); }
  P.rbox('#d9dee8', 0.4, 0.12, 0.04, 0.02, [0, 0.4, 1.11]); P.cyl('#9aa3b4', 0.015, 0.015, 0.25, [0.0, 0.93, -0.62], [0, 0, PI / 2], 6); P.rbox(dark, 0.3, 0.03, 0.07, 0.01, [0, 0.36, 1.12]);
  // doors lines and handles
  for (const sx of [-1, 1]) { P.box('#2f5a8e', 0.01, 0.3, 0.012, [sx * 0.505, 0.5, 0.1]); P.box('#f1f4fb', 0.015, 0.02, 0.09, [sx * 0.512, 0.58, 0.0]); }
  body.add(mk(P)); const inn = new Parts(); inn.rbox('#e8d2a0', 0.7, 0.1, 0.4, 0.03, [0, 0.52, -0.1]); inn.rbox('#e8d2a0', 0.7, 0.34, 0.08, 0.03, [0, 0.7, -0.34]); inn.rbox(dark, 0.7, 0.16, 0.1, 0.03, [0, 0.6, 0.38]); body.add(mk(inn));
  const gp = new Parts(); gp.box('#ffffff', 0.9, 0.26, 0.02, [0, 0.74, 0.46]); gp.box('#ffffff', 0.9, 0.26, 0.02, [0, 0.74, -0.66]); for (const sx of [-1, 1]) { gp.box('#ffffff', 0.02, 0.24, 0.42, [sx * 0.465, 0.74, 0.0]); gp.box('#ffffff', 0.02, 0.24, 0.36, [sx * 0.465, 0.74, -0.42]); }
  const gm = new THREE.Mesh(gp.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, color: '#d6ecfa', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.3, depthWrite: false })); gm.renderOrder = 2; body.add(gm);
  const sw = new Parts(); sw.tor(dark, 0.1, 0.014, [0, 0, 0], [0, 0, 0]); const swm = mk(sw); swm.position.set(0.0, 0.8, 0.28); swm.rotation.x = -0.9; body.add(swm);
  const wheels = []; for (const z of [0.7, -0.7]) for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.5, 0.22, z); const w = wheelGroup(0.22, 0.1, { spokes: 5 }); piv.add(w); body.add(piv); wheels.push({ piv, w, front: z > 0, sx }); }
  return { root, body, wheels, seat: [0.0, 0.6, -0.12], wheelPos: [0.0, 0.8, 0.28] };
}
export const CAR_LOCAL = { seat: [0.0, 0.5, -0.12], wheel: [0.0, 0.8, 0.28] };
export function updateCar(V, c, t) {
  const r = V.root; r.visible = !!c.vis; if (!c.vis) return; r.position.set(...c.p); r.rotation.set(0, c.h, 0, 'YXZ'); V.body.rotation.x = -(c.pitch || 0);
  const steer = steerOf((tt) => { const q = D.carAt(tt); return q.vis ? q.h : c.h; }, () => D.CAR_SPEED, t, D.CAR_WHEELBASE); for (const w of V.wheels) { w.w.rotation.x = c.wheel || 0; w.piv.rotation.y = w.front ? steer : 0; }
}

// ============================================================================ POSTIE'S BIKE: 1.6 long, wheels r 0.3 (axles +-0.5), crank 0.09 at (0, 0.28), saddle (0, 0.56, -0.22), bars (0, 0.8, 0.34)
export const BIKE = { axle: 0.5, r: 0.3, crank: { y: 0.28, z: 0.0, R: 0.09 }, saddle: { y: 0.56, z: -0.22 }, bars: { y: 0.82, z: 0.34, half: 0.16 }, legX: 0.1 };
export function makeBike() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); const P = new Parts(); const col = '#7fc4bd', dark = '#3a4660', B = BIKE;
  // frame tubes: seat tube, top tube, down tube, chain stays, seat stays, fork
  const A = (z, y) => [0, y, z]; const bb = A(B.crank.z, B.crank.y), st = A(B.saddle.z + 0.04, B.saddle.y - 0.06), ht = A(0.34, 0.74), rw = A(-B.axle, B.r), fw = A(B.axle, B.r);
  P.link(col, 0.017, bb, st); P.link(col, 0.017, st, ht); P.link(col, 0.017, bb, ht); P.link(col, 0.013, bb, rw); P.link(col, 0.013, st, rw); P.link('#9aa3b4', 0.014, ht, fw); P.link(dark, 0.016, ht, [0, B.bars.y, B.bars.z - 0.02]);
  P.rbox(dark, 0.09, 0.035, 0.24, 0.015, [0, B.saddle.y, B.saddle.z]); P.cyl('#9aa3b4', 0.01, 0.01, 0.1, [0, B.saddle.y - 0.05, B.saddle.z + 0.02]);
  P.cyl(dark, 0.011, 0.011, B.bars.half * 2, [0, B.bars.y, B.bars.z], [0, 0, PI / 2], 8); for (const sx of [-1, 1]) { P.cyl('#f1f4fb', 0.016, 0.016, 0.09, [sx * B.bars.half, B.bars.y, B.bars.z], [0, 0, PI / 2], 8); }
  // mudguards, lamp, bell, rear rack, basket on the front, kickstand
  for (const z of [-B.axle, B.axle]) P.tor(col, B.r + 0.03, 0.012, [0, B.r, z], [0, PI / 2, 0], PI * 0.8, [1, 1, 1]); P.sph('#fff6dc', 0.045, [0, 0.84, B.bars.z + 0.07], [1, 1, 0.7]); P.cyl('#e8c35a', 0.025, 0.025, 0.02, [0.13, 0.84, B.bars.z + 0.02], [0, 0, 0], 12); P.box(dark, 0.18, 0.015, 0.22, [0, 0.54, -0.55]); P.link(dark, 0.007, [0.07, 0.34, -0.4], [0.07, 0.54, -0.52]); P.link(dark, 0.007, [-0.07, 0.34, -0.4], [-0.07, 0.54, -0.52]);
  body.add(mk(P));
  const wheels = []; for (const z of [B.axle, -B.axle]) { const piv = new THREE.Group(); piv.position.set(0, B.r, z); const w = wheelGroup(B.r, 0.03, { tyre: '#3a3f4e', rim: '#e9edf5', hub: '#c9ced9', spokes: 12 }); piv.add(w); root.add(piv); wheels.push({ piv, w, front: z > 0 }); }
  // crank with two pedals: a group rotated by the crank angle; pedals counter-rotate to stay flat
  const crank = new THREE.Group(); crank.position.set(0, B.crank.y, B.crank.z); root.add(crank); const cp = new Parts(); cp.box('#9aa3b4', 0.02, 0.02, B.crank.R, [0, 0, 0]); const ped = []; const pedMeshes = [];
  for (const sx of [-1, 1]) { const g = new THREE.Group(); const pp = new Parts(); pp.rbox('#e8ecf3', 0.07, 0.015, 0.11, 0.005, [0, 0, 0]); g.add(mk(pp)); crank.add(g); ped.push({ g, sx }); const arm = new Parts(); arm.link('#9aa3b4', 0.009, [sx * 0.07, 0, 0], [sx * 0.07, 0, 0]); }
  const cr = new Parts(); cr.tor('#c9ced9', 0.05, 0.008, [0, 0, 0], [0, PI / 2, 0]); crank.add(mk(cr)); const arms = [rodMesh('#9aa3b4', 0.009), rodMesh('#9aa3b4', 0.009)]; arms.forEach((m) => crank.add(m));
  return { root, body, wheels, crank, ped, arms };
}
/** crank angle alpha (rad, forward pedalling: 0 = bottom, increasing goes backwards-up) -> pedal position in bike-local (x side, y, z) */
export const pedalLocal = (alpha, sx) => [sx * BIKE.legX, BIKE.crank.y - BIKE.crank.R * cos(alpha), BIKE.crank.z - BIKE.crank.R * sin(alpha)];
export function updateBike(V, k, t, pose) {
  // pose: { vis, p, h, pitch, wheel, crank, steer }
  const r = V.root; r.visible = !!pose.vis; if (!pose.vis) return; r.position.set(...pose.p); r.rotation.set(-(pose.pitch || 0), pose.h, 0, 'YXZ');
  for (const w of V.wheels) { w.w.rotation.x = pose.wheel || 0; w.piv.rotation.y = w.front ? (pose.steer || 0) : 0; }
  for (const [i, pd] of V.ped.entries()) { const a = (pose.crank || 0) + (pd.sx > 0 ? 0 : PI); const q = pedalLocal(a, pd.sx); const rel = [q[0], q[1] - BIKE.crank.y, q[2] - BIKE.crank.z]; pd.g.position.set(...rel); setRod(V.arms[i], [pd.sx * 0.05, 0, 0], [rel[0] - pd.sx * 0.0, rel[1], rel[2]]); }
}
