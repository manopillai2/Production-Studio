// Episode 61 "Away in a Manger" v2: the drawn faces (CAST-08: one face style for all five people; the mood is in the eyes, brows
// and cheeks). Singer map (PLAN-B 2.3, STORY-03): ONLY Mary's mouth moves, on the sung lines, from the voice (FACE-02: the ep 52/58
// voice track, gain 1). Joseph and the children keep closed mouths (jaw <= 5%); children smile with closed lips. Eyes stay open
// for all people (only the kitten, lamb, cow and baby close theirs).
// v2-face-gaze (17 Dec 2026, user item 4): with the gaze module (Manger61Gaze) the eyes look AT the gaze target (v1: random baked
// saccades), blinks are scheduled there (2-6 s, 150-220 ms, longer looking down), the upper lids follow the eyes down (eyeDroop),
// a small eyebrow flash greets a person, and an emotional base per person and story beat (EXPR: tender, curious, joyful, wonder,
// calm, sleepy) is added to the keyed MOOD beats as SMALL offsets, with a slow breathing-like drift so no face is frozen. Without
// the gaze module (opts.gaze false) the v1 behaviour is unchanged. The eye-look morphs move the iris only ~3 mm at weight 1; they
// are driven up to 1.6 (open limit, stated).
const { max, min, sin, PI } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };

/** keyed mood value: keys [[t, value, dur]] eased from the previous value (no snaps) */
export function moodAt(keys, t, d0 = 0) { let x = d0; for (const [at, v, dd = 0.6] of keys || []) { if (t < at) break; x = lerp(x, v, mj((t - at) / dd)); } return x; }

// ------------------------------------------------------------------ v2-face-gaze: the emotional base (offsets, never a full expression)
export const PRESET = {
  calm: {},
  tender: { smile: 0.08, brow: 0.10, droop: 0.10, squint: 0.04 },
  curious: { brow: 0.22, wide: 0.12, smile: -0.05 },
  joyful: { smile: 0.18, squint: 0.15, brow: 0.05 },
  wonder: { brow: 0.28, wide: 0.20, smile: 0.04 },
  sleepy: { droop: 0.22, brow: -0.05, smile: -0.06, wide: -0.10 },
};
/** per person [t, preset] from the film's story beats (Manger61 LOOK/MOOD/timelines; PLAN-B arcs: Mary tender, Joseph calm guardian
 *  who welcomes, Ama careful and responsible, Pip curious and joyful, Teo shy then delighted, sleepy at the end) */
export const EXPR = {
  mary: [[0, 'tender'], [33.5, 'wonder'], [36.5, 'tender'], [61.7, 'joyful'], [64.5, 'tender'], [83.3, 'joyful'], [86.0, 'tender'], [100.5, 'joyful'], [102.0, 'tender'], [135.0, 'joyful'], [138.5, 'tender'], [155.5, 'joyful'], [158.0, 'tender'], [163.0, 'joyful'], [166.0, 'tender'], [198.4, 'joyful'], [201.0, 'tender'], [233.9, 'wonder'], [237.5, 'tender'], [262.7, 'joyful'], [266.9, 'tender']],
  joseph: [[0, 'calm'], [22.6, 'tender'], [24.0, 'calm'], [69.0, 'curious'], [82.6, 'joyful'], [86.4, 'calm'], [98.0, 'tender'], [164.0, 'joyful'], [166.0, 'tender'], [203.3, 'wonder'], [206.6, 'tender'], [233.9, 'wonder'], [237.5, 'tender'], [262.7, 'joyful'], [266.9, 'tender']],
  ama: [[0, 'calm'], [4.0, 'curious'], [7.0, 'joyful'], [12.0, 'calm'], [16.0, 'curious'], [33.5, 'wonder'], [36.4, 'curious'], [52.7, 'curious'], [54.5, 'calm'], [69.2, 'wonder'], [72.4, 'curious'], [83.0, 'joyful'], [86.4, 'curious'], [99.8, 'tender'], [102.8, 'wonder'], [105.8, 'tender'], [113.5, 'curious'], [115.5, 'calm'], [117.2, 'tender'], [121.7, 'curious'], [124.0, 'tender'], [160.0, 'calm'], [164.0, 'joyful'], [166.5, 'tender'], [187.5, 'curious'], [189.7, 'tender'], [192.5, 'curious'], [195.5, 'tender'], [233.9, 'wonder'], [237.5, 'tender'], [262.7, 'joyful'], [266.9, 'tender']],
  pip: [[0, 'curious'], [10.5, 'joyful'], [13.0, 'curious'], [33.5, 'wonder'], [36.0, 'curious'], [52.7, 'curious'], [54.5, 'joyful'], [69.2, 'wonder'], [72.0, 'joyful'], [83.6, 'joyful'], [86.4, 'curious'], [99.8, 'tender'], [102.7, 'wonder'], [105.8, 'tender'], [113.6, 'curious'], [117.2, 'tender'], [121.7, 'curious'], [124.0, 'tender'], [130.8, 'joyful'], [133.2, 'tender'], [151.8, 'curious'], [154.6, 'joyful'], [157.6, 'tender'], [187.4, 'curious'], [189.7, 'tender'], [192.5, 'curious'], [195.5, 'tender'], [233.8, 'wonder'], [237.4, 'tender'], [262.4, 'joyful'], [266.9, 'tender']],
  teo: [[0, 'curious'], [14.0, 'joyful'], [16.0, 'calm'], [33.5, 'wonder'], [36.0, 'curious'], [52.7, 'curious'], [53.4, 'calm'], [69.2, 'wonder'], [72.0, 'calm'], [84.6, 'curious'], [86.4, 'calm'], [99.8, 'tender'], [102.9, 'wonder'], [106.0, 'tender'], [113.1, 'curious'], [115.6, 'joyful'], [117.5, 'tender'], [121.7, 'curious'], [124.0, 'tender'], [148.0, 'sleepy'], [150.0, 'tender'], [178.4, 'joyful'], [180.5, 'tender'], [186.0, 'curious'], [194.6, 'joyful'], [201.0, 'tender'], [212.0, 'sleepy'], [233.9, 'wonder'], [237.6, 'sleepy'], [262.0, 'joyful'], [266.9, 'sleepy']],
};
const PH = { mary: 0.3, joseph: 1.7, ama: 2.9, pip: 4.1, teo: 5.3 };
/** the emotional base offsets at t (presets cross-fade over 1.2 s) + a slow drift (breath-like, +-0.03), so no face is frozen */
export function exprAt(n, t) {
  const K = EXPR[n] || []; const o = { smile: 0, brow: 0, wide: 0, squint: 0, droop: 0 };
  let prev = PRESET.calm; let cur = PRESET.calm; let at = -9; for (const [ti, p] of K) { if (t < ti) break; prev = cur; cur = PRESET[p] || PRESET.calm; at = ti; }
  const k = mj((t - at) / 1.2); for (const c of Object.keys(o)) o[c] = lerp(prev[c] || 0, cur[c] || 0, k);
  const ph = PH[n] || 0; o.dsmile = 0.025 * sin(2 * PI * t / 6.7 + ph) + 0.012 * sin(2 * PI * t / 2.9 + 2 * ph); /* added after the smile cap (a capped drift froze the face) */ o.brow += 0.02 * sin(2 * PI * t / 5.3 + 3 * ph);
  return o;
}

/** face weights for one person at song time t.
 *  T: the baked table (blinks, sacc: used only without G); mood: { smile, wide, brow, lids, eyes (saccade gain), squint } key lists;
 *  mouth: visemes or null; G (v2-face-gaze): { blink, look (eye morph weights), droop, flash, expr } */
export function faceWeights(T, t, mood = {}, mouth = null, base = {}, G = null) {
  let blink = 0, ey = 0, ep = 0;
  if (G) blink = G.blink;
  else {
    for (const b of T.blinks) { const d = t - b; if (d < -0.06 || d > 0.2) continue; blink = max(blink, d < 0 ? 1 + d / 0.06 : d < 0.05 ? 1 : 1 - (d - 0.05) / 0.15); }
    let i = 0; const S = T.sacc; let lo = 0, hi = S.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m][0] <= t) lo = m; else hi = m - 1; } i = lo;
    const pr = i ? S[i - 1] : S[0]; const kk = smooth((t - S[i][0]) / 0.05); ey = lerp(pr[1], S[i][1], kk); ep = lerp(pr[2], S[i][2], kk);
    const eyeK = moodAt(mood.eyes, t, 1); ey *= eyeK; ep *= eyeK;
  }
  const X = G?.expr || { smile: 0, brow: 0, wide: 0, squint: 0, droop: 0 };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  // gentle smiles: the summed smile (story mood + expression) eases into 0.84 above 0.7 (+ the +-0.037 drift: <= 0.88) (v1-validation: mood peaks of 0.85-1.0 plus the
  // joyful preset reached 0.96-1.0 on Pip, Teo and Mary, limit 0.9); the shape of the mood curve below 0.7 is unchanged
  const soft = (x) => (x <= 0.7 ? x : 0.7 + 0.14 * Math.tanh((x - 0.7) / 0.14));
  const sm = clamp((soft(moodAt(mood.smile, t, base.smile ?? 0.4) + X.smile) + (X.dsmile || 0)) * (1 - talk * 0.25)); const wide = clamp(moodAt(mood.wide, t, 0) + X.wide); const brow = moodAt(mood.brow, t, 0) + X.brow + (G?.flash || 0); const lids = clamp(moodAt(mood.lids, t, 0), 0, 0.3); // never more than 30 % (PLAN-B: eyes never closed)
  const droop = G ? clamp((G.droop || 0) + X.droop, 0, 0.4) : 0; const sq = X.squint;
  const w = {
    eyeBlinkLeft: max(blink, lids), eyeBlinkRight: max(blink, lids), cheekSquintLeft: 0.1 + sm * 0.35 + sq * 0.5, cheekSquintRight: 0.1 + sm * 0.35 + sq * 0.5,
    browInnerUp: clamp(0.06 + brow * 0.6 + wide * 0.3), browOuterUpLeft: clamp(0.08 + brow * 0.5 + wide * 0.35), browOuterUpRight: clamp(0.08 + brow * 0.5 + wide * 0.35),
    mouthSmileLeft: sm, mouthSmileRight: sm * 0.97, eyeWideLeft: wide * (1 - blink), eyeWideRight: wide * (1 - blink), eyeSquintLeft: (0.05 + sq * 0.6) * (1 - blink), eyeSquintRight: (0.05 + sq * 0.6) * (1 - blink),
    jawOpen: 0, cheekBlush: base.blush ?? 0.15,
  };
  if (G) { w.eyeDroopLeft = droop * (1 - blink); w.eyeDroopRight = droop * (1 - blink); }
  if (mouth) for (const [k, v] of Object.entries(mouth)) w[k] = max(w[k] || 0, v);
  for (const k of Object.keys(w)) w[k] = clamp(w[k]);
  let look = {};
  if (G) look = G.look;
  else { const gain = 3.0; if (ey > 0) look.eyeLookLeft = gain * ey; else look.eyeLookRight = -gain * ey; if (ep > 0) look.eyeLookDown = gain * ep; else look.eyeLookUp = -gain * ep;
    if (mood.lookUp) { const u = moodAt(mood.lookUp, t, 0); if (u > 0.01) { look.eyeLookUp = max(look.eyeLookUp || 0, 1.2 * u); look.eyeLookDown = (look.eyeLookDown || 0) * (1 - u); } } }
  return { w, look, blink };
}

/** apply: A.face(w) (caps at 1), then the eye-look morphs up to 1.6 (as HumanLab.faceLab) */
export function applyFace(A, F) {
  A.face(F.w);
  for (const m of A.morphs) { const D = m.morphTargetDictionary, I = m.morphTargetInfluences; for (const [k, v] of Object.entries(F.look)) if (k in D) I[D[k]] = clamp(v, 0, 1.6) * (1 - F.blink); }
}

/** a closed mouth check value (for the checks): jaw and visemes of a weight set */
export const mouthOpen = (w) => max(w.jawOpen || 0, ...Object.entries(w).filter(([k]) => k.startsWith('viseme_')).map(([, v]) => v));

/** v2-face-gaze: Mary's singing mouth (mouthTrackVoice, unchanged and shared) with two shape fixes measured on ep 61:
 *  1) bilabials: on m / b / p the track set viseme_PP 0.42 but kept the jaw and "aa" open (13 of 18 PP frames had jaw > 0.05):
 *     the lips must meet, so jaw and the open vowels are cut to 20 % while PP shows;
 *  2) soft word onsets: a word sung softly at its start stayed shut until the loudness passed the floor (mouth onsets up to 0.3 s
 *     after the word time on lines 2, 15, 17, 27, 31): from 40 ms before a confident word (p >= 0.5) the mouth starts to form it
 *     (a small open, or closed lips for m / b / p) until the voice takes over. */
export function singMouth(track, lines) {
  const words = lines.flatMap((l) => (l.words || []).map((w) => ({ ...w, lips: /^[mbp]/i.test(w.w.replace(/[^a-z]/gi, '')) }))).filter((w) => w.p == null || w.p >= 0.5).sort((a, b) => a.start - b.start);
  const near = (t) => { let lo = 0, hi = words.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (words[m].start <= t + 0.04) lo = m; else hi = m - 1; } const w = words[lo]; return w && t >= w.start - 0.04 && t <= w.start + 0.22 ? w : null; };
  return (t) => {
    let m = track(t); const w = near(t);
    if (w) { const k = smooth((t - (w.start - 0.04)) / 0.12); const soft = w.lips ? { viseme_PP: 0.42 * k } : { jawOpen: 0.08 * k, viseme_aa: 0.16 * k };
      if (!m) m = soft; else for (const [kk, v] of Object.entries(soft)) if (kk !== 'viseme_PP' || !m.viseme_aa || m.viseme_aa < 0.3) m[kk] = max(m[kk] || 0, v); }
    if (m && m.viseme_PP > 0.05) { const c = 1 - 0.8 * clamp(m.viseme_PP / 0.42); for (const k of ['jawOpen', 'viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U']) if (m[k]) m[k] *= c; }
    return m;
  };
}
