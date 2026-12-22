// Episode 65 v2 "O Holy Night": the animals (ANIMALS builder). Copied from Holy65Animals.js (v1, not edited): donkey Pita (pita65), puppy Pip (ep56 GLB),
// three camels (ep55 ToonBeast), the cow and two lambs (ep61 Beast61, by reference), three lying ewes (ep63 Sheep63Animal, by reference). PLAN.md 2.5 / 2.6.
// Everything is a PURE function of song time: any frame renders the same.
// ============================================================================ API (read this; kept true)
// import { loadHoly65v2Animals, animalStateAt, ANIMAL_IDS, MARKS } from './Holy65v2Animals.js';
// ANIMAL_IDS = ['pita','pip','sheep0','sheep1','sheep2','lamb1','lamb2','camel0','camel1','camel2','cow']
//     sheep0..2 lie in the fold S1; lamb1 stands on its own stone slab (top 0.22, part of this module:
//     put nothing else there) and rears up with its forelegs over the fold's south wall (20.3-31.4); lamb2 sleeps in the hay nest S3.
// const animals = await loadHoly65v2Animals(load?)    load(rel) -> Promise<THREE scene> (a fresh clone of /media/<rel>.glb); default loadGLTF.
// group.add(animals.group);
// animals.update(t, ctx)     once per frame, AFTER people and props are posed. All choreography is built in; every ctx field is optional:
//   ctx.ground(x, z)         floor height (default 0)
//   ctx.nestY                lamb2's nest floor above the ground (default 0.025 = the carve in Holy65v2Set's hay drift S3)
//   ctx.wall = { z, top }    lamb1 and the fold's south wall: world z of the wall's INNER top edge (default -0.50) and its top height (default 0.5)
//   ctx.props                set.props: packSaddle goes on Pita's back, pitaLantern on it (packSaddle.userData.lanternSlot), camelLantern0..2 on the camels
//                            (position + quaternion ONLY; visibility stays yours). They must be children of a group at the world origin.
//   ctx.look = { id: Vector3 (world) | null }   gaze override (pita, pip, camel0..2, cow only)
//   ctx.lookW = { id: 0..1 } weight of the override (default 1); applied as given (stateless), so ramp it
//   ctx.nuzzle               Vector3: Tobi's finger tips; during 223.7..226.3 Pip stretches so his nose stops 1.5 cm short of it
// After update():
// animals.point(id, part) -> world Vector3 (copy). part: 'head' (between the eyes; a gaze target), 'nose', 'back' (top of the back);
//                            'saddle', 'bundleSlot', 'lantern' (pita); 'lantern' (camels)
// animals.lambBack(u) -> { point, normal } on lamb2's posed back, u 0 (shoulders) .. 1 (rump): Mama's stroke path (S20)
// animals.saddle() -> { position, quaternion }   Pita's saddle-top socket (packSaddle origin);  animals.bundleSlot() -> Vector3
// animals.byId[id].holder    world root of each rig (occlusion tests)
// animalStateAt(id, t) -> { x, z, heading (rad), speed (m/s), d, visible }   root state, no load needed
// Visibility: camels hidden before t 127; the module sets holder.visible. All others are always visible.
// MARKS: fixed stations { sheep0..2, lamb1, lamb2, cow }.
// Timing: Pita trails on the lane, yawns 28.9-30.8, droops 37, ears perk 41.44, grazes 44-56 / 66-95, joins the v1 route at 112.5 (identical to v1 from
//   then on), DW from 123.6, turns to the bundle 228.8, dozes 296+. Pip trots ahead, looks back 8-11, sniffs lamb1 20-24, star 41.7, play-bow 49.5,
//   lies nose to lamb2 75-96, v1 route 102.8-151.9 (greets Tobi), nuzzles 224-226, trots in to the mouth 238-245, wags 263, curls up 272.
// =============================================================================================
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Quad } from './JingleActors.js';
import { Actor } from './Roof45Rig.js';
import { ToonBeast } from './Kings2Beast.js';
import { Beast61 } from './Manger61Beasts.js';

import { Sheep63Animal } from './Sheep63Animal.js';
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

export const ANIMAL_IDS = ['pita', 'pip', 'sheep0', 'sheep1', 'sheep2', 'lamb1', 'lamb2', 'camel0', 'camel1', 'camel2', 'cow'];
export const MARKS = {
  sheep0: { x: -11.8, z: -1.5, h: 30 }, sheep1: { x: -11.3, z: -2.7, h: -40 }, sheep2: { x: -10.85, z: -1.35, h: 110 }, // sheep2 moved west of the PLAN mark: inside lamb1 there and 0.9 m from the S06 lens
  lamb1: { x: -9.35, z: -0.66, h: -30 }, // 0.35 m east of the PLAN mark (it hid Mira in S06); PLAN's h 180 faces away from the wall, here it faces Kai
  lamb2: { x: -4.4, z: 1.6, h: 90 }, cow: { x: 6.1, z: -6.2, h: -100 },
};
const STAR = [3, 53, -80], BABY = [2.95, 0.5, -5.0], GROTTO = [3.3, 1.0, -4.5], SKY = [0, 9, -22];


// ------------------------------------------------------------------ routes (PLAN.md 2.5): walks along smooth curves, turns in place
const W = (t0, t1, ...pts) => ({ walk: true, t0, t1, pts });
const T = (t0, t1, to) => ({ walk: false, t0, t1, to });
const RAMP = 0.9; // s of acceleration and of braking
const prof = (t, a, b) => { const D = b - a, r = min(RAMP, D / 2), u = clamp(t - a, 0, D), v = 1 / (D - r); return u < r ? [v * u * u / (2 * r), v * u / r] : u > D - r ? [1 - v * (D - u) ** 2 / (2 * r), v * (D - u) / r] : [v * (u - r / 2), v]; };
function curveOf(pts) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 400; const len = c.getLength();
  return { len, at: (d) => { const u = clamp(d / len); const p = c.getPointAt(u), g = c.getTangentAt(u); return { x: p.x, z: p.z, heading: atan2(g.x, g.z) }; } };
}
// Pita joins her v1 camp route at distance D_JOIN and is identical to v1 from then on (the liked walk). One path in v1's own distance coordinate:
// negative-side distances run back along the farm lane, so the gait phase and the planted hooves carry straight across the join.
const V1_PITA = curveOf([[-5.9, 2.0], [-2.6, 1.5], [-1.9, -0.6], [-1.3, -2.4]]);
const D_JOIN = 3.0, V1_T0 = 104.2, V1_T1 = 123.6;
const V1_V = V1_PITA.len / (V1_T1 - V1_T0 - RAMP);
const T_JOIN = V1_T0 + RAMP / 2 + D_JOIN / V1_V;
const JOIN = V1_PITA.at(D_JOIN);
const LANE = curveOf([[-6.85, -0.7], [-5.9, 0.68], [-4.6, 0.95], [JOIN.x - Math.sin(JOIN.heading) * 0.7, JOIN.z - Math.cos(JOIN.heading) * 0.7], [JOIN.x, JOIN.z]]);
const LANE_T0 = T_JOIN - LANE.len / V1_V - RAMP / 2;
const PITA_HOME = {
  walk: true, t0: LANE_T0, t1: V1_T1, dMin: D_JOIN - LANE.len, len: V1_PITA.len,
  at: (d) => (d < D_JOIN ? LANE.at(LANE.len - (D_JOIN - d)) : V1_PITA.at(d)),
  prof: (t) => {
    if (t >= T_JOIN) { const [u, du] = prof(t, V1_T0, V1_T1); return [u * V1_PITA.len, du * V1_PITA.len]; }
    const u = max(0, t - LANE_T0); const d = u < RAMP ? V1_V * u * u / (2 * RAMP) : V1_V * (u - RAMP / 2);
    return [D_JOIN - LANE.len + d, u < RAMP ? V1_V * u / RAMP : V1_V];
  },
};
const ROUTES = {
  pita: { x: -16.75, z: 0.85, h: 90, segs: [W(-1.6, 11.8, [-16.75, 0.85], [-12.9, 0.9]), W(30.4, 41.0, [-12.9, 0.9], [-10.9, 0.62], [-9.0, 0.5]), T(41.2, 42.6, 60),
    T(58.0, 59.3, 105), W(59.4, 64.9, [-9.0, 0.5], [-7.9, 0.22], [-6.85, -0.7]), T(65.4, 67.0, 60), T(LANE_T0 - 1.3, LANE_T0, LANE.at(0).heading / D2R), PITA_HOME, T(123.8, 125.4, 70), W(222.4, 226.4, [-1.3, -2.4], [-1.95, -1.65]), T(226.6, 228.4, 0)] },
  pip: { x: -12.6, z: 1.2, h: 112, segs: [W(-1.0, 3.8, [-12.6, 1.25], [-11.7, 0.7], [-11.0, 0.25]), W(4.6, 7.4, [-11.0, 0.25], [-10.1, 0.22]), T(7.5, 9.5, -30), T(9.6, 12.0, 115),
    W(12.0, 13.4, [-10.1, 0.22], [-9.65, 0.08]), T(13.5, 14.9, 180), T(28.2, 29.7, 92),
    W(29.8, 39.6, [-9.65, 0.08], [-8.5, 0.12], [-7.0, 0.02], [-5.75, -0.3]), T(39.8, 42.4, -65), T(56.4, 59.3, 100),
    W(59.4, 62.6, [-5.75, -0.3], [-4.9, -0.45]), T(65.4, 66.6, 70), W(66.6, 73.6, [-4.9, -0.45], [-3.55, -0.12], [-3.3, 0.9], [-3.74, 1.52]),
    T(73.7, 74.9, -80), T(96.8, 99.8, 111), W(99.9, 102.6, [-3.74, 1.52], [-3.0, 1.2]),
    T(101.6, 102.8, 108), W(102.8, 118.5, [-3.0, 1.2], [-1.8, 0.62], [0.3, -0.12], [1.2, -0.85]), T(119.0, 121.0, 40),
    T(139.3, 140.3, 70), W(140.3, 143.4, [1.2, -0.85], [1.9, -0.55], [2.7, -0.4]), T(143.4, 146.3, 270), W(146.3, 151.8, [2.7, -0.4], [1.2, -0.75], [-0.1, -1.15]), T(151.9, 155.0, 80), T(212.6, 214.4, 108), W(214.5, 217.3, [-0.1, -1.15], [0.3, -1.35]), T(217.6, 220.6, -108),
    T(226.4, 228.6, -25), W(228.6, 230.8, [0.3, -1.35], [-1.2, -0.7]), T(230.9, 233.5, -130),
    T(236.0, 238.2, 190), W(242.0, 248.6, [-1.2, -0.7], [-0.6, -2.3], [0.48, -2.85]), T(248.8, 250.8, 100)] },
  camel0: { x: 16.4, z: 0.3, h: -90, segs: [W(127.4, 145.8, [16.4, 0.3], [11, 0.32], [7.6, 0.3])] },
  camel1: { x: 17.1, z: -0.7, h: -90, segs: [W(128.6, 146.2, [17.1, -0.7], [12, -0.68], [8.9, -0.7])] },
  camel2: { x: 18.0, z: -1.7, h: -90, segs: [W(130.2, 146.6, [18.0, -1.7], [13, -1.7], [10.1, -1.7])] },
};
for (const R of Object.values(ROUTES)) for (const s of R.segs) if (s.walk && !s.at) { const c = curveOf(s.pts); s.at = c.at; s.len = c.len; s.dMin = 0; s.prof = (t) => { const [u, du] = prof(t, s.t0, s.t1); return [u * c.len, du * c.len]; }; }

const angLerp = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
function rootAt(id, t) {
  const R = ROUTES[id]; let x = R.x, z = R.z, heading = R.h * D2R, speed = 0, d = 0, turn = 0, seg = null, sd = 0;
  for (const s of R.segs) {
    if (t < s.t0) break;
    if (s.walk) {
      const [dd, v] = s.prof(t); const P = s.at(dd); x = P.x; z = P.z; heading = angLerp(heading, P.heading, smooth((t - s.t0) / 0.8)); d += dd - s.dMin;
      if (t < s.t1) { speed = v; seg = s; sd = dd; }
    } else {
      const to = s.to * D2R; const u = clamp((t - s.t0) / (s.t1 - s.t0));
      if (t < s.t1) turn = atan2(sin(to - heading), cos(to - heading)) * 6 * u * (1 - u) / (s.t1 - s.t0);
      heading = angLerp(heading, to, smooth(u));
    }
  }
  return { x, z, heading, speed, d, turn, seg, sd };
}
/** 0 at rest, 1 mid-walk: eases over the first and last distance of a walk */
const walkAmount = (S, ramp) => (S.seg ? smooth((S.sd - S.seg.dMin) / ramp) * smooth((S.seg.len - S.sd) / ramp) : 0);
export function animalStateAt(id, t) {
  if (MARKS[id]) { const m = MARKS[id]; return { x: m.x, z: m.z, heading: m.h * D2R, speed: 0, d: 0, visible: true }; }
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
const PITA_LOOKS = [[0, null], [12.6, [-10.8, 1.0, 0.3], 0.5, 1.6], [28.0, null, 0, 1], [32, null, 0, 1], [41.7, STAR, 0.85, 0.7], [44.2, null, 0, 1.2], [58.9, [0, 1.2, 0], 0.7, 1], [66, null, 0, 1.2], [76.5, SKY, 0.5, 1.4], [80.5, null, 0, 1.4], [99, [-3.6, 0.9, 0.5], 0.5, 1.2], [104, null], [125.6, BABY, 0.8, 1.2], [130, [12, 1.0, 0], 0.8, 1.2], [146.5, [5.0, 1.0, -3.2], 0.75, 1.4], [154, BABY, 0.85, 1.2], [187.4, null], [193.2, BABY, 0.8, 1.2], [211.5, [0.5, 1.0, -1.6], 0.35, 1.2], [228.8, [-1.9, 0.9, -2.7], 1.0, 1.0], [233.4, [-0.3, 1.0, -1.8], 0.45, 1.0], [240, BABY, 0.8, 1.6], [263, STAR, 0.6, 1.2], [270, BABY, 0.8, 1.2], [296, null, 0, 2]];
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
    this.marks = { head: mark('Head', [0, 1.14, 0.74]), nose: mark('Head', [0, 1.045, 0.86]), back: mark('Spine', [0, 0.945, 0]), lantern: mark('Spine', [-0.25, 0.8, -0.05]), saddle: mark('Spine', [0, 0.98, 0]), bundleSlot: mark('Spine', [0, 0.98, -0.03]) };
  }
  pose(t, ctx) {
    const q = this.q; const S = rootAt('pita', t); const ground = ctx.ground || (() => 0);
    const yawQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S.heading);
    const g0 = ground(S.x, S.z); q.place(V(S.x, g0, S.z), yawQ); this.holder.updateMatrixWorld(true);
    const walkK = walkAmount(S, 0.22);
    const phase = S.seg ? S.sd / PITA_STRIDE : 0; const turnK = clamp(abs(S.turn) / 0.35) * (1 - walkK);
    // feet: planted hooves are world points taken from the path (no slide); swing hooves arc to the next one
    const feet = q.legs.map((leg, i) => {
      const home = leg.home.clone();
      let h = home;
      if (walkK > 1e-4) {
        const u = phase + PITA_OFF[i], n = floor(u), f = u - n;
        const anchor = (c) => { const P = S.seg.at(clamp((c - PITA_OFF[i] + PITA_DUTY / 2) * PITA_STRIDE, S.seg.dMin, S.seg.len)); const w = V(leg.home.x, 0, leg.home.z).applyAxisAngle(V(0, 1, 0), P.heading).add(V(P.x, 0, P.z)); w.y = ground(w.x, w.z) + leg.home.y; return w; };
        let w; if (f < PITA_DUTY) w = anchor(n); else { const k = (f - PITA_DUTY) / (1 - PITA_DUTY); w = anchor(n).lerp(anchor(n + 1), smooth(k)); w.y += sin(PI * k) * 0.07; }
        h = home.clone().lerp(q.toLocal(w), walkK);
      }
      if (turnK > 0.001) h.y += turnK * max(0, sin(t * TAU * 1.5 + PITA_OFF[i] * TAU)) * 0.045;
      return h;
    });
    // ---- acting tracks (times: PLAN.md 2.6)
    const droop = track(t, [[0, 0.2], [12.5, 0.35, 2], [31.0, 0.2, 1.5], [36.6, 0.95, 1.4], [41.45, 0, 0.25], [296, 0.3, 3]]);
    const perk = track(t, [[0, 0.2], [41.45, 1, 0.22], [46, 0.3, 1], [58.8, 1, 0.3], [66, 0.2, 1], [76.4, 0.9, 0.4], [80, 0.2, 1], [92.9, 1, 0.3], [95, 0.3, 1], [124.3, 1, 0.3], [129, 0.4], [228.6, 1, 0.25], [233, 0.4], [262.9, 1, 0.3], [276, 0.4, 1]]);
    const doze = track(t, [[0, 0.1], [12.5, 0.35, 2.5], [31.0, 0.1, 0.8], [36.8, 0.6, 1.5], [41.45, 0, 0.25], [296, 0.75, 4]]);
    const yawn = this.v3 ? win(t, 31, 32.5, 0.8, 0.8) : win(t, 28.9, 30.5, 0.8, 0.8);
    const happy = max(win(t, 162, 163.6, 0.4), win(t, 205.5, 207.6, 0.4), win(t, 235, 236.6, 0.4), win(t, 301, 302.6, 0.4));
    // neck down: > 0 droop / graze / bow, < 0 head up
    const low = track(t, [[0, 0.1], [13, 0, 2], [36.8, 0.7, 1.6], [41.5, -0.3, 0.6], [44.0, 1.05, 1.8], [56.6, 0, 1.2], [66.8, 1.05, 1.8], [75.2, 0, 1.2], [81.5, 1.05, 2], [95.5, 0, 1.4], [187.6, 1.0, 1.2], [192.9, 0, 1.2], [277.2, -0.3, 1.2], [291, 0, 2], [296, 0.35, 4]]);
    const surprise = max(win(t, 41.45, 43.6, 0.2, 0.7), win(t, 58.8, 61, 0.3, 0.7), win(t, 124.3, 127, 0.3, 0.8), win(t, 228.7, 231.5, 0.3, 0.8), win(t, 262.9, 266, 0.3, 1));
    const chew = max(win(t, 45.8, 55.5, 0.8, 0.8), win(t, 68.6, 74, 0.8, 0.8), win(t, 83.5, 94.5, 0.8, 0.8), win(t, 136, 143, 1, 1), win(t, 170, 178, 1, 1), win(t, 236, 244, 1, 1));
    const origin = V(S.x, g0 + 1.14, S.z);
    let [yaw, pitch] = gaze(t, PITA_LOOKS, origin, S.heading); [yaw, pitch] = withOverride([yaw, pitch], ctx, 'pita', origin, S.heading);
    yaw += held(t, 11, 3.3) * 0.07; pitch += held(t, 13, 4.1) * 0.035;
    const nod = walkK * sin(phase * TAU * 2) * 0.05;
    const breath = sin(t * TAU * (t < 41 ? 0.26 : 0.34));
    const bowK = win(t, 187.6, 192.6, 1.2, 1.2);
    const neckP = max(low, 0) * 0.5 + min(low, 0) * 0.55 + pitch * 0.45 + nod + 0.006 * breath - yawn * 0.22;
    const headP = max(low, 0) * 0.22 + min(low, 0) * 0.3 + pitch * 0.55 - nod * 0.5 + bowK * 0.1 - yawn * 0.2;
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
    q.chain('Head', 'Jaw', E(chew * 0.1 * (0.5 - 0.5 * cos(TAU * t / 0.62)) + yawn * 0.42, chew * 0.05 * sin(TAU * t / 0.62), 0));
    const sp = q.bones.Spine, ch = q.bones.Chest; const gx = 1 + 0.012 * breath; sp.scale.set(gx, 1, 1); ch.scale.set(1 / gx, 1, 1);
    const shut = max(doze, happy, yawn * 0.95, blinks(t, 5), win(t, 188.4, 191.8, 0.6, 0.6) * 0.8);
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
const PIP_LOOKS = [[0, null], [7.9, [-12.0, 0.9, 1.2], 1, 0.8], [10.2, null, 0, 0.6], [14.4, [-9.7, 0.62, -0.45], 0.9, 0.8], [24.5, [-10.4, 1.0, 0.7], 0.7, 0.8], [28.0, null, 0, 0.6], [41.7, STAR, 0.7, 0.5], [44, [-6.5, 0.8, 1.2], 0.7], [58.0, null, 0, 0.6], [76.6, [-4.25, 0.35, 1.6], 0.8], [101, null, 0, 0.5], [109, [-3.0, 0.9, 1.0], 0.7, 0.5], [110.8, null, 0, 0.5], [119.5, BABY, 0.8], [129.7, [10, 0.8, 0.3], 0.9], [141.3, [3.0, 0.8, 0.2], 0.9, 0.5], [145.2, null, 0, 0.5], [147.6, [0.9, 0.9, -0.6], 0.7, 0.5], [149.4, null, 0, 0.5], [151.6, [-0.25, 0.8, -1.75], 0.85], [154, BABY, 0.8], [164.8, [2.3, 0.8, -4.0], 0.8], [176, [2.0, 0.8, -4.5], 0.8], [187.6, null], [196.5, BABY, 0.7], [211.5, [-0.25, 0.85, -1.75], 0.9], [228.5, [-0.6, 1.0, -2.3], 0.8], [233, [-0.2, 0.95, -1.75], 0.85], [238, null, 0, 0.6], [247, [2.3, 0.9, -4.5], 0.7], [263, BABY, 0.9], [276, null, 0, 1.5]];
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
    const lie = clamp(track(t, [[0, 0], [74.9, 1, 1.3], [96.2, 0, 0.8], [187.9, 1, 1.1], [193.2, 0, 1.0], [272, 1, 1.8]]));
    const bowP = win(t, 49.4, 50.05, 0.35, 0.35); // the play-bow before the hop on "thrill"
    const sit = clamp(track(t, [[0, 0], [42.6, 1, 0.8], [48.2, 0, 0.7], [119.8, 1, 0.8], [139.2, 0, 0.4], [155.0, 1, 0.9], [187.9, 0, 0.8], [193.4, 1, 0.8], [221.6, 0, 0.4], [233.6, 1, 0.8], [236.0, 0, 0.6]]));
    const g0 = ground(S.x, S.z); const walkK = walkAmount(S, 0.1);
    const C = H * 0.5, beta = 0.58; const u0 = S.seg ? S.sd / C : 0;
    const hop = sin(PI * clamp((t - 50.35) / 0.45)) * 0.11 + sin(PI * clamp((t - 51.0) / 0.3)) * 0.04;
    const breath = sin(t * TAU * (lie > 0.5 ? 0.4 : 0.75));
    const root = V(S.x, g0 - lie * 0.071 - bowP * 0.035 + sit * H * 0.02 + hop + walkK * sin(PI * u0 * 2) ** 2 * H * 0.014, S.z);
    A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42 + bowP * 0.3, S.heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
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
        const u = u0 + ph, n = floor(u), f = u - n; const anchor = (c) => stand(S.seg.at(clamp((c - ph + beta / 2) * C, S.seg.dMin, S.seg.len)));
        if (f < beta) w = anchor(n); else { const k = (f - beta) / (1 - beta); w = anchor(n).lerp(anchor(n + 1), smooth(k)); w.y += sin(PI * k) * H * 0.055; }
        w = stand(S).lerp(w, walkK);
      } else if (turnK > 0.001) { w = stand(S); w.y += turnK * max(0, sin(t * TAU * 2.2 + ph * TAU)) * 0.03; }
      if (lie > 0.001) { const tl = V(rest.x * (front ? 1.05 : 1.9), 0, rest.z + (front ? 0.085 : 0.045)).applyAxisAngle(V(0, 1, 0), S.heading).add(V(S.x, 0, S.z)); tl.y = ground(tl.x, tl.z) + rest.y + 0.004; w = (w || A.pos(paw)).lerp(tl, smooth(lie)); }
      if (bowP > 0.001) { const tl = stand(S); if (front) { tl.x += sin(S.heading) * 0.06; tl.z += cos(S.heading) * 0.06; } w = (w || A.pos(paw)).lerp(tl, smooth(bowP)); }
      if (hop > 0.005) { w = w || stand(S); w.y = max(w.y, root.y + rest.y * 0.9); }
      if (w) { A.ik(up, lwr, paw, w, A.dir(0, 0, front ? lerp(1, -1, lie) || 0.01 : 1)); if (lie > 0.5) A.level(paw, 0); }
    }
    // head and neck: look, chin on paws
    const chin = max(win(t, 188.6, 192.8, 1.0, 0.8), win(t, 77.6, 86.5, 1.2, 0.8) * 0.8, win(t, 89.0, 95.6, 1.2, 0.8) * 0.85, win(t, 275, 400, 2, 1));
    const asleep = track(t, [[0, 0], [298, 0.8, 3]]);
    const upK = win(t, 41.45, 48.6, 0.25, 0.5);
    const sniff = win(t, 20.6, 23.6, 0.6, 0.6); if (sniff > 0) A.turn('Head', -sniff * 0.22 + sniff * 0.07 * sin(t * 11));
    A.turn('Neck', lie * (chin * 0.95 - upK * 0.25) + sit * 0.3 + sin(t * 2.2) * 0.012); A.turn('Head', -lie * chin * 0.55);
    const origin = V(S.x, g0 + 0.37 - lie * 0.08, S.z);
    let [yaw, pitch] = gaze(t, PIP_LOOKS, origin, S.heading); [yaw, pitch] = withOverride([yaw, pitch], ctx, 'pip', origin, S.heading);
    const free = 1 - chin * lie * 0.8; const tilt = win(t, 8.4, 10.6, 0.4, 0.5) * 0.3 + win(t, 124.4, 127.4, 0.3, 0.6) * -0.34 + win(t, 181, 186, 0.4, 0.8) * 0.3 + win(t, 221, 223.4, 0.3, 0.4) * -0.3 + held(t, 41, 4) * 0.08;
    A.turn('Neck', pitch * 0.35 * free, yaw * 0.4 * free); A.turn('Head', pitch * 0.65 * free, yaw * 0.6 * free + held(t, 43, 2.6) * 0.07 * (1 - asleep), tilt * (1 - asleep));
    // ears and tail (two oscillators cross-faded: no frequency chirp)
    const ears = max(upK, win(t, 20.4, 24, 0.3, 0.8), win(t, 76.4, 80, 0.3, 0.8), win(t, 124.3, 127, 0.3, 0.8), win(t, 262.9, 268, 0.3, 1), walkK * 0.4); const back = max(asleep, win(t, 224.6, 227, 0.5, 0.6) * 0.7);
    const fl = flick(t, 51, 5); A.turn('EarL', -back * 0.35 + ears * 0.3, 0, -ears * 0.22 + fl * 0.4 + walkK * 0.12 * sin(u0 * TAU * 2)); A.turn('EarR', -back * 0.35 + ears * 0.3, 0, ears * 0.22 - flick(t, 57, 6.5) * 0.4 - walkK * 0.12 * sin(u0 * TAU * 2));
    const happy = max(win(t, 2.0, 4.0, 0.4, 0.8), win(t, 8.2, 11.0, 0.4, 0.8), win(t, 49.4, 58, 0.3, 1), win(t, 140.4, 146, 0.4, 1), win(t, 224.4, 230, 0.4, 1), win(t, 234.5, 240, 0.4, 1), win(t, 263, 271, 0.6, 2));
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
    const wide = max(win(t, 41.45, 43.8, 0.15, 0.6), win(t, 124.3, 126.6, 0.2, 0.6), win(t, 262.9, 265, 0.2, 0.8)) * (1 - shut);
    const pant = max(win(t, 51.4, 57, 0.4, 0.8), win(t, 143.4, 146, 0.3, 0.5), win(t, 263, 266, 0.3, 0.6));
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
const COW_LOOKS = [[0, null], [124.5, BABY, 0.55, 2], [146, [5.0, 0.9, -4.6], 0.6, 1.5], [158, BABY, 0.55, 1.5], [170, null, 0, 1.8], [178, BABY, 0.5, 1.8], [186, null, 0, 1.5], [194, BABY, 0.5, 1.5], [215, null, 0, 2], [230, BABY, 0.5, 2], [249, [2.3, 1.0, -4.75], 0.6, 1.4], [263, [3.0, 1.4, -4.9], 0.6], [296, null, 0, 2]];
const COW_DIP = 0.45; // how far the root drops to lie (m, measured: standing belly 0.57, lying 0.12 in the straw)
class Cow {
  constructor(scene) { this.b = new Beast61('cow', scene); this.holder = this.b.holder; this.holder.name = 'holy65_cow'; this.headPoint = this.b.headPoint; this.nosePoint = this.b.nosePoint; }
  pose(t, ctx) {
    const B = this.b, A = B.A, k = B.k; const S = animalStateAt('cow', t); const ground = ctx.ground || (() => 0); const y0 = ground(S.x, S.z) + 0.02;
    const origin = V(S.x - 0.8, y0 + 0.7, S.z);
    let [yaw, pitch] = gaze(t, COW_LOOKS, origin, S.heading); [yaw, pitch] = withOverride([yaw, pitch], ctx, 'cow', origin, S.heading);
    const bow = win(t, 187.9, 192.7, 1.3, 1.5), lift = win(t, 277.8, 291, 1.3, 2);
    B.setState({ x: S.x, z: S.z, heading: S.heading, ground: () => y0, speed: 0, walk: null, headYaw: clamp(yaw, -0.9, 0.9), headDip: -0.1 + pitch * 0.5 + bow * 0.5 - lift * 0.35 + held(t, 71, 7.5) * 0.12 * (1 - bow), eyes: 1 - max(bow * 0.85, win(t, 0, 40, 0.1, 2) * 0.55) });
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

// ------------------------------------------------------------------ the fold's ewes (ep63 Sheep63Animal, by reference): lying, breathing, chewing, one looks up
const EWE_UP = { sheep0: [[23.2, 27.4]], sheep1: [[26.5, 30.6]], sheep2: [[15.9, 20.0], [28.4, 31.2]] };
class Ewe {
  constructor(scene, id, i) {
    this.id = id; this.i = i; this.a = new Sheep63Animal('flock', scene, { name: id, seedOff: 3 + i }); this.holder = this.a.holder; this.holder.name = `holy65_${id}`;
    this.headPoint = this.a.headPoint; this.nosePoint = this.a.nosePoint;
  }
  pose(t, ctx) {
    const m = MARKS[this.id]; const ground = ctx.ground || (() => 0);
    const up = max(...EWE_UP[this.id].map(([a, b]) => win(t, a, b, 0.9, 1.1)));
    this.a.setState({ x: m.x, z: m.z, heading: m.h * D2R, ground, speed: 0, walk: null, rest: 1, look: null, headDip: 0.22 * (1 - up) - 0.2 * up, chew: (1 - up) * smooth(sin(t * 0.29 + this.i * 2.3) * 3), eyes: 1 - (1 - up) * smooth(sin(t * 0.17 + this.i * 1.9) * 2) * 0.9, flickAt: floor(t / 5.3) * 5.3 + 1.7 * this.i });
    this.a.pose63(t, {});
  }
  point(name) { if (name === 'head') return this.headPoint.clone(); if (name === 'nose') return this.nosePoint.clone(); if (name === 'back') return this.a.pos('Spine').add(V(0, 0.14, 0)); return undefined; }
}

// ------------------------------------------------------------------ the lambs (ep61 Beast61, by reference)
const LAMB_FEET = [['FrontUpL', 'FrontLoL', 'FrontCanL', 'FrontHoofL', true], ['FrontUpR', 'FrontLoR', 'FrontCanR', 'FrontHoofR', true], ['RearThighL', 'RearShinL', 'RearCanL', 'RearHoofL', false], ['RearThighR', 'RearShinR', 'RearCanR', 'RearHoofR', false]];
/** the awake lamb: stands on a fallen stone inside the fold (its head already over the wall), then steps in and rears, forelegs hooked over the
 *  wall top, to peek at Kai and bleat without a sound. The lamb is 0.45 m and the wall 0.5 m, so without the stone it cannot reach the top. */
const SLAB_TOP = 0.22, REAR_PITCH = -0.65;
class WallLamb {
  constructor(scene) {
    this.b = new Beast61('lamb', scene); this.holder = this.b.holder; this.holder.name = 'holy65_lamb1'; this.headPoint = this.b.headPoint; this.nosePoint = this.b.nosePoint; this.stats = {};
    const geo = new THREE.BoxGeometry(0.34, SLAB_TOP, 0.46, 3, 2, 4); const p = geo.attributes.position; // a rough stone: corners nudged, top kept flat
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = noise(Math.round(x * 97) + Math.round(y * 89) * 7 + Math.round(z * 83) * 13, 5); if (y < SLAB_TOP / 2 - 0.001) p.setXYZ(i, x * (1.04 + 0.12 * n), y, z * (1.02 + 0.1 * n)); }
    geo.computeVertexNormals();
    this.slab = new THREE.Mesh(geo, std('#9d998f', { roughness: 0.95, flatShading: true })); this.slab.name = 'holy65_lamb_stone'; this.slab.castShadow = this.slab.receiveShadow = true;
  }
  pose(t, ctx) {
    const B = this.b, A = B.A, k = B.k; const m = MARKS.lamb1; const ground = ctx.ground || (() => 0); const wall = ctx.wall || { z: -0.5, top: 0.5 };
    const h = m.h * D2R; const yawQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), h); const g = ground(m.x, m.z); const top = g + SLAB_TOP;
    this.slab.position.set(m.x, g + SLAB_TOP / 2, wall.z - 0.21); this.slab.rotation.y = h;
    const up = win(t, 20.3, 31.4, 0.9, 0.9); const z = lerp(wall.z - 0.23, wall.z - 0.01, up);
    const bleat = max(win(t, 21.6, 22.0, 0.12, 0.2), win(t, 22.5, 23.0, 0.12, 0.25), win(t, 29.3, 29.8, 0.12, 0.25));
    B.setState({ x: m.x, z, heading: h, ground: () => top, speed: 0, walk: null, rest: 0, look: null, headYaw: up * (-0.35 + 0.25 * win(t, 23.5, 27, 0.6, 0.6)) + (1 - up) * held(t, 61, 3) * 0.3, headDip: up * 0.12, low: 0, chew: 0, eyes: 1, flickAt: floor(t / 4.1) * 4.1 + 0.8 });
    B.pose61(t, { tail: 'wiggle', bw: sin(t * TAU * 0.55) * 0.4 });
    if (up > 0.001) {
      const rz = (A.restPos.RearHoofL.z + A.restPos.RearHoofR.z) / 2 * k; const pitch = REAR_PITCH * up;
      const pivot = V(0, 0, rz).applyQuaternion(yawQ).add(V(m.x, top, z));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, h, 0, 'YXZ'));
      A.holder.position.copy(pivot).sub(V(0, 0, rz).applyQuaternion(q)); A.holder.quaternion.copy(q); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
      let worst = 0;
      for (const [u, lo, can, hoof, front] of LAMB_FEET) {
        const L = B.leg[hoof === 'FrontHoofL' ? 'FL' : hoof === 'FrontHoofR' ? 'FR' : hoof === 'RearHoofL' ? 'RL' : 'RR']; const r = L.hoofRest;
        const stand = V(r.x * k, 0, r.z * k).applyQuaternion(yawQ).add(V(m.x, 0, z)); stand.y = top + L.sole * k;
        if (!front) { stand.x -= sin(h) * 0.08 * up; stand.z -= cos(h) * 0.08 * up; } // the hind feet step back under the hips as it rears
        let knee = stand.clone().add(L.knee.clone().multiplyScalar(k).applyQuaternion(yawQ));
        if (front) { const on = V(knee.x + sin(h) * 0.02, g + wall.top + 0.035, wall.z + 0.005); knee = knee.lerp(on, up); knee.y += sin(PI * up) * 0.1; } // the knee rests on the wall's inner edge
        A.ik(u, lo, can, knee, A.dir(0, 0, front ? -1 : 1).addScaledVector(V(0, 1, 0), -0.15).normalize());
        A.level(can, front ? -0.9 * up : 0); A.level(hoof, front ? -0.5 * up : 0);
        A.holder.updateMatrixWorld(true); if (front && up > 0.98) worst = max(worst, A.b[can].getWorldPosition(V()).distanceTo(knee));
      }
      this.stats.kneeMissM = worst;
      A.turn('Neck', 0.3 * up); A.turn('Head', 0.28 * up - bleat * 0.12); A.turn('Jaw', bleat * 0.3);
    }
    A.holder.updateMatrixWorld(true);
    this.headPoint.copy(A.b.Head.localToWorld(B.faceHead.clone())); this.nosePoint.copy(A.b.Head.localToWorld(B.faceNose.clone()));
  }
  point(name) { if (name === 'head') return this.headPoint.clone(); if (name === 'nose') return this.nosePoint.clone(); if (name === 'back') return this.b.A.pos('Spine').add(V(0, 0.1, 0)); return undefined; }
}
/** the sleeping lamb in its hay nest: lifts its head on "angel", flicks an ear, yawns, settles */
class NestLamb {
  constructor(scene) {
    this.b = new Beast61('lamb', scene); this.holder = this.b.holder; this.holder.name = 'holy65_lamb2'; this.headPoint = this.b.headPoint; this.nosePoint = this.b.nosePoint;
    // the top line of the back, measured once from the mesh in the lying pose (Spine-bone frame, so it rides the breathing)
    this.pose(84, {}); const A = this.b.A; const m = MARKS.lamb2; const fwd = V(sin(m.h * D2R), 0, cos(m.h * D2R)); const side = V(fwd.z, 0, -fwd.x);
    const top = []; const o = V(m.x, 0, m.z); const ray = new THREE.Raycaster();
    for (let i = 0; i <= 6; i++) {
      const z = lerp(0.07, -0.09, i / 6); ray.set(o.clone().addScaledVector(fwd, z).add(V(0, 1.5, 0)), V(0, -1, 0));
      const hit = ray.intersectObject(this.holder, true)[0]; top.push(hit ? hit.point.clone() : o.clone().addScaledVector(fwd, z).add(V(0, 0.27, 0)));
    }
    this.side = side; this.spine = A.b.Spine; this.backLocal = top.map((p) => this.spine.worldToLocal(p.clone()));
  }
  pose(t, ctx) {
    const B = this.b, A = B.A; const m = MARKS.lamb2; const ground = ctx.ground || (() => 0); const nest = ctx.nestY ?? 0.025;
    const up = max(win(t, 76.5, 79.4, 0.8, 1.6), win(t, 80.6, 86.0, 1.2, 1.5) * 0.35); // lifts its head on "angel", half wakes under the stroke
    const yawn = win(t, 88.6, 90.2, 0.8, 0.9);
    B.setState({ x: m.x, z: m.z, heading: m.h * D2R, ground: (x, z) => ground(x, z) + nest, speed: 0, walk: null, rest: 1, look: null, headYaw: up * -0.55, headDip: 0.42 * (1 - up) - 0.25 * up - 0.3 * yawn, chew: 0, eyes: max(up * 0.95, 0) * (1 - yawn), flickAt: 81.0 });
    B.pose61(t, { tail: 'wiggle', bw: sin(t * TAU * 0.45) * 0.45, lying: 1 });
    if (yawn > 0.001) { A.turn('Jaw', yawn * 0.42); A.holder.updateMatrixWorld(true); this.nosePoint.copy(A.b.Head.localToWorld(B.faceNose.clone())); }
  }
  back(u) {
    this.holder.updateMatrixWorld(true); const n = this.backLocal.length - 1; const f = clamp(u) * n; const i = min(n - 1, floor(f));
    const a = this.spine.localToWorld(this.backLocal[i].clone()), b = this.spine.localToWorld(this.backLocal[i + 1].clone()); const point = a.clone().lerp(b, f - i);
    const along = b.sub(a).normalize(); const normal = along.clone().cross(this.side).normalize(); if (normal.y < 0) normal.negate();
    return { point, normal };
  }
  point(name) { if (name === 'head') return this.headPoint.clone(); if (name === 'nose') return this.nosePoint.clone(); if (name === 'back') return this.back(0.5).point; return undefined; }
}

// ------------------------------------------------------------------ the cast
export class Holy65v2Animals {
  constructor({ pita, pip, cow, ewes, lambs }) {
    this.pita = new Pita(pita); this.pip = new Pip(pip); this.cow = new Cow(cow); this.camels = [0, 1, 2].map((i) => new Camel(i));
    this.sheep = ewes.map((e, i) => new Ewe(e, `sheep${i}`, i)); this.lamb1 = new WallLamb(lambs[0]); this.lamb2 = new NestLamb(lambs[1]);
    this.byId = { pita: this.pita, pip: this.pip, sheep0: this.sheep[0], sheep1: this.sheep[1], sheep2: this.sheep[2], lamb1: this.lamb1, lamb2: this.lamb2, camel0: this.camels[0], camel1: this.camels[1], camel2: this.camels[2], cow: this.cow };
    this.group = new THREE.Group(); this.group.name = 'holy65_animals'; for (const a of Object.values(this.byId)) this.group.add(a.holder); this.group.add(this.lamb1.slab);
    this.update(0);
  }
  update(t, ctx = {}) {
    for (const a of Object.values(this.byId)) a.pose(t, ctx);
    const P = ctx.props;
    if (P?.packSaddle) { const s = this.saddle(); P.packSaddle.position.copy(s.position); P.packSaddle.quaternion.copy(s.quaternion); }
    if (P?.pitaLantern) { const slot = P.packSaddle?.userData.lanternSlot; if (slot) { const s = this.saddle(); P.pitaLantern.position.fromArray(slot).applyQuaternion(s.quaternion).add(s.position); } else P.pitaLantern.position.copy(this.pita.point('lantern')); P.pitaLantern.quaternion.setFromAxisAngle(V(0, 0, 1), sin(t * 2.4) * (rootAt('pita', t).seg ? 0.12 : 0.02)); }
    if (P) for (const c of this.camels) { const l = P[`camelLantern${c.i}`]; if (l) { l.position.copy(c.point('lantern')); l.quaternion.setFromAxisAngle(V(0, 0, 1), sin(t * 2.6 + c.i * 2) * (rootAt(c.id, t).seg ? 0.18 : 0.05)); } }
    return this;
  }
  point(id, name = 'head') { return this.byId[id]?.point(name); }
  saddle() { const m = this.pita.marks.saddle; m.updateWorldMatrix(true, false); const position = V(), quaternion = new THREE.Quaternion(), s = V(); m.matrixWorld.decompose(position, quaternion, s); return { position, quaternion }; }
  bundleSlot() { return this.pita.point('bundleSlot'); }
  lambBack(u) { return this.lamb2.back(u); }
}
export async function loadHoly65v2Animals(load) {
  const get = load || (async (rel) => skeletonClone((await loadGLTF(`/media/${rel}.glb`)).scene));
  const ewe = 'episode-63-cast/j/ewe', lamb = 'episode-61-cast/lamb61';
  const [pita, pip, cow, ...rest] = await Promise.all(['episode-65-cast/pita65', 'episode-56-cast-v6/pip', 'episode-61-cast/cow61', ewe, ewe, ewe, lamb, lamb].map((r) => get(r)));
  return new Holy65v2Animals({ pita, pip, cow, ewes: rest.slice(0, 3), lambs: rest.slice(3, 5) });
}
