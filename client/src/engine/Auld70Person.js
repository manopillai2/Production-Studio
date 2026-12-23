// Episode 70 v2 (user, 22 Dec 2026, R12, R16-R19): every person stands, breathes, shifts and rests the hands in an own way. v1 posed all five from one captured idle, so they moved like copies and the captured arms hung behind the back.
// stand70 = stand2 of ep 69 (never edited) + a personal stance; handsAt = where free hands rest, always in view. Pure functions of song time.
import * as THREE from 'three';
import { posture } from './motion/v2/index.js';

const { sin, cos, tan, PI, max, min, abs, floor } = Math; const D = PI / 180; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/** clip and its own place and speed in it; shift = weight on one leg (+ left) in degrees, every `per` seconds it changes over (0 = never); feet: [toe-out deg, ahead m] left and right; lean = habit of the trunk; hands = resting habits, changed every `hp` seconds */
export const STYLE = {
  isla: { clip: 'idle_stand_b', u0: 0.3, sp: 0.55, shift: 2.6, per: 3.4, feet: [[10, 0.03], [14, -0.01]], lean: -1.5, tw: 5, hands: ['skirt', 'openlow', 'hipL'], hp: 4.6, beat: 1.0, delay: 0 },
  rafi: { clip: 'idle_stand_a', u0: 1.1, sp: 0.75, shift: 1.2, per: 1.7, feet: [[4, -0.03], [6, 0.04]], lean: 2.5, tw: -4, hands: ['pockets', 'fists', 'sides'], hp: 3.7, beat: 1.9, delay: 0.22 },
  pip: { clip: 'idle_stand_b', u0: 2.4, sp: 0.9, shift: 3.4, per: 2.3, feet: [[-8, 0], [-10, 0]], lean: 4, tw: 7, hands: ['belly', 'wings', 'mouth'], hp: 2.9, beat: 1.4, delay: 0.4 },
  mae: { clip: 'talk_listen_idle', u0: 0.8, sp: 0.4, shift: 1.4, per: 6.1, feet: [[9, 0.02], [7, 0]], lean: 3.5, tw: 3, hands: ['clasp', 'apron', 'clasp'], hp: 6.3, beat: 0.5, delay: 0.55 },
  fern: { clip: 'idle_stand_a', u0: 2.0, sp: 0.3, shift: -3.2, per: 9.5, feet: [[16, 0.05], [5, -0.03]], lean: -2.5, tw: -3, hands: ['hipR', 'coat', 'back'], hp: 7.7, beat: 0.25, delay: 0.8 },
};
const ping = (t, u0, sp, n = 4.8) => { const half = n / 2; return 0.4 + half - abs(((t * sp + u0) % n) - half); };
/** weight over one leg, changed over slowly and never at the same moment for two people */
export function shiftAt(n, t) { const s = STYLE[n]; const q = t / s.per + s.u0; const i = floor(q), u = q - i; const a = i % 2 ? -1 : 1; const side = a * (1 - 2 * mj((u - 0.72) / 0.28)); return s.shift * (n === 'fern' ? 0.8 + 0.2 * side : side); }
/** a turn on the spot (v3): the body turns evenly, the feet step round one after the other, each step under 45 deg. T = [{ t0, dur, from, to }] in degrees; returns body heading and each foot's own heading and lift */
const wrap = (a) => ((a % 360) + 540) % 360 - 180;
export function turnAt(T, t) {
  const q = T.filter((x) => t >= x.t0).at(-1) || { ...T[0], t: 0 }; const D0 = wrap(q.to - q.from), u = clamp((t - q.t0) / q.dur); if (u <= 0 || u >= 1) { const h = u <= 0 ? q.from : q.to; return { h, feet: [[h, 0], [h, 0]], on: 0 }; }
  const N = max(1, min(Math.ceil(abs(D0) / 42), Math.round(q.dur / 0.26))), first = D0 > 0 ? 0 : 1; const ease = (x) => { const e = 0.14; return x < e ? x * x / (2 * e * (1 - e)) : x > 1 - e ? 1 - (1 - x) ** 2 / (2 * e * (1 - e)) : (x - e / 2) / (1 - e); };
  const feet = [0, 1].map((i) => { const off = i === first ? 0 : 1; const slots = 2 * N; const x = u * slots; let done = 0, lift = 0; for (let k = off; k < slots; k += 2) { const goal = min(1, ease(min(1, (k + 1.6) / slots))); const s = mj(x - k); if (x > k) { const prev = k - 2 < 0 ? 0 : min(1, ease(min(1, (k - 0.4) / slots))); done = prev + (goal - prev) * s; if (x < k + 1) lift = sin(PI * s) * 0.024; } } if (u > 0.999) done = 1; return [q.from + D0 * done, lift]; });
  return { h: q.from + D0 * ease(u), feet, on: 1 };
}
export function stand70(A, C, o) { const T = o.turns && turnAt(o.turns, o.t ?? 0); if (T) o = { ...o, h: T.h };
  const { S, lib, ground } = C; const n = A.name70; const Y = STYLE[n]; const t = o.t ?? 0; const q = o.plain ? 0 : 1 - clamp((o.dipF || 0) * 3); const h = (o.h + Y.tw * q * 0.5) * D; const [x, z] = o.at; const dipF = clamp(o.dipF || 0, 0, 0.55), lift = o.lift || 0, raise = o.raise || 0;
  A.place(V(x, ground(x, z) + raise, z), h);
  posture.capture(A, lib, [[Y.clip, ping(t, Y.u0, Y.sp), 1 - clamp(dipF * 2)]]); posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const wt = shiftAt(n, t) * q * (1 - (o.sync || 0)); const back = dipF * S.thighLen * 0.55, sw = ((o.sway ?? 0) + wt * 0.5) * D;
  posture.setBone(A, 'Hips', A.local((o.slide || 0) + tan(sw) * S.hipY * 0.3 + wt * 0.0045 * S.hipY, posture.standHips(S) - dipF * S.hipY + lift, -back)); A.turn('Hips', 0, 0, wt * 0.55 * D); A.holder.updateMatrixWorld(true);
  const lean = ((o.lean || 0) + Y.lean * q + dipF * 40) * D; const roll = sw - wt * 0.9 * D; A.turn('Spine', lean * 0.4, Y.tw * q * 0.3 * D, roll * 0.45); A.turn('Spine1', lean * 0.35, 0, roll * 0.35); A.turn('Spine2', lean * 0.25, 0, roll * 0.2);
  const wide = 1 + dipF * 1.4; for (const [i, [side, m]] of [['Left', 1], ['Right', -1]].entries()) { const [out, ahead] = Y.feet[i]; const fd = T ? (T.feet[i][0] - o.h) * D : 0, fx = m * S.footX * wide, fz = ahead * q; posture.leg(A, side, A.local(fx * cos(fd) + fz * sin(fd), S.ankleY + lift * 0.9 + (T ? T.feet[i][1] : 0) + (m > 0 ? o.stomp || 0 : 0), fz * cos(fd) - fx * sin(fd)), h + fd + m * out * q * D, m > 0 ? (o.stomp || 0) * 9 : 0, 0.12 + dipF * 0.6, 0, 0.05); }
  A.holder.updateMatrixWorld(true);
}
/** hand spots in body terms. Every one keeps the hand in front of or beside the body, clear of the clothes */
function spot(A, name, side, t) {
  const m = side === 'Left' ? 1 : -1; const F = A.dir(0, 0, 1), L = A.dir(1, 0, 0), H = A.height; const hip = A.pos('Hips'), sp = A.pos('Spine1'), sh = A.pos(`${side}Arm`); const out = (p, x, y, z) => p.clone().addScaledVector(L, m * x * H).add(V(0, y * H, 0)).addScaledVector(F, z * H); const inn = L.clone().multiplyScalar(-m); const down = V(0, -1, 0);
  const side0 = (fw, wd) => ({ p: sh.clone().addScaledVector(L, m * wd * A.arm).addScaledVector(F, fw * A.arm).add(V(0, -0.96 * A.arm, 0)), n: inn, f: down.clone().addScaledVector(F, 0.25).normalize(), curl: 0.28 });
  switch (name) {
    case 'hip': return { p: out(hip, 0.105, 0.055, 0.045), n: inn, f: F.clone().addScaledVector(inn, 0.5).add(V(0, -0.35, 0)).normalize(), curl: 0.3 };
    case 'skirt': return { p: out(hip, 0.13, -0.03, 0.055), n: inn, f: down.clone().addScaledVector(L, m * 0.5).addScaledVector(F, 0.2).normalize(), curl: 0.5 };
    case 'openlow': return { p: sh.clone().addScaledVector(L, m * 0.42 * A.arm).addScaledVector(F, 0.45 * A.arm).add(V(0, (-0.72 + 0.03 * sin(t * 2.1)) * A.arm, 0)), n: V(0, 1, 0).addScaledVector(inn, 0.4).normalize(), f: F.clone().addScaledVector(L, m * 0.5).normalize(), curl: 0.12 };
    case 'fists': return { p: out(sp, 0.10, -0.01, 0.14), n: inn, f: F.clone().add(V(0, 0.35, 0)).normalize(), curl: 0.75 };
    case 'pockets': return { p: out(hip, 0.115, 0.0, 0.065), n: inn, f: down.clone().addScaledVector(F, 0.6).normalize(), curl: 0.35 };
    case 'belly': return { p: out(sp, 0.045, m > 0 ? -0.045 : -0.02, 0.175), n: F.clone().negate(), f: inn.clone().add(V(0, 0.2, 0)).normalize(), curl: 0.2 };
    case 'wings': return { p: sh.clone().addScaledVector(L, m * 0.62 * A.arm).addScaledVector(F, 0.2 * A.arm).add(V(0, (-0.62 + 0.1 * sin(t * 5.2)) * A.arm, 0)), n: down.clone(), f: L.clone().multiplyScalar(m).add(V(0, -0.25, 0)).normalize(), curl: 0.08 };
    case 'clasp': return { p: out(hip, 0.012, 0.075 + (m > 0 ? 0.012 : 0), 0.165), n: F.clone().negate().add(V(0, 0.3, 0)).normalize(), f: inn.clone().add(V(0, -0.25, 0)).normalize(), curl: 0.4 };
    case 'apron': return { p: out(hip, 0.065, -0.005, 0.145), n: F.clone().negate(), f: down.clone().addScaledVector(inn, 0.5).normalize(), curl: 0.2 };
    case 'coat': return { p: out(sp, 0.075, 0.03, 0.115), n: F.clone().negate().addScaledVector(inn, 0.4).normalize(), f: V(0, 0.8, 0).addScaledVector(inn, 0.6).normalize(), curl: 0.55 };
    default: return side0(0.14 + 0.05 * sin(t * 1.7 + m), 0.16);
  }
}
/** seated: Mae folds her hands in her lap, Fern has one hand on her knee and one on the seat, Pip holds both knees, the others rest on the thighs */
function lap(A, side, t) {
  const n = A.name70, m = side === 'Left' ? 1 : -1; const F = A.dir(0, 0, 1), L = A.dir(1, 0, 0), H = A.height; const knee = A.pos(`${side}Leg`), hip = A.pos(`${side}UpLeg`); const inn = L.clone().multiplyScalar(-m); const down = V(0, -1, 0);
  if (n === 'mae') return { side, p: A.pos('Hips').addScaledVector(F, 0.15 * H).addScaledVector(L, m * 0.012 * H).add(V(0, (m > 0 ? 0.075 : 0.06) * H, 0)), n: down, f: inn.addScaledVector(F, 0.6).normalize(), curl: 0.35 };
  if (n === 'fern' && m < 0) return { side, p: hip.addScaledVector(L, m * 0.085 * H).add(V(0, 0.03 * H, 0)), n: down, f: F.clone().addScaledVector(L, m * 0.4).normalize(), curl: 0.15 };
  const u = n === 'fern' ? 0.9 : n === 'pip' ? 0.95 : 0.6; return { side, p: hip.lerp(knee, u).add(V(0, 0.062 * H + 0.004 * sin(t * 2 + m), 0)), n: down, f: F.clone().addScaledVector(inn, 0.3).normalize(), curl: 0.2 };
}
const PAIR = { sides: ['side', 'side'], hipL: ['hip', 'side'], hipR: ['side', 'hip'], mouth: ['belly', 'side'], back: ['side', 'coat'], coat: ['side', 'coat'], skirt: ['skirt', 'skirt'], openlow: ['side', 'openlow'], fists: ['fists', 'fists'], pockets: ['pockets', 'side'], belly: ['belly', 'belly'], wings: ['wings', 'wings'], clasp: ['clasp', 'clasp'], apron: ['apron', 'side'], hips: ['hip', 'hip'] };
/** resting hands at t: the named habit, blended over 0.7 s when it changes. script(n, t) may name the habit of a moment: [name, start, previous] */
export function handsAt(A, t, script, sitting = false) {
  const n = A.name70, Y = STYLE[n]; let cur, prev, k; const s = script?.(n, t);
  if (s) { [cur, , prev] = s; k = mj((t - s[1]) / 0.7); prev ||= cur; } else { const q = t / Y.hp + Y.u0; const i = floor(q); cur = Y.hands[i % Y.hands.length]; prev = Y.hands[(i + Y.hands.length - 1) % Y.hands.length]; k = mj((q - i) * Y.hp / 0.7); }
  if (sitting) return ['Left', 'Right'].map((side) => lap(A, side, t));
  return ['Left', 'Right'].map((side, i) => { const a = spot(A, PAIR[prev][i], side, t), b = spot(A, PAIR[cur][i], side, t); return { side, p: a.p.lerp(b.p, k), n: a.n.lerp(b.n, k).normalize(), f: a.f.lerp(b.f, k).normalize(), curl: a.curl + (b.curl - a.curl) * k }; });
}
void cos;
