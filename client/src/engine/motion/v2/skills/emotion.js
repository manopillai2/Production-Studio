// Studio motion v2 (candidate) skill: whole-body emotions. Data in emotions.json. Everything is pure in t.
// Use after MotionCast.pose(t):   applyEmotionBody(A, ...) -> (hands / look layers) -> emotionFace(...) + applyFace(A, F)
// Lip sync: an emotion never writes jawOpen or a viseme; the mouth weights come only from the voice track passed in. While
// speaking it may add smile / brow / cheek / eyes only (the frown is faded out).
import data from './emotions.json' with { type: 'json' };
import { faceWeights, applyFace } from '../../v1/Face.js';

export const EMOTIONS = Object.keys(data.emotions);
export const EMOTION_DATA = data;

const { sin, min, max, floor, PI } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const hash = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };

export function emotionSpec(name, age = 'child') {
  const E = data.emotions[name]; const a = data.ages[age];
  if (!E || !a) throw new Error(`emotion: unknown ${E ? `age '${age}'` : `emotion '${name}'`}`);
  return { ...E, age: a, timing: { onset: E.timing.onset * a.time, hold: E.timing.hold, release: E.timing.release * a.time } };
}

/** 0..1: minimum-jerk onset from t0, hold, minimum-jerk release */
export function emotionEnvelope(name, t, { t0 = 0, age = 'child', hold } = {}) {
  const T = emotionSpec(name, age).timing; const h = hold ?? T.hold;
  return mj((t - t0) / T.onset) * (1 - mj((t - t0 - T.onset - h) / T.release));
}

/** eyelids 0..1: one blink per `every` s slot, at a seeded place in the slot */
function blinkAt(t, every, dur, seed) {
  let b = 0; const n = floor(t / every);
  for (let i = n - 1; i <= n + 1; i++) {
    const d = t - (i + 0.15 + 0.6 * hash(i, seed)) * every; const up = dur * 0.35, shut = dur * 0.2, open = dur * 0.45;
    if (d < -up || d > shut + open) continue;
    b = max(b, d < 0 ? mj(1 + d / up) : d < shut ? 1 : 1 - mj((d - shut) / open));
  }
  return b;
}

function eyesAt(keys, t) {
  let y = 0, p = 0;
  for (const [at, ky, kp] of keys) { if (t < at) break; const k = mj((t - at) / 0.18); y += (ky - y) * k; p += (kp - p) * k; }
  return [y, p];
}

/** face weights and eye-look morphs for applyFace. mouth: viseme weights from the voice (or null); speaking: 0..1 over the whole line */
export function emotionFace(name, t, { t0 = 0, age = 'child', mouth = null, speaking = 0, seed = 1, hold } = {}) {
  const E = emotionSpec(name, age); const k = emotionEnvelope(name, t, { t0, age, hold }); const s = k * E.age.amp; const f = E.face;
  const talk = max(clamp(speaking), mouth && Object.values(mouth).some((v) => v > 0.001) ? 1 : 0);
  const blinkK = 1 + (E.age.blink - 1) * k;
  const every = 3.4 + (E.blink.every - 3.4) * (k > 0.5 ? 1 : 0); const dur = (0.18 + (E.blink.dur - 0.18) * k) * blinkK;
  const blink = blinkAt(t, every, dur, seed);
  const [ey, ep] = eyesAt(E.eyes, t - t0); const look = {};
  // living drift: the eyes and brows never stand still
  const yaw = ey * k + 0.07 * sin(2 * PI * t / 2.3 + seed), pit = ep * k + 0.05 * sin(2 * PI * t / 3.1 + 2 * seed);
  if (yaw > 0) look.eyeLookLeft = yaw; else look.eyeLookRight = -yaw;
  if (pit > 0) look.eyeLookDown = pit; else look.eyeLookUp = -pit;
  const expr = { smile: (f.smile || 0) * s, brow: (f.brow || 0) * s + 0.03 * sin(2 * PI * t / 4.1 + seed), wide: max(0, (f.wide || 0) * s), squint: (f.squint || 0) * s, droop: 0, dsmile: 0.02 * sin(2 * PI * t / 5.7 + seed) };
  const lids = (f.lids || 0) * k;
  const F = faceWeights({}, t, {}, mouth, { smile: data.neutral.smile, blush: data.neutral.blush + (f.blush || 0) * s }, { blink: max(blink, lids), look, droop: (f.droop || 0) * s, expr });
  const quiet = clamp(1 - talk / 0.95); // gone before the line is fully on
  F.w.mouthFrownLeft = F.w.mouthFrownRight = clamp((f.frown || 0) * s * quiet);
  F.w.mouthWow = clamp((f.wow || 0) * s * quiet); // a mouth shape, so like the frown it is gone while a line is spoken
  F.w.browDownLeft = F.w.browDownRight = clamp((f.browDown || 0) * s);
  return F;
}

/** applyFace, plus a fallback for a rig with no eyeDroop morph (the studio adult): the droop goes to the upper lids */
export function applyEmotionFace(A, F) {
  const has = A.morphs.some((m) => 'eyeDroopLeft' in m.morphTargetDictionary);
  const lid = has ? 0 : (F.w.eyeDroopLeft || 0) * 0.8;
  applyFace(A, lid ? { ...F, w: { ...F.w, eyeBlinkLeft: max(F.w.eyeBlinkLeft || 0, lid), eyeBlinkRight: max(F.w.eyeBlinkRight || 0, lid) } } : F);
}

/** head, trunk and shoulders, added on top of the posed body. A: Actor, already posed and matrix-updated */
export function applyEmotionBody(A, name, t, { t0 = 0, age = 'child', hold, headK = 1 } = {}) {
  const E = emotionSpec(name, age); const k = emotionEnvelope(name, t, { t0, age, hold }); const s = k * E.age.amp; const D = (PI / 180) * s;
  const bob = E.bob ? E.bob.deg * sin(2 * PI * (t - t0) / (E.bob.period * E.age.time)) : 0;
  const [hp, hy, hr] = E.head;
  A.turn('Spine', E.spine * D * 0.4, 0, 0);
  A.turn('Spine2', (E.spine * 0.6 + bob * 0.3) * D, 0, 0);
  A.turn('LeftShoulder', 0, 0, E.shoulders * D); A.turn('RightShoulder', 0, 0, -E.shoulders * D);
  A.turn('Neck', (hp + bob * 0.5) * D * 0.35 * headK, hy * D * 0.4 * headK, hr * D * 0.35 * headK);
  A.turn('Head', (hp + bob * 0.5) * D * 0.65 * headK, hy * D * 0.6 * headK, hr * D * 0.65 * headK);
  const out = (E.gesture?.armOut || 0) * (PI / 180) * k; // the captured arm moved out past this cast's clothes, its swing untouched
  A.turn('LeftArm', 0, 0, out); A.turn('RightArm', 0, 0, -out);
  A.holder.updateMatrixWorld(true);
  return k;
}

// hand-built gestures, per side in arm lengths from that shoulder: f forward, u up, s outward; n palm facing, fing fingers
const POSES = {
  pump: { f: 0.45, u: -0.05, s: 0.42, n: 'in', fing: 'up', curl: 0.9, beat: { u: 0.16, period: 0.55 } }, // excitement: two fists shaking
  clasp: { f: 0.5, u: -0.72, s: -0.2, n: 'in', fing: 'down', curl: 0.5 }, // sadness: hands held together, low
  shrug: { f: 0.38, u: -0.38, s: 0.62, n: 'up', fing: 'out', curl: 0.1, beat: { u: 0.05, period: 2.4 } }, // confusion: both palms up
  tummy: { f: 0.53, u: -0.55, s: -0.14, n: 'back', fing: 'in', curl: 0.2, beat: { u: 0.03, period: 4.8 } }, // calmness: resting, slow breath
  guard: { f: 0.54, u: -0.18, s: -0.1, n: 'in', fing: 'up', curl: 0.65, beat: { u: 0.015, period: 0.18 } }, // gentle fear: drawn in, a small tremble
};

/** hand jobs (for solveHands) of the hand-built part of a gesture; [] when there is none. Call after applyEmotionBody */
export function emotionHands(A, name, t, opts = {}) {
  // on the way in and out the hands swing forward and out round the body, not through it
  return handTargets(A, name, t, opts).map((j) => { const k = (1 - j.w) * (A.arm || 0.4); j.p.addScaledVector(A.dir(0, 0, 1), 1.1 * k).addScaledVector(A.dir(j.side === 'Left' ? 1 : -1, 0, 0), 0.8 * k); return j; });
}

function handTargets(A, name, t, { t0 = 0, age = 'child', hold, gestureTarget } = {}) {
  const E = emotionSpec(name, age); const kind = E.gesture?.hands; if (!kind) return [];
  const w = emotionEnvelope(name, t, { t0, age, hold }); if (w <= 0.001) return [];
  if (kind === 'cheeks') return [['Left', 1], ['Right', -1]].map(([side, m]) => { const r = A.headHalf; const p = A.headPoint().addScaledVector(A.dir(0, 0, 1), r * 1.05).addScaledVector(A.dir(m, 0, 0), r * 1.2); p.y -= r * 1.05; return { side, w, curl: 0.05, p, n: A.dir(-m * 0.5, 0, -1), f: A.dir(m * 0.35, 1, 0) }; });
  if (kind === 'rub') { const r = A.headHalf; const a = 2 * PI * (t - t0) / 0.9; const p = A.headPoint().addScaledVector(A.dir(0, 0, 1), r * 1.2).addScaledVector(A.dir(1, 0, 0), -r * (0.85 + 0.1 * sin(a))); p.y -= r * (0.12 - 0.1 * sin(a + PI / 2)); return [{ side: 'Right', w, curl: 0.85, p, n: A.dir(0, 0, -1), f: A.dir(0.6, 1, 0) }]; }
  if (kind === 'chin') {
    const h = A.headPoint(); const r = A.headHalf; const p = h.addScaledVector(A.dir(0, 0, 1), r * 1.2).addScaledVector(A.dir(1, 0, 0), -r * 0.45); p.y -= r * 1.3;
    return [{ side: 'Right', w, curl: 0.55, p, n: A.dir(0.3, 0, -1), f: A.dir(0.45, 1, 0) }];
  }
  if (kind === 'heart') { const breathe = 0.004 * A.height * sin(2 * PI * (t - t0) / 3.4); return ['Left', 'Right'].map((side) => { const g = gestureTarget(A, side, 'heart'); g.p.y += breathe - (side === 'Left' ? 0.025 * A.height : 0); return { side, w, curl: 0.1, kind: 'heart', ...g }; }); }
  const q = POSES[kind]; if (!q) throw new Error(`emotion: unknown hand pose ${kind}`);
  return ['Left', 'Right'].map((side, i) => ({ side, w, curl: q.curl, ...gestureTarget(A, side, 'reach', { f: q.f, u: q.u + (q.beat ? q.beat.u * sin(2 * PI * (t - t0) / q.beat.period + (kind === 'pump' ? i * PI : 0)) : 0), s: q.s, n: q.n, fing: q.fing }) }));
}

/** MotionCast events for the captured gesture of an emotion (empty when hand-built) */
export function emotionEvents(name, { t0 = 0, age = 'child', dur = 5 } = {}) {
  const g = emotionSpec(name, age).gesture; if (!g?.clip) return [];
  return [{ act: t0 + (g.at || 0) * data.ages[age].time, clip: g.clip, dur: g.dur ?? dur, rate: g.rate ?? 1 / data.ages[age].time ** 0.5, blend: 0.6 }];
}
