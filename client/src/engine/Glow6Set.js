// "Little by Little, Watch It Glow!": the studio-built world (living room, pink carpet, tree, ornaments, star, cradle,
// sofa, snowy house outside). Used only by shots with setting.glow, so earlier projects render unchanged.
import * as THREE from 'three';
import { lanternGarden } from './Glow6Garden.js';
import { boughFir } from './Glow6Fir.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, min, max } = Math;
const ease = (x) => { const c = min(1, max(0, x)); return c * c * (3 - 2 * c); };
export const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const col = (c) => new THREE.Color(c);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const texCache = new Map();
function canvasTex(key, w, h, draw, rep) {
  if (!texCache.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; texCache.set(key, t); }
  if (!rep) return texCache.get(key); const t = texCache.get(key).clone(); t.needsUpdate = true; t.repeat.set(...rep); return t;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.92, sheen: 0.7, sheenRoughness: 0.55, sheenColor: col(color).lerp(col('#ffffff'), 0.35), ...o });
const gloss = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.24, metalness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.25, emissive: col(color).multiplyScalar(0.12), ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, typeof m === 'string' ? std(m) : m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.025) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 32, 22), m); o.scale.set(sx, sy, sz); return o; };
const cyl = (rt, rb, h, m, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const torus = (R, r, m, arc = PI * 2) => mesh(new THREE.TorusGeometry(R, r, 14, 48, arc), m);
const tube = (pts, r, m, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10, false), m);
const quiet = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; };
const glowTex = () => canvasTex('g-glow', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export function halo(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, toneMapped: false, fog: false }));
  s.scale.setScalar(size); return s;
}
export const shade = (w, d, o = 0.35) => { const q = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: glowTex(), color: '#000000', transparent: true, opacity: o, depthWrite: false, toneMapped: false })); q.rotation.x = -PI / 2; q.position.y = 0.016; return quiet(q); };
const starShape = (R, r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const k = i % 2 ? r : R; if (i) s.lineTo(cos(a) * k, sin(a) * k); else s.moveTo(cos(a) * k, sin(a) * k); } s.closePath(); return s; };
function starMesh(R, depth, m) { const g = new THREE.ExtrudeGeometry(starShape(R, R * 0.48), { depth, bevelEnabled: true, bevelSize: R * 0.09, bevelThickness: R * 0.09, bevelSegments: 4 }); g.translate(0, 0, -depth / 2); return mesh(g, m); }

/** A faceted five-pointed star (flat triangles like a cut gem): the points are ridges, the centre is raised. */
function facetStar(R, depth, m) { const pts = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const r = i % 2 ? R * 0.46 : R; pts.push([cos(a) * r, sin(a) * r]); }
  const v = []; const tri = (a, b, c) => v.push(...a, ...b, ...c); const top = [0, 0, depth], bot = [0, 0, -depth];
  for (let i = 0; i < 10; i++) { const a = pts[i], b = pts[(i + 1) % 10]; const A = [a[0], a[1], 0], B = [b[0], b[1], 0]; tri(top, A, B); tri(bot, B, A); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); m.flatShading = true; return mesh(g, m); }
// ---------- the tree ----------
export const TREE = { x: 1.15, z: -1.15, H: 1.72, R: 0.5, y0: 0.2 };
/** Radius of the needles at height y. */
export const treeR = (y) => { const k = max(0, min(1, (y - TREE.y0) / (TREE.H - TREE.y0))); return TREE.R * (1 - k) ** 0.92 + 0.035; };
/** A point on the tree's surface: angle a (0 = toward +z, + = toward +x), height y, a little outside the needles. */
export const treePoint = (a, y, out = 0.045) => V(TREE.x + sin(a) * (treeR(y) + out), y, TREE.z + cos(a) * (treeR(y) + out));

function needleTexture() {
  return canvasTex('g-needles', 256, 512, (c) => {
    c.lineCap = 'round';
    c.strokeStyle = '#8a6a48'; c.lineWidth = 9; c.beginPath(); c.moveTo(128, 512); c.quadraticCurveTo(122, 300, 128, 40); c.stroke();
    for (let i = 0; i < 150; i++) { const f = i / 150; const y = 492 - 452 * f; const s = i % 2 ? 1 : -1; const L = (112 - 62 * f) * (0.75 + 0.35 * rnd(i, 3)); const a = 0.55 + 0.5 * rnd(i, 5);
      const v = Math.round(150 + 105 * rnd(i, 9)); c.strokeStyle = `rgb(${v},${v},${v})`; c.lineWidth = 9 + 4 * rnd(i, 2); c.beginPath(); c.moveTo(126, y); c.quadraticCurveTo(128 + s * L * 0.5 * Math.sin(a), y - L * 0.34 * Math.cos(a), 128 + s * L * Math.sin(a), y - L * Math.cos(a) * 0.85); c.stroke(); }
    c.strokeStyle = '#ffffff'; c.lineWidth = 11; for (const dx of [-16, 0, 15]) { c.beginPath(); c.moveTo(128, 70); c.lineTo(128 + dx, 12); c.stroke(); }
  });
}
function sprigGeometry(len, width) {
  const parts = [];
  for (const [roll, lift] of [[0.1, 0.05], [1.35, -0.04], [-1.15, 0]]) { const p = new THREE.PlaneGeometry(width, len, 1, 4); p.translate(0, len / 2, 0); p.rotateX(PI / 2); const q = p.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + lift * q.getZ(i) - 0.9 * q.getZ(i) * q.getZ(i)); p.rotateZ(roll); parts.push(p); }
  const g = mergeGeometries(parts); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.86, 0.51); return g; // lit like a soft bough, from either face
}
/** A fir built branch by branch: many drooping boughs with side shoots, dense soft needles, darker inside and lighter
 *  fresh growth at the tips, a proper leader at the top, on a skirted stand. */
function christmasTree() {
  const g = new THREE.Group(); const upper = new THREE.Group(); g.add(upper);
  const greens = ['#08331F', '#0C442A', '#125834', '#1B6C3F', '#318750']; const sets = greens.map(() => []); const twigs = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), P = V(), D = V(), Z = V(0, 0, 1);
  const tiers = 0; // V5: the crown is the bough-built fir (as in Santa V3), scaled to this tree
  upper.add(boughFir({ H: TREE.H + 0.03, R: TREE.R * 1.04, y0: TREE.y0 + 0.02, tiers: 26, most: 22, least: 8, step: 0.055, leaf: 0.092, seed: 23, snow: 0 }).group);
  for (let t = 0; t < tiers; t++) {
    const k = t / (tiers - 1); const y = TREE.y0 + 0.05 + (TREE.H - TREE.y0 - 0.14) * k; const r = treeR(y) * (t % 3 === 0 ? 1.05 : t % 3 === 1 ? 0.95 : 0.88); const n = Math.round(14 - 8 * k);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + t * 2.39996 + rnd(i, t) * 0.35; const len = r * (0.76 + 0.24 * rnd(i, t + 3)); const droop = 0.075 * (1 - k) + 0.008;
      const y1 = y + (rnd(i, t + 11) - 0.5) * 0.045;
      const base = V(sin(a) * 0.025, y1 + 0.075, cos(a) * 0.025), tip = V(sin(a) * len, y1 - droop + 0.055 * rnd(i, t + 9), cos(a) * len);
      const mid = base.clone().lerp(tip, 0.55); mid.y -= droop * 0.75;
      const curve = new THREE.QuadraticBezierCurve3(base, mid, tip); const steps = Math.max(2, Math.round(len / 0.045));
      twigs.push(new THREE.TubeGeometry(curve, 6, 0.006 * (1 - 0.6 * k), 5, false));
      for (let q = 0; q <= steps; q++) {
        const f = 0.1 + 0.9 * (q / steps); curve.getPoint(f, P); curve.getTangent(f, D);
        for (const side of [-1, 0, 1]) {
          if (side === 0 && q !== steps && q % 2) continue;
          const d = D.clone().applyAxisAngle(V(0, 1, 0), side * (0.65 + 0.45 * rnd(q, i))); d.y += (rnd(q, i + t) - 0.42) * 0.45; d.normalize();
          Q.setFromUnitVectors(Z, d); const sc = (0.78 + 0.45 * rnd(q + side, t * i + 3)) * (1 - 0.3 * k); S.setScalar(sc);
          M.compose(P, Q, S); const shade_ = q >= steps - 1 ? 4 : f > 0.7 ? 3 : f > 0.45 ? 2 : (i + q) % 2; sets[shade_].push(M.clone());
        }
      }
    }
    upper.add(at(mesh(new THREE.ConeGeometry(treeR(y) * 0.4, 0.15, 16), '#0B3320'), 0, y + 0.04, 0));
  }
  // the leader: a short upright shoot with its own needles
  for (let q = 0; q < 26; q++) { const a = q * 2.39996, h = TREE.H - 0.17 + 0.19 * (q / 26); P.set(0, h, 0); D.set(sin(a) * 0.7, 0.55, cos(a) * 0.7).normalize(); Q.setFromUnitVectors(Z, D); S.setScalar(0.62 * (1 - 0.6 * q / 26) + 0.15); M.compose(P, Q, S); sets[3 + (q % 2)].push(M.clone()); }
  const geo = sprigGeometry(0.105, 0.078); const leaf = needleTexture(); const mats = [];
  sets.forEach((list, i) => { const m = new THREE.MeshStandardMaterial({ color: greens[i], map: leaf, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.3, emissive: col(greens[i]), emissiveMap: leaf, emissiveIntensity: 0.05 });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }; // both faces light alike
    mats.push(m); const x = new THREE.InstancedMesh(geo, m, list.length); list.forEach((q, j) => x.setMatrixAt(j, q)); x.receiveShadow = false; x.castShadow = i === 1; upper.add(x); });
  g.userData.glow = (on) => mats.forEach((m, i) => { m.emissiveIntensity = 0.05 + on * (0.045 + 0.018 * i); });
  if (twigs.length) upper.add(mesh(mergeGeometries(twigs), std('#5A3A22')));
  // trunk and a sturdy stand: a red tub with a gold band on four feet, under a soft cream tree skirt
  g.add(at(cyl(0.05, 0.065, 0.34, '#74482A'), 0, 0.17, 0));
  g.add(at(cyl(0.17, 0.135, 0.16, std('#8C5A33', { roughness: 0.7 })), 0, 0.1, 0));
  for (const [y, r] of [[0.165, 0.168], [0.045, 0.142]]) { const band = at(torus(r, 0.01, std('#3B3B40', { metalness: 0.8, roughness: 0.4 })), 0, y, 0); band.rotation.x = PI / 2; g.add(band); }
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) * (PI / 2); const f = at(box(0.2, 0.032, 0.06, '#6E4124'), cos(a) * 0.19, 0.017, sin(a) * 0.19); f.rotation.y = -a; g.add(f); }
  const skirt = new THREE.CircleGeometry(0.34, 64); const p = skirt.attributes.position; for (let i = 1; i < p.count; i++) p.setZ(i, 0.012 * sin(i * 1.7)); skirt.computeVertexNormals(); const sk = mesh(skirt, velvet('#E4D2B0')); sk.rotation.x = -PI / 2; sk.position.y = 0.03; g.add(sk);
  g.userData.upper = upper; return g;
}

// ---------- ornaments: each is built around its GRIP point (0,0,0) = the hanging loop, hanging downward ----------
const loop = () => at(torus(0.018, 0.0035, gloss('#E8C15A', { metalness: 0.8 })), 0, -0.012, 0);
const bell = (c) => () => { const g = new THREE.Group(); const silver = c === '#D9E4EE'; const m = new THREE.MeshPhysicalMaterial({ color: c, metalness: silver ? 0.55 : 0.9, roughness: silver ? 0.24 : 0.18, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 1.9, emissive: col(c).multiplyScalar(silver ? 0.34 : 0.14) });
  const prof = [[0.001, 0], [0.026, -0.005], [0.038, -0.03], [0.044, -0.062], [0.06, -0.09], [0.072, -0.1], [0.064, -0.106], [0.001, -0.098]].map(([x, y]) => new THREE.Vector2(x, y));
  const b = mesh(new THREE.LatheGeometry(prof, 40), m); b.position.y = -0.022; g.add(b, loop());
  g.add(at(ball(0.019, m), 0, -0.135, 0)); const rim = at(torus(0.065, 0.006, m), 0, -0.122, 0); rim.rotation.x = PI / 2; g.add(rim);
  for (const s of [-1, 1]) { const w = at(torus(0.02, 0.0065, velvet('#C4223A')), s * 0.022, -0.024, 0.026); w.scale.set(1, 0.62, 1); w.rotation.z = s * 0.4; g.add(w); } return g; };
const ribbon = (pts, w, m) => { const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); const n = 28; const pos = []; const idx = [];
  for (let i = 0; i <= n; i++) { const c = curve.getPoint(i / n), t = curve.getTangent(i / n); const side = t.clone().cross(V(0, 0, 1)).normalize().multiplyScalar(w * (0.75 + 0.25 * sin((i / n) * PI))); for (const k of [-1, 1]) pos.push(c.x + side.x * k, c.y + side.y * k, c.z + side.z * k + 0.003 * sin(i * 0.9)); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, m); };
const bow = (c) => () => { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.48, sheen: 0.8, sheenColor: col(c).lerp(col('#ffffff'), 0.35), sheenRoughness: 0.35, side: THREE.DoubleSide, emissive: col(c).multiplyScalar(0.14) });
  for (const s of [-1, 1]) { g.add(ribbon([[0, -0.045, 0.01], [s * 0.05, -0.005, 0.028], [s * 0.108, -0.03, 0.006], [s * 0.095, -0.075, 0.02], [s * 0.04, -0.07, 0.024], [0, -0.052, 0.012]], 0.022, m));
    g.add(ribbon([[0, -0.052, 0.008], [s * 0.028, -0.095, 0.024], [s * 0.04, -0.135, 0.008], [s * 0.07, -0.175, 0.014]], 0.019, m)); }
  g.add(at(box(0.042, 0.04, 0.032, m, 0.014), 0, -0.05, 0.014), loop()); return g; };
const redBall = () => { const g = new THREE.Group(); g.add(at(ball(0.072, gloss('#E1162C', { roughness: 0.16 })), 0, -0.1, 0)); g.add(at(cyl(0.024, 0.026, 0.03, gloss('#E8C15A', { metalness: 0.85 }), 20), 0, -0.028, 0), loop()); g.add(at(halo('#FFFFFF', 0.045, 0.9), -0.025, -0.078, 0.068)); return g; };
const candyCane = () => { const g = new THREE.Group(); const tex = canvasTex('g-candy', 64, 256, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#E0162E'; for (let y = -64; y < 320; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 34); c.lineTo(64, y + 52); c.lineTo(0, y + 18); c.fill(); } });
  const pts = [[0.055, -0.07, 0], [0.056, -0.035, 0], [0.03, -0.004, 0], [-0.004, -0.012, 0], [-0.016, -0.05, 0], [-0.016, -0.14, 0], [-0.016, -0.24, 0]];
  const t = tube(pts, 0.019, gloss('#ffffff', { map: tex, metalness: 0.05, emissive: col('#222222') }), 64); g.add(t); g.add(at(ball(0.019, '#E0162E'), -0.016, -0.24, 0), at(ball(0.019, '#ffffff'), 0.055, -0.07, 0)); g.position.set(0, 0, 0); return g; };
const snowflake = () => { const g = new THREE.Group(); const m = std('#F4FBFF', { roughness: 0.25, emissive: col('#9CD4FF'), emissiveIntensity: 0.55 }); const f = new THREE.Group(); f.position.y = -0.125;
  for (let i = 0; i < 6; i++) { const arm = new THREE.Group(); arm.rotation.z = (i * PI) / 3; arm.add(at(box(0.015, 0.105, 0.012, m, 0.006), 0, 0.052, 0));
    for (const s of [-1, 1]) for (const [y, l] of [[0.05, 0.042], [0.078, 0.028]]) { const b = at(box(0.011, l, 0.01, m, 0.005), s * l * 0.33, y + l * 0.33, 0); b.rotation.z = -s * 0.8; arm.add(b); } f.add(arm); }
  for (let i = 0; i < 6; i++) { const b = at(ball(0.0085, m), cos((i * PI) / 3 + PI / 2) * 0.108, sin((i * PI) / 3 + PI / 2) * 0.108, 0); f.add(b); const h2 = torus(0.032, 0.0035, m); h2.rotation.z = 0; if (i === 0) f.add(h2); }
  f.add(ball(0.019, m)); g.add(f, loop(), at(halo('#BFE6FF', 0.3, 0.35), 0, -0.125, -0.02)); return g; };
export const ORNAMENT = { goldBell: bell('#F5B514'), silverBell: bell('#D9E4EE'), redBow: bow('#D61F38'), blueBow: bow('#1670E0'), redBall, candyCane, snowflake };

/** The golden star topper, built around its centre; a short gold spiral under it sits over the top of the tree. */
export function starTopper() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#FFC928', metalness: 0.55, roughness: 0.24, emissive: '#FF9F0A', emissiveIntensity: 0.5 });
  g.add(facetStar(0.14, 0.06, m)); g.add(at(starMesh(0.06, 0.05, std('#FFF2A8', { emissive: col('#FFD24A'), emissiveIntensity: 0.8 })), 0, 0, 0));
  g.add(tube([[0, -0.09, 0], [0.025, -0.115, 0], [0, -0.13, 0.025], [-0.025, -0.15, 0], [0, -0.17, -0.02], [0.012, -0.185, 0]], 0.007, m));
  const h = halo('#FFE49A', 0.6, 0.35); h.position.z = -0.05; g.add(h); g.userData.halo = h; return g;
}

// ---------- furniture ----------
export const CRADLE = { x: -1.75, z: -0.05, ry: 0.95, seat: 0.335 };
function cradle() {
  const g = new THREE.Group(); const wood = std('#D9A066', { roughness: 0.55 }); const white = velvet('#FFF6EA'); const pink = velvet('#F7A8C0');
  for (const z of [-0.27, 0.27]) { const rocker = at(torus(0.62, 0.028, wood, 1.1), 0, 0.645, z); rocker.rotation.z = -PI / 2 - 0.55; g.add(rocker); for (const x of [-0.28, 0.28]) g.add(at(cyl(0.022, 0.022, 0.26, wood, 12), x, 0.17, z)); }
  g.add(at(box(0.7, 0.06, 0.6, wood, 0.02), 0, 0.26, 0)); g.add(at(box(0.64, 0.08, 0.54, white, 0.035), 0, 0.31, 0));
  // low front, higher back and sides, so the baby is clearly seen
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) g.add(at(cyl(0.016, 0.016, 0.22, wood, 10), s * 0.35, 0.39, -0.24 + i * 0.096)); g.add(at(box(0.05, 0.045, 0.62, wood, 0.02), s * 0.35, 0.51, 0)); }
  for (let i = 0; i < 7; i++) g.add(at(cyl(0.016, 0.016, 0.34, wood, 10), -0.3 + i * 0.1, 0.45, -0.29));
  g.add(at(box(0.76, 0.06, 0.05, wood, 0.025), 0, 0.64, -0.29));
  g.add(at(box(0.68, 0.075, 0.04, wood, 0.018), 0, 0.325, 0.29));
  const pillow = at(box(0.42, 0.2, 0.09, pink, 0.045), 0, 0.46, -0.22); pillow.rotation.x = -0.18; g.add(pillow);
  g.add(at(starMesh(0.045, 0.012, gloss('#F5C542', { metalness: 0.6 })), 0, 0.64, -0.255), shade(1.0, 0.85));
  for (const x of [-0.35, 0.35]) for (const z of [-0.3, 0.3]) g.add(at(ball(0.034, wood), x, 0.545, z));
  // a quilted blanket folded over the foot of the mattress and soft bumpers
  for (let i = 0; i < 6; i++) g.add(at(box(0.095, 0.022, 0.14, velvet(['#F7A8C0', '#FFE3A0', '#BFE3F0'][i % 3]), 0.01), -0.24 + i * 0.096, 0.36, 0.2));
  for (const s2 of [-1, 1]) { const b = at(cyl(0.032, 0.032, 0.46, velvet('#FFF6EA'), 16), s2 * 0.31, 0.375, -0.02); b.rotation.x = PI / 2; g.add(b); }
  g.position.set(CRADLE.x, 0, CRADLE.z); g.rotation.y = CRADLE.ry; return g;
}
export const SOFA = { x: 0.55, z: 1.5, ry: PI, seat: 0.4, w: 2.6 }; // the wicker settee faces the tree (north)
/** Point on the sofa: along = metres left (−) / right (+) of its middle, fwd = metres in front of the back cushion. */
export const sofaPoint = (along, fwd = 0.36, y = SOFA.seat) => V(SOFA.x + cos(SOFA.ry) * along + sin(SOFA.ry) * fwd, y, SOFA.z - sin(SOFA.ry) * along + cos(SOFA.ry) * fwd);
function sofa() {
  const g = new THREE.Group(); const a = velvet('#3E7FC4'), b = velvet('#5A97D6'); const W = SOFA.w;
  g.add(at(box(W, 0.2, 0.72, a, 0.07), 0, 0.15, 0.2));
  for (let i = 0; i < 3; i++) g.add(at(box(W / 3 - 0.015, 0.14, 0.62, b, 0.062), -W / 3 + i * (W / 3), SOFA.seat - 0.07, 0.25));
  for (let i = 0; i < 3; i++) { const c = at(box(W / 3 - 0.02, 0.52, 0.2, b, 0.09), -W / 3 + i * (W / 3), 0.64, -0.14); c.rotation.x = -0.1; g.add(c); }
  g.add(at(box(W + 0.1, 0.7, 0.16, a, 0.07), 0, 0.45, -0.28));
  for (const s of [-1, 1]) { g.add(at(box(0.24, 0.36, 0.78, a, 0.11), s * (W / 2 + 0.1), 0.33, 0.18)); g.add(at(cyl(0.13, 0.13, 0.78, a, 24), s * (W / 2 + 0.1), 0.5, 0.18)).children.at(-1).rotation.x = PI / 2; }
  for (const [x, c, r] of [[-1.28, '#F5C542', 0.3], [1.3, '#E9546B', -0.28]]) { const p = at(box(0.36, 0.34, 0.14, velvet(c), 0.065), x, 0.55, 0.03); p.rotation.set(-0.2, r, r * 0.4); g.add(p); }
  for (const x of [-W / 2, W / 2]) for (const z of [-0.2, 0.5]) g.add(at(cyl(0.035, 0.025, 0.06, '#7A4B2C', 12), x, 0.03, z));
  // V5: piping along the seat cushions and tufted buttons on the back cushions
  const pipe = velvet('#F3E3C3', { sheen: 0.1 }); const dark = velvet('#2A5E9A');
  for (let i = 0; i < 3; i++) { const x = -W / 3 + i * (W / 3); const p = at(cyl(0.011, 0.011, W / 3 - 0.06, pipe, 10), x, SOFA.seat - 0.005, 0.56); p.rotation.z = PI / 2; g.add(quiet(p)); for (const y of [0.52, 0.76]) g.add(quiet(at(ball(0.02, dark), x, y, -0.03))); }
  g.add(shade(W + 0.9, 1.5)); g.position.set(SOFA.x, 0, SOFA.z); g.rotation.y = SOFA.ry; return g;
}
export const TABLE = { x: 0.3, z: -0.28, top: 0.3 };
function decorationTable() {
  const g = new THREE.Group(); const wood = std('#C98B57', { roughness: 0.5 });
  g.add(at(cyl(0.25, 0.25, 0.04, wood, 40), 0, TABLE.top - 0.02, 0)); for (let i = 0; i < 3; i++) { const a = i * 2.1; g.add(at(cyl(0.025, 0.018, TABLE.top - 0.04, wood, 12), cos(a) * 0.16, (TABLE.top - 0.04) / 2, sin(a) * 0.16)); }
  const basket = velvet('#2E8F8A'); g.add(at(cyl(0.23, 0.19, 0.075, basket, 40), 0, TABLE.top + 0.037, 0)); const rim = at(torus(0.23, 0.014, velvet('#FFF1DC')), 0, TABLE.top + 0.075, 0);
  for (let i = 0; i < 11; i++) { const a = i * 2.39996, r = 0.03 + 0.15 * ((i * 5) % 11) / 11; g.add(at(ball(0.033 + 0.006 * rnd(i, 31), gloss(['#C8142F', '#E4B23C', '#1670E0', '#FFF1DE', '#2FA566'][i % 5], { roughness: 0.2 })), cos(a) * r, TABLE.top + 0.092 + 0.008 * rnd(i, 32), sin(a) * r)); } rim.rotation.x = PI / 2; g.add(rim, shade(0.8, 0.8));
  g.position.set(TABLE.x, 0, TABLE.z); return g;
}
/** A small remote for the tree lights, held in the hand: cream body, one red button. Origin at its middle. */
export function remoteControl() {
  const g = new THREE.Group(); g.add(box(0.05, 0.018, 0.12, std('#F4EFE6', { roughness: 0.45 }), 0.008));
  const b = at(ball(0.015, gloss('#E1162C'), 1, 0.6, 1), 0, 0.012, 0.016); g.add(b, at(ball(0.0055, std('#2F9F72')), 0, 0.011, -0.026)); g.userData.button = b; g.visible = false; return g;
}
/** A warm room to reflect: soft sky window, lamps and floor, prefiltered once. */
export function environmentFor(pmrem) {
  const s = new THREE.Scene(); const dome = new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex('g-env', 256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fff2dc'); gr.addColorStop(0.45, '#c98f6c'); gr.addColorStop(0.75, '#7a4a38'); gr.addColorStop(1, '#4a2c22'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); }) })); s.add(dome);
  for (const [x, y, z, c, w, h, k] of [[-4, 2.4, 3, '#fff6e6', 2.6, 1.8, 2.4], [4.5, 1.6, -1, '#ffb066', 1.4, 1.4, 2], [-2, 2.2, -5, '#8fb4ff', 2, 1.4, 1.3], [1, 5, 1, '#fff0d6', 3, 3, 1.4]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false })); q.position.set(x, y, z); q.lookAt(0, 1, 0); s.add(q); }
  return pmrem.fromScene(s, 0.03).texture;
}

function carpet() {
  const tex = canvasTex('g-carpet', 1024, 1024, (c, w) => {
    const ring = (r, colour) => { c.fillStyle = colour; c.beginPath(); c.arc(w / 2, w / 2, r * w / 2, 0, 7); c.fill(); };
    ring(1, '#E8689A'); ring(0.93, '#FFE3EE'); ring(0.88, '#F490B6'); ring(0.62, '#FFD3E3'); ring(0.57, '#F7A3C2'); ring(0.22, '#FFE3EE'); ring(0.18, '#F28BB2');
    c.fillStyle = '#FFF3F8'; for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; const x = w / 2 + cos(a) * w * 0.375, y = w / 2 + sin(a) * w * 0.375; for (let p = 0; p < 5; p++) { const b = (p / 5) * PI * 2; c.beginPath(); c.arc(x + cos(b) * 15, y + sin(b) * 15, 11, 0, 7); c.fill(); } }
    for (let i = 0; i < 52000; i++) { c.strokeStyle = `rgba(${rnd(i, 3) > 0.5 ? '255,235,245' : '150,30,80'},0.16)`; c.lineWidth = 2; const x = rnd(i, 1) * w, y = rnd(i, 2) * w, a = Math.atan2(y - w / 2, x - w / 2) + 1.57; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * 7, y + sin(a) * 7); c.stroke(); }
  });
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: tex, bumpMap: tex, bumpScale: 2.2, roughness: 1, sheen: 0.6, sheenColor: col('#ffd6e6'), sheenRoughness: 0.9 }); const R = 1.38; const top = mesh(new THREE.CircleGeometry(R, 96), m); top.rotation.x = -PI / 2; top.position.y = 0.011; top.castShadow = false;
  const g = new THREE.Group(); g.add(top); const edge = at(torus(R, 0.014, velvet('#D9588C')), 0, 0.006, 0); edge.rotation.x = PI / 2; g.add(quiet(edge));
  const fringe = []; for (let i = 0; i < 220; i++) { const a = (i / 220) * PI * 2; const c = new THREE.CylinderGeometry(0.0045, 0.0025, 0.075, 5); c.rotateZ(PI / 2); c.rotateY(-a + (rnd(i, 2) - 0.5) * 0.5); c.translate(cos(a) * (R + 0.045), 0.007, sin(a) * (R + 0.045)); fringe.push(c); } g.add(quiet(mesh(mergeGeometries(fringe), std('#F7B7D0', { roughness: 1 }))));
  g.position.set(0.12, 0, 0.05); g.scale.set(1.18, 1, 0.82); return g;
}

/** Window with a snowy evening outside (flakes drift in update). */
function garland(pts, flick) { const g = garlandBase(pts, flick); const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); const sp = new THREE.MeshStandardMaterial({ color: '#2E8A58', roughness: 0.8 }); for (let i = 0; i < 150; i++) { const p = curve.getPoint(i / 149); const c = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.09, 5), sp); c.position.set(p.x + (rnd(i, 7) - 0.5) * 0.07, p.y + (rnd(i, 8) - 0.5) * 0.07, p.z + (rnd(i, 9) - 0.2) * 0.05); c.rotation.set((rnd(i, 1) - 0.5) * 3, rnd(i, 2) * 6, (rnd(i, 3) - 0.5) * 3); g.add(c); } return g; }
function garlandBase(pts, flick) { const g = new THREE.Group(); const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); const green = std('#1F6E43'); for (let i = 0; i <= 90; i++) { const p = curve.getPoint(i / 90); for (let k = 0; k < 3; k++) g.add(at(ball(0.036, green, 1, 0.75, 0.8), p.x + (rnd(i, k) - 0.5) * 0.07, p.y + (rnd(i, k + 3) - 0.5) * 0.07, p.z + (rnd(i, k + 5) - 0.5) * 0.04));
  if (i % 9 === 4) g.add(at(ball(0.028, gloss(['#E1162C', '#F5C542', '#FFFFFF'][(i / 9 | 0) % 3])), p.x, p.y - 0.03, p.z + 0.055));
  if (flick && i % 6 === 1) { const h = at(halo('#FFD98A', 0.11, 0.75), p.x, p.y + 0.01, p.z + 0.075); g.add(h, at(mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFE9B0', toneMapped: false })), p.x, p.y + 0.01, p.z + 0.07)); } } return quiet(g); }
function gift(s, c, r) { const g = new THREE.Group(); g.add(at(box(s, s * 0.76, s, velvet(c), 0.025), 0, s * 0.38, 0), at(box(s * 1.025, s * 0.79, s * 0.15, gloss(r), 0.008), 0, s * 0.39, 0), at(box(s * 0.15, s * 0.79, s * 1.025, gloss(r), 0.008), 0, s * 0.39, 0));
  for (const k of [-1, 1]) { const l = at(torus(s * 0.13, s * 0.04, gloss(r)), k * s * 0.12, s * 0.83, 0); l.rotation.z = k * 0.6; g.add(l); } g.add(shade(s * 2.1, s * 2.1)); return g; }
function lamp() { const g = new THREE.Group(); const brass = gloss('#C9963C', { metalness: 0.8 }); g.add(at(cyl(0.17, 0.19, 0.04, brass), 0, 0.02, 0), at(cyl(0.017, 0.017, 1.3, brass, 12), 0, 0.68, 0));
  g.add(at(mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.3, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#FFE3B0', emissive: '#FFB85C', emissiveIntensity: 0.85, side: THREE.DoubleSide })), 0, 1.42, 0), at(halo('#FFC978', 1.1, 0.22), 0, 1.36, 0.1)); return g; }
function fireplace(update) {
  const g = new THREE.Group(); const brick = canvasTex('g-brick', 512, 512, (c) => { c.fillStyle = '#E9D3BE'; c.fillRect(0, 0, 512, 512); for (let r = 0; r < 12; r++) for (let i = -1; i < 6; i++) { const x = i * 100 + (r % 2) * 50, y = r * 44; c.fillStyle = ['#C25A42', '#B24E3A', '#CF6B4E', '#BC5640'][(r * 3 + i + 8) % 4]; c.beginPath(); c.roundRect(x + 4, y + 4, 92, 36, 7); c.fill(); } });
  const bm = std('#ffffff', { map: brick }); const stone = std('#F6EBDD', { roughness: 0.6 });
  for (const s of [-1, 1]) g.add(at(box(0.36, 1.05, 0.34, bm), s * 0.56, 0.52, 0));
  g.add(at(box(1.48, 0.36, 0.34, bm), 0, 1.22, 0), at(box(0.84, 0.95, 0.08, '#2A1712'), 0, 0.5, -0.12), at(box(1.72, 0.1, 0.5, stone, 0.04), 0, 1.45, 0.02), at(box(1.7, 0.07, 0.6, stone, 0.03), 0, 0.035, 0.1));
  const arch = at(torus(0.42, 0.06, stone, PI), 0, 0.64, 0.17); g.add(arch);
  for (const [x, r] of [[-0.14, 0.35], [0.14, -0.35], [0, 0.05]]) { const log = at(cyl(0.055, 0.06, 0.52, '#6A3E22', 14), x, 0.13, 0.02); log.rotation.set(0, r, PI / 2); g.add(log); }
  const flames = []; for (let i = 0; i < 9; i++) { const f = halo(['#FF7A1E', '#FFB21E', '#FFE27A'][i % 3], 0.3, 0.8); f.position.set(-0.2 + 0.05 * i, 0.27, 0.05); g.add(f); flames.push(f); }
  const light = new THREE.PointLight('#FF9A45', 1.6, 4.5, 1.6); light.position.set(0, 0.45, 0.5); g.add(light);
  g.add(garland([[-0.82, 1.43, 0.26], [-0.4, 1.3, 0.3], [0, 1.42, 0.29], [0.4, 1.3, 0.3], [0.82, 1.43, 0.26]], true));
  for (const [x, c] of [[-0.55, '#D6293E'], [0.55, '#2E9E62']]) { const s = new THREE.Group(); s.position.set(x, 1.14, 0.24); s.add(at(box(0.13, 0.27, 0.05, velvet(c), 0.025), 0, -0.06, 0), at(box(0.2, 0.11, 0.055, velvet(c), 0.045), 0.05, -0.22, 0), at(box(0.16, 0.07, 0.07, velvet('#FFF6EA'), 0.03), 0, 0.09, 0)); g.add(s); }
  for (const x of [-0.62, 0.62]) { g.add(at(cyl(0.035, 0.035, 0.22, '#FFF6EA', 16), x, 1.61, 0)); const h = at(halo('#FFC968', 0.2, 0.9), x, 1.76, 0.02); g.add(h); flames.push(h); }
  const tongues = []; for (let i = 0; i < 11; i++) { const geo = new THREE.SphereGeometry(0.06, 16, 16); const p = geo.attributes.position; for (let q = 0; q < p.count; q++) { const y = p.getY(q) / 0.06; if (y > 0) { const k = 1 - 0.85 * y * y; p.setXYZ(q, p.getX(q) * k, p.getY(q) * (1 + 1.8 * y), p.getZ(q) * k); } } const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ['#FF5A14', '#FF8A18', '#FFC22E'][i % 3], transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.set(-0.22 + 0.044 * i, 0.2, 0.06 + 0.02 * (i % 2)); g.add(m); tongues.push(m); }
  update.push((t) => tongues.forEach((m, i) => { const k = 0.5 + 0.28 * sin(t * (3.1 + (i % 4) * 0.6) + i * 2.2) + 0.22 * sin(t * 6.3 + i); m.scale.set(0.8 + 0.25 * k, 0.65 + 1.2 * k * (1 - Math.abs(i - 5) / 9), 0.8); m.position.y = 0.19 + 0.03 * k; m.rotation.z = 0.18 * sin(t * 2.4 + i); }));
  update.push((t) => { flames.forEach((f, i) => { const k = 0.82 + 0.1 * sin(t * 5.1 + i * 1.7) + 0.08 * sin(t * 8.3 + i * 3.1); if (i < 9) { f.scale.set(0.2 * k, 0.34 * k, 1); f.position.y = 0.24 + 0.04 * k; } else f.scale.setScalar(0.19 * k + 0.02); }); light.intensity = 1.5 + 0.22 * sin(t * 6.1) + 0.12 * sin(t * 9.7); });
  return g;
}

/** The living room. Returns {group, update(t), parts}. */
// ---------- Version 6, "The Lantern House": a glass winter garden-house at blue hour ----------
export const HOUSE = { x0: -2.9, x1: 3.7, z0: -2.3, z1: 2.5, eaves: 2.3, ridge: 3.2, zr: 0.1 };
export const CORD = { x: 1.78, z: -0.3, y: 0.78, top: 2.3 }; // pull cord: bead height at rest
const sage = () => std('#9DB8A6', { roughness: 0.5, metalness: 0.35 }); const sageDark = () => std('#6F8C7B', { roughness: 0.55, metalness: 0.35 });
const glassM = () => new THREE.MeshPhysicalMaterial({ color: '#CFE6F2', transparent: true, opacity: 0.07, roughness: 0.04, metalness: 0, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
function tiles() {
  const tex = canvasTex('g-hex', 1024, 1024, (c, w) => { c.fillStyle = '#E6D3BD'; c.fillRect(0, 0, w, w); const cols = ['#C46A45', '#B65D3B', '#D07A52']; const R = 56; let n = 0;
    for (let row = -1; row < 14; row++) for (let k = -1; k < 12; k++) { const x = k * R * 1.732 + (row % 2 ? R * 0.866 : 0), y = row * R * 1.5; c.fillStyle = cols[(n++ * 7 + row) % 3]; c.beginPath(); for (let i = 0; i < 6; i++) { const a = PI / 6 + i * PI / 3; c.lineTo(x + cos(a) * (R - 3), y + sin(a) * (R - 3)); } c.closePath(); c.fill(); }
    for (let i = 0; i < 4000; i++) { c.fillStyle = 'rgba(80,30,10,0.05)'; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * w, 3, 3); } });
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set(3, 3); const f = mesh(new THREE.PlaneGeometry(HOUSE.x1 - HOUSE.x0, HOUSE.z1 - HOUSE.z0), std('#ffffff', { map: t, roughness: 0.5 })); f.rotation.x = -PI / 2; f.position.set((HOUSE.x0 + HOUSE.x1) / 2, 0, (HOUSE.z0 + HOUSE.z1) / 2); return quiet(f);
}
function glassHouse(update, parts) {
  const g = new THREE.Group(); const { x0, x1, z0, z1, eaves, ridge, zr } = HOUSE; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const iron = sage(), dark = sageDark(), gl = glassM();
  const bar = (w, h, d, x, y, z, m = iron) => { const o = at(box(w, h, d, m, 0.004), x, y, z); quiet(o); g.add(o); return o; };
  const pane = (w, h, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), gl); o.position.set(x, y, z); o.rotation.y = ry; o.renderOrder = 5; g.add(o); return o; };
  const plinth = std('#E8DCC4', { roughness: 0.85 });
  // brick plinth 0.40 m with coping, all round
  for (const [w, d, x, z] of [[x1 - x0 + 0.2, 0.16, cx, z0], [x1 - x0 + 0.2, 0.16, cx, z1], [0.16, z1 - z0, x0, cz], [0.16, z1 - z0, x1, cz]]) { g.add(quiet(at(box(w, 0.4, d, plinth, 0.01), x, 0.2, z))); g.add(quiet(at(box(w + 0.04, 0.04, d + 0.05, std('#F4EBD8'), 0.01), x, 0.42, z))); }
  // walls: glass from the coping to the eaves; mullions only on the short east and west walls
  const wh = eaves - 0.44, wy = 0.44 + wh / 2;
  pane(x1 - x0, wh, cx, wy, z0 + 0.02); pane(x1 - x0, wh, cx, wy, z1 - 0.02);
  pane(z1 - z0, wh, x0 + 0.02, wy, cz, PI / 2); pane(z1 - z0, wh, x1 - 0.02, wy, cz, PI / 2);
  for (const x of [x0, x1]) for (const z of [z0, z1]) bar(0.07, eaves - 0.4, 0.07, x, 0.44 + (eaves - 0.4) / 2, z); // corner posts
  for (const z of [z0 + 1.2, z0 + 2.4, z0 + 3.6]) for (const x of [x0, x1]) bar(0.04, wh, 0.04, x, wy, z); // side mullions
  for (const x of [x0, x1]) { bar(0.05, 0.05, z1 - z0, x, eaves, cz); bar(0.04, 0.04, z1 - z0, x, 1.35, cz, dark); }
  for (const z of [z0, z1]) bar(x1 - x0, 0.06, 0.06, cx, eaves, z); // eaves beams
  // roof: two glass slopes with rafters, a ridge beam with cresting
  const half = zr - z0; const half2 = z1 - zr;
  for (const [zA, zB] of [[z0, zr], [zr, z1]]) {
    const len = Math.hypot(zB - zA, ridge - eaves) ; const a = Math.atan2(ridge - eaves, zB - zA); const north = zA === z0;
    const slopeAng = north ? Math.atan2(ridge - eaves, zr - z0) : -Math.atan2(ridge - eaves, z1 - zr);
    const m = new THREE.Group(); m.position.set(cx, (eaves + ridge) / 2, (zA + zB) / 2); g.add(m);
    const L = Math.hypot(zB - zA, ridge - eaves);
    m.rotation.x = north ? -Math.atan2(ridge - eaves, zB - zA) : Math.atan2(ridge - eaves, zB - zA);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, L), gl); p.rotation.x = -PI / 2; p.renderOrder = 5; m.add(p);
    for (let x = x0; x <= x1 + 0.01; x += 0.82) { const r = at(box(0.04, 0.04, L, iron, 0.004), x - cx, 0.02, 0); quiet(r); m.add(r); }
    for (let k = 1; k < 4; k++) { const r = at(box(x1 - x0, 0.03, 0.03, dark, 0.004), 0, 0.03, -L / 2 + k * L / 4); quiet(r); m.add(r); }
  }
  bar(x1 - x0, 0.09, 0.09, cx, ridge, zr); for (let x = x0 + 0.2; x < x1; x += 0.4) { g.add(quiet(at(ball(0.03, dark), x, ridge + 0.07, zr))); g.add(quiet(at(box(0.012, 0.1, 0.012, dark, 0.002), x, ridge + 0.1, zr))); }
  // gable ends (glass triangles with a centre post)
  for (const x of [x0, x1]) { const sh = new THREE.Shape(); sh.moveTo(z0, eaves); sh.lineTo(zr, ridge); sh.lineTo(z1, eaves); sh.closePath(); const t = new THREE.Mesh(new THREE.ShapeGeometry(sh), gl); t.rotation.y = -PI / 2; t.position.x = x + (x < 0 ? 0.02 : -0.02); t.renderOrder = 5; g.add(t); bar(0.04, ridge - eaves, 0.04, x, (eaves + ridge) / 2, zr); }
  // door in the east wall (z 0 .. 0.9), on a hinge at its south edge
  const door = new THREE.Group(); door.position.set(x1 - 0.03, 0.44, 0.9); g.add(door); parts.door = door;
  door.add(at(box(0.05, 1.7, 0.05, iron), 0, 0.85, 0), at(box(0.05, 1.7, 0.05, iron), 0, 0.85, -0.9), at(box(0.05, 0.05, 0.9, iron), 0, 1.7, -0.45), at(box(0.05, 0.05, 0.9, iron), 0, 0.03, -0.45)); const dp = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.66), gl); dp.rotation.y = PI / 2; dp.position.set(0, 0.85, -0.45); dp.renderOrder = 5; door.add(dp); door.add(at(ball(0.035, std('#C9963C', { metalness: 0.8, roughness: 0.3 })), 0.04, 0.85, -0.82));
  return g;
}
function ridgeBulbs(parts) {
  const g = new THREE.Group(); const { x0, x1, ridge, zr } = HOUSE; const globes = []; const pts = [];
  for (let i = 0; i <= 22; i++) { const x = x0 + 0.15 + (x1 - x0 - 0.3) * i / 22; pts.push([x, ridge - 0.3 - 0.07 * (i % 2), zr]); }
  for (const [x, y, z] of pts) { const b = at(ball(0.052, new THREE.MeshBasicMaterial({ color: '#FFE2A8', toneMapped: false })), x, y, z); const h = halo('#FFC76A', 0.5, 0); h.position.set(x, y, z); g.add(quiet(b), h); globes.push({ b, h }); }
  g.add(quiet(tube(pts.map((p) => [p[0], p[1] + 0.05, p[2]]), 0.004, std('#2A2A2A'), 120)));
  const L = new THREE.PointLight('#FFC879', 0, 9, 1.4); L.position.set(0.4, ridge - 0.6, zr); g.add(L); parts.ridge = { globes, light: L }; return g;
}
function stove() {
  const g = new THREE.Group(); const iron = std('#1E1E22', { roughness: 0.45, metalness: 0.7 });
  g.add(at(box(0.62, 0.9, 0.5, iron, 0.03), 0, 0.55, 0), at(box(0.7, 0.06, 0.58, iron, 0.02), 0, 1.03, 0), at(box(0.66, 0.1, 0.54, iron, 0.02), 0, 0.07, 0));
  for (const x of [-0.27, 0.27]) for (const z of [-0.2, 0.2]) g.add(at(cyl(0.03, 0.04, 0.12, iron, 10), x, 0.06, z));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), new THREE.MeshBasicMaterial({ color: '#FFAA44', toneMapped: false })); win.position.set(0, 0.6, 0.256); g.add(win); g.add(at(box(0.34, 0.3, 0.02, iron, 0.005), 0, 0.6, 0.247));
  g.add(at(cyl(0.065, 0.065, 2.4, iron, 16), 0.1, 2.2, -0.12)); const hh = halo('#FF9A3C', 0.9, 0.5); hh.position.set(0, 0.6, 0.35); g.add(hh); g.userData.halo = hh; return g;
}
function settee() {
  const g = new THREE.Group(); const W = SOFA.w; const weave = canvasTex('g-wicker', 256, 256, (c, w) => { c.fillStyle = '#C99A5B'; c.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 16) { const o = ((x + y) / 16) % 2; c.fillStyle = o ? '#D8AB6C' : '#B88A4C'; c.fillRect(x + 1, y + 1, 14, 6); c.fillStyle = o ? '#B88A4C' : '#D8AB6C'; c.fillRect(x + 1, y + 9, 14, 6); } });
  const t = weave.clone(); t.needsUpdate = true; t.repeat.set(3, 1.5); const wick2 = new THREE.MeshStandardMaterial({ color: '#ffffff', map: t, roughness: 0.6 });
  const mustard = velvet('#D9A42A'), rose = velvet('#E58FA5');
  g.add(at(box(W, 0.2, 0.78, wick2, 0.07), 0, 0.2, 0.2));
  for (let i = 0; i < 3; i++) g.add(at(box(W / 3 - 0.03, 0.14, 0.66, mustard, 0.06), -W / 3 + i * (W / 3), SOFA.seat - 0.07, 0.24));
  g.add(at(box(W + 0.1, 0.9, 0.12, wick2, 0.05), 0, 0.62, -0.28)); for (const x of [-W / 3, 0, W / 3]) { const c = at(box(W / 3 - 0.06, 0.46, 0.16, mustard, 0.08), x, 0.68, -0.14); c.rotation.x = -0.12; g.add(c); }
  for (const s of [-1, 1]) { g.add(at(box(0.16, 0.45, 0.8, wick2, 0.06), s * (W / 2 + 0.06), 0.4, 0.2)); const r = at(cyl(0.1, 0.1, 0.8, wick2, 20), s * (W / 2 + 0.06), 0.64, 0.2); r.rotation.x = PI / 2; g.add(r); }
  const rc = at(ball(0.17, rose, 1, 1, 0.5), W / 2 - 0.3, 0.7, 0.05); rc.rotation.x = PI / 2 - 0.3; g.add(rc);
  for (const x of [-W / 2, W / 2]) for (const z of [-0.15, 0.55]) g.add(at(cyl(0.04, 0.03, 0.12, std('#9A6A38'), 12), x, 0.06, z));
  g.add(shade(W + 0.9, 1.5)); g.position.set(SOFA.x, 0, SOFA.z); g.rotation.y = SOFA.ry; return g;
}
function crate() {
  const g = new THREE.Group(); const wood = std('#B98350', { roughness: 0.7 }); const dark = std('#8A5E36', { roughness: 0.7 });
  for (const x of [-0.19, 0.19]) for (const z of [-0.15, 0.15]) g.add(at(cyl(0.022, 0.018, TABLE.top - 0.08, dark, 10), x, (TABLE.top - 0.08) / 2, z));
  g.add(at(box(0.5, 0.03, 0.4, wood, 0.008), 0, TABLE.top - 0.075, 0));
  for (const [w, d, x, z] of [[0.5, 0.03, 0, 0.185], [0.5, 0.03, 0, -0.185], [0.03, 0.4, 0.235, 0], [0.03, 0.4, -0.235, 0]]) for (const y of [0, 0.05]) g.add(at(box(w, 0.04, d, wood, 0.006), x, TABLE.top - 0.04 + y, z));
  for (let i = 0; i < 11; i++) { const a = i * 2.39996, r = 0.02 + 0.14 * ((i * 5) % 11) / 11; g.add(at(ball(0.03 + 0.005 * rnd(i, 31), gloss(['#C8142F', '#E4B23C', '#1670E0', '#FFF1DE', '#2FA566'][i % 5])), cos(a) * r, TABLE.top - 0.02, sin(a) * r * 0.75)); }
  const star = halo('#FFE49A', 0.28, 0.7); star.position.set(0.05, TABLE.top + 0.02, 0); g.add(star); g.userData.glint = star; // the star glints inside the crate
  g.position.set(TABLE.x, 0, TABLE.z); return g;
}
function poinsettia() { const g = new THREE.Group(); g.add(at(cyl(0.12, 0.09, 0.2, std('#C46A45', { roughness: 0.7 }), 20), 0, 0.1, 0)); for (let i = 0; i < 9; i++) { const a = i * 2.39996; const l = at(ball(0.09, velvet(i % 2 ? '#C8142F' : '#E0243A'), 1, 0.18, 0.55), cos(a) * 0.12, 0.27 + 0.02 * (i % 3), sin(a) * 0.12); l.rotation.y = -a; g.add(l); } g.add(at(ball(0.03, std('#F5C542')), 0, 0.3, 0)); return g; }
const lerpK = (t, keys) => { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; return a[1] + (b[1] - a[1]) * ease((t - a[0]) / Math.max(1e-4, b[0] - a[0])); };
function sceneLightUpdate(parts) {
  // ridge bulbs: off, fade up 23.4 -> 27.52 (full on "glow"), 80% while the tree lights are on, 100% by 113
  const keys = [[0, 0], [23.4, 0], [27.52, 1], [63.7, 1], [67.5, 0.8], [100.5, 0.8], [113, 1], [147.6, 1]];
  return (t) => { const k = lerpK(t, keys); for (const { b, h } of parts.ridge.globes) { b.material.color.setRGB(1, 0.88, 0.62).multiplyScalar(0.35 + 0.9 * k); h.material.opacity = 0.62 * k; } parts.ridge.light.intensity = 5.5 * k;
    parts.door.rotation.y = -1.3 * ease((t - 2.2) / 1.0) * (1 - ease((t - 8.6) / 1.2)); };
}
export function livingRoom() {
  const g = new THREE.Group(); const update = []; const parts = {}; const { x0, x1, z0, z1 } = HOUSE;
  g.add(tiles()); g.add(glassHouse(update, parts)); g.add(ridgeBulbs(parts));
  const garden = lanternGarden(); g.add(garden); update.push(garden.userData.update); parts.garden = garden;
  const se = settee(); parts.settee = se; g.add(carpet(), cradle(), se); const cr = crate(); g.add(cr); parts.crate = cr;
  const st = stove(); st.position.set(-2.45, 0, -1.55); st.rotation.y = 0.3; g.add(st);
  const cush = at(cyl(0.2, 0.2, 0.07, velvet('#D9A42A'), 24), -2.05, 0.04, -0.85); g.add(cush); const cs = shade(0.7, 0.7); cs.position.set(-2.05, 0.016, -0.85); g.add(cs);
  const stool = new THREE.Group(); stool.add(at(cyl(0.2, 0.2, 0.05, std('#B98350'), 24), 0, 0.44, 0)); for (let i = 0; i < 3; i++) { const a = i * 2.09; stool.add(at(cyl(0.02, 0.015, 0.44, std('#8A5E36'), 8), cos(a) * 0.14, 0.22, sin(a) * 0.14)); } stool.position.set(-1.35, 0, -0.5); g.add(stool);
  const po = poinsettia(); po.position.set(3.1, 0, 1.9); g.add(po);
  for (const [x, z, s, c, r, ry] of [[2.0, -1.85, 0.34, '#C4304A', '#F5C542', 0.4], [1.62, -2.0, 0.25, '#3E7FC4', '#FFF1DC', -0.3], [2.5, -1.9, 0.38, '#2E9E62', '#F5C542', 0.1]]) { const q = gift(s, c, r); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); }
  const beam = at(box(HOUSE.x1 - HOUSE.x0, 0.07, 0.07, std('#9A6A38'), 0.01), (x0 + x1) / 2, 2.28, CORD.z); g.add(quiet(beam)); const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), std('#E8DCC4')); g.add(cord); const bead = at(ball(0.03, std('#B0723A', { roughness: 0.5 })), CORD.x, CORD.y, CORD.z); g.add(bead); parts.cord = { cord, bead };
  const tree = christmasTree(); tree.position.set(TREE.x, 0, TREE.z); g.add(tree); parts.tree = tree;
  const treeShade = shade(1.7, 1.7, 0.4); treeShade.position.x = TREE.x; treeShade.position.z = TREE.z; g.add(treeShade); parts.treeShade = treeShade;
  const sl = new THREE.PointLight('#FF9A44', 1.4, 5, 1.6); sl.position.set(-2.2, 0.8, -1.2); g.add(sl);
  update.push((t) => { sl.intensity = 1.5 * (1 + 0.08 * sin(t * 5.1) * sin(t * 1.9)); st.userData.halo.material.opacity = 0.42 + 0.08 * sin(t * 2.3); });
  update.push(sceneLightUpdate(parts)); update.push((t) => { se.visible = t > 109.3; }); // the settee is first needed for the hug and the sit-down
  return { group: g, update: (t) => update.forEach((f) => f(t)), parts };
}

/** The string of coloured lights wound round the tree, and the three big counting lights in a row at the front. */
export function treeLights(slots = []) {
  const g = new THREE.Group(); const all = []; const colours = ['#FF3B30', '#FFD21E', '#2FD16A', '#2F8CFF'];
  const bulbGeo = new THREE.SphereGeometry(0.017, 12, 10); const wire = [];
  for (let i = 0; i < 32; i++) { const k = i / 31; const y = TREE.y0 + 0.12 + (TREE.H - TREE.y0 - 0.34) * k; const a = i * 1.86; const p = treePoint(a, y, 0.012); wire.push([p.x, p.y + 0.012, p.z]);
    const c = colours[i % 4]; const b = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); b.position.copy(p); b.scale.y = 1.35; const h = halo(c, 0.12, 0); h.position.copy(p); g.add(b, h); all.push({ b, h, c: col(c), k: i % 4 }); }
  g.add(quiet(tube(wire, 0.004, std('#1D4A30'), 420)));
  const row = [-0.5, 0.02, 0.54].map((a, i) => { const p = treePoint(a - 0.1, 0.83, 0.085); const b = new THREE.Mesh(new THREE.SphereGeometry(0.0245, 20, 16), new THREE.MeshBasicMaterial({ color: '#FFE9A0', toneMapped: false })); b.position.copy(p); b.scale.y = 1.2; const cap = at(cyl(0.011, 0.011, 0.018, '#1D4A30', 12), p.x, p.y + 0.032, p.z); const h = halo('#FFE9A0', 0.17, 0); h.position.copy(p).z += 0.03; g.add(b, cap, h);
    const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(`g-num${i}`, 256, 256, (c) => { c.font = '900 200px Fredoka, "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 30; c.lineJoin = 'round'; c.strokeStyle = '#ffffff'; c.strokeText(String(i + 1), 128, 140); c.fillStyle = ['#E1162C', '#1FA85A', '#1670E0'][i]; c.fillText(String(i + 1), 128, 140); }), transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); n.position.copy(p).add(V(0, 0.115, 0.1)); n.scale.setScalar(0.001); g.add(n); return { b, h, n, cap }; });
  const light = new THREE.PointLight('#FFD9A0', 0, 3.6, 1.6); light.position.set(TREE.x - 0.1, 1.0, TREE.z + 0.9); g.add(light);
  // the finished tree: a golden bead garland in even swags, small matching baubles and warm fairy lights, spread evenly
  const free = (p, d) => slots.every((q) => Math.hypot(p.x - q.x, (p.y - q.y + 0.09) * 0.9, p.z - q.z) > d);
  const beadList = []; { let last = null; for (let i = 0; i <= 2400; i++) { const k = i / 2400; const y = 1.47 - 1.1 * k; const a = k * PI * 2 * 3.4 + 0.6; const p = treePoint(a, y - 0.035 * Math.abs(sin(a * 2.5)), 0.05); if (!last || p.distanceTo(last) > 0.024) { beadList.push(p); last = p; } } }
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0115, 12, 10), new THREE.MeshStandardMaterial({ color: '#FFD066', metalness: 0.85, roughness: 0.22, emissive: '#B57A12', emissiveIntensity: 0.55 }), beadList.length);
  beadList.forEach((p, i) => beads.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z))); beads.userData.total = beadList.length; beads.count = 0; beads.frustumCulled = false; g.add(beads);
  const decor = []; const looks = [['#E4B23C', 0.9], ['#C8142F', 0.45], ['#FFF1DE', 0.35]]; const mats = looks.map(([c, metal]) => new THREE.MeshPhysicalMaterial({ color: c, metalness: metal, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 1.5, emissive: col(c).multiplyScalar(0.16) }));
  const placed = [];
  for (let i = 0; i < 260 && decor.length < 34; i++) { const k = (i * 0.618034) % 1; const y = 0.34 + 1.12 * (1 - Math.sqrt(1 - k * 0.94)); const a = i * 2.39996; const p = treePoint(a, y, 0.058);
    if (!free(p, 0.15) || placed.some((q) => q.distanceTo(p) < 0.135)) continue; placed.push(p); const r = 0.035 - 0.011 * ((y - 0.34) / 1.12); const o = new THREE.Group();
    o.add(mesh(new THREE.SphereGeometry(r, 24, 18), mats[decor.length % 3]), at(cyl(r * 0.32, r * 0.34, r * 0.45, mats[0], 12), 0, r * 1.04, 0)); o.position.copy(p); g.add(quiet(o)); decor.push({ m: o, k: (y - 0.34) / 1.12 }); }
  const fairy = []; const tiny = new THREE.SphereGeometry(0.0095, 10, 8); const warm = new THREE.MeshBasicMaterial({ color: '#FFF3CF', toneMapped: false });
  for (let i = 0; i < 130; i++) { const k = i / 129; const y = 0.3 + 1.24 * k; const a = -k * PI * 2 * 7.3 + (i % 2) * 0.35; const p = treePoint(a, y + 0.025 * sin(i * 2.1), 0.048); if (!free(p, 0.09)) continue;
    const b = new THREE.Mesh(tiny, warm); b.position.copy(p); const h = halo(i % 4 ? '#FFC867' : '#FFF1CF', 0.095, 0); h.position.copy(p); g.add(b, h); fairy.push({ b, h, k }); }
  const aura = halo('#FFC978', 2.2, 0); aura.position.set(TREE.x, 0.95, TREE.z - 0.35); g.add(aura);
  return { group: g, all, row, light, beads, decor, fairy, aura };
}

/** Outside: the family's snowy house with warm windows, firs and falling snow. Placed far from the room (x = 40). */
export function snowyOutside() { return { group: new THREE.Group(), update: () => {} }; } // V6: the garden is part of the house
