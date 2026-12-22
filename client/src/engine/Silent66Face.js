// Episode 66 "Silent Night": faces. Named expressions E01-E17 (PLAN-B-performance 2.6), per-character timelines (2.10, on the staging of
// PLAN.md 1.4 and the shot times of SHOTS-S1 / S2), timing order eyes -> brows -> mouth -> head (2.7), blinks (2.8), eye sparkle.
// Only Glory's mouth moves, only on the sung lines, from the voice (STORY-03 / FACE-02). Everything is a pure function of song time.
import { mouthTrackVoice } from './Nick12Mouth.js';
import { singMouth } from './motion/v1/Face.js';
import DATA from './silent66-data.json';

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
export const PEOPLE = { glory: 'angel', mary: 'adult', joseph: 'adult', ama: 'child', teo: 'toddler', grandpa: 'elderly', hostA: 'host', hostB: 'host', hostC: 'host', hostD: 'host' };

// ------------------------------------------------------------------ timelines: [cue time, expression]; a cue lands ~70 % formed on its word
// v3: a happy goodbye in the Cloud Garden; eager on the way in, welcome on landing, radiant on "hallelujah", lull while they sway
const host = (d) => [[0, 'radiant'], [1.6, 'tender'], [2.8, 'content'], [67.2, 'eager'], [71.0 + d, 'welcome'], [72.28 + d, 'radiant'], [75.4 + d, 'lull'], [84.4 + d, 'welcome'], [85.6, 'eager']];
export const TIMELINE = {
  glory: [[0, 'radiant'], [1.7, 'eager'], [2.9, 'wonder'], [4.4, 'welcome'], [8.2, 'tender'], [12.32, 'lull'], [13.72, 'wonder'], [15.92, 'lull'], [18.02, 'content'], [22.88, 'singJoy'], [24.4, 'wonder'], [25.6, 'tender'],
    [27.2, 'lull'], [31.8, 'curious'], [33.34, 'tender'], [35.2, 'quiet'], [36.3, 'lull'], [37.88, 'wonder'], [39.18, 'lull'], [44.12, 'tender'], [46.5, 'quiet'], [48.4, 'tender'],
    [51.54, 'singJoy'], [52.94, 'wonder'], [55.5, 'singJoy'], [59.3, 'singJoy'], [63.3, 'singJoy'], [66.82, 'wonder'], [67.98, 'singJoy'], [72.28, 'radiant'], [75.18, 'eager'],
    [77.58, 'radiant'], [79.6, 'quiet'], [81.4, 'welcome'], [83.2, 'eager'], [86.0, 'eager'], [95.3, 'quiet'], [103.0, 'welcome'], [106.74, 'lull'], [108.14, 'wonder'],
    [110.56, 'lull'], [112.42, 'tender'], [114.3, 'wonder'], [116.4, 'lull'], [118.28, 'tender'], [123.0, 'singJoy'], [126.32, 'wonder'], [128.0, 'lull'], [131.14, 'radiant'],
    [135.44, 'radiant'], [138.8, 'singJoy'], [142.6, 'content'], [145.0, 'sleepy']],
  mary: [[0, 'tender'], [6.0, 'quiet'], [8.0, 'tender'], [23.13, 'wonder'], [24.2, 'tender'], [27.2, 'welcome'], [29.6, 'quiet'], [31.8, 'tender'], [34.88, 'quiet'], [36.3, 'tender'],
    [39.0, 'quiet'], [41.2, 'tender'], [99.0, 'content'], [100.5, 'welcome'], [103.0, 'content'], [107.6, 'quiet'], [110.56, 'tender'], [113.7, 'tender'], [117.26, 'reverent'],
    [119.6, 'tender'], [122.9, 'quiet'], [127.44, 'reverent'], [130.0, 'wonder'], [132.0, 'tender'], [134.0, 'quiet'], [135.6, 'radiant'], [140.4, 'tender'], [145.0, 'sleepy']],
  joseph: [[0, 'content'], [11.2, 'quiet'], [13.0, 'content'], [25.6, 'welcome'], [27.6, 'quiet'], [31.8, 'tender'], [43.0, 'sleepy'], [99.0, 'curious'], [101.8, 'welcome'],
    [104.0, 'welcome'], [108.14, 'wonder'], [110.56, 'reverent'], [114.5, 'quiet'], [119, 'reverent'], [123.0, 'quiet'], [131.14, 'quiet'], [135.6, 'radiant'], [140.34, 'quiet']],
  ama: [[0, 'content'], [50.0, 'sleepy'], [55.6, 'curious'], [57.9, 'wonder'], [59.5, 'awe'], [62.26, 'quiet'], [63.5, 'wonder'], [66.9, 'wonder'], [69.3, 'curious'], [72.3, 'radiant'],
    [76.1, 'eager'], [77.83, 'wonder'], [79.3, 'shy'], [81.4, 'radiant'], [83.0, 'eager'], [92.0, 'quiet'], [93.6, 'eager'], [95.3, 'shy'], [103.5, 'quiet'], [107.8, 'quiet'],
    [108.14, 'wonder'], [110.56, 'reverent'], [113.8, 'tender'], [116.38, 'tender'], [118.6, 'quiet'], [122.85, 'radiant'], [125.8, 'wonder'], [128.0, 'tender'], [130.0, 'reverent'],
    [133.6, 'shy'], [135.6, 'radiant'], [138.74, 'quiet'], [143.5, 'sleepy']],
  teo: [[0, 'content'], [48.0, 'sleepy'], [58.8, 'curious'], [59.45, 'awe'], [60.6, 'shy'], [63.3, 'wonder'], [66.82, 'radiant'], [69.4, 'curious'], [72.4, 'radiant'], [75.8, 'curious'],
    [80.2, 'eager'], [86.0, 'eager'], [94.6, 'sleepy'], [97.3, 'eager'], [103.0, 'shy'], [106.74, 'curious'], [110.0, 'shy'], [113.6, 'awe'], [114.8, 'shy'], [119.4, 'radiant'],
    [122.75, 'radiant'], [125.0, 'wonder'], [128.2, 'curious'], [131.5, 'proud'], [136.4, 'proud'], [138.8, 'tender'], [140.5, 'content'], [143.4, 'sleepy']],
  grandpa: [[0, 'content'], [50.0, 'sleepy'], [57.9, 'curious'], [58.6, 'awe'], [62.26, 'quiet'], [63.9, 'wonder'], [68.0, 'quiet'], [69.4, 'curious'], [73.02, 'quiet'], [75.6, 'curious'],
    [80.4, 'welcome'], [83.0, 'content'], [94.8, 'tender'], [98.0, 'content'], [103.0, 'welcome'], [108.0, 'quiet'], [110.56, 'reverent'], [114.5, 'quiet'], [117.5, 'reverent'],
    [123.0, 'quiet'], [125.8, 'wonder'], [128.0, 'reverent'], [133.0, 'quiet'], [136.0, 'radiant'], [139.0, 'reverent'], [144.0, 'tender']],
  hostA: host(0), hostB: host(0.2), hostC: host(0.4), hostD: host(0.6),
};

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
/** named lyric words the singer must not blink on (first 0.3 s) */
const KEYWORDS = [13.72, 16.4, 22.88, 27.2, 28.84, 31.8, 37.88, 39.18, 52.94, 57.58, 59.3, 62.26, 66.82, 67.98, 71.24, 73.02, 77.58, 85.32, 108.14, 114.3, 117.26, 123.0, 126.32, 135.44, 140.34];
/** fixed blinks [time, duration]: the slow loving blink, the awe stare's double blink, the smile-blink after a tender moment */
const FIXED = {
  glory: [[21.1, 0.4], [145.8, 0.9]], mary: [[2.2, 0.38], [28.0, 0.9], [35.6, 0.4], [45.6, 0.6], [127.5, 0.4], [147.0, 0.8]], joseph: [[11.7, 0.3], [102.9, 0.3]],
  ama: [[61.4, 0.18], [61.75, 0.18], [134.4, 0.4]], teo: [[61.5, 0.18], [61.85, 0.18], [115.8, 0.2], [146.4, 0.8]], grandpa: [[61.6, 0.2], [61.95, 0.2], [133.0, 0.6]],
};
/** no blinking: [from, to] (the AWE stare, an eye flutter shot) */
const STARE = { ama: [[59.0, 61.35], [113.6, 115.6]], teo: [[59.1, 61.45], [113.3, 115.7]], grandpa: [[58.3, 61.5]], glory: [[31.8, 33.0]] };
/** eyes closed for a while: [from, to, closeDur, openDur] (sleep and dozing only, never during the singer's lines) */
const CLOSED = {
  joseph: [[44.6, 49.9, 1.2, 0.6]], ama: [[0, 55.3, 0.1, 0.5]], teo: [[0, 58.6, 0.1, 0.45], [149.0, 160, 0.9, 1]], grandpa: [[0, 57.7, 0.1, 0.8]],
  glory: [[149.0, 160, 1.2, 1]],
};
const BLINKS = {};
function blinksOf(n) {
  if (BLINKS[n]) return BLINKS[n];
  const R = rng(seedOf(`${n}:blink66`)); const out = [];
  for (let t = 0.6 + R() * 2; t < 151;) {
    const X = EXPR[TIMELINE[n][cueIndex(TIMELINE[n], t)][1]]; const dur = X.dur * (0.92 + R() * 0.16);
    const bad = (STARE[n] || []).some(([a, b]) => t > a - 0.3 && t < b) || (FIXED[n] || []).some(([a]) => Math.abs(a - t) < 2) || (n === 'glory' && KEYWORDS.some((w) => t > w - dur && t < w + 0.3));
    if (!bad) out.push([t, dur]);
    t += bad ? 0.35 : max(2.1, X.every[0] + R() * (X.every[1] - X.every[0]));
  }
  out.push(...(FIXED[n] || [])); out.sort((a, b) => a[0] - b[0]); return (BLINKS[n] = out);
}
/** eyelid closure 0..1 at t (fast close 30 %, hold 17 %, slower open) */
export function blinkAt(n, t) {
  let b = 0;
  for (const [t0, d] of blinksOf(n)) { if (t0 > t + 0.05) break; const u = (t - t0) / d; if (u <= 0 || u >= 1) continue; b = max(b, u < 0.3 ? mj(u / 0.3) : u < 0.47 ? 1 : 1 - mj((u - 0.47) / 0.53)); }
  for (const [a, z, c, o] of CLOSED[n] || []) b = max(b, mj((t - a) / c) * (1 - mj((t - z) / o)));
  return b;
}
export const asleep = (n, t) => (CLOSED[n] || []).some(([a, z]) => t >= a && t <= z);

// ------------------------------------------------------------------ small additive beats
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
/** eyebrow flashes (arriving on a face) */
const FLASH = { mary: [27.3, 29.6, 107.6, 132.4], joseph: [27.5, 101.9], ama: [55.8, 81.5, 134.2], teo: [119.3, 135.8], grandpa: [96.0, 136.1], glory: [25.4, 56.9, 81.4, 135.2] };
/** yawns [from, to] (never the singer) */
export const YAWN = { teo: [[95.1, 96.9], [143.4, 145.9]] };
const BREATH_IN = [11.87, 17.6, 23.6, 29.5, 35.65, 41.8, 51.1, 57.15, 62.85, 68.75, 74.75, 80.8, 106.3, 112.0, 117.85, 123.75, 130.7, 135.0];
/** the singer's phrase inhale 0..1: starts ~0.45 s before each line, peaks just before the word */
export function inhaleAt(t) { let b = 0; for (const a of BREATH_IN) b = max(b, win(t, a, a + 0.35, 0.4, 0.8)); return b; }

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
  let flash = 0; for (const f of FLASH[n] || []) flash = max(flash, 0.14 * win(t, f, f + 0.25, 0.18, 0.35));
  // a wide smile flattens a singing mouth into a slit
  const singing = n === 'glory' && onSungLine(t);
  const sm = singing ? min(0.32, clamp(X.SM + drift)) : min(0.88, clamp(X.SM + drift + bump));
  const open = 1 - blink;
  const lids = max(blink, X.LD * (n === 'glory' && onSungLine(t) ? 0.3 : 1));
  const w = {
    mouthSmileLeft: sm, mouthSmileRight: sm * 0.97, mouthGrin: singing ? 0 : min(T.GR, X.GR), mouthWow: min(onSungLine(t) && n !== 'glory' ? 0.15 : T.WO, X.WO), mouthPress: X.PR * (1 - min(1, talk * 4)),
    eyeSquintLeft: X.SQ * open, eyeSquintRight: X.SQ * open, eyeWideLeft: min(0.3, X.WI) * open, eyeWideRight: min(0.3, X.WI) * open,
    eyeDroopLeft: min(n === 'glory' && onSungLine(t) ? 0.1 : 0.4, X.DR) * open, eyeDroopRight: min(n === 'glory' && onSungLine(t) ? 0.1 : 0.4, X.DR) * open,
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
