// Episode 63 "Baa Baa Black Sheep": the animals, all pure functions of song time (PLAN.md 2.12, PLAN-B 2.9 / 2.7 animal gates).
//   Beast63 : ONE generic skinned quadruped driver (a generalisation of Farm62Animals.Beast62, which stays as delivered) for Berry (the black ewe,
//             'sheep') and the far white flock ('flock'). Hooves are put on the shared ground by two-bone IK on every weight-bearing frame, the heading
//             is rate limited (Path63), idles are irregular (seeded), breathing runs at species rates. Gaits: walk, trot (diagonal pairs), PRONK
//             (the four-feet spring: the leaps of the intro, the jumping on "meadow", the ring), lie / stand, head lowered for a touch (headDip + low),
//             head lift, ear and tail schedules, the "baa" jaw only on the sung Baa syllables (Sheep63Face.SOUNDS, PLAN-B 2.4).
//   Bunny63 : Clover (code-built, bones Hips Spine Chest Neck Head Jaw EarL/R EarL2/R2 Tail, FrontLeg/Lwr/Paw L/R, RearUpr/Lwr/Paw L/R): hop-and-pause table,
//             sit-up, nose twitch, the grip on the bobble and the BACKWARD drag into the burrow (SCENE-06: out of the hole for 120.2-121.6).
// BONE NAMES: the ep 61 convention (beasts61.py: Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL/R, Tail1.., Front/Rear Up|Lo|Can|Hoof L/R and the pet
// convention FrontLeg/FrontLwr/FrontPaw, RearUpr/RearLwr/RearPaw) are both accepted. Face points are MEASURED from the skinned meshes at create.
// EVERY gait here is untested in the Lab; v1 is its first review (PLAN-B 2.9 item 4).
import * as THREE from 'three';
import { Actor } from './Roof45Rig.js';
import { posePet, breathCycles, breathWave, sched, petLook } from './Manger61Pets.js';
import { Route } from './Sheep63Lab.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, floor } = Math; const TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), smooth(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 4.6); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.6 + noise(k, seed) * 3.0; const d = abs(t - c); if (d < 0.11) v = max(v, 1 - d / 0.11); } return v; };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wrapA = (a) => atan2(sin(a), cos(a));
const Y = V(0, 1, 0), X = V(1, 0, 0); const D2R = PI / 180;
export { petLook, breathCycles, breathWave };
function flick(t, seed, a, b, dur, cue = -99) { const [s] = sched(t, seed, a, b); let v = 0; for (const c of [s, cue]) { const f = t - c; if (f >= 0 && f < dur) v = max(v, sin(PI * f / dur)); } return v; }

// ------------------------------------------------------------------ path: polylines at fixed windows, speed trapezoid, rate-limited heading
/** legs: [[t0, t1, [[x, z], ...], { ease: 'mj' | 'trap' }?]] in time order. start [x, z, headingDeg]; faces [[t, deg]] when still. Sampled at 60 Hz.
 *  PetPath's twin with a trapezoid speed profile option (accelerate 22 %, cruise, brake 28 %): a foal at 3 m/s cruise needs no 1.9x min-jerk peak. */
export class Path63 {
  constructor(start, legs, faces = [], { end = 210, turnRate = 1.6, tau = 0.22, turnR = 0.12 } = {}) {
    this.start = start; this.faces = faces; let x = start[0], z = start[1]; let done = 0;
    this.legs = legs.map(([a, b, pts, o = {}]) => { const P = [[x, z], ...pts]; const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = { a, b, P, s, len: s.at(-1), before: done, ease: o.ease || 'mj' }; done += L.len; [x, z] = P.at(-1); return L; });
    const dt = 1 / 60; const n = Math.ceil(end / dt) + 2; this.dt = dt; this.T = { x: new Float32Array(n), z: new Float32Array(n), h: new Float32Array(n), g: new Float32Array(n) };
    let h = start[2] * PI / 180, g = 0, px = null, pz = null, want = h;
    for (let i = 0; i < n; i++) { const t = i * dt; const p = this.pos(t); let moving = false;
      if (px != null) { const d = hypot(p[0] - px, p[1] - pz); if (d > 0.0004 * 60 * dt) { want = atan2(p[0] - px, p[1] - pz); moving = true; } g += d; }
      if (!moving) for (const [ft, deg] of faces) if (t > ft) want = deg * PI / 180;
      const dh = wrapA(want - h); const step = clamp(dh * dt / tau, -turnRate * dt, turnRate * dt); h += step; g += abs(step) * turnR;
      this.T.x[i] = p[0]; this.T.z[i] = p[1]; this.T.h[i] = h; this.T.g[i] = g; px = p[0]; pz = p[1]; }
  }
  /** fraction of the leg covered at u (0..1) for the leg's ease */
  static prof(u, ease) { if (ease !== 'trap') return mj(u); const a = 0.22, d = 0.28; const v = 1 / (1 - 0.5 * a - 0.5 * d); const x = clamp(u);
    if (x < a) return 0.5 * v * x * x / a; if (x < 1 - d) return 0.5 * v * a + v * (x - a); const r = (1 - x) / d; return 1 - 0.5 * v * d * r * r; }
  pos(t) {
    let p = [this.start[0], this.start[1]];
    for (const L of this.legs) { if (t < L.a) break; const u = Path63.prof((t - L.a) / (L.b - L.a), L.ease); const s = u * L.len; let i = 1; while (i < L.P.length - 1 && L.s[i] < s) i++; const q = (s - L.s[i - 1]) / max(1e-6, L.s[i] - L.s[i - 1]); p = [lerp(L.P[i - 1][0], L.P[i][0], q), lerp(L.P[i - 1][1], L.P[i][1], q)]; }
    return p;
  }
  _i(t) { const f = clamp(t / this.dt, 0, this.T.x.length - 1.001); const i = floor(f); return [i, f - i]; }
  /** { x, z, heading, speed (m/s), walk: { g, k (0..1 moving), path } } */
  at(t) {
    const [i, f] = this._i(t); const T = this.T; const L = (a) => a[i] + (a[i + 1] - a[i]) * f;
    const g = L(T.g); const [j] = this._i(t - 0.12), [j2] = this._i(t + 0.12); const v = (T.g[j2] - T.g[j]) / max(1e-3, (j2 - j) * this.dt);
    return { x: L(T.x), z: L(T.z), heading: T.h[i] + wrapA(T.h[i + 1] - T.h[i]) * f, speed: v, walk: { g, dist: g, k: smooth(v / 0.12), path: this } };
  }
  atGait(g) {
    const G = this.T.g; let lo = 0, hi = G.length - 1; if (g <= G[0]) return { x: this.T.x[0], z: this.T.z[0], heading: this.T.h[0] }; if (g >= G[hi]) return { x: this.T.x[hi], z: this.T.z[hi], heading: this.T.h[hi] };
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (G[m] < g) lo = m; else hi = m; }
    const f = (g - G[lo]) / max(1e-9, G[hi] - G[lo]); return { x: lerp(this.T.x[lo], this.T.x[hi], f), z: lerp(this.T.z[lo], this.T.z[hi], f), heading: this.T.h[lo] + wrapA(this.T.h[hi] - this.T.h[lo]) * f };
  }
  /** peak speed (m/s) over the whole sampling, for the checks */
  maxSpeed() { let m = 0; for (let i = 6; i < this.T.x.length - 6; i += 3) m = max(m, hypot(this.T.x[i + 3] - this.T.x[i], this.T.z[i + 3] - this.T.z[i]) / (3 * this.dt)); return m; }
}
/** a leg list for an ellipse / arc sampled every ~0.45 m: centre [cx, cz], radii [rx, rz], angles (deg, 0 = +x, 90 = +z) from -> to */
export function arcPoints(c, r, a0, a1) { const n = max(2, Math.ceil(abs(a1 - a0) * PI / 180 * Math.max(r[0], r[1]) / 0.45)); const out = []; for (let i = 1; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * PI / 180; out.push([c[0] + r[0] * cos(a), c[1] + r[1] * sin(a)]); } return out; }

// ------------------------------------------------------------------ species
// stride: metres per gait cycle (a cycle = every foot once), per gait; H: target standing height (m); hop: body rise (fraction of H) at the gait's suspension
// PLAN.md sizes: calf 0.95, ewe 0.85, piglet 0.42, foal 1.1; Daisy / Puff / Cloud as the ep 61 beasts (cow 1.21, lamb 0.449). The measured heights of
// chars/CAST.md replace H when they differ (the stage prints them; the model is scaled to H, as Beast61 did).
export const SPECIES = {
  // H = target standing height (m). CAST.md (CHARACTERS, measured) replaces it when it differs: PLAN.md 2.4: Berry 0.56 m at the shoulder, 0.85 m long (the head is higher: H is the whole model)
  sheep: { file: 'episode-63-cast/sheep63', H: 0.66, yawMax: 1.0, pitchMin: -0.5, pitchMax: 0.6, tails: 2, stride: { walk: 0.46, trot: 0.7, pronk: 0.8 }, walkDip: 0.02, breathe: 0.2, bpm: 24, seed: 7, tail: 'wiggle', ear: [2.5, 7], hop: 0.34 },
  // v3 (user 18 Dec): a small lamb (white GLB scaled to 0.40 m, bouncy: hops and trots beside the ewes); instantiate with Beast63.create('lamb', load, { name })
  lamb: { file: 'episode-63-cast/sheep63_white', H: 0.40, yawMax: 1.0, pitchMin: -0.5, pitchMax: 0.6, tails: 2, stride: { walk: 0.3, trot: 0.46, pronk: 0.55 }, walkDip: 0.012, breathe: 0.2, bpm: 34, seed: 21, tail: 'wiggle', ear: [2, 5], hop: 0.3 },
  flock: { file: 'episode-63-cast/sheep63', H: 0.62, yawMax: 1.0, pitchMin: -0.5, pitchMax: 0.6, tails: 2, stride: { walk: 0.44, trot: 0.68 }, walkDip: 0.02, breathe: 0.2, bpm: 22, seed: 12, tail: 'wiggle', ear: [4, 10], hop: 0 },
};
const PAIR = { FL: 0, RR: 0, FR: 0.5, RL: 0.5 };
const GAITS = {
  walk: { beta: 0.62, ph: PAIR, lift: 0.5, hop: 0 },
  trot: { beta: 0.45, ph: PAIR, lift: 0.9, hop: 0.012 },
  canter: { beta: 0.36, ph: { RL: 0, RR: 0.33, FL: 0.33, FR: 0.66 }, lift: 1.0, hop: 1 },
  pronk: { beta: 0.3, ph: { FL: 0, FR: 0, RL: 0, RR: 0 }, lift: 0.7, hop: 1 },
};
// the legs of the ep 61 four-bone convention [key, up, lo, can, hoof, front, side]; the pet convention (three bones) is mapped below
const LEGS4 = [['FL', 'FrontUpL', 'FrontLoL', 'FrontCanL', 'FrontHoofL', true], ['RR', 'RearThighR', 'RearShinR', 'RearCanR', 'RearHoofR', false], ['FR', 'FrontUpR', 'FrontLoR', 'FrontCanR', 'FrontHoofR', true], ['RL', 'RearThighL', 'RearShinL', 'RearCanL', 'RearHoofL', false]];
const LEGS3 = [['FL', 'FrontLegL', 'FrontLwrL', 'FrontPawL', null, true], ['RR', 'RearUprR', 'RearLwrR', 'RearPawR', null, false], ['FR', 'FrontLegR', 'FrontLwrR', 'FrontPawR', null, true], ['RL', 'RearUprL', 'RearLwrL', 'RearPawL', null, false]];

/** measure the face from the skinned meshes at rest: the Head bone's local point at the head centre and the nose (front-most Head / Jaw vertex) */
function faceLocal(A, headBone, front = V(0, 0, 1), jaw = null) {
  A.holder.updateMatrixWorld(true); const head = A.b[headBone]; const p = V(); const c = V(); let n = 0; let best = -1e9; const nose = V();
  const names = [headBone, jaw].filter(Boolean);
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh || !o.visible) return; const g = o.geometry; const sw = g.attributes.skinWeight, si = g.attributes.skinIndex; const bn = o.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < g.attributes.position.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; if (!names.includes(bn[si.getComponent(i, k)])) continue;
      o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); c.add(p); n++; const d = p.dot(front.clone().applyQuaternion(A.holder.getWorldQuaternion(new THREE.Quaternion()))); if (d > best) { best = d; nose.copy(p); } }
  });
  if (!n) return { head: V(0, 0.05, 0.05), nose: V(0, 0, 0.15) };
  c.multiplyScalar(1 / n); return { head: head.worldToLocal(c.clone()), nose: head.worldToLocal(nose.clone()) };
}

export class Beast63 {
  /** load(rel) -> Promise<scene>; kind: a SPECIES key; opts { name, coat? ('Rosie' | 'Dot' | 'Ginger' | 'Pebble' | 'Cloud'), H? } */
  static async create(kind, load, opts = {}) { return new Beast63(kind, await load(opts.file || SPECIES[kind].file), opts); }
  constructor(kind, scene, opts = {}) {
    this.kind = kind; this.v63 = true; this.P = { ...SPECIES[kind], ...(opts.H ? { H: opts.H } : {}) }; this.name = opts.name || kind;
    const A = new Actor(scene, `sheep63-${this.name}`); this.A = A; this.k = this.P.H / max(0.05, A.H);
    this.group = A.holder; this.holder = A.holder; this.b = A.b; this.morphs = A.morphs; this.restPos = A.restPos; this.restQ = A.restQ;
    for (const [alias, bone] of Object.entries({ FrontPawL: 'FrontHoofL', FrontPawR: 'FrontHoofR', RearPawL: 'RearHoofL', RearPawR: 'RearHoofR' })) if (A.b[bone] && !A.b[alias]) { A.b[alias] = A.b[bone]; A.restPos[alias] = A.restPos[bone]; A.restQ[alias] = A.restQ[bone]; }
    for (const m of A.morphs) { const D = m.morphTargetDictionary; if ('blinkL' in D) { D.eyeBlinkLeft = D.blinkL; D.eyeBlinkRight = D.blinkR; } m.morphTargetInfluences.fill(0); }
    scene.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
    A.holder.updateMatrixWorld(true);
    this.four = !!A.b.FrontCanL; const LEGS = this.four ? LEGS4 : LEGS3; this.LEGS = LEGS.filter((L) => A.b[L[1]] && A.b[L[2]] && A.b[L[3]]);
    this.leg = {}; for (const [key, up, lo, can, hoof] of this.LEGS) { const end = hoof || can; const E = A.restPos[end], C = A.restPos[can]; this.leg[key] = { sole: E.y, knee: C.clone().sub(E), rest: E.clone() }; }
    this.headBone = A.b.Head ? 'Head' : 'Neck'; const f = faceLocal(A, this.headBone, V(0, 0, 1), A.b.Jaw ? 'Jaw' : null); this.faceHead = f.head; this.faceNose = f.nose;
    this.state = { x: 0, z: 0, y: 0, heading: 0, speed: 0, walk: null, gait: 'walk', ground: null, look: null, lookWeight: 1, headDip: null, lift: 0, low: 0, chew: 0, eyes: 1, flickAt: -99, rest: 0, roll: 0, jaw: 0, toss: 0, hop: 0, tail: null };
    this.headPoint = V(); this.nosePoint = V(); this.path = null; this.seed = this.P.seed + (opts.seedOff || 0); this.stats = {};
    this.bounds = { radius: 0.9 * this.P.H, halfLength: 0.6 * this.P.H, halfWidth: 0.25 * this.P.H };
    this.pose63(0, {});
  }
  setState(s) { Object.assign(this.state, s); return this; }
  pos(name) { return this.A.pos(name); }
  pose(t) { return this.pose63(t, {}); }
  morph(name, v) { for (const m of this.morphs) { const D = m.morphTargetDictionary; if (name in D) m.morphTargetInfluences[D[name]] = clamp(v); } }
  /** o: { bpm (keys), ear: [a, b], tail } */
  pose63(t, o = {}) {
    const S = this.state, A = this.A, P = this.P, k = this.k, kind = this.kind, sd = this.seed;
    const support = S.ground || (() => S.y || 0); const down = smooth(clamp(S.rest)); const roll = smooth(clamp(S.roll));
    const gait = GAITS[S.gait] || GAITS.walk; const C = (P.stride[S.gait] || P.stride.walk) * k; const walkK = clamp(((S.speed || 0) - 0.01) / 0.03);
    const yawQ = new THREE.Quaternion().setFromAxisAngle(Y, S.heading);
    // root: on the lowest support under the four feet when standing (a hoof on the up-slope of the hill never hovers the others)
    let floorH = support(S.x, S.z);
    if (down < 1) { let m = Infinity; for (const [key] of this.LEGS) { const r = this.leg[key].rest; const w = V(r.x * k, 0, r.z * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); m = min(m, support(w.x, w.z)); } if (Number.isFinite(m)) floorH = lerp(m, floorH, smooth(down)); }
    // gait phase u (cycles) and the body's rise in flight
    const u0 = S.walk != null && walkK > 0.05 ? S.walk / C : 0; const cyc = u0 - floor(u0);
    const hopK = (P.hop || 0) * (S.hop ?? 1); let rise = 0;
    if (walkK > 0.3 && hopK) { if (S.gait === 'pronk') { const q = clamp((cyc - gait.beta) / (1 - gait.beta)); rise = hopK * P.H * sin(PI * q); } else if (S.gait === 'canter') rise = hopK * P.H * 0.5 * (1 - cos(TAU * cyc)); else if (S.gait === 'trot') rise = hopK * P.H * 0.3 * 0.5 * (1 - cos(2 * TAU * cyc)); }
    // v3 leap (user 18 Dec, "the way it jumps is awkward"): the pronk is a real hop: crouch through the stance (landing compression, then loading),
    // push off nose up, TUCK the legs at the apex (hind more), reach nose down for the landing, land into the next crouch (bounce)
    let crouch = 0, tuck = 0, hopPitch = 0; const isHop = walkK > 0.3 && S.gait === 'pronk' && hopK > 0;
    if (isHop) { if (cyc < gait.beta) { const sq = cyc / gait.beta; crouch = 0.075 * P.H * sin(PI * sq) ; hopPitch = 0.12 * cos(PI * sq); } else { const q = clamp((cyc - gait.beta) / (1 - gait.beta)); tuck = sin(PI * q); hopPitch = -0.12 * cos(PI * q); } }
    const dip = down * this.lieDrop() * k - roll * 0.02 + crouch;
    A.reset(); const wk = S.gait === 'walk' || S.gait === 'trot' ? walkK : 0; const wph = u0 * TAU; // v3 walk: the body bobs twice a cycle (each diagonal pair) and rolls toward the stance pair
    A.holder.position.set(S.x, floorH - dip - walkK * P.walkDip * k + rise + wk * 0.006 * P.H * (0.5 - 0.5 * cos(2 * wph)), S.z); A.holder.rotation.set((S.gait === 'canter' && walkK > 0.3 ? -0.06 * sin(TAU * cyc) : 0) + (isHop ? -hopPitch : 0) + wk * 0.012 * sin(2 * wph + 0.8), S.heading, roll * 1.35 + wk * (S.gait === 'trot' ? 0.03 : 0.045) * sin(wph), 'YXZ'); A.holder.scale.setScalar(k);
    A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    if (walkK > 0.01 && S.walk != null) { const ph = u0 * TAU; A.turn('Hips', 0, 0, sin(ph) * 0.025 * walkK); A.turn('Chest', 0, sin(ph) * 0.05 * walkK, 0); A.turn('Spine', 0.02 * sin(2 * ph) * walkK, 0, 0); if (S.gait === 'canter' || S.gait === 'pronk') A.turn('Spine', -0.1 * sin(ph + 1) * walkK, 0, 0); }
    // breathing (flank morph at the species rate) + chest lift
    const bw = breathWave(breathCycles(t, o.bpm || [[0, P.bpm]]), sd + 2) - 0.45; this.morph('breathe', clamp((bw + 0.45) * P.breathe * (1 + 0.3 * down))); A.turn('Chest', -0.004 * bw, 0, 0);
    // head: look (limited yaw / pitch), idle held drifts, the toss (neigh), the nibble dip
    let yaw = S.headYaw, pitch = S.headDip;
    if (S.look && yaw == null) { const hp = this.headPoint.lengthSq() > 1e-6 ? this.headPoint : A.pos(this.headBone); const d = S.look.clone().sub(hp).applyQuaternion(A.hq.clone().invert()); const raw = atan2(d.x, d.z); const back = 1 - clamp((abs(raw) - 1.7) / 1.1);
      yaw = clamp(raw, -P.yawMax, P.yawMax) * S.lookWeight * back; pitch = clamp(-atan2(d.y, hypot(d.x, d.z)) * 1.2, P.pitchMin, P.pitchMax) * S.lookWeight * back; }
    yaw = (yaw ?? 0) + held(t, sd, 3.1) * 0.06; pitch = (pitch ?? 0) + held(t, sd + 2, 3.7) * 0.03;
    const lift = clamp(S.lift), low = clamp(S.low), toss = clamp(S.toss);
    pitch += -0.3 * lift - 0.2 * low + down * 0.12 - toss * 0.5; yaw = clamp(yaw, -P.yawMax, P.yawMax);
    pitch = clamp(pitch, P.pitchMin - 0.15, S.headDip != null ? 1.2 : P.pitchMax + 0.2);
    const bob = (S.gait === 'walk' || S.gait === 'trot') && S.walk != null ? walkK * (S.gait === 'trot' ? 0.05 : 0.07) * sin(2 * u0 * TAU + 1.3) : 0; // head bob
    A.turn('Neck', pitch * 0.45 + bob * 0.6, yaw * 0.45, 0); A.turn('Head', pitch * 0.55 + bob * 0.4 - (isHop ? hopPitch * 0.5 : 0), yaw * 0.55, held(t, sd + 5, 4.1) * 0.04 + toss * 0.12 * sin(t * 18));
    this.stats.yaw = yaw; this.stats.pitch = pitch;
    // jaw: the sound (S.jaw 0..1, up to 0.45 rad), cud / nibble (S.chew), the cow's low
    const chew = clamp(S.chew ?? 0); const cy = 0.5 - 0.5 * cos(TAU * t / (kind === 'cow' || kind === 'calf' ? 1.0 : 0.45));
    A.turn('Jaw', max(clamp(S.jaw) * 0.45, chew * (kind === 'cow' ? 0.06 : 0.08) * cy, low * 0.2 * (0.6 + 0.4 * sin(t * PI / 1.4))), kind === 'cow' ? chew * 0.07 * sin(TAU * t + 1.0) : 0, 0);
    // ears: a relaxed droop that drifts + irregular flicks (and the stage's cues)
    const [ea, eb] = o.ear || P.ear; const fl = flick(t, sd * 3, ea, eb, 0.34, S.flickAt), fr = flick(t, sd * 3 + 7, ea, eb, 0.34, S.flickAt + 0.12);
    A.turn('EarL', held(t, sd + 9, 5) * 0.08 + fl * 0.35 * sin(t * 30), held(t, sd + 11, 6) * 0.1, -0.12 - fl * 0.4); A.turn('EarR', held(t, sd + 13, 5) * 0.08 + fr * 0.35 * sin(t * 30 + 1), held(t, sd + 15, 6) * 0.1, 0.12 + fr * 0.4);
    // tail: swish bouts (cow, calf, foal), wiggle (sheep), the piglet's coil that spins on the stage's cue (S.tail 0..1)
    const mode = o.tail || P.tail; let tz = held(t, sd + 17, 5) * 0.05, tx = 0, env = 0, f = 1.2;
    if (mode === 'swish') { const [s0, i0] = sched(t, sd + 70, 4, 13); const d = 1.3 + 0.9 * noise(i0, 3); const q = (t - s0) / d; env = q > 0 && q < 1 ? sin(PI * q) : 0; f = 1 + noise(i0, 9); tz += (noise(i0, 7) > 0.5 ? 1 : -1) * (0.3 + 0.2 * noise(i0, 5)) * env; tx = 0.1 * env; }
    else if (mode === 'coil') { env = clamp(S.tail ?? 0.15); f = 3.4 + 2 * (S.tail ?? 0); tx = 0.25; } // the curl stays, the wiggle runs on the cue
    else { const [s0] = sched(t, sd + 80, 6, 20); const q = (t - s0) / 1.2; env = q > 0 && q < 1 ? sin(PI * q) : 0; f = 3.2; tx = 0.15 * env; }
    for (let i = 1; i <= P.tails; i++) A.turn(`Tail${i}`, tx * (i === 1 ? 1 : 0.4) - down * 0.1, (i === 1 ? tz : 0) + env * 0.35 * sin(TAU * f * t - i * 0.8), 0);
    const shut = max(blinks(t, sd * 7 + 3), 1 - clamp(S.eyes ?? 1)); this.morph('blinkL', shut); this.morph('blinkR', shut);
    // legs: stance on the support, swing between touchdowns (world-anchored along the path), folded when lying
    A.holder.updateMatrixWorld(true); const beta = gait.beta; const stance = {};
    for (const [key, up, lo, can, hoof, front] of this.LEGS) {
      const L = this.leg[key]; const r = L.rest; const sx = (this.legSpread || 0) * (r.x >= 0 ? 1 : -1); const end = hoof || can; const ph = gait.ph[key] ?? 0;
      const standAt = () => { const w = V((r.x + sx) * k, 0, r.z * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); w.y = support(w.x, w.z) + L.sole * k; return w; };
      let target = standAt(); let lifted = 0;
      if (walkK > 1e-3 && this.path && S.walk != null) {
        const q = S.walk / C + ph; const n = floor(q); const x = q - n;
        const anchor = (c) => { const Q = this.path.atGait((c - ph) * C); const oo = V((r.x + sx) * k, 0, r.z * k + C * beta * 0.5).applyAxisAngle(Y, Q.heading); const w = V(Q.x + oo.x, 0, Q.z + oo.z); w.y = support(w.x, w.z) + L.sole * k; return w; };
        let wt; if (x < beta) wt = anchor(n); else { const qq = (x - beta) / (1 - beta); wt = anchor(n).lerp(anchor(n + 1), smooth(qq)); lifted = sin(PI * qq); if (S.gait === 'pronk') { const bt = standAt().add(V(0, 0, (front ? 0.03 : -0.05) * k * 1).applyQuaternion(yawQ)); wt.lerp(bt, Math.pow(sin(PI * qq), 0.55) * 0.92); } wt.y += lifted * 0.06 * P.H * 0.5 * gait.lift + (S.gait === 'pronk' || S.gait === 'canter' ? rise * 0.8 : 0) + (S.gait === 'pronk' ? tuck * (front ? 0.045 : 0.10) * P.H : 0); }
        target = target.lerp(wt, smooth(clamp(((S.speed || 0) - 0.01) / 0.2))); /* FIXA: the feet settle onto the stand marks over the slow tail of a stop (0.21 to 0.01 m/s), not in 0.03 m/s */
      }
      let knee = target.clone().add(L.knee.clone().multiplyScalar(k).applyQuaternion(yawQ));
      if (down > 0.01) { const sg = r.x >= 0 ? 1 : -1; const kl = V(r.x * k * 1.05 + sg * 0.01, 0, (r.z + (front ? 0.02 : 0.035)) * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); kl.y = support(kl.x, kl.z) + 0.034 * k; knee = knee.lerp(kl, down); }
      A.ik(up, lo, can, hoof ? knee : target, A.dir(0, 0, front ? -1 : 1).addScaledVector(Y, -0.15).normalize());
      if (hoof) { A.level(can, down * (front ? 1.45 : -1.45)); A.level(hoof, down * (front ? 1.2 : -1.2) - lifted * 0.4); } else A.level(can, down * (front ? 1.2 : -1.2) - lifted * 0.4);
      stance[key] = lifted < 1e-3 && down < 0.5;
    }
    A.holder.updateMatrixWorld(true);
    this.headPoint.copy(A.b[this.headBone].localToWorld(this.faceHead.clone())); this.nosePoint.copy(A.b[this.headBone].localToWorld(this.faceNose.clone()));
    this.petState = { lying: down, stance }; this.v2State = { lying: down };
    return this;
  }
  /** how far the belly drops when lying (model metres): about a quarter of the leg: measured from the rest hip height above the sole */
  lieDrop() { return (this._ld ??= max(0.02, (this.restPos.Hips?.y ?? 0.5) - (this.leg.FL ? this.leg.FL.sole : 0)) * 0.42); }
  hoofReport() { const S = this.state; const support = S.ground || (() => S.y || 0); const out = {}; for (const [key, , , can, hoof] of this.LEGS) { const p = this.A.pos(hoof || can); out[key] = +((p.y - this.leg[key].sole * this.k - support(p.x, p.z)) * 100).toFixed(2); } return out; }
}

/** the speed (m/s) of a path over a window, for the checks and the bound gate (<= 2 m/s) */
export function pathSpeed(path, a, b) { let m = 0; for (let t = a; t < b; t += 0.05) { const p = path.at(t), q = path.at(t + 0.05); m = max(m, hypot(q.x - p.x, q.z - p.z) / 0.05); } return m; }


// ------------------------------------------------------------------ Clover the wild bunny (PLAN.md 2.3 R8/R10, 2.4; the bunny never sings and never mouths)
/** marks (x, z, heading deg): the burrow opening BB (the mound's mouth, faces -20), the out-mark BR where it sits up */
export const BUNNY = { BB: [1.75, -6.82, -20], BR: [1.6, -6.3, -16] };
export const BUNNY_SIT_H = 0.25;
// visibility / state windows (song seconds): in the burrow except the nose peeks (0-3, the S3 peek 99.6-101.2) and out from 120.2 to the drag at 135.1-136.4
const PEEK = [[0.0, 3.2], [99.6, 101.2]]; const OUT = [119.6, 136.8];
const HIDE_AT = 136.6; // gone into the burrow
/** the hop table: legs [from, to, [[x, z], ...], { back?: true }]; heading is the route's unless back (it backs up facing the way it came out) */
const BLEGS = [
  [120.2, 121.7, [[1.68, -6.55], [BUNNY.BR[0], BUNNY.BR[1]]]], // out of the hole to BR in two small hops (the whole body and four paws clear by 121.6: SCENE-06)
  [135.1, 136.4, [[1.67, -6.55], [BUNNY.BB[0] - 0.02, BUNNY.BB[1] + 0.02]], { back: true }], // drags the bobble backwards into the burrow on "share" (R10)
];
const BFACES = [[0, -20], [120.2, -16], [121.7, -16]];
const HOP63 = { len: 0.22, air: 0.34, pause: [0.18, 0.5], height: 0.045 };
export function bunnyTable(end = 182, LEGS = BLEGS) {
  const dt = 1 / 60; const n = Math.ceil(end / dt) + 2; const T = { dt, x: new Float32Array(n), z: new Float32Array(n), h: new Float32Array(n), hy: new Float32Array(n), air: new Float32Array(n), mv: new Float32Array(n), back: new Uint8Array(n) };
  let at = [BUNNY.BB[0], BUNNY.BB[1]]; const hops = [];
  for (const [a, b, pts, o = {}] of LEGS) {
    const route = new Route([at, ...pts]); const nh = Math.max(1, Math.round(route.len / HOP63.len)); const dl = route.len / nh;
    const pause = nh > 1 ? clamp(((b - a) - nh * HOP63.air) / (nh - 1), HOP63.pause[0], 1.2) : 0; let t = a + (nh === 1 ? 0 : 0);
    for (let i = 0; i < nh; i++) { const p = i === 0 ? 0 : pause * (0.8 + 0.4 * noise(i, a)); t += p; hops.push({ t0: t, t1: t + HOP63.air, s0: i * dl, s1: (i + 1) * dl, route, back: !!o.back }); t += HOP63.air; }
    at = pts.at(-1);
  }
  let x = BUNNY.BB[0], z = BUNNY.BB[1]; let h = BUNNY.BB[2] * PI / 180, want = h, hi = 0;
  for (let i = 0; i < n; i++) {
    const t = i * dt; let hy = 0, air = 0, mv = 0, bk = 0; while (hi < hops.length && hops[hi].t1 < t) hi++;
    const H = hops[hi]; let moving = false;
    if (H && t >= H.t0 && t <= H.t1) { const u = (t - H.t0) / (H.t1 - H.t0); const p = H.route.at(lerp(H.s0, H.s1, u)); x = p[0]; z = p[1]; hy = HOP63.height * 4 * u * (1 - u); air = u; mv = 1; moving = true; bk = H.back ? 1 : 0; if (!H.back) { const w = H.route.heading(lerp(H.s0, H.s1, u), 0.2); if (w != null) want = w; } }
    else if (H) for (const hh of hops) if (t > hh.t1 && t < hh.t1 + 0.0) { x = hh.route.at(hh.s1)[0]; z = hh.route.at(hh.s1)[1]; }
    if (!moving) for (const [ft, deg] of BFACES) if (t >= ft) want = deg * PI / 180;
    const dh = wrapA(want - h); h += clamp(dh * dt / 0.18, -2.4 * dt, 2.4 * dt);
    T.x[i] = x; T.z[i] = z; T.h[i] = h; T.hy[i] = hy; T.air[i] = air; T.mv[i] = mv; T.back[i] = bk;
  }
  return T;
}
/** a named-bone placeholder rabbit for a GLB that is not there yet (the stage reports it; never dies on a missing file) */
function bunnyPlaceholder() {
  const root = new THREE.Group(); root.name = 'bunny63-placeholder'; const W = {};
  const mk = (name, parent, x, y, z) => { const b = new THREE.Bone(); b.name = name; W[name] = V(x, y, z); const pw = parent ? W[parent] : V(0, 0, 0); b.position.set(x - pw.x, y - pw.y, z - pw.z); (parent ? root.getObjectByName(parent) : root).add(b); return b; };
  const std = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
  const ell = (bone, r, p, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std(col)); m.scale.set(...r); m.position.copy(V(...p).sub(W[bone])); root.getObjectByName(bone).add(m); return m; };
  mk('Hips', null, 0, 0.09, -0.03); mk('Spine', 'Hips', 0, 0.11, 0.0); mk('Chest', 'Spine', 0, 0.12, 0.05); mk('Neck', 'Chest', 0, 0.16, 0.09); mk('Head', 'Neck', 0, 0.19, 0.115); mk('Jaw', 'Head', 0, 0.18, 0.15);
  for (const [s, sg] of [['L', 1], ['R', -1]]) { mk(`Ear${s}`, 'Head', sg * 0.022, 0.235, 0.105); mk(`Ear${s}2`, `Ear${s}`, sg * 0.024, 0.285, 0.1);
    mk(`FrontLeg${s}`, 'Chest', sg * 0.04, 0.085, 0.07); mk(`FrontLwr${s}`, `FrontLeg${s}`, sg * 0.04, 0.05, 0.08); mk(`FrontPaw${s}`, `FrontLwr${s}`, sg * 0.04, 0.02, 0.095);
    mk(`RearUpr${s}`, 'Hips', sg * 0.06, 0.085, -0.04); mk(`RearLwr${s}`, `RearUpr${s}`, sg * 0.06, 0.045, -0.05); mk(`RearPaw${s}`, `RearLwr${s}`, sg * 0.06, 0.02, -0.01); }
  mk('Tail', 'Hips', 0, 0.1, -0.1);
  ell('Hips', [0.07, 0.075, 0.1], [0, 0.1, -0.02], '#a89a86'); ell('Head', [0.055, 0.055, 0.06], [0, 0.2, 0.125], '#a89a86'); ell('Tail', [0.03, 0.03, 0.03], [0, 0.1, -0.12], '#ffffff');
  for (const s of ['L', 'R']) ell(`Ear${s}`, [0.015, 0.06, 0.008], [(s === 'L' ? 1 : -1) * 0.023, 0.26, 0.103], '#8d806d');
  return root;
}
export class Bunny63 {
  /** load(rel) -> Promise<scene>; the GLB episode-63-cast/bunny63, else the placeholder (.placeholder) */
  static async create(load, file = 'episode-63-cast/bunny63') { let scene = null, ph = false; try { scene = await load(file); } catch { scene = null; } if (!scene) { scene = bunnyPlaceholder(); ph = true; } const A = new Actor(scene, 'clover'); const b = new Bunny63(A); b.placeholder = ph; return b; }
  constructor(A) { for (const [alias, bone] of Object.entries({ FrontLegL: 'FrontUpL', FrontLegR: 'FrontUpR', FrontLwrL: 'FrontLoL', FrontLwrR: 'FrontLoR', FrontPawL: 'FrontCanL', FrontPawR: 'FrontCanR', RearUprL: 'RearThighL', RearUprR: 'RearThighR', RearLwrL: 'RearShinL', RearLwrR: 'RearShinR', RearPawL: 'RearCanL', RearPawR: 'RearCanR', Tail: 'Tail1' })) if (A.b[bone] && !A.b[alias]) { A.b[alias] = A.b[bone]; A.restPos[alias] = A.restPos[bone]; A.restQ[alias] = A.restQ[bone]; } /* the GLB's beast bone names -> the pet rig's (posePet) */
    this.A = A; this.group = A.holder; this.holder = A.holder; this.kind = 'bunny'; this.id = 'clover'; this.table = bunnyTable(); this.state = {}; this._head = V(); this._nose = V(); this._back = V(); this.hat = null; this.group.visible = false; this.path = null; }
  _at(t) { const T = this.table; const f = clamp(t / T.dt, 0, T.x.length - 1.001); const i = floor(f); return [i, f - i]; }
  where(t) { const [i, k] = this._at(t); const T = this.table; return { x: lerp(T.x[i], T.x[i + 1], k), z: lerp(T.z[i], T.z[i + 1], k), heading: T.h[i] + wrapA(T.h[i + 1] - T.h[i]) * k, hop: lerp(T.hy[i], T.hy[i + 1], k), air: lerp(T.air[i], T.air[i + 1], k), mv: lerp(T.mv[i], T.mv[i + 1], k), back: T.back[i] }; }
  /** visible windows: nose peeks (the body stays inside the mound: only the head clears the mouth) and the out stretch */
  peekAt(t) { return PEEK.reduce((m, [a, b]) => max(m, win(t, a, b, 0.4, 0.5)), 0); }
  outAt(t) { return t >= OUT[0] && t < HIDE_AT; }
  /** pose at t. ctx: { ground, support, look: { p, w } | null } */
  pose(t, ctx) {
    const A = this.A; const w = this.where(t); const peek = this.peekAt(t); const out = this.outAt(t);
    this.group.visible = out || peek > 0.02; // (the pose is still computed hidden: the bobble in its mouth follows it into the burrow)
    const sitUp = out ? win(t, 122.2, 123.9, 0.5, 0.6) : 0; // sits up and twitches its nose on "bunny" (122.8)
    const hop = out ? w.hop : 0; const support = (x, z) => ctx.support(x, z) + hop; let X = w.x, Z = w.z, hd = w.heading;
    // the peek: the body stays in the mound behind the opening (set into the mound by 0.17 m along its axis), the head just out; no hop
    if (!out) { const d = V(sin(BUNNY.BB[2] * D2R), 0, cos(BUNNY.BB[2] * D2R)); X = BUNNY.BB[0] - d.x * (0.2 - 0.15 * peek); Z = BUNNY.BB[1] - d.z * (0.2 - 0.15 * peek); hd = BUNNY.BB[2] * D2R; }
    const mv = out ? w.mv : 0; const S = { kind: 'cat', x: X, z: Z, heading: hd, sit: (1 - 0.3 * mv) * (1 - 0.15 * sitUp), lie: 0, curl: 0, look: ctx.look?.p || null, lookW: ctx.look?.w || 0, sniff: ctx.sniff || 0, wag: 0, flick: -99, eyes: 1, bpm: [[0, 50]], yawn: 0, support, headDown: ctx.headDown || 0, walk: null, y: out ? undefined : 0.11 };
    posePet(A, S, t, ctx.ground, BUNNY_SIT_H, 11);
    if (w.air > 0 && w.air < 1 && out) { A.turn('Spine', (0.5 - w.air) * 0.26 * w.mv * (w.back ? -1 : 1), 0, 0); A.turn('Hips', (w.air - 0.5) * 0.12, 0, 0); }
    if (sitUp > 0.01) { A.turn('Spine', -0.45 * sitUp, 0, 0); A.turn('Chest', -0.35 * sitUp, 0, 0); A.turn('Neck', 0.1 * sitUp, 0, 0); for (const s of ['L', 'R']) { A.turn(`FrontLeg${s}`, -0.7 * sitUp, 0, 0); A.turn(`FrontLwr${s}`, 0.9 * sitUp, 0, 0); } }
    const alert = clamp((ctx.look?.w ?? 0.4) + 0.3 * w.mv + 0.2 * sitUp + 0.4 * peek);
    for (const [s, sg] of [['L', 1], ['R', -1]]) { A.turn(`Ear${s}`, 0.05 - alert * 0.12, 0, sg * (0.05 + 0.1 * (1 - alert))); A.turn(`Ear${s}2`, sin(TAU * 0.9 * t + (sg > 0 ? 0 : 2)) * 0.03, 0, 0); }
    // nose twitch bursts (the bunny never mouths: the nose and the jaw closed); cued on "bunny" 122.8, the sniff of the hat 134.2
    let nb = 0; for (const c of [122.8, 134.2, 100.2, 1.6]) { const f = t - c; if (f >= 0 && f < 0.6) nb = max(nb, sin(PI * f / 0.6) * (0.5 + 0.5 * sin(TAU * 7 * f))); }
    if (nb > 0.01) { if (A.b.Nose) { A.turn('Nose', -0.18 * nb, 0, 0); } else A.turn('Head', -0.03 * nb, 0, 0); }
    // the drag: the head dips to the bobble (the mouth on it) while it backs into the burrow
    const drag = win(t, 134.9, 136.5, 0.2, 0.2); if (drag > 0.01) { A.turn('Neck', 0.35 * drag, 0, 0); A.turn('Head', 0.3 * drag, 0, 0); A.turn('Jaw', 0.12 * drag, 0, 0); }
    A.holder.updateMatrixWorld(true);
    this._head = A.b.Head.getWorldPosition(V()); this._nose = A.b.Nose ? A.b.Nose.getWorldPosition(V()) : this._head.clone().add(V(0, -0.01, 0.06).applyQuaternion(A.b.Head.getWorldQuaternion(new THREE.Quaternion())));
    this._back = A.b.Spine.getWorldPosition(V()).add(V(0, 0.045, 0)); this.state = { ...w, sitUp, peek, out, drag };
    return this.state;
  }
  headPoint() { return this._head.clone().add(V(0, 0.03, 0)); }
  nosePoint() { return this._nose.clone(); }
  /** the mouth point the bobble is gripped at (a little below and ahead of the nose, on the ground while it drags) */
  mouthPoint() { const q = this.A.b.Head.getWorldQuaternion(new THREE.Quaternion()); return this._nose.clone().add(V(0, -0.02, 0.02).applyQuaternion(q)); }
  backPoint() { return this._back.clone(); }
  pawPoints() { const o = {}; for (const n of ['FrontPawL', 'FrontPawR', 'RearPawL', 'RearPawR']) if (this.A.b[n]) o[n] = this.A.pos(n); return o; }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------
// The white flock, one thing at a time (FEEDBACK-1, SHEEP): Cotton and Daisy at the far meadow edge (x 6-10.5, z -11..-7, behind and beside the action,
// never between the camera and a face). Cotton: grazes (verse 1), strolls to the next patch (the wool lines), grazes, comes back (hats verse), then lies
// down for a rest in verse 3. Daisy: hops about (verse 2, bouncy trot), grazes through the break, yawns at dusk (verse 4) and lies down asleep for the outro.
const _cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const _sm = (x) => { x = _cl(x); return x * x * (3 - 2 * x); };
const _win = (t, a, b, ei = 0.6, eo = 0.6) => _sm((t - a) / ei) * (1 - _sm((t - b) / eo));
const _wins = (t, L, ei, eo) => L.reduce((m, [a, b]) => Math.max(m, _win(t, a, b, ei, eo)), 0);
export const FLOCK63 = [
  [0, 'Cotton', [6.2, -7.0, -130], [[24.6, 28.8, [[5.4, -6.2]]], [56.0, 60.2, [[6.2, -7.0]]], [104.8, 108.6, [[5.6, -7.8]]]]],
  [1, 'Daisy', [7.6, -5.6, -100], [[41.0, 44.2, [[8.4, -5.0], [8.9, -5.7]]], [44.2, 47.6, [[8.3, -6.3], [7.6, -5.6]]]]],
];
export const FLOCK63_STATE = [
  (t) => { const rest = _win(t, 110.5, 135.0, 1.6, 1.8); const moving = _wins(t, [[24.6, 28.8], [56.0, 60.2], [104.8, 108.6]], 0.1, 0.1);
    return { graze: _wins(t, [[7.2, 24.0], [29.4, 38.5], [60.8, 70.5], [72, 103]], 0.8, 0.8) * (1 - rest) * (1 - moving), rest, jaw: 0, lift: 0, eyes: 1 - 0.9 * rest * 0.6, dip: 0 }; },
  (t) => { const hop = _win(t, 41.0, 47.6, 0.3, 0.4); const rest = _win(t, 158.5, 179.6, 1.6, 2.0); const yawn = _win(t, 148.0, 151.4, 0.6, 0.6);
    return { trot: hop > 0.3, hop, graze: _wins(t, [[7.2, 39], [49, 66], [72, 140], [153, 157]], 0.8, 0.8) * (1 - rest) * (1 - hop) * (1 - yawn), rest, jaw: yawn * (0.55 + 0.35 * Math.sin((t - 148) * 2.2)), lift: yawn * 0.6 + hop * 0.15,
      eyes: 1 - 0.85 * yawn - 0.7 * rest, dip: 0 }; },
];
