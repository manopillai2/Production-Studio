// Episode 61 draft-11 (v2b-beasts, 17 Dec 2026): the detailed cow and lamb, ep 61 ONLY (ep 58's Manger58Beast / Kings beasts untouched).
// Models: storage/media/episode-61-cast/cow61.glb, lamb61.glb, built in Blender by projects/ep61-away-in-a-manger-v2/chars/beasts61.py:
//   one continuous body each (cow: chest, barrel, hook bones, udder, dewlap, jointed legs with knees / hocks and cloven hooves, tail
//   with tuft, soft muzzle, horn nubs, brown patches on cream + short-hair normal map; lamb: many overlapping wool tufts + a curl
//   normal map, dark muzzle, slim legs, dark hooves), drawn eyes with lid caps (morphs blinkL / blinkR), a flank morph 'breathe'.
//   Bones: Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL/R, Tail1.., FrontUp/FrontLo/FrontCan/FrontHoof L/R, RearThigh/RearShin/RearCan/RearHoof L/R.
// Same surface as Manger58Beast for the stage (group, state, setState, headPoint, nosePoint, kind) and as a Roof45Rig Actor for the
// checks (b, holder, restPos, restQ, pos, morphs with eyeBlinkLeft; paw aliases FrontPawL.. = the hoof bones).
// Pose (pose61, from Manger61Pets.poseBeast): hooves put on the support by two-bone IK (upper + lower leg to the knee / hock, the
// cannon kept upright, the hoof level), breathing as the flank morph at the species rate, cud chewing (sideways grind), ear flicks at
// irregular times + cues, head turns with limits (yaw <= 0.9 rad cow / 1.0 lamb, split neck / head), tail swish (cow) / wiggle (lamb),
// the lamb's diagonal-pair walk with world-anchored hooves (PetPath gait), its lying down / getting up (legs folded under, belly on the pad).
import * as THREE from 'three';
import { Actor } from './Roof45Rig.js';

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
function sched(t, seed, a, b) { let c = noise(0.5, seed) * b, k = 0, last = -99, lk = -1; while (c <= t) { last = c; lk = k; k++; c += a + (b - a) * noise(k, seed); } return [last, lk, c]; }
function flickAt(t, seed, a, b, dur, cue = -99) { const [s] = sched(t, seed, a, b); let v = 0; for (const c of [s, cue]) { const f = t - c; if (f >= 0 && f < dur) v = max(v, sin(PI * f / dur)); } return v; }

// species: target height (m, the old beasts' measured standing tops: cow 1.205-1.224, lamb 0.449), head limits, tail, faces (model space before scale)
export const BEAST61 = {
  cow: { file: 'episode-61-cast/cow61', H: 1.21, yawMax: 0.9, pitchMin: -0.45, pitchMax: 0.5, head: [0, 1.2, 1.05], nose: [0, 0.97, 1.45], tails: 4, breathe: 0.2, stride: 0.9, walkDip: 0.03 },
  lamb: { file: 'episode-61-cast/lamb61', H: 0.449, yawMax: 1.0, pitchMin: -0.5, pitchMax: 0.6, head: [0, 0.385, 0.235], nose: [0, 0.36, 0.325], tails: 2, breathe: 0.2, stride: 0.22, walkDip: 0.02 },
};
const LEGS = [['FL', 'FrontUpL', 'FrontLoL', 'FrontCanL', 'FrontHoofL', true, 0], ['RR', 'RearThighR', 'RearShinR', 'RearCanR', 'RearHoofR', false, 0],
  ['FR', 'FrontUpR', 'FrontLoR', 'FrontCanR', 'FrontHoofR', true, 0.5], ['RL', 'RearThighL', 'RearShinL', 'RearCanL', 'RearHoofL', false, 0.5]];
const PAW = { FrontPawL: 'FrontHoofL', FrontPawR: 'FrontHoofR', RearPawL: 'RearHoofL', RearPawR: 'RearHoofR' };

export class Beast61 {
  /** load(rel) -> Promise<scene> (the stage's GLB loader) */
  static async create(kind, load) { return new Beast61(kind, await load(BEAST61[kind].file)); }
  constructor(kind, scene) {
    this.kind = kind; this.v61 = true; this.P = BEAST61[kind];
    const A = new Actor(scene, `manger61-${kind}`); this.A = A;
    this.k = this.P.H / max(0.05, A.H); // the model scaled to the old beast's standing height (camera framings kept)
    this.group = A.holder; this.holder = A.holder; this.b = A.b; this.morphs = A.morphs; this.restPos = A.restPos; this.restQ = A.restQ;
    for (const [alias, bone] of Object.entries(PAW)) if (A.b[bone]) { A.b[alias] = A.b[bone]; A.restPos[alias] = A.restPos[bone]; A.restQ[alias] = A.restQ[bone]; }
    for (const m of A.morphs) { const D = m.morphTargetDictionary; if ('blinkL' in D) { D.eyeBlinkLeft = D.blinkL; D.eyeBlinkRight = D.blinkR; } m.morphTargetInfluences.fill(0); }
    scene.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) { mm.metalness = 0; } });
    // rest geometry in the model frame (holder at the origin, unscaled): hoof sole offsets, knee-to-fetlock vectors, face points on the Head bone
    A.holder.updateMatrixWorld(true);
    this.leg = {}; for (const [key, up, lo, can, hoof] of LEGS) { const H = A.restPos[hoof], C = A.restPos[can]; this.leg[key] = { sole: H.y, knee: C.clone().sub(H), hoofRest: H.clone() }; }
    const head = A.b.Head; this.faceHead = head.worldToLocal(V(...this.P.head)); this.faceNose = head.worldToLocal(V(...this.P.nose));
    this.state = { x: 0, z: 0, y: 0, heading: 0, speed: 0, walk: null, ground: null, look: null, lookWeight: 1, headYaw: null, headDip: null, lift: 0, low: 0, chew: 0, eyes: 1, flickAt: -99, rest: 0 };
    this.headPoint = V(); this.nosePoint = V(); this.bounds = kind === 'cow' ? { radius: 1.3, halfLength: 1.15, halfWidth: 0.4 } : { radius: 0.4, halfLength: 0.26, halfWidth: 0.14 };
    this.path = null; this.seed = kind === 'cow' ? 5 : 3; this.stats = {};
    this.pose61(0, {});
  }
  setState(s) { Object.assign(this.state, s); return this; }
  pos(name) { return this.A.pos(name); } // (the checks read a rigged animal through b / pos / restPos / restQ / morphs)
  pose(t) { return this.pose61(t, {}); }
  morph(name, v) { for (const m of this.morphs) { const D = m.morphTargetDictionary; if (name in D) m.morphTargetInfluences[D[name]] = clamp(v); } }

  /** o: { bw (breath -0.45..0.9 from breathWave), ear: [a, b] s, tail: 'swish'|'wiggle', chew (cow), lying } */
  pose61(t, o = {}) {
    const S = this.state, A = this.A, P = this.P, k = this.k, kind = this.kind, sd = this.seed;
    const support = S.ground || (() => S.y || 0);
    const rest = kind === 'lamb' ? clamp(S.rest) : 0; const down = smooth(rest);
    const yawQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S.heading);
    // root: on the support under the body; lying lamb lowered so the belly rests on the pad (body bottom at rest about 0.155 m model)
    // standing, the root goes on the LOWEST support under the four hooves (walking off the nest pad the front hooves met the floor 4.6 cm
    // lower than the pad under the body: 2-3 cm hover); the other legs bend to their higher ground. Lying: the support under the body.
    let floorH = support(S.x, S.z); if (rest < 1) { let m = Infinity; for (const [, , , , hoof] of LEGS) { const r = this.leg ? this.leg[LEGS.find((L) => L[4] === hoof)[0]].hoofRest : null; if (!r) continue; const w = V(r.x * this.k, 0, r.z * this.k).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S.heading)).add(V(S.x, 0, S.z)); m = min(m, support(w.x, w.z)); } if (Number.isFinite(m)) floorH = lerp(m, floorH, smooth(rest)); }
    const floor0 = floorH; const walkK = clamp((S.speed || 0) / 0.05);
    const dip = kind === 'lamb' ? down * 0.108 * k : 0; // lying: belly on the pad (0.125 put the lowest wool 1.7 cm into it)
    A.reset(); A.holder.position.set(S.x, floor0 - dip - walkK * P.walkDip * k, S.z); A.holder.rotation.set(0, S.heading, 0, 'YXZ'); A.holder.scale.setScalar(k); // walking, the legs flex (straight rest legs cannot reach a hoof +-7 cm fore and aft: 3 cm hover)
    A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    // body sway with the walk, a little roll lying
    if (walkK > 0.01 && S.walk != null) { const ph = S.walk / (P.stride * k) * TAU; A.turn('Hips', 0, 0, sin(ph) * 0.025 * walkK); A.turn('Chest', 0, sin(ph) * 0.02 * walkK, 0); }
    if (down > 0.01) A.turn('Hips', 0, 0, down * 0.06);
    // breathing: the flank morph at the stage's rate (bw from Manger61Pets.breathWave) + a slight chest lift
    const bw = o.bw ?? 0; this.morph('breathe', clamp((bw + 0.45) * P.breathe * (1 + 0.3 * down)));
    A.turn('Chest', -0.004 * bw, 0, 0);
    // head: look (yaw / pitch within limits), lift / low (cow), idle held drifts, lying lamb's head lower
    let yaw = S.headYaw, pitch = S.headDip;
    if (S.look && yaw == null) {
      const hp = this.headPoint.lengthSq() > 1e-6 ? this.headPoint : A.pos('Head'); const d = S.look.clone().sub(hp).applyQuaternion(A.hq.clone().invert());
      const raw = atan2(d.x, d.z); const back = 1 - clamp((abs(raw) - 1.7) / 1.1); // behind: let go smoothly, never flipped
      yaw = clamp(raw, -P.yawMax, P.yawMax) * S.lookWeight * back; pitch = clamp(-atan2(d.y, hypot(d.x, d.z)) * 1.2, P.pitchMin, P.pitchMax) * S.lookWeight * back;
    }
    yaw = (yaw ?? 0) + held(t, sd, 3.1) * 0.06; pitch = (pitch ?? 0) + held(t, sd + 2, 3.7) * 0.03;
    const lift = clamp(S.lift), low = clamp(S.low);
    pitch += -0.3 * lift - 0.2 * low + down * 0.12 + (kind === 'cow' ? -0.12 : 0); yaw = clamp(yaw, -P.yawMax, P.yawMax); pitch = clamp(pitch, P.pitchMin - 0.1, S.headDip != null ? 1.2 : P.pitchMax + 0.2); // the stage's nibble / sniff dip may take the nose to the ground // the cow carries her head a little higher (the old cow's nose height)
    A.turn('Neck', pitch * 0.45, yaw * 0.45, 0); A.turn('Head', pitch * 0.55, yaw * 0.55, held(t, sd + 5, 4.1) * 0.04);
    this.stats.yaw = yaw; this.stats.pitch = pitch;
    // jaw: cud (cow: sideways grind ~60 / min with a small open), the low (open), the lamb's nibble
    const chew = clamp(o.chew ?? S.chew ?? 0); const cyc = 0.5 - 0.5 * cos(TAU * t / (kind === 'cow' ? 1.0 : 0.45));
    A.turn('Jaw', max(chew * (kind === 'cow' ? 0.06 : 0.08) * cyc, low * 0.2 * (0.6 + 0.4 * sin(t * PI / 1.4))), kind === 'cow' ? chew * 0.07 * sin(TAU * t / 1.0 + 1.0) : 0, 0);
    // ears: a relaxed droop that drifts, flicks at irregular times per ear and on the stage's cues
    const [ea, eb] = o.ear || [4, 12]; const fl = flickAt(t, sd * 3, ea, eb, 0.34, S.flickAt), fr = flickAt(t, sd * 3 + 7, ea, eb, 0.34, S.flickAt + 0.12);
    A.turn('EarL', held(t, sd + 9, 5) * 0.08 + fl * 0.35 * sin(t * 30), held(t, sd + 11, 6) * 0.1, -0.12 - fl * 0.4); A.turn('EarR', held(t, sd + 13, 5) * 0.08 + fr * 0.35 * sin(t * 30 + 1), held(t, sd + 15, 6) * 0.1, 0.12 + fr * 0.4);
    // tail: chain with a lag (cow swish in bouts, lamb wiggle)
    let tz = held(t, sd + 17, 5) * 0.05, tx = 0, env = 0, f = 1.2;
    if ((o.tail || (kind === 'cow' ? 'swish' : 'wiggle')) === 'swish') { const [s0, i0] = sched(t, sd + 70, 4, 13); const d = 1.3 + 0.9 * noise(i0, 3); const u = (t - s0) / d; env = u > 0 && u < 1 ? sin(PI * u) : 0; f = 1 + noise(i0, 9); tz += (noise(i0, 7) > 0.5 ? 1 : -1) * (0.3 + 0.2 * noise(i0, 5)) * env; tx = 0.1 * env; }
    else { const [s0] = sched(t, sd + 80, 6, 20); const u = (t - s0) / 1.2; env = u > 0 && u < 1 ? sin(PI * u) : 0; f = 3.2; tx = 0.15 * env; }
    for (let i = 1; i <= P.tails; i++) A.turn(`Tail${i}`, tx * (i === 1 ? 1 : 0.4) - down * 0.1, (i === 1 ? tz : 0) + env * 0.35 * sin(TAU * f * t - i * 0.8) * (kind === 'cow' ? 1 : 1.2), 0);
    // eyes: blinks + the stage's eyes (1 open)
    const shut = max(blinks(t, sd * 7 + 3), 1 - clamp(S.eyes ?? 1)); this.morph('blinkL', shut); this.morph('blinkR', shut);
    // legs: hooves on the support (standing / walking), folded under the body lying
    A.holder.updateMatrixWorld(true);
    const stance = {}; const C = P.stride * k, beta = 0.6;
    for (const [key, up, lo, can, hoof, front, ph] of LEGS) {
      const L = this.leg[key]; const r = L.hoofRest;
      const standAt = () => { const w = V(r.x * k, 0, r.z * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); w.y = support(w.x, w.z) + L.sole * k; return w; };
      let target = standAt(); let lifted = 0;
      if (walkK > 1e-3 && this.path && S.walk != null) { // world-anchored diagonal-pair walk (as Manger61Pets.posePet)
        const u = S.walk / C + ph; const n = floor(u); const x = u - n;
        const anchor = (cyc) => { const Q = this.path.atGait((cyc - ph) * C); const oo = V(r.x * k, 0, r.z * k + C * beta * 0.5).applyAxisAngle(V(0, 1, 0), Q.heading); const w = V(Q.x + oo.x, 0, Q.z + oo.z); w.y = support(w.x, w.z) + L.sole * k; return w; };
        let wt; if (x < beta) wt = anchor(n); else { const q = (x - beta) / (1 - beta); wt = anchor(n).lerp(anchor(n + 1), smooth(q)); lifted = sin(PI * q); wt.y += lifted * 0.06 * P.H * 0.5; }
        target = target.lerp(wt, smooth(walkK));
      }
      // knee / hock target: the hoof target + the rest cannon (upright), folded when lying
      let knee = target.clone().add(L.knee.clone().multiplyScalar(k).applyQuaternion(yawQ));
      if (down > 0.01) { // lying: knee / hock on the pad beside the body, cannon folded flat under it
        const sg = r.x >= 0 ? 1 : -1; const kl = V(r.x * k * 1.05 + sg * 0.01, 0, (r.z + (front ? 0.02 : 0.035)) * k).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); kl.y = support(kl.x, kl.z) + 0.034 * k; // the knee's own radius (0.018: folded legs 1.7 cm into the pad)
        knee = knee.lerp(kl, down);
      }
      A.ik(up, lo, can, knee, A.dir(0, 0, front ? -1 : 1).addScaledVector(V(0, 1, 0), -0.15).normalize());
      A.level(can, down * (front ? 1.45 : -1.45)); // lying: the cannon folds flat (front back under the chest, hind forward)
      A.level(hoof, down * (front ? 1.2 : -1.2) - lifted * 0.4);
      stance[key] = lifted < 1e-3 && down < 0.5;
    }
    // anchors
    A.holder.updateMatrixWorld(true);
    this.headPoint.copy(A.b.Head.localToWorld(this.faceHead.clone())); this.nosePoint.copy(A.b.Head.localToWorld(this.faceNose.clone()));
    this.petState = { lying: down, stance }; this.v2State = { lying: o.lying ?? down };
    return this;
  }
  /** hoof soles vs the support (cm; + above): the hoof bone's height minus its rest sole offset, per leg */
  hoofReport() {
    const S = this.state; const support = S.ground || (() => S.y || 0); const out = {};
    for (const [key, , , , hoof] of LEGS) { const p = this.A.pos(hoof); out[key] = +((p.y - this.leg[key].sole * this.k - support(p.x, p.z)) * 100).toFixed(2); }
    return out;
  }
}
