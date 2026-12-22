// Episode 65 "O Holy Night": faces. PLAN-B 2.5 preset vocabulary (N..B) keyed to the lyric (PLAN-B 2.6, PLAN.md 2.7 wins: no tiff,
// no lamb, Kai sleepy at the start and worried at the crib). Only Mama Nia's mouth moves (STORY-03): voice-driven visemes (FACE-02).
// Limits (PLAN.md 2.7 / CAST.md): smile <= .84, eyeWide <= .45, squint <= .45, eye-look <= .6, no brow-down, no droop, eyes open except
// blinks and short bliss arcs (<= 1.3 s). Pure in t; gaze supplies the blink and the eye-look weights.
import { mouthTrackVoice } from './Nick12Mouth.js';
import { singMouth } from './motion/v1/Face.js';

const { max, min, sin, PI } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };

const P = (smile, squint, cheek, brOut, brIn = 0, wide = 0, o = {}) => ({ smile, squint, cheek, brOut, brIn, wide, pucker: 0, press: 0, blush: 0.15, down: 0, puff: 0, ...o });
export const PRESETS = {
  N: P(0.30, 0, 0.15, 0.10), S: P(0.60, 0.25, 0.35, 0.15), G: P(0.75, 0.35, 0.50, 0.25), J: P(0.84, 0.40, 0.60, 0.35, 0, 0, { blush: 0.3 }),
  W: P(0.20, 0, 0.10, 0.50, 0.35, 0.25, { pucker: 0.20 }), R: P(0.35, 0.05, 0.20, 0.30, 0.35, 0.15, { blush: 0.2 }),
  T: P(0.55, 0.30, 0.30, 0.10, 0.25, 0, { blush: 0.5 }), P: P(0.70, 0.20, 0.35, 0.30, 0, 0, { blush: 0.6, down: 0.2 }),
  C: P(0.55, 0.05, 0.20, 0.45, 0.10, 0.05), Y: P(0.40, 0.05, 0.20, 0.10, 0.20, 0, { press: 0.3, blush: 0.8, down: 0.3 }),
  K: P(0.25, 0, 0.05, 0.05, 0.45, 0, { press: 0.15 }), U: P(0.02, 0, 0, 0, 0.40, 0, { press: 0.35, pucker: 0.2, puff: 0.3 }),
  H: P(0.45, 0, 0.20, 0.60, 0.20, 0.30), Z: P(0.35, 0.05, 0.15, 0.05, 0.10), B: P(0.80, 0.30, 0.70, 0.20, 0, 0, { blush: 0.4 }),
};

const parse = (s) => s.split(';').map((x) => { const [t, p, v] = x.trim().split(/\s+/); return [+t, p, +(v ?? 1)]; });
const MAMA = '0 S .5;9.5 S .6;12 R .6;15.9 W .6;17.9 S .7;20.3 S .6;24.06 T .7;28.2 S .5;31.34 K .35;37.56 R .5;41.44 W .6;43.7 T .7;45.84 S .7;47.06 R .5;49.5 H .5;51.66 S .7;53.6 T .5;55.3 G .7;57.66 W .5;61.42 S .6;63.32 R .7;69.42 R .8;72.48 W .5;77.2 S .7;79.7 R .7;84.68 G .5;87.2 S .6;91.76 T .8;95.52 S .6;96.68 G .6;100 G .7;104.26 T .6;108.34 T .8;110.44 S .6;114.64 W .4;116.4 S .6;121.52 T .7;124.36 T .8;126.3 P .6;129.7 S .6;134.68 W .6;136.18 S .7;140.24 H .5;143.98 G .6;147.28 T .6;150 T .8;155.36 S .6;157.8 K .3;159.6 S .7;161.8 G .7;163.46 T .9;167.88 S .7;171.46 T .7;173.78 K .4;175.52 G .6;180.66 W .6;183.46 G .7;187.58 R .7;191.48 R .8;196.46 G .7;199.26 G .8;201.48 R .7;204.24 T .9;205.5 G .7;211.12 T .7;213.14 S .7;215.72 G .6;219.8 T .7;221 G .6;224.98 T .9;228.22 S .5;230.9 G .6;234.88 T .9;237.08 T .7;242.64 S .7;248.7 G .7;254.1 G .7;255.66 P .6;258.58 G .8;259.58 R .8;262.96 R .8;264.16 J .6;266.62 J .7;277.12 J .7;282.38 J .8;285.8 J .7;290.1 R .8;292.5 T .8;298 S .7';
const MIRA = '0 S .5;6 W .5;12.2 R .6;15.95 W .5;20.5 S .5;22.2 T .5;28.5 S .5;31.6 K .3;37.7 K .4;41.6 H .6;43.8 P .6;45.9 S .6;49.7 H .6;51.5 G .6;57.9 W .5;62 S .6;65.8 R .7;70 G .6;72.5 W .6;76.5 S .7;81.2 R .7;85 S .6;91.9 T .8;97 G .7;104.5 S .6;105.5 T .7;110.8 S .5;114.7 W .4;116 S .6;121.6 P .7;124.4 T .8;126.5 S .6;134.8 W .6;136 S .7;140.5 W .6;142 S .6;147.5 C .6;151 T .6;158 T .7;162.2 P .8;165 P .6;169 S .6;173.8 K .4;174.5 S .7;175.6 G .8;181 W .7;184 G .6;187.7 R .7;193 C .5;196.6 P .6;200.6 T .9;201.6 R .7;205.5 G .8;208.6 K .45;213.2 S .7;216 G .8;221 S .7;222.4 S .8;225 T .6;228.9 K .5;231.3 G .8;234.9 T .8;238.8 S .6;242.6 S .7;248.7 G .7;250.7 G .8;255.7 P .7;258.6 G .8;259.6 R .8;263 R .7;266.6 J .9;282.4 J 1;286 G .9;290.1 J .9;293 T .8;296 S .8';
const KAI = '0 Z .5;4 C .5;6.4 W .4;12 Z .5;16.3 W .5;20.6 S .5;24.5 T .6;28.5 Z .5;31.8 Z .4;36 K .3;37.8 Z .5;41.8 H .7;45 P .6;46 S .8;50.2 G .7;52 S .6;55.8 G .7;58 C .6;59 W .6;62 S .6;66 C .7;70 P .6;72.6 S .6;75.4 W .6;77.5 G .7;82 W .5;85 S .6;93.4 C .7;94.6 H .7;95.5 G .6;97.6 G .7;99.3 G .8;101 S .7;105.5 T .7;110 S .6;114.8 W .5;116 S .6;121.8 P .6;124.6 C .7;126.5 S .6;130 H .6;134.9 W .7;136.5 G .6;140.9 H .7;143.5 G .7;151 C .6;155.5 S .5;159.6 C .7;163.4 K .45;166 K .5;175.6 G .6;181 W .8;183.5 G .8;188 R .6;196.6 P .6;199.3 P 1;200.5 G .8;201.7 R .6;204.2 H .7;205.5 G .9;207.5 T .8;213 C .5;221 S .6;228.6 C .6;231.3 G .9;234.9 B .8;236.5 G .8;242.6 S .7;248.7 G .7;255.7 P .8;258.6 G .9;259.6 W .7;266.6 J 1;286 G .9;290.1 J .9;295.4 T 1;296.2 B .8;297.6 G .9;299 S .8';
const TOBI = '0 K .25;127 K .3;138 K .25;141.5 Y .7;146 K .25;152.5 Z .5;160 K .25;188 R .5;193 Z .4;207 K .35;221 H .6;222.5 Y .8;226 S .6;228.6 C .5;231.5 H .7;232.8 G .6;234.9 G .8;237.5 Y .5;242 S .7;247 C .6;248.7 W .8;250.5 G .8;255 S .7;259.6 W .6;263 J .7;272.6 J .9;286 G .9;291 T .7;298 S .7';
const MARY = '0 T .6;16 W .4;19 T .6;24.06 T .8;31.6 T .5;41.6 H .5;43.8 T .8;55.4 G .5;61.5 S .6;64.9 R .6;76.5 S .6;81.2 R .6;93 T 1;97.5 S .8;101 T .7;108 T .8;112.5 S .6;125 P .7;134.8 W .5;136 S .6;140.3 H .5;141.5 P .6;147.5 S .6;154 P .8;158 T .6;162.3 G .6;164.7 T .9;170 S .7;175.6 T .8;181 P .8;184 G .7;188 R .7;193 T .7;199.5 T .9;201.6 R .6;205.5 G .8;208 S .7;216.5 T .8;222 S .7;225 T .7;231.3 G .7;235 T .8;238.8 S .7;248.7 G .7;254.7 S .7;258.6 G .8;263 R .7;266.6 J .8;290.1 T .9;299 S .8';
const JOSEPH = '0 N .5;8 S .5;16 R .4;19 S .5;24.5 T .5;28.5 N .5;31.6 R .3;41.6 H .4;43 S .6;55.6 S .6;62.4 R .5;65.2 R .6;76.7 R .5;81.2 R .6;93.2 T .7;97.5 S .8;101 S .6;108 T .6;112.5 S .6;126 P .5;134.8 R .5;136.5 S .6;140.5 H .4;141.5 S .7;150 T .6;155.5 S .6;162.3 S .7;164.7 T .7;170 S .6;175.6 S .7;181 R .7;184 G .6;188 R .7;193 S .6;200 T .8;201.6 R .6;205.5 G .7;208 S .6;216.5 T .8;222 S .7;226 T .6;231.3 G .6;235 S .7;242.6 S .7;250.7 G .6;254.7 S .7;258.6 G .7;263 R .7;266.6 G .8;282.4 G .9;290.1 R .7;293 T .8;299 S .7';
const KING = '0 N .5;129.7 S .6;134.7 G .6;138.6 S .6;140.3 G .7;142.3 G .8;147.98 W .8;150 T .9;155.5 S .6;162.4 G 1;165 S .7;170 S .6;175.6 S .7;181 R .8;188 T .9;193 S .6;199.3 T 1;201.6 R .7;205.5 G .9;208 S .7;217 G .6;222 S .7;226 T .7;231.3 G .8;238.8 S .7;250.7 G .7;254.7 S .7;258.6 G .8;263 R .7;266.6 J .8;272.6 J .9;282.4 J 1;290.1 R .7;293 T .8;299 S .7';

const king = parse(KING);
export const KEYS = {
  mama: parse(MAMA), mira: parse(MIRA), kai: parse(KAI), tobi: parse(TOBI), mary: parse(MARY), joseph: parse(JOSEPH),
  melchior: king,
  balthazar: king.map(([t, p, v]) => [t ? t + 0.4 : 0, [140.3, 162.4, 205.5, 282.4].includes(t) ? 'R' : p, v * 0.85]),
  caspar: [...king.map(([t, p, v]) => [t ? t - 0.1 : 0, p, min(1, v * 1.1)]).filter(([t]) => t < 155 || t > 164), [155.4, 'C', 0.6], [161.8, 'G', 0.9]].sort((a, b) => a[0] - b[0]),
};
/** reaction delay (s) per person: the singer leads; Kai is the copy-cat (PLAN 2.7) */
export const LAG = { mama: 0, mira: 0.15, kai: 0.45, tobi: 0.3, mary: 0.2, joseph: 0.3, melchior: 0.25, caspar: 0.15, balthazar: 0.35 };
const PH = { mama: 0.3, mira: 1.7, kai: 2.9, tobi: 4.1, mary: 5.3, joseph: 0.9, melchior: 2.2, caspar: 3.4, balthazar: 4.7 };
/** silent yawns, only inside vocal gaps [from, to] */
export const YAWNS = { kai: [[8.0, 9.8]] };

/** blended preset channels at t (0.8 s cross-fade from whatever was showing) plus the bliss-arc weight */
export function presetAt(n, t) {
  const K = KEYS[n]; const tl = t - (LAG[n] || 0); let o = null; let bliss = 0;
  const of = (p, v) => { const a = PRESETS[p] || PRESETS.N, b = PRESETS.N; const r = {}; for (const k of Object.keys(b)) r[k] = lerp(b[k], a[k], v); return r; };
  for (let i = 0; i < K.length; i++) {
    const [at, p, v] = K[i]; if (i && tl < at) break; const next = of(p, v);
    if (!o) o = next; else { const k = mj((tl - at) / 0.8); for (const c of Object.keys(o)) o[c] = lerp(o[c], next[c], k); }
    if (p === 'B') bliss = max(bliss, mj((tl - at) / 0.35) * (1 - mj((tl - at - 0.95) / 0.35)));
  }
  return { ...o, bliss };
}

export function singer(data) { return singMouth(mouthTrackVoice(data.lines, data.env60, { gain: 1 }), data.lines); }

/** G = { blink, look (eye morph weights), pitchUp (rad, > 0 looking up), flash }, mouth = visemes or null (Mama only) */
export function face65Weights(n, t, G, mouth = null) {
  const q = presetAt(n, t); const ph = PH[n] || 0;
  const drift = 0.025 * sin(2 * PI * t / 6.7 + ph) + 0.012 * sin(2 * PI * t / 2.9 + 2 * ph);
  const soft = (x) => (x <= 0.7 ? x : 0.7 + 0.13 * Math.tanh((x - 0.7) / 0.13));
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const smile = clamp((soft(q.smile) + drift) * (1 - talk * 0.25), 0, 0.84);
  const blink = max(G.blink || 0, q.bliss);
  const brow = 0.02 * sin(2 * PI * t / 5.3 + 3 * ph) + (G.flash || 0);
  let squint = q.squint * (n === 'mama' ? min(1, 0.25 / max(0.25, q.squint)) : 1); if ((G.pitchUp || 0) > 10 * PI / 180) squint = min(squint, 0.1);
  const wide = min(0.45, q.wide) * (1 - blink);
  const w = {
    eyeBlinkLeft: blink, eyeBlinkRight: blink, eyeSquintLeft: min(0.45, squint) * (1 - blink), eyeSquintRight: min(0.45, squint) * (1 - blink), eyeWideLeft: wide, eyeWideRight: wide,
    cheekSquintLeft: clamp(q.cheek + 0.25 * q.bliss), cheekSquintRight: clamp(q.cheek + 0.25 * q.bliss), browInnerUp: clamp(q.brIn + brow), browOuterUpLeft: clamp(q.brOut + brow), browOuterUpRight: clamp(q.brOut + brow),
    mouthSmileLeft: smile, mouthSmileRight: smile * 0.97, mouthPress: q.press, mouthPucker: q.pucker, cheekBlush: q.blush, cheekPuff: q.puff,
    eyeSparkle: 0.3 + 0.4 * clamp(wide * 2),
  };
  if (mouth) for (const [k, v] of Object.entries(mouth)) w[k] = max(w[k] || 0, v);
  else for (const [a, b] of YAWNS[n] || []) { const y = mj((t - a) / 0.4) * (1 - mj((t - b + 0.5) / 0.5)); if (y > 0) { w.jawOpen = 0.22 * y; w.mouthSmileLeft *= 1 - y; w.mouthSmileRight *= 1 - y; } }
  const look = {}; for (const [k, v] of Object.entries(G.look || {})) look[k] = clamp(v, 0, 0.6) * (1 - blink);
  if (q.down > 0) look.eyeLookDown = min(0.6, (look.eyeLookDown || 0) + q.down * 0.5);
  return { w, look, blink };
}

export function applyFace(A, F) {
  A.face(F.w);
  for (const m of A.morphs) { const D = m.morphTargetDictionary, I = m.morphTargetInfluences; for (const [k, v] of Object.entries(F.look)) if (k in D) I[D[k]] = v; }
}
/** face layers never receive shadows (FACE-03) */
export function noFaceShadows(A) { A.obj.traverse((o) => { if (o.isMesh && (o.morphTargetDictionary || /head|Eye|Brow|Cheek|Lash|mouth|nose|ear/i.test(o.name))) o.receiveShadow = false; }); }
