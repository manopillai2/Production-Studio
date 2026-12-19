// Builds client/src/engine/twinkle64v2-data.json = twinkle64-data.json (duration, lines, env) + v2 timelines (PLAN-V2 sections 3, 5, 6, 9).
// node build-data-v2.mjs
import fs from 'node:fs';
const root = new URL('../../', import.meta.url);
const v1 = JSON.parse(fs.readFileSync(new URL('client/src/engine/twinkle64-data.json', root)));
const r3 = (x) => Math.round(x * 1000) / 1000, BEAT = 0.737;
const beat = (t) => r3(Math.round(t / BEAT) * BEAT);
// hero lamps (12): light times in song seconds (null = lit from 0). bloom = the instant the glow peaks.
const lamps = [
  { id: 'L1', pos: [-7.5, 0, 0.75], on: 5.2, by: 'granny', pole: [3.4, 6.2] },
  { id: 'L1b', pos: [-11.0, 0, -1.9], on: 25.0, by: 'gold wave' },
  { id: 'L1c', pos: [-9.6, 0, 1.9], on: 25.6, by: 'gold wave' },
  { id: 'PL', pos: [-1.4, 0, -2.85], on: 0, by: 'lit from the start (park lamp)' },
  { id: 'LP0', pos: [-0.7, 0, 1.95], on: 113.4, by: 'granny', pole: [112.0, 114.0], spark: 114.9 },
  { id: 'HL', pos: [6.75, 0, -1.9], on: 160.4, by: 'granny', pole: [159.0, 161.0] },
];
// six more lane lamps along the wall (plan lists 12; the lantern chain lights them) - positions on the wall line z -2.25
[['W1', 0.4], ['W2', 1.6], ['W3', 2.8], ['W4', 4.4], ['W5', 9.3], ['W6', 12.4]].forEach(([id, x]) => lamps.push({ id, pos: [x, 0, id === 'W5' || id === 'W6' ? -2.0 : -2.2], on: null, by: 'chain (set by teoX below)' }));
// Teo's x along the lane (walk windows from PLAN-V2 section 6) to time the chain
const walk = [[99.0, -1.4], [112.6, -0.5], [115.3, -0.5], [121.1, 1.2], [130.9, 1.2], [138.8, 3.6], [146.0, 3.6], [159.5, 7.65]];
const timeAtX = (x) => { for (let i = 1; i < walk.length; i++) { const [t0, x0] = walk[i - 1], [t1, x1] = walk[i]; if (x1 === x0) continue; const lo = Math.min(x0, x1), hi = Math.max(x0, x1); if (x >= lo && x <= hi) return t0 + ((x - x0) / (x1 - x0)) * (t1 - t0); } return null; };
for (const l of lamps) if (l.on === null) l.on = beat(Math.max(114.9, timeAtX(l.pos[0] - 0.4) ?? 156));
// ~90 lanterns and bulbs; colour cycles pink #FFB3CF, butter #FFE38A, sky #A9DDFF; on time = Teo passes (beat-snapped)
const COL = ['#FFB3CF', '#FFE38A', '#A9DDFF']; const lanterns = []; let ci = 0;
const add = (grp, x, y, z, on) => lanterns.push({ id: `${grp}${lanterns.length}`, group: grp, pos: [r3(x), r3(y), r3(z)], color: COL[ci++ % 3], on: beat(on), kind: grp === 'eave' ? 'bulb' : 'lantern' });
for (let i = 0; i < 13; i++) { const x = 0 + i * 0.45; add('wallchain', x, 1.9 - 0.25 * Math.sin(Math.PI * ((x % 0.9) / 0.9)), -2.25, Math.max(114.9, timeAtX(x - 0.3) ?? 156)); }
for (let i = 0; i < 31; i++) { const x = -1 + i * 0.22; add('eave', x, 2.6, 2.4, Math.max(114.9, timeAtX(x - 0.3) ?? 156)); }
for (let i = 0; i < 20; i++) add('squarefest', -12.5 + i * 0.4, 2.2 - 0.2 * Math.sin(Math.PI * ((i % 5) / 4)), i % 2 ? 1.6 : -1.9, 25.0 + (i / 19) * 4.4); // joins the gold wave
for (let i = 0; i < 10; i++) add('park', -5 + i * 0.4, 1.4, -2.3, 52.94 + i * BEAT); // park gap festoon, lit at the reveal
for (let i = 0; i < 8; i++) add('garden', 6.2 + i * 0.5, 1.6, i % 2 ? -2.3 : 1.2, 159.5 + i * 0.3); // fairy crooks and hedge bulbs near the nest
for (let i = 0; i < 8; i++) add('arch', 5.8, 0.6 + i * 0.22, i % 2 ? 1.35 : -1.35, 150.48 + i * 0.2); // rose arch fairy bulbs
const trio = [{ id: 'T1', pos: [3.0, 1.55, -2.25], color: '#FFB3CF', on: 141.85 }, { id: 'T2', pos: [3.6, 1.8, -2.25], color: '#FFE38A', on: 143.5 }, { id: 'T3', pos: [4.2, 1.55, -2.25], color: '#A9DDFF', on: 143.66, ramp: 0.5 }];
// window timelines. Hero windows lit from 0. Valley: ~70 houses x ~6 panes = 400 panes, ids 0..399 sorted west to east (ascending x; the town builder must index panes this way).
const hero = [{ id: 'ama', on: 127.0, off: 214.6, pos: [1.4, 0.6, 1.9] }, { id: 'ama_gable', on: 127.0, off: 214.6, pos: [2.6, 0.6, -3.6] }, { id: 'pip', on: 170.0, off: 217.2, pos: [11.4, 2.25, -0.2], note: 'lit at 170.0 (shot 32, Pip peeks 170-173.5); rubs eye 195.5; waves 215.5-217.0' }];
const N = 400; let seed = 6464; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const valleyWindows = []; for (let i = 0; i < N; i++) { const dark = rnd() < 0.6; valleyWindows.push({ i, on: 0, off: dark ? null : null }); }
const dark = valleyWindows.map((w) => w); // placeholder to fill below
// off times: 60% go dark in a wave 212.6-218.0 swept west to east (ascending index); 40% stay lit
let k = 0; const goDark = valleyWindows.filter(() => true).map((w, i) => ({ i, d: rnd() < 0.6 }));
const darkIdx = goDark.filter((g) => g.d).map((g) => g.i); const valleyOff = new Array(N).fill(null); darkIdx.forEach((idx, n) => { valleyOff[idx] = r3(212.6 + (n / (darkIdx.length - 1)) * (218.0 - 212.6) + (rnd() - 0.5) * 0.12); });
const valleyLampCount = 40; const valleyLampOn = Array.from({ length: valleyLampCount }, (_, i) => r3(25.0 + (i / (valleyLampCount - 1)) * 4.4)); // follows his brush hand left to right
const events = [
  { t: 0.0, e: 'startLanternGlow' }, { t: 9.0, e: 'starTwinkle' }, { t: 15.62, e: 'starBloom', dur: 0.8 }, { t: 21.16, e: 'angelRing', n: 7, dur: 1.5 },
  { t: 23.28, e: 'goldTrail', to: 29.4 }, { t: [47, 64], e: 'starsRamp', from: 1500, to: 2600 }, { t: 58.0, e: 'moonGlowBehindCloud' },
  { t: 65.0, e: 'cloudSlideOff', to: 67.2 }, { t: 67.3, e: 'moonPathOnPond' }, { t: 88.5, e: 'flowersClose', to: 92.4, peak: [89.42, 90.62], order: 'west to east' },
  { t: 100.0, e: 'moonHalo', amount: 1.25, to: 112.0 }, { t: 103.3, e: 'bunnyWake' }, { t: 105.5, e: 'bunnyHop', to: 113.5 }, { t: 141.78, e: 'count', one: 141.85, two: 143.5, three: 143.66 },
  { t: 144.42, e: 'lanternPulse', to: 146.0 }, { t: 146.0, e: 'bloomPlus', amount: 0.06, from: 141.78, to: 148.0 }, { t: 160.9, e: 'bloomCut', to: 162.4 }, { t: 173.9, e: 'cloudBoatEnter', az: -60 },
  { t: 179.3, e: 'moonIntoBoat', to: 186.0, az: -38 }, { t: 186.0, e: 'moonPlus', amount: 1.1, to: 189.0 }, { t: 187.82, e: 'moonbeam', to: 191.96 }, { t: 198.0, e: 'boatAz', az: -10 },
  { t: 201.18, e: 'starBlaze' }, { t: 205.32, e: 'starTwinkleBack' }, { t: 207.0, e: 'wishLights', circle: 209.6, arrive: 211.82, colors: ['#FFB3CF', '#FFE38A', '#A9DDFF'] }, { t: 210.5, e: 'shootingStar', to: 211.7 },
  { t: 212.6, e: 'valleyWindowsOff', to: 218.0, fraction: 0.6 }, { t: 218.08, e: 'tenderSwell', to: 224.14, moonStar: 1.15, hemi: 0.05 }, { t: 226.68, e: 'promiseBand', note: 'faint aqua-pink low east, <= 20% of frame' },
  { t: 243.5, e: 'lanternDown', to: 247.0, level: 0.15 }, { t: 249.3, e: 'fade', to: 251.76 }, { t: 250.0, e: 'lastTwinkle' },
];
const presets = [['N0', 0, 23.28], ['N1', 23.28, 64.16], ['N2', 64.16, 112], ['N3', 112, 160.4], ['N4', 160.4, 201.18], ['N5', 201.18, 237.04], ['N6', 237.04, 251.76]].map(([id, t0, t1]) => ({ id, t0, t1 }));
const doc = { ...v1, v2: true, beat: BEAT,
  presets, lamps, lanterns, trio,
  windows: { hero, valley: { count: N, order: 'ascending x (west to east)', off: valleyOff, litStayFraction: 0.4, lampCount: valleyLampCount, lampOn: valleyLampOn, lampsOffAfterWave: false } },
  waves: { valleyLamps: { t0: 25.0, t1: 29.4, order: 'west to east, follows his brush hand' }, flowers: { t0: 88.5, t1: 92.4, order: 'west to east, 11 flowers' }, valleyWindowsDark: { t0: 212.6, t1: 218.0, order: 'ascending index' }, lanternChain: { t0: 114.9, t1: 159.5, order: 'as Teo passes (beat-snapped)' } },
  events };
fs.writeFileSync(new URL('client/src/engine/twinkle64v2-data.json', root), JSON.stringify(doc));
console.log('wrote twinkle64v2-data.json', Object.keys(doc).join(','), '| lamps', lamps.length, '| lanterns', lanterns.length, '| valley windows dark', darkIdx.length + '/' + N, '| bytes', JSON.stringify(doc).length);
