// Arm bake: the safety net that makes the arms continuous whatever the solvers do. At create() the stage poses every frame (30 Hz)
// with the live arm solvers and records each arm's local rotations (Shoulder, Arm, ForeArm, Hand) and grip. Then any frame where
// the chain (relative to the chest) turns more than `limit` degrees in one step is repaired: the frames around it are replaced
// by a minimum-jerk slerp between the last good and the next good pose, wide enough that no step passes the limit.
// At pose time the baked rotations are slerped and a small IK correction (elbow kept in its plane) puts the palm on the live contact.
import { Quaternion } from 'three';
import { mj, clamp, floor, max } from './util.js';

export const ARM_BONES = (side) => [`${side}Shoulder`, `${side}Arm`, `${side}ForeArm`, `${side}Hand`];
const NBQ = 4;
const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 57.29578;

export class ArmBake {
  constructor(n, fps = 30, t0 = 0) {
    this.n = n; this.fps = fps; this.t0 = t0; this.Q = { Left: new Float32Array(n * NBQ * 4), Right: new Float32Array(n * NBQ * 4) }; this.G = { Left: new Float32Array(n), Right: new Float32Array(n) };
    this.repairs = { Left: [], Right: [] };
  }
  record(A, side, i, grip) {
    const Q = this.Q[side]; ARM_BONES(side).forEach((b, j) => { const q = A.b[b].quaternion; const o = (i * NBQ + j) * 4; Q[o] = q.x; Q[o + 1] = q.y; Q[o + 2] = q.z; Q[o + 3] = q.w; });
    this.G[side][i] = grip;
  }
  q(side, i, j, out = new Quaternion()) { const o = (i * NBQ + j) * 4; const Q = this.Q[side]; return out.set(Q[o], Q[o + 1], Q[o + 2], Q[o + 3]); }
  put(side, i, j, q) { const o = (i * NBQ + j) * 4; const Q = this.Q[side]; Q[o] = q.x; Q[o + 1] = q.y; Q[o + 2] = q.z; Q[o + 3] = q.w; }
  /** chain rotations relative to the chest for frame i */
  chain(side, i) { const out = []; const c = new Quaternion(); for (let j = 0; j < NBQ; j++) { c.multiply(this.q(side, i, j)); out.push(c.clone()); } return out; }
  /** repair all steps above `limit` deg; returns the repaired windows */
  finish(limit = 18) {
    for (const side of ['Left', 'Right']) {
      // one hemisphere per bone so slerp never takes the long way
      for (let j = 0; j < NBQ; j++) { const p = new Quaternion(), c = new Quaternion(); for (let i = 1; i < this.n; i++) { this.q(side, i - 1, j, p); this.q(side, i, j, c); if (p.dot(c) < 0) { c.set(-c.x, -c.y, -c.z, -c.w); this.put(side, i, j, c); } } }
      const step = (i) => { const a = this.chain(side, i - 1), b = this.chain(side, i); let m = 0; for (let j = 0; j < NBQ; j++) m = max(m, ang(a[j], b[j])); return m; };
      const span = (a, b) => { const A = this.chain(side, a), B = this.chain(side, b); let m = 0; for (let j = 0; j < NBQ; j++) m = max(m, ang(A[j], B[j])); return m; };
      for (let pass = 0; pass < 6; pass++) {
        let any = false;
        for (let i = 1; i < this.n; i++) {
          if (step(i) <= limit) continue; any = true;
          let a = max(0, i - 3), b = Math.min(this.n - 1, i + 2);
          for (let k = 0; k < 200 && b - a < 1.9 * span(a, b) / limit; k++) { if (a > 0) a--; if (b < this.n - 1) b++; if (a === 0 && b === this.n - 1) break; }
          const qa = [], qb = []; for (let j = 0; j < NBQ; j++) { qa.push(this.q(side, a, j)); qb.push(this.q(side, b, j)); }
          for (let x = a + 1; x < b; x++) { const u = mj((x - a) / (b - a)); for (let j = 0; j < NBQ; j++) this.put(side, x, j, qa[j].clone().slerp(qb[j], u)); this.G[side][x] = this.G[side][a] + (this.G[side][b] - this.G[side][a]) * u; }
          this.repairs[side].push([a / this.fps + this.t0, b / this.fps + this.t0]); i = b;
        }
        if (!any) break;
      }
    }
    return this.repairs;
  }
  /** set the arm's local rotations at time t (slerp between baked frames); returns the grip */
  apply(A, side, t) {
    const x = clamp((t - this.t0) * this.fps, 0, this.n - 1); const i = floor(x), j = Math.min(this.n - 1, i + 1), k = x - i;
    const qa = new Quaternion(), qb = new Quaternion();
    ARM_BONES(side).forEach((b, m) => { this.q(side, i, m, qa); this.q(side, j, m, qb); A.b[b].quaternion.copy(qa).slerp(qb, k); });
    A.b[`${side}Shoulder`].updateMatrixWorld(true);
    return this.G[side][i] + (this.G[side][j] - this.G[side][i]) * k;
  }
}
