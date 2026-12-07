// "Where Is Santa?" Version 9 (episode 42, V7 corrections round of 6 Dec 2026): the V6/V8 film (frozen, extended here) with the
// performance of projects/ep33-where-is-santa/v7/PLAN-V7.md: Mommy's poses, the door exits, the glass trace, Santa's new dance,
// his tiptoe walk-and-hide, the boots, the switch, the hug, the gift turn-taking and Mommy's goodbye to the lens.
// Opt-in: shots with setting.santa9 (checked BEFORE santa8). Everything is a pure function of song time.
// The set (Santa9Set.js) and the effects layer (Santa9Fx.js) are installed on the stage; their update(t, camera) runs every frame.
import * as THREE from 'three';
import { Santa8Stage, TREE_FIX } from './Santa8.js';
import { GIFTS } from './Santa4.js';
import DATA from './santa-data.json';

/** who sings which lyric line (same table as Santa2's SING), for the lip-sync gate (tools/checks/check-lipsync.js calls stage.line(t)). */
const SINGERS = { girl: [14, 18, 20, 24, 26, 28, 29, 30, 31], boy: [8, 14, 18, 20, 24, 26, 28, 29, 30, 31] };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
const clamp01 = (x) => max(0, min(1, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const bell = (t, a, b) => sin(PI * clamp01((t - a) / max(1e-4, b - a))); // 0 at a and b, 1 in the middle
const K = (t, v, d) => ({ t, ...v, d });
const cue = (list, items, a, b) => { const keep = list.filter((k) => !(k.t >= a && k.t <= b)).concat(items); list.length = 0; list.push(...keep.sort((p, q) => p.t - q.t)); };

// the optional builders' modules (absent files must not break the client build)
const MODS = import.meta.glob(['./Santa9Set.js', './Santa9Fx.js']);
const load = async (name) => { const f = MODS[`./${name}`]; if (!f) return null; try { return await f(); } catch (e) { console.warn(`Santa9: ${name} failed`, e); return null; } };

/** Windows where the v6 SPREAD offsets are switched off (V7 blocks these moments by hand): the exits (rows 4, 6) and the hug / gifts. */
export const NO_SPREAD = [[23.3, 29.85], [121.96, 135.7]];

export const S0 = [-1.98, -0.52]; // Santa's dance spot (shot 17)
export const DANCE = { t0: 38.0, t1: 41.75, beats: [38.279, 38.813, 39.347, 39.881, 40.415, 40.949, 41.483] };
export const HEEL = [114.65, 115.18, 115.72, 116.25]; // shot 48 heel-lifts
export const HUG = { t0: 124.3, t1: 125.6 };

/** New gift times: the girl's chain +1.0 s, the boy's +0.4 s (the plan's turn-taking). */
const GIFT_TIMES = [
  { tg: 127.1, tl: 128.3, tp: 129.7, tc: 129.9, tr: 130.4, th: 131.4 },
  { tg: 132.0, tl: 133.2, tp: 134.6, tc: 134.8, tr: 135.3, th: 136.3 },
];

/** Blocking written over the V6 story (opt-in). */
function restage9(story) {
  const c = story.cast; const { girl, boy, mommy, santa } = c;
  const moves = (n, a, b, list) => { c[n].moves = c[n].moves.filter((m) => !(m.t0 >= a && m.t0 <= b)).concat(list.map(([t0, t1, x, z, ry, o]) => ({ t0, t1, to: [x, z], ry, ...(o || {}) }))).sort((p, q) => p.t0 - q.t0); };
  const hand = (n, s, items, a, b) => cue(c[n].hands[s], items.map(([t, g, o, d]) => K(t, { g, ...(o || {}) }, d)), a, b);
  const look = (n, items, a, b) => cue(c[n].look, items.map(([t, at, d]) => K(t, { at }, d ?? 0.6)), a, b);
  const mood = (n, items, a, b) => cue(c[n].mood, items.map(([t, m]) => K(t, { m }, 0.4)), a, b);
  const lean = (n, items) => { c[n].lean9 = items.map(([t, v, d]) => ({ t, v, d: d ?? 0.5 })); };

  // ================= MOMMY P1-P5 (shots 3-10) =================
  mommy.at = [-8.85, -2.6]; mommy.ry = 2.27; // P1: by the indoor tree, facing it
  moves('mommy', 7, 9, [[6.1, 6.7, -8.85, -2.6, -0.7], [6.7, 8.3, -9.65, -1.8, 0]]);
  cue(mommy.kneel, [K(9.7, { v: 0.6 }, 0.8), K(17.2, { v: 0 }, 0.7)], 8, 26.5);
  look('mommy', [[5.5, 'bauble', 0.4], [6.3, 'girl', 0.3], [8.3, 'sky1', 0.8], [11.3, 'meadow', 0.9], [13.0, 'boy'], [15.0, 'girl'], [17.2, 'sky2', 0.7], [19.9, 'boy', 0.6], [21.4, 'girl', 0.6]], 5, 22);
  mood('mommy', [[5.6, 'smile'], [6.3, 'joy'], [8.4, 'wonder'], [12.0, 'smile'], [17.4, 'joy'], [21.5, 'joy']], 5, 24);
  hand('mommy', 'l', [[0, 'rest'], [5.7, 'rest'], [8.4, 'together', {}, 0.6], [9.75, 'rest', {}, 0.4], [10.3, 'backpat9', { who: 'boy' }, 0.7], [17.0, 'rest', {}, 0.7]], 0, 24);
  hand('mommy', 'r', [[0, 'rest'], [5.55, 'touch9', { to: [-8.55, 1.2, -2.85] }, 0.25], [6.35, 'rest', {}, 0.5], [8.4, 'together', {}, 0.6], [9.9, 'open', {}, 0.5], [11.8, 'rest', {}, 0.8], [17.2, 'up', {}, 0.6], [19.7, 'rest', {}, 0.8], [21.4, 'heart', {}, 0.6], [23.2, 'rest', {}, 0.6]], 0, 24);
  mommy.bounce = mommy.bounce.filter(([a]) => a > 100);
  lean('mommy', [[8.3, 0.17, 0.5], [9.7, 0.3, 0.5], [17.0, 0, 0.7], [25.4, 0.12, 0.4], [26.4, 0, 0.5], [130.5, 0.24, 0.4], [131.8, 0, 0.6]]);

  // ================= THE EXITS (shots 11-13; rows 4, 6, 7) =================
  // Mommy: to the door, pushes it open, steps aside, shows the way, then follows through the doorway
  moves('mommy', 23, 33, [[23.9, 25.9, -8.3, -1.45, 0.35], [25.9, 26.2, -8.3, -1.25, 0.3], [26.2, 27.55, -8.05, -1.85, -0.5], [28.9, 30.1, -8.55, -1.65, 0.05], [30.6, 31.55, -8.55, -1.0, 0.0], [31.7, 32.65, -8.55, -0.35, 0.1], [32.7, 34.0, -8.0, -0.7, 1.2]]);
  look('mommy', [[23.4, 'kids'], [25.6, 'door', 0.6], [27.0, 'door', 0.6], [28.6, 'kids', 0.6], [29.6, 'kids'], [30.6, 'kids'], [32.4, 'boy']], 23, 33);
  hand('mommy', 'l', [[25.4, 'handle9', {}, 0.4], [26.4, 'rest', {}, 0.5]], 25, 27);
  hand('mommy', 'r', [[27.4, 'open', {}, 0.5], [28.6, 'rest', {}, 0.6], [32.8, 'open', {}, 0.5], [34.1, 'rest', {}, 0.8]], 26.5, 34);
  // Boy: the door-normal line x -8.55, 0.6 m/s, then the v6 lane walk earlier
  moves('boy', 22, 33, [[22.9, 23.8, -9.4, -1.4, 0.0], [25.05, 26.8, -8.75, -1.75, 0.2], [26.8, 27.8, -8.55, -1.0, 0.0], [27.8, 28.9, -8.55, -0.35, 0.4], [28.95, 30.5, -8.2, 0.15, 1.0], [30.5, 33.6, -6.05, 0.05, 1.42]]);
  // Girl: steps up to the glass, traces the footprints with her LEFT hand (it is on the trail's side), turns to the door, exits
  moves('girl', 23, 33, [[23.5, 24.0, -10.32, -1.24, 0.0], [24.0, 25.3, -10.12, -1.24, 0.0], [25.4, 27.3, -9.3, -1.52, 1.2], [27.35, 28.7, -8.55, -1.6, 1.0], [28.7, 29.8, -8.55, -1.0, 0.0], [30.15, 31.35, -8.15, -0.5, 0.3], [31.4, 33.9, -6.55, -0.6, 1.47]]);
  hand('girl', 'r', [[25.3, 'rest', {}, 0.5]], 23, 26);
  hand('girl', 'l', [[24.0, 'trace9', {}, 0.4], [25.3, 'rest', {}, 0.5]], 22, 26);
  look('girl', [[24.0, 'prints2', 1.2], [25.3, 'door', 0.5]], 23.9, 25.5);
  lean('girl', [[23.5, 0.1, 0.4], [25.3, 0, 0.5], [124.1, 0.12, 0.3], [125.8, 0, 0.5]]);

  // ================= SANTA: the dance (shot 17), walk-and-hide (shot 20) =================
  moves('santa', 37, 46, [[37.55, 38.0, S0[0], S0[1], -0.5], [44.8, 45.05, S0[0], S0[1], 2.9], [45.05, 46.0, -1.75, -1.35, 0.9, { tiptoe: true }], [46.3, 46.9, -2.45, -1.72, -2.06]]);
  santa.hide = santa.hide.filter(([a]) => a > 80).map(([a, b]) => [a, b]); santa.hide.unshift([46.9, 48.7]); // hidden by the real shop only from W2 on (verified by check-hide)
  hand('santa', 'r', [[37.6, 'rest'], [38.06, 'hat9', {}, 0.22], [38.8, 'rest', {}, 0.3], [39.14, 'open', {}, 0.35], [40.2, 'open', {}, 0.2], [40.42, 'together', {}, 0.1], [40.62, 'open', {}, 0.15], [40.95, 'together', {}, 0.1], [41.0, 'open', {}, 0.2], [41.62, 'tada', {}, 0.18], [41.95, 'rest', {}, 0.5]], 37.7, 42.2);
  hand('santa', 'l', [[37.6, 'rest'], [39.14, 'open', {}, 0.35], [40.2, 'open', {}, 0.2], [40.42, 'together', {}, 0.1], [40.62, 'open', {}, 0.15], [40.95, 'together', {}, 0.1], [41.0, 'open', {}, 0.2], [41.62, 'tada', {}, 0.18], [41.95, 'rest', {}, 0.5]], 37.7, 42.2);
  hand('santa', 'r', [[45.8, 'wavesmall', {}, 0.25], [46.4, 'rest', {}, 0.4]], 45.7, 46.6);
  santa.bounce = santa.bounce.filter(([a]) => !(a >= 39 && a < 42));
  look('santa', [[38.0, 'camera', 0.4], [39.14, [-1.85, 0.1, -0.2], 0.3], [39.7, 'camera', 0.3], [41.9, 'mommy', 0.5], [42.45, 'camera', 0.4], [43.6, 'mommy', 0.5], [44.4, 'camera', 0.5], [45.15, 'ahead', 0.4], [45.6, 'camera', 0.3], [46.45, 'ahead', 0.4]], 37.7, 46.6);
  mood('santa', [[45.6, 'joy']], 45, 46.5);
  // the boy turns his head to the empty corner where Santa stood; the girl keeps looking down the lane
  { const m = mommy.moves.find((q) => abs(q.t0 - 84.8) < 0.06); if (m) { m.t0 = 86.0; m.t1 = 91.0; } } // Mommy waits so the boy walks ahead of her (hands crossed his head at 87 s)
  { const m = santa.moves.find((q) => abs(q.t0 - 114.3) < 0.06); if (m) m.to = [12.2, -0.8]; } // shot 48 mark: 3.75 m from the trunk, 0.5+ m clear of the cocoa shop (set collider H6)
  { const m = santa.moves.find((q) => abs(q.t0 - 90.05) < 0.06); if (m) { m.ry = 0.95; m.to = [8.27, -6.9]; } } // the switch mark stays at exactly 3.6 m // turn the right shoulder toward the switch post (his mark is fixed by the tree)
  look('boy', [[45.0, 'santaSpot', 0.6], [46.45, 'mommy', 0.6]], 44.9, 46.0);
  // shot 41: the light switch post
  for (const k of santa.hands.r) if (k.g === 'trunk') k.g = 'switch9';
  lean('santa', [[89.9, 0.4, 0.4], [92.6, 0, 0.6], [123.4, 0.1, 0.5], [124.2, 0.22, 0.3], [125.8, 0.05, 0.5]]);

  // ================= THE HUG (shots 51-54) and the gifts (55-60) =================
  GIFTS.forEach((g, j) => Object.assign(g, GIFT_TIMES[j]));
  // Santa: gift spot K, kneels early, arms open, hugs, pivots, gives
  moves('santa', 120.6, 131.6, [[120.7, 121.8, 9.85, 0.05, -1.2], [122.0, 122.5, 9.45, 0.25, -0.55], [125.7, 126.1, 9.45, 0.25, -1.0], [130.5, 131.5, 9.45, 0.25, -0.82]]);
  cue(santa.kneel, [K(122.5, { v: 1 }, 1.1)], 124, 125);
  look('santa', [[120.7, 'kids', 0.6], [122.5, 'girl', 0.6], [124.3, 'girl', 0.4], [124.7, 'boy', 0.4], [125.3, 'kids', 0.5], [126.1, 'sack', 0.5], [127.2, 'gift0', 0.4], [129.0, 'girl', 0.6], [130.5, 'girl', 0.5], [131.3, 'sack', 0.5], [132.1, 'gift1', 0.4], [133.8, 'boy', 0.6], [135.2, 'kids', 0.6]], 120.5, 135.5);
  hand('santa', 'l', [[121.7, 'open', {}, 0.7], [123.4, 'open', {}, 0.5], [124.55, 'sback9', { who: 'boy' }, 0.4], [125.7, 'belly', {}, 0.6], [126.1, 'gxTop', { j: 0 }, 0.8], [127.6, 'gxSide', { j: 0 }, 0.6], [130.4, 'belly', {}, 0.7], [131.0, 'gxTop', { j: 1 }, 0.8], [132.5, 'gxSide', { j: 1 }, 0.6], [135.3, 'belly', {}, 0.7]], 120.5, 136.0);
  hand('santa', 'r', [[121.7, 'open', {}, 0.7], [123.4, 'open', {}, 0.5], [124.4, 'sback9', { who: 'girl' }, 0.4], [125.7, 'belly', {}, 0.6], [127.2, 'belly', {}, 0.5], [127.5, 'gxSide', { j: 0 }, 0.7], [130.4, 'belly', {}, 0.7], [132.1, 'belly', {}, 0.5], [132.4, 'gxSide', { j: 1 }, 0.7], [135.3, 'belly', {}, 0.7]], 120.5, 136.0);
  mood('santa', [[122.1, 'joy'], [124.3, 'joy'], [129.6, 'joy'], [135.2, 'joy']], 122, 136);

  // Girl: sings "Santa's" at (8.55,-0.29), runs on the beat to Santa's right side (0.68 m, 0.5 m/s), hugs, steps to her gift mark
  moves('girl', 121, 135, [[121.5, 122.2, 8.55, -0.29, 0.95], [122.9, 124.26, 9.114, 0.09, 0.6], [125.9, 126.4, 9.15, -0.04, 1.2], [131.7, 133.0, 8.45, 0.35, 1.15]]);
  c.girl.bounce.push([122.9, 124.26, 0.03]);
  look('girl', [[122.5, 'santa', 0.5], [124.8, 'camera', 0.4], [125.7, 'santa', 0.5], [126.5, 'sack', 0.5], [127.6, 'gift0', 0.5], [129.9, 'santa', 0.6], [131.9, 'boy', 0.6], [134.6, 'boy', 0.6], [136.2, 'santa', 0.6]], 122, 137);
  mood('girl', [[122.6, 'joy'], [124.3, 'wonder'], [125.0, 'joy'], [126.5, 'wonder'], [129.9, 'joy'], [134.6, 'joy']], 122, 136);
  hand('girl', 'l', [[122.4, 'up', {}, 0.4], [124.1, 'hug9', {}, 0.5], [125.6, 'rest', {}, 0.5], [128.6, 'gxUnder', { j: 0 }, 1.0]], 122, 135);
  hand('girl', 'r', [[122.4, 'up', {}, 0.4], [124.1, 'hug9', {}, 0.5], [125.6, 'rest', {}, 0.5], [128.6, 'gxUnder', { j: 0 }, 1.0]], 122, 135);
  // Boy: runs first (<= 0.5 m/s with bounce) round to Santa's left, hugs, then goes round Santa's back to wait his turn, steps in for his gift
  moves('boy', 121, 135, [[121.4, 122.43, 9.55, -0.28, 1.0], [122.43, 123.65, 10.05, -0.1, 0.5], [123.65, 124.43, 9.95, 0.28, -1.5], [125.8, 126.9, 10.5, 1.0, 0.6], [126.9, 128.5, 9.55, 1.55, 2.4], [128.5, 130.0, 8.7, 1.15, 3.6], [130.0, 131.02, 8.4, 0.62, 1.7], [131.9, 132.73, 8.75, 0.98, 2.0], [132.73, 133.55, 9.15, 0.7, 2.5]]);
  c.boy.bounce.push([121.4, 124.43, 0.025]);
  look('boy', [[122.5, 'santa', 0.5], [124.8, 'camera', 0.4], [125.7, 'santa', 0.5], [126.6, 'girl', 0.6], [127.9, 'gift0', 0.6], [130.3, 'girl', 0.6], [131.7, 'sack', 0.5], [132.4, 'gift1', 0.5], [134.2, 'gift1', 0.4], [135.4, 'santa', 0.6], [136.2, 'santa', 0.6]], 122, 137);
  mood('boy', [[122.8, 'joy'], [124.4, 'wonder'], [125.2, 'joy'], [127.0, 'wonder'], [130.3, 'joy'], [131.2, 'wonder'], [134.8, 'joy']], 122, 136);
  hand('boy', 'l', [[122.4, 'up', {}, 0.4], [124.3, 'hug9', {}, 0.5], [125.6, 'rest', {}, 0.5], [133.4, 'gxUnder', { j: 1 }, 1.0]], 122, 135);
  hand('boy', 'r', [[122.4, 'up', {}, 0.4], [124.3, 'hug9', {}, 0.5], [125.6, 'rest', {}, 0.5], [133.4, 'gxUnder', { j: 1 }, 1.0]], 122, 135);
  // Mommy P9-P11
  hand('mommy', 'r', [[116.35, 'cupear9', {}, 0.5], [118.2, 'rest', {}, 0.6], [120.2, 'heart', {}, 0.6], [122.8, 'chin9', {}, 0.5], [126.0, 'rest', {}, 0.6], [129.5, 'heart', {}, 0.7], [130.8, 'shoulder9', { who: 'boy' }, 0.35], [131.7, 'rest', {}, 0.5], [136.8, 'wave', {}, 0.6], [142.6, 'rest', {}, 1.2]], 116, 143);
  hand('mommy', 'l', [[116.35, 'rest'], [118.3, 'rest'], [122.8, 'chin9', {}, 0.5], [126.0, 'rest', {}, 0.6]], 116, 127);
  moves('mommy', 121, 137, [[121.7, 122.7, 7.95, -0.35, 0.9], [126.0, 127.5, 7.85, 0.2, 1.4], [130.1, 130.8, 8.0, 0.3, 1.3], [131.75, 132.35, 7.85, 0.2, 1.3], [136.1, 137.0, 7.85, 0.2, 0.5]]);
  cue(mommy.kneel, [K(130.4, { v: 1 }, 0.8), K(131.8, { v: 0 }, 0.8)], 128, 133);
  look('mommy', [[122.9, 'girl', 0.6], [123.7, 'boy', 0.5], [124.5, 'kids', 0.5], [126.8, 'girl'], [129.2, 'girl'], [131.0, 'boy', 0.5], [131.8, 'kids'], [135.5, 'santa', 0.5], [136.8, 'camera', 0.8]], 122, 144.5); // P11: head and eyes on the lens to the end
  mood('mommy', [[122.9, 'joy']], 122.5, 123.2);
  for (const n of ['girl', 'boy', 'mommy', 'santa']) { delete c[n].path; delete c[n].lookSlow; }
}

const keyed = (keys, t) => { let v = 0; for (let i = 0; i < keys.length; i++) { const k = keys[i]; if (k.t > t) break; const prev = i ? keys[i - 1].v : 0; v = prev + (k.v - prev) * ease((t - k.t) / max(1e-3, k.d)); } return v; };

export class Santa9Stage extends Santa8Stage {
  static async create(assetsByName) {
    // a wider margin so the straight chords between the arc waypoints around the tree stay >= 3.6 m from the trunk (Santa8 left a 4 cm dip at 89 s)
    const mg = TREE_FIX.margin; TREE_FIX.margin = 0.38; let s; try { s = await Santa8Stage.create(assetsByName); } finally { TREE_FIX.margin = mg; }
    Object.setPrototypeOf(s, Santa9Stage.prototype);
    restage9(s.story);
    s.set9 = null; s.fx9 = null;
    const M = await load('Santa9Set.js'); if (M?.installSet) s.set9 = await M.installSet(s, THREE, assetsByName);
    const F = await load('Santa9Fx.js'); if (F?.installFx) s.fx9 = await F.installFx(s, THREE);
    return s;
  }

  // ----- named places -----
  spot(name, P) {
    switch (name) {
      case 'door': return V(-8.55, 1.0, -1.0);
      case 'bauble': return V(-8.55, 1.2, -2.85);
      case 'boots': return V(12.2, 0.15, -0.8);
      case 'switch': return V(8.45, 1.15, -6.45);
      default: { const sp = this.set9?.spots?.[name]; if (sp && !Array.isArray(name)) return Array.isArray(sp) ? V(...sp) : sp.clone(); return super.spot(name, P); }
    }
  }

  /** the door's open fraction (the set's own function, so the hand and the leaf never disagree) */
  doorFrac(t) { const f = this.set9?.doorOpenAt?.(t); return f == null ? ease((t - 26.0) / 0.7) : (f > 1.6 ? f / (PI / 2) : f); }
  handlePoint(t) { const a = this.doorFrac(t) * PI / 2; const hx = -9.1, hz = -1.0; return V(hx + 0.98 * cos(a) + 0.12 * sin(a), 0.95, hz + 0.98 * sin(a) - 0.12 * cos(a)); }

  // ----- the cameras: a fixed eye that looks at a moving thing (the dream shot 5) -----
  camera(cam, shot, u, D) {
    const c = shot.camera?.glow || {};
    if (!c.lookFollow) return super.camera(cam, shot, u, D);
    const k = ease((u - (c.delay || 0)) / max(0.1, (c.move || D) - (c.delay || 0))); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const pos = mix(c.from, c.to); const f = this.followPoint(c.lookFollow, (shot.start_override ?? 0) + u); const look = f.clone().add(mix(c.look || [0, 0, 0], c.look2));
    cam.fov = (c.fov || 36) + ((c.fov2 || c.fov || 36) - (c.fov || 36)) * k; cam.near = 0.05; cam.far = 120; cam.updateProjectionMatrix();
    pos.x += sin(u * 0.45) * 0.004; pos.y += sin(u * 0.37) * 0.003;
    cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true); this.lookAt = look;
    return { look, d: pos.distanceTo(look) };
  }

  // ----- who stands where: the V6 spread offsets are off in the V7-blocked windows -----
  gait(P, spec, t) {
    const name = Object.keys(this.actors).find((n) => this.actors[n] === P);
    let g;
    if (name !== 'santa' && !this.fixOff && NO_SPREAD.some(([a, b]) => t >= a && t < b)) { this.fixOff = {}; try { g = super.gait(P, spec, t); } finally { this.fixOff = null; } } else g = super.gait(P, spec, t);
    if (name === 'girl' && t >= 23.6 && t < 25.4) { // she rises on her toes to reach the glass (the sill is at her shoulder)
      const w = ramp(t, 23.7, 24.1) * (1 - ramp(t, 25.0, 25.3)); if (w > 0) { g.bob = (g.bob || 0) + 0.045 * w; g.feet = { l: { p: g.feet.l.p.clone(), pitch: (g.feet.l.pitch || 0) + 0.55 * w }, r: { p: g.feet.r.p.clone(), pitch: (g.feet.r.pitch || 0) + 0.55 * w } }; g.feet.l.p.y += 0.025 * w; g.feet.r.p.y += 0.025 * w; }
    }
    return g;
  }

  /** Santa's extra moves, all pure functions of time: the dance (38-41.75), the heel-lifts of shot 48. */
  santaGait(P, spec, t) {
    const g = super.santaGait(P, spec, t);
    const H = P.H; let down = 0, hop = 0; const rot = (p, a) => { const dx = p.x - g.root.x, dz = p.z - g.root.z; p.x = g.root.x + dx * cos(a) + dz * sin(a); p.z = g.root.z - dx * sin(a) + dz * cos(a); };
    const feet = { l: g.feet.l, r: g.feet.r }; const own = (s) => { feet[s] = { p: feet[s].p.clone(), pitch: feet[s].pitch }; return feet[s]; };
    let ryAdd = 0;
    if (t >= 37.95 && t < 42.0) {
      down += 0.075 * bell(t, 37.98, 38.3);
      for (const b of DANCE.beats) down += 0.012 * bell(t, b - 0.16, b + 0.16);
      // left heel-tap forward 0.15 m on the beat 39.35, back on 39.88
      const tap = ramp(t, 39.14, 39.35) * (1 - ramp(t, 39.35, 39.88));
      if (tap > 0) { const f = own('l'); const fw = V(sin(g.ry), 0, cos(g.ry)); f.p.addScaledVector(fw, 0.15 * tap); f.p.y += 0.012 * tap; f.pitch = -0.42 * tap; }
      // side-step right to (-1.83,-0.48) at 39.88, back at 40.42
      const w = (x) => ramp(x, 39.55, 39.88) * (1 - ramp(x, 40.1, 40.42)); const dx = 0.15, dz = 0.04;
      if (w(t) > 0 || abs(w(t + 0.08)) > 0 || abs(w(t - 0.08)) > 0) {
        g.root = g.root.clone(); g.root.x += dx * w(t); g.root.z += dz * w(t);
        for (const [s, off] of [['l', 0.07], ['r', -0.07]]) { const f = own(s); const ww = w(t + off); const v = abs(w(t + off + 0.02) - w(t + off - 0.02)) / 0.04; f.p.x += dx * ww; f.p.z += dz * ww; f.p.y += 0.04 * min(1, v / 1.6); }
      }
      // the twirl 40.95-41.62 (full turn, arms open), a small hop landing 41.48
      const tw = ease((t - 40.95) / 0.67); if (t >= 40.95 && t < 41.62) ryAdd = 2 * PI * tw;
      hop = 0.06 * bell(t, 41.28, 41.48);
    }
    if (t >= 114.3 && t < 116.5) for (const b of HEEL) { const e = bell(t, b - 0.13, b + 0.13); if (e > 0) { for (const s of ['l', 'r']) { const f = own(s); f.pitch = (f.pitch || 0) + 0.5 * e; f.p.y += 0.02 * e; } down -= 0.015 * e; } }
    if (!down && !hop && !ryAdd && feet.l === g.feet.l && feet.r === g.feet.r && g.root === g.root) return g;
    const out = { ...g, feet, bob: g.bob - down + hop };
    if (hop) for (const s of ['l', 'r']) { const f = own(s); f.p.y += hop; }
    if (ryAdd) { out.ry = g.ry + ryAdd; for (const s of ['l', 'r']) rot(own(s).p, ryAdd); }
    return out;
  }

  /** the lean of the upper body (radians, forward), keyed per cast member */
  body(name, t) {
    super.body(name, t);
    const k = this.story.cast[name].lean9; if (!k) return;
    const v = keyed(k, t); if (abs(v) < 1e-4) return; const P = this.actors[name];
    P.turn(P.b.spine, v * 0.45, 0, 0); P.turn(P.b.spine1, v * 0.35, 0, 0); P.turn(P.b.spine2, v * 0.2, 0, 0);
  }

  line(t) { this._lines ||= DATA.lines.map((l) => ({ ...l, who: ['girl', 'boy'].filter((n) => SINGERS[n].includes(l.i)) })); return this._lines.find((q) => q.who.length && t >= q.start - 0.02 && t < q.end + 0.05) || null; }

  /** the present is held close to the chest so the child's short arms (0.25 m) can really carry it with both hands under it */
  childHold(P) { return this.shoulderMid(P).addScaledVector(this.fwd(P), 0.13).add(V(0, -0.08, 0)); }
  childChest(P) { return this.shoulderMid(P).addScaledVector(this.fwd(P), 0.12).add(V(0, -0.1, 0)); }

  // ----- gestures with a real target -----
  fwdOf(P) { return V(sin(P.ryNow ?? 0), 0, cos(P.ryNow ?? 0)); }
  /** centre of Santa's coat, on the floor plane */
  coatCentre() { const S = this.actors.santa; return S.b.hips.getWorldPosition(V()).add(S.b.spine1.getWorldPosition(V())).multiplyScalar(0.5); }
  hugPoint(P, s, T) {
    const S = this.actors.santa; const c = this.coatCentre(); const kid = P.rootNow; const dir = V(kid.x - c.x, 0, kid.z - c.z).normalize();
    const tan = V(-dir.z, 0, dir.x); const lat = V(cos(P.ryNow), 0, -sin(P.ryNow)).multiplyScalar(s === 'l' ? 1 : -1); const Tn = tan.dot(lat) >= 0 ? tan : tan.clone().negate();
    const front = Tn.dot(this.fwdOf(S)) >= 0; const a = front ? 0.3 : 0.6; const R = T?.R ?? 0.3;
    const p = c.clone().addScaledVector(dir, R * cos(a)).addScaledVector(Tn, R * sin(a)); p.y = 0.55 + (front ? 0.03 : -0.03);
    return { p, palm: dir.clone().negate() };
  }
  gesture(P, s, k, t) {
    const side = s === 'l' ? 1 : -1; const dir = (x, y, z) => V(side * x, y, z).applyQuaternion(P.q).normalize(); const rel = (x, y, z) => P.b[`${s}Arm`].getWorldPosition(V()).add(V(side * x, y, z).multiplyScalar(P.m[s].arm).applyQuaternion(P.q));
    switch (k.g) {
      case 'touch9': return { p: V(...k.to), curl: 0.3, palm: V(0, -1, 0), roll: 1.0, bend: 0.45 };
      case 'handle9': return { p: this.handlePoint(t), curl: 0.5, palm: V(0, 0, 1), roll: 0.9, bend: 0.5 };
      case 'trace9': { const u = ramp(t, 24.05, 25.25); return { p: V(-10.27 + 0.41 * u, 0.76 - 0.1 * u, -1.04), curl: 0.3, palm: V(0, 0, -1), roll: 1.1, bend: 0.5 }; }
      case 'backpat9': { const B = this.actors[k.who]; const f = this.fwdOf(B); const tap = 0.012 * (0.5 + 0.5 * sin(t * PI * 3.2)); const p = B.rootNow.clone().addScaledVector(f, -(0.09 + tap)); p.y = B.H * 0.47; return { p, curl: 0.1, palm: f, roll: 1.0, bend: 0.5 }; }
      case 'shoulder9': { const B = this.actors[k.who]; const sh = ['l', 'r'].map((q) => B.b[`${q}Arm`].getWorldPosition(V())).sort((a, b) => a.distanceTo(P.b[`${s}Arm`].getWorldPosition(V())) - b.distanceTo(P.b[`${s}Arm`].getWorldPosition(V())))[0]; const out = sh.clone().sub(B.rootNow).setY(0).normalize(); const tap = 0.012 * (0.5 + 0.5 * sin(t * PI * 3.2)); return { p: sh.clone().addScaledVector(out, 0.09 + tap).add(V(0, -0.01, 0)), curl: 0.1, palm: V(0, -1, 0), roll: 1.0, bend: 0.5 }; }
      case 'cupear9': return { p: P.headPoint().add(V(-0.19, -0.01, 0.0).applyQuaternion(P.q)), curl: 0.4, palm: dir(0.2, 0, 1), roll: 1.0, bend: 0.5 };
      case 'chin9': return { p: P.headPoint().add(V(side * 0.035, -0.23, 0.17).applyQuaternion(P.q)), curl: 0.3, palm: dir(-1, 0, 0.2), roll: 0.8, bend: 0.5 };
      case 'hat9': return { p: P.headPoint().add(V(-0.12, 0.13, 0.1).applyQuaternion(P.q)), curl: 0.4, palm: dir(1, 0, 0), roll: 0.9, bend: 0.5 };
      case 'tada': return { p: rel(0.45, 0.8, 0.22), curl: 0.05, palm: dir(0, 0.3, 1), roll: 1.1, bend: 0.4 };
      case 'switch9': return { p: V(8.45, 1.15, -6.45), curl: 0.4, palm: V(0, 0, 1), roll: 1.0, bend: 0.5 };
      case 'hug9': { const h = this.hugPoint(P, s); return { p: h.p, curl: 0.15, palm: h.palm, roll: 1.1, bend: 0.5 }; }
      case 'sback9': { const B = this.actors[k.who]; const c = this.coatCentre(); const away = V(B.rootNow.x - c.x, 0, B.rootNow.z - c.z).normalize(); const p = B.rootNow.clone().addScaledVector(away, 0.07); p.y = B.H * 0.45; return { p, curl: 0.2, palm: away.clone().negate(), roll: 1.0, bend: 0.5 }; }
      default: return super.gesture(P, s, k, t);
    }
  }

  pose(t, camera, solo = null, building = false) {
    super.pose(t, camera, solo, building);
    if (building) return;
    this.set9?.update?.(t, camera); this.fx9?.update?.(t, camera);
  }

  /** nod for Santa's hat; Mommy's goodbye look at the lens is exact (no 8% gain, no wobble) so head and eyes meet the lens */
  face(name, t) {
    const exact = name === 'mommy' && t >= 136.8 && t <= 144.3; const P = this.actors[name]; const orig = P.look;
    if (exact) P.look = (yaw, pitch) => orig.call(P, yaw / 0.92, pitch / 0.9, 0, 0);
    try { super.face(name, t); } finally { if (exact) P.look = orig; }
    if (name === 'santa') { const nod = 0.2 * bell(t, 38.78, 39.05); if (nod > 0) P.look(0, 0, 0, nod); }
  }
}
