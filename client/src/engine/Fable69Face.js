// Episode 67 "A Little Better Every Day": faces (fork of Silent66Face.js, never edited; every child sings, singer map in singers()). Named expressions E01-E17 (PLAN-B-performance 2.6), per-character timelines (2.10, on the staging of
// PLAN.md 1.4 and the shot times of SHOTS-S1 / S2), timing order eyes -> brows -> mouth -> head (2.7), blinks (2.8), eye sparkle.
// Only Glory's mouth moves, only on the sung lines, from the voice (STORY-03 / FACE-02). Everything is a pure function of song time.
import { mouthTrackVoice } from './Nick12Mouth.js';
import { singMouth } from './motion/v1/Face.js';
import DATA from './fable69-data.json';

const { max, min, sin, floor, PI } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const rng = (s0) => { let s = s0 >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
const seedOf = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const LINES = DATA.lines;

const KEYS = ['SM', 'GR', 'WO', 'PR', 'SQ', 'WI', 'DR', 'LD', 'BI', 'BO', 'CS', 'BL', 'PU', 'GL', 'pitch', 'roll'];
const E = (v, o) => ({ ...Object.fromEntries(KEYS.map((k, i) => [k, v[i] ?? 0])), ...o });
//                 SM    GR   WO   PR   SQ   WI   DR   LD  BI   BO   CS   BL   PU   GL  pitch roll
export const EXPR = {
  content: E([0.40, 0, 0, 0, 0.10, 0, 0.05, 0, 0.08, 0.10, 0.25, 0.20, 0.15, 0.20, 0, 2], { every: [2.8, 5.5], dur: 0.2, on: 1.2 }),
  tender: E([0.52, 0, 0, 0.08, 0.22, 0, 0.18, 0, 0.24, 0.10, 0.36, 0.32, 0.35, 0.30, 3, 7], { every: [4, 6], dur: 0.36, on: 1.2, bump: 0.06 }),
  lull: E([0.42, 0, 0, 0, 0.14, 0, 0.08, 0, 0.22, 0.14, 0.30, 0.28, 0.30, 0.40, 1, 6], { every: [3.5, 6], dur: 0.25, on: 1.0 }),
  shy: E([0.30, 0, 0, 0.15, 0.05, 0.12, 0, 0, 0.38, 0.28, 0.18, 0.40, 0.60, 0.50, 3, 6], { every: [3, 4], dur: 0.2, on: 0.6 }),
  curious: E([0.22, 0, 0, 0, 0, 0.10, 0, 0, 0.40, 0.36, 0.15, 0.22, 0.45, 0.40, 0, 11], { every: [3.4, 4.2], dur: 0.16, on: 0.8 }),
  awe: E([0.18, 0, 0.28, 0, 0, 0.30, 0, 0, 0.55, 0.45, 0.12, 0.30, 0.90, 0.90, -12, 0], { every: [3, 5], dur: 0.18, on: 0.3 }),
  quiet: E([0.62, 0, 0, 0, 0.32, 0, 0, 0, 0.15, 0.18, 0.45, 0.35, 0.40, 0.60, 0, 3], { every: [3, 4], dur: 0.2, on: 0.7 }),
  radiant: E([0.75, 0.30, 0, 0, 0.50, 0, 0, 0, 0.20, 0.30, 0.60, 0.45, 0.60, 1.0, -5, 4], { every: [2.8, 3.4], dur: 0.17, on: 0.7 }),
  singJoy: E([0.55, 0, 0, 0, 0.25, 0, 0, 0, 0.25, 0.30, 0.42, 0.35, 0.50, 0.80, -2, 3], { every: [3.5, 6], dur: 0.2, on: 0.7 }),
  reverent: E([0.30, 0, 0, 0.10, 0.12, 0, 0.22, 0, 0.28, 0.06, 0.28, 0.25, 0.40, 0.30, 12, 4], { every: [4.5, 6], dur: 0.4, on: 1.5 }),
  proud: E([0.80, 0.30, 0, 0, 0.55, 0, 0, 0, 0.18, 0.32, 0.62, 0.55, 0.60, 1.0, -6, 5], { every: [2.8, 3.4], dur: 0.17, on: 0.4 }),
  welcome: E([0.55, 0, 0, 0, 0.25, 0, 0, 0, 0.14, 0.12, 0.40, 0.25, 0.30, 0.50, 0, 4], { every: [3.2, 3.8], dur: 0.2, on: 0.6 }),
  sleepy: E([0.30, 0, 0, 0, 0, 0, 0.40, 0.18, 0.10, 0, 0.20, 0.25, 0.20, 0.20, 8, 12], { every: [2.5, 3.5], dur: 0.8, on: 1.5 }),
  wonder: E([0.40, 0, 0, 0, 0.05, 0.08, 0, 0, 0.40, 0.35, 0.22, 0.30, 0.60, 0.70, -4, 3], { every: [3, 5], dur: 0.2, on: 0.5 }),
  eager: E([0.55, 0, 0, 0, 0.25, 0, 0, 0, 0.30, 0.30, 0.42, 0.35, 0.45, 0.60, 0, 0], { every: [2.8, 3.2], dur: 0.18, on: 0.7 }),
};

/** amplitude, onset-time multiplier and caps per character type (PLAN-B 2.6) */
export const TYPE = {
  child: { amp: 1.0, time: 1.0, GR: 0.30, WO: 0.30, roll: 12 },
  toddler: { amp: 1.1, time: 0.85, GR: 0.30, WO: 0.30, roll: 14 },
  angel: { amp: 0.95, time: 1.1, GR: 0.30, WO: 0.28, roll: 12 },
  host: { amp: 0.9, time: 1.1, GR: 0.30, WO: 0.0, roll: 10 },
  adult: { amp: 0.75, time: 1.1, GR: 0.15, WO: 0.18, roll: 8 },
  elderly: { amp: 0.65, time: 1.35, GR: 0.15, WO: 0.18, roll: 8 },
};
export const PEOPLE = { ama: 'child', teo: 'toddler', nico: 'child', mom: 'adult' };

// ------------------------------------------------------------------ timelines [cue time, expression] shared by the three children (each a few hundredths later: the ripple)
const BASE = [[0, 'wonder'], [2.0, 'radiant'], [3.4, 'radiant'], [5.6, 'curious'], [6.6, 'curious'], [9.4, 'wonder'], [10.18, 'singJoy'], [16.0, 'eager'], [18.2, 'wonder'], [22.9, 'singJoy'], [27.98, 'radiant'], [33.8, 'eager'], [38.98, 'radiant'], [44.22, 'proud'], [46.96, 'proud'],
  [49.32, 'eager'], [54.52, 'curious'], [59.0, 'singJoy'], [59.82, 'proud'], [62.24, 'eager'], [66.5, 'wonder'], [67.56, 'eager'], [70.16, 'singJoy'], [73.16, 'proud'], [74.68, 'singJoy'], [79.84, 'radiant'], [85.48, 'eager'], [90.84, 'content'],
  [95.96, 'quiet'], [98.7, 'proud'], [101.06, 'curious'], [103.72, 'wonder'], [106.34, 'eager'], [112.06, 'proud'], [113.44, 'curious'], [115.88, 'tender'], [118.58, 'eager'], [122.3, 'proud'], [123.3, 'sleepy'], [123.86, 'quiet'], [125.7, 'wonder'],
  [127.1, 'tender'], [129.62, 'sleepy'], [134.68, 'content'], [137.14, 'eager'], [142.42, 'proud'], [144.98, 'radiant'], [147.54, 'eager'], [150.26, 'tender'], [152.94, 'eager'], [157.3, 'wonder'], [159.78, 'radiant'], [165.26, 'singJoy'],
  [169.4, 'wonder'], [170.86, 'quiet'], [174.9, 'tender'], [179.3, 'content']];
const shift = (d) => BASE.map(([t, e], i) => [i ? t + d : t, e]);
export const TIMELINE = { teo: shift(0.0), ama: shift(0.05), nico: shift(0.1), mom: shift(0.15) };
function cueIndex(K, t) { let i = 0; while (i + 1 < K.length && t >= K[i + 1][0] - 0.6 * EXPR[K[i + 1][1]].on) i++; return i; }
/** one channel group of a person's expression at t: cross-fades chained from cue to cue (never a snap) */
function blendAt(n, t) {
  const K = TIMELINE[n]; const T = TYPE[PEOPLE[n]]; const base = EXPR.content; const o = { ...EXPR[K[0][1]] };
  for (let i = 1; i < K.length; i++) {
    const [at, name] = K[i]; const X = EXPR[name]; const on = X.on * T.time; const a = at - 0.6 * on; if (t <= a) break; const k = mj((t - a) / on);
    for (const c of KEYS) o[c] = lerp(o[c], X[c], k); o.bump = lerp(o.bump || 0, X.bump || 0, k);
  }
  for (const c of KEYS) if (c !== 'pitch' && c !== 'roll') o[c] = clamp(base[c] + (o[c] - base[c]) * T.amp); else o[c] *= T.amp;
  return o;
}
/** the expression with its channel delays: eyes at once, brows +80 ms, mouth +200 ms, head +70 ms */
export function exprAt(n, t) {
  const eyes = blendAt(n, t), brows = blendAt(n, t - 0.08), mouth = blendAt(n, t - 0.2), head = blendAt(n, t - 0.07);
  return { ...eyes, BI: brows.BI, BO: brows.BO, SM: mouth.SM, GR: mouth.GR, WO: mouth.WO, PR: mouth.PR, CS: mouth.CS, BL: mouth.BL, pitch: head.pitch, roll: head.roll, name: TIMELINE[n][cueIndex(TIMELINE[n], t)][1], bump: eyes.bump || 0 };
}

// ------------------------------------------------------------------ blinks
/** eyes closed for a while: [from, to, closeDur, openDur] (the bedtime: Teo, Nico, Ama in that order; open at the morning) */
const CLOSED = { teo: [[130.44, 136.0, 0.8, 0.8]], nico: [[131.6, 136.3, 0.8, 0.8]], ama: [[134.12, 136.6, 0.8, 0.8]] };
const STARE = {};
const BLINKS = {};
function blinksOf(n) {
  if (BLINKS[n]) return BLINKS[n];
  const R = rng(seedOf(`${n}:blink67`)); const out = [];
  for (let t = 0.6 + R() * 2; t < 190;) { const X = EXPR[TIMELINE[n][cueIndex(TIMELINE[n], t)][1]]; const dur = X.dur * (0.92 + R() * 0.16); out.push([t, dur]); t += max(2.1, X.every[0] + R() * (X.every[1] - X.every[0])); }
  out.sort((a, b) => a[0] - b[0]); return (BLINKS[n] = out);
}
export function blinkAt(n, t) {
  let b = 0;
  for (const [t0, d] of blinksOf(n)) { if (t0 > t + 0.05) break; const u = (t - t0) / d; if (u <= 0 || u >= 1) continue; b = max(b, u < 0.3 ? mj(u / 0.3) : u < 0.47 ? 1 : 1 - mj((u - 0.47) / 0.53)); }
  for (const [a, z, c, o] of CLOSED[n] || []) b = max(b, mj((t - a) / c) * (1 - mj((t - z) / o)));
  return b;
}
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
export const YAWN = { teo: [[128.6, 130.4]], ama: [], nico: [] };
/** who mouths the song at t (PLAN 2.8): none in the 10.2 s opening; Ama alone 38.98-44.22; Ama (+ Nico to 95.96) 95.6-98.2 with Teo silent (chewing) and Nico silent 96-97.8; Ama (+ Nico to 131) 129.62-134.68 */
export function singers(t) {
  if (t < 10.0) return [];
  if (t >= 38.75 && t < 44.7) return []; // v4: nobody mouths the song while the brushes are at the lips (user V4 3)
  if (t >= 95.6 && t < 98.2) return t < 95.96 ? ['ama', 'nico'] : ['ama'];
  if (t >= 129.62 && t < 134.8) return t < 131.0 ? ['ama', 'nico'] : ['ama'];
  return ['teo', 'ama', 'nico'];
}
// the mouth moves only inside a sung word and opens and closes once per syllable (it used to hang half open between words,
// because the loudness envelope includes the accompaniment)
const WORDS = DATA.lines.flatMap((l) => l.words || []).map((w) => ({ ...w, n: max(1, (w.w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length) }));
export function buildMouth() {
  const track = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1.1 }); const sing = singMouth(track, DATA.lines);
  return (t) => {
    const w = WORDS.find((q) => t >= q.start - 0.06 && t <= q.end + 0.04); if (!w) return null;
    const m = sing(t); if (!m) return null;
    // long held notes stay open; short syllables pulse
    const d = (w.end - w.start) / w.n; const u = clamp((t - w.start) / max(1e-3, w.end - w.start)) * w.n; const pulse = 0.45 + 0.55 * Math.sin(PI * (u % 1 || (u >= w.n ? 1 : 0)));
    const k = 1.35 * (d > 1.1 ? 0.8 + 0.2 * pulse : pulse) * mj((t - (w.start - 0.06)) / 0.09) * (1 - mj((t - (w.end - 0.06)) / 0.1));
    const o = {}; for (const [key, v] of Object.entries(m)) o[key] = key === 'viseme_PP' ? v : min(key === 'jawOpen' ? 0.42 : 0.75, v * k);
    return o;
  };
}
export const onSungLine = (t) => DATA.lines.some((l) => t >= l.start - 0.09 && t <= l.end + 0.12);

/** face weights of a person at t. mouth: viseme weights (the singer only) or null. Returns { w, blink, expr } */
export function faceOf(n, t, mouth = null) {
  const X = exprAt(n, t); const T = TYPE[PEOPLE[n]]; const blink = blinkAt(n, t);
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const ph = (seedOf(n) % 100) / 16;
  const drift = 0.03 * sin(2 * PI * t / 6.3 + ph) + 0.015 * sin(2 * PI * t / 2.7 + 2 * ph);
  // the smile that follows a slow tender blink
  let bump = 0; if (X.bump) for (const [t0, d] of blinksOf(n)) { if (t0 > t) break; bump = max(bump, X.bump * win(t, t0 + d * 0.6, t0 + d * 0.6 + 0.35, 0.25, 0.4)); }
  let flash = 0;
  // a wide smile flattens a singing mouth into a slit
  const singing = !!mouth;
  const sm = singing ? min(0.32, clamp(X.SM + drift)) : min(0.88, clamp(X.SM + drift + bump));
  const open = 1 - blink;
  const lids = max(blink, X.LD * (mouth ? 0.3 : 1));
  const w = {
    mouthSmileLeft: sm, mouthSmileRight: sm * 0.97, mouthGrin: singing ? 0 : min(T.GR, X.GR), mouthWow: min(T.WO, X.WO), mouthPress: X.PR * (1 - min(1, talk * 4)),
    eyeSquintLeft: X.SQ * open, eyeSquintRight: X.SQ * open, eyeWideLeft: min(0.3, X.WI) * open, eyeWideRight: min(0.3, X.WI) * open,
    eyeDroopLeft: min(mouth ? 0.1 : 0.4, X.DR) * open, eyeDroopRight: min(mouth ? 0.1 : 0.4, X.DR) * open,
    eyeBlinkLeft: lids, eyeBlinkRight: lids,
    browInnerUp: clamp(X.BI + flash + 0.022 * sin(2 * PI * t / 4.7 + 3 * ph)), browOuterUpLeft: clamp(X.BO + flash), browOuterUpRight: clamp(X.BO + flash),
    cheekSquintLeft: singing ? min(0.3, X.CS) : X.CS, cheekSquintRight: singing ? min(0.3, X.CS) : X.CS, cheekBlush: clamp(X.BL, 0.12, 0.6),
    pupilBig: X.PU * open, glintBig: X.GL, jawOpen: 0,
  };
  for (const [a, b] of YAWN[n] || []) { const y = win(t, a, b - 0.5, 0.6, 0.6); if (y > 0) { w.jawOpen = max(w.jawOpen, 0.25 * y); w.mouthWow = max(w.mouthWow, 0.30 * y); w.mouthSmileLeft *= 1 - 0.8 * y; w.mouthSmileRight *= 1 - 0.8 * y;
    const shut = 0.85 * win(t, a + 0.35, b - 0.6, 0.4, 0.5); w.eyeBlinkLeft = max(w.eyeBlinkLeft, shut); w.eyeBlinkRight = max(w.eyeBlinkRight, shut); } }
  if (mouth) for (const [k, v] of Object.entries(mouth)) w[k] = max(w[k] || 0, v);
  return { w, blink: max(blink, w.eyeBlinkLeft), expr: X };
}

/** set the weights on the actor's morph meshes. wingOpen is kept (Actor.face clears every influence) */
export function applyFace66(A, F, look, wingOpen = 0) {
  A.face(F.w);
  for (const m of A.morphs) {
    const D = m.morphTargetDictionary, I = m.morphTargetInfluences;
    for (const [k, v] of Object.entries(look)) if (k in D) I[D[k]] = clamp(v, 0, 1.3) * (1 - F.blink);
    if ('wingOpen' in D) I[D.wingOpen] = clamp(wingOpen);
  }
}
void floor;
