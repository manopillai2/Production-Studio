// Episode 57 faces (v5: v5/PLAN.md section 4 cues, chewing and blink rules; v2 PLAN-B 2.1, softened in v3): one preset table, a different timeline and different amounts for each person. A pure function of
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
  // v5: no fixed eye glance in "curious": the eyes follow the gaze target (watchers look at the working child's hands)
  C: { mouthSmileLeft: 0.6, mouthSmileRight: 0.45, ...two('browOuterUp', 0.3), ...two('eyeSquint', 0.2), browInnerUp: 0.1 },
  // v5: fond goodbye = S + browInnerUp 0.3
  A: { ...two('mouthSmile', 0.6), ...two('eyeSquint', 0.25), ...two('cheekSquint', 0.35), ...two('browOuterUp', 0.15), browInnerUp: 0.3 },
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
// v5 (v5/PLAN.md section 4): faces follow the activity. The working child concentrates (F) and is pleased after (P); watchers are
// curious (C) or eager (W .5), never neutral; bell takers wait eager, thank (T), then show the bell (H accent); a fond goodbye (A)
const MOOD = {
  pip: '0 G;2.6 S;11 G;12.9 S;14.2 L .6;15.6 S;16.3 P .8;18.9 S;25.5 C;30.9 F;31.8 P;32.2 P .9;34 W .5;36.7 S;41.6 G;42.4 C;47.4 F;48.3 P;50.88 L;53.08 W;55.02 G;57.62 S;59.26 F;60.1 P;60.84 T;61.8 S;63 C .8;65.5 S;67.76 S;70.5 W;72.2 S;75.94 G;84.3 H;86.1 P;87.6 G .8;89.5 W .5;91.56 G;92.7 S;100.3 W .4;101.16 C .6;103 S .8;109.4 O .8;110.4 W;111.9 C;113.98 W .5;118.2 G;120.2 L;122.14 S;122.2 W;123 G;124.2 W .5;129.2 T;130.3 G .8;134.26 G;142.58 G .8;147.22 L;148.4 G;150.9 W .8;152.0 L .8;153.2 B;155 G;156.12 G;159.08 L;161.22 G;163.34 G .9;165.5 W;167.4 G;169.7 G;171 A;173 G;174.2 L .8;180.1 G 1',
  teo: '0 G;2.6 C;11 C;12.2 H;13.9 O .6;14.6 G;16 S;16.3 P .8;18.9 S;25.5 C;26.6 F;27.6 P;28.9 C;32.2 G .9;34 W .5;36.7 S;41.6 G;42.4 C;43.3 F;44.0 P;45.0 H .7;45.7 C;50.88 L;53.08 W;55.02 G;57.62 S;59.26 C .8;61.0 F;62.2 P;62.94 T;64.0 S;67.76 S;70.5 W;72 B .7;74 S;75.94 G;80 C;84.34 S;86.76 G;87.6 G .9;89.5 W .5;91.56 G;92.7 S;101.16 W .6;109.4 O .8;110.4 W;111.9 C;113.98 C .6;115.2 P;116.6 G;118.2 G;120.2 L;122.14 S;122.2 W;123 G;124.2 W .5;127.12 T;128.2 G .8;134.26 G;142.58 G 1;147.22 L;148.4 G;150.9 W;152.2 L;153.4 G;156.12 P;159.08 G;161.08 L;161.6 B;163.34 G .9;165.5 W;167.4 G;169.7 G;171 A;173 G;174.2 L .8;180.1 G 1',
  ama: '0 G;2.6 S;12.9 S;16.3 P .8;18.9 S;25.5 C;28.7 F;29.7 P;31.0 C;32.2 P .9;34 W .5;36.7 S;41.6 G;42.4 C;45.3 F;46.2 P;47.4 C;50.88 S;51.6 L .8;53.08 W;55.02 G;57.5 T .9;59.26 T .6;61.0 C .8;63.1 F;64.3 P;65.04 T;66.0 S;67.76 S;70.5 W;72.2 S;75.94 S;84.34 S;86.76 G;87.6 G .9;89.5 W .5;91.56 G;92.7 S;97.6 P;98.6 G .7;101.16 W;109.4 O .8;110.4 W;111.9 C;113.98 W .5;118.2 G;120.2 L;122.14 S;122.2 W;123 G;124.2 W .5;131.26 T;132.4 G .8;134.26 G;142.58 G .9;147.22 L;148.4 G;150.9 W;152.4 L;153.6 G;156.12 G;159.08 L;161.22 G;163.34 G .9;165.5 W;167.4 G;169.7 G;171 A;173 G;174.2 L .8;180.1 G 1',
  nico: '0 Y;25.5 Y;41.58 W;43 Y;50.88 S;53.08 W;55.02 S;59 Y;92.7 Y .9;97.7 T;98.6 G .7;101.16 S;101.6 P;103 S;123.0 S;124.2 H;125.6 W .5;133.24 T;134.3 G .8;142.58 G .8;147.22 L;148.4 G;150.9 W;152.1 L;153.3 G;156.12 G;159.08 G .9;161.22 G;165.5 W;167.4 G;169.7 G;171 A;173 G;174.2 L .8;180.1 G 1',
  granny: '0 P;6 P;12.9 S .7;13.9 P;15.6 S;16.3 G .8;19 T;25.5 S;34 T;36.7 S;41.6 G .8;42.6 P;50.88 L .7;53.08 W;55.02 H;56.26 G .8;57.62 T;59.3 W .4;64.0 P;65.7 W .4;67.76 S;75.94 S;87.6 G .8;89.5 S;92.7 S;101.16 S;109.4 O .7;110.8 S;111.9 T;118.2 S;120.2 L .6;122.14 S;124.2 H;125.6 S;134.26 S;142.58 G .6;147.22 G .6;150.9 W .6;153 T;156.12 G;159.08 G;161.22 T;161.6 G .9;163.34 G;165.5 W;167.4 G;169.7 A;173.9 G;180.1 G 1',
  ono: '0 N;19 N;23.72 H;25.9 N;57 N;83.2 O .6;84.2 G .8;86.1 T;86.8 B;87.6 T .9;88.7 G .8;89.5 P;91.56 H;92.6 S;101.16 S;124.2 H;125 G;134.26 G .8;142.58 G .6;150.9 W .6;153 T;156.12 G;159.08 G;161.22 T;161.6 G .9;163.34 G;165.5 W;167.4 G;169.7 A;173.9 G;180.1 G 1',
  bea: '0 G .5;6 S;23.72 H;25.9 S;50.88 S;89.5 S;92.7 P;97.64 C .7;98.3 G .6;100.3 G;101.7 T;102.7 G;124.2 H;125 G;134.26 G .8;142.58 G .7;150.9 W;152.6 G;156.12 G;159.08 G .8;163.34 G;165.5 W;167.4 G;169.7 A;173.9 G;180.1 G 1',
  santa: '0 Z;110.5 Z;112 Z;113 D .5;116.6 O .8;117.2 T .9;118.4 B;119.4 G .9;119.9 B;120.5 L 1;121.9 G;122.6 T .8;124.2 H;125.4 P;134.26 S;142.58 G .8;150.9 W;152.4 G;156.12 G;160.52 L 1;161.6 T;163.34 G;165.5 W;167.4 G;169.44 G',
};
// short events on top of the mood: "time code intensity hold"
const ACCENT = {
  pip: '9.4 W .5 .4;19 O .5 .5;21.1 O .5 .5;23.3 O .5 .5;36.7 W .6 .5;38.84 H .6 .15;39.76 H .6 .15;40.28 H .6 .15;41.6 O .8 .25;53.5 O 1 .4;129.6 H .9 .6;136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2;176 H .5 .2',
  teo: '9.4 W .5 .4;19 G .6 .5;21.1 G .6 .5;23.3 G .6 .5;36.7 W .6 .5;38.84 H .6 .15;39.76 H .6 .15;40.28 H .6 .15;41.6 O .8 .25;127.52 H .9 .6;136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2',
  ama: '9.4 W .5 .4;19 G .6 .5;21.1 G .6 .5;23.3 G .6 .5;36.7 W .6 .5;38.84 H .6 .15;39.76 H .6 .15;40.28 H .6 .15;41.6 O .8 .25;131.66 H .9 .6;136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2',
  nico: '133.64 H .9 .6;136 W .6 .5;138 W .6 .5;140 W .6 .5;142.12 O 1 .5;168.66 H 1 .2',
  granny: '14.6 S .6 .6;36.7 W .6 .5;41.6 O .7 .25;136 W .5 .5;140 W .5 .5;168.66 H 1 .2',
  ono: '136 W .5 .5;140 W .5 .5;168.66 H .8 .2',
  bea: '23.72 O .7 .2;124.6 O .8 .3;136 W .6 .5;140 W .6 .5;168.66 H 1 .2',
  santa: '127.3 P .8 .4;129.4 P .8 .4;131.4 P .8 .4;133.4 P .8 .4;168.66 H .8 .2',
};
const WINK = { granny: [], santa: [127.5, 129.6, 131.7, 133.7, 164.9, 170.0] };
const parse = (s) => s.split(';').map((e) => { const [t, c, k = 1, h = 0.3] = e.trim().split(/\s+/); return { t: Number(t), c, k: Number(k), h: Number(h) }; });
const MOODS = Object.fromEntries(Object.entries(MOOD).map(([n, s]) => [n, parse(s)]));
const ACCENTS = Object.fromEntries(Object.entries(ACCENT).map(([n, s]) => [n, parse(s)]));

// v5: eye contact at a hand-over is never broken by a blink (giver and taker)
const BELL_T = [['teo', 127.02], ['pip', 129.10], ['ama', 131.16], ['nico', 133.14]];
const NOBLINK = { pip: [[84.9, 86.1]], ono: [[84.9, 86.1]], ama: [[97.3, 97.8]], nico: [[97.3, 97.8], [101.4, 101.8]], bea: [[101.4, 101.8]], teo: [], santa: [] };
for (const [n, T] of BELL_T) { NOBLINK[n].push([T - 0.3, T + 0.3]); NOBLINK.santa.push([T - 0.3, T + 0.3]); }
// v5: eating: the jaw chews (0.15-0.3 open at 3.3 Hz) inside these windows and the mouth stays shut between bites
const CHEW = { santa: [[118.5, 119.4], [119.9, 120.4]] };
const EATING = { santa: [118.4, 120.5] };
// v5: tongue tips: Teo licks the icing off his finger; Ama's tongue peeks out while she presses and dots (concentration)
const TONGUE = { teo: [[45.0, 45.6, 0.7]], ama: [[28.75, 29.2, 0.25], [45.6, 46.1, 0.25]] };

const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const span = (t, a, b, e) => ease((t - a) / e) * (1 - ease((t - b + e) / e));
/** v5: a blink every 2.5-5 s (centres 3.75 s apart +-0.625), moved out of eye-contact windows, plus one at the start of each head
 *  turn over 45 deg (o.turns: [[time, degrees]], optional) */
const blinks = (n, t, seed, turns) => {
  const i = floor(t / 3.75); let v = 0;
  const one = (c) => { const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); };
  const at = (k) => k * 3.75 + noise(k, seed) * 1.25;
  for (const k of [i - 1, i, i + 1]) { let c = at(k); const w = (NOBLINK[n] || []).find(([a, b]) => c > a - 0.1 && c < b + 0.1); if (w) { c = w[1] + 0.15; if (at(k + 1) - c < 2.0) continue; } one(c); } // moved out of the eye contact, or dropped if the next is near
  for (const [at, deg] of turns || []) if (abs(deg) > 45 && !(NOBLINK[n] || []).some(([a, b]) => at > a - 0.1 && at < b + 0.1)) one(at + 0.08);
  return v;
};

const FALLBACK = {
  tongueOut: (v) => ({ mouthWow: v * 0.6 }), // the plan's fallback (every v4 cast face has tongueOut: checked 14 Dec)
  mouthGrin: (v) => ({ mouthSmileLeft: v * 0.6, mouthSmileRight: v * 0.6, jawOpen: v * 0.22 }),
  mouthLaugh: (v) => ({ mouthSmileLeft: v * 0.7, mouthSmileRight: v * 0.7, jawOpen: v * 0.45 }),
  mouthWow: (v) => ({ viseme_O: v * 0.8, jawOpen: v * 0.2 }),
  mouthPress: (v) => ({ mouthSmileLeft: v * 0.2, mouthSmileRight: v * 0.2 }),
  eyeDroopLeft: (v) => ({ eyeBlinkLeft: v * 0.5 }), eyeDroopRight: (v) => ({ eyeBlinkRight: v * 0.5 }),
  cheekBlush: (v) => ({ cheekSquintLeft: v * 0.25, cheekSquintRight: v * 0.25 }),
};

/**
 * face weights for person n at time t. o: {has (Set of this face's keys), sings, voice 0..1, mouth (visemes), eyeYaw, eyePitch (rad left
 * over from the head), gape, laugh, turns (optional [[time, degrees]] of this person's head turns: a turn over 45 deg starts with a
 * blink)}. Returns {w, headPitch, headRoll, code}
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
  // licking and concentrating: the tip of the tongue (v5 times: Teo licks his finger 45.0-45.6)
  const tongue = (TONGUE[n] || []).reduce((v, [a, b, k]) => max(v, k * span(t, a, b, 0.12)), 0);
  if (tongue > 0.001) w.tongueOut = tongue;
  const code = list[i].c;
  // eyes carry what the head did not turn
  // v3: at most 0.6 of the gaze keys, so a side glance never leaves a sliver of white (the head turns the rest)
  // v5: the gaze sets the eyes (a preset's look is only a floor, never added on top, so the eyes stay on their target); looking
  // down reaches 0.5 sooner, because the head pitches at most 15 deg over a table task and the eyes carry the rest
  if (o.eyeYaw > 0.02) w.eyeLookLeft = max(w.eyeLookLeft || 0, 0.6 * min(1, o.eyeYaw / 0.45));
  if (o.eyeYaw < -0.02) w.eyeLookRight = max(w.eyeLookRight || 0, 0.6 * min(1, -o.eyeYaw / 0.45));
  if (o.eyePitch > 0.02) w.eyeLookDown = max(w.eyeLookDown || 0, 0.5 * min(1, o.eyePitch / 0.3));
  if (o.eyePitch < -0.02) { w.eyeLookUp = 0.6 * min(1, -o.eyePitch / 0.4); w.eyeLookDown = 0; }
  if (o.sings) { // the voice owns the mouth; eyes, brows and cheeks keep the mood
    for (const key of ['mouthGrin', 'mouthLaugh', 'mouthWow']) if (w[key]) w[key] = min(0.2, w[key]);
    for (const side of ['Left', 'Right']) w[`mouthSmile${side}`] = (w[`mouthSmile${side}`] || 0) * 0.5;
    for (const side of ['Left', 'Right']) { w[`browOuterUp${side}`] = (w[`browOuterUp${side}`] || 0) + o.voice * 0.35; const bl = w[`eyeBlink${side}`] || 0; if (bl) { w[`eyeSquint${side}`] = max(w[`eyeSquint${side}`] || 0, 0.4 * bl); w[`eyeBlink${side}`] = 0; } }   // v3: a singer's happy eyes stay open (a part-closed lid reads half-shut)
    w.jawOpen = 0; delete w.viseme_O;
    for (const [key, v] of Object.entries(o.mouth || {})) w[key] = max(w[key] || 0, v);
  }
  if (o.gape) w.jawOpen = max(w.jawOpen || 0, o.gape);
  // v5: chewing owns the jaw while eating: 3.3 Hz, each chew 0.15-0.3 open, shut between the chews and between the bites
  const eat = EATING[n]; if (eat && !o.sings && t > eat[0] && t < eat[1]) {
    let jaw = 0; for (const [a, b] of CHEW[n]) if (t > a && t < b) { const x = (t - a) * 3.3; const k = floor(x); jaw = (0.15 + 0.15 * noise(k, 9)) * max(0, sin(2 * Math.PI * x)) * span(t, a, b, 0.08); }
    w.jawOpen = jaw; delete w.viseme_O; if (w.mouthWow) w.mouthWow = 0;
  }
  if (o.laugh) { w.mouthLaugh = max(w.mouthLaugh || 0, o.laugh * (o.sings ? 0.2 : 0.55)); }
  // v5: blinks continue through eager (W) faces (v4 skipped them, so a waiting child went 7 s without one); only a gasp holds them
  const shut = blinks(n, t, o.seed, o.turns);
  if (code !== 'O') for (const side of ['Left', 'Right']) w[`eyeBlink${side}`] = max(w[`eyeBlink${side}`] || 0, shut);
  for (const s of WINK[n] || []) { const d = t - s; if (d > 0 && d < 0.3) w.eyeBlinkLeft = max(w.eyeBlinkLeft || 0, ease(d / 0.08) * (1 - ease((d - 0.2) / 0.1))); }
  // keys this face does not have yet become the nearest ones it has
  for (const [key, make] of Object.entries(FALLBACK)) if (w[key] && !o.has.has(key)) { for (const [to, v] of Object.entries(make(w[key]))) w[to] = (w[to] || 0) + v; delete w[key]; }
  for (const key of Object.keys(w)) w[key] = clamp(w[key]);
  // v3: a blink closes from the smiling eye, not on top of it (two added lid shapes overshoot into a thin slit); gaze keys capped
  for (const side of ['Left', 'Right']) { const b = w[`eyeBlink${side}`] || 0; if (b && w[`eyeSquint${side}`]) w[`eyeSquint${side}`] *= 1 - b; w[`eyeWide${side}`] = min(0.45, w[`eyeWide${side}`] || 0); w[`eyeDroop${side}`] = 0; }
  for (const key of ['eyeLookLeft', 'eyeLookRight', 'eyeLookUp']) if (w[key]) w[key] = min(0.6, w[key]);
  if (w.eyeLookDown) w.eyeLookDown = min(0.5, w.eyeLookDown);
  const headPitch = code === 'L' ? -0.12 * blend : code === 'Y' ? 0.1 * blend : code === 'P' ? -0.08 * blend : 0;
  const headRoll = code === 'T' ? 0.14 * blend * (n === 'santa' ? -1 : 1) : code === 'B' ? 0.1 * blend : n === 'bea' && code === 'H' ? 0.14 : code === 'C' ? 0.06 * blend : code === 'A' ? 0.08 * blend : 0;
  return { w, headPitch, headRoll, code };
}
