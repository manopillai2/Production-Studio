// Human Motion System: whole-body emotion layers. An emotion is a set of small offsets on the shoulders, spine, head, hands and face,
// blended by weight from keyed tracks [[t, {name: weight}], ...] (min-jerk over `dur`). Add a new emotion by adding a preset here
// (docs/animation/USAGE.md). All angles in radians, in the character frame (pitch down +, yaw left +, roll left-side-up +).
import { keyTrack, clamp } from './util.js';

export const EMOTIONS = {
  //               spine pitch (fwd+), chest lift (extension, rad), shoulders up (rad), shoulders fwd, head pitch (down+), head tilt (roll), hand open (0..1), elbow extra bend (deg), stance, face
  neutral: {},
  happiness: { chestLift: 0.035, shoulderUp: -0.01, headPitch: -0.03, headTilt: 0.03, handOpen: 0.3, face: { smile: 0.25, brow: 0.08, cheek: 0.15 } },
  affection: { spinePitch: 0.04, shoulderUp: -0.015, shoulderFwd: 0.02, headPitch: 0.05, headTilt: 0.11, handOpen: 0.45, elbow: 6, face: { smile: 0.22, lids: 0.16, brow: 0.12 } },
  curiosity: { spinePitch: 0.05, headTilt: 0.08, headPitch: 0.02, handOpen: 0.2, face: { brow: 0.3, wide: 0.12 } },
  concern: { spinePitch: 0.03, shoulderUp: 0.03, shoulderFwd: 0.015, headPitch: 0.03, handOpen: -0.15, face: { browInner: 0.35, smile: -0.25 } },
  relaxation: { spinePitch: 0.01, shoulderUp: -0.025, elbow: 5, handOpen: 0.2, breath: 0.88, face: { lids: 0.1, smile: 0.05 } },
  kindness: { headTilt: 0.07, headPitch: 0.02, handOpen: 0.4, palmUp: 0.25, face: { smile: 0.18, brow: 0.1 } },
  comfort: { spinePitch: 0.02, shoulderUp: -0.02, headTilt: 0.06, handOpen: 0.35, elbow: 4, face: { smile: 0.12, lids: 0.12 } },
  wonder: { chestLift: 0.04, headPitch: -0.06, handOpen: 0.3, face: { brow: 0.35, wide: 0.15, jaw: 0.04 } },
  tenderness: { spinePitch: 0.05, shoulderUp: -0.02, shoulderFwd: 0.025, headPitch: 0.06, headTilt: 0.13, handOpen: 0.5, elbow: 8, face: { smile: 0.26, lids: 0.2, brow: 0.14 } },
};
const KEYS = ['spinePitch', 'chestLift', 'shoulderUp', 'shoulderFwd', 'headPitch', 'headTilt', 'handOpen', 'elbow', 'palmUp'];
const FACE = ['smile', 'brow', 'browInner', 'cheek', 'lids', 'wide', 'jaw'];

/** keys: [[t, {emotion: w, ...}, dur?]]; base: {emotion: w} always on (the person's temperament); returns at(t) -> offsets */
export function bakeEmotion(keys = [], end, base = {}, dur = 1.2) {
  const names = new Set(Object.keys(base)); for (const [, m] of keys) for (const k of Object.keys(m)) names.add(k);
  const tracks = {}; for (const n of names) { if (!EMOTIONS[n]) continue; tracks[n] = keyTrack(keys.filter(([, m]) => n in m).map(([t, m, d]) => [t, m[n], d ?? dur]), end, dur, base[n] || 0); }
  return {
    names: [...names],
    at(t) {
      const o = { face: {} , breath: 1 }; for (const k of KEYS) o[k] = 0; for (const k of FACE) o.face[k] = 0;
      for (const [n, T] of Object.entries(tracks)) { const w = T.at(t); if (w < 1e-4) continue; const P = EMOTIONS[n]; for (const k of KEYS) if (P[k]) o[k] += P[k] * w; for (const k of FACE) if (P.face?.[k]) o.face[k] += P.face[k] * w; if (P.breath) o.breath *= 1 + (P.breath - 1) * w; }
      o.handOpen = clamp(o.handOpen, -0.5, 0.8); return o;
    },
  };
}
