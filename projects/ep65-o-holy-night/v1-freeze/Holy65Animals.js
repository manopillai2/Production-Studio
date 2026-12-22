// Episode 65 "O Holy Night": the animals (ANIMALS builder). donkey Pita (new, pita65.glb), puppy Pip (ep56 GLB, read only), three camels (ep55 ToonBeast,
// imported, not edited), the cow (ep61 Beast61, imported, not edited). Everything is a PURE function of song time: any frame renders the same.
// ============================================================================ API (read this; kept true)
// import { loadHoly65Animals, animalStateAt, ANIMAL_IDS } from './Holy65Animals.js';
// ANIMAL_IDS = ['pita', 'pip', 'camel0', 'camel1', 'camel2', 'cow']          (camel0 gold, camel1 teal, camel2 plum = the sleepy one)
// const animals = await loadHoly65Animals(load?)      load(rel) -> Promise<THREE scene> (a fresh clone of /media/<rel>.glb); default uses loadGLTF.
// group.add(animals.group);
// animals.update(t, ctx)     once per frame, AFTER people and props are posed. The whole PLAN.md choreography (walks, sleep, ears, bow, yawn,
//                            chew, breathing, blinks, default gazes) is built in; ctx is optional and every field in it is optional:
//   ctx.ground(x, z)         floor height (default: 0)
//   ctx.props                set.props: packSaddle is put on Pita's back and camelLantern0..2 on the camels (position + quaternion ONLY;
//                            visibility stays yours; show the saddle and lanterns yourself). They must be children of a group at the world origin.
//   ctx.look = { pita|pip|camel0|camel1|camel2|cow: Vector3 (world) | null }   gaze override (null / absent = built-in gaze)
//   ctx.lookW = { id: 0..1 } weight of the override (default 1). Ramp it: the override is applied as given (no smoothing, stateless).
//   ctx.nuzzle               Vector3: Tobi's finger tips; during 223.6..226.6 Pip stretches so his nose stops 1.5 cm short of it
// After update():
// animals.point(id, name) -> world Vector3 (copy). name: 'head' (between the eyes, use as a gaze target), 'nose', 'back' (top of the back),
//                            'saddle' and 'bundleSlot' (pita only), 'lantern' (camels only)
// animals.saddle() -> { position: Vector3, quaternion: Quaternion }   Pita's saddle-top socket (the packSaddle's origin)
// animals.bundleSlot() -> Vector3      where the BOTTOM of Tobi's bundle rests on the saddle (= saddle origin + userData.bundleSlot)
// animalStateAt(id, t) -> { x, z, heading (rad), speed (m/s), d (m walked), visible }   root state, no load needed (cow: fixed)
// animals.pita / .pip / .camels[i] / .cow   the rigs, each with .holder (Object3D, world root), .headPoint, .nosePoint
// Visibility: camels are hidden before they enter (t < 127); the module sets their holder.visible. Others are always visible.
// Default timing: Pita dozes, droops 31-41, ears perk 41.44, walks 103.5-122 to DW, bows 187.6, looks round at her load 229-233.
//   Pip sleeps on the rug, ears up 41.44, springs up and wags 49.5 (hops; moves to (-3.0, 1.2) at 55-59), leads 102.8-119, greets Tobi 141-151, sits at his feet (-0.1, -1.15),
//   chin on paws 187.6, nuzzles 224-226.5. Camels walk in 127-146 to CA and park. Cow lies at CB and chews.
// =============================================================================================
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Quad } from './JingleActors.js';
import { Actor } from './Roof45Rig.js';
import { ToonBeast } from './Kings2Beast.js';
import { Beast61 } from './Manger61Beasts.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, floor } = Math; const TAU = PI * 2; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), smooth((x - i) * period / 0.7)) * 2 - 1; };
const blinks = (t, seed, every = 4.2) => { const i = floor(t / every); let v = 0; for (const k of [i - 1, i]) { const d = abs(t - (k * every + noise(k, seed) * every * 0.65)); if (d < 0.13) v = max(v, 1 - d / 0.13); } return clamp(v * 1.4); };
const flick = (t, seed, every = 6) => { const i = floor(t / every); const f = t - (i * every + noise(i, seed) * every * 0.7); return f >= 0 && f < 0.35 ? sin(PI * f / 0.35) : 0; };
const win = (t, a, b, ei = 0.5, eo = 0.5) => smooth((t - a) / ei) * (1 - smooth((t - b) / eo));
/** keyframes [[time, value, blend seconds (default 0.6)]]: the value eases from the previous one starting at `time` */
const track = (t, keys) => { let v = keys[0][1]; for (const [at, to, d = 0.6] of keys) { if (t < at) break; v = lerp(v, to, smooth((t - at) / d)); } return v; };

export const ANIMAL_IDS = ['pita', 'pip', 'camel0', 'camel1', 'camel2', 'cow'];
const STAR = [3, 53, -80], BABY = [3.0, 0.7, -4.9], GROTTO = [3.3, 1.0, -4.5], SKY = [0, 9, -22];

// ------------------------------------------------------------------ routes (PLAN.md 2.10 / 2.11): walks along smooth curves, turns in place
const W = (t0, t1, ...pts) => ({ walk: true, t0, t1, pts });
const T = (t0, t1, to) => ({ walk: false, t0, t1, to });
const ROUTES = {
  pita: { x: -5.9, z: 2.0, h: 70, segs: [T(103.2, 104.2, 99), W(104.2, 123.6, [-5.9, 2.0], [-2.6, 1.5], [-1.9, -0.6], [-1.3, -2.4]), T(123.8, 125.4, 70)] },
  pip: { x: -3.1, z: 1.45, h: 10, segs: [T(55.0, 57.6, 158), W(57.7, 59.1, [-3.1, 1.45], [-3.0, 1.2]), T(101.6, 102.8, 108), W(102.8, 118.5, [-3.0, 1.2], [-1.8, 0.62], [0.3, -0.12], [1.2, -0.85]), T(119.0, 121.0, 40),
    T(139.3, 140.3, 70), W(140.3, 143.4, [1.2, -0.85], [1.9, -0.55], [2.7, -0.4]), T(143.4, 146.3, 270), W(146.3, 151.8, [2.7, -0.4], [1.2, -0.75], [-0.1, -1.15]), T(151.9, 155.0, 80), T(221.9, 223.9, 194)] },
  camel0: { x: 16.4, z: 0.3, h: -90, segs: [W(127.4, 145.8, [16.4, 0.3], [11, 0.32], [7.6, 0.3])] },
  camel1: { x: 17.1, z: -0.7, h: -90, segs: [W(128.6, 146.2, [17.1, -0.7], [12, -0.68], [8.9, -0.7])] },
  camel2: { x: 18.0, z: -1.7, h: -90, segs: [W(130.2, 146.6, [18.0, -1.7], [13, -1.7], [10.1, -1.7])] },
};
const RAMP = 0.9; // s of acceleration and of braking
const prof = (t, a, b) => { const D = b - a, r = min(RAMP, D / 2), u = clamp(t - a, 0, D), v = 1 / (D - r); return u < r ? [v * u * u / (2 * r), v * u / r] : u > D - r ? [1 - v * (D - u) ** 2 / (2 * r), v * (D - u) / r] : [v * (u - r / 2), v]; };
for (const R of Object.values(ROUTES)) for (const s of R.segs) if (s.walk) {
  s.curve = new THREE.CatmullRomCurve3(s.pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); s.curve.arcLengthDivisions = 400; s.len = s.curve.getLength();
  s.at = (d) => { const u = clamp(d / s.len); const p = s.curve.getPointAt(u), g = s.curve.getTangentAt(u); return { x: p.x, z: p.z, heading: atan2(g.x, g.z) }; };
}
const angLerp = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
function rootAt(id, t) {
  const R = ROUTES[id]; let x = R.x, z = R.z, heading = R.h * D2R, speed = 0, d = 0, turn = 0, seg = null, sd = 0;
  for (const s of R.segs) {
    if (t < s.t0) break;
    if (s.walk) {
      const [u, du] = prof(t, s.t0, s.t1); const P = s.at(u * s.len); x = P.x; z = P.z; heading = angLerp(heading, P.heading, smooth((t - s.t0) / 0.8)); d += u * s.len;
      if (t < s.t1) { speed = du * s.len; seg = s; sd = u * s.len; }
    } else {
      const to = s.to * D2R; const u = clamp((t - s.t0) / (s.t1 - s.t0));
      if (t < s.t1) turn = atan2(sin(to - heading), cos(to - heading)) * 6 * u * (1 - u) / (s.t1 - s.t0);
      heading = angLerp(heading, to, smooth(u));
    }
  }
  return { x, z, heading, speed, d, turn, seg, sd };
}
export function animalStateAt(id, t) {
  if (id === 'cow') return { x: 6.0, z: -6.55, heading: -PI / 2, speed: 0, d: 0, visible: true };
  const s = rootAt(id, t); return { x: s.x, z: s.z, heading: s.heading, speed: s.speed, d: s.d, visible: !id.startsWith('camel') || t >= 127 };
}

// ------------------------------------------------------------------ gaze: keys [time, world point | null, weight, blend s]; yaw / pitch are blended, never a snap
function gaze(t, keys, origin, heading) {
  let yaw = 0, pitch = 0;
  for (const [at, p, w = 0.8, dur = 0.9] of keys) {
    if (t < at) break; let ty = 0, tp = 0;
    if (p) { const dx = p[0] - origin.x, dy = p[1] - origin.y, dz = p[2] - origin.z; const rel = atan2(sin(atan2(dx, dz) - heading), cos(atan2(dx, dz) - heading)); const back = 1 - clamp((abs(rel) - 2.3) / 0.6); ty = clamp(rel, -1.15, 1.15) * w * back; tp = clamp(atan2(-dy, hypot(dx, dz)), -0.55, 0.55) * w * back; }
    const k = smooth((t - at) / dur); yaw = lerp(yaw, ty, k); pitch = lerp(pitch, tp, k);
  }
  return [yaw, pitch];
}
function withOverride(yp, ctx, id, origin, heading) {
  const p = ctx.look?.[id]; if (!p) return yp; const w = clamp(ctx.lookW?.[id] ?? 1);
  const [y, q] = gaze(1, [[0, [p.x, p.y, p.z], 1, 0.001]], origin, heading); return [lerp(yp[0], y, w), lerp(yp[1], q, w)];
}

// ------------------------------------------------------------------ a big cute eye (dark, two glints, lid, happy closed curve, soft brow)
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
function cuteEye(r, side, { coat = '#ABA7AD', iris = '#4a2a1c' } = {}) {
  const G = new THREE.Group(); const spark = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const ball = (rr, m, x, y, z, sz = 1, sy = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(rr, 24, 18), m); o.position.set(x, y, z); o.scale.set(1, sy, sz); G.add(o); return o; };
  ball(r * 1.08, std('#F6F1EA', { roughness: 0.3, emissive: new THREE.Color('#2e2a28') }), 0, 0, -r * 0.08, 0.55, 1.06); // a thin white rim
  ball(r * 0.94, std(iris, { roughness: 0.12 }), -side * r * 0.04, -r * 0.02, r * 0.12, 0.55, 1.05);
  ball(r * 0.62, std('#120c0c', { roughness: 0.1 }), -side * r * 0.06, -r * 0.02, r * 0.38, 0.45, 1.05);
  const sparks = [ball(r * 0.24, spark, -side * r * 0.3, r * 0.34, r * 0.66, 0.4), ball(r * 0.11, spark, side * r * 0.24, -r * 0.28, r * 0.68, 0.4)];
  const lidBox = new THREE.Group(); lidBox.scale.set(1, 1.08, 0.74); lidBox.position.z = -r * 0.04; G.add(lidBox);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.14, 24, 12, 0, TAU, 0, PI / 2), std(coat, { roughness: 0.85, side: THREE.DoubleSide })); lidBox.add(lid);
  const shut = new THREE.Mesh(new THREE.TorusGeometry(r * 0.66, r * 0.085, 6, 24, PI * 0.72), std('#3a2a26')); shut.position.set(0, r * 0.22, r * 0.88); shut.rotation.z = PI * 1.14; G.add(shut);
  const brow = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, r * 0.11, 6, 20, PI * 0.42), std('#6a636c', { roughness: 0.8 })); brow.rotation.z = PI * 0.29; const browBox = new THREE.Group(); browBox.position.set(0, r * 0.42, r * 0.42); browBox.add(brow); G.add(browBox);
  G.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  /** closed 0..1, up (brow raise) 0..1, worry (inner end up) 0..1 */
  G.userData.set = (closed, up = 0, worry = 0) => { const c = clamp(closed); lid.rotation.x = -0.95 + c * (PI / 2 + 0.95); lid.visible = c > 0.03; shut.visible = c > 0.85; for (const s of sparks) s.visible = c < 0.5; browBox.position.y = r * (0.42 + 0.35 * up - 0.1 * c); browBox.rotation.z = -side * 0.35 * worry; };
  G.userData.set(0); return G;
}
/** where the surface of a rest-posed mesh is, seen from `dir` (all in the rig's root frame) */
function surfaceAt(root, inside, dir) {
  const d = V(...dir).normalize(); const o = V(...inside).addScaledVector(d, 2); root.updateMatrixWorld(true);
  const hit = new THREE.Raycaster(o, d.clone().negate()).intersectObject(root, true).find((h) => h.object.isMesh && !/mane|forelock|tuft|ear/.test(h.object.name));
  return hit ? hit.point : V(...inside).addScaledVector(d, 0.15);
}

// ------------------------------------------------------------------ Pita the donkey
const PITA_STRIDE = 0.56, PITA_DUTY = 0.62, PITA_OFF = [0.75, 0.25, 0, 0.5]; // FL, FR, RL, RR: lateral sequence walk
const PITA_LOOKS = [[0, null], [12.5, [-4.2, 1.0, -0.45], 0.3, 2], [31.3, null, 0, 2], [41.7, STAR, 0.85, 0.7], [46, [-4.0, 0.9, -0.3], 0.6, 1.2], [58.9, STAR, 0.8], [65.2, [-3.9, 0.6, -0.1], 0.6, 1.2], [73, SKY, 0.6, 1.4], [88.5, [-3.6, 0.1, 1.5], 0.7, 1.2], [99, [-2.0, 1.2, 0.8], 0.5], [104, null], [125.6, BABY, 0.8, 1.2], [130, [12, 1.0, 0], 0.8, 1.2], [146.5, [5.0, 1.0, -3.2], 0.75, 1.4], [154, BABY, 0.85, 1.2], [187.4, null], [193.2, BABY, 0.8, 1.2], [211.5, [0.5, 1.0, -1.6], 0.35, 1.2], [228.8, [-1.9, 0.9, -2.7], 1.0, 1.0], [233.4, [-0.3, 1.0, -1.8], 0.45, 1.0], [240, BABY, 0.8, 1.6], [263, STAR, 0.6, 1.2], [270, BABY, 0.8, 1.2], [296, null, 0, 2]];
class Pita {
  constructor(scene) {
    scene.traverse((o) => { if (o.isMesh) { for (const m of [].concat(o.material)) { m.metalness = 0; if (m.name === 'hair') m.side = THREE.DoubleSide; } } });
    const q = new Quad({ scene }, 0.95); this.q = q; this.holder = q.holder; this.holder.name = 'holy65_pita';
    this.headPoint = V(); this.nosePoint = V(); this.stats = {};
    this.eyes = [1, -1].map((s) => {
      const dir = [s * 0.50, 0.03, 0.866]; const hit = surfaceAt(q.obj, [s * 0.05, 1.135, 0.60], dir); const r = 0.047;
      const eye = cuteEye(r, s); const at = hit.clone().addScaledVector(V(...dir).normalize(), -r * 0.22);
      q.attach('Head', eye, at, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(...dir).normalize())); eye.userData.at = at; return eye;
    });
    const mark = (bone, at) => q.attach(bone, new THREE.Object3D(), V(...at));
    this.marks = { head: mark('Head', [0, 1.14, 0.74]), nose: mark('Head', [0, 1.045, 0.86]), back: mark('Spine', [0, 0.945, 0]), saddle: mark('Spine', [0, 0.98, 0]), bundleSlot: mark('Spine', [0, 0.98, -0.03]) };
  }
  pose(t, ctx) {
    const q = this.q; const S = rootAt('pita', t); const ground = ctx.ground || (() => 0);
    const yawQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S.heading);
    const g0 = ground(S.x, S.z); q.place(V(S.x, g0, S.z), yawQ); this.holder.updateMatrixWorld(true);
    const walkK = S.seg ? smooth(S.sd / 0.22) * smooth((S.seg.len - S.sd) / 0.22) : 0;
    const phase = S.seg ? S.sd / PITA_STRIDE : 0; const turnK = clamp(abs(S.turn) / 0.35) * (1 - walkK);
    // feet: planted hooves are world points taken from the path (no slide); swing hooves arc to the next one
    const feet = q.legs.map((leg, i) => {
      const home = leg.home.clone();
      let h = home;
      if (walkK > 1e-4) {
        const u = phase + PITA_OFF[i], n = floor(u), f = u - n;
        const anchor = (c) => { const P = S.seg.at(clamp((c - PITA_OFF[i] + PITA_DUTY / 2) * PITA_STRIDE, 0, S.seg.len)); const w = V(leg.home.x, 0, leg.home.z).applyAxisAngle(V(0, 1, 0), P.heading).add(V(P.x, 0, P.z)); w.y = ground(w.x, w.z) + leg.home.y; return w; };
        let w; if (f < PITA_DUTY) w = anchor(n); else { const k = (f - PITA_DUTY) / (1 - PITA_DUTY); w = anchor(n).lerp(anchor(n + 1), smooth(k)); w.y += sin(PI * k) * 0.07; }
        h = home.clone().lerp(q.toLocal(w), walkK);
      }
      if (turnK > 0.001) h.y += turnK * max(0, sin(t * TAU * 1.5 + PITA_OFF[i] * TAU)) * 0.045;
      return h;
    });
    // ---- acting tracks
    const droop = track(t, [[0, 0.55], [12.5, 0.4, 2], [31.4, 0.9, 1.6], [41.45, 0, 0.25], [296, 0.25, 3]]);
    const perk = track(t, [[0, 0], [41.45, 1, 0.22], [46, 0.35, 1], [58.8, 1, 0.3], [66, 0.3, 1], [92.9, 1, 0.3], [99, 0.3, 1], [124.3, 1, 0.3], [129, 0.4], [228.6, 1, 0.25], [233, 0.4], [262.9, 1, 0.3], [276, 0.4, 1]]);
    const doze = track(t, [[0, 0.88], [12.5, 0.45, 2.5], [31.4, 0.62, 1.5], [41.45, 0, 0.25], [296, 0.3, 3]]);
    const happy = max(win(t, 162, 163.6, 0.4), win(t, 205.5, 207.6, 0.4), win(t, 235, 236.6, 0.4), win(t, 301, 302.6, 0.4));
    const low = track(t, [[0, 0.5], [12.5, 0.3, 2], [31.4, 0.75, 1.8], [41.6, 0, 0.6], [53.2, -0.35, 0.8], [57, 0, 1], [187.6, 1.0, 1.2], [192.9, 0, 1.2], [277.2, -0.3, 1.2], [291, 0, 2]]);
    const surprise = max(win(t, 41.45, 43.6, 0.2, 0.7), win(t, 58.8, 61, 0.3, 0.7), win(t, 124.3, 127, 0.3, 0.8), win(t, 228.7, 231.5, 0.3, 0.8), win(t, 262.9, 266, 0.3, 1));
    const chew = max(win(t, 65, 70, 1, 1), win(t, 136, 143, 1, 1), win(t, 170, 178, 1, 1), win(t, 236, 244, 1, 1));
    const origin = V(S.x, g0 + 1.14, S.z);
    let [yaw, pitch] = gaze(t, PITA_LOOKS, origin, S.heading); [yaw, pitch] = withOverride([yaw, pitch], ctx, 'pita', origin, S.heading);
    yaw += held(t, 11, 3.3) * 0.07; pitch += held(t, 13, 4.1) * 0.035;
    const nod = walkK * sin(phase * TAU * 2) * 0.05;
    const breath = sin(t * TAU * (t < 41 ? 0.26 : 0.34));
    const bowK = win(t, 187.6, 192.6, 1.2, 1.2);
    const neckP = max(low, 0) * 0.5 + min(low, 0) * 0.55 + pitch * 0.45 + nod + 0.006 * breath;
    const headP = max(low, 0) * 0.22 + min(low, 0) * 0.3 + pitch * 0.55 - nod * 0.5 + bowK * 0.1;
    const headRoll = held(t, 17, 5) * 0.05 + win(t, 124.4, 128, 0.6, 0.8) * 0.2 + win(t, 155, 160, 0.8, 1) * -0.18 + win(t, 246, 252, 0.8, 1) * 0.18;
    const tail = [-0.12 * perk + 0.1 * sin(t * 0.8), held(t, 19, 2.8) * 0.12 + flick(t, 23, 7) * sin(t * 15) * 0.6 + win(t, 233, 239, 0.5, 1) * sin(t * 9) * 0.55];
    const dy = -0.028 * walkK + 0.007 * walkK * sin(phase * TAU * 2 + 0.8) + 0.003 * breath;
    q.pose({ body: [dy, 0], tail, feet });
    q.chain('Chest', 'Neck', E(neckP, yaw * 0.55, 0)); q.chain('Neck', 'Head', E(headP, yaw * 0.45, headRoll));
    // ears: two bones each, lagging tip, irregular flicks, independent swivel toward what she notices
    for (const [s, m, seed] of [['L', 1, 31], ['R', -1, 47]]) {
      const fl = flick(t, seed, 5.5); const lag = sin(phase * TAU * 2 - 1.2) * walkK * 0.09 + held(t, seed, 2.9) * 0.06;
      const swivel = held(t, seed + 3, 3.7) * 0.25 + win(t, 228.6, 233, 0.3, 0.6) * sin(t * 5 + (m > 0 ? 0 : 2)) * 0.55;
      const rz = -m * (droop * 0.95 - perk * 0.10 + fl * 0.4) - m * lag * 0.5; const rx = -droop * 0.45 + perk * 0.18 + lag - headP * 0.15;
      q.chain('Head', `Ear${s}`, E(rx, swivel, rz)); q.chain(`Ear${s}`, `Ear${s}2`, E(-droop * 0.3 + lag * 1.2 + fl * 0.3 * sin(t * 28), 0, -m * (droop * 0.45 + fl * 0.2)));
    }
    q.chain('Head', 'Jaw', E(chew * 0.1 * (0.5 - 0.5 * cos(TAU * t / 0.62)) + win(t, 6.2, 7.6, 0.6, 0.6) * 0.2, chew * 0.05 * sin(TAU * t / 0.62), 0));
    const sp = q.bones.Spine, ch = q.bones.Chest; const gx = 1 + 0.012 * breath; sp.scale.set(gx, 1, 1); ch.scale.set(1 / gx, 1, 1);
    const shut = max(doze, happy, blinks(t, 5), win(t, 188.4, 191.8, 0.6, 0.6) * 0.8);
    for (const e of this.eyes) e.userData.set(shut, surprise + perk * 0.2, clamp(droop - 0.4) * 0.8);
    this.holder.updateMatrixWorld(true);
    this.marks.head.getWorldPosition(this.headPoint); this.marks.nose.getWorldPosition(this.nosePoint);
    this.stats = { phase, walkK, yaw, pitch };
  }
  point(name) { return this.marks[name]?.getWorldPosition(V()); }
}

// ------------------------------------------------------------------ Pip the puppy (ep56 GLB, posed like ep56 posePip, plus lying and a nuzzle)
/** ep56 Joy6.firmBelly (copied): the pup's tummy was partly bound to its legs and sagged as it trotted */
function firmBelly(A) {
  A.holder.updateMatrixWorld(true); const v = V();
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; o.geometry = o.geometry.clone();
    const pos = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
    const names = o.skeleton.bones.map((b) => b.name); const front = names.indexOf('Chest'), rear = names.indexOf('Hips'); const out = new Float32Array(sw.count * 4);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); o.localToWorld(v); let moved = 0;
      for (let k = 0; k < 4; k++) {
        const bone = names[si.getComponent(i, k)] || ''; let w = sw.getComponent(i, k);
        if (w && /^(Front|Rear)/.test(bone) && v.y >= 0.05) { const paw = A.restPos[`${bone.startsWith('Front') ? 'FrontPaw' : 'RearPaw'}${bone.slice(-1)}`]; const keep = clamp(1 - (hypot(v.x - paw.x, v.z - max(paw.z, min(paw.z + 0.04, v.z))) - 0.04) / 0.025); moved += w * (1 - keep); w *= keep; }
        out[i * 4 + k] = w;
      }
      if (moved <= 0.001) continue;
      const to = v.z > 0 ? front : rear; let slot = -1; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === to) slot = k;
      if (slot < 0) { for (let k = 0; k < 4; k++) if (out[i * 4 + k] < 0.001) { slot = k; si.setComponent(i, k, to); out[i * 4 + k] = 0; break; } }
      if (slot >= 0) out[i * 4 + slot] += moved;
    }
    o.geometry.setAttribute('skinWeight', new THREE.BufferAttribute(out, 4));
  });
}
const PIP_LOOKS = [[0, null], [41.7, STAR, 0.7, 0.5], [44, [-3.35, 0.9, 0.55], 0.7], [58.9, STAR, 0.7], [65.2, [-4.1, 0.6, -0.1], 0.8], [69.5, [-3.9, 0.5, 0.35], 0.8], [72.8, SKY, 0.6], [86, [-3.6, 0.5, 1.3], 0.85], [101, [-2.5, 0.8, 0.9], 0.6], [102.8, null, 0, 0.5], [109, [-3.0, 0.9, 1.0], 0.7, 0.5], [110.8, null, 0, 0.5], [119.5, BABY, 0.8], [129.7, [10, 0.8, 0.3], 0.9], [141.3, [3.0, 0.8, 0.2], 0.9, 0.5], [145.2, null, 0, 0.5], [147.6, [0.9, 0.9, -0.6], 0.7, 0.5], [149.4, null, 0, 0.5], [151.6, [-0.25, 0.8, -1.75], 0.85], [154, BABY, 0.8], [164.8, [2.3, 0.8, -4.0], 0.8], [176, [2.0, 0.8, -4.5], 0.8], [187.6, null], [196.5, BABY, 0.7], [211.5, [-0.25, 0.85, -1.75], 0.9], [228.5, [-0.6, 1.0, -2.3], 0.8], [233, [-0.2, 0.95, -1.75], 0.85], [238, [1.6, 0.8, -2.6], 0.8], [247, [2.3, 0.9, -4.5], 0.7], [263, STAR, 0.7], [272, [1.5, 1.0, -3.5], 0.7], [296, null, 0, 2]];
const PIP_OFF = { FrontL: 0, RearR: 0, FrontR: 0.5, RearL: 0.5 };
class Pip {
  constructor(scene) {
    const A = new Actor(scene, 'holy65-pip'); this.A = A; this.holder = A.holder; firmBelly(A);
    this.headPoint = V(); this.nosePoint = V();
    const head = A.b.Head; this.faceHead = head.worldToLocal(V(0, 0.365, 0.235)); this.faceNose = head.worldToLocal(V(0, 0.33, 0.255)); this.faceBack = A.b.Spine.worldToLocal(V(0, 0.25, -0.02));
    this.stats = {};
  }
  pose(t, ctx) {
    const A = this.A; const H = 0.46; const S = rootAt('pip', t); const ground = ctx.ground || (() => 0);
    const lie = clamp(track(t, [[0, 1], [49.45, 0, 0.35], [187.9, 1, 1.1], [193.2, 0, 1.0], [240, 1, 1.6]]));
    const sit = clamp(track(t, [[0, 0], [65.5, 1, 0.8], [101.2, 0, 0.5], [119.8, 1, 0.8], [139.2, 0, 0.4], [155.0, 1, 0.9], [187.9, 0, 0.8], [193.4, 1, 0.8], [221.6, 0, 0.4], [227.4, 1, 0.8], [238.8, 0, 0.8]]));
    const g0 = ground(S.x, S.z); const walkK = S.seg ? smooth(S.sd / 0.1) * smooth((S.seg.len - S.sd) / 0.1) : 0;
    const C = H * 0.5, beta = 0.58; const u0 = S.seg ? S.sd / C : 0;
    const hop = sin(PI * clamp((t - 49.5) / 0.45)) * 0.11 + sin(PI * clamp((t - 50.15) / 0.3)) * 0.04;
    const breath = sin(t * TAU * (lie > 0.5 && t < 49 ? 0.4 : 0.75));
    const root = V(S.x, g0 - lie * 0.071 + sit * H * 0.02 + hop + walkK * sin(PI * u0 * 2) ** 2 * H * 0.014, S.z);
    A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42, S.heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['L', 'R']) { A.turn(`FrontLeg${s}`, sit * 0.42); A.turn(`RearUpr${s}`, -sit * 0.85); A.turn(`RearLwr${s}`, sit * 1.35); A.turn(`RearPaw${s}`, -sit * 0.1); }
    const gx = 1 + 0.018 * breath, gy = 1 + 0.01 * breath; A.b.Chest.scale.set(gx, gy, 1); A.b.Neck.scale.set(1 / gx, 1 / gy, 1);
    // legs: anchored diagonal-pair trot; lying = forepaws stretched forward (the chin rest), hind paws tucked beside the belly
    const turnK = clamp(abs(S.turn) / 0.35) * (1 - walkK);
    A.holder.updateMatrixWorld(true);
    for (const [leg, ph] of Object.entries(PIP_OFF)) {
      const s = leg.slice(-1); const front = leg.startsWith('Front');
      const [up, lwr, paw] = front ? [`FrontLeg${s}`, `FrontLwr${s}`, `FrontPaw${s}`] : [`RearUpr${s}`, `RearLwr${s}`, `RearPaw${s}`];
      const rest = A.restPos[paw];
      const stand = (P) => { const w = V(rest.x, 0, rest.z).applyAxisAngle(V(0, 1, 0), P.heading).add(V(P.x, 0, P.z)); w.y = ground(w.x, w.z) + rest.y; return w; };
      let w = null;
      if (walkK > 1e-4) {
        const u = u0 + ph, n = floor(u), f = u - n; const anchor = (c) => stand(S.seg.at(clamp((c - ph + beta / 2) * C, 0, S.seg.len)));
        if (f < beta) w = anchor(n); else { const k = (f - beta) / (1 - beta); w = anchor(n).lerp(anchor(n + 1), smooth(k)); w.y += sin(PI * k) * H * 0.055; }
        w = stand(S).lerp(w, walkK);
      } else if (turnK > 0.001) { w = stand(S); w.y += turnK * max(0, sin(t * TAU * 2.2 + ph * TAU)) * 0.03; }
      if (lie > 0.001) { const tl = V(rest.x * (front ? 1.05 : 1.9), 0, rest.z + (front ? 0.085 : 0.045)).applyAxisAngle(V(0, 1, 0), S.heading).add(V(S.x, 0, S.z)); tl.y = ground(tl.x, tl.z) + rest.y + 0.004; w = (w || A.pos(paw)).lerp(tl, smooth(lie)); }
      if (hop > 0.005) { w = w || stand(S); w.y = max(w.y, root.y + rest.y * 0.9); }
      if (w) { A.ik(up, lwr, paw, w, A.dir(0, 0, front ? lerp(1, -1, lie) || 0.01 : 1)); if (lie > 0.5) A.level(paw, 0); }
    }
    // head and neck: look, chin on paws
    const chin = max(win(t, 188.6, 192.8, 1.0, 0.8), win(t, -5, 41.3, 0.1, 0.3), win(t, 244, 262, 1.5, 1.0), win(t, 291, 400, 2, 1));
    const asleep = track(t, [[0, 1], [41.45, 0, 0.2], [298, 0.8, 3]]);
    const upK = win(t, 41.45, 49.4, 0.25, 0.5);
    A.turn('Neck', lie * (chin * 0.95 - upK * 0.25) + sit * 0.3 + sin(t * 2.2) * 0.012); A.turn('Head', -lie * chin * 0.55);
    const origin = V(S.x, g0 + 0.37 - lie * 0.08, S.z);
    let [yaw, pitch] = gaze(t, PIP_LOOKS, origin, S.heading); [yaw, pitch] = withOverride([yaw, pitch], ctx, 'pip', origin, S.heading);
    const free = 1 - chin * lie * 0.8; const tilt = win(t, 92.9, 96, 0.3, 0.6) * 0.32 + win(t, 124.4, 127.4, 0.3, 0.6) * -0.34 + win(t, 181, 186, 0.4, 0.8) * 0.3 + win(t, 221, 223.4, 0.3, 0.4) * -0.3 + held(t, 41, 4) * 0.08;
    A.turn('Neck', pitch * 0.35 * free, yaw * 0.4 * free); A.turn('Head', pitch * 0.65 * free, yaw * 0.6 * free + held(t, 43, 2.6) * 0.07 * (1 - asleep), tilt * (1 - asleep));
    // ears and tail (two oscillators cross-faded: no frequency chirp)
    const ears = max(upK, win(t, 72.6, 80, 0.3, 0.8), win(t, 124.3, 127, 0.3, 0.8), win(t, 262.9, 268, 0.3, 1), walkK * 0.4); const back = max(asleep, win(t, 224.6, 227, 0.5, 0.6) * 0.7);
    const fl = flick(t, 51, 5); A.turn('EarL', -back * 0.35 + ears * 0.3, 0, -ears * 0.22 + fl * 0.4 + walkK * 0.12 * sin(u0 * TAU * 2)); A.turn('EarR', -back * 0.35 + ears * 0.3, 0, ears * 0.22 - flick(t, 57, 6.5) * 0.4 - walkK * 0.12 * sin(u0 * TAU * 2));
    const happy = max(win(t, 49.4, 58, 0.3, 1), win(t, 92.9, 99, 0.5, 1), win(t, 140.4, 146, 0.4, 1), win(t, 224.4, 230, 0.4, 1), win(t, 234.5, 240, 0.4, 1), win(t, 263, 290, 0.6, 2) * 0.7);
    const wag = (0.3 + 0.2 * walkK) * (1 - asleep);
    for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, -lie * 0.25, sin(t * 6 - i * 0.7) * 0.28 * wag * (1 - happy) + sin(t * 13 - i * 0.8) * 0.45 * happy);
    // nuzzle Tobi's fingers: lean (paws stay put) until the nose is 1.5 cm short of the point
    const nz = win(t, 223.7, 226.3, 0.8, 0.6);
    if (nz > 0 && ctx.nuzzle) {
      A.holder.updateMatrixWorld(true); const paws = ['FrontL', 'FrontR', 'RearL', 'RearR'].map((l) => { const s = l.slice(-1); const n = l.startsWith('Front') ? [`FrontLeg${s}`, `FrontLwr${s}`, `FrontPaw${s}`] : [`RearUpr${s}`, `RearLwr${s}`, `RearPaw${s}`]; return [n, A.pos(n[2])]; });
      const moved = V();
      for (let it = 0; it < 3; it++) {
        const nose = A.b.Head.localToWorld(this.faceNose.clone()); const d = ctx.nuzzle.clone().sub(nose); const flat = V(d.x, 0, d.z); const len = flat.length(); if (len > 1e-4) flat.multiplyScalar((len - 0.015) / len);
        const p = clamp(-d.y / 0.22, -0.5, 0.5) * nz; A.turn('Neck', p * 0.6); A.turn('Head', p * 0.2);
        flat.multiplyScalar(nz).add(moved); if (flat.length() > 0.2) flat.setLength(0.2); A.holder.position.add(flat.clone().sub(moved)); moved.copy(flat); A.holder.updateMatrixWorld(true);
      }
      for (const [[up, lwr, paw], w] of paws) A.ik(up, lwr, paw, w, A.dir(0, 0, 1));
    }
    const shut = max(blinks(t, 17), asleep, win(t, 224.8, 226.4, 0.3, 0.3));
    const wide = max(win(t, 41.45, 43.8, 0.15, 0.6), win(t, 92.9, 95, 0.3, 0.6), win(t, 124.3, 126.6, 0.2, 0.6), win(t, 262.9, 265, 0.2, 0.8)) * (1 - shut);
    const pant = max(win(t, 50.2, 57, 0.4, 0.8), win(t, 143.4, 146, 0.3, 0.5), win(t, 270, 274, 0.3, 0.6));
    A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeWideLeft: wide, eyeWideRight: wide, browInnerUp: max(wide * 0.6, win(t, 209, 214, 0.5, 1) * 0.6), browOuterUpLeft: wide, browOuterUpRight: wide, mouthSmileLeft: 0.6 + 0.3 * happy, mouthSmileRight: 0.6 + 0.3 * happy, cheekSquintLeft: 0.2 + 0.3 * happy, cheekSquintRight: 0.2 + 0.3 * happy, jawOpen: pant * (0.22 + 0.06 * sin(t * 13)) });
    A.holder.updateMatrixWorld(true);
    this.headPoint.copy(A.b.Head.localToWorld(this.faceHead.clone())); this.nosePoint.copy(A.b.Head.localToWorld(this.faceNose.clone()));
    this.stats = { lie, sit, walkK };
  }
  point(name) { if (name === 'head') return this.headPoint.clone(); if (name === 'nose') return this.nosePoint.clone(); if (name === 'back') return this.A.b.Spine.localToWorld(this.faceBack.clone()); return undefined; }
}

// ------------------------------------------------------------------ the camels (ep55 ToonBeast: its own pose; here the route, pace, gaze, bow, yawn)
const CAMEL_PACE = { BL: 0, FL: 0.1, BR: 0.5, FR: 0.6 };
const CAMEL_LOOKS = [[[0, null], [146.6, GROTTO, 0.6, 1.4], [187.4, null], [193.2, GROTTO, 0.55, 1.4], [228.5, [-1, 1, -2.4], 0.4, 1.4], [240, GROTTO, 0.55], [263, STAR, 0.5, 1.2], [296, null, 0, 2]],
  [[0, null], [144, GROTTO, 0.85, 1.4], [158, [4.8, 0.8, -4.6], 0.85], [187.4, null], [193.2, GROTTO, 0.8, 1.2], [212, [-0.3, 1, -1.8], 0.7, 1.4], [242, GROTTO, 0.8, 1.2], [263, STAR, 0.7, 1], [272, GROTTO, 0.8], [296, null, 0, 2]],
  [[0, null], [150, [6, 1, -3], 0.35, 2], [176, null, 0, 1.5], [198, GROTTO, 0.4, 2], [263, STAR, 0.4, 1.5], [280, null, 0, 2]]];
const YAWNS = [134.2, 178.0, 270.0];
class Camel {
  constructor(i) {
    this.i = i; this.id = `camel${i}`; const b = new ToonBeast('camel', i); this.b = b; b.phases = CAMEL_PACE; this.holder = b.group; b.group.name = `holy65_${this.id}`;
    b.group.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
    this.headPoint = V(); this.nosePoint = V();
    b.pose({ pos: V(), heading: 0, walk: 0, walkK: 0, t: 0 }); b.group.updateMatrixWorld(true);
    this.lantern = b.body.worldToLocal(V(0.53, 1.16, 0.2)); // on the south (+x) side, just outside the packs (measured half-width 0.45 there)
  }
  pose(t, ctx) {
    const b = this.b; const S = rootAt(this.id, t); const R = ROUTES[this.id].segs[0]; const ground = ctx.ground || (() => 0);
    this.holder.visible = t >= 127;
    const off = this.i * 0.31 * b.stride; const walk = S.d + off;
    const path = (d) => { const s = d - off; const P = R.at(clamp(s, 0, R.len)); const over = s - clamp(s, 0, R.len); return { pos: V(P.x + sin(P.heading) * over, 0, P.z + cos(P.heading) * over), heading: P.heading }; };
    const walkK = S.seg ? smooth(S.sd / 0.3) * smooth((S.seg.len - S.sd) / 0.3) : 0;
    const origin = V(S.x, ground(S.x, S.z) + 1.7, S.z);
    let [yaw, pitch] = gaze(t, CAMEL_LOOKS[this.i], origin, S.heading); [yaw, pitch] = withOverride([yaw, pitch], ctx, this.id, origin, S.heading);
    const yawn = this.i === 2 ? max(...YAWNS.map((a) => win(t, a, a + 1.5, 0.7, 0.8))) : 0;
    const bow = win(t, 187.6 + this.i * 0.35, 192.6 + this.i * 0.2, 1.3, 1.4);
    const lift = win(t, 277.2 + this.i * 0.6, 291, 1.2, 2);
    b.pose({ pos: V(S.x, ground(S.x, S.z), S.z), heading: S.heading, walk, walkK, t, headYaw: yaw * 0.85, headDip: pitch * 0.5 + bow * 0.75 - lift * 0.22 - yawn * 0.28, path, ground });
    if (yawn > 0.001) b.jaw.rotation.x = max(b.jaw.rotation.x, yawn * 0.5);
    else if (walkK < 0.5) b.jaw.rotation.x = max(b.jaw.rotation.x, 0.07 * (0.5 - 0.5 * cos(TAU * t / (0.8 + 0.1 * this.i))) * smooth(sin(t * 0.31 + this.i * 2.1) * 3)); // cud
    const shut = max(yawn, bow * 0.85);
    if (shut > 0.05) for (const lid of b.lids) { const c = max(shut, clamp((lid.rotation.x + 0.55) / 2.05)); lid.rotation.x = -0.55 + c * 2.05; if (lid.userData.shut) lid.userData.shut.visible = c > 0.82; for (const s of lid.userData.sparks || []) s.visible = c < 0.55; }
    this.holder.updateMatrixWorld(true);
    this.headPoint.copy(b.head.localToWorld(V(0, 0.05, 0.14))); this.nosePoint.copy(b.head.localToWorld(V(0, -0.08, 0.34)));
  }
  point(name) { if (name === 'head') return this.headPoint.clone(); if (name === 'nose') return this.nosePoint.clone(); if (name === 'lantern') return this.b.body.localToWorld(this.lantern.clone()); if (name === 'back') return this.b.body.localToWorld(V(0, this.b.look.hump.y + this.b.look.hump.ry, this.b.look.hump.z)); return undefined; }
}

// ------------------------------------------------------------------ the cow (ep61 Beast61): its own pose, then folded down to lie on the straw bed
const COW_LEGS = [['FrontUpL', 'FrontLoL', 'FrontCanL', 'FrontHoofL', true], ['FrontUpR', 'FrontLoR', 'FrontCanR', 'FrontHoofR', true], ['RearThighL', 'RearShinL', 'RearCanL', 'RearHoofL', false], ['RearThighR', 'RearShinR', 'RearCanR', 'RearHoofR', false]];
const COW_LOOKS = [[0, null], [124.5, [3.0, 0.7, -4.9], 0.6, 2], [146, [5.0, 0.9, -4.6], 0.6, 1.5], [158, [3.0, 0.7, -4.9], 0.6, 1.5], [186, null, 0, 1.5], [194, [3.0, 0.7, -4.9], 0.55, 1.5], [249, [2.3, 1.0, -4.75], 0.6, 1.4], [263, [3.0, 1.4, -4.9], 0.6], [296, null, 0, 2]];
const COW_DIP = 0.45; // how far the root drops to lie (m, measured: standing belly 0.57, lying 0.12 in the straw)
class Cow {
  constructor(scene) { this.b = new Beast61('cow', scene); this.holder = this.b.holder; this.holder.name = 'holy65_cow'; this.headPoint = this.b.headPoint; this.nosePoint = this.b.nosePoint; }
  pose(t, ctx) {
    const B = this.b, A = B.A, k = B.k; const S = animalStateAt('cow', t); const ground = ctx.ground || (() => 0); const y0 = ground(S.x, S.z) + 0.02;
    const origin = V(S.x - 0.8, y0 + 0.7, S.z);
    let [yaw, pitch] = gaze(t, COW_LOOKS, origin, S.heading); [yaw, pitch] = withOverride([yaw, pitch], ctx, 'cow', origin, S.heading);
    const bow = win(t, 187.9, 192.7, 1.3, 1.5), lift = win(t, 277.8, 291, 1.3, 2);
    B.setState({ x: S.x, z: S.z, heading: S.heading, ground: () => y0, speed: 0, walk: null, headYaw: clamp(yaw, -0.9, 0.9), headDip: -0.1 + pitch * 0.5 + bow * 0.5 - lift * 0.35, eyes: 1 - max(bow * 0.85, win(t, 0, 40, 0.1, 2) * 0.55) });
    const chewing = smooth(sin(t * 0.23 + 1) * 3 + 1) * (1 - bow);
    B.pose61(t, { chew: chewing, ear: [4, 11], tail: 'swish', bw: sin(t * TAU * 0.4) * 0.4 });
    A.holder.position.y -= COW_DIP; A.holder.updateMatrixWorld(true);
    for (const [up, lo, can, hoof, front] of COW_LEGS) {
      const r = A.restPos[hoof]; const sg = r.x >= 0 ? 1 : -1;
      const kl = V(r.x * k * 1.25 + sg * 0.03, 0, (r.z + (front ? 0.5 : 0.3)) * k).applyAxisAngle(V(0, 1, 0), S.heading).add(V(S.x, 0, S.z)); kl.y = y0 + 0.14;
      A.ik(up, lo, can, kl, front ? A.dir(sg * 0.5, 1, -0.3) : A.dir(sg * 0.3, 0, 1)); // front elbows fold up and out, not into the floor
      A.level(can, front ? 1.5 : -1.5); A.level(hoof, front ? 1.3 : -1.3);
    }
    A.turn('Tail1', 0.35, 0, 0.95); A.turn('Tail2', 0, 0, 0.25); A.turn('Tail3', 0, 0, 0.25); // the tail curls round beside her on the straw
    A.holder.updateMatrixWorld(true);
    this.headPoint.copy(A.b.Head.localToWorld(B.faceHead.clone())); this.nosePoint.copy(A.b.Head.localToWorld(B.faceNose.clone()));
  }
  point(name) { if (name === 'head') return this.headPoint.clone(); if (name === 'nose') return this.nosePoint.clone(); if (name === 'back') return this.b.A.pos('Spine').add(V(0, 0.25, 0)); return undefined; }
}

// ------------------------------------------------------------------ the cast
export class Holy65Animals {
  constructor({ pita, pip, cow }) {
    this.pita = new Pita(pita); this.pip = new Pip(pip); this.cow = new Cow(cow); this.camels = [0, 1, 2].map((i) => new Camel(i));
    this.byId = { pita: this.pita, pip: this.pip, camel0: this.camels[0], camel1: this.camels[1], camel2: this.camels[2], cow: this.cow };
    this.group = new THREE.Group(); this.group.name = 'holy65_animals'; for (const a of Object.values(this.byId)) this.group.add(a.holder);
    this.update(0);
  }
  update(t, ctx = {}) {
    for (const a of Object.values(this.byId)) a.pose(t, ctx);
    const P = ctx.props;
    if (P?.packSaddle) { const s = this.saddle(); P.packSaddle.position.copy(s.position); P.packSaddle.quaternion.copy(s.quaternion); }
    if (P) for (const c of this.camels) { const l = P[`camelLantern${c.i}`]; if (l) { l.position.copy(c.point('lantern')); l.quaternion.setFromAxisAngle(V(0, 0, 1), sin(t * 2.6 + c.i * 2) * (rootAt(c.id, t).seg ? 0.18 : 0.05)); } }
    return this;
  }
  point(id, name = 'head') { return this.byId[id]?.point(name); }
  saddle() { const m = this.pita.marks.saddle; m.updateWorldMatrix(true, false); const position = V(), quaternion = new THREE.Quaternion(), s = V(); m.matrixWorld.decompose(position, quaternion, s); return { position, quaternion }; }
  bundleSlot() { return this.pita.point('bundleSlot'); }
}
export async function loadHoly65Animals(load) {
  const get = load || (async (rel) => skeletonClone((await loadGLTF(`/media/${rel}.glb`)).scene));
  const [pita, pip, cow] = await Promise.all([get('episode-65-cast/pita65'), get('episode-56-cast-v6/pip'), get('episode-61-cast/cow61')]);
  return new Holy65Animals({ pita, pip, cow });
}
