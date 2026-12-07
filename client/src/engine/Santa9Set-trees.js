// Santa9 trees: five species, every instance its own seed (height +-20%, radius +-15%, lean +-4 deg, snow 0.6-1.0, hue +-6%).
// All trees of one list are merged into three draw calls (foliage, trunks/branches, snow) through the batcher.
import * as THREE from 'three';
import { Batch, rnd, col, V } from './Santa9Set-batch.js';

const { PI, sin, cos, abs, min, max } = Math;
export const SPECIES = { T1: 'bough fir', T2: 'slim spruce', T3: 'birch', T4: 'Scots pine', T5: 'holly bush' };

/** hue shift of a CSS colour by +-6 % (hue) and a little lightness, seeded */
const nz = (x, y, z, s) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + s * 4.1) * 43758.5453; return v - Math.floor(v); };
function tint(hex, seed, amt = 0.06) { const c = col(hex); const hsl = {}; c.getHSL(hsl); c.setHSL((hsl.h + (rnd(seed, 3) - 0.5) * 2 * amt + 1) % 1, hsl.s, max(0, min(1, hsl.l * (0.94 + 0.12 * rnd(seed, 4))))); return `#${c.getHexString()}`; }

/** A drooping tier with a rounded, petal-scalloped rim (radius R, height h), periodic in the angle so there are no seams. */
function tierGeo(R, h, seed, seg = 32, droop = 0.18) {
  const rows = 5; const pos = [], idx = []; const N = 8 + (Math.floor(seed * 3) % 3); const ph = seed * 1.3;
  for (let j = 0; j <= rows; j++) {
    const k = j / rows; for (let i = 0; i < seg; i++) {
      const a = (i / seg) * PI * 2; const petal = Math.pow(abs(sin(a * N / 2 + ph)), 1.4); const lobe = 1 - 0.2 * k * k * (1 - petal) + 0.04 * sin(a * 3 + seed);
      const r = R * Math.pow(k, 0.85) * lobe; const y = h / 2 - h * k - droop * h * k * k * (0.45 + 0.9 * petal);
      pos.push(cos(a) * r, y, sin(a) * r);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const i2 = (i + 1) % seg; const p = j * seg + i, q = j * seg + i2, p2 = (j + 1) * seg + i, q2 = (j + 1) * seg + i2; idx.push(p, p2, q, q, p2, q2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const snowCapGeo = (R, h, seed) => tierGeo(R, h, seed + 9, 16, 0.12);

function addFir(B, p, { x, z, H, R, seed, snow, hue, lean, tiers, slim, base = '#27644E' }) {
  const rr = (i, k = 0) => rnd(i + seed * 7, k); const c0 = tint(base, seed, hue); const trunkH = H * 0.2;
  const rot = (i) => rr(i, 1) * PI * 2;
  // lean: shift the tier centres a little along a fixed direction with height (a lean of `lean` rad)
  const lx = sin(rr(1, 5) * PI * 2) * lean, lz = cos(rr(1, 5) * PI * 2) * lean;
  B.cyl('matte', '#5A3826', H * 0.03, H * 0.05, trunkH + 0.1, x + lx * 0.04 * H, (trunkH + 0.1) / 2, z + lz * 0.04 * H, 8, lz * 0.5, 0, -lx * 0.5);
  B.add(new THREE.ConeGeometry(R * (slim ? 0.5 : 0.45), H * 0.8, 10), 'matte', '#12372B', x + lx * H * 0.5, H * 0.55, z + lz * H * 0.5);
  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1); const y = H * (0.17 + 0.8 * k); const Ri = R * (1 - k * 0.86) * (slim ? 0.85 : 1) * (0.94 + 0.12 * rr(i, 2)); const hi = H * (slim ? 0.3 : 0.3) * (1 - k * 0.3);
    const g = tierGeo(Ri, hi, seed + i * 1.7, 32, slim ? 0.2 : 0.18); const cc = tint(base, seed + i, 0.015); const shade = 0.86 + 0.2 * k;
    const px = x + lx * y, pz = z + lz * y;
    B.addShaded(g, 'leaf', (qx, qy, qz) => { const t = col(cc).multiplyScalar(shade * (0.82 + 0.3 * ((qy - (y - hi / 2)) / hi + 0.2))); return t; }, px, y, pz, 0, rot(i), 0);
    if (snow > 0.05) B.add(snowCapGeo(Ri * 0.92, hi * 0.8 * (0.7 + 0.3 * snow), seed + i), 'snow', '#EAF1FF', px, y + hi * 0.1, pz, 0, rot(i), 0);
  }
  B.sph('snow', '#EAF1FF', H * 0.03 * snow, x + lx * H, H * 0.985, z + lz * H, 1, 1.4, 1, 8);
}

/** Birch: white curved trunk with dark dashes, bare snowy branches. Height 4-5.5 m. */
function addBirch(B, p, { x, z, H, R, seed, snow, lean }) {
  const rr = (i, k = 0) => rnd(i + seed * 5, k); const lx = sin(rr(1, 5) * PI * 2) * lean, lz = cos(rr(1, 5) * PI * 2) * lean; const seg = 7; const trunkR = 0.075 + 0.035 * rr(2, 1);
  const pts = []; for (let i = 0; i <= seg; i++) { const k = i / seg; pts.push(V(x + lx * H * k * k + sin(k * 5 + seed) * 0.05 * k, H * k, z + lz * H * k * k + cos(k * 4 + seed) * 0.05 * k)); }
  const curve = new THREE.CatmullRomCurve3(pts); const tg = new THREE.TubeGeometry(curve, 14, trunkR, 8, false);
  // tapered trunk: shrink radii toward the top and paint black dashes
  const tp = tg.attributes.position; const n = tp.count; for (let i = 0; i < n; i++) { const ring = Math.floor(i / 9); const k = ring / 14; const c = curve.getPointAt(min(1, k)); const dx = tp.getX(i) - c.x, dz = tp.getZ(i) - c.z; const s = 1 - 0.55 * k; tp.setX(i, c.x + dx * s); tp.setZ(i, c.z + dz * s); }
  B.addShaded(tg, 'matte', (qx, qy, qz, i) => { const ring = Math.floor(i / 9) % 15; const j = i % 9; const dash = rnd(ring * 3 + j, seed) > 0.8 && (ring % 2) === 0; return dash ? '#1E1B1A' : '#EDE8E0'; });
  // branches: thin tilted cylinders in the upper 70 %, each with a snow pad on top
  const nb = 9 + Math.round(rr(3, 2) * 3);
  for (let i = 0; i < nb; i++) {
    const k = 0.34 + 0.62 * (i / nb); const c = curve.getPointAt(k); const a = i * 2.39996 + rr(i, 3) * 0.6; const len = H * (0.14 + 0.15 * (1 - k) + 0.04 * rr(i, 4)); const up = 0.7 + 0.3 * rr(i, 6);
    const ex = c.x + cos(a) * len * 0.75, ey = c.y + len * 0.5 * up, ez = c.z + sin(a) * len * 0.75; const mid = V((c.x + ex) / 2, (c.y + ey) / 2, (c.z + ez) / 2); const d = V(ex - c.x, ey - c.y, ez - c.z); const L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
    B.cyl('matte', '#D9D2C6', 0.006, 0.018 * (1 - k * 0.4), L, mid.x, mid.y, mid.z, 5, e.x, e.y, e.z);
    if (snow > 0.05) B.add(new THREE.SphereGeometry(1, 6, 4), 'snow', '#EAF1FF', mid.x, mid.y + 0.02, mid.z, e.x, e.y, e.z, 0.032 * snow, L * 0.36 * snow, 0.032 * snow);
    // a twig fork near the tip
    const t2 = V(ex + cos(a + 0.7) * len * 0.22, ey + len * 0.16, ez + sin(a + 0.7) * len * 0.22); const m2 = V((ex + t2.x) / 2, (ey + t2.y) / 2, (ez + t2.z) / 2); const d2 = V(t2.x - ex, t2.y - ey, t2.z - ez); const q2 = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d2.clone().normalize()); const e2 = new THREE.Euler().setFromQuaternion(q2, 'YXZ');
    B.cyl('matte', '#CFC8BC', 0.003, 0.008, d2.length(), m2.x, m2.y, m2.z, 4, e2.x, e2.y, e2.z);
  }
  // snow collar at the foot
  B.sph('snow', '#EAF1FF', 0.2, x, 0.02, z, 1.3, 0.35, 1.3, 8);
}

/** Scots pine: orange-brown trunk to ~3 m, umbrella crown of 3-4 flat green clumps with snow on top. */
function addPine(B, p, { x, z, H, R, seed, snow, lean, hue }) {
  const rr = (i, k = 0) => rnd(i + seed * 3, k); const lx = sin(rr(1, 5) * PI * 2) * lean, lz = cos(rr(1, 5) * PI * 2) * lean; const th = H * 0.56;
  B.cyl('matte', tint('#9A5A3A', seed, hue), H * 0.018, H * 0.03, th, x + lx * th * 0.5, th / 2, z + lz * th * 0.5, 9, lz, 0, -lx);
  const top = V(x + lx * th, th, z + lz * th);
  const nClump = 4 + (rr(2, 2) > 0.5 ? 1 : 0);
  for (let i = 0; i < nClump; i++) {
    const a = i * 2.39996 + rr(i, 3); const off = i === 0 ? 0 : R * (0.35 + 0.25 * rr(i, 4)); const cx = top.x + cos(a) * off, cz = top.z + sin(a) * off, cy = top.y + H * (0.12 + 0.05 * i) + (i === 0 ? H * 0.12 : 0);
    const rx = R * (i === 0 ? 0.95 : 0.65 + 0.2 * rr(i, 5)), ry = H * (0.12 + 0.04 * rr(i, 6));
    // a branch from the trunk top to the clump
    const d = V(cx - top.x, cy - top.y - H * 0.06, cz - top.z); const L = d.length(); if (L > 0.05) { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); B.cyl('matte', '#8A4E30', H * 0.01, H * 0.016, L, (cx + top.x) / 2, (cy + top.y - H * 0.06) / 2, (cz + top.z) / 2, 6, e.x, e.y, e.z); }
    const g = new THREE.SphereGeometry(1, 16, 10); const pp = g.attributes.position; for (let j = 0; j < pp.count; j++) { const f = 1 + 0.14 * sin(pp.getX(j) * 7 + seed + i) * cos(pp.getZ(j) * 6 + i) + 0.05 * (nz(pp.getX(j), pp.getY(j), pp.getZ(j), seed + i) - 0.5); pp.setXYZ(j, pp.getX(j) * f, max(pp.getY(j), -0.35) * f, pp.getZ(j) * f); } g.computeVertexNormals();
    const base = tint('#2F5A3A', seed + i, hue);
    B.addShaded(g, 'leaf', (qx, qy) => col(base).multiplyScalar(0.72 + 0.45 * ((qy - (cy - ry)) / (2 * ry) + 0.1)), cx, cy, cz, 0, 0, 0, rx, ry, rx);
    if (snow > 0.05) B.add(new THREE.SphereGeometry(1, 12, 6, 0, PI * 2, 0, PI * 0.38), 'snow', '#EAF1FF', cx, cy + ry * 0.62, cz, 0, 0, 0, rx * 0.8 * snow, ry * 0.5 * snow, rx * 0.8 * snow);
  }
  B.sph('snow', '#EAF1FF', 0.22, x, 0.02, z, 1.2, 0.3, 1.2, 8);
}

/** Holly/juniper bush 0.8-1.3 m: overlapping dark green lumps, red berries, snow on top. */
function addHolly(B, p, { x, z, H, R, seed, snow, hue }) {
  const rr = (i, k = 0) => rnd(i + seed * 9, k); const n = 5 + Math.round(rr(1, 1) * 2);
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + rr(i, 2); const off = i === 0 ? 0 : R * (0.45 + 0.2 * rr(i, 3)); const rx = H * (i === 0 ? 0.62 : 0.4 + 0.12 * rr(i, 4)); const cx = x + cos(a) * off, cz = z + sin(a) * off, cy = rx * 0.62 + (i === 0 ? H * 0.08 : 0);
    const base = tint(i % 2 ? '#1F5B3A' : '#2A6B45', seed + i, hue); const g = new THREE.IcosahedronGeometry(1, 2); const pp = g.attributes.position; for (let j = 0; j < pp.count; j++) { const f = 1 + 0.12 * (nz(pp.getX(j), pp.getY(j), pp.getZ(j), seed + i) - 0.5) + 0.07 * sin(pp.getX(j) * 9 + seed); pp.setXYZ(j, pp.getX(j) * f, pp.getY(j) * f, pp.getZ(j) * f); } g.computeVertexNormals();
    B.addShaded(g, 'leaf', (qx, qy) => col(base).multiplyScalar(0.7 + 0.5 * (qy - (cy - rx)) / (2 * rx)), cx, cy, cz, 0, 0, 0, rx, rx * 0.85, rx);
    if (snow > 0.05) B.add(new THREE.SphereGeometry(1, 10, 5, 0, PI * 2, 0, PI * 0.35), 'snow', '#EAF1FF', cx, cy + rx * 0.58, cz, 0, 0, 0, rx * 0.72 * snow, rx * 0.4 * snow, rx * 0.72 * snow);
    for (let b = 0; b < 5; b++) { const ba = rr(i * 9 + b, 5) * PI * 2, bp = 0.15 + 0.5 * rr(i * 9 + b, 6); const dx = cos(ba) * sin(bp * 1.4) * rx, dy = cos(bp * 1.4) * rx * 0.85, dz = sin(ba) * sin(bp * 1.4) * rx; B.sph('glossy', '#D62839', 0.022, cx + dx * 1.02, cy + dy * 1.02, cz + dz * 1.02, 1, 1, 1, 6); }
  }
}

/** Build one batch for a list of tree specs { sp:'T1'.., x, z, h?, r?, seed, snow? } -> { group, list (with final size/pos) }. */
export function buildTrees(list, name = 'trees', { shadow = true } = {}) {
  const B = new Batch(name, { shadow }); const out = [];
  for (const t of list) {
    const s = t.seed; const hk = 0.8 + 0.4 * rnd(s, 1), rk = 0.85 + 0.3 * rnd(s, 2);
    const o = { ...t, H: (t.h ?? 2.4) * hk, R: (t.r ?? 0.7) * rk, lean: (rnd(s, 3) - 0.5) * 2 * (4 * PI / 180), snow: 0.6 + 0.4 * rnd(s, 4), hue: 0.06 * (rnd(s, 5) * 2 - 1) * 0.5 + 0.03 };
    o.hue = 0.06;
    if (t.sp === 'T1') addFir(B, null, { ...o, tiers: 7, slim: false, base: '#27644E' });
    else if (t.sp === 'T2') { o.R = o.H * 0.15 * (0.85 + 0.3 * rnd(s, 2)); addFir(B, null, { ...o, tiers: 9, slim: true, base: '#24483F' }); o.rGround = o.R; }
    else if (t.sp === 'T3') { o.H = (t.h ?? (4 + 1.5 * rnd(s, 6))); addBirch(B, null, o); o.R = 0.9; }
    else if (t.sp === 'T4') { o.H = t.h ?? (4.2 + 1.2 * rnd(s, 6)); o.R = o.H * 0.3; addPine(B, null, o); }
    else { o.H = t.h ?? (0.8 + 0.5 * rnd(s, 6)); o.R = o.H * 0.55; addHolly(B, null, o); }
    out.push({ sp: t.sp, x: t.x, z: t.z, H: o.H, R: o.R, seed: s, snow: o.snow, lean: o.lean, hk, rk });
  }
  return { group: B.build({ shadow }), list: out };
}
