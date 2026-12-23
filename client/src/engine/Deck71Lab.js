// Episode 71 "Deck the Halls (New Year Edition)": where everyone is and how the body is posed at song time t. Walks are captured gait of the shared motion package v2 (MotionCast, feet locked);
// standing, dipping, bowing: stand2 (ep 69), sitting and kneeling: ep 66 posture functions. Pure functions of song time.
import * as THREE from 'three';
import { posture, MotionCast } from './motion/v2/index.js';
import { sitPose, kneelPose } from './Silent66Lab.js';
import { stand2 } from './Fable69Lab.js';
import { BENCH, CUES, MIDNIGHT } from './Deck71Layout.js';
import { SCORE, CUTS, approved } from './Deck71Score.js';

const { PI, sin, abs, max, min } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const span = (t, a, b) => mj((t - a) / (b - a));
export const pulse = (t, a, b, e = 0.25) => span(t, a, a + e) * (1 - span(t, b - e, b));
export const WHO = ['wren', 'otto', 'posy', 'gus'];
export const PROFILE = { wren: 'child', otto: 'child', posy: 'toddler', gus: 'elderly' };
const st = (x, z, h, o = {}) => ({ kind: 'stand', at: [x, z], h, ...o });
const kn = (x, z, h, o = {}) => ({ kind: 'kneel', at: [x, z], h, ...o });
const bench = (t, o = {}) => ({ kind: 'sit', at: [BENCH.x, BENCH.z], h: BENCH.h, seat: BENCH.top, s: 1, clip: 'sit_stool_idle', t, ...o, lean: (o.lean || 0) - 22 });
const hop = (t, at, amp, d = 0.42) => { let y = 0; for (const a of [].concat(at)) { const u = (t - a) / d; if (u > 0 && u < 1) y = max(y, amp * sin(PI * u)); } return y; };
const beatSway = (t, deg, ph = 0) => deg * sin(2 * PI * (t + ph) / 1.1);

/** marks [x, z] */
export const M = {
  pegW: [-3.72, -5.98], pegW2: [-3.45, -5.86], pegO: [-0.74, -5.98], pegP: [-1.72, -4.95],
  harpW: [-3.55, -5.22], chestW: [-1.72, -3.66], chestP: [-1.10, -3.60], chestO: [-0.52, -4.35],
  cW: [-2.6, -5.0], cP: [-1.5, -4.9], cO: [-0.4, -5.0],
  poO: [-0.62, -7.62], poP: [0.45, -7.66], poW: [1.52, -7.62], poG: [0.45, -6.92],
  grG: [-0.88, -10.8], grP: [-0.2, -10.86], grW: [0.85, -10.8], grO: [1.62, -10.8],
};
const cues = CUES.map(([a]) => a);
export const SCENES = [
  [-9, 6.5, (t) => ({ wren: st(...M.pegW, 8, { t }), otto: st(...M.pegO, -8, { t }), posy: st(...M.pegP, 0, { t }), gus: bench(t) })],
  // shot 4: the two ends go onto the outer pegs; shot 5: Wren fluffs the bough (she turns in along the mantel)
  [6.5, 14, (t) => ({
    wren: t < 10.9 ? st(...M.pegW, 14 + 10 * span(t, 9.6, 10.2), { t, lean: 2 * pulse(t, 8.3, 9.6), sway: 2.5 * pulse(t, 9.9, 10.9), lift: hop(t, 9.75, 0.02) }) : st(...M.pegW2, 66 - 8 * span(t, 11.8, 12.4), { t, lean: 5 + 4 * pulse(t, 11.0, 12.0) }),
    otto: st(...M.pegO, -14 + 6 * span(t, 9.7, 10.2), { t, lean: -2 * pulse(t, 8.3, 9.6), sway: -2 * pulse(t, 9.9, 10.9), lift: hop(t, [9.75, 10.2], 0.03) }),
    posy: st(...(t < 10.9 ? M.pegP : [-1.2, -5.0]), 8, { t, sway: beatSway(t, 3), lift: hop(t, [9.45, 9.95, 10.45], 0.028) }), gus: bench(t) })],
  // shot 27: the harp
  [14, 80, (t) => ({ wren: st(...M.harpW, 24, { t, sway: beatSway(t, 1.6), lean: 3 * pulse(t, 66.7, 67.7) }), otto: st(-0.9, -3.3, -80, { t }), posy: st(-0.4, -4.0, -80, { t }),
    gus: bench(t, { lean: 3 + 2.0 * sin(2 * PI * t / 2.2), side: 1.5 * sin(2 * PI * t / 2.2 + 1) }) })],
  // shot 37: the bell goes to the littlest
  [80, 93.0, (t) => ({ wren: kn(...M.chestW, 52, { t, k: 1, lean: 7 * span(t, 90.6, 91.2) * (1 - span(t, 91.6, 92.1)) }), posy: st(...M.chestP, -24 + 14 * span(t, 91.8, 92.4), { t, lean: 7 * pulse(t, 90.7, 91.6), lift: hop(t, [92.05], 0.03) }),
    otto: st(...M.chestO, -26, { t, lean: 8 * pulse(t, 89.6, 91.4), lift: hop(t, [91.55, 92.0], 0.035) }), gus: bench(t) })],
  // shot 39: the countdown, midnight
  [93.0, 104, (t) => { const b = (d) => cues.map((a) => a + d); const up = span(t, 98.75, 99.4) * (1 - span(t, 99.6, 99.72)); return {
    wren: st(...M.cW, 12, { t, dipF: 0.05 * cues.reduce((m, a) => max(m, pulse(t, a - 0.22, a + 0.12, 0.14)), 0) + 0.16 * up, lift: hop(t, b(0.02), 0.018) + hop(t, [99.67, 100.12], 0.07), sway: beatSway(t, 1.5) }),
    otto: st(...M.cO, -12, { t, dipF: 0.05 * cues.reduce((m, a) => max(m, pulse(t, a - 0.18, a + 0.16, 0.14)), 0) + 0.18 * up, lift: hop(t, b(0.06), 0.026) + hop(t, [99.70, 100.14], 0.08), sway: beatSway(t, -1.5) }),
    posy: st(...M.cP, 0, { t, dipF: 0.2 * up, lift: hop(t, cues.flatMap((a) => [a + 0.1, a + 0.62]), 0.03, 0.36) + hop(t, [99.74, 100.16], 0.05), sway: beatSway(t, 2.5, 0.2) }),
    gus: bench(t, { lean: 4, side: 2 * sin(t * 2.8) }) }; }],
  // shot 46: a bow, a curtsey and a little dip on the porch
  [104, 116, (t) => ({
    otto: st(...M.poO, 174, { t, lean: 50 * span(t, 112.02, 112.42) * (1 - span(t, 112.62, 113.0)) }),
    wren: st(...M.poW, 186, { t, dipF: 0.24 * span(t, 112.92, 113.25) * (1 - span(t, 113.42, 113.78)), lean: 6 * pulse(t, 112.95, 113.75), lift: hop(t, 112.05, 0.02) }),
    posy: st(...M.poP, 180, { t, dipF: 0.22 * (pulse(t, 112.45, 112.95) + pulse(t, 113.2, 113.7)) }),
    gus: st(...M.poG, 180, { t, lean: 7 * pulse(t, 112.9, 113.7) }) })],
  // shots 49-54: the row on the Sunrise Green
  [116, 150, (t) => { const c = [133.0, 133.4, 133.93]; return {
    gus: st(...M.grG, 172, { t, sway: beatSway(t, 2.2, 0.1) }),
    posy: st(...M.grP, 177, { t, sway: beatSway(t, 3, 0.15), lift: hop(t, [131.52, 132.13, 132.7, 133.4, 133.93], 0.03, 0.36) + hop(t, [134.66, 135.1], 0.05) }),
    wren: st(...M.grW, 184, { t, sway: beatSway(t, 3.2), lift: hop(t, c, 0.02) + hop(t, [134.64, 135.12], 0.075) }),
    otto: st(...M.grO, 190, { t, sway: beatSway(t, 3.4, 0.05), lift: hop(t, c, 0.03) + hop(t, [134.68, 135.14], 0.085) }) }; }],
];
/** [name, from, to, start [x, z, deg], route, arrive]; the first walks begin before the film, so everybody is already on the way in at frame 0 */
export const WALKS = [
  ['wren', -1.3, 3.2, [0.46, -7.52, 0], [[0.36, -6.62], [-0.02, -6.12], [-0.86, -5.52]], 3.5],
  ['posy', -1.3, 3.2, [0.50, -8.62, 0], [[0.48, -7.5], [0.28, -6.62], [0.02, -6.22]], 3.5],
  ['otto', -1.3, 3.2, [0.78, -9.72, 0], [[0.76, -8.2], [0.70, -7.24]], 3.5],
  ['gus', 117.0, 122.38, [-0.27, -8.75, 180], [[-0.27, -10.15], [-0.88, -10.8]], 122.1], ['posy', 117.0, 122.38, [0.34, -8.80, 180], [[0.34, -10.05], [-0.2, -10.86]], 122.1],
  ['wren', 117.0, 122.0, [0.90, -8.45, 180], [[0.90, -9.9], [0.85, -10.8]], 121.7], ['otto', 117.0, 122.0, [1.40, -8.45, 180], [[1.40, -9.9], [1.62, -10.8]], 121.7],
];

export function buildBody({ actors, lib, ground }) {
  const S = {}, C = {}; for (const [n, A] of Object.entries(actors)) { S[n] = posture.sizes(A); C[n] = { S: S[n], lib, ground }; }
  const sceneAt = (t) => { for (const s of SCENES) if (t >= s[0] && t < s[1]) return s; return SCENES.at(-1); };
  function toesUp(A) {
    for (const side of ['Left', 'Right']) { const toe = A.pos(`${side}ToeBase`); const low = ground(toe.x, toe.z) + A.restPos[`${side}ToeBase`].y - 0.004; if (toe.y >= low) continue;
      const ank = A.pos(`${side}Foot`); const len = toe.distanceTo(ank); const dy = clamp(low - ank.y, -len * 0.99, len * 0.99); const flat = toe.clone().sub(ank).setY(0).normalize().multiplyScalar(Math.sqrt(len * len - dy * dy)); A.aim(A.b[`${side}Foot`], A.b[`${side}ToeBase`], ank.add(flat).add(V(0, dy, 0))); A.holder.updateMatrixWorld(true); }
  }
  const baked = [];
  for (const [who, t0, t1, start, route, arrive] of WALKS) {
    const people = [{ name: `${who}_${baked.length}`, who, profile: PROFILE[who], actor: actors[who], start, events: [{ walk: 0.05, to: route, arrive: arrive - t0, short: true }], fullBodyLock: true }];
    const cast = new MotionCast({ lib, ground, end: t1 - t0 + 0.6, people });
    for (const p of cast.people) { p.spec.end = t1 - t0 + 0.6; p.spec.events = p.events;
      for (let it = 0; it < 4; it++) { const plan = cast.lab.compile(p.name, p.spec); const E = p.events; plan.walks.forEach((w, i) => { const e = E[i]; if (!e?.arrive) return; const have = w.to - w.from - 0.35, want = max(0.5, e.arrive - w.from - 0.35); e.vk = clamp((e.vk ?? 1) * (have / want), 0.15, 3.5); }); } }
    cast.bake({}); baked.push({ who, t0, t1, cast, name: people[0].name });
  }
  // the score between the approved shots: every walk (and danced figure) is baked once
  const SC = Object.fromEntries(Object.entries(SCORE).map(([who, L]) => [who, L.map((it, i) => { if (it.f) return it; const end = (L[i + 1]?.a ?? it.a + 4) - it.a + 0.8; const lead = it.to && CUTS.includes(it.a) ? 0.45 : 0; // after a cut the walk is already under way
    let start = it.start; if (lead) { const [dx, dz] = [it.to[0][0] - start[0], it.to[0][1] - start[1]], d = Math.hypot(dx, dz); const back = Math.min(0.2, 0.45 * d); start = [start[0] - dx / d * back, start[1] - dz / d * back, Math.atan2(dx, dz) / D]; }
    const name = `${who}_s${i}`; const events = it.events ? it.events.map((e) => ({ ...e })) : [{ walk: 0.02, to: it.to, short: true, vk: 1 }]; const cast = new MotionCast({ lib, ground, end: end + lead, people: [{ name, who, profile: PROFILE[who], actor: actors[who], start, events, fullBodyLock: true }] });
    const p = cast.people[0]; p.spec.end = end + lead; p.spec.events = p.events; if (it.to) for (let k = 0; k < 5; k++) { const w = cast.lab.compile(name, p.spec).walks[0]; const have = w.to - w.from - 0.35, want = max(0.4, it.arrive - it.a + lead - w.from - 0.35); p.events[0].vk = clamp(p.events[0].vk * have / want, 0.1, 4); }
    cast.bake({}); return { ...it, cast, name, lead }; })]));
  function item(n, it, t) { const A = actors[n]; A.reset(); if (it.cast) { const lab = it.cast.lab; const [f, k] = lab.frameOf(max(0, t - it.a + it.lead)); lab.applyFrame(A, lab.B[it.name], f, k, it.cast.P[it.name], true); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion()); toesUp(A); return { kind: 'walk' }; }
    const a = it.f(t); if (a.kind === 'kneel') kneelPose(A, C[n], a); else if (a.kind === 'sit') sitPose(A, C[n], a); else stand2(A, C[n], a); if (a.kind !== 'sit') toesUp(A); return a; }
  const snap = (A) => ({ p: A.holder.position.clone(), q: A.holder.quaternion.clone(), b: A.rest.map(([o]) => [o.position.clone(), o.quaternion.clone()]) });
  const BL = 0.34;
  function scorePose(n, t) { const L = SC[n]; let i = 0; while (i + 1 < L.length && t >= L[i + 1].a) i++; const it = L[i], pv = L[i - 1]; const u = (t - it.a) / BL; if (!pv || u >= 1 || CUTS.includes(it.a)) return item(n, it, t);
    item(n, pv, t); const A = actors[n], s = snap(A); const r = item(n, it, t); const k = 1 - mj(u); A.holder.position.lerp(s.p, k); A.holder.quaternion.slerp(s.q, k); A.rest.forEach(([o], j) => { o.position.lerp(s.b[j][0], k); o.quaternion.slerp(s.b[j][1], k); }); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion()); if (r.kind !== 'sit') toesUp(A); return r; }
  /** v2: how much of the standing pose is showing (its captured idle hides the hands behind the back; Deck71Hands gives them a resting place) */
  function standing(n, t) { if (approved(t)) return [0, 0]; const L = SC[n]; let i = 0; while (i + 1 < L.length && t >= L[i + 1].a) i++; const is = (it) => { const q = it?.f?.(t); if (!q) return [0, 0]; const low = q.kind === 'sit' ? (q.s ?? 1) : q.kind === 'kneel' ? (q.k ?? 1) : 0; return [1 - low, low]; }; const it = L[i], pv = L[i - 1], u = (t - it.a) / BL; if (!pv || u >= 1 || CUTS.includes(it.a)) return is(it); const k = mj(u), x = is(it), y = is(pv); return [x[0] * k + y[0] * (1 - k), x[1] * k + y[1] * (1 - k)]; }
  const walkOf = (n, t) => baked.find((b) => b.who === n && t >= b.t0 && t < b.t1);
  function pose(n, t) {
    if (!approved(t)) return scorePose(n, t);
    const A = actors[n]; const w = walkOf(n, t); A.reset();
    if (w) { const lab = w.cast.lab; const [f, k] = lab.frameOf(t - w.t0); lab.applyFrame(A, lab.B[w.name], f, k, w.cast.P[w.name], true); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion()); toesUp(A); return { kind: 'walk' }; }
    const a = sceneAt(t)[2](t)[n];
    if (a.kind === 'kneel') kneelPose(A, C[n], a); else if (a.kind === 'sit') sitPose(A, C[n], a); else stand2(A, C[n], a);
    if (a.kind !== 'sit') toesUp(A); return a;
  }
  return { pose, standing, S, C, walkOf, baked, SC };
}
void abs; void MIDNIGHT;
