// Episode 67 "A Little Better Every Day": where the three children are and how their bodies are posed. A scene table (cuts hide the moves between places):
// each scene gives every child a spec at song time t. Sitting, floor-sitting and kneeling reuse the ep 66 posture functions (shared motion package v2 posture skill);
// standing, squatting, bending, hopping and twirling are `stand2` below (feet planted by IK, hips lowered, optional lift off the ground).
// Walking is not used: every move between places happens on a cut (fallback noted in the delivery report). Pure functions of song time.
import * as THREE from 'three';
import { posture } from './motion/v2/index.js';
import { sitPose, kneelPose } from './Silent66Lab.js';
import { STARS, SQ } from './Better67Props.js';

const { PI, sin, cos, abs, max, min } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const span = (t, a, b) => mj((t - a) / (b - a));
const pulse = (t, a, b) => span(t, a, a + 0.25) * (1 - span(t, b - 0.25, b)); // 0 -> 1 -> 0
const breathe = (t) => 0.4 + 2.4 - abs(((t || 0) * 0.35) % 4.8 - 2.4);
export const ALT_T = 123.0; // Teo changes into his pyjamas (a second Person) at the night scene
export const KIDS = ['teo', 'ama', 'nico'];
export const PROFILE = { teo: 'toddler', ama: 'child', nico: 'child' };
const snapshot = (A) => ({ p: A.holder.position.clone(), h: A.holder.quaternion.clone(), b: A.rest.map(([o]) => [o.quaternion.clone(), o.position.clone()]) });
function blendFrom(A, S, w) { A.holder.position.lerpVectors(S.p, A.holder.position, w); A.holder.quaternion.copy(S.h.clone().slerp(A.holder.quaternion, w)); A.rest.forEach(([o], i) => { const [q, p] = S.b[i]; o.quaternion.copy(q.slerp(o.quaternion, w)); o.position.lerpVectors(p, o.position, w); }); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion()); }

/** standing family: o { at [x, z], h deg, dipF (0 stand .. 0.5 deep squat), lean deg (forward), lift m (hop), sway deg, raise m (stands on a step), t } */
export function stand2(A, C, o) {
  const { S, lib, ground } = C; const h = o.h * D; const [x, z] = o.at; const dipF = clamp(o.dipF || 0, 0, 0.55), lift = o.lift || 0, raise = o.raise || 0;
  A.place(V(x, ground(x, z) + raise, z), h);
  posture.capture(A, lib, [['idle_stand_a', breathe(o.t), 1 - clamp(dipF * 2)]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const back = dipF * S.thighLen * 0.55, sw = (o.sway || 0) * D;
  posture.setBone(A, 'Hips', A.local(Math.tan(sw) * S.hipY * 0.3, posture.standHips(S) - dipF * S.hipY + lift, -back));
  const lean = ((o.lean || 0) + dipF * 40) * D; A.turn('Spine', lean * 0.4, 0, sw * 0.45); A.turn('Spine1', lean * 0.35, 0, sw * 0.35); A.turn('Spine2', lean * 0.25, 0, sw * 0.2);
  const wide = 1 + dipF * 1.4;
  for (const [side, m] of [['Left', 1], ['Right', -1]]) { const tuck = o.kick ? (m > 0 ? 0 : o.kick) : 0; posture.leg(A, side, A.local(m * S.footX * wide, S.ankleY + lift * 0.9 + tuck, 0), h, 0, 0.12 + dipF * 0.6, 0, 0.05); }
  A.holder.updateMatrixWorld(true);
}

const st = (x, z, h, o = {}) => ({ kind: 'stand', at: [x, z], h, ...o });
const sit = (x, z, h, o = {}) => ({ kind: 'sit', at: [x, z], h, ...o });
const kn = (x, z, h, o = {}) => ({ kind: 'kneel', at: [x, z], h, ...o });
const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z) / D;

/** board formation: the presser stands at the square, the others a step either side (z clamped to the board) */
const ARM = { teo: 0.244, ama: 0.362, nico: 0.34 }; // arm length m (posture.sizes); the presser stands where his arm reaches the square
function board(kid, sq, t, o = {}) { // v2: three-quarter to the lens (SE of the board): the presser stands a step south of his square, the others in a row going NORTH so nobody stands on the sightline to the squares already filled
  const zq = SQ(sq).z; const who = KIDS.filter((k) => k !== kid); const tp = STARS[sq][1], ta = STARS[sq][0];
  const up = pulse(t, ta + 0.1, tp + 0.5); const sty = [0, 1, 2, 0, 1, 2, 0][sq]; // 0 = tiptoe press, 1 = hop and bunny look, 2 = two-hand squat-up
  const px = -2.365 + 0.85 * ARM[kid]; return { [kid]: st(px, clamp(zq, -0.95, 0.3), -15, { t, lift: sty === 0 ? 0.03 * up : sty === 1 ? 0.05 * pulse(t, tp, tp + 0.5) : 0, dipF: sty === 2 ? 0.25 * span(t, ta, ta + 0.3) * (1 - span(t, tp - 0.1, tp + 0.2)) : 0 }),
    [who[0]]: st(-1.7, clamp(zq - 0.65, -1.9, 0.0), -10, { t, lift: pulse(t, tp, tp + 0.7) * 0.05 * (sq % 2 ? 1 : 0.5) }), [who[1]]: st(-1.55, clamp(zq - 1.3, -2.0, -0.5), 0, { t, lift: pulse(t, tp + 0.1, tp + 0.8) * 0.05 }), ...o };
}
const front = (cx, cz, t, o = {}) => ({ teo: st(cx, cz + 0.1, 0, { t }), ama: st(cx - 0.65, cz, 12, { t }), nico: st(cx + 0.65, cz, -12, { t }), ...o });
const bob = (t, f, a = 1) => ({ lift: max(0, a * 0.03 * sin(t * f * 2 * PI)) });
const cheer = (t, a, b) => ({ lift: pulse(t, a, b) * 0.05 * (0.5 + 0.5 * sin(t * 14)) });

/** the scene table: [from, to, fn(t) -> { teo, ama, nico }] */
export const SCENES = [
  [0, 3.4, (t) => ({ teo: st(-0.15, -0.3, 0, { t, lift: 0.02 * span(t, 0.6, 1.4) + 0.05 * pulse(t, 1.9, 2.6) }), ama: st(-0.8, -0.3, 15, { t, lean: -6 * span(t, 1.8, 2.5), lift: 0.04 * pulse(t, 2.0, 2.6) }), nico: st(0.55, -0.3, -15, { t, lean: 6 * span(t, 0.4, 1.6) }) })],
  [3.4, 6.6, (t) => ({ teo: kn(0.5, 0.05, 25, { t, k: span(t, 3.4, 4.3) }), ama: st(-0.45, 0.0, 20, { t, lean: 5 * span(t, 4.2, 5.2) }), nico: st(-0.1, -0.75, 10, { t, lean: 6 }) })],
  [6.6, 10.2, (t) => ({ nico: st(-1.8, -0.45, -22, { t }), ama: st(-1.7, 0.2, -12, { t, lift: pulse(t, 9.3, 10.0) * 0.05 }), teo: st(-1.5, 0.85, 0, { t, lift: pulse(t, 9.4, 10.1) * 0.05 }) })],
  [10.2, 16.0, (t) => front(-0.9, -0.3, t, { teo: st(-0.9, -0.2, 0, { t, lift: pulse(t, 10.18, 12.0) * 0.04, lean: -4 * pulse(t, 14, 15.4) }), ama: st(-1.55, -0.3, 12, { t, lift: pulse(t, 10.18, 12.0) * 0.04 }), nico: st(-0.25, -0.3, -12, { t, lift: pulse(t, 10.18, 12.0) * 0.04 }) })],
  [16.0, 18.2, (t) => front(-0.2, 0.3, t, { teo: st(-0.2, 0.4, 0, { t, lift: max(0, 0.05 * sin((t - 16.32) * 14)) * pulse(t, 16.3, 17.0) }) })],
  [18.2, 22.9, (t) => ({ teo: st(3.5, 0.5, 80, { t }), ama: st(3.1, 0.1, 95, { t }), nico: st(3.1, 0.9, 90, { t }) })],
  [22.9, 27.98, (t) => front(7.5, 1.0, t, { teo: st(7.5, 1.1, 0, { t, ...bob(t, 1.6, pulse(t, 23.5, 27)) }), nico: st(8.15, 1.0, -12, { t }) })],
  [27.98, 33.8, (t) => ({ teo: t > 31.2 ? kn(7.5, 1.1, 20, { t, k: span(t, 31.2, 32.2) }) : st(7.5, 1.1, 360 * span(t, 30.1, 31.0) * (t < 31.1 ? 1 : 0) % 360, { t, lean: 3 * sin(t * 3) }), ama: st(6.85, 1.0, 12 + 360 * span(t, 30.1, 31.0) * (t < 31.1 ? 1 : 0), { t }), nico: st(8.15, 1.0, -12, { t }) })],
  [33.8, 46.96, (t) => ({ teo: st(-8.85, -1.37, 180, { t, raise: 0.05, lean: 3 * span(t, 39.2, 40.4) }), ama: st(-9.5, -1.4, 180, { t }), nico: st(-8.2, -1.4, 180, { t }) })],
  [46.96, 49.32, (t) => board('teo', 0, t)],
  [49.32, 59.82, (t) => ({ teo: st(4.4, -0.8, 0, { t, raise: 0.12 * span(t, 52.4, 53.2), dipF: 0 }), ama: st(3.85, -0.8, 0, { t }), nico: st(4.95, -0.8, -8, { t }) })],
  [59.82, 62.24, (t) => board('ama', 1, t)],
  [62.24, 67.56, (t) => ({ teo: st(7.5, 1.0, 0, { t, lean: -6 * span(t, 64.0, 65.5) }), ama: st(6.85, 1.0, 10, { t, lean: -8 * span(t, 63.8, 64.6) }), nico: st(8.15, 1.0, -10, { t, lean: -8 * span(t, 63.8, 64.6) }) })],
  [67.56, 70.16, (t) => ({ teo: st(7.5, 1.0, 0, { t, dipF: 0.5 * span(t, 67.9, 68.6) }), ama: st(6.85, 1.0, 10, { t, dipF: 0.38 * span(t, 67.8, 68.5), lean: 25 * span(t, 67.8, 68.5) }), nico: st(8.15, 1.0, -10, { t, dipF: 0.38 * span(t, 67.8, 68.5), lean: 25 * span(t, 67.8, 68.5) }) })],
  [70.16, 72.7, (t) => { const d = span(t, 70.9, 71.3) * (1 - span(t, 72.0, 72.3)); return { teo: st(7.5, 1.0, 0, { t, dipF: 0.35 * d, lift: pulse(t, 72.38, 73.0) * 0.07 }), ama: st(6.85, 1.0, 10, { t, dipF: 0.3 * d, lift: pulse(t, 72.38, 73.0) * 0.07 }), nico: st(8.15, 1.0, -10, { t, dipF: 0.3 * d, lift: pulse(t, 72.38, 73.0) * 0.07 }) }; }],
  [72.7, 74.68, (t) => board('nico', 2, t)],
  [74.68, 79.84, (t) => ({ teo: st(-1.85, -0.3, -20, { t }), ama: st(-1.75, 0.35, -12, { t }), nico: st(-1.7, -0.95, -25, { t, lean: 8 * span(t, 78.0, 79.0) }) })],
  [79.84, 85.48, (t) => { const hug = span(t, 83.0, 83.6); return { teo: t > 83.1 ? kn(0.1, 0.35, 10, { t, k: span(t, 83.1, 84.0) }) : st(0.1, 0.35, 0, { t, lift: pulse(t, 82.0, 82.6) * 0.06 }), ama: st(-0.6 + 0.2 * hug, 0.35, 12 + 55 * hug, { t }), nico: st(0.8 - 0.2 * hug, 0.35, -12 - 55 * hug, { t }) }; }],
  [85.48, 98.7, (t) => { const s = span(t, 88.2, 90.2); const rc = span(t, 90.9, 91.9) * (1 - span(t, 96.3, 96.8)) + span(t, 96.5, 96.9) * (1 - span(t, 98.2, 98.6)); const k = (o = {}) => ({ t, s, seat: 0.15, clip: 'sit_chair_idle', feetZ: 0.1, ...o });
    return { teo: sit(-4.8, -0.95, 0, k({ lean: 10 * rc + 2 * sin(t * 6) * pulse(t, 90.2, 92) })), ama: sit(-5.4, -0.95, 0, k({ lean: 10 * rc })), nico: sit(-4.2, -0.95, 0, k({ lean: 10 * rc + 5 * pulse(t, 96.3, 97.6) })) }; }],
  [98.7, 101.06, (t) => board('teo', 3, t)],
  [101.06, 106.34, (t) => ({ teo: st(8.3, 0.3, toward(8.3, 0.3, 11, -3) - 30, { t, dipF: 0.42 * span(t, 104.5, 105.1) * (1 - span(t, 105.8, 106.2)) }), ama: st(7.5, 0.5, toward(7.5, 0.5, 11, -3) - 20, { t, lean: -5 * span(t, 103.7, 104.3) * (1 - span(t, 105.8, 106.2)) }), nico: st(7.0, 0.1, toward(7.0, 0.1, 11, -3) - 10, { t, lean: -4 * span(t, 105.9, 106.2) }) })],
  [106.34, 111.4, (t) => ({ teo: st(8.3, 0.6, 0, { t, dipF: 0.25 * pulse(t, 110.8, 111.4) }), ama: st(8.95, 0.9, -20, { t }), nico: st(7.4, 0.6, 20, { t }) })],
  [111.4, 113.44, (t) => board('ama', 4, t)],
  [113.44, 118.58, (t) => ({ teo: st(0.9, 0.1, 140, { t, lean: 5 * span(t, 115.8, 116.3) }), ama: st(-1.55, 0.95, -85, { t }), nico: sit(-0.15, 0.2, 0, { t, s: 1, lean: 8 * span(t, 114, 115) * (1 - span(t, 117.4, 118.4)), clip: 'sit_floor_idle' }) })],
  [118.58, 123.86, (t) => { const sq = 1 - span(t, 120.9, 121.4); return { teo: st(-1.6, 0.9, -90, { t, lift: pulse(t, 121.54, 122.1) * 0.03 }), ama: st(-1.55, 1.4, -85, { t, dipF: 0.3 * pulse(t, 118.6, 120.9), lean: 20 * pulse(t, 118.6, 120.9) }), nico: t < 122.6 ? st(-1.5, 0.55, -88, { t, dipF: 0.3 * pulse(t, 118.8, 120.9), lean: 20 * pulse(t, 118.8, 120.9) }) : st(-1.95, -0.7, -90, { t }) }; void sq; }],
  [123.86, 125.7, (t) => nightBed(t)],
  [125.7, 137.14, (t) => nightBed(t)],
  [137.14, 142.42, (t) => ({ teo: st(-1.85, 0.3, -20, { t }), ama: st(-1.75, -0.35, -15, { t }), nico: st(-1.7, -1.0, -25, { t }) })],
  [142.42, 152.94, (t) => { const big = pulse(t, 144.98, 146.4); const down = span(t, 148.3, 148.8) * (1 - span(t, 149.1, 149.5)); const bigA = span(t, 149.2, 149.9) * (1 - span(t, 150.2, 150.5)); const hug = span(t, 150.3, 151.0);
    if (t > 147.0 && t < 150.3) return { teo: st(-0.35 + 0.0, 0.6, 0, { t, dipF: 0.3 * down + 0.35 * bigA, lift: pulse(t, 147.54, 148.2) * 0.04 }), ama: st(-1.05, 0.6, 8, { t, dipF: 0.3 * down, lift: pulse(t, 147.54, 148.2) * 0.04, lean: -8 * bigA }), nico: st(0.35, 0.6, -8, { t, dipF: 0.3 * down, lift: pulse(t, 147.54, 148.2) * 0.04 }) };
    if (t >= 150.3) return { teo: st(-0.35, 0.6, 0, { t }), ama: st(-0.95 + 0.1 * hug, 0.6, 20, { t }), nico: st(0.25 - 0.1 * hug, 0.6, -20, { t }) };
    return { teo: st(-2.365 + 0.85 * 0.244, -0.88, -15, { t, lift: 0.025 * span(t, 143.2, 143.9) * (1 - span(t, 144.0, 144.3)) }), ama: st(-1.7, -1.5, -10, { t, lift: big * 0.03 }), nico: st(-1.55, -2.05, 0, { t, lift: big * 0.03 }) }; }],
  [152.94, 157.3, (t) => ({ teo: st(3.3, 0.55, 90, { t, lift: t > 156.56 ? max(0, 0.05 * sin((t - 156.56) * 11)) : 0 }), ama: st(3.0, 0.15, 95, { t }), nico: st(3.0, 0.95, 85, { t }) })],
  [157.3, 159.78, (t) => ({ teo: st(8.0, -0.85, 150, { t, lean: 10 * span(t, 158.4, 159.2) }), ama: st(8.55, -0.95, 160, { t }), nico: st(7.45, -0.9, 140, { t, lean: 8 * span(t, 158.6, 159.2) }) })],
  [159.78, 165.26, (t) => { const j = span(t, 163.0, 163.3) * (1 - span(t, 164.45, 164.7)); const lift = 0.0 + 0.2 * Math.sin(PI * clamp((t - 163.2) / 1.3)) * (t > 163.2 && t < 164.5 ? 1 : 0); const sp = 360 * span(t, 162.06, 162.9) * (t < 163 ? 1 : 0);
    return { teo: st(7.5, 1.0, sp, { t, lift: lift * 0.8, dipF: 0.2 * span(t, 162.8, 163.2) * (1 - span(t, 163.2, 163.3)) }), ama: st(6.85, 1.0, 10 + sp, { t, lift, dipF: 0.2 * span(t, 162.8, 163.2) * (1 - span(t, 163.2, 163.3)) }), nico: st(8.15, 1.0, -10 + sp, { t, lift, dipF: 0.2 * span(t, 162.8, 163.2) * (1 - span(t, 163.2, 163.3)) }) }; void j; }],
  [165.26, 170.86, (t) => ({ teo: st(10.1, -1.1, 0, { t, lift: pulse(t, 167.52, 168.2) * 0.05 }), ama: st(9.45, -1.1, 12, { t, lift: pulse(t, 167.52, 168.2) * 0.05 }), nico: st(10.75, -1.1, -12, { t, lift: pulse(t, 167.52, 168.2) * 0.05, lean: 8 * span(t, 168.6, 169.4) }) })],
  [170.86, 179.3, (t) => ({ teo: sit(7.6, 0.9, 0, { t, s: 1, clip: 'sit_floor_idle', lean: -22 * span(t, 171.4, 172.4) * (1 - span(t, 174.4, 175.2)) }), ama: sit(6.9, 0.8, 8, { t, s: 1, clip: 'sit_floor_idle', lean: -22 * span(t, 171.4, 172.4) * (1 - span(t, 174.4, 175.2)), side: 4 * sin(t * 2.1) * span(t, 175, 176) }), nico: sit(8.3, 0.8, -8, { t, s: 1, clip: 'sit_floor_idle', lean: -22 * span(t, 171.4, 172.4) * (1 - span(t, 174.4, 175.2)), side: -4 * sin(t * 2.1) * span(t, 175, 176) }) })],
  [179.3, 186, (t) => ({ teo: st(6.2, 1.9, 0, { t, lift: pulse(t, 183.86, 184.52) * 0.02 }), ama: st(5.55, 1.85, 12, { t }), nico: st(6.85, 1.85, -12, { t }) })],
];

function nightBed(t) { // sitting up under the quilt, then reclining on the pillows: Teo first, then Nico, then Ama
  const rec = (a, b) => span(t, a, b) * (1 - span(t, 135.2, 136.4));
  const hh = 150 * pulse(t, 125.8, 127.1); const o = (rc, lean0 = 0) => ({ t, s: 1, seat: 0.14, clip: 'sit_floor_idle', lean: lean0 - 38 * rc, feetZ: 0.2 });
  return { teo: sit(0.1, -1.15, hh, o(rec(130.44, 131.4))), ama: sit(0.65, -1.2, hh, { ...o(rec(134.12, 134.68), 4 * pulse(t, 132.0, 133.4)) }), nico: sit(1.2, -1.15, hh, { ...o(rec(131.6, 132.6)) })};
}

/** build and bake. actors: name -> Person (teo may be swapped for the pyjama copy by the stage: actors.teo is the one posed) */
export function buildBody({ actors, lib, ground, alt = {} }) {
  const S = {}; for (const [n, A] of Object.entries({ ...actors, ...Object.fromEntries(Object.entries(alt).map(([k, v]) => [`${k}P`, v])) })) S[n] = posture.sizes(A);
  const C = {}; for (const n of Object.keys(S)) C[n] = { S: S[n], lib, ground };
  const sceneAt = (t) => { for (const sc of SCENES) if (t >= sc[0] && t < sc[1]) return sc; return SCENES[SCENES.length - 1]; };
  function toesUp(A) {
    for (const side of ['Left', 'Right']) { const toe = A.pos(`${side}ToeBase`); const low = ground(toe.x, toe.z) + (A._raise || 0) + A.restPos[`${side}ToeBase`].y - 0.004; if (toe.y >= low) continue;
      const ank = A.pos(`${side}Foot`); const len = toe.distanceTo(ank); const dy = clamp(low - ank.y, -len * 0.99, len * 0.99); const flat = toe.clone().sub(ank).setY(0).normalize().multiplyScalar(Math.sqrt(len * len - dy * dy)); A.aim(A.b[`${side}Foot`], A.b[`${side}ToeBase`], ank.add(flat).add(V(0, dy, 0))); A.holder.updateMatrixWorld(true); }
  }
  function raw(n, a, A, Cn) {
    A.reset(); A._raise = a.raise || 0;
    if (a.kind === 'kneel') kneelPose(A, Cn, a); else if (a.kind === 'sit') sitPose(A, Cn, a); else stand2(A, Cn, a);
    if (a.kind === 'stand' || a.kind === 'kneel') toesUp(A);
    return a;
  }
  function pose(n, t) { const sc = sceneAt(t); const k = alt[n] && t >= ALT_T ? `${n}P` : n; return raw(n, sc[2](t)[n], k === n ? actors[n] : alt[n], C[k]); }
  return { pose, scenes: SCENES, S, C, sceneAt };
}
void cos; void STARS; void kn;
