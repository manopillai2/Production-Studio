// Episode 69 "A Little Better Every Day" (Fable direction, PLAN.md "The Flower Week"): where the three children are and how their bodies are posed.
// A scene table gives every child a spec at song time t (cuts hide the moves between places); the long journeys are WALKED (captured gait of the shared motion package v2 through MotionCast, feet locked): see WALKS.
// Sitting, floor-sitting and kneeling reuse the ep 66 posture functions; standing, squatting, bending, hopping and twirling are `stand2` below. No adults in this film. Pure functions of song time.
import * as THREE from 'three';
import { posture, MotionCast } from './motion/v2/index.js';
import { sitPose, kneelPose } from './Silent66Lab.js';
import { BASIN, STOOL, DINE, PLAY, STAGE, START, WASHB } from './Fable69Layout.js';

const { PI, sin, cos, abs, max, min } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const span = (t, a, b) => mj((t - a) / (b - a));
const pulse = (t, a, b) => span(t, a, a + 0.25) * (1 - span(t, b - 0.25, b)); // 0 -> 1 -> 0
const breathe = (t) => 0.4 + 2.4 - abs(((t || 0) * 0.35) % 4.8 - 2.4);
export const ALT_T = 124.4, ALT_END = 137.14; // Teo wears the pyjamas (a second Person) only inside the Sunday night scene; the swap is hidden by the two inserts (123.9-125.7 sign, 137.1 morning cut)
export const KIDS = ['teo', 'ama', 'nico'];
export const WHO = KIDS; // no adults in this film
export const PROFILE = { teo: 'toddler', ama: 'child', nico: 'child' };
const snapshot = (A) => ({ p: A.holder.position.clone(), h: A.holder.quaternion.clone(), b: A.rest.map(([o]) => [o.quaternion.clone(), o.position.clone()]) });
function blendFrom(A, S, w) { A.holder.position.lerpVectors(S.p, A.holder.position, w); A.holder.quaternion.copy(S.h.clone().slerp(A.holder.quaternion, w)); A.rest.forEach(([o], i) => { const [q, p] = S.b[i]; o.quaternion.copy(q.slerp(o.quaternion, w)); o.position.lerpVectors(p, o.position, w); }); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion()); }

/** standing family: o { at [x, z], h deg, dipF (0 stand .. 0.5 deep squat), lean deg (forward), lift m (hop), sway deg, raise m (stands on a step), kick (stomp), t } */
export function stand2(A, C, o) {
  const { S, lib, ground } = C; const h = o.h * D; const [x, z] = o.at; const dipF = clamp(o.dipF || 0, 0, 0.55), lift = o.lift || 0, raise = o.raise || 0;
  A.place(V(x, ground(x, z) + raise, z), h);
  posture.capture(A, lib, [['idle_stand_a', breathe(o.t), 1 - clamp(dipF * 2)]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const idle = o.t == null ? 0 : 1.1 * sin((o.t || 0) * 0.8 + (A.height || 1) * 9.7) * (1 - clamp(dipF * 4)); const back = dipF * S.thighLen * 0.55, sw = ((o.sway ?? 0) + idle) * D;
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
const hop = (t, a, n = 1, per = 0.55, amp = 0.05) => { for (let i = 0; i < n; i++) { const u = (t - a - i * per) / (per * 0.9); if (u >= 0 && u <= 1) return amp * sin(PI * u); } return 0; };
const BS = (kid) => { const [x, z] = BASIN[kid]; return [x, z]; };
/** Monday: on their stools at the vanity, facing north (their faces are seen in the mirror-side view); they step up one after the other */
const bath = (kid, t, o = {}) => { const [x, z] = BS(kid); const a0 = { ama: 38.1, nico: 38.3, teo: 38.6 }[kid]; return st(x, z, 180, { t, raise: STOOL[kid] * span(t, a0, a0 + 0.55), lift: 0.02 * pulse(t, a0 + 0.1, a0 + 0.5), ...o }); };
/** Tuesday: behind their own basin section (north side), facing the lens (south); the taps are on the far side */
const wash = { ama: [WASHB.ama.x, WASHB.kidZ.ama], teo: [WASHB.teo.x, WASHB.kidZ.teo], nico: [WASHB.nico.x, WASHB.kidZ.nico] };
// the garden places (x, z). v2 (user feedback V1 section 4): ONE performance area on the open lawn in front of the Week Flower Bed, three lanes 1.05 m apart
// (Ama's widest reach is 0.45 m from her spine, Nico's 0.43, Teo's 0.34: neighbours never meet, arms wide open included)
export const SPOTS = {
  stage: { ama: STAGE.ama, teo: STAGE.teo, nico: STAGE.nico },
  start: { ama: START.ama, teo: START.teo, nico: START.nico },
  open: { teo: [-4.1, 3.0], ama: [-3.95, 3.68], nico: [-4.85, 3.75] },
  row: { teo: [-3.2, 4.3], ama: [-2.7, 4.5], nico: [-1.98, 3.83] },
  signs: { ama: [-4.4, 3.72], teo: [-3.55, 4.25], nico: [-3.0, 4.95] },
  parade0: { ama: [2.3, 5.1], teo: [2.0, 5.85], nico: [2.5, 6.6] }, parade1: { ama: [5.9, 5.1], teo: [5.4, 5.85], nico: [6.2, 6.6] },
  peek: { teo: [8.75, 5.55], ama: [7.55, 5.3], nico: [8.2, 4.75] },
  fri: { teo: [7.35, 5.55], ama: [6.4, 5.05], nico: [8.3, 5.05] },
};
const S3 = (name, t, o = {}) => ({ teo: st(...SPOTS[name].teo, o.hTeo ?? 0, { t, ...(o.teo || {}) }), ama: st(...SPOTS[name].ama, o.hAma ?? 0, { t, ...(o.ama || {}) }), nico: st(...SPOTS[name].nico, o.hNico ?? 0, { t, ...(o.nico || {}) }) });

/** shots 1-3: the opening at the flower bed; Teo (at the west end, facing east) waters Monday with the can, Ama kneels at the bed, Nico hugs Teddy and points */
const open0 = (t) => {
  const [tx, tz] = SPOTS.open.teo, [ax, az] = SPOTS.open.ama, [nx, nz] = SPOTS.open.nico; const stand = span(t, 8.4, 9.1);
  return {
    teo: st(tx, tz, 90 - 60 * span(t, 9.2, 9.9), { t, lift: 0.04 * pulse(t, 7.9, 8.6), lean: 8 * span(t, 3.6, 4.4) * (1 - span(t, 5.8, 6.3)) }),
    ama: stand < 0.02 ? kn(ax, az, 140, { t, k: span(t, 0.3, 1.1), lean: 6 * pulse(t, 4.4, 5.6) }) : st(ax, az, 140 - 110 * span(t, 9.0, 9.8), { t, dipF: 0.25 * (1 - stand) }),
    nico: st(nx, nz, 50 - 30 * span(t, 9.3, 9.9), { t, lean: 5 * span(t, 4.2, 5.2) * (1 - span(t, 6.2, 6.8)), lift: 0.03 * pulse(t, 8.6, 9.3) }),
  };
};
/** the Grow (crouch on "little", rise on "better", arms high on "day"): each child with their own timing */
const grow = (t, a, spots, h = [0, 8, -8]) => { const j = pulse(t, a + 1.3, a + 2.1); const late = { teo: 0.22, ama: 0, nico: 0.1 };
  return Object.fromEntries(KIDS.map((k, i) => [k, st(...spots[k], h[i], { t, dipF: 0.44 * (span(t, a + late[k], a + late[k] + 0.5) * (1 - span(t, a + late[k] + 0.75, a + late[k] + 1.2))), lift: (k === 'teo' ? 0.04 : 0.06) * j })])); };
const hopN = (t, a, n, per, amp) => { let y = 0; for (let i = 0; i < n; i++) y = max(y, amp * pulse(t, a + i * per, a + i * per + per * 0.9)); return y; };
const dineK = (kid, t, o = {}) => ({ t, s: 1, seat: DINE.seat[kid], raise: DINE.raise[kid] || 0, clip: 'sit_stool_idle', ...o, lean: (o.lean || 0) - 25 }); // the captured stool sit leans ~30 deg forward once the hips are upright: -25 sits the trunk up (neck 8-12 cm ahead of the hips)
/** the scene table: [from, to, fn(t) -> { teo, ama, nico }] */
export const SCENES = [
  [0, 10.2, open0],
  // shot 4: Nico hauls the bunting up on the cord at the east pole; Teo and Ama watch it rise
  [10.2, 13.3, (t) => ({ teo: st(...SPOTS.row.teo, 40, { t, lean: -6 * span(t, 11.0, 11.8), lift: 0.03 * pulse(t, 12.4, 13.0) }), ama: st(...SPOTS.row.ama, 10, { t, lean: -5 * span(t, 11.1, 11.9), lift: 0.03 * pulse(t, 12.5, 13.1) }), nico: st(...SPOTS.row.nico, -90, { t, lean: -5 * pulse(t, 11.0, 11.9), lift: 0.02 * pulse(t, 12.0, 12.6) }) })],
  // shot 5: Ama introduces the boards in order (she faces along them), Teo and Nico follow her hand
  [13.3, 15.9, (t) => ({ ama: st(...SPOTS.signs.ama, 70 - 20 * span(t, 14.0, 15.6), { t, lean: 3 * pulse(t, 13.9, 15) }), teo: st(...SPOTS.signs.teo, 45, { t, lift: 0.022 * pulse(t, 14.0, 15.5) }), nico: st(...SPOTS.signs.nico, 35, { t }) /* v4: bodies toward the camera, heads to the signs */ })],
  // shot 6: on the lawn (full bodies): Teo demonstrates the stomp-stomp, Ama and Nico copy him a beat later
  [15.9, 18.5, (t) => ({ teo: st(...SPOTS.start.teo, 0, { t, kick: 0.05 * (pulse(t, 16.2, 16.55) + pulse(t, 16.7, 17.05)), lift: 0.02 * pulse(t, 17.4, 18.2) }), ama: st(...SPOTS.start.ama, 18, { t, kick: 0.045 * (pulse(t, 16.9, 17.25) + pulse(t, 17.4, 17.75)) }), nico: st(...SPOTS.start.nico, -18, { t, kick: 0.045 * (pulse(t, 17.0, 17.35) + pulse(t, 17.5, 17.85)), lift: 0.02 * pulse(t, 18.0, 18.4) }) })],
  [18.5, 22.8, (t) => S3('stage', t, { hTeo: -90, hAma: -90, hNico: -90 })], // walks W1 (a skip across the lawn to the stage) take over
  // shot 8: they turn to the lens in their own lanes: claps, open arms, a turn each, little hops
  [22.8, 30.6, (t) => { const tn = (a) => -90 * (1 - span(t, a, a + 0.9)); const spin = (a) => 360 * span(t, a, a + 0.9);
    return { teo: st(...SPOTS.stage.teo, tn(22.8) + spin(28.9), { t, lift: hopN(t, 27.9, 2, 0.5, 0.035) + hopN(t, 29.9, 1, 0.55, 0.04) }),
      ama: st(...SPOTS.stage.ama, tn(22.9) + 8 + spin(26.4), { t, lift: hopN(t, 28.0, 3, 0.45, 0.04), sway: 5 * sin(t * 3.4) * pulse(t, 24.0, 26.2) }),
      nico: st(...SPOTS.stage.nico, tn(23.0) - 8 + spin(27.4), { t, lift: hopN(t, 28.1, 2, 0.5, 0.045) + 0.05 * pulse(t, 30.0, 30.5), sway: -5 * sin(t * 3.4) * pulse(t, 24.2, 26.4) }) }; }],
  [30.6, 33.3, (t) => grow(t, 31.0, SPOTS.stage)], // shot 9: the Grow
  [33.3, 38.1, (t) => S3('stage', t)], // walks W2 take over (in through the open front door)
  // MONDAY (shots 11-15): the bathroom, on their stools at the vanity
  [38.1, 47.0, (t) => ({ ama: bath('ama', t, { lean: 4 * span(t, 39.6, 40.4) * (1 - span(t, 44.0, 44.6)) }), teo: bath('teo', t, { lean: 3 * span(t, 40.0, 40.8) * (1 - span(t, 44.0, 44.6)) }), nico: bath('nico', t, { lean: 3 * span(t, 40.0, 40.8) * (1 - span(t, 44.0, 44.6)) }) })],
  [47.0, 49.3, (t) => ({ teo: st(...wash.teo, 0, { t }), ama: st(...wash.ama, 0, { t }), nico: st(...wash.nico, 0, { t }) })],
  // TUESDAY (shots 17-19): the garden wash stand, each child at their own basin height; lever on, pump soap, rub, rinse, shake dry
  [49.3, 62.2, (t) => ({ teo: st(...wash.teo, 0, { t, lean: 9 * span(t, 52.5, 53.1) * (1 - span(t, 58.9, 59.4)) }), ama: st(...wash.ama, 0, { t, lean: 7 * span(t, 51.9, 52.6) * (1 - span(t, 58.9, 59.4)) }), nico: st(...wash.nico, 0, { t, lean: 7 * span(t, 52.2, 52.8) * (1 - span(t, 58.9, 59.4)) }) })],
  // WEDNESDAY (shots 22-24): the stage, straight on: reach up, touch the toes, the jumps
  [62.2, 67.5, (t) => ({ teo: st(...SPOTS.stage.teo, 0, { t, lean: -8 * span(t, 64.1, 65.6) * (1 - span(t, 67.0, 67.4)), lift: 0.015 * span(t, 66.6, 67.0) }), ama: st(...SPOTS.stage.ama, 0, { t, lean: -6 * span(t, 64.0, 64.8), lift: 0.03 * span(t, 66.4, 67.0) }), nico: st(...SPOTS.stage.nico, 0, { t, lean: -8 * span(t, 64.1, 64.8) }) })],
  [67.5, 70.2, (t) => { const a = span(t, 67.9, 68.7); return { teo: st(...SPOTS.stage.teo, 0, { t, dipF: 0.5 * a }), ama: st(...SPOTS.stage.ama, 0, { t, dipF: 0.3 * a, lean: 62 * a }), nico: st(...SPOTS.stage.nico, 0, { t, dipF: 0.2 * a, lean: 50 * a }) }; }],
  [70.2, 73.2, (t) => { const d = span(t, 70.9, 71.3) * (1 - span(t, 72.0, 72.3)); const j = pulse(t, 72.38, 73.0); return { teo: st(...SPOTS.stage.teo, 0, { t, dipF: 0.3 * d, lift: 0.05 * j }), ama: st(...SPOTS.stage.ama, 0, { t, dipF: 0.3 * d, lift: 0.08 * j }), nico: st(...SPOTS.stage.nico, 0, { t, dipF: 0.3 * d, lift: 0.08 * j }) }; }],
  [73.2, 74.7, (t) => S3('parade0', t, { hTeo: 90, hAma: 90, hNico: 90 })], // the bloom insert: they wait at the parade start, out of the lens
  // CHORUS 2 (shots 26-28): the parade in three lanes (walks W3), the peek-a-boo at the oak, the Grow on the stage
  [74.7, 79.8, (t) => S3('parade1', t, { hTeo: 90, hAma: 90, hNico: 90 })],
  [79.8, 82.4, (t) => ({ teo: st(...SPOTS.peek.teo, 32, { t, lean: 14 * pulse(t, 80.6, 81.4) }), ama: st(...SPOTS.peek.ama, 15 + 360 * span(t, 80.9, 81.8), { t }), nico: st(...SPOTS.peek.nico, -10, { t, lift: 0.045 * (pulse(t, 81.7, 82.0) + pulse(t, 82.0, 82.3)) }) })],
  [82.4, 88.2, (t) => { const g = grow(t, 82.9, SPOTS.stage); const pt = pulse(t, 85.4, 87.6); return { teo: { ...g.teo, h: 10 * pt }, ama: { ...g.ama, h: 8 + 20 * pt }, nico: { ...g.nico, h: -8 - 20 * pt } }; }],
  // THURSDAY (shots 30-32): the child table; Teo eats an apple (both hands help), Nico drinks from his cup with two hands, Ama watches and claps
  [88.2, 98.7, (t) => { const leanT = 8 * span(t, 92.0, 92.5) * (1 - span(t, 96.0, 96.5)); const leanN = 8 * span(t, 96.6, 97.0) * (1 - span(t, 98.1, 98.5));
    return { teo: sit(DINE.kx.teo, DINE.chairZ, 0, dineK('teo', t, { lean: 4 + leanT })), ama: sit(DINE.kx.ama, DINE.chairZ, 14, dineK('ama', t, { lean: 5 + 4 * pulse(t, 93.5, 95.5) })), nico: sit(DINE.kx.nico, DINE.chairZ, 12, dineK('nico', t, { lean: 4 + leanN })) }; }],
  [98.7, 101.1, (t) => S3('start', t)], // the butterfly insert: nobody in frame
  // FRIDAY (shots 35-37): the oak, the small tree and the two balls
  [101.1, 106.3, (t) => ({ teo: st(...SPOTS.fri.teo, toward(...SPOTS.fri.teo, 6.3, 5.8), { t, dipF: 0.42 * span(t, 104.3, 104.9) * (1 - span(t, 105.8, 106.2)) }), ama: st(...SPOTS.fri.ama, 20, { t, lean: -5 * span(t, 103.5, 104.1) * (1 - span(t, 105.8, 106.2)) }), nico: st(...SPOTS.fri.nico, -20, { t, lean: -4 * span(t, 102.6, 103.3) * (1 - span(t, 105.8, 106.2)) }) })],
  // Ama lifts the BIG ball, rolls it to Nico (109.05); Nico stops it with both hands, lifts it and lets it bounce once; Teo picks up the SMALL ball and holds it up to compare
  [106.3, 115.1, (t) => ({ teo: st(...SPOTS.fri.teo, 0, { t, dipF: 0.45 * pulse(t, 107.35, 108.3) }),
    ama: st(...SPOTS.fri.ama, 40 * span(t, 108.2, 108.7) * (1 - span(t, 110.0, 110.6)), { t, dipF: 0.42 * pulse(t, 106.3, 106.9) + 0.44 * pulse(t, 108.6, 109.5), lean: 22 * pulse(t, 106.3, 106.9) + 24 * pulse(t, 108.6, 109.5) }),
    nico: st(...SPOTS.fri.nico, -50 + 50 * span(t, 110.6, 111.0), { t, dipF: 0.42 * span(t, 109.8, 110.2) * (1 - span(t, 110.5, 110.9)), lean: 24 * span(t, 109.8, 110.2) * (1 - span(t, 110.5, 110.9)), lift: 0.03 * pulse(t, 111.2, 111.7) }) })],
  // SATURDAY (shots 40-42): the playroom tidy-up: Ama kneels at the basket (the plush, the train), Nico picks up the ball, grips the basket by both handles and carries it to the chest (W5), Teo carries a block (W6)
  [115.1, 123.9, (t) => saturday(t)],
  // SUNDAY (shots 44-46): the bedroom
  [123.9, 137.14, (t) => nightBed(t)],
  // THE NEXT MORNING (shots 47-57): the stage in front of the completed Week Flower Bed
  [137.14, 145.0, (t) => ({ teo: st(...SPOTS.stage.teo, 0, { t, lean: -3 * pulse(t, 143.6, 144.6) }), ama: st(...SPOTS.stage.ama, 8, { t, lean: 5 * span(t, 143.6, 144.2) * (1 - span(t, 144.4, 144.9)) }), nico: st(...SPOTS.stage.nico, -8, { t, lift: 0.03 * pulse(t, 144.2, 144.9) }) })],
  [145.0, 147.5, (t) => ({ teo: st(...SPOTS.stage.teo, 0, { t, lift: 0.06 * (pulse(t, 145.4, 146.0) + pulse(t, 146.2, 146.8)) }), ama: st(SPOTS.stage.ama[0] - 0.06, SPOTS.stage.ama[1], 8, { t, lift: 0.09 * (pulse(t, 145.3, 146.0) + pulse(t, 146.2, 146.9)) }), nico: st(SPOTS.stage.nico[0] + 0.06, SPOTS.stage.nico[1], -8, { t, lift: 0.09 * (pulse(t, 145.35, 146.05) + pulse(t, 146.25, 146.95)) }) })],
  [147.5, 150.3, (t) => { const down = span(t, 148.3, 148.8) * (1 - span(t, 149.1, 149.5)); const bigA = span(t, 149.2, 149.9) * (1 - span(t, 150.2, 150.3)); return { teo: st(...SPOTS.stage.teo, 0, { t, dipF: 0.3 * down + 0.4 * span(t, 149.5, 149.9) * (1 - span(t, 150.2, 150.3)) }), ama: st(...SPOTS.stage.ama, 8, { t, dipF: 0.3 * down, lean: -8 * bigA }), nico: st(...SPOTS.stage.nico, -8, { t, dipF: 0.3 * down, lift: 0.04 * bigA }) }; }],
  // shot 51: the group hug: Ama and Nico step in to Teo (and his teddy); arms round shoulders, never through them
  [150.3, 154.6, (t) => { const hug = span(t, 150.3, 151.2) * (1 - span(t, 153.6, 154.1)); const [ax, az] = SPOTS.stage.ama, [nx, nz] = SPOTS.stage.nico; return { teo: st(...SPOTS.stage.teo, 0, { t, sway: 3 * hug * sin(t * 2.2) }), ama: st(ax + 0.62 * hug, az - 0.05 * hug, 8 + 50 * hug, { t }), nico: st(nx - 0.62 * hug, nz - 0.05 * hug, -8 - 50 * hug, { t }) }; }],
  [154.6, 162.4, (t) => { const c = (a) => pulse(t, a, a + 0.5); const on = pulse(t, 155, 161.5); return { teo: st(...SPOTS.stage.teo, 0, { t, lift: 0.03 * abs(sin(t * 5.2)) * on, kick: 0.05 * c(158.0) }), ama: st(...SPOTS.stage.ama, 10 + 360 * span(t, 159.0, 160.2), { t, lift: 0.04 * abs(sin(t * 4.4)) * on }), nico: st(...SPOTS.stage.nico, -10, { t, sway: 5 * sin(t * 4.2) * on, kick: 0.04 * c(156.5) + 0.04 * c(160.4) }) }; }],
  [162.4, 165.9, (t) => grow(t, 163.0, SPOTS.stage)],
  [165.9, 170.9, (t) => ({ teo: st(...SPOTS.stage.teo, 0, { t, lift: 0.06 * pulse(t, 167.4, 168.1) }), ama: st(...SPOTS.stage.ama, 8, { t, lift: 0.09 * pulse(t, 167.4, 168.1) }), nico: st(...SPOTS.stage.nico, -8, { t, lift: 0.09 * pulse(t, 167.4, 168.1), lean: 6 * span(t, 168.6, 169.4) }) })],
  [170.9, 174.0, (t) => ({ teo: st(...SPOTS.stage.teo, 0, { t, lean: -7 * span(t, 172.0, 172.8) }), ama: st(...SPOTS.stage.ama, 8, { t, lean: -8 * span(t, 172.0, 172.8) }), nico: st(...SPOTS.stage.nico, -8, { t, lean: -8 * span(t, 172.0, 172.8) }) })],
  [174.0, 186, (t) => ({ teo: st(...SPOTS.stage.teo, 0, { t, lift: 0.02 * pulse(t, 183.86, 184.52) }), ama: st(...SPOTS.stage.ama, 8, { t }), nico: st(...SPOTS.stage.nico, -8, { t }) })],
];
/** Saturday: everything a child lifts is reached first (the hand jobs in Fable69Hands, the object tracks in Fable69Props) */
export const SAT = { ama: [-1.25, -1.6], nico: [-0.42, -1.88], teo: [-0.4, -1.0], nicoChest: [-1.75, -2.38], teoChest: [-1.25, -2.4], amaLid: [-2.12, -2.8] };
function saturday(t) {
  const [cx] = PLAY.chest; void cx;
  const ama = st(...SAT.amaLid, 90, { t, lean: 10 * pulse(t, 115.4, 116.6) + 5 * span(t, 116.0, 116.4) * (1 - span(t, 121.9, 122.3)) }); // v4: Ama at the chest from the first frame, she opens and holds the lid
  const nico = t < 118.6 ? st(...SAT.nico, -55, { t, dipF: 0.4 * pulse(t, 115.8, 116.5) + 0.3 * pulse(t, 116.8, 117.7) + 0.32 * span(t, 117.9, 118.3), lean: 26 * pulse(t, 115.8, 116.5) + 26 * pulse(t, 116.8, 117.7) + 22 * span(t, 117.9, 118.3) })
    : st(...SAT.nicoChest, 180, { t, dipF: 0.3 * pulse(t, 119.7, 120.5), lean: 24 * pulse(t, 119.7, 120.5) });
  const teo = t < 118.6 ? st(...SAT.teo, -100, { t, dipF: 0.48 * pulse(t, 115.9, 116.8) }) : t < 122.2 ? st(...SAT.teoChest, 180, { t, lean: 15 * pulse(t, 120.5, 121.3) }) : st(...SAT.teoChest, 180 - 85 * span(t, 122.2, 122.6) - 45 * span(t, 123.3, 123.8), { t, dipF: 0.45 * pulse(t, 122.3, 123.2), lean: 10 * pulse(t, 122.3, 123.2) });
  return { ama, nico, teo };
}
/** the night in the bed: Teo (pyjamas) sits on the mattress with Teddy against his chest, looks to the moon, yawns, lies back with his head on the pillow; Ama and Nico at either side, then out by separate paths */
export const NIGHT = { teo: [-14.2, -2.6], ama: [-15.35, -2.3], nico: [-13.05, -2.3] };
function nightBed(t) {
  const back = span(t, 130.4, 131.8) * (1 - span(t, 134.9, 136.2)); const moon = 100 * pulse(t, 125.6, 127.6);
  return { teo: sit(...NIGHT.teo, moon * (1 - back), { t, s: 1, seat: 0, clip: 'sit_floor_idle', lean: -22 - 118 * back, feetZ: 0.22 }),
    ama: st(...NIGHT.ama, 90, { t, lean: 5 * pulse(t, 129.5, 131.2) + 12 * pulse(t, 131.6, 134.0) }), nico: st(...NIGHT.nico, -90, { t, lean: 6 * pulse(t, 131.8, 133.6) }) };
}
export const WALKS = [
  // [kid, from, arrive, start [x, z, headingDeg], route [[x, z], ...], clip]
  ['ama', 18.5, 22.7, [...START.ama, -90], [STAGE.ama], 'child'], ['teo', 18.5, 22.8, [...START.teo, -90], [STAGE.teo], 'toddler'], ['nico', 18.6, 22.8, [...START.nico, -90], [STAGE.nico], 'child'],
  ['ama', 33.3, 36.9, [...STAGE.ama, 0], [[-0.4, 3.85], [1.2, 3.55], [1.85, 2.9], [1.9, 1.9]], 'child'], ['nico', 33.5, 37.5, [...STAGE.nico, 0], [[1.1, 4.2], [2.3, 3.6], [2.2, 2.0]], 'child'], ['teo', 34.2, 38.1, [...STAGE.teo, 0], [[0.3, 4.75], [1.5, 4.3], [1.95, 3.4], [1.95, 2.4]], 'toddler'],
  ['ama', 74.7, 79.6, [...SPOTS.parade0.ama, 90], [SPOTS.parade1.ama], 'child'], ['teo', 74.7, 79.6, [...SPOTS.parade0.teo, 90], [SPOTS.parade1.teo], 'toddler'], ['nico', 74.7, 79.6, [...SPOTS.parade0.nico, 90], [SPOTS.parade1.nico], 'child'],
  ['nico', 118.6, 119.75, [...SAT.nico, -120], [[-0.95, -2.05], SAT.nicoChest], 'child'], ['teo', 118.6, 120.3, [...SAT.teo, -150], [[-0.85, -1.75], SAT.teoChest], 'toddler'],
  ['ama', 133.0, 137.0, [...NIGHT.ama, 180], [[-15.35, -0.95], [-13.8, -0.5], [-12.9, 0.15]], 'child'], ['nico', 133.4, 137.1, [...NIGHT.nico, 180], [[-12.95, -0.9], [-12.6, 0.3]], 'child'],
];

/** build and bake. Standing kids are posed by stand2; the WALKS are baked once with MotionCast (captured gait, feet locked) and applied inside their windows. */
export function buildBody({ actors, lib, ground, alt = {} }) {
  const S = {}; for (const [n, A] of Object.entries({ ...actors, ...Object.fromEntries(Object.entries(alt).map(([k, v]) => [`${k}P`, v])) })) S[n] = posture.sizes(A);
  const C = {}; for (const n of Object.keys(S)) C[n] = { S: S[n], lib, ground };
  const sceneAt = (t) => { for (const sc of SCENES) if (t >= sc[0] && t < sc[1]) return sc; return SCENES[SCENES.length - 1]; };
  function toesUp(A) {
    for (const side of ['Left', 'Right']) { const toe = A.pos(`${side}ToeBase`); const low = ground(toe.x, toe.z) + (A._raise || 0) + A.restPos[`${side}ToeBase`].y - 0.004; if (toe.y >= low) continue;
      const ank = A.pos(`${side}Foot`); const len = toe.distanceTo(ank); const dy = clamp(low - ank.y, -len * 0.99, len * 0.99); const flat = toe.clone().sub(ank).setY(0).normalize().multiplyScalar(Math.sqrt(len * len - dy * dy)); A.aim(A.b[`${side}Foot`], A.b[`${side}ToeBase`], ank.add(flat).add(V(0, dy, 0))); A.holder.updateMatrixWorld(true); }
  }
  // ---- the walks: one MotionCast per walk (each walk is its own short performance of one kid starting at its own time)
  const baked = [];
  try {
    for (const [kid, t0, t1, start, route, prof] of WALKS) {
      const A = actors[kid]; const people = [{ name: `${kid}_w${baked.length}`, who: kid, profile: prof, actor: A, start, events: [{ walk: 0.3, to: route, arrive: t1 - t0 - 0.2, short: true }], fullBodyLock: true }];
      const cast = new MotionCast({ lib, ground, end: t1 - t0 + 0.5, people });
      for (const p of cast.people) { p.spec.end = t1 - t0 + 0.5; p.spec.events = p.events;
        for (let it = 0; it < 4; it++) { const plan = cast.lab.compile(p.name, p.spec); const E = p.events.filter((e) => e.walk != null); plan.walks.forEach((w, i) => { const e = E[i]; if (!e?.arrive) return; const have = w.to - w.from - 0.35, want = Math.max(0.5, e.arrive - w.from - 0.35); e.vk = Math.max(0.15, Math.min(3.5, (e.vk ?? 1) * (have / want))); }); } }
      cast.bake({}); baked.push({ kid, t0, t1, cast, name: people[0].name });
    }
  } catch (e) { console.warn('fable69 walks unavailable, the kids glide:', e.message); }
  const walkOf = (n, t) => baked.find((b) => b.kid === n && t >= b.t0 && t < b.t1);
  function raw(n, a, A, Cn) {
    A.reset(); A._raise = a.raise || 0;
    if (a.kind === 'kneel') kneelPose(A, Cn, a); else if (a.kind === 'sit') { if (a.raise) { const g0 = Cn.ground; sitPose(A, { ...Cn, ground: (x, z) => g0(x, z) + a.raise }, { ...a, seat: a.seat - a.raise }); } else sitPose(A, Cn, a); } else stand2(A, Cn, a);
    if (a.kind === 'stand' || a.kind === 'kneel') toesUp(A);
    return a;
  }
  function pose(n, t) {
    const sc = sceneAt(t); const alted = alt[n] && t >= ALT_T && t < ALT_END; const A = alted ? alt[n] : actors[n]; const Cn = alted ? C[`${n}P`] : C[n];
    const w = walkOf(n, t);
    if (w && !alted) { // the captured gait: the kid is posed at the walk's own time; the scene pose underneath only supplies the state to hold
      A.reset(); const lab = w.cast.lab; const [f, k] = lab.frameOf(t - w.t0); lab.applyFrame(A, lab.B[w.name], f, k, w.cast.P[w.name], true); A.holder.updateMatrixWorld(true); A._raise = 0; toesUp(A);
      return { kind: 'walk', at: [A.holder.position.x, A.holder.position.z], h: 0, walking: true, t };
    }
    return raw(n, sc[2](t)[n], A, Cn);
  }
  return { pose, scenes: SCENES, S, C, sceneAt, walkOf };
}
void cos; void hop;
