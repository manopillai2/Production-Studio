// Episode 57 v3 faces (v2 PLAN-B 2.1, softened in v3): one preset table, a different timeline and different amounts for each person. A pure function of
// song time. Shape keys that a cast GLB does not have yet (mouthGrin, mouthLaugh, mouthWow, mouthPress, tongueOut, eyeLook*, eyeDroop*,
// cheekBlush) fall back to keys it does have, or are dropped.
const { max, min, abs, sin, floor, exp } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };

export const NEW_KEYS = ['mouthGrin', 'mouthLaugh', 'mouthWow', 'mouthPress', 'tongueOut', 'eyeLookLeft', 'eyeLookRight', 'eyeLookUp', 'eyeLookDown', 'eyeDroopLeft', 'eyeDroopRight', 'cheekBlush'];
const two = (k, v) => ({ [`${k}Left`]: v, [`${k}Right`]: v });
// v3 (user on v2: "the faces looks scary"): every preset keeps the eyes round and open. Happy eyes are eyeSquint (v3 cast: the
// lower edge rises into a crescent, the round top stays), never eyeBlink or eyeDroop (a lowered lid reads half-shut and sly).
// No brow-down, small eyeWide (white round a small iris glares), small open mouths. v2 table: v2-frozen/engine/Xmas57Face.js.
const PRESET = {
  N: { ...two('mouthSmile', 0.3), ...two('cheekSquint', 0.15), ...two('browOuterUp', 0.1) },
  S: { ...two('mouthSmile', 0.6), ...two('eyeSquint', 0.25), ...two('cheekSquint', 0.35), ...two('browOuterUp', 0.15) },
  G: { mouthGrin: 0.5, ...two('mouthSmile', 0.35), ...two('eyeSquint', 0.35), ...two('cheekSquint', 0.5), ...two('browOuterUp', 0.25) },
  L: { mouthLaugh: 0.6, ...two('eyeSquint', 0.4), ...two('cheekSquint', 0.6), ...two('browOuterUp', 0.35), browInnerUp: 0.15 },
  W: { ...two('eyeWide', 0.25), ...two('browOuterUp', 0.5), browInnerUp: 0.35, mouthWow: 0.3, ...two('mouthSmile', 0.3) },
  O: { ...two('eyeWide', 0.4), ...two('browOuterUp', 0.6), browInnerUp: 0.3, mouthWow: 0.55, ...two('mouthSmile', 0.15) },
  T: { ...two('eyeSquint', 0.35), browInnerUp: 0.25, ...two('mouthSmile', 0.55), cheekBlush: 0.5 },
  P: { ...two('mouthSmile', 0.7), mouthGrin: 0.15, ...two('browOuterUp', 0.3), ...two('eyeSquint', 0.2) },
  F: { browInnerUp: 0.15, mouthPress: 0.4, ...two('mouthSmile', 0.2), eyeLookDown: 0.4 },
  C: { mouthSmileLeft: 0.6, mouthSmileRight: 0.45, ...two('browOuterUp', 0.3), ...two('eyeSquint', 0.2), eyeLookLeft: 0.25 },
  Y: { mouthPress: 0.3, ...two('mouthSmile', 0.4), cheekBlush: 0.8, eyeLookDown: 0.35, browInnerUp: 0.2 },
  Z: { ...two('eyeBlink', 1), ...two('mouthSmile', 0.35), browInnerUp: 0.1 },
  D: { ...two('mouthFrown', 0.15), mouthPress: 0.2, browInnerUp: 0.45, eyeLookDown: 0.3 },
  B: { ...two('eyeBlink', 1), ...two('mouthSmile', 0.9), ...two('cheekSquint', 0.7), cheekBlush: 0.5 },
  H: { ...two('browOuterUp', 0.6), mouthGrin: 0.45, ...two('mouthSmile', 0.2), ...two('eyeWide', 0.2) },
};

// mouth, brow, blush multipliers; reaction delay; extras
const WHO = {
  pip: { mouth: 1, brow: 1.1, blush: 1, lag: 0.15 },
  teo: { mouth: 1.2, brow: 1, blush: 1, lag: 0.1, add: { mouthSmileLeft: 0.25 } },
  ama: { mouth: (t) => (t < 51.4 ? 0.7 : 1), brow: 0.8, blush: 1, lag: (t) => (t < 51.4 ? 0.25 : 0.18) },
  nico: { mouth: (t) => 0.6 + 0.4 * ease((t - 98.6) / 34.5), brow: 1, blush: 1.4, lag: (t) => (t < 98.6 ? 0.35 : 0.2), add: (t) => (t < 98.6 ? { eyeLookDown: 0.1 } : null) },
  granny: { mouth: 0.85, brow: 1, blush: 1.2, lag: 0.2, add: { eyeSquintLeft: 0.1, eyeSquintRight: 0.1 } },
  ono: { mouth: (t) => (t < 88.7 ? 0.7 : 1), brow: 1, blush: 1, lag: (t) => (t < 83 ? 0.5 : t < 124.8 ? 0.35 : 0.2), add: { browInnerUp: 0.15 } },
  bea: { mouth: 1.1, brow: 1.3, blush: 1, lag: 0.12 },
  santa: { mouth: 1.2, brow: 1.4, blush: 1.3, lag: 0.2 },
};

// "time code intensity": the mood held from that time on (blended over 0.5 s)
const MOOD = {
  pip: '0 S;11 G;12.9 S;14.2 L .6;15.6 S;25.5 N;30.3 F;31.36 P;32 P .9;34 W .5;41.58 S;42.4 F;48.2 P;50.88 L;53.08 W;55.02 G;57.62 S;60.84 P;63 S;67.76 S;70.5 W;72.2 S;75.94 G;84.34 H;85.06 G .7;86.76 G;89.5 W .5;91.56 G;92.7 S;100.3 W .4;101.16 F .4;103 S .8;109.4 O;110.8 S;111.9 D .45;113.98 T;118.2 G;120.2 L;122.14 S;122.2 W;123 G;124.2 G;126.34 O .6;129.1 G .8;134.26 G;142.58 G .8;147.22 L;148.4 G;150.9 W .8;152.0 L .8;153.2 B;155 G;156.12 G;159.08 L;161.22 G;163.34 G .9;165.08 W;167.4 G;169.44 G;173.34 L;180.1 G 1',
  teo: '0 C;6 C;11 C;12 G;12.9 C;13.9 O .6;14.6 G .5;16 S;25.5 N;28.2 F;29.22 G;32 G .9;34 W .5;41.58 S;42.4 C;47.4 N;48.4 C;50.88 L;53.08 W;55.02 G;57.62 S;62.94 Y .6;64.4 D .25;67.76 S;70.5 W;72 B .7;74 S;75.94 G;80 C;84.34 S;86.76 G;89.5 W .5;91.56 G;92.7 S;101.16 W .6;109.4 O;110.8 S;111.9 D .45;113.98 D .8;115.2 P .6;115.88 S;116.58 G .9;118.2 G;120.2 L;122.14 S;122.2 W;123 G;126.34 O .6;127.02 G .8;134.26 G;142.58 G 1;147.22 L;148.4 G;150.9 W;152.2 L;153.4 G;156.12 P;159.08 G;161.08 L;161.6 B;163.34 G .9;165.08 W;167.4 G;169.44 G;173.34 L;180.1 G 1',
  ama: '0 F .4;6 S;12.9 S;25.5 N;25.9 F;27.1 P;28 S;32 P .8;34 W .5;41.58 S;42.4 N;43.6 F;44.9 S;50.88 S;51.6 L .8;53.08 W;55.02 G;57.62 T .9;59.3 S;65.04 P;67.76 S;70.5 W;72.2 S;75.94 S;84.34 S;86.76 G;89.5 W .5;91.56 G;92.7 S;97.64 H;98.2 G .6;101.16 W;109.4 O;110.8 S;111.9 D .45;113.98 T;118.2 G;120.2 L;122.14 S;122.2 W;123 G;126.34 O .6;131.16 G .8;134.26 G;142.58 G .9;147.22 L;148.4 G;150.9 W;152.4 L;153.6 G;156.12 G;159.08 L;161.22 G;163.34 G .9;165.08 W;167.4 G;169.44 G;173.34 L;180.1 G 1',
  nico: '0 Y;25.5 Y;41.58 W;43 Y;50.88 S;53.08 W;55.02 S;59 Y;92.7 Y .9;97.64 Y .5;98.6 S .5;101.16 S;123.0 S;124.2 H;125.6 S;126.34 Y .5;133.14 G .8;134.26 G .7;142.58 G .8;147.22 L;148.4 G;150.9 W;152.1 L;153.3 G;156.12 G;159.08 G .9;161.22 G;165.08 W;167.4 G;169.44 G;173.34 L;180.1 G 1',
  granny: '0 T;6 P;12.9 S .7;15.6 S;19 T;25.5 N;31.36 P;34 T;41.58 O .7;42.6 P;50.88 L .7;53.08 W;55.02 H;56.26 G .8;57.62 T;59.3 W .4;65.7 W .4;67.76 S;75.94 S;92.7 S;101.16 S;109.4 O .7;110.8 S;111.9 T;118.2 S;120.2 L .6;122.14 S;124.2 H;125.6 S;134.26 S;142.58 G .6;147.22 G .6;150.9 W .6;153 T;156.12 G;159.08 G;161.22 T;161.6 G .9;163.34 G;165.08 W;167.4 G;169.44 T;180.1 G 1',
  ono: '0 N;19 N;23.72 H;25.9 N;57 N;83.18 O;84.2 G .8;86 T .8;86.8 B;88.7 G .8;89.5 P;91.56 H;92.6 S;101.16 S;124.2 H;125 G;134.26 G .8;142.58 G .6;150.9 W .6;153 T;156.12 G;159.08 G;161.22 T;161.6 G .9;163.34 G;165.08 W;167.4 G;169.44 T;180.1 G 1',
  bea: '0 G .5;6 S;23.72 H;25.9 S;50.88 S;89.5 S;92.7 P;97.64 T;98.3 G .6;100.3 G;101.6 T;103 G;124.2 H;125 G;134.26 G .8;142.58 G .7;150.9 W;152.6 G;156.12 G;159.08 G .8;163.34 G;165.08 W;167.4 G;173.34 L;180.1 G 1',
  santa: '0 Z;110.5 Z;112 Z;113 D .5;116.6 O .8;117.2 T .9;118.2 B;119.4 G;120.5 L 1;121.9 G;122.2 T .8;124.2 H;125.4 P;134.26 S;142.58 G .8;150.9 W;152.4 G;156.12 G;160.52 L 1;161.6 T;163.34 G;165.08 W;167.4 G;169.44 G',
};
// short events on top of the mood: "time code intensity hold"
const ACCENT = {
  pip: '19 O .5 .5;21.1 O .5 .5;23.3 O .5 .5;38.84 H .6 .15;39.76 H .6 .15;40.28 H .6 .15;53.5 O 1 .4;114.9 D .3 .6;136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2;176 H .5 .2',
  teo: '19 G .6 .5;21.1 G .6 .5;23.3 G .6 .5;38.84 H .6 .15;39.76 H .6 .15;40.28 H .6 .15;136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2',
  ama: '19 G .6 .5;21.1 G .6 .5;23.3 G .6 .5;38.84 H .6 .15;39.76 H .6 .15;40.28 H .6 .15;136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2',
  nico: '136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2',
  granny: '14.6 S .6 .6;136 W .5 .5;140 W .5 .5;168.66 H 1 .2',
  ono: '136 W .5 .5;140 W .5 .5;168.66 H .8 .2',
  bea: '23.72 O .7 .2;124.6 O .8 .3;136 W .6 .5;140 W .6 .5;168.66 H 1 .2',
  santa: '127.3 P .8 .4;129.4 P .8 .4;131.4 P .8 .4;133.4 P .8 .4;168.66 H .8 .2',
};
const WINK = { granny: [], santa: [127.5, 129.6, 131.7, 133.7, 164.9, 170.0] };
const parse = (s) => s.split(';').map((e) => { const [t, c, k = 1, h = 0.3] = e.trim().split(/\s+/); return { t: Number(t), c, k: Number(k), h: Number(h) }; });
const MOODS = Object.fromEntries(Object.entries(MOOD).map(([n, s]) => [n, parse(s)]));
const ACCENTS = Object.fromEntries(Object.entries(ACCENT).map(([n, s]) => [n, parse(s)]));

const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const blinks = (t, seed) => { const i = floor(t / 3.7); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.7 + noise(k, seed) * 2.4; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };

const FALLBACK = {
  mouthGrin: (v) => ({ mouthSmileLeft: v * 0.6, mouthSmileRight: v * 0.6, jawOpen: v * 0.22 }),
  mouthLaugh: (v) => ({ mouthSmileLeft: v * 0.7, mouthSmileRight: v * 0.7, jawOpen: v * 0.45 }),
  mouthWow: (v) => ({ viseme_O: v * 0.8, jawOpen: v * 0.2 }),
  mouthPress: (v) => ({ mouthSmileLeft: v * 0.2, mouthSmileRight: v * 0.2 }),
  eyeDroopLeft: (v) => ({ eyeBlinkLeft: v * 0.5 }), eyeDroopRight: (v) => ({ eyeBlinkRight: v * 0.5 }),
  cheekBlush: (v) => ({ cheekSquintLeft: v * 0.25, cheekSquintRight: v * 0.25 }),
};

/**
 * face weights for person n at time t. o: {has (Set of this face's keys), sings, voice 0..1, mouth (visemes), eyeYaw, eyePitch (rad left
 * over from the head), gape, laugh}. Returns {w, headPitch, headRoll, code}
 */
export function faceAt(n, t, o) {
  const who = WHO[n]; const val = (x) => (typeof x === 'function' ? x(t) : x);
  const lag = val(who.lag); const u = t - lag;
  const list = MOODS[n]; let i = 0; while (i < list.length - 1 && u >= list[i + 1].t) i++;
  const w = {}; const add = (preset, k) => { if (k <= 0.001) return; for (const [key, v] of Object.entries(preset)) w[key] = (w[key] || 0) + v * k; };
  const blend = i > 0 ? ease((u - list[i].t) / (list[i].c === 'O' ? 0.14 : 0.5)) : 1;
  const amount = (m) => m.k;
  if (blend < 1) add(PRESET[list[i - 1].c], amount(list[i - 1]) * (1 - blend));
  add(PRESET[list[i].c], amount(list[i]) * blend);
  for (const a of ACCENTS[n]) {
    const d = u - a.t; if (d < -0.02 || d > a.h + 0.8) continue;
    const k = a.k * ease(d / 0.14) * (1 - ease((d - a.h) / 0.6));
    for (const [key, v] of Object.entries(PRESET[a.c])) w[key] = max(w[key] || 0, v * k);
  }
  const mouthK = val(who.mouth);
  for (const key of Object.keys(w)) { if (/^mouth/.test(key)) w[key] *= mouthK; else if (/^brow/.test(key)) w[key] *= who.brow; else if (key === 'cheekBlush') w[key] *= who.blush; }
  const extra = val(who.add); if (extra) for (const [key, v] of Object.entries(extra)) w[key] = (w[key] || 0) + v;
  // licking and concentrating: the tip of the tongue
  const tongue = n === 'teo' ? max(t > 47.4 && t < 48.2 ? 0.8 : 0, t > 28.2 && t < 29.2 ? 0.25 : 0) : n === 'ama' && ((t > 25.9 && t < 27.1) || (t > 43.6 && t < 44.9)) ? 0.3 : 0;
  if (tongue) w.tongueOut = tongue;
  const code = list[i].c;
  // eyes carry what the head did not turn
  // v3: at most 0.6 of the gaze keys, so a side glance never leaves a sliver of white (the head turns the rest)
  if (o.eyeYaw > 0.02) w.eyeLookLeft = (w.eyeLookLeft || 0) + 0.6 * min(1, o.eyeYaw / 0.45);
  if (o.eyeYaw < -0.02) w.eyeLookRight = (w.eyeLookRight || 0) + 0.6 * min(1, -o.eyeYaw / 0.45);
  if (o.eyePitch > 0.02) w.eyeLookDown = (w.eyeLookDown || 0) + 0.6 * min(1, o.eyePitch / 0.4);
  if (o.eyePitch < -0.02) w.eyeLookUp = 0.6 * min(1, -o.eyePitch / 0.4);
  if (o.sings) { // the voice owns the mouth; eyes, brows and cheeks keep the mood
    for (const key of ['mouthGrin', 'mouthLaugh', 'mouthWow']) if (w[key]) w[key] = min(0.2, w[key]);
    for (const side of ['Left', 'Right']) w[`mouthSmile${side}`] = (w[`mouthSmile${side}`] || 0) * 0.5;
    for (const side of ['Left', 'Right']) { w[`browOuterUp${side}`] = (w[`browOuterUp${side}`] || 0) + o.voice * 0.35; const bl = w[`eyeBlink${side}`] || 0; if (bl) { w[`eyeSquint${side}`] = max(w[`eyeSquint${side}`] || 0, 0.4 * bl); w[`eyeBlink${side}`] = 0; } }   // v3: a singer's happy eyes stay open (a part-closed lid reads half-shut)
    w.jawOpen = 0; delete w.viseme_O;
    for (const [key, v] of Object.entries(o.mouth || {})) w[key] = max(w[key] || 0, v);
  }
  if (o.gape) w.jawOpen = max(w.jawOpen || 0, o.gape);
  if (o.laugh) { w.mouthLaugh = max(w.mouthLaugh || 0, o.laugh * (o.sings ? 0.2 : 0.55)); }
  const shut = max(blinks(t, o.seed), WINK[n]?.some((s) => abs(t - s) < 0.001) ? 1 : 0);
  if (code !== 'W' && code !== 'O') for (const side of ['Left', 'Right']) w[`eyeBlink${side}`] = max(w[`eyeBlink${side}`] || 0, shut);
  for (const s of WINK[n] || []) { const d = t - s; if (d > 0 && d < 0.3) w.eyeBlinkLeft = max(w.eyeBlinkLeft || 0, ease(d / 0.08) * (1 - ease((d - 0.2) / 0.1))); }
  // keys this face does not have yet become the nearest ones it has
  for (const [key, make] of Object.entries(FALLBACK)) if (w[key] && !o.has.has(key)) { for (const [to, v] of Object.entries(make(w[key]))) w[to] = (w[to] || 0) + v; delete w[key]; }
  for (const key of Object.keys(w)) w[key] = clamp(w[key]);
  // v3: a blink closes from the smiling eye, not on top of it (two added lid shapes overshoot into a thin slit); gaze keys capped
  for (const side of ['Left', 'Right']) { const b = w[`eyeBlink${side}`] || 0; if (b && w[`eyeSquint${side}`]) w[`eyeSquint${side}`] *= 1 - b; w[`eyeWide${side}`] = min(0.45, w[`eyeWide${side}`] || 0); w[`eyeDroop${side}`] = 0; }
  for (const key of ['eyeLookLeft', 'eyeLookRight', 'eyeLookUp', 'eyeLookDown']) if (w[key]) w[key] = min(0.6, w[key]);
  const headPitch = code === 'L' ? -0.12 * blend : code === 'Y' ? 0.1 * blend : code === 'P' ? -0.08 * blend : 0;
  const headRoll = code === 'T' ? 0.14 * blend * (n === 'santa' ? -1 : 1) : code === 'B' ? 0.1 * blend : n === 'bea' && code === 'H' ? 0.14 : 0;
  return { w, headPitch, headRoll, code };
}
