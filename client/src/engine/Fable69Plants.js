// Episode 69 v2 (user feedback V1, sections 2-3): natural plant building blocks for the Week Flower Bed and the garden borders.
// Curved tube stems, folded leaf blades with a midrib curl, closed buds with sepals, layered cupped petals (two rings) with a detailed centre,
// lumpy shrubs (no perfect spheres), small roses. Static plants are merged per material (a Bucket) so the garden stays cheap to draw.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, max, min, sqrt } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function rnd(seed) { let s = Math.floor(seed) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const clean = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); if (!n.attributes.normal) n.computeVertexNormals(); return n; };

/** a leaf blade along +x from the origin: length L, width W, the tip curls down (curl), the halves fold up along the midrib (fold) */
export function leafGeo(L, W, curl = 0.25, fold = 0.3, tipRound = 0) {
  const nu = 9, nv = 4; const pos = []; const idx = [];
  for (let i = 0; i <= nu; i++) { const u = i / nu; const w = W * 0.5 * (tipRound ? sqrt(max(0, sin(PI * min(1, u * 0.98)))) : sin(PI * u)) * (1 - 0.2 * u);
    for (let j = 0; j <= nv; j++) { const v = (j / nv) * 2 - 1; pos.push(L * u, -curl * L * u * u + fold * abs(v) * w * 0.8, v * w); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a petal along +y from the centre: rounded tip, cupped (its edges rise toward +z) */
export function petalGeo(L, W, cup = 0.35) {
  const nu = 8, nv = 4; const pos = []; const idx = [];
  for (let i = 0; i <= nu; i++) { const u = i / nu; const w = W * 0.5 * sqrt(max(0, sin(PI * (0.08 + 0.9 * u)))) * (0.55 + 0.6 * u * (1 - u) * 2);
    for (let j = 0; j <= nv; j++) { const v = (j / nv) * 2 - 1; pos.push(v * w, L * u, cup * w * v * v + 0.12 * L * u * u); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a stem curve from the origin to (dx, h, dz) with a gentle S bend */
export function stemCurve(h, dx = 0, dz = 0, bend = 0.04, ph = 0) {
  const pts = []; for (let i = 0; i <= 4; i++) { const u = i / 4; pts.push(V(dx * u * u + bend * sin(PI * u + ph) * 0.6, h * u, dz * u * u + bend * cos(PI * u * 0.8 + ph) * 0.35 - bend * 0.35)); }
  return new THREE.CatmullRomCurve3(pts);
}
export const tubeGeo = (curve, r0, r1 = r0 * 0.7, seg = 12, rs = 5) => { const g = new THREE.TubeGeometry(curve, seg, r0, rs, false); const P = g.attributes.position; // taper toward the tip
  const c = new THREE.Vector3(); for (let i = 0; i <= seg; i++) { const u = i / seg; const p = curve.getPointAt(u); const k = (r0 + (r1 - r0) * u) / r0; for (let j = 0; j <= rs; j++) { const n = i * (rs + 1) + j; c.fromBufferAttribute(P, n).sub(p).multiplyScalar(k).add(p); P.setXYZ(n, c.x, c.y, c.z); } } g.computeVertexNormals(); return g; };

/** materials shared by every plant */
const MATS = {};
export const plantMat = (c, o = {}) => (MATS[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, side: THREE.DoubleSide, ...o }));
export const LEAF = '#4E9E3E', LEAF2 = '#62B04A', LEAF3 = '#3F8A38', STEM = '#4C9038';

/** the HERO plant of one day (animated by Fable69Props): returns { pl, fl, bud, petals, cen, leaves, petalPivots } with the same roles as v1, so the bloom timing and motion stay.
 *  pl at the soil, the stem curves up to fl (bloom centre 0.22 m above the soil), petals (group) scales 0.01 -> 1 as the bloom opens, the pivots unfurl. */
export function heroPlant(color, seed, centreC = '#F4D44A') {
  const R = rnd(seed * 97 + 13); const pl = new THREE.Group(); const H = 0.22;
  const curve = stemCurve(H, 0, 0.012, 0.018 + 0.01 * R(), R() * 3);
  const stem = new THREE.Mesh(tubeGeo(curve, 0.0075, 0.0055), plantMat(STEM, { side: THREE.FrontSide })); stem.castShadow = true; pl.add(stem);
  // the soil collar round the base (the stem visibly goes INTO the soil; roots implied)
  const collar = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 6, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#4A3424', roughness: 1 })); collar.scale.set(1, 0.28, 1); pl.add(collar);
  // leaves: a base rosette of three, two on the stem (attached at the stem, alternating sides)
  const leaves = []; const lm = plantMat(LEAF), lm2 = plantMat(LEAF2);
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + R() * 0.5; const lf = new THREE.Mesh(leafGeo(0.075 + 0.015 * R(), 0.034, 0.5, 0.25), k % 2 ? lm : lm2); lf.position.set(0, 0.008, 0); lf.rotation.set(0, a, 0.25); lf.castShadow = true; pl.add(lf); }
  for (const [u, s] of [[0.32, 1], [0.55, -1]]) { const p = curve.getPointAt(u); const lf = new THREE.Mesh(leafGeo(0.07, 0.03, 0.35, 0.3), s > 0 ? lm : lm2); lf.position.copy(p); lf.rotation.set(0, s > 0 ? 0.3 : PI - 0.3, 0.55); lf.castShadow = true; pl.add(lf); leaves.push(lf); }
  const top = curve.getPointAt(1); const fl = new THREE.Group(); fl.position.copy(top); pl.add(fl);
  // the closed bud: a teardrop of the day's colour in a cup of green sepals
  const bud = new THREE.Group(); fl.add(bud);
  { const prof = []; for (let i = 0; i <= 10; i++) { const u = i / 10; prof.push(new THREE.Vector2(0.026 * sin(PI * min(1, u * 1.05)) * (1 - 0.35 * u), -0.022 + 0.07 * u)); }
    const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.6 })); b.castShadow = true; bud.add(b);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(leafGeo(0.034, 0.016, -0.2, 0.2), plantMat(LEAF3)); sp.rotation.set(0, k * 2 * PI / 5, 1.15); sp.position.y = -0.018; bud.add(sp); } }
  // the bloom: two rings of cupped petals facing the lens (+z, tipped up 10 deg), a centre disc with a dome and stamen dots
  const petals = new THREE.Group(); petals.rotation.x = -0.18; fl.add(petals); const pm = plantMat(color, { roughness: 0.6 });
  const pm2 = plantMat('#' + new THREE.Color(color).lerp(new THREE.Color('#FFFFFF'), color.toUpperCase() === '#FFFFFF' ? 0 : 0.22).getHexString(), { roughness: 0.6 });
  const petalPivots = [];
  for (const [n, L, W, z, off, m, cup] of [[8, 0.075, 0.05, 0, 0, pm, 0.5], [6, 0.05, 0.04, 0.008, PI / 6, pm2, 0.7]]) for (let k = 0; k < n; k++) {
    const pv = new THREE.Group(); pv.rotation.z = off + k * 2 * PI / n; pv.position.z = z; petals.add(pv); const tilt = new THREE.Group(); pv.add(tilt);
    const p = new THREE.Mesh(petalGeo(L, W, 0.4), m); p.castShadow = true; tilt.add(p); tilt.rotation.x = cup; tilt.userData.open = cup; petalPivots.push(tilt); }
  const cen = new THREE.Group(); petals.add(cen); cen.position.z = 0.012;
  { const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.01, 18), new THREE.MeshStandardMaterial({ color: centreC, roughness: 0.8 })); disc.rotation.x = PI / 2; cen.add(disc);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 8), new THREE.MeshStandardMaterial({ color: '#' + new THREE.Color(centreC).multiplyScalar(0.82).getHexString(), roughness: 0.9 })); dome.scale.set(1, 1, 0.55); dome.position.z = 0.005; cen.add(dome);
    const dots = []; for (let k = 0; k < 12; k++) { const a = k * 2.399, r = 0.006 + 0.009 * ((k * 7) % 12) / 12; const d = new THREE.SphereGeometry(0.0022, 5, 4); d.translate(r * cos(a), r * sin(a), 0.009); dots.push(clean(d)); }
    cen.add(new THREE.Mesh(mergeGeometries(dots), new THREE.MeshStandardMaterial({ color: '#B87A1E', roughness: 0.9 }))); }
  return { pl, fl, bud, petals, cen, leaves, petalPivots, stemTop: top };
}

/** a bucket of static plant geometry, merged per material at finish() */
export class Bucket {
  constructor() { this.parts = {}; }
  add(key, geo, m4) { const g = clean(geo.clone()); if (m4) g.applyMatrix4(m4); (this.parts[key] ||= []).push(g); }
  finish(parent, name = 'plants') { const out = []; for (const [key, list] of Object.entries(this.parts)) { const [c, kind] = key.split('|'); const m = new THREE.Mesh(mergeGeometries(list), kind === 'solid' ? new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }) : plantMat(c)); m.name = `${name}_${c}`; m.castShadow = true; m.receiveShadow = true; parent.add(m); out.push(m); } return out; }
}
const M4 = () => new THREE.Matrix4();
const place = (x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => M4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(s, s, s));

/** a static garden flower at (x, ground y, z): curved stem of height h, 2-3 attached leaves, a head of n cupped petals facing outward (dir: heading radians), centre */
export function addFlower(B, x, y, z, h, color, seed, o = {}) {
  const R = rnd(seed); const dir = o.dir ?? R() * PI * 2; const curve = stemCurve(h, 0.03 * sin(dir), 0.03 * cos(dir), 0.02, R() * 3);
  B.add(STEM, tubeGeo(curve, 0.005, 0.0035, 8, 4), place(x, y, z));
  for (const [u, s] of [[0.15, 1], [0.38, -1], [0.62, 1]].slice(0, o.leaves ?? 3)) { const p = curve.getPointAt(u); B.add(u < 0.3 ? LEAF2 : LEAF, leafGeo(0.06 + 0.02 * R(), 0.026, 0.35, 0.3), place(x + p.x, y + p.y, z + p.z, dir + (s > 0 ? 0.6 : PI - 0.6) + R() * 0.4, 0, 0.5)); }
  const top = curve.getPointAt(1); const n = o.petals ?? 6; const L = o.L ?? 0.045; const head = M4().compose(V(x + top.x, y + top.y, z + top.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.6 - 0.3 * R(), dir, 0, 'YXZ')), V(1, 1, 1));
  for (let k = 0; k < n; k++) { const pm = M4().makeRotationZ(k * 2 * PI / n + R() * 0.2).multiply(M4().makeRotationX(0.55)); B.add(color, petalGeo(L, L * 0.75, 0.4), head.clone().multiply(pm)); }
  const c = new THREE.SphereGeometry(L * 0.28, 8, 6); c.scale(1, 1, 0.6); B.add(o.centre || '#E8B830', c, head.clone().multiply(M4().makeTranslation(0, 0, L * 0.12)));
}
/** a small rose head (three nested cups of petals) */
export function addRose(B, x, y, z, s, color, seed, ry = 0) {
  const R = rnd(seed); const base = place(x, y, z, ry, -0.4, 0, s);
  for (const [n, L, open, dz] of [[5, 0.05, 0.95, 0], [5, 0.04, 0.55, 0.004], [4, 0.03, 0.25, 0.008]]) for (let k = 0; k < n; k++) { const pm = M4().makeRotationZ(k * 2 * PI / n + R() + dz * 50).multiply(M4().makeRotationX(open)); B.add(color, petalGeo(L, L * 0.9, 0.55), base.clone().multiply(M4().makeTranslation(0, 0, dz)).multiply(pm)); }
  for (let k = 0; k < 3; k++) B.add(LEAF, leafGeo(0.05, 0.028, 0.3, 0.25), place(x, y - 0.03 * s, z, ry + k * 2.1 + R(), 0, 0.6, s));
}
/** a lumpy shrub: overlapping displaced blobs (never one perfect sphere), varied greens, optional dots of flowers */
export function addShrub(B, x, z, r, h, seed, o = {}) {
  const R = rnd(seed); const n = o.n ?? 7; const greens = o.greens || [LEAF3, LEAF, '#5A9A44', '#4A8A3C'];
  for (let i = 0; i < n; i++) { const a = R() * PI * 2, d = r * 0.55 * sqrt(R()); const rr = r * (0.42 + 0.3 * R()); const g = new THREE.IcosahedronGeometry(rr, 2); const P = g.attributes.position; const tmp = V();
    for (let k = 0; k < P.count; k++) { tmp.fromBufferAttribute(P, k); const nse = 1 + 0.16 * sin(tmp.x * 31 + seed + i) * sin(tmp.y * 27 + i * 2) + 0.08 * sin(tmp.z * 53 + i); tmp.multiplyScalar(nse); P.setXYZ(k, tmp.x, tmp.y * (h / r) * 0.85, tmp.z); }
    g.computeVertexNormals(); B.add(greens[i % greens.length] + '|solid', g, place(x + cos(a) * d, rr * (h / r) * 0.7 + R() * h * 0.25, z + sin(a) * d, R() * 6)); }
  if (o.flowers) for (let i = 0; i < o.flowers; i++) { const a = R() * PI * 2, u = R(); const px = x + cos(a) * r * 0.8 * u, pz = z + sin(a) * r * 0.8 * u, py = h * (0.55 + 0.4 * (1 - u)); if (o.roses) addRose(B, px, py, pz, 0.8, o.colors[i % o.colors.length], seed + i, a); else { for (let k = 0; k < 5; k++) { const pm = place(px, py, pz, a, -0.9, k * 2 * PI / 5); B.add(o.colors[i % o.colors.length], petalGeo(0.025, 0.02, 0.4), pm); } } }
}
