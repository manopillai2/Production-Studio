// Episode 55 "We Three Kings" (opt-in: setting.kings1): the one continuous stage. Oasis camp (x 40), dune crest (x 0), Bethlehem stable and yard (x -40).
// Axes: x east, y up, z south. Heading 0 = north (-z), 180 = south. Plan: projects/ep55-we-three-kings/PLAN.md; interface: BUILD-CONTRACT.md.
// Everything is a pure function of song time t. Light stays near white; the SKY colour tells the time (SCENE-02).
import * as THREE from 'three';
import { limb } from './Toy5Deer.js';

const { PI, sin, cos, min, max, abs, floor, round, hypot, atan2, sqrt, sign } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

// ------------------------------------------------------------------ marks shared by ground, set and obstacles
const LANES = [
  [[38.0, 0.4], [34.0, 1.6], [30.0, 2.4], [26.0, 3.0], [20.0, 3.1], [14.0, 3.0], [6.0, 2.4], [0.0, 2.0], [-6.0, 2.4], [-14.0, 3.0], [-18.0, 3.0], [-26.0, 2.6], [-32.0, 1.9], [-36.0, 0.6]],
];
const laneDist = (x, z) => {
  let best = 1e9;
  for (const L of LANES) for (let i = 0; i < L.length - 1; i++) {
    const [ax, az] = L[i]; const [bx, bz] = L[i + 1]; const dx = bx - ax; const dz = bz - az;
    const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    best = min(best, hypot(x - ax - dx * u, z - az - dz * u));
  }
  return best;
};

// ------------------------------------------------------------------ ground height (the single source: mesh and walkers)
const CREST = [[-14, 0, 0], [-6, 0.5, 0.055], [0, 0.8, 0], [6, 0.5, -0.055], [14, 0, 0]]; // x, y, slope
function crestY(x) {
  if (x <= -14 || x >= 14) return 0;
  let i = 0; while (x > CREST[i + 1][0]) i++;
  const [x0, y0, m0] = CREST[i]; const [x1, y1, m1] = CREST[i + 1]; const h = x1 - x0; const u = (x - x0) / h; const u2 = u * u; const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * m1;
}
const hump = (d) => (abs(d) >= 1 ? 0 : cos(d * PI / 2) ** 2);
/** a dune ridge along x from x0 to x1 at z = zc: height h, half width w, soft ends */
const duneRidge = (x, z, x0, x1, zc, h, w) => {
  if (x < x0 - 5 || x > x1 + 5) return 0;
  const end = smooth(x0 - 3, x0 + 8, x) * (1 - smooth(x1 - 3, x1 + 5, x));
  const zz = zc + 0.9 * sin(x * 0.23 + zc) + 0.4 * sin(x * 0.51);
  const d = (z - zz) / w;
  const e = sqrt(d * d + 0.008); // a soft knife edge along the crest, long concave slopes below
  const f = e >= 1 ? 0 : ((1 - e) / (1 - sqrt(0.008))) ** 1.5 * (d < 0 ? 1 : 1 - 0.18 * sin(PI * min(1, abs(d))));
  return h * end * f * (0.9 + 0.1 * sin(x * 0.31 + zc * 2) + 0.06 * sin(x * 0.83 + zc));
};
const duneBlob = (x, z, cx, cz, h, rx, rz) => h * hump(hypot((x - cx) / rx, (z - cz) / rz));
function groundY(x, z) {
  let y = crestY(x) * smooth(-12, -3, z) * (1 - smooth(8, 18, z));
  let d = 0;
  d = max(d, duneRidge(x, z, -20, 20, -12, 8, 11)); // D1
  d = max(d, duneBlob(x, z, -8, 12, 1.5, 6, 4.5), duneBlob(x, z, 9, 10, 1.5, 6, 4));
  d = max(d, duneRidge(x, z, 19, 27, -6.5, 2.7, 6), duneRidge(x, z, 19, 27, 10.5, 2.2, 5)); // the exit lane between two low dunes
  d = max(d, duneRidge(x, z, 26, 55, -18.5, 5, 8.5)); // oasis backdrop
  d = max(d, duneRidge(x, z, 35, 50, 13.5, 1.5, 5));
  d = max(d, duneRidge(x, z, 56, 90, -4, 3.5, 12), duneRidge(x, z, -20, 20, 28, 3, 10), duneRidge(x, z, 24, 70, 34, 4, 13));
  y += d;
  y += 1.0 * (1 - smooth(3.2, 5.8, hypot(x + 46.5, z + 14))); // the rise under house H2
  // far rolling land, flat round the three stages
  const far = max(smooth(30, 60, -z), smooth(30, 55, z), smooth(68, 100, abs(x)));
  if (far > 0) y += far * max(0, 1.6 + 1.3 * sin(x * 0.047 + z * 0.021) + 0.9 * sin(z * 0.083 - x * 0.031));
  return y;
}

// ------------------------------------------------------------------ procedural textures
function canvas(w, h, draw, repeat = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const speckle = (g, w, h, n, seed, a, r0 = 0.5, r1 = 2.2, dark = '70,64,96', lit = '255,255,255') => {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w; const y = r() * h; const rr = r0 + r() * (r1 - r0); g.fillStyle = `rgba(${r() > 0.5 ? lit : dark},${a * r()})`;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) if (x + ox > -rr && x + ox < w + rr && y + oy > -rr && y + oy < h + rr) { g.beginPath(); g.arc(x + ox, y + oy, rr, 0, PI * 2); g.fill(); }
  }
};
const sandTex = () => canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#fbfaf8'; g.fillRect(0, 0, w, h);
  // wind ripples: whole waves so the tile repeats, a cool lilac shadow and a light lip
  for (let k = 0; k < 16; k++) for (const [off, col, lw] of [[0, 'rgba(150,140,188,0.20)', 7], [6, 'rgba(255,255,255,0.75)', 4]]) {
    g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
    for (let x = 0; x <= w; x += 8) { const u = x / w * PI * 2; const y = k * 32 + off + 7 * sin(u * 2 + k * 1.7) + 4 * sin(u * 5 + k * 0.6); g[x ? 'lineTo' : 'moveTo'](x, y); }
    g.stroke();
  }
  speckle(g, w, h, 2600, 5, 0.2, 0.5, 1.6);
});
const earthTex = () => canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 70, 8, 0.055, 22, 60, '92,90,96');
  speckle(g, w, h, 520, 9, 0.3, 3, 9, '92,86,90');
  speckle(g, w, h, 3200, 10, 0.3, 0.6, 2, '80,76,84');
});
const mottled = (base, seed, a = 0.14, repeat = [1, 1]) => canvas(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 60, seed, a * 0.7, 14, 40); speckle(g, w, h, 1500, seed + 1, a * 1.5, 0.6, 2.4);
}, repeat);
const woodTex = (base, seed, repeat = [1, 1]) => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 130; i++) { const x = r() * w; g.strokeStyle = `rgba(${r() > 0.5 ? '255,250,244' : '40,30,30'},${0.08 + r() * 0.2})`; g.lineWidth = 0.6 + r() * 2.4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 14, h * 0.3, x + (r() - 0.5) * 14, h * 0.7, x, h); g.stroke(); }
  for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(46,34,30,0.45)'; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 3, 7 + r() * 8, 0, 0, PI * 2); g.fill(); }
}, repeat);
const glowTex = () => canvas(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 1, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const starTex = () => canvas(256, 256, (g) => {
  const pts = (R, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5; const k = i % 2 ? r : R; g[i ? 'lineTo' : 'moveTo'](128 + cos(a) * k, 132 + sin(a) * k); } g.closePath(); };
  g.shadowColor = 'rgba(255,255,255,0.95)'; g.shadowBlur = 26; g.lineJoin = 'round'; g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; g.lineWidth = 9; pts(96, 42); g.fill(); g.stroke(); g.fill();
});

// ------------------------------------------------------------------ small builders
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.88, ...o });
const glowMat = (color, intensity = 1.2, base = '#3a3a40') => new THREE.MeshStandardMaterial({ color: base, emissive: color, emissiveIntensity: intensity });
function put(parent, mesh, pos = [0, 0, 0], cast = true) { mesh.position.set(...pos); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
const mesh = (parent, geo, mat, pos, cast) => put(parent, new THREE.Mesh(geo, mat), pos, cast);
const group = (parent, pos = [0, 0, 0], ry = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; parent.add(g); return g; };
const cyl = (parent, mat, r1, r2, h, pos, sides = 14, cast) => mesh(parent, new THREE.CylinderGeometry(r1, r2, h, sides), mat, pos, cast);
const ball = (parent, mat, r, pos, scale = [1, 1, 1], cast) => { const m = mesh(parent, new THREE.SphereGeometry(r, 18, 12), mat, pos, cast); m.scale.set(...scale); return m; };
const torus = (parent, mat, r, tube, pos, rx = PI / 2, arc = PI * 2) => { const m = mesh(parent, new THREE.TorusGeometry(r, tube, 8, 36, arc), mat, pos); m.rotation.x = rx; return m; };
const tube = (parent, mat, pts, r, seg = 24, sides = 6, cast) => mesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, sides), mat, [0, 0, 0], cast);

/** a box with rounded edges and a hand-made wobble; one texture tile per metre */
function softBox(w, h, d, radius = 0.06, wobble = 0.006, seed = 1) {
  const n = (s) => max(2, min(14, round(s / 0.22) + 2));
  const g = new THREE.BoxGeometry(w, h, d, n(w), n(h), n(d));
  const p = g.attributes.position; const uv = g.attributes.uv; const nor = g.attributes.normal;
  const rr = min(radius, w / 2, h / 2, d / 2); const a = seed * 1.7;
  const v = V(); const c = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ax = abs(nor.getX(i)); const ay = abs(nor.getY(i));
    uv.setXY(i, ax > 0.5 ? v.z : v.x, ay > 0.5 ? v.z : v.y);
    c.set(clamp(v.x, -w / 2 + rr, w / 2 - rr), clamp(v.y, -h / 2 + rr, h / 2 - rr), clamp(v.z, -d / 2 + rr, d / 2 - rr));
    v.sub(c); if (v.lengthSq() > 1e-12) v.setLength(rr); v.add(c);
    v.x += wobble * sin(v.y * 5.1 + v.z * 3.7 + a); v.y += wobble * 0.7 * sin(v.x * 4.3 + v.z * 4.9 + a); v.z += wobble * sin(v.x * 3.9 + v.y * 4.7 + a);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
const block = (parent, mat, size, pos, o = {}) => mesh(parent, softBox(...size, o.r ?? min(0.05, min(...size) * 0.35), o.w ?? 0.004, o.seed ?? 1), mat, pos, o.cast);
function lumpy(radius, seed, detail = 2, amp = 1) {
  const g = new THREE.IcosahedronGeometry(radius, detail); const p = g.attributes.position; const r = rnd(seed);
  const a = r() * 9; const b = r() * 9; const v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + amp * (0.16 * sin(v.x / radius * 3.1 + a) * sin(v.z / radius * 2.7 + b) + 0.09 * sin(v.y / radius * 5 + a + v.x / radius * 4)); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}
/** many copies of one shape: fill(i, dummy, colour) places each one */
function scatter(parent, geo, mat, n, fill, cast = false) {
  const im = new THREE.InstancedMesh(geo, mat, n); const o = new THREE.Object3D(); const c = new THREE.Color(); let coloured = false;
  for (let i = 0; i < n; i++) {
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); c.set('#ffffff');
    if (fill(i, o, c) === false) o.scale.set(0, 0, 0);
    o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c); if (c.getHex() !== 0xffffff) coloured = true;
  }
  if (!coloured) im.instanceColor = null;
  im.castShadow = cast; im.receiveShadow = true; im.computeBoundingSphere(); parent.add(im); return im;
}
/** a flat tapering blade along +y, base at the origin */
function blade(len, width, bend = 0.15, seg = 4) {
  const g = new THREE.PlaneGeometry(width, len, 1, seg); g.translate(0, len / 2, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getY(i) / len; p.setX(i, p.getX(i) * (1 - u * 0.85)); p.setZ(i, bend * len * u * u); }
  g.computeVertexNormals(); return g;
}
const jar = (parent, mat, pos, s = 1) => {
  const pts = [[0.001, 0], [0.09, 0], [0.16, 0.08], [0.185, 0.2], [0.15, 0.33], [0.075, 0.4], [0.07, 0.45], [0.1, 0.49], [0.085, 0.5], [0.055, 0.46]].map(([x, y]) => new THREE.Vector2(x * s, y * s));
  return mesh(parent, new THREE.LatheGeometry(pts, 20), mat, pos);
};
const archShape = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); s.lineTo(-w / 2, 0); return s; };

/** real mode (setting.kings1Cast 'real'): the baby is a wrapped cloth swaddle with a small modelled head (chars/build_baby.py).
 * The group origin, size (0.42 m) and head place are those of the code baby, and `body` breathes the same way. */
function realBaby(body, babyHead) {
  // [x, centre height, half height, half width]
  const T = [[-0.112, 0.066, 0.012, 0.016], [-0.092, 0.068, 0.056, 0.07], [-0.03, 0.07, 0.067, 0.084], [0.04, 0.066, 0.064, 0.079], [0.11, 0.056, 0.052, 0.064], [0.175, 0.047, 0.04, 0.043], [0.205, 0.044, 0.026, 0.028], [0.218, 0.043, 0.002, 0.002]];
  const at = (x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const a = T[i]; const b = T[i + 1]; const k = clamp((x - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; };
  const nx = 150; const na = 72; const pos = []; const col = []; const idx = [];
  const base = new THREE.Color('#f1ece0'); const shade = new THREE.Color('#d9d0bd'); const c = new THREE.Color();
  const edge = (d) => (d > 0 && d < 0.02 ? (1 - d / 0.02) * smooth(0, 0.0025, d) : 0); // the raised hem of one wrap
  for (let i = 0; i <= nx; i++) {
    const x = lerp(T[0][0], T[T.length - 1][0], i / nx); const [cy, ry, rz] = at(x);
    for (let j = 0; j <= na; j++) {
      const th = (j / na) * PI * 2 - PI; // 0 on top
      const fold = max(edge(x - 0.05 * th + 0.015), edge(x + 0.05 * th - 0.055), edge(x - 0.035 * th - 0.11));
      const grow = 1 + 0.085 * fold + 0.012 * sin(x * 170 + th * 3) * sin(th * 5);
      pos.push(x, max(0.002, cy + cos(th) * ry * grow), sin(th) * rz * grow);
      c.copy(base).lerp(shade, clamp(fold * 1.3 - 0.35)); col.push(c.r, c.g, c.b);
      if (i < nx && j < na) { const a = i * (na + 1) + j; const b = a + na + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const wrapMat = std('#ffffff', { vertexColors: true, roughness: 0.96, side: THREE.DoubleSide });
  const cloth = std('#f1ece0', { roughness: 0.96, side: THREE.DoubleSide });
  mesh(body, geo, wrapMat, [0, 0, 0], true);
  const head = group(body, [-0.15, 0.094, 0.006]); head.rotation.x = 0.5;
  const face = babyHead.scene.clone(true);
  face.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0))); // face up (+y), crown toward -x
  face.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; for (const m of [].concat(o.material)) m.metalness = 0; } });
  head.add(face);
  // one soft hood shell round the back of the head, open over the face, with a turned-back rim
  const hood = mesh(head, new THREE.SphereGeometry(0.074, 40, 22, 0, PI * 2, PI * 0.42, PI * 0.58), cloth, [-0.004, -0.004, 0], true); hood.scale.set(1.05, 1, 1.02);
  const rim = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * PI * 2; rim.push([-0.004 + cos(a) * 0.0745, 0.0145 + 0.0022 * sin(a * 5), sin(a) * 0.0722]); }
  tube(head, cloth, rim, 0.0075, 96, 8);
  const hair = std('#4a3122', { roughness: 0.8 });
  for (let i = 0; i < 22; i++) { // a fine tuft at the hood edge
    const u = (i / 21) * 2 - 1; const x = -0.052 - 0.004 * (1 - u * u);
    tube(head, hair, [[x - 0.004, 0.03, u * 0.024], [x + 0.008, 0.043 - 0.006 * u * u, u * 0.028 + 0.004], [x + 0.018, 0.047 - 0.01 * u * u, u * 0.027 + 0.01]], 0.00055, 8, 4);
  }
}

export function buildKings1({ real = false, babyHead = null, colour = false } = {}) {
  const P = (plain, rich) => (colour ? rich : plain); // opt-in (kings1World 'colour'): a richer, brighter world; default unchanged
  const root = new THREE.Group(); root.name = 'kings1';
  const OBSTACLES = [];
  const circle = (name, x, z, r) => OBSTACLES.push({ name, x, z, r });
  const rect = (name, x0, z0, x1, z1) => OBSTACLES.push({ name, x0, z0, x1, z1 });
  const sprite = (parent, map, color, size, pos, opacity = 1, blending = THREE.AdditiveBlending) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity, fog: false, blending }));
    s.scale.setScalar(size); s.position.set(...pos); parent.add(s); return s;
  };
  const glow = glowTex();
  const rockTex = canvas(512, 512, (g, w, h) => {
    g.fillStyle = P('#b9b6b6', '#d3ac86'); g.fillRect(0, 0, w, h);
    speckle(g, w, h, 90, 21, 0.09, 20, 55); speckle(g, w, h, 3600, 22, 0.28, 0.5, 2.2);
    const r = rnd(23); g.strokeStyle = 'rgba(78,74,84,0.34)';
    for (let i = 0; i < 46; i++) { let x = r() * w; let y = r() * h; g.lineWidth = 0.6 + r() * 1.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.35) * 34; y += (r() - 0.45) * 26; g.lineTo(x, y); } g.stroke(); }
  });
  const hash = (x, y) => { const v = sin(x * 127.1 + y * 311.7) * 43758.5453; return v - floor(v); };
  const noise2 = (x, y) => { const xi = floor(x); const yi = floor(y); const u = smooth(0, 1, x - xi); const v = smooth(0, 1, y - yi); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };
  const wood = woodTex(P('#8c8380', '#b06a3a'), 3); const woodPale = woodTex(P('#b0a89e', '#d69a5c'), 4);
  const M = {
    wood: std('#ffffff', { map: wood, emissive: '#100d0c' }), woodPale: std('#ffffff', { map: woodPale }), woodDark: std('#ffffff', { map: woodTex(P('#736c6e', '#834a2c'), 6), emissive: '#0d0c0e' }),
    rock: std('#ffffff', { map: rockTex, roughness: 0.95, flatShading: true, emissive: '#141419' }),
    stone: std('#ffffff', { map: mottled(P('#c9c5bd', '#e2bf90'), 25, 0.2) }), stoneDark: std('#ffffff', { map: mottled(P('#a9a6a2', '#c59a78'), 27, 0.2) }),
    straw: std(P('#d6cda8', '#f0c64c'), { roughness: 0.95, side: THREE.DoubleSide }), thatch: std(P('#c2b697', '#dca93a'), { map: mottled(P('#e9e4d4', '#f6e09a'), 31, 0.3, [2, 2]), side: THREE.DoubleSide }),
    hay: std('#ffffff', { map: mottled(P('#d0c6a0', '#eac452'), 33, 0.3, [2, 1]), roughness: 1 }),
    rope: std('#b6a88c'), iron: std('#575b66', { roughness: 0.45, metalness: 0.8 }), gilt: std('#d9c074', { roughness: 0.3, metalness: 0.75 }),
    cloth: std('#ffffff', { vertexColors: true, side: THREE.DoubleSide, roughness: 0.95 }),
    trunk: std(P('#8f8178', '#a86e42'), { map: mottled('#ffffff', 41, 0.35, [1, 3]) }), olive: std(P('#77716c', '#8f6a4c'), { map: mottled('#ffffff', 43, 0.4, [1, 2]) }),
    frond: std(P('#4f8f5c', '#14a046'), { side: THREE.DoubleSide, roughness: 0.8 }), frond2: std(P('#68a06a', '#4cc238'), { side: THREE.DoubleSide, roughness: 0.8 }),
    reed: std(P('#7ea56e', '#43b136'), { side: THREE.DoubleSide }), leaf: std(P('#8ba68c', '#52b257'), { side: THREE.DoubleSide }), leafDeep: std(P('#6d9075', '#228a46'), { side: THREE.DoubleSide }),
    scrub: std(P('#a3a689', '#8db23c'), { side: THREE.DoubleSide }), grass: std(P('#98aa7a', '#62bd32'), { side: THREE.DoubleSide }),
    water: new THREE.MeshPhysicalMaterial({ color: P('#7fb6cc', '#18b4e2'), roughness: 0.12, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.9, emissive: '#10283a' }),
    pot: std(P('#b89a90', '#d46a34'), { roughness: 0.7 }), potPale: std(P('#cfc3b4', '#eeb254'), { roughness: 0.7 }),
    lamp: glowMat('#fff6e8', 1.3), dark: std('#34303c'),
  };

  // ================================================================ ground: ivory sand, pale stone earth in the yard, trodden lanes
  {
    const axis = (stops) => { const a = [stops[0][0]]; for (let i = 0; i < stops.length - 1; i++) { const [x0, step] = stops[i]; const x1 = stops[i + 1][0]; const n = max(1, round((x1 - x0) / step)); for (let k = 1; k <= n; k++) a.push(x0 + (x1 - x0) * k / n); } return a; };
    const X = axis([[-420, 24], [-180, 8], [-95, 2], [-62, 0.5], [62, 2], [95, 8], [180, 24], [420, 0]]);
    const Z = axis([[-240, 14], [-100, 5], [-44, 1.2], [-24, 0.5], [20, 1.2], [44, 4], [90, 16], [260, 0]]);
    const pos = []; const uv = []; const col = []; const earth = []; const idx = [];
    const sand = new THREE.Color(P('#e9e2d3', '#f6dc9e')); const sandShade = new THREE.Color(P('#d6d0d4', '#e3b6c4')); const stoneEarth = new THREE.Color(P('#d8d3c8', '#e9c995')); const trod = new THREE.Color(P('#c4bcb6', '#d4a477')); const moss = new THREE.Color(P('#bcc2a6', '#9fcc5c')); const wet = new THREE.Color(P('#bfb9ae', '#cda16c'));
    const c = new THREE.Color();
    for (const z of Z) for (const x of X) {
      const y = groundY(x, z); pos.push(x, y, z); uv.push(x / 4, z / 4);
      const e = smooth(-17, -24, x + 1.5 * sin(z * 0.6)) * (1 - smooth(18, 30, abs(z + 3))) * (1 - smooth(68, 90, -x));
      earth.push(e);
      c.copy(sand).lerp(sandShade, 0.55 * smooth(0.25, 3.5, y) * (0.5 + 0.5 * sin(x * 0.19 + z * 0.11)) + 0.12 * (0.5 + 0.5 * sin(x * 0.07 - z * 0.13)));
      c.lerp(stoneEarth, e);
      const patch = sin(x * 0.71 + 1.3) * sin(z * 0.83) + 0.5 * sin(x * 1.63 + z * 1.21);
      c.lerp(moss, e * smooth(0.45, 1.1, patch) * smooth(1.6, 3, laneDist(x, z)) * smooth(3.2, 5, hypot(x + 40, z + 3.4)));
      c.lerp(trod, 0.75 * (1 - smooth(0.55, 1.15, laneDist(x, z) + 0.12 * sin(x * 2.3 + z * 1.9))));
      c.lerp(wet, 1 - smooth(1.55, 2.5, hypot(x - 42, z + 2)));
      col.push(c.r, c.g, c.b);
    }
    const nx = X.length;
    for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aEarth', new THREE.Float32BufferAttribute(earth, 1)); g.setIndex(idx); g.computeVertexNormals();
    const mat = std('#ffffff', { map: sandTex(), vertexColors: true, roughness: 0.96 });
    const second = earthTex();
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.earthMap = { value: second };
      sh.vertexShader = 'attribute float aEarth; varying float vEarth;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vEarth = aEarth;');
      sh.fragmentShader = 'uniform sampler2D earthMap; varying float vEarth;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= mix(texture2D(map, vMapUv), texture2D(earthMap, vMapUv * 1.6), vEarth);');
    };
    mat.customProgramCacheKey = () => 'kings1-ground';
    mesh(root, g, mat, [0, 0, 0], false).name = 'ground';
  }

  // pebbles everywhere, never on the lanes or the marks
  {
    const q = rnd(12); const pebble = lumpy(1, 13, 0, 1.6);
    scatter(root, pebble, std('#ffffff', { roughness: 0.95 }), 1500, (i, o, c) => {
      const yard = i < 650; const x = yard ? -56 + q() * 34 : -20 + q() * 66; const z = -13 + q() * 25; const s = 0.012 + q() ** 3 * 0.07;
      c.set(yard ? P('#bdb9b2', '#c9a882') : P('#d3ccc4', '#e6c79a')).offsetHSL(0, 0, (q() - 0.5) * 0.1);
      if (laneDist(x, z) < 1.0 || hypot(x + 40, z + 2.5) < 4.6 || hypot(x - 37.6, z + 1.7) < 2.4 || hypot(x - 42, z + 2) < 1.7) return false;
      o.position.set(x, groundY(x, z) + s * 0.25, z); o.scale.set(s * (1 + q()), s * 0.6, s); o.rotation.y = q() * 6;
    });
  }

  // ================================================================ mountains: one continuous ragged wall (north, wrapping to west and east)
  const mountainMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });
  {
    const path = [[-215, 170], [-250, 60], [-262, -40], [-225, -115], [-150, -150], [0, -154], [150, -150], [225, -115], [262, -40], [250, 60], [215, 170]];
    const curve = new THREE.CatmullRomCurve3(path.map(([x, z]) => V(x, 0, z)), false, 'centripetal');
    const NX = 300; const NY = 14; const pos = []; const col = []; const idx = [];
    const lit = new THREE.Color(P('#a2a4b8', '#ab8fd8')); const dark = new THREE.Color(P('#74788f', '#6257a6')); const haze = new THREE.Color(P('#bcc0d2', '#d3bdf0')); const cap = new THREE.Color(P('#d8dae6', '#fff0f6'));
    const k = new THREE.Color();
    for (let i = 0; i <= NX; i++) {
      const u = i / NX; const p = curve.getPointAt(u); const t = curve.getTangentAt(u); const inX = -t.z; const inZ = t.x; const toward = (inX * -p.x + inZ * -p.z) >= 0 ? 1 : -1;
      const s = u * 900; const noise = 0.22 + 0.2 * sin(s * 0.043 + 1.3) + 0.45 * abs(sin(s * 0.071 + 4.1)) + 0.26 * abs(sin(s * 0.19 + 2.2)) + 0.07 * sin(s * 0.53);
      const north = smooth(-90, -148, p.z); const edge = smooth(0, 0.05, u) * (1 - smooth(0.95, 1, u));
      const H = lerp(16 + 13 * noise, 34 + 12 * noise, north) * (0.3 + 0.7 * edge);
      for (let j = 0; j <= NY; j++) {
        const v = j / NY; const crag = sin(s * 0.23 + j * 1.7) * sin(s * 0.071 - j * 0.9 + 2);
        const off = toward * ((1 - v) * H * 0.9 + crag * 4.5 * (1 - v));
        pos.push(p.x + inX * off, -1 + H * v ** 1.1 + crag * 2.6 * v * (1 - v), p.z + inZ * off);
        const line = 0.72 + 0.12 * sin(s * 0.09) + 0.08 * sin(s * 0.38 + sin(j * 0.8) * 2);
        k.copy(v > line ? cap : dark).lerp(v > line ? haze : lit, clamp(0.5 + crag)); k.lerp(haze, max(0, 0.7 - v * 1.5));
        col.push(k.r, k.g, k.b);
      }
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = i * (NY + 1) + j; const b = a + NY + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    mesh(root, g, mountainMat, [0, 0, 0], false).name = 'mountains';
  }

  // ================================================================ sky dome, starfield, The Star and its beam
  const skyU = { uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uEast: { value: new THREE.Color(P('#f2dce6', '#ffb4d0')) }, uDawn: { value: 0 }, uT: { value: 0 }, uMilk: { value: 0 } };
  const sky = mesh(root, new THREE.SphereGeometry(430, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uEast; uniform float uDawn; uniform float uT; uniform float uMilk;
      void main(){
        float h = max(d.y, 0.0);
        vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.2, h));
        c = mix(c, uTop, smoothstep(0.18, 0.75, h));
        float east = pow(max(0.0, dot(normalize(d.xz + vec2(1e-5)), vec2(0.97, -0.24))), 2.0);
        c = mix(c, uEast, uDawn * east * (1.0 - smoothstep(0.03, 0.3, h)));
        // a faint river of light across the night
        float band = exp(-pow(dot(d, normalize(vec3(0.45, 0.55, 0.7))) / 0.17, 2.0));
        float grain = 0.65 + 0.35 * sin(d.x * 23.0 + sin(d.y * 17.0) * 2.0) * sin(d.z * 19.0 + d.y * 11.0);
        c += vec3(0.020, 0.024, 0.045) * band * grain * uMilk * smoothstep(0.02, 0.25, h);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }), [0, 0, 0], false);
  sky.renderOrder = -10; sky.name = 'sky'; sky.receiveShadow = false;

  const starUni = { uT: { value: 0 }, uA: { value: 0 } };
  {
    const q = rnd(9); const p = []; const s = []; const ph = [];
    for (let i = 0; i < 2600; i++) {
      const a = q() * PI * 2; const h = 0.04 + q() ** 1.25 * 0.95; const r = sqrt(1 - h * h);
      p.push(cos(a) * r * 415, h * 415, sin(a) * r * 415); s.push(1.0 + q() ** 6 * 3.2); ph.push(q() * 6.28);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aSize', new THREE.Float32BufferAttribute(s, 1)); g.setAttribute('aPhase', new THREE.Float32BufferAttribute(ph, 1));
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: starUni, transparent: true, depthWrite: false, fog: false,
      vertexShader: 'attribute float aSize; attribute float aPhase; uniform float uT; varying float vA; void main(){ vA = 0.72 + 0.28 * sin(uT * 1.7 + aPhase * 3.0); gl_PointSize = aSize * 1.25; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float uA; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vec3(0.86, 0.9, 1.0), uA * vA * smoothstep(0.5, 0.15, d));\n#include <colorspace_fragment>\n }',
    }));
    pts.name = 'starfield'; pts.frustumCulled = false; root.add(pts);
  }

  const theStar = new THREE.Group(); theStar.name = 'theStar'; root.add(theStar);
  const starShape = sprite(theStar, starTex(), '#fff8e8', 1, [0, 0, 0], 1, THREE.NormalBlending);
  const starHalo = sprite(theStar, glow, '#fff8e8', 1, [0, 0, 0], 0.7);
  const starRays = sprite(theStar, canvas(256, 256, (g) => {
    for (const [w, h] of [[2.2, 126], [126, 2.2]]) { const gr = g.createRadialGradient(128, 128, 2, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(128, 128, w, h, 0, 0, PI * 2); g.fill(); }
  }), '#f4f6ff', 1, [0, 0, 0], 0.6);
  const STAR_FAR = V(-150, 45, -40); const STAR_HIGH = V(-46, 22, -10); const STAR_REST = V(-40, 16, -4);

  /** a soft cone of light, bright near the top, fading to nothing at both ends */
  const beam = (from, to, r0, r1) => {
    const a = V(...from); const b = V(...to); const len = a.distanceTo(b);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color('#fff8e8') } },
      vertexShader: 'varying float vY; varying vec3 n; varying vec3 e; void main(){ vY = uv.y; vec4 mv = modelViewMatrix * vec4(position,1.0); n = normalize(normalMatrix * normal); e = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uA; uniform vec3 uC; varying float vY; varying vec3 n; varying vec3 e; void main(){ float side = pow(abs(dot(normalize(n), normalize(e))), 1.6); float ends = smoothstep(0.0, 0.18, vY) * smoothstep(1.0, 0.7, vY); gl_FragColor = vec4(uC, uA * side * ends);\n#include <colorspace_fragment>\n }',
    });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 28, 1, true), mat);
    m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize()); m.renderOrder = 5; m.name = 'starBeam'; root.add(m); return m;
  };
  const beamSky = beam(STAR_REST.toArray(), [-40, 3.05, -4.0], 0.15, 0.5);
  const beamRoom = beam([-40, 3.15, -4.0], [-40, 0.4, -3.6], 0.22, 0.55);

  const lights = {};
  const lamp = (name, pos, intensity, dist, parent = root) => { const l = new THREE.PointLight('#fff6e8', intensity, dist, 1.6); l.position.set(...pos); parent.add(l); lights[name] = l; return l; };

  // ================================================================ tents: one cloth surface, three silhouettes
  /** footprint superellipse (ax, az, pow); profile [[y, scale], ...]; a door gap on local +z */
  function tent(name, { at, yaw, ax, az, pow, profile, colors, stripes, doorW, doorH, scallop }) {
    const g = group(root, [at[0], 0, at[1]], yaw); g.name = name;
    const NA = stripes * 8; const ys = [];
    for (let i = 0; i < profile.length - 1; i++) { const [y0, s0] = profile[i]; const [y1, s1] = profile[i + 1]; const n = max(1, round((y1 - y0) / 0.17)); for (let k = 0; k < n; k++) ys.push([lerp(y0, y1, k / n), lerp(s0, s1, k / n)]); }
    ys.push(profile[profile.length - 1]);
    if (!ys.some((q) => abs(q[0] - doorH) < 0.02)) { const i = ys.findIndex((q) => q[0] > doorH); const [y0, s0] = ys[i - 1]; const [y1, s1] = ys[i]; ys.splice(i, 0, [doorH, lerp(s0, s1, (doorH - y0) / (y1 - y0))]); }
    const at2 = (a, s, y) => {
      const cx = sin(a); const cz = cos(a); const n = (abs(cx) ** pow + abs(cz) ** pow) ** (-1 / pow);
      const pleat = 1 + 0.018 * cos(a * stripes * 2) * (y < profile[profile.length - 1][0] - 0.1 ? 1 : 0);
      return V(ax * cx * n * s * pleat, y, az * cz * n * s * pleat);
    };
    const pos = []; const col = []; const palette = colors.map((c) => new THREE.Color(c));
    const inDoor = (a0, a1, y1) => { const p = at2((a0 + a1) / 2, 1, 0); return p.z > 0 && abs(p.x) < doorW / 2 && y1 <= doorH + 0.01; };
    for (let i = 0; i < NA; i++) {
      const a0 = i / NA * PI * 2; const a1 = (i + 1) / NA * PI * 2; const c = palette[floor(i / 8) % palette.length];
      for (let j = 0; j < ys.length - 1; j++) {
        const [y0, s0] = ys[j]; const [y1, s1] = ys[j + 1];
        if (inDoor(a0, a1, y1)) continue;
        const A = at2(a0, s0, y0); const B = at2(a1, s0, y0); const C = at2(a1, s1, y1); const D = at2(a0, s1, y1);
        const shade = y0 > doorH ? 1 : 0.95 + 0.05 * y0 / doorH;
        for (const p of [A, B, C, A, C, D]) { pos.push(p.x, p.y, p.z); col.push(c.r * shade, c.g * shade, c.b * shade); }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    mesh(g, geo, M.cloth);
    // the eave: a valance of scallops and a gilt cord
    const eaveY = profile[1][0]; const eaveS = profile[1][1] * 1.035;
    const cord = []; for (let i = 0; i <= 96; i++) cord.push(at2(i / 96 * PI * 2, eaveS, eaveY).toArray());
    tube(g, M.gilt, cord, 0.028, 192, 6);
    const half = new THREE.CircleGeometry(1, 14, PI, PI);
    const per = max(36, round((ax + az) * 13));
    scatter(g, half, std('#ffffff', { side: THREE.DoubleSide }), per, (i, o, c) => {
      const a = (i + 0.5) / per * PI * 2; const p = at2(a, eaveS * 1.004, eaveY - 0.015); const n = at2(a + 0.02, eaveS, eaveY).sub(at2(a - 0.02, eaveS, eaveY));
      o.position.copy(p); o.rotation.y = atan2(-n.z, n.x); o.scale.set(n.length() / 0.04 * PI / per * 1.03, scallop.drop, 1);
      c.set(i % 2 ? scallop.a : scallop.b);
    });
    // finial, pennant, door drapes tied back, mat inside
    const top = profile[profile.length - 1][0];
    cyl(g, M.woodDark, 0.025, 0.025, 0.34, [0, top + 0.14, 0], 8); ball(g, M.gilt, 0.075, [0, top + 0.33, 0]);
    const flag = new THREE.Shape(); flag.moveTo(0, 0); flag.lineTo(0.5, 0.09); flag.lineTo(0, 0.2); flag.closePath();
    mesh(g, new THREE.ShapeGeometry(flag), std(colors[0], { side: THREE.DoubleSide }), [0, top + 0.08, 0]);
    const zd = at2(Math.asin(min(1, doorW / 2 / ax)) * (pow > 3 ? 1.35 : 1), 1, 0).z;
    const drape = std(colors[0], { roughness: 0.95 });
    for (const s of [-1, 1]) {
      g.add(limb([[s * doorW * 0.5, doorH + 0.02, zd + 0.03, 0.07, 0.045], [s * (doorW * 0.5 + 0.05), doorH * 0.66, zd + 0.09, 0.14, 0.06], [s * (doorW * 0.5 + 0.13), 1.0, zd + 0.11, 0.06, 0.045], [s * (doorW * 0.5 + 0.1), 0.04, zd + 0.08, 0.13, 0.06]], drape, 12, 6));
      torus(g, M.gilt, 0.075, 0.018, [s * (doorW * 0.5 + 0.13), 1.0, zd + 0.11]);
      tube(g, M.rope, [at2(s * 1.15, eaveS, eaveY).toArray(), at2(s * 1.15, 1.45, 0.05).toArray()], 0.008, 2, 4);
      cyl(g, M.woodDark, 0.02, 0.012, 0.2, at2(s * 1.15, 1.45, 0.08).toArray(), 6);
    }
    const mat = mesh(g, new THREE.CircleGeometry(1, 32), std(colors[0], { roughness: 1 }), [0, 0.008, 0], false); mat.rotation.x = -PI / 2; mat.scale.set(ax * 0.82, az * 0.82, 1);
    return g;
  }
  tent('tentMelchior', { at: [35.0, -6.0], yaw: atan2(0.3, 1.65), ax: 1.7, az: 1.7, pow: 2, profile: [[0, 0.98], [2.12, 0.96], [2.3, 0.78], [2.62, 0.44], [3.02, 0.03]], colors: ['#c4424c', '#f3eee2'], stripes: 16, doorW: 1.05, doorH: 2.0, scallop: { a: '#d9c074', b: '#e8d9a0', drop: 0.14 } });
  tent('tentCaspar', { at: [40.0, -8.0], yaw: 0, ax: 1.5, az: 1.5, pow: 9, profile: [[0, 1.0], [2.14, 0.97], [2.24, 0.74], [2.42, 0.42], [2.76, 0.03]], colors: ['#3d9c9a', '#f2f4f2'], stripes: 20, doorW: 1.1, doorH: 2.02, scallop: { a: '#d8e4e6', b: '#57aeac', drop: 0.14 } });
  tent('tentBalthazar', { at: [45.6, -7.6], yaw: -20 * PI / 180, ax: 2.0, az: 1.3, pow: 2.6, profile: real ? [[0, 1.02], [1.73, 1.0], [2.15, 0.84], [2.38, 0.6], [2.53, 0.32], [2.62, 0.03]] /* v2 eyes sit higher: the valance must clear them */ : [[0, 1.02], [1.55, 1.0], [2.02, 0.84], [2.3, 0.6], [2.48, 0.32], [2.58, 0.03]], colors: ['#7a5aa8', '#c5b4de'], stripes: 18, doorW: 1.0, doorH: 2.0, scallop: { a: '#c9bbe2', b: '#8e6fbb', drop: 0.13 } });
  circle('tentMelchior', 35.0, -6.0, 1.45); rect('tentCaspar', 38.55, -9.45, 41.45, -6.75);
  for (const [i, d] of [[0, -0.85], [1, 0], [2, 0.85]]) circle('tentBalthazar' + i, 45.6 + d * cos(20 * PI / 180), -7.6 + d * sin(20 * PI / 180), 1.15);

  // ================================================================ spring pool and fountain
  const waterMaps = [];
  const water = (parent, r, pos) => {
    const nm = canvas(256, 256, (g, w, h) => { g.fillStyle = '#8080ff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 420, 61, 0.35, 4, 16, '96,120,255', '160,140,255'); }, [2, 2], false);
    const m = M.water.clone(); m.normalMap = nm; m.normalScale = new THREE.Vector2(0.45, 0.45); waterMaps.push(nm);
    const w = mesh(parent, new THREE.CircleGeometry(r, 48), m, pos, false); w.rotation.x = -PI / 2; return w;
  };
  const rings = []; const drops = [];
  {
    const g = group(root, [42, 0, -2]); g.name = 'pool';
    water(g, 1.34, [0, 0.24, 0]);
    const bed = mesh(g, new THREE.CircleGeometry(1.34, 40), std('#6f8f98'), [0, 0.02, 0], false); bed.rotation.x = -PI / 2;
    const q = rnd(51);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 26; i++) {
      const a = (i + row * 0.5) / 26 * PI * 2;
      const s = mesh(g, softBox(0.34, 0.17, 0.27, 0.07, 0.012, i + row), (i + row) % 3 ? M.stone : M.stoneDark, [sin(a) * 1.45, 0.085 + row * 0.175, cos(a) * 1.45]); s.rotation.y = a + (q() - 0.5) * 0.06;
    }
    // spout column and bowl
    const prof = [[0.001, 0], [0.23, 0], [0.2, 0.1], [0.1, 0.18], [0.085, 0.5], [0.12, 0.64], [0.09, 0.66], [0.3, 0.7], [0.36, 0.8], [0.32, 0.81], [0.25, 0.76], [0.06, 0.75]].map((v) => new THREE.Vector2(...v));
    mesh(g, new THREE.LatheGeometry(prof, 32), M.stone);
    water(g, 0.3, [0, 0.782, 0]);
    cyl(g, M.stoneDark, 0.035, 0.06, 0.16, [0, 0.83, 0], 12);
    for (let i = 0; i < 3; i++) { const ring = mesh(g, new THREE.RingGeometry(0.96, 1, 48), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), [0, 0.246 + i * 0.001, 0], false); ring.rotation.x = -PI / 2; rings.push(ring); }
    const drop = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 6, 5), new THREE.MeshStandardMaterial({ color: '#dff0ff', emissive: '#5a7890', roughness: 0.2, transparent: true, opacity: 0.85 }), 180);
    drop.frustumCulled = false; g.add(drop); drops.push(drop);
    // reeds round the north half
    const stalk = blade(1, 0.05, 0.22, 5);
    scatter(g, stalk, M.reed, 340, (i, o, c) => {
      const clump = floor(i / 17); const a = PI * 0.56 + (clump / 19) * PI * 0.88 + (q() - 0.5) * 0.12; const r = 1.66 + q() * 0.24;
      o.position.set(sin(a) * r, 0, cos(a) * r); o.rotation.set((q() - 0.5) * 0.3, q() * 6.3, (q() - 0.5) * 0.3); o.scale.set(1, 0.55 + q() * 0.42, 1); c.setScalar(0.85 + q() * 0.3);
    }, true);
    for (let i = 0; i < 22; i++) { const a = PI * 0.6 + q() * PI * 0.8; const r = 1.66 + q() * 0.22; const h = 0.55 + q() * 0.35; cyl(g, M.reed, 0.006, 0.008, h, [sin(a) * r, h / 2, cos(a) * r], 5, false); cyl(g, M.trunk, 0.025, 0.025, 0.13, [sin(a) * r, h + 0.04, cos(a) * r], 8, false); }
    // lily pads
    for (let i = 0; i < 6; i++) { const a = q() * 6.3; const r = 0.6 + q() * 0.55; const pad = mesh(g, new THREE.CircleGeometry(0.08 + q() * 0.05, 20, 0.35, PI * 2 - 0.7), M.frond2, [sin(a) * r, 0.248, cos(a) * r], false); pad.rotation.set(-PI / 2, 0, q() * 6.3); if (i % 3 === 0) ball(g, std('#f4eef6'), 0.035, [sin(a) * r, 0.265, cos(a) * r], [1, 0.7, 1], false); }
  }
  circle('pool', 42.0, -2.0, 1.56);

  // ================================================================ palms: date, leaning, fan
  const leafletGeo = blade(1, 0.14, -0.12, 3);
  function crown(g, top, fronds, len, seed, droop = 1) {
    const q = rnd(seed); const ribs = [];
    for (let i = 0; i < fronds; i++) {
      const a = i / fronds * PI * 2 + q() * 0.4; const lift = i % 3 === 0 ? 0.85 : i % 3 === 1 ? 0.4 : 0.05; const L = len * (0.82 + q() * 0.3);
      const d = V(cos(a), 0, sin(a)); const p0 = top.clone();
      const p1 = top.clone().addScaledVector(d, L * 0.45).add(V(0, L * (0.18 + lift * 0.3), 0));
      const p2 = top.clone().addScaledVector(d, L * 0.95).add(V(0, L * (lift * 0.45 - 0.32 * droop), 0));
      const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
      mesh(g, new THREE.TubeGeometry(curve, 14, 0.022, 5), M.frond2);
      ribs.push({ curve, d, L });
    }
    const n = 24;
    scatter(g, leafletGeo, M.frond, ribs.length * n * 2, (i, o, c) => {
      const rib = ribs[floor(i / (n * 2))]; const k = i % (n * 2); const u = (floor(k / 2) + 0.7) / (n + 0.5); const s = k % 2 ? 1 : -1;
      const p = rib.curve.getPoint(u); const t = rib.curve.getTangent(u); const side = t.clone().cross(V(0, 1, 0)).normalize().multiplyScalar(s);
      const dir = side.addScaledVector(t, 0.75).add(V(0, -0.35 - 0.25 * q(), 0)).normalize();
      o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 1, 0), dir); const l = rib.L * 0.27 * (1 - 0.6 * abs(u - 0.4)); o.scale.set(1, l, l); c.setScalar(0.85 + q() * 0.3);
    }, true);
  }
  function trunk(g, pts, r0, r1, rings2) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)));
    g.add(limb(pts.map((p, i) => { const k = i / (pts.length - 1); return [...p, i ? lerp(r0, r1, k) : r0 * 1.3]; }), M.trunk, 12, 8));
    scatter(g, new THREE.CylinderGeometry(1, 0.82, 1, 10, 1, true), std('#8a7a70', { side: THREE.DoubleSide }), rings2, (i, o, c) => {
      const u = 0.04 + 0.93 * i / rings2; const p = curve.getPoint(u); const r = lerp(r0, r1, u) * 1.14;
      o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 1, 0), curve.getTangent(u)); o.scale.set(r, curve.getLength() / rings2 * 0.62, r); c.setScalar(0.9 + 0.2 * (i % 2));
    });
    return curve.getPoint(1);
  }
  {
    const p1 = group(root, [38.4, 0, -4.6]); p1.name = 'palm1';
    const top = trunk(p1, [[0, 0, 0], [0.04, 2, 0.02], [-0.02, 4, -0.03], [0, 5.5, 0]], 0.2, 0.13, 30);
    crown(p1, top, 13, 2.3, 71);
    for (let i = 0; i < 3; i++) { const a = i * 2.1; for (let k = 0; k < 14; k++) ball(p1, std('#a5756a'), 0.045, [cos(a) * (0.22 + 0.03 * (k % 3)), 5.3 - k * 0.028, sin(a) * (0.22 + 0.03 * ((k + 1) % 3))], [1, 1.35, 1], false); }
    const p2 = group(root, [45.2, 0, -3.4]); p2.name = 'palm2';
    const lx = sin(PI / 4) * 1.5; const lz = lx; // 12 degrees to the south-east
    const top2 = trunk(p2, [[0, 0, 0], [lx * 0.15, 2.1, lz * 0.15], [lx * 0.55, 4.5, lz * 0.55], [lx, 6.7, lz]], 0.23, 0.11, 34);
    crown(p2, top2, 11, 2.5, 73, 1.2);
    for (let i = 0; i < 5; i++) ball(p2, std('#8b7263'), 0.13, [top2.x + cos(i * 1.3) * 0.18, top2.y - 0.14, top2.z + sin(i * 1.3) * 0.18], [1, 1.15, 1]);
    // fan palm clump
    const p3 = group(root, [44.2, 0, 2.4]); p3.name = 'palm3';
    const fan = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); for (let i = 0; i <= 26; i++) { const a = -0.25 + i / 26 * (PI + 0.5); const r = i % 2 ? 0.34 : 1; s.lineTo(cos(a) * r, sin(a) * r * 0.9 + 0.1); } s.closePath(); const g = new THREE.ShapeGeometry(s); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.28 * (p.getX(i) ** 2 + p.getY(i) ** 2)); g.computeVertexNormals(); return g; })();
    const q = rnd(75); const leaves = [];
    for (const [dx, dz, h, lx3, lz3] of [[0, 0, 2.55, 0.05, 0.12], [-0.08, 0.1, 1.85, -0.3, 0.45], [0.12, 0.06, 1.45, 0.42, 0.34]]) {
      const top3 = trunk(p3, [[dx, 0, dz], [dx + lx3 * 0.3, h * 0.5, dz + lz3 * 0.3], [dx + lx3, h, dz + lz3]], 0.1, 0.07, 12);
      for (let i = 0; i < 9; i++) leaves.push({ top: top3, a: i / 9 * PI * 2 + q(), lift: i % 3 });
    }
    scatter(p3, fan, M.frond, leaves.length, (i, o, c) => {
      const L = leaves[i]; const d = V(cos(L.a), [1.1, 0.45, 0.02][L.lift], sin(L.a)).normalize();
      o.position.copy(L.top).addScaledVector(d, 0.26); o.quaternion.setFromUnitVectors(V(0, 1, 0), d); o.scale.setScalar(0.44 + q() * 0.13); c.setScalar(0.85 + q() * 0.3);
      tube(p3, M.frond2, [L.top.toArray(), L.top.clone().addScaledVector(d, 0.3).toArray()], 0.012, 3, 4);
    }, true);
    circle('palm1', 38.4, -4.6, 0.27); circle('palm2', 45.2, -3.4, 0.3); circle('palm3', 44.2, 2.4, 0.22);
    // distant palms round the spring
    for (const [x, z, h, s] of [[50.5, -9, 5.4, 81], [33.5, -11.5, 4.6, 82], [53, -1.5, 6.2, 83], [29.5, -9.5, 3.8, 84]]) {
      const g = group(root, [x, groundY(x, z), z]); const tp = trunk(g, [[0, 0, 0], [0.2, h * 0.5, 0], [0.45, h, 0.1]], 0.17, 0.1, 20); crown(g, tp, 9, 1.9, s); circle('palmFar' + s, x, z, 0.3);
    }
  }

  // ================================================================ rug, gift bench, lantern poles
  {
    const pattern = canvas(512, 292, (g, w, h) => {
      g.fillStyle = '#8d4a62'; g.fillRect(0, 0, w, h);
      for (const [m, c, lw] of [[14, '#efe6d2', 9], [30, '#3f7f8a', 14], [46, '#d9c074', 5]]) { g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(m, m, w - 2 * m, h - 2 * m); }
      const diamond = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.fill(); };
      for (const x of [126, 256, 386]) { diamond(x, h / 2, 62, 76, '#efe6d2'); diamond(x, h / 2, 44, 56, '#3f7f8a'); diamond(x, h / 2, 26, 34, '#d9c074'); diamond(x, h / 2, 10, 13, '#8d4a62'); }
      for (let i = 0; i < 22; i++) for (const y of [30, h - 30]) diamond(38 + i * 21, y, 7, 7, '#efe6d2');
      speckle(g, w, h, 2400, 77, 0.2, 0.6, 1.8);
    });
    const rug = block(root, std('#ffffff', { roughness: 1 }), [2.8, 0.014, 1.6], [37.6, 0.007, -1.6], { r: 0.006, w: 0, cast: false });
    const face = mesh(root, new THREE.PlaneGeometry(2.78, 1.58), std('#ffffff', { map: pattern, roughness: 1 }), [37.6, 0.0155, -1.6], false); face.rotation.x = -PI / 2;
    rug.material.color.set('#8d4a62');
    scatter(root, new THREE.CylinderGeometry(0.006, 0.006, 0.13, 4), std('#efe6d2'), 80, (i, o) => { const s = i % 2 ? 1 : -1; o.position.set(37.6 + s * 1.46, 0.008, -2.38 + floor(i / 2) * 0.04); o.rotation.z = PI / 2; });
    // the low bench the three gifts wait on (top at 0.32)
    const b = group(root, [37.6, 0, -1.45]); b.name = 'giftBench';
    for (const z of [-0.133, 0, 0.133]) block(b, M.wood, [2.0, 0.05, 0.128], [0, 0.295, z], { r: 0.014, seed: round(z * 20) + 5 });
    for (const x of [-0.86, 0.86]) { for (const z of [-0.14, 0.14]) cyl(b, M.woodDark, 0.032, 0.045, 0.28, [x, 0.14, z], 10); block(b, M.woodDark, [0.07, 0.05, 0.36], [x, 0.25, 0]); torus(b, M.gilt, 0.043, 0.008, [x, 0.04, 0.14]); }
    block(b, M.woodDark, [1.7, 0.05, 0.045], [0, 0.13, 0]);
    rect('giftBench', 36.6, -1.65, 38.6, -1.25);
    // two lantern poles
    for (const [i, x, z] of [[1, 36.4, -0.4], [2, 42.9, 1.0]]) {
      const g = group(root, [x, 0, z], i === 1 ? PI : 0); g.name = 'lanternPole' + i;
      cyl(g, M.woodDark, 0.035, 0.055, 1.82, [0, 0.91, 0], 10);
      for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.6; ball(g, M.stone, 0.1, [cos(a) * 0.1, 0.04, sin(a) * 0.1], [1, 0.65, 1]); }
      tube(g, M.iron, [[0, 1.8, 0], [0.1, 1.93, 0], [0.24, 1.9, 0], [0.26, 1.82, 0]], 0.012, 16, 5);
      const l = group(g, [0.26, 1.68, 0]);
      mesh(l, new THREE.SphereGeometry(0.075, 18, 12), M.lamp, [0, 0, 0], false).scale.set(1, 1.2, 1);
      for (let k = 0; k < 6; k++) { const a = k * PI / 3; tube(l, M.iron, [[cos(a) * 0.05, 0.11, sin(a) * 0.05], [cos(a) * 0.098, 0, sin(a) * 0.098], [cos(a) * 0.05, -0.11, sin(a) * 0.05]], 0.006, 10, 4, false); }
      cyl(l, M.iron, 0.012, 0.075, 0.06, [0, 0.135, 0], 6); cyl(l, M.iron, 0.055, 0.035, 0.03, [0, -0.12, 0], 6);
      sprite(l, glow, '#fff6e8', 0.62, [0, 0, 0], 0.35);
      lamp('pole' + i, [x + (i === 1 ? -0.26 : 0.26), 1.66, z], 0.9, 4.5);
      circle('lanternPole' + i, x, z, 0.14);
    }
    // water jars and cushions beside the tents
    for (const [x, z, s, m] of [[33.45, -4.6, 1.0, M.pot], [33.1, -4.95, 0.75, M.potPale], [41.85, -6.75, 0.9, M.potPale], [47.75, -6.5, 1.1, M.pot]]) { jar(root, m, [x, 0, z], s); circle('jar', x, z, 0.2 * s); }
    for (const [x, z, c, a] of [[36.6, -4.6, '#c4424c', 0.4], [41.45, -5.95, '#3d9c9a', -0.3], [46.85, -5.55, '#7a5aa8', 0.7]]) {
      const cu = block(root, std(c, { roughness: 1 }), [0.52, 0.16, 0.42], [x, 0.08, z], { r: 0.08, w: 0.008 }); cu.rotation.y = a; ball(root, M.gilt, 0.022, [x, 0.165, z]);
      circle('cushion', x, z, 0.28);
    }
  }

  // ================================================================ hitch rails, troughs, well
  const railRun = (x0, x1, z, gaps, name) => {
    for (const [a, b] of gaps) {
      const n = max(1, round((b - a) / 1.3));
      for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; cyl(root, M.woodDark, 0.05, 0.065, 0.96, [x, 0.48, z], 9); torus(root, M.rope, 0.058, 0.014, [x, 0.86, z]); }
      tube(root, M.wood, [[a - 0.08, 0.89, z], [(a + b) / 2, 0.905, z + 0.012], [b + 0.08, 0.89, z]], 0.042, 12, 8);
      rect(name, a - 0.08, z - 0.07, b + 0.08, z + 0.07);
    }
  };
  railRun(40, 47, 2.6, [[40, 43.8], [44.6, 47]], 'hitchA');
  railRun(-31.5, -23.5, -2.8, [[-31.5, -23.5]], 'hitchC');
  for (const x of [41.6, 45.4, -30.6, -25.6]) { const z = x > 0 ? 2.55 : -2.75; torus(root, M.rope, 0.1, 0.014, [x, 0.78, z], 0.2); tube(root, M.rope, [[x, 0.86, z], [x + 0.04, 0.5, z - 0.04], [x + 0.12, 0.3, z - 0.02]], 0.012, 8, 4); }
  const trough = (x, z) => {
    const g = group(root, [x, 0, z]); g.name = 'trough';
    for (const s of [-1, 1]) { block(g, M.stone, [1.6, 0.34, 0.09], [0, 0.33, s * 0.205], { r: 0.03, seed: 3 + s }); block(g, M.stone, [0.09, 0.34, 0.34], [s * 0.755, 0.33, 0], { r: 0.03, seed: 7 + s }); block(g, M.stoneDark, [0.24, 0.17, 0.52], [s * 0.55, 0.085, 0]); }
    block(g, M.stoneDark, [1.52, 0.08, 0.44], [0, 0.2, 0]);
    const w = mesh(g, new THREE.PlaneGeometry(1.44, 0.34), M.water, [0, 0.435, 0], false); w.rotation.x = -PI / 2;
  };
  trough(-28, -3.6); rect('troughC', -28.82, -3.87, -27.18, -3.33);
  {
    const g = group(root, [-45, 0, 1.5]); g.name = 'well';
    for (let row = 0; row < 4; row++) for (let i = 0; i < 15; i++) {
      const a = (i + (row % 2) * 0.5) / 15 * PI * 2; const s = mesh(g, softBox(0.23, row === 3 ? 0.11 : 0.165, row === 3 ? 0.21 : 0.16, 0.045, 0.008, i + row * 17), (i * 3 + row) % 4 ? M.stone : M.stoneDark, [sin(a) * 0.5, row === 3 ? 0.548 : 0.083 + row * 0.165, cos(a) * 0.5]); s.rotation.y = a;
    }
    const w = mesh(g, new THREE.CircleGeometry(0.42, 32), std('#2f4a66', { roughness: 0.1, metalness: 0.3 }), [0, 0.3, 0], false); w.rotation.x = -PI / 2;
    const bucket = group(g, [-0.5, 0.6, -0.08], 0.4);
    cyl(bucket, M.wood, 0.11, 0.085, 0.19, [0, 0.095, 0], 14); for (const y of [0.04, 0.15]) torus(bucket, M.iron, 0.095 + y * 0.1, 0.008, [0, y, 0]);
    torus(bucket, M.iron, 0.105, 0.007, [0, 0.19, 0], 0.5, PI);
    torus(g, M.rope, 0.11, 0.018, [0.45, 0.62, 0.2]); torus(g, M.rope, 0.095, 0.018, [0.45, 0.645, 0.2]);
    circle('well', -45, 1.5, 0.64);
  }

  // ================================================================ barley field with a wattle edge on its south and west sides
  const wattle = (x0, z0, x1, z1, h, seed) => {
    const len = hypot(x1 - x0, z1 - z0); const g = group(root, [x0, 0, z0], atan2(-(z1 - z0), x1 - x0));
    const n = max(2, round(len / 0.34)); const q = rnd(seed);
    for (let i = 0; i <= n; i++) cyl(g, M.woodDark, 0.022, 0.028, h + 0.07 + q() * 0.04, [len * i / n, (h + 0.07) / 2, 0], 7);
    const rows = max(4, round(h / 0.085));
    for (let r = 0; r < rows; r++) {
      const pts = []; for (let i = 0; i <= n; i++) pts.push([len * i / n, 0.06 + r * (h - 0.06) / rows + 0.02 * sin(i * 1.7 + r), ((i + r) % 2 ? 1 : -1) * 0.035]);
      tube(g, r % 2 ? M.wood : M.woodPale, pts, 0.017, n * 4, 5);
    }
  };
  {
    wattle(28.5, 6.5, 34.5, 6.5, 0.4, 91); wattle(28.5, 3.5, 28.5, 6.5, 0.4, 92);
    rect('barleyS', 28.45, 6.42, 34.5, 6.58); rect('barleyW', 28.42, 3.5, 28.58, 6.5);
    rect('barley', 28.6, 3.55, 34.45, 6.4);
    const spots = []; const q = rnd(93);
    for (let i = 0; i < 700; i++) spots.push([28.7 + q() * 5.7, 3.62 + q() * 2.75, 0.34 + q() * 0.15, (q() - 0.5) * 0.3, (q() - 0.5) * 0.3, q() * 6.3]);
    // a trodden corner where the low "star over the dunes" camera stands (31, 0.4, 4.2)
    for (const s of spots) { const k = smooth(1.0, 1.8, hypot(s[0] - 30.7, s[1] - 4.0)); s[2] *= 0.12 + 0.88 * k; }
    const stem = new THREE.CylinderGeometry(0.004, 0.006, 1, 4); stem.translate(0, 0.5, 0);
    const ear = new THREE.SphereGeometry(1, 7, 5); const whisk = blade(1, 0.05, 0.05, 2);
    const tip = (s, o, up) => { const [x, z, h, rx, rz] = s; o.position.set(x, 0, z); o.rotation.set(rx, 0, rz); o.position.add(V(0, h + up, 0).applyEuler(o.rotation)); };
    scatter(root, stem, std('#b9c08c'), spots.length, (i, o) => { const [x, z, h, rx, rz] = spots[i]; o.position.set(x, 0, z); o.rotation.set(rx, 0, rz); o.scale.y = h; });
    scatter(root, ear, std('#d3cc9a'), spots.length, (i, o) => { tip(spots[i], o, 0.02); o.scale.set(0.015, 0.045, 0.015); });
    scatter(root, whisk, std('#ddd7ae', { side: THREE.DoubleSide }), spots.length * 3, (i, o) => { tip(spots[floor(i / 3)], o, 0.04); o.rotateY(spots[floor(i / 3)][5]); o.rotateZ((i % 3 - 1) * 0.35); o.scale.set(0.3, 0.085, 1); });
    scatter(root, blade(1, 0.1, 0.4, 4), M.grass, 320, (i, o, c) => { const s = spots[i * 2]; o.position.set(s[0] + 0.04, 0, s[1]); o.rotation.y = s[5]; const l = (0.2 + (i % 5) * 0.035) * s[2] * 2.4; o.scale.set(0.4, l, l); c.setScalar(0.9 + (i % 3) * 0.1); });
  }

  // ================================================================ dune crest: flat-top acacia, cairn, scrub
  const leafGeo = blade(1, 0.55, 0.1, 2);
  const foliage = (parent, blobs, n, mat, size, seed) => {
    const q = rnd(seed);
    scatter(parent, leafGeo, mat, n, (i, o, c) => {
      const [x, y, z, rx, ry, rz] = blobs[i % blobs.length]; const d = V(q() * 2 - 1, q() * 2 - 1, q() * 2 - 1).normalize(); const r = 0.55 + 0.45 * q();
      o.position.set(x + d.x * rx * r, y + d.y * ry * r, z + d.z * rz * r); o.rotation.set(q() * 6, q() * 6, q() * 6); o.scale.setScalar(size * (0.7 + q() * 0.6)); c.setScalar(0.85 + q() * 0.3);
    }, true);
  };
  {
    const g = group(root, [4.5, groundY(4.5, -3.5) - 0.05, -3.5]); g.name = 'acacia';
    g.add(limb([[0, 0, 0, 0.28], [0.08, 0.9, 0.02, 0.18], [-0.1, 1.9, 0, 0.14]], M.olive, 12, 6));
    const blobs = [];
    for (const [x, y, z, r] of [[-1.7, 3.35, 0.2, 1.0], [-0.5, 3.75, -0.5, 1.15], [0.8, 3.6, 0.4, 1.2], [1.9, 3.3, -0.3, 0.85], [0.2, 3.25, 1.0, 0.8], [-0.9, 3.2, 0.7, 0.7]]) {
      g.add(limb([[-0.1, 1.85, 0, 0.1], [x * 0.45 - 0.05, 2.65, z * 0.45, 0.065], [x * 0.9, y - 0.18, z * 0.9, 0.03]], M.olive, 8, 5));
      blobs.push([x, y, z, r, 0.22, r * 0.85]);
      ball(g, M.leafDeep, r * 0.55, [x, y - 0.05, z], [1, 0.22, 0.85], false);
    }
    foliage(g, blobs, 2400, M.leaf, 0.13, 95);
    circle('acacia', 4.5, -3.5, 0.35);
    const c = group(root, [-3.5, groundY(-3.5, 4.8), 4.8]); c.name = 'cairn'; const q = rnd(96); let y = 0;
    for (const [r, k] of [[0.36, 0], [0.3, 1], [0.24, 2], [0.18, 3], [0.11, 4]]) { const s = mesh(c, lumpy(r, 97 + k, 1, 1.3), k % 2 ? M.stone : M.stoneDark, [(q() - 0.5) * 0.07, y + r * 0.45, (q() - 0.5) * 0.07]); s.scale.y = 0.55; s.rotation.y = q() * 6; y += r * 0.72; }
    for (let i = 0; i < 7; i++) { const a = i * 0.9; mesh(c, lumpy(0.1 + (i % 3) * 0.04, 110 + i, 1, 1.3), M.stone, [cos(a) * 0.45, 0.05, sin(a) * 0.45]); }
    circle('cairn', -3.5, 4.8, 0.55);
    // scrub tussocks (the "moor"), at least 1.5 m from the lane
    const tq = rnd(120); const tufts = [];
    while (tufts.length < 150) { const x = -18 + tq() * 52; const z = -6 + tq() * 15; if (laneDist(x, z) < 1.55 || hypot(x - 4.5, z + 3.5) < 0.7 || (x > 28 && z > -10 && z < 8)) continue; tufts.push([x, z, 0.6 + tq() * 0.8]); }
    scatter(root, blade(1, 0.06, 0.45, 4), M.scrub, tufts.length * 26, (i, o, c) => {
      const [x, z, s] = tufts[floor(i / 26)]; const a = tq() * 6.3; const r = tq() * 0.14 * s;
      o.position.set(x + cos(a) * r, groundY(x + cos(a) * r, z + sin(a) * r) - 0.02, z + sin(a) * r); o.rotation.set(0, atan2(cos(a), sin(a)), 0); const l = s * (0.18 + tq() * 0.22); o.scale.set(0.8, l, l); c.setScalar(0.85 + tq() * 0.3);
    });
  }

  // ================================================================ the stable
  const roofY = (z) => 2.7 + (-1.4 - z) / 5.4 * 0.5;
  {
    // rock back wall: seen from the south only, so a camera may stand behind it
    const rockWall = (x0, x1, z, height, seed, nx, ny) => {
      const g = new THREE.PlaneGeometry(x1 - x0, 1, round(nx * 0.7), round(ny * 0.6)); const p = g.attributes.position; const uv = g.attributes.uv; const q = rnd(seed); const a = q() * 9;
      for (let i = 0; i < p.count; i++) {
        const u = uv.getX(i); const v = uv.getY(i); const x = lerp(x0, x1, u);
        const H = height(u) + 0.16 * sin(x * 2.9 + a) + 0.1 * sin(x * 6.7);
        const y = v * H;
        // horizontal ledges broken into blocks
        const bulge = 0.34 * (noise2(x * 1.15 + a, y * 1.9) - 0.5) + 0.17 * (noise2(x * 3.1, y * 4.3 + a) - 0.5) + 0.05 * sin(y * 8.5 + 3 * noise2(x * 0.9, y));
        p.setXYZ(i, x + (q() - 0.5) * 0.1, y + (v > 0.02 && v < 0.98 ? (q() - 0.5) * 0.09 : 0), max(-0.09, min(0.2, bulge)) - 0.14 * v * v); uv.setXY(i, x / 2, y / 2);
      }
      g.computeVertexNormals(); return mesh(root, g, M.rock, [0, 0, z], false); // no cast: facets would stripe themselves
    };
    rockWall(-44.45, -35.55, -6.82, (u) => 3.35 + 0.35 * sin(u * PI), 131, 60, 26).name = 'rockBack';
    rockWall(-47.6, -44.2, -6.95, (u) => 0.5 + 2.8 * u, 132, 22, 16);
    rockWall(-35.8, -33.9, -6.95, (u) => 2.9 - 2.3 * u, 133, 14, 14);
    const q = rnd(134);
    for (let i = 0; i < 16; i++) { // boulders at the foot, outside the floor
      const west = i < 10; const x = west ? -47.6 + q() * 3 : -35.45 + q() * 1.2; const z = -6.55 + q() * 0.25; const r = 0.18 + q() * 0.3;
      const s = mesh(root, lumpy(r, 140 + i, 1, 1.4), M.rock, [x, r * 0.35, z]); s.scale.set(1.2, 0.75, 0.8); s.rotation.y = q() * 6;
    }
    rect('rockWall', -47.7, -7.3, -33.9, -6.65);
    // west timber wall: single planks, rails and pegs
    for (let i = 0; i < 24; i++) { const h = 2.68 + 0.07 * sin(i * 2.7) + (i > 12 ? 0 : 0.3); block(root, i % 3 ? M.wood : M.woodDark, [0.085, h, 0.218], [-44.2 + 0.012 * sin(i * 4.1), h / 2, -6.69 + i * 0.228], { r: 0.022, w: 0.006, seed: i }); }
    for (const y of [0.45, 1.5, 2.45]) { block(root, M.woodDark, [0.08, 0.13, 5.4], [-44.13, y, -4.1], { r: 0.03 }); for (let i = 0; i < 12; i++) ball(root, M.iron, 0.018, [-44.082, y, -6.6 + i * 0.45], [0.7, 1, 1], false); }
    rect('westWall', -44.28, -6.8, -44.08, -1.4);
    // east: a low wattle fence, then open
    wattle(-35.9, -6.8, -35.9, -4.8, 0.86, 135); rect('eastWattle', -35.97, -6.8, -35.83, -4.8);
    // front posts with braces
    for (const x of [-44.0, -36.0]) {
      g3post(x, -1.6, 2.72);
      circle('post' + (x < -40 ? 'W' : 'E'), x, -1.6, 0.13);
    }
    function g3post(x, z, h) {
      root.add(limb([[x, 0, z, 0.105], [x + 0.012, 0.6, z, 0.09], [x - 0.008, 1.7, z + 0.008, 0.092], [x, h, z, 0.085]], M.wood, 12, 6));
      const inward = x < -40 ? 1 : -1; tube(root, M.woodDark, [[x, 2.15, z], [x + inward * 0.22, 2.42, z], [x + inward * 0.52, 2.62, z]], 0.038, 10, 7);
      mesh(root, lumpy(0.17, 136, 1), M.stone, [x, 0.02, z]).scale.y = 0.35;
      for (const y of [2.12, 2.2]) torus(root, M.rope, 0.095, 0.014, [x, y, z]);
    }
    // roof frame
    const beamZ = (z, r) => tube(root, M.woodDark, [[-44.35, roofY(z) - 0.09, z], [-40, roofY(z) - 0.115, z], [-35.65, roofY(z) - 0.09, z]], r, 20, 9, false);
    beamZ(-1.55, 0.085); beamZ(-6.55, 0.09);
    for (const x of [-44.0, -42.6, -41.2, -40.45, -39.55, -38.6, -37.3, -36.0]) tube(root, M.wood, [[x, roofY(-6.85) - 0.03, -6.85], [x, roofY(-4.1) - 0.04, -4.1], [x, roofY(-1.32) - 0.03, -1.32]], 0.05, 10, 7, false);
    for (const z of [-2.5, -3.52, -4.48, -5.5]) tube(root, M.woodPale, [[-44.3, roofY(z) - 0.005, z], [-35.7, roofY(z) - 0.005, z]], 0.026, 2, 6, false);
    // thatch bed with the skylight gap left open
    const slope = atan2(0.5, 5.4);
    for (const [x0, x1, z0, z1] of [[-44.35, -35.65, -6.8, -4.4], [-44.35, -40.3, -4.4, -3.6], [-39.7, -35.65, -4.4, -3.6], [-44.35, -35.65, -3.6, -1.4]]) {
      const zc = (z0 + z1) / 2;
      const s = mesh(root, softBox(x1 - x0, 0.13, (z1 - z0) / cos(slope), 0.04, 0.012, round(zc * 7)), M.thatch, [(x0 + x1) / 2, roofY(zc) + 0.085, zc], false); s.rotation.x = slope; s.name = 'roof';
    }
    const inGap = (x, z, m) => x > -40.3 - m && x < -39.7 + m && z > -4.4 - m && z < -3.6 + m;
    const straw = new THREE.CylinderGeometry(0.009, 0.006, 1, 4);
    const sq = rnd(137);
    scatter(root, straw, std('#ffffff'), 3600, (i, o, c) => { // bundles lying down the slope
      const x = -44.4 + sq() * 8.8; const z = -6.8 + sq() * 5.4; const len = 0.3 + sq() * 0.34; if (inGap(x, z, len * 0.55)) return false;
      o.position.set(x, roofY(z) + 0.16 + sq() * 0.05, z); o.rotation.set(PI / 2 + slope + (sq() - 0.5) * 0.14, 0, (sq() - 0.5) * 0.4); o.scale.set(1, len, 1); c.set(P('#c6ba9b', '#dca836')).offsetHSL(0, 0, (sq() - 0.5) * 0.14);
    });
    scatter(root, straw, std('#ffffff'), 900, (i, o, c) => { // the ragged fringe at the eaves and round the gap
      const edge = i < 520;
      let x; let z;
      if (edge) { x = -44.35 + sq() * 8.7; z = i < 420 ? -1.38 + sq() * 0.07 : -6.82; }
      else { const side = i % 4; x = side < 2 ? -40.3 + sq() * 0.6 : side === 2 ? -40.31 : -39.69; z = side === 0 ? -4.41 : side === 1 ? -3.59 : -4.4 + sq() * 0.8; }
      const len = 0.07 + sq() * 0.12;
      o.position.set(x, roofY(z) + 0.07 - len * 0.45, z); o.rotation.set((sq() - 0.5) * 0.7, 0, (sq() - 0.5) * 0.7); o.scale.set(1, len, 1); c.set(P('#c9bd9d', '#e8ba46')).offsetHSL(0, 0, (sq() - 0.5) * 0.14);
    });
    // straw floor
    const fq = rnd(138);
    const floorShape = mesh(root, new THREE.PlaneGeometry(8.2, 5.3, 24, 16), std(P('#d6ceb6', '#e6c47c'), { map: mottled(P('#e8e2cc', '#f4dc9c'), 139, 0.17, [4, 3]), roughness: 1, emissive: '#14130f', transparent: true, alphaMap: canvas(256, 256, (cx, w, h) => { cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h); cx.shadowColor = '#fff'; cx.shadowBlur = 22; cx.fillStyle = '#fff'; cx.fillRect(22, 22, w - 44, h - 44); }, [1, 1], false), depthWrite: false }), [-40, 0.006, -4.0], false);
    floorShape.rotation.x = -PI / 2;
    scatter(root, blade(1, 0.04, 0.12, 2), M.straw, 3200, (i, o, c) => {
      const x = -44.05 + fq() * 8.1; const z = -6.6 + fq() * 5.6; const len = 0.09 + fq() * 0.17;
      o.position.set(x, 0.01 + fq() * 0.014, z); o.rotation.order = 'YXZ'; o.rotation.set(PI / 2 - fq() * 0.12, fq() * 6.3, 0); o.scale.set(0.6, len, len); c.setScalar(0.85 + fq() * 0.28);
    });
    // hay rack on the back wall
    const rack = group(root, [-39.6, 0, -6.55]); rack.name = 'hayRack';
    for (const [y, z] of [[1.55, 0.36], [0.95, 0.02]]) tube(rack, M.woodDark, [[-1.15, y, z], [1.15, y, z]], 0.035, 2, 8);
    for (let i = 0; i <= 12; i++) tube(rack, M.wood, [[-1.1 + i * 0.183, 0.95, 0.02], [-1.1 + i * 0.183, 1.56, 0.36]], 0.018, 2, 6);
    scatter(rack, blade(1, 0.035, 0.3, 3), M.straw, 420, (i, o, c) => { o.position.set(-1.05 + fq() * 2.1, 1.02 + fq() * 0.4, 0.06 + fq() * 0.2); o.rotation.set((fq() - 0.3) * 1.6, 0, (fq() - 0.5) * 2.2); const l = 0.14 + fq() * 0.2; o.scale.set(1, l, l); c.setScalar(0.85 + fq() * 0.28); });
    rect('hayRack', -40.8, -6.8, -38.4, -6.1);
    // hanging lantern, dim and near white
    const hl = group(root, [-37.4, 2.1, -5.6]); hl.name = 'stableLantern';
    mesh(hl, new THREE.SphereGeometry(0.06, 16, 12), glowMat('#fff6e8', 0.95), [0, 0, 0], false).scale.set(1, 1.35, 1);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2; cyl(hl, M.iron, 0.006, 0.006, 0.19, [cos(a) * 0.075, 0, sin(a) * 0.075], 5, false); }
    cyl(hl, M.iron, 0.02, 0.1, 0.07, [0, 0.13, 0], 8); cyl(hl, M.iron, 0.085, 0.07, 0.035, [0, -0.11, 0], 8); torus(hl, M.iron, 0.03, 0.006, [0, 0.19, 0], 0);
    cyl(hl, M.iron, 0.005, 0.005, roofY(-5.6) - 2.1 - 0.2, [0, (roofY(-5.6) - 2.1 + 0.2) / 2, 0], 5, false);
    sprite(hl, glow, '#fff6e8', 0.55, [0, 0, 0], 0.28);
    lamp('stable', [-37.4, 2.05, -5.4], 1.2, 6);
    lamp('stableFill', [-39.3, 2.35, -2.2], 1.8, 7); // near-white bounce under the thatch so faces stay lit
    // donkey stall: a low partition and a feed bucket
    for (let i = 0; i < 9; i++) block(root, i % 2 ? M.wood : M.woodPale, [0.07, 0.84 + 0.04 * sin(i * 3), 0.225], [-42.6, 0.42, -6.65 + i * 0.235], { r: 0.02, seed: i });
    block(root, M.woodDark, [0.11, 0.07, 2.2], [-42.6, 0.89, -5.7], { r: 0.03 });
    cyl(root, M.woodDark, 0.06, 0.07, 1.0, [-42.6, 0.5, -4.63], 10);
    rect('stall', -42.68, -6.8, -42.52, -4.6);
    jar(root, M.pot, [-43.75, 0, -6.2], 1.15); jar(root, M.potPale, [-43.4, 0, -6.45], 0.8); circle('stableJars', -43.6, -6.3, 0.35);
    // Mary's seat: a low hay bundle, 0.20 high
    const seat = group(root, [-40.9, 0, -3.3], -0.6); seat.name = 'hayBundle';
    mesh(seat, softBox(0.56, 0.19, 0.4, 0.09, 0.012, 5), M.hay, [0, 0.095, 0]);
    for (const x of [-0.14, 0.14]) block(seat, M.rope, [0.025, 0.205, 0.415], [x, 0.098, 0], { r: 0.012, w: 0.004 });
    scatter(seat, blade(1, 0.014, 0.35, 2), M.straw, 110, (i, o, c) => { const s = i % 2 ? 1 : -1; o.position.set(s * 0.27, 0.03 + fq() * 0.14, (fq() - 0.5) * 0.36); o.rotation.set((fq() - 0.5) * 1.2, 0, -s * (PI / 2 + (fq() - 0.5) * 0.9)); const l = 0.035 + fq() * 0.05; o.scale.set(1, l, l); c.setScalar(0.85 + fq() * 0.28); });
    // the manger: a slatted trough on X legs, top at 0.55
    const mg = group(root, [-40, 0, -3.6]); mg.name = 'manger';
    for (const x of [-0.38, 0.38]) {
      for (const s of [-1, 1]) tube(mg, M.woodDark, [[x, 0.015, s * 0.24], [x, 0.4, -s * 0.2]], 0.033, 2, 8);
      ball(mg, M.iron, 0.025, [x + sign(x) * 0.035, 0.2, 0], [1, 1, 1], false);
    }
    tube(mg, M.woodDark, [[-0.38, 0.2, 0], [0.38, 0.2, 0]], 0.022, 2, 7);
    block(mg, M.woodDark, [0.96, 0.04, 0.24], [0, 0.34, 0], { r: 0.015 });
    for (const s of [-1, 1]) for (const [y, z] of [[0.385, 0.155], [0.455, 0.2], [0.522, 0.237]]) { const pl = block(mg, y > 0.5 ? M.woodPale : M.wood, [1.0, 0.062, 0.028], [0, y, s * z], { r: 0.012, w: 0.003, seed: round(y * 100) + s }); pl.rotation.x = s * 0.6; }
    for (const s of [-1, 1]) {
      const end = new THREE.Shape(); end.moveTo(-0.13, 0.34); end.lineTo(0.13, 0.34); end.lineTo(0.255, 0.55); end.lineTo(-0.255, 0.55); end.closePath();
      const e = mesh(mg, new THREE.ExtrudeGeometry(end, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), M.wood, [s * 0.48 - 0.015, 0, 0]); e.rotation.y = PI / 2;
    }
    mesh(mg, softBox(0.9, 0.14, 0.34, 0.07, 0.014, 9), M.hay, [0, 0.428, 0]);
    scatter(mg, blade(1, 0.018, 0.45, 3), M.straw, 340, (i, o, c) => {
      const s = i % 2 ? 1 : -1; const ends = i % 7 === 0;
      const x = ends ? s * (0.4 + fq() * 0.07) : -0.45 + fq() * 0.9; const z = ends ? (fq() - 0.5) * 0.36 : s * (0.1 + fq() * 0.11);
      o.position.set(x, 0.46 + fq() * 0.04, z); o.rotation.set((ends ? (fq() - 0.5) : s) * (0.5 + fq()), 0, ends ? -s * (0.6 + fq()) : (fq() - 0.5) * 1.2); const l = 0.06 + fq() * 0.1; o.scale.set(1, l, l); c.setScalar(0.9 + fq() * 0.25);
    });
    rect('manger', -40.52, -3.88, -39.48, -3.32);
  }

  // ================================================================ houses, more village behind, walls, olive trees
  const winMat = glowMat('#fff6e8', 0.9, '#5a5a66');
  const plasterMat = (c) => std(c, { map: mottled('#f6f5f2', 151, 0.06, [0.7, 0.7]), roughness: 0.92 });
  const archWindow = (parent, pos, w, h, ry, trim) => {
    const g = group(parent, pos, ry);
    mesh(g, new THREE.ShapeGeometry(archShape(w, h), 16), winMat, [0, 0, 0.012], false);
    const rim = archShape(w + 0.14, h + 0.09); rim.holes.push(archShape(w, h));
    mesh(g, new THREE.ExtrudeGeometry(rim, { depth: 0.07, bevelEnabled: false, curveSegments: 16 }), trim, [0, 0, 0], false);
    block(g, trim, [0.028, h, 0.03], [0, h / 2, 0.03], { r: 0.01, w: 0, cast: false }); block(g, trim, [w, 0.028, 0.03], [0, h * 0.45, 0.03], { r: 0.01, w: 0, cast: false });
    block(g, trim, [w + 0.24, 0.07, 0.16], [0, -0.035, 0.05], { r: 0.025, cast: false });
    return g;
  };
  const door = (parent, pos, w, h, color, trim) => {
    const g = group(parent, pos);
    mesh(g, new THREE.ExtrudeGeometry(archShape(w, h), { depth: 0.05, bevelEnabled: false, curveSegments: 20 }), std(color, { map: wood }), [0, 0, -0.01]);
    for (let i = -2; i <= 2; i++) block(g, M.dark, [0.012, h - w / 2, 0.01], [i * w / 5.5, (h - w / 2) / 2, 0.047], { r: 0.003, w: 0, cast: false });
    const rim = archShape(w + 0.26, h + 0.15); rim.holes.push(archShape(w, h));
    mesh(g, new THREE.ExtrudeGeometry(rim, { depth: 0.11, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 }), trim, [0, 0, -0.01]);
    for (const y of [0.45, h - w / 2 - 0.15]) block(g, M.iron, [w * 0.7, 0.045, 0.015], [-w * 0.1, y, 0.05], { r: 0.006, w: 0, cast: false });
    torus(g, M.iron, 0.04, 0.008, [w * 0.27, 1.0, 0.065], 0);
    block(g, M.stone, [w + 0.5, 0.11, 0.42], [0, 0.055, 0.2], { r: 0.035 });
    return g;
  };
  const house = (name, x, y, z, w, h, d, mat, { parapet = true, vigas = true } = {}) => {
    const g = group(root, [x, y, z]); g.name = name;
    mesh(g, softBox(w, h, d, 0.22, 0.022, round(abs(x))), mat, [0, h / 2, 0]);
    if (parapet) for (const [pw, pd, px, pz] of [[w, 0.22, 0, d / 2 - 0.11], [w, 0.22, 0, -d / 2 + 0.11], [0.22, d, w / 2 - 0.11, 0], [0.22, d, -w / 2 + 0.11, 0]]) mesh(g, softBox(pw, 0.3, pd, 0.1, 0.014, round(px * 3 + pz * 5 + 40)), mat, [px, h + 0.08, pz]);
    if (vigas) for (let i = 0; i < round(w / 0.6); i++) { const vx = -w / 2 + 0.35 + i * 0.6; cyl(g, M.woodDark, 0.065, 0.065, 0.3, [vx, h - 0.3, d / 2 + 0.08], 9).rotation.x = PI / 2; }
    block(g, M.stoneDark, [w + 0.1, 0.22, d + 0.1], [0, 0.08, 0], { r: 0.07, w: 0.02 });
    rect(name, x - w / 2 - 0.05, z - d / 2 - 0.05, x + w / 2 + 0.05, z + d / 2 + 0.05);
    return g;
  };
  {
    // H1: white plaster, blue door, flat roof
    const white = plasterMat(P('#e8e6e0', '#ffd98a'));
    const h1 = house('H1', -50, 0, -10, 4, 3.2, 4, white);
    door(h1, [-0.6, 0, 2.0], 0.95, 2.05, P('#5b84b8', '#1468d8'), M.stone);
    archWindow(h1, [1.0, 1.15, 2.0], 0.6, 0.9, 0, std(P('#5b84b8', '#1468d8'))); archWindow(h1, [2.0, 1.2, 0.2], 0.55, 0.85, PI / 2, std(P('#5b84b8', '#1468d8')));
    for (const x of [-1.6, -1.2, 1.6]) jar(h1, M.pot, [x, 0, 2.35 + (x % 0.4) * 0.3], 0.8);
    tube(h1, M.woodDark, [[-1.3, 2.45, 2.0], [-1.3, 2.3, 2.7], [-1.3, 2.3, 2.75]], 0.025, 6, 6); tube(h1, M.woodDark, [[0.1, 2.45, 2.0], [0.1, 2.3, 2.75]], 0.025, 2, 6);
    const awn = mesh(h1, new THREE.PlaneGeometry(1.7, 0.85, 17, 4), std(P('#8fa9c9', '#ee4a40'), { side: THREE.DoubleSide }), [-0.6, 2.38, 2.4]); awn.rotation.x = -PI / 2 + 0.2;
    // H2: two storeys with a big arched window, on its little rise
    const cream = plasterMat(P('#ddd8cc', '#f7a98e'));
    const h2 = house('H2', -46.5, 1, -14, 4.4, 4.9, 3.6, cream, { vigas: false });
    block(h2, M.stone, [4.6, 0.16, 3.8], [0, 2.55, 0], { r: 0.06, w: 0.012 });
    door(h2, [-1.1, 0, 1.8], 0.9, 1.95, P('#7a6a62', '#c23a2a'), M.stone);
    archWindow(h2, [0.7, 2.95, 1.8], 1.15, 1.35, 0, M.woodDark); archWindow(h2, [1.3, 1.0, 1.8], 0.5, 0.75, 0, M.woodDark); archWindow(h2, [-1.3, 3.2, 1.8], 0.5, 0.8, 0, M.woodDark);
    archWindow(h2, [2.2, 3.1, -0.2], 0.55, 0.85, PI / 2, M.woodDark);
    for (let i = 0; i < 9; i++) cyl(h2, M.woodDark, 0.022, 0.022, 0.42, [0.1 + i * 0.15, 2.84, 2.05], 6); block(h2, M.wood, [1.45, 0.07, 0.3], [0.7, 3.07, 2.02]); block(h2, M.wood, [1.5, 0.1, 0.4], [0.7, 2.62, 2.0]);
    // H3: a small domed house
    const grey = plasterMat(P('#d9dade', '#9fd2ee'));
    const h3 = house('H3', -33, 0, -11, 3.4, 2.5, 3.2, grey, { parapet: false });
    mesh(h3, new THREE.SphereGeometry(1.35, 36, 16, 0, PI * 2, 0, PI / 2), grey, [0, 2.45, 0]).scale.y = 0.85;
    torus(h3, M.stone, 1.37, 0.09, [0, 2.52, 0]); ball(h3, M.gilt, 0.09, [0, 3.68, 0]);
    door(h3, [0.55, 0, 1.6], 0.82, 1.8, P('#6f9a9a', '#0f998a'), M.stone);
    archWindow(h3, [-0.75, 1.05, 1.6], 0.5, 0.72, 0, M.woodDark); archWindow(h3, [1.7, 1.1, 0], 0.5, 0.72, PI / 2, M.woodDark);
    for (const [x, s] of [[-1.35, 1.0], [-0.95, 0.65], [1.35, 0.8]]) jar(h3, M.potPale, [x, 0, 1.95], s);
    // H4: ochre-pink plaster with an outer stair
    const rose = plasterMat(P('#d8c4c2', '#f29cb6'));
    const h4 = house('H4', -28, 0, -8, 3.6, 3.0, 3.2, rose);
    door(h4, [-0.75, 0, 1.6], 0.85, 1.9, P('#77656c', '#7b34ac'), M.stone);
    archWindow(h4, [0.55, 1.45, 1.6], 0.55, 0.8, 0, M.woodDark); archWindow(h4, [-1.8, 1.4, 0], 0.5, 0.75, -PI / 2, M.woodDark);
    for (let i = 0; i < 11; i++) mesh(h4, softBox(0.3, 0.26 * (i + 1), 0.75, 0.04, 0.008, i), rose, [-0.65 + i * 0.29, 0.13 * (i + 1), 2.0]);
    block(h4, M.stone, [0.8, 0.12, 0.85], [2.35, 2.92, 2.0], { r: 0.04 });
    rect('H4stair', -28.8, -6.4, -25.2, -5.62);
    // upper room on H1 and a dome on the H2 roof, so no two outlines match
    mesh(h1, softBox(1.9, 1.3, 2.0, 0.18, 0.018, 3), white, [-0.8, 3.85, -0.8]); archWindow(h1, [-0.8, 3.55, 0.21], 0.45, 0.65, 0, std(P('#5b84b8', '#1468d8')));
    mesh(h2, new THREE.SphereGeometry(0.95, 28, 12, 0, PI * 2, 0, PI / 2), cream, [-0.9, 4.95, -0.3]);
    // the village beyond (seen from the crest: lit windows to the south and the east)
    const q = rnd(160);
    const far = [[-56, -20], [-41, -24], [-35, -19], [-27, -22], [-52, -30], [-60, -13], [-22, -15], [-31, -33], [-45, -38], [-20, -27], [-62, -26], [-63, -3], [-66, 9], [-24, -40], [-55, -44]];
    const tints = [plasterMat(P('#e6e3dc', '#ffe09a')), plasterMat(P('#d6d3d8', '#b9ccfa')), plasterMat(P('#ddd6ca', '#ffc09c')), plasterMat(P('#d4ccc8', '#b0e6c4'))];
    far.forEach(([x, z], i) => {
      const w = 2.6 + q() * 2.2; const h = 2.2 + q() * 1.9; const d = 2.6 + q() * 1.6; const m = tints[i % 4];
      const g = group(root, [x, groundY(x, z) - 0.05, z], (q() - 0.5) * 0.3); g.name = 'village' + i;
      mesh(g, softBox(w, h, d, 0.2, 0.02, i), m, [0, h / 2, 0], false);
      if (i % 3 === 0) mesh(g, new THREE.SphereGeometry(min(w, d) * 0.38, 24, 10, 0, PI * 2, 0, PI / 2), m, [0, h - 0.02, 0], false);
      else mesh(g, softBox(w * 0.45, 0.9, d * 0.6, 0.12, 0.015, i + 3), m, [w * 0.22, h + 0.4, -d * 0.1], false);
      for (const [pos, ry] of [[[-w * 0.22, h * 0.45, d / 2 + 0.02], 0], [[w * 0.24, h * 0.3, d / 2 + 0.02], 0], [[w / 2 + 0.02, h * 0.45, (i % 2 - 0.5) * d * 0.4], PI / 2]]) {
        if (q() < 0.2) continue; mesh(g, new THREE.ShapeGeometry(archShape(0.42, 0.62), 10), winMat, pos, false).rotation.y = ry;
      }
      rect(g.name, x - w / 2, z - d / 2, x + w / 2, z + d / 2);
    });
    // cypresses among the far houses
    for (const [x, z, h] of [[-38, -17, 4.6], [-54.5, -15.5, 5.2], [-24.5, -17.5, 3.8], [-48, -23, 5.8], [-30, -26, 4.4], [-61, -7, 4.0]]) {
      const g = group(root, [x, groundY(x, z), z]); cyl(g, M.olive, 0.08, 0.13, 0.7, [0, 0.35, 0], 8, false);
      mesh(g, lumpy(0.6, round(h * 31), 3, 0.7), M.leafDeep, [0, h * 0.52, 0], false).scale.set(0.75, h * 0.78, 0.75);
      circle('cypress', x, z, 0.4);
    }
    // two olive trees, each its own shape
    const olive = (x, z, seed, shape) => {
      const g = group(root, [x, 0, z]); g.name = 'olive' + seed; const blobs = [];
      for (const s of shape.stems) g.add(limb(s, M.olive, 10, 6));
      for (const [bx, by, bz, r] of shape.blobs) { blobs.push([bx, by, bz, r, r * 0.68, r]); ball(g, M.leafDeep, r * 0.45, [bx, by, bz], [1, 0.6, 1], false); }
      foliage(g, blobs, 2200, M.leaf, 0.12, seed);
      circle(g.name, x, z, 0.28);
    };
    olive(-47, 2, 171, {
      stems: [[[0, 0, 0, 0.3], [0.1, 0.55, 0.04, 0.2], [-0.08, 1.05, -0.02, 0.19]], [[-0.08, 1.0, -0.02, 0.14], [-0.5, 1.6, 0.1, 0.09], [-0.85, 2.15, 0.15, 0.04]], [[-0.08, 1.0, -0.02, 0.14], [0.3, 1.7, -0.15, 0.09], [0.75, 2.3, -0.2, 0.04]], [[-0.08, 1.0, -0.02, 0.1], [-0.05, 1.8, 0.2, 0.06], [0.05, 2.5, 0.25, 0.03]]],
      blobs: [[-0.9, 2.25, 0.15, 0.72], [0.8, 2.4, -0.2, 0.78], [0, 2.75, 0.2, 0.82], [-0.1, 2.15, -0.45, 0.55], [0.35, 2.05, 0.55, 0.5]],
    });
    olive(-32, 5.5, 172, {
      stems: [[[-0.14, 0, 0, 0.2], [-0.32, 0.6, 0.05, 0.13], [-0.55, 1.2, 0, 0.1], [-0.9, 1.75, 0.05, 0.05]], [[0.14, 0, 0.02, 0.19], [0.24, 0.5, -0.05, 0.13], [0.5, 1.05, -0.05, 0.09], [0.72, 1.7, 0.1, 0.045]]],
      blobs: [[-1.0, 1.95, 0.05, 0.66], [-0.45, 2.25, -0.2, 0.55], [0.75, 1.95, 0.1, 0.74], [0.35, 2.3, 0.25, 0.5]],
    });
    // low dry-stone walls along z 7
    const wq = rnd(180); const stoneGeo = lumpy(1, 181, 1, 0.9);
    const runs = [[-50, -43.6], [-42.2, -35], [-33.4, -28]];
    for (const [a, b] of runs) {
      const n = round((b - a) / 0.34);
      scatter(root, stoneGeo, M.stone, n * 4, (i, o, c) => {
        const row = floor(i / n); const x = a + (i % n + 0.5 + (row % 2) * 0.35) * (b - a) / n;
        o.position.set(x, 0.09 + row * 0.155, 7 + (wq() - 0.5) * 0.09); o.scale.set(0.19 + wq() * 0.06, row === 3 ? 0.075 : 0.105, 0.16 + wq() * 0.05); o.rotation.set((wq() - 0.5) * 0.25, wq() * 0.6, (wq() - 0.5) * 0.2); c.setScalar(0.85 + wq() * 0.3);
      }, true);
      rect('stoneWall', a, 6.8, b, 7.2);
    }
    // grass tufts and small white flowers in the yard
    const gq = rnd(190); const tufts = [];
    while (tufts.length < 190) {
      const x = -58 + gq() * 38; const z = -10 + gq() * 23;
      if (laneDist(x, z) < 1.4 || (x > -44.8 && x < -33 && z > -7.2 && z < 3.4) || (x > -49.5 && x < -40.5 && z > 0.2 && z < 3.4) || (x > -32 && x < -23 && z > -4.4 && z < 0)) continue;
      tufts.push([x, z]);
    }
    scatter(root, blade(1, 0.05, 0.4, 3), M.grass, tufts.length * 14, (i, o, c) => { const [x, z] = tufts[floor(i / 14)]; const a = gq() * 6.3; const r = gq() * 0.1; o.position.set(x + cos(a) * r, groundY(x, z) - 0.01, z + sin(a) * r); o.rotation.y = atan2(cos(a), sin(a)); const l = 0.09 + gq() * 0.15; o.scale.set(0.8, l, l); c.setScalar(0.85 + gq() * 0.3); });
    scatter(root, new THREE.SphereGeometry(0.022, 7, 5), std('#f4f2ee'), 110, (i, o) => { const [x, z] = tufts[i]; if (i % 2) return false; o.position.set(x + 0.08, groundY(x, z) + 0.11, z + 0.05); });
    if (colour) { // flowers in every colour: round the grass tufts in the yard, and in clumps at the camp and along the lane
      const fq = rnd(191); const clumps = tufts.filter((_, i) => i % 2 === 0);
      while (clumps.length < 250) {
        const x = 22 + fq() * 34; const z = -11 + fq() * 18;
        if (laneDist(x, z) < 1.3 || hypot(x - 37.6, z + 1.7) < 2.6 || hypot(x - 42, z + 2) < 1.9) continue;
        clumps.push([x, z]);
      }
      const hues = ['#ff3b4e', '#ffd21f', '#ff4fa8', '#9a4dff', '#ff8a1f', '#2f9bff', '#ffffff'];
      const spots = []; for (const [x, z] of clumps) { const h = hues[floor(fq() * hues.length)]; for (let k = 0; k < 6; k++) { const a = fq() * 6.3; const r = 0.04 + fq() * 0.2; const fx = x + cos(a) * r; const fz = z + sin(a) * r; spots.push([fx, groundY(fx, fz), fz, 0.06 + fq() * 0.08, h]); } }
      scatter(root, new THREE.CylinderGeometry(0.005, 0.006, 1, 4), std('#3fae34'), spots.length, (i, o) => { const [x, y, z, h] = spots[i]; o.position.set(x, y + h / 2, z); o.scale.y = h; });
      scatter(root, new THREE.SphereGeometry(0.03, 8, 6), std('#ffffff', { roughness: 0.7 }), spots.length, (i, o, c) => { const [x, y, z, h, hue] = spots[i]; o.position.set(x, y + h, z); o.scale.set(1.15, 0.6, 1.15); c.set(hue); });
      scatter(root, new THREE.SphereGeometry(0.012, 6, 5), std('#ffd21f'), spots.length, (i, o) => { const [x, y, z, h] = spots[i]; o.position.set(x, y + h + 0.018, z); });
    }
    // baskets and jars by the stable posts, outside the walking lines
    for (const [x, z, s] of [[-44.75, -1.55, 1], [-35.2, -2.1, 0.85]]) { jar(root, M.pot, [x, 0, z], s); circle('yardJar', x, z, 0.2); }
  }

  // ================================================================ props (origin = centre of the base; local +z = front)
  const prop = (name, pos) => { const g = group(root, pos); g.name = name; return g; };
  const gemMat = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, metalness: 0.2, clearcoat: 1, emissive: c, emissiveIntensity: 0.18 });
  const glint = (parent, pos, size) => sprite(parent, glow, '#fff8e8', size, pos, 0);

  // gold casket 0.32 x 0.22 x 0.24, hinged domed lid at the back
  const gold = (() => {
    const g = prop('gold', [36.8, 0.32, -1.45]);
    const metal = new THREE.MeshStandardMaterial({ color: '#dcc06a', roughness: 0.26, metalness: 0.85, emissive: '#3a3214' });
    const velvet = std('#8c3348', { roughness: 1 });
    for (const x of [-0.13, 0.13]) for (const z of [-0.085, 0.085]) ball(g, metal, 0.022, [x, 0.02, z], [1, 0.9, 1]);
    block(g, metal, [0.31, 0.03, 0.22], [0, 0.035, 0], { r: 0.012, w: 0 });
    for (const z of [-0.103, 0.103]) block(g, metal, [0.31, 0.115, 0.018], [0, 0.103, z], { r: 0.008, w: 0 });
    for (const x of [-0.146, 0.146]) block(g, metal, [0.018, 0.115, 0.2], [x, 0.103, 0], { r: 0.008, w: 0 });
    block(g, velvet, [0.275, 0.02, 0.19], [0, 0.06, 0], { r: 0.008, w: 0 });
    for (const y of [0.052, 0.158]) for (const z of [-0.113, 0.113]) tube(g, metal, [[-0.15, y, z], [0.15, y, z]], 0.007, 2, 8);
    const q = rnd(201);
    for (let i = 0; i < 46; i++) { const u = i / 46; const coin = cyl(g, metal, 0.027, 0.027, 0.007, [(q() - 0.5) * 0.22, 0.075 + 0.07 * u + q() * 0.012, (q() - 0.5) * 0.13 * (1 - u * 0.4)], 14); coin.rotation.set((q() - 0.5) * 0.9, 0, (q() - 0.5) * 0.9); }
    ['#3f7fd8', '#c4355a', '#3fae7a', '#c4355a', '#3f7fd8'].forEach((c, i) => ball(g, gemMat(c), i === 2 ? 0.022 : 0.015, [-0.104 + i * 0.052, 0.105, 0.115], [1, 1.2, 0.6]));
    const lid = group(g, [0, 0.163, -0.112]);
    const dome = new THREE.CylinderGeometry(0.112, 0.112, 0.31, 28, 1, true, 0, PI); dome.rotateZ(PI / 2); dome.scale(1, 0.62, 1);
    const metalIn = metal.clone(); metalIn.side = THREE.DoubleSide;
    mesh(lid, dome, metalIn, [0, 0, 0.112]);
    for (const x of [-0.153, 0.153]) { const end = mesh(lid, new THREE.CircleGeometry(0.112, 24, 0, PI), metalIn, [x, 0, 0.112]); end.rotation.y = PI / 2; end.scale.y = 0.62; }
    for (const x of [-0.1, 0, 0.1]) { const band = torus(lid, metal, 0.113, 0.007, [x, 0, 0.112], 0, PI); band.rotation.set(0, PI / 2, 0); band.scale.y = 0.62; }
    ball(lid, gemMat('#c4355a'), 0.024, [0, 0.074, 0.112], [1, 0.8, 1]);
    block(lid, metal, [0.035, 0.05, 0.012], [0, -0.005, 0.227], { r: 0.005, w: 0 });
    const shine = glint(g, [0, 0.19, 0.02], 0.34);
    const open = (k) => { lid.rotation.x = -1.72 * clamp(k); };
    const glowK = (k) => { shine.material.opacity = 0.55 * clamp(k); metal.emissive.set('#3a3214').multiplyScalar(1 + 1.6 * clamp(k)); };
    return { group: g, open, glow: glowK };
  })();

  // frankincense: round silver-teal box, dia 0.26, height 0.2, hinged lid, a three-strand smoke ribbon
  const frank = (() => {
    const g = prop('frank', [37.6, 0.32, -1.45]);
    const silver = new THREE.MeshStandardMaterial({ color: '#cfdde0', roughness: 0.24, metalness: 0.8, emissive: '#1c2a2e', side: THREE.DoubleSide });
    const teal = new THREE.MeshPhysicalMaterial({ color: '#4aa6a4', roughness: 0.2, metalness: 0.45, clearcoat: 1, emissive: '#0c2222' });
    const lathe = (parent, pts, mat, pos) => mesh(parent, new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 36), mat, pos);
    lathe(g, [[0.001, 0.006], [0.085, 0], [0.092, 0.015], [0.12, 0.03], [0.13, 0.07], [0.128, 0.115], [0.122, 0.13], [0.11, 0.128], [0.105, 0.05], [0.001, 0.05]], silver, [0, 0, 0]);
    cyl(g, teal, 0.1315, 0.1315, 0.045, [0, 0.082, 0], 36);
    for (const y of [0.058, 0.106]) torus(g, silver, 0.132, 0.006, [0, y, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; ball(g, silver, 0.011, [sin(a) * 0.133, 0.082, cos(a) * 0.133], [1, 1, 1], false); }
    const resin = std('#e9e4d2', { roughness: 0.35, emissive: '#35332a' }); const q = rnd(202);
    for (let i = 0; i < 24; i++) mesh(g, lumpy(0.016 + q() * 0.009, 203 + i, 0, 1.5), resin, [(q() - 0.5) * 0.13, 0.092 + q() * 0.018, (q() - 0.5) * 0.13]);
    cyl(g, resin, 0.103, 0.103, 0.01, [0, 0.083, 0], 28);
    const lid = group(g, [0, 0.133, -0.126]);
    lathe(lid, [[0.13, 0], [0.128, 0.02], [0.095, 0.048], [0.04, 0.064], [0.001, 0.067]], silver, [0, 0, 0.126]);
    torus(lid, teal, 0.098, 0.009, [0, 0.047, 0.126]); ball(lid, silver, 0.022, [0, 0.082, 0.126]); ball(lid, teal, 0.013, [0, 0.106, 0.126]);
    const shine = glint(g, [0, 0.16, 0], 0.3);
    // smoke: three soft white ribbons
    const N = 48; const strands = [];
    const soft = canvas(64, 8, (cx, w, h) => { const gr = cx.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, w, h); });
    for (let s = 0; s < 3; s++) {
      const geo = new THREE.BufferGeometry(); const uv = []; const idx = [];
      for (let i = 0; i <= N; i++) uv.push(0, i / N, 1, i / N);
      for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * 6), 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * 8), 4)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: soft, color: '#f4f6ff', transparent: true, depthWrite: false, vertexColors: true, side: THREE.DoubleSide }));
      m.frustumCulled = false; m.visible = false; m.renderOrder = 6; m.name = 'smoke'; g.add(m); strands.push(m);
    }
    const gap = V(-40, 3.0, -4.0); const goal = V(); const scale = V(); const quat = new THREE.Quaternion();
    const smoke = (t, k) => {
      const on = clamp(k);
      if (on <= 0.001) { for (const m of strands) m.visible = false; return; }
      g.updateWorldMatrix(true, false);
      const world = g.getWorldPosition(goal.clone());
      // bend toward the roof gap when the box is in the stable, else rise straight
      if (world.distanceTo(gap) < 4.5) { goal.copy(gap); g.worldToLocal(goal); } else { g.getWorldScale(scale); g.getWorldQuaternion(quat); goal.set(0, 2.0, 0).applyQuaternion(quat.invert()).divide(scale); }
      const rise = max(1.0, goal.y);
      strands.forEach((m, s) => {
        const p = m.geometry.attributes.position; const c = m.geometry.attributes.color; m.visible = true;
        for (let i = 0; i <= N; i++) {
          const u = i / N; const v = u * on; const ph = s * 2.1;
          const sway = 0.012 + 0.11 * v;
          const x = goal.x * v * v * 0.85 + sway * sin(v * 9 - t * 1.6 + ph) + (s - 1) * 0.03 * (1 - v);
          const y = 0.12 + (rise - 0.12) * v;
          const z = goal.z * v * v * 0.85 + sway * cos(v * 7.3 - t * 1.25 + ph);
          const w = (0.012 + 0.07 * v) * (0.8 + 0.2 * sin(v * 15 - t * 2 + ph));
          const tw = v * 6 - t * 0.8 + ph;
          p.setXYZ(i * 2, x - cos(tw) * w, y, z - sin(tw) * w); p.setXYZ(i * 2 + 1, x + cos(tw) * w, y, z + sin(tw) * w);
          const a = 0.6 * smooth(0, 0.08, u) * (1 - smooth(0.55, 1, u)) * min(1, on * 3);
          c.setXYZW(i * 2, 1, 1, 1, a); c.setXYZW(i * 2 + 1, 1, 1, 1, a);
        }
        p.needsUpdate = true; c.needsUpdate = true;
      });
    };
    const open = (k) => { lid.rotation.x = -1.75 * clamp(k); };
    const glowK = (k) => { shine.material.opacity = 0.45 * clamp(k); silver.emissive.set('#1c2a2e').multiplyScalar(1 + 1.4 * clamp(k)); };
    return { group: g, open, smoke, glow: glowK };
  })();

  // myrrh: purple glazed jar, height 0.3, dia 0.18, with a stopper that lifts
  const myrrh = (() => {
    const g = prop('myrrh', [38.4, 0.32, -1.45]);
    const glaze = new THREE.MeshPhysicalMaterial({ color: '#70489c', roughness: 0.14, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, emissive: '#160b24', side: THREE.DoubleSide });
    const gilt = new THREE.MeshStandardMaterial({ color: '#d9c074', roughness: 0.28, metalness: 0.85, emissive: '#2a2410' });
    const pts = [[0.001, 0.004], [0.05, 0], [0.056, 0.014], [0.07, 0.035], [0.09, 0.09], [0.088, 0.13], [0.068, 0.175], [0.038, 0.205], [0.032, 0.235], [0.047, 0.252], [0.04, 0.256], [0.027, 0.245]].map((p) => new THREE.Vector2(...p));
    mesh(g, new THREE.LatheGeometry(pts, 36), glaze);
    torus(g, gilt, 0.0905, 0.006, [0, 0.105, 0]); torus(g, gilt, 0.043, 0.006, [0, 0.251, 0]); torus(g, gilt, 0.056, 0.006, [0, 0.014, 0]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; ball(g, i % 2 ? gilt : gemMat('#cdb4ee'), 0.01, [sin(a) * 0.09, 0.132, cos(a) * 0.09], [1, 1.3, 1], false); }
    for (const s of [-1, 1]) tube(g, gilt, [[s * 0.036, 0.228, 0], [s * 0.085, 0.215, 0], [s * 0.093, 0.175, 0], [s * 0.072, 0.162, 0]], 0.007, 14, 6);
    const stopper = group(g, [0, 0.245, 0]);
    cyl(stopper, gilt, 0.026, 0.022, 0.03, [0, 0.004, 0], 18); ball(stopper, glaze, 0.031, [0, 0.037, 0], [1, 0.85, 1]); ball(stopper, gilt, 0.012, [0, 0.068, 0]);
    const shine = glint(g, [0, 0.23, 0.02], 0.26);
    const open = (k) => { const a = clamp(k); stopper.position.y = 0.245 + 0.055 * a; stopper.rotation.z = 0.12 * a; };
    const glowK = (k) => { shine.material.opacity = 0.4 * clamp(k); glaze.emissive.set('#160b24').multiplyScalar(1 + 2 * clamp(k)); };
    return { group: g, open, glow: glowK };
  })();

  // Tobi's star lantern (about 0.27 high; hold it by the ring at y 0.27)
  const lantern = (() => {
    const g = prop('lantern', [40.35, 0, -0.6]);
    const gilt = new THREE.MeshStandardMaterial({ color: '#d9c074', roughness: 0.3, metalness: 0.8, emissive: '#2a2410' });
    const paper = glowMat('#fff6e8', 0.9, '#8a8a92');
    cyl(g, gilt, 0.062, 0.072, 0.024, [0, 0.012, 0], 10);
    cyl(g, gilt, 0.012, 0.07, 0.05, [0, 0.198, 0], 10);
    for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + PI / 5; cyl(g, gilt, 0.0045, 0.0045, 0.156, [sin(a) * 0.063, 0.098, cos(a) * 0.063], 6); }
    mesh(g, new THREE.SphereGeometry(0.04, 16, 12), paper, [0, 0.1, 0], false).scale.y = 1.3;
    const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5; const r = i % 2 ? 0.03 : 0.068; shape[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } shape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
    const face = glowMat('#fffaf0', 1.15, '#9a9aa4');
    mesh(g, starGeo, face, [0, 0.098, 0.064], false); mesh(g, starGeo, face, [0, 0.098, -0.072], false);
    torus(g, gilt, 0.028, 0.005, [0, 0.25, 0], 0);
    const halo = sprite(g, glow, '#fff6e8', 0.42, [0, 0.1, 0], 0.3);
    const light = lamp('lantern', [0, 0.12, 0.1], 0.35, 2.2, g);
    const glowK = (k) => { const a = clamp(k, 0, 1.5); halo.material.opacity = 0.15 + 0.3 * a; paper.emissiveIntensity = 0.5 + 0.8 * a; face.emissiveIntensity = 0.7 + 0.9 * a; light.intensity = 0.15 + 0.45 * a; };
    glowK(0.6);
    return { group: g, glow: glowK };
  })();

  // the baby: a cream swaddle 0.42 long, head to -x (west), face up and tilted to +z (south), asleep
  const baby = (() => {
    const g = prop('baby', [-40, 0.5, -3.6]);
    const body = group(g);
    if (real && babyHead) { realBaby(body, babyHead); return { group: g, body }; }
    const cloth = std('#f1ece0', { roughness: 0.95 }); const band = std('#dcd5e2', { roughness: 0.95 });
    const skin = std('#edc4ae', { roughness: 0.6, emissive: '#2a1a14' }); const cheek = std('#e8a3a6', { roughness: 0.7 }); const lash = std('#5a4038');
    body.add(limb([[-0.085, 0.072, 0, 0.076, 0.062], [0.0, 0.07, 0, 0.082, 0.067], [0.1, 0.058, 0, 0.066, 0.054], [0.185, 0.048, 0, 0.042, 0.038]], cloth, 20, 8));
    for (const [x, r, y, rz] of [[-0.025, 0.079, 0.07, 0.45], [0.045, 0.074, 0.065, -0.45], [0.115, 0.059, 0.056, 0.3]]) { const w = torus(body, band, r, 0.008, [x, y, 0], 0); w.rotation.set(0, PI / 2 + rz * 0.5, 0); w.scale.y = 0.82; }
    const head = group(body, [-0.15, 0.094, 0.006]); head.rotation.x = 0.5;
    ball(head, skin, 0.06, [0, 0, 0], [1.02, 0.96, 0.98]);
    // the hood round the face (face looks along head +y)
    const hood = mesh(head, new THREE.SphereGeometry(0.07, 28, 18, 0, PI * 2, PI * 0.4, PI * 0.6), new THREE.MeshStandardMaterial({ color: '#f1ece0', roughness: 0.95, side: THREE.DoubleSide }), [-0.003, -0.002, 0]); hood.rotation.z = 0.12;
    torus(head, cloth, 0.0655, 0.009, [-0.002, 0.021, 0], PI / 2);
    // sleeping face, chin toward +x
    for (const s of [-1, 1]) {
      const lid = torus(head, lash, 0.0095, 0.0017, [-0.006, 0.0585, s * 0.021], 0, PI); lid.rotation.set(-PI / 2, 0, -PI / 2);
      ball(head, cheek, 0.0115, [0.018, 0.0525, s * 0.029], [1, 0.45, 1], false);
    }
    ball(head, skin, 0.0085, [0.012, 0.0605, 0], [1, 0.8, 0.9], false);
    const mouth = torus(head, lash, 0.008, 0.0016, [0.03, 0.0525, 0], 0, PI * 0.7); mouth.rotation.set(-PI / 2, 0, PI / 2 - PI * 0.35);
    mesh(head, lumpy(0.022, 205, 1, 1.4), std('#8a6652'), [-0.042, 0.04, 0]).scale.set(0.8, 0.45, 1.4);
    return { group: g, body };
  })();

  // Lila's small crook (waits beside her entry, outside the frame)
  const crook = (() => {
    const g = prop('crook', [-49.3, 0, 2.8]);
    tube(g, M.wood, [[0, 0, 0], [0.006, 0.3, 0], [-0.004, 0.55, 0], [0, 0.64, 0], [0.035, 0.71, 0], [0.09, 0.705, 0], [0.11, 0.655, 0], [0.095, 0.625, 0]], 0.014, 48, 8);
    for (const y of [0.33, 0.35, 0.37]) torus(g, M.rope, 0.016, 0.005, [0.003, y, 0]);
    return { group: g };
  })();

  const props = { gold, frank, myrrh, lantern, baby, crook };

  // ================================================================ time of song
  const C = (h) => new THREE.Color(h);
  const SKY = {
    dusk: { top: C('#7f78b8'), mid: C('#aaa2d6'), hor: C('#d8d2ec'), mt: C('#cbc8da'), stars: 0.12, milk: 0 },
    indigo: { top: C('#232a58'), mid: C('#424a82'), hor: C('#7b7db0'), mt: C('#6e7092'), stars: 0.8, milk: 0.5 },
    night: { top: C('#1b2140'), mid: C('#2b3562'), hor: C('#505b90'), mt: C('#565d7c'), stars: 1, milk: 1 },
    hush: { top: C('#111631'), mid: C('#1c244a'), hor: C('#343f70'), mt: C('#3d4360'), stars: 1, milk: 0.8 },
    dawn: { top: C('#8f9bd4'), mid: C('#c0bfe6'), hor: C('#e2dcee'), mt: C('#d8d2e0'), stars: 0.04, milk: 0 },
    morning: { top: C('#6fa6e6'), mid: C('#a6cbf2'), hor: C('#dcebfa'), mt: C('#f6f8ff'), stars: 0, milk: 0 },
  };
  if (colour) Object.assign(SKY, {
    dusk: { top: C('#5546c0'), mid: C('#b272dc'), hor: C('#ffc4b8'), mt: C('#e2c8f0'), stars: 0.12, milk: 0 },
    indigo: { top: C('#17206e'), mid: C('#3544aa'), hor: C('#a46cd6'), mt: C('#8476c0'), stars: 0.8, milk: 0.5 },
    night: { top: C('#0c1760'), mid: C('#1d349a'), hor: C('#4a6ed8'), mt: C('#5a66b4'), stars: 1, milk: 1 },
    hush: { top: C('#090f48'), mid: C('#142070'), hor: C('#2c489e'), mt: C('#3a4488'), stars: 1, milk: 0.8 },
    dawn: { top: C('#5e7cea'), mid: C('#e29ee0'), hor: C('#ffd6b0'), mt: C('#f0d0ec'), stars: 0.04, milk: 0 },
    morning: { top: C('#1f84f0'), mid: C('#62b6fc'), hor: C('#c8ecff'), mt: C('#fbf6ff'), stars: 0, milk: 0 },
  });
  const KEYS = [[0, 'dusk'], [9, 'dusk'], [14, 'indigo'], [39, 'indigo'], [43, 'night'], [145, 'night'], [149, 'hush'], [166.5, 'hush'], [171, 'dawn'], [190, 'dawn'], [202, 'morning'], [400, 'morning']];
  const mtColor = new THREE.Color();
  const setSky = (t) => {
    let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++;
    const [t0, a] = KEYS[i]; const [t1, b] = KEYS[i + 1]; const k = smooth(t0, t1, t); const A = SKY[a]; const B = SKY[b];
    skyU.uTop.value.copy(A.top).lerp(B.top, k); skyU.uMid.value.copy(A.mid).lerp(B.mid, k); skyU.uHor.value.copy(A.hor).lerp(B.hor, k);
    mountainMat.color.copy(mtColor.copy(A.mt).lerp(B.mt, k));
    starUni.uA.value = lerp(A.stars, B.stars, k); skyU.uMilk.value = lerp(A.milk, B.milk, k);
    skyU.uDawn.value = smooth(166.5, 176, t) * (1 - smooth(192, 206, t));
    starUni.uT.value = t; skyU.uT.value = t;
  };
  const pulse = (t, at, dur) => (t > at && t < at + dur ? sin(PI * (t - at) / dur) : 0);
  const m4 = new THREE.Matrix4();
  const update = (t) => {
    setSky(t);
    // The Star
    const near = t >= 51.8;
    if (near) theStar.position.copy(STAR_HIGH).lerp(STAR_REST, smooth(51.8, 61.0, t)); else theStar.position.copy(STAR_FAR);
    const vis = smooth(6, 9, t);
    const hush = smooth(146, 148, t) * (1 - smooth(166.5, 170.6, t));
    const dim = smooth(163, 165.8, t) * (1 - smooth(166.5, 170.6, t));
    const small = smooth(198, 206, t);
    const bright = vis * (1 - 0.4 * hush - 0.25 * dim) * (1 - 0.35 * small);
    const tw = 1 + 0.05 * sin(t * 3.1) + 0.035 * sin(t * 7.7 + 1.3);
    const cpulse = pulse(t, 39.76, 0.9) + pulse(t, 125.64, 0.8) + pulse(t, 128.52, 0.8) + pulse(t, 130.26, 0.8);
    const s = (near ? 1.15 : 5.0) * (1 - 0.55 * small) * (1 + 0.18 * cpulse);
    theStar.visible = vis > 0.001;
    starShape.scale.setScalar(s * tw * (1 - 0.3 * dim)); starShape.material.opacity = min(1, bright * 1.15);
    starHalo.scale.setScalar(s * 3.6 * tw); starHalo.material.opacity = bright * (0.55 + 0.2 * cpulse);
    starRays.scale.setScalar(s * (4.6 + 0.7 * sin(t * 2.3)) * (1 + 0.6 * small * max(0, sin(t * 2.6)))); starRays.material.opacity = bright * 0.55;
    // the beam on the manger (the stage adds its own shaft and motes on top)
    const on = smooth(58, 61.5, t) * (1 - 0.57 * smooth(162.9, 165.5, t) * (1 - smooth(166.5, 170.6, t))) * (1 - smooth(190, 204, t));
    beamSky.material.uniforms.uA.value = 0.04 * on; beamRoom.material.uniforms.uA.value = 0.11 * on * (1 + 0.45 * cpulse);
    beamSky.visible = beamRoom.visible = on > 0.001;
    // lamps and windows soften as the morning comes
    const day = smooth(170, 200, t);
    winMat.emissiveIntensity = 0.95 * (1 - 0.8 * day);
    M.lamp.emissiveIntensity = 1.3 * (1 - 0.65 * day);
    lights.pole1.intensity = 0.9 * (1 - day) * (1 + 0.05 * sin(t * 6.1)); lights.pole2.intensity = 0.9 * (1 - day) * (1 + 0.05 * sin(t * 5.3 + 2));
    lights.stable.intensity = 1.2 * (1 - 0.6 * day) * (1 + 0.03 * sin(t * 4.7));
    const near62 = smooth(51.8, 61, t) * (1 - 0.25 * smooth(146, 149, t) * (1 - smooth(166.5, 171, t)));
    lights.stableFill.intensity = 1.8 * near62 * (1 - 0.6 * day);
    // water
    waterMaps.forEach((map, i) => map.offset.set((t * 0.018 * (i ? -1 : 1)) % 1, (t * 0.027) % 1));
    rings.forEach((r, i) => { const u = ((t / 2.4 + i / 3) % 1 + 1) % 1; r.scale.setScalar(0.34 + u * 0.95); r.material.opacity = 0.34 * (1 - u); });
    for (const d of drops) {
      for (let i = 0; i < 180; i++) {
        const u = (((t * 1.15 + i * 0.6180339) % 1) + 1) % 1; let r; let y; let a;
        if (i < 60) { a = i * 2.39996; r = 0.11 * u; y = 0.91 + 0.42 * u * (1 - u * 0.95); } // the spout
        else { a = (i % 8) * PI / 4 + 0.3 + 0.03 * sin(i); r = 0.33 + 0.22 * u; y = 0.8 - 0.55 * u * u; } // the trickle over the lip
        const sc = i < 60 ? 1 : 0.75; m4.makeScale(sc, sc * 1.6, sc); m4.setPosition(sin(a) * r, y, cos(a) * r); d.setMatrixAt(i, m4);
      }
      d.instanceMatrix.needsUpdate = true;
    }
    const breath = sin(t * PI * 2 * 0.3);
    baby.body.scale.set(1, 1 + 0.015 * breath, 1 + 0.008 * breath);
  };
  update(0);

  return { group: root, ground: groundY, OBSTACLES, update, props, star: theStar, lights };
}
