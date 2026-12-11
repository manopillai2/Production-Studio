// Episode 51 v2 "The Twelve Days of Christmas": ANIMALS module v2 (evolved copy of TwelveAnimals.js; v1 is untouched). ANIMALS module (groups 1-7: partridge, doves, hens, colly birds, gold rings, geese + eggs, swans;
// the eight cows; Biscuit the puppy). Everything is a PURE FUNCTION OF SONG TIME t (seekable, no accumulated state, no Math.random).
// API: buildAnimals(ctx) -> { group, update(t, camera), probe(t), ready }   and   cowPose(i, t) -> { udder, head, nose } (world points).
// Style: ONE round, big-eyed toy style (TwelveKit). Birds are vertex-coloured merged meshes per bone (few draw calls).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PERIOD, PHASE, beat, beatIndex, groundY, clamp, smooth, lerp, ramp, D2R, MARKS, ENTER, APPEAR, GIFT, ORD, PARTRIDGE_LINE, PLACES, POND, OUTRO, RIDE_T0, RIDE_T1, rideAt, kidsAt, BISCUIT_ROUTE, biscuitAt, WOOL_BALL } from './TwelveData2.js';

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
const DEF = { vis: 0, x: 0, y: -50, z: 0, yaw: 0, pitch: 0, roll: 0, dy: 0, sy: 1, sc: 1, sit: 0, moving: 0, d: 0, rest: 99, fly: 0, flap: 0, wo: 0, wamp: 0, tuck: 0, tail: 0, hy: 0, hp: 0, hroll: 0, neck: 0, hz: 0, kick0: 0, kick1: 0, flare: 0, amp: 1, still: 0, stretch: 0, wiggle: 0, swim: 0, vspeed: 0, head2: 0, bob: 0,
  pk: 0, preen: 0, preenSide: 1, scratch: 0, puff: 0, twig: 0, hold: 0, coo: 0, sing: 0, strideS: 0, climb: 0, wcover: 0, wclap: 0, blinkSlow: 0 };
function newState() { return { ...DEF }; }
function resetState(s) { for (const k in DEF) s[k] = DEF[k]; }

// ---------------------------------------------------------------- natural idle: "move, then hold" signals (pure functions of t; holds 0.75-3 s, glides 0.3 s)
const _chg = (k, s) => hash(s, k, 77) < 0.45 || (((k % 4) + 4) % 4) === 0;
const _last = (k, s) => { for (let q = 0; q < 4; q++) if (_chg(k - q, s)) return k - q; return k - 3; };
/** value in [-1,1] that steps to a new random target every 0.75-3 s and glides there in 0.3 s */
function holdSig(t, seed, slot = 0.75, glide = 0.3) {
  const s = (seed * 1000) | 0; const u = t / slot + seed * 13.7; const k = floor(u); const f = (u - k) * slot; const v = (kk) => hash(s, _last(kk, s), 5) * 2 - 1; const cur = v(k);
  return _chg(k, s) ? lerp(v(k - 1), cur, smooth(f / glide)) : cur;
}
/** ground peck bursts of 2-3 pecks (0.12 s down, 0.08 s contact, 0.15 s up, 0.1 s gap), every ~5 s; 0..1 */
function peckSig(t, seed, period = 4.8, gate = 1) {
  const s = (seed * 1000) | 0; const u = t / period + seed * 9.1; const k = floor(u); const f = (u - k) * period; if (hash(s, k, 31) < 0.15) return 0;
  const n = 2 + (hash(s, k, 32) < 0.5 ? 1 : 0); const st = 0.25 + hash(s, k, 33) * max(0.01, period - 0.5 - n * 0.45); const q = f - st; if (q < 0 || q > n * 0.45) return 0; const w = (q % 0.45);
  const v = w < 0.12 ? smooth(w / 0.12) : w < 0.2 ? 1 : w < 0.35 ? 1 - smooth((w - 0.2) / 0.15) : 0; return v * gate;
}
/** a short event pulse: 0..1 over [a, a+len] with soft ends */
const pulse = (t, a, len, e = 0.25) => smooth(ramp(t, a, a + len * e)) * (1 - smooth(ramp(t, a + len * (1 - e), a + len)));
/** secondary motion lags the driver: evaluates f at t - lag */
const lagged = (f, t, lag) => f(t - lag);
// collision map used by the self check (PLAN-V2-A coordinates until TwelveData2.js lands): [kind, cx, cz, rx, rz]; circles use rx only
export const A2_COLLIDERS = [
  ['box', -10.6, 15.6, 1.3, 0.65, 'truck parked'], ['box', -10.9, 14.43, 1.5, 0.3, 'woodpile'], ['circ', -5.4, 13.9, 0.6, 0, 'wheelbarrow'], ['circ', -6.4, 14.6, 0.4, 0, 'holly'], ['circ', 1.0, 14.8, 0.4, 0, 'holly'],
  ['circ', -4.5, 15.5, 0.5, 0, 'snowman v1'], ['circ', -8.4, 17.2, 0.1, 0, 'wash post'], ['circ', -6.0, 17.2, 0.1, 0, 'wash post'], ['circ', -7.2, 17.6, 0.3, 0, 'wash basket'], ['circ', -7.25, 10.85, 0.3, 0, 'heart basket'], ['circ', -7.45, 12.35, 0.15, 0, 'baton pot'],
  ['box', -5.6, 7.6, 0.8, 0.35, 'raised bed'], ['circ', 5.63, 6.57, 0.45, 0, 'bird table'], ['circ', 4.0, 13.2, 0.1, 0, 'sign3'], ['circ', 4.4, 7.0, 0.1, 0, 'sign4'], ['box', 7.0, 11.4, 0.8, 0.85, 'coop'],
  ['circ', -3.2, 9.6, 0.3, 0, 'pear trunk'], ['circ', 0.2, 8.0, 0.1, 0, 'dovecote pole'],
];
// ---------------------------------------------------------------- the lens: during every counted shot window of a group its standing animals turn body and head to the camera
// [group, t0, t1, camera from, camera to] built from the v2 shot list by tools/twelve/a2lens.mjs (replace with setLensWindows() when the shots change)
let LENS = [[1,6.86,11.09,[-3.47,1.98,11.49],[-4.57,2.17,12.49]],[2,16.3,18.94,[-2.29,1.57,7.97],[-2,1.58,8.03]],[1,18.94,22.56,[-1.38,1.96,13],[-0.36,2.15,15.61]],[3,28.59,31.61,[5.35,0.57,8.9],[5.32,0.5,9.18]],[2,31.61,33.56,[-1.92,1.57,8.09],[-1.92,1.57,8.09]],[1,33.56,37.65,[-1.22,1.81,12.92],[-0.04,1.85,15.45]],[4,43.26,46.1,[4.95,1.13,8.88],[4.95,1.13,8.88]],[3,46.1,50.5,[0.49,1.02,12.42],[-0.17,1.2,12.04]],[2,46.1,50.5,[0.49,1.02,12.42],[-0.17,1.2,12.04]],[1,50.5,54.84,[-1.38,1.97,13.03],[-0.36,2.16,15.66]],[4,63.3,65.42,[5.16,1.11,8.74],[5.16,1.11,8.74]],[3,65.42,67.98,[4.19,0.4,9.8],[4.19,0.4,9.8]],[2,67.98,69.92,[1.6,1.62,15.11],[1.99,1.62,15.06]],[1,69.92,73.44,[-1.95,1.96,12.99],[-1.5,2.15,15.58]],[6,78.94,82.54,[-5.62,1.65,2.2],[-5.77,1.61,1.52]],[4,85.12,87.15,[4.59,1.1,9.05],[4.59,1.1,9.05]],[3,87.15,89.7,[2.67,0.4,8.59],[2.43,0.4,8.74]],[2,89.7,91.66,[6.92,2.99,13.35],[6.92,2.99,13.35]],[1,91.66,96.21,[-1.61,1.96,13.1],[-0.82,2.15,15.81]],[7,101.88,104.26,[4.78,2.48,-1.44],[4.78,2.48,-1.44]],[6,104.26,106.64,[-4.08,1.66,1.17],[-4.39,1.61,0.6]],[4,109.49,111.48,[3.48,1.1,9.31],[3.48,1.1,9.31]],[3,111.48,114,[2.42,0.4,8.75],[2.66,0.4,8.6]],[2,114,116.13,[0.18,1.62,14.2],[0.51,1.62,14.25]],[1,116.13,120.74,[0.61,1.81,12.96],[3.62,1.85,15.52]],[7,128.88,131.22,[7.7,2.42,-6.12],[7.62,2.38,-6.42]],[6,131.22,133.03,[-6.71,1.61,1.62],[-6.71,1.61,1.62]],[4,136.66,141.22,[9.11,1.26,14.99],[9.11,1.26,14.99]],[3,136.66,141.22,[9.11,1.26,14.99],[9.11,1.26,14.99]],[2,141.22,143.3,[-2.22,1.56,7.99],[-1.94,1.57,8.05]],[1,143.3,147.94,[0.64,1.81,12.99],[3.67,1.85,15.59]],[9,153.02,156.04,[9.33,5.71,-14.8],[9.33,5.71,-14.8]],[7,157.9,160.96,[7.42,2.38,-4.37],[7.42,2.38,-4.37]],[6,160.96,166,[0.79,1.27,5.42],[0.79,1.27,5.42]],[4,166,168.05,[9.94,2.03,8.13],[9.94,2.03,8.13]],[3,168.05,170.68,[3.05,0.43,11.53],[3.31,0.4,11.5]],[2,170.68,172.66,[-2.21,1.56,8.01],[-1.94,1.57,8.06]],[1,172.66,177.34,[1.26,1.96,13.59],[4.93,2.15,16.78]],[10,182.96,185.36,[-2.9,6.32,-21.57],[-2.9,6.32,-21.57]],[9,185.36,187.76,[6.92,5.87,-13.89],[6.99,5.75,-14.7]],[7,187.76,191.96,[-9.17,3.42,-4.16],[-8.47,3.35,-3.89]],[6,191.96,195.42,[-6.2,1.61,3.4],[-6.67,1.61,3.39]],[4,197.63,200.05,[0.92,1.9,21.27],[0.6,1.96,21.32]],[3,200.05,202.58,[3.19,0.43,11.1],[3.44,0.4,11.12]],[2,202.58,204.54,[-2.12,1.56,8.05],[-1.85,1.57,8.1]],[1,204.54,207.89,[2.81,1.96,9.87],[8.03,2.15,9.34]],[11,216.95,219.97,[5.63,6.4,-38.05],[5.63,6.4,-38.05]],[10,219.97,224.8,[-13.06,6,-24.22],[-12.24,5.97,-23.93]],[9,219.97,224.8,[-13.06,6,-24.22],[-12.24,5.97,-23.93]],[7,226.61,229.63,[1.21,2.38,-3.48],[0.89,2.38,-3.78]],[6,229.63,231.44,[-6.9,1.61,3.41],[-6.43,1.61,3.43]],[4,234.72,239.68,[3.33,1.23,10.56],[3.33,1.23,10.56]],[3,234.72,239.68,[3.33,1.23,10.56],[3.33,1.23,10.56]],[2,239.68,241.46,[0.44,5.26,-1.02],[0.37,5.28,-0.56]],[1,241.46,244.72,[2.54,1.81,9.41],[7.48,1.85,8.43]],[11,254.7,257.16,[5.84,6.4,-37.65],[5.84,6.4,-37.65]],[10,257.16,260.42,[-2,6.22,-22.04],[-2,6.22,-22.04]],[9,260.42,262.38,[-0.58,6.48,-20.07],[-0.58,6.48,-20.07]],[7,265.25,267.34,[6.83,2.38,-3.31],[6.83,2.38,-3.31]],[6,267.34,269.84,[-4.57,1.66,0.56],[-4.82,1.61,0.06]],[4,273.4,275.7,[0.53,1.96,21.26],[0.26,1.96,21.37]],[3,275.7,278.66,[3.04,0.43,11.57],[3.3,0.4,11.54]],[2,278.66,280.48,[-0.22,10.05,-36.78],[-0.2,10.05,-36.92]],[1,280.48,283.96,[2.6,1.81,9.55],[7.6,1.85,8.71]]];
export function setLensWindows(w) { LENS = w; }
const LENS_PRE = 2.6, LENS_POST = 0.9; const _ln = { u: 0, x: 0, y: 0, z: 0 };
function lensAt(g, t, o = _ln) { let best = 0; for (const w of LENS) { if (w[0] !== g) continue; const u = smooth(ramp(t, w[1] - LENS_PRE, w[1] - 0.2)) * (1 - smooth(ramp(t, w[2] - 0.1, w[2] + LENS_POST))); if (u > best) { best = u; const k = clamp((t - w[1]) / max(0.1, w[2] - w[1])); o.x = lerp(w[3][0], w[4][0], k); o.y = lerp(w[3][1], w[4][1], k); o.z = lerp(w[3][2], w[4][2], k); } } o.u = best; return best > 0.001 ? o : null; }
/** yaw that faces the lens from (x,z) at time t (for landings), or null */
function lensYawAt(g, x, z, t) { const L = lensAt(g, t, {}); return L && L.u > 0.5 ? atan2(L.x - x, L.z - z) : null; }
function lensFace(b, st, t) {
  if (!st.vis || st.fly) return; const L = lensAt(b.k, t); if (!L) return; const gnd = smooth(ramp(st.rest, 0.15, 1.4)) * (st.moving ? 0 : 1); const u = L.u * gnd; if (u < 0.001) return;
  const want = atan2(L.x - st.x, L.z - st.z); const d = angDiff(st.yaw, want); st.yaw += u * d * 0.92; st.hy = lerp(st.hy, d * 0.08, u); st.hp = lerp(st.hp, -0.02, u * 0.7); st.pk *= 1 - 0.8 * u; st.preen *= 1 - u; st.scratch *= 1 - u; st.hroll *= 1 - 0.8 * u; st.coo *= 1 - 0.5 * u;
}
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
  partridge: { u: 0.31, body: '#a06e48', belly: '#efd5ad', back: '#7c4f30', head: '#a97550', face: '#d18647', beak: '#f2a63c', leg: '#f0a03a', wing: '#8a5a38', wing2: '#e9d0a2', tail: '#8d5a38', tail2: '#c9743c', L: 0.15 },
  dove: { u: 0.25, body: '#bcb5d6', belly: '#f6c6d8', back: '#a69ec8', head: '#c9c3e0', beak: '#f2b4b0', leg: '#ee8fa2', wing: '#aaa3cc', wing2: '#efeaf8', tail: '#aaa3cc', tail2: '#ffffff', L: 0.13 },
  hen: { u: 0.38, body: '#fff6e8', belly: '#fffdf6', back: '#f2e2c6', head: '#fff6e8', beak: '#f4a53a', leg: '#f2a23a', wing: '#f3e3c8', wing2: '#c9743c', tail: '#f0dcc0', tail2: '#fff6e8', L: 0.15 },
  colly: { u: 0.29, body: '#2e2d3c', belly: '#3d3c4e', back: '#232230', head: '#34334a', beak: '#ffa51f', leg: '#ff9a2e', wing: '#272636', wing2: '#4a4c68', tail: '#232230', tail2: '#3d3c4e', L: 0.14 },
};
const HEN_BERET = ['#2447b8', '#f5f5fa', '#e0353a']; const HEN_BAND = ['#f5f5fa', '#2447b8', '#f5f5fa']; const HEN_BUTTON = ['#e0353a', '#e0353a', '#2447b8'];
const COLLY_BEAK = ['#ffa51f', '#ffc83c', '#ff8a1c', '#ffb12e']; const COLLY_SHEEN = ['#34334a', '#2b3a58', '#3a2f4f', '#2c3f4a'];
const SCARF = [['#e0353a', '#ffffff'], ['#2fa36b', '#ffd34d'], ['#2f6fd0', '#ffffff'], ['#a64fd6', '#ffd34d'], ['#f06a2a', '#fff2cf'], ['#e0357a', '#9de0d0']];
const BOWS = ['#ff7fa8', '#7fc4ff', '#ffd34d', '#b48ae6', '#7be26b', '#ff9a5a', '#5adbd0'];
const RED = '#d9263e';
const SPH_LO = new THREE.SphereGeometry(1, 8, 6);
Acc.prototype.sl = function (col, p, s, r) { return this.add(SPH_LO, col, p, s, r); };

function onEll(rx, ry, rz, th, ph) { return [rx * sin(th) * cos(ph), ry * cos(th), rz * sin(th) * sin(ph)]; }
/** rows of overlapping feather scales on the front of a body ellipsoid (th from the top, ph around; ph = PI/2 is straight ahead) */
function scaleRows(a, rx, ry, rz, rows, cols, th0, dth, span, w, h, colA, colB, push = 1.0) {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ph = PI / 2 + (c - (cols - 1) / 2) * (span / cols) + (r % 2 ? 0.5 : 0) * (span / cols); const th = th0 + r * dth; const p = onEll(rx * push, ry * push, rz * push, th, ph);
    a.sl((r + c) % 2 ? colA : colB, p, [w, h, w * 0.55], [-(th - PI / 2) * 0.9, (PI / 2 - ph) * 0.0, 0]);
  }
}
function wingMesh(side, u, col, col2, tipCol, big = 1, o = {}) { // extends along side*x from the shoulder pivot
  const a = new Acc(); const sx = side;
  a.sph(col, [sx * 0.2 * u * big, 0, -0.03 * u], [0.22 * u * big, 0.05 * u, 0.17 * u]);
  a.sph(col2, [sx * 0.13 * u * big, 0.025 * u, 0.0], [0.12 * u * big, 0.05 * u, 0.11 * u]);
  const nf = o.nf || 3; for (let k = 0; k < nf; k++) a.sph(tipCol, [sx * (0.33 + k * 0.025 * 3 / nf) * u * big, -0.005 * u, (-0.045 - 0.065 * 3 / nf * k) * u], [0.2 * u * big, 0.028 * u, 0.065 * u * 3 / nf], [0, sx * (-0.12 - 0.13 * 3 / nf * k), 0]);
  if (o.bars) { for (let k = 0; k < 5; k++) { const x = sx * (0.1 + k * 0.058) * u * big; a.sl(o.bars, [x, 0.03 * u, -0.012 * u], [0.014 * u * big, 0.02 * u, 0.15 * u]); a.sl(o.edge || '#f1dcb2', [x - sx * 0.02 * u * big, 0.032 * u, -0.012 * u], [0.007 * u * big, 0.018 * u, 0.13 * u]); } }
  if (o.rows) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a.sl((r + c) % 2 ? o.rows[0] : o.rows[1], [sx * (0.07 + c * 0.06) * u * big, 0.032 * u + r * 0.002 * u, (0.07 - r * 0.045) * u], [0.032 * u * big, 0.014 * u, 0.026 * u]);
  return a.mesh();
}
function legMesh(u, L, col, big = 1) { // shaft (hock bump) and a separate toe group so the toes can curl on each swing
  const a = new Acc(); a.cyl(col, [0, -L / 2, 0], 0.022 * u * big, L); a.sl(col, [0, -L * 0.55, -0.012 * u], [0.032 * u * big, 0.026 * u, 0.03 * u]);
  const t = new Acc(); for (let k = -1; k <= 1; k++) { t.sph(col, [k * 0.04 * u * big, 0.006 * u, 0.055 * u * big], [0.022 * u * big, 0.013 * u, 0.07 * u * big], [0, k * 0.3, 0]); t.sl('#fff2d8', [k * 0.047 * u * big, 0.006 * u, 0.12 * u * big], [0.011 * u, 0.009 * u, 0.014 * u]); } t.sph(col, [0, 0.006 * u, -0.03 * u * big], [0.018 * u, 0.012 * u, 0.04 * u]);
  return { shaft: a.mesh(), toes: t.mesh() };
}

/** a plump toy bird: partridge, dove, hen, colly (kind), group g, member i. Returns the bird object (bones + dims). */
function makeSmall(kind, g, i, sizeMul = 1) {
  const P = SMALL[kind]; const r = (k) => hash(g * 50 + 7, i, k);
  const u = P.u * (0.95 + 0.1 * r(1)) * sizeMul; const L = P.L * u; const by = 0.30 * u; const hb = L + by * 0.88;
  const root = G3(null); const bp = G3(root, [0, hb, 0]);
  const body = new Acc();
  body.sph(P.body, [0, 0, 0], [0.34 * u, by, 0.37 * u]); body.sph(P.belly, [0, -0.07 * u, 0.1 * u], [0.28 * u, 0.24 * u, 0.27 * u]); body.sph(P.back, [0, 0.1 * u, -0.1 * u], [0.3 * u, 0.2 * u, 0.28 * u]);
  body.heart(RED, [0, -0.02 * u, 0.355 * u], 0.045 * u);
  // tail (own bone so it can flick)
  const tail = G3(bp, [0, 0.07 * u, -0.34 * u]); const tl = new Acc(); const up = kind === 'hen' ? 1 : 0;
  const nT = kind === 'partridge' || kind === 'hen' ? 3 : 2;
  for (let q = -nT; q <= nT; q++) { const a = q * (up ? 0.19 : 0.17); const col = q % 2 ? P.tail : P.tail2; if (up) tl.sph(col, [sin(a) * 0.04 * u, 0.13 * u * cos(a), -0.02 * u], [0.045 * u, 0.16 * u, 0.04 * u], [0, 0, -a]); else tl.sph(col, [sin(a) * 0.17 * u, 0, -cos(a) * 0.17 * u], [0.045 * u, 0.018 * u, 0.2 * u], [0, -a, 0]); }
  if (kind === 'partridge') for (let q = -2; q <= 2; q++) tl.sl('#6a3a20', [sin(q * 0.17) * 0.2 * u, 0.012 * u, -cos(q * 0.17) * 0.2 * u], [0.04 * u, 0.012 * u, 0.025 * u], [0, -q * 0.17, 0]);
  if (kind === 'hen') for (let q = -1; q <= 1; q += 2) tl.sph('#e8d3ae', [q * 0.05 * u, 0.2 * u, -0.1 * u], [0.03 * u, 0.15 * u, 0.03 * u], [0.5, 0, -q * 0.5]);
  tail.add(tl.mesh()); tail.rotation.x = up ? 0 : -0.25;
  // head
  const neck = G3(bp, [0, 0.2 * u, 0.22 * u]); const head = G3(neck, [0, 0.14 * u, 0.12 * u]); const hr = 0.24 * u;
  const ha = new Acc(); ha.sph(P.head, [0, 0, 0], [hr, hr * 0.97, hr]);
  ha.cone(P.beak, [0, -hr * 0.1, hr * (kind === 'dove' ? 1.04 : 1.12)], hr * 0.27, hr * (kind === 'dove' ? 0.5 : 0.62) * 0.8, [PI / 2, 0, 0]);
  for (const s of [-1, 1]) ha.sph('#ff8f9c', [s * hr * 0.66, -hr * 0.22, hr * 0.66], [hr * 0.17, hr * 0.12, hr * 0.06], [0, s * 0.6, 0]);
  if (kind === 'partridge') { // rusty face, white eyebrow streak, tiny crest, throat collar
    ha.sph(P.face, [0, -hr * 0.18, hr * 0.52], [hr * 0.78, hr * 0.56, hr * 0.5]);
    for (const s of [-1, 1]) ha.sl('#fff3dc', [s * hr * 0.5, hr * 0.44, hr * 0.62], [hr * 0.09, hr * 0.06, hr * 0.42], [0.35, s * 0.55, 0]);
    for (let q = -1; q <= 1; q++) ha.sph('#5a3320', [q * hr * 0.2, hr * 0.98, -hr * 0.1 + abs(q) * hr * 0.1], [hr * 0.1, hr * 0.28, hr * 0.12], [-0.3 + abs(q) * 0.15, 0, q * 0.3]);
    for (let q = 0; q < 9; q++) { const a = (q / 9 - 0.5) * 2.2; ha.sl(q % 2 ? '#fff0d4' : '#7a4a2c', [sin(a) * hr * 0.8, -hr * 0.72 - 0.0, cos(a) * hr * 0.55], [hr * 0.15, hr * 0.12, hr * 0.1]); }
    // layered chest scale rows (cream with dark edges) and the chestnut horseshoe
    scaleRows(body, 0.33 * u, 0.295 * u, 0.375 * u, 6, 10, 1.1, 0.24, 1.9, 0.04 * u, 0.028 * u, '#f0d6ac', '#e0bd90');
    body.tor('#6b3d22', [0, -0.08 * u, 0.357 * u], 0.085 * u, 0.02 * u, [0.1, 0, PI + 0.0], PI, [1, 1, 0.5]);
    for (let s = -1; s <= 1; s += 2) for (let q = 0; q < 6; q++) { const th = 1.2 + q * 0.2; const p = onEll(0.335 * u, 0.3 * u, 0.37 * u, th, s > 0 ? 0.18 : PI - 0.18); body.sl(q % 2 ? '#8a4b28' : '#5a3320', p, [0.012 * u, 0.05 * u, 0.045 * u], [0, 0, s * 0.3]); } // flank streaks
    for (let q = 0; q < 12; q++) { const th = 0.3 + hash(g, q, 3) * 0.7, ph = hash(g, q, 4) * TAU; const p = onEll(0.31 * u, 0.28 * u, 0.34 * u, th, ph); body.sl('#4f3020', [p[0], p[1], p[2] - 0.04 * u], [0.03 * u, 0.014 * u, 0.026 * u]); } // back speckle
  }
  if (kind === 'dove') { // neck ring, tiny crest tuft on the bigger one, pearly cheeks
    body.tor('#8b83bd', [0, 0.1 * u, 0.2 * u], 0.17 * u, 0.028 * u, [PI / 2 + 0.35, 0, 0]); body.tor('#2e2a45', [0, 0.1 * u, 0.2 * u], 0.172 * u, 0.012 * u, [PI / 2 + 0.35, 0, 0.0], PI * 1.2);
    scaleRows(body, 0.27 * u, 0.24 * u, 0.3 * u, 3, 6, 1.55, 0.3, 1.7, 0.05 * u, 0.03 * u, '#fbd4e0', '#f6c6d8');
    if (i === 0) for (let q = -1; q <= 1; q++) ha.sph('#e9e4f6', [q * hr * 0.12, hr * 0.98, -hr * 0.18], [hr * 0.08, hr * 0.26, hr * 0.1], [-0.4, 0, q * 0.25]);
    ha.sph('#fff8fb', [0, hr * 0.5, hr * 0.28], [hr * 0.6, hr * 0.38, hr * 0.5]);
  }
  if (kind === 'hen') {
    const ci = i % 3; for (let q = -1; q <= 1; q++) ha.sph('#e0353a', [0, hr * (0.98 + 0.05 * (1 - abs(q))) + (i === 1 ? 0.01 : 0), q * hr * 0.28], [hr * 0.16, hr * (0.26 + 0.1 * r(3)), hr * 0.2]);
    ha.sph('#e0353a', [0, -hr * 0.42, hr * 0.98], [hr * 0.12, hr * 0.24, hr * 0.1]); for (const s of [-1, 1]) ha.sph('#f2f2f4', [s * hr * 0.9, -hr * 0.3, hr * 0.0], [hr * 0.1, hr * 0.17, hr * 0.14]); // earlobes
    const tilt = (r(4) - 0.5) * 0.5; // beret: puffy flat cap with a stalk, tilted jauntily
    ha.sph(HEN_BERET[ci], [hr * 0.1 * Math.sign(tilt || 1), hr * 0.8, -hr * 0.06], [hr * 1.12, hr * 0.38, hr * 1.04], [0.08, 0, tilt * 0.5]);
    ha.tor(HEN_BAND[ci], [0, hr * 0.62, -hr * 0.04], hr * 0.86, hr * 0.07, [PI / 2, 0, tilt * 0.45]);
    ha.sph(HEN_BUTTON[ci], [hr * 0.1 * Math.sign(tilt || 1), hr * 1.15, -hr * 0.04], [hr * 0.1, hr * 0.1, hr * 0.1]);
    scaleRows(body, 0.32 * u, 0.29 * u, 0.36 * u, 4, 7, 1.3, 0.3, 1.8, 0.056 * u, 0.036 * u, i === 1 ? '#efe0c6' : '#fff0dc', i === 2 ? '#f0d5ae' : '#f6e6cc');
    for (let q = 0; q < 9; q++) { const th = 0.3 + hash(g, q + i * 11, 5) * 0.9, ph = hash(g, q + i * 11, 6) * TAU; const p = onEll(0.33 * u, 0.29 * u, 0.36 * u, th, ph); if (i !== 0) body.sl(i === 1 ? '#9a7a56' : '#c9743c', [p[0], p[1], p[2] - 0.03 * u], [0.032 * u, 0.012 * u, 0.03 * u]); }
  }
  if (kind === 'colly') {
    const bc = COLLY_BEAK[i % 4]; ha.sph(COLLY_SHEEN[i % 4], [0, 0, 0], [hr * 1.01, hr * 0.98, hr * 1.01]);
    ha.cone(bc, [0, -hr * 0.1, hr * 1.14], hr * 0.28, hr * 0.62 * 0.8, [PI / 2, 0, 0]);
    if (i % 2 === 0) for (let q = -1; q <= 1; q++) ha.sph(COLLY_SHEEN[i % 4], [0, hr * 0.98, hr * (-0.1 + q * 0.12)], [hr * 0.1, hr * 0.26, hr * 0.12], [-0.5 + q * 0.2, 0, 0]);
    else ha.sph('#ffc83c', [hr * 0.35, hr * 0.92, -hr * 0.1], [hr * 0.1, hr * 0.22, hr * 0.06], [0, 0, -0.5]);
    for (const s of [-1, 1]) { ha.tor('#ffd23a', [s * hr * 0.47, hr * 0.14, hr * 0.74], hr * 0.255, hr * 0.06, [0, s * 0.62, 0]); ha.tor(bc, [s * hr * 0.42, hr * 0.12, hr * 0.77], hr * 0.34, hr * 0.03, [0, s * 0.45, 0], TAU, [1, 1, 0.5]); } // the yellow eye ring
    // blue-green gloss on the back, shoulders and head (iridescent overlay) + feather rows on the chest
    const sh = ['#2f4a8c', '#2d6a86', '#463c8c', '#277a76'][i % 4];
    for (let q = 0; q < 30; q++) { const th = 0.25 + hash(g, q + i * 7, 8) * 0.8, ph = hash(g, q + i * 7, 9) * TAU; const p = onEll(0.325 * u, 0.3 * u, 0.36 * u, th, ph); body.sl(sh, p, [0.042 * u, 0.014 * u, 0.036 * u], [0.3, 0, 0]); }
    body.sph(sh, [0, 0.22 * u, -0.12 * u], [0.2 * u, 0.06 * u, 0.2 * u]); ha.sph(sh, [0, hr * 0.55, -hr * 0.25], [hr * 0.7, hr * 0.28, hr * 0.5]);
    scaleRows(body, 0.325 * u, 0.295 * u, 0.37 * u, 4, 7, 1.3, 0.3, 1.7, 0.042 * u, 0.028 * u, '#3c3c54', '#34344a');
    body.sph(COLLY_SHEEN[i % 4], [0, 0.18 * u, -0.1 * u], [0.22 * u, 0.12 * u, 0.2 * u]);
  }
  const bodyM = body.mesh(); bp.add(bodyM); head.add(ha.mesh());
  const jaw = G3(head, [0, -hr * 0.2, hr * 0.98]); { const ja = new Acc(); ja.cone(kind === 'colly' ? COLLY_BEAK[i % 4] : P.beak, [0, 0, hr * 0.2], hr * 0.22, hr * 0.42, [PI / 2, 0, 0]); jaw.add(ja.mesh()); }
  const er = hr * (kind === 'colly' ? 0.25 : 0.27); const eyes = eyeMesh(hr * 0.43, hr * 0.8, er, kind === 'colly' ? '#c8791a' : '#3a2418'); eyes.position.set(0, hr * 0.14, 0); head.add(eyes);
  // wings: covert rows and barring on the partridge
  const wo = kind === 'partridge' ? { bars: '#5a3320', edge: '#f1dcb2', rows: ['#c9966a', '#e3c394'], nf: 5 } : kind === 'colly' ? { rows: ['#3a3a58', '#2d2d44'], nf: 4 } : kind === 'dove' ? { rows: ['#c9c3e0', '#b2abd2'], nf: 4 } : { rows: ['#f6e8cf', '#efdcb8'], nf: 4 };
  const wing = [-1, 1].map((s) => { const w = G3(bp, [s * 0.30 * u, 0.12 * u, 0.0]); w.add(wingMesh(s, u, P.wing, P.wing2, kind === 'hen' ? '#e4cfa8' : kind === 'colly' ? '#4a4c68' : P.wing2, kind === 'dove' ? 1.15 : 1, wo)); return w; });
  // legs and curling toes
  const leg = [], foot = [], toes = []; for (const s of [-1, 1]) { const l = G3(bp, [s * 0.13 * u, L - hb, 0.02 * u]); const lm = legMesh(u, L, P.leg); l.add(lm.shaft); leg.push(l); const f = G3(l, [0, -L, 0]); f.add(lm.toes); foot.push(f); toes.push(f); }
  return { kind, g, i, u, L, hb, root, bp, bodyM, neck, head, eyes, jaw, tail, wing, leg, foot, toes, hr, stride: kind === 'hen' ? 0.15 : kind === 'colly' ? 0.16 : kind === 'dove' ? 0.14 : 0.1, st: newState(), seed: r(99), long: 0 };
}

const SWAN_REST = [0.62, 0.30, -0.16, -0.36, -0.12, 0.26]; const GOOSE_REST = [0.5, 0.26, 0.08, -0.04, 0.02, 0.2]; // cumulative neck direction (rad from vertical) per bone
/** goose / swan: a 6-bone neck chain (S curve), so a dip, a graze or a preen bends it smoothly from the base to the head */
function makeLong(kind, g, i) {
  const swan = kind === 'swan'; const r = (k) => hash(g * 50 + 11, i, k);
  const u = (swan ? 0.6 : 0.5) * (0.93 + 0.14 * r(1)) * (swan && i === 6 ? 0.9 : 1); const L = swan ? 0 : 0.17 * u; const by = (swan ? 0.2 : 0.26) * u; const hb = swan ? 0.1 * u : L + by * 0.85;
  const body = '#fcfcfa', belly = '#ffffff', beakC = swan ? ['#ff8c2a', '#ff9a3c', '#f98a20', '#ff7f2a', '#ffa03a', '#f7822a', '#ff9232'][i % 7] : ['#ff9a2e', '#ffb12e', '#f58a20', '#ffa63a', '#ff8f2a', '#ffb83a'][i % 6];
  const grey = !swan && (i === 1 || i === 4) ? '#e6e8ee' : body;
  const root = G3(null); const bp = G3(root, [0, hb, 0]); const A = new Acc();
  const bz = (swan ? 0.42 : 0.38) * u;
  A.sph(grey, [0, 0, 0], [(swan ? 0.24 : 0.27) * u, by, bz]); A.sph(belly, [0, -0.06 * u, 0.1 * u], [0.22 * u, by * 0.8, bz * 0.7]);
  if (swan) { // arched wings (busk) with layered feather rows, pointed raised tail
    for (const s of [-1, 1]) { A.sph('#ffffff', [s * 0.17 * u, 0.12 * u, -0.06 * u], [0.1 * u, 0.15 * u, 0.3 * u], [0.2, s * 0.08, s * 0.15]); A.sph('#f1f6fb', [s * 0.19 * u, 0.2 * u, -0.1 * u], [0.06 * u, 0.1 * u, 0.24 * u], [0.25, 0, s * 0.2]);
      for (let q = 0; q < 6; q++) A.sl(q % 2 ? '#e9f0f8' : '#f8fbff', [s * (0.185 + 0.004 * q) * u, (0.26 - q * 0.0) * u - 0.0, (0.1 - q * 0.075) * u], [0.04 * u, 0.1 * u, 0.045 * u], [0.25, 0, s * 0.3]); }
    A.sph('#ffffff', [0, 0.1 * u, -0.43 * u], [0.1 * u, 0.07 * u, 0.2 * u], [-0.3, 0, 0]);
  } else { A.sph('#f2f3f6', [0, 0.1 * u, -0.1 * u], [0.25 * u, 0.2 * u, 0.3 * u]); A.sph(grey, [0, 0.08 * u, -0.43 * u], [0.14 * u, 0.09 * u, 0.2 * u], [-0.35, 0, 0]); scaleRows(A, 0.265 * u, 0.25 * u, 0.375 * u, 3, 6, 1.5, 0.28, 1.5, 0.05 * u, 0.03 * u, '#f4f5f8', '#e8eaf0'); }
  const sc = SCARF[i % 6];
  if (!swan) { // knit scarf tail hanging on the chest with the red heart
    A.sph(sc[0], [0.1 * u, -0.02 * u, 0.4 * u], [0.06 * u, 0.2 * u, 0.025 * u], [0, 0, -0.1]); for (let q = 0; q < 4; q++) A.sph(q % 2 ? sc[1] : sc[0], [0.1 * u - 0.01 * u * q, (0.1 - q * 0.075) * u, 0.425 * u], [0.065 * u, 0.04 * u, 0.02 * u]); A.heart(RED, [0.1 * u, -0.16 * u, 0.44 * u], 0.04 * u);
    for (let q = -1; q <= 1; q++) A.cyl(sc[0], [0.1 * u + q * 0.03 * u, -0.26 * u, 0.4 * u], 0.008 * u, 0.06 * u);
  } else A.heart(RED, [0, -0.02 * u, 0.4 * u], 0.045 * u);
  const bodyM = A.mesh(); bp.add(bodyM);
  // the six-bone neck: bone q runs along its local +y; every bone carries a tapered tube and a joint ball
  const NB = 6; const nH = swan ? 0.6 * u : 0.46 * u; const lb = nH / NB; const nr = (s) => (swan ? 0.1 : 0.115) * u * (1 - s * 0.36);
  const root0 = G3(bp, [0, 0.12 * u, 0.3 * u]); const bones = [];
  for (let q = 0; q < NB; q++) {
    const grp = q ? G3(bones[q - 1], [0, lb, 0]) : root0; const N = new Acc(); const s0 = q / NB, s1 = (q + 1) / NB; N.tube(grey, [0, 0, 0], [0, lb, 0], nr(s0), nr(s1)); N.sph(grey, [0, lb, 0], nr(s1) * 0.96); if (!q) N.sph(grey, [0, 0, 0], nr(0) * 0.96);
    if (!swan && q < 3) { const ty = lb * 0.5; N.tor(q % 2 ? sc[1] : sc[0], [0, ty, 0], nr(s0 + 0.04) * 1.04, 0.036 * u, [PI / 2, 0, 0]); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; N.sph(sc[k % 2], [cos(a) * nr(s0) * 1.05, ty + (k % 2) * 0.02 * u, sin(a) * nr(s0) * 1.05], 0.014 * u); } }
    if (swan && q === 0) { for (const s of [-1, 1]) N.cone(BOWS[i % 7], [s * 0.07 * u, lb * 0.35, 0.1 * u], 0.065 * u, 0.12 * u, [0, 0, s * PI / 2]); N.sph(BOWS[i % 7], [0, lb * 0.35, 0.1 * u], [0.04 * u, 0.04 * u, 0.04 * u]); }
    grp.add(N.mesh()); bones.push(grp);
  }
  const hr = (swan ? 0.165 : 0.185) * u; const head = G3(bones[NB - 1], [0, lb + hr * 0.45, hr * 0.35]); const H = new Acc();
  H.sph(grey, [0, 0, 0], [hr, hr * 0.95, hr * 1.08]); for (const s of [-1, 1]) H.sph('#ff8f9c', [s * hr * 0.68, -hr * 0.2, hr * 0.62], [hr * 0.17, hr * 0.12, hr * 0.06], [0, s * 0.6, 0]);
  const bl = hr * (swan ? 1.05 : 0.8);
  H.cone(beakC, [0, -hr * 0.1, hr * 1.1 + bl * 0.12], hr * 0.4, bl, [PI / 2, 0, 0]); if (swan) { H.sph('#26262e', [0, -hr * 0.02, hr * 1.02], [hr * 0.3, hr * 0.2, hr * 0.14]); }
  head.add(H.mesh()); const eyes = eyeMesh(hr * 0.46, hr * 0.74, hr * 0.31, '#2a1a10'); eyes.position.set(0, hr * 0.2, 0); head.add(eyes);
  const tail = G3(bp, [0, 0.07 * u, -0.38 * u]);
  const wing = []; // goose wings (swan wings are part of the body)
  if (!swan) for (const s of [-1, 1]) { const w = G3(bp, [s * 0.3 * u, 0.1 * u, 0.0]); w.add(wingMesh(s, u * 1.2, grey, '#eceef2', '#d3d6df', 1, { rows: ['#f4f5f8', '#e2e5ec'], nf: 4 })); wing.push(w); }
  const leg = [], foot = [], toes = [];
  if (!swan) for (const s of [-1, 1]) { const l = G3(bp, [s * 0.12 * u, L - hb, 0.02 * u]); const a = new Acc(); a.cyl(beakC, [0, -L / 2, 0], 0.03 * u, L); l.add(a.mesh()); const fo = G3(l, [0, -L, 0]); const ft = new Acc(); for (let k = -1; k <= 1; k++) ft.sph(beakC, [k * 0.07 * u, 0.006 * u, 0.1 * u], [0.04 * u, 0.012 * u, 0.12 * u], [0, k * 0.35, 0]); ft.sph(beakC, [0, 0.006 * u, 0.1 * u], [0.1 * u, 0.01 * u, 0.1 * u]); fo.add(ft.mesh()); leg.push(l); foot.push(fo); toes.push(fo); }
  const out = { kind, g, i, u, L, hb, root, bp, bodyM, neck: root0, bones, lb, NB, head, eyes, tail, wing, leg, foot, toes, hr, stride: 0.2, st: newState(), seed: r(99), long: 1, swan, chain: 1, eggDrop: 0.075 * u / 0.5 };
  out.neckTop = [0, nH, 0]; return out;
}

// ---------------------------------------------------------------- posing one bird from its state (plus the always-on life layer)
const GG = { f: 0, lift: 0 };
function gait2(d, k, S) { let ph = d / S + 0.5 * k; ph -= floor(ph); const A = 0.3 * S; if (ph < 0.6) { GG.f = A * (1 - ph / 0.3); GG.lift = 0; } else { const q = (ph - 0.6) / 0.4; GG.f = -A + 2 * A * smooth(q); GG.lift = sin(PI * q); } return GG; }
const blinkAt = (t, seed) => { const P = 3.1 + seed * 2.3; const l = fr((t + seed * 17.3) / P) * P; return l < 0.16 ? sin(PI * l / 0.16) : 0; };
const _cumRest = (arr) => arr; // cumulative neck direction targets are listed as arrays of absolute angles
const PREEN_SWAN = [-0.5, -0.95, -1.45, -1.95, -2.3, -2.6], PREEN_GOOSE = [-0.4, -0.8, -1.2, -1.6, -1.9, -2.1], DIP_W = [0.45, 0.25, 0.15, 0.1, 0.05, 0], PK_W = [0.28, 0.3, 0.26, 0.16, 0, 0];
function applyChain(b, st, t) {
  const rest = b.swan ? SWAN_REST : GOOSE_REST, pre = b.swan ? PREEN_SWAN : PREEN_GOOSE; const sd = b.seed; let prev = 0, tot = 0; const p = st.preen; const NB = b.NB;
  const bend = 0.05 * holdSig(t, sd + 0.2, 1.1, 0.5) * (1 - p); const hyN = clamp(st.hy, -1.9, 1.9) * 0.6;
  for (let q = 0; q < NB; q++) {
    const cum = lerp(rest[q], pre[q], p); let rel = cum - prev; prev = cum;
    rel += st.neck * DIP_W[q] * 1.0 + st.pk * 1.9 * PK_W[q] + bend * (q > 0 ? (q % 2 ? 1 : -1) : 0) + (q === 0 ? 0.02 * sin(TAU * (t * 0.45 + sd)) : 0);
    const bo = b.bones[q]; bo.rotation.order = 'YXZ'; bo.rotation.set(rel, (hyN / NB) * 1.0 + (q < 3 ? st.preenSide * 0.3 * p : 0), 0); tot += rel;
  }
  const nib = st.preen * 0.1 * sin(TAU * 4.5 * t);
  b.head.rotation.set(st.hp - tot * 0.92 + nib + 0.5 * p, clamp(st.hy, -1.9, 1.9) * 0.4 * (1 - p) + st.preenSide * 0.2 * p, st.hroll + st.preenSide * 0.5 * p);
}
function applyBird(b, st, t, A) {
  const R = b.root;
  if (!st.vis) { R.visible = false; R.position.set(0, -60, 0); return; }
  R.visible = true; const sy = st.sy * st.sc, sxz = st.sc / sqrt(st.sy) * (1 + st.puff * 0.5);
  R.position.set(st.x, st.y + st.dy, st.z); R.rotation.set(0, st.yaw, st.roll, 'XYZ'); R.scale.set(sxz, sy * (1 + st.puff * 0.25), sxz);
  const quiet = st.still ? 0.25 : 1; const sd = b.seed; const bf = 0.4 + 0.2 * sd; // breathing 0.4-0.6 Hz, own tempo
  const br = sin(TAU * (t * bf + sd)) * quiet;
  b.bodyM.scale.set(1 + 0.012 * br + 0.05 * st.coo, 1 + 0.02 * br + 0.04 * st.coo, 1 + 0.012 * br + 0.07 * st.coo);
  const sw = holdSig(t, sd + 0.5, 1.3, 0.5); // the body settles in small shifts, not in a loop
  b.bp.rotation.set(-st.pitch + 0.014 * sw * A * quiet, 0, 0.022 * holdSig(t, sd + 0.9, 1.6, 0.5) * A * quiet);
  b.bp.position.y = b.hb - st.sit * (b.long && !b.swan ? 0.075 * b.u / 0.5 : 0.03) + st.bob;
  const eo = st.fly ? 0.3 : 1; const bl = max(blinkAt(t, sd), st.blinkSlow); b.eyes.scale.y = 1 - 0.92 * bl * eo;
  // head and neck (idle glances belong to the timelines; here: limits)
  if (b.chain) applyChain(b, st, t);
  else {
    const hy = clamp(st.hy + st.preenSide * 2.0 * st.preen, -2.3, 2.3); const nib = st.preen * 0.12 * sin(TAU * 5 * t);
    b.neck.rotation.set(st.neck + st.pk * 0.95, 0, 0); b.head.rotation.set(st.hp + 0.7 * st.pk + 0.55 * st.preen + nib, hy, st.hroll + st.preenSide * 0.35 * st.preen);
    let hz = st.hz; let hbob = 0;
    if (st.hold && (st.moving || st.rest < 0.6) && b.stride) { const ph = fr(st.d / b.stride); const a = 0.3 * b.stride; hz += (ph < 0.6 ? a * (1 - ph / 0.3) : -a + 2 * a * smooth((ph - 0.6) / 0.4)) * st.hold; hbob = 0.0; }
    b.head.position.set(0, 0.14 * b.u - 0.06 * b.u * st.preen - 0.05 * b.u * st.pk + hbob, 0.12 * b.u + hz - 0.05 * b.u * st.preen);
    b.jaw.rotation.x = 0.28 * st.sing * (0.5 + 0.5 * sin(TAU * 7 * t)) + 0.05 * st.coo;
  }
  // wings
  if (b.wing.length) {
    const fold = -1.45, open = 0.2; const ang = fold + (open - fold) * st.wo + st.wamp * sin(TAU * st.flap) + st.stretch * 0.9;
    for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1; const w = b.wing[s]; const pr = (st.preenSide === sg ? 1 : 0) * st.preen * 0.5; w.rotation.z = sg * (ang + pr + 0.0) + sg * st.wcover * 0.0; w.rotation.y = -sg * 0.35 * st.wamp * cos(TAU * st.flap) * st.wo - sg * st.wcover * 0.9; w.rotation.x = st.wcover * 0.5; }
  }
  b.tail.rotation.x = (b.kind === 'hen' ? 0 : -0.25) - st.tail; b.tail.rotation.z = st.wiggle * 0.25 * sin(TAU * t * 6);
  // legs
  if (b.leg.length) {
    for (let k = 0; k < 2; k++) {
      const l = b.leg[k]; let f = 0, lift = 0, kick = k ? st.kick1 : st.kick0;
      if (st.fly) { l.rotation.x = -1.15 * st.tuck + 0.6 * st.flare * (1 - st.tuck); l.scale.y = 1 - 0.5 * st.tuck; l.visible = true; b.toes[k].rotation.x = -0.9 * st.tuck; continue; }
      if (st.sit > 0.01) { l.scale.y = max(0.05, 1 - st.sit * 0.95); l.rotation.x = 0; continue; }
      if (st.moving) { gait2(st.d, k, b.stride); f = GG.f; lift = GG.lift; }
      else if (st.rest < 0.6) { gait2(st.d, k, b.stride); const q = clamp((st.rest - 0.12 * k) / 0.3); f = GG.f * (1 - smooth(q)); lift = bump(q) * (abs(GG.f) > 0.002 ? 1 : 0); }
      const Lg = b.L + st.bob + (st.sit > 0 ? 0 : 0); const th = -atan(f / Lg); const lenK = Lg / b.L;
      if (kick > 0.001) { l.rotation.x = -1.25 * kick; l.scale.y = 1 - 0.25 * kick; b.toes[k].rotation.x = -0.7 * kick; } else { l.rotation.x = th; l.scale.y = lenK * (1 / cos(th)) * (1 - 0.5 * lift); b.toes[k].rotation.x = -th - 1.0 * lift + 0.3 * (st.scratch ? 1 : 0); }
      l.scale.y = max(0.05, l.scale.y); l.visible = true;
    }
  }
}

// ---------------------------------------------------------------- idle layer: gaze and glances (move, hold, move; the head leads the body)
function idleGaze(b, st, t, A, welcomeTo) {
  const sd = b.seed; const kids = kidsAt(t); const dx = kids.p[0] - st.x, dz = kids.p[2] - st.z; const near = hypot(dx, dz) < 22;
  const h1 = holdSig(t, sd), h2 = holdSig(t, sd + 0.31, 1.0), h3 = holdSig(t, sd + 0.62, 1.4, 0.4);
  const wl = near ? smooth((holdSig(t, sd + 0.17, 1.3, 0.4) - 0.1) * 2.2) * 0.8 : 0; // the head leads: it turns toward the children before anything else moves
  const want = clamp(angDiff(st.yaw, atan2(dx, dz)), -1.25, 1.25);
  st.hy += 0.55 * h1 * A + wl * want * min(1, A + 0.3) * (1 - 0.6 * abs(h1));
  st.hp += 0.14 * h2 * A - 0.04 * wl; st.hroll += 0.16 * h3 * A * (1 - wl);
  if (welcomeTo) { const w = welcomeTo.w; if (w > 0) { const wy = clamp(angDiff(st.yaw, atan2(welcomeTo.x - st.x, welcomeTo.z - st.z)), -1.45, 1.45); st.hy = st.hy * (1 - w) + wy * w; } }
}
const WEL = { x: 0, z: 0, w: 0 };
/** weight of the "welcome" glance (group k-1 turns its head to the newcomer group k during its first gift line, >= 0.8 s, soft in/out) */
function welcomeW(k, t) { const a = GIFT[k - 1][0] - 0.6, b = a + 2.6; return smooth(ramp(t, a, a + 0.45)) * (1 - smooth(ramp(t, b - 0.5, b))); }
function groupAmp(k, t, sung) { return sung === k ? 1 : t > 254 ? 0.7 : 0.4; }

// ---------------------------------------------------------------- the CAST module (v2 when it exists, else v1): childPose(name, t) -> { pos, head, handL, handR }, sledFrame, sledPoint
let CASTM = null;
const castReady = (async () => { if (globalThis.__A2_NO_CAST) return; for (const f of ['./TwelveCast2.js', './TwelveCast.js']) { try { CASTM = await Promise.race([import(/* @vite-ignore */ f), new Promise((_, rej) => setTimeout(() => rej(new Error('cast import timeout')), 6000))]); return; } catch (e) { CASTM = null; } } })();
const _sf = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 }, _sp = { x: 0, y: 0, z: 0 };
/** pure helper: a hop/flight between two points over [t0,t1] (smooth, arc, flapping <= 5.5 Hz) written into the state */
function hopFly(st, t, t0, t1, A, B, arc, yawEnd, o = {}) {
  const u = clamp((t - t0) / (t1 - t0)); const e = o.lin ? u : smooth(u); st.x = lerp(A[0], B[0], e); st.z = lerp(A[2], B[2], e); st.y = lerp(A[1], B[1], e) + arc * 4 * u * (1 - u);
  st.fly = 1; st.wo = 1; st.wamp = 0.85; st.flap = (t - t0) * (o.hz || 5.0); st.tuck = 0.55 * (1 - smooth(ramp(u, 0.6, 1))); st.flare = smooth(ramp(u, 0.6, 1)); st.tail = 0.25 + 0.3 * st.flare; st.vspeed = hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) / (t1 - t0);
  const yaw0 = o.yaw0 ?? atan2(B[0] - A[0], B[2] - A[2]); st.yaw = lerpAng(yaw0, yawEnd, smooth(ramp(u, 0.55, 1))); st.pitch = 0.3 * sin(PI * min(1, u * 1.2)) * (1 - u) + 0.6 * smooth(ramp(u, 0.75, 1)); st.sy *= 1 - 0.08 * bump((t - t1 + 0.1) / 0.3);
}
// partridge perches: the tip is the mark (the sung line is always sung on it); two higher perches for V9 (a bare twig each is requested from the world)
const PERCH = [[-2.4, 1.65, 10.4], [-2.6, 2.35, 11.0], [-3.0, 3.0, 10.7]];

// ---------------------------------------------------------------- group 1: the partridge
function groupPartridge() {
  const b = makeSmall('partridge', 1, 0); const M = MARKS[1][0]; const mk = M.p; const bird = b; void bird;
  const T = [4.4, 4.95, 5.5, 5.95, 6.4, 6.8, 7.1, 7.5];
  const Pp = [[-22, 9, 6], [-13, 7.4, 4.4], [-6.6, 6.0, 6.6], [-3.0, 5.0, 5.9], [0.4, 3.9, 8.6], [0.6, 3.0, 11.8], [-0.9, 2.3, 13.0], [mk[0], mk[1], mk[2]]];
  const ef = entryFlight(Pp, 6.2, 1.9, 0.2); const path = ef.path, FT = ef.FT; const v = [0, 0, 0]; void T;
  const yawIn = lensYawAt(1, mk[0], mk[2], 6.2) ?? atan2(Pp[7][0] - Pp[6][0], Pp[7][2] - Pp[6][2]);
  const nanaHat = (t, out) => {
    if (CASTM && CASTM.childPose) { try { const p = CASTM.childPose('Nana', t); if (p && p.head) { out[0] = p.head[0]; out[1] = p.head[1] + 0.03; out[2] = p.head[2]; return out; } } catch (e) { /* fall through */ } }
    const rp = rideAt(RIDE_T1); out[0] = rp.p[0] + 0.1; out[1] = rp.p[1] + 1.12; out[2] = rp.p[2] + 0.0; return out;
  };
  const hp2 = [0, 0, 0], tmp = [0, 0, 0];
  const tHat = 300.0; const hatFly = 4.4; const tHat0 = tHat - hatFly; const truckDir = (x, z) => atan2(-10.6 - x, 15.6 - z);
  b.tl = (t, st, A) => {
    if (t < ef.t0 - 0.05) return; st.vis = 1; st.amp = A; st.hold = 1;
    let yaw = M.h; const tLand = 6.2; st.sc = 1;
    if (t >= 297.5) nanaHat(tHat, hp2);
    if (t < tLand) { // flight in
      path.at(t, tmp); st.x = tmp[0]; st.y = tmp[1]; st.z = tmp[2]; pathVel(path, t, v); const sp = hypot(v[0], v[1], v[2]);
      st.fly = 1; st.wo = 1; st.wamp = 0.85; st.flap = phaseAt(FT, t); st.tuck = 1 - 0.4 * smooth(ramp(t, tLand - 0.9, tLand - 0.2)); st.tail = 0.25;
      const hv = hypot(v[0], v[2]); st.yaw = hv > 0.5 ? atan2(v[0], v[2]) : yawIn; if (t > tLand - 0.55) st.yaw = yawIn; st.pitch = clamp(atan2(v[1], max(0.5, hv)), -0.7, 0.7) * 0.8;
      const fl = smooth(ramp(t, tLand - 0.75, tLand - 0.1)); st.flare = fl; st.pitch = lerp(st.pitch, 0.85, fl); st.vspeed = sp;
      st.roll = clamp(-0.12 * angDiff(atan2(v[0], v[2]), yawIn) * (1 - fl), -0.6, 0.6); st.hp = -0.2 * (1 - fl); return;
    }
    // perched poses; V9 "on guard": hop up two perches after Nana walks off, back on the tip for the sung line
    const tt = t - tLand; let px = mk[0], py = mk[1], pz = mk[2]; let flying = false;
    const H1 = [155.4, 156.5], H2 = [157.7, 158.9], H3 = [169.9, 171.9];
    if (t >= H1[0] && t < H3[1]) {
      if (t < H1[1]) { hopFly(st, t, H1[0], H1[1], PERCH[0], PERCH[1], 0.18, M.h); flying = true; }
      else if (t < H2[0]) { px = PERCH[1][0]; py = PERCH[1][1]; pz = PERCH[1][2]; }
      else if (t < H2[1]) { hopFly(st, t, H2[0], H2[1], PERCH[1], PERCH[2], 0.18, M.h); flying = true; }
      else if (t < H3[0]) { px = PERCH[2][0]; py = PERCH[2][1]; pz = PERCH[2][2]; }
      else { hopFly(st, t, H3[0], H3[1], PERCH[2], PERCH[0], 0.3, M.h); flying = true; }
    }
    if (flying) { idleGaze(b, st, t, A * 0.4, null); return; }
    st.x = px; st.y = py; st.z = pz;
    // landing absorb, hop-turn from the approach heading to the mark heading, fluff
    const turn = smooth(ramp(t, 6.6, 7.2)); yaw = lerpAng(yawIn, M.h, turn * (1 - (lensAt(1, t, {})?.u ?? 0)));
    st.wo = 1 - smooth(ramp(t, tLand, tLand + 0.35)); st.wamp = 0.5 * st.wo; st.flap = phaseAt(FT, 7.6) + (t - tLand) * 4; st.flare = 0.4 * (1 - smooth(ramp(t, tLand, tLand + 0.3)));
    st.sy = 1 - 0.1 * bump((t - tLand) / 0.35); st.dy = 0.045 * bump((t - 7.9) / 0.3) * sin(PI * clamp((t - 7.9) / 0.3)) + 0.03 * bump((t - 8.15) / 0.3);
    st.moving = 0; st.rest = tt; st.yaw = yaw; st.pitch = 0;
    // V9 on guard: head turned toward the truck while Nana leaves, then scanning slowly
    if (t >= H1[1] && t < H3[0]) { const g = smooth(ramp(t, H1[1], H1[1] + 0.6)) * (1 - smooth(ramp(t, 168.8, H3[0]))); const dn = truckDir(px, pz); st.hy += clamp(angDiff(M.h, dn), -1.9, 1.9) * g * (0.85 + 0.15 * holdSig(t, 0.77)); st.hp += -0.12 * g; st.sy *= 1 + 0.03 * g; st.tail += 0.2 * g; }
    // gaps between the sung lines: now and then a preen, a tail flick, a look at the bark
    if (t > 9 && t < 288 && !flying) { const pr = pulse(t, floor(t / 13.0) * 13.0 + 3.0 + 4.0 * hash(floor(t / 13.0), 7, 1), 2.2); const sungNow = PARTRIDGE_LINE.some((l) => t > l[0] - 0.6 && t < l[1] + 0.4); st.preen = max(st.preen, pr * (sungNow ? 0 : 1)); st.preenSide = hash(floor(t / 13.0), 3, 2) < 0.5 ? -1 : 1; }
    { const tf = pulse(t, floor(t / 9.0) * 9.0 + 2.0 + 5.0 * hash(floor(t / 9.0), 5, 3), 0.45); st.tail += 0.5 * tf; }
    const sung = A; const v1 = 0;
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
    // V11: whistles toward the summit (three calls, beak open <= 15 degrees, throat puffed)
    for (const w0 of [243.3, 245.1, 246.9]) { const wv = pulse(t, w0, 1.1, 0.3); if (wv > 0) { st.sing = max(st.sing, 0.55 * wv); st.coo = max(st.coo, 0.6 * wv); st.hp -= 0.32 * wv; st.tail += 0.15 * wv; } }
    // V12: stays on the pear-tree perch, ta-da with wings out on 'tree' (~287.2); its only later flight is onto Nana's hat at 300.0 (2.8 s, <= 2 m/s)
    if (t >= tHat0 - 0.6 && t < tHat0) { st.sy *= 1 - 0.1 * smooth(ramp(t, tHat0 - 0.5, tHat0)); st.hy += clamp(angDiff(M.h, atan2(hp2[0] - mk[0], hp2[2] - mk[2])), -1.9, 1.9) * smooth(ramp(t, tHat0 - 0.6, tHat0 - 0.2)); st.yaw = lerpAng(M.h, atan2(hp2[0] - mk[0], hp2[2] - mk[2]), smooth(ramp(t, tHat0 - 0.4, tHat0))); }
    else if (t >= tHat0 && t < tHat) { // ~5.8 m flight, glide with bowed wings, flare and a smooth landing on the hat
      const u = clamp((t - tHat0) / hatFly); const e = 0.6 * u + 0.4 * smooth(u); nanaHat(tHat, hp2); st.x = lerp(mk[0], hp2[0], e); st.z = lerp(mk[2], hp2[2], e); st.y = lerp(mk[1], hp2[1], e) + 0.55 * sin(PI * u) * (1 - u * 0.3);
      const yy = atan2(hp2[0] - mk[0], hp2[2] - mk[2]); st.fly = 1; st.wo = 1; st.wamp = 0.85 * (1 - 0.45 * smooth(ramp(u, 0.3, 0.6)) * (1 - smooth(ramp(u, 0.7, 0.9)))); st.flap = (t - tHat0) * 4.4; st.tuck = 0.6 * (1 - smooth(ramp(u, 0.6, 1))); st.yaw = yy; st.tail = 0.3 + 0.3 * smooth(ramp(u, 0.7, 1));
      st.pitch = 0.25 * sin(PI * min(1, u * 1.4)) * (1 - u) + 0.6 * smooth(ramp(u, 0.75, 1)); st.flare = smooth(ramp(u, 0.65, 1)); st.sit = 0; st.vspeed = hypot(hp2[0] - mk[0], hp2[1] - mk[1], hp2[2] - mk[2]) / hatFly; st.preen = 0; st.hy = 0; st.hp = 0;
    } else if (t >= tHat) { // sits on Nana's hat (follows it); settles, fluffs, looks round
      nanaHat(t, tmp); st.x = tmp[0]; st.y = tmp[1]; st.z = tmp[2]; st.yaw = 0; st.rest = t - tHat; st.sit = 0; st.wo = 1 - smooth(ramp(t, tHat, tHat + 0.35)); st.wamp = 0.5 * st.wo; st.flap = (t - tHat) * 4; st.sy *= 1 - 0.1 * bump((t - tHat) / 0.35); st.preen = 0; st.fly = 0; st.vspeed = 0;
    }
    idleGaze(b, st, t, A * 0.8, null);
  };
  return { birds: [b], ready: castReady };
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


/** an entrance flight at a legal speed (<= vmax m/s): drops the earliest waypoints until the remaining path can be flown between tMin and tLand */
// waypoint times by chord length so the cruise speed is constant, with a flare in the last 20 % (never a spline sprint into a landing)
function chordT(W, t0, t1, flare = 0.2) { const ch = [0]; for (let q = 1; q < W.length; q++) ch.push(ch[q - 1] + hypot(W[q][0] - W[q - 1][0], W[q][1] - W[q - 1][1], W[q][2] - W[q - 1][2])); const L = ch[ch.length - 1]; const k = (u) => (u < 1 - flare ? 1 : 1 / (1 - 0.7 * (u - (1 - flare)) / flare)); const cum = (u) => { let r = 0; const n = 120; for (let i = 0; i < n; i++) r += k((i + 0.5) * u / n) * u / n; return r; }; const N = cum(1); return ch.map((c) => t0 + (t1 - t0) * cum(c / L) / N); }
function pathLen(W) { let L = 0; for (let q = 1; q < W.length; q++) L += hypot(W[q][0] - W[q - 1][0], W[q][1] - W[q - 1][1], W[q][2] - W[q - 1][2]); return L; }
function entryFlight(P0, tLand, vmax = 1.9, tMin = 0.2) {
  const vm = vmax * 0.86; let P = P0.map((p) => p.slice()); const dist = (a, b) => hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = (A) => { let L = 0; for (let i = 1; i < A.length; i++) L += dist(A[i - 1], A[i]); return L; };
  // time per unit length: cruise at vm, then the last 22 % slows to a quarter speed (a flare, never a stop from full speed)
  const k = (u) => (u < 0.78 ? 1 : 1 / (1 - 0.75 * (u - 0.78) / 0.22)); const tot = (A) => { const L = len(A); let r = 0; for (let i = 0; i < 200; i++) r += k((i + 0.5) / 200) / 200; return r * L / vm; };
  while (tot(P) > tLand - tMin - 0.0 && P.length > 3) P.shift();
  const L = len(P); const dur = Math.max(tot(P), 1.0); const t0 = tLand - dur; const T = [t0]; let c = 0; const cum = (u) => { let r = 0; const n = 100; for (let i = 0; i < n; i++) { const w = u / n; r += k((i + 0.5) * w) * w; } return r; }; const norm = cum(1);
  for (let i = 1; i < P.length; i++) { c += dist(P[i - 1], P[i]); T.push(t0 + dur * (cum(c / L) / norm)); }
  const path = new Path(P, T); return { path, FT: flapTable(path, t0 - 0.1, tLand + 0.1), t0, T, L, P };
}

// ---------------------------------------------------------------- group 2: two turtle doves (Coo = j0, Dee = j1): ledge nest-building from the holly, ribbon, heart heads, flight to the star arch
const mkFl = (wps, ts) => { const p = new Path(wps, ts); return { path: p, FT: flapTable(p, ts[0], ts[ts.length - 1] + 0.1), t0: ts[0], t1: ts[ts.length - 1] }; };
const HOLLY = [8.0, 0.4, 8.6]; const NEST = [0.45, 1.47, 8.45]; const STAR_PERCH = [[-0.35, 9.9, -38], [0.35, 9.9, -38]];
const TWIG_FLIGHTS = [19.0, 33.6, 51.0, 101.0]; export const A2_DOVE_TIMES = { twigLand: [30.1, 44.7, 62.1, 112.1], ribbonTuck: 87.6 }; const OWN_NEST = false; // Coo's four twig round trips (each 9.6 s: out 4.4, dwell 0.8, back 4.4; arrival 31.4, 47.7, 67.0, 113.0)
const RIBBON_FLIGHT = 70.2; const STAR_T0 = 241.6, STAR_T1 = 269.4; const NEST_SIT = 141.0;
const _twigGeo = (() => { const a = new Acc(); a.cyl('#7a5232', [0, 0, 0], 0.006, 0.13, [0, 0, PI / 2]); a.cyl('#8f6540', [0.035, 0.004, 0.0], 0.0035, 0.06, [0, 0.5, PI / 2 - 0.6]); return a.mesh(false); })();
function groupDoves() {
  const birds = [makeSmall('dove', 2, 0, 1.12), makeSmall('dove', 2, 1, 0.94)]; const land = ENTER[2].land;
  const base = [[14, 9, -4], [9.5, 6.4, 0.8], [5.0, 4.4, 7.0], [2.4, 3.1, 12.4], [0.7, 2.2, 11.3]];
  const nestG = new THREE.Group(); nestG.name = 'doveNest'; const twigs = [];
  for (let d = 0; d < 4; d++) for (let q = 0; q < 10; q++) { const m = _twigGeo.clone(); m.material = _twigGeo.material; const a = (q / 10 + d * 0.063 + hash(d, q, 1) * 0.04) * TAU; const rr = 0.15 + 0.012 * (hash(d, q, 2) - 0.5) + d * 0.004; m.position.set(NEST[0] + cos(a) * rr, NEST[1] + 0.012 + d * 0.012 + (q % 2) * 0.008, NEST[2] + sin(a) * rr); m.rotation.set(0, -a + PI / 2 + (hash(d, q, 3) - 0.5) * 0.5, (hash(d, q, 4) - 0.5) * 0.3); m.scale.setScalar(0.85 + 0.3 * hash(d, q, 5)); m.userData = { d, q, t0: TWIG_FLIGHTS[d] + 9.6 + 0.2 + q * 0.28 + (q ? 0.5 : 0) }; m.visible = false; nestG.add(m); twigs.push(m); }
  const rib = new Acc(); rib.tor('#d9263e', [0, 0, 0], 0.165, 0.008, [PI / 2, 0, 0]); for (const s of [-1, 1]) { rib.cone('#d9263e', [s * 0.03, 0.01, 0.17], 0.02, 0.07, [0, 0, s * PI / 2 + s * 0.3]); rib.tube('#b81d34', [s * 0.01, 0, 0.17], [s * 0.04, -0.03, 0.2], 0.007, 0.004); } rib.sph('#b81d34', [0, 0.005, 0.17], 0.014);
  const ribM = rib.mesh(false); ribM.position.set(NEST[0], NEST[1] + 0.03, NEST[2]); ribM.visible = false; nestG.add(ribM);
  birds.forEach((b, j) => { // the twig and ribbon the bird carries in its beak
    const hr = b.hr; const tw = _twigGeo.clone(); tw.material = _twigGeo.material; tw.scale.setScalar(1.0); tw.position.set(0, -hr * 0.12, hr * 1.35); tw.rotation.set(0, 0.5, 0.0); tw.visible = false; b.head.add(tw); b.twigM = tw;
    const rb = new Acc(); rb.tube('#d9263e', [-0.07, 0, 0], [0.07, -0.01, 0.01], 0.008, 0.008); rb.tube('#b81d34', [0.07, -0.01, 0.01], [0.1, -0.06, 0.02], 0.006, 0.006); rb.tube('#d9263e', [-0.07, 0, 0], [-0.1, -0.05, 0.0], 0.006, 0.006); const rbm = rb.mesh(false); rbm.position.set(0, -hr * 0.12, hr * 1.3); rbm.visible = false; b.head.add(rbm); b.ribM = rbm; });
  birds.forEach((b, j) => {
    const M = MARKS[2][j]; const mk = M.p; const T0 = 13.4; const tl = Math.min(land[j], 15.4 + 0.2 * j); const sx = j ? 1 : -1;
    const Tt = [T0, T0 + (tl - T0) * 0.32, T0 + (tl - T0) * 0.62, T0 + (tl - T0) * 0.8, tl - 0.22, tl];
    const P = base.map((p, q) => [p[0] + sx * 0.15, p[1] + (j ? 0.04 : 0), p[2]]); P.push([mk[0], mk[1], mk[2]]); P[4] = [mk[0] + (j ? 0.1 : -0.1), mk[1] + 0.55, mk[2] + 1.4];
    for (let q = 0; q < 4; q++) { P[q][0] += sx * 0.1 * (1 - q * 0.2); P[q][2] -= sx * 0.14 * (1 - q * 0.2); }
    const ef = entryFlight(P, tl, 1.9, 0.2); const path = ef.path, FT = ef.FT; void Tt; const yawLand = lensYawAt(2, mk[0], mk[2], tl) ?? atan2(mk[0] - P[4][0], mk[2] - P[4][2]); const faceS = M.h;
    // errand flights (list of {t0,t1,fl,...})
    const jobs = [];
    const roundTrip = (a0, tw, from, to, up, back, what, t_out = 5.3, dw = 0.8, t_back = 5.0) => {
      const o1 = a0 + t_out, b0 = o1 + dw, b1 = b0 + t_back; const dir = [to[0] - from[0], to[2] - from[2]];
      const outW = [[from[0], from[1], from[2]], [from[0] + (to[0] - from[0]) * 0.08, from[1] + 0.7, from[2] + 0.5], ...up, [to[0], to[1], to[2]]];
      const outT = chordT(outW, a0, o1, 0.15);
      const bw = [[to[0], to[1], to[2]], ...back, [from[0], from[1], from[2]]]; const bt = chordT(bw, b0, b1, 0.15);
      jobs.push({ t0: a0, t1: o1, fl: mkFl(outW, outT), carry: 0, land: to }, { t0: b0, t1: b1, fl: mkFl(bw, bt), carry: what, land: from, dwellFrom: o1, dwellTo: b0, dwellPos: to });
      void tw; void dir;
    };
    if (j === 0) for (const a0 of TWIG_FLIGHTS) roundTrip(a0, 0, [mk[0], mk[1], mk[2]], HOLLY, [[2.4, 2.0, 8.7], [4.4, 2.2, 8.8], [6.4, 1.7, 8.7]], [[6.4, 1.6, 8.7], [4.4, 2.1, 8.9], [2.4, 1.9, 8.7]], 1);
    if (j === 1) roundTrip(RIBBON_FLIGHT, 0, [mk[0], mk[1], mk[2]], [-7.25, 0.4, 10.85], [[-1.4, 3.2, 9.2], [-3.3, 4.3, 10.1], [-5.6, 2.6, 10.6]], [[-5.6, 2.5, 10.7], [-3.3, 4.3, 10.1], [-1.4, 3.2, 9.2]], 2, 6.6, 4.2, 6.6);
    // the great flight to the star arch (<= 2 m/s), wing clap at take-off; then perched on the arch
    { const S = STAR_PERCH[j]; const stW = [[mk[0], mk[1], mk[2]], [mk[0] + sx * 0.3, mk[1] + 1.2, mk[2] - 0.6], [0.0 + sx * 0.5, 5.0, 3.0], [sx * 1.0, 8.0, -6.0], [sx * 1.3, 9.6, -20.0], [sx * 0.6, 10.6, -33.0], [S[0], S[1] + 0.5, S[2] + 1.6], [S[0], S[1], S[2]]]; const f = mkFl(stW, chordT(stW, STAR_T0, STAR_T1, 0.14)); jobs.push({ t0: STAR_T0, t1: STAR_T1, fl: f, carry: 0, star: 1, land: S }); }
    for (const jb of jobs) { const pp = jb.fl.path.P; jb.yawL = atan2(jb.land[0] - pp[pp.length - 2][0], jb.land[2] - pp[pp.length - 2][2]); }
    b.tl = (t, st, A) => {
      if (t < ef.t0 - 0.05) return; st.vis = 1; st.amp = A; st.hold = 1;
      if (t < tl) { flightPose(path, FT, t, st, tl, yawLand, { ph: 0 }); return; }
      // errand flights
      for (const jb of jobs) {
        if (t >= jb.t0 && t < jb.t1) {
          const f = jb.fl; const dTo = t - jb.t0; flightPose(f.path, f.FT, t, st, jb.t1, jb.yawL, { amp: jb.star ? 0.8 : 0.85, tuck: 0.9 });
          if (jb.star) { const bu = fr((t - jb.t0) / 3.4); st.wamp *= bu < 0.62 ? 1 : 0.12 + 0.88 * (1 - smooth(ramp(bu, 0.62, 0.7))) * 0; st.wclap = 0; if (dTo < 0.7) st.wamp = 1.15; st.tuck = 0.7; }
          st.twig = jb.carry === 1 ? 1 : 0; st.hp = -0.1; b.ribbon = jb.carry === 2; st.puff = 0; if (jb.carry === 2) st.twig = 2; return;
        }
        if (jb.dwellFrom !== undefined && t >= jb.dwellFrom && t < jb.dwellTo) { // perched on the holly / basket: picks up its twig or ribbon
          const p = jb.dwellPos; st.x = p[0]; st.y = p[1]; st.z = p[2]; st.yaw = atan2(jb.land[0] - p[0], jb.land[2] - p[2]); afterLanding(st, t, jb.dwellFrom); const g = t - jb.dwellFrom; st.pk = pulse(t, jb.dwellFrom + 0.15, 0.55) * 0.9; st.twig = g > 0.5 ? (jb.carry === 2 ? 2 : 1) : 0; st.hp += -0.15 * smooth(ramp(g, 0.5, 0.7)); return;
        }
      }
      const lastJob = jobs.filter((jb) => t >= jb.t1 && !jb.dwellFrom).length; void lastJob;
      const star = t >= STAR_T1; const P0 = star ? STAR_PERCH[j] : mk; const lastJ = jobs.filter((jb) => jb.t1 <= t).sort((a, c) => c.t1 - a.t1)[0]; const landT = star ? STAR_T1 : lastJ ? lastJ.t1 : tl; const yawS = lastJ ? lastJ.yawL : yawLand;
      st.x = P0[0]; st.y = P0[1]; st.z = P0[2]; afterLanding(st, t, max(tl, landT)); st.moving = 0; st.twig = 0;
      st.yaw = lerpAng(yawS, faceS, smooth(ramp(t, landT + 0.45, landT + 1.05)) * (1 - (lensAt(2, t, {})?.u ?? 0))); st.dy = 0.03 * bump((t - landT - 0.45) / 0.3) + 0.02 * bump((t - landT - 0.8) / 0.3);
      const e = evState(2, j, t); st.sy *= popSy(e);
      // heart: heads lean together on beat 1 of each bar (v1); V7-V10 the beaks come together and hold for a few seconds; the nest sitter (Dee) settles in from V8
      const bi = beatIndex(t); const bar = fr(bi / 4); const lean = bump(bar * 4 / 1.6) * (bar < 0.4 ? 1 : 0) * A; const toward = j ? -1 : 1;
      let hy = toward * 0.5 * lean * (t > 20 ? 1 : 0); let hrl = toward * -0.45 * lean; st.hp += 0.1 * lean;
      if (t > 114 && t < 215 && !star) { const hh = pulse(t, 114.0 + floor((t - 114.0) / 7.4) * 7.4 + 2.2, 2.9, 0.3); hy = max(hy * 1, 0) * 0 + toward * 0.75 * hh + hy * (1 - hh); hrl = toward * -0.5 * hh + hrl * (1 - hh); st.hp += 0.08 * hh; st.coo += 0.3 * hh; }
      st.hy += hy; st.hroll += hrl;
      if (e.type) { const w = bump(e.tau / 0.8) * e.amp; st.wo = max(st.wo, 0.5 * w); st.wamp = max(st.wamp, 0.4 * w); st.flap = e.tau * 5; st.hy += toward * 0.5 * w; st.hroll -= toward * 0.4 * w; st.dy += 0.03 * bump(e.tau / 0.3); }
      // bow-and-coo display (V4 line): chest puffs +12%, three bows on the beat
      if (t > 48.84 && t < 51.6 && j === 0) { const bw = pulse(t, 48.84, 2.7); const q = fr((t - 48.84) / PERIOD); st.coo = max(st.coo, 1.0 * bw); st.pk += 0.0; st.hp += 0.35 * bw * bump(q) ; st.sing = 0.35 * bw * bump(q); }
      // mutual preening (V5 line) and head bobs on beat in V11
      if (t > 68.04 && t < 72.0) { const pw = pulse(t, 68.4, 3.2); st.preen = max(st.preen, 0.55 * pw * (j ? 0 : 1)); st.preenSide = 1; st.hy += toward * 0.35 * pw * (j ? 1 : 0); }
      if (t > 239.74 && t < 241.44) { const q = fr(beatIndex(t)); st.hp += 0.22 * bump(q * 1.3) * A; }
      // Dee sits in the nest from V8
      if (j === 1 && !star) { const sit = smooth(ramp(t, NEST_SIT, NEST_SIT + 1.2)); st.sit = max(st.sit, 0.7 * sit); st.sy *= 1 - 0.05 * sit; }
      const wlc = welcomeW(3, t); if (wlc > 0) { WEL.x = 5.3; WEL.z = 11.4; WEL.w = wlc; } else WEL.w = 0;
      if (!star) idleGaze(b, st, t, A, WEL.w > 0 ? WEL : null); else idleGaze(b, st, t, A * 0.7, null);
    };
  });
  const updNest = (t) => {
    for (const m of twigs) { const u = m.userData; const g = ramp(t, u.t0, u.t0 + 0.35); m.visible = g > 0; m.scale.setScalar((0.85 + 0.0) * smooth(g) + 0.0001); }
    const rg = ramp(t, RIBBON_FLIGHT + 17.4, RIBBON_FLIGHT + 18.0); ribM.visible = rg > 0; ribM.scale.setScalar(max(0.001, smooth(rg)));
  };
  return { birds, nestG, updNest, ownNest: OWN_NEST };
}

// ---------------------------------------------------------------- timed straight legs between points (smooth start/stop), used by walkers: gives x, z, heading, distance walked d (drives the gait), moving, rest
class Legs {
  constructor(legs, yaw0 = 0) { this.yaw0 = yaw0; let c = 0; this.L = legs.map((l) => { const o = { ...l, len: hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]), h: atan2(l.b[0] - l.a[0], l.b[1] - l.a[1]) }; if (!(o.len > 1e-6)) o.h = NaN; return o; }); for (let i = 0; i < this.L.length; i++) { const l = this.L[i]; if (isNaN(l.h)) l.h = i ? this.L[i - 1].h : yaw0; l.d0 = c; c += l.len; } this.total = c; }
  at(t, o) {
    let last = null, prevH = this.yaw0;
    for (let i = 0; i < this.L.length; i++) { const l = this.L[i]; if (t < l.t0) break; if (t < l.t1) { const tau = (t - l.t0) / (l.t1 - l.t0); const u = trap(tau, l.acc ?? 0.12, l.dec ?? 0.12); o.x = lerp(l.a[0], l.b[0], u); o.z = lerp(l.a[1], l.b[1], u); o.d = l.d0 + u * l.len; o.moving = 1; o.rest = 0; o.yaw = lerpAng(i ? this.L[i - 1].h : this.yaw0, l.h, smooth(ramp(t, l.t0, l.t0 + (l.turn ?? 0.5)))); o.speed = l.len / (l.t1 - l.t0) * (u > 0 && u < 1 ? 1 : 0); o.leg = i; return o; } last = l; prevH = l.h; }
    if (!last) { const l = this.L[0]; o.x = l ? l.a[0] : 0; o.z = l ? l.a[1] : 0; o.d = 0; o.moving = 0; o.rest = 99; o.yaw = this.yaw0; o.speed = 0; o.leg = -1; return o; }
    o.x = last.b[0]; o.z = last.b[1]; o.d = last.d0 + last.len; o.moving = 0; o.rest = t - last.t1; o.yaw = last.h; o.speed = 0; o.leg = this.L.indexOf(last); void prevH; return o;
  }
}
const _lg = { x: 0, z: 0, d: 0, moving: 0, rest: 0, yaw: 0, speed: 0, leg: 0 };
const RAMP = { x0: 5.5, x1: 6.46, z: 11.78, y0: 0.04, slope: 0.266 };
const rampY0 = (x) => (x < RAMP.x1 - 0.12 ? RAMP.y0 + (x - RAMP.x0) * RAMP.slope : RAMP.y0 + (RAMP.x1 - 0.12 - RAMP.x0) * RAMP.slope);
const rampY = (x, z) => { const g = groundY(x, z); const w = (1 - smooth(ramp(abs(z - RAMP.z), 0.12, 0.2))) * smooth(ramp(x, RAMP.x0 - 0.12, RAMP.x0 + 0.1)) * (1 - smooth(ramp(x, RAMP.x1 + 0.05, RAMP.x1 + 0.3))); return lerp(g, max(g, rampY0(x)), w); };

// ---------------------------------------------------------------- group 3: three French hens (out of the coop pop door and down the ramp, pecking bursts, scratch, chase Biscuit V5, ramp parade V8, can-can)
function groupHens() {
  const birds = [makeSmall('hen', 3, 0, 0.97), makeSmall('hen', 3, 1, 1.07), makeSmall('hen', 3, 2, 0.9)];
  const DOOR = [6.52, RAMP.z]; const FOOT = [5.5, RAMP.z];
  // entry legs (<= 0.33 m/s): ramp then the mark; V5 march at Biscuit (west 0.8 m) and back; V8 ramp parade and back; all verified by the speed sweep
  const E0 = [[16.2, 22.6], [22.6, 26.6]], E1 = [[17.2, 25.4], [25.4, 26.7]], E2 = [[16.8, 24.0], [24.0, 26.6]]; const HSTART = [[3.9, 11.1], [4.2, 11.9], [4.0, 12.9]]; /* hens walk in over the snow and stop at the ramp foot: the pop door is a painted disc */ const ENT = [E0, E1, E2];
  const PAR = [6.05, 5.55, 4.95]; const PAR_A = [[124.0, 129.9], [131.0, 133.5], [131.5, 134.5]], PAR_B = [[129.9, 133.5], [133.5, 134.5], [134.5, 134.6]]; const PAR_T = [[124.0, 133.5], [131.0, 134.5], [131.5, 134.6]]; const DOWN_A = [[143.0, 146.1], [141.9, 143.8], [141.5, 145.0]], DOWN_B = [[146.1, 152.0], [143.8, 146.0], [145.0, 145.1]]; const DOWN = [[143.0, 152.0], [141.9, 146.0], [141.5, 145.0]];
  birds.forEach((b, j) => {
    const M = MARKS[3][j]; const mk = M.p; const mkxz = [mk[0], mk[2]]; const face = M.h; const east = PI / 2, west = -PI / 2;
    const parTarget = [PAR[j], RAMP.z]; const e = ENT[j]; const V0 = [4.75, 11.45]; const F2 = j === 2; const FOOTE = [[5.4, 11.3], [5.5, 11.78], [5.5, 12.25]][j]; const pT2 = [PAR[2] - 0.001, RAMP.z];
    const legs = [{ a: HSTART[j], b: FOOTE, t0: e[0][0], t1: e[0][1], acc: 0.1, dec: 0.1 }, { a: FOOTE, b: mkxz, t0: e[1][0], t1: e[1][1], acc: 0.1, dec: 0.15 },
      { a: mkxz, b: [mkxz[0] - 0.8, mkxz[1]], t0: 67.96 + 0.25 * j, t1: 70.8 + 0.25 * j, acc: 0.15, dec: 0.15, turn: 0.9 }, { a: [mkxz[0] - 0.8, mkxz[1]], b: mkxz, t0: 72.4 + 0.2 * j, t1: 75.4 + 0.2 * j, acc: 0.15, dec: 0.15, turn: 0.9 },
      ...(j === 0 ? [{ a: mkxz, b: V0, t0: PAR_A[0][0], t1: PAR_A[0][0] + 3.0, acc: 0.1, dec: 0.0 }, { a: V0, b: FOOT, t0: PAR_A[0][0] + 3.0, t1: PAR_A[0][1], acc: 0.0, dec: 0.1 }] : [{ a: mkxz, b: F2 ? parTarget : FOOT, t0: PAR_A[j][0], t1: PAR_A[j][1], acc: 0.1, dec: 0.1 }]), { a: F2 ? parTarget : FOOT, b: F2 ? pT2 : parTarget, t0: PAR_B[j][0], t1: PAR_B[j][1], acc: 0.1, dec: 0.2 },
      { a: F2 ? pT2 : parTarget, b: F2 ? mkxz : FOOT, t0: DOWN_A[j][0], t1: DOWN_A[j][1], acc: 0.15, dec: 0.1 }, ...(j === 0 ? [{ a: FOOT, b: V0, t0: DOWN_B[0][0], t1: DOWN_B[0][0] + 2.8, acc: 0.1, dec: 0.0 }, { a: V0, b: mkxz, t0: DOWN_B[0][0] + 2.8, t1: DOWN_B[0][1], acc: 0.0, dec: 0.15 }] : [{ a: F2 ? mkxz : FOOT, b: mkxz, t0: DOWN_B[j][0], t1: DOWN_B[j][1], acc: 0.1, dec: 0.15 }])];
    const lg = new Legs(legs, west); b.legs = lg;
    const heads = j; void heads;
    b.tl = (t, st, A) => {
      if (t < legs[0].t0 - 0.3) return; st.vis = 1; st.amp = A; st.hold = 1; const o = lg.at(t, _lg);
      const onRamp = o.x > RAMP.x0 - 0.02 && o.x < RAMP.x1 + 0.1 && abs(o.z - RAMP.z) < 0.3; st.x = o.x; st.z = o.z; st.y = rampY(o.x, o.z); st.d = o.d + j * 0.07; st.moving = o.moving; st.rest = o.rest;
      // yaw: walking heading; settled: turn to the mark heading (or toward the camera on the parade)
      const inPar = t > PAR_T[j][1] - 0.1 && t < DOWN[j][0] + 0.2; const settleYaw = inPar ? 0 : face; const tEnd = o.moving ? 1e9 : (lg.L[o.leg] ? lg.L[o.leg].t1 : 0);
      st.yaw = o.moving ? o.yaw : lerpAng(o.yaw, settleYaw, smooth(ramp(t, tEnd + 0.2, tEnd + 1.0)));
      if (onRamp) { const dyx = o.moving ? (cos(o.yaw - PI / 2) * 0 + sin(st.yaw)) : sin(st.yaw); st.pitch = atan(RAMP.slope * dyx) * (o.x < RAMP.x1 - 0.12 ? 1 : 0); }
      const walkCap = o.moving ? 1 : 0;
      if (walkCap) { st.wo = 0.45; st.wamp = 0.12; st.flap = t * 3.3 + j * 0.3; st.roll = 0.07 * sin(PI * 2 * st.d / (b.stride)); st.bob = 0.008 * abs(sin(PI * st.d / b.stride)); st.hp = 0.1; st.tail = 0.15; }
      else { st.wo = 0.45 * (1 - smooth(ramp(t, tEnd, tEnd + 0.5))) * (tEnd > 0 ? 1 : 0); st.wamp = 0.18 * st.wo; st.flap = t * 3.3 + j * 0.3; }
      if (t < legs[0].t0 + 0.4) { st.sc = smooth(ramp(t, legs[0].t0 - 0.3, legs[0].t0 + 0.4)); } // hidden inside the coop until the pop door
      const settled = !o.moving && o.rest > 0.6; const e1 = evState(3, j, t); st.sy *= popSy(e1);
      const bi = beatIndex(t) + j * 0.12; const q = fr(bi);
      // V3 line: peck on the number word (30.46); then natural pecking bursts, scratch-scratch, a fluff and a stretch (not while walking, not on a counted pop)
      const row = LINES.find((l) => l[2] === 3 && t >= l[0] - 0.1 && t < l[1] + 0.1);
      const gate = settled && !e1.type && !row ? 1 : 0.0;
      if (settled) {
        const snap = smooth(ramp(q, 0.0, 0.12)) * (1 - smooth(ramp(q, 0.35, 0.8))); st.hz += 0.02 * snap * A; st.hp += 0.15 * snap * A - 0.04 * A; st.neck += 0.08 * snap * A;
        st.pk = max(st.pk, peckSig(t, b.seed, 4.8, gate)); const sc0 = pulse(t, floor(t / 17.0) * 17.0 + 4 + 8 * hash(floor(t / 17.0), j, 11), 1.5) * gate; st.scratch = 0; if (sc0 > 0) { const w = fr((t - (floor(t / 17.0) * 17.0 + 4 + 8 * hash(floor(t / 17.0), j, 11))) / 0.5); st.scratch = bump(w) * sc0; st.pk += 0.0; st.pitch -= 0.1 * sc0; }
        const fl = pulse(t, floor(t / 23.0) * 23.0 + 6 + 10 * hash(floor(t / 23.0), j, 13), 0.9) * gate; st.puff = max(st.puff, 0.1 * fl); st.wamp = max(st.wamp, 0.25 * fl * bump(fr(t * 5))); st.wo = max(st.wo, 0.4 * fl);
      }
      if (t >= 66.0 && t < 67.96) { const f = smooth(ramp(t, 66.0 + 0.2 * j, 66.5 + 0.2 * j)); st.puff = max(st.puff, 0.12 * f); st.hy += 0.0; st.hp += 0.15 * f; } // fluff at Biscuit's bow
      if (inPar || (t > 137.0 && t < 142)) { const bb = bump(fr(bi) * 1.3) * (t > 138.0 ? 1 : 0.0) * (j === 0 ? 1 : 0.8); st.hp += 0.15 * bb; st.hz += 0.015 * bb; }
      // can-can on the hens' own lines in verses >= 5 and everywhere in the finale (v1 numbers)
      const canW = t > 78 && row ? smooth(ramp(t, row[0], row[0] + 0.3)) * (1 - smooth(ramp(t, row[1] - 0.2, row[1] + 0.1))) : (t > 254 && t < 287 ? 1 : 0);
      if (settled && (canW > 0.01 || (e1.type && e1.tau < 1.3 && t > 28.5))) { const w = max(canW, e1.type ? bump(e1.tau / 1.3) * 0.7 : 0); const kk = floor(bi + j) % 2; const kc = bump(fr(bi)) * w; if (kk) st.kick0 = kc; else st.kick1 = kc; st.roll += (kk ? 1 : -1) * 0.1 * kc; st.wo = max(st.wo, 0.55 * w); st.wamp = max(st.wamp, 0.22 * w); st.flap = bi; st.hp += 0.2 * w; }
      // V12: bow 25 degrees on 'hens' (277.16)
      { const bw = pulse(t, 277.16 - 0.1, 1.3); st.pitch += -0.44 * bw * 0.0; st.hp += 0.45 * bw; st.neck += 0.35 * bw; }
      const wlc = welcomeW(4, t); if (wlc > 0) { WEL.x = 5.6; WEL.z = 6.8; WEL.w = wlc; } else WEL.w = 0;
      // the head leads: when Biscuit bows (64.4-66.4) every hen looks at him first
      if (t > 63.9 && t < 70.5) { const lw = smooth(ramp(t, 63.9 + 0.15 * j, 64.5 + 0.15 * j)) * (1 - smooth(ramp(t, 69.5, 70.5))); st.hy += clamp(angDiff(st.yaw, atan2(3.2 - st.x, 11.0 - st.z)), -1.6, 1.6) * lw; }
      idleGaze(b, st, t, A * (settled ? 0.7 : 0.15), WEL.w > 0 ? WEL : null);
    };
  });
  return { birds };
}

// ---------------------------------------------------------------- group 4: four colly birds (single-file landing on the bird-table rail, crumbs V4-V7, bakery awning V8-V12, loop landing V10, home at the outro)
const AWN = [-2.6, -2.15, -1.7, -1.25].map((x) => [x, 1.80, 22.15]);
const COLLY_AWN_T = [121.8, 122.1, 122.4, 122.7]; const COLLY_AWN_LAND = [133.8, 134.1, 134.4, 134.7]; const COLLY_HOME_T = 281.5; const HD = 18.0; const BAKER_SHAKE0 = 120.0, BAKER_SHAKE_P = 18.0;
function groupColly() {
  const birds = [0, 1, 2, 3].map((i) => makeSmall('colly', 4, i, [1.0, 0.92, 1.08, 0.96][i])); const land = ENTER[4].land; const T0 = ENTER[4].t0;
  const mk0 = MARKS[4][0].p; const lead = [[16, 9, -2], [12.2, 7.2, 1.6], [8.8, 4.6, 4.2], [6.8, 2.8, 5.6], [5.9, 1.6, 6.5], [mk0[0], mk0[1], mk0[2]]];
  const Tl = [T0, T0 + 0.9, T0 + 1.8, T0 + 2.5, T0 + 2.85, land[0]];
  const lines4 = LINES.filter((l) => l[2] === 4);
  birds.forEach((b, j) => {
    const M = MARKS[4][j]; const mk = M.p; const dly = land[j] - land[0]; // single file: the same path, delayed one beat each
    const P = lead.map((p, q) => (q < 5 ? [p[0], p[1], p[2]] : [mk[0], mk[1], mk[2]])); P[4] = [mk[0] + 0.7, mk[1] + 0.8, mk[2] - 0.6];
    const tlc = land[j] - 2.6; const ef = entryFlight(P, tlc, 1.9, 0.2); const path = ef.path, fT = ef.FT; void Tl; void dly;
    const yawLand = lensYawAt(4, mk[0], mk[2], tlc) ?? atan2(mk[0] - P[4][0], mk[2] - P[4][2]); const tl = tlc;
    // the bakery flight (<= 2 m/s average) and the loop-and-land of V10
    const a = AWN[j]; const t0a = COLLY_AWN_T[j], t1a = COLLY_AWN_LAND[j];
    const awW = [[mk[0], mk[1], mk[2]], [mk[0] - 0.3, mk[1] + 1.2, mk[2] + 0.6], [4.2, 2.6, 9.2], [2.4, 3.2, 13.0], [0.6, 3.5, 17.5], [a[0] + 0.8, 2.9, 20.4], [a[0] + 0.2, 2.3, 21.6], [a[0], a[1] + 0.12, a[2] + 0.45], [a[0], a[1], a[2]]]; const fAwn = mkFl(awW, chordT(awW, t0a, t1a));
    const tLoop = 197.74 + 0.3 * j; const cx = a[0] + 0.4, cz = 20.6; const loopW = [[a[0], a[1], a[2]], [a[0] + 0.3, 2.3, 21.5]]; for (let q = 0; q < 8; q++) { const an = -PI / 2 + q * (TAU / 8) * 1.0; loopW.push([cx + cos(an) * 1.0, 2.6 + 0.25 * sin(q), cz + sin(an) * 1.0]); } loopW.push([a[0] + 0.1, 2.2, 21.8], [a[0], a[1], a[2]]);
    const loopCh = [0]; for (let q = 1; q < loopW.length; q++) loopCh.push(loopCh[q - 1] + Math.hypot(loopW[q][0] - loopW[q - 1][0], loopW[q][1] - loopW[q - 1][1], loopW[q][2] - loopW[q - 1][2])); const loopT = loopCh.map((c) => tLoop - 8.6 + (c / loopCh[loopCh.length - 1]) * 8.6); const fLoop = mkFl(loopW, loopT);
    const hP = [[a[0], a[1], a[2]], [a[0] - 0.3, 2.3, 21.2], [0.6, 3.3, 17.0], [2.6, 3.1, 12.6], [4.4, 2.5, 8.6], [mk[0] + 0.6, mk[1] + 0.8, mk[2] - 0.5], [mk[0], mk[1], mk[2]]]; const hT0 = COLLY_HOME_T + 0.5 * j; const fHome = mkFl(hP, chordT(hP, hT0, hT0 + HD));
    const hopSeq = (t, sd) => { // two-footed hops along the rail: 2 hops of 0.07 m, alternating direction each 13 s slot; returns [dx, dy]
      const P0 = 13.0; const k = floor(t / P0 + sd); const f = (t / P0 + sd - k) * P0; const st0 = 2.0 + 6.0 * hash(k, floor(sd * 100), 41); const dir = (k % 2) ? -1 : 1; const q = f - st0; let dx = (k % 2) ? 0.14 : 0, dy = 0; if (q > 0 && q < 1.0) { const h = q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5; const base = q < 0.5 ? 0 : 0.07; dx = ((k % 2) ? 0.14 : 0) + dir * (base + 0.07 * smooth(h)); dy = 0.035 * sin(PI * h); } else if (q >= 1.0) dx = (k % 2) ? 0 : 0.14; return [dx, dy]; };
    b.tl = (t, st, A) => {
      if (t < ef.t0 - 0.05) return; st.vis = 1; st.amp = A; st.hold = 1; const be = beatIndex(t);
      // 1: arrival at the table
      if (t < tl) { flightPose(path, fT, t, st, tl, yawLand, { amp: 0.85 }); return; }
      // 2: flight to the awning
      if (t >= t0a && t < t1a) { flightPose(fAwn.path, fAwn.FT, t, st, t1a, 0, { amp: 0.85 }); st.hp -= 0.0; return; }
      if (t >= tLoop - 8.6 && t < tLoop) { flightPose(fLoop.path, fLoop.FT, t, st, tLoop, 0, { amp: 0.8 }); return; }
      if (t >= hT0 && t < hT0 + HD) { flightPose(fHome.path, fHome.FT, t, st, hT0 + HD, M.h, { amp: 0.85 }); return; }
      const atAwn = t >= t1a && t < hT0; const homeLand = t >= hT0 + HD; const landT = homeLand ? hT0 + HD : atAwn ? (t >= tLoop ? tLoop : t1a) : tl; const P0 = atAwn ? a : mk;
      const hs = hopSeq(t, j * 0.21 + 0.1); const hopOn = (t > 20 && !(t >= 120.9 && t < 137) && !(t > tLoop - 9 && t < tLoop + 2)) ? 1 : 0; const dxh = hopOn * hs[0], dyh = hopOn * hs[1];
      const rd = atAwn ? [1, 0] : [0.8, 0.6]; // the rail direction (the table is turned 37 degrees, the awning rail runs east-west)
      st.x = P0[0] + dxh * rd[0]; st.y = P0[1] + dyh; st.z = P0[2] + dxh * rd[1];
      afterLanding(st, t, landT); st.moving = 0; st.tail += 0.5 * (1 - smooth(ramp(t, landT, landT + 0.4)));
      const faceYaw = atAwn ? PI : M.h; const lineNow = lines4.find((l) => t > l[0] - 1.0 && t < l[1] + 0.6);
      // eat crumbs (turn back toward the table with a small hop-turn) between the counted lines of V4-V7
      let eatA = smooth(ramp(t, 47.0, 47.6)) * (1 - smooth(ramp(t, 120.8, 121.4))); for (const l of lines4) eatA *= 1 - smooth(ramp(t, l[0] - 1.5, l[0] - 0.9)) * (1 - smooth(ramp(t, l[1] + 0.1, l[1] + 0.7)));
      const turnU = atAwn || homeLand ? 0 : eatA; const yawStart = atAwn ? 0 : landT === tl ? yawLand : M.h;
      st.yaw = lerpAng(lerpAng(yawStart, faceYaw, smooth(ramp(t, landT + 0.3, landT + 0.9))), faceYaw + PI, turnU);
      st.dy += 0.025 * bump(ramp(eatA, 0.05, 0.95)) * (turnU > 0 ? 1 : 0) * (turnU > 0.05 && turnU < 0.95 ? 1 : 0);
      st.dy += 0.03 * bump((t - landT - 0.3) / 0.3);
      const e = evState(4, j, t); st.sy *= popSy(e);
      // xylophone head lifts (v1): one bird per beat along the row, plus two-foot hops on pops
      const slot = floor(be + 4000) % 4; const q = fr(be); const lift = (slot === j ? bump(q * 1.6) : 0) * A * (lineNow ? 1 : 0.35);
      st.hp += -0.5 * lift; st.hz += -0.015 * lift; st.dy += 0.012 * lift;
      if (e.type) { const w = bump(e.tau / 0.7) * e.amp; st.dy += 0.05 * bump(e.tau / 0.5) * e.amp; st.hp += -0.35 * w; st.wo = max(st.wo, 0.4 * w); st.wamp = max(st.wamp, 0.3 * w); st.flap = e.tau * 5; }
      // natural behaviour: pecking bursts at the crumbs, head-cock to listen, tail flick, fluff in the cold (V11), all sing (V12, beaks <= 15 deg)
      if (turnU > 0.9 && !lineNow) st.pk = max(st.pk, peckSig(t, b.seed, 2.8, 1)); if (atAwn && !lineNow) { const sh = (t - BAKER_SHAKE0) / BAKER_SHAKE_P; const k = floor(sh); const g = (sh - k) * BAKER_SHAKE_P; if (t > BAKER_SHAKE0) { st.pk = max(st.pk, peckSig(t, b.seed + 0.3, 2.6, smooth(ramp(g, 0.4, 1.0)) * (1 - smooth(ramp(g, 5.5, 6.5))))); st.hy += 0.0; const cb = bump(ramp(g, 0.0, 0.55)); st.dy += 0.03 * cb * (j % 2 ? 0.6 : 1.0); st.hp += 0.2 * cb; } }
      const ck = holdSig(t, b.seed + 0.4, 1.2, 0.25); st.hroll += 0.5 * max(0, ck - 0.3) * (lineNow ? 0 : 1); st.tail += 0.35 * pulse(t, floor(t / 11.0) * 11.0 + 3 + 6 * hash(floor(t / 11.0), j, 17), 0.4);
      if (t > 234.0 && t < 262.0) st.puff = max(st.puff, 0.12 * smooth(ramp(t, 234.78, 235.6)) * (1 - smooth(ramp(t, 254.0, 262.0))));
      if (t > 273.46 && t < 277.2) { const sg = pulse(t, 273.46, 3.6, 0.2); st.sing = max(st.sing, 0.9 * sg * (0.5 + 0.5 * sin(TAU * (be * 1.0 + 0.2 * j)))); st.coo = max(st.coo, 0.4 * sg); st.hp -= 0.3 * sg; }
      const wlc = welcomeW(5, t); if (wlc > 0) { WEL.x = 0.4; WEL.z = 1.6; WEL.w = wlc; } else WEL.w = 0;
      idleGaze(b, st, t, A * (turnU > 0.5 ? 0.1 : 0.7), WEL.w > 0 && !atAwn ? WEL : null);
    };
  });
  return { birds };
}

// ---------------------------------------------------------------- group 6: six geese (V-flight at <= 1.9 m/s, touch-down, slow waddle to the nests, day-6 rise reveals ONE egg under each; take turns standing; the gosling of V12)
const GOSL = { t0: 267.4, goose: 5 };
function groupGeese() {
  const birds = [0, 1, 2, 3, 4, 5].map((i) => makeLong('goose', 6, i)); const land = ENTER[6].land; const settle = ENTER[6].settle;
  const eggs = []; const gosling = new THREE.Group();
  const dir = [1, 0, 0.3]; const dn = hypot(dir[0], dir[2]); const fwd = [dir[0] / dn, 0, dir[2] / dn]; const lat = [-fwd[2], 0, fwd[0]];
  const lines6 = LINES.filter((l) => l[2] === 6);
  birds.forEach((b, j) => {
    const M = MARKS[6][j]; const mk = M.p; const tl = land[0] - 2.7 + (land[1] - land[0]) * j / 5; const tw = settle - 0.5;
    const V = (j - 2.5); const back = abs(V) * 1.3; const side = V * 1.15; const tdn = [mk[0] - 0.45, groundY(mk[0] - 0.45, mk[2] + 0.55), mk[2] + 0.55];
    const P0 = [-28 - fwd[0] * back + lat[0] * side, 11, -10 - fwd[2] * back + lat[2] * side]; const P1 = [-19 - fwd[0] * back * 0.6 + lat[0] * side * 0.8, 9.2, -8 - fwd[2] * back * 0.6 + lat[2] * side * 0.8];
    const P2 = [-13 - fwd[0] * back * 0.2 + lat[0] * side * 0.4, 6.2, -5.6]; const P3 = [tdn[0] - 1.9, tdn[1] + 0.9, tdn[2] - 0.1];
    const ef = entryFlight([P0, P1, P2, P3, tdn], tl, 1.9, 0.2); const path = ef.path, FT = ef.FT; const yawLand = lensYawAt(6, tdn[0], tdn[2], tl) ?? atan2(tdn[0] - P3[0], tdn[2] - P3[2]);
    const eg = new Acc(); eg.sph('#fff6e2', [0, 0, 0], [0.065, 0.082, 0.065]); eg.sph('#f2cdd6', [0.02, 0.03, 0.045], [0.012, 0.012, 0.01]); eg.sph('#cfe8f2', [-0.025, -0.01, 0.045], [0.011, 0.011, 0.01]);
    const em = eg.mesh(); em.position.set(mk[0] + sin(M.h) * 0.05, mk[1] - 0.005, mk[2] + cos(M.h) * 0.05); em.rotation.set(0.1 * (j - 2), j, 0.2); em.visible = false; eggs.push(em);
    const rise = 79.0 + 0.45 * j; const sitDone = tw + 0.5;
    // turns to stand and check the eggs: each goose in order, 2.4 s, every 21 s, never on a counted line
    const standAt = (t) => { const P = 21.0; const k = floor((t - 86 - j * 3.3) / P); const a = 86 + j * 3.3 + k * P; if (k < 0) return 0; const bad = lines6.some((l) => a + 2.4 > l[0] - 1.2 && a < l[1] + 0.8) || (j === GOSL.goose && a > 262.0); return bad ? 0 : pulse(t, a, 2.4, 0.2); };
    b.tl = (t, st, A) => {
      if (t < ef.t0 - 0.05) return; st.vis = 1; st.amp = A; st.sc = 1; st.hold = 1;
      if (t < tl) { flightPose(path, FT, t, st, tl, yawLand, { amp: 0.9 }); return; }
      // touch-down run-out then waddle to the nest (distance-driven gait: planted feet), step up onto the nest, turn to SSE
      const dist = hypot(mk[0] - tdn[0], mk[2] - tdn[2]); const tau = (t - tl) / (tw - tl); const u = trap(tau, 0.15, 0.4); const x = lerp(tdn[0], mk[0], u), z = lerp(tdn[2], mk[2], u);
      st.x = x; st.z = z; const up = smooth(ramp(u, 0.55, 0.95)); st.y = lerp(groundY(x, z), mk[1], up); st.d = u * dist; const mv = t < tw && t >= tl;
      st.moving = mv ? 1 : 0; st.rest = max(0, t - tw); const wlkYaw = atan2(mk[0] - tdn[0], mk[2] - tdn[2]);
      st.yaw = lerpAng(lerpAng(yawLand, wlkYaw, smooth(ramp(t, tl, tl + 0.3))), M.h, smooth(ramp(t, tw - 0.45, tw)));
      if (mv) { st.roll = 0.12 * sin(PI * st.d / b.stride) * smooth(ramp(t, tl + 0.2, tl + 0.5)); st.wo = 0.3; st.wamp = 0.12; st.flap = t * 3; st.hp = 0.08; st.bob = 0.008 * abs(sin(PI * st.d / b.stride)); }
      if (t < tl + 0.45) { st.wo = max(st.wo, 1 - smooth(ramp(t, tl, tl + 0.4))); st.wamp = 0.5 * st.wo; st.flap = (t - tl) * 4; st.sy *= 1 - 0.08 * bump((t - tl) / 0.3); }
      // sit on the nest (rocking side to side as she settles, then the tail waggle), rise in turn on day 6, sit again (one egg shows while standing)
      const sitIn = smooth(ramp(t, tw, tw + 0.5)); const riseU = smooth(ramp(t, rise, rise + 0.35)) * (1 - smooth(ramp(t, rise + 1.5, rise + 1.9)));
      const stand = max(standAt(t), j === GOSL.goose ? smooth(ramp(t, GOSL.t0 - 1.0, GOSL.t0 - 0.4)) * (1 - smooth(ramp(t, 284.0, 285.0))) : 0); const rs = max(riseU, stand);
      st.sit = max(0, sitIn - rs); if (t < tw) st.sit = 0; st.bob += 0.05 * rs; st.x -= sin(M.h) * 0.1 * rs; st.z -= cos(M.h) * 0.1 * rs; st.pitch += 0.14 * rs;
      st.roll += 0.1 * exp(-(t - tw) / 0.8) * sin(TAU * 1.6 * (t - tw)) * (t > tw ? 1 : 0); st.wiggle = max(st.wiggle, pulse(t, tw + 0.9, 0.5) * 1.0);
      // later verses: sit with a wiggle on every pop; stand briefly on the tier-3 burst
      const e = evState(6, j, t); st.sy *= popSy(e); const sitBase = st.sit;
      if (e.type && t > tw + 0.6 && e.type !== 1) { const w = bump(e.tau / 0.8) * e.amp; st.wiggle = w; st.roll += 0.08 * w * sin(TAU * e.tau * 3.0); st.sit = max(0, sitBase - 0.5 * bump(e.tau / 0.6)); }
      if (e.type === 1) { st.wiggle = bump(e.tau / 0.9); st.roll += 0.08 * st.wiggle * sin(TAU * e.tau * 3.0); }
      st.rest = max(0, t - tw);
      const vis = t >= sitDone - 0.05 ? 1 : 0; eggs[j].visible = !!vis && !(j === GOSL.goose && t >= GOSL.t0);
      // look down at the egg while standing (head nods to the egg, turns it with the beak), natural preen bursts when sitting and not on a line
      st.pk = max(st.pk, 0.7 * bump(ramp(stand, 0.2, 1.0)) * 0 + 0.75 * smooth(ramp(rs, 0.5, 1.0)) * (0.7 + 0.3 * sin(TAU * 1.1 * t + j)));
      const lineNow = lines6.some((l) => t > l[0] - 1.0 && t < l[1] + 1.0); const pa = floor(t / 19.0) * 19.0 + 3.0 + 9.0 * hash(floor(t / 19.0), j, 21); st.preenSide = hash(floor(t / 19.0), j, 22) < 0.5 ? -1 : 1;
      if (!lineNow && rs < 0.1 && t > tw + 3) st.preen = max(st.preen, pulse(t, pa, 3.2, 0.3));
      const wlc = welcomeW(7, t); if (wlc > 0) { WEL.x = 7; WEL.z = -8.8; WEL.w = wlc; } else WEL.w = 0;
      idleGaze(b, st, t, A * 0.6 * (st.sit > 0.5 ? 0.5 : 1) * (1 - 0.8 * st.pk), t > tw ? (WEL.w > 0 ? WEL : null) : null);
      if (j === GOSL.goose && t >= GOSL.t0 - 0.2 && t < 284) { const lk = smooth(ramp(t, GOSL.t0 + 0.2, GOSL.t0 + 0.8)); st.hy *= 1 - lk; st.pk = max(st.pk, 0.8 * lk); } // looks down at the chick
    };
  });
  // the gosling: the egg cracks at 267.4, the shell tops tip away, a yellow chick peeks out and chirps
  { const mkG = MARKS[6][GOSL.goose]; const gp = [mkG.p[0] + sin(mkG.h) * 0.05, mkG.p[1] - 0.005, mkG.p[2] + cos(mkG.h) * 0.05]; gosling.position.set(gp[0], gp[1], gp[2]); gosling.visible = false;
    const bot = new Acc(); bot.sph('#fff6e2', [0, 0.012, 0], [0.065, 0.045, 0.065]); gosling.add(bot.mesh());
    const tops = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.03, 0.045, 0); const a = new Acc(); a.sph('#fff6e2', [-s * 0.03, 0.025, 0], [0.04, 0.045, 0.06], [0, 0, 0]); a.sph('#f2cdd6', [-s * 0.03, 0.04, 0.03], [0.012, 0.012, 0.01]); g.add(a.mesh()); gosling.add(g); return g; });
    const ch = new THREE.Group(); const ca = new Acc(); ca.sph('#ffe066', [0, 0.04, 0], [0.056, 0.06, 0.056]); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; ca.sl('#ffd23a', [cos(a) * 0.045, 0.045 + 0.01 * (q % 2), sin(a) * 0.045], [0.018, 0.02, 0.018]); }
    const hd = new THREE.Group(); hd.position.set(0, 0.095, 0.01); const ha = new Acc(); ha.sph('#ffe56e', [0, 0, 0], [0.044, 0.04, 0.044]); ha.cone('#ff9a2e', [0, -0.005, 0.048], 0.012, 0.03, [PI / 2, 0, 0]); for (const s of [-1, 1]) ha.sl('#ffd23a', [s * 0.03, -0.01, 0.0], [0.014, 0.02, 0.016]); hd.add(ha.mesh()); const gey = eyeMesh(0.02, 0.026, 0.012, '#201010'); gey.position.set(0, 0.008, 0); hd.add(gey);
    ch.add(ca.mesh()); ch.add(hd); gosling.add(ch);
    gosling.userData = { tops, ch, hd, gey };
  }
  const updGosling = (t) => { const u = gosling.userData; const gt = t - GOSL.t0; gosling.visible = gt > -0.9; if (!gosling.visible) return;
    const crack = gt < 0 ? smooth(ramp(gt, -0.9, -0.1)) : 1; // before the pop the egg shakes (the egg mesh shows); the shell bottom and chick appear at the pop
    gosling.children.forEach((c) => { c.visible = gt >= 0 || false; });
    const eggShake = gt > -0.9 && gt < 0 ? 0.12 * sin(TAU * 7 * gt) * (1 - abs(gt) / 0.9) : 0; void crack; void eggShake;
    u.tops.forEach((g, k) => { const s = k ? 1 : -1; g.rotation.z = s * -1.1 * smooth(ramp(gt, 0.0, 0.5)); g.position.x = (k ? 1 : -1) * (0.03 + 0.03 * smooth(ramp(gt, 0.0, 0.6))); g.position.y = 0.045 - 0.01 * smooth(ramp(gt, 0.2, 0.8)); });
    const rise = smooth(ramp(gt, 0.3, 1.5)); u.ch.position.y = -0.05 + 0.05 * rise; u.ch.scale.setScalar(0.4 + 0.6 * smooth(ramp(gt, 0.2, 1.2)));
    const chirp = pulse(t, 270.0, 0.5) + pulse(t, 273.2, 0.5) + pulse(t, 277.0, 0.5) + pulse(t, 281.2, 0.5); u.hd.rotation.set(-0.3 * rise + 0.5 * chirp * 0.6 - 0.1 * holdSig(t, 0.41), 0.9 * holdSig(t, 0.77) * rise, 0.25 * holdSig(t, 0.52)); u.gey.scale.y = 1 - 0.9 * blinkAt(t, 0.3);
  };
  return { birds, eggs, gosling, updGosling };
}
/** swim along a polyline, hidden far up the stream; the visible part (from t0) is a slow cruise (<= 0.55 m/s) and a soft stop at the slot */
class SwanPath {
  constructor(P, t0, te, V = 0.55) { this.P = P; this.t0 = t0; this.te = te; this.cum = [0]; for (let q = P.length - 1; q > 0; q--) this.cum.push(this.cum[this.cum.length - 1] + hypot(P[q][0] - P[q - 1][0], P[q][2] - P[q - 1][2])); this.Tt = te - t0; this.Tc = this.Tt * 0.66; this.Td = this.Tt - this.Tc; this.V = V; this.Rv = this.V * this.Tc + 0.5 * this.V * this.Td; }
  rem(t) { const k = t - this.t0; if (k <= 0) return this.Rv - this.V * k; if (k < this.Tc) return this.Rv - this.V * k; if (t >= this.te) return 0; const r = this.te - t; return 0.5 * this.V * r * r / this.Td; }
  atR(R, o) { const n = this.P.length; let i = 0; while (i < this.cum.length - 2 && R > this.cum[i + 1]) i++; const a = this.P[n - 1 - i], b = this.P[n - 2 - i]; const u = clamp((R - this.cum[i]) / max(1e-6, this.cum[i + 1] - this.cum[i]), 0, 1.0); o[0] = lerp(a[0], b[0], u); o[1] = a[1]; o[2] = lerp(a[2], b[2], u); return o; }
  at(t, o) { return this.atR(this.rem(t), o); }
  visibleFrom() { return this.atR(this.rem(this.t0), [0, 0, 0]); }
}

// ---------------------------------------------------------------- group 7: seven swans (single file down the stream into the pond, then one formation per verse)
const POND_C = [POND.cx, POND.cz];
const FORM = (() => {
  const arc = MARKS[7].map((m) => [m.p[0], m.p[2]]);
  const circle = Array.from({ length: 7 }, (_, k) => { const th = PI - k * TAU / 7; return [POND_C[0] + 1.2 * cos(th), POND_C[1] + 1.2 * sin(th)]; });
  const heart = [[7.0, -7.3], [6.1, -8.1], [7.9, -8.1], [5.55, -9.1], [8.45, -9.1], [6.3, -9.95], [7.7, -9.95]]; // point down (+z toward the lens), two lobes, the cleft left empty
  const seven = [[5.2, -9.9], [6.0, -9.9], [6.8, -9.9], [7.6, -9.9], [7.3, -9.2], [7.0, -8.5], [6.7, -7.8]];
  const bow = [[7.0, -8.8], [6.3, -9.5], [5.6, -8.8], [6.3, -8.1], [7.7, -9.5], [8.4, -8.8], [7.7, -8.1]];
  return { arc, circle, heart, seven, bow };
})();
const FORM_STEPS = [['circle', 106.0, 127.0], ['heart', 133.5, 156.0], ['seven', 162.0, 189.0], ['bow', 232.0, 264.0]];
/** assign every swan to a slot of the next formation by the least total squared travel (straight paths of equal timing then never cross) */
function assignForm(cur, slots) {
  const n = cur.length; const idx = Array.from({ length: n }, (_, i) => i); let best = null, bc = 1e9;
  const perm = (a, k) => { if (k === n) { let c = 0; for (let i = 0; i < n; i++) c += (cur[i][0] - slots[a[i]][0]) ** 2 + (cur[i][1] - slots[a[i]][1]) ** 2; if (c < bc) { bc = c; best = a.slice(); } return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
  perm(idx, 0); return best;
}
function groupSwans() {
  const birds = [0, 1, 2, 3, 4, 5, 6].map((i) => makeLong('swan', 7, i)); const W = POND.water; const MOUTH = [12.5, W, -9.0];
  const slotsFor = []; let cur = FORM.arc.map((p) => p.slice()); const legsBySwan = birds.map(() => []);
  for (const [name, t0, t1] of FORM_STEPS) { const asg = assignForm(cur, FORM[name]); const nxt = []; birds.forEach((b, j) => { const tgt = FORM[name][asg[j]]; legsBySwan[j].push({ a: cur[j], b: tgt, t0, t1, acc: 0.3, dec: 0.3, turn: 3.0 }); nxt[j] = tgt.slice(); }); cur = nxt; slotsFor.push(name); }
  birds.forEach((b, j) => {
    const M = MARKS[7][j]; const mk = M.p; const en = [10.9, W, -8.95]; const ti = 93.0 + 0.5 * j; const mid = [lerp(en[0], mk[0], 0.62), W, lerp(en[2], mk[2], 0.62) - 0.05];
    const P = [MOUTH, en, mid, [mk[0], W, mk[2]]]; let L = 0; for (let q = 1; q < P.length; q++) L += hypot(P[q][0] - P[q - 1][0], P[q][2] - P[q - 1][2]);
    const Vj = Math.min(2.4, L / (0.83 * (102.4 - ti))); const sp = new SwanPath(P, ti, ti + L / (Vj * 0.83), Vj); b.tIn = ti; b.tSet = sp.tEnd; b.entryV = Vj;
    const lg = new Legs(legsBySwan[j], 0); b.legs = lg;
    b.posAt = (t, o) => { if (t < b.tSet) { sp.at(t, _ft); o[0] = _ft[0]; o[2] = _ft[2]; o[3] = 0; o[4] = 0; return o; } const r = lg.at(t, _lg); o[0] = r.x; o[2] = r.z; o[3] = r.moving; o[4] = r.speed; return o; };
    const _o = [0, 0, 0, 0, 0]; const lines7 = LINES.filter((l) => l[2] === 7);
    b.tl = (t, st, A) => {
      if (t < b.tIn) return; st.vis = 1; st.amp = A; st.sc = 1; const pos = b.posAt(t, _o); st.x = pos[0]; st.z = pos[2];
      let sp2; let heading; if (t < b.tSet) { pathVel(sp, t, _fv); sp2 = hypot(_fv[0], _fv[2]); heading = sp2 > 0.15 ? atan2(_fv[0], _fv[2]) : -PI / 2; } else { const r = lg.at(t, _lg); sp2 = r.speed; heading = r.moving ? r.yaw : r.yaw; }
      st.vspeed = sp2; const bob = 0.005 * sin(TAU * (t * 0.31 + b.seed)) + 0.004 * sin(TAU * (t * 0.53 + b.seed * 3)); st.y = W + bob; st.moving = 0; st.rest = 99;
      if (t < b.tSet) { const tf = smooth(ramp(t, b.tSet - 1.2, b.tSet + 0.6)); st.yaw = lerpAng(heading, M.h, tf); }
      else { const r = lg.at(t, _lg); const tEnd = r.moving ? 1e9 : (lg.L[r.leg] ? lg.L[r.leg].t1 : 0); st.yaw = r.moving ? r.yaw : lerpAng(heading, M.h, smooth(ramp(t, tEnd + 0.5, tEnd + 3.5))); }
      st.pitch = 0.03 * min(1.5, sp2); st.hp = 0.05; st.neck = 0.05 * min(1, sp2 / 1.2); st.roll = 0.03 * sin(TAU * (t * 0.2 + b.seed));
      if (t > b.tSet) { st.x += 0.01 * holdSig(t, b.seed + 0.1, 2.0, 1.0); st.z += 0.01 * holdSig(t, b.seed + 0.6, 2.0, 1.0); }
      st.still = 0; const e = evState(7, j, t); st.sy *= popSy(e);
      if (e.type) { const dip = bump(e.tau / 1.1) * e.amp; st.neck += 0.95 * dip; st.hp += 0.4 * dip; st.pitch += 0.05 * dip; st.dy -= 0.01 * dip; }
      if (t > b.tSet) { // natural: preen bursts, dips to the water, head turns that lead the body; never on a counted line
        const lineNow = lines7.some((l) => t > l[0] - 1.0 && t < l[1] + 1.2); const pa = floor(t / 15.0) * 15.0 + 2.0 + 8.0 * hash(floor(t / 15.0), j, 25); const pw = lineNow || sp2 > 0.05 ? 0 : pulse(t, pa, 3.4, 0.3); st.preen = max(st.preen, pw); st.preenSide = hash(floor(t / 15.0), j, 26) < 0.5 ? -1 : 1;
        const dp = lineNow || sp2 > 0.05 ? 0 : pulse(t, floor(t / 23.0) * 23.0 + 5.0 + 9.0 * hash(floor(t / 23.0), j, 27), 2.0, 0.3); st.neck += 0.5 * dp; st.hp += 0.3 * dp;
      }
      const wob = 0.4 * sin(TAU * 1.0 * t + b.seed * 9); st.vspeed *= 1 + 0.1 * wob;
      idleGaze(b, st, t, A * 0.5, null);
    };
  });
  return { birds, forms: slotsFor };
}
// ---------------------------------------------------------------- group 5: five gold rings (hoops: rotation = distance / radius, no slip)
const _rt = { spin: 0, lift: 0, tilt: 0, shine: 0 };
/** per-verse ring tricks (V6 ripple spin, V7 glint chase, V8 counter-spin pairs, V9 one-by-one shine, V10 wave, V11 all together, V12 chime when the toboggan passes); pure in t */
function ringTrick(j, t) {
  const o = _rt; o.spin = 0; o.lift = 0; o.tilt = 0; o.shine = 0; const ease = (u) => smooth(clamp(u));
  { const u = (t - (82.32 + 0.3 * j)) / 1.0; if (u > 0 && u < 1) { o.spin += TAU * ease(u); o.lift += 0.03 * bump(u); o.shine = max(o.shine, bump(u)); } }
  for (let p = 0; p < 2; p++) { const u = (t - (106.47 + 1.3 * p + 0.25 * j)) / 0.6; if (u > 0 && u < 1) o.shine = max(o.shine, bump(u)); }
  { const u = (t - (133.2 + 0.12 * floor(j / 2))) / 1.6; if (u > 0 && u < 1) { o.spin += (j % 2 ? -1 : 1) * TAU * ease(u); o.shine = max(o.shine, 0.7 * bump(u)); } }
  { const u = (t - (162.62 + 0.2 + j * 0.5)) / 0.5; if (u > 0 && u < 1) { o.shine = max(o.shine, bump(u)); o.lift += 0.04 * bump(u); } }
  { const w = t - 195.22; if (w > 0 && w < 3.4) { const a = sin(TAU * w / 1.6 - j * 0.9); const f = bump(w / 3.4); o.tilt += 0.28 * a * f; o.lift += 0.025 * max(0, a) * f; o.shine = max(o.shine, 0.6 * max(0, a) * f); } }
  { const u = (t - 231.44) / 1.4; if (u > 0 && u < 1) { o.spin += TAU * ease(u); o.shine = max(o.shine, bump(u)); } }
  { const u = (t - (295.4 + 0.12 * j)) / 1.1; if (u > 0 && u < 1) { o.spin += TAU * ease(u); o.shine = max(o.shine, bump(u)); o.lift += 0.03 * bump(u); } }
  return o;
}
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
      const tr = ringTrick(j, t); r.spin.rotation.z = ang + extra + tr.spin; if (t > click[j]) { r.pivot.position.y += tr.lift; r.lean.rotation.x += tr.tilt; if (tr.shine > 0) r.mat.emissiveIntensity = max(r.mat.emissiveIntensity, 0.25 + 1.6 * tr.shine); }
      // the click: a small bright flash on the slot
      const ck = t - click[j];
      const shine = (() => { let s = t > click[j] ? ringTrick(j, t).shine : 0; if (ck > 0 && ck < 0.6) s = bump(ck / 0.6); for (const f of FIVE_SHINE) { const tt = t - (f + j * PERIOD / 2); if (tt > 0 && tt < 0.9) s = max(s, bump(tt / 0.9)); } const e = t > click[j] ? evState(5, j, t) : null; if (e && e.type) s = max(s, bump(e.tau / 0.6)); return s; })();
      for (let q = 0; q < 3; q++) { const sp = r.spark[q]; const on = shine > 0.02; sp.visible = on; if (!on) continue; const a = q * 2.1 + t * 0.8; const rr = r.R * (q === 0 ? 1.0 : 0.82); const sz = (0.035 + 0.04 * (q === 0 ? 1 : 0.6)) * shine * (0.8 + 0.2 * sin(t * 20 + q)); sp.position.set(-sin(a) * rr * 0.0 + cos(a + 1.0) * rr, sin(a + 1.0) * rr, r.tube * 1.5); sp.scale.set(sz, sz, sz); sp.rotation.z = a - r.spin.rotation.z; }
    }
  };
  return { rings, root, upd };
}

// ---------------------------------------------------------------- the eight cows: standing at the manger (z -14.5..-14.1, 0.45 high), cud, tail swish, ear flicks; cow 7 eats from the bale beside the manger
const COW_LIFT_W = [155.98, 187.97, 224.8, 262.23];
const COW_ZSHIFT = 0.3; // each cow steps 0.3 m toward the manger (so the nose reaches the rim without a giraffe neck); cowPose follows
const BALE = { c: [-3.75, -14.35], size: [0.8, 0.45, 0.45] }; const MANGER_Z = -14.45;
function cowLift(i, t) { // 0..1 head lift; events: day-8 milking in turn, later maid lines, outro count-up
  let v = 0; const w1 = 127.0 + PERIOD * 0.5 * i; v = max(v, bump((t - w1) / 1.4));
  for (const W of COW_LIFT_W) v = max(v, bump((t - (W + 0.15 * i)) / 1.0) * 0.8);
  v = max(v, bump((t - (beat(round(beatIndex(293.6)) + 7) + 0.08 * i)) / 1.0) * 0.9); v = max(v, bump((t - (301.47 + 0.05 * i)) / 1.2));
  return v;
}
const strokeAmt = (t) => bump((t - 126.0) / 4.0) ; // Juno strokes the east-end cow's nose (cow 7) 126-130 (ALLOW2): the head comes down to her hand, turned east
const COW_S = 0.84, COW_NECK = [0, 0.66, 0.5], COW_HEAD = [0, 0.04, 0.27]; const COW_EAT_TH = 0.2;
const _rx = (x, y, z, th) => [x, y * cos(th) - z * sin(th), y * sin(th) + z * cos(th)];
const _ry = (x, y, z, ps) => [x * cos(ps) + z * sin(ps), y, -x * sin(ps) + z * cos(ps)];
const cowScale = (i) => COW_S * (0.95 + 0.1 * hash(800, i, 1));
/** neck extension that puts the nose on the manger rim at th = COW_EAT_TH (solved once per cow) */
const COW_EXT = Array.from({ length: 8 }, (_, i) => { const m = MARKS[8][i].cow; const s = cowScale(i); const tz = i === 7 ? BALE.c[1] + 0.05 : MANGER_Z; const need = (tz - (m[2] + COW_ZSHIFT)) / s - COW_NECK[2]; const th = COW_EAT_TH; return max(0, (need + 0.05 * sin(th)) / cos(th) - 0.52); });
function eatSig(i, t) { const s = holdSig(t, 0.11 + i * 0.083, 1.5, 0.8); return smooth((s + 0.5) / 0.4); } // head down in the manger about 70 % of the time, in holds of 1.5-6 s
function cowKin(i, t, o) {
  const m = MARKS[8][i].cow; const sc = cowScale(i); const lift = cowLift(i, t); const st = i === 7 ? strokeAmt(t) : 0; const sd = hash(800, i, 7);
  const eat = eatSig(i, t) * (1 - min(1, lift * 1.5)) * (1 - st);
  const up = 0.14 + 0.05 * holdSig(t, sd + 0.2, 1.2, 0.5); // head carried up: looking round, chewing
  let th = lerp(up, COW_EAT_TH + 0.05 * sin(TAU * 1.1 * t + i) * 0.5, eat) - 0.78 * lift + 0.5 * st * 0.55;
  const ps = (i === 7 ? 0.55 * st : 0) + 0.18 * holdSig(t, sd + 0.4, 1.6, 0.6) * (1 - eat) + (lift > 0.2 ? 0.05 * sin(TAU * t * 0.5 + i) : 0);
  const ext = COW_EXT[i] * eat; o.x = m[0]; o.y = groundY(m[0], m[2] + COW_ZSHIFT); o.z = m[2] + COW_ZSHIFT; o.sc = sc; o.th = th; o.ps = ps; o.lift = lift; o.eat = eat; o.ext = ext; return o;
}
const _ck = {};
/** world contact points of cow i at time t (the CROWD maids stroke the udder, Juno strokes the nose) */
export function cowPose(i, t) {
  const o = cowKin(i, t, _ck); const s = o.sc; const n = COW_NECK; const rot = (v) => { const a = _ry(v[0], v[1], v[2], o.ps); return _rx(a[0], a[1], a[2], o.th); };
  const h = rot([COW_HEAD[0], COW_HEAD[1], COW_HEAD[2] + o.ext]); const nose = rot([0, -0.04, 0.52 + o.ext]);
  return { udder: [o.x + 0.16 * s, o.y + 0.30 * s, o.z - 0.26 * s], head: [o.x + (n[0] + h[0]) * s, o.y + (n[1] + h[1]) * s, o.z + (n[2] + h[2]) * s], nose: [o.x + (n[0] + nose[0]) * s, o.y + (n[1] + nose[1]) * s, o.z + (n[2] + nose[2]) * s] };
}
function makeCow(i) {
  const r = (k) => hash(800, i, k); const root = G3(null); const body = G3(root, [0, 0.59, 0]); const A = new Acc();
  const PATCH = ['#5b3a2a', '#232329', '#b8662f', '#6b4a3a', '#3b2a22', '#a24a2e', '#2d2d36', '#8a5a3a'][i]; const white = i % 3 === 1 ? '#fbf1e4' : '#fbf8f2'; const PATCH2 = ['#7a5240', '#3a3a44', '#d0803f', '#8a6450', '#55403a', '#c06a45', '#454552', '#a67c58'][i];
  A.sph(white, [0, 0, 0], [0.305, 0.30, 0.58]); A.sph('#fff', [0, -0.12, 0.05], [0.27, 0.2, 0.5]);
  for (let q = 0; q < 5 + (i % 3); q++) { const th = 0.5 + hash(810, i, q) * 1.0, ph = hash(811, i, q) * TAU; const p = onEll(0.295, 0.29, 0.57, th, ph); const w = 0.09 + 0.08 * hash(812, i, q); for (let k = 0; k < 3; k++) A.sph(k ? PATCH2 : PATCH, [p[0] + (hash(820, i, q * 3 + k) - 0.5) * w, p[1] + (hash(821, i, q * 3 + k) - 0.5) * w * 0.8, p[2] + (hash(822, i, q * 3 + k) - 0.5) * w], [w * (k ? 0.6 : 1), w * 0.55 * (k ? 0.6 : 1), w * 0.9 * (k ? 0.6 : 1)], [hash(815, i, q), hash(816, i, q), 0]); }
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { A.cyl(white, [x * 0.15, -0.32, z * 0.33], 0.07, 0.38); A.sph('#4a3a34', [x * 0.15, -0.57, z * 0.335 + 0.01], [0.08, 0.05, 0.095]); A.sph(PATCH, [x * 0.15, -0.2, z * 0.33], [0.075, 0.1, 0.075]); }
  A.sph('#ffb7c0', [0, -0.28, -0.26], [0.15, 0.12, 0.14]); for (const [x, z] of [[-0.06, 0.04], [0.06, 0.04], [-0.06, -0.06], [0.06, -0.06]]) A.cone('#ff9fb0', [x, -0.4, -0.26 + z], 0.025, 0.07, [PI, 0, 0]);
  const cc = ['#e0353a', '#2f6fd0', '#2fa36b', '#a64fd6', '#f06a2a', '#e0357a', '#00a8b5', '#f5c518'][i];
  A.tor(cc, [0, 0.05, 0.47], 0.155, 0.03, [0, 0, 0]); A.sph('#ffd34d', [0, -0.15, 0.62], [0.045, 0.05, 0.045]); A.heart(RED, [0, -0.02, 0.69], 0.045);
  body.add(A.mesh());
  const tail = G3(body, [0, 0.12, -0.57]); { const a = new Acc(); a.cyl(white, [0, -0.2, 0], 0.018, 0.42); for (let q = 0; q < 5; q++) a.sph(PATCH, [(q - 2) * 0.012, -0.48 - (q % 2) * 0.03, 0], [0.025, 0.07, 0.025], [0, 0, (q - 2) * 0.12]); tail.add(a.mesh()); }
  const neck = G3(body, COW_NECK.map((c, k) => (k === 1 ? c - 0.59 : c))); const nm = new Acc(); nm.sph(white, [0, 0.0, 0.1], [0.16, 0.17, 0.25]); nm.sph(PATCH, [0.07 * (i % 2 ? 1 : -1), 0.08, 0.1], [0.08, 0.07, 0.11]); const neckM = nm.mesh(); neck.add(neckM);
  const head = G3(neck, COW_HEAD); head.scale.setScalar(0.8);
  const H = new Acc(); H.sph(white, [0, 0, 0], [0.2, 0.19, 0.22]); H.sph('#ffc2c8', [0, -0.07, 0.2], [0.15, 0.11, 0.12]);
  for (const x of [-1, 1]) { H.sph('#e8a8b0', [x * 0.05, -0.04, 0.3], 0.022); H.cone('#fff2cf', [x * 0.14, 0.2, -0.02], 0.04, 0.14, [0, 0, -x * 0.5]); H.sph('#ff8f9c', [x * 0.13, -0.05, 0.14], [0.04, 0.03, 0.02]); }
  H.sph(PATCH, [0.1 * (i % 2 ? 1 : -1), 0.07, 0.1], [0.1, 0.07, 0.1]); for (let q = -2; q <= 2; q++) H.cone(q % 2 ? '#f4e8d2' : '#fffaf0', [q * 0.03, 0.2, 0.06 - abs(q) * 0.01], 0.022, 0.09, [0.5 + abs(q) * 0.1, 0, q * 0.25]); // forelock tuft
  head.add(H.mesh()); const ey = eyeMesh(0.085, 0.17, 0.065, '#3a2418'); ey.position.set(0, 0.05, 0); head.add(ey);
  const jaw = G3(head, [0, -0.12, 0.2]); { const a = new Acc(); a.sph('#ffb0b8', [0, 0, 0.0], [0.1, 0.04, 0.1]); jaw.add(a.mesh()); }
  const hay = G3(head, [0, -0.1, 0.3]); { const a = new Acc(); for (let q = 0; q < 6; q++) a.cyl(q % 2 ? '#e9c65a' : '#d4a93f', [(q - 2.5) * 0.02, -0.01, 0.03 + q % 3 * 0.01], 0.004, 0.12, [0.4 + 0.1 * q, 0, (q - 2.5) * 0.25]); hay.add(a.mesh()); }
  const bolus = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: '#f1d6c6', roughness: 0.7, metalness: 0 })); bolus.visible = false; neck.add(bolus);
  const ears = [-1, 1].map((s) => { const e = G3(head, [s * 0.2, 0.1, -0.02]); const a = new Acc(); a.sph(PATCH === '#232329' ? '#3b3b44' : PATCH, [s * 0.08, 0, 0], [0.1, 0.035, 0.06]); a.sph('#ffb0b8', [s * 0.07, 0, 0.012], [0.07, 0.025, 0.04]); for (let q = -1; q <= 1; q++) a.cone('#fff4dc', [s * 0.17, 0.0, q * 0.02], 0.014, 0.07, [0, 0, -s * PI / 2 + q * 0.3]); e.add(a.mesh()); return e; }); // ear tufts
  root.scale.setScalar(cowScale(i));
  return { root, body, neck, neckM, head, jaw, hay, bolus, ears, tail, eyes: ey, seed: r(7), i };
}
const swishAt = (t, sd) => { const P = 5.2; const k = floor(t / P + sd); const a = (k - sd) * P + hash(k, floor(sd * 100), 51) * 2.4; const w = t - a; return w > 0 && w < 1.8 ? 0.6 * sin(TAU * 1.5 * w) * (1 - w / 1.8) : 0; };
function updateCow(c, t) {
  const o = cowKin(c.i, t, _ck); const sd = c.seed; c.root.position.set(o.x, o.y, o.z); c.root.rotation.y = 0;
  const br = sin(TAU * (t * (0.4 + 0.2 * sd) + sd)); c.body.scale.set(1 + 0.006 * br, 1 + 0.012 * br, 1 + 0.006 * br);
  c.body.rotation.z = 0.012 * holdSig(t, sd + 0.3, 2.0, 1.2); c.body.position.x = 0.012 * holdSig(t, sd + 0.6, 2.4, 1.4); // weight shifts
  c.neck.rotation.set(o.th, o.ps, 0.03 * holdSig(t, sd + 0.9, 1.5, 0.6));
  const ex = o.ext; c.head.position.z = COW_HEAD[2] + ex; c.neckM.scale.set(1, 1, 1 + ex / 0.22); c.neckM.position.z = ex * 0.5 * 0.0;
  // chewing: circles at 1.1 Hz about 70 % of the time (cud while the head is up, hay while it is down), a swallow now and then (the bolus rises the neck)
  const chewOn = smooth((holdSig(t, sd + 0.7, 1.4, 0.4) + 0.5) / 0.4); const w = TAU * 1.1 * t + sd * 6; const cj = chewOn * (0.5 + 0.5 * sin(w)); c.jaw.rotation.x = 0.26 * cj; c.jaw.position.x = 0.018 * cos(w) * chewOn;
  c.hay.visible = o.eat > 0.5; c.hay.rotation.x = 0.1 * sin(w) * chewOn;
  const moo = bump(ramp(o.lift, 0.2, 1)) * 1; c.jaw.rotation.x = max(c.jaw.rotation.x, 0.3 * moo);
  const sw = fr((t + sd * 13) / 8.0) * 8.0; const bz = sw < 0.9 ? sw / 0.9 : -1; c.bolus.visible = bz >= 0 && o.eat < 0.5; if (bz >= 0) c.bolus.position.set(0, -0.1 + 0.12 * bz, 0.0 + 0.3 * bz);
  // tail swish (lags 0.15 s), ear flicks every 2-6 s (ears lag the head 0.1 s)
  c.tail.rotation.z = swishAt(t - 0.15, sd) + 0.04 * holdSig(t, sd + 0.2, 1.3, 0.6); c.tail.rotation.x = 0.1 * holdSig(t, sd + 0.8, 2.0, 0.8);
  const thL = cowKin(c.i, t - 0.1, {}).th; const lagAmt = (thL - o.th) * 1.2;
  for (let e = 0; e < 2; e++) { const P = 2.0 + 4.0 * hash(800, c.i, 30 + e); const k = floor(t / P + sd * (e + 1)); const a = (k - sd * (e + 1)) * P + hash(k, c.i, 33 + e) * P * 0.5; const f = t - a; const flick = f > 0 && f < 0.25 ? sin(PI * f / 0.25) : 0; c.ears[e].rotation.z = (e ? -1 : 1) * (0.1 * holdSig(t, sd + 0.1 * e, 1.5, 0.5) - 0.55 * flick) + (e ? 0.05 : 0); c.ears[e].rotation.x = lagAmt * 0.8; }
  c.eyes.scale.y = 1 - 0.92 * blinkAt(t, sd);
}

// ---------------------------------------------------------------- Biscuit, the cream puppy: driven by TwelveData2.biscuitAt (route + act); smoothed so the trot starts, stops and turns like a dog
function makePuppy() {
  const root = G3(null); const bp = G3(root, [0, 0.21, 0]); const A = new Acc(); const cream = '#f6e4c4', tan = '#dfb98a', dark = '#7a5a3a';
  A.sph(cream, [0, 0, 0], [0.12, 0.11, 0.19]); A.sph('#fff6e6', [0, -0.04, 0.06], [0.1, 0.08, 0.13]); A.sph(tan, [0.03, 0.07, -0.04], [0.08, 0.05, 0.1]);
  for (let q = 0; q < 9; q++) { const a = q / 9 * PI; A.cone(q % 2 ? '#fff2dc' : cream, [cos(a) * 0.075 - 0.0, 0.0 - sin(a) * 0.06, 0.15], 0.022, 0.07, [PI / 2 + 0.5 - sin(a) * 0.2, 0, -(cos(a)) * 0.6 + PI * 0.0]); } // chest ruff
  for (let q = 0; q < 6; q++) A.sph(q % 2 ? tan : '#ecd2a8', [(q - 2.5) * 0.026, 0.095, -0.05 - (q % 2) * 0.03], [0.018, 0.022, 0.03], [-0.5, 0, (q - 2.5) * 0.2]); // back tufts
  A.tor('#e0353a', [0, 0.04, 0.15], 0.085, 0.02, [PI / 2 - 0.2, 0, 0]); A.heart(RED, [0, -0.035, 0.205], 0.022);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) A.sph(z > 0 ? cream : '#f0dcb8', [x * 0.075, -0.045, z * 0.11], [0.04, 0.045, 0.05]); // shoulders and haunches
  bp.add(A.mesh());
  const neck = G3(bp, [0, 0.06, 0.15]); const head = G3(neck, [0, 0.07, 0.07]); const H = new Acc(); H.sph(cream, [0, 0, 0], [0.1, 0.092, 0.095]); H.sph('#fff2dc', [0, -0.045, 0.075], [0.055, 0.045, 0.05]); H.sph('#3b2a22', [0, -0.025, 0.12], [0.022, 0.017, 0.016]); H.sph(tan, [-0.03, 0.07, 0.0], [0.05, 0.03, 0.05]);
  for (const s of [-1, 1]) { H.sph('#ff8f9c', [s * 0.07, -0.03, 0.07], [0.02, 0.014, 0.008], [0, s * 0.6, 0]); for (let q = 0; q < 4; q++) H.cone(q % 2 ? '#fff2dc' : cream, [s * 0.085, -0.035 - q * 0.012, 0.02 - q * 0.015], 0.016, 0.055, [0.1, 0, -s * (PI / 2 + 0.25 * (q - 1.5))]); } // cheek tufts
  for (let q = -1; q <= 1; q++) H.cone(tan, [q * 0.02, 0.09, 0.02], 0.014, 0.045, [-0.2, 0, q * 0.3]); H.cone('#ff9fb0', [0, -0.07, 0.085], 0.014, 0.035, [PI * 0.9, 0, 0]);
  head.add(H.mesh()); const ey = eyeMesh(0.04, 0.085, 0.032, '#4a3020'); ey.position.set(0, 0.025, 0); head.add(ey);
  const jaw = G3(head, [0, -0.06, 0.05]); { const a = new Acc(); a.sph(cream, [0, -0.012, 0.04], [0.04, 0.02, 0.05]); jaw.add(a.mesh()); } const tongue = G3(jaw, [0, -0.0, 0.07]); { const a = new Acc(); a.sph('#ff7f94', [0, -0.012, 0.0], [0.016, 0.006, 0.034]); tongue.add(a.mesh()); } tongue.visible = false;
  const ears = [-1, 1].map((s) => { const e = G3(head, [s * 0.075, 0.07, -0.01]); const a = new Acc(); a.sph(tan, [s * 0.02, -0.03, 0], [0.036, 0.05, 0.045], [0, 0, s * 0.35]); e.add(a.mesh()); const tip = G3(e, [s * 0.035, -0.07, 0]); const b2 = new Acc(); b2.sph(tan, [s * 0.008, -0.02, 0], [0.033, 0.045, 0.04], [0, 0, s * 0.2]); b2.cone('#f2dcc0', [s * 0.01, -0.06, 0], 0.012, 0.03, [PI, 0, 0]); tip.add(b2.mesh()); e.tip = tip; return e; });
  const tail = G3(bp, [0, 0.06, -0.18]); { const a = new Acc(); a.sph(cream, [0, 0.03, -0.015], [0.025, 0.05, 0.03], [-0.5, 0, 0]); tail.add(a.mesh()); } const tail2 = G3(tail, [0, 0.07, -0.04]); { const a = new Acc(); for (let q = -2; q <= 2; q++) a.sph(q % 2 ? '#fff2dc' : tan, [q * 0.014, 0.035, -0.012 - abs(q) * 0.008], [0.016, 0.06, 0.02], [-0.3, 0, q * 0.3]); tail2.add(a.mesh()); } tail.tip = tail2; // plume
  const leg = [], foot = []; const hips = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
  hips.forEach(([x, z]) => { const l = G3(bp, [x * 0.075, -0.07, z * 0.11]); const a = new Acc(); a.cyl(cream, [0, -0.05, 0], 0.03, 0.11); a.sph('#fff6e6', [0, -0.108, 0.012], [0.04, 0.022, 0.05]); if (z > 0) for (let q = 0; q < 3; q++) a.cone('#fff2dc', [x * 0.03, -0.02 - q * 0.02, -0.02], 0.012, 0.04, [0.2, 0, x * 0.5]); l.add(a.mesh()); leg.push(l); foot.push(G3(l, [0, -0.11, 0])); });
  const ballM = new THREE.Mesh(new THREE.SphereGeometry(WOOL_BALL.r, 14, 10), new THREE.MeshStandardMaterial({ color: '#e0353a', roughness: 0.9, metalness: 0 })); ballM.position.set(0, -0.075, 0.15); ballM.visible = false; head.add(ballM);
  const stk = new Acc(); stk.cyl('#8a5a32', [0, 0, 0], 0.011, 0.3, [0, 0, PI / 2]); stk.cyl('#6f4624', [0.09, 0.012, 0], 0.005, 0.07, [0, 0, 1.0]); const stickM = stk.mesh(false); stickM.position.set(0, -0.07, 0.12); stickM.rotation.set(0, 0.0, 0); stickM.visible = false; head.add(stickM);
  return { root, bp, neck, head, jaw, tongue, eyes: ey, ears, tail, leg, foot, ballM, stickM, seed: 0.37, L: 0.14 };
}
// ---- route tables (built once): smoothed position (9-sample box filter over 0.6 s), speed, gait phase (planted feet: dphi/dt = v / S(v)), act weights
const BIS = { dt: 0.05, n: 0, x: null, z: null, v: null, ph: null, ready: false };
const bisS = (v) => clamp(0.14 + 0.2 * v, 0.14, 0.62); const bisDuty = (v) => clamp(0.7 - 0.17 * v, 0.34, 0.7);
function bisBuild() {
  if (BIS.ready) return; const n = Math.ceil(306 / BIS.dt) + 2; BIS.n = n; BIS.x = new Float32Array(n); BIS.z = new Float32Array(n); BIS.v = new Float32Array(n); BIS.ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { let sx = 0, sz = 0; for (let k = -4; k <= 4; k++) { const p = biscuitAt(i * BIS.dt + k * 0.075).p; sx += p[0]; sz += p[2]; } BIS.x[i] = sx / 9; BIS.z[i] = sz / 9; }
  let ph = 0; for (let i = 0; i < n; i++) { const a = max(0, i - 1), b = min(n - 1, i + 1); const v = hypot(BIS.x[b] - BIS.x[a], BIS.z[b] - BIS.z[a]) / ((b - a) * BIS.dt); BIS.v[i] = v; if (i) ph += BIS.dt * (v > 0.05 ? v / bisS(v) : 0); BIS.ph[i] = ph; }
  BIS.ready = true;
}
const bisAt = (arr, t) => { const x = clamp(t / BIS.dt, 0, BIS.n - 1.001); const i = floor(x); return lerp(arr[i], arr[i + 1], x - i); };
const _bw = {}; // act weights: crossfades of 0.5 s at both ends of every route interval
function actW(name, t) { let w = 0; const W = BISCUIT_ROUTE; for (let i = 0; i < W.length; i++) { if (W[i][3] !== name) continue; const a = W[i][0], b = i + 1 < W.length ? W[i + 1][0] : 400; w = max(w, smooth(ramp(t, a - 0.05, a + 0.5)) * (1 - smooth(ramp(t, b - 0.05, b + 0.5)))); } return w; }
const BIS_HELD = (() => { const W = BISCUIT_ROUTE; const out = []; for (let i = 0; i < W.length; i++) if (W[i][3] === 'pickup') { let g = i; while (g < W.length && W[g][3] !== 'give') g++; if (g < W.length) out.push({ t0: W[i][0] + 0.45, t1: W[g][0] + (W[i][0] < 100 ? 1.4 : 0.6), ball: W[i][0] < 100 }); } return out; })();
const BIS_WATCH = [5.3, 11.4], BIS_UPHILL = [0, -30];
const _bs = { x: 0, z: 0, yaw: 0, v: 0, ph: 0, act: '' };
function bisState(t) {
  bisBuild(); const o = _bs; o.x = bisAt(BIS.x, t); o.z = bisAt(BIS.z, t); o.v = bisAt(BIS.v, t); o.ph = bisAt(BIS.ph, t);
  let sx = 0, sz = 0; for (let k = -4; k <= 4; k++) { const h = biscuitAt(t + k * 0.075).h; sx += sin(h); sz += cos(h); } o.yaw = atan2(sx, sz); o.act = biscuitAt(t).act; return o;
}
const _rf = {}, _rp = {};
/** the rail-top point (fwd, y) in Biscuit's local frame for the left (-1) / right (+1) paw; Biscuit stands beside the sled looking at it */
function railPoint(t, x, z, yaw, side) {
  let wx = 3.285, wy = 0.2, wz = z; if (CASTM && CASTM.sledFrame && CASTM.sledPoint) { try { CASTM.sledFrame(t, _rf); CASTM.sledPoint(_rf, clamp(z - _rf.z, -0.9, 0.9) + side * 0.07, 0.285 * (x > _rf.x ? 1 : -1), 0.17, _rp); wx = _rp.x; wy = _rp.y; wz = _rp.z; } catch (e) { /* fall back to the fixed point */ } }
  return [(wx - x) * sin(yaw) + (wz - z) * cos(yaw), wy];
}
function updatePuppy(p, t) {
  const o = bisState(t); const sd = p.seed; const gy = groundY(o.x, o.z); const v = o.v; const x = o.x, z = o.z; let yaw = o.yaw;
  const W = (n) => actW(n, t); const sleepW = W('sleep'), wakeW = W('wake'), watchW = W('watch'), lieW0 = W('lie'), sadW = W('sad'), sitW0 = W('sit'), giveW = W('give'), bowW = W('bow'), retW = W('retreat'), pickW = W('pickup'), carryW = W('carry'), railW = W('rail'), riseW = W('rise');
  const sadSit = t > 177.0 && t < 203.5 ? 1 : 0; // sits where the truck left, ears drooping
  const sit = clamp(sitW0 + giveW + 0.0 * wakeW, 0, 1) * (1 - 0); const lie = clamp(sleepW + lieW0 + watchW + wakeW * 0.7 + sadW, 0, 1);
  const mov = smooth(ramp(v, 0.08, 0.3)); const run = smooth(ramp(v, 1.5, 1.9)); const trot = smooth(ramp(v, 0.5, 0.9));
  p.root.position.set(x, gy, z); p.root.rotation.y = yaw;
  const br = sin(TAU * (t * (lie > 0.5 ? 0.4 : 0.8) + sd)); const wake = wakeW; const droop = max(sadW, sadSit * sitW0, retW, smooth(ramp(t, 70.0, 70.6)) * (1 - smooth(ramp(t, 77.0, 78.0))) * 0.8);
  // body: sit rear first, lie front first; play bow (front down, rump up); rail (stands on the hind legs, paws on the sled rail)
  const stand = 1 - max(sit, lie);
  const bobT = mov * (0.012 * trot * (1 - run)) * abs(sin(PI * o.ph * 2)) + run * 0.03 * sin(TAU * o.ph * 1.0 + 1.0);
  p.bp.position.y = 0.21 - 0.05 * sit - 0.12 * lie + 0.003 * br + bobT * mov + 0.02 * bowW + 0.05 * railW - 0.0 * pickW;
  p.bp.rotation.x = -0.6 * sit * (1 - lie) + run * 0.1 * sin(TAU * o.ph + 1.0) + 0.38 * bowW - 0.5 * railW + 0.1 * pickW + 0.15 * wake * sin(PI * clamp(ramp(t, 23.0, 26.0)));
  p.bp.position.z = -0.06 * sit * (1 - lie) + 0.08 * railW; p.bp.scale.set(1, 1 + 0.015 * br, 1);
  // shake-off after a delivery (head to tail at 4 Hz, 0.8 s)
  let shake = 0; for (const s0 of [97.6, 135.3, 147.3, 172.3, 130.9]) shake = max(shake, pulse(t, s0, 0.8, 0.15)); p.bp.rotation.y = 0.32 * shake * sin(TAU * 4 * t); p.neck.rotation.y = -0.2 * shake * sin(TAU * 4 * t - 0.8); p.tail.rotation.y = 0;
  // head: looks where the day takes it (the head leads the body), holds, glances
  let tx = null, tz = null; if (t < 66 && t > 24) { tx = BIS_WATCH[0]; tz = BIS_WATCH[1]; } else if (t > 63.5 && t < 70) { tx = 5.2; tz = 11.4; } else if (t > 216 && t < 297) { tx = BIS_UPHILL[0]; tz = BIS_UPHILL[1]; } else { const kk = kidsAt(t); tx = kk.p[0]; tz = kk.p[2]; }
  const want = clamp(angDiff(yaw, atan2(tx - x, tz - z)), -1.0, 1.0); const glance = (0.35 + 0.65 * smooth(holdSig(t, sd + 0.2, 1.3, 0.4) * 1.4 + 0.3)) * (1 - 0.9 * sleepW) * (1 - mov * 0.6);
  const sniffW = mov * (1 - trot) * smooth(holdSig(t, sd + 0.55, 1.6, 0.5) * 3 - 0.5); const sn = sniffW * (0.5 + 0.5 * sin(TAU * 3 * t)); const pant = clamp((sit + bowW + railW) * 0.6 + run * 0.5, 0, 1) * (t > 60 ? 1 : 0.3) * (1 - lie * 0.8);
  p.neck.rotation.x = 0.35 * sit * (1 - lie) - 0.1 * run + 0.55 * lie * sleepW + 0.2 * lie * (1 - sleepW) + 0.6 * pickW + 0.45 * sniffW + 0.3 * sadW - 0.25 * railW + 0.05 * mov;
  p.head.rotation.set(0.05 * holdSig(t, sd, 1.4, 0.4) - 0.25 * sit * (1 - lie) + 0.2 * sn * 0.3 + 0.15 * droop - 0.35 * bowW * 0 + 0.3 * wake * (1 - smooth(ramp(t, 24.0, 25.0))), want * glance * 0.8 * (1 - sleepW) + 0.5 * sleepW + 0.15 * sn * sin(TAU * 3 * t), 0.12 * holdSig(t, sd + 0.4, 1.5, 0.4) * (1 - sleepW) + 0.4 * sleepW + 0.15 * pickW * 0);
  p.eyes.scale.y = sleepW > 0.5 ? 0.08 : 1 - 0.92 * blinkAt(t, sd); if (wake > 0.2) p.eyes.scale.y = min(p.eyes.scale.y, 1 - 0.5 * (1 - smooth(ramp(t, 24.0, 25.0))));
  // jaw: yawn at the wake-up, pant after a run (10 deg at 3 Hz), the ball or stick in the mouth, a bark-less woof on the bow
  const held = BIS_HELD.find((h) => t >= h.t0 && t < h.t1); const yawn = pulse(t, 23.6, 2.2, 0.3); const wf = pulse(t, 65.4, 0.35) + pulse(t, 66.2, 0.35);
  p.jaw.rotation.x = held ? 0.08 : max(0.17 * pant * (0.5 + 0.5 * sin(TAU * 3 * t)), 0.5 * yawn, 0.3 * wf); p.tongue.visible = !held && (pant > 0.3 || yawn > 0.3);
  p.ballM.visible = !!held && held.ball; p.stickM.visible = !!held && !held.ball;
  // tail: plume with a 0.15 s lag; wag 4.5 Hz +-30 deg when happy, 2 Hz calm, low when sad/asleep, tucked in the retreat
  const happy = clamp(bowW + railW + run + giveW * 0.7 + riseW, 0, 1); const hz = lerp(2.0, 4.5, happy); const amp = (0.25 + 0.3 * happy) * (1 - lie * 0.8) * (1 - droop * 0.8) * (1 - sleepW);
  const wagF = (tt) => amp * sin(TAU * hz * tt + sd * 5); p.tail.rotation.set(-0.35 * sit - 0.2 + 0.35 * happy * 0 + 0.55 * droop + 0.9 * lie * (1 - sleepW * 0) + 0.3 * sleepW + 0.4 * (1 - droop) * happy * 0.5, wagF(t), 0); p.tail.tip.rotation.set(0.0, 0.5 * wagF(t - 0.15), 0.2 * wagF(t - 0.2));
  // ears: flop with a 0.1 s lag behind the gait; back when running, droop when sad, perk when listening
  const earDrv = (tt) => { const vv = bisAt(BIS.v, tt); const pp = bisAt(BIS.ph, tt); return 0.5 * smooth(ramp(vv, 0.3, 1.8)) * (0.6 + 0.4 * sin(TAU * pp * 2)); };
  const lagE = earDrv(t - 0.1), lagT = earDrv(t - 0.2); const flk = pulse(t, floor(t / 8.3) * 8.3 + 3.0, 0.25, 0.4);
  p.ears.forEach((e, k) => { const s = k ? 1 : -1; e.rotation.z = s * (0.12 + 0.35 * lagE + 0.55 * droop + 0.5 * run + 0.0) * -1 + (k ? 0.25 * flk : 0); e.rotation.x = -0.5 * run - 0.3 * lagE + 0.2 * smooth(ramp(sn, 0.1, 0.5)); e.tip.rotation.z = -s * 0.5 * lagT; });
  // legs: diagonal-pair trot (planted: stance foot moves back exactly as fast as the body goes forward), bound at the run speed
  const S = bisS(v); const duty = bisDuty(v); const bound = run; const ph4 = [0, 0.5 + 0.06 * bound * 0 - 0.44 * bound, 0.5 - 0.0 * bound, 0.0 + 0.5 * bound]; // LF RF LH RH: trot (0 .5 .5 0) -> bound (0 .06 .5 .56)
  for (let k = 0; k < 4; k++) {
    const l = p.leg[k]; const L = 0.11; const hind = k >= 2; const fr0 = k < 2;
    const evalLeg = (dd) => { let ph = dd + ph4[k]; ph -= floor(ph); const Aa = duty * S / 2; if (ph < duty) return [Aa * (1 - 2 * ph / duty), 0]; const q = (ph - duty) / (1 - duty); return [-Aa + 2 * Aa * smooth(q), sin(PI * q)]; };
    l.position.y = -0.07;
    if (railW > 0.05 && fr0) { // front paws on the toboggan side rail: two-link-free IK to the real rail point (sledPoint from the cast when it is loaded)
      const a = p.bp.rotation.x; const hy = p.bp.position.y + (-0.07 * cos(a) - 0.11 * sin(a)), hz = p.bp.position.z + (-0.07 * sin(a) + 0.11 * cos(a)); const rl = railPoint(t, x, z, yaw, k === 0 ? -1 : 1);
      const dz = rl[0] - hz, dy = rl[1] - hy; const ang = atan2(-dz, -dy); const len = hypot(dz, dy);
      l.rotation.x = lerp(0, ang - a, railW); l.scale.y = lerp(1, clamp(len / 0.125, 0.75, 1.3), railW); l.rotation.z = lerp(0, (k === 0 ? 1 : -1) * 0.0, railW); l.position.x = (k === 0 ? -1 : 1) * lerp(0.075, 0.07, railW); continue; }
    if (bowW > 0.05 && fr0) { l.rotation.x = -0.45 * bowW; l.scale.y = 1 + 0.25 * bowW; continue; }
    if (lie > 0.02 && mov < 0.2) { l.rotation.x = lerp(0, hind ? -1.5 : -1.35, lie); l.scale.y = lerp(1, 0.3, lie); continue; }
    if (sit > 0.02 && mov < 0.2) { if (hind) { l.rotation.x = -1.3 * sit; l.scale.y = max(0.25, 1 - 0.65 * sit); } else { l.rotation.x = 0; l.scale.y = 1 + 0.55 * sit; } continue; }
    if (pickW > 0.1 && fr0) { l.rotation.x = -0.25 * pickW; }
    const e = evalLeg(o.ph); const f = mov * e[0], lift = mov * e[1]; const th = -atan(f / L); l.rotation.x = th; l.scale.y = max(0.05, (1 / cos(th)) * (1 - 0.4 * lift * (1 + 0.6 * run)));
  }
  return { x, y: gy, z, yaw, v, act: o.act, held: held ? (held.ball ? 'woolBall' : 'stick') : null, sit, lie };
}
// ---------------------------------------------------------------- swan ripples (one InstancedMesh: 3 expanding rings per swan) and V wakes
const _o5 = [0, 0, 0, 0, 0];
function makeRipples(swans, paths) {
  const NR = swans.length * 4; const geo = new THREE.RingGeometry(0.93, 1.0, 40); geo.rotateX(-PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: '#f4fcff', transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const im = new THREE.InstancedMesh(geo, mat, NR); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const S = new THREE.Vector3(); const Pv = new THREE.Vector3(); const col = new THREE.Color();
  const vs = swans.map((b, j) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.06), new THREE.MeshBasicMaterial({ color: '#f4fcff', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); a.rotation.x = -PI / 2; const bm = a.clone(); g.add(a, bm); g.userData = { a, b: bm }; return g; });
  const upd = (t) => {
    const W = POND.water; let n = 0;
    swans.forEach((b, j) => {
      const st = b.st; const path = { tIn: b.tIn, tEnd: b.tSet, at: (tt, o) => { b.posAt(tt, _o5); o[0] = _o5[0]; o[2] = _o5[2]; return o; } }; const alive = st.vis; const P = 2.6;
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
/** the manger (11 x 0.45 x 0.4 at (-10.1,-14.3)) and the hay bale for cow 7 are drawn here until the world agent builds them (set A2_OWN_PROPS = false then) */
export const A2_OWN_PROPS = false;
function makeFeedProps() {
  const g = new THREE.Group(); g.name = 'feedProps'; const M = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 }); const box = (c, sx, sy, sz, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), M(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const gy = (x, z) => groundY(x, z); const cx = -10.1, cz = -14.3, y0 = gy(cx, cz);
  box('#8b5e3c', 11.0, 0.07, 0.4, cx, y0 + 0.2, cz); box('#7a5233', 11.0, 0.3, 0.05, cx, y0 + 0.3, cz - 0.175); box('#9a6a42', 11.0, 0.3, 0.05, cx, y0 + 0.3, cz + 0.175); for (const x of [-15.3, -12.2, -9.1, -6.0, -4.9]) box('#6e4a2c', 0.08, 0.4, 0.34, x, y0 + 0.2, cz); // legs and the rim
  for (let i = 0; i < 70; i++) { const x = cx - 5.4 + (i + hash(900, i, 1)) * (10.8 / 70); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 4), M(i % 2 ? '#e9c65a' : '#d4a93f', 0.9)); m.position.set(x, y0 + 0.42 + 0.03 * hash(900, i, 2), cz + (hash(900, i, 3) - 0.5) * 0.25); m.rotation.set(0.2 + hash(900, i, 4), hash(900, i, 5) * 3, 1.4); g.add(m); }
  const bx = BALE.c[0], bz = BALE.c[1], by = gy(bx, bz); box('#d9b44f', 0.8, 0.45, 0.45, bx, by + 0.225, bz); for (const dx of [-0.2, 0.2]) box('#8f6a2a', 0.025, 0.46, 0.46, bx + dx, by + 0.225, bz); for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 4), M('#e6c25c', 0.9)); m.position.set(bx - 0.38 + hash(901, i, 1) * 0.76, by + 0.46, bz - 0.2 + hash(901, i, 2) * 0.4); m.rotation.set(1.2 * hash(901, i, 3), hash(901, i, 4) * 3, 1.3); g.add(m); }
  return g;
}
export function buildAnimals(ctx = {}) {
  buildEvents();
  const group = new THREE.Group(); group.name = 'animals2';
  const flocks = [groupPartridge(), groupDoves(), groupHens(), groupColly(), null, groupGeese(), groupSwans()]; // index = group-1
  const rings = groupRings(); flocks[4] = { birds: [] };
  const all = []; flocks.forEach((f, gi) => { for (const b of f.birds) { b.k = gi + 1; b.j = all.filter((x) => x.k === gi + 1).length; all.push(b); group.add(b.root); b.root.visible = false; } });
  const eggs = flocks[5].eggs; for (const e of eggs) group.add(e); group.add(flocks[5].gosling); if (flocks[1].ownNest) group.add(flocks[1].nestG);
  group.add(rings.root); if (A2_OWN_PROPS) group.add(makeFeedProps());
  const cows = Array.from({ length: 8 }, (_, i) => { const c = makeCow(i); group.add(c.root); return c; });
  const pup = makePuppy(); group.add(pup.root);
  const swans = flocks[6].birds; const ripples = makeRipples(swans); group.add(ripples.im); for (const v of ripples.vs) group.add(v);
  let pupSt = {}; const ready = castReady;
  let sungK = 0;
  function pose(t, camera) {
    sungK = sungGroup(t);
    for (const b of all) { const st = b.st; resetState(st); const A = groupAmp(b.k, t, sungK); b.tl(t, st, A); lensFace(b, st, t); applyBird(b, st, t, A); if (b.twigM) { b.twigM.visible = st.twig === 1; b.ribM.visible = st.twig === 2; } }
    flocks[1].updNest(t); flocks[5].updGosling(t);
    rings.upd(t, camera, groupAmp(5, t, sungK)); for (let i = 0; i < 8; i++) updateCow(cows[i], t);
    pupSt = updatePuppy(pup, t); ripples.upd(t);
  }
  const m = {
    group, ready, update(t, camera) { pose(t, camera); },
    probe(t) {
      pose(t, null); group.updateMatrixWorld(true); const members = []; const wp = new THREE.Vector3(); const hv = new THREE.Vector3(); const hq = new THREE.Quaternion();
      const names = ['partridge', 'dove', 'hen', 'colly', 'ring', 'goose', 'swan'];
      const fwdOf = (obj) => { obj.getWorldQuaternion(hq); hv.set(0, 0, 1).applyQuaternion(hq); return [hv.x, hv.y, hv.z]; };
      for (const b of all) { const st = b.st; b.root.getWorldPosition(wp); const pos = [wp.x, wp.y, wp.z]; b.head.getWorldPosition(wp); const head = [wp.x, wp.y, wp.z]; const feet = b.foot.map((f) => { f.getWorldPosition(wp); return [wp.x, wp.y, wp.z]; });
        members.push({ id: `${names[b.k - 1]}${b.j}`, group: b.k, kind: b.kind, pos, head, headFwd: fwdOf(b.head), visible: !!st.vis && b.root.visible, feet: b.leg.length ? feet : undefined, contacts: { fly: !!st.fly, speed: st.vspeed || 0, moving: !!st.moving, sit: st.sit, carrying: st.twig === 1 ? 'twig' : st.twig === 2 ? 'ribbon' : null } }); }
      rings.rings.forEach((r) => { r.pivot.getWorldPosition(wp); const sp = new THREE.Vector3(); r.spin.getWorldPosition(sp); members.push({ id: `ring${r.j}`, group: 5, kind: 'ring', pos: [wp.x, wp.y, wp.z], head: [sp.x, sp.y, sp.z], visible: r.pivot.visible, contacts: { spinZ: r.spin.rotation.z, centreY: sp.y, radius: r.Ro, contactY: wp.y } }); });
      eggs.forEach((e, j) => members.push({ id: `egg${j}`, group: 6, kind: 'egg', pos: [e.position.x, e.position.y, e.position.z], head: [e.position.x, e.position.y, e.position.z], visible: e.visible }));
      cows.forEach((c, i) => { const p = cowPose(i, t); const hooves = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { c.root.localToWorld(wp.set(x * 0.15, 0.0, z * 0.335)); return [wp.x, wp.y, wp.z]; }); members.push({ id: `cow${i}`, group: 8, kind: 'cow', pos: [c.root.position.x, c.root.position.y, c.root.position.z], head: p.head, headFwd: fwdOf(c.head), visible: true, feet: hooves, contacts: { udder: p.udder, nose: p.nose, headObj: (c.head.getWorldPosition(wp), [wp.x, wp.y, wp.z]), eat: cowKin(i, t, {}).eat } }); });
      pup.root.getWorldPosition(wp); const hp = new THREE.Vector3(); pup.head.getWorldPosition(hp); const feet = pup.foot.map((f) => { f.getWorldPosition(wp); return [wp.x, wp.y, wp.z]; }); pup.root.getWorldPosition(wp); const jawp = new THREE.Vector3(); pup.ballM.getWorldPosition(jawp);
      members.push({ id: 'biscuit', group: 13, kind: 'puppy', pos: [wp.x, wp.y, wp.z], head: [hp.x, hp.y, hp.z], headFwd: fwdOf(pup.head), visible: true, feet, contacts: { act: pupSt.act, speed: pupSt.v, held: pupSt.held, heldPos: [jawp.x, jawp.y, jawp.z] } });
      let draw = 0; group.traverseVisible((o) => { if (o.isMesh) draw++; });
      return { members, sung: sungK, draw, attachments: [{ id: 'biscuit', what: pupSt.held, hand: 'jaw', pos: [jawp.x, jawp.y, jawp.z] }], props: { gosling: flocks[5].gosling.visible, nestTwigs: flocks[1].nestG.children.filter((c) => c.visible).length }, colliders: A2_COLLIDERS };
    },
  };
  return m;
}
