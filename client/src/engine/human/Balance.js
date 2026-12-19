// Human Motion System, layer L3: the pelvis from the feet (ROOT-CAUSES.md 3.5). Baked once at 60 Hz from the route and the steps:
// - lateral: the pelvis moves toward the support foot (walking ~1/3 of the half spacing, standing weight shift ~55%: contrapposto)
// - height: the smoothed upper envelope of what the planted legs need (knees never locked: loaded >= 5 deg, free >= 12 deg): the
//   inverted-pendulum rise at mid-stance comes out of the geometry, not a sinusoid
// - roll: hip drop on the unloaded side; yaw: toward the forward foot; lean: forward with speed and acceleration
// The bend/crouch of actions and the hips-back COM correction are added at pose time from the action curves (comShift below).
import { Vector3 } from 'three';
import { HZ, clamp, lerp, gauss, envelope, sin, cos, max, min, abs, atan2 } from './util.js';
import { ankleOf, footGround } from './FootLock.js';

const dMax = (a, b, flexDeg) => Math.sqrt(a * a + b * b + 2 * a * b * cos(flexDeg * Math.PI / 180));

/** route: NaturalRoute, steps: bakeSteps(), body: { hipX, jointY, thigh, shin, foot (footGeometry), ground(x,z) }, o: { walkShare, standShare } */
export function bakeBalance(route, steps, body, o = {}) {
  const n = route.n; const T0 = route.t0; const a = body.thigh, b = body.shin;
  const lat = new Float32Array(n), need = new Float32Array(n), roll = new Float32Array(n), yaw = new Float32Array(n), stand = new Float32Array(n), acc = new Float32Array(n), fwd = new Float32Array(n);
  const F = steps.feet; const A = new Vector3(); const f = { x: 0, z: 0, yaw: 0, lift: 0, roll: 0 };
  for (let i = 0; i < n; i++) stand[i] = 1 - clamp((route.S[i] - 0.02) / 0.1);
  const standS = gauss(stand, 0.15);
  for (let i = 0; i < n; i++) {
    const x = route.X[i], z = route.Z[i], h = route.H[i]; const Xx = cos(h), Xz = -sin(h), Zx = sin(h), Zz = cos(h);
    const w = steps.support[i]; const single = clamp((Math.abs(w - 0.5) * 2 - 0.55) / 0.4); /* standing on one foot (a pivot or replant step): the pelvis goes over it */ const sh = lerp(o.walkShare ?? 0.34, lerp(o.standShare ?? 0.55, 0.95, single), standS[i]);
    const tx = lerp(F.Right.x[i], F.Left.x[i], w), tz = lerp(F.Right.z[i], F.Left.z[i], w);
    lat[i] = ((tx - x) * Xx + (tz - z) * Xz) * sh;
    fwd[i] = ((tx - x) * Zx + (tz - z) * Zz) * 0.8 * single * clamp((standS[i] - 0.6) / 0.4); // on one foot while standing (a pivot step) the pelvis also goes fore/aft over it
    roll[i] = (2 * w - 1) * lerp(0.045, 0.06, standS[i]);
    const fl = (F.Left.x[i] - x) * Zx + (F.Left.z[i] - z) * Zz, fr = (F.Right.x[i] - x) * Zx + (F.Right.z[i] - z) * Zz;
    yaw[i] = clamp(-0.4 * atan2(fl - fr, 2 * body.hipX + 0.05), -0.14, 0.14) * (1 - standS[i] * 0.7);
    // height need: each leg reaches its ankle with the knee at least a little bent
    let nd = 0;
    for (const [side, sg] of [['Left', 1], ['Right', -1]]) {
      const R = F[side]; f.x = R.x[i]; f.z = R.z[i]; f.yaw = R.yaw[i]; f.lift = R.lift[i]; f.roll = R.roll[i];
      ankleOf(f, body.foot, footGround(f, body.foot, body.ground), A);
      const hl = sg * body.hipX + lat[i]; const hy = route.Y[i] + body.jointY + sg * body.hipX * sin(roll[i]);
      const hx = x + Xx * hl, hz = z + Xz * hl; const dh = Math.hypot(A.x - hx, A.z - hz); const dv = hy - A.y;
      const loaded = side === 'Left' ? w : 1 - w; const flex = R.planted[i] ? lerp(13, 5, clamp(loaded * 1.6 - 0.3)) : 10;
      const D = dMax(a, b, flex); nd = max(nd, dv - Math.sqrt(max(1e-4, D * D - dh * dh)));
    }
    need[i] = max(0, nd);
  }
  for (let i = 1; i < n - 1; i++) acc[i] = (route.S[min(n - 1, i + 9)] - route.S[max(0, i - 9)]) / (18 / HZ);
  const drop = gauss(envelope(need, 0.1), 0.04); const accS = gauss(acc, 0.2);
  const latS = gauss(lat, 0.06), rollS = gauss(roll, 0.08), yawS = gauss(yaw, 0.06);
  const leanA = new Float32Array(n); for (let i = 0; i < n; i++) leanA[i] = clamp(0.035 * (1 - standS[i]) + 0.05 * accS[i], -0.04, 0.09);
  const T = { lat: latS, drop, roll: rollS, yaw: yawS, lean: leanA, stand: standS, fwd: gauss(fwd, 0.08) };
  return {
    T, n, t0: T0,
    at(t) { const x = clamp((t - T0) * HZ, 0, n - 1); const i = Math.floor(x); const j = min(n - 1, i + 1); const k = x - i; const o2 = {}; for (const [key, arr] of Object.entries(T)) o2[key] = arr[i] + (arr[j] - arr[i]) * k; return o2; },
  };
}

/** hips back when the chest goes forward: the pelvis shift (m, backward +) that keeps the upper-body COM over the feet.
 * flex = trunk flexion (rad), trunk = hips-to-chest length (m), load = forward load (baby) in kg-equivalent share of the upper body */
export function comShift(flex, trunk, load = 0) {
  const chestFwd = trunk * sin(flex) * 0.62; // the upper-body COM sits ~0.62 up the trunk
  return 0.5 * chestFwd * (1 + load) + 0.0 * abs(flex);
}
