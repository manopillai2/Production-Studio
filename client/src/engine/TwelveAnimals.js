// Episode 51 "The Twelve Days of Christmas": ANIMALS module (groups 1-7: partridge, doves, hens, colly birds, gold rings, geese + eggs, swans;
// the eight cows; Biscuit the puppy). Everything is a PURE FUNCTION OF SONG TIME t (seekable, no accumulated state, no Math.random).
// API: buildAnimals(ctx) -> { group, update(t, camera), probe(t), ready }   and   cowPose(i, t) -> { udder, head, nose } (world points).
// Style: ONE round, big-eyed toy style (TwelveKit). Birds are vertex-coloured merged meshes per bone (few draw calls).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PERIOD, PHASE, beat, beatIndex, groundY, clamp, smooth, lerp, ramp, D2R, MARKS, ENTER, APPEAR, GIFT, ORD, PARTRIDGE_LINE, PLACES, POND, OUTRO, RIDE_T0, RIDE_T1, rideAt, kidsAt } from './TwelveData.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, sqrt, exp, floor, round, tan, atan } = Math; const TAU = PI * 2;
const hash = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const fr = (x) => x - floor(x);
const bump = (u) => sin(PI * clamp(u));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const lerpAng = (a, b, k) => a + angDiff(a, b) * k;
const N_OF = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7 };

// ---------------------------------------------------------------- the lines of the song: [start, end, group, W (beat of the number word)]
const LINES = [[6.8,10.7,1,7.47],[16.36,18.94,2,16.52],[19.02,22.1,1,19.54],[28.5,31.62,3,28.6],[31.7,33.54,2,31.61],[33.62,37.1,1,34.03],[43.32,46.1,4,43.08],[46.18,48.76,3,46.1],[48.84,50.48,2,49.12],[50.56,54.4,1,50.93],[60.68,63.28,5,60.59],[63.36,65.46,4,63.61],[65.54,67.96,3,65.42],[68.04,69.9,2,67.84],[69.98,73,1,70.85],[79,82.52,6,78.7],[82.6,85.1,5,82.32],[85.18,87.1,4,85.34],[87.18,89.68,3,87.15],[89.76,91.64,2,89.57],[91.72,95.8,1,91.98],[101.94,104.24,7,101.64],[104.32,106.62,6,104.06],[106.7,109.4,5,106.47],[109.48,111.46,4,109.49],[111.54,113.98,3,111.3],[114.06,116,2,114.32],[116.08,120.3,1,116.74],[126.52,128.86,8,126.39],[128.94,131.24,7,128.81],[131.32,133.02,6,131.22],[133.1,136.48,5,133.04],[136.56,138,4,136.66],[138.08,141.2,3,137.86],[141.28,143.2,2,141.49],[143.28,147.5,1,143.9],[153.08,156.02,9,152.96],[156.1,157.88,8,155.98],[157.96,160.94,7,157.79],[161.02,162.58,6,160.81],[162.66,165.98,5,162.62],[166.06,168.08,4,166.24],[168.16,170.66,3,168.05],[170.74,172.64,2,170.46],[172.72,176.9,1,173.48],[183.02,185.34,10,183.14],[185.42,187.74,9,185.56],[187.82,190.2,8,187.97],[190.28,191.94,7,190.39],[192.02,195.4,6,192.2],[195.48,197.66,5,195.22],[197.74,200,4,197.63],[200.08,202.56,3,200.05],[202.64,204.52,2,202.46],[204.6,211.1,1,205.48],[216.84,219.96,11,216.95],[220.04,221.5,10,219.97],[221.58,224.76,9,221.78],[224.84,226.52,8,224.8],[226.6,229.54,7,226.61],[229.62,231.34,6,229.63],[231.42,234.7,5,231.44],[234.78,236.26,4,235.06],[236.34,239.66,3,236.27],[239.74,241.44,2,239.89],[241.52,248.9,1,242.31],[249.4,254.76,12,249.55],[254.76,257.14,11,254.98],[257.22,260.22,10,257.4],[260.3,262.36,9,260.42],[262.44,265.18,8,262.23],[265.26,267.32,7,265.25],[267.4,269.82,6,267.66],[269.9,273.38,5,270.08],[273.46,275.68,4,273.7],[275.76,278.64,3,275.51],[278.72,280.46,2,278.53],[280.54,287.6,1,281.55]];
function sungGroup(t) { for (const l of LINES) if (t >= l[0] && t < l[1] + 0.2) return l[2]; return 0; }
// the long "fiiive" of the five gold rings (the number word is held): shine wave starts at the word
const FIVE_SHINE = [133.1, 162.66, 231.42, 269.9]; // verses 8, 9, 11, 12

// ---------------------------------------------------------------- paths: non-uniform Catmull-Rom through timed waypoints (position AND speed continuous)
class Path {
  constructor(P, T) { this.n = P.length; this.P = P; this.T = T; const a = [P[0][0] * 2 - P[1][0], P[0][1] * 2 - P[1][1], P[0][2] * 2 - P[1][2]]; const n = P.length;
    this.EP = [a, ...P, P[n - 1]]; this.ET = [T[0] - (T[1] - T[0]), ...T, T[n - 1] + (T[n - 1] - T[n - 2])];
    this.v0 = [(P[1][0] - P[0][0]) / (T[1] - T[0]), (P[1][1] - P[0][1]) / (T[1] - T[0]), (P[1][2] - P[0][2]) / (T[1] - T[0])]; }
  at(t, o) {
    const { P, T, n, EP, ET } = this;
    if (t <= T[0]) { const d = t - T[0]; o[0] = P[0][0] + this.v0[0] * d; o[1] = P[0][1] + this.v0[1] * d; o[2] = P[0][2] + this.v0[2] * d; return o; }
    if (t >= T[n - 1]) { o[0] = P[n - 1][0]; o[1] = P[n - 1][1]; o[2] = P[n - 1][2]; return o; }
    let i = 0; while (i < n - 2 && t >= T[i + 1]) i++;
    const p0 = EP[i], p1 = EP[i + 1], p2 = EP[i + 2], p3 = EP[i + 3], t0 = ET[i], t1 = ET[i + 1], t2 = ET[i + 2], t3 = ET[i + 3];
    for (let c = 0; c < 3; c++) {
      const a1 = (p0[c] * (t1 - t) + p1[c] * (t - t0)) / (t1 - t0), a2 = (p1[c] * (t2 - t) + p2[c] * (t - t1)) / (t2 - t1), a3 = (p2[c] * (t3 - t) + p3[c] * (t - t2)) / (t3 - t2);
      const b1 = (a1 * (t2 - t) + a2 * (t - t0)) / (t2 - t0), b2 = (a2 * (t3 - t) + a3 * (t - t1)) / (t3 - t1);
      o[c] = (b1 * (t2 - t) + b2 * (t - t1)) / (t2 - t1);
    }
    return o;
  }
}
const _pa = [0, 0, 0], _pb = [0, 0, 0];
/** horizontal velocity heading/speed of a path at t (central difference) */
function pathVel(path, t, out) { path.at(t - 0.04, _pa); path.at(t + 0.04, _pb); out[0] = (_pb[0] - _pa[0]) / 0.08; out[1] = (_pb[1] - _pa[1]) / 0.08; out[2] = (_pb[2] - _pa[2]) / 0.08; return out; }
/** trapezoid distance profile 0..1 over tau 0..1 with accel/decel fractions */
function trap(tau, a, d) { const u = clamp(tau); const V = 1 / (1 - (a + d) / 2); return u < a ? V * u * u / (2 * a) : u < 1 - d ? V * (a / 2 + (u - a)) : 1 - V * (1 - u) * (1 - u) / (2 * d); }
/** flap phase table for a flight: cycles accumulate faster with speed (rate tied to speed) */
function flapTable(path, t0, t1) { const dt = 0.02; const n = Math.ceil((t1 - t0) / dt) + 2; const tab = new Float32Array(n); const v = [0, 0, 0]; let ph = 0; for (let i = 0; i < n; i++) { tab[i] = ph; pathVel(path, t0 + i * dt, v); const sp = hypot(v[0], v[1], v[2]); ph += dt * (2.6 + min(1.9, 0.30 * sp)); } return { t0, dt, tab }; }
const phaseAt = (F, t) => { const x = clamp((t - F.t0) / F.dt, 0, F.tab.length - 1.001); const i = floor(x); return lerp(F.tab[i], F.tab[i + 1], x - i); };

// ---------------------------------------------------------------- vertex-coloured merged geometry
const MV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
const SPH = new THREE.SphereGeometry(1, 16, 12), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), CON = new THREE.ConeGeometry(1, 1, 12);
const sc3 = (s) => (typeof s === 'number' ? [s, s, s] : s);
class Acc {
  constructor() { this.l = []; }
  add(geo, col, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
    const g = geo.clone(); _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); const sc = sc3(s); _m4.compose(_v3.set(p[0], p[1], p[2]), _q, _s3.set(sc[0], sc[1], sc[2])); g.applyMatrix4(_m4);
    _c.set(col); const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.l.push(g); return this;
  }
  sph(col, p, s, r) { return this.add(SPH, col, p, s, r); }
  cyl(col, p, rad, len, r) { return this.add(CYL, col, p, [rad, len, rad], r); }
  cone(col, p, rad, len, r) { return this.add(CON, col, p, [rad, len, rad], r); }
  tor(col, p, R, tube, r, arc = TAU, sc = [1, 1, 1]) { return this.add(new THREE.TorusGeometry(R, tube, 8, 24, arc), col, p, sc, r); }
  heart(col, p, s, ry = 0) { this.sph(col, [p[0] - s * 0.5, p[1] + s * 0.28, p[2]], [s * 0.55, s * 0.55, s * 0.4], [0, ry, 0]); this.sph(col, [p[0] + s * 0.5, p[1] + s * 0.28, p[2]], [s * 0.55, s * 0.55, s * 0.4], [0, ry, 0]); this.cone(col, [p[0], p[1] - s * 0.1, p[2]], s * 0.98, s * 1.25, [PI, 0, 0]); return this; }
  tube(col, a, b, ra, rb) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d.length(); const g = new THREE.CylinderGeometry(rb, ra, len, 10, 1, false); _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); _e.setFromQuaternion(_q); return this.add(g, col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [1, 1, 1], [_e.x, _e.y, _e.z]); }
  mesh(shadow = true) { const m = new THREE.Mesh(mergeGeometries(this.l, false), MV); m.castShadow = shadow; m.receiveShadow = shadow; return m; }
}
const G3 = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); if (parent) parent.add(g); return g; };
/** two big shiny eyes (white, iris, pupil, highlight), one mesh centred on the eye line so scale.y blinks */
function eyeMesh(ex, ez, er, iris = '#3a2418', tilt = 0) {
  const a = new Acc();
  for (const s of [-1, 1]) {
    a.sph('#ffffff', [s * ex, 0, ez], [er, er * 1.12, er * 0.62], [0, s * 0.35, 0]);
    a.sph(iris, [s * (ex - er * 0.04), -er * 0.02, ez + er * 0.38], [er * 0.68, er * 0.78, er * 0.42], [0, s * 0.3, 0]);
    a.sph('#0b0b10', [s * (ex - er * 0.06), -er * 0.04, ez + er * 0.52], [er * 0.4, er * 0.46, er * 0.36], [0, s * 0.3, 0]);
    a.sph('#ffffff', [s * (ex - er * 0.2), er * 0.22, ez + er * 0.68], [er * 0.17, er * 0.17, er * 0.1]);
  }
  const m = a.mesh(false); return m;
}

// ---------------------------------------------------------------- the state of one animal at time t (reset every frame, then filled by its timeline)
function newState() { return { vis: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, dy: 0, sy: 1, sc: 1, sit: 0, moving: 0, d: 0, rest: 99, fly: 0, flap: 0, wo: 0, wamp: 0, tuck: 0, tail: 0, hy: 0, hp: 0, hroll: 0, neck: 0, hz: 0, kick0: 0, kick1: 0, flare: 0, amp: 1, still: 0, stretch: 0, wiggle: 0, swim: 0, vspeed: 0, head2: 0, bob: 0 }; }
function resetState(s) { s.vis = 0; s.x = 0; s.y = -50; s.z = 0; s.yaw = 0; s.pitch = 0; s.roll = 0; s.dy = 0; s.sy = 1; s.sc = 1; s.sit = 0; s.moving = 0; s.d = 0; s.rest = 99; s.fly = 0; s.flap = 0; s.wo = 0; s.wamp = 0; s.tuck = 0; s.tail = 0; s.hy = 0; s.hp = 0; s.hroll = 0; s.neck = 0; s.hz = 0; s.kick0 = 0; s.kick1 = 0; s.flare = 0; s.amp = 1; s.still = 0; s.stretch = 0; s.wiggle = 0; s.swim = 0; s.vspeed = 0; s.head2 = 0; s.bob = 0; }

// ---------------------------------------------------------------- the events (pops) of every group
const EV = {}; const NX = {}; // NX[k] = member count
function addEv(k, t0, type, amp, off) { (EV[k] = EV[k] || []).push({ t0, type, amp, off }); }
function buildEvents() {
  for (let k = 1; k <= 7; k++) { const N = N_OF[k]; const rows = LINES.filter((l) => l[2] === k);
    rows.forEach((row, idx) => {
      const W = row[3];
      if (idx === 0) { // arrival ripple, screen-left to right, then all together on the next beat
        const sp = N > 1 ? min(PERIOD, (row[1] - W - 0.3) / N) : 0; let off;
        if (k === 5) { off = ENTER[5].click.map((c) => c - ENTER[5].click[0]); addEv(5, ENTER[5].click[0], 1, 1, off); addEv(5, ENTER[5].click[4] + PERIOD * 1.1, 1, 1, new Array(5).fill(0)); }
        else { off = Array.from({ length: N }, (_, j) => j * sp); addEv(k, W, 1, 1, off); addEv(k, W + (N - 1) * sp + PERIOD, 2, 1, new Array(N).fill(0)); }
      } else { const dirSign = row[0] > 150 ? -1 : 1; const off = Array.from({ length: N }, (_, j) => (hash(k, j, floor(row[0])) - 0.5) * 0.12); addEv(k, W, 2, row[0] > 249 ? 1.0 : 0.85, off); void dirSign; }
    });
    // finale: burst pops each beat 287.6-289.9, count-UP wave 1->12 one group per beat, TA-DA
    for (let b = 0; b < 4; b++) addEv(k, beat(round(beatIndex(OUTRO)) + b), 3, 1, new Array(N).fill(0));
    addEv(k, beat(round(beatIndex(293.6)) + (k - 1)), 2, 1.1, Array.from({ length: N }, (_, j) => j * 0.05));
    addEv(k, 301.47, 4, 1.2, new Array(N).fill(0));
  }
  for (let i = 0; i < 8; i++) NX[i] = 0;
}
const E = { type: 0, u: 0, tau: 0, amp: 1 };
function evState(k, j, t) {
  const L = EV[k]; let best = -1e9, bi = null;
  for (let q = 0; q < L.length; q++) { const e = L[q]; const te = e.t0 + (e.off && j < e.off.length ? e.off[j] : 0); if (te <= t && t < te + 1.3 && te > best) { best = te; bi = e; } }
  if (!bi) { E.type = 0; E.u = 0; E.tau = 9; E.amp = 1; return E; }
  E.type = bi.type; E.tau = t - best; E.u = E.tau / 1.3; E.amp = bi.amp; return E;
}
/** body squash-stretch of the pop (volume kept); returns sy */
function popSy(e) {
  if (!e.type) return 1; const tau = e.tau, A = e.amp;
  if (e.type === 1) return tau < 0.25 ? 1 + 0.08 * sin(PI * tau / 0.25) : 1;
  if (tau < 0.04) return 1 - 0.08 * A * sin(PI * tau / 0.04);
  if (tau < 0.34) return 1 + 0.12 * A * sin(PI * (tau - 0.04) / 0.3);
  return 1;
}

// ---------------------------------------------------------------- BIRDS
const SMALL = {
  partridge: { u: 0.31, body: '#9d6b45', belly: '#f0d8b2', back: '#7c4f30', head: '#a97550', face: '#d18647', beak: '#f2a63c', leg: '#f0a03a', wing: '#8a5a38', wing2: '#e9d0a2', tail: '#8d5a38', tail2: '#c9743c', L: 0.15 },
  dove: { u: 0.25, body: '#bcb5d6', belly: '#f6c6d8', back: '#a69ec8', head: '#c9c3e0', beak: '#f2b4b0', leg: '#ee8fa2', wing: '#aaa3cc', wing2: '#efeaf8', tail: '#aaa3cc', tail2: '#ffffff', L: 0.13 },
  hen: { u: 0.38, body: '#fff6e8', belly: '#fffdf6', back: '#f2e2c6', head: '#fff6e8', beak: '#f4a53a', leg: '#f2a23a', wing: '#f3e3c8', wing2: '#c9743c', tail: '#f0dcc0', tail2: '#fff6e8', L: 0.15 },
  colly: { u: 0.29, body: '#2e2d3c', belly: '#3d3c4e', back: '#232230', head: '#34334a', beak: '#ffa51f', leg: '#ff9a2e', wing: '#272636', wing2: '#4a4c68', tail: '#232230', tail2: '#3d3c4e', L: 0.14 },
};
const HEN_BERET = ['#2447b8', '#f5f5fa', '#e0353a']; const HEN_BAND = ['#f5f5fa', '#2447b8', '#f5f5fa']; const HEN_BUTTON = ['#e0353a', '#e0353a', '#2447b8'];
const COLLY_BEAK = ['#ffa51f', '#ffc83c', '#ff8a1c', '#ffb12e']; const COLLY_SHEEN = ['#34334a', '#2b3a58', '#3a2f4f', '#2c3f4a'];
const SCARF = [['#e0353a', '#ffffff'], ['#2fa36b', '#ffd34d'], ['#2f6fd0', '#ffffff'], ['#a64fd6', '#ffd34d'], ['#f06a2a', '#fff2cf'], ['#e0357a', '#9de0d0']];
const BOWS = ['#ff7fa8', '#7fc4ff', '#ffd34d', '#b48ae6', '#7be26b', '#ff9a5a', '#5adbd0'];
const RED = '#d9263e';

function onEll(rx, ry, rz, th, ph) { return [rx * sin(th) * cos(ph), ry * cos(th), rz * sin(th) * sin(ph)]; }

function wingMesh(side, u, col, col2, tipCol, big = 1) { // extends along side*x from the shoulder pivot
  const a = new Acc(); const sx = side;
  a.sph(col, [sx * 0.2 * u * big, 0, -0.03 * u], [0.22 * u * big, 0.05 * u, 0.17 * u]);
  a.sph(col2, [sx * 0.13 * u * big, 0.025 * u, 0.0], [0.12 * u * big, 0.05 * u, 0.11 * u]);
  for (let k = 0; k < 3; k++) a.sph(tipCol, [sx * (0.33 + k * 0.025) * u * big, -0.005 * u, (-0.045 - 0.065 * k) * u], [0.2 * u * big, 0.028 * u, 0.065 * u], [0, sx * (-0.12 - 0.13 * k), 0]);
  return a.mesh();
}
function legMesh(u, L, col, big = 1) {
  const a = new Acc(); a.cyl(col, [0, -L / 2, 0], 0.024 * u * big, L);
  for (let k = -1; k <= 1; k++) a.sph(col, [k * 0.045 * u * big, -L + 0.006 * u, 0.06 * u * big], [0.028 * u * big, 0.014 * u, 0.075 * u * big], [0, k * 0.3, 0]);
  return a.mesh();
}

/** a plump toy bird: partridge, dove, hen, colly (kind), group g, member i. Returns the bird object (bones + dims). */
function makeSmall(kind, g, i, sizeMul = 1) {
  const P = SMALL[kind]; const r = (k) => hash(g * 50 + 7, i, k);
  const u = P.u * (0.95 + 0.1 * r(1)) * sizeMul; const L = P.L * u / 0.3 * 0.3 + 0.0; const by = 0.30 * u; const hb = L + by * 0.88;
  const root = G3(null); const bp = G3(root, [0, hb, 0]);
  const body = new Acc();
  body.sph(P.body, [0, 0, 0], [0.34 * u, by, 0.37 * u]); body.sph(P.belly, [0, -0.07 * u, 0.1 * u], [0.28 * u, 0.24 * u, 0.27 * u]); body.sph(P.back, [0, 0.1 * u, -0.1 * u], [0.3 * u, 0.2 * u, 0.28 * u]);
  body.heart(RED, [0, -0.02 * u, 0.355 * u], 0.045 * u);
  // tail (own bone so it can flick)
  const tail = G3(bp, [0, 0.07 * u, -0.34 * u]); const tl = new Acc(); const up = kind === 'hen' ? 1 : 0;
  for (let q = -2; q <= 2; q++) { const a = q * (up ? 0.22 : 0.2); const col = q % 2 ? P.tail : P.tail2; if (up) tl.sph(col, [sin(a) * 0.04 * u, 0.13 * u * cos(a), -0.02 * u], [0.045 * u, 0.15 * u, 0.04 * u], [0, 0, -a]); else tl.sph(col, [sin(a) * 0.17 * u, 0, -cos(a) * 0.17 * u], [0.05 * u, 0.018 * u, 0.2 * u], [0, -a, 0]); }
  tail.add(tl.mesh()); tail.rotation.x = up ? 0 : -0.25;
  // head
  const neck = G3(bp, [0, 0.2 * u, 0.22 * u]); const head = G3(neck, [0, 0.14 * u, 0.12 * u]); const hr = 0.24 * u;
  const ha = new Acc(); ha.sph(P.head, [0, 0, 0], [hr, hr * 0.97, hr]);
  ha.cone(P.beak, [0, -hr * 0.1, hr * (kind === 'dove' ? 1.04 : 1.12)], hr * 0.27, hr * (kind === 'dove' ? 0.5 : 0.62), [PI / 2, 0, 0]);
  for (const s of [-1, 1]) ha.sph('#ff8f9c', [s * hr * 0.66, -hr * 0.22, hr * 0.66], [hr * 0.17, hr * 0.12, hr * 0.06], [0, s * 0.6, 0]);
  const hash0 = (k) => r(10 + k);
  if (kind === 'partridge') { // rusty face, white eyebrow streak, tiny crest
    ha.sph(P.face, [0, -hr * 0.18, hr * 0.52], [hr * 0.78, hr * 0.56, hr * 0.5]);
    for (let q = -1; q <= 1; q++) ha.sph('#5a3320', [q * hr * 0.2, hr * 0.98, -hr * 0.1 + abs(q) * hr * 0.1], [hr * 0.1, hr * 0.28, hr * 0.12], [-0.3 + abs(q) * 0.15, 0, q * 0.3]);
    for (let q = 0; q < 14; q++) { const th = 0.25 + hash(g, q, 3) * 0.95, ph = hash(g, q, 4) * TAU; const p = onEll(0.31 * u, 0.28 * u, 0.34 * u, th, ph); body.sph('#4f3020', [p[0], p[1] + 0.1 * u * 0.2, p[2] - 0.04 * u], [0.022 * u, 0.012 * u, 0.022 * u]); }
    for (let q = 0; q < 3; q++) body.sph('#7a4a2c', [0, -0.12 * u + q * 0.06 * u, 0.345 * u], [0.1 * u, 0.012 * u, 0.02 * u]);
  }
  if (kind === 'dove') { // neck ring, tiny crest tuft on the bigger one, pearly cheeks
    body.tor('#8b83bd', [0, 0.1 * u, 0.2 * u], 0.17 * u, 0.028 * u, [PI / 2 + 0.35, 0, 0]);
    if (i === 0) for (let q = -1; q <= 1; q++) ha.sph('#e9e4f6', [q * hr * 0.12, hr * 0.98, -hr * 0.18], [hr * 0.08, hr * 0.26, hr * 0.1], [-0.4, 0, q * 0.25]);
    ha.sph('#fff8fb', [0, hr * 0.5, hr * 0.28], [hr * 0.6, hr * 0.38, hr * 0.5]);
  }
  if (kind === 'hen') {
    const ci = i % 3; for (let q = -1; q <= 1; q++) ha.sph('#e0353a', [0, hr * (0.98 + 0.05 * (1 - abs(q))) + (i === 1 ? 0.01 : 0), q * hr * 0.28], [hr * 0.16, hr * (0.26 + 0.1 * r(3)), hr * 0.2]);
    ha.sph('#e0353a', [0, -hr * 0.42, hr * 0.98], [hr * 0.12, hr * 0.24, hr * 0.1]);
    const tilt = (r(4) - 0.5) * 0.5; // beret: puffy flat cap with a stalk, tilted jauntily
    ha.sph(HEN_BERET[ci], [hr * 0.1 * Math.sign(tilt || 1), hr * 0.8, -hr * 0.06], [hr * 1.12, hr * 0.38, hr * 1.04], [0.08, 0, tilt * 0.5]);
    ha.tor(HEN_BAND[ci], [0, hr * 0.62, -hr * 0.04], hr * 0.86, hr * 0.07, [PI / 2, 0, tilt * 0.45]);
    ha.sph(HEN_BUTTON[ci], [hr * 0.1 * Math.sign(tilt || 1), hr * 1.15, -hr * 0.04], [hr * 0.1, hr * 0.1, hr * 0.1]);
    for (let q = 0; q < 9; q++) { const th = 0.3 + hash(g, q + i * 11, 5) * 0.9, ph = hash(g, q + i * 11, 6) * TAU; const p = onEll(0.33 * u, 0.29 * u, 0.36 * u, th, ph); if (i !== 0) body.sph(i === 1 ? '#9a7a56' : '#c9743c', [p[0], p[1], p[2] - 0.03 * u], [0.026 * u, 0.012 * u, 0.026 * u]); }
  }
  if (kind === 'colly') {
    const bc = COLLY_BEAK[i % 4]; ha.sph(COLLY_SHEEN[i % 4], [0, 0, 0], [hr * 1.01, hr * 0.98, hr * 1.01]);
    ha.cone(bc, [0, -hr * 0.1, hr * 1.14], hr * 0.28, hr * 0.62, [PI / 2, 0, 0]);
    if (i % 2 === 0) for (let q = -1; q <= 1; q++) ha.sph(COLLY_SHEEN[i % 4], [0, hr * 0.98, hr * (-0.1 + q * 0.12)], [hr * 0.1, hr * 0.26, hr * 0.12], [-0.5 + q * 0.2, 0, 0]);
    else ha.sph('#ffc83c', [hr * 0.35, hr * 0.92, -hr * 0.1], [hr * 0.1, hr * 0.22, hr * 0.06], [0, 0, -0.5]);
    for (const s of [-1, 1]) ha.tor(bc, [s * hr * 0.42, hr * 0.12, hr * 0.74], hr * 0.3, hr * 0.045, [0, s * 0.45, 0]);
    body.sph(COLLY_SHEEN[i % 4], [0, 0.18 * u, -0.1 * u], [0.22 * u, 0.12 * u, 0.2 * u]);
  }
  const bodyM = body.mesh(); bp.add(bodyM); head.add(ha.mesh());
  const er = hr * (kind === 'colly' ? 0.25 : 0.27); const eyes = eyeMesh(hr * 0.43, hr * 0.8, er, kind === 'colly' ? '#c8791a' : '#3a2418'); eyes.position.set(0, hr * 0.14, 0); head.add(eyes);
  // wings
  const wing = [-1, 1].map((s) => { const w = G3(bp, [s * 0.30 * u, 0.12 * u, 0.0]); w.add(wingMesh(s, u, P.wing, P.wing2, kind === 'hen' ? '#e4cfa8' : kind === 'colly' ? '#4a4c68' : P.wing2, kind === 'dove' ? 1.15 : 1)); return w; });
  // legs
  const leg = [], foot = []; for (const s of [-1, 1]) { const l = G3(bp, [s * 0.13 * u, L - hb, 0.02 * u]); l.add(legMesh(u, L, P.leg)); leg.push(l); const f = G3(l, [0, -L, 0]); foot.push(f); }
  void hash0;
  return { kind, g, i, u, L, hb, root, bp, bodyM, neck, head, eyes, tail, wing, leg, foot, hr, stride: kind === 'hen' ? 0.24 : kind === 'colly' ? 0.2 : kind === 'dove' ? 0.18 : 0.2, st: newState(), seed: r(99), long: 0 };
}

/** goose / swan: long-neck bird (neck is one rigid S-curved bone so a dip bows the whole neck) */
function makeLong(kind, g, i) {
  const swan = kind === 'swan'; const r = (k) => hash(g * 50 + 11, i, k);
  const u = (swan ? 0.6 : 0.5) * (0.93 + 0.14 * r(1)) * (swan && i === 6 ? 0.9 : 1); const L = swan ? 0 : 0.17 * u; const by = (swan ? 0.2 : 0.26) * u; const hb = swan ? 0.1 * u : L + by * 0.85;
  const body = '#fcfcfa', belly = '#ffffff', beakC = swan ? ['#ff8c2a', '#ff9a3c', '#f98a20', '#ff7f2a', '#ffa03a', '#f7822a', '#ff9232'][i % 7] : ['#ff9a2e', '#ffb12e', '#f58a20', '#ffa63a', '#ff8f2a', '#ffb83a'][i % 6];
  const grey = !swan && (i === 1 || i === 4) ? '#e6e8ee' : body;
  const root = G3(null); const bp = G3(root, [0, hb, 0]); const A = new Acc();
  const bz = (swan ? 0.42 : 0.38) * u;
  A.sph(grey, [0, 0, 0], [(swan ? 0.24 : 0.27) * u, by, bz]); A.sph(belly, [0, -0.06 * u, 0.1 * u], [0.22 * u, by * 0.8, bz * 0.7]);
  if (swan) { // arched wings (busk), pointed raised tail
    for (const s of [-1, 1]) { A.sph('#ffffff', [s * 0.17 * u, 0.12 * u, -0.06 * u], [0.1 * u, 0.15 * u, 0.3 * u], [0.2, s * 0.08, s * 0.15]); A.sph('#f1f6fb', [s * 0.19 * u, 0.2 * u, -0.1 * u], [0.06 * u, 0.1 * u, 0.24 * u], [0.25, 0, s * 0.2]); }
    A.sph('#ffffff', [0, 0.1 * u, -0.43 * u], [0.1 * u, 0.07 * u, 0.2 * u], [-0.3, 0, 0]);
  } else { A.sph('#f2f3f6', [0, 0.1 * u, -0.1 * u], [0.25 * u, 0.2 * u, 0.3 * u]); A.sph(grey, [0, 0.08 * u, -0.43 * u], [0.14 * u, 0.09 * u, 0.2 * u], [-0.35, 0, 0]); }
  const sc = SCARF[i % 6];
  if (!swan) { // knit scarf tail hanging on the chest with the red heart
    A.sph(sc[0], [0.1 * u, -0.02 * u, 0.4 * u], [0.06 * u, 0.2 * u, 0.025 * u], [0, 0, -0.1]); for (let q = 0; q < 4; q++) A.sph(q % 2 ? sc[1] : sc[0], [0.1 * u - 0.01 * u * q, (0.1 - q * 0.075) * u, 0.425 * u], [0.065 * u, 0.04 * u, 0.02 * u]); A.heart(RED, [0.1 * u, -0.16 * u, 0.44 * u], 0.04 * u);
    for (let q = -1; q <= 1; q++) A.cyl(sc[0], [0.1 * u + q * 0.03 * u, -0.26 * u, 0.4 * u], 0.008 * u, 0.06 * u);
  } else A.heart(RED, [0, -0.02 * u, 0.4 * u], 0.045 * u);
  const bodyM = A.mesh(); bp.add(bodyM);
  // neck bone: base at the front-top of the body; the chain of balls follows an S (swan) or a short curve (goose)
  const neck = G3(bp, [0, 0.12 * u, swan ? 0.3 * u : 0.3 * u]); const N = new Acc(); const nH = swan ? 0.6 * u : 0.46 * u; const seg = swan ? 10 : 6;
  const curve = (s) => swan ? [0, nH * s, sin(s * PI * 1.1) * 0.15 * u + s * s * 0.1 * u] : [0, nH * s, 0.12 * u * s + sin(s * PI) * 0.05 * u];
  { const nr = (s) => (swan ? 0.1 : 0.115) * u * (1 - s * 0.36); for (let q = 0; q < seg; q++) { const s0 = q / seg, s1 = (q + 1) / seg; const a = curve(s0), b2 = curve(s1); N.tube(grey, a, b2, nr(s0), nr(s1)); N.sph(grey, b2, nr(s1) * 0.96); } N.sph(grey, curve(0), nr(0) * 0.96); }
  const top = curve(1);
  if (!swan) { // knit scarf wound round the lower neck
    for (let q = 0; q < 3; q++) { const p = curve(0.1 + q * 0.11); N.tor(q % 2 ? sc[1] : sc[0], [p[0], p[1], p[2]], 0.115 * u, 0.04 * u, [PI / 2, 0, 0]); }
    for (let q = 0; q < 12; q++) { const a = q / 12 * TAU; const p = curve(0.21); N.sph(sc[q % 2], [p[0] + cos(a) * 0.12 * u, p[1] + (q % 2) * 0.03 * u, p[2] + sin(a) * 0.12 * u], 0.016 * u); }
  } else { // little bow tie at the throat
    const p = curve(0.12); for (const s of [-1, 1]) N.cone(BOWS[i % 7], [p[0] + s * 0.07 * u, p[1], p[2] + 0.1 * u], 0.065 * u, 0.12 * u, [0, 0, s * PI / 2]); N.sph(BOWS[i % 7], [p[0], p[1], p[2] + 0.1 * u], [0.04 * u, 0.04 * u, 0.04 * u]);
  }
  neck.add(N.mesh());
  const hr = (swan ? 0.165 : 0.185) * u; const head = G3(neck, [top[0], top[1] + hr * 0.45, top[2] + hr * 0.35]); const H = new Acc();
  H.sph(grey, [0, 0, 0], [hr, hr * 0.95, hr * 1.08]); for (const s of [-1, 1]) H.sph('#ff8f9c', [s * hr * 0.68, -hr * 0.2, hr * 0.62], [hr * 0.17, hr * 0.12, hr * 0.06], [0, s * 0.6, 0]);
  const bl = hr * (swan ? 1.05 : 0.8);
  H.cone(beakC, [0, -hr * 0.1, hr * 1.1 + bl * 0.12], hr * 0.4, bl, [PI / 2, 0, 0]); if (swan) { H.sph('#26262e', [0, -hr * 0.02, hr * 1.02], [hr * 0.3, hr * 0.2, hr * 0.14]); }
  head.add(H.mesh()); const eyes = eyeMesh(hr * 0.46, hr * 0.74, hr * 0.31, '#2a1a10'); eyes.position.set(0, hr * 0.2, 0); head.add(eyes);
  const tail = G3(bp, [0, 0.07 * u, -0.38 * u]);
  const wing = []; // goose wings (swan wings are part of the body)
  if (!swan) for (const s of [-1, 1]) { const w = G3(bp, [s * 0.3 * u, 0.1 * u, 0.0]); w.add(wingMesh(s, u * 1.2, grey, '#eceef2', '#d3d6df')); wing.push(w); }
  const leg = [], foot = [];
  if (!swan) for (const s of [-1, 1]) { const l = G3(bp, [s * 0.12 * u, L - hb, 0.02 * u]); const a = new Acc(); a.cyl(beakC, [0, -L / 2, 0], 0.03 * u, L); for (let k = -1; k <= 1; k++) a.sph(beakC, [k * 0.07 * u, -L + 0.006 * u, 0.1 * u], [0.04 * u, 0.012 * u, 0.12 * u], [0, k * 0.35, 0]); a.sph(beakC, [0, -L + 0.006 * u, 0.1 * u], [0.1 * u, 0.01 * u, 0.1 * u]); l.add(a.mesh()); leg.push(l); foot.push(G3(l, [0, -L, 0])); }
  const out = { kind, g, i, u, L, hb, root, bp, bodyM, neck, head, eyes, tail, wing, leg, foot, hr, stride: 0.22, st: newState(), seed: r(99), long: 1, swan, eggDrop: 0.075 * u / 0.5 };
  out.neckTop = [top[0], top[1], top[2]]; return out;
}

// ---------------------------------------------------------------- posing one bird from its state (plus the always-on life layer)
const GG = { f: 0, lift: 0 };
function gait2(d, k, S) { let ph = d / S + 0.5 * k; ph -= floor(ph); const A = 0.3 * S; if (ph < 0.6) { GG.f = A * (1 - ph / 0.3); GG.lift = 0; } else { const q = (ph - 0.6) / 0.4; GG.f = -A + 2 * A * smooth(q); GG.lift = sin(PI * q); } return GG; }
const blinkAt = (t, seed) => { const P = 3.1 + seed * 2.3; const l = fr((t + seed * 17.3) / P) * P; return l < 0.16 ? sin(PI * l / 0.16) : 0; };
function applyBird(b, st, t, A) {
  const R = b.root;
  if (!st.vis) { R.visible = false; R.position.set(0, -60, 0); return; }
  R.visible = true; const sy = st.sy * st.sc, sxz = st.sc / sqrt(st.sy);
  R.position.set(st.x, st.y + st.dy, st.z); R.rotation.set(0, st.yaw, st.roll, 'XYZ'); R.scale.set(sxz, sy, sxz);
  const quiet = st.still ? 0.25 : 1; const sd = b.seed;
  const br = sin(TAU * (t * 0.42 + sd)) * quiet;
  b.bodyM.scale.set(1 + 0.012 * br, 1 + 0.02 * br, 1 + 0.012 * br);
  b.bp.rotation.set(-st.pitch + 0.012 * sin(TAU * (t * 0.23 + sd * 3)) * A * quiet, 0, 0.02 * sin(TAU * (t * 0.17 + sd * 5)) * A * quiet);
  b.bp.position.y = b.hb - st.sit * (b.long && !b.swan ? 0.075 * b.u / 0.5 : 0.03) + st.bob;
  b.eyes.scale.y = 1 - 0.92 * blinkAt(t, sd) * (st.fly ? 0.3 : 1);
  // head and neck (idle glances belong to the timelines; here: limits)
  const hy = clamp(st.hy, -1.9, 1.9);
  b.neck.rotation.set(st.neck, 0, 0); b.head.rotation.set(st.hp, hy, st.hroll); b.head.position.z = (b.long ? b.neckTop[2] + b.hr * 0.3 : 0.12 * b.u) + st.hz;
  // wings
  if (b.wing.length) {
    const fold = -1.45, open = 0.2; const ang = fold + (open - fold) * st.wo + st.wamp * sin(TAU * st.flap) + st.stretch * 0.9;
    for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1; const w = b.wing[s]; w.rotation.z = sg * ang; w.rotation.y = -sg * 0.35 * st.wamp * cos(TAU * st.flap) * st.wo; }
  }
  b.tail.rotation.x = (b.kind === 'hen' ? 0 : -0.25) - st.tail; b.tail.rotation.z = st.wiggle * 0.25 * sin(TAU * t * 5.5);
  // legs
  if (b.leg.length) {
    for (let k = 0; k < 2; k++) {
      const l = b.leg[k]; let f = 0, lift = 0, kick = k ? st.kick1 : st.kick0;
      if (st.fly) { l.rotation.x = -1.15 * st.tuck + 0.6 * st.flare * (1 - st.tuck); l.scale.y = 1 - 0.5 * st.tuck; l.visible = true; continue; }
      if (st.sit > 0.01) { l.scale.y = max(0.05, 1 - st.sit * 0.95); l.rotation.x = 0; continue; }
      if (st.moving) { gait2(st.d, k, b.stride); f = GG.f; lift = GG.lift; }
      else if (st.rest < 0.6) { gait2(st.d, k, b.stride); const q = clamp((st.rest - 0.12 * k) / 0.3); f = GG.f * (1 - smooth(q)); lift = bump(q) * (abs(GG.f) > 0.002 ? 1 : 0); }
      const Lg = b.L + st.bob + (st.sit > 0 ? 0 : 0); const th = -atan(f / Lg); const lenK = Lg / b.L;
      if (kick > 0.001) { l.rotation.x = -1.25 * kick; l.scale.y = 1 - 0.25 * kick; } else { l.rotation.x = th; l.scale.y = lenK * (1 / cos(th)) * (1 - 0.5 * lift); }
      l.scale.y = max(0.05, l.scale.y); l.visible = true;
    }
  }
}

// ---------------------------------------------------------------- idle layer: gaze and glances (called by the timelines on standing birds)
const KV = { x: 0, z: 0 };
function idleGaze(b, st, t, A, welcomeTo) {
  const sd = b.seed; const kids = kidsAt(t); const dx = kids.p[0] - st.x, dz = kids.p[2] - st.z; const near = hypot(dx, dz) < 22;
  const wl = near ? smooth(0.5 + 0.8 * sin(TAU * (t / (9 + 6 * sd) + sd * 7))) * 0.7 : 0;
  const want = clamp(angDiff(st.yaw, atan2(dx, dz)), -1.25, 1.25);
  st.hy += (0.3 * sin(TAU * (t / (4.3 + 3 * sd) + sd * 3)) * A) + wl * want * min(1, A + 0.3);
  st.hp += 0.05 * sin(TAU * (t / (3.1 + 2 * sd) + sd * 5)) * A - 0.04 * wl;
  if (welcomeTo) { const w = welcomeTo.w; if (w > 0) { const wy = clamp(angDiff(st.yaw, atan2(welcomeTo.x - st.x, welcomeTo.z - st.z)), -1.45, 1.45); st.hy = st.hy * (1 - w) + wy * w; } }
}
const WEL = { x: 0, z: 0, w: 0 };
/** weight of the "welcome" glance (group k-1 turns its head to the newcomer group k during its first gift line, >= 0.8 s, soft in/out) */
function welcomeW(k, t) { const a = GIFT[k - 1][0] - 0.6, b = a + 2.6; return smooth(ramp(t, a, a + 0.45)) * (1 - smooth(ramp(t, b - 0.5, b))); }
function groupAmp(k, t, sung) { return sung === k ? 1 : t > 254 ? 0.7 : 0.4; }

// ---------------------------------------------------------------- group 1: the partridge
function groupPartridge() {
  const b = makeSmall('partridge', 1, 0); const M = MARKS[1][0]; const mk = M.p; const bird = b;
  const T = [4.4, 4.95, 5.5, 5.95, 6.4, 6.8, 7.1, 7.5];
  const Pp = [[-22, 9, 6], [-13, 7.4, 4.4], [-6.6, 6.0, 6.6], [-3.0, 5.0, 5.9], [0.4, 3.9, 8.6], [0.6, 3.0, 11.8], [-0.9, 2.3, 13.0], [mk[0], mk[1], mk[2]]];
  const path = new Path(Pp, T); const FT = flapTable(path, 4.4, 7.6); const v = [0, 0, 0];
  const yawIn = atan2(Pp[7][0] - Pp[6][0], Pp[7][2] - Pp[6][2]);
  const HAND = { toddler: null }; // CAST module (guarded dynamic import): childPose(name, t) -> { pos, head, handL, handR }
  let cast = null; const ready = import(/* @vite-ignore */ './TwelveCast.js').then((m) => { cast = m; }).catch(() => { cast = null; });
  const nanaHat = (t, out) => {
    if (cast && cast.childPose) { try { const p = cast.childPose('Nana', t); if (p && p.head) { out[0] = p.head[0]; out[1] = p.head[1] + 0.03; out[2] = p.head[2]; return out; } } catch (e) { /* fall through */ } }
    const rp = rideAt(RIDE_T1); out[0] = rp.p[0] + 0.1; out[1] = rp.p[1] + 1.12; out[2] = rp.p[2] + 0.0; return out;
  };
  const hp0 = [0, 0, 0], hp1 = [0, 0, 0], hp2 = [0, 0, 0], tmp = [0, 0, 0];
  const FL2 = { a: null }; void FL2;
  // V12: 3 hops down, glide into the cupped hands, back to the perch, then onto Nana's hat
  const hops = (u) => u; void hops;
  b.tl = (t, st, A) => {
    if (t < APPEAR[1]) return; st.vis = 1; st.amp = A;
    let x, y, z, yaw = M.h;
    const tLand = 7.5;
    const flightTo = (P0, P1, a, bb, arc, tt) => { const u = clamp((tt - a) / (bb - a)); const e = smooth(u); const e2 = u; void e2; return [lerp(P0[0], P1[0], e), lerp(P0[1], P1[1], e) + arc * 4 * u * (1 - u), lerp(P0[2], P1[2], e)]; };
    void flightTo;
    // state machine over the film: 0 entry flight, 1 perch (+gags), V12 hops/hands, return, ride perch, hat
    const tHat = 300.0; if (t >= 297.5) nanaHat(tHat, hp2);
    const hatFly = 1.8; const tHat0 = tHat - hatFly;
    st.sc = 1;
    if (t < tLand) { // flight in
      path.at(t, tmp); st.x = tmp[0]; st.y = tmp[1]; st.z = tmp[2]; pathVel(path, t, v); const sp = hypot(v[0], v[1], v[2]);
      st.fly = 1; st.wo = 1; st.wamp = 0.85; st.flap = phaseAt(FT, t); st.tuck = 1 - 0.4 * smooth(ramp(t, tLand - 0.9, tLand - 0.2)); st.tail = 0.25;
      const hv = hypot(v[0], v[2]); st.yaw = hv > 0.5 ? atan2(v[0], v[2]) : yawIn; if (t > tLand - 0.55) st.yaw = yawIn; st.pitch = clamp(atan2(v[1], max(0.5, hv)), -0.7, 0.7) * 0.8;
      const fl = smooth(ramp(t, tLand - 0.75, tLand - 0.1)); st.flare = fl; st.pitch = lerp(st.pitch, 0.85, fl); st.vspeed = sp;
      st.roll = clamp(-0.12 * angDiff(atan2(v[0], v[2]), yawIn) * (1 - fl), -0.6, 0.6);
      st.hp = -0.2 * (1 - fl); return;
    }
    // perched poses
    const tt = t - tLand; st.x = mk[0]; st.y = mk[1]; st.z = mk[2];
    // landing absorb, hop-turn from the approach heading to the mark heading, fluff
    const turn = smooth(ramp(t, 7.9, 8.5)); yaw = lerpAng(yawIn, M.h, turn);
    st.wo = 1 - smooth(ramp(t, tLand, tLand + 0.35)); st.wamp = 0.5 * st.wo; st.flap = phaseAt(FT, 7.6) + (t - tLand) * 4; st.flare = 0.4 * (1 - smooth(ramp(t, tLand, tLand + 0.3)));
    st.sy = 1 - 0.1 * bump((t - tLand) / 0.35) + 0.0; st.dy = 0.045 * bump((t - 7.9) / 0.3) * sin(PI * clamp((t - 7.9) / 0.3)) + 0.03 * bump((t - 8.15) / 0.3);
    st.moving = 0; st.rest = tt; st.yaw = yaw; st.pitch = 0;
    const sung = A;
    const v1 = PARTRIDGE_LINE[0];
    // verse gags: copy the newest friend (PLAN-B)
    for (let vv = 1; vv <= 12; vv++) {
      const ln = PARTRIDGE_LINE[vv - 1]; const a = ln[0], bb = ln[1]; if (t < a - 0.2 || t > bb + 0.3) continue; const g = t - a; const w = smooth(ramp(t, a - 0.1, a + 0.3)) * (1 - smooth(ramp(t, bb - 0.2, bb + 0.3))); const be = beatIndex(t);
      switch (vv) {
        case 1: if (t > 8.3) { const u = clamp((t - 8.7) / 0.9); st.sy *= 1 + 0.05 * bump(u); st.wiggle = bump(u); st.wo = max(st.wo, 0.25 * bump(u)); st.wamp = max(st.wamp, 0.35 * bump(u)); st.tail += 0.5 * bump(u); st.sc = 1 + 0.12 * bump(u); } break;
        case 2: { const dx = 0.4 - mk[0], dz = 8.45 - mk[2]; const want = angDiff(M.h, atan2(dx, dz)); st.hy += want * 0.85 * w; st.hp += -0.1 * w; st.hroll += 0.25 * w * sin(TAU * g / 1.4); break; }
        case 3: { const q = fr(be); st.hz += 0.03 * w * bump(q * 2) * (floor(be) % 2 ? 1 : 0.6); st.hp += 0.3 * w * bump(q); break; }
        case 4: { const q = fr(be * 2); st.hp += 0.45 * w * bump(q); st.dy += 0.012 * w * bump(q); break; }
        case 5: { const s = smooth(ramp(g, 0.6, 2.0)); st.yaw = M.h + TAU * s * w; st.dy += 0.03 * bump(ramp(g, 0.6, 2.0)); st.wamp += 0.2 * bump(ramp(g, 0.6, 2.0)); st.wo = max(st.wo, 0.5 * bump(ramp(g, 0.6, 2.0))); break; }
        case 6: { const s = smooth(ramp(g, 0.5, 1.1)) * (1 - smooth(ramp(g, 2.8, 3.3))); st.sit = max(st.sit, s); st.sy *= 1 - 0.05 * s; const lk = smooth(ramp(g, 1.4, 1.9)) * (1 - smooth(ramp(g, 2.5, 3.0))); st.hp += 0.55 * lk; st.hroll += 0.5 * lk * sin(TAU * g / 0.9); break; }
        case 7: { const s = smooth(ramp(g, 0.5, 1.2)) * (1 - smooth(ramp(g, 1.7, 2.4))); st.neck += 0.2 * s; st.hp += 0.55 * s; st.pitch -= 0.25 * s; break; }
        case 8: { const f = bump(ramp(g, 0.6, 1.0)) + bump(ramp(g, 1.1, 1.5)); st.tail += 0.7 * f; const nib = bump(ramp(g, 2.0, 3.2)); st.hp += 0.5 * nib * (0.6 + 0.4 * sin(TAU * g * 4)); st.hy += 0.5 * nib; break; }
        case 9: { const s = smooth(ramp(g, 0.6, 2.2)); st.yaw = M.h + TAU * s * w; st.wo = max(st.wo, 0.5 * bump(ramp(g, 0.6, 2.2))); st.wamp += 0.25 * bump(ramp(g, 0.6, 2.2)); st.dy += 0.025 * bump(ramp(g, 0.7, 2.1)); break; }
        case 10: { for (let h = 0; h < 3; h++) st.dy += 0.07 * bump(ramp(g, 1.0 + h * 1.0, 1.5 + h * 1.0)); st.wo = max(st.wo, 0.3 * w); st.wamp += 0.3 * bump(fr(g) ); break; }
        case 11: { const wv = sin(TAU * (g / (PERIOD * 2))); st.stretch = max(st.stretch, 0.45 * w * (0.5 + 0.5 * wv)); st.hy += 0.0; st.hp += -0.1 * w; const dr = atan2(0 - mk[0], -38 - mk[2]); st.hy += clamp(angDiff(M.h, dr), -1.4, 1.4) * 0.8 * w * smooth(ramp(g, 0, 1.5)); st.sy *= 1; break; }
        case 12: { const ta = bump(ramp(t, 286.8, 288.0)); st.stretch = max(st.stretch, 0.95 * ta); st.wo = max(st.wo, 0.6 * ta); st.tail += 0.6 * ta; st.sc = 1 + 0.1 * ta; st.hp -= 0.25 * ta; break; }
        default: break;
      }
      void v1; void sung;
    }
    // V12 (plan A): stays on the pear-tree perch, ta-da with wings out on 'tree' (~287.2); its only later flight is onto Nana's hat at 300.0
    if (t >= tHat0 - 0.5 && t < tHat0) { st.sy *= 1 - 0.1 * smooth(ramp(t, tHat0 - 0.5, tHat0)); st.yaw = lerpAng(M.h, atan2(hp2[0] - mk[0], hp2[2] - mk[2]), smooth(ramp(t, tHat0 - 0.6, tHat0 - 0.2))); }
    else if (t >= tHat0 && t < tHat) { // ~6 m flight, smooth landing on the hat
      const u = clamp((t - tHat0) / hatFly); const e = smooth(u); nanaHat(t, tmp); st.x = lerp(mk[0], tmp[0], e); st.z = lerp(mk[2], tmp[2], e); st.y = lerp(mk[1], tmp[1], e) + 0.5 * sin(PI * u) * (1 - u * 0.3);
      st.fly = 1; st.wo = 1; st.wamp = 0.85; st.flap = (t - tHat0) * 4.4; st.tuck = 0.6 * (1 - smooth(ramp(u, 0.6, 1))); st.yaw = atan2(tmp[0] - mk[0], tmp[2] - mk[2]);
      st.pitch = 0.25 * sin(PI * min(1, u * 1.4)) * (1 - u) + 0.6 * smooth(ramp(u, 0.75, 1)); st.flare = smooth(ramp(u, 0.65, 1)); st.sit = 0; st.vspeed = 0;
    } else if (t >= tHat) { // sits on Nana's hat (follows it)
      nanaHat(t, tmp); st.x = tmp[0]; st.y = tmp[1]; st.z = tmp[2]; st.yaw = 0; st.rest = t - tHat; st.sit = 0; st.wo = 1 - smooth(ramp(t, tHat, tHat + 0.35)); st.wamp = 0.5 * st.wo; st.flap = (t - tHat) * 4; st.sy *= 1 - 0.1 * bump((t - tHat) / 0.35);
    }
    idleGaze(b, st, t, A * 0.8, null);
    if (t > 7.6) { void 0; }
  };
  return { birds: [b], ready };
}

// ---------------------------------------------------------------- shared timeline helpers for flocks
/** a flock member's flight (a path), then touch-down; returns true when it handled the state */
function flightPose(path, FT, t, st, tLand, yawLand, opts = {}) {
  const v = _fv; path.at(t, _ft); st.x = _ft[0]; st.y = _ft[1]; st.z = _ft[2]; pathVel(path, t, v); const hv = hypot(v[0], v[2]); const sp = hypot(v[0], v[1], v[2]);
  st.fly = 1; st.wo = 1; st.wamp = opts.amp || 0.85; st.flap = phaseAt(FT, t) + (opts.ph || 0); st.vspeed = sp;
  const fl = smooth(ramp(t, tLand - 0.7, tLand - 0.08)); st.flare = fl; st.tuck = (opts.tuck ?? 1) * (1 - 0.6 * fl); st.tail = 0.25 + 0.3 * fl;
  st.yaw = hv > 0.6 ? atan2(v[0], v[2]) : yawLand; if (t > tLand - 0.5) st.yaw = yawLand; st.pitch = lerp(clamp(atan2(v[1], max(0.5, hv)), -0.7, 0.7) * 0.8, 0.8, fl);
  const dyaw = angDiff(st.yaw, yawLand); st.roll = clamp(-0.1 * dyaw * (1 - fl), -0.6, 0.6); st.hp = -0.2 * (1 - fl);
}
const _fv = [0, 0, 0], _ft = [0, 0, 0];
function afterLanding(st, t, tLand) { st.wo = 1 - smooth(ramp(t, tLand, tLand + 0.35)); st.wamp = 0.6 * st.wo; st.flap = (t - tLand) * 4.2; st.flare = 0.5 * (1 - smooth(ramp(t, tLand, tLand + 0.3))); st.sy *= 1 - 0.1 * bump((t - tLand) / 0.35); st.rest = t - tLand; }

// ---------------------------------------------------------------- group 2: two turtle doves, side by side
function groupDoves() {
  const birds = [makeSmall('dove', 2, 0, 1.12), makeSmall('dove', 2, 1, 0.94)]; const land = ENTER[2].land;
  const base = [[14, 9, -4], [9.5, 6.4, 0.8], [5.0, 4.4, 7.0], [2.4, 3.1, 12.4], [0.7, 2.2, 11.3]];
  birds.forEach((b, j) => {
    const M = MARKS[2][j]; const mk = M.p; const T0 = 13.4; const tl = land[j]; const sx = j ? 1 : -1;
    const Tt = [T0, T0 + (tl - T0) * 0.32, T0 + (tl - T0) * 0.62, T0 + (tl - T0) * 0.8, tl - 0.22, tl];
    const P = base.map((p, q) => [p[0] + sx * 0.15 * (1 - q * 0.0), p[1] + (j ? 0.04 : 0), p[2] + (q < 3 ? 0 : 0)]); // side by side .30 m apart
    P.push([mk[0], mk[1], mk[2]]); P[4] = [mk[0] + (j ? 0.1 : -0.1), mk[1] + 0.55, mk[2] + 1.4];
    // lateral offset: perpendicular to the first legs of the flight (x,z shift), shrinking to the ledge
    for (let q = 0; q < 4; q++) { P[q][0] += sx * 0.1 * (1 - q * 0.2); P[q][2] -= sx * 0.14 * (1 - q * 0.2); }
    const path = new Path(P, Tt); const FT = flapTable(path, T0, tl + 0.1);
    const yawLand = atan2(mk[0] - P[4][0], mk[2] - P[4][2]); const faceS = M.h;
    b.tl = (t, st, A) => {
      if (t < APPEAR[2]) return; st.vis = 1; st.amp = A;
      if (t < tl) { flightPose(path, FT, t, st, tl, yawLand, { ph: 0 }); return; }
      st.x = mk[0]; st.y = mk[1]; st.z = mk[2]; afterLanding(st, t, tl); st.moving = 0;
      st.yaw = lerpAng(yawLand, faceS, smooth(ramp(t, tl + 0.45, tl + 1.05))); st.dy = 0.03 * bump((t - tl - 0.45) / 0.3) + 0.02 * bump((t - tl - 0.8) / 0.3);
      const e = evState(2, j, t); st.sy *= popSy(e);
      // heart: heads lean together on beat 1 of each bar; pop signature = wing flutter + lean
      const bi = beatIndex(t); const bar = fr(bi / 4); const lean = bump(bar * 4 / 1.6) * (bar < 0.4 ? 1 : 0) * A; const toward = j ? -1 : 1;
      st.hy += toward * 0.5 * lean * (t > 20 ? 1 : 0); st.hroll += toward * -0.45 * lean; st.hp += 0.1 * lean;
      if (e.type) { const w = bump(e.tau / 0.8) * e.amp; st.wo = max(st.wo, 0.5 * w); st.wamp = max(st.wamp, 0.4 * w); st.flap = e.tau * 5; st.hy += toward * 0.5 * w; st.hroll -= toward * 0.4 * w; st.dy += 0.03 * bump(e.tau / 0.3); }
      if (t < land[1] + 0.2 && j === 0 && t > tl + 1.1) { st.hy += 0.4 * sin(TAU * (t - tl) / 2.2) * 0; }
      const wlc = welcomeW(3, t); if (wlc > 0) { WEL.x = 5.3; WEL.z = 11.4; WEL.w = wlc; } else WEL.w = 0;
      idleGaze(b, st, t, A, WEL.w > 0 ? WEL : null);
    };
  });
  return { birds };
}

// ---------------------------------------------------------------- group 3: three French hens (run-waddle in, head holds and snaps, can-can)
function groupHens() {
  const birds = [makeSmall('hen', 3, 0, 0.97), makeSmall('hen', 3, 1, 1.07), makeSmall('hen', 3, 2, 0.9)];
  const E = [0.2 / hypot(0.2, 1), 0, 1 / hypot(0.2, 1)]; const t0 = ENTER[3].t0; const tS = ENTER[3].settle;
  birds.forEach((b, j) => {
    const M = MARKS[3][j]; const mk = M.p; const ta = t0 + 0.12 * j, tb = tS - 0.1 * (2 - j); const S = [mk[0] + 4.2 * E[0], 0, mk[2] + 4.2 * E[2]]; const dir = atan2(mk[0] - S[0], mk[2] - S[2]);
    b.stride = 0.24; const dTot = 4.2;
    b.tl = (t, st, A) => {
      if (t < APPEAR[3]) return; st.vis = 1; st.amp = A;
      const tau = (t - ta) / (tb - ta); const u = trap(tau, 0.1, 0.16); const s = u * dTot; const gx = lerp(S[0], mk[0], u), gz = lerp(S[2], mk[2], u);
      st.x = gx; st.z = gz; st.y = groundY(gx, gz); st.d = s + j * 0.07; const turn = smooth(ramp(t, tb - 0.9, tb - 0.05));
      st.yaw = lerpAng(dir, M.h, turn); const mv = t < tb - 0.02 && t > ta;
      st.moving = mv ? 1 : 0; st.rest = max(0, t - tb); const spd = mv ? dTot * (u - trap(clamp(tau - 0.01), 0.1, 0.16)) / (0.01 * (tb - ta)) : 0;
      if (mv) { st.wo = 0.55; st.wamp = 0.18; st.flap = (t * 3.3 + j * 0.3); st.roll = 0.09 * sin(PI * 2 * st.d / (b.stride)); st.bob = 0.012 * abs(sin(PI * st.d / b.stride)); st.hp = 0.12; st.hz = 0.012 * sin(TAU * st.d / b.stride); st.tail = 0.2; }
      else { st.wo = 0.55 * (1 - smooth(ramp(t, tb, tb + 0.5))); st.wamp = 0.18 * st.wo; st.flap = t * 3.3 + j * 0.3; }
      void spd;
      if (t >= tb) {
        const e = evState(3, j, t); st.sy *= popSy(e);
        // loop: head holds then snaps forward on the beat; side shuffle .08 on a 4-beat bar; can-can in verses >= 6 on the hens' own lines, tier 3 everywhere
        const bi = beatIndex(t) + j * 0.12; const q = fr(bi); const snap = smooth(ramp(q, 0.0, 0.12)) * (1 - smooth(ramp(q, 0.35, 0.8)));
        st.hz += 0.025 * snap * A; st.hp += 0.2 * snap * A - 0.05 * A; st.neck += 0.1 * snap * A;
        st.x += 0.04 * sin(TAU * bi / 8) * (A > 0.9 ? 1 : 0.4) * 0; // side shuffle kept tiny (planted feet)
        const row = LINES.find((l) => l[2] === 3 && t >= l[0] - 0.1 && t < l[1] + 0.1);
        const can = (t > ORD[5] && (row || t > 254)) || (row && row[0] > 80 && e.type) ? 1 : 0;
        const canW = t > 78 && row ? smooth(ramp(t, row[0], row[0] + 0.3)) * (1 - smooth(ramp(t, row[1] - 0.2, row[1] + 0.1))) : (t > 254 && t < 287 ? 1 : 0);
        if (canW > 0.01 || (e.type && e.tau < 1.3 && t > 28.5)) { const w = max(canW, e.type ? bump(e.tau / 1.3) * 0.7 : 0); const beatq = fr(bi / 1); const kk = floor(bi + j) % 2; const kc = bump(fr(bi) * 1.0) * w; if (kk) st.kick0 = kc; else st.kick1 = kc; st.roll += (kk ? 1 : -1) * 0.1 * kc; st.wo = max(st.wo, 0.55 * w); st.wamp = max(st.wamp, 0.22 * w); st.flap = bi * 1.0; st.hp += 0.2 * w; void beatq; }
        void can;
        const wlc = welcomeW(4, t); if (wlc > 0) { WEL.x = 5.6; WEL.z = 6.8; WEL.w = wlc; } else WEL.w = 0;
        idleGaze(b, st, t, A * 0.7, WEL.w > 0 ? WEL : null);
      } else idleGaze(b, st, t, 0.2, null);
    };
  });
  return { birds };
}

// ---------------------------------------------------------------- group 4: four colly birds (fly single file, land one per beat on the table edge, xylophone head lifts)
function groupColly() {
  const birds = [0, 1, 2, 3].map((i) => makeSmall('colly', 4, i, [1.0, 0.92, 1.08, 0.96][i])); const land = ENTER[4].land; const T0 = ENTER[4].t0;
  const mk0 = MARKS[4][0].p; const lead = [[16, 9, -2], [12.2, 7.2, 1.6], [8.8, 4.6, 4.2], [6.8, 2.8, 5.6], [5.9, 1.6, 6.5], [mk0[0], mk0[1], mk0[2]]];
  const Tl = [T0, T0 + 0.9, T0 + 1.8, T0 + 2.5, T0 + 2.85, land[0]];
  const leadPath = new Path(lead, Tl); const FT = flapTable(leadPath, T0 - 2.4, land[3] + 0.2);
  birds.forEach((b, j) => {
    const M = MARKS[4][j]; const mk = M.p; const dly = land[j] - land[0]; // single file: the same path, delayed one beat each
    const P = lead.map((p, q) => (q < 5 ? [p[0] + 0.0, p[1] + 0.05 * j * 0, p[2]] : [mk[0], mk[1], mk[2]])); P[4] = [mk[0] + 0.7 + 0.0, mk[1] + 0.8 + 0.0, mk[2] - 0.6 + 0.0];
    P[3] = [lerp(lead[3][0], mk[0], 0.0), lead[3][1], lead[3][2]];
    const path = new Path(P, Tl.map((x) => x + dly)); const fT = flapTable(path, T0 - 2.4 + dly, land[3] + 0.2); void FT;
    const yawLand = atan2(mk[0] - P[4][0], mk[2] - P[4][2]); const tl = land[j];
    b.tl = (t, st, A) => {
      if (t < APPEAR[4]) return; st.vis = 1; st.amp = A;
      if (t < tl) { flightPose(path, fT, t, st, tl, yawLand, { amp: 0.85 }); return; }
      st.x = mk[0]; st.y = mk[1]; st.z = mk[2]; afterLanding(st, t, tl); st.moving = 0; st.yaw = lerpAng(yawLand, M.h, smooth(ramp(t, tl + 0.3, tl + 0.8)));
      const e = evState(4, j, t); st.sy *= popSy(e);
      // xylophone head lifts: one bird per beat along the row, plus two-foot hops .05 on pops
      const bi = beatIndex(t); const slot = floor(bi + 4000) % 4; const q = fr(bi); const lift = (slot === j ? bump(q * 1.6) : 0) * A;
      st.hp += -0.5 * lift; st.hz += -0.015 * lift; st.stretch = 0; st.dy += 0.012 * lift;
      if (e.type) { const w = bump(e.tau / 0.7) * e.amp; st.dy += 0.05 * bump(e.tau / 0.5) * e.amp; st.hp += -0.35 * w; st.wo = max(st.wo, 0.4 * w); st.wamp = max(st.wamp, 0.3 * w); st.flap = e.tau * 5; }
      const wlc = welcomeW(5, t); if (wlc > 0) { WEL.x = 0.4; WEL.z = 1.6; WEL.w = wlc; } else WEL.w = 0;
      idleGaze(b, st, t, A * 0.7, WEL.w > 0 ? WEL : null);
    };
  });
  return { birds };
}

// ---------------------------------------------------------------- group 6: six geese (V-flight, touch-down, waddle to the nests, day-6 rise reveals ONE egg under each)
function groupGeese() {
  const birds = [0, 1, 2, 3, 4, 5].map((i) => makeLong('goose', 6, i)); const land = ENTER[6].land; const T0 = ENTER[6].t0; const settle = ENTER[6].settle;
  const eggs = [];
  const dir = [1, 0, 0.3]; const dn = hypot(dir[0], dir[2]); const fwd = [dir[0] / dn, 0, dir[2] / dn]; const lat = [-fwd[2], 0, fwd[0]];
  birds.forEach((b, j) => {
    const M = MARKS[6][j]; const mk = M.p; const tl = land[0] + (land[1] - land[0]) * j / 5; const tw = settle - 0.5 - j * 0.0; // arrival on the nest, then sit
    const V = (j - 2.5); const back = abs(V) * 1.3; const side = V * 1.15;
    const T = [T0, T0 + 1.0, T0 + 2.0, tl - 0.35, tl]; const tdn = [mk[0] - 0.45, groundY(mk[0] - 0.45, mk[2] + 0.55), mk[2] + 0.55];
    const P0 = [-28 - fwd[0] * back + lat[0] * side, 11, -10 - fwd[2] * back + lat[2] * side];
    const P1 = [-19 - fwd[0] * back * 0.6 + lat[0] * side * 0.8, 9.2, -8 - fwd[2] * back * 0.6 + lat[2] * side * 0.8];
    const P2 = [-13 - fwd[0] * back * 0.2 + lat[0] * side * 0.4, 6.2, -5.6];
    const P3 = [tdn[0] - 1.9, tdn[1] + 0.9, tdn[2] - 0.1 + 0.0]; const path = new Path([P0, P1, P2, P3, tdn], T); const FT = flapTable(path, T0, tl + 0.1);
    const yawLand = atan2(tdn[0] - P3[0], tdn[2] - P3[2]);
    // the egg: made under the goose, hidden by the body; visible only once the goose sits on it
    const eg = new Acc(); eg.sph('#fff6e2', [0, 0, 0], [0.065, 0.082, 0.065]); eg.sph('#f2cdd6', [0.02, 0.03, 0.045], [0.012, 0.012, 0.01]); eg.sph('#cfe8f2', [-0.025, -0.01, 0.045], [0.011, 0.011, 0.01]);
    const em = eg.mesh(); em.position.set(mk[0] + sin(M.h) * 0.05, mk[1] - 0.005, mk[2] + cos(M.h) * 0.05); em.rotation.set(0.1 * (j - 2), j, 0.2); em.visible = false; eggs.push(em);
    const rise = 79.0 + 0.45 * j; // day 6: rise in turn, left to right
    const sitDone = tw + 0.5;
    b.tl = (t, st, A) => {
      if (t < APPEAR[6]) return; st.vis = 1; st.amp = A; st.sc = 1;
      if (t < tl) { flightPose(path, FT, t, st, tl, yawLand, { amp: 0.9 }); return; }
      // touch-down run-out then waddle to the nest (distance-driven gait: planted feet), step up onto the nest, turn to SSE
      const dist = hypot(mk[0] - tdn[0], mk[2] - tdn[2]); const tau = (t - tl) / (tw - tl); const u = trap(tau, 0.0001, 0.45); const x = lerp(tdn[0], mk[0], u), z = lerp(tdn[2], mk[2], u);
      st.x = x; st.z = z; const up = smooth(ramp(u, 0.55, 0.95)); st.y = lerp(groundY(x, z), mk[1], up); st.d = u * dist; const mv = t < tw && t >= tl;
      st.moving = mv ? 1 : 0; st.rest = max(0, t - tw); const wlkYaw = atan2(mk[0] - tdn[0], mk[2] - tdn[2]);
      st.yaw = lerpAng(lerpAng(yawLand, wlkYaw, smooth(ramp(t, tl, tl + 0.3))), M.h, smooth(ramp(t, tw - 0.45, tw)));
      if (mv) { st.roll = 0.14 * sin(PI * st.d / b.stride) * smooth(ramp(t, tl + 0.2, tl + 0.5)); st.wo = 0.3; st.wamp = 0.12; st.flap = t * 3; st.hp = 0.08; st.bob = 0.008 * abs(sin(PI * st.d / b.stride)); }
      if (t < tl + 0.45) { st.wo = max(st.wo, 1 - smooth(ramp(t, tl, tl + 0.4))); st.wamp = 0.5 * st.wo; st.flap = (t - tl) * 4; st.sy *= 1 - 0.08 * bump((t - tl) / 0.3); }
      // sit on the nest, rise in turn on day 6, sit again (one egg shows while standing)
      const sitIn = smooth(ramp(t, tw, tw + 0.5)); const riseU = smooth(ramp(t, rise, rise + 0.35)) * (1 - smooth(ramp(t, rise + 1.5, rise + 1.9)));
      st.sit = max(0, sitIn - riseU) * 1; if (t < tw) st.sit = 0; st.bob += 0.05 * riseU; st.x -= sin(M.h) * 0.1 * riseU; st.z -= cos(M.h) * 0.1 * riseU; st.pitch += 0.14 * riseU;
      // later verses: sit with a wiggle on every pop; stand briefly on the tier-3 burst
      const e = evState(6, j, t); st.sy *= popSy(e); const sitBase = st.sit;
      if (e.type && t > tw + 0.6 && e.type !== 1) { const w = bump(e.tau / 0.8) * e.amp; st.wiggle = w; st.roll += 0.08 * w * sin(TAU * e.tau * 3.0); st.sit = max(0, sitBase - 0.5 * bump(e.tau / 0.6)); }
      if (e.type === 1) { st.wiggle = bump(e.tau / 0.9); st.roll += 0.08 * st.wiggle * sin(TAU * e.tau * 3.0); }
      st.wo = max(st.wo, 0.0); st.rest = max(0, t - tw);
      const vis = t >= sitDone - 0.05 ? 1 : 0; eggs[j].visible = !!vis;
      st.neck += 0.05 * sin(TAU * (t * 0.3 + b.seed)) * 0; st.hp += 0.1 * (1 - st.sit);
      const wlc = welcomeW(7, t); if (wlc > 0) { WEL.x = 7; WEL.z = -8.8; WEL.w = wlc; } else WEL.w = 0;
      idleGaze(b, st, t, A * 0.6 * (st.sit > 0.5 ? 0.5 : 1), t > tw ? (WEL.w > 0 ? WEL : null) : null);
    };
  });
  return { birds, eggs };
}

/** swim along a polyline, hidden far up the stream; the visible part (from t0) is a slow cruise (<= 0.55 m/s) and a soft stop at the slot */
class SwanPath {
  constructor(P, t0, te, V = 0.55) { this.P = P; this.t0 = t0; this.te = te; this.cum = [0]; for (let q = P.length - 1; q > 0; q--) this.cum.push(this.cum[this.cum.length - 1] + hypot(P[q][0] - P[q - 1][0], P[q][2] - P[q - 1][2])); this.Tt = te - t0; this.Tc = this.Tt * 0.66; this.Td = this.Tt - this.Tc; this.V = V; this.Rv = this.V * this.Tc + 0.5 * this.V * this.Td; }
  rem(t) { const k = t - this.t0; if (k <= 0) return this.Rv - this.V * k; if (k < this.Tc) return this.Rv - this.V * k; if (t >= this.te) return 0; const r = this.te - t; return 0.5 * this.V * r * r / this.Td; }
  atR(R, o) { const n = this.P.length; let i = 0; while (i < this.cum.length - 2 && R > this.cum[i + 1]) i++; const a = this.P[n - 1 - i], b = this.P[n - 2 - i]; const u = clamp((R - this.cum[i]) / max(1e-6, this.cum[i + 1] - this.cum[i]), 0, 1.0); o[0] = lerp(a[0], b[0], u); o[1] = a[1]; o[2] = lerp(a[2], b[2], u); return o; }
  at(t, o) { return this.atR(this.rem(t), o); }
  visibleFrom() { return this.atR(this.rem(this.t0), [0, 0, 0]); }
}
// ---------------------------------------------------------------- group 7: seven swans (single file down the stream into the pond, settle in the arc, neck-dip wave)
function groupSwans() {
  const birds = [0, 1, 2, 3, 4, 5, 6].map((i) => makeLong('swan', 7, i)); const settle = ENTER[7].settle;
  const W = POND.water; const paths = [], FTs = []; void FTs; const MOUTH = [12.5, W, -9.0], SWV = 0.88;
  birds.forEach((b, j) => {
    const M = MARKS[7][j]; const mk = M.p; const xs = 12 + j; const zs = -9.4 - 0.0035 * j * 0;
    // single file: the stream first, then the pond; every swan turns off at its own slot, the first goes farthest
    const en = [10.9, W, -8.95]; const ti = 99.36 + 0.25 * j; const mid = [lerp(en[0], mk[0], 0.62), W, lerp(en[2], mk[2], 0.62) - 0.05];
    const P = [MOUTH, en, mid, [mk[0], W, mk[2]]]; let L = 0; for (let q = 1; q < P.length; q++) L += hypot(P[q][0] - P[q - 1][0], P[q][2] - P[q - 1][2]);
    const Vj = Math.min(2.4, L / (0.83 * (102.4 - ti))); const sp = new SwanPath(P, ti, ti + L / (Vj * 0.83), Vj); sp.tIn = ti; sp.tEnd = ti + L / (Vj * 0.83); paths.push(sp); b.tIn = ti; b.tSet = sp.tEnd;

    b.bp.position.y = b.hb; b.tl = (t, st, A) => {
      if (t < b.tIn) return; st.vis = 1; st.amp = A; st.sc = 1; const path = paths[j];
      path.at(t, _ft); st.x = _ft[0]; st.z = _ft[2]; pathVel(path, t, _fv); const sp = hypot(_fv[0], _fv[2]); st.vspeed = sp;
      const bob = 0.006 * sin(TAU * (t * 0.31 + b.seed)) + 0.005 * sin(TAU * (t * 0.53 + b.seed * 3)); st.y = W + bob; st.moving = 0; st.rest = 99;
      const moving = t < b.tSet + 0.2;
      const hv = sp; const headingMove = hv > 0.15 ? atan2(_fv[0], _fv[2]) : -PI / 2;
      const tf = smooth(ramp(t, b.tSet - 1.2, b.tSet + 0.6)); st.yaw = lerpAng(headingMove, M.h, tf);
      // gliding swim: neck lean forward with speed, ripples are drawn by the module
      st.pitch = 0.0 + 0.03 * min(1.5, sp); st.hp = 0.05; st.neck = 0.08 * min(1, sp / 1.2); st.roll = 0.03 * sin(TAU * (t * 0.2 + b.seed));
      if (t > b.tSet) { st.x += 0.012 * sin(TAU * (t * 0.11 + b.seed)); st.z += 0.012 * sin(TAU * (t * 0.09 + b.seed * 2)); }
      st.still = 0;
      // neck-dip wave in turn
      const e = evState(7, j, t); st.sy *= popSy(e);
      if (e.type) { const dip = bump(e.tau / 1.1) * e.amp; st.neck += 0.95 * dip; st.hp += 0.5 * dip; st.pitch += 0.05 * dip; st.dy -= 0.01 * dip; }
      if (t > b.tSet) { const lk = bump(fr((t + b.seed * 30) / 14) * 1.0); st.neck += 0.1 * lk * (1 - 0.0); }
      void moving;
      idleGaze(b, st, t, A * 0.5, null);
    };
  });
  return { birds, paths };
}

// ---------------------------------------------------------------- group 5: five gold rings (hoops: rotation = distance / radius, no slip)
const RING_R = 0.19, RING_T = 0.035;
function groupRings() {
  const rings = []; const root = new THREE.Group(); const gems = ['#ff4f6e', '#4fa8ff', '#5fe08a', '#ffffff', '#c28bff'];
  const sparkG = (() => { const a = new THREE.OctahedronGeometry(1, 0); a.scale(1, 0.16, 0.16); const b = new THREE.OctahedronGeometry(1, 0); b.scale(0.16, 1, 0.16); return mergeGeometries([a, b]); })(); const sparkM = new THREE.MeshBasicMaterial({ color: '#fffbe0', transparent: true, opacity: 0.95, depthWrite: false });
  const click = ENTER[5].click; const t0 = 57.86; const RES = 1.21; // the wobble dies over 2 beats
  for (let j = 0; j < 5; j++) {
    const r = (k) => hash(500, j, k); const R = RING_R * (0.97 + 0.06 * r(1)); const tube = RING_T * (0.95 + 0.14 * r(2)); const Ro = R + tube;
    const mat = new THREE.MeshStandardMaterial({ color: '#ffc928', metalness: 0.5, roughness: 0.28, emissive: '#7a5200', emissiveIntensity: 0.25 });
    const pivot = new THREE.Group(); const lean = new THREE.Group(); pivot.add(lean); const spin = new THREE.Group(); spin.position.y = Ro; lean.add(spin);
    const band = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 14, 40), mat); band.castShadow = true; band.receiveShadow = true; spin.add(band);
    const studs = new Acc(); const ns = 6 + (j % 3) * 2; for (let q = 0; q < ns; q++) { const a = q / ns * TAU; studs.sph(q % 2 ? '#fff0b0' : '#ffe27a', [cos(a) * R, sin(a) * R, 0], [tube * 0.78, tube * 0.78, tube * 1.0]); }
    studs.sph(gems[j], [0, R + tube * 0.5, 0], [tube * 1.7, tube * 2.1, tube * 1.4]); studs.sph('#ffffff', [-tube * 0.5, R + tube * 1.0, tube * 0.8], [tube * 0.4, tube * 0.4, tube * 0.3]);
    studs.heart(RED, [0, -R, tube * 0.9], tube * 0.9);
    const sm = studs.mesh(); spin.add(sm);
    const spark = []; for (let q = 0; q < 3; q++) { const m = new THREE.Mesh(sparkG, sparkM); m.scale.set(0.001, 0.001, 0.001); m.visible = false; spin.add(m); spark.push(m); }
    root.add(pivot); const mk = MARKS[5][j].p; const slotX = mk[0]; const gy = (x) => groundY(x, 1.6);
    const te = click[j] - RES; const roll = 0.3, decel = min(1.5, 0.45 * (te - t0)); // s
    const xs = 2.75 + 0.5 * j; // start just beyond the east end of the stand, in file (later rings further east)
    const surf = (x) => { if (x >= 2.4) return gy(x); if (x > 1.6) return gy(2.4) + 0.35 * (2.4 - x) / 0.8; return 0.22 + 0.35; };
    const trapx = (t) => { const tau = clamp((t - t0) / (te - t0)); return trap(tau, roll / (te - t0), decel / (te - t0)); };
    rings.push({ pivot, lean, spin, mat, spark, R, Ro, tube, slotX, xs, te, surf, trapx, j, mk });
  }
  const upd = (t, camera, A) => {
    for (const r of rings) {
      const j = r.j; const v = t >= t0 && r.pivot; r.pivot.visible = !!v; if (!v) { r.pivot.position.set(0, -60, 0); continue; }
      const u = r.trapx(t); const x = lerp(r.xs, r.slotX, u); const dist = r.xs - x; // metres rolled (west)
      const slope = (r.surf(x + 0.01) - r.surf(x - 0.01)) / 0.02; const arc = sqrt(1 + slope * slope);
      const dEff = (t < r.te ? dist : r.xs - r.slotX); // path length along the ground: rotation = distance / radius (slope: arc length)
      // arc length rolled on the ramp is longer than the x distance; integrate cheaply: ramp 0.8 m of x rises .35
      let pathLen = dEff; if (dEff > 0) { const xr = lerp(r.xs, r.slotX, u); const a0 = 2.4, a1 = 1.6; const xin = max(0, min(r.xs, a0) - max(xr, a1)); pathLen = dEff + xin * (sqrt(1 + (0.35 / 0.8) ** 2) - 1); }
      const sunk = smooth(ramp(t, r.te - 0.0, r.te + 0.05)) * 0.0 + smooth(ramp(x, 1.6 - 0.001, 1.6 - 0.0001)) * 0; void sunk;
      const clickU = smooth(ramp(t, click[j] - 0.12, click[j] + 0.05)); const settled = smooth(ramp(t, click[j], click[j] + 0.25));
      const cy = r.surf(x) - r.tube * clickU * (x <= 1.6 ? 1 : 0);
      r.pivot.position.set(x, cy, 1.6); r.pivot.rotation.set(0, 0, 0);
      // lean (wobble) about the travel axis: small while rolling, a coin-settle after the stop, dying over 2 beats
      const wob = t < r.te ? 0.035 * sin(TAU * pathLen / 0.9) * (1 - 0.3 * smooth(ramp(t, r.te - 1.5, r.te))) : 0.16 * exp(-3.6 * (t - r.te) / RES) * sin(TAU * 2.6 * (t - r.te));
      r.lean.rotation.x = (t < click[j] ? wob : 0) * 1;
      if (t >= click[j]) r.lean.rotation.x = 0;
      // slip-free rolling: spin about the ring axis (z). west-moving => +z rotation
      let ang = pathLen / r.Ro; let extra = 0;
      if (t > click[j]) { // slow spin 1 turn / 8 beats, pop lift + half turn + flash on every pop
        const e = evState(5, j, t); const slow = (t - click[j]) / (8 * PERIOD) * TAU; extra = slow; for (const ev of EV[5]) { const te = ev.t0 + (ev.off ? ev.off[j] : 0); if (te > click[j] + 0.1 && ev.type !== 3) extra += PI * smooth(ramp(t - te, 0, 0.5)); }
        if (e.type) { const w = bump(e.tau / 0.5); r.pivot.position.y += 0.06 * w * e.amp * (e.tau < 0.5 ? 1 : 0); r.mat.emissiveIntensity = 0.25 + 1.2 * w; }
        else r.mat.emissiveIntensity = 0.25;
        // "fiiive" shine wave along the five rings in half-beat steps
        for (const f of FIVE_SHINE) { const tt = t - (f + j * PERIOD / 2); if (tt > 0 && tt < 0.9) { const w = bump(tt / 0.9); r.mat.emissiveIntensity = max(r.mat.emissiveIntensity, 0.25 + 1.6 * w); r.spin.rotation.z += 0; extra += 0.0; } }
      } else r.mat.emissiveIntensity = 0.25;
      r.spin.rotation.z = ang + extra;
      // the click: a small bright flash on the slot
      const ck = t - click[j];
      const shine = (() => { let s = 0; if (ck > 0 && ck < 0.6) s = bump(ck / 0.6); for (const f of FIVE_SHINE) { const tt = t - (f + j * PERIOD / 2); if (tt > 0 && tt < 0.9) s = max(s, bump(tt / 0.9)); } const e = t > click[j] ? evState(5, j, t) : null; if (e && e.type) s = max(s, bump(e.tau / 0.6)); return s; })();
      for (let q = 0; q < 3; q++) { const sp = r.spark[q]; const on = shine > 0.02; sp.visible = on; if (!on) continue; const a = q * 2.1 + t * 0.8; const rr = r.R * (q === 0 ? 1.0 : 0.82); const sz = (0.035 + 0.04 * (q === 0 ? 1 : 0.6)) * shine * (0.8 + 0.2 * sin(t * 20 + q)); sp.position.set(-sin(a) * rr * 0.0 + cos(a + 1.0) * rr, sin(a + 1.0) * rr, r.tube * 1.5); sp.scale.set(sz, sz, sz); sp.rotation.z = a - r.spin.rotation.z; }
    }
  };
  return { rings, root, upd };
}

// ---------------------------------------------------------------- the eight cows
const COW_LIFT_W = [155.98, 187.97, 224.8, 262.23];
function cowLift(i, t) { // 0..1 head lift; events: day-8 milking in turn, later maid lines, outro count-up
  let v = 0; const w1 = 127.0 + PERIOD * 0.5 * i; v = max(v, bump((t - w1) / 1.4));
  for (const W of COW_LIFT_W) v = max(v, bump((t - (W + 0.15 * i)) / 1.0) * 0.8);
  v = max(v, bump((t - (beat(round(beatIndex(293.6)) + 7) + 0.08 * i)) / 1.0) * 0.9); v = max(v, bump((t - (301.47 + 0.05 * i)) / 1.2));
  return v;
}
const strokeAmt = (t) => bump((t - 127.3) / 1.9); // Juno strokes the east-end cow's nose (cow 7): head comes down to her hand
const COW_S = 0.84, COW_NECK = [0, 0.66, 0.5], COW_HEAD = [0, 0.04, 0.27];
function cowKin(i, t, o) {
  const m = MARKS[8][i].cow; const gy = groundY(m[0], m[2]); const sc = COW_S * (0.95 + 0.1 * hash(800, i, 1)); const lift = cowLift(i, t); const st = i === 7 ? strokeAmt(t) : 0;
  const th = 0.16 - 0.78 * lift + 0.3 * st + 0.04 * sin(TAU * (t * 0.25 + hash(800, i, 2))) * (1 - lift); const ps = (i === 7 ? 0.55 * st : 0) + 0.18 * (lift > 0.2 ? sin(TAU * t * 0.5 + i) * 0.3 : 0);
  o.x = m[0]; o.y = gy; o.z = m[2]; o.sc = sc; o.th = th; o.ps = ps; o.lift = lift; return o;
}
const _ck = {};
const _rx = (x, y, z, th) => [x, y * cos(th) - z * sin(th), y * sin(th) + z * cos(th)];
const _ry = (x, y, z, ps) => [x * cos(ps) + z * sin(ps), y, -x * sin(ps) + z * cos(ps)];
/** world contact points of cow i at time t (the CROWD maids stroke the udder, Juno strokes the nose) */
export function cowPose(i, t) {
  const o = cowKin(i, t, {}); const s = o.sc; const n = COW_NECK; const rot = (v) => { const a = _ry(v[0], v[1], v[2], o.ps); return _rx(a[0], a[1], a[2], o.th); };
  const h = rot([COW_HEAD[0], COW_HEAD[1], COW_HEAD[2]]); const nose = rot([0, -0.05, 0.27 + 0.2 + 0.1]);
  return { udder: [o.x + 0.16 * s, o.y + 0.30 * s, o.z - 0.26 * s], head: [o.x + (n[0] + h[0]) * s, o.y + (n[1] + h[1]) * s, o.z + (n[2] + h[2]) * s], nose: [o.x + (n[0] + nose[0]) * s, o.y + (n[1] + nose[1]) * s, o.z + (n[2] + nose[2]) * s] };
}
function makeCow(i) {
  const r = (k) => hash(800, i, k); const root = G3(null); const body = G3(root, [0, 0.59, 0]); const A = new Acc();
  const PATCH = ['#5b3a2a', '#232329', '#b8662f', '#6b4a3a', '#3b2a22', '#a24a2e', '#2d2d36', '#8a5a3a'][i]; const white = i % 3 === 1 ? '#fbf1e4' : '#fbf8f2';
  A.sph(white, [0, 0, 0], [0.305, 0.30, 0.58]); A.sph('#fff', [0, -0.12, 0.05], [0.27, 0.2, 0.5]);
  for (let q = 0; q < 3 + (i % 2); q++) { const th = 0.5 + hash(810, i, q) * 0.9, ph = hash(811, i, q) * TAU; const p = onEll(0.295, 0.29, 0.57, th, ph); A.sph(PATCH, p, [0.1 + 0.07 * hash(812, i, q), 0.06 + 0.04 * hash(813, i, q), 0.12 + 0.06 * hash(814, i, q)], [hash(815, i, q), hash(816, i, q), 0]); }
  // legs (static), hooves, udder + teats (pink), knit collar with bell and red heart
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { A.cyl(white, [x * 0.15, -0.32, z * 0.33], 0.07, 0.38); A.sph('#4a3a34', [x * 0.15, -0.57, z * 0.335 + 0.01], [0.08, 0.05, 0.095]); }
  A.sph('#ffb7c0', [0, -0.28, -0.26], [0.15, 0.12, 0.14]); for (const [x, z] of [[-0.06, 0.04], [0.06, 0.04], [-0.06, -0.06], [0.06, -0.06]]) A.cone('#ff9fb0', [x, -0.4, -0.26 + z], 0.025, 0.07, [PI, 0, 0]);
  const cc = ['#e0353a', '#2f6fd0', '#2fa36b', '#a64fd6', '#f06a2a', '#e0357a', '#00a8b5', '#f5c518'][i];
  A.tor(cc, [0, 0.05, 0.47], 0.155, 0.03, [0, 0, 0]); A.sph('#ffd34d', [0, -0.15, 0.62], [0.045, 0.05, 0.045]); A.heart(RED, [0, -0.02, 0.69], 0.045); void white;
  body.add(A.mesh());
  const tail = G3(body, [0, 0.12, -0.57]); { const a = new Acc(); a.cyl(white, [0, -0.2, 0], 0.018, 0.42); a.sph(PATCH, [0, -0.46, 0], [0.05, 0.1, 0.05]); tail.add(a.mesh()); }
  const neck = G3(body, COW_NECK.map((c, k) => (k === 1 ? c - 0.59 : c))); const head = G3(neck, COW_HEAD);
  const H = new Acc(); H.sph(white, [0, 0, 0], [0.2, 0.19, 0.22]); H.sph('#ffc2c8', [0, -0.07, 0.2], [0.15, 0.11, 0.12]);
  for (const x of [-1, 1]) { H.sph('#e8a8b0', [x * 0.05, -0.04, 0.3], 0.022); H.cone('#fff2cf', [x * 0.14, 0.2, -0.02], 0.04, 0.14, [0, 0, -x * 0.5]); H.sph('#ff8f9c', [x * 0.13, -0.05, 0.14], [0.04, 0.03, 0.02]); }
  H.sph(PATCH, [0.1 * (i % 2 ? 1 : -1), 0.07, 0.1], [0.1, 0.07, 0.1]); H.sph(white, [0, 0.19, 0.08], [0.07, 0.05, 0.06]);
  head.add(H.mesh()); const ey = eyeMesh(0.085, 0.17, 0.065, '#3a2418'); ey.position.set(0, 0.05, 0); head.add(ey);
  const jaw = G3(head, [0, -0.12, 0.2]); { const a = new Acc(); a.sph('#ffb0b8', [0, 0, 0.0], [0.1, 0.04, 0.1]); jaw.add(a.mesh()); }
  const ears = [-1, 1].map((s) => { const e = G3(head, [s * 0.2, 0.1, -0.02]); const a = new Acc(); a.sph(PATCH === '#232329' ? '#3b3b44' : PATCH, [s * 0.08, 0, 0], [0.1, 0.035, 0.06]); a.sph('#ffb0b8', [s * 0.07, 0, 0.012], [0.07, 0.025, 0.04]); e.add(a.mesh()); return e; });
  root.scale.setScalar(COW_S * (0.95 + 0.1 * r(1)));
  return { root, body, neck, head, jaw, ears, tail, eyes: ey, seed: r(7), i };
}
function updateCow(c, t) {
  const o = cowKin(c.i, t, _ck); const sd = c.seed; c.root.position.set(o.x, o.y, o.z); c.root.rotation.y = 0;
  const br = sin(TAU * (t * 0.3 + sd)); c.body.scale.set(1 + 0.006 * br, 1 + 0.012 * br, 1 + 0.006 * br);
  c.body.rotation.z = 0.01 * sin(TAU * (t * 0.07 + sd * 4)); c.body.position.x = 0.01 * sin(TAU * (t * 0.05 + sd * 3));
  c.neck.rotation.set(o.th, o.ps, 0.03 * sin(TAU * (t * 0.11 + sd)));
  // chewing: on for 5 s, off for 2.5 s; a slow side-to-side jaw
  const cyc = fr((t + sd * 13) / 7.5) * 7.5; const chew = cyc < 5 ? 1 : 0; const cj = chew * (0.5 + 0.5 * sin(TAU * 1.5 * t + sd * 6)); c.jaw.rotation.x = 0.28 * cj; c.jaw.position.x = 0.012 * sin(TAU * 0.75 * t + sd * 6) * chew;
  // tail swish and ear flicks
  c.tail.rotation.z = 0.35 * sin(TAU * (t / (2.3 + sd) + sd * 5)) + 0.12 * sin(TAU * t * 1.1); c.tail.rotation.x = 0.1 * sin(TAU * (t / 3.1 + sd));
  const fl = fr((t + sd * 9) / 6.5); const flick = fl < 0.07 ? sin(PI * fl / 0.07) : 0; c.ears[0].rotation.z = 0.12 * sin(TAU * t * 0.4 + sd) - 0.55 * flick; c.ears[1].rotation.z = -0.1 * sin(TAU * t * 0.37 + sd) + 0.05;
  c.eyes.scale.y = 1 - 0.92 * blinkAt(t, sd);
}

// ---------------------------------------------------------------- Biscuit, the cream puppy
function makePuppy() {
  const root = G3(null); const bp = G3(root, [0, 0.21, 0]); const A = new Acc(); const cream = '#f6e4c4', tan = '#dfb98a', dark = '#7a5a3a';
  A.sph(cream, [0, 0, 0], [0.12, 0.11, 0.19]); A.sph('#fff6e6', [0, -0.04, 0.06], [0.1, 0.08, 0.13]); A.sph(tan, [0.03, 0.07, -0.04], [0.08, 0.05, 0.1]);
  A.tor('#e0353a', [0, 0.04, 0.15], 0.085, 0.02, [PI / 2 - 0.2, 0, 0]); A.heart(RED, [0, -0.035, 0.205], 0.022);
  bp.add(A.mesh());
  const neck = G3(bp, [0, 0.06, 0.15]); const head = G3(neck, [0, 0.07, 0.07]); const H = new Acc(); H.sph(cream, [0, 0, 0], [0.1, 0.092, 0.095]); H.sph('#fff2dc', [0, -0.045, 0.075], [0.055, 0.045, 0.05]); H.sph('#3b2a22', [0, -0.025, 0.12], [0.022, 0.017, 0.016]); H.sph(tan, [-0.03, 0.07, 0.0], [0.05, 0.03, 0.05]);
  for (const s of [-1, 1]) H.sph('#ff8f9c', [s * 0.07, -0.03, 0.07], [0.02, 0.014, 0.008], [0, s * 0.6, 0]);
  H.cone('#ff9fb0', [0, -0.07, 0.085], 0.014, 0.035, [PI * 0.9, 0, 0]);
  head.add(H.mesh()); const ey = eyeMesh(0.04, 0.085, 0.032, '#4a3020'); ey.position.set(0, 0.025, 0); head.add(ey);
  const ears = [-1, 1].map((s) => { const e = G3(head, [s * 0.075, 0.07, -0.01]); const a = new Acc(); a.sph(tan, [s * 0.025, -0.045, 0], [0.04, 0.075, 0.05], [0, 0, s * 0.35]); e.add(a.mesh()); return e; });
  const tail = G3(bp, [0, 0.06, -0.18]); { const a = new Acc(); a.sph(cream, [0, 0.04, -0.02], [0.025, 0.07, 0.03], [-0.5, 0, 0]); a.sph(tan, [0, 0.09, -0.05], 0.03); tail.add(a.mesh()); }
  const leg = [], foot = []; const hips = [[-1, 1], [1, 1], [-1, -1], [1, -1]]; // FL? order: 0 LF(+z,-x) 1 RF 2 LH 3 RH
  hips.forEach(([x, z]) => { const l = G3(bp, [x * 0.075, -0.07, z * 0.11]); const a = new Acc(); a.cyl(cream, [0, -0.05, 0], 0.03, 0.11); a.sph('#fff6e6', [0, -0.108, 0.012], [0.04, 0.022, 0.05]); l.add(a.mesh()); leg.push(l); foot.push(G3(l, [0, -0.11, 0])); });
  return { root, bp, neck, head, eyes: ey, ears, tail, leg, foot, seed: 0.37, L: 0.14 };
}
const PUP = { home: PLACES.biscuitHome, goal: [2.0, 0, 13.6], t0: 297.6 };
// resting schedule (posture 0 stand, 1 sit, 2 lie), short walks near the porch, sprint to the toboggan at the end
const POST = [[0, 2], [58, 2], [59.6, 1], [112, 1], [113.4, 2], [170, 2], [171.6, 1], [226, 1], [227.4, 0], [296, 0]];
const WALKS = [[116, 120.5, [-7.0, 13.0], [-6.2, 13.5]], [204, 208.5, [-6.2, 13.5], [-7.0, 13.0]]];
function pupPosture(t) { let i = 0; while (i < POST.length - 2 && t >= POST[i + 1][0]) i++; const a = POST[i], b = POST[i + 1]; return lerp(a[1], b[1], smooth(ramp(t, a[0], b[0]))); }
function updatePuppy(p, t, st) {
  const home = PUP.home; let x = home[0], z = home[2], yaw = 0.9, d = 0, moving = 0, rest = 99, spd = 0; let posture = pupPosture(t);
  for (const w of WALKS) { if (t >= w[0] && t <= w[1] + 1) { const u = trap((t - w[0]) / (w[1] - w[0]), 0.2, 0.3); x = lerp(w[2][0], w[3][0], u); z = lerp(w[2][1], w[3][1], u); const L = hypot(w[3][0] - w[2][0], w[3][1] - w[2][1]); d = u * L; yaw = atan2(w[3][0] - w[2][0], w[3][1] - w[2][1]); moving = t > w[0] && t < w[1] ? 1 : 0; rest = max(0, t - w[1]); posture = 0; spd = moving ? 0.35 : 0; if (t > w[1]) yaw = lerpAng(yaw, 0.9, smooth(ramp(t, w[1] + 0.6, w[1] + 1.6))); } else if (t > w[1] + 1 && t < w[1] + 40) { x = w[3][0]; z = w[3][1]; yaw = 0.9; } }
  if (t >= 112 && t < 205) { /* resting near the second spot */ }
  if (t >= 208 + 1 && t < 297.6) { x = home[0]; z = home[2]; }
  if (t >= 120.5 && t < 204) { x = -6.2; z = 13.5; }
  // the dash to the toboggan: a bounding run, then sit and wag
  let run = 0;
  if (t >= PUP.t0 - 0.5) {
    const tr0 = PUP.t0, tr1 = 300.5; const dist = hypot(PUP.goal[0] - home[0], PUP.goal[2] - home[2]); const tau = (t - tr0) / (tr1 - tr0);
    if (t < PUP.t0) { posture = 0; yaw = lerpAng(0.9, atan2(PUP.goal[0] - home[0], PUP.goal[2] - home[2]), smooth(ramp(t, PUP.t0 - 0.5, PUP.t0))); }
    else { const u = trap(tau, 0.18, 0.3); x = lerp(home[0], PUP.goal[0], u); z = lerp(home[2], PUP.goal[2], u); d = u * dist; yaw = atan2(PUP.goal[0] - home[0], PUP.goal[2] - home[2]); moving = t < tr1 ? 1 : 0; run = moving; rest = max(0, t - tr1); posture = 0; if (t >= tr1) { yaw = lerpAng(yaw, atan2(3.0 - x, 12.0 - z), smooth(ramp(t, tr1 + 0.2, tr1 + 0.8))); posture = smooth(ramp(t, tr1 + 0.6, tr1 + 1.2)); } }
  }
  const sd = p.seed; p.root.visible = true; const gy = groundY(x, z); p.root.position.set(x, gy, z); p.root.rotation.y = yaw;
  const sit = posture > 0 && posture <= 1 ? posture : posture > 1 ? 1 : 0; const lie = posture > 1 ? posture - 1 : 0; void st;
  // body pose
  const br = sin(TAU * (t * (lie > 0.5 ? 0.35 : 0.7) + sd));
  p.bp.position.y = 0.21 - 0.05 * sit - 0.12 * lie + (run ? 0.03 * sin(TAU * d / 0.55 * 1) : 0) + 0.003 * br;
  p.bp.rotation.x = -0.6 * sit * (1 - lie) + (run ? 0.08 * sin(TAU * d / 0.55 + 1.0) : 0); p.bp.rotation.z = 0.0;
  p.bp.position.z = -0.06 * sit * (1 - lie); p.bp.scale.set(1, 1 + 0.015 * br, 1);
  // head: watches the world, tilts head, curls toward the tail when asleep
  const kids = kidsAt(t); const want = clamp(angDiff(yaw, atan2(kids.p[0] - x, kids.p[2] - z)), -1.0, 1.0);
  const glance = smooth(0.5 + 0.9 * sin(TAU * (t / 11 + sd))) * (lie > 0.5 ? 0.0 : 1);
  p.neck.rotation.x = 0.0 + 0.35 * sit * (1 - lie) - 0.1 * (run ? 1 : 0) + 0.3 * lie; p.head.rotation.set(0.05 * sin(TAU * t / 3.3) - 0.25 * sit * (1 - lie), want * glance * 0.8 + 0.5 * lie, 0.12 * sin(TAU * t / 5.7 + sd * 3) * (1 - lie) + 0.4 * lie);
  p.eyes.scale.y = lie > 0.7 ? 0.08 : 1 - 0.92 * blinkAt(t, sd);
  const wag = (t > 299.4 ? 1 : 0.35) * (1 - lie); p.tail.rotation.set(-0.4 * sit - 0.2, 0.5 * sin(TAU * t * (t > 299.4 ? 3.0 : 1.4)) * wag, 0);
  const fl = fr((t + sd * 5) / 8.3); const fk = fl < 0.06 ? sin(PI * fl / 0.06) : 0; p.ears[0].rotation.z = -0.1 + 0.3 * fk * 0 - (run ? 0.5 : 0); p.ears[1].rotation.z = 0.1 + (run ? 0.5 : 0) + 0.25 * fk; p.ears[0].rotation.x = p.ears[1].rotation.x = run ? -0.5 : 0;
  // legs: four-beat lateral walk (LH LF RH RF), trot / bound when running; stance foot goes back exactly as fast as the body goes forward
  const S = run ? 0.5 : 0.2; const duty = run ? 0.5 : 0.75; const ph4 = run ? [0, 0.5, 0.5, 0] : [0.25, 0.75, 0, 0.5]; // LF RF LH RH  (walk order LH0 LF.25 RH.5 RF.75)
  for (let k = 0; k < 4; k++) {
    const l = p.leg[k]; const L = 0.11; let f = 0, lift = 0; const hind = k >= 2;
    const evalLeg = (dd) => { let ph = dd / S + ph4[k]; ph -= floor(ph); const Aa = duty * S / 2; if (ph < duty) { return [Aa * (1 - 2 * ph / duty), 0]; } const q = (ph - duty) / (1 - duty); return [-Aa + 2 * Aa * smooth(q), sin(PI * q)]; };
    if (sit > 0.02 && !moving) { // sit: hind legs folded forward, front legs straight; lie: all legs tucked
      if (hind) { l.rotation.x = -1.3 * sit; l.scale.y = max(0.25, 1 - 0.65 * sit); l.position.y = -0.07 + 0.0; }
      else { l.rotation.x = 0; l.scale.y = 1 + 0.5 * sit * (1 - lie) * 0.0 + 0.55 * sit * (1 - lie); l.position.y = -0.07; }
      if (lie > 0.01) { l.rotation.x = lerp(l.rotation.x, hind ? -1.5 : -1.35, lie); l.scale.y = lerp(l.scale.y, 0.3, lie); }
      continue;
    }
    if (lie > 0.01 && !moving) { l.rotation.x = hind ? -1.5 : -1.35; l.scale.y = 0.3; continue; }
    l.position.y = -0.07;
    if (moving) { const e = evalLeg(d); f = e[0]; lift = e[1]; } else if (rest < 0.6) { const e = evalLeg(d); const q = clamp((rest - 0.1 * k) / 0.3); f = e[0] * (1 - smooth(q)); lift = bump(q) * (abs(e[0]) > 0.002 ? 1 : 0); }
    const th = -atan(f / L); l.rotation.x = th; l.scale.y = max(0.05, (1 / cos(th)) * (1 - 0.35 * lift * (run ? 1.6 : 1)));
  }
  return { x, y: gy, z, yaw, posture };
}

// ---------------------------------------------------------------- swan ripples (one InstancedMesh: 3 expanding rings per swan) and V wakes
function makeRipples(swans, paths) {
  const NR = swans.length * 4; const geo = new THREE.RingGeometry(0.93, 1.0, 40); geo.rotateX(-PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: '#f4fcff', transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const im = new THREE.InstancedMesh(geo, mat, NR); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const S = new THREE.Vector3(); const Pv = new THREE.Vector3(); const col = new THREE.Color();
  const vs = swans.map((b, j) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.06), new THREE.MeshBasicMaterial({ color: '#f4fcff', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); a.rotation.x = -PI / 2; const bm = a.clone(); g.add(a, bm); g.userData = { a, b: bm }; return g; });
  const upd = (t) => {
    const W = POND.water; let n = 0;
    swans.forEach((b, j) => {
      const st = b.st; const path = paths[j]; const alive = st.vis; const P = 2.6;
      for (let m = 0; m < 4; m++) {
        const age = fr((t + m * P / 4 + b.seed * 3) / P) * P; const ts = t - age; path.at(ts, _ft); const k = age / P;
        const r = 0.12 + 0.55 * sqrt(k) * (ts < path.tEnd + 0.5 ? 1.0 : 0.7); const y = W + 0.004 - 0.012 * k * k; const vis = alive && ts > path.tIn ? 1 : 0;
        S.set(vis ? r : 0.0001, 1, vis ? r : 0.0001); Pv.set(_ft[0], y, _ft[2]); M.compose(Pv, Q, S); im.setMatrixAt(n, M); col.setScalar(1 - 0.35 * k); im.setColorAt(n, col); n++;
      }
      // V wake behind a moving swan
      const g = vs[j]; const sp = st.vspeed; const vis = alive && sp > 0.12; g.visible = !!vis;
      if (vis) { const len = clamp(sp * 0.9, 0.2, 1.4); g.position.set(st.x, W + 0.005, st.z); g.rotation.y = st.yaw; for (const [m, s] of [[g.userData.a, 1], [g.userData.b, -1]]) { m.scale.set(len, 1, 1); m.rotation.set(-PI / 2, 0, 0); m.rotation.z = 0; m.position.set(s * len * 0.28, 0, -len * 0.5 - 0.15); m.rotation.order = 'YXZ'; m.rotation.y = s * 0.0; m.rotation.set(-PI / 2, 0, s * 0.36 + PI / 2); } }
    });
    im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  };
  return { im, vs, upd };
}

// ---------------------------------------------------------------- the module
export function buildAnimals(ctx = {}) {
  buildEvents();
  const group = new THREE.Group(); group.name = 'animals';
  const flocks = [groupPartridge(), groupDoves(), groupHens(), groupColly(), null, groupGeese(), groupSwans()]; // index = group-1
  const rings = groupRings(); flocks[4] = { birds: [] };
  const all = []; flocks.forEach((f, gi) => { for (const b of f.birds) { b.k = gi + 1; b.j = all.filter((x) => x.k === gi + 1).length; all.push(b); group.add(b.root); b.root.visible = false; } });
  const eggs = flocks[5].eggs; for (const e of eggs) group.add(e);
  group.add(rings.root);
  const cows = Array.from({ length: 8 }, (_, i) => { const c = makeCow(i); group.add(c.root); return c; });
  const pup = makePuppy(); group.add(pup.root);
  const swans = flocks[6].birds; const ripples = makeRipples(swans, flocks[6].paths); group.add(ripples.im); for (const v of ripples.vs) group.add(v);
  const pupSt = {};
  const ready = flocks[0].ready;
  let lastSung = -1; let sungK = 0;
  function pose(t, camera) {
    sungK = sungGroup(t); void lastSung;
    for (const b of all) { const st = b.st; resetState(st); const A = groupAmp(b.k, t, sungK); b.tl(t, st, A); const idleTier = A; applyBird(b, st, t, idleTier); }
    rings.upd(t, camera, groupAmp(5, t, sungK)); for (let i = 0; i < 8; i++) updateCow(cows[i], t);
    updatePuppy(pup, t, pupSt); ripples.upd(t);
  }
  const m = {
    group, ready, update(t, camera) { pose(t, camera); },
    probe(t) {
      pose(t, null); group.updateMatrixWorld(true); const members = []; const wp = new THREE.Vector3();
      const names = ['partridge', 'dove', 'hen', 'colly', 'ring', 'goose', 'swan'];
      for (const b of all) { const st = b.st; b.root.getWorldPosition(wp); const pos = [wp.x, wp.y, wp.z]; b.head.getWorldPosition(wp); const head = [wp.x, wp.y, wp.z]; const feet = b.foot.map((f) => { f.getWorldPosition(wp); return [wp.x, wp.y, wp.z]; });
        members.push({ id: `${names[b.k - 1]}${b.j}`, group: b.k, kind: b.kind, pos, head, visible: !!st.vis && b.root.visible, feet: b.leg.length ? feet : undefined, contacts: { fly: !!st.fly, speed: st.vspeed || 0, moving: !!st.moving, sit: st.sit } }); }
      rings.rings.forEach((r) => { r.pivot.getWorldPosition(wp); const sp = new THREE.Vector3(); r.spin.getWorldPosition(sp); members.push({ id: `ring${r.j}`, group: 5, kind: 'ring', pos: [wp.x, wp.y, wp.z], head: [sp.x, sp.y, sp.z], visible: r.pivot.visible, contacts: { spinZ: r.spin.rotation.z, centreY: sp.y, radius: r.Ro, contactY: wp.y } }); });
      eggs.forEach((e, j) => members.push({ id: `egg${j}`, group: 6, kind: 'egg', pos: [e.position.x, e.position.y, e.position.z], head: [e.position.x, e.position.y, e.position.z], visible: e.visible }));
      cows.forEach((c, i) => { const p = cowPose(i, t); members.push({ id: `cow${i}`, group: 8, kind: 'cow', pos: [c.root.position.x, c.root.position.y, c.root.position.z], head: p.head, visible: true, contacts: { udder: p.udder, nose: p.nose, headObj: (c.head.getWorldPosition(wp), [wp.x, wp.y, wp.z]) } }); });
      pup.root.getWorldPosition(wp); const hp = new THREE.Vector3(); pup.head.getWorldPosition(hp); const feet = pup.foot.map((f) => { f.getWorldPosition(wp); return [wp.x, wp.y, wp.z]; }); pup.root.getWorldPosition(wp);
      members.push({ id: 'biscuit', group: 13, kind: 'puppy', pos: [wp.x, wp.y, wp.z], head: [hp.x, hp.y, hp.z], visible: true, feet });
      let draw = 0; group.traverseVisible((o) => { if (o.isMesh) draw++; });
      return { members, sung: sungK, draw };
    },
  };
  return m;
}
