// Episode 51 v2 CROWD: headwear that is FITTED to the head. Pure geometry helpers for TwelveCrowd2.js (head-local space, metres; the caller adds the head pivot offset).
// Every hat/bonnet/headscarf/beret dome is the HAIR ellipsoid grown by a gap (2-4 mm), so its inner surface follows the hair (or skull when bald): `fit` reports the radial gap of 24 rays.
import * as THREE from 'three';
const { PI, sin, cos, sqrt, abs, max, min } = Math;
const TAU = PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;
/** ellipsoid { c: [x,y,z], r: [rx,ry,rz] } (head-local). distance along the unit ray o + t d to its surface (t > 0 from the inside), or null */
export function ellRay(E, o, d) {
  const ox = (o[0] - E.c[0]) / E.r[0], oy = (o[1] - E.c[1]) / E.r[1], oz = (o[2] - E.c[2]) / E.r[2]; const dx = d[0] / E.r[0], dy = d[1] / E.r[1], dz = d[2] / E.r[2];
  const a = dx * dx + dy * dy + dz * dz, b = 2 * (ox * dx + oy * dy + oz * dz), c = ox * ox + oy * oy + oz * oz - 1; const disc = b * b - 4 * a * c; if (disc < 0) return null; const s = sqrt(disc); const t = (-b + s) / (2 * a); return t;
}
export const growE = (E, g) => ({ c: E.c, r: E.r.map((v) => v + g) });
/** point on the ellipsoid at azimuth phi (0 = front, +z) and polar angle th (0 = top, y up) */
export const ePt = (E, phi, th, g = 0) => [E.c[0] + (E.r[0] + g) * sin(th) * sin(phi), E.c[1] + (E.r[1] + g) * cos(th), E.c[2] + (E.r[2] + g) * sin(th) * cos(phi)];
const toGeo = (pos) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
/**
 * a dome over the head: the hair ellipsoid E grown by gap + shell thickness; rimFn(phi) -> polar angle of its lower edge (front brow, over the ears, nape).
 * Returns { geo, rim: [[x,y,z]...] (points of the lower edge, on the outer surface), fit: { min, max, n } } with the radial inner gap in mm (target 0-5).
 */
export function domeGeo(E, rimFn, gap = 0.003, shell = 0.004, nPhi = 40, nV = 12, sc = [1, 1, 1]) {
  const pos = []; const og = gap + shell; const P = (phi, v) => ePt(E, phi, v * rimFn(phi), og);
  for (let i = 0; i < nPhi; i++) {
    const p0 = i / nPhi * TAU, p1 = (i + 1) / nPhi * TAU;
    for (let j = 0; j < nV; j++) { const v0 = j / nV, v1 = (j + 1) / nV; const A = P(p0, v0), B = P(p1, v0), C = P(p1, v1), D = P(p0, v1); pos.push(...A, ...D, ...C, ...A, ...C, ...B); }
  }
  const rim = []; for (let i = 0; i < nPhi; i++) rim.push(ePt(E, i / nPhi * TAU, rimFn(i / nPhi * TAU), og * 0.5));
  const inner = growE(E, gap); let mn = 99, mx = -99, n = 0; const c0 = [E.c[0], E.c[1], E.c[2]];
  for (let k = 0; k < 24; k++) { const phi = k / 24 * TAU; const th = rimFn(phi) * (0.15 + 0.8 * ((k * 7) % 24) / 24); const q = ePt(E, phi, th); const d = [q[0] - c0[0], q[1] - c0[1], q[2] - c0[2]]; const l = sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2); const u = [d[0] / l, d[1] / l, d[2] / l]; const a = ellRay(E, c0, u), b = ellRay(inner, c0, u); if (a != null && b != null) { const gmm = (b - a) * 1000; mn = min(mn, gmm); mx = max(mx, gmm); n++; } }
  return { geo: toGeo(pos), rim, fit: { min: mn, max: mx, n } };
}
/** a band around the head between two heights (relative to the ellipsoid centre): crowns, headbands, flower rings. rows of an elliptical cross-section grown by gap */
export function bandGeo(E, y0, y1, gap = 0.003, th = 0.004, nPhi = 36, tiltBack = 0) {
  const pos = []; const row = (y, phi) => { const f = sqrt(max(0.02, 1 - (y / E.r[1]) ** 2)); return [E.c[0] + (E.r[0] * f + gap + th) * sin(phi), E.c[1] + y + tiltBack * -cos(phi) * 0.5 * (y), E.c[2] + (E.r[2] * f + gap + th) * cos(phi)]; };
  for (let i = 0; i < nPhi; i++) { const p0 = i / nPhi * TAU, p1 = (i + 1) / nPhi * TAU; const A = row(y0, p0), B = row(y0, p1), C = row(y1, p1), D = row(y1, p0); pos.push(...A, ...D, ...C, ...A, ...C, ...B); }
  return toGeo(pos);
}
/** centre of the ellipsoid cross-section ring at height y (relative to centre): { cx, cz, rx, rz } */
export const ringAt = (E, y, gap = 0) => { const f = sqrt(max(0.02, 1 - (y / E.r[1]) ** 2)); return { cx: E.c[0], cz: E.c[2], y: E.c[1] + y, rx: E.r[0] * f + gap, rz: E.r[2] * f + gap }; };
/** a tube (thin cylinder segments) along points, merged: ribbons, bows, ties, rims */
export function tubeGeo(pts, r, seg = 5, closed = false) {
  const geos = []; const n = pts.length; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[(i + 1) % n]); const len = a.distanceTo(b); if (len < 1e-6) continue;
    const g = new THREE.CylinderGeometry(r, r, len, seg, 1, false); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z); geos.push(g.index ? g.toNonIndexed() : g);
    const s = new THREE.SphereGeometry(r, seg, 3); s.translate(b.x, b.y, b.z); geos.push(s.toNonIndexed());
  }
  const out = []; for (const g of geos) { g.deleteAttribute('uv'); out.push(g); }
  const pos = []; for (const g of out) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i++) pos.push(p[i]); }
  return toGeo(pos);
}
