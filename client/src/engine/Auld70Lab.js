// Episode 70 "Auld Lang Syne": where the five friends are and how their bodies are posed (PLAN.md sections 5 and 6). Captured gait from the shared motion package v2 (MotionCast), standing family stand2 (as ep 69), the paddle from skills/friends70.js.
import * as THREE from 'three';
import { posture, MotionCast } from './motion/v2/index.js';
import { paddle, paddleSteps } from './motion/v2/skills/friends70.js';
import { mj, span } from './Fable69Lab.js';
import { stand70 } from './Auld70Person.js';
import { sitPose } from './Silent66Lab.js';
import { M } from './Auld70Layout.js';
import { FILM_SCENES, FILM_WALKS } from './Auld70Film.js';
import { PAD2, V2_SCENES } from './Auld70V2.js';

const { sin, PI, max, min } = Math; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const WHO = ['isla', 'rafi', 'pip', 'mae', 'fern']; export const PROFILE = { isla: 'child', rafi: 'child', pip: 'toddler', mae: 'elderly', fern: 'elderly' };
export const pulse = (t, a, b, e = 0.25) => span(t, a, a + e) * (1 - span(t, b - e, b));
const st = (p, h, o = {}) => ({ kind: 'stand', at: p, h, ...o }); const OFF = [1.6, -6.75];
/** the wading pair: walk in, then lifted-knee steps */
export const PAD = PAD2; // v2: Isla slow and high, Rafi quick and small
export const PADSTEPS = [...paddleSteps(PAD.isla).map((s) => ['isla', ...s]), ...paddleSteps(PAD.rafi).map((s) => ['rafi', ...s])];
export const I1 = [-1.63, -2.56], I14 = [-1.55, -2.18], F15 = [-0.27, -3.0], P15 = [0.33, -2.86];
const arc = (t) => { const e = span(t, 155.5, 156.6), ph = swingPhase(t) / 2; const s = (k) => e * sin(ph - k); const A = M.arc; const one = (n, h, k, deg, m, o = {}) => st(A[n], h, { t, sync: 1, sway: deg * s(k), slide: m * s(k), ...o }); return { mae: one('mae', 14, 0, 3.6, 0.028), fern: one('fern', 7, 0.05, 3.6, 0.03), isla: one('isla', 0, 0.1, 4.6, 0.022), pip: one('pip', -4, 0.15, 5.2, 0.02, { dipF: 0.03 }), rafi: one('rafi', -12, 0.2, 4.8, 0.022) }; }; // v3 (user): one gentle sway together
/** four slow swings on 155.94, 156.84, 157.66, 158.7 (the forward peak falls on each beat), then the arc settles */
const PEAKS = [155.04, 155.94, 156.84, 157.66, 158.7, 159.7, 160.7]; export const swingPhase = (t) => { let i = 0; while (i < PEAKS.length - 2 && t >= PEAKS[i + 1]) i++; return 2 * PI * (i + clamp((t - PEAKS[i]) / (PEAKS[i + 1] - PEAKS[i]))) + PI / 2; };
export const swingAmp = (t) => 0.22 * span(t, 155.5, 156.6) * (1 - 0.4 * span(t, 159.6, 160.6));
export const SCENES = [
  [0, 3.0, (t) => ({ isla: st(I1, 4 + 52 * span(t, 1.62, 2.2) - 22 * span(t, 2.55, 2.98), { t, lean: 13 * pulse(t, 1.8, 2.8, 0.4), lift: 0.015 * pulse(t, 1.45, 1.75, 0.14) }), mae: st(M.maeT, 0, { t, lean: 7 - 7 * span(t, 2.3, 2.7) }), rafi: st([2.2, -6.6], 0, { t }), pip: st([1.78, -6.75], 0, { t }), fern: st([1.35, -6.75], 0, { t }) })],
  [3.0, 7.0, (t) => ({ isla: st(I1, 90, { t }), mae: st(M.maeT, 60, { t }), fern: st([1.13, -5.85], 0, { t }), pip: st([1.78, -5.95], 0, { t }), rafi: st([2.2, -5.78], 0, { t }) })],
  [7.0, 44.1, (t) => ({ isla: st(M.F_I, 112 - 60 * span(t, 37.95, 38.5) - 24 * span(t, 39.95, 40.5), { t, lean: 25 * pulse(t, 36.9, 38.2, 0.45) + 6 * pulse(t, 38.3, 39.95, 0.3) }), rafi: st(M.F_R, -50 + 26 * span(t, 40.0, 40.6), { t, lean: 9 * pulse(t, 38.75, 40.1, 0.35), lift: 0.014 * pulse(t, 38.6, 39.0, 0.2) }), mae: st([-3.1, -3.3], 40, { t }), fern: st([1.3, -3.4], -30, { t }), pip: st([1.6, -2.7], -40, { t }) })],
  [44.1, 51.12, (t) => ({ isla: st(I14, 78 - 74 * span(t, 49.2, 49.85), { t, lean: 9 * pulse(t, 48.1, 49.3, 0.4), sway: 3 * sin(t * 3.1) * span(t, 49.6, 50) }), rafi: st([0.6, -1.95], -20, { t }), mae: st([-3.1, -3.3], 40, { t }), fern: st([1.3, -3.4], -30, { t }), pip: st([1.6, -2.7], -40, { t }) })],
  [51.12, 79.4, (t) => ({ isla: st([-1.0, -3.38], 20, { t, sway: 2.5 * sin(t * 2.6) }), mae: st([-2.9, -2.9], 80, { t }), rafi: st([-2.4, -1.95], 120, { t }),
    fern: st(F15, -46 + 84 * span(t, 52.3, 52.95) - 22 * span(t, 54.7, 55.3), { t, lean: 31 * pulse(t, 51.12, 52.45, 0.5) + 32 * span(t, 52.5, 53.3) * (1 - span(t, 54.6, 55.3)), dipF: 0.12 * pulse(t, 51.12, 52.45, 0.5) + 0.30 * span(t, 52.5, 53.3) * (1 - span(t, 54.6, 55.3)) }),
    pip: st(P15, -58 + 52 * span(t, 54.55, 55.1), { t, lift: 0.03 * (pulse(t, 51.35, 51.75, 0.18) + pulse(t, 51.85, 52.25, 0.18)), lean: 6 * pulse(t, 53.5, 54.6, 0.3), sway: 3 * sin(t * 5) * pulse(t, 52.4, 53.4) }) })],
  [79.4, 105.3, (t) => ({ isla: st(M.pickI, 6, { t, dipF: 0.5 * span(t, 79.42, 79.92) * (1 - span(t, 80.22, 80.84)), lean: 38 * span(t, 79.42, 79.92) * (1 - span(t, 80.22, 80.84)), lift: 0.02 * pulse(t, 80.95, 81.35, 0.18) }), rafi: st(M.pickR, -8, { t, dipF: 0.5 * span(t, 79.5, 80.0) * (1 - span(t, 80.3, 80.92)), lean: 40 * span(t, 79.5, 80.0) * (1 - span(t, 80.3, 80.92)), lift: 0.03 * (pulse(t, 81.05, 81.4, 0.16) + pulse(t, 81.5, 81.85, 0.16)) }), mae: st([5.9, -2.6], 45, { t }), fern: st([5.2, -2.5], 45, { t }), pip: st([6.0, -2.0], 45, { t }) })],
  [105.3, 120.3, (t) => ({ isla: { kind: 'paddle', t, ...PAD.isla }, rafi: { kind: 'paddle', t, ...PAD.rafi }, mae: st([8.42, -2.35], 38, { t }), fern: st([7.72, -2.45], 48, { t }), pip: st([8.62, -1.72], 45, { t, lift: 0.035 * (pulse(t, 107.7, 108.05, 0.16) + pulse(t, 108.15, 108.5, 0.16)) }) })],
  [120.3, 136.5, (t) => ({ mae: st([4.2, -2.55], -84, { t }), fern: st([4.15, -1.98], -84, { t }), isla: st([5.05, -1.30], -86, { t }), pip: st([5.05, -0.84], -86, { t }), rafi: st([3.75, -3.3], -80, { t }) })],
  [136.5, 190, arc],
];
const W2 = 84;
/** [who, from, arrive, start [x, z, heading], route, profile] */
export const WALKS = [
  ['fern', 3.0, 7.0, [1.13, -5.85, 0], [[1.13, -4.38]]], ['pip', 3.0, 7.0, [1.75, -5.95, 0], [[1.75, -4.42]]], ['rafi', 3.0, 7.0, [2.2, -5.78, 0], [[2.14, -4.05]]],
  ['mae', 105.46, 107.9, [7.5, -2.5, 80], [[8.42, -2.35]], 3], ['fern', 105.46, 107.9, [6.7, -2.55, 80], [[7.72, -2.45]], 3], ['pip', 105.46, 107.5, [7.85, -1.9, 80], [[8.62, -1.72]], 3],
  ['isla', 105.46, 106.92, [9.5, -1.62, 10], [M.padI]], ['rafi', 105.46, 107.02, [10.6, -1.62, -8], [M.padR]],
  ['mae', 123.5, 127.6, [6.0, -2.55, -90], [[4.2, -2.55]]], ['fern', 123.5, 127.6, [5.95, -1.98, -90], [[4.15, -1.98]]], ['isla', 123.5, 127.6, [6.75, -1.30, -90], [[5.05, -1.30]]], ['pip', 123.5, 127.6, [6.75, -0.84, -90], [[5.05, -0.84]]], ['rafi', 123.5, 127.6, [4.85, -3.25, -90], [[3.75, -3.3]]],
];
void W2;
export function buildBody({ actors, lib, ground }) {
  const S = {}, C = {}; for (const [n, A] of Object.entries(actors)) { S[n] = posture.sizes(A); C[n] = { S: S[n], lib, ground }; }
  const sceneAt = (t) => FILM_SCENES.find((s) => t >= s[0] && t < s[1]) || SCENES.find((s) => t >= s[0] && t < s[1]) || SCENES.at(-1);
  function toesUp(A) { for (const side of ['Left', 'Right']) { const toe = A.pos(`${side}ToeBase`); const low = ground(toe.x, toe.z) + A.restPos[`${side}ToeBase`].y - 0.004; if (toe.y >= low) continue; const ank = A.pos(`${side}Foot`); const len = toe.distanceTo(ank); const dy = clamp(low - ank.y, -len * 0.99, len * 0.99); const flat = toe.clone().sub(ank).setY(0).normalize().multiplyScalar(Math.sqrt(len * len - dy * dy)); A.aim(A.b[`${side}Foot`], A.b[`${side}ToeBase`], ank.add(flat).add(V(0, dy, 0))); A.holder.updateMatrixWorld(true); } }
  const baked = [];
  for (const [who, t0, t1, start, route, hold = 0] of [...WALKS.filter((w) => !V2_SCENES.some((q) => w[1] >= q[0] - 0.01 && w[1] < q[1] - 0.01)), ...FILM_WALKS]) {
    const D = t1 - t0; const p = { name: `${who}_w${baked.length}`, who, profile: PROFILE[who], actor: actors[who], start, events: [{ walk: 0.02, to: route, arrive: D - 0.05, short: true }], fullBodyLock: true };
    const cast = new MotionCast({ lib, ground, end: D + hold + 0.6, people: [p] });
    for (const q of cast.people) { q.spec.end = D + hold + 0.6; q.spec.events = q.events; for (let it = 0; it < 5; it++) { const w = cast.lab.compile(q.name, q.spec).walks[0]; if (!w) break; const e = q.events[0]; const have = w.to - w.from - 0.2, want = max(0.5, e.arrive - w.from - 0.2); e.vk = clamp((e.vk ?? 1) * (have / want), 0.12, 3.5); } }
    cast.bake({}); baked.push({ who, t0, t1: t1 + hold, cast, name: p.name, start, route });
  }
  const inScene = (b, t) => { const s = sceneAt(t); return b.t0 >= s[0] - 0.01 && b.t1 <= s[1] + 0.2; }; const walkOf = (n, t) => baked.find((b) => b.who === n && t >= b.t0 && t < b.t1 && inScene(b, t));
  const snap = (A) => ({ hp: A.b.Hips.getWorldPosition(V()), hq: A.b.Hips.getWorldQuaternion(new THREE.Quaternion()), p: A.holder.position.clone(), h: A.holder.quaternion.clone(), b: A.rest.map(([o]) => [o.quaternion.clone(), o.position.clone()]) });
  function pose(n, t) {
    // film shots only: a walk starts out of the standing pose and settles back into it over 0.4 s (the approved sample shots stay exactly as they were)
    const sc = sceneAt(t); if (!FILM_SCENES.includes(sc)) return pose1(n, t); const same = (b) => b.who === n && sceneAt(b.t0) === sc && inScene(b, t);
    const e = baked.find((b) => same(b) && t >= b.t1 && t < b.t1 + 0.4), g = baked.find((b) => same(b) && b.t0 > sc[0] + 0.02 && t >= b.t0 && t < b.t0 + 0.4); if (!g && (!e || walkOf(n, t))) return pose1(n, t);
    const t0 = g ? g.t0 : e.t1; const A = actors[n]; pose1(n, t0 - 1e-3); const S0 = snap(A); const out = pose1(n, t); const w = mj((t - t0) / 0.4);
    const hb = A.b.Hips; A.holder.updateMatrixWorld(true); const pW = hb.getWorldPosition(V()).lerp(S0.hp, 1 - w), qW = S0.hq.clone().slerp(hb.getWorldQuaternion(new THREE.Quaternion()), w); // the hips blend in the world (a walk and a standing pose keep them in different spaces)
    A.rest.forEach(([o], i) => { const [q, p] = S0.b[i]; o.quaternion.copy(q.slerp(o.quaternion, w)); o.position.lerpVectors(p, o.position, w); }); A.holder.updateMatrixWorld(true); hb.position.copy(hb.parent.worldToLocal(pW)); hb.quaternion.copy(hb.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qW)); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion()); return { ...out, handK: e && !g ? w : 1 - w };
  }
  // v3: whoever ends a walk facing another way than the next pose, or starts one behind the own back, turns with steps (it used to be one 0.4 s swing with twisted ankles)
  const wrapD = (d) => ((d % 360) + 540) % 360 - 180; const endHead = (b) => { const r = [b.start, ...b.route]; const [p, q] = r.slice(-2); return Math.atan2(q[0] - p[0], q[1] - p[1]) * 180 / PI; };
  function turnFor(n, t, h) { const sc = sceneAt(t); const mine = baked.filter((b) => b.who === n && sceneAt(b.t0) === sc && inScene(b, t));
    const g = mine.find((b) => t < b.t0 && b.t0 > sc[0] + 0.02), e = mine.filter((b) => t >= b.t1).at(-1); if (g) { const d = wrapD(g.start[2] - h); const dur = Math.abs(d) / 98; return Math.abs(d) > 35 && t > g.t0 - dur ? { t0: g.t0 - dur, dur, from: h, to: g.start[2] } : null; }
    if (e) { const f = endHead(e), d = wrapD(h - f); return Math.abs(d) > 35 ? { t0: e.t1, dur: Math.abs(d) / 98, from: f, to: h } : null; } return null; }
  function pose1(n, t) {
    const A = actors[n]; const w = walkOf(n, t); A.reset(); A._raise = 0;
    if (w) { const lab = w.cast.lab; const [f, k] = lab.frameOf(t - w.t0); lab.applyFrame(A, lab.B[w.name], f, k, w.cast.P[w.name], true); A.holder.updateMatrixWorld(true); toesUp(A); return { kind: 'walk' }; }
    const nx = baked.find((b) => b.who === n && t < b.t0 && b.t0 > sceneAt(t)[0] + 0.02 && sceneAt(b.t0) === sceneAt(t) && FILM_SCENES.includes(sceneAt(t)) && inScene(b, t) && !(b.t0 > 103 && b.t0 < 104) && !(b.t0 > 181 && b.t0 < 182.5)); const a = nx ? { kind: 'stand', at: [nx.start[0], nx.start[1]], h: nx.start[2], t } : sceneAt(t)[2](t)[n]; if (a?.kind === 'stand' && !a.turns && FILM_SCENES.includes(sceneAt(t))) { const T = turnFor(n, t, a.h); if (T) a.turns = [T]; } if (a.kind === 'paddle') { paddle(A, C[n], a); return a; } if (a.kind === 'sit') { sitPose(A, C[n], a); toesUp(A); return a; } stand70(A, C[n], a); toesUp(A); return a;
  }
  return { pose, S, C, sceneAt, walkOf };
}
void mj;
