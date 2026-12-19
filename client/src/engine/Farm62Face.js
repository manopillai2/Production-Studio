// Episode 62 "Old MacDonald Had a Farm": the drawn faces (copy of Manger61Face.js, which stays as delivered; CAST-08: one drawn face style for all
// five people, the mood is in the eyes, brows and cheeks). Singer map (PLAN.md, default variant K, PLAN-B 2.4): all four children sing every
// "Old MacDonald" / E-I-E-I-O line and the whole finale; each verse's animal lines only by that verse's featured child (V1 Ama, V2 Pip, V3 Teo,
// V4 Nico, V5 Ama, V6 Nico); MacDonald and the pets never mouth words; nobody mouths in the instrumentals. singerMap() / sungBy() implement it
// from the timed lines. Eyes stay open for everyone (lids <= 0.3). The gaze module (Gaze62, below) is Manger61Gaze copied with this film's
// pools and targets (the ep 61 one lists the ep 61 cast and its star looks).
import * as THREE from 'three';
import { rng, seedOf } from './human/util.js';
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
  // [t, preset]: macdonald proud host -> laughs -> shares the view -> opens his garden -> conducts the clap -> receives the promise (PLAN.md cast arcs)
  macdonald: [[0, 'joyful'], [3.8, 'joyful'], [12.2, 'joyful'], [18.4, 'calm'], [33.6, 'joyful'], [41.5, 'curious'], [57.8, 'joyful'], [83.3, 'joyful'], [86.0, 'calm'], [96.0, 'tender'], [121.0, 'wonder'], [136.8, 'curious'], [141.0, 'tender'], [152.0, 'joyful'], [172.5, 'joyful'], [184.9, 'tender'], [188.8, 'tender'], [191.7, 'calm'], [199.0, 'tender']],
  // Ama: careful big sister (feeds the cow, reassures Biscuit) -> lets go in the wind
  ama: [[0, 'joyful'], [8.2, 'calm'], [18.4, 'curious'], [22.5, 'curious'], [25.5, 'wonder'], [27.3, 'joyful'], [32.2, 'tender'], [33.6, 'calm'], [41.5, 'curious'], [57.8, 'calm'], [63.5, 'curious'], [83.3, 'joyful'], [95.8, 'tender'], [99.4, 'wonder'], [111.7, 'tender'], [121.1, 'joyful'], [124.9, 'wonder'], [132.9, 'joyful'], [139.9, 'tender'], [152.7, 'curious'], [172.5, 'joyful'], [184.9, 'tender'], [189.8, 'tender'], [192.1, 'joyful'], [199.0, 'tender']],
  // Pip: eager -> duck flaps -> rolls the ball
  pip: [[0, 'joyful'], [8.2, 'curious'], [37.6, 'curious'], [44.7, 'wonder'], [48.1, 'joyful'], [54.3, 'joyful'], [57.8, 'joyful'], [63.5, 'curious'], [83.3, 'joyful'], [95.8, 'curious'], [101.5, 'wonder'], [121.1, 'joyful'], [141.0, 'wonder'], [144.2, 'joyful'], [152.7, 'curious'], [158.6, 'joyful'], [172.5, 'joyful'], [184.9, 'tender'], [192.1, 'joyful'], [199.0, 'tender']],
  // Teo: cheeky -> puddle stomp (the comedy peak) -> the brave pat on the foal
  teo: [[0, 'joyful'], [8.2, 'curious'], [28.9, 'joyful'], [37.6, 'curious'], [63.5, 'curious'], [73.7, 'joyful'], [75.9, 'joyful'], [83.3, 'joyful'], [95.8, 'curious'], [121.1, 'joyful'], [139.9, 'curious'], [141.0, 'wonder'], [144.2, 'joyful'], [152.7, 'curious'], [172.5, 'joyful'], [184.9, 'tender'], [192.1, 'joyful'], [199.0, 'sleepy']],
  // Nico: shy, half behind Ama -> the lamb comes to him (the tender peak) -> starts the hug at the goodbye
  nico: [[0, 'curious'], [8.2, 'calm'], [37.6, 'calm'], [63.5, 'curious'], [83.3, 'joyful'], [95.8, 'tender'], [99.4, 'wonder'], [105.3, 'wonder'], [108.3, 'tender'], [111.7, 'tender'], [114.0, 'joyful'], [121.1, 'curious'], [146.5, 'tender'], [152.7, 'curious'], [172.5, 'joyful'], [184.9, 'tender'], [188.8, 'tender'], [192.1, 'joyful'], [199.0, 'tender']],
};
const PH = { macdonald: 0.3, ama: 2.9, pip: 4.1, teo: 5.3, nico: 1.7 };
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

// ------------------------------------------------------------------ ep 62: who mouths which line (variant K; PLAN-B 2.4, STORY-03)
const VERSE_AT = [12.22, 37.96, 63.54, 95.78, 121.12, 146.56, 172.56]; // V1..V6, the finale
export const FEATURED = ['ama', 'pip', 'teo', 'nico', 'ama', 'nico']; // each verse's animal lines
export const KIDS = ['ama', 'pip', 'teo', 'nico'];
/** per timed line: the people whose mouths follow the voice (lines: farm62-data.json lines) */
export function singerMap(lines) {
  return lines.map((l) => { const v = VERSE_AT.reduce((k, a, i) => (l.start >= a - 0.01 ? i : k), -1); const chorus = /^Old MacDonald|^E-I-E-I-O/i.test(l.text) || v >= 6 || v < 0;
    return { from: l.start - 0.05, to: l.end + 0.1, who: KIDS, chorus } /* v2b: every singer sings every voiced line (lip coverage >= 70 %) */; });
}
/** the mouth of person n at t: the shared singing track (voice-driven) when n is a singer of the line sung now, else null. MacDonald and the
 *  pets never sing (variant K). Instrumentals are outside every line, so they are closed. */
export function sungBy(map, n, t) { for (const s of map) if (t >= s.from && t <= s.to) return s.who.includes(n); return false; }
/** the animal sound syllables (PLAN.md: the named animal opens its jaw / bill on its own sound words): [from, to, animal] */
export const SOUNDS = [[25.50, 25.98, 'cow'], [27.34, 27.60, 'cow'], [50.48, 50.96, 'duck'], [52.92, 53.40, 'duck'], [75.92, 76.40, 'pig'], [78.10, 78.54, 'pig'], [108.34, 108.80, 'lamb'], [110.20, 110.62, 'ewe'], [133.92, 134.40, 'foal'], [135.74, 136.20, 'foal'], [159.52, 159.98, 'patch'], [161.30, 161.80, 'biscuit']];

// ================================================================== Gaze62: Manger61Gaze copied with this film's pools (eyes lead, head follows)
const { EYE, HEAD, STAR_VIEW, GAZE_EXTRA, Gaze62, rigidUnderCover } = (() => {
const THREE_ = THREE; void THREE_;
const { PI, sin, min, max, atan2, hypot, abs } = Math; const D2R = PI / 180; const R2D = 180 / PI;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const sstep = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** the drawn eye: eyeLook weight -> equivalent eye-in-head angle (iris 3.05 mm per weight in a 6.75 mm free travel; read as below) */
const EYE = { yawPerW: 13.5, pitchPerW: 10, wMax: 1.3 }; // limits 17.6 deg yaw, 13 deg pitch (1.6: the iris crossed the drawn white by 3 mm, headclip.mjs; the head takes the rest past 15 / 10 deg)
const HEAD = { yawMax: 1.2, pitchUp: -0.5, pitchDown: 0.45, pitchDownOf: { mary: 0.62 }, pitchUpOf: { mary: -0.35 }, /* Mary up 20 deg: tipped further back her hair came 7 mm out through the back of her veil (headclip, 237.3) */ /* v1: yaw 1.0 (the children stand 80-95 deg from the baby at their marks); Mary 0.5 down: the manger is 43-46 deg below her eyes */ shareY: 0.85, shareP: 0.8, glanceShare: 0.3, latency: 0.07 };
const KIDS2 = ['ama', 'pip', 'teo', 'nico'];
/** reaction delays (PLAN-B 2.2) for the copyable group looks below */
const DELAY = { pip: 0.15, ama: 0.20, nico: 0.25, macdonald: 0.30, teo: 0.35 };
const STAR = 'sun';
/** looking up at the star from INSIDE the stable: the star stands right above the roof (83-86 deg up from the manger); the look goes up
 *  and out through the open front instead (about 40 deg up), where the light comes in (PLAN-B: "look up through the opening") */
const STAR_VIEW = [0, 30, 40];
const grp = (at, target, back, backAt, who, w = 0.9, kind = 'look') => Object.fromEntries(who.map((n) => [n, [[at + DELAY[n], target, w, 0.5, kind], [backAt + DELAY[n], back, 0.85, 0.6, kind]]]));
// PLAN-B beats the film stages but the LOOK table lacked [t, target, headW, ease, kind]
const GAZE_EXTRA = (() => {
  const E = { macdonald: [], ama: [], pip: [], teo: [], nico: [] }; const add = (o) => { for (const [n, l] of Object.entries(o)) E[n].push(...l); };
  add(grp(28.46, 'sun', 'cow', 30.4, ['ama', 'pip', 'teo', 'nico', 'macdonald'], 0.7)); // "Moo moo in the sun": everyone lifts their face (PLAN.md 28.46)
  add(grp(136.86, 'sun', [6.0, 1.0, -2.4], 139.0, ['ama', 'pip', 'teo', 'nico'], 0.55)); // the gust: a glance up at the windpump side
  return E;
})();
// where no glance may be generated (besides walks, acts, touches, gifts, nods: computed): windows the clipping passes tuned by hand
const NO_GLANCE = {};
/** who a person may glance at, by time (people present near them) */
const POOL = {
  macdonald: () => ['ama', 'pip', 'teo', 'nico'],
  ama: () => ['pip', 'teo', 'nico', 'macdonald'],
  pip: () => ['ama', 'teo', 'nico', 'macdonald'],
  teo: () => ['ama', 'pip', 'nico', 'macdonald'],
  nico: () => ['ama', 'pip', 'teo', 'macdonald'],
};

class Gaze62 {
  /** stage: the Manger61Stage (actors, lookPoint, specs, lab, giftT); tables: { LOOK, NODS, LOOK_FADE, TOUCH } */
  constructor(stage, { LOOK, NODS = {}, LOOK_FADE = {}, TOUCH = [] }) {
    this.S = stage; this.LOOK_FADE = LOOK_FADE; this.eye = {}; this.seg = {}; this.blinks = {}; this.micro = {}; this.eyeLocal = {};
    const gifts = stage.giftT?.windows ? stage.giftT.windows() : [];
    this.touchW = {}; for (const [who, , a, b, kind] of TOUCH) if (kind !== 'point') (this.touchW[who] ||= []).push([a, b]); // v2: no chest share under a hand-placing touch
        for (const n of Object.keys(stage.actors)) {
      const A = stage.actors[n];
      // eye centre in the Head bone's frame, from the bind pose of the eye-white meshes (skinned 100 % to Head)
      { const c = V(); let k = 0, y = 0; A.obj.traverse((o) => { if (!o.isSkinnedMesh || !/Eye_white/.test(o.name)) return; const g = o.geometry; g.computeBoundingBox(); const bc = g.boundingBox.getCenter(V()).applyMatrix4(o.bindMatrix);
          const hi = o.skeleton.bones.indexOf(A.b.Head); if (hi < 0) return; y += bc.y; c.add(bc.applyMatrix4(o.skeleton.boneInverses[hi])); k++; });
        this.eyeLocal[n] = k ? c.multiplyScalar(1 / k) : V(0, 0.08, 0.1);
        // the aiming origin of the HEAD: above the neck joint at eye height (stable: it does not move when the head turns; aimed from the
        // eyes themselves, a target 15 cm under the chin swung by +-60 deg yaw as the captured head tossed)
        this.eyeH = this.eyeH || {}; this.eyeH[n] = k ? max(0.05, y / k - A.restPos.Neck.y) : 0.15; }
      // the schedule: LOOK (primary) + GAZE_EXTRA, sorted
      const base = [...(LOOK[n] || []).map(([t, target, w = 0.8, ease = 0.6]) => ({ t, target, w: target == null ? 0 : w, ease, kind: target == null ? 'free' : 'look' })),
        ...(GAZE_EXTRA[n] || []).map(([t, target, w, ease, kind]) => ({ t, target, w, ease, kind, extra: true }))].sort((a, b) => a.t - b.t);
      // busy windows (no generated glance): walks, acts / upper layers (first 2.5 s), touches, gifts held / placed, nods, NO_GLANCE
      const busy = [...(NO_GLANCE[n] || [])];
      for (const w of stage.lab?.report?.[n]?.walks || []) busy.push([w.from - 0.8, w.to + 0.8]);
      for (const e of stage.specs?.[n]?.events || []) { const at = e.act ?? e.upper ?? e.turn ?? e.walk; if (at != null) busy.push([at - 0.8, at + (e.act != null ? 3.5 : 2.0)]); }
      for (const [who, , a, b] of TOUCH) if (who === n) busy.push([a - 0.8, b + 0.8]);
      for (const g of gifts) if (g.who === n) { busy.push([g.pickAt - 1.5, g.pickAt + 1.5]); if (g.placeAt != null) busy.push([g.placeAt - 2.0, g.placeAt + 1.5]); }
      for (const [at] of NODS[n] || []) busy.push([at - 0.8, at + 1.5]);
      const isBusy = (a, b) => busy.some(([x, y]) => a < y && b > x);
      // glances inside long fixations (>= 5 s of one look target): every 4-7 s, 0.7-1.4 s long, at a pool target != the main one
      const R = rng(seedOf(`${n}:gaze62`)); const out = [];
      for (let i = 0; i < base.length; i++) {
        const s = base[i]; out.push(s); const end = base[i + 1]?.t ?? 210; if (s.kind !== 'look' || end - s.t < 5) continue;
        for (let tg = s.t + 3.0 + R() * 2.5; tg < end - 2.2; tg += 4.0 + R() * 3.0) {
          const dur = 0.7 + R() * 0.7; const pool = POOL[n](tg).filter((p) => p !== s.target && p !== n); const pick = pool.length ? pool[Math.floor(R() * pool.length)] : null;
          if (!pick || isBusy(tg - 0.3, tg + dur + 0.6)) continue;
          out.push({ t: tg, target: pick, w: s.w, ease: 0.4, kind: 'glance', main: s.target }, { t: tg + dur, target: s.target, w: s.w, ease: 0.5, kind: 'look', back: true });
        }
      }
      out.sort((a, b) => a.t - b.t);
      // v2b: looks closer than 1.3 s apart (or repeating the same target) made the weight jump when the second began before the first had slewed (head snaps of 1000-2000 deg/s at 28.5-28.9 s, 13.4 s ...): the later look replaces the earlier one, repeats are dropped
      { const kept = []; for (const s2 of out) { const p = kept[kept.length - 1]; if (p && p.kind === 'look' && s2.kind === 'look') { const same = JSON.stringify(p.target) === JSON.stringify(s2.target); if (same) { p.w = Math.max(p.w, s2.w); continue; } if (s2.t - p.t < 1.3 && kept.length > 1) { kept[kept.length - 1] = s2; continue; } } kept.push(s2); } out.length = 0; out.push(...kept); }
      this.seg[n] = out;
      // blinks [t, dur]: random intervals (adults 2-6 s, children 2.8-6 s: children blink less), 150-220 ms; gaze-evoked on some shifts
      const RB = rng(seedOf(`${n}:blink62`)); const lo = KIDS2.includes(n) ? 2.8 : 2.0; const evoked = [];
      for (let i = 1; i < out.length; i++) { const s = out[i], p = out[i - 1]; if (s.kind === 'glance' || s.back || s.target === p.target || s.target == null) continue; const up = (x) => x === STAR || x === STAR_VIEW; if (up(s.target) || up(p.target) || RB() < 0.45) evoked.push(s.t + 0.01); }
      const B = []; for (let t = 0.4 + RB() * 2.0; t < 211; t += lo + RB() * (6 - lo)) { if (!evoked.some((e) => t > e - 0.9 && t < e + 1.4)) B.push([t, 0.16 + RB() * 0.08]); } // 160-240 ms (v1-validation blink-pop: 150 ms read as one closed frame at 24 fps)
      for (const e of evoked) B.push([e, 0.17 + RB() * 0.05, 1]);
      B.sort((a, b) => a[0] - b[0]);
      // never two blinks within 2 s (an evoked blink replaces a regular one just before it)
      const K = []; for (const x of B) { const l = K[K.length - 1]; if (!l || x[0] - l[0] >= 2.0) K.push(x); else if (x[2] && !l[2]) K[K.length - 1] = x; }
      this.blinks[n] = K;
      // fixational micro-saccades [t, dyaw deg, dpitch deg]
      const RM = rng(seedOf(`${n}:micro62`)); const M = []; for (let t = 0; t < 211; t += 0.6 + RM() * 1.2) M.push([t, (RM() - 0.5) * 2.4, (RM() - 0.5) * 1.4]); this.micro[n] = M;
    }
  }

  /** index of the segment active at t */
  at(n, t) { const S = this.seg[n]; let lo = 0, hi = S.length - 1; if (!S.length || t < S[0].t) return -1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m].t <= t) lo = m; else hi = m - 1; } return lo; }
  eyeOrigin(n) { const A = this.S.actors[n]; return this.eyeLocal[n].clone().applyMatrix4(A.b.Head.matrixWorld); }
  point(n, s, cam) { if (!s || s.target == null || s.target === 'camera') return null; return this.S.lookPoint(s.target, n, cam); }
  /** the free look: ahead along the body, 8 deg down, 3 m */
  freePoint(n, e) { return e.clone().add(V(0, -0.14, 1).normalize().applyQuaternion(this.bodyQ(n)).multiplyScalar(3)); }
  /** the body frame: the yaw of the posed hips (the captured clips turn the hips away from the route heading: Mary's carry idle faces
   *  130-160 deg off her holder, so v1's look, measured against the holder, faded out and pitched about the wrong axis) */
  // averaged over +-0.6 s from the baked Lab table (pure in t): the captured idles swing the hips +-20-40 deg every few seconds; aimed
  // from the instantaneous hips, a target near the edge of the turn range faded in and out with every sway (Teo 199-287 s: the head
  // swung 200+ deg/s every 2-6 s) and every hip sway was copied into the head. The head now holds its target while the hips sway.
  bodyQ(n, span = 6) {
    const T = this.S.lab?.B?.[n]; const A = this.S.actors[n]; const R = A.restQ.Hips, Ri = R.clone().invert(); const q = new THREE.Quaternion(), hq = new THREE.Quaternion(), Y = V(0, 1, 0);
    let fx = 0, fz = 0;
    if (T && T.q && T.H) { const fps = this.S.lab.constructor.FPS || 30; const f0 = this.t * fps; const K = span * 3; for (let k = -K; k <= K; k++) { const f = clamp(Math.round(f0) + k, 0, T.F - 1); const w = K + 1 - abs(k); /* every frame, triangular: sparse samples stepped the frame by up to 8 deg when one crossed a body snap */ q.set(T.q[f * 26 * 4], T.q[f * 26 * 4 + 1], T.q[f * 26 * 4 + 2], T.q[f * 26 * 4 + 3]);
        hq.setFromAxisAngle(Y, T.H[f]).multiply(R).multiply(q).multiply(Ri); const d = V(0, 0, 1).applyQuaternion(hq); fx += d.x * w; fz += d.z * w; } }
    else { const d = V(0, 0, 1).applyQuaternion(A.b.Hips.getWorldQuaternion(q).multiply(Ri)); fx = d.x; fz = d.z; }
    return new THREE.Quaternion().setFromAxisAngle(Y, atan2(fx, fz));
  }
  /** yaw (left +) / pitch (down +) of a world point from the eyes, in the body frame */
  dirOf(n, P, e) { const d = P.clone().sub(e).applyQuaternion(this._qbi || this.bodyQ(n).invert()); const h = hypot(d.x, d.z); const conf = clamp((h / max(1e-3, abs(d.y)) - 0.3) / 0.6); /* v2: 0.15/0.5 let Ama's posy in her hands (65 deg below) swing the head 300-600 deg/s at 2:40.7 */ return { y: atan2(d.x, d.z) * conf, p: atan2(-d.y, h) }; } // a target nearly straight below / above (the baby under her chin) has no steady yaw: it fades to the body's forward
  /** turn a bone by [pitch (down +), yaw (left +)] in the body frame */
  turnB(A, name, Qb, x, y) { const bone = A.b[name]; if (!bone || (!x && !y)) return; const d = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0, 'YXZ')); A.worldTurn(bone, Qb.clone().multiply(d).multiply(Qb.clone().invert())); }

  /** the intended target now (for the checks): the main target, or the glance target with kind 'glance'; null when free */
  intent(n, t, cam) { const i = this.at(n, t); if (i < 0) return null; const s = this.seg[n][i]; const P = this.point(n, s, cam); return P ? { p: P, label: Array.isArray(s.target) ? 'point' : s.target, kind: s.kind } : null; }
  /** the look layer as Manger61Stage.lookOf reports it (checks): the target being aimed at and its weight after the last apply() */
  lookOf(n, t, cam) { const I = this.intent(n, t, cam); const w = this.eye[n]?.w ?? 0; return I && w > 1e-3 ? { p: I.p, w, label: I.label, kind: I.kind } : null; }

  /** head (and chest share) toward the scheduled target with eye-led lag; then the eyes on the exact target. Call after the Lab frame. */
  apply(n, t, cam) {
    this.t = t; const A = this.S.actors[n]; const S = this.seg[n]; const i = this.at(n, t); const e = A.pos('Neck').add(V(0, this.eyeH[n], 0)); const Qb = this.bodyQ(n); const Qbi = Qb.clone().invert(); this._qbi = Qbi;
    if (i < 0) { this._qbi = null; this.eye[n] = { yaw: 0, pitch: 0, droop: 0, flash: 0 }; return; }
    const cur = S[i], prv = S[i - 1] || cur;
    // target points (live) and their directions; a free segment looks ahead
    const pts = (s) => this.point(n, s, cam);
    // a glance is only taken toward a target near the main one (<= 45-65 deg apart) and in front (<= 60-85 deg off the body);
    // otherwise it fades back into the main target (no big head swing for a short look: the 17 Dec "head shaking")
    const effP = (s) => { const P = pts(s); if (!P || s.kind !== 'glance') return P; const Pm = pts({ target: s.main }); if (!Pm) return P;
      const a = P.clone().sub(e).normalize(), b = Pm.clone().sub(e).normalize(); const sep = Math.acos(clamp(a.dot(b), -1, 1)) * R2D; const dy = abs(this.dirOf(n, P, e).y) * R2D;
      const v = (1 - sstep((dy - 60) / 25)) * (1 - sstep((sep - 45) / 20)); return Pm.lerp(P, v); };
    const Pc = effP(cur) || this.freePoint(n, e), Pp = effP(prv) || this.freePoint(n, e);
    const dc = this.dirOf(n, Pc, e), dp = this.dirOf(n, Pp, e);
    const amp = hypot(dc.y - dp.y, dc.p - dp.p) * R2D;
    // behind the person: the head lets go smoothly (as Actor.look: full to 97 deg, none past 160); LOOK_FADE windows: 92-138 deg
    const fadeWin = (this.LOOK_FADE[n] || []).reduce((m, [a, b]) => max(m, mj((t - a) / 0.25) * (1 - mj((t - b) / 0.25))), 0);
    // judged from the body's heading averaged over +-2.4 s: a target near the fade range otherwise faded in and out with every hip sway of
    // the captured idle (Teo 3:19-4:47: head 340-390 deg/s every 2-6 s, v1-validation head-snap; the weight swung 0.4-0.6 each sway)
    const slowY = (P) => { const q = this._qbi; this._qbi = this.bodyQ(n, 24).invert(); const d = this.dirOf(n, P, e); this._qbi = q; return d; };
    const valid = (d, P) => { if (P) d = slowY(P); return (1 - clamp((abs(d.y) - 1.7) / 1.1)) * (1 - fadeWin * mj((abs(d.y) - 1.6) / 0.8)); };
    // head targets: share of the direction (glance: small share); recursive head economy for small shifts (depth <= 6)
    // the eyes take at most 15 deg of yaw / 10 deg of pitch comfortably: the head takes its share, or more when that would leave the eyes at their edge
    const part = (x, sh, comfort) => Math.sign(x) * max(abs(x) * sh, abs(x) - comfort);
    const full = (s, d) => { const g = s.kind === 'glance'; const behind = 1 - sstep((abs(d.y) - 1.9) / 1.0); /* v2b: a target behind the body: the yaw fades to 0 at 180 deg (no sign flip across the wrap = no 1000 deg/s head snap) */ return { y: part(d.y, g ? HEAD.glanceShare : HEAD.shareY, 15 * D2R) * behind, p: part(d.p, g ? HEAD.glanceShare : HEAD.shareP, 10 * D2R) }; };
    const headOf = (j, d, depth = 0) => {
      const s = S[j]; const f = full(s, d); if (j <= 0 || depth > 5 || s.kind === 'glance' || s.target == null) return f;
      const sp = S[j - 1]; if (sp.target == null || sp.kind === 'glance') return f; const Pq = pts(sp); if (!Pq) return f; const dq = this.dirOf(n, Pq, e);
      const g = sstep((hypot(d.y - dq.y, d.p - dq.p) * R2D - 5) / 15); if (g >= 0.999) return f;
      const h = headOf(j - 1, dq, depth + 1); return { y: lerp(h.y, f.y, g), p: lerp(h.p, f.p, g) };
    };
    // v2b: the head/weight of segment i is the blend FROM segment i-1's own (possibly unfinished) result, recursively (3 deep): a new look that
    // starts before the last one has slewed no longer jumps (head snaps 1000-2000 deg/s at key boundaries)
    const Dhf = (a2) => clamp(0.5 + 0.014 * a2, 0.55, 1.7);
    const resOf = (j, depth) => { const s = S[j]; const Ps = j === i ? Pc : j === i - 1 ? Pp : (effP(s) || this.freePoint(n, e)); const d = j === i ? dc : j === i - 1 ? dp : this.dirOf(n, Ps, e);
      const H0 = headOf(j, d); const wj = (s.target == null ? 0 : s.w) * valid(d, Ps); if (j <= 0 || depth >= 3) return { H: H0, w: wj, d, kj: 1 };
      const pr = resOf(j - 1, depth + 1); const a2 = hypot(d.y - pr.d.y, d.p - pr.d.p) * R2D; const kj = mj((t - s.t - HEAD.latency) / Dhf(a2));
      let Hj = H0, Hq = pr.H; if (s.target == null) Hj = Hq; if (S[j - 1].target == null) Hq = Hj;
      return { H: { y: lerp(Hq.y, Hj.y, kj), p: lerp(Hq.p, Hj.p, kj) }, w: lerp(pr.w, wj, kj), d, kj }; };
    const RS = resOf(i, 0); const kh = i > 0 ? RS.kj : 1;
    const H = { y: clamp(RS.H.y, -HEAD.yawMax, HEAD.yawMax), p: clamp(RS.H.p, HEAD.pitchUpOf[n] ?? HEAD.pitchUp, HEAD.pitchDownOf[n] ?? HEAD.pitchDown) }; const w = RS.w;
    const fullY = lerp(prv.target == null ? dc.y : dp.y, cur.target == null ? dp.y : dc.y, kh); // the full (unshared) direction, for the chest
    if (w > 1e-3) {
      // the chest takes 40 % of the smoothed yaw (MOVE-12; v1's formula, on the smoothed direction instead of the instantaneous one)
      const cq = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()); const cf = V(0, 0, 1).applyQuaternion(cq).applyQuaternion(Qbi);
      const have = atan2(cf.x, cf.z);
      // the chest turn stays out when another body is within reach or a hand is being placed on a target (gate replica: the chest share
      // swung Joseph's returning hand 7 cm into Mary at 3:26.75 and Mary's forearm into his hand at 3:55-3:57; Teo's heart hand at 3:22.5)
      let near = 9; const c0 = A.pos('Spine2'); for (const [m, B] of Object.entries(this.S.actors)) if (m !== n && B.b?.Spine2) { const c1 = B.pos('Spine2'); near = min(near, hypot(c1.x - c0.x, c1.z - c0.z)); }
      const tw = (this.touchW[n] || []).reduce((m, [a, b]) => max(m, mj((t - a + 0.6) / 0.4) * (1 - mj((t - b) / 0.5))), 0);
      const chestK = 1 - tw; void near; /* tried: no chest share within an arm's reach of another body. Worse: Joseph's captured chest sway then put his right hand into Mary's forearm 43 times (gate replica); the chest share toward his target keeps him clear */
      const yawC = clamp(fullY, -1.2, 1.2) * w * chestK + have * (1 - chestK); this.turnB(A, 'Spine1', Qb, 0, (yawC - have) * 0.2); this.turnB(A, 'Spine2', Qb, 0, (yawC - have) * 0.2);
      // neck 40 % / head 60 % of what is left, toward the head target (from the head's current, captured + chest, direction)
      const hq = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const hf = V(0, 0, 1).applyQuaternion(hq).applyQuaternion(Qbi);
      const cy = atan2(hf.x, hf.z), cp = -atan2(hf.y, hypot(hf.x, hf.z)); const dy = (H.y - cy) * w, dpp = (H.p - cp) * w;
      this.turnB(A, 'Neck', Qb, dpp * 0.4, dy * 0.4); this.turnB(A, 'Head', Qb, dpp * 0.6, dy * 0.6);
    }
    A.holder.updateMatrixWorld(true);
    // eyes: saccade toward the target (eyes lead), from the posed head; glance targets behind fall back to the main target
    const e2 = this.eyeOrigin(n); const ke = i > 0 ? mj((t - cur.t) / (0.035 + 0.0022 * amp)) : 1;
    const EP = Pp.clone().lerp(Pc, ke);
    const hq2 = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
    const d = EP.sub(e2).applyQuaternion(hq2.invert()); let ey = atan2(d.x, d.z) * R2D, ep = atan2(-d.y, hypot(d.x, d.z)) * R2D;
    // fixational micro-saccades (held between jumps; 40 ms moves)
    { const M = this.micro[n]; let lo = 0, hi = M.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (M[m][0] <= t) lo = m; else hi = m - 1; } const a = M[max(0, lo - 1)], b = M[lo]; const k = mj((t - b[0]) / 0.04); ey += lerp(a[1], b[1], k); ep += lerp(a[2], b[2], k); }
    const yMax = EYE.yawPerW * EYE.wMax, pMax = EYE.pitchPerW * EYE.wMax;
    // the iris must stay inside the drawn white: an elliptical range (headclip.mjs: with a square +-1.6 / +-1.6 range the iris crossed the
    // white's outline by 3-4.5 mm looking down-left / down-right)
    { const r = Math.hypot(ey / yMax, ep / pMax); if (r > 1) { ey /= r; ep /= r; } }
    // eyebrow flash on arriving at a person's face (look, not a glance), at most once per 3 s
    let flash = 0; for (let j = i; j >= max(1, i - 3); j--) { const s = S[j]; if (t - s.t > 0.9) break; if (s.kind === 'look' && !s.back && this.S.actors[s.target] && S[j - 1].target !== s.target && (j < 2 || s.t - S[j - 1].t > 1.0)) { flash = max(flash, sin(PI * clamp((t - s.t - 0.05) / 0.7))); } }
    this._qbi = null; this.eye[n] = { yaw: ey, pitch: ep, droop: 0.3 * clamp(ep / pMax) * (ep > 0 ? 1 : 0), flash: 0.12 * flash, head: H, w };
  }

  /** blink 0..1 at t (fast close 30 %, hold 10 %, slower open 60 %); 25 % longer when looking down */
  blink(n, t) {
    const down = clamp((this.eye[n]?.pitch || 0) / 16); const B = this.blinks[n]; let b = 0;
    let lo = 0, hi = B.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (B[m][0] <= t) lo = m; else hi = m - 1; }
    for (let j = max(0, lo - 1); j <= min(B.length - 1, lo + 1); j++) { const [tb, d0] = B[j]; const d = d0 * (1 + 0.25 * down); const u = (t - tb) / d; if (u < 0 || u > 1) continue; b = max(b, u < 0.28 ? mj(u / 0.28) : u < 0.45 ? 1 : 1 - mj((u - 0.45) / 0.55)); } // close 28 %, closed 17 %, open 55 %: >= 85 ms shut
    return b;
  }

  /** the eye morph weights from the eye-in-head angles (yaw left +, pitch down +) */
  lookWeights(n) { const E = this.eye[n] || { yaw: 0, pitch: 0 }; const o = {}; const wy = E.yaw / EYE.yawPerW, wp = E.pitch / EYE.pitchPerW; if (wy > 0) o.eyeLookLeft = wy; else o.eyeLookRight = -wy; if (wp > 0) o.eyeLookDown = wp; else o.eyeLookUp = -wp; return o; }
}

/** hair vertices that lie under a head covering (within 3 cm of it at bind) are skinned to the Head bone only. Ama's hair carries a
 *  small spring chain (Hair1-3, up to 50 % on 154 vertices at the back of the head); under her scarf (Head 100 %) the chain swung the
 *  covered hair out through the scarf by up to 18-20 mm while she walked (headclip.mjs, 72-88 s). Hidden hair needs no swing. */
function rigidUnderCover(A, hairName, coverNames) {
  if (!A) return 0; const M = {}; A.obj.traverse((o) => { if (o.isSkinnedMesh) M[o.name] = o; }); const h = M[hairName]; if (!h) return 0;
  const head = h.skeleton.bones.indexOf(A.b.Head); if (head < 0) return 0;
  const bind = (m) => { const p = m.geometry.attributes.position; const v = new THREE.Vector3(); return Array.from({ length: p.count }, (_, i) => v.fromBufferAttribute(p, i).applyMatrix4(m.bindMatrix).clone()); };
  const C = coverNames.filter((c) => M[c]).flatMap((c) => bind(M[c])); if (!C.length) return 0; const H = bind(h);
  const si = h.geometry.attributes.skinIndex, sw = h.geometry.attributes.skinWeight; let n = 0;
  for (let i = 0; i < si.count; i++) {
    let other = 0; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0 && si.getComponent(i, k) !== head) other += sw.getComponent(i, k); if (other <= 0) continue;
    let near = false; for (const c of C) if (c.distanceToSquared(H[i]) < 0.0009) { near = true; break; } if (!near) continue;
    si.setXYZW(i, head, 0, 0, 0); sw.setXYZW(i, 1, 0, 0, 0); n++;
  }
  si.needsUpdate = true; sw.needsUpdate = true; return n;
}

return { EYE, HEAD, STAR_VIEW, GAZE_EXTRA, Gaze62, rigidUnderCover };
})();
export { EYE, HEAD, STAR_VIEW, GAZE_EXTRA, Gaze62, rigidUnderCover };
