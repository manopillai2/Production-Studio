// Episode 51 "The Twelve Days of Christmas": THE WORLD (terrain, lane, 12 numeral signs, every station, woods, sky, snow). Code-built three.js only.
// buildWorld(ctx) -> { group, update(t, camera), probe(t) }; skyAt(t) -> sky colours/stars; makeToboggan() -> Group (CAST prop).
// Everything static is merged into a handful of vertex-coloured meshes (draw calls < 40); animated parts are pure functions of song time t.
import * as THREE from 'three';
import * as D2 from './TwelveData2.js';
const { groundY, POND, PLACES, SIGNS, MARKS, LANE, K, ORD, GIFT, PARTRIDGE_LINE, VERSE_START, PERIOD, PHASE, clamp, smooth, lerp, ramp, D2R, STATION, BOARD, hookPos, DOOR2, doorOpenAt, HEART_BASKET, BATON_POT, BISCUIT_BED, G9_BARROW, NANA_BOARD_SPOT, SHOPS, HOUSES, BACK_ROAD_PTS, EAST_ROAD_PTS, ROAD_BRIDGE, LORD_POSTS, LORD_LIGHT_T0, SOLIDS, DECOR_MOVES, WOODS_EXCLUDE, skyAt2, signLit, lordLit } = D2;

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
function skyAtV1(t) {
  let i = SKY_STAGES.length - 1; while (i > 0 && t < SKY_STAGES[i].t) i--;
  const a = i > 0 ? SKY_STAGES[i - 1] : SKY_STAGES[0], c = SKY_STAGES[i]; const k = i > 0 ? smooth((t - c.t) / SKY_FADE) : 1;
  const top = _ca.copy(a.topC).lerp(c.topC, k).getHexString(), hor = _cb.copy(a.horC).lerp(c.horC, k).getHexString();
  return { t, top: '#' + top, horizon: '#' + hor, bg: '#' + top, hemi: lerp(a.hemi, c.hemi, k), key: lerp(a.key, c.key, k), stars: lerp(a.stars, c.stars, k), moon: lerp(a.moon, c.moon, k), lanternsAll: t >= 249.4 };
}

export function skyAt(t) { const k = skyAt2(t); return { ...k, t, horizon: k.hor, bg: k.top, key: k.sunI }; }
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
// a numeral quad on one face of a local frame (phi = outward direction angle in the local frame), world-space corners via toWorld
function faceQuad(set, phi, w, h, cy, d, uvr) {
  const nx = sin(phi), nz = cos(phi), rx = cos(phi), rz = -sin(phi); const P = (a, v) => toWorld([rx * a + nx * d, cy + v, rz * a + nz * d]);
  return set.add([P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)], uvr);
}
function buildSign(sg) {
  const n = sg.n; const st = STATION[n]; const x = sg.p[0], z = sg.p[2], y = groundY(x, z); const yaw = st.hF; const col = sg.color; const wh = '#FFF6E6';
  // the side button: on the post side that faces the children's standing spot (0.35 F + 0.25 S), 0.62 m above the ground
  let bx = st.F[0], bz = st.F[1]; const bl2 = hypot(bx, bz); bx /= bl2; bz /= bl2;
  const lz = bx * sin(yaw) + bz * cos(yaw), lx = bx * cos(yaw) - bz * sin(yaw); const bphi = atan2(lx, lz); // local direction of the button
  const cc = (n - 1) % ATLAS_COLS, rr = floor((n - 1) / ATLAS_COLS); const u0 = cc / ATLAS_COLS, u1 = (cc + 1) / ATLAS_COLS, v1 = 1 - rr / ATLAS_ROWS, v0 = 1 - (rr + 1) / ATLAS_ROWS;
  let button = null, head = null; const glows = [];
  at(x, y, z, yaw, () => {
    s.sph('#F7F9FD', 0.2, [0, 0.0, 0], [1, 0.38, 1], { w: 10, h: 6 }); // snow at the foot
    s.cyl('#9A6A3A', 0.042, 0.042, 0.68, [0, 0.34, 0], [0, 0, 0], 8);
    for (let i = 0; i < 4; i++) s.cyl(i % 2 ? '#FFFFFF' : col, 0.049, 0.049, 0.14, [0, 0.12 + i * 0.14, 0], [0, 0, 0], 8); // painted bands
    s.shp(wh, rrect(0.80, 0.88, 0.12), 0.06, [0, 1.09, 0]); s.shp(col, rrect(0.70, 0.78, 0.09), 0.07, [0, 1.09, 0.002]);
    s.sph('#FAFBFE', 0.2, [0, 1.53, 0], [1.5, 0.28, 0.4], { w: 8, h: 5 }); // snow on the board
    s.cyl('#162766', 0.115, 0.115, 0.02, [-0.25, 1.38, 0.037], [PI / 2, 0, 0], 20); s.cyl('#FFFFFF', 0.1, 0.1, 0.02, [-0.25, 1.38, 0.044], [PI / 2, 0, 0], 20);
    at(-0.25, 1.38, 0.052, 0, () => iconAt(sg.icon, col), 0.78);
    // side button on the post (frame turned toward the kids)
    at(0, 0.62, 0, bphi, () => { s.box('#9A6A3A', 0.07, 0.07, 0.03, [0, 0, 0.04]); s.cyl('#FFFFFF', 0.045, 0.045, 0.02, [0, 0, 0.056], [PI / 2, 0, 0], 14); s.cyl('#E0353A', 0.034, 0.034, 0.03, [0, 0, 0.064], [PI / 2, 0, 0], 14); s.sph('#FF6B6B', 0.02, [0, 0, 0.076], [1, 1, 0.4], { w: 8, h: 5 }); button = toWorld([0, 0, 0.052]); });
    // numeral lantern on top: a frame with a numeral on all four faces (readable from every side); the bulb shows through the gaps
    s.cyl('#9A6A3A', 0.03, 0.03, 0.1, [0, 1.58, 0], [0, 0, 0], 6);
    s.box(col, 0.31, 0.03, 0.31, [0, 1.6, 0]); s.box(col, 0.31, 0.03, 0.31, [0, 1.82, 0]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.box('#D8B24A', 0.025, 0.22, 0.025, [sx * 0.145, 1.71, sz * 0.145]);
    s.cone(col, 0.26, 0.14, [0, 1.93, 0], [0, PI / 4, 0], 4); s.sph('#FFFFFF', 0.04, [0, 2.03, 0], [1, 0.8, 1], { w: 6, h: 5 }); s.sph('#FAFBFE', 0.12, [0, 1.99, 0], [1.2, 0.25, 1.2], { w: 6, h: 4 });
    registerBulb([0, 1.71, 0], { kind: 'sign', n, litT: ORD[n - 1], r: 0.075 }); head = toWorld([0, 1.71, 0]);
    // numerals: board front and back (white with navy outline, rim glow twin), the lantern's four faces
    NUMQ.add([[-0.465, 0.675, 0.041], [0.465, 0.675, 0.041], [0.465, 1.295, 0.041], [-0.465, 1.295, 0.041]].map(toWorld), [u0, v0, u1, v1]); glows.push(GLOWQ.add([[-0.465, 0.675, 0.043], [0.465, 0.675, 0.043], [0.465, 1.295, 0.043], [-0.465, 1.295, 0.043]].map(toWorld), [u0, v0, u1, v1], [0, 0, 0]));
    faceQuad(NUMQ, PI, 0.93, 0.62, 0.985, 0.041, [u0, v0, u1, v1]); glows.push(faceQuad(GLOWQ, PI, 0.93, 0.62, 0.985, 0.043, [u0, v0, u1, v1]));
    for (let f = 0; f < 4; f++) { const phi = f * PI / 2; faceQuad(NUMQ, phi, 0.3, 0.2, 1.71, 0.152, [u0, v0, u1, v1]); glows.push(faceQuad(GLOWQ, phi, 0.3, 0.2, 1.71, 0.154, [u0, v0, u1, v1])); }
    colLocal('signPost' + n, -0.05, 0.05, 0, 1.7, -0.05, 0.05); colLocal('signBoard' + n, -0.4, 0.4, 0.65, 1.53, -0.03, 0.03);
  });
  SIGN_DATA.push({ n, pos: [x, y, z], yaw, bulb: BULBS.length - 1, glow: glows[0], glows, head, button });
}

// ================================================================ keep-clear zones for scattered trees / posts
const CLEAR = [ // [cx, cz, hx, hz]  (rect)
  [-10.5, 11, 4.2, 4.6], [0.5, 10, 9.6, 7.6], [0.4, 17, 5.5, 1.3], [0.4, 1.8, 3.4, 1.6], [-7.0, -3.8, 3.4, 1.8], [7.0, -8.8, 5.4, 3.6], [-9.5, -20.0, 6.2, 3.6], [-9.5, -15.8, 7.8, 1.8],
  [7.5, -21.0, 5.0, 5.0], [-8.5, -27.8, 7.0, 3.0], [9.5, -34.0, 7.0, 7.0], [0, -37.0, 7.0, 5.5], [3.0, 12.6, 2.2, 2.6], [-3.2, 9.6, 2.2, 2.2],
];
let LANE_S = []; const LANE_PTS = [];
const nearLane = (x, z) => { let m = 1e9; for (let i = 0; i < LANE_PTS.length; i += 2) m = min(m, hypot(x - LANE_PTS[i][0], z - LANE_PTS[i][1])); return m; };
function freeSpot(x, z, pad = 0, ignoreLane = false) {
  if (excluded(x, z, pad)) return false;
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

// ================================================================ v2 helpers (axis boxes, local geometry for animated parts, colliders, chimneys, lit windows)
const bxk = (k, c, x0, x1, y0, y1, z0, z1, o) => k.box(c, x1 - x0, y1 - y0, z1 - z0, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [0, 0, 0], o);
const SNOWC = '#FAFBFE';
let I, LW, SIL, FIFE; let ik, lw, sil, fk; // interior (emissive-lit), lit window panes, window silhouettes, fifes
const COLL = []; const CHIM = []; const V2 = {}; // colliders, chimney tops (world), animated parts' data
const colBox = (name, c, size, yaw = 0, kind = 'box') => COLL.push({ kind, name, centre: c, size, yaw });
const colCyl = (name, x, y, z, r, h) => COLL.push({ kind: 'cyl', name, centre: [x, y + h / 2, z], size: [r, h], yaw: 0 });
/** a collider from a local axis box (inside an at() frame): maps the 8 corners to the world and stores the oriented box */
function colLocal(name, x0, x1, y0, y1, z0, z1, kind = 'box') {
  const c = toWorld([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); const e = MS[MS.length - 1].elements; const yaw = Math.atan2(e[8], e[10]);
  COLL.push({ kind, name, centre: c, size: [x1 - x0, y1 - y0, z1 - z0], yaw });
}
function localGeo(fn) { const A = new Acc(); const k = kit(A); const sv = MS.length; MS.push(new THREE.Matrix4()); fn(k); MS.length = sv; return A.geometry(); }
function chimney(x, y0, z, h = 1.2, col = '#C65A48', w = 0.5) { s.box(col, w, h, w, [x, y0 + h / 2, z]); s.box('#FFFFFF', w + 0.14, 0.12, w + 0.14, [x, y0 + h, z]); s.sph(SNOWC, w * 0.7, [x, y0 + h + 0.12, z], [1, 0.3, 1], { w: 8, h: 5 }); CHIM.push(toWorld([x, y0 + h + 0.2, z])); }
/** a window in the local frame (outward = +z): frame, day pane, lit pane and silhouette (opacity-animated meshes) */
function windowAt(x, y, z, w, h, o = {}) {
  const fr = o.frame || '#FFFFFF', f = 0.05;
  s.box('#CFE3F5', w, h, 0.02, [x, y, z - 0.01]);
  s.box(fr, w + 2 * f, f, 0.06, [x, y + h / 2 + f / 2, z]); s.box(fr, w + 2 * f, f, 0.06, [x, y - h / 2 - f / 2, z]); s.box(fr, f, h, 0.06, [x - w / 2 - f / 2, y, z]); s.box(fr, f, h, 0.06, [x + w / 2 + f / 2, y, z]);
  if (!o.bare) { s.box(fr, 0.025, h, 0.04, [x, y, z + 0.012]); s.box(fr, w, 0.025, 0.04, [x, y, z + 0.012]); }
  lw.box('#FFF3DA', w - 0.02, h - 0.02, 0.004, [x, y, z + 0.004]);
  const kind = o.sil; if (kind === 'family') {
    const c = '#3B3F6B', y0 = y - h / 2 + 0.06; sil.box(c, w * 0.55, 0.03, 0.01, [x, y0 + 0.2, z + 0.012]); for (const sx of [-1, 1]) sil.box(c, 0.025, 0.2, 0.01, [x + sx * w * 0.24, y0 + 0.1, z + 0.012]);
    for (const [px, hh, r] of [[-0.3, 0.2, 0.06], [0.3, 0.17, 0.057], [0, 0.07, 0.044]]) { sil.cap(c, r * 1.15, hh, [x + px * w, y0 + 0.2 + hh / 2 + 0.05, z + 0.014]); sil.sph(c, r, [x + px * w, y0 + 0.2 + hh + 0.1 + r * 0.6, z + 0.014], [1, 1, 0.3], { w: 8, h: 6 }); }
  } else if (kind === 'cat') {
    const c = '#3B3F6B', y0 = y - h / 2 + 0.01; sil.sph(c, 0.09, [x, y0 + 0.07, z + 0.012], [1.3, 0.8, 0.3], { w: 8, h: 6 }); sil.sph(c, 0.055, [x + 0.1, y0 + 0.14, z + 0.012], [1, 1, 0.3], { w: 8, h: 6 }); sil.cone(c, 0.022, 0.05, [x + 0.12, y0 + 0.2, z + 0.012], [0, 0, -0.2], 4); sil.cone(c, 0.022, 0.05, [x + 0.08, y0 + 0.2, z + 0.012], [0, 0, 0.2], 4); sil.rod(c, [x - 0.1, y0 + 0.04, z + 0.012], [x - 0.2, y0 + 0.14, z + 0.012], 0.016, 0.01, 4);
  }
}
const FIRE_WHITE = '#FFF3DC';

// ================================================================ the cottage (v2): REAL hinged door with a lit hall, kitchen bay window with a closed nook, Nana's Day Board, porch things
const SMOKE = { p: [-11.7, 4.6, 10.0] };
const DOOR = { hinge: [-7.825, 0, 12.1], openDeg: 100 }; const doorOpen = (t) => doorOpenAt(t); // v2: hinge on the SOUTH jamb (TwelveData2 DOOR2); the leaf swings east to 100 deg
const BOARDW = { hooks: [] };
function buildCottage() {
  const W = 5.5, D = 6, Hh = 2.5; const WALL = '#A9D8F0', ICE = '#FFFFFF';
  at(-10.5, 0, 11, 0, () => {
    const wb = (x0, x1, y0, y1, z0, z1) => bxk(s, WALL, x0, x1, y0, y1, z0, z1, { v: 0.04 });
    wb(-2.75, 2.75, 0, Hh, -3, 0); wb(-2.75, 0.9, 0, Hh, 0, 3); wb(0.9, 2.75, 0, Hh, 2.85, 3); // north block, west block, south wall of the room
    wb(2.6, 2.75, 0, Hh, 0, 0.1); wb(2.6, 2.75, 0, Hh, 1.1, 1.45); wb(2.6, 2.75, 0, Hh, 2.55, 2.85); wb(2.6, 2.75, 1.4, Hh, 0.1, 1.1); wb(2.6, 2.75, 0, 0.7, 1.45, 2.55); wb(2.6, 2.75, 1.6, Hh, 1.45, 2.55); // east wall: jambs, door lintel, sill, window head
    bxk(s, '#F0E4D0', 0.9, 2.6, 2.3, Hh, 0, 2.85); // ceiling slab (the room below is hollow)
    colLocal('cottageN', -2.75, 2.75, 0, Hh, -3, 0); colLocal('cottageW', -2.75, 0.9, 0, Hh, 0, 3); colLocal('cottageS', 0.9, 2.75, 0, Hh, 2.85, 3);
    colLocal('cottageE1', 2.6, 2.75, 0, Hh, 0, 0.1); colLocal('cottageE2', 2.6, 2.75, 0, Hh, 1.1, 1.45); colLocal('cottageE3', 2.6, 2.75, 0, Hh, 2.55, 2.85); colLocal('cottageSill', 2.6, 2.75, 0, 0.7, 1.45, 2.55);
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
    s.sph('#FAFBFE', 0.5, [0, yR + 0.04, 0], [1, 0.42, (D + 0.9) / 2 / 0.5], { w: 10, h: 6 });
    for (const sx of [-1, 1]) { at(sx * span * 0.3, yR - rise * 0.3 + 0.03, 0, 0, () => { s.box('#FAFBFE', 1.0, 0.1, D + 0.6, [0, 0.09, 0]); for (let i = 0; i < 18; i++) s.sph('#FAFBFE', 0.2, [sx * 0.5, 0.08, -(D + 0.6) / 2 + (i + 0.5) * (D + 0.6) / 18], [1.2, 0.5, 1], { w: 6, h: 4 }); }, 1, 0, -sx * th); }
    for (const sz of [-1, 1]) {
      s.shp(WALL, polyShape([[-W / 2, 0], [W / 2, 0], [0, rise]]), 0.14, [0, Hh, sz * (D / 2 - 0.02)]);
      for (const sx of [-1, 1]) s.rod(ICE, [sx * (span + 0.08), yE - 0.04, sz * (D / 2 + 0.55)], [0, yR + 0.07, sz * (D / 2 + 0.55)], 0.06, 0.06, 6);
      s.cyl(ICE, 0.36, 0.36, 0.1, [0, Hh + 0.78, sz * (D / 2 + 0.07)], [PI / 2, 0, 0], 20); s.cyl('#FFE9B0', 0.28, 0.28, 0.11, [0, Hh + 0.78, sz * (D / 2 + 0.08)], [PI / 2, 0, 0], 20);
      s.box(ICE, 0.05, 0.56, 0.12, [0, Hh + 0.78, sz * (D / 2 + 0.1)]); s.box(ICE, 0.56, 0.05, 0.12, [0, Hh + 0.78, sz * (D / 2 + 0.1)]);
    }
    // ---- east wall: door frame (the leaf is a separate animated mesh), board, windows
    const ex = W / 2;
    s.box(ICE, 0.07, 0.06, 1.22, [ex + 0.04, 1.43, 0.6]); for (const z of [0.07, 1.13]) s.box(ICE, 0.07, 1.42, 0.06, [ex + 0.04, 0.71, z]); s.box('#E8B91A', 0.2, 0.03, 0.9, [ex + 0.1, 0.01, 0.6]); // frame and a brass threshold
    wreath([ex + 0.04, 1.6, 0.6], PI / 2, 0.2, 6, true);
    s.tor(ICE, 0.43, 0.07, [ex + 0.04, 1.6, -1.7], [0, PI / 2, 0], TAU, [6, 20]); s.cyl('#E6F2FF', 0.42, 0.42, 0.07, [ex + 0.02, 1.6, -1.7], [0, 0, PI / 2], 20); s.box(ICE, 0.06, 0.82, 0.04, [ex + 0.07, 1.6, -1.7]); s.box(ICE, 0.06, 0.04, 0.82, [ex + 0.07, 1.6, -1.7]);
    for (const wz of [-1.7]) { s.sph('#FF8FB1', 0.18, [ex + 0.03, 1.6, wz - 0.3], [0.4, 1.1, 0.4], { w: 6, h: 5 }); s.sph('#FF8FB1', 0.18, [ex + 0.03, 1.6, wz + 0.3], [0.4, 1.1, 0.4], { w: 6, h: 5 });
      s.box('#8A5A32', 0.3, 0.2, 0.9, [ex + 0.2, 1.0, wz]); s.sph('#2F9A52', 0.2, [ex + 0.2, 1.17, wz], [1, 0.6, 2], { w: 8, h: 5 }); for (let i = 0; i < 4; i++) s.sph(['#E0353A', '#FFD34D', '#FF8FB1', '#E0353A'][i], 0.05, [ex + 0.22, 1.25, wz - 0.3 + i * 0.2], [1, 1, 1], { w: 5, h: 4 });
      s.sph('#FAFBFE', 0.15, [ex + 0.2, 1.1, wz], [1, 0.3, 3], { w: 6, h: 4 }); }
    // kitchen bay window (opening z 1.45..2.55, y 0.7..1.6): frame, a transom above Nana's head, a holly window box on the sill; no bar across her face
    for (const [y0, y1] of [[0.66, 0.7], [1.6, 1.66]]) s.box(ICE, 0.16, y1 - y0, 1.22, [ex + 0.06, (y0 + y1) / 2, 2.0]); for (const z of [1.41, 2.59]) s.box(ICE, 0.16, 1.0, 0.06, [ex + 0.06, 1.13, z]);
    s.box(ICE, 0.05, 0.03, 1.1, [ex + 0.0, 1.45, 2.0]);
    for (const dzq of [-0.55, 0.55]) { s.box('#FFFFFF', 0.24, 0.9, 0.04, [ex + 0.13, 1.13, 2.0 + dzq], [0, dzq > 0 ? -0.5 : 0.5, 0]); } // side shutters of the bay
    s.box('#8A5A32', 0.2, 0.1, 1.15, [ex + 0.2, 0.75, 2.0]); s.sph('#2F9A52', 0.14, [ex + 0.2, 0.82, 2.0], [0.7, 0.5, 3.6], { w: 8, h: 5 }); for (let i = 0; i < 7; i++) s.sph('#E0353A', 0.03, [ex + 0.2, 0.88 + 0.015 * (i % 2), 1.55 + i * 0.15], [1, 1, 1], { w: 5, h: 4 }); s.sph('#FAFBFE', 0.12, [ex + 0.2, 0.95, 1.7], [1, 0.25, 1.4], { w: 5, h: 4 });
    for (const wz of [-1.3, 1.5]) { s.tor(ICE, 0.4, 0.07, [-ex - 0.04, 1.6, wz], [0, PI / 2, 0], TAU, [6, 18]); s.cyl('#E6F2FF', 0.39, 0.39, 0.07, [-ex - 0.02, 1.6, wz], [0, 0, PI / 2], 18); s.box(ICE, 0.06, 0.78, 0.04, [-ex - 0.07, 1.6, wz]); s.box(ICE, 0.06, 0.04, 0.78, [-ex - 0.07, 1.6, wz]); }
    chimney(-1.2, yE - 0.02, -1.0, 1.5, '#C65A48', 0.62);
    // porch lamp and fairy lights on the east eave and the south gable edges
    const dz = 0.6; lanternHousing([ex + 0.2, 1.95, dz + 0.9], '#E0353A', 0.07); bulb('#FFF1CF', 0.07, [ex + 0.2, 1.95, dz + 0.9], 0.34, 'porch');
    const ey = yE - 0.1; const ox = span + 0.02; const hooks = 8; const cols = PAL;
    for (let h = 0; h < hooks; h++) { const za = -D / 2 - 0.3 + h * (D + 0.6) / hooks, zb = -D / 2 - 0.3 + (h + 1) * (D + 0.6) / hooks; for (let k = 0; k <= 5; k++) { const u = k / 5; const sag = 0.16 * 4 * u * (1 - u); const zz = lerp(za, zb, u); bulb(cols[(h * 3 + k) % 6], 0.038, [ox, ey - sag, zz], 0.2, 'fairy'); } }
    s.rod('#2B6E3F', [ox, ey, -D / 2 - 0.3], [ox, ey, D / 2 + 0.3], 0.008, 0.008, 4);
    for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9; bulb(cols[(k + (sx > 0 ? 2 : 0)) % 6], 0.038, [sx * (span - u * span), yE - 0.04 + u * (yR - yE + 0.1), D / 2 + 0.6], 0.2, 'fairy'); }
    // lit panes behind the round windows from dusk
    for (const wz of [-1.7]) lw.cyl('#FFF3DA', 0.4, 0.4, 0.004, [ex + 0.03, 1.6, wz], [0, 0, PI / 2], 18);
    for (const wz of [-1.3, 1.5]) lw.cyl('#FFF3DA', 0.38, 0.38, 0.004, [-ex - 0.03, 1.6, wz], [0, 0, PI / 2], 18);

    // ---------------- the room behind: hall (z 0..1.15) and kitchen nook (z 1.2..2.85), x 0.9..2.6, 2.3 high; everything is emissive-lit so it reads from the window and the open door
    const CR = '#FFF3DC', WOOD = '#C98E52';
    bxk(ik, WOOD, 0.9, 2.6, 0, 0.05, 0, 2.85); bxk(ik, CR, 0.9, 0.93, 0.05, 2.3, 0, 2.85); bxk(ik, CR, 0.93, 2.6, 0.05, 2.3, 0, 0.03); bxk(ik, CR, 0.93, 2.6, 0.05, 2.3, 2.82, 2.85); bxk(ik, '#FFF8EC', 0.9, 2.6, 2.26, 2.3, 0, 2.85);
    bxk(ik, CR, 0.93, 1.7, 0.05, 2.26, 1.15, 1.2); bxk(ik, CR, 1.7, 2.6, 1.95, 2.26, 1.15, 1.2); // partition with a doorway x 1.7..2.6
    bxk(ik, '#E0353A', 1.2, 2.5, 0.052, 0.058, 0.1, 1.05); ik.cyl('#E0353A', 0.5, 0.5, 0.008, [1.8, 0.054, 2.0], [0, 0, 0], 16); ik.cyl('#FFFFFF', 0.3, 0.3, 0.009, [1.8, 0.056, 2.0], [0, 0, 0], 16); // hall runner, kitchen rug
    // hall: coat bar with a red hat and a scarf, a small table with a bowl, a pendant light
    bxk(ik, '#8A5A32', 1.2, 2.4, 1.5, 1.55, 0.03, 0.07); for (const x of [1.35, 1.75, 2.15]) ik.sph('#B8232B', 0.025, [x, 1.5, 0.08], [1, 1, 1], { w: 5, h: 4 }); ik.sph('#E0353A', 0.1, [1.35, 1.38, 0.12], [1, 0.9, 1], { w: 8, h: 6 }); ik.sph('#FFFFFF', 0.03, [1.35, 1.27, 0.12], [1, 1, 1], { w: 5, h: 4 }); ik.box('#2447B8', 0.07, 0.3, 0.03, [1.75, 1.33, 0.1]); ik.box('#FFD34D', 0.07, 0.3, 0.03, [2.15, 1.33, 0.1]);
    bxk(ik, '#8A5A32', 0.95, 1.2, 0.5, 0.55, 0.3, 1.0); for (const z of [0.33, 0.97]) bxk(ik, '#8A5A32', 0.97, 1.0, 0.05, 0.5, z, z + 0.03); ik.cyl('#2F9A52', 0.08, 0.06, 0.05, [1.07, 0.58, 0.65], [0, 0, 0], 10); for (let i = 0; i < 4; i++) ik.sph(['#E0353A', '#FFD34D'][i % 2], 0.025, [1.03 + 0.03 * i, 0.62, 0.62 + 0.03 * (i % 2)], [1, 1, 1], { w: 4, h: 4 });
    ik.rod('#8A5A32', [1.75, 2.26, 0.6], [1.75, 2.0, 0.6], 0.008, 0.008, 4); ik.sph('#FFF8E8', 0.09, [1.75, 1.93, 0.6], [1, 0.8, 1], { w: 8, h: 6 }); bulb('#FFF1CF', 0.05, [1.75, 1.93, 0.6], 0.5, 'porch');
    // kitchen: counter along the inside of the east wall with the teapot, a lamp, red wool balls and the knitting basket; shelf with jars, clock and a heart picture on the west wall
    bxk(ik, '#FFFFFF', 2.3, 2.58, 0.05, 0.72, 1.3, 2.8); bxk(ik, '#8A5A32', 2.27, 2.6, 0.72, 0.75, 1.28, 2.82); for (const z of [1.55, 2.05, 2.55]) bxk(ik, '#E0353A', 2.28, 2.3, 0.2, 0.55, z - 0.2, z + 0.2);
    ik.sph('#E0353A', 0.065, [2.45, 0.82, 1.58], [1, 0.9, 1], { w: 10, h: 7 }); ik.cyl('#FFFFFF', 0.05, 0.03, 0.03, [2.45, 0.9, 1.58], [0, 0, 0], 8); ik.sph('#FFFFFF', 0.016, [2.45, 0.925, 1.58], [1, 1, 1], { w: 4, h: 4 }); ik.rod('#E0353A', [2.45, 0.8, 1.52], [2.45, 0.86, 1.43], 0.014, 0.01, 4); ik.tor('#E0353A', 0.03, 0.01, [2.45, 0.83, 1.65], [0, PI / 2, 0], PI, [4, 8]); // teapot
    ik.cyl('#8A5A32', 0.04, 0.05, 0.02, [2.45, 0.76, 2.0], [0, 0, 0], 8); ik.rod('#8A5A32', [2.45, 0.77, 2.0], [2.45, 0.9, 2.0], 0.008, 0.008, 4); ik.cone('#FFF8E8', 0.07, 0.07, [2.45, 0.95, 2.0], [PI, 0, 0], 10); bulb('#FFF1CF', 0.03, [2.45, 0.93, 2.0], 0.45, 'porch'); // lamp
    for (const [x, z, y, c] of [[2.45, 2.32, 0.805, '#E0353A'], [2.4, 2.45, 0.805, '#B8232B'], [2.5, 2.4, 0.805, '#F25C7A'], [2.45, 2.38, 0.865, '#E0353A']]) ik.sph(c, 0.05, [x, y, z], [1, 1, 1], { w: 9, h: 7 });
    ik.rod('#E8DCC0', [2.42, 0.84, 2.3], [2.2, 0.93, 2.2], 0.008, 0.008, 4); ik.rod('#E8DCC0', [2.5, 0.84, 2.46], [2.3, 0.95, 2.42], 0.008, 0.008, 4);
    ik.cyl('#B98B58', 0.09, 0.07, 0.1, [2.45, 0.81, 2.7], [0, 0, 0], 10); ik.tor('#8A5A32', 0.08, 0.012, [2.45, 0.86, 2.7], [PI / 2, 0, 0], TAU, [4, 12]); ik.sph('#E0353A', 0.045, [2.45, 0.88, 2.7], [1, 0.7, 1], { w: 7, h: 5 });
    bxk(ik, '#8A5A32', 0.93, 1.12, 1.45, 1.48, 1.5, 2.6); for (let i = 0; i < 5; i++) ik.cyl(['#E0353A', '#2F9A52', '#FFD34D', '#2447B8', '#FF8FB1'][i], 0.035, 0.035, 0.09, [1.02, 1.525, 1.62 + i * 0.2], [0, 0, 0], 8);
    ik.cyl('#FFFFFF', 0.13, 0.13, 0.02, [0.96, 1.85, 2.0], [0, 0, PI / 2], 16); ik.cyl('#FFF8E8', 0.115, 0.115, 0.022, [0.97, 1.85, 2.0], [0, 0, PI / 2], 16); ik.box('#3B3F6B', 0.01, 0.1, 0.012, [0.985, 1.89, 2.0]); ik.box('#3B3F6B', 0.01, 0.012, 0.07, [0.985, 1.85, 2.03]);
    ik.shp('#FF5C8A', SHAPES.heart, 0.02, [0.97, 1.8, 1.55], [0, PI / 2, 0], [0.22, 0.22, 1], 0.006);
    // the animated door leaf is added in buildWorld; the board:
    buildDayBoard();
  });
  icicles(-10.5 + 3.05, 8.0, -10.5 + 3.05, 14.0, 2.55, 20, 3);
  // doormat (flush) with the lane starting on it
  dDisc(-7.1, 11.6, 0.55, '#E0353A', 0.016, 20); dDisc(-7.1, 11.6, 0.4, '#FFFFFF', 0.02, 20); dDisc(-7.1, 11.6, 0.24, '#E0353A', 0.024, 16);
  for (const [x, z, r] of [[-11, 8.1, 0.6], [-9.2, 7.9, 0.5], [-13.3, 12, 0.7]]) snowDrift(x, z, r, 0.28, 1.5, 1); // (the drifts at (-8,15) and (-12.5,15) are removed in v2)
}
// Nana's Day Board: east wall, 0.7 (z) x 0.62, 12 numbered hooks in three rows; hearts are pinned at their line (instanced, animated)
function buildDayBoard() {
  const bx = BOARD.c[0] + 10.5, by = BOARD.c[1], bz = BOARD.c[2] - 11; // local to the cottage frame (x -10.5, z 11); BOARD from TwelveData2
  s.box('#8A5A32', 0.05, 0.66, 0.74, [bx + 0.0, by, bz]); s.box('#C98E52', 0.03, 0.58, 0.66, [bx + 0.03, by, bz]); // frame and plank
  for (const sz of [-1, 1]) s.sph('#FAFBFE', 0.06, [bx + 0.0, by + 0.34, bz + sz * 0.3], [1, 0.4, 1], { w: 5, h: 4 });
  s.sph('#FAFBFE', 0.36, [bx + 0.02, by + 0.38, bz], [0.35, 0.2, 1.0], { w: 8, h: 4 });
  BOARDW.hooks = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const n = r * 4 + c + 1; const hp = hookPos(n); const y = hp[1], z = hp[2] - 11;
    s.cyl('#E8B91A', 0.014, 0.014, 0.05, [bx + 0.065, y, z], [0, 0, PI / 2], 6); s.sph('#E8B91A', 0.022, [bx + 0.09, y, z], [1, 1, 1], { w: 6, h: 5 });
    const w = toWorld([bx + 0.09, y, z]); BOARDW.hooks.push({ n, pos: w });
    // the numeral under each hook (the atlas, quad facing east)
    const cc = (n - 1) % ATLAS_COLS, rr = floor((n - 1) / ATLAS_COLS); const u0 = cc / ATLAS_COLS, u1 = (cc + 1) / ATLAS_COLS, v1 = 1 - rr / ATLAS_ROWS, v0 = 1 - (rr + 1) / ATLAS_ROWS; const qw = 0.082, qh = 0.055;
    const q = (dx, dy) => toWorld([bx + 0.047, y + 0.06 + dy, z + dx]); // viewer from the east sees +z on the left: bl = +z side
    BNUMQ.add([q(qw / 2, -qh / 2), q(-qw / 2, -qh / 2), q(-qw / 2, qh / 2), q(qw / 2, qh / 2)], [u0, v0, u1, v1]);
  }
  colLocal('dayBoard', bx - 0.03, bx + 0.1, by - 0.33, by + 0.33, bz - 0.37, bz + 0.37);
}
const BNUMQ = new QuadSet();

// ================================================================ the garden fence, gate arch, snowman, candy-cane posts
const FENCE = PLACES.fence; const inCottage = (x, z) => (x < -7.2 && x > -14 && z > 7.4 && z < 14.6) || (x < -6.5 && x > -14 && z > 12.4 && z < 14.6); // v2: also the short stub that stood in Biscuit's bed
const fencePt = (phi) => [FENCE.cx + FENCE.rx * cos(phi), FENCE.cz + FENCE.rz * sin(phi)];
function buildFence() {
  const PH0 = 150 * PI / 180, PH1 = 400 * PI / 180; const pts = []; let L = 0; let prev = fencePt(PH0); pts.push({ x: prev[0], z: prev[1], phi: PH0, L: 0 });
  for (let i = 1; i <= 2400; i++) { const phi = lerp(PH0, PH1, i / 2400); const p = fencePt(phi); L += hypot(p[0] - prev[0], p[1] - prev[1]); pts.push({ x: p[0], z: p[1], phi, L }); prev = p; }
  const at1 = (l) => { let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].L < l) lo = m; else hi = m; } const a = pts[lo], c = pts[hi]; const u = (l - a.L) / ((c.L - a.L) || 1); const x = lerp(a.x, c.x, u), z = lerp(a.z, c.z, u); return { x, z, phi: lerp(a.phi, c.phi, u), tx: (c.x - a.x) / (hypot(c.x - a.x, c.z - a.z) || 1), tz: (c.z - a.z) / (hypot(c.x - a.x, c.z - a.z) || 1) }; };
  const gateD = hypot(PLACES.gate[0] - 3.8, PLACES.gate[2] - 4.0); const nearGate = (x, z) => hypot(x - 3.8, z - 4.0) < 1.02; const cut = (p) => p.phi > 235 * PI / 180 && p.phi < 300 * PI / 180; // v2: the north span is removed
  const rails = [0.2, 0.5]; const step = 0.17; let np = 0;
  for (let l = 0; l < L; l += step) { const p = at1(l); if (inCottage(p.x, p.z) || nearGate(p.x, p.z) || cut(p)) continue; const yaw = atan2(p.tx, p.tz) + PI / 2; const y = groundY(p.x, p.z);
    const col = ['#FFFFFF', '#FFF4F8', '#F4F9FF'][np++ % 3]; at(p.x, y, p.z, yaw, () => { s.box(col, 0.1, 0.62, 0.032, [0, 0.31 + 0.02, 0]); s.box(col, 0.07, 0.07, 0.032, [0, 0.67, 0], [0, 0, PI / 4]); s.sph('#FAFBFE', 0.05, [0, 0.72, 0], [1.2, 0.5, 0.5], { w: 6, h: 4 }); }); }
  // rails as rods between samples
  let prevP = null; for (let l = 0; l < L; l += 0.45) { const p = at1(l); const skip = inCottage(p.x, p.z) || nearGate(p.x, p.z) || cut(p); if (prevP && !skip && !prevP.skip) { for (const h of rails) s.rod('#BFD9F2', [prevP.x, groundY(prevP.x, prevP.z) + h, prevP.z], [p.x, groundY(p.x, p.z) + h, p.z], 0.022, 0.022, 5); } prevP = { x: p.x, z: p.z, skip }; }
  // posts every 1.8 m with caps, bows or holly
  let k = 0; for (let l = 0.4; l < L; l += 1.8) { const p = at1(l); k++; if (inCottage(p.x, p.z) || nearGate(p.x, p.z) || cut(p)) continue; const y = groundY(p.x, p.z); const yaw = atan2(p.tx, p.tz) + PI / 2;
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
  for (const [x, z, yaw, sc, h, sf, bd] of [[15.0, -3.6, 0.3, 1.15, '#2447B8', '#FFD34D', '#FFD34D'], [-12.4, -9.0, -0.5, 0.95, '#8E5CC8', '#2FB5A6', '#FFFFFF'], [15.4, -12.6, 0.4, 1.3, '#E0353A', '#FFFFFF', '#2F9A52'], [-12.8, -35, -0.3, 1.0, '#2FB5A6', '#E0353A', '#FFFFFF'], [14.8, 5.6, 0.2, 0.8, '#E8883A', '#2447B8', '#FFFFFF']]) snowmanAt(x, z, yaw, sc, h, sf, bd);
  const xs = [-3.2, -1.6, 0, 1.6, 3.0]; xs.forEach((x, i) => { candyCane(x, 17, 1.25, i % 2 ? PI : 0); });
  for (let i = 0; i + 1 < xs.length; i++) bunting([xs[i] + (i % 2 ? -0.17 : 0.17) * 0, groundY(xs[i], 17) + 1.25, 17], [xs[i + 1], groundY(xs[i + 1], 17) + 1.25, 17], 5, 0.3, 0.17, 0.15, [FLAGS[i % 7], FLAGS[(i + 2) % 7], FLAGS[(i + 4) % 7]]);
}

// ================================================================ station 1: the pear tree (hero piece; the perch branch tip (-2.4,1.65,10.4) really exists)
const PERCH_TIP = [-2.4, 1.65, 10.4]; const PERCH_V9 = [[-2.6, 2.35, 11.0], [-3.0, 3.0, 10.7]]; const nearV9 = (p, rad) => PERCH_V9.some((q) => len3(sub3(p, q)) < rad + 0.55);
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
    if (py < 1.95) continue; if (len3(sub3([px, py, pz], tip)) < rad + 0.6 || nearV9([px, py, pz], rad)) continue; if (nearCorridor([px, py, pz], rad)) continue; puffs.push([px, py, pz, rad, rho]);
  }
  for (const [px, py, pz, rad, rho] of puffs) { const lite = py > 2.9 && r() < 0.35; s.sph(lite ? '#6BCB6E' : GR[floor(r() * 5)], rad, [px, py, pz], [1, 0.8, 1], { w: 8, h: 6, v: 0.12 });
    if (rho > 0.8) for (let k = 0; k < 2; k++) { const a2 = r() * TAU; s.sph(r() < 0.5 ? '#4CB35F' : '#7BD16A', rad * 0.5, [px + cos(a2) * rad * 0.9, py + (r() - 0.4) * rad * 0.6, pz + sin(a2) * rad * 0.9], [1.7, 0.4, 0.9], { w: 6, h: 4, rot: [0, a2, 0.2] }); }
    if (py > 2.8 && r() < 0.55) s.sph('#FAFBFE', rad * 0.8, [px, py + rad * 0.55, pz], [1, 0.26, 1], { w: 7, h: 4 }); }
  s.sph('#2A8A4E', 0.9, [x0, 2.4, z0], [1, 0.8, 1], { w: 10, h: 7 }); // fill the middle so no gaps show the trunk through
  // pears, baubles, lanterns, lights
  let np = 0; for (let i = 0; i < 200 && np < 22; i++) {
    const th = r() * TAU, rho = 1.15 + r() * 0.6; const px = x0 + cos(th) * rho, pz = z0 + sin(th) * rho, py = 1.95 + r() * 0.5; const p = [px, py, pz];
    if (len3(sub3(p, tip)) < 0.75 || nearCorridor(p, 0.15) || nearV9(p, 0.1)) continue; np++;
    s.rod('#6B4A2A', [px, py + 0.22, pz], [px, py + 0.1, pz], 0.01, 0.01, 4); s.sph('#F3C233', 0.13, [px, py, pz], [1, 1.12, 1], { w: 9, h: 7 }); s.sph('#F3C233', 0.085, [px, py + 0.15, pz], [1, 1, 1], { w: 8, h: 6 }); s.sph('#F0A22A', 0.05, [px + 0.09, py - 0.04, pz + 0.06], [1, 1, 0.5], { w: 5, h: 4 }); s.sph('#58BB62', 0.06, [px + 0.07, py + 0.27, pz], [1.7, 0.4, 0.9], { w: 5, h: 4 });
  }
  const bc = ['#E0353A', '#2C4FB8', '#FF8FB1', '#E8B91A', '#2FB5A6', '#B48AE6']; let nb = 0;
  for (let i = 0; i < 100 && nb < 14; i++) { const th = r() * TAU, rho = 1.3 + r() * 0.5; const px = x0 + cos(th) * rho, pz = z0 + sin(th) * rho, py = 1.95 + r() * 0.75; const p = [px, py, pz]; if (len3(sub3(p, tip)) < 0.8 || nearCorridor(p, 0.1) || nearV9(p, 0.1)) continue;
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
    s.box('#E8483A', 1.6, 0.62, 1.32, [0, 0.22 + 0.31, -0.04], [0, 0, 0], { v: 0.03 });
    { const fr = new THREE.Shape(); fr.moveTo(-0.8, 0); fr.lineTo(0.8, 0); fr.lineTo(0.8, 0.62); fr.lineTo(-0.8, 0.62); fr.closePath(); const hole = (sh) => { sh.moveTo(0.21, 0.07); sh.lineTo(0.55, 0.07); sh.lineTo(0.55, 0.28); sh.absarc(0.38, 0.28, 0.17, 0, PI, false); sh.lineTo(0.21, 0.07); return sh; };
      fr.holes.push(hole(new THREE.Path())); s.shp('#E8483A', fr, 0.08, [0, 0.22, 0.66], [0, 0, 0], [1, 1, 1], 0, { v: 0.03 }); s.shp('#120C10', hole(new THREE.Shape()), 0.02, [0, 0.22, 0.62]); s.tor('#FFFFFF', 0.17, 0.02, [0.38, 0.5, 0.71], [0, 0, 0], PI, [4, 14]); s.box('#FFFFFF', 0.04, 0.22, 0.05, [0.21, 0.4, 0.71]); s.box('#FFFFFF', 0.04, 0.22, 0.05, [0.55, 0.4, 0.71]); }
    for (const lx of [-0.79, -0.4, 0, 0.79, 0.62]) s.box('#FFFFFF', 0.045, 0.62, 1.42, [lx, 0.53, 0]);
    s.box('#FFFFFF', 1.7, 0.06, 1.5, [0, 0.22, 0]); s.box('#FFFFFF', 1.64, 0.05, 1.44, [0, 0.855, 0]);
    // blue and white striped gable roof (ridge along x)
    const rise = 0.4, hs = 0.85, th = Math.atan2(rise, hs); const Ls = hypot(hs, rise);
    for (const sz of [-1, 1]) at(0, 0.88 + rise / 2, sz * hs / 2, 0, () => { for (let i = 0; i < 9; i++) s.box(i % 2 ? '#FFFFFF' : '#2447B8', 1.9 / 9 + 0.003, 0.05, Ls + 0.1, [-0.95 + (i + 0.5) * 1.9 / 9, 0, 0], [0, 0, 0]); }, 1, sz * th, 0);
    s.sph('#FAFBFE', 0.5, [0, 1.3, 0], [1.9, 0.12, 0.38], { w: 10, h: 4 });
    for (const sx of [-1, 1]) s.shp('#E8483A', polyShape([[-0.7, 0], [0.7, 0], [0, rise]]), 0.04, [sx * 0.83, 0.88, 0], [0, PI / 2, 0]);
    // pop door with ramp, nest box, round window
    s.box('#FFFFFF', 0.4, 0.04, 0.07, [0.38, 0.29, 0.73]);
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
  for (let i = 0; i < 16; i++) { const x = lerp(11.6, 21.5, i / 15), z = lerp(-8.9, -9.8, i / 15) + (i % 2 ? 1.0 : -1.0) * (0.95 + (i % 3) * 0.1); if (abs(x - 12.6) < 1.7) continue; const y = terrainH(x, z); const sz = 0.12 + (i % 4) * 0.05; s.sph(i % 2 ? '#9AA9C6' : '#A7B4CF', sz, [x, y + sz * 0.3, z], [1.3, 0.8, 1], { w: 6, h: 5 }); s.sph('#FAFBFE', sz * 0.8, [x, y + sz * 0.62, z], [1.1, 0.35, 0.9], { w: 6, h: 4 }); }
}

// ================================================================ station 8: gambrel barn (red/cream), hayloft window with wreath, silo, hay, 8 stools and 8 pails at the cow marks
function buildBarn() {
  const RED = '#D9363E', CREAM = '#FFF0D2', ROOF = '#7C8FD0';
  const prof = [[-4.5, 0], [4.5, 0], [4.5, 2.1], [3.1, 3.55], [0, 4.8], [-3.1, 3.55], [-4.5, 2.1]];
  at(-9.5, groundY(-9.5, -20), -20, 0, () => {
    s.shp(RED, polyShape(prof), 3.1, [0, 0, -0.7], [0, 0, 0], [1, 1, 1], 0, { v: 0.03 });
    { const fr = polyShape(prof); for (const [x0, x1] of [[-3.4, -2.0], [2.0, 3.4]]) { const h = new THREE.Path(); h.moveTo(x0, 0.02); h.lineTo(x0, 1.9); h.lineTo(x1, 1.9); h.lineTo(x1, 0.02); h.closePath(); fr.holes.push(h); } s.shp(RED, fr, 1.4, [0, 0, 1.55], [0, 0, 0], [1, 1, 1], 0, { v: 0.03 });
      for (const cx of [-2.7, 2.7]) { s.box('#1B120F', 1.4, 1.9, 0.05, [cx, 0.95, 0.88]); for (const sx of [-1, 1]) s.box('#22170F', 0.04, 1.9, 1.4, [cx + sx * 0.68, 0.95, 1.55]); s.box('#22170F', 1.4, 0.04, 1.4, [cx, 1.92, 1.55]); s.box('#2A1D14', 1.4, 0.03, 1.4, [cx, 0.03, 1.55]); } }
    for (let i = 0; i < 17; i++) { const x = -4.3 + i * 0.5375; if (abs(x) < 1.75 || (abs(x) > 1.9 && abs(x) < 3.5)) continue; s.box('#BE2C35', 0.03, 2.05, 0.02, [x, 1.03, 2.26]); }
    for (const [a0, a1] of [[-4.56, -3.5], [-1.9, 1.9], [3.5, 4.56]]) s.box(CREAM, a1 - a0, 0.2, 0.06, [(a0 + a1) / 2, 0.1, 2.27]); s.box(CREAM, 9.1, 0.12, 0.06, [0, 2.12, 2.27]);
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
    for (const sx of [-1, 1]) { s.cyl(CREAM, 0.26, 0.26, 0.08, [sx * 3.0, 2.75, 2.27], [PI / 2, 0, 0], 14); s.cyl('#3B2A33', 0.18, 0.18, 0.09, [sx * 3.0, 2.75, 2.28], [PI / 2, 0, 0], 14); lanternHousing([sx * 4.05, 1.6, 2.45], '#E0353A', 0.07); bulb('#FFF1CF', 0.07, [sx * 4.05, 1.6, 2.45], 0.36, 'porch'); }
    for (const sx of [-1, 1]) { s.cyl(CREAM, 0.26, 0.26, 0.08, [sx * 4.53, 1.2, 0.5], [0, 0, PI / 2], 14); s.cyl('#3B2A33', 0.18, 0.18, 0.09, [sx * 4.54, 1.2, 0.5], [0, 0, PI / 2], 14); }
    // weather vane
    s.rod('#E8B923', [0, 4.9, 0], [0, 5.65, 0], 0.02, 0.02, 4); s.sph('#E8B923', 0.06, [0, 5.68, 0], [1, 1, 1], { w: 6, h: 5 }); s.shp('#E0353A', SHAPES.heart, 0.04, [0.0, 5.3, 0], [0, PI / 2, 0], [0.4, 0.4, 1], 0.01); s.rod('#E8B923', [-0.35, 5.3, 0], [0.35, 5.3, 0], 0.012, 0.012, 4);
    chimney(3.0, 3.3, -1.2, 1.1, '#C65A48', 0.5);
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
  for (const [x, z] of [[-14.4, -25.6], [-3.5, -24.8], [-14.4, -30.0], [-2.6, -30.0]]) { const y = groundY(x, z);
    for (let k = 0; k < 10; k++) s.cyl(k % 2 ? '#F2C84B' : '#1FAE72', 0.06, 0.06, 0.26, [x, y + 0.13 + k * 0.26, z], [0, 0, 0], 8);
    s.shp('#F2C84B', polyShape([[-0.2, 0], [0.2, 0], [0.23, 0.2], [0.1, 0.1], [0, 0.26], [-0.1, 0.1], [-0.23, 0.2]]), 0.06, [x, y + 2.75, z]); s.sph('#E0353A', 0.04, [x, y + 2.85, z + 0.04], [1, 1, 1], { w: 5, h: 4 }); s.sph('#F7F9FD', 0.22, [x, y, z], [1, 0.3, 1], { w: 6, h: 4 });
    s.tri('#1FAE72', [x + 0.05, y + 2.4, z], [x + 0.05, y + 1.9, z], [x + 0.65, y + 2.15, z]); s.tri('#F2C84B', [x - 0.05, y + 2.4, z], [x - 0.05, y + 1.9, z], [x - 0.65, y + 2.15, z]); }
  const ys = (x, z) => groundY(x, z);
  bunting([-14.4, ys(-14.4, -30) + 2.2, -30], [-2.6, ys(-2.6, -30) + 2.2, -30], 14, 0.5, 0.22, 0.2, ['#1FAE72', '#F2C84B', '#FFFFFF', '#E0353A']);
  for (const [x, z] of [[-14.4, -25.6], [-3.5, -24.8]]) bunting([x, ys(x, z) + 2.2, z], [x > -5 ? -2.6 : x, ys(x, -30) + 2.2, -30], 5, 0.3, 0.2, 0.18, ['#1FAE72', '#F2C84B']);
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
  for (const sx of [-1, 1]) { s.cyl('#FFFFFF', 0.12, 0.14, 0.5, [cx + sx * R, cy + 0.25, cz], [0, 0, 0], 10); s.sph('#2FB5A6', 0.18, [cx + sx * R, cy + 0.55, cz], [1, 1, 1], { w: 8, h: 6 }); s.sph('#F7F9FD', 0.7, [cx + sx * R - (sx > 0 ? 0.0 : 0), cy, cz], sx > 0 ? [0.3, 0.3, 1.2] : [1.2, 0.3, 1.2], { w: 8, h: 5 }); }
  for (let i = 0; i < 12; i++) { const a = PI + 0.2 + i * (PI - 0.4) / 11; { const ax = cx + cos(a) * (R + 0.2); const sc = ax > 14.0 ? 0.3 : 1; s.sph('#F7F9FD', 0.55, [ax, cy, cz + sin(a) * (R + 0.2)], [sc, 0.3, 1], { w: 7, h: 4 }); } }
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
    at(0, 5.25, 0, 0, () => { s.shp('#FFC933', SHAPES.star5, 0.16, [0, 0, 0], [0, 0, 0], [0.55, 0.55, 1], 0.03); }); bulb('#FFF0C0', 0.1, [0, 5.25, 0.2], 0.9, 'star');
    s.rod('#8A5A32', [-0.6, 4.47, 0], [0.6, 4.47, 0], 0.03, 0.03, 6); for (const sx of [-1, 1]) s.rod('#8A5A32', [sx * 0.5, 4.0, 0], [sx * 0.5, 4.47, 0], 0.025, 0.025, 5);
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
  for (let row = 0; row < 3; row++) { const z = 38 + row * 9; for (let x = -34 + (row % 2) * 3; x <= 34; x += 6.2 + r() * 1.5) { if (row === 0 && abs(x - 4.2) < 2.6) continue; if (abs(x + 9) < 3.5 && row === 1) continue; if (abs(x - 16) < 3.5 && row === 1) continue; house(x + (r() - 0.5) * 1.6, z + (r() - 0.5) * 2, {}); } }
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
  for (const [x, z] of [[-6.6, 13.6], [-6.7, 9.4]]) poin(x, z);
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
  const mvT = (x, z) => { for (const [a, b] of DECOR_MOVES.accentTreesEast) if (x === a[0] && z === a[1]) return [b[0], b[1]]; for (const f of DECOR_MOVES.accentTreesWest.from) if (x === f[0] && z === f[1]) return [DECOR_MOVES.accentTreesWest.toX, z]; if (x === -15.5 && z === 22.5) return [-21.5, z]; return [x, z]; };
  for (const [x0, z0, h, k, bz] of accent) { if (DECOR_MOVES.accentTreesRemoved.some((q) => q[0] === x0 && q[1] === z0)) continue; const [x, z] = mvT(x0, z0); if (excluded(x, z)) continue; if (k === 1) roundfirW(x, terrainH(x, z), z, h, ++seed, { baubles: !!bz }); else TREEW[k](x, terrainH(x, z), z, h, ++seed); }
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

// ================================================================ v2 STREET: Holly Lane, five shops, two houses, bus lay-by and shelter, lamps, back and east roads, timber bridge
function ribbonPts(wp, step = 0.4) { // centripetal Catmull-Rom through waypoints [x,z] -> samples {x,z,tx,tz}
  const cr = new THREE.CatmullRomCurve3(wp.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); const n = max(2, Math.ceil(cr.getLength() / step)); const out = [];
  for (let i = 0; i <= n; i++) { const p = cr.getPointAt(i / n), t = cr.getTangentAt(i / n); out.push({ x: p.x, z: p.z, tx: t.x, tz: t.z }); }
  return out;
}
const ROAD_COLS = (hw) => [{ o: -hw, c: '#EEF2F9' }, { o: -hw + 0.18, c: '#DDE4F0' }, { o: -hw + 0.42, c: '#CED6E5' }, { o: -0.62, c: '#CED6E5' }, { o: -0.5, c: '#B3BDD2' }, { o: -0.34, c: '#B3BDD2' }, { o: -0.22, c: '#D6DDEA' }, { o: 0.22, c: '#D6DDEA' }, { o: 0.34, c: '#B3BDD2' }, { o: 0.5, c: '#B3BDD2' }, { o: 0.62, c: '#CED6E5' }, { o: hw - 0.42, c: '#CED6E5' }, { o: hw - 0.18, c: '#DDE4F0' }, { o: hw, c: '#EEF2F9' }];
const ROADS = { back: BACK_ROAD_PTS, east: Object.values(EAST_ROAD_PTS) };
const ROAD_LINES = {}; // sampled polylines for exclusion tests
const onRoad = (x, z, pad = 0) => { for (const k in ROAD_LINES) { const hw = k === 'back' ? 1.2 : 1.1; if (distToPoly(x, z, ROAD_LINES[k]) < hw + pad) return true; } if (z > 17.4 - pad && z < 23.2 + pad && x > -16.8 - pad && x < 16.8 + pad) return true; if (x > 3.3 - pad && x < 5.1 + pad && z > 22 && z < 28) return true; return false; };
const SHOP_LIST = []; const HOUSE_LIST = [];
function buildStreetDecals() {
  // Holly Lane: packed snow with wheel ruts and white curbs; south pavement of tiles; bridge lane; zebra crossing; lay-by; truck-park track
  const lane = []; for (let x = -16.5; x <= 16.5001; x += 0.5) lane.push({ x, z: 21.4, tx: 1, tz: 0 });
  dRibbon(lane, ROAD_COLS(1.0), 0.012);
  const lane2 = []; for (let z = 22.4; z <= 27.55; z += 0.5) lane2.push({ x: 4.2, z, tx: 0, tz: 1 }); dRibbon(lane2, ROAD_COLS(0.8).map((c) => ({ o: c.o * 1.0, c: c.c })), 0.014);
  for (let i = 0; i < 53; i++) { const x0 = -16.2 + i * 0.6; if (x0 + 0.6 > 3.4 && x0 < 5.0) continue; dRect(x0, 22.4, x0 + 0.6, 23.0, i % 2 ? '#E7E5EC' : '#DAD8E3', 0.014, 0.6); dRect(x0, 22.4, x0 + 0.02, 23.0, '#C9C7D6', 0.018, 0.6); }
  dRect(5.5, 18.6, 9.5, 20.4, '#E9EEF7', 0.013, 0.8); dRect(5.5, 18.58, 9.5, 18.64, '#FFFFFF', 0.02, 0.8); dRect(5.5, 20.36, 9.5, 20.42, '#FFFFFF', 0.02, 0.8); // lay-by
  for (let i = 0; i < 6; i++) dRect(6.1, 20.55 + i * 0.3, 7.7, 20.55 + i * 0.3 + 0.16, '#FFFFFF', 0.02, 0.8); // zebra crossing (stripes along the road, 1.6 wide)
  dRect(5.5, 17.6, 9.5, 18.6, '#EEF2F9', 0.012, 0.8); // shelter apron
  for (const [k, hw] of [['back', 1.2], ['east', 1.1]]) { const sm = ribbonPts(ROADS[k], 0.4); ROAD_LINES[k] = sm.map((p) => [p.x, p.z]); dRibbon(sm, ROAD_COLS(hw), 0.013); }
  dDisc(-10.6, 15.6, 1.9, '#E7ECF6', 0.011, 20); // truck park
  dRect(-12.4, 14.7, -8.8, 16.5, '#E2E8F3', 0.012, 0.9);
  // garden: stepping stones door -> K0 (flush) with a pale ring, a path of lantern stakes
  for (const [x, z] of [[-6.9, 11.75], [-6.1, 11.95], [-5.3, 12.15], [-4.5, 12.35], [-3.7, 12.5], [-2.9, 12.6], [-2.1, 12.7], [-1.3, 12.75], [-0.6, 12.7]]) { dDisc(x, z, 0.24, '#FFFFFF', 0.03, 14); dDisc(x, z, 0.2, '#B9B6D2', 0.034, 14); dDisc(x, z, 0.12, '#C9C6E0', 0.037, 12); }
  // dark patch of trodden snow in the bakery doorway and curbs are real geometry (below)
}
function buildStreetCurbs() {
  let n = 0; for (let x = -16.4; x < 16.4; x += 0.8) { const c = n++ % 2 ? '#FFFFFF' : '#EAF1FB'; const xm = x + 0.4; s.box(c, 0.78, 0.1, 0.14, [xm, 0.05, 20.35]); if (!(xm > 3.3 && xm < 5.1)) s.box(c, 0.78, 0.1, 0.14, [xm, 0.05, 22.45]); }
  for (let x = -16.4; x < 16.4; x += 0.8) { const xm = x + 0.4; if (!(xm > 3.3 && xm < 5.1)) colBox('curbS', [xm, 0.05, 22.45], [0.78, 0.1, 0.14]); }
}

// ---- window display case on a shop front (local frame at (cx,0,23): front wall z=0, outward -z); items drawn by o.items()
function displayCase(x0, x1, y0, y1, o = {}) {
  const d = 0.16, fr = o.frame || '#FFFFFF', h = y1 - y0, w = x1 - x0;
  bxk(s, fr, x0 - 0.07, x1 + 0.07, y0 - 0.07, y0, -d - 0.03, 0.01); bxk(s, fr, x0 - 0.07, x1 + 0.07, y1, y1 + 0.07, -d - 0.03, 0.01); bxk(s, fr, x0 - 0.07, x0, y0, y1, -d - 0.03, 0.01); bxk(s, fr, x1, x1 + 0.07, y0, y1, -d - 0.03, 0.01);
  bxk(ik, o.back || '#FFF2DA', x0, x1, y0, y1, -0.012, 0.0); bxk(ik, o.shelf || '#D9A066', x0, x1, y0, y0 + 0.03, -d, -0.012); bxk(ik, '#FFF2DA', x0, x1, y1 - 0.02, y1, -d, -0.012); bxk(ik, '#F7E3C0', x0, x0 + 0.01, y0, y1, -d, -0.012); bxk(ik, '#F7E3C0', x1 - 0.01, x1, y0, y1, -d, -0.012);
  lw.box('#FFF3DA', w, h, 0.004, [(x0 + x1) / 2, (y0 + y1) / 2, -0.016]);
  if (o.items) o.items(y0 + 0.03, (x0 + x1) / 2, w, h);
}
function awning(x0, x1, yHi, yLo, depth, cA, cB, sw = 0.2) {
  const n = Math.round((x1 - x0) / sw), w = (x1 - x0) / n, L = hypot(depth, yHi - yLo), th = Math.atan2(yHi - yLo, depth);
  for (let i = 0; i < n; i++) at(x0 + (i + 0.5) * w, (yHi + yLo) / 2, -depth / 2, 0, () => { s.box(i % 2 ? cB : cA, w + 0.002, 0.03, L); }, 1, -th, 0);
  for (let i = 0; i < n; i++) s.sph(i % 2 ? cB : cA, w / 2, [x0 + (i + 0.5) * w, yLo - 0.035, -depth + 0.01], [1, 0.9, 0.18], { w: 8, h: 5 });
  for (const x of [x0 + 0.04, x1 - 0.04]) s.rod('#F3E9D8', [x, yHi - 0.3, 0.0], [x, yLo - 0.02, -depth + 0.02], 0.014, 0.014, 4);
}
/** generic shop shell in the local frame at (cx, 0, 23): solid body with a doorway into a lit vestibule */
function shopShell(c) {
  const w = c.x1 - c.x0, cx = (c.x0 + c.x1) / 2, D = 2.2, H = 2.4; const d0 = c.door - 0.4 - cx, d1 = c.door + 0.4 - cx, V = 0.9;
  s.box(c.base, w + 0.1, 0.22, D + 0.1, [0, 0.11, D / 2 - 0.02]);
  bxk(s, c.wall, -w / 2, d0, 0, H, 0, D, { v: 0.03 }); bxk(s, c.wall, d1, w / 2, 0, H, 0, D, { v: 0.03 }); bxk(s, c.wall, d0, d1, 0, H, V, D, { v: 0.03 }); bxk(s, c.wall, d0, d1, 1.9, H, 0, V, { v: 0.03 });
  for (const sx of [-1, 1]) s.box(c.trim, 0.12, H, 0.12, [sx * w / 2, H / 2, -0.01]);
  s.box(c.trim, w + 0.12, 0.13, 0.14, [0, H - 0.04, -0.02]); s.box(c.trim, w + 0.12, 0.08, 0.1, [0, 0.24, -0.02]);
  for (const x of [d0 - 0.06, d1 + 0.06]) s.box(c.trim, 0.1, 1.95, 0.1, [x, 0.97, -0.01]); s.box(c.trim, d1 - d0 + 0.3, 0.1, 0.1, [(d0 + d1) / 2, 1.95, -0.01]);
  // vestibule (emissive-lit) with a door leaf standing open against the side wall
  bxk(ik, '#C98E52', d0, d1, 0, 0.05, 0, V); bxk(ik, '#FFF3DC', d0, d1, 0.05, 1.9, V - 0.03, V); bxk(ik, '#FFF3DC', d0, d0 + 0.02, 0.05, 1.9, 0, V); bxk(ik, '#FFF3DC', d1 - 0.02, d1, 0.05, 1.9, 0, V); bxk(ik, '#FFF8EC', d0, d1, 1.86, 1.9, 0, V);
  bxk(ik, c.door2 || '#E0353A', d0 + 0.02, d0 + 0.07, 0.06, 1.8, 0.05, 0.62); bxk(ik, '#E0353A', d0 + 0.2, d1 - 0.2, 0.052, 0.056, 0.05, V - 0.05); ik.sph('#FFF3DC', 0.1, [(d0 + d1) / 2, 1.78, V * 0.5], [1, 0.4, 1], { w: 6, h: 4 });
  bxk(s, '#8A5A32', d0 - 0.14, d1 + 0.14, 0, 0.1, -0.35, 0.02); // the step
  for (const sx of [-1, 1]) { lanternHousing([sx < 0 ? d0 - 0.2 : d1 + 0.2, 1.45, -0.12], '#E0353A', 0.05); bulb('#FFF1CF', 0.05, [sx < 0 ? d0 - 0.2 : d1 + 0.2, 1.45, -0.12], 0.3, 'porch'); }
  colLocal('shop:' + c.name, -w / 2, d0, 0, H, 0, D); colLocal('shop:' + c.name + 'R', d1, w / 2, 0, H, 0, D); colLocal('shop:' + c.name + 'B', d0, d1, 0, H, V, D);
}
function roofGableX(w, over, rise, colA, colB, o = {}) { // ridge along x, local frame (front z=0, depth 2.2)
  const D = o.D || 2.2, H = o.H || 2.4, hs = D / 2 + over, th = atan2(rise, hs), Ls = hypot(hs, rise);
  for (const sz of [-1, 1]) at(0, H + rise / 2 + 0.04, D / 2 + sz * hs / 2, 0, () => {
    s.box(o.base || colA, w + 0.34, 0.1, Ls + 0.05, [0, 0, 0]); const rows = o.rows || 8;
    for (let j = 0; j < rows; j++) { const zz = -Ls / 2 + (j + 0.5) * Ls / rows; const cc = j % 2 ? colB : colA; const nx = Math.ceil((w + 0.3) / 0.3);
      for (let i = 0; i <= nx; i++) { const xx = -(w + 0.3) / 2 + i * (w + 0.3) / nx + (j % 2 ? 0.15 : 0); if (abs(xx) > (w + 0.34) / 2) continue; s.cyl(cc, 0.17, 0.17, 0.035, [xx, 0.06 + j * 0.002, zz], [0, 0, 0], 10, { v: 0.1 }); } }
    s.box(o.edge || '#FFFFFF', w + 0.4, 0.07, 0.07, [0, 0.03, sz * Ls / 2]); // eave board (toward the low edge)
  }, 1, sz * th, 0);
  s.sph(SNOWC, 0.5, [0, H + rise + 0.1, D / 2], [(w + 0.3) / 2 / 0.5, 0.2, 0.9], { w: 10, h: 5 }); s.rod('#FFFFFF', [-w / 2 - 0.15, H + rise + 0.08, D / 2], [w / 2 + 0.15, H + rise + 0.08, D / 2], 0.05, 0.05, 6);
  for (const sx of [-1, 1]) s.shp(o.gable || '#FFFFFF', polyShape([[-D / 2, 0], [D / 2, 0], [0, rise]]), 0.1, [sx * (w / 2 - 0.02), H, D / 2], [0, PI / 2, 0]);
}
function shopSign(x, y, icon, col) { // a little painted board with a 3D icon; local frame
  s.shp('#FFFFFF', rrect(1.2, 0.46, 0.1), 0.06, [x, y, -0.07]); s.shp(col, rrect(1.1, 0.36, 0.08), 0.07, [x, y, -0.075]);
  at(x, y, -0.12, PI, () => { switch (icon) {
    case 'bun': s.sph('#E8B050', 0.12, [-0.3, 0, 0], [1.2, 0.8, 0.8], { w: 10, h: 7 }); s.sph('#FFFFFF', 0.03, [-0.3, 0.06, 0.08], [1, 1, 0.6], { w: 4, h: 4 }); s.sph('#7BD16A', 0.1, [0.15, 0, 0], [0.9, 1.25, 0.6], { w: 8, h: 6 }); s.sph('#7BD16A', 0.07, [0.15, 0.12, 0], [1, 1, 0.6], { w: 8, h: 6 }); s.sph('#E0353A', 0.03, [0.15, 0.2, 0.0], [1, 1, 0.6], { w: 4, h: 4 }); break;
    case 'bear': s.sph('#B87A44', 0.13, [0.0, 0, 0], [1, 1, 0.7], { w: 10, h: 8 }); for (const sx of [-1, 1]) s.sph('#B87A44', 0.055, [sx * 0.1, 0.11, 0], [1, 1, 0.7], { w: 6, h: 5 }); s.sph('#F1D3A5', 0.06, [0, -0.04, 0.07], [1.2, 0.9, 0.5], { w: 6, h: 5 }); s.sph('#2B2A3A', 0.016, [0, -0.025, 0.1], [1, 1, 1], { w: 4, h: 4 }); break;
    case 'fife': s.rod('#F2D27A', [-0.35, -0.12, 0.0], [0.1, 0.12, 0.0], 0.025, 0.025, 6); s.rod('#E8B923', [-0.2, 0.12, 0.0], [0.3, -0.12, 0.0], 0.02, 0.02, 6); s.cyl('#E0353A', 0.1, 0.1, 0.1, [0.25, 0.0, 0.0], [PI / 2, 0, 0], 12); break;
    case 'pear': s.sph('#F3C233', 0.13, [0, -0.05, 0], [1, 1.05, 0.6], { w: 10, h: 8 }); s.sph('#F3C233', 0.085, [0, 0.1, 0], [1, 1, 0.6], { w: 8, h: 6 }); s.cyl('#6B4A2A', 0.012, 0.012, 0.07, [0, 0.2, 0]); s.sph('#58BB62', 0.05, [0.07, 0.19, 0], [1.6, 0.5, 0.6], { w: 6, h: 4 }); break;
    case 'post': s.box('#FFFFFF', 0.3, 0.2, 0.03, [-0.2, 0, 0]); s.tri('#E0353A', [-0.35, 0.1, 0.02], [-0.05, 0.1, 0.02], [-0.2, -0.02, 0.02]); s.cyl('#E8B923', 0.06, 0.1, 0.18, [0.22, 0, 0], [0, 0, PI / 2], 10); break;
  } });
}
function buildShops() {
  const SHOPV = [
    { name: 'S1 bakery', x0: -3.4, x1: -0.6, door: -1.25, wall: '#F7B6C9', trim: '#FFFFFF', base: '#E88FAE', door2: '#8A5A32' },
    { name: 'S2 toys', x0: -0.2, x1: 2.8, door: 1.1, wall: '#7EC8F2', trim: '#FFFFFF', base: '#4B9FD6', door2: '#E0353A' },
    { name: 'S3 music', x0: 5.6, x1: 8.2, door: 6.9, wall: '#2FB5A6', trim: '#FFF3C4', base: '#1B8A7E', door2: '#E8B923' },
    { name: 'S4 grocer', x0: 8.8, x1: 11.6, door: 9.6, wall: '#F6D44C', trim: '#2FA05A', base: '#D9A52B', door2: '#2FA05A' },
    { name: 'S5 post', x0: 12.2, x1: 15.0, door: 13.6, wall: '#E0353A', trim: '#FFFFFF', base: '#A82228', door2: '#2447B8' },
  ];
  for (const c of SHOPV) { SHOP_LIST.push(c); const cx = (c.x0 + c.x1) / 2, w = c.x1 - c.x0; at(cx, 0, 23.0, 0, () => {
    shopShell(c); const lx = (x) => x - cx; const H = 2.4;
    if (c.name.startsWith('S1')) { // PEAR DROP BAKERY: scalloped brown roof with white icing, red/white awning, gingerbread window
      roofGableX(w, 0.22, 0.95, '#8A5A32', '#A9703F', { edge: '#FFFFFF' });
      for (let i = 0; i < 12; i++) { const x = -w / 2 - 0.1 + (i + 0.5) * (w + 0.2) / 12; { const l = 0.09 + 0.07 * hash(i, 41); s.cap('#FFFFFF', 0.04, l, [x, H + 0.02 - l / 2 - 0.04, -0.21], [0, 0, 0]); } } // icing drips on the front eave
      displayCase(lx(-3.1), lx(-2.0), 0.5, 1.5, { frame: '#FFFFFF', items: (y, x) => { // gingerbread house, cake tiers, buns, a pear tart
        s.box('#B87A44', 0.3, 0.2, 0.2, [x - 0.28, y + 0.1, -0.08]); s.cone('#8A5A32', 0.25, 0.14, [x - 0.28, y + 0.27, -0.08], [0, PI / 4, 0], 4); s.sph('#FFFFFF', 0.03, [x - 0.28, y + 0.13, -0.19], [1, 1, 0.5], { w: 4, h: 4 }); for (let i = 0; i < 4; i++) s.sph(['#E0353A', '#2F9A52'][i % 2], 0.022, [x - 0.4 + i * 0.08, y + 0.2, -0.19], [1, 1, 1], { w: 4, h: 4 });
        s.cyl('#FFF0D2', 0.15, 0.15, 0.1, [x + 0.12, y + 0.05, -0.09], [0, 0, 0], 12); s.cyl('#FF8FB1', 0.1, 0.1, 0.1, [x + 0.12, y + 0.15, -0.09], [0, 0, 0], 12); s.sph('#E0353A', 0.03, [x + 0.12, y + 0.23, -0.09], [1, 1, 1], { w: 5, h: 4 });
        for (let i = 0; i < 4; i++) s.sph('#E8B050', 0.05, [x - 0.36 + i * 0.13, y + 0.045, -0.13], [1.2, 0.8, 1], { w: 7, h: 5 });
        s.cyl('#E8B050', 0.12, 0.13, 0.04, [x + 0.37, y + 0.02, -0.1], [0, 0, 0], 12); s.sph('#9BD13C', 0.045, [x + 0.37, y + 0.06, -0.1], [1, 1.2, 1], { w: 6, h: 5 }); } });
      awning(lx(-3.4), lx(-0.6), 1.75, 1.45, 0.7, '#E0353A', '#FFFFFF'); shopSign(lx(-2.0), 2.18, 'pear', '#E88FAE');
      // colly-bird rail: two arms from the wall over the awning, a rail at y 1.80 on z 22.15 (x -3.0..-0.95)
      for (const x of [-2.95, -1.0]) { s.rod('#8A5A32', [lx(x), 1.82, -0.02], [lx(x), 1.80, -0.85], 0.016, 0.016, 5); s.sph('#E8B923', 0.03, [lx(x), 1.80, -0.85], [1, 1, 1], { w: 5, h: 4 }); }
      s.rod('#8A5A32', [lx(-3.0), 1.78, -0.85], [lx(-0.95), 1.78, -0.85], 0.022, 0.022, 6);
      chimney(lx(-3.0), H + 0.3, 1.75, 1.45, '#C65A48', 0.46);
      colLocal('bakeryRail', lx(-3.0), lx(-0.95), 1.74, 1.82, -0.89, -0.81, 'rail'); V2.coll = { rail: [-3.0, 1.80, 22.15, -0.95] };
    } else if (c.name.startsWith('S2')) { // TICK-TOCK TOYS: sky blue, barrel roof, arched window, big clock
      const R = 1.3; for (let i = 0; i < 9; i++) s.cyl(i % 2 ? '#4B6FD0' : '#6C8BEA', R, R, w / 9 + 0.35 / 9 * 0 + 0.002, [-w / 2 - 0.15 + (i + 0.5) * (w + 0.3) / 9, H, 1.1], [0, 0, PI / 2], 14);
      s.sph(SNOWC, 0.5, [0, H + R - 0.05, 1.1], [(w + 0.3) / 2 / 0.5, 0.18, 1.0], { w: 10, h: 5 }); for (const sx of [-1, 1]) s.cyl('#FFD34D', 0.1, 0.1, 0.06, [sx * (w / 2 + 0.17), H + 0.0, 1.1], [0, 0, PI / 2], 10);
      // arched display window x 1.2..2.55
      { const x0 = lx(1.7), x1 = lx(2.7), y0 = 0.5, y1 = 1.55, mx = (x0 + x1) / 2, rr = (x1 - x0) / 2;
        const arch = new THREE.Shape(); arch.moveTo(x0, y0); arch.lineTo(x1, y0); arch.lineTo(x1, y1); arch.absarc(mx, y1, rr, 0, PI, false); arch.lineTo(x0, y0);
        for (const sx of [x0, x1]) s.box('#FFFFFF', 0.07, y1 - y0, 0.07, [sx, (y0 + y1) / 2, -0.17]); s.box('#FFFFFF', x1 - x0 + 0.07, 0.07, 0.07, [mx, y0, -0.17]); s.tor('#FFFFFF', rr, 0.035, [mx, y1, -0.17], [0, 0, 0], PI, [5, 18]); s.geo('#FFF2DA', new THREE.ExtrudeGeometry(arch, { depth: 0.005, bevelEnabled: false }), [0, 0, -0.012]); // frame ring and back
        lw.geo('#FFF3DA', new THREE.ExtrudeGeometry(arch, { depth: 0.004, bevelEnabled: false }), [0, 0, -0.02]);
        bxk(ik, '#D9A066', x0, x1, y0, y0 + 0.03, -0.16, -0.012);
        const y = y0 + 0.03; // window train on an oval track round a little tree, and a rocking horse
        s.cyl('#E8C88A', 0.34, 0.34, 0.012, [mx - 0.12, y + 0.006, -0.1], [0, 0, 0], 20); s.cyl('#FFF2DA', 0.28, 0.28, 0.014, [mx - 0.12, y + 0.007, -0.1], [0, 0, 0], 20); s.cone('#2F9A52', 0.1, 0.3, [mx - 0.12, y + 0.17, -0.1], [0, 0, 0], 8); s.cone('#FFFFFF', 0.06, 0.08, [mx - 0.12, y + 0.24, -0.1], [0, 0, 0], 8); s.sph('#FFC933', 0.025, [mx - 0.12, y + 0.34, -0.1], [1, 1, 1], { w: 5, h: 4 });
        for (let i = 0; i < 3; i++) { const a = 0.9 + i * 0.5; const px = mx - 0.12 + cos(a) * 0.31, pz = -0.1 + sin(a) * 0.31; s.box(['#E0353A', '#2447B8', '#E8B923'][i], 0.1, 0.07, 0.07, [px, y + 0.06, pz], [0, -a + PI / 2, 0]); s.cyl('#2B2A3A', 0.02, 0.02, 0.09, [px, y + 0.02, pz], [0, -a, PI / 2], 6); }
        const hx = mx + 0.42; s.sph('#B87A44', 0.09, [hx, y + 0.17, -0.1], [1.3, 0.8, 0.7], { w: 8, h: 6 }); s.sph('#B87A44', 0.055, [hx + 0.1, y + 0.27, -0.1], [1, 1.1, 0.7], { w: 7, h: 5 }); s.tor('#E8C88A', 0.17, 0.012, [hx, y + 0.03, -0.1], [0, 0, PI], PI, [4, 14]); s.rod('#B87A44', [hx - 0.05, y + 0.1, -0.1], [hx - 0.06, y + 0.07, -0.1], 0.015, 0.012, 4); s.sph('#FFFFFF', 0.03, [hx - 0.14, y + 0.2, -0.1], [1, 1, 1], { w: 5, h: 4 });
        for (let i = 0; i < 3; i++) s.sph(['#FFD34D', '#FF8FB1', '#7BE26B'][i], 0.05, [x0 + 0.14 + i * 0.12, y + 0.05, -0.05], [1, 1, 1], { w: 6, h: 5 }); }
      // big clock above the door; small awning over the door
      const dx = lx(1.1); s.cyl('#FFFFFF', 0.3, 0.3, 0.07, [dx, 2.12, -0.06], [PI / 2, 0, 0], 22); s.cyl('#FFF8E8', 0.26, 0.26, 0.08, [dx, 2.12, -0.065], [PI / 2, 0, 0], 22); for (let i = 0; i < 12; i++) { const a = i * PI / 6; s.sph('#2447B8', 0.014, [dx + sin(a) * 0.22, 2.12 + cos(a) * 0.22, -0.108], [1, 1, 0.5], { w: 4, h: 4 }); }
      s.box('#2447B8', 0.02, 0.19, 0.012, [dx, 2.17, -0.112]); s.box('#2447B8', 0.15, 0.02, 0.012, [dx + 0.07, 2.12, -0.112]); s.sph('#E0353A', 0.025, [dx, 2.12, -0.118], [1, 1, 0.5], { w: 5, h: 4 });
      awning(lx(0.6), lx(1.6), 1.78, 1.5, 0.6, '#2447B8', '#FFFFFF');
      chimney(lx(2.2), H + 0.65, 1.6, 1.0, '#C65A48', 0.4);
    } else if (c.name.startsWith('S3')) { // PIPER'S CORNER: teal, hip roof, gold fife-and-drum sign, drum window, fife rack
      const rise = 1.0; s.geo('#1B7F76', new THREE.ConeGeometry(1, 1, 4, 1, false, PI / 4), [0, H + rise / 2 + 0.04, 1.1], [0, 0, 0], [(w / 2 + 0.28) / 0.7071, rise, (1.1 + 0.28) / 0.7071]);
      s.geo('#FAFBFE', new THREE.ConeGeometry(1, 1, 4, 1, false, PI / 4), [0, H + rise * 0.78, 1.1], [0, 0, 0], [(w / 2 + 0.28) / 0.7071 * 0.55, rise * 0.45, (1.1 + 0.28) / 0.7071 * 0.55]);
      for (let i = 0; i < 4; i++) s.cyl(i % 2 ? '#FFFFFF' : '#E8B923', 0.03, 0.03, 0.4, [0, H + rise * 0.55 + 0.01, 1.1], [0, 0, 0], 4); s.sph('#E8B923', 0.07, [0, H + rise + 0.1, 1.1], [1, 1, 1], { w: 6, h: 5 }); s.box('#FFFFFF', w + 0.68, 0.06, 0.06, [0, H + 0.03, -0.3]);
      displayCase(lx(5.75), lx(6.3), 0.55, 1.5, { frame: '#E8B923', items: (y, x) => { s.cyl('#E0353A', 0.15, 0.15, 0.2, [x, y + 0.12, -0.08], [PI / 2 * 0 + PI / 2, 0, 0], 14); s.cyl('#FFFFFF', 0.153, 0.153, 0.03, [x, y + 0.12, -0.18], [PI / 2, 0, 0], 14); s.rod('#E8C88A', [x - 0.15, y + 0.42, -0.1], [x + 0.0, y + 0.22, -0.1], 0.012, 0.012, 4); s.rod('#E8C88A', [x + 0.15, y + 0.42, -0.1], [x + 0.0, y + 0.22, -0.1], 0.012, 0.012, 4); s.box('#2447B8', 0.22, 0.12, 0.16, [x, y + 0.5, -0.1]); for (let i = 0; i < 4; i++) s.box('#FFFFFF', 0.03, 0.12, 0.03, [x - 0.07 + i * 0.047, y + 0.5, -0.19]); } });
      // fife rack: window x 7.45..8.05; 11 fifes (gone from 168 s: a separate mesh that is hidden)
      displayCase(lx(7.45), lx(8.05), 0.55, 1.55, { frame: '#E8B923', items: (y, x) => { s.box('#8A5A32', 0.5, 0.03, 0.06, [x, y + 0.2, -0.1]); s.box('#8A5A32', 0.5, 0.03, 0.06, [x, y + 0.74, -0.1]); } });
      { const a = toWorld([lx(7.5), 0, -0.1]); const yb = 0.55 + 0.03 + 0.08; for (let i = 0; i < 11; i++) { const x = lx(7.49) + i * 0.054; fk.cyl(i % 2 ? '#F2D27A' : '#E8B923', 0.014, 0.014, 0.6, [x, yb + 0.3, -0.1], [0, 0, 0], 6); fk.sph('#FFFFFF', 0.011, [x, yb + 0.36, -0.113], [1, 1, 1], { w: 4, h: 4 }); fk.sph('#2B2A3A', 0.007, [x, yb + 0.5, -0.113], [1, 1, 0.6], { w: 4, h: 4 }); } }
      awning(lx(5.6), lx(8.2), 1.75, 1.45, 0.7, '#2FB5A6', '#E8B923'); shopSign(lx(6.9), 2.15, 'fife', '#E8B923');
      chimney(lx(7.6), H + 0.1, 1.6, 1.4, '#C65A48', 0.42);
    } else if (c.name.startsWith('S4')) { // GOLDEN PEARS: yellow, green stripes, mono-pitch roof with a parapet sign and a gold pear
      const rise = 0.5, L = hypot(2.4, rise), th = atan2(rise, 2.4); at(0, H + rise / 2 + 0.06, 1.1, 0, () => { s.box('#2FA05A', w + 0.4, 0.1, L, [0, 0, 0]); for (let i = 0; i < 9; i++) s.box(i % 2 ? '#F6D44C' : '#2FA05A', (w + 0.4) / 9 + 0.003, 0.012, L, [-(w + 0.4) / 2 + (i + 0.5) * (w + 0.4) / 9, 0.056, 0]); s.sph(SNOWC, 0.4, [0, 0.14, 0.2], [(w + 0.3) / 2 / 0.4, 0.15, 2.2], { w: 8, h: 5 }); }, 1, -th, 0);
      s.shp('#FFFFFF', rrect(w + 0.2, 0.56, 0.08), 0.1, [0, H + 0.34, -0.05]); s.shp('#2FA05A', rrect(w, 0.44, 0.06), 0.11, [0, H + 0.34, -0.052]); s.shp('#F6D44C', rrect(w - 0.12, 0.32, 0.05), 0.12, [0, H + 0.34, -0.055]);
      for (let i = 0; i < 5; i++) { const x = -0.7 + i * 0.35; s.sph(i % 2 ? '#9BD13C' : '#F3C233', 0.07, [x, H + 0.3, -0.12], [0.9, 1.1, 0.5], { w: 8, h: 6 }); s.sph(i % 2 ? '#9BD13C' : '#F3C233', 0.045, [x, H + 0.4, -0.12], [1, 1, 0.5], { w: 6, h: 5 }); }
      s.sph('#F3C233', 0.2, [0, H + 0.82, 0.0], [1, 1.1, 1], { w: 12, h: 9 }); s.sph('#F3C233', 0.13, [0, H + 1.08, 0.0], [1, 1, 1], { w: 10, h: 8 }); s.cyl('#6B4A2A', 0.02, 0.02, 0.1, [0, H + 1.22, 0]); s.sph('#58BB62', 0.08, [0.09, H + 1.22, 0], [1.7, 0.4, 0.8], { w: 6, h: 4 }); s.sph('#FFFFFF', 0.04, [-0.07, H + 0.9, -0.15], [1, 1, 0.6], { w: 5, h: 4 });
      displayCase(lx(10.25), lx(11.4), 0.5, 1.5, { frame: '#2FA05A', items: (y, x) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) s.sph(j % 2 ? '#F3C233' : '#9BD13C', 0.06, [x - 0.3 + j * 0.15 + i * 0.15, y + 0.06 + j * 0.1, -0.08], [1, 1.1, 1], { w: 7, h: 6 }); s.box('#B87A44', 0.9, 0.2, 0.2, [x, y + 0.1 - 0.05, -0.08]); for (let i = 0; i < 4; i++) s.sph(['#E0353A', '#F3C233', '#9BD13C', '#E8883A'][i], 0.07, [x - 0.3 + i * 0.2, y + 0.4, -0.08], [1, 1, 1], { w: 7, h: 6 }); } });
      awning(lx(8.8), lx(11.6), 1.75, 1.45, 0.7, '#2FA05A', '#F6F0D0');
      // trestle stall in front: crates of pears (z 22.15..22.55, 0.7 high), a pear pyramid
      for (const x of [9.4, 10.8]) { s.rod('#8A5A32', [lx(x), 0, -0.3], [lx(x) + 0.0, 0.62, -0.2], 0.03, 0.03, 5); s.rod('#8A5A32', [lx(x), 0, -0.3], [lx(x), 0.62, -0.36], 0.03, 0.03, 5); s.rod('#8A5A32', [lx(x), 0, -0.04], [lx(x), 0.62, -0.2], 0.03, 0.03, 5); s.rod('#8A5A32', [lx(x), 0, -0.3], [lx(x), 0.62, -0.2], 0.03, 0.03, 5); }
      s.box('#B98B58', 1.55, 0.05, 0.4, [lx(10.1), 0.68, -0.2]); for (let i = 0; i < 3; i++) { s.box(['#D9A066', '#C98E52', '#D9A066'][i], 0.44, 0.2, 0.34, [lx(9.65 + i * 0.5), 0.8, -0.2]); for (let k = 0; k < 4; k++) s.sph(['#9BD13C', '#F3C233', '#E8883A'][(i + k) % 3], 0.06, [lx(9.4 + i * 0.5 + k * 0.1), 0.92, -0.2 + (k % 2) * 0.05], [1, 1.1, 1], { w: 6, h: 5 }); }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) s.sph(j % 2 ? '#F3C233' : '#9BD13C', 0.065, [lx(9.8 + 0.07 * j + i * 0.13), 1.0 + j * 0.1 + 0.0, -0.2], [1, 1.1, 1], { w: 6, h: 5 });
      colLocal('stall', lx(9.3), lx(10.9), 0, 1.0, -0.4, -0.0);
    } else { // POST OFFICE: red, front gable with a clock, slate roof, pillar box outside
      const rise = 1.0, span = w / 2 + 0.28, th = atan2(rise, span), Ls = hypot(span, rise); for (const sx of [-1, 1]) at(sx * span / 2, H + rise / 2 + 0.04, 1.1, 0, () => { s.box('#4F5B7A', Ls + 0.05, 0.1, 2.2 + 0.5); for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) s.box((i + j) % 2 ? '#5C6A8C' : '#47526E', Ls / 7 - 0.01, 0.022, 0.26, [sx * (-Ls / 2 + (j + 0.5) * Ls / 7), 0.06, -1.15 + i * 0.3]); s.box(SNOWC, 0.55, 0.07, 2.7, [sx * 0.8 * 0 + sx * -0.1, 0.1, 0]); }, 1, 0, -sx * th);
      s.sph(SNOWC, 0.5, [0, H + rise + 0.1, 1.1], [1, 0.22, 1.5 / 0.5 * 0.9], { w: 8, h: 5 });
      s.shp('#E0353A', polyShape([[-w / 2, 0], [w / 2, 0], [0, rise]]), 0.1, [0, H, 0.02]); s.shp('#FFFFFF', polyShape([[-w / 2 - 0.02, 0], [w / 2 + 0.02, 0], [w / 2 - 0.12, 0.1], [-w / 2 + 0.12, 0.1]]), 0.12, [0, H - 0.02, 0.0]);
      s.cyl('#FFFFFF', 0.28, 0.28, 0.07, [0, H + 0.5, -0.06], [PI / 2, 0, 0], 22); s.cyl('#FFF8E8', 0.24, 0.24, 0.08, [0, H + 0.5, -0.065], [PI / 2, 0, 0], 22); for (let i = 0; i < 12; i++) { const a = i * PI / 6; s.sph('#162766', 0.013, [sin(a) * 0.2, H + 0.5 + cos(a) * 0.2, -0.108], [1, 1, 0.5], { w: 4, h: 4 }); } s.box('#162766', 0.02, 0.17, 0.012, [0, H + 0.57, -0.112]); s.box('#162766', 0.13, 0.02, 0.012, [0.05, H + 0.5, -0.112]);
      displayCase(lx(12.4), lx(13.0), 0.55, 1.5, { frame: '#FFFFFF', items: (y, x) => { for (const [dx, dy, ww, hh, cc] of [[-0.25, 0, 0.28, 0.2, '#C98E52'], [0.15, 0, 0.3, 0.26, '#D9A066'], [-0.05, 0.2, 0.26, 0.18, '#E8B050']]) { s.box(cc, ww, hh, 0.2, [x + dx, y + dy + hh / 2, -0.09]); s.box('#FFFFFF', ww + 0.005, 0.02, 0.2, [x + dx, y + dy + hh / 2, -0.09]); s.box('#E0353A', 0.02, hh + 0.005, 0.2, [x + dx, y + dy + hh / 2, -0.09]); } for (let i = 0; i < 4; i++) s.box(['#FFFFFF', '#FFD34D', '#FF8FB1', '#9FD8FF'][i], 0.09, 0.06, 0.012, [x - 0.2 + i * 0.12, y + 0.62, -0.1], [0, 0, 0.2 - i * 0.1]); } });
      awning(lx(12.2), lx(15.0), 1.75, 1.45, 0.7, '#FFFFFF', '#E0353A'); s.shp('#FFFFFF', rrect(0.9, 0.3, 0.06), 0.06, [lx(13.6), 2.0, -0.07]); s.shp('#2447B8', rrect(0.8, 0.22, 0.05), 0.07, [lx(13.6), 2.0, -0.075]); shopSign(lx(13.6) - 0.0, 2.0 + 0.0, 'post', '#2447B8');
      chimney(lx(14.6), H + 0.3, 1.9, 1.3, '#6B6F8C', 0.4);
    }
    // lit windows with interior silhouettes on the first-floor side windows are on the back (south) wall: small round windows facing the river
    windowAt(-w / 4, 1.5, 2.2, 0.5, 0.5, { sil: c.name.startsWith('S1') ? 'family' : 'cat', frame: c.trim });
  }); }
}

// ================================================================ v2 houses H1 and H2 (north side of Holly Lane; fronts face south onto the road, back yards face the hill cameras)
function houseDoor(x, col, front) { // a closed painted door with a step, in a frame whose outward direction is +z
  s.shp('#FFFFFF', rrect(0.84, 1.8, 0.12), 0.06, [x, 0.9, 0.0]); s.shp(col, rrect(0.7, 1.7, 0.1), 0.07, [x, 0.86, 0.002]); s.box('#FFFFFF', 0.5, 0.6, 0.02, [x, 1.15, 0.04]); s.box('#FFFFFF', 0.5, 0.5, 0.02, [x, 0.5, 0.04]);
  s.sph('#E8B91A', 0.03, [x + 0.25, 0.9, 0.05], [1, 1, 1], { w: 5, h: 4 }); s.box('#8A5A32', 0.95, 0.1, 0.45, [x, 0.05, 0.2]);
  if (front) { wreath([x, 1.45, 0.06], 0, 0.17, 6, true); lanternHousing([x - 0.55, 1.5, 0.12], '#E0353A', 0.045); bulb('#FFF1CF', 0.045, [x - 0.55, 1.5, 0.12], 0.28, 'porch'); }
}
function buildHouses() {
  const w = 3.0, D = 2.0, H = 2.2;
  const HS = [
    { name: 'H1', cx: -13.0, wall: '#7BA7E8', trim: '#FFFFFF', door: '#E0353A', roof: 'slate', fx: 0.55 },
    { name: 'H2', cx: -7.2, wall: '#FFE066', trim: '#FFFFFF', door: '#2447B8', roof: 'tile', fx: -0.55 },
  ];
  for (const c of HS) { HOUSE_LIST.push(c); at(c.cx, 0, 18.0, 0, () => {
    bxk(s, c.wall, -w / 2, w / 2, 0, H, 0, D, { v: 0.03 }); s.box(c.trim === '#FFFFFF' ? '#E8EEF8' : c.trim, w + 0.1, 0.2, D + 0.1, [0, 0.1, D / 2]); for (const sx of [-1, 1]) for (const sz of [0, D]) s.box(c.trim, 0.12, H, 0.12, [sx * w / 2, H / 2, sz]); s.box(c.trim, w + 0.14, 0.12, D + 0.14, [0, H - 0.02, D / 2]);
    colLocal('house' + c.name, -w / 2, w / 2, 0, H, 0, D);
    at(0, 0, D, 0, () => { houseDoor(c.fx, c.door, true); windowAt(-c.fx * 1.0 + (c.fx > 0 ? -0.1 : 0.1), 1.3, 0, 0.55, 0.6, { sil: 'family', frame: c.trim }); windowAt(c.fx * -2.3 > 0 ? 1.1 : -1.1, 1.3, 0, 0.5, 0.6, { frame: c.trim }); });
    at(0, 0, 0, PI, () => { houseDoor(-c.fx * 0.8, c.door, false); windowAt(c.fx * 1.2, 1.3, 0, 0.55, 0.6, { sil: c.name === 'H1' ? 'cat' : 'family', frame: c.trim }); windowAt(-c.fx * 1.7 + (c.fx > 0 ? 0.2 : -0.2) * 0, 1.3, 0, 0.5, 0.6, { frame: c.trim }); });
    if (c.roof === 'slate') { // H1: ridge along z (gable to the street), slate shingles in two blues, round attic window, chimney
      const rise = 1.15, span = w / 2 + 0.25, th = atan2(rise, span), Ls = hypot(span, rise);
      for (const sx of [-1, 1]) at(sx * span / 2, H + rise / 2 + 0.04, D / 2, 0, () => { s.box('#5A6685', Ls + 0.05, 0.1, D + 0.6); for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) s.box((i + j) % 2 ? '#6C7AA0' : '#505C7C', Ls / 7 - 0.01, 0.022, 0.25, [sx * (-Ls / 2 + (j + 0.5) * Ls / 7), 0.06, -0.95 + i * 0.27]); s.box(SNOWC, 0.55, 0.07, D + 0.5, [sx * -0.15, 0.1, 0]); }, 1, 0, -sx * th);
      s.sph(SNOWC, 0.5, [0, H + rise + 0.1, D / 2], [1, 0.22, (D + 0.4) / 2 / 0.5], { w: 8, h: 5 });
      for (const sz of [0, D]) s.shp(c.wall, polyShape([[-w / 2, 0], [w / 2, 0], [0, rise]]), 0.1, [0, H, sz]);
      s.cyl('#FFFFFF', 0.28, 0.28, 0.08, [0, H + 0.55, D + 0.04], [PI / 2, 0, 0], 20); s.cyl('#E6F2FF', 0.22, 0.22, 0.09, [0, H + 0.55, D + 0.045], [PI / 2, 0, 0], 20); lw.cyl('#FFF3DA', 0.21, 0.21, 0.004, [0, H + 0.55, D + 0.095], [PI / 2, 0, 0], 20);
      chimney(0.95, H + 0.4, 0.45, 1.3, '#C65A48', 0.42);
    } else { // H2: ridge along x, red tiles (rows of rounded tiles), front dormer, chimney
      roofGableX(w, 0.25, 1.0, '#D63A3A', '#EA5656', { D, H, edge: '#FFFFFF', rows: 7, gable: c.wall });
      // dormer on the front (south) slope
      at(c.fx * -1.0, H + 0.4, D - 0.1, 0, () => { s.box(c.wall, 0.7, 0.55, 0.5, [0, 0.0, 0]); s.box('#D63A3A', 0.86, 0.06, 0.62, [0, 0.4, -0.05], [-0.35, 0, 0]); s.box('#D63A3A', 0.86, 0.06, 0.62, [0, 0.4, 0.2], [0.35, 0, 0]); windowAt(0, 0.0, 0.25, 0.34, 0.34, { sil: 'cat', frame: '#FFFFFF' }); });
      chimney(0.7, H + 0.4, 0.4, 1.4, '#B35A48', 0.4);
    }
  }); }
  // ---- back yards (z < 18)
  { // H1: stump with the chopped logs, log basket and a small woodpile
    const x = -12.0, z = 16.95, y = groundY(x, z);
    s.cyl('#B98B58', 0.22, 0.24, 0.38, [x, y + 0.19, z], [0, 0, 0], 12); s.cyl('#E8C690', 0.215, 0.215, 0.01, [x, y + 0.385, z], [0, 0, 0], 12); s.tor('#B98B58', 0.12, 0.008, [x, y + 0.392, z], [PI / 2, 0, 0], TAU, [3, 12]); s.tor('#B98B58', 0.17, 0.008, [x, y + 0.392, z], [PI / 2, 0, 0], TAU, [3, 12]); s.sph(SNOWC, 0.2, [x + 0.05, y + 0.02, z - 0.1], [1, 0.3, 1], { w: 6, h: 4 });
    colCyl('stump', x, y, z, 0.24, 0.4);
    for (const [lx, lz, ry] of [[x - 0.55, z + 0.1, 0.4], [x - 0.7, z - 0.18, 1.2], [x + 0.55, z - 0.3, 2.2], [x - 0.35, z - 0.45, 0.2]]) s.cyl('#C98E52', 0.06, 0.06, 0.32, [lx, y + 0.06, lz], [0, ry, PI / 2], 8);
    for (const [lx, lz] of [[x - 0.55, z + 0.1], [x + 0.55, z - 0.3]]) s.sph(SNOWC, 0.12, [lx, y + 0.1, lz], [1, 0.25, 1], { w: 5, h: 4 });
    const bx = -10.9, bz = 17.2; s.cyl('#B98B58', 0.2, 0.17, 0.28, [bx, y + 0.14, bz], [0, 0, 0], 12); s.tor('#8A5A32', 0.2, 0.012, [bx, y + 0.27, bz], [PI / 2, 0, 0], TAU, [4, 12]); for (let i = 0; i < 5; i++) s.cyl('#C98E52', 0.05, 0.05, 0.12, [bx - 0.1 + i * 0.05, y + 0.3, bz + (i % 2) * 0.04], [0.2 * (i - 2), 0, 0], 6); colCyl('logBasket', bx, y, bz, 0.22, 0.3);
    for (let i = 0; i < 12; i++) { const a = i * 1.7; s.sph(['#F7F9FD', '#E3EAF8'][i % 2], 0.06, [x + cos(a) * (0.5 + 0.35 * hash(i, 61)), y + 0.015, z + sin(a) * (0.5 + 0.3 * hash(i, 62))], [1.2, 0.2, 1], { w: 4, h: 3 }); s.box('#E8C690', 0.05, 0.02, 0.03, [x + cos(a) * (0.45 + 0.3 * hash(i, 63)), y + 0.02, z + sin(a) * (0.45 + 0.3 * hash(i, 64))], [0, a, 0]); } // chips
  }
  { // H2: washing line, basket, letterbox post
    const y = 0; for (const x of [-8.4, -6.0]) { s.cyl('#8A5A32', 0.035, 0.04, 1.6, [x, 0.8, 17.2], [0, 0, 0], 6); s.box('#8A5A32', 0.5, 0.04, 0.04, [x, 1.55, 17.2]); s.sph(SNOWC, 0.06, [x, 1.61, 17.2], [1, 0.4, 1], { w: 5, h: 4 }); colCyl('washPost', x, 0, 17.2, 0.05, 1.6); }
    const sag = 0.07; let prev = null; for (let i = 0; i <= 12; i++) { const u = i / 12; const p = [lerp(-8.4, -6.0, u), 1.5 - sag * 4 * u * (1 - u), 17.2]; if (prev) s.rod('#F3E9D8', prev, p, 0.007, 0.007, 3); prev = p; }
    const bx = -7.2, bz = 17.6; s.cyl('#C98E52', 0.2, 0.17, 0.26, [bx, 0.13, bz], [0, 0, 0], 12); s.tor('#8A5A32', 0.2, 0.012, [bx, 0.25, bz], [PI / 2, 0, 0], TAU, [4, 12]); s.sph('#FFFFFF', 0.14, [bx, 0.27, bz], [1, 0.45, 1], { w: 7, h: 5 }); s.sph('#FF8FB1', 0.07, [bx + 0.08, 0.3, bz + 0.03], [1, 0.5, 1], { w: 5, h: 4 }); colCyl('laundryBasket', bx, 0, bz, 0.22, 0.3);
    // letterbox post at the road edge
    s.cyl('#8A5A32', 0.04, 0.045, 1.05, [-6.0, 0.52, 20.2], [0, 0, 0], 6); s.box('#E0353A', 0.3, 0.2, 0.2, [-6.0, 1.12, 20.2]); s.cyl('#E0353A', 0.1, 0.1, 0.3, [-6.0, 1.22, 20.2], [0, 0, PI / 2], 10); s.box('#2B2A3A', 0.12, 0.012, 0.02, [-6.0, 1.15, 20.31]); s.box('#FFD34D', 0.012, 0.14, 0.04, [-5.85, 1.2, 20.2]); s.sph(SNOWC, 0.12, [-6.0, 1.34, 20.2], [1.2, 0.3, 0.9], { w: 5, h: 4 }); colCyl('letterbox', -6.0, 0, 20.2, 0.06, 1.3);
  }
}
// ================================================================ bus lay-by shelter, bus-stop sign, street lamps, pillar box
function buildStreetFurniture() {
  { // shelter x 6.7..8.3, z 17.5..18.3: three clear panels, a pitched roof with snow, no bench
    at(7.5, 0, 17.9, 0, () => {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.cyl('#2447B8', 0.04, 0.04, 2.05, [sx * 0.76, 1.02, sz * 0.36], [0, 0, 0], 8);
      bxk(s, '#BFE0F2', -0.76, 0.76, 0.35, 1.8, -0.38, -0.34); bxk(s, '#BFE0F2', -0.78, -0.74, 0.35, 1.8, -0.36, 0.36); bxk(s, '#BFE0F2', 0.74, 0.78, 0.35, 1.8, -0.36, 0.36);
      for (const x of [-0.76, 0, 0.76]) s.box('#2447B8', 0.05, 1.5, 0.05, [x, 1.08, -0.36]); s.box('#2447B8', 1.6, 0.06, 0.05, [0, 0.35, -0.36]); s.box('#2447B8', 1.6, 0.06, 0.05, [0, 1.8, -0.36]);
      at(0, 2.1, 0, 0, () => { s.box('#2447B8', 1.9, 0.07, 1.05, [0, 0, 0]); s.box('#FFFFFF', 1.9, 0.02, 0.2, [0, 0.045, 0.5]); s.sph(SNOWC, 0.5, [0, 0.12, 0], [1.9, 0.22, 1.0], { w: 8, h: 5 }); }, 1, -0.06, 0);
      s.cyl('#FFFFFF', 0.14, 0.14, 0.03, [0, 1.35, -0.31], [PI / 2, 0, 0], 16); s.cyl('#2447B8', 0.1, 0.1, 0.035, [0, 1.35, -0.305], [PI / 2, 0, 0], 16); s.box('#FFFFFF', 0.04, 0.1, 0.02, [0, 1.38, -0.28]); s.box('#FFFFFF', 0.08, 0.02, 0.02, [0.03, 1.35, -0.28]); // timetable clock
      colLocal('shelterBack', -0.8, 0.8, 0, 2.1, -0.4, -0.32); colLocal('shelterL', -0.8, -0.72, 0, 2.1, -0.4, 0.4); colLocal('shelterR', 0.72, 0.8, 0, 2.1, -0.4, 0.4);
    });
    s.cyl('#4F5B7A', 0.03, 0.03, 2.2, [5.75, 1.1, 18.9], [0, 0, 0], 6); s.cyl('#2447B8', 0.22, 0.22, 0.04, [5.75, 2.1, 18.9], [PI / 2, 0, 0], 20); s.cyl('#FFFFFF', 0.18, 0.18, 0.045, [5.75, 2.1, 18.9], [PI / 2, 0, 0], 20); s.box('#2447B8', 0.22, 0.14, 0.02, [5.75, 2.1, 18.93]); for (const sx of [-1, 1]) s.sph('#2B2A3A', 0.03, [5.75 + sx * 0.07, 2.01, 18.935], [1, 1, 0.5], { w: 4, h: 4 }); colCyl('busSign', 5.75, 0, 18.9, 0.05, 2.2);
  }
  // street lamps (near-white, lit from 96 s)
  for (const x of [-15, -10, -2.5, 10.6, 15.5]) {
    s.cyl('#3A4260', 0.07, 0.09, 0.2, [x, 0.1, 20.2], [0, 0, 0], 8); s.cyl('#3A4260', 0.035, 0.05, 2.5, [x, 1.4, 20.2], [0, 0, 0], 8); s.sph('#3A4260', 0.07, [x, 2.66, 20.2], [1, 1, 1], { w: 6, h: 5 });
    s.rod('#3A4260', [x, 2.6, 20.2], [x, 2.62, 20.52], 0.025, 0.025, 5); s.sph(SNOWC, 0.1, [x, 2.76, 20.2], [1, 0.25, 1], { w: 6, h: 4 });
    // hanging lantern under the arm: glass box with a bulb that fades on from 96 s (BULBS 'lamp')
    s.cyl('#3A4260', 0.012, 0.012, 0.12, [x, 2.58, 20.52], [0, 0, 0], 4); s.box('#3A4260', 0.19, 0.03, 0.19, [x, 2.5, 20.52]); s.box('#3A4260', 0.19, 0.03, 0.19, [x, 2.2, 20.52]); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.box('#3A4260', 0.02, 0.3, 0.02, [x + dx * 0.085, 2.35, 20.52 + dz * 0.085]);
    s.cone('#3A4260', 0.14, 0.1, [x, 2.58, 20.52], [0, PI / 4, 0], 4);
    registerBulbRaw([x, 2.35, 20.52], { kind: 'lamp', litT: 96, r: 0.065 });
    colCyl('lamp', x, 0, 20.2, 0.08, 2.7);
  }
  // pillar box outside the post office
  { const x = 14.55, z = 22.7; s.cyl('#E0353A', 0.22, 0.22, 0.82, [x, 0.41, z], [0, 0, 0], 14); s.sph('#E0353A', 0.22, [x, 0.82, z], [1, 0.45, 1], { w: 14, h: 6 }); s.cyl('#2B2A3A', 0.225, 0.225, 0.06, [x, 0.55, z], [0, 0, 0], 14); s.cyl('#3A4260', 0.23, 0.26, 0.06, [x, 0.03, z], [0, 0, 0], 14); s.box('#2B2A3A', 0.2, 0.025, 0.02, [x, 0.7, z - 0.22]); s.sph('#E8B923', 0.04, [x, 0.97, z], [1, 0.8, 1], { w: 6, h: 5 }); s.sph(SNOWC, 0.18, [x, 0.99, z], [1, 0.25, 1], { w: 6, h: 4 }); colCyl('pillarBox', x, 0, z, 0.24, 1.0); }

}
function registerBulbRaw(pos, o) { const wp = toWorld(pos); const idx = BULBS.length; BULBS.push({ p: wp, r: o.r, kind: o.kind, n: 0, litT: o.litT, halo: addHalo(wp, '#FFF6E6', 0.6, o.kind) }); return idx; }

// ================================================================ East Road bridge (timber, 2.4 m) at (12.6,-8.9) over the stream
function buildEastBridge() {
  const x0 = 12.6, zA = -6.8, zB = -11.4, N = 12; const gA = groundY(x0, zA) + 0.07, gB = groundY(x0, zB) + 0.07; const ypl = [];
  for (let i = 0; i <= N; i++) { const u = i / N; const z = lerp(zA, zB, u); const lin = lerp(gA, gB, u) + 0.18 * sin(PI * u); ypl.push([z, max(lin, groundY(x0, z) + 0.07)]); }
  for (let i = 0; i < N; i++) { const [za, ya] = ypl[i], [zb, yb] = ypl[i + 1]; const zm = (za + zb) / 2, ym = (ya + yb) / 2;  const len = hypot(zb - za, yb - ya); const ang = atan2(yb - ya, za - zb); // rise per metre toward -z
    at(x0, ym - 0.05, zm, 0, () => { s.box(i % 2 ? '#C98E52' : '#D9A066', 2.3, 0.1, len + 0.01, [0, 0, 0]); }, 1, ang, 0); }
  for (const sx of [-1, 1]) { // edge beams, posts every 3rd plank, two rails each side
    for (let i = 0; i < N; i++) { const [za, ya] = ypl[i], [zb, yb] = ypl[i + 1]; s.rod('#8A5A32', [x0 + sx * 1.18, ya - 0.14, za], [x0 + sx * 1.18, yb - 0.14, zb], 0.07, 0.07, 6); for (const h of [0.28, 0.55]) s.rod('#E8EEF8', [x0 + sx * 1.18, ya + h, za], [x0 + sx * 1.18, yb + h, zb], 0.025, 0.025, 5); }
    for (let i = 0; i <= N; i += 3) { const [z, y] = ypl[i]; s.box('#8A5A32', 0.1, 0.72, 0.1, [x0 + sx * 1.18, y + 0.26, z]); s.sph(SNOWC, 0.08, [x0 + sx * 1.18, y + 0.65, z], [1, 0.45, 1], { w: 5, h: 4 }); if (i % 6 === 0) s.sph('#E0353A', 0.06, [x0 + sx * 1.18, y + 0.7, z], [1, 0.7, 1], { w: 5, h: 4 }); }
  }
  for (const [z, y] of [ypl[0], ypl[N]]) for (const sx of [-1, 1]) { const gy = groundY(x0, z); s.cyl('#6B4A2A', 0.1, 0.12, y - gy + 0.35, [x0 + sx * 0.9, (y - 0.1 + gy - 0.25) / 2, z + (z === ypl[0][0] ? 0.0 : 0.0)], [0, 0, 0], 8); }
  s.sph(SNOWC, 0.3, [x0 - 0.8, ypl[Math.floor(N / 2)][1] + 0.06, ypl[Math.floor(N / 2)][0] + 0.3], [1, 0.12, 0.7], { w: 5, h: 4 });
  V2.bridge = { centre: [x0, ypl[Math.floor(N / 2)][1], -9.1], z0: zA, z1: zB, width: 2.4, deck: ypl.map(([z, y]) => [x0, y, z]) };
  for (const sx of [-1, 1]) { const mid = ypl[N / 2][1]; COLL.push({ kind: 'rail', name: 'bridgeRail', centre: [x0 + sx * 1.18, mid + 0.3, -8.9], size: [0.08, 0.6, 3.4], yaw: 0 }); }
}
// the barn doors' pocket, the star arch perches, the dove nest ledge and the garden detail are in the next block

// ================================================================ v2 cottage garden G1-G9, pear-tree upgrade, hedge posts, snow poles, dove nest
function buildGarden() {
  const gy = groundY;
  // G1 path lanterns on 0.35 m stakes (the flush stones are decals)
  for (const [x, z] of [[-6.5, 12.55], [-4.9, 12.75], [-3.3, 13.1], [-1.7, 12.35]]) { const y = gy(x, z); s.cyl('#8A5A32', 0.015, 0.02, 0.35, [x, y + 0.175, z], [0, 0, 0], 5); lanternHousing([x, y + 0.43, z], '#2F9A52', 0.05); bulb('#FFF1CF', 0.05, [x, y + 0.43, z], 0.34, 'porch'); s.sph(SNOWC, 0.07, [x, y + 0.01, z], [1, 0.3, 1], { w: 5, h: 4 });  }
  // G2 raised bed (-5.6, 7.6) 1.6 x 0.7 x 0.25: snow-capped red cabbages and curly kale
  { const x = -5.6, z = 7.6, y = gy(x, z); for (const [dz, th] of [[-0.335, 0], [0.335, 0]]) s.box('#B98B58', 1.6, 0.25, 0.05, [x, y + 0.125, z + dz]); for (const dx of [-0.775, 0.775]) s.box('#A9703F', 0.05, 0.25, 0.7, [x + dx, y + 0.125, z]);
    s.box('#5A4636', 1.5, 0.05, 0.62, [x, y + 0.2, z]); for (const [dx, dz] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) s.box('#8A5A32', 0.07, 0.3, 0.07, [x + dx, y + 0.15, z + dz]);
    s.sph(SNOWC, 0.3, [x - 0.62, y + 0.24, z + 0.0], [1.0, 0.18, 0.9], { w: 6, h: 4 }); s.sph(SNOWC, 0.3, [x + 0.62, y + 0.24, z + 0.05], [1.0, 0.18, 0.9], { w: 6, h: 4 });
    for (const [dx, dz] of [[-0.45, -0.14], [-0.15, 0.12], [0.2, -0.12], [0.5, 0.1]]) { s.sph('#7B2D62', 0.12, [x + dx, y + 0.34, z + dz], [1, 0.9, 1], { w: 10, h: 8 }); for (let k = 0; k < 5; k++) { const a = k * 1.256 + dx * 5; s.sph('#A04D86', 0.07, [x + dx + cos(a) * 0.1, y + 0.29, z + dz + sin(a) * 0.1], [1.2, 0.5, 0.9], { w: 6, h: 5, rot: [0, -a, 0.5] }); } s.sph(SNOWC, 0.085, [x + dx, y + 0.44, z + dz], [1.2, 0.35, 1.2], { w: 6, h: 4 }); }
    for (const [dx, dz] of [[-0.3, 0.22], [0.05, -0.24], [0.4, 0.22]]) for (let k = 0; k < 6; k++) { const a = k * 1.05 + dx * 7; s.sph(k % 2 ? '#2F7A4F' : '#3FA95C', 0.065, [x + dx + cos(a) * 0.055, y + 0.27 + 0.03 * (k % 3), z + dz + sin(a) * 0.055], [1, 0.8, 0.7], { w: 6, h: 5 }); }
     }
  // G3 woodpile against the south wall: x -12.4..-9.4, z 14.15..14.7, 0.8 high, round log ends toward +z, a snowy lean-to roof
  { const r = 0.09; for (let j = 0; j < 5; j++) for (let i = 0; i < 17; i++) { const x = -12.31 + i * 0.18 + (j % 2 ? 0.09 : 0); if (x > -9.45) continue; if (j === 4 && (i % 2)) continue; const y = groundY(x, 14.4) + r + j * 0.155; const jit = hash(i, j, 3);
      s.cyl(['#8A5A32', '#7A4E2C', '#9A6A3A'][(i + j) % 3], r * (0.92 + 0.12 * jit), r * (0.92 + 0.12 * jit), 0.55, [x, y, 14.425], [PI / 2, 0, 0], 8); s.cyl('#E8C690', r * 0.86, r * 0.86, 0.012, [x, y, 14.705], [PI / 2, 0, 0], 8); s.tor('#C99A5F', r * 0.45, 0.006, [x, y, 14.712], [0, 0, 0], TAU, [3, 8]); }
    s.box('#B98B58', 3.3, 0.04, 0.85, [-10.9, 0.92, 14.45], [0.18, 0, 0]); s.sph(SNOWC, 0.5, [-10.9, 1.0, 14.45], [3.2, 0.12, 1.4], { w: 8, h: 4 }); for (const x of [-12.5, -9.3]) s.cyl('#8A5A32', 0.04, 0.04, 0.9, [x, 0.45, 14.78], [0, 0, 0], 6);
     }
  // G9 wheelbarrow with logs (-5.4, 13.9), heading 30 deg
  at(-5.4, groundY(-5.4, 13.9), 13.9, 30 * D2R, () => {
    s.box('#E0353A', 0.62, 0.05, 0.9, [0, 0.34, 0.0]); for (const sx of [-1, 1]) { s.box('#E0353A', 0.05, 0.26, 0.9, [sx * 0.31, 0.43, 0.0], [0, 0, sx * 0.25]); } s.box('#E0353A', 0.5, 0.26, 0.05, [0, 0.43, 0.45], [-0.25, 0, 0]); s.box('#E0353A', 0.5, 0.26, 0.05, [0, 0.43, -0.45], [0.25, 0, 0]);
    for (const sx of [-1, 1]) { s.rod('#C98E52', [sx * 0.22, 0.3, -0.35], [sx * 0.26, 0.55, -1.1], 0.025, 0.025, 5); s.rod('#8A5A32', [sx * 0.22, 0.3, 0.1], [sx * 0.24, 0.0, 0.18], 0.02, 0.02, 5); } s.cyl('#2B2A3A', 0.15, 0.15, 0.06, [0, 0.15, 0.62], [0, 0, PI / 2], 12); s.cyl('#8A5A32', 0.05, 0.05, 0.4, [0, 0.15, 0.62], [0, 0, PI / 2], 6);
    for (const [x, z, ry] of [[-0.12, 0.1, 0.1], [0.12, 0.15, -0.2], [0.0, -0.2, 0.3], [-0.1, -0.05, -0.3], [0.1, -0.1, 0.4]]) s.cyl(['#8A5A32', '#9A6A3A'][(x > 0 ? 1 : 0)], 0.06, 0.06, 0.36, [x, 0.5 + (z < 0 ? 0.0 : 0.02), z], [PI / 2, ry, 0], 7);
    s.sph(SNOWC, 0.3, [0, 0.64, 0.0], [0.8, 0.15, 1.2], { w: 6, h: 4 }); 
  });
  // G8 Biscuit's bed (cushion and red blanket) at (-7.0, 13.0)
  { const x = -7.0, z = 13.0, y = gy(x, z); s.cyl('#B98B58', 0.42, 0.45, 0.1, [x, y + 0.05, z], [0, 0, 0], 16); s.tor('#8A5A32', 0.42, 0.06, [x, y + 0.1, z], [PI / 2, 0, 0], TAU, [5, 16]); s.cyl('#FF8FB1', 0.36, 0.36, 0.06, [x, y + 0.09, z], [0, 0, 0], 16); s.box('#E0353A', 0.5, 0.03, 0.38, [x + 0.02, y + 0.13, z - 0.02], [0, 0.5, 0]); s.sph('#FFFFFF', 0.04, [x + 0.12, y + 0.16, z - 0.1], [1, 0.5, 1], { w: 5, h: 4 }); }
  // G7 heart basket on the porch step (-7.25, 10.78) (r 0.12: the 100-degree door leaf passes 0.15 m away) and the baton pot (-7.45, 12.35)
  { const x = HEART_BASKET[0], z = HEART_BASKET[2]; s.cyl('#C98E52', 0.15, 0.12, 0.2, [x, 0.08, z], [0, 0, 0], 12); s.tor('#8A5A32', 0.15, 0.01, [x, 0.2, z], [PI / 2, 0, 0], TAU, [4, 12]); V2.basketHearts = [x, z]; }
  { const x = BATON_POT[0], z = BATON_POT[2]; s.cyl('#E0353A', 0.1, 0.075, 0.2, [x, 0.1, z], [0, 0, 0], 12); s.cyl('#FFFFFF', 0.105, 0.105, 0.03, [x, 0.17, z], [0, 0, 0], 12); s.cyl('#5A4636', 0.085, 0.085, 0.012, [x, 0.2, z], [0, 0, 0], 12); V2.baton = { p: [x, 0.2, z] }; }
  // hedge posts that end the removed north span of the garden fence, and the (now freestanding) gate arch's snow
  for (const [x, z] of [[-4.38, 4.68], [4.75, 4.37]]) { const y = gy(x, z); s.box('#FFFFFF', 0.26, 1.0, 0.26, [x, y + 0.5, z]); s.box('#E0353A', 0.275, 0.08, 0.275, [x, y + 0.6, z]); s.sph('#2F9A52', 0.22, [x, y + 1.12, z], [1, 0.85, 1], { w: 9, h: 7, v: 0.1 }); for (let k = 0; k < 5; k++) { const a = k * 1.3; s.sph('#E0353A', 0.03, [x + cos(a) * 0.19, y + 1.12 + 0.05 * (k % 2), z + sin(a) * 0.19], [1, 1, 1], { w: 4, h: 4 }); } s.sph(SNOWC, 0.18, [x, y + 1.3, z], [1, 0.3, 1], { w: 6, h: 4 }); }
}
// pear tree upgrade: bark ridges, lichen, roots, snowdrops/hellebores, fallen pears, mistletoe, seed feeder; the 1800 leaves are an InstancedMesh made in buildWorld
function buildPerchTwigs() { // bare twigs for the partridge hops, grown from the trunk (-3.2, 9.6)
  const B = '#5A3B22'; const tw = (pts, r0) => { for (let i = 0; i + 1 < pts.length; i++) s.rod(B, pts[i], pts[i + 1], r0 * (1 - i / pts.length * 0.6), r0 * (1 - (i + 1) / pts.length * 0.6), 6); };
  tw([[-3.2, 1.6, 9.85], [-3.0, 2.0, 10.4], [-2.8, 2.2, 10.7], [-2.6, 2.35, 11.0]], 0.05); tw([[-3.2, 2.5, 9.85], [-3.15, 2.8, 10.3], [-3.0, 3.0, 10.7]], 0.04);
  for (const [a, d] of [[[-2.6, 2.35, 11.0], [0.12, 0.08, 0.1]], [[-3.0, 3.0, 10.7], [-0.1, 0.08, 0.1]]]) { s.rod(B, a, [a[0] + d[0], a[1] + d[1], a[2] + d[2]], 0.012, 0.006, 4); s.rod(B, a, [a[0] - d[0] * 0.8, a[1] + d[1] * 1.2, a[2] + d[2]], 0.012, 0.006, 4); }
}
function buildFeed() { // manger 11 x 0.45 x 0.4 at (-10.1,-14.3), base y 3.55, and the hay bale for cow 7 at (-3.75,-14.35)
  const x = -10.1, z = -14.3, y = 3.55; s.box('#8A5A32', 11, 0.08, 0.4, [x, y + 0.04, z]); for (const sz of [-1, 1]) s.box('#A9703F', 11, 0.4, 0.05, [x, y + 0.25, z + sz * 0.175]); for (const sx of [-1, 1]) s.box('#8A5A32', 0.06, 0.45, 0.4, [x + sx * 5.47, y + 0.225, z]);
  s.box('#E9C65A', 10.8, 0.14, 0.3, [x, y + 0.3, z]); for (let i = 0; i < 40; i++) { const hx = x - 5.3 + i * 0.27; s.cap('#D9B24A', 0.015, 0.22, [hx, y + 0.4, z + ((i * 7) % 5 - 2) * 0.05], [0.3, 0, 1.2 + (i % 3) * 0.3]); }
  for (let i = 0; i < 6; i++) s.box('#7A4E2C', 0.08, 0.3, 0.08, [x - 5.2 + i * 2.08, y - 0.1, z + 0.18], [0, 0, 0]);
  const bx = -3.75, bz = -14.35, by = groundY(bx, bz); s.box('#E9C65A', 0.8, 0.5, 0.5, [bx, by + 0.25, bz], [0, 0.2, 0], { v: 0.05 }); for (const dz of [-0.13, 0.13]) s.box('#8A5A32', 0.82, 0.02, 0.02, [bx, by + 0.25, bz + dz], [0, 0.2, 0]); s.sph('#FAFBFE', 0.3, [bx, by + 0.5, bz], [1.3, 0.2, 0.9], { w: 6, h: 4 });
}
function buildPearUpgrade() {
  const x0 = -3.2, z0 = 9.6; const r = rng(4242); const ys = [0, 0.5, 1.0, 1.5, 2.0, 2.45, 2.8], Rr = [0.3, 0.23, 0.2, 0.175, 0.15, 0.13, 0.1]; const trunkR = (y) => { let i = 0; while (i < ys.length - 2 && y > ys[i + 1]) i++; return lerp(Rr[i], Rr[i + 1], clamp((y - ys[i]) / (ys[i + 1] - ys[i]))); };
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2; const tw = 0.22; let prev = null; for (let k = 0; k <= 4; k++) { const y = 0.22 + k * 0.58; const aa = a + tw * k * 0.5; const rr = trunkR(y) * 0.98; const p = [x0 + cos(aa) * rr, y, z0 + sin(aa) * rr]; if (prev) s.rod(i % 3 ? '#5C3C22' : '#6B4524', prev, p, 0.022, 0.017, 4); prev = p; } }
  for (let i = 0; i < 16; i++) { const a = r() * TAU, y = 0.3 + r() * 2.2; const rr = trunkR(y); s.sph(i % 2 ? '#9DB88A' : '#C9D6B0', 0.04 + 0.03 * r(), [x0 + cos(a) * rr, y, z0 + sin(a) * rr], [1, 0.8, 0.5], { w: 5, h: 4, rot: [0, -a, 0] }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.55; s.rod('#6B4524', [x0 + cos(a) * 0.2, 0.4, z0 + sin(a) * 0.2], [x0 + cos(a) * 0.95, -0.02, z0 + sin(a) * 0.95], 0.1, 0.03, 7); s.sph('#5C3C22', 0.1, [x0 + cos(a) * 0.35, 0.22, z0 + sin(a) * 0.35], [1, 0.6, 1], { w: 6, h: 4 }); }
  s.sph(SNOWC, 1.1, [x0, 0.0, z0], [1, 0.12, 1], { w: 10, h: 5 });
  // snowdrops (white bells) and hellebores (rose) in a ring r 0.9..1.2, 0.12 tall
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.2 * sin(i), rr = 0.9 + 0.3 * hash(i, 71); const px = x0 + cos(a) * rr, pz = z0 + sin(a) * rr, y = groundY(px, pz); if ((px + 2.4) ** 2 + (pz - 10.4) ** 2 < 0.5) continue;
    if (i % 3 === 2) { for (let k = 0; k < 5; k++) s.sph('#F4A6C4', 0.035, [px + cos(k * 1.26) * 0.035, y + 0.1, pz + sin(k * 1.26) * 0.035], [1.2, 0.3, 1.2], { w: 5, h: 4 }); s.sph('#FFE066', 0.012, [px, y + 0.105, pz], [1, 1, 1], { w: 4, h: 4 }); s.rod('#3D8A55', [px, y, pz], [px, y + 0.09, pz], 0.006, 0.006, 3); }
    else { s.rod('#3D8A55', [px, y, pz], [px, y + 0.1, pz], 0.005, 0.004, 3); s.sph('#FFFFFF', 0.022, [px, y + 0.095, pz], [1, 1.4, 1], { w: 5, h: 4 }); s.cone('#3D8A55', 0.012, 0.09, [px + 0.02, y + 0.045, pz], [0.2, 0, -0.2], 4); s.cone('#3D8A55', 0.012, 0.09, [px - 0.02, y + 0.045, pz], [0.2, 0, 0.2], 4); } }
  // fallen pears
  for (const [px, pz, ry] of [[-2.6, 9.1, 0.5], [-3.9, 9.3, 2.0], [-3.4, 8.8, 4.0]]) { const y = groundY(px, pz); at(px, y + 0.06, pz, ry, () => { s.sph('#F3C233', 0.075, [0, 0.0, 0], [1, 0.95, 1], { w: 9, h: 7 }); s.sph('#F3C233', 0.05, [0.08, 0.02, 0], [1, 1, 1], { w: 8, h: 6 }); s.cyl('#6B4A2A', 0.008, 0.008, 0.05, [0.13, 0.05, 0], [0, 0, 0.7]); s.sph('#FFF6B0', 0.02, [-0.03, 0.05, 0.04], [1, 0.6, 0.6], { w: 4, h: 4 }); s.sph(SNOWC, 0.05, [-0.02, 0.04, -0.03], [1, 0.3, 1], { w: 4, h: 4 }); }); }
  // mistletoe ball (-3.6, 3.1, 9.2): a twig hook, leaves, white berries and a red bow
  { const mx = -3.6, my = 3.1, mz = 9.2; s.rod('#8B5E3C', [x0 - 0.02, 2.7, z0 - 0.05], [mx, my + 0.26, mz], 0.04, 0.02, 5); s.rod('#E8DCC0', [mx, my + 0.26, mz], [mx, my + 0.14, mz], 0.007, 0.007, 3);
    for (let k = 0; k < 22; k++) { const a = r() * TAU, e = acos2(r()); s.sph(['#4CA05A', '#6BBF6E', '#3A8A4C'][k % 3], 0.05, [mx + sin(e) * cos(a) * 0.13, my + cos(e) * 0.13, mz + sin(e) * sin(a) * 0.13], [1.5, 0.5, 0.9], { w: 5, h: 4, rot: [0.4 * sin(a), a, 0.6] }); }
    s.sph('#3A8A4C', 0.11, [mx, my, mz], [1, 1, 1], { w: 8, h: 6 }); for (let k = 0; k < 9; k++) { const a = k * 2.4, e = 0.4 + k * 0.28; s.sph('#FFFFF2', 0.022, [mx + sin(e) * cos(a) * 0.15, my + cos(e) * 0.15 - 0.02, mz + sin(e) * sin(a) * 0.15], [1, 1, 1], { w: 5, h: 4 }); }
    s.sph('#E0353A', 0.045, [mx - 0.05, my - 0.15, mz + 0.05], [1.2, 0.8, 0.6], { w: 6, h: 5 }); s.sph('#E0353A', 0.045, [mx + 0.05, my - 0.15, mz + 0.05], [1.2, 0.8, 0.6], { w: 6, h: 5 }); s.sph('#B8232B', 0.025, [mx, my - 0.15, mz + 0.06], [1, 1, 1], { w: 4, h: 4 }); }
  // hanging seed feeder (-4.3, 2.05, 9.4): a glass tube of seed with a perch ring and a red roof, on a limb
  { const fx = -4.3, fy = 2.05, fz = 9.4; s.rod('#8B5E3C', [x0 - 0.1, 2.25, z0 - 0.15], [fx, 2.62, fz], 0.05, 0.025, 6); s.rod('#E8DCC0', [fx, 2.62, fz], [fx, fy + 0.25, fz], 0.007, 0.007, 3);
    s.cyl('#DDEBF7', 0.07, 0.07, 0.3, [fx, fy + 0.05, fz], [0, 0, 0], 10, { open: false }); s.cyl('#F2D27A', 0.06, 0.06, 0.2, [fx, fy - 0.0, fz], [0, 0, 0], 8); s.cone('#E0353A', 0.12, 0.1, [fx, fy + 0.26, fz], [0, 0, 0], 10); s.cyl('#E8C88A', 0.1, 0.1, 0.02, [fx, fy - 0.12, fz], [0, 0, 0], 10); s.tor('#8A5A32', 0.1, 0.01, [fx, fy - 0.07, fz], [PI / 2, 0, 0], TAU, [4, 12]); s.sph(SNOWC, 0.09, [fx, fy + 0.32, fz], [1, 0.3, 1], { w: 6, h: 4 }); }
  V2.pearTrunk = { x: x0, z: z0, r: 0.3 };
}
const acos2 = (u) => Math.acos(2 * u - 1);
// pear-tree leaves: ~1800 on the canopy, two greens (InstancedMesh, one draw call)
function pearLeaves(group) {
  const N = 1800, puffs = V2.puffs || []; const r = rng(31337); const tip = PERCH_TIP, far = [-22, 9, 6]; const dd = sub3(far, tip), dl = len3(dd), dir = dd.map((v) => v / dl);
  const near = (p) => { const w = sub3(p, tip); const tt = clamp((w[0] * dir[0] + w[1] * dir[1] + w[2] * dir[2]) / 4.5, 0, 1) * 4.5; const q = [tip[0] + dir[0] * tt, tip[1] + dir[1] * tt, tip[2] + dir[2] * tt]; return len3(sub3(p, q)) < 0.55 || len3(w) < 0.7; };
  const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.quadraticCurveTo(0.05, 0.035, 0.13, 0); shape.quadraticCurveTo(0.05, -0.035, 0, 0); const geo = new THREE.ShapeGeometry(shape, 3); geo.translate(-0.065, 0, 0);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, side: THREE.DoubleSide }); const mesh = new THREE.InstancedMesh(geo, mat, N); mesh.name = 'pearLeaves'; mesh.castShadow = false; mesh.receiveShadow = true;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), D = new THREE.Vector3(), Zf = new THREE.Vector3(0, 0, 1), col = new THREE.Color(); const greens = ['#3FA95C', '#5CC06A', '#2F9A52', '#7BD16A'];
  let n = 0; for (let tries = 0; n < N && tries < 20000; tries++) { const pf = puffs[floor(r() * puffs.length)]; if (!pf) break; const [cx, cy, cz, rad] = pf; D.set(r() - 0.5, r() * 0.9 - 0.25, r() - 0.5).normalize(); const p = [cx + D.x * rad * 1.02, cy + D.y * rad * 0.82 * 1.02, cz + D.z * rad * 1.02]; if (near(p) || nearV9(p, 0.05)) continue; if (len3(sub3(p, [-3.6, 3.1, 9.2])) < 0.4 || len3(sub3(p, [-4.3, 2.05, 9.4])) < 0.45) continue;
    Q.setFromUnitVectors(Zf, D); Q2.setFromAxisAngle(D, r() * TAU); Q.premultiply(Q2); const sc = 0.9 + r() * 0.8; M.compose(P.set(...p), Q, Sc.set(sc, sc, 1)); mesh.setMatrixAt(n, M); col.set(greens[floor(r() * 4)]); mesh.setColorAt(n, col); n++; }
  mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; mesh.frustumCulled = false; group.add(mesh); V2.leafCount = n; return mesh;
}
// snow poles (red/white 1.2 m) beside the back and east roads
function buildRoadPosts() {
  for (const [k, side, hw] of [['back', -1, 1.2], ['east', 1, 1.1]]) { const pts = ROAD_LINES[k]; let acc = 0; for (let i = 1; i < pts.length; i++) { acc += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc < 6.5) continue; acc = 0; const dx = pts[i][0] - pts[max(0, i - 2)][0], dz = pts[i][1] - pts[max(0, i - 2)][1]; const l = hypot(dx, dz) || 1; const o = side * (hw + 0.35); const x = pts[i][0] - (dz / l) * o, z = pts[i][1] + (dx / l) * o;
      if (k === 'east' && z < -6.3 && z > -11.5) continue; if (hypot(x - 15.6, z + 33) < 2.6 || (z < -29 && k === 'east')) continue; if (k === 'back' && hypot(x + 16, z + 30.6) < 1.2) continue; const y = groundY(x, z);
      for (let q = 0; q < 4; q++) s.cyl(q % 2 ? '#FFFFFF' : '#E0353A', 0.034, 0.034, 0.3, [x, y + 0.15 + q * 0.3, z], [0, 0, 0], 6); s.sph(SNOWC, 0.045, [x, y + 1.22, z], [1, 0.5, 1], { w: 5, h: 4 }); } }
}
// dove nest on the dovecote ledge (y 1.47): twig groups appear at their flight's landing; the red ribbon at 94 s
const NEST = { c: [0.2, 1.475, 8.27], twigT: [30.1, 44.7, 62.1, 112.1], ribbonT: 87.6 };
function nestMeshes(group) {
  const out = [];
  for (let g = 0; g < 4; g++) { const geo = localGeo((k) => { const rr = rng(900 + g); for (let i = 0; i < 9; i++) { const a = g * 1.57 + i * 0.7 + rr() * 0.3; const r0 = 0.07 + 0.045 * (g / 3) + 0.02 * rr(); const h = 0.015 + g * 0.012 + rr() * 0.01; k.rod(['#8A5A32', '#A9703F', '#C98E52', '#6B4A2A'][i % 4], [cos(a) * r0, h, sin(a) * r0], [cos(a + 0.9) * (r0 + 0.04), h + 0.012, sin(a + 0.9) * (r0 + 0.04)], 0.007, 0.006, 4); } if (g === 0) { k.cyl('#B98B58', 0.09, 0.1, 0.014, [0, 0.007, 0], [0, 0, 0], 12); k.tor('#8A5A32', 0.09, 0.012, [0, 0.02, 0], [PI / 2, 0, 0], TAU, [3, 12]); } else k.tor(['', '#A9703F', '#C98E52', '#8A5A32'][g], 0.07 + g * 0.012, 0.009, [0, 0.025 + g * 0.012, 0], [PI / 2, 0.15 * g, 0.1 * g], TAU, [3, 12]); });
    const m = new THREE.Mesh(geo, MATTE_MAT); m.position.set(...NEST.c); m.castShadow = true; m.userData.t = NEST.twigT[g]; group.add(m); out.push(m); }
  const ribGeo = localGeo((k) => { k.sph('#E0353A', 0.026, [-0.025, 0.07, 0.02], [1.3, 0.8, 0.8], { w: 6, h: 5 }); k.sph('#E0353A', 0.026, [0.025, 0.07, 0.02], [1.3, 0.8, 0.8], { w: 6, h: 5 }); k.sph('#B8232B', 0.016, [0, 0.07, 0.02], [1, 1, 1], { w: 5, h: 4 }); k.rod('#E0353A', [0, 0.065, 0.02], [0.03, 0.03, 0.07], 0.007, 0.006, 4); k.rod('#E0353A', [0, 0.065, 0.02], [-0.02, 0.025, 0.065], 0.007, 0.006, 4); });
  const rm = new THREE.Mesh(ribGeo, MATTE_MAT); rm.position.set(...NEST.c); rm.userData.t = NEST.ribbonT; group.add(rm); out.push(rm); return out;
}

// ================================================================ v2 base colliders for the v1 stations, and every animated / time-driven part of the v2 world
const LAMP_ON = new THREE.Color(1.0, 0.97, 0.9);
function buildBaseColliders() {
  const gy = groundY; const y0d = gy(0.2, 8.1);
  colCyl('dovecotePole', 0.2, y0d, 8.1, 0.07, 1.45); colBox('dovecoteLedge', [0.2, y0d + 1.445, 8.36], [0.96, 0.06, 0.72]); colBox('dovecoteHouse', [0.2, y0d + 1.8, 8.0], [0.72, 0.6, 0.47]);
  at(7.0, gy(7.0, 11.4), 11.4, -PI / 2, () => { colLocal('henCoop', -0.85, 0.85, 0, 1.3, -0.75, 0.75); colLocal('henRamp', 0.2, 0.56, 0, 0.3, 0.7, 1.6); colLocal('henNestBox', -1.3, -0.8, 0.3, 0.75, -0.25, 0.25); colLocal('hayBale', 1.05, 1.65, 0, 0.5, 0.6, 1.2); });
  at(5.63, gy(5.63, 6.57), 6.57, Math.atan2(-0.6, 0.8), () => {  colLocal('birdTableTop', -0.57, 0.57, 0.69, 0.82, -0.25, 0.25); colLocal('birdTableRoof', -0.65, 0.65, 1.65, 1.95, -0.45, 0.2); colLocal('birdTablePole', -0.07, 0.07, 0, 0.7, -0.07, 0.07); });
  colBox('ringStand', [0.4, 0.43, 1.6], [2.46, 0.44, 0.62]);
  for (let i = 0; i < 5; i++) colBox('hayBale', [-9.1 + i, groundY(-9.1 + i, -4.65) + 0.18, -4.65], [0.8, 0.36, 0.5]);
  COLL.push({ kind: 'water', name: 'pond', centre: [7.0, 1.93, -8.8], size: [4.26, 2.69], yaw: 0 }); COLL.push({ kind: 'water', name: 'stream', centre: [18, 1.93, -9.6], size: [12, 0.8], yaw: 0 });
  for (const p of LANE_POSTS) colCyl('caneLane', p.x, groundY(p.x, p.z), p.z, 0.06, 1.15);
  for (const x of [-3.2, -1.6, 0, 1.6, 3.0]) colCyl('cane', x, 0, 17, 0.06, 1.25);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.31; const x = 7.5 + cos(a) * 4.0, z = -21.0 + sin(a) * 4.0; colCyl('deckPole', x, groundY(x, z), z, 0.08, 2.4); }
  for (const [x, z] of [[-14.4, -25.6], [-3.5, -24.8], [-14.4, -30.0], [-2.6, -30.0]]) colCyl('fieldPole', x, groundY(x, z), z, 0.07, 2.6);
  { const cx = 9.5, cz = -35.5, R = 4.8, cy = 5.4; for (let i = 0; i < 18; i++) { const a0 = PI + i * PI / 18, a1 = PI + (i + 1) * PI / 18; const x0 = cx + cos(a0) * (R - 0.15), z0 = cz + sin(a0) * (R - 0.15), x1 = cx + cos(a1) * (R - 0.15), z1 = cz + sin(a1) * (R - 0.15); COLL.push({ kind: 'rail', name: 'bandShellWall', centre: [(x0 + x1) / 2, cy + 1.2, (z0 + z1) / 2], size: [0.2, 2.4, hypot(x1 - x0, z1 - z0)], yaw: atan2(x1 - x0, z1 - z0) + PI / 2 * 0 + PI / 2 }); } for (const sx of [-1, 1]) colCyl('bandShellPillar', cx + sx * R, cy, cz, 0.16, 0.9); }
  for (const sx of [-1, 1]) colCyl('starArchPost', sx * 2.0, groundY(0, -38), -38, 0.15, 2.1);
  V2.perches = { star: [[-0.35, 9.9, -38], [0.35, 9.9, -38]], bakeryRail: [-2.6, -2.15, -1.7, -1.25].map((x) => [x, 1.80, 22.15]), dovecote: [[-0.05, 1.47, 8.45], [0.45, 1.47, 8.45]] };
}
const BARN_OPEN = { schedule: [[117.8, 118.5, 1], [123.4, 124.2, 0]] };
const barnOpen = (t) => { let v = 0; for (const [a, b2, to] of BARN_OPEN.schedule) { if (t >= a) v = lerp(v, to, smooth((t - a) / (b2 - a))); else break; } return v; };
const HEART_PIN = [-1, 20.4, 35.0, 51.9, 71.0, 93.2, 117.4, 144.4]; // hearts 1..8 (1 is already on the board); override with ctx.heartPins
const BATON_TAKEN = 101.0; const BASKET_EMPTY = 146.2; const WASH_T = [0, 0, 48, 98, 150, 198, 236, 268]; const FIFE_GONE = 168;
const LIT_T = 96; // windows and street lamps light from here (3 s fade)

function makeV2Anim(group, ctx = {}) {
  const heartPins = ctx.heartPins || HEART_PIN;
  // ---- interiors (emissive-lit), lit window panes and silhouettes (opacity fades in from 96 s), fifes
  const imat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  imat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.5;'); };
  const interior = new THREE.Mesh(I.geometry(), imat); interior.name = 'interiors'; group.add(interior);
  const lwMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const lit = new THREE.Mesh(LW.geometry(), lwMat); lit.name = 'litPanes'; group.add(lit);
  const silMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const silhouettes = new THREE.Mesh(SIL.geometry(), silMat); silhouettes.name = 'windowSilhouettes'; group.add(silhouettes);
  const fifes = new THREE.Mesh(FIFE.geometry(), MATTE_MAT); fifes.name = 'fifes'; fifes.castShadow = true; group.add(fifes);
  // ---- Nana's Day Board numerals
  const atlas = makeAtlas(false); const bnum = new THREE.Mesh(BNUMQ.geometry(), new THREE.MeshStandardMaterial({ map: atlas, alphaTest: 0.35, roughness: 0.7, metalness: 0 })); bnum.name = 'boardNumerals'; group.add(bnum);
  // ---- the cottage door: a hinged leaf, 100 degrees outward, lit hall behind
  const doorGeo = localGeo((k) => {
    k.shp('#FFD23F', rrect(1.0, 1.36, 0.16), 0.06, [0, 0.7, -0.5], [0, -PI / 2, 0]);
    for (const [y, h] of [[1.0, 0.5], [0.4, 0.5]]) k.box('#E8B91A', 0.075, h, 0.7, [0, y, -0.5]);
    k.tor('#2F9A52', 0.17, 0.04, [0.05, 1.02, -0.5], [0, PI / 2, 0], TAU, [5, 14]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.sph('#E0353A', 0.026, [0.07, 1.02 + cos(a) * 0.17, -0.5 + sin(a) * 0.17], [1, 1, 1], { w: 5, h: 4 }); } k.sph('#E0353A', 0.05, [0.07, 0.84, -0.5], [0.5, 1, 1.4], { w: 6, h: 5 });
    k.sph('#E8B91A', 0.032, [0.06, 0.62, -0.9], [1, 1, 1], { w: 6, h: 5 }); k.sph('#E8B91A', 0.032, [-0.06, 0.62, -0.9], [1, 1, 1], { w: 6, h: 5 });
  });
  const doorPivot = new THREE.Group(); doorPivot.position.set(DOOR.hinge[0], 0, DOOR.hinge[2]); const doorMesh = new THREE.Mesh(doorGeo, MATTE_MAT); doorMesh.castShadow = true; doorMesh.name = 'cottageDoor'; doorPivot.add(doorMesh); doorPivot.name = 'doorPivot'; group.add(doorPivot);
  // ---- barn doors: two openings, a pair of 0.7 m leaves each, hinged at the outer edges, swing out 90 degrees
  const bgy = groundY(-9.5, -20); const leafA = localGeo((k) => { k.box('#FFF8E6', 0.7, 1.9, 0.06, [0.35, 0.95, 0]); k.box('#D9363E', 0.7, 0.07, 0.07, [0.35, 0.08, 0]); k.box('#D9363E', 0.7, 0.07, 0.07, [0.35, 1.82, 0]); k.rod('#D9363E', [0.06, 0.1, 0.04], [0.64, 1.8, 0.04], 0.025, 0.025, 5); k.rod('#D9363E', [0.64, 0.1, 0.04], [0.06, 1.8, 0.04], 0.025, 0.025, 5); k.sph('#E8B923', 0.04, [0.6, 0.95, 0.05], [1, 1, 1], { w: 6, h: 5 }); });
  const leafB = localGeo((k) => { k.box('#FFF8E6', 0.7, 1.9, 0.06, [-0.35, 0.95, 0]); k.box('#D9363E', 0.7, 0.07, 0.07, [-0.35, 0.08, 0]); k.box('#D9363E', 0.7, 0.07, 0.07, [-0.35, 1.82, 0]); k.rod('#D9363E', [-0.06, 0.1, 0.04], [-0.64, 1.8, 0.04], 0.025, 0.025, 5); k.rod('#D9363E', [-0.64, 0.1, 0.04], [-0.06, 1.8, 0.04], 0.025, 0.025, 5); k.sph('#E8B923', 0.04, [-0.6, 0.95, 0.05], [1, 1, 1], { w: 6, h: 5 }); });
  const barnLeaves = [[-3.4, leafA, -1], [-2.0, leafB, 1], [2.0, leafA, -1], [3.4, leafB, 1]].map(([hx, g, sgn]) => { const m = new THREE.Mesh(g, MATTE_MAT); m.castShadow = true; m.position.set(-9.5 + hx, bgy, -20 + 2.2); m.userData.sgn = sgn; m.userData.hx = hx; m.name = 'barnLeaf'; group.add(m); return m; });
  // ---- washing line (H2 back yard): 8 items, the line fills from 2 to 8 over the film
  const shirt = localGeo((k) => { k.box('#FFFFFF', 0.17, 0.22, 0.012, [0, -0.13, 0]); k.box('#FFFFFF', 0.07, 0.08, 0.012, [-0.115, -0.07, 0], [0, 0, 0.5]); k.box('#FFFFFF', 0.07, 0.08, 0.012, [0.115, -0.07, 0], [0, 0, -0.5]); for (const sx of [-1, 1]) k.box('#C98E52', 0.018, 0.05, 0.03, [sx * 0.06, 0.0, 0]); });
  const wcols = ['#E0353A', '#2447B8', '#FFD34D', '#FFFFFF', '#FF8FB1', '#2FB5A6', '#B48AE6', '#E8883A']; const wash = new THREE.InstancedMesh(shirt, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide }), 8); wash.name = 'washing'; wash.castShadow = true; wash.frustumCulled = false; wcols.forEach((c, i) => wash.setColorAt(i, new THREE.Color(c)));
  group.add(wash); const WS = [[1, 1.1], [0.8, 0.9], [1.25, 1.3], [0.9, 0.7], [1.0, 1.2], [0.75, 0.8], [1.1, 1.0], [1.3, 1.25]];
  // ---- hearts on the Day Board (instanced; pinned at their line)
  const heartGeo = (() => { const g = new THREE.ExtrudeGeometry(SHAPES.heart, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -0.015); g.scale(0.07, 0.07, 1); g.rotateY(PI / 2); return g; })();
  const hearts = new THREE.InstancedMesh(heartGeo, new THREE.MeshStandardMaterial({ color: '#E0353A', roughness: 0.55, metalness: 0 }), 8); hearts.name = 'boardHearts'; hearts.castShadow = true; hearts.frustumCulled = false; group.add(hearts);
  const bh = new THREE.Mesh(localGeo((k) => { const [x, z] = V2.basketHearts; for (let i = 0; i < 4; i++) k.shp('#E0353A', SHAPES.heart, 0.03, [x + (i - 1.5) * 0.05, 0.2 + 0.02 * (i % 2), z + (i % 2 ? 0.02 : -0.02)], [0.3 * (i - 1.5), 0.3 * (i - 1.5), 0.2 * (i - 1.5)], [0.12, 0.12, 1], 0.008); }), MATTE_MAT); bh.name = 'basketHearts'; group.add(bh);
  // baton in the pot
  const baton = new THREE.Mesh(localGeo((k) => { for (let i = 0; i < 6; i++) k.cyl(i % 2 ? '#FFFFFF' : '#E0353A', 0.014, 0.014, 0.075, [0, 0.0375 + i * 0.075, 0], [0, 0, 0], 6); k.sph('#E8B923', 0.025, [0, 0.47, 0], [1, 1, 1], { w: 6, h: 5 }); }), MATTE_MAT); baton.position.set(V2.baton.p[0], V2.baton.p[1], V2.baton.p[2]); baton.name = 'baton'; group.add(baton);
  // ---- chimney smoke: 7 deterministic puffs per chimney
  const NP = 7; const smokeP = makePoints(CHIM.length * NP, { size: 1, map: SOFT, color: '#EEF2F8', opacity: 0.75 }); smokeP.name = 'smokeV2'; group.add(smokeP);
  // ---- nest on the dovecote ledge, pear leaves
  const nest = nestMeshes(group); const leaves = pearLeaves(group);
    const barnLeafBoxes = (t) => { const o = barnOpen(t); return barnLeaves.map((m) => { const th = m.userData.sgn * PI / 2 * o; const lx = m.userData.hx; const dir = m.userData.sgn < 0 ? 1 : -1; /* closed leaf runs +x for sgn -1 (hinge left), -x for sgn +1 */ const c = [m.position.x + (dir * 0.35) * cos(th) + 0, 0.95 + m.position.y, m.position.z - (dir * 0.35) * sin(th)]; return { kind: 'box', name: 'barnLeaf', dynamic: true, centre: c, size: [0.7, 1.9, 0.06], yaw: th }; }); };
  const M = new THREE.Matrix4(), Qd = new THREE.Quaternion(), Pv = new THREE.Vector3(), Sv = new THREE.Vector3(), E = new THREE.Euler();
  function update(t) {
    const lampK = smooth((t - LIT_T) / 3); lwMat.opacity = lampK; silMat.opacity = lampK; lit.visible = silhouettes.visible = lampK > 0.002;
    fifes.visible = t < FIFE_GONE;
    doorPivot.rotation.y = -doorOpen(t) * DOOR.openDeg * D2R;
    const bo = barnOpen(t); for (const m of barnLeaves) m.rotation.y = m.userData.sgn * PI / 2 * bo;
    // washing
    for (let k = 0; k < 8; k++) { const u = (k + 0.5) / 8; const x = lerp(-8.35, -6.05, u), y = 1.5 - 0.07 * 4 * u * (1 - u) - 0.02; const pop = smooth((t - WASH_T[k]) / 0.6); const sw = 0.07 * sin(t * 1.4 + k * 1.7) + 0.03 * sin(t * 2.9 + k); E.set(0.04 * sin(t * 1.1 + k), 0, sw); Qd.setFromEuler(E); M.compose(Pv.set(x, y, 17.2), Qd, Sv.set(WS[k][0] * pop + 1e-4, WS[k][1] * pop + 1e-4, pop + 1e-4)); wash.setMatrixAt(k, M); }
    wash.instanceMatrix.needsUpdate = true;
    // hearts: hook positions from the board, hung 0.07 below, swing a little, pop at their pin time
    BOARDW.hooks.forEach((h, i) => { if (i >= 8) return; const pin = heartPins[i]; const pop = i === 0 ? 1 : smooth((t - pin) / 0.4); const sw = 0.06 * sin(t * 1.2 + i); E.set(sw, 0, 0.04 * sin(t * 0.9 + i)); Qd.setFromEuler(E); M.compose(Pv.set(h.pos[0] + 0.035, h.pos[1] - 0.05, h.pos[2]), Qd, Sv.setScalar(pop + 1e-4)); hearts.setMatrixAt(i, M); }); hearts.instanceMatrix.needsUpdate = true;
    baton.visible = t < BATON_TAKEN; bh.visible = t < BASKET_EMPTY;
    for (const m of nest) { const k = smooth((t - m.userData.t) / 0.6); m.visible = k > 0.001; m.scale.setScalar(0.3 + 0.7 * k); }
    // smoke (puffs rise, drift east, fade; slower and thinner as the evening goes)
    { const pa = smokeP.geometry.attributes.position, sa = smokeP.geometry.attributes.aScale; for (let c = 0; c < CHIM.length; c++) for (let i = 0; i < NP; i++) { const u = (t * 0.15 + i / NP + hash(c, 5) * 0.9) % 1; const j = c * NP + i; pa.setXYZ(j, CHIM[c][0] + u * 0.9 + sin(u * 5 + i + c) * 0.1, CHIM[c][1] + u * 2.2, CHIM[c][2] + sin(u * 3 + i * 2 + c) * 0.1); sa.setX(j, (0.22 + 0.62 * u) * sin(PI * clamp(u * 1.15)) + 0.0001); } pa.needsUpdate = true; sa.needsUpdate = true; }
  }
  function probe(t) {
    const d = { o: doorOpen(t) }; const dyn = barnLeafBoxes(t);
    return {
      colliders: SOLIDS.filter((q) => q.owner === 'world' && (q.t0 === undefined || t >= q.t0) && (q.t1 === undefined || t <= q.t1)), dynamicColliders: dyn, ownColliders: COLL,
      door: { open: d.o, angleDeg: d.o * DOOR.openDeg, hinge: DOOR.hinge, closedCentre: [DOOR.hinge[0], 0.7, DOOR.hinge[2] - 0.5], threshold: [-7.8, 0, 11.6], hallInside: [-8.6, 0, 11.5] },
      barn: { open: barnOpen(t), doors: [{ centre: [-12.2, 0, -17.75], pocket: [-12.2, 0, -18.45], w: 1.4, h: 1.9 }, { centre: [-6.8, 0, -17.75], pocket: [-6.8, 0, -18.45], w: 1.4, h: 1.9 }], pocketDepth: 1.35, schedule: BARN_OPEN.schedule, groundY: bgy },
      board: { hooks: BOARDW.hooks.map((h, i) => ({ n: h.n, pos: h.pos, heart: i === 0 ? 1 : (t >= heartPins[i] && i < 8 ? 1 : 0), pinT: i < 8 ? heartPins[i] : null })), nana: [-8.45, 0, 13.0], spot: NANA_BOARD_SPOT },
      nest: { centre: NEST.c, twigT: NEST.twigT, ribbonT: NEST.ribbonT }, baton: { pot: V2.baton.p, taken: t >= BATON_TAKEN }, basket: { empty: t >= BASKET_EMPTY },
      washing: { items: WASH_T.filter((x) => t >= x).length, posts: [[-8.4, 0, 17.2], [-6.0, 0, 17.2]], lineY: 1.5 },
      lit: smooth((t - LIT_T) / 3), perches: V2.perches, bridge: V2.bridge, pearTrunk: V2.pearTrunk, leafCount: V2.leafCount,
      shops: SHOP_LIST.map((c) => ({ name: c.name, x0: c.x0, x1: c.x1, doorX: c.door, z0: 23.0, z1: 25.2, doorStepZ: 22.65 })), houses: HOUSE_LIST.map((c) => ({ name: c.name, cx: c.cx, z0: 18, z1: 20 })),
      roads: ROAD_LINES, chimneys: CHIM.length,
    };
  }
  return { update, probe };
}

// ================================================================ v2 extras: lord lantern posts, exclusion corridors
const excluded = (x, z, pad = 0) => {
  for (const e of WOODS_EXCLUDE) { if (e.kind === 'strip') { if (distToPoly(x, z, e.pts) < e.halfWidth + pad) return true; } else if (x > e.x0 - pad && x < e.x1 + pad && z > e.z0 - pad && z < e.z1 + pad) return true; }
  if (z > 17.0 - pad && z < 25.6 + pad && x > -17.2 - pad && x < 17.2 + pad) return true; // Holly Lane, shops, houses
  return false;
};
function buildLordPosts() { // a 2.0 m post west of each lord with a small cage lantern at the top; lit in counting order from LORD_LIGHT_T0 (lordLit)
  for (const lp of LORD_POSTS) { const x = lp.p[0], z = lp.p[2], y = lp.p[1];
    s.cyl('#9A6A3A', 0.04, 0.05, lp.height, [x, y + lp.height / 2, z], [0, 0, 0], 8); s.sph('#F7F9FD', 0.2, [x, y, z], [1, 0.3, 1], { w: 8, h: 4 });
    for (let k = 0; k < 4; k++) s.cyl(k % 2 ? '#FFFFFF' : '#E0353A', 0.052, 0.052, 0.1, [x, y + 0.9 + k * 0.1, z], [0, 0, 0], 8);
    const tp = lp.top; s.cyl('#3A4260', 0.02, 0.02, 0.1, [tp[0], tp[1] - 0.05, tp[2]], [0, 0, 0], 5);
    lanternHousing([tp[0], tp[1] + 0.12, tp[2]], '#E0353A', 0.08); registerBulb([tp[0], tp[1] + 0.12, tp[2]], { kind: 'lord', n: lp.i, litT: LORD_LIGHT_T0 + lp.i * 0.6037, r: 0.075 });
    HALOS[HALOS.length - 1] && 0;
  }
}

// ================================================================ the world
const m1 = (v, L) => v - L * Math.floor(v / L + 0.5);
export function buildWorld(ctx = {}) {
  S = new Acc(); B = new Acc(); Dc = new Acc(); WT = new Acc(); s = kit(S); b = kit(B); MS.length = 1; MS[0].identity(); JC = 0;
  CELLS.clear(); HALOS.length = 0; BULBS.length = 0; SIGN_DATA.length = 0; LANE_POSTS.length = 0; COLL.length = 0; CHIM.length = 0; for (const k of Object.keys(V2)) delete V2[k]; BOARDW.hooks = []; SHOP_LIST.length = 0; HOUSE_LIST.length = 0; for (const k of Object.keys(ROAD_LINES)) delete ROAD_LINES[k]; I = new Acc(); LW = new Acc(); SIL = new Acc(); FIFE = new Acc(); ik = kit(I); lw = kit(LW); sil = kit(SIL); fk = kit(FIFE); BNUMQ.p = []; BNUMQ.uv = []; BNUMQ.c = []; BNUMQ.n = 0; LANE_PTS.length = 0; for (const q of [NUMQ, GLOWQ]) { q.p = []; q.uv = []; q.c = []; q.n = 0; }
  const group = new THREE.Group(); group.name = 'TwelveWorld';
  if (!MATTE_MAT) MATTE_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide });
  buildStreetDecals(); buildStreetCurbs(); buildLane(); SIGNS.forEach(buildSign); buildCottage(); buildFence(); buildSnowmanAndCanes(); buildPearTree(); buildPearUpgrade(); buildPerchTwigs(); buildGarden(); buildFeed(); buildDovecote(); buildHenCoop(); buildBirdTable(); buildRingStand(); buildNests(); buildPond(); buildBarn(); buildDeck(); buildField(); buildBandShell(); buildStarArch(); buildVillage(); buildShops(); buildHouses(); buildStreetFurniture(); buildEastBridge(); buildRoadPosts(); buildLordPosts(); buildScatter(); buildWoods(); buildBaseColliders();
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
  const smoke = makePoints(7, { size: 1, map: SOFT, color: '#EEF2F8', opacity: 0.8 }); smoke.name = 'smoke'; smoke.visible = false; group.add(smoke);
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

  const v2 = makeV2Anim(group, ctx);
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
      const bl = BULBS[i]; if (bl.kind === 'lamp') { const kk = smooth((t - bl.litT) / 3); M4.compose(VP.set(...bl.p), Q0, VS.set(bl.r, bl.r, bl.r)); bulbMesh.setMatrixAt(i, M4); bulbCol.copy(LANTERN_OFF).lerp(LAMP_ON, kk); bulbMesh.setColorAt(i, bulbCol); const hl = HALOS[bl.halo]; hc.setXYZ(bl.halo, hl.c[0] * kk * 0.9, hl.c[1] * kk * 0.9, hl.c[2] * kk * 0.9); hs.setX(bl.halo, hl.size * (kk > 0.002 ? 1 : 0.0001)); continue; } const lit = t >= bl.litT ? 1 : 0; const pop = bl.kind === 'sign' ? signPop(bl.n, t) : (() => { const u = (t - bl.litT) / 0.25; return u > 0 && u < 1 ? sin(PI * u) * 0.6 : 0; })(); const tw = bl.kind === 'sign' ? twinkle(bl.n, t) : 0; if (lit && bl.kind === 'lane') litLane++;
      const k = lit * (0.92 + 0.08 * sin(t * 2.6 + i)); const sc = bl.r * (1 + 0.45 * pop + 0.3 * tw);
      M4.compose(VP.set(...bl.p), Q0, VS.set(sc, sc, sc)); bulbMesh.setMatrixAt(i, M4); bulbCol.copy(LANTERN_OFF).lerp(LANTERN_ON, lit * smooth((t - bl.litT) / 0.12 + (lit ? 0.001 : 0))); if (tw > 0) bulbCol.lerp(sunCols.on, 0).setRGB(1, 0.98 - 0.03 * (1 - tw), 0.86 + 0.14 * tw); bulbMesh.setColorAt(i, bulbCol);
      const hi = bl.halo; const inten = (lit * 0.85 * (0.92 + 0.08 * sin(t * 2.6 + i)) * (bl.kind === 'sign' ? 1 : 0.8) + pop * 0.9 + tw * 0.9); const hh = HALOS[hi]; hc.setXYZ(hi, hh.c[0] * inten, hh.c[1] * inten, hh.c[2] * inten); hs.setX(hi, hh.size * (1 + 0.6 * pop + 0.7 * tw) * (lit || pop ? 1 : 0.0001)); if (bl.kind === 'sign') state.signs[bl.n - 1] = lit;
    }
    bulbMesh.instanceMatrix.needsUpdate = true; if (bulbMesh.instanceColor) bulbMesh.instanceColor.needsUpdate = true; state.lanePostsLit = litLane;
    // numeral rim glow (one quad per sign)
    for (let n = 1; n <= 12; n++) { const d = sd[n - 1]; const lit = signLit(n, t); const pop = signPop(n, t), tw = twinkle(n, t); const v = lit * (0.82 + 0.08 * sin(t * 2.2 + n)) + pop * 0.5 + tw * 0.7; for (const gq of d.glows) for (let k = 0; k < 6; k++) glowCol.setXYZ(gq + k, v * 1.0, v * 0.92, v * 0.62); }
    glowCol.needsUpdate = true;
    // fairy-light twinkle
    for (let i = 0; i < HALOS.length; i++) { const h = HALOS[i]; if (h.kind === 'sign' || h.kind === 'lane' || h.kind === 'lamp' || h.kind === 'lord') continue; const v = h.kind === 'porch' ? 0.9 : h.kind === 'star' ? 0.8 + 0.2 * sin(t * 2 + h.ph) : 0.55 + 0.45 * Math.pow(0.5 + 0.5 * sin(t * (1.6 + (i % 5) * 0.37) + h.ph), 2); hc.setXYZ(i, h.c[0] * v, h.c[1] * v, h.c[2] * v); }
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
    v2.update(t, camera); state.t = t;
  }
  function probe(t) {
    const sk = skyAt(t); const sn = snowAt(t); const members = [];
    for (const d of SIGN_DATA) { const lit = t >= ORD[d.n - 1]; members.push({ id: 'sign' + d.n, group: d.n, kind: 'sign', pos: d.pos, head: d.head, visible: true, contacts: { lit, litSince: ORD[d.n - 1], button: d.button, glow: lit ? 1 : 0, twinkle: twinkle(d.n, t) } }); }
    members.push({ id: 'perch', group: 1, kind: 'perch', pos: PERCH_TIP, head: PERCH_TIP, visible: true });
    const p2 = v2.probe(t);
    return { ...p2, members, lanePostsLit: LANE_POSTS.filter((p) => t >= p.litT && p.lantern).length, lanePosts: LANE_POSTS.length, lit: SIGNS.map((_, i) => t >= ORD[i]), sky: { top: sk.top, horizon: sk.horizon, hemi: sk.hemi, key: sk.key, stars: sk.stars, moon: sk.moon }, snowDensity: sn.dens, counted: sn.counted };
  }
  update(0, { position: new THREE.Vector3(0, 6, 22) });
  return { group, update, probe, skyAt, makeToboggan, sceneStats: () => ({ halos: HALOS.length, bulbs: BULBS.length, lanePosts: LANE_POSTS.length }) };
}
