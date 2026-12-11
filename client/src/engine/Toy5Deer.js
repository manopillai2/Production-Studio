// Episode 45 v5: copied from Toy45Deer.js (unchanged). Adds a four-beat walk with planted hooves, outward hip turn and festive tack.
import * as THREE from 'three';

const { PI, sin, cos, max, min, abs, acos, atan2 } = Math;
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
  constructor({ scale = 1, coat = '#8a5e3c', pale = '#e9dcc6', antler = '#c9ae88', antlerSize = 1, seed = 5, collar: ribbon = '#d42b34' } = {}) {
    const fur = new THREE.MeshPhysicalMaterial({ color: coat, roughness: 0.95, sheen: 0.7, sheenColor: new THREE.Color('#e8d8c4'), sheenRoughness: 0.5 });
    const cream = std(pale); const dark = std('#2a2420', { roughness: 0.6 }); const horn = std(antler, { roughness: 0.7 });
    const leather = std(ribbon, { roughness: 0.5 }); const brass = std('#e2b84a', { roughness: 0.3, metalness: 1 });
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
    this.head = new THREE.Group(); this.head.position.set(0, 0.37, 0.3); this.head.rotation.order = 'YXZ'; this.neck.add(this.head); this.head.scale.setScalar(1.28);
    const H = this.head;
    H.add(limb([[0, 0.035, -0.04, 0.105, 0.112], [0, 0.02, 0.07, 0.098, 0.102], [0, -0.04, 0.17, 0.07, 0.07], [0, -0.062, 0.23, 0.064, 0.06]], fur, 18, 6));
    H.add(limb([[0, -0.058, 0.18, 0.072, 0.064], [0, -0.072, 0.25, 0.064, 0.056]], cream, 16, 5));
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), dark); nose.position.set(0, -0.045, 0.3); nose.scale.set(1.3, 1.0, 0.8); H.add(nose);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.065, 0.07); H.add(this.jaw);
    this.jaw.add(limb([[0, -0.02, 0, 0.055, 0.038], [0, -0.055, 0.09, 0.045, 0.026], [0, -0.062, 0.155, 0.04, 0.02]], cream, 12, 4));
    this.mouthAnchor = new THREE.Object3D(); this.mouthAnchor.position.set(0, -0.05, 0.19); this.jaw.add(this.mouthAnchor);
    this.ears = []; this.lids = [];
    const white = new THREE.MeshPhysicalMaterial({ color: '#f7f5f2', roughness: 0.25, clearcoat: 1 });
    const iris = new THREE.MeshPhysicalMaterial({ color: '#5a2f16', roughness: 0.1, clearcoat: 1 });
    const spark = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const blush = std('#e88a8a', { roughness: 0.9 });
    for (const s of [1, -1]) {
      // a big storybook eye: white, brown iris, pupil, two catchlights, a furry lid that blinks
      const E = new THREE.Group(); E.position.set(s * 0.062, 0.035, 0.108); E.rotation.y = s * 0.52; H.add(E);
      const ball = (r, mat, x, y, z, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.set(x, y, z); m.scale.z = sz; E.add(m); return m; };
      ball(0.044, white, 0, 0, 0, 0.7);
      ball(0.031, iris, -s * 0.004, -0.002, 0.021, 0.55);
      ball(0.019, eye, -s * 0.005, -0.002, 0.034, 0.45);
      ball(0.0085, spark, -s * 0.014, 0.012, 0.043);
      ball(0.0038, spark, s * 0.006, -0.012, 0.043);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.047, 20, 10, 0, PI * 2, 0, PI * 0.5), fur); lid.scale.z = 0.78; lid.rotation.x = -0.55; E.add(lid); this.lids.push(lid);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), blush); cheek.position.set(s * 0.082, -0.032, 0.125); cheek.scale.set(0.35, 0.8, 1); H.add(cheek);
      const ear = new THREE.Group(); ear.position.set(s * 0.07, 0.07, -0.04); H.add(ear);
      ear.add(limb([[0, 0, 0, 0.032, 0.022], [s * 0.075, 0.062, -0.03, 0.048, 0.016], [s * 0.14, 0.115, -0.05, 0.01, 0.006]], fur, 12, 4));
      ear.add(limb([[s * 0.04, 0.036, -0.002, 0.018, 0.006], [s * 0.09, 0.076, -0.022, 0.024, 0.006], [s * 0.12, 0.1, -0.034, 0.006, 0.004]], blush, 8, 3));
      this.ears.push(ear);
      // antlers: long back-swept beam, curving forward at the top, with tines
      const A = antlerSize; const o = V(s * 0.04, 0.085, -0.01); const p = (x, y, z, r) => [o.x + s * x * A * 0.85, o.y + y * A * 0.78, o.z + z * A * 0.85, r * (0.6 + 0.4 * A) * 1.7];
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
    // festive tack: a quilted saddle cloth with gold fringe, a garland with berries round the neck, bells along the strap, antler baubles
    const cloth = std(ribbon === '#2f9a62' ? '#c8232f' : '#238a55', { roughness: 0.8 }); const felt = std('#fbf7ee', { roughness: 0.9 });
    const holly = std('#1f7a46', { roughness: 0.8 }); const berry = std('#e0252f', { roughness: 0.35 });
    const dot = (mat, r, x, y, z, parent = B, sc) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat); m.position.set(x, y, z); if (sc) m.scale.set(...sc); m.castShadow = true; parent.add(m); return m; };
    const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.42, 36, 1, true, -1.35, 2.7), new THREE.MeshStandardMaterial({ color: cloth.color, roughness: 0.8, side: THREE.DoubleSide }));
    saddle.rotation.x = -PI / 2; saddle.position.set(0, 0.895, -0.09); saddle.scale.set(0.97, 1, 1.08); saddle.rotation.set(PI / 2, PI, 0); B.add(saddle);
    for (const z of [-0.3, 0.12]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.288, 0.014, 8, 48, 2.7), brass); t.position.set(0, 0.895, z); t.rotation.z = PI / 2 - 1.35; t.scale.set(0.97, 1.08, 1); B.add(t); }
    for (const sx of [-1, 1]) { for (let i = 0; i < 7; i++) dot(brass, 0.018, sx * 0.272, 0.82 - 0.012 * (i % 2), -0.29 + i * 0.067); for (const [dy, dz] of [[0, 0], [0.032, 0], [-0.032, 0], [0, 0.032], [0, -0.032]]) dot(felt, 0.017, sx * 0.286, 0.95 + dy, -0.09 + dz); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; const g = dot(holly, 0.042, sin(a) * 0.15, -0.045 - cos(a) * 0.105, 0.055 + cos(a) * 0.12, this.neck, [1, 0.8, 1]); if (i % 3 === 1) dot(berry, 0.02, g.position.x * 1.14, g.position.y, g.position.z + 0.035, this.neck); }
    for (const s of [1, -1]) { const A = antlerSize; for (const [x, y, z, m] of [[0.17, 0.34, -0.14, berry], [0.29, 0.52, -0.1, brass], [0.04, 0.17, 0.18, cloth]]) { dot(m, 0.026, s * 0.04 + s * x * A * 0.85, 0.085 + y * A * 0.78 - 0.05, -0.01 + z * A * 0.85, H); } }
    this.legs = {};
    for (const [name, x, y, z, a, b, c, bend] of [['FL', 0.15, 0.82, 0.34, 0.33, 0.30, 0.2, 1], ['FR', -0.15, 0.82, 0.34, 0.33, 0.30, 0.2, 1], ['BL', 0.16, 0.86, -0.46, 0.34, 0.31, 0.22, -1], ['BR', -0.16, 0.86, -0.46, 0.34, 0.31, 0.22, -1]]) {
      const hip = new THREE.Group(); hip.position.set(x, y, z); B.add(hip);
      hip.add(limb([[0, 0.03, 0, bend > 0 ? 0.1 : 0.125, bend > 0 ? 0.13 : 0.17], [0, -a * 0.55, 0, 0.07, 0.082], [0, -a, 0, 0.05, 0.054]], fur, 12, 4));
      const knee = new THREE.Group(); knee.position.y = -a; hip.add(knee);
      knee.add(limb([[0, 0, 0, 0.05], [0, -b, 0, 0.038]], fur, 12, 3));
      const fet = new THREE.Group(); fet.position.y = -b; knee.add(fet);
      fet.add(limb([[0, 0, 0, 0.043], [0, -c * 0.6, 0, 0.038], [0, -c * 0.86, 0.004, 0.048]], cream, 12, 3));
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.064, 16), dark); hoof.position.set(0, -c, 0.012); hoof.scale.z = 1.2; hoof.castShadow = true; fet.add(hoof);
      this.legs[name] = { hip, knee, fet, a, b, c, bend, home: V(x, 0.035, z + (bend > 0 ? 0.02 : -0.03)) };
    }
  }

  /** o: {t, phase, neck (down +), turn (left +), headPitch, jaw, paw {name, k}, flying, crouch, brace} */
  pose(o) {
    const { t = 0, phase = 0 } = o;
    const breathe = sin(t * 1.9 + phase) * 0.006;
    const gait = o.walk ? o.walk.cycles : null; const gk = o.walk ? o.walk.k : 0;
    this.body.position.y = breathe - (o.crouch || 0) - 0.02 * gk + 0.012 * sin((gait || 0) * PI * 4) * gk;
    this.body.rotation.z = 0.02 * sin((gait || 0) * PI * 2) * gk;
    this.body.rotation.x = o.pitch || 0;
    // held looks at uneven times, small life
    this.neck.rotation.set((o.neck || 0) + sin(t * 0.43 + phase) * 0.03 + 0.045 * sin((gait || 0) * PI * 4 + 0.6) * gk, (o.turn || 0) * 0.6, 0);
    this.head.rotation.set((o.headPitch || 0) - (o.neck || 0) * 0.35, (o.turn || 0) * 0.4 + sin(t * 0.31 + phase * 2) * 0.06, o.roll || 0);
    const bk = ((t + phase * 1.7) % 3.7) / 0.18; const blink = max(bk < 1 ? sin(PI * bk) : 0, o.lids || 0);
    for (const lid of this.lids) lid.rotation.x = -0.55 + blink * 2.05;
    this.jaw.rotation.x = o.jaw || 0;
    this.ears.forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * (max(0, sin(t * 1.7 + phase + i * 2.2)) ** 18 * 0.5 + (o.ear || 0) * 0.35); e.rotation.y = (i ? 1 : -1) * (o.ear || 0) * 0.4; });
    this.tail.rotation.x = max(0, sin(t * 0.9 + phase)) ** 8 * 0.4 + (o.wag || 0) * abs(sin(t * 11)) * 0.8;
    for (const [name, L] of Object.entries(this.legs)) {
      let fx = L.home.x; let fy = L.home.y - this.body.position.y; let fz = L.home.z;
      let toe = 0;
      if (o.flying) {
        const ph = t * 4.4 + (L.bend > 0 ? 0 : 2.2) + (L.home.x > 0 ? 0 : 0.6) + phase;
        fz += sin(ph) * 0.2 + (L.bend > 0 ? 0.1 : -0.12); fy += 0.2 + max(0, cos(ph)) * 0.14; toe = 0.7;
      }
      if (o.walk && !o.flying) {
        // left hind, left front, right hind, right front; a hoof on the ground slides back exactly as far as the body goes forward
        const duty = 0.65; const u = (((gait - { BL: 0, FL: 0.25, BR: 0.5, FR: 0.75 }[name]) % 1) + 1) % 1; const half = o.walk.stride * duty / 2;
        if (u < duty) fz += (half - u * o.walk.stride) * gk;
        else { const w = (u - duty) / (1 - duty); const e = w * w * (3 - 2 * w); fz += (-half + 2 * half * e) * gk; fy += sin(PI * w) * (L.bend > 0 ? 0.1 : 0.07) * gk; toe = sin(PI * w) * 0.5 * gk; }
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
      L.hip.position.x = L.home.x;
    }
  }

  mouthPoint() { return this.mouthAnchor.getWorldPosition(V()); }
}
