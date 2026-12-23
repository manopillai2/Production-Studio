// Episode 71 "Deck the Halls (New Year Edition)": what every pair of hands does and when. Palm goals for the shared contact skill; the holly party gestures come from motion/v2/skills/holly71.js.
// A job: [from, to, ease in, ease out, fn(ctx, t) -> goals]. ctx: { A (this person), actors, P (props), resolve }
import * as THREE from 'three';
import { contact } from './motion/v2/index.js';
import { bellHands, clapAt, cheer, hookEnd, pluck, fingerCount, fingerPose, foldAt, holdBell, restHands, lapHands, SIDES } from './motion/v2/skills/holly71.js';
import { LINES } from './Deck71Face.js';
import { mj, span, pulse } from './Deck71Lab.js';
import { PEGS, HARP, CUES, STOOL } from './Deck71Layout.js';
import { jobs2 } from './Deck71Score.js';

const { sin, max, min, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const fwd = (A) => A.dir(0, 0, 1); const left = (A) => A.dir(1, 0, 0);
const UP = V(0, 1, 0);
/** the "la" times of the refrain sung at t, long notes split, so the gesture lands on the words */
const BEATS = LINES.filter((l) => l.kind === 'refrain').map((l) => { const b = []; l.words.forEach((w, i) => { b.push(w.start); const n = l.words[i + 1]?.start ?? l.end + 0.3; if (n - w.start > 0.8) b.push((n + w.start) / 2); }); b.push(l.end + 0.3); return { a: l.start, b: l.end, beats: b }; });
export const beatsAt = (t) => { let r = BEATS[0]; for (const q of BEATS) if (t >= q.a - 0.6) r = q; return r.beats; };

/** walking with the garland: both palms under it, on the side toward the lens (own left) */
const carry = (h) => ({ A }) => { const c = A.pos('Hips').setY(A.holder.position.y + h).addScaledVector(left(A), A.height * 0.165).addScaledVector(fwd(A), A.height * 0.07);
  return SIDES.map(([side, m]) => ({ side, p: c.clone().addScaledVector(fwd(A), m > 0 ? -A.height * 0.045 : A.height * 0.075).add(V(0, m > 0 ? 0 : 0.012, 0)), n: V(0, 1, 0), f: left(A).multiplyScalar(m > 0 ? 0.35 : 1).addScaledVector(fwd(A), m > 0 ? 0.9 : 0.35).normalize(), curl: 0.45 })); };
/** shot 4: loop onto the outer peg, release 9.6 */
export const loopAt = (i, t) => { const p = V(...PEGS[i ? 3 : 0]); const k = span(t, 8.32 + (i ? 0.1 : 0), 9.12 + (i ? 0.08 : 0)); const s = i ? -1 : 1; return p.add(V(-s * 0.10 * (1 - k), 0.075 * (1 - k) + 0.05 * sin(PI * k), 0.13 * (1 - k))); };
const hook = (i) => ({ A }, t) => hookEnd(A, t, { side: i ? 'Right' : 'Left', loop: loopAt(i, t) });
const sweep = ({ A }, t) => { const s = A.pos('RightArm'); const k = span(t, 9.85, 10.55); const d = fwd(A).multiplyScalar(0.8 - 0.45 * k).addScaledVector(left(A), -0.35 - 0.6 * k).add(V(0, 0.05 + 0.25 * k, 0)).normalize(); return [{ side: 'Right', p: s.clone().addScaledVector(d, A.arm * 0.88), n: V(0, 0.8, 0).addScaledVector(fwd(A), 0.6).normalize(), f: d, curl: 0.08 }]; };
/** shot 5: both hands lift and settle the leaves */
const fluff = ({ A, P }, t) => [['Left', 0.06, 0], ['Right', 0.095, PI]].map(([side, u, ph]) => { const g = P.garland.pointAt(u); const w = sin(2 * PI * 0.9 * t + ph); return { side, p: g.add(V(0, -0.045 + 0.018 * w, 0.062)), n: V(0, 0.55, -0.8).normalize(), f: fwd(A).add(V(0, 0.35, 0)).normalize(), curl: 0.28 + 0.14 * w }; });
const harpHands = ({ A }, t) => pluck(A, t, { c: V(...HARP.c), u: V(...HARP.u), w: V(-HARP.u[2], 0, HARP.u[0]).multiplyScalar(-1), beats: HARPB });
const HARPB = [64.6, 65.15, 65.7, 66.25, 66.8, 67.35, 67.9, 68.45, 69.0, 69.55, 70.1];
const showHarp = ({ A }) => { const s = A.pos('RightArm'); const d = V(...HARP.c).add(V(0, -0.02, 0)).sub(s).normalize(); return [{ side: 'Right', p: s.clone().addScaledVector(d, A.arm * 0.92), n: V(0, 1, 0), f: d, curl: 0.05 }]; };
const heart = ({ A }) => [{ side: 'Left', p: A.pos('Neck').addScaledVector(fwd(A), A.height * 0.105).add(V(0, -A.height * 0.12, 0)), n: fwd(A).multiplyScalar(-1), f: left(A).multiplyScalar(-1).add(V(0, 0.45, 0)).normalize(), curl: 0.14 }];
const cheeks = ({ A }) => SIDES.map(([side, m]) => ({ side, p: A.pos('Head').add(V(0, 0.045 * A.height, 0)).addScaledVector(left(A), m * A.height * 0.155).addScaledVector(fwd(A), A.height * 0.07), n: left(A).multiplyScalar(-m), f: V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), curl: 0.15 }));
/** the bell between two people: Wren on the handle, Posy round the bell's body */
export const bellPath = ({ actors: { wren: W, posy: Q } }, t) => {
  const high = W.pos('Neck').addScaledVector(fwd(W), W.height * 0.21).add(V(0, W.height * 0.10, 0)); const low = W.pos('Neck').addScaledVector(fwd(W), W.height * 0.23).add(V(0, -W.height * 0.05, 0));
  const own = Q.pos('Neck').addScaledVector(fwd(Q), Q.height * 0.20).add(V(0, -Q.height * 0.035, 0)); const mid = W.pos('Neck').lerp(Q.pos('Neck'), 0.56).add(V(0.02, -0.02, 0.13));
  return high.lerp(low, span(t, 90.0, 90.55)).lerp(mid, span(t, 90.55, 91.1)).lerp(own, span(t, 91.55, 92.0)); };
/** the bell from the chest up to Wren's hands (87.4-88.95), then the approved path */
export const bellAt = (c, t) => { const h = bellPath(c, t); if (t >= 88.95) return h; const y = 0.4 + (h.y - 0.4) * span(t, 88.0, 88.95), k = span(t, 88.44, 88.95); return V(STOOL.x, 0.4, STOOL.z).lerp(h, k).setY(y); }; // v2: stands upright in the chest, straight up until it is clear, then over to her
const giveBell = (c, t) => { const h = bellAt(c, t); return SIDES.map(([side, m]) => ({ side, p: h.clone().addScaledVector(left(c.A), m * 0.019).add(V(0, 0.012 * m, 0)), n: left(c.A).multiplyScalar(-m), f: fwd(c.A).add(V(0, 0.1, 0)).normalize(), curl: 0.6 })); };
const takeBell = (c, t) => { const h = bellPath(c, t); return SIDES.map(([side, m]) => ({ side, p: h.clone().addScaledVector(left(c.A), m * 0.062).add(V(0, -0.105, 0)), n: left(c.A).multiplyScalar(-m), f: fwd(c.A).add(V(0, 0.25, 0)).normalize(), curl: 0.3 })); };
export const RINGS = [[99.7, 100.4], [107.6, 108.7], [114.35, 115.3], [123.5, 124.5], [125.5, 126.5], [129.1, 130.2], [131.4, 134.4], [134.62, 135.5], [138.4, 139.2]];
export const ringAt = (t) => { let v = 0; for (const [a, b] of RINGS) v += pulse(t, a, b, 0.12) * sin(2 * PI * 3.2 * (t - a)); return v; };
const bellTwo = (lift = 0) => ({ A }, t) => holdBell(A, t, { shake: ringAt(t), lift: lift ? lift(t) * A.height : 0 });
const bellSide = ({ A }) => [{ side: 'Right', p: A.pos('RightArm').addScaledVector(left(A), -A.arm * 0.34).addScaledVector(fwd(A), A.arm * 0.30).add(V(0, -A.arm * 0.66, 0)), n: left(A), f: fwd(A).add(V(0, -0.5, 0)).normalize(), curl: 0.7 }];
/** the raised hand that counts; the folded fingers follow the numeral cues */
const FOLD = [[93.6, 5], ...CUES.map(([a, n]) => [a, n])];
const count = (side, late) => ({ A }, t) => { let p = 0; for (const [a] of CUES) p = max(p, pulse(t, a - 0.12 + late, a + 0.34 + late, 0.16)); const g = fingerCount(A, t, { side, pump: p }); g.after = () => fingerPose(A, side, foldAt(t - late, FOLD)); return g; };
const hip = (side) => ({ A }) => { const m = side === 'Left' ? 1 : -1; return [{ side, p: A.pos('Hips').addScaledVector(left(A), m * A.height * 0.135).add(V(0, A.height * 0.055, 0)).addScaledVector(fwd(A), A.height * 0.03), n: left(A).multiplyScalar(-m), f: fwd(A).add(V(0, -0.5, 0)).normalize(), curl: 0.25 }]; };
/** bow: one hand on the tummy, one behind; curtsey: both hands hold the skirt out */
const bowHands = ({ A }) => [{ side: 'Right', p: A.pos('Spine1').addScaledVector(fwd(A), A.height * 0.155).add(V(0, 0.01, 0)), n: fwd(A).multiplyScalar(-1), f: left(A), curl: 0.12 }, { side: 'Left', p: A.pos('LeftArm').addScaledVector(left(A), A.arm * 0.62).addScaledVector(fwd(A), -A.arm * 0.25).add(V(0, -A.arm * 0.35, 0)), n: UP.clone(), f: left(A).add(V(0, 0.15, 0)).normalize(), curl: 0.08 }];
const skirt = ({ A }) => SIDES.map(([side, m]) => ({ side, p: A.pos('Hips').addScaledVector(left(A), m * A.height * 0.20).addScaledVector(fwd(A), A.height * 0.03).add(V(0, A.height * 0.03, 0)), n: left(A).multiplyScalar(-m), f: V(0, -1, 0).addScaledVector(left(A), m * 0.45).normalize(), curl: 0.5 }));
/** two people hand in hand: one world point inside both arms' reach */
export const meet = (a, sa, b, sb, y) => { const m = a.pos(`${sa}Arm`).lerp(b.pos(`${sb}Arm`), 0.5); m.y = min(a.pos(`${sa}Arm`).y, b.pos(`${sb}Arm`).y) - y; for (let i = 0; i < 10; i++) for (const [w, s] of [[a, sa], [b, sb]]) { const sh = w.pos(`${s}Arm`), d = m.distanceTo(sh), r = w.arm * 1.05; if (d > r) m.sub(sh).multiplyScalar(r / d).add(sh); } return m; };
const link = (an, sa, bn, sb, y, me) => ({ actors, A }, t) => { if (an === 'wren' && t < 117.84) return []; const a = actors[an], b = actors[bn]; const p = meet(a, sa, b, sb, y); const o = me === an ? b : a; const to = o.pos('Hips').sub(A.pos('Hips')).setY(0).normalize(); return [{ side: me === an ? sa : sb, p: p.addScaledVector(to, -0.006), n: to, f: V(0, -1, 0).addScaledVector(to, 0.6).normalize(), curl: 0.5 }]; };
const nodBell = (o = {}) => ({ A }, t) => bellHands(A, t, { beats: beatsAt(t), ...o });
const clapsF = [133.02, 133.40, 133.93];

export const JOBS = {
  wren: [
    [-3, 6.4, 0.1, 0.4, carry(0.54)], [7.0, 9.72, 0.5, 0.34, hook(0)], [9.8, 10.95, 0.35, 0.01, sweep], [10.9, 13.6, 0.01, 0.4, fluff],
    [66.7, 70.0, 0.4, 0.5, showHarp], [65.0, 66.9, 0.3, 0.4, heart],
    [88.2, 91.75, 0.4, 0.3, giveBell], [91.85, 92.9, 0.35, 0.3, (c, t) => clapAt(c.A, t, { at: [92.2, 92.5] })],
    [93.4, 99.3, 0.4, 0.3, count('Right', 0)], [93.4, 99.3, 0.4, 0.3, hip('Left')], [99.4, 100.9, 0.22, 0.4, (c, t) => cheer(c.A, t, { t0: 99.67, hz: 2.4 })],
    [112.6, 114.0, 0.3, 0.3, skirt], [116.9, 122.2, 0.1, 0.4, link('wren', 'Right', 'otto', 'Left', 0.27, 'wren')],
    [130.6, 132.95, 0.25, 0.22, nodBell()], [132.78, 134.35, 0.2, 0.2, (c, t) => clapAt(c.A, t, { at: clapsF })], [134.3, 136.2, 0.25, 0.4, (c, t) => cheer(c.A, t, { t0: 134.64 })],
  ],
  otto: [
    [-3, 6.4, 0.1, 0.4, carry(0.50)], [7.0, 9.85, 0.5, 0.32, hook(1)], [9.95, 11.2, 0.3, 0.3, (c, t) => clapAt(c.A, t, { at: [10.3, 10.75] })],
    [89.8, 91.4, 0.4, 0.4, cheeks], [91.5, 92.9, 0.25, 0.3, (c, t) => clapAt(c.A, t, { at: [91.85, 92.2, 92.5] })],
    [93.45, 99.3, 0.4, 0.3, count('Left', 0.07)], [93.45, 99.3, 0.4, 0.3, hip('Right')], [99.42, 100.9, 0.22, 0.4, (c, t) => cheer(c.A, t, { t0: 99.7, hz: 2.2 })],
    [111.8, 113.2, 0.25, 0.35, bowHands], [113.2, 114.0, 0.25, 0.2, (c, t) => clapAt(c.A, t, { at: [113.55] })], [116.9, 122.2, 0.1, 0.4, link('wren', 'Right', 'otto', 'Left', 0.27, 'otto')],
    [130.62, 133.0, 0.25, 0.22, nodBell({ late: 0.05 })], [132.8, 134.4, 0.2, 0.2, (c, t) => clapAt(c.A, t, { at: clapsF.map((x) => x + 0.03) })], [134.32, 136.2, 0.25, 0.4, (c, t) => cheer(c.A, t, { t0: 134.7, hz: 2.3 })],
  ],
  posy: [
    [-3, 5.4, 0.1, 0.3, carry(0.43)], [8.9, 11.0, 0.3, 0.4, (c, t) => clapAt(c.A, t, { at: [9.4, 9.85, 10.3, 10.7] })],
    [90.55, 92.6, 0.5, 0.05, takeBell], [92.6, 116.6, 0.05, 0.3, bellTwo((t) => 0.10 * pulse(t, 99.5, 100.6))],
    [116.9, 122.3, 0.1, 0.3, bellSide], [116.9, 122.2, 0.1, 0.4, link('gus', 'Right', 'posy', 'Left', 0.09, 'posy')],
    [122.3, 142, 0.3, 0.2, bellTwo((t) => 0.10 * pulse(t, 134.5, 135.5))],
  ],
  gus: [
    [64.8, 74.4, 0.3, 0.4, harpHands],
    [116.9, 122.2, 0.1, 0.4, link('gus', 'Right', 'posy', 'Left', 0.09, 'gus')],
    [130.7, 132.95, 0.35, 0.25, nodBell({ amp: 0.75, late: 0.08 })], [132.75, 134.4, 0.25, 0.25, (c, t) => clapAt(c.A, t, { at: clapsF.map((x) => x + 0.05), wide: 0.10 })], [134.35, 136.4, 0.35, 0.5, (c, t) => cheer(c.A, t, { t0: 134.7, hz: 1.6 })],
  ],
};
const link2 = (a, b, an, sa, bn, sb, y, me) => [a, b, 0.4, 0.1, link(an, sa, bn, sb, y, me)];
{ const more = jobs2({ beatsAt, carry: (a, b, h) => [a, b, 0.01, 0.45, carry(h)], link: link2, liftBell: giveBell, bellSide: (A) => bellSide({ A }) }); for (const n of Object.keys(JOBS)) JOBS[n].push(...more[n]); }
export function handsAt(n, ctx, t) {
  const [up, low] = ctx.rest || [0, 0]; if (up + low > 1e-3) { const a = restHands(ctx.A, t), b = lapHands(ctx.A, t), k = low / (up + low); a.forEach((g, i) => { const h = b[i]; contact.placeHand(ctx.A, g.side, { p: g.p.lerp(h.p, k), n: g.n.lerp(h.n, k).normalize(), f: g.f.lerp(h.f, k).normalize() }, up + low, { curl: g.curl, rest: g.curl, elbowOut: 0.25 }); }); }
  for (const [a, b, ei, eo, fn] of JOBS[n] || []) {
    if (t <= a || t >= b) continue; const k = mj((t - a) / ei) * mj((b - t) / eo); if (k < 1e-3) continue;
    const goals = fn(ctx, t); for (const g of goals) contact.placeHand(ctx.A, g.side, { p: g.p, n: g.n, f: g.f }, k, { curl: g.curl ?? 0.25, rest: g.curl ?? 0.25, elbowOut: 0.25 });
    if (goals.after && k > 0.5) goals.after();
  }
}
