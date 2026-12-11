// Episode 51 VERSION 2 (opt-in twelve2, a copy of TwelveCrowd.js evolved): the CROWD module = group 8 eight maids a-milking, group 9 nine ladies dancing, group 10 ten lords a-leaping.
// Every person is ONE skinned toy mesh (vertex colours, rigid weights) + one blinking eyes mesh, driven by a small rig with two-bone IK:
// feet are planted in world space (stance foot slip 0 by construction), hands reach real targets (the cow's udder, a neighbour's hand).
// All animation is a PURE FUNCTION OF SONG TIME t (no state, no Math.random at runtime). Opt-in: only the Twelve stage imports this file.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cowPose } from './TwelveAnimals2.js';
import { PERIOD, PHASE, beat, nearestBeat, clamp, smooth, lerp, ramp, D2R, MARKS, APPEAR, GIFT, PARTRIDGE_LINE, VERSE_START, groundY, G3, LADIES_BAND, LADIES_MOVE, DECK_GAPS, DECK_POLES, LORD_POSTS, LORD_LIGHT_T0, lordLit, LORD_LOOP, PIPER_MARKS, PIPER_BOARD, PIPER_UNLOAD, piperPlan, drummerAt, DRUMMER_MARCH, BUS_E6, SHOP_DOOR, busAt, makePath } from './TwelveData2.js';
import { buildMarchers } from './TwelveCrowd2March.js';
import { domeGeo, bandGeo, ringAt, tubeGeo, ePt, growE } from './TwelveCrowd2Fit.js';

const { PI, sin, cos, sqrt, abs, min, max, atan2, floor, acos } = Math;
const TAU = PI * 2;
const frac = (x) => x - floor(x);
const ease = smooth;
const wrapPi = (a) => { a %= TAU; if (a > PI) a -= TAU; if (a < -PI) a += TAU; return a; };

/** build-lead tunables (arrival path lengths in metres; the ENTER data says 5 m but adult walking must stay <= 0.7-0.8 m/s inside the time the song gives) */
export const CROWD_TUNING = { appear: { 8: 123.98, 9: 150.64, 10: 180.12 }, walkKMaid: 0.37, walkKLady: 0.5, maidSeatAt: 125.8, ladyWalkEnd: 153.3, lordLeapLen: 0.65, lordLeaps: 2, lordHopBeat: 299 };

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
  if (F.gls || spec.glasses) { for (const s of [-1, 1]) P.tor('head', '#2a2a36', F.eye * H * 1.55, 0.0048 * H, [s * F.ex * H, ey, z(F.ex * H, ey) + 0.005 * H]); P.cyl('head', '#2a2a36', 0.0042 * H, 0.0042 * H, 0.03 * H, [0, ey - 0.002 * H, z(0, ey) + 0.011 * H], [0, 0, PI / 2], 6); }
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

/** hair and headwear (head-local coordinates; origin at the head pivot). HEADWEAR IS FITTED: every dome/band is built on the analytic hair ellipsoid E (or the skull when bald) grown by 0.5 mm, so its inner surface is 0-5 mm from the hair (spec._fit reports it). */
const HAIRCAP = { bob: [[1.04, 0.92, 1.05], 0.025, -0.025], braids: [[1.02, 0.9, 1.03], 0.025, -0.025], bun: [[1.02, 0.9, 1.03], 0.025, -0.025], curls: [[1.0, 0.85, 1.0], 0.04, -0.025], pigtails: [[1.02, 0.9, 1.03], 0.025, -0.025], long: [[1.04, 0.95, 1.05], 0.025, -0.025], ponytail: [[1.02, 0.9, 1.03], 0.025, -0.025], bangs: [[1.03, 0.9, 1.04], 0.025, -0.025], afro: [[1.04, 0.95, 1.0], 0.035, -0.045], short: [[1.02, 0.86, 1.03], 0.02, -0.025], pixie: [[1.02, 0.86, 1.03], 0.02, -0.025], wavy: [[1.05, 0.95, 1.05], 0.025, -0.025], twinbuns: [[1.02, 0.9, 1.03], 0.025, -0.025], crownbraid: [[1.02, 0.9, 1.03], 0.025, -0.025], curly: [[1.02, 0.9, 1.03], 0.025, -0.025] };
function hairEll(style, D) {
  const { H, R, headC } = D; if (style === 'bald') return { c: [0, headC, 0], r: [R, R * 0.97, R * 0.99] };
  const [sc, dy, dz] = HAIRCAP[style] || HAIRCAP.short; const k = style === 'afro' ? 1.12 * 1.04 : 1.04; return { c: [0, headC + dy * H, dz * H], r: [R * k * sc[0], R * k * sc[1], R * k * sc[2]] };
}
const WEAR_COVERS = new Set(['bonnet', 'scarf', 'beret', 'feathercap', 'tricorn']); // domes over the hair: no fringe/bun pokes through
function buildHair(P, D, spec) {
  const { H, R, headC } = D; const hc = spec.hair; const style = spec.hairStyle; const top = headC; const wear = spec.wear || null; const covered = wear && WEAR_COVERS.has(wear.type);
  const E = hairEll(style, D); spec._fit = spec._fit || [];
  const cap = (sc = [1.02, 0.9, 1.03], dy = 0.025, dz = -0.025) => P.ball('head', hc, R * (style === 'afro' ? 1.12 * 1.04 : 1.04), [0, top + dy * H, dz * H], sc, [0, 0, 0], 24);
  const fringe = () => { if (covered) return; for (let i = -3; i <= 3; i++) P.ball('head', hc, 0.048 * H, [i * 0.04 * H, top + 0.1 * H - abs(i) * 0.006 * H, 0.1 * H], [0.9, 1, 0.8]); };
  const ribbon = spec.ribbon || '#e0353a';
  switch (style) {
    case 'bob': cap([1.04, 0.92, 1.05]); for (const s of [-1, 1]) P.ball('head', hc, 0.07 * H, [s * 0.145 * H, top - 0.05 * H, -0.02 * H], [0.85, 1.55, 1.1]); P.ball('head', hc, 0.15 * H, [0, top - 0.04 * H, -0.09 * H], [1.05, 1.1, 0.7]); fringe(); break;
    case 'braids': cap(); fringe(); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) P.ball('hair', hc, 0.036 * H, [s * 0.15 * H, top - (0.045 + k * 0.058) * H, -0.03 * H], [1, 1.25, 1]); P.tor('hair', ribbon, 0.034 * H, 0.009 * H, [s * 0.15 * H, top - 0.045 * H, -0.03 * H], [PI / 2, 0, 0]); P.ball('hair', ribbon, 0.03 * H, [s * 0.15 * H, top - 0.225 * H, -0.03 * H], [1.5, 0.8, 0.7]); P.ball('hair', ribbon, 0.022 * H, [s * 0.15 * H, top - 0.235 * H, -0.03 * H + 0.03 * H], [0.8, 1.5, 0.5]); } break;
    case 'bun': cap(); fringe(); P.ball('head', hc, 0.07 * H, [0, top + 0.155 * H, -0.05 * H]); P.tor('head', '#ff8fb0', 0.07 * H, 0.012 * H, [0, top + 0.11 * H, -0.045 * H], [PI / 2 - 0.3, 0, 0]); break;
    case 'twinbuns': cap(); fringe(); for (const s of [-1, 1]) { P.ball('head', hc, 0.06 * H, [s * 0.1 * H, top + 0.15 * H, -0.04 * H]); P.tor('head', ribbon, 0.06 * H, 0.01 * H, [s * 0.1 * H, top + 0.105 * H, -0.04 * H], [PI / 2 - 0.2, 0, 0]); } break;
    case 'crownbraid': cap(); fringe(); { const r = ringAt(E, 0.38 * E.r[1], 0.004); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; if (abs(wrapPi(a)) < 0.7) continue; P.ball('head', hc, 0.026 * H, [sin(a) * r.rx, r.y + 0.0, cos(a) * r.rz + E.c[2]], [1, 0.8, 1]); } } break;
    case 'curls': cap([1.0, 0.85, 1.0], 0.04); for (let i = 0; i < 11; i++) { const a = -2.5 + i * 0.5; P.ball('head', hc, 0.054 * H, [sin(a) * 0.145 * H, top + 0.07 * H + cos(a) * 0.05 * H, cos(a) * 0.13 * H - 0.045 * H], [1, 1, 1]); } break;
    case 'curly': cap(); fringe(); for (let i = 0; i < 9; i++) { const a = -1.9 + i * 0.475; P.ball('head', hc, 0.045 * H, [sin(a) * 0.15 * H, top - 0.02 * H, cos(a) * 0.13 * H - 0.05 * H]); } break;
    case 'pigtails': cap(); fringe(); for (const s of [-1, 1]) { P.ball('hair', hc, 0.058 * H, [s * 0.14 * H, top + 0.1 * H, -0.01 * H]); P.ball('hair', '#ffd34d', 0.026 * H, [s * 0.14 * H, top + 0.075 * H, -0.01 * H]); P.cap('hair', hc, 0.034 * H, 0.1 * H, [s * 0.165 * H, top + 0.02 * H, -0.01 * H], [0, 0, s * 0.2]); } break;
    case 'long': cap([1.04, 0.95, 1.05]); fringe(); P.ball('hair', hc, 0.17 * H, [0, top - 0.1 * H, -0.075 * H], [1.0, 1.9, 0.55]); break;
    case 'ponytail': cap(); fringe(); P.ball('head', '#ff6f90', 0.025 * H, [0.0, top + 0.07 * H, -0.145 * H]); P.cap('hair', hc, 0.045 * H, 0.16 * H, [0, top - 0.02 * H, -0.18 * H], [-0.2, 0, 0]); break;
    case 'bangs': cap([1.03, 0.9, 1.04]); if (!covered) for (let i = -4; i <= 4; i++) P.ball('head', hc, 0.046 * H, [i * 0.032 * H, top + 0.098 * H, 0.098 * H + (4 - abs(i)) * 0.004 * H], [0.8, 1.15, 0.8]); P.ball('head', hc, 0.14 * H, [0, top - 0.02 * H, -0.09 * H], [1.1, 1.1, 0.7]); break;
    case 'afro': for (let i = 0; i < 16; i++) { const a = i * 2.4, e = acos(1 - (i + 0.5) / 8); const rr = 0.14 * H; P.ball('head', hc, 0.06 * H, [sin(e) * cos(a) * rr * 1.15, top + 0.02 * H + cos(e) * rr * 0.95, sin(e) * sin(a) * rr - 0.045 * H], [1, 1, 1]); } cap([1.0, 0.95, 1.0], 0.035, -0.045); break;
    case 'short': cap([1.02, 0.86, 1.03], 0.02); fringe(); break;
    case 'pixie': cap([1.02, 0.86, 1.03], 0.02); for (let i = -3; i <= 3; i++) P.ball('head', hc, 0.03 * H, [i * 0.04 * H, top + 0.095 * H - abs(i) * 0.012 * H, 0.1 * H], [0.9, 1.3, 0.6], [0.5, 0, 0]); break;
    case 'wavy': cap([1.05, 0.95, 1.05]); if (!covered) for (let i = 0; i < 7; i++) P.ball('head', hc, 0.05 * H, [(i - 3) * 0.045 * H, top + 0.1 * H + sin(i * 2) * 0.01 * H, 0.1 * H], [1, 0.8, 0.8]); for (const s of [-1, 1]) P.ball('head', hc, 0.06 * H, [s * 0.15 * H, top - 0.06 * H, -0.02 * H], [0.8, 1.5, 1]); break;
    case 'bald': P.ball('head', hc, R * 0.99, [0, top - 0.035 * H, -0.095 * H], [1.0, 0.7, 0.55]); break;
    default: break;
  }
  if (wear) buildWear(P, D, spec, E, wear);
  // facial hair, glasses
  if (spec.mustache) for (const s of [-1, 1]) P.cap('head', hc, 0.012 * H, 0.05 * H, [s * 0.036 * H, headC - 0.057 * H, sqrt(max(1e-6, R * R - 0.0013 * H * H - (0.057 * H) ** 2)) + 0.008 * H], [0, 0, PI / 2 - s * 0.45]);
  if (spec.beard) P.ball('head', spec.beardColor || hc, R * 0.72, [0, headC - 0.095 * H, 0.04 * H], [1.0, 0.66, 0.85], [0, 0, 0], 16);
  if (spec.sideburns) for (const s of [-1, 1]) P.ball('head', hc, 0.035 * H, [s * 0.145 * H, headC - 0.03 * H, 0.04 * H], [0.7, 1.5, 0.8]);
}
const dome = (P, E, rim, color, o = {}) => { const d = domeGeo(E, rim, o.gap ?? 0.0003, o.shell ?? 0.0015, 40, 12); P.add(d.geo, 'head', color); return d; };
const rimF = (front, side, back) => (phi) => { const a = abs(wrapPi(phi)); return a < 0.5 ? front : a < PI / 2 ? lerp(front, side, (a - 0.5) / (PI / 2 - 0.5)) : lerp(side, back, (a - PI / 2) / (PI / 2)); };
/** headwear. types: bonnet (frill), scarf (chin-tied), beret, flowers, crown, tallcrown, circlet, roundcrown, feathercap, tricorn, headband (v2 additions) */
function buildWear(P, D, spec, E, w) {
  const { H, R, headC } = D; const c1 = w.color || '#ffffff', c2 = w.trim || '#e0535f'; const skull = { c: [0, headC, 0], r: [R, R * 0.97, R * 0.99] }; const fit = (name, f) => spec._fit.push({ name, ...f });
  const tie = (rimPts, side, r, color) => { // a tie from the rim at the ear down the cheek to the chin knot, on the skull surface + 3 mm
    const pts = []; const phi0 = side * 1.45, phi1 = side * 0.3; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(ePt(skull, lerp(phi0, phi1, u), lerp(1.62, 2.5, u) + 0.05 * sin(PI * u), 0.0035 + r)); } P.add(tubeGeo(pts, r, 5), 'head', color); return pts[pts.length - 1];
  };
  if (w.type === 'bonnet') { const d = dome(P, E, rimF(1.34, 1.66, 1.9), c1); fit('bonnet', d.fit.min != null ? d.fit : {}); P.add(tubeGeo(d.rim.filter((p, k) => k % 1 === 0), 0.007 * H, 6, true), 'head', c1); const f = d.rim.filter((q, k) => abs(wrapPi(k / d.rim.length * TAU)) < 1.2); P.add(tubeGeo(f, 0.012 * H, 6), 'head', c1); const a = tie(d.rim, 1, 0.005, c2), b = tie(d.rim, -1, 0.005, c2); for (const s of [-1, 1]) P.ball('head', c2, 0.03 * H, [(a[0] + b[0]) / 2 + s * 0.03 * H, a[1] - 0.004, a[2] + 0.004], [1.3, 0.8, 0.6], [0, 0, s * 0.4]); P.ball('head', c2, 0.014 * H, [(a[0] + b[0]) / 2, a[1] - 0.004, a[2] + 0.006]); P.ball('head', c2, 0.03 * H, ePt(E, 0, 0.15, 0.008)); }
  else if (w.type === 'scarf') { const d = dome(P, E, rimF(1.3, 1.7, 1.95), c1); fit('scarf', d.fit); P.add(tubeGeo(d.rim, 0.009 * H, 6, true), 'head', c2); for (let i = 0; i < 16; i++) P.ball('head', c2, 0.012 * H, ePt(E, i * 2.4, 0.2 + (i * 0.173) % 1.0, 0.0045 + 0.004), [1, 1, 0.4]); const a = tie(d.rim, 1, 0.008, c1), b = tie(d.rim, -1, 0.008, c1); P.ball('head', c1, 0.026 * H, [(a[0] + b[0]) / 2, a[1] - 0.006, a[2] + 0.004], [1.4, 0.9, 0.9]); for (const s of [-1, 1]) P.cap('head', c1, 0.011 * H, 0.05 * H, [(a[0] + b[0]) / 2 + s * 0.02 * H, a[1] - 0.04 * H, a[2] + 0.006], [0, 0, s * 0.3]); }
  else if (w.type === 'beret') { const d = dome(P, E, rimF(1.0, 1.1, 1.16), c1); fit('beret', d.fit); P.ball('head', c1, E.r[0] * 1.13, [E.c[0] - 0.02 * H, E.c[1] + 0.02 * H, E.c[2]], [1, 0.34, 1.0], [0.1, 0, 0.22], 20); P.add(tubeGeo(d.rim, 0.006 * H, 6, true), 'head', c2); P.cyl('head', c2, 0.01 * H, 0.012 * H, 0.04 * H, [E.c[0] + 0.02 * H, E.c[1] + E.r[1] * 0.46, E.c[2]], [0, 0, 0.2], 6); }
  else if (w.type === 'headband') { const y0 = 0.46 * E.r[1], y1 = y0 + 0.07 * E.r[1]; P.add(bandGeo(E, y0, y1, 0.0005, 0.004, 40), 'head', c1); fit('headband', { min: 0.5, max: 4.5, n: 24 }); P.ball('head', c2, 0.035 * H, [E.r[0] * 0.88, E.c[1] + y1, E.c[2] + 0.2 * E.r[2]], [0.8, 1, 1]); }
  else if (w.type === 'flowers') { const y = 0.6 * R; const cc = w.colors || ['#ff6f9a', '#ffd34d', '#ffffff']; const n = 14; fit('flowers', { min: 0.0, max: 3.0, n }); for (let i = 0; i < n; i++) { const a = i / n * TAU; const yy = y - 0.12 * R * (1 - cos(a)) * 0.5 * 0 - 0.2 * R * 0.0 + (-0.22 * R) * (1 - cos(a)) / 2 * (cos(a) < 0 ? 1 : 0.4); const r = ringAt(E, yy, 0); const fx = sin(a) * r.rx, fz = E.c[2] + cos(a) * r.rz; const nx = fx / (r.rx * r.rx), nz = (fz - E.c[2]) / (r.rz * r.rz); const nl = Math.hypot(nx, nz) || 1; const rf = 0.034 * H; const col = cc[i % cc.length]; const ox = nx / nl * rf * 0.55, oz = nz / nl * rf * 0.55; P.ball('head', col, rf, [fx + ox, r.y, fz + oz], [1, 0.8, 1], [0, 0, 0], 10); P.ball('head', '#ffe27a', rf * 0.4, [fx + ox * 1.9, r.y, fz + oz * 1.9], [1, 1, 1], [0, 0, 0], 8); const b = (i + 0.5) / n * TAU; const rb = ringAt(E, yy, 0); P.ball('head', '#4da35a', 0.02 * H, [sin(b) * rb.rx * 1.0, rb.y, E.c[2] + cos(b) * rb.rz * 1.0], [1.3, 0.5, 0.9], [0, b, 0], 8); } }
  else if (w.type === 'crown' || w.type === 'tallcrown' || w.type === 'roundcrown' || w.type === 'circlet') {
    const base = 0.36 * R, hgt = w.type === 'tallcrown' ? 0.34 * R : w.type === 'circlet' ? 0.1 * R : 0.24 * R; const gold = w.trim || '#ffd34d'; P.add(bandGeo(E, base, base + hgt, 0.0005, 0.005, 40), 'head', gold); fit(w.type, { min: 0.5, max: 5.0, n: 24 });
    const r1 = ringAt(E, base + hgt, 0.005); const np = w.type === 'tallcrown' ? 5 : w.type === 'circlet' ? 0 : 6;
    for (let i = 0; i < np; i++) { const a = i / np * TAU + 0.3; P.cone('head', gold, 0.032 * H, (w.type === 'tallcrown' ? 0.11 : 0.085) * H, [sin(a) * r1.rx, r1.y + 0.04 * H, E.c[2] + cos(a) * r1.rz], [0, 0, 0], 8); P.ball('head', i % 2 ? '#ff4d5e' : '#4da8ff', 0.014 * H, [sin(a) * r1.rx, r1.y + 0.095 * H, E.c[2] + cos(a) * r1.rz]); }
    if (w.type === 'roundcrown') for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; P.ball('head', i % 2 ? '#ff4d5e' : '#4da8ff', 0.02 * H, [sin(a) * r1.rx, r1.y + 0.02 * H, E.c[2] + cos(a) * r1.rz]); }
    if (w.type === 'circlet') { const r2 = ringAt(E, base + hgt / 2, 0.006); P.ball('head', '#4da8ff', 0.028 * H, [0, r2.y, E.c[2] + r2.rz], [1, 1.2, 0.6]); }
    if (w.cushion) { P.ball('head', w.cushion, R * 0.96, [E.c[0], E.c[1] + E.r[1] * 0.7, E.c[2]], [1.0, 0.35, 1.0], [0, 0, 0], 16); }
  } else if (w.type === 'feathercap') { const d = dome(P, E, rimF(1.18, 1.32, 1.4), c1); fit('feathercap', d.fit); const brim = d.rim.filter((q, k) => abs(wrapPi(k / d.rim.length * TAU)) < 1.0); P.add(tubeGeo(brim, 0.011 * H, 6), 'head', c2); const q = ePt(E, 1.2, 0.5, 0.006); for (let k = 0; k < 5; k++) P.ball('head', w.feather || '#ffffff', 0.034 * H, [q[0] + 0.03 * H * k * 0.6 * -1 + 0.01 * H, q[1] + (0.04 + k * 0.026 - 0.003 * k * k) * H, q[2] - 0.03 * H * k * 0.4], [0.55, 1.3, 0.4], [0, 0, 0.9 - k * 0.12]); P.ball('head', c2, 0.018 * H, q); }
  else if (w.type === 'tricorn') { const d = dome(P, E, rimF(0.98, 1.05, 1.1), c1); fit('tricorn', d.fit); P.add(tubeGeo(d.rim, 0.008 * H, 6, true), 'head', c2); for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + PI; const q = ePt(E, a, 1.0, 0.004); const ox = sin(a) * 0.1 * H, oz = cos(a) * 0.1 * H; P.ball('head', c1, 0.1 * H, [q[0] + ox * 0.55, q[1] + 0.015 * H, q[2] + oz * 0.55], [1.0, 0.1, 0.8], [0, a, k === 1 ? 0.12 : 0.28], 12); P.add(tubeGeo([[q[0], q[1] + 0.005, q[2]], [q[0] + ox * 1.1, q[1] + 0.03 * H, q[2] + oz * 1.1]], 0.008 * H, 5), 'head', c2); } P.ball('head', w.feather || '#ffffff', 0.03 * H, [E.c[0] + 0.08 * H, E.c[1] + E.r[1] * 0.98, E.c[2] + 0.09 * H], [0.6, 1.4, 0.5], [0, 0, -0.4]); }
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

// ---------------------------------------------------------------- the casts (v2, PLAN-V2-A section E): every pair inside a group differs in >= 2 of {height bin, build, hair/headwear, face}
const MAIDS = [
  { h: 1.15, b: 1.0, face: 0, skin: 1, hair: '#5a3520', hairStyle: 'bob', wear: { type: 'bonnet', color: '#ffffff', trim: '#e0535f' }, dress: '#e0535f', apron: ['#ffffff', '#f6b8bf'] },
  { h: 1.22, b: 0.85, face: 1, skin: 3, hair: '#1f1a1a', hairStyle: 'long', wear: { type: 'scarf', color: '#6fa8f0', trim: '#ffffff' }, dress: '#3f7fd8', apron: ['#ffffff', '#b9d6fa'] },
  { h: 1.28, b: 1.25, face: 2, skin: 0, hair: '#e9b44c', hairStyle: 'bun', wear: { type: 'bonnet', color: '#fff3c8', trim: '#3aa15a' }, dress: '#3aa15a', apron: ['#ffffff', '#bfe5c6'] },
  { h: 1.34, b: 0.9, face: 3, skin: 4, hair: '#2a1b14', hairStyle: 'braids', ribbon: '#8a55c8', wear: null, dress: '#8a55c8', apron: ['#ffffff', '#d9c4f2'] },
  { h: 1.18, b: 1.15, face: 4, skin: 2, hair: '#b5532a', hairStyle: 'curly', wear: { type: 'bonnet', color: '#ffffff', trim: '#f08a30' }, dress: '#f08a30', apron: ['#ffffff', '#fbd7b0'] },
  { h: 1.40, b: 1.3, face: 5, skin: 5, hair: '#15110f', hairStyle: 'braids', ribbon: '#27a6a0', wear: null, dress: '#27a6a0', apron: ['#ffffff', '#b4e4e1'] },
  { h: 1.25, b: 0.8, face: 0, skin: 1, hair: '#c9a063', hairStyle: 'long', wear: { type: 'scarf', color: '#f6d15a', trim: '#ffffff' }, dress: '#f2c230', apron: ['#ffffff', '#fbeaa8'] },
  { h: 1.31, b: 1.08, face: 1, skin: 2, hair: '#4a2a22', hairStyle: 'short', wear: { type: 'beret', color: '#d9487e', trim: '#8a1f4a' }, dress: '#d9487e', apron: ['#ffffff', '#f7bfd6'] },
];
const FL = (c) => ({ type: 'flowers', colors: c });
const LADIES = [
  { h: 1.30, b: 1.0, face: 0, skin: 0, hair: '#2a1b14', hairStyle: 'bun', wear: FL(['#ff6f9a', '#ffd34d', '#ffffff']), dress: '#f6b4d0', sash: '#ffffff' },
  { h: 1.45, b: 0.84, face: 1, skin: 4, hair: '#15110f', hairStyle: 'crownbraid', wear: FL(['#ffffff', '#7fb8ff', '#ffd34d']), dress: '#b8d8f8', sash: '#5a8fe0' },
  { h: 1.25, b: 1.2, face: 2, skin: 1, hair: '#8a4a26', hairStyle: 'bob', wear: FL(['#ff9fb4', '#ffffff', '#ffe27a']), dress: '#c9f0c8', sash: '#4da35a' },
  { h: 1.40, b: 1.0, face: 3, skin: 3, hair: '#3a2418', hairStyle: 'curls', wear: FL(['#ffffff', '#ff8f6a', '#c6a0ff']), dress: '#fbe9a0', sash: '#f0a830' },
  { h: 1.33, b: 1.22, face: 4, skin: 2, hair: '#e6b450', hairStyle: 'twinbuns', ribbon: '#8a55c8', wear: FL(['#ffd34d', '#ff6f9a', '#ffffff']), dress: '#d8c4f4', sash: '#8a55c8' },
  { h: 1.27, b: 0.9, face: 5, skin: 5, hair: '#1a1210', hairStyle: 'afro', wear: FL(['#ff5a6a', '#ffffff']), dress: '#ffd0b0', sash: '#e8734a' },
  { h: 1.36, b: 0.82, face: 0, skin: 1, hair: '#b5532a', hairStyle: 'ponytail', wear: FL(['#ffffff', '#7fd9c8', '#ffd34d']), dress: '#b6ece4', sash: '#27a6a0' },
  { h: 1.29, b: 1.1, face: 1, skin: 2, hair: '#caa46a', hairStyle: 'pixie', wear: FL(['#c6a0ff', '#ffffff', '#ff9fb4']), dress: '#f9c0c0', sash: '#d9487e' },
  { h: 1.42, b: 1.0, face: 2, skin: 4, hair: '#241812', hairStyle: 'wavy', wear: FL(['#ff8f6a', '#ffd34d', '#ffffff']), dress: '#e3e8a8', sash: '#8fb02a' },
];
const LORDS = [
  { h: 1.55, b: 0.80, face: 0, skin: 0, hair: '#5a3520', hairStyle: 'short', wear: { type: 'crown', color: '#c8353b', trim: '#ffd34d', cushion: '#c8353b' }, mustache: true, dress: '#e8b83c', trim: '#ffffff', cape: '#b3202f', boots: '#3a2a22', hose: '#f4efe4' },
  { h: 1.30, b: 1.35, face: 1, skin: 2, hair: '#b5532a', hairStyle: 'curls', wear: { type: 'roundcrown', color: '#2f8f57', trim: '#e8d6a8' }, beard: true, beardColor: '#b5532a', dress: '#f4e2b8', trim: '#2f8f57', cape: '#12724a', boots: '#5a3a24', hose: '#e8d6a8', belly: 1.0 },
  { h: 1.42, b: 1.0, face: 2, skin: 1, hair: '#c9a063', hairStyle: 'wavy', wear: { type: 'feathercap', color: '#2547b0', trim: '#ffd34d', feather: '#ffffff' }, dress: '#cfd6e6', trim: '#2547b0', cape: '#2547b0', boots: '#2a2a3a', hose: '#ffffff' },
  { h: 1.34, b: 1.25, face: 3, skin: 4, hair: '#241812', hairStyle: 'bald', wear: { type: 'tallcrown', color: '#c8353b', trim: '#ffd34d' }, dress: '#f6a6b8', trim: '#ffffff', cape: '#6a2a90', boots: '#3a2a22', hose: '#f0e8d8', belly: 1.0, sideburns: true },
  { h: 1.50, b: 0.86, face: 4, skin: 3, hair: '#15110f', hairStyle: 'short', wear: { type: 'circlet', color: '#0f7a86', trim: '#ffd34d' }, mustache: true, dress: '#e8873a', trim: '#ffffff', cape: '#0f7a86', boots: '#3a2a22', hose: '#f4efe4' },
  { h: 1.37, b: 1.0, face: 5, skin: 5, hair: '#2a1b14', hairStyle: 'curly', wear: { type: 'feathercap', color: '#7c1a3c', trim: '#ffd34d', feather: '#f6d15a' }, dress: '#bfe8d0', trim: '#7c1a3c', cape: '#7c1a3c', boots: '#5a3a24', hose: '#e8d6a8' },
  { h: 1.46, b: 0.9, face: 2, skin: 2, hair: '#8a4a26', hairStyle: 'short', wear: { type: 'feathercap', color: '#1b2a6b', trim: '#ffffff', feather: '#ff6f6f' }, beard: true, dress: '#ffffff', trim: '#1b2a6b', cape: '#1b2a6b', boots: '#2a2a3a', hose: '#ffffff' },
  { h: 1.33, b: 1.28, face: 1, skin: 1, hair: '#e8e4dc', hairStyle: 'short', wear: { type: 'feathercap', color: '#6a4a38', trim: '#f6f2ea', feather: '#ffffff' }, beard: true, beardColor: '#f2eee6', dress: '#d8c49a', trim: '#1d5a2c', cape: '#1d5a2c', boots: '#3a2a22', hose: '#e8d6a8', belly: 1.1 },
  { h: 1.40, b: 1.0, face: 4, skin: 0, hair: '#e6b450', hairStyle: 'short', wear: { type: 'tricorn', color: '#9a5a1a', trim: '#ffd34d', feather: '#ffffff' }, dress: '#a8d4f0', trim: '#9a5a1a', cape: '#9a5a1a', boots: '#3a2a22', hose: '#f4efe4', sideburns: true },
  { h: 1.53, b: 1.0, face: 4, skin: 3, hair: '#3a2418', hairStyle: 'pixie', wear: { type: 'tricorn', color: '#5b1f5b', trim: '#ffd34d', feather: '#ff9fb4' }, mustache: true, dress: '#ffd34d', trim: '#5b1f5b', cape: '#5b1f5b', boots: '#5a3a24', hose: '#c8a0e0' },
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
    if (HEIGHT_BIN(a.h) !== HEIGHT_BIN(b.h)) d++; if (BUILD_CAT(a.b) !== BUILD_CAT(b.b)) d++; if ((a.hairStyle + (a.wear?.type || '')) !== (b.hairStyle + (b.wear?.type || ''))) d++; if (a.face !== b.face) d++;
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
  head: [0, 0, 0], handL: [0, 0, 0], handR: [0, 0, 0], palmL: [0, 0, 1], palmR: [0, 0, 1], headFwd: [0, 0, 1], reach: [0, 0, 0, 0], faceYaw: 0,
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
    if (Aa[0] === 0 && Aa[3] < 0.01) Aa[3] = 0.01; // palm-level guard: the hand never goes behind the shoulder plane
    if (Aa[0] === 0) v_T.set(Aa[1] * H, Aa[2] * H, Aa[3] * H).applyQuaternion(t_qTR).add(v_S);
    else { const dx = Aa[1] - ps.x, dz = Aa[3] - ps.z; v_T.set((c * dx - s * dz) / ps.sx, (Aa[2] - ps.y) / ps.sy, (s * dx + c * dz) / ps.sx); }
    v_pole.set(sg * 0.55, -0.7, -0.45).applyQuaternion(t_qTR);
    const r = limb(v_S, v_T, D.L1a, D.L2a, v_pole, v_ref1, v_ref1, t_qTR, t_q1, t_q2);
    (side === 0 ? B.shL : B.shR).quaternion.copy(t_q1); (side === 0 ? B.elL : B.elR).quaternion.copy(t_q2); ps.reach[2 + side] = r;
    const hp = side === 0 ? ps.handL : ps.handR; // v_W = the hand centre the limb reached
    const wx = v_W.x * ps.sx, wy = v_W.y * ps.sy, wz = v_W.z * ps.sx; hp[0] = ps.x + c * wx + s * wz; hp[1] = ps.y + wy; hp[2] = ps.z - s * wx + c * wz;
    // palm: the hand centre and the palm normal (toward the body midline, made perpendicular to the forearm)
    v_perp.set(-sg, 0, 0).applyQuaternion(t_qTR); v_dir.subVectors(v_W, v_E).normalize(); v_perp.addScaledVector(v_dir, -v_perp.dot(v_dir)).normalize(); const pn = side === 0 ? ps.palmL : ps.palmR; pn[0] = c * v_perp.x + s * v_perp.z; pn[1] = v_perp.y; pn[2] = -s * v_perp.x + c * v_perp.z;
  }
  // head centre in world (for gates and cameras)
  v_tmp.set(0, D.headPivY - D.hipY + D.headC, ps.neckZ).applyQuaternion(t_qTR).add(v_pel); const hx = v_tmp.x * ps.sx, hy = v_tmp.y * ps.sy, hz = v_tmp.z * ps.sx;
  ps.head[0] = ps.x + c * hx + s * hz; ps.head[1] = ps.y + hy; ps.head[2] = ps.z - s * hx + c * hz;
  // world yaw of the face (pelvis yaw + torso yaw + head yaw, small-angle sum)
  ps.faceYaw = ps.yaw + ps.pYaw + ps.tYaw + ps.hYaw; { const pit = ps.pPitch + ps.tPitch + ps.hPitch; ps.headFwd[0] = sin(ps.faceYaw) * cos(pit); ps.headFwd[1] = -sin(pit); ps.headFwd[2] = cos(ps.faceYaw) * cos(pit); }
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
  const wf = faceWeight(ev, t, R); const lens = C.noCam ? 0 : atan2(C.lx - ps.x, C.lz - ps.z); const rel0 = wrapPi(lens - baseYaw); maxRel = Math.min(maxRel, 1.2); const rel = maxRel * Math.tanh(rel0 / maxRel) * (1 - smooth(ramp(abs(rel0), 1.9, 2.7))); // soft-saturated, and faded when the lens is behind her (no flip)
  let g = wf * rel; if (a.welcome) { const ww = trap(t, a.welcome[0] - 0.9, a.welcome[0], a.welcome[1], a.welcome[1] + 0.9); if (ww > 0) { const ang = atan2(a.welcome[2] - ps.x, a.welcome[3] - ps.z); const r2 = wrapPi(ang - baseYaw); g += (1 - wf) * ww * maxW * Math.tanh(r2 / maxW) * (1 - smooth(ramp(abs(r2), 1.9, 2.7))); } }
  ps.tYaw += tShare * g; ps.hYaw += (1 - tShare) * g; ps.hPitch += wf * -0.02; a.wf = wf;
}
const ampOf = (a, t) => { let k = 0.4 + 0.6 * a.sched.sung(t); const v = verseOf(t); if (t >= 254.76) k = max(k, 0.55); if (t >= 287.6) k = 1; return k * (1 - freezeW(t)); };

// ---------------------------------------------------------------- group 8: the maids (v2: out of the TWO BARN DOORS, stool and pail in hand; chores between the sung lines)
export const BARN_DOORS = { west: [-12.2, -17.75], east: [-6.8, -17.75], open: [117.8, 118.5], close: [123.4, 124.2], width: 1.4, height: 1.9, swing: 0.7 };
export const CART = { c: [-10.45, -17.05], size: [1.1, 0.5, 0.6], churns: [[-10.7, -17.05], [-10.2, -17.05]], stand: [[-10.95, -16.58], [-9.95, -16.58]] }; // the hand cart (plan: (-9.5,-17.0) sits on maid 3's lane and gap line: moved 0.95 west, see report)
export const MAID_CHORES = { pour: { maids: [2, 3], t0: 159.0 }, brush: { maids: [0, 1, 4, 7], t0: 191.0 }, ribbons: { t0: 227.0 } };
const smoothPath = (pts, step = 0.1) => { const P = makePath(pts, 2); const out = []; for (let s = 0; s < P.total; s += step) { const q = P.pos(s); out.push([q[0], q[1]]); } const e = P.pos(P.total); out.push([e[0], e[1]]); return out; };
const angLerp = (a, b, k) => a + wrapPi(b - a) * k;
const angCut = (a, b, k, cut = 0.4) => { let d = (b - a + cut) % TAU; if (d < 0) d += TAU; return a + (d - cut) * k; }; // lerp that never flips direction while b sweeps past a+-PI (turns the way the path turns)
const pathAng0 = (pts, s) => { let acc = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + l >= s || i === pts.length - 1) return atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc += l; } return 0; };
const pathPos = (pts, s) => { let acc = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + l >= s || i === pts.length - 1) { const f = l > 0 ? clamp((s - acc) / l) : 1; return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; } acc += l; } return pts[pts.length - 1]; };
const pathAng = (pts, s) => { const a = pathPos(pts, Math.max(0, s - 0.3)), b = pathPos(pts, s + 0.5); const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return d < 1e-4 ? pathAng0(pts, s) : atan2(b[0] - a[0], b[1] - a[1]); }; // chord heading over ~0.8 m: continuous through corners
const footV = (x, gy, z, yaw) => [x, gy, z, yaw];
/** a foot that travels A -> corner -> B (so it never swings through a stool): u 0..1 */
function footVia(out, A, W, B, u, lift, H) { const k = u < 0.5 ? u * 2 : (u - 0.5) * 2; const P = u < 0.5 ? [lerp(A[0], W[0], ease(k)), lerp(A[2], W[2], ease(k))] : [lerp(W[0], B[0], ease(k)), lerp(W[2], B[2], ease(k))]; out[0] = P[0]; out[2] = P[1]; out[1] = lerp(A[1], B[1], u) + lift * 0.06 * H; out[3] = A[3] + wrapPi(B[3] - A[3]) * u; }
function maidG(a, ver, ctx, off, cap) {
  const D = a.p.D, H = D.H, i = a.i; const m = MARKS[8][i]; const S = m.stool; const gy = groundY(S[0], S[2]);
  const ud = cowAt(i, 126.2, ctx).udder; const yaw = atan2(ud[0] - S[0], ud[2] - S[2]); const fx = sin(yaw), fz = cos(yaw), rx = -cos(yaw), rz = sin(yaw);
  const pl = MARKS[8][i].pail; const sgn = Math.sign((pl[0] - S[0]) * rx + (pl[2] - S[2]) * rz) || 1; const FC = [S[0] + fx * 0.2 - rx * 0.075 * sgn, S[2] + fz * 0.2 - rz * 0.075 * sgn]; const FL = [FC[0] - rx * 0.12, FC[1] - rz * 0.12]; const FR = [FC[0] + rx * 0.12, FC[1] + rz * 0.12]; const Q = [S[0] + fx * 0.10 - rx * 0.40 * sgn, S[2] + fz * 0.10 - rz * 0.40 * sgn]; const Ps = [S[0] + fx * off, S[2] + fz * off]; const B = [S[0], S[2] - 0.42];
  const seatY = 0.18 + 0.105 * H * D.b; const hr = 0.046 * H;
  const nx = Ps[0] - ud[0], nz = Ps[1] - ud[2]; const nl = Math.hypot(nx, nz) || 1; const hb = [ud[0] + nx / nl * (hr - 0.01), ud[1] + 0.03, ud[2] + nz / nl * (hr - 0.01)];
  const c = cos(yaw), s = sin(yaw); const dx = hb[0] - Ps[0], dz = hb[2] - Ps[1]; const tx = c * dx - s * dz, tz = s * dx + c * dz, ty = hb[1] - gy;
  let lean = 0.15; for (; lean < 1.15; lean += 0.05) { const shy = seatY + D.shRel * cos(lean), shz = D.shRel * sin(lean) + 0.04; const d = Math.hypot(abs(tx) - D.sx, ty - shy, tz - shz); if (d <= 0.97 * (D.L1a + D.L2a)) break; }
  const gyc = groundY(m.cow[0], m.cow[2]), cs = (ud[1] - gyc) / 0.30, cc = [m.cow[0], gyc + 0.59 * cs, m.cow[2]]; let neck = 0; const hR = D.R;
  for (; neck < cap * H; neck += 0.005 * H) {
    const vy = D.headPivY - D.hipY + D.headC; const fwd = vy * sin(lean) - neck * cos(lean), up = vy * cos(lean) + neck * sin(lean); const hxw = Ps[0] + fx * fwd, hzw = Ps[1] + fz * fwd, hyw = gy + seatY + up; let ok = true;
    for (let u = 1; u < 24 && ok; u++) for (let v = 0; v < 40; v++) { const th = PI * u / 24, ph = TAU * v / 40; const px = cc[0] + 0.305 * cs * sin(th) * cos(ph), py = cc[1] + 0.30 * cs * cos(th), pz = cc[2] + 0.58 * cs * sin(th) * sin(ph); if (Math.hypot(px - hxw, py - hyw, pz - hzw) < hR + 0.06) { ok = false; break; } }
    if (ok) break;
  }
  return { ver, gy, neck, yaw, f: [fx, fz], r: [rx, rz], FL, FR, Q, B, Ps, seatY, lean, S, hr, off, cs, cow: [ud[0] - 0.16 * cs, ud[2] + 0.26 * cs] };
}
function maidGeom(a, ver, ctx) {
  if (a.G && a.G.ver === ver) return a.G; const C2 = { lx: 0, lz: 30, cowVer: ver, ctx }; let best = null, bestM = -9;
  for (const off of [0.12, 0.09, 0.06, 0.03, 0, -0.03, -0.06, -0.09, -0.12, -0.15, -0.18]) for (const cap of [0.06, 0.1, 0.14, 0.18]) {
    const G = maidG(a, ver, ctx, off, cap); a.G = G; maidSetup(a, G); let mm = 9; const e2 = a.ev.find((e) => e.k === 2);
    for (const tt of [a.tSit + 3.0, a.tSit + 3.3, e2 ? e2.t + 0.2 : a.tSit + 4, e2 ? e2.t + 0.6 : a.tSit + 5]) { const fp = newPose(); resetPose(fp, a); poseMaid(a, tt, C2, fp); applyPose(a.p, fp); const c = maidClearance(a, tt, 3); mm = Math.min(mm, c.head - 0.05, c.torso - 0.04, c.arm + 0.015); }
    if (mm > bestM) { bestM = mm; best = G; } if (mm >= 0) { a.G = G; a.fit = { off, cap, margin: mm }; return G; }
  }
  a.G = best; maidSetup(a, best); a.fit = { off: best.off, margin: bestM, failed: true }; return best;
}
function leanPose(ps, a, G, k) { ps.neckZ = -G.neck * k; ps.tPitch += G.lean * k; ps.hPitch += -G.lean * 0.5 * k; ps.skP = -0.8 * k; ps.skSY = lerp(1, 0.9, k); ps.skSX = lerp(1, 0.78, k); }
/** the maid's timeline (everything is a function of t): walk in -> place stool -> sit/milk -> chores -> ribbons -> stand to the lens */
function maidSetup(a, G) {
  const D = a.p.D, H = D.H, i = a.i, gy = G.gy; const door = i < 4 ? BARN_DOORS.west : BARN_DOORS.east; const east = G.S[0] > door[0]; const lane = east ? -16.35 : -17.2;
  const dxo = east ? 0.24 : -0.24; const depth = 0.9 + 0.5 * a.rank; const raw = [[door[0] + dxo, -17.75 - depth], [door[0] + dxo, -17.45], [door[0] + dxo, lane + (east ? -0.35 : 0)], [door[0] + dxo + (G.S[0] - door[0] - dxo) * 0.2, lane], [G.S[0], lane], [G.S[0], G.B[1]]]; const dedup = raw.filter((p, k) => k === 0 || Math.hypot(p[0] - raw[k - 1][0], p[1] - raw[k - 1][1]) > 0.05);
  a.pathLen = makePath(dedup, 2).total; a.pathPts = smoothPath(dedup);
  { const gq = (x, z) => groundY(x, z); const fl = [G.Q[0] - G.r[0] * 0.085 * H, G.Q[1] - G.r[1] * 0.085 * H], fr = [G.Q[0] + G.r[0] * 0.085 * H, G.Q[1] + G.r[1] * 0.085 * H]; G.gQ = gq(G.Q[0], G.Q[1]); G.FLn = [fl[0], gq(fl[0], fl[1]) + D.ankleH, fl[1], G.yaw]; G.FRn = [fr[0], gq(fr[0], fr[1]) + D.ankleH, fr[1], G.yaw]; }
  const L = a.pathPts; const tNom = a.tDoor + 0.3 / 0.6; // the body is clear of the front wall at the nominal door time (+0.3 m)
  for (let pass = 0; pass < 4; pass++) { a.walker = makeWalker(L, H, a.tS, a.tWalkEnd - a.tS, { side0: 1, yawAt: (sv) => pathAng(L, sv) }); const need = depth + 0.3; let tv = a.tS; for (; tv < a.tWalkEnd; tv += 0.02) { a.walker.eval(tv, wk); if (wk.s >= need) break; } a.tVis = tv; if (Math.abs(tv - tNom) < 0.05) break; a.tS += tNom - tv; }
  a.endAng = pathAng(L, 1e9);
  a.walker.eval(a.tSit + 20, wk); a.wEndL = [...wk.fL]; a.wEndR = [...wk.fR];
  // chores
  a.job = MAID_CHORES.pour.maids.includes(i) ? 'pour' : MAID_CHORES.brush.maids.includes(i) ? 'brush' : 'sew';
  const T = a.tt = {}; T.sitEnd = a.tSit + 1.2;
  if (a.job === 'pour') { const k = i === 2 ? 0 : 1; const stand = CART.stand[k]; const lane2 = i === 2 ? -16.55 : -16.55; const to = [[G.Q[0], G.Q[1]], [G.S[0] + 0.1, G.S[2] - 0.6], [G.S[0] + 0.1, lane2], [stand[0], lane2], [stand[0], stand[1]]]; const dd = to.filter((p, q) => q === 0 || Math.hypot(p[0] - to[q - 1][0], p[1] - to[q - 1][1]) > 0.05); a.pourTo = smoothPath(dd); a.pourBack = smoothPath([...dd].reverse());
    T.rise = MAID_CHORES.pour.t0 + (i - 2) * 1.6; T.pick = T.rise + 1.9; T.w0 = T.pick + 1.3; T.w1 = T.w0 + 4.2; T.pour = T.w1 + 0.4; T.pourEnd = T.pour + 4.8; T.b0 = T.pourEnd + 0.4; T.b1 = T.b0 + 4.6; T.sit2 = T.b1 + 0.4; T.sit2End = T.sit2 + 1.7;
    a.walkTo = makeWalker(a.pourTo, H, T.w0, T.w1 - T.w0, { side0: 1, yawAt: (sv, Lv) => angLerp(G.yaw, pathAng(a.pourTo, sv), ease(ramp(sv, 0, 1.0))) }); a.endAngTo = pathAng(a.pourTo, 1e9); a.walkBack = makeWalker(a.pourBack, H, T.b0, T.b1 - T.b0, { side0: 1, yawAt: (sv, Lv) => angCut(PI, pathAng(a.pourBack, sv), ease(ramp(sv, 0, 1.0))) }); a.endAngBk = pathAng(a.pourBack, 1e9);
    a.walkTo.eval(T.w1 + 5, wk); a.wToL = [...wk.fL]; a.wToR = [...wk.fR]; a.walkBack.eval(T.b1 + 5, wk); a.wBkL = [...wk.fL]; a.wBkR = [...wk.fR];
  } else if (a.job === 'brush') { T.rise = MAID_CHORES.brush.t0 + 0.4 * (i % 4); T.brush0 = T.rise + 2.4; T.brush1 = T.brush0 + 14; T.sit2 = T.brush1 + 0.5; T.sit2End = T.sit2 + 1.7; }
  T.rib = MAID_CHORES.ribbons.t0 + 0.25 * i; T.ribStep = T.rib + 1.9; T.ribTie0 = T.ribStep + 2.2; T.ribTie1 = T.ribTie0 + 9 + 0.4 * i; T.ribBack = T.ribTie1 + 0.5; T.toLens = T.ribBack + 3.4;
  const ud = G.cow; const cx = ud[0], cz = ud[1]; G.collar = [cx + 0.155 * G.cs, G.gy + 0.59 * G.cs + 0.05 * G.cs, cz + 0.47 * G.cs]; G.Q2 = [cx + 0.47, G.collar[2] - 0.1]; { const pl = MARKS[8][i].pail; const dx = G.Q2[0] - pl[0], dz = G.Q2[1] - pl[2], dd = Math.hypot(dx, dz) || 1, need = 0.62; if (dd < need) { const k = need / dd; G.Q2 = [pl[0] + dx * k, pl[2] + dz * k]; } } { const pl2 = MARKS[8][i].pail, A = G.Q, B = G.Q2; const ex = B[0] - A[0], ez = B[1] - A[1], L2 = ex * ex + ez * ez; const tt = clamp(((pl2[0] - A[0]) * ex + (pl2[2] - A[1]) * ez) / L2, 0, 1); const cxp = A[0] + ex * tt, czp = A[1] + ez * tt; const dd = Math.hypot(pl2[0] - cxp, pl2[2] - czp); G.bendW = null; if (dd < 0.7) { let nx = cxp - pl2[0], nz = czp - pl2[2]; const nl = Math.hypot(nx, nz); if (nl < 1e-3) { nx = -ez; nz = ex; const q = Math.hypot(nx, nz); nx /= q; nz /= q; } else { nx /= nl; nz /= nl; } const sdis = 0.7 - dd; G.bendW = [(A[0] + B[0]) / 2 + nx * 2 * sdis, (A[1] + B[1]) / 2 + nz * 2 * sdis]; } }
  G.FLn2 = [G.Q2[0] - G.r[0] * 0.085 * H, gy + D.ankleH, G.Q2[1] - G.r[1] * 0.085 * H, G.yaw]; G.FRn2 = [G.Q2[0] + G.r[0] * 0.085 * H, gy + D.ankleH, G.Q2[1] + G.r[1] * 0.085 * H, G.yaw];
}
const seatedPose = (ps, a, G, t, amp) => { ps.yaw = G.yaw; ps.x = G.Ps[0]; ps.z = G.Ps[1]; ps.y = G.gy; setFoot(ps.fL, G.FL[0], G.gy + a.p.D.ankleH, G.FL[1], G.yaw + 0.12); setFoot(ps.fR, G.FR[0], G.gy + a.p.D.ankleH, G.FR[1], G.yaw - 0.12); ps.py = G.seatY; leanPose(ps, a, G, 1); };
/** stand still at spot Q (facing yaw) with the feet planted at fL, fR */
const STAND_BACK = 0; // standing beside a cow: step back 7.5 cm from the flank so torso and arms keep >= 3 cm
const ladyLineCache = {};
function ladyLineX(x0, zEnd, dur, key) { // skip-in lines: sequential from the west, >= 0.38 m from every deck pole the line crosses, >= 0.72 m between neighbours
  const z0 = zEnd - 0.55 * dur - 0.5, z1 = zEnd + 0.5; const ps = DECK_POLES.filter((q) => q.p[2] > z0 && q.p[2] < z1);
  const ok = (x) => ps.every((q) => Math.abs(q.p[0] - x) >= 0.38); const prev = ladyLineCache.prev === undefined || key === 0 ? -1e9 : ladyLineCache.prev;
  let best = x0; let bd = 1e9; for (let d = -0.8; d <= 0.8; d += 0.02) { const x = x0 + d; if (x >= prev + 0.68 && ok(x) && Math.abs(d) < bd) { bd = Math.abs(d); best = x; } }
  if (bd > 1e8) { best = Math.max(x0, prev + 0.68); } ladyLineCache.prev = best; return best;
}
function standAt(ps, a, Q, yaw, fL, fR) { const sh = Q === a.G.Q ? STAND_BACK : 0, fx = a.G.f[0] * sh, fz = a.G.f[1] * sh; ps.yaw = yaw; ps.x = Q[0] - fx; ps.z = Q[1] - fz; ps.y = Q === a.G.Q ? a.G.gQ : a.G.gy; ps.fL.splice(0, 4, ...fL); ps.fR.splice(0, 4, ...fR); ps.fL[0] -= fx; ps.fL[2] -= fz; ps.fR[0] -= fx; ps.fR[2] -= fz; ps.py = a.p.D.hipY; }
/** two footfalls that move the stance from (Qa, fa) to (Qb, fb) over [t0, t1] */
function stepStance(ps, a, t, t0, t1, Qa, fLa, fRa, Qb, fLb, fRb, yaw) {
  const D = a.p.D, H = D.H; const u = ease(ramp(t, t0, t1)); const u1 = ease(ramp(t, t0, (t0 + t1) / 2)), u2 = ease(ramp(t, (t0 + t1) / 2, t1)); const e = u;
  ps.yaw = yaw; ps.x = lerp(Qa[0], Qb[0], e); ps.z = lerp(Qa[1], Qb[1], e); ps.y = a.G.gy; ps.py = D.hipY; lerpFoot(ps.fL, fLa, fLb, u1, sin(PI * u1), H); lerpFoot(ps.fR, fRa, fRb, u2, sin(PI * u2), H);
  const W = a.G.bendW; if (W && ((Qa === a.G.Q && Qb === a.G.Q2) || (Qa === a.G.Q2 && Qb === a.G.Q))) { // detour around the pail: quadratic bend of the body and both feet
    const bz = (q, k) => (1 - q) * (1 - q) * Qa[k] + 2 * q * (1 - q) * W[k] + q * q * Qb[k]; const ox = (q) => bz(q, 0) - lerp(Qa[0], Qb[0], q), oz = (q) => bz(q, 1) - lerp(Qa[1], Qb[1], q);
    ps.x += ox(e); ps.z += oz(e); ps.fL[0] += ox(u1); ps.fL[2] += oz(u1); ps.fR[0] += ox(u2); ps.fR[2] += oz(u2); }
}
function armsCarry(ps, a, t, left, right, mv) { // hands hang at the sides holding a stool (left) and a pail (right): no swing, hands level (never behind the plane)
  const H = a.p.D.H; if (right) setArm(ps.aR, -0.2, -0.25, 0.03); if (left) setArm(ps.aL, 0.2, -0.25, 0.03);
}
const wk2 = { x: 0, z: 0, ang: 0, yaw: 0, F: 0, s: 0, liftL: 0, liftR: 0, mv: 0, done: false, fL: [0, 0, 0, 0], fR: [0, 0, 0, 0] };
function walkBody(ps, a, w, t, mv0 = 1) { // body of a walking maid from walker w at t (feet planted by the walker), arms left to the caller
  const D = a.p.D, H = D.H; w.eval(t, wk2); ps.x = wk2.x; ps.z = wk2.z; ps.y = groundY(wk2.x, wk2.z); ps.yaw = wk2.yaw; ps.fL.splice(0, 4, ...wk2.fL); ps.fR.splice(0, 4, ...wk2.fR); const mv = wk2.mv; const ph = PI * wk2.F / w.Ls;
  ps.py = D.hipY - 0.016 * H * (0.5 - 0.5 * cos(2 * ph)) * mv; ps.pRoll = 0.03 * sin(ph) * mv; ps.tYaw = 0.07 * cos(ph) * mv; ps.tRoll = -0.02 * sin(ph) * mv; ps.hYaw += -ps.tYaw * 0.6; return { mv, ph, done: wk2.done, x: wk2.x, z: wk2.z, fL: wk2.fL, fR: wk2.fR };
}
function poseMaid(a, t, C, ps) {
  const D = a.p.D, H = D.H; const G = maidGeom(a, C.cowVer, C.ctx); const amp = ampOf(a, t); const gy = G.gy; const T = a.tt; const popI = popAt(a.ev, t); const tUp = T.rib;
  let seated = 0, hw = 0, standing = 0; ps.pYaw = 0; a.carry = { stool: 'none', pail: 'none', hay: 0, brush: 0, ribbon: 'none', cup: 0, pourK: 0 }; a.phase = ''; a.armsFree = true; const cow = cowAt(a.i, t, C.ctx); const ud = cow.udder;
  const tPlace = a.tWalkEnd, tSitEnd = a.tSit + 1.5;
  if (t < a.tWalkEnd) { // out of the barn door with the stool in the left hand and the pail in the right
    const w = walkBody(ps, a, a.walker, t); ps.aL[3] += 0; armsCarry(ps, a, t, true, true, w.mv); a.phase = 'walk'; a.carry.stool = 'L'; a.carry.pail = 'R'; a.armsFree = false; a.walkMv = w.mv;
  } else if (t < a.tSit) { // at B, north of the stool: put the stool down in front, the pail stays in the hand
    const w = walkBody(ps, a, a.walker, a.tWalkEnd + 5); ps.yaw = angLerp(a.endAng, G.yaw, ease(ramp(t, tPlace, a.tSit - 0.1))); ps.x = G.B[0]; ps.z = G.B[1]; const k = ease(ramp(t, tPlace, a.tSit - 0.2)); const bend = sin(PI * k); ps.tPitch += 0.55 * bend; ps.hPitch += -0.25 * bend; ps.aL[3] += 0; const tgt = [G.S[0], gy + 0.18, G.S[2]]; const tl = [0, 0, 0, 0]; toLocal(ps, D, 1, tgt[0], tgt[1] + 0.02, tgt[2], tl); mixArm(ps.aL, tl[1], tl[2], tl[3], k); setArm(ps.aR, -0.2, -0.25, 0.03); a.phase = 'place'; a.carry.stool = k > 0.75 ? 'ground' : 'L'; a.carry.pail = 'R'; a.carry.stoolK = k; a.armsFree = false;
    ps.fL.splice(0, 4, ...a.wEndL); ps.fR.splice(0, 4, ...a.wEndR);
  } else if (t < tSitEnd) { // staged sit: two footfalls (around the stool, never over it), then the pelvis lowers onto the stool
    const ts = a.tSit; const y1 = ease(ramp(t, ts, ts + 0.4)), y2 = ease(ramp(t, ts + 0.4, ts + 0.8)), lo = ease(ramp(t, ts + 0.5, ts + 1.5)); hw = ease(ramp(t, ts + 0.9, ts + 1.5));
    ps.yaw = G.yaw; ps.x = lerp(G.B[0], G.Ps[0], lo); ps.z = lerp(G.B[1], G.Ps[1], lo); ps.y = gy; const tL = [G.FL[0], gy + D.ankleH, G.FL[1], G.yaw], tR = [G.FR[0], gy + D.ankleH, G.FR[1], G.yaw]; const FLw = a.wEndL, FRw = a.wEndR;
    footVia(ps.fL, FLw, [tL[0], FLw[1], FLw[2]], tL, y1, sin(PI * y1), H); footVia(ps.fR, FRw, [tR[0], FRw[1], FRw[2]], tR, y2, sin(PI * y2), H);
    ps.py = lerp(D.hipY, G.seatY, lo); leanPose(ps, a, G, lo); seated = lo; a.phase = 'sit'; a.carry.stool = 'ground'; a.carry.pail = 'R'; setArm(ps.aR, -0.15, -0.2, 0.09); mixArm(ps.aR, -0.15, -0.2, 0.09, 1 - hw * 0.0); a.armsFree = hw > 0.5;
  } else {
    // ---- which act?
    const job = a.job; const inPour = job === 'pour' && t >= T.rise && t < T.sit2End; const inBrush = job === 'brush' && t >= T.rise && t < T.sit2End; const inRib = t >= T.rib; let handled = false;
    if (inPour) { handled = poseChorePour(a, G, t, ps, T, D, H, gy); } else if (inBrush) { handled = poseChoreBrush(a, G, t, ps, T, D, H, gy, ud); }
    if (!handled && !inRib) { // milking
      seatedPose(ps, a, G, t, amp); seated = 1; hw = 1; a.phase = 'milk'; ps.tPitch += 0.02 * sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD)) * amp; a.carry.pail = t < tSitEnd + 0.8 ? 'R' : 'ground'; a.carry.stool = 'ground';
    } else if (!handled && inRib) { handled = poseRibbons(a, G, t, ps, T, D, H, gy, amp, popI, ud); standing = a.standK || 0; }
    else if (handled) { seated = a.seatedK || 0; hw = a.hwK || 0; }
  }
  // hands: milking (palm 0-2 cm from the udder, alternating on the beat) or free
  let wv = popI.wave; a.gap[0] = a.gap[1] = 99; const tl = [0, 0, 0, 0];
  if (seated > 0 && hw > 0) {
    const nx0 = G.Ps[0] - ud[0], nz0 = G.Ps[1] - ud[2]; const nl = Math.hypot(nx0, nz0) || 1; const nx = nx0 / nl, nz = nz0 / nl; const hr = G.hr; const stroke = 0.012 * (0.6 + 0.4 * amp);
    for (let k = 0; k < 2; k++) {
      const u = frac((t - PHASE - a.ph) / (2 * PERIOD) + k * 0.5); const q = u < 0.35 ? ease(u / 0.35) : 1 - ease((u - 0.35) / 0.65); const lat = (k === 0 ? -1 : 1) * 0.02;
      const hx = ud[0] + nx * (hr + 0.006) - nz * lat, hy = ud[1] + 0.02 - stroke * q, hz = ud[2] + nz * (hr + 0.006) + nx * lat;
      toLocal(ps, D, k === 0 ? 1 : -1, hx, hy, hz, tl); if (a.carry.pail === 'R' && k === 1) { mixArm(ps.aR, -0.12, -0.16, 0.1, 1); } else mixArm(k === 0 ? ps.aL : ps.aR, tl[1], tl[2], tl[3], hw); a.gap[k] = Math.hypot(hx - ud[0], hy - ud[1], hz - ud[2]) - hr; a.sq[k] = q;
    }
    if (wv > 0 && a.phase === 'milk') { const kw = (C.noCam ? G.r[1] * 30 : G.r[0] * (C.lx - ps.x) + G.r[1] * (C.lz - ps.z)) > 0 ? 1 : 0; const sgn = kw === 1 ? 1 : -1; const sg = kw === 0 ? 1 : -1; const len = 0.78 * (D.L1a + D.L2a) + 0.012 * wave(t, 0); const dl = Math.hypot(0.8, 0.6);
      const dX = sgn * G.r[0] * 0.8 / dl, dZ = sgn * G.r[1] * 0.8 / dl, dY = 0.6 / dl; const t0 = [0, 0, 0, 0], t1 = [0, 0, 0, 0]; toLocal(ps, D, sg, ps.x, ps.y, ps.z, t0); toLocal(ps, D, sg, ps.x + dX * len, ps.y + dY * len, ps.z + dZ * len, t1);
      const t2 = [0, 0, 0, 0]; toLocal(ps, D, sg, ps.x - G.f[0] * 0.26, ps.y + 0.10, ps.z - G.f[1] * 0.26, t2); const wk4 = 4 * wv * (1 - wv) * hw; mixArm(kw === 0 ? ps.aL : ps.aR, t1[1] - t0[1], t1[2] - t0[2], t1[3] - t0[3], wv * hw); const Aw = kw === 0 ? ps.aL : ps.aR; Aw[1] += (t2[1] - t0[1]) * wk4; Aw[2] += (t2[2] - t0[2]) * wk4; Aw[3] += (t2[3] - t0[3]) * wk4; }
  } else if ((a.phase === 'stand' || a.phase === 'rise') && a.armsFree) { const w2 = popI.wave; if (w2 > 0) mixArm(ps.aR, -0.16, 0.27 + 0.03 * wave(t, 0), 0.08, w2); }
  a.sqNow = seated > 0 && hw > 0.9 && a.phase === 'milk' ? max(a.sq[0] > 0.2 && a.sq[0] < 0.95 ? 1 : 0, a.sq[1] > 0.2 && a.sq[1] < 0.95 ? 1 : 0) : 0;
  gaze(a, ps, t, C, ps.yaw, lerp(0.4, 0, hw), 2.1, a.ev, 3.2, 0.6); a.udNow = ud;
  lifeLayer(a, ps, t, amp * 0.7); ps.hYaw += -0.15 * hw;
  if (po.k >= 0 && popI.sy !== 1 && a.phase !== 'walk') { const sk = a.phase === 'milk' || a.phase === 'sit' ? 0.3 : 1; ps.sy = 1 + (popI.sy - 1) * sk; ps.sx = 1 + (popI.sx - 1) * sk; }
  if (t >= 287.6 && a.phase === 'stand') finaleArms(a, ps, t, amp);
  a.milk = clamp((t - a.tSit - 1.2) / (T.rib - a.tSit - 1.2)); a.gx = ps.x; a.pailLevel = a.job === 'pour' ? (t < T.pour ? 1 : t < T.pourEnd ? 1 - ease(ramp(t, T.pour + 0.8, T.pourEnd - 0.8)) : 0) : 1;
}
/** chore 1 (V9, 159-176): two maids carry their pails to the hand cart and pour them into the churns */
function poseChorePour(a, G, t, ps, T, D, H, gy) {
  const k = a.i === 2 ? 0 : 1; const ch = CART.churns[k]; const sit0 = T.rise; const CH = a.carry;
  if (t < T.rise + 1.9) { // rise: pelvis Ps -> Q on planted feet
    const u0 = ease(ramp(t, T.rise, T.rise + 1.3)); const u1 = ease(ramp(t, T.rise + 1.3, T.rise + 1.6)), u2 = ease(ramp(t, T.rise + 1.6, T.rise + 1.9)); ps.yaw = G.yaw; ps.x = lerp(G.Ps[0], G.Q[0], u0); ps.z = lerp(G.Ps[1], G.Q[1], u0); ps.y = gy; const f0L = [G.FL[0], gy + D.ankleH, G.FL[1], G.yaw + 0.12], f0R = [G.FR[0], gy + D.ankleH, G.FR[1], G.yaw - 0.12]; lerpFoot(ps.fL, f0L, G.FLn, u1, sin(PI * u1), H); lerpFoot(ps.fR, f0R, G.FRn, u2, sin(PI * u2), H); ps.py = lerp(G.seatY, D.hipY, u0); leanPose(ps, a, G, 1 - u0); a.seatedK = 1 - u0; a.hwK = 1 - ease(ramp(t, T.rise, T.rise + 0.6)); a.phase = 'rise'; CH.pail = 'ground'; return true;
  }
  if (t < T.w0) { standAt(ps, a, G.Q, G.yaw, G.FLn, G.FRn); const kk = ease(ramp(t, T.pick, T.w0 - 0.2)); ps.tPitch += 0.5 * sin(PI * clamp((t - T.pick) / (T.w0 - 0.2 - T.pick))); const pp = MARKS[8][a.i].pail; const tl = [0, 0, 0, 0]; toLocal(ps, D, -1, pp[0], pp[1] + 0.17 + (groundY(pp[0], pp[2]) - pp[1]), pp[2], tl); mixArm(ps.aR, tl[1], tl[2], tl[3], clamp((t - T.pick) / 0.7) * (1 - ease(ramp(t, T.w0 - 0.5, T.w0)))); CH.pail = t < T.pick + 0.7 ? 'ground' : 'R'; a.seatedK = 0; a.hwK = 0; a.phase = 'stand'; setArm(ps.aL, 0.1, -0.26, 0.02); a.armsFree = false; return true; }
  if (t < T.w1) { const w = walkBody(ps, a, a.walkTo, t); setArm(ps.aL, 0.12, -0.25, 0.03); setArm(ps.aR, -0.2, -0.25, 0.03); CH.pail = 'R'; a.phase = 'walk'; a.seatedK = 0; a.hwK = 0; a.armsFree = false; return true; }
  if (t < T.b0) { // at the churn: lean over the cart edge, lift the pail to the mouth, tilt it, set it down
    const w = walkBody(ps, a, a.walkTo, T.w1 + 5); ps.yaw = angLerp(a.endAngTo, PI, ease(ramp(t, T.w1, T.w1 + 2.4))); ps.x = CART.stand[k][0]; ps.z = CART.stand[k][1]; ps.fL.splice(0, 4, ...a.wToL); ps.fR.splice(0, 4, ...a.wToR); a.phase = 'pour'; a.seatedK = 0; a.hwK = 0; a.armsFree = false;
    const lift = ease(ramp(t, T.w1, T.pour)); const tilt = ease(ramp(t, T.pour, T.pour + 1.2)) * (1 - ease(ramp(t, T.pourEnd - 1.2, T.pourEnd))); CH.pail = 'pour'; CH.pourK = tilt; CH.churn = k; ps.tPitch += 0.45 * lift;
    const mouth = [ch[0], gy + 0.8, ch[1]]; const hold = [ch[0] + 0.0, gy + lerp(0.62, 0.98, lift), ch[1] + lerp(0.4, 0.2, lift)]; const tl = [0, 0, 0, 0]; toLocal(ps, D, -1, hold[0] - 0.09, hold[1], hold[2], tl); mixArm(ps.aR, tl[1], tl[2], tl[3], 1); toLocal(ps, D, 1, hold[0] + 0.09, hold[1] - 0.03, hold[2] + 0.02, tl); mixArm(ps.aL, tl[1], tl[2], tl[3], lift); CH.pailAt = [hold[0], hold[1] - 0.0, hold[2]]; CH.mouth = mouth; return true;
  }
  if (t < T.b1) { const w = walkBody(ps, a, a.walkBack, t); setArm(ps.aL, 0.12, -0.25, 0.03); setArm(ps.aR, -0.2, -0.25, 0.03); CH.pail = 'R'; a.phase = 'walk'; a.seatedK = 0; a.hwK = 0; a.armsFree = false; return true; }
  if (t < T.sit2) { walkBody(ps, a, a.walkBack, T.b1 + 5); ps.yaw = angLerp(a.endAngBk, G.yaw, ease(ramp(t, T.b1, T.b1 + 0.38))); ps.x = G.Q[0]; ps.z = G.Q[1]; ps.fL.splice(0, 4, ...a.wBkL); ps.fR.splice(0, 4, ...a.wBkR); const kk = ease(ramp(t, T.b1, T.sit2 - 0.1)); ps.tPitch += 0.5 * sin(PI * kk); const pp = MARKS[8][a.i].pail; const tl = [0, 0, 0, 0]; toLocal(ps, D, -1, pp[0], groundY(pp[0], pp[2]) + 0.1, pp[2], tl); mixArm(ps.aR, tl[1], tl[2], tl[3], sin(PI * kk)); CH.pail = kk > 0.5 ? 'ground' : 'R'; a.phase = 'stand'; a.seatedK = 0; a.hwK = 0; setArm(ps.aL, 0.1, -0.26, 0.02); a.armsFree = false; return true; }
  if (t < T.sit2End) { sitFromStand(ps, a, G, t, T.sit2, D, H, gy); CH.pail = 'ground'; a.seatedK = ease(ramp(t, T.sit2 + 0.6, T.sit2 + 1.2)); a.hwK = ease(ramp(t, T.sit2 + 0.7, T.sit2 + 1.2)); return true; }
  return false;
}
function sitFromStand(ps, a, G, t, t0, D, H, gy) {
  const u0 = ease(ramp(t, t0 + 0.6, t0 + 1.7)); const u1 = ease(ramp(t, t0, t0 + 0.35)), u2 = ease(ramp(t, t0 + 0.35, t0 + 0.7)); ps.yaw = G.yaw; ps.x = lerp(G.Q[0], G.Ps[0], u0); ps.z = lerp(G.Q[1], G.Ps[1], u0); ps.y = gy;
  const f1L = [G.FL[0], gy + D.ankleH, G.FL[1], G.yaw + 0.12], f1R = [G.FR[0], gy + D.ankleH, G.FR[1], G.yaw - 0.12]; lerpFoot(ps.fL, G.FLn, f1L, u1, sin(PI * u1), H); lerpFoot(ps.fR, G.FRn, f1R, u2, sin(PI * u2), H); ps.py = lerp(D.hipY, G.seatY, u0); leanPose(ps, a, G, u0); a.phase = 'sit2';
}
/** chore 2 (V10, 191-206): stand next to the cow and brush its flank (right hand circles on the flank, 0-2 cm from the coat) */
function poseChoreBrush(a, G, t, ps, T, D, H, gy, ud) {
  const CH = a.carry; if (t < T.rise + 1.9) { const u0 = ease(ramp(t, T.rise, T.rise + 1.3)); const u1 = ease(ramp(t, T.rise + 1.3, T.rise + 1.6)), u2 = ease(ramp(t, T.rise + 1.6, T.rise + 1.9)); ps.yaw = G.yaw; ps.x = lerp(G.Ps[0], G.Q[0], u0); ps.z = lerp(G.Ps[1], G.Q[1], u0); ps.y = gy; const f0L = [G.FL[0], gy + D.ankleH, G.FL[1], G.yaw + 0.12], f0R = [G.FR[0], gy + D.ankleH, G.FR[1], G.yaw - 0.12]; lerpFoot(ps.fL, f0L, G.FLn, u1, sin(PI * u1), H); lerpFoot(ps.fR, f0R, G.FRn, u2, sin(PI * u2), H); ps.py = lerp(G.seatY, D.hipY, u0); leanPose(ps, a, G, 1 - u0); a.seatedK = 1 - u0; a.hwK = 1 - ease(ramp(t, T.rise, T.rise + 0.6)); a.phase = 'rise'; CH.pail = 'ground'; return true; }
  if (t < T.sit2) { standAt(ps, a, G.Q, G.yaw, G.FLn, G.FRn); a.phase = 'stand'; a.seatedK = 0; a.hwK = 0; const k = ease(ramp(t, T.rise + 1.9, T.brush0)) * (1 - ease(ramp(t, T.brush1 - 0.8, T.brush1))); const ph = TAU * (t - T.brush0) / 2.6 + a.seed * 6; CH.brush = k; const fl = [G.cow[0] + 0.27 * G.cs + 0.012, G.gy + (0.42 + 0.07 * sin(ph)) * G.cs / 0.84 * 0.84, G.cow[1] + 0.12 * cos(ph) * G.cs / 0.84 - 0.05]; ps.tPitch += 0.12 * k; const tl = [0, 0, 0, 0]; toLocal(ps, D, -1, fl[0], fl[1], fl[2], tl); mixArm(ps.aR, tl[1], tl[2], tl[3], k); setArm(ps.aL, 0.1, -0.26, 0.02); a.armsFree = false; a.brushAt = fl; return true; }
  if (t < T.sit2End) { sitFromStand(ps, a, G, t, T.sit2, D, H, gy); a.seatedK = ease(ramp(t, T.sit2 + 0.6, T.sit2 + 1.2)); a.hwK = ease(ramp(t, T.sit2 + 0.7, T.sit2 + 1.2)); return true; }
  return false;
}
/** chore 3 (V11, from 227): stand up, step along the flank, tie a red heart ribbon on the cow's bell collar, step back, turn to the lens, join the unison */
function poseRibbons(a, G, t, ps, T, D, H, gy, amp, popI, ud) {
  const CH = a.carry; a.armsFree = false; CH.ribbon = t < T.ribTie0 + 0.8 ? 'hand' : 'collar'; a.seatedK = 0; a.hwK = 0;
  if (t < T.rib + 1.9) { const u0 = ease(ramp(t, T.rib, T.rib + 1.3)); const u1 = ease(ramp(t, T.rib + 1.3, T.rib + 1.6)), u2 = ease(ramp(t, T.rib + 1.6, T.rib + 1.9)); ps.yaw = G.yaw; ps.x = lerp(G.Ps[0], G.Q[0], u0); ps.z = lerp(G.Ps[1], G.Q[1], u0); ps.y = gy; const f0L = [G.FL[0], gy + D.ankleH, G.FL[1], G.yaw + 0.12], f0R = [G.FR[0], gy + D.ankleH, G.FR[1], G.yaw - 0.12]; lerpFoot(ps.fL, f0L, G.FLn, u1, sin(PI * u1), H); lerpFoot(ps.fR, f0R, G.FRn, u2, sin(PI * u2), H); ps.py = lerp(G.seatY, D.hipY, u0); leanPose(ps, a, G, 1 - u0); a.seatedK = 1 - u0; a.hwK = 1 - ease(ramp(t, T.rib, T.rib + 0.6)); a.phase = 'rise'; CH.ribbon = 'none'; return true; }
  if (t < T.ribStep) { standAt(ps, a, G.Q, G.yaw, G.FLn, G.FRn); a.phase = 'stand'; a.standK = 1; CH.ribbon = 'hand'; setArm(ps.aR, -0.16, -0.18, 0.1); setArm(ps.aL, 0.1, -0.26, 0.02); return true; }
  if (t < T.ribTie0) { stepStance(ps, a, t, T.ribStep, T.ribTie0, G.Q, G.FLn, G.FRn, G.Q2, G.FLn2, G.FRn2, G.yaw); a.phase = 'stand'; a.standK = 1; setArm(ps.aR, -0.16, -0.18, 0.1); setArm(ps.aL, 0.1, -0.26, 0.02); return true; }
  if (t < T.ribBack) { standAt(ps, a, G.Q2, G.yaw, G.FLn2, G.FRn2); a.phase = 'stand'; a.standK = 1; const k = ease(ramp(t, T.ribTie0, T.ribTie0 + 0.8)) * (1 - ease(ramp(t, T.ribBack - 0.8, T.ribBack))); ps.tPitch += 0.2 * k; const wig = 0.012 * sin(TAU * (t - T.ribTie0) * 1.6); const col = G.collar; const tl = [0, 0, 0, 0]; toLocal(ps, D, -1, col[0] + 0.012, col[1] + wig, col[2] + 0.0, tl); mixArm(ps.aR, tl[1], tl[2], tl[3], k); toLocal(ps, D, 1, col[0] + 0.012, col[1] - 0.02 - wig, col[2] + 0.07, tl); mixArm(ps.aL, tl[1], tl[2], tl[3], k); CH.ribbon = t < T.ribTie0 + 0.8 ? 'hand' : 'collar'; a.tieAt = col; return true; }
  if (t < T.toLens) { stepStance(ps, a, t, T.ribBack, T.ribBack + 2.2, G.Q2, G.FLn2, G.FRn2, G.Q, G.FLn, G.FRn, G.yaw); a.phase = 'stand'; a.standK = 1; CH.ribbon = 'collar'; return true; }
  // then: turn to the lens by two footfalls and join the unison (as v1 tier 3)
  const gyaw = 0; const yawK = ease(ramp(t, T.toLens, T.toLens + 2.2)); const u1 = ease(ramp(t, T.toLens + 0.6, T.toLens + 1.0)), u2 = ease(ramp(t, T.toLens + 1.3, T.toLens + 1.7)); const sx = G.f[0] * STAND_BACK, sz = G.f[1] * STAND_BACK; const Qx = G.Q[0] - sx, Qz = G.Q[1] - sz; ps.yaw = angLerp(G.yaw, gyaw, yawK); ps.x = Qx; ps.z = Qz; ps.y = Math.max(gy, G.gQ - 0.0); ps.py = D.hipY;
  const FLs = [Qx + 0.085 * H, groundY(Qx + 0.085 * H, Qz) + D.ankleH, Qz, 0], FRs = [Qx - 0.085 * H, groundY(Qx - 0.085 * H, Qz) + D.ankleH, Qz, 0]; const FLo = [G.FLn[0] - sx, G.FLn[1], G.FLn[2] - sz, G.FLn[3]], FRo = [G.FRn[0] - sx, G.FRn[1], G.FRn[2] - sz, G.FRn[3]]; lerpFoot(ps.fL, FLo, FLs, u1, sin(PI * u1), H); lerpFoot(ps.fR, FRo, FRs, u2, sin(PI * u2), H);
  a.phase = 'stand'; a.standK = ease(ramp(t, T.toLens + 2.1, T.toLens + 2.6)); CH.ribbon = 'collar'; if (a.standK > 0) { bounce(a, ps, t, amp * a.standK, 0.04); armsIdle(a, ps, t, amp * a.standK); }
  if (t >= 287.0) CH.cup = ease(ramp(t, 287.0, 288.0)); return true;
}

/** burst / count-up / ta-da arms shared by the standing unison (maids after standing, ladies, lords) */
function finaleArms(a, ps, t, amp, up = 1) {
  const f = freezeW(t); const burst = max(trap(t, 287.5, 287.9, 290.5, 291.0), 0.5 * trap(t, 290.5, 291.0, 293.6, 294.0)); const cu = trap(t, 293.7, 294.0, 300.3, 300.6); const td = ease(ramp(t, 301.3, 301.7));
  const w = clamp(max(burst, cu * 0.8, td)); if (w <= 0) return; const k = w * (1 - f * 0.0); const s1 = (1 - f) * sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2)), s2 = (1 - f) * sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2 + 0.25));
  mixArm(ps.aL, 0.2 + 0.03 * s1, 0.2 + 0.05 * s2, 0.04, k * up); mixArm(ps.aR, -0.2 - 0.03 * s2, 0.2 + 0.05 * s1, 0.04, k * up);
}

// ---------------------------------------------------------------- group 9: the ladies (v2: skip in joined as a row, dance on the arc, hand-holding circle (radius 1.55: arms reach) on the deck, wave to the bus, walk to the band shell)
export const LADY_CIRCLE = { c: [7.5, -21.0], R: 1.55, t0: 158.0, t1: 166.0 }; export const LADY_BUS_WAVE = [199.6, 203.6]; export const LADY_SKIP_END = 153.3;
const stageX = (a, n) => { if (n === 0) return [0.085, -0.085]; const sh = (n % 2 ? 1 : -1) * 0.16 * a.effAmp[n - 1]; return [0.085 + sh, -0.085 + sh]; };
const YAW_N = 8, YAW_DT = 0.125; // window +-1.0 s
const LADY_EXIT0 = { v: LADIES_MOVE.t0 };
const TW = 4.6; // a twirl lasts 3.8 s: 360 degrees at <= 110 deg/s head turn
const ladyMarkAt = (a, t) => (t < LADY_CIRCLE.t0 ? a.marks[0] : t < a.t3 - 0.0001 + 0 ? (t < LADY_CIRCLE.t1 ? a.marks[0] : a.marks[1]) : t < LADIES_MOVE.t1 ? a.marks[1] : a.marks[2]);
function poseLady(a, t, C, ps) {
  const D = a.p.D, H = D.H; const amp = ampOf(a, t); const popI = popAt(a.ev, t); const gy0 = groundY(a.marks[0].x, a.marks[0].z);
  a.chainW = 0; a.F = 0; a.pivotDrift = 0; let m = ladyMarkAt(a, t); const inWalk = (t >= LADY_CIRCLE.t0 && t < LADY_CIRCLE.t1) || (t >= a.t3 && t < LADIES_MOVE.t1);
  if (t < a.tWalkEnd || inWalk) {
    const w = t < a.tWalkEnd ? a.walker : t < a.t3 ? a.walk2 : a.walk3; w.eval(t, wk); ps.x = wk.x; ps.z = wk.z; ps.y = groundY(wk.x, wk.z); ps.yaw = wk.yaw; ps.fL.splice(0, 4, ...wk.fL); ps.fR.splice(0, 4, ...wk.fR); a.F = wk.F;
    const ph = PI * wk.F / w.Ls; const mv = wk.mv; const hop = abs(sin(ph)); const skip = t < a.tWalkEnd ? 1 : 0.35; ps.py = D.hipY + 0.035 * H * hop * mv * skip - 0.01 * H * mv; ps.pRoll = 0.03 * sin(ph) * mv; ps.tYaw = 0.06 * cos(ph) * mv; ps.skR += 0.05 * sin(ph) * mv; ps.skSY = 1 + 0.015 * hop * skip;
    const sw = cos(ph) * 0.07 * mv; ps.aL[3] += sw > 0 ? sw : 0; ps.aR[3] += sw < 0 ? -sw : 0; ps.aL[1] += 0.03; ps.aR[1] -= 0.03; a.phase = t < a.tWalkEnd ? 'skip' : 'walk';
    a.chainW = t < a.tWalkEnd ? ease(1 - ramp(t, a.tWalkEnd - 0.55, a.tWalkEnd - 0.15)) : 0; a.hopPh = ph;
  } else {
    const h = m.h; const L = [cos(h), -sin(h)]; const gy = groundY(m.x, m.z); const bi = (t - PHASE) / PERIOD; const c = floor(bi / 2); let n = 0, prog = -1;
    if (c >= a.c0) { const idx = min(c - a.c0, a.cum.length - 1); n = a.cum[idx]; if (c - a.c0 < a.eff.length && a.eff[c - a.c0]) { const pg = (t - beat(2 * c)) / PERIOD; if (pg >= 1) n += 1; else if (pg >= 0) prog = pg; } }
    const inCircle = t >= LADY_CIRCLE.t1 && t < a.t3; if (inCircle) { n = 0; prog = -1; } // in the circle the hands are joined: she keeps her own spot and sways
    let xl, xr, ll = 0, lr = 0; const from = stageX(a, n);
    if (prog >= 0) { const to = stageX(a, n + 1); const leadL = (n + 1) % 2 === 1; const ul = ease(ramp(prog, leadL ? 0 : 0.45, leadL ? 0.55 : 1)), ur = ease(ramp(prog, leadL ? 0.45 : 0, leadL ? 1 : 0.55)); xl = lerp(from[0], to[0], ul); xr = lerp(from[1], to[1], ur); ll = sin(PI * ul); lr = sin(PI * ur); } else { xl = from[0]; xr = from[1]; }
    const fy = h; const wx = (x) => m.x + L[0] * x * H, wz = (x) => m.z + L[1] * x * H;
    let tw = null; for (let k = 0; k < a.tw.length; k++) { const Ts = a.tw[k]; if (t > Ts - 1.3 && t < Ts + TW + 1.3) { tw = Ts; break; } }
    ps.y = gy; ps.yaw = h; let e = 0, spin = 0; setFoot(ps.fL, wx(xl), gy + D.ankleH + ll * 0.05 * H, wz(xl), fy + 0.1); setFoot(ps.fR, wx(xr), gy + D.ankleH + lr * 0.05 * H, wz(xr), fy - 0.1);
    let tx = (ps.fL[0] + ps.fR[0]) / 2, tz = (ps.fL[2] + ps.fR[2]) / 2; ps.x = m.x; ps.z = m.z;
    if (tw !== null) {
      const Ts = tw; { const q = clamp((t - Ts - 0.35) / (TW - 0.7)); spin = ramp(t, Ts, Ts + 0.35) * 0.0 + (t < Ts + 0.35 ? 0.5 * (0.35 / (TW - 0.35)) * (ramp(t, Ts, Ts + 0.35) ** 2) : t > Ts + TW - 0.35 ? 1 - 0.5 * (0.35 / (TW - 0.35)) * ((1 - ramp(t, Ts + TW - 0.35, Ts + TW)) ** 2) : (0.5 * 0.35 + (t - Ts - 0.35)) / (TW - 0.35)); } e = ease(ramp(t, Ts - 1.25, Ts - 0.1)) * (1 - ease(ramp(t, Ts + TW + 0.1, Ts + TW + 1.25))); const k = ease(ramp(t, Ts - 0.08, Ts + 0.14)) * (1 - ease(ramp(t, Ts + TW - 0.14, Ts + TW + 0.06)));
      const pvx = wx(from[0]), pvz = wz(from[0]); ps.x = lerp(m.x, pvx, e); ps.z = lerp(m.z, pvz, e); ps.yaw = h + TAU * spin; tx = lerp(tx, pvx, e); tz = lerp(tz, pvz, e);
      const plantedR = [wx(from[1]), gy + D.ankleH, wz(from[1])]; setFoot(ps.fL, pvx, gy + D.ankleH, pvz, ps.yaw); const o = [0, 0, 0]; rigToWorld(ps, -0.1 * H, D.ankleH + 0.05 * H, -0.045 * H, o);
      setFoot(ps.fR, lerp(plantedR[0], o[0], k), lerp(plantedR[1], o[1], k), lerp(plantedR[2], o[2], k), lerp(fy - 0.1, ps.yaw - 0.4, k)); a.pivotDrift = Math.hypot(ps.fL[0] - pvx, ps.fL[2] - pvz); a.spin = spin; a.phase = 'twirl';
    } else a.phase = inCircle ? 'circle' : 'dance';
    const cy = cos(ps.yaw), sy2 = sin(ps.yaw); const dx = tx - ps.x, dz = tz - ps.z; ps.px = cy * dx - sy2 * dz; ps.pz = sy2 * dx + cy * dz;
    ps.py = D.hipY; bounce(a, ps, t, amp, 0.034); const dir = (xl + xr) / 2; ps.pRoll = -0.05 * dir * 3 * amp; ps.skR += 0.1 * dir; ps.tRoll += 0.04 * dir * 3 * amp;
    const s1 = sin(TAU * (t / (4 * PERIOD) - a.ph / PERIOD / 4)), s2 = sin(TAU * (t / (4 * PERIOD) - a.ph / PERIOD / 4 - 0.18)), s3 = sin(TAU * (t / (2 * PERIOD) - a.ph / PERIOD / 2 - 0.12));
    setArm(ps.aL, 0.15 + 0.07 * amp * s1, -0.11 + 0.07 * amp * s2, 0.05 + 0.03 * amp * s3); setArm(ps.aR, -0.15 - 0.07 * amp * s2, -0.11 + 0.07 * amp * s1, 0.05 - 0.03 * amp * s3);
    if (e > 0) { mixArm(ps.aL, 0.3, 0.06, 0.02, e); mixArm(ps.aR, -0.3, 0.06, 0.02, e); ps.skSX = 1 + 0.12 * e * spin * (1 - spin) * 4; ps.skR += 0.1 * e; }
    if (popI.k === 0) { const w = popI.wave; mixArm(ps.aL, 0.22, -0.19, 0.07, w); mixArm(ps.aR, -0.22, -0.19, 0.07, w); ps.py -= 0.05 * H * w; ps.skSX *= 1 + 0.05 * w; ps.hRoll += 0.12 * w; }
    else if (popI.k >= 2 && popI.k <= 3 && popI.wave > 0) mixArm(ps.aR, -0.15, 0.27 + 0.03 * wave(t, a.seed), 0.08, popI.wave);
    a.busWave = inCircle ? trap(t, LADY_BUS_WAVE[0] - 0.8, LADY_BUS_WAVE[0], LADY_BUS_WAVE[1], LADY_BUS_WAVE[1] + 0.8) : 0;
    if (a.busWave > 0) { mixArm(ps.aR, -0.17, 0.3 + 0.04 * wave(t, a.seed), 0.1, a.busWave); }
    a.twk = tw !== null ? 1 : 0; a.chainW = inCircle ? 1 : 0;
    if (t >= 287.6) finaleArms(a, ps, t, amp);
  }
  a.m = m; gaze(a, ps, t, C, m.h, 0.45, 0.62, a.ev, 1.0); lifeLayer(a, ps, t, amp);
  if (a.busWave > 0.2) { const ang = atan2(BUS_E6.park[0] - ps.x, BUS_E6.park[2] - ps.z); ps.tYaw += 0.4 * a.busWave * clamp(wrapPi(ang - ps.yaw), -0.8, 0.8) * 0.5; ps.hYaw += 0.6 * a.busWave * clamp(wrapPi(ang - ps.yaw - ps.tYaw), -0.9, 0.9) * 0.5; }
  if (popI.k >= 1 && popI.sy !== 1) { ps.sy = popI.sy; ps.sx = popI.sx; }
  if (t < a.tWalkEnd) { armsIdle(a, ps, t, 0.2); }
}
/** neighbours: ladyChains(actors,t). Row links (i,i+1) while skipping in, circle links (i -> circNext) on the deck; a twirling lady or a bus-waver releases her links */
function ladyChains(actors, t) {
  const skipRow = actors[0].tWalkEnd > t; const inCircle = t >= LADY_CIRCLE.t1 && t < LADY_EXIT0.v; if (!skipRow && !inCircle) return;
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i]; const j = skipRow ? i + 1 : a.circNext; if (j >= actors.length || j < 0) continue; const b = actors[j]; if (!a.vis || !b.vis) continue;
    const w = skipRow ? min(a.chainW, b.chainW) : (1 - max(a.twk, b.twk)) * (1 - max(a.busWave > 0.3 ? 1 : 0, b.busWave > 0.3 ? 1 : 0) * 0); if (w <= 0) continue;
    const Da = a.p.D, Db = b.p.D; const mx = (a.ps.x + b.ps.x) / 2, mz = (a.ps.z + b.ps.z) / 2; const my = (a.ps.y + Da.hipY + Da.shRel - 0.2 * Da.H + b.ps.y + Db.hipY + Db.shRel - 0.2 * Db.H) / 2 + 0.02 * Da.H * sin(a.hopPh * 2 || 0);
    const handOf = (x, o) => { const lx = cos(x.ps.yaw), lz = -sin(x.ps.yaw); return (o.ps.x - x.ps.x) * lx + (o.ps.z - x.ps.z) * lz > 0 ? [1, x.ps.aL] : [-1, x.ps.aR]; };
    const L = [0, 0, 0, 0]; const [sa, Aa] = handOf(a, b); toLocal(a.ps, Da, sa, mx, my, mz, L); mixArm(Aa, L[1], L[2], L[3], w); const [sb, Ab] = handOf(b, a); toLocal(b.ps, Db, sb, mx, my, mz, L); mixArm(Ab, L[1], L[2], L[3], w); a.linkMid = [mx, my, mz];
  }
}

// ---------------------------------------------------------------- group 10: the lords = the LAMP-LIGHTERS (1.3 m pole in the hand on the lantern's side; the ripple leap lights 10 lanterns; V11 follow-the-leader loop; leap wave)
const LORD_POLE = 1.3; const LORD_HOPS = { n: 28, t0: LORD_LOOP.t0, period: 2 * PERIOD };
function lordLoop() { const A = [-13.15, -25.85], Bq = [-3.4, -25.85], Cq = [-3.4, -29.35], Dq = [-13.15, -29.35]; return makePath([A, Bq, Cq, Dq, A], 0); }
const LOOP_PATH = lordLoop(); const LOOP_H = (s) => { const T = LOOP_PATH.total; const a = LOOP_PATH.pos(((s - 0.9) % T + T) % T), b = LOOP_PATH.pos((s + 0.9) % T); return atan2(b[0] - a[0], b[1] - a[1]); };
function poseLord(a, t, C, ps) {
  const D = a.p.D, H = D.H; const amp = ampOf(a, t); const popI = popAt(a.ev, t); const m = a.mark; const lat = 0.085 * H;
  let x = a.start[0], z = a.start[1]; let act = null; for (let k = 0; k < a.lp.length; k++) { const q = a.lp[k]; if (t >= q.T + 0.42) { x = q.x1; z = q.z1; } else if (t >= q.T) { const u = (t - q.T) / 0.42; x = lerp(q.x0, q.x1, u); z = lerp(q.z0, q.z1, u); } if (t >= q.T - 0.12 && t <= q.T + 0.54) act = q; if (q.T - 0.12 > t) break; }
  let yaw = a.hopYaw; for (let k = 0; k < a.lp.length; k++) { const q = a.lp[k]; if (t >= q.T + 0.42) yaw = q.yb; else if (t >= q.T) yaw = lerp(q.ya, q.yb, ease((t - q.T) / 0.42)); else break; }
  ps.x = x; ps.z = z; ps.yaw = yaw; ps.y = groundY(x, z); ps.py = D.hipY;
  const left = [cos(yaw), -sin(yaw)]; const gy = ps.y; let s = -1, air = 0, dip = 0, e = 0;
  if (act) {
    const T = act.T; s = (t - T) / 0.42; const cr = ease(ramp(t, T - 0.12, T)); const ld = 1 - ease(ramp(t, T + 0.42, T + 0.54)); dip = t < T ? cr : (t > T + 0.42 ? ld : 0);
    if (s >= 0 && s <= 1) { air = 4 * 0.30 * s * (1 - s); e = sin(PI * s) ** 0.6; }
    const fw = clamp(s / 0.2) * clamp((1 - s) / 0.2); const lift = air * (s >= 0 && s <= 1 ? 1 : 0); const star = e; const tuck = 0.07 * H * e;
    ps.py = D.hipY - 0.1 * H * dip + air; const flo = (sg) => [sg * (lat + 0.17 * H * star), D.ankleH + lift * fw + tuck, 0.02 * H * star];
    const o = [0, 0, 0]; let r = flo(1); rigToWorld(ps, r[0], r[1], r[2], o); setFoot(ps.fL, o[0], o[1], o[2], yaw + 0.3 * e); r = flo(-1); rigToWorld(ps, r[0], r[1], r[2], o); setFoot(ps.fR, o[0], o[1], o[2], yaw - 0.3 * e);
    if (s < 0 || s > 1) { setFoot(ps.fL, x + left[0] * lat, gy + D.ankleH, z + left[1] * lat, yaw); setFoot(ps.fR, x - left[0] * lat, gy + D.ankleH, z - left[1] * lat, yaw); }
    ps.sy = 1 - 0.07 * dip; ps.sx = 1 / sqrt(ps.sy); a.air = s >= 0 && s <= 1; a.airH = air; a.phase = a.air ? 'air' : (dip > 0 ? 'crouch' : 'land');
    setArm(ps.aL, 0.04, -0.262, 0.015); ps.aL[3] -= 0.0; mixArm(ps.aL, 0.2, 0.24, 0.04, e); mixArm(ps.aR, -0.2, 0.24, 0.04, e); setArm(ps.aR, -0.12, -0.22, 0.06 + 0.1 * dip * 0); mixArm(ps.aR, -0.2, 0.22, 0.05, e);
    ps.capeP += 0.5 * sin(PI * clamp(s)) * 1.0 - 0.2 * dip + 0.4 * (s > 0.5 ? (s - 0.5) : 0); ps.tPitch += -0.1 * dip * (t < T ? 1 : 0) + 0.12 * e; ps.hairP += 0.4 * e; ps.hPitch += -0.05 * e;
  } else {
    setFoot(ps.fL, x + left[0] * lat, gy + D.ankleH, z + left[1] * lat, yaw); setFoot(ps.fR, x - left[0] * lat, gy + D.ankleH, z - left[1] * lat, yaw); a.air = false; a.airH = 0; a.phase = 'stand';
    bounce(a, ps, t, amp, 0.034); armsIdle(a, ps, t, amp); ps.pRoll = 0.04 * amp * sin(TAU * (t / (4 * PERIOD) - a.ph / PERIOD / 4)); ps.tRoll -= ps.pRoll * 0.8;
    if (popI.k >= 2 && popI.k <= 3 && popI.wave > 0) mixArm(ps.aL, 0.15, 0.28 + 0.03 * wave(t, a.seed), 0.07, popI.wave);
    if (popI.k >= 1 && popI.sy !== 1 && popI.k !== 4) { ps.sy = popI.sy; ps.sx = popI.sx; }
    setArm(ps.aR, -0.13, -0.2, 0.07); // the pole hand: forward of the shoulder plane, the pole stands beside him
  }
  // yaw along the loop: smooth in time (position hops, the body turns steadily)
  if (a.loop) { const u = clamp((t - LORD_HOPS.t0) / (LORD_HOPS.n * LORD_HOPS.period)); const sl = a.loop.s0 + u * a.loop.len; const p = { h: LOOP_H(sl) }; const k = ease(ramp(t, LORD_HOPS.t0 - 3.2, LORD_HOPS.t0 + 0.2)) * (1 - ease(ramp(t, LORD_HOPS.t0 + LORD_HOPS.n * LORD_HOPS.period - 0.4, LORD_HOPS.t0 + LORD_HOPS.n * LORD_HOPS.period + 3.0))); if (k > 0) { ps.yaw = angLerp(ps.yaw, p.h, k); } }
  // the pole: right hand (the lantern is west = his right), tip meets the lantern at the top of the ripple leap
  const L = LORD_POSTS[a.i].top; a.pole = { grip: [0, 0, 0], dir: [0, 1, 0], g: 0.35, k: 0 };
  const rip = a.ev.find((q) => q.k === 0); a.ripple = rip ? trap(t, rip.t + 0.05, rip.t + 0.2, rip.t + 0.22, rip.t + 0.45) : 0;
  ps.hairP += 0; gaze(a, ps, t, C, 0, 0.3, 0.6, a.ev, 1.0); lifeLayer(a, ps, t, amp);
  if (a.ripple > 0) { const tl = [0, 0, 0, 0]; const hx = ps.x + (-0.22) * H, hz = ps.z; toLocal(ps, D, -1, L[0] + 0.3, L[1] - 0.95, L[2], tl); mixArm(ps.aR, clamp(tl[1], -0.4, -0.12), clamp(tl[2], -0.1, 0.36), clamp(tl[3], 0.03, 0.2), a.ripple); }
}
const LANT_MESH_Y = 0.0;

// ---------------------------------------------------------------- props (v2): carried stool and pail, milk, hand cart + churns, brush, ribbon heart, cup, lamp poles
const mk = (P) => { const m = new THREE.Mesh(P.merge(), MAT); m.castShadow = true; m.receiveShadow = true; return m; };
function buildMaidProps(i) {
  const m = MARKS[8][i]; const g = new THREE.Group(); const gy = groundY(m.stool[0], m.stool[2]);
  const Ps = new Parts(false); Ps.cyl(null, '#b97a3d', 0.1, 0.1, 0.03, [0, 0.165, 0], [0, 0, 0], 18); Ps.cyl(null, '#d79a58', 0.075, 0.075, 0.006, [0, 0.182, 0], [0, 0, 0], 18);
  for (const a of [0.4, 2.5, 4.6]) Ps.cyl(null, '#8a5a2a', 0.012, 0.016, 0.16, [cos(a) * 0.07, 0.08, sin(a) * 0.07], [sin(a) * 0.12, 0, -cos(a) * 0.12], 8);
  const stool = new THREE.Group(); stool.add(mk(Ps)); g.add(stool);
  const Pp = new Parts(false); Pp.cyl(null, '#c9ced8', 0.1, 0.078, 0.16, [0, 0.08, 0], [0, 0, 0], 20); Pp.tor(null, '#9aa0b0', 0.1, 0.008, [0, 0.16, 0], [PI / 2, 0, 0]); Pp.tor(null, '#e0535f', 0.09, 0.006, [0, 0.11, 0], [PI / 2, 0, 0]); Pp.tor(null, '#8a8a98', 0.1, 0.005, [0, 0.16, 0], [0, 0, 0], PI);
  const pail = new THREE.Group(); pail.add(mk(Pp)); const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.08, 0.1, 20), MILK); milk.position.y = 0.05; pail.add(milk); g.add(pail);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 1, 6), MILK); stream.visible = false; stream.castShadow = false; g.add(stream);
  const splash = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 6), MILK); splash.visible = false; splash.castShadow = false; g.add(splash);
  const Pr = new Parts(false); Pr.cyl(null, '#8a5a2a', 0.012, 0.014, 0.16, [0, 0, 0], [PI / 2, 0, 0], 8); Pr.add(new THREE.BoxGeometry(0.1, 0.03, 0.05), null, '#d8b078', [0, 0, 0.1]); const brush = mk(Pr); brush.visible = false; g.add(brush);
  const hg = new THREE.ExtrudeGeometry(heartShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 6 }); hg.scale(0.06, 0.06, 1); const Pb = new Parts(false); Pb.add(hg, null, '#e0243a'); Pb.cap(null, '#e0243a', 0.006, 0.07, [0.045, -0.05, 0], [0, 0, 0.5]); Pb.cap(null, '#e0243a', 0.006, 0.07, [-0.045, -0.05, 0], [0, 0, -0.5]); const ribbon = mk(Pb); ribbon.visible = false; g.add(ribbon);
  const Pc = new Parts(false); Pc.cyl(null, '#f4efe6', 0.035, 0.028, 0.07, [0, 0, 0], [0, 0, 0], 12); Pc.tor(null, '#f4efe6', 0.03, 0.005, [0.035, 0, 0], [0, 0, 0], PI); const cup = mk(Pc); cup.visible = false; g.add(cup);
  return { g, stool, pail, milk, stream, splash, brush, ribbon, cup, gy, px: m.pail[0], pz: m.pail[2] };
}
const _Y = new V3(0, 1, 0), _sv = new V3(), _ev = new V3();
const hand3 = (a, side) => (side === 'R' ? a.ps.handR : a.ps.handL);
function updateMaidProps(a, t, C) {
  const pr = a.props, ps = a.ps, cr = a.carry, G = a.G, D = a.p.D; const vis = a.vis; pr.g.visible = vis; if (!vis) return;
  const gy = pr.gy; const S = MARKS[8][a.i].stool;
  if (cr.stool === 'L') { const h = hand3(a, 'L'); pr.stool.position.set(h[0] + 0.0, h[1] - 0.1, h[2]); pr.stool.rotation.set(0, ps.yaw, 0.0); pr.stool.visible = true; }
  else if (cr.stool === 'ground') { const k = cr.stoolK !== undefined && a.phase === 'place' ? clamp((cr.stoolK - 0.55) / 0.2) : 1; const h = hand3(a, 'L'); pr.stool.position.set(lerp(h[0], S[0], k), lerp(h[1] - 0.1, gy, k), lerp(h[2], S[2], k)); pr.stool.rotation.set(0, 0, 0); pr.stool.visible = true; }
  else pr.stool.visible = t >= a.tAppear && t >= a.tWalkEnd;
  const pp = [pr.px, gy, pr.pz]; const level = a.milk * a.pailLevel;
  if (cr.pail === 'R') { const h = hand3(a, 'R'); pr.pail.position.set(h[0], h[1] - 0.17, h[2]); pr.pail.rotation.set(0, 0, 0); } else if (cr.pail === 'ground') { pr.pail.position.set(pp[0], gy, pp[2]); pr.pail.rotation.set(0, 0, 0); }
  else if (cr.pail === 'pour') { const at = cr.pailAt; const tl = cr.pourK; pr.pail.position.set(at[0], at[1] - 0.1, at[2]); pr.pail.rotation.set(-tl * 1.25, 0, 0); } // tilts toward the north (the churn): rotation about x
  pr.pail.visible = true; const topY = 0.035 + 0.085 * level; pr.milk.scale.y = max(0.05, topY / 0.1) * (cr.pail === 'pour' ? 1 - cr.pourK * 0.0 : 1); pr.milk.position.y = topY / 2; pr.milk.visible = level > 0.02;
  if (a.phase === 'milk' && a.sqNow > 0) {
    const ud = cowAt(a.i, t, C.ctx).udder; _sv.set(ud[0], ud[1] - 0.02, ud[2]); _ev.set(pp[0], gy + topY + 0.004, pp[2]); const d = _ev.clone().sub(_sv); const len = d.length(); const k = clamp(max(a.sq[0], a.sq[1]) * 3);
    pr.stream.visible = true; pr.stream.position.copy(_sv).addScaledVector(d, 0.5); pr.stream.scale.set(1, len, 1); pr.stream.quaternion.setFromUnitVectors(_Y, d.normalize()); pr.stream.scale.x = pr.stream.scale.z = 0.6 + 0.4 * k;
    pr.splash.visible = true; pr.splash.position.set(pp[0], gy + topY + 0.006, pp[2]); const sp = 0.6 + 0.9 * k; pr.splash.scale.set(sp, 0.35 * sp, sp);
  } else if (cr.pail === 'pour' && cr.pourK > 0.5 && cr.pourK < 1.01) { const ch = cr.churn; const q = CART.churns[ch]; _sv.set(cr.pailAt[0], cr.pailAt[1] + 0.02, cr.pailAt[2] - 0.1); _ev.set(q[0], gy + 0.8, q[1]); const d = _ev.clone().sub(_sv); pr.stream.visible = true; pr.stream.position.copy(_sv).addScaledVector(d, 0.5); pr.stream.scale.set(0.8, d.length(), 0.8); pr.stream.quaternion.setFromUnitVectors(_Y, d.normalize()); pr.splash.visible = false; }
  else { pr.stream.visible = false; pr.splash.visible = false; }
  pr.brush.visible = cr.brush > 0.05; if (pr.brush.visible) { const h = hand3(a, 'R'); pr.brush.position.set(h[0], h[1], h[2]); pr.brush.rotation.set(0.3, ps.yaw + PI / 2, 0); }
  if (cr.ribbon === 'hand') { const h = hand3(a, 'R'); pr.ribbon.position.set(h[0], h[1] + 0.03, h[2] + 0.01); pr.ribbon.rotation.set(0, ps.yaw, 0); pr.ribbon.visible = true; } else if (cr.ribbon === 'collar' && G.collar) { pr.ribbon.position.set(G.collar[0] + 0.02, G.collar[1] + 0.0, G.collar[2]); pr.ribbon.rotation.set(0, PI / 2, 0); pr.ribbon.visible = true; } else pr.ribbon.visible = false;
  pr.cup.visible = cr.cup > 0.05; if (pr.cup.visible) { const h = hand3(a, 'R'); const wv = Math.sin(TAU * (t - 287) * 1.1) * 0.04 * cr.cup; pr.cup.scale.setScalar(1.7); pr.cup.position.set(h[0] + wv, h[1] + 0.07, h[2]); pr.cup.rotation.set(0, 0, wv * 3); }
}
function buildCart() {
  const g = new THREE.Group(); const gy = groundY(CART.c[0], CART.c[1]); const P = new Parts(false); const [cx, cz] = CART.c;
  P.add(new THREE.BoxGeometry(1.1, 0.06, 0.6), null, '#a9703a', [cx, gy + 0.34, cz]); for (const s of [-1, 1]) { P.add(new THREE.BoxGeometry(1.1, 0.12, 0.03), null, '#8a5a2a', [cx, gy + 0.4, cz + s * 0.3]); P.add(new THREE.BoxGeometry(0.03, 0.12, 0.6), null, '#8a5a2a', [cx + s * 0.55, gy + 0.4, cz]); P.cyl(null, '#6b4a2a', 0.16, 0.16, 0.04, [cx, gy + 0.16, cz + s * 0.34], [PI / 2, 0, 0], 16); P.cap(null, '#6b4a2a', 0.012, 0.5, [cx - 0.75, gy + 0.46 + 0.1, cz + s * 0.2], [0, 0, 1.2]); }
  g.add(mk(P)); const churns = CART.churns.map((q) => { const Pc = new Parts(false); Pc.cyl(null, '#dfe6f2', 0.12, 0.14, 0.42, [0, 0.21, 0], [0, 0, 0], 20); Pc.tor(null, '#9aa6b8', 0.125, 0.012, [0, 0.38, 0], [PI / 2, 0, 0]); Pc.cyl(null, '#9aa6b8', 0.09, 0.1, 0.03, [0, 0.43, 0], [0, 0, 0], 16); const c = mk(Pc); c.position.set(q[0], gy + 0.37, q[1]); g.add(c); const lvl = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 16), MILK); lvl.position.set(q[0], gy + 0.78, q[1]); g.add(lvl); return lvl; });
  return { g, churns, gy };
}
function buildPole() { const P = new Parts(false); P.cyl(null, '#8a5a2a', 0.014, 0.014, LORD_POLE, [0, LORD_POLE / 2, 0], [0, 0, 0], 8); P.cyl(null, '#ffd34d', 0.026, 0.02, 0.05, [0, LORD_POLE + 0.01, 0], [0, 0, 0], 10); P.ball(null, '#fff1c0', 0.02, [0, LORD_POLE + 0.04, 0]); return mk(P); }
const _pv = new V3(), _pd = new V3(), _py = new V3(0, 1, 0);
function updateLordPole(a, t) {
  const m = a.poleMesh; m.visible = a.vis; if (!a.vis) return; const h = a.ps.handR; const L = LORD_POSTS[a.i].top; const k = a.ripple || 0;
  _pd.set(L[0] - h[0], L[1] - h[1], L[2] - h[2]); const dist = _pd.length(); const rest = _pv.set(-0.12, 1, 0.1).normalize(); _pd.normalize(); const dir = rest.clone().lerp(_pd, k).normalize(); const g = lerp(0.35, clamp(LORD_POLE - dist, 0.15, 0.85), k);
  m.position.set(h[0] - dir.x * g, h[1] - dir.y * g, h[2] - dir.z * g); m.quaternion.setFromUnitVectors(_py, dir); a.pole = { grip: [h[0], h[1], h[2]], dir: [dir.x, dir.y, dir.z], g, k, tip: [h[0] + dir.x * (LORD_POLE - g), h[1] + dir.y * (LORD_POLE - g), h[2] + dir.z * (LORD_POLE - g)], lantern: L };
  // tip is the far end of the pole: its distance to the lantern at the top of the leap is reported in the probe
}

// ---------------------------------------------------------------- the module
export function buildCrowd(ctx = {}) {
  const group = new THREE.Group(); group.name = 'crowd'; const actors = [];
  const bad = [variationReport(MAIDS), variationReport(LADIES), variationReport(LORDS)]; if (bad.some((b) => b.length)) console.warn('TwelveCrowd2: pairs differing in < 2 attributes', bad);
  const mkActor = (g, i, kind, specIn, mark) => {
    const spec = fillSpec(kind, specIn); const p = buildPerson(spec); p.root.visible = false; group.add(p.root);
    const a = { id: `${kind}${i + 1}`, g, i, kind, p, spec, mark, ps: newPose(), seed: hash2(g, i), r1: hash2(g, i + 50), ph: (hash2(g, i + 9) - 0.5) * 0.12, energy: 0.86 + 0.28 * hash2(g, i + 3), vis: false, gap: [99, 99], sq: [0, 0], phase: '', sched: groupSchedule(g), tAppear: CROWD_TUNING.appear[g], milk: 0, wf: 0, air: false, airH: 0, welcome: null, carry: {}, fitInfo: spec._fit || [] };
    actors.push(a); return a;
  };
  const shortest = (specs) => specs.reduce((bi, s, k) => (s.h < specs[bi].h ? k : bi), 0);
  // ---- maids: two barn doors, 4 per door, 0.7 s apart, farthest first
  const exitRank = {}; for (const door of ['west', 'east']) { const ids = door === 'west' ? [0, 1, 2, 3] : [4, 5, 6, 7]; const len = (i) => { const m = MARKS[8][i]; const dx = Math.abs(m.stool[0] - BARN_DOORS[door][0]); return dx; }; ids.sort((x, y) => len(y) - len(x)); ids.forEach((i, r) => { exitRank[i] = r; }); }
  for (let i = 0; i < 8; i++) {
    const m = MARKS[8][i]; const a = mkActor(8, i, 'maid', MAIDS[i], { x: m.stool[0], z: m.stool[2], h: 0 }); a.props = buildMaidProps(i); group.add(a.props.g);
    a.tDoor = 118.6 + exitRank[i] * 0.7; a.tS = a.tDoor - ((0.9 + 0.5 * exitRank[i]) / 0.6 + 0.4); a.tSit = 125.8 + 0.1 * i; a.tWalkEnd = a.tSit - 1.0; a.rank = exitRank[i]; a.dirOrder = 0; a.tAppear = a.tDoor - 0.15; /* inside the dark pocket until the door line */ a.ev = buildEvents(8, i, 8, i); if (i === shortest(MAIDS)) { const e = a.ev[0]; e.t += 0.12; }
    a.welcome = [GIFT[8][0] + 0.2, GIFT[8][0] + 1.5, 7.5, -21.0];
  }
  { const am = actors.filter((q) => q.g === 8); for (const door of ['west', 'east']) for (const dirE of [false, true]) { const L = am.filter((q) => (q.i < 4) === (door === 'west') && ((q.G0 ?? (MARKS[8][q.i].stool[0] > BARN_DOORS[door][0])) === dirE)).sort((x, y) => x.rank - y.rank); L.forEach((q, k) => { q.dirOrder = k % 2; }); } }
  const marchers = ctx.marchers === false ? null : buildMarchers(ctx); if (marchers) group.add(marchers.group);
  const cart = buildCart(); group.add(cart.g);
  // ---- ladies
  const arcX = MARKS[9].map((m, i) => [m.p[0], i]).sort((x, y) => x[0] - y[0]); const cp = []; for (let k = 0; k < 9; k++) { const th = (k - 4) * TAU / 9; cp.push({ x: LADY_CIRCLE.c[0] + LADY_CIRCLE.R * sin(th), z: LADY_CIRCLE.c[1] + LADY_CIRCLE.R * cos(th), th }); }
  const cpX = cp.map((q, k) => [q.x, k]).sort((x, y) => x[0] - y[0]); const bandX = LADIES_BAND.map((q, k) => [q.p[0], k]).sort((x, y) => x[0] - y[0]);
  const ladyCirc = {}, ladyBand = {}, ladyRank = {}; arcX.forEach(([, i], r) => { ladyRank[i] = r; ladyCirc[i] = cp[cpX[r][1]]; ladyBand[i] = LADIES_BAND[bandX[r][1]]; });
  for (let i = 0; i < 9; i++) {
    const m = MARKS[9][i]; const cq = ladyCirc[i], bq = ladyBand[i]; const mx = ladyLineX(m.p[0] + 0.3, m.p[2], LADY_SKIP_END - 147.8, ladyRank[i]); /* row shifted 0.4 m: every deck pole (x 3.7/5.1/7.5/9.9/11.3) falls midway between two ladies' lines (0.8 apart) */ const marks = [{ x: mx, z: m.p[2], h: 0 }, { x: cq.x, z: cq.z, h: atan2(LADY_CIRCLE.c[0] - cq.x, LADY_CIRCLE.c[1] - cq.z), th: cq.th }, { x: bq.p[0], z: bq.p[2], h: 0 }];
    const a = mkActor(9, i, 'lady', LADIES[i], marks[0]); a.marks = marks; a.chain = 0; a.tS = 147.8; a.tAppear = 147.8; a.tWalkEnd = LADY_SKIP_END;
    a.ev = buildEvents(9, i, 9, i); if (i === shortest(LADIES)) a.ev[0].t += 0.12; a.welcome = [GIFT[9][0] + 0.2, GIFT[9][0] + 1.5, -8.5, -27.6];
    a.walker = makeWalker([[mx, m.p[2] - 0.55 * (a.tWalkEnd - a.tS)], [mx, m.p[2]]], LADIES[i].h, a.tS, a.tWalkEnd - a.tS, { yawAt: () => 0, side0: 1 });
    const segP = (A, B, t0, t1, yEnd) => { const P = [[A.x, A.z], [B.x, B.z]]; const sm = smoothPath(P, 0.1); return makeWalker(sm, LADIES[i].h, t0, t1 - t0, { side0: 1, yawAt: (sv, Lv) => angLerp(angLerp(A.h, atan2(B.x - A.x, B.z - A.z), ease(ramp(sv, 0.0, 2.0))), yEnd, ease(ramp(sv, Lv - 2.4, Lv))) }); };
    a.walk2 = segP(marks[0], marks[1], LADY_CIRCLE.t0, LADY_CIRCLE.t1, marks[1].h); { // exit: out from the circle to its own concentric lane, round the inside of the ring, through a NORTH gap (6 west group, 7 east group), to the band shell
      const grp = ladyRank[i] < 4 ? 6 : 7; const gk = DECK_GAPS[grp]; const c0 = LADY_CIRCLE.c; const a0 = atan2(marks[1].z - c0[1], marks[1].x - c0[0]); const da = wrapPi(gk.a - a0);
      const mates = [...Array(9).keys()].filter((q) => (ladyRank[q] < 4 ? 6 : 7) === grp).map((q) => ({ q, d: Math.abs(wrapPi(gk.a - atan2(ladyCirc[q].z - c0[1], ladyCirc[q].x - c0[0]))) })).sort((x, y) => x.d - y.d); const lane = 2.4 + 0.27 * mates.findIndex((e) => e.q === i);
      const pts = [[marks[1].x, marks[1].z], [c0[0] + cos(a0) * lane, c0[1] + sin(a0) * lane]]; const nA = Math.max(1, Math.ceil(Math.abs(da) / 0.3)); for (let q = 1; q <= nA; q++) { const aa = a0 + da * q / nA; pts.push([c0[0] + cos(aa) * lane, c0[1] + sin(aa) * lane]); }
      const jr = mates.findIndex((e) => e.q === i); const off = 0.34 * (jr - (mates.length - 1) / 2); const tx = -sin(gk.a), tz = cos(gk.a); pts.push([gk.p[0] + tx * off, gk.p[2] + tz * off], [gk.p[0] + tx * off, gk.p[2] - 1.0], [marks[2].x, marks[2].z]); const sm3 = smoothPath(pts, 0.1);
      let L3 = 0; for (let q = 1; q < sm3.length; q++) L3 += Math.hypot(sm3[q][0] - sm3[q - 1][0], sm3[q][1] - sm3[q - 1][1]); const T3 = clamp(L3 / 0.62, LADIES_MOVE.t1 - LADIES_MOVE.t0, 24); a.t3 = LADIES_MOVE.t1 - T3 - (mates.length - 1 - mates.findIndex((e) => e.q === i)) * 1.3; LADY_EXIT0.v = Math.min(LADY_EXIT0.v, a.t3); a.walk3 = makeWalker(sm3, LADIES[i].h, a.t3, T3, { side0: 1, yawAt: (sv, Lv) => angLerp(angLerp(marks[1].h, pathAng(sm3, sv), ease(ramp(sv, 0, 2.2))), 0, ease(ramp(sv, Lv - 2.4, Lv))) }); }
    a.tw = []; for (let v = 9; v <= 12; v++) { let K0 = Math.ceil((GIFT[v - 1][1] - PHASE) / PERIOD) + 1 + 2 * i; const bad = (K) => a.ev.some((e) => e.k >= 2 && e.k <= 3 && e.t > beat(K) - 0.8 && e.t < beat(K) + TW + 1.0) || [[LADY_CIRCLE.t0 - 1.6, LADY_CIRCLE.t1 + 0.6], [LADIES_MOVE.t1 - 24 - 8 - 3.2, LADIES_MOVE.t1 + 0.6]].some(([x, y]) => beat(K) + TW + 1.4 > x && beat(K) - 1.4 < y); for (let tries = 0; tries < 40 && bad(K0); tries++) K0 += 2; a.tw.push(beat(K0)); } a.tw.push(beat(499));
    const bi0 = (a.tWalkEnd + 0.3 - PHASE) / PERIOD; a.c0 = Math.ceil(bi0 / 2); const c1 = Math.ceil((306 - PHASE) / PERIOD / 2); a.eff = []; a.cum = []; a.effAmp = []; let cnt = 0;
    for (let c = a.c0; c <= c1; c++) { const T = beat(2 * c); const ok = !a.tw.some((Ts) => T + PERIOD + 0.1 > Ts - 1.4 && T - 0.1 < Ts + TW + 1.4) && !inFreezeHold(T); a.eff.push(ok); a.cum.push(cnt); if (ok) { cnt++; a.effAmp.push(ampBase(a, T)); } }
  }
  const ladyA = actors.filter((a) => a.g === 9); const byAng = ladyA.map((a, k) => [a.marks[1].th, k]).sort((x, y) => x[0] - y[0]); byAng.forEach(([, k], r) => { ladyA[k].circNext = byAng[(r + 1) % 9][1]; });
  // ---- lords
  const order = [...LORDS.keys()].sort((x, y) => MARKS[10][x].p[0] - MARKS[10][y].p[0]);
  for (let i = 0; i < 10; i++) {
    const m = MARKS[10][i]; const a = mkActor(10, i, 'lord', LORDS[i], { x: m.p[0], z: m.p[2], h: 0 }); a.ev = buildEvents(10, order.indexOf(i), 10, i); const rip = a.ev.find((e) => e.k === 0); rip.t = LORD_LIGHT_T0 + i * PERIOD - 0.21; // apex 0.21 s later = the lantern's lit time: the pole tip is at the lantern at the top of the leap
    if (i === shortest(LORDS)) { const e = a.ev.find((q) => q.k === 1); e.t += 0.12; } a.welcome = [GIFT[10][0] + 0.2, GIFT[10][0] + 1.5, 9.5, -33.0];
    const Ev = { x: -0.6, z: -0.8 }; const L = CROWD_TUNING.lordLeapLen * CROWD_TUNING.lordLeaps; a.start = [m.p[0] + Ev.x * L, m.p[2] + Ev.z * L]; a.hopYaw = atan2(-Ev.x, -Ev.z); const half = i < 5 ? 0 : 1; a.half = half;
    a.hops = []; for (let k = 0; k < CROWD_TUNING.lordLeaps; k++) { const f0 = k / CROWD_TUNING.lordLeaps, f1 = (k + 1) / CROWD_TUNING.lordLeaps; a.hops.push({ ya: k < CROWD_TUNING.lordLeaps - 1 ? a.hopYaw : a.hopYaw, yb: k < CROWD_TUNING.lordLeaps - 1 ? a.hopYaw : 0, T: beat(CROWD_TUNING.lordHopBeat + 2 * k + half), x0: lerp(a.start[0], m.p[0], f0), z0: lerp(a.start[1], m.p[2], f0), x1: lerp(a.start[0], m.p[0], f1), z1: lerp(a.start[1], m.p[2], f1) }); }
    const star = []; const addStar = (T) => { if (T < a.hops[a.hops.length - 1].T + 1.0) return; if (inFreeze(T - 0.12, T + 0.54)) return; if (T > LORD_HOPS.t0 - 0.8 && T < LORD_HOPS.t0 + LORD_HOPS.n * LORD_HOPS.period + 0.5) return; star.push(T); };
    for (const e of a.ev) if (e.k <= 1) addStar(e.t); if (a.ev.length) addStar(301.47); addStar(beat(Math.round((293.5 - PHASE) / PERIOD)));
    for (const [wa, wb] of a.sched.win.slice(1)) { const k0 = Math.ceil((wa - PHASE) / PERIOD); for (let k = k0; beat(k) < wb - 0.6; k++) if ((k + half) % 2 === 0) addStar(beat(k)); }
    for (let k = Math.ceil((287.7 - PHASE) / PERIOD); beat(k) < 289.3; k++) if ((k + half) % 2 === 0) addStar(beat(k));
    star.sort((p, q) => p - q); const keep = []; let lastT = -1e9; for (const T of star) if (T - lastT >= 0.7) { keep.push(T); lastT = T; }
    // follow-the-leader loop (V11): single file along the rectangle through the marks, 28 leaps of 0.79 m, one every 2 beats
    const s0 = LOOP_PATH_S(m.p); const stepLen = LOOP_PATH.total / LORD_HOPS.n; a.loop = { s0, len: LOOP_PATH.total }; const loopHops = []; const bt0 = Math.ceil((LORD_HOPS.t0 - PHASE) / PERIOD); for (let k = 0; k < LORD_HOPS.n; k++) { const T = beat(bt0 + 2 * k); const st2 = LOOP_PATH.total / (LORD_HOPS.n - 1); const sa = s0 + Math.max(0, k - 1) * st2, sb = s0 + k * st2; const pa = LOOP_PATH.pos(sa % LOOP_PATH.total), pb = LOOP_PATH.pos(sb % LOOP_PATH.total); loopHops.push({ ya: 0, yb: 0, T, x0: pa[0], z0: pa[1], x1: pb[0], z1: pb[1], loop: true }); } loopHops[0].x0 = m.p[0]; loopHops[0].z0 = m.p[2]; { const pe = LOOP_PATH.pos(s0 % LOOP_PATH.total); loopHops.push({ ya: 0, yb: 0, T: beat(bt0 + 2 * LORD_HOPS.n), x0: pe[0], z0: pe[1], x1: m.p[0], z1: m.p[2], loop: true }); }
    a.lp = [...a.hops, ...keep.map((T) => ({ ya: 0, yb: 0, T, x0: m.p[0], z0: m.p[2], x1: m.p[0], z1: m.p[2] })), ...loopHops].sort((p, q) => p.T - q.T);
    a.poleMesh = buildPole(); group.add(a.poleMesh);
  }
  const C = { lx: 0, lz: 30, cowVer: 0, ctx };
  const evalAll = (t, camera) => {
    C.noCam = !camera?.position; if (camera?.position) { C.lx = camera.position.x; C.lz = camera.position.z; }
    C.cowVer = cowVerN; for (const a of actors) if (a.g === 8 && a.tVis === undefined) maidGeom(a, C.cowVer, ctx);
    for (const a of actors) { const vis = t >= a.tAppear && !(a.g === 8 && a.tVis !== undefined && t < a.tVis); a.vis = vis; a.p.root.visible = vis; }
    for (const a of actors) {
      if (!a.vis) { if (a.props) { a.props.g.visible = false; } if (a.poleMesh) a.poleMesh.visible = false; continue; }
      const ps = a.ps; const poseAt = (tt) => { resetPose(ps, a); if (a.g === 8) poseMaid(a, tt, C, ps); else if (a.g === 9) poseLady(a, tt, C, ps); else poseLord(a, tt, C, ps); };
      // body yaw = triangular-window mean of the raw yaw over +-YAW_W s (pure function of t): corners and turn blends become smooth, constant yaw is untouched
      let dsum = 0, wsum = 0; poseAt(t); const y0 = ps.yaw; if (!a.noYawSmooth) { const YN = a.g === 8 ? 12 : YAW_N, YD = a.g === 8 ? 0.16 : a.g === 9 ? 0.16 : YAW_DT; for (let k = -YN; k <= YN; k++) { if (!k) continue; poseAt(t + k * YD); const w = YN + 1 - abs(k); dsum += w * wrapPi(ps.yaw - y0); wsum += w; } poseAt(t); wsum += YN + 1; ps.yaw = y0 + dsum / wsum; }
    }
    ladyChains(ladyA, t); if (marchers) marchers.update(t, camera);
    for (const a of actors) { if (!a.vis) continue; applyPose(a.p, a.ps); if (a.props) updateMaidProps(a, t, C); if (a.poleMesh) updateLordPole(a, t); }
    // churn levels (the pouring maids fill them)
    const mg = actors.filter((q) => q.g === 8 && q.job === 'pour'); cart.churns.forEach((lv, k) => { const q = mg[k]; if (!q) return; const f = q.tt ? clamp(ramp(t, q.tt.pour + 0.8, q.tt.pourEnd - 0.4)) : 0; lv.scale.y = 1; lv.position.y = cart.gy + 0.56 + 0.2 * f; lv.visible = f > 0.02; });
  };
  const segOf = (a) => ({ id: a.id, group: a.g, kind: a.kind, pos: [a.ps.x, a.ps.y, a.ps.z], head: [...a.ps.head], headFwd: [...a.ps.headFwd], visible: a.vis, feet: [[...a.ps.fL.slice(0, 3)], [...a.ps.fR.slice(0, 3)]], hands: [[...a.ps.handL], [...a.ps.handR]], palm: [{ c: [...a.ps.handL], n: [...a.ps.palmL] }, { c: [...a.ps.handR], n: [...a.ps.palmR] }], clr: a.clr || null, faceYawDeg: Math.round(wrapPi(a.ps.faceYaw) * 573) / 10, gazeDeg: Math.round((a.ps.hYaw + a.ps.tYaw) * 573) / 10, lensYawDeg: Math.round(abs(wrapPi(a.ps.faceYaw)) * 573) / 10,
    attachments: a.g === 8 ? [{ what: 'stool', hand: a.carry.stool === 'L' ? 'L' : null, state: a.carry.stool }, { what: 'pail', hand: a.carry.pail === 'R' ? 'R' : null, state: a.carry.pail }, ...(a.carry.brush > 0.05 ? [{ what: 'brush', hand: 'R' }] : []), ...(a.carry.ribbon === 'hand' ? [{ what: 'ribbon', hand: 'R' }] : [])] : a.g === 10 ? [{ what: 'pole', hand: 'R', len: LORD_POLE, grip: a.pole?.g, tip: a.pole?.tip, lantern: a.pole?.lantern, tipGap: a.pole?.tip ? Math.hypot(a.pole.tip[0] - a.pole.lantern[0], a.pole.tip[1] - a.pole.lantern[1], a.pole.tip[2] - a.pole.lantern[2]) : null, k: a.pole?.k }] : [],
    seat: a.g === 8 && (a.phase === 'milk' || a.phase === 'sit' || a.phase === 'sit2') ? { stool: MARKS[8][a.i].stool, pelvisY: a.ps.py } : null, fit: a.fitInfo,
    contacts: a.g === 8 ? { real: a.udNow && a.G ? [0, 1].map((k) => Math.hypot(...(k ? a.ps.handR : a.ps.handL).map((v, q) => v - a.udNow[q])) - a.G.hr) : null, fit: a.fit, lean: a.G ? a.G.lean : 0, neck: a.G ? a.G.neck / a.p.D.H : 0, phase: a.phase, palmGap: [...a.gap], pail: a.milk, job: a.job } : a.g === 9 ? { phase: a.phase, pivotDrift: a.pivotDrift, linkMid: a.linkMid } : { phase: a.phase, air: a.air, apex: a.airH }, build: a.p.D.b, h: a.p.D.H, pops: a.ev.map((e) => [Math.round(e.t * 1000) / 1000, e.k, e.v]) });
  return {
    group, actors, ready: cowLoad,
    update(t, camera) { evalAll(t, camera); },
    probe(t) { evalAll(t, null); if (globalThis.__crowdClr) for (const a of actors) if (a.g === 8 && a.vis) a.clr = maidClearance(a, t); return { members: [...actors.map(segOf), ...(marchers ? marchers.probe(t).members : [])], colliders: [{ kind: 'box', id: 'hand-cart', centre: [CART.c[0], cart.gy + 0.4, CART.c[1]], size: [CART.size[0], 0.8, CART.size[2]], yaw: 0 }], stats: { maids: 8, ladies: 9, lords: 10 } }; },
    info: { walkSpeeds: () => ({ maid: actors[0].walker?.speed, lady: actors[8].walker.speed }), fits: () => actors.map((a) => ({ id: a.id, fit: a.fitInfo })) },
  };
}
function LOOP_PATH_S(p) { let best = 0, bd = 1e9; for (let s = 0; s < LOOP_PATH.total; s += 0.05) { const q = LOOP_PATH.pos(s); const d = Math.hypot(q[0] - p[0], q[1] - p[2]); if (d < bd) { bd = d; best = s; } } return best; }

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
