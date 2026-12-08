// Ep 44 "Jingle Bells": the road, the toy sleigh, the pony's harness and the reins. All positions are functions of song time.
import * as THREE from 'three';
import { clamp, ramp } from './JingleActors.js';
import { mesh, box, mat, felt, brass, silver, bellShape, flower } from './JingleSet.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, floor, max, min } = Math;

const WAY = [[-27.6, 1], [-23, 1.6], [-19.5, 3], [-16, 3.3], [-14, 2], [-12, 1], [-7.5, 1.4], [-3, 1], [1, 2.2], [4.5, 0.6], [6.8, 1.6], [9, 1], [13, 1.1], [16.6, 0.75], [21.5, 0.95], [25, 1.2], [28, 1], [29.5, 1], [31, 1], [33.2, 1]];
const NAMED = { R0: 0, A: 5, B: 7, C: 11, DR: 13, D: 16, F: 17 };

export function makeRoad() {
  const curve = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => V(x, 0, z)), false, 'centripetal');
  curve.arcLengthDivisions = 3000;
  const L = curve.getLength();
  const sOf = (i) => { const p = V(WAY[i][0], 0, WAY[i][1]); let best = 0, bd = 1e9; for (let k = 0; k <= 3000; k++) { const d = curve.getPointAt(k / 3000).distanceToSquared(p); if (d < bd) { bd = d; best = k / 3000; } } return best * L; };
  const S = Object.fromEntries(Object.entries(NAMED).map(([n, i]) => [n, sOf(i)]));
  const point = (s) => (s < 0 ? curve.getPointAt(0).addScaledVector(curve.getTangentAt(0), s) : s > L ? curve.getPointAt(1).addScaledVector(curve.getTangentAt(1), s - L) : curve.getPointAt(s / L));
  const tangent = (s) => curve.getTangentAt(clamp(s / L)).setY(0).normalize();
  // moves: [t0, t1, from, to, velocity profile [(time, relative speed)]]
  const trap = (a, b) => { const r = min(2.2, (b - a) * 0.28); return [[a, 0], [a + r, 1], [b - r, 1], [b, 0]]; };
  const moves = [
    [12.62, 31.0, 'R0', 'A', trap(12.62, 31.0)], [45.5, 51.5, 'A', 'B', trap(45.5, 51.5)], [57.6, 73.2, 'B', 'C', trap(57.6, 73.2)], [80.4, 91.6, 'C', 'DR', [[80.4, 0], [82.6, 1], [89, 1], [91.6, 0]]],
    [119.3, 129.4, 'DR', 'D', [[119.3, 0], [120.6, 0.8], [122.3, 0.9], [122.9, 1.9], [124.9, 1.9], [126, 0.8], [129.4, 0]]], [132.3, 134.3, 'D', 'F', trap(132.3, 134.3)],
  ];
  const integ = (prof, t) => { let area = 0; for (let i = 0; i < prof.length - 1; i++) { const [a, va] = prof[i], [b, vb] = prof[i + 1]; if (t <= a) break; const e = min(t, b); const ve = va + (vb - va) * (e - a) / (b - a); area += (va + ve) / 2 * (e - a); } return area; };
  const sAt = (t) => {
    let s = S.R0;
    for (const [a, b, f, to, prof] of moves) { if (t <= a) break; s = S[f] + (S[to] - S[f]) * integ(prof, t) / integ(prof, b); }
    return s;
  };
  const speed = (t) => (sAt(t + 0.05) - sAt(t - 0.05)) / 0.1;
  return { curve, S, point, tangent, sAt, speed, L };
}

const headingQ = (d) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(-d.z, d.x));

/** where the sleigh is: pos (ground), heading quaternion (local +x = forward) and the full tilted quaternion */
export function sleighFrame(road, t) {
  const s = road.sAt(t); const pos = road.point(s);
  const d = road.point(s + 0.7).sub(road.point(s - 0.7)).setY(0).normalize();
  const drift = ramp(t, 89.4, 91.6) * (1 - ramp(t, 119.3, 121.0));
  const q = headingQ(d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), drift * 0.2));
  const roll = 0.35 * ramp(t, 91.0, 91.9) - 0.245 * ramp(t, 95.4, 96.6) - 0.105 * ramp(t, 119.3, 120.5);
  const moving = clamp(road.speed(t) / 0.6, 0, 1.6);
  const bob = sin(s * 7.3) * 0.006 * moving;
  pos.y = 0.02 + bob + 0.05 * drift;
  const full = q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, 0, sin(s * 3.1) * 0.006 * moving)));
  return { pos, q, full, roll, s, speed: road.speed(t) };
}
export const toWorld = (F, x, y, z) => V(x, y, z).applyQuaternion(F.full).add(F.pos);

export function buildSleigh() {
  const G = new THREE.Group();
  const wood = mat('#f6f1e6', { roughness: 0.45 }), red = mat('#c8323c', { roughness: 0.35 }), white = mat('#fffaf2', { roughness: 0.4 }), cushion = felt('#c8323c');
  mesh(box(2.6, 0.08, 1.28, 0.03), wood, [0, 0.11, 0], [0, 0, 0], G);
  const side = (x0, x1, z, h) => {
    mesh(box(x1 - x0, h, 0.07, 0.03), wood, [(x0 + x1) / 2, 0.15 + h / 2, z], [0, 0, 0], G);
    mesh(box(x1 - x0 + 0.02, 0.05, 0.1, 0.024), red, [(x0 + x1) / 2, 0.16 + h, z], [0, 0, 0], G);
  };
  for (const s of [-1, 1]) {
    side(-1.3, -0.52, s * 0.63, 0.46); side(0.22, 0.64, s * 0.63, 0.3); side(1.1, 1.3, s * 0.63, 0.3);
    side(-0.52, 0.22, s * 0.63, 0.07); side(0.64, 1.1, s * 0.63, 0.07);
    flower(G, [-0.92, 0.38, s * 0.672], 0.12, '#c8323c', '#f6c945', [0, s > 0 ? 0 : PI, 0]);
    flower(G, [0.43, 0.31, s * 0.672], 0.08, '#3e6fb5', '#fffaf2', [0, s > 0 ? 0 : PI, 0]);
    // candy-cane runners
    const curve = new THREE.CatmullRomCurve3([V(-1.5, 0.12, s * 0.6), V(-1.25, 0.035, s * 0.6), V(0, 0.03, s * 0.6), V(1.05, 0.04, s * 0.6), V(1.45, 0.18, s * 0.6), V(1.6, 0.45, s * 0.6), V(1.45, 0.62, s * 0.6), V(1.28, 0.53, s * 0.6)]);
    mesh(new THREE.TubeGeometry(curve, 90, 0.045, 10), red, [0, 0, 0], [0, 0, 0], G);
    for (let i = 1; i < 26; i++) { const u = i / 26; const p = curve.getPointAt(u), tn = curve.getTangentAt(u); const r = mesh(new THREE.TorusGeometry(0.047, 0.012, 6, 16), white, [p.x, p.y, p.z], [0, 0, 0], G, false); r.quaternion.setFromUnitVectors(V(0, 0, 1), tn); }
    for (const x of [-0.8, 0.8]) mesh(box(0.07, 0.1, 0.07, 0.02), red, [x, 0.08, s * 0.6], [0, 0, 0], G);
  }
  mesh(box(0.09, 0.66, 1.33, 0.04), wood, [-1.3, 0.48, 0], [0, 0, 0], G); mesh(box(0.12, 0.07, 1.36, 0.03), red, [-1.3, 0.82, 0], [0, 0, 0], G);
  mesh(box(0.09, 0.34, 1.33, 0.04), wood, [1.3, 0.32, 0], [0, 0, 0], G); mesh(box(0.12, 0.06, 1.36, 0.03), red, [1.3, 0.49, 0], [0, 0, 0], G);
  mesh(box(0.34, 0.07, 1.18, 0.03), cushion, [0.4, 0.23, 0], [0, 0, 0], G); mesh(box(0.1, 0.07, 1.18, 0.02), wood, [0.4, 0.17, 0], [0, 0, 0], G);
  mesh(box(0.38, 0.09, 1.18, 0.04), cushion, [-0.8, 0.31, 0], [0, 0, 0], G); mesh(box(0.14, 0.13, 1.18, 0.02), wood, [-0.82, 0.21, 0], [0, 0, 0], G);
  mesh(box(0.1, 0.34, 1.18, 0.05), cushion, [-1.18, 0.57, 0], [0, 0, 0.08], G);
  // bell basket between the front seats
  const basket = new THREE.Group(); basket.position.set(0.45, 0.34, 0); G.add(basket);
  mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.09, 20, 1, true), felt('#b07d4a', { side: THREE.DoubleSide }), [0, 0.045, 0], [0, 0, 0], basket);
  mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 24), felt('#8a5c34'), [0, 0.092, 0], [PI / 2, 0, 0], basket);
  const harnessRail = mesh(box(0.05, 0.07, 0.2, 0.02), brass(), [1.3, 0.55, 0], [0, 0, 0], G);
  return { group: G, basket, harnessRail };
}

/** harness pieces fixed to the pony's bones */
export function dressPony(pony) {
  const r = pony.rest; const H = pony.H;
  const blue = felt('#3f6fb5'), red = felt('#c8323c');
  const neckDir = r.Head.p.clone().sub(r.Neck.p).normalize();
  const nq = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), neckDir);
  const collarAt = r.Neck.p.clone().lerp(r.Head.p, 0.18);
  const collar = new THREE.Group();
  mesh(new THREE.TorusGeometry(H * 0.122, H * 0.027, 12, 40), blue, [0, 0, 0], [0, 0, 0], collar);
  for (let i = -2; i <= 2; i++) { const a = -PI / 2 + i * 0.42; flower(collar, [cos(a) * H * 0.122, sin(a) * H * 0.122, H * 0.03], H * 0.022, i % 2 ? '#c8323c' : '#fffaf2', '#f6c945'); }
  for (let i = -1; i <= 1; i++) { const a = -PI / 2 + i * 0.5; const b = bellShape(H * 0.04, brass()); b.position.set(cos(a) * H * 0.14, sin(a) * H * 0.14 - H * 0.04, H * 0.03); collar.add(b); }
  pony.attach('Neck', collar, collarAt, nq);
  const cloth = new THREE.Group();
  mesh(new THREE.CylinderGeometry(H * 0.188, H * 0.188, H * 0.2, 36, 1, true, PI * 0.45, PI * 1.1), felt('#3f6fb5', { side: THREE.DoubleSide }), [0, 0, 0], [PI / 2, 0, 0], cloth);
  for (const z of [-0.1, 0.1]) mesh(new THREE.TorusGeometry(H * 0.19, H * 0.012, 8, 48), red, [0, 0, z * H], [0, 0, 0], cloth);
  pony.attach('Spine', cloth, V(0, r.Spine.p.y, (r.Spine.p.z + r.Chest.p.z) / 2));
  const tailName = pony.bones.Tail3 ? 'Tail3' : pony.bones.Tail2 ? 'Tail2' : 'Tail1';
  const tb = new THREE.Group();
  const bell = bellShape(H * 0.09, silver()); bell.position.y = -H * 0.1; tb.add(bell);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(H * 0.028, H * 0.012, 8, 18), red, [s * H * 0.032, H * 0.01, 0], [0, 0, s * 0.5], tb);
  pony.attach(tailName, tb, r[tailName].p.clone().add(V(0, -H * 0.02, -H * 0.05)));
  const rings = [];
  for (const s of [-1, 1]) { const o = new THREE.Object3D(); pony.attach('Neck', o, collarAt.clone().add(V(s * H * 0.125, 0.0, 0))); rings.push(o); }
  return { tailBell: bell, rings };
}

const UP = V(0, 1, 0);
/** a thin round strap or ribbon drawn as straight pieces between points */
export function makeLine(parent, n, radius, material) {
  const geo = new THREE.CylinderGeometry(radius, radius, 1, 7); const list = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, material); m.castShadow = true; m.frustumCulled = false; parent.add(m); list.push(m); }
  return (pts) => list.forEach((m, i) => {
    const a = pts[i], b = pts[i + 1]; if (!a || !b) { m.visible = false; return; }
    const d = b.clone().sub(a); const len = d.length() || 1e-4; m.visible = true;
    m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
  });
}
