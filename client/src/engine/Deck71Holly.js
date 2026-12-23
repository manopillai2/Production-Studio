// Episode 71: the holly rope (hero asset): spiky two-tone leaves folded on their midrib, stems, gloss berry clusters, tiny lights. One class for the garland, wreaths, beam swags and the arch.
import * as THREE from 'three';
import { glowSprite } from './Silent66Tex.js';
const { sin, cos, PI, max, min, sqrt, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rnd = (seed) => { let s = seed % 2147483647 || 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
let LEAF = null;
function leafGeo() {
  if (LEAF) return LEAF; const n = 4, pts = [[0, 0]]; const L = 1, W = 0.36; // spines and bays up one side, down the other
  for (let i = 0; i < n; i++) { const a = (i + 0.35) / n, b = (i + 0.95) / n; pts.push([W * sin(PI * min(0.94, a + 0.05)) * 1.05 + 0.05, a * L]); pts.push([W * sin(PI * min(0.95, b)) * 0.60, b * L]); }
  const right = pts.slice(1); const pos = [], idx = []; const zOf = (x, y) => -0.42 * Math.abs(x) - 0.16 * y * y;
  const col = []; const push = (x, y) => { pos.push(x, y, zOf(x, y)); const e = min(1, Math.abs(x) / 0.3); const k = 0.80 + 0.28 * e; col.push(k, k * 1.03, k); return pos.length / 3 - 1; };
  const mid = []; for (let i = 0; i <= right.length; i++) mid.push(push(0, i / right.length));
  for (const s of [1, -1]) { let prev = null; right.forEach(([x, y], i) => { const k = push(s * x, y); const tri = (a, b, c) => (s > 0 ? idx.push(a, b, c) : idx.push(a, c, b)); if (prev == null) tri(mid[0], k, mid[1]); else { tri(mid[i], prev, k); tri(mid[i], k, mid[i + 1]); } prev = k; }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return (LEAF = g);
}
const LM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, side: THREE.DoubleSide });
const BM = new THREE.MeshStandardMaterial({ color: '#D21F32', roughness: 0.22, metalness: 0 });
const SM = new THREE.MeshStandardMaterial({ color: '#3B5A36', roughness: 0.95, metalness: 0 });
const GREENS = ['#2F7D45', '#3E9152', '#276B3B', '#4CA05C', '#357F4C'];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), _p = V(), _x = V(), _y = V(), _z = V();

export class HollyRope {
  /** length m, r: half thickness m, per: leaves per metre; snow: white-dusted leaf share */
  constructor(parent, { length = 3, r = 0.07, per = 105, leaf = 0.078, seed = 5, closed = false, every = 0.25, snow = 0, glow = 0.16 } = {}) {
    const R = rnd(seed * 7919 + 13); this.closed = closed; this.r = r; const N = floor(length * per); const B = max(3, Math.round(length / every)); this.group = new THREE.Group(); parent.add(this.group);
    this.leaves = Array.from({ length: N }, (_, i) => ({ u: (i + 0.5 * R()) / N, a: i * 2.399963 + R() * 0.7, tilt: 0.35 + 0.75 * R(), s: leaf * (0.78 + 0.45 * R()), roll: (R() - 0.5) * 1.0, k: 0.10 + 0.5 * R() }));
    this.LI = new THREE.InstancedMesh(leafGeo(), LM, N); const c = new THREE.Color(); this.leaves.forEach((l, i) => { c.set(GREENS[floor(R() * GREENS.length)]); if (R() < snow) c.lerp(new THREE.Color('#F2F7FF'), 0.75); this.LI.setColorAt(i, c); });
    this.ber = []; for (let b = 0; b < B; b++) { const u = (b + 0.5) / B; for (let j = 0; j < 4; j++) this.ber.push({ u: u + (R() - 0.5) * 0.02 / length, a: 1.2 + j * 1.05 + R() * 0.3 + b, r: r * (0.80 + 0.2 * R()), s: 0.0125 + 0.004 * R() }); }
    this.BI = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), BM, this.ber.length);
    this.NS = max(8, floor(length * 22)); this.SI = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 7), SM, this.NS);
    for (const m of [this.LI, this.BI, this.SI]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.group.add(m); }
    this.lights = Array.from({ length: B }, (_, b) => { const s = glowSprite(this.group, 0, 0, 0, glow, '#FFE9B8', 0); s.userData.u = (b + 0.5) / B; return s; });
  }
  /** curve(u) -> Vector3; up: which way "outside" starts (wreaths and wall garlands show their leaves to the viewer) */
  set(curve, lit = 0, out = null) {
    this.curve = curve; const e = 0.004; const frame = (u, a, r) => { const a0 = this.closed ? u - e : max(0, u - e), b0 = this.closed ? u + e : min(1, u + e); const c = curve(u); _y.copy(curve(b0)).sub(curve(a0)).normalize(); _x.set(0, 0, 1).cross(_y); if (_x.lengthSq() < 0.05) _x.set(1, 0, 0).cross(_y); _x.normalize(); _z.copy(_x).cross(_y); const d = _x.clone().multiplyScalar(cos(a)).addScaledVector(_z, sin(a)); return { c, d, T: _y.clone(), p: c.clone().addScaledVector(d, r) }; };
    this.leaves.forEach((l, i) => { const f = frame(l.u, l.a, this.r * l.k); const dir = f.d.clone().multiplyScalar(l.tilt).addScaledVector(f.T, (i % 2 ? 1 : -1) * 0.75).normalize(); if (out) dir.addScaledVector(out, 0.25).normalize();
      const nn = f.d.clone().addScaledVector(dir, -f.d.dot(dir)); if (nn.lengthSq() < 1e-5) nn.set(0, 1, 0); nn.normalize(); const sx = dir.clone().cross(nn).normalize(); _m.makeBasis(sx, dir, nn); _q.setFromRotationMatrix(_m); _q.multiply(new THREE.Quaternion().setFromAxisAngle(_s.set(0, 1, 0), l.roll)); _m.compose(f.p, _q, _s.setScalar(l.s)); this.LI.setMatrixAt(i, _m); });
    this.ber.forEach((b, i) => { const f = frame(b.u, b.a, b.r); _m.compose(f.p, _q.identity(), _s.setScalar(b.s)); this.BI.setMatrixAt(i, _m); });
    for (let i = 0; i < this.NS; i++) { const f = frame((i + 0.5) / this.NS, 0, 0); const a = curve(i / this.NS), b = curve((i + 1) / this.NS); _q.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); _m.compose(_p.copy(f.c), _q, _s.set(0.016, a.distanceTo(b) * 1.1, 0.016)); this.SI.setMatrixAt(i, _m); }
    for (const m of [this.LI, this.BI, this.SI]) m.instanceMatrix.needsUpdate = true;
    this.lights.forEach((s, i) => { const f = frame(s.userData.u, 1.4, this.r * 1.05); s.position.copy(f.p); if (out) s.position.addScaledVector(out, 0.03); const v = typeof lit === 'function' ? lit(i, this.lights.length) : lit; s.material.opacity = v; s.visible = v > 0.01; });
  }
}
/** a hanging curve through supports [{ u, p }] for a rope of `length` metres: each span sags by its own slack */
export function hangCurve(sup, length) {
  return (u) => { let i = 0; while (i < sup.length - 2 && u > sup[i + 1].u) i++; const a = sup[i], b = sup[i + 1]; const L = (b.u - a.u) * length, d = a.p.distanceTo(b.p); const s = sqrt(max(0, 3 * d * max(0, L - d) / 8)); const k = max(0, min(1, (u - a.u) / (b.u - a.u))); return a.p.clone().lerp(b.p, k).add(V(0, -4 * min(s, 0.6) * k * (1 - k), 0)); };
}
export const ringCurve = (c, R, ax = 'xy') => (u) => { const a = u * 2 * PI; return ax === 'xy' ? V(c[0] + R * cos(a), c[1] + R * sin(a), c[2]) : V(c[0] + R * cos(a), c[1], c[2] + R * sin(a)); };
