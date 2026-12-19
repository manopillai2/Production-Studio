// Episode 61 "Away in a Manger" v2: the animals, all pure functions of song time.
//   Biscuit (dog) and Pepper (kitten): the ep 57/61 cast GLBs (named quadruped rig: Hips, Spine, Chest, Neck, Head, Front/Rear legs,
//     Ears, Tail), posed like Xmas57.posePet (copied, never edited): a diagonal-pair walk with planted paws (MOVE-06), sit, lie
//     (legs folded), curl (kitten), head looks, sniff, tail wag, ear flicks, blinks, breathing. The Tree5Pet kitten layer is written for
//     a different skeleton (joint_xx bones); its ideas (curl, purr breathing, yawn, ear twitch, head lift) are re-made here on the
//     named bones.
//   Doves (3): an opt-in COPY of the TwelveAnimals2.js dove (toy bird, merged vertex-coloured meshes), restyled white-lilac at about
//     0.28 m; perch idle, a look down, a bob and coo, and the dawn circle round the yard (<= 2 m/s, PLAN.md D1-D3).
//   The lamb and the cow are Manger58Beast instances (imported unchanged); the stage drives them (Manger61.js) and, since v2, layers
//     poseBeast() from here on top of their own pose (breathing, ears, tail, cud, a nest floor).
// v2-animals (17 Dec 2026, user feedback item 6 + the animal parts of item 3; measured with v2/animals/animals-check.mjs):
//   - CONTACT: every paw that bears weight is put on the support by two-bone IK (front elbows bend back, hind stifles forward, the paw
//     kept level), in walk, stand, sit and the lie; v1 hovered 1-3.5 cm while sitting and put the folded legs 7-9 cm into the ground lying.
//   - WALK: world-anchored paws. PetPath now gives a "gait" coordinate (metres walked + 0.12 m per radian turned), the stance paw stays
//     at the world spot where it touched down (the body pose at that gait value), so turning on the spot steps instead of sliding.
//     Headings turn at a limited rate (no snap at the start of a walk or at a corner; v1 snapped 30-60 deg in one frame).
//   - SIT pivots about the front paws (front paws stay, the rump goes down onto the ground); posture changes keep the paws planted.
//   - BREATHING at species rates (breaths / min keys, integrated so a rate change never jumps the phase), drawn as the ribcage
//     widening (Chest lateral scale, children compensated so no joint moves) and a small rise; depth varies per breath, a sigh now and then.
//   - HEAD: looks blend smoothly (no boolean switch-offs: v1 snapped the dog's head 960 deg/s at 150.4 s), idle glances at an uneven
//     rhythm, ear flicks at irregular times per ear, sniff twitches, a dog's head lifts while it lies awake, a kitten's re-tuck in sleep.
//   - TAIL: two oscillators cross-faded (relaxed / happy) instead of a frequency that changed with time (v1's chirp: the tail fluttered
//     at 30-50 Hz for a moment whenever the wag changed, 13.6 s, 244 s).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, floor } = Math; const TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), smooth(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
const fr = (x) => x - floor(x);
const hash = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const wrapA = (a) => atan2(sin(a), cos(a));

// ================================================================== v2-animals: shared signals
/** breaths completed by t for rate keys [[t, breaths per min], ...] (piecewise linear, constant outside): the integral of the rate */
export function breathCycles(t, keys) {
  if (!keys || !keys.length) return t * 0.4; let c = keys[0][1] / 60 * min(t, keys[0][0]);
  for (let i = 0; i + 1 < keys.length; i++) { const [ta, ra] = keys[i], [tb, rb] = keys[i + 1]; if (t <= ta) break; const u = min(t, tb) - ta; c += u * (ra + (ra + (rb - ra) * u / max(1e-6, tb - ta))) / 2 / 60; }
  const [tl, rl] = keys.at(-1); if (t > tl) c += (t - tl) * rl / 60; return c;
}
/** one breath, 0 (empty) .. ~1 (full): inhale 40 %, exhale 45 %, a rest; depth 0.87-1.13 per breath, about one breath in 14 a sigh (x1.35) */
export function breathWave(c, seed = 1) {
  const i = floor(c); const x = c - i; const depth = (0.87 + 0.26 * noise(i, seed)) * (noise(i, seed + 3.3) > 0.93 ? 1.35 : 1);
  return (x < 0.4 ? smooth(x / 0.4) : x < 0.85 ? 1 - smooth((x - 0.4) / 0.45) : 0) * depth;
}
/** irregular events: the start time of the last event <= t, its index, the next start. Gaps uniform in [a, b] s (seeded) */
export function sched(t, seed, a, b, t0 = 0) { let c = t0 + noise(0.5, seed) * b, k = 0, last = -99, lk = -1; while (c <= t) { last = c; lk = k; k++; c += a + (b - a) * noise(k, seed); } return [last, lk, c]; }
/** an ear (or tail-tip) flick from irregular events + cue times: 0..1 over `dur` s */
function flickAt(t, seed, a, b, dur, cue = -99) { const [s] = sched(t, seed, a, b); let v = 0; for (const c of [s, cue]) { const f = t - c; if (f >= 0 && f < dur) v = max(v, sin(PI * f / dur)); } return v; }
/** look keys [t, target, weight, ease s] -> { p, w } with target positions blended (no jumps) and weights eased; resolve(target) -> Vector3|null */
export function petLook(t, keys, resolve, origin = null) {
  let w = 0, p = null; // with an origin (the animal's head) targets are blended as directions (3 m out), so a switch between a near and a far target never swings the head through a point beside it
  for (const [at, target, wt = 0.8, d = 0.8] of keys) { if (t < at) break; const kk = mj((t - at) / d); let q = target == null ? null : resolve(target); if (q && origin) q = q.clone().sub(origin).normalize().multiplyScalar(3).add(origin);
    if (q) { p = p && w > 1e-3 ? p.lerp(q, kk) : q; w = lerp(w, wt, kk); } else w = lerp(w, 0, kk); }
  return w > 1e-3 && p ? { p, w } : { p: null, w: 0 };
}

// ================================================================== quadruped pets (dog, kitten)
// species constants. girth: ribcage widening per breath (fraction of its width), rise: chest pitch (rad); sole: paw bone height above
// the sole at rest (measured from the GLBs: dog sole at y 0.000, kitten -0.004; paw bones at 0.021); lieDrop: root drop lying (m);
// sitPitch: the body pitch sitting (about the shoulder joints); sitDrop: extra drop of the root so the rump touches (m, measured);
// tuck: extra wrist fold of the curled forepaws (rad: the curled kitten's forepaws reached 3.5 cm into the basket's wicker wall)
export const PET = {
  dog: { girth: 0.05, rise: 0.007, sole: 0.021, lieDrop: 0.086, sitPitch: 0.5, sitDrop: 0.0, walkDip: 0.02, lieReach: 0.115, tuck: 0, glance: [7, 16, 0.42], ear: [4, 11], tail: { relax: [1.15, 0.16], happy: [2.6, 0.42] }, neckMax: 1.0 },
  cat: { girth: 0.05, rise: 0.006, sole: 0.025, lieDrop: 0.105, sitPitch: 0.5, sitDrop: 0.0, walkDip: 0.02, lieReach: 0.05, tuck: 0.6, glance: [9, 20, 0.35], ear: [3, 9], tail: { relax: [0.25, 0.22], happy: [0.6, 0.3] }, neckMax: 1.2 },
};
const LEGS4 = [['FL', 'FrontLegL', 'FrontLwrL', 'FrontPawL', true, 0], ['RR', 'RearUprR', 'RearLwrR', 'RearPawR', false, 0], ['FR', 'FrontLegR', 'FrontLwrR', 'FrontPawR', true, 0.5], ['RL', 'RearUprL', 'RearLwrL', 'RearPawL', false, 0.5]];
const _pq = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), Y = V(0, 1, 0), X = V(1, 0, 0);
/** the ribcage widening: Chest scaled sideways, its child bones scaled back and their joints kept where they were */
function girth(A, k) {
  const b = A.b.Chest; if (!b) return; const s = 1 + k; b.scale.set(s, 1, 1);
  for (const c of b.children) if (c.isBone) { c.position.x /= s; c.scale.set(1 / s, 1, 1); }
}
/** paw bone at world point p, the leg bent the natural way (front elbow back, hind stifle forward), the paw level on the floor */
function plantPaw(A, up, lwr, paw, p, front, yawQ, pitchPaw = 0) {
  A.ik(up, lwr, paw, p, A.dir(0, 0, front ? -1 : 1).addScaledVector(Y, -0.15).normalize());
  const b = A.b[paw]; const want = yawQ.clone().multiply(_q2.setFromAxisAngle(X, pitchPaw)).multiply(A.restQ[paw]);
  b.quaternion.copy(b.parent.getWorldQuaternion(_pq).invert().multiply(want)); b.updateMatrixWorld(true);
}

/** pose one pet. A: Actor (Roof45Rig) of pup.glb / kitten.glb. S: { kind: 'dog'|'cat', x, z, y? (root floor, else support), heading (rad),
 *  walk: { g (gait m), k, path: PetPath } | null, sit, lie, curl, stretch, look: Vector3|null, lookW, sniff, wag (0 relaxed .. 1 happy),
 *  flick (cue time of an ear flick), eyes (1 open), bpm: [[t, breaths/min], ...], headDown, yawn, knead, nestle (0..1), support(x, z) } */
export function posePet(A, S, t, ground, H = 0.46, seed = 4) {
  const P = PET[S.kind || 'dog']; const support = S.support || ground;
  const sit = clamp(S.sit || 0), lie = clamp(S.lie || 0), curl = clamp(S.curl || 0), down = max(lie, curl), stretch = clamp(S.stretch || 0);
  const walk = S.walk && S.walk.k > 1e-3 ? S.walk : null; const k = walk ? walk.k : 0;
  const floor0 = S.y ?? support(S.x, S.z); const yawQ = new THREE.Quaternion().setFromAxisAngle(Y, S.heading);
  // root: sit pivots about the front-paw line (front paws stay, the rump goes down); lie / curl lower the body onto the floor
  const sitK = sit * (1 - down); const pitch = -sitK * P.sitPitch + stretch * 0.12; const py = A.restPos.FrontLegL.y, pz = A.restPos.FrontLegL.z;
  const root = V(S.x, floor0 - down * P.lieDrop - sitK * P.sitDrop - k * P.walkDip, S.z); // walking, the legs flex a little (straight rest legs could not reach the paws +-6.7 cm fore and aft: up to 3.7 cm hover)
  { const dz = pz - (py * sin(pitch) + pz * cos(pitch)), dy = py - (py * cos(pitch) - pz * sin(pitch)); root.x += sin(S.heading) * dz; root.z += cos(S.heading) * dz; root.y += dy; } // pitch about the shoulder joints: the chest stays over the front paws, the rump goes down
  A.reset(); A.holder.position.copy(root); A.holder.rotation.set(pitch, S.heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
  // where each paw stands (world): the standing posture's paw under the body, on the support (the sit and stand share it)
  const standAt = (paw) => { const r = A.restPos[paw]; const w = V(r.x, 0, r.z).applyQuaternion(yawQ).add(V(S.x, 0, S.z)); w.y = support(w.x, w.z) + P.sole; return w; };
  // folded legs (lie / curl): v1's angles; lying, the paws then go onto the floor by IK (below)
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1;
    A.turn(`FrontLeg${s}`, -down * 1.25 * curl - stretch * 0.7, 0, curl * sg * 0.15); A.turn(`FrontLwr${s}`, down * (0.9 + P.tuck) * curl + stretch * 0.2); A.turn(`FrontPaw${s}`, down * (0.3 + P.tuck * 0.6) * curl);
    A.turn(`RearUpr${s}`, -down * 1.1 * curl, 0, -curl * sg * 0.2); A.turn(`RearLwr${s}`, down * 1.9 * curl); A.turn(`RearPaw${s}`, -down * 0.5 * curl);
  }
  // breathing: rate keys integrated, the ribcage widens, the chest lifts a little
  const bw = breathWave(breathCycles(t, S.bpm), seed) - 0.45; girth(A, P.girth * bw * (1 + 0.3 * down)); A.turn('Chest', -P.rise * bw, 0, 0);
  if (curl > 0.01) { A.turn('Spine', 0, curl * 0.5, 0); A.turn('Chest', 0, curl * 0.38, 0); } // v2: the curl's head turn kept inside a cat's range (v1: head 137 deg from the body; now spine + neck + head about 95 deg)
  if (stretch > 0.01) A.turn('Spine', -stretch * 0.35, 0, 0);
  // head: the look (smooth weight), idle held looks, irregular glances, sniff twitches, the lying dog's head lifts, the kitten's re-tuck
  const sniff = clamp(S.sniff || 0); let hd = clamp(S.headDown || 0);
  const awakeLying = lie * clamp(S.eyes ?? 1);
  { const [s0, i0] = sched(t, seed + 21, 16, 34, 150); const d = 2.4 + 1.6 * noise(i0, seed + 22); const lift = win(t, s0, s0 + d, 0.9, 1.0) * awakeLying; hd *= 1 - 0.75 * lift; }
  const nestle = (() => { if (curl < 0.5 || (S.eyes ?? 0) > 0.5) return 0; const [s0] = sched(t, seed + 31, 22, 40); const u = (t - s0) / 2.2; return u > 0 && u < 1 ? sin(PI * u) : 0; })();
  const [g0, gi] = sched(t, seed + 11, P.glance[0], P.glance[1]); const gd = 1.4 + 1.8 * noise(gi, seed + 12); const gsgn = noise(gi, seed + 13) > 0.5 ? 1 : -1;
  const glance = win(t, g0, g0 + gd, 0.8, 0.9) * gsgn * P.glance[2] * (0.5 + 0.5 * noise(gi, seed + 14)) * (1 - curl * 0.8) * (1 - sniff);
  const lw0 = (S.lookW ?? 0.8) * (1 - curl * 0.7) * (1 - sniff) * (1 - smooth(hd / 0.8)); const lw = S.look ? lw0 : 0;
  const twitch = sniff * 0.03 * sin(TAU * 5.2 * t) * (0.5 + 0.5 * sin(TAU * 0.7 * t + seed));
  A.turn('Neck', sitK * 0.3 + sin(t * 2.2 + seed) * 0.015 + sniff * 0.9 + twitch + hd * 0.7 + curl * 0.5 - stretch * 0.3 - nestle * 0.12, curl * 0.3 + glance * 0.45 * (1 - lw), 0);
  if (lw > 0.01) A.look(S.look, lw);
  A.turn('Head', sniff * 0.4 + hd * 0.4 + curl * 0.3 - stretch * 0.25 + sitK * 0.15 - nestle * 0.08, held(t, seed, 2.6) * 0.1 * (1 - curl) + curl * 0.25 + glance * 0.55 * (1 - lw), held(t, seed + 5, 3.4) * 0.07 * (1 - down * 0.7));
  // ears: irregular flicks per ear (+ the stage's cue flick); the kitten's twitch is shorter
  const fd = S.kind === 'cat' ? 0.22 : 0.32;
  A.turn('EarL', 0, 0, flickAt(t, seed + 41, P.ear[0], P.ear[1], fd, S.flick) * 0.35); A.turn('EarR', 0, 0, -flickAt(t, seed + 47, P.ear[0], P.ear[1], fd, (S.flick ?? -99) + 0.12) * 0.25);
  // v2b-dogcat: the floppy ear's lower flap (pup2 bones EarL2 / EarR2; absent on the old GLBs, so nothing changes there): it follows
  // the flick 0.09 s late (follow-through), swings against a glance, and bounces with each step of the walk (two per gait cycle)
  if (A.b.EarL2 && !globalThis.M61_PETS_NOBEND) for (const [s, sg, sd, cue] of [['L', 1, 41, S.flick], ['R', -1, 47, (S.flick ?? -99) + 0.12]]) {
    const late = flickAt(t - 0.09, seed + sd, P.ear[0], P.ear[1], fd, cue); const bob = walk ? k * sin(TAU * walk.g / (H * 0.5) * 2 + (sg > 0 ? 0 : 0.5)) * 0.1 : 0;
    A.turn(`Ear${s}2`, bob, 0, sg * late * 0.3 - glance * 0.2); }
  // tail: relaxed and happy oscillators cross-faded (never a frequency that changes with time); the kitten's tip flicks in its sleep
  const e = clamp(S.wag ?? 0.35); const [rf, ra] = P.tail.relax, [hf, ha] = P.tail.happy; const awake = clamp(S.eyes ?? 1);
  for (let i = 1; i <= 3; i++) { if (!A.b[`Tail${i}`]) continue; const lag = i * 0.7;
    let y = (sin(TAU * rf * t - lag) * ra * (1 - e) + sin(TAU * hf * t - lag) * ha * e) * (0.35 + 0.65 * awake) * (1 - curl * 0.8) + curl * 0.5;
    if (S.kind === 'cat' && i === 3) y += flickAt(t, seed + 61, 5, 14, 0.45) * 0.35 * (curl > 0.5 ? 1 : 0.4);
    A.turn(`Tail${i}`, down * 0.15, y, 0); }
  // the paws: stance on the support (stand / sit / walk), folded lying paws put on the floor beside / ahead of the body
  A.holder.updateMatrixWorld(true);
  const C = H * 0.5, beta = 0.58; const state = { lying: down, sit, stance: {} };
  for (const [key, up, lwr, paw, front, ph] of LEGS4) {
    if (!A.b[paw]) continue; let target = standAt(paw); let pawPitch = 0; let planted = down < 0.5;
    if (walk && walk.path) { // world-anchored diagonal-pair walk: stance paw where it touched down, swing between two touchdowns
      const u = walk.g / C + ph; const n = floor(u); const x = u - n; const r = A.restPos[paw];
      const anchor = (cyc) => { const Q = walk.path.atGait((cyc - ph) * C); const o = V(r.x, 0, r.z + C * beta * 0.5).applyAxisAngle(Y, Q.heading); const w = V(Q.x + o.x, 0, Q.z + o.z); w.y = support(w.x, w.z) + P.sole; return w; };
      let wt; if (x < beta) wt = anchor(n); else { const q = (x - beta) / (1 - beta); const a = anchor(n), b = anchor(n + 1); wt = a.lerp(b, smooth(q)); wt.y += sin(PI * q) * H * 0.038; pawPitch = -sin(PI * q) * 0.5; }
      // the walk fades in and out by diagonal pairs (a settling step, the paw lifted, never dragged)
      const kp = ph < 0.25 ? smooth(clamp(k * 2)) : smooth(clamp(k * 2 - 1)); const lift = sin(PI * kp) * 0.022 * (kp > 0 && kp < 1 ? 1 : 0);
      target = target.lerp(wt, kp); target.y += lift; planted = x < beta || kp < 1e-3;
      if (kp > 0 && kp < 1) planted = false;
    }
    if (down > 0.01) { // lying: forepaws ahead of the chest (sphinx), hind paws beside the hips, on the floor
      const r = A.restPos[paw]; const sg = r.x >= 0 ? 1 : -1; const lp = front ? V(r.x * 1.1, 0, r.z + P.lieReach) : V(r.x + sg * 0.05, 0, r.z + 0.085); lp.applyQuaternion(yawQ).add(V(S.x, 0, S.z)); lp.y = support(lp.x, lp.z) + P.sole * 0.6;
      const wl = smooth((lie - 0.15) / 0.7) * (1 - curl); target = target.lerp(lp, wl); if (front) pawPitch = 0.2 * wl;
      if (wl > 0.02 && wl < 0.98 && curl < 0.5) { target.y += sin(PI * wl) * 0.025; planted = false; } // lying down / getting up: the paws are lifted to their new places, not dragged (v1 / first pass: 4 cm)
    }
    const wIK = curl > 0.01 ? 1 - smooth(curl / 0.6) : 1; // curled kitten: v1's tucked paws (they rest in the hay); lying, a paw target never goes into the bed (gate replica: the waking kitten's paws 2-3.4 cm in the hay)
    if (wIK > 1e-3) { if (wIK < 1) target = A.pos(paw).lerp(target, wIK); if (down > 0.01) target.y = max(target.y, support(target.x, target.z) + P.sole * 0.8); plantPaw(A, up, lwr, paw, target, front, yawQ, pawPitch); }
    state.stance[key] = planted && wIK > 0.99;
  }
  // kneading (kitten): the forepaws press in turn
  const knead = clamp(S.knead || 0); if (knead > 0.01) for (const [s, o] of [['L', 0], ['R', PI]]) A.turn(`FrontLwr${s}`, knead * 0.22 * max(0, sin(TAU * 1.4 * t + o)), 0, 0);
  const shut = max(blinks(t, seed * 7 + 3), 1 - clamp(S.eyes ?? 1));
  A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.5 * (S.eyes ?? 1), mouthSmileRight: 0.5 * (S.eyes ?? 1), cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: clamp(S.yawn || 0) * 0.5 + (S.pant || 0) * 0.15 });
  A.petState = state; A.holder.updateMatrixWorld(true);
}

/** a pet following polylines at fixed time windows. legs: [[t0, t1, [[x, z], ...]], ...] in time order; start [x, z, headingDeg];
 *  faces [[t, deg, dur]] when still. v2: sampled at 60 Hz up to `end`; the heading follows the travel direction (or the faces) through
 *  a rate-limited, damped turn (turnRate rad/s, tau s), and a gait coordinate g = metres walked + turnR * radians turned (for the paws) */
export class PetPath {
  constructor(start, legs, faces = [], { end = 290, turnRate = 1.6, tau = 0.22, turnR = 0.12 } = {}) {
    this.start = start; this.faces = faces; let x = start[0], z = start[1]; let done = 0;
    this.legs = legs.map(([a, b, pts]) => { const P = [[x, z], ...pts]; const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = { a, b, P, s, len: s.at(-1), before: done }; done += L.len; [x, z] = P.at(-1); return L; });
    const dt = 1 / 60; const n = Math.ceil(end / dt) + 2; this.dt = dt; this.T = { x: new Float32Array(n), z: new Float32Array(n), h: new Float32Array(n), g: new Float32Array(n) };
    let h = start[2] * PI / 180, g = 0, px = null, pz = null, want = h;
    for (let i = 0; i < n; i++) { const t = i * dt; const p = this.pos(t); let moving = false;
      if (px != null) { const d = hypot(p[0] - px, p[1] - pz); if (d > 0.0004 * 60 * dt) { want = atan2(p[0] - px, p[1] - pz); moving = true; } g += d; }
      if (!moving) for (const [ft, deg] of faces) if (t > ft) want = deg * PI / 180;
      const dh = wrapA(want - h); const step = clamp(dh * dt / tau, -turnRate * dt, turnRate * dt); h += step; g += abs(step) * turnR;
      this.T.x[i] = p[0]; this.T.z[i] = p[1]; this.T.h[i] = h; this.T.g[i] = g; px = p[0]; pz = p[1]; }
  }
  /** position on the polylines at t (eased along each leg, as v1) */
  pos(t) {
    let p = [this.start[0], this.start[1]];
    for (const L of this.legs) { if (t < L.a) break; const u = mj((t - L.a) / (L.b - L.a)); const s = u * L.len; let i = 1; while (i < L.P.length - 1 && L.s[i] < s) i++; const q = (s - L.s[i - 1]) / max(1e-6, L.s[i] - L.s[i - 1]); p = [lerp(L.P[i - 1][0], L.P[i][0], q), lerp(L.P[i - 1][1], L.P[i][1], q)]; }
    return p;
  }
  _i(t) { const f = clamp(t / this.dt, 0, this.T.x.length - 1.001); const i = floor(f); return [i, f - i]; }
  /** pose at t: { x, z, heading, walk: { g, dist (= g, v1 name), k, path } } */
  at(t) {
    const [i, f] = this._i(t); const T = this.T; const L = (a) => a[i] + (a[i + 1] - a[i]) * f;
    const g = L(T.g); const [j] = this._i(t - 0.12), [j2] = this._i(t + 0.12); const v = (T.g[j2] - T.g[j]) / max(1e-3, (j2 - j) * this.dt);
    return { x: L(T.x), z: L(T.z), heading: T.h[i] + wrapA(T.h[i + 1] - T.h[i]) * f, walk: { g, dist: g, k: smooth(v / 0.12), path: this } };
  }
  /** the body pose at gait coordinate g (binary search; where the gait stands still the first sample is returned) */
  atGait(g) {
    const G = this.T.g; let lo = 0, hi = G.length - 1; if (g <= G[0]) return { x: this.T.x[0], z: this.T.z[0], heading: this.T.h[0] }; if (g >= G[hi]) return { x: this.T.x[hi], z: this.T.z[hi], heading: this.T.h[hi] };
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (G[m] < g) lo = m; else hi = m; }
    const f = (g - G[lo]) / max(1e-9, G[hi] - G[lo]); return { x: lerp(this.T.x[lo], this.T.x[hi], f), z: lerp(this.T.z[lo], this.T.z[hi], f), heading: this.T.h[lo] + wrapA(this.T.h[hi] - this.T.h[lo]) * f };
  }
}

// ================================================================== v2-animals: the lamb and the cow (Manger58Beast, unchanged) layered
// Kings1Beast's own pose moves the whole body up and down 5 mm as its "breath" (cow 16 / min, lamb 29 / min; both 10 mm peak to peak),
// flicks the ears every 4.05 s exactly, swishes the cow's tail every 6.5 s exactly and wiggles the lamb's every 7.9 s. poseBeast() runs
// that pose, then: takes the 5 mm bob out (hips kept where the leg IK put them, so the hooves stay planted), breathes by widening the
// flank at the species rate, replaces the clockwork ears and tails with irregular ones, and gives the cow a 1.0 s cud chew with pauses.
const BEAST_BASE = { cow: { f: 1.7 }, lamb: { f: 3 } };
/** o: { bpm: [[t, bpm]...], girth (fraction), rise (m), dy (m, body only), ear: [a, b] s, tail: 'swish'|'wiggle', chew (0..1, cow: grinding) } */
export function poseBeast(M, t, o = {}) {
  if (M.v61) return M.pose61(t, { ...o, bw: breathWave(breathCycles(t, o.bpm), M.seed + 2) - 0.45 }); // v2b-beasts: the detailed ep 61 cow / lamb (Manger61Beasts.js)
  const B = M.beast; const kind = M.kind; const ph = B.seed * 1.7;
  const st = (B._v2 ??= { H: Object.fromEntries(Object.entries(B.legs).map(([k, L]) => [k, L.H.position.clone()])) });
  for (const [k, L] of Object.entries(B.legs)) { L.H.position.copy(st.H[k]); L.H.scale.set(1, 1, 1); } B.body.scale.set(1, 1, 1); B.neck.scale.set(1, 1, 1); B.tail.scale.set(1, 1, 1);
  M.pose(t);
  // 1-2: bob out, breath in
  const old = sin(t * BEAST_BASE[kind].f + ph) * 0.005; const bw = breathWave(breathCycles(t, o.bpm), B.seed + 2) - 0.45;
  const sx = 1 + (o.girth || 0) * bw; const dyB = -old + (o.rise || 0) * bw + (o.dy || 0);
  B.body.position.y += dyB; B.body.scale.set(sx, 1, 1); B.body.updateMatrix();
  const back = V(0, -dyB, 0).applyQuaternion(B.body.quaternion.clone().invert());
  for (const [k, L] of Object.entries(B.legs)) { const p0 = st.H[k]; L.H.position.set((p0.x + back.x) / sx, p0.y + back.y, p0.z + back.z); L.H.scale.set(1 / sx, 1, 1); }
  B.neck.scale.set(1 / sx, 1, 1); B.tail.scale.set(1 / sx, 1, 1); // (both sit on the midline, x 0: only their scale is given back)
  // 3: ears: Kings1's clockwork flick taken out, irregular flicks per ear in
  const [ea, eb] = o.ear || [4, 12];
  B.ears.forEach((e, i) => { const s = i ? -1 : 1; e.rotation.z -= -s * max(0, sin(t * 1.55 + ph + i * 2.2)) ** 18 * 0.45; e.rotation.z += -s * 0.42 * flickAt(t, B.seed * 3 + i * 7, ea, eb, 0.34); });
  // 4: tail
  if (o.tail === 'swish') { const [s0, i0] = sched(t, B.seed + 70, 4, 13); const d = 1.3 + 0.9 * noise(i0, 3); const u = (t - s0) / d; const env = u > 0 && u < 1 ? sin(PI * u) : 0; const amp = 0.35 + 0.22 * noise(i0, 5); const dir = noise(i0, 7) > 0.5 ? 1 : -1;
    B.tail.rotation.z = dir * amp * env * sin(u * TAU * (1 + noise(i0, 9))) + held(t, B.seed, 5) * 0.05; B.tail.rotation.x = 0.1 * env; }
  if (o.tail === 'wiggle') { const [s0] = sched(t, B.seed + 80, 6, 20); const u = (t - s0) / 1.2; const env = u > 0 && u < 1 ? sin(PI * u) : 0;
    B.tail.rotation.z = env * 0.4 * sin(TAU * 3.2 * (t - s0)) + held(t, B.seed + 2, 4) * 0.06; B.tail.rotation.x = 0.12 * env; }
  // 5: cow cud: the grind is mostly sideways, about 60 chews / min
  if (kind === 'cow' && o.chew != null) { const c = clamp(o.chew); const low = clamp(M.state.low); const cyc = 0.5 - 0.5 * cos(TAU * t / 1.0);
    B.jaw.rotation.x = max(c * 0.045 * cyc, low * 0.17 * (0.6 + 0.4 * sin(t * TAU / 1.4 * 0.5))); B.jaw.rotation.y = c * 0.065 * sin(TAU * t / 1.0 + 1.0); }
  M.group.updateMatrixWorld(true);
  const fp = kind === 'cow' ? B.cowFacePoints : B.lambFacePoints; const toW = (p) => B.head.localToWorld(V(p[0], p[1], p[2]).sub(B.headRest)); M.headPoint.copy(toW(fp.head)); M.nosePoint.copy(toW(fp.nose));
  M.v2State = { lying: o.lying || 0 };
  return M;
}
/** cud chewing in bouts of about 40-60 chews with a 4-6 s pause (swallow, the next bolus comes up): 0..1 */
export function cudChew(t, seed = 3) { const [s0, i0, next] = sched(t, seed, 42, 62); const pauseAt = next - (4 + 2 * noise(i0, seed + 1)); return 1 - win(t, pauseAt, next, 0.6, 0.6); }
/** the floor of the lamb's nest (Manger61Set LB): the straw pad, top 0.06 m, radius 0.40 m, on the stable floor */
export const nestFloor = (ground, cx, cz, top = 0.06, r = 0.40) => (x, z) => { const d = hypot(x - cx, z - cz); const g = ground(x, z); return d <= r ? max(g, top) : d < r + 0.03 ? max(g, lerp(top, g, (d - r) / 0.03)) : g; };

// ================================================================== doves: an opt-in copy of the TwelveAnimals2.js dove (dove kind only)
const MV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
const SPH = new THREE.SphereGeometry(1, 16, 12), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), CON = new THREE.ConeGeometry(1, 1, 12), SPH_LO = new THREE.SphereGeometry(1, 8, 6);
const sc3 = (s) => (typeof s === 'number' ? [s, s, s] : s);
class Acc {
  constructor() { this.l = []; }
  add(geo, col, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
    const g = geo.clone(); _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); const sc = sc3(s); _m4.compose(_v3.set(p[0], p[1], p[2]), _q, _s3.set(sc[0], sc[1], sc[2])); g.applyMatrix4(_m4);
    _c.set(col); const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.l.push(g.index ? g.toNonIndexed() : g); return this;
  }
  sph(col, p, s, r) { return this.add(SPH, col, p, s, r); }
  sl(col, p, s, r) { return this.add(SPH_LO, col, p, s, r); }
  cyl(col, p, rad, len, r) { return this.add(CYL, col, p, [rad, len, rad], r); }
  cone(col, p, rad, len, r) { return this.add(CON, col, p, [rad, len, rad], r); }
  tor(col, p, R, tube, r, arc = TAU, sc = [1, 1, 1]) { return this.add(new THREE.TorusGeometry(R, tube, 8, 24, arc), col, p, sc, r); }
  mesh(shadow = true) { const m = new THREE.Mesh(mergeGeometries(this.l, false), MV); m.castShadow = shadow; m.receiveShadow = shadow; return m; }
}
const G3 = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); if (parent) parent.add(g); return g; };
function eyeMesh(ex, ez, er, iris = '#3a2418') {
  const a = new Acc();
  for (const s of [-1, 1]) {
    a.sph('#ffffff', [s * ex, 0, ez], [er, er * 1.12, er * 0.62], [0, s * 0.35, 0]); a.sph(iris, [s * (ex - er * 0.04), -er * 0.02, ez + er * 0.38], [er * 0.68, er * 0.78, er * 0.42], [0, s * 0.3, 0]);
    a.sph('#0b0b10', [s * (ex - er * 0.06), -er * 0.04, ez + er * 0.52], [er * 0.4, er * 0.46, er * 0.36], [0, s * 0.3, 0]); a.sph('#ffffff', [s * (ex - er * 0.2), er * 0.22, ez + er * 0.68], [er * 0.17, er * 0.17, er * 0.1]);
  }
  return a.mesh(false);
}
const onEll = (rx, ry, rz, th, ph) => [rx * sin(th) * cos(ph), ry * cos(th), rz * sin(th) * sin(ph)];
function scaleRows(a, rx, ry, rz, rows, cols, th0, dth, span, w, h, colA, colB) { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const ph = PI / 2 + (c - (cols - 1) / 2) * (span / cols) + (r % 2 ? 0.5 : 0) * (span / cols); const th = th0 + r * dth; a.sl((r + c) % 2 ? colA : colB, onEll(rx, ry, rz, th, ph), [w, h, w * 0.55], [-(th - PI / 2) * 0.9, 0, 0]); } }
function wingMesh(side, u, col, col2, tipCol, big, o) {
  const a = new Acc(); const sx = side;
  a.sph(col, [sx * 0.2 * u * big, 0, -0.03 * u], [0.22 * u * big, 0.05 * u, 0.17 * u]); a.sph(col2, [sx * 0.13 * u * big, 0.025 * u, 0.0], [0.12 * u * big, 0.05 * u, 0.11 * u]);
  const nf = o.nf || 3; for (let k = 0; k < nf; k++) a.sph(tipCol, [sx * (0.33 + k * 0.025 * 3 / nf) * u * big, -0.005 * u, (-0.045 - 0.065 * 3 / nf * k) * u], [0.2 * u * big, 0.028 * u, 0.065 * u * 3 / nf], [0, sx * (-0.12 - 0.13 * 3 / nf * k), 0]);
  if (o.rows) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a.sl((r + c) % 2 ? o.rows[0] : o.rows[1], [sx * (0.07 + c * 0.06) * u * big, 0.032 * u + r * 0.002 * u, (0.07 - r * 0.045) * u], [0.032 * u * big, 0.014 * u, 0.026 * u]);
  return a.mesh();
}
function legMesh(u, L, col) {
  const a = new Acc(); a.cyl(col, [0, -L / 2, 0], 0.022 * u, L); a.sl(col, [0, -L * 0.55, -0.012 * u], [0.032 * u, 0.026 * u, 0.03 * u]);
  const t = new Acc(); for (let k = -1; k <= 1; k++) { t.sph(col, [k * 0.04 * u, 0.006 * u, 0.055 * u], [0.022 * u, 0.013 * u, 0.07 * u], [0, k * 0.3, 0]); t.sl('#fff2d8', [k * 0.047 * u, 0.006 * u, 0.12 * u], [0.011 * u, 0.009 * u, 0.014 * u]); } t.sph(col, [0, 0.006 * u, -0.03 * u], [0.018 * u, 0.012 * u, 0.04 * u]);
  return { shaft: a.mesh(), toes: t.mesh() };
}
// white-lilac restyle (PLAN.md 2.4); the toy heart on the chest of the ep 51 birds is left off (calmer, devotional)
const DOVE = { u: 0.25, body: '#e9e4f4', belly: '#fbf3f7', back: '#d6cfe8', head: '#efeaf8', beak: '#f2b4b0', leg: '#ee8fa2', wing: '#d9d2ea', wing2: '#fbf9fe', tail: '#d6cfe8', tail2: '#ffffff', L: 0.13 };
function makeDove(i, sizeMul) {
  const P = DOVE; const r = (k) => hash(2 * 50 + 7, i, k); const u = P.u * (0.95 + 0.1 * r(1)) * sizeMul; const L = P.L * u; const by = 0.30 * u; const hb = L + by * 0.88;
  const root = G3(null); const bp = G3(root, [0, hb, 0]); const body = new Acc();
  body.sph(P.body, [0, 0, 0], [0.34 * u, by, 0.37 * u]); body.sph(P.belly, [0, -0.07 * u, 0.1 * u], [0.28 * u, 0.24 * u, 0.27 * u]); body.sph(P.back, [0, 0.1 * u, -0.1 * u], [0.3 * u, 0.2 * u, 0.28 * u]);
  const tail = G3(bp, [0, 0.07 * u, -0.34 * u]); const tl = new Acc(); for (let q = -2; q <= 2; q++) { const a = q * 0.17; tl.sph(q % 2 ? P.tail : P.tail2, [sin(a) * 0.17 * u, 0, -cos(a) * 0.17 * u], [0.045 * u, 0.018 * u, 0.2 * u], [0, -a, 0]); }
  tail.add(tl.mesh()); tail.rotation.x = -0.25;
  const neck = G3(bp, [0, 0.2 * u, 0.22 * u]); const head = G3(neck, [0, 0.14 * u, 0.12 * u]); const hr = 0.24 * u;
  const ha = new Acc(); ha.sph(P.head, [0, 0, 0], [hr, hr * 0.97, hr]); ha.cone(P.beak, [0, -hr * 0.1, hr * 1.04], hr * 0.27, hr * 0.4, [PI / 2, 0, 0]);
  for (const s of [-1, 1]) ha.sph('#f7c3cc', [s * hr * 0.66, -hr * 0.22, hr * 0.66], [hr * 0.17, hr * 0.12, hr * 0.06], [0, s * 0.6, 0]);
  body.tor('#cfc6e6', [0, 0.1 * u, 0.2 * u], 0.17 * u, 0.028 * u, [PI / 2 + 0.35, 0, 0]);
  scaleRows(body, 0.27 * u, 0.24 * u, 0.3 * u, 3, 6, 1.55, 0.3, 1.7, 0.05 * u, 0.03 * u, '#fbeef4', '#f6e6ef');
  if (i === 0) for (let q = -1; q <= 1; q++) ha.sph('#f4f0fb', [q * hr * 0.12, hr * 0.98, -hr * 0.18], [hr * 0.08, hr * 0.26, hr * 0.1], [-0.4, 0, q * 0.25]);
  ha.sph('#fff8fb', [0, hr * 0.5, hr * 0.28], [hr * 0.6, hr * 0.38, hr * 0.5]);
  const bodyM = body.mesh(); bp.add(bodyM); head.add(ha.mesh());
  const jaw = G3(head, [0, -hr * 0.2, hr * 0.98]); { const ja = new Acc(); ja.cone(P.beak, [0, 0, hr * 0.2], hr * 0.22, hr * 0.42, [PI / 2, 0, 0]); jaw.add(ja.mesh()); }
  const eyes = eyeMesh(hr * 0.43, hr * 0.8, hr * 0.27); eyes.position.set(0, hr * 0.14, 0); head.add(eyes);
  const wing = [-1, 1].map((s) => { const w = G3(bp, [s * 0.30 * u, 0.12 * u, 0.0]); w.add(wingMesh(s, u, P.wing, P.wing2, P.wing2, 1.15, { rows: ['#e6e0f2', '#d8d0ea'], nf: 4 })); return w; });
  const leg = [], toes = []; for (const s of [-1, 1]) { const l = G3(bp, [s * 0.13 * u, L - hb, 0.02 * u]); const lm = legMesh(u, L, P.leg); l.add(lm.shaft); leg.push(l); const f = G3(l, [0, -L, 0]); f.add(lm.toes); toes.push(f); }
  root.name = `manger61_dove${i}`;
  return { i, u, L, hb, root, bp, bodyM, neck, head, eyes, jaw, tail, wing, leg, toes, hr, seed: r(99) };
}
/** hold-and-move signal in [-1, 1] (TwelveAnimals2.holdSig) */
function holdSig(t, seed, slot = 0.75, glide = 0.3) {
  const s = (seed * 1000) | 0; const chg = (k) => hash(s, k, 77) < 0.45 || (((k % 4) + 4) % 4) === 0; const last = (k) => { for (let q = 0; q < 4; q++) if (chg(k - q)) return k - q; return k - 3; };
  const uu = t / slot + seed * 13.7; const k = floor(uu); const f = (uu - k) * slot; const v = (kk) => hash(s, last(kk), 5) * 2 - 1; const cur = v(k);
  return chg(k) ? lerp(v(k - 1), cur, smooth(f / glide)) : cur;
}
/** 0..1 with a constant-speed middle and smooth ramps of fraction e at both ends (area-normalised) */
const trap = (u, e) => { const c = clamp(u); const v = 1 / (1 - e); if (c < e) return v * c * c / (2 * e); if (c > 1 - e) { const r = 1 - c; return 1 - v * r * r / (2 * e); } return v * (c - e / 2); };
const blinkAt = (t, seed) => { const P = 3.1 + seed * 2.3; const l = fr((t + seed * 17.3) / P) * P; return l < 0.16 ? sin(PI * l / 0.16) : 0; };

/** the three doves: perches, the look down, the bob and coo, the dawn circle. perches: [[x, y, z, headingDeg]];
 *  circle: { from, to, centre: [x, y, z], r, dir: +1|-1 } (one lap; the speed is reported by where(), checked <= 2 m/s) */
export class Doves61 {
  constructor({ perches, circle, scale = 1.1 }) {
    this.group = new THREE.Group(); this.group.name = 'manger61_doves'; this.perches = perches; this.circle = circle;
    this.birds = perches.map((p, i) => { const b = makeDove(i, scale); this.group.add(b.root); return b; });
  }
  /** world position, heading (rad) and flight state of dove i at t (takeoff, one lap, landing; staggered by 0.4 s per bird) */
  where(i, t) {
    const [px, py, pz, hd] = this.perches[i]; const C = this.circle; const perch = { p: V(px, py, pz), yaw: hd * PI / 180, fly: 0, speed: 0, flare: 0 };
    if (!C) return perch; const t0 = C.from + 0.3 * i, t1 = C.to - 2.4 + 0.15 * i; const up = 2.4, land = 2.4;
    if (t < t0 || t > t1 + land) return perch;
    const c = V(...C.centre); const a0 = atan2(pz - c.z, px - c.x); const R = C.r;
    const onC = (a) => V(c.x + R * cos(a), c.y + 0.25 * sin(a * 2), c.z + R * sin(a));
    const lapA = (tt) => a0 + C.dir * TAU * trap((tt - (t0 + up)) / (t1 - t0 - up), 0.12); // even speed, soft ends (peak = lap / (0.88 T))
    const at = (tt) => { if (tt <= t0) return perch.p.clone(); if (tt < t0 + up) { const k = mj((tt - t0) / up); const p = perch.p.clone().lerp(onC(a0), k); p.y += sin(PI * k) * 0.2; return p; }
      if (tt <= t1) return onC(lapA(tt)); if (tt >= t1 + land) return perch.p.clone(); const k = mj((tt - t1) / land); const p = onC(a0 + C.dir * TAU).lerp(perch.p, k); p.y += sin(PI * k) * 0.2; return p; };
    const p = at(t), q = at(t + 0.04); const vx = q.x - p.x, vz = q.z - p.z; const speed = hypot(vx, q.y - p.y, vz) / 0.04;
    const fly = smooth(ramp(t, t0, t0 + 0.25)) * (1 - smooth(ramp(t, t1 + land - 0.25, t1 + land)));
    return { p, yaw: hypot(vx, vz) > 1e-4 ? atan2(vx, vz) : perch.yaw, fly, speed, flare: win(t, t1 + land - 0.6, t1 + land + 0.2, 0.2, 0.3) };
  }
  /** cues: { lookDown(t) 0..1, bob(t) 0..1, coo(t) 0..1 } */
  pose(t, cues = {}) {
    for (const b of this.birds) {
      const W = this.where(b.i, t); const sd = b.seed; const R = b.root;
      R.position.copy(W.p); R.rotation.set(0, W.yaw, 0, 'XYZ');
      const quiet = 1 - W.fly; const br = sin(TAU * (t * (0.4 + 0.2 * sd) + sd)) * quiet; const coo = cues.coo ? cues.coo(t - 0.3 * b.i) : 0;
      b.bodyM.scale.set(1 + 0.012 * br + 0.05 * coo, 1 + 0.02 * br + 0.04 * coo, 1 + 0.012 * br + 0.07 * coo);
      const lookDown = (cues.lookDown ? cues.lookDown(t - 0.25 * b.i) : 0) * quiet; const bob = (cues.bob ? cues.bob(t - 0.2 * b.i) : 0) * quiet;
      b.bp.rotation.set(0.014 * holdSig(t, sd + 0.5, 1.3, 0.5) * quiet + lookDown * 0.12 + W.fly * 0.1, 0, 0.022 * holdSig(t, sd + 0.9, 1.6, 0.5) * quiet);
      b.bp.position.y = b.hb + bob * 0.012 * max(0, sin(TAU * 2.5 * t));
      b.eyes.scale.y = 1 - 0.92 * blinkAt(t, sd) * (1 - W.fly * 0.7);
      const hy = 0.55 * holdSig(t, sd, 0.75, 0.3) * quiet * (1 - lookDown), hp = 0.14 * holdSig(t, sd + 0.31, 1.0) * quiet + lookDown * 0.6;
      b.neck.rotation.set(lookDown * 0.45 + bob * 0.25 * max(0, sin(TAU * 2.5 * t)), 0, 0); b.head.rotation.set(hp, hy, 0.16 * holdSig(t, sd + 0.62, 1.4, 0.4) * quiet);
      b.jaw.rotation.x = 0.05 * coo;
      const flap = t * (2.6 + min(1.9, 0.3 * W.speed)) + sd; const wamp = W.fly * (0.55 + 0.35 * W.flare); const fold = -1.45, open = 0.2;
      for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1; const w = b.wing[s]; const ang = fold + (open - fold) * W.fly + wamp * sin(TAU * flap); w.rotation.set(0, -sg * 0.35 * wamp * cos(TAU * flap), sg * ang); }
      b.tail.rotation.x = -0.25 - 0.3 * W.fly * W.flare;
      for (let k = 0; k < 2; k++) { const tuck = W.fly * (1 - W.flare); b.leg[k].rotation.x = -1.15 * tuck; b.leg[k].scale.y = 1 - 0.5 * tuck; b.toes[k].rotation.x = -0.9 * tuck; }
    }
    this.group.updateMatrixWorld(true);
  }
  /** the toes of dove i in world space (checks: on the ridge) */
  feet(i) { return this.birds[i].toes.map((f) => f.getWorldPosition(V())); }
}
