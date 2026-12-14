// Episode 55 v5: lively, readable expressions (opt-in: shot setting kings1Face 'lively'; user, 12 Dec 2026: "Also improve the
// expressions"). Each person follows the song: wonder at the star, delight at the gifts and the Hallelujahs, tenderness at the
// manger, a gentle sadness on the myrrh verse. Brows lift on the sung words. Pure function of time.
import DATA from './kings1-data.json';

const { PI, sin, max, min } = Math;
const clamp = (x) => max(0, min(1, x));
const ease = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
/** windows [from, to, strength, rise, fall] */
const mood = (t, list) => min(1, list.reduce((s, [a, b, v = 1, i = 0.7, o = 0.9]) => max(s, v * ease((t - a) / i) * (1 - ease((t - b) / o))), 0));

// ------------------------------------------------------------------ what the song is about, felt by everyone
const HAPPY = [[0, 8.5, 0.25], [11, 36.8, 0.55], [46.6, 62.4, 0.65], [81.8, 106, 0.65], [124.3, 146, 0.7], [172.5, 177.3, 0.6], [187.6, 224.8, 0.75], [237.2, 270, 0.6, 1, 1]];
const DELIGHT = [[70.8, 73.4, 0.8, 0.35, 0.8], [76.4, 79.2, 0.6, 0.35, 0.8], [177.3, 187.6, 1, 0.8, 1.6], [220, 237.2, 1, 1, 1.2]];
const WONDER = [[37.7, 40.6, 0.7], [41.4, 46.4, 0.9], [59.0, 62.6, 0.8], [81.8, 87.6, 0.6], [108.4, 112.0, 0.8, 0.4, 1], [120, 124.3, 0.85], [124.3, 128.4, 0.6], [166.5, 172.5, 0.85, 1, 1], [177.3, 180.5, 0.5]];
const TENDER = [[63, 70.4, 0.8], [73.6, 81.6, 0.6], [98.1, 106, 0.4], [113, 119.6, 0.8], [140.4, 147.8, 0.5], [172.5, 177, 0.6], [210.4, 219.6, 0.7], [240, 258, 0.5]];
const SAD = [[152.4, 157.6, 0.45, 1.2, 0.8], [157.6, 165.4, 0.8, 1, 1.6]];

// ------------------------------------------------------------------ and each one's own moments
const OWN = {
  tobi: { wonder: [[9.0, 11.2, 1, 0.25, 0.8], [60.9, 63, 1, 0.4, 0.8]], delight: [[16.8, 18.6, 0.9, 0.3, 0.6], [96.4, 100, 0.7], [125.6, 129, 0.8], [186, 205, 0.85], [255, 262, 0.7]] },
  lila: { wonder: [[96, 99, 0.8, 0.4, 0.8]], delight: [[125.6, 135, 0.9], [192, 205, 0.9]] },
  balthazar: { wonder: [[7.6, 9.8, 0.8, 0.5, 0.8]], tender: [[147.8, 152.4, 0.8]] },
  caspar: { delight: [[11.2, 13.2, 0.7, 0.4, 0.6], [96.4, 98.4, 0.6]], tender: [[106.2, 108.4, 0.8]] },
  melchior: { delight: [[19, 20.8, 0.7, 0.4, 0.6], [80.8, 82.4, 0.6]], tender: [[68, 70.8, 0.8]] },
  mary: { tender: [[158.6, 165, 0.7], [180, 200, 0.6]] },
  joseph: { tender: [[158.6, 165, 0.7]] },
};
// how big each face plays, and how long after the others it reacts
const PLAY = { tobi: [1.1, 0.25], lila: [1.1, 0.35], melchior: [1, 0.2], caspar: [1, 0.3], balthazar: [1, 0.4], mary: [0.8, 0], joseph: [0.85, 0.15] };

/** 0..1 lift on each sung word, strongest on the first word of a line and on the long ones */
function accent(t) {
  let v = 0;
  for (const l of DATA.lines) {
    if (t < l.start - 0.5 || t > l.end + 0.6) continue;
    l.words.forEach((w, i) => {
      const u = (t - w.start) / 0.55;
      if (u > 0 && u < 1) v = max(v, sin(PI * u) * (i === 0 || w.end - w.start > 0.8 ? 1 : 0.55));
    });
  }
  return v;
}

const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
const blinks = (t, seed) => { const i = Math.floor(t / 3.6); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.6 + noise(k, seed) * 2.4; const d = Math.abs(t - c); if (d < 0.11) v = max(v, 1 - d / 0.11); } return v; };

/** morph weights for person n at song time t; mouth = the lip-sync shapes while singing, closed = staged shut eyes (0..1) */
export function expression(n, t, seed, { mouth = null, closed = 0, cute = false } = {}) {
  const [k, lag] = PLAY[n]; const own = OWN[n] || {}; const u = t - lag;
  const sad = mood(u, SAD) * k;
  const delight = mood(u, [...DELIGHT, ...(own.delight || [])]) * k * (1 - sad);
  const wonder = mood(u, [...WONDER, ...(own.wonder || [])]) * k * (1 - sad) * (1 - delight * 0.5);
  const tender = mood(u, [...TENDER, ...(own.tender || [])]) * (1 - delight);
  const happy = mood(u, HAPPY) * (1 - sad);
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const word = mouth ? accent(t) * (1 - sad * 0.6) : 0;
  // a slow drift so a held face is never frozen
  const drift = sin(t * 0.9 + seed) * 0.5 + sin(t * 0.53 + seed * 2.1) * 0.5;

  const smile = clamp(0.55 + happy * 0.45 + delight * 0.65 + tender * 0.2 + drift * 0.05 - sad * 0.6 - wonder * 0.15) * (1 - talk * 0.3);
  const cheek = clamp(0.24 + happy * 0.35 + delight * 0.75 + tender * 0.1 - sad * 0.18 - wonder * 0.1);
  const wide = clamp(0.18 + wonder * 0.82 - delight * 0.18 - tender * 0.15 - sad * 0.18);
  const inner = clamp(0.04 + wonder * 0.75 + tender * 0.3 + sad * 0.95 + word * 0.3);
  const outer = clamp(0.1 + wonder * 0.85 + delight * 0.5 + happy * 0.12 + word * 0.45 + drift * 0.06 - sad * 0.1);
  const squint = clamp(delight * 0.42);
  const lids = max(closed, blinks(t, seed) * (closed > 0.5 ? 0 : 1), tender * 0.16, sad * 0.24);

  const w = {
    eyeBlinkLeft: lids, eyeBlinkRight: lids, eyeSquintLeft: squint, eyeSquintRight: squint, cheekSquintLeft: cheek, cheekSquintRight: cheek,
    eyeWideLeft: wide, eyeWideRight: wide, browInnerUp: inner, browOuterUpLeft: outer, browOuterUpRight: outer * 0.94,
    mouthSmileLeft: smile, mouthSmileRight: smile * 0.96, mouthFrownLeft: sad * 0.32, mouthFrownRight: sad * 0.32,
  };
  // v8 faces: their eyes are already big and round, so never stretch them into a stare
  if (cute) { w.eyeWideLeft = w.eyeWideRight = wide * 0.3; w.browInnerUp = inner * 0.7; w.browOuterUpLeft *= 0.7; w.browOuterUpRight *= 0.7; }
  if (mouth) Object.assign(w, mouth);
  else {
    const open = max(wonder * 0.2, delight * 0.16);
    if (open > 0.01) w.jawOpen = open;
    if (wonder > 0.5) w.viseme_O = (wonder - 0.5) * 0.3;
  }
  return w;
}
