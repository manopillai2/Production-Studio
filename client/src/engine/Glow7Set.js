// "Little by Little, Watch It Glow!": the studio-built world (living room, pink carpet, tree, ornaments, star, cradle,
// sofa, snowy house outside). Used only by shots with setting.glow, so earlier projects render unchanged.
import * as THREE from 'three';
import { lanternGarden } from './Glow7Garden.js';
import { boughFir } from './Glow7Fir.js';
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
export const CORD = { x: 1.78, z: -0.3, y: 0.78, top: 2.36 }; // pull cord: bead height at rest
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
// ---------- Version 7: the Nordic farmhouse (red cottage on a snowy night). Same coordinates as the V6 room, so the story and cameras carry over ----------
const PAL = { panel: '#A9423A', lime: '#F4E2C2', pine: '#DCC8A6', beam: '#C89B62', lingon: '#B5303B', cobalt: '#3D5A9E', brass: '#C9A04A', rose: '#E79AAE', cream: '#EFE3CC', settle: '#8E3A32' };
const smooth5 = (x) => { const c = min(1, max(0, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const keyed = (t, keys) => { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[min(i + 1, keys.length - 1)]; return a[1] + (b[1] - a[1]) * smooth5((t - a[0]) / max(1e-4, b[0] - a[0])); };

function boardsTex() {
  return canvasTex('f-boards', 1024, 1024, (c, w) => {
    c.fillStyle = '#D9C3A0'; c.fillRect(0, 0, w, w); const n = 8; const bh = w / n;
    for (let r = 0; r < n; r++) { const shade = 0.9 + 0.2 * rnd(r, 4); c.fillStyle = `rgb(${Math.round(222 * shade)},${Math.round(200 * shade)},${Math.round(162 * shade)})`; c.fillRect(0, r * bh + 2, w, bh - 3);
      for (let k = 0; k < 90; k++) { c.strokeStyle = `rgba(120,86,48,${0.05 + 0.08 * rnd(r * 90 + k, 5)})`; c.lineWidth = 1 + rnd(k, r) * 1.5; const y = r * bh + 6 + rnd(k, r + 9) * (bh - 12); c.beginPath(); c.moveTo(rnd(k, 3) * w, y); c.lineTo(rnd(k, 3) * w + 120 + 260 * rnd(k, 6), y + (rnd(k, 8) - 0.5) * 6); c.stroke(); }
      const j = (r * 337) % w; c.fillStyle = 'rgba(70,46,26,0.55)'; c.fillRect(j, r * bh + 1, 3, bh - 1); }
    c.fillStyle = 'rgba(60,40,22,0.6)'; for (let r = 0; r <= n; r++) c.fillRect(0, r * bh - 1, w, 3);
  });
}
function panelTex() {
  return canvasTex('f-panel', 512, 512, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); const n = 6; const bw = w / n;
    for (let i = 0; i < n; i++) { const v = 0.94 + 0.06 * rnd(i, 2); c.fillStyle = `rgb(${Math.round(255 * v)},${Math.round(255 * v)},${Math.round(255 * v)})`; c.fillRect(i * bw + 3, 0, bw - 6, w); c.fillStyle = 'rgba(40,60,70,0.35)'; c.fillRect(i * bw - 1, 0, 3, w); c.fillStyle = 'rgba(40,60,70,0.12)'; c.fillRect(i * bw + 5, 0, 2, w);
      for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(80,100,110,0.05)'; c.fillRect(i * bw + 6 + rnd(k, i) * (bw - 12), rnd(k, i + 5) * w, 1.5, 30 + 80 * rnd(k, 3)); } } });
}
function limeTex() { return canvasTex('f-lime', 512, 512, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const v = 238 + Math.round(rnd(i, 1) * 17); c.fillStyle = `rgba(${v},${v - 6},${v - 18},0.35)`; const s = 2 + rnd(i, 5) * 9; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * w, s, s * (0.5 + rnd(i, 7))); } }); }
function gingham(c1 = '#C9303A') { return canvasTex('f-gingham' + c1, 256, 256, (c, w) => { c.fillStyle = '#F6F1E7'; c.fillRect(0, 0, w, w); c.fillStyle = c1 + 'AA'; for (let i = 0; i < 8; i++) { c.fillRect(i * 32, 0, 16, w); c.fillRect(0, i * 32, w, 16); } }); }
function ragRugTex() {
  return canvasTex('f-rag', 1024, 1024, (c, w) => {
    const cols = [PAL.rose, PAL.cream, PAL.lingon, PAL.cream, PAL.rose, '#F6D3DB']; const rings = 22;
    for (let i = rings; i > 0; i--) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(w / 2, w / 2, (i / rings) * w / 2, 0, 7); c.fill(); }
    for (let i = 0; i < 70000; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * w; const a = Math.atan2(y - w / 2, x - w / 2) + 1.57; c.strokeStyle = `rgba(${rnd(i, 3) > 0.5 ? '255,244,238' : '110,30,50'},0.13)`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * 8, y + sin(a) * 8); c.stroke(); }
  });
}
function tileTex() {
  return canvasTex('f-tile', 512, 512, (c, w) => {
    c.fillStyle = '#F4F1EA'; c.fillRect(0, 0, w, w); const n = 8; const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const cx = x * s + s / 2, cy = y * s + s / 2; c.strokeStyle = '#D9D4C8'; c.lineWidth = 2; c.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
      c.fillStyle = PAL.cobalt; for (let p = 0; p < 4; p++) { const a = p * PI / 2 + PI / 4; c.beginPath(); c.ellipse(cx + cos(a) * s * 0.2, cy + sin(a) * s * 0.2, s * 0.13, s * 0.07, a, 0, 7); c.fill(); } c.beginPath(); c.arc(cx, cy, s * 0.07, 0, 7); c.fill();
      c.fillStyle = PAL.cobalt + '88'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.fillRect(x * s + (dx > 0 ? s - 7 : 3), y * s + (dy > 0 ? s - 7 : 3), 4, 4); }
  });
}
function heartMesh(size, m) { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.7, 0.05, -0.45, 0.55, 0, 0.25); s.bezierCurveTo(0.45, 0.55, 0.7, 0.05, 0, -0.5); const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }); g.scale(size, size, 1); return mesh(g, m); }

/** A wall along x or z made of boxes with holes (window and door openings), panelled below 0.95 m and limewashed above. */
function holeWall(g, along, fixed, U0, U1, H, holes, out, thick = 0.2) {
  const pm = std('#ffffff', { map: panelTex().clone(), color: PAL.panel, roughness: 0.62 }); const lm = std('#ffffff', { map: limeTex(), color: PAL.lime, roughness: 0.92 }); const RAIL = 0.95;
  const piece = (u0, u1, v0, v1) => { if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return; for (const [a, b, m] of [[v0, min(v1, RAIL), pm], [max(v0, RAIL), v1, lm]]) { if (b - a < 1e-3) continue;
    const du = u1 - u0, dv = b - a; const o = along === 'x' ? new THREE.Mesh(new THREE.BoxGeometry(du, dv, thick), m) : new THREE.Mesh(new THREE.BoxGeometry(thick, dv, du), m); o.receiveShadow = true;
    const u = (u0 + u1) / 2, v = (a + b) / 2, f = fixed + out * thick / 2; o.position.set(along === 'x' ? u : f, v, along === 'x' ? f : u); g.add(o); } };
  const cuts = [...new Set([U0, U1, ...holes.flatMap((h) => [h.u0, h.u1])])].sort((p, q) => p - q);
  for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1]; const hs = holes.filter((h) => h.u0 <= a + 1e-6 && h.u1 >= b - 1e-6).sort((p, q) => p.v0 - q.v0); let v = 0; for (const h of hs) { piece(a, b, v, h.v0); v = h.v1; } piece(a, b, v, H); }
}
/** A window: frame, bars and a clear pane, set in a wall opening. */
function windowFrame(g, along, fixed, out, uc, vc, w, h, cols, rows, thick = 0.2) {
  const white = std('#F2EEE4', { roughness: 0.55 }); const glass = new THREE.MeshPhysicalMaterial({ color: '#D8E6F0', transparent: true, opacity: 0.05, roughness: 0.04, depthWrite: false, side: THREE.DoubleSide });
  const f = fixed + out * thick * 0.5; const put = (bw, bh, bd, u, v, d = 0) => { const o = at(box(bw, bh, bd, white, 0.004), 0, 0, 0); quiet(o); const ff = f + d; o.position.set(along === 'x' ? u : ff, v, along === 'x' ? ff : u); if (along === 'z') o.rotation.y = 0; g.add(o); return o; };
  const T = 0.05; const dim = (a, b) => (along === 'x' ? [a, b, 0.045] : [0.045, b, a]);
  for (const [a, b, u, v] of [[w + 2 * T, T, uc, vc + h / 2 + T / 2], [w + 2 * T, T, uc, vc - h / 2 - T / 2], [T, h, uc - w / 2 - T / 2, vc], [T, h, uc + w / 2 + T / 2, vc]]) put(...dim(a, b), u, v);
  for (let i = 1; i < cols; i++) put(...dim(0.035, h), uc - w / 2 + (w * i) / cols, vc); for (let j = 1; j < rows; j++) put(...dim(w, 0.035), uc, vc - h / 2 + (h * j) / rows);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); pane.renderOrder = 5; pane.position.set(along === 'x' ? uc : f, vc, along === 'x' ? f : uc); if (along === 'z') pane.rotation.y = PI / 2; g.add(pane);
  const sill = at(box(along === 'x' ? w + 0.16 : 0.28, 0.05, along === 'x' ? 0.28 : w + 0.16, white, 0.01), 0, 0, 0); sill.position.set(along === 'x' ? uc : fixed - out * 0.05, vc - h / 2 - 0.05, along === 'x' ? fixed - out * 0.05 : uc); quiet(sill); g.add(sill);
}

function nordicStove(parts) {
  const g = new THREE.Group(); const tile = std('#ffffff', { map: tileTex().clone(), roughness: 0.15, metalness: 0.02 }); tile.map.repeat.set(3, 5); tile.map.needsUpdate = true; const brass = gloss(PAL.brass, { metalness: 0.9, roughness: 0.3, clearcoat: 0 });
  const body = cyl(0.37, 0.4, 1.9, tile, 40); body.position.y = 1.0; g.add(body); g.add(at(cyl(0.43, 0.43, 0.1, tile, 40), 0, 0.05, 0), at(cyl(0.41, 0.41, 0.06, brass, 40), 0, 1.96, 0), at(torus(0.4, 0.02, brass), 0, 1.0, 0).rotateX(PI / 2));
  g.children.at(-1).position.y = 1.5; const cap = at(cyl(0.14, 0.2, 0.18, tile, 24), 0, 2.07, 0); g.add(cap);
  const door = new THREE.Group(); door.position.set(-0.12, 0.35, 0.37); g.add(door); door.add(at(box(0.24, 0.22, 0.025, brass, 0.01), 0.12, 0.11, 0)); door.add(at(ball(0.012, brass), 0.2, 0.11, 0.02)); parts.stoveDoor = door;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.13), new THREE.MeshBasicMaterial({ color: '#FF9A3C', toneMapped: false })); win.position.set(0.12, 0.11, 0.015); door.add(win);
  const hh = halo('#FF9A3C', 0.45, 0.0); hh.position.set(0, 0.45, 0.5); g.add(hh); g.userData.halo = hh; g.userData.win = win; g.add(shade(1.2, 1.2));
  return g;
}
function farmCradle() {
  const g = new THREE.Group(); const red = std(PAL.lingon, { roughness: 0.5 }); const dark = std('#8E2430', { roughness: 0.55 }); const white = velvet('#FFF6EA'); const cream = velvet(PAL.cream); const heartM = std('#FFF6EA', { roughness: 0.5 });
  for (const z of [-0.27, 0.27]) { const rocker = at(torus(0.62, 0.028, dark, 1.1), 0, 0.645, z); rocker.rotation.z = -PI / 2 - 0.55; g.add(rocker); for (const x of [-0.28, 0.28]) g.add(at(cyl(0.022, 0.022, 0.26, dark, 12), x, 0.17, z)); }
  g.add(at(box(0.7, 0.06, 0.6, red, 0.02), 0, 0.26, 0)); g.add(at(box(0.64, 0.08, 0.54, white, 0.035), 0, 0.31, 0));
  for (const s of [-1, 1]) { g.add(at(box(0.04, 0.3, 0.62, red, 0.015), s * 0.35, 0.42, 0)); g.add(at(box(0.05, 0.045, 0.64, dark, 0.02), s * 0.35, 0.58, 0)); }
  g.add(at(box(0.74, 0.46, 0.04, red, 0.015), 0, 0.5, -0.29)); g.add(at(box(0.78, 0.06, 0.06, dark, 0.025), 0, 0.74, -0.29)); const h1 = at(heartMesh(0.13, heartM), 0, 0.5, -0.32); h1.rotation.y = PI; g.add(quiet(h1));
  g.add(at(box(0.68, 0.075, 0.04, red, 0.018), 0, 0.325, 0.29));
  for (const s of [-1, 1]) { const hs = at(heartMesh(0.1, heartM), 0, 0.43, 0); hs.rotation.y = s * PI / 2; hs.position.x = s * 0.372; g.add(quiet(hs)); }
  const pillow = at(box(0.42, 0.2, 0.09, cream, 0.045), 0, 0.46, -0.22); pillow.rotation.x = -0.18; g.add(pillow);
  g.add(at(starMesh(0.045, 0.012, gloss('#F5C542', { metalness: 0.6 })), 0, 0.76, -0.31));
  for (const x of [-0.35, 0.35]) for (const z of [-0.3, 0.3]) g.add(at(ball(0.034, dark), x, 0.64, z));
  for (let i = 0; i < 6; i++) g.add(at(box(0.095, 0.022, 0.14, velvet([PAL.rose, '#FFE3A0', '#BFD3E6'][i % 3]), 0.01), -0.24 + i * 0.096, 0.36, 0.2));
  g.add(shade(1.0, 0.85)); g.position.set(CRADLE.x, 0, CRADLE.z); g.rotation.y = CRADLE.ry; return g;
}
function ragRug() {
  const tex = ragRugTex(); const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: tex, bumpMap: tex, bumpScale: 2.6, roughness: 1, sheen: 0.5, sheenColor: col('#ffd6e6'), sheenRoughness: 0.9 }); const R = 1.38;
  const top = mesh(new THREE.CircleGeometry(R, 96), m); top.rotation.x = -PI / 2; top.position.y = 0.011; top.castShadow = false;
  const g = new THREE.Group(); g.add(top); const edge = at(torus(R, 0.016, velvet(PAL.lingon)), 0, 0.007, 0); edge.rotation.x = PI / 2; g.add(quiet(edge)); g.position.set(0.12, 0, 0.05); g.scale.set(1.18, 1, 0.82); return g;
}
function gingham_settle() {
  const g = new THREE.Group(); const W = SOFA.w; const paint = std(PAL.settle, { roughness: 0.5 }); const dk = std('#667F8A', { roughness: 0.55 }); const gm = std('#ffffff', { map: gingham().clone(), roughness: 0.95 }); gm.map.repeat.set(4, 2); gm.map.needsUpdate = true; const red = velvet('#C9303A');
  g.add(at(box(W + 0.08, 0.2, 0.62, paint, 0.03), 0, 0.2, 0.2));
  for (let i = 0; i < 3; i++) g.add(at(box(W / 3 - 0.03, 0.12, 0.56, gm, 0.05), -W / 3 + i * (W / 3), SOFA.seat - 0.06, 0.24));
  g.add(at(box(W + 0.08, 0.7, 0.07, paint, 0.025), 0, 0.5, -0.28)); g.add(at(box(W + 0.14, 0.07, 0.1, dk, 0.025), 0, 0.88, -0.28)); for (let i = -2; i <= 2; i++) g.add(at(box(0.05, 0.62, 0.03, dk, 0.01), i * 0.5, 0.5, -0.23));
  for (const s of [-1, 1]) { g.add(at(box(0.07, 0.4, 0.66, paint, 0.025), s * (W / 2 + 0.04), 0.4, 0.2)); g.add(at(box(0.12, 0.05, 0.7, dk, 0.02), s * (W / 2 + 0.04), 0.62, 0.2)); }
  for (const x of [-W / 2, W / 2]) for (const z of [-0.22, 0.5]) g.add(at(cyl(0.035, 0.028, 0.12, dk, 12), x, 0.06, z));
  const pil = at(box(0.36, 0.34, 0.12, red, 0.06), W / 2 - 0.3, 0.64, 0.05); pil.rotation.set(-0.18, -0.25, 0.1); g.add(pil);
  g.add(shade(W + 0.9, 1.5)); g.position.set(SOFA.x, 0, SOFA.z); g.rotation.y = SOFA.ry; return g;
}
function treeBox() {
  const g = new THREE.Group(); const red = std(PAL.lingon, { roughness: 0.5 }); const dark = std('#8E2430', { roughness: 0.6 }); const cream = std(PAL.cream, { roughness: 0.6 });
  for (const x of [-0.19, 0.19]) for (const z of [-0.15, 0.15]) g.add(at(cyl(0.022, 0.018, TABLE.top - 0.08, dark, 10), x, (TABLE.top - 0.08) / 2, z));
  g.add(at(box(0.5, 0.03, 0.4, red, 0.008), 0, TABLE.top - 0.075, 0));
  for (const [w, d, x, z] of [[0.5, 0.03, 0, 0.185], [0.5, 0.03, 0, -0.185], [0.03, 0.4, 0.235, 0], [0.03, 0.4, -0.235, 0]]) for (const y of [0, 0.05]) g.add(at(box(w, 0.04, d, y ? cream : red, 0.006), x, TABLE.top - 0.04 + y, z));
  for (let i = 0; i < 11; i++) { const a = i * 2.39996, r = 0.02 + 0.14 * ((i * 5) % 11) / 11; g.add(at(ball(0.03 + 0.005 * rnd(i, 31), gloss(['#C8142F', '#E4B23C', '#1670E0', '#FFF1DE', '#2FA566'][i % 5])), cos(a) * r, TABLE.top - 0.02, sin(a) * r * 0.75)); }
  const star = halo('#FFE49A', 0.28, 0.7); star.position.set(0.05, TABLE.top + 0.02, 0); g.add(star); g.userData.glint = star;
  g.position.set(TABLE.x, 0, TABLE.z); return g;
}
function dresserAndClock(g, update) {
  const paint = std(PAL.settle, { roughness: 0.5 }); const dk = std('#667F8A'); const z1 = HOUSE.z1;
  const d = new THREE.Group(); d.add(at(box(1.5, 0.82, 0.42, paint, 0.02), 0, 0.46, 0), at(box(1.56, 0.05, 0.46, dk, 0.015), 0, 0.9, 0)); for (const x of [-0.5, 0, 0.5]) { d.add(at(box(0.44, 0.34, 0.015, dk, 0.01), x, 0.56, 0.215)); d.add(at(ball(0.018, gloss(PAL.brass, { metalness: 0.9 })), x, 0.56, 0.235)); }
  for (const x of [-0.6, 0.6]) d.add(at(cyl(0.03, 0.025, 0.08, dk, 10), x, 0.04, 0.16));
  d.position.set(0.4, 0, z1 - 0.23); g.add(d);
  // plates on the wall
  for (let i = 0; i < 7; i++) { const p = cyl(0.12, 0.12, 0.012, std(i % 2 ? '#F4F1EA' : '#FFFFFF', { roughness: 0.2 }), 28); p.rotation.x = PI / 2; p.position.set(-0.15 + i * 0.26 - 0.1, 1.5 + (i % 2) * 0.28, z1 - 0.03); g.add(quiet(p)); const r = cyl(0.075, 0.075, 0.014, std(PAL.cobalt, { roughness: 0.25 }), 28); r.rotation.x = PI / 2; r.position.copy(p.position); r.position.z -= 0.002; g.add(quiet(r)); }
  const wr = at(torus(0.22, 0.05, std('#1F6E43')), 0.4, 2.0, z1 - 0.04); g.add(quiet(wr)); g.add(quiet(at(box(0.18, 0.08, 0.03, velvet(PAL.lingon), 0.02), 0.4, 1.78, z1 - 0.04)));
  // mora clock
  const c = new THREE.Group(); c.add(at(box(0.3, 1.7, 0.2, std('#B5303B', { roughness: 0.5 }), 0.02), 0, 0.88, 0), at(box(0.34, 0.1, 0.24, dk, 0.02), 0, 1.78, 0)); const face = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), new THREE.MeshStandardMaterial({ color: '#FFF6EA' })); face.position.set(0, 1.45, -0.101); face.rotation.y = PI; c.add(face);
  const pend = at(cyl(0.03, 0.03, 0.01, gloss(PAL.brass, { metalness: 0.9 }), 20), 0, 0.8, -0.102); pend.rotation.x = PI / 2; c.add(pend); update.push((t) => { pend.position.x = 0.07 * sin(t * PI); });
  c.position.set(2.35, 0, z1 - 0.12); c.rotation.y = PI; g.add(c);
}
function pendant(g, update) {
  const L = new THREE.PointLight('#FFD9A0', 0, 6, 1.5); L.position.set(0.12, 1.85, 0.05); g.add(L);
  const shadeM = new THREE.MeshStandardMaterial({ color: '#FFF1D8', emissive: '#FFC27A', emissiveIntensity: 0.6, side: THREE.DoubleSide });
  g.add(at(mesh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), shadeM), 0.12, 1.95, 0.05), quiet(at(cyl(0.004, 0.004, 0.45, std('#2A2A2A'), 6), 0.12, 2.3, 0.05)));
  const h = halo('#FFC978', 0.9, 0.0); h.position.set(0.12, 1.88, 0.05); g.add(h);
  update.push((t) => { const k = keyed(t, [[0, 0.55], [22.4, 0.6], [27.52, 0.9], [63.7, 0.9], [67.5, 0.75], [100.5, 0.8], [113, 1], [147.6, 1]]); L.intensity = 2.2 * k; shadeM.emissiveIntensity = 0.25 + 0.7 * k; h.material.opacity = 0.22 * k; });
}
function windowWorld(parts, update) {
  const g = new THREE.Group(); const gl = new THREE.Group(); g.add(gl);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: '#B9C6E4', roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.set(0, -0.06, -20); ground.receiveShadow = false; gl.add(ground);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: canvasTex('f-sky', 16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B1534'); gr.addColorStop(0.5, '#1B2D5E'); gr.addColorStop(0.9, '#3A4F86'); gr.addColorStop(1, '#5B6E9E'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }) })); gl.add(sky);
  const fir = (x, z, s) => { const f = new THREE.Group(); for (let i = 0; i < 4; i++) { f.add(at(mesh(new THREE.ConeGeometry(1.1 * s * (1 - i * 0.2), 1.6 * s, 10), std('#14402A', { roughness: 1 })), 0, (0.9 + i * 0.95) * s, 0)); f.add(at(mesh(new THREE.ConeGeometry(0.8 * s * (1 - i * 0.2), 0.7 * s, 10), std('#F4F7FF', { roughness: 1 })), 0, (1.35 + i * 0.95) * s, 0)); } f.position.set(x, -0.06, z); quiet(f); gl.add(f); };
  for (const [x, z, s] of [[-4, -15, 0.95], [-1, -19, 1.3], [3, -16, 0.95], [6, -21, 1.4], [-8, -17, 1.3], [-12, -5, 1.1], [-14, 3, 1.3], [-10, 8, 1.0], [10, -9, 1.1], [-17, -13, 1.7]]) fir(x, z, s);
  const barn = new THREE.Group(); barn.add(at(box(5, 2.4, 3.4, std('#9E2B25', { roughness: 0.8 }), 0.02), 0, 1.2, 0), at(mesh(new THREE.ConeGeometry(3.2, 1.4, 4), std('#F2F5FF', { roughness: 1 })), 0, 3.0, 0)); barn.children.at(-1).rotation.y = PI / 4; barn.children.at(-1).scale.set(1.15, 1, 0.78);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), new THREE.MeshBasicMaterial({ color: '#FFC46A', toneMapped: false })); bw.position.set(0.6, 1.5, 1.72); barn.add(bw); barn.position.set(-11, -0.06, -17); barn.rotation.y = 0.35; quiet(barn); gl.add(barn);
  for (let i = 0; i < 22; i++) gl.add(quiet(at(box(0.08, 0.9, 0.06, std('#C9B79A'), 0.01), -6 + i * 0.9, 0.4, -5.5)));
  gl.add(quiet(at(box(20, 0.06, 0.05, std('#C9B79A'), 0.01), 3.4, 0.7, -5.5)));
  // rolling snow hills in layers and a little village with lit windows
  for (const [x, z, sx, sy, sz, c] of [[-14, -26, 22, 3.2, 9, '#C9D2EC'], [8, -30, 28, 4.2, 10, '#BCC8E6'], [24, -22, 18, 3.0, 8, '#C9D2EC'], [-30, -24, 20, 3.6, 9, '#B7C3E2'], [0, -42, 46, 7, 12, '#A9B8DC']]) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), new THREE.MeshStandardMaterial({ color: c, roughness: 1, emissive: '#2A3560', emissiveIntensity: 0.35 })); h.scale.set(sx, sy, sz); h.position.set(x, -sy * 0.35, z); quiet(h); gl.add(h); }
  for (const [x, z, w, ry] of [[-3, -23, 1.6, 0.2], [2.2, -27, 1.9, -0.3], [9, -25, 1.5, 0.5], [-8.5, -28, 1.7, 0.1], [14, -29, 1.8, -0.2], [-18, -25, 1.5, 0.3]]) { const v = new THREE.Group(); v.add(at(box(w, w * 0.7, w * 0.8, std(['#B9473C', '#C9A27A', '#9E3B34'][(Math.abs(x) | 0) % 3], { roughness: 0.9 }), 0.02), 0, w * 0.35, 0), at(mesh(new THREE.ConeGeometry(w * 0.78, w * 0.5, 4), std('#F4F7FF', { roughness: 1 })), 0, w * 0.95, 0)); v.children.at(-1).rotation.y = PI / 4; v.children.at(-1).scale.set(1.1, 1, 0.86); for (const k of [-0.28, 0.28]) { const wnd = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.2, w * 0.22), new THREE.MeshBasicMaterial({ color: '#FFC46A', toneMapped: false })); wnd.position.set(k * w, w * 0.4, w * 0.405); v.add(wnd); } v.position.set(x, -0.1, z); v.rotation.y = ry; quiet(v); gl.add(v); }
  // moon, stars, clouds (open on "sky")
  const moon = halo('#E6EEFF', 5, 0); moon.position.set(-9, 13, -50); gl.add(moon); const disc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({ color: '#F4F8FF', toneMapped: false, transparent: true, opacity: 0, fog: false })); disc.position.set(-9, 13, -49.5); disc.lookAt(0, 1, 0); gl.add(disc);
  const sp = []; for (let i = 0; i < 90; i++) { const a = rnd(i, 1) * PI * 2, e = 0.12 + rnd(i, 2) * 0.9; sp.push(sin(a) * cos(e) * 60, sin(e) * 60, -Math.abs(cos(a)) * cos(e) * 60 - 8); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 0.7, sizeAttenuation: false, transparent: true, opacity: 0, toneMapped: false, fog: false })); gl.add(stars);
  const cloudTex = canvasTex('f-cloud', 512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const r = 18 + rnd(i, 2) * 46; const x = rnd(i, 1) * w, y = rnd(i, 3) * h; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(120,134,170,0.55)'); gr.addColorStop(1, 'rgba(120,134,170,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(62, 32, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshBasicMaterial({ map: cloudTex, side: THREE.BackSide, transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: false })); clouds.renderOrder = 2; gl.add(clouds);
  // snow falling outside only
  const N = 3200; const pos = new Float32Array(N * 3); const seed = []; for (let i = 0; i < N; i++) seed.push([rnd(i, 1) * 26 - 15, rnd(i, 2) * 12, rnd(i, 3) * 26 - 21, 0.5 + rnd(i, 4) * 0.7]);
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const snow = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false })); snow.frustumCulled = false; gl.add(snow);
  // moon light and beams
  const moonL = new THREE.DirectionalLight('#B9CCF0', 0); moonL.position.set(0, 30, -40); moonL.target.position.set(0.3, 0, 0.3); g.add(moonL, moonL.target);
  const beams = []; const beamTex = canvasTex('f-beam', 64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, w, h); });
  for (const [xc, w] of [[-0.12, 0.34], [0.2, 0.3], [0.52, 0.34]]) { const geo = new THREE.BufferGeometry(); const y0 = 1.95, y1 = 0.03, zw = HOUSE.z0 - 0.02, run = (y0 - y1) / Math.tan(0.55); const v = [xc - w / 2, y0, zw, xc + w / 2, y0, zw, xc + w / 2 * 1.4 - 0.05, y1, zw + run, xc - w / 2 * 1.4 - 0.05, y1, zw + run];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: beamTex, color: '#BFD3FF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.renderOrder = 6; g.add(m); beams.push(m); }
  const dust = []; update.push((t) => {
    const open = smooth5((t - 100.9) / 8.8); clouds.material.opacity = 0.95 - 0.88 * open; stars.material.opacity = smooth5((t - 108.4) / 2.5) * 0.95 + 0.05 * (t > 95 ? 1 : 0); moon.material.opacity = smooth5((t - 108.4) / 2) * 0.9; disc.material.opacity = smooth5((t - 108.4) / 2); stars.material.size = 0.7 + 0.25 * sin(t * 2.3);
    const lit = smooth5((t - 108.6) / 2.2); moonL.intensity = 0.7 * lit; for (let i = 0; i < beams.length; i++) beams[i].material.opacity = 0.16 * lit * (0.85 + 0.15 * sin(t * 0.7 + i * 2));
    const dens = keyed(t, [[0, 1], [40, 1], [75, 0.35], [88, 0.2], [95, 0], [147.6, 0]]); const vis = Math.floor(N * dens); sgeo.setDrawRange(0, vis);
    if (vis > 0) { const a = sgeo.attributes.position; for (let i = 0; i < vis; i++) { const s = seed[i]; const y = ((s[1] - t * s[3]) % 12 + 12) % 12; a.setXYZ(i, s[0] + sin(t * 0.7 + i) * 0.25, y, s[2]); } a.needsUpdate = true; }
  });
  parts.window = { clouds, moon, stars, snow }; return g;
}
function hallStub() {
  const g = new THREE.Group(); const x1 = HOUSE.x1; const w = std('#D9CBB2', { roughness: 0.9, side: THREE.DoubleSide }); const X0 = x1 + 0.1, X1 = x1 + 2.5, Z0 = -1.0, Z1 = 1.9, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
  g.add(at(box(X1 - X0, 0.06, Z1 - Z0, std('#B8956A'), 0.01), cx, -0.03, cz), at(box(0.06, 2.3, Z1 - Z0, w, 0.01), X1, 1.15, cz), at(box(X1 - X0, 2.3, 0.06, w, 0.01), cx, 1.15, Z0), at(box(X1 - X0, 2.3, 0.06, w, 0.01), cx, 1.15, Z1), at(box(X1 - X0, 0.06, Z1 - Z0, w, 0.01), cx, 2.3, cz));
  const l = new THREE.PointLight('#FFC98A', 1.0, 5, 1.6); l.position.set(cx, 1.9, 0.45); g.add(l, halo('#FFC98A', 0.7, 0.35).translateX(cx).translateY(1.9).translateZ(0.45));
  for (let i = 0; i < 4; i++) g.add(quiet(at(box(0.04, 0.14, 0.04, std('#6B4A2E'), 0.005), X1 - 0.06, 1.55, -0.5 + i * 0.4)));
  return g;
}
function farmhouse() {
  const g = new THREE.Group(); const update = []; const parts = {}; const { x0, x1, z0, z1 } = HOUSE; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const CEIL = 2.5;
  // floor
  const fl = boardsTex().clone(); fl.needsUpdate = true; fl.repeat.set(3, 2); const floor = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), std('#ffffff', { map: fl, roughness: 0.62 })); floor.rotation.x = -PI / 2; floor.position.set(cx, 0, cz); floor.receiveShadow = true; g.add(floor);
  // walls with real openings: north window W1, west window W2, east door
  holeWall(g, 'x', z0, x0 - 0.2, x1 + 0.2, CEIL, [{ u0: -0.45, u1: 0.85, v0: 0.8, v1: 2.05 }], -1);
  holeWall(g, 'x', z1, x0 - 0.2, x1 + 0.2, CEIL, [], 1);
  holeWall(g, 'z', x0, z0 - 0.2, z1 + 0.2, CEIL, [{ u0: -0.7, u1: 0.0, v0: 0.95, v1: 2.0 }], -1);
  holeWall(g, 'z', x1, z0 - 0.2, z1 + 0.2, CEIL, [{ u0: -0.2, u1: 1.2, v0: 0, v1: 2.05 }], 1);
  windowFrame(g, 'x', z0, -1, 0.2, 1.425, 1.3, 1.25, 2, 3); windowFrame(g, 'z', x0, -1, -0.35, 1.475, 0.7, 1.05, 2, 2);
  // chair rail, skirting, ceiling and beams
  const trim = std('#F2EEE4', { roughness: 0.6 }); for (const [w, d, x, z] of [[x1 - x0, 0.03, cx, z0 + 0.015], [x1 - x0, 0.03, cx, z1 - 0.015], [0.03, z1 - z0, x0 + 0.015, cz], [0.03, z1 - z0, x1 - 0.015, cz]]) { g.add(quiet(at(box(w, 0.05, d, trim, 0.008), x, 0.95, z))); g.add(quiet(at(box(w, 0.1, d + 0.01, trim, 0.008), x, 0.05, z))); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.4, z1 - z0 + 0.4), std('#ffffff', { map: limeTex(), color: '#F4EBDB', roughness: 0.95, side: THREE.FrontSide })); ceil.rotation.x = PI / 2; ceil.position.set(cx, CEIL, cz); g.add(ceil);
  const beamM = std(PAL.beam, { roughness: 0.7 }); for (const x of [-1.6, 0, 1.6]) g.add(quiet(at(box(0.16, 0.18, z1 - z0 + 0.2, beamM, 0.01), x, CEIL - 0.09, cz)));
  const cordBeam = at(box(x1 - x0, 0.1, 0.12, beamM, 0.01), cx, CEIL - 0.08, CORD.z); g.add(quiet(cordBeam));
  // furniture
  const stv = nordicStove(parts); stv.position.set(-2.45, 0, -1.55); stv.rotation.y = 0.3; g.add(stv);
  const bench = at(box(0.9, 0.42, 0.38, std('#D9B98A', { roughness: 0.6 }), 0.03), -2.05, 0.21, -0.85); bench.rotation.y = 0.3; g.add(bench); const sk = at(ball(0.3, velvet(PAL.cream), 1, 0.22, 0.7), -2.05, 0.46, -0.85); g.add(quiet(sk));
  const se = gingham_settle(); parts.settee = se; g.add(ragRug(), farmCradle(), se); const cr = treeBox(); g.add(cr); parts.crate = cr;
  const stool = new THREE.Group(); stool.add(at(cyl(0.2, 0.2, 0.05, std('#B98350'), 24), 0, 0.44, 0)); for (let i = 0; i < 3; i++) { const a = i * 2.09; stool.add(at(cyl(0.02, 0.015, 0.44, std('#8A5E36'), 8), cos(a) * 0.14, 0.22, sin(a) * 0.14)); } stool.position.set(-1.35, 0, -0.5); g.add(stool);
  const po = poinsettia(); po.position.set(3.1, 0, 1.9); g.add(po);
  for (const [x, z, s, c, r, ry] of [[2.0, -1.85, 0.34, '#C4304A', '#F5C542', 0.4], [1.62, -2.0, 0.25, '#3E7FC4', '#FFF1DC', -0.3], [2.5, -1.9, 0.38, '#2E9E62', '#F5C542', 0.1]]) { const q = gift(s, c, r); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); }
  dresserAndClock(g, update); pendant(g, update);
  // the door (hinged at its south edge, opens as the children run in) and the hall behind it
  const door = new THREE.Group(); door.position.set(x1 - 0.1, 0, 1.2); g.add(door); parts.door = door; door.add(at(box(0.05, 2.0, 1.4, std(PAL.settle, { roughness: 0.5 }), 0.01), 0, 1.0, -0.7), at(ball(0.035, gloss(PAL.brass, { metalness: 0.9 })), -0.05, 0.95, -1.28)); g.add(hallStub());
  // cord for the lights
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), std('#E8DCC4')); g.add(cord); const bead = at(ball(0.03, std('#B0723A', { roughness: 0.5 })), CORD.x, CORD.y, CORD.z); g.add(bead); parts.cord = { cord, bead };
  const tree = christmasTree(); tree.position.set(TREE.x, 0, TREE.z); g.add(tree); parts.tree = tree;
  const treeShade = shade(1.7, 1.7, 0.4); treeShade.position.x = TREE.x; treeShade.position.z = TREE.z; g.add(treeShade); parts.treeShade = treeShade;
  // fire: grows little by little (chorus 1), settles at its full glow; flicker is a pure function of time
  const sl = new THREE.PointLight('#FF9A44', 0, 5, 1.6); sl.position.set(-2.2, 0.8, -1.2); g.add(sl);
  g.add(windowWorld(parts, update));
  update.push((t) => { const f = keyed(t, [[0, 0.22], [22.4, 0.3], [25.36, 0.62], [26.22, 0.85], [27.52, 1], [147.6, 1]]); const fl2 = 1 + 0.09 * sin(t * 5.1) * sin(t * 1.9) + 0.04 * sin(t * 9.7); sl.intensity = 1.8 * f * fl2; stv.userData.halo.material.opacity = (0.08 + 0.22 * f) * fl2; stv.userData.win.material.color.setRGB(1, 0.6, 0.24).multiplyScalar(0.5 + 0.7 * f * fl2);
    parts.door.rotation.y = -1.45 * ease((t - 0.4) / 0.9) * (1 - ease((t - 8.4) / 1.2)); });
  update.push((t) => { se.visible = t > 109.3; });
  christmasDecor(g, update, parts);
  return { group: g, update: (t) => update.forEach((f) => f(t)), parts };
}

// ---------- Version 7 round 2: Christmas dressing (garlands, fairy lights, stockings, candles, gnomes, paper stars, cards, advent calendar) ----------
function snowflakeTex() { return canvasTex('f-flake', 128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 4; c.lineCap = 'round'; c.translate(64, 64); for (let i = 0; i < 6; i++) { c.rotate(PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -54); c.moveTo(0, -30); c.lineTo(-14, -42); c.moveTo(0, -30); c.lineTo(14, -42); c.moveTo(0, -16); c.lineTo(-9, -24); c.moveTo(0, -16); c.lineTo(9, -24); c.stroke(); } }); }
function adventTex() { return canvasTex('f-advent', 256, 384, (c, w, h) => { c.fillStyle = '#7A2A2E'; c.fillRect(0, 0, w, h); const cols = ['#E8C468', '#F6F1E7', '#3E7F58', '#C9303A']; let n = 1; for (let r = 0; r < 6; r++) for (let q = 0; q < 4; q++) { const x = 12 + q * 60, y = 14 + r * 60; c.fillStyle = cols[(r + q) % 4]; c.fillRect(x, y, 52, 52); c.fillStyle = '#3A1A1C'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n++), x + 26, y + 28); } }); }
function cardTex(i) { return canvasTex('f-card' + i, 64, 90, (c, w, h) => { c.fillStyle = ['#F6F1E7', '#C9303A', '#3E7F58', '#F6F1E7'][i % 4]; c.fillRect(0, 0, w, h); c.fillStyle = ['#C9303A', '#F6F1E7', '#F6F1E7', '#3E7F58'][i % 4]; if (i % 2) { c.beginPath(); c.moveTo(32, 14); c.lineTo(52, 62); c.lineTo(12, 62); c.closePath(); c.fill(); } else { c.beginPath(); c.arc(32, 40, 18, 0, 7); c.fill(); } c.fillStyle = '#E8C468'; c.fillRect(28, 6, 8, 8); }); }
function paperStar(R = 0.13) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#FFF1C8', emissive: '#FFC066', emissiveIntensity: 0.9, roughness: 0.9 }); const ico = new THREE.IcosahedronGeometry(1, 0); const dirs = []; const pos = ico.attributes.position; const seen = new Set();
  for (let i = 0; i < pos.count; i++) { const v = V(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize(); const k = v.toArray().map((q) => q.toFixed(3)).join(','); if (!seen.has(k)) { seen.add(k); dirs.push(v); } }
  for (let i = 0; i < pos.count; i += 3) { const v = V(pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2), pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2), pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)).normalize(); dirs.push(v); }
  for (const d of dirs) { const c = new THREE.Mesh(new THREE.ConeGeometry(R * 0.3, R * 1.1, 4), m); c.position.copy(d).multiplyScalar(R * 0.75); c.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(c); }
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.55, 14, 10), m)); const h = halo('#FFC879', R * 7, 0.45); g.add(h); g.userData.halo = h; return g;
}
function stocking(c, trim) { const g = new THREE.Group(); const m = velvet(c); g.add(at(box(0.11, 0.2, 0.04, m, 0.02), 0, 0, 0)); const foot = at(box(0.17, 0.09, 0.04, m, 0.035), 0.03, -0.12, 0); g.add(foot); g.add(at(box(0.13, 0.05, 0.05, velvet(trim), 0.02), 0, 0.11, 0)); g.add(at(ball(0.014, gloss('#E8C468')), 0, 0.14, 0.03)); return g; }
function tomte(h = 0.2, hat = '#C9303A') { const g = new THREE.Group(); g.add(at(cyl(0.05, 0.06, h * 0.6, velvet('#7A8C70'), 14), 0, h * 0.3, 0), at(ball(0.04, std('#F2C8A0')), 0, h * 0.64, 0.01), at(mesh(new THREE.ConeGeometry(0.05, h * 0.55, 14), velvet(hat)), 0, h * 0.95, 0), at(ball(0.048, velvet('#F6F1E7'), 1, 0.9, 0.7), 0, h * 0.56, 0.04)); g.children.at(-2).rotation.z = 0.15; return g; }
function christmasDecor(g, update, parts) {
  const { x0, x1, z0, z1 } = HOUSE; const warm = '#FFC66E'; const bulbs = [];
  const fairy = (pts, n, phase = 0) => { const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); g.add(quiet(tube(pts, 0.004, std('#23301F'), 60)));
    for (let i = 0; i < n; i++) { const p = curve.getPoint((i + 0.5) / n); const c = ['#FFC66E', '#FF7A5A', '#FFE9A8', '#7FD39A'][i % 4]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); b.position.copy(p); const h = halo(c, 0.16, 0.75); h.position.copy(p); g.add(quiet(b), h); bulbs.push({ h, k: phase + i * 1.7 }); } };
  // fairy lights across the room under the beams, and along the walls
  fairy([[x0 + 0.1, 2.28, -1.9], [-1.4, 2.12, -1.0], [-0.2, 2.2, 0.2], [1.2, 2.1, 1.0], [x1 - 0.1, 2.3, 1.9]], 34, 0);
  fairy([[x0 + 0.1, 2.3, 1.9], [-1.2, 2.14, 1.2], [0.2, 2.22, 0.3], [1.6, 2.12, -0.7], [x1 - 0.1, 2.3, -1.9]], 34, 3);
  fairy([[x0 + 0.05, 2.2, -1.6], [x0 + 0.05, 2.05, -0.4], [x0 + 0.05, 2.2, 0.8], [x0 + 0.05, 2.05, 1.9]], 22, 5);
  fairy([[x0 + 0.1, 2.28, z1 - 0.05], [0.4, 2.1, z1 - 0.05], [x1 - 0.1, 2.28, z1 - 0.05]], 26, 8);
  // fir garlands with berries and bows over the windows, along the south wall and over the door
  const gl = (pts, flick) => { const a = garland(pts, flick); g.add(a); };
  gl([[-0.6, 2.1, z0 + 0.05], [-0.15, 1.98, z0 + 0.07], [0.2, 2.06, z0 + 0.07], [0.55, 1.98, z0 + 0.07], [0.95, 2.1, z0 + 0.05]], true);
  gl([[x0 + 0.05, 2.03, -0.9], [x0 + 0.07, 1.93, -0.55], [x0 + 0.07, 2.0, -0.35], [x0 + 0.07, 1.93, -0.15], [x0 + 0.05, 2.03, 0.15]], true);
  gl([[-0.2, 1.3, z1 - 0.05], [0.4, 1.18, z1 - 0.08], [1.0, 1.3, z1 - 0.05]], false);
  gl([[x1 - 0.05, 2.12, -0.3], [x1 - 0.07, 2.02, 0.5], [x1 - 0.05, 2.12, 1.3]], true);
  for (const [x, y, z] of [[-0.62, 2.08, z0 + 0.08], [0.98, 2.08, z0 + 0.08], [0.2, 2.0, z0 + 0.09]]) { const b = new THREE.Group(); b.add(at(torus(0.04, 0.014, velvet('#C9303A')), -0.04, 0, 0), at(torus(0.04, 0.014, velvet('#C9303A')), 0.04, 0, 0), at(ball(0.022, velvet('#B02A33')), 0, 0, 0)); b.position.set(x, y, z); g.add(quiet(b)); }
  // paper stars hanging from the beams
  for (const [x, y, z, R] of [[-1.6, 2.0, 0.7, 0.13], [1.6, 2.02, -0.3, 0.15], [0.0, 2.05, -1.2, 0.11], [-1.6, 2.04, -1.4, 0.1], [1.6, 2.06, 1.4, 0.12]]) { const st = paperStar(R); st.position.set(x, y, z); g.add(st); g.add(quiet(at(cyl(0.003, 0.003, 2.5 - y - 0.05, std('#E8DCC4'), 5), x, (2.5 + y) / 2 - 0.02, z))); update.push((t) => { st.rotation.y = t * 0.15 + x; st.userData.halo.material.opacity = 0.4 + 0.1 * sin(t * 1.3 + x * 3); }); }
  // stocking rail on the west wall, five stockings
  const rail = at(box(0.05, 0.05, 1.5, std('#8A5E36'), 0.01), x0 + 0.04, 1.62, 1.15); g.add(quiet(rail)); [['#C9303A', '#F6F1E7'], ['#3E7F58', '#F6F1E7'], ['#F6F1E7', '#C9303A'], ['#C9303A', '#F6F1E7'], ['#3E7F58', '#E8C468']].forEach(([c, tr], i) => { const s = stocking(c, tr); s.position.set(x0 + 0.09, 1.5, 0.55 + i * 0.3); s.rotation.y = PI / 2; g.add(quiet(s)); update.push((t) => { s.rotation.x = 0.05 * sin(t * 1.1 + i * 1.3); }); });
  // advent calendar and a string of cards on the north wall
  const adv = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.62), new THREE.MeshStandardMaterial({ map: adventTex(), roughness: 0.8 })); adv.position.set(1.55, 1.45, z0 + 0.012); g.add(quiet(adv)); g.add(quiet(at(box(0.46, 0.66, 0.015, std('#8A5E36'), 0.005), 1.55, 1.45, z0 + 0.005)));
  g.add(quiet(tube([[-2.3, 1.78, z0 + 0.03], [-1.8, 1.7, z0 + 0.03], [-1.3, 1.76, z0 + 0.03], [-0.85, 1.72, z0 + 0.03]], 0.003, std('#C8B79A'), 30)));
  for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.14), new THREE.MeshStandardMaterial({ map: cardTex(i), roughness: 0.8 })); const k = i / 5; q.position.set(-2.25 + k * 1.38, 1.62 - 0.04 * sin(k * PI), z0 + 0.015); q.rotation.z = (i % 2 ? 1 : -1) * 0.08; g.add(quiet(q)); }
  // paper snowflakes on the panes
  const fl = snowflakeTex(); for (const [x, y, z, r, ry] of [[-0.1, 1.55, z0 - 0.098, 0.15, 0], [0.55, 1.9, z0 - 0.098, 0.12, 0], [0.2, 1.2, z0 - 0.098, 0.1, 0], [x0 - 0.098, 1.6, -0.5, 0.13, PI / 2], [x0 - 0.098, 1.25, -0.2, 0.09, PI / 2]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: fl, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.85 })); q.position.set(x, y, z); q.rotation.y = ry + (ry ? PI : 0); q.renderOrder = 6; g.add(q); }
  // sill candles, poinsettias, gnomes
  const flames = []; const candle = (x, y, z, h = 0.14) => { g.add(quiet(at(cyl(0.017, 0.017, h, std('#F6F1E7'), 10), x, y + h / 2, z))); const f = halo('#FFC060', 0.09, 0.95); f.position.set(x, y + h + 0.025, z); g.add(f); const f2 = halo('#FFE9A8', 0.28, 0.35); f2.position.set(x, y + h + 0.03, z); g.add(f2); flames.push({ f, f2, k: x * 7 + z * 3 }); };
  const sillY = 0.755 + 0.025, sillZ = z0 + 0.08; for (const x of [-0.3, 0.7]) candle(x, sillY, sillZ + 0.05); const p1 = poinsettia(); p1.scale.setScalar(0.7); p1.position.set(0.2, sillY - 0.02, sillZ + 0.06); g.add(quiet(p1)); const t1 = tomte(0.2); t1.position.set(0.95, sillY, sillZ + 0.07); g.add(quiet(t1));
  const wy = 0.93 + 0.025; candle(x0 + 0.1, wy, -0.55); candle(x0 + 0.1, wy, -0.15); const t2 = tomte(0.18, '#3E7F58'); t2.position.set(x0 + 0.1, wy, -0.35); g.add(quiet(t2));
  const dz = z1 - 0.23; for (const x of [-0.1, 0.9]) candle(x, 0.925, dz, 0.16); const p2 = poinsettia(); p2.scale.setScalar(0.8); p2.position.set(0.4, 0.92, dz); g.add(quiet(p2)); const t3 = tomte(0.24); t3.position.set(1.05, 0.92, dz + 0.02); t3.rotation.y = PI; g.add(quiet(t3)); const t4 = tomte(0.2, '#C9303A'); t4.position.set(-0.3, 0.92, dz + 0.02); t4.rotation.y = PI; g.add(quiet(t4));
  // a gingerbread house on the dresser
  { const gb = new THREE.Group(); const dough = std('#B5733A', { roughness: 0.8 }); gb.add(at(box(0.18, 0.1, 0.13, dough, 0.01), 0, 0.05, 0)); const roof = at(mesh(new THREE.ConeGeometry(0.13, 0.08, 4), std('#F6F1E7')), 0, 0.14, 0); roof.rotation.y = PI / 4; roof.scale.set(1, 1, 0.75); gb.add(roof); gb.add(at(box(0.03, 0.05, 0.005, std('#E8C468'), 0.001), 0, 0.03, 0.068)); for (let i = 0; i < 4; i++) gb.add(at(ball(0.008, gloss(['#C9303A', '#3E7F58'][i % 2])), -0.06 + i * 0.04, 0.1, 0.066)); gb.position.set(0.65, 0.925, dz); gb.rotation.y = PI; g.add(quiet(gb)); }
  // red felt skirt and extra presents under the tree
  { const sk = at(mesh(new THREE.CircleGeometry(0.56, 40), velvet('#B02A33')), TREE.x, 0.017, TREE.z); sk.rotation.x = -PI / 2; sk.castShadow = false; g.add(sk); const rim = at(torus(0.56, 0.012, velvet('#F6F1E7')), TREE.x, 0.02, TREE.z); rim.rotation.x = PI / 2; g.add(quiet(rim));
    for (const [x, z, s, c, r, ry] of [[TREE.x + 0.62, TREE.z + 0.3, 0.2, '#F6F1E7', '#C9303A', 0.5], [TREE.x + 0.38, TREE.z + 0.62, 0.16, '#3E7F58', '#E8C468', -0.2], [TREE.x - 0.6, TREE.z - 0.35, 0.22, '#C9303A', '#F6F1E7', 0.9], [TREE.x + 0.75, TREE.z - 0.15, 0.17, '#E8C468', '#3E7F58', 0.3]]) { const q = gift(s, c, r); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); } }
  update.push((t) => { for (const b of bulbs) b.h.material.opacity = 0.62 + 0.3 * sin(t * 2.1 + b.k); for (const f of flames) { const k = 0.85 + 0.15 * sin(t * 9 + f.k) * sin(t * 3.3 + f.k * 2); f.f.scale.set(0.07 * k, 0.1 * k, 1); f.f2.material.opacity = 0.3 * k; } });
}

export function livingRoom() { return farmhouse(); }
function livingRoomV6() {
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
