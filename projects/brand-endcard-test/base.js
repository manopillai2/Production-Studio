// Bunny Meadow 3D stage: code-built Pip, meadow, and every composition (stills and intro frames).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PALETTE as P, logo, word, THEMES } from './art.mjs';

const G = await (await fetch('./glyphs.json')).json();
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.38;
scene.add(new THREE.HemisphereLight('#dff2ff', '#b9d98a', 1.05));
const key = new THREE.DirectionalLight('#fff1dc', 2.0); key.position.set(-3.5, 4.5, 5); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -3.5 }); scene.add(key);
const rim = new THREE.DirectionalLight('#bfe0ff', 1.3); rim.position.set(4, 3, -4); scene.add(rim);

const soft = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.72, sheen: 0.6, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffffff').lerp(new THREE.Color(color), 0.6), ...o });
const gloss = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, ...o });
const mesh = (geo, mat, parent, pos, scale, rot) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (scale) m.scale.set(...scale); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const ball = new THREE.SphereGeometry(1, 64, 48);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- head: one smooth mesh with cheek volume; the white muzzle and blush are painted per vertex ----------
function headGeometry() {
  const g = new THREE.SphereGeometry(1, 240, 180); const p = g.attributes.position; const col = [];
  const fur = new THREE.Color(P.pipBlue); const white = new THREE.Color(P.cream); const pink = new THREE.Color(P.blush);
  const cheeks = [new THREE.Vector3(-0.62, -0.42, 0.66).normalize(), new THREE.Vector3(0.62, -0.42, 0.66).normalize()];
  const v = new THREE.Vector3(); const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); const d = v.clone();
    const puff = cheeks.reduce((s, q) => s + 0.12 * Math.exp(-(d.distanceToSquared(q)) / 0.11), 0);
    v.set(d.x * 1.24, d.y * 1.03, d.z * 1.0).multiplyScalar(1 + puff);
    p.setXYZ(i, v.x, v.y, v.z);
    // muzzle: below a soft M-shaped line on the front
    const line = -0.17 - 0.1 * d.x * d.x + 0.12 * Math.exp(-(d.x * d.x) / 0.012) - 0.05 * Math.exp(-((Math.abs(d.x) - 0.3) ** 2) / 0.02);
    const m = smooth(0.025, -0.025, d.y - line) * smooth(0.12, 0.42, d.z);
    c.copy(fur).lerp(white, m);
    const blush = cheeks.reduce((s, q) => s + Math.exp(-((d.x - q.x * 1.02) ** 2 / 0.016 + (d.y + 0.27) ** 2 / 0.006)), 0) * smooth(0.2, 0.5, d.z);
    c.lerp(pink, Math.min(0.75, blush * 0.75));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
}

/** A soft ear along a curve: flattened cross-section, rounded tip. */
function earGeometry(points, width, depth, from = 0, to = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)));
  const U = 80; const V = 40; const pos = []; const idx = [];
  for (let i = 0; i <= U; i++) {
    const s = i / U; const t = from + (to - from) * s; const c = curve.getPointAt(t); const tan = curve.getTangentAt(t);
    const side = new THREE.Vector3(0, 0, 1).cross(tan).normalize().negate(); const front = tan.clone().cross(side).normalize(); if (front.z < 0) front.negate();
    const shape = Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + s * 0.88)), 0.55) * (s > 0.97 ? Math.sqrt(Math.max(0, (1 - s) / 0.03)) : 1);
    for (let j = 0; j <= V; j++) {
      const a = (j / V) * Math.PI * 2; const q = c.clone().addScaledVector(side, Math.cos(a) * width * shape).addScaledVector(front, Math.sin(a) * depth * shape);
      pos.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j; const b = a + V + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function ear(points, inner, innerFrom) {
  const g = new THREE.Group(); const base = new THREE.Vector3(...points[0]); g.position.copy(base);
  const local = points.map((q) => [q[0] - base.x, q[1] - base.y, q[2] - base.z]);
  mesh(earGeometry(local, 0.34, 0.17), soft(P.pipBlue), g);
  const lift = local.map((q) => [q[0], q[1], q[2] + 0.14]);
  mesh(earGeometry(lift, 0.19, 0.07, innerFrom, 0.93), soft(inner), g);
  return g;
}

function buildPip() {
  const pip = new THREE.Group(); const head = new THREE.Group(); const big = new THREE.Group(); pip.add(big); big.add(head); const place = () => { big.scale.setScalar(1.12); big.position.y = -0.04; };
  const skull = mesh(headGeometry(), soft('#ffffff', { vertexColors: true, sheenColor: new THREE.Color('#9fd8ff'), sheen: 0.35 }), head);
  skull.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  const onFace = (x, y, off = 0) => { ray.set(new THREE.Vector3(x, y, 4), new THREE.Vector3(0, 0, -1)); const h = ray.intersectObject(skull)[0]; return new THREE.Vector3(x, y, (h ? h.point.z : 0.6) + off); };

  const earL = ear([[-0.48, 0.72, -0.08], [-0.82, 1.45, -0.1], [-1.0, 2.15, -0.05], [-0.98, 2.62, 0]], P.blush, 0.1);
  const earR = ear([[0.46, 0.74, -0.08], [0.66, 1.65, -0.1], [0.95, 2.35, -0.05], [1.46, 2.45, 0.02], [1.7, 2.02, 0.08]], P.gold, 0.1);
  head.add(earL, earR);

  // hair tuft
  const tuft = new THREE.Group(); tuft.position.set(0.02, 0.97, 0.38); tuft.scale.setScalar(0.76); head.add(tuft);
  for (const [x, tip, h, w] of [[-0.2, -0.36, 0.34, 0.13], [0, 0.04, 0.55, 0.17], [0.19, 0.42, 0.38, 0.13]]) mesh(earGeometry([[x * 0.5, -0.08, 0], [x, h * 0.55, 0.06], [tip, h, 0.02]], w * 0.9, w * 0.65), soft('#ffffff', { emissive: '#6d6a66', emissiveIntensity: 0.35 }), tuft);

  // eyes: glossy dark eye, warm iris, two catch-lights; closed "happy" arcs for the smile
  const eyes = []; const arcs = [];
  for (const sx of [-1, 1]) {
    const at = onFace(sx * 0.47, 0.1, -0.05); const n = new THREE.Vector3(at.x / 1.5, at.y / 1.1, at.z).normalize();
    const e = new THREE.Group(); e.position.copy(at); e.lookAt(at.clone().add(new THREE.Vector3(n.x * 0.55, n.y * 0.4, 1))); head.add(e);
    mesh(ball, gloss('#24131f'), e, [0, 0, 0], [0.255, 0.31, 0.13]);
    const iris = mesh(ball, gloss('#8f4a24', { emissive: '#3a1606', emissiveIntensity: 0.5 }), e, [0, -0.055, 0.062], [0.19, 0.2, 0.082]);
    iris.castShadow = false;
    mesh(ball, gloss('#190c16'), e, [0, -0.02, 0.105], [0.11, 0.135, 0.05]);
    const dot = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    mesh(ball, dot, e, [0.085, 0.115, 0.15], [0.07, 0.082, 0.025]).castShadow = false;
    mesh(ball, dot, e, [-0.09, -0.13, 0.145], [0.034, 0.034, 0.014]).castShadow = false;
    eyes.push(e);
    const pts = [-0.23, -0.12, 0, 0.12, 0.23].map((dx) => onFace(sx * 0.47 + dx, 0.2 - (dx / 0.23) ** 2 * 0.17, 0.035));
    arcs.push(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.043, 12), soft('#2a1a2e'), head));
    // brow
    const brow = [-0.2, -0.07, 0.07, 0.18].map((dx) => onFace(sx * (0.5 + dx), 0.56 - ((dx - 0.0) / 0.2) ** 2 * 0.07, 0.015));
    arcs[arcs.length - 1].userData.brow = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(brow), 32, 0.028, 10), soft('#2f5d86'), head);
  }

  // nose, philtrum and open smile laid on the face surface
  const noseAt = onFace(0, -0.19, 0.015);
  mesh(ball, gloss(P.carrot, { roughness: 0.35 }), head, [noseAt.x, noseAt.y, noseAt.z], [0.13, 0.088, 0.07]);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([onFace(0, -0.26, 0.012), onFace(0, -0.31, 0.012), onFace(0, -0.355, 0.012)]), 12, 0.017, 8), soft('#5a2940'), head);
  const patch = (shape, color, off, parent) => {
    const g = new THREE.ShapeGeometry(shape, 48); const q = g.attributes.position;
    // subdivide by sampling the face under every vertex
    for (let i = 0; i < q.count; i++) { const v = onFace(q.getX(i), q.getY(i), off); q.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return mesh(g, soft(color, { side: THREE.DoubleSide, sheen: 0, roughness: 0.6 }), parent);
  };
  const mouth = new THREE.Group(); head.add(mouth);
  const lips = [];
  for (let i = 0; i <= 12; i++) { const k = i / 12; const x = -0.24 + 0.48 * k; lips.push([x, -0.365 - 0.05 * Math.sin(Math.PI * k)]); }
  for (let i = 12; i >= 0; i--) { const k = i / 12; const x = -0.24 + 0.48 * k; lips.push([x, -0.365 - 0.31 * Math.pow(Math.sin(Math.PI * k), 0.75)]); }
  // concentric rings keep the mouth lying on the curved face
  const centre = [0, -0.5];
  const fan = (outline, color, off, cx, cy) => {
    const R = 10; const pos = []; const idx = []; const N = outline.length;
    for (let r = 0; r <= R; r++) for (let i = 0; i < N; i++) { const k = r / R; const v = onFace(cx + (outline[i][0] - cx) * k, cy + (outline[i][1] - cy) * k, off); pos.push(v.x, v.y, v.z); }
    for (let r = 0; r < R; r++) for (let i = 0; i < N; i++) { const a = r * N + i; const b = r * N + ((i + 1) % N); idx.push(a, a + N, b, b, a + N, b + N); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return mesh(g, soft(color, { side: THREE.DoubleSide, sheen: 0, roughness: 0.65 }), mouth);
  };
  fan(lips, '#7c2747', 0.016, ...centre);
  fan(Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * 0.125, -0.595 + Math.sin((i / 24) * Math.PI * 2) * 0.058]), P.blush, 0.024, 0, -0.595);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lips.map((q) => onFace(q[0], q[1], 0.02)), true), 120, 0.016, 8, true), soft('#3d1830'), mouth);
  void patch;

  // chest fluff and body, mostly hidden by the meadow
  mesh(ball, soft(P.pipBlue), pip, [0, -1.35, -0.35], [0.95, 1.05, 0.75]);
  mesh(ball, soft(P.cream), pip, [0, -1.05, 0.12], [0.7, 0.55, 0.5]);

  // paws rest on the front of the meadow; the right one is golden
  const paws = [-1, 1].map((sx) => {
    const g = new THREE.Group(); const m = soft(sx > 0 ? P.gold : P.pipBlue);
    mesh(ball, m, g, [0, 0, 0], [0.34, 0.24, 0.3]);
    for (const t of [-0.17, 0, 0.17]) mesh(ball, m, g, [t, -0.07, 0.2], [0.13, 0.13, 0.15]);
    return g;
  });
  place(); return { pip, head, earL, earR, eyes, arcs, mouth, paws };
}

function flower3d(petal, mid, s) {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + Math.PI / 2; mesh(ball, soft(petal), g, [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], [0.14, 0.11, 0.055], [0, 0, a]); }
  mesh(ball, soft(mid), g, [0, 0, 0.05], [0.095, 0.095, 0.07]); g.scale.setScalar(s); return g;
}
function note3d(color) {
  const g = new THREE.Group(); const m = gloss(color, { roughness: 0.3 });
  mesh(ball, m, g, [0, 0, 0], [0.17, 0.125, 0.11], [0, 0, 0.4]);
  mesh(new THREE.CapsuleGeometry(0.036, 0.52, 8, 16), m, g, [0.135, 0.29, 0]);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.14, 0.56, 0], [0.32, 0.48, 0], [0.4, 0.33, 0], [0.34, 0.18, 0]].map((q) => new THREE.Vector3(...q))), 32, 0.05, 12), m, g);
  mesh(ball, m, g, [0.34, 0.18, 0], [0.05, 0.05, 0.05]);
  return g;
}

const pip = buildPip(); scene.add(pip.pip);
const meadow = new THREE.Group(); scene.add(meadow);
// two rounded hills in front, flat at the bottom
const hillBack = mesh(ball, soft(P.meadowLight, { sheen: 0.25 }), meadow, [-0.75, -2.28, 0.95], [2.3, 1.35, 0.55]);
const hillFront = mesh(ball, soft(P.meadow, { sheen: 0.25 }), meadow, [1.2, -2.5, 1.3], [2.25, 1.22, 0.55]);
const surface = (hill, x, y) => { const { position: c, scale: r } = hill; const k = 1 - ((x - c.x) / r.x) ** 2 - ((y - c.y) / r.y) ** 2; return c.z + r.z * Math.sqrt(Math.max(0, k)); };
const flowers = [[hillBack, -2.05, -1.5, '#ffffff', P.gold, 1.05], [hillFront, 2.25, -1.58, '#ffc2d1', P.gold, 1.12], [hillBack, -1.2, -1.74, '#fff0a8', P.carrot, 0.68], [hillFront, 0.55, -1.76, '#ffffff', P.gold, 0.6]].map(([h, x, y, a, b, s]) => {
  const f = flower3d(a, b, s); f.position.set(x, y, Math.max(surface(hillFront, x, y), surface(h, x, y)) + 0.06); f.userData.s = s; meadow.add(f); return f;
});
for (const [i, paw] of pip.paws.entries()) { scene.add(paw); const x = i ? 0.9 : -0.9; paw.userData.home = new THREE.Vector3(x, i ? -1.2 : -1.0, 0); paw.userData.home.z = Math.max(surface(hillBack, x, paw.userData.home.y), surface(hillFront, x, paw.userData.home.y)) + 0.1; }
const notes = [[P.carrot, 2.35, 0.55, -0.15], [P.meadow, -2.5, 0.2, 0.22]].map(([c, x, y, r]) => { const g = note3d(c); g.position.set(x, y, 0.4); g.rotation.z = r; g.userData = { y, r }; scene.add(g); return g; });

const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 2.28); renderer.clippingPlanes = [clip];
const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);

// ---------- pose at time t (seconds). t = null gives the hero pose used by the stills ----------
const ease = (a, b, t) => smooth(a, b, t);
const back = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); const k = 1.5; return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2; };
const bump = (c, w, t) => Math.exp(-(((t - c) / w) ** 2));
/** Cuter eyes (intro version 2 only): bigger, a larger sparkle with two small ones, a warm glow along the bottom, three
 *  soft lashes at each outer corner, and the brows a little higher. */
function cuter() {
  if (pip.cute) return; pip.cute = true;
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  pip.eyes.forEach((e, i) => {
    const sx = i ? 1 : -1; e.userData.k = 1.17; e.scale.set(1.2, 1.17, 1.12);
    mesh(ball, gloss('#c9772f', { emissive: '#8a4310', emissiveIntensity: 0.75 }), e, [0, -0.15, 0.092], [0.135, 0.075, 0.05]).castShadow = false;
    mesh(ball, white, e, [0.078, 0.105, 0.162], [0.098, 0.112, 0.025]).castShadow = false;
    mesh(ball, white, e, [-0.098, -0.105, 0.158], [0.048, 0.048, 0.016]).castShadow = false;
    mesh(ball, white, e, [-0.028, -0.188, 0.15], [0.022, 0.022, 0.01]).castShadow = false;
    for (const [a, len] of [[0.35, 0.15], [0.66, 0.17], [0.97, 0.13]]) {
      const at = (r, lift) => new THREE.Vector3(sx * Math.cos(a) * 0.25 * r, Math.sin(a) * 0.305 * r + lift, 0.05);
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([at(0.97, 0), at(1 + len * 1.6, 0.004), at(1 + len * 2.7, 0.045)]), 16, 0.017, 8), soft('#24131f'), e).castShadow = false;
    }
  });
  for (const a of pip.arcs) a.userData.up = 0.075;
}
function pose(t) {
  const hero = t === null; const T = hero ? 10 : t;
  const rise1 = ease(0.35, 0.95, T); const rise2 = back(1.05, 1.85, T); // ears first, a curious pause, then the head
  const y = hero ? -0.16 : -5.0 + 2.6 * rise1 + 2.24 * rise2;
  pip.pip.position.y = y;
  const joy = hero ? 0 : ease(2.55, 2.75, T) - ease(3.55, 3.75, T);
  const blink = hero ? 0 : bump(2.2, 0.065, T) + bump(4.35, 0.065, T);
  pip.head.rotation.z = hero ? 0.035 : 0.09 * joy + 0.035 * ease(3.7, 4.2, T) - 0.05 * bump(1.9, 0.18, T);
  pip.head.position.y = hero ? 0 : 0.07 * joy * Math.abs(Math.sin((T - 2.55) * Math.PI * 1.6)) + (T > 3.8 ? 0.012 * Math.sin((T - 3.8) * 2.6) : 0);
  pip.head.rotation.x = hero ? 0 : 0.12 * (1 - ease(1.2, 2.0, T));
  // ears trail the head and settle; one small flick
  const lag = hero ? 0 : 0.22 * (1 - rise2) * rise1 - 0.1 * bump(1.95, 0.17, T) + 0.06 * bump(2.28, 0.17, T);
  pip.earL.rotation.z = lag * 0.8 + (hero ? 0 : 0.05 * joy);
  pip.earR.rotation.z = -lag + (hero ? 0 : 0.2 * bump(3.9, 0.09, T) - 0.05 * joy);
  const shut = Math.min(1, blink);
  const happy = joy > 0.5 || shut > 0.5;
  for (const e of pip.eyes) { e.visible = !happy; e.scale.y = (e.userData.k || 1) * Math.max(0.09, 1 - shut * 0.93) * (1 - 0.25 * Math.min(1, joy * 2)); }
  for (const a of pip.arcs) { a.visible = happy; a.userData.brow.position.y = (a.userData.up || 0) + (hero ? 0 : 0.05 * joy + 0.06 * bump(1.9, 0.3, T)); }
  const open = hero ? 1 : 0.8 + 0.2 * ease(1.7, 2.1, T) + 0.1 * joy;
  pip.mouth.scale.set(1, open, 1); pip.mouth.position.y = -0.365 * (1 - open); pip.mouth.position.z = (1 - open) * 0.02;
  pip.paws.forEach((paw, i) => {
    const k = hero ? 1 : back(1.5 + i * 0.16, 2.0 + i * 0.16, T); const h = paw.userData.home;
    paw.position.set(h.x * (0.82 + 0.18 * k), h.y - (1 - k) * 1.5, h.z - 0.75 * (1 - Math.min(1, k)));
    paw.visible = hero || T > 1.5 + i * 0.16;
    paw.rotation.z = (i ? -1 : 1) * 0.08;
  });
  flowers.forEach((f, i) => { const k = hero ? 1 : back(0.05 + i * 0.1, 0.6 + i * 0.1, T); f.scale.setScalar(f.userData.s * Math.max(0.001, k)); f.rotation.z = hero ? 0 : 0.08 * Math.sin(T * 1.7 + i * 2); });
  notes.forEach((n, i) => { const k = hero ? 1 : back(2.55 + i * 0.28, 3.05 + i * 0.28, T); n.visible = hero || k > 0.01; n.scale.setScalar(Math.max(0.001, k)); n.position.y = n.userData.y + (hero ? 0 : -0.35 * (1 - ease(2.55 + i * 0.28, 3.6, T)) + 0.05 * Math.sin(T * 2.4 + i * 3)); n.rotation.z = n.userData.r + (hero ? 0 : 0.08 * Math.sin(T * 2 + i)); });
}

/** Render the 3D scene to its canvas. frame: centre and height (world units) that must fit. */
function shoot(w, h, { cy = 0.5, height = 5.55, width = 6.4, scenery = true, music = true, paws = true } = {}) {
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(height / 2 / half, width / 2 / (half * camera.aspect));
  camera.position.set(0, cy + dist * 0.05, dist); camera.lookAt(0, cy, 0); camera.updateProjectionMatrix();
  meadow.visible = scenery; if (!music) notes.forEach((n) => { n.visible = false; }); if (!paws) pip.paws.forEach((q) => { q.visible = false; });
  renderer.render(scene, camera);
  return renderer.domElement;
}

// ---------- 2D compositing ----------
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const image = (svg) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
const sized = (svg, w, h) => svg.replace(/width="\d+" height="\d+"/, `width="${w}" height="${h}"`);
/** Wordmark in a 1000-wide box (two rows) or one row, as an image. */
async function words(theme, oneRow, w) {
  if (!oneRow) return image(sized(logo(G, { kind: 'wordmark', theme }), w, Math.round(w * 0.46)));
  const T = THEMES[theme];
  const a = word(G, 'Bunny', { fill: T.bunny, edge: T.edge, drop: T.drop }); const b = word(G, 'Meadow', { fill: T.meadow, edge: T.edge, drop: T.drop });
  const gap = 90; const total = a.width + b.width + gap + 80;
  return image(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} 270" width="${w}" height="${Math.round((w * 270) / total)}"><g transform="translate(${40 + a.width / 2} 185)">${a.svg}</g><g transform="translate(${40 + a.width + gap + b.width / 2} 185)">${b.svg}</g></svg>`);
}
function sky(x, w, h, night = false) {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, night ? '#131B45' : '#8FD3F7'); g.addColorStop(1, night ? '#36508F' : '#F2FBFF');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
}
function front(x, w, h, top, night = false) {
  for (const [c, d, ph] of [[night ? '#245A4D' : '#8FD266', 0, 1.3], [night ? '#17463B' : '#55B45A', 0.075, 4.1]]) {
    x.fillStyle = c; x.beginPath(); x.moveTo(0, h);
    for (let i = 0; i <= 200; i++) { const u = i / 200; x.lineTo(u * w, h * (top + d) + Math.sin(u * 9 + ph) * h * 0.014); }
    x.lineTo(w, h); x.fill();
  }
}
function blooms(x, w, h, k, list) {
  for (const [u, v, col] of list) { x.save(); x.translate(u * w, v * h); x.fillStyle = col; for (let i = 0; i < 5; i++) { x.rotate(Math.PI * 0.4); x.beginPath(); x.ellipse(0, -22 * k, 15 * k, 22 * k, 0, 0, 7); x.fill(); } x.fillStyle = P.gold; x.beginPath(); x.arc(0, 0, 14 * k, 0, 7); x.fill(); x.restore(); }
}
function hills(x, w, h, top, night = false) {
  const bands = [[night ? '#2F6A62' : '#C5E98C', 0, 0.8], [night ? '#245A4D' : '#8FD266', 0.09, 2.9], [night ? '#17463B' : '#55B45A', 0.19, 5.2]];
  for (const [c, d, ph] of bands) {
    x.fillStyle = c; x.beginPath(); x.moveTo(0, h);
    for (let i = 0; i <= 200; i++) { const u = i / 200; x.lineTo(u * w, h * (top + d) + Math.sin(u * 7 + ph) * h * 0.035 + Math.sin(u * 17 + ph * 2) * h * 0.01); }
    x.lineTo(w, h); x.fill();
  }
}

const still3d = async (w, h, opts, theme) => {
  pose(null); const c = canvas(w, h); const x = c.getContext('2d');
  if (!theme) { x.drawImage(shoot(w, h, opts), 0, 0); return c; }
  const art = Math.round(h * 0.7); x.drawImage(shoot(w, art, { height: 5.5, width: 6.4, cy: 0.5, ...opts }), 0, 0);
  const ww = Math.min(w * 0.8, h * 0.7); const im = await words(theme, false, Math.round(ww)); x.drawImage(im, (w - ww) / 2, h * 0.985 - im.height);
  return c;
};

const jobs = {
  svg2png: async ({ svg, w, h }) => { const c = canvas(w, h); c.getContext('2d').drawImage(await image(sized(svg, w, h)), 0, 0, w, h); return c; },
  emblem3d: ({ w, h }) => still3d(w, h, { height: 5.55, width: 6.5, cy: 0.5 }),
  logo3d: ({ w, h, theme, bg }) => still3d(w, h, {}, theme).then((c) => { if (!bg) return c; const o = canvas(w, h); const x = o.getContext('2d'); sky(x, w, h, bg === 'night'); x.drawImage(c, 0, 0); return o; }),
  profile: async ({ s, night }) => {
    pose(null); const c = canvas(s, s); const x = c.getContext('2d'); x.beginPath(); x.arc(s / 2, s / 2, s / 2, 0, 7); x.clip();
    sky(x, s, s, night); hills(x, s, s, 0.7, night);
    x.drawImage(shoot(s, s, { cy: 0.6, height: 6.3, width: 6.3, scenery: false, music: false, paws: false }), 0, 0);
    // meadow in front of the chin so the bunny still peeks
    front(x, s, s, 0.8, night); return c;
  },
  banner: async ({ w, h }) => {
    pose(null); const c = canvas(w, h); const x = c.getContext('2d'); sky(x, w, h); hills(x, w, h, 0.66);
    // everything important stays inside YouTube's central safe area (1546 x 423 of 2560 x 1440)
    const k = w / 2560; const safe = { x: 507 * k, y: 508.5 * k, w: 1546 * k, h: 423 * k };
    const bw = Math.round(safe.h * 1.12); x.drawImage(shoot(bw, Math.round(safe.h), { height: 5.6, width: 6.0, cy: 0.5 }), safe.x + 20 * k, safe.y); front(x, w, h, 0.632);
    const ww = Math.round(safe.w - bw - 60 * k); const im = await words('light', true, ww); x.drawImage(im, safe.x + bw + 40 * k, safe.y + (safe.h - im.height) / 2);
    blooms(x, w, h, k, [[0.07, 0.84, '#ffffff'], [0.16, 0.93, '#ffc2d1'], [0.3, 0.74, '#fff0a8'], [0.72, 0.88, '#ffffff'], [0.85, 0.73, '#ffc2d1'], [0.94, 0.93, '#fff0a8']]);
    return c;
  },
  // 5 s animated introduction
  intro: (() => {
    let letters = null;
    return async ({ t, w, h, theme = 'light' }) => { // theme 'candy' = pink Bunny, yellow Meadow (intro version 2)
      if (theme === 'candy') { cuter(); if (!document.getElementById('brand-font')) { const l = Object.assign(document.createElement('link'), { id: 'brand-font', rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=block' }); await new Promise((r, j) => { l.onload = r; l.onerror = () => j(new Error('Fredoka did not load')); document.head.append(l); }); }
        await document.fonts.load('700 100px Fredoka', 'Welcome to'); if (!document.fonts.check('700 100px Fredoka')) throw new Error('Fredoka missing'); }
      if (!letters) {
        letters = [];
        let x0 = 0; const rows = ['Bunny', 'Meadow'].map((name) => word(G, name, { fill: name === 'Bunny' ? THEMES[theme].bunny : THEMES[theme].meadow, flowerO: false }));
        const gap = 90; const total = rows[0].width + rows[1].width + gap;
        for (const [r, name] of ['Bunny', 'Meadow'].entries()) {
          const row = rows[r]; const T = THEMES[theme];
          for (const l of row.letters) {
            const fill = r ? T.meadow : T.bunny;
            const draw = (attrs, dy) => `<g transform="translate(130 ${190 + dy - l.lift}) translate(${-l.cx} 0)"><path transform="${l.t}" d="${l.d}" ${attrs}/></g>`;
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 270" width="780" height="810">${draw(`fill="${T.drop}" stroke="${T.drop}" stroke-width="36" stroke-linejoin="round"`, 13)}${draw(`fill="${T.edge}" stroke="${T.edge}" stroke-width="30" stroke-linejoin="round"`, 0)}${draw(`fill="${fill}"`, 0)}</svg>`;
            letters.push({ im: await image(svg), x: x0 + row.width / 2 + l.cx - total / 2, lift: l.lift });
          }
          x0 += row.width + gap;
        }
      }
      pose(t); const c = canvas(w, h); const x = c.getContext('2d'); const u = w / 1920;
      sky(x, w, h); hills(x, w, h, 0.69);
      const zoom = 1.04 - 0.04 * ease(0, 3.2, t); const ah = Math.round(h * 0.76);
      x.drawImage(shoot(w, ah, { height: 5.6 * zoom, width: 6.4, cy: 0.5 }), 0, h * 0.012);
      front(x, w, h, 0.735); blooms(x, w, h, u, [[0.09, 0.8, '#ffffff'], [0.2, 0.755, '#ffc2d1'], [0.8, 0.76, '#fff0a8'], [0.91, 0.82, '#ffffff']]);
      const s = 1.14 * u; // glyph units to pixels
      const ordered = [...letters].sort((a, b) => a.x - b.x);
      if (theme === 'candy') { // "Welcome to" pops in letter by letter, just above the name
        const text = 'Welcome to'; x.save(); x.font = `700 ${112 * u}px Fredoka`; x.textBaseline = 'alphabetic'; x.textAlign = 'center'; x.lineJoin = 'round';
        const space = 6 * u; const widths = [...text].map((ch) => x.measureText(ch).width + space); let left = w / 2 - widths.reduce((p, q) => p + q, 0) / 2;
        const glyphs = [...text].map((ch, i) => { const g = { ch, cx: left + widths[i] / 2, start: 2.2 + i * 0.045 }; left += widths[i]; return g; }).filter((g) => g.ch !== ' ' && t >= g.start);
        // all edges first, then all faces, so no letter's edge covers its neighbour (an "o" read as an "a")
        for (const pass of ['shadow', 'edge', 'face']) for (const g of glyphs) { const k = back(g.start, g.start + 0.4, t); x.save(); x.globalAlpha = Math.min(1, k * 2.5); x.translate(g.cx, h * 0.765); x.scale(Math.max(0.001, k), Math.max(0.001, k));
          if (pass === 'face') { x.fillStyle = THEMES.candy.drop; x.fillText(g.ch, 0, 0); } else { x.lineWidth = (pass === 'edge' ? 18 : 26) * u; x.strokeStyle = pass === 'edge' ? '#FFFFFF' : THEMES.candy.drop; x.strokeText(g.ch, 0, pass === 'edge' ? 0 : 7 * u); } x.restore(); }
        x.restore();
      }
      // the two words go in one row below the meadow
      ordered.forEach((l, i) => {
        const k = back(2.55 + i * 0.075, 3.0 + i * 0.075, t); if (t < 2.55 + i * 0.075) return;
        const cx = w / 2 + l.x * s; const base = h * (theme === 'candy' ? 0.922 : 0.912) + l.lift * s; const g = Math.max(0.001, k);
        x.save(); x.globalAlpha = Math.min(1, k * 2.5); x.translate(cx, base - 60 * s); x.scale(g, g); x.drawImage(l.im, -130 * s, -130 * s, 260 * s, 270 * s); x.restore();
      });
      return c;
    };
  })(),
};

window.make = async (job, args, type = 'image/png') => (await jobs[job](args)).toDataURL(type, 0.95);
window.ready = true;
