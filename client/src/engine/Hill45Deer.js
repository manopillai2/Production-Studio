// Episode 45 v2: our own reindeer (natural proportions, no cartoon face), a jointed figure posed by code.
import * as THREE from 'three';

const { PI, sin, cos, max, min, acos, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));

function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

/** a smooth tube through points [x,y,z, rx, ry] with rounded ends */
export function limb(points, mat, sides = 14, rings = 5) {
  const P = points.map((p) => V(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(P);
  const n = (points.length - 1) * rings;
  const pos = []; const idx = [];
  const radius = (u) => { const x = u * (points.length - 1); const i = min(points.length - 2, Math.floor(x)); const k = x - i; return [points[i][3] * (1 - k) + points[i + 1][3] * k, (points[i][4] ?? points[i][3]) * (1 - k) + (points[i + 1][4] ?? points[i + 1][3]) * k]; };
  let up = V(0, 1, 0);
  const ring = (c, t, rx, ry) => {
    let side = up.clone().cross(t); if (side.lengthSq() < 1e-4) side = V(1, 0, 0); side.normalize();
    const v = t.clone().cross(side).normalize();
    for (let s = 0; s < sides; s++) { const a = s / sides * PI * 2; const q = c.clone().addScaledVector(side, cos(a) * rx).addScaledVector(v, sin(a) * ry); pos.push(q.x, q.y, q.z); }
  };
  const t0 = curve.getTangent(0); if (Math.abs(t0.y) > 0.9) up = V(0, 0, 1);
  const [ax, ay] = radius(0); const [bx, by] = radius(1); const t1 = curve.getTangent(1);
  ring(curve.getPoint(0).addScaledVector(t0, -ax * 0.85), t0, ax * 0.12, ay * 0.12);
  ring(curve.getPoint(0).addScaledVector(t0, -ax * 0.5), t0, ax * 0.75, ay * 0.75);
  for (let i = 0; i <= n; i++) { const u = i / n; const [rx, ry] = radius(u); ring(curve.getPoint(u), curve.getTangent(u), rx, ry); }
  ring(curve.getPoint(1).addScaledVector(t1, bx * 0.5), t1, bx * 0.75, by * 0.75);
  ring(curve.getPoint(1).addScaledVector(t1, bx * 0.85), t1, bx * 0.12, by * 0.12);
  const total = n + 5;
  for (let r = 0; r < total - 1; r++) for (let s = 0; s < sides; s++) {
    const a = r * sides + s; const b = r * sides + (s + 1) % sides;
    idx.push(a, b, a + sides, b, b + sides, a + sides);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

function tufts(parent, mat, count, centre, rx, ry, rz, len, seed) {
  const r = rnd(seed);
  const geo = new THREE.ConeGeometry(len * 0.16, len, 3); geo.translate(0, len * 0.4, 0);
  const im = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4(); const q = new THREE.Quaternion();
  for (let i = 0; i < count; i++) {
    const d = V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
    const p = V(centre[0] + d.x * rx, centre[1] + d.y * ry, centre[2] + d.z * rz);
    const dir = d.clone().multiplyScalar(0.35).add(V((r() - 0.5) * 0.4, -1, (r() - 0.5) * 0.4)).normalize();
    q.setFromUnitVectors(V(0, 1, 0), dir);
    m.compose(p, q, V(1, 0.6 + r() * 0.8, 1)); im.setMatrixAt(i, m);
  }
  im.castShadow = true; parent.add(im); return im;
}

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o });

export class Deer {
  constructor({ scale = 1, coat = '#54463a', pale = '#d6cfc1', antler = '#8c7f6e', antlerSize = 1, seed = 5 } = {}) {
    const fur = new THREE.MeshPhysicalMaterial({ color: coat, roughness: 0.95, sheen: 0.7, sheenColor: new THREE.Color('#bfb6aa'), sheenRoughness: 0.5 });
    const cream = std(pale); const dark = std('#2a2420', { roughness: 0.6 }); const horn = std(antler, { roughness: 0.7 });
    const leather = std('#3a2518', { roughness: 0.55 }); const brass = std('#c9a764', { roughness: 0.3, metalness: 1 });
    const eye = new THREE.MeshPhysicalMaterial({ color: '#0e0c0b', roughness: 0.08, clearcoat: 1 });
    this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body); this.group.scale.setScalar(scale); this.scale = scale;
    const B = this.body;
    // trunk: deep chest, tucked belly, round quarters
    B.add(limb([[0, 0.9, -0.62, 0.17, 0.18], [0, 0.91, -0.42, 0.25, 0.27], [0, 0.88, -0.1, 0.235, 0.255], [0, 0.89, 0.24, 0.265, 0.3], [0, 0.93, 0.46, 0.2, 0.25]], fur, 18, 6));
    B.add(limb([[0, 0.74, -0.35, 0.14, 0.1], [0, 0.69, 0.02, 0.16, 0.11], [0, 0.72, 0.35, 0.13, 0.1]], cream, 14, 4));
    B.add(limb([[0, 0.93, -0.72, 0.1, 0.12], [0, 0.88, -0.77, 0.07, 0.09]], cream, 10, 3));
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.99, -0.76); B.add(this.tail);
    this.tail.add(limb([[0, 0, 0, 0.055], [0, -0.1, -0.07, 0.025]], cream, 8, 3));
    // neck, head
    this.neck = new THREE.Group(); this.neck.position.set(0, 1.0, 0.45); this.neck.rotation.order = 'YXZ'; B.add(this.neck);
    this.neck.add(limb([[0, -0.04, -0.06, 0.14, 0.17], [0, 0.17, 0.14, 0.095, 0.115], [0, 0.36, 0.29, 0.075, 0.085]], fur, 14, 6));
    tufts(this.neck, cream, 520, [0, 0.07, 0.13], 0.085, 0.17, 0.09, 0.11, seed);
    this.head = new THREE.Group(); this.head.position.set(0, 0.37, 0.3); this.head.rotation.order = 'YXZ'; this.neck.add(this.head);
    const H = this.head;
    H.add(limb([[0, 0.03, -0.05, 0.085, 0.095], [0, 0.01, 0.08, 0.075, 0.085], [0, -0.05, 0.2, 0.048, 0.055], [0, -0.085, 0.29, 0.046, 0.045]], fur, 14, 5));
    H.add(limb([[0, -0.075, 0.23, 0.052, 0.048], [0, -0.095, 0.3, 0.045, 0.042]], cream, 12, 4));
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), dark); nose.position.set(0, -0.08, 0.335); nose.scale.set(1.05, 0.8, 0.65); H.add(nose);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.065, 0.07); H.add(this.jaw);
    this.jaw.add(limb([[0, -0.01, 0, 0.05, 0.035], [0, -0.05, 0.12, 0.034, 0.022], [0, -0.065, 0.21, 0.032, 0.016]], cream, 10, 4));
    this.mouthAnchor = new THREE.Object3D(); this.mouthAnchor.position.set(0, -0.052, 0.235); this.jaw.add(this.mouthAnchor);
    this.ears = [];
    for (const s of [1, -1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.027, 14, 10), eye); e.position.set(s * 0.067, 0.027, 0.085); e.scale.set(0.6, 0.85, 1); H.add(e);
      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: '#eef4ff' })); spark.position.set(s * 0.082, 0.036, 0.1); H.add(spark);
      H.add(limb([[s * 0.056, 0.055, 0.07, 0.014], [s * 0.08, 0.05, 0.105, 0.01]], fur, 8, 2));
      const ear = new THREE.Group(); ear.position.set(s * 0.07, 0.07, -0.04); H.add(ear);
      ear.add(limb([[0, 0, 0, 0.026, 0.018], [s * 0.065, 0.055, -0.03, 0.034, 0.012], [s * 0.115, 0.095, -0.05, 0.008, 0.005]], fur, 10, 4));
      this.ears.push(ear);
      // antlers: long back-swept beam, curving forward at the top, with tines
      const A = antlerSize; const o = V(s * 0.04, 0.085, -0.01); const p = (x, y, z, r) => [o.x + s * x * A, o.y + y * A, o.z + z * A, r * (0.6 + 0.4 * A)];
      H.add(limb([p(0, 0, 0, 0.022), p(0.07, 0.16, -0.12, 0.018), p(0.17, 0.34, -0.14, 0.015), p(0.21, 0.52, -0.02, 0.012), p(0.18, 0.62, 0.11, 0.008)], horn, 8, 6));
      H.add(limb([p(0.02, 0.05, -0.03, 0.013), p(0.06, 0.11, 0.1, 0.009), p(0.04, 0.17, 0.18, 0.005)], horn, 7, 4));
      H.add(limb([p(0.12, 0.25, -0.14, 0.012), p(0.22, 0.34, -0.27, 0.008), p(0.24, 0.45, -0.3, 0.005)], horn, 7, 4));
      H.add(limb([p(0.19, 0.43, -0.09, 0.01), p(0.29, 0.52, -0.1, 0.006), p(0.33, 0.62, -0.07, 0.004)], horn, 7, 4));
      if (s > 0) H.add(limb([p(0.01, 0.03, 0.01, 0.014), p(-0.02, 0.07, 0.14, 0.012), p(-0.02, 0.13, 0.2, 0.022)], horn, 7, 4));
    }
    // harness collar and bells
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 10, 32), leather); collar.position.set(0, 0.04, 0.04); collar.rotation.x = 0.85; collar.scale.set(0.92, 1.1, 1); this.neck.add(collar);
    for (let i = -2; i <= 2; i++) { const bell = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), brass); bell.position.set(sin(i * 0.45) * 0.15, 0.04 - cos(i * 0.45) * 0.12, 0.04 + cos(i * 0.45) * 0.13); this.neck.add(bell); }
    const girth = new THREE.Mesh(new THREE.TorusGeometry(0.268, 0.016, 8, 40), leather); girth.position.set(0, 0.89, 0.2); girth.scale.set(0.99, 1.11, 1); B.add(girth);
    // legs: upper + lower solved to the knee/hock target, then a straight cannon and a broad hoof
    this.legs = {};
    for (const [name, x, y, z, a, b, c, bend] of [['FL', 0.15, 0.82, 0.34, 0.3, 0.28, 0.2, 1], ['FR', -0.15, 0.82, 0.34, 0.3, 0.28, 0.2, 1], ['BL', 0.16, 0.86, -0.46, 0.34, 0.31, 0.22, -1], ['BR', -0.16, 0.86, -0.46, 0.34, 0.31, 0.22, -1]]) {
      const hip = new THREE.Group(); hip.position.set(x, y, z); B.add(hip);
      hip.add(limb([[0, 0.03, 0, bend > 0 ? 0.08 : 0.105, bend > 0 ? 0.11 : 0.15], [0, -a * 0.55, 0, 0.052, 0.066], [0, -a, 0, 0.036, 0.04]], fur, 12, 4));
      const knee = new THREE.Group(); knee.position.y = -a; hip.add(knee);
      knee.add(limb([[0, 0, 0, 0.037], [0, -b, 0, 0.026]], fur, 10, 3));
      const fet = new THREE.Group(); fet.position.y = -b; knee.add(fet);
      fet.add(limb([[0, 0, 0, 0.03], [0, -c * 0.6, 0, 0.025], [0, -c * 0.86, 0.004, 0.032]], cream, 10, 3));
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.056, 0.058, 12), dark); hoof.position.set(0, -c, 0.012); hoof.scale.z = 1.2; hoof.castShadow = true; fet.add(hoof);
      this.legs[name] = { hip, knee, fet, a, b, c, bend, home: V(x, 0.035, z + (bend > 0 ? 0.02 : -0.03)) };
    }
  }

  /** o: {t, phase, neck (down +), turn (left +), headPitch, jaw, paw {name, k}, flying, crouch, brace} */
  pose(o) {
    const { t = 0, phase = 0 } = o;
    const breathe = sin(t * 1.9 + phase) * 0.006;
    this.body.position.y = breathe - (o.crouch || 0);
    this.body.rotation.x = o.pitch || 0;
    // held looks at uneven times, small life
    this.neck.rotation.set((o.neck || 0) + sin(t * 0.43 + phase) * 0.03, (o.turn || 0) * 0.6, 0);
    this.head.rotation.set((o.headPitch || 0) - (o.neck || 0) * 0.35, (o.turn || 0) * 0.4 + sin(t * 0.31 + phase * 2) * 0.06, 0);
    this.jaw.rotation.x = o.jaw || 0;
    this.ears.forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * max(0, sin(t * 1.7 + phase + i * 2.2)) ** 18 * 0.5; });
    this.tail.rotation.x = max(0, sin(t * 0.9 + phase)) ** 8 * 0.4;
    for (const [name, L] of Object.entries(this.legs)) {
      let fx = L.home.x; let fy = L.home.y - this.body.position.y; let fz = L.home.z;
      let toe = 0;
      if (o.flying) {
        const ph = t * 4.4 + (L.bend > 0 ? 0 : 2.2) + (L.home.x > 0 ? 0 : 0.6) + phase;
        fz += sin(ph) * 0.2 + (L.bend > 0 ? 0.1 : -0.12); fy += 0.2 + max(0, cos(ph)) * 0.14; toe = 0.7;
      }
      if (o.brace) { fz += (L.bend > 0 ? 0.16 : -0.06) * o.brace; }
      if (o.paw && o.paw.name === name) { fy += o.paw.k * 0.17; fz += o.paw.k * 0.1; toe = o.paw.k * 0.9; }
      // two-bone solve in the leg's vertical plane; the cannon stays near upright
      const cz = sin(toe) * L.c; const cy = cos(toe) * L.c;
      const tz = fz - L.hip.position.z + cz * 0.6; const ty = fy - L.hip.position.y + cy;
      const d = clamp(Math.hypot(tz, ty), Math.abs(L.a - L.b) + 0.01, (L.a + L.b) * 0.999);
      const base = atan2(tz, -ty);
      const A = acos(clamp((L.a * L.a + d * d - L.b * L.b) / (2 * L.a * d), -1, 1));
      const C = PI - acos(clamp((L.a * L.a + L.b * L.b - d * d) / (2 * L.a * L.b), -1, 1));
      const hipA = base + A * L.bend; const kneeA = -C * L.bend;
      L.hip.rotation.x = -hipA; L.knee.rotation.x = -kneeA;
      L.fet.rotation.x = hipA + kneeA - this.body.rotation.x + toe;
      L.hip.position.x = fx;
    }
  }

  mouthPoint() { return this.mouthAnchor.getWorldPosition(V()); }
}
