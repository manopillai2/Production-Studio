// Episode 51 "The Twelve Days of Christmas": the CROWD module = group 8 eight maids a-milking, group 9 nine ladies dancing, group 10 ten lords a-leaping.
// Every person is ONE skinned toy mesh (vertex colours, rigid weights) + one blinking eyes mesh, driven by a small rig with two-bone IK:
// feet are planted in world space (stance foot slip 0 by construction), hands reach real targets (the cow's udder, a neighbour's hand).
// All animation is a PURE FUNCTION OF SONG TIME t (no state, no Math.random at runtime). Opt-in: only the Twelve stage imports this file.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cowPose } from './TwelveAnimals.js';
import { PERIOD, PHASE, beat, nearestBeat, clamp, smooth, lerp, ramp, D2R, MARKS, APPEAR, GIFT, PARTRIDGE_LINE, VERSE_START, groundY, G3 } from './TwelveData.js';

const { PI, sin, cos, sqrt, abs, min, max, atan2, floor, acos } = Math;
const TAU = PI * 2;
const frac = (x) => x - floor(x);
const ease = smooth;
const wrapPi = (a) => { a %= TAU; if (a > PI) a -= TAU; if (a < -PI) a += TAU; return a; };

/** build-lead tunables (arrival path lengths in metres; the ENTER data says 5 m but adult walking must stay <= 0.7-0.8 m/s inside the time the song gives) */
export const CROWD_TUNING = { appear: { 8: 123.98, 9: 150.64, 10: 180.12 }, walkKMaid: 0.37, walkKLady: 0.5, maidSeatAt: 125.8, ladyWalkEnd: 153.3, lordLeapLen: 0.95, lordLeaps: 2, lordHopBeat: 299 };

// ---------------------------------------------------------------- the guarded import of the cows' contact points (ANIMALS agent)
const cowPoseFn = cowPose; const cowVerN = 0; const cowLoad = Promise.resolve();
const cowFallback = (i) => { const c = MARKS[8][i].cow; return { udder: [c[0] + 0.09, c[1] + 0.24, c[2] - 0.18], head: [c[0], c[1] + 0.75, c[2] + 0.7], nose: [c[0], c[1] + 0.6, c[2] + 0.95] }; };
function cowAt(i, t, ctx) { const f = ctx?.cowPose || cowPoseFn; if (f) { try { const r = f(i, t); if (r?.udder) return r; } catch (e) { /* fall through */ } } return cowFallback(i); }

// ---------------------------------------------------------------- tiny helpers
const colCache = new Map();
const col = (hex) => { let c = colCache.get(hex); if (!c) { c = new THREE.Color(hex); colCache.set(hex, c); } return c; };
function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash2 = (a, b) => { const r = rng(a * 977 + b * 131 + 17); r(); return r(); };
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
const MAT_SOFT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
const MILK = new THREE.MeshStandardMaterial({ color: '#fbfbff', roughness: 0.35, metalness: 0 });
const BONE_NAMES = ['S', 'pel', 'tor', 'head', 'shL', 'shR', 'elL', 'elR', 'thL', 'thR', 'knL', 'knR', 'skirt', 'cape', 'hair'];
const BI = Object.fromEntries(BONE_NAMES.map((n, i) => [n, i]));

// ---------------------------------------------------------------- geometry kit (everything is built in REST pose rig space: feet y=0, facing +z)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function finish(geo, bone, color) {
  geo.deleteAttribute('uv'); if (geo.index) geo = geo.toNonIndexed(); const n = geo.attributes.position.count;
  if (color) { const c = col(color); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  if (bone != null) { const si = new Uint16Array(n * 4); const sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = bone; sw[i * 4] = 1; } geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
  return geo;
}
class Parts {
  constructor(skinned = true, hy = 0) { this.list = []; this.skinned = skinned; this.hy = hy; }
  add(geo, bone, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
    _p.set(pos[0], pos[1] + (bone === 'head' || bone === 'hair' ? this.hy : 0), pos[2]); _e.set(rot[0], rot[1], rot[2]); _q.setFromEuler(_e); _s.set(scl[0], scl[1], scl[2]); _m.compose(_p, _q, _s); geo.applyMatrix4(_m);
    this.list.push(finish(geo, this.skinned ? BI[bone] : null, color)); return this;
  }
  raw(geo, bone) { this.list.push(finish(geo, this.skinned ? BI[bone] : null, null)); return this; }
  ball(bone, color, r, pos, scl = [1, 1, 1], rot = [0, 0, 0], seg = 0) { const sg = seg || (r < 0.03 ? 6 : r < 0.06 ? 8 : r < 0.1 ? 10 : 14); return this.add(new THREE.SphereGeometry(r, sg, Math.max(5, Math.round(sg * 0.7))), bone, color, pos, rot, scl); }
  cyl(bone, color, r1, r2, h, pos, rot = [0, 0, 0], seg = 14, scl = [1, 1, 1]) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), bone, color, pos, rot, scl); }
  cone(bone, color, r, h, pos, rot = [0, 0, 0], seg = 14, scl = [1, 1, 1]) { return this.add(new THREE.ConeGeometry(r, h, seg), bone, color, pos, rot, scl); }
  cap(bone, color, r, len, pos, rot = [0, 0, 0], scl = [1, 1, 1]) { return this.add(new THREE.CapsuleGeometry(r, len, 4, 10), bone, color, pos, rot, scl); }
  tor(bone, color, R, r, pos, rot = [0, 0, 0], arc = TAU, scl = [1, 1, 1]) { return this.add(new THREE.TorusGeometry(R, r, 7, 20, arc), bone, color, pos, rot, scl); }
  lathe(bone, color, pts, pos = [0, 0, 0], seg = 22, rot = [0, 0, 0], scl = [1, 1, 1]) { const q = pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts; return this.add(new THREE.LatheGeometry(q.map(([r, y]) => new THREE.Vector2(r, y)), seg), bone, color, pos, rot, scl); }
  merge() { return mergeGeometries(this.list, false); }
}
const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.3); s.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5); return s; })();
/** flat-coloured patch (gingham checks) wrapped on a surface: f(u,v)->[x,y,z], cells nu x nv, colour(iu,iv) */
function patch(f, nu, nv, colorFn) {
  const pos = [], colr = [];
  for (let iu = 0; iu < nu; iu++) for (let iv = 0; iv < nv; iv++) {
    const c = col(colorFn(iu, iv)); const A = f(iu / nu, iv / nv), B = f((iu + 1) / nu, iv / nv), C = f((iu + 1) / nu, (iv + 1) / nv), D = f(iu / nu, (iv + 1) / nv);
    for (const P of [A, B, C, A, C, D]) { pos.push(...P); colr.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- the person: dimensions, faces, hair, hats, clothes
const SKIN = ['#ffdcc0', '#f5c4a0', '#e4a979', '#c68a62', '#9c6a48', '#7b5037'];
const FACES = [
  { eye: 0.040, ex: 0.056, iris: '#3a2a1c', brow: 'soft', lash: false, frk: false, gls: false, mw: 0.05, nose: 1.0 },
  { eye: 0.045, ex: 0.059, iris: '#2d5f94', brow: 'none', lash: true, frk: true, gls: false, mw: 0.055, nose: 0.8 },
  { eye: 0.036, ex: 0.052, iris: '#2f7040', brow: 'arch', lash: false, frk: false, gls: true, mw: 0.045, nose: 1.15 },
  { eye: 0.043, ex: 0.057, iris: '#5a3a20', brow: 'thick', lash: false, frk: true, gls: false, mw: 0.058, nose: 1.0 },
  { eye: 0.038, ex: 0.050, iris: '#25252a', brow: 'soft', lash: true, frk: false, gls: false, mw: 0.048, nose: 0.9 },
  { eye: 0.047, ex: 0.063, iris: '#7a4a2e', brow: 'arch', lash: false, frk: false, gls: false, mw: 0.052, nose: 1.1 },
];
function dimsOf(H, b, ak = 1) {
  return { H, b, hipY: 0.40 * H, shRel: 0.235 * H, sx: (0.09 * b + 0.04) * H, hw: 0.07 * H * (0.8 + 0.2 * b), L1a: 0.168 * H * ak, L2a: 0.158 * H * ak, L1l: 0.185 * H, L2l: 0.175 * H, ankleH: 0.065 * H, headPivY: 0.745 * H, headC: 0.095 * H, R: 0.16 * H };
}
const BUILD_CAT = (b) => (b < 0.93 ? 'thin' : b > 1.08 ? 'round' : 'normal');
const HEIGHT_BIN = (h) => (h < 1.245 ? 'S' : h < 1.28 ? 'M' : 'T');

/** the face: head-local coordinates, origin at the head pivot; head centre at (0, D.headC, 0). Returns { skinParts: Parts (merged into the skinned mesh), eyes: BufferGeometry about the eye line } */
function buildFace(P, D, spec, F) {
  const { H, R, headC } = D; const sk = spec.skin;
  const z = (x, y) => sqrt(max(1e-6, R * R - x * x - (y - headC) * (y - headC)));
  P.ball('head', sk, R, [0, headC, 0], [1, 0.97, 0.99], [0, 0, 0], 20);
  for (const s of [-1, 1]) P.ball('head', sk, 0.04 * H, [s * R * 0.97, headC - 0.005 * H, -0.01 * H], [0.5, 1, 0.8]); // ears
  P.ball('head', sk, 0.032 * H * F.nose, [0, headC - 0.03 * H, z(0, headC - 0.03 * H) + 0.003 * H], [1, 0.9, 0.9]); // nose
  const my = headC - 0.075 * H; // closed smile
  P.tor('head', '#8a2f30', F.mw * H, 0.0075 * H, [0, my + F.mw * H * 0.55, z(0, my) + 0.004 * H], [0, 0, PI * 1.12], PI * 0.76);
  for (const s of [-1, 1]) P.ball('head', '#ff8f9c', 0.034 * H, [s * 0.108 * H, headC - 0.048 * H, z(0.108 * H, headC - 0.048 * H) - 0.002 * H], [1, 0.72, 0.28], [0, -s * 0.5, 0]);
  const ey = headC + 0.014 * H;
  if (F.brow !== 'none') for (const s of [-1, 1]) { const th = F.brow === 'thick' ? 0.0085 : 0.0058; const by = ey + F.eye * H + 0.022 * H; P.cap('head', spec.hair, th * H, 0.034 * H, [s * F.ex * H, by, z(F.ex * H, by) + 0.002 * H], [0, 0, PI / 2 + s * (F.brow === 'arch' ? 0.28 : 0.1)]); }
  if (F.frk) for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1; const dx = 0.07 + (i % 3) * 0.018, dy = -0.026 - ((i * 7) % 3) * 0.008; P.ball('head', '#b07a56', 0.0055 * H, [s * dx * H, headC + dy * H, z(dx * H, headC + dy * H)], [1, 1, 0.5]); }
  if (F.gls) { for (const s of [-1, 1]) P.tor('head', '#2a2a36', F.eye * H * 1.55, 0.0048 * H, [s * F.ex * H, ey, z(F.ex * H, ey) + 0.012 * H]); P.cyl('head', '#2a2a36', 0.0042 * H, 0.0042 * H, 0.03 * H, [0, ey + 0.004 * H, z(0, ey) + 0.016 * H], [0, 0, PI / 2], 6); }
  // eyes: their own mesh (blinks by scaling y about the eye line)
  const E = new Parts(false, 0); const r = F.eye * H;
  for (const s of [-1, 1]) {
    const zz = z(F.ex * H, ey) - r * 0.28; const ox = s * F.ex * H;
    E.ball(null, '#ffffff', r, [ox, 0, zz], [1, 1.12, 0.62], [0, 0, 0], 12);
    E.ball(null, spec.iris || F.iris, r * 0.68, [ox - s * r * 0.04, -r * 0.03, zz + r * 0.34], [1, 1.1, 0.5], [0, 0, 0], 12);
    E.ball(null, '#0b0b10', r * 0.4, [ox - s * r * 0.04, -r * 0.03, zz + r * 0.5], [1, 1.1, 0.4], [0, 0, 0], 10);
    E.ball(null, '#ffffff', r * 0.17, [ox + s * r * 0.2, r * 0.2, zz + r * 0.62], [1, 1, 0.5], [0, 0, 0], 8);
    if (F.lash) for (let k = 0; k < 3; k++) E.cap(null, '#2a1c1a', r * 0.07, r * 0.4, [ox + s * (-0.5 + k * 0.5) * r * 0.9 + s * r * 0.25, r * 1.05, zz + r * 0.2], [0.3, 0, s * (0.9 - k * 0.9) + PI / 2 * 0 + (k - 1) * -0.5 * s]);
  }
  return { eyeGeo: E.merge(), eyeY: ey };
}

/** hair and hats (head-local coordinates; origin at the head pivot) */
function buildHair(P, D, spec) {
  const { H, R, headC } = D; const hc = spec.hair; const style = spec.hairStyle; const top = headC;
  const cap = (sc = [1.02, 0.9, 1.03], dy = 0.025, dz = -0.025) => P.ball('head', hc, R * 1.04, [0, top + dy * H, dz * H], sc, [0, 0, 0], 16);
  const fringe = () => { for (let i = -3; i <= 3; i++) P.ball('head', hc, 0.048 * H, [i * 0.04 * H, top + 0.1 * H - abs(i) * 0.006 * H, 0.1 * H], [0.9, 1, 0.8]); };
  switch (style) {
    case 'bob': cap([1.04, 0.92, 1.05]); for (const s of [-1, 1]) P.ball('head', hc, 0.07 * H, [s * 0.145 * H, top - 0.05 * H, -0.02 * H], [0.85, 1.55, 1.1]); P.ball('head', hc, 0.15 * H, [0, top - 0.04 * H, -0.09 * H], [1.05, 1.1, 0.7]); fringe(); break;
    case 'braids': cap(); fringe(); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) P.ball('hair', hc, 0.036 * H, [s * 0.15 * H, top - (0.045 + k * 0.058) * H, -0.03 * H], [1, 1.25, 1]); P.ball('hair', '#e0353a', 0.032 * H, [s * 0.15 * H, top - 0.2 * H, -0.03 * H], [1, 0.8, 1]); } break;
    case 'bun': cap(); fringe(); P.ball('head', hc, 0.07 * H, [0, top + 0.155 * H, -0.05 * H]); P.tor('head', '#ff8fb0', 0.07 * H, 0.012 * H, [0, top + 0.11 * H, -0.045 * H], [PI / 2 - 0.3, 0, 0]); break;
    case 'curls': cap([1.0, 0.85, 1.0], 0.04); for (let i = 0; i < 11; i++) { const a = -2.5 + i * 0.5; P.ball('head', hc, 0.054 * H, [sin(a) * 0.145 * H, top + 0.07 * H - abs(sin(a * 0.9)) * 0.0 * H + cos(a) * 0.05 * H, cos(a) * 0.13 * H - 0.045 * H], [1, 1, 1]); } break;
    case 'pigtails': cap(); fringe(); for (const s of [-1, 1]) { P.ball('hair', hc, 0.058 * H, [s * 0.14 * H, top + 0.1 * H, -0.01 * H]); P.ball('hair', '#ffd34d', 0.026 * H, [s * 0.14 * H, top + 0.075 * H, -0.01 * H]); P.cap('hair', hc, 0.034 * H, 0.1 * H, [s * 0.165 * H, top + 0.02 * H, -0.01 * H], [0, 0, s * 0.2]); } break;
    case 'long': cap([1.04, 0.95, 1.05]); fringe(); P.ball('hair', hc, 0.17 * H, [0, top - 0.1 * H, -0.075 * H], [1.0, 1.9, 0.55]); break;
    case 'ponytail': cap(); fringe(); P.ball('head', '#ff6f90', 0.025 * H, [0.0, top + 0.07 * H, -0.145 * H]); P.cap('hair', hc, 0.045 * H, 0.16 * H, [0, top - 0.02 * H, -0.18 * H], [-0.2, 0, 0]); break;
    case 'bangs': cap([1.03, 0.9, 1.04]); for (let i = -4; i <= 4; i++) P.ball('head', hc, 0.046 * H, [i * 0.032 * H, top + 0.098 * H, 0.098 * H + (4 - abs(i)) * 0.004 * H], [0.8, 1.15, 0.8]); P.ball('head', hc, 0.14 * H, [0, top - 0.02 * H, -0.09 * H], [1.1, 1.1, 0.7]); break;
    case 'afro': for (let i = 0; i < 16; i++) { const a = i * 2.4, e = acos(1 - (i + 0.5) / 8); const rr = 0.14 * H; P.ball('head', hc, 0.06 * H, [sin(e) * cos(a) * rr * 1.15, top + 0.02 * H + cos(e) * rr * 0.95, sin(e) * sin(a) * rr - 0.045 * H], [1, 1, 1]); } P.ball('head', hc, R * 1.12, [0, top + 0.035 * H, -0.045 * H], [1.04, 0.95, 1.0], [0, 0, 0], 14); break;
    case 'short': cap([1.02, 0.86, 1.03], 0.02); fringe(); break;
    case 'wavy': cap([1.05, 0.95, 1.05]); for (let i = 0; i < 7; i++) P.ball('head', hc, 0.05 * H, [(i - 3) * 0.045 * H, top + 0.1 * H + sin(i * 2) * 0.01 * H, 0.1 * H], [1, 0.8, 0.8]); for (const s of [-1, 1]) P.ball('head', hc, 0.06 * H, [s * 0.15 * H, top - 0.06 * H, -0.02 * H], [0.8, 1.5, 1]); break;
    case 'bald': P.ball('head', hc, R * 0.99, [0, top - 0.035 * H, -0.095 * H], [1.0, 0.7, 0.55]); break;
    default: break;
  }
  // bonnets (maids)
  const bn = spec.bonnet; const bc = spec.bonnetColor || '#ffffff'; const tr = spec.bonnetTrim || '#e0535f';
  if (bn === 'frill') { P.ball('head', bc, R * 1.08, [0, top + 0.05 * H, -0.03 * H], [1.0, 0.62, 1.04]); P.tor('head', bc, R * 0.97, 0.026 * H, [0, top + 0.05 * H, 0.0], [PI / 2 - 0.35, 0, 0]); P.ball('head', tr, 0.035 * H, [0, top + 0.145 * H, 0.0]); }
  if (bn === 'kerchief') { P.ball('head', bc, R * 1.05, [0, top + 0.04 * H, -0.035 * H], [1.0, 0.7, 1.04]); P.cone('head', bc, 0.09 * H, 0.22 * H, [0, top - 0.02 * H, -0.19 * H], [PI / 2 + 0.5, 0, 0]); P.ball('head', tr, 0.032 * H, [0, top + 0.03 * H, -0.15 * H]); P.tor('head', tr, R * 0.98, 0.012 * H, [0, top + 0.075 * H, 0.0], [PI / 2 - 0.45, 0, 0]); }
  if (bn === 'straw') { P.cyl('head', '#e9cc78', 0.27 * H, 0.27 * H, 0.016 * H, [0, top + 0.09 * H, 0.0], [0, 0, 0], 22); P.ball('head', '#e9cc78', R * 0.92, [0, top + 0.1 * H, -0.01 * H], [1, 0.62, 1], [0, 0, 0], 14); P.cyl('head', tr, 0.17 * H, 0.17 * H, 0.03 * H, [0, top + 0.115 * H, 0], [0, 0, 0], 20); P.ball('head', tr, 0.04 * H, [0.12 * H, top + 0.14 * H, 0.1 * H], [1.4, 0.8, 0.7]); }
  if (bn === 'puff') { P.ball('head', bc, R * 1.15, [0, top + 0.075 * H, -0.045 * H], [1.05, 0.78, 1.02]); P.tor('head', '#ffffff', R * 0.99, 0.02 * H, [0, top + 0.05 * H, 0.015 * H], [PI / 2 - 0.5, 0, 0]); for (const s of [-1, 1]) P.cap('head', tr, 0.012 * H, 0.14 * H, [s * 0.12 * H, top - 0.1 * H, 0.1 * H], [0, 0, s * 0.2]); }
  if (bn === 'bow') { P.tor('head', tr, R * 0.99, 0.013 * H, [0, top + 0.075 * H, 0.0], [PI / 2 - 0.55, 0, 0]); for (const s of [-1, 1]) P.ball('head', tr, 0.052 * H, [s * 0.065 * H, top + 0.165 * H, 0.0], [1.3, 0.8, 0.55], [0, 0, s * 0.4]); P.ball('head', bc, 0.026 * H, [0, top + 0.16 * H, 0.0]); }
  // flower crown (ladies): ring of small flowers
  if (spec.crown) { const cc = spec.crown; for (let i = 0; i < 11; i++) { const a = -PI * 0.95 + i * (PI * 1.9 / 10); const rr = R * 1.0; const fx = sin(a) * rr, fz = cos(a) * rr * 0.98 - 0.02 * H; P.ball('head', cc[i % cc.length], 0.03 * H, [fx, top + 0.095 * H - 0.02 * H * abs(sin(a)), fz], [1, 0.8, 1]); if (i % 2 === 0) P.ball('head', '#ffe27a', 0.012 * H, [fx * 1.02, top + 0.105 * H - 0.02 * H * abs(sin(a)), fz * 1.0 + 0.005 * H]); else P.ball('head', '#4da35a', 0.018 * H, [fx * 0.98, top + 0.09 * H - 0.02 * H * abs(sin(a)), fz * 0.98], [1.3, 0.6, 0.8]); } }
  // lords: hats
  const hat = spec.hat; const hcol = spec.hatColor || '#c8353b'; const tc = spec.hatTrim || '#ffd34d';
  const yTop = top + 0.115 * H;
  if (hat === 'crown') { P.cyl('head', tc, 0.15 * H, 0.16 * H, 0.06 * H, [0, yTop, 0], [0, 0, 0], 20, [1, 1, 1]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; P.cone('head', tc, 0.032 * H, 0.09 * H, [sin(a) * 0.145 * H, yTop + 0.07 * H, cos(a) * 0.145 * H], [0, 0, 0], 8); P.ball('head', i % 2 ? '#ff4d5e' : '#4da8ff', 0.014 * H, [sin(a) * 0.145 * H, yTop + 0.118 * H, cos(a) * 0.145 * H]); } P.ball('head', hcol, 0.13 * H, [0, yTop + 0.02 * H, 0], [1.0, 0.45, 1.0]); }
  if (hat === 'tallcrown') { P.cyl('head', tc, 0.12 * H, 0.15 * H, 0.14 * H, [0, yTop + 0.03 * H, 0], [0, 0, 0], 20); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; P.cone('head', tc, 0.03 * H, 0.1 * H, [sin(a) * 0.115 * H, yTop + 0.14 * H, cos(a) * 0.115 * H], [0, 0, 0], 8); } P.ball('head', '#ff4d5e', 0.03 * H, [0, yTop + 0.05 * H, 0.15 * H]); P.cyl('head', hcol, 0.115 * H, 0.115 * H, 0.05 * H, [0, yTop + 0.1 * H, 0], [0, 0, 0], 18); }
  if (hat === 'feather') { P.ball('head', hcol, R * 1.0, [0, top + 0.07 * H, -0.01 * H], [1.05, 0.55, 1.08], [0.1, 0, 0], 16); P.cyl('head', hcol, 0.2 * H, 0.2 * H, 0.015 * H, [0, top + 0.055 * H, 0.0], [0.1, 0, 0], 22); for (let k = 0; k < 5; k++) P.ball('head', spec.feather || '#fff', 0.034 * H, [(-0.12 + k * 0.045) * H, top + (0.15 + k * 0.026 - 0.003 * k * k) * H, -0.04 * H], [0.55, 1.3, 0.4], [0, 0, 0.9 - k * 0.12]); }
  if (hat === 'beret') { P.ball('head', hcol, R * 1.12, [-0.02 * H, top + 0.075 * H, 0], [1.06, 0.42, 1.06], [0, 0, 0.18], 16); P.cyl('head', hcol, 0.01 * H, 0.012 * H, 0.04 * H, [0.04 * H, top + 0.145 * H, 0], [0, 0, 0.18], 6); }
  if (hat === 'tophat') { P.cyl('head', '#2b2a3a', 0.19 * H, 0.19 * H, 0.016 * H, [0, yTop - 0.015 * H, 0], [0, 0, 0], 22); P.cyl('head', '#2b2a3a', 0.12 * H, 0.13 * H, 0.2 * H, [0, yTop + 0.09 * H, 0], [0, 0, 0], 20); P.cyl('head', hcol, 0.132 * H, 0.132 * H, 0.04 * H, [0, yTop + 0.03 * H, 0], [0, 0, 0], 20); P.ball('head', tc, 0.025 * H, [0.12 * H, yTop + 0.04 * H, 0.05 * H], [1, 0.7, 0.5]); }
  if (hat === 'floppy') { P.ball('head', hcol, R * 1.02, [0, top + 0.06 * H, 0], [1.0, 0.65, 1.04], [0, 0, 0], 16); P.cone('head', hcol, 0.09 * H, 0.2 * H, [0.1 * H, top + 0.17 * H, -0.04 * H], [0, 0, -1.1], 12); P.ball('head', tc, 0.034 * H, [0.2 * H, top + 0.14 * H, -0.04 * H]); P.tor('head', tc, R * 1.0, 0.014 * H, [0, top + 0.05 * H, 0], [PI / 2 - 0.1, 0, 0]); }
  if (hat === 'circlet') { P.tor('head', tc, R * 1.0, 0.012 * H, [0, top + 0.085 * H, 0.0], [PI / 2 - 0.3, 0, 0]); P.ball('head', '#4da8ff', 0.03 * H, [0, top + 0.085 * H - 0.0, R * 0.97 * cos(0.3) + 0.0], [1, 1.2, 0.6]); }
  if (hat === 'furcap') { P.ball('head', hcol, R * 1.12, [0, top + 0.07 * H, -0.01 * H], [1.08, 0.78, 1.1], [0, 0, 0], 14); P.tor('head', '#f6f2ea', R * 1.0, 0.04 * H, [0, top + 0.03 * H, -0.005 * H], [PI / 2 - 0.1, 0, 0]); P.ball('head', '#f6f2ea', 0.05 * H, [0, top + 0.16 * H, -0.02 * H]); }
  if (hat === 'cone') { P.cone('head', hcol, 0.15 * H, 0.3 * H, [0, top + 0.2 * H, -0.01 * H], [-0.12, 0, 0.0], 16); P.tor('head', tc, 0.14 * H, 0.016 * H, [0, top + 0.07 * H, 0.0], [PI / 2 - 0.1, 0, 0]); P.ball('head', '#ffffff', 0.035 * H, [0, top + 0.35 * H, -0.05 * H]); }
  if (hat === 'tricorne') { P.cyl('head', hcol, 0.22 * H, 0.22 * H, 0.02 * H, [0, top + 0.09 * H, 0], [0, 0, 0], 3, [1, 1, 1]); P.cyl('head', hcol, 0.15 * H, 0.17 * H, 0.1 * H, [0, top + 0.13 * H, 0], [0, 0, 0], 14); P.cyl('head', tc, 0.172 * H, 0.172 * H, 0.015 * H, [0, top + 0.12 * H, 0], [0, 0, 0], 18); P.ball('head', spec.feather || '#fff', 0.03 * H, [0.1 * H, top + 0.19 * H, 0.1 * H], [0.6, 1.4, 0.5], [0, 0, -0.4]); }
  // facial hair
  if (spec.mustache) for (const s of [-1, 1]) P.cap('head', hc, 0.012 * H, 0.05 * H, [s * 0.036 * H, headC - 0.057 * H, sqrt(max(1e-6, R * R - 0.0013 * H * H - (0.057 * H) ** 2)) + 0.008 * H], [0, 0, PI / 2 - s * 0.45]);
  if (spec.beard) P.ball('head', spec.beardColor || hc, R * 0.72, [0, headC - 0.095 * H, 0.04 * H], [1.0, 0.66, 0.85]);
  if (spec.sideburns) for (const s of [-1, 1]) P.ball('head', hc, 0.035 * H, [s * 0.145 * H, headC - 0.03 * H, 0.04 * H], [0.7, 1.5, 0.8]);
}

/** the clothes */
function buildBody(P, D, spec) {
  const { H, b, hipY, shRel, sx, hw, L1a, L2a, L1l, L2l } = D; const sk = spec.skin; const A = spec.dress, B = spec.trim || '#ffffff';
  const kind = spec.kind; const long = kind === 'maid' || kind === 'lady';
  // torso
  P.ball('pel', A, 0.118 * H * b, [0, hipY + 0.0 * H, 0], [1.0, 0.92, 0.9]);
  P.ball('tor', A, 0.126 * H * b, [0, hipY + 0.135 * H, 0], [1.0, 1.1, 0.86]);
  if (spec.belly) P.ball('tor', A, 0.115 * H * spec.belly, [0, hipY + 0.07 * H, 0.04 * H], [1, 1, 0.9]);
  P.cyl('tor', sk, 0.04 * H, 0.045 * H, 0.06 * H, [0, hipY + 0.232 * H, 0], [0, 0, 0], 10);
  // knitted red heart on the chest (every gift wears one)
  const hg = new THREE.ExtrudeGeometry(heartShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 6 }); hg.translate(0, 0, -0.008);
  P.add(hg, 'tor', '#e0243a', [0.062 * H * b, hipY + 0.17 * H, 0.094 * H * b + 0.004 * H], [-0.15, 0.25, 0.0], [0.07 * H, 0.07 * H, 0.07 * H]);
  // arms: sleeve upper, skin forearm (3/4 sleeve for some) and mitten hand; rest pose hangs down from the shoulder
  for (const s of [1, -1]) {
    const sh = [s * sx, hipY + shRel, 0];
    P.ball(s > 0 ? 'shL' : 'shR', spec.sleeve || A, 0.05 * H * (0.8 + 0.2 * b), sh, [1, 1, 1]);
    P.cap(s > 0 ? 'shL' : 'shR', spec.sleeve || A, 0.04 * H * (0.8 + 0.2 * b), L1a * 0.75, [sh[0], sh[1] - L1a * 0.5, 0]);
    const el = [sh[0], sh[1] - L1a, 0]; const eb = s > 0 ? 'elL' : 'elR';
    P.cap(eb, spec.sleeve3 ? (spec.sleeve || A) : sk, 0.034 * H, L2a * 0.55, [el[0], el[1] - L2a * 0.42, 0]);
    P.ball(eb, sk, 0.046 * H, [el[0], el[1] - L2a, 0.0], [1, 1.05, 1]);
    if (spec.cuff) P.cyl(eb, spec.cuff, 0.04 * H, 0.04 * H, 0.02 * H, [el[0], el[1] - L2a * 0.86, 0], [0, 0, 0], 12);
  }
  // legs
  for (const s of [1, -1]) {
    const hp = [s * hw, hipY - 0.01 * H, 0]; const tb = s > 0 ? 'thL' : 'thR', kb = s > 0 ? 'knL' : 'knR'; const kn = [hp[0], hp[1] - L1l, 0]; const an = [kn[0], kn[1] - L2l, 0];
    P.cap(tb, spec.hose || (long ? '#ffffff' : '#f0e8d8'), 0.044 * H * (0.8 + 0.2 * b), L1l * 0.75, [hp[0], hp[1] - L1l * 0.5, 0]);
    P.ball(kb, spec.hose || (long ? '#ffffff' : '#f0e8d8'), 0.045 * H * (0.8 + 0.2 * b), kn);
    P.cap(kb, spec.hose || (long ? '#ffffff' : '#f0e8d8'), 0.04 * H, L2l * 0.7, [kn[0], kn[1] - L2l * 0.5, 0]);
    P.ball(kb, spec.boots, 0.056 * H, [an[0], an[1] - 0.012 * H, an[2] + 0.034 * H], [1, 0.72, 1.55]);
    if (spec.bootCuff) P.cyl(kb, spec.bootCuff, 0.05 * H, 0.05 * H, 0.03 * H, [an[0], an[1] + 0.03 * H, 0], [0, 0, 0], 12);
  }
  // kind specific
  if (kind === 'maid') {
    const hem = 0.17 * H, top = hipY + 0.02 * H; const rw = 0.105 * H * b, rh = 0.255 * H * (0.88 + 0.12 * b);
    const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([lerp(rw, rh, u * (0.6 + 0.4 * u)), lerp(top, hem, u)]); }
    P.lathe('skirt', A, pts, [0, 0, 0], 22);
    P.tor('skirt', spec.hemTrim || '#ffffff', rh * 0.995, 0.012 * H, [0, hem + 0.004 * H, 0], [PI / 2, 0, 0]);
    // gingham apron: skirt part and bib
    const g1 = spec.apron[0], g2 = spec.apron[1];
    const skirtAt = (u, v) => { const th = lerp(-0.95, 0.95, u); const y = lerp(top - 0.005 * H, hem + 0.03 * H, v); const k = (y - top) / (hem - top); const r = lerp(rw, rh, k * (0.6 + 0.4 * k)) + 0.008 * H; return [sin(th) * r, y, cos(th) * r]; };
    P.raw(patch(skirtAt, 8, 8, (iu, iv) => ((iu + iv) % 2 ? g1 : g2)), 'skirt');
    const bibAt = (u, v) => { const x = lerp(-0.05, 0.05, u) * H * b * (1 + v * 0.7); const y = hipY + (0.05 + 0.17 * v) * H; return [x * 1.6, y, 0.108 * H * b + 0.012 * H - v * 0.012 * H]; };
    P.raw(patch(bibAt, 4, 5, (iu, iv) => ((iu + iv) % 2 ? g1 : g2)), 'tor');
    P.tor('tor', g2, 0.12 * H * b, 0.012 * H, [0, hipY + 0.045 * H, 0.0], [PI / 2, 0, 0]);
    P.ball('tor', g1, 0.025 * H, [0, hipY + 0.045 * H, -0.12 * H * b], [1.5, 1, 0.6]); // apron bow behind
    P.ball('tor', '#ffffff', 0.065 * H * b, [0, hipY + 0.215 * H, 0.012 * H], [2.0, 0.28, 1.2]); // collar
  }
  if (kind === 'lady') {
    const hem = 0.15 * H, top = hipY + 0.02 * H; const rw = 0.10 * H * b, rh = 0.31 * H * (0.9 + 0.1 * b);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([lerp(rw, rh, sin(u * PI / 2) ** 1.6), lerp(top, hem, u)]); }
    P.lathe('skirt', A, pts, [0, 0, 0], 26);
    P.tor('skirt', spec.hemTrim || '#ffffff', rh * 0.997, 0.016 * H, [0, hem + 0.004 * H, 0], [PI / 2, 0, 0]);
    P.lathe('skirt', spec.petticoat || '#ffffff', [[rh * 0.9, hem + 0.05 * H], [rh * 1.02, hem - 0.01 * H], [rh * 0.93, hem + 0.012 * H]], [0, 0, 0], 26);
    P.tor('tor', spec.sash || B, 0.116 * H * b, 0.014 * H, [0, hipY + 0.045 * H, 0.0], [PI / 2, 0, 0]);
    P.ball('tor', spec.sash || B, 0.03 * H, [0, hipY + 0.05 * H, -0.12 * H * b], [1.6, 1, 0.6]);
    P.tor('tor', B, 0.062 * H * b, 0.011 * H, [0, hipY + 0.215 * H, 0.0], [PI / 2, 0, 0]); // neckline ring
    for (const s of [-1, 1]) P.ball(s > 0 ? 'shL' : 'shR', A, 0.062 * H, [s * sx, hipY + shRel, 0], [1, 0.8, 1]); // puff sleeve
  }
  if (kind === 'lord') {
    const hem = hipY - 0.1 * H; // tunic skirt flares to just above the hose
    P.lathe('pel', A, [[0.118 * H * b, hipY + 0.03 * H], [0.185 * H * b, hem + 0.02 * H], [0.19 * H * b, hem]], [0, 0, 0], 20);
    P.tor('pel', spec.trim, 0.19 * H * b, 0.014 * H, [0, hem + 0.004 * H, 0], [PI / 2, 0, 0]);
    P.tor('tor', '#4a2e1a', 0.121 * H * b, 0.015 * H, [0, hipY + 0.04 * H, 0], [PI / 2, 0, 0]); P.ball('tor', '#ffd34d', 0.024 * H, [0, hipY + 0.04 * H, 0.122 * H * b], [1.3, 1.1, 0.5]);
    for (let i = 0; i < 3; i++) P.ball('tor', '#ffd34d', 0.013 * H, [0, hipY + (0.1 + i * 0.05) * H, 0.125 * H * b - i * 0.004 * H]);
    P.tor('tor', spec.collar || '#ffffff', 0.074 * H * b, 0.022 * H, [0, hipY + 0.208 * H, 0.0], [PI / 2, 0, 0]); // ruff
    for (const s of [-1, 1]) P.ball(s > 0 ? 'shL' : 'shR', spec.cape, 0.056 * H, [s * sx, hipY + shRel, 0]); // shoulder cap
    // cape (own bone: swings behind), clasp at the throat
    const sh = hipY + shRel;
    P.ball('cape', spec.cape, 0.2 * H * b, [0, sh - 0.2 * H, -0.12 * H * b], [1.0, 1.55, 0.2], [0.12, 0, 0], 14);
    P.ball('cape', spec.capeTrim || '#ffd34d', 0.2 * H * b, [0, sh - 0.2 * H, -0.126 * H * b - 0.004 * H], [1.04, 1.58, 0.12], [0.12, 0, 0], 14);
    P.tor('tor', spec.capeTrim || '#ffd34d', 0.07 * H * b, 0.012 * H, [0, sh - 0.002 * H, 0.0], [PI / 2, 0, 0]); P.ball('tor', '#ffd34d', 0.022 * H, [0, hipY + 0.2 * H, 0.098 * H * b], [1, 1, 0.5]);
  }
}

// ---------------------------------------------------------------- build one person
function buildPerson(spec) {
  const H = spec.h, b = spec.b; const D = dimsOf(H, b, spec.kind === 'maid' ? 1.28 : 1); const F = FACES[spec.face % FACES.length];
  const P = new Parts(true, D.headPivY); buildBody(P, D, spec);
  const face = buildFace(P, D, spec, F); buildHair(P, D, spec);
  const geo = P.merge();
  const root = new THREE.Group(); const B = {};
  for (const n of BONE_NAMES) { B[n] = new THREE.Bone(); B[n].name = n; }
  const { hipY, shRel, sx, hw, L1a, L1l } = D;
  B.S.position.set(0, 0, 0); B.pel.position.set(0, hipY, 0); B.tor.position.set(0, 0, 0); B.head.position.set(0, D.headPivY - hipY, 0);
  B.shL.position.set(sx, shRel, 0); B.shR.position.set(-sx, shRel, 0); B.elL.position.set(0, -L1a, 0); B.elR.position.set(0, -L1a, 0);
  B.thL.position.set(hw, -0.01 * H, 0); B.thR.position.set(-hw, -0.01 * H, 0); B.knL.position.set(0, -L1l, 0); B.knR.position.set(0, -L1l, 0);
  B.skirt.position.set(0, 0, 0); B.cape.position.set(0, shRel, -0.05 * H); B.hair.position.set(0, 0.07 * H, -0.1 * H);
  B.S.add(B.pel); B.pel.add(B.tor, B.thL, B.thR, B.skirt); B.tor.add(B.head, B.shL, B.shR, B.cape); B.head.add(B.hair); B.shL.add(B.elL); B.shR.add(B.elR); B.thL.add(B.knL); B.thR.add(B.knR);
  root.add(B.S); root.updateMatrixWorld(true);
  // geometry coordinates were built in rest rig space: bones whose pivots are elsewhere need nothing extra, the skeleton inverse binds handle it
  const bones = BONE_NAMES.map((n) => B[n]); const skel = new THREE.Skeleton(bones);
  const mesh = new THREE.SkinnedMesh(geo, MAT); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(skel, mesh.matrixWorld);
  const eyes = new THREE.Mesh(face.eyeGeo, MAT); eyes.castShadow = false; eyes.receiveShadow = false; B.head.add(eyes); eyes.position.set(0, face.eyeY, 0);
  // eye geometry was built around y = 0 (the eye line): the mesh sits at the eye line height in head-local space
  return { root, B, D, mesh, eyes, spec, kind: spec.kind };
}

// ---------------------------------------------------------------- the casts: every pair inside a group differs in >= 2 of {height bin, build, hair/hat, face}
const MAIDS = [
  { h: 1.20, b: 1.0, face: 0, skin: 1, hair: '#5a3520', hairStyle: 'bob', bonnet: 'frill', bonnetColor: '#ffffff', bonnetTrim: '#e0535f', dress: '#e0535f', apron: ['#ffffff', '#f6b8bf'] },
  { h: 1.27, b: 0.88, face: 1, skin: 3, hair: '#1f1a1a', hairStyle: 'braids', bonnet: 'kerchief', bonnetColor: '#6fa8f0', bonnetTrim: '#ffffff', dress: '#3f7fd8', apron: ['#ffffff', '#b9d6fa'] },
  { h: 1.23, b: 1.2, face: 2, skin: 0, hair: '#e9b44c', hairStyle: 'bun', bonnet: 'straw', bonnetTrim: '#3aa15a', dress: '#3aa15a', apron: ['#ffffff', '#bfe5c6'] },
  { h: 1.30, b: 1.0, face: 3, skin: 4, hair: '#2a1b14', hairStyle: 'curls', bonnet: 'puff', bonnetColor: '#ffffff', bonnetTrim: '#8a55c8', dress: '#8a55c8', apron: ['#ffffff', '#d9c4f2'] },
  { h: 1.22, b: 0.9, face: 4, skin: 2, hair: '#b5532a', hairStyle: 'pigtails', bonnet: 'bow', bonnetColor: '#ffffff', bonnetTrim: '#f08a30', dress: '#f08a30', apron: ['#ffffff', '#fbd7b0'] },
  { h: 1.25, b: 1.15, face: 5, skin: 5, hair: '#15110f', hairStyle: 'bangs', bonnet: 'frill', bonnetColor: '#ffffff', bonnetTrim: '#27a6a0', dress: '#27a6a0', apron: ['#ffffff', '#b4e4e1'] },
  { h: 1.29, b: 0.85, face: 0, skin: 1, hair: '#c9a063', hairStyle: 'long', bonnet: 'kerchief', bonnetColor: '#f6d15a', bonnetTrim: '#ffffff', dress: '#f2c230', apron: ['#ffffff', '#fbeaa8'] },
  { h: 1.21, b: 1.1, face: 1, skin: 2, hair: '#4a2a22', hairStyle: 'ponytail', bonnet: 'straw', bonnetTrim: '#d9487e', dress: '#d9487e', apron: ['#ffffff', '#f7bfd6'] },
];
const LADIES = [
  { h: 1.30, b: 1.0, face: 0, skin: 0, hair: '#2a1b14', hairStyle: 'bob', dress: '#f6b4d0', crown: ['#ff6f9a', '#ffd34d', '#ffffff'], sash: '#ffffff' },
  { h: 1.37, b: 0.88, face: 1, skin: 4, hair: '#15110f', hairStyle: 'braids', dress: '#b8d8f8', crown: ['#ffffff', '#7fb8ff', '#ffd34d'], sash: '#5a8fe0' },
  { h: 1.26, b: 1.15, face: 2, skin: 1, hair: '#8a4a26', hairStyle: 'bun', dress: '#c9f0c8', crown: ['#ff9fb4', '#ffffff', '#ffe27a'], sash: '#4da35a' },
  { h: 1.40, b: 1.0, face: 3, skin: 3, hair: '#3a2418', hairStyle: 'curls', dress: '#fbe9a0', crown: ['#ffffff', '#ff8f6a', '#c6a0ff'], sash: '#f0a830' },
  { h: 1.32, b: 1.2, face: 4, skin: 2, hair: '#e6b450', hairStyle: 'pigtails', dress: '#d8c4f4', crown: ['#ffd34d', '#ff6f9a', '#ffffff'], sash: '#8a55c8' },
  { h: 1.25, b: 0.9, face: 5, skin: 5, hair: '#1a1210', hairStyle: 'long', dress: '#ffd0b0', crown: ['#ff5a6a', '#ffffff'], sash: '#e8734a' },
  { h: 1.34, b: 0.85, face: 0, skin: 1, hair: '#b5532a', hairStyle: 'ponytail', dress: '#b6ece4', crown: ['#ffffff', '#7fd9c8', '#ffd34d'], sash: '#27a6a0' },
  { h: 1.29, b: 1.1, face: 1, skin: 2, hair: '#caa46a', hairStyle: 'bangs', dress: '#f9c0c0', crown: ['#c6a0ff', '#ffffff', '#ff9fb4'], sash: '#d9487e' },
  { h: 1.38, b: 1.0, face: 2, skin: 4, hair: '#241812', hairStyle: 'afro', dress: '#e3e8a8', crown: ['#ff8f6a', '#ffd34d', '#ffffff'], sash: '#8fb02a' },
];
const LORDS = [
  { h: 1.50, b: 0.84, face: 0, skin: 0, hair: '#5a3520', hairStyle: 'short', hat: 'crown', hatColor: '#c8353b', mustache: true, dress: '#e8b83c', trim: '#ffffff', cape: '#b3202f', boots: '#3a2a22', hose: '#f4efe4' },
  { h: 1.30, b: 1.3, face: 1, skin: 2, hair: '#b5532a', hairStyle: 'curls', hat: 'beret', hatColor: '#2f8f57', beard: true, beardColor: '#b5532a', dress: '#f4e2b8', trim: '#2f8f57', cape: '#12724a', boots: '#5a3a24', hose: '#e8d6a8', belly: 1.0 },
  { h: 1.42, b: 1.0, face: 2, skin: 1, hair: '#c9a063', hairStyle: 'wavy', hat: 'feather', hatColor: '#2547b0', feather: '#ffffff', dress: '#cfd6e6', trim: '#2547b0', cape: '#2547b0', boots: '#2a2a3a', hose: '#ffffff' },
  { h: 1.25, b: 1.2, face: 3, skin: 4, hair: '#241812', hairStyle: 'bald', hat: 'tophat', hatColor: '#c8353b', dress: '#f6a6b8', trim: '#ffffff', cape: '#6a2a90', boots: '#3a2a22', hose: '#f0e8d8', belly: 1.0, sideburns: true },
  { h: 1.48, b: 0.88, face: 4, skin: 3, hair: '#15110f', hairStyle: 'short', hat: 'tallcrown', hatColor: '#0f7a86', mustache: true, dress: '#e8873a', trim: '#ffffff', cape: '#0f7a86', boots: '#3a2a22', hose: '#f4efe4' },
  { h: 1.36, b: 1.0, face: 5, skin: 5, hair: '#2a1b14', hairStyle: 'wavy', hat: 'floppy', hatColor: '#7c1a3c', dress: '#bfe8d0', trim: '#7c1a3c', cape: '#7c1a3c', boots: '#5a3a24', hose: '#e8d6a8' },
  { h: 1.27, b: 0.9, face: 0, skin: 2, hair: '#8a4a26', hairStyle: 'curls', hat: 'circlet', dress: '#ffffff', trim: '#1b2a6b', cape: '#1b2a6b', boots: '#2a2a3a', hose: '#ffffff', beard: true },
  { h: 1.45, b: 1.25, face: 3, skin: 1, hair: '#e8e4dc', hairStyle: 'short', hat: 'furcap', hatColor: '#6a4a38', beard: true, beardColor: '#f2eee6', dress: '#d8c49a', trim: '#1d5a2c', cape: '#1d5a2c', boots: '#3a2a22', hose: '#e8d6a8', belly: 1.1 },
  { h: 1.33, b: 1.0, face: 4, skin: 0, hair: '#e6b450', hairStyle: 'short', hat: 'tricorne', hatColor: '#9a5a1a', feather: '#ffffff', dress: '#a8d4f0', trim: '#9a5a1a', cape: '#9a5a1a', boots: '#3a2a22', hose: '#f4efe4', sideburns: true },
  { h: 1.38, b: 0.86, face: 5, skin: 3, hair: '#3a2418', hairStyle: 'bangs', hat: 'cone', hatColor: '#5b1f5b', dress: '#ffd34d', trim: '#5b1f5b', cape: '#5b1f5b', boots: '#5a3a24', hose: '#c8a0e0' },
];
function fillSpec(kind, o) {
  const s = { ...o, kind }; s.skin = SKIN[o.skin % SKIN.length];
  if (kind === 'maid') { s.boots = '#7a3a2a'; s.hemTrim = '#ffffff'; s.sleeve = o.dress; s.cuff = '#ffffff'; }
  if (kind === 'lady') { s.boots = '#e8c0d0'; s.hemTrim = '#ffffff'; s.petticoat = '#ffffff'; s.trim = '#ffffff'; s.bootCuff = '#ffffff'; }
  if (kind === 'lord') { s.sleeve = o.dress; s.cuff = o.trim; s.bootCuff = o.trim; s.capeTrim = '#ffd34d'; s.collar = '#ffffff'; }
  return s;
}
/** development check: every pair differs in >= 2 of {height bin, build, hair/hat, face} */
function variationReport(list) {
  const bad = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]; let d = 0;
    if (HEIGHT_BIN(a.h) !== HEIGHT_BIN(b.h)) d++; if (BUILD_CAT(a.b) !== BUILD_CAT(b.b)) d++; if ((a.hairStyle + (a.bonnet || '') + (a.hat || '')) !== (b.hairStyle + (b.bonnet || '') + (b.hat || ''))) d++; if (a.face !== b.face) d++;
    if (d < 2) bad.push([i, j, d]);
  }
  return bad;
}

// ---------------------------------------------------------------- pose application (rig-space FK for the body, two-bone IK for the limbs)
const V3 = THREE.Vector3, Qn = THREE.Quaternion;
const t_qP = new Qn(), t_qT = new Qn(), t_qTR = new Qn(), t_qI = new Qn(), t_q1 = new Qn(), t_q2 = new Qn(), t_q1w = new Qn(), t_q2w = new Qn(), t_eu = new THREE.Euler(), t_mm = new THREE.Matrix4();
const v_pel = new V3(), v_S = new V3(), v_T = new V3(), v_pole = new V3(), v_ref1 = new V3(), v_ref2 = new V3(), v_d = new V3(), v_dir = new V3(), v_perp = new V3(), v_E = new V3(), v_W = new V3(), v_u = new V3(), v_f = new V3(), v_bx = new V3(), v_by = new V3(), v_bz = new V3(), v_tmp = new V3();
function basisQuat(out, down, ref) {
  v_by.copy(down).negate(); v_bz.copy(ref).addScaledVector(v_by, -ref.dot(v_by));
  if (v_bz.lengthSq() < 1e-6) { v_bz.set(1, 0, 0); v_bz.addScaledVector(v_by, -v_bz.dot(v_by)); if (v_bz.lengthSq() < 1e-6) v_bz.set(0, 0, 1); }
  v_bz.normalize(); v_bx.crossVectors(v_by, v_bz); t_mm.makeBasis(v_bx, v_by, v_bz); out.setFromRotationMatrix(t_mm);
}
/** two-bone limb from S to T; writes the local rotations of upper (relative to the parent rotation parentQ) and lower; returns the reach ratio */
function limb(S, T, L1, L2, pole, ref1, ref2, parentQ, out1, out2) {
  v_d.subVectors(T, S); const dist = max(1e-5, v_d.length()); const maxd = (L1 + L2) * 0.998, mind = abs(L1 - L2) + 0.012; const dd = clamp(dist, mind, maxd);
  v_dir.copy(v_d).divideScalar(dist); const cosA = clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1); const A = acos(cosA);
  v_perp.copy(pole).addScaledVector(v_dir, -pole.dot(v_dir)); if (v_perp.lengthSq() < 1e-8) v_perp.set(0, 0, 1).addScaledVector(v_dir, -v_dir.z); v_perp.normalize();
  v_E.copy(S).addScaledVector(v_dir, L1 * cosA).addScaledVector(v_perp, L1 * sin(A)); v_W.copy(S).addScaledVector(v_dir, dd);
  v_u.subVectors(v_E, S).divideScalar(L1); v_f.subVectors(v_W, v_E).divideScalar(L2);
  basisQuat(t_q1w, v_u, ref1); t_qI.copy(parentQ).invert(); out1.copy(t_qI).multiply(t_q1w);
  basisQuat(t_q2w, v_f, ref2); t_qI.copy(t_q1w).invert(); out2.copy(t_qI).multiply(t_q2w);
  return dist / (L1 + L2);
}
const newPose = () => ({
  x: 0, y: 0, z: 0, yaw: 0, sx: 1, sy: 1, px: 0, py: 0, pz: 0, pYaw: 0, pPitch: 0, pRoll: 0, tYaw: 0, tPitch: 0, tRoll: 0, hYaw: 0, hPitch: 0, hRoll: 0,
  fL: [0, 0, 0, 0], fR: [0, 0, 0, 0], aL: [0, 0, 0, 0], aR: [0, 0, 0, 0], skP: 0, skR: 0, skSY: 1, skSX: 1, neckZ: 0, capeP: 0, capeR: 0, hairP: 0, hairR: 0, blink: 1,
  // outputs
  head: [0, 0, 0], handL: [0, 0, 0], handR: [0, 0, 0], reach: [0, 0, 0, 0], faceYaw: 0,
});
function resetPose(ps, a) {
  const D = a.p.D; ps.sx = 1; ps.sy = 1; ps.px = 0; ps.pz = 0; ps.py = D.hipY; ps.pYaw = 0; ps.pPitch = 0; ps.pRoll = 0; ps.tYaw = 0; ps.tPitch = 0; ps.tRoll = 0; ps.hYaw = 0; ps.hPitch = 0; ps.hRoll = 0;
  ps.skP = 0; ps.skR = 0; ps.skSY = 1; ps.skSX = 1; ps.neckZ = 0; ps.capeP = 0; ps.capeR = 0; ps.hairP = 0; ps.hairR = 0; ps.blink = 1;
  ps.aL[0] = 0; ps.aL[1] = 0.02; ps.aL[2] = -0.262; ps.aL[3] = 0.015; ps.aR[0] = 0; ps.aR[1] = -0.02; ps.aR[2] = -0.262; ps.aR[3] = 0.015;
}
function applyPose(p, ps) {
  const D = p.D, B = p.B, H = D.H; const root = p.root; root.position.set(ps.x, ps.y, ps.z); root.rotation.y = ps.yaw; B.S.scale.set(ps.sx, ps.sy, ps.sx);
  B.pel.position.set(ps.px, ps.py, ps.pz); t_eu.set(ps.pPitch, ps.pYaw, ps.pRoll, 'YXZ'); t_qP.setFromEuler(t_eu); B.pel.quaternion.copy(t_qP);
  t_eu.set(ps.tPitch, ps.tYaw, ps.tRoll, 'YXZ'); t_qT.setFromEuler(t_eu); B.tor.quaternion.copy(t_qT); t_qTR.multiplyQuaternions(t_qP, t_qT);
  t_eu.set(ps.hPitch, ps.hYaw, ps.hRoll, 'YXZ'); B.head.quaternion.setFromEuler(t_eu); B.head.position.set(0, D.headPivY - D.hipY, ps.neckZ);
  t_eu.set(ps.skP, 0, ps.skR, 'YXZ'); B.skirt.quaternion.setFromEuler(t_eu); B.skirt.scale.set(ps.skSX, ps.skSY, ps.skSX);
  t_eu.set(ps.capeP, 0, ps.capeR, 'YXZ'); B.cape.quaternion.setFromEuler(t_eu); t_eu.set(ps.hairP, 0, ps.hairR, 'YXZ'); B.hair.quaternion.setFromEuler(t_eu);
  p.eyes.scale.y = Math.max(0.1, ps.blink);
  v_pel.set(ps.px, ps.py, ps.pz); const c = cos(ps.yaw), s = sin(ps.yaw);
  // legs
  v_ref1.set(0, 0, 1).applyQuaternion(t_qP);
  for (let side = 0; side < 2; side++) {
    const sg = side === 0 ? 1 : -1; const F = side === 0 ? ps.fL : ps.fR;
    v_S.set(sg * D.hw, -0.01 * H, 0).applyQuaternion(t_qP).add(v_pel);
    const dx = F[0] - ps.x, dz = F[2] - ps.z; v_T.set(c * dx - s * dz, F[1] - ps.y, s * dx + c * dz);
    const fy = F[3] - ps.yaw; v_ref2.set(sin(fy), 0, cos(fy)); v_pole.set(sg * 0.12, 0.05, 1).applyQuaternion(t_qP);
    const r = limb(v_S, v_T, D.L1l, D.L2l, v_pole, v_ref1, v_ref2, t_qP, t_q1, t_q2);
    (side === 0 ? B.thL : B.thR).quaternion.copy(t_q1); (side === 0 ? B.knL : B.knR).quaternion.copy(t_q2); ps.reach[side] = r;
  }
  // arms
  v_ref1.set(0, 0, 1).applyQuaternion(t_qTR);
  for (let side = 0; side < 2; side++) {
    const sg = side === 0 ? 1 : -1; const Aa = side === 0 ? ps.aL : ps.aR;
    v_S.set(sg * D.sx, D.shRel, 0).applyQuaternion(t_qTR).add(v_pel);
    if (Aa[0] === 0) v_T.set(Aa[1] * H, Aa[2] * H, Aa[3] * H).applyQuaternion(t_qTR).add(v_S);
    else { const dx = Aa[1] - ps.x, dz = Aa[3] - ps.z; v_T.set((c * dx - s * dz) / ps.sx, (Aa[2] - ps.y) / ps.sy, (s * dx + c * dz) / ps.sx); }
    v_pole.set(sg * 0.55, -0.7, -0.45).applyQuaternion(t_qTR);
    const r = limb(v_S, v_T, D.L1a, D.L2a, v_pole, v_ref1, v_ref1, t_qTR, t_q1, t_q2);
    (side === 0 ? B.shL : B.shR).quaternion.copy(t_q1); (side === 0 ? B.elL : B.elR).quaternion.copy(t_q2); ps.reach[2 + side] = r;
    const hp = side === 0 ? ps.handL : ps.handR; // v_W = the hand centre the limb reached
    const wx = v_W.x * ps.sx, wy = v_W.y * ps.sy, wz = v_W.z * ps.sx; hp[0] = ps.x + c * wx + s * wz; hp[1] = ps.y + wy; hp[2] = ps.z - s * wx + c * wz;
  }
  // head centre in world (for gates and cameras)
  v_tmp.set(0, D.headPivY - D.hipY + D.headC, ps.neckZ).applyQuaternion(t_qTR).add(v_pel); const hx = v_tmp.x * ps.sx, hy = v_tmp.y * ps.sy, hz = v_tmp.z * ps.sx;
  ps.head[0] = ps.x + c * hx + s * hz; ps.head[1] = ps.y + hy; ps.head[2] = ps.z - s * hx + c * hz;
  // world yaw of the face (pelvis yaw + torso yaw + head yaw, small-angle sum)
  ps.faceYaw = ps.yaw + ps.pYaw + ps.tYaw + ps.hYaw;
}

// ---------------------------------------------------------------- the song schedule: verses, counted lines, sung windows, pop events
const FREEZES = [[289.92, 290.34], [292.3, 293.52]]; // measured silences: everything holds (no leap in the air)
const verseOf = (t) => { let v = 0; for (let k = 0; k < 12; k++) if (t >= VERSE_START[k]) v = k + 1; return v; };
function countLine(g, v) {
  if (v === g) return [GIFT[g - 1][0], GIFT[g - 1][1]];
  const a0 = GIFT[v - 1][1], b0 = PARTRIDGE_LINE[v - 1][0]; const ks = []; for (let k = v - 1; k >= 2; k--) ks.push(k);
  const w = ks.map((k) => (k === 5 ? 1.45 : 1)); const sum = w.reduce((x, y) => x + y, 0); let a = a0;
  for (let i = 0; i < ks.length; i++) { const d = (b0 - a0) * w[i] / sum; if (ks[i] === g) return [a, a + d - 0.12]; a += d; }
  return null;
}
const snapNear = (t, tol = 0.15) => { const b = nearestBeat(t); return abs(b - t) <= tol ? b : t; };
const trap = (t, a, b, c, d) => ease(ramp(t, a, b)) * (1 - ease(ramp(t, c, d)));
const freezeW = (t) => { let f = 0; for (const [a, b] of FREEZES) f = max(f, trap(t, a - 0.1, a, b, b + 0.15)); return f; };
const inFreeze = (t0, t1) => FREEZES.some(([a, b]) => t1 > a - 0.12 && t0 < b + 0.15);
const tierOf = (g, t) => { const v = verseOf(t); if (v < g) return 0; if (t >= 249.4) return 3; return v <= g + 2 ? 1 : 2; };

function groupSchedule(g) {
  const win = []; for (let v = g; v <= 12; v++) { const l = countLine(g, v); if (l) win.push(l); }
  const sung = (t) => { let e = 0; for (const [a, b] of win) { const k = trap(t, a - 0.3, a + 0.1, b - 0.1, b + 0.4); if (k > e) e = k; } return e; };
  return { win, sung };
}
/** the pops of one member: [{ t, k, v }] k: 0 ripple, 1 together, 2 count wave, 3 count-up, 4 ta-da */
function buildEvents(g, order, n, a) {
  const ev = []; const gl = GIFT[g - 1]; const W = nearestBeat(gl[0] + 0.05); const sp = min(PERIOD, (gl[1] - W - 0.3) / n);
  ev.push({ t: W + order * sp, k: 0, v: g }); ev.push({ t: nearestBeat(W + (n - 1) * sp + PERIOD * 0.8), k: 1, v: g });
  for (let v = g + 1; v <= 12; v++) { const l = countLine(g, v); if (l) ev.push({ t: snapNear(l[0] + 0.1) + (hash2(g * 31 + a, v) - 0.5) * 0.12, k: 2, v }); }
  ev.push({ t: beat(485 + g) + (hash2(g, a + 7) - 0.5) * 0.06, k: 3, v: 13 }); ev.push({ t: 301.47 + (hash2(g, a + 3) - 0.5) * 0.05, k: 4, v: 14 });
  return ev.sort((x, y) => x.t - y.t);
}
const po = { k: -1, tau: 99, sy: 1, sx: 1, wave: 0, hop: 0 };
function popAt(ev, t) {
  po.k = -1; po.sy = 1; po.sx = 1; po.wave = 0; po.tau = 99; po.hop = 0; let e = null; for (let i = 0; i < ev.length; i++) { if (ev[i].t <= t) e = ev[i]; else break; }
  if (!e) return po; const tau = t - e.t; po.k = e.k; po.tau = tau; po.v = e.v;
  if (e.k <= 1) { po.sy = po.sx = 1 + 0.08 * sin(PI * clamp(tau / 0.25)); po.wave = e.k === 0 ? sin(PI * clamp(tau / 0.9)) : 0; }
  else if (e.k <= 3) { let y; if (tau < 0.06) y = lerp(1, 0.92, ease(tau / 0.06)); else if (tau < 0.15) y = lerp(0.92, 1.12, ease((tau - 0.06) / 0.09)); else y = lerp(1.12, 1, ease(ramp(tau, 0.15, 0.4))); po.sy = y; po.sx = 1 / sqrt(y); po.wave = sin(PI * clamp(tau / PERIOD)); }
  else { po.wave = sin(PI * clamp(tau / 2.2)); }
  return po;
}
function faceWeight(ev, t, R, hold = 0.8) {
  let w = 0; for (let i = 0; i < ev.length; i++) { const e = ev[i]; if (e.k === 4) continue; const k = trap(t, e.t - 0.05 - R, e.t - 0.05, e.t + hold, e.t + hold + R); if (k > w) w = k; }
  return max(w, ease(ramp(t, 300.87, 300.87 + 0.6)));
}

// ---------------------------------------------------------------- walking with planted feet (step = hip height x 0.8), body ease-in/out, foot slip 0 by construction
function makeWalker(path, H, tStart, Tw, o = {}) {
  const cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const L = cum[cum.length - 1];
  const Ls0 = 0.8 * 0.40 * H; const N = max(2, Math.round(L / Ls0 + 0.5)); const Ls = L / (N - 0.5); const W = 0.8 * Ls, w = 0.8 * Ls; const v = (N * Ls + W) / Tw; const lat = o.lat ?? 0.085 * H; const side0 = o.side0 ?? 1;
  const at = (s, out) => { s = clamp(s, 0, L); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const a = path[i - 1], b = path[i]; const u = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); out.x = lerp(a[0], b[0], u); out.z = lerp(a[1], b[1], u); out.ang = atan2(b[0] - a[0], b[1] - a[1]); return out; };
  const soft = (g) => (g <= 0 ? 0 : g < w ? g * g / (2 * w) : g < L ? g - w / 2 : g < L + w ? (L - w / 2) + (g - L) - (g - L) * (g - L) / (2 * w) : L);
  const P = (j) => (j <= 0 ? 0 : (min(j, N) - 0.5) * Ls); const tmp = { x: 0, z: 0, ang: 0 };
  const foot = (sg, F, out) => {
    const par = sg === side0 ? 1 : 0; const j0 = floor((F + W) / Ls) + 1; let lift = 0, sp;
    if ((((j0 % 2) + 2) % 2) === par) { const u = clamp((F - ((j0 - 1) * Ls - W)) / W); sp = lerp(P(j0 - 2), P(j0), ease(u)); lift = sin(PI * u); } else sp = P(j0 - 1);
    at(sp, tmp); const ya = o.yawAt ? o.yawAt(sp, L) : tmp.ang; const lx = cos(tmp.ang) * sg * lat, lz = -sin(tmp.ang) * sg * lat; out[0] = tmp.x + lx; out[2] = tmp.z + lz; out[1] = groundY(out[0], out[2]) + 0.065 * H + lift * 0.055 * H; out[3] = ya; return lift;
  };
  const res = { L, N, Ls, v, W, T: Tw, Fend: N * Ls, t0: tStart, speed: v };
  res.eval = (t, out) => {
    const F = -W + v * (t - tStart); const s = soft(F + w / 2); at(s, tmp); out.x = tmp.x; out.z = tmp.z; out.ang = tmp.ang; out.yaw = o.yawAt ? o.yawAt(s, L) : tmp.ang; out.F = F; out.s = s;
    out.liftL = foot(1, F, out.fL); out.liftR = foot(-1, F, out.fR); out.mv = ease(ramp(F, -W, 0.3 * Ls)) * (1 - ease(ramp(F, L - 0.3 * Ls, L + 0.5 * Ls))); out.done = F >= N * Ls; return out;
  };
  return res;
}
const wk = { x: 0, z: 0, ang: 0, yaw: 0, F: 0, s: 0, liftL: 0, liftR: 0, mv: 0, done: false, fL: [0, 0, 0, 0], fR: [0, 0, 0, 0] };
const setFoot = (F, x, y, z, yaw) => { F[0] = x; F[1] = y; F[2] = z; F[3] = yaw; };
const lerpFoot = (out, A, B, u, lift, H) => { out[0] = lerp(A[0], B[0], u); out[2] = lerp(A[2], B[2], u); out[1] = lerp(A[1], B[1], u) + lift * 0.06 * H; out[3] = A[3] + wrapPi(B[3] - A[3]) * u; };

// ---------------------------------------------------------------- shared pose helpers
const wcos = (y) => cos(y), wsin = (y) => sin(y);
const rigToWorld = (ps, rx, ry, rz, out) => { const c = cos(ps.yaw), s = sin(ps.yaw); out[0] = ps.x + c * rx + s * rz; out[1] = ps.y + ry; out[2] = ps.z - s * rx + c * rz; return out; };
/** a world point as an arm target in the torso frame (units of H), given the pelvis/torso already set in ps */
function toLocal(ps, D, sg, wx, wy, wz, out) {
  const c = cos(ps.yaw), s = sin(ps.yaw); const dx = wx - ps.x, dz = wz - ps.z;
  t_eu.set(ps.pPitch, ps.pYaw, ps.pRoll, 'YXZ'); t_qP.setFromEuler(t_eu); t_eu.set(ps.tPitch, ps.tYaw, ps.tRoll, 'YXZ'); t_qT.setFromEuler(t_eu); t_qTR.multiplyQuaternions(t_qP, t_qT);
  v_pel.set(ps.px, ps.py, ps.pz); v_S.set(sg * D.sx, D.shRel, 0).applyQuaternion(t_qTR).add(v_pel);
  v_T.set(c * dx - s * dz, wy - ps.y, s * dx + c * dz).sub(v_S); t_qI.copy(t_qTR).invert(); v_T.applyQuaternion(t_qI);
  out[0] = 0; out[1] = v_T.x / D.H; out[2] = v_T.y / D.H; out[3] = v_T.z / D.H;
}
const setArm = (A, x, y, z) => { A[0] = 0; A[1] = x; A[2] = y; A[3] = z; };
const mixArm = (A, x, y, z, w) => { A[1] = lerp(A[1], x, w); A[2] = lerp(A[2], y, w); A[3] = lerp(A[3], z, w); };
const wave = (t, ph) => sin(TAU * (t * 2.6 + ph));
/** life layer: breathing, blinks, gaze wander, hair/skirt/cape sway (scaled by amp) */
function lifeLayer(a, ps, t, amp) {
  const sd = a.seed; ps.hYaw += 0.09 * sin(TAU * (t / 7.3 + sd)) + 0.04 * sin(TAU * (t / 3.1 + sd * 2.3)); ps.hPitch += 0.035 * sin(TAU * (t / 5.1 + sd * 1.7)); ps.tPitch += 0.012 * sin(TAU * (t * 0.31 + sd));
  const per = 3.2 + 2.2 * a.r1; const ph = frac(t / per + sd); ps.blink = ph < 0.04 ? 1 - 0.92 * sin(PI * ph / 0.04) : 1;
  const sw = sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2 - 0.2)); ps.hairP += 0.05 * amp * sw + 0.02 * sin(TAU * (t * 0.4 + sd)); ps.hairR += 0.04 * amp * sin(TAU * (t / (4 * PERIOD) + sd)); ps.skR += 0.025 * amp * sw; ps.capeP += 0.06 * amp * sw + 0.03;
}
function bounce(a, ps, t, amp, depth = 0.032) { const u = frac((t - PHASE - a.ph) / PERIOD); const d = 0.5 + 0.5 * cos(TAU * u); ps.py -= depth * a.p.D.H * amp * a.energy * d; ps.skSY *= 1 + 0.01 * d * amp; }
function armsIdle(a, ps, t, amp) {
  const sw = sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2)); ps.aL[3] += 0.028 * amp * sw; ps.aR[3] -= 0.028 * amp * sw; ps.aL[1] += 0.012 * amp * sw; ps.aR[1] -= 0.012 * amp * sw;
}
function gaze(a, ps, t, C, baseYaw, tShare, maxRel, ev, R, maxW = 0.5) {
  const wf = faceWeight(ev, t, R); const lens = C.noCam ? 0 : atan2(C.lx - ps.x, C.lz - ps.z); const rel = clamp(wrapPi(lens - baseYaw), -maxRel, maxRel);
  let g = wf * rel; if (a.welcome) { const ww = trap(t, a.welcome[0] - 0.9, a.welcome[0], a.welcome[1], a.welcome[1] + 0.9); if (ww > 0) { const ang = atan2(a.welcome[2] - ps.x, a.welcome[3] - ps.z); g += (1 - wf) * ww * clamp(wrapPi(ang - baseYaw), -maxW, maxW); } }
  ps.tYaw += tShare * g; ps.hYaw += (1 - tShare) * g; ps.hPitch += wf * -0.02; a.wf = wf;
}
const ampOf = (a, t) => { let k = 0.4 + 0.6 * a.sched.sung(t); const v = verseOf(t); if (t >= 254.76) k = max(k, 0.55); if (t >= 287.6) k = 1; return k * (1 - freezeW(t)); };

// ---------------------------------------------------------------- group 8: the maids
function maidG(a, ver, ctx, off, cap) {
  const D = a.p.D, H = D.H, i = a.i; const m = MARKS[8][i]; const S = m.stool; const gy = groundY(S[0], S[2]);
  const ud = cowAt(i, 126.2, ctx).udder; const yaw = atan2(ud[0] - S[0], ud[2] - S[2]); const fx = sin(yaw), fz = cos(yaw), rx = -cos(yaw), rz = sin(yaw);
  const FC = [S[0] + fx * 0.2, S[2] + fz * 0.2]; const FL = [FC[0] - rx * 0.12, FC[1] - rz * 0.12]; const FR = [FC[0] + rx * 0.12, FC[1] + rz * 0.12]; const A1 = [FC[0] - fx * 0.1, FC[1] - fz * 0.1]; const Ps = [S[0] + fx * off, S[2] + fz * off];
  const seatY = 0.18 + 0.105 * H * D.b; const hr = 0.046 * H;
  // lean until both hands reach the udder at 97 % of the arm
  const nx = Ps[0] - ud[0], nz = Ps[1] - ud[2]; const nl = Math.hypot(nx, nz) || 1; const hb = [ud[0] + nx / nl * (hr - 0.01), ud[1] + 0.03, ud[2] + nz / nl * (hr - 0.01)];
  const c = cos(yaw), s = sin(yaw); const dx = hb[0] - Ps[0], dz = hb[2] - Ps[1]; const tx = c * dx - s * dz, tz = s * dx + c * dz, ty = hb[1] - gy;
  let lean = 0.15; for (; lean < 1.15; lean += 0.05) { const shy = seatY + D.shRel * cos(lean), shz = D.shRel * sin(lean) + 0.04; const d = Math.hypot(abs(tx) - D.sx, ty - shy, tz - shz); if (d <= 0.97 * (D.L1a + D.L2a)) break; }
  // head clearance from the cow body ellipsoid (real cow scale from cowPose): pull the head back on a longer neck (up to cap x H) until it is >= 6 cm clear
  const gyc = groundY(m.cow[0], m.cow[2]), cs = (ud[1] - gyc) / 0.30, cc = [m.cow[0], gyc + 0.59 * cs, m.cow[2]]; let neck = 0; const hR = D.R;
  for (; neck < cap * H; neck += 0.005 * H) {
    const vy = D.headPivY - D.hipY + D.headC; const fwd = vy * sin(lean) - neck * cos(lean), up = vy * cos(lean) + neck * sin(lean); const hxw = Ps[0] + fx * fwd, hzw = Ps[1] + fz * fwd, hyw = gy + seatY + up; let ok = true;
    for (let u = 1; u < 24 && ok; u++) for (let v = 0; v < 40; v++) { const th = PI * u / 24, ph = TAU * v / 40; const px = cc[0] + 0.305 * cs * sin(th) * cos(ph), py = cc[1] + 0.30 * cs * cos(th), pz = cc[2] + 0.58 * cs * sin(th) * sin(ph); if (Math.hypot(px - hxw, py - hyw, pz - hzw) < hR + 0.06) { ok = false; break; } }
    if (ok) break;
  }
  return { ver, gy, neck, yaw, f: [fx, fz], r: [rx, rz], FL, FR, A1, Ps, seatY, lean, S, hr, off };
}
/** the seat fit: try seat offsets and neck caps (closest to the stool-front pose first) and keep the first whose real skinned mesh clears the real cow (head >= 6 cm, body >= 5 cm, arms >= 1 cm) in the milking pose at two stroke phases */
function maidGeom(a, ver, ctx) {
  if (a.G && a.G.ver === ver) return a.G; const C2 = { lx: 0, lz: 30, cowVer: ver, ctx }; let best = null, bestM = -9;
  for (const off of [0.12, 0.09, 0.06, 0.03, 0, -0.03, -0.06, -0.09, -0.12, -0.15, -0.18]) for (const cap of [0.06, 0.1, 0.14, 0.18]) {
    const G = maidG(a, ver, ctx, off, cap); a.G = G; if (!a.walker || a.walkerVer !== ver) { /* poseMaid builds the walker itself */ }
    let mm = 9; const e2 = a.ev.find((e) => e.k === 2); for (const tt of [a.tSit + 3.0, a.tSit + 3.3, e2 ? e2.t + 0.2 : a.tSit + 4, e2 ? e2.t + 0.6 : a.tSit + 5]) { const fp = newPose(); resetPose(fp, a); poseMaid(a, tt, C2, fp); applyPose(a.p, fp); const c = maidClearance(a, tt, 3); mm = Math.min(mm, c.head - 0.06, c.torso - 0.06, c.arm + 0.015); }
    if (mm > bestM) { bestM = mm; best = G; } if (mm >= 0) { a.G = G; a.fit = { off, cap, margin: mm }; return G; }
  }
  a.G = best; a.fit = { off: best.off, margin: bestM, failed: true }; return best;
}
function leanPose(ps, a, G, k) { ps.neckZ = -G.neck * k; ps.tPitch += G.lean * k; ps.hPitch += -G.lean * 0.5 * k; ps.skP = -0.8 * k; ps.skSY = lerp(1, 0.9, k); ps.skSX = lerp(1, 0.78, k); }
function poseMaid(a, t, C, ps) {
  const D = a.p.D, H = D.H; const G = maidGeom(a, C.cowVer, C.ctx); const amp = ampOf(a, t); const gy = G.gy;
  if (!a.walker || a.walkerVer !== G.ver) { const L = CROWD_TUNING.walkKMaid * (a.tSit - a.tS); a.walker = makeWalker([[G.A1[0], G.A1[1] + L], [G.A1[0], G.A1[1]]], H, a.tS, a.tSit - a.tS, { side0: 1, yawAt: (sv, Lv) => PI + wrapPi(G.yaw - PI) * ease(ramp(sv, Lv - 1.3, Lv)) }); a.walkerVer = G.ver; a.walker.eval(a.tSit + 20, wk); a.wEndL = [...wk.fL]; a.wEndR = [...wk.fR]; a.start = [G.A1[0], G.A1[1] + L]; }
  const tSitEnd = a.tSit + 1.2; const tUp = a.tUp; const FLw = a.wEndL, FRw = a.wEndR; const popI = popAt(a.ev, t);
  let seated = 0, standing = 0, hw = 0; ps.pYaw = 0;
  if (t < a.tSit) { // walking in with planted feet
    a.walker.eval(t, wk); ps.x = wk.x; ps.z = wk.z; ps.y = groundY(wk.x, wk.z); ps.yaw = wk.yaw; ps.fL.splice(0, 4, ...wk.fL); ps.fR.splice(0, 4, ...wk.fR);
    const mv = wk.mv; const ph = PI * wk.F / a.walker.Ls; ps.py = D.hipY - 0.016 * H * (0.5 - 0.5 * cos(2 * ph)) * mv; ps.pRoll = 0.03 * sin(ph) * mv; ps.tYaw = 0.07 * cos(ph) * mv; ps.tRoll = -0.02 * sin(ph) * mv;
    const sw = cos(ph) * 0.07 * mv; ps.aL[3] += -sw; ps.aR[3] += sw; ps.aL[2] += 0.012 * mv; ps.aR[2] += 0.012 * mv; ps.hYaw += -ps.tYaw * 0.6; a.phase = 'walk';
  } else if (t < tSitEnd) { // staged sit: two footfalls turn her to the cow, then she lowers onto the stool with the feet planted
    const ts = a.tSit; const y1 = ease(ramp(t, ts, ts + 0.3)), y2 = ease(ramp(t, ts + 0.3, ts + 0.6)), lo = ease(ramp(t, ts + 0.6, ts + 1.2)); hw = ease(ramp(t, ts + 0.7, ts + 1.2));
    ps.yaw = G.yaw; ps.x = lerp(G.A1[0], G.Ps[0], lo); ps.z = lerp(G.A1[1], G.Ps[1], lo); ps.y = gy;
    const fyaw = G.yaw; const tgtL = [G.FL[0], gy + D.ankleH, G.FL[1], fyaw], tgtR = [G.FR[0], gy + D.ankleH, G.FR[1], fyaw];
    lerpFoot(ps.fL, FLw, tgtL, y1, sin(PI * y1), H); lerpFoot(ps.fR, FRw, tgtR, y2, sin(PI * y2), H);
    ps.py = lerp(D.hipY, G.seatY, lo); ps.pz = 0.0; leanPose(ps, a, G, lo); ps.aL[3] += 0; ps.tYaw = 0; a.phase = 'sit'; seated = lo;
  } else if (t < tUp) { // milking
    ps.yaw = G.yaw; ps.x = G.Ps[0]; ps.z = G.Ps[1]; ps.y = gy; setFoot(ps.fL, G.FL[0], gy + D.ankleH, G.FL[1], G.yaw + 0.12); setFoot(ps.fR, G.FR[0], gy + D.ankleH, G.FR[1], G.yaw - 0.12); ps.py = G.seatY; seated = 1; a.phase = 'milk';
    hw = 1; leanPose(ps, a, G, 1); ps.tPitch += 0.02 * sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD)) * amp;
  } else { // tier 3: she stands (rise on the planted feet), then turns to the lens (south) by two footfalls over two seconds, and joins the unison
    const u0 = ease(ramp(t, tUp, tUp + 0.9)); const u1 = ease(ramp(t, tUp + 1.0, tUp + 1.4)), u2 = ease(ramp(t, tUp + 1.7, tUp + 2.1)); const FLn = [G.A1[0] + 0.085 * H, gy + D.ankleH, G.A1[1], 0], FRn = [G.A1[0] - 0.085 * H, gy + D.ankleH, G.A1[1], 0];
    ps.yaw = G.yaw + wrapPi(0 - G.yaw) * ease(ramp(t, tUp + 0.5, tUp + 2.9)); ps.x = lerp(G.Ps[0], G.A1[0], u0); ps.z = lerp(G.Ps[1], G.A1[1], u0); ps.y = gy; hw = 1 - ease(ramp(t, tUp, tUp + 0.6)); seated = hw;
    const fL0 = [G.FL[0], gy + D.ankleH, G.FL[1], G.yaw + 0.12], fR0 = [G.FR[0], gy + D.ankleH, G.FR[1], G.yaw - 0.12]; lerpFoot(ps.fL, fL0, FLn, u1, sin(PI * u1), H); lerpFoot(ps.fR, fR0, FRn, u2, sin(PI * u2), H);
    ps.py = lerp(G.seatY, D.hipY, u0); leanPose(ps, a, G, 1 - u0); standing = ease(ramp(t, tUp + 2.1, tUp + 2.6)); a.phase = t < tUp + 2.4 ? 'rise' : 'stand';
    if (standing > 0) { bounce(a, ps, t, amp * standing, 0.04); armsIdle(a, ps, t, amp * standing); }
  }
  // hands: milking (palm 0-2 cm from the udder, alternating on the beat) or free
  const byaw = ps.yaw; let wv = popI.wave; const cow = cowAt(a.i, t, C.ctx); const ud = cow.udder; a.gap[0] = a.gap[1] = 99;
  const tl = [0, 0, 0, 0]; if (seated > 0 && hw > 0) {
    const nx0 = G.Ps[0] - ud[0], nz0 = G.Ps[1] - ud[2]; const nl = Math.hypot(nx0, nz0) || 1; const nx = nx0 / nl, nz = nz0 / nl; const hr = G.hr; const stroke = 0.03 * (0.6 + 0.4 * amp);
    for (let k = 0; k < 2; k++) {
      const u = frac((t - PHASE - a.ph) / (2 * PERIOD) + k * 0.5); const q = u < 0.35 ? ease(u / 0.35) : 1 - ease((u - 0.35) / 0.65); const lat = (k === 0 ? -1 : 1) * 0.02;
      const hx = ud[0] + nx * (hr - 0.01) - nz * lat, hy = ud[1] + 0.025 - stroke * q, hz = ud[2] + nz * (hr - 0.01) + nx * lat;
      toLocal(ps, D, k === 0 ? 1 : -1, hx, hy, hz, tl); mixArm(k === 0 ? ps.aL : ps.aR, tl[1], tl[2], tl[3], hw); a.gap[k] = Math.hypot(hx - ud[0], hy - ud[1], hz - ud[2]) - hr; a.sq[k] = q;
    }
    if (wv > 0) { // the hand on the lens side leaves the cow and waves high beside her head, out over the free side (world target, so the lean cannot swing it into the cow)
      const kw = (C.noCam ? G.r[1] * 30 : G.r[0] * (C.lx - ps.x) + G.r[1] * (C.lz - ps.z)) > 0 ? 1 : 0; const sgn = kw === 1 ? 1 : -1; const sg = kw === 0 ? 1 : -1; const len = 0.78 * (D.L1a + D.L2a) + 0.012 * wave(t, 0); const dl = Math.hypot(0.8, 0.6);
      const dX = sgn * G.r[0] * 0.8 / dl, dZ = sgn * G.r[1] * 0.8 / dl, dY = 0.6 / dl; const t0 = [0, 0, 0, 0], t1 = [0, 0, 0, 0]; toLocal(ps, D, sg, ps.x, ps.y, ps.z, t0); toLocal(ps, D, sg, ps.x + dX * len, ps.y + dY * len, ps.z + dZ * len, t1);
      const t2 = [0, 0, 0, 0]; toLocal(ps, D, sg, ps.x - G.f[0] * 0.26, ps.y + 0.10, ps.z - G.f[1] * 0.26, t2); const wk4 = 4 * wv * (1 - wv) * hw; // the hand first backs away from the flank, then rises
      mixArm(kw === 0 ? ps.aL : ps.aR, t1[1] - t0[1], t1[2] - t0[2], t1[3] - t0[3], wv * hw); const Aw = kw === 0 ? ps.aL : ps.aR; Aw[1] += (t2[1] - t0[1]) * wk4; Aw[2] += (t2[2] - t0[2]) * wk4; Aw[3] += (t2[3] - t0[3]) * wk4;
    }
  } else if (standing > 0 || a.phase === 'rise') { const w2 = popI.wave; if (w2 > 0) mixArm(ps.aR, -0.16, 0.27 + 0.03 * wave(t, 0), 0.08, w2); }
  a.sqNow = seated > 0 && hw > 0.9 ? max(a.sq[0] > 0.2 && a.sq[0] < 0.95 ? 1 : 0, a.sq[1] > 0.2 && a.sq[1] < 0.95 ? 1 : 0) : 0;
  // face: look at the cow while milking, at the lens on the group's line
  gaze(a, ps, t, C, ps.yaw, lerp(0.4, 0, hw), 2.1, a.ev, 3.2, 0.6); a.udNow = ud;
  lifeLayer(a, ps, t, amp * 0.7); ps.hYaw += -0.15 * hw;
  if (po.k >= 0 && popI.sy !== 1 && a.phase !== 'walk') { const sk = a.phase === 'milk' || a.phase === 'sit' ? 0.3 : 1; ps.sy = 1 + (popI.sy - 1) * sk; ps.sx = 1 + (popI.sx - 1) * sk; }
  if (t >= 287.6) finaleArms(a, ps, t, amp);
  a.milk = clamp((t - a.tSit - 1.2) / (a.tUp - a.tSit - 1.2)); a.props.milk.visible = t >= a.tSit + 0.6; a.gx = ps.x;
}
/** burst / count-up / ta-da arms shared by the standing unison (maids after standing, ladies, lords) */
function finaleArms(a, ps, t, amp, up = 1) {
  const f = freezeW(t); const burst = max(trap(t, 287.5, 287.9, 290.5, 291.0), 0.5 * trap(t, 290.5, 291.0, 293.6, 294.0)); const cu = trap(t, 293.7, 294.0, 300.3, 300.6); const td = ease(ramp(t, 301.3, 301.7));
  const w = clamp(max(burst, cu * 0.8, td)); if (w <= 0) return; const k = w * (1 - f * 0.0); const s1 = (1 - f) * sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2)), s2 = (1 - f) * sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2 + 0.25));
  mixArm(ps.aL, 0.2 + 0.03 * s1, 0.2 + 0.05 * s2, 0.04, k * up); mixArm(ps.aR, -0.2 - 0.03 * s2, 0.2 + 0.05 * s1, 0.04, k * up);
}

// ---------------------------------------------------------------- group 9: the ladies
const stageX = (a, n) => { if (n === 0) return [0.085, -0.085]; const sh = (n % 2 ? 1 : -1) * 0.16 * a.effAmp[n - 1]; return [0.085 + sh, -0.085 + sh]; };
function poseLady(a, t, C, ps) {
  const D = a.p.D, H = D.H; const m = a.mark; const amp = ampOf(a, t); const popI = popAt(a.ev, t); const gy = groundY(m.x, m.z);
  a.chainW = 0; a.F = 0; a.pivotDrift = 0;
  if (t < a.tWalkEnd) {
    a.walker.eval(t, wk); ps.x = wk.x; ps.z = wk.z; ps.y = groundY(wk.x, wk.z); ps.yaw = 0; ps.fL.splice(0, 4, ...wk.fL); ps.fR.splice(0, 4, ...wk.fR); a.F = wk.F;
    const ph = PI * wk.F / a.walker.Ls; const mv = wk.mv; const hop = abs(sin(ph)); ps.py = D.hipY + 0.035 * H * hop * mv - 0.01 * H * mv; ps.pRoll = 0.03 * sin(ph) * mv; ps.tYaw = 0.06 * cos(ph) * mv; ps.skR += 0.05 * sin(ph) * mv; ps.skSY = 1 + 0.015 * hop;
    const sw = cos(ph) * 0.1 * mv; ps.aL[3] += -sw; ps.aR[3] += sw; ps.aL[1] += 0.03; ps.aR[1] -= 0.03; a.phase = 'skip';
    a.chainW = ease(1 - ramp(t, a.tWalkEnd - 0.55, a.tWalkEnd - 0.15)) * (t >= a.tS ? 1 : 0); a.hopPh = ph;
  } else {
    const h = m.h; const L = [cos(h), -sin(h)]; const bi = (t - PHASE) / PERIOD; const c = floor(bi / 2); let n = 0, prog = -1;
    if (c >= a.c0) { const idx = min(c - a.c0, a.cum.length - 1); n = a.cum[idx]; if (c - a.c0 < a.eff.length && a.eff[c - a.c0]) { const pg = (t - beat(2 * c)) / PERIOD; if (pg >= 1) n += 1; else if (pg >= 0) prog = pg; } }
    let xl, xr, ll = 0, lr = 0; const from = stageX(a, n);
    if (prog >= 0) { const to = stageX(a, n + 1); const leadL = (n + 1) % 2 === 1; const ul = ease(ramp(prog, leadL ? 0 : 0.45, leadL ? 0.55 : 1)), ur = ease(ramp(prog, leadL ? 0.45 : 0, leadL ? 1 : 0.55)); xl = lerp(from[0], to[0], ul); xr = lerp(from[1], to[1], ur); ll = sin(PI * ul); lr = sin(PI * ur); } else { xl = from[0]; xr = from[1]; }
    const fy = h; const wx = (x) => m.x + L[0] * x * H, wz = (x) => m.z + L[1] * x * H;
    // twirl
    let tw = null; for (let k = 0; k < a.tw.length; k++) { const Ts = a.tw[k]; if (t > Ts - 0.45 && t < Ts + 2 * PERIOD + 0.45) { tw = Ts; break; } }
    ps.y = gy; ps.yaw = h; let px = 0, pz = 0, e = 0, spin = 0;
    setFoot(ps.fL, wx(xl * 1), gy + D.ankleH + ll * 0.05 * H, wz(xl), fy + 0.1); setFoot(ps.fR, wx(xr), gy + D.ankleH + lr * 0.05 * H, wz(xr), fy - 0.1);
    let tx = (ps.fL[0] + ps.fR[0]) / 2, tz = (ps.fL[2] + ps.fR[2]) / 2; ps.x = m.x; ps.z = m.z;
    if (tw !== null) {
      const Ts = tw; spin = ease(ramp(t, Ts, Ts + 2 * PERIOD)); e = ease(ramp(t, Ts - 0.4, Ts - 0.08)) * (1 - ease(ramp(t, Ts + 2 * PERIOD + 0.08, Ts + 2 * PERIOD + 0.4))); const k = ease(ramp(t, Ts - 0.08, Ts + 0.14)) * (1 - ease(ramp(t, Ts + 2 * PERIOD - 0.14, Ts + 2 * PERIOD + 0.06)));
      const pvx = wx(from[0]), pvz = wz(from[0]); ps.x = lerp(m.x, pvx, e); ps.z = lerp(m.z, pvz, e); ps.yaw = h + TAU * spin; tx = lerp(tx, pvx, e); tz = lerp(tz, pvz, e);
      const plantedR = [wx(from[1]), gy + D.ankleH, wz(from[1])]; setFoot(ps.fL, pvx, gy + D.ankleH, pvz, ps.yaw);
      const o = [0, 0, 0]; rigToWorld(ps, -0.1 * H, D.ankleH + 0.05 * H, -0.045 * H, o);
      setFoot(ps.fR, lerp(plantedR[0], o[0], k), lerp(plantedR[1], o[1], k), lerp(plantedR[2], o[2], k), lerp(fy - 0.1, ps.yaw - 0.4, k) + (k < 1 ? 0 : 0)); a.pivotDrift = Math.hypot(ps.fL[0] - pvx, ps.fL[2] - pvz); a.spin = spin; a.phase = 'twirl';
    } else a.phase = 'dance';
    const cy = cos(ps.yaw), sy2 = sin(ps.yaw); const dx = tx - ps.x, dz = tz - ps.z; ps.px = cy * dx - sy2 * dz; ps.pz = sy2 * dx + cy * dz;
    ps.py = D.hipY; bounce(a, ps, t, amp, 0.034); const dir = (xl + xr) / 2; ps.pRoll = -0.05 * dir * 3 * amp; ps.skR += 0.1 * dir; ps.tRoll += 0.04 * dir * 3 * amp;
    // arms with lag: gentle flowing arcs
    const s1 = sin(TAU * (t / (4 * PERIOD) - a.ph / PERIOD / 4)), s2 = sin(TAU * (t / (4 * PERIOD) - a.ph / PERIOD / 4 - 0.18)), s3 = sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2 - 0.12));
    setArm(ps.aL, 0.15 + 0.07 * amp * s1, -0.11 + 0.07 * amp * s2, 0.05 + 0.03 * amp * s3); setArm(ps.aR, -0.15 - 0.07 * amp * s2, -0.11 + 0.07 * amp * s1, 0.05 - 0.03 * amp * s3);
    if (e > 0) { mixArm(ps.aL, 0.3, 0.06, 0.02, e); mixArm(ps.aR, -0.3, 0.06, 0.02, e); ps.skSX = 1 + 0.12 * e * spin * (1 - spin) * 4; ps.skR += 0.1 * e; }
    if (popI.k === 0) { const w = popI.wave; mixArm(ps.aL, 0.22, -0.19, 0.07, w); mixArm(ps.aR, -0.22, -0.19, 0.07, w); ps.py -= 0.05 * H * w; ps.skSX *= 1 + 0.05 * w; ps.hRoll += 0.12 * w; }
    else if (popI.k >= 2 && popI.k <= 3 && popI.wave > 0) mixArm(ps.aR, -0.15, 0.27 + 0.03 * wave(t, a.seed), 0.08, popI.wave);
    if (t >= 287.6) finaleArms(a, ps, t, amp);
  }
  const rest = ps.yaw; gaze(a, ps, t, C, a.mark.h, 0.45, 0.62, a.ev, 1.0); lifeLayer(a, ps, t, amp);
  if (popI.k >= 1 && popI.sy !== 1) { ps.sy = popI.sy; ps.sx = popI.sx; }
  if (t < a.tWalkEnd) { armsIdle(a, ps, t, 0.2); }
}
function ladyChains(actors, t) {
  for (let i = 0; i < actors.length - 1; i++) {
    const a = actors[i], b = actors[i + 1]; if (a.chain !== b.chain || a.chainW <= 0 || !a.vis) continue; const D = a.p.D;
    const ca = cos(a.ps.yaw), sa = sin(a.ps.yaw), cb = cos(b.ps.yaw), sb = sin(b.ps.yaw);
    const ax = a.ps.x + ca * D.sx, az = a.ps.z - sa * D.sx, bx = b.ps.x - cb * b.p.D.sx, bz = b.ps.z + sb * b.p.D.sx; const my = a.ps.y + D.hipY + D.shRel - 0.2 * D.H + 0.02 * D.H * sin(a.hopPh * 2 || 0);
    const mx = (ax + bx) / 2, mz = (az + bz) / 2; const L = [0, 0, 0, 0];
    toLocal(a.ps, D, 1, mx, my, mz, L); mixArm(a.ps.aL, L[1], L[2], L[3], a.chainW); toLocal(b.ps, b.p.D, -1, mx, my, mz, L); mixArm(b.ps.aR, L[1], L[2], L[3], a.chainW);
  }
}

// ---------------------------------------------------------------- group 10: the lords
const airS = (T, t) => (t - T) / 0.42;
function poseLord(a, t, C, ps) {
  const D = a.p.D, H = D.H; const amp = ampOf(a, t); const popI = popAt(a.ev, t); const m = a.mark; const lat = 0.085 * H;
  // position and yaw from the leap list
  let x = a.start[0], z = a.start[1]; let act = null; for (let k = 0; k < a.lp.length; k++) { const q = a.lp[k]; if (t >= q.T + 0.42) { x = q.x1; z = q.z1; } else if (t >= q.T) { const u = (t - q.T) / 0.42; x = lerp(q.x0, q.x1, u); z = lerp(q.z0, q.z1, u); } if (t >= q.T - 0.12 && t <= q.T + 0.54) act = q; if (q.T - 0.12 > t) break; }
  let yaw = a.hopYaw; for (let k = 0; k < a.lp.length; k++) { const q = a.lp[k]; if (t >= q.T + 0.42) yaw = q.yb; else if (t >= q.T) yaw = lerp(q.ya, q.yb, ease((t - q.T) / 0.42)); else break; }
  ps.x = x; ps.z = z; ps.yaw = yaw; ps.y = groundY(x, z); ps.py = D.hipY;
  const left = [cos(yaw), -sin(yaw)]; const gy = ps.y; let s = -1, air = 0, dip = 0, e = 0;
  if (act) {
    const T = act.T; s = (t - T) / 0.42; const cr = ease(ramp(t, T - 0.12, T)); const ld = 1 - ease(ramp(t, T + 0.42, T + 0.54)); dip = t < T ? cr : (t > T + 0.42 ? ld : 0);
    if (s >= 0 && s <= 1) { air = 4 * 0.30 * s * (1 - s); e = sin(PI * s) ** 0.6; }
    const fw = clamp(s / 0.2) * clamp((1 - s) / 0.2); const lift = air * (s >= 0 && s <= 1 ? 1 : 0); const star = e; const tuck = 0.07 * H * e; const sgl = 1;
    ps.py = D.hipY - 0.1 * H * dip + air; const flo = (sg) => { const rx = sg * (lat + 0.17 * H * star), ry = D.ankleH + lift * fw + tuck, rz = 0.02 * H * star; return [rx, ry, rz]; };
    const o = [0, 0, 0]; let r = flo(1); rigToWorld(ps, r[0], r[1], r[2], o); setFoot(ps.fL, o[0], o[1], o[2], yaw + 0.3 * e); r = flo(-1); rigToWorld(ps, r[0], r[1], r[2], o); setFoot(ps.fR, o[0], o[1], o[2], yaw - 0.3 * e);
    if (s < 0 || s > 1) { setFoot(ps.fL, x + left[0] * lat, gy + D.ankleH, z + left[1] * lat, yaw); setFoot(ps.fR, x - left[0] * lat, gy + D.ankleH, z - left[1] * lat, yaw); }
    ps.sy = 1 - 0.07 * dip; ps.sx = 1 / sqrt(ps.sy); a.air = s >= 0 && s <= 1; a.airH = air; a.phase = a.air ? 'air' : (dip > 0 ? 'crouch' : 'land');
    setArm(ps.aL, 0.04, -0.262, -0.12 * dip * 0 + 0.015); ps.aL[3] -= 0.14 * dip * (t < T ? 1 : 0); ps.aR[3] -= 0.14 * dip * (t < T ? 1 : 0); mixArm(ps.aL, 0.2, 0.24, 0.04, e); mixArm(ps.aR, -0.2, 0.24, 0.04, e);
    ps.capeP += 0.5 * sin(PI * clamp(s)) * 1.0 - 0.2 * dip + 0.4 * (s > 0.5 ? (s - 0.5) : 0); ps.tPitch += -0.1 * dip * (t < T ? 1 : 0) + 0.12 * e; ps.hairP += 0.4 * e; ps.hPitch += -0.05 * e;
  } else {
    setFoot(ps.fL, x + left[0] * lat, gy + D.ankleH, z + left[1] * lat, yaw); setFoot(ps.fR, x - left[0] * lat, gy + D.ankleH, z - left[1] * lat, yaw); a.air = false; a.airH = 0; a.phase = 'stand';
    bounce(a, ps, t, amp, 0.034); armsIdle(a, ps, t, amp); ps.pRoll = 0.04 * amp * sin(TAU * (t / (4 * PERIOD) - a.ph / PERIOD / 4)); ps.tRoll -= ps.pRoll * 0.8;
    if (popI.k === 0) { /* ripple leap is in the leap list */ }
    if (popI.k >= 2 && popI.k <= 3 && popI.wave > 0) mixArm(ps.aR, -0.15, 0.28 + 0.03 * wave(t, a.seed), 0.07, popI.wave);
    if (popI.k >= 1 && popI.sy !== 1 && popI.k !== 4) { ps.sy = popI.sy; ps.sx = popI.sx; }
    if (t >= 287.6) finaleArms(a, ps, t, amp);
  }
  ps.hairP += 0; gaze(a, ps, t, C, 0, 0.3, 0.6, a.ev, 1.0); lifeLayer(a, ps, t, amp);
}

// ---------------------------------------------------------------- props: stool, pail, milk, stream, splash (one set per maid)
function buildMaidProps(i) {
  const m = MARKS[8][i]; const g = new THREE.Group(); const gy = groundY(m.stool[0], m.stool[2]);
  const P = new Parts(false); // stool
  P.cyl(null, '#b97a3d', 0.1, 0.1, 0.03, [m.stool[0], gy + 0.165, m.stool[2]], [0, 0, 0], 18); P.cyl(null, '#d79a58', 0.075, 0.075, 0.006, [m.stool[0], gy + 0.182, m.stool[2]], [0, 0, 0], 18);
  for (const a of [0.4, 2.5, 4.6]) P.cyl(null, '#8a5a2a', 0.012, 0.016, 0.16, [m.stool[0] + cos(a) * 0.07, gy + 0.08, m.stool[2] + sin(a) * 0.07], [sin(a) * 0.12, 0, -cos(a) * 0.12], 8);
  // pail
  const px = m.pail[0], pz = m.pail[2]; P.cyl(null, '#c9ced8', 0.1, 0.078, 0.16, [px, gy + 0.08, pz], [0, 0, 0], 20); P.tor(null, '#9aa0b0', 0.1, 0.008, [px, gy + 0.16, pz], [PI / 2, 0, 0]); P.tor(null, '#e0535f', 0.09, 0.006, [px, gy + 0.11, pz], [PI / 2, 0, 0]);
  P.tor(null, '#8a8a98', 0.1, 0.005, [px, gy + 0.16, pz], [0, 0, 0], PI);
  const mesh = new THREE.Mesh(P.merge(), MAT); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.08, 0.1, 20), MILK); milk.position.set(px, gy + 0.05, pz); g.add(milk);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 1, 6), MILK); stream.visible = false; stream.castShadow = false; g.add(stream);
  const splash = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 6), MILK); splash.visible = false; splash.castShadow = false; g.add(splash);
  return { g, milk, stream, splash, gy, px, pz };
}
const _Y = new V3(0, 1, 0), _sv = new V3(), _ev = new V3();
function updateMaidProps(a, t, C) {
  const pr = a.props; const level = a.milk; const topY = pr.gy + 0.035 + 0.085 * level; pr.milk.scale.y = max(0.05, (topY - pr.gy) / 0.1); pr.milk.position.y = pr.gy + (topY - pr.gy) / 2;
  if (a.phase === 'milk' && a.sqNow > 0) {
    const ud = cowAt(a.i, t, C.ctx).udder; _sv.set(ud[0], ud[1] - 0.02, ud[2]); _ev.set(pr.px, topY + 0.004, pr.pz); const d = _ev.clone().sub(_sv); const len = d.length(); const k = clamp(max(a.sq[0], a.sq[1]) * 3);
    pr.stream.visible = true; pr.stream.position.copy(_sv).addScaledVector(d, 0.5); pr.stream.scale.set(1, len, 1); pr.stream.quaternion.setFromUnitVectors(_Y, d.normalize()); pr.stream.scale.x = pr.stream.scale.z = 0.6 + 0.4 * k;
    pr.splash.visible = true; pr.splash.position.set(pr.px, topY + 0.006, pr.pz); const sp = 0.6 + 0.9 * k; pr.splash.scale.set(sp, 0.35 * sp, sp);
  } else { pr.stream.visible = false; pr.splash.visible = false; }
}

// ---------------------------------------------------------------- the module
export function buildCrowd(ctx = {}) {
  const group = new THREE.Group(); group.name = 'crowd'; const actors = [];
  const bad = [variationReport(MAIDS), variationReport(LADIES), variationReport(LORDS)]; if (bad.some((b) => b.length)) console.warn('TwelveCrowd: pairs differing in < 2 attributes', bad);
  const mkActor = (g, i, kind, specIn, mark) => {
    const spec = fillSpec(kind, specIn); const p = buildPerson(spec); p.root.visible = false; group.add(p.root);
    const a = { id: `g${g}_${i}`, g, i, kind, p, spec, mark, ps: newPose(), seed: hash2(g, i), r1: hash2(g, i + 50), ph: (hash2(g, i + 9) - 0.5) * 0.12, energy: 0.86 + 0.28 * hash2(g, i + 3), vis: false, gap: [99, 99], sq: [0, 0], phase: '', sched: groupSchedule(g), tAppear: CROWD_TUNING.appear[g], milk: 0, wf: 0, air: false, airH: 0, welcome: null };
    actors.push(a); return a;
  };
  const shortest = (specs) => specs.reduce((bi, s, k) => (s.h < specs[bi].h ? k : bi), 0);
  // maids
  const tUpBase = beat(413);
  for (let i = 0; i < 8; i++) {
    const m = MARKS[8][i]; const a = mkActor(8, i, 'maid', MAIDS[i], { x: m.stool[0], z: m.stool[2], h: 0 }); a.props = buildMaidProps(i); group.add(a.props.g);
    a.tS = CROWD_TUNING.appear[8] + i * 0.05; a.tSit = CROWD_TUNING.maidSeatAt + (i % 3) * 0.05; a.tUp = tUpBase + hash2(8, i + 21) * 0.25; a.ev = buildEvents(8, i, 8, i); if (i === shortest(MAIDS)) { const e = a.ev[0]; e.t += 0.12; }
    a.welcome = [GIFT[8][0] + 0.2, GIFT[8][0] + 1.5, 7.5, -21.0];
  }
  // ladies
  const ladyIdx = [...LADIES.keys()];
  for (let i = 0; i < 9; i++) {
    const m = MARKS[9][i]; const a = mkActor(9, i, 'lady', LADIES[i], { x: m.p[0], z: m.p[2], h: m.h }); a.chain = i < 5 ? 0 : 1; a.tS = CROWD_TUNING.appear[9]; a.tWalkEnd = CROWD_TUNING.ladyWalkEnd;
    a.ev = buildEvents(9, i, 9, i); if (i === shortest(LADIES)) a.ev[0].t += 0.12; a.welcome = [GIFT[9][0] + 0.2, GIFT[9][0] + 1.5, -8.5, -27.6];
    const offX = a.chain === 1 ? 0.3 : 0; a.walker = makeWalker([[m.p[0] + offX, m.p[2] - CROWD_TUNING.walkKLady * (a.tWalkEnd - a.tS)], [m.p[0], m.p[2]]], LADIES[i].h, a.tS, a.tWalkEnd - a.tS, { yawAt: () => 0, side0: 1 });
    // twirls in turn: one lady per two beats, rounds in verses 9..12 and all together on the ta-da
    a.tw = []; for (let v = 9; v <= 12; v++) { let K0 = Math.ceil((GIFT[v - 1][1] - PHASE) / PERIOD) + 1 + 2 * i; for (let tries = 0; tries < 6 && a.ev.some((e) => e.k >= 2 && e.k <= 3 && e.t > beat(K0) - 0.8 && e.t < beat(K0) + 2 * PERIOD + 1.0); tries++) K0 += 2; a.tw.push(beat(K0)); } a.tw.push(beat(499));
    const bi0 = (a.tWalkEnd + 0.3 - PHASE) / PERIOD; a.c0 = Math.ceil(bi0 / 2); const c1 = Math.ceil((306 - PHASE) / PERIOD / 2); a.eff = []; a.cum = []; a.effAmp = []; let cnt = 0;
    for (let c = a.c0; c <= c1; c++) { const T = beat(2 * c); const ok = !a.tw.some((Ts) => T + PERIOD + 0.1 > Ts - 0.55 && T - 0.1 < Ts + 2 * PERIOD + 0.55) && !inFreezeHold(T); a.eff.push(ok); a.cum.push(cnt); if (ok) { cnt++; a.effAmp.push(ampBase(a, T)); } }
  }
  // lords
  const order = [...LORDS.keys()].sort((x, y) => MARKS[10][x].p[0] - MARKS[10][y].p[0]);
  for (let i = 0; i < 10; i++) {
    const m = MARKS[10][i]; const a = mkActor(10, i, 'lord', LORDS[i], { x: m.p[0], z: m.p[2], h: 0 }); a.ev = buildEvents(10, order.indexOf(i), 10, i); if (i === shortest(LORDS)) a.ev[0].t += 0.12; a.welcome = [GIFT[10][0] + 0.2, GIFT[10][0] + 1.5, 9.5, -33.0];
    const Ev = { x: -0.6, z: -0.8 }; const L = CROWD_TUNING.lordLeapLen * CROWD_TUNING.lordLeaps; a.start = [m.p[0] + Ev.x * L, m.p[2] + Ev.z * L]; a.hopYaw = atan2(-Ev.x, -Ev.z); const half = i < 5 ? 0 : 1; a.half = half;
    a.hops = []; for (let k = 0; k < CROWD_TUNING.lordLeaps; k++) { const f0 = k / CROWD_TUNING.lordLeaps, f1 = (k + 1) / CROWD_TUNING.lordLeaps; a.hops.push({ ya: k < CROWD_TUNING.lordLeaps - 2 ? a.hopYaw : k === CROWD_TUNING.lordLeaps - 2 ? a.hopYaw : a.hopYaw * 0.5, yb: k < CROWD_TUNING.lordLeaps - 2 ? a.hopYaw : k === CROWD_TUNING.lordLeaps - 2 ? a.hopYaw * 0.5 : 0, T: beat(CROWD_TUNING.lordHopBeat + 2 * k + half), x0: lerp(a.start[0], m.p[0], f0), z0: lerp(a.start[1], m.p[2], f0), x1: lerp(a.start[0], m.p[0], f1), z1: lerp(a.start[1], m.p[2], f1) }); }
    const star = []; const addStar = (T) => { if (T < a.hops[a.hops.length - 1].T + 1.0) return; if (inFreeze(T - 0.12, T + 0.54)) return; star.push(T); };
    for (const e of a.ev) if (e.k <= 1) addStar(e.t); if (a.ev.length) addStar(301.47);
    for (const [wa, wb] of a.sched.win.slice(1)) { const k0 = Math.ceil((wa - PHASE) / PERIOD); for (let k = k0; beat(k) < wb - 0.6; k++) if ((k + half) % 2 === 0) addStar(beat(k)); }
    for (let k = Math.ceil((287.7 - PHASE) / PERIOD); beat(k) < 289.3; k++) if ((k + half) % 2 === 0) addStar(beat(k));
    star.sort((p, q) => p - q); const keep = []; let lastT = -1e9; for (const T of star) if (T - lastT >= 0.7) { keep.push(T); lastT = T; }
    a.lp = [...a.hops, ...keep.map((T) => ({ ya: 0, yb: 0, T, x0: m.p[0], z0: m.p[2], x1: m.p[0], z1: m.p[2] }))].sort((p, q) => p.T - q.T);
  }
  const C = { lx: 0, lz: 30, cowVer: 0, ctx };
  const evalAll = (t, camera) => {
    C.noCam = !camera?.position; if (camera?.position) { C.lx = camera.position.x; C.lz = camera.position.z; }
    C.cowVer = cowVerN; for (const a of actors) { const vis = t >= a.tAppear; a.vis = vis; a.p.root.visible = vis; }
    for (const a of actors) {
      if (!a.vis) { if (a.props) { a.props.stream.visible = false; a.props.splash.visible = false; } continue; }
      const ps = a.ps; resetPose(ps, a);
      if (a.g === 8) poseMaid(a, t, C, ps); else if (a.g === 9) poseLady(a, t, C, ps); else poseLord(a, t, C, ps);
    }
    ladyChains(actors.filter((a) => a.g === 9), t);
    for (const a of actors) { if (!a.vis) continue; applyPose(a.p, a.ps); if (a.props) updateMaidProps(a, t, C); }
  };
  const seg = (a) => ({ id: a.id, group: a.g, kind: a.kind, pos: [a.ps.x, a.ps.y, a.ps.z], head: [...a.ps.head], visible: a.vis, feet: [[...a.ps.fL.slice(0, 3)], [...a.ps.fR.slice(0, 3)]], hands: [[...a.ps.handL], [...a.ps.handR]], clr: a.clr || null, faceYawDeg: Math.round(wrapPi(a.ps.faceYaw) * 573) / 10, gazeDeg: Math.round((a.ps.hYaw + a.ps.tYaw) * 573) / 10, lensYawDeg: Math.round(abs(wrapPi(a.ps.faceYaw)) * 573) / 10, contacts: a.g === 8 ? { real: a.udNow && a.G ? [0, 1].map((k) => Math.hypot(...(k ? a.ps.handR : a.ps.handL).map((v, q) => v - a.udNow[q])) - a.G.hr) : null, dbg: [a.ps.py, a.ps.tPitch, a.ps.pPitch, a.ps.hPitch, a.ps.neckZ, a.ps.y, a.G ? a.G.seatY : 0], fit: a.fit, lean: a.G ? a.G.lean : 0, neck: a.G ? a.G.neck / a.p.D.H : 0, phase: a.phase, palmGap: [...a.gap], pail: a.milk } : a.g === 9 ? { phase: a.phase, pivotDrift: a.pivotDrift } : { phase: a.phase, air: a.air, apex: a.airH }, build: a.p.D.b, h: a.p.D.H, pops: a.ev.map((e) => [Math.round(e.t * 1000) / 1000, e.k, e.v]) });
  return {
    group, actors,
    ready: cowLoad,
    update(t, camera) { evalAll(t, camera); },
    probe(t) { evalAll(t, null); if (globalThis.__crowdClr) for (const a of actors) if (a.g === 8 && a.vis) a.clr = maidClearance(a, t); return { members: actors.map(seg), stats: { maids: actors.filter((a) => a.g === 8).length, ladies: actors.filter((a) => a.g === 9).length, lords: actors.filter((a) => a.g === 10).length } }; },
    info: { walkSpeeds: () => ({ maid: actors[0].walker?.speed, lady: actors[8].walker.speed }) },
  };
}
// ---------------------------------------------------------------- numeric clearance of a seated maid's real skinned mesh against the real cow (ellipsoid body + belly + legs + udder), used by the probe
const _cv = new THREE.Vector3();
const ellD = (px, py, pz, c, ax) => { const x = (px - c[0]) / ax[0], y = (py - c[1]) / ax[1], z = (pz - c[2]) / ax[2]; const k0 = Math.hypot(x, y, z); const k1 = Math.hypot(x / ax[0], y / ax[1], z / ax[2]); return (k0 - 1) * k0 / (k1 || 1e-6); };
function maidClearance(a, t, stride = 2) {
  const i = a.i, m = MARKS[8][i].cow, gyc = groundY(m[0], m[2]); const ud = cowAt(i, t).udder; const s = (ud[1] - gyc) / 0.30;
  const cc = [m[0], gyc + 0.59 * s, m[2]]; const body = [0.305 * s, 0.30 * s, 0.58 * s]; const bel = [m[0], gyc + 0.47 * s, m[2] + 0.05 * s], belA = [0.27 * s, 0.2 * s, 0.5 * s]; const udc = [m[0], gyc + 0.31 * s, m[2] - 0.26 * s], udA = [0.15 * s, 0.12 * s, 0.14 * s];
  const mesh = a.p.mesh; a.p.root.updateMatrixWorld(true); mesh.skeleton.update(); const pos = mesh.geometry.attributes.position, si = mesh.geometry.attributes.skinIndex; const out = { head: 9, torso: 9, arm: 9 };
  for (let v = 0; v < pos.count; v += stride) {
    mesh.getVertexPosition(v, _cv); _cv.applyMatrix4(mesh.matrixWorld); const b = BONE_NAMES[si.getX(v)]; const cls = b === 'head' || b === 'hair' ? 'head' : (b === 'shL' || b === 'shR' || b === 'elL' || b === 'elR') ? 'arm' : 'torso';
    let d = Math.min(ellD(_cv.x, _cv.y, _cv.z, cc, body), ellD(_cv.x, _cv.y, _cv.z, bel, belA));
    for (const lx of [-1, 1]) for (const lz of [-1, 1]) { const lx0 = m[0] + lx * 0.15 * s, lz0 = m[2] + lz * 0.33 * s; const dy = _cv.y - clamp(_cv.y, gyc, gyc + 0.46 * s); d = Math.min(d, Math.hypot(_cv.x - lx0, dy, _cv.z - lz0) - 0.07 * s); }
    if (globalThis.__crowdClr === 3) { const bb = (out.bb = out.bb || {}); const q = (bb[b] = bb[b] || [9e9, -9e9, 9e9, -9e9, 9e9, -9e9, 0]); q[0] = Math.min(q[0], _cv.x); q[1] = Math.max(q[1], _cv.x); q[2] = Math.min(q[2], _cv.y); q[3] = Math.max(q[3], _cv.y); q[4] = Math.min(q[4], _cv.z); q[5] = Math.max(q[5], _cv.z); q[6]++; }
    if (cls !== 'arm') d = Math.min(d, ellD(_cv.x, _cv.y, _cv.z, udc, udA)); if (d < out[cls]) { out[cls] = d; if (globalThis.__crowdClr === 2) out[cls + 'P'] = [_cv.x - cc[0], _cv.y - gyc, _cv.z - cc[2], b]; }
  }
  return out;
}
const inFreezeHold = (T) => FREEZES.some(([a, b]) => T + PERIOD > a - 0.2 && T < b + 0.2);
function ampBase(a, T) { let k = 0.4 + 0.6 * a.sched.sung(T); if (T >= 254.76) k = max(k, 0.55); if (T >= 287.6) k = 1; return k; }
