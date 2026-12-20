// Episode 62 "Old MacDonald Had a Farm": the animals, all pure functions of song time (PLAN.md "MOVEMENT REQUIREMENTS", PLAN-B 2.7 animal gates).
//   Beast62 : ONE generic skinned quadruped driver (a generalisation of Manger61Beasts.Beast61, which stays as delivered) for Daisy (cow61), Buttercup
//             (calf), Snowy (ewe), Puff and Cloud (lamb61), Rosie and Dot (piglet), Ginger and Pebble (foal). Hooves are put on the shared ground by two-bone
//             IK on every weight-bearing frame, the heading is rate limited (Path62), idles are irregular (seeded), breathing runs at species rates.
//             Gaits: walk, trot (diagonal pairs, duty 0.45), CANTER (three beats, suspension), PRONK (the lambs' four-feet spring), pig trot, lie / stand,
//             roll on the side (piglets), head toss, jaw open on the animal's own sound syllables (Farm62Face.SOUNDS).
//   Duck62  : the biped bird (mama and 3 ducklings): waddle on the shared ground (ramp too), swim glide with a bob, flap, bill (upper / lower) on the quack.
//   Dog62   : Biscuit and Patch on Manger61Pets.posePet (imported unchanged: diagonal trot, sit, lie, sniff, wag, breathing) plus the farm extras: play-bow,
//             bound (<= 2 m/s), spin, shake, hop back, lie on the ball.
// BONE NAMES: the ep 61 convention (beasts61.py / beasts62.py: Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL/R, Tail1.., Front/Rear Up|Lo|Can|Hoof L/R and
// the pet convention FrontLeg/FrontLwr/FrontPaw, RearUpr/RearLwr/RearPaw) are both accepted; the bird's bones are looked up by alias lists (ALIAS) so
// chars/CAST.md names can be added in one place. Face and bill points are MEASURED from the skinned meshes at create (no hand-typed model numbers).
// EVERY gait here is untested in the Lab; v1 is its first review (PLAN-B 2.9 item 4).
import * as THREE from 'three';
import { Animal62, farmSpeciesOf } from './Farm62Animal.js';
import { Actor } from './Roof45Rig.js';
import { posePet, breathCycles, breathWave, sched, petLook } from './Manger61Pets.js';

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
const Y = V(0, 1, 0), X = V(1, 0, 0);
export { petLook, breathCycles, breathWave };
function flick(t, seed, a, b, dur, cue = -99) { const [s] = sched(t, seed, a, b); let v = 0; for (const c of [s, cue]) { const f = t - c; if (f >= 0 && f < dur) v = max(v, sin(PI * f / dur)); } return v; }

// ------------------------------------------------------------------ path: polylines at fixed windows, speed trapezoid, rate-limited heading
/** legs: [[t0, t1, [[x, z], ...], { ease: 'mj' | 'trap' }?]] in time order. start [x, z, headingDeg]; faces [[t, deg]] when still. Sampled at 60 Hz.
 *  PetPath's twin with a trapezoid speed profile option (accelerate 22 %, cruise, brake 28 %): a foal at 3 m/s cruise needs no 1.9x min-jerk peak. */
export class Path62 {
  constructor(start, legs, faces = [], { end = 210, turnRate = 1.6, tau = 0.22, turnR = 0.12, posFn = null } = {}) {
    this.posFn = posFn; this.start = start; this.faces = faces; let x = start[0], z = start[1]; let done = 0;
    this.legs = legs.map(([a, b, pts, o = {}]) => { const P = [[x, z], ...pts]; const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = { a, b, P, s, len: s.at(-1), before: done, ease: o.ease || 'mj' }; done += L.len; [x, z] = P.at(-1); return L; });
    const dt = 1 / 60; const n = Math.ceil(end / dt) + 2; this.dt = dt; this.T = { x: new Float32Array(n), z: new Float32Array(n), h: new Float32Array(n), g: new Float32Array(n), d: new Float32Array(n) };
    let h = start[2] * PI / 180, g = 0, dd = 0, px = null, pz = null, want = h;
    for (let i = 0; i < n; i++) { const t = i * dt; const p = this.pos(t); let moving = false;
      if (px != null) { const d = hypot(p[0] - px, p[1] - pz); if (d > 0.0004 * 60 * dt) { want = atan2(p[0] - px, p[1] - pz); moving = true; } g += d; dd += d; }
      if (!moving) for (const [ft, deg] of faces) if (t > ft) want = deg * PI / 180;
      const dh = wrapA(want - h); const step = clamp(dh * dt / tau, -turnRate * dt, turnRate * dt); h += step; g += abs(step) * turnR;
      this.T.x[i] = p[0]; this.T.z[i] = p[1]; this.T.h[i] = h; this.T.g[i] = g; this.T.d[i] = dd; px = p[0]; pz = p[1]; }
  }
  /** fraction of the leg covered at u (0..1) for the leg's ease */
  static prof(u, ease) { if (ease !== 'trap') return mj(u); const a = 0.22, d = 0.28; const v = 1 / (1 - 0.5 * a - 0.5 * d); const x = clamp(u);
    if (x < a) return 0.5 * v * x * x / a; if (x < 1 - d) return 0.5 * v * a + v * (x - a); const r = (1 - x) / d; return 1 - 0.5 * v * d * r * r; }
  pos(t) {
    if (this.posFn) return this.posFn(t);
    let p = [this.start[0], this.start[1]];
    for (const L of this.legs) { if (t < L.a) break; const u = Path62.prof((t - L.a) / (L.b - L.a), L.ease); const s = u * L.len; let i = 1; while (i < L.P.length - 1 && L.s[i] < s) i++; const q = (s - L.s[i - 1]) / max(1e-6, L.s[i] - L.s[i - 1]); p = [lerp(L.P[i - 1][0], L.P[i][0], q), lerp(L.P[i - 1][1], L.P[i][1], q)]; }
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
  /** position / heading at a TRAVELLED distance d (m along the path, turning in place not counted): the single-file followers' trail */
  atDist(d) {
    const G = this.T.d; let lo = 0, hi = G.length - 1; if (d <= G[0]) return { x: this.T.x[0], z: this.T.z[0], heading: this.T.h[0] }; if (d >= G[hi]) return { x: this.T.x[hi], z: this.T.z[hi], heading: this.T.h[hi] };
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (G[m] < d) lo = m; else hi = m; }
    const f = (d - G[lo]) / max(1e-9, G[hi] - G[lo]); return { x: lerp(this.T.x[lo], this.T.x[hi], f), z: lerp(this.T.z[lo], this.T.z[hi], f), heading: this.T.h[lo] + wrapA(this.T.h[hi] - this.T.h[lo]) * f };
  }
  distAt(t) { const [i, f] = this._i(t); return this.T.d[i] + (this.T.d[i + 1] - this.T.d[i]) * f; }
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
  cow:   { file: 'episode-62-cast/cow61',   H: 1.21,  yawMax: 0.9, pitchMin: -0.45, pitchMax: 0.5, tails: 4, stride: { walk: 0.9 }, walkDip: 0.03, breathe: 0.2, bpm: 29, seed: 5, tail: 'swish', ear: [4, 12] },
  calf:  { file: 'episode-62-cast/calf62_v3',  H: 0.95,  yawMax: 0.95, pitchMin: -0.5, pitchMax: 0.55, tails: 4, stride: { walk: 0.62, trot: 0.95 }, walkDip: 0.025, breathe: 0.2, bpm: 32, seed: 6, tail: 'swish', ear: [3, 9] },
  ewe:   { file: 'episode-62-cast/ewe62_v3',   H: 0.85,  yawMax: 1.0, pitchMin: -0.5, pitchMax: 0.6, tails: 2, stride: { walk: 0.5, trot: 0.8 }, walkDip: 0.02, breathe: 0.2, bpm: 24, seed: 7, tail: 'wiggle', ear: [4, 10] },
  lamb:  { file: 'episode-62-cast/lamb62_v3',  H: 0.449, yawMax: 1.0, pitchMin: -0.5, pitchMax: 0.6, tails: 2, stride: { walk: 0.22, trot: 0.36, pronk: 0.5 }, walkDip: 0.02, breathe: 0.2, bpm: 30, seed: 3, tail: 'wiggle', ear: [3, 9], hop: 0.4 },
  pig:   { file: 'episode-62-cast/piglet_rosie62_v2', H: 0.42, yawMax: 0.9, pitchMin: -0.55, pitchMax: 0.5, tails: 4, stride: { walk: 0.2, trot: 0.34 }, walkDip: 0.012, breathe: 0.25, bpm: 40, seed: 9, tail: 'coil', ear: [3, 8], hop: 0.05 },
  foal:  { file: 'episode-62-cast/foal_ginger62_v3',  H: 1.1,   yawMax: 1.0, pitchMin: -0.7, pitchMax: 0.55, tails: 4, stride: { walk: 0.95, trot: 1.5, canter: 2.5 }, walkDip: 0.03, breathe: 0.18, bpm: 20, seed: 11, tail: 'swish', ear: [3, 9], hop: 0.07 },
};
const PAIR = { FL: 0, RR: 0, FR: 0.5, RL: 0.5 };
const GAITS = {
  walk: { beta: 0.66, ph: { RL: 0, FL: 0.75, RR: 0.5, FR: 0.25 }, lift: 0.6, hop: 0 }, // four-beat lateral sequence: hind left, fore left, hind right, fore right
  trot: { beta: 0.5, ph: PAIR, lift: 1.0, hop: 0.012 },
  canter: { beta: 0.36, ph: { RL: 0, RR: 0.67, FL: 0.67, FR: 0.34 }, lift: 1.0, hop: 1 },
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

export class Beast62 {
  /** load(rel) -> Promise<scene>; kind: a SPECIES key; opts { name, coat? ('Rosie' | 'Dot' | 'Ginger' | 'Pebble' | 'Cloud'), H? } */
  static async create(kind, load, opts = {}) {
    if (kind !== 'duck' && farmSpeciesOf(opts.name, kind)) return Animal62.create(kind, load, opts); // v4 (user): every farm animal is built and posed like the Jingle Bells horse
    opts = { ...opts, file: opts.file || SPECIES[kind].file }; const scene = await load(opts.file); const b = new Beast62(kind, scene, opts);
    // mud layers (piglet_*_mud62_v2.glb: m_mud_legs, m_mud_roll skinned on the same skeleton): rebound to this skeleton, faded in with state.mud (legs from 0, roll from 0.35)
    const mf = opts.mud || (kind === 'pig' ? (opts.file || '').replace('piglet_', 'piglet_').replace(/piglet_(\w+?)62_v2/, 'piglet_$1_mud62_v2') : null);
    if (mf) { try { const ms = await load(mf); const skel = []; scene.traverse((o) => { if (o.isSkinnedMesh && !skel.length) skel.push(o); }); b.mudMeshes = [];
      const found = []; ms.traverse((o) => { if (o.isSkinnedMesh) found.push(o); }); found.forEach((o) => { if (skel[0]) { o.material = [].concat(o.material)[0].clone(); o.material.transparent = true; o.material.opacity = 0; o.material.depthWrite = false; o.visible = false; o.frustumCulled = false; skel[0].parent.add(o); o.bind(skel[0].skeleton, skel[0].bindMatrix); b.mudMeshes.push(o); } }); } catch (e) { b.mudError = String(e); } }
    return b;
  }
  constructor(kind, scene, opts = {}) {
    this.kind = kind; this.v62 = true; this.v2ears = /_v[23]$/.test(opts.file || ''); this.P = { ...SPECIES[kind], ...(opts.H ? { H: opts.H } : {}) }; this.name = opts.name || kind;
    const A = new Actor(scene, `farm62-${this.name}`); this.A = A; this.k = this.P.H / max(0.05, A.H);
    this.group = A.holder; this.holder = A.holder; this.b = A.b; this.morphs = A.morphs; this.restPos = A.restPos; this.restQ = A.restQ;
    for (const [alias, bone] of Object.entries({ FrontPawL: 'FrontHoofL', FrontPawR: 'FrontHoofR', RearPawL: 'RearHoofL', RearPawR: 'RearHoofR' })) if (A.b[bone] && !A.b[alias]) { A.b[alias] = A.b[bone]; A.restPos[alias] = A.restPos[bone]; A.restQ[alias] = A.restQ[bone]; }
    for (const m of A.morphs) { const D = m.morphTargetDictionary; if ('blinkL' in D) { D.eyeBlinkLeft = D.blinkL; D.eyeBlinkRight = D.blinkR; } m.morphTargetInfluences.fill(0); }
    scene.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
    A.holder.updateMatrixWorld(true);
    this.four = !!A.b.FrontCanL; const LEGS = this.four ? LEGS4 : LEGS3; this.LEGS = LEGS.filter((L) => A.b[L[1]] && A.b[L[2]] && A.b[L[3]]);
    this.leg = {}; for (const [key, up, lo, can, hoof] of this.LEGS) { const end = hoof || can; const E = A.restPos[end], C = A.restPos[can]; this.leg[key] = { sole: E.y, knee: C.clone().sub(E), rest: E.clone() }; }
    this.headBone = A.b.Head ? 'Head' : 'Neck'; const f = faceLocal(A, this.headBone, V(0, 0, 1), A.b.Jaw ? 'Jaw' : null); this.faceHead = f.head; this.faceNose = f.nose;
    this.state = { x: 0, z: 0, y: 0, heading: 0, speed: 0, walk: null, gait: 'walk', ground: null, look: null, lookWeight: 1, headDip: null, lift: 0, low: 0, chew: 0, eyes: 1, flickAt: -99, rest: 0, roll: 0, jaw: 0, toss: 0, hop: 0, tail: null, restB: null, air: 0, jump: 0, nose: null, noseW: 0, mud: 0, rock: 0, tailSpin: 0, scratch: 0, scratchSide: 1, snuffle: 0, shake: 0, butt: 0, buck: 0 };
    this.headPoint = V(); this.nosePoint = V(); this.path = null; this.seed = this.P.seed + (opts.seedOff || 0); this.stats = {};
    this.bounds = { radius: 0.9 * this.P.H, halfLength: 0.6 * this.P.H, halfWidth: 0.25 * this.P.H };
    this.pose62(0, {});
  }
  setState(s) { Object.assign(this.state, s); return this; }
  pos(name) { return this.A.pos(name); }
  pose(t) { return this.pose62(t, {}); }
  morph(name, v) { for (const m of this.morphs) { const D = m.morphTargetDictionary; if (name in D) m.morphTargetInfluences[D[name]] = clamp(v); } }
  /** o: { bpm (keys), ear: [a, b], tail } */
  pose62(t, o = {}) {
    const S = this.state, A = this.A, P = this.P, k = this.k, kind = this.kind, sd = this.seed;
    const support = S.ground || (() => S.y || 0); const downF = smooth(clamp(S.rest)); const downB = S.restB != null ? smooth(clamp(S.restB)) : downF; const down = (downF + downB) / 2; const roll = smooth(clamp(S.roll)); const buck = clamp(S.buck || 0);
    const gait = GAITS[S.gait] || GAITS.walk; const C = (P.stride[S.gait] || P.stride.walk) * k; const walkK = clamp(((S.speed || 0) - 0.03) / 0.05); /* below 0.03 m/s every hoof is planted (the gate's definition of standing) */
    const yawQ = new THREE.Quaternion().setFromAxisAngle(Y, S.heading);
    // root: on the lowest support under the four feet when standing (a hoof on the up-slope of the hill never hovers the others)
    let floorH = support(S.x, S.z);
    if (down < 1) { let m = Infinity; for (const [key] of this.LEGS) { const r = this.leg[key].rest; const w = V(r.x * k, 0, r.z * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); m = min(m, support(w.x, w.z)); } if (Number.isFinite(m)) floorH = lerp(m, floorH, smooth(down)); }
    // the body follows the visible ground: mean of the supports under the four feet, pitch / roll from the slope (a ewe on the hill no longer sinks its uphill end)
    let slP = 0, slR = 0; { const hl = P.H * 0.55, hw = P.H * 0.2; const sp = (a, b) => { const w = V(a, 0, b).applyQuaternion(yawQ); return support(S.x + w.x, S.z + w.z); }; const hf = sp(0, hl), hb = sp(0, -hl), hL = sp(hw, 0), hR = sp(-hw, 0); slP = clamp(atan2(hf - hb, 2 * hl), -0.45, 0.45); slR = clamp(atan2(hL - hR, 2 * hw), -0.3, 0.3); floorH = lerp(floorH, (hf + hb + hL + hR) / 4, 0.6 * (1 - 0)); }
    // gait phase u (cycles) and the body's rise in flight
    const u0 = S.walk != null && walkK > 0.05 ? S.walk / C : 0; const cyc = u0 - floor(u0);
    const hopK = (P.hop || 0) * (S.hop ?? 1); let rise = 0;
    if (walkK > 0.3 && hopK) { if (S.gait === 'pronk') { const q = clamp((cyc - gait.beta) / (1 - gait.beta)); rise = hopK * P.H * sin(PI * q); } else if (S.gait === 'canter') rise = hopK * P.H * 0.5 * (1 - cos(TAU * cyc)); else if (S.gait === 'trot') rise = hopK * P.H * 0.3 * 0.5 * (1 - cos(2 * TAU * cyc)); }
    const dip = down * this.lieDrop() * k - roll * 0.02;
    A.reset(); A.holder.position.set(S.x, floorH - dip - walkK * P.walkDip * k + rise + (S.air || 0) + (S.jump || 0), S.z); A.holder.rotation.set((S.gait === 'canter' && walkK > 0.3 ? -0.06 * sin(TAU * cyc) : 0) - slP + (downF - downB) * 0.22 + buck * 0.14, S.heading, slR + roll * 1.35 + clamp(S.rock || 0) * 0.28 * sin(t * 5.2), 'YXZ'); A.holder.scale.setScalar(k);
    A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    if (walkK > 0.01 && S.walk != null) { const ph = u0 * TAU; A.turn('Hips', 0, 0, sin(ph) * 0.025 * walkK); A.turn('Chest', 0, sin(ph) * 0.02 * walkK, 0); if (S.gait === 'canter' || S.gait === 'pronk') A.turn('Spine', -0.1 * sin(ph + 1) * walkK, 0, 0); }
    // breathing (flank morph at the species rate) + chest lift
    const bw = breathWave(breathCycles(t, o.bpm || [[0, P.bpm]]), sd + 2) - 0.45; const hold = (kind === 'ewe' || kind === 'lamb') && t >= 102.9 && t <= 105.6; /* clipping self-test window: morph influences exactly 0 */ this.morph('breathe', hold ? 0 : clamp((bw + 0.45) * P.breathe * (1 + 0.3 * down))); A.turn('Chest', -0.004 * bw, 0, 0);
    // head: look (limited yaw / pitch), idle held drifts, the toss (neigh), the nibble dip
    let yaw = S.headYaw, pitch = S.headDip;
    if (S.look && yaw == null) { const hp = A.b[this.headBone].localToWorld(this.faceHead.clone()); /* this frame's rest-pose head (the old code read last frame's posed head: history-dependent, which the clipping self-test saw as a 2 cm skinning difference on moving animals) */ const d = S.look.clone().sub(hp).applyQuaternion(A.hq.clone().invert()); const raw = atan2(d.x, d.z); const back = 1 - clamp((abs(raw) - 1.7) / 1.1);
      yaw = clamp(raw, -P.yawMax, P.yawMax) * S.lookWeight * back; pitch = clamp(-atan2(d.y, hypot(d.x, d.z)) * 1.2, P.pitchMin, P.pitchMax) * S.lookWeight * back; }
    yaw = (yaw ?? 0) + held(t, sd, 3.1) * 0.06; pitch = (pitch ?? 0) + held(t, sd + 2, 3.7) * 0.03;
    const lift = clamp(S.lift), low = clamp(S.low), toss = clamp(S.toss);
    if (walkK > 0.05 && S.walk != null) pitch += walkK * ({ walk: 0.05, trot: 0.02, canter: 0.08 }[S.gait] || 0) * sin(TAU * (S.gait === 'canter' ? u0 : S.gait === 'walk' ? u0 : u0 * 2) + 0.8); // the head nods with the stride (once a stride at the walk and canter)
    pitch += -0.3 * lift - 0.2 * low + down * 0.12 - toss * 0.5 + clamp(S.butt || 0) * 0.38 + clamp(S.scratch || 0) * 0.25 + clamp(S.snuffle || 0) * 0.06 * sin(t * 11); yaw += clamp(S.scratch || 0) * (S.scratchSide || 1) * (0.8 + 0.12 * sin(t * 5.5)) + clamp(S.snuffle || 0) * 0.12 * sin(t * 5.3); yaw = clamp(yaw, -P.yawMax, P.yawMax);
    pitch = clamp(pitch, P.pitchMin - 0.15, S.headDip != null ? 1.2 : P.pitchMax + 0.2);
    A.turn('Neck', pitch * 0.45, yaw * 0.45, 0); A.turn('Head', pitch * 0.55, yaw * 0.55, held(t, sd + 5, 4.1) * 0.04 + toss * 0.12 * sin(t * 18) + (this.v2ears ? 0.05 * (flick(t, sd * 3, P.ear[0], P.ear[1], 0.34, S.flickAt) * sin(t * 30) - flick(t, sd * 3 + 7, P.ear[0], P.ear[1], 0.34, S.flickAt + 0.12) * sin(t * 30 + 1)) : 0));
    this.stats.yaw = yaw; this.stats.pitch = pitch;
    // reach: the muzzle to a world point (Daisy's bunch, Teo's leaf, Nico's hand, the rail): two corrective passes about the neck base
    if (S.nose && S.noseW > 0.01) { const w = clamp(S.noseW); const el = (v) => atan2(v.y, hypot(v.x, v.z)); const inv = A.hq.clone().invert();
      for (let it = 0; it < 2; it++) { A.holder.updateMatrixWorld(true); const np = A.b[this.headBone].localToWorld(this.faceNose.clone()); const nk = A.pos('Neck'); const n = np.sub(nk).applyQuaternion(inv), tg = S.nose.clone().sub(nk).applyQuaternion(inv);
        const dy = clamp(wrapA(atan2(tg.x, tg.z) - atan2(n.x, n.z)), -0.7, 0.7), dp = clamp(-(el(tg) - el(n)), -0.7, 0.7); A.turn('Neck', dp * 0.5 * w, dy * 0.5 * w, 0); A.turn('Head', dp * 0.5 * w, dy * 0.5 * w, 0); } }
    this.mudK = clamp(S.mud || 0); this.morph('mud', this.mudK); if (this.mudMeshes) for (const m of this.mudMeshes) { const roll = m.name.includes('roll'); const k2 = roll ? clamp((this.mudK - 0.35) / 0.65) : clamp(this.mudK / 0.5); m.visible = k2 > 0.01; m.material.opacity = smooth(k2); }
    // jaw: the sound (S.jaw 0..1, up to 0.45 rad), cud / nibble (S.chew), the cow's low
    const chew = clamp(S.chew ?? 0); const cy = 0.5 - 0.5 * cos(TAU * t / (kind === 'cow' || kind === 'calf' ? 1 / 1.1 : 0.45));
    A.turn('Jaw', max(clamp(S.jaw) * 0.45, chew * (kind === 'cow' ? 0.06 : 0.08) * cy, low * 0.2 * (0.6 + 0.4 * sin(t * PI / 1.4))), kind === 'cow' ? chew * 0.07 * sin(TAU * t + 1.0) : 0, 0);
    // ears: a relaxed droop that drifts + irregular flicks (and the stage's cues)
    const [ea, eb] = o.ear || P.ear; const fl = flick(t, sd * 3, ea, eb, 0.34, S.flickAt), fr = flick(t, sd * 3 + 7, ea, eb, 0.34, S.flickAt + 0.12);
    const shk = clamp(S.shake || 0), shw = sin(t * TAU * 7.5) * shk; A.turn('Spine', 0, 0.2 * shw, 0); A.turn('Chest', 0, -0.26 * shw, 0); A.turn('Hips', 0, 0.16 * shw, 0); A.turn('EarL', held(t, sd + 9, 5) * 0.08 + fl * 0.35 * sin(t * 30) + shk * 0.5 * sin(t * 41), held(t, sd + 11, 6) * 0.1, -0.12 - fl * 0.4); A.turn('EarR', held(t, sd + 13, 5) * 0.08 + fr * 0.35 * sin(t * 30 + 1) - shk * 0.5 * sin(t * 41), held(t, sd + 15, 6) * 0.1, 0.12 + fr * 0.4);
    // tail: swish bouts (cow, calf, foal), wiggle (sheep), the piglet's coil that spins on the stage's cue (S.tail 0..1)
    const mode = o.tail || P.tail; let tz = held(t, sd + 17, 5) * 0.05, tx = 0, env = 0, f = 1.2;
    if (mode === 'swish') { const [s0, i0] = sched(t, sd + 70, 4, 13); const d = 1.3 + 0.9 * noise(i0, 3); const q = (t - s0) / d; env = q > 0 && q < 1 ? sin(PI * q) : 0; f = 1 + noise(i0, 9); tz += (noise(i0, 7) > 0.5 ? 1 : -1) * (0.3 + 0.2 * noise(i0, 5)) * env; tx = 0.1 * env; }
    else if (mode === 'coil') { env = clamp(S.tail ?? 0.15); f = 3.4 + 2 * (S.tail ?? 0); tx = 0.25; } // the curl stays, the wiggle runs on the cue
    else { const [s0] = sched(t, sd + 80, 6, 20); const q = (t - s0) / 1.2; env = q > 0 && q < 1 ? sin(PI * q) : 0; f = 3.2; tx = 0.15 * env; }
    for (let i = 1; i <= P.tails; i++) A.turn(`Tail${i}`, tx * (i === 1 ? 1 : 0.4) - down * 0.1, (i === 1 ? tz : 0) + env * 0.35 * sin(TAU * f * t - i * 0.8), 0);
    { const ts = clamp(S.tailSpin || 0); if (ts > 0.01) for (let i = 1; i <= P.tails; i++) A.turn(`Tail${i}`, 0.55 * ts * cos(TAU * 2.1 * t - i * 0.9), 0.55 * ts * sin(TAU * 2.1 * t - i * 0.9), 0); }
    const shut = hold ? 0 : max(blinks(t, sd * 7 + 3), 1 - clamp(S.eyes ?? 1)); this.morph('blinkL', shut); this.morph('blinkR', shut);
    // legs: stance on the support, swing between touchdowns (world-anchored along the path), folded when lying
    A.holder.updateMatrixWorld(true); const beta = gait.beta; const stance = {};
    for (const [key, up, lo, can, hoof, front] of this.LEGS) {
      const dn = front ? downF : downB; const L = this.leg[key]; const r = L.rest; const sx = (this.legSpread || 0) * (r.x >= 0 ? 1 : -1); const end = hoof || can; const ph = gait.ph[key] ?? 0;
      const standAt = () => { const w = V((r.x + sx) * k, 0, r.z * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); w.y = support(w.x, w.z) + L.sole * k; return w; };
      let target = standAt(); let lifted = 0;
      if (walkK > 1e-3 && this.path && S.walk != null) {
        const q = S.walk / C + ph; const n = floor(q); const x = q - n;
        const anchor = (c) => { const Q = this.path.atGait((c - ph) * C); const oo = V((r.x + sx) * k, 0, r.z * k + C * beta * 0.5).applyAxisAngle(Y, Q.heading); const w = V(Q.x + oo.x, 0, Q.z + oo.z); w.y = support(w.x, w.z) + L.sole * k; return w; };
        let wt; if (x < beta) wt = anchor(n); else { const qq = (x - beta) / (1 - beta); wt = anchor(n).lerp(anchor(n + 1), smooth(qq)); lifted = sin(PI * qq); wt.add(V((r.x >= 0 ? 1 : -1) * (this.swingOut ?? 0.036 * P.H) * lifted, 0, 0).applyAxisAngle(Y, S.heading)); wt.y += lifted * 0.1 * P.H * gait.lift + (S.gait === 'pronk' || S.gait === 'canter' ? rise * 0.8 : 0); }
        target = target.lerp(wt, smooth(walkK));
      }
      if (S.air || buck) target.y += (S.air || 0) * (front ? 0.85 : 0.75);
      let knee = target.clone().add(L.knee.clone().multiplyScalar(k).applyQuaternion(yawQ));
      if (dn > 0.01) { const sg = r.x >= 0 ? 1 : -1; const kl = V(r.x * k * 1.05 + sg * 0.01, 0, (r.z + (front ? 0.02 : 0.035)) * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); kl.y = support(kl.x, kl.z) + 0.034 * k; knee = knee.lerp(kl, dn); }
      A.ik(up, lo, can, hoof ? knee : target, A.dir(0, 0, front ? -1 : 1).addScaledVector(Y, -0.15).normalize());
      if (hoof) { A.level(can, dn * (front ? 1.45 : -1.45)); A.level(hoof, dn * (front ? 1.2 : -1.2) - lifted * 0.4); } else A.level(can, dn * (front ? 1.2 : -1.2) - lifted * 0.4);
      stance[key] = lifted < 1e-3 && dn < 0.5;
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

// ------------------------------------------------------------------ the biped bird (mama duck, 3 ducklings)
// bone alias lists: the first name present wins; add chars/CAST.md names here (one place)
export const ALIAS = {
  root: ['Root'], hips: ['Hips', 'Body'], spine: ['Spine', 'Chest', 'Spine1'], neck: ['Neck', 'Neck1'], head: ['Head'], billUp: ['BillUpper', 'BillUp', 'BillU', 'Beak', 'UpperBill'], billLo: ['BillLower', 'BillLo', 'BillLow', 'BillL', 'Jaw', 'LowerBill'],
  wingL: [['WingL1', 'WingL', 'WingUpL'], ['WingL2', 'WingTipL', 'WingLoL']], wingR: [['WingR1', 'WingR', 'WingUpR'], ['WingR2', 'WingTipR', 'WingLoR']],
  legL: [['LegUpL', 'LegL1', 'ThighL', 'UpLegL'], ['LegLoL', 'LegL2', 'ShinL'], ['FootL', 'LeftFoot']], legR: [['LegUpR', 'LegR1', 'ThighR', 'UpLegR'], ['LegLoR', 'LegR2', 'ShinR'], ['FootR', 'RightFoot']], tail: ['Tail', 'Tail1'],
};
const pick = (A, list) => list.find((n) => A.b[n]) || null;
export class Duck62 {
  /** load(rel); opts { name, file, H (m, 0.45 mama / 0.18 duckling), seedOff } */
  static async create(load, opts = {}) { return new Duck62(await load(opts.file || 'episode-62-cast/q/duck_yellow_mama'), opts); }
  constructor(scene, opts = {}) {
    this.name = opts.name || 'duck'; this.Hw = opts.H || 0.45; const A = new Actor(scene, `farm62-${this.name}`); this.A = A; this.k = (opts.H || 0.45) / max(0.05, A.H); this.v62 = true; this.kind = 'duck';
    this.group = A.holder; this.holder = A.holder; this.b = A.b; this.morphs = A.morphs; this.restPos = A.restPos; this.restQ = A.restQ; this.seed = 13 + (opts.seedOff || 0);
    scene.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
    const B = {}; for (const [k, v] of Object.entries(ALIAS)) B[k] = Array.isArray(v[0]) ? v.map((l) => pick(A, l)) : pick(A, v); this.B = B;
    this.hasLegs = !!(B.legL?.every(Boolean) && B.legR?.every(Boolean)); this.legs2 = !this.hasLegs && !!(B.legL?.[0] && B.legL?.[1] && B.legR?.[0] && B.legR?.[1]); this.footRest = this.hasLegs ? A.restPos[B.legL[2]].y : this.legs2 ? A.restPos[B.legL[1]].y * 0.5 : 0;
    this.headBone = B.head || B.neck; const f = this.headBone ? faceLocal(A, this.headBone, V(0, 0, 1), B.billLo) : { head: V(), nose: V(0, 0, 0.1) }; this.faceHead = f.head; this.faceNose = f.nose;
    this.state = { x: 0, z: 0, heading: 0, speed: 0, walk: null, mode: 'waddle', waterY: -0.04, look: null, lookWeight: 1, quack: 0, flap: 0, dabble: 0, eyes: 1, ground: null, preen: 0, hop: 0 };
    this.headPoint = V(); this.nosePoint = V(); this.path = null; this.bounds = { radius: 0.5 * (opts.H || 0.45) + 0.1, halfLength: 0.35 * (opts.H || 0.45) + 0.05, halfWidth: 0.2 * (opts.H || 0.45) };
    this.pose62(0);
  }
  setState(s) { Object.assign(this.state, s); return this; }
  pos(n) { return this.A.pos(n); }
  morph(name, v) { for (const m of this.morphs) { const D = m.morphTargetDictionary; if (name in D) m.morphTargetInfluences[D[name]] = clamp(v); } }
  pose62(t) {
    const S = this.state, A = this.A, k = this.k, B = this.B, sd = this.seed; const support = S.ground || (() => 0); const swim = S.mode === 'swim'; const g = S.walk != null ? S.walk : 0; const moving = clamp((S.speed || 0) / 0.04);
    const Hn = this.Hw / 0.45; const C = max(0.05, 0.6 * this.Hw); // one step cycle (two steps): 0.27 m for the mama, 0.11 m for a duckling
    const ph = g / C * TAU;
    const dab = clamp(S.dabble), preen = clamp(S.preen || 0), wig = clamp(S.wig || 0), fl = clamp(S.flap), rise = clamp(S.rise ?? fl);
    // swim: yaw lags the path (Path62 tau), the body leans into a turn, rocks with the 2.2 Hz paddle, 1 cm bob, pitch / roll follow the ripples
    let yr = S.yawRate ?? 0; if (S.yawRate == null && this.path && this.path.at) { const h1 = this.path.at(t).heading, h0 = this.path.at(max(0, t - 1 / 24)).heading; yr = wrapA(h1 - h0) * 24; } /* pure of t: finite difference of the path's own heading, no carried state */ this.yawRate = yr;
    const pph = TAU * 2.2 * t + sd * 1.3; const pad = swim ? clamp((S.speed || 0) / 0.05) : 0;
    const bob = swim ? 0.010 * Hn * sin(TAU * 0.5 * t + sd * 2) + pad * 0.003 * Hn * sin(pph * 2) : 0;
    const y = swim ? S.waterY - 0.34 * this.Hw + bob + rise * 0.07 * Hn : support(S.x, S.z);
    const roll = swim ? clamp(-yr * 0.2, -0.14, 0.14) + 0.03 * sin(TAU * 0.37 * t + sd * 2.3) : 0;
    const pitchB = swim ? 0.022 * sin(TAU * 0.5 * t + sd) + pad * 0.02 * sin(pph + 0.7) - rise * 0.35 + dab * 1.75 : 0; // tip-up 100 deg (1.75 rad)
    A.reset(); const hop = S.hop || 0; A.holder.position.set(S.x, y + hop, S.z); A.holder.rotation.set(pitchB, S.heading, roll, 'YXZ'); A.holder.scale.setScalar(k); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    // waddle: roll with each step, the head bobs fore and aft; swim: a calm glide, the head steady
    if (!swim && moving > 0.01) { A.turn('Hips', 0, 0, sin(ph) * 0.2 * moving); A.turn('Hips', 0, sin(ph) * 0.08 * moving, 0); A.turn(B.neck, -0.08 * sin(ph * 2) * moving, 0, 0); }
    // legs: planted along the path while on the ground (alternating steps); paddling (alternate, 2.2 Hz) when swimming, kicking in the tip-up and the flap rise
    const kick = max(dab, rise);
    if (this.hasLegs) for (const [side, sg, L] of [['L', 1, B.legL], ['R', -1, B.legR]]) {
      const [up, lo, ft] = L; const r = A.restPos[ft]; const step = sg > 0 ? 0 : 0.5; const q = g / C + step; const x = q - floor(q); const swing = swim ? 0 : moving * (x > 0.55 ? sin(PI * (x - 0.55) / 0.45) : 0);
      if (swim) { const w = sin(pph * (1 + 1.2 * rise) + (sg > 0 ? 0 : PI)); A.turn(up, -0.9 + 0.5 * pad * w + 0.5 * kick * w, 0, sg * 0.1); A.turn(lo, 1.5 + 0.6 * pad * sin(pph + (sg > 0 ? 0 : PI) + 1.2) + 0.5 * kick * w, 0, 0); if (ft) A.turn(ft, -0.5 + 0.55 * (pad + kick) * sin(pph + (sg > 0 ? 0 : PI) + 2.2), 0, 0); } else {
        const base = V(r.x * k, 0, r.z * k).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(Y, S.heading)).add(V(S.x, 0, S.z)); let tg = base.clone();
        if (moving > 0.05 && this.path) { const anchor = (c) => { const Q = this.path.atGait((c - step) * C); const o = V(r.x * k, 0, r.z * k + C * 0.25).applyAxisAngle(Y, Q.heading); return V(Q.x + o.x, 0, Q.z + o.z); }; const n = floor(q); tg = x < 0.55 ? anchor(n) : anchor(n).lerp(anchor(n + 1), smooth((x - 0.55) / 0.45)); tg.lerp(base, 1 - smooth(moving)); }
        tg.y = support(tg.x, tg.z) + this.footRest * k + swing * 0.02 * this.Hw / 0.45;
        A.ik(up, lo, ft, tg, A.dir(0, 0.2, 1).normalize()); A.level(ft, 0);
      }
    }
    // the two-bone legs of the ep 62 bird (LegUp / LegLo, no foot bone): the planted foot stays under the body by counter-swinging the two bones, a step per half cycle
    if (this.legs2) for (const [sg, L] of [[1, B.legL], [-1, B.legR]]) { const x = (g / C + (sg > 0 ? 0 : 0.5)); const sw = sin(x * TAU) * moving; const lift = max(0, cos(x * TAU)) * moving;
      if (swim) { const w = sin(pph * (1 + 1.2 * rise) + (sg > 0 ? 0 : PI)); A.turn(L[0], -0.9 + 0.5 * pad * w + 0.5 * kick * w, 0, sg * 0.1); A.turn(L[1], 1.5 + 0.6 * pad * sin(pph + (sg > 0 ? 0 : PI) + 1.2) + 0.5 * kick * w, 0, 0); } else { A.turn(L[0], 0.45 * sw, 0, 0); A.turn(L[1], -0.3 * sw + 0.6 * lift, 0, 0); } }
    // head: look, the dabble (neck stretched down), the preen (bill into the back feathers, nibbling), the quack (bill), blinks; swimming carries the S-neck
    const look = S.look; let yaw = 0, pitch = 0; if (look) { const hp = A.b[this.headBone].localToWorld(this.faceHead.clone()); /* this frame's rest-pose head (the old code read last frame's posed head: history-dependent, which the clipping self-test saw as a 2 cm skinning difference on moving animals) */ const d = look.clone().sub(hp).applyQuaternion(A.hq.clone().invert()); yaw = clamp(atan2(d.x, d.z), -1.1, 1.1) * S.lookWeight * (1 - preen); pitch = clamp(-atan2(d.y, hypot(d.x, d.z)) * 1.1, -0.5, 0.6) * S.lookWeight * (1 - preen); }
    const side = noise(floor(sd), 4) > 0.5 ? 1 : -1; const carry = swim ? -0.16 * (1 - dab) * (1 - preen) + 0.02 * sin(pph) * pad : 0;
    yaw += held(t, sd, 3.3) * 0.1 * (1 - preen) + preen * side * 1.1; pitch += held(t, sd + 2, 4.1) * 0.05 + dab * 0.25 + preen * 0.7 + carry;
    if (B.neck) A.turn(B.neck, pitch * 0.5 - dab * 0.2, yaw * 0.5, 0); if (B.head && B.head !== B.neck) A.turn(B.head, pitch * 0.5 - carry * 0.6, yaw * 0.5, preen * side * 0.2 * sin(t * 6));
    const q = clamp(S.quack); if (B.billLo) A.turn(B.billLo, q * 0.42 + preen * 0.22 * abs(sin(t * 9)), 0, 0); if (B.billUp && B.billUp !== B.billLo) A.turn(B.billUp, -q * 0.1, 0, 0);
    // wings: folded; a flap = both wings out and beating (S.flap 0..1), rising a little on the water; the preen lifts the near wing
    for (const [list, sg] of [[B.wingL, 1], [B.wingR, -1]]) { if (!list) continue; const [w1, w2] = list; const beat = sin(t * 52 + sd) * 0.5 + 0.5; const pr = preen * (sg === side ? 0.45 : 0); if (w1) A.turn(w1, -0.2 * fl, 0, sg * (0.25 + fl * (0.9 + 0.5 * beat) + pr)); if (w2) A.turn(w2, 0, 0, sg * (fl * 0.5 * beat + pr * 0.5)); }
    // tail: wiggle burst after a stop (7 Hz), up when dabbling or rising
    if (B.tail) { A.turn(B.tail, sin(t * 3 + sd) * 0.05 - 0.3 * wig - 0.25 * rise, sin(t * 2.2) * 0.08 * (1 + moving) + wig * 0.5 * sin(TAU * 7 * t + sd), 0); if (wig > 0.01) A.turn('Hips', 0, 0.1 * wig * sin(TAU * 7 * t + sd + 0.4), 0); }
    const shut = max(blinks(t, sd * 7 + 3), 1 - clamp(S.eyes ?? 1)); this.morph('blinkL', shut); this.morph('blinkR', shut);
    A.holder.updateMatrixWorld(true);
    if (this.headBone) { this.headPoint.copy(A.b[this.headBone].localToWorld(this.faceHead.clone())); this.nosePoint.copy(A.b[this.headBone].localToWorld(this.faceNose.clone())); }
    // for the water layer (Farm62Water addWake / ripple): where, how fast, how hard the paddle works
    this.fx = { swim, x: S.x, z: S.z, heading: S.heading, speed: S.speed || 0, paddle: pad, paddlePhase: pph, dab, wig, rise, preen, yawRate: yr, H: this.Hw };
    this.petState = { lying: 0, stance: {} };
    return this;
  }
  footRestOff() { return this.footRest || 0; }
}

// ------------------------------------------------------------------ dogs (Biscuit, Patch)
/** pose a dog (Roof45Rig Actor of pup2 / patch): posePet + the farm extras. S: posePet's state + { bow (play-bow 0..1), shake (0..1), spin (rad, absolute),
 *  bound (0..1, the playful gallop: hind legs push, body rises), hop (m) } */
export function poseDog(A, S, t, ground, H = 0.46, seed = 4) {
  if (A.animal62) { A.setState({ x: S.x, z: S.z, heading: S.heading, speed: S.speed || 0, walk: S.walk ? S.walk.g : null, gait: (S.speed || 0) > 0.5 || (S.bound || 0) > 0.5 ? 'trot' : 'walk', ground, look: S.look, lookWeight: S.lookW ?? 0, sit: S.sit, lie: S.lie, bow: S.bow, shake: S.shake, bound: S.bound, sniff: S.sniff, wag: S.wag, hop: S.hop, spin: S.spin, yawn: S.yawn, headDown: S.headDown, pant: S.pant }); A.pose62(t); return; }
  const bow = clamp(S.bow || 0), shake = clamp(S.shake || 0), bound = clamp(S.bound || 0);
  const s2 = { ...S, heading: S.heading + (S.spin || 0), y: S.y != null ? S.y + (S.hop || 0) : undefined };
  posePet(A, s2, t, ground, H, seed);
  if (bow > 0.01) { // the play-bow: the chest down onto the forelegs, the rump up, the tail high and quick (the front paws stay where posePet planted them)
    A.turn('Spine', -0.25 * bow, 0, 0); A.turn('Chest', 0.4 * bow, 0, 0); A.turn('Neck', -0.3 * bow, 0, 0);
    for (const s of ['L', 'R']) { A.turn(`FrontLeg${s}`, 0.5 * bow, 0, 0); A.turn(`FrontLwr${s}`, -0.35 * bow, 0, 0); }
    A.holder.position.y += 0.0; A.holder.updateMatrixWorld(true);
  }
  if (shake > 0.01) { const w = sin(t * TAU * 7.5) * shake; A.turn('Spine', 0, 0.22 * w, 0); A.turn('Chest', 0, -0.3 * w, 0); A.turn('Head', 0, 0.35 * w, 0); A.turn('Hips', 0, 0.18 * w, 0); for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, 0, 0.25 * w, 0); }
  if (bound > 0.01 && S.walk) { const ph = (S.walk.g / (H * 0.9)) * TAU; A.turn('Spine', -0.22 * bound * sin(ph), 0, 0); A.turn('Chest', 0.18 * bound * sin(ph), 0, 0); }
  A.holder.updateMatrixWorld(true);
}

/** the speed (m/s) of a path over a window, for the checks and the bound gate (<= 2 m/s) */
export function pathSpeed(path, a, b) { let m = 0; for (let t = a; t < b; t += 0.05) { const p = path.at(t), q = path.at(t + 0.05); m = max(m, hypot(q.x - p.x, q.z - p.z) / 0.05); } return m; }

// ====================================================================================================================================================
// EP 62 v2 CHOREOGRAPHY (builder D, 18 Dec 2026): the paths, gaits and cues of every animal for the v2 layout (V2-CONTRACT.md "Layout" / "Animals").
//   mkAnimals62({ END, ground }) -> { list, biscuit, patch, leaf, ripples, splashes }   same shape as the v1 mkAnimals of Farm62.js (list entries: { id, kind, file, H, seedOff, from, legSpread, path })
//   animalCues62(id, t, ctx)     -> the setState() fields of one animal at song time t (everything but x / z / heading / speed / walk / ground, which come from the path)
//   gaitAt62(id, t, speed)       -> 'walk' | 'trot' | 'canter' | 'pronk'
//   duckCue62(id, t)             -> { wig, dabble, preen, flap, rise } of a duck;  dogCues62(id, t, k) -> the posePet / poseDog extras of Biscuit / Patch
//   shakeDrops62(a, t, t0, dur)  -> droplet positions of a shake-off (pig, dog) for the water / particle layer
// ctx (all optional): { noseFor(id) -> THREE.Vector3 | null (the muzzle target: Daisy's bunch, Teo's leaf, Nico's hand, the rail), jaw (the sound table's open fraction) }
// ====================================================================================================================================================
const D2R = PI / 180;
function rng(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const wn = (t, a, b, ei = 0.3, eo = 0.3) => win(t, a, b, ei, eo);
const ramp = (t, a, b) => mj((t - a) / max(1e-6, b - a));
const wins = (t, list, ei, eo) => list.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);
const hdgDeg = (a, b) => atan2(b[0] - a[0], b[1] - a[1]) / D2R;
export const POND62 = { c: [-4.6, 1.3], r: [1.9, 1.25], house: [-5.7, -0.3], houseHeading: 40, ramp: [-5.05, 0.25] };
export const PEN62 = { x0: -2.9, x1: 0.5, z0: -3.6, z1: -0.45, wallow: [-1.0, -1.8], hut: [-2.3, -3.0], trough: [0.15, -1.4], hay: [-2.35, -1.2], puddle: [0.55, -0.05] };
export const FEED62 = { point: [-2.55, 4.05], y: 0.8, rail: [3.45, 0.62, 2.1], foalRing: { c: [7.6, 1.4], r: [2.9, 1.1] } };
/** the child groups' stations of the contract (centre x, z, heading deg) */
export const STATIONS62 = { S1: [-1.75, 4.0, -75], S2: [-2.1, 1.9, -100], S3: [-0.95, 0.4, 180], S4: [1.2, 0.55, 150], S5: [2.3, 2.3, 90], S6: [1.75, 4.0, 75], S7: [0.1, 4.6, 0], S8: [-0.3, 6.35, -70] };
/** a spot beside a station: rs to the group's right (m), fs along its facing */
export const spotAt62 = (st, rs, fs) => { const [x, z, h] = STATIONS62[st]; const a = h * D2R; return [x + cos(a) * rs + sin(a) * fs, z - sin(a) * rs + cos(a) * fs]; };
const ringPt = (c, r, deg) => [c[0] + r[0] * cos(deg * D2R), c[1] + r[1] * sin(deg * D2R)];

// ---------------------------------------------------------------- ducks
/** window list [{ type, a, b?, amp?, hold? }] of a duck's own actions, from where its path stands still (tail-wiggle burst first, then a tip-up dabble or a preen) */
function scheduleDuck(path, id, seed, t0, END, extra = []) {
  const R = rng(seed); const ev = [...extra]; const still = []; let s = null; let prev = path.at(t0);
  for (let t = t0 + 0.1; t <= END; t += 0.1) { const p = path.at(t); const v = hypot(p.x - prev.x, p.z - prev.z) / 0.1; prev = p;
    if (v < 0.03) { if (s == null) s = t - 0.1; } else if (s != null) { if (t - s >= 1.4) still.push([s, t - 0.1]); s = null; } }
  for (const [a, b] of still) {
    if (ev.some((e) => e.a >= a - 0.2 && e.a <= b)) { ev.push({ type: 'wig', a: a + 0.1, b: a + 0.95 }); continue; }
    ev.push({ type: 'wig', a: a + 0.1, b: a + 0.95 }); const t1 = a + 1.0; const left = b - t1;
    if (left >= 2.2 && R() < 0.5) ev.push({ type: 'dab', a: t1 + 0.1 + 0.2 * R(), amp: 1, hold: 1.2 });
    else if (left >= 1.9 && R() < 0.55) ev.push({ type: 'preen', a: t1 + 0.1, b: t1 + 0.1 + 1.5 + 0.4 * R() });
  }
  return ev;
}
const EV = {}; // duck id -> events
/** the cue values of one duck at t */
export function duckCue62(id, t) {
  let wig = 0, dabble = 0, preen = 0, flap = 0, rise = 0;
  for (const e of EV[id] || []) {
    if (t < e.a - 0.3 || t > (e.b ?? e.a + (e.hold ?? 1.2) + 1.2) + 0.5) continue;
    if (e.type === 'wig') wig = max(wig, wn(t, e.a, e.b, 0.1, 0.15));
    else if (e.type === 'preen') preen = max(preen, wn(t, e.a, e.b, 0.35, 0.35));
    else if (e.type === 'dab') { const u = (t - e.a) / 0.35; const down = mj(u) * (1 - mj((t - (e.a + 0.35 + (e.hold ?? 1.2))) / 0.5)); dabble = max(dabble, (e.amp ?? 1) * down); }
    else if (e.type === 'flap') { const f = wn(t, e.a, e.b, 0.2, 0.3); flap = max(flap, f); rise = max(rise, wn(t, e.a + 0.1, e.b - 0.1, 0.3, 0.4)); }
  }
  return { wig, dabble, preen, flap, rise };
}
let LEAF = [-4.4, 1.4]; export const leafPoint62 = (t) => [LEAF[0] + 0.012 * (t - 49), LEAF[1] - 0.008 * (t - 49)];
const RIPPLES = {}; export const ripples62 = (id) => RIPPLES[id] || [];
function duckPlan62(END) {
  const PC = POND62.c, PR = POND62.r; const R = rng(62); const door = POND62.house, rampEnd = POND62.ramp;
  const inP = (p, f) => ((p[0] - PC[0]) / (PR[0] * f)) ** 2 + ((p[1] - PC[1]) / (PR[1] * f)) ** 2;
  const legs = [[41.7, 44.7, [[rampEnd[0], rampEnd[1]]], { ease: 'trap' }], [44.7, 46.5, [[-4.55, 0.95]], { ease: 'trap' }]]; const faces = []; const Fa = 54.1, Fb = 55.3;
  let lastTurn = 0, t = 46.5, cur = [-4.55, 0.95], h = hdgDeg(rampEnd, cur) * D2R;
  while (t < END + 4) {
    let pause = 0.15 + R() * 0.25; // v7 (user: "duck stucks"): she keeps swimming, only the flap has a real pause if (t < Fb && t + pause > Fa && t < Fa + 0.4) pause = max(pause, Fb - t); // the mama's flap pause
    const tg0 = t + pause; let found = null;
    for (let i = 0; i < 40 && !found; i++) { const turn = (R() * 2 - 1) * 1.0 * (i < 30 ? 1 : 1.5); const a = h + turn; const D = 0.75 + R() * 0.5; const p = [cur[0] + D * sin(a), cur[1] + D * cos(a)]; if (inP(p, 0.72) < 1 && !(turn * lastTurn > 0 && abs(turn) + abs(lastTurn) > 1.5)) { found = { p, D, a }; lastTurn = turn; } }
    if (!found) { const toC = hdgDeg(cur, PC) * D2R; for (const D of [0.5, 0.4, 0.3]) { const a = h + clamp(wrapA(toC - h), -1.7, 1.7); const p = [cur[0] + D * sin(a), cur[1] + D * cos(a)]; if (inP(p, 0.8) < 1 || D === 0.3) { found = { p, D, a }; break; } } }
    let { p, D, a } = found; let dg = D / 0.26; if (tg0 < Fb && tg0 + dg > Fa) { if (tg0 < Fa - 0.6) { dg = Fa - 0.1 - tg0; D *= dg / (D / 0.26); p = [cur[0] + D * sin(a), cur[1] + D * cos(a)]; } else { t = Fb; continue; } }
    faces.push([t + 0.5, a / D2R]); const perp = [cos(a), -sin(a)]; const w = (R() * 2 - 1) * 0.08; const mid = [cur[0] + 0.5 * D * sin(a) + perp[0] * w, cur[1] + 0.5 * D * cos(a) + perp[1] * w];
    legs.push([tg0, tg0 + dg, [mid, p], { ease: 'trap' }]); t = tg0 + dg + 0.05; cur = p; h = a;
  }
  const mamaPath = new Path62([door[0], door[1], hdgDeg(door, rampEnd)], legs, faces, { end: END + 2, turnRate: 0.95, tau: 0.15 });
  const out = [{ id: 'mama', kind: 'duck', file: 'episode-62-cast/q/duck_yellow_mama', H: 0.45, seedOff: 0, from: 41.5, path: mamaPath }];
  const gap0 = [0, 0.5, 0.82, 1.14];
  const gAt = (t2) => mamaPath.distAt(t2);
  const base = (i) => (t2) => { const gap = gap0[i] + 0.1 * (0.5 + 0.5 * sin(0.45 * t2 + 2.1 * i)); /* catch-up spurts: the gap breathes by 10 cm */ const dd = gAt(t2) - gap; const Q = mamaPath.atDist(dd), Q0 = mamaPath.atDist(dd - 0.05), Q1 = mamaPath.atDist(dd + 0.05); const ln = hypot(Q1.x - Q0.x, Q1.z - Q0.z); const tl = ln > 0.005 ? atan2(Q1.x - Q0.x, Q1.z - Q0.z) : null; /* the trail's own tangent: the leader's heading jumps inside a turn in place */ const wv = tl == null ? 0 : 0.05 * sin(0.9 * t2 + 1.7 * i) * clamp((t2 - 44.7) / 2) * clamp(ln / 0.08); return tl == null ? [Q.x, Q.z] : [Q.x + cos(tl) * wv, Q.z - sin(tl) * wv]; };
  const B3 = base(3); { const b0 = B3(50.2), b1 = B3(50.6); const th = atan2(b1[0] - b0[0], b1[1] - b0[1]); LEAF = [b0[0] + cos(th) * 0.16 + sin(th) * 0.1, b0[1] - sin(th) * 0.16 + cos(th) * 0.1]; }
  const pf = [(t2) => { const q = mamaPath.at(t2); return [q.x, q.z]; }]; // positions of the chain, each follower keeps >= 0.26 m (0.38 m behind the mama) from the one in front
  for (let i = 1; i <= 3; i++) {
    const bf = base(i); const leafK = (t2) => (i === 3 ? wn(t2, 48.6, 50.4, 1.8, 1.8) : 0); const minD = i === 1 ? 0.38 : 0.26;
    const lim = { x: null, z: null, t: -1 }; const posRaw = (t2) => { let b = bf(t2); const k2 = leafK(t2); if (k2) { const l = leafPoint62(t2); b = [lerp(b[0], l[0], k2), lerp(b[1], l[1], k2)]; }
      const pr = pf[i - 1](t2); let dx = b[0] - pr[0], dz = b[1] - pr[1]; const dl = hypot(dx, dz); if (dl < minD) { if (dl < 1e-4) { dx = 1; dz = 0; } else { dx /= dl; dz /= dl; } b = [pr[0] + dx * minD, pr[1] + dz * minD]; } return b; };
    // swim speed <= 0.33 m/s: a rate limiter over the 60 Hz sampling the path does at construction (resets if time goes back)
    const posFn = (t2) => { const b = posRaw(t2); if (lim.x == null || t2 < lim.t || t2 - lim.t > 0.05 || t2 < 46) { lim.x = b[0]; lim.z = b[1]; lim.t = t2; return b; } const dt2 = t2 - lim.t; let dx = b[0] - lim.x, dz = b[1] - lim.z; const dl = hypot(dx, dz), mx = 0.33 * dt2; if (dl > mx) { dx *= mx / dl; dz *= mx / dl; } lim.x += dx; lim.z += dz; lim.t = t2; return [lim.x, lim.z]; };
    pf[i] = posFn;
    let from = 42.0; for (let tt = 41.7; tt < 60; tt += 0.05) if (gAt(tt) >= gap0[i] + 0.06) { from = tt - 0.15; break; }
    const q0 = mamaPath.atDist(0);
    out.push({ id: `d${i}`, kind: 'duck', file: 'episode-62-cast/q/duck_yellow_duckling', H: 0.18, seedOff: i, from, path: new Path62([q0.x, q0.z, hdgDeg(door, rampEnd)], [], [], { end: END + 2, turnRate: 0.95, tau: 0.15, posFn }) });
  }
  EV.mama = scheduleDuck(mamaPath, 'mama', 11, 46.6, END, [{ type: 'flap', a: 54.3, b: 55.1 }]);
  for (let i = 1; i <= 3; i++) EV[`d${i}`] = scheduleDuck(out[i].path, `d${i}`, 20 + i * 7, 47.5, END, i === 3 ? [{ type: 'dab', a: 50.4, amp: 0.45, hold: 0.5 }] : []);
  for (const o of out) RIPPLES[o.id] = (EV[o.id] || []).filter((e) => e.type === 'dab' || e.type === 'flap').map((e) => +(e.a + (e.type === 'dab' ? 0.35 : 0.1)).toFixed(2));
  return out;
}

// ---------------------------------------------------------------- the farm's four-legged cast
export const SPLASHES62 = [75.92]; // Rosie and Teo splash (the puddle at the pen's south-east corner)
function pigPlan62(END) {
  const wl = PEN62.wallow, tr = PEN62.trough;
  // Rosie: sniffs the hut yard, trots to the wallow, plops 68.92, rolls 69.4-71.8, up, trots to Teo's puddle, splashes 75.92, nuzzles it, shakes 80.5, then wanders the mud
  const rosie = new Path62([-1.75, -3.05, 40], [
    [64.0, 66.0, [[-1.55, -2.55]]], [66.2, 68.2, [[-1.5, -2.15], [-1.25, -1.95]]], [68.3, 68.92, [[wl[0] - 0.05, wl[1] - 0.03]]],
    [73.1, 75.7, [[-0.9, -1.08], [-0.5, -0.98], [0.0, -0.95]], { ease: 'trap' }], [79.7, 80.4, [[-0.12, -1.08]]],
    [83.0, 86.5, [[-0.4, -1.45], [-1.05, -1.72]]], [96.0, 99.5, [[-1.15, -2.4], [-1.9, -2.8]]], [118.0, 121.0, [[-1.2, -2.7], [-0.7, -3.0]]], [141.0, 144.0, [[-1.3, -2.2], [-0.9, -1.55]]], [164.0, 167.0, [[-1.7, -2.4]]],
  ], [[63.0, 40], [70.0, 90], [75.9, 20], [80.4, 15], [150, 100]], { end: END + 2, turnRate: 2.6 });
  // Dot: noses along the south side 66-68, trough 72.6-76.4, oinks 78.10 on the way, flops into the hay 79.3 (edge of the heap), wags, naps, then wakes
  const dot = new Path62([-0.4, -3.1, -30], [
    [63.4, 65.6, [[-0.9, -2.95], [-1.3, -3.1]]], [66.0, 68.2, [[-1.05, -2.7], [-0.62, -2.4]]], [69.8, 72.5, [[-0.45, -2.2], [-0.35, -1.7], [-0.55, -1.02]], { ease: 'trap' }],
    [76.5, 79.2, [[-0.9, -1.25], [-1.45, -1.15], [-1.78, -1.16]], { ease: 'trap' }], [88.2, 90.5, [[-1.75, -1.5]]], [104.0, 107.0, [[-0.7, -2.7], [0.2, -2.6]]], [126.0, 129.0, [[-0.3, -2.3]]], [150.0, 153.0, [[-0.35, -1.9], [0.0, -1.6]]], [170.0, 173.0, [[-0.5, -2.5]]],
  ], [[63.0, 20], [72.5, 90], [79.3, 170], [90.5, 60], [150, 120]], { end: END + 2, turnRate: 2.6 });
  return [{ id: 'rosie', kind: 'pig', file: 'episode-62-cast/piglet_rosie62_v2', seedOff: 0, from: 62.8, path: rosie }, { id: 'dot', kind: 'pig', file: 'episode-62-cast/piglet_dot62_v2', seedOff: 1, from: 62.8, path: dot }];
}
const arcLeg = (t0, t1, c, r, a0, a1, o) => [t0, t1, arcPoints(c, r, a0, a1), o];
function stockPlan62(END) {
  const L = [];
  // Daisy: grazes in the meadow, walks to the gap by 22.6 (muzzle at the feed point), meets the bunch 25.8-26.4, bites 26.6 / 28.2, chews the cud, grazes on
  const dx = -3.95;
  L.push({ id: 'daisy', kind: 'cow', H: 1.43, legSpread: 0.045, path: new Path62([-6.4, 4.6, 70], [[18.4, 22.6, [[-5.1, 4.3], [dx, 4.05]], { ease: 'trap' }], [30.0, 33.6, [[-4.5, 3.8], [-4.9, 3.5]], { ease: 'trap' }], [60, 66, [[-5.8, 4.4]], { ease: 'trap' }], [150, 156, [[-4.5, 4.4]], { ease: 'trap' }], [176, 182, [[-4.3, 4.7]], { ease: 'trap' }]], [[22.6, 90], [33.6, 100], [156, 80], [182, 100]], { end: END + 2, turnRate: 1.0 }) });
  // Buttercup: follows to the gap, buck-hops 30.2, sniffs Teo's leaf 31.2
  L.push({ id: 'calf', kind: 'calf', legSpread: 0.03, path: new Path62([-6.0, 5.2, 60], [[18.6, 22.8, [[-4.6, 4.9], [-3.4, 4.72]], { ease: 'trap' }], [33.4, 36.0, [[-4.0, 4.3]], { ease: 'trap' }], [70, 76, [[-5.4, 5.0]], { ease: 'trap' }], [178, 184, [[-4.8, 3.7], [-3.4, 3.7]], { ease: 'trap' }]], [[22.8, 90], [36, 110], [184, 100]], { end: END + 2, turnRate: 1.0 }) });
  // sheep: Snowy lying (2.2,-1.6), Puff (2.9,-1.1), Cloud (3.0,-2.4)
  L.push({ id: 'snowy', kind: 'ewe', file: 'episode-62-cast/ewe62_v3', path: new Path62([2.2, -1.6, -100], [[102.0, 106.0, [[2.15, -2.0], [2.4, -2.8]]], [117.2, 118.4, [[2.15, -3.0]]], [130, 138, [[2.5, -3.1]]], [160, 168, [[2.2, -2.7]]]], [[99.0, -100], [106, -120], [118.4, -130]], { end: END + 2, turnRate: 2.2 }) });
  // Puff: stands 100.7, hesitates to Nico 105.3-107.5 in short steps, sniffs, retreats pronking 109.7-111.3
  L.push({ id: 'puff', kind: 'lamb', file: 'episode-62-cast/lamb62_v3', path: new Path62([2.9, -1.1, -120], [[105.3, 106.3, [[2.5, -0.8]], { ease: 'trap' }], [106.7, 107.5, [[2.0, -0.35]], { ease: 'trap' }], [109.7, 112.2, [[2.6, -1.3], [3.7, -2.5]], { ease: 'trap' }], [128, 134, [[3.8, -2.9]]], [160, 166, [[3.9, -2.2]]]], [[100, -120], [107.5, 150], [111.4, -110]], { end: END + 2, turnRate: 2.2 }) });
  // Cloud: pronks 103.46, the circle race round the east flank 110.6-114.4 (Biscuit behind), butts Snowy 117
  const rc = [3.5, -1.1], rr = [0.75, 0.45];
  L.push({ id: 'cloud', kind: 'lamb', file: 'episode-62-cast/cloud62_v3', path: new Path62([3.0, -2.4, -80], [[103.46, 104.9, [[3.3, -1.7], [3.7, -1.2]]], arcLeg(110.6, 114.4, rc, rr, 90, 340, { ease: 'trap' }), [114.6, 116.8, [[3.0, -1.6], [2.4, -2.15]], { ease: 'trap' }], [123.5, 127.0, [[3.0, -2.0], [3.1, -2.7]]], [140, 146, [[3.1, -2.2]]]], [[104.9, 160], [116.6, -100], [123, -90]], { end: END + 2, turnRate: 2.2 }) });
  // the foals: Ginger bold, outer ring, canters 126.9-139.4 and arrives at the rail 141; Pebble cautious, inner ring the other way, grazes 129.5 / 132.0, scratches 142-144
  const fc = FEED62.foalRing.c, fr = FEED62.foalRing.r, fr2 = [1.9, 0.25]; const g0 = ringPt(fc, fr, 20);
  L.push({ id: 'ginger', kind: 'foal', file: 'episode-62-cast/foal_ginger62_v3', legSpread: 0.07, path: new Path62([10.9, 2.5, -110], [[124.9, 126.9, [g0], { ease: 'trap' }], arcLeg(126.9, 139.4, fc, fr, 20, 540, { ease: 'trap' }), [139.4, 141.0, [[4.6, 2.0], [4.28, 2.1]]], [152, 158, [[5.6, 2.4]]], [160, 166, [[7.4, 2.5]]]], [[141.0, 270], [158, 250], [166, 200]], { end: END + 2, turnRate: 2.0 }) });
  const p0 = ringPt(fc, fr2, 200); const pa = (a0, a1) => arcPoints(fc, fr2, a0, a1);
  L.push({ id: 'pebble', kind: 'foal', file: 'episode-62-cast/foal_pebble62_v3', legSpread: 0.05, path: new Path62([p0[0], p0[1], 70], [[125.8, 129.3, pa(200, 110), { ease: 'trap' }], [131.4, 131.95, pa(110, 100)], [133.9, 139.7, pa(100, -150), { ease: 'trap' }], [139.9, 141.7, [[5.2, 0.55], [4.55, 0.18]]], [145.0, 150.0, [[5.5, 0.9]]], [160, 165, [[7.0, 1.0]]]], [[141.7, 270], [150, 280], [165, 180]], { end: END + 2, turnRate: 2.0 }) });
  return L;
}

// ---------------------------------------------------------------- the dogs
function dogPlan62(END) {
  const S = (st, rs, fs) => spotAt62(st, rs, fs); const face = (st, p) => hdgDeg(p, [STATIONS62[st][0], STATIONS62[st][1]]);
  const b1 = S('S1', 1.45, 0.0), b2 = S('S2', 1.35, -0.2), b3 = S('S3', 1.4, -0.1), b4 = S('S4', 1.3, 0.1), b5 = S('S5', 1.3, 0.0), b6 = S('S6', 1.35, 0.4), b7 = S('S7', 1.5, 0.1);
  const biscuit = new Path62([0.95, 7.45, 180], [
    [4.6, 6.4, [[0.95, 6.15]], { ease: 'trap' }], [7.4, 10.6, [[0.3, 5.7], [-0.4, 4.9]], { ease: 'trap' }], [19.0, 25.0, [b1]], [33.6, 42.0, [[-1.0, 2.8], b2]], [58.3, 66.4, [[-1.4, 1.0], b3]],
    [97.0, 106.5, [[1.3, 0.2], b4]], [108.6, 111.0, [ringPt([3.5, -1.1], [1.1, 0.55], 80)], { ease: 'trap' }], arcLeg(111.0, 115.4, [3.5, -1.1], [1.1, 0.55], 80, 330, { ease: 'trap' }), [116.0, 117.4, [[2.9, -0.2], [2.2, 0.0]]], [117.5, 119.6, [[3.1, -0.8], [3.15, -0.2]]],
    [119.8, 128.5, [[2.8, 0.7], [2.9, 1.9], b5]], [144.4, 153.8, [[2.2, 3.3], b6]], [162.2, 167.2, [[1.2, 3.8], b7]],
    [177.2, 181.2, [[0.2, 5.0], [0.55, 5.5]]], [196.0, 203.0, [[0.45, 5.7]]], [203.3, 204.6, [[0.95, 6.15], [0.95, 7.3]], { ease: 'trap' }],
  ], [[0, 180], [25.0, face('S1', b1)], [42.0, face('S2', b2)], [66.4, face('S3', b3)], [106.5, face('S4', b4)], [128.5, face('S5', b5)], [153.8, face('S6', b6)], [167.2, face('S7', b7)], [181.2, 90], [193, 100], [203, 180]], { end: END + 2, turnRate: 3.6, tau: 0.18 });
  const p6 = S('S6', 1.5, -0.7), p7 = S('S7', -1.5, 0.1);
  const patch = new Path62([3.15, 4.6, -90], [
    [150.6, 153.4, [[2.72, 4.55], [2.58, 4.05], [2.1, 3.95], [1.9, 3.3], p6], { ease: 'trap' }], [164.0, 168.4, [[2.2, 4.9], [1.4, 5.1], p7], { ease: 'trap' }],
    [185.0, 190.0, [[0.0, 4.9], [-0.5, 5.3]], { ease: 'trap' }],
  ], [[0, -90], [153.5, face('S6', p6)], [168.4, face('S7', p7)], [190, 120]], { end: END + 2, turnRate: 3.6, tau: 0.18 });
  return { biscuit, patch };
}
/** the posePet / poseDog extras of the dogs (sit / lie 0..1, bow, shake, bound, sniff, wag, bark, hop): k = path.walk.k */
export function dogCues62(id, t, k) {
  let sit = (1 - k) * 0.9, lie = 0, bow = 0, shake = 0, bound = 0, sniff = 0, wag = 0.35, bark = 0, hop = 0;
  if (id === 'biscuit') {
    sit = (1 - k) * (t < 4.4 ? 0.0 : 0.8); hop = t < 4.4 ? 0.05 * abs(sin(t * 7.5)) * (1 - ramp(t, 3.9, 4.4)) : 0; // restless in the bus until the ramp is down
    shake = max(wn(t, 54.9, 56.4, 0.15, 0.25), wn(t, 205.0, 205.6, 0.1, 0.2) * 0);
    bound = k > 0.1 && ((t > 111.4 && t < 115 || t > 117.4 && t < 119.6) || t > 163 && t < 167 || (t > 203.3 && t < 204.6) || (t > 7.4 && t < 10.6)) ? 1 : 0;
    bow = max(wn(t, 156.5, 157.5, 0.3, 0.4), wn(t, 183.4, 184.4, 0.2, 0.3), wn(t, 116.9, 117.6, 0.2, 0.2)); sniff = wn(t, 152.9, 154.0, 0.3, 0.4) + wn(t, 108.0, 109.2, 0.3, 0.3); wag = 0.4 + 0.5 * wn(t, 154.8, 156.4, 0.3, 0.4);
    bark = max(wn(t, 161.3, 161.8, 0.05, 0.1), wn(t, 4.5, 4.9, 0.05, 0.1)) * 0.5;
  } else {
    lie = clamp(1 - ramp(t, 149.9, 151.4)); sit = (1 - k) * 0.9 * (1 - lie); // Patch sleeps (breathing) until 150.6, wakes with a stretch and a yawn 150.6-151.6
    bow = max(wn(t, 150.9, 151.7, 0.2, 0.2), wn(t, 156.5, 157.5, 0.3, 0.4)); sniff = wn(t, 152.9, 154.0, 0.3, 0.4); bark = wn(t, 159.52, 160.0, 0.05, 0.1) * 0.5;
    wag = lie > 0.9 ? 0 : 0.4 + 0.5 * wn(t, 154.8, 156.4, 0.3, 0.4); bound = k > 0.1 && t > 163 && t < 166.6 ? 1 : 0;
  }
  lie = clamp(lie); sit = clamp(sit) * (1 - lie) * (1 - bow);
  return { sit, lie, bow, shake, bound, sniff: clamp(sniff), wag, bark, hop, yawn: id === 'patch' ? wn(t, 150.9, 151.6, 0.25, 0.25) : 0 };
}

// ---------------------------------------------------------------- the plan + the cues
export function mkAnimals62({ END = 210 } = {}) {
  const ducks = duckPlan62(END), pigs = pigPlan62(END), stock = stockPlan62(END), dogs = dogPlan62(END);
  return { list: [stock[0], stock[1], ...ducks, ...pigs, ...stock.slice(2)], biscuit: dogs.biscuit, patch: dogs.patch, leaf: leafPoint62, ripples: ripples62, splashes: SPLASHES62 };
}
const GAIT_WINDOWS = { cloud: [[103.46, 104.9, 'pronk'], [110.6, 114.4, 'pronk']], puff: [[109.7, 111.3, 'pronk']], ginger: [[126.9, 139.4, 'canter']], pebble: [[125.8, 129.3, 'trot'], [133.9, 139.7, 'trot']] };
/** gait per animal and time; speed in m/s (the path's) picks walk / trot where nothing is declared */
export function gaitAt62(id, t, speed = 0) {
  for (const [a, b, g] of GAIT_WINDOWS[id] || []) if (t >= a && t <= b) return g === 'canter' || g === 'pronk' ? 'trot' : g; /* draft-5 (user): canter / pronk limbs were a mess; every runner trots like the Jingle Bells horse (diagonal pairs) */
  if (id === 'rosie' || id === 'dot') return speed > 0.42 ? 'trot' : 'walk'; if (id === 'ginger' || id === 'pebble') return speed > 0.9 ? 'trot' : 'walk'; if (id === 'puff' || id === 'cloud' || id === 'snowy') return speed > 0.55 ? 'trot' : 'walk'; return 'walk';
}
const GRAZE = { daisy: [[34.5, 150], [157, 176], [183, 208]], calf: [[36.5, 178], [185, 208]], snowy: [[101.6, 116.8], [119, 150], [172, 208]], cloud: [[117.5, 130], [190, 208]], puff: [[112, 128]], pebble: [[129.5, 131.3], [132.0, 133.8], [145.5, 160]], ginger: [[142.5, 150], [159, 208]], dot: [[88.5, 150]], rosie: [[84, 96]] };
const FEED_DEFAULT = V(FEED62.point[0], FEED62.y, FEED62.point[1]);
/** the setState() fields of one animal at t. ctx: { noseFor(id) -> V | null, jaw (0..1, the sound table), look: { p, w } } */
export function animalCues62(id, t, ctx = {}) {
  const o = { rest: 0, restB: null, roll: 0, rock: 0, mud: 0, air: 0, buck: 0, jump: 0, headDip: null, chew: 0, snuffle: 0, scratch: 0, scratchSide: 1, toss: 0, lift: 0, low: 0, shake: 0, tailSpin: 0, tail: 0, butt: 0, nose: null, noseW: 0, hop: 1 };
  const nose = (w, fixed) => { o.noseW = w; o.nose = (ctx.noseFor && ctx.noseFor(id)) || fixed; };
  let graze = wins(t, GRAZE[id] || [], 0.9, 0.9);
  if (id === 'daisy') {
    const nz = wn(t, 25.4, 28.5, 0.5, 0.7); nose(nz, FEED_DEFAULT); const bite = max(wn(t, 26.5, 26.85, 0.06, 0.1), wn(t, 28.1, 28.45, 0.06, 0.1));
    o.jaw = 0.9 * max(wn(t, 26.45, 26.65, 0.08, 0.04), wn(t, 28.05, 28.25, 0.08, 0.04)); o.low = max(wn(t, 25.3, 26.2, 0.2, 0.4), wn(t, 27.2, 28.0, 0.2, 0.4));
    o.chew = 0.9 * max(wn(t, 26.9, 33.0, 0.3, 1.0), graze); o.lift = 0.5 * wn(t, 184.8, 188.5, 0.4, 0.6);
    o.headDip = nz > 0.02 ? 0.1 + 0.18 * bite : (graze > 0.05 ? graze : (t > 28.5 && t < 34 ? 0.1 : null));
  } else if (id === 'calf') {
    o.buck = max(wn(t, 30.2, 30.55, 0.08, 0.15), 0.6 * wn(t, 30.65, 30.95, 0.08, 0.15)); o.air = 0; // all four hooves stay planted: the rump kicks up about the front hooves (rotation), no flight
    nose(wn(t, 31.2, 33.0, 0.5, 0.7), V(-2.45, 0.6, 4.75)); o.headDip = o.noseW > 0.05 ? null : (graze > 0.05 ? graze : null); o.chew = 0.7 * graze + 0.5 * wn(t, 31.2, 33.0, 0.5, 0.7);
    o.lift = 0.3 * wn(t, 22.8, 29.8, 0.6, 0.6) * (1 - o.buck);
  } else if (id === 'rosie') {
    const plop = ramp(t, 68.92, 69.35), up = ramp(t, 71.6, 72.5); o.rest = plop * (1 - up); o.roll = wn(t, 69.4, 71.8, 0.3, 0.4); o.rock = o.roll;
    o.mud = 0.85 * ramp(t, 69.5, 72.0) + 0.15 * ramp(t, 72.0, 76.0); o.tailSpin = max(wn(t, 69.6, 71.7, 0.3, 0.3), wn(t, 80.9, 82.4, 0.2, 0.4)); o.shake = wn(t, 80.5, 81.65, 0.1, 0.25);
    o.jump = 0.075 * sin(PI * clamp((t - 75.92) / 0.5)) * (t > 75.9 && t < 76.45 ? 1 : 0); o.headDip = max(wn(t, 64.4, 65.6, 0.4, 0.4) * 0.8, wn(t, 76.5, 79.4, 0.5, 0.5) * 0.55, graze * 0.9, wn(t, 66.4, 67.3, 0.3, 0.3) * 0.5); o.snuffle = max(wn(t, 64.4, 65.6, 0.4, 0.4), wn(t, 76.5, 79.4, 0.5, 0.5)); o.chew = 0.3 * o.snuffle;
    if (o.headDip < 0.02) o.headDip = null; o.tail = 0.15;
  } else if (id === 'dot') {
    const snuf = wn(t, 66.0, 68.0, 0.4, 0.5), eat = wn(t, 72.6, 76.4, 0.4, 0.6); o.snuffle = snuf; o.headDip = max(snuf * 1.0, eat * 1.0, graze * 0.8); o.chew = max(eat * 0.9, graze * 0.4);
    const flop = ramp(t, 79.2, 79.9) * (1 - ramp(t, 87.6, 88.5)); o.rest = flop; o.roll = 0.35 * wn(t, 79.6, 81.0, 0.3, 0.5); o.tail = max(0.9 * wn(t, 79.9, 86.5, 0.2, 0.6), 0.4 * eat); // a quick wag, not Rosie's spin
    o.lift = 0.5 * wn(t, 77.9, 78.5, 0.15, 0.2); if (o.headDip < 0.02) o.headDip = null;
  } else if (id === 'snowy') {
    o.rest = 1 - ramp(t, 99.8, 100.7); o.restB = 1 - ramp(t, 99.4, 100.1); // hind end first, the forehand follows
    o.headDip = graze > 0.05 ? graze : null; o.chew = 0.6 * graze + 0.3 * wn(t, 100.7, 104, 0.4, 1); o.lift = 0.45 * wn(t, 109.9, 111.2, 0.2, 0.4); o.butt = 0; o.hop = 1;
  } else if (id === 'puff') {
    o.rest = 1 - ramp(t, 100.2, 101.0); o.restB = 1 - ramp(t, 99.9, 100.6);
    nose(wn(t, 106.8, 108.6, 0.4, 0.6), V(1.5, 0.55, 0.0)); o.lift = 0.25 * wn(t, 105.0, 106.8, 0.5, 0.4); o.headDip = o.noseW > 0.05 ? null : (graze > 0.05 ? graze : null); o.chew = 0.5 * graze; if (t > 116 && t < 120) o.low = 0;
  } else if (id === 'cloud') {
    o.rest = 1 - ramp(t, 100.3, 101.1); o.restB = 1 - ramp(t, 100.0, 100.7); o.butt = max(wn(t, 116.85, 117.3, 0.1, 0.12), 0); o.headDip = graze > 0.05 ? graze : null; o.chew = 0.5 * graze; o.lift = 0.3 * wn(t, 102.8, 103.4, 0.2, 0.2);
  } else if (id === 'ginger') {
    o.toss = max(wn(t, 128.54, 129.2, 0.12, 0.25), wn(t, 133.9, 134.5, 0.12, 0.25), wn(t, 135.7, 136.3, 0.12, 0.25), wn(t, 141.4, 142.0, 0.12, 0.25));
    nose(wn(t, 140.6, 144.0, 0.5, 0.8), V(FEED62.rail[0], FEED62.rail[1], FEED62.rail[2])); o.headDip = o.noseW > 0.1 ? null : (graze > 0.05 ? graze : null); o.chew = 0.5 * graze;
  } else if (id === 'pebble') {
    const g1 = wn(t, 129.5, 131.3, 0.4, 0.5), g2 = wn(t, 132.0, 133.8, 0.4, 0.5); o.headDip = max(g1, g2, graze) * 1.0; o.chew = 0.8 * max(g1, g2, graze);
    o.scratch = wn(t, 142.0, 144.0, 0.4, 0.5); o.scratchSide = -1; o.lift = 0.25 * wn(t, 125.6, 126.6, 0.3, 0.4) + 0.3 * wn(t, 131.3, 132.0, 0.2, 0.2); if (o.headDip < 0.02) o.headDip = null;
  }
  if (o.headDip != null && o.headDip < 0.02) o.headDip = null;
  return o;
}
/** droplets of a shake-off: n beads leaving the body in a spray (positions for an instanced mesh of 6 mm spheres). a: the animal (holder), t0 / dur: the shake window */
export function shakeDrops62(a, t, t0 = 80.5, dur = 1.15, n = 28) {
  const out = []; if (t < t0 || t > t0 + dur + 0.8) return out; const p = a.holder.position, hd = a.state.heading; const R = rng(t0 * 7);
  for (let i = 0; i < n; i++) { const ang = hd + (R() * 2 - 1) * PI, sp = 0.9 + 0.8 * R(), y0 = 0.14 + 0.1 * R(), vy = 0.5 + R() * 0.7; const age = t - (t0 + (i / n) * dur); if (age < 0 || age > 0.65) continue;
    out.push([p.x + cos(ang) * 0.1 + sin(ang) * sp * age, max(0, p.y + y0 + vy * age - 4.9 * age * age), p.z - sin(ang) * 0.1 + cos(ang) * sp * age, 1 - age / 0.65]); }
  return out;
}
