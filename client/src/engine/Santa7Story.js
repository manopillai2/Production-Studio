// "Where Is Santa?" Version 7 (episode 4, "Peekaboo Valley"): the story as pure data and pure functions of song time.
// No three.js in this file, so `node tools/.../test` can import it and measure every walk (speeds, stretched moves).
// Plan: projects/ep04-where-is-santa-hq/PLAN.md (+ PLAN-B, PLAN-C). Coordinates: metres, x east, z south (toward the main
// camera), y up. Heading `ry`: 0 faces +z (south), PI/2 faces +x (east), PI faces north, -PI/2 faces west.
const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
export const clamp01 = (x) => min(1, max(0, x));
export const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
export const mixN = (a, b, w) => a + (b - a) * w;
export const mixA = (a, b, w) => a + atan2(sin(b - a), cos(b - a)) * w;
export const win = (t, a, b, i = 0.5, o = i) => min(ramp(t, a, a + i), 1 - ramp(t, b - o, b));
/** Keyed values that never jump: each cue blends from wherever the earlier ones had got to. */
export function chain(keys, t, value, mix) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  let j = i; while (j > 0 && t - keys[j].t < (keys[j].d ?? 0.8)) j--;
  let v = value(keys[j]); for (let m = j + 1; m <= i; m++) v = mix(v, value(keys[m]), ease((t - keys[m].t) / max(1e-3, keys[m].d ?? 0.8)));
  return v;
}
export const last = (keys, t) => { let k = keys[0]; for (const q of keys) if (q.t <= t) k = q; return k; };
export const num = (keys, t) => chain(keys, t, (k) => k.v, mixN);

// ---------- named places (world points; the set builder may carry the same names in valley().spots) ----------
export const SPOT = {
  b1: [8.0, 1.5, -20.0], d1: [-0.6, 1.5, -6.9], log: [-5.4, 1.4, -3.6], bale: [-10.6, 1.25, -3.1], baleTop: [-10.6, 1.0, -3.3],
  wrongBirch: [-2.4, 2.0, -3.0], sleighBack: [-6.5, 1.0, -1.6], ears: [-9.9, 1.35, -1.9], hill: [14, 2.0, 0.0],
  prints1: [4.9, 0.0, 0.4], trail: [-3.0, 0.2, 0.3], trail2: [0.4, 0.1, 0.2],
  present1: [-14.0, 0.13, 3.9], present2: [-14.9, 0.11, 3.8], fir: [-14.5, 0.9, 3.2], star: [30, 40, -40],
  step: [-7.1, 0.3, -1.0], village: [45, 7, -30], santaOut: [-3.8, 1.4, -7.0], boots: [-3.8, 0.1, -7.0], baleEnd: [-9.7, 0.7, -3.0],
  sledge: [7.6, 0.3, -0.8], sleighFront: [-8.0, 0.9, -1.6],
};
/** Marks of the cast (x, z) from the plan; start marks, then the shore stop, copse, C4 marks, watch point. */
export const MARK = {
  p1: { girl: [5.5, 0.8], boy: [4.6, 1.3], mommy: [6.6, 0.3] }, // boy WEST of the girl (he leads the walk west, never crosses in front of her)
  shore: { girl: [1.2, 1.0], boy: [0.2, 1.7], mommy: [2.3, 1.0] }, // boy ahead (west), girl middle, Mommy east: >= 0.9 m between every pair
  c4: { girl: [-9.0, -0.75], boy: [-8.4, -0.1], mommy: [-8.9, 0.95] }, // boy SE of the girl: from the west and south-west cameras of C4 they stand side by side, not in line
  meet: { girl: [-7.45, -0.8], boy: [-7.9, 0.0], mommy: [-8.2, 0.9] }, // order north to south (girl, boy, Mommy) is kept from the C4 marks to the fir
  watch: { girl: [-13.7, 2.0], boy: [-12.8, 3.0], mommy: [-11.9, 3.9] },
};
export const SANTA_MARK = {
  b1: [8.0, -21.2], d1: [-2.3, -7.85] /* behind the drift ridge (drift centre -1.8) */, d1Out: [-3.8, -7.0], log: [-5.4, -4.65],
  bale: [-10.6, -3.8], pat: [-9.55, -2.55], hide2: [-5.9, -2.6], meet: [-6.6, -0.45], step: [-7.1, -0.5],
};
export const PAT_T = [82.50, 83.62];
/** Takeoff and flight of the reindeer (deer centre): ground points, then timed flight waypoints [t, x, y, z]. */
export const GROUND = [[-3.0, 0, -1.6], [-9.4, 0, -1.6], [-12.4, 0, -1.7], [-16.0, 0, -1.0], [-18.8, 0, -0.2]];
export const FLIGHT = [
  [112.0, -23.5, 2.2, 0.8], [113.4, -28.5, 6.8, -2.5], [115.0, -27.0, 10.0, -9.5], [116.4, -21.0, 11.5, -15.0], [117.6, -15.0, 10.8, -10.5],
  [118.24, -14.0, 9.0, -6.5], [119.4, -14.0, 5.8, -1.0], [120.5, -13.6, 4.5, 2.8], [121.4, -12.2, 4.9, 4.6], [122.5, -11.4, 5.3, 5.8],
  [124.5, -3.0, 10.0, 1.5], [127.5, 10.0, 14.0, -12.0], [129.5, 2.0, 15.5, -20.0], [131.2, -8.0, 14.5, -14.0], [133.5, 2.0, 14.0, -4.0],
  [136.5, 18.0, 17.0, -12.0], [140.0, 40.0, 24.0, -30.0], [144.2, 70.0, 34.0, -60.0],
];
/** Ground speed profile of the reindeer: [t, speed m/s] knots, linear between them; the canter speed is solved by the stage
 *  so that the ground run ends exactly at the lift point (it must stay <= 3.2). */
export const DEER_T = { walk0: 103.4, trot0: 106.65, canter0: 109.05, lift: 110.9 };
export const YAW = { west: 3.159, munch: 2.43 }; // deer body yaw (forward = (cos, 0, -sin)); west = along the takeoff path
export const FIR_LIGHTS = 122.48;

// ---------- planning walks: speeds are enforced, never assumed ----------
const segs = (pts) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return cum; };
/** Plan every move of one actor. cap = fastest walk speed (m/s, peak of the trapezoid), run = fastest run. Moves are sequential;
 *  a move that would exceed the cap is stretched (`stretch` seconds, listed by the test) instead of speeding up. */
export function plan(spec, cap, run = 1.0) {
  if (spec.path) return spec.path;
  const out = []; let here = spec.at, ry = spec.ry, end = -1e9;
  for (const m of spec.moves) {
    const pts = [here, ...(m.via || []), m.to]; const cum = segs(pts); const D = cum.at(-1);
    const c = m.run ? run : (m.cap ?? cap); const r = m.ramp ?? (m.run ? 0.15 : 0.3);
    const t0 = max(m.t0, end); let t1 = m.t1 + (t0 - m.t0);
    if (m.jump) t1 = max(t1, t0 + 0.05); else if (D > 0.04 && !m.free) t1 = max(t1, t0 + D / c + r);
    out.push({ ...m, t0, t1, from: [...here], pts, cum, D, fromRy: ry, toRy: m.ry ?? ry, r, stretch: t1 - (m.t1 + t0 - m.t0), late: t0 - m.t0 });
    end = t1; here = m.to; ry = m.ry ?? ry;
  }
  return (spec.path = out);
}
const dist = (M, t) => {
  const T = M.t1 - M.t0, u = clamp01((t - M.t0) / T) * T; const r = min(M.r, T / 2);
  if (r < 1e-3) return M.D * u / T; const v = M.D / (T - r);
  if (u < r) return v * u * u / (2 * r); if (u < T - r) return v * (r / 2 + u - r); return M.D - v * (T - u) * (T - u) / (2 * r);
};
/** Point and heading at distance d along a move's polyline. */
export function polyAt(M, d) {
  const n = M.pts.length; let i = 1; while (i < n - 1 && M.cum[i] < d) i++;
  const a = M.pts[i - 1], b = M.pts[i]; const L = M.cum[i] - M.cum[i - 1] || 1; const w = clamp01((d - M.cum[i - 1]) / L);
  return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, atan2(b[0] - a[0], b[1] - a[1])];
}
/** Where an actor is at song time t: {x, z, ry, M (the move), d (distance along it), moving, heading}. */
export function track(spec, t) {
  let M = null, p = spec.at, ry = spec.ry;
  for (const m of spec.path) { if (m.t0 > t) break; M = m; p = m.to; ry = m.toRy; }
  if (!M) return { x: p[0], z: p[1], ry, M: null, moving: false, d: 0, heading: ry, face: 0 };
  if (t >= M.t1 || M.jump) return { x: M.to[0], z: M.to[1], ry: M.toRy, M, moving: false, d: M.D, heading: ry, face: 0 };
  if (M.D < 0.04) { const e = ease((t - M.t0) / (M.t1 - M.t0)); return { x: M.from[0], z: M.from[1], ry: mixA(M.fromRy, M.toRy, e), M, moving: false, d: 0, heading: M.fromRy, face: 0, turning: true }; }
  const d = dist(M, t); const [x, z, hd] = polyAt(M, d); const e = d / M.D;
  const face = min(ramp(t, M.t0, M.t0 + 0.75), 1 - ramp(t, M.t1 - 0.75, M.t1)) * clamp01((M.D - 0.25) / 0.35);
  return { x, z, ry: mixA(mixA(M.fromRy, M.toRy, e), hd, face), M, moving: !M.free, d, heading: hd, face };
}
/** Largest speed (m/s) over 0.2 s windows, ignoring hidden/free moves. For tests. */
export function maxSpeed(spec, t0 = 0, t1 = 144.16, windows = []) {
  let best = 0, at = 0;
  for (let t = t0; t < t1; t += 0.05) {
    const a = track(spec, t), b = track(spec, t + 0.2); if (a.M?.free || b.M?.free) continue;
    if (a.M?.jump || b.M?.jump) continue;
    const v = hypot(b.x - a.x, b.z - a.z) / 0.2; if (v > best) { best = v; at = t; }
  }
  return { v: best, t: at };
}

// ---------- the story ----------
const L2 = (a, b) => [a, b];
const HOS = [[13.04, 13.26, 13.40], [32.18, 32.26, 32.48], [51.06, 51.20, 51.70], [70.04, 70.22, 70.38], [89.12, 89.40, 89.60], [116.30, 116.56, 116.84]];
const BELLS = [13.96, 33.04, 52.00, 70.92, 89.94, 117.38];
const SANTAS = [16.68, 35.60, 54.52, 73.12, 92.74, 122.48];
const HERE = [17.12, 36.24, 55.14, 74.12, 93.16, 123.68];
const WHERE = [8.20, 27.32, 46.78, 65.20, 83.94, 111.28];
const SPOTW = [11.22, 30.32, 49.28, 68.22, 87.22, 114.68];
export const CHORUS = { HOS, BELLS, SANTAS, HERE, WHERE, SPOTW, PEAK: [0.35, 0.45, 0.55, 0.65, 0.80, 1.00], FLAKES: [200, 150, 150, 250, 400, 1200] };
export const DELAY = { boy: 0.15, girl: 0.25, mommy: 0.40 }; // reactions (G14)
export const REACT = [6.6, 15.52, 35.6, 54.0, 58.16, 69.0, 73.0, 76.4, 85.2, 90.4, 110.9, 120.5, 131.5];
/** Santa's windows when he is hidden because he is between hiding places (plus U3, a third short one, see hooks.md). */
export const HIDE = [[18.6, 27.3], [46.8, 48.7], [55.9, 66.0]];

export function buildStory() {
  const K = (t, v, d) => ({ t, ...v, d });
  const cast = {}; const sorters = [];
  const who = (n, at, ry) => (cast[n] = { at, ry, moves: [], look: [K(0, { at: 'camera' })], mood: [K(0, { m: 'smile' })], hands: { l: [K(0, { g: 'rest' })], r: [K(0, { g: 'rest' })] }, kneel: [K(0, { v: 0 })], crouch: [K(0, { v: 0 })], tilt: [K(0, { v: 0 })], lean: [K(0, { v: 0 })], dips: [], hops: [], wiggle: [], stomps: [], hide: [] });
  who('girl', MARK.p1.girl, 2.95); who('boy', MARK.p1.boy, 3.2); who('mommy', MARK.p1.mommy, 3.35); who('santa', SANTA_MARK.b1, 0);
  const mv = (n, t0, t1, to, ry, o = {}) => cast[n].moves.push({ t0, t1, to, ry, ...o });
  const look = (n, t, at, d = 0.8) => cast[n].look.push(K(t, { at }, d));
  const mood = (n, t, m) => cast[n].mood.push(K(t, { m }, 0.4));
  const hand = (n, s, t, g, o = {}, d = 0.7) => cast[n].hands[s].push(K(t, { g, ...o }, d));
  const both = (n, t, g, o = {}, d = 0.7) => { hand(n, 'l', t, g, o, d); hand(n, 'r', t, g, o, d); };
  const kneel = (n, t, v, d = 0.8) => cast[n].kneel.push(K(t, { v }, d));
  const crouch = (n, t, v, d = 0.7) => cast[n].crouch.push(K(t, { v }, d));
  const tilt = (n, t, v, d = 0.8) => cast[n].tilt.push(K(t, { v }, d));
  const lean = (n, t, v, d = 0.6) => cast[n].lean.push(K(t, { v }, d));
  const dip = (n, t, h = 0.02) => cast[n].dips.push([t, h]);          // knee bounce: the body sinks h and comes back in 0.3 s
  const hop = (n, t, h = 0.03) => cast[n].hops.push([t, h]);          // small jump up h
  const wig = (n, a, b, amp = 0.07) => cast[n].wiggle.push([a, b, amp]);

  // ================= blocking (moves first: planning tells where everyone is at any time) =================
  // GIRL
  mv('girl', 19.32, 20.0, MARK.p1.girl, -2.24); mv('girl', 21.3, 22.5, MARK.p1.girl, 0.15);
  mv('girl', 22.8, 33.2, MARK.shore.girl, PI, { via: [[3.0, 1.1]] });
  mv('girl', 36.6, 37.4, MARK.shore.girl, 2.3); mv('girl', 37.9, 38.8, MARK.shore.girl, 3.45);
  mv('girl', 46.0, 58.2, [-4.3, -0.3], -1.98, { via: [[-2.0, 0.9]] });
  mv('girl', 58.4, 67.3, MARK.c4.girl, -0.8, { via: [[-6.9, -0.2]] });
  mv('girl', 74.8, 75.7, MARK.c4.girl, -2.56); mv('girl', 83.5, 84.4, MARK.c4.girl, -0.7);
  mv('girl', 86.5, 90.0, [-8.8, -0.75], -0.5);
  mv('girl', 90.5, 93.4, MARK.meet.girl, 1.25);
  mv('girl', 97.4, 111.2, MARK.watch.girl, -1.3);
  mv('girl', 126.0, 132.0, [-14.1, 4.75], 2.4, { via: [[-12.7, 4.6]] }); mv('girl', 134.8, 135.8, [-14.1, 4.75], -1.4);
  // BOY
  mv('boy', 19.32, 20.0, MARK.p1.boy, -2.6);
  mv('boy', 21.2, 25.0, [3.7, 1.4], -1.57); mv('boy', 25.4, 27.3, [2.0, 1.55], -1.57, { run: true });
  mv('boy', 27.5, 33.2, MARK.shore.boy, PI);
  mv('boy', 45.0, 58.2, [-5.3, 0.3], -1.9, { via: [[-1.5, 1.0]] });
  mv('boy', 58.3, 67.6, MARK.c4.boy, -0.7, { via: [[-6.5, 0.7]] });
  mv('boy', 74.8, 75.7, MARK.c4.boy, -2.5); mv('boy', 83.5, 84.4, MARK.c4.boy, -0.6);
  mv('boy', 86.5, 90.0, [-8.5, -0.05], -0.5);
  mv('boy', 91.0, 93.4, MARK.meet.boy, 1.82);
  mv('boy', 98.0, 106.6, [-10.9, 1.9], -2.3); mv('boy', 106.7, 108.4, [-12.3, 2.6], -2.3, { run: true }); mv('boy', 108.5, 111.2, MARK.watch.boy, -1.4);
  mv('boy', 125.0, 126.6, [-13.1, 3.3], -1.6);
  // MOMMY
  mv('mommy', 19.32, 22.0, [6.0, 0.0], 3.1);
  mv('mommy', 22.8, 33.2, MARK.shore.mommy, PI, { via: [[4.6, 1.1]] });
  mv('mommy', 45.4, 64.0, MARK.c4.mommy, -0.9, { via: [[-2.0, 2.3], [-5.5, 1.9]] });
  mv('mommy', 99.0, 111.2, MARK.watch.mommy, -1.2);
  // SANTA
  const S = cast.santa; S.hide = HIDE.map((h) => [...h]);
  mv('santa', 18.6, 27.3, SANTA_MARK.d1, 0.25, { free: true, ramp: 0 });
  mv('santa', 36.1, 38.95, SANTA_MARK.d1Out, 0.15);
  mv('santa', 45.4, 46.8, [-4.3, -7.0], -1.2);
  mv('santa', 46.8, 48.7, SANTA_MARK.log, 0.3, { free: true, ramp: 0 });
  mv('santa', 55.9, 66.0, SANTA_MARK.bale, 0.0, { free: true, ramp: 0 });
  mv('santa', 79.3, 82.3, SANTA_MARK.pat, -0.35, { via: [[-9.75, -3.9]] });
  mv('santa', 83.9, 89.3, SANTA_MARK.hide2, 1.0, { via: [[-8.2, -2.8]], tiptoe: true });
  mv('santa', 89.3, 93.4, SANTA_MARK.meet, -1.5, { via: [[-5.7, -1.2]] });
  mv('santa', 99.9, 101.7, SANTA_MARK.step, PI);
  // plan (caps: children 0.5, boy run 1.0, Mommy 0.55, Santa 0.7)
  plan(cast.girl, 0.5); plan(cast.boy, 0.5, 1.0); plan(cast.mommy, 0.55); plan(cast.santa, 0.7);
  const at = (n, t) => track(cast[n], t);
  const handFor = (n, t, p) => { const a = at(n, t); const l = (p[0] - a.x) * cos(a.ry) - (p[2] - a.z) * sin(a.ry); return l > 0 ? 'l' : 'r'; }; // left = (cos ry, -sin ry)
  const P3 = (name) => SPOT[name] || name;

  // ================= everybody: reactions =================
  const react = (E, f, who = ['boy', 'girl', 'mommy']) => { for (const n of who) f(n, E + DELAY[n]); };
  // ---- Intro 0-8.20 ----
  for (const n of ['girl', 'boy', 'mommy']) look(n, 0, 'hill', 0.8);
  both('girl', 2.05, 'cheer', {}, 0.45); both('girl', 3.1, 'rest', {}, 0.8); hop('girl', 2.05, 0.04);
  look('girl', 3.2, 'sledge', 0.8);
  react(6.6, (n, t) => { look(n, t, 'b1', 0.9); mood(n, t, 'curious'); });
  // ---- choruses ----
  const chorus = (ci, o = {}) => {
    const w0 = WHERE[ci], sp = SPOTW[ci], hos = HOS[ci], bells = BELLS[ci], san = SANTAS[ci], here = HERE[ci];
    const kids = ['girl', 'boy', 'mommy'];
    const dl = { girl: 0, boy: 0.15, mommy: 0.3 };
    for (const n of kids) {
      const d = dl[n];
      // Where is Santa? Where, oh where?: palms up at waist, look left (+0.8 s) then right (+1.7 s)
      both(n, w0 + d, 'up', {}, 0.7); look(n, w0 + 0.8 + d, 'left', 0.8); look(n, w0 + 1.7 + d, 'right', 0.8);
      // Can you spot him over there?: one slow point at the real target, hand on the target side
      const tgt = o.target[n] || o.target.all; const side = handFor(n, sp, P3(tgt)); const sp0 = sp - 0.3 + d;
      hand(n, side, sp0, 'point', { to: tgt }, 0.6); hand(n, side === 'l' ? 'r' : 'l', sp0, 'rest', {}, 0.6); look(n, sp0 - 0.1, tgt, 0.8);
      hand(n, side, hos[0] - 0.55, 'rest', {}, 0.55);
      // Ho, ho, ho!: hands on the tummy, a 2 cm knee bounce on each ho (Mommy only in the final chorus)
      if (n !== 'mommy' || ci === 5) { both(n, hos[0] - 0.3, 'tummy', {}, 0.3); for (const h of hos) dip(n, h + d * 0.3, 0.02); }
      look(n, hos[0] + 0.1, 'camera', 0.6);
      // The bells are near: head tilt 10 deg, eyes up, hands together at chest
      tilt(n, bells - 0.1 + d, 0.175, 0.7); both(n, bells - 0.15 + d, 'together', {}, 0.5); look(n, bells + d, 'up', 0.8);
      both(n, bells + 1.3, 'rest', {}, 0.7); tilt(n, bells + 1.5, 0, 0.7);
    }
    // Look who's coming! Santa's here!: arms open at chest height (after the reaction delay), a 3 cm hop on "here"
    react(o.event, (n, t) => { look(n, t, 'santa', 0.6); mood(n, t + 0.1, ci === 5 ? 'wonder' : 'joy'); });
    for (const n of kids) { const d = DELAY[n]; if (ci === 5) continue; both(n, san + d - 0.05, 'open', {}, 0.45); hop(n, here + (n === 'girl' ? 0 : n === 'boy' ? 0.1 : 0.2), 0.03); both(n, here + 1.5, 'rest', {}, 0.8); look(n, here + 1.3, 'camera', 0.8); }
  };
  chorus(0, { target: { all: 'b1' }, event: 15.52 });
  chorus(1, { target: { all: 'd1' }, event: 35.6 });
  chorus(2, { target: { girl: 'wrongBirch', boy: 'wrongBirch', mommy: 'log' }, event: 54.0 });
  chorus(3, { target: { all: 'baleTop' }, event: 73.0 });
  chorus(4, { target: { girl: 'bale', boy: 'bale', mommy: 'bale' }, event: 90.4 });
  // C6: they scan the sky, point at the small circling sleigh, bounce (Mommy too), open arms, hop on "here"
  { const ci = 5; const w0 = WHERE[ci], sp = SPOTW[ci], hos = HOS[ci]; const kids = ['girl', 'boy', 'mommy']; const dl = { girl: 0, boy: 0.15, mommy: 0.3 };
    for (const n of kids) { const d = dl[n];
      both(n, w0 + d, 'up', {}, 0.7); look(n, w0 + 0.8 + d, 'skyL', 0.8); look(n, w0 + 1.7 + d, 'skyR', 0.8);
      const side = handFor(n, sp, [-20, 7, -8]); hand(n, side, sp - 0.5 + d, 'pointUp', { to: 'sleigh' }, 0.7); look(n, sp - 0.4 + d, 'sleigh', 0.8); hand(n, side, hos[0] - 0.5, 'rest', {}, 0.6);
      both(n, hos[0] - 0.3, 'tummy', {}, 0.3); for (const h of hos) dip(n, h + d * 0.3, 0.02);
      tilt(n, BELLS[5] - 0.1 + d, 0.175, 0.7); both(n, BELLS[5] - 0.15 + d, 'together', {}, 0.5); look(n, BELLS[5] + d, 'sleigh', 0.9); both(n, BELLS[5] + 1.0, 'rest', {}, 0.6); tilt(n, BELLS[5] + 1.2, 0, 0.7);
      look(n, 118.24 + d, 'sleighLook', 0.7); // Look who's coming: freeze and lean toward the sound, eyes follow the sleigh
    }
    lean('girl', 118.3, 0.12, 0.7); lean('boy', 118.45, 0.12, 0.7); lean('mommy', 118.7, 0.1, 0.7); lean('girl', 119.9, 0, 0.7); lean('boy', 120.0, 0, 0.7); lean('mommy', 120.1, 0, 0.7);
    for (const n of kids) { const d = DELAY[n]; mood(n, 119.6 + d, 'wonder'); mood(n, 120.5 + d, 'joy'); both(n, 120.4 + d, 'up', {}, 0.6); both(n, 120.9 + d, 'rest', {}, 0.7); }
    // Santa's here! (held 122.48): arms open at chest height, hop on 123.0 (boy) and "here" 123.68 (girl); Mommy hand on heart
    both('girl', 122.4, 'open', {}, 0.5); hop('girl', 123.68, 0.03); both('boy', 122.6, 'open', {}, 0.5); hop('boy', 123.0, 0.03); hand('mommy', 'r', 122.7, 'heart', {}, 0.6); hand('mommy', 'l', 122.7, 'rest', {}, 0.6);
    for (const n of kids) look(n, 122.2 + DELAY[n], 'sleigh', 0.7);
    look('girl', 123.5, 'camera', 0.8); look('boy', 124.2, 'camera', 0.8); look('mommy', 124.0, 'sleigh', 0.8);
    both('girl', 125.5, 'rest', {}, 1.0); both('boy', 125.5, 'rest', {}, 1.0);
  }
  // ================= verse by verse (kids, Mommy) =================
  // V1 footprints 19.32-27.06
  look('boy', 19.32, 'prints1', 0.7); mood('boy', 19.4, 'wonder'); { const s = handFor('boy', 19.7, SPOT.prints1); hand('boy', s, 19.6, 'point', { to: 'prints1' }, 0.6); hand('boy', s, 21.0, 'rest', {}, 0.8); }
  look('girl', 19.4, 'prints1', 0.7); kneel('girl', 19.6, 1, 0.8); mood('girl', 19.6, 'wonder'); kneel('girl', 21.1, 0, 0.8);
  hand('girl', 'r', 20.2, 'touch', { to: 'prints1' }, 0.6); hand('girl', 'r', 21.0, 'rest', {}, 0.7);
  look('mommy', 19.4, 'girl', 0.8); kneel('mommy', 21.2, 1, 0.9); look('mommy', 21.4, 'prints1', 0.8); kneel('mommy', 22.4, 0, 0.8); mood('mommy', 21.3, 'joy');
  look('girl', 21.26, 'camera', 0.8); mood('girl', 21.4, 'joy');
  look('girl', 23.8, 'trail', 1.0); { const s = handFor('girl', 24.4, SPOT.trail); hand('girl', s, 24.1, 'point', { to: 'trail' }, 0.6); hand('girl', s, 26.0, 'rest', {}, 0.8); }
  look('boy', 24.3, 'trail', 0.9); mood('boy', 25.3, 'joy'); look('mommy', 24.0, 'trail', 0.9); look('girl', 26.1, 'camera', 0.9);
  // C2 walk: Mommy looks and smiles
  // V2 red hat, black boots (38.06-45.92)
  look('girl', 38.06, 'santaOut', 0.7); mood('girl', 38.06, 'wonder'); look('boy', 38.2, 'santaOut', 0.7); mood('boy', 38.2, 'wonder'); look('mommy', 38.3, 'santaOut', 0.8); mood('mommy', 38.3, 'wonder');
  { const s = handFor('girl', 38.5, SPOT.santaOut); hand('girl', s, 38.5, 'point', { to: 'santaOut' }, 0.5); hand('girl', s, 39.7, 'rest', {}, 0.7); }
  { const sd = handFor('boy', 39.24, SPOT.boots); hand('boy', sd, 39.1, 'pointLow', { to: 'boots' }, 0.5); hand('boy', sd, 40.2, 'rest', {}, 0.7); }
  for (const n of ['girl', 'boy']) { both(n, 40.45 + (n === 'boy' ? 0.15 : 0), 'tummy', {}, 0.4); wig(n, 40.6 + (n === 'boy' ? 0.15 : 0), 42.7, 0.06); mood(n, 40.5, 'joy'); both(n, 42.8, 'rest', {}, 0.7); }
  mood('mommy', 41.0, 'joy');
  react(44.9 - 0.25, (n, t) => { const s = n === 'boy' ? 'l' : 'r'; hand(n, s, t, 'wave', { period: 1.3 }, 0.5); hand(n, s, 46.0, 'rest', {}, 0.8); look(n, t - 0.2, 'santaOut', 0.6); mood(n, t, 'joy'); }, ['girl', 'boy', 'mommy']);
  hand('mommy', 'l', 44.2, 'heart', {}, 0.7); hand('mommy', 'l', 44.7, 'rest', {}, 0.6);
  // V3 ears, reindeer (56.8-65.2): the kids freeze on the ears, then walk on (their walk is in the blocking above)
  react(58.16, (n, t) => { look(n, t, 'ears', 0.8); mood(n, t, 'wonder'); }); { const s = handFor('boy', 58.31, SPOT.ears); hand('boy', s, 58.3, 'point', { to: 'ears' }, 0.5); hand('boy', s, 60.2, 'rest', {}, 0.8); }
  look('girl', 59.1, 'deerHead', 0.8); look('boy', 59.4, 'deerHead', 0.8); look('mommy', 59.3, 'deerHead', 0.8); mood('girl', 60.3, 'joy'); mood('boy', 60.5, 'joy'); mood('mommy', 60.5, 'joy');
  { const s = handFor('girl', 62.7, [-10.2, 0.9, -2.2]); hand('girl', s, 62.5, 'point', { to: 'deerHead' }, 0.6); hand('girl', s, 63.8, 'rest', {}, 0.8); }
  both('boy', 63.4, 'tummy', {}, 0.5); both('boy', 65.0, 'rest', {}, 0.6); mood('boy', 64.2, 'joy'); look('boy', 63.8, 'deerHead', 0.8); look('girl', 63.6, 'deerHead', 0.8); mood('girl', 63.4, 'joy');
  look('mommy', 62.6, 'deerHead', 0.8); mood('mommy', 62.7, 'joy');
  // C4: the girl sings to the reindeer; the kids follow its gaze to the bale (69.0)
  look('girl', 65.2, 'deerHead', 0.8); mood('girl', 65.3, 'joy');
  react(69.0, (n, t) => look(n, t, 'baleTop', 0.8)); look('girl', 70.3, 'camera', 0.6);
  // V4 mitten (75.76-83.94): they look at the mitten, the girl points on "see"; contact on the pat
  react(76.4, (n, t) => { look(n, t - 0.1, 'mitten', 0.8); mood(n, t, 'wonder'); }); mood('girl', 78.4, 'joy'); mood('boy', 78.5, 'joy'); mood('mommy', 78.6, 'joy');
  { const s = handFor('girl', 75.9, SPOT.baleTop); hand('girl', s, 75.7, 'point', { to: 'mitten' }, 0.6); hand('girl', s, 77.6, 'rest', {}, 0.8); }
  react(79.8, (n, t) => look(n, t, 'deerHead', 0.9)); look('girl', 81.9, 'pat', 0.8); look('boy', 82.1, 'pat', 0.8); look('mommy', 82.2, 'pat', 0.8);
  for (const n of ['girl', 'boy', 'mommy']) mood(n, PAT_T[0] + 0.1 + DELAY[n], 'tender');
  hand('mommy', 'r', 82.2, 'heart', {}, 0.7); hand('mommy', 'r', 84.2, 'rest', {}, 0.8);
  // C5 85.2: Santa is gone (palms up, look where he was), then they look at the bale (the wrong guess) while he sneaks
  react(85.2, (n, t) => { look(n, t, 'baleEnd', 0.8); mood(n, t, 'wonder'); both(n, t + 0.2, 'up', {}, 0.7); both(n, t + 1.6, 'rest', {}, 0.8); });
  look('girl', 86.5, 'baleTop', 0.8); look('boy', 86.6, 'bale', 0.8); look('mommy', 86.8, 'deerHead', 0.8); mood('girl', 86.6, 'curious'); mood('boy', 86.7, 'curious');
  // C5 ho/bells and the walk-out: the kids' heads begin to turn at 90.4
  { const s = handFor('boy', 87.4, SPOT.bale); hand('boy', s, 87.1, 'point', { to: 'bale' }, 0.6); hand('boy', s, 88.6, 'rest', {}, 0.7); }
  // the meeting: arms up (0.2 s after the walk-out) at 93.2, hop 93.3; Mommy hand on heart
  react(92.74, (n, t) => { look(n, t - 0.3, 'santa', 0.7); mood(n, t, 'joy'); });
  both('girl', 93.0, 'open', {}, 0.45); both('boy', 93.2, 'open', {}, 0.45); hop('girl', 93.3, 0.04); hop('boy', 93.4, 0.04); both('girl', 94.9, 'rest', {}, 0.8); both('boy', 95.0, 'rest', {}, 0.8);
  hand('mommy', 'r', 93.0, 'heart', {}, 0.7); look('mommy', 93.0, 'santa', 0.7); mood('mommy', 93.2, 'joy');
  // instrumental: shared joy beside Santa (closed mouths, bounces), then they walk to the fir while the sleigh is made ready
  for (const n of ['girl', 'boy']) { for (let b = 95.5; b < 97.3; b += 0.534) dip(n, b, 0.015); look(n, 95.4, 'santa', 0.8); mood(n, 95.5, 'joy'); }
  look('girl', 99.0, 'santa', 0.8); look('boy', 99.3, 'santa', 0.8); look('mommy', 99.5, 'santa', 0.8);
  look('girl', 103.2, 'sleighFront', 0.9); look('boy', 103.6, 'sleighFront', 0.9); look('mommy', 103.8, 'sleighFront', 0.9);
  look('girl', 106.0, 'ahead', 0.9); look('boy', 106.3, 'ahead', 0.9); look('mommy', 106.5, 'ahead', 0.9);
  // 106.7-108.4: the boy runs to the fir; at the fir they wave
  mood('boy', 106.7, 'joy'); look('boy', 108.6, 'sleighFront', 0.7); look('girl', 109.2, 'sleighFront', 0.9); look('mommy', 109.4, 'sleighFront', 0.9);
  hand('girl', 'r', 109.3, 'wave', { period: 1.4 }, 0.5); hand('girl', 'r', 111.0, 'rest', {}, 0.8); hand('boy', 'l', 109.0, 'wave', { period: 1.4 }, 0.5); hand('boy', 'l', 111.0, 'rest', {}, 0.8);
  react(110.9, (n, t) => { look(n, t, 'sleigh', 0.8); mood(n, t, 'wonder'); });
  // outro: presents (131.0+), boy points 131.5, kids kneel (B 132.4, G 132.8), goodbye waves, first star, last 1.5 s still
  look('girl', 124.6, 'camera', 0.9); mood('girl', 124.7, 'joy'); mood('boy', 124.8, 'joy'); mood('mommy', 124.9, 'joy');
  look('girl', 128.0, 'sleigh', 0.9); look('boy', 128.2, 'sleigh', 0.9); look('mommy', 128.4, 'sleigh', 0.9);
  look('girl', 130.4, 'fir', 0.9); look('boy', 130.5, 'fir', 0.9); look('mommy', 130.7, 'fir', 0.9);
  react(131.5, (n, t) => { look(n, t, 'present1', 0.7); mood(n, t, 'wonder'); }); { const s = handFor('boy', 131.5, SPOT.present1); hand('boy', s, 131.5, 'point', { to: 'present1' }, 0.5); hand('boy', s, 132.3, 'rest', {}, 0.6); }
  kneel('boy', 132.4, 1, 0.9); kneel('girl', 132.8, 1, 0.9); hand('boy', 'l', 133.2, 'touch', { to: 'present1' }, 0.7); hand('girl', 'r', 133.5, 'touch', { to: 'present2' }, 0.7);
  mood('girl', 133.6, 'joy'); mood('boy', 133.4, 'joy'); mood('mommy', 133.4, 'joy');
  hand('boy', 'l', 135.0, 'rest', {}, 0.7); hand('girl', 'r', 135.0, 'rest', {}, 0.7); kneel('boy', 135.0, 0, 0.9); kneel('girl', 135.0, 0, 0.9);
  for (const [n, t, s] of [['girl', 136.0, 'r'], ['boy', 136.4, 'l'], ['mommy', 136.9, 'r']]) { look(n, t - 0.4, n === 'mommy' ? 'sleigh' : 'camera', 0.8); hand(n, s, t, 'wave', { period: 1.7, slow: 140.5 }, 0.6); hand(n, s, 142.2, 'rest', {}, 1.0); mood(n, t, 'joy'); }
  look('girl', 138.6, 'sleigh', 1.0); look('boy', 139.0, 'sleigh', 1.0); look('girl', 141.0, 'star', 1.0); look('boy', 141.2, 'star', 1.0); look('mommy', 141.4, 'star', 1.0);

  // ================= Santa =================
  // crouch-hide at B1 (0-15.5), pop-up 15.52-16.4, arms up 16.68, wave 17.12, duck 17.7
  crouch('santa', 0, 1); look('santa', 0, 'kids', 0.5);
  const pop = (rise, arms, wave0, duck, o = {}) => {
    crouch('santa', rise, 0, 0.85); hand('santa', 'l', arms, 'popup', {}, 0.4); hand('santa', 'r', arms, 'popup', {}, 0.4);
    if (wave0) { const w = o.hand || 'r'; hand('santa', w, wave0, 'wave', { period: 1.2 }, 0.5); hand('santa', w === 'r' ? 'l' : 'r', wave0, 'rest', {}, 0.6); }
    if (duck) { hand('santa', 'l', duck - 0.5, 'rest', {}, 0.5); hand('santa', 'r', duck - 0.5, 'rest', {}, 0.5); crouch('santa', duck, 1, 0.65); }
    mood('santa', arms, 'joy');
  };
  pop(15.3, 16.68, 17.12, 17.7, { hand: 'r' });
  look('santa', 15.4, 'camera', 0.6); look('santa', 17.9, 'kids', 0.6);
  // D1: the hat bobs behind the drift (29.9-31.8), pop-up 35.6, waves from 36.24 while he steps out
  look('santa', 27.3, 'kids', 0.8);
  for (const [a, v] of [[29.9, 0.7], [30.6, 1], [31.1, 0.7], [31.8, 1]]) crouch('santa', a, v, 0.5);
  pop(34.4, 35.6, 0, 0); look('santa', 34.4, 'camera', 0.6);
  hand('santa', 'l', 36.24, 'wave', { period: 1.2 }, 0.5); hand('santa', 'r', 36.24, 'rest', {}, 0.6); hand('santa', 'l', 37.9, 'rest', {}, 0.6); look('santa', 36.2, 'camera', 0.6); look('santa', 38.0, 'kids', 0.7);
  // V2: red hat (point, hand >= 0.15 m from the hat), boots (two stamps), belly wiggle, two slow waves, "hello"
  hand('santa', 'r', 38.06, 'hatPoint', {}, 0.5); hand('santa', 'r', 39.0, 'rest', {}, 0.6);
  S.stomps.push([39.24, 'r'], [39.60, 'l']); look('santa', 39.0, 'boots', 0.6); look('santa', 39.9, 'kids', 0.6);
  both('santa', 40.1, 'belly', {}, 0.5); wig('santa', 40.4, 42.7, 0.07); both('santa', 42.8, 'rest', {}, 0.6);
  hand('santa', 'r', 43.08, 'wave', { period: 0.9 }, 0.4); hand('santa', 'r', 44.92, 'wave', { period: 0.9 }, 0.3); hand('santa', 'r', 45.5, 'rest', {}, 0.6);
  mood('santa', 38.06, 'joy'); look('santa', 43.0, 'camera', 0.6);
  // C3 log pile: crouched 48.7, rises 53.6, arms up 54.52, looks to camera 55.14, ducks 55.8
  crouch('santa', 48.7, 1, 0.1); look('santa', 48.7, 'kids', 0.5);
  pop(53.3, 54.52, 54.52 + 0.6, 55.5, { hand: 'l' }); look('santa', 54.6, 'camera', 0.5); look('santa', 55.6, 'kids', 0.5);
  // C4 bale: crouched from 66.0, rise 72.4-73.0, arms up 73.12, laugh-wave 74.12, ducks 74.5
  crouch('santa', 66.0, 1, 0.1); look('santa', 66.0, 'kids', 0.5);
  pop(71.9, 73.12, 74.12, 74.7, { hand: 'r' }); look('santa', 72.4, 'camera', 0.5);
  // V4: the mitten rises over the bale top 76.4, waves 77.08, squeezes 78.42, waves 79.12, lifts away 79.4
  crouch('santa', 75.2, 0.9, 0.6); hand('santa', 'l', 76.0, 'mittenUp', {}, 0.5); hand('santa', 'l', 79.45, 'rest', {}, 0.5);
  look('santa', 75.4, 'kids', 0.6);
  crouch('santa', 79.0, 0, 0.8); look('santa', 79.6, 'deerHead', 0.6);
  // pat: contact at 82.50 and 83.62 (the hand follows the deer's forehead), then he leaves
  kneel('santa', 81.5, 1, 0.8); kneel('santa', 84.1, 0, 0.8);  hand('santa', 'r', 81.9, 'pat', {}, 0.5); hand('santa', 'r', 84.4, 'rest', {}, 0.7); mood('santa', 82.4, 'joy');
  look('santa', 84.2, 'ahead', 0.7);
  // C5: tiptoe along the sleigh's north side (84-89.3), behind the sleigh, walks out 91.0, arms opening, kneels 93.5-94.9
  look('santa', 89.4, 'kids', 0.7); both('santa', 92.0, 'open', {}, 0.6); look('santa', 92.7, 'kids', 0.5); mood('santa', 92.7, 'joy');
  kneel('santa', 93.5, 1, 0.5); kneel('santa', 94.9, 0, 0.7);
  hand('santa', 'l', 95.2, 'belly', {}, 0.5); hand('santa', 'r', 95.2, 'belly', {}, 0.5);
  for (let b = 95.5; b < 98.3; b += 0.534) dip('santa', b, 0.02);
  both('santa', 98.4, 'rest', {}, 0.8); hand('santa', 'r', 99.6, 'beckon', {}, 0.5); hand('santa', 'r', 101.0, 'rest', {}, 0.5); look('santa', 99.3, 'sleighFront', 0.8);
  // sleigh: climb 101.9-102.95 (stage), seated with the reins, waves 104.55
  S.sit = { climb0: 101.9, seat: 102.95, boot: 102.2 };
  both('santa', 102.6, 'rein', {}, 0.5); hand('santa', 'r', 104.55, 'wave', { period: 1.3 }, 0.5); hand('santa', 'r', 106.2, 'rein', {}, 0.6); look('santa', 103.3, 'ahead', 0.8);
  look('santa', 104.4, 'kids', 0.6); look('santa', 106.2, 'ahead', 0.8);
  // flight: waves big to the family below 120.8-122.48, then at the departure
  hand('santa', 'r', 120.7, 'wave', { period: 1.0, big: 1 }, 0.5); hand('santa', 'r', 122.5, 'rein', {}, 0.5); look('santa', 119.8, 'kids', 0.7); look('santa', 123.0, 'camera', 0.8);
  hand('santa', 'r', 126.0, 'wave', { period: 1.4 }, 0.6); hand('santa', 'r', 129.0, 'rein', {}, 0.8); hand('santa', 'r', 135.8, 'wave', { period: 1.7 }, 0.6); hand('santa', 'r', 140.0, 'rein', {}, 1.0);
  for (const m of [[13.9, 'smile'], [35.6, 'joy'], [54.52, 'joy'], [73.12, 'joy'], [92.74, 'joy'], [102.9, 'joy']]) mood('santa', m[0], m[1]);

  // ================= the reindeer =================
  const deer = {
    turns: [{ a: 60.9, b: 62.8, from: YAW.west, to: YAW.munch }, { a: 101.0, b: 102.9, from: YAW.munch, to: YAW.west }],
    head: [K(0, { m: 'down' }), K(57.85, { m: 'ears' }, 0.85), K(58.55, { m: 'peek' }, 0.6), K(59.85, { m: 'down' }, 0.9), K(61.8, { m: 'munch' }, 1.0),
      K(65.7, { m: 'girl' }, 1.0), K(68.2, { m: 'bale' }, 0.8), K(70.92, { m: 'shake' }, 0.3), K(71.9, { m: 'bale' }, 0.7), K(74.8, { m: 'munch' }, 0.9),
      K(79.6, { m: 'santa' }, 1.2), K(81.6, { m: 'pat' }, 0.9), K(84.2, { m: 'santaFollow' }, 0.8), K(89.94, { m: 'shake' }, 0.3), K(91.0, { m: 'kids' }, 0.9),
      K(94.0, { m: 'up' }, 0.9), K(99.0, { m: 'santa' }, 0.9), K(101.5, { m: 'walk' }, 0.8), K(111.0, { m: 'fly' }, 0.8)],
    chew: [[62.9, 65.4], [75.0, 79.4]],
    hay: [K(0, { v: 0 }), K(62.5, { v: 1 }, 0.4), K(65.5, { v: 0 }, 0.6), K(75.0, { v: 1 }, 0.5), K(79.6, { v: 0 }, 0.6)],
    soft: [[81.2, 84.4]],
    jingle: [[70.92, 72.3], [89.94, 91.3]],
    ears: { up: [57.9, 61.5], flicks: [[58.7, 'R'], [60.3, 'L']] },
    blinks: [59.9, 82.3, 100.0],
    pitchUp: [[57.9, 58.8, 0.1]],
  };
  for (const c of Object.values(cast)) { for (const k of ['look', 'mood', 'kneel', 'crouch', 'tilt', 'lean']) c[k].sort((a, b) => a.t - b.t); for (const s of ['l', 'r']) c.hands[s].sort((a, b) => a.t - b.t); }
  deer.head.sort((a, b) => a.t - b.t);
  return { cast, deer };
}
