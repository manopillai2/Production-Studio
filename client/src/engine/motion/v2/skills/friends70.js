// Shared motion package v2, skill "friends" (added with ep 70, additive): offering a cup from hand to hand, a paddle in shallow water with lifted knees, and an open arc of joined hands that swings.
// Pure functions of time on top of posture.js / contact.js. Lab scenes: motion/lab/scenes/friends70.js.
import * as THREE from 'three';
import * as contact from './contact.js';
import * as posture from './posture.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const { sin, cos, max, min, floor, PI, sqrt } = Math; const D = PI / 180; const { ease } = contact; const UP = V(0, 1, 0);
/** a palm goal on the side of a round cup standing at prop.position: ang = degrees from straight behind the cup (the holder's side) round to the holder's own `side`; yf = height share; r, h = cup size */
export function cupGoal(A, side, prop, { ang = 85, yf = 0.5, r, h, out = 0 }) {
  const m = side === 'Left' ? 1 : -1; const to = prop.position.clone().sub(A.pos('Neck')).setY(0).normalize(); const lat = V(to.z, 0, -to.x).multiplyScalar(m);
  const d = to.clone().multiplyScalar(-cos(ang * D)).addScaledVector(lat, sin(ang * D)); const n = d.clone().negate(); const f = UP.clone().cross(d).multiplyScalar(m > 0 ? 1 : -1); if (f.dot(to) < 0) f.negate();
  return { side, p: prop.position.clone().addScaledVector(d, r + 0.004 + out).add(V(0, h * yf, 0)), n, f: f.addScaledVector(UP, 0.25).normalize() };
}
/** one stepping cycle in shallow water: feet are planted and lifted high in turn, the hips ride over the standing foot. o: { at, h deg, t, t0, t1, per s per step, high m, adv [x, z] m per step, bounce, lean } */
export function paddle(A, C, o) {
  const { S, lib, ground } = C; const { t, t0, t1, per = 0.5, high = 0.09, adv = [0, 0] } = o; const n = max(0, floor((t1 - t0) / per)); const u = min(n, max(0, (t - t0) / per)); const i = min(n - 1, floor(u)); const f = u - i;
  const h = o.h * D; const place = (k) => [o.at[0] + adv[0] * k, o.at[1] + adv[1] * k]; const lat = (x, z, m) => [x + cos(h) * m * S.footX * 1.15, z - sin(h) * m * S.footX * 1.15];
  const body = place(u); const w = n ? sin(PI * f) : 0; const swing = i % 2 ? -1 : 1; // the first lifted foot is the left
  const gy = ground(body[0], body[1]); A.place(V(body[0], gy, body[1]), h); posture.capture(A, lib, [['idle_stand_a', 0.4 + (t * 0.35) % 4.4, 1]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  posture.setBone(A, 'Hips', A.local(-swing * w * S.footX * 0.75, posture.standHips(S) - 0.035 * S.hipY + 0.05 * S.hipY * w, 0));
  A.turn('Spine', (o.lean || 4) * D, 0, swing * w * 5 * D); A.turn('Spine2', 0, swing * w * 6 * D, -swing * w * 3 * D);
  const steps = { Left: [], Right: [] }; for (let k = 0; k < n; k++) steps[k % 2 ? 'Right' : 'Left'].push(k);
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    let from = 0, to = 0, q = 0; for (const k of steps[side]) { if (u >= k + 1) { from = to = k + 1; } else if (u > k) { to = min(n, k + 1); q = u - k; } }
    const a = lat(...place(from), m), b = lat(...place(to), m); const e = q * q * (3 - 2 * q); const x = a[0] + (b[0] - a[0]) * e, z = a[1] + (b[1] - a[1]) * e; const up = high * sin(PI * q) ** 0.8 * (q > 0 && q < 1 ? 1 : 0);
    posture.leg(A, side, V(x, ground(x, z) + S.ankleY + up, z), h, up * 5.0, 0.12, 0, 0.05);
  }
  A.holder.updateMatrixWorld(true); return { lifted: w, step: i, f };
}
/** the moments (and foot) at which paddle() puts a foot down */
export function paddleSteps({ t0, t1, per = 0.5 }) { const n = floor((t1 - t0) / per); return Array.from({ length: n }, (_, k) => [t0 + (k + 0.94) * per, k % 2 ? 'Right' : 'Left']); }
/** joined hands of neighbours a and b (a's `sa` hand, b's `sb` hand): the shared grip point both arms reach, swung forward and back by `swing` (rad); returns the two palm goals */
export function joinGoals(a, sa, b, sb, swing = 0, grip = 0.013, share = null) {
  const p = a.pos(`${sa}Arm`), q = b.pos(`${sb}Arm`); const la = a.arm + 0.045, lb = b.arm + 0.045; const across = q.clone().sub(p).setY(0); const d = across.length(); const x = across.clone().normalize(); const k = share ?? la / (la + lb);
  const drop = (s, l, reach) => s.y - sqrt(max(0.0004, (l * 0.95) ** 2 - reach * reach)); let y = max(drop(p, la, d * k), drop(q, lb, d * (1 - k)));
  const fw = V(-x.z, 0, x.x); if (fw.dot(a.dir(0, 0, 1)) < 0) fw.negate(); const hang = max(0.02, min(p.y, q.y) - y); y += hang * (1 - cos(swing)); const c = p.clone().addScaledVector(x, d * k).setY(y).addScaledVector(fw, hang * sin(swing) + 0.015);
  const fingers = V(0, -1, 0).addScaledVector(fw, 0.55 + sin(swing) * 0.6).normalize();
  return [{ side: sa, p: c.clone().addScaledVector(x, -grip), n: x.clone(), f: fingers.clone() }, { side: sb, p: c.clone().addScaledVector(x, grip), n: x.clone().negate(), f: fingers }];
}
export { ease };
