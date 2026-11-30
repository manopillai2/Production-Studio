// "Orange Peel Prayer": a snowy garden with a lit cottage, a cosy living room with a window onto the snow, a studio-built
// tree, the red ribbon and its bow, and a robin that sings. Opt-in per shot (setting.equipment), so earlier projects
// render unchanged. Everything is a pure function of shot time u (preview = export). Any item also takes
//   move: [{t, p: [x,y,z], ry, s}] (keyed place)  and  show: [from, to].
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const WINTER_ITEMS = ['wgarden', 'wroom', 'wtree', 'gate', 'wribbon', 'wbow', 'robin', 'snow', 'notes'];

const { PI, sin, cos, abs, min, max } = Math;
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const col = (c) => new THREE.Color(c);

const texCache = new Map();
function canvasTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
const tiled = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 0.8, sheenRoughness: 0.6, sheenColor: col(color).lerp(col('#ffffff'), 0.4), ...o });
const satin = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, sheen: 0.25, sheenColor: col(color), clearcoat: 0.12, envMapIntensity: 0.35, emissive: col(color).multiplyScalar(0.1), side: THREE.DoubleSide });
const mesh = (g, m) => { const o = new THREE.Mesh(g, typeof m === 'string' ? std(m) : m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.025) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 28, 20), m); o.scale.set(sx, sy, sz); return o; };
const cyl = (rt, rb, h, m, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const noCast = (o) => { o.traverse((m) => { m.userData.noCast = true; if (m.isMesh) m.castShadow = false; }); return o; };
const noCollide = (o) => { o.traverse((m) => { m.userData.noCollide = true; }); return o; };
const flat = (w, h, m) => noCast(mesh(new THREE.PlaneGeometry(w, h), m));
const glowTex = () => canvasTex('w-glow', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function glow(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, toneMapped: false, fog: false }));
  s.scale.setScalar(size); s.userData.noCast = s.userData.noCollide = true; return s;
}
const shadowPatch = (w, d, o = 0.4) => { const q = flat(w, d, new THREE.MeshBasicMaterial({ map: glowTex(), color: '#000000', transparent: true, opacity: o, depthWrite: false, toneMapped: false })); q.rotation.x = -PI / 2; q.position.y = 0.012; return q; };

// ---------- falling snow: soft flakes in a box, each on its own slow path ----------
/** {box: [w,h,d], n, size, speed}. Origin at the bottom centre of the box. */
function snow(p) {
  const [w, h, d] = p.box || [8, 4, 5]; const n = p.n ?? 420; const g = new THREE.Group();
  const pos = new Float32Array(n * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex(), size: p.size ?? 0.045, transparent: true, depthWrite: false, opacity: p.opacity ?? 0.95, toneMapped: false, fog: false }));
  pts.frustumCulled = false; g.add(pts); noCast(g); noCollide(g);
  return { group: g, invisible: true, pose(u) {
    for (let i = 0; i < n; i++) { const sp = (p.speed ?? 0.22) * (0.65 + 0.7 * rnd(i, 2)); const y = h * (1 - ((rnd(i, 3) + (u * sp) / h) % 1));
      pos[i * 3] = (rnd(i, 4) - 0.5) * w + 0.09 * sin(u * 0.8 + i); pos[i * 3 + 1] = y; pos[i * 3 + 2] = (rnd(i, 5) - 0.5) * d + 0.07 * sin(u * 0.6 + i * 2); }
    geo.attributes.position.needsUpdate = true;
  } };
}

// ---------- trees ----------
/** One sprig of needles: a few thin blades fanned out, merged into one geometry. */
let sprigGeo = null;
function sprig() {
  if (sprigGeo) return sprigGeo; const parts = [];
  for (let i = 0; i < 11; i++) { const c = new THREE.ConeGeometry(0.016, 0.17, 5); c.translate(0, 0.085, 0); c.rotateZ((rnd(i, 61) - 0.5) * 2.1); c.rotateX(PI / 2 - 0.5 + (rnd(i, 62) - 0.5) * 1.1); parts.push(c); }
  sprigGeo = mergeGeometries(parts); return sprigGeo;
}
/** A layered fir of height H and bottom radius R built from needle sprigs; frost adds snow on the tips. */
function fir(H, R, { tiers = 7, per = 34, colours = ['#1E7A4C', '#176A42', '#258A55'], frost = 0, seed = 1, trunk = true } = {}) {
  const g = new THREE.Group(); const sets = colours.map(() => []); const snowSet = []; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const y0 = H * 0.13;
  for (let t = 0; t < tiers; t++) {
    const k = t / tiers; const r = R * (1 - k * 0.86); const y = y0 + (H - y0) * k;
    g.add(at(mesh(new THREE.ConeGeometry(r * 0.8, (H / tiers) * 1.9, 24), std('#10442C')), 0, y + (H / tiers) * 0.55, 0));
    const count = Math.round(per * (1 - k * 0.65));
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < count; i++) {
      const a = (i / count) * PI * 2 + t * 0.7 + ring * 0.31; const rr = r * (1.0 - ring * 0.24) * (0.9 + 0.18 * rnd(i, t + seed)); const yy = y + ring * (H / tiers) * 0.42 + (rnd(i, t + ring + 5) - 0.5) * 0.05;
      const s = (0.75 + 0.5 * rnd(i, ring + t)) * (R / 0.62);
      P.set(sin(a) * rr * 0.9, yy, cos(a) * rr * 0.9); E.set(0.22 + 0.2 * rnd(i, 9), a, 0, 'YXZ'); Q.setFromEuler(E); S.setScalar(s);
      M.compose(P, Q, S); sets[(i + t + ring) % colours.length].push(M.clone());
      if (frost && rnd(i, ring + 40 + t) < frost) { P.y += 0.035 * s; S.set(0.06 * s, 0.028 * s, 0.08 * s); P.x += sin(a) * 0.07 * s; P.z += cos(a) * 0.07 * s; M.compose(P, Q, S); snowSet.push(M.clone()); }
    }
  }
  const inst = (geo, m, list, cast) => { if (!list.length) return; const x = new THREE.InstancedMesh(geo, m, list.length); list.forEach((q, i) => x.setMatrixAt(i, q)); x.castShadow = cast; x.receiveShadow = true; if (!cast) x.userData.noCast = true; g.add(x); };
  sets.forEach((list, i) => inst(sprig(), std(colours[i], { roughness: 0.7, emissive: col(colours[i]).multiplyScalar(0.14) }), list, false));
  inst(new THREE.SphereGeometry(1, 10, 8), std('#F4F8FF', { emissive: col('#6A7CA8'), emissiveIntensity: 0.35 }), snowSet, false);
  if (trunk) g.add(at(cyl(R * 0.11, R * 0.15, y0 * 1.5, '#6E4328'), 0, y0 * 0.7, 0));
  return g;
}
const starShape = (R, r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const k = i % 2 ? r : R; if (i) s.lineTo(cos(a) * k, sin(a) * k); else s.moveTo(cos(a) * k, sin(a) * k); } s.closePath(); return s; };
/** The Christmas tree: {height, radius, star, lights, presents, shine: [t…] (lights swell gently on these words)}. */
function wtree(p) {
  const H = p.height ?? 2.0, R = p.radius ?? 0.72; const g = new THREE.Group();
  g.add(fir(H, R, { tiers: 8, per: 40 }));
  const baubles = ['#E0243A', '#F5B62C', '#2F86D8', '#E9EEF5', '#B04CC4'];
  for (let i = 0; i < 30; i++) { const k = (i + 0.4) / 30; const a = i * 2.39996 + 0.9; const rr = (R * (1 - k * 0.84) + 0.045); const c = baubles[i % 5];
    const y = H * (0.18 + 0.7 * k);
    // the front middle is left free for the bow
    if (p.bow_space && cos(a) > 0.5 && abs(y - p.bow_space) < 0.24) continue;
    const b = at(ball(0.05, new THREE.MeshStandardMaterial({ color: c, metalness: 0.72, roughness: 0.2, emissive: c, emissiveIntensity: 0.2 })), sin(a) * rr, y, cos(a) * rr); b.castShadow = false; b.userData.noCast = true; g.add(b);
    g.add(at(glow('#FFFFFF', 0.035, 0.9), b.position.x - 0.016, b.position.y + 0.018, b.position.z + 0.05));
    g.add(at(cyl(0.012, 0.012, 0.025, '#D9B24A', 10), b.position.x, b.position.y + 0.056, b.position.z)); }
  const lights = [];
  const n = p.lights ?? 60;
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; const a = i * 2.39996; const rr = R * (1 - k * 0.85) + 0.07; const c = ['#FFD27A', '#FFF0C0', '#FF9C80', '#FFE08A', '#A8E0FF'][i % 5];
    const x = sin(a) * rr, y = H * (0.15 + 0.76 * k), z = cos(a) * rr;
    const core = at(ball(0.016, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })), x, y, z); core.userData.noCast = true; core.castShadow = false; g.add(core);
    const s = at(glow(c, 0.11, 0.7), x, y, z); g.add(s); lights.push(s); }
  const star = mesh(new THREE.ExtrudeGeometry(starShape(0.15, 0.066), { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }), new THREE.MeshStandardMaterial({ color: '#FFD257', metalness: 0.5, roughness: 0.25, emissive: '#FFB21E', emissiveIntensity: 0.75 }));
  star.position.set(0, H + 0.14, -0.015); g.add(noCast(star)); const halo = at(glow('#FFE9A0', 0.75, 0.6), 0, H + 0.14, 0.06); g.add(halo);
  if (p.presents !== false) for (const [x, z, s, c, r, ry] of [[-0.62, 0.42, 0.27, '#D6293E', '#FFD257', 0.4], [0.58, 0.5, 0.22, '#2F86D8', '#FFF1DC', -0.35], [0.82, 0.1, 0.3, '#2E9E62', '#FFD257', 0.15]]) {
    const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q);
    q.add(at(box(s, s * 0.78, s, velvet(c), 0.03), 0, s * 0.39, 0)); q.add(at(box(s * 1.02, s * 0.8, s * 0.17, satin(r), 0.01), 0, s * 0.4, 0)); q.add(at(box(s * 0.17, s * 0.8, s * 1.02, satin(r), 0.01), 0, s * 0.4, 0));
    for (const d of [-1, 1]) { const l = at(mesh(new THREE.TorusGeometry(s * 0.14, s * 0.04, 10, 24), satin(r)), d * s * 0.12, s * 0.84, 0); l.rotation.z = -d * 0.7; l.scale.set(1, 0.65, 1); q.add(l); }
    q.add(shadowPatch(s * 2, s * 2));
  }
  const light = new THREE.PointLight('#FFC978', p.light ?? 2.0, 4.5, 1.5); light.position.set(0, H * 0.5, R + 0.4); g.add(light);
  g.add(shadowPatch(R * 3, R * 2.6, 0.45));
  noCollide(g);
  return { group: g, height: H, pose(u) {
    let k = 0; for (const t of p.shine || []) { const q = (u - t) / 1.6; if (q > 0 && q < 1) k = max(k, sin(PI * q)); }
    lights.forEach((s, i) => { s.material.opacity = 0.46 + 0.18 * sin(u * 1.1 + i * 1.9) + 0.22 * k; s.scale.setScalar(0.11 * (1 + 0.45 * k)); }); // slow: never a flash
    halo.material.opacity = 0.55 + 0.12 * sin(u * 0.8) + 0.25 * k; light.intensity = (p.light ?? 2.0) * (1 + 0.25 * k);
  } };
}

// ---------- ribbon and bow ----------
/** A flat satin band along a path. */
function band(points, width, m, seg = 60) {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q))); const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg; const c = curve.getPointAt(t), d = curve.getTangentAt(t); let side = new THREE.Vector3(0, 0, 1).cross(d); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
    // the band keeps its face toward the viewer
    pos.push(c.x + side.x * width / 2, c.y + side.y * width / 2, c.z + side.z * width / 2, c.x - side.x * width / 2, c.y - side.y * width / 2, c.z - side.z * width / 2);
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, m);
}
/** The red ribbon carried in the paws: a soft coil with two tails that swing. Held by its sides (see Perform carry). */
function wribbon(p) {
  const root = new THREE.Group(); const m = satin(p.color || '#C4001A'); const s = p.size ?? 1;
  const coil = new THREE.Group(); coil.position.y = 0.06 * s; root.add(coil);
  for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry((0.085 - i * 0.012) * s, 0.011 * s, 10, 48), m); t.scale.set(1.25, 0.62, 1); t.position.set((i - 1) * 0.012 * s, 0, i * 0.006 * s); t.rotation.z = (i - 1) * 0.22; coil.add(t); }
  const tails = [-1, 1].map((d) => { const q = new THREE.Group(); q.position.set(d * 0.05 * s, -0.03 * s, 0.02 * s); q.add(band([[0, 0, 0], [d * 0.05 * s, -0.08 * s, 0.01 * s], [d * 0.015 * s, -0.16 * s, 0.02 * s], [d * 0.065 * s, -0.24 * s, 0]], 0.038 * s, m)); coil.add(q); return q; });
  noCollide(root);
  return { group: root, height: 0.12 * s, half: 0.11 * s, pose(u) { tails.forEach((q, i) => { q.rotation.z = 0.14 * sin(u * 2.1 + i * 2); q.rotation.x = 0.1 * sin(u * 1.6 + i); }); } };
}
/** The bow on the tree: {tie: {at, dur}} grows in three clear steps: the band, the two loops, the tails. */
function wbow(p) {
  const g = new THREE.Group(); const m = satin(p.color || '#B00018'); m.emissive.set('#2a0004'); const s = p.size ?? 1;
  const strap = new THREE.Group(); strap.add(band([[-0.2 * s, 0.01, -0.07], [-0.1 * s, 0, 0], [0.1 * s, 0, 0], [0.2 * s, 0.01, -0.07]], 0.065 * s, m)); g.add(strap);
  const loops = [-1, 1].map((d) => { const q = new THREE.Group(); q.add(band([[0, 0.012 * s, 0.012], [d * 0.09 * s, 0.085 * s, 0.02], [d * 0.19 * s, 0.065 * s, 0.012], [d * 0.2 * s, -0.025 * s, 0.02], [d * 0.1 * s, -0.04 * s, 0.025], [0, -0.012 * s, 0.015]], 0.07 * s, m)); g.add(q); return q; });
  const tails = [-1, 1].map((d) => { const q = new THREE.Group(); q.add(band([[0, 0, 0.012], [d * 0.055 * s, -0.09 * s, 0.045], [d * 0.085 * s, -0.19 * s, 0.035], [d * 0.14 * s, -0.27 * s, 0.045]], 0.062 * s, m)); g.add(q); return q; });
  const knot = at(ball(0.042 * s, m, 1.1, 1, 0.8), 0, 0, 0.03); g.add(knot);
  const shine = at(glow('#FFF0D0', 0.5 * s, 0), 0, 0, 0.09); g.add(shine);
  noCast(g); noCollide(g);
  return { group: g, height: 0.3 * s, pose(u) {
    const k = p.tie ? clamp01((u - p.tie.at) / (p.tie.dur ?? 3)) : 1;
    const a = ease(k / 0.25), b = ease((k - 0.28) / 0.42), c = ease((k - 0.68) / 0.32);
    strap.visible = a > 0.01; strap.scale.set(max(0.01, a), 1, 1);
    for (const q of loops) { q.visible = b > 0.01; q.scale.setScalar(max(0.01, b)); }
    for (const q of tails) { q.visible = c > 0.01; q.scale.set(1, max(0.01, c), 1); }
    knot.visible = b > 0.01; knot.scale.setScalar(max(0.01, b));
    const q = p.tie ? clamp01((u - p.tie.at - (p.tie.dur ?? 3)) / 1.4) : 0; shine.material.opacity = 0.55 * sin(PI * q);
  } };
}

// ---------- the robin ----------
/** {size, sing: [[from,to]], hop: [t…], flap: [[from,to]], tilt: [{t, a}]}. Origin at the feet, faces +z. */
function robin(p) {
  const root = new THREE.Group(); const g = new THREE.Group(); root.add(g); const s = p.size ?? 1;
  const brown = '#8A5A38', dark = '#5E3A22', red = '#F0502C', cream = '#F7EAD8';
  const paint = (r, sx, sy, sz, test) => { const geo = new THREE.SphereGeometry(r, 64, 48); const P = geo.attributes.position, C = []; const base = col(brown);
    for (let i = 0; i < P.count; i++) { const c = test(P.getX(i) / r, P.getY(i) / r, P.getZ(i) / r, base.clone()); C.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const o = mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.75, sheen: 0.7, sheenRoughness: 0.55, sheenColor: col('#ffd9b0'), emissive: col('#1a0c06') })); o.scale.set(sx, sy, sz); return o; };
  const mix = (c, hex, k) => c.lerp(col(hex), clamp01(k));
  const body = paint(0.1 * s, 1, 0.98, 1.05, (x, y, z, c) => { mix(c, red, (z - 0.18 - 0.25 * x * x + 0.3 * y) * 5); mix(c, cream, (-y - 0.52) * 6 * (z + 0.5)); return c; });
  body.position.y = 0.13 * s; g.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.232 * s, 0.028 * s); g.add(head);
  head.add(paint(0.074 * s, 1, 0.96, 0.98, (x, y, z, c) => { mix(c, red, (z - 0.34 - 0.5 * max(0, y - 0.05) - 0.35 * x * x) * 6); return c; }));
  const eyes = [-1, 1].map((d) => { const e = new THREE.Group(); e.position.set(d * 0.034 * s, 0.012 * s, 0.062 * s); e.rotation.y = d * 0.35; head.add(e);
    e.add(ball(0.019 * s, new THREE.MeshPhysicalMaterial({ color: '#140a06', roughness: 0.06, clearcoat: 1 }), 1, 1.1, 0.6));
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.0055 * s, 14), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); gl.position.set(-0.006 * s, 0.008 * s, 0.013 * s); e.add(gl); return e; });
  const lids = [-1, 1].map((d) => { const l = mesh(new THREE.TorusGeometry(0.013 * s, 0.0028 * s, 8, 20, PI), std(dark)); l.position.set(d * 0.034 * s, 0.01 * s, 0.073 * s); l.rotation.y = d * 0.35; l.visible = false; head.add(l); return l; });
  const beakM = new THREE.MeshStandardMaterial({ color: '#F2A52A', roughness: 0.45, emissive: '#4a2a00' });
  const beak = (h, y) => { const q = new THREE.Group(); q.position.set(0, y * s, 0.067 * s); const c = mesh(new THREE.ConeGeometry(0.019 * s, h * s, 20), beakM); c.rotation.x = PI / 2; c.position.z = (h * s) / 2; c.scale.z = 0.55; q.add(c); head.add(q); return q; };
  const upper = beak(0.052, -0.011), lower = beak(0.038, -0.021);
  for (const d of [-0.012, 0.012]) head.add(at(mesh(new THREE.ConeGeometry(0.006 * s, 0.03 * s, 8), std(dark)), d * s, 0.073 * s, -0.005 * s));
  const wings = [-1, 1].map((d) => { const w = new THREE.Group(); w.position.set(d * 0.09 * s, 0.165 * s, -0.005 * s); g.add(w);
    const a = ball(0.06 * s, velvet(dark), 0.32, 0.72, 1.12); a.position.set(d * 0.006 * s, -0.035 * s, -0.025 * s); a.rotation.x = 0.35; w.add(a);
    for (let i = 0; i < 3; i++) { const f = ball(0.024 * s, velvet(i % 2 ? brown : dark), 0.35, 0.45, 1.7); f.position.set(d * 0.01 * s, (-0.045 - i * 0.017) * s, (-0.07 - i * 0.004) * s); f.rotation.x = 0.42; w.add(f); } return { w, d }; });
  const tail = new THREE.Group(); tail.position.set(0, 0.11 * s, -0.095 * s); g.add(tail);
  for (let i = -1; i <= 1; i++) { const f = ball(0.03 * s, velvet(dark), 0.42, 0.18, 2.0); f.position.set(i * 0.016 * s, 0.012 * s, -0.048 * s); f.rotation.set(0.45, i * 0.2, 0); tail.add(f); }
  const legM = std('#8A4A28');
  for (const d of [-1, 1]) { g.add(at(cyl(0.006 * s, 0.006 * s, 0.055 * s, legM, 8), d * 0.033 * s, 0.028 * s, 0.012 * s));
    for (const a of [-0.55, 0, 0.55]) { const t = cyl(0.0045 * s, 0.0045 * s, 0.035 * s, legM, 6); t.rotation.set(PI / 2, 0, 0); const q = new THREE.Group(); q.position.set(d * 0.033 * s, 0.005 * s, 0.012 * s); q.rotation.y = a; t.position.z = 0.016 * s; q.add(t); g.add(q); } }
  noCollide(root);
  return { group: root, height: 0.31 * s, pose(u) {
    let sing = 0; for (const [a, b] of p.sing || []) sing = max(sing, ease((u - a) / 0.2) * ease((b - u) / 0.2));
    const note = sing * max(0, sin(u * 8.4)) * (0.65 + 0.35 * sin(u * 3.1));
    upper.rotation.x = -0.2 * note; lower.rotation.x = 0.55 * note;
    let hop = 0; for (const t of p.hop || []) { const q = (u - t) / 0.45; if (q > 0 && q < 1) hop = max(hop, sin(PI * q)); }
    g.position.y = hop * 0.07 * s;
    let flap = 0; for (const [a, b] of p.flap || []) flap = max(flap, ease((u - a) / 0.2) * ease((b - u) / 0.2));
    for (const { w, d } of wings) w.rotation.z = d * (flap * (0.55 + 0.5 * sin(u * 17)) + 0.1 * hop + 0.05 * sing);
    const keys = p.tilt || []; let a = 0; for (let i = 0; i < keys.length; i++) if (u >= keys[i].t) { const prev = i ? keys[i - 1].a : 0; a = prev + (keys[i].a - prev) * ease((u - keys[i].t) / 0.35); }
    head.rotation.set(-0.16 * sing + 0.05 * sin(u * 1.7) * (1 - sing), 0.16 * sin(u * 0.9), a + 0.08 * sing * sin(u * 2.4));
    body.scale.y = 0.98 * (1 + 0.025 * sin(u * 3.2)); tail.rotation.x = 0.1 * sin(u * 2.2) + 0.18 * hop;
    const blink = (u + 0.9) % 3.1 > 2.94; for (const e of eyes) e.visible = !blink; for (const l of lids) l.visible = blink;
  } };
}

// ---------- floating music notes (for the robin's song and the humming) ----------
const noteTex = (k) => canvasTex(`w-note${k}`, 128, 128, (g) => { g.shadowColor = 'rgba(80,30,0,0.45)'; g.shadowBlur = 8; g.fillStyle = ['#FFD24A', '#FF8A7A', '#9BE4C4'][k]; g.strokeStyle = g.fillStyle; g.lineWidth = 9; g.beginPath(); g.ellipse(46, 92, 22, 16, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(65, 90); g.lineTo(65, 24); g.quadraticCurveTo(100, 34, 98, 64); g.stroke(); });
/** {from, to, spread, size}: a new note every 0.9 s that rises and fades. */
function notes(p) {
  const g = new THREE.Group(); const list = Array.from({ length: 4 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex(i % 3), transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.userData.noCast = s.userData.noCollide = true; g.add(s); return s; });
  return { group: g, invisible: true, pose(u) { list.forEach((s, i) => { const t = u - (p.from ?? 0) - i * 0.9; const k = t < 0 || u > (p.to ?? 1e9) ? 1 : (t % 3.6) / 3.6; const side = i % 2 ? 1 : -1; s.position.set(side * (p.spread ?? 0.25) * (0.4 + k) + 0.04 * sin(k * 9), k * 0.55, 0); s.scale.setScalar((p.size ?? 0.14) * (0.7 + 0.3 * ease(k * 3))); s.material.opacity = t < 0 ? 0 : sin(PI * clamp01(k)); }); } };
}

// ---------- the garden gate ----------
/** {open: {at, dur}, width, fence: length of picket fence on each side} */
function gate(p) {
  const g = new THREE.Group(); const W = p.width ?? 1.1; const wood = std('#B06A3A'), woodD = std('#8A4E2A'), white = std('#F4F8FF', { emissive: '#5A6C9C', emissiveIntensity: 0.3 });
  const picket = (x, h) => { const q = new THREE.Group(); q.position.x = x; q.add(at(box(0.095, h, 0.045, wood, 0.02), 0, h / 2, 0)); q.add(at(ball(0.058, white, 1, 0.55, 0.7), 0, h + 0.012, 0)); return q; };
  const hinge = new THREE.Group(); hinge.position.x = -W / 2; g.add(hinge);
  const n = Math.round(W / 0.17);
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; hinge.add(picket(k * W, 0.27 + 0.08 * sin(PI * k))); }
  for (const y of [0.09, 0.21]) hinge.add(at(box(W, 0.06, 0.055, woodD, 0.015), W / 2, y, -0.035));
  for (const d of [-1, 1]) { const x = d * (W / 2 + 0.09); g.add(at(box(0.14, 0.6, 0.14, woodD, 0.04), x, 0.3, 0)); g.add(at(ball(0.1, white, 1, 0.6, 1), x, 0.62, 0)); }
  const L = p.fence ?? 2.6;
  for (const d of [-1, 1]) { for (let x = 0.3; x < L; x += 0.19) g.add(picket(d * (W / 2 + x), 0.29)); for (const y of [0.09, 0.21]) g.add(at(box(L - 0.15, 0.055, 0.05, woodD, 0.012), d * (W / 2 + 0.12 + (L - 0.15) / 2), y, -0.035)); }
  // a lantern on the right post
  const lamp = new THREE.Group(); lamp.position.set(W / 2 + 0.09, 0.78, 0); g.add(lamp);
  lamp.add(box(0.12, 0.15, 0.12, new THREE.MeshStandardMaterial({ color: '#FFE3A0', emissive: '#FFB438', emissiveIntensity: 1.3 }), 0.03)); lamp.add(at(mesh(new THREE.ConeGeometry(0.11, 0.08, 4), std('#3A2A24')), 0, 0.12, 0));
  const halo = glow('#FFC25A', 0.8, 0.55); lamp.add(halo); const light = new THREE.PointLight('#FFB84A', 1.6, 3.5, 1.5); light.position.z = 0.25; lamp.add(light);
  noCollide(g);
  return { group: g, height: 0.7, pose(u) { const k = p.open ? ease((u - p.open.at) / (p.open.dur ?? 1.6)) : 0; hinge.rotation.y = (p.open?.angle ?? -1.7) * k; halo.material.opacity = 0.5 + 0.05 * sin(u * 2.3); } };
}

// ---------- the snowy garden and the cottage ----------
const nightTex = () => canvasTex('w-night', 2048, 1024, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h * 0.52); s.addColorStop(0, '#0B1240'); s.addColorStop(0.55, '#1F3380'); s.addColorStop(1, '#6F8FD6'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const y = rnd(i, 2) * h * 0.46; const r = i % 17 === 0 ? 3.4 : 0.8 + 1.4 * rnd(i, 4); g.fillStyle = `rgba(255,250,225,${0.45 + 0.55 * rnd(i, 3)})`; g.beginPath(); g.arc(rnd(i, 1) * w, y, r, 0, 7); g.fill(); }
});
const moonTex = () => canvasTex('w-moon', 256, 256, (g) => { g.fillStyle = '#FFF4CE'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); for (let i = 0; i < 11; i++) { g.fillStyle = 'rgba(226,205,150,0.35)'; g.beginPath(); g.arc(50 + rnd(i, 91) * 156, 50 + rnd(i, 92) * 156, 8 + rnd(i, 93) * 20, 0, 7); g.fill(); } });
function moon(r) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshBasicMaterial({ map: moonTex(), toneMapped: false, fog: false })); m.rotation.y = -PI / 2; g.add(m); g.add(glow('#FFEFC0', r * 6, 0.5)); return noCast(g); }
const snowTex = () => canvasTex('w-snow', 512, 512, (g, w, h) => { g.fillStyle = '#DCE8FF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd(i, 7) > 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(140,165,220,0.16)'; g.beginPath(); g.arc(rnd(i, 5) * w, rnd(i, 6) * h, 1 + 5 * rnd(i, 8) * rnd(i, 9), 0, 7); g.fill(); } });
const snowM = (o = {}) => new THREE.MeshStandardMaterial({ color: '#EEF4FF', roughness: 0.9, emissive: '#47598C', emissiveIntensity: 0.22, ...o });
const sidingTex = () => canvasTex('w-siding', 512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#C8493F', '#BE443B', '#D0524A'][i % 3]; g.fillRect(0, (i * h) / 8, w, h / 8); g.fillStyle = 'rgba(60,10,10,0.5)'; g.fillRect(0, (i * h) / 8, w, 5); g.fillStyle = 'rgba(255,220,200,0.2)'; g.fillRect(0, (i * h) / 8 + 6, w, 4); } });
const paneTex = () => canvasTex('w-pane', 256, 256, (g, w, h) => { const r = g.createRadialGradient(128, 160, 10, 128, 128, 190); r.addColorStop(0, '#FFF0B8'); r.addColorStop(1, '#F29A3A'); g.fillStyle = r; g.fillRect(0, 0, w, h);
  // a little tree seen through the window
  g.fillStyle = '#2F7A4A'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(180, 90 + k * 36); g.lineTo(148 - k * 10, 150 + k * 36); g.lineTo(212 + k * 10, 150 + k * 36); g.fill(); } for (let i = 0; i < 14; i++) { g.fillStyle = ['#FFE27A', '#FF6A5A', '#FFFFFF'][i % 3]; g.beginPath(); g.arc(155 + rnd(i, 95) * 50, 120 + rnd(i, 96) * 100, 4, 0, 7); g.fill(); } });
/** The cottage front: {door: {at, dur} opens inward, light}. Origin at the door's threshold, facing +z. */
function cottage(c) {
  const g = new THREE.Group(); const wall = new THREE.MeshStandardMaterial({ map: tiled(sidingTex(), 2.4, 1.7), roughness: 0.85 }); const trim = std('#FFF3E0'); const DW = 0.86, DH = 1.45, W = 3.8, H = 2.25;
  const shape = new THREE.Shape(); shape.moveTo(-W / 2, 0); shape.lineTo(-DW / 2, 0); shape.lineTo(-DW / 2, DH); shape.lineTo(DW / 2, DH); shape.lineTo(DW / 2, 0); shape.lineTo(W / 2, 0); shape.lineTo(W / 2, H); shape.lineTo(0, H + 1.15); shape.lineTo(-W / 2, H); shape.closePath();
  const geo = new THREE.ShapeGeometry(shape); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / W + 0.5, uv.getY(i) / H);
  g.add(mesh(geo, wall));
  // warm room seen through the open door
  g.add(at(flat(DW + 0.5, DH + 0.2, new THREE.MeshBasicMaterial({ map: paneTex(), toneMapped: false })), 0, DH / 2, -0.55));
  for (const d of [-1, 1]) g.add(at(box(0.1, DH + 0.1, 0.12, trim), d * (DW / 2 + 0.05), (DH + 0.1) / 2, 0.02)); g.add(at(box(DW + 0.3, 0.13, 0.16, trim), 0, DH + 0.06, 0.03));
  const hinge = new THREE.Group(); hinge.position.set(-DW / 2, 0, -0.015); g.add(hinge);
  hinge.add(at(box(DW, DH, 0.06, std('#1F7A55'), 0.02), DW / 2, DH / 2, 0)); for (const [y, hh] of [[0.42, 0.52], [1.07, 0.4]]) hinge.add(at(box(DW * 0.66, hh, 0.02, std('#2A9066'), 0.03), DW / 2, y, 0.036));
  hinge.add(at(ball(0.036, new THREE.MeshStandardMaterial({ color: '#FFD257', metalness: 0.8, roughness: 0.25 })), DW - 0.12, 0.72, 0.07));
  const wreath = new THREE.Group(); wreath.position.set(DW / 2, 1.08, 0.07); hinge.add(wreath);
  for (let i = 0; i < 46; i++) { const a = (i / 46) * PI * 2; wreath.add(at(ball(0.036 + 0.012 * rnd(i, 51), std(i % 2 ? '#2E9E62' : '#1E7A4C')), cos(a) * 0.17, sin(a) * 0.17, rnd(i, 52) * 0.02)); } wreath.add(at(ball(0.035, satin('#E0182D'), 1.6, 0.8, 0.6), 0, -0.17, 0.04));
  for (const x of [-1.25, 1.25]) { const w = new THREE.Group(); w.position.set(x, 1.12, 0.02); g.add(w);
    w.add(flat(0.78, 0.7, new THREE.MeshBasicMaterial({ map: paneTex(), toneMapped: false })));
    for (const [bx, by, bw, bh] of [[0, 0.37, 0.9, 0.07], [0, -0.37, 0.96, 0.09], [-0.42, 0, 0.07, 0.75], [0.42, 0, 0.07, 0.75], [0, 0, 0.035, 0.7], [0, 0, 0.78, 0.035]]) w.add(at(box(bw, bh, 0.07, trim, 0.012), bx, by, 0.015));
    w.add(at(ball(0.5, snowM(), 1, 0.11, 0.17), 0, -0.41, 0.06)); w.add(at(glow('#FFC25A', 1.5, 0.32), 0, 0, 0.12)); }
  // roof slabs with deep snow, string lights along the eaves, a chimney
  const slope = Math.atan2(1.15, W / 2), len = Math.hypot(1.15, W / 2) + 0.35;
  for (const d of [-1, 1]) { const q = new THREE.Group(); q.position.set(d * (W / 4 + 0.07), H + 0.575 + 0.02, 0); q.rotation.z = -d * slope; g.add(q);
    q.add(at(box(len, 0.1, 0.6, std('#5A3024'), 0.03), 0, 0.03, 0.05)); q.add(at(box(len + 0.04, 0.15, 0.66, snowM(), 0.07), 0, 0.13, 0.05));
    for (let i = 0; i < 12; i++) q.add(at(ball(0.07 + 0.05 * rnd(i, 53), snowM(), 1.3, 0.75, 1), -len / 2 + 0.16 + (i * (len - 0.3)) / 11, 0.1, 0.36)); }
  const bulbs = [];
  for (let i = 0; i < 26; i++) { const k = i / 25; const x = -W / 2 - 0.05 + (W + 0.1) * k; const y = H + 1.15 * (1 - abs(2 * k - 1)) - 0.13 - 0.04 * abs(sin(k * PI * 12)); const c2 = ['#FFD27A', '#FF7A6A', '#9BE4C4', '#FFF0C0'][i % 4];
    g.add(at(ball(0.028, new THREE.MeshBasicMaterial({ color: c2, toneMapped: false })), x, y, 0.4)); const s = at(glow(c2, 0.19, 0.75), x, y, 0.42); g.add(s); bulbs.push(s); }
  g.add(at(box(0.34, 0.8, 0.34, std('#9C4A3A'), 0.03), 1.15, H + 0.85, -0.12)); g.add(at(ball(0.24, snowM(), 1, 0.45, 1), 1.15, H + 1.27, -0.12));
  g.add(at(box(DW + 0.5, 0.07, 0.5, std('#B7B0C8'), 0.03), 0, 0.035, 0.24));
  // warm light spilling onto the snow
  const spillTex = canvasTex('w-spill', 128, 256, (q, w, h) => { const v = q.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,190,90,0.95)'); v.addColorStop(1, 'rgba(255,170,60,0)'); q.fillStyle = v; q.beginPath(); q.moveTo(w * 0.28, 0); q.lineTo(w * 0.72, 0); q.lineTo(w, h); q.lineTo(0, h); q.fill(); });
  const spill = flat(1.9, 2.4, new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false })); spill.rotation.x = -PI / 2; spill.position.set(0, 0.028, 1.45); g.add(spill);
  const door = new THREE.PointLight('#FFB454', 0, 5, 1.4); door.position.set(0, 0.9, 0.35); g.add(door);
  return { g, pose(u) { const k = c.door ? ease((u - c.door.at) / (c.door.dur ?? 1.4)) : 0; hinge.rotation.y = 1.75 * k; spill.material.opacity = 0.75 * k; door.intensity = 0.5 + 3.4 * k; bulbs.forEach((s, i) => { s.material.opacity = 0.6 + 0.2 * sin(u * 0.9 + i * 1.7); }); } };
}
/** {cottage: {pos, rot_y, door}, moon: [x,y,z], path: true, snow: false to switch the flakes off, clear: [[x,z,r]…]} */
function wgarden(p) {
  const g = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(55, 48, 32), new THREE.MeshBasicMaterial({ map: nightTex(), side: THREE.BackSide, toneMapped: false, fog: false, depthWrite: false })); sky.renderOrder = -2; g.add(noCast(sky));
  const ground = new THREE.Mesh(new THREE.CircleGeometry(55, 96), new THREE.MeshStandardMaterial({ map: tiled(snowTex(), 40, 40), roughness: 0.93, emissive: '#2A3C70', emissiveIntensity: 0.28 })); ground.rotation.x = -PI / 2; ground.position.y = 0.014; ground.receiveShadow = true; g.add(ground);
  const m = moon(p.moon_size ?? 1.25); m.position.set(...(p.moon || [7, 9.5, -26])); g.add(m);
  // soft drifts round the edges, three rings of snowy hills, firs near and far
  for (let i = 0; i < 26; i++) { const a = PI * 0.55 + (i / 25) * PI * 0.9; const r = 6.2 + 2.4 * rnd(i, 11); g.add(noCast(at(ball(0.9 + 0.8 * rnd(i, 12), snowM(), 1.7, 0.3, 1), sin(a) * r, 0, cos(a) * r))); }
  for (const [r, hh, c, n] of [[15, 2.2, '#C6D6F8', 16], [24, 4.2, '#93ABE0', 18], [36, 7, '#6580C0', 20]]) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + r; const q = ball(1, new THREE.MeshStandardMaterial({ color: c, roughness: 1, emissive: c, emissiveIntensity: 0.18, fog: false }), r * 0.34, hh * (0.6 + 0.7 * rnd(i, r)), r * 0.16); q.position.set(sin(a) * r, -0.3, cos(a) * r); q.rotation.y = a; g.add(noCast(q)); }
  const clear = p.clear || [];
  const spots = [[-4.2, -3.6, 1.7], [-5.6, -1.2, 2.1], [4.1, -3.3, 1.9], [5.5, -0.8, 1.5], [2.7, -5.2, 2.3], [-2.4, -6.4, 2.6], [0.4, -7.6, 2.2], [6.8, -4.8, 2.8], [-7.2, -4.6, 2.4], [-4.8, 2.2, 1.6], [5.0, 2.6, 1.7]];
  for (let i = 0; i < 46; i++) { const a = (i / 46) * PI * 2; const r = 10 + 4 * rnd(i, 13); spots.push([sin(a) * r, cos(a) * r, 1.3 + 1.6 * rnd(i, 14)]); }
  spots.forEach(([x, z, hh], i) => { if (clear.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) return; const t = fir(hh, hh * (0.26 + 0.16 * rnd(i, 15)), { tiers: (i < 11 ? 5 : 3) + (i % 3), per: i < 11 ? 24 : 12, frost: 0.35 + 0.45 * rnd(i, 16), seed: i, colours: [['#1D5F56', '#17534C'], ['#24705A', '#1B5C49'], ['#1A5364', '#144656']][i % 3] }); t.position.set(x, 0, z); t.rotation.y = i; t.rotation.z = 0.05 * (rnd(i, 17) - 0.5); g.add(noCast(t)); });
  if (p.path !== false) for (let i = 0; i < 11; i++) { const k = i / 10; const st = ball(0.19, std('#A9B4D8'), 1.25, 0.1, 0.85); st.position.set((p.cottage?.pos?.[0] ?? -1.6) * (1 - k) + (p.path_to?.[0] ?? 1.4) * k + 0.09 * sin(i * 2.3), 0.012, (p.cottage?.pos?.[2] ?? -3) + 0.6 + k * ((p.path_to?.[2] ?? 1.2) - (p.cottage?.pos?.[2] ?? -3) - 0.6)); g.add(noCast(st)); }
  const house = p.cottage === false ? null : cottage(p.cottage || {});
  if (house) { house.g.position.set(...(p.cottage?.pos || [-1.6, 0, -3])); house.g.rotation.y = p.cottage?.rot_y ?? 0.28; g.add(house.g); }
  const flakes = p.snow === false ? null : snow({ box: [13, 5, 9], n: 620, size: 0.045 }); if (flakes) { flakes.group.position.z = -1; g.add(flakes.group); }
  noCollide(g);
  return { group: g, height: 0, pose(u) { house?.pose(u); flakes?.pose(u); } };
}

// ---------- the living room ----------
const paperTex = () => canvasTex('w-paper', 512, 512, (g, w, h) => { g.fillStyle = '#E9A067'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(x, 0, 26, h); g.fillStyle = 'rgba(150,70,30,0.12)'; g.fillRect(x + 40, 0, 4, h); }
  for (let i = 0; i < 16; i++) { const x = (i % 4) * 128 + (Math.floor(i / 4) % 2) * 64 + 13, y = Math.floor(i / 4) * 128 + 50; g.save(); g.translate(x, y); g.fillStyle = 'rgba(255,241,205,0.55)'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5, r = k % 2 ? 5 : 12; if (k) g.lineTo(cos(a) * r, sin(a) * r); else g.moveTo(cos(a) * r, sin(a) * r); } g.fill(); g.restore(); } });
const plankTex = () => canvasTex('w-plank', 1024, 1024, (g, w, h) => { const cols = ['#B97E48', '#A86E3C', '#C48C56', '#9F663A', '#BC8250'];
  for (let i = 0; i < 6; i++) { const x = (i * w) / 6, pw = w / 6; g.save(); g.beginPath(); g.rect(x, 0, pw, h); g.clip(); g.fillStyle = cols[i % 5]; g.fillRect(x, 0, pw, h);
    for (let j = 0; j < 46; j++) { const gx = x + rnd(j, i + 3) * pw; g.strokeStyle = rnd(j, i + 4) > 0.55 ? 'rgba(255,220,170,0.16)' : 'rgba(70,35,10,0.18)'; g.lineWidth = 1 + 3 * rnd(j, i + 5); g.beginPath(); for (let y = 0; y <= h; y += 32) { const xx = gx + 9 * sin(y / 90 + j) + 4 * sin(y / 31 + i); if (y) g.lineTo(xx, y); else g.moveTo(xx, y); } g.stroke(); }
    g.restore(); g.fillStyle = 'rgba(45,20,5,0.55)'; g.fillRect(x, 0, 3, h); g.fillRect(x, (i * 389) % h, pw, 4); } });
const rugTex = () => canvasTex('w-rug', 1024, 1024, (g) => { for (const [r, c] of [[510, '#1F7A6A'], [455, '#FFF0D8'], [425, '#D6454A'], [330, '#FFF0D8'], [305, '#2A8C78'], [175, '#F5B94A'], [140, '#FFF0D8']]) { g.fillStyle = c; g.beginPath(); g.arc(512, 512, r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 8; g.setLineDash([22, 20]); for (const r of [482, 378, 240]) { g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); } for (let i = 0; i < 9000; i++) { g.fillStyle = rnd(i, 21) > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.09)'; g.fillRect(rnd(i, 22) * 1024, rnd(i, 23) * 1024, 3, 3); } });
const frostTex = () => canvasTex('w-frost', 512, 512, (g, w, h) => { for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) { const r = g.createRadialGradient(cx, cy, 20, cx, cy, 200); r.addColorStop(0, 'rgba(240,248,255,0.85)'); r.addColorStop(1, 'rgba(240,248,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) { const a = rnd(i, cx + cy + 1) * PI * 2, d = rnd(i, cx + cy + 2) ** 1.6 * 170; const x = cx + cos(a) * d, y = cy + sin(a) * d, l = 4 + 10 * rnd(i, 5); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 1.4; for (let k = 0; k < 3; k++) { const t = (k * PI) / 3; g.beginPath(); g.moveTo(x - cos(t) * l, y - sin(t) * l); g.lineTo(x + cos(t) * l, y + sin(t) * l); g.stroke(); } } } });
function garland(a, b, sag, n = 40) { const g = new THREE.Group(); for (let i = 0; i <= n; i++) { const k = i / n; const p = new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), k); p.y -= sag * 4 * k * (1 - k);
    for (let j = 0; j < 3; j++) g.add(at(ball(0.04 + 0.018 * rnd(i, j), std(rnd(i, j + 4) > 0.5 ? '#2E9E62' : '#1E7A4C')), p.x + (rnd(i, j + 1) - 0.5) * 0.07, p.y + (rnd(i, j + 2) - 0.5) * 0.06, p.z + (rnd(i, j + 3) - 0.5) * 0.04));
    if (i % 5 === 2) { const c = ['#E0243A', '#F5B62C', '#FFF1DC'][(i / 5 | 0) % 3]; g.add(at(ball(0.038, new THREE.MeshStandardMaterial({ color: c, metalness: 0.6, roughness: 0.25, emissive: c, emissiveIntensity: 0.25 })), p.x, p.y - 0.03, p.z + 0.07)); } }
  return noCast(g); }
/**
 * The living room. {window: {x, y, w, h}, moon: [dx, dy] inside the view, fire}. The acting floor stays open; the window
 * has a deep sill OUTSIDE (top at y − 0.02, z = −3.14) where the robin can stand.
 */
function wroom(p) {
  const g = new THREE.Group(); const W = 7.6, B = -3.0, H = 4.6, F = 9;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, F - B), new THREE.MeshPhysicalMaterial({ map: tiled(plankTex(), W / 2.2, (F - B) / 2.2), roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 })); floor.rotation.x = -PI / 2; floor.position.set(0, 0.001, (F + B) / 2); floor.receiveShadow = true; g.add(floor);
  const win = { x: -0.85, y: 0.4, w: 1.7, h: 1.65, ...p.window };
  const wallM = (len) => new THREE.MeshStandardMaterial({ map: tiled(paperTex(), 1 / 1.3, 1 / 1.3), roughness: 0.93 });
  const wall = (len, hole, pos, ry) => { const s = new THREE.Shape(); s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, H); s.lineTo(-len / 2, H); s.closePath();
    if (hole) { const q = new THREE.Path(); q.moveTo(hole.x - hole.w / 2, hole.y); q.lineTo(hole.x - hole.w / 2, hole.y + hole.h); q.lineTo(hole.x + hole.w / 2, hole.y + hole.h); q.lineTo(hole.x + hole.w / 2, hole.y); q.closePath(); s.holes.push(q); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), wallM(len)); m.position.set(...pos); m.rotation.y = ry; m.receiveShadow = true; g.add(noCast(m)); };
  wall(W, win, [0, 0, B], 0); wall(F - B, null, [-W / 2, 0, (F + B) / 2], PI / 2); wall(F - B, null, [W / 2, 0, (F + B) / 2], -PI / 2);
  const ceil = flat(W, F - B, std('#4A2C20', { roughness: 1 })); ceil.rotation.x = PI / 2; ceil.position.set(0, H, (F + B) / 2); g.add(ceil);
  const trim = std('#FFF3E0', { roughness: 0.6 }), wood = std('#8A5434', { roughness: 0.6 });
  // panelled wainscot, only up to the window sill
  const wy = 0.32;
  g.add(noCast(at(box(W, wy, 0.05, std('#1F6E62'), 0.012), 0, wy / 2, B + 0.025))); g.add(noCast(at(box(W, 0.05, 0.09, trim), 0, wy + 0.02, B + 0.05))); g.add(noCast(at(box(W, 0.09, 0.07, trim), 0, 0.045, B + 0.05)));
  for (let x = -W / 2 + 0.35; x < W / 2; x += 0.62) g.add(noCast(at(box(0.46, wy - 0.2, 0.02, std('#2A8576'), 0.015), x, wy / 2 + 0.01, B + 0.056)));
  // ---- the view: sky, moon, snowy hills, firs and falling snow behind the glass ----
  const view = new THREE.Group(); view.position.set(win.x, 0, B); g.add(view);
  const sky = flat(8, 5, new THREE.MeshBasicMaterial({ map: nightTex(), toneMapped: false, fog: false })); sky.position.set(0, 2.0, -2.6); view.add(sky);
  const m = moon(0.16); m.position.set(...(p.moon || [0.42, win.y + win.h * 0.76, -1.7])); view.add(m);
  for (const [x, y, z, sx, sy, c] of [[-1.4, 0.35, -1.9, 1.6, 0.75, '#9DB4EA'], [1.3, 0.3, -1.7, 1.5, 0.65, '#B4C8F4'], [0.1, 0.2, -1.2, 1.7, 0.5, '#E2ECFF']]) view.add(noCast(at(ball(1, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.32, roughness: 1 }), sx, sy, 0.35), x, y, z)));
  for (const [x, y, z, hh] of [[-0.82, 0.38, -1.25, 0.85], [-0.45, 0.45, -1.5, 0.7], [0.78, 0.35, -1.2, 0.8], [0.25, 0.5, -1.6, 0.55]]) { const t = fir(hh, hh * 0.32, { tiers: 4, per: 14, frost: 0.65, colours: ['#1D5F56', '#17534C'], seed: hh * 10 }); t.position.set(x, y, z); view.add(noCast(t)); }
  const flakes = snow({ box: [win.w + 0.6, win.h + 0.7, 0.75], n: p.flakes ?? 150, size: 0.03, speed: 0.16 }); flakes.group.position.set(0, win.y - 0.2, -0.65); view.add(flakes.group);
  // sill outside with a cushion of snow (kept low in the middle so a bird's feet show)
  view.add(noCast(at(box(win.w + 0.2, 0.08, 0.34, wood), 0, win.y - 0.06, -0.15)));
  for (let i = 0; i < 15; i++) { const k = i / 14; const edge = abs(k - 0.5) * 2; view.add(noCast(at(ball(0.09, snowM(), 1.3, 0.18 + 0.55 * edge ** 3, 1), (k - 0.5) * win.w, win.y - 0.025, -0.23))); }
  const frost = flat(win.w, win.h, new THREE.MeshBasicMaterial({ map: frostTex(), transparent: true, opacity: p.frost ?? 0.55, depthWrite: false, toneMapped: false })); frost.position.set(0, win.y + win.h / 2, -0.005); view.add(frost);
  const bar = (x, y, w, h, d = 0.1, z = 0.02) => g.add(noCast(at(box(w, h, d, trim, 0.025), x, y, B + z)));
  bar(win.x - win.w / 2, win.y + win.h / 2, 0.11, win.h + 0.11); bar(win.x + win.w / 2, win.y + win.h / 2, 0.11, win.h + 0.11); bar(win.x, win.y + win.h, win.w + 0.11, 0.11); bar(win.x, win.y - 0.045, win.w + 0.28, 0.08, 0.2, 0.05);
  bar(win.x, win.y + win.h * 0.66, win.w, 0.045, 0.04, 0.0); bar(win.x, win.y + win.h * 0.83, 0.045, win.h * 0.34, 0.04, 0.0);
  for (const d of [-1, 1]) { const cw = 0.42, ch = win.h + 0.62; const geo = new THREE.PlaneGeometry(cw, ch, 30, 16); const q = geo.attributes.position;
    for (let i = 0; i < q.count; i++) { const u = (q.getX(i) + cw / 2) / cw, v = (q.getY(i) + ch / 2) / ch; const tie = Math.exp(-((v - 0.32) ** 2) / 0.012); q.setZ(i, 0.05 * sin(u * PI * 6)); q.setX(i, q.getX(i) * (1 - 0.5 * tie) + d * 0.07 * tie); }
    geo.computeVertexNormals(); g.add(noCast(at(mesh(geo, velvet('#C8283E', { side: THREE.DoubleSide })), win.x + d * (win.w / 2 + 0.2), win.y + win.h + 0.18 - ch / 2, B + 0.15))); g.add(noCast(at(ball(0.05, velvet('#F5B94A'), 2.4, 0.7, 1), win.x + d * (win.w / 2 + 0.27), win.y + win.h + 0.18 - ch * 0.68, B + 0.2))); }
  const pole = cyl(0.022, 0.022, win.w + 1.0, wood); pole.rotation.z = PI / 2; g.add(noCast(at(pole, win.x, win.y + win.h + 0.22, B + 0.12)));
  g.add(garland([win.x - win.w / 2 - 0.35, win.y + win.h + 0.32, B + 0.16], [win.x + win.w / 2 + 0.35, win.y + win.h + 0.32, B + 0.16], 0.16));
  // ---- fireplace on the left wall, facing into the room ----
  const fp = new THREE.Group(); fp.position.set(-W / 2 + 0.28, 0, -1.55); fp.rotation.y = PI / 2; g.add(fp);
  const stone = (c) => std(c, { roughness: 0.85 });
  fp.add(at(box(1.7, 1.1, 0.34, stone('#E6D2B8'), 0.06), 0, 0.55, -0.08));
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) { const x = -0.74 + c * 0.21 + (r % 2) * 0.08, y = 0.1 + r * 0.14; if ((abs(x) < 0.46 && y < 0.76) || x > 0.8) continue; fp.add(at(box(0.19, 0.12, 0.05, stone(['#C4705C', '#B5624E', '#D08068'][(r + c) % 3]), 0.025), x, y, 0.1)); }
  fp.add(at(box(0.8, 0.66, 0.04, std('#1C0F0C'), 0.14), 0, 0.37, 0.1)); fp.add(at(box(2.0, 0.11, 0.5, stone('#FFF0DC'), 0.04), 0, 1.16, 0)); fp.add(at(box(1.9, 0.07, 0.66, stone('#8C7A6E'), 0.03), 0, 0.045, 0.14));
  for (const [x, rz] of [[-0.08, 0.35], [0.1, -0.3]]) { const log = at(cyl(0.06, 0.06, 0.5, std('#4A2C1A')), x, 0.13, 0.17); log.rotation.z = PI / 2 + rz; fp.add(log); }
  const flameTex = canvasTex('w-flame', 128, 256, (c, w, h) => { const shape = (k, colour) => { c.fillStyle = colour; c.beginPath(); c.moveTo(64, h - 6 - (h - 16) * k); c.bezierCurveTo(64 + 14 * k, h - 150 * k, 64 + 56 * k, h - 90 * k, 64 + 44 * k, h - 40 * k); c.bezierCurveTo(64 + 30 * k, h + 2, 64 - 30 * k, h + 2, 64 - 44 * k, h - 40 * k); c.bezierCurveTo(64 - 56 * k, h - 100 * k, 64 - 8 * k, h - 130 * k, 64, h - 6 - (h - 16) * k); c.fill(); }; c.filter = 'blur(6px)'; shape(1, 'rgba(255,95,20,0.85)'); c.filter = 'blur(4px)'; shape(0.72, 'rgba(255,175,40,0.95)'); shape(0.42, 'rgba(255,240,170,1)'); });
  const flames = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.8 })); s.center.set(0.5, 0.06); s.userData = { noCast: true, x: -0.22 + (i % 5) * 0.11 + 0.03 * rnd(i, 81), h: 0.2 + 0.18 * rnd(i, 82) + 0.06 }; fp.add(s); return s; });
  const fireLight = new THREE.PointLight('#FF9A45', p.fire ?? 2.4, 5.5, 1.4); fireLight.position.set(0, 0.5, 0.75); fp.add(fireLight);
  fp.add(garland([-0.95, 1.18, 0.26], [0.95, 1.18, 0.26], 0.1, 26));
  [[-0.6, '#D6293E'], [0, '#2E9E62'], [0.6, '#2F86D8']].forEach(([x, c]) => { const s = new THREE.Group(); s.position.set(x, 0.86, 0.3); s.add(box(0.15, 0.3, 0.05, velvet(c), 0.025)); s.add(at(box(0.2, 0.12, 0.055, velvet(c), 0.05), -0.05, -0.16, 0)); s.add(at(box(0.19, 0.075, 0.08, velvet('#FFF1DC'), 0.03), 0, 0.17, 0)); fp.add(noCast(s)); });
  [-0.75, -0.55, 0.7].forEach((x, i) => { const hh = 0.18 + 0.07 * (i % 2); fp.add(at(cyl(0.035, 0.035, hh, '#FFF1DC'), x, 1.22 + hh / 2, -0.02)); fp.add(at(glow('#FFD27A', 0.2, 0.95), x, 1.27 + hh, -0.02)); });
  // ---- rug, armchair, bookshelf, lamp, paper stars, fairy lights ----
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.55, 72), new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-0.1, 0.006, -1.0); rug.receiveShadow = true; g.add(rug);
  const chair = new THREE.Group(); chair.position.set(-2.55, 0, -2.4); chair.rotation.y = 0.5; g.add(chair);
  chair.add(at(box(0.9, 0.3, 0.72, velvet('#2E6FB0'), 0.13), 0, 0.3, 0)); chair.add(at(box(0.72, 0.16, 0.56, velvet('#3A82C8'), 0.08), 0, 0.49, 0.05)); chair.add(at(box(0.9, 0.78, 0.26, velvet('#2E6FB0'), 0.13), 0, 0.76, -0.28));
  for (const d of [-1, 1]) chair.add(at(box(0.2, 0.38, 0.72, velvet('#2E6FB0'), 0.1), d * 0.46, 0.52, 0)); chair.add(at(box(0.34, 0.32, 0.12, velvet('#F5B94A'), 0.06), -0.1, 0.76, -0.12));
  const shelf = new THREE.Group(); shelf.position.set(3.05, 0, -2.75); g.add(shelf);
  for (const y of [0.05, 0.5, 0.95, 1.4]) shelf.add(at(box(0.95, 0.05, 0.34, wood), 0, y, 0)); for (const d of [-1, 1]) shelf.add(at(box(0.05, 1.4, 0.34, wood), d * 0.48, 0.72, 0));
  for (let row = 0; row < 3; row++) { let x = -0.4; for (let i = 0; x < 0.38; i++) { const bw = 0.05 + 0.04 * rnd(i, row + 70), bh = 0.24 + 0.12 * rnd(i, row + 71); shelf.add(at(box(bw, bh, 0.2, std(['#D6454A', '#F5B94A', '#2A8C78', '#3A82C8', '#B86CC0'][(i + row) % 5]), 0.008), x + bw / 2, 0.08 + row * 0.45 + bh / 2, 0.02)); x += bw + 0.012; } }
  const lamp = new THREE.Group(); lamp.position.set(3.05, 1.43, -2.7); g.add(lamp); lamp.add(at(cyl(0.025, 0.07, 0.22, '#FFF1DC'), 0, 0.11, 0));
  lamp.add(at(mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.22, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#FFE3B0', emissive: '#FFC060', emissiveIntensity: 0.8, side: THREE.DoubleSide })), 0, 0.31, 0)); lamp.add(at(glow('#FFC878', 1.0, 0.4), 0, 0.3, 0.1));
  const lampLight = new THREE.PointLight('#FFC070', 1.4, 4, 1.5); lampLight.position.set(-0.25, 0.35, 0.45); lamp.add(lampLight);
  const bulbs = [];
  for (let i = 0; i < 36; i++) { const k = i / 35; const x = -3.6 + 7.2 * k, y = 2.78 - 0.2 * abs(sin(k * PI * 4)); const c = ['#FFD27A', '#FF8A7A', '#9FE0C0', '#FFE9B0'][i % 4]; g.add(noCast(at(ball(0.026, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })), x, y, B + 0.07))); const s = at(glow(c, 0.11, 0.45), x, y, B + 0.1); g.add(s); bulbs.push(s); }
  for (const [x, y, r] of [[0.55, 2.3, 0.13], [2.55, 2.2, 0.1], [-2.35, 2.15, 0.14]]) { const st = mesh(new THREE.ExtrudeGeometry(starShape(r, r * 0.46), { depth: 0.02, bevelEnabled: false }), std('#FFD257', { emissive: '#B87A10', emissiveIntensity: 0.6 })); st.position.set(x, y, B + 0.05); g.add(noCast(st)); }
  for (const [x, z, w, d] of [[-2.55, -2.4, 1.7, 1.5], [3.05, -2.7, 1.5, 0.9], [-3.3, -1.55, 1.2, 2.4]]) g.add(shadowPatch(w, d).translateX(x).translateY(-z)); // the patch lies flat: its local y runs toward −z
  noCollide(g);
  return { group: g, height: 0, pose(u) {
    flakes.pose(u);
    flames.forEach((s, i) => { const k = sin(u * (4.3 + (i % 4)) + i * 2.1), q = sin(u * (7.1 + (i % 3) * 0.7) + i); s.scale.set(0.16 * (1 - 0.08 * k), s.userData.h * (1 + 0.16 * k + 0.09 * q), 1); s.position.set(s.userData.x + 0.012 * q, 0.11, 0.16 + i * 0.008); });
    fireLight.intensity = (p.fire ?? 2.4) * (1 + 0.06 * sin(u * 2.3) + 0.04 * sin(u * 3.9 + 1));
    bulbs.forEach((s, i) => { s.material.opacity = 0.38 + 0.12 * sin(u * 0.9 + i * 1.7); });
  } };
}

const BUILD = { wgarden, wroom, wtree, gate, wribbon, wbow, robin, snow, notes };
/** Build one item from a shot's setting.equipment entry {type, pos, rot_y, scale, move, show, ...params}. */
export function buildWinter(e) {
  const f = BUILD[e.type]; if (!f) return null;
  const eq = { seats: {}, height: 0, ...f(e) }; eq.type = e.type; eq.spec = e;
  eq.group.position.set(...(e.pos || [0, 0, 0])); eq.group.rotation.y = Number(e.rot_y || 0); eq.group.scale.setScalar(Number(e.scale || 1));
  const own = eq.pose;
  eq.pose = (u, D) => {
    own(u, D);
    if (e.show) eq.group.visible = u >= e.show[0] && u < (e.show[1] ?? 1e9);
    const k = e.move; if (!k) return;
    let i = 0; while (i < k.length - 1 && u >= k[i + 1].t) i++;
    const A = k[i], B = k[i + 1] || A; const w = B === A ? 0 : ease((u - A.t) / (B.t - A.t)); const L = (x, y) => x + (y - x) * w;
    eq.group.position.set(L(A.p[0], B.p[0]), L(A.p[1], B.p[1]) + (B.arc || 0) * sin(PI * w), L(A.p[2], B.p[2]));
    eq.group.scale.setScalar(L(A.s ?? 1, B.s ?? 1) * Number(e.scale || 1)); eq.group.rotation.y = L(A.ry ?? e.rot_y ?? 0, B.ry ?? e.rot_y ?? 0);
  };
  return eq;
}
