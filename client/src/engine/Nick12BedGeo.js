// Ep 52 v5 (Nick12): soft-goods geometry for the four bedrooms (quilts, pillows, tulle, curtains, rugs). Pure functions: no scene access.
// Bed-local axes: x across the bed, y up, z along the bed (head toward -z, foot toward +z).
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, min, max, hypot, pow, sign, sqrt } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const sstep = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const ramp = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

/**
 * A quilted cover: a heightfield of square puffs (cell metres, grooves between them) that rolls over the mattress edge at the sides and the foot
 * and hangs down in a soft skirt. Peak of every puff is exactly top - 0.003 (so the child's own blanket lies on top without poking through);
 * the grooves are `puff` lower. Domain: x in -a..a, z in zc..z1 (head edge .. foot edge). uv = metres / 0.64 (the canvas covers 4 x 4 cells).
 */
export function quiltGeo({ a, zc, z1, top, puff = 0.03, cell = 0.16, off = 0.08, r = 0.055, drop = 0.2, roundness = 0.55, nx = 30, nz = 34 }) {
  const E = PI * r / 2 + drop;
  const ext = (n) => ramp(E, 0, n);
  const xs = [...ext(9).map((d) => -(a + d)), ...ramp(-a, a, nx).slice(1, -1), ...ext(9).reverse().map((d) => a + d)];
  const zs = [...ramp(zc, z1, nz), ...ext(9).reverse().slice(1).map((d) => z1 + d)];
  const NX = xs.length; const NZ = zs.length;
  const pos = new Float32Array(NX * NZ * 3); const uv = new Float32Array(NX * NZ * 2); const idx = [];
  const bump = (c) => { const f = c - Math.floor(c); const s = sin(PI * f); return pow(s, roundness); };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = xs[i]; const z = zs[j]; const dx = max(0, abs(x) - a); const dz = max(0, z - z1); const d = hypot(dx, dz);
    let e = 0; let dr = 0;
    if (d > 0) { if (d < PI * r / 2) { e = r * sin(d / r); dr = r * (1 - cos(d / r)); } else { e = r + 0.1 * (d - PI * r / 2); dr = r + (d - PI * r / 2); } }
    const bx = clamp(x, -a, a); const bz = clamp(z, zc, z1);
    const px = bx + (d > 0 ? sign(x) * (dx / d) * e : 0); const pz = bz + (d > 0 ? (dz / d) * e : 0);
    // puff height: squares with grooves, fading on the head edge and in the skirt
    let h = bump((bx + off) / cell) * bump((bz + off) / cell);
    h *= 1 - sstep(0, 0.09, d); h = 1 - (1 - h) * (1 - 0.0);
    const headFade = sstep(zc, zc + 0.05, z); // the head edge dips to the cuff
    const y = top - 0.003 - puff * (1 - h) - dr - (1 - headFade) * 0.012;
    const o = (j * NX + i) * 3; pos[o] = px; pos[o + 1] = y; pos[o + 2] = pz;
    uv[(j * NX + i) * 2] = (x + off) / 0.64; uv[(j * NX + i) * 2 + 1] = (z + off) / 0.64;
  }
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a0 = j * NX + i; const b = a0 + 1; const c = a0 + NX; const d = c + 1; idx.push(a0, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** a soft pillow (rounded square, pinched corners, a dimple): w across, d deep, t thickness (full) */
export function pillowGeo(w, d, t, e = 0.62) {
  let g = new THREE.SphereGeometry(1, 28, 18); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position; const sp = (v, k) => sign(v) * pow(abs(v), k);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i);
    const X = sp(x, e); const Z = sp(z, e); let Y = sp(y, 0.85);
    Y *= 0.62 + 0.38 * (1 - pow(abs(X), 3)) * (1 - pow(abs(Z), 3)); // thin edges, plump middle
    if (y > 0) Y *= 1 - 0.1 * Math.exp(-(X * X + Z * Z) * 7);       // dimple on top
    p.setXYZ(i, X * w / 2, Y * t / 2, Z * d / 2);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)); g.computeVertexNormals();
  return g;
}

/** a hanging sheet with soft vertical folds: w wide, h tall, centred at x 0, top at y 0 (hangs down), folds = number of waves; gather 0..1 narrows the middle (tie-back) */
export function clothGeo(w, h, folds = 4, amp = 0.025, gather = 0, nx = 20, ny = 22, tieAt = 0.45) {
  const pos = new Float32Array((nx + 1) * (ny + 1) * 3); const uv = new Float32Array((nx + 1) * (ny + 1) * 2); const idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx - 0.5; const v = j / ny; const k = 1 - gather * Math.exp(-pow((v - tieAt) / 0.09, 2));
    const o = (j * (nx + 1) + i) * 3; pos[o] = u * w * k; pos[o + 1] = -v * h; pos[o + 2] = amp * sin(u * folds * 2 * PI) * (0.4 + 0.6 * v) * (1 + gather * 0.6 * Math.exp(-pow((v - tieAt) / 0.14, 2)));
    uv[(j * (nx + 1) + i) * 2] = i / nx; uv[(j * (nx + 1) + i) * 2 + 1] = 1 - v;
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** a scalloped round rug outline (bumps = number of scallops), radius r, scallop depth s */
export function scallopShape(rx, rz, bumps, s) {
  const sh = new THREE.Shape(); const n = bumps * 10;
  for (let i = 0; i <= n; i++) { const a = i / n * PI * 2; const k = 1 - s * (0.5 - 0.5 * cos(a * bumps)); const x = cos(a) * rx * k; const y = sin(a) * rz * k; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }
  return sh;
}
export function ellipseShape(rx, rz) { const sh = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * PI * 2; const x = cos(a) * rx; const y = sin(a) * rz; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } return sh; }
/** rounded-rectangle shape centred at 0 */
export function roundRectShape(w, h, r) {
  const s = new THREE.Shape(); const x0 = -w / 2; const x1 = w / 2; const y0 = -h / 2; const y1 = h / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}
/** a bed headboard outline: width w, base y0, shoulder height ys, crest height yt; style 'arch' | 'scallop' | 'round' | 'seat' */
export function headShape(w, y0, ys, yt, style = 'arch', n = 3) {
  const s = new THREE.Shape(); const h = w / 2;
  s.moveTo(-h, y0); s.lineTo(h, y0); s.lineTo(h, ys - 0.06); s.quadraticCurveTo(h, ys, h - 0.06, ys + 0.01);
  if (style === 'arch') { for (let i = 0; i <= 24; i++) { const u = i / 24; const x = (h - 0.06) * (1 - 2 * u); const y = ys + (yt - ys) * (1 - pow(abs(1 - 2 * u), 2.4)); s.lineTo(x, y); } }
  else if (style === 'scallop') { const m = n * 2 + 1; for (let i = 0; i <= m * 8; i++) { const u = i / (m * 8); const x = (h - 0.06) * (1 - 2 * u); const y = ys + (yt - ys) * (0.68 + 0.32 * abs(sin(u * m * PI))) * (1 - pow(abs(1 - 2 * u), 3) * 0.4); s.lineTo(x, y); } }
  else if (style === 'seat') { s.lineTo(h - 0.08, yt - 0.18); s.quadraticCurveTo(h - 0.1, yt, h - 0.26, yt); s.lineTo(-h + 0.26, yt); s.quadraticCurveTo(-h + 0.1, yt, -h + 0.08, yt - 0.18); s.lineTo(-h + 0.06, ys + 0.01); }
  else { for (let i = 0; i <= 24; i++) { const a = PI * i / 24; s.lineTo((h - 0.06) * cos(a), ys + (yt - ys) * sin(a)); } }
  s.lineTo(-h + 0.06, ys + 0.01); s.quadraticCurveTo(-h, ys, -h, ys - 0.06); s.lineTo(-h, y0); return s;
}
export const bevelOpts = (depth, b = 0.014, seg = 2, curve = 10) => ({ depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: curve });
