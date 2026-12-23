// Episode 71: the performance of the 45 shots around the approved sample shots (PLAN.md section 5). The approved shots keep their own scenes, walks and jobs (Deck71Lab.js, Deck71Hands.js); this score plays between them.
import * as THREE from 'three';
import { bellHands, clapAt, cheer, holdBell, openArms, cupMouth, cupEar, pointTo, belly, warmPalms, rubPalms, beckon, tell, waveHand, waveWide, holdHead, handOn, catchFlake, twoSides, SIDES } from './motion/v2/skills/holly71.js';
import { BENCH, STOOL } from './Deck71Layout.js';

const { PI, sin, cos, abs, max, min, ceil } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const span = (t, a, b) => mj((t - a) / (b - a)); const pulse = (t, a, b, e = 0.25) => span(t, a, a + e) * (1 - span(t, b - e, b));
/** the approved sample shots: never changed by this file */
export const APPROVED = [[-9, 2.6], [8.28, 13.5], [65.62, 68], [90, 92.52], [94, 100.44], [112, 113.82], [117.84, 122.38], [130.9, 135.56]];
export const approved = (t) => APPROVED.some(([a, b]) => t >= a && t < b);
export const CUTS = [2.6, 5.4, 8.28, 10.9, 13.5, 15.5, 17.44, 19.8, 21.96, 24.2, 26.3, 28.7, 30.7, 32.6, 35.12, 37.5, 39.5, 41.6, 44.22, 46.6, 50.6, 54.5, 56.6, 58.4, 61.7, 65.62, 68, 70.16, 72.4, 74.46, 78.84, 81.2, 83.44, 85.9, 87.66, 90, 92.52, 94, 100.44, 103, 105.04, 107, 109.26, 110.5, 112, 113.82, 115.9, 117.84, 122.38, 126.78, 129, 130.9, 135.56];

const st = (x, z, h, o = {}) => ({ kind: 'stand', at: [x, z], h, ...o });
const kn = (x, z, h, o = {}) => ({ kind: 'kneel', at: [x, z], h, ...o });
const bench = (t, o = {}) => ({ kind: 'sit', at: [BENCH.x, BENCH.z], h: BENCH.h, seat: BENCH.top, s: 1, clip: 'sit_stool_idle', t, ...o, lean: (o.lean || 0) - 22 });
const sway = (t, deg, ph = 0) => deg * sin(2 * PI * (t + ph) / 1.1);
const hop = (t, at, amp, d = 0.4) => { let y = 0; for (const a of [].concat(at)) { const u = (t - a) / d; if (u > 0 && u < 1) y = max(y, amp * sin(PI * u)); } return y; };
/** turn on the spot in small hops: the heading changes only while the feet are off the floor */
const tn = (t, a, h0, h1, amp = 0.03, per = 48) => { const d = h1 - h0, n = max(1, ceil(abs(d) / per)); let h = h0, lift = 0; for (let i = 0; i < n; i++) { const u = (t - a - i * 0.33) / 0.30; h += d / n * mj(u); if (u > 0 && u < 1) lift = max(lift, amp * sin(PI * u)); } return { h, lift }; };
const turned = (t, x, z, a, h0, h1, o = {}, amp) => { const q = tn(t, a, h0, h1, amp); return st(x, z, q.h, { t, ...o, lift: max(q.lift, o.lift || 0) }); };
const S = (a, f) => ({ a, f }); const W = (a, start, to, arrive) => ({ a, start, to, arrive }); const A = (a, start, events) => ({ a, start, events });
const every = (a, b, d) => { const r = []; for (let t = a; t < b; t += d) r.push(t); return r; };

export const SCORE = {
  wren: [
    W(2.6, [-0.45, -5.75, -70], [[-1.4, -5.35], [-2.25, -5.25]], 5.5), W(5.4, [-2.95, -5.5, -115], [[-3.72, -5.98]], 6.75), S(6.7, (t) => turned(t, -3.72, -5.98, 6.75, -122, 14, { lean: 3 * pulse(t, 7.5, 8.1) })),
    S(13.5, (t) => st(-2.95, -5.5, 4, { t, sway: sway(t, 3), lift: hop(t, 16.74, 0.05) })),
    W(17.44, [-1.98, -5.55, 90], [[-1.2, -5.62]], 19.6),
    W(21.96, [-0.05, -5.3, 80], [[0.75, -5.15], [1.2, -4.94]], 23.6), S(23.55, (t) => turned(t, 1.2, -4.94, 23.6, 63, 0, { sway: sway(t, 3) * (1 - pulse(t, 25.6, 27.6)), lean: 13 * pulse(t, 25.9, 26.75, 0.35), lift: hop(t, [27.35, 34.82], 0.04) })),
    W(32.6, [1.95, -5.66, -95], [[1.0, -5.9]], 35.1),
    S(35.12, (t) => st(1.0, -5.95, 12 + 14 * span(t, 37.2, 37.7) - 14 * span(t, 39.2, 39.6), { t, sway: sway(t, 2.6), lift: hop(t, [43.65, 44.0], 0.06) })),
    W(46.6, [0.95, -5.8, -90], [[-0.2, -5.6], [-1.15, -5.35]], 50.2), S(50.15, (t) => st(-1.15, -5.35, -75 + 15 * span(t, 50.2, 50.9), { t, lean: 5 * pulse(t, 51, 54.4, 0.8) - 4 * pulse(t, 54.9, 56.4) })),
    S(54.5, (t) => st(-1.2, -5.4, -72, { t, lean: 5 - 6 * pulse(t, 54.9, 56.4) })), S(56.6, (t) => st(-1.15, -5.35, -22, { t, sway: sway(t, 2) })), S(58.4, (t) => st(1.3, -4.6, -50, { t })),
    S(61.7, (t) => st(-3.0, -5.2, 8, { t, sway: sway(t, 3), lift: hop(t, 65.08, 0.05) })),
    S(68.0, (t) => st(-3.55, -5.22, 24 - 10 * span(t, 69.6, 70.2), { t, sway: sway(t, 2.4), lift: hop(t, 73.88, 0.05) })),
    W(75.1, [-3.55, -5.22, 14], [[-3.2, -4.2], [-3.1, -3.0]], 78.8),
    A(78.84, [-3.1, -3.0, 4], [{ act: 0.02, clip: 'r60_sidestep_L', dur: 0.95, blend: 0.2 }, { act: 0.97, clip: 'r60_twirl_L', rate: 1.55, blend: 0.45 }]),
    S(81.2, (t) => st(-1.05, -3.3, -70, { t, sway: sway(t, 3) })), S(83.44, (t) => kn(-1.64, -4.0, t < 85.9 ? 52 : 88 - 36 * span(t, 88.35, 89.2), { t, k: span(t, 83.5, 84.4), lean: (t < 85.9 ? 0 : 1) * 27 * (1 - span(t, 88.3, 89.0)) })),
    W(92.52, [-1.8, -4.78, -105], [[-2.6, -5.0]], 93.95),
    W(100.44, [-1.5, -4.95, 90], [[-0.1, -5.1]], 102.95), S(103, (t) => st(0.76, -6.15, 22, { t, sway: sway(t, 2) })),
    W(105.04, [0.84, -5.4, 180], [[0.84, -6.04]], 106.4), S(106.35, (t) => st(0.84, -6.04, 184, { t, sway: sway(t, 2.6), lift: hop(t, 108.58, 0.05) })),
    W(109.26, [0.98, -7.62, 165], [[1.28, -8.02]], 110.5), S(110.5, (t) => turned(t, 1.52, -7.62, 110.5, 137, 186)),
    S(113.82, (t) => st(1.52, -7.62, 190, { t, sway: sway(t, 3), lift: hop(t, 115.2, 0.03) })),
    W(115.9, [0.90, -8.3, 180], [[0.90, -8.95]], 117.8),
    S(122.38, (t) => st(0.85, -10.8, 184, { t, sway: sway(t, 3.2) * (1 - pulse(t, 126.6, 130.6)) - 5 * pulse(t, 126.9, 130.4, 0.5) * (0.8 + 0.2 * sin(t * 7)), lift: hop(t, [126.52], 0.05) })),
    S(135.56, (t) => st(0.85, -10.8, 184, { t, sway: sway(t, 2.2) })),
  ],
  otto: [
    W(2.6, [0.66, -7.2, -20], [[0.3, -6.35], [-0.4, -5.95]], 5.5), W(5.4, [-0.3, -5.92, -98], [[-0.74, -5.98]], 6.3), S(6.25, (t) => turned(t, -0.74, -5.98, 6.4, -98, -14, { lean: 3 * pulse(t, 7.5, 8.1) })),
    S(13.5, (t) => st(-0.85, -5.5, -4, { t, sway: sway(t, 3.2, 0.05), lift: hop(t, 16.76, 0.06) })),
    S(17.44, (t) => st(-0.6, -5.4, -24, { t, lean: -5 * pulse(t, 17.7, 19.7, 0.4) + 3 * sin(t * 17) * pulse(t, 17.9, 19.6, 0.4), lift: hop(t, every(18, 19.4, 0.44), 0.016) })),
    W(21.96, [0.8, -5.35, 90], [[1.5, -5.25], [2.0, -4.88]], 23.85), S(23.8, (t) => turned(t, 2.0, -4.88, 23.85, 57, -4, { sway: sway(t, 3, 0.05) * (1 - pulse(t, 27.0, 28.9)), lean: 22 * pulse(t, 27.15, 28.05, 0.35), lift: hop(t, 28.65, 0.05) })),
    W(32.6, [2.75, -5.52, -95], [[1.95, -5.9]], 35.1),
    S(35.12, (t) => st(2.12, -6.0, -14, { t, sway: sway(t, 2.6, 0.05), lift: hop(t, [43.7, 44.06], 0.07) })),
    W(46.6, [1.75, -5.65, -90], [[0.5, -5.45], [-0.5, -5.3]], 50.4), S(50.35, (t) => st(-0.5, -5.3, -80 + 20 * span(t, 50.4, 51), { t, lean: 6 * pulse(t, 51, 54.4, 0.8) - 5 * pulse(t, 54.95, 56.4) })),
    S(54.5, (t) => st(-1.05, -6.05, -62, { t, lean: 5 - 6 * pulse(t, 54.95, 56.4) })), S(56.6, (t) => st(-0.5, -5.3, -30, { t, sway: sway(t, 2) })), S(58.4, (t) => st(1.9, -4.8, -50, { t })), S(61.7, (t) => st(-0.7, -5.2, -8, { t, sway: sway(t, 3.2, 0.05), lift: hop(t, 65.1, 0.06) })),
    W(68.0, [-1.3, -5.0, -88], [[-2.5, -4.95]], 69.75), S(69.7, (t) => turned(t, -2.5, -4.95, 69.75, -88, 6, { sway: sway(t, 3, 0.05) * span(t, 70.8, 71.2), lift: hop(t, 73.9, 0.06) })),
    W(76.0, [-2.5, -4.95, 8], [[-2.3, -3.9], [-2.2, -2.95]], 78.9),
    A(78.84, [-2.2, -2.95, 2], [{ act: 0.02, clip: 'r60_sidestep_L', dur: 0.95, blend: 0.2 }, { act: 0.97, clip: 'r60_hop_happy', dur: 3.6, blend: 0.25 }]),
    S(81.2, (t) => st(-0.55, -4.2, -75, { t, sway: sway(t, 3, 0.05) })), W(83.44, [-0.98, -5.4, 0], [[-1.1, -4.68]], 84.7), S(84.65, (t) => turned(t, -1.1, -4.68, 84.7, -9, 4, { dipF: 0.14 * pulse(t, 85.1, 87.7, 0.6), lean: 24 * span(t, 85.1, 85.8) - 18 * span(t, 87.5, 88.2) + 2 * span(t, 89.6, 90), lift: hop(t, 87.3, 0.04) })),
    W(92.52, [0.2, -4.9, -95], [[-0.4, -5.0]], 93.9),
    W(100.44, [-0.25, -5.1, 90], [[1.1, -5.3]], 102.95), S(103, (t) => st(-0.24, -5.5, 34, { t, sway: sway(t, 2.4, 0.05) })),
    W(105.04, [-0.09, -5.45, 180], [[-0.09, -6.06]], 106.3), S(106.25, (t) => st(-0.09, -6.06, 176, { t, sway: sway(t, 2.8, 0.05), lift: hop(t, 108.6, 0.06) })),
    W(109.26, [-0.06, -7.76, 200], [[-0.54, -7.96]], 110.5), S(110.5, (t) => turned(t, -0.62, -7.62, 110.5, 225, 174)),
    S(113.82, (t) => st(-0.62, -7.62, 172, { t, sway: sway(t, 3.2, 0.05), lift: hop(t, [114.7, 115.2], 0.05) })), W(115.9, [1.42, -8.05, 180], [[1.40, -8.75]], 117.8),
    S(122.38, (t) => st(1.62, -10.8, 190, { t, sway: sway(t, 3.4, 0.05) * (1 - pulse(t, 126.6, 130.6)) - 5 * pulse(t, 126.95, 130.4, 0.5), lift: hop(t, [126.55], 0.06) + hop(t, every(123.9, 125.3, 0.44), 0.018) })),
    S(135.56, (t) => st(1.62, -10.8, 190, { t, sway: sway(t, 2.4, 0.05) })),
  ],
  posy: [
    W(2.6, [0.12, -6.35, -50], [[-0.7, -5.55], [-1.45, -5.15]], 5.5), S(5.4, (t) => turned(t, -1.72, -4.95, 5.6, -60, 0, { lift: hop(t, [7.05, 7.55, 8.0], 0.03) })),
    S(13.5, (t) => st(-1.9, -5.0, -6, { t, sway: sway(t, 3.4, 0.2), lift: hop(t, [15.4, 16.1, 16.85], 0.035) })),
    S(17.44, (t) => st(-2.44, -4.86, -66, { t, dipF: 0.30 * span(t, 17.5, 18.1), lean: 8 * span(t, 17.5, 18.1) })),
    W(21.96, [-0.55, -5.0, 85], [[0.4, -4.81]], 24.0), S(23.95, (t) => turned(t, 0.4, -4.81, 24.0, 83, 0, { sway: sway(t, 3.2, 0.2) * (1 - pulse(t, 28.4, 30.2)), lean: 30 * pulse(t, 28.35, 29.3, 0.35), lift: hop(t, [30.0, 30.4], 0.045) })),
    W(32.6, [0.75, -5.66, -95], [[-0.1, -6.02], [-0.34, -6.24]], 35.1),
    S(35.12, (t) => st(-0.34, -6.24, 0, { t, sway: sway(t, 2.8, 0.2) * (1 - pulse(t, 41.2, 43.1)), dipF: 0.22 * pulse(t, 41.9, 43.0, 0.35), side: 0, lift: hop(t, [43.6, 43.95], 0.05) })),
    W(46.6, [-0.3, -6.1, -25], [[-0.75, -5.45], [-1.65, -4.95]], 50.2), S(50.15, (t) => st(-1.65, -4.95, -70 + 8 * span(t, 50.2, 50.9), { t, dipF: 0.05 * pulse(t, 51, 54.4, 0.6), lift: hop(t, 55.0, 0.03) })),
    S(54.5, (t) => st(-1.35, -4.75, -76, { t, lift: hop(t, 55.0, 0.03) })), S(56.6, (t) => st(-1.65, -4.95, -30, { t, sway: sway(t, 2.4, 0.2) })), S(58.4, (t) => st(-1.0, -5.3, -48, { t, lean: 5, sway: sway(t, 1.2) })), S(61.7, (t) => st(-1.6, -5.05, -2, { t, sway: sway(t, 3.4, 0.2), lift: hop(t, [63.4, 64.0, 65.15], 0.035) })),
    W(68.0, [-0.75, -4.68, -90], [[-1.75, -4.62]], 69.8), S(69.75, (t) => turned(t, -1.75, -4.62, 69.8, -88, 5, { sway: sway(t, 3.4, 0.2) * span(t, 70.8, 71.2), lift: hop(t, [72.4, 73.95], 0.035) })),
    W(75.5, [-1.75, -4.62, 5], [[-1.88, -3.8], [-1.25, -2.9]], 78.85),
    S(78.84, (t) => st(-1.25, -2.9, -6, { t, sway: sway(t, 5, 0.2), dipF: 0.04, lift: hop(t, every(79.0, 83.2, 0.55), 0.04, 0.36) })),
    S(81.2, (t) => st(-0.75, -2.7, -70, { t, sway: sway(t, 3, 0.2) })), S(83.44, (t) => ({ kind: 'sit', at: [-0.52, -3.9], h: -70, t, s: span(t, 83.55, 84.5) * (1 - span(t, 87.95, 88.9)), side: 2 * sin(t * 2.4) })),
    W(92.52, [-1.0, -4.82, -100], [[-1.5, -4.9]], 93.85),
    W(100.44, [-2.0, -4.9, 90], [[-1.0, -4.95]], 102.95), S(103, (t) => st(0.52, -5.5, 28, { t, sway: sway(t, 3, 0.2), lift: hop(t, [103.5, 104.05], 0.035) })),
    W(105.04, [0.38, -5.75, 180], [[0.38, -6.52]], 106.6), S(106.55, (t) => st(0.38, -6.52, 180, { t, sway: sway(t, 3, 0.2), lift: hop(t, [107.7, 108.2, 108.65], 0.035) })),
    W(109.26, [0.45, -7.95, 180], [[0.45, -8.5]], 110.5), S(110.5, (t) => st(0.45, -7.66, 180, { t })),
    S(113.82, (t) => st(0.45, -7.66, 180, { t, sway: sway(t, 3, 0.2), })), W(113.86, [0.45, -7.66, 180], [[0.76, -8.36]], 115.0), S(114.95, (t) => st(0.76, -8.36, 182, { t, sway: sway(t, 3, 0.2) })), W(115.9, [0.34, -8.3, 180], [[0.34, -9.0]], 117.8),
    S(122.38, (t) => st(-0.2, -10.86, 177, { t, sway: sway(t, 3, 0.15) * (1 - pulse(t, 126.6, 130.6)) - 4 * pulse(t, 127, 130.4, 0.5), lift: hop(t, [123.8, 124.3, 125.8, 126.55], 0.035) + hop(t, [129.3, 129.8], 0.045) })),
    S(135.56, (t) => st(-0.2, -10.86, 177, { t, sway: sway(t, 2.8, 0.15), lift: hop(t, [138.45, 138.95], 0.03) })),
  ],
  gus: [
    S(2.6, (t) => bench(t, { lean: 2 + 3 * pulse(t, 3, 5.2, 0.5) })), S(13.5, (t) => bench(t, { lean: 3 * pulse(t, 19.9, 20.8, 0.4) - 3 * pulse(t, 21.4, 22.6) + sin(t * 15) * pulse(t, 21.5, 22.3), side: -12 * pulse(t, 20.0, 20.9, 0.35) })),
    W(46.6, [-4.0, -4.0, 130], [[-3.4, -4.8], [-3.16, -5.76]], 49.7), S(49.65, (t) => (t < 50.35 ? turned(t, -3.16, -5.76, 49.7, 168, 112, {}, 0.012) : kn(-3.16, -5.76, 112, { t, k: span(t, 50.35, 51.1), lean: 6 + 5 * [51.3, 52.4, 53.5].reduce((m, a) => max(m, pulse(t, a - 0.15, a + 0.45, 0.2)), 0) }))),
    S(58.4, (t) => bench(t, { lean: 3 })), S(68, (t) => bench(t, { lean: 3 + 2 * sin(2 * PI * t / 2.2), side: 1.5 * sin(2 * PI * t / 2.2 + 1) })), S(81.2, (t) => bench(t, { lean: 3 + 3 * sin(2 * PI * t / 1.1), side: 3 * sin(2 * PI * t / 1.1 + 1) })),
    W(105.04, [-0.6, -4.75, 95], [[0.3, -4.8], [0.45, -5.4]], 107.9), S(107.85, (t) => st(0.45, -5.4, 180, { t, sway: sway(t, 2) })),
    W(109.26, [0.45, -5.95, 180], [[0.45, -6.5]], 110.6), S(110.5, (t) => st(0.45, -6.92, 180, { t })),
    S(113.82, (t) => st(0.45, -6.92, 180, { t, sway: sway(t, 1.5) })), W(114.02, [0.45, -6.92, 180], [[0.40, -7.4], [0.10, -8.22]], 115.88), S(115.86, (t) => st(0.10, -8.22, 184, { t })), W(115.9, [-0.27, -8.3, 180], [[-0.27, -9.0]], 117.8),
    S(122.38, (t) => st(-0.88, -10.8, 172, { t, sway: sway(t, 2.2, 0.1) * (1 - pulse(t, 126.6, 130.6)) - 3.5 * pulse(t, 127, 130.4, 0.6), lean: 3 * pulse(t, 123.6, 125.4, 0.5) })), S(135.56, (t) => st(-0.88, -10.8, 172, { t, sway: sway(t, 1.6, 0.1) })),
  ],
};

// ------------------------------------------------------------------ the puppy: [from, to, start [x, z, deg], legs, faces]
export const DOG2 = [
  [2.6, 5.4, [1.2, -5.05, -90], [[2.6, 4.7, [[-0.3, -4.98], [-0.98, -4.42]]]], []], [5.4, 21.96, [-2.72, -4.75, 12], [], []],
  [21.96, 32.6, [-1.5, -4.8, 80], [[21.96, 23.7, [[-0.38, -4.35]]]], [[23.7, 38]]], [32.6, 44.22, [1.2, -5.1, -90], [[32.6, 34.2, [[0.4, -5.1]]], [42.9, 44.4, [[1.2, -5.0], [2.4, -5.3]]]], [[34.2, 8]]],
  [44.22, 46.6, [2.45, -6.74, 78], [], []], [46.6, 58.4, [0.6, -4.95, -95], [[46.6, 50.2, [[-1.0, -4.5], [-2.55, -4.5]]]], [[50.2, 160]]], [58.4, 61.7, [-1.75, -4.8, -150], [], []], [61.7, 65.62, [-2.3, -4.3, 8], [], []], [65.62, 83.44, [-3.75, -3.45, 50], [], []], [83.44, 90, [-2.25, -3.45, 42], [], []], [90, 92.52, [-0.32, -3.45, -28], [], []],
  [92.52, 100.44, [-1.05, -3.5, -90], [[92.52, 93.65, [[-1.6, -3.5], [-2.06, -4.05]]]], [[93.6, 5]]], [100.44, 103, [-1.4, -4.4, 90], [[100.44, 102.9, [[1.2, -4.2]]]], []], [103, 105.04, [2.45, -6.74, 78], [], []], [105.04, 113.82, [-0.1, -8.35, 178], [], []],
  [113.82, 115.9, [-0.1, -8.35, 178], [[114.0, 115.8, [[-0.75, -9.3], [0.30, -9.75]]]], []],
];
const SITS = [[5.4, 17.3], [23.9, 31.0], [32.35, 32.6], [34.6, 42.7], [44.22, 46.6, 1], [50.5, 58.4], [65.62, 81.3, 1], [83.44, 92.52, 1], [93.65, 100.44], [103, 105.04, 1], [105.04, 113.9, 1], [121.8, 122.7], [126.0, 129.2], [130.35, 160]];
/** extra puppy cues at t; `at` = is he on the window seat */
export function dogCue(t) {
  let sit = 0; for (const [a, b, now] of SITS) if (t >= a - 0.01 && t < b + 0.35) sit = max(sit, (now ? 1 : span(t, a, a + 0.45)) * (1 - (b > 159 ? 0 : span(t, b, b + 0.35)))); if (CUTS.includes(t)) void 0;
  const howl = max(pulse(t, 39.8, 41.4, 0.25), pulse(t, 72.5, 74.3, 0.25));
  return { sit, lie: t >= 58.4 && t < 65.62 ? 1 : 0, howl, seat: (t >= 44.22 && t < 46.6) || (t >= 103 && t < 105.04), sniff: max(pulse(t, 4.6, 5.6, 0.2), pulse(t, 23.7, 24.6, 0.2)), bow: pulse(t, 17.44, 18.05, 0.2) * 0.8, spin: 2 * PI * (span(t, 31.2, 32.3) - (t >= 32.6 ? 1 : 0) + span(t, 81.6, 82.8) - (t >= 83.44 ? 1 : 0)),
    roll: pulse(t, 123.2, 125.3, 0.65), shake: pulse(t, 125.3, 126.0, 0.15), hop: 0.05 * max(0, sin((t - 114) * PI * 2.6)) * pulse(t, 114, 115.8, 0.2) + 0.24 * hop(t, [129.55, 130.02], 1, 0.42) + 0.03 * max(0, sin((t - 43.6) * PI * 3)) * pulse(t, 43.6, 44.2, 0.1), bound: max(pulse(t, 114, 115.9), pulse(t, 92.6, 93.6), pulse(t, 100.5, 102.8)), tilt: pulse(t, 15.6, 16.4, 0.2) - pulse(t, 16.4, 17.3, 0.2) + pulse(t, 28.9, 30.4, 0.25) };
}

// ------------------------------------------------------------------ gaze [time, target for all | { person: target }]
export const GAZE2 = [
  [3.6, { gus: 'wren' }], [4.4, { otto: 'camera', posy: 'camera' }], [7.0, { wren: 'otto', otto: 'wren' }], [14.7, { wren: [-1.6, 0.8, -6.1], otto: [-2.6, 0.8, -6.1] }], [15.5, { wren: 'camera', otto: 'camera' }], [16.5, { posy: 'puppy' }],
  [17.44, { wren: 'camera', posy: 'puppy', otto: 'puppy', gus: 'wren' }], [18.8, { otto: 'camera' }], [19.1, { wren: 'puppy' }], [19.85, { gus: { y: 42, p: 26 } }], [20.75, { gus: { y: 14, p: 6 } }], [21.3, { gus: 'camera' }],
  [21.96, { wren: 'puppy', otto: 'puppy', posy: 'puppy' }], [23.6, { wren: { y: 0, p: 20 }, otto: { y: 0, p: 20 }, posy: { y: 0, p: 22 } }], [24.5, 'camera'], [25.4, { posy: { y: 0, p: 24 } }],
  [25.95, { wren: { y: 0, p: 22 }, otto: 'wren', posy: 'wren' }], [26.7, { wren: 'camera' }], [27.3, { otto: { y: 0, p: 22 }, wren: 'otto' }], [28.0, { otto: 'camera' }], [28.5, { posy: { y: 0, p: 24 }, wren: 'posy', otto: 'posy' }], [29.3, { posy: 'camera' }], [30.6, 'camera'],
  [32.6, { wren: 'camera', otto: 'wren', posy: 'camera' }], [34.0, { otto: 'camera' }], [35.1, 'camera'], [36.2, { otto: { y: 12, p: 12 }, posy: 'wren' }], [37.45, { wren: 'book', otto: 'book' }], [38.5, { wren: 'camera' }], [39.4, 'camera'], [40.9, { posy: 'knob' }], [42.55, { wren: { y: 0, p: -26 }, otto: { y: 0, p: -26 }, posy: { y: 0, p: -24 } }], [43.75, 'camera'],
  [46.6, { wren: 'camera', otto: 'gus', posy: 'camera', gus: 'fire' }], [48.4, { wren: 'gus' }], [50.3, { wren: [-2.6, 0.6, -4.6], otto: [-2.4, 0.6, -4.5], posy: [-2.7, 0.55, -4.4], gus: 'fire' }], [51.8, { gus: 'posy' }], [52.2, { gus: 'fire' }], [52.9, { gus: 'posy', otto: 'camera' }], [53.3, { gus: 'fire', otto: [-2.4, 0.6, -4.5] }], [54.5, { wren: [-2.9, 0.55, -5.4], otto: [-2.9, 0.55, -5.4], posy: [-2.9, 0.5, -5.1] }], [56.55, { wren: 'camera', gus: 'wren', posy: 'camera' }], [57.5, { wren: 'fire', posy: 'fire' }], [58.4, { posy: [-2.7, 0.5, -5.0] }], [60.0, { posy: 'camera' }], [61.6, 'camera'],
  [68.0, { otto: 'gus', posy: 'gus', wren: 'camera', gus: { y: -14, p: 13 } }], [68.9, { gus: 'posy' }], [69.7, { otto: 'camera', posy: 'camera' }],
  [74.46, { wren: 'camera', otto: 'wren', posy: 'wren', gus: 'wren' }], [75.6, { wren: 'otto' }], [76.4, { wren: 'camera' }], [77.4, { otto: 'camera', posy: 'camera' }], [78.84, 'camera'], [81.2, { gus: [-2.0, 0.9, -2.8] }],
  [83.44, { wren: 'camera', otto: 'chest', posy: 'chest', gus: 'posy' }], [85.7, { otto: 'chest', posy: 'chest', wren: [-0.7, 0.5, -2.6] }], [87.7, { otto: 'bell', posy: 'bell' }], [88.3, { wren: 'bell' }], [88.9, { wren: 'camera' }],
  [92.6, { wren: 'clock', otto: 'clock', posy: 'clock' }], [93.2, { wren: 'camera', otto: 'camera', posy: 'camera' }], [100.44, { wren: 'camera', otto: 'window', posy: 'window', gus: 'wren' }], [101.5, { wren: 'window' }], [102.2, { wren: 'camera', posy: 'camera', otto: 'camera' }], [102.95, { wren: 'camera', otto: 'camera', posy: 'camera' }], [103.35, { wren: { y: 36, p: 6 }, posy: { y: 30, p: 0 } }], [104.0, { wren: 'camera', posy: 'camera', otto: { y: 28, p: 2 } }], [104.5, { otto: 'camera' }], [105.04, 'camera'], [115.9, { gus: 'posy', posy: { y: 0, p: 26 }, wren: 'camera', otto: 'camera' }], [116.7, { posy: 'gus' }], 
  [122.4, 'camera'], [123.5, 'puppy'], [124.7, { wren: 'camera', posy: 'camera' }], [125.4, 'camera'], [128.9, { wren: { y: 0, p: -18 }, otto: { y: 0, p: -22 }, posy: { y: 0, p: -22 }, gus: { y: 0, p: -14 } }], [130.2, 'camera'],
  [135.6, 'camera'],
];

// ------------------------------------------------------------------ hands: [from, to, ease in, ease out, fn(ctx, t)]; H = helpers from Deck71Hands.js (beats, links, bell path)
export function jobs2(H) {
  const bell = (a, b, o = {}) => [a, b, 0.3, 0.3, ({ A }, t) => bellHands(A, t, { beats: H.beatsAt(t), ...o })]; const claps = (a, b, at) => [a, b, 0.22, 0.22, ({ A }, t) => clapAt(A, t, { at })]; const g = (a, b, fn, i = 0.35, o = 0.35) => [a, b, i, o, (c, t) => fn(c.A, t, c)]; const up = (a, b, t0) => [a, b, 0.22, 0.3, ({ A }, t) => cheer(A, t, { t0 })];
  const don = (n, T) => [T - 0.5, T + 0.95, 0.42, 0.25, ({ A, P }, t) => { const q = P.hatAt(n, t); if (n === 'gus' && t < T + 0.3) { const k = span(t, T, T + 0.3); return [{ side: 'Left', p: q.p.clone().add(V(0, 0.17 * (1 - k) + 0.02, 0)).addScaledVector(A.dir(1, 0, 0), k * q.s * 0.97), n: V(0, -(1 - k), 0).addScaledVector(A.dir(1, 0, 0), -0.05 - k).normalize(), f: A.dir(0, 0.3 * k, 1), curl: 0.4 }]; } return twoSides(A, q.held ? q.p.clone().add(V(0, 0.02, 0)) : q.h2.clone().add(V(0, 0.02, 0)), q.s * 0.97); }];
  const cheeks = (A) => SIDES.map(([side, m]) => ({ side, p: A.pos('Head').add(V(0, 0.045 * A.height, 0)).addScaledVector(A.dir(1, 0, 0), m * A.height * 0.155).addScaledVector(A.dir(0, 0, 1), A.height * 0.07), n: A.dir(-m, 0, 0), f: V(0, 1, 0).addScaledVector(A.dir(0, 0, 1), 0.2).normalize(), curl: 0.15 }));
  const lidHand = (A, t) => { const a = 1.75 * span(t, 86.5, 87.3); return [{ side: 'Left', p: V(STOOL.x + 0.15 - 0.30 * cos(a) - 0.012, STOOL.top + 0.126 + 0.30 * sin(a) - 0.01, STOOL.z + 0.055), n: V(0.75, 0.65, 0).normalize(), f: V(0.35, 0.4, -0.8).normalize(), curl: 0.3 }]; };
  const bellows = (A, t, { P }) => P.bellowsHands(t);
  return {
    wren: [
      H.carry(5.4, 7.0, 0.54), bell(13.4, 15.7), claps(15.55, 17.3, [15.58, 16.02, 16.74]), g(17.9, 19.8, (A, t) => tell(A, t, 'Left')),
      bell(24.0, 25.8), don('wren', 26.4), g(27.5, 28.7, openArms, 0.25), g(29.6, 30.7, (A, t) => clapAt(A, t, { at: [30.0, 30.4] })), bell(30.6, 32.6),
      g(35.1, 37.4, (A) => cupMouth(A, 'Right')), g(37.45, 39.3, (A, t, c) => pointTo(A, 'Left', c.resolve('book')), 0.3), bell(39.4, 41.7), up(43.4, 44.5, 43.6), g(46.9, 50.0, rubPalms), g(50.6, 54.3, (A) => SIDES.map(([side, m]) => ({ side, p: A.pos('Neck').addScaledVector(A.dir(0, 0, 1), A.height * 0.17).add(V(0, -A.height * 0.05, 0)).addScaledVector(A.dir(1, 0, 0), m * 0.012), n: A.dir(-m, 0, 0), f: A.dir(0, 1, 0.5), curl: 0.3 }))), g(54.45, 56.6, cheeks, 0.3), g(56.7, 58.6, (A, t, c) => pointTo(A, 'Right', c.resolve('fire')), 0.3), bell(61.6, 65.3),
      g(68.0, 69.9, (A, t) => tell(A, t, 'Left')), bell(70.1, 72.3), claps(72.2, 74.4, [72.36, 72.8, 73.34, 73.88]), g(74.4, 77.6, (A, t) => beckon(A, t, 'Right')), g(84.0, 86.1, (A, t) => tell(A, t, 'Right')), g(85.95, 87.15, lidHand, 0.45, 0.35), [87.35, 90.0, 0.55, 0.01, H.liftBell],
      g(101.2, 103, (A, t) => waveHand(A, t, 'Right')), g(102.95, 104.9, (A, t, c) => pointTo(A, 'Left', c.resolve('card')).map((q) => ({ ...q, n: A.dir(0, 0.75, 0.6).normalize(), curl: 0.08 })), 0.3), bell(106.2, 108.0), claps(107.9, 109.2, [107.98, 108.3, 108.58]), g(109.5, 111.9, openArms, 0.4, 0.4), bell(113.8, 115.6), g(115.9, 117.8, (A, t) => waveHand(A, t, 'Left')),
      bell(122.3, 125.2), claps(125.1, 126.8, [125.32, 125.98, 126.52]), g(126.6, 130.7, (A) => holdHead(A, 'Right', 0.2), 0.35, 0.3), g(126.6, 129.1, (A) => holdHead(A, 'Left', 0.2), 0.35, 0.35), g(129.0, 130.6, (A, t) => catchFlake(A, t, 'Left')), g(135.9, 141, (A, t) => waveWide(A, t, 'Left'), 0.4),
    ],
    otto: [
      H.carry(5.4, 7.0, 0.50), bell(13.4, 15.7, { late: 0.05 }), claps(15.55, 17.3, [15.6, 16.04, 16.76]), g(17.6, 19.9, belly), bell(24.0, 25.8, { late: 0.05 }), don('otto', 27.7), g(29.6, 30.7, (A, t) => clapAt(A, t, { at: [30.04, 30.44] })), bell(30.6, 32.6, { late: 0.05 }),
      bell(39.4, 41.7, { late: 0.05 }), up(43.4, 44.5, 43.65), g(46.9, 50.1, rubPalms), g(54.5, 56.6, cheeks, 0.3), g(56.8, 58.4, warmPalms), bell(61.6, 65.3, { late: 0.05 }), g(68.9, 70.2, (A) => cupEar(A, 'Left')), bell(70.3, 72.3, { late: 0.05 }), claps(72.2, 74.4, [72.4, 72.84, 73.38, 73.92]),
      g(85.2, 87.4, (A) => SIDES.map(([side, m]) => ({ side, p: A.pos(`${side}Leg`).addScaledVector(A.dir(0, 0, 1), A.height * 0.075).add(V(0, A.height * 0.07, 0)), n: A.dir(0, -0.5, -0.8), f: A.dir(-m * 0.3, -0.7, 0.4), curl: 0.3 }))), bell(87.8, 89.8, { late: 0.05 }),
      g(100.7, 102.9, (A, t) => waveHand(A, t, 'Right')), bell(106.2, 108.0, { late: 0.05 }), claps(107.9, 109.2, [108.0, 108.32, 108.62]), g(109.8, 111.8, openArms), bell(113.9, 115.7, { late: 0.05 }),
      bell(122.3, 124.6, { late: 0.05 }), g(124.6, 126.0, (A, t, c) => pointTo(A, 'Right', c.resolve('puppy')), 0.3), g(127.0, 128.9, openArms), g(128.8, 130.7, (A, t) => [...catchFlake(A, t, 'Left'), ...catchFlake(A, t + 0.4, 'Right')], 0.35, 0.3), g(135.9, 141, (A, t) => waveHand(A, t, 'Left', 1.7), 0.4),
    ],
    posy: [
      claps(6.0, 8.3, [6.5, 7.05, 7.55, 8.0]), bell(13.6, 15.5, { late: 0.12 }), claps(15.4, 17.2, [15.7, 16.15, 16.9]),
      g(17.7, 19.8, (A, t, c) => { const q = c.pup(t); return [{ side: 'Right', p: q.p.addScaledVector(q.f, 0.05 * sin(t * 4.2)), n: V(0, -1, 0), f: A.dir(0, -0.25, 1), curl: 0.16 }]; }),
      bell(24.3, 26.0, { late: 0.12 }), don('posy', 28.9), bell(30.7, 32.6, { late: 0.12 }), claps(38.0, 39.4, [38.3, 38.9]), bell(39.6, 41.0, { late: 0.12 }), g(41.3, 42.95, (A, t, c) => { const k = c.resolve('knob'); return [{ side: 'Right', p: k.add(V(0.018, 0.045, 0.012)), n: V(-0.35, -0.9, -0.2).normalize(), f: V(-0.8, -0.1, -0.35).normalize(), curl: 0.55 }]; }), up(43.35, 44.5, 43.6),
      g(47.4, 49.9, rubPalms), g(54.5, 56.6, cheeks, 0.3), g(58.3, 61.6, warmPalms), bell(61.8, 63.4, { late: 0.12 }), claps(63.3, 65.4, [63.5, 64.05, 64.6, 65.15]), bell(70.4, 72.3, { late: 0.12 }), claps(72.2, 74.4, [72.45, 72.9, 73.4, 73.95]), claps(78.9, 83.3, every(79.1, 83.1, 0.55)), bell(88.4, 90.0, { late: 0.12 }),
      g(115.45, 117.0, H.bellSide), H.link(115.55, 117.2, 'gus', 'Right', 'posy', 'Left', 0.09, 'posy'),
    ],
    gus: [
      g(2.9, 5.3, openArms, 0.5, 0.5), don('gus', 20.6), g(21.7, 23.0, belly), g(50.55, 54.75, bellows, 0.45, 0.4), g(55.3, 58.4, warmPalms, 0.6), claps(81.2, 83.4, every(81.4, 83.2, 0.55)),
      claps(107.9, 109.2, [108.05, 108.35, 108.65]), g(109.0, 110.5, belly, 0.2, 0.2), g(113.82, 115.55, belly, 0.2, 0.3), H.link(115.55, 117.2, 'gus', 'Right', 'posy', 'Left', 0.09, 'gus'), bell(122.4, 124.9, { amp: 0.75, late: 0.08 }), claps(125.0, 126.8, [125.36, 126.0, 126.55]), g(127.0, 130.6, (A) => holdHead(A, 'Left', 0.165), 0.5, 0.4), g(136.2, 141, (A, t) => waveHand(A, t, 'Right', 1.2), 0.5),
    ],
  };
}
