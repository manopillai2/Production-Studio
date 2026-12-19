// Episode 61 "Away in a Manger" v2: the drawn faces (CAST-08: one face style for all five people; the mood is in the eyes, brows
// and cheeks). Singer map (PLAN-B 2.3, STORY-03): ONLY Mary's mouth moves, on the sung lines, from the voice (FACE-02: the ep 52/58
// voice track, gain 1). Joseph and the children keep closed mouths (jaw <= 5%); children smile with closed lips. Eyes stay open
// for all people (only the kitten, lamb, cow and baby close theirs). Blinks and eye saccades are baked per person (Manger61Lab);
// the eye-look morphs move the iris only ~3.5 mm at weight 1, so they are driven to 1.6 as in the Lab (open limit, stated).
const { max, min, floor, sin, PI } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };

/** keyed mood value: keys [[t, value, dur]] eased from the previous value (no snaps) */
export function moodAt(keys, t, d0 = 0) { let x = d0; for (const [at, v, dd = 0.6] of keys || []) { if (t < at) break; x = lerp(x, v, mj((t - at) / dd)); } return x; }

/** face weights for one person at song time t.
 *  T: the baked table (blinks, sacc); mood: { smile, wide, brow, lids, eyes (saccade gain), squint } key lists; mouth: visemes or null */
export function faceWeights(T, t, mood = {}, mouth = null, base = {}) {
  let blink = 0; for (const b of T.blinks) { const d = t - b; if (d < -0.06 || d > 0.2) continue; blink = max(blink, d < 0 ? 1 + d / 0.06 : d < 0.05 ? 1 : 1 - (d - 0.05) / 0.15); }
  let i = 0; const S = T.sacc; let lo = 0, hi = S.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m][0] <= t) lo = m; else hi = m - 1; } i = lo;
  const pr = i ? S[i - 1] : S[0]; const kk = smooth((t - S[i][0]) / 0.05); let ey = lerp(pr[1], S[i][1], kk), ep = lerp(pr[2], S[i][2], kk);
  const eyeK = moodAt(mood.eyes, t, 1); ey *= eyeK; ep *= eyeK;
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = clamp(moodAt(mood.smile, t, base.smile ?? 0.4) * (1 - talk * 0.25)); const wide = moodAt(mood.wide, t, 0); const brow = moodAt(mood.brow, t, 0); const lids = clamp(moodAt(mood.lids, t, 0), 0, 0.3); // never more than 30 % (PLAN-B: eyes never closed)
  const w = {
    eyeBlinkLeft: max(blink, lids), eyeBlinkRight: max(blink, lids), cheekSquintLeft: 0.1 + sm * 0.35, cheekSquintRight: 0.1 + sm * 0.35,
    browInnerUp: clamp(0.06 + brow * 0.6 + wide * 0.3), browOuterUpLeft: clamp(0.08 + brow * 0.5 + wide * 0.35), browOuterUpRight: clamp(0.08 + brow * 0.5 + wide * 0.35),
    mouthSmileLeft: sm, mouthSmileRight: sm * 0.97, eyeWideLeft: wide * (1 - blink), eyeWideRight: wide * (1 - blink), eyeSquintLeft: 0.05 * (1 - blink), eyeSquintRight: 0.05 * (1 - blink),
    jawOpen: 0, cheekBlush: base.blush ?? 0.15,
  };
  if (mouth) for (const [k, v] of Object.entries(mouth)) w[k] = max(w[k] || 0, v);
  for (const k of Object.keys(w)) w[k] = clamp(w[k]);
  const gain = 3.0; const look = {}; if (ey > 0) look.eyeLookLeft = gain * ey; else look.eyeLookRight = -gain * ey; if (ep > 0) look.eyeLookDown = gain * ep; else look.eyeLookUp = -gain * ep;
  if (mood.lookUp) { const u = moodAt(mood.lookUp, t, 0); if (u > 0.01) { look.eyeLookUp = max(look.eyeLookUp || 0, 1.2 * u); look.eyeLookDown = (look.eyeLookDown || 0) * (1 - u); } }
  return { w, look, blink };
}

/** apply: A.face(w) (caps at 1), then the eye-look morphs up to 1.6 (as HumanLab.faceLab) */
export function applyFace(A, F) {
  A.face(F.w);
  for (const m of A.morphs) { const D = m.morphTargetDictionary, I = m.morphTargetInfluences; for (const [k, v] of Object.entries(F.look)) if (k in D) I[D[k]] = clamp(v, 0, 1.6) * (1 - F.blink); }
}

/** a closed mouth check value (for the checks): jaw and visemes of a weight set */
export const mouthOpen = (w) => max(w.jawOpen || 0, ...Object.entries(w).filter(([k]) => k.startsWith('viseme_')).map(([, v]) => v));
void floor; void sin; void PI;
