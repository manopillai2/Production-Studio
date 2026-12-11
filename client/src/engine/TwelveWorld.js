// Episode 51 "The Twelve Days of Christmas": THE WORLD (terrain, lane, 12 numeral signs, every station, woods, sky, snow). Code-built three.js only.
// buildWorld(ctx) -> { group, update(t, camera), probe(t) }; skyAt(t) -> sky colours/stars; makeToboggan() -> Group (CAST prop).
// Everything static is merged into a handful of vertex-coloured meshes (draw calls < 40); animated parts are pure functions of song time t.
import * as THREE from 'three';
import { groundY, POND, PLACES, SIGNS, MARKS, LANE, K, ORD, GIFT, PARTRIDGE_LINE, VERSE_START, PERIOD, PHASE, clamp, smooth, lerp, ramp } from './TwelveData.js';

const { PI, sin, cos, atan2, hypot, min, max, abs, sqrt, floor } = Math;
const TAU = PI * 2;
const hash = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ================================================================ merged-geometry accumulator
class Acc {
  constructor() { this.cap = 8192; this.p = new Float32Array(this.cap * 3); this.nr = new Float32Array(this.cap * 3); this.c = new Float32Array(this.cap * 3); this.n = 0; }
  grow(k) { if (this.n + k <= this.cap) return; while (this.n + k > this.cap) this.cap *= 2; for (const key of ['p', 'nr', 'c']) { const a = new Float32Array(this.cap * 3); a.set(this[key].subarray(0, this.n * 3)); this[key] = a; } }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, this.n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nr.slice(0, this.n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c.slice(0, this.n * 3), 3)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
}
const COL = new Map(); const colorOf = (c) => { if (c && c.isColor) return c; let v = COL.get(c); if (!v) { v = new THREE.Color(c); COL.set(c, v); } return v; };
const primCache = new Map();
function prim(key, make) { let p = primCache.get(key); if (!p) { let g = make(); if (g.index) g = g.toNonIndexed(); p = { p: g.attributes.position.array, n: g.attributes.normal.array, count: g.attributes.position.count }; primCache.set(key, p); } return p; }
const primOf = (geo) => { const g = geo.index ? geo.toNonIndexed() : geo; return { p: g.attributes.position.array, n: g.attributes.normal.array, count: g.attributes.position.count }; };
const SPH = (w = 12, h = 8) => prim('s' + w + '_' + h, () => new THREE.SphereGeometry(1, w, h));
const CYL = (ratio, seg = 10, open = false) => prim('c' + ratio.toFixed(3) + '_' + seg + open, () => new THREE.CylinderGeometry(ratio, 1, 1, seg, 1, open));
const CONE = (seg = 10) => prim('k' + seg, () => new THREE.ConeGeometry(1, 1, seg, 1, true));
const BOX = prim('b', () => new THREE.BoxGeometry(1, 1, 1));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _nm = new THREE.Matrix3(), _w = new THREE.Vector3();
const MS = [new THREE.Matrix4()]; // local -> world stack
let JC = 0;
function put(acc, pr, col, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], o) {
  if (rot && rot.isQuaternion) _q.copy(rot); else _q.setFromEuler(_e.set(rot[0], rot[1], rot[2], 'XYZ'));
  _v.set(pos[0], pos[1], pos[2]); _s.set(scl[0], scl[1], scl[2]); _m.compose(_v, _q, _s); _m.premultiply(MS[MS.length - 1]); _nm.getNormalMatrix(_m);
  const c = colorOf(col); let r = c.r, g = c.g, b = c.b; if (o && o.v) { const k = 1 + o.v * (hash(++JC) - 0.5); r *= k; g *= k; b *= k; }
  const n = pr.count; acc.grow(n); const e = _m.elements, ne = _nm.elements; const flip = o && o.flip; const base = acc.n;
  for (let i = 0; i < n; i++) {
    const j = flip ? (i % 3 === 0 ? i : i % 3 === 1 ? i + 1 : i - 1) : i; const o3 = (base + i) * 3; const i3 = j * 3;
    const x = pr.p[i3], y = pr.p[i3 + 1], z = pr.p[i3 + 2]; const nx = pr.n[i3], ny = pr.n[i3 + 1], nz = pr.n[i3 + 2];
    acc.p[o3] = e[0] * x + e[4] * y + e[8] * z + e[12]; acc.p[o3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; acc.p[o3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    let ax = ne[0] * nx + ne[3] * ny + ne[6] * nz, ay = ne[1] * nx + ne[4] * ny + ne[7] * nz, az = ne[2] * nx + ne[5] * ny + ne[8] * nz; const l = hypot(ax, ay, az) || 1; const s = flip ? -1 / l : 1 / l;
    acc.nr[o3] = ax * s; acc.nr[o3 + 1] = ay * s; acc.nr[o3 + 2] = az * s; acc.c[o3] = r; acc.c[o3 + 1] = g; acc.c[o3 + 2] = b;
  }
  acc.n += n;
}
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len3 = (a) => hypot(a[0], a[1], a[2]);
const YAX = new THREE.Vector3(0, 1, 0);
/** build the primitive helpers bound to one accumulator */
function kit(acc) {
  const P = (pr, col, pos, rot, scl, o) => put(acc, pr, col, pos, rot, scl, o);
  const k = {
    acc,
    sph: (col, r, pos, scl = [1, 1, 1], o) => P(SPH(o?.w || 12, o?.h || 8), col, pos, o?.rot || [0, 0, 0], [r * scl[0], r * scl[1], r * scl[2]], o),
    cyl: (col, rb, rt, h, pos, rot = [0, 0, 0], seg = 10, o) => P(CYL(max(rt, 1e-3) / max(rb, 1e-3), seg, o?.open), col, pos, rot, [rb, h, rb], o),
    cone: (col, r, h, pos, rot = [0, 0, 0], seg = 10, o) => P(CONE(seg), col, pos, rot, [r, h, r], o),
    box: (col, w, h, d, pos, rot = [0, 0, 0], o) => P(BOX, col, pos, rot, [w, h, d], o),
    tor: (col, R, r, pos, rot = [0, 0, 0], arc = TAU, seg = [6, 16], o) => P(prim(`t${R.toFixed(3)}_${r.toFixed(3)}_${arc.toFixed(2)}_${seg}`, () => new THREE.TorusGeometry(R, r, seg[0], seg[1], arc)), col, pos, rot, [1, 1, 1], o),
    cap: (col, r, len, pos, rot = [0, 0, 0], o) => P(prim(`p${r.toFixed(3)}_${len.toFixed(3)}`, () => new THREE.CapsuleGeometry(r, len, 3, 8)), col, pos, rot, [1, 1, 1], o),
    geo: (col, geo, pos, rot = [0, 0, 0], scl = [1, 1, 1], o) => P(primOf(geo), col, pos, rot, scl, o),
    /** tapered rod between two local points */
    rod: (col, a, b, rb, rt = rb, seg = 6, o) => { const d = sub3(b, a); const l = len3(d) || 1e-4; _q.setFromUnitVectors(YAX, _w.set(d[0] / l, d[1] / l, d[2] / l)); P(CYL(max(rt, 1e-3) / max(rb, 1e-3), seg, true), col, lerp3(a, b, 0.5), _q.clone(), [rb, l, rb], o); },
    tri: (col, a, b, c) => { const n = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(_w.set(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); const t = { p: new Float32Array([...a, ...b, ...c]), n: new Float32Array([n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z]), count: 3 }; const m0 = MS[MS.length - 1]; MS.push(new THREE.Matrix4()); MS[MS.length - 1].copy(m0); put(acc, t, col); MS.pop(); },
    /** extruded 2D shape (centred in depth) */
    shp: (col, shape, depth, pos, rot = [0, 0, 0], scl = [1, 1, 1], bevel = 0.0, o) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -depth / 2); P(primOf(g), col, pos, rot, scl, o); },
    lathe: (col, pts, seg, pos, rot = [0, 0, 0], scl = [1, 1, 1], o) => P(primOf(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg)), col, pos, rot, scl, o),
  };
  return k;
}
/** push a local frame onto the stack */
function at(x, y, z, yaw, fn, sc = 1, pitch = 0, roll = 0) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), new THREE.Vector3(sc, sc, sc));
  MS.push(MS[MS.length - 1].clone().multiply(m)); fn(); MS.pop();
}
const toWorld = (p) => { _w.set(p[0], p[1], p[2]).applyMatrix4(MS[MS.length - 1]); return [_w.x, _w.y, _w.z]; };

// ================================================================ shapes
const rrect = (w, h, r) => { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const heartShape = () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.1, -0.38, -0.5, -0.12, -0.5, 0.14); s.bezierCurveTo(-0.5, 0.38, -0.22, 0.5, 0, 0.28); s.bezierCurveTo(0.22, 0.5, 0.5, 0.38, 0.5, 0.14); s.bezierCurveTo(0.5, -0.12, 0.1, -0.38, 0, -0.5); return s; };
const starShape = (R, r, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = PI / 2 + i * PI / n; const rr = i % 2 ? r : R; const x = cos(a) * rr, y = sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; };
const polyShape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const SHAPES = { heart: heartShape(), star5: starShape(1, 0.45), star5s: starShape(1, 0.5, 5) };

// ================================================================ the module-level kits (rebuilt for every buildWorld)
let S, B, Dc; let s, b, dk; // static matte, static bulbs, decals; kits
const HALOS = []; // { p:[x,y,z], c:[r,g,b], size, ph, kind }
const addHalo = (p, col, size = 0.3, kind = 'fairy') => { const c = colorOf(col); HALOS.push({ p, c: [c.r, c.g, c.b], size, ph: hash(HALOS.length, 7) * TAU, kind }); return HALOS.length - 1; };
/** a small always-on emissive bulb at a local position with a halo */
function bulb(col, r, pos, halo = 0.28, kind = 'fairy') { b.sph(col, r, pos, [1, 1, 1], { w: 8, h: 6 }); if (halo) addHalo(toWorld(pos), col, halo, kind); }
const PAL = ['#ff5a5f', '#ffd34d', '#5ad0ff', '#7be26b', '#ff9fd0', '#b48ae6'];
const FLAGS = ['#ff4d6d', '#ffd34d', '#37c6e8', '#6fdc6a', '#ff9f43', '#b48ae6', '#ffffff'];

// ================================================================ decals (flat colour on the terrain: lane, rugs, deck). Heights follow groundY exactly.
let dCol = null;
function dV(x, z, off, c) { Dc.grow(1); const i = Dc.n * 3; Dc.p[i] = x; Dc.p[i + 1] = groundY(x, z) + off; Dc.p[i + 2] = z; Dc.nr[i] = 0; Dc.nr[i + 1] = 1; Dc.nr[i + 2] = 0; const cc = colorOf(c); Dc.c[i] = cc.r; Dc.c[i + 1] = cc.g; Dc.c[i + 2] = cc.b; Dc.n++; }
function dQuad(a, b2, c, d2, off, ca, cb, cc, cd = cc) { // a,b2,c,d2 = [x,z] counter-clockwise seen from above (y up)
  dV(a[0], a[1], off, ca); dV(b2[0], b2[1], off, cb); dV(c[0], c[1], off, cc); dV(a[0], a[1], off, ca); dV(c[0], c[1], off, cc); dV(d2[0], d2[1], off, cd);
}
/** rings and pie sectors */
function dRing(cx, cz, r0, r1, col, off, segs = 64, a0 = 0, a1 = TAU, col2 = null, ccx = cx, ccz = cz) {
  for (let i = 0; i < segs; i++) {
    const A = lerp(a0, a1, i / segs), Bb = lerp(a0, a1, (i + 1) / segs); const c = col2 && i % 2 ? col2 : col;
    const p = (a, r) => [cx + cos(a) * r, cz + sin(a) * r];
    dQuad(p(A, r0), p(Bb, r0), p(Bb, r1), p(A, r1), off, c, c, c, c);
  }
}
function dRect(x0, z0, x1, z1, col, off, step = 0.6) {
  const nx = max(1, Math.ceil((x1 - x0) / step)), nz = max(1, Math.ceil((z1 - z0) / step));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const xa = lerp(x0, x1, i / nx), xb = lerp(x0, x1, (i + 1) / nx), za = lerp(z0, z1, j / nz), zb = lerp(z0, z1, (j + 1) / nz); dQuad([xa, za], [xa, zb], [xb, zb], [xb, za], off, col, col, col, col); }
}
/** rotated rect (centre, half sizes, yaw) */
function dRectRot(cx, cz, hx, hz, yaw, col, off, step = 0.5) {
  const nx = max(1, Math.ceil(2 * hx / step)), nz = max(1, Math.ceil(2 * hz / step)); const cs = cos(yaw), sn = sin(yaw);
  const P = (u, v) => [cx + u * cs + v * sn, cz - u * sn + v * cs];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const ua = -hx + 2 * hx * i / nx, ub = -hx + 2 * hx * (i + 1) / nx, va = -hz + 2 * hz * j / nz, vb = -hz + 2 * hz * (j + 1) / nz; dQuad(P(ua, va), P(ua, vb), P(ub, vb), P(ub, va), off, col, col, col, col); }
}
/** a ribbon along sampled points [{x,z,tx,tz}] with cross columns [{o:offset,c:colour}] */
function dRibbon(samples, cols, off) {
  for (let i = 0; i + 1 < samples.length; i++) {
    const a = samples[i], bb = samples[i + 1];
    for (let j = 0; j + 1 < cols.length; j++) {
      const p = (sm, o) => [sm.x - sm.tz * o, sm.z + sm.tx * o]; // left normal of travel (tx,tz) = (-tz, tx) ... consistent
      const A0 = p(a, cols[j].o), A1 = p(a, cols[j + 1].o), B0 = p(bb, cols[j].o), B1 = p(bb, cols[j + 1].o);
      dQuad(A0, A1, B1, B0, off, cols[j].c, cols[j + 1].c, cols[j + 1].c, cols[j].c);
    }
  }
}
/** a round star-ish mark: filled disc */
const dDisc = (cx, cz, r, col, off, segs = 24) => { for (let i = 0; i < segs; i++) { const a = i / segs * TAU, a2 = (i + 1) / segs * TAU; dV(cx, cz, off, col); dV(cx + cos(a2) * r, cz + sin(a2) * r, off, col); dV(cx + cos(a) * r, cz + sin(a) * r, off, col); } };
const dStar = (cx, cz, R, r, n, rot, col, off) => { for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, a2 = rot + (i + 1) * PI / n; const r1 = i % 2 ? r : R, r2 = i % 2 ? R : r; dV(cx, cz, off, col); dV(cx + cos(a2) * r2, cz + sin(a2) * r2, off, col); dV(cx + cos(a) * r1, cz + sin(a) * r1, off, col); } };

// ================================================================ lane geometry (polyline with rounded corners, sampled every 0.3 m)
function laneSamples() {
  const pts = [[-7.75, 11.6], [-6.2, 12.25], ...LANE.map((p) => [p[0], p[2]])]; const out = [];
  const push = (x, z) => out.push([x, z]);
  push(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], bb = pts[i], c = pts[i + 1]; const lab = hypot(a[0] - bb[0], a[1] - bb[1]), lbc = hypot(c[0] - bb[0], c[1] - bb[1]); const r = min(1.8, 0.42 * lab, 0.42 * lbc);
    const p1 = [bb[0] + (a[0] - bb[0]) / lab * r, bb[1] + (a[1] - bb[1]) / lab * r], p2 = [bb[0] + (c[0] - bb[0]) / lbc * r, bb[1] + (c[1] - bb[1]) / lbc * r];
    for (let k = 0; k <= 8; k++) { const u = k / 8; push((1 - u) * (1 - u) * p1[0] + 2 * u * (1 - u) * bb[0] + u * u * p2[0], (1 - u) * (1 - u) * p1[1] + 2 * u * (1 - u) * bb[1] + u * u * p2[1]); }
  }
  push(pts.at(-1)[0], pts.at(-1)[1]);
  // resample at 0.3 m
  const res = []; let acc = 0; let prev = out[0]; res.push({ x: prev[0], z: prev[1], s: 0 }); let carry = 0;
  for (let i = 1; i < out.length; i++) {
    const a = out[i - 1], bb = out[i]; const l = hypot(bb[0] - a[0], bb[1] - a[1]); let d = 0.3 - carry;
    while (d <= l) { const u = d / l; acc += 0.3; res.push({ x: lerp(a[0], bb[0], u), z: lerp(a[1], bb[1], u), s: acc }); d += 0.3; }
    carry = l - (d - 0.3);
  }
  for (let i = 0; i < res.length; i++) { const a = res[max(0, i - 1)], c = res[min(res.length - 1, i + 1)]; const l = hypot(c.x - a.x, c.z - a.z) || 1; res[i].tx = (c.x - a.x) / l; res[i].tz = (c.z - a.z) / l; }
  return res;
}
const distToPoly = (x, z, pts) => { let best = 1e9; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], c = pts[i + 1]; const dx = c[0] - a[0], dz = c[1] - a[1]; const l2 = dx * dx + dz * dz || 1; const u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2); best = min(best, hypot(x - (a[0] + dx * u), z - (a[1] + dz * u))); } return best; };
const STREAM = [[24, -9.9], [18, -9.6], [15, -9.35], [12, -9.0], [10.6, -8.8]];

// ================================================================ terrain height (our mesh = exact groundY inside the play area, plus carved stream, ridges, capped banks)
function terrainH(x, z) {
  let y = groundY(x, z); const ax = abs(x);
  if (ax > 55) y = y - 0.02 * (ax - 18) * (ax - 18) + 0.02 * 37 * 37 + 0.7 * (ax - 55);
  const rn = smooth((-z - 62) / 48); if (rn > 0) y += rn * (17 + 9 * sin(x * 0.045 + 1.3) + 6 * sin(x * 0.11 + 0.4) + 4 * sin(z * 0.05 + x * 0.02));
  const rs = smooth((z - 92) / 40); if (rs > 0) y += rs * (14 + 7 * sin(x * 0.05) + 5 * sin(x * 0.13));
  const d = distToPoly(x, z, STREAM); if (d < 1.3 && x > 10.2) { const cut = lerp(1.65, y, smooth((d - 0.5) / 0.75)); if (cut < y) y = cut; }
  return y;
}
function axis(lo, hi, f0, f1, h, extra) {
  const set = new Set(); const add = (v) => set.add(Math.round(v * 1000) / 1000);
  for (let v = f0; v <= f1 + 1e-6; v += h) add(v);
  let step = h, v = f1; while (v < hi) { step *= 1.16; v += step; add(min(v, hi)); } step = h; v = f0; while (v > lo) { step *= 1.16; v -= step; add(max(v, lo)); }
  if (extra) for (const [a, bb, hh] of extra) for (let u = a; u <= bb + 1e-6; u += hh) add(u);
  return [...set].sort((p, q) => p - q);
}
const snowTint = (x, z, y) => { // gentle bluish hollows and lavender shade, neutral near white
  const n = sin(x * 0.31 + z * 0.17) * sin(z * 0.23 - x * 0.11) + 0.5 * sin(x * 0.9 + z * 0.7) * sin(z * 0.8 - x * 0.6);
  return n;
};
function buildTerrain() {
  const xs = axis(-150, 150, -34, 34, 0.5), zs = axis(-150, 130, -50, 40, 0.5, [[-10.8, -7.6, 0.2]]);
  const nx = xs.length, nz = zs.length; const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  const snow = new THREE.Color('#F4F6FA'), blue = new THREE.Color('#E3EAF8'), lav = new THREE.Color('#EDE9F8'), rock = new THREE.Color('#D4DDF0'), tmp = new THREE.Color();
  const pond = new THREE.Color('#C9E7F4');
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = xs[i], z = zs[j]; const y = terrainH(x, z); const o = (j * nx + i) * 3; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
    const n = snowTint(x, z, y); tmp.copy(snow).lerp(n > 0 ? lav : blue, abs(n) * 0.35);
    const far = clamp((hypot(x, z - 10) - 60) / 90); tmp.lerp(rock, far * 0.5);
    if (distToPoly(x, z, STREAM) < 1.5 && x > 10) tmp.lerp(pond, 0.5);
    col[o] = tmp.r; col[o + 1] = tmp.g; col[o + 2] = tmp.b;
  }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let k = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, bb = a + 1, c = a + nx, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = bb; idx[k++] = bb; idx[k++] = c; idx[k++] = d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

// ================================================================ sky (the clock): colours per verse, stars from verse 8, moon from verse 10
const SKY_STAGES = [
  { t: 0, top: '#8FB4E8', hor: '#F3E6F0', hemi: 1.0, key: 2.4, stars: 0, moon: 0 },
  { t: 37.6, top: '#6F8FD6', hor: '#E6D8F2', hemi: 0.9, key: 2.2, stars: 0, moon: 0 },
  { t: 73.5, top: '#4F6CC0', hor: '#C9C3EA', hemi: 0.8, key: 2.0, stars: 0, moon: 0 },
  { t: 120.8, top: '#34479A', hor: '#9FA6DA', hemi: 0.7, key: 1.9, stars: 1, moon: 0 },
  { t: 177.4, top: '#24306E', hor: '#6E77B8', hemi: 0.62, key: 1.8, stars: 1, moon: 1 },
  { t: 249.4, top: '#2D3C86', hor: '#8690CC', hemi: 0.65, key: 1.9, stars: 1, moon: 1 },
].map((o) => ({ ...o, topC: new THREE.Color(o.top), horC: new THREE.Color(o.hor) }));
const SKY_FADE = 3.6; // seconds a change takes (only header shots, >= 3 s)
const _ca = new THREE.Color(), _cb = new THREE.Color();
export function skyAt(t) {
  let i = SKY_STAGES.length - 1; while (i > 0 && t < SKY_STAGES[i].t) i--;
  const a = i > 0 ? SKY_STAGES[i - 1] : SKY_STAGES[0], c = SKY_STAGES[i]; const k = i > 0 ? smooth((t - c.t) / SKY_FADE) : 1;
  const top = _ca.copy(a.topC).lerp(c.topC, k).getHexString(), hor = _cb.copy(a.horC).lerp(c.horC, k).getHexString();
  return { t, top: '#' + top, horizon: '#' + hor, bg: '#' + top, hemi: lerp(a.hemi, c.hemi, k), key: lerp(a.key, c.key, k), stars: lerp(a.stars, c.stars, k), moon: lerp(a.moon, c.moon, k), lanternsAll: t >= 249.4 };
}

// ================================================================ points with per-point size scale (aScale): snow, glitter, halos, stars
const SOFT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const GLINT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32); const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-32, -32, 64, 64); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(-30, -1.2, 60, 2.4); x.fillRect(-1.2, -30, 2.4, 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function makePoints(n, { size, map = SOFT, additive = false, color = '#ffffff', vertexColors = false, opacity = 1, depthTest = true }) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('aScale', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  if (vertexColors) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  const m = new THREE.PointsMaterial({ size, map, color, vertexColors, sizeAttenuation: true, transparent: true, depthWrite: false, depthTest, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false, fog: false });
  m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float aScale;\n' + sh.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * aScale;'); };
  const p = new THREE.Points(geo, m); p.frustumCulled = false; p.userData.n = n; return p;
}

// ================================================================ trees (merged, vertex coloured)
const GREENS = ['#1F7A4F', '#2B8F59', '#2A8450', '#197347', '#35995F'];
function sprucetree(x, y, z, h, seed, lo = false) { // tall narrow spruce: 5-6 snow-laden tiers
  const r = rng(seed); const seg = lo ? 6 : 9; const tiers = lo ? 4 : 6; const g1 = GREENS[floor(r() * GREENS.length)];
  at(x, y, z, r() * TAU, () => {
    s.cyl('#6E4A2E', h * 0.035, h * 0.05, h * 0.22, [0, h * 0.11, 0], [0, 0, 0], 6);
    for (let i = 0; i < tiers; i++) { const u = i / tiers; const rad = h * 0.27 * (1 - u * 0.8), th = h * 0.3, yy = h * (0.12 + u * 0.7) + th / 2;
      s.cone(g1, rad, th, [0, yy, 0], [0, 0, 0], seg, { v: 0.12 }); s.cone('#F7F9FD', rad * 0.78, th * 0.62, [0, yy + th * 0.17, 0], [0, 0, 0], seg); }
    s.cone('#F7F9FD', h * 0.06, h * 0.14, [0, h * 0.98, 0], [0, 0, 0], seg);
  });
}
function roundfir(x, y, z, h, seed, o = {}) { // fat friendly fir: 3 big round tiers, scalloped snow, optional baubles
  const r = rng(seed); const g1 = o.green || GREENS[floor(r() * GREENS.length)];
  at(x, y, z, r() * TAU, () => {
    s.cyl('#7A5233', h * 0.05, h * 0.07, h * 0.2, [0, h * 0.1, 0], [0, 0, 0], 6);
    for (let i = 0; i < 3; i++) { const u = i / 3; const rad = h * 0.36 * (1 - u * 0.52), yy = h * (0.22 + u * 0.3);
      s.cone(g1, rad, h * 0.34, [0, yy + h * 0.15, 0], [0, 0, 0], 12, { v: 0.1 }); s.sph('#FAFBFE', rad * 0.78, [0, yy + h * 0.27, 0], [1, 0.3, 1], { w: 10, h: 6 });
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + i; s.sph('#FAFBFE', rad * 0.22, [cos(a) * rad * 0.78, yy + h * 0.1, sin(a) * rad * 0.78], [1, 0.8, 1], { w: 6, h: 5 }); }
      if (o.baubles) for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i * 0.9; b.sph(PAL[(k + i) % 6], h * 0.022, [cos(a) * rad * 0.78, yy + h * 0.06, sin(a) * rad * 0.78], [1, 1, 1], { w: 6, h: 5 }); }
    }
    s.sph('#FFC933', h * 0.04, [0, h * 1.0, 0], [1, 1, 1], { w: 8, h: 6 });
    if (o.baubles) addHalo(toWorld([0, h * 1.0, 0]), '#FFE9A0', 0.35, 'fairy');
  });
}
function pinetree(x, y, z, h, seed) { // umbrella pine: curved trunk and layered flat clouds
  const r = rng(seed); at(x, y, z, r() * TAU, () => {
    s.rod('#7C5738', [0, 0, 0], [h * 0.06, h * 0.55, 0], h * 0.04, h * 0.025, 6);
    for (let i = 0; i < 4; i++) { const a = r() * TAU, rr = h * (0.1 + 0.12 * r()); const cx = h * 0.06 + cos(a) * rr, cz = sin(a) * rr, cy = h * (0.5 + i * 0.1 + r() * 0.04);
      s.sph(i % 2 ? '#2F9A62' : '#27895A', h * (0.2 - i * 0.025), [cx, cy, cz], [1.2, 0.42, 1.2], { w: 9, h: 6, v: 0.1 }); s.sph('#FAFBFE', h * (0.16 - i * 0.02), [cx, cy + h * 0.06, cz], [1.2, 0.3, 1.2], { w: 8, h: 5 }); }
  });
}
function birch(x, y, z, h, seed, lo = false) { // white trunk with dark marks and a snow-laden crown
  const r = rng(seed); at(x, y, z, r() * TAU, () => {
    const bend = (r() - 0.5) * h * 0.12; s.rod('#F1EFEA', [0, 0, 0], [bend, h * 0.7, 0], h * 0.03, h * 0.018, 6);
    if (!lo) for (let i = 0; i < 5; i++) s.sph('#2B2B33', h * 0.012, [bend * (0.15 + i * 0.16), h * (0.1 + i * 0.13), h * 0.026 * (r() < 0.5 ? 1 : -1)], [1.4, 0.4, 0.4], { w: 5, h: 4 });
    for (let i = 0; i < (lo ? 4 : 7); i++) { const a = r() * TAU, rr = h * 0.14 * r(); const cy = h * (0.55 + 0.4 * r()); s.sph(i % 3 ? '#F4F6FB' : '#E7EEF9', h * (0.09 + 0.07 * r()), [bend + cos(a) * rr, cy, sin(a) * rr], [1, 0.8, 1], { w: 8, h: 6 });
      if (!lo && i % 2) s.rod('#8A6E58', [bend * 0.8, h * 0.5, 0], [bend + cos(a) * rr, cy, sin(a) * rr], h * 0.008, h * 0.004, 4); }
  });
}
function snowfir(x, y, z, h, seed, lo = false) { // heavily snow-laden: mostly white with green peeking
  const r = rng(seed); at(x, y, z, r() * TAU, () => {
    s.cyl('#6E4A2E', h * 0.04, h * 0.055, h * 0.2, [0, h * 0.1, 0], [0, 0, 0], 6);
    for (let i = 0; i < (lo ? 3 : 5); i++) { const u = i / (lo ? 3 : 5); const rad = h * 0.3 * (1 - u * 0.75); const yy = h * (0.12 + u * 0.7);
      s.cone('#3B9A6A', rad, h * 0.3, [0, yy + h * 0.15, 0], [0, 0, 0], 8); s.cone('#FAFBFE', rad * 0.97, h * 0.24, [0, yy + h * 0.2, 0], [0, 0, 0], 8); s.sph('#FAFBFE', rad * 0.3, [rad * 0.6, yy + h * 0.02, 0], [1, 0.6, 1], { w: 6, h: 5 }); }
  });
}
const TREEFN = [sprucetree, roundfir, pinetree, birch, snowfir];

// ================================================================ small decor helpers
function bunting(a, c, n = 8, sag = 0.35, fh = 0.2, fw = 0.17, pal = FLAGS, lift = 0) { // flags hang from a catenary between world/local points a and c
  const dx = c[0] - a[0], dz = c[2] - a[2]; const L = hypot(dx, dz) || 1; const ux = dx / L, uz = dz / L; let prev = a;
  const pt = (u) => [lerp(a[0], c[0], u), lerp(a[1], c[1], u) - sag * 4 * u * (1 - u), lerp(a[2], c[2], u)];
  const N = n * 3; for (let i = 1; i <= N; i++) { const p = pt(i / N); s.rod('#F3E9D8', prev, p, 0.008, 0.008, 4); prev = p; }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const p = pt(u); const w = fw / 2; s.tri(pal[i % pal.length], [p[0] - ux * w, p[1], p[2] - uz * w], [p[0] + ux * w, p[1], p[2] + uz * w], [p[0], p[1] - fh, p[2]]); }
}
function wreath(pos, rot, R = 0.26, berries = 6, bow = true) { // green torus + red berries + bow, facing +z of rotated frame
  at(pos[0], pos[1], pos[2], rot, () => {
    s.tor('#2F9A52', R, R * 0.28, [0, 0, 0], [0, 0, 0], TAU, [6, 20], { v: 0.15 }); s.tor('#46B563', R, R * 0.14, [0, 0, R * 0.12], [0, 0, 0.4], TAU, [5, 18]);
    for (let i = 0; i < berries; i++) { const a = i / berries * TAU + 0.5; s.sph('#E0353A', R * 0.13, [cos(a) * R, sin(a) * R, R * 0.2], [1, 1, 1], { w: 6, h: 5 }); }
    if (bow) { s.sph('#E0353A', R * 0.28, [-R * 0.3, -R * 0.98, R * 0.26], [1, 0.7, 0.5], { w: 7, h: 5 }); s.sph('#E0353A', R * 0.28, [R * 0.3, -R * 0.98, R * 0.26], [1, 0.7, 0.5], { w: 7, h: 5 }); s.sph('#B8232B', R * 0.15, [0, -R * 0.98, R * 0.3], [1, 1, 0.8], { w: 6, h: 5 }); }
  });
}
function icicles(x0, z0, x1, z1, y, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const u = (i + 0.3 + r() * 0.4) / n; const l = 0.08 + 0.14 * r(); s.cone('#EAF4FF', 0.022, l, [lerp(x0, x1, u), y - l / 2, lerp(z0, z1, u)], [PI, 0, 0], 5); } }
function candyCane(x, z, h = 1.1, yaw = 0, lantern = null, y0 = groundY(x, z)) {
  at(x, y0, z, yaw, () => {
    const n = 8; for (let i = 0; i < n; i++) s.cyl(i % 2 ? '#FFFFFF' : '#E0353A', 0.046, 0.046, h / n + 0.002, [0, h / n * (i + 0.5), 0], [0, 0, 0], 8);
    const R = 0.17; for (let i = 0; i < 4; i++) s.tor(i % 2 ? '#FFFFFF' : '#E0353A', R, 0.046, [R, h, 0], [0, 0, PI - i * 0.9 + 0.45], 0.95, [6, 6]);
    s.sph('#FFFFFF', 0.12, [0, 0.0, 0], [1, 0.4, 1], { w: 8, h: 5 });
    if (lantern) lantern([R * 1.9, h - 0.24, 0]);
  });
}
function giftBox(pos, w, h, d, col, rib, yaw = 0) { at(pos[0], pos[1], pos[2], yaw, () => { s.box(col, w, h, d, [0, h / 2, 0]); s.box(rib, w + 0.01, h + 0.01, d * 0.18, [0, h / 2, 0]); s.box(rib, w * 0.18, h + 0.01, d + 0.01, [0, h / 2, 0]); s.sph(rib, min(w, d) * 0.16, [-min(w, d) * 0.14, h + min(w, d) * 0.06, 0], [1, 0.7, 0.7], { w: 6, h: 5 }); s.sph(rib, min(w, d) * 0.16, [min(w, d) * 0.14, h + min(w, d) * 0.06, 0], [1, 0.7, 0.7], { w: 6, h: 5 }); }); }
const snowDrift = (x, z, r, hgt = 0.3, sx = 1, sz = 1, y = groundY(x, z)) => s.sph('#F7F9FD', r, [x, y, z], [sx, hgt / r, sz], { w: 10, h: 6 });

// ================================================================ numeral atlas (white numerals with navy outline) + its glow twin
const ATLAS_COLS = 4, ATLAS_ROWS = 3, CELL_W = 384, CELL_H = 256;
function makeAtlas(glow) {
  const c = document.createElement('canvas'); c.width = CELL_W * ATLAS_COLS; c.height = CELL_H * ATLAS_ROWS; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
  const draw = () => { for (let n = 1; n <= 12; n++) {
    const col = (n - 1) % ATLAS_COLS, row = floor((n - 1) / ATLAS_COLS); x.save(); x.translate(col * CELL_W + CELL_W / 2, row * CELL_H + CELL_H * 0.5);
    x.font = 'bold 290px "Segoe Print","Comic Sans MS","Chalkboard SE","Marker Felt",cursive'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineCap = 'round';
    if (n >= 10) x.scale(0.8, 1); const base = 100; // baseline offset: digit height ~206 px centred
    if (glow) { x.strokeStyle = '#FFE9B0'; x.lineWidth = 40; x.strokeText(String(n), 0, base); x.fillStyle = '#FFF4CF'; x.fillText(String(n), 0, base); }
    else { x.strokeStyle = '#162766'; x.lineWidth = 26; x.strokeText(String(n), 0, base); x.fillStyle = '#FFFFFF'; x.fillText(String(n), 0, base); }
    x.restore(); } };
  if (glow) { x.filter = 'blur(12px)'; draw(); x.filter = 'none'; x.globalCompositeOperation = 'destination-out'; for (let n = 1; n <= 12; n++) { const col = (n - 1) % ATLAS_COLS, row = floor((n - 1) / ATLAS_COLS); x.save(); x.translate(col * CELL_W + CELL_W / 2, row * CELL_H + CELL_H * 0.5); x.font = 'bold 290px "Segoe Print","Comic Sans MS","Chalkboard SE","Marker Felt",cursive'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; if (n >= 10) x.scale(0.8, 1); x.strokeStyle = '#000'; x.lineWidth = 30; x.strokeText(String(n), 0, 100); x.fillStyle = '#000'; x.fillText(String(n), 0, 100); x.restore(); } x.globalCompositeOperation = 'source-over'; } else draw();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
class QuadSet {
  constructor() { this.p = []; this.uv = []; this.c = []; this.n = 0; }
  add(corners, uvr, col = [1, 1, 1]) { // corners: 4 world points bl, br, tr, tl ; uvr: [u0,v0,u1,v1]
    const [u0, v0, u1, v1] = uvr; const q = [corners[0], corners[1], corners[2], corners[0], corners[2], corners[3]]; const uq = [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]];
    for (let i = 0; i < 6; i++) { this.p.push(...q[i]); this.uv.push(...uq[i]); this.c.push(...col); } this.n++; return (this.n - 1) * 6;
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
}

// ================================================================ bulbs that change state (sign lanterns, lane lanterns): one InstancedMesh, colour per instance
const BULBS = []; // { p, r, kind, n (sign/day), litT, pop, halo }
const LANTERN_OFF = new THREE.Color(0.38, 0.42, 0.55), LANTERN_ON = new THREE.Color(1.0, 0.93, 0.7);
function lanternHousing(pos, roof = '#E0353A', r = 0.085) { // a small cage lantern around a bulb at pos (local); returns nothing, registers the bulb
  s.cyl('#FFF6E6', r * 1.3, r * 1.3, 0.025, [pos[0], pos[1] - r * 1.35, pos[2]], [0, 0, 0], 10);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; s.cyl('#D8B24A', 0.009, 0.009, r * 2.7, [pos[0] + cos(a) * r * 1.15, pos[1], pos[2] + sin(a) * r * 1.15], [0, 0, 0], 4); }
  s.cone(roof, r * 1.65, r * 1.0, [pos[0], pos[1] + r * 1.9, pos[2]], [0, 0, 0], 10); s.sph('#FFFFFF', r * 0.4, [pos[0], pos[1] + r * 2.55, pos[2]], [1, 0.8, 1], { w: 6, h: 5 }); s.tor('#D8B24A', r * 0.8, 0.008, [pos[0], pos[1] + r * 1.3, pos[2]], [PI / 2, 0, 0], TAU, [4, 10]);
}
function registerBulb(pos, o) { const wp = toWorld(pos); const idx = BULBS.length; BULBS.push({ p: wp, r: o.r || 0.085, kind: o.kind, n: o.n, litT: o.litT, halo: addHalo(wp, '#FFF1CF', o.kind === 'sign' ? 0.95 : 0.5, o.kind) }); return idx; }

// ================================================================ the 12 numeral signs
const SIGN_DATA = []; const NUMQ = new QuadSet(), GLOWQ = new QuadSet();
const faceDir = (n) => { const sg = SIGNS[n - 1]; const k = K[n <= 2 ? 0 : min(n, 11)]; let dx = k[0] - sg.p[0], dz = k[2] - sg.p[2]; const l = hypot(dx, dz) || 1; dx /= l; dz /= l; dz += 0.75; const l2 = hypot(dx, dz) || 1; return atan2(dx / l2, dz / l2); };
function iconAt(kind, c) { // little 3D icon of the gift, drawn at the local origin (medallion centre), facing +z, ~0.2 m
  switch (kind) {
    case 'pear': s.sph('#9BD13C', 0.075, [0, -0.04, 0], [1, 1.05, 1], { w: 10, h: 7 }); s.sph('#9BD13C', 0.052, [0, 0.045, 0], [1, 1, 1], { w: 10, h: 7 }); s.cyl('#6B4A2A', 0.008, 0.008, 0.05, [0, 0.1, 0]); s.sph('#4FB04A', 0.03, [0.04, 0.095, 0], [1.6, 0.4, 0.8], { w: 6, h: 4 }); break;
    case 'heart': s.shp('#FF5C8A', SHAPES.heart, 0.04, [0, 0, 0.02], [0, 0, 0], [0.2, 0.2, 1], 0.012); break;
    case 'coop': s.box('#E0353A', 0.15, 0.1, 0.06, [0, -0.03, 0.02]); s.cone('#FFFFFF', 0.12, 0.08, [0, 0.05, 0.02], [0, PI / 4, 0], 4); s.sph('#2C4FB8', 0.022, [0, -0.03, 0.055], [1, 1.3, 0.5], { w: 6, h: 5 }); break;
    case 'cloud': for (const [x, y, r] of [[-0.06, -0.02, 0.05], [0.0, 0.015, 0.065], [0.06, -0.015, 0.05], [0.0, -0.035, 0.05]]) s.sph('#5AA7E8', r, [x, y, 0.02], [1, 0.9, 0.6], { w: 10, h: 7 }); break;
    case 'ring': at(0, -0.02, 0.02, 0, () => { s.tor('#E8B923', 0.065, 0.022, [0, 0, 0], [0, 0, 0], TAU, [6, 16]); }, 1, -0.55, 0); s.cone('#BDEBFF', 0.04, 0.05, [0, 0.085, 0.03], [0, 0, 0], 4); s.cone('#BDEBFF', 0.04, 0.04, [0, 0.04, 0.03], [PI, 0, 0], 4); break;
    case 'egg': s.sph('#E7B96A', 0.07, [0, 0, 0.02], [0.82, 1.1, 0.8], { w: 10, h: 8 }); s.sph('#C77D3A', 0.014, [0.02, 0.02, 0.07], [1, 1, 0.5], { w: 5, h: 4 }); s.sph('#C77D3A', 0.012, [-0.025, -0.02, 0.07], [1, 1, 0.5], { w: 5, h: 4 }); break;
    case 'drop': s.sph('#2FB6D6', 0.058, [0, -0.035, 0.02], [1, 1, 0.7], { w: 10, h: 8 }); s.cone('#2FB6D6', 0.052, 0.1, [0, 0.04, 0.02], [0, 0, 0], 10); break;
    case 'churn': s.cyl('#6E8FD8', 0.055, 0.045, 0.14, [0, -0.01, 0.02], [0, 0, 0], 10); s.cyl('#FFFFFF', 0.057, 0.057, 0.03, [0, -0.01, 0.02], [0, 0, 0], 10); s.cyl('#9FB5E8', 0.05, 0.03, 0.025, [0, 0.07, 0.02], [0, 0, 0], 10); s.tor('#4C63B0', 0.03, 0.008, [0.06, 0.02, 0.02], [0, 0, 0], PI, [4, 10]); break;
    case 'bell': s.lathe('#9A6BE0', [[0.02, 0.07], [0.04, 0.06], [0.06, 0.0], [0.09, -0.06], [0.1, -0.07], [0.0, -0.07]], 12, [0, 0.0, 0.02], [0, 0, 0], [1, 1, 0.6]); s.sph('#FFD34D', 0.025, [0, -0.085, 0.03], [1, 1, 0.8], { w: 6, h: 5 }); break;
    case 'crown': s.shp('#E8A91A', polyShape([[-0.09, -0.05], [0.09, -0.05], [0.1, 0.06], [0.045, 0.01], [0, 0.08], [-0.045, 0.01], [-0.1, 0.06]]), 0.035, [0, 0, 0.02], [0, 0, 0], [1, 1, 1], 0.008); for (const x of [-0.1, 0, 0.1]) s.sph('#E0353A', 0.016, [x, x === 0 ? 0.085 : 0.07, 0.03], [1, 1, 1], { w: 5, h: 4 }); break;
    case 'note': s.sph('#1FA595', 0.045, [-0.025, -0.055, 0.02], [1.2, 0.9, 0.7], { w: 8, h: 6 }); s.cyl('#1FA595', 0.012, 0.012, 0.15, [0.012, 0.02, 0.02]); s.shp('#1FA595', polyShape([[0.0, 0.0], [0.07, -0.04], [0.07, -0.01], [0.0, 0.04]]), 0.02, [0.02, 0.07, 0.02]); break;
    case 'drum': s.cyl('#E0353A', 0.07, 0.07, 0.07, [0, -0.01, 0.02], [PI / 2, 0, 0], 12); s.cyl('#FFFFFF', 0.074, 0.074, 0.012, [0, -0.01, 0.055], [PI / 2, 0, 0], 12); s.rod('#E8C88A', [-0.06, 0.09, 0.03], [0.02, 0.02, 0.07], 0.007, 0.007, 4); s.rod('#E8C88A', [0.06, 0.09, 0.03], [-0.02, 0.02, 0.07], 0.007, 0.007, 4); break;
  }
}
function buildSign(sg) {
  const n = sg.n; const x = sg.p[0], z = sg.p[2], y = groundY(x, z); const yaw = faceDir(n); const col = sg.color; const wh = '#FFF6E6';
  at(x, y, z, yaw, () => {
    s.sph('#F7F9FD', 0.2, [0, 0.0, 0], [1, 0.38, 1], { w: 10, h: 6 }); // snow at the foot
    s.cyl('#9A6A3A', 0.042, 0.042, 0.68, [0, 0.34, 0], [0, 0, 0], 8);
    for (let i = 0; i < 4; i++) s.cyl(i % 2 ? '#FFFFFF' : col, 0.049, 0.049, 0.14, [0, 0.12 + i * 0.14, 0], [0, 0, 0], 8); // painted bands
    s.shp(wh, rrect(0.80, 0.88, 0.12), 0.06, [0, 1.09, 0]); s.shp(col, rrect(0.70, 0.78, 0.09), 0.07, [0, 1.09, 0.002]);
    s.sph('#FAFBFE', 0.2, [0, 1.53, 0], [1.5, 0.28, 0.4], { w: 8, h: 5 }); // snow on the board
    // corner badge with the gift icon (kept off the numeral so a pear above a 1 never reads as an i)
    s.cyl('#162766', 0.115, 0.115, 0.02, [-0.25, 1.38, 0.037], [PI / 2, 0, 0], 20); s.cyl('#FFFFFF', 0.1, 0.1, 0.02, [-0.25, 1.38, 0.044], [PI / 2, 0, 0], 20);
    at(-0.25, 1.38, 0.052, 0, () => iconAt(sg.icon, col), 0.78);
    // button (round, at 0.62 m on the post) with a ring
    s.cyl('#FFFFFF', 0.07, 0.07, 0.02, [0, 0.62, 0.048], [PI / 2, 0, 0], 14); s.cyl('#E0353A', 0.052, 0.052, 0.04, [0, 0.62, 0.06], [PI / 2, 0, 0], 14); s.sph('#FF6B6B', 0.03, [0, 0.62, 0.082], [1, 1, 0.3], { w: 8, h: 5 });
    // lantern on top
    s.cyl('#9A6A3A', 0.03, 0.03, 0.1, [0, 1.58, 0], [0, 0, 0], 6);
    lanternHousing([0, 1.7, 0], '#E0353A', 0.085);
    const bi = registerBulb([0, 1.7, 0], { kind: 'sign', n, litT: ORD[n - 1], r: 0.085 });
    // numeral + glow quads (world space)
    const cc = (n - 1) % ATLAS_COLS, rr = floor((n - 1) / ATLAS_COLS); const u0 = cc / ATLAS_COLS, u1 = (cc + 1) / ATLAS_COLS, v1 = 1 - rr / ATLAS_ROWS, v0 = 1 - (rr + 1) / ATLAS_ROWS; const w = 0.93, h = 0.62, cy = 0.985;
    const corners = (zz, g = 0) => [[-w / 2 - g, cy - h / 2 - g, zz], [w / 2 + g, cy - h / 2 - g, zz], [w / 2 + g, cy + h / 2 + g, zz], [-w / 2 - g, cy + h / 2 + g, zz]].map(toWorld);
    NUMQ.add(corners(0.041), [u0, v0, u1, v1]); const gi = GLOWQ.add(corners(0.043, 0.0), [u0, v0, u1, v1], [0, 0, 0]);
    SIGN_DATA.push({ n, pos: [x, y, z], yaw, bulb: bi, glow: gi, head: toWorld([0, 1.7, 0]), button: toWorld([0, 0.62, 0.09]) });
  });
}

// ================================================================ keep-clear zones for scattered trees / posts
const CLEAR = [ // [cx, cz, hx, hz]  (rect)
  [-10.5, 11, 4.2, 4.6], [0.5, 10, 9.6, 7.6], [-4.5, 15.5, 1.4, 1.4], [0.4, 17, 5.5, 1.3], [0.4, 1.8, 3.4, 1.6], [-7.0, -3.8, 3.4, 1.8], [7.0, -8.8, 5.4, 3.6], [-9.5, -20.0, 6.2, 3.6], [-9.5, -15.8, 7.8, 1.8],
  [7.5, -21.0, 5.0, 5.0], [-8.5, -27.8, 7.0, 3.0], [9.5, -34.0, 7.0, 7.0], [0, -37.0, 7.0, 5.5], [3.0, 12.6, 2.2, 2.6], [-3.2, 9.6, 2.2, 2.2],
];
let LANE_S = []; const LANE_PTS = [];
const nearLane = (x, z) => { let m = 1e9; for (let i = 0; i < LANE_PTS.length; i += 2) m = min(m, hypot(x - LANE_PTS[i][0], z - LANE_PTS[i][1])); return m; };
function freeSpot(x, z, pad = 0, ignoreLane = false) {
  for (const c of CLEAR) if (abs(x - c[0]) < c[2] + pad && abs(z - c[1]) < c[3] + pad) return false;
  if (!ignoreLane && nearLane(x, z) < 3.2 + pad) return false; if (distToPoly(x, z, STREAM) < 3 + pad && x > 8) return false;
  for (const sg of SIGNS) if (hypot(x - sg.p[0], z - sg.p[2]) < 2.2 + pad) return false;
  for (const k of Object.values(K)) if (hypot(x - k[0], z - k[2]) < 2.6 + pad) return false;
  return true;
}

// ================================================================ lane (decal ribbon + candy posts with lanterns that light day by day)
const LANE_POSTS = [];
function buildLane() {
  const sm = laneSamples(); LANE_S = sm; for (const p of sm) LANE_PTS.push([p.x, p.z]);
  dRibbon(sm, [{ o: -1.5, c: '#F2F5FB' }, { o: -1.15, c: '#D9E2F5' }, { o: -0.5, c: '#C2D0EC' }, { o: 0.5, c: '#C2D0EC' }, { o: 1.15, c: '#D9E2F5' }, { o: 1.5, c: '#F2F5FB' }], 0.02);
  dRibbon(sm, [{ o: -0.42, c: '#B4C4E6' }, { o: -0.3, c: '#A9BBE0' }, { o: -0.18, c: '#B4C4E6' }], 0.02); dRibbon(sm, [{ o: 0.18, c: '#B4C4E6' }, { o: 0.3, c: '#A9BBE0' }, { o: 0.42, c: '#B4C4E6' }], 0.026);
  const keys = [K[0], K[3], K[4], PLACES.gate, K[5], K[6], K[7], K[8], K[9], K[10], K[11]]; const days = [3, 4, 5, 5, 6, 7, 8, 9, 10, 11];
  const idx = keys.map((k) => { let bi = 0, bd = 1e9; sm.forEach((p, i) => { const d = hypot(p.x - k[0], p.z - k[2]); if (d < bd) { bd = d; bi = i; } }); return bi; });
  const segOf = (i) => { if (i <= idx[0]) return { day: 1 }; for (let k = 0; k < idx.length - 1; k++) if (i <= idx[k + 1]) { if (k === 0) return { day: (i - idx[0]) < (idx[1] - idx[0]) * 0.5 ? 2 : 3 }; return { day: days[k] }; } return { day: 11 }; };
  let n = 0, placed = 0;
  for (let sdist = 2.5; sdist < sm.at(-1).s - 1; sdist += 5) {
    const i = min(sm.length - 1, Math.round(sdist / 0.3)); const p = sm[i], pa = sm[max(0, i - 6)], pc = sm[min(sm.length - 1, i + 6)];
    const cr = (p.x - pa.x) * (pc.z - p.z) - (p.z - pa.z) * (pc.x - p.x); const side = abs(cr) > 0.02 ? (cr > 0 ? -1 : 1) : (n % 2 ? 1 : -1); // outer edge of the bend
    const x = p.x - p.tz * 1.45 * side * -1, z = p.z + p.tx * 1.45 * side * -1;
    n++;
    let ok = true; for (const k of Object.values(K)) if (hypot(x - k[0], z - k[2]) < 1.3) ok = false; for (const sg of SIGNS) if (hypot(x - sg.p[0], z - sg.p[2]) < 1.25) ok = false;
    if (hypot(x - 3.8, z - 4.0) < 1.9) ok = false; if (x > -1.6 && x < 3.2 && z > 0.8 && z < 2.5) ok = false; if (x < -6.4 && z > 10 && z < 14) ok = false;
    if (!ok) continue; const day = segOf(i).day; const litT = ORD[day - 1]; placed++; const withLantern = placed % 2 === 0;
    LANE_POSTS.push({ x, z, day, litT, lantern: withLantern });
    candyCane(x, z, 1.15, atan2(p.tx, p.tz) + PI / 2 * (side > 0 ? 1 : -1) * 0 + (side > 0 ? 0 : PI), withLantern ? (pos) => { lanternHousing(pos, ['#E0353A', '#2F9A52', '#2C4FB8', '#E8A91A'][placed % 4], 0.06); registerBulb(pos, { kind: 'lane', n: day, litT, r: 0.06 }); } : null);
    if (!withLantern) { s.sph('#2F9A52', 0.09, [x, groundY(x, z) + 0.2, z], [1.4, 0.7, 1.4], { w: 6, h: 5 }); s.sph('#E0353A', 0.03, [x + 0.05, groundY(x, z) + 0.27, z], [1, 1, 1], { w: 5, h: 4 }); }
  }
}

// ================================================================ the cottage (pale sky-blue walls, icing trim, scalloped pink-red roof, round yellow door, round windows)
const SMOKE = { p: [-11.8, 5.3, 10.0] };
function buildCottage() {
  const W = 5.5, D = 6, Hh = 2.5; const WALL = '#A9D8F0', ICE = '#FFFFFF';
  at(-10.5, 0, 11, 0, () => {
    s.box(WALL, W, Hh, D, [0, Hh / 2, 0], [0, 0, 0], { v: 0.04 });
    s.box(ICE, W + 0.16, 0.2, D + 0.16, [0, 0.1, 0]); s.box(ICE, W + 0.2, 0.17, D + 0.2, [0, Hh - 0.02, 0]); // base and top icing band
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.box(ICE, 0.17, Hh, 0.17, [sx * W / 2, Hh / 2, sz * D / 2]);
    const r = rng(11); for (let i = 0; i < 26; i++) { const along = -D / 2 + 0.15 + i * (D - 0.3) / 25; const l = 0.12 + r() * 0.16; for (const sx of [-1, 1]) { s.cap(ICE, 0.045, l, [sx * (W / 2 + 0.1), Hh - 0.1 - l / 2, along], [0, 0, 0]); } }
    for (let i = 0; i < 20; i++) { const along = -W / 2 + 0.15 + i * (W - 0.3) / 19; const l = 0.12 + r() * 0.16; for (const sz of [-1, 1]) s.cap(ICE, 0.045, l, [along, Hh - 0.1 - l / 2, sz * (D / 2 + 0.1)], [0, 0, 0]); }
    // roof: ridge along z, scalloped pink-red tiles, snow cap
    const rise = 1.78, span = W / 2 + 0.5, th = Math.atan2(rise, span), Ls = hypot(span, rise), yE = Hh + 0.02, yR = Hh + rise;
    for (const sx of [-1, 1]) {
      at(sx * span / 2, (yE + yR) / 2, 0, 0, () => {
        s.box('#D63A5F', Ls, 0.12, D + 0.9, [0, 0, 0]);
        const rows = 11; const rr = rng(5 + sx);
        for (let j = 0; j < rows; j++) { const xs = sx * (-Ls / 2 + (j + 0.5) * Ls / rows);
          const col = j % 2 ? '#F25C7A' : '#E8466B'; const nz = Math.ceil((D + 0.8) / 0.36);
          for (let i = 0; i <= nz; i++) { const zz = -(D + 0.8) / 2 + i * (D + 0.8) / nz + (j % 2 ? 0.18 : 0); if (abs(zz) > (D + 0.9) / 2) continue; s.cyl(col, 0.21, 0.21, 0.04, [xs, 0.075 + j * 0.003, zz], [0, 0, 0], 12, { v: 0.1 }); }
        }
      }, 1, 0, -sx * th);
    }
    // snow cap
    s.sph('#FAFBFE', 0.5, [0, yR + 0.04, 0], [1, 0.42, (D + 0.9) / 2 / 0.5], { w: 10, h: 6 });
    for (const sx of [-1, 1]) { at(sx * span * 0.3, yR - rise * 0.3 + 0.03, 0, 0, () => { s.box('#FAFBFE', 1.0, 0.1, D + 0.6, [0, 0.09, 0]); for (let i = 0; i < 18; i++) s.sph('#FAFBFE', 0.2, [sx * 0.5, 0.08, -(D + 0.6) / 2 + (i + 0.5) * (D + 0.6) / 18], [1.2, 0.5, 1], { w: 6, h: 4 }); }, 1, 0, -sx * th); }
    // gable ends (south +z, north -z): wall triangle, white bargeboards, round attic window
    for (const sz of [-1, 1]) {
      s.shp(WALL, polyShape([[-W / 2, 0], [W / 2, 0], [0, rise]]), 0.14, [0, Hh, sz * (D / 2 - 0.02)]);
      for (const sx of [-1, 1]) s.rod(ICE, [sx * (span + 0.08), yE - 0.04, sz * (D / 2 + 0.55)], [0, yR + 0.07, sz * (D / 2 + 0.55)], 0.06, 0.06, 6);
      s.cyl(ICE, 0.36, 0.36, 0.1, [0, Hh + 0.78, sz * (D / 2 + 0.07)], [PI / 2, 0, 0], 20); s.cyl('#FFE9B0', 0.28, 0.28, 0.11, [0, Hh + 0.78, sz * (D / 2 + 0.08)], [PI / 2, 0, 0], 20);
      s.box(ICE, 0.05, 0.56, 0.12, [0, Hh + 0.78, sz * (D / 2 + 0.1)]); s.box(ICE, 0.56, 0.05, 0.12, [0, Hh + 0.78, sz * (D / 2 + 0.1)]);
    }
    // east wall (+x): round yellow door and two round windows
    const ex = W / 2; const dz = 0.6;
    s.cyl('#FFD23F', 0.5, 0.5, 0.1, [ex + 0.03, 0.9, dz], [0, 0, PI / 2], 20); s.box('#FFD23F', 0.1, 0.9, 1.0, [ex + 0.03, 0.45, dz]);
    s.tor(ICE, 0.55, 0.06, [ex + 0.08, 0.9, dz], [0, PI / 2, 0], PI, [6, 14]); s.rod(ICE, [ex + 0.08, 0, dz - 0.55], [ex + 0.08, 0.9, dz - 0.55], 0.06, 0.06, 6); s.rod(ICE, [ex + 0.08, 0, dz + 0.55], [ex + 0.08, 0.9, dz + 0.55], 0.06, 0.06, 6);
    for (const q of [-0.25, 0.25]) s.box('#E8B91A', 0.02, 1.35, 0.025, [ex + 0.09, 0.68, dz + q]); s.sph('#E0353A', 0.045, [ex + 0.1, 0.6, dz - 0.32], [1, 1, 1], { w: 6, h: 5 });
    wreath([ex + 0.13, 0.98, dz], PI / 2, 0.27, 7, true);
    for (const wz of [-1.7, 2.55]) {
      s.tor(ICE, 0.43, 0.07, [ex + 0.04, 1.6, wz], [0, PI / 2, 0], TAU, [6, 20]); s.cyl('#E6F2FF', 0.42, 0.42, 0.07, [ex + 0.02, 1.6, wz], [0, 0, PI / 2], 20);
      s.box(ICE, 0.06, 0.82, 0.04, [ex + 0.07, 1.6, wz]); s.box(ICE, 0.06, 0.04, 0.82, [ex + 0.07, 1.6, wz]);
      s.sph('#FF8FB1', 0.18, [ex + 0.03, 1.6, wz - 0.3], [0.4, 1.1, 0.4], { w: 6, h: 5 }); s.sph('#FF8FB1', 0.18, [ex + 0.03, 1.6, wz + 0.3], [0.4, 1.1, 0.4], { w: 6, h: 5 });
      s.box('#8A5A32', 0.3, 0.2, 0.9, [ex + 0.2, 1.0, wz]); s.sph('#2F9A52', 0.2, [ex + 0.2, 1.17, wz], [1, 0.6, 2], { w: 8, h: 5 }); for (let i = 0; i < 4; i++) s.sph(['#E0353A', '#FFD34D', '#FF8FB1', '#E0353A'][i], 0.05, [ex + 0.22, 1.25, wz - 0.3 + i * 0.2], [1, 1, 1], { w: 5, h: 4 });
      s.sph('#FAFBFE', 0.15, [ex + 0.2, 1.1, wz], [1, 0.3, 3], { w: 6, h: 4 });
    }
    for (const wz of [-1.3, 1.5]) { s.tor(ICE, 0.4, 0.07, [-ex - 0.04, 1.6, wz], [0, PI / 2, 0], TAU, [6, 18]); s.cyl('#E6F2FF', 0.39, 0.39, 0.07, [-ex - 0.02, 1.6, wz], [0, 0, PI / 2], 18); s.box(ICE, 0.06, 0.78, 0.04, [-ex - 0.07, 1.6, wz]); s.box(ICE, 0.06, 0.04, 0.78, [-ex - 0.07, 1.6, wz]); }
    // chimney
    s.box('#C65A48', 0.62, 1.5, 0.62, [-1.2, yE + 1.05, -1.0]); s.box(ICE, 0.78, 0.14, 0.78, [-1.2, yE + 1.8, -1.0]); s.sph('#FAFBFE', 0.38, [-1.2, yE + 1.92, -1.0], [1, 0.3, 1], { w: 8, h: 5 });
    // porch lamp and fairy lights on the east eave and the south gable edges
    lanternHousing([ex + 0.2, 1.95, dz + 0.9], '#E0353A', 0.07); bulb('#FFF1CF', 0.07, [ex + 0.2, 1.95, dz + 0.9], 0.34, 'porch');
    const ey = yE - 0.1; const ox = span + 0.02; const hooks = 8; const cols = PAL;
    for (let h = 0; h < hooks; h++) { const za = -D / 2 - 0.3 + h * (D + 0.6) / hooks, zb = -D / 2 - 0.3 + (h + 1) * (D + 0.6) / hooks; for (let k = 0; k <= 5; k++) { const u = k / 5; const sag = 0.16 * 4 * u * (1 - u); const zz = lerp(za, zb, u); bulb(cols[(h * 3 + k) % 6], 0.038, [ox, ey - sag, zz], 0.2, 'fairy'); } }
    s.rod('#2B6E3F', [ox, ey, -D / 2 - 0.3], [ox, ey, D / 2 + 0.3], 0.008, 0.008, 4);
    for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9; bulb(cols[(k + (sx > 0 ? 2 : 0)) % 6], 0.038, [sx * (span - u * span), yE - 0.04 + u * (yR - yE + 0.1), D / 2 + 0.6], 0.2, 'fairy'); }
  });
  icicles(-10.5 + 3.05, 8.0, -10.5 + 3.05, 14.0, 2.55, 20, 3);
  // doormat (flush) and a little path stone circle at the threshold
  dDisc(-7.1, 11.6, 0.55, '#E0353A', 0.016, 20); dDisc(-7.1, 11.6, 0.4, '#FFFFFF', 0.02, 20); dDisc(-7.1, 11.6, 0.24, '#E0353A', 0.024, 16);
  for (const [x, z, r] of [[-11, 8.1, 0.6], [-9.2, 7.9, 0.5], [-13.3, 12, 0.7], [-8, 15, 0.55], [-12.5, 15, 0.5]]) snowDrift(x, z, r, 0.28, 1.5, 1);
}

// ================================================================ the garden fence, gate arch, snowman, candy-cane posts
const FENCE = PLACES.fence; const inCottage = (x, z) => x < -7.2 && x > -14 && z > 7.4 && z < 14.6;
const fencePt = (phi) => [FENCE.cx + FENCE.rx * cos(phi), FENCE.cz + FENCE.rz * sin(phi)];
function buildFence() {
  const PH0 = 150 * PI / 180, PH1 = 400 * PI / 180; const pts = []; let L = 0; let prev = fencePt(PH0); pts.push({ x: prev[0], z: prev[1], phi: PH0, L: 0 });
  for (let i = 1; i <= 2400; i++) { const phi = lerp(PH0, PH1, i / 2400); const p = fencePt(phi); L += hypot(p[0] - prev[0], p[1] - prev[1]); pts.push({ x: p[0], z: p[1], phi, L }); prev = p; }
  const at1 = (l) => { let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].L < l) lo = m; else hi = m; } const a = pts[lo], c = pts[hi]; const u = (l - a.L) / ((c.L - a.L) || 1); const x = lerp(a.x, c.x, u), z = lerp(a.z, c.z, u); return { x, z, tx: (c.x - a.x) / (hypot(c.x - a.x, c.z - a.z) || 1), tz: (c.z - a.z) / (hypot(c.x - a.x, c.z - a.z) || 1) }; };
  const gateD = hypot(PLACES.gate[0] - 3.8, PLACES.gate[2] - 4.0); const nearGate = (x, z) => hypot(x - 3.8, z - 4.0) < 1.02;
  const rails = [0.2, 0.5]; const step = 0.17; let np = 0;
  for (let l = 0; l < L; l += step) { const p = at1(l); if (inCottage(p.x, p.z) || nearGate(p.x, p.z)) continue; const yaw = atan2(p.tx, p.tz) + PI / 2; const y = groundY(p.x, p.z);
    const col = ['#FFFFFF', '#FFF4F8', '#F4F9FF'][np++ % 3]; at(p.x, y, p.z, yaw, () => { s.box(col, 0.1, 0.62, 0.032, [0, 0.31 + 0.02, 0]); s.box(col, 0.07, 0.07, 0.032, [0, 0.67, 0], [0, 0, PI / 4]); s.sph('#FAFBFE', 0.05, [0, 0.72, 0], [1.2, 0.5, 0.5], { w: 6, h: 4 }); }); }
  // rails as rods between samples
  let prevP = null; for (let l = 0; l < L; l += 0.45) { const p = at1(l); const skip = inCottage(p.x, p.z) || nearGate(p.x, p.z); if (prevP && !skip && !prevP.skip) { for (const h of rails) s.rod('#BFD9F2', [prevP.x, groundY(prevP.x, prevP.z) + h, prevP.z], [p.x, groundY(p.x, p.z) + h, p.z], 0.022, 0.022, 5); } prevP = { x: p.x, z: p.z, skip }; }
  // posts every 1.8 m with caps, bows or holly
  let k = 0; for (let l = 0.4; l < L; l += 1.8) { const p = at1(l); k++; if (inCottage(p.x, p.z) || nearGate(p.x, p.z)) continue; const y = groundY(p.x, p.z); const yaw = atan2(p.tx, p.tz) + PI / 2;
    at(p.x, y, p.z, yaw, () => { s.box('#FFFFFF', 0.12, 0.86, 0.12, [0, 0.43, 0]); s.box('#E0353A', 0.125, 0.07, 0.125, [0, 0.5, 0]); s.sph('#FAFBFE', 0.1, [0, 0.9, 0], [1, 0.6, 1], { w: 8, h: 5 });
      if (k % 3 === 0) { s.sph('#E0353A', 0.07, [-0.09, 0.62, 0.075], [1, 0.7, 0.5], { w: 6, h: 5 }); s.sph('#E0353A', 0.07, [0.09, 0.62, 0.075], [1, 0.7, 0.5], { w: 6, h: 5 }); s.sph('#B8232B', 0.04, [0, 0.62, 0.085], [1, 1, 0.8], { w: 5, h: 4 }); }
      else if (k % 3 === 1) { s.sph('#2F9A52', 0.07, [0, 0.62, 0.075], [1.4, 0.6, 0.6], { w: 6, h: 5 }); s.sph('#E0353A', 0.025, [0.03, 0.65, 0.1], [1, 1, 1], { w: 4, h: 4 }); } }); }
  // the gate arch (candy posts, striped arch, wreath front and back)
  const ang = Math.atan2(0.306, 0.952); const gy = groundY(3.8, 4.0);
  at(3.8, gy, 4.0, -ang, () => {
    for (const sx of [-1, 1]) { for (let i = 0; i < 7; i++) s.cyl(i % 2 ? '#FFFFFF' : '#E0353A', 0.075, 0.075, 1.3 / 7 + 0.002, [sx * 0.95, 1.3 / 14 + i * 1.3 / 7, 0], [0, 0, 0], 10); s.sph('#FFC933', 0.09, [sx * 0.95, 0.04, 0], [1.3, 0.5, 1.3], { w: 8, h: 5 }); }
    for (let i = 0; i < 8; i++) s.tor(i % 2 ? '#FFFFFF' : '#E0353A', 0.95, 0.07, [0, 1.3, 0], [0, 0, i * PI / 8], PI / 8 + 0.01, [6, 6]);
    wreath([0, 1.75, 0.08], 0, 0.3, 8, true); wreath([0, 1.75, -0.08], PI, 0.3, 8, true); s.sph('#FFC933', 0.12, [0, 2.3, 0], [1, 1, 1], { w: 8, h: 6 });
    for (let k2 = 0; k2 < 9; k2++) { const a = PI * (k2 + 0.5) / 9; bulb(PAL[k2 % 6], 0.035, [cos(a) * 0.95, 1.3 + sin(a) * 0.95, 0.1], 0.2, 'fairy'); }
  });
}
function snowmanAt(x, z, yaw, sc = 1, hat = '#2B2A3A', scarf = '#E0353A', band = '#E0353A') {
  at(x, groundY(x, z), z, yaw, () => {
    s.sph('#F7F9FD', 0.5, [0, 0.46, 0], [1, 0.95, 1], { w: 14, h: 10 }); s.sph('#F7F9FD', 0.37, [0, 1.12, 0], [1, 0.95, 1], { w: 14, h: 10 }); s.sph('#F7F9FD', 0.29, [0, 1.62, 0], [1, 1, 1], { w: 14, h: 10 });
    for (const sx of [-1, 1]) { s.sph('#1D1F2A', 0.034, [sx * 0.1, 1.68, 0.26], [1, 1, 0.6], { w: 6, h: 5 }); s.sph('#FFFFFF', 0.012, [sx * 0.1 + 0.01, 1.7, 0.285], [1, 1, 1], { w: 4, h: 4 }); s.sph('#FF9FB0', 0.05, [sx * 0.17, 1.58, 0.22], [1, 0.7, 0.3], { w: 6, h: 5 }); }
    s.cone('#FF8A2A', 0.045, 0.28, [0, 1.6, 0.36], [PI / 2, 0, 0], 8); for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; s.sph('#2B2A3A', 0.016, [sin(a) * 0.13, 1.53 - 0.03 * cos(a * 2), 0.23 + 0.0], [1, 1, 1], { w: 4, h: 4 }); }
    for (let i = 0; i < 3; i++) s.sph(['#E0353A', '#2C4FB8', '#E8B91A'][i], 0.04, [0, 1.2 - i * 0.18, 0.36], [1, 1, 0.6], { w: 6, h: 5 });
    s.cyl(hat, 0.15, 0.15, 0.2, [0, 1.99, 0], [0, 0, 0], 12); s.cyl(hat, 0.27, 0.27, 0.03, [0, 1.89, 0], [0, 0, 0], 14); s.cyl(band, 0.152, 0.152, 0.05, [0, 1.93, 0], [0, 0, 0], 12); s.sph('#FFFFFF', 0.04, [0, 2.12, 0], [1, 0.6, 1], { w: 5, h: 4 });
    s.tor(scarf, 0.25, 0.06, [0, 1.36, 0], [PI / 2, 0, 0], TAU, [6, 14]); s.tor('#FFFFFF', 0.25, 0.062, [0, 1.36, 0], [PI / 2, 0, 0.3], 1.0, [6, 6]); s.box(scarf, 0.1, 0.34, 0.04, [0.12, 1.2, 0.2], [0, 0, 0.2]);
    for (const sx of [-1, 1]) { s.rod('#6E4A2E', [sx * 0.34, 1.15, 0], [sx * 0.95, 1.5, 0.1], 0.025, 0.014, 5); s.rod('#6E4A2E', [sx * 0.7, 1.38, 0.05], [sx * 0.85, 1.7, 0.08], 0.012, 0.008, 4); s.sph(scarf, 0.07, [sx * 0.95, 1.5, 0.1], [1, 1, 1], { w: 6, h: 5 }); }
  }, sc);
  snowDrift(x, z, 0.8 * sc, 0.12, 1, 1);
}
function buildSnowmanAndCanes() {
  snowmanAt(-4.5, 15.5, -0.25);
  for (const [x, z, yaw, sc, h, sf, bd] of [[12.6, -3.6, 0.3, 1.15, '#2447B8', '#FFD34D', '#FFD34D'], [-12.4, -9.0, -0.5, 0.95, '#8E5CC8', '#2FB5A6', '#FFFFFF'], [13.6, -13.5, 0.4, 1.3, '#E0353A', '#FFFFFF', '#2F9A52'], [-12.8, -35, -0.3, 1.0, '#2FB5A6', '#E0353A', '#FFFFFF'], [12.2, 5.6, 0.2, 0.8, '#E8883A', '#2447B8', '#FFFFFF']]) snowmanAt(x, z, yaw, sc, h, sf, bd);
  const xs = [-3.2, -1.6, 0, 1.6, 3.0]; xs.forEach((x, i) => { candyCane(x, 17, 1.25, i % 2 ? PI : 0); });
  for (let i = 0; i + 1 < xs.length; i++) bunting([xs[i] + (i % 2 ? -0.17 : 0.17) * 0, groundY(xs[i], 17) + 1.25, 17], [xs[i + 1], groundY(xs[i + 1], 17) + 1.25, 17], 5, 0.3, 0.17, 0.15, [FLAGS[i % 7], FLAGS[(i + 2) % 7], FLAGS[(i + 4) % 7]]);
}

// ================================================================ station 1: the pear tree (hero piece; the perch branch tip (-2.4,1.65,10.4) really exists)
const PERCH_TIP = [-2.4, 1.65, 10.4];
function buildPearTree() {
  const x0 = -3.2, z0 = 9.6; const r = rng(77); const BARK = ['#8B5E3C', '#7C5232', '#94663F'];
  const tip = PERCH_TIP; const far = [-22, 9, 6]; const dd = sub3(far, tip); const dl = len3(dd); const dir = dd.map((v) => v / dl);
  const nearCorridor = (p, rad) => { // distance from p to the flight corridor (tip -> 4.5 m toward the approach) and to the tip itself
    const w = sub3(p, tip); const tt = clamp((w[0] * dir[0] + w[1] * dir[1] + w[2] * dir[2]) / 4.5 * 1, 0, 4.5); const q = [tip[0] + dir[0] * tt, tip[1] + dir[1] * tt, tip[2] + dir[2] * tt]; return len3(sub3(p, q)) < rad + 0.45; };
  // trunk: gently curved, tapering
  const T = [[x0, 0, z0], [x0 + 0.02, 0.5, z0 + 0.0], [x0 + 0.0, 1.0, z0 - 0.02], [x0 - 0.03, 1.5, z0 - 0.02], [x0 - 0.04, 2.0, z0 + 0.0], [x0 - 0.02, 2.45, z0 + 0.02], [x0, 2.8, z0]];
  const R = [0.3, 0.23, 0.2, 0.175, 0.15, 0.13, 0.1];
  for (let i = 0; i < T.length - 1; i++) s.rod(BARK[i % 3], T[i], T[i + 1], R[i], R[i + 1], 12);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; s.rod('#7C5232', [x0 + cos(a) * 0.15, 0.25, z0 + sin(a) * 0.15], [x0 + cos(a) * 0.62, 0.0, z0 + sin(a) * 0.62], 0.1, 0.035, 6); }
  for (const [px, py, pz, rr] of [[0.12, 0.8, 0.17, 0.05], [-0.1, 1.3, 0.16, 0.045], [0.05, 1.8, -0.14, 0.05]]) s.sph('#5C3C22', rr, [x0 + px, py, z0 + pz], [1, 1.3, 0.7], { w: 6, h: 5 }); // knots
  s.sph('#F7F9FD', 0.9, [x0, 0.0, z0], [1, 0.25, 1], { w: 12, h: 6 });
  // limbs
  const limbs = [[0.6, 0.9, 2.0], [2.2, 1.1, 2.2], [3.5, 0.95, 2.3], [4.6, 1.2, 2.1], [5.6, 0.7, 2.25], [1.4, 0.2, 2.65]];
  for (const [a, rad, y] of limbs) s.rod('#8B5E3C', [x0, y - 0.2, z0], [x0 + cos(a) * rad * 1.15, y + 0.6, z0 + sin(a) * rad * 1.15], 0.085, 0.035, 7);
  // the perch branch (reachable: it ends exactly at the mark), a side twig with leaves, a knob at the tip
  s.rod('#8B5E3C', [x0 + 0.02, 1.22, z0 + 0.03], tip, 0.075, 0.042, 8); s.sph('#7C5232', 0.052, tip, [1, 1, 1], { w: 8, h: 6 });
  const mid = lerp3([x0, 1.22, z0], tip, 0.55); s.rod('#8B5E3C', mid, [mid[0] - 0.28, mid[1] + 0.35, mid[2] + 0.1], 0.035, 0.015, 5); for (const [dx, dy, dz] of [[-0.3, 0.38, 0.1], [-0.2, 0.25, 0.14], [-0.38, 0.3, 0.0]]) s.sph('#58BB62', 0.1, [mid[0] + dx, mid[1] + dy, mid[2] + dz], [1.4, 0.5, 1], { w: 7, h: 5 });
  { const q = lerp3([x0, 1.22, z0], tip, 0.4); s.sph('#FAFBFE', 0.07, [q[0], q[1] + 0.07, q[2]], [2.2, 0.4, 1.1], { w: 7, h: 4, rot: [0, -0.78, 0] }); } // a little snow on the branch (away from the tip)
  // canopy of many soft puffs (open on the flight-corridor side)
  const GR = ['#3FA95C', '#2F9A52', '#58BB62', '#2A8A4E', '#4CB35F']; const C = [x0, 2.6, z0]; const puffs = [];
  for (let i = 0; i < 700 && puffs.length < 190; i++) {
    const th = r() * TAU, ph = Math.acos(2 * r() - 1), rho = 0.5 + 0.5 * Math.cbrt(r()); const px = C[0] + sin(ph) * cos(th) * 1.75 * rho, py = C[1] + cos(ph) * 1.0 * rho, pz = C[2] + sin(ph) * sin(th) * 1.75 * rho; const rad = 0.16 + r() * r() * 0.3;
    if (py < 1.95) continue; if (len3(sub3([px, py, pz], tip)) < rad + 0.6) continue; if (nearCorridor([px, py, pz], rad)) continue; puffs.push([px, py, pz, rad, rho]);
  }
  for (const [px, py, pz, rad, rho] of puffs) { const lite = py > 2.9 && r() < 0.35; s.sph(lite ? '#6BCB6E' : GR[floor(r() * 5)], rad, [px, py, pz], [1, 0.8, 1], { w: 8, h: 6, v: 0.12 });
    if (rho > 0.8) for (let k = 0; k < 2; k++) { const a2 = r() * TAU; s.sph(r() < 0.5 ? '#4CB35F' : '#7BD16A', rad * 0.5, [px + cos(a2) * rad * 0.9, py + (r() - 0.4) * rad * 0.6, pz + sin(a2) * rad * 0.9], [1.7, 0.4, 0.9], { w: 6, h: 4, rot: [0, a2, 0.2] }); }
    if (py > 2.8 && r() < 0.55) s.sph('#FAFBFE', rad * 0.8, [px, py + rad * 0.55, pz], [1, 0.26, 1], { w: 7, h: 4 }); }
  s.sph('#2A8A4E', 0.9, [x0, 2.4, z0], [1, 0.8, 1], { w: 10, h: 7 }); // fill the middle so no gaps show the trunk through
  // pears, baubles, lanterns, lights
  let np = 0; for (let i = 0; i < 200 && np < 22; i++) {
    const th = r() * TAU, rho = 1.15 + r() * 0.6; const px = x0 + cos(th) * rho, pz = z0 + sin(th) * rho, py = 1.95 + r() * 0.5; const p = [px, py, pz];
    if (len3(sub3(p, tip)) < 0.75 || nearCorridor(p, 0.15)) continue; np++;
    s.rod('#6B4A2A', [px, py + 0.22, pz], [px, py + 0.1, pz], 0.01, 0.01, 4); s.sph('#F3C233', 0.13, [px, py, pz], [1, 1.12, 1], { w: 9, h: 7 }); s.sph('#F3C233', 0.085, [px, py + 0.15, pz], [1, 1, 1], { w: 8, h: 6 }); s.sph('#F0A22A', 0.05, [px + 0.09, py - 0.04, pz + 0.06], [1, 1, 0.5], { w: 5, h: 4 }); s.sph('#58BB62', 0.06, [px + 0.07, py + 0.27, pz], [1.7, 0.4, 0.9], { w: 5, h: 4 });
  }
  const bc = ['#E0353A', '#2C4FB8', '#FF8FB1', '#E8B91A', '#2FB5A6', '#B48AE6']; let nb = 0;
  for (let i = 0; i < 100 && nb < 14; i++) { const th = r() * TAU, rho = 1.3 + r() * 0.5; const px = x0 + cos(th) * rho, pz = z0 + sin(th) * rho, py = 1.95 + r() * 0.75; const p = [px, py, pz]; if (len3(sub3(p, tip)) < 0.8 || nearCorridor(p, 0.1)) continue;
    s.rod('#E8DCC0', [px, py + 0.2, pz], [px, py + 0.08, pz], 0.006, 0.006, 3); s.sph(bc[nb % 6], 0.075, [px, py, pz], [1, 1, 1], { w: 10, h: 8 }); s.cyl('#E8B91A', 0.025, 0.025, 0.03, [px, py + 0.085, pz], [0, 0, 0], 6); s.sph('#FFFFFF', 0.018, [px - 0.025, py + 0.03, pz + 0.045], [1, 1, 0.6], { w: 4, h: 4 }); nb++; }
  for (let i = 0; i < 28; i++) { const a = i * 0.55; const rho = 1.35 + 0.25 * sin(i * 1.7); const px = x0 + cos(a) * rho, pz = z0 + sin(a) * rho, py = 2.0 + 0.8 * (i / 28); if (len3(sub3([px, py, pz], tip)) < 0.8 || nearCorridor([px, py, pz], 0.1)) continue; bulb(PAL[i % 6], 0.032, [px, py, pz], 0.2, 'fairy'); }
  s.sph('#E0353A', 0.09, [x0 + 0.17, 0.92, z0 + 0.17], [1, 0.7, 0.5], { w: 7, h: 5, rot: [0, -0.8, 0.5] }); s.sph('#E0353A', 0.09, [x0 + 0.06, 0.92, z0 + 0.23], [1, 0.7, 0.5], { w: 7, h: 5, rot: [0, -0.2, -0.5] }); s.tor('#E0353A', 0.205, 0.03, [x0, 0.9, z0], [PI / 2, 0, 0], TAU, [4, 18]); // red ribbon around the trunk
  at(x0, 3.62, z0, 0, () => s.shp('#FFC933', SHAPES.star5, 0.1, [0, 0, 0], [0, 0, 0], [0.26, 0.26, 1], 0.02));
  giftBox([x0 - 0.8, 0, z0 + 0.6], 0.34, 0.26, 0.3, '#E0353A', '#FFFFFF', 0.4); giftBox([x0 + 0.55, 0, z0 + 0.95], 0.28, 0.2, 0.28, '#2C4FB8', '#FFD34D', -0.3); giftBox([x0 - 0.5, 0, z0 + 1.1], 0.22, 0.34, 0.22, '#2FB5A6', '#FFFFFF', 0.9);
}

// ================================================================ station 2: dovecote (white pole, lilac house, pink roof, two round doors, ledge at y 1.47)
function buildDovecote() {
  const cx = 0.2; const y0 = groundY(cx, 8.1);
  at(cx, y0, 8.0, 0, () => {
    s.cyl('#FFFFFF', 0.05, 0.065, 1.45, [0, 0.72, 0.1], [0, 0, 0], 10); for (let i = 0; i < 3; i++) s.cyl(i % 2 ? '#FFFFFF' : '#FF8FB1', 0.07, 0.07, 0.12, [0, 0.16 + i * 0.12, 0.1], [0, 0, 0], 10);
    s.sph('#F7F9FD', 0.35, [0, 0, 0.1], [1, 0.3, 1], { w: 10, h: 6 }); s.sph('#FF8FB1', 0.06, [0.25, 0.06, 0.25], [1, 1, 1], { w: 5, h: 4 }); s.sph('#FFD34D', 0.06, [-0.22, 0.05, 0.3], [1, 1, 1], { w: 5, h: 4 });
    // ledge: top surface at y 1.47 (spans z 7.85..8.7 absolute) with a scalloped lip
    s.box('#FFFFFF', 0.96, 0.05, 0.72, [0, 1.445, 0.36]); s.box('#FF8FB1', 0.96, 0.025, 0.04, [0, 1.46, 0.71]); for (let i = 0; i < 7; i++) s.sph('#FF8FB1', 0.07, [-0.42 + i * 0.14, 1.435, 0.71], [1, 0.7, 0.6], { w: 6, h: 5 });
    for (const sx of [-1, 1]) s.rod('#E8E0F5', [sx * 0.35, 1.4, 0.35], [sx * 0.35, 1.2, 0.05], 0.02, 0.02, 5);
    s.box('#C8B2EA', 0.7, 0.55, 0.45, [0, 1.495 + 0.275, 0]); s.box('#FFFFFF', 0.72, 0.04, 0.47, [0, 1.495, 0]);
    // gabled pink roof (ridge along x)
    for (const sz of [-1, 1]) at(0, 2.08, sz * 0.13, 0, () => s.box('#FF8FB1', 0.9, 0.05, 0.4, [0, 0, 0], [sz * 0.5, 0, 0]), 1);
    for (const sz of [-1, 1]) for (let i = 0; i < 5; i++) at(0, 2.075, sz * 0.14, 0, () => s.sph('#FF6F9B', 0.07, [-0.34 + i * 0.17, -0.05, sz * 0.15], [1, 0.5, 1], { w: 6, h: 4 }));
    s.sph('#FAFBFE', 0.45, [0, 2.33, 0], [1, 0.12, 0.35], { w: 8, h: 4 }); s.shp('#FFC933', SHAPES.star5, 0.04, [0, 2.46, 0], [0, 0, 0], [0.09, 0.09, 1], 0.01);
    s.shp('#C8B2EA', polyShape([[-0.225, 0], [0.225, 0], [0, 0.26]]), 0.05, [0.352, 2.07, 0], [0, PI / 2, 0]); s.shp('#C8B2EA', polyShape([[-0.225, 0], [0.225, 0], [0, 0.26]]), 0.05, [-0.352, 2.07, 0], [0, PI / 2, 0]);
    for (const sx of [-1, 1]) { s.cyl('#FFFFFF', 0.115, 0.115, 0.04, [sx * 0.17, 1.8, 0.225], [PI / 2, 0, 0], 14); s.cyl('#4B3A66', 0.085, 0.085, 0.05, [sx * 0.17, 1.8, 0.23], [PI / 2, 0, 0], 14); s.rod('#E8C88A', [sx * 0.17, 1.62, 0.2], [sx * 0.17, 1.62, 0.34], 0.012, 0.012, 4); }
    s.shp('#FF5C8A', SHAPES.heart, 0.04, [0, 2.0, 0.235], [0, 0, 0], [0.12, 0.12, 1], 0.01);
    for (let i = 0; i < 3; i++) { const sx = (i - 1) * 0.2; s.tri(['#FF8FB1', '#FFD34D', '#6FDC6A'][i], [sx - 0.07, 1.4 + 0.0, 0.73], [sx + 0.07, 1.4, 0.73], [sx, 1.28, 0.73]); }
  });
}

// ================================================================ station 3: hen coop (tomato walls, blue-and-white striped roof, ramp), faces west
function buildHenCoop() {
  const x0 = 7.0, z0 = 11.4;
  at(x0, groundY(x0, z0), z0, -PI / 2, () => {
    for (const [lx, lz] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]]) s.cyl('#F1E3C8', 0.06, 0.07, 0.24, [lx, 0.12, lz], [0, 0, 0], 8);
    s.box('#E8483A', 1.6, 0.62, 1.4, [0, 0.22 + 0.31, 0], [0, 0, 0], { v: 0.03 }); for (const lx of [-0.79, -0.4, 0, 0.4, 0.79]) s.box('#FFFFFF', 0.045, 0.62, 1.42, [lx, 0.53, 0]);
    s.box('#FFFFFF', 1.7, 0.06, 1.5, [0, 0.22, 0]); s.box('#FFFFFF', 1.64, 0.05, 1.44, [0, 0.855, 0]);
    // blue and white striped gable roof (ridge along x)
    const rise = 0.4, hs = 0.85, th = Math.atan2(rise, hs); const Ls = hypot(hs, rise);
    for (const sz of [-1, 1]) at(0, 0.88 + rise / 2, sz * hs / 2, 0, () => { for (let i = 0; i < 9; i++) s.box(i % 2 ? '#FFFFFF' : '#2447B8', 1.9 / 9 + 0.003, 0.05, Ls + 0.1, [-0.95 + (i + 0.5) * 1.9 / 9, 0, 0], [0, 0, 0]); }, 1, sz * th, 0);
    s.sph('#FAFBFE', 0.5, [0, 1.3, 0], [1.9, 0.12, 0.38], { w: 10, h: 4 });
    for (const sx of [-1, 1]) s.shp('#E8483A', polyShape([[-0.7, 0], [0.7, 0], [0, rise]]), 0.04, [sx * 0.83, 0.88, 0], [0, PI / 2, 0]);
    // pop door with ramp, nest box, round window
    s.cyl('#FFFFFF', 0.21, 0.21, 0.05, [0.38, 0.5, 0.71], [PI / 2, 0, 0], 14); s.cyl('#3B2A33', 0.17, 0.17, 0.06, [0.38, 0.5, 0.715], [PI / 2, 0, 0], 14); s.box('#3B2A33', 0.34, 0.2, 0.06, [0.38, 0.4, 0.715]); s.box('#FFFFFF', 0.4, 0.04, 0.07, [0.38, 0.29, 0.73]);
    s.box('#F1E3C8', 0.34, 0.035, 0.98, [0.38, 0.16, 1.02], [0.26, 0, 0]); for (let i = 0; i < 5; i++) s.box('#B98B58', 0.34, 0.03, 0.025, [0.38, 0.25 - i * 0.05, 0.78 + i * 0.1], [0.26, 0, 0]);
    s.cyl('#FFFFFF', 0.19, 0.19, 0.05, [-0.45, 0.55, 0.71], [PI / 2, 0, 0], 14); s.cyl('#E6F2FF', 0.15, 0.15, 0.06, [-0.45, 0.55, 0.715], [PI / 2, 0, 0], 14);
    s.box('#E8483A', 0.5, 0.34, 0.4, [-1.05, 0.5, 0], [0, 0, 0]); s.box('#2447B8', 0.58, 0.04, 0.5, [-1.05, 0.69, 0], [0, 0, -0.2]); s.sph('#F2D27A', 0.14, [-1.05, 0.36, 0.2], [1.3, 0.4, 0.8], { w: 6, h: 4 });
    s.sph('#FFFFFF', 0.07, [-1.1, 0.4, 0.22], [0.8, 1, 0.8], { w: 6, h: 5 });
    // rooster weather vane
    s.rod('#FFC933', [0, 1.28, 0], [0, 1.58, 0], 0.012, 0.012, 4); s.sph('#E0353A', 0.07, [0, 1.62, 0], [1.3, 1, 0.5], { w: 6, h: 5 }); s.sph('#E0353A', 0.03, [0.07, 1.68, 0], [1, 1, 0.5], { w: 5, h: 4 }); s.cone('#FFC933', 0.02, 0.07, [0.12, 1.62, 0], [0, 0, -PI / 2], 4);
    // feeder bowl and hay
    s.cyl('#2447B8', 0.14, 0.1, 0.07, [-0.9, 0.04, 1.45], [0, 0, 0], 12); s.sph('#F2D27A', 0.11, [-0.9, 0.08, 1.45], [1, 0.4, 1], { w: 8, h: 4 });
    s.cyl('#E9C65A', 0.3, 0.3, 0.5, [1.35, 0.25, 0.9], [0, 0, PI / 2 * 0], 14); s.cyl('#C99A3F', 0.305, 0.305, 0.03, [1.35, 0.25, 0.9], [0, 0, 0], 14);
  });
  for (let i = 0; i < 7; i++) s.sph(['#FF5A5F', '#FFD34D', '#5AD0FF', '#7BE26B'][i % 4], 0.025, [4.6 + i * 0.13, groundY(4.6, 11.4) + 0.02, 10.1 + ((i * 37) % 11) * 0.22], [1, 0.5, 1], { w: 4, h: 3 }); // seeds on the snow
}

// ================================================================ station 4: bird table (top y .75, perch rail at .80 with the four colly bird marks on the front edge)
function buildBirdTable() {
  const yaw = Math.atan2(-0.6, 0.8); const cx = 5.63, cz = 6.57;
  at(cx, groundY(cx, cz), cz, yaw, () => {
    s.cyl('#FFFFFF', 0.06, 0.07, 0.75, [0, 0.37, 0], [0, 0, 0], 10); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; s.rod('#E0353A', [cos(a) * 0.04, 0.2, sin(a) * 0.04], [cos(a) * 0.36, 0.0, sin(a) * 0.36], 0.04, 0.03, 6); }
    s.sph('#F7F9FD', 0.5, [0, 0, 0], [1, 0.14, 1], { w: 10, h: 5 });
    s.box('#D9A066', 1.1, 0.04, 0.45, [0, 0.73, 0]); s.box('#B87A44', 1.14, 0.03, 0.49, [0, 0.705, 0]);
    s.rod('#E8C88A', [-0.55, 0.78, 0.225], [0.55, 0.78, 0.225], 0.025, 0.025, 8); for (const sx of [-1, 1]) s.sph('#E0353A', 0.04, [sx * 0.56, 0.79, 0.225], [1, 1, 1], { w: 6, h: 5 });
    s.sph('#F7F9FD', 0.22, [-0.25, 0.77, -0.12], [1.4, 0.3, 1], { w: 8, h: 4 });
    for (let i = 0; i < 10; i++) s.sph(['#F3C233', '#E0353A', '#2FB5A6'][i % 3], 0.014, [-0.4 + i * 0.09, 0.755, 0.05 + (i % 2) * 0.1], [1, 0.6, 1], { w: 4, h: 3 });
    // small red-white roof on two posts at the back
    for (const sx of [-1, 1]) s.cyl('#FFFFFF', 0.025, 0.025, 0.85, [sx * 0.5, 0.75 + 0.425, -0.18], [0, 0, 0], 6);
    for (const sz of [-1, 1]) at(0, 1.72, -0.18 + sz * 0.2, 0, () => { for (let i = 0; i < 7; i++) s.box(i % 2 ? '#FFFFFF' : '#E0353A', 1.25 / 7 + 0.003, 0.04, 0.48, [-0.62 + (i + 0.5) * 1.25 / 7, 0, 0]); }, 1, sz * -0.42 * -1, 0);
    s.sph('#FAFBFE', 0.6, [0, 1.93, -0.18], [1, 0.09, 0.3], { w: 8, h: 4 }); s.sph('#FFC933', 0.04, [0, 1.97, -0.18], [1, 1, 1], { w: 5, h: 4 });
    s.rod('#E8DCC0', [0.3, 1.7, -0.05], [0.3, 1.45, -0.05], 0.006, 0.006, 3); s.sph('#F2D27A', 0.07, [0.3, 1.38, -0.05], [1, 1, 1], { w: 8, h: 6 }); for (let i = 0; i < 6; i++) s.sph('#6B4A2A', 0.01, [0.3 + cos(i) * 0.06, 1.38 + sin(i * 2) * 0.04, -0.05 + sin(i) * 0.06], [1, 1, 1], { w: 3, h: 3 });
    s.rod('#E8DCC0', [-0.3, 1.7, -0.05], [-0.3, 1.5, -0.05], 0.006, 0.006, 3); s.shp('#FF5C8A', SHAPES.heart, 0.03, [-0.3, 1.43, -0.05], [0, 0, 0], [0.14, 0.14, 1], 0.008);
    bunting([-0.5, 1.55, 0.2], [0.5, 1.55, 0.2], 5, 0.12, 0.1, 0.1, ['#2447B8', '#FFFFFF', '#E0353A']);
  });
}

// ================================================================ station 5: ring stand (royal blue, gold trim, five slots) + entry ramp
function buildRingStand() {
  const cx = 0.4, z = 1.6, y0 = 0.22;
  s.box('#2447B8', 2.4, 0.31, 0.56, [cx, y0 + 0.155, z]); s.box('#E8B923', 2.46, 0.04, 0.62, [cx, y0 + 0.31 - 0.01, z]);
  for (const sz of [-1, 1]) s.box('#E8B923', 2.4, 0.04, 0.2, [cx, y0 + 0.35 - 0.02 + 0.0, z + sz * 0.14]); // two rails, groove between them (0.08)
  s.box('#12297A', 2.38, 0.02, 0.08, [cx, y0 + 0.33, z]);
  for (let i = 0; i <= 5; i++) { const x = cx - 1.2 + i * 0.48; for (const sz of [-1, 1]) { s.cyl('#F7E7B4', 0.035, 0.035, 0.28, [x, y0 + 0.35 + 0.14, z + sz * 0.13], [0, 0, 0], 8); s.sph('#E8B923', 0.05, [x, y0 + 0.65, z + sz * 0.13], [1, 1, 1], { w: 8, h: 6 }); } }
  for (let i = 0; i < 5; i++) at(cx - 0.96 + i * 0.48, y0 + 0.17, z + 0.285, 0, () => s.shp('#E8B923', SHAPES.star5, 0.03, [0, 0, 0], [0, 0, 0], [0.09, 0.09, 1], 0.008));
  for (const sx of [-1, 1]) s.sph('#E8B923', 0.1, [cx + sx * 1.2, y0 + 0.02, z + 0.2], [1, 0.5, 1], { w: 8, h: 5 });
  // entry ramp: world x 2.4 (ground) up to 1.6 (top of the stand, y .57); same two rails + groove
  const a = [2.4, 0.235, z], bb = [1.6, 0.57, z]; for (const sz of [-1, 1]) s.rod('#E8B923', [a[0], a[1], a[2] + sz * 0.14], [bb[0], bb[1], bb[2] + sz * 0.14], 0.07, 0.07, 6);
  s.rod('#12297A', [a[0], a[1] - 0.02, a[2]], [bb[0], bb[1] - 0.02, bb[2]], 0.06, 0.06, 6);
  for (const sz of [-1, 1]) { s.cyl('#FFFFFF', 0.03, 0.03, 0.4, [2.1, 0.5, z + sz * 0.3], [0, 0, 0], 6); s.sph('#E0353A', 0.045, [2.1, 0.72, z + sz * 0.3], [1, 1, 1], { w: 6, h: 5 }); }
  bunting([2.1, 0.7, z - 0.3], [2.1, 0.7, z + 0.3], 3, 0.06, 0.09, 0.09, ['#E8B923', '#2447B8']);
  s.sph('#F7F9FD', 0.4, [2.55, 0.25, z + 0.3], [1, 0.3, 1], { w: 8, h: 4 });
}

// ================================================================ station 6: six straw nests in a row, straw-bale backdrop with teal bows
function buildNests() {
  for (let i = 0; i < 6; i++) {
    const x = -8.9 + i * 0.75, z = -3.6; const y = groundY(x, z);
    s.tor('#E3B95A', 0.19, 0.085, [x, y + 0.07, z], [PI / 2, 0, 0], TAU, [6, 16], { v: 0.06 }); s.cyl('#C99A3F', 0.2, 0.16, 0.06, [x, y + 0.045, z], [0, 0, 0], 14); s.tor('#F0D27A', 0.2, 0.025, [x, y + 0.12, z], [PI / 2 + 0.1 * sin(i), 0, 0], TAU, [4, 14]); s.tor('#D9A63F', 0.17, 0.022, [x, y + 0.1, z], [PI / 2 - 0.1 * cos(i), 0, 0], TAU, [4, 14]);
    for (let k = 0; k < 4; k++) { const a = i + k * 1.7; s.rod('#EBCB78', [x + cos(a) * 0.2, y + 0.06, z + sin(a) * 0.2], [x + cos(a) * 0.33, y + 0.02, z + sin(a) * 0.33], 0.012, 0.004, 3); }
    s.sph('#2FB5A6', 0.045, [x - 0.07, y + 0.08, z - 0.2], [1, 0.8, 0.6], { w: 6, h: 5 }); s.sph('#2FB5A6', 0.045, [x + 0.07, y + 0.08, z - 0.2], [1, 0.8, 0.6], { w: 6, h: 5 });
  }
  for (let i = 0; i < 5; i++) { const x = -9.1 + i * 1.0 + (i % 2) * 0.05, z = -4.65; const y = groundY(x, z); s.box('#E9C65A', 0.8, 0.36, 0.5, [x, y + 0.18, z], [0, (i - 2) * 0.05, 0], { v: 0.08 }); s.box('#2FB5A6', 0.82, 0.04, 0.52, [x, y + 0.12, z], [0, (i - 2) * 0.05, 0]); s.box('#2FB5A6', 0.82, 0.04, 0.52, [x, y + 0.26, z], [0, (i - 2) * 0.05, 0]); s.sph('#FAFBFE', 0.3, [x, y + 0.37, z], [1, 0.22, 0.7], { w: 8, h: 4 }); }
  for (const x of [-9.7, -4.4]) { const y = groundY(x, -4.65); s.cyl('#FFFFFF', 0.04, 0.04, 1.2, [x, y + 0.6, -4.65], [0, 0, 0], 6); s.sph('#2FB5A6', 0.07, [x, y + 1.22, -4.65], [1, 1, 1], { w: 6, h: 5 }); }
  bunting([-9.7, groundY(-9.7, -4.65) + 1.15, -4.65], [-4.4, groundY(-4.4, -4.65) + 1.15, -4.65], 9, 0.25, 0.17, 0.15, ['#2FB5A6', '#FFFFFF', '#78D9CD']);
}

// ================================================================ station 7: pond (flat water at 1.93), frozen shore rocks, reeds, stream from the east
let WT = null; // water accumulator
function wV(x, z, y, c, acc = WT) { acc.grow(1); const i = acc.n * 3; acc.p[i] = x; acc.p[i + 1] = y; acc.p[i + 2] = z; acc.nr[i] = 0; acc.nr[i + 1] = 1; acc.nr[i + 2] = 0; const cc = colorOf(c); acc.c[i] = cc.r; acc.c[i + 1] = cc.g; acc.c[i + 2] = cc.b; acc.n++; }
function buildPond() {
  const Y = POND.water, cx = POND.cx, cz = POND.cz, rx = POND.rx * 1.12, rz = POND.rz * 1.12; const rings = 6, segs = 48;
  const pc = (k) => new THREE.Color('#5BBFE4').lerp(new THREE.Color('#B9E4F4'), smooth((k - 0.45) / 0.55));
  for (let j = 0; j < rings; j++) for (let i = 0; i < segs; i++) {
    const a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU, k0 = j / rings, k1 = (j + 1) / rings; const P = (a, k) => [cx + cos(a) * rx * k, cz + sin(a) * rz * k];
    const A = P(a0, k0), Bq = P(a0, k1), C = P(a1, k1), Dq = P(a1, k0);
    wV(A[0], A[1], Y, pc(k0)); wV(C[0], C[1], Y, pc(k1)); wV(Bq[0], Bq[1], Y, pc(k1)); wV(A[0], A[1], Y, pc(k0)); wV(Dq[0], Dq[1], Y, pc(k0)); wV(C[0], C[1], Y, pc(k1));
  }
  // stream ribbon
  const pts = []; for (let i = 0; i + 1 < STREAM.length; i++) for (let k = 0; k < 8; k++) pts.push([lerp(STREAM[i][0], STREAM[i + 1][0], k / 8), lerp(STREAM[i][1], STREAM[i + 1][1], k / 8)]); pts.push(STREAM.at(-1));
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], c = pts[i + 1]; const hw = 0.8; const d0 = i < 3 ? 0.4 : hw, d1 = i + 1 < 3 ? 0.4 : hw; const c2 = '#62C3E8';
    wV(a[0], a[1] - d0, Y, c2); wV(c[0], c[1] + d1, Y, c2); wV(c[0], c[1] - d1, Y, c2); wV(a[0], a[1] - d0, Y, c2); wV(a[0], a[1] + d0, Y, c2); wV(c[0], c[1] + d1, Y, c2); }
  // shore rocks with snow caps, reeds
  const r = rng(31); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * 0.1; if (cos(a) > 0.82 && abs(sin(a)) < 0.45) continue; const rr = 1.13 + r() * 0.1; const x = cx + cos(a) * POND.rx * rr, z = cz + sin(a) * POND.rz * rr; const y = groundY(x, z); const sz = 0.16 + r() * 0.2;
    s.sph(['#9AA9C6', '#8E9DBB', '#A7B4CF'][i % 3], sz, [x, y + sz * 0.3, z], [1.2, 0.8, 1], { w: 7, h: 5 }); s.sph('#FAFBFE', sz * 0.85, [x, y + sz * 0.68, z], [1.1, 0.35, 0.9], { w: 7, h: 4 }); }
  for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.55; const rr = 1.12 + (i % 3) * 0.05; const x = cx + cos(a + 2.0) * POND.rx * rr, z = cz + sin(a + 2.0) * POND.rz * rr; if (x > 10.2 && abs(z + 9) < 1.4) continue; const y = groundY(x, z);
    for (let k = 0; k < 4; k++) { const hh = 0.7 + ((i * 7 + k * 3) % 5) * 0.1; const ox = (k - 1.5) * 0.06; s.rod('#C9A56A', [x + ox, y, z + (k % 2) * 0.05], [x + ox * 1.6, y + hh, z + (k % 2) * 0.05], 0.012, 0.008, 4); if (k % 2 === 0) s.sph('#7A4B2A', 0.026, [x + ox * 1.6, y + hh, z + (k % 2) * 0.05], [1, 2.2, 1], { w: 5, h: 5 }); } }
  for (let i = 0; i < 16; i++) { const x = lerp(11.6, 21.5, i / 15), z = lerp(-8.9, -9.8, i / 15) + (i % 2 ? 1.0 : -1.0) * (0.95 + (i % 3) * 0.1); const y = terrainH(x, z); const sz = 0.12 + (i % 4) * 0.05; s.sph(i % 2 ? '#9AA9C6' : '#A7B4CF', sz, [x, y + sz * 0.3, z], [1.3, 0.8, 1], { w: 6, h: 5 }); s.sph('#FAFBFE', sz * 0.8, [x, y + sz * 0.62, z], [1.1, 0.35, 0.9], { w: 6, h: 4 }); }
}

// ================================================================ station 8: gambrel barn (red/cream), hayloft window with wreath, silo, hay, 8 stools and 8 pails at the cow marks
function buildBarn() {
  const RED = '#D9363E', CREAM = '#FFF0D2', ROOF = '#7C8FD0';
  const prof = [[-4.5, 0], [4.5, 0], [4.5, 2.1], [3.1, 3.55], [0, 4.8], [-3.1, 3.55], [-4.5, 2.1]];
  at(-9.5, groundY(-9.5, -20), -20, 0, () => {
    s.shp(RED, polyShape(prof), 4.5, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, { v: 0.03 });
    for (let i = 0; i < 17; i++) { const x = -4.3 + i * 0.5375; if (abs(x) < 1.75) continue; s.box('#BE2C35', 0.03, 2.05, 0.02, [x, 1.03, 2.26]); }
    s.box(CREAM, 9.12, 0.2, 0.06, [0, 0.1, 2.27]); s.box(CREAM, 9.1, 0.12, 0.06, [0, 2.12, 2.27]);
    const slab = (p0, p1, col, off, th = 0.14, along = 4.9) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const l = hypot(dx, dy); let nx = -dy / l, ny = dx / l; const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; if (nx * mx + ny * (my - 2.0) < 0) { nx = -nx; ny = -ny; } s.box(col, l + 0.1, th, along, [mx + nx * off, my + ny * off, 0], [0, 0, atan2(dy, dx)]); };
    for (const sx of [-1, 1]) { const P = (p) => [p[0] * sx, p[1]]; slab(P([4.5, 2.1]), P([3.1, 3.55]), ROOF, 0.09); slab(P([3.1, 3.55]), P([0, 4.8]), ROOF, 0.09);
      const u0 = [lerp(3.1, 0, 0.0), lerp(3.55, 4.8, 0.0)], u1 = [lerp(3.1, 0, 0.78), lerp(3.55, 4.8, 0.78)]; slab(P(u0), P(u1), '#FAFBFE', 0.2, 0.1, 4.8); for (let k = 0; k < 14; k++) { const zz = -2.3 + k * 0.355; s.sph('#FAFBFE', 0.2, [sx * (lerp(3.1, 0, 0.8)), lerp(3.55, 4.8, 0.8) + 0.2, zz], [1.1, 0.7, 1], { w: 6, h: 4 }); } }
    s.box(CREAM, 0.3, 0.2, 4.95, [0, 4.86, 0]);
    for (const e of [[[4.5, 2.1], [3.1, 3.55]], [[3.1, 3.55], [0, 4.8]], [[0, 4.8], [-3.1, 3.55]], [[-3.1, 3.55], [-4.5, 2.1]]]) { s.rod('#FFFFFF', [e[0][0], e[0][1] + 0.12, 2.52], [e[1][0], e[1][1] + 0.12, 2.52], 0.07, 0.07, 6); }
    // big sliding door with red X braces
    s.box(CREAM, 3.5, 2.1, 0.14, [0, 1.05, 2.27]); for (const sx of [-1, 1]) { s.box('#FFF8E6', 1.5, 1.85, 0.14, [sx * 0.8, 0.98, 2.34]); s.rod('#D9363E', [sx * 0.8 - 0.65, 0.12, 2.43], [sx * 0.8 + 0.65, 1.85, 2.43], 0.05, 0.05, 5); s.rod('#D9363E', [sx * 0.8 + 0.65, 0.12, 2.43], [sx * 0.8 - 0.65, 1.85, 2.43], 0.05, 0.05, 5); s.sph('#E8B923', 0.06, [sx * 0.12, 1.0, 2.45], [1, 1, 1], { w: 6, h: 5 }); }
    s.box(CREAM, 3.7, 0.12, 0.2, [0, 2.1, 2.34]);
    // hayloft: round window with a wreath, hay poking out, pulley beam
    s.cyl(CREAM, 0.5, 0.5, 0.1, [0, 3.25, 2.3], [PI / 2, 0, 0], 22); s.cyl('#3B2A33', 0.4, 0.4, 0.12, [0, 3.25, 2.32], [PI / 2, 0, 0], 22);
    for (let i = 0; i < 7; i++) s.cap('#E9C65A', 0.04, 0.2, [-0.25 + i * 0.085, 2.86 - (i % 2) * 0.03, 2.42], [0.2, 0, (i - 3) * 0.25]);
    wreath([0, 3.25, 2.4], 0, 0.62, 10, true); for (const sx of [-1, 1]) { s.box('#2447B8', 0.28, 0.9, 0.05, [sx * 0.95, 3.25, 2.3]); }
    s.rod(CREAM, [0, 4.35, 2.3], [0, 4.35, 3.05], 0.05, 0.05, 6); s.tor('#8A5A32', 0.1, 0.02, [0, 4.35, 3.05], [0, PI / 2, 0], TAU, [4, 12]); s.rod('#E8DCC0', [0, 4.35, 3.05], [0, 3.6, 3.05], 0.01, 0.01, 4); s.sph('#E0353A', 0.05, [0, 3.58, 3.05], [1, 1, 1], { w: 6, h: 5 });
    for (const sx of [-1, 1]) { s.cyl(CREAM, 0.26, 0.26, 0.08, [sx * 3.0, 2.7, 2.27], [PI / 2, 0, 0], 14); s.cyl('#3B2A33', 0.18, 0.18, 0.09, [sx * 3.0, 2.7, 2.28], [PI / 2, 0, 0], 14); lanternHousing([sx * 2.15, 1.95, 2.45], '#E0353A', 0.07); bulb('#FFF1CF', 0.07, [sx * 2.15, 1.95, 2.45], 0.36, 'porch'); }
    for (const sx of [-1, 1]) { s.cyl(CREAM, 0.26, 0.26, 0.08, [sx * 4.53, 1.2, 0.5], [0, 0, PI / 2], 14); s.cyl('#3B2A33', 0.18, 0.18, 0.09, [sx * 4.54, 1.2, 0.5], [0, 0, PI / 2], 14); }
    // weather vane
    s.rod('#E8B923', [0, 4.9, 0], [0, 5.65, 0], 0.02, 0.02, 4); s.sph('#E8B923', 0.06, [0, 5.68, 0], [1, 1, 1], { w: 6, h: 5 }); s.shp('#E0353A', SHAPES.heart, 0.04, [0.0, 5.3, 0], [0, PI / 2, 0], [0.4, 0.4, 1], 0.01); s.rod('#E8B923', [-0.35, 5.3, 0], [0.35, 5.3, 0], 0.012, 0.012, 4);
    // silo
    s.cyl(CREAM, 0.9, 0.9, 4.0, [-5.5, 2.0, -0.3], [0, 0, 0], 16); for (const y of [0.6, 1.5, 2.4, 3.3]) s.tor(RED, 0.91, 0.045, [-5.5, y, -0.3], [PI / 2, 0, 0], TAU, [4, 18]); s.sph(RED, 0.92, [-5.5, 4.0, -0.3], [1, 0.8, 1], { w: 16, h: 8 }); s.sph('#FAFBFE', 0.8, [-5.5, 4.45, -0.3], [1, 0.25, 1], { w: 10, h: 5 }); s.sph('#E8B923', 0.07, [-5.5, 4.85, -0.3], [1, 1, 1], { w: 6, h: 5 });
    s.sph('#F7F9FD', 0.9, [-5.5, 0.0, -0.3], [1.15, 0.25, 1.15], { w: 10, h: 5 });
    // hay bales
    for (const [x, y, z] of [[5.35, 0.4, -0.2], [5.35, 0.4, 0.75], [5.35, 1.15, 0.28]]) { s.cyl('#E9C65A', 0.4, 0.4, 0.85, [x, y, z], [0, 0, PI / 2], 14, { v: 0.05 }); for (const dx of [-0.2, 0.2]) s.cyl('#C99A3F', 0.405, 0.405, 0.04, [x + dx, y, z], [0, 0, PI / 2], 14); }
    s.sph('#FAFBFE', 0.45, [5.35, 1.58, 0.28], [1.2, 0.2, 0.9], { w: 8, h: 4 });
    for (const sx of [-1, 1]) s.sph('#F7F9FD', 0.9, [sx * 4.4, 0, 2.7], [1.2, 0.22, 0.8], { w: 8, h: 5 });
  });
  // stools and pails at the cow marks
  MARKS[8].forEach((m, i) => {
    const st = m.stool, pl = m.pail; const sy = groundY(st[0], st[2]); const col = ['#E0353A', '#FFF0D2', '#2C4FB8', '#FF8FB1', '#E8B91A', '#2FB5A6', '#B48AE6', '#E0353A'][i];
    s.cyl(col, 0.17, 0.17, 0.04, [st[0], sy + 0.16, st[2]], [0, 0, 0], 14); s.cyl('#FFFFFF', 0.172, 0.172, 0.012, [st[0], sy + 0.175, st[2]], [0, 0, 0], 14);
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.5; s.rod('#B98B58', [st[0] + cos(a) * 0.09, sy + 0.15, st[2] + sin(a) * 0.09], [st[0] + cos(a) * 0.16, sy, st[2] + sin(a) * 0.16], 0.022, 0.018, 5); }
    const py = groundY(pl[0], pl[2]); s.cyl('#A9BCD6', 0.115, 0.13, 0.24, [pl[0], py + 0.12, pl[2]], [0, 0, 0], 12); s.tor('#7F94B8', 0.125, 0.012, [pl[0], py + 0.24, pl[2]], [PI / 2, 0, 0], TAU, [4, 12]); s.tor('#7F94B8', 0.13, 0.012, [pl[0], py + 0.09, pl[2]], [PI / 2, 0, 0], TAU, [4, 12]);
    s.cyl('#FFFFFF', 0.105, 0.105, 0.012, [pl[0], py + 0.2, pl[2]], [0, 0, 0], 12); s.tor('#7F94B8', 0.1, 0.008, [pl[0], py + 0.26, pl[2] + 0.0], [0, 0.4, 0], PI, [4, 10]);
  });
}

// ================================================================ station 9: round dance deck (flush with the ground) with candy poles and bunting
function buildDeck() {
  const cx = 7.5, cz = -21.0;
  dRing(cx, cz, 0.0, 3.55, '#E1A867', 0.008, 36, 0, TAU, '#D6955A'); dRing(cx, cz, 3.45, 3.72, '#8A5A32', 0.014, 64); dRing(cx, cz, 2.3, 2.46, '#8E5CC8', 0.014, 64); dRing(cx, cz, 3.1, 3.22, '#FFFFFF', 0.014, 64);
  dRing(cx, cz, 1.2, 1.3, '#FF8FB1', 0.014, 48); dDisc(cx, cz, 0.62, '#F2C84B', 0.014, 28); dStar(cx, cz, 0.55, 0.24, 5, -PI / 2, '#8E5CC8', 0.02);
  const N = 10, R = 4.0, poles = [];
  for (let i = 0; i < N; i++) { const a = i / N * TAU + 0.31; const x = cx + cos(a) * R, z = cz + sin(a) * R; const y = groundY(x, z); poles.push([x, y, z]);
    for (let k = 0; k < 9; k++) s.cyl(k % 2 ? '#FFFFFF' : '#8E5CC8', 0.06, 0.06, 2.4 / 9 + 0.002, [x, y + 2.4 / 18 + k * 2.4 / 9, z], [0, 0, 0], 8);
    s.sph('#FFFFFF', 0.12, [x, y + 2.5, z], [1, 1.1, 1], { w: 8, h: 6 }); s.sph('#F7F9FD', 0.2, [x, y, z], [1, 0.3, 1], { w: 6, h: 4 }); bulb(['#FF8FB1', '#B48AE6', '#FFD34D', '#5AD0FF', '#7BE26B'][i % 5], 0.07, [x, y + 2.56, z], 0.34, 'fairy'); }
  for (let i = 0; i < N; i++) { const a = poles[i], c = poles[(i + 1) % N]; if (i === 9) { /* keep one gap toward the south-west entrance */ } bunting([a[0], a[1] + 2.25, a[2]], [c[0], c[1] + 2.25, c[2]], 7, 0.32, 0.2, 0.17, ['#8E5CC8', '#FF8FB1', '#FFFFFF', '#B48AE6', '#FFD34D']); }
}

// ================================================================ station 10: leaping field (emerald carpet with gold border and stars), banner poles with crowns
function buildField() {
  dRect(-14.5, -30.1, -2.5, -25.4, '#F2C84B', 0.008, 0.8); dRect(-14.2, -29.8, -2.8, -25.7, '#1FAE72', 0.014, 0.8);
  for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) dRect(-14.2 + i * 12 / 11, -29.8 + j * 4.1 / 4, -14.2 + (i + 1) * 12 / 11, -29.8 + (j + 1) * 4.1 / 4, '#17A064', 0.02, 1.2);
  for (const [row, z] of [[0, -26.6], [1, -28.6]]) for (let i = 0; i < 5; i++) { const x = -13 + 2 * i + row; dStar(x, z, 0.34, 0.15, 5, -PI / 2, '#F2C84B', 0.028); dDisc(x, z, 0.1, '#E0353A', 0.032, 10); }
  for (const [x, z] of [[-14.4, -25.6], [-2.6, -25.6], [-14.4, -30.0], [-2.6, -30.0]]) { const y = groundY(x, z);
    for (let k = 0; k < 10; k++) s.cyl(k % 2 ? '#F2C84B' : '#1FAE72', 0.06, 0.06, 0.26, [x, y + 0.13 + k * 0.26, z], [0, 0, 0], 8);
    s.shp('#F2C84B', polyShape([[-0.2, 0], [0.2, 0], [0.23, 0.2], [0.1, 0.1], [0, 0.26], [-0.1, 0.1], [-0.23, 0.2]]), 0.06, [x, y + 2.75, z]); s.sph('#E0353A', 0.04, [x, y + 2.85, z + 0.04], [1, 1, 1], { w: 5, h: 4 }); s.sph('#F7F9FD', 0.22, [x, y, z], [1, 0.3, 1], { w: 6, h: 4 });
    s.tri('#1FAE72', [x + 0.05, y + 2.4, z], [x + 0.05, y + 1.9, z], [x + 0.65, y + 2.15, z]); s.tri('#F2C84B', [x - 0.05, y + 2.4, z], [x - 0.05, y + 1.9, z], [x - 0.65, y + 2.15, z]); }
  const ys = (x, z) => groundY(x, z);
  bunting([-14.4, ys(-14.4, -30) + 2.2, -30], [-2.6, ys(-2.6, -30) + 2.2, -30], 14, 0.5, 0.22, 0.2, ['#1FAE72', '#F2C84B', '#FFFFFF', '#E0353A']);
  for (const x of [-14.4, -2.6]) bunting([x, ys(x, -25.6) + 2.2, -25.6], [x, ys(x, -30) + 2.2, -30], 5, 0.3, 0.2, 0.18, ['#1FAE72', '#F2C84B']);
}

// ================================================================ station 11: band shell (north half-dome, pale teal inside, white stars, near-white rim bulbs) + flush stage disc
function buildBandShell() {
  const cx = 9.5, cy = 5.4, cz = -35.5, R = 4.8;
  dRing(cx, cz, 0, 4.4, '#BEEBE5', 0.008, 40, 0, TAU, '#A8E0D8'); dRing(cx, cz, 3.9, 4.05, '#FFFFFF', 0.014, 64); dRing(cx, cz, 2.6, 2.72, '#E8B923', 0.014, 64); dRing(cx, cz, 4.25, 4.45, '#2FB5A6', 0.014, 64); dStar(cx, cz + 0.6, 0.7, 0.3, 5, -PI / 2, '#FFFFFF', 0.02);
  const outer = new THREE.SphereGeometry(R, 40, 14, PI, PI, 0, PI / 2); const inner = new THREE.SphereGeometry(R * 0.985, 40, 14, PI, PI, 0, PI / 2);
  s.geo('#FBF6EE', outer, [cx, cy, cz]); s.geo(new THREE.Color('#BDF0E6').multiplyScalar(1.3), inner, [cx, cy, cz], [0, 0, 0], [1, 1, 1], { flip: true });
  s.geo('#FAFBFE', new THREE.SphereGeometry(R * 1.004, 40, 6, PI, PI, 0, 0.5), [cx, cy, cz]); // snow on the crown
  for (let i = 0; i <= 8; i++) s.tor('#FFFFFF', R * 1.003, 0.05, [cx, cy, cz], [0, -i * PI / 8, 0], PI / 2, [5, 18]); // meridian ribs
  s.tor('#2FB5A6', R, 0.1, [cx, cy, cz], [0, 0, 0], PI, [6, 40]); s.tor('#FFFFFF', R * 0.99, 0.05, [cx, cy, cz + 0.08], [0, 0, 0], PI, [5, 40]);
  const r = rng(91); const Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < 26; i++) { const th = 0.12 + r() * 1.25, ph = PI + 0.12 + r() * (PI - 0.24); const dir = new THREE.Vector3(-cos(ph) * sin(th), cos(th), sin(ph) * sin(th)); const p = [cx + dir.x * R * 0.972, cy + dir.y * R * 0.972, cz + dir.z * R * 0.972]; const q = new THREE.Quaternion().setFromUnitVectors(Z, dir.clone().negate());
    b.shp('#FFFFFF', SHAPES.star5, 0.03, p, q, [0.2 + r() * 0.2, 0.2 + r() * 0.2, 1], 0.008); }
  for (let i = 0; i <= 36; i++) { const a = i / 36 * PI; bulb('#FFF6E4', 0.065, [cx + cos(a) * R * 1.0, cy + sin(a) * R * 1.0, cz + 0.12], 0.3, 'fairy'); }
  for (const sx of [-1, 1]) { s.cyl('#FFFFFF', 0.12, 0.14, 0.5, [cx + sx * R, cy + 0.25, cz], [0, 0, 0], 10); s.sph('#2FB5A6', 0.18, [cx + sx * R, cy + 0.55, cz], [1, 1, 1], { w: 8, h: 6 }); s.sph('#F7F9FD', 0.7, [cx + sx * R, cy, cz], [1.2, 0.3, 1.2], { w: 8, h: 5 }); }
  for (let i = 0; i < 12; i++) { const a = PI + 0.2 + i * (PI - 0.4) / 11; s.sph('#F7F9FD', 0.55, [cx + cos(a) * (R + 0.2), cy, cz + sin(a) * (R + 0.2)], [1, 0.3, 1], { w: 7, h: 4 }); }
  // music stands (colour): two small music-note flags on poles at the front corners of the stage
  for (const sx of [-1, 1]) { const x = cx + sx * 4.6, z = cz + 1.4; const y = groundY(x, z); s.cyl('#FFFFFF', 0.035, 0.035, 1.8, [x, y + 0.9, z], [0, 0, 0], 6); s.shp('#2FB5A6', polyShape([[0, 0], [0.55, -0.12], [0.55, 0.28], [0, 0.4]]), 0.02, [x + 0.02, y + 1.45, z]); s.sph('#FFFFFF', 0.05, [x + 0.2, y + 1.5, z + 0.02], [1, 1, 0.4], { w: 5, h: 4 }); }
}

// ================================================================ station 12: star arch (candy posts, gold star) + the drummers' rug
function buildStarArch() {
  const cx = 0, cz = -38, y0 = groundY(0, -38);
  dRing(0, -35.3, 0, 5.4, '#2447B8', 0.008, 56, 0, TAU, '#2A52C8'); dRing(0, -35.3, 4.9, 5.4, '#E0353A', 0.014, 56); dRing(0, -35.3, 4.5, 4.75, '#FFFFFF', 0.014, 56); dRing(0, -35.3, 3.0, 3.12, '#FFFFFF', 0.014, 56);
  dStar(0, -35.3, 1.4, 0.6, 12, -PI / 2, '#FFFFFF', 0.02); dStar(0, -35.3, 0.9, 0.4, 6, -PI / 2, '#E0353A', 0.026);
  at(cx, y0, cz, 0, () => {
    for (const sx of [-1, 1]) { for (let i = 0; i < 12; i++) s.cyl(i % 2 ? '#FFFFFF' : '#E0353A', 0.14, 0.14, 2.1 / 12 + 0.003, [sx * 2.0, 2.1 / 24 + i * 2.1 / 12, 0], [0, 0, 0], 10); s.sph('#FFC933', 0.2, [sx * 2.0, 0.05, 0], [1, 0.6, 1], { w: 8, h: 5 }); s.sph('#F7F9FD', 0.5, [sx * 2.0, 0, 0], [1.2, 0.25, 1.2], { w: 8, h: 4 }); wreath([sx * 2.0, 1.3, 0.16], 0, 0.28, 8, true); }
    for (let i = 0; i < 16; i++) s.tor(i % 2 ? '#FFFFFF' : '#E0353A', 2.0, 0.13, [0, 2.1, 0], [0, 0, i * PI / 16], PI / 16 + 0.01, [6, 6]);
    at(0, 4.62, 0, 0, () => { s.shp('#FFC933', SHAPES.star5, 0.16, [0, 0, 0], [0, 0, 0], [0.55, 0.55, 1], 0.03); }); bulb('#FFF0C0', 0.1, [0, 4.62, 0.2], 0.9, 'star');
    for (let i = 0; i < 17; i++) { const a = i / 16 * PI; bulb(PAL[i % 6], 0.05, [cos(a) * 2.0, 2.1 + sin(a) * 2.0, 0.17], 0.26, 'fairy'); }
    for (let i = 0; i < 6; i++) { const a = 0.4 + i * 0.46; s.shp(['#FFC933', '#FFFFFF'][i % 2], SHAPES.star5, 0.03, [cos(a + 0.1) * 1.6, 2.1 + sin(a + 0.1) * 1.6 - 0.3, 0.05], [0, 0, 0], [0.12, 0.12, 1], 0.006); }
  });
}

// ================================================================ the toboggan (CAST prop): red wooden, curled front, 2.3 x .55, seat top .12, rope 1.4 m. +z is forward, origin on the ground at its middle.
let TOB_BODY = null; let TOB_ROPE = null; let MATTE_MAT = null;
export function makeToboggan() {
  if (!MATTE_MAT) MATTE_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide });
  const g = new THREE.Group(); g.name = 'toboggan';
  if (!TOB_BODY) {
    const acc = new THREE.Group(); const A = new Acc(); const k = kit(A); const keep = MS.length; MS.push(new THREE.Matrix4());
    const prof = [[-1.15, 0.045], [-0.2, 0.04], [0.7, 0.04], [0.92, 0.07], [1.08, 0.18], [1.13, 0.34], [1.06, 0.47], [0.94, 0.5], [0.87, 0.44]];
    for (const sx of [-1, 1]) { const curve = new THREE.CatmullRomCurve3(prof.map(([z, y]) => new THREE.Vector3(sx * 0.2, y, z))); k.geo('#C98E52', new THREE.TubeGeometry(curve, 28, 0.04, 6), [0, 0, 0]); k.sph('#FFC933', 0.05, [sx * 0.2, 0.44, 0.87], [1, 1, 1], { w: 6, h: 5 }); k.sph('#FFC933', 0.04, [sx * 0.2, 0.045, -1.15], [1, 1, 1], { w: 6, h: 5 }); }
    for (const z of [-0.85, -0.2, 0.45, 0.85]) { k.box('#B97A44', 0.5, 0.04, 0.06, [0, 0.07, z]); for (const sx of [-1, 1]) k.cyl('#B97A44', 0.03, 0.03, 0.06, [sx * 0.2, 0.09, z], [0, 0, 0], 6); }
    for (let i = 0; i < 5; i++) k.box(i % 2 ? '#CC2A31' : '#E0353A', 0.098, 0.03, 2.05, [-0.2 + i * 0.1, 0.105, -0.12]); k.box('#FFFFFF', 0.04, 0.004, 2.0, [0, 0.122, -0.12]);
    for (const sx of [-1, 1]) { k.box('#B92A33', 0.035, 0.07, 2.05, [sx * 0.285, 0.12, -0.12]); }
    k.box('#E0353A', 0.56, 0.03, 0.34, [0, 0.2, 1.0], [-0.55, 0, 0]); k.box('#FFFFFF', 0.4, 0.012, 0.03, [0, 0.215, 1.02], [-0.55, 0, 0]); for (const x of [-0.17, 0, 0.17]) k.sph('#FFC933', 0.025, [x, 0.223, 0.99], [1, 1, 0.5], { w: 5, h: 4 });
    k.box('#B92A33', 0.58, 0.1, 0.05, [0, 0.13, -1.12]);
    TOB_BODY = A.geometry(); MS.length = keep;
    const rc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.44, 0.9), new THREE.Vector3(0, 0.34, 1.55), new THREE.Vector3(0, 0.3, 2.2), new THREE.Vector3(0, 0.34, 2.28)]);
    TOB_ROPE = new THREE.TubeGeometry(rc, 24, 0.02, 6);
  }
  const body = new THREE.Mesh(TOB_BODY, MATTE_MAT); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const rope = new THREE.Mesh(TOB_ROPE, new THREE.MeshStandardMaterial({ color: '#F1E3C8', roughness: 0.85, metalness: 0 })); rope.castShadow = true; g.add(rope);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 14), new THREE.MeshStandardMaterial({ color: '#E0353A', roughness: 0.6, metalness: 0 })); handle.position.set(0, 0.34, 2.32); handle.rotation.y = PI / 2; handle.castShadow = true; g.add(handle);
  g.userData = { rope, handle, front: [0, 0.44, 0.9], ropeEnd: [0, 0.34, 2.32], seatTop: 0.12, length: 2.3, width: 0.55 };
  return g;
}

// ================================================================ toy village + frozen river in the south valley
function buildVillage() {
  const r = rng(2025); const riv = []; for (let x = -75; x <= 75; x += 0.5) { const z = 29 + 2.4 * sin(x * 0.13 + 0.5); const dz = 2.4 * 0.13 * cos(x * 0.13 + 0.5); const l = hypot(1, dz); riv.push({ x, z, tx: 1 / l, tz: dz / l }); }
  dRibbon(riv, [{ o: -3.2, c: '#E6F2FA' }, { o: -2.7, c: '#BFE3F4' }, { o: 0, c: '#CDEAF7' }, { o: 2.7, c: '#BFE3F4' }, { o: 3.2, c: '#E6F2FA' }], 0.012);
  for (let i = 0; i < 16; i++) { const x = -55 + i * 7.2 + r() * 3; const z = 29 + 2.4 * sin(x * 0.13 + 0.5) + (r() - 0.5) * 3; dRectRot(x, z, 0.8 + r() * 0.8, 0.05, r() * PI, '#F4FBFF', 0.018); }
  // bridge at x 4
  { const x0 = 4.2, zc = 29 + 2.4 * sin(4.2 * 0.13 + 0.5); at(x0, 0, zc, 0, () => { for (let i = 0; i < 9; i++) { const z = -3.6 + i * 0.9; const h = 0.35 * sin(PI * (i + 0.5) / 9); s.box('#D9A066', 1.7, 0.12, 0.88, [0, 0.12 + h, z], [(i - 4) * -0.06 * 0.5, 0, 0]); }
    for (const sx of [-1, 1]) { s.rod('#FFFFFF', [sx * 0.85, 0.5, -3.6], [sx * 0.85, 0.85, 0], 0.04, 0.04, 5); s.rod('#FFFFFF', [sx * 0.85, 0.85, 0], [sx * 0.85, 0.5, 3.6], 0.04, 0.04, 5); for (const z of [-3.6, 0, 3.6]) s.cyl('#E0353A', 0.06, 0.06, 0.9, [sx * 0.85, z === 0 ? 0.5 : 0.25, z], [0, 0, 0], 6); } }); }
  const WALLS = ['#FFD6A5', '#CAFFBF', '#FDFFB6', '#BDE0FE', '#FFC6FF', '#FFADAD', '#A0E7E5'], ROOFS = ['#E0353A', '#2C4FB8', '#2FB5A6', '#E8883A', '#8E5CC8'];
  const house = (x, z, o = {}) => { const y = groundY(x, z); const w = o.w || 2.4 + r() * 1.0, d = o.d || 2.2 + r() * 0.8, h = o.h || 1.7 + r() * 0.6; const wc = WALLS[floor(r() * WALLS.length)], rc = ROOFS[floor(r() * ROOFS.length)]; const yaw = o.yaw ?? (r() - 0.5) * 0.4;
    at(x, y, z, yaw, () => { s.box(wc, w, h, d, [0, h / 2, 0]); s.box('#FFFFFF', w + 0.08, 0.1, d + 0.08, [0, 0.05, 0]); const rise = 0.9, span = w / 2 + 0.25, th = Math.atan2(rise, span), Ls = hypot(span, rise);
      for (const sx of [-1, 1]) at(sx * span / 2, h + rise / 2 + 0.02, 0, 0, () => { s.box(rc, Ls + 0.05, 0.1, d + 0.4, [0, 0, 0]); s.box('#FAFBFE', Ls * 0.8, 0.09, d + 0.4, [-sx * 0.0 + sx * -Ls * 0.1, 0.08, 0]); }, 1, 0, -sx * th);
      s.sph('#FAFBFE', 0.3, [0, h + rise + 0.08, 0], [1, 0.3, d / 0.6 / 2 + 0.3], { w: 6, h: 4 }); s.shp(wc, polyShape([[-w / 2, 0], [w / 2, 0], [0, rise]]), 0.1, [0, h, d / 2 - 0.05]); s.shp(wc, polyShape([[-w / 2, 0], [w / 2, 0], [0, rise]]), 0.1, [0, h, -d / 2 + 0.05]);
      s.cyl('#E0353A', 0.3, 0.3, 0.08, [-0.3, 0.75, -d / 2 - 0.02], [PI / 2, 0, 0], 12); s.box('#E0353A', 0.6, 0.45, 0.08, [-0.3, 0.3, -d / 2 - 0.02]); s.sph('#FFD34D', 0.04, [-0.1, 0.4, -d / 2 - 0.08], [1, 1, 1], { w: 5, h: 4 }); s.cyl('#FFFFFF', 0.22, 0.22, 0.06, [0.62, 1.0, -d / 2 - 0.03], [PI / 2, 0, 0], 12); s.cyl('#FFF3C4', 0.17, 0.17, 0.07, [0.62, 1.0, -d / 2 - 0.035], [PI / 2, 0, 0], 12); s.box('#FFFFFF', 0.04, 0.34, 0.08, [0.62, 1.0, -d / 2 - 0.04]);
      if (r() < 0.6) { s.box('#C65A48', 0.3, 0.7, 0.3, [w * 0.25, h + rise * 0.7, -d * 0.2]); s.sph('#FAFBFE', 0.2, [w * 0.25, h + rise * 0.7 + 0.38, -d * 0.2], [1, 0.3, 1], { w: 5, h: 4 }); }
      for (let i = 0; i < 5; i++) bulb(PAL[(i + floor(x)) % 6], 0.03, [-w / 2 + 0.2 + i * (w - 0.4) / 4, h - 0.02, -d / 2 - 0.1], 0.14, 'fairy'); }); };
  for (let row = 0; row < 3; row++) { const z = 38 + row * 9; for (let x = -34 + (row % 2) * 3; x <= 34; x += 6.2 + r() * 1.5) { if (abs(x + 9) < 3.5 && row === 1) continue; if (abs(x - 16) < 3.5 && row === 1) continue; house(x + (r() - 0.5) * 1.6, z + (r() - 0.5) * 2, {}); } }
  // church with steeple
  at(-9, groundY(-9, 47), 47, 0.1, () => { s.box('#FFF0D2', 3.2, 2.6, 4.4, [0, 1.3, 0]); s.box('#FFF0D2', 1.7, 5.6, 1.7, [0, 2.8, 1.9]); s.cone('#E0353A', 1.35, 2.4, [0, 6.8, 1.9], [0, 0, 0], 4); s.sph('#FFC933', 0.12, [0, 8.1, 1.9], [1, 1, 1], { w: 6, h: 5 }); s.cyl('#FFFFFF', 0.55, 0.55, 0.1, [0, 4.9, 2.78], [PI / 2, 0, 0], 16); s.cyl('#E6F2FF', 0.46, 0.46, 0.11, [0, 4.9, 2.79], [PI / 2, 0, 0], 16);
    for (const sx of [-1, 1]) s.box('#E0353A', 0.15, 1.0, 4.6, [sx * 1.45, 2.8, -0.2], [0, 0, sx * -0.9]); s.sph('#FAFBFE', 0.9, [0, 3.4, -0.3], [1.5, 0.22, 2.2], { w: 8, h: 4 }); s.box('#8E5CC8', 0.9, 1.5, 0.1, [0, 0.75, 2.2 + 0.02]); s.cyl('#8E5CC8', 0.45, 0.45, 0.1, [0, 1.5, 2.22], [PI / 2, 0, 0], 14); });
  // windmill
  at(16, groundY(16, 52), 52, -0.5, () => { s.cone('#FFF0D2', 1.4, 4.2, [0, 2.1, 0], [0, 0, 0], 12); s.cone('#E0353A', 1.6, 1.2, [0, 4.6, 0], [0, 0, 0], 12); s.sph('#FFC933', 0.14, [0, 5.3, 0], [1, 1, 1], { w: 6, h: 5 });
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; at(0, 4.0, 1.1, 0, () => { s.box('#8A5A32', 0.12, 3.2, 0.06, [sin(a) * 1.6, cos(a) * 1.6, 0], [0, 0, -a]); s.box(['#FFFFFF', '#E0353A'][i % 2], 0.7, 2.1, 0.04, [sin(a) * 1.9 + cos(a) * 0.4, cos(a) * 1.9 - sin(a) * 0.4, 0.04], [0, 0, -a]); }); } s.sph('#8A5A32', 0.2, [0, 4.0, 1.15], [1, 1, 1], { w: 6, h: 5 }); });
  for (let i = 0; i < 20; i++) { const x = -42 + r() * 84, z = 34 + r() * 30; if (abs(x) < 3 && z < 40) continue; roundfir(x, groundY(x, z), z, 1.8 + r() * 1.4, 900 + i, { baubles: i % 3 === 0 }); }
}

// ================================================================ colour on the snow: holly bushes with berries, poinsettia pots, snow mounds, little presents
function buildScatter() {
  const r = rng(404); const holly = (x, z, sc = 1) => { const y = groundY(x, z); for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); s.sph(k % 2 ? '#2F9A52' : '#237A44', 0.2 * sc, [x + cos(a) * 0.18 * sc, y + 0.17 * sc, z + sin(a) * 0.18 * sc], [1, 0.85, 1], { w: 7, h: 5, v: 0.1 }); }
    s.sph('#FAFBFE', 0.2 * sc, [x, y + 0.36 * sc, z], [1.3, 0.3, 1.3], { w: 6, h: 4 }); for (let k = 0; k < 7; k++) { const a = r() * TAU; s.sph('#E0353A', 0.036 * sc, [x + cos(a) * 0.26 * sc, y + (0.2 + r() * 0.15) * sc, z + sin(a) * 0.26 * sc], [1, 1, 1], { w: 5, h: 4 }); } };
  const poin = (x, z) => { const y = groundY(x, z); s.cyl('#E0353A', 0.11, 0.08, 0.14, [x, y + 0.07, z], [0, 0, 0], 8); s.cyl('#FFD34D', 0.112, 0.112, 0.03, [x, y + 0.13, z], [0, 0, 0], 8); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; s.sph(k % 2 ? '#E0353A' : '#FF5A5F', 0.09, [x + cos(a) * 0.13, y + 0.22, z + sin(a) * 0.13], [1.5, 0.28, 0.8], { w: 6, h: 4, rot: [0, -a, 0.3] }); } s.sph('#FFD34D', 0.035, [x, y + 0.24, z], [1, 1, 1], { w: 5, h: 4 }); };
  let n = 0; const sm = LANE_S; for (let sd = 3.5; sd < sm.at(-1).s - 1; sd += 3.9) { const i = min(sm.length - 1, Math.round(sd / 0.3)); const p = sm[i]; n++; const side = n % 2 ? 1 : -1; const off = (2.5 + 1.1 * hash(n, 3)) * side; const x = p.x - p.tz * off, z = p.z + p.tx * off; if (!freeSpot(x, z, -1.3, true)) continue; if (n % 3 === 0) poin(x, z); else holly(x, z, 0.9 + 0.5 * hash(n, 4)); }
  for (const [x, z] of [[-6.4, 14.6], [-7.2, 8.6], [1.0, 14.8], [-2, 7.2], [5.8, 13.8], [8.0, 8.6], [8.3, 12.9]]) holly(x, z, 1.0);
  for (const [x, z] of [[-6.6, 13.6], [-6.7, 9.4], [-8.3, 12.4], [-8.2, 10.4]]) poin(x, z);
  for (let i = 0; i < 70; i++) { const x = (hash(i, 31) - 0.5) * 40, z = -44 + hash(i, 32) * 62; if (!freeSpot(x, z, 0.3)) continue; snowDrift(x, z, 0.45 + 0.5 * hash(i, 33), 0.18 + 0.2 * hash(i, 34), 1.4, 1.0); if (i % 4 === 0) holly(x + 0.9, z + 0.4, 0.8); }
  for (const [x, z, c1, c2, w] of [[-5.2, 6.4, '#E0353A', '#FFD34D', 0.3], [6.4, 4.4, '#2C4FB8', '#FFFFFF', 0.26], [4.2, -2.4, '#FF8FB1', '#FFFFFF', 0.28], [-6, -7, '#2FB5A6', '#FFD34D', 0.3], [1.5, -11.5, '#B48AE6', '#FFD34D', 0.34], [-5.8, -9.4, '#E8B91A', '#E0353A', 0.3]]) giftBox([x, groundY(x, z), z], w, w * 0.8, w, c1, c2, hash(floor(x * 10), 5) * 3);
}

// ================================================================ the woods on the banks and the ridge beyond the summit (merged, three kinds of fir, birches, snow-laden)
const CELLS = new Map();
const cellKit = (x, z) => { const k = floor((x + 130) / 40) + ',' + floor((z + 150) / 45); let a = CELLS.get(k); if (!a) { const acc = new Acc(); a = { acc, kit: kit(acc) }; CELLS.set(k, a); } return a.kit; };
function buildWoods() {
  const W = (fn) => (x, y, z, ...rest) => { const sv = s; s = cellKit(x, z); fn(x, y, z, ...rest); s = sv; };
  const roundfirW = W(roundfir), spruceW = W(sprucetree), TREEW = TREEFN.map(W);
  const r = rng(555); let seed = 1; const pick = (u) => (u < 0.30 ? 0 : u < 0.5 ? 1 : u < 0.62 ? 2 : u < 0.8 ? 3 : 4);
  for (let gx = -64; gx <= 64; gx += 3.1) for (let gz = -49; gz <= 46; gz += 3.1) {
    const ax = abs(gx); if (ax < 16.5) continue; const x = gx + (r() - 0.5) * 2.6, z = gz + (r() - 0.5) * 2.6; const dens = 0.3 + 0.55 * clamp((abs(x) - 16) / 14); if (r() > dens) continue;
    if (z > 24 && z < 66 && abs(x) < 36) continue; if (!freeSpot(x, z)) continue; const k = pick(r()); const h = (2.8 + r() * 3.4) * (1 + 0.5 * clamp((abs(x) - 30) / 30)); TREEW[k](x, terrainH(x, z), z, h, ++seed, abs(x) > 44);
  }
  const accent = [[-15.8, 17.5, 4.4, 1, true], [11.8, 16.6, 3.8, 1, true], [-17.2, 6, 5.0, 0], [14.5, 3.2, 4.2, 4], [-16.5, -8, 4.5, 3], [-17.3, -1, 3.6, 1, false], [-16.8, -14.5, 4.2, 0], [15.8, -14.5, 4.0, 2], [17.5, -24, 4.4, 1, true], [14.2, -28, 4.6, 0], [-17.2, -27, 5, 4], [-16.5, -35, 4.2, 1, true], [16.6, -31, 3.6, 1, true], [19, -38, 5, 0], [-12.6, -38.5, 3.8, 4], [-17.5, 12, 4.4, 3], [13.8, 9.6, 3.6, 4], [-15.5, 22.5, 3.4, 0], [9.5, 20.5, 3.2, 3], [14.5, 14.5, 3.0, 1]];
  for (const [x, z, h, k, bz] of accent) { if (k === 1) roundfirW(x, terrainH(x, z), z, h, ++seed, { baubles: !!bz }); else TREEW[k](x, terrainH(x, z), z, h, ++seed); }
  // behind the crest (z < -47) and the far ridge / side hills / south hills: low-detail trees
  for (let i = 0; i < 70; i++) { const x = -40 + r() * 80, z = -50 - r() * 22; if (abs(x) < 7 && z > -62) continue; spruceW(x, terrainH(x, z), z, 4 + r() * 3, ++seed, true); }
  for (let i = 0; i < 170; i++) { const x = -130 + r() * 260, z = -70 - r() * 70; const k = i % 3 ? 0 : 4; TREEW[k](x, terrainH(x, z), z, 7 + r() * 8, ++seed, true); }
  for (let i = 0; i < 150; i++) { const sx = r() < 0.5 ? -1 : 1; const x = sx * (66 + r() * 60), z = -60 + r() * 130; TREEW[i % 3 === 0 ? 4 : 0](x, terrainH(x, z), z, 7 + r() * 8, ++seed, true); }
  for (let i = 0; i < 90; i++) { const x = -110 + r() * 220, z = 96 + r() * 36; TREEW[i % 3 === 0 ? 4 : 0](x, terrainH(x, z), z, 6 + r() * 7, ++seed, true); }
}

// ================================================================ snowfall rules (PLAN-C F): none V1-3, light V4-8, gentle V9-11, big slow V12/outro; half density during the counted lists
const SNOW_LEVELS = [[0, 0.0], [37.6, 0.3], [148.0, 0.5], [249.4, 1.0]];
function snowAt(t) {
  let lv = 0; for (let i = 0; i < SNOW_LEVELS.length; i++) { const [t0, v] = SNOW_LEVELS[i]; const prev = i ? SNOW_LEVELS[i - 1][1] : 0; if (t >= t0) lv = i ? lerp(prev, v, smooth((t - t0) / 3.0)) : v; }
  let counted = 0; for (let v = 0; v < 12; v++) { const a = v === 11 ? GIFT[11][1] : GIFT[v][0], b2 = PARTRIDGE_LINE[v][1]; counted = max(counted, smooth((t - a) / 0.6) * (1 - smooth((t - b2) / 0.6))); }
  return { dens: lv * (1 - 0.5 * counted), big: smooth((t - 249.4) / 3.0), counted };
}
export const snowDensityAt = (t) => snowAt(t).dens;

// ================================================================ the world
const m1 = (v, L) => v - L * Math.floor(v / L + 0.5);
export function buildWorld(ctx = {}) {
  S = new Acc(); B = new Acc(); Dc = new Acc(); WT = new Acc(); s = kit(S); b = kit(B); MS.length = 1; MS[0].identity(); JC = 0;
  CELLS.clear(); HALOS.length = 0; BULBS.length = 0; SIGN_DATA.length = 0; LANE_POSTS.length = 0; LANE_PTS.length = 0; for (const q of [NUMQ, GLOWQ]) { q.p = []; q.uv = []; q.c = []; q.n = 0; }
  const group = new THREE.Group(); group.name = 'TwelveWorld';
  if (!MATTE_MAT) MATTE_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide });
  buildLane(); SIGNS.forEach(buildSign); buildCottage(); buildFence(); buildSnowmanAndCanes(); buildPearTree(); buildDovecote(); buildHenCoop(); buildBirdTable(); buildRingStand(); buildNests(); buildPond(); buildBarn(); buildDeck(); buildField(); buildBandShell(); buildStarArch(); buildVillage(); buildScatter(); buildWoods();
  if (typeof location !== 'undefined' && /demo=tob/.test(location.search)) { const tb = makeToboggan(); tb.position.set(3.0, 0, 12.0); group.add(tb); }
  // ---- meshes
  const terrain = new THREE.Mesh(buildTerrain(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })); terrain.receiveShadow = true; terrain.name = 'terrain'; group.add(terrain);
  const statics = new THREE.Mesh(S.geometry(), MATTE_MAT); statics.castShadow = true; statics.receiveShadow = true; statics.name = 'statics'; group.add(statics);
  for (const [k, c] of CELLS) { const m = new THREE.Mesh(c.acc.geometry(), MATTE_MAT); m.castShadow = true; m.receiveShadow = true; m.name = 'woods' + k; group.add(m); }
  const decals = new THREE.Mesh(Dc.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); decals.receiveShadow = true; decals.name = 'decals'; group.add(decals);
  const water = new THREE.Mesh(WT.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0 })); water.receiveShadow = true; water.name = 'water'; group.add(water);
  const lights = new THREE.Mesh(B.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); lights.name = 'staticBulbs'; group.add(lights);
  const atlas = makeAtlas(false), atlasGlow = makeAtlas(true);
  const numerals = new THREE.Mesh(NUMQ.geometry(), new THREE.MeshStandardMaterial({ map: atlas, alphaTest: 0.35, roughness: 0.7, metalness: 0 })); numerals.receiveShadow = true; numerals.name = 'numerals'; numerals.frustumCulled = false; group.add(numerals);
  const glowGeo = GLOWQ.geometry(); const glow = new THREE.Mesh(glowGeo, new THREE.MeshBasicMaterial({ map: atlasGlow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glow.name = 'numeralGlow'; glow.frustumCulled = false; group.add(glow);
  const bulbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), BULBS.length); bulbMesh.frustumCulled = false; bulbMesh.name = 'lanternBulbs'; group.add(bulbMesh);
  const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), VP = new THREE.Vector3(), VS = new THREE.Vector3(); const bulbCol = new THREE.Color();
  BULBS.forEach((bl, i) => { M4.compose(VP.set(...bl.p), Q0, VS.set(bl.r, bl.r, bl.r)); bulbMesh.setMatrixAt(i, M4); bulbMesh.setColorAt(i, LANTERN_OFF); });
  // halos (fairy lights, lanterns): additive points, per-point colour and size
  const halos = makePoints(HALOS.length, { size: 1, map: SOFT, additive: true, vertexColors: true, depthTest: true }); halos.name = 'halos'; group.add(halos);
  { const pa = halos.geometry.attributes.position, sa = halos.geometry.attributes.aScale; HALOS.forEach((h, i) => { pa.setXYZ(i, ...h.p); sa.setX(i, h.size); }); pa.needsUpdate = true; sa.needsUpdate = true; }
  // smoke from the chimney
  const smoke = makePoints(7, { size: 1, map: SOFT, color: '#EEF2F8', opacity: 0.8 }); smoke.name = 'smoke'; group.add(smoke);
  // snowflakes (deterministic, following the camera) and ground glitter
  const NF = 900; const flakes = makePoints(NF, { size: 0.12, map: SOFT, color: '#D9E6FF', opacity: 0.95 }); flakes.name = 'snow'; group.add(flakes); const FB = new Float32Array(NF * 6); for (let i = 0; i < NF; i++) { FB[i * 6] = hash(i, 1) * 24; FB[i * 6 + 1] = hash(i, 2) * 12; FB[i * 6 + 2] = hash(i, 3) * 24; FB[i * 6 + 3] = 0.45 + 0.5 * hash(i, 4); FB[i * 6 + 4] = hash(i, 5) * TAU; FB[i * 6 + 5] = 0.7 + 0.6 * hash(i, 6); }
  const NG = 560; const glitter = makePoints(NG, { size: 0.12, map: GLINT, additive: true, color: '#FFFFFF', opacity: 0.9 }); glitter.name = 'glitter'; group.add(glitter); const GL = new Float32Array(NG * 2);
  { const pa = glitter.geometry.attributes.position; let i = 0, tries = 0; while (i < NG && tries++ < 5000) { const x = (hash(tries, 11) - 0.5) * 40, z = -46 + hash(tries, 12) * 66; if (distToPoly(x, z, STREAM) < 1 && x > 8) continue; const y = groundY(x, z); if (hypot((x - 7) / 4.4, (z + 8.8) / 2.7) < 1) continue; pa.setXYZ(i, x, y + 0.03, z); GL[i * 2] = hash(i, 13) * TAU; GL[i * 2 + 1] = 0.6 + hash(i, 14); i++; } pa.needsUpdate = true; }
  // sky: gradient dome, stars (from verse 8), moon (from verse 10); all follow the camera
  const sky = new THREE.Group(); sky.name = 'sky'; group.add(sky);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vDir; void main(){ float h = clamp(vDir.y, 0.0, 1.0); float k = smoothstep(0.0, 0.6, h); gl_FragColor = vec4(mix(hor, top, k), 1.0);\n#include <colorspace_fragment>\n}' })); dome.renderOrder = -1000; dome.frustumCulled = false; sky.add(dome);
  const NS = 300; const stars = makePoints(NS, { size: 1, map: GLINT, additive: true, vertexColors: true, opacity: 0 }); sky.add(stars); const ST = new Float32Array(NS * 3);
  { const pa = stars.geometry.attributes.position, ca = stars.geometry.attributes.color; for (let i = 0; i < NS; i++) { const th = hash(i, 21) * TAU, y = 0.05 + 0.95 * Math.pow(hash(i, 22), 0.8); const rr = sqrt(1 - y * y); pa.setXYZ(i, cos(th) * rr * 660, y * 660, sin(th) * rr * 660); const w = hash(i, 23); ca.setXYZ(i, 1, 0.95 + 0.05 * w, 0.85 + 0.15 * (1 - w)); ST[i * 3] = 3.5 + 6 * hash(i, 24) * hash(i, 25); ST[i * 3 + 1] = hash(i, 26) * TAU; ST[i * 3 + 2] = 0.6 + hash(i, 27); stars.geometry.attributes.aScale.setX(i, ST[i * 3]); } pa.needsUpdate = true; ca.needsUpdate = true; stars.geometry.attributes.aScale.needsUpdate = true; }
  const moonTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(244,246,255,0.55)'); g.addColorStop(0.5, 'rgba(220,230,255,0.16)'); g.addColorStop(1, 'rgba(220,230,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#F7F8FF'; x.beginPath(); x.arc(128, 128, 54, 0, TAU); x.fill(); x.fillStyle = 'rgba(190,200,230,0.45)'; for (const [cx, cy, r] of [[110, 112, 12], [142, 130, 9], [120, 148, 7], [146, 104, 6], [100, 136, 5]]) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); const mdir = new THREE.Vector3(-0.46, 0.21, -0.86).normalize(); moon.position.copy(mdir).multiplyScalar(640); moon.scale.setScalar(150); moon.lookAt(0, 0, 0); moon.frustumCulled = false; sky.add(moon);

  // ---- per-frame state
  const sd = SIGN_DATA; const glowCol = glowGeo.attributes.color; const lastLit = new Map();
  const sunCols = { off: LANTERN_OFF, on: LANTERN_ON };
  const twinkle = (n, t) => { if (t < 300.2 || t > 303.4) return 0; const t0 = 300.2 + (n - 1) * (2.4 / 11); const u = (t - t0) / 0.42; return u > 0 && u < 1 ? sin(PI * u) ** 2 : 0; };
  const signPop = (n, t) => { const u = (t - ORD[n - 1]) / 0.15; return u > 0 && u < 1 ? sin(PI * u) : 0; };
  const hc = halos.geometry.attributes.color, hs = halos.geometry.attributes.aScale; const bc = bulbMesh.instanceColor;
  const state = { t: -1, signs: new Array(12).fill(0), lanePostsLit: 0 };
  function update(t, camera) {
    // sky
    const sk = skyAt(t); dome.material.uniforms.top.value.set(sk.top); dome.material.uniforms.hor.value.set(sk.horizon); sky.position.copy(camera.position);
    stars.material.opacity = sk.stars; if (sk.stars > 0.001) { const sa = stars.geometry.attributes.aScale; for (let i = 0; i < NS; i++) sa.setX(i, ST[i * 3] * (0.75 + 0.25 * sin(t * (1.1 + ST[i * 3 + 2]) + ST[i * 3 + 1]))); sa.needsUpdate = true; } stars.visible = sk.stars > 0.001;
    moon.material.opacity = sk.moon; moon.visible = sk.moon > 0.001;
    // lanterns (sign and lane): lit state, 0.15 s pop, final twinkle 1 -> 12
    let litLane = 0;
    for (let i = 0; i < BULBS.length; i++) {
      const bl = BULBS[i]; const lit = t >= bl.litT ? 1 : 0; const pop = bl.kind === 'sign' ? signPop(bl.n, t) : (() => { const u = (t - bl.litT) / 0.25; return u > 0 && u < 1 ? sin(PI * u) * 0.6 : 0; })(); const tw = bl.kind === 'sign' ? twinkle(bl.n, t) : 0; if (lit && bl.kind === 'lane') litLane++;
      const k = lit * (0.92 + 0.08 * sin(t * 2.6 + i)); const sc = bl.r * (1 + 0.45 * pop + 0.3 * tw);
      M4.compose(VP.set(...bl.p), Q0, VS.set(sc, sc, sc)); bulbMesh.setMatrixAt(i, M4); bulbCol.copy(LANTERN_OFF).lerp(LANTERN_ON, lit * smooth((t - bl.litT) / 0.12 + (lit ? 0.001 : 0))); if (tw > 0) bulbCol.lerp(sunCols.on, 0).setRGB(1, 0.98 - 0.03 * (1 - tw), 0.86 + 0.14 * tw); bulbMesh.setColorAt(i, bulbCol);
      const hi = bl.halo; const inten = (lit * 0.85 * (0.92 + 0.08 * sin(t * 2.6 + i)) * (bl.kind === 'sign' ? 1 : 0.8) + pop * 0.9 + tw * 0.9); const hh = HALOS[hi]; hc.setXYZ(hi, hh.c[0] * inten, hh.c[1] * inten, hh.c[2] * inten); hs.setX(hi, hh.size * (1 + 0.6 * pop + 0.7 * tw) * (lit || pop ? 1 : 0.0001)); if (bl.kind === 'sign') state.signs[bl.n - 1] = lit;
    }
    bulbMesh.instanceMatrix.needsUpdate = true; if (bulbMesh.instanceColor) bulbMesh.instanceColor.needsUpdate = true; state.lanePostsLit = litLane;
    // numeral rim glow (one quad per sign)
    for (let n = 1; n <= 12; n++) { const d = sd[n - 1]; const lit = t >= ORD[n - 1] ? 1 : 0; const pop = signPop(n, t), tw = twinkle(n, t); const v = lit * (0.82 + 0.08 * sin(t * 2.2 + n)) + pop * 0.5 + tw * 0.7; for (let k = 0; k < 6; k++) glowCol.setXYZ(d.glow + k, v * 1.0, v * 0.92, v * 0.62); }
    glowCol.needsUpdate = true;
    // fairy-light twinkle
    for (let i = 0; i < HALOS.length; i++) { const h = HALOS[i]; if (h.kind === 'sign' || h.kind === 'lane') continue; const v = h.kind === 'porch' ? 0.9 : h.kind === 'star' ? 0.8 + 0.2 * sin(t * 2 + h.ph) : 0.55 + 0.45 * Math.pow(0.5 + 0.5 * sin(t * (1.6 + (i % 5) * 0.37) + h.ph), 2); hc.setXYZ(i, h.c[0] * v, h.c[1] * v, h.c[2] * v); }
    hc.needsUpdate = true; hs.needsUpdate = true;
    // chimney smoke (7 soft puffs rising and fading, looped by time)
    { const pa = smoke.geometry.attributes.position, sa = smoke.geometry.attributes.aScale; for (let i = 0; i < 7; i++) { const u = (t * 0.16 + i / 7) % 1; pa.setXYZ(i, SMOKE.p[0] + u * 0.9 + sin(u * 5 + i) * 0.1, SMOKE.p[1] + u * 2.2, SMOKE.p[2] + sin(u * 3 + i * 2) * 0.1); sa.setX(i, (0.25 + 0.7 * u) * sin(PI * clamp(u * 1.15)) + 0.0001); } pa.needsUpdate = true; sa.needsUpdate = true; }
    // glitter (twinkles: sharp deterministic spikes)
    { const sa = glitter.geometry.attributes.aScale; for (let i = 0; i < NG; i++) { const v = Math.pow(max(0, sin(t * (1.3 + GL[i * 2 + 1]) * 1.9 + GL[i * 2])), 14); sa.setX(i, 0.0001 + v * 1.6 * GL[i * 2 + 1]); } sa.needsUpdate = true; }
    // snowfall
    { const sn = snowAt(t); flakes.visible = sn.dens > 0.002; if (flakes.visible) { const pa = flakes.geometry.attributes.position, sa = flakes.geometry.attributes.aScale; const cp = camera.position; const fall = lerp(1.0, 0.55, sn.big); const wind = 0.35; const sizeK = lerp(1, 1.6, sn.big);
      for (let i = 0; i < NF; i++) { const o = i * 6; const ph = FB[o + 4]; const x = FB[o] + wind * t * FB[o + 5] + 0.35 * sin(t * 0.9 * FB[o + 5] + ph), y = FB[o + 1] - fall * FB[o + 3] * t * 0.9, z = FB[o + 2] + 0.2 * wind * t + 0.3 * cos(t * 0.7 + ph);
        const lx = m1(x - cp.x, 24), ly = m1(y - cp.y - 1.0, 12), lz = m1(z - cp.z, 24); const d = hypot(lx, ly, lz); pa.setXYZ(i, cp.x + lx, cp.y + 1.0 + ly, cp.z + lz);
        const act = clamp((sn.dens - i / NF) * 8); const edge = clamp((12 - abs(lx)) / 3) * clamp((6 - abs(ly)) / 2) * clamp((12 - abs(lz)) / 3); const near = clamp((d - 0.3) / 0.9);
        sa.setX(i, 0.0001 + sizeK * act * edge * near * (0.7 + 0.5 * FB[o + 5] * 0.5)); }
      pa.needsUpdate = true; sa.needsUpdate = true; } }
    state.t = t;
  }
  function probe(t) {
    const sk = skyAt(t); const sn = snowAt(t); const members = [];
    for (const d of SIGN_DATA) { const lit = t >= ORD[d.n - 1]; members.push({ id: 'sign' + d.n, group: d.n, kind: 'sign', pos: d.pos, head: d.head, visible: true, contacts: { lit, litSince: ORD[d.n - 1], button: d.button, glow: lit ? 1 : 0, twinkle: twinkle(d.n, t) } }); }
    members.push({ id: 'perch', group: 1, kind: 'perch', pos: PERCH_TIP, head: PERCH_TIP, visible: true });
    return { members, lanePostsLit: LANE_POSTS.filter((p) => t >= p.litT && p.lantern).length, lanePosts: LANE_POSTS.length, lit: SIGNS.map((_, i) => t >= ORD[i]), sky: { top: sk.top, horizon: sk.horizon, hemi: sk.hemi, key: sk.key, stars: sk.stars, moon: sk.moon }, snowDensity: sn.dens, counted: sn.counted };
  }
  update(0, { position: new THREE.Vector3(0, 6, 22) });
  return { group, update, probe, skyAt, makeToboggan, sceneStats: () => ({ halos: HALOS.length, bulbs: BULBS.length, lanePosts: LANE_POSTS.length }) };
}
