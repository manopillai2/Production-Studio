// Episode 60 faces (copy of Xmas57Face.js: preset table, blends, fallbacks and blink rules unchanged; moods, accents and gates re-written for PLAN-B of ep 60). Ep 57 note: v5 cues, chewing and blink rules; v2 PLAN-B 2.1, softened in v3: one preset table, a different timeline and different amounts for each person. A pure function of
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

// mouth, brow, blush multipliers; reaction delay (the faces react 0.15-0.6 s after the cue, PLAN-B bible); extras
const WHO = {
  pip: { mouth: 1, brow: 1.1, blush: 1, lag: 0.15 },
  teo: { mouth: 1.2, brow: 1, blush: 1, lag: 0.1, add: { mouthSmileLeft: 0.25 } },
  ama: { mouth: (t) => (t < 55 ? 0.8 : 1), brow: 0.85, blush: 1, lag: (t) => (t < 55 ? 0.25 : 0.2) },
  nico: { mouth: (t) => 0.55 + 0.45 * ease((t - 40) / 55), brow: 1, blush: 1.4, lag: (t) => (t < 24 ? 0.5 : t < 55 ? 0.35 : t < 90 ? 0.2 : 0.15), add: (t) => (t < 24 ? { eyeLookDown: 0.1 } : null) },
  granny: { mouth: 0.85, brow: 1, blush: 1.2, lag: 0.2, add: { eyeSquintLeft: 0.1, eyeSquintRight: 0.1 } },
  bea: { mouth: 1.1, brow: 1.3, blush: 1, lag: 0.3 },
};
// "time code intensity": the mood held from that time on (blended over 0.5 s). Spring light, faces follow the action (PLAN.md Act 1-4)
const MOOD = {
  pip: '0 G;6.2 P;10.4 S;11.1 G;12.9 S;14.9 P .8;16.2 G;18.2 P;20.3 S;21.1 G;22.2 S;23.1 P .9;24.4 C;25.4 W .5;28 S;31.8 P;33.3 P .9;34.5 G;36.7 S;39 W .5;40.4 G;42.4 S;45.5 P;47.7 L .6;49 S;51.4 C;52.9 G;54.4 S;55.5 W .6;57.5 C;62.0 O .6;63.6 W;65 P;67 G;70.5 W;73.6 O .5;75.8 G;78.4 W;79.1 P;80.5 G;83.2 G;86.5 L .6;88 S;90.7 G;94.3 S;96 S;98.2 W .5;99.3 G;104.1 G;105.3 L .6;106.5 P;109.4 P 1;110.2 L;113 G;115 P;117 G;120 W .6;124.2 G;127.5 A;128.5 S',
  teo: '0 G;6.2 W .5;10.4 S;11.1 G;12.2 H .5;14.9 G;16.2 P;18.2 G;20.3 S;21.0 O .6;21.3 L;22.6 G;24.4 C;25.8 W .5;27.2 G;28 C;31.8 W .5;34 S;36.7 S;39 W .5;40.4 G;42.4 C;45.5 G;47.4 L .8;48.3 G;49 P;51.4 C;52.9 H;54.4 G;55.5 C;57.5 C;62.0 O .6;63.6 W;65 P;66.6 G;70.5 W;73.6 O .5;75.8 G;78.4 W;79.1 C;80.5 G;83.2 G;86.2 O .5;86.5 L;88 G;90.7 G;94.3 S;98.2 W .5;99.3 G;104.1 S;105.3 L .8;105.6 H .8;106.5 P;109.4 P 1;110.2 L;113 G;115.6 W .4;117 L;118.2 G;120 W .6;124.2 G;127.5 A',
  ama: '0 S;6.2 P;10.4 S;12.9 S;16.2 P;18.2 S;20.3 S;22.2 P;23.1 G;24.4 C;25.4 P .8;28 S;31.8 W .5;34 S;36.7 S;39 W .5;40.4 G;42.4 S;45.5 P;47.5 L .6;49 S;51.4 C;52.9 G;54.4 S;55.5 W .6;57.5 C;62.0 O .6;63.6 W;64.9 C .8;66 P;70.5 W;73.6 O .5;75.8 G;78.4 W;79.1 P;80.5 G;83.2 G;86.5 L .6;88 S;90.7 G;94.3 S;98.2 W .5;99.3 G;104.1 S;105.3 L .6;106.5 P;109.4 P 1;110.2 L;113 G;114.6 P;118.2 G;120 W .6;124.2 G;127.5 A',
  nico: '0 Y;6.4 Y;15.5 Y .9;22.0 S .6;22.6 L .8;23.9 G .7;25.5 S .7;28 Y .6;31.8 Y;32.4 T;33.4 P .8;36.7 S .7;39 C;40.4 G .6;45 S;47.7 L .6;49 S;51.4 C;52.9 W;54.2 O .6;55.5 W;57.5 C;62.0 O .8;64.6 W;66 P .8;70.5 W;73.6 O .5;75.8 W .6;78.4 W;79.1 T .8;80.5 P;83.2 G;86.5 L .5;88 G;90.7 G;94.3 S;97.7 W .5;98.18 H .5;98.6 L .7;101.3 G;103 S;105.3 L .5;106.5 P;109.4 P 1;110.2 L;113 G;115.4 P;117 G;120 W .6;124.2 G;127.5 A',
  granny: '0 P;6.2 P;12.9 S .8;16.2 G .8;22.2 S;25 S;31.8 T;35.5 P;36.7 S;39 G .8;45.5 P;50.9 L .6;53 S;55.5 H;57.5 P;62.0 W .6;65.7 P;67 S;70.5 S;73.6 W .5;79.1 S;80.5 P;83.2 G;90.7 G .8;94.3 S;98.2 W .5;99.3 G .8;104.1 S;109.4 T .8;110.2 L .7;112 S;115 G;117.4 P;120 P;124.2 A;127.5 A',
  bea: '0 G .6;6.2 S;12.9 S;22.2 S .8;23.4 O .6;24.4 P;31.4 C .6;32.0 T;32.6 G;33.6 P;36.7 S;39 G .8;45.5 S;55.5 S;62.0 O .6;65 S;70.5 S;73.6 W .4;80.6 T .9;83.2 G;90.7 G;98.2 O .7;98.8 L .6;101.3 G;109.4 P;110.2 L .8;113 G;117.4 T;120 P;124.2 A;127.5 A',
};
// short events on top of the mood: "time code intensity hold"
const ACCENT = {
  pip: '11.12 W .5 .4;12.98 W .4 .3;14.96 H .5 .3;23.14 H .6 .4;31.8 W .5 .4;40.44 H .5 .3;53.5 H .5 .3;62.0 O .7 .4;76.14 W .6 .4;86.54 H .8 .4;109.46 H .9 .5',
  teo: '11.12 W .5 .4;21.1 H .6 .4;40.44 H .5 .3;53.5 H .5 .3;62.0 O .7 .4;76.14 W .6 .4;86.54 H .9 .4;105.3 H .7 .4;109.46 H .9 .5',
  ama: '11.12 W .5 .4;23.14 H .5 .4;40.44 H .5 .3;53.5 H .5 .3;62.0 O .7 .4;76.14 W .6 .4;86.54 H .8 .4;109.46 H .9 .5',
  nico: '15.56 W .4 .4;23.14 H .4 .3;40.44 H .4 .3;55.5 O .6 .5;62.0 O .9 .5;76.14 W .5 .4;80.46 H .6 .5;86.54 H .8 .4;98.18 H .7 .6;109.46 H .9 .5',
  granny: '11.12 W .4 .4;21.1 S .5 .4;65.7 W .5 .5;86.54 W .4 .4;109.46 H .8 .4',
  bea: '22.24 O .5 .2;32.4 H .6 .3;80.81 T .6 .6;98.2 O .7 .3;109.46 H .8 .4',
};
const WINK = { granny: [], bea: [] };
const parse = (s) => s.split(';').map((e) => { const [t, c, k = 1, h = 0.3] = e.trim().split(/\s+/); return { t: Number(t), c, k: Number(k), h: Number(h) }; });
const MOODS = Object.fromEntries(Object.entries(MOOD).map(([n, s]) => [n, parse(s)]));
const ACCENTS = Object.fromEntries(Object.entries(ACCENT).map(([n, s]) => [n, parse(s)]));

// eye contact is never broken by a blink: the invitation (31.8-33.6, both look at each other and at Bea), the hand offer (79.1-80.7), the nose landing
const NOBLINK = { pip: [[32.0, 33.6]], nico: [[32.0, 33.6], [79.1, 80.7], [98.0, 101.4]], bea: [[31.4, 32.8]], teo: [[79.3, 80.7]], ama: [], granny: [] };
const CHEW = {}; const EATING = {}; const TONGUE = { teo: [[21.1, 21.8, 0.3]] };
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
