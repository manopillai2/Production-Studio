// "Where Is Santa?" Version 2, "The Surprise We Share": one continuous performance in a blue-hour Christmas village.
// Everything is a pure function of song time t; shots only choose cameras. Opt-in: shots with setting.santa2.
// The family and Santa are posed from scratch every frame (two-bone solver for feet and hands, planted steps);
// the reindeer walks with planted hooves and pulls the sleigh along one path; the tree lights band by band.
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { Performer } from './Glow.js';
import { environmentFor, halo } from './GlowSet.js';
import { mouthShape } from './FaceRig.js';
import { village, sleigh, mitten, scarfMesh, prints, snowMat, shade, SEAT, SHAFT, LAYOUT, MOON } from './Santa2Set.js';
import { reindeer, HOOF } from './Santa2Deer.js';
import DATA from './santa-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor, asin } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const UP = V(0, 1, 0);
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const mixN = (a, b, w) => a + (b - a) * w;
const mixA = (a, b, w) => a + atan2(sin(b - a), cos(b - a)) * w;
const win = (t, a, b, i = 0.5, o = i) => min(ramp(t, a, a + i), 1 - ramp(t, b - o, b));
/** Keyed values that never jump: each cue blends from wherever the earlier ones had got to. */
function chain(keys, t, value, mix) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  let j = i; while (j > 0 && t - keys[j].t < (keys[j].d ?? 0.8)) j--;
  let v = value(keys[j]); for (let m = j + 1; m <= i; m++) v = mix(v, value(keys[m]), ease((t - keys[m].t) / max(1e-3, keys[m].d ?? 0.8)));
  return v;
}
const last = (keys, t) => { let k = keys[0]; for (const q of keys) if (q.t <= t) k = q; return k; };
const num = (keys, t) => chain(keys, t, (k) => k.v, mixN);
const L = (n) => DATA.lines[n - 1].start; // lyric lines, 1-based

// ---------- who sings which line (0-based line index) ----------
const ALL = DATA.lines.map((_, i) => i);
const SING = {
  mommy: ALL,
  boy: [8, 14, 18, 20, 24, 26, 28, 29, 30, 31],
  girl: [14, 18, 20, 24, 26, 28, 29, 30, 31],
};

// ---------- the reindeer's path: flight, landing, the unseen trip to the yard, the walk to the plaza ----------
const PATH_PTS = [
  [-34, 11.5, -16], [-24, 10, -10], [-15, 8.4, -4.5], [-7, 6.8, 1.5], [-2.5, 5.2, 7], [-6, 3.6, 11], [-11.5, 2.3, 10], [-13.6, 1.1, 6.8], [-12.2, 0.25, 4.7], [-10.6, 0, 4.3], [-9.0, 0, 4.25],
  [-6, 0, 5.6], [-1, 0, 6.2], [2.5, 0, 4.2], [0.6, 0, 1.6], [-0.55, 0, -0.75], [0.4, 0, -1.5], [2.9, 0, -1.52],
  [3.8, 0, -0.9], [5.0, 0, 0.35], [7.5, 0, 1.45], [10.4, 0, 1.6], [12.4, 0, 1.3], [12.0, 0, 0.2], [11.0, 0, -0.35], [10.55, 0, -0.45],
].map((p) => V(...p));
const PATH = new THREE.CatmullRomCurve3(PATH_PTS, false, 'centripetal');
const PLEN = PATH.getLength();
const sOf = (() => { const pts = PATH.getSpacedPoints(1600); const lens = [0]; for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1])); return (p) => { let best = 0, bd = 1e9; pts.forEach((q, i) => { const d = q.distanceTo(p); if (d < bd) { bd = d; best = i; } }); return lens[best]; }; })();
const S = { land: sOf(V(-10.6, 0, 4.3)), stop: sOf(V(-9.0, 0, 4.25)), park: sOf(V(2.9, 0, -1.52)), plaza: sOf(V(11.0, 0, -0.35)), end: sOf(V(10.55, 0, -0.45)), touch: sOf(V(-12.2, 0.25, 4.7)) };
// distance along the path over song time (eased segments)
const DEER_S = [[0, 0], [10.9, S.touch - 0.4], [12.0, S.land], [13.1, S.stop], [19.8, S.stop], [27.0, S.park], [92.0, S.park], [110.0, S.plaza], [129.6, S.plaza], [130.6, S.end]];
function deerS(t) {
  for (let i = 1; i < DEER_S.length; i++) { const [t0, s0] = DEER_S[i - 1], [t1, s1] = DEER_S[i]; if (t <= t1) { const k = clamp01((t - t0) / (t1 - t0)); const flying = t1 <= 12.0; return s0 + (s1 - s0) * (flying ? k : ease(k)); } }
  return DEER_S.at(-1)[1];
}
const pathAt = (s) => PATH.getPointAt(clamp01(s / PLEN));
const tanAt = (s) => PATH.getTangentAt(clamp01(s / PLEN));
const GAP = 1.95; // reindeer centre to sleigh origin, along the path

// ---------- the story ----------
function story() {
  const K = (t, v, d) => ({ t, ...v, d });
  const cast = {};
  const who = (n, at, ry) => (cast[n] = { at, ry, moves: [], look: [K(0, { at: 'camera' })], mood: [K(0, { m: 'smile' })], hands: { l: [K(0, { g: 'rest' })], r: [K(0, { g: 'rest' })] }, kneel: [K(0, { v: 0 })], elev: [K(0, { v: 0 })], bounce: [], hide: [] });
  who('girl', [-10.32, -1.38], 0); who('boy', [-9.62, -1.42], 0); who('mommy', [-9.25, -2.15], -0.4); who('santa', [0, 0], 0);
  const walk = (n, t0, t1, to, ry, o = {}) => cast[n].moves.push({ t0, t1, to, ry, ...o });
  const look = (n, t, at, d = 0.7) => cast[n].look.push(K(t, { at }, d));
  const mood = (n, t, m) => cast[n].mood.push(K(t, { m }, 0.4));
  const hand = (n, s, t, g, o = {}, d = 0.7) => cast[n].hands[s].push(K(t, { g, ...o }, d));
  const both = (n, t, g, o = {}, d = 0.7) => { hand(n, 'l', t, g, o, d); hand(n, 'r', t, g, o, d); };
  const kneel = (n, t, v, d = 0.8) => cast[n].kneel.push(K(t, { v }, d));
  const ho = (n, t) => { both(n, t - 0.25, 'tummy'); both(n, t + 1.75, 'rest', {}, 0.6); cast[n].bounce.push([t, t + 1.6]); };
  const where = (n, t) => { both(n, t + 0.1, 'up'); look(n, t + 0.5, 'left', 0.6); look(n, t + 1.4, 'right', 0.7); both(n, t + 2.2, 'rest', {}, 0.7); };
  const point = (n, s, a, b, to) => { hand(n, s, a, 'point', { to }); hand(n, s, b, 'rest', {}, 0.8); };
  const sing = (n, t) => look(n, t, 'camera', 0.6);

  // ===== Act 1: the window (0-27) =====
  look('girl', 0, 'sky1'); look('boy', 0, 'girl'); look('mommy', 0, 'girl');
  mood('girl', 5.6, 'curious'); look('girl', 6.2, 'glow', 0.5); look('girl', 6.7, 'sky1', 0.9); mood('girl', 6.4, 'wonder');
  both('girl', 6.9, 'glass', {}, 0.9); look('boy', 6.6, 'sky1', 0.8); mood('boy', 7.0, 'wonder');
  walk('mommy', 7.6, 8.9, [-9.95, -1.72], 0); kneel('mommy', 8.4, 1, 0.9); look('mommy', 8.4, 'girl'); mood('mommy', 8.2, 'smile');
  walk('boy', 8.9, 9.8, [-9.58, -1.4], -0.12); both('boy', 9.9, 'up'); both('boy', 11.6, 'rest');
  look('girl', 10.6, 'meadow', 0.9); hand('girl', 'r', 11.2, 'point', { to: 'meadow' }); hand('girl', 'r', 13.0, 'glass');
  look('boy', 11.4, 'meadow', 0.9); look('mommy', 11.3, 'meadow', 0.9); mood('girl', 12.2, 'joy'); mood('boy', 12.5, 'wonder');
  look('mommy', 13.0, 'boy'); ho('mommy', 13.04); look('mommy', 15.0, 'girl');
  // the children keep looking UP at the sparkles while Santa walks right past below
  look('girl', 14.6, 'sky2', 1.0); look('boy', 14.9, 'sky2', 1.0); mood('girl', 15.2, 'wonder'); mood('boy', 15.6, 'curious');
  look('boy', 19.3, 'prints1', 0.9); look('girl', 21.4, 'prints1', 0.8); mood('girl', 21.5, 'wonder'); mood('boy', 21.7, 'joy');
  look('mommy', 21.5, 'girl', 0.7); both('girl', 21.4, 'rest');
  // "Which way do those footsteps go?": she traces the trail on the glass
  look('mommy', 23.4, 'kids'); hand('girl', 'r', 24.0, 'trace', {}, 0.5); look('girl', 24.0, 'prints2', 1.2); look('boy', 24.3, 'prints2', 1.2); hand('girl', 'r', 25.3, 'rest');
  look('girl', 25.4, 'mommy', 0.5); mood('girl', 25.4, 'curious'); look('mommy', 25.6, 'door', 0.8); mood('mommy', 25.6, 'joy');
  kneel('mommy', 26.0, 0, 0.9);
  // ===== Act 2: out of the door, along the lane, the toy shop (27-46) =====
  walk('boy', 25.2, 27.2, [-8.72, -1.55], PI * 0.25); walk('girl', 25.6, 27.6, [-9.05, -1.75], PI * 0.25); walk('mommy', 27.0, 28.2, [-9.9, -2.25], PI * 0.3);
  walk('boy', 27.5, 29.2, [-8.5, 0.05], 0.4); walk('girl', 27.9, 29.6, [-8.9, -0.05], 0.3); walk('mommy', 28.6, 30.4, [-8.7, -0.75], 0.5);
  look('boy', 28.4, 'prints2', 0.8); look('girl', 28.9, 'prints2', 0.8); mood('boy', 28.4, 'joy'); sing('mommy', 27.6);
  where('boy', 28.5); look('mommy', 29.6, 'kids');
  walk('boy', 29.9, 32.1, [-6.05, 0.05], PI / 2 - 0.15); walk('girl', 30.1, 32.2, [-6.55, -0.08], PI / 2 - 0.1); walk('mommy', 30.6, 32.6, [-7.9, -0.65], PI / 2 - 0.2);
  look('girl', 30.2, 'lane', 0.8); look('boy', 30.0, 'lane', 0.8); look('mommy', 30.6, 'kids');
  ho('boy', 32.15); look('girl', 32.3, 'boy'); mood('girl', 32.5, 'joy'); look('mommy', 32.3, 'boy'); mood('mommy', 32.3, 'joy'); mood('boy', 32.15, 'joy');
  look('girl', 33.4, 'shop', 0.8); look('boy', 33.6, 'shop', 0.8);
  walk('girl', 33.9, 37.4, [-3.85, -0.28], PI * 0.97); walk('boy', 34.1, 37.6, [-3.32, -0.24], PI * 0.97); walk('mommy', 34.4, 37.7, [-4.45, 0.3], PI * 0.8);
  look('girl', 36.7, 'toys', 0.8); look('boy', 36.9, 'toys', 0.8); mood('girl', 37.2, 'wonder'); mood('boy', 37.4, 'joy');
  both('girl', 37.6, 'glass2', {}, 0.9); both('girl', 45.6, 'rest');
  look('mommy', 37.7, 'kids'); look('mommy', 38.3, 'santa', 0.6); mood('mommy', 38.5, 'wonder'); hand('mommy', 'r', 41.9, 'heart', {}, 0.6);
  look('mommy', 42.2, 'santa'); hand('mommy', 'r', 44.6, 'wavesmall'); hand('mommy', 'r', 45.9, 'rest'); mood('mommy', 44.0, 'joy');
  look('boy', 45.0, 'santaSpot', 0.6); mood('boy', 45.6, 'curious'); look('boy', 45.9, 'mommy', 0.6); look('mommy', 45.9, 'boy'); mood('mommy', 46.0, 'smile');
  // ===== Act 3: the yard, the sleigh, the reindeer, the mitten (46-94) =====
  look('girl', 46.6, 'lane2', 0.7); mood('girl', 46.6, 'curious'); hand('girl', 'r', 47.2, 'point', { to: 'yard' }); hand('girl', 'r', 48.6, 'rest');
  walk('girl', 46.9, 50.9, [-1.15, -0.2], PI / 2); walk('boy', 47.4, 51.0, [-1.75, 0.55], PI / 2); walk('mommy', 47.4, 51.2, [-2.2, 0.32], PI / 2);
  look('mommy', 47.0, 'kids'); look('boy', 47.8, 'girl'); look('girl', 49.4, 'sleigh', 0.7); point('girl', 'r', 50.0, 51.6, 'sleigh'); mood('girl', 50.0, 'wonder'); look('boy', 50.3, 'sleigh', 0.8); mood('boy', 50.5, 'joy');
  ho('boy', L(15)); ho('girl', L(15) + 0.1); look('mommy', 51.2, 'kids'); look('girl', 52.6, 'sleigh'); look('boy', 52.8, 'sleigh');
  walk('girl', 52.9, 56.6, [-0.1, -0.45], PI / 2 - 0.2); walk('boy', 53.1, 56.9, [-0.45, -0.05], PI / 2 - 0.3); walk('mommy', 53.4, 57.0, [-0.85, 0.05], PI / 2 - 0.15);
  look('girl', 57.2, 'deerHead', 0.6); look('boy', 57.4, 'deerHead', 0.6); look('mommy', 57.6, 'deerHead', 0.8); mood('girl', 57.4, 'curious'); mood('boy', 57.5, 'wonder');
  cast.boy.bounce.push([58.0, 59.4, 0.018]); mood('girl', 60.0, 'joy'); mood('boy', 60.2, 'joy'); mood('mommy', 60.2, 'joy');
  walk('girl', 61.6, 66.0, [2.4, -0.72], PI / 2 - 0.45); walk('boy', 61.8, 66.3, [1.9, -0.38], PI / 2 - 0.45); walk('mommy', 62.0, 66.0, [3.1, -0.35], PI * 0.62);
  look('girl', 63.2, 'mommy'); look('boy', 63.6, 'deerHead'); look('mommy', 63.4, 'kids');
  kneel('mommy', 66.0, 1, 0.9); hand('mommy', 'r', 66.4, 'palm', {}, 0.8); look('mommy', 66.3, 'girl'); hand('mommy', 'r', 68.6, 'rest');
  hand('girl', 'r', 66.8, 'palm', {}, 0.9); look('girl', 66.8, 'deerHead', 0.6); mood('girl', 67.0, 'wonder'); hand('girl', 'r', 68.8, 'rest');
  look('girl', 68.0, 'rack', 0.6); look('boy', 68.4, 'rack', 0.7); look('mommy', 68.4, 'rack', 0.7); mood('girl', 68.2, 'curious');
  ho('girl', L(21)); ho('boy', L(21) + 0.1); look('mommy', 70.0, 'kids'); mood('mommy', 70.0, 'joy');
  look('girl', 71.9, 'deerHead'); look('boy', 72.0, 'girl'); kneel('mommy', 72.6, 0, 0.9); look('mommy', 73.2, 'kids');
  walk('girl', 73.0, 74.6, [1.9, -0.4], PI / 2 - 0.5); walk('boy', 73.0, 74.6, [1.45, -0.08], PI / 2 - 0.5); walk('mommy', 73.2, 75.0, [2.45, 0.25], PI * 0.62);
  look('girl', 75.9, 'mitten', 0.6); mood('girl', 76.2, 'wonder'); point('girl', 'r', 76.6, 79.4, 'mitten'); look('boy', 76.6, 'mitten', 0.7); mood('boy', 77.0, 'wonder'); look('mommy', 76.7, 'girl'); mood('mommy', 76.9, 'smile');
  look('girl', 81.0, 'mitten'); mood('girl', 81.3, 'joy'); mood('boy', 81.6, 'joy');
  look('girl', 84.0, 'mommy', 0.5); mood('girl', 84.0, 'joy'); look('mommy', 84.3, 'girl'); where('girl', L(25)); where('boy', L(25) + 0.2);
  walk('girl', 84.4, 90.6, [4.55, -1.3], PI / 2 + 0.5); walk('boy', 84.6, 90.7, [4.95, -1.0], PI / 2 + 0.5); walk('mommy', 84.8, 90.8, [4.15, -1.62], PI / 2 + 0.45);
  look('girl', 86.8, 'santa', 0.6); hand('girl', 'r', 87.0, 'point', { to: 'santa' }); hand('girl', 'r', 88.6, 'rest'); mood('girl', 87.0, 'wonder'); look('boy', 87.2, 'santa'); mood('boy', 87.4, 'wonder'); look('mommy', 87.3, 'tree');
  ho('girl', L(27)); ho('boy', L(27) + 0.1); look('girl', 90.9, 'tree'); look('boy', 91.0, 'tree'); look('mommy', 91.2, 'tree');
  // ===== Act 4: the tree, the star, Santa (92-144) =====
  mood('girl', 92.3, 'wonder'); mood('boy', 92.4, 'joy'); mood('mommy', 92.5, 'smile');
  walk('girl', 94.2, 109.0, [8.1, 0.15], PI * 0.75); walk('boy', 94.4, 109.6, [8.55, 0.45], PI * 0.78); walk('mommy', 94.6, 109.8, [7.45, 0.55], PI * 0.72);
  for (const [t, b] of [[97.5, 'band2'], [101.5, 'band3'], [106.5, 'band4']]) { look('boy', t - 0.2, b, 0.6); hand('boy', 'r', t, 'point', { to: b }); hand('boy', 'r', t + 1.3, 'rest'); look('girl', t + 0.3, b, 0.7); mood('boy', t + 0.2, 'joy'); }
  look('boy', 99.0, 'deerHead', 0.8); look('girl', 103.0, 'mommy'); look('mommy', 103.2, 'girl'); mood('mommy', 103.4, 'joy'); look('mommy', 107.4, 'tree');
  look('girl', 109.3, 'star', 0.9); look('boy', 109.6, 'star', 0.9); look('mommy', 109.8, 'star'); mood('girl', 109.4, 'curious');
  where('girl', L(29)); where('boy', L(29) + 0.25); look('mommy', L(29) + 0.4, 'left'); look('mommy', L(29) + 1.4, 'kids');
  look('boy', 114.3, 'boots', 0.6); point('boy', 'r', 114.6, 117.0, 'boots'); mood('boy', 114.6, 'wonder'); look('girl', 115.0, 'boots', 0.7); look('mommy', 115.2, 'boots');
  ho('girl', L(31)); ho('boy', L(31) + 0.1); ho('mommy', L(31) + 0.2);
  look('girl', 118.3, 'santa', 0.6); look('boy', 118.4, 'santa', 0.6); look('mommy', 118.6, 'santa', 0.8);
  mood('boy', 119.6, 'wonder'); mood('girl', 119.8, 'wonder'); both('girl', 120.2, 'together'); hand('mommy', 'r', 120.2, 'heart'); mood('mommy', 120.4, 'joy'); mood('boy', 121.2, 'joy'); mood('girl', 121.5, 'joy');
  both('girl', 122.0, 'open', {}, 0.6); both('boy', 122.1, 'open', {}, 0.6);
  walk('girl', 122.3, 124.2, [8.75, -0.22], PI * 0.72); walk('boy', 122.4, 124.4, [9.05, 0.18], PI * 0.68); both('girl', 123.6, 'rest'); both('boy', 123.7, 'rest');
  hand('mommy', 'r', 124.0, 'rest'); walk('mommy', 124.2, 126.2, [8.2, 0.62], PI * 0.7);
  hand('boy', 'l', 127.1, 'wave'); hand('boy', 'l', 129.4, 'rest'); hand('girl', 'r', 127.7, 'wave'); hand('girl', 'r', 129.7, 'rest');
  kneel('mommy', 129.6, 1, 1.0); look('mommy', 130.0, 'kids'); look('girl', 129.8, 'deerHead'); look('boy', 130.2, 'deerHead'); mood('girl', 131.0, 'joy'); mood('boy', 131.4, 'joy');
  look('mommy', 135.3, 'santa'); mood('mommy', 135.3, 'joy');
  for (const [n, t] of [['girl', 136.0], ['boy', 136.5], ['mommy', 137.0]]) { look(n, t - 0.3, 'camera'); hand(n, n === 'boy' ? 'l' : 'r', t, 'wave'); hand(n, n === 'boy' ? 'l' : 'r', 142.6, 'rest', {}, 1.2); mood(n, t, 'joy'); }
  look('girl', 130.5, 'santa', 0.8);

  // ===== Santa =====
  const sa = cast.santa;
  sa.mode = [{ t: 0, m: 'sit' }, { t: 13.2, m: 'rise' }, { t: 13.95, m: 'out' }];
  sa.outFrom = 13.95; // standing on the sleigh floor
  sa.hide = [[45.35, 48.7], [84.3, 86.6], [94.6, 113.6]];
  sa.at = [-10.91, 4.3]; sa.ry = PI / 2;
  walk('santa', 14.0, 15.4, [-10.8, 3.4], PI, { step: true });
  walk('santa', 15.5, 17.4, [-9.5, 1.55], PI * 0.8);
  walk('santa', 17.6, 19.0, [-8.2, 0.42], PI / 2);
  walk('santa', 19.0, 22.6, [-4.6, 0.42], PI / 2);
  walk('santa', 22.6, 25.2, [-1.85, -0.5], PI * 0.7);
  walk('santa', 25.3, 26.4, [-1.82, -1.45], -PI / 2);
  walk('santa', 33.9, 34.8, [-1.92, -1.0], -PI / 2 + 0.25); // peek toward the lane
  walk('santa', 37.6, 39.2, [-1.98, -0.52], -PI / 2 + 0.45);
  walk('santa', 44.75, 45.35, [-1.62, -2.85], PI * 0.9);
  walk('santa', 48.6, 48.7, [4.15, -3.6], PI * 0.9, { jump: true });
  walk('santa', 48.9, 50.7, [3.95, -2.08], -PI * 0.3, { tiptoe: true });
  walk('santa', 84.25, 84.3, [6.4, -3.55], PI / 2, { jump: true });
  walk('santa', 86.6, 89.4, [7.55, -6.45], PI * 0.75);
  walk('santa', 89.4, 90.7, [8.34, -6.73], 0.41);
  walk('santa', 113.7, 113.8, [11.4, -3.05], -PI * 0.7, { jump: true });
  walk('santa', 118.1, 120.6, [9.5, -0.8], -PI * 0.25);
  walk('santa', 129.0, 130.0, [9.5, -0.8], -PI * 0.05);
  look('santa', 0, 'ahead'); look('santa', 13.6, 'camera', 0.8); look('santa', 16.0, 'camera'); look('santa', 17.8, 'ahead', 0.8); look('santa', 25.3, 'lane', 0.8);
  look('santa', 34.2, 'kids', 0.6); look('santa', 35.4, 'camera', 0.5); look('santa', 37.8, 'mommy', 0.7); look('santa', 44.2, 'camera'); look('santa', 49.0, 'ahead');
  look('santa', 53.4, 'kids', 0.6); look('santa', 54.8, 'camera', 0.5); look('santa', 71.9, 'kids', 0.6); look('santa', 73.4, 'camera', 0.6);
  look('santa', 79.6, 'deerHead', 0.5); look('santa', 83.9, 'kids'); look('santa', 86.6, 'ahead'); look('santa', 90.2, 'band1', 0.6);
  look('santa', 118.2, 'kids', 0.6); look('santa', 121.96, 'kids'); look('santa', 124.6, 'girl', 0.6); look('santa', 126.0, 'boy', 0.6); look('santa', 129.8, 'deerHead', 0.6); look('santa', 132.0, 'kids'); look('santa', 135.3, 'mommy', 0.5); look('santa', 136.3, 'camera', 0.6);
  for (const s of ['l', 'r']) { sa.hands[s] = [K(0, { g: 'rein' }), K(13.2, { g: 'rail' }, 0.4), K(14.0, { g: 'rest' }, 0.6)]; }
  hand('santa', 'r', 13.0, 'belly', {}, 0.4); hand('santa', 'r', 13.6, 'rail', {}, 0.4);
  hand('santa', 'l', 16.0, 'wave'); hand('santa', 'l', 17.6, 'rest');
  hand('santa', 'l', 35.2, 'wave'); hand('santa', 'l', 36.6, 'rest');
  both('santa', 39.4, 'belly'); both('santa', 41.6, 'rest'); hand('santa', 'l', 42.5, 'wavebig'); hand('santa', 'l', 44.0, 'heart', {}, 0.5); hand('santa', 'l', 44.8, 'rest', {}, 0.5);
  hand('santa', 'r', 54.6, 'wave'); hand('santa', 'r', 55.9, 'rest');
  hand('santa', 'l', 72.2, 'heart'); hand('santa', 'l', 74.4, 'rest');
  walk('santa', 78.6, 79.5, [3.8, -1.82], -PI * 0.3); walk('santa', 83.6, 84.2, [3.95, -2.08], -PI * 0.3); hand('santa', 'r', 75.4, 'show', {}, 1.0); hand('santa', 'r', 79.8, 'pat', {}, 0.6); hand('santa', 'r', 83.1, 'rest', {}, 0.9);
  hand('santa', 'r', 90.2, 'trunk', {}, 0.8); hand('santa', 'r', 92.6, 'rest', {}, 0.9);
  both('santa', 116.4, 'belly'); both('santa', 118.2, 'rest'); both('santa', 121.7, 'open', {}, 0.7); both('santa', 124.2, 'rest', {}, 0.8);
  hand('santa', 'l', 126.9, 'wave'); hand('santa', 'l', 129.0, 'rest');
  hand('santa', 'r', 130.4, 'pat2', {}, 0.6); hand('santa', 'r', 132.6, 'rest', {}, 0.8);
  hand('santa', 'l', 136.3, 'wave'); hand('santa', 'l', 142.8, 'rest', {}, 1.2);
  kneel('santa', 124.4, 1, 1.5); kneel('santa', 137.5, 1, 1);
  mood('santa', 0, 'smile'); mood('santa', 13.0, 'joy'); mood('santa', 16.2, 'joy'); mood('santa', 35.6, 'joy'); mood('santa', 55.0, 'joy'); mood('santa', 73.2, 'joy'); mood('santa', 81.3, 'joy'); mood('santa', 122.1, 'joy'); mood('santa', 127.0, 'joy'); mood('santa', 135.4, 'joy');
  sa.bounce = [[13.0, 14.0, 0.012], [39.5, 41.5, 0.01], [116.5, 118.1, 0.01]];

  for (const c of Object.values(cast)) { c.look.sort((a, b) => a.t - b.t); c.mood.sort((a, b) => a.t - b.t); c.kneel.sort((a, b) => a.t - b.t); for (const s of ['l', 'r']) c.hands[s].sort((a, b) => a.t - b.t); c.moves.sort((a, b) => a.t0 - b.t0); }

  // the reindeer: where its head goes, chewing, the peek, the pat
  const deer = {
    head: [K(0, { m: 'fly' }), K(13.1, { m: 'up' }, 0.8), K(14.0, { m: 'shake' }, 0.3), K(15.0, { m: 'up' }, 0.5), K(27.2, { m: 'graze' }, 1.0),
      K(57.0, { m: 'peek' }, 1.4), K(59.3, { m: 'back' }, 1.2), K(61.0, { m: 'chewback' }, 0.6), K(65.8, { m: 'palm' }, 1.2), K(67.8, { m: 'up' }, 0.8), K(68.4, { m: 'rack' }, 1.0),
      K(70.0, { m: 'shake' }, 0.4), K(71.7, { m: 'up' }, 0.6), K(72.4, { m: 'graze' }, 1.0), K(78.8, { m: 'pat' }, 1.0), K(83.6, { m: 'santa' }, 0.6), K(85.0, { m: 'graze' }, 1.0),
      K(91.2, { m: 'tree' }, 1.0), K(92.2, { m: 'walk' }, 0.8), K(99.4, { m: 'boy' }, 0.8), K(101.6, { m: 'walk' }, 0.8), K(110.0, { m: 'tree' }, 1.0), K(117.0, { m: 'shake' }, 0.4), K(118.2, { m: 'santa' }, 0.8),
      K(129.4, { m: 'pat2' }, 1.0), K(133.2, { m: 'kids' }, 0.9), K(136.0, { m: 'camera' }, 0.9)],
    chew: [[27.6, 56.6], [60.6, 65.4], [68.8, 69.8], [72.8, 78.6], [85.4, 90.9]],
    hay: [K(0, { v: 0 }), K(59.8, { v: 1 }, 0.3), K(65.2, { v: 0 }, 0.6)],
    soft: [[81.15, 83.4], [130.7, 132.4]],
    jingle: [[13.9, 15.0], [70.0, 71.6], [89.1, 90.8], [92.0, 110.0], [117.0, 118.2]],
  };
  return { cast, deer };
}

/** Footprints: every planted step of Santa's lane walk (after his boot leaves it). */
function stepPrints(P, moves) {
  const out = []; let here = null; const H = P.H; const stance = P.m.half * 0.55;
  for (const m of moves) {
    const from = here || m.to; here = m.to; if (m.jump || m.step) continue; const D = hypot(m.to[0] - from[0], m.to[1] - from[1]); if (D < 0.3) continue;
    const N = max(1, Math.round(D / (H * 0.2 * (m.tiptoe ? 0.7 : 1)))); const ry = atan2(m.to[0] - from[0], m.to[1] - from[1]);
    const kOf = (e) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (ease(c) < e) a = c; else b = c; } return a; };
    for (let j = 1; j < N; j++) {
      const w = j / N; const x = from[0] + (m.to[0] - from[0]) * w, z = from[1] + (m.to[1] - from[1]) * w; const side = j % 2 ? 1 : -1;
      const t = m.t0 + (m.t1 - m.t0) * kOf(min(1, (j + 0.5) / N));
      out.push({ x: x + cos(ry) * side * stance, z: z - sin(ry) * side * stance, ry, t });
    }
  }
  return out.filter((p) => p.x > -10.6 && p.x < -1.6 && p.z > -1.0);
}

export class Santa2Stage {
  static async create(assetsByName) {
    const s = new Santa2Stage(); s.group = new THREE.Group(); s.set = village(); s.group.add(s.set.group); s.story = story(); s.actors = {};
    let seed = 7;
    for (const [name, asset, height] of [['mommy', 'Glow Mommy', 1.6], ['girl', 'Glow Girl', 1.02], ['boy', 'Glow Boy', 0.96], ['santa', 'Meadow Santa', 1.52]]) {
      const a = assetsByName[asset]; if (!a) throw new Error(`Missing character ${asset}`);
      const rig = a.clips.find((x) => x.category === 'rig') || { url: a.model_url };
      const P = new Performer(name, await loadGLTF(rig.url), height, (seed += 11)); P.seed = seed; s.actors[name] = P; s.group.add(P.holder);
      P.blob = shade(height * 0.6, height * 0.5, 0.34); s.group.add(P.blob);
    }
    const A = s.actors; A.santa.m.headR = 0.2;
    for (const P of Object.values(A)) { P.reset(); P.place(V(), 0); }
    attachScarf(A.girl, '#D6263F', '#FFF1D6'); attachScarf(A.boy, '#F2B01E', '#2F7DE1'); attachScarf(A.mommy, '#F6EBD8', '#2FAE63');
    s.mittens = { l: mitten(1), r: mitten(-1) }; s.group.add(s.mittens.l, s.mittens.r);
    s.deer = reindeer(); s.group.add(s.deer); s.deerShade = shade(1.3, 0.75, 0.3); s.group.add(s.deerShade);
    s.harness = harness(); s.deer.add(s.harness.onDeer);
    s.sleigh = sleigh(); s.group.add(s.sleigh); s.sleighShade = shade(2.6, 1.3, 0.3); s.group.add(s.sleighShade);
    s.shafts = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1, 10), new THREE.MeshStandardMaterial({ color: '#7A4A2C', roughness: 0.6 })); m.castShadow = true; s.group.add(m); return m; });
    s.reinMat = new THREE.MeshStandardMaterial({ color: '#7A1E22', roughness: 0.6 }); s.reins = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), s.reinMat); m.frustumCulled = false; s.group.add(m); return m; });
    s.trail = Array.from({ length: 22 }, () => { const h = halo('#FFE3A0', 0.2, 0); s.group.add(h); return h; });
    s.puffs = Array.from({ length: 10 }, () => { const h = halo('#FFFFFF', 0.3, 0); h.material.blending = THREE.NormalBlending; s.group.add(h); return h; });
    s.glints = Array.from({ length: 16 }, () => { const h = halo('#FFF0B0', 0.07, 0); s.group.add(h); return h; });
    s.env = { rate: 60, env: DATA.env };
    // footprints from Santa's real walk
    s.pose(0, { position: V(0, 1, 5) }, null, true);
    s.prints = prints(stepPrints(A.santa, s.story.cast.santa.path || s.story.cast.santa.moves), snowMat()); s.group.add(s.prints);
    return s;
  }

  environment(pmrem) { this.envMap = environmentFor(pmrem); }
  get Raycaster() { return THREE.Raycaster; } // for the check scripts

  // ----- named places -----
  spot(name, P) {
    if (Array.isArray(name)) return V(...name);
    const A = this.actors; const D = this.deer.userData; const tr = LAYOUT.tree; const sc = tr.s;
    switch (name) {
      case 'camera': return this.camPos.clone();
      case 'girl': case 'boy': case 'mommy': return A[name].headPoint();
      case 'santa': return A.santa.headPoint();
      case 'kids': return A.girl.headPoint().lerp(A.boy.headPoint(), 0.5);
      case 'deerHead': return D.head.getWorldPosition(V());
      case 'mitten': return this.mittens.r.getWorldPosition(V());
      case 'sleigh': return this.sleigh.localToWorld(V(0.2, 0.7, 0));
      case 'tree': return V(tr.x, 2.2, tr.z);
      case 'star': return V(tr.x, 3.6 * sc, tr.z);
      case 'band1': return V(tr.x, 0.78 * sc, tr.z + 1.6);
      case 'band2': return V(tr.x, 1.42 * sc, tr.z + 1.4);
      case 'band3': return V(tr.x, 2.04 * sc, tr.z + 1.15);
      case 'band4': return V(tr.x, 2.62 * sc, tr.z + 0.9);
      case 'boots': return V(11.4, 0.15, -3.05);
      case 'sky1': return V(-11.5, 6.5, 8);
      case 'sky2': return V(-9.5, 4.5, 9);
      case 'glow': return V(-10.5, 2.2, 3);
      case 'meadow': return V(-10.2, 0.6, 5);
      case 'prints1': return V(-8.9, 0, 0.42);
      case 'prints2': return V(-6.5, 0, 0.42);
      case 'door': return V(-8.7, 1.0, -1.0);
      case 'lane': return V(-3.6, 0.6, 0.4);
      case 'lane2': return V(-1.0, 0.1, 0.1);
      case 'shop': return V(-3.6, 1.0, -0.9);
      case 'toys': return V(-3.6, 0.7, -0.95);
      case 'yard': return V(0.5, 0.6, -1.4);
      case 'rack': return V(3.45, 0.95, -1.4);
      case 'santaSpot': return V(-1.98, 1.1, -0.6);
      case 'left': { const p = P ? P.headPoint() : V(); return p.add(V(-1.2, -0.1, 1.2).applyQuaternion(P?.q || Q())); }
      case 'right': { const p = P ? P.headPoint() : V(); return p.add(V(1.2, -0.1, 1.2).applyQuaternion(P?.q || Q())); }
      case 'ahead': { const p = P ? P.headPoint() : V(); return p.add(V(0, -0.15, 2).applyQuaternion(P?.q || Q())); }
      default: return V();
    }
  }

  // ----- walking with planted steps (as in "Little by Little"), plus kneel, sit, steps up and down -----
  path(P, spec) {
    if (spec.path) return spec.path;
    const speed = spec === this.story.cast.santa ? 1.35 : P.H > 1.3 ? 0.7 : 0.6; spec.path = []; let here = spec.at, ry = spec.ry, end = -1;
    for (const m of spec.moves) {
      const D = hypot(m.to[0] - here[0], m.to[1] - here[1]); const t0 = max(m.t0, end);
      const t1 = m.jump ? max(m.t1, t0 + 0.05) : max(m.t1 + (t0 - m.t0), t0 + D / speed); end = t1;
      spec.path.push({ ...m, t0, t1, from: [...here], D, fromRy: ry, toRy: m.ry ?? ry }); here = m.to; ry = m.ry ?? ry;
    }
    return spec.path;
  }
  gait(P, spec, t) {
    const path = this.path(P, spec); let M = null; let p = spec.at, ry = spec.ry;
    for (const m of path) { if (m.t0 > t) break; M = m; p = m.to; ry = m.toRy; }
    const side = (s) => (s === 'l' ? 1 : -1); const stance = P.m.half * 0.55;
    const footAt = (x, z, r, s, lift = 0, pitch = 0) => ({ p: V(x + cos(r) * side(s) * stance + sin(r) * P.m[s].foot.z, P.m[s].foot.y + lift, z - sin(r) * side(s) * stance + cos(r) * P.m[s].foot.z), pitch });
    if (!M || t >= M.t1 || M.jump || M.D < 0.04) { if (M && t < M.t1 && !M.jump) { p = M.from; } const r = M && t < M.t1 && !M.jump ? mixA(M.fromRy, M.toRy, ease((t - M.t0) / (M.t1 - M.t0))) : ry; return { root: V(p[0], 0, p[1]), ry: r, feet: { l: footAt(p[0], p[1], r, 'l'), r: footAt(p[0], p[1], r, 'r') }, bob: 0, walking: 0, move: M }; }
    const k = clamp01((t - M.t0) / (M.t1 - M.t0)); const e = ease(k);
    const heading = atan2(M.to[0] - M.from[0], M.to[1] - M.from[1]);
    const face = min(ramp(t, M.t0, M.t0 + 0.75), 1 - ramp(t, M.t1 - 0.75, M.t1)) * clamp01((M.D - 0.25) / 0.35);
    const r = mixA(mixA(M.fromRy, M.toRy, e), heading, face);
    const N = max(1, Math.round(M.D / (P.H * 0.2 * (M.tiptoe ? 0.7 : 1)))); const steps = e * N;
    const at = (j) => { const w = clamp01(j / N); return [M.from[0] + (M.to[0] - M.from[0]) * w, M.from[1] + (M.to[1] - M.from[1]) * w]; };
    const n = floor(steps + 0.5); const u = steps + 0.5 - n; const swing = n % 2 ? 'r' : 'l'; const other = swing === 'l' ? 'r' : 'l';
    const env = clamp01(min(steps, N - steps) * 2); const g = ease(u);
    const a = at(n - 1), b = at(n + 1), planted = at(n), here = at(steps);
    const mix2 = (x, w) => [here[0] + (x[0] - here[0]) * w, here[1] + (x[1] - here[1]) * w];
    const sw = mix2([a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g], env); const pl = mix2(planted, env);
    const lift = sin(PI * u) * P.H * (M.step ? 0.2 : M.tiptoe ? 0.035 : 0.05) * env * min(1, M.D / (P.H * 0.3));
    const feet = {}; feet[swing] = footAt(sw[0], sw[1], r, swing, lift, sin(PI * u) * 0.22 * env + (M.tiptoe ? 0.25 : 0)); feet[other] = footAt(pl[0], pl[1], r, other, 0, M.tiptoe ? 0.25 : 0);
    return { root: V(here[0], 0, here[1]), ry: r, feet, bob: -abs(sin(PI * u)) * P.H * 0.006 * env - (M.tiptoe ? -P.H * 0.008 : P.H * 0.012 * face), walking: face, move: M };
  }

  /** Bones of one body (family member or Santa). */
  body(name, t) {
    const P = this.actors[name]; const spec = this.story.cast[name]; P.reset();
    const breathe = sin(t * 1.7 + P.seed);
    let g = this.gait(P, spec, t); let { root, ry } = g; const feet = g.feet; let pole = null; let down = -g.bob; let lean = g.walking * 0.05;
    const kneel = num(spec.kneel, t);
    let elev = 0;
    if (name === 'santa') { const st = this.santaSeat(P, t, g); if (st) { root = st.root; ry = st.ry; down = st.down; elev = st.elev; Object.assign(feet, st.feet); pole = st.pole; lean = st.lean; } }
    if (kneel > 0) { // down on one knee: right knee on the ground behind, left foot flat in front
      const q = Q().setFromAxisAngle(UP, ry); const R = P.m.r, Lm = P.m.l;
      const back = root.clone().add(V(-P.m.half * 0.55, R.foot.y + P.H * 0.01, -R.shin * 0.93).applyQuaternion(q)); const front = root.clone().add(V(P.m.half * 0.75, Lm.foot.y, Lm.thigh * 0.72).applyQuaternion(q));
      feet.r = { p: feet.r.p.clone().lerp(back, kneel), pitch: 1.1 * kneel }; feet.l = { p: feet.l.p.clone().lerp(front, kneel) };
      pole = { l: V(0.1, 0.3, 1), r: V(-0.05, -1, 0.35) }; down += P.H * 0.3 * kneel; lean += 0.08 * kneel;
    }
    let hop = 0; for (const [a, b, h] of spec.bounce || []) if (t > a && t < b) hop = abs(sin((t - a) * PI / 0.55)) * (h ?? 0.02) * min(1, (t - a) / 0.25, (b - t) / 0.25);
    down += hop > 0 ? (0.02 - hop) * P.H : 0;
    P.place(V(root.x, elev, root.z), ry);
    const hips = P.b.hips; const w = hips.getWorldPosition(V()).add(V(0, -down, 0)); hips.position.copy(hips.parent.worldToLocal(w)); hips.updateMatrixWorld(true);
    const sway = 0.018 * sin(t * 1.2 + P.seed) * (1 - g.walking);
    P.turn(P.b.spine, lean * 0.45 + 0.012 * breathe, sway * 0.3, sway * 0.5); P.turn(P.b.spine1, lean * 0.35, sway * 0.3, sway * 0.3); P.turn(P.b.spine2, lean * 0.2 - 0.012 * breathe, 0, sway * 0.2);
    P.legs(feet, pole);
    P.blob.position.set(root.x, 0.014 + elev, root.z); P.blob.visible = true;
    P.rootNow = V(root.x, elev, root.z); P.ryNow = ry;
  }

  /** Santa in the sleigh: seated (flight), rising, then the step over the low side and down. */
  santaSeat(P, t, g) {
    const sl = this.sleigh; const toW = (x, y, z) => sl.localToWorld(V(x, y, z)); const yaw = this.sleighYaw;
    const seatRy = yaw + PI / 2; // facing the sleigh's front (+x local)
    const stand = ramp(t, 13.2, 13.95);
    if (t >= 13.95) {
      const m = g.move; if (!m || !m.step || t >= m.t1) return null;
      const k = ease((t - m.t0) / (m.t1 - m.t0)); const feet = {};
      for (const s of ['l', 'r']) { const f = g.feet[s]; const l = sl.worldToLocal(f.p.clone()); const inside = abs(l.z) < 0.4 && abs(l.x) < 0.95; const lifted = f.p.y > P.m[s].foot.y + 0.01; const over = lifted && abs(l.z) > 0.25 && abs(l.z) < 0.62 ? 0.64 : 0; const p = f.p.clone(); p.y = max(p.y + (inside ? SEAT.floor : 0) + (lifted ? 0.12 : 0), over + P.m[s].foot.y); feet[s] = { p, pitch: f.pitch }; }
      const elev = SEAT.floor * (1 - ramp(k, 0.5, 0.95));
      return { root: g.root, ry: g.ry, down: -g.bob - elev * 0.0, elev, feet, pole: null, lean: 0.06 };
    }
    const hipY = SEAT.y + P.H * 0.065 - SEAT.floor; // above the sleigh floor
    const seat = toW(SEAT.x + 0.02 + 0.32 * stand, 0, 0); const base = toW(0, SEAT.floor, 0).y;
    const feet = {}; for (const s of ['l', 'r']) { const side = s === 'l' ? 1 : -1; const L = P.m[s]; const f = toW(SEAT.x + 0.02 + L.thigh * 0.95 + 0.04 + 0.08 * stand, SEAT.floor + L.foot.y, side * P.m.half * 0.62); feet[s] = { p: f.lerp(toW(SEAT.x + 0.34 + L.foot.z, SEAT.floor + L.foot.y, side * P.m.half * 0.55), stand), pitch: 0 }; }
    const down = (P.m.hipY - hipY) * (1 - stand) - g.bob * 0;
    return { root: V(seat.x, 0, seat.z), ry: seatRy, down, elev: base, feet, pole: stand < 0.9 ? { l: V(0.15, 1, 1), r: V(-0.15, 1, 1) } : null, lean: 0.04 + 0.18 * win(t, 13.2, 13.95, 0.35) };
  }

  gesture(P, s, k, t) {
    const side = s === 'l' ? 1 : -1; const shoulder = P.b[`${s}Arm`].getWorldPosition(V()); const Lm = P.m[s].arm; const adult = P.H > 1.3;
    const rel = (x, y, z) => shoulder.clone().add(V(side * x, y, z).multiplyScalar(Lm).applyQuaternion(P.q));
    const dir = (x, y, z) => V(side * x, y, z).applyQuaternion(P.q).normalize();
    const kid = !adult;
    switch (k.g) {
      case 'point': { const to = this.spot(k.to, P).sub(shoulder).normalize().applyQuaternion(P.q.clone().invert()); const x = max(-0.25, min(0.55, side * to.x)); const y = max(-0.7, min(0.2, to.y)); const z = max(0.5, to.z); return { p: rel(...V(x, y, z).setLength(0.9).toArray()), curl: 0.35, palm: dir(-0.3, -1, 0), roll: 0.6, bend: 0.3 }; }
      case 'wave': case 'wavebig': { const w = sin((t - k.t) * (PI * 2 / 1.2)); const ph = ramp(t, k.t + 0.35, k.t + 0.9); const big = k.g === 'wavebig' ? 1.25 : 1; return { p: rel(0.5 + 0.14 * w * ph * big, adult ? 0.05 : 0.22, 0.45), curl: 0.05, palm: dir(0, 0, 1), roll: 1.25, bend: 0.35 }; }
      case 'wavesmall': { const w = sin((t - k.t) * (PI * 2 / 1.1)); return { p: rel(0.36 + 0.07 * w, -0.28, 0.55), curl: 0.08, palm: dir(0, 0, 1), roll: 1.2, bend: 0.35 }; }
      case 'up': return { p: rel(kid ? 0.38 : 0.34, -0.6, 0.48), curl: 0.08, palm: dir(0, 1, 0.1), roll: 1.2, bend: 0.4 };
      case 'tummy': { const b = (P.H > 1.3 ? 0.012 : 0.02) * abs(sin((t - k.t) * PI / 0.55)); return { p: rel(-0.02, -0.66 + b * 2, kid ? 0.42 : 0.36), curl: 0.2, palm: dir(0, 0, -1), roll: 1.0, bend: 0.35 }; }
      case 'belly': return { p: rel(0.02, -0.62, 0.5), curl: 0.2, palm: dir(0, 0, -1), roll: 1.0, bend: 0.35 };
      case 'together': return { p: rel(-0.12, -0.42, 0.72), curl: 0.25, palm: dir(-1, 0.1, 0), roll: 0.8, bend: 0.4 };
      case 'open': return { p: rel(0.55, -0.3, 0.55), curl: 0.05, palm: dir(0, 0.35, 1), roll: 1.1, bend: 0.3 };
      case 'heart': return { p: rel(-0.3, -0.35, 0.42), curl: 0.2, palm: dir(0, 0, -1), roll: 1.0, bend: 0.4 };
      case 'palm': return { p: rel(0.08, -0.55, 0.78), curl: 0.02, palm: dir(0, 1, 0), roll: 1.3, bend: 0.4 };
      case 'glass': { const x = P.holder.position.x + side * 0.13; return { p: V(x, P.H * (kid ? 0.82 : 0.6), -1.0 - 0.06), curl: 0.05, palm: V(0, 0, -1), roll: 1.2, bend: 0.5 }; }
      case 'glass2': { const x = P.holder.position.x + side * 0.12; return { p: V(x, 0.82, -0.9 + 0.12), curl: 0.05, palm: V(0, 0, -1), roll: 1.2, bend: 0.5 }; }
      case 'trace': { const u = ramp(t, k.t, k.t + 1.2); return { p: V(-10.25 + 0.5 * u, 0.95 - 0.12 * u, -1.06), curl: 0.3, palm: V(0, 0, -1), roll: 1.1, bend: 0.5 }; }
      case 'rein': return { p: rel(-0.05, -0.55, 0.62), curl: 0.6, palm: dir(-1, 0, 0), roll: 0.6, bend: 0.4 };
      case 'rail': return { p: this.sleigh.localToWorld(V(SEAT.x + 0.35, 0.6, side * -0.44)), curl: 0.4, palm: V(0, -1, 0), roll: 0.8, bend: 0.5 };
      case 'show': return { p: this.patPoint(0.22, 0.1), curl: 0.1, palm: dir(-0.4, -0.2, 0.9), roll: 0.9, bend: 0.4 };
      case 'pat': case 'pat2': { const T0 = k.g === 'pat' ? 81.15 : 130.75; const c = this.patCycle(t, T0); return { p: this.patPoint(c.h, c.slide), curl: 0.06, palm: V(0, -1, 0), roll: 1.3, bend: 0.6 }; }
      case 'trunk': return { p: V(8.6, 1.52, -6.13), curl: 0.08, palm: dir(0, 0, 1), roll: 1.2, bend: 0.5 };
      default: return { p: rel(adult ? 0.14 : 0.3, -0.92, 0.1), curl: 0.14, palm: dir(-1, 0, 0.15), roll: 0.35, bend: 0.5 };
    }
  }
  /** The pat: hover height above the forehead pad and the stroke along it, for a pat starting at T0. */
  patCycle(t, T0) { const h = 0.08 * (1 - ramp(t, T0 - 0.25, T0)) + 0.03 * win(t, T0 + 0.75, T0 + 1.05, 0.15, 0.2) + 0.1 * ramp(t, T0 + 1.9, T0 + 2.7); return { h, slide: 0.05 * ramp(t, T0, T0 + 0.7) }; }
  patPoint(h, slide) { const D = this.deer.userData; const f = D.forehead(); const back = V(-1, 0, 0).transformDirection(D.head.matrixWorld); const up = V(0, 1, 0).transformDirection(D.head.matrixWorld); return f.addScaledVector(back, slide).addScaledVector(up, h + 0.045); }

  hands(name, t) {
    const P = this.actors[name]; const spec = this.story.cast[name];
    for (const s of ['l', 'r']) {
      const h = chain(spec.hands[s], t, (k) => this.gesture(P, s, k, t), (a, b, w) => ({ p: a.p.clone().lerp(b.p, w), curl: mixN(a.curl, b.curl, w), palm: a.palm.clone().lerp(b.palm, w).normalize(), roll: mixN(a.roll, b.roll, w), bend: mixN(a.bend, b.bend, w) }));
      if (name !== 'santa') for (const other of [this.actors.girl, this.actors.boy, this.actors.mommy]) { const c = other.headPoint(); if (other === P && h.p.y < c.y - other.m.headR * 0.55) continue; const need = other.m.headR + P.m[s].palm * 0.55; if (h.p.distanceTo(c) < need) { const away = h.p.clone().sub(c); if (away.lengthSq() < 1e-6) away.set(0, 0, 1); h.p.copy(c).add(away.setLength(need)); } }
      P.arm(s, h.p, { palm: h.palm, curl: h.curl, roll: h.roll, bend: h.bend, ...(name === 'santa' ? { pole: V((s === 'l' ? 1 : -1) * 0.75, -0.65, 0.1) } : {}) });
    }
  }

  face(name, t) {
    const P = this.actors[name]; const spec = this.story.cast[name];
    const ang = chain(spec.lookSlow ||= spec.look.map((k) => ({ ...k, d: max(1.0, k.d ?? 0.8) })), t, (k) => P.angles(this.spot(k.at, P)), (a, b, w) => [mixN(a[0], b[0], w), mixN(a[1], b[1], w)]);
    const line = DATA.lines.find((l) => t >= l.start - 0.02 && t < l.end + 0.05);
    const singing = line && SING[name]?.includes(line.i);
    const into = singing ? min(1, (t - line.start) / 0.3, (line.end - t) / 0.3) : 0;
    const k6 = floor(t * 60); let loud = 0; for (let j = 0; j < 5; j++) loud += (DATA.env[k6 - j] || 0) / 5;
    P.look(ang[0] * 0.92, ang[1] * 0.9, sin(t * 0.43 + P.seed * 2) * 0.04 + into * 0.07 * sin((line?.i ?? 0) * 2.3 + P.seed), into * (loud - 0.4) * 0.12 + sin(t * 0.5 + P.seed) * 0.012);
    if (!P.face) return;
    const k = last(spec.mood, t); const age = t - k.t; const m = k.m;
    const M = m === 'joy' && age > 0.15 && age < 0.95 ? { lids: 0.9, happy: true, w: 1 } : m === 'wonder' || m === 'curious' ? { wide: true, w: 1 } : m === 'smile' ? { lids: 0.1, w: 0.6 } : null;
    const shape = singing ? mouthShape(this.env, t, { start: line.start, end: line.end, text: line.text }) : 0;
    const feel = !singing && m === 'wonder' && age >= 0 && age < 1.4 ? { open: 0.34 * ease(min(age / 0.35, (1.4 - age) / 0.4)), wide: 0.82, round: 0.75, teeth: 0.1 } : !singing && m === 'joy' && age >= 0 && age < 1.1 ? { open: 0.3 * ease(min(age / 0.3, (1.1 - age) / 0.4)), wide: 1.1, round: 0, teeth: 0.8 } : null;
    P.face.pose(t, feel && feel.open > 0.1 ? feel : shape, null, this.renderer, M);
    const brow = ({ wonder: 1, curious: 0.65, joy: 0.45, smile: 0.12 })[m] ?? 0.1;
    for (const b of P.brows) b.morphTargetInfluences[0] = brow * ease(age / 0.4 + 0.3) + (singing ? 0.2 * (loud - 0.35) : 0);
  }

  /** Santa's mittens ride his real hand bones; the bare hand curls away inside the cuff. */
  dressSanta() {
    const P = this.actors.santa;
    for (const s of ['l', 'r']) {
      const hand = P.b[`${s}Hand`]; const q = hand.getWorldQuaternion(Q()); const F = P.m[s].frame;
      const f = F.f.clone().applyQuaternion(q).normalize(); const n = F.n.clone().applyQuaternion(q); n.addScaledVector(f, -n.dot(f)).normalize(); const back = n.clone().negate(); const x = f.clone().cross(back);
      const M = this.mittens[s]; M.position.copy(hand.getWorldPosition(V())).addScaledVector(f, -0.01).addScaledVector(n, 0.006); M.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, f, back)); M.visible = P.holder.visible;
      hand.scale.setScalar(0.04); hand.updateMatrixWorld(true);
    }
  }

  // ----- the reindeer and the sleigh -----
  frameAt(s) { const p = pathAt(s); const d = tanAt(s); return { p, yaw: atan2(-d.z, d.x), pitch: asin(max(-1, min(1, d.y))) }; }
  deerPose(t) {
    const D = this.deer.userData; const S0 = deerS(t); const fr = this.frameAt(S0); const flying = t < 12.2;
    const speed = (deerS(t + 0.15) - deerS(t - 0.15)) / 0.3; const moving = clamp01((speed - 0.03) / 0.2);
    // hooves: four-beat walk with planted hooves; canter in the air; square when still
    const CYC = flying ? 3.2 : speed > 1.2 ? 1.1 : 0.78; const OFF = [0.25, 0.75, 0, 0.5]; const STANCE = 0.62;
    const body = (s) => { const f = this.frameAt(s); return { p: f.p, yaw: f.yaw }; };
    const hooves = HOOF.map(([hx, hz], i) => {
      const neutral = (b) => b.p.clone().add(V(hx, 0, hz).applyAxisAngle(UP, b.yaw));
      if (flying) { const ph = (t / 0.95 + OFF[i] * 0.5) * PI * 2; const fore = i < 2; const lp = V(hx + (fore ? 0.2 : 0.17) * sin(ph + (fore ? 0 : 2.1)), (fore ? 0.22 : 0.17) + 0.09 * cos(ph + (fore ? 0 : 2.1)), hz); return null || { local: lp }; }
      const ph = S0 / CYC + OFF[i]; const c = floor(ph); const u = ph - c;
      const plant = (cc) => { const sMid = (cc - OFF[i] + STANCE / 2) * CYC; return neutral(body(sMid)); };
      let p; if (u < STANCE) p = plant(c); else { const w = ease((u - STANCE) / (1 - STANCE)); p = plant(c).lerp(plant(c + 1), w); p.y += sin(PI * w) * 0.09; }
      return { world: p.lerp(neutral(body(S0)), 1 - moving) };
    });
    const pos = fr.p.clone(); let pitch = flying ? max(-0.2, min(0.2, fr.pitch)) : 0; const bob = flying ? 0.04 * sin(t / 0.95 * PI * 4) : moving * 0.012 * sin(S0 / CYC * PI * 4);
    this.deerFrame = { pos, yaw: fr.yaw };
    // the head
    const loc = (w) => this.deer.worldToLocal(w.clone());
    this.deer.position.copy(pos); this.deer.rotation.set(0, fr.yaw, pitch); this.deer.updateMatrixWorld(true);
    const rest = D.rest.clone();
    const headOf = (k) => {
      const at = (w, dy = 0) => { const l = loc(w); const c = rest.clone(); const d = l.clone().sub(c); const len = d.length(); const reach = min(0.2, len * 0.25); const p = c.addScaledVector(d.normalize(), reach); p.y = max(0.55, min(1.2, p.y + dy)); return { p, to: l }; };
      switch (k.m) {
        case 'fly': return { p: V(0.66, 1.0, 0), to: V(2, 0.9, 0) };
        case 'up': case 'shake': return { p: rest.clone(), to: V(2, 1.0, 0) };
        case 'graze': return { p: V(0.7, 0.68, 0.02), to: V(1.2, 0.2, 0) };
        case 'rack': return at(V(3.45, 0.82, -1.48), -0.12);
        case 'peek': return { p: V(0.45, 1.12, 0.2), to: V(0.2, 1.05, 2) };
        case 'back': case 'chewback': return { p: V(0.4, 1.02, 0.28), to: V(-1.5, 0.9, 1.8) };
        case 'palm': return at(this.actors.girl.palmOf('r').add(V(0, 0.02, 0)), -0.2);
        case 'pat': return { p: V(0.68, 0.92, -0.12), to: loc(this.actors.santa.headPoint()).setY(0.75) };
        case 'pat2': return { p: V(0.66, 0.84, 0.1), to: loc(this.actors.santa.headPoint()).setY(0.6) };
        case 'santa': return at(this.actors.santa.headPoint());
        case 'boy': return at(this.actors.boy.headPoint());
        case 'kids': return at(this.actors.girl.headPoint().lerp(this.actors.boy.headPoint(), 0.5));
        case 'camera': return at(this.camPos);
        case 'tree': return at(V(LAYOUT.tree.x, 2.5, LAYOUT.tree.z));
        case 'walk': return { p: V(0.6, 1.0, 0), to: V(2, 0.85, 0) };
        default: return { p: rest.clone(), to: V(2, 1, 0) };
      }
    };
    const H = chain(this.story.deer.head, t, (k) => headOf(k), (a, b, w) => ({ p: a.p.clone().lerp(b.p, w), to: a.to.clone().lerp(b.to, w) }));
    let shake = 0; for (const k of this.story.deer.head) if (k.m === 'shake' && t > k.t && t < k.t + 1.1) shake = sin((t - k.t) * PI * 4.5) * 0.22 * (1 - (t - k.t) / 1.1);
    const d = H.to.clone().sub(H.p); const yaw = atan2(-d.z, d.x); const pch = atan2(d.y, hypot(d.x, d.z));
    // soften: the pat pushes the head up into the hand a little; lids close
    let soft = 0; for (const [a, b] of this.story.deer.soft) soft = max(soft, win(t, a, b, 0.3, 0.4));
    let chew = 0; for (const [a, b] of this.story.deer.chew) chew = max(chew, win(t, a, b, 0.3));
    let jingle = 0; for (const [a, b] of this.story.deer.jingle) jingle = max(jingle, win(t, a, b, 0.2));
    const blinkPh = (t + 0.7) % 4.6; const blink = blinkPh < 0.2 ? 1 - abs(blinkPh - 0.1) / 0.1 : 0;
    const head = H.p.clone(); head.y += 0.018 * soft;
    D.pose({ pos, yaw: fr.yaw, pitch, t, bob, hooves: hooves.map((h) => h.world || (h.local && h.local.clone().applyMatrix4(this.deer.matrixWorld))),
      head, face: { yaw: max(-2.2, min(2.2, yaw)) + shake, pitch: max(-0.9, min(0.6, pch)) + soft * 0.08, roll: shake * 0.3 + 0.06 * soft },
      chew: chew * abs(sin(t * PI * 1.25)), grind: chew * sin(t * PI * 1.25), blink: max(blink, soft * 0.92), hay: num(this.story.deer.hay, t),
      ears: { perk: win(t, 57.2, 61.0, 0.4) * 0.8 + 0.2, soft, flickL: 0.3 * win(t, 58.2, 58.6, 0.12) + 0.2 * win(t, (t % 7.3 < 0.4 ? t - (t % 7.3) : -9), (t % 7.3 < 0.4 ? t - (t % 7.3) + 0.4 : -9), 0.1), flickR: 0.3 * win(t, 58.7, 59.1, 0.12) },
      tail: sin(t * 2.3) * 0.2 + soft * 0.4, jingle: max(jingle, moving * 0.6), brow: soft });
    this.deerShade.position.set(pos.x, 0.012, pos.z); this.deerShade.rotation.z = fr.yaw; this.deerShade.material.opacity = 0.3 * clamp01(1 - pos.y / 2);
    // the sleigh follows on the same path
    const sf = this.frameAt(S0 - GAP); const back = this.frameAt(S0 - GAP - 0.9); const yawS = atan2(-(sf.p.z - back.p.z), sf.p.x - back.p.x); const pitchS = atan2(sf.p.y - back.p.y, hypot(sf.p.x - back.p.x, sf.p.z - back.p.z));
    this.sleigh.position.copy(sf.p); this.sleigh.position.y = max(0, sf.p.y); this.sleigh.rotation.set(0, yawS, flying ? max(-0.2, min(0.2, pitchS)) : 0, 'YZX'); this.sleigh.updateMatrixWorld(true); this.sleighYaw = yawS;
    this.sleighShade.position.set(sf.p.x, 0.01, sf.p.z); this.sleighShade.rotation.z = yawS; this.sleighShade.material.opacity = 0.3 * clamp01(1 - sf.p.y / 2);
    // rigid shafts from the sleigh to the tug loops on the girth
    for (const [i, side] of [[0, -1], [1, 1]]) {
      const a = this.sleigh.localToWorld(V(SHAFT.x, SHAFT.y, side * SHAFT.z)); const b = this.deer.localToWorld(V(0.05, 0.62 + bob, side * 0.255));
      const m = this.shafts[i]; m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
    }
    // reins: from the bit rings, past the collar, to Santa's hands (in flight) or to the dash hook
    const seated = t < 13.35;
    for (const [i, side] of [[0, -1], [1, 1]]) {
      const bit = V(0.27, -0.07, side * 0.055).applyMatrix4(D.head.matrixWorld); const ring = this.deer.localToWorld(V(0.22, 0.86 + bob, side * 0.2));
      const end = seated ? this.actors.santa.palmOf(side < 0 ? 'r' : 'l') : this.sleigh.localToWorld(V(0.96, 0.92, side * 0.12));
      const mid = ring.clone().lerp(end, 0.5); mid.y -= seated ? 0.05 : 0.12;
      const r = this.reins[i]; r.geometry.dispose(); r.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([bit, ring, mid, end]), 30, 0.008, 6, false);
    }
    // gold trail and the landing puff
    this.trail.forEach((h, i) => { const back2 = i * 0.55; const p = pathAt(S0 - GAP - 0.8 - back2); const age = back2 / 4.5; h.position.copy(p).add(V(sin(i * 3.1) * 0.15, 0.25 + cos(i * 2.3) * 0.12, sin(i * 1.7) * 0.15)); h.material.opacity = flying && p.y > 0.3 ? 0.55 * (1 - age) * clamp01(1 - i / 22) : 0; h.scale.setScalar(0.18 + 0.1 * (1 - age)); });
    this.puffs.forEach((h, i) => { const a = i * 2.4; const k = clamp01((t - 12.0) / 1.6); const p = this.sleigh.localToWorld(V(-0.4 + sin(a) * 0.6, 0, cos(a) * 0.6)); h.position.copy(p).add(V(0, 0.1 + 0.35 * k, 0)); h.scale.setScalar(0.35 + 0.6 * k); h.material.opacity = t > 12.0 && t < 13.6 ? 0.55 * (1 - k) : 0; });
    D.collar.updateMatrixWorld(true);
  }

  light(t, cam) {
    const night = ramp(t, 24, 50) * 0.55 + ramp(t, 60, 110) * 0.45;
    const band = (a) => ramp(t, a, a + 0.9);
    const bands = [band(92.2), band(97.5), band(101.5), band(106.5)];
    this.set.update(t, { night, bands, star: ramp(t, 121.96, 122.9), door: ramp(t, 27.0, 28.0), cam: cam.position, look: this.lookAt || V() });
  }

  pose(t, camera, solo = null, building = false) {
    this.t = t; this.camPos = camera.position.clone();
    if (!building) this.light(t, camera);
    this.deerPose(t);
    for (const n of ['mommy', 'girl', 'boy', 'santa']) this.body(n, t);
    for (const n of ['mommy', 'girl', 'boy']) this.hands(n, t);
    this.hands('santa', t); this.dressSanta();
    if (building) return;
    for (const n of ['mommy', 'girl', 'boy', 'santa']) this.face(n, t);
    this.prints?.userData.update(t);
    // Santa is hidden while he moves unseen between hiding places
    const hidden = this.story.cast.santa.hide.some(([a, b]) => t >= a && t < b);
    const A = this.actors; A.santa.holder.visible = !hidden; A.santa.blob.visible = !hidden; this.mittens.l.visible = this.mittens.r.visible = !hidden;
    for (const n of ['girl', 'boy', 'mommy']) { const seen = !solo || solo.includes(n); A[n].holder.visible = A[n].blob.visible = seen; }
    // warm glints on the bells when they ring
    const bell = this.deer.userData.bells[1].getWorldPosition(V()); const jing = this.deer.userData.bells[1].position.y > -0.03 ? 1 : 0.4;
    this.glints.forEach((h, i) => { const k = (t * 0.8 + i / 16) % 1; const a = i * 2.39996; h.position.copy(bell).add(V(cos(a) * (0.05 + 0.2 * k), sin(a) * (0.04 + 0.12 * k), 0.05)); h.material.opacity = (this.story.deer.jingle.some(([a2, b]) => t > a2 && t < b) ? 0.55 : 0) * (1 - k) * jing; });
  }

  camera(cam, shot, u, D) {
    const c = shot.camera?.glow || {}; const k = ease((u - (c.delay || 0)) / max(0.1, (c.move || D) - (c.delay || 0))); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    let pos = mix(c.from || [0, 1.0, 4.2], c.to); let look = mix(c.look || [0, 0.8, -0.3], c.look2);
    if (c.follow) { // keep a moving subject framed: offsets from where it is now
      const f = this.followPoint(c.follow, (shot.start_override ?? 0) + u); pos = f.clone().add(mix(c.from, c.to)); look = f.clone().add(mix(c.look || [0, 0, 0], c.look2));
    }
    cam.fov = (c.fov || 36) + ((c.fov2 || c.fov || 36) - (c.fov || 36)) * k; cam.near = 0.05; cam.far = 120; cam.updateProjectionMatrix();
    pos.x += sin(u * 0.45) * 0.004; pos.y += sin(u * 0.37) * 0.003;
    cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true); this.lookAt = look;
    return { look, d: pos.distanceTo(look) };
  }
  followPoint(what, t) {
    if (what === 'sleigh') { return pathAt(deerS(t) - GAP * 0.5); }
    if (what === 'deer') return pathAt(deerS(t));
    const spec = this.story.cast[what]; const P = this.actors[what]; return this.gait(P, spec, t).root.clone();
  }
}

/** Saddle pad, girth and tug loops ride on the reindeer (children of its group). */
function harness() {
  const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: '#B8132A', roughness: 0.75, sheen: 0.5, sheenColor: new THREE.Color('#ff9aa2') }); const goldM = new THREE.MeshStandardMaterial({ color: '#F2C250', metalness: 0.75, roughness: 0.3, emissive: '#4d3506' });
  const girth = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.022, 10, 40), red); girth.rotation.y = PI / 2; girth.scale.set(1, 1.06, 1); girth.position.set(0.05, 0.64, 0); g.add(girth);
  const pad = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, PI * 2, 0, PI * 0.32), red); pad.scale.set(0.95, 0.9, 1.25); pad.position.set(0.05, 0.69, 0); g.add(pad);
  for (const s of [-1, 1]) { const loop = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20), goldM); loop.position.set(0.05, 0.62, s * 0.255); g.add(loop); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 8, 16), goldM); ring.position.set(0.22, 0.86, s * 0.2); g.add(ring); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { onDeer: g };
}

function attachScarf(P, colour, stripe) {
  const bone = P.b.spine2 || P.b.spine1; const neck = P.b.neck || P.b.head; if (!bone || !neck) return;
  const H = P.H; const kid = H < 1.3; const g = scarfMesh(H * (kid ? 0.062 : 0.043), H * (kid ? 0.025 : 0.017), H, colour, stripe);
  P.holder.updateMatrixWorld(true); const n = neck.getWorldPosition(V()); g.position.copy(n).add(V(0, H * (kid ? 0.004 : 0.008), H * 0.004)); P.holder.add(g); g.position.copy(P.holder.worldToLocal(g.position)); bone.attach(g);
}
export { MOON };
