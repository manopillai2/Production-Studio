// Episode 70 "Auld Lang Syne": the shots built after the approved sample (PLAN.md section 5). Scene blocks, walks and hand actions only; the nine sample shots stay in Auld70Lab.js / Auld70Acts.js untouched.
import * as THREE from 'three';
import { joinGoals } from './motion/v2/skills/friends70.js';
import { span } from './Fable69Lab.js';
import { M, CUPS, TABLE } from './Auld70Layout.js';
import { sunAt } from './Auld70Sky.js';
import { V2_SCENES, V2_GAZE, V2_TAM, HANDS, merge, mergeWalks, v2Acts, potActs } from './Auld70V2.js';

const { sin, cos, PI, max, min } = Math; const mj = (u) => { const c = max(0, min(1, u)); return c * c * c * (c * (c * 6 - 15) + 10); }; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const pulse = (t, a, b, e = 0.25) => span(t, a, a + e) * (1 - span(t, b - e, b));
const st = (p, h, o = {}) => ({ kind: 'stand', at: p, h, ...o });
const hop = (t, a, amp = 0.035, d = 0.38) => { const u = (t - a) / d; return u > 0 && u < 1 ? amp * sin(PI * u) : 0; };
const LEAN = -1; // shot 49: towards each other
export const R8 = [-0.47, -2.78];
const sit = (p, h, o = {}) => ({ kind: 'sit', at: p, h, ...o }); const SEAT = 0.25; const BM = [6.1, -3.4], BF = [5.5, -3.4]; // the hill bench: Mae east, Fern west
const bench = (t, s = 1, o = {}) => ({ mae: sit(BM, 4, { t, s, seat: SEAT, side: 0, ...(o.mae || {}) }), fern: sit(BF, -4, { t, s, seat: SEAT, side: 0, ...(o.fern || {}) }) });
const sw = (t, k = 1, p = 0) => k * 2.6 * sin(t * 2.7 + p);
const ring = (t, o = {}) => ({ isla: st(M.sideI, 26, { t, sway: sw(t), ...o.isla }), rafi: st([-0.62, -1.98], -8, { t, sway: -sw(t), ...o.rafi }), mae: st(M.maeT, 4, { t, sway: sw(t, 0.5), ...o.mae }), fern: st(M.fernT, -10, { t, sway: sw(t, 0.5, 0.5), ...o.fern }), pip: st([0.38, -2.55], -26, { t, sway: sw(t, 1, 1), ...o.pip }) });
/** [from, to, (t) => poses]: one block per shot, found before the sample's blocks */
export const FILM_SCENES = [
  [7.0, 11.0, (t) => ({ isla: st([0.24, -3.62], 78 - 40 * span(t, 10.0, 10.4), { t, lift: hop(t, 10.25) + hop(t, 10.65, 0.028) }), rafi: st([1.16, -3.66], -62, { t, lean: 5 * pulse(t, 9.5, 10.6) }), mae: st([-0.35, -4.45], 80, { t }), fern: st([2.05, -4.55], -60, { t }), pip: st([2.55, -4.40], -60, { t }) })],
  [11.0, 13.58, (t) => ({ mae: st([1.48, -4.5], 90, { t, lean: 7 * pulse(t, 11.4, 13.5, 0.5) }), fern: st([2.22, -4.5], -90, { t, lean: 8 * pulse(t, 11.4, 13.5, 0.5) }), pip: st([2.72, -4.36], -40, { t, sway: -7 * pulse(t, 12.3, 13.5, 0.3) }), isla: st([0.1, -3.3], 120, { t }), rafi: st([0.5, -2.9], 130, { t }) })],
  [13.58, 18.44, (t) => ({ isla: st([0.0, -3.05], -14 + 18 * pulse(t, 15.9, 17.2, 0.4), { t, sway: 2.2 * sin(t * 2.6), lift: 0.012 * pulse(t, 17.5, 18.1, 0.2) }), mae: st([1.22, -4.45], 25, { t, sway: 1.5 * sin(t * 2.6) }), fern: st([1.92, -4.35], -45, { t, sway: 1.5 * sin(t * 2.6 + 0.4) }), rafi: st([2.5, -3.7], -60, { t }), pip: st([2.72, -4.5], -40, { t }) })],
  [18.44, 21.76, (t) => ({ isla: st([0.30, -3.62], 16 - 12 * span(t, 19.8, 20.3), { t, sway: 1.8 * sin(t * 2.6) }), rafi: st([1.10, -3.66], -16, { t, sway: 1.5 * sin(t * 2.6 + 0.5) }), mae: st([2.3, -4.6], -30, { t }), fern: st([2.9, -4.5], -40, { t }), pip: st([3.1, -3.9], -50, { t }) })],
  [21.76, 25.84, (t) => ({ isla: st([0.0, -2.75], -40, { t }), rafi: st([1.12, -2.55], -40, { t }), pip: st([0.56, -1.72], -40, { t }), mae: st([0.75, -3.25], -30, { t }), fern: st([1.6, -3.4], -30, { t }) })],
  [25.84, 29.56, (t) => ({ isla: st(M.sideI, 62 - 34 * span(t, 27.9, 28.5), { t, sway: 1.8 * sin(t * 2.6) }), rafi: st(R8, -74 + 30 * span(t, 28.3, 28.9), { t, lean: 30 * pulse(t, 26.4, 28.5, 0.6) }), mae: st(M.maeT, 0, { t }), fern: st([-0.16, -3.38], -10, { t }), pip: st([0.45, -2.9], -30, { t }) })],
  [29.56, 32.8, (t) => { const s = 3 * sin((t - 29.56) * 2.9); return { isla: st(M.sideI, 24, { t, sway: s }), rafi: st([-0.24, -2.36], -22, { t, sway: -s }), mae: st(M.maeT, 6, { t, sway: 0.5 * s, lean: 3 }), fern: st(M.fernT, -10, { t, sway: 0.5 * s }), pip: st([0.38, -2.55], -26, { t, sway: s }) }; }],
  [32.8, 36.78, (t) => ({ isla: st([-1.30, -1.90], 10, { t, sway: sw(t) }), rafi: st([-0.70, -1.90], -10, { t, sway: sw(t) }), pip: st([0.12, -2.35], 62, { t, lean: 8 * pulse(t, 35, 36.5) }), mae: st(M.maeT, 4, { t, sway: sw(t, 0.6) }), fern: st(M.fernT, -8, { t, sway: sw(t, 0.6) }) })],
  [40.64, 44.12, (t) => ({ isla: st(M.F_I, 6, { t, sway: sw(t) }), rafi: st(M.F_R, -10, { t, lean: 8 * pulse(t, 41, 42.6, 0.4) }), mae: st(M.maeT, 4 + 50 * span(t, 41.4, 41.9) - 30 * span(t, 43.2, 43.9), { t, dipF: 0.24 * pulse(t, 40.64, 41.85, 0.45), lean: 44 * pulse(t, 40.64, 41.85, 0.45) + 6 * pulse(t, 41.7, 43.2, 0.5) }), fern: st(M.fernT, -22 + 44 * span(t, 43.2, 43.9), { t }), pip: st([0.38, -2.7], 8, { t }) })],
  [44.12, 47.94, (t) => ({ isla: st([-1.25, -1.93], 44 - 20 * span(t, 47.4, 47.9), { t, sway: sw(t) }), rafi: st([-0.55, -1.93], -14, { t, lift: hop(t, 47.55, 0.02) }), mae: st(M.maeT, 4, { t }), fern: st(M.fernT, 20, { t }), pip: st([0.28, -3.25], -60, { t }) })],
  [55.46, 58.64, (t) => ring(t, { isla: { h: 34 } })],
  [58.64, 62.4, (t) => ({ isla: st([-1.36, -1.93], 44, { t, sway: sw(t, 0.7) }), rafi: st([-0.64, -1.93], -44, { t, sway: sw(t, 0.7) }), mae: st([-1.02, -3.32], 40, { t }), fern: st([-0.34, -3.30], -40, { t }), pip: st([0.45, -2.9], -30, { t }) })],
  [62.4, 66.48, (t) => ({ pip: st([0.40, -2.50], 62, { t, lean: 12 * pulse(t, 63.5, 65.1, 0.4), lift: hop(t, 65.4, 0.03) + hop(t, 65.85, 0.03) }), ...((({ isla }) => ({ isla }))(ring(t))) })],
  [66.48, 70.22, (t) => ring(t, { isla: { lift: hop(t, 68.16, 0.02), ...reach(t, 68.55, 69.7, 26, 70, 26) }, rafi: { lift: hop(t, 68.2, 0.025), ...reach(t, 68.9, 70.0, -8, -112, 34) }, mae: reach(t, 69.0, 70.1, 4, -22, 44), fern: reach(t, 69.3, 70.4, -10, -54, 46), pip: { lift: hop(t, 68.3, 0.03) } })],
  [70.22, 75.6, (t) => ({ isla: st([5.4, -0.9], 80, { t }), rafi: st([5.3, -1.35], 80, { t }), mae: st([2.5, -2.95], 88, { t }), fern: st([2.6, -1.8], 88, { t }), pip: st([1.6, -2.4], 88, { t }) })],
  [75.6, 79.48, (t) => (t < 77.3 ? { isla: st([7.15, -5.20], 70, { t, sway: sw(t) }), rafi: st([6.75, -4.75], 60, { t }) } : { isla: st([8.7, -5.20], 50, { t }), rafi: st([8.3, -4.75], 50, { t }) })],
  [82.36, 87.12, (t) => ({ mae: t < 85.4 ? st([6.1, -3.19], 118 - 114 * span(t, 84.82, 85.4), { t }) : sit(BM, 4, { t, s: span(t, 85.4, 86.75), seat: SEAT }), fern: t < 85.0 ? st([5.5, -3.17], 125 - 129 * span(t, 84.25, 85.0), { t }) : sit(BF, -4, { t, s: span(t, 85.0, 86.35), seat: SEAT }), pip: t < 86.0 ? st([6.72, -2.52], 100 - 112 * span(t, 85.25, 86.0), { t }) : sit([6.72, -2.62], -12, { t, s: span(t, 86.0, 86.6) }), isla: st([7.4, -3.3], -26, { t, sway: sw(t) }), rafi: st([4.6, -3.2], 24, { t }) })],
  [87.12, 90.32, (t) => ({ ...bench(t, 1, { mae: { h: 14 }, fern: { h: -14 } }), isla: st([6.86, -3.02], -46, { t, lean: 6 * pulse(t, 87.7, 89.2, 0.4) }), rafi: st([4.74, -3.02], 46, { t, lean: 6 * pulse(t, 88.2, 89.7, 0.4) }), pip: sit([7.5, -2.4], -30, { t, s: 1 }) })],
  [90.32, 94.06, (t) => { const k = 8 * span(t, 92.3, 93.0); return { ...bench(t, 1, { mae: { side: k }, fern: { side: -k } }), isla: st([7.25, -3.3], -40, { t }), rafi: st([4.4, -3.3], 40, { t }), pip: sit([7.5, -2.4], -30, { t, s: 1 }) }; }],
  [94.06, 97.82, (t) => ({ ...bench(t, 1, { mae: { side: sw(t) }, fern: { side: sw(t) } }), isla: st([7.42, -3.45], -24, { t, sway: sw(t) }), rafi: st([4.6, -3.2], 18, { t, sway: sw(t) }), pip: sit([6.82, -2.62], -20 - 60 * span(t, 97.2, 97.8), { t, s: 1 - span(t, 96.3, 97.5) }) })],
  [97.82, 102.5, (t) => ({ ...bench(t, 1, { mae: { h: 38 } }), pip: st([6.72, -3.02], -62, { t, lean: 8 * pulse(t, 98.9, 100.8, 0.5), sway: sw(t) }), isla: st([7.2, -3.75], -30, { t, sway: sw(t) }), rafi: st([4.6, -3.2], 40, { t }) })],
  [102.5, 105.46, (t) => ({ ...bench(t, 1 - span(t, 104.0, 105.3), { mae: { h: 38 - 20 * span(t, 103.9, 104.5) } }), pip: st([6.72, -3.02], -62 + 90 * span(t, 104.0, 104.7), { t }), isla: t < 103.6 ? st([7.15, -2.9], 40, { t }) : st([9.3, -1.9], 60, { t }), rafi: t < 103.7 ? st([5.0, -2.9], 40, { t, lift: hop(t, 103.1) }) : st([7.5, -1.4], 40, { t }) })],
  [109.24, 112.82, (t) => ({ isla: st([9.55, -0.5], 30, { t, sway: sw(t) }), rafi: st([10.2, -0.92], 10, { t, lean: 14 * pulse(t, 111.2, 112.4), dipF: 0.1 * pulse(t, 111.2, 112.4) }), mae: st([9.0, -2.6], 26, { t }), fern: st([7.2, -2.4], 48, { t }), pip: st([9.9, -1.95], 16, { t, sway: sw(t) }) })],
  [112.82, 116.8, (t) => ({ isla: st([9.4, -0.45], 42, { t, lean: 10 * pulse(t, 113, 115.8, 0.5) - 8 * pulse(t, 115.9, 116.8), sway: sw(t) }), rafi: st([11.6, -0.5], -42, { t, lean: 10 * pulse(t, 113.6, 115.8, 0.5) - 8 * pulse(t, 115.9, 116.8), sway: -sw(t) }), mae: st([8.2, -2.35], 40, { t }), fern: st([7.5, -2.45], 48, { t }), pip: st([8.62, -1.95], 45, { t }) })],
  [116.8, 120.34, (t) => ({ pip: st([8.55, -1.15], 14, { t, dipF: 0.5 * pulse(t, 116.7, 118.5, 0.55), lean: 32 * pulse(t, 116.7, 118.5, 0.55), lift: hop(t, 118.75, 0.03) }), isla: st([9.68, -1.02], -45, { t, sway: sw(t) }), rafi: st([10.12, -0.56], -58, { t, sway: sw(t) }) })],
  [120.34, 123.84, (t) => ({ isla: st([8.42, -1.62], -34, { t, sway: sw(t) }), pip: st([7.95, -1.58], -24, { t, sway: sw(t) }), rafi: st([9.15, -1.75], -40, { t }), mae: st([6.7, -4.0], -84, { t }), fern: st([6.7, -3.4], -84, { t }) })],
  [127.46, 131.98, (t) => ({ pip: st([4.0, -2.35], -72, { t, dipF: 0.36 * pulse(t, 128.4, 131.9, 0.6), lean: 16 * pulse(t, 128.4, 131.9, 0.6) }), isla: st([4.45, -2.62], -52, { t, lean: 24 * span(t, 127.9, 128.6), dipF: 0.08 * span(t, 127.9, 128.6) }) })],
  [131.98, 134.48, (t) => ({ mae: st(M.maeT, 34, { t }), fern: st([0.08, -3.55], 24, { t }), rafi: st([-0.55, -1.95], 38, { t, lift: hop(t, 132.85, 0.04) }) })],
  [134.48, 136.5, (t) => ({ isla: st([1.3, -2.3], -50, { t }), pip: st([1.56, -1.93], -50, { t }), rafi: st([-0.45, -1.95], 60, { t }), mae: st(M.maeT, 40, { t }), fern: st(M.fernT, 40, { t }) })],
  [136.5, 140.6, (t) => ({ isla: st([-1.34, -1.93], 46, { t, sway: sw(t) }), rafi: st([-0.64, -1.93], -46, { t }), mae: st(M.maeT, 14, { t }), fern: st(M.fernT, -14, { t }), pip: st([0.45, -2.9], -30, { t }) })],
  [140.6, 144.06, (t) => ({ isla: st([-1.34, -1.93], 46, { t, sway: sw(t) }), rafi: st([-0.64, -1.93], -46, { t, lean: 4 * pulse(t, 141.3, 143) }), mae: st(M.maeT, 40 - 46 * span(t, 142.2, 142.8), { t, dipF: 0.1 * pulse(t, 142.4, 144.0, 0.45), lean: 34 * pulse(t, 142.4, 144.0, 0.45) }), fern: st(M.fernT, -40, { t }), pip: st([0.45, -2.9], -30, { t }) })],
  [144.06, 148.14, (t) => ring(t, { isla: { lift: 0.012 * Math.abs(sin(t * 4)) * span(t, 146.8, 147.2), ...reach(t, 144.0, 145.1, 26, 70, 26) }, rafi: reach(t, 143.8, 144.9, -8, -112, 34), mae: reach(t, 144.12, 145.2, 4, -22, 44), fern: reach(t, 144.42, 145.5, -10, -54, 46) })],
  [148.14, 151.56, (t) => ring(t, { rafi: reach(t, 149.0, 150.1, -8, -112, 34), isla: reach(t, 149.6, 150.7, 26, 70, 26), mae: reach(t, 149.3, 150.4, 4, -22, 44), fern: { h: -10 + 62 * pulse(t, 148.8, 150.1, 0.4) - 44 * pulse(t, 149.9, 151.9, 0.45), lean: 34 * pulse(t, 148.9, 150.2, 0.4) + 26 * pulse(t, 150.0, 151.7, 0.4) + 24 * pulse(t, 150.7, 151.7, 0.4), dipF: 0.24 * pulse(t, 150.0, 151.7, 0.4) }, pip: { at: [0.32, -2.60], h: -26 - 74 * pulse(t, 148.8, 150.2, 0.4), lean: 10 * pulse(t, 148.8, 150.2, 0.4) } })],
  [151.56, 155.5, (t) => { const m = M.arc; return { mae: st(m.mae, 14, { t }), fern: st(m.fern, 7, { t }), isla: st(m.isla, 0, { t }), pip: st(m.pip, -4, { t }), rafi: st(m.rafi, -12, { t }) }; }],
  [160.8, 165.8, () => ({})],
  [165.8, 171.0, (t) => { const m = M.arc; const k = 5 * span(t, 169.6, 170.4); return { mae: st(m.mae, 14, { t, sway: -k }), fern: st(m.fern, 7, { t, sway: k }), isla: st(m.isla, 0, { t, sway: -k }), pip: st(m.pip, -4, { t, sway: k }), rafi: st(m.rafi, -12, { t, sway: k }) }; }],
  [171.0, 176.0, (t) => ({ fern: st([2.5, -4.3], 178, { t }), pip: st([2.03, -4.15], 178, { t }), isla: st([1.52, -4.3], 178, { t }), rafi: st([1.24, -3.6], 178, { t }), mae: st([1.85, -3.0], 178, { t }) })],
  [176.0, 179.5, (t) => ({ isla: st([1.27, -4.62], 67, { t, sway: 4 * pulse(t, 176.4, 178.8, 0.5) }), rafi: st([1.43, -5.0], 67, { t, sway: -4 * pulse(t, 176.4, 178.8, 0.5) }), pip: st([0.72, -3.98], 62, { t }) })],
  [179.5, 183.5, (t) => ({ fern: st([1.25, -5.78], 6, { t }), pip: st([1.68, -5.70], 0, { t, lift: hop(t, 180.4, 0.025) }), rafi: st([2.12, -5.75], -8, { t, lift: hop(t, 180.1, 0.03) }) })],
  [183.5, 187.6, (t) => ({ isla: st([1.28, -5.72], -158, { t, sync: 1, sway: LEAN * 5.5 * span(t, 184.9, 186.5) + 0.8 * sin(t * 1.4) }), mae: st([1.78, -5.60], -152, { t, sync: 1, sway: -LEAN * 2.6 * span(t, 185.1, 186.7) + 0.6 * sin(t * 1.4) }) })],
];
/** nobody named in a shot stands in its picture: they wait behind the cottage */
const AWAY = { isla: [-16, -16], rafi: [-17, -16], pip: [-18, -16], mae: [-19, -16], fern: [-20, -16] };
FILM_SCENES.splice(0, 1e3, ...merge(FILM_SCENES, V2_SCENES));
for (const s of FILM_SCENES) { const f = s[2]; s[2] = (t) => { const o = f(t); for (const n of Object.keys(AWAY)) o[n] ||= st(AWAY[n], 0, { t }); return o; }; }
const reach = (t, a, b, h0, h1, lean) => { const p = pulse(t, a, b, 0.4); return { h: h0 + (h1 - h0) * p, turns: [{ t0: a, dur: 0.45, from: h0, to: h1 }, { t0: b - 0.42, dur: 0.45, from: h1, to: h0 }], lean: lean * p, dipF: (lean > 40 ? 0.26 : 0.14) * p }; };
export const inFilm = (t) => FILM_SCENES.some((s) => t >= s[0] && t < s[1]);
/** the puppy of the approved sample keeps his own acting in these shots */
export const tamFilm = (t) => inFilm(t) && !(t < 7 || (t >= 79.48 && t < 82.36) || (t >= 105.46 && t < 109.24));

// ---- cups: [time, state]; between two states the cup glides. A state: 'rest' on the table, a person = carried in front of the chest, [x, y, z], or 'cup>' = keep. Only used inside the film shots.
const CK = 0.0; void CK;
const CHAIN = {
  red: [[0, 'rest'], [55.45, 'rest'], [55.46, 'mae'], [60.2, 'mae'], [60.85, [-0.735, 0.97, -3.02]], [61.9, [-0.735, 0.97, -3.02]], [62.3, 'mae'], [69.05, 'mae'], [69.6, 'rest']],
  blue: [[0, 'rest'], [41.3, 'rest'], [41.95, [-0.67, 0.80, -3.02]], [42.9, [-0.67, 0.80, -3.02]], [43.5, 'fern'], [60.2, 'fern'], [60.85, [-0.610, 0.97, -3.02]], [61.9, [-0.610, 0.97, -3.02]], [62.3, 'fern'], [69.3, 'fern'], [69.9, 'rest']],
  green: [[0, 'rafi'], [59.9, 'rafi'], [60.74, [-0.947, 0.58, -1.80]], [61.0, [-0.947, 0.58, -1.80]], [61.6, 'rafi'], [68.95, 'rafi'], [69.5, 'rest']],
  yellow: [[0, 'rest'], [55.45, 'rest'], [55.46, 'isla'], [59.9, 'isla'], [60.74, [-1.053, 0.58, -1.80]], [61.0, [-1.053, 0.58, -1.80]], [61.6, 'isla'], [68.65, 'isla'], [69.2, 'rest']],
  orange: [[0, 'rest'], [55.45, 'rest'], [55.46, 'pip'], [63.4, 'pip'], [64.1, [0.68, 0.36, -2.37]], [65.0, [0.68, 0.36, -2.37]], [65.5, 'pip'], [98.9, 'pip'], [99.6, [6.42, 0.52, -3.14]], [100.5, [6.42, 0.52, -3.14]], [100.9, 'mae'], [102.3, 'mae'], [102.8, [6.42, 0.52, -3.14]], [103.6, [6.42, 0.52, -3.14]], [104.1, 'pip'], [116.75, 'pip'], [117.25, [8.60, -0.14, -0.88]], [117.9, [8.60, -0.14, -0.88]], [118.5, 'pip'], [128.4, 'pip'], [129.16, [3.72, 0.20, -2.26]], [131.4, [3.72, 0.20, -2.26]], [131.95, 'pip'], [144.05, 'pip'], [144.06, [0.11, 0.50, -2.92]], [146.95, [0.11, 0.50, -2.92]], [147.3, 'pip'], [149.45, 'pip'], [150.05, [0.07, 0.60, -2.89]], [150.7, [0.07, 0.60, -2.89]], [151.2, 'mae'], [151.7, 'mae'], [152.35, 'rest']],
};
/** drinks [who, cup, from, to]; toasts [who, cup, from, to, side] */
export const SIPS = [['rafi', 'green', 55.75, 56.75], ['pip', 'orange', 56.1, 57.35], ['fern', 'blue', 56.5, 57.6], ['mae', 'red', 56.9, 58.0], ['mae', 'orange', 100.75, 102.05], ['pip', 'orange', 147.1, 148.14]];
const UP = [['rafi', 'green', 47.2, 48.6, 'Left'], ['isla', 'yellow', 67.5, 68.9, 'Right'], ['rafi', 'green', 67.55, 69.1, 'Left'], ['mae', 'red', 67.75, 69.2, 'Right', 0.12], ['fern', 'blue', 67.4, 69.4, 'Left', 0.55], ['pip', 'orange', 67.95, 69.5, 'Left', 0.45]];
/** hands on cups: [who, cup, reach from, grip, release, away by, sides] */
const HOLD = [['mae', 'blue', 40.8, 41.3, 42.9, 43.3, ['Left', 'Right']], ['fern', 'blue', 41.5, 42.1, 47.94, 47.95, ['Left', 'Right']], ['rafi', 'green', 40, 40.1, 47.94, 48, ['Left', 'Right']],
  ['mae', 'red', 55, 55.5, 69.6, 70.0], ['fern', 'blue', 55, 55.1, 69.9, 70.2], ['rafi', 'green', 55, 55.1, 69.5, 69.9], ['isla', 'yellow', 55, 55.1, 69.2, 69.6], ['pip', 'orange', 55, 55.1, 75.6, 75.61, ['Right']], ['pip', 'orange', 55, 55.1, 57.4, 57.7, ['Left']], ['pip', 'orange', 58.6, 58.61, 75.6, 75.61, ['Left']], ['pip', 'orange', 82, 82.1, 97.81, 97.82, ['Right']], ['pip', 'orange', 82, 82.1, 86.0, 86.3, ['Left']], ['pip', 'orange', 97.8, 97.81, 100.5, 100.9], ['mae', 'orange', 99.7, 100.22, 103.3, 103.7], ['pip', 'orange', 102.6, 103.1, 109.24, 109.25],
  ['pip', 'orange', 109, 109.1, 123.84, 123.85, ['Right']], ['pip', 'orange', 127.4, 127.41, 131.98, 131.99], ['pip', 'orange', 134.4, 134.41, 136.485, 136.49, 'free'], ['pip', 'orange', 136.491, 136.495, 150.65, 150.9, ['Right']], ['pip', 'orange', 136.491, 136.495, 148.15, 148.35, ['Left']], ['pip', 'orange', 149.3, 149.6, 150.65, 150.9, ['Left']], ['mae', 'orange', 150.0, 150.55, 152.45, 152.8]];
const lipCache = new WeakMap();
/** the lips in the head bone's own space: { c centre, top, w half width } */
function lipsOf(a) { let q = lipCache.get(a); if (!q) { const inv = a.b.Head.matrixWorld.clone().invert(); const box = new THREE.Box3(); const v = V(); a.obj.traverse((o) => { if (!o.isMesh || !/mouth_lips/.test(o.name)) return; for (let i = 0; i < o.geometry.attributes.position.count; i++) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).applyMatrix4(inv); box.expandByPoint(v); } }); q = { c: box.getCenter(V()), min: box.min.clone(), max: box.max.clone() }; lipCache.set(a, q); } return q; }
export const lipsAt = (a) => lipsOf(a).c.clone().applyMatrix4(a.b.Head.matrixWorld);
const w2 = (t, a, b, e = 0.35) => mj((t - a) / e) * (1 - mj((t - b + e) / e));
function placeCups(t, { A, P, front, F, L, sh }) {
  for (const [n, K] of Object.entries(CHAIN)) {
    if (t < 40.6) continue; const at = (s) => { if (s === 'rest') return [V(CUPS[n].at[0], TABLE.y, CUPS[n].at[1]), 0]; if (Array.isArray(s)) return [V(...s), 0]; const f = front(s); if (s === 'mae' || s === 'fern') { f[0].addScaledVector(F(A[s]), -0.06 * A[s].height); f[0].y += 0.02; } return f; };
    let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const [p, y0] = at(K[i][1]); let yaw = y0; if (K[i + 1] && K[i + 1][1] !== K[i][1]) { const [q, y1] = at(K[i + 1][1]); const u = mj((t - K[i][0]) / (K[i + 1][0] - K[i][0])); const d = p.distanceTo(q); p.lerp(q, u); p.y += min(0.05, d * 0.15) * sin(PI * u); yaw = y0 + (y1 - y0) * u; }
    const c = P.cups[n]; const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
    for (const [who, cup, a, b, side, hi = 0.36] of UP) if (cup === n) { const k = w2(t, a, b, 0.5); if (k > 0) { const m = side === 'Left' ? 1 : -1; p.lerp(sh(A[who], side).addScaledVector(L(A[who]), m * 0.52 * A[who].arm).addScaledVector(F(A[who]), 0.42 * A[who].arm).add(V(0, hi * A[who].arm, 0)), k); } }
    for (const [who, cup, a, b] of SIPS) if (cup === n) { const k = w2(t, a, b, 0.42); if (k > 0) { const f = F(A[who]); const tilt = 0.45; const up = V(0, cos(tilt), 0).addScaledVector(f, -sin(tilt)); const { r, h } = CUPS[n]; const lip = lipsAt(A[who]).addScaledVector(f, 0.012); const near = f.clone().multiplyScalar(-cos(tilt)).add(V(0, -sin(tilt), 0)); const base = lip.addScaledVector(near, -r).addScaledVector(up, -h); p.lerp(base, k); q.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up).multiply(q), k); } }
    c.position.copy(p); c.quaternion.copy(q); c.updateMatrixWorld(true);
  }
}
// ---- gaze of the film shots: [from, to, { who: [[time, target], ...] }]; a shot starts already looking
export const FILM_GAZE = [
  [7, 11, { isla: [[7, 'camera'], [8.0, 'rafi'], [8.8, 'camera'], [10, 'cup:red'], [10.5, 'camera']], rafi: [[7, 'isla'], [10.1, 'camera']], mae: [[7, 'fern']], fern: [[7, 'camera']], pip: [[7, 'tam']] }],
  [11, 13.58, { mae: [[11, 'fern']], fern: [[11, 'mae']], pip: [[11, 'mae'], [12.5, 'camera']] }],
  [13.58, 18.44, { isla: [[13.5, 'camera'], [16.0, 'mae'], [16.9, 'camera']], mae: [[13, 'camera'], [15.6, 'fern'], [17.1, 'camera']], fern: [[13, 'camera'], [15.8, 'mae']] }],
  [18.44, 21.76, { isla: [[18, { y: 38, p: 0 }], [18.9, { y: 22, p: 0 }], [19.25, { y: -12, p: 0 }], [19.6, { y: 18, p: 0 }], [20.0, 'camera']], rafi: [[18, { y: -38, p: 0 }], [18.95, { y: 14, p: 0 }], [19.3, { y: -18, p: 0 }], [19.65, { y: 12, p: 0 }], [20.0, 'isla'], [21.0, 'camera']] }],
  [21.76, 25.84, { isla: [[21, 'mae'], [22.6, 'camera']], rafi: [[21, 'cup:blue'], [23.8, 'camera']], pip: [[21, 'tam'], [24, 'camera']], mae: [[21, 'isla'], [24, 'camera']], fern: [[21, 'pip']] }],
  [25.84, 29.56, { isla: [[25, 'cup:blue'], [28.2, 'camera']], rafi: [[25, 'cup:blue'], [28.6, 'camera']] }],
  [29.56, 32.8, { mae: [[29, 'camera'], [31.4, 'fern']], fern: [[29, 'camera'], [31.6, 'mae']] }],
  [32.8, 36.78, { isla: [[32, 'rafi'], [33.9, 'camera']], rafi: [[32, 'isla'], [34.0, 'camera']], pip: [[32, 'tam'], [36.1, 'camera']] }],
  [40.64, 44.12, { rafi: [[40, 'camera'], [41.4, 'cup:green'], [42.6, 'camera']], mae: [[40, 'cup:blue'], [42.0, 'fern'], [43.4, 'camera']], fern: [[40, 'camera'], [41.2, 'cup:blue'], [42.5, 'camera']], pip: [[40, 'fern'], [42.0, 'camera']] }],
  [44.12, 47.94, { isla: [[44, 'camera'], [46.8, 'rafi']], rafi: [[44, 'isla'], [47.2, 'cup:green'], [47.65, 'camera']], pip: [[44, 'tam']], mae: [[44, 'isla']], fern: [[44, 'pip']] }],
  [55.46, 58.64, { isla: [[55, 'camera'], [57.5, 'pip'], [58.2, 'camera']], rafi: [[55, 'camera'], [57.5, 'pip']], mae: [[55, 'cup:red'], [56.2, 'camera']] }],
  [58.64, 62.4, { isla: [[58, 'camera'], [60.2, 'cup:yellow'], [61.2, 'camera']], rafi: [[58, 'camera'], [60.2, 'cup:green'], [61.2, 'camera']], mae: [[58, 'camera'], [60.9, 'fern']], fern: [[58, 'camera'], [61.0, 'mae']] }],
  [62.4, 66.48, { pip: [[62, 'tam'], [65.6, 'camera']] }], [66.48, 70.22, {}],
  [70.22, 75.6, { isla: [[70, 'camera']], mae: [[70, 'isla'], [73.5, 'camera']], fern: [[70, 'isla'], [73, 'mae'], [74.5, 'camera']], pip: [[70, 'isla'], [73.5, 'tam']] }],
  [75.6, 79.48, { isla: [[75, 'camera'], [75.9, 'rafi'], [77.2, 'camera']], rafi: [[75, 'isla'], [77.3, 'camera']] }],
  [82.36, 87.12, { isla: [[82, 'camera'], [84, 'mae'], [85, 'camera']], rafi: [[82, 'fern'], [86.6, 'camera']], mae: [[82, 'camera'], [86.7, 'pip']], fern: [[82, 'mae'], [86.3, 'camera']], pip: [[82, 'camera'], [86.3, 'feet']] }],
  [87.12, 90.32, { isla: [[87, 'camera'], [87.9, 'flowerI'], [88.9, 'camera']], rafi: [[87, 'camera'], [88.4, 'flowerR'], [89.4, 'camera']], mae: [[87, 'isla'], [88.4, 'flowerI'], [89.6, 'isla']], fern: [[87, 'rafi'], [88.9, 'flowerR']] }],
  [90.32, 94.06, { mae: [[90, 'flowerI'], [91.3, 'camera'], [92.6, 'fern']], fern: [[90, 'flowerR'], [91.5, 'camera'], [92.7, 'mae']] }],
  [94.06, 97.82, { pip: [[94, 'camera'], [96.8, 'mae']] }],
  [97.82, 102.5, { pip: [[97, 'camera'], [98.8, 'mae'], [101.2, 'camera']], mae: [[97, 'pip'], [99.7, 'cup:orange'], [102.0, 'pip']], isla: [[97, 'mae'], [102, 'camera']] }],
  [102.5, 105.46, { isla: [[102, [9.5, 0, -0.8]], [103.6, 'camera']], rafi: [[102, [9.5, 0, -0.8]], [103.8, 'camera']], mae: [[102, 'pip'], [104.2, 'camera']], pip: [[102, 'mae'], [103.4, 'camera']] }],
  [109.24, 112.82, { isla: [[109, 'camera'], [109.95, 'sun'], [111.0, 'mae'], [111.9, 'camera']], rafi: [[109, 'camera'], [111, 'tam'], [112.2, 'camera']], mae: [[109, 'isla']], fern: [[109, 'mae']], pip: [[109, 'mae']] }],
  [112.82, 116.8, { isla: [[112, 'rafi'], [114.6, 'camera'], [115.8, 'tam']], rafi: [[112, 'isla'], [114.8, 'camera'], [115.8, 'tam']] }],
  [116.8, 120.34, { pip: [[116, 'cup:orange'], [118.3, 'tam'], [119.4, 'camera']], isla: [[116, 'camera']], rafi: [[116, 'isla'], [119, 'camera']] }],
  [120.34, 123.84, { isla: [[120, 'camera'], [121.9, 'pip'], [122.9, 'camera']], pip: [[120, { y: 26, p: 0 }], [121.2, 'camera'], [122.4, 'isla'], [123.1, 'camera']], rafi: [[120, 'camera']], mae: [[120, 'fern']], fern: [[120, 'mae']] }],
  [127.46, 131.98, { pip: [[127, 'tam'], [131.6, 'camera']], isla: [[127, 'pip'], [128.6, 'camera'], [129.3, 'tam'], [130.4, 'camera']] }],
  [131.98, 134.48, { mae: [[131, [-0.6, 2.2, -2.4]], [133.4, 'camera']], fern: [[131, [-0.3, 2.2, -2.4]], [133.6, 'camera']], rafi: [[131, 'camera'], [132.6, [0.1, 2.1, -2.2]], [133.8, 'camera']] }],
  [134.48, 136.5, { isla: [[134, { y: 24, p: -8 }], [135.5, 'camera']], pip: [[134, { y: -20, p: -10 }], [135.6, 'camera']] }],
  [136.5, 140.6, { isla: [[136, 'camera'], [137.6, 'rafi'], [139.9, 'camera']], rafi: [[136, 'isla'], [138.5, { y: 6, p: 16 }], [139.6, 'isla']] }],
  [140.6, 144.06, { isla: [[140, 'rafi'], [141.8, { y: -6, p: 14 }], [142.6, 'camera']], rafi: [[140, 'isla'], [141.4, { y: 6, p: 16 }], [142.4, 'isla'], [143.2, 'camera']], mae: [[140, 'fern']], fern: [[140, 'mae']] }],
  [144.06, 148.14, { isla: [[144, 'cup:yellow'], [145.1, 'camera'], [147.0, 'rafi'], [147.7, 'camera']], rafi: [[144, 'cup:green'], [145, 'camera']], mae: [[144, 'cup:red'], [145.2, 'camera']], fern: [[144, 'cup:blue'], [145.5, 'camera']] }],
  [148.14, 151.56, { isla: [[148, 'rafi'], [149.4, 'cup:yellow'], [150.3, 'camera']], rafi: [[148, 'camera'], [149, 'cup:green'], [149.8, 'pip'], [150.6, 'camera']], fern: [[148, 'camera'], [149, 'cup:orange'], [150.6, 'camera']], pip: [[148, 'camera'], [149, 'fern'], [150.2, 'camera']] }],
  [151.56, 155.5, { mae: [[151, 'camera'], [153.7, 'fern'], [154.6, 'camera']], pip: [[151, 'camera'], [154.4, 'isla'], [155.0, 'rafi']], isla: [[151, 'camera'], [154.5, 'pip'], [155.1, 'camera']] }],
  [160.8, 165.8, {}], [165.8, 171.0, {}],
  [171.0, 176.0, { isla: [[171, 'camera'], [173.2, 'rafi'], [174.4, 'camera']], rafi: [[171, 'isla'], [174, 'camera']], fern: [[171, 'camera'], [173, 'pip']], pip: [[171, 'tam'], [174, 'camera']] }],
  [176.0, 179.5, { isla: [[176, 'rafi'], [177.4, 'camera']], rafi: [[176, 'isla'], [177.8, 'camera']] }], [179.5, 183.5, {}], [183.5, 187.6, { mae: [[183, 'isla'], [184.8, 'camera']] }],
];
FILM_GAZE.splice(0, 1e3, ...merge(FILM_GAZE, V2_GAZE));
export function filmLook(n, t) { const s = FILM_GAZE.find((q) => t >= q[0] && t < q[1]); return s ? s[2][n] || ALL : null; } const ALL = [[0, 'camera']];

/** Tam: [from, to, start [x, z, deg], legs, faces]; posture extras by time */
export const FILM_TAM = [
  [7, 11, [-0.4, -3.0, 90], [[7.1, 9.6, [[0.6, -2.95], [1.75, -3.25]]]], [[9.8, -60]]], [11, 13.58, [2.85, -3.75, -120], [], []], [13.58, 18.44, [0.55, -2.95, -25], [], []], [18.44, 21.76, [0.72, -3.1, 0], [], []],
  [21.76, 25.84, [1.3, -2.7, -45], [[21.8, 25.6, [[0.75, -2.0], [0.35, -1.45]]]], []], [25.84, 29.56, [0.4, -1.9, -60], [], []], [29.56, 32.8, [0.95, -1.95, -25], [], []], [32.8, 36.78, [0.62, -2.08, -118], [], []], [40.64, 44.12, [0.02, -2.0, -130], [], []],
  [44.12, 47.94, [0.1, -3.55, -90], [[44.2, 46.4, [[-0.35, -3.75], [-1.7, -3.6]]]], []], [55.46, 58.64, [0.92, -2.05, -30], [], []], [58.64, 62.4, [0.9, -2.2, -40], [], []], [62.4, 66.48, [1.12, -2.22, -112], [], []], [66.48, 70.22, [0.92, -2.05, -30], [], []],
  [70.22, 75.6, [1.0, -1.95, 88], [[70.4, 72.4, [[2.6, -1.5], [3.9, -1.5]]], [73.2, 75.2, [[3.3, -2.2], [2.35, -2.45]]]], []], [75.6, 79.48, [7.35, -4.15, 90], [[77.3, 79.2, [[9.0, -4.3]]]], []],
  [82.36, 87.12, [4.6, -2.3, 60], [[82.4, 84.6, [[5.3, -2.0], [5.85, -2.35]]]], [[84.8, 10]]], [87.12, 90.32, [5.8, -2.55, 0], [], []], [90.32, 94.06, [5.8, -1.2, 180], [], []], [94.06, 97.82, [5.15, -2.35, 70], [], []], [97.82, 102.5, [7.6, -2.3, -60], [], []],
  [102.5, 105.46, [6.2, -2.5, 40], [[103.5, 105.3, [[7.2, -2.2], [8.9, -2.4]]]], []], [109.24, 112.82, [9.95, 0.12, 25], [], []], [112.82, 116.8, [10.4, -2.1, 0], [[114.8, 116.7, [[10.5, -1.1], [10.55, 0.35]]]], []], [116.8, 120.34, [9.15, -1.55, -20], [], []], [120.34, 123.84, [9.6, -1.9, -60], [[121, 123.2, [[8.9, -2.3], [7.6, -2.3]]]], []],
  [127.46, 131.98, [3.36, -2.18, 95], [], []], [131.98, 134.48, [0.6, -1.9, 60], [], []], [134.48, 136.5, [1.9, -1.4, -80], [[134.5, 136.4, [[0.6, -1.75]]]], []], [136.5, 144.06, [0.35, -1.95, -150], [], []], [144.06, 148.14, [0.62, -2.0, -130], [], []], [148.14, 151.56, [0.75, -1.95, -30], [], []],
  [151.56, 155.5, [3.15, -2.35, -25], [], []], [160.8, 165.8, [0.65, -2.0, -110], [], []], [165.8, 171.0, [3.15, -2.35, -25], [], []], [171.0, 176.0, [1.75, -3.0, 178], [[171.3, 175.4, [[1.78, -4.0], [1.8, -4.95]]]], []], [176.0, 179.5, [0.95, -4.2, 60], [], []], [179.5, 183.5, [0.85, -4.6, 30], [], []], [183.5, 187.6, [0.80, -5.95, -160], [], []],
];
FILM_TAM.splice(0, 1e3, ...merge(FILM_TAM, V2_TAM));
const W = (t, a, b, e = 0.35) => mj((t - a) / e) * (1 - mj((t - b + e) / e));
export function filmTam(t) {
  const sitT = 0.85 * max(W(t, 13.56, 21.76, 0.01), W(t, 25.8, 34.9), W(t, 40.62, 44.12, 0.01), W(t, 55.44, 62.4, 0.01), W(t, 66.46, 70.22, 0.01), W(t, 87.1, 94.06, 0.01), W(t, 97.8, 102.5, 0.01), W(t, 131.96, 134.48, 0.01), W(t, 144.04, 155.51, 0.01), W(t, 165.78, 171.0, 0.01), W(t, 175.98, 187.7, 0.01));
  return { sit: sitT, lie: 0.9 * max(W(t, 84.9, 87.2, 0.6), W(t, 94.6, 97.9, 0.6)), shake: W(t, 118.3, 119.4, 0.25), bow: W(t, 64.95, 65.45, 0.2) * 0.4, bound: W(t, 77.2, 79.3) + W(t, 114.8, 116.7), pant: W(t, 127.4, 129.3), headDown: max(W(t, 129.8, 131.5) * 0.55, W(t, 164.3, 165.9) * 0.9), sniff: max(W(t, 35.2, 36.1), W(t, 41.5, 43), W(t, 63.9, 64.7)), hop: 0.16 * W(t, 115.55, 116.0, 0.22), wag: 1 };
}
export const TAM_LOOK = (t) => (t < 13.58 ? 'pip' : t < 21.76 ? 'camera' : t < 32.8 ? 'pip' : t < 36.78 ? 'pip' : t < 55 ? 'cup:green' : t < 62 ? 'pip' : t < 66.48 ? 'cup:orange' : t < 120 ? 'camera' : t < 132 ? 'cup:orange' : t < 172 ? 'camera' : t < 183 ? 'pip' : 'camera');
/** [who, from, arrive, start [x, z, heading], route, hold] */
export const FILM_WALKS = [
  ['isla', 7.0, 8.4, [-1.45, -3.55, 90], [[0.24, -3.62]]], ['mae', 7.0, 10.4, [-1.75, -4.3, 90], [[-0.35, -4.45]]],
  ['isla', 21.76, 25.84, [0.42, -3.6, -35], [[0.0, -2.75]]], ['rafi', 21.76, 25.84, [2.2, -4.2, -35], [[1.12, -2.55]]], ['pip', 21.76, 25.84, [1.62, -2.85, -40], [[0.56, -1.72]]],
  ['mae', 21.76, 25.84, [1.28, -4.45, -30], [[1.18, -3.55], [0.75, -3.25]]], ['fern', 21.76, 25.84, [2.05, -4.9, -30], [[1.9, -4.0], [1.6, -3.4]]],
  ['pip', 44.12, 46.6, [0.75, -2.95, -110], [[0.28, -3.25]]], ['pip', 62.4, 63.4, [0.05, -2.72, 60], [[0.40, -2.50]]],
  ['isla', 70.9, 74.2, [0.6, -1.5, 88], [[5.4, -0.9]]], ['rafi', 71.0, 74.3, [0.95, -2.2, 80], [[2.6, -1.75], [5.3, -1.35]]], ['mae', 70.6, 75.6, [0.15, -3.0, 88], [[2.5, -2.95]]], ['fern', 70.5, 75.6, [0.1, -1.75, 88], [[2.6, -1.8]]], ['pip', 71.2, 75.6, [-0.3, -2.1, 88], [[1.6, -2.4]]],
  ['isla', 77.3, 79.48, [7.15, -5.20, 90], [[8.7, -5.20]]], ['rafi', 77.3, 79.48, [6.75, -4.75, 90], [[8.3, -4.75]]],
  ['fern', 82.36, 84.2, [4.5, -2.6, 100], [[5.5, -3.17]]], ['mae', 82.36, 84.4, [5.1, -2.45, 100], [[6.1, -3.19]]], ['pip', 82.36, 84.85, [5.7, -2.1, 100], [[6.72, -2.52]]],
  ['isla', 103.6, 105.46, [7.15, -2.9, 60], [[9.3, -1.9]]], ['rafi', 103.7, 105.46, [5.0, -2.9, 60], [[7.5, -1.4]]],
  ['isla', 116.8, 118.4, [10.05, -1.4, 90], [[9.68, -1.02]]], ['rafi', 116.8, 118.4, [11.0, -0.75, -90], [[10.12, -0.56]]],
  ['isla', 120.34, 122.2, [9.5, -0.85, -120], [[8.42, -1.62]]], ['rafi', 120.34, 122.9, [10.5, -0.9, -110], [[9.15, -1.75]]], ['mae', 120.34, 123.84, [7.9, -4.1, -90], [[6.7, -4.0]]], ['fern', 120.34, 123.84, [7.9, -3.5, -90], [[6.7, -3.4]]],
  ['isla', 134.48, 136.5, [2.3, -3.0, -50], [[1.3, -2.3]]], ['pip', 134.48, 136.5, [2.56, -2.63, -50], [[1.56, -1.93]]],
  ['mae', 151.56, 153.4, [-0.55, -3.55, 15], [[-0.25, -2.75]]], ['fern', 151.56, 153.4, [0.2, -3.85, 15], [[0.50, -3.0]]], ['isla', 151.56, 154.0, [1.27, -4.45, 10], [[1.28, -3.10]]], ['pip', 151.56, 154.3, [1.75, -4.2, 10], [[1.94, -3.10]]], ['rafi', 151.56, 154.6, [2.65, -4.6, 0], [[2.62, -2.95]]],
  ['fern', 171.0, 176.0, [2.5, -2.45, 150], [[2.5, -4.3]]], ['pip', 171.0, 176.0, [2.03, -2.3, 150], [[2.03, -4.15]]], ['isla', 171.0, 176.0, [1.52, -2.4, 150], [[1.52, -4.3]]], ['rafi', 171.0, 176.0, [1.1, -2.05, 150], [[1.24, -3.6]]], ['mae', 171.0, 176.0, [1.8, -1.3, 150], [[1.85, -3.0]]],
  ['fern', 182.2, 183.5, [1.25, -5.78, 6], [[1.74, -6.12]]], ['pip', 182.15, 183.5, [1.68, -5.70, 0], [[2.16, -6.04]]], ['rafi', 182.0, 183.5, [2.12, -5.75, -8], [[2.6, -6.2]]],
];
FILM_WALKS.splice(0, 1e3, ...mergeWalks(FILM_WALKS));
// a walk starts already facing its route: a turn on the spot would eat the walking time (Mae in shot 23 turned for 2 s, then slid to the bench)
for (const w of FILM_WALKS) { const [x, z] = w[3], [a, b] = w[4][0]; w[3][2] = Math.atan2(a - x, b - z) * 180 / PI; }
/** hand actions of the new shots; h = helpers of Auld70Acts.js */
export function filmActs(t, X) {
  if (!inFilm(t)) return; const { A, P, put, rel, win, F, L, sh, cupGoal } = X; extras(t, X); placeCups(t, X); potActs(t, X);
  const SD = [['Left', 1], ['Right', -1]]; const pair = (x, y, X, Y, s, k = 1) => { const [g, h] = joinGoals(A[x], X, A[y], Y, s); const ok = k > 0.995; put(A[x], { ...g, curl: 0.55 }, k, { name: ok ? `${x}-${y}` : '' }); put(A[y], { ...h, curl: 0.55 }, k, { name: ok ? `${y}-${x}` : '' }); };
  const palmTo = (a, side, target, k, reach = 0.92) => { const s = sh(a, side); const d = target.clone().sub(s).normalize(); put(a, { side, p: s.addScaledVector(d, a.arm * reach), n: V(0, 1, 0).addScaledVector(d, -d.y).normalize(), f: d, curl: 0.08 }, k); };
  const cheeks = (a, k) => { for (const [side, m] of SD) put(a, { side, p: a.pos('Head').addScaledVector(L(a), m * a.headHalf * 0.98).addScaledVector(F(a), a.headHalf * 0.42).add(V(0, -a.headHalf * 0.12, 0)), n: L(a).multiplyScalar(-m), f: V(0, 1, 0).addScaledVector(F(a), 0.15).normalize(), curl: 0.12 }, k); };
  const near = (x, y) => { const q = [['Left', 'Right'], ['Right', 'Left']].sort((a, b) => sh(A[x], a[0]).distanceTo(sh(A[y], a[1])) - sh(A[x], b[0]).distanceTo(sh(A[y], b[1]))); return q[0]; }; const link = (x, y, s, k = 1) => { const [a, b] = near(x, y); pair(x, y, a, b, s, k); };
  for (const [who, cup, a0, a1, b0, b1, sides] of HOLD) { if (t < a0 || t > b1) continue; const a = A[who]; const k = mj((t - a0) / (a1 - a0)) * (1 - mj((t - b0) / (b1 - b0))); const open = 1 - k; const c = P.cups[cup]; const up = UP.find((u) => u[0] === who && u[1] === cup && t > u[2] && t < u[3]); const ku = up ? w2(t, up[2], up[3], 0.5) : 0;
    for (const side of (sides === 'free' ? [near('isla', 'pip')[1] === 'Left' ? 'Right' : 'Left'] : sides) || ['Left', 'Right']) { const m = up && side !== up[4] ? 1 - mj(ku * 2) : 1; const g = cupGoal(a, side, c, { ang: 88, yf: 0.45, r: CUPS[cup].r, h: CUPS[cup].h, out: 0.055 * open + (cup === 'orange' ? 0.017 : 0) }); if (c.quaternion.y ** 2 + c.quaternion.w ** 2 < 0.999) { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).applyQuaternion(c.quaternion)); g.p.sub(c.position).applyQuaternion(q).add(c.position); g.n.applyQuaternion(q); } g.curl = 0.15 + 0.4 * (1 - open); put(a, g, k * m, { name: k * m > 0.995 ? `${who} ${cup}` : '' }); } }
  const beat = (peaks, amp = 0.42) => { let v = 0; for (const p of peaks) { const u = (t - p) / 0.42; v += Math.exp(-u * u); } return amp * (2 * min(1, v) - 1); };
  const point = (a, side, target, k) => { const s = sh(a, side); const d = target.clone().sub(s).normalize(); put(a, { side, p: s.addScaledVector(d, a.arm * 0.95), n: V(0, -1, 0).addScaledVector(d, d.y).normalize(), f: d, curl: 0.2 }, k); };
  const chest = (a, side, k) => put(a, { side, p: a.pos('Spine2').addScaledVector(F(a), a.height * 0.115).addScaledVector(L(a), side === 'Left' ? 0.03 : -0.03), n: F(a).negate(), f: L(a).multiplyScalar(side === 'Left' ? -1 : 1).add(V(0, 0.5, 0)).normalize(), curl: 0.12 }, k);
  const wave = (a, side, k, hz = 1.5) => { const m = side === 'Left' ? 1 : -1; const w = sin(2 * PI * hz * t); put(a, rel(a, side, 0.62 + 0.13 * w, 0.42, 0.34, F(a), V(0, 1, 0).addScaledVector(L(a), m * (0.3 + 0.3 * w)).normalize(), 0.05), k); };
  const relaxed = (n, sides = ['Left', 'Right']) => { const e = A[n]; for (const side of sides) { const m = side === 'Left' ? 1 : -1; const s = m * sin(t * 3.3 + (n === 'mae' ? 0.9 : 0)); put(e, { side, p: sh(e, side).addScaledVector(L(e), m * 0.12 * e.arm).addScaledVector(F(e), (0.10 + 0.16 * s) * e.arm).add(V(0, -0.98 * e.arm, 0)), n: L(e).multiplyScalar(-m), f: V(0, -1, 0).addScaledVector(F(e), 0.2).normalize(), curl: 0.25 }, 1); } };
  v2Acts(t, X, { palmTo, near, link, point, chest, wave });
  if (t >= 7 && t < 11 || t >= 171 && t < 176) relaxed('mae'); if (t >= 21.76 && t < 25.84 || t >= 70.22 && t < 75.6) { relaxed('mae'); relaxed('fern'); } if (t >= 171 && t < 176) relaxed('fern', [near('fern', 'pip')[0] === 'Left' ? 'Right' : 'Left']);
  if (t >= 32.8 && t < 36.78) { link('isla', 'rafi', beat([34.76, 35.6, 36.45]), win(t, 33.2, 38, 0.6)); palmTo(A.pip, 'Left', V(0.5, 0.3, -2.12), win(t, 34.8, 36.3, 0.4), 0.9); }
  if (t >= 40.64 && t < 44.12) chest(A.mae, 'Right', win(t, 43.35, 45, 0.4));
  if (t >= 44.12 && t < 47.94) palmTo(A.isla, 'Left', A.rafi.pos('Spine2'), win(t, 46.6, 49, 0.4), 0.85);
  if (t >= 70.22 && t < 75.6) point(A.isla, 'Left', V(6, 1.2, -1.5), win(t, 70.25, 71.1, 0.25));
  if (t >= 75.6 && t < 79.48) link('isla', 'rafi', 0.15 * sin(t * 5), win(t, 75.75, 82, 0.43));
  if (t >= 82.36 && t < 105.47) daisies(t, X);
  if (t >= 94.06 && t < 97.82) { link('mae', 'fern', beat([95.82, 96.78], 0.38), win(t, 94.4, 99, 0.6)); }
  if (t >= 102.5 && t < 105.46) point(A.isla, 'Left', V(9.5, 0, -0.8), win(t, 102.45, 103.6, 0.35));
  if (t >= 109.24 && t < 112.82) { const d = sunAt(t).dir; const a = A.isla; const side = d.dot(L(a)) > 0 ? 'Left' : 'Right'; point(a, side, a.pos('Neck').addScaledVector(d, 10), win(t, 109.85, 111.2, 0.35)); const m = A.mae; put(m, { side: 'Right', p: m.pos('Spine').addScaledVector(F(m), m.height * 0.13).addScaledVector(L(m), 0.04 * sin(t * 6)).add(V(0, 0.02 * cos(t * 6), 0)), n: F(m).negate(), f: L(m), curl: 0.1 }, win(t, 111.0, 113.5, 0.4)); wave(m, 'Left', win(t, 111.2, 113.5, 0.4), 1.2); }
  if (t >= 116.8 && t < 120.34) { link('isla', 'rafi', 0.2 * sin(t * 3), win(t, 118.35, 122, 0.4)); }
  if (t >= 120.34 && t < 123.84) { pair('isla', 'pip', ...near('isla', 'pip'), 0.15 * sin(t * 2.7), win(t, 122.2, 126, 0.35)); link('mae', 'fern', 0.3 * sin(t * 3)); }
  if (t >= 127.46 && t < 131.98) for (const side of ['Left', 'Right']) put(A.isla, { side, p: A.isla.pos(`${side}Leg`).lerp(A.isla.pos(`${side}UpLeg`), 0.35).addScaledVector(F(A.isla), 0.075), n: F(A.isla).negate(), f: V(0, -1, 0), curl: 0.15 }, win(t, 128.1, 133, 0.5));
  if (t >= 131.98 && t < 134.48) { for (const side of ['Left', 'Right']) put(A.mae, rel(A.mae, side, 0.72, -0.12, 0.42, F(A.mae).add(V(0, 0.5, 0)).normalize(), L(A.mae).multiplyScalar(side === 'Left' ? 1 : -1).add(F(A.mae)).normalize(), 0.05), win(t, 132.2, 135, 0.5)); point(A.rafi, 'Right', V(-1.6, 2.1, -2.0), win(t, 132.6, 134.0, 0.35)); }
  if (t >= 134.48 && t < 136.5) link('isla', 'pip', 0.25 * sin(t * 3));
  if (t >= 136.5 && t < 144.06) { const i = A.isla, r2 = A.rafi; const mid = i.pos('RightArm').lerp(r2.pos('RightArm'), 0.5).add(V(0, -0.10, 0.02)); const s = 0.05 * sin((t - 142.9) * 2 * PI * 0.9) * win(t, 142.6, 144.4, 0.3); mid.y += s; const k = win(t, 137.95, 146, 0.45);
    put(i, { side: 'Right', p: mid.clone().add(V(0, -0.012, 0)), n: V(0, 1, 0), f: F(i), curl: 0.08 + 0.45 * mj((t - 142.05) / 0.3) }, k, { name: k > 0.995 && t > 142.4 ? 'isla-rafi' : '' }); const kr = win(t, 141.35, 146, 0.57); put(r2, { side: 'Right', p: mid.clone().add(V(0, 0.014, 0)), n: V(0, -1, 0), f: F(r2), curl: 0.4 }, kr, { name: kr > 0.995 ? 'rafi-isla' : '' }); chest(i, 'Left', win(t, 139.55, 141.6, 0.43)); chest(A.fern, 'Left', win(t, 142.9, 146, 0.5)); }
  if (t >= 151.56 && t < 155.5) { link('mae', 'fern', 0, win(t, 153.6, 160, 0.44)); link('fern', 'isla', 0, win(t, 154.0, 160, 0.4)); link('isla', 'pip', 0, win(t, 154.7, 160, 0.4)); link('pip', 'rafi', 0, win(t, 154.85, 160, 0.45)); }
  if (t >= 165.8 && t < 171.0) { const up = mj((t - 165.95) / 0.7) * (1 - mj((t - 168.62) / 1.5)); for (const [x, y] of [['mae', 'fern'], ['fern', 'isla'], ['isla', 'pip'], ['pip', 'rafi']]) { const [g, h] = joinGoals(A[x], 'Left', A[y], 'Right', 0.08 * sin(t * 2)); const p = sh(A[x], 'Left'), q = sh(A[y], 'Right'); const c = g.p.clone().add(h.p).multiplyScalar(0.5); const hi = c.clone(); hi.y = min(p.y + 0.72 * A[x].arm, q.y + 0.72 * A[y].arm); hi.z += 0.05; const d = hi.sub(c).multiplyScalar(up); for (const o of [g, h]) { o.p.add(d); o.f.lerp(V(0, 1, 0.1), up).normalize(); } put(A[x], { ...g, curl: 0.55 }, 1, { name: `${x}-${y}` }); put(A[y], { ...h, curl: 0.55 }, 1, { name: `${y}-${x}` }); } }
  if (t >= 171 && t < 176) link('fern', 'pip', 0.25 * sin(t * 3));
  if (t >= 179.5 && t < 181.8) { wave(A.fern, 'Right', win(t, 179.0, 181.5, 0.45), 1.0); wave(A.rafi, 'Left', win(t, 179.1, 180.95, 0.4), 1.5); wave(A.pip, 'Left', win(t, 179.4, 181.3, 0.4), 1.7); chest(A.rafi, 'Right', win(t, 179.6, 181.0, 0.4)); }
  if (t >= 183.5) { const m = A.mae; const [a, ia] = near('mae', 'isla'); const io = ia === 'Left' ? 'Right' : 'Left', mo = a === 'Left' ? 'Right' : 'Left'; wave(A.isla, io, win(t, 183.1, 185.5, 0.5), 1.15); chest(A.isla, io, win(t, 185.15, 190, 0.7)); wave(m, mo, win(t, 183.9, 186.3, 0.6) * 0.92, 0.8); chest(m, mo, win(t, 186.0, 190, 0.7)); put(m, { side: a, p: sh(A.isla, a === 'Left' ? 'Right' : 'Left').add(V(0, 0.045, 0)), n: V(0, -1, 0), f: F(A.isla).add(V(0, -0.2, 0)).normalize(), curl: 0.25 }, win(t, 183, 190, 0.4), { name: 'mae shoulder' }); }
  if (t >= 7 && t < 11) { cheeks(A.isla, win(t, 8.6, 10.0, 0.35)); palmTo(A.isla, 'Right', V(-1.0, 0.75, -2.6), win(t, 10.0, 11.5, 0.3)); pair('fern', 'pip', 'Left', 'Right', 0.1 * sin(t * 2)); }
  if (t >= 11 && t < 13.58) { const k = win(t, 11.35, 14.2, 0.65); const s = 0.10 * sin((t - 12.0) * 2 * PI * 1.3) * win(t, 12.0, 13.4, 0.2); pair('mae', 'fern', 'Left', 'Right', s, k); pair('mae', 'fern', 'Right', 'Left', s, k); }
  if (t >= 13.58 && t < 18.44) { pair('mae', 'fern', 'Left', 'Right', 0.12 * sin(t * 2.6)); palmTo(A.isla, 'Left', A.mae.pos('Neck'), win(t, 15.85, 17.35, 0.35)); for (const [side] of SD) put(A.isla, rel(A.isla, side, 0.62, -0.22, 0.42, V(0, 1, 0), F(A.isla).add(V(0, 0.2, 0)).normalize(), 0.1), win(t, 17.3, 18.44, 0.3)); }
  if (t >= 18.44 && t < 21.76) { const a = A.isla; put(a, { side: 'Right', p: a.pos('Head').addScaledVector(L(a), -a.headHalf * 1.12).addScaledVector(F(a), a.headHalf * 0.25).add(V(0, a.headHalf * 0.18, 0)), n: L(a), f: V(0, 1, 0).addScaledVector(L(a), 0.35).normalize(), curl: 0.45 }, win(t, 20.35, 22.2, 0.4)); }
  if (t >= 29.56 && t < 32.8) { const a = A.mae; const b = 0.018 * Math.abs(sin((t - 31.6) * PI * 1.6)); put(a, { side: 'Left', p: A.fern.pos('RightForeArm').lerp(A.fern.pos('RightHand'), 0.45).add(V(0, 0.05 + b, 0)), n: V(0, -1, 0), f: L(a), curl: 0.25 }, win(t, 31.2, 33.2, 0.5)); }
}

/** the two picked daisies between the hill shots: child's hand, granny's hand, then the bench seat */
function daisies(t, { A, P, put, F, L, sh, win, palmAt }) {
  for (const [k, kid, gran, x] of [['I', 'isla', 'mae', 88.5], ['R', 'rafi', 'fern', 89.35]]) {
    const d = P.daisy[k]; d.userData.root ||= d.position.clone(); const give = win(t, x - 0.75, 200, 0.6); const got = t >= x; const a = A[got ? gran : kid]; const outer = gran === 'mae' ? 'Left' : 'Right';
    if (t >= 97.82) { d.position.set(k === 'I' ? 5.87 : 5.76, 0.262, -3.42); d.rotation.set(PI / 2, 0, 0.5); continue; }
    const hold = (b, side) => { const m = side === 'Left' ? 1 : -1; return sh(b, side).addScaledVector(L(b), m * 0.12 * b.arm).addScaledVector(F(b), 0.55 * b.arm).add(V(0, -0.22 * b.arm, 0)); };
    const kidSide = kid === 'isla' ? 'Right' : 'Left'; const meet = sh(A[gran], outer).lerp(sh(A[kid], kidSide), 0.55).add(V(0, -0.06, 0.05));
    const own = (b, side) => { const h0 = hold(b, side); if (gran === 'mae') { const nose = win(t, 89.35, 90.6, 0.35); h0.lerp(b.pos('Head').addScaledVector(F(b), 0.27).add(V(0, -0.16, 0)), nose); const lapK = mj((t - 91.0) / 0.8); return h0.lerp(b.pos('Hips').addScaledVector(F(b), 0.25).add(V(0, 0.16, 0)), lapK); }
      const m = side === 'Left' ? 1 : -1; const hat = win(t, 89.9, 91.0, 0.3), out = win(t, 90.9, 94.1, 0.6), con = win(t, 94.6, 97.82, 0.5); h0.lerp(b.pos('Head').addScaledVector(L(b), m * 0.30).add(V(0, 0.10, 0.06)), hat); h0.lerp(sh(b, side).addScaledVector(L(b), m * 0.42 * b.arm).addScaledVector(F(b), 0.72 * b.arm).add(V(0, 0.05, 0)), out); return h0.add(V(0.05 * sin(t * 6.5) * con, 0.07 * sin(t * 6.5 + 1.2) * con, 0)); };
    const goal = (b, side, p, w, c) => put(b, { side, p, n: L(b).multiplyScalar(side === 'Left' ? -1 : 1), f: F(b).add(V(0, 0.7, 0)).normalize(), curl: c }, w);
    if (t < 89.8) goal(A[kid], kidSide, hold(A[kid], kidSide).lerp(meet, give), 1 - mj((t - x - 0.25) / 0.45), 0.55 - 0.4 * mj((t - x - 0.15) / 0.2));
    const back = mj((t - x - 0.35) / 0.8); if (t > x - 0.7) goal(A[gran], outer, meet.clone().lerp(own(A[gran], outer), back), mj((t - x + 0.7) / 0.6), 0.55);
    if (kid === 'rafi' && t < 88.9) { const h2 = palmAt(A.rafi, 'Left').addScaledVector(L(A.rafi), -0.035).add(V(0, -0.045, 0)); goal(A.rafi, 'Right', h2, win(t, 80, 89.0, 0.4), 0.5); }
    if (gran === 'mae' && t > 91.2) goal(A.mae, 'Right', palmAt(A.mae, 'Left').addScaledVector(L(A.mae), -0.03).add(V(0, -0.05, 0)), win(t, 91.2, 94.3, 0.5), 0.45);
    const side = got ? outer : kidSide; const p = palmAt(a, side); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).addScaledVector(F(a), 0.18).normalize()); d.quaternion.copy(q); d.position.copy(p).addScaledVector(F(a), 0.02).sub(V(0, 0.07, 0).applyQuaternion(q)); d.updateMatrixWorld(true);
  }
}
// ---- cocoa moustaches (a soft brown arc over the upper lip) and the butterfly of shot 25
let fly = null; const mous = new WeakMap(); const SHOWS = {}; // cocoa moustaches OFF (22 Dec 2026): the arc hid the smiles and read as sad mouths (LOOK.md, shot 41, open)
function extras(t, { A }) {
  for (const [n, W0] of Object.entries(SHOWS)) { const a = A[n]; let m = mous.get(a); const on = W0.some(([x, y]) => t >= x && t < y); if (!m && !on) continue; if (!m) { // built in the face's own frame (x left, y up, z out of the face), on top of the skin above the upper lip; milk foam on dark skin, cocoa on Mae
      const fq = a.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(a.restQ.Head.clone().invert()); const face = new THREE.Matrix4().compose(a.pos('Head'), fq, V(1, 1, 1)); const inv = face.clone().invert(); const box = new THREE.Box3(), v = V(); a.obj.traverse((o) => { if (!o.isMesh || !/mouth_lips/.test(o.name)) return; for (let i = 0; i < o.geometry.attributes.position.count; i++) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).applyMatrix4(inv); box.expandByPoint(v); } });
      const w = (box.max.x - box.min.x) * 0.44; const c = new THREE.CatmullRomCurve3([-1, -0.5, 0, 0.5, 1].map((u) => V(u * w, w * (0.16 - 0.42 * u * u - (u === 0 ? 0.05 : 0)), -0.16 * w * u * u))); m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, w * 0.15, 10), new THREE.MeshStandardMaterial({ color: n === 'mae' ? '#8A5230' : '#F4E4CC', roughness: 0.6 })); m.name = `${n}_cocoa`; m.matrixAutoUpdate = true;
      const M4 = a.b.Head.matrixWorld.clone().invert().multiply(face).multiply(new THREE.Matrix4().makeTranslation((box.min.x + box.max.x) / 2, box.max.y + w * 0.10, box.max.z + w * 0.03)); M4.decompose(m.position, m.quaternion, m.scale); a.b.Head.add(m); mous.set(a, m); } m.visible = on; }
  const on = t >= 90.32 && t < 94.06; if (!fly && on) { fly = new THREE.Group(); fly.name = 'butterfly70'; const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.012, 0.035, 0.045, 0.038, 0.042, 0.012); s.bezierCurveTo(0.040, -0.002, 0.03, -0.004, 0.02, -0.004); s.bezierCurveTo(0.036, -0.014, 0.026, -0.034, 0.012, -0.026); s.bezierCurveTo(0.004, -0.02, 0, -0.01, 0, 0); const g = new THREE.ShapeGeometry(s, 10); const mat = new THREE.MeshStandardMaterial({ color: '#8E7BE8', side: THREE.DoubleSide, roughness: 0.6 }); for (const m of [1, -1]) { const w = new THREE.Mesh(g, mat); w.scale.x = m; w.userData.m = m; fly.add(w); } const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.003, 0.032, 4, 8), new THREE.MeshStandardMaterial({ color: '#3A2E4A' })); fly.add(b); A.mae.holder.parent.add(fly); }
  if (fly) { fly.visible = on; if (on) { const u = mj((t - 90.6) / 2.4); const d = lastFlower; if (d) { const end = V(0, 0.16, 0.02).applyMatrix4(d.matrixWorld); const p = V(7.1, 0.35, -2.7).lerp(end, u); p.x += 0.05 * sin(t * 4) * (1 - u); p.y += 0.04 * sin(t * 6) * (1 - u); fly.position.copy(p); fly.rotation.set(-0.7, -0.5, 0); const f = (0.35 + 0.8 * Math.abs(sin(t * (u > 0.99 ? 3 : 15)))); for (const w of fly.children) if (w.userData.m) w.rotation.y = -w.userData.m * f; } } }
}
let lastFlower = null; export const setFlower = (d) => { lastFlower = d; };
/** the five hidden or shown pieces that only the film shots need: the hill bench */
export function bench70() { const g = new THREE.Group(); g.name = 'hill_bench'; const wood = new THREE.MeshStandardMaterial({ color: '#B98A5C', roughness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: '#8E6845', roughness: 0.85 }); const add = (w, h, d, x, y, z, m = wood, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 2, 1, 1), m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; o.name = 'bench'; g.add(o); }; for (let i = 0; i < 3; i++) add(1.42, 0.028, 0.105, 0, SEAT - 0.014, -0.115 + i * 0.118); for (let i = 0; i < 3; i++) add(1.42, 0.085, 0.024, 0, SEAT + 0.13 + i * 0.115, -0.20 - i * 0.012, wood, -0.1); for (const x of [-0.62, 0.62]) { add(0.055, SEAT, 0.05, x, SEAT / 2 - 0.02, 0.1, dark); add(0.055, SEAT + 0.46, 0.05, x, (SEAT + 0.46) / 2 - 0.02, -0.215, dark); add(0.055, 0.04, 0.34, x, SEAT + 0.13, -0.05, dark); add(0.05, 0.14, 0.05, x, SEAT + 0.06, 0.1, dark); } g.position.set(5.8, 0, -3.4); return g; }

/** named resting hands of a moment: [who, from, habit] (v2); without an entry the person's own habits run */
export function handScript(n, t) { let c = null, p = null; for (const [w, a, name, z = 1e9] of HANDS) if (w === n && t >= a && t < z) { p = c; c = [name, a]; } return c ? [c[0], c[1], p?.[0]] : null; }
