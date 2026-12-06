// "Ring Your Little Bells" V4 (episode 3), "Bell Point at Sunrise": the performance. Plan: projects/ep03-ring-your-little-bells-hq/DIRECTION-PLAN.md and
// PLAN-B-PERFORMANCE.md (anchors and gates). One continuous performance on one set (Bells4Set.js); shots only choose cameras and light. Opt-in: setting.bells4.
// Everything is a pure function of song time. Girl is the only singing mouth; Leo and Boy never open their mouths.
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { mouthShape } from './FaceRig.js';
import { Performer, V, Q, clamp01, ease, ramp, chain, keyAt, mixN, mixA } from './Bells4Performer.js';
import { world, handbell, halo, shade, environmentFor, L, groundY } from './Bells4Set.js';
import DATA from './bells4-data.json';

const { PI, sin, cos, min, max, abs, exp, atan2, hypot } = Math;
export const LEAD = 'girl';
const NAMES = ['leo', 'girl', 'boy'];
// picture-left Girl (x -1), Leo (0), Boy (x +1). Bells are held in each child's right hand.
const CAST = {
  leo: { asset: 'Little Leo', height: 0.99, seed: 2.9, react: 0.15, speed: 1.0 },
  girl: { asset: 'Glow Girl', height: 1.02, seed: 1.3, react: 0.25, speed: 1.0 },
  boy: { asset: 'Glow Boy', height: 0.96, seed: 4.4, react: 0.5, speed: 0.9 },
};
const trap = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));

// ---------- strikes (PLAN-B anchors; every one lands on a heard bell tone or a sung bell word) ----------
const STR = { leo: [], girl: [], boy: [] };
const S = (who, ts, a = 0.8) => { for (const w of who === 'all' ? NAMES : [].concat(who)) for (const t of [].concat(ts)) STR[w].push([t, a]); };
// intro
S('girl', [0.61, 1.42, 4.99], 0.7); S('leo', [2.73, 3.05, 5.29], 0.65); S('boy', 3.66, 0.25); S('leo', 4.35, 0.5);
// C1: the call
S('girl', [6.5, 7.88, 11.08, 13.16, 15.0, 15.6], 0.75); S('leo', [11.48, 13.16, 15.0, 15.6], 0.75);
// I1: tag
S('leo', [17.05, 18.33, 20.59, 21.23], 0.7); S('girl', [19.63, 20.25], 0.7);
// V1
S('girl', [21.6, 23.4], 0.35); S('boy', 27.68, 0.5); S('girl', 28.54, 0.6); S('leo', 29.01, 0.6);
// C2: all on every anchor
S('all', [29.4, 31.22, 34.36, 34.66, 36.3, 38.2, 38.82], 0.8);
// V2: high, low
S('all', [40.7, 42.0], 0.7); S('leo', 46.94, 0.9);
// C3: up and down
S('all', [47.4, 49.18, 53.18, 54.24, 56.08, 56.68, 57.47], 0.85);
// bell break: conversation, then Boy's turn
S('leo', [58.06, 58.93, 60.62, 61.55, 62.37, 63.5], 0.7); S('girl', [58.41, 59.36, 59.98, 60.93, 61.87, 62.85, 64.45], 0.7); S('boy', [63.81, 64.89, 66.35, 67.44], 0.7);
// V3: left, right
S('all', [68.68, 69.96], 0.8);
// C4: pendulum
S('all', [75.2, 76.78, 80.46, 82.1, 83.92, 84.52], 0.85);
// V4: softly
S('all', [86.36, 87.0], 0.22); S('all', 89.95, 0.22); S('boy', [90.35, 91.41], 0.3); S('girl', 92.51, 0.3);
// C5: grow
[[93.45, 0.3], [94.7, 0.4], [97.72, 0.55], [98.65, 0.7], [99.76, 0.85], [101.52, 0.95], [102.12, 1.0]].forEach(([t, a]) => S('all', t, a));
// I3: solos, all-three strike, solos
S('boy', [103.82, 105.09, 105.9, 106.69, 107.25, 108.35, 109.82], 0.6); S('leo', [110.08, 111.04, 111.66, 112.13, 113.07, 113.79, 114.59, 115.07], 0.7);
S('all', 115.73, 1.0); S('girl', [116.48, 116.94, 117.53, 118.03, 118.8, 119.73, 120.85], 0.7); S('all', [121.45, 122.22, 122.72], 0.9);
// C6
S('all', [123.2, 132.06], 0.9); S('all', [128.2, 129.66], 0.6); S('girl', [135.77, 136.4], 0.3); S('leo', 138.29, 0.3); S('boy', 138.73, 0.3);
// Boy's courage ladder scales his swing
const CONF = (t) => (t < 27.6 ? 0.55 : t < 47 ? 0.75 : t < 63.8 ? 0.9 : 1);
for (const [i, s] of STR.boy.entries()) STR.boy[i] = [s[0], s[1] * CONF(s[0])];
for (const w of NAMES) STR[w].sort((a, b) => a[0] - b[0]);
export const STRIKES = STR;

// ---------- marks: everyone stands still except Leo's tag (17.2-19.5) and the step to the shore (91.5-93.0) ----------
const M0 = L.marks, M1 = L.shore;
const tag = [M0.leo[0], M0.leo[1]]; const hop = [0.45, 0.12];
export const MOVES = {
  leo: { at: M0.leo, ry: 0.05, moves: [{ t0: 17.2, t1: 18.2, to: hop, ry: 0.5 }, { t0: 18.5, t1: 19.5, to: tag, ry: 0 }, { t0: 91.5, t1: 92.5, to: M1.leo, ry: 0 }] },
  girl: { at: M0.girl, ry: 0.1, moves: [{ t0: 91.45, t1: 92.35, to: M1.girl, ry: 0 }] },
  boy: { at: M0.boy, ry: -0.1, moves: [{ t0: 91.7, t1: 93.0, to: M1.boy, ry: 0 }] },
};
// facing: the friends turn toward each other during the conversation
const FACE = { leo: [[57.9, 0.0], [58.0, -0.25], [63.6, 0.0], [63.7, 0.45], [67.8, 0.0]], girl: [[57.9, 0], [58.0, 0.45], [64.0, 0.0]], boy: [] };

// ---------- the bell hand: [out from the body, up, forward] in arm lengths from the shoulder ----------
const R = { rest: [0.18, -0.56, 0.58], ring: [0.24, -0.34, 0.74], show: [0.16, -0.2, 0.82], offer: [0.08, -0.2, 0.92], soft: [0.04, -0.46, 0.62], high: [0.95, 0.82, 0.18], low: [0.16, -1.15, 0.28],
  left: [-0.8, -0.05, 0.8], right: [0.85, -0.1, 0.7], clutch: [-0.02, -0.4, 0.5], up: [0.3, 0.3, 0.7] };
const Lh = { down: [0.26, -0.74, 0.14], open: [0.42, -0.42, 0.62], tummy: [-0.04, -0.66, 0.52], chest: [-0.1, -0.42, 0.55], ear: [0.5, 0.18, 0.42], balance: [0.5, -0.66, 0.18], point: [0.22, 0.42, 0.82], wave: [0.52, 0.32, 0.5],
  shh: [-0.04, 0.38, 0.45], twohand: [-0.04, -0.46, 0.46], beckon: [0.45, -0.3, 0.7], stop: [0.2, -0.05, 0.85] };
const right = { leo: [], girl: [], boy: [] }; const left = { leo: [], girl: [], boy: [] };
const K = (map, who, t, pose, d = 0.6) => { for (const w of who === 'all' ? NAMES : [].concat(who)) map[w].push({ t: t + (who === 'all' ? CAST[w].react * 0.4 : 0), pose, d }); };
K(right, 'all', 0, 'rest', 0.01); K(left, 'all', 0, 'down', 0.01);
// intro: Girl and Leo ring; Boy clutches his bell with both hands after his accident
K(right, 'girl', 0.35, 'ring', 0.25); K(right, 'girl', 5.6, 'rest', 0.6); K(right, 'leo', 2.5, 'ring', 0.3); K(right, 'leo', 5.6, 'rest', 0.6);
K(right, 'boy', 3.55, 'ring', 0.1); K(right, 'boy', 4.15, 'clutch', 0.4); K(left, 'boy', 3.9, 'twohand', 0.3);
// C1
K(right, ['girl', 'leo'], 6.3, 'ring', 0.4); K(left, ['girl', 'leo', 'boy'], 8.7, 'ear', 0.45); K(left, ['girl', 'leo', 'boy'], 10.3, 'down', 0.6); K(left, 'girl', 14.1, 'beckon', 0.4); K(left, 'girl', 15.8, 'down', 0.6);
K(right, 'girl', 16.9, 'rest', 0.6); K(right, 'leo', 16.9, 'ring', 0.5); K(right, 'leo', 21.6, 'rest', 0.5); K(right, 'girl', 19.4, 'ring', 0.4); K(right, 'girl', 21.3, 'show', 0.5);
// V1: Girl shows the bell; Boy rings for the first time
K(left, 'girl', 21.4, 'chest', 0.7); K(left, 'girl', 24.3, 'ear', 0.6); K(left, 'girl', 27.9, 'down', 0.7); K(right, 'girl', 24.5, 'rest', 0.6); K(right, 'boy', 27.4, 'ring', 0.25); K(left, 'boy', 27.3, 'down', 0.4);
// C2
K(right, 'all', 29.1, 'ring', 0.4); K(right, 'all', 37.9, 'offer', 0.4); K(right, 'all', 39.2, 'rest', 0.5);
// V2: high, low, be still
K(right, 'girl', 39.9, 'high', 0.5); K(right, 'leo', 40.0, 'high', 0.5); K(right, 'boy', 40.1, 'high', 0.5);
K(right, 'girl', 41.2, 'low', 0.55); K(right, 'leo', 41.3, 'low', 0.5); K(right, 'boy', 41.4, 'low', 0.5);
K(right, 'all', 42.45, 'soft', 0.6); K(left, 'girl', 42.7, 'stop', 0.3); K(left, 'girl', 43.4, 'down', 0.5); K(right, 'all', 46.7, 'rest', 0.3);
// C3: elevator
K(right, 'all', 46.9, 'ring', 0.3); K(right, 'all', 47.2, 'high', 0.4); K(right, 'all', 49.7, 'ring', 0.5); K(left, 'all', 50.6, 'ear', 0.5); K(left, 'all', 52.2, 'down', 0.5);
K(right, 'all', 52.8, 'low', 0.5); K(right, 'all', 54.55, 'ring', 0.5); K(right, 'all', 56.9, 'high', 0.2); K(right, 'all', 57.7, 'rest', 0.5);
// bell break: Girl and Leo talk with their bells; Boy waits, then answers
K(right, ['girl', 'leo'], 57.9, 'ring', 0.4); K(right, 'boy', 63.4, 'ring', 0.4); K(left, 'girl', 63.9, 'open', 0.4); K(left, 'girl', 65.0, 'down', 0.6); K(left, 'leo', 62.9, 'tummy', 0.5);
K(right, 'girl', 64.7, 'rest', 0.5); K(left, 'boy', 62.2, 'down', 0.4); K(left, 'all', 67.5, 'balance', 0.3);
// V3: left, right
K(right, 'all', 68.0, 'rest', 0.4); K(right, 'all', 68.68 - 0.5, 'right', 0.5); K(right, 'all', 69.96 - 0.6, 'left', 0.55); K(right, 'all', 70.5, 'rest', 0.7);
K(left, 'all', 70.4, 'point', 0.5); K(left, 'all', 72.15, 'wave', 0.4); K(left, 'all', 74.6, 'down', 0.6);
// C4: pendulum
K(right, 'all', 75.2 - 0.45, 'right', 0.45); K(right, 'all', 76.78 - 0.5, 'left', 0.5); K(right, 'all', 77.7, 'rest', 0.5); K(left, 'all', 78.6, 'ear', 0.4); K(left, 'all', 79.8, 'down', 0.4);
K(right, 'all', 80.46 - 0.4, 'right', 0.4); K(right, 'all', 82.1 - 0.5, 'left', 0.5); K(right, 'all', 83.0, 'ring', 0.5); K(right, 'all', 85.0, 'rest', 0.4);
// V4: softly, smile, the tree
K(right, 'all', 85.5, 'soft', 0.5); K(left, ['leo', 'boy'], 86.1, 'shh', 0.35); K(left, ['leo', 'boy'], 87.1, 'down', 0.5); K(left, 'girl', 85.8, 'chest', 0.5); K(left, 'girl', 87.5, 'open', 0.4); K(left, 'girl', 88.3, 'down', 0.5);
K(left, 'all', 88.8, 'wave', 0.4); K(left, 'all', 89.7, 'down', 0.5); K(right, 'all', 90.4, 'rest', 0.5);
// C5: grow
K(right, 'all', 93.0, 'soft', 0.4); K(right, 'all', 94.4, 'rest', 0.4); K(right, 'all', 97.4, 'ring', 0.5); K(right, 'all', 100.8, 'up', 0.5); K(left, 'all', 101.9, 'open', 0.5); K(left, 'all', 103.2, 'down', 0.6); K(right, 'all', 103.0, 'rest', 0.5);
// I3: solos
K(right, 'boy', 103.5, 'ring', 0.3); K(right, 'boy', 110.5, 'rest', 0.4); K(right, 'leo', 109.8, 'ring', 0.3); K(right, 'leo', 115.4, 'rest', 0.4); K(right, 'girl', 116.0, 'ring', 0.3); K(right, 'girl', 121.2, 'rest', 0.4);
K(right, 'all', 115.3, 'ring', 0.3); K(right, 'all', 115.95, 'rest', 0.3); K(right, 'all', 121.2, 'ring', 0.3); K(left, 'girl', 107.5, 'chest', 0.8); K(left, 'girl', 110.5, 'down', 0.6); K(left, 'boy', 112, 'chest', 0.8); K(left, 'boy', 115.3, 'down', 0.6);
// C6: our turn, the crown
K(right, 'all', 122.9, 'high', 0.4); K(right, 'all', 124.2, 'offer', 0.35); K(right, 'all', 125.5, 'rest', 0.5); K(left, 'all', 125.7, 'ear', 0.5); K(left, 'all', 127.5, 'down', 0.5);
K(right, 'all', 127.9, 'low', 0.4); K(right, 'all', 130.0, 'ring', 0.5); K(right, 'all', 131.9, 'ring', 0.3); K(right, 'all', 133.1, 'high', 0.3); K(right, 'all', 134.7, 'rest', 0.7); K(right, 'girl', 135.6, 'ring', 0.3); K(right, 'girl', 136.8, 'rest', 0.5);
K(left, 'all', 132.9, 'open', 0.4); K(left, 'all', 134.7, 'down', 0.7);
for (const m of [right, left]) for (const w of NAMES) m[w].sort((a, b) => a.t - b.t);
const WAVES = [[72.2, 74.6]];

// ---------- looks and moods ----------
const looks = { leo: [], girl: [], boy: [] }; const moods = { leo: [], girl: [], boy: [] };
const look = (who, t, at, d = 0.7) => { for (const w of who === 'all' ? NAMES : [].concat(who)) looks[w].push({ t: t + (who === 'all' && d > 0.05 ? CAST[w].react : 0), at, d: w === 'boy' ? max(d, 1.0) : max(d, 0.8) * (d < 0.8 ? 1 : 1) }); };
const mood = (who, t, m, d = 0.5) => { for (const w of who === 'all' ? NAMES : [].concat(who)) moods[w].push({ t: t + (who === 'all' ? CAST[w].react : 0), m, d }); };
look('all', 0, 'cam', 0.01); mood('all', 0, 'calm', 0.01);
// intro: the bells call; they turn to each other; Boy's accident
look('girl', 0.4, 'bell:girl', 0.5); look('leo', 0.7, 'girl', 0.5); mood('leo', 0.9, 'curious'); look('leo', 2.6, 'bell:leo', 0.5); look('boy', 1.4, 'girl', 1.0); look('girl', 2.6, 'leo', 0.5); mood('girl', 2.8, 'joy');
look('boy', 3.7, 'bell:boy', 0.4); mood('boy', 3.8, 'wonder'); look('leo', 3.8, 'boy', 0.4); look('girl', 4.8, 'boy', 0.5); look('boy', 4.3, 'leo', 0.8); mood('boy', 4.5, 'curious'); look('girl', 5.6, 'cam', 0.5); look(['leo', 'boy'], 5.9, 'cam', 0.6);
// C1: Girl faces the viewer on her lines; the friends watch her and answer
look('leo', 6.5, 'girl', 0.5); look('boy', 6.6, 'bell:girl', 0.9); look('leo', 8.8, 'cam', 0.4); look('boy', 9.4, 'cam', 0.9); mood('leo', 11.48, 'joy'); look('leo', 11.6, 'cam', 0.4); look('girl', 11.75, 'leo', 0.4); look('girl', 12.4, 'cam', 0.5); look('boy', 12.0, 'leo', 1.0);
look('girl', 14.0, 'boy', 0.4); look('girl', 15.8, 'cam', 0.5); look('boy', 15.2, 'girl', 1.0); mood('boy', 15.3, 'curious'); mood('girl', 15.3, 'smile');
look('girl', 17.0, 'leo', 0.5); look('leo', 17.1, 'boy', 0.4); look('boy', 17.8, 'leo', 1.0); look('girl', 19.6, 'bell:girl', 0.5); look('leo', 20.6, 'girl', 0.5); look('boy', 21.2, 'leo', 1.0); mood('boy', 21.7, 'smile');
// V1
look('girl', 21.5, 'cam', 0.4); look('leo', 21.9, 'bell:girl', 0.6); look('boy', 22.3, 'bell:girl', 1.0); look('leo', 23.9, 'bell:leo', 0.6); look('girl', 24.8, 'cam', 0.4); look('leo', 25.4, 'boy', 0.5); look('boy', 26.5, 'bell:boy', 1.0);
look('boy', 27.7, 'bell:boy', 0.3); mood('boy', 27.8, 'wonder'); look('leo', 27.83, 'boy', 0.3); look('girl', 27.95, 'boy', 0.4); mood('girl', 27.95, 'joy'); mood('boy', 28.2, 'smile'); look('all', 29.1, 'cam', 0.5); mood('all', 29.3, 'joy');
// C2 and verse 2
look('girl', 32.1, 'cam', 0.5); look('leo', 31.2, 'girl', 0.5); look('boy', 32.6, 'leo', 1.0); look('all', 33.8, 'cam', 0.7);
look('all', 39.4, 'myBell', 0.5); mood('all', 42.6, 'calm', 0.7); look('girl', 42.6, 'cam', 0.8); look(['leo', 'boy'], 42.7, 'myBell', 0.9); look('girl', 46.7, 'leo', 0.5); look('leo', 46.9, 'bell:leo', 0.4); mood('leo', 46.94, 'joy'); look('boy', 46.9, 'leo', 1.0); look('girl', 47.2, 'cam', 0.5); mood('girl', 47.2, 'joy');
// C3
look('all', 47.4, 'cam', 0.5); look('leo', 50.2, 'cabin:leo', 0.7); look('boy', 49.0, 'cabin:boy', 1.2); look('girl', 50.8, 'cam', 0.6); look('all', 53.1, 'cam', 0.6); look('boy', 55.0, 'cabin:boy', 1.2); look('girl', 57.6, 'boy', 0.4); look('leo', 57.4, 'girl', 0.4); look('boy', 57.8, 'girl', 1.0);
// bell break
look('girl', 58.2, 'leo', 0.5); look('leo', 58.2, 'girl', 0.5); look('boy', 58.4, 'leo', 1.0); look('boy', 59.9, 'girl', 1.0); look('boy', 61.4, 'leo', 1.0); look('boy', 62.9, 'girl', 1.0); mood('boy', 62.4, 'calm');
look('leo', 63.95, 'boy', 0.3); look('girl', 64.05, 'boy', 0.3); look('boy', 63.8, 'bell:boy', 0.5); look('girl', 64.5, 'boy', 0.5); look('leo', 65.3, 'boy', 0.5); mood('boy', 64.9, 'smile'); look('boy', 66.3, 'girl', 0.6); look('boy', 67.5, 'cam', 0.8); look('leo', 67.6, 'boy', 0.4); look('girl', 67.7, 'cam', 0.5);
// V3
look('all', 68.0, 'cam', 0.5); look('all', 70.45, 'upsky', 0.7); mood('all', 70.6, 'wonder'); look('girl', 73.0, 'cam', 0.6); look(['leo', 'boy'], 74.0, 'cam', 0.7); mood('all', 74.2, 'joy');
// C4
look('all', 75.2, 'cam', 0.5); look('leo', 78.5, 'girl', 0.4); look('boy', 78.9, 'leo', 1.0); look('girl', 78.6, 'cam', 0.5); look('all', 80.3, 'cam', 0.5); look('all', 83.25, 'cam', 0.5);
// V4: softly, smile, the tree
look('all', 85.5, 'myBell', 0.9); mood('all', 85.5, 'calm', 0.8); look('girl', 85.9, 'cam', 0.5); mood('leo', 86.5, 'wonder'); look('leo', 86.9, 'bell:leo', 0.4); look('girl', 87.0, 'cam', 0.5); mood('girl', 87.0, 'joy'); mood('leo', 87.35, 'joy'); look('leo', 87.3, 'girl', 0.5); mood('boy', 87.7, 'joy'); look('boy', 87.7, 'girl', 1.0);
look('all', 88.9, 'tree', 0.8); look('girl', 89.9, 'tree', 0.7); mood('all', 89.0, 'smile'); look('girl', 91.0, 'cam', 0.6); look(['leo', 'boy'], 91.0, 'cam', 0.8);
// C5
look('all', 93.2, 'cam', 0.5); look('leo', 96.0, 'girl', 0.5); look('boy', 96.5, 'leo', 1.0); look('girl', 96.1, 'cam', 0.5); look('all', 100.6, 'cam', 0.6); mood('all', 100.9, 'joy'); mood('all', 102.7, 'smile');
// I3: sunrise and solos
look('all', 103.4, 'sun', 1.2); mood('all', 103.6, 'wonder'); look('girl', 105.0, 'boy', 0.6); look('leo', 106.2, 'boy', 0.6); look('boy', 106.0, 'bell:boy', 1.0); look('girl', 110.07, 'boy', 0.4); mood('boy', 110.3, 'joy'); look('boy', 110.6, 'tree', 1.0);
look('girl', 110.3, 'leo', 0.5); look('boy', 111.0, 'leo', 1.0); look('leo', 110.0, 'bell:leo', 0.5); look('leo', 115.1, 'tree', 0.5); look('all', 115.6, 'tree', 0.4); mood('all', 115.8, 'wonder'); look('girl', 116.3, 'bell:girl', 0.5); look(['leo', 'boy'], 116.5, 'girl', 0.6); look('girl', 119.6, 'cam', 0.6); mood('all', 120.5, 'joy');
look('all', 121.5, 'sun', 0.7);
// C6
look('all', 123.0, 'cam', 0.5); mood('all', 123.2, 'joy'); look('all', 124.5, 'cam', 0.4); mood('all', 124.6, 'wonder'); look('all', 125.7, 'cam', 0.5); look('all', 128.2, 'cam', 0.5); look('all', 130.7, 'cam', 0.4); mood('all', 131.0, 'joy');
look('leo', 134.7, 'girl', 0.6); look('boy', 134.9, 'leo', 1.0); look('girl', 134.8, 'boy', 0.5); mood('all', 135.0, 'smile'); look('all', 136.0, 'cam', 0.6); look('all', 138.0, 'sun', 1.0); mood('boy', 138.8, 'joy');
for (const m of [looks, moods]) for (const w of NAMES) m[w].sort((a, b) => a.t - b.t);

// teaching words: no blinks near them
const T = { high: 40.7, low: 42.0, still: 43.24, left: 68.68, right: 69.96, softly: 86.36, smile: 87.2 };
const NOBLINK = [[T.high, T.high], [T.low, T.low], [42.89, 43.59], [T.left, T.left], [T.right, T.right], [T.softly, T.softly], [T.smile, T.smile], [137.5, 139.7]].map(([a, b]) => [a - 0.35, b + 0.3]);
const STILL = [[43.24, 46.6]]; // be still: nothing moves
const SQUATS = [[41.5, 42.0, 42.4, 43.0, 0], [52.7, 53.15, 54.5, 55.2, 0], [127.7, 128.15, 129.9, 130.6, 1]]; // trapezoids: down, hold, up; kind 1 = medium squat
const SQUAT = (t, name) => SQUATS.reduce((k, [a, b, c, d, md]) => max(k, trap(t, a, b, c, d) * (md ? 0.6 : 1)), 0) * (name === 'boy' ? 1.05 : 1);
const TIPTOES = [[40.4, 40.7, 41.1, 41.4], [47.1, 47.4, 49.5, 49.9], [56.9, 57.3, 57.6, 57.9], [122.9, 123.2, 123.6, 124.0], [133.0, 133.32, 134.6, 134.9]];
const TIP = (t) => TIPTOES.reduce((k, [a, b, c, d]) => max(k, trap(t, a, b, c, d)), 0);

export class Bells4Stage {
  static async create(assetsByName) {
    const s = new Bells4Stage();
    s.group = new THREE.Group(); s.set = world(); s.group.add(s.set.group);
    s.actors = {}; let seed = 5;
    for (const name of NAMES) {
      const spec = CAST[name]; const asset = assetsByName[spec.asset]; if (!asset) throw new Error(`Missing character ${spec.asset}`);
      const rig = asset.clips.find((x) => x.category === 'rig') || { url: asset.model_url };
      const P = new Performer(name, await loadGLTF(rig.url), spec.height, (seed += 11)); s.actors[name] = P; s.group.add(P.holder);
      P.blob = shade(spec.height * 0.6, spec.height * 0.5, 0.34); s.group.add(P.blob);
      P.bell = handbell(name); s.group.add(P.bell);
      P.glint = halo('#FFF3C8', 0.06, 0); s.group.add(P.glint);
      P.place(V(), 0); P.reset(); P.holder.updateMatrixWorld(true);
    }
    return s;
  }
  environment(pmrem) { this.envMap = environmentFor(pmrem); }
  line(t) { return DATA.lines.find((l) => t >= l.start - 0.02 && t < l.end); }

  /** Ringing at t: the hand flicks so the clapper meets the lip on the heard tone, then the bell sways and settles. */
  ringing(name, t) {
    let swing = 0, energy = 0, since = 9, amp = 0; const heavy = name === 'boy' ? 0.85 : name === 'girl' ? 1.15 : 1;
    for (const [at, a] of STR[name]) {
      const age = t - (at - 0.075); if (age < 0) break; if (age > 1.8) continue;
      swing += a * exp(-4.6 * heavy * age) * sin(2 * PI * 2.8 * heavy * age) * ease(age / 0.05); energy = max(energy, a * exp(-3 * age));
      if (t - at >= -0.02 && t - at < since) { since = max(0, t - at); amp = a; }
    }
    return { swing: max(-1, min(1, swing)), energy, since, amp };
  }

  // ----- marks and walking (planted feet) -----
  mark(spec, t) {
    const speed = 0.5;
    const evalPath = (path, x) => {
      let s = null; for (const q of path) { if (q.t0 > x) break; s = q; }
      if (!s) return { p: [...spec.at], ry: spec.ry || 0, walking: false };
      const k = clamp01((x - s.t0) / (s.t1 - s.t0)); const e = ease(k);
      const p = [s.from[0] + (s.to[0] - s.from[0]) * e, s.from[1] + (s.to[1] - s.from[1]) * e];
      if (k >= 1) return { p: s.to, ry: s.toRy, walking: false };
      return { from: s.from, to: s.to, k, D: s.D, fromRy: s.fromRy, toRy: s.toRy, p, ry: mixA(s.fromRy, s.toRy, e), walking: s.D > 0.04 };
    };
    if (!spec.path) {
      spec.path = [];
      for (const m of spec.moves) {
        const here = evalPath(spec.path, m.t0); const from = [...here.p]; const D = hypot(m.to[0] - from[0], m.to[1] - from[1]);
        spec.path.push({ t0: m.t0, t1: max(m.t1, m.t0 + max(D / speed, 0.4)), from, to: m.to, D, fromRy: here.ry, toRy: m.ry ?? here.ry });
      }
    }
    return evalPath(spec.path, t);
  }
  bodyRy(spec, t, name) {
    const M = this.mark(spec, t); const base = M.walking ? M.ry : M.ry ?? M.toRy; let val = 0;
    for (const [t0, v] of FACE[name] || []) { if (t < t0) break; val += (v - val) * ease((t - t0) / 0.7); }
    return base + val;
  }
  gait(P, spec, t, name, tk = 0) {
    const M = this.mark(spec, t); const side = (s) => (s === 'l' ? 1 : -1); const stance = P.m.half * 0.55; const ry = this.bodyRy(spec, t, name);
    const footAt = (x, z, ry2, s, lift = 0, pitch = 0) => ({ p: V(x + cos(ry2) * side(s) * stance + sin(ry2) * P.m[s].foot.z, P.m[s].foot.y + lift, z - sin(ry2) * side(s) * stance + cos(ry2) * P.m[s].foot.z), pitch });
    if (!M.walking) { const [x, z] = M.p; return { root: V(x, 0, z), ry, feet: { l: footAt(x, z, ry, 'l', 0.03 * tk, 0.5 * tk), r: footAt(x, z, ry, 'r', 0.03 * tk, 0.5 * tk) }, bob: 0.03 * tk, walking: 0 }; }
    const turnW = clamp01(min(M.k / 0.22, (1 - M.k) / 0.25));
    const N = max(1, Math.round(M.D / (P.H * 0.2))); const e = ease(M.k); const steps = e * N;
    const at = (j) => { const w = clamp01(j / N); return [M.from[0] + (M.to[0] - M.from[0]) * w, M.from[1] + (M.to[1] - M.from[1]) * w]; };
    const n = Math.floor(steps + 0.5); const u = steps + 0.5 - n; const swing = n % 2 ? 'r' : 'l'; const other = swing === 'l' ? 'r' : 'l';
    const env = clamp01(min(steps, N - steps) * 2); const g = ease(u);
    const a = at(n - 1), b = at(n + 1), planted = at(n), here = at(steps);
    const mix2 = (x, w) => [here[0] + (x[0] - here[0]) * w, here[1] + (x[1] - here[1]) * w];
    const sw = mix2([a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g], env); const pl = mix2(planted, env);
    const lift = sin(PI * u) * P.H * 0.05 * env * min(1, M.D / (P.H * 0.3)); const feet = {};
    feet[swing] = footAt(sw[0], sw[1], ry, swing, lift, sin(PI * u) * 0.22 * env); feet[other] = footAt(pl[0], pl[1], ry, other);
    return { root: V(here[0], 0, here[1]), ry, feet, bob: -abs(sin(PI * u)) * P.H * 0.006 * env - P.H * 0.018 * turnW, walking: turnW, phase: steps };
  }
  rootAt(name, t) { const M = this.mark(MOVES[name], t); return V(M.p[0], 0, M.p[1]); }

  point(at, P, t) {
    if (at === 'cam') return this.camPos;
    if (at === 'sun') return this.set.sunTarget(t);
    if (at === 'tree') return V(L.fir[0], 1.35, L.fir[1]);
    if (at === 'upsky') return P.holder.position.clone().add(V(0, 3.4, 1.9));
    if (at.startsWith('cabin:')) { const c = L.cabins[at.slice(6)]; return V(c.x, c.y + 1.3, c.z); }
    if (at === 'myBell' || at.startsWith('bell:')) { const b = at === 'myBell' ? P.bell.position : this.actors[at.slice(5)].bell.position; const h = P.headPoint(); const d = b.clone().sub(h); return d.length() < 1.2 ? h.addScaledVector(d.normalize(), 1.2) : b.clone(); }
    return this.actors[at].headPoint();
  }

  pose(t, camera, solo = null) {
    this.camPos = camera.position.clone(); const A = this.actors;
    this.set.update(t, { cam: camera.position });
    const rings = {}; const calm = STILL.reduce((k, [a, b]) => min(k, 1 - ramp(t, a, a + 0.6) * (1 - ramp(t, b, b + 0.8))), 1);
    const soft = ramp(t, 85.2, 85.8) * (1 - ramp(t, 88.3, 88.9));
    const lr = trap(t, 67.6, 68.2, 70.7, 71.4) + trap(t, 74.8, 75.0, 82.9, 83.3) * 0.0;
    for (const name of NAMES) {
      const P = A[name]; const spec = CAST[name]; P.reset();
      const tk = TIP(t); const sq = SQUAT(t, name);
      const G = this.gait(P, MOVES[name], t, name, tk);
      const [sd] = chain(right[name], t, (k) => (k.pose === 'left' ? 1 : k.pose === 'right' ? -1 : 0), mixN); const hipTurn = lr * sd * (sd > 0 ? 0.3 : 0.45);
      P.place(G.root, G.ry + hipTurn); P.walking = G.walking; P.lrYaw = lr * sd * (sd > 0 ? 0.8 : 0.6);
      const beat = ((t - DATA.beat.phase - spec.react * 0.3) / DATA.beat.period) * PI;
      const bounce = trap(t, 29.2, 29.5, 39.4, 39.7) + trap(t, 123.0, 123.2, 124.0, 124.2) * 0; // C2: knee bounce on the beat
      const sway = sin(beat * 0.5) * calm * (1 - G.walking) * (this.line(t) ? 1 : 0.45) * (1 - soft * 0.6);
      const bob = (0.5 - 0.5 * cos(beat * 2)) * calm * (1 - G.walking) * (0.6 + bounce * 3);
      const reach = 0;
      const hips = P.b.hips; const drop = sq * (name === 'boy' ? 0.15 : 0.14); const world = hips.getWorldPosition(V()).add(V(sway * 0.014, G.bob - bob * 0.007 - drop - bounce * bob * 0.01, -sq * 0.05).applyQuaternion(P.q)); hips.position.copy(hips.parent.worldToLocal(world)); hips.updateMatrixWorld(true);
      const breathe = sin(t * 1.7 + spec.seed) * (1 - 0.7 * (1 - calm));
      const yaw = lr * sd * (sd > 0 ? 0.8 : 0.6); const pitch = sq * 0.3 + 0.012 * breathe;
      P.turn(P.b.spine, pitch * 0.45, yaw * 0.4, -sway * 0.03);
      P.turn(P.b.spine1, pitch * 0.35, yaw * 0.35, -sway * 0.02); P.turn(P.b.spine2, pitch * 0.2 - 0.012 * breathe, yaw * 0.25, 0);
      P.legs(G.feet);
      P.blob.position.set(G.root.x, groundY(G.root.x, G.root.z) + 0.016, G.root.z);
      rings[name] = this.ringing(name, t);
    }
    for (const name of NAMES) {
      const P = A[name]; const ring = rings[name];
      for (const s of ['l', 'r']) {
        const side = s === 'l' ? 1 : -1; const isBell = s === 'r'; const map = isBell ? right : left; const table = isBell ? R : Lh;
        const sh = P.b[`${s}Arm`].getWorldPosition(V()); const len = P.m[s].arm;
        const turnQ = Q().setFromAxisAngle(V(0, 1, 0), isBell ? P.lrYaw || 0 : (P.lrYaw || 0) * 0.6);
        const toWorld = (k) => sh.clone().add(V(side * table[k.pose][0], table[k.pose][1], table[k.pose][2]).multiplyScalar(len).applyQuaternion(P.q).applyQuaternion(turnQ));
        const [target, top] = chain(map[name], t, toWorld, (a, b, w) => a.clone().lerp(b, w));
        target.y += 0.01 * sin(t * 1.3 + CAST[name].seed + side) * calm;
        if (!isBell && WAVES.some(([a, b]) => t > a && t < b)) target.add(V(side * 0.05 * sin((t - 72.2) * 7) * ramp(t, 72.2, 72.6) * (1 - ramp(t, 74.2, 74.6)), 0, 0).applyQuaternion(P.q));
        if (isBell) { const k = soft ? 0.35 : 1; target.add(V(side * ring.swing * 0.06 * k, abs(ring.swing) * 0.03 * k, 0).applyQuaternion(P.q)); }
        // a hand never goes into a face
        for (const other of Object.values(A)) { const c = other.headPoint(); if (other === P && target.y < c.y - other.m.headR * 0.6) continue; const need = other.m.headR + P.m[s].palm * 0.8 + (isBell ? 0.06 : 0); const d = target.distanceTo(c); if (d < need && !(other === P && top.pose === 'shh')) target.copy(c).add(target.clone().sub(c).setLength(need)); }
        const pole = V(side * 0.5, -0.8, -0.35);
        if (isBell) {
          const grip = 1;
          const aim = V(side * ring.swing * 0.5, 0.05, 1).normalize().applyQuaternion(P.q);
          this.solveArm(P, s, target, { palm: V(-side, 0, 0.1).applyQuaternion(P.q).normalize(), curl: 0.1 + 1.05 * grip, roll: 0.9, bend: 0.5, aim, pole });
        } else {
          const pz = top.pose; const open = pz === 'open' || pz === 'wave' || pz === 'point' || pz === 'ear' || pz === 'balance' || pz === 'beckon' || pz === 'stop';
          const palm = (pz === 'wave' ? V(0, 0.2, 1) : pz === 'ear' ? V(-side * 0.4, 0, 1) : pz === 'chest' || pz === 'twohand' ? V(0, 0, -1) : pz === 'shh' ? V(0, -0.2, -1) : pz === 'stop' ? V(0, 0.1, 1) : pz === 'balance' ? V(-side * 0.7, -0.5, 0.3) : pz === 'point' ? V(-side * 0.6, -0.2, 0.4) : open ? V(-side * 0.25, 0.75, 0.6) : V(-side, 0, 0.15)).normalize().applyQuaternion(P.q);
          this.solveArm(P, s, target, { palm, curl: open ? 0.05 : pz === 'point' || pz === 'shh' ? 0.5 : 0.2, roll: open ? 0.9 : 0.35, pole });
        }
      }
      this.holdBell(P, name, ring, t);
    }
    // heads, faces
    const line = this.line(t);
    for (const name of NAMES) {
      const P = A[name]; const spec = CAST[name];
      const [ang] = chain(looks[name], t, (k) => P.angles(this.point(k.at, P, t)), (a, b, w) => [mixN(a[0], b[0], w), mixN(a[1], b[1], w)]);
      const sings = !!line && LEAD === name; const into = sings ? clamp01(min(1, (t - line.start + 0.2) / 0.3, (line.end - t) / 0.3)) : 0;
      const k = Math.floor(t * 60); let loud = 0; for (let j = 0; j < 5; j++) loud += (DATA.env[k - j] || 0) / 5;
      const idle = sin(t * 0.5 + spec.seed) * 0.05; const beat = ((t - DATA.beat.phase - spec.react * 0.3) / DATA.beat.period) * PI;
      const tilt = (name === 'boy' ? 0.07 : 0.04) * sin(t * 0.37 + spec.seed) + sin(beat * 0.5 + 0.6) * 0.04 * calm * (1 - P.walking) * (name === 'girl' ? 1 : 0.6) + (calm < 1 ? (1 - calm) * (name === 'leo' ? 0.12 : 0.04) : 0);
      const dn = name === 'boy' ? 0.14 * (1 - ramp(t, 20, 64)) : 0; // Boy's head tips down a little while he is shy
      P.look(ang[0] * 0.9, ang[1] * 0.85 - dn * 0.3, tilt, into * (loud - 0.4) * 0.1 + idle * 0.3);
      P.holder.updateMatrixWorld(true);
      for (const s of ['l', 'r']) this.headGuard(P, s);
      if (!P.face) continue;
      const [m0, m1, mw] = keyAt(moods[name], t); const m = mw < 0.5 ? m0.m : m1.m; const age = t - (mw < 0.5 ? m0.t : m1.t);
      let shape = sings ? mouthShape({ rate: 60, env: DATA.env }, t, { start: line.start, end: line.end, text: line.text }) : null;
      if (shape && soft > 0.5) shape = { ...shape, open: shape.open * 0.6 };
      const next = DATA.lines.find((l) => LEAD === name && l.start > t && l.start - t < 0.22);
      if (!shape && next) shape = { open: 0.14 * ease(1 - (next.start - t) / 0.22), wide: 0.85, round: 0.5, teeth: 0 };
      let M = m === 'joy' && age > 0.15 && age < 0.9 ? { lids: name === 'girl' ? 0.9 : 0.75, happy: true, w: 1 } : m === 'wonder' || m === 'curious' ? { wide: true, w: 1 } : m === 'smile' ? { lids: name === 'girl' ? 0.18 : 0.1, w: 0.7 } : null;
      if (NOBLINK.some(([a, b]) => t > a && t < b) && !(M && M.lids > 0.5)) M = { ...(M || {}), wide: true, w: 1 };
      const feel = !shape && m === 'wonder' && age >= 0 && age < 1.0 && name === 'leo' && t > 43 && t < 47 ? { open: 0.0, wide: 0.8, round: 0.8, teeth: 0 } : null;
      P.face.pose(t, feel || shape || { open: 0, wide: 0.9, round: 0, teeth: 0 }, null, this.renderer, M);
      const brow = { wonder: 0.9, curious: name === 'leo' ? 0.85 : 0.65, joy: 0.45, smile: 0.12, calm: 0 }[m] ?? 0.1;
      const open = shape ? shape.open : 0;
      for (const b of P.brows) { const I = b.morphTargetInfluences; I[0] = brow + (sings ? 0.2 * (loud - 0.35) : 0) + (name === 'leo' ? 0.12 : 0); I[1] = min(1, open * 1.1); I[2] = shape ? (shape.round ?? 0) * min(1, open * 2.5) : 0; I[3] = m === 'joy' || m === 'smile' ? (name === 'girl' ? 0.8 : name === 'boy' ? 0.25 + 0.65 * ramp(t, 20, 138) : 0.6) : 0.1; }
    }
    for (const name of NAMES) { const seen = !solo || solo.includes(name); const P = A[name]; for (const o of [P.holder, P.blob, P.bell, P.glint]) if (o) o.visible = seen; }
  }

  /** G-HEAD: solve the arm and keep the start so the hand can be moved out of any head after the heads have turned. */
  solveArm(P, s, p, opts) {
    const hb = P.b[`${s}Hand`]; const snap = [];
    for (const bn of [P.b[`${s}Shoulder`], P.b[`${s}Arm`], P.b[`${s}Fore`], hb]) if (bn) snap.push([bn, bn.quaternion.clone()]);
    hb.traverse((bn) => { if (bn !== hb) snap.push([bn, bn.quaternion.clone()]); });
    P.arm(s, p, opts); (P._hg ||= {})[s] = { p: p.clone(), opts, snap };
  }
  headGuard(P, s) {
    const g = P._hg?.[s]; if (!g) return; const hb = P.b[`${s}Hand`]; const p = g.p;
    for (let it = 0; it < 10; it++) {
      let deep = 0; let away = null; const bones = []; hb.traverse((bn) => bones.push(bn));
      for (const other of Object.values(this.actors)) { if (!other.holder.visible) continue; const c = other.headPoint(); const r = other.m.headR * 0.97; for (const bn of bones) { const w = bn.getWorldPosition(V()); const d = r - w.distanceTo(c); if (d > deep) { deep = d; away = w.sub(c); } } }
      if (deep < 0.004 || !away) return;
      if (away.lengthSq() < 1e-8) away.set(0, 0, 1); p.addScaledVector(away.normalize(), deep * 1.4 + 0.015);
      for (const [bn, q] of g.snap) bn.quaternion.copy(q); P.b[`${s}Arm`].parent?.updateMatrixWorld(true); P.arm(s, p, g.opts);
    }
  }

  /** The bell sits in the right fist, handle across it; the clapper swings on every ring. */
  holdBell(P, name, ring, t) {
    const U = P.bell.userData; const hand = P.b.rHand; const q = hand.getWorldQuaternion(Q()); const F = P.m.r.frame;
    const f = F.f.clone().applyQuaternion(q).normalize(); const n = F.n.clone().applyQuaternion(q).normalize();
    let up = f.clone().cross(n).normalize(); if (up.y < 0) up.negate();
    up.lerp(V(0, 1, 0), 0.7).normalize();
    const grip = P.palmOf('r').lerp(hand.getWorldPosition(V()), 0.2).addScaledVector(n, 0.017);
    const base = Q().setFromUnitVectors(V(0, 1, 0), up);
    P.bell.position.copy(grip); P.bell.quaternion.copy(base); U.swing.rotation.set(0, 0, 0);
    const forward = V(0, 0, 1).applyQuaternion(P.q); const axis = forward.applyQuaternion(base.clone().invert()).normalize();
    U.swing.quaternion.setFromAxisAngle(axis, ring.swing * 0.1);
    const still = STILL.some(([a, b]) => t > a + 0.6 && t < b);
    U.clapper.quaternion.setFromAxisAngle(axis, still ? 0 : -ring.swing * 0.55);
    P.bell.updateMatrixWorld(true); P.glint.material.opacity = 0; // no artificial sparkle: real brass reflections only
  }

  /** Shot camera: from -> to (eye) looking look -> look2. */
  camera(cam, shot, u, D) {
    const c = shot.camera?.bells4 || {}; const k = ease((u / max(0.1, D) - (c.hold || 0)) / (1 - (c.hold || 0))); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const pos = mix(c.from || [0, 1, 4], c.to); const lk = mix(c.look || [0, 0.7, 0], c.look2);
    cam.fov = (c.fov || 34) + ((c.fov2 || c.fov || 34) - (c.fov || 34)) * k; cam.near = 0.03; cam.updateProjectionMatrix();
    cam.position.copy(pos); cam.lookAt(lk); cam.updateMatrixWorld(true);
    return { look: lk, d: pos.distanceTo(lk) };
  }
}
export { T as TEACH, SQUAT, TIP, STILL };
