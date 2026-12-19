// Small quaternion / vector helpers. Quaternions are [x, y, z, w]; rotations follow three.js / glTF conventions.
export const qId = () => [0, 0, 0, 1];
export function qMul(a, b) {
  const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b;
  return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
}
export const qConj = (q) => [-q[0], -q[1], -q[2], q[3]];
export function qNorm(q) { const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; }
export const qDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
export function qRot(q, v) {
  const [x, y, z, w] = q, [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + y * tz - z * ty, vy + w * ty + z * tx - x * tz, vz + w * tz + x * ty - y * tx];
}
export function qAxisAngle(ax, rad) { const s = Math.sin(rad / 2), n = Math.hypot(...ax) || 1; return [ax[0] / n * s, ax[1] / n * s, ax[2] / n * s, Math.cos(rad / 2)]; }
export const qYaw = (deg) => qAxisAngle([0, 1, 0], deg * Math.PI / 180);
export function qSlerp(a, b, t) {
  let d = qDot(a, b), bb = b; if (d < 0) { d = -d; bb = b.map((v) => -v); }
  if (d > 0.9995) return qNorm(a.map((v, i) => v + (bb[i] - v) * t));
  const th = Math.acos(Math.min(1, d)), s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
  return a.map((v, i) => wa * v + wb * bb[i]);
}
/** rotation angle of q in degrees (0..180) */
export const qAngleDeg = (q) => 2 * Math.acos(Math.min(1, Math.abs(q[3]) / (Math.hypot(...q) || 1))) * 180 / Math.PI;
export const qPow = (q, t) => qSlerp(qId(), q[3] < 0 ? q.map((v) => -v) : q, t);
/** mirror across the YZ plane (x -> -x) */
export const qMirror = (q) => [q[0], -q[1], -q[2], q[3]];
export const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vLen = (a) => Math.hypot(a[0], a[1], a[2]);
export const vNorm = (a) => { const n = vLen(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
export const deg = (r) => r * 180 / Math.PI;
/** quaternion from a row-major 3x3 rotation matrix m[r][c] */
export function qFromMat(m) {
  const tr = m[0][0] + m[1][1] + m[2][2]; let q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4]; }
  else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [s / 4, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s, (m[2][1] - m[1][2]) / s]; }
  else if (m[1][1] > m[2][2]) { const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[0][1] + m[1][0]) / s, s / 4, (m[1][2] + m[2][1]) / s, (m[0][2] - m[2][0]) / s]; }
  else { const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, s / 4, (m[1][0] - m[0][1]) / s]; }
  return qNorm(q);
}
/** rotation taking local axes (yl, nl) onto world axes (yw, nw) (each pair orthonormal) */
export function qFrom2(yl, nl, yw, nw) {
  const cl = vCross(yl, nl), cw = vCross(yw, nw);
  const L = [yl, nl, cl], Wd = [yw, nw, cw]; const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) m[r][c] += Wd[k][r] * L[k][c];
  return qFromMat(m);
}
