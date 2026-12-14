// Episode 55 "We Three Kings": soft storybook camels (3 variants), donkey and lamb. Opt-in (setting.kings1 only).
// Adapted from Toy5Deer.js (not edited): four-beat walk (left hind, left front, right hind, right front) with leg IK.
// pose() keeps no state: the same inputs give the same picture. A planted hoof is fixed to the distance walked, so it does
// not slip, whatever walkK is (walkK only scales the lift, bob and nod). Optional path() keeps hooves planted on turns too.
import * as THREE from 'three';
import { limb } from './Toy5Deer.js';

const { PI, sin, cos, max, min, abs, acos, atan2, floor, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const DUTY = 0.65;
const PHASE = { BL: 0, FL: 0.25, BR: 0.5, FR: 0.75 };
const X_AXIS = V(1, 0, 0);

// ---------- materials and small parts ----------
const fur = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.95, sheen: 0.55, sheenRoughness: 0.55, sheenColor: new THREE.Color('#f4f1ec') });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const glossy = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, ...o });

function mesh(parent, geo, mat, pos, scale) {
  const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (scale) m.scale.set(...scale);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const ball = (parent, r, mat, pos, scale, seg = 20) => mesh(parent, new THREE.SphereGeometry(r, seg, max(8, Math.round(seg * 0.7))), mat, pos, scale);

/** a big storybook eye: white, iris, pupil, two catchlights and a furry lid that blinks (same build as the deer) */
function eye(head, s, { pos, r, yaw, coat, iris = '#5a3a22', lashes = false }) {
  const E = new THREE.Group(); E.position.set(s * pos[0], pos[1], pos[2]); E.rotation.y = s * yaw; head.add(E);
  const part = (rr, mat, x, y, z, sz) => { const m = ball(E, rr, mat, [x, y, z], [1, 1, sz]); m.castShadow = false; m.receiveShadow = false; return m; };
  const spark = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  part(r, glossy('#fbf8f4', { roughness: 0.2, emissive: new THREE.Color('#3a3634') }), 0, 0, 0, 0.7);
  part(r * 0.72, glossy(iris), -s * r * 0.08, -r * 0.04, r * 0.46, 0.55);
  part(r * 0.46, glossy('#141010'), -s * r * 0.1, -r * 0.04, r * 0.74, 0.45);
  const s1 = part(r * 0.2, spark, -s * r * 0.3, r * 0.28, r * 0.89, 0.35);
  const s2 = part(r * 0.09, spark, s * r * 0.16, -r * 0.28, r * 0.93, 0.5);
  const lid = mesh(E, new THREE.SphereGeometry(r * 1.08, 20, 10, 0, PI * 2, 0, PI * 0.5), coat, null, [1, 1, 0.98]);
  lid.castShadow = false; lid.receiveShadow = false; lid.rotation.x = -0.55;
  const shut = mesh(E, new THREE.TorusGeometry(r * 0.62, r * 0.065, 6, 24, PI * 0.7), std('#3a2a22'), [0, r * 0.2, r * 1.08]); // closed eye: a soft curve
  shut.rotation.z = PI * 1.15; shut.castShadow = false; shut.visible = false;
  lid.userData = { shut, sparks: [s1, s2] };
  if (lashes) { const dark = std('#3a2c24'); for (const a of [-0.55, 0, 0.55]) { const l = limb([[sin(a) * r, 0, cos(a) * r, r * 0.09], [sin(a) * r * 1.35, r * 0.1, cos(a) * r * 1.35, r * 0.025]], dark, 6, 2); lid.add(l); } }
  return lid;
}

/** ears on their own pivots so they can flick */
function ears(head, { x, y, z, out, up, back, r, mat, inner }) {
  return [1, -1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * x, y, z); head.add(g);
    g.add(limb([[0, 0, 0, r * 0.65, r * 0.45], [s * out * 0.55, up * 0.55, -back * 0.5, r, r * 0.4], [s * out, up, -back, r * 0.25, r * 0.18]], mat, 12, 4));
    g.add(limb([[s * out * 0.28, up * 0.28, -back * 0.25 + r * 0.34, r * 0.3, r * 0.14], [s * out * 0.58, up * 0.58, -back * 0.52 + r * 0.34, r * 0.56, r * 0.14], [s * out * 0.82, up * 0.82, -back * 0.8 + r * 0.24, r * 0.15, r * 0.08]], inner, 10, 3));
    return g;
  });
}

// ---------- camel tack ----------
/** a cloth draped over back and hump: rays from the body axis to the outermost of trunk and hump, striped with vertex colours */
function blanket(parent, hump, cols, { z0 = -0.46, z1 = 0.34, open = 1.72 } = {}) {
  const NZ = 36; const NA = 48; const axisY = 1.17;
  const trunk = (z) => (z < -0.45 ? 0.3 : 0.335);
  const radius = (a, z) => {
    const sx = sin(a); const cy = cos(a); const tr = trunk(z);
    let d = 1 / hypot(sx / tr, cy / (tr + 0.005));
    const kz = 1 - ((z - hump.z) / hump.rz) ** 2;
    if (kz > 0) { // far hit of the ray with the hump's cross-section ellipse
      const ex = hump.rx * Math.sqrt(kz); const ey = hump.ry * Math.sqrt(kz); const oy = hump.y - axisY;
      const A = (sx / ex) ** 2 + (cy / ey) ** 2; const B = -2 * cy * oy / (ey * ey); const C = (oy / ey) ** 2 - 1; const D = B * B - 4 * A * C;
      if (D > 0) d = max(d, (-B + Math.sqrt(D)) / (2 * A));
    }
    return d + 0.022;
  };
  const pos = []; const col = []; const idx = []; const c = cols.map((x) => new THREE.Color(x));
  const at = (i, j) => { const z = z0 + (z1 - z0) * i / NZ; const a = -open + 2 * open * j / NA; const d = radius(a, z); return V(sin(a) * d, axisY + cos(a) * d, z); };
  const shade = (i, j) => { const e = min(j, NA - j); const f = min(i, NZ - i); if (e < 3 || f < 3) return c[1]; if ((e >= 6 && e < 9) || (f >= 6 && f < 8)) return c[2]; return c[0]; };
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { // one flat colour per cell keeps the stripes crisp
    const n = pos.length / 3; const k = shade(i + 0.5, j + 0.5);
    for (const p of [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]) { pos.push(p.x, p.y, p.z); col.push(k.r, k.g, k.b); }
    idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  mesh(parent, g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  const gold = std(cols[1], { roughness: 0.6 });
  for (let i = 1; i < 9; i++) for (const j of [0, NA]) { // tassels along both hems
    const p = at(Math.round(i * NZ / 9), j); const s = j ? 1 : -1;
    ball(parent, 0.016, gold, [p.x + s * 0.008, p.y - 0.018, p.z], null, 10);
    mesh(parent, new THREE.ConeGeometry(0.024, 0.07, 10), gold, [p.x + s * 0.008, p.y - 0.062, p.z]);
  }
}

/** saddle bags on both sides, a rolled rug behind the hump and a soft bundle */
function packs(parent, V_) {
  const bag = std(V_.bag); const trim = std(V_.cloth[1], { roughness: 0.6 }); const roll = std(V_.roll); const strap = std('#8a6a52');
  for (const s of [1, -1]) {
    parent.add(limb([[s * 0.42, 1.08, -0.3, 0.07, 0.1], [s * 0.44, 1.07, -0.14, 0.11, 0.16], [s * 0.42, 1.08, 0.06, 0.07, 0.1]], bag, 16, 5));
    parent.add(limb([[s * 0.47, 1.17, -0.3, 0.05, 0.035], [s * 0.5, 1.17, -0.13, 0.075, 0.045], [s * 0.47, 1.17, 0.05, 0.05, 0.035]], trim, 12, 4));
    ball(parent, 0.028, std('#e7cd6c', { roughness: 0.35, metalness: 0.7 }), [s * 0.56, 1.12, -0.13], [0.6, 1, 1], 12);
    for (const z of [-0.26, 0.02]) parent.add(limb([[s * 0.345, 1.27, z, 0.012], [s * 0.43, 1.19, z, 0.012]], strap, 8, 3));
  }
  const g = new THREE.Group(); g.position.set(0, 1.55, -0.54); parent.add(g);
  g.add(limb([[-0.3, 0, 0, 0.095], [0, 0.012, 0, 0.1], [0.3, 0, 0, 0.095]], roll, 18, 5));
  for (const x of [-0.17, 0.17]) mesh(g, new THREE.TorusGeometry(0.103, 0.015, 8, 28), trim, [x, 0.006, 0]).rotation.y = PI / 2;
  for (const x of [-0.375, 0.375]) ball(g, 0.042, trim, [x, 0, 0], [0.45, 1, 1], 14);
}

const CAMELS = [
  // 0 gold/red: bossy, head held high
  { coat: '#d8c6a4', pale: '#efe7d6', cloth: ['#c4323c', '#e9c65a', '#f7efdc'], bag: '#a8434a', roll: '#f0e2bd', neck: -0.07, lid: 0, tilt: 0, hump: { y: 1.4, z: -0.08, rx: 0.27, ry: 0.35, rz: 0.37 }, iris: '#5a3418' },
  // 1 teal: curious, head tipped
  { coat: '#e4dccb', pale: '#f5f1e8', cloth: ['#1f8d8a', '#f4f1e6', '#8fd2c8'], bag: '#2f7f86', roll: '#bfe0d8', neck: 0.02, lid: 0, tilt: 0.13, hump: { y: 1.41, z: -0.03, rx: 0.25, ry: 0.34, rz: 0.33 }, iris: '#2f5a58' },
  // 2 purple: sleepy, round and low-necked
  { coat: '#b9a79b', pale: '#e6ded4', cloth: ['#73509f', '#e3d3f2', '#b597d8'], bag: '#5f4787', roll: '#cdb7e6', neck: 0.13, lid: 0.36, tilt: -0.08, hump: { y: 1.38, z: -0.12, rx: 0.3, ry: 0.35, rz: 0.4 }, iris: '#4a3550' },
];

export class Beast {
  constructor(kind, variant = 0) {
    this.kind = kind; this.variant = variant;
    this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body);
    this.neck = new THREE.Group(); this.neck.rotation.order = 'YXZ'; this.head = new THREE.Group(); this.head.rotation.order = 'YXZ';
    this.tail = new THREE.Group(); this.body.add(this.neck, this.tail); this.neck.add(this.head);
    this.lids = []; this.ears = []; this.legs = {}; this.jaw = null; this.rope = null;
    if (kind === 'camel') this.camel(CAMELS[variant % 3]); else if (kind === 'donkey') this.donkey(); else if (kind === 'lamb') this.lamb(); else throw new Error(`Beast: unknown kind ${kind}`);
    this.seed = { camel: 3, donkey: 11, lamb: 17 }[kind] + variant * 7;
    this.pose({ pos: V(), heading: 0, walk: 0, walkK: 0, t: 0 });
  }

  /** legs: upper + lower solved by IK to the ankle, then a foot that stays level on the ground */
  leg(name, { hip, a, b, c, pz = 0, upper, lower, foot }) {
    const bend = name[0] === 'F' ? 1 : -1; const side = name[1] === 'L' ? 1 : -1;
    const H = new THREE.Group(); H.position.set(side * hip[0], hip[1], hip[2]); H.rotation.order = 'ZXY'; this.body.add(H);
    const K = new THREE.Group(); K.position.y = -a; H.add(K);
    const F = new THREE.Group(); F.position.y = -b; K.add(F);
    upper(H, a, bend); lower(K, b, bend); foot(F, c, pz);
    const contact = new THREE.Object3D(); contact.position.set(0, -c, pz); F.add(contact);
    this.legs[name] = { H, K, F, contact, a, b, c, pz, bend, home: V(side * hip[0], 0, hip[2] + bend * 0.015) };
  }

  camel(V_) {
    this.length = 2.1; this.radius = 0.56; this.stride = 0.85; this.lift = 0.11; this.bob = 0.018; this.look = V_;
    this.headTop = 1.88; this.pivotY = 1.1; this.span = 0.55;
    const coat = fur(V_.coat); const pale = fur(V_.pale); const dark = std('#4a3830', { roughness: 0.6 }); const blush = std('#e79c9c'); const pad = std('#8d7a6e');
    const B = this.body;
    B.add(limb([[0, 1.17, -0.66, 0.22, 0.23], [0, 1.18, -0.46, 0.325, 0.33], [0, 1.15, -0.05, 0.34, 0.325], [0, 1.18, 0.33, 0.315, 0.34], [0, 1.22, 0.55, 0.21, 0.26]], coat, 30, 7));
    const h = V_.hump; ball(B, 1, coat, [0, h.y, h.z], [h.rx, h.ry, h.rz], 36);
    blanket(B, h, V_.cloth); packs(B, V_);
    this.tail.position.set(0, 1.25, -0.82);
    this.tail.add(limb([[0, 0, 0, 0.055], [0, -0.2, -0.1, 0.035], [0, -0.42, -0.11, 0.028]], coat, 10, 4));
    ball(this.tail, 0.07, std('#8f7564'), [0, -0.48, -0.11], [0.85, 1.35, 0.85], 14);
    // neck: a soft swan curve
    this.neck.position.set(0, 1.22, 0.5);
    this.neck.add(limb([[0, 0, -0.06, 0.18, 0.21], [0, -0.04, 0.17, 0.14, 0.17], [0, 0.14, 0.34, 0.11, 0.125], [0, 0.34, 0.38, 0.1, 0.105], [0, 0.47, 0.39, 0.095, 0.1]], coat, 20, 7));
    this.head.position.set(0, 0.49, 0.41);
    const Hd = this.head;
    ball(Hd, 0.155, coat, [0, 0.015, 0.02], [1, 0.98, 1.02], 32);
    Hd.add(limb([[0, -0.03, 0.06, 0.105, 0.09], [0, -0.07, 0.17, 0.088, 0.076], [0, -0.09, 0.245, 0.098, 0.078]], pale, 22, 5));
    for (const s of [1, -1]) {
      this.lids.push(eye(Hd, s, { pos: [0.084, 0.072, 0.122], r: 0.056, yaw: 0.46, coat, iris: V_.iris, lashes: true }));
      ball(Hd, 0.011, pad, [s * 0.034, -0.062, 0.324], [0.7, 1.2, 0.5], 10);
      ball(Hd, 0.032, blush, [s * 0.096, -0.07, 0.19], [0.45, 0.8, 1], 14);
    }
    const smile = mesh(Hd, new THREE.TorusGeometry(0.052, 0.0075, 8, 28, PI * 0.72), dark, [0, -0.082, 0.327]); smile.rotation.z = PI * 1.14; smile.rotation.x = -0.12;
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.11, 0.09); Hd.add(this.jaw);
    this.jaw.add(limb([[0, -0.02, 0, 0.06, 0.04], [0, -0.044, 0.09, 0.055, 0.03], [0, -0.05, 0.15, 0.05, 0.026]], pale, 16, 4));
    this.ears = ears(Hd, { x: 0.11, y: 0.11, z: -0.035, out: 0.08, up: 0.085, back: 0.02, r: 0.042, mat: coat, inner: blush });
    // forelock, halter, lead rope
    const hair = fur(V_.coat === '#b9a79b' ? '#9d8a80' : '#c3ac8c');
    for (const [x, y, z, r] of [[0, 0.17, 0.02, 0.055], [0.045, 0.158, 0.04, 0.038], [-0.045, 0.158, 0.035, 0.04], [0.01, 0.19, -0.015, 0.034]]) ball(Hd, r, hair, [x, y, z], null, 14);
    const tack = std(V_.cloth[0], { roughness: 0.6 }); const gold = std('#e7cd6c', { roughness: 0.3, metalness: 0.75 });
    for (const s of [1, -1]) {
      Hd.add(limb([[s * 0.147, 0.066, 0.07, 0.011], [s * 0.135, -0.03, 0.12, 0.011], [s * 0.098, -0.08, 0.19, 0.011]], tack, 8, 4));
      mesh(Hd, new THREE.TorusGeometry(0.02, 0.006, 8, 18), gold, [s * 0.102, -0.085, 0.193]).rotation.y = s * PI / 2;
    }
    const brow = limb([[-0.145, 0.065, 0.075, 0.015], [-0.095, 0.125, 0.12, 0.015], [0, 0.148, 0.14, 0.015], [0.095, 0.125, 0.12, 0.015], [0.145, 0.065, 0.075, 0.015]], tack, 8, 5); Hd.add(brow);
    ball(Hd, 0.03, gold, [0, 0.142, 0.156], [1, 1, 0.55], 14);
    if (this.variant % 3 === 0) { ball(Hd, 0.038, std(V_.cloth[0]), [0, 0.21, 0.09], [0.75, 1.4, 0.75], 14); ball(Hd, 0.018, gold, [0, 0.17, 0.11], null, 10); }
    const collar = mesh(this.neck, new THREE.TorusGeometry(0.128, 0.017, 8, 44), tack, [0, 0.12, 0.325], [1, 1.08, 1]); collar.rotation.x = -0.88;
    for (let i = -2; i <= 2; i++) { const a = -PI / 2 + i * 0.42; const q = V(cos(a) * 0.14, sin(a) * 0.156, 0).applyEuler(collar.rotation).add(collar.position); ball(this.neck, 0.03, gold, [q.x, q.y - 0.02, q.z + 0.008], null, 12); }
    this.ropeFrom = new THREE.Object3D(); this.ropeFrom.position.set(0.108, -0.11, 0.193); Hd.add(this.ropeFrom);
    const ropeMat = std('#e4d5b0');
    this.rope = Array.from({ length: 10 }, () => mesh(this.group, new THREE.CylinderGeometry(0.011, 0.011, 1, 7), ropeMat));
    this.ropeKnot = ball(this.group, 0.028, tack, [0, 1, 0], null, 12); this.ropeEnd = V();
    for (const name of ['FL', 'FR', 'BL', 'BR']) {
      const front = name[0] === 'F';
      this.leg(name, {
        hip: front ? [0.2, 1.05, 0.38] : [0.2, 1.08, -0.47], a: front ? 0.5 : 0.53, b: front ? 0.47 : 0.49, c: 0.13, pz: 0.02,
        upper: (g, a) => g.add(limb([[0, 0.05, 0, front ? 0.11 : 0.13, front ? 0.14 : 0.17], [0, -a * 0.5, 0, 0.078, 0.088], [0, -a, 0, 0.062, 0.064]], coat, 16, 5)),
        lower: (g, b) => { ball(g, 0.065, coat, [0, 0, 0], null, 16); g.add(limb([[0, 0, 0, 0.062], [0, -b * 0.55, 0, 0.05], [0, -b, 0, 0.056]], coat, 14, 4)); },
        foot: (g, c, pz) => { // a round padded foot with two toes
          g.add(limb([[0, 0.01, 0, 0.058], [0, -c * 0.55, pz * 0.5, 0.066]], coat, 14, 3));
          ball(g, 0.108, coat, [0, -c + 0.05, pz], [1, 0.54, 1.12], 20);
          mesh(g, new THREE.CylinderGeometry(0.1, 0.092, 0.03, 24), pad, [0, -c + 0.015, pz], [1, 1, 1.12]);
          for (const x of [-0.045, 0.045]) ball(g, 0.038, pad, [x, -c + 0.032, pz + 0.095], [1, 0.85, 0.9], 12);
        },
      });
    }
  }

  donkey() {
    this.length = 1.3; this.radius = 0.27; this.stride = 0.46; this.lift = 0.065; this.bob = 0.01; this.headTop = 1.12; this.pivotY = 0.66; this.span = 0.33;
    this.look = { neck: 0, lid: 0.1, tilt: 0 };
    const coat = fur('#b4b2b4'); const white = fur('#f1efec'); const dark = std('#4c4648'); const mane = std('#6c666a'); const blush = std('#e2a0a6'); const B = this.body;
    B.add(limb([[0, 0.67, -0.46, 0.15, 0.16], [0, 0.69, -0.3, 0.215, 0.215], [0, 0.63, -0.03, 0.235, 0.22], [0, 0.66, 0.24, 0.215, 0.225], [0, 0.71, 0.4, 0.14, 0.17]], coat, 26, 6));
    B.add(limb([[0, 0.52, -0.25, 0.13, 0.09], [0, 0.47, -0.02, 0.165, 0.09], [0, 0.52, 0.22, 0.12, 0.09]], white, 18, 4));
    this.tail.position.set(0, 0.76, -0.58);
    this.tail.add(limb([[0, 0, 0, 0.035], [0, -0.18, -0.07, 0.02], [0, -0.33, -0.08, 0.018]], coat, 8, 4));
    ball(this.tail, 0.048, mane, [0, -0.37, -0.08], [0.85, 1.4, 0.85], 12);
    this.neck.position.set(0, 0.74, 0.36);
    this.neck.add(limb([[0, -0.03, -0.03, 0.12, 0.15], [0, 0.14, 0.1, 0.095, 0.11], [0, 0.26, 0.17, 0.085, 0.09]], coat, 18, 6));
    for (let i = 0; i < 6; i++) ball(this.neck, 0.045, mane, [0, 0.08 + i * 0.047, -0.055 + i * 0.038], [0.6, 1, 1], 12);
    this.head.position.set(0, 0.28, 0.2);
    const H = this.head;
    ball(H, 0.125, coat, [0, 0.012, 0.005], [1, 0.98, 1.02], 28);
    H.add(limb([[0, -0.015, 0.05, 0.098, 0.088], [0, -0.055, 0.15, 0.08, 0.07], [0, -0.075, 0.21, 0.088, 0.072]], white, 20, 5));
    for (const s of [1, -1]) {
      this.lids.push(eye(H, s, { pos: [0.063, 0.048, 0.1], r: 0.043, yaw: 0.5, coat }));
      ball(H, 0.014, dark, [s * 0.036, -0.052, 0.283], [0.8, 1, 0.5], 10);
      ball(H, 0.026, blush, [s * 0.088, -0.052, 0.16], [0.45, 0.8, 1], 12);
    }
    const smile = mesh(H, new THREE.TorusGeometry(0.038, 0.006, 8, 24, PI * 0.72), dark, [0, -0.085, 0.291]); smile.rotation.z = PI * 1.14;
    for (const [x, y, r] of [[0, 0.14, 0.038], [0.034, 0.128, 0.027], [-0.034, 0.128, 0.027]]) ball(H, r, mane, [x, y, 0.015], null, 12);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.095, 0.08); H.add(this.jaw);
    this.jaw.add(limb([[0, -0.01, 0, 0.05, 0.03], [0, -0.022, 0.11, 0.05, 0.024]], white, 14, 4));
    this.ears = ears(H, { x: 0.07, y: 0.09, z: -0.025, out: 0.09, up: 0.21, back: 0.03, r: 0.052, mat: coat, inner: blush });
    for (const name of ['FL', 'FR', 'BL', 'BR']) {
      const front = name[0] === 'F';
      this.leg(name, {
        hip: front ? [0.13, 0.62, 0.26] : [0.135, 0.65, -0.32], a: front ? 0.29 : 0.31, b: front ? 0.29 : 0.3, c: 0.09, pz: 0.008,
        upper: (g, a) => g.add(limb([[0, 0.04, 0, front ? 0.075 : 0.095, front ? 0.095 : 0.12], [0, -a * 0.6, 0, 0.05, 0.056], [0, -a, 0, 0.04]], coat, 14, 4)),
        lower: (g, b) => g.add(limb([[0, 0, 0, 0.043], [0, -b, 0, 0.034]], coat, 12, 3)),
        foot: (g, c, pz) => { g.add(limb([[0, 0, 0, 0.038], [0, -c * 0.55, pz, 0.042]], white, 12, 3)); mesh(g, new THREE.CylinderGeometry(0.046, 0.058, 0.055, 18), dark, [0, -c + 0.0275, pz], [1, 1, 1.12]); },
      });
    }
  }

  lamb() {
    this.length = 0.48; this.radius = 0.16; this.stride = 0.2; this.lift = 0.03; this.bob = 0.006; this.headTop = 0.46; this.pivotY = 0.22; this.span = 0.12;
    this.look = { neck: 0, lid: 0, tilt: 0.08 };
    const wool = fur('#f6f3ee'); const face = fur('#3b3437'); const hoofM = std('#211d1f'); const blush = std('#c98089'); const B = this.body;
    ball(B, 1, wool, [0, 0.245, -0.035], [0.12, 0.11, 0.155], 24);
    const curls = (parent, n, cx, cy, cz, rx, ry, rz, r, seed) => {
      const R = rnd(seed); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 9), wool, n); const m = new THREE.Matrix4(); const q = new THREE.Quaternion();
      for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n; const rr = Math.sqrt(1 - y * y); const a = i * 2.39996; const s = 0.82 + R() * 0.36; m.compose(V(cx + cos(a) * rr * rx, cy + y * ry, cz + sin(a) * rr * rz), q, V(s, s, s)); im.setMatrixAt(i, m); }
      im.castShadow = true; im.receiveShadow = true; parent.add(im);
    };
    curls(B, 90, 0, 0.245, -0.035, 0.118, 0.108, 0.152, 0.043, 29);
    this.tail.position.set(0, 0.27, -0.2);
    ball(this.tail, 0.043, wool, [0, -0.01, -0.012], [1, 1.2, 1], 14);
    this.neck.position.set(0, 0.28, 0.085);
    this.neck.add(limb([[0, -0.02, -0.01, 0.062], [0, 0.05, 0.05, 0.05]], wool, 14, 4));
    this.head.position.set(0, 0.075, 0.075);
    const H = this.head;
    ball(H, 0.078, face, [0, 0.005, 0.005], [1, 0.98, 1], 24);
    H.add(limb([[0, -0.012, 0.035, 0.05, 0.042], [0, -0.026, 0.083, 0.042, 0.034]], face, 16, 4));
    for (const s of [1, -1]) {
      this.lids.push(eye(H, s, { pos: [0.036, 0.018, 0.062], r: 0.028, yaw: 0.45, coat: face, iris: '#4a3024' }));
      ball(H, 0.0035, blush, [s * 0.012, -0.022, 0.122], [1, 1.2, 0.6], 8);
      ball(H, 0.015, blush, [s * 0.05, -0.028, 0.07], [0.5, 0.75, 1], 10);
    }
    const smile = mesh(H, new THREE.TorusGeometry(0.018, 0.0028, 6, 18, PI * 0.72), blush, [0, -0.033, 0.12]); smile.rotation.z = PI * 1.14;
    curls(H, 16, 0, 0.074, -0.012, 0.038, 0.022, 0.035, 0.027, 41);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.043, 0.04); H.add(this.jaw);
    this.jaw.add(limb([[0, 0, 0, 0.026, 0.017], [0, -0.006, 0.045, 0.026, 0.013]], face, 10, 3));
    this.ears = ears(H, { x: 0.066, y: 0.038, z: -0.012, out: 0.07, up: -0.012, back: 0.01, r: 0.025, mat: face, inner: blush });
    for (const name of ['FL', 'FR', 'BL', 'BR']) {
      const front = name[0] === 'F';
      this.leg(name, {
        hip: [0.058, 0.18, front ? 0.055 : -0.105], a: 0.087, b: 0.085, c: 0.028, pz: 0.004,
        upper: (g, a) => { g.add(limb([[0, 0.01, 0, 0.028], [0, -a, 0, 0.019]], face, 10, 3)); ball(g, 0.04, wool, [0, 0, 0], null, 12); },
        lower: (g, b) => g.add(limb([[0, 0, 0, 0.019], [0, -b, 0, 0.017]], face, 10, 3)),
        foot: (g, c, pz) => mesh(g, new THREE.CylinderGeometry(0.02, 0.025, 0.03, 12), hoofM, [0, -c + 0.015, pz]),
      });
    }
  }

  /**
   * o: { pos (world, on the ground), heading (rotation.y), walk (m walked), walkK 0..1, t, headYaw (+ = left), headDip (radians, + = down),
   *      optional: path(d) -> {pos, heading} at walked distance d (hooves stay planted through turns),
   *                ground(x, z) -> floor y (dune slope), rope (world Vector3 the camel's lead rope end goes to, e.g. a king's hand) }
   */
  pose(o) {
    const { pos, heading = 0, walk = 0, t = 0, headYaw = 0, headDip = 0 } = o;
    const k = clamp(o.walkK ?? 0); const ph = this.seed * 1.7; const L_ = this.look; const G = this.group; const B = this.body;
    G.position.copy(pos); G.rotation.set(0, heading, 0);
    const cyc = walk / this.stride;
    const breathe = sin(t * (this.kind === 'lamb' ? 3 : 1.7) + ph) * 0.005;
    // ground slope: body pitch averaged over its length
    let pitch = 0; const sh = sin(heading); const ch = cos(heading);
    if (o.ground) pitch = -atan2(o.ground(pos.x + sh * this.span, pos.z + ch * this.span) - o.ground(pos.x - sh * this.span, pos.z - ch * this.span), 2 * this.span);
    B.rotation.set(pitch, 0, sin(cyc * PI * 2) * 0.022 * k);
    const dy = breathe - this.bob * k + this.bob * 0.6 * sin(cyc * PI * 4) * k - abs(Math.tan(pitch)) * this.stride * DUTY * 0.75; // a slight crouch on slopes keeps every hoof in reach
    const piv = V(0, this.pivotY, 0); B.position.copy(piv).sub(piv.clone().applyQuaternion(B.quaternion)); B.position.y += dy; B.updateMatrix();

    // head, neck, ears, lids, jaw, tail
    const held = (every, salt) => { // uneven held looks, -1..1
      const x = (t + ph * 1.3) / every; const i = floor(x); const r = (n) => { const q = sin((n + salt + this.seed) * 127.1) * 43758.5453; return (q - floor(q)) * 2 - 1; };
      return r(i) + (r(i + 1) - r(i)) * smooth((x - i - 0.65) / 0.35);
    };
    const nod = sin(cyc * PI * 4 + 0.7) * (this.kind === 'camel' ? 0.075 : 0.05) * k;
    const idle = 1 - 0.7 * k;
    const dip = headDip + L_.neck * (1 - clamp(headDip));
    this.neck.rotation.set(dip + held(3.1, 2) * 0.035 * idle + nod, headYaw * 0.6 + held(4.3, 5) * 0.07 * idle, 0);
    this.head.rotation.set(-dip * 0.5 - nod * 0.6 + held(2.6, 9) * 0.05 * idle, headYaw * 0.4 + held(3.7, 13) * 0.09 * idle, L_.tilt * idle + held(5.1, 17) * 0.04);
    const bk = ((t + ph) % 3.7) / (L_.lid > 0.2 ? 0.5 : 0.18); const blink = bk < 1 ? sin(PI * bk) : 0;
    const slow = L_.lid > 0.2 ? smooth(sin(t * 0.37 + ph) * 2 - 1) * 0.3 : 0; // the sleepy one dozes now and then
    const closed = clamp(L_.lid + slow + blink);
    for (const lid of this.lids) { lid.rotation.x = -0.55 + closed * 2.05; lid.userData.shut.visible = closed > 0.82; for (const sp of lid.userData.sparks) sp.visible = closed < 0.55; }
    if (this.jaw) this.jaw.rotation.x = max(0, sin(t * 4.6 + ph)) * 0.1 * smooth(sin(t * 0.53 + ph) * 3 - 1.4);
    this.ears.forEach((e, i) => { const s = i ? -1 : 1; e.rotation.z = -s * max(0, sin(t * 1.55 + ph + i * 2.2)) ** 18 * 0.45; e.rotation.x = -0.12 * k * max(0, sin(cyc * PI * 4)); });
    this.tail.rotation.set(max(0, sin(t * 0.9 + ph)) ** 8 * 0.35, 0, sin(t * 2.3 + ph) * 0.1 + max(0, sin(t * 0.61 + ph)) ** 12 * sin(t * 9) * 0.5);
    if (this.kind === 'lamb') this.tail.rotation.z += sin(t * 14) * 0.5 * smooth(sin(t * 0.8 + ph) * 3 - 1.8);

    // legs
    const toLocal = B.matrix.clone().invert();
    const floorAt = (x, z) => (o.ground ? o.ground(pos.x + x * ch + z * sh, pos.z - x * sh + z * ch) - pos.y : 0);
    // where this foot stands while the body is at walked distance d (in the group's frame now)
    const plant = (leg, d) => {
      const P = o.path?.(d);
      if (!P) return { x: leg.home.x, z: leg.home.z + (d - walk) };
      const c = cos(P.heading); const s = sin(P.heading);
      const wx = P.pos.x + leg.home.x * c + leg.home.z * s - pos.x; const wz = P.pos.z - leg.home.x * s + leg.home.z * c - pos.z;
      return { x: wx * ch - wz * sh, z: wx * sh + wz * ch };
    };
    const PH = this.phases || PHASE;
    for (const [name, leg] of Object.entries(this.legs)) {
      const x = cyc - PH[name]; const n = floor(x); const u = x - n;
      const stanceAt = (i) => plant(leg, (i + PH[name] + DUTY / 2) * this.stride);
      let p = stanceAt(n); let y = floorAt(p.x, p.z); let toe = 0;
      if (u >= DUTY) {
        const w = (u - DUTY) / (1 - DUTY); const e = smooth(w); const q = stanceAt(n + 1);
        y += (floorAt(q.x, q.z) - y) * e + sin(PI * w) * this.lift * (leg.bend > 0 ? 1 : 0.75) * k;
        p = { x: p.x + (q.x - p.x) * e, z: p.z + (q.z - p.z) * e }; toe = sin(PI * w) ** 2 * 0.55 * k;
      }
      // ankle target = sole point minus the (tipped) ankle-to-sole offset, then two-bone IK in the hip's rolled plane
      const off = V(0, -leg.c, leg.pz).applyAxisAngle(X_AXIS, toe);
      const tg = V(p.x, y, p.z).sub(off).applyMatrix4(toLocal).sub(leg.H.position);
      const roll = atan2(tg.x, -tg.y); const down = hypot(tg.x, tg.y);
      const want = hypot(down, tg.z); const d = clamp(want, abs(leg.a - leg.b) + 0.005, (leg.a + leg.b) * 0.9995);
      leg.over = want - d;
      const A = acos(clamp((leg.a * leg.a + d * d - leg.b * leg.b) / (2 * leg.a * d), -1, 1));
      const C = PI - acos(clamp((leg.a * leg.a + leg.b * leg.b - d * d) / (2 * leg.a * leg.b), -1, 1));
      leg.H.rotation.set(-(atan2(tg.z, down) + A * leg.bend), 0, roll);
      leg.K.rotation.x = C * leg.bend;
      leg.F.quaternion.copy(B.quaternion).multiply(leg.H.quaternion).multiply(leg.K.quaternion).invert().multiply(new THREE.Quaternion().setFromAxisAngle(X_AXIS, toe));
      leg.stance = u < DUTY;
    }
    if (this.rope) this.tie(o.rope);
  }

  /** the lead rope: hangs from the halter, or runs to a world point (a hand) */
  tie(to) {
    this.group.updateMatrixWorld(true);
    const a = this.group.worldToLocal(this.ropeFrom.getWorldPosition(V()));
    const b = to ? this.group.worldToLocal(to.clone()) : V(a.x + 0.09, max(0.04, a.y - 0.6), a.z - 0.06);
    const mid = a.clone().lerp(b, 0.5); mid.x += 0.05; mid.y = max(0.03, mid.y - (to ? 0.14 : 0.02));
    const at = (u) => a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(mid, 2 * u * (1 - u)).addScaledVector(b, u * u);
    let p = a;
    this.rope.forEach((m, i) => { const q = at((i + 1) / this.rope.length); const d = q.clone().sub(p); const len = d.length(); m.position.copy(p).addScaledVector(d, 0.5); m.scale.set(1, len * 1.08, 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); p = q; });
    this.ropeKnot.position.copy(b); this.ropeEnd.copy(b);
  }

  /** world position of the lead rope's free end (camels) */
  ropePoint() { return this.group.localToWorld(this.ropeEnd.clone()); }
}
