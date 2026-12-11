// Episode 51 v2 VILLAGE kit: helpers shared by TwelveVillage2*.js (village agent). Pure functions of song time t; no Math.random.
//  - Parts: a merged vertex-colour mesh builder (static props, buildings, vehicles)
//  - Trace: an arc-length path sampled from any position function p(t) (so every walker gets planted feet from ONE exact rule)
//  - Person: a Figure2 (v1 skinned rig + palm guard) driven by a plain description (root, feet, hands in the body frame), with the guards of PLAN-V2-B 2.6
//  - lifeScale / lifeClock: the "counted lines -> slow idle (40 %)" hook
//  - head fit: hats are generated FROM the head+hair ellipsoid (fit gaps are measured, see fitOf)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Figure2, makePose } from './TwelveCast2Rig.js';
import { bodyMat } from './TwelveCastRig.js';
import { rayEll } from './TwelveCast2Figures.js';
import * as D from './TwelveData2.js';

export const { PI, sin, cos, sqrt, abs, min, max, hypot, atan2, floor } = Math;
export const TAU = PI * 2;
export const { clamp, smooth, lerp, ramp, groundY } = D;
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const frac = (x) => x - floor(x);
export const wrapPi = (a) => ((a + PI) % TAU + TAU) % TAU - PI;
export const lerpAng = (a, b, k) => a + wrapPi(b - a) * k;
export const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263 + 1013904223) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const sm = (a, b, x) => smooth((x - a) / (b - a));
export const win = (t, a, b, e = 0.5) => smooth((t - a) / e) * (1 - smooth((t - b + e) / e)); // 0 -> 1 -> 0 window with e-second edges

// ============================================================================ counted lines -> slow idle
// The 77 counted lines of music/timing.json (every line that is not a "The Nth day" or "My true love" header). TwelveData2 may export its own list (COUNTED / COUNT_WINDOWS): it wins.
const COUNT_WIN = [[6.8, 10.7], [16.36, 18.94], [19.02, 22.1], [28.5, 31.62], [31.7, 33.54], [33.62, 37.1], [43.32, 46.1], [46.18, 48.76], [48.84, 50.48], [50.56, 54.4], [60.68, 63.28], [63.36, 65.46], [65.54, 67.96], [68.04, 69.9], [69.98, 73], [79, 82.52], [82.6, 85.1], [85.18, 87.1], [87.18, 89.68], [89.76, 91.64], [91.72, 95.8], [101.94, 104.24], [104.32, 106.62], [106.7, 109.4], [109.48, 111.46], [111.54, 113.98], [114.06, 116], [116.08, 120.3], [126.52, 128.86], [128.94, 131.24], [131.32, 133.02], [133.1, 136.48], [136.56, 138], [138.08, 141.2], [141.28, 143.2], [143.28, 147.5], [153.08, 156.02], [156.1, 157.88], [157.96, 160.94], [161.02, 162.58], [162.66, 165.98], [166.06, 168.08], [168.16, 170.66], [170.74, 172.64], [172.72, 176.9], [183.02, 185.34], [185.42, 187.74], [187.82, 190.2], [190.28, 191.94], [192.02, 195.4], [195.48, 197.66], [197.74, 200], [200.08, 202.56], [202.64, 204.52], [204.6, 211.1], [216.84, 219.96], [220.04, 221.5], [221.58, 224.76], [224.84, 226.52], [226.6, 229.54], [229.62, 231.34], [231.42, 234.7], [234.78, 236.26], [236.34, 239.66], [239.74, 241.44], [241.52, 248.9], [254.76, 257.14], [257.22, 260.22], [260.3, 262.36], [262.44, 265.18], [265.26, 267.32], [267.4, 269.82], [269.9, 273.38], [273.46, 275.68], [275.76, 278.64], [278.72, 280.46], [280.54, 287.6]];
export const COUNTED = D.COUNTED || D.COUNT_WINDOWS || COUNT_WIN;
export function countedAt(t) { let k = 0; for (const [a, b] of COUNTED) { if (t < a - 0.6 || t > b + 0.6) continue; k = max(k, smooth((t - a + 0.5) / 0.5) * (1 - smooth((t - b + 0.1) / 0.5))); } return k; }
export const LIFE_MIN = 0.4;
/** 1 outside the counted lines, 0.4 (slow idle) inside them, eased over 0.5 s */
export const lifeScale = (t) => 1 - (1 - LIFE_MIN) * countedAt(t);
const LC = [0]; for (let i = 1; i <= 7200; i++) LC.push(LC[i - 1] + 0.05 * lifeScale((i - 0.5) * 0.05));
/** the integral of lifeScale: workers' loops run on this clock, so a job slows to 40 % during a counted line and is still a pure function of t */
export const lifeClock = (t) => { const f = clamp(t / 0.05, 0, 7199.999); const i = floor(f); return lerp(LC[i], LC[i + 1], f - i) + (t > 360 ? t - 360 : 0); };

// ============================================================================ merged static geometry
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
export class Parts {
  constructor() { this.g = []; }
  put(geo, color, pos, rot, scl) {
    _e.set(rot?.[0] || 0, rot?.[1] || 0, rot?.[2] || 0); _q.setFromEuler(_e); _p.set(...(pos || [0, 0, 0])); _s.set(...(scl || [1, 1, 1])); _m.compose(_p, _q, _s); geo.applyMatrix4(_m);
    if (geo.attributes.uv) geo.deleteAttribute('uv'); const n = geo.attributes.position.count; const col = new Float32Array(n * 3); _c.set(color); for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') geo.deleteAttribute(k); this.g.push(geo.index ? geo.toNonIndexed() : geo); return this;
  }
  box(color, w, h, d, pos, rot) { return this.put(new THREE.BoxGeometry(w, h, d), color, pos, rot); }
  rbox(color, w, h, d, r, pos, rot) { return this.put(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), color, pos, rot); }
  cyl(color, rt, rb, h, pos, rot, seg = 16, scl) { return this.put(new THREE.CylinderGeometry(rt, rb, h, seg, 1), color, pos, rot, scl); }
  sph(color, r, pos, scl, rot) { const d = r > 0.14 ? [24, 16] : r > 0.05 ? [16, 12] : [10, 8]; return this.put(new THREE.SphereGeometry(r, d[0], d[1]), color, pos, rot, scl); }
  cone(color, r, h, pos, rot, seg = 16, scl) { return this.put(new THREE.ConeGeometry(r, h, seg, 1), color, pos, rot, scl); }
  tor(color, R, tube, pos, rot, arc = TAU, scl) { return this.put(new THREE.TorusGeometry(R, tube, 8, arc < 6 ? 16 : 28, arc), color, pos, rot, scl); }
  link(color, r, a, b) { const A = V3(...a), B = V3(...b); const d = B.clone().sub(A); const len = d.length(); if (len < 1e-6) return this; const g = new THREE.CapsuleGeometry(r, max(1e-3, len), 4, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); const mid = A.add(B).multiplyScalar(0.5); return this.put(g, color, [mid.x, mid.y, mid.z]); }
  geo() { if (!this.g.length) this.box('#ffffff', 0.001, 0.001, 0.001); const g = mergeGeometries(this.g, false); this.g.length = 0; return g; }
  mesh(mat, shadow = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; return m; }
}
const _ru = new THREE.Vector3();
/** a unit-height cylinder mesh (axis y) that setRod stretches between two points */
export const rodMesh = (color, r, seg = 8) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, seg), new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0 })); m.castShadow = true; return m; };
export const setRod = (m, a, b) => { _ru.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = _ru.length(); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, max(l, 1e-4), 1); if (l > 1e-6) m.quaternion.setFromUnitVectors(UP, _ru.multiplyScalar(1 / l)); };
export const std = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, ...o });
export const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => max(0, min(255, Math.round(v * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };

// ============================================================================ Trace: arc-length path of any position function
export class Trace {
  constructor(fn, t0, t1, dt = 0.05) {
    this.t0 = t0; this.t1 = t1; this.dt = dt; const n = this.n = Math.ceil((t1 - t0) / dt); this.X = []; this.Z = []; this.S = [0];
    for (let i = 0; i <= n; i++) { const p = fn(min(t1, t0 + i * dt)); this.X.push(p[0]); this.Z.push(p[1]); if (i) this.S.push(this.S[i - 1] + hypot(p[0] - this.X[i - 1], p[1] - this.Z[i - 1])); }
    this.total = this.S[n]; let a = 0; while (a < n && this.S[a] < 0.05) a++; let b = n; while (b > 0 && this.S[b] > this.total - 0.05) b--;
    const tn = (i0, i1) => { const dx = this.X[i1] - this.X[i0], dz = this.Z[i1] - this.Z[i0]; const l = hypot(dx, dz); return l < 1e-6 ? [0, 1] : [dx / l, dz / l]; };
    this.tan0 = tn(0, a); this.tan1 = tn(b, n);
  }
  sAt(t) { const f = clamp((t - this.t0) / this.dt, 0, this.n); const i = min(this.n - 1, floor(f)); return lerp(this.S[i], this.S[i + 1], f - i); }
  pos(s) {
    const n = this.n; if (s <= 0) return [this.X[0] + this.tan0[0] * s, this.Z[0] + this.tan0[1] * s]; if (s >= this.total) return [this.X[n] + this.tan1[0] * (s - this.total), this.Z[n] + this.tan1[1] * (s - this.total)];
    let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.S[m] <= s) lo = m; else hi = m; } const k = (s - this.S[lo]) / ((this.S[hi] - this.S[lo]) || 1); return [lerp(this.X[lo], this.X[hi], k), lerp(this.Z[lo], this.Z[hi], k)];
  }
  /** { x, z, h, tx, tz } at arc length s; heading from +-0.4 m (so corners are rounded) */
  at(s) { const c = this.pos(s), a = this.pos(s - 0.4), b = this.pos(s + 0.4); let dx = b[0] - a[0], dz = b[1] - a[1]; const l = hypot(dx, dz); if (l < 1e-6) { dx = this.tan1[0]; dz = this.tan1[1]; } else { dx /= l; dz /= l; } return { x: c[0], z: c[1], h: atan2(dx, dz), tx: dx, tz: dz }; }
  speed(t) { return (this.sAt(t + 0.15) - this.sAt(t - 0.15)) / 0.3; }
}
/** walk state at t from a Trace: arc length, speed, position, path heading, walk weight wk (0 still .. 1 walking) */
export function walkAt(tr, t) { const s = tr.sAt(t), sp = tr.speed(t), q = tr.at(s); return { s, speed: sp, x: q.x, z: q.z, h: q.h, wk: smooth(sp / 0.14) }; }

/** planted-foot gait: foot i stands on the path at s + off(phase), off falls by exactly the distance the body travels during stance (foot slip 0 in stance). out = [{x,y,z,yaw,pitch}, ...] */
export function gaitFeet(H, hx, tr, s, wk, still, out, stepK = 1) {
  const step = 0.3 * H * 0.9 * stepK, C = 2 * step, beta = 0.62, a = beta * C / 2, lift = 0.05 * H * 1.0;
  const still_ = (i) => { const sd = i === 0 ? 1 : -1; const f = still; return { x: f.x + sd * hx * cos(f.yaw) * 1.05, z: f.z - sd * hx * sin(f.yaw) * 1.05, yaw: f.yaw + sd * 0.1 }; };
  const info = [];
  for (let i = 0; i < 2; i++) {
    const ph = frac(s / C + (i ? 0.5 : 0)); let off, ly = 0, pit;
    if (ph < beta) { const u = ph / beta; off = a * (1 - 2 * u); pit = lerp(-0.12, 0.22, smooth((u - 0.5) * 2)); }
    else { const u = (ph - beta) / (1 - beta); off = -a + 2 * a * smooth(u); ly = lift * sin(PI * u) * (0.6 + 0.4 * sin(PI * u)); pit = lerp(0.22, -0.12, smooth(u)); }
    info.push({ off, ly, pit });
  }
  for (let i = 0; i < 2; i++) {
    const { off, ly, pit } = info[i]; const q = tr.at(s + off); const sd = i === 0 ? 1 : -1; const gx = q.x + sd * hx * cos(q.h) * 1.0, gz = q.z - sd * hx * sin(q.h) * 1.0;
    const st = still_(i); const w = wk; const o = out[i]; o.x = lerp(st.x, gx, w); o.z = lerp(st.z, gz, w); o.yaw = lerpAng(st.yaw, q.h, w); o.y = groundY(o.x, o.z) + ly * w + 0.04 * H * max(0, pit * w) / 0.3; o.pitch = pit * w;
  }
  return info;
}
export const newFeet = () => [{ x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }];
/** arm swing -1..1 for hand i from the gait info: the arm opposite the leg that is forward (forward bias, never behind the shoulder line) */
export const armSwing = (info, i) => { const o = info[1 - i].off; return clamp(o / 0.2, -1, 1); };

// ============================================================================ the head: ellipsoids, hats generated from them, fit report
export const sk3 = (o) => o.skull || [1.03, 0.99, 1.0];
export const zSkull = (P, o, x, y) => { const s = sk3(o), hr = P.hr; const a = (x / (hr * s[0])) ** 2 + (y / (hr * s[1])) ** 2; return hr * s[2] * sqrt(max(0.04, 1 - a)); };
/** the hair cap ellipsoid (same numbers as the v1 hair cap) and the skull ellipsoid and the fitted envelope a hat sits on */
export function headEll(P, c) {
  const hr = P.hr, hy = P.headC, sk = sk3(c);
  const skull = { c: [0, hy, 0], r: [hr * sk[0], hr * sk[1], hr * sk[2]] };
  const hair = { c: [0, hy + 0.06 * hr, -0.13 * hr], r: [hr * 1.04 * 1.02 * sk[0], hr * 1.04 * 0.98 * sk[1], hr * 1.04 * sk[2]] };
  const env = { c: [0, hy + 0.04 * hr, -0.07 * hr], r: [hr * 1.08 * sk[0], hr * 1.06 * sk[1], hr * 1.12 * sk[2]] };
  return { skull, hair, env, hy, hr, sk };
}
/** dome shell on an ellipsoid (scaled by `up`), from the pole down to the rim height rimY(phi) (world model y); phi 0 = front (+z) */
export function domeGeo(ell, up, rimY, nPhi = 40, nV = 12) {
  const pos = [], idx = []; const E0 = PI / 2; const r = ell.r.map((v) => v * up);
  for (let j = 0; j <= nV; j++) for (let i = 0; i < nPhi; i++) {
    const phi = i / nPhi * TAU; const Er = Math.asin(clamp((rimY(phi) - ell.c[1]) / r[1], -0.99, 0.99)); const E = E0 + (Er - E0) * (j / nV);
    pos.push(ell.c[0] + r[0] * cos(E) * sin(phi), ell.c[1] + r[1] * sin(E), ell.c[2] + r[2] * cos(E) * cos(phi));
  }
  for (let j = 0; j < nV; j++) for (let i = 0; i < nPhi; i++) { const a = j * nPhi + i, b = j * nPhi + (i + 1) % nPhi, c = (j + 1) * nPhi + i, d = (j + 1) * nPhi + (i + 1) % nPhi; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a point on the ellipsoid (scaled by up) at azimuth phi (0 = front) and absolute height y; with its outward normal */
export function ellPt(ell, up, phi, y) {
  const r = ell.r.map((v) => v * up); const E = Math.asin(clamp((y - ell.c[1]) / r[1], -0.999, 0.999)); const x = r[0] * cos(E) * sin(phi), yy = r[1] * sin(E), z = r[2] * cos(E) * cos(phi);
  const n = [x / r[0] ** 2, yy / r[1] ** 2, z / r[2] ** 2]; const l = hypot(...n); return { p: [ell.c[0] + x, ell.c[1] + yy, ell.c[2] + z], n: [n[0] / l, n[1] / l, n[2] / l] };
}
/** add a coloured dome shell to the figure's Skin */
export function skinDome(S, bone, color, ell, up, rimY, nPhi, nV) { const g = domeGeo(ell, up, rimY, nPhi, nV); S.put(g, bone, color); }
/** fit report on the 24 rays of the cast fit gate: gap between the inner surface of the hat (ellipsoid x up) and the head (skull + hair) */
export function fitOf(hd, up) { const gaps = []; const hc = [0, hd.hy, 0]; for (const el of [40, 58, 76]) for (let k = 0; k < 8; k++) { const az = k * PI / 4 + 0.2, e = el * PI / 180; const d = [sin(az) * cos(e), sin(e), cos(az) * cos(e)]; const th = max(rayEll(hd.skull, hc, d), rayEll(hd.hair, hc, d)); const inner = { c: hd.env.c, r: hd.env.r.map((v) => v * up) }; gaps.push(rayEll(inner, hc, d) - th); } return { min: min(...gaps), max: max(...gaps), n: gaps.length }; }
/** a tube of links along the ellipsoid (headbands, hat brims, scarf edge): phi0..phi1 at height yFn(phi), offset off from the surface */
export function bandLinks(S, bone, color, r, ell, up, yFn, off, phi0, phi1, n) { let prev = null; for (let i = 0; i <= n; i++) { const phi = lerp(phi0, phi1, i / n); const q = ellPt(ell, up, phi, yFn(phi)); const pt = [q.p[0] + q.n[0] * off, q.p[1] + q.n[1] * off, q.p[2] + q.n[2] * off]; if (prev) S.link(bone, color, r, prev, pt); prev = pt; } }

// ============================================================================ Person: a Figure2 with a plain pose description
const _a = V3(), _b = V3(), _c2 = V3(), _f = V3(), _mid = V3();
export class Person {
  constructor(id, spec, build, o = {}) {
    this.id = id; this.name = spec.name; this.kind = o.kind || 'villager'; this.H = spec.H; this.fig = new Figure2(spec, build); this.P = this.fig.P; this.group = this.fig.group; this.p = makePose(); this.feet = newFeet(); this.vis = true; this.fit = this.fig.S.fit || null; this.fig.S.fit = null;
    this.hands = [V3(), V3()]; this.headW = V3(); this.headF = V3(0, 0, 1); this.palmC = [V3(), V3()]; this.palmN = [V3(0, 0, 1), V3(0, 0, 1)]; this.minHandF = 9; this.attach = []; this.group.name = id;
  }
  /** o: { x, z, y?, yaw, feet[2] (world sole targets), hands[2]: null | { l, y, f } (body frame: left+, up from the ground, forward) | { w: [x,y,z] }, palm[2], pole[2], legPole[2],
   *        lean, tPitch, tYaw, hYaw, hPitch, hipDy, smile, open, blink, gx, gy } */
  pose(o) {
    const f = this.fig, P = this.P, p = this.p, H = this.H; const y0 = o.y ?? groundY(o.x, o.z);
    p.x = o.x; p.y = y0; p.z = o.z; p.yaw = o.yaw; p.hipDy = o.hipDy || 0; p.lean = o.lean || 0; p.roll = o.roll || 0; p.pYaw = o.pYaw || 0; p.tPitch = o.tPitch || 0; p.tRoll = o.tRoll || 0; p.tYaw = o.tYaw || 0; p.hYaw = o.hYaw || 0; p.hPitch = o.hPitch || 0; p.hRoll = o.hRoll || 0;
    p.smile = o.smile ?? 0.55; p.open = o.open || 0; p.blink = o.blink || 0; p.gx = o.gx || 0; p.gy = o.gy || 0;
    for (let i = 0; i < 2; i++) { const s = o.feet[i], d = p.foot[i]; d.x = s.x; d.y = s.y; d.z = s.z; d.yaw = s.yaw; d.pitch = s.pitch || 0; p.legPole[i] = o.legPole?.[i] || null; }
    f.body(p);
    const sp = f.b.spine.matrixWorld; _f.setFromMatrixColumn(sp, 2).normalize(); const shL = _a.setFromMatrixPosition(f.b.shL.matrixWorld), shR = _b.setFromMatrixPosition(f.b.shR.matrixWorld); _mid.copy(shL).add(shR).multiplyScalar(0.5);
    const cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
    for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? 1 : -1; const sh = i === 0 ? shL : shR; const s = o.hands?.[i]; const h = p.hand[i]; let wx, wy, wz;
      if (s && s.w) { wx = s.w[0]; wy = s.w[1]; wz = s.w[2]; }
      else { const l = s ? s.l : sd * (P.sx + 0.04 * H), ff = s ? s.f : 0.05 * H; wx = o.x + l * cy + ff * sy; wy = y0 + (s ? s.y : P.shY - P.AL * 0.9); wz = o.z - l * sy + ff * cy; }
      // guard: the hand centre stays in front of the shoulder line (torso frame) and within 0.95 of the arm length
      if (!o.noGuard) { const dd = (wx - _mid.x) * _f.x + (wy - _mid.y) * _f.y + (wz - _mid.z) * _f.z; const need = 0.035 * H; if (dd < need) { wx += _f.x * (need - dd); wy += _f.y * (need - dd); wz += _f.z * (need - dd); } }
      let dx = wx - sh.x, dy = wy - sh.y, dz = wz - sh.z; const dl = hypot(dx, dy, dz), mx = 0.95 * P.AL; if (dl > mx) { const k = mx / dl; wx = sh.x + dx * k; wy = sh.y + dy * k; wz = sh.z + dz * k; }
      h.x = wx; h.y = wy; h.z = wz; p.armPole[i] = o.pole?.[i] || null; p.palm[i] = o.palm?.[i] || null;
    }
    f.limbs(p);
    for (let i = 0; i < 2; i++) { this.hands[i].copy(f.hand[i]); this.palmC[i].copy(f.palmC[i]); this.palmN[i].copy(f.palmN[i]); }
    f.headToWorld(0, P.headC, 0, this.headW); this.headF.copy(f.headFwd);
    // measured: the lowest "hand forward of the shoulder line" this frame (torso frame, in metres / H)
    let mn = 9; for (let i = 0; i < 2; i++) { const d = (this.hands[i].x - _mid.x) * _f.x + (this.hands[i].y - _mid.y) * _f.y + (this.hands[i].z - _mid.z) * _f.z; mn = min(mn, d / H); } this.minHandF = mn;
    this.shMid = _mid; this.fwdT = _f;
  }
  worldPoint(x, ym, z, out) { return this.fig.toWorld(x, ym, z, out); }
  setVisible(v) { this.vis = v; this.group.visible = v; }
}
/** body frame -> world for a root (x, z, yaw): l = left (+), f = forward */
export const bw = (x, z, yaw, l, y, f) => [x + l * cos(yaw) + f * sin(yaw), y, z - l * sin(yaw) + f * cos(yaw)];
/** deterministic blink 0..1 (period about 3.2-4.6 s, 0.16 s long) */
export const blinkAt = (t, id) => { const per = 3.1 + hash(id, 1) * 1.6, ph = hash(id, 2) * per; const u = ((t + ph) % per); return u < 0.16 ? sin(PI * u / 0.16) : 0; };
/** idle head and eye wandering (angles in angle space, slow): { hYaw, hPitch, gx, gy } scaled by `k` */
export const idleLook = (tau, id, k = 1) => { const a = hash(id, 3) * 6.28, b = hash(id, 4) * 6.28; const hy = (0.34 * sin(tau * 0.27 + a) + 0.16 * sin(tau * 0.71 + b)) * k; return { hYaw: hy, hPitch: 0.05 * sin(tau * 0.31 + b) * k, gx: clamp(hy * 1.4, -0.7, 0.7), gy: 0.12 * sin(tau * 0.4 + a) * k }; };
/** smooth head turn toward a world point: yaw relative to the body, in angle space */
export const yawTo = (px, pz, tx, tz, bodyYaw) => wrapPi(atan2(tx - px, tz - pz) - bodyYaw);
export const stillFeet = (P, H, x, z, yaw, out) => { for (let i = 0; i < 2; i++) { const sd = i === 0 ? 1 : -1; const o = out[i]; o.x = x + sd * P.hx * 1.05 * cos(yaw); o.z = z - sd * P.hx * 1.05 * sin(yaw); o.y = groundY(o.x, o.z); o.yaw = yaw + sd * 0.1; o.pitch = 0; } return out; };
export { Figure2, makePose, bodyMat };

// ============================================================================ shared choreography helpers
const D2R = PI / 180;
/** facing keys [[t, yaw, minSeconds?]] -> yaw(t): turns toward each key at <= 110 deg/s in angle space (like TwelveNav2.Walk.heading) */
export const faceFn = (keys) => { const K = keys.slice().sort((a, b) => a[0] - b[0]); return (t) => { let h = K[0][1]; for (let i = 1; i < K.length; i++) { const [tk, hk, dur = 0] = K[i]; if (t < tk) break; const d = wrapPi(hk - h); const need = max(dur, abs(d) / (110 * D2R), 0.3); h = h + d * smooth((t - tk) / need); } return h; }; };
/** position function of waypoint rows [[t, x, z]] (piecewise linear, still before/after) -> t => [x, z] */
export const posFn = (W) => (t) => { const r = D.wayAt(W, t, 0); return [r.p[0], r.p[2]]; };
/** facing keys for a waypoint list: before every moving leg turn to its heading (0.9 s ahead), plus extra keys */
export function autoFace(W, yaw0, extra = []) { const keys = [[-1, yaw0]]; for (let i = 0; i + 1 < W.length; i++) { const a = W[i], b = W[i + 1]; if (hypot(b[1] - a[1], b[2] - a[2]) > 0.05) keys.push([a[0] - 0.9, atan2(b[1] - a[1], b[2] - a[2])]); } return faceFn([...keys, ...extra]); }
export const hs = (P, side, a, b, c) => ({ l: side * (P.sx + a), y: P.shY + b, f: c }); // hand relative to the shoulder: a outward, b up, c forward
export const mixH = (a, b, k) => (a && b ? { l: lerp(a.l, b.l, k), y: lerp(a.y, b.y, k), f: lerp(a.f, b.f, k) } : k < 0.5 ? a : b);
/** default free-arm hands with a forward-biased swing (never behind the shoulder line): info = gaitFeet() result, wk = walk weight */
export function freeHands(P, H, info, wk, side) { const sw = info ? armSwing(info, side === 1 ? 0 : 1) : 0; return { l: side * (P.sx + 0.035 * H), y: P.shY - P.AL * 0.9, f: 0.05 * H + 0.045 * H * sw * wk }; }
/** body pose pieces for a walking person: hip bob, small twist */
export function gaitBody(H, s, wk, step = 0.3 * H * 0.9) { const C = 2 * step; const ph = s / C * TAU; return { hipDy: -0.012 * H * wk * Math.abs(sin(ph)), pYaw: 0.06 * sin(ph) * wk, tYaw: -0.05 * sin(ph) * wk }; }
export const tAt = (a, t) => t - a;
export const smoothstep = smooth;
export { D2R, D };
