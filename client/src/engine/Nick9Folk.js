// Episode 52 v2 "Jolly Old Saint Nicholas": village vehicles and snowmen, code-built (self-contained, three.js + RoundedBoxGeometry only).
// buildBike() Pip's bicycle, buildCar() Grandpa Tom's little red car, buildSnowman(opts). API: projects/ep52-jolly-old-saint-nicholas/v2/folk-notes.md
// Conventions (all three): origin on the ground, y up, metres, FORWARD = local +z, local +x = the LEFT of someone facing forward.
// To drive along world heading h (rad, direction (sin h, 0, cos h)): group.rotation.y = h. Heading -x (west) is h = -PI/2.
// Each builder returns { group, update(distanceOrT, opts), anchors, ... }. Materials are matte (metalness 0, no names with gold/brass/iron/buckle).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, min, max, sqrt, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const clamp01 = (k) => max(0, min(1, k));
const sstep = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
function put(parent, mesh, pos = [0, 0, 0], cast = true) { mesh.position.set(...pos); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
const group = (parent, pos = [0, 0, 0], ry = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; };
const ball = (parent, mat, r, pos, scale = [1, 1, 1]) => { const m = put(parent, new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat), pos); m.scale.set(...scale); return m; };
const cyl = (parent, mat, r1, r2, h, pos, sides = 20) => put(parent, new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sides), mat), pos);
const rbox = (parent, mat, size, pos, r = 0.01) => put(parent, new THREE.Mesh(new RoundedBoxGeometry(size[0], size[1], size[2], 3, min(r, min(...size) / 2 - 0.0005)), mat), pos);
const torus = (parent, mat, R, t, pos, arc = PI * 2) => put(parent, new THREE.Mesh(new THREE.TorusGeometry(R, t, 8, 36, arc), mat), pos);
/** soft capsule between two points (arrays), radius r */
function soft(parent, mat, a, b, r) {
  const A = V(...a); const B = V(...b); const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, max(0.0001, len - 2 * r), 6, 12), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const tubePath = (parent, mat, pts, r, seg = 24) => put(parent, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 8, false), mat));
function lumpy(radius, seed, detail = 3, amp = 0.06) {
  let g = new THREE.IcosahedronGeometry(radius, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4);   // shared vertices = smooth shading
  const p = g.attributes.position; const r = rnd(seed); const a = r() * 9; const b = r() * 9;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); const k = 1 + amp * sin(v.x / radius * 3.1 + a) * sin(v.z / radius * 2.7 + b) + amp * 0.45 * sin(v.y / radius * 5 + a + v.x / radius * 4); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}
const anchor = (parent, pos, name) => { const o = new THREE.Object3D(); o.position.set(...pos); o.name = name; parent.add(o); return o; };

// ====================================================================================================
// BIKE: Pip's cartoon bicycle, walked beside her (the postbag is on Pip; the bike has a front basket with parcels and a bell)
// origin = ground point under the bottom bracket (midway between the wheels). Wheelbase 1.04 (wheels at z -0.52 and +0.52), wheel radius 0.30, grips at y 0.85, saddle y 0.86, length 1.64, width 0.56.
// update(distance, opts): distance = metres rolled forward since the start (wheels turn by distance / 0.30 rad; can be negative);
//   opts: steer (rad, + turns the bars to the left), kickstand (0/1 or bool: stand down + leans 0.10 rad to the left), bell (0..1 phase of one ring: the bell shakes and a tiny hop), basket (bool, default true)
// anchors (Object3D, use .getWorldPosition): gripL (+x side) and gripR (-x side) = centre of each rubber grip, they follow the steering.
//   Pip walks on the bike's left (+x) side holding gripL; on the right side use gripR. Also: bell, basket, saddle, handlebar (centre), frontAxle, rearAxle.
// ====================================================================================================
export function buildBike() {
  const root = new THREE.Group(); const body = group(root);
  const frame = std('#d9453a', { roughness: 0.55 }); const cream = std('#f4ecd8', { roughness: 0.6 }); const tyre = std('#2e2f35', { roughness: 0.95 });
  const rubber = std('#6a3a2a', { roughness: 0.9 }); const saddleM = std('#8a4f2e', { roughness: 0.75 }); const dark = std('#4a4a52', { roughness: 0.8 });
  const bellM = std('#aebfd0', { roughness: 0.5 }); const wick = std('#c99a5a', { roughness: 0.95 }); const wick2 = std('#b5834a', { roughness: 0.95 });
  const kraft = std('#c9a272', { roughness: 0.95 }); const stringM = std('#d4402f', { roughness: 0.8 }); const paper = std('#f6f1e4', { roughness: 0.9 });
  const WR = 0.30; const AX = 0.52;
  // ---- wheels: tyre, cream rim, 12 spokes, hub. spin group rotates about x
  const wheelSpin = [];
  const makeWheel = (parent, pos) => {
    const g = group(parent, pos); const spin = group(g); wheelSpin.push(spin);
    torus(spin, tyre, WR - 0.026, 0.026, [0, 0, 0]).rotation.y = PI / 2;
    torus(spin, cream, WR - 0.054, 0.008, [0, 0, 0]).rotation.y = PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const sp = rbox(spin, cream, [0.004, WR - 0.07, 0.004], [0, 0, 0], 0.0015); sp.geometry.translate(0, (WR - 0.07) / 2, 0); sp.rotation.x = a; }
    cyl(spin, frame, 0.022, 0.022, 0.07, [0, 0, 0]).rotation.z = PI / 2;
    return g;
  };
  const rear = makeWheel(body, [0, WR, -AX]);
  // reflector / fixed pieces on the wheels (do not spin): small red ball on the rear mudguard end
  const guard = (parent, y, z, len = 0.075) => {
    const geo = new THREE.CylinderGeometry(WR + 0.02, WR + 0.02, len, 28, 1, true, PI / 2 - 1.25, 2.5); geo.rotateZ(PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#d9453a', roughness: 0.55, metalness: 0, side: THREE.DoubleSide })); m.position.set(0, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  guard(body, WR, -AX);
  ball(body, std('#e23a3a', { roughness: 0.4 }), 0.016, [0, 0.46, -AX - 0.36], [1, 1, 0.6]);
  // ---- frame: step-through tube, seat tube, stays, rear rack, chainring, cranks, pedals
  const BB = [0, 0.32, 0.0]; const seatTop = [0, 0.80, -0.17]; const head = [0, 0.74, 0.36];
  tubePath(body, frame, [head, [0, 0.60, 0.27], [0, 0.46, 0.12], [0, 0.37, 0.0]], 0.019);
  soft(body, frame, BB, seatTop, 0.019);
  for (const sx of [-1, 1]) {
    soft(body, frame, BB, [sx * 0.06, WR, -AX], 0.012);                     // chain stay
    soft(body, frame, [0, 0.70, -0.15], [sx * 0.055, WR + 0.02, -AX], 0.011); // seat stay
  }
  soft(body, frame, [0, 0.77, -0.16], [0, 0.88, -0.20], 0.014);               // seat post
  const sad = ball(body, saddleM, 0.07, [0, 0.905, -0.20], [1.0, 0.45, 1.7]); sad.rotation.x = -0.08;
  ball(body, saddleM, 0.045, [0, 0.915, -0.30], [1.0, 0.5, 1.0]);
  const rack = rbox(body, dark, [0.20, 0.014, 0.30], [0, 0.58, -AX - 0.04], 0.006); void rack;
  for (const sx of [-1, 1]) soft(body, dark, [sx * 0.085, 0.575, -AX - 0.05], [sx * 0.055, WR + 0.03, -AX], 0.006);
  const ring = cyl(body, cream, 0.085, 0.085, 0.012, [0.045, 0.32, 0.0]); ring.rotation.z = PI / 2;
  const crank = group(body, [0.06, 0.32, 0.0]); crank.rotation.x = 0.5;
  soft(crank, dark, [0, 0, 0], [0, -0.17, 0], 0.012); soft(crank, dark, [-0.12, 0, 0], [-0.12, 0.17, 0], 0.012);
  rbox(crank, rubber, [0.08, 0.02, 0.1], [0.012, -0.17, 0.0], 0.006); rbox(crank, rubber, [0.08, 0.02, 0.1], [-0.132, 0.17, 0.0], 0.006);
  // ---- steering group: pivot at the front axle, axis leaning back 20 degrees from vertical
  const axis = V(0, cos(0.35), -sin(0.35)).normalize();
  const steer = group(body, [0, WR, AX]);
  const frontG = new THREE.Group(); steer.add(frontG);                              // spin + fork (rest orientation)
  const fw = makeWheel(frontG, [0, 0, 0]); void fw;
  for (const sx of [-1, 1]) soft(frontG, frame, [sx * 0.05, 0, 0], [sx * 0.03, 0.56 * axis.y, 0.56 * axis.z], 0.013);
  soft(frontG, frame, [0, 0.50 * axis.y, 0.50 * axis.z], [0, 0.60 * axis.y + 0.02, 0.60 * axis.z - 0.01], 0.021);   // head tube top
  soft(frontG, frame, [0, 0.56, -0.20], [0, 0.57, -0.205], 0.018);
  // handlebar: swept-back bar with grips
  const barPts = (sx) => [[0, 0.57, -0.205], [sx * 0.12, 0.575, -0.20], [sx * 0.21, 0.57, -0.235], [sx * 0.255, 0.555, -0.30]];
  for (const sx of [-1, 1]) { tubePath(frontG, dark, barPts(sx), 0.0095, 18); const gr = cyl(frontG, rubber, 0.0185, 0.0185, 0.10, [sx * 0.262, 0.55, -0.305]); gr.rotation.set(0, 0, PI / 2); ball(frontG, rubber, 0.0185, [sx * 0.312, 0.55, -0.305]); }
  // bell
  const bell = group(frontG, [0.10, 0.60, -0.20]);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 12, 0, PI * 2, 0, PI / 2), bellM); dome.castShadow = true; bell.add(dome);
  cyl(bell, bellM, 0.037, 0.037, 0.008, [0, 0.0, 0]); ball(bell, dark, 0.008, [0, 0.038, 0]);
  const striker = soft(bell, dark, [0.03, 0.01, 0.0], [0.052, 0.012, 0.0], 0.005); void striker;
  // front mudguard (turns with the fork) and a round white lamp
  guard(frontG, 0, 0);
  const lamp = ball(frontG, std('#fff8e8', { roughness: 0.4, emissive: '#fff4d6', emissiveIntensity: 0.25 }), 0.034, [0, 0.62, 0.05], [1, 1, 0.8]); void lamp;
  // front basket with parcels
  const basket = group(frontG, [0, 0.60, 0.07]);
  rbox(basket, wick2, [0.34, 0.012, 0.26], [0, -0.035, 0], 0.004);
  for (const [w, d, x, z] of [[0.34, 0.012, 0, 0.13], [0.34, 0.012, 0, -0.13], [0.012, 0.26, 0.17, 0], [0.012, 0.26, -0.17, 0]]) {
    for (let r = 0; r < 2; r++) rbox(basket, r % 2 ? wick : wick2, [w, 0.032, d], [x, -0.015 + r * 0.04, z], 0.006);
  }
  rbox(basket, wick, [0.36, 0.014, 0.014], [0, 0.07, 0.13], 0.005); rbox(basket, wick, [0.36, 0.014, 0.014], [0, 0.07, -0.13], 0.005);
  const parcel = rbox(basket, kraft, [0.17, 0.11, 0.15], [-0.05, 0.045, 0.0], 0.012); parcel.rotation.y = 0.2;
  rbox(basket, stringM, [0.175, 0.116, 0.012], [-0.05, 0.045, 0.0], 0.004).rotation.y = 0.2; rbox(basket, stringM, [0.012, 0.116, 0.155], [-0.05, 0.045, 0.0], 0.004).rotation.y = 0.2;
  const parcel2 = rbox(basket, kraft, [0.11, 0.07, 0.1], [0.085, 0.025, 0.03], 0.01); parcel2.rotation.y = -0.4;
  for (let i = 0; i < 3; i++) { const l = rbox(basket, paper, [0.12, 0.004, 0.075], [0.06 + 0.004 * i, 0.085 + 0.005 * i, -0.04], 0.001); l.rotation.y = 0.2 * i - 0.2; }
  // kickstand: leg hangs from a pivot behind the cranks on the left; rotation.x -0.25 = down, -1.45 = tucked along the chain stay
  const stand = group(body, [0.10, 0.28, -0.24]);
  soft(stand, dark, [0, 0, 0], [0, -0.28, 0], 0.01); rbox(stand, rubber, [0.05, 0.016, 0.05], [0, -0.285, 0], 0.005);
  // anchors
  const anchors = {
    gripL: anchor(frontG, [0.262, 0.55, -0.305], 'gripL'), gripR: anchor(frontG, [-0.262, 0.55, -0.305], 'gripR'), bell: anchor(bell, [0, 0.03, 0], 'bell'),
    basket: anchor(basket, [0, 0.05, 0], 'basket'), saddle: anchor(body, [0, 0.93, -0.20], 'saddle'), handlebar: anchor(frontG, [0, 0.57, -0.205], 'handlebar'),
    frontAxle: anchor(steer, [0, 0, 0], 'frontAxle'), rearAxle: anchor(body, [0, WR, -AX], 'rearAxle'),
  };
  const api = {
    group: root, wheelRadius: WR, wheelbase: 2 * AX, length: 1.64, width: 0.56, gripHeight: 0.85, anchors,
    update(distance = 0, opts = {}) {
      const a = distance / WR; for (const s of wheelSpin) s.rotation.x = a;
      steer.quaternion.setFromAxisAngle(axis, opts.steer || 0);
      const ks = opts.kickstand === true ? 1 : (+opts.kickstand || 0); stand.rotation.x = -1.45 + (1.45 - 0.25) * sstep(ks);
      body.rotation.z = -0.10 * sstep(ks);
      const bk = clamp01(opts.bell || 0); bell.rotation.z = sin(bk * PI * 9) * 0.35 * (1 - bk) * (bk > 0 ? 1 : 0); bell.position.y = 0.60 + 0.004 * sin(bk * PI * 9) * (bk > 0 ? 1 : 0);
      basket.visible = opts.basket !== false;
      return api;
    },
  };
  api.update(0, {});
  return api;
}

// ====================================================================================================
// CAR: Grandpa Tom's little round red car (toy-like: rounded boxes). Hollow cabin so Tom is seen through the windows.
// origin = ground under the centre of the car; body 2.50 long (z -1.25..1.25, 2.8 with bumpers), 1.46 wide (1.62 over the wheels), roof at 1.60 (1.68 with the roof edge); wheel radius 0.27. Tall enough for Tom (1.42 m, cap) seated: hips on the seat, head top about 1.52.
// update(distance, opts): distance = metres driven forward (wheels roll distance / 0.27), opts: steer (rad, front wheels + steering wheel),
//   lights (bool or 0..1: headlights glow near-white, brake lights stay dim), door (0..1 driver's door opens outward, left = +x side), snowRoof (0..1 layer of snow on roof, bonnet, boot),
//   snowScreen (0..1 snow on the windscreen; 1 = covered, lower it to wipe it clear from right to left), brake (0..1 tail lights bright)
// anchors: driverSeat (top of the seat cushion, x +0.32, y 0.38, z -0.20: Tom's hip joint goes about 0.06 above it, thighs forward), driverEye (eye point 1.25 m, z -0.10), steeringWheel (centre), doorHandle (outer handle on the door),
//   doorHinge (front edge of the door, vertical hinge), doorStep (ground point one step outside the door, x +1.05 for the character to stand at), headlightL/R, roofTop (centre of the snow), windscreen (centre), frontMark (bumper centre), exhaust (rear low, for a puff).
// ====================================================================================================
export function buildCar() {
  const root = new THREE.Group(); const body = group(root);
  const red = std('#d8352f', { roughness: 0.5 }); const red2 = std('#b92a26', { roughness: 0.55 }); const cream = std('#f6efdc', { roughness: 0.6 }); const tyre = std('#2c2c30', { roughness: 0.95 });
  const glass = std('#bcd8ea', { roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }); const dark = std('#4a3a34', { roughness: 0.85 });
  const seatM = std('#e7d6ae', { roughness: 0.9 }); const seatD = std('#c9b27d', { roughness: 0.9 }); const snowM = std('#f7fbff', { roughness: 0.95 }); const grey = std('#7d7f86', { roughness: 0.8 });
  const lightM = std('#fffdf5', { roughness: 0.3, emissive: '#fffbea', emissiveIntensity: 0.0 }); const tailM = std('#e0463e', { roughness: 0.4, emissive: '#ff4a40', emissiveIntensity: 0.0 });
  const WR = 0.27; const HW = 0.73;           // wheel radius, outer half width of the body walls
  // floor tub: floor, bonnet block, boot block, side walls to the belt line (y 0.80), rear bulkhead + front bulkhead (dashboard)
  rbox(body, red2, [1.46, 0.07, 2.50], [0, 0.26, 0], 0.03);
  rbox(body, red, [1.46, 0.50, 0.86], [0, 0.55, 0.82], 0.2);                       // bonnet block
  rbox(body, red, [1.46, 0.56, 0.64], [0, 0.55, -0.93], 0.2);                       // boot block
  const wallH = 0.52; const wallY = 0.54;
  rbox(body, red, [0.07, wallH, 0.62], [-0.695, wallY, 0.0], 0.03);                // right wall (-x) pieces
  rbox(body, red, [0.07, wallH, 0.62], [-0.695, wallY, -0.62], 0.03); rbox(body, red, [0.07, wallH, 0.62], [-0.695, wallY, 0.62], 0.03);
  rbox(body, red, [0.07, wallH, 0.34], [0.695, wallY, 0.78], 0.03); rbox(body, red, [0.07, wallH, 0.34], [0.695, wallY, -0.78], 0.03);   // left wall front and rear pieces
  rbox(body, red, [1.46, 0.46, 0.08], [0, 0.55, -0.50], 0.03);                      // rear seat panel
  // pillars + roof (cabin y 0.80..1.34)
  const roofY = 1.60; const CZ0 = -0.50; const CZ1 = 0.50; const beltY = 0.80; const topY = roofY - 0.045; const winMid = (beltY + topY) / 2; const winH = topY - beltY - 0.02;
  for (const sx of [-1, 1]) for (const [z, th] of [[CZ1 - 0.02, 0.07], [CZ0 + 0.04, 0.11]]) { const p = rbox(body, red, [0.07, roofY - 0.78, th], [sx * 0.64, (roofY + 0.78) / 2, z], 0.02); p.rotation.x = z > 0 ? -0.18 : 0.0; }
  rbox(body, red, [1.42, 0.09, 1.16], [0, roofY, -0.0], 0.04);                        // roof
  for (const sx of [-1, 1]) rbox(body, red, [0.07, 0.07, 1.04], [sx * 0.64, roofY - 0.03, 0.0], 0.03);
  rbox(body, red, [1.24, 0.07, 0.07], [0, roofY - 0.03, 0.54], 0.03);
  // glass: windscreen (leaning), rear window, side windows (left window lives on the door)
  const ws = rbox(body, glass, [1.20, winH, 0.012], [0, winMid, 0.535], 0.004); ws.rotation.x = -0.18; ws.castShadow = false;
  rbox(body, glass, [1.20, winH - 0.04, 0.012], [0, winMid, -0.52], 0.004).castShadow = false;
  rbox(body, glass, [0.012, winH, 1.0], [-0.65, winMid, 0.0], 0.004).castShadow = false;
  // door (left, +x): hinge at the front edge z +0.31, free edge toward -z
  const DY = 0.52; const dl = (yw) => yw - DY;          // world height -> door-local height
  const doorPivot = group(body, [0.73, DY, 0.31]); const door = group(doorPivot);
  rbox(door, red, [0.06, 0.52, 0.80], [0, dl(0.54), -0.40], 0.03);
  rbox(door, red, [0.05, 0.05, 0.80], [0, dl(beltY), -0.40], 0.02);                  // belt rail
  rbox(door, red, [0.05, topY - beltY, 0.06], [0, dl(winMid), -0.78], 0.02);          // rear window post
  rbox(door, red, [0.05, topY - beltY, 0.05], [0, dl(winMid), -0.03], 0.02);          // front window post
  rbox(door, red, [0.05, 0.05, 0.80], [0, dl(topY), -0.40], 0.02);                    // top rail
  rbox(door, glass, [0.012, winH, 0.72], [-0.01, dl(winMid), -0.40], 0.004).castShadow = false;
  ball(door, cream, 0.03, [0.045, dl(0.70), -0.66], [0.6, 0.6, 1.4]);                // handle
  const mirrorG = group(door, [0.04, dl(0.98), -0.04]); soft(mirrorG, grey, [0, 0, 0], [0.06, 0.04, 0.02], 0.008); ball(mirrorG, red, 0.04, [0.08, 0.05, 0.02], [0.5, 1, 1]);
  // trim: bumpers, grille, plate
  rbox(body, cream, [1.56, 0.13, 0.15], [0, 0.34, 1.31], 0.06); rbox(body, cream, [1.56, 0.13, 0.15], [0, 0.34, -1.31], 0.06);
  rbox(body, dark, [0.62, 0.20, 0.03], [0, 0.56, 1.255], 0.012);
  for (let i = 0; i < 4; i++) rbox(body, cream, [0.56, 0.018, 0.02], [0, 0.49 + i * 0.05, 1.265], 0.006);
  rbox(body, cream, [0.30, 0.09, 0.012], [0, 0.34, 1.395], 0.005);                   // number plate (blank)
  const headL = []; for (const sx of [-1, 1]) { const h = cyl(body, lightM, 0.115, 0.115, 0.07, [sx * 0.49, 0.62, 1.245]); h.rotation.x = PI / 2; torus(body, cream, 0.12, 0.014, [sx * 0.49, 0.62, 1.255]); headL.push(h); }
  const tailL = []; for (const sx of [-1, 1]) { const t = rbox(body, tailM, [0.14, 0.09, 0.03], [sx * 0.55, 0.62, -1.255], 0.03); tailL.push(t); }
  // fenders: half-shell over each wheel in body red, wheels sit slightly outside the body
  const wheelSpin = []; const steerG = []; const wheels = [];
  const fender = (x, z) => {
    const geo = new THREE.CylinderGeometry(WR + 0.05, WR + 0.05, 0.22, 28, 1, true, PI / 2 - 1.35, 2.7); geo.rotateZ(PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#d8352f', roughness: 0.5, metalness: 0, side: THREE.DoubleSide })); m.position.set(x, WR, z); m.castShadow = true; m.receiveShadow = true; body.add(m);
  };
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = sx * 0.69; const z = sz * 0.83; fender(x, z);
    const pivot = group(body, [x, WR, z]); const spin = group(pivot); wheelSpin.push(spin); if (sz > 0) steerG.push(pivot); wheels.push(pivot);
    cyl(spin, tyre, WR, WR, 0.17, [0, 0, 0], 28).rotation.z = PI / 2;
    cyl(spin, cream, WR - 0.07, WR - 0.07, 0.178, [0, 0, 0], 24).rotation.z = PI / 2;
    cyl(spin, red2, 0.07, 0.07, 0.19, [sx * 0.002, 0, 0], 18).rotation.z = PI / 2;
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; ball(spin, cream, 0.018, [sx * 0.092, sin(a) * 0.12, cos(a) * 0.12], [0.5, 1, 1]); }
  }
  // interior: seats, dashboard, steering wheel (turns), rear bench
  const seat = (x) => { rbox(body, seatM, [0.44, 0.10, 0.46], [x, 0.33, -0.20], 0.045); rbox(body, seatM, [0.44, 0.56, 0.11], [x, 0.66, -0.43], 0.05); rbox(body, seatD, [0.34, 0.12, 0.05], [x, 1.0, -0.43], 0.025); };
  seat(0.32); seat(-0.32);
  rbox(body, seatM, [1.3, 0.12, 0.34], [0, 0.36, -0.70], 0.05);
  rbox(body, dark, [1.26, 0.20, 0.20], [0, 0.80, 0.42], 0.06);
  const sw = group(body, [0.32, 0.88, 0.24]); sw.rotation.x = -0.9; const swRing = group(sw);
  torus(swRing, dark, 0.17, 0.018, [0, 0, 0]); soft(swRing, dark, [-0.17, 0, 0], [0.17, 0, 0], 0.012); soft(swRing, dark, [0, 0, 0], [0, -0.17, 0], 0.012);
  soft(body, dark, [0.32, 0.76, 0.33], [0.32, 0.88, 0.24], 0.022);
  // roof snow, bonnet snow, windscreen snow (all hidden until used)
  const snow = group(body); snow.visible = false;
  const rs = rbox(snow, snowM, [1.48, 0.16, 1.22], [0, roofY + 0.10, 0.0], 0.075); void rs;
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(lumpy(0.14, 20 + i, 3), snowM); l.position.set(-0.55 + i * 0.18, roofY + 0.16, -0.35 + ((i * 37) % 5) * 0.17); l.scale.set(1, 0.45, 1); l.castShadow = true; snow.add(l); }
  const bn = rbox(snow, snowM, [1.34, 0.08, 0.70], [0, 0.82, 0.86], 0.04); void bn; rbox(snow, snowM, [1.34, 0.08, 0.50], [0, 0.85, -0.95], 0.04);
  const scrPivot = group(body, [-0.60, winMid, 0.545]); scrPivot.rotation.x = -0.18; scrPivot.visible = false;   // pivot on the right edge; scale.x shrinks it away to the right
  const scr = rbox(scrPivot, snowM, [1.20, winH, 0.03], [0.60, 0, 0.012], 0.012); void scr;
  const anchors = {
    driverSeat: anchor(body, [0.32, 0.38, -0.20], 'driverSeat'), driverEye: anchor(body, [0.32, 1.25, -0.10], 'driverEye'), steeringWheel: anchor(sw, [0, 0, 0], 'steeringWheel'),
    doorHandle: anchor(door, [0.07, dl(0.70), -0.66], 'doorHandle'), doorHinge: anchor(doorPivot, [0, 0, 0], 'doorHinge'), doorStep: anchor(body, [1.05, 0, -0.10], 'doorStep'),
    headlightL: anchor(body, [0.49, 0.62, 1.30], 'headlightL'), headlightR: anchor(body, [-0.49, 0.62, 1.30], 'headlightR'), roofTop: anchor(body, [0, roofY + 0.2, 0], 'roofTop'),
    windscreen: anchor(body, [0, winMid, 0.55], 'windscreen'), frontMark: anchor(body, [0, 0.34, 1.40], 'frontMark'), exhaust: anchor(body, [-0.45, 0.30, -1.40], 'exhaust'),
  };
  const api = {
    group: root, wheelRadius: WR, length: 2.8, width: 1.62, height: 1.68, anchors, door, snow,
    update(distance = 0, opts = {}) {
      const a = distance / WR; for (const s of wheelSpin) s.rotation.x = a;
      const st = opts.steer || 0; for (const p of steerG) p.rotation.y = st; swRing.rotation.z = -st * 4;
      const L = opts.lights === true ? 1 : (+opts.lights || 0); for (const h of headL) h.material.emissiveIntensity = 1.6 * L; lightM.emissiveIntensity = 1.6 * L;
      const br = opts.brake === true ? 1 : (+opts.brake || 0); tailM.emissiveIntensity = 0.15 * L + 1.2 * br;
      doorPivot.rotation.y = -1.25 * sstep(opts.door || 0);
      const sr = clamp01(opts.snowRoof || 0); snow.visible = sr > 0.01; snow.scale.set(1, max(0.01, sr), 1);
      const sc = clamp01(opts.snowScreen || 0); scrPivot.visible = sc > 0.01; scrPivot.scale.x = max(0.001, sc);
      return api;
    },
  };
  api.update(0, {});
  return api;
}

// ====================================================================================================
// SNOWMAN: three soft lumpy balls, coal eyes and smile, carrot nose, knitted scarf with a tail, bobble hat or top hat, two stick arms with twigs.
// buildSnowman(opts): opts.scale (1 = 1.64 m tall with the bobble hat, 1.43 m wide over the stick arms), opts.hat 'bobble' (default) | 'top', opts.scarf colour, opts.seed. Faces +z. origin = ground under the centre.
// update(t, opts): t = seconds; the scarf tail and the stick arms sway very slightly in the wind; opts.wind (0..1, default 0.6), opts.melt (0..1 shrinks and sinks it a little, default 0).
// anchors: head (centre), nose (tip of the carrot, world look-at target), hatTop, armL (+x hand/twig tip), armR, belly (front of the middle ball, for a hug), base.
// ====================================================================================================
export function buildSnowman(o = {}) {
  const sc = (o.scale ?? 1) * 0.86; const hat = o.hat ?? 'bobble'; const seed = o.seed ?? 5;
  const root = new THREE.Group(); const g = group(root); g.scale.setScalar(sc);
  const snow = std('#f8fbff', { roughness: 0.97 }); const coal = std('#26262c', { roughness: 0.6 }); const orange = std('#f08a24', { roughness: 0.65 }); const wood = std('#6e4a30', { roughness: 0.95 });
  const scarfM = std(o.scarf ?? '#d84a3a', { roughness: 0.95 }); const scarfW = std('#f6efe0', { roughness: 0.95 }); const hatRed = std('#3f78c4', { roughness: 0.9 }); const hatW = std('#fbf6ec', { roughness: 0.95 }); const topM = std('#2d2d33', { roughness: 0.8 });
  const pieces = group(g); const r = rnd(seed);
  const addSnow = (radius, y, s) => { const m = put(pieces, new THREE.Mesh(lumpy(radius, s, 3), snow), [0, y, 0]); m.scale.set(1, 0.96, 1); return m; };
  addSnow(0.46, 0.43, seed + 1); addSnow(0.34, 1.0, seed + 2); const headMesh = addSnow(0.25, 1.46, seed + 3);
  const hy = 1.46;
  // face
  for (const sx of [-1, 1]) { ball(g, coal, 0.036, [sx * 0.09, hy + 0.06, 0.215], [1, 1.1, 0.6]); ball(g, std('#ffffff', { roughness: 0.3 }), 0.01, [sx * 0.082, hy + 0.076, 0.239]); }
  for (let i = 0; i < 7; i++) { const a = -PI * 0.78 + i / 6 * PI * 0.56; ball(g, coal, 0.0145, [sin(a) * 0.11, hy - 0.075 + (1 - cos(a)) * 0.05 - 0.02, 0.206 + cos(a) * 0.02], [1, 1, 0.6]); }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.2, 18), orange); nose.rotation.x = PI / 2; nose.position.set(0, hy - 0.005, 0.32); nose.castShadow = true; g.add(nose);
  for (let i = 0; i < 3; i++) { const t = torus(g, std('#d9731a', { roughness: 0.7 }), 0.028 - i * 0.007, 0.002, [0, hy - 0.005, 0.27 + i * 0.045]); void t; }
  // buttons
  for (let i = 0; i < 3; i++) ball(g, coal, 0.027, [0, 1.12 - i * 0.14, 0.325 - i * 0.012 + (i === 2 ? 0.01 : 0)], [1, 1, 0.55]);
  // scarf: a ring round the neck (striped), a knot and a tail that sways
  const neckY = 1.235;
  for (let i = 0; i < 4; i++) { const t = torus(g, i % 2 ? scarfW : scarfM, 0.20, 0.036, [0, neckY - 0.045 + i * 0.03, 0.0]); t.rotation.x = PI / 2; t.scale.set(1, 0.95, 1); }
  const tail = group(g, [0.12, neckY - 0.03, 0.21]);
  const seg = []; for (let i = 0; i < 5; i++) { const s = group(i ? seg[i - 1] : tail, [0, i ? -0.065 : 0, 0]); rbox(s, i % 2 ? scarfW : scarfM, [0.11, 0.075, 0.03], [0, -0.036, 0], 0.01); seg.push(s); }
  ball(g, scarfM, 0.065, [0.1, neckY - 0.02, 0.2], [1, 1, 0.8]);
  // hat
  const hatG = group(g, [0, hy + 0.2, 0.0]);
  if (hat === 'top') { cyl(hatG, topM, 0.22, 0.22, 0.02, [0, 0.0, 0]); cyl(hatG, topM, 0.14, 0.15, 0.22, [0, 0.12, 0]); cyl(hatG, std('#c93a35', { roughness: 0.8 }), 0.152, 0.152, 0.04, [0, 0.06, 0]); }
  else {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.205, 28, 16, 0, PI * 2, 0, PI * 0.62), hatRed); dome.position.y = -0.045; dome.castShadow = true; hatG.add(dome);
    const rim = torus(hatG, hatW, 0.19, 0.04, [0, -0.04, 0]); rim.rotation.x = PI / 2; rim.scale.set(1, 1, 1.0);
    ball(hatG, hatW, 0.07, [0, 0.17, 0], [1, 1, 1]);
  }
  hatG.rotation.z = 0.08; hatG.rotation.x = -0.05;
  // stick arms with twigs
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = group(g, [sx * 0.30, 1.08, 0.0]); arms.push(a);
    const pts = [[0, 0, 0], [sx * 0.14, 0.07, 0.01], [sx * 0.3, 0.2, 0.0], [sx * 0.44, 0.27, 0.02]];
    tubePath(a, wood, pts, 0.014, 16);
    tubePath(a, wood, [[sx * 0.30, 0.2, 0.0], [sx * 0.37, 0.31, 0.0], [sx * 0.39, 0.37, 0.0]], 0.008, 8);
    tubePath(a, wood, [[sx * 0.36, 0.24, 0.01], [sx * 0.46, 0.3, 0.05], [sx * 0.52, 0.31, 0.06]], 0.007, 8);
    tubePath(a, wood, [[sx * 0.2, 0.12, 0.0], [sx * 0.26, 0.04, 0.0], [sx * 0.3, -0.02, 0.0]], 0.007, 8);
    a.rotation.z = sx * -0.05;
  }
  void r;
  const anchors = {
    head: anchor(g, [0, hy, 0], 'head'), nose: anchor(g, [0, hy - 0.005, 0.42], 'nose'), hatTop: anchor(hatG, [0, 0.24, 0], 'hatTop'),
    armL: anchor(arms[1], [0.52, 0.31, 0.06], 'armL'), armR: anchor(arms[0], [-0.52, 0.31, 0.06], 'armR'), belly: anchor(g, [0, 1.0, 0.34], 'belly'), base: anchor(g, [0, 0, 0], 'base'),
  };
  const api = {
    group: root, height: 1.72 * sc, radius: 0.46 * sc, anchors,
    update(t = 0, opts = {}) {
      const w = opts.wind ?? 0.6; const melt = clamp01(opts.melt || 0);
      seg.forEach((s, i) => { s.rotation.z = (0.10 + 0.06 * i) * w * sin(t * 1.7 + i * 0.7) + 0.05 * w; s.rotation.x = 0.05 * w * sin(t * 1.3 + i); });
      arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (-0.05) + 0.02 * w * sin(t * 0.9 + i * 2); });
      g.scale.set(sc * (1 + 0.1 * melt), sc * (1 - 0.18 * melt), sc * (1 + 0.1 * melt));
      return api;
    },
  };
  api.update(0, {});
  void headMesh;
  return api;
}

void atan2; void sqrt; void cos; void sin;
